import {createWorld} from './world.js';import {createRace} from './race.js';
import {createInput} from './input.js';import {createHUD} from './hud.js';import {createShell} from './shell.js';import {createAudio} from './audio.js';
import {createRacer3D} from './racer3d.js';
import {opening,before,won,placed} from './script.js';
const KEY='fall-line-2',touch=matchMedia('(pointer:coarse)').matches;
const defaults={level:0,quality:'auto',music:.8,sfx:.9,rumble:true,split:'rows',camera:'chase',reduceMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,two:false,seenStory:false,records:{}};
let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}
const options={...defaults,...saved};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(options))}catch{}};
const input=createInput(document.body,options),hud=createHUD(),audio=createAudio(options);
let world=null,race=null,mode='menu',setup=null,clock=0,last=0,auto={scale:touch?.8:1,q:'high',bad:0,good:0,wait:0},demo=null,finishing=0;
const unlock=()=>{audio.unlock();removeEventListener('pointerdown',unlock,true);removeEventListener('keydown',unlock,true)};
addEventListener('pointerdown',unlock,true);addEventListener('keydown',unlock,true);

const actions={
 start(o){setup={kind:'race',story:false,two:false,level:options.level,...o};options.level=setup.level;options.two=setup.two;save();
  if(setup.story){audio.music('story');shell.scene([...(options.seenStory?[]:opening),...before],()=>{options.seenStory=true;save();begin()})}else begin()},
 resume(){if(mode==='pause'){mode='ride';shell.hide();audio.set(options)}},
 restart(){begin()},
 quit(){mode='menu';audio.stopRide();audio.music('menu');attract();shell.show('title')},
 option(k,v){options[k]=v;save();audio.set(options)}
};
const shell=createShell({root:document.getElementById('shell'),options,saveOptions:save,input,audio,actions});
const song=k=>k==='race'?['race','race2','race3'][(options.plays=(options.plays||0)+1)%3]:k==='tricks'?'tricks':'free';
function begin(){
 shell.hide();finishing=0;demo=null;
 race=createRace({kind:setup.kind,story:setup.story,two:setup.two,level:setup.level,seed:1+Math.floor(Math.random()*9999)});
 world.setRace(race);mode='ride';audio.music(song(setup.kind))
}
// Behind the menu the mountain is alive: five rivals and nobody in charge.
async function attract(){demo=createRace({kind:'race',level:1,seed:3+Math.floor(Math.random()*90)});demo.demo=true;race=demo;world.setRace(race);const n=60*(6+Math.random()*9|0);for(let k=0;k<n;k++){race.update([autopilot(race.views[0].s,lines[2],{speed:22,seed:4,noise:.02})],1/60);if(k%240===239)await new Promise(r=>setTimeout(r))}}
function layout(){const W=innerWidth,H=innerHeight;if(race.views.length<2)return[{x:0,y:0,w:W,h:H}];
 return options.split==='cols'?[{x:0,y:0,w:W/2-1,h:H},{x:W/2+1,y:0,w:W/2-1,h:H}]:[{x:0,y:0,w:W,h:H/2-1},{x:0,y:H/2+1,w:W,h:H/2-1}]}
