---
title: Autocomplete API with Serverless Redis
products: ["redis"]
stack: ["Node.js"]
languages: ["ts"]
use_cases: ["Autocomplete"]
platforms: ["Vercel"]
preview_url: "https://auto-complete-example.vercel.app/"
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center">Autocomplete API with Serverless Redis</h3>

  <p align="center">
    Serverless Upstash Redis-Powered suggestions for country names
  </p>
</div>

### Demo

You can test the demo version of this project [here](https://auto-complete-example.vercel.app/)

### Project

This example implements an autocomplete API powered by serverless Redis. It is an AWS Lambda function, deployed with the [Serverless Framework](https://www.serverless.com). The `auto-complete-example` directory has a React app that uses the API.

Every prefix of each country name is a member of one sorted set, in alphabetical order. The function looks up the rank of the search term, and reads the members after it.

### Getting Started

Requires Node.js 22.13 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Copy `.env.example` to `.env`, and set `REDIS_URL` to the TCP connection string of the database. It starts with `rediss://`.
3. Install the dependencies, and add the country names to Redis:

```bash
npm install
npm run initdb
```

4. Run the API on [http://localhost:3001](http://localhost:3001). The Serverless Framework asks you to sign in the first time:

```bash
npm run dev
curl "http://localhost:3001/query?term=ca"
```

5. In another terminal, run the React app:

```bash
cd auto-complete-example
cp .env.example .env
npm install
npm run dev
```

### Deploying

With AWS credentials configured, `npm run deploy` deploys the API and prints its URL. Set `VITE_API_URL` to that URL, without `/query`, when you build the React app.

See the [tutorial](https://upstash.com/docs/redis/tutorials/auto_complete_with_serverless_redis) for details.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
