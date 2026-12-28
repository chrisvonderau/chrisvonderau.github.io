// HUSTLER 2.0: the road trip, the rooms and the loop.
import * as THREE from 'three';
import {createMatch,PERKS} from './match.js';import {createCameras} from './cameras.js';import {createTable} from './table.js';import {createPost} from './post.js';
import {createHall} from './halls.js';import {createPerson,setClothBounce} from './people.js';import {createUI} from './ui.js';import {createInput,rumble} from './input.js';import {createAudio} from './audio.js';
import {halls,lost,royBarks} from './story.js';import {tricks} from './tricks.js';import VOICES from './voices.js';
const H=window.H2={hold:false};const TEST=location.hash.includes('test'),KEY='hustler-2',store={get(k,d){try{return JSON.parse(localStorage.getItem(KEY+'.'+k))??d}catch(_){return d}},set(k,v){try{localStorage.setItem(KEY+'.'+k,JSON.stringify(v))}catch(_){}}};
const options=Object.assign({level:0,music:.6,sfx:.9,voices:1,sensitivity:1,quality:'auto',rumble:true,leftHanded:false,swapPads:false,calmCamera:matchMedia('(prefers-reduced-motion: reduce)').matches},store.get('options',{}));
const fresh=()=>({hall:0,done:0,bankroll:200,level:0,two:false,clues:[],cues:['house'],cue:'house',bets:[0,0,0,0,0,0],finished:false,started:false});
let save=Object.assign(fresh(),store.get('save',{}));const persist=()=>{store.set('save',save);store.set('options',options)};
const PAY=[300,600,1200,3200,5500,10000],pick=a=>a[Math.random()*a.length|0];
const canvas=document.querySelector('canvas')||document.body.insertBefore(document.createElement('canvas'),document.body.firstChild);
const touch=matchMedia('(pointer:coarse)').matches,small=Math.min(screen.width,screen.height)<500;
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x050403);
const audio=createAudio(),cams=createCameras(canvas);let post,table,hall,hallId=-1,people={},ui,input,match,G,ready=false,loading=null,run=null,barkT=0,flash=0,lastT=0,live=false;
const auto=Object.assign({q:touch||small?'medium':'high',s:1},store.get('perf4',{}),{ms:16,t:0});const quality=()=>options.quality==='auto'?auto.q:options.quality;
const applyAudio=()=>audio.set({music:options.music,sfx:options.sfx,voices:options.voices});
// ---------- rooms and people
const need=(who)=>who&&!people[who]?createPerson(scene,who,{quality:quality()}).then(p=>{people[who]=p;p.setRole('hide')}).catch(e=>console.warn('person',who,e)):null;
async function enter(id,cast=[]){
 while(loading)await loading;
 loading=(async()=>{for(const w in people)if(!cast.includes(w)){people[w].dispose();delete people[w]}
  if(id!==hallId){const old=hall;const n=await createHall(scene,halls[id].id,{quality:quality()}).catch(e=>{console.warn('hall',e);return {env:null,cloth:halls[id].cloth,lamp:{},update(){},setCamera(){},dispose(){}}});old?.dispose();hall=n;if(id===5)n.setExposure?.(1.55);hallId=id;table.setEnv(n.env);table.setLamp(n.lamp||{});table.setCloth(id>3?halls[id].cloth:n.cloth||halls[id].cloth);setClothBounce(id===5?halls[5].cloth:n.cloth||halls[id].cloth);audio.hall(halls[id].id)}
  await Promise.all(cast.map(need))})();
 try{await loading}finally{loading=null}}
