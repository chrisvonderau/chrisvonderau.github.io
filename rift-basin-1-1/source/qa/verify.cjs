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
 window.testPads=[];window.buzzes=0;
 window.addPad=(index)=>testPads.push({index,connected:true,id:'Xbox Wireless Controller',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:async()=>{window.buzzes++}}});
 Object.defineProperty(navigator,'getGamepads',{value:()=>testPads});
 localStorage.setItem('vg.riftbasin.1_1.options','{"quality":0,"mute":true}');
});
await go();
console.log(await p.evaluate(async()=>{
 let results=[],check=(c,l)=>{if(!c)throw Error(l+' state '+state+' stage '+game.stage);results.push(l)};
 addPad(0);
 function tap(id,pad=0){let btn=testPads[pad].buttons[id];btn.pressed=true;let d=pollPads();if(state==='play')move(players[pad],readInput(pad,d),.016);btn.pressed=false;pollPads();return d}
 tap(0);check(state==='config','A selects new expedition');
 tap(0);for(let i=0;state==='loading'&&i<160;i++)await new Promise(r=>setTimeout(r,40));check(state==='intro','Intro');
 tap(0);check(state==='play','Skip');
 let a=players[0];testPads[0].axes=[0,-1,.81,.42];let d=pollPads();move(a,readInput(0,d),.05);testPads[0].axes=[0,0,0,0];check(a.z<101&&a.yaw>.03&&a.pitch<-.02,'Sticks move and look');
 tap(5);check(a.light,'Lamp');tap(1);check(a.low,'Sneak');tap(1);tap(0);check(a.lift>0,'Jump');tap(7);check(game.flares===2,'Flare');a.cd=0;tap(3);check(game.lures===2,'Scent');a.hp=51;tap(12);check(a.hp===100,'Heal');check(window.buzzes>0,'Rumble requested');
 tap(9);check(state==='pause','Pause');tap(0);check(state==='play','Resume');
 tap(8);check(state==='map','Map');tap(1);check(state==='play','Close map');
 function at(o){Object.assign(a,{x:o.x,z:o.z+.6});circleBlock(a);if(!nearby(a))throw Error('unreachable '+[o.x,o.z,a.x,a.z])}
 at(crash);tap(2);check(game.stage===1,'Radio');at(camp);tap(2);check(game.stage===2,'Camp');at(objective());tap(2);check(game.stock>=2,'Salvage');at(camp);tap(2);check(game.stage===3,'Campfire');at(cave);tap(2);check(game.stage===4,'Prism');tap(8);selectAt(1);tap(0);check(game.detour&&objective()===batterySite,'Track cell');at(batterySite);tap(2);check(game.battery&&!game.detour,'Silent cell');at(mast);tap(2);check(state==='tuning','Relay screen');
 tap(13);tap(13);tap(13);tap(0);check(state==='tuning','Reject unmatched signal');
 for(let j=0;j<3;j++){selectAt(j);for(let k=0;k<10&&game.signal[j]!==[6,2,6][j];k++)tap(15)}
 selectAt(3);tap(0);check(game.stage===5&&game.route==='cell','Transmitter');
 for(let i=0;i<archive.length;i++){at(archive[i]);tap(2)}check(game.logs.length===3,'Three recorders');
 at(loot[0]);tap(2);let nf=game.flares;tap(13);check(state==='pack','Crafting');tap(13);tap(0);check(game.flares===nf+1,'Craft flare');tap(1);
 for(let i=0;i<2;i++){at(mirrors[i]);for(let j=0;j<9&&game.stage===5+i;j++)tap(2);check(game.stage===6+i,'Mirror '+i)}
 check(optics()===2&&gate.visible,'Rift open');at(portal);tap(2);check(state==='choice'&&rows.length===4,'3 exits');
 for(let i=0;i<3;i++){choose(i);check(state==='finale','Final shot '+i);if(i===1)closeShot(6.51);else tap(0);check(state==='end','Ending '+i);chooseEnding()}
 check(endings.length===3,'Ending record');check(JSON.parse(localStorage.getItem('vg.riftbasin.1_1.camp')).stage===7,'Checkpoint persistent');
 for(let l=0;l<4;l++){
 setup.difficulty=l;await begin();wake();check(game.stage===0&&!gate.visible&&game.logs.length===0&&game.time===0,'Fresh restart '+l);
 a=players[0];game.stage=5;
 for(let i=0;i<2;i++){
 let pos=foils[i].getWorldPosition(V());check(dist(pos,mirrors[i])<.001&&abs(pos.y-5.65)<.001,'World alignment '+l+' / '+i);
 at(mirrors[i]);for(let j=0;j<9&&game.stage===5+i;j++)tap(2)
 }
 check(game.stage===7&&optics()===2,'Beam and exit '+l);
 }
 addPad(1);setup.count=2;await begin();wake();check(players.length===2&&slots[1]===1,'Split screen');
 tap(1,1);check(players[1].low&&!players[0].low,'Separate inputs');
 Object.assign(players[1],{down:10,hp:0});tap(2,0);check(players[1].hp>0,'Rescue partner');
 testPads.pop();pollPads();check(state==='pause','Disconnect pauses');
 return results;
}));
}catch(e){console.error(e);process.exitCode=1}finally{await b.close()}})()
