---
title: Background Jobs and Cron in Go with QStash
products: ["qstash"]
stack: ["Go"]
languages: ["go"]
use_cases: ["Background Jobs", "Queue", "Task Scheduling"]
author: "CahidArda"
---

# Background Jobs and Cron in Go with QStash


A Go service that hands slow work to [QStash](https://upstash.com/docs/qstash/overall/getstarted) with the [qstash-go](https://github.com/upstash/qstash-go) SDK. QStash calls the service back over HTTP to run the job, and retries when it fails.

- `POST /jobs` publishes a job and returns right away.
- `POST /jobs/process` runs a job. It verifies the QStash signature first and answers `401` to everyone else.
- [`cmd/schedule`](./cmd/schedule/main.go) creates a cron schedule that calls the same endpoint every day.

A failed job answers with a `500`, which makes QStash retry it. A job that can never succeed, such as one of an unknown type, answers with a `489` and goes straight to the [dead letter queue](https://upstash.com/docs/qstash/features/dlq).

qstash-go is marked experimental: its API may change between versions.

## Run it

You need [Go](https://go.dev/dl/) 1.26 or newer, and [Node.js](https://nodejs.org) for the dev server.

1. Clone the repo:

   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/go-qstash-background-jobs
   ```

2. Start the [QStash dev server](https://upstash.com/docs/qstash/howto/local-development) in a second terminal. It runs on your machine, so it can call `localhost`:

   ```sh
   npx @upstash/qstash-cli dev
   ```

3. Copy the token and the signing keys it prints into `.env`, and load the file into your shell:

   ```sh
   cp .env.example .env
   set -a; . ./.env; set +a
   ```

4. Start the app:

   ```sh
   go run .
   ```

5. Enqueue a job. A second later the app logs that it ran:

   ```sh
   curl -X POST http://localhost:3000/jobs \
     -H "Authorization: Bearer dev-secret" \
     -H "Content-Type: application/json" \
     -d '{"type": "welcome", "email": "ada@example.com"}'
   ```

6. Create the schedule. Running it again changes nothing:

   ```sh
   go run ./cmd/schedule
   ```

`go test ./...` checks the endpoint with valid, tampered and expired signatures.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `QSTASH_TOKEN` | Yes | Publishes messages |
| `QSTASH_CURRENT_SIGNING_KEY`, `QSTASH_NEXT_SIGNING_KEY` | Yes | Verify that requests come from QStash, also while you [roll the keys](https://upstash.com/docs/qstash/howto/roll-signing-keys) |
| `QSTASH_URL` | No | The dev server, or a [region](https://upstash.com/docs/qstash/howto/multi-region) other than the default |
| `BASE_URL` | Yes | Public address of the app. QStash calls `BASE_URL/jobs/process` |
| `ENQUEUE_SECRET` | Yes | Bearer token for `POST /jobs`, so that nobody else can spend your QStash quota |
| `PORT` | No | Port to listen on. Defaults to `3000` |

To use QStash in the cloud, take the token and keys from the QStash page of the [Upstash Console](https://console.upstash.com/qstash), remove `QSTASH_URL` and set `BASE_URL` to a public HTTPS address. QStash can't call `localhost`; for that there is the [local tunnel](https://upstash.com/docs/qstash/howto/local-tunnel).

## Learn more

- [QStash with Go](https://upstash.com/docs/qstash/quickstarts/go), the step-by-step guide
- [Verify signatures](https://upstash.com/docs/qstash/howto/signature)
- [Schedules](https://upstash.com/docs/qstash/features/schedules)
