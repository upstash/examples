---
title: URL Shortener in Rust with Axum and Redis
products: ["redis"]
stack: ["Rust", "Axum"]
languages: ["rs"]
use_cases: ["Data Storage", "Analytics"]
author: "CahidArda"
---

# URL Shortener in Rust with Axum and Redis


A URL shortener built with [Axum](https://github.com/tokio-rs/axum) and [redis-rs](https://github.com/redis-rs/redis-rs). Each link is a Redis hash with the target URL and a click counter, and expires on its own.

- `POST /links` creates a short link with `HSETNX`, so a code that is already taken is never overwritten.
- `GET /{code}` redirects and counts the click, in one round trip with a small Lua script.
- `GET /links/{code}` returns the number of clicks.

The Redis code is in [`src/links.rs`](./src/links.rs). The app keeps one TLS connection to Redis: redis-rs's `ConnectionManager` multiplexes all requests over it and reconnects when it drops, so you don't need a connection pool.

## Run it

You need [Rust](https://rustup.rs) 1.88 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com). Copy the connection string from the **TCP** tab of the **Connect** section. It starts with `rediss://`, which turns on TLS.
2. Clone the repo:

   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/rust-axum-redis-url-shortener
   ```

3. Put the connection string in `.env` and load it into your shell:

   ```sh
   cp .env.example .env
   set -a; . ./.env; set +a
   ```

4. Start the server:

   ```sh
   cargo run
   ```

5. Create a link. `ttl` is in seconds and defaults to 30 days:

   ```sh
   curl http://localhost:8080/links \
     -H "Authorization: Bearer dev-secret" \
     -H "Content-Type: application/json" \
     -d '{"url": "https://upstash.com/docs/redis", "ttl": 86400}'
   # {"code":"DE7bdV8","expiresIn":86400,"shortUrl":"http://localhost:8080/DE7bdV8"}
   ```

   Open the `shortUrl` in a browser, then see its clicks:

   ```sh
   curl http://localhost:8080/links/DE7bdV8 -H "Authorization: Bearer dev-secret"
   ```

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `REDIS_URL` | Yes | The `rediss://` connection string |
| `CREATE_SECRET` | Yes | Bearer token for the `/links` routes. Without it anyone could hide a link behind your domain |
| `BASE_URL` | No | The address short links start with. Defaults to `http://localhost:$PORT` |
| `PORT` | No | Port to listen on. Defaults to `8080` |

## Learn more

- [Rust Redis with Axum and Fly.io](https://upstash.com/docs/redis/quickstarts/rust-axum): caching, rate limiting and a `Dockerfile` to deploy it
- [Connect a Rust client](https://upstash.com/docs/redis/howto/connect-client#rust)
