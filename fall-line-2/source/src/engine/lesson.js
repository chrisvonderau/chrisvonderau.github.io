import {clamp} from './terrain.js';

// The teaching sequence waits for the input and the resulting motion. A
// restart preserves completed exercises but never awards an unseen landing.
export function lessonPlan() {
  return {stage:0,timer:0,progress:0,peak:0,resets:0};
}
export function coach(l,s,dt) {
  const stage=l.stage;
  l.timer+=dt;
  if(s.crashed||Math.abs(s.x-222)>34||s.d>150){
    l.stage=Math.min(stage,3);
    l.progress=l.timer=l.peak=0;
    l.resets++;
    return 'again';
  }
  if(stage<2){
    const sign=stage?1:-1;
    if(s.grounded&&sign*s.edge>.24&&s.speed>2.5)l.progress+=dt*2.25;
    else l.progress-=.55*dt;
    l.progress=clamp(l.progress);
    if(l.progress===1&&s.heading*sign>.22)l.stage++;
  }else if(stage===2){
    l.peak=Math.max(s.speed,l.peak);
    l.progress=clamp((l.peak-s.speed)/Math.max(2,l.peak-7));
    if(s.brake>.2&&l.progress===1)l.stage++;
  }else if(stage===3){
    l.progress=clamp(s._jump/.44);
    if(l.progress===1&&s.grounded&&s.speed>2.1&&s.brake<.25)l.stage++;
  }else if(stage===4){
    l.progress=1;
    if(!s.grounded&&s._popped)l.stage++;
    else if(!s._jump||s.speed<1.6)l.stage=3;
  }else if(stage===5){
    if(s.grounded){
      l.stage=s.lastLanding?.grade==='stomped'?6:3;
      if(l.stage===3)l.resets++;
    }
  }else if(l.timer>1.35)return 'done';
  if(stage===l.stage)return '';
  l.progress=l.timer=0;
  l.peak=s.speed;
  return l.stage>stage?'step':'';
}
