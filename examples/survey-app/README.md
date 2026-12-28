---
title: Build your own survey app with Upstash Redis only
products: ["redis"]
stack: ["Next.js"]
languages: ["ts"]
use_cases: ["Data Storage"]
blog_url: "https://upstash.com/blog/survey-serverless-redis"
author: "chronark"
---

<br />
<div align="center">

  <h3 align="center"> Build your own survey app with Upstash Redis only</h3>

  <p align="center"> 
    Create your very own survey application powered by Upstash Redis, allowing you to gather and analyze valuable feedback from your users with ease.
  </p>
</div>

This example showcases how to build a Next.js app that uses Upstash Redis as its only database.

See the [blog post](https://upstash.com/blog/survey-serverless-redis) for details.

## Getting Started

1. Clone the repo
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/survey-app
   ```
2. Install the packages
   ```sh
   npm install
   ```
3. Create a Redis database in the [Upstash Console](https://console.upstash.com) and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in `.env.local`
   ```sh
   cp .env.example .env.local
   ```
4. Start the development server
   ```sh
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) with your browser.


The survey is at `/` and the answers are at `/results`. Each answer is a Redis hash, and a set holds the keys of all answers.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
