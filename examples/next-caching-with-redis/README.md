---
title: Caching for Next.js App with Redis
products: ["redis"]
stack: ["Next.js"]
use_cases: ["Caching"]
languages: ["js"]
platforms: ["Vercel"]
blog_url: "https://upstash.com/blog/nextjs-caching-with-redis"
preview_url: "https://next-caching-with-redis.vercel.app/"
author: "ademilter"
---

<br />
<div align="center">

  <h3 align="center">Caching for Next.js App with Redis</h3>

  <p align="center">
   Speed up your Next.js application using Serverless Redis
  </p>
</div>

See [the app](https://next-caching-with-redis.vercel.app/) and see [the blog post](https://upstash.com/blog/nextjs-caching-with-redis).

The API route in `pages/api/data.js` reads the ten countries with the most COVID-19 cases from [disease.sh](https://disease.sh) and keeps the response in Redis for 60 seconds. The page shows whether the data came from the API or from Redis, and how long it took.

## Getting Started

1. Clone the repo
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/next-caching-with-redis
   ```
2. Install the packages
   ```sh
   npm install
   ```
3. Create a Redis database in the [Upstash Console](https://console.upstash.com). Copy the TCP connection string, which starts with `rediss://`, and set it as `REDIS_URL` in `.env.local`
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
