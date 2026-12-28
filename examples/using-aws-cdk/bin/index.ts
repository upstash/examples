import * as cdk from "aws-cdk-lib";
import { HttpApiStack } from "./stack";

const app = new cdk.App();

new HttpApiStack(app, "upstashApi", {
  description: "Testing HTTP Api GET with Upstash",
});
