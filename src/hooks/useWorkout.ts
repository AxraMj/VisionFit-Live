import { useCallback, useEffect, useRef, useState } from 'react';
import { SquatTracker } from '../engine/kinematics';
import { demoLandmarks } from '../engine/demo';
import { PosePipeline } from '../pose/pipeline';
import type { Landmark, Snapshot, Telemetry } from '../types';
const initial:Snapshot={reps:0,kneeAngle:null,hipAngle:null,phase:'calibrating',cue:'Stand side-on, with your whole body in view',tracking:false,confidence:0,depth:null,faults:0};
export function useWorkout(target:number,onFinish:(t:Telemetry)=>void,audio:boolean){
  const [mode,setMode]=useState<'demo'|'camera'>('demo');
  const [status,setStatus]=useState<'idle'|'preparing'|'running'|'paused'>('idle');
  const [snapshot,setSnapshot]=useState(initial),[elapsed,setElapsed]=useState(0),[error,setError]=useState(''),[inference,setInference]=useState<number|null>(null);
  const video=useRef<HTMLVideoElement>(null),points=useRef<Landmark[]|null>(demoLandmarks(0));
  const tracker=useRef(new SquatTracker()),pipeline=useRef<PosePipeline|null>(null),statusRef=useRef(status),elapsedRef=useRef(0),modeRef=useRef(mode),generation=useRef(0),doneRef=useRef(onFinish);
  const targetRef=useRef(target),audioRef=useRef(audio),lastRep=useRef(0);targetRef.current=target;audioRef.current=audio;doneRef.current=onFinish;statusRef.current=status;modeRef.current=mode;
  const update=useCallback((p:Landmark[]|null,timestamp:number,aspect:number)=>{
    if(statusRef.current!=='running')return;
    points.current=p;const snap=tracker.current.process(p,timestamp,aspect);setSnapshot(snap);
    if(snap.reps>lastRep.current){lastRep.current=snap.reps;if(audioRef.current&&'speechSynthesis' in window){speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(String(snap.reps));utterance.rate=1;speechSynthesis.speak(utterance);}}
    if(snap.reps>=targetRef.current){statusRef.current='idle';setStatus('idle');pipeline.current?.stop();pipeline.current=null;doneRef.current(tracker.current.telemetry(targetRef.current,elapsedRef.current,modeRef.current));}
  },[]);
  const finish=useCallback(()=>{generation.current++;pipeline.current?.stop();pipeline.current=null;statusRef.current='idle';setStatus('idle');if('speechSynthesis' in window)speechSynthesis.cancel();doneRef.current(tracker.current.telemetry(targetRef.current,elapsedRef.current,modeRef.current));},[]);
  const reset=useCallback(()=>{generation.current++;pipeline.current?.stop();pipeline.current=null;tracker.current=new SquatTracker();lastRep.current=0;elapsedRef.current=0;setElapsed(0);setSnapshot(initial);setError('');setInference(null);statusRef.current='idle';setStatus('idle');points.current=demoLandmarks(0);},[]);
  const start=async()=>{
    const resuming=statusRef.current==='paused';
    if(!resuming&&statusRef.current!=='idle')return;
    if(resuming)tracker.current.interrupt();else reset();const token=++generation.current;statusRef.current='preparing';setStatus('preparing');
    if(modeRef.current==='camera'){
      try{const pipe=new PosePipeline();pipeline.current=pipe;await pipe.start(video.current!, (p,t,ms)=>{setInference(Math.round(ms));update(p,t,video.current!.videoWidth/video.current!.videoHeight);},message=>{generation.current++;setError(message);statusRef.current='idle';setStatus('idle');points.current=null;});if(token!==generation.current){pipe.stop();return;}}
      catch(e){pipeline.current?.stop();pipeline.current=null;if(token!==generation.current)return;setError(e instanceof Error?e.message:'Camera access failed.');statusRef.current='idle';setStatus('idle');return;}
    }
    if(token===generation.current){statusRef.current='running';setStatus('running');}
  };
  const pause=useCallback(()=>{if(statusRef.current!=='running')return;generation.current++;statusRef.current='paused';setStatus('paused');pipeline.current?.stop();pipeline.current=null;if(video.current)video.current.srcObject=null;if('speechSynthesis' in window)speechSynthesis.cancel();},[]);
  useEffect(()=>{let last=performance.now();const timer=setInterval(()=>{const now=performance.now();const delta=Math.min((now-last)/1000,.25);last=now;if(statusRef.current!=='running')return;elapsedRef.current+=delta;setElapsed(elapsedRef.current);if(modeRef.current==='demo')update(demoLandmarks(elapsedRef.current*1000),elapsedRef.current*1000,1);},50);return()=>{clearInterval(timer);generation.current++;pipeline.current?.stop();};},[update]);
  useEffect(()=>{const background=()=>{if(statusRef.current==='preparing')reset();else pause();};const onVisibility=()=>{if(document.hidden)background();};document.addEventListener('visibilitychange',onVisibility);window.addEventListener('visionfit:background',background);return()=>{document.removeEventListener('visibilitychange',onVisibility);window.removeEventListener('visionfit:background',background);};},[pause,reset]);
  return {mode,setMode,status,snapshot,elapsed,error,inference,video,points,start,pause,finish,reset};
}
