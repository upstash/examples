---
title: Rate Limiting AWS Lambda with Redis
products: ["redis"]
stack: ["Node.js"]
platforms: ["AWS"]
languages: ["js"]
use_cases: ["Ratelimit"]
author: "enesakar"
---

<br />
<div align="center">

  <h3 align="center"> Rate Limiting AWS Lambda with Redis</h3>

  <p align="center">
    Efficiently implement rate limiting for AWS Lambda functions using Redis, ensuring optimal performance and scalability while effectively managing and controlling API request rates.
  </p>
</div>

This example showcases how to rate limit your AWS Lambda function using Serverless Redis and [`@upstash/ratelimit`](https://github.com/upstash/ratelimit-js). Each IP address can send one request every 5 seconds.

See [the tutorial](https://upstash.com/docs/redis/tutorials/rate-limiting) for details.

### Prerequisites

- An AWS account with [credentials set up](https://www.serverless.com/framework/docs/providers/aws/guide/credentials)
- [Serverless Framework](https://www.serverless.com/framework/docs/getting-started) v4, which asks you to log in on the first run
- A Redis database from the [Upstash Console](https://console.upstash.com)

### Deploy

Copy `.env.example` to `.env` and fill in the values from the Upstash Console. The Serverless Framework loads this file.

```bash
npm install
npx serverless deploy
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)

```
