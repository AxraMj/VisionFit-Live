import { describe, expect, it } from 'vitest';
import { calculateJointAngle, SquatTracker } from '../src/engine/kinematics';
import { demoLandmarks } from '../src/engine/demo';
import type { Landmark } from '../src/types';
function pose(angle:number,aspect=1):Landmark[]{const p=Array.from({length:33},()=>({x:.5,y:.3,visibility:.98}));const theta=angle*Math.PI/180;for(const [s,h,k,a] of [[11,23,25,27],[12,24,26,28]]){p[k]={x:.5,y:.5,visibility:.98};p[a]={x:.5,y:.8,visibility:.98};p[h]={x:.5+.24*Math.sin(theta)/aspect,y:.5+.24*Math.cos(theta),visibility:.98};p[s]={x:p[h].x,y:p[h].y-.2,visibility:.98};}return p;}
function run(tracker:SquatTracker,angle:number,from:number,to:number){for(let t=from;t<=to;t+=50)tracker.process(pose(angle),t);}
describe('joint angles',()=>{
 it('measures straight and right-angle joints',()=>{expect(calculateJointAngle({x:0,y:0},{x:0,y:1},{x:0,y:2})).toBe(180);expect(calculateJointAngle({x:0,y:0},{x:0,y:1},{x:1,y:1})).toBe(90);});
 it('uses the image aspect ratio and survives mirrored coordinates',()=>{const p=pose(85,16/9);expect(calculateJointAngle(p[23],p[25],p[27],16/9)).toBe(85);const mirror=p.map(v=>({...v,x:1-v.x}));expect(calculateJointAngle(mirror[23],mirror[25],mirror[27],16/9)).toBe(85);});
 it('rejects missing, nonfinite and zero-length joints',()=>{expect(calculateJointAngle({x:0,y:0},{x:0,y:0},{x:1,y:1})).toBeNull();expect(calculateJointAngle({x:NaN,y:0},{x:0,y:0},{x:1,y:1})).toBeNull();});
});
describe('squat counting',()=>{
 it('counts a complete, held squat once',()=>{const tracker=new SquatTracker();run(tracker,175,0,300);run(tracker,130,350,700);run(tracker,85,750,1200);run(tracker,130,1250,1500);run(tracker,175,1550,2000);expect(tracker.reps).toBe(1);run(tracker,175,2050,3000);expect(tracker.reps).toBe(1);expect(tracker.telemetry(12,3,'camera').telemetry.avg_knee_angle_at_depth).toBe(85);});
 it('does not count starting at the bottom without calibration',()=>{const t=new SquatTracker();run(t,85,0,1500);run(t,175,1550,2500);expect(t.reps).toBe(0);});
 it('rejects a brief threshold crossing',()=>{const t=new SquatTracker();run(t,175,0,300);run(t,130,350,600);t.process(pose(85),650);run(t,130,700,1200);run(t,175,1250,1600);expect(t.reps).toBe(0);expect(t.telemetry(12,2,'camera').telemetry.form_faults).toEqual([{type:'INSUFFICIENT_DEPTH',occurrences:1}]);});
 it('records a shallow attempt once rather than per frame',()=>{const t=new SquatTracker();run(t,175,0,300);run(t,120,350,1400);run(t,175,1450,2400);expect(t.reps).toBe(0);expect(t.telemetry(12,3,'camera').telemetry.form_faults[0].occurrences).toBe(1);});
 it('discards an interrupted rep after prolonged tracking loss',()=>{const t=new SquatTracker();run(t,175,0,300);run(t,120,350,700);run(t,85,750,1200);for(let ms=1250;ms<=2200;ms+=50)t.process(null,ms);run(t,175,2250,2800);expect(t.reps).toBe(0);expect(t.telemetry(12,3,'camera').telemetry.form_faults).toEqual([{type:'TRACKING_LOST',occurrences:1}]);});
 it('ignores low-confidence joints and can use the visible side',()=>{const t=new SquatTracker();const p=pose(175);p[25].visibility=.1;expect(t.process(p,0).tracking).toBe(true);p[26].visibility=.1;expect(t.process(p,100).tracking).toBe(false);});
 it('does not count duplicate or out-of-order frames',()=>{const t=new SquatTracker();run(t,175,0,300);t.process(pose(85),250);run(t,175,350,600);expect(t.reps).toBe(0);});
 it('recalibrates on pause while preserving completed reps',()=>{const t=new SquatTracker();for(let ms=0;ms<=5000;ms+=50)t.process(demoLandmarks(ms),ms);expect(t.reps).toBe(1);t.interrupt();run(t,85,5050,6000);run(t,175,6050,6500);expect(t.reps).toBe(1);});
 it('the demo completes repeated real engine cycles',()=>{const t=new SquatTracker();for(let ms=0;ms<=28000;ms+=50)t.process(demoLandmarks(ms),ms);expect(t.reps).toBe(6);expect(t.telemetry(6,28,'demo').source).toBe('demo');});
});
