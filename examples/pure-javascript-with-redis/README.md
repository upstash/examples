---
title: Vanilla JavaScript with Redis
products: ["redis"]
stack: ["Node.js"]
languages: ["js"]
use_cases: ["State Store"]
author: "ademilter"
---

<br />
<div align="center">

  <h3 align="center">Vanilla JavaScript with Redis</h3>

  <p align="center">
    Example of using the Redis Upstash API with Pure Javascript
  </p>
</div>

A todo app that uses Redis with plain JavaScript: no framework, no build step and no dependencies.

### Getting Started

Requires Node.js 22 or newer. There is nothing to install.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Copy `.env.example` to `.env`, and fill in `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from the REST API section of the database page.
3. Start the server, and open [http://localhost:3000](http://localhost:3000):

```bash
npm start
```

### Why is there a server?

The Upstash REST API works from a browser too, but then every visitor can read the token in the source of the page, and use it to change or delete everything in the database. So `public/script.js` calls `server.js`, which holds the token and only runs the commands that the page needs.

If a page only reads public data, you can call the [REST API](https://upstash.com/docs/redis/features/restapi) from the browser with the read-only token of the database. Remember that it can read every key.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
