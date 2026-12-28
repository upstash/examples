---
title: Background Jobs in Rust with QStash and Axum
products: ["qstash"]
stack: ["Rust", "Axum"]
languages: ["rs"]
use_cases: ["Background Jobs", "Queue"]
author: "CahidArda"
---

# Background Jobs in Rust with QStash and Axum


An [Axum](https://github.com/tokio-rs/axum) service that hands slow work to [QStash](https://upstash.com/docs/qstash/overall/getstarted). There is no QStash SDK for Rust, and you don't need one: publishing is one HTTP request, and the signature on incoming requests is a JWT.

- `POST /jobs` publishes a job through the [REST API](https://upstash.com/docs/qstash/api) and returns right away.
- `POST /jobs/process` runs a job. QStash calls it, and retries when it fails.
- [`src/signature.rs`](./src/signature.rs) verifies the `Upstash-Signature` header: the HMAC with the current and the next signing key, the issuer, the URL, the expiry and not-before times, and the hash of the body. You can copy it into your own project.

A failed job answers with a `500`, which makes QStash retry it. A job that can never succeed, such as one of an unknown type, answers with a `489` and goes straight to the [dead letter queue](https://upstash.com/docs/qstash/features/dlq).

## Run it

You need [Rust](https://rustup.rs) 1.88 or newer, and [Node.js](https://nodejs.org) for the dev server.

1. Clone the repo:

   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/rust-qstash-background-jobs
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
   cargo run
   ```

5. Enqueue a job. A second later the app logs that it ran:

   ```sh
   curl -X POST http://localhost:3000/jobs \
     -H "Authorization: Bearer dev-secret" \
     -H "Content-Type: application/json" \
     -d '{"type": "welcome", "email": "ada@example.com"}'
   ```

`cargo test` checks the verification with valid, tampered and expired signatures.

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

- [Verify signatures](https://upstash.com/docs/qstash/howto/signature)
- [Handling failures](https://upstash.com/docs/qstash/howto/handling-failures)
- [Schedules](https://upstash.com/docs/qstash/features/schedules): add an `Upstash-Cron` header and publish to `/v2/schedules/` to run a job on a cron expression
