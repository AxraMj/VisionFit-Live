import { useEffect, useRef } from 'react';
import { ScanLine, ShieldCheck, Video, RotateCcw } from 'lucide-react';
import type { RefObject } from 'react';
import type { Landmark, Snapshot } from '../types';
const connections=[[11,12],[11,23],[12,24],[23,24],[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28],[27,31],[28,32]];
export function PoseStage({video,points,mode,status,snapshot,mirror}:{video:RefObject<HTMLVideoElement|null>;points:RefObject<Landmark[]|null>;mode:'demo'|'camera';status:string;snapshot:Snapshot;mirror:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{let raf=0;const draw=()=>{const c=canvas.current;if(!c)return;const box=c.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,2);if(c.width!==Math.round(box.width*dpr)||c.height!==Math.round(box.height*dpr)){c.width=Math.round(box.width*dpr);c.height=Math.round(box.height*dpr);}const ctx=c.getContext('2d');if(!ctx)return;ctx.setTransform(dpr,0,0,dpr,0,0);const w=box.width,h=box.height;ctx.clearRect(0,0,w,h);const p=points.current;
    if(p){let dw=h,dh=h,ox=(w-h)/2,oy=0;if(mode==='camera'&&video.current?.videoWidth){const aspect=video.current.videoWidth/video.current.videoHeight;dw=Math.min(w,h*aspect);dh=dw/aspect;ox=(w-dw)/2;oy=(h-dh)/2;}const xy=(i:number)=>({x:ox+(mode==='camera'&&mirror?1-p[i].x:p[i].x)*dw,y:oy+p[i].y*dh});
      if(mode==='demo'){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#344744';ctx.lineWidth=24;for(const [a,b] of connections.filter(([a])=>![12,24,14,26,28].includes(a))){const u=xy(a),v=xy(b);ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(v.x,v.y);ctx.stroke();}const nose=xy(0);ctx.fillStyle='#40534e';ctx.beginPath();ctx.ellipse(nose.x,nose.y,17,22,-.08,0,Math.PI*2);ctx.fill();ctx.restore();}
      ctx.save();ctx.strokeStyle='#b7f07b';ctx.lineWidth=2;ctx.shadowColor='#b7f07b';ctx.shadowBlur=mode==='demo'?9:3;
      for(const [a,b] of connections){if((p[a]?.visibility??0)<.65||(p[b]?.visibility??0)<.65)continue;const u=xy(a),v=xy(b);ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(v.x,v.y);ctx.stroke();}
      for(const i of [11,12,13,14,15,16,23,24,25,26,27,28]){if((p[i]?.visibility??0)<.65)continue;const u=xy(i);ctx.fillStyle='#ddffae';ctx.beginPath();ctx.arc(u.x,u.y,4,0,Math.PI*2);ctx.fill();}ctx.restore();
      if(mode==='demo'){const k=xy(25);ctx.strokeStyle='#b7f07b66';ctx.lineWidth=1;ctx.beginPath();ctx.arc(k.x,k.y,29,-1.6,.7);ctx.stroke();ctx.fillStyle='#d8f7b8';ctx.font='12px ui-monospace,monospace';ctx.fillText(snapshot.kneeAngle!==null?snapshot.kneeAngle.toFixed(0)+'°':'175°',k.x+38,k.y+4);}
    }raf=requestAnimationFrame(draw);};raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf);},[points,video,mode,mirror,snapshot.kneeAngle]);
  return <div className={'pose-stage '+(mode==='demo'?'demo-stage':'camera-stage')}>
    <video ref={video} muted playsInline className={mirror?'mirrored':''} style={{visibility:mode==='camera'?'visible':'hidden'}}/>
    <div className="studio-grid"/><div className="studio-halo"/><div className="floor-grid"/>
    <canvas ref={canvas} aria-label={mode==='demo'?'Simulated squat movement with skeletal landmarks':'Local pose tracking overlay'}/>
    <div className="stage-top"><span className="stage-badge"><span className={'status-dot '+(status==='running'?'pulsing':'')}/>{status==='running'?'SESSION LIVE':status==='paused'?'SESSION PAUSED':'READY WHEN YOU ARE'}</span><span className="mode-badge">{mode==='demo'?<RotateCcw size={13}/>:<Video size={13}/>} {mode==='demo'?'SIMULATED DEMO':'LIVE CAMERA'}</span></div>
    <div className="frame-corner tl"/><div className="frame-corner tr"/><div className="frame-corner bl"/><div className="frame-corner br"/>
    <div className="stage-side"><ScanLine size={18}/><span>LOCAL<br/>POSE ENGINE</span></div>
    {mode==='camera'&&status==='idle'&&<div className="camera-empty"><Video size={36}/><strong>Your space. Your pace.</strong><span>Start a session to connect your camera.</span></div>}
    <div className="stage-foot"><span><ShieldCheck size={14}/>Video stays on your device</span><span>{mode==='demo'?'DEMO · NO CAMERA REQUIRED':'ON-DEVICE INFERENCE'}</span></div>
  </div>;
}
