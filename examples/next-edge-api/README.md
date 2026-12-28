---
title: Next.js API
products: ["redis"]
stack: ["Next.js"]
languages: ["ts"]
use_cases: ["State Store"]
author: "enesakar"
---

<br />
<div align="center">

  <h3 align="center">Next.js API</h3>

  <p align="center">
   Boost your Next.js API development with Upstash Redis, integrating powerful caching, efficient data storage, and real-time data processing for scalable and robust applications.
  </p>
</div>

An API route that counts requests per country in Upstash Redis with `INCR`, and a page that calls it.

## Getting Started

1. Clone the repo
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/next-edge-api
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


The API route is in `pages/api/hello.ts`. It reads the country from the `x-vercel-ip-country` header, which [Vercel adds to every request](https://vercel.com/docs/headers/request-headers#x-vercel-ip-country). Locally the header is missing, so the location is `World`.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
