// Rendering cadence is measured between actual game animation callbacks.
// Neither the fixed-step clock nor a repeated display of a frame is counted.
const lateTolerance=.34;
class RacePace {
 constructor(){
   this.target=60;this.fast=0;this.quick=0;this.start()
 }
 start(){
   this.hz=0;this.label='Sampling…';this.stable=0;this.strain=0;this.slow=0;this.resetWindow()
 }
 resetWindow(){
   this.frames=0;this.elapsed=0;this.late=0;this.above=0
 }
 observe(dt){
   // Learn the high-refresh path even in a still menu, before racing.
   this.fast=dt<.0098?min(14,this.fast+1):max(0,this.fast-2);
   this.quick=dt<.01395?min(14,this.quick+1):max(0,this.quick-2);
   if(this.fast>=9)this.target=120;
   else if(this.quick>=11&&this.target<90)this.target=90
 }
 raceFrame(dt,current,automatic){
   this.frames++;this.elapsed+=dt;
   if(dt>(1+lateTolerance)/this.target)this.late++;
   if(dt<.014)this.above++;
   if(this.elapsed<.998)return current;
   const hz=this.hz=this.frames/this.elapsed;
   this.label=hz.toFixed(1)+' FPS  ·  '+(1000/hz).toFixed(1)+' ms';
   // A system power or display change can take a 120 Hz screen down
   // to a stable 60. Stop trading away resolution on the capped display.
   this.slow=this.target>60&&this.above<2&&hz>52?this.slow+1:0;
   if(this.slow>=3){this.target=60;this.slow=this.stable=this.strain=0;this.resetWindow();return current}
   if(this.target===120&&hz>75&&hz<94&&this.fast===0&&this.above>this.frames*.83)this.target=90;
   // A long callback followed by a short one can hit the same frame
   // budget. Count only the overrun still present after the full window.
   // Each late interval costs at least lateTolerance of one target frame.
   const overrun=max(0,this.elapsed*this.target-this.frames);
   const late=min(this.late,overrun/lateTolerance)/this.frames;
   const ratio=hz/this.target;
   this.resetWindow();
   if(!automatic||this.slow){
     this.stable=this.strain=0;return current
   }
   // Avoid resizing the canvas for one missed beat. Use two consecutive
   // windows for small deficits and act now if throughput falls sharply.
   const strained=ratio<.943||late>.075;
   this.strain=strained?this.strain+1:0;
   this.stable=ratio>=.974&&!strained?this.stable+1:0;
   const down=ratio<.71?.121:ratio<.874?.072:this.strain>=2?(late>.127?.072:.037):0;
   const up=this.stable>=5?.034:0;
   if(up)this.stable=0;
   return clamp(current+up-down,.662,1)
 }
}
const pace=new RacePace();
const playStats=createPlayStats();


const canvas=el('game'),heldKeys=new Set(),pulses=new Set();
const wheel=new MotionWheel(wheelChanged),thumbs=new TouchWheel(key=>pulses.add(key));
const keyboard={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'gas',ArrowUp:'gas',Space:'drift',ShiftLeft:'nitro',ShiftRight:'nitro',KeyN:'nitro',KeyE:'item',KeyQ:'objection',Enter:'objection'};
let last=0,accum=0,clock=0,menuFrame=-1,changed=true,quality=1,pressedTouch=false,seed=117,resizePending=true;
const drags=new Map();let distanceStart=0;
const cleanInput=()=>{thumbs.clear();pulses.clear();heldKeys.clear();for(const k of [...heldTwo,...pulseTwo])k.clear();drags.clear();distanceStart=0;$$('.pressed').forEach(b=>b.classList.remove('pressed'))};
const duoKeys=[{KeyA:'left',KeyD:'right',KeyW:'gas',Space:'drift',ShiftLeft:'nitro',KeyE:'item',KeyQ:'objection'},
 {ArrowLeft:'left',ArrowRight:'right',ArrowUp:'gas',ArrowDown:'drift',ShiftRight:'nitro',Slash:'nitro',Period:'item',Enter:'objection'}];
