---
title: Use Redis in Fastly Compute
products: ["redis"]
languages: ["js"]
platforms: ["Fastly"]
stack: ["Node.js"]
use_cases: ["State Store"]
author: "enesakar"
---

<br />
<div align="center">

  <h3 align="center">Use Redis in Fastly Compute</h3>

  <p align="center">
    Unlock the potential of Redis within Fastly Compute to boost scalability, accelerate data retrieval, and optimize caching capabilities effortlessly
  </p>
</div>

See the [blog post](https://upstash.com/blog/fastly-compute-edge-with-redis) to learn more.

### Run Locally

In `fastly.toml`, replace `https://YOUR_ENDPOINT.upstash.io` with the REST URL of your database. Then run:

```bash
npm install
export UPSTASH_REDIS_REST_URL=<YOUR_REST_URL>
export UPSTASH_REDIS_REST_TOKEN=<YOUR_REST_TOKEN>
npm run dev
```

Open http://127.0.0.1:7676.

### Deploy

```bash
npm run deploy
```

The first deploy asks for the host of your database (`YOUR_ENDPOINT.upstash.io`), its REST URL and its REST token. It creates the `upstash-db` backend and the `upstash` secret store from them.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
