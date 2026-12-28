---
title: Background Job Progress with Vite and Upstash Workflow
products: ["qstash"]
stack: ["Vite", "React", "Hono", "Node.js"]
languages: ["ts"]
use_cases: ["Workflow", "Background Jobs"]
author: "CahidArda"
---

# Background Job Progress with Vite and Upstash Workflow


A Vite and React app that starts a long job and shows its progress. The job is an [Upstash Workflow](https://upstash.com/docs/workflow/getstarted) on a small [Hono](https://hono.dev) server: QStash calls the server once per step, so no request stays open for the whole job, and a failed step is retried on its own.

| Route | What it does |
| --- | --- |
| `POST /api/jobs` | Starts a job and returns its id |
| `GET /api/jobs/:id` | The state of each step, read from the workflow logs, so no database is needed |
| `POST /api/workflow` | The job itself. Only accepts requests signed by QStash |

The browser only calls `/api`. The QStash token stays on the server: don't give the variables a `VITE_` prefix, because Vite writes `VITE_` variables into the browser bundle.

The server is in [`server/index.ts`](./server/index.ts) and the page in [`src/App.tsx`](./src/App.tsx).

## Run it

You need Node.js 22.18 or newer.

1. Clone the repo and install the packages:

   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/vite-hono-workflow
   npm install
   ```

2. Start the [QStash dev server](https://upstash.com/docs/qstash/howto/local-development) in a second terminal. It runs on your machine, so it can call `localhost`:

   ```sh
   npx @upstash/qstash-cli dev
   ```

3. Copy the token and the signing keys it prints into `.env`:

   ```sh
   cp .env.example .env
   ```

4. Start the app and open http://localhost:5173:

   ```sh
   npm run dev
   ```

## Deploy it

`npm run build` builds the app, and `npm start` serves the app and the API on `PORT` (default `3001`). On your host, set:

- `QSTASH_TOKEN`, `QSTASH_CURRENT_SIGNING_KEY` and `QSTASH_NEXT_SIGNING_KEY` from the QStash page of the [Upstash Console](https://console.upstash.com/qstash)
- `APP_URL`, the public HTTPS address of the app
- `QSTASH_URL` only for a [region](https://upstash.com/docs/qstash/howto/multi-region) other than the default

Anyone who can open the page can start a job. Add your own authentication, or a rate limit as in [`vite-react-hono-redis`](../vite-react-hono-redis), before you use this for real work.

## Learn more

- [Workflow with Hono](https://upstash.com/docs/workflow/quickstarts/hono)
- [Workflow context: run, sleep and call](https://upstash.com/docs/workflow/basics/context)
