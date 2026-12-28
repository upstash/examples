---
title: Next.js Todo App with Redis using app directory
products: ["redis"]
languages: ["ts"]
stack: ["Next.js", "TypeScript"]
use_cases: ["Data Storage"]
author: "trace2798"
---

### Demo

[Demo](https://redis-todo-tau.vercel.app/)

### Prerequisites

**Node.js 20.9 or later**

### Cloning the repository

```shell
git clone https://github.com/upstash/examples.git
cd examples/examples/nextjs-appdir-todo-app-with-redis
```

### Install packages

```shell
npm i
```

### Setup .env file

Copy `.env.example` to `.env.local` and fill in the values of your Redis database.

```
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

```


### Start the app

```shell
npm run dev
```

## Available commands

Running commands with npm `npm run [command]`

| command         | description                              |
| :-------------- | :--------------------------------------- |
| `dev`           | Starts a development instance of the app |
| `build`         | To build your application                |
| `start`         | Starts a production  instance of the app |

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
