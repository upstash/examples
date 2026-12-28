---
title: Task Queue with Bull
products: ["redis"]
stack: ["Node.js"]
languages: ["js"]
use_cases: ["Queue"]
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center"> Task Queue with Bull</h3>

  <p align="center">
    Bull and Upstash Redis: Empowering efficient task queueing, prioritization, and distributed job processing for streamlined project management.
  </p>
</div>

A Lambda function adds tasks to a [BullMQ](https://github.com/taskforcesh/bullmq) queue, and a Node.js process consumes them. See the [tutorial](https://upstash.com/docs/redis/tutorials/job_processing) for details.

Both directories have a `.env.example`. Copy it to `.env` and set `REDIS_URL` to the TCP connection string of your database. It starts with `rediss://`.

### Run the Consumer

```bash
cd consumer
npm install
npm start
```

### Deploy the Producer

The [Serverless Framework](https://www.serverless.com/framework/docs/getting-started) v4 asks you to log in on the first run and needs AWS credentials.

```bash
cd producer
npm install
npx serverless deploy
npx serverless invoke -f hello
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
