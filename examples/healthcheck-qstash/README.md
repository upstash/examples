---
title: Health Check Application
products: ["redis", "qstash"]
languages: ["ts"]
stack: ["Next.js"]
platforms: ["Vercel"]
use_cases: ["Task Scheduling", "State Store"]
preview_url: https://healthcheck.upstash.app
deploy_to_vercel_url: "https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fupstash%2Fhealthcheck-example&env=QSTASH_CURRENT_SIGNING_KEY,QSTASH_NEXT_SIGNING_KEY,NEXT_PUBLIC_UPSTASH_REDIS_REST_URL,NEXT_PUBLIC_UPSTASH_REDIS_REST_TOKEN,QSTASH_REST_TOKEN,APP_URL"
author: "fahreddinozcan"
---

<br />
<div align="center">

  <h3 align="center">Health Check Application</h3>

  <p align="center">
    Create a serverless health check service using QStash and Upstash Redis
  </p>
</div>

This example monitors the uptime of a website or an API without a long running server. It uses QStash to schedule the checks, Upstash Redis to store the state and the results, and Next.js for the page and the routes.

## How it works

- `proxy.ts` gives every visitor a random session token in an HTTP-only cookie. The token is the key of the visitor's data in Redis.
- `app/api/updateSchedule` creates, updates and deletes a [QStash schedule](https://upstash.com/docs/qstash/features/schedules).
- QStash calls `app/edge/ping` on that schedule. The route [verifies the signature](https://upstash.com/docs/qstash/howto/signature), requests the URL and appends the latency and the time to a [JSON](https://upstash.com/docs/redis/sdks/ts/commands/json/arrappend) array in Redis.
- `app/api/ping` returns the last results. The page polls it every 4 seconds.

The Redis and QStash tokens are only used on the server.

## Run it locally

1. Clone the repo and install the packages
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/healthcheck-qstash
   npm install
   ```
2. QStash can not call `localhost`, so start the [local QStash server](https://upstash.com/docs/qstash/howto/local-development). It prints the values of the `QSTASH_` variables.
   ```sh
   npx @upstash/qstash-cli@latest dev
   ```
3. Copy `.env.example` to `.env.local`. Fill in the QStash values, and the REST URL and token of a Redis database from the [Upstash Console](https://console.upstash.com).
4. Start the app and open [http://localhost:3000](http://localhost:3000)
   ```sh
   npm run dev
   ```

## Deployment

Import your copy of this project in Vercel, or run `npx vercel` in this directory, and set these environment variables. `APP_URL` is the URL of the deployment, for example `https://my-healthcheck.vercel.app`.

```
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
QSTASH_TOKEN=
QSTASH_CURRENT_SIGNING_KEY=
QSTASH_NEXT_SIGNING_KEY=
APP_URL=
```

Every visitor can create a schedule, and the server requests the URL they enter. Add authentication before you make your own deployment public.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
