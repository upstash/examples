---
title: Next.js Waiting Room
products: ["redis"]
stack: ["Next.js"]
platforms: ["Vercel"]
languages: ["ts"]
use_cases: ["Queue"]
blog_url: "https://upstash.com/blog/nextjs-edge-waiting-room"
author: "chronark"
---

<br />
<div align="center">

  <h3 align="center">Next.js Waiting Room</h3>

  <p align="center">
   Next.js project bootstrapped with create-next-app, featuring local development server, API routes, and seamless deployment using Vercel, with resources for learning and documentation.
  </p>
</div>

A waiting room for a Next.js site, built with [Proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy) (formerly Middleware) and Upstash Redis. Every active visitor has a key in Redis that expires after 30 seconds. A visit renews it when the last renewal is more than 15 seconds ago. When there are 10 active visitors, new visitors see a waiting page that refreshes itself every 30 seconds.

The logic is in `proxy.ts`. Change `TOTAL_ACTIVE_USERS` and `SESSION_DURATION_SECONDS` there to change the limits.

The number of active visitors is the number of keys in the database (`DBSIZE`), so use a database that holds nothing else. The count and the new key are two separate commands, so a few visitors who arrive at the same moment can exceed the limit.

## Getting Started

1. Clone the repo
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/nextjs-waiting-room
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


Open the site in different browsers, or run `for i in $(seq 1 10); do curl -s -o /dev/null http://localhost:3000; done`, to fill the room.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
