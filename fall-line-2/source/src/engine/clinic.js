// Every drill uses a short section of the real face. The coach handles
// the same steering, speed and pop inputs as a normal skier on the way in.
// In flight the student has the same controls and landing rules as in a run.
import {features,lines} from './course.js';
import {autopilot,predictLanding} from './autopilot.js';
import {setupFor} from './competition.js';
import {clamp} from './terrain.js';

export const drills=[
  {feature:'0-2',grab:'safety'},
  {feature:'0-5',spin:360},
  {feature:'2-4',flip:360},
  {feature:'2-4',flip:-360,grab:'tail'},
  {feature:'2-5',spin:1080}
];
export function startDrill(index=0,rate=.5){
  index=clamp(index|0,0,drills.length-1);
  const target=drills[index];
  const f=features.find(f=>f.id===target.feature);
  return {index,target,f,start:setupFor(f),rate,outcome:null,since:0,time:0,releaseCue:false};
}
export function drillInput(drill,s,input={},demo=false){
  if(drill.outcome)return {brake:.44};
  if(s.grounded){
    const entry=autopilot(s,lines[drill.f.route],{tricks:false});
    // A long, early pop at High Court is needed to finish three rotations.
    if(drill.target.spin===1080)entry.jump=s.d>drill.f.d-26&&s.d<drill.f.d-12;
    return entry;
  }
  if(!demo)return {spin:input.spin,flip:input.flip,lean:input.lean,grab:input.grab};
  const {spin,flip,grab}=drill.target;
  const open=predictLanding(s)?.time||0;
  return {spin:spin&&s.airTime<spin/464?1:0,
    flip:flip&&s.airTime<1?Math.sign(flip):0,
    grab:open>.35?grab:''};
}
export function drillCheck(drill,s,dt){
  if(drill.outcome){
    drill.since+=dt;
    return drill.since> (s.crashed?1.46:.87)?'show':'';
  }
  if(!s.grounded&&!s.crashed){
    drill.time=predictLanding(s).time;
    // Opening up slows the rotation. Never ask a rider who just followed
    // the release cue to start holding the button again on the same jump.
    const openHands=drill.target.grab&&drill.time<.32&&s.airTime>.2;
    drill.releaseCue ||= !!openHands||drillProgress(drill,s)>=.98;
  }
  const landing=s.events.find(e=>e.type==='land'&&e.airTime>.5);
  if(!landing&&!s.crashed&&s.t<9.5)return '';
  const {spin,flip,grab}=drill.target;
  let feedback='ok';
  if(s.crashed)feedback=s.reason;
  else if(!landing)feedback='retry';
  else if(landing.grade==='back-seat')feedback='stance';
  else if(flip&&landing.flip!==flip)feedback=landing.flip===-flip?'reverse':'flip';
  else if(spin&&Math.abs(landing.spin)!==spin)feedback=Math.abs(landing.spin)>spin?'less':'more';
  else if(grab&&!landing.grabs.includes(grab))feedback='reach';
  drill.outcome={feedback,landing:landing||null,success:feedback==='ok'};
  return feedback==='ok'?'pass':'miss';
}

export function drillGoal(d,{tr,term}){
  return [d.spin?String(d.spin)+'°':d.flip?d.flip>0?tr('Backflip','後空翻'):tr('Front flip','前空翻'):'',
    d.grab?term(d.grab):''].filter(Boolean).join(' + ');
}
export function debrief(drill,{tr,term}){
  const {feedback:f,landing}=drill.outcome;
  if(f==='ok')return tr('You held the move and lined up the landing.','動作完成，落地時雪板已對準坡向。');
  if(drill.target.spin===1080&&landing&&['more','off-axis','stance'].includes(f)){
    // The landing label rounds to a half turn. A late start can still
    // show 1080 while leaving the rider 40 degrees short of facing down.
    const turned=Math.abs(landing.spin+landing.spinError*180/Math.PI);
    if(turned<drill.target.spin-30)return tr(
      'For three turns, hold spin at full strength before takeoff. Release when the bar fills.',
      '要轉滿三圈，起跳前就按住轉體鍵或將搖桿推到底，進度條滿時再放開。');
  }
  if(f==='more')return tr('Hold the spin longer. Each half turn takes about 0.4 seconds.','延長旋轉時間。每半圈約需 0.4 秒。');
  if(f==='less')return tr('Release the spin earlier. Let your feet settle before touchdown.','提早放開旋轉，讓雪板在落地前回正。');
  if(f==='flip')return tr('Keep rotating for one full second of air. Release as your feet come back under you.','騰空後持續翻轉一秒，雙腳回到身體下方時放開。');
  if(f==='reverse')return tr('Flip in the other direction.','往反方向翻轉。');
  if(f==='reach')return tr('Hold the grab in the air for at least 0.2 seconds.','騰空後保持抓板動作至少 0.2 秒。');
  if(f==='stance')return tr('Let go of all controls earlier to land centred.','提早放開按鍵，使重心回到中央。');
  if(f==='retry')return tr('Try the approach again.','請再試一次。');
  return term('hint-'+f);
}

// The meter predicts the instant to lift a finger. Reserve the angle
// covered during a 215 ms reaction, in real time even at half speed.
// As in turnInAir, the rider also carries 85 ms of angular momentum.
export function drillProgress(drill,s){
  if(drill.releaseCue)return 1;
  const {spin,flip}=drill.target;
  if(!spin&&!flip)return clamp(s.grabTime/.4);
  // A spin counts in either direction. A flip must match the drill.
  const sign=Math.sign(spin?s.spin:flip);
  const angle=sign*(spin?s.spin:s.flip);
  const speed=sign*(spin?s.spinRate:s.flipRate);
  const target=Math.abs(spin||flip)*Math.PI/180;
  const release=target-speed*.215*drill.rate;
  return clamp((angle+speed*.085)/release);
}
