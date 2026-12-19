const {chromium}=require("playwright");(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--single-process','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-webgl','--disable-gpu-compositing','--disable-gpu-rasterization','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
let p=await b.newPage({viewport:{width:1200,height:720}});p.setDefaultTimeout(16000);
p.on('console',e=>console.log('console',e.type(),e.text().slice(0,900)));p.on('pageerror',e=>{process.exitCode=1;console.log('FAULT',String(e),e.stack?.slice(0,600))});
async function shot(name){await p.screenshot({path:'qa/'+name+'.jpg',type:'jpeg',quality:91,timeout:45000})}
const go=()=>p.goto('http://127.0.0.1:8381/');
const ev=s=>p.evaluate(s);
await p.setViewportSize({width:1440,height:850});
await p.addInitScript(()=>{window.requestAnimationFrame=fn=>{window.replay=fn;return 1};localStorage.setItem('vg.riftbasin.1_1.options','{"quality":1,"mute":true}')});
await go();await ev('begin()');
console.log('scanner',await ev(`wake();let a=players[0],b=beasts[0];Object.assign(a,{x:0,z:101});a.yaw=bearing(a,b);a.pitch=atan2(height(b.x,b.z)+2.64*b.scale-height(a.x,a.z)-1.67,dist(b,a));a.pitch+=.065;a.cam.fov=38;a.shake=0;
caption=0;notification=0;held.add('Aim');frame(performance.now()+30);
scan(a,.38);updateHud(a);[a.scan?.kind,a.scanTime,R.info.render.calls,beasts[0].yaw]`));
await shot('scope');
console.log('map',await ev('held.clear();game.stage=4;Object.assign(players[0],{x:-54,z:-26});fieldMap();[$("panel").scrollHeight,$("panel").clientHeight]'));await shot('detour');
console.log('relay',await ev(`resume();game.route="generator";game.charge=6;game.pulse=12;let explorer=players[0];Object.assign(explorer,{x:44,z:-13,yaw:bearing({x:44,z:-13},mast),pitch:.14,eyes:null});explorer.cam.fov=68;Object.assign(beasts[7],{x:46,z:-19,yaw:3.1});frame(performance.now()+22);[explorer.danger,explorer.threat?.mode]`));await shot('relay');
await ev('game.stage=7;game.logs=[0,1,2];finish(2)');await shot('ending');
}catch(e){console.error(e);process.exitCode=1}finally{await b.close()}})()
