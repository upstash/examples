---
title: Using AWS Lambda with Upstash Redis
products: ["redis"]
languages: ["js"]
platforms: ["AWS"]
stack: ["Node.js"]
use_cases: ["State Store"]
author: "enesakar"
---

<br />
<div align="center">

  <h3 align="center">Using AWS Lambda with Upstash Redis</h3>

  <p align="center">
    Use Serverless Redis with Lambda functions

  </p>
</div>

This example showcases a basic AWS Lambda function that increments a counter in Upstash Redis with the [`@upstash/redis`](https://github.com/upstash/redis-js) SDK, which works over HTTP.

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