// ---------- voices
let speaking=null;const vkey=(w,t)=>VOICES[w+'|'+t];
async function speak(who,text){speaking?.stop?.();speaking=null;const v=vkey(who,text);if(!v||!options.voices)return 0;const h=audio.voice('assets/voice/'+v[0]);const r=await Promise.race([h,new Promise(r=>setTimeout(()=>r(null),900))]);if(!r)return v[1];speaking=r;return r.duration||v[1]}
function hush(){speaking?.stop?.();speaking=null}
function bark(who,text,chance=1){if(performance.now()<barkT||Math.random()>chance||!text)return false;barkT=performance.now()+6500;const v=vkey(who,text);ui.say(who,text,Math.max(2.4,(v?.[1]||1.6)+1));speak(who,text);people[who]?.react?.('talk');return true}
const rivalNow=()=>run?.rivals?.[Math.random()*run.rivals.length|0];
const bk=(who,k)=>{const h=halls.find(h=>h.rival===who||h.second===who);if(who==='wyatt')who='wade';return [who,h&&h.barks[k]&&pick(h.barks[k])]};
// ---------- match events
function event(n,d){
 if(n==='shot'){cams.shake(d.power>.6?d.power:0);if(d.power>.45)table.puff?.(G.balls[0].x,G.balls[0].y,d.power);if(d.isBreak&&d.power>.7)rumble(1,.8,260)}
 else if(n==='rack'){if(run&&G.score[0]+G.score[1]===0&&run.rivals.length)setTimeout(()=>{const [w,t]=bk(run.rivals[0],'hi');bark(w,t)},1500)}
 else if(n==='turn')roles();
 else if(n==='result'){const {r,s}=d,me=d.human||d.shooter===0,v=rivalNow();
  if(d.great)audio.crowd('clap');else if(r.foul&&me)audio.crowd('groan');
  if(!v){return}const good=!r.foul&&s.pocketed.length&&r.keepTurn;
  for(const w of run.rivals)people[w]?.react?.(me===!!good?'bad':'good');people.roy?.react?.(me===!!good?'good':'bad');
  if(r.gameOver)return;
  if(me){if(good){if(d.streak>=3&&run.roy&&bark('roy',pick(royBarks.run),.8))return;if(run.roy&&Math.random()<.4)bark('roy',pick(royBarks.good),.5);else bark(...bk(v,'good'),.4)}else if(!s.isBreak){if(run.roy&&Math.random()<.35)bark('roy',pick(royBarks.miss),.6);else bark(...bk(v,'miss'),.45)}}
  else if(good)bark(...bk(v,'make'),.4);else if(!s.isBreak)bark(...bk(v,'flub'),.5)}
 else if(n==='rackover'){const won=d.winner===0;audio.sting(won?'win':'lose');audio.crowd(won?'clap':'murmur');for(const w of run?.rivals||[])people[w]?.react?.(won?'lose':'win');people.roy?.react?.(won?'win':'lose');if(won&&run?.roy){barkT=0;bark('roy',pick(royBarks.win))}rumble(.7,.7,300)}
 else if(n==='matchover')setTimeout(()=>finish(d),400);
 else if(n==='trick')setTimeout(()=>trickDone(d),1100);
 else if(n==='replay'){cams.cut();ui.toast('Replay','info')}else if(n==='replayend')cams.cut();
 else if(n==='coach'&&run?.roy&&Math.random()<.4)bark('roy',royBarks.coach[0])}
function roles(){const p=G.players[G.activePlayer],cpu=p?.isCPU?p.who:null;for(const w in people)people[w].setRole(w===cpu?'shoot':run?.cast?.includes(w)?'watch':'hide')}
// ---------- starting things
const human=(who,name,pad)=>({who,name,cpu:!!H.autoplay,level:3,pad}),cpu=(who,level)=>({who,name:{tug:'Tug',loretta:'Loretta',deacon:'Deacon',wade:'Wade',wyatt:'Wyatt',inez:'Inez',voss:'Voss',roy:'Roy',rae:'Rae'}[who],cpu:true,level});
async function begin(r){ // r: {kind,hall,cfg,rivals,roy}
 run=r;r.cast=[...r.rivals,...(r.roy&&!r.cfg.trick?['roy']:[])];ui.hide();hush();ui.progress?.(0,'Racking up');G.trick=null;
 await enter(r.cfg.hall,r.cast);ui.progress?.(1);ui.hide();audio.scene(r.phase?'tense':'match');G.view='3d';table.setCue(r.cue||save.cue);G.cue=r.cue||save.cue;cams.cut();match.start(r.cfg);live=true;roles()}
