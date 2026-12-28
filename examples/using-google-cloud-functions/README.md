---
title: Using Google Cloud Functions with Upstash
products: ["redis"]
languages: ["js"]
platforms: ["GCP"]
stack: ["Node.js"]
use_cases: ["State Store"]
author: "enesakar"
---

<br />
<div align="center">

  <h3 align="center">Using Google Cloud Functions with Upstash</h3>

  <p align="center">
    Effortlessly integrate Google Cloud Functions with Upstash, unlocking the combined potential of serverless computing and Redis for efficient data processing, caching, and real-time application development.
  </p>
</div>

### Run Locally

`REDIS_URL` is the TCP connection string of your database, which starts with `rediss://`.

```bash
npm install
export REDIS_URL=<YOUR_REDIS_URL>
npm start
```

Open http://localhost:8080.

### Deploy

```bash
gcloud functions deploy helloGET --gen2 --runtime=nodejs24 --region=<REGION> \
  --trigger-http --allow-unauthenticated --set-env-vars REDIS_URL=<YOUR_REDIS_URL>
```

Use [Secret Manager](https://cloud.google.com/functions/docs/configuring/secrets) for `REDIS_URL` in production.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