const splitMode=()=>G.race?.views?.length>1&&(G.screen==='race'||G.screen==='paused')?(opt.split?'cols':'rows'):'';
const heldTwo=[new Set(),new Set()],pulseTwo=[new Set(),new Set()];
const easyDrive=r=>r.level===0;
function inputState(){
 const r=G.race,auto=opt.auto||easyDrive(r);
 if(r.views.length>1)return r.views.map((v,i)=>{
   const on=k=>heldTwo[i].has(k)||pulseTwo[i].has(k),p=pads.drive(i)||{};
   if(p.reset&&r.countdown<=0&&!v.a.done&&!v.a.out)respawn(v,true);
   return {steer:(on('right')?1:0)-(on('left')?1:0)||p.steer||0,gas:auto||on('gas')||!!p.gas,drift:on('drift')||!!p.drift,nitro:on('nitro')||!!p.nitro,nitroTap:pulseTwo[i].has('nitro')||!!p.nitroTap,item:on('item')||!!p.item,objection:on('objection')||!!p.objection}
 });
 const held=key=>thumbs.held(key)||heldKeys.has(key)||pulses.has(key);
 const tilt=wheel.read(),pa=pads.drive(0),pb=pads.drive(1),either=k=>!!(pa?.[k]||pb?.[k]);
 if(either('reset')&&r.countdown<=0&&!r.finish&&!r.a.out)respawn(r,true);
 if(G.touch&&wheel.mode!=='stick')wheelBar(el('tiltHUD'),wheel.mode==='tilt'?tilt:thumbs.value);
 return [{steer:(held('right')?1:0)-(held('left')?1:0)||(wheel.mode==='tilt'?tilt:thumbs.value)||pa?.steer||pb?.steer||0,gas:auto||held('gas')||either('gas')||(G.touch&&thumbs.held('drift')),drift:held('drift')||either('drift'),nitro:held('nitro')||either('nitro'),nitroTap:pulses.has('nitro')||either('nitroTap'),item:held('item')||either('item'),objection:held('objection')||either('objection')}]
}
// A fold changes the available area even without changing the model.
// Read layout on entry and resize only, never during normal orbit frames.
function measureGarage(){
 const o=visual.orbit,w=innerWidth,h=innerHeight;
 o.room=null;o.inspectArea=null;
 if(h<=0||G.screen!=='inspect'&&(G.screen!=='home'||w>h))return;
 const bounds=id=>el(id).getBoundingClientRect();
 const inset=max(5,h*.011);
 if(G.screen==='inspect'){
   const top=$('.inspectTop').getBoundingClientRect().bottom+inset;
   const bottom=$('#inspect .choose').getBoundingClientRect().top-inset;
   if(bottom-top>h*.31)o.inspectArea={top:top/h,bottom:bottom/h};
   return
 }
 const top=max(bounds('signature').bottom,bounds('specs').bottom,bounds('turn').bottom)+inset;
 const bottom=min(bounds('colors').top,$('#modelInfo .choose').getBoundingClientRect().top)-inset;
 if(bottom-top>h*.15)o.room={top:top/h,bottom:bottom/h}
}
function resize(){
 if(!visual)return;
 const g=visual.gpu,w=max(innerWidth,2),h=max(innerHeight,2),race=!!G.race;
 const fixed=opt.quality===1,low=opt.quality===2;
 const budget=G.touch?(pace.target>=110?1.17:pace.target>60?1.42:1.76):pace.target>=110?1.84:2.25;
 const maxPixels=(race?(fixed?3.62:low?.89:budget):(fixed?4.25:low?1.51:3.36))*1e6;
 const scale=min(devicePixelRatio||1,G.touch?(race?2:2.4):2.1,sqrt(maxPixels/(w*h)))*(race&&!fixed&&!low?quality:1);
 const aa=low||race&&!fixed&&(G.touch||pace.target>=100||quality<.86)?0:4;
 if(race){G.race.forceFull=fixed;G.race.narrowHud=w<420}
 g.resize(w*scale,h*scale,aa,splitMode());
 measureGarage();fitPodium();resizePending=false;changed=true
}
function invalid(){resizePending=true;changed=true}
function screen(key){
 const was=splitMode();cleanInput();court?.clear();
 G.screen=key;if(key!=='race')el('objection').hidden=true;Nav.clear();if(was!==splitMode())invalid();G.sheet='';el('dialog').hidden=true;trackMotion();
 el('garage').hidden=key!=='home';el('inspect').hidden=key!=='inspect';
 el('hud').hidden=!(key==='race'||key==='paused');
 el('afterRace').hidden=key!=='results';
 el('boot').hidden=key!=='boot';
 if(key==='home')playStats.show('garage');
 if(visual){
   visual.orbit.inspect=key==='inspect';
   if(key==='home'){
     visual.orbit.turn=0;visual.orbit.inverted=false;
   }
   if(key==='home'||key==='inspect')measureGarage()
 }
 changed=true;
 if(key!=='results')last=0;
 accum=key==='race'?fixedStep*.5:0;
 if(key==='race')pace.resetWindow();
}
function selectCar(i,way=1){
 i=mod(i,cars.length);for(let n=0;n<cars.length&&!carOpen(i);n++)i=mod(i+way,cars.length);
 opt.car=i;opt.paint=0;updateGarage(true);persist();
 const o=visual.orbit;if(G.screen!=='inspect'){o.angle=o.goal-.28;o.alt=.386}
 changed=true
}
function home(){
 const demo=G.race?.demo;
 if(G.race)visual.leaveRace();
 G.race=G.reel=G.post=null;screen('home');updateGarage(!!demo);
 Object.assign(visual.orbit,{angle:.826,goal:.826,alt:.386,zoom:1,inspect:false});invalid();audioEngine.frame(null,false)
}
function showBoot(str){
 screen('boot');$('#boot p').textContent=str
}
function start(){
 if(!visual)return;
 if(G.post)audioEngine.frame(null,false);
 G.post=G.reel=null;
 audioEngine.prepare(opt.course);
 showBoot('Building '+courseTitle(opt.course)+'…');
 requestAnimationFrame(()=>requestAnimationFrame(function loadCourse(){
   // A device can suspend WebGL between the loading message and the
   // second animation frame. Do not allocate or advance the race seed yet.
   if(visual.gpu.g.isContextLost()){requestAnimationFrame(loadCourse);return}
   try{
     const route=getRoute(opt.course,G.reverse);
     let ghost=opt.mode===1?local.get('g'+courseKey(opt.course),null):null;
     if(ghost&&(!Array.isArray(ghost.data)||!ghost.data.every(Number.isFinite)||!Number.isFinite(ghost.best)))ghost=null;
     const plan=G.plan?.story?storyPlan(G.plan.chapter):G.daily?dailyPlan():quickPlan();G.plan=plan;
     if(visual.car?.car.id!==opt.car||visual.car.car.paint!==selectedCar().paint)visual.select(selectedCar());
     const race=startRace(route,selectedCar(),opt.mode,plan?.story?will.level:opt.level,ghost,seed++,plan);
     if(G.daily)race.level=1;
     race.assist=[race.level===0||opt.assist,race.level===0||opt.assist];
     race.deferPlaces=true;G.reel=new RaceReel();
     G.race=race;visual.loadRace(race);
     quality=1;pace.start();screen('race');audioEngine.sample('startgrid',.6);Voice.warm(race);resize();createHUD(race);
     audioEngine.frame(race,true);document.activeElement?.blur()
   }catch(e){panic(e)}
 }))
}
function pause(){
 if(G.screen!=='race'||G.race?.finish)return;
 Voice.hush();
 if(G.race.a.spray)stopJet(G.race.a);
 G.race.pressed.nitro=false;
 screen('paused');audioEngine.frame(G.race,false);pauseSheet();if(pads.count)Nav.ensure()
}
function resume(){
 if(!G.race)return;screen('race');createHUD(G.race);resize();audioEngine.frame(G.race,true)
}
function showUndertray(on){
 const o=visual.orbit,button=el('turnCar');
 o.inverted=on;
 button.setAttribute('aria-pressed',String(on));
 button.textContent=on?'View body':'View chassis'
}
function doAction(key,node=null){
 const id=Number(node?.dataset.id);
 if(key!=='sound'&&key!=='set')audioEngine.event(['prev','next','car','paint','track','mode'].includes(key)?'choose':'ui');
 switch(key){
   case 'start':case 'restart':start();break;
   case 'title':showTitle();break;
   case 'story1':startStory(false);break;
   case 'story2':startStory(true);break;
   case 'quick1':quickGarage(false);break;
   case 'quick2':quickGarage(true);break;
   case 'caseFile':el('title').hidden=true;caseFile();break;
   case 'bench':chooseBench(id);break;
   case 'chapter':will.race===9||id<=will.race?(Story.close(),el('title').hidden=true,playChapter(id)):0;break;
   case 'resetWill':if(node.dataset.sure){Object.assign(will,blankWill());will.seen=null;will.intro=false;saveWill();Story.close();showTitle()}else{node.dataset.sure='1';node.textContent='Really? Tap again'}break;
   case 'storyGo':storyGo();break;
   case 'storyOn':storyOn();break;
   case 'storyLevel':pickLevel(will.two);break;
   case 'storyExit':Story.close();showTitle();break;
   case 'storyCar':G.pickFor='story';openCars();break;
   case 'verdict':verdictSheet();break;
   case 'daily':dailyStart();break;
   case 'credits':creditsSheet();break;
   case 'mate':mateSheet();break;
   case 'mateToggle':opt.mate=!opt.mate;persist();mateSheet();mateLabel();break;
   case 'cheatToggle':opt.cheat=!opt.cheat;persist();mateSheet();break;
   case 'duo':opt.duo=id;persist();mateSheet();mateLabel();break;
   case 'car2':opt.car2=id;persist();mateSheet();mateLabel();break;
   case 'talkOn':Story.next();break;
   case 'talkSkip':Story.skip();break;
   case 'pause':pause();break;
   case 'places':case 'summary':if(G.post?.ready){skipReel();showBoard(key==='summary')}break;
   case 'watch':playReel();break;
   case 'skip':skipReel();break;
   case 'shot':if(G.post?.view)nextShot(id);break;
   case 'home':if(G.daily){home();dailyEnd();showTitle()}else if(G.plan?.story){home();el('garage').hidden=true;clauseSheet()}else home();break;
   case 'resume':resume();break;
   case 'restore':if(G.race?.countdown<=0)respawn(G.race,true);resume();break;
   case 'close':closeSheet();break;
   case 'sound':opt.sound=!opt.sound;updateGarage();audioEngine.event('ui');persist();break;
   case 'full':try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(document.webkitFullscreenElement)document.webkitExitFullscreen();else{const d=document.documentElement;if(d.requestFullscreen)d.requestFullscreen().catch(()=>{});else d.webkitRequestFullscreen?.()}}catch(_){}break;
   case 'inspect':screen('inspect');visual.orbit.zoom=1;showUndertray(false);break;
   case 'undertray':showUndertray(!visual.orbit.inverted);break;
   case 'resetView':showUndertray(false);Object.assign(visual.orbit,{angle:.83,goal:.83,alt:.386,zoom:1});break;
   case 'settings':settingsSheet();trackMotion();break;
   case 'statsInfo':statsSheet();break;
   case 'statsChoice':playStats.choose(!playStats.enabled());break;
   case 'showFps':G.showFps=!G.showFps;settingsSheet();break;
   case 'listen':audioEngine.preview(opt.course);break;
   case 'controller':wheel.choose(node.dataset.control);break;
   case 'center':wheel.center();break;
   case 'help':helpSheet();break;
   case 'set':{
     const name=node.dataset.key;opt[name]=typeof opt[name]==='boolean'?!opt[name]:id;
     persist();audioEngine.set(opt.sound,opt.music);if(!opt.voice||!opt.sound)Voice.hush();audioEngine.event('ui');settingsSheet();
     if(!G.race)updateGarage();
     if(name==='quality'){quality=1;invalid()}break
   }
   case 'prev':selectCar(opt.car-1,-1);break;
   case 'next':selectCar(opt.car+1);break;
   case 'cars':openCars();break;
   case 'family':openCars(id);break;
   case 'modes':openModes();break;
   case 'tracks':openTracks();break;
   case 'atlas':openAtlas(id);break;
   case 'direction':
     if(!!id!==G.reverse){G.reverse=!!id;updateGarage();openTracks()}
     break;
   case 'car':if(!carOpen(id))break;selectCar(id);closeSheet();if(G.pickFor==='story'){G.pickFor='';clauseSheet()}break;
   case 'track':opt.course=id;updateGarage();persist();closeSheet();break;
   case 'mode':opt.mode=id;updateGarage();persist();closeSheet();break;
   case 'paint':opt.paint=id;updateGarage(true);persist();break
 }
 changed=true
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(b){
   audioEngine.unlock();audioEngine.set(opt.sound,opt.music);
   doAction(b.dataset.act,b);if(e.detail)b.blur()
 }else if(e.target===el('dialog')&&G.sheet!=='pause')closeSheet()
});
document.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.code;
 if(G.screen!=='results'&&['Space','ArrowUp','ArrowLeft','ArrowRight'].includes(k)&&!G.sheet)e.preventDefault();
 if(e.repeat)return;
 audioEngine.unlock();audioEngine.set(opt.sound,opt.music);
 if(!el('scene').hidden){
   if(['Space','Enter'].includes(k)){e.preventDefault();if(Story.choices())Nav.press();else Story.next()}
   else if(k==='Escape')Story.skip();
   else if(Story.choices()&&k.startsWith('Arrow')){e.preventDefault();Nav.move(k==='ArrowLeft'?-1:k==='ArrowRight'?1:0,k==='ArrowUp'?-1:k==='ArrowDown'?1:0)}
   return
 }
 if(!el('title').hidden&&!G.sheet){
   if(k.startsWith('Arrow')){e.preventDefault();Nav.move(k==='ArrowLeft'?-1:k==='ArrowRight'?1:0,k==='ArrowUp'?-1:k==='ArrowDown'?1:0)}
   else if(k==='Enter'&&!e.target.closest?.('button')){e.preventDefault();Nav.press()}
   return
 }
 if(G.screen==='results'){if(G.post?.suspended)wake();if(k==='Enter'&&!el('boardView').hidden){e.preventDefault();$('#boardPanel .hot')?.click();return}resultKeys(e);return}
 if(k==='Escape'||k==='KeyP'){
   if(G.sheet==='pause')resume();
   else if(G.sheet)closeSheet();else if(G.screen==='inspect')home();else if(G.screen==='race')pause();else if(G.screen==='home')showTitle();
   return
 }
 if(G.sheet){
   if(k==='Enter'&&G.sheet==='pause'){e.preventDefault();resume()}
   return
 }
 if(G.screen==='home'||G.screen==='inspect'){
   if(k==='Enter'&&G.screen==='home'&&!e.target.closest('button')){e.preventDefault();doAction('start')}
   if(k==='ArrowLeft'||k==='KeyA')doAction('prev');
   if(k==='ArrowRight'||k==='KeyD')doAction('next');
   if(k==='KeyH')doAction('help');
   return
 }
 if(G.screen!=='race')return;
 if(k==='KeyR'&&!G.race.finish&&G.race.countdown<=0)respawn(G.race,true);
 if(G.race.views.length>1){
   duoKeys.forEach((m,i)=>{const a=m[k];if(a){heldTwo[i].add(a);if(a==='nitro'||a==='item'||a==='objection')pulseTwo[i].add(a);e.preventDefault()}});return
 }
 const a=keyboard[k];
 if(a){heldKeys.add(a);if(a==='nitro'||a==='item'||a==='objection')pulses.add(a);e.preventDefault()}
});
window.addEventListener('keyup',e=>{if(keyboard[e.code])heldKeys.delete(keyboard[e.code]);duoKeys.forEach((m,i)=>{if(m[e.code])heldTwo[i].delete(m[e.code])})});
window.addEventListener('pointerdown',e=>{
 if(G.post?.suspended&&!document.hidden)wake();
 if(e.pointerType==='touch'&&!G.touch){
   G.touch=true;
   if(!touchDevice&&!local.get('config'))opt.auto=true;
   if(G.screen==='race')createHUD(G.race)
 }
 const b=e.target.closest('[data-hold]');
 if(b&&G.screen==='race'){
   e.preventDefault();audioEngine.unlock();thumbs.begin(e,b);return
 }
 if(!visual||e.target!==canvas||G.sheet||!['home','inspect'].includes(G.screen))return;
 if(e.button>0)return;
 canvas.setPointerCapture(e.pointerId);
 drags.set(e.pointerId,[e.clientX,e.clientY]);if(drags.size===2)distanceStart=dist2(...drags.values())
});
function dist2(a,b){return hypot(a[0]-b[0],a[1]-b[1])}
window.addEventListener('pointermove',e=>{
 thumbs.move(e);
 if(!drags.has(e.pointerId))return;
 const pos=[e.clientX,e.clientY],old=drags.get(e.pointerId),o=visual.orbit;
 drags.set(e.pointerId,pos);
 if(drags.size>=2&&G.screen==='inspect'){
   const d=dist2(...drags.values());if(distanceStart>0&&d>0)o.zoom=clamp(o.zoom*distanceStart/d,.59,1.52);distanceStart=d
 }else{
   o.goal-=(pos[0]-old[0])*6.5/innerWidth;
   o.alt=clamp(o.alt+(pos[1]-old[1])*1.35/innerHeight,.147,G.screen==='inspect'?1.3:.682)
 }
 changed=true
});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(evt,e=>{
 if(evt==='pointercancel'){
   const key=thumbs.fingers.get(e.pointerId)?.key;
   if(key==='drift'&&thumbs.swipe&&!thumbs.held('nitro'))pulses.delete('nitro');
   else if(key==='nitro'||key==='item')pulses.delete(key);
   if(key==='nitro'&&G.race?.a.spray)stopJet(G.race.a)
 }
 thumbs.end(e.pointerId);
 if(drags.delete(e.pointerId))distanceStart=0
});
canvas.addEventListener('wheel',e=>{if(G.screen!=='inspect')return;e.preventDefault();visual.orbit.zoom=clamp(visual.orbit.zoom*exp(e.deltaY*.001),.59,1.52);changed=true},{passive:false});
function suspend(){
 cleanInput();wheel.stop();if(audioEngine.audition)audioEngine.stopSong();if(G.screen==='race')pause();
 if(G.post)G.post.suspended=true;
 audioEngine.frame(G.race,false)
}
window.addEventListener('blur',suspend);
window.addEventListener('pagehide',suspend);
function wake(){
 if(G.post){
   G.post.suspended=false;
 }
 last=0;trackMotion();invalid()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else wake()});
