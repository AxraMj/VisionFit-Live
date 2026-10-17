import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => {
  const cognitoSend = vi.fn(), stsSend = vi.fn(), bedrockSend = vi.fn();
  const cognitoDestroy = vi.fn(), stsDestroy = vi.fn(), bedrockDestroy = vi.fn();
  const clientConfigs: Record<string, unknown>[] = [];
  class GetIdCommand { constructor(public input: Record<string, unknown>) {} }
  class GetOpenIdTokenCommand { constructor(public input: Record<string, unknown>) {} }
  class AssumeRoleWithWebIdentityCommand { constructor(public input: Record<string, unknown>) {} }
  class InvokeModelCommand { constructor(public input: Record<string, unknown>) {} }
  return {
    cognitoSend, stsSend, bedrockSend, cognitoDestroy, stsDestroy, bedrockDestroy, clientConfigs,
    GetIdCommand, GetOpenIdTokenCommand, AssumeRoleWithWebIdentityCommand, InvokeModelCommand,
    CognitoIdentityClient: class { constructor(config: Record<string, unknown>) { clientConfigs.push(config); } send=cognitoSend; destroy=cognitoDestroy; },
    STSClient: class { constructor(config: Record<string, unknown>) { clientConfigs.push(config); } send=stsSend; destroy=stsDestroy; },
    BedrockRuntimeClient: class { constructor(config: Record<string, unknown>) { clientConfigs.push(config); } send=bedrockSend; destroy=bedrockDestroy; },
  };
});
vi.mock('../mobile/node_modules/@aws-sdk/client-cognito-identity', () => sdk);
vi.mock('../mobile/node_modules/@aws-sdk/client-sts', () => sdk);
vi.mock('../mobile/node_modules/@aws-sdk/client-bedrock-runtime', () => sdk);
vi.mock('../mobile/src/aws-config', () => ({ awsConfig: {
  region: 'us-east-1', identityPoolId: 'us-east-1:11111111-1111-4111-8111-111111111111',
  guestRoleArn: 'arn:aws:iam::123456789012:role/VisionFitTest', modelId: 'test.claude-model',
} }));

import { awsConfig } from '../mobile/src/aws-config';
import { getClassicGuestCredentials, validateCoachingAwsConfig } from '../mobile/src/aws-credentials';
import { fetchBedrockCoachingAnalysis } from '../mobile/src/coaching';

const identityId = 'us-east-1:22222222-2222-4222-8222-222222222222';
const fixture = (name: string) => 'not-real-' + name;
const temporaryCredentials = () => ({ AccessKeyId: fixture('access'), SecretAccessKey: fixture('secret'), SessionToken: fixture('session'), Expiration: new Date(Date.now() + 900000) });
const telemetry = { session_id:'11111111-1111-4111-8111-111111111111',exercise:'Squats',source:'demo',completed_reps:6,target_reps:6,duration_seconds:28,telemetry:{avg_knee_angle_at_depth:85,valid_samples:560,form_faults:[]} };
const coaching = { workout_score:90,headline:'A steady set',coaching_summary:'Six simulated reps.',form_adjustments:[],recommended_next_exercise:'Rest.' };

beforeEach(() => {
  vi.clearAllMocks(); sdk.clientConfigs.length=0;
  sdk.cognitoSend.mockReset().mockResolvedValueOnce({IdentityId:identityId}).mockResolvedValueOnce({IdentityId:identityId,Token:fixture('web-token')});
  sdk.stsSend.mockReset().mockResolvedValue({Credentials:temporaryCredentials()});
  sdk.bedrockSend.mockReset().mockResolvedValue({body:new TextEncoder().encode(JSON.stringify({content:[{type:'text',text:JSON.stringify(coaching)}]}))});
});
afterEach(() => vi.useRealTimers());

