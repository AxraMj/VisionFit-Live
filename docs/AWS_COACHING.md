# AWS coaching deployment prerequisites

The implementation is locally tested; no AWS resources or live credentials have
been configured. `identityPoolId`, `guestRoleArn` and `modelId` remain empty in
`mobile/src/aws-config.ts`. The region remains `us-east-1`.

## Selected credential flow

This restricted-network prototype uses Cognito **basic/classic guest flow**:

1. `GetId` requests an unauthenticated identity in the configured pool.
2. `GetOpenIdToken` obtains the pool-issued web identity token.
3. Regional STS `AssumeRoleWithWebIdentity` exchanges it for temporary credentials
   using the configured guest role ARN and a requested duration of 900 seconds.
4. The native AWS SDK signs `InvokeModel` with those credentials over HTTPS.

No static AWS credentials are needed to call the first three operations. Tokens
and credentials exist only in memory during a requested coaching operation. They
are not logged, persisted, or returned to the WebView. Authentication and Bedrock
invocation share the 20-second deadline and bounded SDK retries. Authentication
errors expose a fixed message rather than raw SDK request details. Every coaching
operation obtains fresh credentials; no credentials survive an app restart.

The installed dedicated Cognito Identity and STS SDK clients are pinned to
3.1145.0. The former `fromCognitoIdentityPool` provider uses enhanced guest flow,
whose service-side session restrictions exclude Bedrock. Classic flow is an
explicit exception for this prototype; authenticated enhanced identities or an
authenticated, rate-limited backend are preferable for a public release.

## Infrastructure and permissions

`infra/cognito-bedrock.yaml` creates an identity pool and one guest IAM role with
an inline policy. It enables both guest identities and `AllowClassicFlow`. The
classic client selects the explicit role ARN, so no default role attachment is
needed; the former enhanced-flow attachment is removed. It does not configure
`RoleMappings`, authenticated providers, or any backend, model, inference profile
or spending limit.

Role trust requires the specific pool's `aud`, `amr: unauthenticated`, and a
manually supplied `PrototypeClientIpv4Cidr`. The same IP condition restricts
Bedrock credential use. This required parameter accepts exactly one IPv4 `/32`
address; use the trusted test network's **public outbound IPv4**, not a Fire TV,
emulator (`10.0.2.15`) or LAN address. No permissive default exists. If the public
address changes or requests use a different egress route, update the restriction
through your deployment workflow; do not broaden it to an unrestricted range.

The role permits only `bedrock:InvokeModel`, with `Resource` set to the required
`AllowedBedrockResourceArns` parameter. Validation rejects wildcards and unrelated
ARN types. Provide an exact foundation-model ARN, or the exact inference-profile
ARN **and all underlying foundation-model ARNs required in the source/destination
regions**. An app's chosen model ID does not enforce access control; this IAM
resource list does. There is no streaming or model-administration permission.

Basic flow lets the client choose a role. Before enabling it, review every role
that trusts this pool; none should grant wider access. Keep the pool and role in
the same AWS account and avoid identity role mappings. Guest identity issuance is
public: the IP restriction protects role assumption and Bedrock usage, but is not
user authentication or a spending cap. Anyone sharing the allowed network could
use this guest role. The client requests 15-minute sessions; the role's default
maximum duration remains one hour and is not a server-enforced 15-minute cap.

## Exact remaining Console/deployment steps

These steps are prerequisites, **not actions already performed**:

1. Sign in to your AWS account through your normal Console/SSO session. Use a
   principal permitted to manage CloudFormation, Cognito identity pools and IAM
   roles, and to manage the selected Bedrock model's account access. Never copy
   that principal's access keys into the app or repository.
2. In **Amazon Bedrock → Model catalog**, with region **US East (N. Virginia)**,
   select an available Anthropic Claude model or inference profile compatible
   with `bedrock-runtime InvokeModel` and the Claude Messages payload. Verify its
   lifecycle, region availability, supported `temperature` parameter and model
   access for this account. No model has been selected by this change.
3. Complete Anthropic first-time use requirements if outstanding. A principal
   with the required AWS Marketplace permissions must activate the applicable
   model agreement/subscription; a valid payment method may be required. These
   activation permissions do not belong in the app's guest role. Verify relevant
   organization SCPs, especially destination regions for cross-region inference.
4. Identify the exact model/profile ARNs and the trusted test network's public
   IPv4 `/32`. Review the template and create a CloudFormation change set in
   `us-east-1`, uploading `infra/cognito-bedrock.yaml` and supplying both required
   parameters. Acknowledge IAM resource creation (`CAPABILITY_IAM`). Review and
   execute it only when deployment is separately authorized.
5. Inspect the deployed pool to confirm **guest access and basic/classic flow**
   are enabled and no role mappings were added. Inspect the role's pool/guest/IP
   trust conditions and exact model ARN policy. Copy the stack outputs
   `IdentityPoolId` and `GuestRoleArn` into the corresponding public fields in
   `mobile/src/aws-config.ts`, along with the selected `modelId`.
6. Confirm the test device's clock is accurate, regional STS is usable, and direct
   native HTTPS requests to Cognito, STS and Bedrock can leave the allowed network.
   Add account budgets/alerts and
   choose service quota limits suitable for a small prototype. Budgets are not
   hard spending limits. Do not publish this anonymous prototype as a production
   service without authenticated access and server-enforced usage controls.
7. Rebuild/reinstall the configured app in a separately authorized step. In
   Preferences enable **Allow AWS cloud coaching**, finish a local workout, then
   explicitly select **Get Bedrock coaching**. Record a successful live response
   before describing AWS coaching as verified. Failed authentication/invocation
   leaves the offline summary and local history intact.

## Local validation and limits

Tests cover classic exchange sequencing, incomplete/mismatched configuration,
invalid tokens, missing/expired credentials, cancellation, bounded errors,
aggregate-only telemetry, and failure before Bedrock invocation. An actual-SDK
test replaces HTTP transport to verify anonymous Cognito/STS requests and real
SigV4 signing of Bedrock with temporary test credentials. Infrastructure tests
check trust conditions, IP restrictions, exact resource validation and action
scope. Browser QA stubs the native reply to verify explicit consent and offline
history preservation on an authentication error.

These checks do not verify deployment, actual IAM evaluation, model access,
cross-region SCPs, the test network's egress address, or a live AWS response.

Official references:

- [Cognito authentication flows](https://docs.aws.amazon.com/cognito/latest/developerguide/authentication-flow.html)
- [Cognito guest session restrictions and role trust](https://docs.aws.amazon.com/cognito/latest/developerguide/iam-roles.html)
- [CloudFormation identity pool settings](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-cognito-identitypool.html)
- [STS web identity exchange](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithWebIdentity.html)
- [Bedrock model access](https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html)
- [Inference profile permissions](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-prereq.html)
