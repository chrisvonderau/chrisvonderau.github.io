// Two controllers, one keyboard (whole or shared) and a pair of thumbs.
// `live` is read by the HUD so button prompts always match what is in the player's hands.
export const live={touch:false,touchShown:false,full:false,views:1,device:['keys','keysR']};

const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const html=()=>document.documentElement;
const shellOpen=()=>html().classList.contains('shell-open');
const blank=()=>({steer:0,lean:0,brake:0,jump:false,boost:false,spin:0,flip:0,grab:''});
const axis=(v,dead=.15)=>{const a=Math.abs(v||0);return a<dead?0:Math.sign(v)*Math.pow((a-dead)/(1-dead),1.35)};
const trigger=v=>v<.06?0:clamp((v-.06)/.9,0,1);

export function createInput(canvas,options={}){
 const keys=new Set(),slots=[-1,-1],now=[null,null],was=[{},{}],stale=[true,true],soft=[0,0];
 const touch=(navigator.maxTouchPoints>0||'ontouchstart' in window)&&(matchMedia('(any-pointer:coarse)').matches||'ontouchstart' in window);
 let last=touch?'touch':'keys',queued=null,current=null,dir='',again=0,clock=performance.now();
 live.touch=touch;

 // ---------------------------------------------------------------- keyboard
 const typing=e=>/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||'');
 const menuKeys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Enter:'ok',NumpadEnter:'ok',Space:'ok',Backspace:'back',Escape:'pause',KeyP:'pause',KeyT:'camera1',Slash:'camera2',KeyG:'full'};
 const owned=new Set([...Object.keys(menuKeys),'ShiftLeft','ShiftRight','Comma','Period','KeyQ','KeyE','KeyR','KeyF','KeyZ','KeyX','KeyC','KeyV','KeyB']);
 const down=e=>{
  if(typing(e)||e.metaKey||e.ctrlKey||e.altKey)return;
  if(owned.has(e.code))e.preventDefault();
  last='keys';
  const cmd=menuKeys[e.code];
  if(cmd&&(!e.repeat||/^(up|down|left|right)$/.test(cmd)))queued=cmd;
  keys.add(e.code)
 };
 const up=e=>{
  if(!typing(e)&&owned.has(e.code))e.preventDefault();
  // macOS swallows key-ups while Command is held.
  if(e.key==='Meta')keys.clear();else keys.delete(e.code)
 };
 const lift=()=>{thumb.rest?.();for(const b of Object.values(buttons))b.release()},drop=()=>{keys.clear();lift()};
 addEventListener('keydown',down);addEventListener('keyup',up);
 addEventListener('blur',drop);addEventListener('pagehide',drop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)drop()});
 const k=(...c)=>c.some(q=>keys.has(q));
 function grabKeys(){
  if(k('KeyC')&&k('KeyX'))return 'japan';
  return k('KeyZ')?'safety':k('KeyX')?'spread':k('KeyC')?'mute':k('KeyV')?'tail':k('KeyB')?'daffy':''
 }
 // A key is all or nothing, so ease the edge in over a tenth of a second.
 function ease(i,target,dt){const rate=target?8.5:12,d=target-soft[i];soft[i]+=clamp(d,-rate*dt,rate*dt);if(Math.abs(soft[i])<.001)soft[i]=0;return soft[i]}
 function readKeys(half,i,dt){
  const o=blank();let left,right;
  if(half==='all'){
   left=k('KeyA','ArrowLeft');right=k('KeyD','ArrowRight');
   o.lean=k('KeyW','ArrowUp')?1:0;o.brake=k('KeyS','ArrowDown')?1:0;o.jump=k('Space','Enter');o.boost=k('ShiftLeft','ShiftRight');
   o.grab=grabKeys();o.spin=(k('KeyE')?1:0)-(k('KeyQ')?1:0);o.flip=(k('KeyR')?1:0)-(k('KeyF')?1:0)
  }else if(half==='left'){
   left=k('KeyA');right=k('KeyD');o.lean=k('KeyW')?1:0;o.brake=k('KeyS')?1:0;o.jump=k('Space');o.boost=k('ShiftLeft');
   o.grab=k('KeyQ')&&k('KeyE')?'mute':k('KeyQ')?'safety':k('KeyE')?'spread':'';o.flip=o.brake
  }else{
   left=k('ArrowLeft');right=k('ArrowRight');o.lean=k('ArrowUp')?1:0;o.brake=k('ArrowDown')?1:0;o.jump=k('Enter','NumpadEnter');o.boost=k('ShiftRight');
   o.grab=k('Comma')&&k('Period')?'mute':k('Comma')?'safety':k('Period')?'spread':'';o.flip=o.brake
  }
  o.steer=ease(i,(right?1:0)-(left?1:0),dt);if(!o.spin)o.spin=(right?1:0)-(left?1:0);
  return o
 }

 // ------------------------------------------------------------- controllers
 function readPads(){
  let raw=[];try{raw=[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected&&p.buttons.length>9)}catch(_){}
  for(let i=0;i<2;i++)if(!raw.some(p=>p.index===slots[i]))slots[i]=-1;
  for(const p of raw)if(!slots.includes(p.index)){const s=slots.indexOf(-1);if(s>=0)slots[s]=p.index}
  // A lone pad always belongs to player one.
  if(slots[0]<0&&slots[1]>=0){slots[0]=slots[1];slots[1]=-1;was[0]=was[1];now[0]=now[1]}
  for(let i=0;i<2;i++){
   const p=raw.find(q=>q.index===slots[i]);
   if(!p){now[i]=null;was[i]={};continue}
   const b=n=>!!(p.buttons[n]&&(p.buttons[n].pressed||p.buttons[n].value>.4)),v=n=>p.buttons[n]?.value||0;
   const x=clamp(p.axes[0]||0,-1,1),y=clamp(p.axes[1]||0,-1,1),fresh=!now[i];
   was[i]=now[i]||{};
   now[i]={pad:p,lx:axis(x),ly:axis(y,.22),rx:axis(clamp(p.axes[2]||0,-1,1),.22),ry:axis(clamp(p.axes[3]||0,-1,1),.22),
    a:b(0),b:b(1),x:b(2),y:b(3),lb:b(4),rb:b(5),lt:trigger(v(6)),rt:trigger(v(7)),view:b(8),start:b(9),dl:b(14),dr:b(15),
    up:b(12)||y<-.6,down:b(13)||y>.6,left:b(14)||x<-.6,right:b(15)||x>.6};
   if(fresh)was[i]={...now[i]};   // whatever was held while plugging in is not a press
   const n=now[i];if(n.a||n.b||n.x||n.y||n.start||n.lx||n.ly||n.rt||n.up||n.down)last='pad'
  }
 }
 const edge=(i,n)=>!!(now[i]?.[n]&&!was[i][n]),any=n=>edge(0,n)||edge(1,n);
 function drivePad(i){
  const n=now[i],o=blank();if(!n)return o;
  o.steer=n.dl?-1:n.dr?1:n.lx;o.lean=n.rt;o.brake=n.lt;o.jump=n.a;o.boost=n.x||n.rb;
  const rs=n.rx||n.ry;
  o.spin=rs?n.rx:o.steer;o.flip=rs?n.ry:n.ly;
  o.grab=n.lb&&n.y?'japan':n.lb&&n.b?'tail':n.b?'safety':n.y?'spread':n.lb?'mute':n.rb?'daffy':'';
  return o
 }

 // ------------------------------------------------------------------- touch
 const thumb={id:null,x:0,y:0,ox:0,oy:0,armed:0},buttons={};
 let pane=null,knob=null,ring=null,shown=null;
 if(touch){buildTouch();addEventListener('pointerdown',e=>{if(e.pointerType==='touch')last='touch'},{capture:true,passive:true})}
 function buildTouch(){
  pane=document.createElement('div');pane.className='tc';pane.hidden=true;
  pane.innerHTML=`<div class="tc-zone"></div><div class="tc-ring"><i></i></div>
   <button class="tc-btn tc-pop" type="button" aria-label="Pop"><b>POP</b><small>hold, let go</small></button>
   <button class="tc-btn tc-boost" type="button" aria-label="Boost"><b>BOOST</b></button>
   <button class="tc-btn tc-grab" type="button" aria-label="Grab"><u class="n">Method</u><u class="w">Mute</u><u class="s">Tail</u><b>GRAB</b></button>
   <button class="tc-pause" type="button" aria-label="Pause"><i></i><i></i></button>`;
  document.body.append(pane);
  ring=pane.querySelector('.tc-ring');knob=ring.firstElementChild;
  const zone=pane.querySelector('.tc-zone'),R=58;
  const rest=()=>{thumb.id=null;thumb.x=thumb.y=0;ring.classList.remove('on');ring.style.cssText='';knob.style.transform=''};thumb.rest=rest;
  zone.addEventListener('pointerdown',e=>{
   if(thumb.id!==null)return;e.preventDefault();last='touch';
   thumb.id=e.pointerId;thumb.ox=e.clientX;thumb.oy=e.clientY;thumb.x=thumb.y=0;thumb.moved=true;
   try{zone.setPointerCapture(e.pointerId)}catch(_){}
   ring.classList.add('on');ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px';ring.style.bottom='auto'
  });
  zone.addEventListener('pointermove',e=>{
   if(e.pointerId!==thumb.id)return;
   let dx=e.clientX-thumb.ox,dy=e.clientY-thumb.oy;const l=Math.hypot(dx,dy);
   // The base follows a thumb that wanders, so full lock is never out of reach.
   if(l>R){const g=(l-R)/l;thumb.ox+=dx*g;thumb.oy+=dy*g;dx=e.clientX-thumb.ox;dy=e.clientY-thumb.oy;ring.style.left=thumb.ox+'px';ring.style.top=thumb.oy+'px'}
   thumb.x=clamp(dx/R,-1,1);thumb.y=clamp(dy/R,-1,1);knob.style.transform=`translate(${dx}px,${dy}px)`
  });
  for(const t of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(t,e=>{if(e.pointerId===thumb.id)rest()});
  const button=(name,move)=>{
   const n=pane.querySelector('.tc-'+name),b=buttons[name]={on:false,id:null,n,dir:''};
   b.release=()=>{b.on=false;b.id=null;b.dir='';n.classList.remove('on');n.dataset.dir=''};
   n.addEventListener('pointerdown',e=>{e.preventDefault();last='touch';b.on=true;b.id=e.pointerId;b.x=e.clientX;b.y=e.clientY;n.classList.add('on');try{n.setPointerCapture(e.pointerId)}catch(_){}});
   if(move)n.addEventListener('pointermove',e=>{if(e.pointerId!==b.id)return;const dx=e.clientX-b.x,dy=e.clientY-b.y;if(Math.hypot(dx,dy)>20){b.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'w':'e'):dy<0?'n':'s';n.dataset.dir=b.dir}});
   for(const t of ['pointerup','pointercancel','lostpointercapture'])n.addEventListener(t,e=>{if(e.pointerId===b.id)b.release()})
  };
  button('pop');button('boost');button('grab',true);
  pane.querySelector('.tc-pause').addEventListener('click',e=>{e.preventDefault();queued='pause';last='touch'});
  // Safari: no double-tap zoom, no callout, no rubber band while riding.
  const stop=e=>{if(e.cancelable)e.preventDefault()};
  for(const t of ['touchstart','touchmove','touchend','contextmenu','dblclick','selectstart'])pane.addEventListener(t,e=>{if(!e.target.closest('.tc-pause'))stop(e)},{passive:false});
  canvas?.addEventListener('touchmove',stop,{passive:false});
  document.addEventListener('gesturestart',stop,{passive:false})
 }
 function readTouch(t){
  const o=blank(),x=axis(thumb.x,.12),y=axis(thumb.y,.28);
  o.steer=x;o.lean=y<0?-y:0;o.brake=y>0?y:0;o.jump=!!buttons.pop?.on;o.boost=!!buttons.boost?.on;o.spin=x;
  // Tucking into a jump must not become a front flip: flips wait until the thumb has been back to the middle.
  if(thumb.pop&&!o.jump){thumb.until=t+4000;thumb.ready=!y}
  thumb.pop=o.jump;if(!y)thumb.ready=true;
  if(thumb.ready&&t<(thumb.until||0))o.flip=y;
  const g=buttons.grab;if(g?.on)o.grab={n:'spread',w:'mute',s:'tail',e:'daffy'}[g.dir]||'safety';
  return o
 }

 // -------------------------------------------------------------------- frame
 const merge=(a,b)=>{const o={...a};for(const n of ['steer','lean','brake','spin','flip'])if(Math.abs(b[n])>Math.abs(o[n]))o[n]=b[n];o.jump=a.jump||b.jump;o.boost=a.boost||b.boost;o.grab=a.grab||b.grab;return o};
 const pads=()=>(now[0]?1:0)+(now[1]?1:0);
 function command(t){
  let c=queued;queued=null;
  const n=[now[0],now[1]].find(p=>p&&(p.up||p.down||p.left||p.right)),d=!n?'':n.up?'up':n.down?'down':n.left?'left':'right';
  if(d&&(d!==dir||t>again)){again=t+(d!==dir?360:115);c=c||d}
  dir=d;
  if(any('a'))c='ok';if(any('b'))c='back';if(any('start'))c='pause';
  if(edge(0,'view'))c='camera1';else if(edge(1,'view'))c='camera2';
  return c
 }
 function deviceOf(i){
  const n=pads();
  if(live.views<2)return i?'keysR':last==='pad'&&!n?(touch?'touch':'keys'):last;
  if(now[i])return 'pad';
  if(touch&&(n||!i&&last!=='keys'))return 'touch';
  return n?'keys':i?'keysR':'keysL'
 }
 return {
  touch,
  poll(views=1){
   const t=performance.now(),dt=clamp((t-clock)/1000,0,.05);clock=t;
   readPads();current=command(t);live.views=Math.max(1,views|0);
   const n=pads(),out=[],open=shellOpen();
   if(live.views<2){
    let o=readKeys('all',0,dt);if(now[0])o=merge(o,drivePad(0));if(now[1])o=merge(o,drivePad(1));if(touch)o=merge(o,readTouch(t));out.push(o)
   }else if(n>1)out.push(drivePad(0),drivePad(1));
   else if(n===1){let o=readKeys('all',1,dt);if(touch)o=merge(o,readTouch(t));out.push(drivePad(0),o)}
   else{let o=readKeys('left',0,dt);if(touch)o=merge(o,readTouch(t));out.push(o,readKeys('right',1,dt))}
   // The press that closed a menu must not also pop, boost or grab.
   for(let i=0;i<out.length;i++){
    if(open){out[i]=blank();stale[i]=true}
    else if(stale[i]){const o=out[i];if(!o.jump&&!o.boost&&!o.grab)stale[i]=false;else{o.jump=o.boost=false;o.grab=''}}
   }
   const show=touch&&views>0&&!open&&n<live.views&&(last!=='keys'||n===1);
   if(show!==shown){shown=show;if(pane)pane.hidden=!show;if(!show)lift()}
   if(show)buttons.boost.n.classList.toggle('full',live.full);
   live.touchShown=!!show;live.device[0]=deviceOf(0);live.device[1]=deviceOf(1);
   return out
  },
  menu:()=>current,
  padCount:pads,
  held(n){return n==='back'?!!(now[0]?.b||now[1]?.b)||k('Backspace','Escape'):!!(now[0]?.a||now[1]?.a)||k('Enter','Space')},
  device:(i=0)=>deviceOf(i),
  lastDevice:()=>last,
  rumble(i,strong=.5,weak=.5,ms=150){
   if(options.rumble===false)return;
   const p=now[i]?.pad;if(!p)return;
   try{
    const a=p.vibrationActuator;
    if(a?.playEffect)a.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:clamp(strong,0,1),weakMagnitude:clamp(weak,0,1)})?.catch?.(()=>{});
    else p.hapticActuators?.[0]?.pulse?.(clamp(Math.max(strong,weak),0,1),ms)?.catch?.(()=>{})
   }catch(_){}
  }
 }
}
