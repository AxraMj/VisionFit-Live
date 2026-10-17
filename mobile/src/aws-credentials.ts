import { CognitoIdentityClient, GetIdCommand, GetOpenIdTokenCommand } from '@aws-sdk/client-cognito-identity';
import { AssumeRoleWithWebIdentityCommand, STSClient } from '@aws-sdk/client-sts';
import { z } from 'zod';

const identityIdPattern = /^[a-z]{2}(?:-[a-z]+)+-\d:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const configSchema = z.object({
  region: z.string().regex(/^[a-z]{2}(?:-[a-z]+)+-\d$/),
  identityPoolId: z.string().regex(identityIdPattern),
  guestRoleArn: z.string().max(2048).regex(/^arn:aws(?:-cn|-us-gov)?:iam::\d{12}:role\/[A-Za-z0-9_+=,.@/-]+$/),
  modelId: z.string().min(1).max(2048).regex(/^[A-Za-z0-9.:/_-]+$/),
}).refine(config => config.identityPoolId.startsWith(config.region + ':'));

export type CoachingAwsConfig = z.infer<typeof configSchema>;

export function validateCoachingAwsConfig(input: unknown): CoachingAwsConfig {
  const result = configSchema.safeParse(input);
  if (!result.success) {
    throw new Error('Set a valid region, Cognito identityPoolId, guestRoleArn and Claude modelId in mobile/src/aws-config.ts, then rebuild. The identity pool must use the configured region.');
  }
  return result.data;
}

// Classic guest authentication is deliberate. GetCredentialsForIdentity adds
// unauthenticated session restrictions that do not permit Bedrock.
export async function getClassicGuestCredentials(config: CoachingAwsConfig, signal: AbortSignal) {
  const cognito = new CognitoIdentityClient({ region: config.region, maxAttempts: 2 });
  const sts = new STSClient({ region: config.region, maxAttempts: 2 });
  const checkDeadline = () => {
    if (signal.aborted) throw new Error('AWS authentication timed out. Try again.');
  };
  try {
    checkDeadline();
    const identity = await cognito.send(new GetIdCommand({ IdentityPoolId: config.identityPoolId }), { abortSignal: signal });
    if (!identity.IdentityId || !identityIdPattern.test(identity.IdentityId) || !identity.IdentityId.startsWith(config.region + ':')) {
      throw new Error('Invalid Cognito identity response.');
    }
    checkDeadline();
    const token = await cognito.send(new GetOpenIdTokenCommand({ IdentityId: identity.IdentityId }), { abortSignal: signal });
    if (token.IdentityId !== identity.IdentityId || typeof token.Token !== 'string' || token.Token.length < 4 || token.Token.length > 20000) {
      throw new Error('Invalid Cognito token response.');
    }
    checkDeadline();
    const result = await sts.send(new AssumeRoleWithWebIdentityCommand({
      RoleArn: config.guestRoleArn,
      RoleSessionName: 'VisionFitCoaching',
      WebIdentityToken: token.Token,
      DurationSeconds: 900,
    }), { abortSignal: signal });
    checkDeadline();
    const credentials = result.Credentials;
    if (!credentials?.AccessKeyId || !credentials.SecretAccessKey || !credentials.SessionToken ||
        !(credentials.Expiration instanceof Date) || !Number.isFinite(credentials.Expiration.getTime()) ||
        credentials.Expiration.getTime() <= Date.now() + 1000) {
      throw new Error('Invalid or expired STS credentials.');
    }
    // Returned credentials and the web identity token are never persisted,
    // logged, or passed back through the WebView bridge.
    return {
      accessKeyId: credentials.AccessKeyId,
      secretAccessKey: credentials.SecretAccessKey,
      sessionToken: credentials.SessionToken,
      expiration: credentials.Expiration,
    };
  } catch {
    checkDeadline();
    // SDK failures can contain request details. Expose only a bounded message.
    throw new Error('Temporary AWS authentication failed. Check Cognito classic flow, the guest role trust policy and the allowed test-network IP.');
  } finally {
    cognito.destroy();
    sts.destroy();
  }
}
