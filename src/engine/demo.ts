import type { Landmark } from '../types';
export function demoLandmarks(time:number):Landmark[] {
  const phase=(time % 4400)/4400;
  const bend = phase < .16 ? 0 : phase < .43 ? (phase-.16)/.27 : phase < .54 ? 1 : phase < .84 ? 1-(phase-.54)/.3 : 0;
  const smooth = bend*bend*(3-2*bend);
  const knee={x:.47,y:.66}; const ankle={x:.48,y:.91};
  const angle=(175-90*smooth)*Math.PI/180;
  const direction=Math.atan2(ankle.y-knee.y,ankle.x-knee.x)-angle;
  const hip={x:knee.x+.24*Math.cos(direction),y:knee.y+.24*Math.sin(direction)};
  const shoulder={x:hip.x-.1*smooth,y:hip.y-.26};
  const nose={x:shoulder.x-.035,y:shoulder.y-.095};
  const points:Array<Landmark> = Array.from({length:33},()=>({...nose,z:0,visibility:.98}));
  for(const [s,h,k,a,elbow,wrist] of [[11,23,25,27,13,15],[12,24,26,28,14,16]]){
    const offset=s===12?.035:0;
    points[s]={x:shoulder.x+offset,y:shoulder.y,visibility:.98};
    points[h]={x:hip.x+offset,y:hip.y,visibility:.98};
    points[k]={x:knee.x+offset,y:knee.y,visibility:.98};
    points[a]={x:ankle.x+offset,y:ankle.y,visibility:.98};
    points[elbow]={x:shoulder.x-.09+offset,y:shoulder.y+.12,visibility:.98};
    points[wrist]={x:shoulder.x-.17+offset,y:shoulder.y+.06,visibility:.98};
  }
  points[0]=nose; points[31]={x:ankle.x-.05,y:ankle.y+.025,visibility:.98};points[32]={x:ankle.x-.015,y:ankle.y+.025,visibility:.98};
  return points;
}
