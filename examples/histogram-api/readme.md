---
title: Serverless Histogram API with Redis
products: ["redis"]
languages: ["js"]
stack: ["Node.js"]
use_cases: ["Analytics"]
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center">Serverless Histogram API with Redis</h3>

  <p align="center">
   Node.js functions using Redis for data retrieval, recording, and generating histograms, with error handling and JSON response.
  </p>
</div>

This example implements a Serverless Histogram API powered by serverless Redis ([Upstash](https://upstash.com)).

See the [tutorial](https://upstash.com/docs/redis/tutorials/histogram) for details.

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

### Use the API

```bash
curl -X POST <ENDPOINT>/record -H 'Content-Type: application/json' -d '{"name": "latency", "values": [12, 34, 56]}'
curl '<ENDPOINT>/get?name=latency'
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
