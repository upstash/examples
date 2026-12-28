---
title: Live Poll with Vite, React, Hono and Redis
products: ["redis"]
stack: ["Vite", "React", "Hono", "Node.js"]
languages: ["ts"]
use_cases: ["Data Storage", "Ratelimit"]
author: "CahidArda"
---

# Live Poll with Vite, React, Hono and Redis


A poll built with Vite and React. A small [Hono](https://hono.dev) server counts the votes in Upstash Redis and allows 5 votes per minute per IP address with [`@upstash/ratelimit`](https://upstash.com/docs/redis/sdks/ratelimit-ts/overview).

The browser only calls `/api`. The Redis token stays on the server: don't give the variables a `VITE_` prefix, because Vite writes `VITE_` variables into the browser bundle.

- [`server/index.ts`](./server/index.ts): the API, and in production also the built app.
- [`src/App.tsx`](./src/App.tsx): shows the poll and handles the `429` response.
- [`vite.config.ts`](./vite.config.ts): forwards `/api` to the server in development.

## Run it

You need Node.js 22.18 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Clone the repo and install the packages:

   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/vite-react-hono-redis
   npm install
   ```

3. Put the REST URL and token from the database page in `.env`:

   ```sh
   cp .env.example .env
   ```

4. Start the app and open http://localhost:5173:

   ```sh
   npm run dev
   ```

## Deploy it

`npm run build` builds the app, and `npm start` serves the app and the API on `PORT` (default `3001`). Set the two Redis variables on your host.

Behind a proxy or load balancer, as on Render, Railway or Fly.io, also set `TRUST_PROXY` to the number of proxies in front, usually `1`. Otherwise all visitors share the limit of the proxy's IP address.

## Learn more

- [Upstash Redis with Vite](https://upstash.com/docs/redis/quickstarts/vite)
- [Rate limiting a Vite app](https://upstash.com/docs/redis/sdks/ratelimit-ts/vite)
- [More Vite setups](https://github.com/upstash/redis-js/tree/main/examples): Express, Netlify Functions and Vercel Functions
