import {createState,step,STEP} from './physics.js';
import {createJudge,observe,scorecard,riddenLine} from './judge.js';
import {entrants,prepare,rivalInput} from './rivals.js';
import {lines,lineX,lineHeading} from './course.js';
import {chapters,edit,shotAt} from './director.js';
import {brakeSide} from './corral.js';

export function setupFor(feature){
  if(!feature)return [0,0,0,0];
  if(feature.start)return [...feature.start];
  const d=Math.max(0,feature.d-56);
  const line=lines[feature.route];
  return [lineX(line,d),d,9.5,lineHeading(line,d)];
}

export function begin(start=[0,0,0,0],record=true,board=false) {
  const [x,d,speed,heading]=start;
  const s=createState(x,d,speed,heading,board);
  const judge=createJudge();
  judge.start=judge.d=s.d;
  return {s,judge,start,tape:record?[]:null};
}

// Only input is stored. The replay re-simulates turns, sluff, tracks and the
// complete crash using the same fixed tick, including during slow-motion cuts.
export function ride(run,input){
  const {s,judge,tape}=run;
  if(tape)tape.push(Object.isFrozen(input)?input:{...input});
  step(s,input,STEP);
  observe(judge,s,STEP);
  return s;
}
export function stopInput({s,judge}){
  const input={brake:1};
  // Releasing a held jump after crossing the line would auto-launch
  // the rider during the stop. Open up only below takeoff speed.
  if(judge.finished&&s._jump>0&&s.speed>1.2)input.jump=true;
  if(judge.finished&&judge.finishZone!=='open'&&s.grounded&&!s.crashed&&s.speed>2.5){
    const side=judge.finishSide||brakeSide(s);
    if(side)input.steer=side*.65;
  }
  return input;
}
export function result(run) {
  const j=run.judge;
  return {score:scorecard(j),route:riddenLine(j),section:j.start>0||!!run.rewound,dnf:j.crashed||!j.finished,
    features:[...j.features],airs:j.airs,linked:j.linked,peak:j.peak,time:j.time,
    high:j.high,airTime:j.airTime,stomps:j.stomps,heavy:j.heavy,
    stalls:j.stalls,backseat:j.backseat,slips:j.slips,sluffs:j.sluffs,reason:run.s.reason};
}
export function replay(run){
  const playback=begin(run.start,false,run.s.board);
  const best=run.judge.bestAir;
  const points=chapters(run),duration=run.tape.length*STEP;
  return {playback,tape:run.tape,cursor:0,duration,points,cuts:edit(points,duration),
    start:best?best.t-best.airTime:Infinity,end:best?best.t:Infinity};
}
export function replayStep(r) {
  if(r.cursor>=r.tape.length)return false;
  ride(r.playback,r.tape[r.cursor++]);
  return true;
}
export function replayShot(r){
  return shotAt(r.cuts,r.cursor*STEP);
}
export function replayRate(r){
  const t=r.cursor*STEP;
  return t>=r.start-.17&&t<r.end+.23?.38:1;
}

// Two independent entries each. The field uses real control signals and can
// lose a run just like the player. Simulate in small batches between frames.
export function createField(seed=0,board=false) {
  const riders=entrants(),count=riders.length;
  const cards=riders.map(()=>[]);
  let index=0,current=null;
  function entry(i,attempt,record){
    return {run:begin(undefined,record,board),plan:prepare(seed,i,attempt)};
  }
  function advance({run,plan}){
    const s=ride(run,rivalInput(run.s,plan));
    return run.judge.finished||s.crashed||s.t>145;
  }
  function simulate(ticks=600) {
    while(index<count*2&&ticks-->0){
      current??=entry(index%count,Math.floor(index/count),false);
      if(advance(current)){
        const res=result(current.run);
        riders[index%count].runs.push(res.dnf?0:res.score.total);
        cards[index%count].push(res.score);
        current=null;index++;
      }
    }
    return index===2*count;
  }
  // Only a selected competitor needs a tape. Replay the same decisions
  // from their own seed, then let the camera see the stop or the tumble.
  function watch(number,attempt){
    const i=riders.findIndex(r=>r.number===number);
    if(i<0||(attempt!==0&&attempt!==1))return null;
    const selected=entry(i,attempt,true),{run}=selected;
    const {name,kit,lines}=riders[i];
    run.rider={number,name,kit,line:lines[attempt],attempt};
    while(!advance(selected)){}
    const fall=run.s.crashed;
    const ticks=Math.round((fall?1.75:1.45)/STEP);
    for(let tick=0;tick<ticks;tick++)ride(run,fall?{}:stopInput(run));
    return run;
  }
  function standings(playerRuns){
    simulate(Infinity);
    const scores=playerRuns.map(q=>q.dnf?0:q.score.total);
    const round=scores.length;
    const pack=[{number:17,player:true,runs:scores,cards:playerRuns.map(q=>q.score)},
      ...riders.map((r,i)=>({...r,runs:r.runs.slice(0,round),cards:cards[i].slice(0,round)}))];
    for(const r of pack)r.best=Math.max(0,...r.runs);
    return pack.sort((a,b)=>b.best-a.best||a.number-b.number);
  }
  return {riders,simulate,standings,watch};
}
