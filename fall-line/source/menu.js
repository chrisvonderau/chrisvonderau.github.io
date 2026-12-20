let selection=0,rows=[],resumeMode='play',subFrom='home';
const descriptions=['Find your line. Link gates and tricks for points.','Fastest time wins. Each missed gate adds three seconds.','Take the turquoise jumps. Land spins and grabs for points.','Ride all four mountains. Speed and style both count.'];
const settings={jacket:['Jacket',jackets],stance:['Stance',['Regular','Goofy']],assist:['Carve assist',['Off','On']],ghost:['Best run ghost',['Off','On']],cam:['Camera',cameras],quality:['Graphics',['Eco','High','Ultra']],metric:['Units',['Imperial','Metric']],volume:['Volume',['Mute','Low','Medium','High']],voice:['Radio',['Off','On']],rumble:['Vibration',['Off','On']]};
const emblem='<svg viewBox="0 0 62 32" width="46" height="24" fill="currentColor"><path d="M0 31 23 0l6 8-16 23zm21 0L43 0l19 31H49l-7-13-9 13Z"/></svg>';
function chooser(k,value,title=''){
 return '<div class="row adjust '+k+'" data-item="'+k+'"><button data-shift="-1" aria-label="Previous '+(title||k)+'">‹</button><button data-shift="1" class="value">'+(title?'<small>'+title+'</small>':'')+value+'</button><button data-shift="1" aria-label="Next '+(title||k)+'">›</button></div>'
}
function btn(k,text,primary=''){return '<button data-item="'+k+'" class="row '+primary+'">'+text+'</button>'}
function select(i){
 let a=menu.querySelectorAll('[data-item]');if(!a.length)return;
 selection=(i+a.length)%a.length;rows=Array.from(a,o=>o.dataset.item);
 for(let j=0;j<a.length;j++)a[j].classList.toggle('active',j===selection);
 if(a[selection].closest('.scroll'))a[selection].scrollIntoView({block:'nearest'})
}
function record(){
 let val=cfg.event===3?cfg.record:cfg.best[hill.key+cfg.event];
 return val==null||!val&&cfg.event===3?'—':cfg.event===1?fmt(val):val.toLocaleString('en-US')+' PTS'
}
function panel(k,sel=0){
 mode=k;selection=sel;let raceOn=k==='count'||k==='play';
 menu.hidden=raceOn;controls.hidden=!(raceOn&&touch&&!usePad);
 clearDrive();if(raceOn){menu.innerHTML='';rows=[];return}
 let html='',r=race,meta='',home=k==='home';
 let foot='<footer><span id="hint"></span><span class="edition">WORLD SERIES　 /　 1.0</span></footer>';
 let brand='<header><span class="brand">'+emblem+' VONDERAU GAMES</span><span id="connected"></span></header>';
 if(home){
  html='<div class="wordmark">FALL<span>LINE</span><i></i></div><div class="sub">WORLD SNOWBOARDING</div>'+
  '<div class="strips">'+mountains.map((m,i)=>'<i class="'+(cfg.hill===i?'lit':'')+'"></i>').join('')+'</div>'+
  '<div class="eyebrow">0'+(hill.i+1)+' / 04　 •　 '+hill.region+'</div>'+
  chooser('mountain',hill.name)+'<div class="detail">'+hill.blurb+'</div>'+
  '<div class="stats"><div><small>RUN</small>'+units(hill.len)+'</div><div><small>VERTICAL</small>'+units(hill.len*hill.slope)+'</div><div><small>BEST</small>'+record()+'</div></div>'+
  chooser('event',events[cfg.event],'Mode')+'<p class="desc">'+descriptions[cfg.event]+'</p>'+
  btn('ride','Drop in <span>↗</span>','primary')+'<div class="duo">'+btn('guide','How to ride')+btn('options','Rider & settings')+'</div>';
  meta='<aside><b>'+hill.line+'</b><span>'+hill.range+'　 /　 '+units(hill.alt)+'</span></aside>';sel=sel||sel===0?sel:2
 }else if(k==='pause'){
  html='<div class="eyebrow">'+hill.name+'　 /　 '+events[cfg.event]+'</div><h1>Paused</h1>'+btn('resume','Resume','primary')+btn('restart','Restart run')+chooser('cam',cameras[cfg.cam],'Camera')+chooser('volume',settings.volume[1][cfg.volume],'Audio')+btn('guide','How to ride')+btn('home','Exit to mountains')
 }else if(k==='result'){
  let end=goTour&&cfg.tour===3;
  html='<div class="eyebrow">'+hill.name+'　 /　 '+(goTour?'STAGE '+(cfg.tour+1)+' OF 4':events[cfg.event])+'</div><h1>'+(end?'Tour complete':r.record?'New best':'Run complete')+'</h1>'+
  '<h2>'+(cfg.event===1?fmt(r.time):(goTour?tourPts:r.score).toLocaleString('en-US')+' PTS')+'</h2>'+
  '<div class="results">'+[['Ride time',fmt(r.elapsed)],['Top speed',speedVal(r.peak)+' '+speedUnit()],['Gates',r.hits+' / '+env.gates.length],['Total air',r.airTotal.toFixed(1)+' s'],['Falls',r.falls],['Penalty','+'+r.penalty+' s'],['Style',r.score],...(goTour?[['Stage points',r.total]]:[])].map(([k,m])=>'<div>'+k+'<b>'+m+'</b></div>').join('')+'</div>'+
  btn(goTour&&!end?'advance':'again',goTour&&!end?'Next mountain   ↗':end?'New tour':'Ride again','primary')+btn('home','Mountains')
 }else if(k==='options'){
  html='<div class="eyebrow">BASE CAMP</div><h1>Rider & settings</h1><div class="scroll">'+Object.entries(settings).map(([key,[label,list]])=>chooser(key,list[cfg[key]],label)).join('')+btn('credits','Credits & terrain')+btn('home','Done','primary')+'</div>'
 }else if(k==='guide'){
  html='<div class="eyebrow">FIELD GUIDE</div><h1>How to ride</h1><div class="scroll"><div class="guide">'+
  [['Action','Xbox','Keys'],['Carve / spin','Left stick','← → or A D'],['Tuck / brake','RT / LT','↑ ↓ or W S'],['Ollie','A','Space'],['Grab in air','LB / RB','Q / E'],['Flip in air','Right stick ↕','I / K'],['Reset to line','X','R'],['Camera','Y','C'],['Pause','Menu','Esc']].map(a=>a.map(t=>'<span>'+t+'</span>').join('')).join('')+
  '</div><p>Gravity starts your run. Steer between the flags. Follow turquoise arrows for automatic takeoff, then release the stick as the board lines up. A sideways landing can cost two seconds.</p><p>Touch controls work best in landscape. Hold a turn to spin in midair. Tap the screen once to enable sound if your browser requires it.</p>'+btn('back','Got it','primary')+'</div>'
 }else{
  html='<div class="eyebrow">FALL LINE　 /　 1.0</div><h1>Credits</h1><div class="scroll"><p>Vonderau Games • Original fictional routes. Alta is imagined for snowboarding. The real Alta Ski Area is ski-only. No resort affiliation. Distances and elevations are game values.</p><p>Regional scenery adapted from Mapzen Terrain Tiles • USGS, Copernicus EU-DEM, Open Government Licence – Canada, Land Information New Zealand and the New Zealand Government.</p><p>Poly Haven CC0 skies and surfaces. Three.js under MIT. Barlow Condensed under OFL. Synthetic radio voice generated with Kokoro. Full credits are embedded in this file.</p>'+btn('back','Back','primary')+'</div>'
 }
 menu.className=k;menu.innerHTML=brand+'<main>'+html+'</main>'+meta+foot;
 select(sel);hints()
}
function hints(){
 if(!$('connected'))return;
 $('connected').textContent=gamepad?'●　GAMEPAD CONNECTED':touch?'TOUCH CONTROLS':'KEYBOARD　 /　 GAMEPAD READY';
 $('hint').textContent=usePad?'D-PAD   NAVIGATE　　 A   SELECT　　 B   BACK':touch?'TAP TO SELECT':'↑ ↓   NAVIGATE　　 ← →   CHANGE　　 ENTER   SELECT'
}
function homeMenu(){quiet();goTour=false;cfg.tour=0;if(cfg.hill!==hill.i)setupMountain(cfg.hill);else resetRide();panel('home',2)}
function menuAction(key,dir=1){
 if(!key)return;
 let prev=selection;ding(410);
 if(key==='mountain'||key==='event'){
  if(key==='mountain')cfg.hill=(cfg.hill+dir+4)%4;
  else cfg.event=(cfg.event+dir+4)%4;
  setupMountain(cfg.hill);panel('home',prev);storeProfile()
 }else if(settings[key]){
  let n=settings[key][1].length;cfg[key]=(cfg[key]+n+dir)%n;storeProfile();
  if(key==='quality'||key==='jacket')setupMountain(cfg.hill);if(key==='voice')quiet();
  panel(mode,prev)
 }else if(key==='ride'||key==='again'){cfg.tour=0;if(cfg.hill!==hill.i)setupMountain(cfg.hill);startRide()}
 else if(key==='advance'){cfg.tour++;setupMountain((cfg.hill+cfg.tour)%4);startRide(false)}
 else if(key==='resume')panel(resumeMode);
 else if(key==='restart'){quiet();startRide(false)}
 else if(key==='back')panel(mode==='credits'?'options':subFrom,subFrom==='home'&&mode!=='credits'?2:0);
 else if(key==='home')homeMenu();
 else {if(key==='guide')subFrom=mode;panel(key)}
}
function back(){
 if(mode==='pause')menuAction('resume');
 else if(['guide','credits'].includes(mode))menuAction('back');
 else if(mode!=='home')homeMenu()
}
function navigate(key){
 if(menu.hidden)return;
 if(key==='a'){menuAction(rows[selection]);return}
 if(key==='b'){back();return}
 if(key==='up'||key==='down'){select(selection+(key==='up'?-1:1));ding(284);return}
 let dir=key==='left'?-1:1,k=rows[selection];
 if(mode==='home'&&k!=='event')menuAction('mountain',dir);else if(k==='event'||settings[k])menuAction(k,dir)
}
menu.addEventListener('click',e=>{
 let b=e.target.closest('[data-item]');if(!b)return;
 selection=rows.indexOf(b.dataset.item);menuAction(b.dataset.item,Number(e.target.closest('[data-shift]')?.dataset.shift||1))
});
menu.addEventListener('pointermove',e=>{let o=e.target.closest('[data-item]');if(o&&e.pointerType==='mouse'&&rows[selection]!==o.dataset.item)select(rows.indexOf(o.dataset.item))})
