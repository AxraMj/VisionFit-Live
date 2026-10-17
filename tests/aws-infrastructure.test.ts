import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseDocument } from 'yaml';

const document=parseDocument(readFileSync(new URL('../infra/cognito-bedrock.yaml',import.meta.url),'utf8'),{
  customTags:[
    {tag:'!Ref',resolve:(value:string)=>({Ref:value})},
    {tag:'!GetAtt',resolve:(value:string)=>({'Fn::GetAtt':value.split('.')} )},
  ],
});
const template=document.toJS();

describe('classic guest infrastructure security',()=>{
  it('parses cleanly and explicitly enables the classic guest flow without role mappings',()=>{
    expect(document.errors).toEqual([]);expect(document.warnings).toEqual([]);
    expect(template.Resources.IdentityPool.Properties.AllowUnauthenticatedIdentities).toBe(true);
    expect(template.Resources.IdentityPool.Properties.AllowClassicFlow).toBe(true);
    expect(Object.keys(template.Resources).sort()).toEqual(['GuestRole','IdentityPool']);
    expect(template.Resources.IdentityPool.Properties.RoleMappings).toBeUndefined();
  });
  it('binds role trust to this pool, guests and the required test-network address',()=>{
    const trust=template.Resources.GuestRole.Properties.AssumeRolePolicyDocument.Statement;
    expect(trust).toHaveLength(1);
    expect(trust[0].Principal).toEqual({Federated:'cognito-identity.amazonaws.com'});
    expect(trust[0].Action).toBe('sts:AssumeRoleWithWebIdentity');
    expect(trust[0].Condition).toEqual({StringEquals:{'cognito-identity.amazonaws.com:aud':{Ref:'IdentityPool'}},'ForAnyValue:StringLike':{'cognito-identity.amazonaws.com:amr':'unauthenticated'},IpAddress:{'aws:SourceIp':{Ref:'PrototypeClientIpv4Cidr'}}});
    expect(template.Outputs.GuestRoleArn.Value).toEqual({'Fn::GetAtt':['GuestRole','Arn']});
  });
  it('allows only InvokeModel on supplied exact resources and restricts credential use to the same network',()=>{
    const policies=template.Resources.GuestRole.Properties.Policies;
    expect(policies).toHaveLength(1);const statements=policies[0].PolicyDocument.Statement;
    expect(statements).toHaveLength(1);
    expect(statements[0]).toEqual({Effect:'Allow',Action:'bedrock:InvokeModel',Resource:{Ref:'AllowedBedrockResourceArns'},Condition:{IpAddress:{'aws:SourceIp':{Ref:'PrototypeClientIpv4Cidr'}}}});
  });
  it('rejects wildcard resources and unrestricted network ranges at parameter validation',()=>{
    const resources=template.Parameters.AllowedBedrockResourceArns;
    expect(resources.Default).toBeUndefined();const arnPattern=new RegExp(resources.AllowedPattern);
    for(const arn of ['arn:aws:bedrock:us-east-1::foundation-model/anthropic.test-v1:0','arn:aws:bedrock:us-east-1:123456789012:inference-profile/us.anthropic.test-v1:0','arn:aws:bedrock:us-east-1:123456789012:application-inference-profile/test123'])expect(arnPattern.test(arn)).toBe(true);
    for(const arn of ['*','arn:aws:bedrock:*::foundation-model/*','arn:aws:bedrock:us-east-1::foundation-model/test?','arn:aws:iam::123456789012:role/Test'])expect(arnPattern.test(arn)).toBe(false);
    const network=template.Parameters.PrototypeClientIpv4Cidr;expect(network.Default).toBeUndefined();const ipPattern=new RegExp(network.AllowedPattern);
    expect(ipPattern.test('192.0.2.1/32')).toBe(true);
    for(const cidr of ['0.0.0.0/0','192.0.2.1/24','999.0.0.1/32','*'])expect(ipPattern.test(cidr)).toBe(false);
  });
});
