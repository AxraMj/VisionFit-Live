// Public identifiers only. Never put AWS access keys in this file.
export const awsConfig = {
  region: 'us-east-1',
  identityPoolId: '', // e.g. us-east-1:xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
  guestRoleArn: '', // CloudFormation GuestRoleArn output; public identifier, not a credential.
  modelId: '', // Copy an available Claude model or inference profile ID from Bedrock.
};
