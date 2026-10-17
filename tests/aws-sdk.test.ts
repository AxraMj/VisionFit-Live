import { createRequire } from 'node:module';
import { expect, it, vi } from 'vitest';

// Use the exact SDK copies that Metro bundles for mobile. The request handlers
// below replace all network transport; this test never contacts AWS.
const requireMobile = createRequire(new URL('../mobile/package.json', import.meta.url));
const { CognitoIdentityClient, GetIdCommand, GetOpenIdTokenCommand } = requireMobile('@aws-sdk/client-cognito-identity');
const { STSClient, AssumeRoleWithWebIdentityCommand } = requireMobile('@aws-sdk/client-sts');
const { BedrockRuntimeClient, InvokeModelCommand } = requireMobile('@aws-sdk/client-bedrock-runtime');
type Request = { hostname:string; method:string; headers:Record<string,string>; body:string|Uint8Array };

it('uses anonymous Cognito/STS operations and real SDK SigV4 only for Bedrock', async () => {
  const unsigned: Request[] = [], signed: Request[] = [];
  const identityId='us-east-1:22222222-2222-4222-8222-222222222222';
  const fixture=(name:string)=>'not-real-'+name;
  const forbiddenStaticCredentials=vi.fn(async()=>{throw new Error('Static credentials must not be consulted.');});
  const response=(body:string,contentType:string)=>({response:{statusCode:200,headers:{'content-type':contentType},body:new TextEncoder().encode(body)}});
  const cognito=new CognitoIdentityClient({region:'us-east-1',maxAttempts:1,credentials:forbiddenStaticCredentials,requestHandler:{handle:async(request:Request)=>{
    unsigned.push(request);
    return response(JSON.stringify(request.headers['x-amz-target'].endsWith('.GetId')?{IdentityId:identityId}:{IdentityId:identityId,Token:fixture('web-token')}),'application/x-amz-json-1.1');
  }}});
  const sts=new STSClient({region:'us-east-1',maxAttempts:1,credentials:forbiddenStaticCredentials,requestHandler:{handle:async(request:Request)=>{
    unsigned.push(request);
    return response(`<AssumeRoleWithWebIdentityResponse xmlns="https://sts.amazonaws.com/doc/2011-06-15/"><AssumeRoleWithWebIdentityResult><Credentials><AccessKeyId>${fixture('access')}</AccessKeyId><SecretAccessKey>${fixture('secret')}</SecretAccessKey><SessionToken>${fixture('session')}</SessionToken><Expiration>${new Date(Date.now()+900000).toISOString()}</Expiration></Credentials></AssumeRoleWithWebIdentityResult></AssumeRoleWithWebIdentityResponse>`,'text/xml');
  }}});
  let bedrock: {destroy:()=>void;send:(command:unknown)=>Promise<unknown>}|undefined;
  try {
    const identity=await cognito.send(new GetIdCommand({IdentityPoolId:'us-east-1:11111111-1111-4111-8111-111111111111'}));
    const token=await cognito.send(new GetOpenIdTokenCommand({IdentityId:identity.IdentityId}));
    const session=await sts.send(new AssumeRoleWithWebIdentityCommand({RoleArn:'arn:aws:iam::123456789012:role/VisionFitTest',RoleSessionName:'VisionFitCoaching',WebIdentityToken:token.Token,DurationSeconds:900}));
    expect(unsigned).toHaveLength(3);expect(forbiddenStaticCredentials).not.toHaveBeenCalled();
    for(const request of unsigned)expect(request.headers.authorization).toBeUndefined();
    expect(unsigned[2].hostname).toBe('sts.us-east-1.amazonaws.com');
    expect(String(unsigned[2].body)).toContain('DurationSeconds=900');
    bedrock=new BedrockRuntimeClient({region:'us-east-1',maxAttempts:1,credentials:{accessKeyId:session.Credentials.AccessKeyId,secretAccessKey:session.Credentials.SecretAccessKey,sessionToken:session.Credentials.SessionToken},requestHandler:{handle:async(request:Request)=>{
      signed.push(request);return response('{"content":[]}','application/json');
    }}});
    await bedrock!.send(new InvokeModelCommand({modelId:'test.claude-model',contentType:'application/json',body:'{}'}));
    expect(signed).toHaveLength(1);
    expect(signed[0].hostname).toBe('bedrock-runtime.us-east-1.amazonaws.com');
    expect(signed[0].headers.authorization).toContain('AWS4-HMAC-SHA256');
    expect(signed[0].headers.authorization).toContain('/us-east-1/bedrock/aws4_request');
    expect(signed[0].headers['x-amz-security-token']).toBe(fixture('session'));
  } finally { cognito.destroy();sts.destroy();bedrock?.destroy(); }
});
