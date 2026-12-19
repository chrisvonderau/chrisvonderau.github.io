const {chromium}=require("playwright");
async function check(fn,w=1280,h=720,auto=false){
 let b=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),headless:true,args:['--single-process','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-webgl','--disable-gpu-compositing','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio']});
 try{
 let p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(35000);
 p.on('console',e=>console.log('console',e.type(),e.text().slice(0,1600)));p.on('pageerror',e=>console.log('FAULT',String(e),e.stack?.slice(0,800)));
 async function shot(name){await p.screenshot({path:'qa/'+name+'.jpg',type:'jpeg',quality:92,timeout:65000})}
 let ev=s=>p.evaluate(s);
 await p.addInitScript(man=>{
 window.testDevices=[];Object.defineProperty(navigator,'getGamepads',{value:()=>testDevices});
 if(man){window.requestAnimationFrame=(fn)=>{window.nextTick=fn;return 1}}
 },!auto);
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);
 await ev('Promise.all([art,document.fonts.ready])');await fn({ev,shot,p});
 }finally{await b.close()}
}
module.exports=check;
