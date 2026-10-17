import type { Landmark, Telemetry, Snapshot, FaultCode } from '../types';
const RAD = 180 / Math.PI;
export function calculateJointAngle(a: Landmark, b: Landmark, c: Landmark, aspect = 1): number | null {
  if (![a?.x,a?.y,b?.x,b?.y,c?.x,c?.y,aspect].every(Number.isFinite) || aspect <= 0) return null;
  const u = { x: (a.x-b.x)*aspect, y: a.y-b.y }, v = { x: (c.x-b.x)*aspect, y: c.y-b.y };
  const denominator = Math.hypot(u.x,u.y)*Math.hypot(v.x,v.y);
  if (denominator < 1e-7) return null;
  return Math.round(Math.acos(Math.max(-1,Math.min(1,(u.x*v.x+u.y*v.y)/denominator)))*RAD*10)/10;
}
const usable = (p: Landmark | undefined) => p && Number.isFinite(p.x) && Number.isFinite(p.y) && (p.visibility ?? 0) >= .65;
export class SquatTracker {
  reps = 0;
  private state: 'calibrating' | 'standing' | 'moving' | 'bottom' = 'calibrating';
  private standSince: number | null = null;
  private bottomSince: number | null = null;
  private movementStart = 0;
  private lastTimestamp = -1;
  private lastSeen: number | null = null;
  private lostReported = false;
  private minimum = 180;
  private depths: number[] = [];
  private faultCounts: Partial<Record<FaultCode,number>> = {};
  private samples = 0;
  private lastCue = 'Stand side-on, with your whole body in view';
  interrupt() { this.state='calibrating';this.standSince=null;this.bottomSince=null;this.lastSeen=null; }
  fault(code: FaultCode) { this.faultCounts[code] = (this.faultCounts[code] ?? 0)+1; }
  process(landmarks: Landmark[] | null, timestamp: number, aspect = 1): Snapshot {
    if (!Number.isFinite(timestamp) || timestamp <= this.lastTimestamp) return this.snapshot(null,null,false,0);
    this.lastTimestamp = timestamp;
    const sides = [[11,23,25,27],[12,24,26,28]];
    const side = sides.filter(indices => indices.every(i => usable(landmarks?.[i]))).sort((a,b) => Math.min(...b.map(i=>landmarks![i].visibility ?? 0))-Math.min(...a.map(i=>landmarks![i].visibility ?? 0)))[0];
    if (!side) {
      if (this.lastSeen !== null && timestamp-this.lastSeen > 650) {
        if (!this.lostReported) this.fault('TRACKING_LOST');
        this.lostReported = true; this.state='calibrating'; this.standSince=null; this.bottomSince=null;
      }
      this.lastCue='Move into view · shoulder, hip, knee and ankle visible';
      return this.snapshot(null,null,false,0);
    }
    const [s,h,k,a] = side.map(i=>landmarks![i]);
    const knee = calculateJointAngle(h,k,a,aspect), hip = calculateJointAngle(s,h,k,aspect);
    if (knee === null || hip === null) { this.state='calibrating'; this.standSince=null; this.bottomSince=null; return this.snapshot(null,null,false,0); }
    this.lastSeen=timestamp; this.lostReported=false; this.samples++;
    const confidence=Math.min(s.visibility ?? 0,h.visibility ?? 0,k.visibility ?? 0,a.visibility ?? 0);
    if (this.state === 'calibrating') {
      this.lastCue='Stand tall to calibrate';
      if (knee >= 160) { this.standSince ??= timestamp; if(timestamp-this.standSince >= 180){this.state='standing';this.standSince=null;this.lastCue='Ready. Lower at a comfortable pace';} } else this.standSince=null;
    } else if (this.state === 'standing') {
      this.lastCue='Ready. Lower at a comfortable pace';
      if (knee < 145) { this.state='moving';this.movementStart=timestamp;this.minimum=knee; }
    } else {
      this.minimum=Math.min(this.minimum,knee);
      this.lastCue=this.state==='bottom'?'Drive up slowly · return to standing':'Lower with control';
      if (knee <= 100) {
        this.bottomSince ??= timestamp;
        if(timestamp-this.bottomSince >= 160) { this.state='bottom'; this.lastCue='Depth reached. Return to standing'; }
      } else this.bottomSince=null;
      if (knee >= 160) {
        this.standSince ??= timestamp;
        if(timestamp-this.standSince >= 180) {
          if(this.state==='bottom' && timestamp-this.movementStart >= 900){ this.reps++;this.depths.push(this.minimum);this.lastCue='Rep complete. Keep a steady rhythm'; }
          else {this.fault('INSUFFICIENT_DEPTH');this.lastCue='Partial movement · try a comfortable, deeper bend';}
          this.state='standing';this.standSince=null;this.bottomSince=null;
        }
      } else this.standSince=null;
    }
    return this.snapshot(knee,hip,true,confidence);
  }
  private snapshot(kneeAngle:number|null,hipAngle:number|null,tracking:boolean,confidence:number):Snapshot {
    return {reps:this.reps,kneeAngle,hipAngle,phase:this.state,tracking,confidence,cue:this.lastCue,depth:this.depths.length?this.depths.reduce((a,b)=>a+b,0)/this.depths.length:null,faults:Object.values(this.faultCounts).reduce((a,b)=>a+b,0)};
  }
  telemetry(target:number,duration:number,source:'demo'|'camera'):Telemetry {
    return {session_id:globalThis.crypto.randomUUID(),exercise:'Squats',source,completed_reps:this.reps,target_reps:target,duration_seconds:Math.round(duration),telemetry:{avg_knee_angle_at_depth:this.depths.length?Math.round(this.depths.reduce((a,b)=>a+b,0)/this.depths.length*10)/10:null,form_faults:Object.entries(this.faultCounts).map(([type,occurrences])=>({type:type as FaultCode,occurrences})),valid_samples:this.samples}};
  }
}
