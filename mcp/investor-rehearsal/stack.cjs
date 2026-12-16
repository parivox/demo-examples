// Generate an isolated CloudFormation stack without a packaging bucket.
const fs = require("node:fs");
const path = require("node:path");
const functionCode = fs.readFileSync(path.join(__dirname, "coach.cjs"), "utf8")
  + "\nconst reportPage = " + JSON.stringify(fs.readFileSync(path.join(__dirname,"report.html"),"utf8")) + ";";
const resource = (type, Properties) => ({Type: "AWS::" + type, Properties});
const ref = Ref => ({Ref});
const arn = name => ({"Fn::GetAtt":[name,"Arn"]});
const sub = value => ({"Fn::Sub":value});
const template = {
  Description: "Stateless Parivox rehearsal coach. No storage or application logging permissions.",
  Resources: {
    Role: resource("IAM::Role", {
      AssumeRolePolicyDocument:{Version:"2012-10-17",Statement:[{
        Effect:"Allow",Principal:{Service:"lambda.amazonaws.com"},Action:"sts:AssumeRole",
      }]},
    }),
    Coach: resource("Lambda::Function", {
      Runtime:"nodejs22.x", Handler:"index.handler", Role:arn("Role"),
      MemorySize:128,Timeout:4,Code:{ZipFile:functionCode},
    }),
    Api:resource("ApiGatewayV2::Api",{Name:ref("AWS::StackName"),ProtocolType:"HTTP"}),
    Integration:resource("ApiGatewayV2::Integration",{
      ApiId:ref("Api"), IntegrationType:"AWS_PROXY",IntegrationUri:arn("Coach"),PayloadFormatVersion:"2.0",
    }),
    Permission:resource("Lambda::Permission",{
      FunctionName:ref("Coach"), Principal:"apigateway.amazonaws.com",Action:"lambda:InvokeFunction",
      SourceArn:sub("arn:${AWS::Partition}:execute-api:${AWS::Region}:${AWS::AccountId}:${Api}/*/POST/mcp"),
    }),
    Route:resource("ApiGatewayV2::Route",{
      ApiId:ref("Api"),RouteKey:"POST /mcp",Target:sub("integrations/${Integration}"),
    }),
    ReportPermission:resource("Lambda::Permission",{
      FunctionName:ref("Coach"), Principal:"apigateway.amazonaws.com",Action:"lambda:InvokeFunction",
      SourceArn:sub("arn:${AWS::Partition}:execute-api:${AWS::Region}:${AWS::AccountId}:${Api}/*/GET/report"),
    }),
    ReportRoute:resource("ApiGatewayV2::Route",{
      ApiId:ref("Api"),RouteKey:"GET /report",Target:sub("integrations/${Integration}"),
    }),
    Stage:resource("ApiGatewayV2::Stage",{
      ApiId:ref("Api"),StageName:"$default",AutoDeploy:true,
      DefaultRouteSettings:{ThrottlingBurstLimit:8,ThrottlingRateLimit:3},
    }),
  },
  Outputs:{Endpoint:{Value:sub("https://${Api}.execute-api.${AWS::Region}.${AWS::URLSuffix}/mcp")}},
};
// The Windows AWS CLI reads local templates in the default system code page.
fs.writeFileSync(path.join(__dirname,"stack.generated.json"),
  JSON.stringify(template).replace(/[^\x00-\x7f]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0")));
