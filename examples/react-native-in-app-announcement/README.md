---
title: React Native with Upstash
products: ['redis']
stack: ['React Native']
languages: ['js']
use_cases: ['Session Management']
author: 'omeraytac'
---

<br />
<div align="center">

  <h3 align="center">React Native with Upstash</h3>

  <p align="center">
    A React Native app that shows announcements stored in Upstash Redis.
  </p>
</div>

### Project

Announcements are members of the `Announcements` sorted set, and the score of each one is its version. When the app opens, it reads the latest announcement over the Redis REST API, shows it once, and remembers its version on the device.

### Getting Started

Requires Node.js 22.11 or newer.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com).
2. Set the two values in `config.js` from the REST API section of the database page.

Use the **read-only** token there. Anyone who installs an app can extract the values in it, and the read-only token can read every key. Use a database that has only public data, or put an API in front of it. Never put the standard token in the app.

3. Add an announcement. `REDIS_URL` is the TCP connection string of the database, and stays on your machine:

```bash
pip install -r requirements.txt
REDIS_URL="rediss://..." python add_announcement.py "A new version is available."
```

4. Run the app. Set up your machine for [Android or iOS development](https://reactnative.dev/docs/set-up-your-environment), then:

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
