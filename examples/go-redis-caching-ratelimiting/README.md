---
title: Caching and Rate Limiting in Go with net/http and Redis
products: ["redis"]
stack: ["Go"]
languages: ["go"]
use_cases: ["Caching", "Ratelimit"]
author: "CahidArda"
---

# Caching and Rate Limiting in Go with net/http and Redis


A Go API on the standard library's `net/http` that uses Upstash Redis through [go-redis](https://github.com/redis/go-redis) for two things:

- [`cache.go`](./cache.go): a cache-aside helper for slow lookups, with a TTL. It is generic, so it caches any type that `encoding/json` can handle.
- [`ratelimit.go`](./ratelimit.go): middleware that allows 10 requests per minute per client IP with [redis_rate](https://github.com/go-redis/redis_rate). The count is in Redis, so all instances of the app share it.

Both give Redis one second to answer and then go on without it, so a Redis outage makes the API slower instead of taking it down.

Using Gin, Echo or Fiber? The same code with their middleware is in [Go Redis Caching and Rate Limiting](https://upstash.com/docs/redis/quickstarts/go-gin-echo-fiber).

## Run it

You need [Go](https://go.dev/dl/) 1.26 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com). Copy the connection string from the **TCP** tab of the **Connect** section. It starts with `rediss://`, which turns on TLS.
2. Clone the repo:

   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/go-redis-caching-ratelimiting
   ```

3. Put the connection string in `.env` and load it into your shell:

   ```sh
   cp .env.example .env
   set -a; . ./.env; set +a
   ```

4. Start the server:

   ```sh
   go run .
   ```

Request the same product twice. The first request waits 300 ms for the simulated database, the second comes from Redis:

```sh
curl -i http://localhost:8080/products/42
# X-Cache: MISS
curl -i http://localhost:8080/products/42
# X-Cache: HIT
```

Send more than 10 requests within a few seconds and the API answers `429` with a `Retry-After` header.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `REDIS_URL` | Yes | The `rediss://` connection string |
| `PORT` | No | Port to listen on. Defaults to `8080` |
| `TRUST_PROXY` | No | Number of proxies in front of the app, usually `1` on a hosting platform. The client IP is then read from `X-Forwarded-For`. Leave it unset when the app is exposed directly, or any client can pick its own IP and skip the limit. |

## Learn more

- [Deploy a Go app to Fly.io](https://upstash.com/docs/redis/quickstarts/go-fly)
- [go-redis pool settings](https://upstash.com/docs/redis/howto/connect-client#go)