function storyCfg(phase=0){const i=save.hall,h=halls[i],L=save.level,ai=h.ai[L],two=save.two;
 const mine=two?[human('rae','Rae',0),human('roy','Roy',1)]:h.doubles?[human('rae','Rae',0),cpu('roy',Math.max(1,L+1))]:[human('rae','Rae',0)];
 return {kind:'story',phase,rivals:h.second?[h.rival,h.second]:[h.rival],roy:!two||true,cfg:{mode:'story',nine:i===5?phase===0:h.nine,hall:i,level:L,race:i===5?[1,1,2][L]:[1,2,3][L],stake:h.stake,crooked:!!h.crooked&&phase===0,breaker:0,label:i===5&&phase?'For the deed':h.place,teams:[mine,(h.second?[h.rival,h.second]:[h.rival]).map(w=>cpu(w,ai))]}}}
const mapData=()=>({hall:save.hall,bankroll:save.bankroll,race:[1,2,3][save.level],clues:save.clues,cues:save.cues.map(id=>({id,name:id==='house'?'House Cue':halls.find(h=>h.prize===id)?.prizeName||id,note:PERKS[id]?.note})),cue:save.cue,bets:tricks.map((t,i)=>i<=save.hall?{name:t.name,stake:t.bet,done:!!save.bets[i]}:null),two:save.two,finished:save.finished});
function toMap(){run=null;match.stop();for(const w in people)people[w].setRole('hide');audio.scene('map');ui.show('map',mapData())}
function toTitle(){run=null;hush();match.stop();for(const w in people)people[w].setRole('hide');audio.scene('title');ui.show('title',{save:save.started&&!save.finished?{hall:save.hall,bankroll:save.bankroll,level:save.level,two:save.two}:null})}
function playScene(steps,h,done){G.mode='scene';for(const w in people)people[w].setRole('hide');audio.scene(h==='road'?'road':'story');ui.scene(steps,{hall:h},()=>{hush();done()},{onLine:(w,t)=>speak(w,t),onStop:hush})}
function hallStart(i){save.hall=i;save.started=true;persist();enter(i,[]).catch(()=>{});playScene(halls[i].before,halls[i].id,()=>begin(storyCfg()))}
// ---------- endings
const stats=(d,i)=>({made:d.made[i],shots:d.shots[i],run:d.best[i]});
function finish(d){
 if(!run)return;const won=d.winner===0,h=halls[run.cfg.hall];hush();
 if(run.kind!=='story'){const n=run.cfg.teams.map(t=>t.map(m=>m.name).join(' and '));return ui.results({win:run.kind==='versus'||won,title:n[d.winner]+(run.cfg.teams[d.winner].length>1?' win':' wins'),line:d.reason,who:run.cfg.teams[d.winner][0].who,mood:'win',score:d.score,names:n,players:[stats(d,0),stats(d,1)],next:false,rematch:'Rematch'})}
 if(!won){const back=save.level===0?0:Math.round(h.stake*.25);save.bankroll=Math.max(h.stake,save.bankroll-back);persist();return playScene(lost,h.id,()=>ui.results({win:false,title:'Not tonight',line:d.reason,who:h.rival,mood:'win',score:d.score,names:['You',h.rival==='wade'?'The Cobbs':cpu(h.rival).name],money:-Math.min(back,save.bankroll),bankroll:save.bankroll,stats:stats(d,0),next:false,rematch:'Rack them'}))}
 const i=run.cfg.hall;if(i===5&&!run.phase){return playScene(h.middle,h.id,()=>begin(storyCfg(1)))}
 save.bankroll+=PAY[i];if(h.clue&&!save.clues.includes(h.clue))save.clues.push(h.clue);const nc=h.prize&&!save.cues.includes(h.prize);if(nc)save.cues.push(h.prize);save.done=Math.max(save.done,i+1);const last=i===5;if(last)save.finished=true;else save.hall=i+1;persist();audio.sting(last?'deed':'clue');audio.coin(PAY[i]);
 if(last)audio.scene('ending');
 playScene(h.won,h.id,()=>{if(last)audio.scene('ending');ui.results({win:true,title:last?'The Breakwater is yours':'You beat '+(h.second?'the Cobbs':cpu(h.rival).name),line:last?'Forty-one years, and the door is open.':d.reason,who:last?'rae':'roy',mood:'win',score:d.score,names:['You',h.second?'The Cobbs':cpu(h.rival).name],money:PAY[i],bankroll:save.bankroll,cue:nc?{id:h.prize,name:h.prizeName}:null,clue:h.clue||null,stats:stats(d,0),next:last?'Credits':'Hit the road',rematch:false})})}
