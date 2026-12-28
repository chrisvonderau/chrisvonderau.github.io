const $=sel=>document.querySelector(sel),$$=sel=>[...document.querySelectorAll(sel)];
const el=id=>document.getElementById(id);
const icon=(id,extra='')=>'<svg '+extra+' aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const ok='<span class="mark">'+icon('check')+'</span>';
const paintHex=v=>'#'+v.toString(16).padStart(6,'0');
const photo=i=>previews[i]||'';
const touchDevice=window.matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const local={get(k,d=null){try{const s=localStorage.getItem('magnus-volt.1.'+k);if(s)return JSON.parse(s)}catch(_){}return d},
 set(k,value){try{localStorage.setItem('magnus-volt.1.'+k,JSON.stringify(value));return true}catch(_){return false}}};
const defaults={rumble:true,mate:true,cheat:true,assist:false,allcars:false,split:0,duo:0,car2:1,paint2:0,car:16,paint:0,course:0,mode:0,level:1,sound:true,voice:true,music:true,auto:touchDevice,quality:0,calm:matchMedia('(prefers-reduced-motion: reduce)').matches};
function loadSettings(){
 const cfg={...defaults},stored=local.get('config',{});
 for(let [k,v] of Object.entries(defaults)){
   const q=stored?.[k];
   if(typeof v==='boolean'&&typeof q==='boolean')cfg[k]=q;
   else if(typeof v==='number'&&Number.isInteger(q)&&q>=0&&q<({split:2,duo:2,car2:cars.length,paint2:schemes.length,car:cars.length,paint:schemes.length,course:tracks.length,mode:3,level:3,quality:3})[k])cfg[k]=q
 }
 return cfg
}
const opt=loadSettings(),audioEngine=new AudioEngine(),G={screen:'boot',sheet:'',race:null,reverse:false,touch:touchDevice,settings:opt,frames:0};
const persist=()=>local.set('config',opt);
const records=local.get('results',{})||{};
let visual=null;
// Direction is a choice for this session. Existing forward records keep
// their original names, while the return trip has its own personal best.
const courseKey=(i,back=G.reverse)=>(back?'R':'')+i;
const courseTitle=(i,back=G.reverse)=>tracks[i].name+(back?' · Reverse':'');
const selectedCar=()=>finishCar(cars[opt.car],opt.paint);
function carGuide(c){
 const best=max(c.speed,c.accel,c.grip);
 const trait=({1:'Top speed',2:'Quick launch',3:'Straight sprint',4:'Cornering',5:'Fast corners',6:'Corner exit',7:'All-rounder'})[
    (c.speed===best?1:0)+(c.accel===best?2:0)+(c.grip===best?4:0)];
 const title=skillName(c);
 if(c.family===1)return {trait,title,short:'Triple Barrel',line:'Jump on nitro at '+mph(tornado.speed)+'+ mph',
   tip:'Take off on nitro at '+mph(tornado.speed)+' mph or more',reward:'Top speed +'+mph(tornado.gain)+' mph · '+tornado.seconds+' s',place:'The car rolls three times in the air and lands trailing a double helix of light'};
 if(c.family===2)return {trait,title,short:'Apex Arc',line:'Charge 40%, release drift',tip:'Charge 40% in a turn, then release Drift to open the wing',
   reward:'Top speed +'+mph(arcWing.gain)+' mph · '+arcWing.seconds+' s',place:'Watch the yellow charge bar under your speed. Once it passes the mark, the wing is ready'};
 return {trait,title,short:'Chain Flames',line:'Violet at 2 s, gold at 6 s',tip:'Chain your drifts and the wheel trails change color',
   reward:'Violet at 2 s · gold at 6 s',place:'In Drift Race and Item Race, longer chains earn back more time'}
}
function updateGarage(rebuild=false){
 const car=selectedCar(),meta=tracks[opt.course],mode=modes[opt.mode];
 if(rebuild&&visual)visual.select(car);
 el('number').textContent=car.no;el('total').textContent='/ '+cars.length;
 const tag=el('familyName');
 tag.dataset.line=car.family||0;
 tag.textContent=['STREET','SUNCHASER '+badgeName(car),'MOONBOW '+badgeName(car),'RACING'][car.family||0];
 const title=el('carName');title.textContent=car.cn;
 title.classList.toggle('long',car.cn.length>=13);el('carEN').classList.toggle('long',carTags[car.id].length>=20);
 el('carEN').textContent=carTags[car.id];el('inspectTitle').textContent=car.cn+'  /  '+schemes[opt.paint][0];
 el('specs').innerHTML=[['Speed',car.speed,'speed'],['Launch',car.accel,'bolt'],['Grip',car.grip,'grip']].map(([name,val,ico])=>
  '<div class="stat">'+icon(ico)+'<label>'+name+'</label><div class="specBar">'+Array.from({length:10},(_,i)=>'<i class="'+(i<val?'on':'')+'"></i>').join('')+'</div><strong>'+val+'</strong></div>').join('');
 const guide=carGuide(car);
 el('signature').innerHTML=`<div><b>${guide.short}</b><em>${guide.reward}</em></div><span>${guide.tip}</span>`;
 el('signature').dataset.kind=car.family||0;
 el('colors').innerHTML=schemes.map(([name,p],i)=>{
   const orig=cars[opt.car],a=p||[orig.paint,orig.side];
   return `<button data-act="paint" data-id="${i}" aria-label="${name} paint" aria-pressed="${i===opt.paint}" title="${name}" class="paint ${i===opt.paint?'on':''}" style="--color:${paintHex(a[0])};--stripe:${paintHex(a[1])}"></button>`
 }).join('');
 el('courseName').textContent=meta.name;
 el('courseFacts').textContent=(meta.length/1609.344).toFixed(1)+' mi  ·  '+(G.reverse?'Reverse':'3 laps');
 el('modeName').textContent=mode.name;el('modeFacts').textContent=mode.short;
 el('modeSVG').setAttribute('href','#i-'+mode.icon);
 $('.sceneImg').style.setProperty('--road','url("'+photo('t'+opt.course)+'")');
 el('soundSVG').setAttribute('href',opt.sound?'#i-sound':'#i-mute');
 el('full').hidden=!document.fullscreenEnabled;
 audioEngine.set(opt.sound,opt.music);mateLabel()
}
function modal(key,title,tag,inner,cls='',dismiss=true){
 G.sheet=key;const box=el('dialog'),panel=el('sheet');box.hidden=false;
 panel.className=cls;panel.dataset.sheet=key;
 panel.innerHTML=`<header class="sheetHead"><h2>${title}<small>${tag}</small></h2>${dismiss?'<button class="tool" data-act="close" aria-label="Close">'+icon('close')+'</button>':''}</header><div class="sheetBody">${inner}</div>`;
 box.setAttribute('aria-label',title);
 const selected=$('#sheet .active'),view=$('.sheetBody');
 if(selected&&view.scrollHeight>view.clientHeight)selected.scrollIntoView({block:'nearest'});
}
function closeSheet(){
 if(audioEngine.audition)audioEngine.stopSong();
 G.sheet='';el('dialog').hidden=true;
 if(G.screen==='paused')pauseSheet();
 trackMotion()
}
function openCars(family=cars[opt.car].family||0){
 const tabs=[1,2,3,0].map(j=>`<button data-act="family" data-id="${j}" aria-pressed="${j===family}">${['Street','Sunchaser','Moonbow','Racing'][j]} <i>${cars.filter(c=>(c.family||0)===j).length}</i></button>`).join('');
 const inner=cars.filter(c=>(c.family||0)===family).map(c=>{const i=c.id,m=carGuide(c);const open=carOpen(i);return `<button class="carCard ${i===opt.car?'active':''} ${open?'':'locked'}" ${open?'':'disabled'} data-lock="${open?'':sealsFor(i)+(sealsFor(i)===1?' more seal':' more seals')}" data-act="car" data-id="${i}"><img alt="" src="${photo(i)}"><strong><small>${c.no}</small>${c.cn}</strong>${badgeName(c)?'<span class="seriesMark" data-line="'+c.family+'">'+(c.family===1?'Sunchaser':'Moonbow')+' '+badgeName(c)+'</span>':''}<span class="apt"><b>${m.trait}</b><em>${m.short}</em></span><span class="trigger">${m.line}</span>${i===opt.car?ok:''}</button>`}).join('');
 const headline=['CHAIN FLAMES','HIGH-SPEED JUMPS','WINGS IN THE TURNS','CHAIN FLAMES'][family];
 modal('cars','Choose Car',headline,'<div class="families">'+tabs+'</div><div class="carGrid">'+inner+'</div>','wide')
}
function courseLegs(i){
 const parts=previews.plans[i].branches;
 return G.reverse?parts.map(b=>({...b,side:-b.side,start:tracks[i].length-b.end})).reverse():parts
}
function openTracks(){
 const inner=tracks.map((c,i)=>{
   const r=previews.plans[i],rec=records[courseKey(i)+'-'+opt.mode];
   const keys=c.legs?`<span><b>${r.forks}</b> three-way forks</span><span>${3**r.forks} routes</span>`:
     courseLegs(i).map((g,j)=>`<span aria-label="Fork ${j+1}, keep ${g.side<0?'left':'right'}: ${g.name}"><b>${g.side<0?'←':'→'}</b>${g.name}</span>`).join('');
   return `<button class="roadCard ${i===opt.course?'active':''}" data-act="track" data-id="${i}"><span class="routePhoto"><img alt="" src="${photo('t'+i)}"><span class="routeKeys">${keys}</span></span><canvas width="220" height="140"></canvas><div class="meta"><div class="tag">${c.number} / ${c.zone.split(' · ')[0]}</div><strong>${c.name}${c.legs?'<em class="newCourse">NEW</em>':''}</strong><p>${(c.length/1609.344).toFixed(1)} mi · ${r.flights} jumps<br>${round(r.elevation*3.28084)} ft drop · ${r.branches.length} shortcuts</p><div class="best">Best lap <i>${clockSmall(rec?.best)}</i></div></div>${i===opt.course?ok:''}</button>`
 }).join('');
 const book=`<button class="albumLink" data-act="atlas" data-id="${opt.course}"><span><span>${[3,15,5,29].map(j=>`<img alt="" src="${photo('s'+j)}">`).join('')}</span></span><strong>Shortcut Album ${icon('right')}</strong><small>32 routes · where to enter, what you save</small></button>`;
 modal('tracks','Choose Track','COURSES  /  '+String(tracks.length).padStart(2,'0'),'<div class="trackGrid">'+inner+book+'</div>','wide');
 $('.sheetHead .tool').insertAdjacentHTML('beforebegin',`<div class="direction" role="group" aria-label="Race direction">${['Forward','Reverse'].map((dir,k)=>`<button data-act="direction" data-id="${k}" aria-pressed="${!!k===G.reverse}">${dir}</button>`).join('')}</div>`);
 $$('.roadCard canvas').forEach((c,i)=>{
   const ctx=c.getContext('2d'),r=previews.plans[i],path=new Path2D(r.plan);
   ctx.lineJoin=ctx.lineCap='round';
   const stroke=(p,col,w)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke(p)};
   stroke(path,'#040d28d4',13);stroke(path,'white',6);
   for(const g of r.branches){
     const branch=new Path2D(g.path);stroke(branch,'#0a192d',6);stroke(branch,paintHex(g.color),4)
   }
 })
}
function openAtlas(i){
 const course=tracks[i],branches=courseLegs(i),n=tracks.length;
 const nav=(d,name,dir)=>`<button data-act="atlas" data-id="${mod(i+d,n)}" aria-label="${name}">${icon(dir)}</button>`;
 const cover=`<div class="albumNav">${nav(-1,'Previous track','left')}<div><strong>${course.number} · ${courseTitle(i)}</strong><p>${course.legs?'Stay center and drift for nitro, or take the shortcut on either side':'Move to the arrow side before the marked fork'}</p></div>${nav(1,'Next track','right')}</div>`;
 const photos=branches.map(g=>`<article style="--ink:${paintHex(g.color)}"><div><img alt="${g.title}" src="${photo('s'+g.scene)}"><b>${g.side<0?'← Left':'Right →'} · ${g.start} m</b><em>${g.title}</em></div><strong>${g.name}</strong><p>${g.length} m long <span>Saves ${g.saved} m</span></p></article>`).join('');
 modal('atlas','Shortcut Album','ROUTE BOOK',`<div class="albumGrid">${photos}</div>`,course.legs?'wide':'mid');
 $('.sheetHead').insertAdjacentHTML('afterend',cover);
 $('.sheetBody').insertAdjacentHTML('afterend',`<div class="albumActions"><button data-act="tracks">Back to tracks</button><button data-act="track" data-id="${i}">Choose ${courseTitle(i)}</button></div>`)
}
function openModes(){
 modal('modes','Race Mode','PICK YOUR FIGHT','<div class="modeGrid">'+modes.map((c,i)=>
  `<button class="modeCard ${i===opt.mode?'active':''}" data-act="mode" data-id="${i}">${icon(c.icon)}<strong>${c.name}</strong><p>${c.desc}</p>${opt.mode===i?ok:''}</button>`).join('')+'</div>','mid')
}
function statsRow(){
 if(!playStats.available)return '';
 const on=playStats.enabled();
 return `<div class="setting statsRow"><div><strong>Share anonymous stats</strong><small>Optional. Daily totals of visits, garage views, starts, finishes and replays. Only the date, entry type and event counts are sent.</small></div>
   <button class="toggle ${on?'on':''}" data-stats-switch data-act="statsChoice" role="switch" aria-label="Share anonymous stats" aria-checked="${on}"></button></div>`
}
function statsSheet(){
 modal('statsInfo','Anonymous Stats','PLAY STATS',statsRow()+
   '<p class="statsNote">Helps Wang Sir see how many people start a race and come back for another. The website and game share this switch. Turn it off any time; play is not affected.</p>'+
   '<p class="statsNote">Your browser removes duplicates locally, by Beijing date. The counter keeps daily totals only, split into Douyin links and everything else. No accounts, results or device IDs are uploaded.</p>')
}
function settingsSheet(){
 const row=(key,title,desc,opts)=>`<div class="setting"><div><strong>${title}</strong>${desc?'<small>'+desc+'</small>':''}</div>${opts?
  '<div class="choiceSet">'+opts.map((v,i)=>`<button data-act="set" data-key="${key}" data-id="${i}" class="${opt[key]===i?'on':''}" aria-pressed="${opt[key]===i}">${v}</button>`).join('')+'</div>':
  `<button class="toggle ${opt[key]?'on':''}" role="switch" aria-label="${title}" aria-checked="${opt[key]}" data-act="set" data-key="${key}"></button>`}</div>`;
 const scroll=G.sheet==='settings'?$('.sheetBody').scrollTop:0;
 modal('settings','Settings','MAKE IT YOURS',
   (G.touch?steeringSettings():'')+
   (G.race?'':row('level','Rivals','No rivals in Time Trial',['Easy','Standard','Expert']))+
   row('quality','Graphics','Auto adjusts to your frame rate',['Auto','Sharp','Smooth'])+
   `<div class="setting"><div><strong>Show frame rate</strong><small>Frames per second and average frame time, under the race clock</small></div><button data-act="showFps" class="toggle ${G.showFps?'on':''}" role="switch" aria-label="Show frame rate" aria-checked="${!!G.showFps}"></button></div>`+
   row('auto','Auto gas','When off, you hold the gas yourself. Let go to coast')+
   row('assist','Drift assist','Holds the drift through every turn. Always on in Easy')+
   row('split','Split screen','How two players share the display',['Top and bottom','Side by side'])+
   row('rumble','Controller rumble','')+
   (G.race?'':row('allcars','Unlock every car','For guests, children and the impatient'))+
   row('calm','Reduce motion','Softer camera stretch, no shake or speed lines')+
   statsRow()+
   row('sound','Game sound','Motors, cues and music')+
   row('voice','Voices','The cast speaks out loud. Captions always stay on')+
   row('music','Music','Loops during the race')+
   (opt.music&&opt.sound?`<div class="songRow"><div>${icon('sound')}${songs['t'+opt.course]?.title||'Race music'}<small>${songs['t'+opt.course]?.author||''}</small></div><button data-act="listen" id="listen">${audioEngine.audition?'Stop':'Preview'}</button></div>`:''));
 $('.sheetBody').scrollTop=scroll;wheelChanged()
}
function helpSheet(){
 const line=(ic,t,body)=>`<article><b>${icon(ic)}${t}</b><p>${body}</p></article>`;
 const guide=carGuide(selectedCar());
 const special=guide.tip+'. '+guide.place+'. '+guide.reward+'.';
 const route=G.race?.route||getRoute(opt.course,G.reverse);
 const alternate=route.forks.map((g,i)=>{
   if(g.other){
     const [L,R]=g.side<0?[g,g.other]:[g.other,g];
     return 'Fork '+(i+1)+': left, '+L.name+' (saves '+L.saved+' m); center, '+route.meta.legs[g.id].centre+'; right, '+R.name+' (saves '+R.saved+' m).'
   }
   return 'Fork '+(i+1)+': keep '+(g.side<0?'left':'right')+' for '+g.name+' ('+(g.length/1609.344).toFixed(1)+' mi), which saves '+g.saved+' m.'+(g.title===g.name?'':' Look out for “'+g.title+'”.')
 }).join('<br>');
 const lawbook=line('flag','The point of it all','Finish high enough to pass each clause of the will. Seals open new cars. If you lose, you can appeal, and every appeal slows the heirs a little.')+
 line('shield','Objection!','When an heir cheats, a ring closes on their face. Press '+(G.touch?'the OBJECTION button':'<kbd>Q</kbd>, or <kbd>B</kbd> on a controller,')+' while it crosses the gold. You are sustained, and the cheat lands on them. Press at the last instant and it is sustained with prejudice, which slows every heir nearby. Press too early and you are overruled.')+
 line('grip','Controllers','Right trigger gas, left trigger drift, <kbd>A</kbd> or RB nitro, <kbd>B</kbd> or LB objection, <kbd>X</kbd> item, <kbd>Y</kbd> back to the track. The first controller to wake is player one, the second is player two.')+
 line('view','Two players','No second controller? Player one drives with <kbd>W</kbd> <kbd>A</kbd> <kbd>D</kbd>, Space, Shift and <kbd>Q</kbd>. Player two uses the arrows, with ↓ to drift, <kbd>/</kbd> for nitro and Enter to object.')+
 line('timer','Friends on the road','Tuck in behind Marge, or behind Number Seven, and their draft refills your nitro.');
 const html=line('grip','Gas and steering',(G.touch?steerHelp[wheel.mode]:'The car helps you follow the bends. Steer left and right to pick your line. ')+(G.touch?(opt.auto?' Auto gas is on, so just pick your line and drift.':' Hold Gas to go and let go to coast. Holding Drift also gives it gas.'):'Press <kbd>W</kbd> or ↑ for gas and <kbd>A</kbd> <kbd>D</kbd> or ← → to steer. Without auto gas, let go of the gas to coast.')+' You can switch auto gas on or off in Settings.')+
 line('drift','Keep speed in tight turns','When you see a gold arrow, hold '+(G.touch?'Drift':'<kbd>Space</kbd>')+'. The car links into the opposite turn for you. Steer inside if you get close to the rail. Turning without a drift costs a lot of speed. Release the drift as you exit for a boost.')+
 line('timer','Drift chains','The chain clock runs while the tail is out in a turn at 56 mph or more. On short straights you have '+LINK_TIME+' seconds to link the next drift. Hold Drift through a jump to keep your chain. Straights and air time earn nothing, and hitting the wall or leaving the track ends the chain.')+
 line('crown','How to win','Drift Race and Item Race rank you on your three-lap time minus your time credit. Each second of drifting earns 0.1 s, at 1.5 times the rate after 2 seconds and double after 6. The longest chain of the race, if it lasts at least 3 seconds, earns 5 s more. Time Trial counts the clock alone.')+
 line('view','Finish and highlights','After the finish line the car drives itself. Overall standings use your time after drift credit. Your results show each lap. Highlights play once on their own. Skip them to go back to your results, or watch them again whenever you like. '+(G.touch?'Tap the bar below to change shots.':'Press Space to play or skip, and ← → to change shots.'))+
 line('bolt','Nitro','Even a little is enough. Tap '+(G.touch?'the blue button':'<kbd>Shift</kbd> or <kbd>N</kbd>')+' to fire, and tap again outside the gold zone to stop. If you hold it, it stops when you let go. Drifting and green boost pads refill it.'+(G.touch&&wheel.mode==='stick'?' You can also swipe up while holding Drift. Slide back down to swipe again.':''))+
 line('bolt','Perfect nitro','When the white line enters the gold zone, '+(G.touch&&wheel.mode==='stick'?'tap the blue button or swipe up again':'hit nitro again')+'. You get '+mph(perfectJet.gain)+' mph more top speed at half the nitro cost, for up to '+perfectJet.duration+' seconds. It works once per burn.')+
 line('bolt',guide.title,special)+
 line('flag',courseTitle(route.meta.id)+' · Shortcuts',alternate)+
 line('flag','Taking a fork','Pick your lane before the glowing divider. Colored lines on the minimap are shortcuts. At a three-way fork, the left and right numbers show how many meters you save. The center lane is the main road, where holding a drift refills nitro.')+
 line('road','Racing in reverse','Switch between Forward and Reverse when you choose a track. The game goes back to Forward next time you open it. Each direction keeps its own records and ghost car. The last card on the track screen opens the Shortcut Album.')+
 line('grip','Drift gates','Slide through a glowing ring. On the main road it refills a quarter of your nitro. On a shortcut it launches you forward, and the push lasts longer when you are behind.')+
 line('bolt','Loop lanes','Inside a loop, follow the lights from lane to lane. Each lit panel you hit adds 6% nitro, and hitting all three launches you. Always steer by what you see on screen.')+
 line('restart','Items and resets','In Item Race, drive through a colored cube, then '+(G.touch?'tap the item icon':'press <kbd>E</kbd>')+' to use what you got. If you fly off the track, you are rescued automatically. '+(G.touch?'You can also reset from the pause menu.':'Press <kbd>R</kbd> to reset and <kbd>Esc</kbd> to pause.'));
 modal('help','Driving Guide','HOW TO PLAY','<div class="helpGrid">'+lawbook+html+'</div><p class="paragraph">Turn your phone sideways for a wider view. Every race is three laps. Cross the checkered line to finish.</p>','mid')
}
function action(key,str,ic,hot=false){return `<button data-act="${key}" class="${hot?'hot':'minor'}">${icon(ic)}${str}</button>`}
function pauseSheet(){
 const r=G.race;
 modal('pause','Paused','CATCH YOUR BREATH',`<div class="pauseTitle" style="--shot:url('${photo('t'+opt.course)}')"><div><b>${courseTitle(opt.course)}</b><p>${modes[opt.mode].name} · Lap ${r.a.lap}</p></div><strong>${clockSmall(r.clock)}</strong></div>
 <div class="actions">${action('resume','Resume','go',true)}${action('restart','Restart','restart')}${action('restore','Reset to track','road')}${action('settings','Settings','config')}${action('help','Driving guide','help')}${action('home','Back to garage','home')}</div>`, '',false)
}
function saveResults(r){
 if(r.plan?.daily){dailySave(r);return}
 if(r.goal!==3){r.result.newBest=false;return}
 const stat=r.result,key=courseKey(r.route.meta.id,r.route.reverse)+'-'+r.mode,old=records[key];
 stat.newBest=!(old?.time<=stat.time);
 records[key]={best:min(stat.best,old?.best||Infinity),time:min(stat.time,old?.time||Infinity)};
 local.set('results',records);if(r.bestGhost)local.set('g'+courseKey(r.route.meta.id,r.route.reverse),r.bestGhost);
}
function createHUD(r){
 const hud=el('hud');hud.hidden=false;hud.classList.toggle('touch',G.touch);r.touch=G.touch;wheelChanged();
 $('#lap div span').textContent=' / '+r.goal;el('keys').classList.remove('gone');
 el('rank').hidden=r.mode===1;hud.classList.toggle('split',r.views.length>1);
 $('#rank span').textContent='/ '+r.list.filter(c=>c===r.a||!sameTeam(r,r.a,c)).length;
 $('[data-hold=gas]').hidden=opt.auto;
 const easy=opt.auto||r.level===0,pad=pads.count>0;
 $('[data-hold=gas]').hidden=easy;
 el('keys').innerHTML=(pad?[...(easy?[]:[['RT','Gas']]),['Stick','Steer'],['LT','Drift'],['A','Nitro'],...(r.plan?.cheats?[['B','Objection!']]:[]),...(r.mode===2?[['X','Item']]:[]),['Menu','Pause']]:
   [...(easy?[]:[['W','Gas']]),['A D','Steer'],['Space','Drift'],['Shift','Nitro'],...(r.plan?.cheats?[['Q','Objection!']]:[]),...(r.mode===2?[['E','Item']]:[]),['Esc','Pause']]).map(([key,title])=>'<span>'+(pad?['<kbd>'+key+'</kbd>']:key.split(' ').map(k=>'<kbd>'+k+'</kbd>')).join('')+title+'</span>').join('');
 const radar=el('radar'),base=document.createElement('canvas');
 base.width=radar.width;base.height=radar.height;
 const c=base.getContext('2d');r.mapPt=traceMap(c,r.route,base.width,base.height,29);
 c.lineJoin='round';c.strokeStyle='#060d23b8';c.lineWidth=21;c.stroke();
 c.lineWidth=10;c.strokeStyle='#f8faffdf';c.stroke();drawBranches(c,r.route,r.mapPt,7);
 const [x,y]=r.mapPt(O);c.fillStyle='#111b2d';c.fillRect(x-15,y-7,30,14);c.fillStyle='white';c.fillRect(x-15,y-7,10,7);c.fillRect(x-5,y,10,7);c.fillRect(x+5,y-7,10,7);
 r.radar=base;r.radarCtx=radar.getContext('2d');r.nextMap=-1;
 r.narrowHud=innerWidth<420;r.hudLast={};refreshHUD(r)
}
// Avoid repeatedly mutating hidden attributes on the racing overlay.
function hideHudPart(node,hidden){
 if(node.hidden!==!!hidden)node.hidden=!!hidden
}
function refreshJet(a,cache,label){
 const q=a.spray,hot=inGold(a),line=el('jetNeedle'),zone=el('goldZone');
 const level=a.nitro*100+'%',state=a.perfect>0?'perfect':hot?'gold':q?'on':a.nitro>0?'ready':'dry';
 if(cache.jet!==state){
    cache.jet=state;el('hud').dataset.jet=state;
    const action=hot?'Again!':q?'Stop':'Nitro';
    label('boostAction',action);
    label('flickCue',hot?'↑ Perfect':'↑ '+action);
    el('boostKey').classList.toggle('dry',state==='dry');
    el('boostKey').setAttribute('aria-label',hot?'Tap again for perfect nitro':q?'Stop nitro':'Nitro');
    line.hidden=!q
 }
 if(cache.level!==level||q&&line.style.left!==level){
    $('#fuel i').style.width=level;cache.level=level;
    if(q)line.style.left=level
 }
 const show=!!(q&&!q.used&&a.nitro>=q.lo-1e-8);
 if(zone.hidden===show)zone.hidden=!show;
 if(show&&cache.gold!==q.hi){
   zone.style.left=clamp(q.lo)*100+'%';
   zone.style.width=(clamp(q.hi)-clamp(q.lo))*100+'%';cache.gold=q.hi
 }
}
function refreshHUD(r){
 const a=r.a,cache=r.hudLast;
 const label=(id,str)=>{
   if(cache[id]===str)return;
   const node=el(id),text=node.firstChild;
   if(text?.nodeType===3&&text===node.lastChild)text.data=str;else node.textContent=str;
   cache[id]=str
 };
 label('timer',clockText(r.finish||r.clock));label('position',r.rank);label('lapN',a.lap);
 if(!cache.keys&&r.clock>22){cache.keys=1;el('keys').classList.add('gone')}
 label('velocity',floor(a.v*2.2369363+1e-7));label('fuelN',(a.nitro?max(1,round(a.nitro*100)):0)+'%');
 const fastest=min(...r.laps,r.ghost?.best||Infinity);
 label('fastest',G.showFps?pace.label:'Best lap  '+clockText(fastest));
 refreshJet(a,cache,label);
 const vista=skyView(r)>.154;
 if(cache.quiet!==opt.calm){el('hud').classList.toggle('quiet',opt.calm);cache.quiet=opt.calm}
 if(cache.vista!==vista){el('hud').classList.toggle('vista',vista);cache.vista=vista}
 if(cache.charge!==a.charge){$('#charge i').style.width=a.charge*100+'%';cache.charge=a.charge}
 $('#progress b').style.width=clamp(a.s/r.total)*100+'%';
 if(cache.item!==a.item){
   el('toolItem').classList.toggle('has',!!a.item);
   el('itemIcon').setAttribute('href','#i-'+(items[a.item]?.icon||'cube'));$('#toolItem span').textContent=(items[a.item]?.name||'Item')+(G.touch?'':' · E');
   cache.item=a.item
 }
 const big=el('call'),count=r.countdown>0&&r.tick<=3,heading=count?String(r.tick):r.callLeft>0?r.call?.msg:'';
 const sub=count?(r.countdown>1.86&&!opt.calm?courseTitle(r.route.meta.id):opt.auto||r.level===0?'Auto gas is on':pads.count?'Hold the right trigger for gas':G.touch?'Hold Gas':'Hold W or ↑ for gas'):(r.call?.sub||'');
 if(cache.title!==heading||cache.sub!==sub){
   big.hidden=!heading;big.classList.toggle('count',count||heading==='GO!');
   $('#call b').textContent=heading;$('#call span').textContent=sub;
   cache.title=heading;cache.sub=sub
 }
 if(!big.hidden){
   const phase=count?1-(r.countdown%1):r.call.total-r.callLeft;
   big.style.transform='translate(-50%,-50%) scale('+(1+.22*exp(-phase*10))+')';
   big.style.opacity=count?1:clamp(r.callLeft*5.54)
 }
 const alert=r.incoming>0?'Pulse incoming · shield up':a.overload>.41&&!a.out?'Ease off · away from the rail':'';
 hideHudPart(el('warning'),!alert||heading);if(alert)label('warning',alert);
 const covered=refreshSkill(r,heading,alert);
 refreshDrift(r,label,heading,alert,covered);
 if(r.clock>=r.nextMap){
   r.nextMap=r.clock+.059;
   const c=r.radarCtx;c.clearRect(0,0,480,320);c.drawImage(r.radar,0,0);
   for(let j=r.list.length-1;j>=0;j--){
     const q=r.list[j],[x,y]=r.mapPt((q.path||r.route).at(q.s).p);
     c.beginPath();c.arc(x,y,j===0?17:10,0,TAU);c.fillStyle=j?(q.heir?paintHex(heirs[q.heir].ink):'#ff597d'):'#ffe12c';c.fill();c.strokeStyle=j?'#1c2540':'white';c.lineWidth=j?4:6;c.stroke()
   }
 }
}

