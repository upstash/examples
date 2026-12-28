---
title: NestJS Url Shortener with Upstash Redis
products: ["redis"]
stack: ["Node.js"]
languages: ["ts"]
use_cases: ["State Store"]
author: "ogzhanolguncu"
---

# NestJS Upstash Redis URL Shortener

A simple URL shortener implemented in NestJS using Upstash Redis.

## Features

- **Shorten URL**: `POST /shorten?linkToShorten=<url>&userId=<id>` stores the URL for 8 hours, and returns its ID.
- **Retrieve Shortened URL**: `GET /get-shortened-url/:id` returns the original URL of an ID.
- **Retrieve All Shortened URLs**: `GET /get-all-shortened-url/:id` returns all URLs of a user ID.

## Run it

Requires Node.js 22.12 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Copy `.env.example` to `.env`, and fill in `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from the REST API section of the database page.
3. Install the dependencies and start the server:

```bash
npm install
npm run start:dev
```

4. Send a request:

```bash
curl -X POST "http://localhost:3000/shorten?linkToShorten=https://upstash.com&userId=1"
```

`npm test` and `npm run test:e2e` run the tests. They don't need a database.

See the [tutorial](https://upstash.com/blog/nestjs-redis-url-shortener) for details.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
