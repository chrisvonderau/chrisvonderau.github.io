// Repeatable physics fixtures without WebGL, no frame pacing or graphics imputed
const fs=require('fs'),vm=require('vm'),path=require('path');
const read=name=>fs.readFileSync(path.resolve(process.argv[2]||'.',name),'utf8');
let core=read('core.js'),alpine=read('alpine.js');
const app=core.slice(core.indexOf('PI=Math.PI'),core.indexOf('hud=$')).trim().slice(0,-1)+';'+core.slice(core.indexOf('const mountains'),core.indexOf('function storeProfile')).replace(/try[\s\S]*?catch\{\}\n/,'')+alpine.slice(0,alpine.indexOf('function snowpack'))+(fs.existsSync(path.resolve(process.argv[2]||'.','session.js'))?read('session.js'):'')+read('physics.js');
const stub='function matchMedia(){return {matches:false}} function quiet(){} function storeProfile(){} function toast(){} function panel(k){mode=k} function voice(){} function ding(){} function noise(){} function rumble(){} function speaking(){return false} let storage=0,localStorage={getItem:()=>"[]",setItem(){}};function track(){seeds();Object.assign(env,{track:{geometry:{setDrawRange(){}}},dust:{life:[],pos:[],o:{geometry:{attributes:{position:{}}}}}});startRide()}';
const run=()=>{
 for(let i=0;i<4;i++)for(let test of ['coast','tuck','ollies','gater','freestyle']){
  hill=mountains[i];cfg.hill=i;cfg.event=test==='gater'?1:test==='freestyle'||test==='ollies'?2:0;
  track();let r=race;let steer=0;
  for(let j=0;j<26000&&mode!=='result';j++){
   let aim=env.gates[r.gate],s=r.s;
   drive.tuck=+(test!=='coast');drive.turn=0;drive.grab=0;drive.flip=0;
   if(test==='gater'&&aim&&!r.air){
    let delta=aim.s-s,target=aim.x;
    let desired=(target-route(aim.s))*Math.min(1,52/delta);
    drive.turn=Math.max(-.69,Math.min(.69,(desired-(r.x-route(s)))*.041-.4*(r.yaw-Math.atan(tangent(s)))))
   }
   if(test==='ollies'&&!r.air&&r.speed>4)drive.jump=.1;
   if(test==='freestyle'&&r.air){drive.grab=r.lands%2?1:-1;drive.turn=r.hang<.62?1:0}
   physics(1/120)
  }
  if(mode!=='result'||!Number.isFinite(r.score))throw Error('DNF '+hill.name+' '+test);
  console.log([hill.name,test,r.hits+'/'+env.gates.length,r.lands,r.falls,r.score,Math.round(r.time),r.medal??'-'].join('\t'))
 }
};
vm.runInNewContext(stub+'const '+app+';('+run.toString()+')()',{console});
