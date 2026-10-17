import type { Landmark } from '../types';
import { nativeRequest } from '../services/coaching';
export class PosePipeline {
  private worker:Worker|null=null;private stream:MediaStream|null=null;private timer:ReturnType<typeof setTimeout>|null=null;private ready=false;private busy=false;private stopped=false;private active=true;private watchdog:ReturnType<typeof setTimeout>|null=null;private cancelReady:(()=>void)|null=null;
  setActive(active:boolean){this.active=active;}
  async start(video:HTMLVideoElement,onResult:(p:Landmark[]|null,time:number,ms:number)=>void,onError:(s:string)=>void){
    if(!navigator.mediaDevices?.getUserMedia||!window.Worker||!window.createImageBitmap||!window.OffscreenCanvas)throw new Error('This device does not support the camera pipeline. Try demo mode.');
    if(window.VisionFitNative)await nativeRequest('CAMERA_PERMISSION');
    if(this.stopped)return;
    this.stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:20,max:30}},audio:false});
    if(this.stopped){this.stream.getTracks().forEach(t=>t.stop());return;}
    video.srcObject=this.stream;await video.play();
    if(this.stopped)return;
    this.worker=new Worker(new URL('./pose.worker.ts',import.meta.url),{type:'module'});
    await new Promise<void>((resolve,reject)=>{
      const fail=(message:string)=>{if(this.stopped)return;this.cancelReady=null;this.stop();reject(new Error(message));onError(message);};
      this.cancelReady=()=>reject(new Error('Camera setup cancelled.'));
      this.worker!.onerror=()=>fail('Pose model failed to load. Run npm run setup:models and rebuild, or try demo mode.');
      this.worker!.onmessage=event=>{if(this.stopped)return;const data=event.data;if(data.type==='READY'){this.ready=true;this.cancelReady=null;if(this.watchdog)clearTimeout(this.watchdog);resolve();this.capture(video,fail);}else if(data.type==='RESULT'){this.busy=false;if(this.watchdog)clearTimeout(this.watchdog);if(this.active)onResult(data.landmarks,data.timestamp,data.inferenceMs);}else if(data.type==='ERROR')fail(data.message);};
      this.worker!.postMessage({type:'INIT',base:new URL('./',location.href).href});
      this.watchdog=setTimeout(()=>fail('Pose model loading timed out. Try demo mode.'),30000);
    });
  }
  private capture(video:HTMLVideoElement,onError:(s:string)=>void){
    if(this.stopped)return;
    if(this.active&&this.ready&&!this.busy&&video.readyState>=2){
      this.busy=true;
      const timestamp=performance.now();
      createImageBitmap(video).then(bitmap=>{if(this.stopped){bitmap.close();return;}this.worker?.postMessage({type:'FRAME',bitmap,timestamp},[bitmap]);this.watchdog=setTimeout(()=>onError('Pose processing stalled. Try demo mode.'),10000);}).catch(()=>{this.busy=false;onError('Unable to read a camera frame. Reconnect your camera.');});
    }
    this.timer=setTimeout(()=>this.capture(video,onError),50);
  }
  stop(){if(this.stopped)return;this.stopped=true;this.cancelReady?.();this.cancelReady=null;if(this.timer)clearTimeout(this.timer);if(this.watchdog)clearTimeout(this.watchdog);this.worker?.terminate();this.worker=null;this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;}
}
