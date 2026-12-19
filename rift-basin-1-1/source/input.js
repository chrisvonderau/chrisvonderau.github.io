let held=new Set(),pushed=new Set(),dx=0,dy=0,modePad=false,padMode=false,padState={},slots=[],touching=matchMedia('(pointer: coarse)').matches,stick={x:0,z:0},drag=null,padNavTime=0;
function padList(){try{return [...navigator.getGamepads()].filter(p=>p&&p.connected!==false&&p.buttons.length>=10)}catch{return []}}
function setGamePads(){let pads=padList();slots=players.length===2&&pads.length<2?[null,pads[0]?.index]:pads.map(a=>a.index)}
function buzz(p,power,duration){if(!opts.rumble||!p)return;let pad=padList().find(o=>o.index===slots[p.i]);try{pad?.vibrationActuator?.playEffect('dual-rumble',{duration,strongMagnitude:power,weakMagnitude:power*.67,startDelay:0})?.catch(()=>{})}catch{}}
function clearInputs(){held.clear();pushed.clear();dx=dy=0;stick.x=stick.z=0;drag=null}
function lockMouse(){if(document.pointerLockElement||touching||padMode)return;try{R.domElement.requestPointerLock()?.catch(()=>{})}catch{}}
function padInputMode(use){if(padMode!==use){padMode=use;if(!$('screen').hidden)padLabel()}}
function menuInput(code){
 if(code==='ArrowDown'||code==='KeyS')selectAt(uiIndex+1);
 if(code==='ArrowUp'||code==='KeyW')selectAt(uiIndex-1);
 if(code==='Enter'||code==='Space')choose(uiIndex);
 if(code==='Escape'&&menuBack)menuBack();
 if((code==='ArrowLeft'||code==='ArrowRight')&&rows[uiIndex]?.[3]!==undefined)choose(uiIndex,code==='ArrowLeft'?-1:1)
}
function key(code){
 if(state==='loading')return;
 if(state==='finale'){if(['Space','Escape','Enter'].includes(code))endFinale();return}
 if(state==='intro'){if(['Space','Escape','Enter'].includes(code))wake();return}
 if(state!=='play'){if(code==='KeyM'&&state==='map'||code==='Tab'&&state==='pack')resume();else menuInput(code);return}
 switch(code){case 'Escape':case 'KeyP':pause();break;case 'KeyM':fieldMap();break;case 'Tab':packMenu();break;default:held.add(code);pushed.add(code)}
}
addEventListener('keydown',e=>{if(e.metaKey||e.altKey||e.ctrlKey)return;if(['Space','Tab','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Enter'].includes(e.code))e.preventDefault();if(e.repeat)return;
 unlock();padInputMode(false);if(e.code==='F11')return;if(e.code==='KeyG'){fullscreen();return}key(e.code)});
