---
title: AI chat with memory
products: ["redis"]
stack: ["Next.js", "Vercel AI SDK"]
use_cases: ["AI", "Chat history", "Agent memory", "Caching", "Ratelimiting"]
platforms: ["Railway"]
author: "CahidArda"
---

<br />
<div align="center">

  <h3 align="center">AI chat with memory</h3>

  <p align="center">
    A Next.js chat app that remembers you, built with Upstash Redis and the Vercel AI SDK.
  </p>
</div>

A chat app with a sidebar of past chats. It uses [Upstash AgentKit for the AI SDK](https://upstash.com/docs/redis/sdks/agentkit/ai-sdk) on one Upstash Redis database:

- **Chat history** (`createChatHistory`): every chat is saved, listed in the sidebar and can be reopened.
- **Long-term memory** (`createAgentMemory`): the assistant saves facts about you and recalls them in new chats.
- **Tool cache** (`cachedTools`): a `get_weather` tool calls the [Open-Meteo](https://open-meteo.com) API, and its results are cached for 10 minutes.
- **Rate limit** (`createRateLimit`): 10 messages per user per minute, and 100 per minute for all users together (a new cookie means a new user). Over the limit, `/api/chat` returns 429.

There is no login. Each browser gets a random user id in an httpOnly cookie, set by the server in `proxy.ts`. Chats and memories are scoped to that id.

Try it: send "I live in Lisbon and I like jazz.", then click **New chat** and ask "What is the weather where I live?".

## Deploy on Railway

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/deploy/ai-chat-with-memory?referralCode=JN1RxX&utm_medium=integration&utm_source=template&utm_campaign=generic)

The template asks for the variables listed in [Environment variables](#environment-variables). The service builds with `npm run build`, starts with `npm start` and uses `/health` as its healthcheck.

## Run locally

1. Create a Redis database in the [Upstash Console](https://console.upstash.com). Copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from its **REST API** section.
2. Get an API key from [OpenAI](https://platform.openai.com/api-keys).
3. Copy the example env file and fill it in:
   ```sh
   cp .env.example .env
   ```
4. Install and start:
   ```sh
   npm install
   npm run dev
   ```
5. Open http://localhost:3000.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | Yes | REST URL of your Upstash Redis database. |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | REST token of your Upstash Redis database. |
| `OPENAI_API_KEY` | Yes | Your OpenAI API key. |
| `OPENAI_MODEL` | No | OpenAI model id. Defaults to `gpt-5.4-mini`. |

## How it works

- `lib/chat.ts` sets up chat history, memory, the rate limit and the cached tool, and streams a reply with `streamText`.
- `app/api/chat/route.ts` checks the rate limits, validates the request and calls the model. The browser sends only the new message. The server loads the rest of the chat from Redis and saves the whole chat when the reply ends. A chat holds up to 100 messages.
- `app/chat/[id]/page.tsx` loads a chat, the list of chats and the saved memories.

Chat history and memory use [Upstash Redis Search](https://upstash.com/docs/redis/search/introduction). They share one search index, so the app works on the free plan.

## Learn more

- [AgentKit for the AI SDK](https://upstash.com/docs/redis/sdks/agentkit/ai-sdk)
- [Upstash Redis](https://upstash.com/docs/redis/overall/getstarted)
- [Vercel AI SDK](https://ai-sdk.dev/docs)
- [Railway config as code](https://docs.railway.com/reference/config-as-code)
