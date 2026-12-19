const {chromium}=require("playwright");(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--single-process','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-webgl','--disable-gpu-compositing','--disable-gpu-rasterization','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
let p=await b.newPage({viewport:{width:1200,height:720}});p.setDefaultTimeout(16000);
p.on('console',e=>console.log('console',e.type(),e.text().slice(0,900)));p.on('pageerror',e=>{process.exitCode=1;console.log('FAULT',String(e),e.stack?.slice(0,600))});
async function shot(name){await p.screenshot({path:'qa/'+name+'.jpg',type:'jpeg',quality:91,timeout:45000})}
const go=()=>p.goto('http://127.0.0.1:8381/');
const ev=s=>p.evaluate(s);
await p.setViewportSize({width:1024,height:576});
await p.addInitScript(()=>{window.requestAnimationFrame=fn=>{window.replay=fn;return 1};localStorage.setItem('vg.riftbasin.1_1.options','{"quality":0,"mute":true}')});
await go();await ev('begin()');
await ev(`wake();Object.assign(players[0],{x:0,z:-93});game.stage=7;game.angle=[0,0];game.logs=[0,1,2];game.time=65;game.elapsed=65;game.route='cell';snapshot();frame(performance.now()+27);chooseEnding()`);
for(let i=0;i<3;i++){
 await ev('choose('+i+');closeShot(3.1)');await shot('finale'+i);
 if(!await ev("R.getViewport(new T.Vector4()).x===0&&R.getScissor(new T.Vector4()).x===0&&$('subtitle').textContent.length<110&&R.info.render.calls>20"))throw Error('Framing or caption');
 console.log(i,await ev('[state,gate.visible,gate.scale.x,scriptTime]'));
 await ev('closeShot(3.5)');
 if(!await ev("state==='end'&&gate.scale.x===1&&wire.every(w=>w.visible)&&game.stage===7"))throw Error('Scene reset failed');
 await ev('chooseEnding()')
}
console.log('endings',await ev('endings'));
}catch(e){console.error(e);process.exitCode=1}finally{await b.close()}})()
