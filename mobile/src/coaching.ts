import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { getClassicGuestCredentials, validateCoachingAwsConfig } from './aws-credentials';
import { outputSchema, telemetrySchema } from './schemas';
import { awsConfig } from './aws-config';
export async function fetchBedrockCoachingAnalysis(input:unknown){
  const telemetry=telemetrySchema.parse(input); // Zod strips all fields outside this allowlist.
  const config=validateCoachingAwsConfig(awsConfig);
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);
  let client:BedrockRuntimeClient|undefined;
  const payload={anthropic_version:'bedrock-2023-05-31',max_tokens:800,temperature:.2,system:'You are a supportive general fitness coach. Analyze only the supplied aggregate squat telemetry. Do not diagnose injury or knee valgus. Do not invent measurements, percentages, per-rep timing, fatigue, or body characteristics. State if data is simulated. Return only valid JSON with workout_score (integer 0 to 100), headline (string), coaching_summary (string), form_adjustments (array of up to 5 strings), and recommended_next_exercise (string). If zero reps were counted, assign a score of 0. Use comfortable movement suggestions without medical claims.',messages:[{role:'user',content:[{type:'text',text:JSON.stringify(telemetry)}]}]};
  try{
    const credentials=await getClassicGuestCredentials(config,controller.signal);
    if(controller.signal.aborted)throw new Error('AWS coaching timed out. Try again.');
    client=new BedrockRuntimeClient({region:config.region,maxAttempts:2,credentials});
    const response=await client.send(new InvokeModelCommand({modelId:config.modelId,contentType:'application/json',accept:'application/json',body:JSON.stringify(payload)}),{abortSignal:controller.signal});
    const output=JSON.parse(new TextDecoder().decode(response.body));
    if(!Array.isArray(output.content))throw new Error('The model returned an unexpected response.');
    const text=output.content.filter((block:{type?:string})=>block.type==='text').map((block:{text:string})=>block.text).join('');
    return outputSchema.parse(JSON.parse(text));
  }finally{clearTimeout(timer);client?.destroy();}
}
