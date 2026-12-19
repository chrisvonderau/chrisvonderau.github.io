const {chromium}=require("playwright");(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--single-process','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-webgl','--disable-gpu-compositing','--disable-gpu-rasterization','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
let p=await b.newPage({viewport:{width:1200,height:720}});p.setDefaultTimeout(16000);
p.on('console',e=>console.log('console',e.type(),e.text().slice(0,900)));p.on('pageerror',e=>{process.exitCode=1;console.log('FAULT',String(e),e.stack?.slice(0,600))});
async function shot(name){await p.screenshot({path:'qa/'+name+'.jpg',type:'jpeg',quality:91,timeout:45000})}
const go=()=>p.goto('http://127.0.0.1:8381/');
const ev=s=>p.evaluate(s);
await go();await p.waitForTimeout(400);await shot('main');
await ev('saved={stage:1};home()');
for(let [name,width,height] of [['m1',390,844],['m2',844,390],['desk',1440,850]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(180);await shot(name);
 console.log(name,await ev("['title','h1','items'].map(q=>{let o=document.querySelector(q==='h1'?q:'#'+q);let r=o.getBoundingClientRect();return [q,r.x,r.width,o.scrollWidth,o.clientWidth]})"))}
await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.keyboard.press('Enter');console.log('prompt',await ev('state'));
}catch(e){console.error(e);process.exitCode=1}finally{await b.close()}})()
