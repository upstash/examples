---
title: Deploy with Serverless Framework
products: ["redis"]
languages: ["js"]
stack: ["Node.js", "Serverless"]
use_cases: ["State Store"]
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center"> Deploy with Serverless Framework</h3>

  <p align="center">
    Streamline your deployment process using the Serverless Framework, incorporating Redis for enhanced scalability, efficient data management, and seamless integration with cloud services.
  </p>
</div>

| File | Client |
| --- | --- |
| `handler.js` | ioredis with async/await |
| `handlerSync.js` | ioredis in a handler that is not async and returns a promise |
| `handlerEphemeral.js` | ioredis, does not reuse the connection |
| `handlerNodeRedis.js` | node-redis |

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

### Invoke a Function

```bash
npx serverless invoke -f hello
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
