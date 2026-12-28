---
title: Blazing fast websites with Remix on Cloudflare Workers and Upstash Redis
products: ["redis"]
stack: ["Node.js", "Remix"]
platforms: ["Cloudflare"]
languages: ["js"]
use_cases: ["State Store"]
author: "zunkelty"
---

<br />
<div align="center">

  <h3 align="center">Blazing fast websites with Remix on Cloudflare Workers and Upstash Redis</h3>

  <p align="center">
    A Remix app deployed on Cloudflare Workers.
  </p>
</div>

This example showcases how to build a Remix app that uses Upstash Redis and is deployed on Cloudflare Workers. Remix v2 continues as [React Router](https://reactrouter.com) in framework mode, so that is what the code uses. It runs on Workers with the [Cloudflare Vite plugin](https://developers.cloudflare.com/workers/vite-plugin/).

See the [blog post](https://upstash.com/blog/fast-websites-with-remix-on-cloudflare-and-upstash-redis) for details. It was written for Remix v1, so the setup and the imports differ.

### Developing

Requires Node.js 22.22 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com). Choose more than one region to get a Global Database.
2. Copy `.env.example` to `.env`, and fill in `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from the REST API section of the database page.
3. Install the dependencies and start the development server:

```bash
npm install
npm run dev
```

`npm start` runs the production build locally, in the Workers runtime.

### Deploying

The first deployment also uploads the two values in `.env` as [secrets](https://developers.cloudflare.com/workers/configuration/secrets/):

```bash
npm run deploy -- --secrets-file .env
```

After that, `npm run deploy` is enough.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
