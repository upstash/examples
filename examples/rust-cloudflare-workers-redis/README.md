---
title: Cached API on Cloudflare Workers in Rust with Redis
products: ["redis"]
stack: ["Rust", "Serverless"]
languages: ["rs"]
use_cases: ["Caching", "Ratelimit"]
platforms: ["Cloudflare"]
author: "CahidArda"
---

# Cached API on Cloudflare Workers in Rust with Redis


A Cloudflare Worker written in Rust with [workers-rs](https://github.com/cloudflare/workers-rs) that puts a cache and a rate limit in front of the GitHub API.

- `GET /repos/{owner}/{name}` returns a repository from Redis if it was requested in the last five minutes, and from GitHub otherwise.
- Each IP address gets 20 requests per minute, counted with a Redis transaction.

A Worker can't keep the long-lived TCP connection that Rust Redis clients expect, so [`src/redis.rs`](./src/redis.rs) calls the [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi) with `fetch`.

## Run it

You need [Node.js](https://nodejs.org) for Wrangler, and [Rust](https://rustup.rs) 1.91 or newer with the WebAssembly target:

```sh
rustup target add wasm32-unknown-unknown
```

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Clone the repo:

   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/rust-cloudflare-workers-redis
   ```

3. Put `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from the database page in `.dev.vars`:

   ```sh
   cp .dev.vars.example .dev.vars
   ```

4. Start the Worker. The first build installs `worker-build` and takes a few minutes:

   ```sh
   npx wrangler dev
   ```

Request a repository twice and compare the `X-Cache` header:

```sh
curl -i http://localhost:8787/repos/upstash/redis-js
# X-Cache: MISS
curl -i http://localhost:8787/repos/upstash/redis-js
# X-Cache: HIT
```

## Deploy it

```sh
npx wrangler secret put UPSTASH_REDIS_REST_URL
npx wrangler secret put UPSTASH_REDIS_REST_TOKEN
npx wrangler deploy
```

## Learn more

- [Rust Redis on Cloudflare Workers](https://upstash.com/docs/redis/quickstarts/rust-cloudflare-workers), the step-by-step guide
- [Transactions in the REST API](https://upstash.com/docs/redis/features/restapi#transactions)
