// The match: turns, rules, rivals, replays. Shot flow follows Byrnes Pool Hall.
import './engine/config.js';import './engine/physics.js';import './engine/rules.js';import './engine/ai.js';
import {judge} from './tricks.js';
const BPH=window.BPH,{T,Physics:P,Rules,AI}=BPH,R=T.R,TAU=Math.PI*2,FR=1/60,pick=a=>a[Math.random()*a.length|0];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const PERKS={house:{note:'Plays it straight.'},tug:{brk:1.07,note:'Hits the break harder.'},loretta:{spin:1.14,note:'Bites with more spin.'},deacon:{drift:.55,note:'Heavy balls stray less.'},cobb:{pow:1.06,note:'More push behind every shot.'},inez:{pow:1.03,spin:1.08,note:'A little more of everything.'},voss:{brk:1.05,spin:1.14,drift:.4,note:'The one he stole games with.'}};
export function createMatch({ui,audio,rumble,event}){
 const G=BPH.G={mode:'title',balls:P.createBalls(),aim:{angle:0,power:.5,spinX:0,spinY:0,stroke:0},line:null,preview:null,readout:null,strikeAnim:0,place:{active:false,kitchen:false,x:0,y:0,valid:true},
  callPocket:{needed:false,pocket:-1,manual:false},view:'3d',players:[{name:'Rae',isCPU:false,level:0},{name:'Tug',isCPU:true,level:0}],partner:[0,0],activePlayer:0,state:null,guide:'off',level:0,hall:0,slowmo:1,replaying:false,cue:'house',settings:{},score:[0,0],cfg:null,advice:'',shotNo:0};
 let shot=null,rec=null,lastRec=null,lastGreat=false,cpu=null,replay=null,cache=null,endT=0,prevMode=null,wait=null,acc=0,overData=null;
 const cue=()=>G.balls[0],me=()=>G.players[G.activePlayer],human=()=>!me().isCPU,ev=(n,d)=>event&&event(n,d);
 const isBreak=()=>!!(G.state&&(G.state.isBreak||G.state.breakShot)&&G.cfg.mode!=='trick');
 const targets=()=>G.state?Rules.legalTargets(G.state,G.activePlayer,G.balls):[];
 const speed=b=>Math.hypot(b.vx,b.vy);
 function member(i){const t=G.cfg.teams[i],m=t[G.partner[i]%t.length];Object.assign(G.players[i],{name:m.name,who:m.who,isCPU:!!m.cpu,level:m.level||0,pad:m.pad,members:t.map(q=>q.who),names:t.map(q=>q.name)})}
 function start(cfg){
  G.cfg=cfg;G.level=cfg.level;G.hall=cfg.hall;G.score=[0,0];G.partner=[0,0];G.players=[{group:null},{group:null}];member(0);member(1);
  G.guide=cfg.level===0||cfg.mode==='practice'&&cfg.guide!==false?'full':'off';P.K.drift=cfg.crooked?.055:0;G.crooked=!!cfg.crooked;
  G.trick=null;G.streak=[0,0];G.best=[0,0];G.made=[0,0];G.shots=[0,0];replay=null;cpu=null;shot=null;lastRec=null;wait=null;G.replaying=false;G.slowmo=1;
  if(cfg.mode==='trick')return trick();rack(cfg.breaker??0)}
 function rack(breaker){
  G.balls=P.createBalls();P.rack(G.balls,Math.random);G.state=Rules.newGame({breaker,call8:true,openAfterBreak:true,foulPlacement:'anywhere'});G.players.forEach(p=>p.group=null);
  G.fouls=[0,0];G.push=false;G.pushDone=false;G.canPush=false;G.breaker=breaker;
  if(G.cfg.nine){G.state.nine=true;G.state.call8=false;const ids=[2,3,4,5,6,7,8];for(let k=6;k>0;k--){const j=Math.random()*(k+1)|0;[ids[k],ids[j]]=[ids[j],ids[k]]}
   const sp=R*2+.0002;[1,2,3,2,1].forEach((n,r)=>{for(let x=0;x<n;x++)P.resetBall(G.balls[r===0?1:r===2&&x===1?9:ids.pop()],T.footX+r*sp*.866026,(x-(n-1)/2)*sp)});
   for(let i=10;i<16;i++)Object.assign(G.balls[i],{onTable:false,sink:1,pocketed:true,pocketId:-1})}
  G.activePlayer=breaker;G.aim.angle=0;G.aim.power=.85;lastRec=null;G.canReplay=false;G.shotNo=0;resetCue(T.headX-.12,0);audio?.play?.('rack');ev('rack',{breaker});begin(true,true)}
 function trick(){
  const t=G.cfg.trick;G.trick=t;G.balls=P.createBalls();for(const b of G.balls)Object.assign(b,{onTable:false,sink:1,pocketed:true,pocketId:-1});
  for(const k in t.put){const b=G.balls[k];P.resetBall(b,...t.put[k]);b.sink=0}
  G.state=Rules.newGame({breaker:0});Object.assign(G.state,{isBreak:false,breakShot:false,open:true});G.activePlayer=0;P.K.drift=t.drift||0;G.crooked=!!t.drift;lastRec=null;begin(false,false);
  const f=G.balls[t.all[0]],c=cue();G.aim.angle=Math.atan2(f.y-c.y,f.x-c.x);G.aim.power=.5}
 const perk=()=>human()&&(G.cfg.mode==='story'||G.cfg.mode==='quick')&&PERKS[G.cue]||{},speedOf=p=>P.powerToSpeed(p)*(perk().pow||1)*(isBreak()&&perk().brk||1),powerOf=v=>P.speedToPower(v/(perk().pow||1));
 function resetCue(x,y){P.resetBall(cue(),x,y)}
 function findPlace(x,y,k){if(P.placeValid(G.balls,x,y,k))return{x,y};for(let r=.02;r<1.2;r+=.02)for(let a=0;a<TAU;a+=.3){const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;if(P.placeValid(G.balls,u,v,k))return{x:u,y:v}}return{x:T.headX-.1,y:0}}
 const placeOk=(x,y)=>{const c=cue(),k=c.onTable;c.onTable=false;const ok=P.placeValid(G.balls,x,y,G.place.kitchen);c.onTable=k;return ok};
 function pointAt(){const c=cue();let bd=9,b=null;for(const i of targets()){const o=G.balls[i];if(!o.onTable)continue;const d=Math.hypot(o.x-c.x,o.y-c.y);if(d<bd){bd=d;b=o}}if(b)G.aim.angle=Math.atan2(b.y-c.y,b.x-c.x)}
 function begin(hand,kitchen){
  cache=null;G.advice='';G.readout=null;G.preview=null;G.line=null;G.canReplay=!!lastRec;G.replayGreat=lastGreat;lastGreat=false;G.cpuAim=null;G.aim.stroke=0;G.aim.spinX=G.aim.spinY=0;
  if(G.cfg.mode!=='trick'&&G.cfg.mode!=='practice')member(G.activePlayer);
  const need=!G.state.nine&&G.cfg.mode!=='practice'&&G.cfg.mode!=='trick'&&Rules.needsCall8(G.state,G.activePlayer,G.balls);G.callPocket={needed:need,pocket:-1,manual:false};
  const c=cue();if(hand){const s=c.onTable?{x:c.x,y:c.y}:findPlace(T.headX-(kitchen?.12:0),0,kitchen);if(!c.onTable)resetCue(s.x,s.y);G.place={active:true,kitchen:!!kitchen,x:c.x,y:c.y,valid:true}}else G.place.active=false;
  G.canPush=G.state.nine&&G.state.shots===1&&!hand&&G.cfg.mode!=='practice'&&!G.pushDone;G.push=false;
  ev('turn',{player:G.activePlayer,hand});
  if(!human()){G.mode='cpu';cpu={t:0,phase:'think',a0:G.aim.angle};return}
  G.mode=hand?'place':'aim';if(!hand&&!isBreak())pointAt();else if(kitchen)G.aim.angle=0;if(!isBreak())G.aim.power=.45}
 function commitPlace(){if(G.mode!=='place')return;if(!placeOk(G.place.x,G.place.y)){audio?.play?.('back');ui.toast('That spot is taken.','bad');return}
  resetCue(G.place.x,G.place.y);G.place.active=false;G.mode='aim';audio?.play?.('ok');if(!isBreak())pointAt()}
 function readAngle(){ // Easy only: nudge a near miss toward a clear pocket, as in Byrnes
  const a=G.aim.angle;if(G.guide!=='full'||G.level!==0||G.cfg.mode==='trick'||isBreak()||G.advice)return a;
  const c=cue();let best=.038,out=a;for(const o of AI._candidates(G.balls,c.x,c.y,targets())){const d=wrap(o.angle-a);
   if(!G.state.nine&&G.callPocket.manual&&o.id===8&&G.callPocket.pocket!==o.p)continue;if(Math.abs(d)<best){best=Math.abs(d);out=a+d*(best<.015?1:((.038-best)/.023)**2)}}return out}
 function forecast(){
  const a=G.aim,c=cue();if(G.advice&&Math.abs(a.angle-G.suggest)>.015)G.advice='';
  const ang=G.line=readAngle();if(G.callPocket.needed&&!G.callPocket.manual)autoCall(ang);
  if(G.guide!=='full'){G.preview=null;G.readout=null;return}
  G.preview=P.aimPreview(G.balls,ang);
  const key=[ang,a.power,a.spinX,a.spinY,c.x,c.y].join('|');if(cache?.key===key)return;const now=performance.now();if(cache&&now-cache.t<108){G.readout=null;return}
  cache={key,t:now};const m=Math.max(1,Math.hypot(a.spinX,a.spinY)),r=P.simulate(G.balls,ang,speedOf(a.power),a.spinX/m*(perk().spin||1),a.spinY/m*(perk().spin||1),15);
  G.readout={x:r.balls[0].x,y:r.balls[0].y,scratch:r.cuePocketed,first:r.firstHit}}
 function autoCall(ang){const p=P.aimPreview(G.balls,ang);if(p.hitId===8&&p.objDir){const b=G.balls[8];let bd=.5,bi=-1;for(const k of T.pockets){const d=Math.abs(wrap(Math.atan2(k.y-b.y,k.x-b.x)-Math.atan2(p.objDir.y,p.objDir.x)));if(d<bd){bd=d;bi=k.id}}if(bi>=0)G.callPocket.pocket=bi}
  if(G.callPocket.pocket<0){const b=G.balls[8];G.callPocket.pocket=T.pockets.reduce((m,k)=>Math.hypot(k.x-b.x,k.y-b.y)<Math.hypot(m.x-b.x,m.y-b.y)?k:m).id}}
 function coach(){
  if(G.mode!=='aim'||G.level!==0&&G.cfg.mode!=='practice')return;const c=cue(),a=G.aim;let plan,txt='';
  if(G.cfg.mode==='trick')return ui.toast('No help on a side bet.','info');
  if(isBreak()){plan={angle:Math.atan2(-c.y,T.footX-c.x),power:.9,spinY:-.15};txt='Hit the front ball square and hard'}
  else{outer:for(const q of AI._candidates(G.balls,c.x,c.y,targets()).slice(0,5))for(const sy of [0,-.42,.38]){const v=AI.speedFor(q,sy<0?1.32:1.14),r=P.simulate(G.balls,q.angle,v,0,sy*(perk().spin||1),12);
    if(r.cuePocketed||r.firstHit!==q.id||r.pocketOf[q.id]!==q.p||!G.state.nine&&q.id!==8&&r.pocketed.includes(8))continue;plan={angle:q.angle,power:Math.min(1,powerOf(v)),spinY:sy};
    txt='The '+q.id+' in the '+['far left','left side','far right','near left','right side','near right'][q.p]+' pocket'.replace('  ',' ');txt=(q.cut>.8?'Thin cut. ':q.cut<.2?'Nearly straight. ':'')+'Play the '+q.id;if(q.id===8&&G.callPocket.needed)G.callPocket={needed:true,manual:true,pocket:q.p};break outer}
   if(!plan){plan=AI.chooseShot(G.balls,{...G.state,ballInHand:false},G.activePlayer,3);txt='Nothing easy here. Play it safe'}}
  a.angle=G.suggest=plan.angle;a.power=plan.power;a.spinX=plan.spinX||0;a.spinY=plan.spinY||0;G.coachPower=a.power;G.advice=txt;cache=null;ui.toast(txt+'.','coach');ev('coach')}
 function shoot(power,sx,sy){
  if(G.mode!=='aim'&&G.mode!=='cpu-shoot'||G.place.active)return;power=Math.max(.02,Math.min(1,power??G.aim.power));sx=sx??G.aim.spinX;sy=sy??G.aim.spinY;const m=Math.hypot(sx,sy);if(m>1){sx/=m;sy/=m}
  G.aim.power=power;const angle=G.cpuAim?G.cpuAim.angle:readAngle();G.line=angle;
  shot={isBreak:isBreak(),shooter:G.activePlayer,firstHit:-1,pocketed:[],pocketOf:{},cuePocketed:false,railAfterContact:false,calledPocket:G.callPocket.needed?G.callPocket.pocket:-1,cushionsBefore:{},bankRails:{},started:G.balls.map(b=>!!b.onTable),human:human(),power,t:0,path:0};
  rec={frames:[],events:[],acc:0,angle,power};frame(true);P.K.drift=(G.trick?G.trick.drift||0:G.cfg.crooked?.055:0)*(perk().drift??1);const ks=perk().spin||1;P.strike(G.balls,angle,speedOf(power),sx*ks,sy*ks);
  audio?.cueStrike?.(power,Math.hypot(sx,sy));if(shot.human)rumble(.08+.92*power**1.3,.25+.6*power,Math.round(35+230*power*power),me().pad);
  G.strikeAnim=1;G.aim.stroke=0;G.canReplay=false;G.mode='rolling';endT=0;acc=0;G.shotNo++;ev('shot',{power,isBreak:shot.isBreak})}
 function frame(force){if(!rec)return;if(!force&&rec.acc<FR)return;const a=new Float32Array(144);G.balls.forEach((b,i)=>a.set([b.x,b.y,b.q[0],b.q[1],b.q[2],b.q[3],b.onTable?1:0,b.sink||0,b.pocketed?1:0],i*9));rec.frames.push(a);rec.acc=0}
 const apply=a=>G.balls.forEach((b,i)=>{const o=i*9;b.x=a[o];b.y=a[o+1];b.q=[a[o+2],a[o+3],a[o+4],a[o+5]];b.onTable=a[o+6]>.5;b.sink=a[o+7];b.pocketed=a[o+8]>.5;b.vx=b.vy=0});
 function sfx(e){const b=G.balls[e.a],x=b?b.x:0,y=b?b.y:0;if(e.t==='ball')audio?.ballHit?.(e.v,x,y);else if(e.t==='cushion')audio?.cushion?.(e.v,x,y);else if(e.t==='pocket')audio?.pocket?.(e.v,T.pockets[e.p]?.type,x,y)}
 let hit=0;
 function events(L){for(const e of L){rec?.events.push({f:rec.frames.length,e});sfx(e);const s=shot;if(!s)continue;
  if(e.t==='ball'){if(s.firstHit<0&&(e.a===0||e.b===0))s.firstHit=e.a===0?e.b:e.a;else if(s.firstHit>=0&&e.a&&e.b)s.kiss=true;if(s.human&&e.v>1.2&&performance.now()-hit>70){hit=performance.now();const m=Math.min(1,e.v/7);rumble(.15*m,.3*m,30,me().pad)}}
  else if(e.t==='cushion'){if(s.firstHit>=0)s.railAfterContact=true;s.cushionsBefore[e.a]=(s.cushionsBefore[e.a]||0)+1;if(!e.jaw&&s.firstHit>=0&&e.a)s.bankRails[e.a]=true}
  else if(e.t==='pocket'){if(e.a===0)s.cuePocketed=true;else{s.pocketed.push(e.a);s.pocketOf[e.a]=e.p;if(s.firstHit>=0)s.railAfterContact=true;s.bank=s.bank||!!s.bankRails[e.a]&&s.firstHit===e.a&&!s.kiss;s.combo=s.combo||s.firstHit!==e.a&&s.firstHit>0;if(s.human)rumble(.12,.22,55,me().pad)}ev('pocket',{ball:e.a,pocket:e.p,human:s.human})}}}
 function spot(id){const b=G.balls[id];b.onTable=false;for(let i=0;i<180;i++){const x=T.footX+(i<=42?i:42-i)*.014;if(P.placeValid(G.balls,x,0,false)){P.resetBall(b,x,0);return}}const q=findPlace(T.footX,0,false);P.resetBall(b,q.x,q.y)}
 function endShot(){
  const s=shot;shot=null;if(!s)return;G.balls.forEach((b,i)=>{if(!s.started[i]||b.onTable||!b.pocketed)return;if(!i)s.cuePocketed=true;else if(!s.pocketed.includes(i)){s.pocketed.push(i);s.pocketOf[i]=b.pocketId}});
  lastRec=rec;rec=null;const p=s.shooter,o=1-p;G.shots[p]++;
  if(G.cfg.mode==='trick'){const r=judge(G.trick,s);G.mode='over';lastGreat=r.ok;G.canReplay=true;ev('trick',r);return}
  if(G.cfg.mode==='practice'){Object.assign(G.state,{isBreak:false,breakShot:false,open:true});if(G.state.nine)s.pocketed.forEach(i=>G.state.down[i]=true);else G.state.down={};
   if(G.balls.slice(1).every(b=>!b.onTable)){ui.toast('Table cleared. Racking again.','good');return rack(0)}if(s.pocketed.length)ui.toast(pick(['Nice.','Clean.','Pure.']),'good');return begin(s.cuePocketed,false)}
  // nine-ball push-out: any contact is fine, a scratch is not
  let r;if(G.push&&!s.cuePocketed){const nine=s.pocketed.includes(9);s.pocketed.forEach(i=>{if(i!==9)G.state.down[i]=true});if(nine)spot(9);G.state.shots++;G.push=false;G.pushDone=true;ev('push',{by:p});return pushChoice(o,p)}
  r=Rules.evaluate(G.state,s);if(r.spotNine)spot(9);G.push=false;if(G.state.shots>1)G.pushDone=true;
  if(G.state.nine&&!r.gameOver){if(r.foul){G.fouls[p]++;if(G.level>0&&G.fouls[p]===2)ui.toast(me().name+': two fouls in a row. One more loses the rack.','bad');if(G.level>0&&G.fouls[p]>=3){r.gameOver=true;r.winner=o;r.winText='Three fouls in a row.';G.state.over=true}}else G.fouls[p]=0}
  const great=!s.isBreak&&!r.foul&&(s.pocketed.length>1||s.bank||s.combo)&&s.pocketed.length>0;
  if(r.groupSet){G.players[r.groupSet.player].group=r.groupSet.group;G.players[1-r.groupSet.player].group=r.groupSet.group==='solids'?'stripes':'solids';ui.toast(G.players[r.groupSet.player].name+' has '+r.groupSet.group+'.','info')}
  const good=!r.foul&&s.pocketed.length&&(r.keepTurn||r.gameOver&&r.winner===p);if(good){G.streak[p]+=s.pocketed.length;G.made[p]+=s.pocketed.length;G.best[p]=Math.max(G.best[p],G.streak[p])}else G.streak[p]=0;
  ev('result',{r,s,great,shooter:p,streak:G.streak[p],human:s.human});
  if(r.gameOver)return over(r,s);
  if(r.foul)ui.toast(r.foulText,'bad');else if(s.pocketed.length&&r.keepTurn)ui.toast(s.isBreak?s.pocketed.length+' down on the break.':s.bank?'Bank shot!':s.combo?'Combination!':s.pocketed.length>1?s.pocketed.length+' in one!':G.streak[p]>2?G.streak[p]+' in a row.':pick(['Clean.','In.','Good shot.']),'good');
  if(G.cfg.teams[p].length>1)G.partner[p]=(G.partner[p]+1)%G.cfg.teams[p].length;
  const nx=r.keepTurn?p:o;G.state.turn=nx;G.activePlayer=nx;lastGreat=great;later(s.isBreak?.9:.55,()=>begin(!!r.ballInHand,!!r.kitchen))}
 function pushChoice(o,p){ // o may take the table or hand it back
  const go=take=>{const n=take?o:p;G.state.turn=n;G.activePlayer=n;ui.toast(G.cfg.teams[n][0].name+' shoots.','info');begin(false,false)};G.activePlayer=o;member(o);
  if(G.players[o].isCPU){const c=cue(),q=AI._candidates(G.balls,c.x,c.y,Rules.legalTargets(G.state,o,G.balls));later(1,()=>go(!!q.length&&q[0].tol>.012))}
  else{G.mode='choice';ui.choice?ui.choice('They pushed out','Take the shot, or give it back?',['Take it','Give it back'],i=>go(i===0)):go(true)}}
 function later(t,f){G.mode='wait';wait={t,f}}
 function over(r,s){
  const w=r.winner;G.score[w]++;G.state.over=true;const done=G.score[w]>=G.cfg.race;overData={winner:w,done,reason:r.winText,bonus:r.bonus,shot:s};ev('rackover',overData);
  later(1.4,()=>{G.mode='over';if(done)ev('matchover',{winner:w,score:G.score.slice(),best:G.best.slice(),made:G.made.slice(),shots:G.shots.slice(),reason:r.winText});else{ui.banner(G.players[w].names[0]+' takes the rack',G.score[0]+' to '+G.score[1]);later(2.2,()=>{G.partner=[0,0];G.pushDone=false;rack(1-w)})}})}
 function stepCPU(dt){
  cpu.t+=dt;const p=me();if(cpu.phase==='think'&&cpu.t>.45){let plan;try{plan=AI.chooseShot(G.balls,G.state,G.activePlayer,p.level||0)}catch(e){console.warn(e)}plan||={angle:Math.random()*TAU,power:.5,spinX:0,spinY:0,calledPocket:-1};
    if(G.place.active){const c=plan.place||cue(),f=placeOk(c.x,c.y)?c:findPlace(c.x,c.y,G.place.kitchen);resetCue(f.x,f.y);G.place.active=false}
    if(!G.state.nine&&plan.calledPocket>=0)G.callPocket={needed:true,pocket:plan.calledPocket,manual:true};
    cpu.plan=plan;cpu.phase='walk';cpu.t=0;cpu.a0=plan.angle+(Math.random()<.5?-1:1)*(.05+Math.random()*.1);G.cpuAim={angle:cpu.a0,power:plan.power,spinX:plan.spinX||0,spinY:plan.spinY||0};G.aim.angle=cpu.a0;G.aim.spinX=G.cpuAim.spinX;G.aim.spinY=G.cpuAim.spinY;ev('cpuwalk',{who:p.who})}
  else if(cpu.phase==='walk'){if(cpu.t>.6&&(!G.actorReady||G.actorReady())||cpu.t>7){cpu.phase='aim';cpu.t=0}}
  else if(cpu.phase==='aim'){const k=Math.min(1,cpu.t/1.1),e=k<.5?2*k*k:1-(-2*k+2)**2/2;G.cpuAim.angle=cpu.a0+wrap(cpu.plan.angle-cpu.a0)*e+(1-k)*.012*Math.sin(cpu.t*7);G.aim.angle=G.cpuAim.angle;if(k>=1){cpu.phase='stroke';cpu.t=0}}
  else if(cpu.phase==='stroke'){const t=cpu.t,w=cpu.plan.power;G.aim.stroke=t<1.2?(.5-.5*Math.cos(t/.6*Math.PI))*.35*(.4+w):Math.min(1,(t-1.2)/.45)*(.25+.75*w);
    if(t>1.75){const q=cpu.plan;G.cpuAim.angle=q.angle;G.aim.angle=q.angle;G.mode='cpu-shoot';cpu=null;shoot(q.power,q.spinX||0,q.spinY||0);G.cpuAim=null}}}
 // ---- replay
 function startReplay(speed=.5,after=null){if(!lastRec?.frames.length||replay||!['aim','place','over'].includes(G.mode)&&!after)return;replay={saved:P.clone(G.balls),prev:G.mode,t:0,speed,after,ev:0,paused:false,hold:0};G.mode='replay';G.replaying=true;info(0);ev('replay')}
 function info(i){G.replayInfo=replay?{paused:replay.paused,speed:replay.speed,i,n:lastRec.frames.length,ended:!!replay.ended,angle:lastRec.angle}:null}
 function endReplay(){const r=replay;if(!r)return;replay=null;G.replaying=false;G.slowmo=1;G.replayInfo=null;G.balls=r.saved;G.mode=r.prev;G.canReplay=true;r.after?.();ev('replayend')}
 function replayCtl(c,a){if(!replay)return;const n=lastRec.frames.length;let i=Math.min(n-1,replay.t/FR|0);if(c==='toggle'){if(replay.ended){replay.t=0;replay.ended=false;replay.ev=0}else replay.paused=!replay.paused}else if(c==='speed'){const S=[1,.5,.25,.1];replay.speed=S[(S.indexOf(replay.speed)+1)%4]}else if(c==='restart'){replay.t=0;replay.ended=false;replay.ev=0}else if(c==='step'){replay.paused=true;i=Math.max(0,Math.min(n-1,i+(a<0?-1:1)));replay.t=i*FR+1e-6;replay.ended=false;apply(lastRec.frames[i])}else if(c==='exit')return endReplay();info(i)}
 function stepReplay(dt){const F=lastRec.frames,n=F.length;if(!replay.paused&&!replay.ended)replay.t+=dt*replay.speed;const i=Math.min(n-1,replay.t/FR|0);if(!replay.paused)while(replay.ev<lastRec.events.length&&lastRec.events[replay.ev].f<=i)sfx(lastRec.events[replay.ev++].e);
  G.slowmo=replay.speed;apply(F[i]);if(i>=n-1){replay.hold+=dt;if(replay.after){if(replay.hold>.8)endReplay();return}replay.ended=true;if(replay.hold>8)return endReplay()}info(i)}
 function update(dt){
  dt=Math.min(dt,.05);G.strikeAnim=Math.max(0,G.strikeAnim-dt*3.2);
  if(G.mode==='paused'||G.mode==='title'||G.mode==='scene')return;
  if(G.mode==='wait'){wait.t-=dt;if(wait.t<=0){const f=wait.f;wait=null;f()}return}
  if(G.mode==='replay')return stepReplay(dt);if(G.mode==='cpu')return stepCPU(dt);if(G.mode==='aim')return forecast();
  if(G.mode==='rolling'){const e=P.step(G.balls,dt);events(e);if(rec){rec.acc+=dt;frame()}if(shot)shot.t+=dt;if(!P.isMoving(G.balls)){endT+=dt;if(endT>.3)endShot()}else endT=0}}
 function cyclePocket(d){if(G.mode!=='aim'||!G.callPocket.needed)return;G.callPocket={needed:true,manual:true,pocket:((G.callPocket.pocket<0?0:G.callPocket.pocket)+d+6)%6}}
 function pause(){if(['paused','title','scene','over','choice'].includes(G.mode))return false;prevMode=G.mode;G.mode='paused';return true}
 function resume(){if(G.mode==='paused')G.mode=prevMode}
 function stop(){cpu=null;replay=null;shot=null;wait=null;G.replaying=false;G.slowmo=1;G.mode='title';G.guide='off';G.cpuAim=null;P.K.drift=0}
 return {G,start,update,shoot,commitPlace,cyclePocket,choosePocket:i=>{if(G.callPocket.needed&&G.mode==='aim')G.callPocket={needed:true,manual:true,pocket:i}},pushOut(){if(G.mode==='aim'&&G.canPush){G.push=!G.push;ui.toast(G.push?'Push-out called. Roll it anywhere.':'Push-out cancelled.','info')}},
  coach,replay:startReplay,replayCtl,skipReplay:endReplay,pause,resume,stop,trick,targets,isBreak,lastRec:()=>lastRec,toggleView(){G.view=G.view==='top'?'3d':'top'},retry(){start(G.cfg)}}
}
