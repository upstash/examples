---
title: Guest book with Sveltekit Edge
products: ['redis']
stack: ['Sveltekit']
platforms: ['Vercel']
languages: ['ts']
use_cases: ['State Store']
author: 'geoffrich'
---

<br />
<div align="center">

  <h3 align="center">Guest book with SvelteKit</h3>

  <p align="center">
    Build a guest book using SvelteKit and Upstash Redis, and deploy it to Vercel.
  </p>
</div>

Visitors sign the guest book with one click. Their city and country come from the headers that Vercel adds to each request, and are counted in Redis. Locally, a made-up location is used.

[Live demo](https://sveltekit-edge-guestbook.vercel.app/)

> This example was written for Vercel Edge Functions. SvelteKit's Vercel adapter no longer supports the edge runtime, so it now runs on Vercel Functions with the Node.js runtime. The code that reads and writes Redis is the same.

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
