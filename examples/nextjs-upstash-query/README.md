---
title: "@upstash/query with Next.js"
products: ["redis"]
stack: ["Next.js"]
platforms: ["Vercel"]
languages: ["ts"]
use_cases: ["Data Storage"]
blog_url: "https://upstash.com/blog/query"
author: "chronark"
---

<br />
<div align="center">

  <h3 align="center">@upstash/query with Next.js</h3>

  <p align="center">
   Using @upstash/query with Next.js server components to build blazing fast filters on your data.
  </p>
</div>

The page creates deployments and filters them by project, author or status. The collection and its indexes are defined in `lib/db.ts`.

## Getting Started

1. Create a Redis database in the [Upstash Console](https://console.upstash.com) and get the REST URL and token.
2. Add them to your `.env.local` file
```env
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

3. Install the packages and run the development server:

```bash
npm install
npm run dev
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)

