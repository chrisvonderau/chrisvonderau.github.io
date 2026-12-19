let freeCfg={area:0,kind:3,light:0},busy=false,ctlId='',returnFocus=0;
const shapes={
 swirl:'M12 2C6 2 2 6 2 11S6 19 11 18C15 17 16 14 15 11Q14 8 11 9 M12 22C18 22 22 18 22 13S18 5 13 6C9 7 8 10 9 13Q10 16 13 15 M12 12h.1',
 play:'M6 4L20 12 6 20Z',free:'M2 12A10 10 0 1 1 22 12A10 10 0 1 1 2 12M15.7 8.2L13 13 8 16 11 11Z',
 garage:'M2 20V8L12 3 22 8V20 M6 20V11H18V20 M6 15H18 M6 19H18',
 guide:'M12 6Q6 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q18 3 12 6V20',
 settings:'M3 6H8 M13 6H21 M3 18H14M19 18H21 M3 12H5M10 12H21M13 6A2.5 2.5 0 1 1 8 6A2.5 2.5 0 1 1 13 6M10 12A2.5 2.5 0 1 1 5 12A2.5 2.5 0 1 1 10 12M19 18A2.5 2.5 0 1 1 14 18A2.5 2.5 0 1 1 19 18',
 go:'M4 12H20M14 6L20 12 14 18',back:'M20 12H4M10 6L4 12 10 18',right:'M9 6L15 12 9 18',left:'M15 6L9 12 15 18',
 pad:'M7 5C3 5 3 9 2 15S5 21 8 16H16C19 21 23 21 22 15S21 5 17 5ZM6 11H10M8 9V13M16 12H16.1M18 9.5H18.1',
 audio:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',silent:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15',
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',pin:'M12 22C11 20 4 14 4 9A8 8 0 1 1 20 9C20 14 13 20 12 22ZM15 9A3 3 0 1 1 9 9A3 3 0 1 1 15 9',
 retry:'M4 10A8.5 8.5 0 1 1 5 17M3 4V11H10',cam:'M3 8H7L9 5H15L17 8H21V19H3ZM15 13A3 3 0 1 1 9 13A3 3 0 1 1 15 13'
};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shapes[name]+'"/></svg>'}
const btn=(label,i,fn,primary=false)=>({label,i,fn,primary}),opt=(label,value,change)=>({label,value,change}),
onoff=a=>a?'On':'Off',cycle=(obj,k,len,delta)=>obj[k]=(obj[k]+len+delta)%len,
cash=n=>'$'+n.toLocaleString('en-US'),levelNames=['Rookie','Veteran','Extreme'];
let selected=Math.min(11,profile.cleared);
function readyTitle(){
 if(mode==='drive'||mode==='loading')return;
 let h=$('devices');if(h)h.innerHTML=icon('pad')+(devices.length?devices.length+' CONTROLLER'+(devices.length>1?'S':'')+' CONNECTED':'PRESS A TO CONNECT');if(h)h.className='pad'+(devices.length?' live':'');
 let f=$('keys');if(f)f.innerHTML=(usingPad?[['↕','Navigate'],['A','Select'],['B','Back']]:[['↑ ↓','Navigate'],['Enter','Select'],['Esc','Back']]).map(([key,action])=>'<span><kbd class="'+(usingPad?'padkey':'')+'">'+key+'</kbd> '+action+'</span>').join('');
 let b=$('mute');if(b)b.innerHTML=icon(profile.vol?'audio':'silent')
}
function header(){return '<header><div class="brand">'+icon('swirl')+' VONDERAU GAMES <span class="version">V 2.1</span></div><div class="access"><div id="devices" class="pad"></div><button id="mute" aria-label="Toggle sound" title="Sound  ·  M"></button><button id="full" aria-label="Full screen" title="Fullscreen  ·  F">'+icon('full')+'</button></div></header>'}
function footer(note){return '<footer><div id="keys" class="row"></div><div class="location">'+icon('pin')+note+'</div></footer>'}
function menu(list){choices=list;return '<div class="menu">'+list.map((b,i)=>'<button class="item '+(b.primary?'primary':'')+'" data-id="'+i+'"><span class="label">'+(b.i?icon(b.i):'')+b.label+'</span><span class="trail '+(b.change?'':'go')+'">'+(b.change?'<span data-d="-1">'+icon('left')+'</span>'+b.value+'<span data-d="1">'+icon('right')+'</span>':icon('go'))+'</span></button>').join('')+'</div>'}
function setFocus(n,sound=true){
 let old=focus;focus=(n+choices.length)%choices.length;
 lobby.querySelectorAll('.item').forEach((e,i)=>{e.classList.toggle('on',i===focus);e.setAttribute('aria-current',i===focus?'true':'false')});if(sound&&old!==focus)ping(710,.052,.065)
}
function action(d=0){
 if(busy||!choices[focus])return;let b=choices[focus];
 if(d!==0&&!b.change)return;
 audioOn();ping(515,.12,.13,810);
 if(b.change){b.change(d||1);if(mode==='settings'){save();audioOn();resize();if(uniforms)uniforms.reflectMix.value=profile.quality>0?1:0}show(mode,focus)}else b.fn()
}
function toggleAudio(){profile.vol=profile.vol?0:2;audioOn();if(!profile.vol)silence();save();if(mode==='settings')show(mode,focus);else readyTitle();toast(profile.vol?'Audio on':'Audio muted')}
function full(){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Use the browser fullscreen command.'))}catch(e){toast('Use the browser fullscreen command.')}}
function renderMenu(markup,n,note='CAPE FEAR  /  NORTH CAROLINA'){
 lobby.innerHTML=header()+markup+footer(note);
 $('mute').onclick=toggleAudio;$('full').onclick=full;
 lobby.querySelectorAll('.item').forEach((e,i)=>{
 e.onpointermove=()=>{if(i!==focus)setFocus(i)};e.onclick=ev=>{setFocus(i,false);action(Number(ev.target.closest('[data-d]')?.dataset.d)||0)};
 e.onfocus=()=>setFocus(i,false);
 });setFocus(n,false);readyTitle()
}
function col(title,tag,content,other='',extra=''){
 return '<section class="layout"><div class="column '+extra+'"><div class="cap">'+tag+'</div><h2>'+title+'</h2>'+content+'</div>'+other+'</section>'
}
function moduleCard(body){return '<aside class="module">'+body+'</aside>'}
function subPage(page){returnFocus=focus;optionsFrom=mode;show(page)}
function back(){
 if(busy)return;
 switch(mode){
 case 'title':break;
 case 'drive':show('pause');break;
 case 'pause':case 'map':resume();break;
 case 'guide':case 'settings':show(optionsFrom,returnFocus);break;
 case 'garage':show('title',2);break;
 case 'career':case 'free':show('title',free?1:0);break;
 case 'replay':show('news');break;case 'news':show('title');break
 }
}
function show(page,n=0){
 let prior=mode;mode=page;choices=[];silence();audioUpdate();ctx.clearRect(0,0,scrW,scrH);
 let main=page==='title',garage=page==='garage',behind=['pause','map'].includes(page)||['guide','settings'].includes(page)&&optionsFrom==='pause';
 lobby.className=main?'':behind?'sub fromGame':garage?'sub fromGame showroom':'sub';
 world.style.visibility=behind||garage?'visible':'hidden';
 if(main){
 clearScene();game=car=null;mission=missions[selected];selectedRig=profile.rig;
 renderMenu('<main class="main"><h1>STORM<span>CHASER</span></h1><div class="kicker">Cape Fear Intercept</div>'+menu([
 btn('Career','play',()=>{free=false;show('career')},true),
 btn('Free chase','free',()=>{free=true;show('free')}),
 btn('Garage','garage',openGarage),
 btn('Field guide','guide',()=>subPage('guide')),
 btn('Settings','settings',()=>subPage('settings'))
 ])+'</main>',n);
 }
 if(page==='free'||page==='career'){
 free=page==='free';mission=free?{...freeCfg,id:freeCfg.area,name:'Free chase'}:missions[selected];
 let p=mission,active=free||selected<=profile.cleared;
 let order=contract(p);let list=[btn(active?'Start chase':'Locked  •  Finish chase '+pad(selected),'play',()=>active?launch():toast('Complete the previous chase to unlock this one.'),true)];
 if(!free)list.push(opt('Mission',pad(selected+1)+' / 12',d=>selected=(selected+12+d)%12));
 else list.push(opt('District',districts[p.area],d=>cycle(freeCfg,'area',4,d)),opt('Storm',kinds[p.kind],d=>cycle(freeCfg,'kind',8,d)),opt('Light',lightNames[p.light],d=>cycle(freeCfg,'light',3,d)));
 if(free)list.push(opt('Truck',rigs[freeRig].name,d=>freeRig=(freeRig+d+3)%3));
 if(!free)list.push(opt('Difficulty',levelNames[profile.level],d=>{cycle(profile,'level',3,d);save()}));
 list.push(opt('Crew',crew?'Driver + spotter':'Solo',()=>crew=!crew),btn('Back','back',back));
 let title=free?'Free chase':p.name;
 let mod=moduleCard('<div class="stat"><strong>'+districts[p.area].toUpperCase()+'</strong><b>'+kinds[p.kind]+'  •  '+wind[p.kind]+' MPH</b></div><canvas class="map" id="survey"></canvas><div class="smallrow"><span>'+rigs[free?freeRig:profile.rig].name.toUpperCase()+'</span><big>'+(free?'NO DEADLINE':order.need+' PROBE'+(order.need>1?'S':'')+(order.photo?' + PHOTO':order.west?'  /  INLAND RELAY':'  /  COAST RELAY'))+'</big></div>');
 renderMenu(col(title,free?'Open road    /    conditions':'Career    /    '+pad(selected+1)+' of 12'+'    '+('★'.repeat(profile.stars[selected]||0)),
 '<p>'+(crew?'Driver uses the first controller. Spotter uses the second pad or IJKL, U, O and H. With no pad, drive with WASD.':free?'Test any truck without a deadline. End the chase from Pause.':p.brief+(order.photo?' Bring back a storm photo worth $100 or more.':order.west?' Finish at the inland relay.':''))+'</p>'+menu(list),mod),n,free?lightNames[p.light]:cash(profile.cash)+'    /    '+profile.cleared+' of 12 clear    /    '+(profile.scores[selected]?'Best '+cash(profile.scores[selected]):'No score yet'));survey()
 }
 if(page==='settings'){
 let toggle=(t,k)=>opt(t,onoff(profile[k]),()=>profile[k]=!profile[k]);
 renderMenu(col('Settings','System    /    02',menu([
 opt('Graphics',['Performance','Balanced','Ultra'][profile.quality],d=>cycle(profile,'quality',3,d)),
 opt('Sound',['Off','Low','Medium','High'][profile.vol],d=>cycle(profile,'vol',4,d)),
 toggle('Radio voice','voice'),toggle('Steering assist','assist'),toggle('Controller rumble','rumble'),
 opt('Lightning',profile.flash?'Full':'Reduced',()=>profile.flash=profile.flash?0:1),btn('Back','back',back)
 ]),moduleCard('<div class="cap">Driver notes</div><p>Steering assist follows gentle bends when the stick is centered. You still control turns and braking.</p><p>Voice uses an available local US English voice. Radio captions always appear. Controller vibration depends on your browser and device.</p><div class="stamp">'+(canSave?'Progress saves in this browser':'Storage unavailable • Session only')+'</div>')),n)
 }
 if(page==='guide'){
 let list=[['Accelerate / brake','RT / LT','W / S'],['Steer','Left stick','A / D'],['Look around','Right stick','← → / I K'],['Drop probe','A','Space'],['Storm lock / photo','RS click / Y','V / P'],['Camera view','X','C'],['Relay / probe','B','E'],['Boost / handbrake','RB / LB','Shift / Q'],['Queue crossing','LS click','G'],['Cycle target','D-pad ↑','R'],['Recover truck','D-pad ↓','T'],['Radar / pause','View / Menu','Tab / Esc'],['Spotter cursor','Pad 2 stick','I J K L'],['Pin / probe / photo','P2 X / A / Y','H / U / O'],['Spotter target','P2 D-pad ↑','N'],['Sound / full screen','Header','M / F']];
 renderMenu(col('Field guide','Controls   /   Xbox + keyboard',
 '<p style="max-width:78em">Arm within 145 m and drive through the circle. A probe in strong winds earns $250. Click LS or press G near a marked turn and hold the throttle through both corners. Steer to cancel. Earn one star for the relay, one for all probes and one for a $450 photo.</p><div class="guideGrid">'+list.map(([a,b,c])=>'<div class="binding"><b>'+a+'</b><span>'+b+'</span><i>'+c+'</i></div>').join('')+'</div>'+menu([btn('Back','back',back)]),'','wide'),n)
 }
 if(garage){
 let t=selectedRig,r=rigs[t],owned=profile.owned[t],eq=profile.rig===t;
 let list=[opt('Vehicle',r.name,d=>{cycleGarage(d)}),btn(eq?'Equipped':owned?'Equip':('Buy   /   '+cash(r.cost)),'garage',()=>{
 if(eq)return;
 if(!owned&&profile.cash<r.cost)return toast('Earn '+cash(r.cost-profile.cash)+' more on career chases.');
 if(!owned)profile.cash-=r.cost;profile.owned[t]=true;profile.rig=t;save();show('garage',focus)
 })];
 for(let [i,label] of ['Armor','Engine','All-weather tires'].entries()){
 let k=profile.up[i],cost=(k+1)*425;
 list.push(btn(label+'   '+k+' / 3    ·    '+(k===3?'Max':cash(cost)),'settings',()=>{
 if(k===3)return toast('Upgrade at maximum');if(profile.cash<cost)return toast('Complete more career chases to earn credits.');profile.up[i]++;profile.cash-=cost;save();show('garage',focus)
 }))
 }
 list.push(btn('Back','back',back));
 renderMenu(col('Garage','Research fund   /   '+cash(profile.cash),'<p>'+r.desc+'</p>'+menu(list),'<div class="garageNote">'+Math.round((r.top+profile.up[1]*2.7)*2.237)+' MPH    /    '+(r.hp+profile.up[0]*22)+' HULL</div>'),n,'UPGRADES APPLY TO EVERY TRUCK')
 }
 if(page==='pause'){
 renderMenu(col('Paused',mission.name,menu([btn('Resume','play',resume,true),btn('Radar','free',()=>show('map')),btn('Field guide','guide',()=>subPage('guide')),btn('Settings','settings',()=>subPage('settings')),btn('Retry same track','retry',()=>launch(true)),btn(free?'End free chase':'Abandon chase','back',()=>free?finish(true,'Field log'):show('title'))]),'','slab'),n)
 }
 if(page==='map'){
 renderMenu(col('Storm track','Doppler radar','<p>White tracks your truck. Red is the forecast for the next '+game.horizon+' seconds. A probe adds nine seconds. The pulsing diamond marks a predicted $250 intercept. Blue roads carry floodwater.</p>'+menu([btn('Resume','play',resume,true),opt('Route to',game.index===3?(needsPhoto()?'Relay • Photo required':'Relay'):'Probe '+(game.index+1),selectProbe),btn('Recover truck','retry',()=>{resume();recover()})]),moduleCard('<div class="stat"><strong>'+districts[mission.area]+'</strong><b>'+kinds[mission.kind]+'</b></div><canvas class="map" id="survey" style="height:27em"></canvas>')),n);survey(true)
 }
 if(page==='replay'){
 renderMenu(col('Storm replay',districts[mission.area]+'    /    '+kinds[mission.kind],'<p>The white line follows your truck. Red follows the storm center. The radar replays the latest three minutes of the chase.</p><div class="stat"><strong>'+metres(game.closest)+' NEAREST PASS</strong><b>'+game.topWind+' MPH</b></div><br>'+menu([btn('Back to report','back',back,true)]),moduleCard('<div class="stat"><strong>CF 8  /  FIELD TRACK</strong><b>REPLAY</b></div><canvas class="map" id="survey" style="height:27em"></canvas>')),n);survey(true)
 }
 if(page==='news'){
 lobby.classList.add('report');
 let g=game;
 let card=moduleCard('<div class="newsImage"><img alt="Truck field camera" src="'+g.picture.toDataURL('image/jpeg',.9)+'"><div class="lower"><b>CF 8</b><span>'+districts[mission.area]+'   /   '+kinds[mission.kind]+'</span></div></div><div class="smallrow"><span>'+(g.photos?'BEST SHOT   '+cash(g.shotValue):'DASH CAMERA')+'</span><span>'+g.topWind+' MPH PEAK</span><span>'+metres(g.closest)+' CLOSEST</span></div>');
 let list=[];
 if(g.success&&!free&&mission.id<11)list.push(btn('Next chase','play',()=>{selected=mission.id+1;show('career')},true));
 list.push(btn('Retry same track','retry',()=>launch(true),!list.length));list.push(btn('New storm track','free',()=>launch()));if(g.photos)list.push(btn('Save photo','cam',()=>{let a=document.createElement('a');a.href=g.picture.toDataURL('image/jpeg',.94);a.download='Cape-Fear-'+Date.now()+'.jpg';a.click()}));
 if(g.feed.length>4)list.push(btn('Storm replay','free',()=>{g.playback=clock;show('replay')}));
 list.push(btn('Main menu','back',()=>show('title')));
 const peak=Math.max(0,...g.sites.map(site=>site.peak||0));
 let desc=free?'Field log saved for this run. Try a different storm or truck from Free chase.':
 g.success?(g.newBest?'Personal best  ·  ':'')+cash(g.earned)+' earned in '+ms(g.t)+'   '+'★'.repeat(g.stars)+'☆'.repeat(3-g.stars):
 g.reason==='Truck disabled'?'Watch for the core countdown. Hold back, take a different crossing or use the armored Interceptor.':
 g.count<g.need?'Arm the probe before you reach each circle. Use the map to select a missed site.':
 needsPhoto()?'Use the storm camera to file a $100 photo.':'Leave for the relay earlier or use boost on straight roads.';
 let stat=(label,value,c='')=>'<div class="result"><small>'+label+'</small><strong class="'+c+'">'+value+'</strong></div>';
 let details=stat('PROBES',g.count+' / 3',g.count===3?'ok':'')+stat('PEAK READING',peak?peak+' MPH':'—',g.bounty?'ok':'')+stat('INTERCEPTS',free||!g.success?g.bounty/interceptPay:'+'+cash(g.bounty),g.bounty?'ok':'');
 if(!free&&g.success){
  details+=stat('BASE + DATA',cash(g.basePay))+stat('TIME BONUS',cash(g.timePay))+stat('DIFFICULTY','+'+cash(g.earned-g.totalBase));
 }
 card=card.replace('</aside>','<div class="tally">'+details+'</div></aside>');
 if(g.success&&!free&&g.stars<3)desc+='<br>'+(g.count<3?'All three probes earn another star.':'Try for a $450 photo at 240–390 m.');
 renderMenu(col(free?'Chase recap':g.reason,'CF 8   /   storm desk', '<p>'+desc+'</p>'+menu(list),card,'recap'),n,'CAPE FEAR    /    WEATHER REPORT')
 }
}
function survey(live=false){
 let c=$('survey');if(!c)return;let w=c.width=Math.floor(c.clientWidth*1.6),h=c.height=Math.floor(c.clientHeight*1.6);if(h<=0||w<=0)return;
 let g=c.getContext('2d');g.scale(h/360,h/360);w=w*360/h;
 if(live){radar(g,w/2,180,173,true,mode==='replay');return}
 let r=rng(mission.area+13),p=plan();
 g.fillStyle='#0a232a';g.fillRect(0,0,w,360);
 let loc=(u,z)=>[w*.52+(center(z)+u)*.68,180+(z+100)*.154];
 for(let i=0;i<140;i++){let x=r()*w,y=r()*360;g.fillStyle='#173439';g.fillRect(x,y,r()*61,1)}
 for(let i=0;i<=360;i+=36)line(0,i,w,i,'#55737a44',1,g);
 for(let i=0;i<=w;i+=36)line(i,0,i,360,'#55737a44',1,g);
 for(let u of [0,offset])for(let z=-1130;z<965;z+=10)line(...loc(u,z),...loc(u,z+10),'#b5c3ae',2.7,g);
 for(let z of junctions)line(...loc(0,z),...loc(offset,z),'#b5c3ae',2.7,g);
 let cx=w*.646,cy=134;for(let i=0;i<6100;i++){
 let a=r()*TAU,d=r()*106,k=d*.23*sin(a*4)+d;
 g.fillStyle=d<20?'#fd4746b8':d<35?'#f88a3ab3':d<52?'#fece37a0':d<70?'#6fcd6b95':'#31c9b459';
 g.fillRect(cx+cos(a+d*.027)*k+r()*11,cy+sin(a+d*.027)*k*.86,3,3)
 }
 for(let o of [...p.sites,p.exit]){let [x,y]=loc(o.x-center(o.z),o.z);circle(x,y,13,ink,true,1,g);circle(x,y,11,o.i===3?mint:amber,true,1,g);textAt(o.i===3?'R':o.i+1,x,y,16,ink,'center','Face',g)}
 arrow(...loc(0,911),0,11,ice,g);textAt('N  ↑',24,26,19,mint,'left','Face',g);textAt('FORECAST',w-20,331,16,'#b4c6c6','right','Face',g)
}
async function openGarage(){
 if(busy)return;busy=true;$('load').hidden=false;
 try{await art;selectedRig=profile.rig;cycleGarage(0);show('garage')}catch(e){problem(e)}finally{busy=false;$('load').hidden=true}
}
function cycleGarage(d){
 selectedRig=(selectedRig+d+3)%3;game=car=null;mission=missions[0];initScene();makeRig(selectedRig);
 scene.background=new T.Color(0x182b32);sun.position.set(80,80,60);let lit=new T.DirectionalLight(0x73ddff,2.7);lit.position.set(-100,30,-60);scene.add(lit);
 let road=tex(images.pave,true);road.repeat.set(12,12);mesh(scene,new T.PlaneGeometry(100,100),paint(0x44555a,{map:road})).rotation.x=-PI/2;
 for(let i=0;i<4;i++)box(scene,0,.04,-5-i*1.2,38,.01,.13,i===0?0xec992d:0x597174);
 camera.fov=36;camera.position.set(0,3.45,11.85);camera.lookAt(0,1.53,0);camera.updateProjectionMatrix()
}
function drawGarage(dt){
 rig.base.position.x=camera.aspect*1.44;rig.base.rotation.y=sin(clock*.26)*1.23+.86;updateTruck(clock,dt);renderer.render(scene,camera)
}
function problem(e){console.error(e);show('title');toast('Graphics unavailable. Use Chrome with WebGL 2 and hardware acceleration. '+e.message)}
async function launch(repeat=false){
 if(busy)return;busy=true;$('loc').textContent=districts[mission.area].toUpperCase()+' • NC';$('load').hidden=false;mode='loading';silence();audioOn();
 try{await art;await new Promise(r=>setTimeout(r,35));startRun(repeat);renderDrive(0);resume()}catch(e){problem(e)}finally{busy=false;$('load').hidden=true}
}
function resume(){
 lobby.innerHTML='';lobby.className='';world.style.visibility='visible';mode='drive';choices=[];frameTime=performance.now();audioOn()
}
