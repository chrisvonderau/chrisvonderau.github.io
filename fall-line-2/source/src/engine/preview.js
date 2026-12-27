import {autopilot} from './autopilot.js';
import {begin,ride,stopInput} from './competition.js';
import {STEP} from './physics.js';

export function rememberSpot(places,s){
  if(!s.grounded||s.crashed||s.surface==='rock')return;
  if(!places.length||s.d-places.at(-1)[1]>3)places.push([s.x,s.d,Math.min(12,s.speed),s.heading]);
}

// Make a disposable tape through the same controls as the player. A sketch
// follows the map's test rider exactly, including a missed pin or a fall.
export function previewRun(line,board,focus){
  const run=begin(undefined,true,board);
  const places=[];
  run.demo=true;
  const options={speed:19,seed:1,tricks:line.id!==3};
  let entry=0;
  while(!run.judge.finished&&!run.s.crashed&&run.s.t<136){
    if(focus&&run.s.d<focus.d)entry=Math.max(0,run.s.t-3.8);
    ride(run,autopilot(run.s,line,options));
    rememberSpot(places,run.s);
  }
  const fall=run.s.crashed;
  const coast=fall?1.76:run.judge.finished?1.44:0;
  for(let i=0;i<Math.round(coast/STEP);i++)ride(run,fall?{}:stopInput(run));
  return {run,entry,places};
}

// Read the recorded control values. This makes pause, slow motion and
// scrubbing useful for learning how early to release a grab or a pop.
export function previewInputs(film,lang){
  const {tr,term}=lang,{s}=film.playback;
  const i=Math.max(0,film.cursor-1),u=film.tape[i]||{};
  const speed=Math.round(s.speed*3.6);
  const armed=u.jump&&s.grounded;
  const action=[];
  let axis=u.steer||0,caption=tr('Steer','轉向');
  if(s.crashed)action.push(term('why-'+s.reason));
  else if(film.playback.judge.finished)action.push(tr('Finish','完賽'));
  else if(!s.grounded){
    axis=u.spin||0;caption=tr('Spin','旋轉');
    if(s._popped&&s.airTime<.12)action.push(tr('Pop','起跳'));
    if(u.flip)action.push(lang.trick(u.flip>0?'Backflip':'Front flip'));
    if(u.grab)action.push(term(u.grab));
    if(!action.length)action.push(u.spin?tr('Spin','旋轉'):tr('Open up','展開身體'));
  }else{
    if(armed)action.push(tr('Crouch','蹲下'));
    else if(u.brake>.06)action.push(tr('Brake ','煞車 ')+Math.round(u.brake*100)+'%');
    else if(u.lean>.2)action.push(tr('Tuck','前傾'));
    else if(u.lean<-.1)action.push(tr('Lean back','後傾'));
    else action.push(tr('Glide','滑行'));
  }
  const where=Math.round(50+axis*50);
  return '<div class="input-row"><strong>'+speed+' <small>km/h</small></strong><span>'+caption+
    '</span><i><b style="left:'+where+'%"></b></i></div><div class="input-action">'+action.join(' + ')+'</div>';
}
