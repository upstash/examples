import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import { CounterService } from "./counter_service";

export class ApiWithCdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    new CounterService(this, "CounterApi");
  }
}