function trickDone(r){const t=G.trick,i=t.hall,first=r.ok&&!save.bets[i];if(first){save.bets[i]=1;if(run.fromMap)save.bankroll+=t.bet;persist()}audio.sting(r.ok?'win':'lose');if(r.ok)audio.coin(t.bet);
 ui.results({win:r.ok,title:r.ok?'Paid in full':'Try it again',line:r.ok?t.name:r.why,who:r.ok?'rae':halls[i].rival,mood:r.ok?'win':'sly',money:first&&run.fromMap?t.bet:null,bankroll:run.fromMap?save.bankroll:null,next:run.fromMap?'Back to the map':false,rematch:r.ok?'Again':'Try again'})}
function startTrick(i,fromMap){const t=tricks[i];begin({kind:'trick',fromMap,rivals:[],cfg:{mode:'trick',trick:t,hall:t.hall,level:options.level,race:1,label:t.name,teams:[[human('rae','Rae',0)],[human('roy','Roy',1)]]}})}
const actions={
 start(o){options.level=o.level??options.level;audio.unlock();
  if(o.mode==='story'||o.mode==='story2'){if(o.resume&&save.started&&!save.finished){persist();return toMap()}save=Object.assign(fresh(),{level:o.level??0,two:o.mode==='story2'||!!o.two});persist();return hallStart(0)}
  if(o.mode==='tricks'||o.mode==='trick')return startTrick(+(o.trick?.id??o.trick??0),false);
  const h=o.hall??0;if(o.mode==='practice')return begin({kind:'practice',rivals:[],cfg:{mode:'practice',nine:!!o.nine,hall:h,level:o.level??0,race:1,label:'Practice',teams:[[human('rae','You',0)],[human('roy','You',0)]]}});
  if(o.mode==='versus')return begin({kind:'versus',rivals:[],cfg:{mode:'versus',nine:!!o.nine,hall:h,level:o.level??1,race:o.race||1,label:halls[h].place,teams:[[human('rae',o.names?.[0]||'Player 1',0)],[human('roy',o.names?.[1]||'Player 2',1)]]}});
  const rv=o.rival||halls[h].rival,L=o.level??0,ai=(halls.find(q=>q.rival===rv)?.ai||[0,2,3])[L];begin({kind:'quick',rivals:[rv],cfg:{mode:'quick',nine:!!o.nine,hall:h,level:L,race:o.race||1,label:halls[h].place,teams:[[human('rae','You',0)],[cpu(rv,ai)]]}})},
 play(o){hallStart(o?.hall??save.hall)},sideBet(i){startTrick(i,true)},cue(id){save.cue=id;table.setCue(id);G.cue=id;persist()},
 resume(){match.resume();ui.hide();audio.resume?.()},restart(){ui.hide();begin(run)},quit(){if(run?.kind==='story'||run?.fromMap)toMap();else toTitle()},
 next(){if(run?.fromMap)return toMap();if(save.finished&&run?.cfg.hall===5){toTitle();return ui.show('credits')}const i=save.hall;run=null;playScene([['roy','calm',halls[i].place.split(',')[0]+'. '+halls[i].name+'.',{back:'road'}]],'road',toMap)},
 rematch(){ui.hide();begin(run.kind==='story'?storyCfg(run.phase):run)},
 coach:()=>match.coach(),pause(){if(match.pause())ui.show('pause')},replay:()=>match.replay(),pushOut:()=>match.pushOut(),replayCtl:(c,a)=>match.replayCtl(c,a),
 setting(k,v){options[k]=v;applyAudio();if(k==='quality')requality();persist()},sound(n){audio.play(n==='start'?'ok':n)},
 trickList:()=>tricks.map((t,i)=>({...t,id:i,note:t.text,done:!!save.bets[i]}))};
