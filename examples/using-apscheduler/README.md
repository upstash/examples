---
title: Apscheduler with Upstash Redis
products: ["redis"]
languages: ["py"]
use_cases: ["Queue"]
stack: ["Flask"]
author: "burak-upstash"
---

<br />
<div align="center">

  <h3 align="center">Apscheduler with Upstash Redis</h3>

  <p align="center">
    Scheduled price checks with Apscheduler, using Upstash Redis as the job store.

  </p>
</div>

[Apscheduler](https://github.com/agronholm/apscheduler) with Upstash Redis

For this example, we are running scheduled processing, where we fetch 'eth' and 'btc' coin prices (mocked up by random int generation - since many APIs exist).

Whenever the current value is above the threshold value, the process sends a notification to the email given (emulated by console logging.)

### Install Dependencies

`pip install -r requirements.txt`

### Set the Environment Variables

You can find the values in the [Upstash Console](https://console.upstash.com).

```bash
export UPSTASH_REDIS_HOST=<YOUR_HOST>
export UPSTASH_REDIS_PORT=6379
export UPSTASH_REDIS_PASSWORD=<YOUR_PASSWORD>
```

### Start the process

`python3 main.py --clear` (remove `--clear` not to erase scheduled jobs)

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
