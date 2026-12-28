---
title: Express Session with Serverless Redis
products: ["redis"]
languages: ["js"]
stack: ["Node.js"]
use_cases: ["Session Management"]
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center">Express Session with Serverless Redis</h3>

  <p align="center">
   Express app with Redis session management for counting and displaying page views on specific routes
  </p>
</div>

This example shows how to use Upstash as the session storage of your Express application.

See the [tutorial](https://upstash.com/docs/redis/tutorials/express_session) for details.

### Run

Copy `.env.example` to `.env` and fill in the values. `REDIS_URL` is the TCP connection string of your database, which starts with `rediss://`. `SESSION_SECRET` is a long random string of your choice.

```bash
npm install
npm start
```

Open http://localhost:3000/foo and http://localhost:3000/bar, and refresh the pages.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
