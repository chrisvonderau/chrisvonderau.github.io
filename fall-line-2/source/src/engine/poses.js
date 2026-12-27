// Repeatable stills of real inputs. Seek to a takeoff by feature rather
// than hard-coding the travel time from the gate each time a slope changes.
import {features,lines} from './course.js';
import {autopilot,predictLanding} from './autopilot.js';
import {setupFor} from './competition.js';
import {leePocket} from './pocket.js';
import {STEP,GRABS} from './physics.js';
import {clamp} from './terrain.js';

export function pose(name,t,opts,a,reset,apply){
  const run=(seconds,input)=>{
    const n=clamp(Math.round(seconds/STEP),0,120*18);
    for(let i=0;i<n;i++)apply(input,true);
  };
  if(name==='air'||name==='crash'){
    const f=features.find(f=>f.id===opts.feature&&f.drop)||lines[2].features[5];
    a.focus=f;a.line=lines[f.route];a.mode='free';
    reset(setupFor(f));
    const s=a.run.s;
    while(s.t<11&&!s.crashed){
      apply(autopilot(s,a.line,{speed:+opts.pace||19,tricks:false}),true);
      if(!s.grounded&&s.d>=f.d-9&&predictLanding(s).time>.25)break;
    }
    if(name==='crash'){
      // Hanging onto a grab past touchdown reliably catches an edge. This
      // way the crash, sound cues and lost ski can also be replayed.
      while(!s.crashed&&s.t<16)apply({grab:'tail'},true);
      run(t||1.44,{});
    }else{
      const spin=+opts.spin||0,flip=+opts.flip||0;
      const grab=GRABS.includes(opts.grab)?opts.grab:'mute';
      const left=predictLanding(s)?.time||1;
      const n=Math.round(clamp(t||left*.43,0,left+1)/STEP);
      for(let i=0;i<n;i++){
        const time=i*STEP;
        apply({
          spin:time<Math.abs(spin)/464?Math.sign(spin):0,
          flip:time<Math.abs(flip)/358?Math.sign(flip):0,
          grab:time<left-.25?grab:''
        },true);
      }
    }
  }else if(name==='slab'){
    a.mode='free';a.line=lines[1];a.focus=leePocket;
    reset(setupFor(leePocket));
    const s=a.run.s;
    const n=clamp(Math.round((t||5.1)/STEP),0,120*18);
    for(let i=0;i<n;i++)apply({brake:+(s.d>=684&&!s.slab.released)},true);
  }else if(name==='sluff'||name==='carve'){
    a.mode='free';a.line=lines[0];a.focus=null;
    if(name==='sluff'){
      reset([-19.858,320,21,.18729]);
      run(1.2,{steer:-.24});
      run(t||2.3,{brake:1});
    }else{
      reset([-22,298,23,0]);
      run(t||.78,{steer:.74});
    }
  }else return false;
  return true;
}
