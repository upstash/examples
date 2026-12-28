---
title: Redis in a Go AWS Lambda Function
products: ["redis"]
stack: ["Go", "Serverless"]
languages: ["go"]
use_cases: ["Leaderboard", "Analytics"]
platforms: ["AWS"]
author: "CahidArda"
---

# Redis in a Go AWS Lambda Function


A Go Lambda function on the `provided.al2023` runtime that counts page views in Upstash Redis and returns the most viewed pages. It uses [go-redis](https://github.com/redis/go-redis) over TLS and a [function URL](https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html), so there is no API Gateway to set up.

- `POST /views/{page}` counts a view with `ZINCRBY`.
- `GET /views` returns the top ten with `ZRANGE`.

The Redis client is created once per execution environment, in `main`. Only the cold start pays for the TCP and TLS handshake, and warm invocations reuse the connection.

## Deploy it

You need [Go](https://go.dev/dl/) 1.26 or newer and the [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html) with AWS credentials.

1. Create a Redis database in the [Upstash Console](https://console.upstash.com). Pick the AWS region where the function will run. Copy the connection string from the **TCP** tab of the **Connect** section. It starts with `rediss://`.
2. Clone the repo:

   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/go-lambda-redis
   ```

3. Build and deploy. Paste the connection string at the `RedisUrl` prompt:

   ```sh
   CGO_ENABLED=0 sam build
   sam deploy --guided
   ```

4. Call the `FunctionUrl` from the output:

   ```sh
   curl -X POST https://YOUR_FUNCTION_URL/views/pricing
   # {"page":"pricing","views":1}
   curl https://YOUR_FUNCTION_URL/views
   # {"top":[{"page":"pricing","views":1}]}
   ```

The URL is public (`AuthType: NONE`), so anyone can count views. Use `AWS_IAM` for a function that shouldn't be. `sam delete` removes everything again.

## Learn more

- [Go Redis on AWS Lambda](https://upstash.com/docs/redis/quickstarts/go-aws-lambda), the step-by-step guide, including a build without SAM
- [Sorted set commands](https://upstash.com/docs/redis/commands/sorted-set/zincrby)
