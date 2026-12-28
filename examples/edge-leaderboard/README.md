---
title: Leaderboard with Cloudflare and Redis
products: ["redis"]
languages: ["js"]
stack: ["Node.js"]
platforms: ["Cloudflare"]
use_cases: ["Leaderboard"]
author: "noahfschr"
---


<br />
<div align="center">

  <h3 align="center">Leaderboard with Cloudflare and Redis</h3>

  <p align="center">
    Implement a Leaderboard API At the Edge using Cloudflare Workers and Redis.
  </p>
</div>

See the [tutorial](https://upstash.com/docs/redis/tutorials/edge_leaderboard).

## Run the Example

- Copy `.dev.vars.example` to `.dev.vars`
- Fill in the REST URL and token of your [Upstash](https://upstash.com) database
- Run `npm install` and `npm run dev`

```bash
curl -X POST 'http://localhost:8787/?player=ada&score=42'
curl http://localhost:8787/
```

The leaderboard is cached for 10 seconds with the [Cache API](https://developers.cloudflare.com/workers/runtime-apis/cache/), so a new score can take that long to appear. On a `workers.dev` domain the Cache API does nothing. Use a custom domain to benefit from it.

## Deploy

```bash
npx wrangler secret put UPSTASH_REDIS_REST_URL
npx wrangler secret put UPSTASH_REDIS_REST_TOKEN
npm run deploy
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
