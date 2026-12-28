---
title: Building an API with CDK and Redis
products: ["redis"]
stack: ["Node.js"]
use_cases: ["State Store"]
platforms: ["AWS"]
languages: ["ts"]
author: "noahfschr"
---

<br />
<div align="center">
  <h3 align="center">Building an API with CDK and Redis</h3>

  <p align="center">
   Learn how to utilize Upstash with CDK
  </p>
</div>

This example deploys a Lambda function behind a REST API with the AWS CDK. The function increments a counter in serverless Redis ([Upstash](https://upstash.com)).

See the [tutorial](https://upstash.com/docs/redis/tutorials/api_with_cdk) for details.

### Deploy

You need an AWS account with [credentials set up](https://docs.aws.amazon.com/cdk/v2/guide/configure-access.html). If you have not used the CDK in this account and region before, run `npx cdk bootstrap` once.

```bash
npm install
export UPSTASH_REDIS_REST_URL=<YOUR_REST_URL>
export UPSTASH_REDIS_REST_TOKEN=<YOUR_REST_TOKEN>
npx cdk deploy
```

The output holds the URL of the API. Run `npx cdk destroy` to remove everything again.

### Test

```bash
npm test
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
