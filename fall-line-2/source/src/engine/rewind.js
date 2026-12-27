import {begin,ride} from './competition.js';
import {STEP} from './physics.js';
import {clamp} from './terrain.js';

// Keep the original run intact until the rider commits. A preview always
// starts with an empty mountain, so tracks do not leak in from the future.
export function canRewind(a){
  return a.mode==='free'&&['crash','run'].includes(a.view)&&a.run.tape?.length>1;
}
// Transfer a live playback and the inputs up to this frame. Keep the snow
// and motion filters on the same simulation object, including in mid-air.
export function takeControl(run,{playback,cursor}){
  playback.tape=run.tape.slice(0,cursor);
  if(run.demo)playback.demo=true;
  playback.rewound=true;
  return playback;
}
export function rewind(run,world){
  const {tape}=run;
  const terminal=run.judge.finished||run.s.crashed;
  const last=terminal?Math.max(0,Math.round(run.judge.time/STEP)-1):tape.length;
  let cursor,playback;
  function seek(seconds){
    if(!Number.isFinite(seconds))return;
    advance(clamp(Math.round(seconds/STEP),0,last));
  }
  function advance(target){
    if(!playback||target<cursor){
      world.reset();
      cursor=0;
      playback=begin(run.start,false,run.s.board);
    }
    while(cursor<target){
      ride(playback,tape[cursor++]);
      world.tick(playback.s);
    }
  }
  function resume(){
    return takeControl(run,{playback,cursor});
  }
  seek(last*STEP-4);
  return {seek,resume,cancel:()=>advance(tape.length),end:last*STEP,get playback(){return playback;}};
}