// The banner owns the drift strip only during a successful launch.
// Its duration and the smaller countdown are measured by the physics clock.
function refreshSkill(r,heading,alert){
 const a=r.a,flare=r.flare,enabled=!heading&&!alert&&!r.finish&&!a.out;
 const meter=el('powerClock'),left=powerLeft(a),call=el('moveCall'),cache=r.hudLast;
 const arcSeries=a.car.family===2,bar=el('charge');
 bar.classList.toggle('wing',arcSeries);
 bar.classList.toggle('ready',arcSeries&&a.charge>=arcWing.charge&&!left);
 hideHudPart(meter,!left||!flare||!enabled);
 hideHudPart(call,meter.hidden||r.clock-flare.time>(arcSeries?.975:1.67));
 if(!meter.hidden){
   if(cache.flare!==flare){
     const p=flare.power;
     call.querySelector('b').textContent=flare.title;
     call.querySelector('span').textContent='Top speed +'+mph(p.gain)+' mph for '+p.seconds+' s';
     call.classList.toggle('wing',arcSeries);
     cache.flare=flare
   }
   const num=(ceil(left*10-1e-6)/10).toFixed(1);
   if(cache.left!==num){
     meter.querySelector('b').textContent='Speed +'+mph(flare.power.gain)+' · '+num+' s';
     cache.left=num
   }
   meter.querySelector('i').style.transform='scaleX('+left/flare.power.seconds+')';
 }
 if(!call.hidden){
   const t=r.clock-flare.time;
   call.style.transform='translateX(-50%) scale('+(opt.calm?1:1+.139*exp(-t*10))+')';
   call.style.opacity=clamp(((arcSeries?.975:1.67)-t)*5)
 }
 return !call.hidden
}
// Keep the three choices in road order. Reverse starts swap their colours
// with the actual ribbons. Only update the active lane and remaining metres.
function forkChoices(hint,cache,g,side,distance){
 if(cache.junction!==g){
   const left=g.side<0?g:g.other,right=left===g?g.other:g;
   hint.innerHTML=`<span class="lanes"><span style="--tint:${paintHex(left.color)}">← Save ${left.saved} m</span><span style="--tint:var(--gold)">Charge</span><span style="--tint:${paintHex(right.color)}">Save ${right.saved} m →</span><b></b></span>`;
   cache.junction=g;cache.mini=null;cache.selectedLane=null;cache.metres=null
 }
 const lanes=hint.firstChild;
 if(cache.selectedLane!==side){
   for(let i=-1;i<=1;i++)lanes.children[i+1].classList.toggle('current',i===side);
   cache.selectedLane=side
 }
 if(cache.metres!==distance){lanes.lastChild.textContent=distance+' m';cache.metres=distance}
}
// One cue follows the same sector map as the painted racing line, AI and
// grip model. Leaving a turn suspends the clock while the link bar drains.
function refreshDrift(r,label,heading,alert,covered){
 const a=r.a,road=a.path||r.route,n=road.length,s=mod(a.s,n),frame=road.frames[floor(s)];
 const active=frame.sector,next=frame.upcoming,dist=active?0:mod(next.start-s,n);
 const tt=r.mode===1,leader=r.leader,lane=el('roadPlace'),rival=el('rivalMark'),cache=r.hudLast;
 hideHudPart(lane,tt);
 if(!tt)label('roadPlace','Overall · '+ordinal(r.roadRank)+' on track');
 hideHudPart(rival,!leader||tt||r.finish);
 if(!rival.hidden){
    rival.classList.toggle('mine',leader===a);
    label('bestHolder',leader===a?'You · longest chain':(leader.heir?heirs[leader.heir].name:leader.car.cn)+' · longest');
    label('bestChain',leader.record.toFixed(2)+' s'+(leader===a?'  −5 s':''))
 }
 const upcoming=dist<clamp(a.v*1.66,53,92)&&!a.airtime&&a.v>=12;
 const focus=el('flowHud'),hint=el('mini'),driftKey=$('[data-hold=drift]');
 const chain=a.flow>.001,valid=a.valid,lost=a.slip>0;
 const guide=active||upcoming,show=!!(guide||chain||lost)&&!heading&&!r.finish&&!a.out;
 const recover=!turnoutAssist(road,s)&&abs(a.x)>3.97&&a.vx*a.x>0&&a.drift>.34&&!a.airtime&&!a.slip;
 const left=recover&&a.x>0,guideSide=!recover?'':left?'left':'right';
 if(cache.guideSide!==guideSide){el('stick').dataset.guide=guideSide;cache.guideSide=guideSide}
 hideHudPart(focus,covered||!show);
 const state=lost?'hit':chain?(!valid?'link':a.flow>=6?'gold':a.flow>=2?'violet':'blue'):'turn';
 if(state!==cache.tier){
   el('hud').dataset.tier=state;cache.tier=state
 }
 driftKey.classList.toggle('guide',!!(show&&guide&&!a.heldDrift&&!lost));
 if(show){
    const dir=next.dir,sign=el('turnSign');
    hideHudPart(sign,!guide||lost);
    if(!sign.hidden){
       const after=road.drifts[(next.id+1)%road.drifts.length];
       // A quick direction change is easier to read before reaching the apex exit.
       const switchSoon=chain&&active&&after.dir!==dir&&after.start>=s&&after.start-s<a.v*.56;
       const arrow=switchSoon?after:next;
       if(cache.arrow!==arrow){
          sign.classList.toggle('left',arrow.dir<0);
          el('turnIcon').setAttribute('href',arrow.kind==='Hairpin'?'#i-hairpin':'#i-corner');
          label('turnAngle',arrow.degrees+'°');cache.arrow=arrow
       }
    }
    const key=G.touch?'Drift':'Space',drop=round((a.turnEntry-a.v)*3.6);
    let desc,value,tier,progress;
    if(lost){
      desc='Wall hit';value='Chain lost';tier='';progress=clamp(a.slip/.754)
    }else if(chain){
      desc=valid?'Chain':a.airtime?'Jump':'Link';
      value=a.flow.toFixed(1)+'s';
      tier=valid?'×'+flowRate(a.flow).toFixed(1):(a.airtime?'Held':a.grace.toFixed(1)+'s');
      progress=valid?(a.flow<2?a.flow/2:a.flow<6?(a.flow-2)/4:1):a.grace/LINK_TIME
    }else{
      desc=next.kind==='Bend'?(dir>0?'Right':'Left'):next.kind;
      value=a.heldDrift?(active?'Drifting':'Get ready'):'Hold '+key;
      tier=active?(drop>5?'−'+mph(drop)+' mph':''):ceil(dist/5)*5+' m';
      progress=active?1-clamp((s-next.start)/next.size):1-clamp(dist/92)
    }
    label('slideLabel',desc);label('slideTime',value);label('slideTier',tier);
    $('#flowMeter em').style.transform='scaleX('+progress+')'
 }
 const benefit=tt?'Best chain  '+a.record.toFixed(1)+' s':'Time credit  '+allowance(a,r.leader).toFixed(2)+' s';
 let info='',choice=false;
 const ahead=!a.fork&&r.route.forks.find(g=>s<g.start&&s>=g.start-(g.triple?clamp(a.v*3.32,156,225):clamp(a.v*2.95,119,183)));
 const g=a.fork,gate=g&&(a.path?g.altGate:g.mainGate),ready=ahead&&!!branchAt(ahead,a.x);
 const metres=a.path?forkDistance(g,s):0;
 const gateAhead=g&&(a.path?forkDistance(g,gate)-metres:gate-s);
 const tight=r.narrowHud;
 const relay=!a.fork&&r.route.relays.length&&upcomingRelay(r.route,a,s,clamp(a.v*2.8,95,141));
 const ramp=a.car.family===1&&!a.airtime&&road.flights.find(j=>s<j.s&&j.s-s<max(63,2.14*a.v));
 const prime=ramp&&(a.path?forkDistance(g,ramp.s)-metres:ramp.s-s);
 const charged=a.nitroFire>0&&a.v*3.6>=tornado.speed;
 const threeWay=ahead?.other&&!lost&&!recover;
 if(threeWay){
   choice=true
 }else if(a.perfect>0&&!lost&&!recover){
   info='Perfect nitro · speed +'+mph(perfectJet.gain)+' mph';choice=true
 }else if(inGold(a)&&!recover&&!lost&&!ahead&&!ramp){
   info=G.touch?(wheel.mode==='stick'?'Tap or swipe again · perfect nitro':'Tap again · perfect nitro'):'Shift again · perfect nitro';choice=true
 }else if(ramp&&!lost&&!recover){
   const distance=ceil(prime/5)*5+' m';
   info=(charged?'Barrel ready':a.nitroFire?'Get to '+mph(tornado.speed)+' mph':a.nitro<=0?'Drift to refill nitro':prime>max(40,a.v*1.47)?'Ramp ahead · ready nitro':'Nitro to '+mph(tornado.speed)+'+ mph')+' · '+distance;
   choice=true
 }else if(ahead&&!lost&&!(abs(a.x)>4.78&&recover)){
   const arrow=ahead.side>0?'Right':'Left';
   info=(ready?'✓ ':arrow+' lane · ')+ahead.name+' · '+ceil((ahead.start-s)/5)*5+' m'+(tight?'':' · saves '+ahead.saved+' m');
   choice=true
 }else if(a.path&&r.reveal?.g===g&&r.reveal.lap===a.lap&&r.clock-r.reveal.at<1.24&&!recover){
   info='✦ '+g.title+' ✦';choice=true
 }else if(r.routeCue?.g===g&&a.path&&r.clock-r.routeCue.time<1.49&&!recover){
   info=g.name+' · '+(g.length/1609.344).toFixed(1)+' mi';choice=true
 }else if(g&&!lost&&!recover&&gateAhead<=75&&gateAhead>0&&(r.smallLeft<.66||gateAhead<45)){
   info=a.valid?'Through the gate · '+(a.path?'launch':'charge'):'Hold drift through the gate'
 }else if(a.path&&g.length-metres<61&&!recover&&r.smallLeft<.55){
   info='Merging ahead · '+ceil((g.length-metres)/5)*5+' m'
 }else if(relay&&!lost&&!recover){
   const dist=ceil((relay.s-s)/5)*5,side=relay.side>0?'Right':'Left';
   const power=r.relayFlash&&r.clock-r.relayFlash.at<.44;
   info=(power?'Nitro +6%':a.x*relay.side>=relayEdge?'✓ Lined up':side+' lane to charge')+' · '+dist+' m'+(tight?'':' · '+(relay.index+1)+'/3');
   choice=true
 }else if(recover)info=(!G.touch?'Tap ':wheel.mode==='tilt'?'Tilt ':wheel.mode==='dual'?'Slide ':'Push ')+(left?'left':'right')+' · away from the rail';
 else if(!lost&&a.car.family===2&&!a.wingTime&&a.drift>.35&&a.charge>=arcWing.charge&&a.charge<.725)info='Release drift for wing · speed +'+arcWing.gain;
 else if(!lost&&r.msgLife>0&&(!chain||!r.driftMsg.startsWith('Last chain')))info=r.driftMsg;
 else if(r.smallLeft>0)info=r.small;
 else if(a.shield>0)info='Shield '+ceil(a.shield)+'s';
 else if(chain&&!lost)info=benefit;
 else if(guide&&!lost&&active&&!a.heldDrift&&frame.pressure>.18)info='Drift to keep speed';
 else if(!lost&&!guide&&a.record>0)info=benefit;
 const visible=!heading&&!alert&&(info||threeWay)&&!r.finish&&!a.out;
 hideHudPart(hint,covered||!visible);
 if(visible){
   hint.classList.toggle('choices',!!threeWay);
   if(threeWay)forkChoices(hint,cache,ahead,branchAt(ahead,a.x)?.side||0,ceil((ahead.start-s)/5)*5);
   else{cache.junction=null;label('mini',info)}
   hint.classList.toggle('under',show);hint.classList.toggle('urgent',!!recover&&!choice);
   hint.classList.toggle('fork',choice);hint.classList.toggle('aligned',!!(choice&&(ramp?charged:ready||relay&&a.x*relay.side>=relayEdge)))
 }
}

