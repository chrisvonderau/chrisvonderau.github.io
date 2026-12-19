const held=new Set(),presses=new Set(),pressed=k=>presses.has(k),down=k=>held.has(k);
let historyPads={},padEdges=[],axisEdges=[],drivers='',timerNav=0,previousNav='',frame=0;
function useDevice(pad){if(usingPad!==pad){usingPad=pad;readyTitle()}}
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','Escape'].includes(e.code))e.preventDefault();
 held.add(e.code);if(e.repeat)return;
 useDevice(false);presses.add(e.code);if(e.code==='KeyF')full();if(e.code==='KeyM')toggleAudio()
});
addEventListener('keyup',e=>held.delete(e.code));
addEventListener('resize',()=>{if($('survey'))survey(mode==='map'||mode==='replay')});
function lostFocus(){held.clear();presses.clear();if(mode==='drive')show('pause')}
addEventListener('blur',lostFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)lostFocus()});
function padsNow(){
 let prev=devices[0]?.index,prev2=devices[1]?.index;
 try{devices=Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected!==false)}catch(e){devices=[]}
 if(mode==='drive'&&((prev!==undefined&&devices[0]?.index!==prev)||(crew&&prev2!==undefined&&devices[1]?.index!==prev2))){show('pause');toast('Controller disconnected. Reconnect or switch to keyboard.')}
 if(devices.length!==padCount){padCount=devices.length;readyTitle()}
 padEdges=[];let after={};
 for(let [i,p] of devices.entries()){
 let values=Array.from(p.buttons,b=>b.pressed||b.value>.46);
 padEdges[i]=values.map((v,j)=>v&&!historyPads[p.index]?.[j]);
 if(padEdges[i].some(Boolean)||(!usingPad&&p.axes.some(a=>abs(a)>.45)&&i===0)){useDevice(true);if(!audio)audioOn()}
 after[p.index]=values
 }
 historyPads=after
}
function val(b,i=0){let q=devices[i]?.buttons[b];return q?Math.max(q.value||0,q.pressed&&!q.value?1:0):0}
function axis(a,i=0){let v=devices[i]?.axes[a]||0;return Math.sign(v)*clamp((abs(v)-.15)/.85)}
const tap=(b,i=0)=>!!padEdges[i]?.[b],either=(b)=>tap(b)||crew&&tap(b,1);
function rumble(l,r,t){
 if(!profile.rumble)return;
 try{let a=devices[0]?.vibrationActuator;if(a?.playEffect)a.playEffect('dual-rumble',{duration:t,startDelay:0,strongMagnitude:clamp(l),weakMagnitude:clamp(r)})?.catch(()=>{})}catch(e){}
}
function nav(){
 let a=axis(0),b=axis(1),move=val(12)||b<-.54?'up':val(13)||b>.54?'down':val(14)||a<-.56?'left':val(15)||a>.56?'right':'';
 let repeat=move&&(move!==previousNav||timerNav<clock);
 if(repeat)timerNav=clock+(move===previousNav?.19:.42);previousNav=move;
 if(pressed('Escape')||tap(1)||mode==='pause'&&either(9)||mode==='map'&&(either(8)||pressed('Tab'))){back();return}
 if(pressed('ArrowDown')||pressed('KeyS')||repeat&&move==='down')setFocus(focus+1);
 if(pressed('ArrowUp')||pressed('KeyW')||repeat&&move==='up')setFocus(focus-1);
 if(pressed('ArrowLeft')||pressed('KeyA')||repeat&&move==='left')action(-1);
 if(pressed('ArrowRight')||pressed('KeyD')||repeat&&move==='right')action(1);
 if(pressed('Enter')||pressed('Space')||tap(0)||tap(9)&&mode!=='pause')action();
 else if(tap(3)&&['career','free','title'].includes(mode))subPage('guide')
}
function inputState(dt){
 if(pressed('Escape')||either(9)){show('pause');return}
 if(pressed('Tab')||either(8)){show('map');return}
 if(pressed('Space')||either(0)||crew&&pressed('KeyU'))deploy();
 if(pressed('KeyV')||either(11))toggleCamera();
 if(pressed('KeyG')||tap(10))queueCross();
 if(pressed('KeyP')||either(3)||crew&&pressed('KeyO'))takePhoto();
 if(pressed('KeyC')||tap(2)){game.track=false;game.cam=(game.cam+1)%3;game.look=game.lookY=0;ping(422)}
 if(pressed('KeyR')||either(12)||crew&&pressed('KeyN'))selectProbe();
 if(pressed('KeyT')||tap(13))recover();
 if(pressed('KeyE')||either(1))exitMode();
 if(crew&&(tap(2,1)||pressed('KeyH'))){
 let q=game.spot;q.pin=q.pin&&dist(q,q.pin)<8?null:{x:q.x,z:q.z};ping(900,.13);
 if(q.pin)say('Waypoint marked. Follow the blue arrow.',2.5,true,'SPOTTER')
 }
 const key=(a,b)=>Number(down(a))-Number(down(b));
 let steer=axis(0),pan=axis(2),tilt=axis(3);
 if(crew&&Math.hypot(axis(2,1),axis(3,1))>.1){pan=axis(2,1);tilt=axis(3,1)}
 return {turn:clamp(steer+key('KeyD','KeyA'),-1,1),gas:Math.max(val(7),down('KeyW')||down('ArrowUp')?1:0),
 stop:Math.max(val(6),down('KeyS')||down('ArrowDown')?1:0),boost:val(5)>.4||down('ShiftLeft')||down('ShiftRight'),brakeTurn:val(4)>.4||down('KeyQ'),pan:pan+key('ArrowRight','ArrowLeft'),tilt:tilt+(crew?0:key('KeyK','KeyI')),
 px:axis(0,1)+key('KeyL','KeyJ'),pz:axis(1,1)+key('KeyK','KeyI')}
}
function tick(now){
 let dt=clamp((now-frameTime)/1000,0,.12);clock+=dt;frameTime=now;
 try{
 padsNow();
 if(mode==='drive'){
 let input=inputState(dt);
 if(input){if(slowFocus()){game.focusLeft=Math.max(0,game.focusLeft-dt);dt*=.26}else if(!game.track)game.focusLeft=Math.min(4,game.focusLeft+dt*.48);let steps=Math.ceil(dt*70);for(let j=0;j<steps&&mode==='drive';j++)step(dt/steps,input);if(mode==='drive'){renderDrive(dt);audioUpdate()}}
 }else if(!busy){
 nav();if(mode==='garage'&&rig)drawGarage(dt);if(['map','replay'].includes(mode)&&frame%3===0)survey(true)
 }
 }catch(e){problem(e)}
 presses.clear();frame++;requestAnimationFrame(tick)
}
show('title');requestAnimationFrame(tick);