function changedDisplay(){
 cleanInput();invalid();if(wheel.listening)wheel.center()
}
window.addEventListener('focus',wake);
window.addEventListener('pageshow',wake);
window.addEventListener('resize',changedDisplay);
window.addEventListener('orientationchange',changedDisplay);
window.screen?.orientation?.addEventListener?.('change',changedDisplay);
window.visualViewport?.addEventListener('resize',invalid);
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();suspend();el('boot').hidden=false;$('#boot p').textContent='Restoring graphics…'
});
canvas.addEventListener('webglcontextrestored',()=>{
 try{
   // Only GPU resources were lost. The orbit holds no GL objects. Keep
   // its angles, zoom and partial flip in sync with the inspection button.
   const orbit=visual?.orbit;
   visual=new Visuals(canvas);
   if(orbit)visual.orbit=orbit;
   updateGarage(true);
   if(G.screen!=='boot'){
     if(G.race?.demo)visual.select(G.race.a.car);
     if(G.race)visual.loadRace(G.race);
     if(G.post&&!document.hidden)G.post.suspended=false;
     el('boot').hidden=true
   }
   last=0;invalid()
 }catch(e){panic(e)}
});
function panic(e){
 console.error(e);showBoot(e.message||String(e));$('.loading').hidden=true;
 const b=document.createElement('button');b.className='hot';b.style.cssText='padding:.7em 1em;margin:1em auto';b.textContent='Reload';b.onclick=()=>location.reload();$('#boot>div').appendChild(b)
}
function frameLoop(now){
 try{
   // A resize can arrive one frame before the context-lost event.
   if(document.hidden||!visual||visual.gpu.g.isContextLost()){last=now;requestAnimationFrame(frameLoop);return}
   const raw=last?max(0,(now-last)*.001):0;
   const dt=min(raw,.2),target=pace.target;last=now;
   if(raw>0)pace.observe(raw);
   if(target!==pace.target&&G.screen==='race'&&opt.quality===0)invalid();
   if(resizePending)resize();
   clock+=dt;G.frames++;
   pads.poll();
   if(G.screen==='race'){if((pads.any('start')||pads.any('select'))&&!G.race.finish)pause()}else menuPads(now);
   if(G.screen==='home'&&!el('scene').hidden){requestAnimationFrame(frameLoop);return}
   if(G.sheet==='settings'&&wheel.listening)wheelBar(el('previewWheel'),wheel.read());
   if(G.screen==='home'||G.screen==='inspect'){
     const o=visual.orbit,smoothing=abs(o.goal-o.angle)>.002;
     o.angle=damp(o.angle,o.goal,17.6,min(dt,.048));
     const target=o.inverted?1:0,turning=o.turn!==target;
     if(turning)o.turn=opt.calm?target:clamp(o.turn+(target?1:-1)*dt*1.44);
     if(changed||turning||smoothing||drags.size||(!G.sheet&&clock-menuFrame>(opt.calm?1.2:.031))){
       visual.garage(opt.calm?0:clock);menuFrame=clock;changed=false
     }
   }else if(G.screen==='race'){
     const r=G.race;if(!r)throw Error('Track not loaded');
     const lesson=r.plan?.lesson&&r.views.some(v=>v.law.threat&&v.law.sustained<1);
     G.pace=damp(G.pace??1,lesson?.42:1,9,dt);
     const input=inputState(),waiting=r.countdown>0;accum+=dt*G.pace;
     if(accum>=fixedStep){
       while(accum>=fixedStep){
         simulate(r,input,fixedStep);accum-=fixedStep;
         if(!r.finish)G.reel.capture(r);else break
       }
       pulses.clear();pulseTwo[0].clear();pulseTwo[1].clear()
     }
     if(waiting&&r.countdown===0)playStats.start(r);
     if(raw>0&&!r.finish){
       const prior=pace.target,next=pace.raceFrame(raw,quality,opt.quality===0&&(r.countdown<2.5||r.clock>0));
       if(next!==quality||prior!==pace.target){quality=next;invalid()}
     }
     for(const v of r.views){for(const q of v.events)Voice.court(v,q.type);visual.events(v,audioEngine,opt.calm)}
     if(r.base===undefined&&r.views[0]!==r)visual.events(r,audioEngine,true);
     const cams=visual.drive(r,dt,clock,opt.calm,opt.quality===2?.69:quality);
     if(r.views.length<2)refreshHUD(r);
     court.draw(r,cams,splitMode(),clock);objectButton(r);
     audioEngine.frame(r.views.length>1&&r.views[1].a.v>r.views[0].a.v&&!r.finish?r.views[1]:r.views[0],true);changed=false;
     if(r.finish){playStats.finish(r);endRace(r)}
   }else if(G.screen==='results'&&G.post&&!G.post.suspended){
     finishFrame(dt,clock,opt.quality===2?.69:quality);changed=false
   }else if(G.screen==='paused'&&changed&&G.race){
     visual.drive(G.race,0,clock,opt.calm,quality);changed=false
   }
   requestAnimationFrame(frameLoop)
 }catch(e){panic(e)}
}
function init(){
 try{
   // Landing-page links preview a car and track without writing
   // a preference or replacing an existing personal best on page load.
   const pick=/^#track-([1-9]\d*)$/.exec(location.hash);
   if(pick&&Number(pick[1])<=tracks.length)opt.course=Number(pick[1])-1;
   if(location.hash==='#sun'||location.hash==='#moon'){
     const day=location.hash==='#sun';
     Object.assign(opt,{car:day?16:17,course:day?0:1,paint:0,mode:0});
   }
   if(!carOpen(opt.car)){opt.car=16;opt.paint=0}if(!carOpen(opt.car2))opt.car2=1;
   court=new Court();visual=new Visuals(canvas);resize();updateGarage(true);
   if(location.hash==='#highlights'){previewFinish();return}
   screen('home');showTitle();visual.garage(0);requestAnimationFrame(frameLoop)
 }catch(e){panic(e)}
}
// On a phone the button appears only while there is something to object to.
function objectButton(r){
 const b=el('objection'),q=r.views.length<2&&G.touch&&r.law?.threat;
 if(b.hidden===!!q)b.hidden=!q;
 if(q)b.classList.toggle('gold',q.left<=q.win&&!q.called)
}
// Replaying an old clause leaves the story bookmark where it was.
function playChapter(i){
 G.replay=i;will.mercy=0;clauseSheet()
}
window.addEventListener('gamepadconnected',()=>{pads.poll();if(G.screen!=='race')Nav.ensure()});
requestAnimationFrame(init);
