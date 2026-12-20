const keys=new Set(),held=new Map();
let previous=[],axisHold='',repeatAt=0,pausedByLoss=false;
function clearDrive(){held.clear();keys.clear();for(let k in drive)drive[k]=0;for(let el of controls.children)el.classList.remove('hot')}
function pause(){
 if(mode==='play'||mode==='count'){resumeMode=mode;quiet();panel('pause')}
 else if(mode==='pause')panel(resumeMode);else if(mode==='replay')exitClip()
}
function action(k){
 if(mode==='replay'){if(k)exitClip();return}
 if(k==='pause'){pause();return}
 if(mode!=='play')return;
 if(k==='reset'){race.penalty+=2;recover();award(cfg.event===1||goTour?'Back on line   +2s':'Back on line')}
 if(k==='cam'){cfg.cam=(cfg.cam+1)%3;storeProfile();toast(cameras[cfg.cam]+' camera',1)}
 if(k==='jump')drive.jump=.16
}
function inputType(pad){
 if(usePad===pad)return;
 usePad=pad;hints();controls.hidden=!(menu.hidden&&mode!=='replay'&&touch&&!pad)
}
addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return;
 let k=e.code;
 if(!/^Arrow|^Key[WASDEQIKRC]|^Enter|^Space|^Escape|^KeyP|^Backspace/.test(k))return;
 e.preventDefault();if(e.repeat||booting)return;
 unlock();keys.add(k);inputType(false);
 if(mode==='replay'){if(['Escape','Space','Enter','KeyC','Backspace'].includes(k))exitClip();return}
 if(mode==='result'&&k==='KeyC'){watch();return}
 if(menu.hidden)action(({KeyC:'cam',Escape:'pause',KeyP:'pause',Space:'jump',KeyR:'reset'})[k]);
 else if(k==='KeyP'&&mode==='pause')pause();
 else{let m=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Enter:'a',Space:'a',Escape:'b',Backspace:'b'})[k];if(m)navigate(m)}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch')touch=true;unlock();inputType(false);if(mode==='replay'){exitClip();return}if(touch&&menu.hidden)controls.hidden=false
},true);
addEventListener('blur',()=>{clearDrive();if(menu.hidden)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&menu.hidden)pause();timeLast=0});
for(let [key,label,x,y,cl] of [['left','◀',0,0,'left'],['right','▶',1,0,'left'],['brake','BRAKE',0,1,'left'],['tuck','TUCK',0,0,''],['jump','JUMP',1,0,''],['grab','GRAB',1,1,''],['flip','FLIP',0,1,''],['pause','Ⅱ',.56,0,'top'],['cam','VIEW',-.56,0,'top']]){
 let b=document.createElement('button');controls.append(b);b.className=cl;b.textContent=label;b.dataset.control=key;b.setAttribute('aria-label',key);
 b.style.setProperty('--x',x);b.style.setProperty('--y',y);
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,key);b.classList.add('hot');action(key)};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{held.delete(e.pointerId);b.classList.remove('hot')}
}
function poll(){
 let gp;try{gp=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected!==false)}catch{}
 if(!!gp!==!!gamepad){
  if(!gp){previous=[];if(mode==='replay')exitClip();else if(menu.hidden&&usePad)pause();inputType(false)}
  gamepad=gp;hints()
 }
 gamepad=gp;
 let analog=i=>gp?.buttons[i]?.value||Number(!!gp?.buttons[i]?.pressed),on=i=>analog(i)>.34,down=i=>on(i)&&!previous[i];
 let axis=i=>{let a=gp?.axes[i]||0;return Math.sign(a)*clamp((abs(a)-.14)/.86)};
 let x=axis(0),y=axis(1),hat=on(12)||y<-.6?'up':on(13)||y>.6?'down':on(14)||x<-.6?'left':on(15)||x>.6?'right':'';
 if(gp){
  if(gp.buttons.some((b,i)=>down(i))||abs(x)>.3||abs(y)>.3){inputType(true);if(!ac)unlock()}
  if(mode==='replay'){if([0,1,3,9].some(down))exitClip()}
  else if(mode==='result'&&down(3))watch();
  else if(menu.hidden){
   if(down(9)||down(1))pause();
   else for(let [i,k] of [[0,'jump'],[2,'reset'],[3,'cam']])if(down(i))action(k)
  }else if(down(9)&&mode==='pause')pause();
  else if(down(0))navigate('a');
  else if(down(1))navigate('b');
  else if(hat&&(hat!==axisHold||clock>=repeatAt)){navigate(hat);repeatAt=clock+(hat!==axisHold?.43:.194)}
  previous=gp.buttons.map((b,i)=>on(i))
 }
 axisHold=hat;
 let t=Array.from(held.values()),hit=(a,...b)=>Number(t.includes(a)||b.some(k=>keys.has(k)));
 drive.turn=clamp(x+Number(on(15))-Number(on(14))+hit('right','ArrowRight','KeyD')-hit('left','ArrowLeft','KeyA'),-1,1);
 drive.tuck=max(analog(7),hit('tuck','ArrowUp','KeyW'));
 drive.brake=max(analog(6),hit('brake','ArrowDown','KeyS'));
 drive.grab=on(4)||hit('grab','KeyQ')?-1:on(5)||hit('other','KeyE')?1:0;
 drive.flip=clamp(axis(3)+hit('flip','KeyK')-hit('front','KeyI'),-1,1)
}
let lastDraw=-1;
function frame(ts){
 let dt=timeLast?clamp((ts-timeLast)*.001,0,.095):.016;timeLast=ts;
 clock+=dt;poll();
 if(clock>notice&&$('toast').textContent)$('toast').textContent='';
 let steps=Math.ceil(dt*110);
 for(let j=0;j<steps;j++)physics(dt/steps);
 mix();
 if(menu.hidden||clock-lastDraw>.038){drawWorld(menu.hidden?dt:0);drawHUD();lastDraw=clock}
 requestAnimationFrame(frame)
}
async function boot(){
 try{
  let canvas=$('world');
  renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:cfg.quality!==0,alpha:false});
  renderer.shadowMap.type=T.PCFShadowMap;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(menu.hidden)pause();toast('Graphics interrupted • reconnecting',60)});
  canvas.addEventListener('webglcontextrestored',()=>{setupMountain(cfg.hill);homeMenu();toast('Graphics restored')});
  setupMountain(cfg.hill);
  await Promise.all([...loaders,document.fonts.load('700 40px Barlow'),document.fonts.ready]);
  panel('home',2);drawWorld(0);$('boot').hidden=true;booting=false;requestAnimationFrame(frame)
 }catch(err){console.error(err);$('boot').querySelector('span').textContent='Unable to load 3D. Try a browser with WebGL 2 enabled.'}
}
boot();
