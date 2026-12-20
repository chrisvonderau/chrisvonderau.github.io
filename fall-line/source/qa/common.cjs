const {chromium}=require('playwright'),path=require('path');
module.exports=async(fn,{manual=true,width=1200,height=700,file=false,mobile=false}={})=>{
 const b=process.env.USE_WEBKIT?await require('playwright').webkit.launch({headless:true}):await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--single-process','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-webgl','--disable-gpu-compositing','--disable-gpu-rasterization','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--mute-audio']});
 try{
 const p=await b.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log('ERR',e.message.slice(0,300),e.stack?.slice(0,400))});
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,120));if(!['log','info'].includes(e.type())&&!e.text().includes('GPU stall'))console.log(e.type(),e.text().slice(0,300))});
 if(manual)await p.addInitScript(()=>{window.requestAnimationFrame=f=>{window.nextTick=f;return 1};window.devices=[]; Object.defineProperty(navigator,'getGamepads',{value:()=>devices});window.step=(ms=34)=>{window._ts=(window._ts||1000)+ms;nextTick(window._ts)};window.newController=i=>({connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false})),index:i,id:'Xbox 360',mapping:'standard'});});
 await p.goto(file?require('url').pathToFileURL(path.resolve('index.html')).href:'http://127.0.0.1:8398/',{timeout:60000});
 await p.evaluate('document.fonts.ready.then(()=>true)');
 const ev=s=>p.evaluate(s);
 const snap=async n=>{await p.screenshot({path:'qa/'+n+'.jpg',quality:90,type:'jpeg',timeout:75000});console.log('saved',n)};
 await fn({ev,p,snap});if(errors.length)throw Error(errors[0].slice(0,200))
 }finally{await b.close()}
};
