function prepareViews(){
 scene.children.slice().filter(o=>o.isPerspectiveCamera).forEach(disposeRig);
 walkers.forEach(disposeRig);torches.forEach(a=>{a.target.removeFromParent();a.removeFromParent()});walkers.length=0;torches.length=0;
 $('play').classList.toggle('split',players.length===2);$('h1').hidden=players.length<2;
 for(let p of players){
 let g=group();walkers.push(g);let coat=material(p.i?0x36acb3:0xe8983f),suit=material(0x434634);
 oval(g,coat,0,1.13,0,.33,.49,.26);box(g,suit,0,1.13,.27,.51,.67,.29);oval(g,iron,0,1.71,0,.214,.235,.228);oval(g,coat,0,1.83,0,.245,.147,.25);
 for(let s of [-1,1]){oval(g,suit,s*.148,.46,0,.139,.51,.15);oval(g,coat,s*.32,1.13,0,.12,.38,.126)}
 mergeParts(g);let lamp=new T.SpotLight(0xffefc3,82,41,.54,.69,1.35);scene.add(lamp,lamp.target);torches.push(lamp);
 let h=$('h'+p.i);h.innerHTML='<div class="goal"></div><div class="zone"></div><div class="dir"></div><div class="finder"><div class="glassfield"></div><div class="readingbox"><b class="reading"></b><div class="meter"><i class="acquire"></i></div><div class="scanstate"></div></div></div><div class="ret"></div><div class="threat" hidden></div><div class="pin"></div><div class="ping"></div><div class="prompt"></div><div class="kit vitals"></div><div class="hint"></div><div class="kit equip"></div>';
 let weapon=group(p.cam,.34,-.29,-.58);p.weapon=weapon;scene.add(p.cam);
 let black=material(0x1f2a27),orange=material(0xdd490e,null,{map:ivory.map,bumpMap:ivory.map,bumpScale:.04,roughness:.59}),metal=material(0x86857d,null,{metalness:.35});
 rod(weapon,black,[.04,-.21,.36],[0,-.072,.084],.094,.062,14);box(weapon,black,0,-.09,.068,.092,.215,.105).rotation.x=-.26;
 for(let j=0;j<5;j++)box(weapon,black,0,-.063-j*.02,.09,.118,.013,.104);
 rod(weapon,orange,[0,0,.094],[0,0,-.235],.071,.063,22);rod(weapon,metal,[0,0,.11],[0,0,.075],.075,.075,20);
 for(let j of [-.21,-.169,.057])rod(weapon,black,[0,0,j],[0,0,j-.017],.071,.071,20);
 box(weapon,black,0,.078,-.202,.018,.041,.027);box(weapon,amber,0,.096,-.187,.012,.011,.006);
 box(weapon,iron,0,.072,.078,.084,.016,.039);for(let s of [1,-1])box(weapon,amber,s*.034,.089,.079,.013,.018,.02);
 for(let j=0;j<5;j++){let t=.07-j*.013;rod(weapon,metal,[0,0,t],[0,0,t+.005],.076,.076,24)}
 box(weapon,black,0,.008,.139,.052,.095,.046);box(weapon,metal,0,.048,.164,.038,.013,.017);
 label(weapon,'S 27',0,-.024,.165,.041,.015,'#0000','#c4ad87');
 mergeParts(weapon);weapon.traverse(o=>o.castShadow=false)
 }}
