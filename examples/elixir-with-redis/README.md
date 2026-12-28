---
title: Elixir with Redis
products: ["redis"]
stack: ["Elixir", "Phoenix"]
platforms: ["fly.io"]
languages: ["elixir"]
use_cases: ["State Store"]
author: "CahidArda"
---

<br />
<div align="center">

  <h3 align="center">Elixir with Redis</h3>

  <p align="center">
    Discover the capabilities of deploying a Phoenix app on Fly with an Upstash Redis database, improving your application's performance and scalability. Harness the power of Redis as a high-performance data store, seamlessly integrated with a Phoenix app.
  </p>
</div>

A sample Phoenix app deployed on Fly which uses Redis to store results of requests to an external API.

See the [tutorial](https://upstash.com/docs/redis/quickstarts/elixir) for details.

### Run Locally

You need Elixir 1.19.3 or newer, a Redis database from the [Upstash Console](https://console.upstash.com) and an API key from [WeatherAPI](https://www.weatherapi.com).

```bash
export REDIS_URL=<YOUR_REDIS_URL> # rediss://default:YOUR_TOKEN@YOUR_ENDPOINT.upstash.io:6379
export WEATHER_API_KEY=<YOUR_API_KEY>
mix setup
mix phx.server
```

Open http://localhost:4000. http://localhost:4000/status shows if the app can reach Redis. `mix test` needs `REDIS_URL` too.

### Deploy

`fly launch` creates the app and can add a Redis database, which sets `REDIS_URL`. If that URL is a private `redis://` address of Fly.io, which is IPv6 only, also set `REDIS_IPV6`:

```bash
fly launch --no-deploy
fly secrets set WEATHER_API_KEY=<YOUR_API_KEY> SECRET_KEY_BASE=$(mix phx.gen.secret) REDIS_IPV6=true
fly deploy
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)


