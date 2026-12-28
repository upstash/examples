---
title: NextAuth.js with Upstash Redis
products: ["redis"]
stack: ["Next.js", "Auth.js"]
languages: ["ts"]
use_cases: ["Authentication", "Session Management"]
preview_url: "https://upstash-redis-with-nextauth.vercel.app"
author: "moinulmoin"
---

This is an example of how to do [Next.js](https://nextjs.org/) Authentication with [NextAuth.js](https://next-auth.js.org/) and [Serverless Redis by Upstash](https://upstash.com/).

## Getting Started

- Clone this repository

```bash
git clone https://github.com/upstash/examples.git
cd examples/examples/nextauth-upstash-redis
```

- Install all dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

- Copy `.env.example` to `.env.local` and check the `.env.example` file to fill in the environment variables. In the GitHub OAuth app, set the authorization callback URL to `http://localhost:3000/api/auth/callback/github`

- Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.
