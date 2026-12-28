---
title: Caching for SvelteKit App with Redis
products: ["redis"]
stack: ["SvelteKit"]
use_cases: ["Caching"]
languages: ["js"]
platforms: ["Vercel"]
author: "CahidArda"
---

<br />
<div align="center">

  <h3 align="center">Caching for SvelteKit App with Redis</h3>

  <p align="center">
    A SvelteKit endpoint that increments a counter in Upstash Redis.
  </p>
</div>

### Developing

Requires Node.js 22.17 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Copy `.env.example` to `.env`, and fill in `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from the REST API section of the database page.
3. Install the dependencies and start the development server:

```bash
npm install
npm run dev
```

With the Vercel and Upstash integration, you can use `KV_REST_API_URL` and `KV_REST_API_TOKEN` instead.

### Deploying

`npm run build` creates a production build, and `npm run preview` serves it locally. The example uses [`adapter-auto`](https://svelte.dev/docs/kit/adapter-auto), which picks the right adapter on Vercel, Netlify and Cloudflare. Set the same environment variables on the platform.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
