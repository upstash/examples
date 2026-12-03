import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { globalRatelimit, ratelimit, streamChat } from "../../../lib/chat";
import { CHAT_ID, getUserId } from "../../../lib/user";

const Body = z.object({
  id: z.string().regex(CHAT_ID),
  messageId: z.string().min(1).max(100),
  text: z.string().trim().min(1).max(4000),
});

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return new Response("Missing user cookie", { status: 401 });

  // Rate limit per user before calling the model.
  const [user, all] = await Promise.all([ratelimit.limit(userId), globalRatelimit.limit("all")]);
  if (!user.success || !all.success) return new Response("Too many messages. Try again in a minute.", { status: 429 });

  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return new Response("Invalid request", { status: 400 });
  const { id, messageId, text } = body.data;

  return streamChat({
    model: openai(process.env.OPENAI_MODEL || "gpt-5.4-mini"),
    userId,
    chatId: id,
    message: { id: messageId, role: "user", parts: [{ type: "text", text }] },
  });
}
