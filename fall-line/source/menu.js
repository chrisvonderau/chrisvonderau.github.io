let selection=0,rows=[],resumeMode='play',subFrom='home';
const descriptions=['Chain gates and mix up tricks for points.','Fastest time wins. Each missed gate adds three seconds.','Hit the turquoise ramps. Vary spins, flips and grabs.','Hit gates to protect your speed and trick points.'];
const settings={jacket:['Jacket',jackets],stance:['Stance',['Regular','Goofy']],assist:['Carve assist',['Off','On']],lineGuide:['Line guide',['Off','On']],ghost:['Best run ghost',['Off','On']],cam:['Camera',cameras],quality:['Graphics',['Eco','High','Ultra']],metric:['Units',['Imperial','Metric']],volume:['Volume',['Mute','Low','Medium','High']],voice:['Radio',['Off','On']],rumble:['Vibration',['Off','On']]};
const emblem='<svg viewBox="0 0 62 32" width="46" height="24" fill="currentColor"><path d="M0 31 23 0l6 8-16 23zm21 0L43 0l19 31H49l-7-13-9 13Z"/></svg>';
function chooser(k,value,title=''){
 return '<div class="row adjust '+k+'" data-item="'+k+'"><button data-shift="-1" aria-label="Previous '+(title||k)+'">‹</button><button data-shift="1" class="value">'+(title?'<small>'+title+'</small>':'')+value+'</button><button data-shift="1" aria-label="Next '+(title||k)+'">›</button></div>'
}
function btn(k,text,primary=''){return '<button data-item="'+k+'" class="row '+primary+'">'+text+'</button>'}
function select(i){
 let a=menu.querySelectorAll('[data-item]');if(!a.length)return;
 selection=(i+a.length)%a.length;rows=Array.from(a,o=>o.dataset.item);
 for(let j=0;j<a.length;j++)a[j].classList.toggle('active',j===selection);
 if(!['guide','credits'].includes(mode))a[selection].scrollIntoView({block:'nearest'})
}
function record(){
 let val=cfg.event===3?cfg.record:cfg.best[hill.key+cfg.event];
 return val==null||!val&&cfg.event===3?'—':cfg.event===1?fmt(val):val.toLocaleString('en-US')+' PTS'
}
function panel(k,sel=0){
 let release=mode==='count'&&k==='play';mode=k;selection=sel;let raceOn=k==='count'||k==='play';
 menu.hidden=raceOn;controls.hidden=!(raceOn&&touch&&!usePad);
 if(!release)clearDrive();if(raceOn){menu.innerHTML='';rows=[];return}
 let html='',r=race,meta='',home=k==='home';
 let foot='<footer><span id="hint"></span><span class="edition">WORLD SERIES　 /　 1.1</span></footer>';
 let brand='<header><span class="brand">'+emblem+' VONDERAU GAMES</span><span id="connected"></span></header>';
 if(home){
  let pb=cfg.best[hill.key+cfg.event],earned=medalOf(pb);
  let count=mountains.reduce((n,m)=>n+events.filter((ev,e)=>medalOf(cfg.best[m.key+e],m.i,e)>0).length,0);
  html='<div class="wordmark">FALL<span>LINE</span><i></i></div><div class="sub">WORLD SNOWBOARDING</div>'+
  '<div class="strips">'+mountains.map((m,i)=>'<i class="'+(cfg.hill===i?'lit':'')+'"></i>').join('')+'</div>'+
  '<div class="eyebrow">0'+(hill.i+1)+' / 04　 •　 '+hill.region+'</div>'+
  chooser('mountain',hill.name)+'<div class="detail">'+hill.blurb+'</div>'+
  '<div class="stats"><div><small>RUN</small>'+units(hill.len)+'</div><div><small>VERTICAL</small>'+units(hill.len*hill.slope)+'</div><div><small>BEST</small>'+record()+'</div></div>'+
  chooser('event',events[cfg.event],'Mode')+'<p class="desc">'+descriptions[cfg.event]+'</p>'+
  '<div class="goal"><span class="target" style="color:'+medalColor[min(3,earned+1)]+'"><i></i>'+goalLine(pb)+'</span><span>'+count+' / 16 MEDALS</span></div>'+
  btn('ride','Drop in <span>↗</span>','primary')+'<div class="duo">'+btn('guide','How to ride')+btn('options','Rider & settings')+'</div>';
  meta='<aside><b>'+hill.line+'</b><span>'+hill.range+'　 /　 '+units(hill.alt)+'</span><span class="courseInfo">'+(cfg.event!==2?env.gates.length+' gates　 /　 ':'')+env.jumps.size+' ramps</span></aside>';sel=sel||sel===0?sel:2
 }else if(k==='pause'){
  html='<div class="eyebrow">'+hill.name+'　 /　 '+events[cfg.event]+'</div><h1>Paused</h1>'+btn('resume','Resume','primary')+btn('restart','Restart run')+chooser('cam',cameras[cfg.cam],'Camera')+chooser('volume',settings.volume[1][cfg.volume],'Audio')+btn('guide','How to ride')+btn('home','Exit to mountains')
 }else if(k==='result'){
  let end=goTour&&cfg.tour===3,delta=r.was==null?null:(cfg.event===1?r.was-r.value:r.value-r.was);
  let best=delta==null?'First finish':abs(delta)<.005?'Matched best':valueOfRun(abs(delta))+(delta>0?' better':' off best');
  let result=cfg.event===1?fmt(r.time):(goTour?tourPts:r.score).toLocaleString('en-US')+' PTS';
  let pairs=[['Ride time',fmt(r.elapsed)],['Top speed',speedVal(r.peak)+' '+speedUnit()],
   ...(cfg.event===2?[['Landings',r.lands],['Longest air',r.bestAir.toFixed(2)+' s']]:[['Gates',r.hits+' / '+env.gates.length],['Best streak',r.streakBest]]),
   ['Falls',r.falls],(cfg.event===1||goTour)?['Time penalty','+'+r.penalty+' s']:['Stomped',r.clean]];
  if(goTour)pairs.push(['Stage pts',r.total.toLocaleString('en-US')],['Gate factor',round(50+50*r.hits/max(1,r.gate))+'%']);
  html='<div class="eyebrow">'+hill.name+'　 /　 '+(goTour?'STAGE '+(cfg.tour+1)+' OF 4　 •　 TOUR TOTAL':events[cfg.event])+'</div><h1>'+(end?'Tour complete':r.record&&r.was!=null?'New best':'Run complete')+'</h1>'+
  '<h2>'+result+'</h2><div class="goal"><span class="target" style="color:'+medalColor[r.medal]+'"><i></i>'+metals[r.medal]+'</span><span>'+best+'</span></div>'+
  '<div class="results">'+pairs.map(([k,m])=>'<div>'+k+'<b>'+m+'</b></div>').join('')+'</div>'+
  '<div class="analysis"><span>'+(r.bestTrick&&cfg.event!==1?r.bestLabel+'　+'+r.bestTrick.toLocaleString('en-US'):r.airTotal.toFixed(1)+' s in air')+'</span><span>'+(r.medal===3?'Gold secured':goalLine(r.value))+'</span></div>'+
  btn(goTour&&!end?'advance':'again',goTour&&!end?'Next mountain   ↗':end?'New tour':'Ride again','primary')+'<div class="duo">'+btn('highlight','▶　Replay highlight')+btn('home','Mountains')+'</div>';
 }else if(k==='options'){
  html='<div class="eyebrow">BASE CAMP</div><h1>Rider & settings</h1><div class="scroll">'+Object.entries(settings).map(([key,[label,list]])=>chooser(key,list[cfg[key]],label)).join('')+btn('credits','Credits & terrain')+btn('home','Done','primary')+'</div>'
 }else if(k==='guide'){
  html='<div class="eyebrow">FIELD GUIDE</div><h1>How to ride</h1><div class="scroll"><div class="guide">'+
  [['Action','Xbox','Keys'],['Carve / spin','Left stick','← → or A D'],['Tuck / brake','RT / LT','↑ ↓ or W S'],['Jump / timed pop','A','Space'],['Grab in air','LB / RB','Q / E'],['Flip in air','Right stick ↕','I / K'],['Reset to line','X','R'],['Camera','Y','C'],['Pause','Menu','Esc'],['Replay at finish','Y','C']].map(a=>a.map(t=>'<span>'+t+'</span>').join('')).join('')+
  '</div><p>Steer toward the diamond. Pass between flags and aim for the middle to build a streak. In Gate rush, a missed gate adds three seconds. A fall or reset costs two seconds in timed events. In World tour, missing gates also reduces your stage score.</p><p>Turquoise ramps launch automatically. Press jump as POP appears for extra height. Hold a grab, then release your turn as the board lines up. A sideways landing scrubs speed or causes a fall.</p><p>Vary tricks between ramps to build flow. A plain flat jump earns nothing. Space flat tricks at least '+units(62)+' apart. Try the highlight replay after finishing.</p><p>Touch works best in landscape. Tap once to enable audio. Switch off the line guide and carve assist for a challenge.</p>'+btn('back','Got it','primary')+'</div>'
 }else{
  html='<div class="eyebrow">FALL LINE　 /　 1.1</div><h1>Credits</h1><div class="scroll"><p>Vonderau Games • Original fictional routes. Alta is imagined for snowboarding. The real Alta Ski Area is ski-only. No resort affiliation. Distances and elevations are game values.</p><p>Regional scenery adapted from Mapzen Terrain Tiles • USGS, Copernicus EU-DEM, Open Government Licence – Canada, Land Information New Zealand and the New Zealand Government.</p><p>Poly Haven CC0 skies and surfaces. Three.js under MIT. Barlow Condensed under OFL. Synthetic radio voice generated with Kokoro. Full credits are embedded in this file.</p>'+btn('back','Back','primary')+'</div>'
 }
 menu.className=k;menu.innerHTML=brand+'<main>'+html+'</main>'+meta+foot;
 select(sel);hints()
}
function hints(){
 if(!$('connected'))return;
 $('connected').textContent=gamepad?'●　GAMEPAD CONNECTED':touch?'TOUCH CONTROLS':'KEYBOARD　 /　 GAMEPAD READY';
 $('hint').textContent=mode==='result'?(usePad?'Y   REPLAY　　 A   SELECT　　 B   MOUNTAINS':touch?'TAP TO SELECT':'C   REPLAY　　 ENTER   SELECT　　 ESC   MOUNTAINS'):usePad?'D-PAD   NAVIGATE　　 A   SELECT　　 B   BACK':touch?'TAP TO SELECT':'↑ ↓   NAVIGATE　　 ← →   CHANGE　　 ENTER   SELECT'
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
 else if(key==='highlight')watch();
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
 if(['guide','credits'].includes(mode)&&['up','down'].includes(key)){
  menu.querySelector('.scroll').scrollBy({top:(key==='down'?1:-1)*innerHeight*.32,behavior:'smooth'});return
 }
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
