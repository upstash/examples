---
title: Using Resque and Next.js with Upstash
products: ["redis"]
languages: ["rb"]
platforms: ["Vercel"]
stack: ["Serverless"]
use_cases: ["Queue"]
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center">Using Resque and Next.js with Upstash</h3>

  <p align="center">
    Process jobs from multiple queues with Resque and Upstash Redis.
  </p>
</div>

## A simple multiple queue processing with Resque using Upstash Redis

### We will enqueue different jobs from different kind of users.

Since we provide our services for free, paid users will have the priority to get their jobs done first....

### Configure Package

`bundle install` (needs Ruby 3.2 or newer)

### Set the Environment Variables

You can find the values in the [Upstash Console](https://console.upstash.com).

```bash
export UPSTASH_REDIS_HOST=<YOUR_HOST>
export UPSTASH_REDIS_PORT=6379
export UPSTASH_REDIS_PASSWORD=<YOUR_PASSWORD>
```

### Run Worker

Since enterprise processes have a higher priority than the free processes:

`QUEUE=enterprise,free rake resque:work`

or

`COUNT=<#workers> QUEUE=enterprise,free rake resque:workers` for multiple workers

### Populate Worker with processes

`bundle exec ruby populate.rb` --> This will put some processes to the queue for worker to process.
(There is `sampleLogs.txt` file, which shows the outputs in the order that they should be once the worker starts running.)

### Resque Web Interface

Another cool thing with Resque is that they provide a web interface showcasing the state of the queues and workers. There, you can find many functionalities such as re-running failed jobs. To run the web ui:
`bundle exec resque-web -p <preferred-port> -r <UPSTASH_REDIS_CONNECTION_URL>`
Then go to your `http://localhost:<preferred-port>`

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
