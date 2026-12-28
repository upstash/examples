import * as path from "node:path";
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import * as lambda from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Set ${name} before running cdk`);
  }
  return value;
}

export class CounterService extends Construct {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    const handler = new NodejsFunction(this, "AppHandler", {
      runtime: lambda.Runtime.NODEJS_24_X,
      entry: path.join(__dirname, "../api/counter.ts"),
      handler: "main",
      environment: {
        UPSTASH_REDIS_REST_URL: requireEnv("UPSTASH_REDIS_REST_URL"),
        UPSTASH_REDIS_REST_TOKEN: requireEnv("UPSTASH_REDIS_REST_TOKEN"),
      },
    });

    const api = new apigateway.RestApi(this, "counter-api", {
      restApiName: "Serverless Counter API",
      description: "This is a basic API.",
    });

    api.root.addMethod("GET", new apigateway.LambdaIntegration(handler));
  }
}
