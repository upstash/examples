---
title: Fly Example with Redis
products: ["redis"]
languages: ["js"]
platforms: ["fly.io"]
stack: ["Node.js"]
use_cases: ["State Store"]
author: "enesakar"
---

<br />
<div align="center">

  <h3 align="center">Fly Example with Redis</h3>

  <p align="center">
    Explore the seamless integration of Redis in Fly applications with this example project, harnessing the power of distributed caching and efficient data storage.
  </p>
</div>

This is a simple application, based on the Node.js guide in the [fly.io documentation](https://fly.io/docs/js/), showing how to deploy a Node application that counts its visitors in Upstash Redis.

### Run Locally

Copy `.env.example` to `.env` and fill in the REST URL and token of your database.

```bash
npm install
npm run dev
```

### Deploy

```bash
fly launch --no-deploy
fly secrets set UPSTASH_REDIS_REST_URL=<YOUR_REST_URL> UPSTASH_REDIS_REST_TOKEN=<YOUR_REST_TOKEN>
fly deploy
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
