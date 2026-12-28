---
title: Next.js Todo App
products: ["redis"]
stack: ["Next.js"]
languages: ["js"]
use_cases: ["Data Storage"]
author: "enesakar"
---

<br />
<div align="center">

  <h3 align="center">Next.js Todo App</h3>

  <p align="center">
   Create a functioning todo app with Next.js
  </p>
</div>

A todo list that is stored in a Redis list. It calls the [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi) with `fetch`, without an SDK. See `lib/redis.js` for the client, and `pages/api` for the commands.

The [blog post](https://upstash.com/blog/nextjs-todo) explains the example in detail.

## Getting Started

1. Clone the repo
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/nextjs-todo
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

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
