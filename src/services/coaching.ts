import { z } from 'zod';
import type { Coaching, Telemetry } from '../types';
export const coachingSchema=z.object({workout_score:z.number().int().min(0).max(100),headline:z.string().min(1).max(120),coaching_summary:z.string().min(1).max(1500),form_adjustments:z.array(z.string().min(1).max(300)).max(5),recommended_next_exercise:z.string().min(1).max(300)});
const pending=new Map<string,{resolve:(v:unknown)=>void;reject:(e:Error)=>void;timer:ReturnType<typeof setTimeout>}>();
window.visionfitNativeResponse=(id,result,error)=>{const p=pending.get(id);if(!p)return;clearTimeout(p.timer);pending.delete(id);if(error)p.reject(new Error(error));else p.resolve(result);};
export function nativeRequest(type:string,payload?:unknown):Promise<unknown>{
  if(!window.VisionFitNative)return Promise.reject(new Error('This feature requires the Fire OS app.'));
  const id=crypto.randomUUID();
  return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(new Error('The request timed out. Try again.'));},25000);pending.set(id,{resolve,reject,timer});window.VisionFitNative!.postMessage(JSON.stringify({id,type,payload}));});
}
export function offlineCoaching(t:Telemetry):Coaching {
  const partial=t.telemetry.form_faults.find(f=>f.type==='INSUFFICIENT_DEPTH')?.occurrences??0;
  const losses=t.telemetry.form_faults.find(f=>f.type==='TRACKING_LOST')?.occurrences??0;
  const score=t.completed_reps===0?0:Math.max(0,Math.min(100,Math.round(t.completed_reps/(t.completed_reps+partial)*100-losses*3)));
  return {provider:'offline',workout_score:score,headline:t.completed_reps?'Every controlled rep counts.':'A fresh start is a good start.',coaching_summary:t.completed_reps+' of '+t.target_reps+' target reps completed. '+(t.telemetry.avg_knee_angle_at_depth!==null?'Average knee angle at depth: '+t.telemetry.avg_knee_angle_at_depth+'°. ':'')+(t.source==='demo'?'These results come from simulated movement.':'This summary uses local movement measurements.'),form_adjustments:[partial?'Some movements did not meet the counting threshold. Use a comfortable range of motion.':'Keep a steady pace as you lower and return to standing.',losses?'Keep your whole body visible to reduce tracking interruptions.':'Place the camera side-on with your full body in view.'],recommended_next_exercise:'Take a short rest, then repeat a comfortable squat set.'};
}
export async function bedrockCoaching(t:Telemetry):Promise<Coaching>{
  const result=await nativeRequest('COACHING',t);return {...coachingSchema.parse(result),provider:'bedrock'};
}
