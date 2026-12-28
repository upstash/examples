---
title: Use Redis in Cloudflare Workers
products: ["redis"]
languages: ["js"]
stack: ["Node.js"]
platforms: ["Cloudflare"]
use_cases: ["State Store"]
author: "enesakar"
---

<br />
<div align="center">

  <h3 align="center">Use Redis in Cloudflare Workers</h3>

  <p align="center">
    Effortlessly leverage the power of Upstash Redis within Cloudflare Workers to enhance scalability, performance, and data caching capabilities.
  </p>
</div>

See the [article](https://upstash.com/docs/redis/tutorials/cloudflare_workers_with_redis).

The Worker reads the country of the visitor from the `CF-IPCountry` header and returns the greeting stored in Redis under that key.

### Run Locally

Set a greeting in the CLI tab of the [Upstash Console](https://console.upstash.com), for example `SET US "Good morning!"`. Then copy `.dev.vars.example` to `.dev.vars`, fill in the REST URL and token of your database, and run:

```bash
npm install
npm run dev
curl -H 'CF-IPCountry: US' http://localhost:8787/
```

### Deploy

```bash
npx wrangler secret put UPSTASH_REDIS_REST_URL
npx wrangler secret put UPSTASH_REDIS_REST_TOKEN
npm run deploy
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
