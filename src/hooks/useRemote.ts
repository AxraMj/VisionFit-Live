import { useEffect } from 'react';

// TV focus may reveal a row inside its panel, but must never move the TV shell.
export function focusForRemote(element:HTMLElement|null|undefined,reveal=false){
  if(!element)return;
  if(!document.documentElement.classList.contains('native-tv')){
    element.focus();if(reveal)element.scrollIntoView({block:'nearest',inline:'nearest'});return;
  }
  element.focus({preventScroll:true});
  const panel=element.closest<HTMLElement>('.history-list,.summary-layout,.settings-layout,.session-panel,[role="dialog"]');
  if(!panel)return;
  const box=element.getBoundingClientRect(),frame=panel.getBoundingClientRect(),inset=8;
  const top=Math.max(0,frame.top)+inset,bottom=Math.min(innerHeight,frame.bottom)-inset;
  const left=Math.max(0,frame.left)+inset,right=Math.min(innerWidth,frame.right)-inset;
  const dy=box.top<top?box.top-top:box.bottom>bottom?box.bottom-bottom:0;
  const dx=box.left<left?box.left-left:box.right>right?box.right-right:0;
  if(dy||dx)panel.scrollBy({top:dy,left:dx,behavior:'auto'});
}

export function useRemote(back:()=>void){
  useEffect(()=>{
    const handler=(e:KeyboardEvent)=>{
      const current=document.activeElement as HTMLElement|null;
      if(e.key==='Escape'||e.key==='BrowserBack'){e.preventDefault();back();return;}
      if(current?.matches('input,textarea,select'))return;
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const elements=Array.from((document.querySelector('[role=dialog]')??document).querySelectorAll<HTMLElement>('button:not(:disabled),a[href],[tabindex="0"]')).filter(el=>el.getBoundingClientRect().width>0&&el.getAttribute('aria-hidden')!=='true');
      if(!current||!elements.includes(current)){focusForRemote(elements.find(el=>el.dataset.primary==='true'));return;}
      const r=current.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;
      const horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight';const sign=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
      const best=elements.filter(el=>el!==current).map(el=>{const b=el.getBoundingClientRect();const dx=b.x+b.width/2-cx,dy=b.y+b.height/2-cy;const major=(horizontal?dx:dy)*sign,minor=Math.abs(horizontal?dy:dx);return {el,major,score:major+minor*2.5};}).filter(v=>v.major>8).sort((a,b)=>a.score-b.score)[0];
      focusForRemote(best?.el,true);
    };
    document.addEventListener('keydown',handler);window.addEventListener('visionfit:back',back);return()=>{document.removeEventListener('keydown',handler);window.removeEventListener('visionfit:back',back);};
  },[back]);
}
