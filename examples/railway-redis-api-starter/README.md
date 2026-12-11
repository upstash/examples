---
title: "Redis API starter on Railway"
products: ["redis"]
stack: ["Hono", "Node.js"]
use_cases: ["Caching", "SessionManagement", "Ratelimit"]
platforms: ["Railway"]
author: "CahidArda"
---

# Redis API starter on Railway

A small [Hono](https://hono.dev) API on Node.js that shows three everyday Redis patterns with [Upstash Redis](https://upstash.com/docs/redis/overall/getstarted):

- **Cache-aside**: `GET /api/data/:id` calls a slow upstream (a local fake with a 1 second delay) and caches the JSON for 60 seconds. The `X-Cache` header says `HIT` or `MISS`. `DELETE /api/data/:id` invalidates the entry.
- **Sessions**: a random session id in an httpOnly, `SameSite=Lax` cookie. The data is stored in Redis and expires after 24 hours without use.
- **Rate limiting**: [`@upstash/ratelimit`](https://upstash.com/docs/redis/sdks/ratelimit-ts/overview) allows 10 requests per 10 seconds per client IP (from `X-Real-IP`, which Railway sets) on every `/api` route, with `X-RateLimit-*` headers and `429` responses.

Open `/` in a browser to try each feature and see the headers.

## Deploy on Railway

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/deploy/upstash-redis-api-starter?referralCode=JN1RxX&utm_medium=integration&utm_source=template&utm_campaign=generic)

The template asks for `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

To deploy it yourself without the template, create a Railway service from this repository and set, in the service settings:

- Root Directory: `examples/railway-redis-api-starter`
- Config-as-code path: `/examples/railway-redis-api-starter/railway.json` (Railway does not look for it under the root directory)
- Variables: `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`

`railway.json` sets the build and start commands and the `/health` healthcheck. Generate a public domain to open the app.

## Run locally

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Copy `.env.example` to `.env` and fill in `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from the database page.
3. Install and start:

   ```sh
   npm install
   npm run dev
   ```

4. Open http://localhost:3000.

## Routes

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/` | Demo page |
| GET | `/health` | Healthcheck, returns `{"status":"ok"}` |
| GET | `/api/data/:id` | Cached read from the slow upstream |
| DELETE | `/api/data/:id` | Removes the cached entry |
| GET | `/api/session` | Reads the session and renews its expiry |
| POST | `/api/session` | Sets `name` (JSON body `{"name":"Ada"}`) and issues a new session id |
| DELETE | `/api/session` | Logs out: deletes the session and the cookie |
| GET | `/api/ping` | Cheap route for trying the rate limit |

All keys start with `starter:` (`starter:cache:*`, `starter:session:*`, `starter:ratelimit:*`).

## Environment variables

| Name | Required | Description |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | Yes | REST URL of your Upstash Redis database |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | REST token of your Upstash Redis database |
| `KEY_PREFIX` | No | Prefix for every key the app writes. Default `starter` |
| `PORT` | No | Port to listen on. Railway sets it. Default `3000` |

## Learn more

- [Upstash Redis TypeScript SDK](https://upstash.com/docs/redis/sdks/ts/overview)
- [Rate limiting algorithms](https://upstash.com/docs/redis/sdks/ratelimit-ts/algorithms)
- [Railway config as code](https://docs.railway.com/reference/config-as-code)