const steerHelp={
 stick:'Steer with the left stick and hold Drift with your right thumb. Tap the blue button or swipe up for nitro, then do it again in the gold zone for perfect nitro.',
 dual:'Tap nitro with your left thumb and hold Drift with your right. Slide your thumb across Drift to steer.',
 tilt:'Tilt your phone to steer. Tap nitro with your left thumb and hold Drift with your right.'
};
function steeringSettings(){
 const buttons=[['stick','Stick'],['dual','Buttons'],['tilt','Tilt']].map(([key,name])=>
   `<button data-act="controller" data-control="${key}">${name}</button>`).join('');
 return `<section id="steeringSettings"><div class="setting"><strong>Steering</strong><div class="choiceSet">${buttons}</div></div>
 <p id="wheelHint" role="status"></p><div id="calibration" hidden><div id="previewWheel" class="wheelBar"><i></i></div><button data-act="center">Recalibrate</button></div></section>`
}
function wheelBar(bar,value){
 if(!bar)return;
 const pos=round(value*44);
 if(bar.lastPos!==pos){bar.style.setProperty('--axis',pos+'%');bar.lastPos=pos}
}
function wheelChanged(){
 const hud=el('hud');
 hud.dataset.wheel=wheel.mode;
 el('stick').hidden=wheel.mode!=='stick';
 el('tiltHUD').hidden=!G.touch||wheel.mode==='stick';
 if(wheel.state==='manual'&&G.screen==='race'&&G.race)notice(G.race,'Now on Buttons · slide on Drift to steer',2.8);
 if(G.sheet!=='settings'||!el('steeringSettings'))return;
 for(const b of $$('[data-control]')){
   const on=b.dataset.control===wheel.choice;
   b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))
 }
 el('wheelHint').textContent=wheel.message||steerHelp[wheel.mode];
 el('calibration').hidden=wheel.choice!=='tilt'||!wheel.listening;
 wheelBar(el('previewWheel'),wheel.value)
}
function trackMotion(){
 if((G.screen==='race'||G.sheet==='settings')&&!document.hidden)wheel.listen();
 else wheel.stop()
}
