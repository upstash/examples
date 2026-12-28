---
title: Next.js Edge Functions
products: ["redis"]
stack: ["Next.js"]
languages: ["ts"]
blog_url: "https://upstash.com/blog/getstarted-nextjs-edge-with-redis"
use_cases: ["Data Storage"]
author: "chronark"
---

<br />
<div align="center">

  <h3 align="center">Next.js Edge Functions</h3>

  <p align="center">
   Supercharge Next.js Edge Functions with Upstash Redis, integrating caching, efficient data storage, and real-time data processing for lightning-fast and highly responsive edge computing.
  </p>
</div>

Next.js answers `/api/hello` from [Proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy) (formerly Middleware) with a greeting that is stored in Upstash Redis per country.

See [the blog post](https://upstash.com/blog/getstarted-nextjs-edge-with-redis) to learn more. The post was written for Next.js 12 and uses a `pages/api/_middleware.ts` file on the Edge runtime. Next.js has since replaced nested middleware with a single `proxy.ts` file in the project root, which runs on the Node.js runtime. This example uses `proxy.ts`.

## Getting Started

1. Clone the repo
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/nextjs-edge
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


Add some greetings to the database, for example in the CLI tab of the Upstash Console:

```
SET US "Hello from the US"
SET DE "Hallo aus Deutschland"
SET TR "Turkiye'den merhaba"
```

The country comes from the `x-vercel-ip-country` header, which [Vercel adds to every request](https://vercel.com/docs/headers/request-headers#x-vercel-ip-country). Locally it falls back to `US`. You can send the header yourself to try another country:

```sh
curl -H "x-vercel-ip-country: DE" http://localhost:3000/api/hello
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
