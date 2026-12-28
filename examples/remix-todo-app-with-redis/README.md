---
title: Remix Todo App with Redis
products: ["redis"]
stack: ["Node.js", "Remix"]
languages: ['ts']
use_cases: ["State Store"]
author: "chronark"
---

<br />
<div align="center">

  <h3 align="center">Remix Todo App with Redis</h3>

  <p align="center">
    A todo app with Remix. The todos are stored in an Upstash Redis hash.
  </p>
</div>

Remix v2 continues as [React Router](https://reactrouter.com) in framework mode, so that is what the code uses.

### Getting Started

Requires Node.js 22.22 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Copy `.env.example` to `.env`, and fill in `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from the REST API section of the database page.
3. Install the dependencies and start the development server:

```bash
npm install
npm run dev
```

`npm run build` creates a production build, and `npm start` serves it. It runs on any platform that runs Node.js. See the [deployment guide](https://reactrouter.com/start/framework/deploying).

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
