---
title: Upstash Workflow on Railway
products: ["qstash", "workflow"]
stack: ["Hono", "Node.js"]
use_cases: ["Durable workflows", "Background jobs"]
platforms: ["Railway"]
author: "CahidArda"
---

# Upstash Workflow on Railway

A Hono app on Node.js that runs a durable user onboarding workflow with [Upstash Workflow](https://upstash.com/docs/workflow/getstarted).
The workflow creates a user, sleeps, calls an HTTP API that fails on the first try, and then sends a welcome email.
QStash calls the app for each step and retries the failed call. No request is held open while the run sleeps or retries, and the run survives restarts and redeploys.
Open the app in a browser to start a run and watch the steps complete.

## Deploy on Railway

The one-click Railway template link will be added here once the template is published.

To deploy by hand, create a Railway service from this repository, set the root directory to `/examples/railway-workflow` and the config file path to `/examples/railway-workflow/railway.json` (Railway does not look for the config file under the root directory), generate a public domain, and add the environment variables below.
The app uses `RAILWAY_PUBLIC_DOMAIN` as its public URL, so QStash can reach the workflow endpoint.
`POST /api/onboard` is public, so anyone with the URL can start runs on your QStash account. Add authentication or rate limiting before you use it for real work.

## Run locally

You need Node.js 22 or later.

1. Install dependencies:

   ```sh
   npm install
   ```

2. Start the local QStash dev server. Local runs use it instead of Upstash, because QStash cannot reach `localhost`.

   ```sh
   npx @upstash/qstash-cli dev
   ```

3. Copy `.env.example` to `.env` and fill in `QSTASH_URL`, `QSTASH_TOKEN`, `QSTASH_CURRENT_SIGNING_KEY` and `QSTASH_NEXT_SIGNING_KEY` from the dev server output.

4. Start the app and open http://localhost:3000:

   ```sh
   npm run dev
   ```

To run against Upstash instead, take the QStash token and signing keys from the QStash page of the [Upstash Console](https://console.upstash.com), comment out `QSTASH_URL`, and set `APP_URL` to a public URL of your app, such as a tunnel. See [local development](https://upstash.com/docs/workflow/howto/local-development/development-server).

## Routes

| Route | What it does |
| --- | --- |
| `GET /` | Page to start a run and watch its steps |
| `POST /api/onboard` | Starts a run with `{"email": "..."}` and returns its `workflowRunId` |
| `GET /api/runs/:workflowRunId` | Run state and steps, read with the Workflow client's `logs` |
| `POST /api/workflow` | The workflow endpoint. Only accepts signed requests from QStash |
| `GET /api/flaky-profile` | Demo API that fails the first request for each user |
| `GET /health` | Health check |

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `QSTASH_TOKEN` | Yes | QStash token, used to start runs and read logs |
| `QSTASH_CURRENT_SIGNING_KEY` | Yes | Verifies that workflow requests come from QStash |
| `QSTASH_NEXT_SIGNING_KEY` | Yes | Verifies requests after a signing key rotation |
| `QSTASH_URL` | No | QStash URL. Set it for the local dev server, or for a QStash region other than the default |
| `APP_URL` | No | Public URL of the app. Defaults to `https://$RAILWAY_PUBLIC_DOMAIN`, then `http://localhost:$PORT` |
| `SLEEP_SECONDS` | No | How long the workflow sleeps. Defaults to `10` |
| `PORT` | No | Port to listen on. Railway sets it. Defaults to `3000` |

## Learn more

- [Upstash Workflow with Hono](https://upstash.com/docs/workflow/quickstarts/hono)
- [Workflow context: run, sleep and call](https://upstash.com/docs/workflow/basics/context)
- [Workflow client](https://upstash.com/docs/workflow/basics/client)
