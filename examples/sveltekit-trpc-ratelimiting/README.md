---
title: SvelteKit Todo App with Redis
products: ["redis"]
stack: ["SvelteKit"]
languages: ["ts"]
use_cases: ["Ratelimit"]
author: "multiplehats"
---

<br />
<div align="center">

  <h3 align="center">Ratelimiting tRPC Requests in SvelteKit - Basic Example</h3>

  <p align="center">
    This "high five a cat" app showcases how you can ratelimit requests in your tRPC routes in SvelteKit using Upstash Redis.
  </p>
</div>

The limit is applied by a tRPC middleware, `src/lib/api/middlewares/ratelimitMidleware.ts`: one high five per minute for each IP address.

### Developing

Requires Node.js 22.17 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Copy `.env.example` to `.env`, and fill in `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from the REST API section of the database page.
3. Install the dependencies and start the development server:

```bash
npm install
npm run dev
```

### Deploying

`npm run build` creates a production build, and `npm run preview` serves it locally. The example uses [`adapter-auto`](https://svelte.dev/docs/kit/adapter-auto), which picks the right adapter on Vercel, Netlify and Cloudflare. Set the same environment variables on the platform.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
