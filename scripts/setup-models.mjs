import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const modelUrl='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const destination=new URL('../public/models/',import.meta.url);
await mkdir(destination,{recursive:true});
await cp(new URL('../node_modules/@mediapipe/tasks-vision/wasm/',import.meta.url),new URL('wasm/',destination),{recursive:true});
const file=new URL('pose_landmarker_lite.task',destination);
let model=await readFile(file).catch(()=>null);
if(!model||model.length<1000000){
  console.log('Downloading the official MediaPipe Pose Landmarker Lite model…');
  const response=await fetch(modelUrl,{signal:AbortSignal.timeout(120000)});
  if(!response.ok)throw new Error('Model download failed: HTTP '+response.status);
  model=Buffer.from(await response.arrayBuffer());
  if(model.length<1000000)throw new Error('The downloaded model is unexpectedly small.');
  await writeFile(file,model);
}
await writeFile(new URL('manifest.json',destination),JSON.stringify({source:modelUrl,sha256:createHash('sha256').update(model).digest('hex'),bytes:model.length},null,2)+'\n');
console.log('Pose model and WASM runtime are ready for offline inference.');