function pace(ms){
 if(options.quality!=='auto'){auto.q=options.quality==='low'?'low':'high';auto.scale=options.quality==='low'?.8:1;return}
 if(ms>120||mode!=='ride'&&!race?.demo)return;
 auto.bad=auto.bad*.96+(ms>21?1:0)*.04;auto.good=auto.good*.995+(ms<17.6?1:0)*.005;auto.wait-=ms;
 if(auto.wait>0)return;
 if(auto.bad>.45){auto.wait=900;auto.bad=.1;auto.good=0;if(auto.scale>.66)auto.scale=Math.round((auto.scale-.1)*100)/100;else if(auto.q==='high'){auto.q='low';auto.scale=.85}else if(auto.scale>.5)auto.scale-=.07}
 else if(auto.good>.93&&auto.scale<1&&!auto.fell){auto.scale=Math.min(1,auto.scale+.05);auto.wait=2500;auto.good=.5}
}
function record(r){const k=r.kind+r.level,b=options.records[k]||{},time=r.kind==='race'&&(!b.time||r.time<b.time),score=!b.score||r.score>b.score;r.record=r.kind==='tricks'?score:time;if(time)b.time=r.time;if(score)b.score=r.score;b.medal=Math.max(b.medal||0,r.medal);options.records[k]=b;save();return r}
function over(){
 if(mode!=='ride')return;mode='result';const r=record(race.result);
 if(setup.story){audio.music('story');shell.scene(r.place<=3?won:placed,()=>shell.results(r))}else{audio.music('menu');shell.results(r)}
}
const pilot={};
import {autopilot} from './engine/autopilot.js';import {lines} from './engine/course.js';
let look=[0,0];
function frame(now){
 if(!FL.hold)requestAnimationFrame(frame);
 const ms=now-last;last=now;const dt=Math.min(.05,ms/1000||.016);pace(ms);
 const pads=input.poll(race&&!race.demo?race.views.length:1),cmd=input.menu();
 if(shell.isOpen())shell.update(dt,cmd);
 else if(mode==='ride'){
  if(cmd==='pause'){mode='pause';shell.show('pause',{race});audio.update(race,dt,true)}
  if(cmd==='camera1'||cmd==='camera2'){const m=race.views.length>1?['chase','close']:['chase','close','helmet'];options.camera=m[(m.indexOf(options.camera)+1)%m.length];save()}
 }
 if(!world||!race)return;
 clock+=dt;
 if(race.demo){if(race.phase==='done')attract();const v=race.views[0],s=v.s,i=autopilot(s,lines[2],{speed:22,seed:4,noise:.02});race.update([i],dt);clearFX(race)}
 else if(mode==='ride'||mode==='result'){
  if(FL.bot)race.views.forEach((v,i)=>{const b=autopilot(v.s,lines[FL.bot.line??0],{speed:22,noise:.02,seed:2+i,...FL.bot});b.boost=FL.bot.boost!==false&&v.boost>(v.boosting?.03:.4)&&v.s.grounded;pads[i]=b});
  race.update(pads,dt);
  for(const e of race.events)if(e.rider?.human||!e.rider)feel(e);
  if(mode==='ride'&&race.phase==='done'&&(finishing+=dt)>2.6)over();
 }
 const L=layout(),paused=mode==='pause';
 if(shell.screen()!=='scene')world.draw(L,{quality:auto.q,scale:auto.scale,camera:race.demo?'chase':options.camera,motion:options.reduceMotion?.25:1,weather:'day',clock,back:pads.map(p=>p.lookBack)},paused?0:dt);
 if(!race.demo&&mode!=='result'&&!shell.isOpen())hud.draw(race,race.views,L,dt,{...options,device:race.views.map((v,i)=>input.device(i))});else hud.clear?.();
 audio.update(race.demo?null:race,dt,paused)
}
const clearFX=()=>{};
function feel(e){
 if(!options.rumble)return;const go=(a,b,t)=>{for(const v of e.rider?[e.rider]:race.views)input.rumble(v.player,a,b,t)};
 if(e.type==='land')go(Math.min(1,.25+(e.impact||4)/14),.4,140+(e.impact||4)*14);else if(e.type==='crash')go(1,1,420);else if(e.type==='boost')go(.25,.8,260);else if(e.type==='grindOn')go(.5,.7,120);
 else if(e.type==='avalanche')go(1,.6,1200);else if(e.type==='bump')go(.4,.3,90);else if(e.type==='go')go(.6,.6,200);else if(e.type==='takeoff'&&e.big)go(.15,.35,80)
}
let hum=0;setInterval(()=>{ // the avalanche and a rail keep the pads alive
 if(mode!=='ride'||!options.rumble||!race)return;for(const v of race.views){const A=race.avalanche;if(v.s.grind)input.rumble(v.player,.12,.45,130);else if(A.on&&v.done==null)input.rumble(v.player,.55*Math.max(0,1-A.gap/60),.25,130)}
},120);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='ride'){mode='pause';shell.show('pause',{race})}});
addEventListener('blur',()=>{if(mode==='ride'&&!location.hash.includes('test')){mode='pause';shell.show('pause',{race})}});
(async()=>{
 shell.progress(.03,'Finding the mountain');
 try{
  world=await createWorld((p,t)=>shell.progress(p*.86,t));
  const ids=['joss','gus','bix','ingrid','duke','teddy'],made=new Map();
  shell.progress(.88,'Waking the riders');
  await Promise.all(ids.map(async id=>{try{made.set(id,await createRacer3D(world.scene,id,{quality:'high'}))}catch(e){console.warn('rider',id,e)}}));
  if(made.size)world.setMaker(id=>made.get(id)&&{root:made.get(id).root,update:(s,smp,c,cam,pov,dt)=>made.get(id).update(s,smp,c,cam,dt,pov),setVisible:v=>made.get(id).setVisible(v),setHead:v=>made.get(id).setHead?.(v)});
  await attract();shell.progress(1,'Ready');shell.live();setTimeout(()=>{for(const k of ['scene/G','scene/H','scene/S','scene/T','cast/joss-calm','cast/gus-calm','cast/marlo-calm','cast/earl-calm']){const m=new Image();m.src='assets/'+k+'.webp';(window.__keep??=[]).push(m)}},1500);audio.music('menu');
  requestAnimationFrame(t=>{last=t;frame(t);setTimeout(()=>shell.show('title'),60)});
 }catch(e){console.error(e);shell.progress(0,'This device could not start the mountain. Please update your browser and try again.')}
})();
window.FL={step(ms=16.7){last=performance.now()-ms;frame(performance.now())},options,skip(n){for(let i=0;i<n*60&&mode==='ride'&&race.phase!=='done';i++){const P=race.views.map((v,k)=>{const b=autopilot(v.s,lines[(FL.bot?.line??0)+k],{speed:22,noise:.02,seed:2+k,...FL.bot});b.boost=v.boost>(v.boosting?.03:.4)&&v.s.grounded;return b});race.update(P,1/60)}return race.views[0].s.d},actions,shell,get race(){return race},get world(){return world},get mode(){return mode},auto};
