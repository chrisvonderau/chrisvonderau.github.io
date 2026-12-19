const {chromium}=require("playwright");(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--single-process','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-webgl','--disable-gpu-compositing','--disable-gpu-rasterization','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
let p=await b.newPage({viewport:{width:1200,height:720}});p.setDefaultTimeout(16000);
p.on('console',e=>console.log('console',e.type(),e.text().slice(0,900)));p.on('pageerror',e=>{process.exitCode=1;console.log('FAULT',String(e),e.stack?.slice(0,600))});
async function shot(name){await p.screenshot({path:'qa/'+name+'.jpg',type:'jpeg',quality:91,timeout:45000})}
const go=()=>p.goto('http://127.0.0.1:8381/');
const ev=s=>p.evaluate(s);
await p.addInitScript(()=>{
 window.requestAnimationFrame=fn=>{window.nextFrame=fn;return 1};
 const xbox={index:0,connected:true,id:'Xbox',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
 Object.defineProperty(navigator,'getGamepads',{value:()=>[xbox]});
 localStorage.setItem('vg.riftbasin.1_1.options','{"quality":0,"mute":true}');
});
await go();
console.log(await p.evaluate(async()=>{
 let results=[],check=(ok,l)=>{if(!ok)throw Error('FAIL '+l+' after '+results.join('/'));results.push(l)};
 await begin();wake();
 let a=players[0],pad=padList()[0],b=beasts[0];pad.buttons[6].value=1;a.yaw=bearing(a,b);a.pitch=atan2(height(b.x,b.z)+2.64*b.scale-height(a.x,a.z)-1.67,dist(b,a));
 let c=readInput(0,pollPads());check(c.aim,'Analog LT engages');
 for(let n=0;n<12;n++)move(a,c,.05);
 check(a.scan===b&&a.scanTime<1&&game.stock===0,'Partial dwell');
 for(let n=0;n<20;n++)move(a,c,.05);
 check(game.stock===1&&game.sightings[0]==='sauropod','One reward per species');
 pad.buttons[6].value=0;move(a,readInput(0,pollPads()),.05);check(!a.scan&&a.scanTime===0,'Release resets scan');
 for(let kind of ['raptor','rex']){
 let o=beasts.find(q=>q.kind===kind);Object.assign(o,{x:-11,z:74});b.x=-95;b=o;
 a.yaw=bearing(a,b);a.pitch=atan2(height(b.x,b.z)+2.64*b.scale-height(a.x,a.z)-1.67,dist(b,a));a.scope=true;scan(a,.72);
 }
 check(game.sightings.length===3&&game.stock===3&&game.flares===5&&game.kits===3,'All species bonus');
 fieldMap();choose(1);check(game.tracking!=null&&guidePoint(a).waypoint.startsWith('Recorder'),'Map tracks a recorder');
 fieldMap();choose(1);check(game.tracking==null,'Cancel tracking');
 game.stage=4;let r=beasts.find(q=>q.rap);
 Object.assign(r,{x:50,z:-19,yaw:Math.PI});Object.assign(a,{x:50,z:-13,low:false});
 check(!clearView(r,a,1.18,1.55)&&!sensed(r,a,1),'Barrier blocks pursuit');
 Object.assign(r,{x:50,z:-29,yaw:Math.PI});Object.assign(a,{x:50,z:-21,low:false});
 check(sensed(r,a,1),'Visible prey');a.low=true;a.z=-19;check(!sensed(r,a,1),'Crouch reduces range');
 let e={x:51,z:-28,kind:'lure',ttl:4},f={x:58,z:-29,kind:'flare',ttl:2};
 effects.push(e);check(!lureOrFlare(r),'Airborne lure');e.landed=true;check(lureOrFlare(r)===e,'Landed lure');
 effects.push(f);check(lureOrFlare(r)===f,'Flare overrides lure');effects.length=0;
 game.tracking=2;towerChoice();check(state==='route','Relay choice');choose(0);check(state==='tuning','Generator tuning');
 game.signal=[6,2,6];tuning();choose(3);check(game.route==='generator'&&game.tracking===null,'Start charging');
 a.x=80;relayStep(1);check(game.charge===0,'Outside ring pauses');
 a.x=50;relayStep(2);check(game.charge===2,'Resume charge');a.hp=26;snapshot();
 await begin(true);check(game.route==='generator'&&game.charge===2&&players[0].hp===26&&players[0].invul>0,'Mid-charge save restored');
 for(let i=0;i<300;i++)relayStep(.1);
 check(game.stage===5,'Charge completes once');
 for(let i=0;i<4;i++){
 game.difficulty=i;check(relayDuration()===[12,22,28,32][i],'Timer '+i)
 }
 setup.count=2;await begin();wake();game.stage=4;game.route='generator';players[1].x=mast.x;players[1].z=mast.z;relayStep(1);check(game.charge===1,'Player two can power relay');
 players[1].hp=0;players[1].down=12;relayStep(1);check(game.charge===1&&guidePoint(players[0]).waypoint==='Revive partner','Revive takes priority');
 return results;
}));
}catch(e){console.error(e);process.exitCode=1}finally{await b.close()}})()
