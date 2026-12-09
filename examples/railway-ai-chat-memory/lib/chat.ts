import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  generateId,
  isStepCount,
  streamText,
  tool,
  toUIMessageStream,
  type LanguageModel,
  type UIMessage,
} from "ai";
import { z } from "zod";
import {
  Ratelimit,
  cachedTools,
  createAgentMemory,
  createChatHistory,
  createRateLimit,
} from "@upstash/agentkit-ai-sdk";
import { Redis } from "@upstash/redis";

// Every helper uses Redis.fromEnv(), so it reads UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.

const redis = Redis.fromEnv();

// One JSON document per chat, keyed by user and chat id.
export const history = createChatHistory();

// Long-term memory shared by all of a user's chats.
export const memory = createAgentMemory();

// 10 messages per user per minute.
export const ratelimit = createRateLimit({ limiter: Ratelimit.slidingWindow(10, "1 m") });

// Clearing the cookie gives a new user id, so also cap all users together to protect your OpenAI key.
export const globalRatelimit = createRateLimit({
  limiter: Ratelimit.slidingWindow(100, "1 m"),
  prefix: "agentkit:rateLimit:global",
});

const MAX_MESSAGES = 100;

// One reply at a time per chat. saveChat replaces the whole transcript, so two overlapping
// turns (say, from two tabs) would each save their own copy and the later one would drop the other.
// The TTL frees the lock if the server dies mid-reply.
const LOCK_SECONDS = 120;
const lockKey = (userId: string, chatId: string) => `chat-lock:${userId}:${chatId}`;

// A slow tool that calls a public API. Its results are cached in Redis for 10 minutes.
const getWeather = tool({
  description: "Get the current weather for a city.",
  inputSchema: z.object({ city: z.string().min(1).max(80) }),
  execute: async ({ city }) => {
    const geo = await fetchJson<{ results?: { name: string; country: string; latitude: number; longitude: number }[] }>(
      `https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(city)}`,
    );
    const place = geo.results?.[0];
    if (!place) return { error: `No city named ${city}` };
    const weather = await fetchJson<{ current: { temperature_2m: number; wind_speed_10m: number } }>(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,wind_speed_10m`,
    );
    return {
      city: place.name,
      country: place.country,
      temperatureC: weather.current.temperature_2m,
      windKmh: weather.current.wind_speed_10m,
      fetchedAt: new Date().toISOString(), // stays the same while the result comes from the cache
    };
  },
});

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`Weather API returned ${res.status}`);
  return (await res.json()) as T;
}

export function textOf(message: UIMessage): string {
  return message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
}

/** Append the user's message to the stored chat, stream the reply, and save the chat when it ends. */
export async function streamChat({
  model,
  userId,
  chatId,
  message,
}: {
  model: LanguageModel;
  userId: string;
  chatId: string;
  message: UIMessage;
}): Promise<Response> {
  const lock = lockKey(userId, chatId);
  const acquired = await redis.set(lock, 1, { nx: true, ex: LOCK_SECONDS });
  if (!acquired) {
    return new Response("A reply is still being written for this chat. Try again when it finishes.", { status: 409 });
  }
  const release = () => redis.del(lock).catch(() => {});

  try {
    const stored = await history.getChat({ userId, sessionId: chatId });
    if ((stored?.messages.length ?? 0) >= MAX_MESSAGES) {
      await release();
      return new Response("This chat is full. Start a new chat.", { status: 400 });
    }
    const messages = [...(stored?.messages ?? []), message];
    const tools = {
      ...memory.tools({ userId }),
      ...cachedTools({ get_weather: getWeather }, { userId, ttlSeconds: 600 }),
    };

    const result = streamText({
      model,
      instructions: `You are a friendly assistant. Save facts the user tells you about themselves.\n\n${memory.instructions}`,
      messages: await convertToModelMessages(messages, { tools }),
      tools,
      stopWhen: isStepCount(5),
      prepareStep: memory.prepareStep({ userId }), // adds relevant memories to the instructions
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        tools,
        originalMessages: messages,
        // Give the assistant message a stable id, so reloaded chats have unique ids and React keys.
        generateMessageId: generateId,
        onFinish: async ({ messages }) => {
          try {
            await history.saveChat({
              userId,
              sessionId: chatId,
              messages,
              title: stored ? undefined : textOf(message).slice(0, 60),
            });
            // Chats and memories share one search index. Wait for it so the sidebar shows them right away.
            await history.searchIndex.waitIndexing();
          } finally {
            await release();
          }
        },
      }),
    });
  } catch (error) {
    await release();
    throw error;
  }
}