function resize(){
 fitTitle();if(!R)return;let w=innerWidth,h=innerHeight;
 let q=opts.quality,ratio=min(devicePixelRatio,[.85,1.18,1.65][q],sqrt([9e5,1.95e6,3.4e6][q]/(w*h)));
 R.setPixelRatio(ratio);R.setSize(w,h,false);R.shadowMap.enabled=q>0;
 $('dust').width=w;$('dust').height=h
}
function updateHud(p){
 let el=$('h'+p.i),s=game.stage,q=guidePoint(p),a=delta(bearing(p,q)-p.yaw),d=dist(p,q),act=nearby(p),compass=['N','NE','E','SE','S','SW','W','NW'],direction=compass[(round(p.yaw*4/PI)%8+8)%8],loc=isCave(p)?'Echo Hollow':p.z>71?'Crash Ridge':p.z>24?'Amber Falls':p.z>-47?'Glass Marsh':'Observatory';
 function put(k,val){let e=el.querySelector('.'+k);if(e.prev!==val){e.innerHTML=val;e.prev=val}return e}
 let clockMinutes=floor((7.6+game.time/500*24)%24*60),time=('0'+floor(clockMinutes/60)).slice(-2)+':'+('0'+clockMinutes%60).slice(-2);
 put('goal','<b>'+chapters[s][0]+'</b>'+(q.waypoint||(s===2&&game.stock<2?'Salvage a striped crate':chapters[s][1]))+chargeMeter());
 put('zone',loc+'<br><b>'+(game.difficulty===3?'Nightfall':time)+' &nbsp; / &nbsp; '+(game.season===3?'Snow':game.storm>.5?'Storm':seasons[game.season])+'</b>');put('dir',direction+' &nbsp; '+String((round(p.yaw*180/PI)%360+360)%360).padStart(3,'0')+'°<div class="ticks"></div>');
 let x=clamp(.5+.5*Math.tan(clamp(a,-1.44,1.44))/(Math.tan(p.cam.fov*PI/360)*p.cam.aspect),.067,.933);
 let pin=put('pin',(x<.1?'◀ ':x>.9?'▶ ':'')+'<i></i>'+round(d)+' m');pin.style.left=(100*x)+'%';let elevation=atan2(height(q.x,q.z)+1.36-p.cam.position.y,d);
 pin.style.top=clamp(46-50*Math.tan(clamp(elevation-p.pitch,-1,1))/Math.tan(p.cam.fov*PI/360),24,67)+'%';pin.hidden=d<3||!!p.down||(s===4&&game.route==='generator'&&d<=24&&q.waypoint==='Protect the relay');
 if(p.danger>.13&&abs(x-.5)<.1&&parseFloat(pin.style.top)>30&&parseFloat(pin.style.top)<66)pin.style.top='28%';
 let xbox=players.length===2?slots[p.i]!=null:padMode;
 put('prompt',p.down?'Awaiting rescue · '+Math.ceil(p.down):act?(touching?'USE &nbsp; ':(xbox?'<kbd class="pad">X</kbd>':'<kbd>E</kbd>')+' ')+act.name:'');
 opticsHUD(p,el,put);
 put('vitals','<strong>+ '+Math.ceil(p.hp)+'</strong> &nbsp; '+(p.run?'RUN':p.low?'QUIET':p.exhaust?'Winded':players.length>1?'P'+(p.i+1):'HEALTH')+'<div class="bar"><i style="width:'+p.hp+'%"></i></div><div class="bar"><i style="width:'+round(p.stamina)+'%"></i></div>');
 put('equip','<strong>'+game.flares+' &nbsp; Flares</strong><br>'+game.lures+' lures &nbsp; / &nbsp; '+game.kits+' kits<br>'+game.stock+' salvage');
 put('hint',touching?'':players.length>1?(xbox?'X  Use  ·  LT  Scan  ·  View  Map':'E  Use  ·  Z  Scan  ·  M  Map'):xbox?'X  Use &nbsp; · &nbsp; LT  Scan &nbsp; · &nbsp; RT  Flare &nbsp; · &nbsp; Y  Lure &nbsp; · &nbsp; View  Map':'E  Use &nbsp; · &nbsp; Z  Scan &nbsp; · &nbsp; F  Flare &nbsp; · &nbsp; Q  Lure &nbsp; · &nbsp; R  Face goal &nbsp; · &nbsp; M  Map &nbsp; · &nbsp; Tab  Pack &nbsp; · &nbsp; P  Pause');
 el.style.boxShadow='inset 0 0 '+(p.hit*18)+'vh rgba(255,39,10,'+p.hit+')';el.style.backgroundColor=p.down?'#43080077':'transparent'
}
function view(p,dt,t){
 let cam=p.cam,fall=p.down>0,motion=opts.bob?1:0,head=height(p.x,p.z)+(p.low?1.03:fall?.56:1.73)+.045*sin(p.walk*2)*p.moving*motion;
 p.eyes=mix(p.eyes??head,head,decay(14,dt));cam.position.set(p.x,max(p.eyes,game.tide+.47)+p.lift,p.z);
 cam.rotation.set(p.pitch+motion*(p.shake*sin(t*67)+.044*p.kick),-p.yaw,fall?.32:motion*(.008*sin(p.walk)*p.moving+.18*p.shake*sin(t*62)),'YXZ');
 cam.fov=mix(cam.fov,p.scope?38:p.run?76:68,decay(12,dt));cam.aspect=innerWidth/players.length/innerHeight;cam.updateProjectionMatrix();
 let w=p.weapon;w.position.set((p.scope?0:.33)+motion*.018*cos(p.walk)*p.moving,(p.scope?-.12:-.298)+motion*(.004*sin(t*1.94)+.013*sin(2*p.walk)*p.moving),-.58+p.kick*.14);w.rotation.set(p.kick*.26,p.scope?0:.27,-.072);
 let lamp=torches[p.i];lamp.position.copy(cam.position);lamp.target.position.copy(cam.position).add(cam.getWorldDirection(tw));lamp.visible=p.light||isCave(p);
 let o=walkers[p.i];o.position.set(p.x,cam.position.y-1.74,p.z);o.rotation.y=-p.yaw;
 updateHud(p)
}
function draw(cam,i,n){
 let width=innerWidth/n,left=max(i,0)*width;R.setScissor(left,0,width,innerHeight);R.setViewport(left,0,width,innerHeight);R.setScissorTest(true);R.clear();
 for(let p of players){walkers[p.i].visible=i>=0&&p.i!==i;p.weapon.visible=i===p.i&&!p.down&&!p.scope}
 sky.position.copy(cam.position);rain.position.copy(cam.position);rain.position.y-=4;rain.visible=(game.storm>.14||game.season===3)&&!isCave(cam.position);
 R.render(scene,cam)
}
function flight(dt){
 let t=scriptTime+=dt,k=clamp(t/13),cam=cinemaCamera;
 if(t>13.1){wake();return}
 if(t>1&&t-dt<=1)tell('Tower','Survey Two-Seven. We have two returns on radar. Confirm your position.',4.9);
 if(t>6&&t-dt<=6){tell('Survey 27','That second plane… that’s us.',4);boom(2.6);sample('rumble2',.61)}
 if(t>10.8&&t-dt<=10.8){boom();buzz(players[0],.56,430)}
 cam.position.set(-26*(1-k)+8*sin(PI*k),68*(1-pow(k,2.7))+6.1,148-47*k);
 cam.aspect=innerWidth/innerHeight;cam.fov=67+sin(k*PI)*13;cam.updateProjectionMatrix();cam.lookAt(0,16*(1-k)+3.8,12+73*k);cam.rotateZ(.09*sin(k*7)+.048*sin(t*34)*k*k);draw(cam,0,1)
}
let flecks=Array.from({length:91},()=>[Math.random(),Math.random(),.36+Math.random(),Math.random()*7]);
function dust(t){
 const el=$('dust'),c=el.getContext('2d'),w=el.width,h=el.height;c.clearRect(0,0,w,h);for(let [x,y,r,k] of flecks){c.globalAlpha=(.36+.34*sin(t+k))*min(1,r);c.fillStyle='#ffcf74';c.beginPath();c.arc(x*w+sin(k+t*.5)*18,((y-t*.012*r)%1+1)%1*h,r,0,TAU);c.fill()}
}
function frame(now){
 let dt=min(.083,max(.0001,(now-timeLast)/1000));timeLast=now;let controls=pollPads();
 if(state==='play'||state==='intro'){
 updateGroves();anim+=dt;let t=anim;wind.value=t;
 if(state==='play'){
 game.time+=dt;game.elapsed+=dt;
 for(let p of players){move(p,readInput(p.i,controls),dt);if(state!=='play')break}
 if(state==='play'){ai(dt,t);if(state==='play'){updateEffects(dt);relayStep(dt)}}
 }
 if(state==='intro'||state==='play'){updateWeather(dt,t);lighting(t,dt);updateSites(t);ambienceTick(dt);
 if(state==='intro'){players.forEach(p=>$('h'+p.i).hidden=true);flight(dt)}
 else{players.forEach(p=>{$('h'+p.i).hidden=false;view(p,dt,t)});for(let p of players)draw(p.cam,p.i,players.length)}
 }
 }else if(state==='finale'){closeShot(dt)}else if(state!=='loading'&&now-rendered>33){dust(now*.001);rendered=now}
 pushed.clear();dx=dy=0;requestAnimationFrame(frame)
}
function titleTexture(){
 let c=document.createElement('canvas');c.width=1024;c.height=296;let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1024,296);let f=rng(212);
 for(let i=0;i<10000;i++){ctx.clearRect(f()*1024,f()*296,.4+f()*1.9,.75+f()*1.45)}
 document.querySelector('h1').style.maskImage='url('+c.toDataURL()+')';document.querySelector('h1').style.maskSize='100% 100%'
}
$('audio').onclick=muteSound;$('full').onclick=fullscreen;toolsUI();touchSetup();titleTexture();addEventListener('resize',()=>{resize();$('dust').width=innerWidth;$('dust').height=innerHeight});$('dust').width=innerWidth;$('dust').height=innerHeight;
window.speechSynthesis?.getVoices();home();document.fonts.ready.then(fitTitle);requestAnimationFrame(frame);

