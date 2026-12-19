const {chromium}=require("playwright");(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--single-process','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-webgl','--disable-gpu-compositing','--disable-gpu-rasterization','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
let p=await b.newPage({viewport:{width:1200,height:720}});p.setDefaultTimeout(16000);
p.on('console',e=>console.log('console',e.type(),e.text().slice(0,900)));p.on('pageerror',e=>{process.exitCode=1;console.log('FAULT',String(e),e.stack?.slice(0,600))});
async function shot(name){await p.screenshot({path:'qa/'+name+'.jpg',type:'jpeg',quality:91,timeout:45000})}
const go=()=>p.goto('http://127.0.0.1:8381/');
const ev=s=>p.evaluate(s);
await p.setViewportSize({width:1344,height:784});
await p.addInitScript(()=>{window.requestAnimationFrame=(fn)=>{window.nextFrame=fn;return 1}});
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);await p.waitForTimeout(400);
await ev('dust(1);fitTitle()');await shot('title');
await p.getByText('New expedition',{exact:true}).click();await p.getByText('Begin',{exact:true}).click();await p.waitForFunction(()=>state==='intro'||$('fatal').hidden===false,null,{polling:100,timeout:25000});await p.keyboard.press('Enter');
await ev('caption=0;frame(performance.now()+24)');await shot('crash');
console.log('opened',await ev('[state,game.stage,R.info.render,bed?.volume,ac?.state]'));
await p.keyboard.press('m');await shot('guide');await p.keyboard.press('Escape');await ev('tuning()');await shot('radio');
await ev('resume();pause();home();setup.count=2;opts.quality=0;opts.mute=true;begin()');await p.setViewportSize({width:1100,height:640});
await ev('wake();players[1].yaw=-.52;caption=0;frame(performance.now()+25)');await shot('split');
console.log('split',await ev('[state,players.length,players[0].cam.aspect,players[1].cam.aspect,document.querySelector("#fatal").hidden]'));
}catch(e){console.error(e);process.exitCode=1}finally{await b.close()}})()