describe('classic Cognito guest credentials', () => {
  it('uses only GetId, GetOpenIdToken and unsigned STS web identity exchange', async () => {
    const signal=new AbortController().signal;
    const result=await getClassicGuestCredentials(awsConfig,signal);
    expect(sdk.cognitoSend.mock.calls[0][0]).toBeInstanceOf(sdk.GetIdCommand);
    expect(sdk.cognitoSend.mock.calls[0][0].input).toEqual({IdentityPoolId:awsConfig.identityPoolId});
    expect(sdk.cognitoSend.mock.calls[1][0]).toBeInstanceOf(sdk.GetOpenIdTokenCommand);
    expect(sdk.cognitoSend.mock.calls[1][0].input).toEqual({IdentityId:identityId});
    expect(sdk.stsSend.mock.calls[0][0]).toBeInstanceOf(sdk.AssumeRoleWithWebIdentityCommand);
    expect(sdk.stsSend.mock.calls[0][0].input).toEqual({RoleArn:awsConfig.guestRoleArn,RoleSessionName:'VisionFitCoaching',WebIdentityToken:fixture('web-token'),DurationSeconds:900});
    for(const [,options] of [...sdk.cognitoSend.mock.calls,...sdk.stsSend.mock.calls])expect(options.abortSignal).toBe(signal);
    expect(sdk.clientConfigs).toEqual([{region:'us-east-1',maxAttempts:2},{region:'us-east-1',maxAttempts:2}]);
    expect(result.sessionToken).toBe(fixture('session'));
    expect(sdk.cognitoDestroy).toHaveBeenCalledOnce();expect(sdk.stsDestroy).toHaveBeenCalledOnce();
  });
  it('rejects incomplete config, region mismatch and wildcard role/model values before network access', () => {
    for(const patch of [{identityPoolId:''},{guestRoleArn:''},{modelId:''},{region:'us-west-2'},{guestRoleArn:'arn:aws:iam::123456789012:role/*'},{modelId:'*'}]){
      expect(()=>validateCoachingAwsConfig({...awsConfig,...patch})).toThrow(/Set a valid/);
    }
    expect(sdk.cognitoSend).not.toHaveBeenCalled();
  });
  it('does not contact STS for a missing or mismatched identity token response', async () => {
    for(const response of [{IdentityId:identityId},{IdentityId:awsConfig.identityPoolId,Token:fixture('web-token')}]){
      sdk.cognitoSend.mockReset().mockResolvedValueOnce({IdentityId:identityId}).mockResolvedValueOnce(response);
      await expect(getClassicGuestCredentials(awsConfig,new AbortController().signal)).rejects.toThrow(/authentication failed/);
    }
    expect(sdk.stsSend).not.toHaveBeenCalled();
  });
  it('rejects incomplete, expired or invalid temporary credentials', async () => {
    for(const Credentials of [{...temporaryCredentials(),SessionToken:undefined},{...temporaryCredentials(),Expiration:new Date(0)},{...temporaryCredentials(),Expiration:new Date(NaN)}]){
      sdk.cognitoSend.mockReset().mockResolvedValueOnce({IdentityId:identityId}).mockResolvedValueOnce({IdentityId:identityId,Token:fixture('web-token')});
      sdk.stsSend.mockResolvedValue({Credentials});
      await expect(getClassicGuestCredentials(awsConfig,new AbortController().signal)).rejects.toThrow(/authentication failed/);
    }
  });
  it('does not expose SDK errors containing tokens or credentials', async () => {
    sdk.stsSend.mockRejectedValue(new Error(fixture('web-token')+' '+fixture('secret')));
    await expect(getClassicGuestCredentials(awsConfig,new AbortController().signal)).rejects.toThrow('Temporary AWS authentication failed. Check Cognito classic flow, the guest role trust policy and the allowed test-network IP.');
    expect(sdk.stsDestroy).toHaveBeenCalledOnce();
  });
  it('rejects an already cancelled request without making an AWS request', async () => {
    const controller=new AbortController();controller.abort();
    await expect(getClassicGuestCredentials(awsConfig,controller.signal)).rejects.toThrow(/timed out/);
    expect(sdk.cognitoSend).not.toHaveBeenCalled();expect(sdk.stsSend).not.toHaveBeenCalled();
    expect(sdk.cognitoDestroy).toHaveBeenCalledOnce();expect(sdk.stsDestroy).toHaveBeenCalledOnce();
  });
});

describe('native Bedrock coaching boundary', () => {
  it('signs with temporary credentials and sends only validated aggregate telemetry', async () => {
    const result=await fetchBedrockCoachingAnalysis({...telemetry,video:'must-not-upload',landmarks:[],telemetry:{...telemetry.telemetry,raw_frames:['must-not-upload']}});
    expect(result).toEqual(coaching);
    const config=sdk.clientConfigs.at(-1)!;
    expect(config.region).toBe('us-east-1');expect(config.credentials).toHaveProperty('sessionToken',fixture('session'));
    const command=sdk.bedrockSend.mock.calls[0][0];expect(command).toBeInstanceOf(sdk.InvokeModelCommand);
    const body=JSON.parse(command.input.body);
    expect(command.input.modelId).toBe(awsConfig.modelId);expect(body.anthropic_version).toBe('bedrock-2023-05-31');
    expect(JSON.parse(body.messages[0].content[0].text)).toEqual(telemetry);
    expect(sdk.bedrockSend.mock.calls[0][1].abortSignal).toBe(sdk.stsSend.mock.calls[0][1].abortSignal);
    expect(sdk.bedrockDestroy).toHaveBeenCalledOnce();
  });
  it('never calls Bedrock after a credential exchange failure', async () => {
    sdk.stsSend.mockRejectedValue(new Error('AccessDenied'));
    await expect(fetchBedrockCoachingAnalysis(telemetry)).rejects.toThrow(/authentication failed/);
    expect(sdk.bedrockSend).not.toHaveBeenCalled();
  });
  it('applies the existing 20-second deadline to authentication as well as invocation', async () => {
    vi.useFakeTimers();
    sdk.cognitoSend.mockReset().mockImplementation((_command,{abortSignal})=>new Promise((_resolve,reject)=>abortSignal.addEventListener('abort',()=>reject(new Error('AbortError')),{once:true})));
    const assertion=expect(fetchBedrockCoachingAnalysis(telemetry)).rejects.toThrow(/timed out/);
    await vi.advanceTimersByTimeAsync(20000);await assertion;
    expect(sdk.bedrockSend).not.toHaveBeenCalled();expect(sdk.cognitoDestroy).toHaveBeenCalledOnce();
  });
  it('keeps invalid model output as a failure rather than successful coaching', async () => {
    sdk.bedrockSend.mockResolvedValue({body:new TextEncoder().encode(JSON.stringify({content:[{type:'text',text:'{"workout_score":101}'}]}))});
    await expect(fetchBedrockCoachingAnalysis(telemetry)).rejects.toThrow();
    expect(sdk.bedrockDestroy).toHaveBeenCalledOnce();
  });
});
