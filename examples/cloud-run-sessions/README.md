---
title: Session Management on Google Cloud Run with Serverless Redis
products: ["redis"]
languages: ["js"]
stack: ["Node.js"]
platforms: ["GCP"]
use_cases: ["Session Management"]
author: "enesakar"
---

<br />
<div align="center">

  <h3 align="center">Session Management on Google Cloud Run with Serverless Redis</h3>

  <p align="center">
    Efficient session management implemented on Google Cloud Run, utilizing Serverless Redis for seamless storage and retrieval of session data.
  </p>
</div>

See the [tutorial](https://upstash.com/docs/redis/tutorials/cloud_run_sessions) for details.

### Run Locally

Copy `.env.example` to `.env` and fill in the values. `REDIS_URL` is the TCP connection string of your database, which starts with `rediss://`. `SESSION_SECRET` is a long random string of your choice.

```bash
npm install
npm run dev
```

Open http://localhost:8080/foo and refresh the page.

### Deploy

```bash
gcloud run deploy cloud-run-sessions --source . --allow-unauthenticated \
  --set-env-vars REDIS_URL=<YOUR_REDIS_URL>,SESSION_SECRET=<YOUR_SESSION_SECRET>
```

Use [Secret Manager](https://cloud.google.com/run/docs/configuring/services/secrets) for these two values in production.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