addEventListener('keyup',e=>held.delete(e.code));
addEventListener('blur',()=>{clearInputs();if(state==='play')pause('Window inactive')});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state==='play'&&!padMode&&!touching)pause()});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointerdown',e=>{
 unlock();if(e.pointerType==='touch'){touching=true;if(state==='play')$('touch').hidden=false}padInputMode(false);
 if(state==='finale'){endFinale();return}if(state==='intro'){wake();return}if(state!=='play'||e.target.closest('button'))return;
 if(e.pointerType!=='touch'&&!document.pointerLockElement){lockMouse();drag={id:e.pointerId,x:e.clientX,y:e.clientY};return}
 if(e.pointerType==='touch')drag={id:e.pointerId,x:e.clientX,y:e.clientY};else key(e.button===2?'Aim':'Fire')
});
addEventListener('pointerup',e=>{held.delete(e.button===2?'Aim':'Fire');if(drag?.id===e.pointerId)drag=null});
addEventListener('pointermove',e=>{if(state!=='play')return;
 if(document.pointerLockElement){dx+=e.movementX*.0021;dy-=e.movementY*.0021}
 else if(drag?.id===e.pointerId){dx+=(e.clientX-drag.x)*.005;dy-=(e.clientY-drag.y)*.005;drag.x=e.clientX;drag.y=e.clientY}
});
function axis(s){return Math.sign(s||0)*pow(clamp((abs(s||0)-.15)/.85),1.44)}
function pollPads(){
 const pads=padList(),arr={};let handled=false;
 if(players.length&&state==='play'&&slots.slice(0,players.length).some(s=>s!=null&&!pads.some(a=>a.index===s))){slots=[];pause('Controller disconnected')}
 for(let pad of pads){
 let prev=padState[pad.index]||[],btn=pad.buttons.map(b=>b.pressed||b.value>.35),press=i=>btn[i]&&!prev[i],a=pad.axes;
 let nav=btn[12]||a[1]<-.62?'ArrowUp':btn[13]||a[1]>.62?'ArrowDown':btn[14]||a[0]<-.74?'ArrowLeft':btn[15]||a[0]>.74?'ArrowRight':'';
 if(btn.some(Boolean)||nav||abs(a[2])>.3)padInputMode(true);
 if(state==='play'&&players.length===1&&slots[0]!==pad.index&&(btn.some(Boolean)||nav))slots[0]=pad.index;
 if(!handled){
 let code='';
 if(state!=='play'&&state!=='intro'){code=press(0)||press(9)?'Enter':press(1)?'Escape':nav&&(!prev.nav||nav!==prev.nav||performance.now()>padNavTime)?nav:''}
 else code=state==='intro'&&(press(0)||press(9))?'Enter':press(9)?'Escape':press(8)?'KeyM':press(13)?'Tab':'';
 if(code){handled=true;padNavTime=performance.now()+255;key(code)}
 }
 btn.nav=nav;padState[pad.index]=btn;if(!handled)arr[pad.index]={a,btn,edge:btn.map((k,i)=>k&&!prev[i])}
 }
 for(let i in padState)if(!pads.some(p=>p.index==i))delete padState[i];
 return arr
}
addEventListener('gamepadconnected',()=>{if(active)setGamePads();padInputMode(true);padLabel()});addEventListener('gamepaddisconnected',()=>{padLabel();if(state==='play')pause('Controller disconnected')});
function readInput(i,arr){
 let {a=[],btn=[],edge=[]}=arr[slots[i]]||{},k=n=>i===0&&held.has(n),tap=n=>i===0&&pushed.has(n);
 return {x:axis(a[0])+Number(k('KeyD'))-k('KeyA')+(i?0:stick.x),z:-axis(a[1])+Number(k('KeyW'))-k('KeyS')+(i?0:stick.z),
 yaw:(axis(a[2])+Number(k('ArrowRight'))-k('ArrowLeft'))*2.53,pitch:(-axis(a[3])+Number(k('ArrowUp'))-k('ArrowDown'))*1.83,mx:i?0:dx,my:i?0:dy,
 run:k('ShiftLeft')||k('ShiftRight')||btn[4]||btn[10]||!i&&hypot(stick.x,stick.z)>1.22,
 aim:k('Aim')||k('KeyZ')||btn[6],fire:tap('Fire')||tap('KeyF')||edge[7],crouch:tap('KeyC')||edge[1],jump:tap('Space')||edge[0],focus:tap('KeyR')||edge[11],use:tap('KeyE')||edge[2],lure:tap('KeyQ')||edge[3],med:tap('KeyH')||edge[12],light:tap('KeyL')||edge[5]}
}
function touchSetup(){
 for(let [title,code,x,y] of [['','stick',-22,46],['USE','KeyE',25,94],['FIRE','Fire',87,52],['JUMP','Space',24,35],['LURE','KeyQ',89,112],['LOW','KeyC',151,54],['+ KIT','KeyH',151,114],['LAMP','KeyL',-21,156],['TURN','KeyR',-81,156],['AIM','Aim',24,154],['Ⅱ','Escape',20,-12],['MAP','KeyM',76,-12],['PACK','Tab',132,-12]]){
 let b=document.createElement('button');b.style[x<0?'left':'right']=abs(x)+'px';b.style[y<0?'top':'bottom']=abs(y)+'px';b.textContent=title;
 let move=e=>{if(code==='stick'){let r=b.getBoundingClientRect();stick.x=clamp((e.clientX-r.left-50)/39,-1.4,1.4);stick.z=clamp((r.top+50-e.clientY)/39,-1.4,1.4)}};
 if(code==='stick')b.id=code;
 b.onpointerdown=e=>{e.stopPropagation();unlock();b.setPointerCapture(e.pointerId);move(e);if(code!=='stick')key(code)};
 b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))move(e)};
 b.onpointerup=b.onpointercancel=()=>{if(code==='stick')stick={x:0,z:0};held.delete(code)};
 $('touch').appendChild(b)}
}
