---
title: QStash Background Jobs on Railway
products: ["qstash"]
stack: ["Node.js", "Hono"]
use_cases: ["Background Jobs", "Task Scheduling"]
languages: ["ts"]
platforms: ["Railway"]
author: "CahidArda"
---

# QStash Background Jobs on Railway

A small Hono app that runs background jobs with [Upstash QStash](https://upstash.com/docs/qstash/overall/getstarted).
`POST /api/jobs` publishes a job to QStash. QStash calls the app back on `/api/jobs/process`, retrying if it fails.
The worker checks the QStash signature before doing anything. A cron schedule calls `/api/jobs/cleanup` every hour.
The page at `/` lets you enqueue a job and watch it finish.

## How it works

| Route | What it does |
| --- | --- |
| `GET /` | Page to enqueue jobs and see their status |
| `POST /api/jobs` | Publishes a job with 3 [retries](https://upstash.com/docs/qstash/features/retry), an optional [`delay`](https://upstash.com/docs/qstash/features/delay) in seconds and an optional [`dedupId`](https://upstash.com/docs/qstash/features/deduplication). Returns the QStash `messageId`. |
| `POST /api/jobs/process` | The worker. [Verifies the signature](https://upstash.com/docs/qstash/howto/signature) on the raw body and URL, returns 401 otherwise, then runs the job. |
| `POST /api/schedules` | Creates the hourly [schedule](https://upstash.com/docs/qstash/features/schedules) `jobs-cleanup-<deployment>`. Safe to call again: it updates the same schedule. |
| `POST /api/jobs/cleanup` | Called by the schedule. Signature-verified. Drops finished jobs older than an hour. |
| `GET /api/jobs` | The last 50 jobs |
| `GET /health` | Health check |

Example:

```sh
curl -X POST https://<your-domain>/api/jobs \
  -H 'content-type: application/json' \
  -d '{"type":"welcome-email","input":"ada@example.com","delay":10,"dedupId":"signup-ada"}'
```

`type` is `welcome-email` or `resize-image`. Both are simulated with a short sleep.

Job results are kept in memory so the template only needs QStash. They reset on every deploy and are not shared between replicas. Use a database for real job results.

## Deploy on Railway

The one-click template link will be added here once the template is published.

To deploy this folder yourself:

1. Create a Railway service from this repo and set its Root Directory to `examples/railway-qstash-jobs`.
2. Add `QSTASH_TOKEN`, `QSTASH_CURRENT_SIGNING_KEY` and `QSTASH_NEXT_SIGNING_KEY` from the QStash tab of the [Upstash Console](https://console.upstash.com).
3. Generate a [public domain](https://docs.railway.com/guides/public-networking). QStash needs it to reach the worker. The app reads it from `RAILWAY_PUBLIC_DOMAIN`, so redeploy after adding the domain.

`railway.json` sets the build and start commands and the `/health` check.

Open the app and click **Create hourly cleanup schedule** once. Click it again if the domain changes, so the schedule points at the new URL.

Every route except the signed QStash callbacks is open to anyone who has the URL, including the job list with its inputs. Add your own auth before using this for real work.

## Run locally

QStash cannot call `localhost`, so use the [QStash local dev server](https://upstash.com/docs/qstash/howto/local-development):

```sh
npx @upstash/qstash-cli dev
```

It prints its URL, token and signing keys. At the time of writing they are:

```env
QSTASH_URL=http://127.0.0.1:8080
QSTASH_TOKEN=eyJVc2VySUQiOiJkZWZhdWx0VXNlciIsIlBhc3N3b3JkIjoiZGVmYXVsdFBhc3N3b3JkIn0=
QSTASH_CURRENT_SIGNING_KEY=sig_7kYjw48mhY7kAjqNGcy6cr29RJ6r
QSTASH_NEXT_SIGNING_KEY=sig_5ZB6DVzB1wjE8S6rZ7eenA8Pdnhs
```

These are public test values for the dev server only. Then:

```sh
cp .env.example .env   # paste the values above (uncomment QSTASH_URL)
npm install
npm run dev
```

Open http://localhost:3000.

To test against QStash in the cloud, create the credentials in the [Upstash Console](https://console.upstash.com), remove `QSTASH_URL` and set `APP_URL` to a public URL that reaches your machine (for example a tunnel).

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `QSTASH_TOKEN` | Yes | Token used to publish messages and create schedules |
| `QSTASH_CURRENT_SIGNING_KEY` | Yes | Verifies requests from QStash |
| `QSTASH_NEXT_SIGNING_KEY` | Yes | Verifies requests after a key rotation |
| `QSTASH_URL` | No | QStash API URL. Set it only for the local dev server. |
| `APP_URL` | No | Public URL QStash calls back. Defaults to `https://${RAILWAY_PUBLIC_DOMAIN}`, then `http://localhost:${PORT}`. |
| `CLEANUP_SCHEDULE_ID` | No | Id of the cleanup schedule. Defaults to one derived from the Railway service and environment, or from the public host, so deployments that share a QStash token don't overwrite each other's schedule. |
| `RAILWAY_PUBLIC_DOMAIN` | Set by Railway | The service's public domain |
| `PORT` | Set by Railway | Port to listen on. Defaults to 3000. |
