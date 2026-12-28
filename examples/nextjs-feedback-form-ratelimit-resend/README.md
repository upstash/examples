---
title: Rate-limiting a feedback form.
products: ["redis"]
stack: ["Next.js"]
use_cases: ["Ratelimit"]
languages: ["ts"]
author: "trace2798"
---

This example shows how to implement [rate-limiting](https://github.com/upstash/ratelimit-js) using Upstash. In this example the feedback form is rate-limited.

### Prerequisites

**Node.js 20.9 or later**

### Cloning the repository

```shell
git clone https://github.com/upstash/examples.git
cd examples/examples/nextjs-feedback-form-ratelimit-resend
```

### Install packages

```shell
npm i
```

### Setup .env file

Copy `.env.example` to `.env.local` and fill in the values. The API key is on the [Resend dashboard](https://resend.com/api-keys).

```
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
RESEND_API_KEY=
RESEND_FROM=
```

The confirmation goes to the address in the form. Until you [verify a domain](https://resend.com/docs/dashboard/domains/introduction) and set `RESEND_FROM`, Resend only delivers to the address of your own Resend account.

### Start the app

```shell
npm run dev
```

## Available commands

Running commands with npm `npm run [command]`

| command | description                              |
| :------ | :--------------------------------------- |
| `dev`   | Starts a development instance of the app |
| `build` | To build your application                |
| `start` | Starts a production instance of the app  |

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
