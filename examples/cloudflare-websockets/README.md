---
title: Serverless WebSocket Chat on CF Workers
products: ["redis"]
languages: ["ts"]
stack: ["React", "WebSocket"]
platforms: ["Cloudflare"]
use_cases: ["State Store"]
author: "fahreddinozcan"
preview_url: "https://486e5d1a.client-260.pages.dev"
---

<br />
<div align="center">

  <h3 align="center">Real-time WebSocket Chat</h3>

  <p align="center">
    Build a real-time chat application using Cloudflare Workers, WebSocket API, and Upstash Redis
  </p>
</div>

This example demonstrates how to create a serverless real-time chat application using Cloudflare Workers WebSocket API for real-time communication and Upstash Redis for message persistence. The frontend is built with React and deployed on Cloudflare Pages.

You can see the demo [here](https://486e5d1a.client-260.pages.dev)

# Project Details

The goal of this project is to create a serverless chat application without maintaining any traditional WebSocket servers. To achieve this, we use Cloudflare Workers with its WebSocket API for handling real-time connections, and Upstash Redis sorted sets for message persistence. The frontend is a React application that connects to the Worker via WebSocket.

## Real-time Communication with WebSocket

The application uses Cloudflare Workers' WebSocket API to handle real-time bidirectional communication. Each client maintains a WebSocket connection to the Worker, which handles message broadcasting and persistence. The system includes:

- Real-time message delivery
- Automatic reconnection handling
- Connection status indicators
- Message history on connection

## Message Storage with Redis

We use Upstash Redis sorted sets to store chat messages with timestamps as scores. This provides:

- Efficient message storage and retrieval
- Automatic message ordering by timestamp
- Easy pagination for message history
- Message persistence across connections

## Features

- Real-time bidirectional communication
- Message persistence with Redis sorted sets
- Automatic reconnection handling
- Connection status indicators
- Message history on connection
- Clean mobile-responsive UI
- Modern chat bubble interface

# Development

Requires Node.js 22.12 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. In the `worker` directory, copy `.env.example` to `.env`, and fill in `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from the REST API section of the database page. Then start the worker on port 8787:

```bash
cd worker
cp .env.example .env
npm install
npm run dev
```

3. In another terminal, start the frontend:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

`npm test` in the `worker` directory runs the tests of the worker in the Workers runtime.

# Deployment

You need a Cloudflare account. `npx wrangler login` signs you in.

## Deploy the Worker

The first deployment also uploads the two values in `.env` as [secrets](https://developers.cloudflare.com/workers/configuration/secrets/). After that, `npm run deploy` is enough.

```bash
cd worker
npm run deploy -- --secrets-file .env
```

## Deploy the Frontend

Set `VITE_WORKER_URL` in `client/.env` to the URL of the deployed worker, with `wss://` in place of `https://`. Then:

```bash
cd client
npm run deploy
```

### Learn More

To learn more about the technologies used, check out:

- [Upstash Redis Documentation](https://upstash.com/docs/redis)
- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers)
- [Cloudflare WebSocket API](https://developers.cloudflare.com/workers/runtime-apis/websockets)
- [Upstash Discord](https://upstash.com/discord)
