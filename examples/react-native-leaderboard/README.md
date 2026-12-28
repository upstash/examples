---
title: React Native Leaderboard with Upstash
products: ['redis']
stack: ['React Native', 'Serverless']
languages: ['js']
use_cases: ['Leaderboard']
author: 'omeraytac'
---

<br />
<div align="center">

  <h3 align="center">React Native Leaderboard with Upstash</h3>

  <p align="center">
    A React Native leaderboard, with AWS Lambda functions that keep the scores in Upstash Redis.
  </p>
</div>

### Project

The app sends scores to two Python functions on AWS Lambda, and shows the leaderboard that they return. The scores are in a Redis sorted set. The Redis credentials are only in the functions, not in the app.

The API has no authentication: anyone who knows its URL can submit a score. Add authentication before you use it in production.

### Deploy the API

Requires Node.js 22.11 or newer, Python 3.13, [AWS credentials](https://www.serverless.com/framework/docs/providers/aws/guide/credentials) and a [Serverless Framework](https://www.serverless.com) account.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. In the `Serverless Python (AWS Lambda)` directory, copy `.env.example` to `.env`, and set `REDIS_URL` to the TCP connection string of the database. It starts with `rediss://`.
3. Deploy the functions:

```bash
cd "Serverless Python (AWS Lambda)"
npm install
npm run deploy
```

### Run the App

Set `API_URL` in `config.js` to the URL that the deployment printed, without `/add` or `/getLeaderboard`.

Set up your machine for [Android or iOS development](https://reactnative.dev/docs/set-up-your-environment), then:

```bash
npm install
npm start
```

In another terminal, build and open the app:

```bash
npm run android
```

or, on macOS:

```bash
bundle install
cd ios && bundle exec pod install && cd ..
npm run ios
```

`npm test` runs the tests.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
