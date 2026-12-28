---
title: Next.js Todo App with Redis
products: ["redis"]
stack: ["Next.js"]
languages: ["js"]
use_cases: ["Data Storage"]
platforms: ["Vercel"]
preview_url: "https://next-todo-app-with-redis.vercel.app/"
author: "ademilter"
---

<br />
<div align="center">

  <h3 align="center">Next.js Todo App with Redis</h3>

  <p align="center">
   Create your todo app with Next.js and Redis
  </p>
</div>

### Demo

[Demo](https://next-todo-app-with-redis.vercel.app/)

The todos are stored in a Redis hash with [@upstash/redis](https://github.com/upstash/redis-js). See `lib/redis.js` and `pages/api/todo`.

## Getting Started

1. Clone the repo
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/next-todo-app-with-redis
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
