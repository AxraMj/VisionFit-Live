/// <reference lib="webworker" />
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
let detector:PoseLandmarker|null=null;
self.onmessage=async (event:MessageEvent)=>{
  const {type,bitmap,timestamp,base}=event.data;
  try {
    if(type==='INIT'){
      const files=await FilesetResolver.forVisionTasks(base+'models/wasm',true);
      detector=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:base+'models/pose_landmarker_lite.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.6,minPosePresenceConfidence:.6,minTrackingConfidence:.6,outputSegmentationMasks:false});
      self.postMessage({type:'READY'});
    } else if(type==='FRAME'){
      if(!detector)throw new Error('The pose model is not ready.');
      const start=performance.now();
      const result=detector.detectForVideo(bitmap,timestamp);
      self.postMessage({type:'RESULT',landmarks:result.landmarks[0]??null,timestamp,inferenceMs:performance.now()-start});
    }
  }catch(e){self.postMessage({type:'ERROR',message:e instanceof Error?e.message:'Pose processing failed.'});}
  finally {bitmap?.close();}
};
