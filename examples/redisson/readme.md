---
title: Redisson
products: ["redis"]
stack: ["Redisson"]
languages: ["java"]
use_cases: ["Data Storage"]
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center">Redisson</h3>

  <p align="center">
    Java application using Redisson library to connect to Upstash Redis, creating a map and performing basic operations
  </p>
</div>

Example Java code which connects to Upstash with [Redisson](https://github.com/redisson/redisson).

See the [tutorial](https://upstash.com/docs/redis/tutorials/redisson) for details.

### Run

You need Java 17 or newer and Maven 3.9 or newer. `REDIS_URL` is the TCP connection string of your database, which starts with `rediss://`.

```bash
export REDIS_URL=<YOUR_REDIS_URL>
mvn compile exec:java
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
