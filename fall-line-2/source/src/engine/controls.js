import {clamp,smooth} from './terrain.js';
import {GRABS} from './physics.js';
import {createFeedback} from './feedback.js';
import {ACTIONS,DEFAULT_BINDINGS,aliases,normalizeBindings,validBinding} from './bindings.js';

const axis=n=>clamp(n,-1,1);
const stick=n=>Math.sign(n)*clamp((Math.abs(n)-.13)/.87);
// Even slight sideways pressure can add an unwanted half-turn over a long
// flight. Ease out of a single-axis move into a deliberate diagonal. Apply
// this to each air control separately, before combining devices or keys.
function airAxis(value,other){
  const v=Math.abs(value),cross=Math.abs(other);
  if(v<=.25*cross)return 0;
  return v>=.50*cross?value:value*smooth(.25*cross,.50*cross,v);
}
const commands=new Set(['camera','guide','pause','retry','restart','sound','help','rewind']);
const menuKeys=new Set(['Enter','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
const mapKeys=new Set(['Equal','Minus','NumpadAdd','NumpadSubtract','Digit0','KeyL']);
const lensKeys=new Set(['BracketLeft','BracketRight','Equal','Minus','Digit0']);
const launches=new Set(['left','right','tuck','jump']);
export function createControls(canvas,api,host=globalThis){
  const {document,navigator}=host;
  const rumble=createFeedback();
  const keys=new Set(),touch=new Set(),pointers=new Map();
  const actions=new Map(),codes={},blocked=new Set(),blockedAxes=new Set();
  let source,bindings,waiting=null,suspended=false;
  let queued=false,padQueued=false,pad=null,previous=[],lastDevice='keyboard';
  let sample;
  const pointing={steer:0,lean:0,spin:0,flip:0,yaw:0,pitch:0};
  const look={yaw:0,pitch:0};
  const current=()=>api.playing();
  // Build both directions once per immutable binding change. Store held
  // physical codes so lifting one of two brake keys leaves the other down.
  function updateBindings(){
    const raw=api.bindings?.()||DEFAULT_BINDINGS;
    if(raw===source)return;
    source=raw;
    bindings=normalizeBindings(raw);
    actions.clear();
    for(const action of ACTIONS){
      codes[action]=[bindings.keyboard[action],...aliases(bindings,action)];
      for(const code of codes[action])actions.set(code,action);
    }
  }
  const held=code=>keys.has(code);
  const k=action=>+codes[action].some(held);
  const pressure=i=>pad?.buttons[i]?.value||+!!pad?.buttons[i]?.pressed;
  const rawAxis=i=>stick(pad?.axes[i]||0);
  function suppressHeld(){
    // A menu confirm or capture must not also charge a pop, select a grab
    // or pause the new run. Wait for each held button to return to rest.
    for(let i=0;i<16;i++)if(pressure(i)>.1)blocked.add(i);
  }
  function clear(){
    rumble.stop();
    keys.clear();touch.clear();
    for(const [id,{node}] of pointers){
      unpress(node);
      if(node.hasPointerCapture?.(id))node.releasePointerCapture(id);
    }
    pointers.clear();
    queued=padQueued=false;
    waiting=null;
    suppressHeld();
    for(const key in pointing)pointing[key]=0;
    look.yaw=look.pitch=0;
  }
  function capture(device,action){
    clear();
    if(Object.hasOwn(DEFAULT_BINDINGS,device)&&Object.hasOwn(DEFAULT_BINDINGS[device],action))
      waiting={device,action};
    return !!waiting;
  }
  function captured(value){
    const {device,action}=waiting;
    clear();
    api.capture?.(device,action,value);
  }
  function interrupt(){
    if(suspended)return;
    suspended=true;
    if(waiting)captured(null);
    else clear();
    for(let i=0;i<4;i++)if(rawAxis(i))blockedAxes.add(i);
    api.blur?.();
  }
  function resume(){if(!document.hidden)suspended=false;}
  function key(e){
    if(suspended)return;
    if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing){
      keys.clear();queued=false;return;
    }
    const code=e.code;
    if(waiting){
      e.preventDefault();
      if(e.repeat)return;
      lastDevice='keyboard';
      if(code==='Escape')captured(null);
      else if(waiting.device==='keyboard'&&validBinding('keyboard',waiting.action,code))captured(code);
      return;
    }
    if(e.target.tagName==='INPUT'&&e.target.id!=='seek'&&code!=='Escape')return;
    updateBindings();
    const active=current(),view=api.view?.(),action=actions.get(code);
    const navigation=!active&&(menuKeys.has(code)||(view==='inspect'||view==='trails')&&mapKeys.has(code)
      ||view==='photo'&&lensKeys.has(code));
    if(e.repeat){
      if(action||navigation)e.preventDefault();
      return;
    }
    lastDevice='keyboard';
    if(active&&action&&!commands.has(action)){
      e.preventDefault();
      keys.add(code);
      if(action==='jump')queued=true;
      return;
    }
    // Send canonical commands to the app. Navigation is always physical,
    // including the map shortcuts and Space to confirm or hold a replay.
    let command;
    if(code==='Escape'||navigation)command=code;
    else if(commands.has(action)||view==='gate'&&launches.has(action))
      command=DEFAULT_BINDINGS.keyboard[action];
    if(!command)return;
    const handled=api.key(command);
    if(handled||active&&action)e.preventDefault();
    if(handled&&!active&&current()&&view==='gate'&&launches.has(action)&&action!=='jump'
      &&(!navigation||code==='ArrowUp'&&action==='tuck'))keys.add(code);
  }
  host.addEventListener('keydown',key);
  host.addEventListener('keyup',e=>keys.delete(e.code));
  host.addEventListener('blur',interrupt);
  host.addEventListener('pagehide',interrupt);
  host.addEventListener('focus',resume);
  host.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',()=>document.hidden?interrupt():resume());
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  function down(e){
    const gate=api.view?.()==='gate';
    if((!current()&&!gate)||waiting||suspended)return;
    const control=e.target.closest?.('[data-control]');
    const mouse=e.pointerType==='mouse';
    let name=control?.dataset.control;
    if(gate&&e.target===canvas)name='look';
    if(!name&&e.target===canvas&&mouse)name=e.button===2?'look':'stick';
    if(!name)return;
    e.preventDefault();
    lastDevice=mouse?'mouse':'touch';
    const node=control||canvas;
    node.setPointerCapture(e.pointerId);
    node.classList.add('pressed');
    pointers.set(e.pointerId,{name,node,x:e.clientX,y:e.clientY,mouse});
    touch.add(name);
    if(name==='jump')queued=true;
  }
  function move(e){
    const state=pointers.get(e.pointerId);
    if(!state)return;
    const {node,x,y,name,mouse}=state;
    const r=mouse||api.view?.()==='gate'?Math.max(90,host.innerWidth*.125):Math.min(61,host.innerHeight*.087);
    const u=axis((e.clientX-x)/r),v=axis((y-e.clientY)/r);
    if(name==='stick'){
      pointing.steer=stick(u);pointing.lean=stick(v);
    }else if(name==='look'){
      pointing.yaw=u*1.18;pointing.pitch=v*.86;
    }else if(name==='air'){
      pointing.spin=stick(u);pointing.flip=stick(-v);
    }else return;
    if(!mouse)node.style.setProperty('--move','translate('+u*26+'px,'+(-v*26)+'px)');
  }
  function unpress(node){
    node.classList.remove('pressed');
    node.style.removeProperty('--move');
  }
  function up(e){
    const state=pointers.get(e.pointerId);
    if(!state)return;
    const {name,node}=state;
    pointers.delete(e.pointerId);
    if(!Array.from(pointers.values()).some(p=>p.node===node))unpress(node);
    if(Array.from(pointers.values()).some(p=>p.name===name))return;
    if(name==='stick')pointing.steer=pointing.lean=0;
    if(name==='look')pointing.yaw=pointing.pitch=0;
    if(name==='air')pointing.spin=pointing.flip=0;
    touch.delete(name);
  }
  host.addEventListener('pointerdown',down);
  host.addEventListener('pointermove',move);
  host.addEventListener('pointerup',up);
  host.addEventListener('pointercancel',up);
  host.addEventListener('lostpointercapture',up);
  const pressed=i=>!blocked.has(i)&&!!pad?.buttons[i]?.pressed;
  const trigger=i=>blocked.has(i)?0:pressure(i);
  const moved=i=>blockedAxes.has(i)?0:rawAxis(i);
  function poll(){
    const prior=pad;
    try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected);}
    catch{pad=null;}
    if(!pad||prior?.index!==pad.index||prior?.id!==pad.id){
      previous=[];blocked.clear();blockedAxes.clear();padQueued=false;
    }
    if(!pad)return;
    if(suspended){
      suppressHeld();
      for(let i=0;i<4;i++)if(rawAxis(i))blockedAxes.add(i);
      return;
    }
    for(const i of blocked)if(pressure(i)<=.1)blocked.delete(i);
    for(const i of blockedAxes)if(!rawAxis(i))blockedAxes.delete(i);
    const held=Array.from({length:16},(_,i)=>pressed(i));
    held.push(moved(1)<-.52,moved(1)>.52,moved(0)<-.52,moved(0)>.52);
    const before=previous,edge=i=>held[i]&&!before[i];
    previous=held;
    if(held.some(Boolean)||trigger(6)>.1||trigger(7)>.1||[0,1,2,3].some(i=>Math.abs(moved(i))>.1))lastDevice='pad';
    if(waiting){
      if(waiting.device==='pad'){
        for(let i=0;i<16;i++)if(edge(i)){captured(i);break;}
      }else if(edge(1))captured(null);
      return;
    }
    updateBindings();
    const b=bindings.pad;
    if(current()){
      if(edge(b.pause))api.key('Escape');
      else if(edge(b.guide))api.key('KeyG');
      else if(edge(b.camera))api.key('KeyC');
      if(current()&&edge(b.jump))padQueued=true;
    }else{
      if(edge(0)||edge(9))api.key('Enter');
      else if(edge(1))api.key('Escape');
      else if(edge(12)||edge(16))api.key('ArrowUp');
      else if(edge(13)||edge(17))api.key('ArrowDown');
      else if(edge(14)||edge(18))api.key('ArrowLeft');
      else if(edge(15)||edge(19))api.key('ArrowRight');
      else if(edge(b.camera))api.key('KeyC');
      else if(edge(b.guide))api.key('KeyG');
      else if(edge(2))api.key('KeyC');
      else if(edge(3))api.key('KeyG');
    }
  }
  function read(settings) {
    if(suspended||waiting)return {steer:0,lean:0,brake:0,jump:false,spin:0,flip:0,grab:''};
    updateBindings();
    const b=bindings.pad;
    const jump=!!(queued||padQueued||k('jump')||touch.has('jump')||pressed(b.jump));
    queued=padQueued=false;
    const steer=axis((k('right')-k('left')+pointing.steer+moved(0))*settings.steering);
    const lean=axis(k('tuck')-k('back')+pointing.lean-moved(1)+trigger(b.tuck));
    const brake=Math.max(k('brake'),+touch.has('brake'),trigger(b.brake));
    const x=moved(2),y=moved(3);
    const spin=axis(k('spinRight')-k('spinLeft')+airAxis(pointing.spin,pointing.flip)+airAxis(x,y));
    const flip=axis(k('backflip')-k('front')+airAxis(pointing.flip,pointing.spin)+airAxis(y,x))*(settings.invert?-1:1);
    let grab=k('mute')?'mute':k('shifty')?'shifty':'';
    for(const name of GRABS)if(held(bindings.keyboard[name])||touch.has(name)||pressed(b[name]))grab=name;
    // A long coast or a held brake normally has thousands of identical ticks.
    // The recorder can retain this immutable sample without cloning each one.
    if(!sample||!Object.is(sample.steer,steer)||!Object.is(sample.lean,lean)||!Object.is(sample.brake,brake)||
       !Object.is(sample.spin,spin)||!Object.is(sample.flip,flip)||sample.jump!==jump||sample.grab!==grab)
      sample=Object.freeze({steer,lean,brake,jump,spin,flip,grab});
    return sample;
  }
  function gaze(dt){
    const stick=api.view?.()==='gate'&&!touch.has('look')&&!suspended&&!waiting;
    const yaw=stick?moved(2)*1.18:pointing.yaw;
    const pitch=stick?-moved(3)*.86:pointing.pitch;
    const follow=1-Math.exp(-dt*(yaw||pitch?17:10));
    look.yaw+=(clamp(yaw,-1.01,1.01)-look.yaw)*follow;
    look.pitch+=(pitch-look.pitch)*follow;
    return look;
  }
  function feedback(s,events,active){
    if(!active||lastDevice!=='pad'||suspended||!pad)rumble.stop();
    else rumble.play(pad,s,events,performance.now());
  }
  return {clear,poll,read,capture,pointing,gaze,feedback,device:()=>lastDevice};
}