// ---------- picture
function size(){const w=innerWidth,h=innerHeight,q=quality(),au=options.quality==='auto',fit=Math.sqrt({high:1.85e6,medium:1.45e6,low:1.05e6}[q]/Math.max(1,w*h));const d=au?Math.max(.6,Math.min(devicePixelRatio||1,fit)*auto.s):Math.min(devicePixelRatio||1,{high:2,medium:1.5,low:1.15}[q]);renderer.setPixelRatio(d);renderer.setSize(w,h,false);post.resize(w,h,d);cams.resize(w,h)}
function requality(){const q=quality();post.setQuality(q);table.setQuality?.(q);size()}
const win=[];let calm=0,tried=null,settled=0; // judge only live play, by the middle frame of a second and a half, so loading hiccups never cost sharpness
function pace(ms,dt,on){if(options.quality!=='auto'||document.hidden||!on||loading){win.length=0;calm=0;return}calm+=dt;if(calm<3)return;win.push(ms);if(win.length<90)return;const m=win.slice().sort((a,b)=>a-b)[45];win.length=0;auto.ms=m;
 if(tried){const t=tried;tried=null;if(m>t.m*.93){auto.q=t.q;auto.s=t.s;settled=m;calm=1;requality();store.set('perf4',{q:auto.q,s:auto.s});return}} // no faster when smaller: something else sets the pace, so keep the good picture
 if(m>20.5&&!(settled&&m<settled*1.12)){tried={q:auto.q,s:auto.s,m};settled=0;calm=1;if(auto.s>.8)auto.s-=.12;else if(auto.q==='high'){auto.q='medium';auto.s=1}else if(auto.q==='medium'){auto.q='low';auto.s=1}else{tried=null;return}store.set('perf4',{q:auto.q,s:auto.s});requality()}}
const view={focus:1,dof:0,grade:1,flash:0,vignette:.6};
const held=new Set();let hurryTip=0;addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter')held.add('k')});addEventListener('keyup',e=>held.delete('k'));canvas.addEventListener('pointerdown',()=>held.add('p'));for(const n of['pointerup','pointercancel'])addEventListener(n,()=>held.delete('p'));addEventListener('blur',()=>held.clear());
function pace2(){const p=G.players[G.activePlayer];if(!p?.isCPU||!['cpu','cpu-shoot','rolling'].includes(G.mode)||match.replaying)return 1;if(hurryTip<2&&G.mode==='cpu'&&run){hurryTip++;if(hurryTip===2)ui.toast(ui.device?.()==='pad'?'Hold A to hurry them along':'Hold to hurry them along','info')}
 let h=held.size>0;if(!h)try{for(const q of navigator.getGamepads?.()||[])if(q?.connected&&q.buttons[0]?.pressed)h=true}catch(_){}return h?2.6:1}
