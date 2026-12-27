// Marks are metres on the face, independent of screen size and zoom.
// A named feature is always pinned at its ground coordinates. Custom lines
// share interpolation with the three suggestions, never their judge IDs.
import {features,lineThrough} from './course.js';
import {height,sample,HALF_WIDTH} from './terrain.js';
import {begin,ride} from './competition.js';
import {autopilot} from './autopilot.js';
import {finishZone,BASE_ELEVATION} from './judge.js';

export const maxPins=12;
const gap=20;
export function inArea(x,d){
  return Math.abs(x)<=HALF_WIDTH-12&&d>=gap&&d<=1040&&
    (finishZone(x,d)!=='open'||height(x,d)>BASE_ELEVATION);
}
export function addPin(pins,x,d){
  if(!Number.isFinite(x)||!Number.isFinite(d))return pins;
  x=Math.round(x)||0;d=Math.round(d);
  if(!inArea(x,d))return pins;
  // Moving a traverse by tapping the same contour takes one gesture.
  const next=pins.filter(p=>Math.abs(d-p[1])>=gap);
  if(next.length>=maxPins)return pins;
  return [...next,[x,d]].sort((a,b)=>a[1]-b[1]);
}
export function cleanPins(value){
  let pins=[];
  if(Array.isArray(value))for(const p of value.slice(0,maxPins))
    if(Array.isArray(p))pins=addPin(pins,p[0],p[1]);
  return pins;
}
export function drawnLine(pins){
  const marks=pins.map(([x,d],index)=>{
    const known=features.find(f=>f.x===x&&f.d===d);
    const spot=sample(x,d);
    const angle=Math.round(Math.atan(Math.hypot(spot.dx,spot.dd))*180/Math.PI);
    const f=known||{name:'Pin '+(index+1),zh:'標記 '+(index+1),kind:spot.surface,width:34,x,d};
    return {...f,index,angle};
  });
  return lineThrough(3,'My line','我的路線','#ffd763',marks);
}

// Intersect the eye ray with the visible side of the terrain. Follow it
// uphill from the bottom of the photograph, avoiding clicks through ribs.
export function snowHit(origin,dir){
  if(!(dir.z>0))return;
  const p=d=>origin.x+dir.x*(-d-origin.z)/dir.z;
  const gap=d=>origin.y+dir.y*(-d-origin.z)/dir.z-height(p(d),d);
  if(gap(1240)<0)return;
  for(let d=1239;d>=0;d--){
    if(gap(d)>0)continue;
    let lo=d,hi=d+1;
    for(let i=0;i<8;i++){
      const m=(lo+hi)*.5;
      if(gap(m)>0)hi=m;else lo=m;
    }
    const x=p(hi);
    if(inArea(x,hi))return {x:Math.round(x)||0,d:Math.round(hi)};
    return;
  }
}

// Check a sketch with one steady descent using exactly the player's inputs.
// A miss on this attempt is a warning. Slower or wider turns may still work.
export function startSurvey(line,board){
  const run=begin(undefined,false,board);
  const s=run.s,options={speed:19,seed:1,tricks:false};
  const near=new Set();
  const trail=[[0,0]];
  let done=false;
  function advance(ticks=600){
    while(!done&&ticks-->0){
      ride(run,autopilot(s,line,options));
      if(s.d>=trail.at(-1)[1]+3)trail.push([s.x,s.d]);
      for(const f of line.features){
        if(!f.id&&Math.abs(s.d-f.d)<5&&Math.hypot(s.x-f.x,s.d-f.d)<f.width*.5)near.add(f.index);
      }
      done=run.judge.finished||s.crashed||s.t>=136;
    }
    if(!done)return;
    const hits=line.features.map(f=>f.id?run.judge.features.includes(f.id):near.has(f.index));
    const ok=run.judge.finished;
    return {hits,ok,reason:s.reason,x:s.x,d:s.d,trail,time:s.t};
  }
  return {advance,line,board};
}
