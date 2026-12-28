---
title: Visitors by Country with Vite, Cloudflare Workers and Redis
products: ["redis"]
stack: ["Vite", "React"]
languages: ["ts"]
use_cases: ["Analytics", "Leaderboard"]
platforms: ["Cloudflare"]
author: "CahidArda"
---

# Visitors by Country with Vite, Cloudflare Workers and Redis

A React app and a Worker API in one project with the [Cloudflare Vite plugin](https://developers.cloudflare.com/workers/vite-plugin/). The Worker reads the visitor's country from the request, counts it in a Redis sorted set and returns the top ten countries.

The browser only calls `/api`. The Redis token stays on the server: don't give the variables a `VITE_` prefix, because Vite writes `VITE_` variables into the browser bundle.

- [`worker/index.ts`](./worker/index.ts): the API. It uses [`@upstash/redis`](https://upstash.com/docs/redis/sdks/ts/overview), which works over HTTP.
- [`cloudflare.config.ts`](./cloudflare.config.ts): the Worker config, with the Redis credentials declared as secrets.
- [`src/App.tsx`](./src/App.tsx): shows the countries.

The Worker stores each IP address for 24 hours, to count a visitor once a day.

## Run it

You need Node.js 22.18 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Clone the repo and install the packages:

   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/vite-cloudflare-redis
   npm install
   ```

3. Put the REST URL and token from the database page in `.dev.vars`:

   ```sh
   cp .dev.vars.example .dev.vars
   ```

4. Start the app and open http://localhost:5173. The Worker runs in the Workers runtime next to the Vite dev server:

   ```sh
   npm run dev
   ```

## Deploy it

Put the credentials of your production database in `.prod.vars`, which has the same format as `.dev.vars` and is also in `.gitignore`. Then deploy the Worker together with its secrets:

```sh
cp .dev.vars.example .prod.vars
npm run deploy -- --secrets-file .prod.vars
```

The config declares both secrets as required, so the first deploy needs the file. Later deploys keep the secrets, and `npm run deploy` is enough.

## Learn more

- [Upstash Redis with Vite](https://upstash.com/docs/redis/quickstarts/vite)
- [Pipelines](https://upstash.com/docs/redis/sdks/ts/pipelining/pipeline-transaction)
