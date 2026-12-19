const {chromium}=require("playwright");(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--single-process','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-webgl','--disable-gpu-compositing','--disable-gpu-rasterization','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
let p=await b.newPage({viewport:{width:1200,height:720}});p.setDefaultTimeout(16000);
p.on('console',e=>console.log('console',e.type(),e.text().slice(0,900)));p.on('pageerror',e=>{process.exitCode=1;console.log('FAULT',String(e),e.stack?.slice(0,600))});
async function shot(name){await p.screenshot({path:'qa/'+name+'.jpg',type:'jpeg',quality:91,timeout:45000})}
const go=()=>p.goto('http://127.0.0.1:8381/');
const ev=s=>p.evaluate(s);
await p.addInitScript(()=>{window.requestAnimationFrame=(fn)=>{window.replay=fn;return 1};localStorage.setItem('vg.riftbasin.1_1.options','{"quality":0,"mute":true}')});
await go();console.log(await p.evaluate(async()=>{
 let trace=[];setup.difficulty=1;await begin();wake();let a=players[0],n=0,elapsed=0,lastShot=-10;
 function step(target,run){
 let path=target,m=dist(a,target);a.yaw=bearing(a,path);
 let fire=a.danger>.48&&game.flares>0&&game.time-lastShot>4;if(fire)lastShot=game.time;
 const dt=1/24;game.time+=dt;game.elapsed+=dt;move(a,{x:0,z:1,mx:0,my:0,pitch:0,yaw:0,run,fire},dt);ai(dt,game.time);updateEffects(dt);relayStep(dt);if(n%10===0)updateWeather(dt,game.time);n++;
 }
 function walk(to,r=2.3,run=false){
 let num=0;while(dist(a,to)>r&&num++<1050&&state==='play')step(to,run);
 if(num>=1050||state!=='play')throw Error(JSON.stringify({state,stage:game.stage,x:a.x,z:a.z,d:dist(a,to),time:game.time,hp:a.hp,trace}));
 }
 function take(target){
 walk(target);let s=nearby(a);if(!s)throw Error('Missing action '+game.stage);
 trace.push([s.name,Math.round(a.hp),Math.round(game.time)]);s.use()
 }
 take(crash);walk({x:-14,z:78});take(camp);take(objective());take(camp);
 walk({x:-54,z:14});take(cave);walk({x:-54,z:-25});walk({x:-13,z:-35});take(mast);choose(0);for(let j=0;j<3;j++){for(let k=0;k<10&&game.signal[j]!==[6,2,6][j];k++)choose(j)}choose(3);
 if(game.route!=='generator')throw Error('Generator not running');
 let charge=0;while(state==='play'&&game.stage===4&&charge<31){
 let dt=1/24;game.time+=dt;game.elapsed+=dt;charge+=dt;
 if(a.threat)a.yaw=bearing(a,a.threat);
 let fire=a.danger>.55&&game.flares>0&&game.time-lastShot>4;if(fire)lastShot=game.time;
 move(a,{x:0,z:0,mx:0,my:0,pitch:0,yaw:0,med:a.hp<50&&game.kits>0,fire,lure:!fire&&a.danger>.45&&game.time-lastShot>2&&!effects.some(o=>o.kind==='lure')},dt);ai(dt,game.time);updateEffects(dt);relayStep(dt)
 }
 trace.push(['Relay charged',charge,a.hp,game.flares,game.lures]);
 walk({x:27,z:-56});for(let j=0;j<2;j++){take(mirrors[j]);for(let k=0;k<8&&game.stage===5+j;k++)nearby(a).use()}
 take(portal);if(state!=='choice')throw Error('gate');
 return [trace,game.stage,state,game.flares,a.hp,n];
}));
await p.reload();console.log('reload',await ev('[state,saved.stage,saved.angle,rows[0][1]]'));await ev('begin(true)');console.log('resumed',await ev('[state,game.stage,optics(),gate.visible]'))
}catch(e){console.error(e);process.exitCode=1}finally{await b.close()}})()
