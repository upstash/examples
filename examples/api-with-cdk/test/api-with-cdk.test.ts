import { test } from "node:test";
import * as cdk from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { ApiWithCdkStack } from "../lib/api-with-cdk-stack";

test("creates the counter function behind a REST API", () => {
  process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
  process.env.UPSTASH_REDIS_REST_TOKEN = "token";

  const stack = new ApiWithCdkStack(new cdk.App(), "MyTestStack");
  const template = Template.fromStack(stack);

  template.hasResourceProperties("AWS::Lambda::Function", {
    Runtime: "nodejs24.x",
    Handler: "index.main",
  });
  template.hasResourceProperties("AWS::ApiGateway::Method", { HttpMethod: "GET" });
});
