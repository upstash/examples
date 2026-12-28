---
title: Next.js with Redis
products: ["redis"]
stack: ["Next.js"]
use_cases: ["State Store"]
languages: ["js"]
author: "CahidArda"
---

<br />
<div align="center">

  <h3 align="center">Next.js with Redis</h3>

  <p align="center">
   Transform your Next.js applications with Redis as a state holder, enabling efficient state management, scalability, and real-time updates for an enhanced user experience.
  </p>
</div>

A button that calls an API route, which counts the calls in Redis. See `src/app/api/increment/route.ts`.

## Getting Started

1. Clone the repo
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/nextjs-with-redis
   ```
2. Install the packages
   ```sh
   npm install
   ```
3. Create a Redis database in the [Upstash Console](https://console.upstash.com) and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in `.env.local`
   ```sh
   cp .env.local.example .env.local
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