function frame(now){
 if(!H.hold)requestAnimationFrame(frame);const ms=now-lastT;lastT=now;const dt=Math.min(.05,ms/1000);if(!(dt>0))return;
 input?.update(dt);if(!ready){ui?.update(G,dt);return}
 const fast=pace2(),steps=fast>1?3:1,gd=dt*fast;for(let i=0;i<steps;i++)match.update(gd/steps);{const m=ui.safe?.();if(m)cams.top=m.top}cams.update(G,dt,options.calmCamera);const t=now/1000,cam=cams.camera;ui.update(G,dt);
 const scr=ui.screen?.(),covered=scr==='scene'||scr==='map'||!run&&!!scr&&scr!=='loading';
 if(!covered){hall?.update(t,dt);hall?.setCamera(cam);if(hall?.root)for(const o of hall.root.children)if(o.renderOrder===5)o.visible=cam.position.y<1.9;{const p=G.players?.[G.activePlayer];G.hideCue=!!(p?.isCPU&&people[p.who])}table.update(G,dt,t,cam);for(const w in people){people[w].nearLimit=cams.kind()==='rival'?2.1:cams.kind()==='aim'?1.25:1.6;people[w].update(G,Math.min(.08,gd),t,cam)};view.focus=cams.focus;view.dof=quality()==='high'?cams.dof:0;post.render(scene,cam,view,dt)}
 audio.update(G,dt);pace(ms,dt,!!run&&!covered&&!scr&&['aim','place','rolling','cpu','cpu-shoot'].includes(G.mode))}
// ---------- boot
Object.defineProperties(H,Object.getOwnPropertyDescriptors({options,get G(){return G},get run(){return run},get ui(){return ui},get match(){return match},cams,renderer,scene,actions,people,audio,auto,resetPace(){tried=null;settled=0;win.length=0},get save(){return save},step(ms=33){lastT=performance.now()-ms;frame(performance.now())},THREE}));
(async()=>{
 match=createMatch({ui:{toast:(...a)=>ui.toast(...a),banner:(...a)=>ui.banner(...a),choice:(...a)=>ui.choice(...a)},audio,rumble:(a,b,c,p)=>options.rumble&&rumble(a,b,c,p),event});G=match.G;G.settings=options;
 ui=createUI(document.getElementById('ui'),actions,options);ui.progress(.05,'Chalking up');applyAudio();requestAnimationFrame(frame);
 post=createPost(renderer);table=createTable(scene,{renderer,quality:quality()});post.setQuality(quality());cams.cueRise=table.cueRise;size();addEventListener('resize',size);visualViewport?.addEventListener('resize',size);
 G.actorReady=()=>{const w=G.players[G.activePlayer]?.who,p=people[w];return !p||!p.ready||p.ready()};
 const home=save.started&&!save.finished?save.hall:0;ui.progress(.25,'Opening '+halls[home].name);await Promise.all([table.ready,enter(home,[])]);ui.progress(.85,'Turning on the lamps');
 match.G.mode='title';audio.setCamera(cams.camera);ready=true;input=createInput(canvas,{shoot:(p,x,y)=>match.shoot(p,x,y),commitPlace:match.commitPlace,cyclePocket:match.cyclePocket,choosePocket:match.choosePocket,toggleView:match.toggleView,pause:actions.pause,replay:()=>match.replay(),replayCtl:match.replayCtl,skipReplay:match.skipReplay,coach:match.coach,pushOut:match.pushOut,pick:cams.pick,toScreen:cams.toScreen,ui,settings:options,sound:{uiMove:()=>audio.play('move'),uiBack:()=>audio.play('back'),unlock:()=>audio.unlock()}});
 try{renderer.compile(scene,cams.camera)}catch(_){}
 ui.progress(1,'Ready');toTitle();if(!TEST)document.addEventListener('visibilitychange',()=>{if(document.hidden){if(['aim','place','rolling','cpu'].includes(G.mode))actions.pause();audio.suspend?.()}else audio.resume?.()});
})().catch(e=>{console.error(e);ui?.progress?.(1,'Something went wrong. Please reload.')});
