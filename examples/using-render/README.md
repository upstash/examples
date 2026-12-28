---
title: Using Render and Next.js with Upstash
products: ["redis"]
languages: ["js"]
platforms: ["Vercel"]
stack: ["Next.js"]
use_cases: ["State Store"]
author: "rpxs"
---

<br />
<div align="center">

  <h3 align="center">Using Render and Next.js with Upstash</h3>

  <p align="center">
    Learn how to utilize Redis with Render and Next.js. Deploy the project to Vercel.
  </p>
</div>

A page that counts its views in Upstash Redis and is rendered on the server.

## Getting Started

1. Clone the repo
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/using-render
   ```
2. Install the packages
   ```sh
   npm install
   ```
3. Create a Redis database in the [Upstash Console](https://console.upstash.com) and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in `.env.local`
   ```sh
   cp .env.example .env.local
   ```
4. Start the development server
   ```sh
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) with your browser.


## Deploy on Render

1. Create a new [Web Service](https://render.com/docs/web-services) from your copy of this project. If you use a fork of the examples repo, set the root directory to `examples/using-render`.
2. Set the build command to `npm install && npm run build` and the start command to `npm start`.
3. Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` as [environment variables](https://render.com/docs/configure-environment-variables).

The same project also runs on [Vercel](https://vercel.com/docs/frameworks/nextjs) with the same two environment variables.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
