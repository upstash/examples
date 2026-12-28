---
title: Edge Analytics with Cloudflare Workers
products: ["redis"]
languages: ["js"]
stack: ["Node.js"]
platforms: ["Cloudflare"]
use_cases: ["Analytics"]
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center">Edge Analytics with Cloudflare Workers</h3>

  <p align="center">
Access log analytics with CloudFlare Workers and Upstash Redis.
  </p>
</div>

This example performs edge analytics on access logs using Cloudflare Workers and Upstash Redis, extracting page views, unique visitors, top countries, and top pages for a specified date.

- `cloudflare-workers/index.js` is a Worker that stores the URL, country, IP address and `Accept` header of each request in a Redis list per day (UTC).
- `index.js` reads the list of a day and prints the report.

### Run the Worker

Copy `cloudflare-workers/.dev.vars.example` to `cloudflare-workers/.dev.vars` and fill in the REST URL and token of your database.

```bash
npm install
npm run dev
```

To deploy, add the same values as secrets:

```bash
npx wrangler secret put UPSTASH_REDIS_REST_URL --config cloudflare-workers/wrangler.jsonc
npx wrangler secret put UPSTASH_REDIS_REST_TOKEN --config cloudflare-workers/wrangler.jsonc
npm run deploy
```

### Print the Report

Copy `.env.example` to `.env` and set `REDIS_URL` to the TCP connection string of the same database.

```bash
npm run analyze                # today
npm run analyze -- 2026-01-31  # another day
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
