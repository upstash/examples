---
title: Web3 Preferences
products: ["redis"]
stack: ["Next.js"]
languages: ["ts"]
use_cases: ["Data Storage", "Session Management"]
author: "burak-upstash"
---

<br />
<div align="center">

  <h3 align="center">Web3 Preferences</h3>

  <p align="center">
    Redis-driven Web3 Preferences for dynamic user experiences in decentralized applications.
  </p>
</div>

A web app that users connect to with MetaMask. It stores the preferences of a user in Upstash Redis, with the public address of the wallet as the key.

The address is not proof of ownership: anyone can send it to the API. In production, ask the user to sign a message (for example with [Sign-In with Ethereum](https://eips.ethereum.org/EIPS/eip-4361)) before you store anything.

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fupstash%2Fexamples%2Ftree%2Fmain%2Fexamples%2Fstoring-web3-preferences&env=UPSTASH_REDIS_REST_URL,UPSTASH_REDIS_REST_TOKEN)

## Getting Started

1. Clone the repo
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/storing-web3-preferences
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

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
