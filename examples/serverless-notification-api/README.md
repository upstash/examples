---
title: Serverless Notification API with Redis
products: ["redis"]
stack: ["React"]
languages: ["js"]
use_cases: ["Session Management"]
author: "enesakar"
---

<br />
<div align="center">

  <h3 align="center">Serverless Notification API with Redis</h3>

  <p align="center">
    Notify the users of a web app about new versions and announcements, with a serverless function and Redis.
  </p>
</div>

The notifications are in a Redis sorted set, `messages`. The score of each one is its version. The browser remembers the last version it has seen, and asks the function in `api/notification.js` for a newer one when the page loads. The function keeps the Redis token on the server.

### Getting Started

Requires Node.js 22.13 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Copy `.env.example` to `.env`, and fill in `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from the REST API section of the database page. The read-only token is enough.
3. Install the dependencies and start the development server:

```bash
npm install
npm run dev
```

4. Add a notification in the CLI tab of the Upstash Console, and reload the page:

```
ZADD messages 1 "Version 1 is out"
```

Each notification is shown once. Use a higher score for the next one.

`npm run build` creates a production build, and `npm test` runs the tests.

### Deploying

The example works on [Vercel](https://vercel.com/docs/frameworks/frontend/vite) without configuration: the page is served as static files, and `api/notification.js` becomes a function. Set the same environment variables in the project. The function uses the standard `Request` and `Response` objects, so it is easy to move to another platform.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