// A restart only releases private meshes and textures. The shared world stays resident.
function disposeRig(root){
 const shapesInUse=new Set(Object.values(shapes)),shared=new Set([iron,amber,copper,ivory,red,blue]),toRelease=new Set();
 root.traverse(o=>{
  if(o.isMesh&&!shapesInUse.has(o.geometry))toRelease.add(o.geometry);
  if(o.material&&!shared.has(o.material)){
   toRelease.add(o.material);
   if(o.material.map&&o.material.map!==ivory.map&&!Object.values(maps).includes(o.material.map))toRelease.add(o.material.map)
  }
 });
 for(let v of toRelease)v.dispose();root.removeFromParent()
}
function disposeEffect(e){
 e.obj.traverse(o=>{if(o.isSprite)o.material.dispose()});
 e.obj.removeFromParent()
}

// A short final shot in the live scene. It never advances the saved simulation.
let endingShot=null;
function finale(i){
 if(!endings.includes(i))endings.push(i);
 write('endings',endings);speechStop();hideMenu();state='finale';scriptTime=0;timeLast=performance.now();
 for(let p of players){$('h'+p.i).hidden=true;torches[p.i].visible=false;buzz(p,.36,310)}
 $('touch').hidden=true;$('notify').textContent='';
 $('cinema').innerHTML='<b>SURVEY 27 &nbsp; / &nbsp; '+['RETURN','ISOLATION','REVERSAL'][i]+'</b><span>'+keycap('A','ENTER')+' &nbsp; SKIP</span>';
 endingShot={i,visible:wire.map(w=>w.visible),sky:sky.material.uniforms.tm.value};
 tell(['Pilot','Field camp','Tower'][i],['Survey Two-Seven, the runway is clear. Why can I still hear you?','One last transmission. Tell them we found a place worth keeping.','One return on radar, Survey Two-Seven. Welcome back.'][i],6.2);
 note([73.42,49,110][i],5,.18,[293.66,27.5,55][i],'sine');boom(1.3)
}
function endFinale(){
 if(!endingShot)return;
 const {i,visible,sky:time}=endingShot;endingShot=null;
 gate.scale.setScalar(1);endArc.material.opacity=.56;gate.visible=true;
 wire.forEach((o,k)=>o.visible=visible[k]);sky.material.uniforms.tm.value=time;
 $('cinema').style.backgroundColor='';$('cinema').innerHTML='';$('subtitle').textContent='';
 finish(i)
}
function closeShot(dt){
 let t=scriptTime+=dt,k=clamp(t/6.5),u=k*k*(3-2*k),cam=cinemaCamera;
 if(t>=6.5){endFinale();return}
 let {i,sky:origin}=endingShot;
 const {x,z}=portal,h=height(x,z)+4.17;
 cam.aspect=innerWidth/innerHeight;cam.fov=64;cam.up.set(0,1,0);
 gate.material.uniforms.t.value=anim+(i===2?-2:1)*t;
 endArc.material.opacity=.56+.37*u;
 if(i===0){
  cam.position.set(x+5.2*(1-u)**2,h-2.25*(1-u),z+17.5*(1-k**1.7)+.16);
  cam.lookAt(x,h,z);cam.fov+=19*k*k
 }else if(i===1){
  cam.position.set(x-3+8*u,h-1.1+15*u,z+9+24*u);cam.lookAt(x,h+2*u,z);
  let f=1-smooth(.16,.63,k);gate.scale.setScalar(max(.001,f));gate.visible=f>.01;
  wire.forEach((o,j)=>o.visible=k<.28+.08*(3-j))
 }else{
  cam.position.set(x+sin(k*TAU)*6,h+sin(k*PI)*8,z+14-11*u);
  cam.lookAt(x,h,z);if(opts.bob)cam.rotateZ(.19*sin(k*TAU));cam.fov+=14*u;
  sky.material.uniforms.tm.value=origin-120*u;
  wire.forEach((o,j)=>o.visible=sin(t*5+j*1.4)>-.55)
 }
 if(k>=.63&&(t-dt)/6.5<.63){boom(.84);for(let p of players)buzz(p,.52,250)}
 let fade=smooth(.79,1,k);
 $('cinema').style.backgroundColor='rgba('+['231,252,244','1,9,11','110,235,248'][i]+','+fade+')';
 cam.updateProjectionMatrix();draw(cam,-1,1)
}
