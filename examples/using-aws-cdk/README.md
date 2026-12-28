---
title: Using AWS CDK with Redis
products: ["redis"]
languages: ["js"]
stack: ["Node.js"]
platforms: ["AWS"]
use_cases: ["Data Storage"]
author: "noahfschr"
---

<br />
<div align="center">

  <h3 align="center"> Using AWS CDK with Redis</h3>

  <p align="center">
    Learn how to utilize AWS CDK with Upstash
  </p>
</div>

# using-aws-cdk

This project contains source code and supporting files for a serverless application that you can deploy with the AWS Cloud Development Kit. It includes the following files and folders.

- hello-world - Code for the application's Lambda function.
- bin - Infrastructure as Code for this application

The application uses several AWS resources, including Lambda functions and an API Gateway API. These resources are defined in `bin/stack.ts` in this project. You can update the stack to add AWS resources through the same deployment process that updates your application code.

## Deploy the sample application

The application is the same Hello World application created by SAM with some adjustments to play a little more with the endpoint

You need the following tools.

- AWS credentials - [Configure access](https://docs.aws.amazon.com/cdk/v2/guide/configure-access.html). The CDK itself is installed with the npm packages below.
- Node.js - [Install Node.js 22 or newer](https://nodejs.org/en/), including the NPM package management tool.

First, you'll need to enter the `hello-world` folder and install all dependencies in your machine.

```bash
cd hello-world
npm install # you could just use npm i as well
```

After it is done, we will move to the `bin` folder, where lives our TypeScript code and also install the dependencies:

```bash
cd ../bin
npm i
```

Once it is done, you can build and deploy your application for the first time, run the following in your shell (remember it must be inside the `bin` folder):

```bash
export REDIS_URL=<YOUR_REDIS_URL> # rediss://default:YOUR_TOKEN@YOUR_ENDPOINT.upstash.io:6379
npx cdk bootstrap # once per account and region
npx cdk deploy
```

With this our application will start provisioning your infrastructure and deploy your code.

```
Do you wish to deploy these changes (y/n)? y
```

You will need to approve the changes, once it is done, at the end you'll get the url for your API:

```
Outputs:
upstashApi.Endpoint = https://<some-random-id>.execute-api.us-east-1.amazonaws.com
```

Which you can access in your browser on the specific path defined `hello`:

```
https://<some-random-id>.execute-api.us-east-1.amazonaws.com/hello
```

```json
{
  "message": "Hello World!"
}
```

And you could play with a parameter on the URL to get new responses:

```
https://<some-random-id>.execute-api.us-east-1.amazonaws.com/hello?greet=Greg
```

## Cleanup

To delete the sample application that you created, use following:

```bash
REDIS_URL=none npx cdk destroy
```

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
