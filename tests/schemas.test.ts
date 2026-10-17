import { describe, expect, it } from 'vitest';
import { telemetrySchema, outputSchema } from '../mobile/src/schemas';
const telemetry={session_id:'11111111-1111-4111-8111-111111111111',exercise:'Squats',source:'demo',completed_reps:6,target_reps:6,duration_seconds:28,telemetry:{avg_knee_angle_at_depth:85,valid_samples:560,form_faults:[]}};
describe('cloud boundary',()=>{
 it('strips data outside the aggregate allowlist',()=>{const input={...telemetry,video:'sensitive',landmarks:[{x:.5,y:.5}],telemetry:{...telemetry.telemetry,raw_frames:['frame']}};expect(telemetrySchema.parse(input)).toEqual(telemetry);});
 it('rejects excessive, negative or nonfinite metrics',()=>{for(const completed_reps of [-1,Infinity,1001,1.5])expect(telemetrySchema.safeParse({...telemetry,completed_reps}).success).toBe(false);});
 it('rejects unsupported claims and data sources',()=>{expect(telemetrySchema.safeParse({...telemetry,source:'live'}).success).toBe(false);expect(telemetrySchema.safeParse({...telemetry,telemetry:{...telemetry.telemetry,form_faults:[{type:'KNEE_VALGUS',occurrences:1}]}}).success).toBe(false);});
 it('requires bounded JSON coaching output',()=>{const result={workout_score:90,headline:'A steady set',coaching_summary:'Six counted reps.',form_adjustments:['Keep your full body visible.'],recommended_next_exercise:'Rest, then repeat.'};expect(outputSchema.parse(result)).toEqual(result);expect(outputSchema.safeParse({...result,workout_score:101}).success).toBe(false);expect(outputSchema.safeParse({...result,form_adjustments:[1]}).success).toBe(false);expect(outputSchema.safeParse({...result,headline:'x'.repeat(121)}).success).toBe(false);});
});
