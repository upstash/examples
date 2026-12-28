---
title: Using Bull with Upstash
products: ["redis"]
languages: ["js"]
stack: ["Node.js"]
use_cases: ["Queue"]
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center">Using Bull with Upstash</h3>

  <p align="center">   
    A Bull Queue powered by Redis for processing video transcoding jobs with customizable settings and job management capabilities.
  </p>
</div>

Bull is in maintenance mode, so this example uses [BullMQ](https://github.com/taskforcesh/bullmq), its successor.

Configure `stalledInterval` and `drainDelay` for efficient use of bandwidth.

See [the BullMQ docs](https://docs.bullmq.io/api/interfaces/v6.WorkerOptions.html) for details about the advanced configuration parameters.

```javascript
const worker = new Worker("video transcoding", processor, {
  connection: { url: process.env.REDIS_URL },
  // lockDuration: 30000, // Key expiration time for job locks.
  // lockRenewTime: 15000, // Interval on which to renew the job lock.
  // maxStalledCount: 1, // Max amount of times a stalled job will be re-processed.
  stalledInterval: 300000, // How often to check for stalled jobs, in milliseconds.
  drainDelay: 300, // How long to block waiting for a job when the queue is empty, in seconds.
});
```

### Run

Copy `.env.example` to `.env` and set `REDIS_URL` to the TCP connection string of your database. It starts with `rediss://`.

```bash
npm install
npm start        # adds three jobs and processes them
npm run produce  # adds more jobs, from another terminal
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
