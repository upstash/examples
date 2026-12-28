---
title: Netlify Edge with Redis
products: ["redis"]
stack: ["Node.js"]
platforms: ["Netlify"]
languages: ["js"]
use_cases: ["State Store"]
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center">Netlify Edge with Redis</h3>

  <p align="center">
   Deno function utilizing Upstash Redis to increment a counter and return the updated value as a response.
  </p>
</div>

Example project which accesses Upstash Redis from Netlify Edge Functions.

### Run Locally

Inside a Git repository, the Netlify CLI takes the root of the repository as the project directory. Copy this directory out of the clone first:

```bash
cp -r examples/netlify-edge-with-redis ~/netlify-edge-with-redis
cd ~/netlify-edge-with-redis
```

Copy `.env.example` to `.env`, fill in the REST URL and token of your database, and run:

```bash
npm install
npm run dev
```

Open http://localhost:8888/test.

### Deploy

```bash
npx netlify login
npx netlify init
npx netlify env:import .env
npm run deploy
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
