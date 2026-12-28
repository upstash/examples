import * as path from "node:path";
import * as cdk from "aws-cdk-lib";
import * as apigwv2 from "aws-cdk-lib/aws-apigatewayv2";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import * as lambda from "aws-cdk-lib/aws-lambda";
import { Construct } from "constructs";

export class HttpApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const redisUrl = process.env.REDIS_URL;
    if (!redisUrl) {
      throw new Error("Set REDIS_URL before running cdk");
    }

    const apiFn = new lambda.Function(this, "apiFn", {
      handler: "app.lambdaHandler",
      runtime: lambda.Runtime.NODEJS_24_X,
      code: lambda.Code.fromAsset(path.resolve(__dirname, "../hello-world")),
      environment: { REDIS_URL: redisUrl },
    });

    const api = new apigwv2.HttpApi(this, "HttpApi");

    api.addRoutes({
      path: "/hello",
      integration: new HttpLambdaIntegration("HelloIntegration", apiFn),
      methods: [apigwv2.HttpMethod.GET],
    });

    new cdk.CfnOutput(this, "Endpoint", { value: api.apiEndpoint });
  }
}
