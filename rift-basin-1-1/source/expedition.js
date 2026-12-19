// Field instruments, encounters and the relay. Saves use plain values, never scene nodes.
const batterySite={x:-72,z:-52};
const names={sauropod:'Sauropod',raptor:'Raptor',rex:'Tyrannosaurus'};
const fieldTips={
 sauropod:'A running herd can give away a nearby hunter. Watch where it came from.',
 raptor:'Raptors flank their prey. Throw a scent lure across the trail, then crouch and slip past.',
 rex:'A tyrannosaur scatters raptors. Break its line of sight behind a boulder before changing direction.'
};
let cellMesh,relayGlow,relayPulse,alertPosts=[],worldBuckets=new Map();
const cellId=(x,z)=>(Math.floor(x/8)+50)*128+Math.floor(z/8)+50;
function buildCover(){
 worldBuckets.clear();
 for(let b of walls){
  for(let i=Math.floor((b.x-b.r)/8);i<=Math.floor((b.x+b.r)/8);i++)
  for(let j=Math.floor((b.z-b.r)/8);j<=Math.floor((b.z+b.r)/8);j++){
   const k=cellId(i*8,j*8);if(!worldBuckets.has(k))worldBuckets.set(k,[]);worldBuckets.get(k).push(b)
  }
 }
}
function clearView(a,b,eyeA=1.6,eyeB=1.4){
 const dx=b.x-a.x,dz=b.z-a.z,ll=dx*dx+dz*dz;if(ll<.25)return true;
 const n=Math.ceil(Math.sqrt(ll)/1.25),y1=height(a.x,a.z)+eyeA,y2=height(b.x,b.z)+eyeB;
 let prev=-1;
 for(let i=0;i<=n;i++){
  const t=i/n,x=a.x+t*dx,z=a.z+t*dz,y=mix(y1,y2,t);
  if(i>0&&i<n&&height(x,z)>y)return false;
  let k=cellId(x,z);if(k===prev)continue;prev=k;let list=worldBuckets.get(k);if(!list)continue;
  for(let c of list){
   let f=((c.x-a.x)*dx+(c.z-a.z)*dz)/ll;
   if(f<=.001||f>=.999)continue;
   let r=c.r*.89;
   if((a.x+dx*f-c.x)**2+(a.z+dz*f-c.z)**2<r*r&&mix(y1,y2,f)<height(c.x,c.z)+(c.tall?30:2.2*c.r+.3))return false;
  }
 }
 return true
}
function refuge(p){
 return p.down>0||p.hp<=0||isCave(p)||p.z>72||game.stage<1||
  (game.stage>=3&&dist(p,camp)<8)||(p.z<-56&&abs(p.x)<23)
}
function lureOrFlare(b){
 let best=null,rank=0;
 for(let e of effects){
  if(e.ttl<=0)continue;
  let flare=e.kind==='flare',d=dist(b,e),range=flare?(b.rap?12:15):33;
  if(d>range||(!flare&&!e.landed))continue;
  let score=(flare?3:1)-d/range;
  if(score>rank){rank=score;best=e}
 }
 return best
}
function sensed(b,p,level){
 let d=dist(b,p);if(refuge(p)||d>40)return false;
 let recent=b.alert>0&&dist(p,b.last)<8,front=cos(bearing(b,p)-b.yaw)>(recent?-.48:.12);
 let seen=(front?(p.low?9:23):3.6)*(game.difficulty===3&&!p.light?.68:1)*(1-.27*game.storm);
 let heard=(p.run?33:p.moving>.1?(p.low?2.6:9):1.5)*(1-game.storm*.55);
 if(d>max(3,seen*level,heard*level))return false;
 // Footsteps may prompt a search around a corner. A bite requires a clear sightline.
 if(clearView(b,p,b.rap?1.18:3.5,p.low?.84:1.55))return true;
 if(d<heard*.7*level&&b.alert<=0){b.search=2.7;b.last={x:p.x,z:p.z}}
 return false
}
function traceThreat(q,b){
 if(refuge(q)||b.herb||b.escape>0||b.mode==='Distracted')return;
 const d=dist(q,b);if(d>31)return;
 const risk=clamp(1-d/31)*(b.alert>0?1:b.search>0?.68:.44);
 if(risk>q.danger){q.danger=risk;q.threat=b}
}
function scan(p,dt){
 if(!p.scope||p.down){p.scan=null;p.scanTime=0;return}
 let best=null,score=1,eye=(p.low?1:1.67)+p.lift;
 for(let b of beasts){
  const d=dist(p,b);if(d>57||d<.5)continue;
  const err=abs(delta(bearing(p,b)-p.yaw));
  const y=height(b.x,b.z)+2.64*b.scale-height(p.x,p.z)-eye;
  let pitch=atan2(y,d);
  const weight=hypot(err/(.06+1.15*b.scale/d),abs(p.pitch-pitch)/(.07+1.15*b.scale/d));
  if(weight<score&&clearView(p,b,eye,b.scale*2.64)){best=b;score=weight}
 }
 if(best!==p.scan){p.scanTime=0;p.scan=best}
 if(!best)return;
 p.scanTime=min(1,(p.scanTime||0)+dt/.7);
 if(p.scanTime>=1&&!game.sightings.includes(best.kind)){
  game.sightings.push(best.kind);game.journal.push(names[best.kind]+' · '+fieldTips[best.kind]);game.stock++;
  toast(names[best.kind]+' logged   /   +1 salvage');buzz(p,.17,110);note(840,.19,.16,1120);
  if(game.sightings.length===3){game.kits++;game.flares+=2;toast('Survey complete   /   +2 flares   +1 kit',4);chime()}
  snapshot()
 }
}
function signalInfo(){
 if(game.tracking!=null)return 'Follow the beacon to recorder 0'+(game.tracking+1)+'. Use the map to return to your mission.';
 if(game.stage!==4)return chapters[game.stage][2];
 if(game.route==='generator')return 'Keep one explorer inside the amber perimeter while the generator charges. Use the barriers and throw lures.';
 if(game.battery)return 'Fit the silent power cell at the relay. Follow the signal east.';
 if(game.detour)return 'Head northwest of the hollow. Take the silent power cell under the white dish.';
 return 'Take the west ridge detour for quiet power or head east and defend the noisy generator.'
}
function newSites(){
 const g=ground(batterySite.x,batterySite.z);
 const canvas=material(0xad8c51,'rock',{side:T.DoubleSide});
 for(let i of [-1,1]){
  for(let k of [-1,1])rod(g,iron,[i*3,-1,k*2.25],[i*3,3.1+i*.2,k*2.25],.067);
  box(g,canvas,i*1.67,3.46,-.06,3.65,.11,5.24).rotation.z=-i*.33;
  box(g,iron,i*2,.49,-1.52,1.29,.98,.93);box(g,ivory,i*2,.78,-1.52,1.31,.12,.96)
 }
 rod(g,iron,[0,0,-2.54],[0,7,-2.54],.123);
 let dish=cyl(g,ivory,0,6.5,-2.54,1.75,.48,.88,28);dish.rotation.x=1.05;
 label(g,'S  27    /    AUX',0,2.89,2.3,2.29,.55,'#182a28','#f5daac');
 box(g,iron,0,.49,0,2.24,.98,1.1);box(g,copper,0,1,0,2.42,.09,1.2);
 cellMesh=group(g,0,1.41,0);cyl(cellMesh,blue,0,0,0,.23,.23,.71,15);
 for(let y of [-.29,.29])cyl(cellMesh,iron,0,y,0,.26,.26,.14);
 glow(cellMesh,0,0,0,2.84,0x37e8ed,.7);
 mergeParts(g);
 let metal=material(0x6a7163,'rock',{roughness:.68,bumpMap:maps.rock,bumpScale:.09});
 for(let j=0;j<6;j++){let a=j*TAU/6,x=mast.x+sin(a)*8,z=mast.z+cos(a)*8;
 if(j===1||j===4)continue;
 let p=ground(x,z);p.rotation.y=-a;
 for(let k=-1;k<=1;k++){
  box(p,metal,k*1.2,.6,0,1.18,2.52,1.2);
  for(let s of [-1,1]){
   box(p,iron,k*1.2+s*.49,.83,0,.086,2.13,1.24);
   for(let n=-1;n<2;n++)box(p,copper,k*1.2+n*.23,1.48,s*.61,.12,.36,.03).rotation.z=-.46;
   box(p,iron,k*1.2,.95,s*.61,1.14,.11,.07)
  }
  box(p,iron,k*1.2,1.88,0,1.19,.14,1.23);box(p,amber,k*1.2,1.88,0,.44,.069,1.24);
  body(x+cos(a)*k*1.2,z+sin(a)*k*1.2,.76)
 }mergeParts(p)
 }
 for(let j=0;j<18;j++){let a=j*TAU/18,x=mast.x+sin(a)*24,z=mast.z+cos(a)*24;
 let post=ground(x,z);rod(post,iron,[0,-.2,0],[0,1.9,0],.042);box(post,amber,0,1.85,0,.16,.48,.16);glow(post,0,1.86,0,2.2,0xffac32);alertPosts.push(post)}
 let r=ground(mast.x,mast.z);relayGlow=glow(r,0,5,0,14,0xff7836);
 relayPulse=mesh(new T.RingGeometry(.985,1,96),flat(0xffbe62,{side:T.DoubleSide,transparent:true,depthWrite:false}),r,0,5,0,false);
 relayPulse.rotation.x=-PI/2;buildCover()
}
function updateRelay(t){
 cellMesh.visible=!game.battery&&game.stage<5;
 let on=game.route==='generator'&&game.stage===4;
 relayGlow.visible=relayPulse.visible=on;for(let p of alertPosts)p.visible=on;
 if(on){relayPulse.scale.setScalar(1+(t*6)%23);relayPulse.material.opacity=.6*(1-(t*6)%23/23);
 relayGlow.material.opacity=.36+.26*sin(8*t)}
}
function towerChoice(){
 if(game.battery||game.route==='generator'){tuning();return}
 menu('route','Power failure','<p>A generator can power the transmitter, but every hunter in the marsh will hear it. The western survey post has a silent cell.</p>',[
 ['audio','Use generator',()=>tuning(),relayDuration()+' s'],
 ['map','Track the cell',()=>{game.tracking=null;game.detour=true;snapshot();resume();focusTarget(players[0]);toast('West ridge marked')}],
 ['back','Step away',resume]],resume,'Both routes lead to the observatory.',0,'Glass Marsh   /   Auxiliary power')
}
function relayDuration(){return [12,22,28,32][game.difficulty]}
function sendSignal(){
 resume();if(state!=='play')return;
 if(game.battery){game.route='cell';towerSuccess();return}
 game.route='generator';game.tracking=null;game.detour=false;game.charge=0;game.pulse=0;
 game.lures+=2;game.flares+=1;players.forEach(p=>p.invul=3);snapshot();
 tell('Transmitter','Keep within the amber perimeter. Use the barriers. They heard us.',5);
 toast('Emergency cache   /   +2 lures   +1 flare');boom(.65)
}
function relayStep(dt){
 if(game.stage!==4||game.route!=='generator')return;
 let powered=players.some(q=>!q.down&&dist(q,mast)<=24);
 if(!powered)return;
 game.charge+=dt;
 if(game.charge>=relayDuration()){towerSuccess();return}
 if(game.charge>=game.pulse){
  game.pulse+=6;note(220,.45,.13,83,'triangle');
  for(let b of beasts)if(!b.herb&&dist(b,mast)<(b.rap?44:65)&&!b.alert&&b.escape<=0){
   b.search=7;b.last={x:mast.x+sin(b.id)*4,z:mast.z+cos(b.id)*4}
  }
  if(game.pulse===6)sample('roar1',.7)
 }
 if(relayDuration()-game.charge<=3&&floor(game.charge)!==floor(game.charge-dt))note(780,.19,.09)
}
function towerSuccess(){
 let quiet=game.route==='cell';
 for(let p of players){p.invul=4;buzz(p,.41,260)}
 for(let b of beasts)if(!b.herb&&dist(b,mast)<32){b.escape=4;b.away=bearing(mast,b);b.alert=b.search=0}
 advance('Signal received. At the observatory, steer the light east, then north.');boom(.78);
 toast((quiet?'Silent relay':'Transmission complete')+'   /   Checkpoint saved',3)
}
function opticsHUD(p,el,put){
 const b=p.threat,seen=b&&p.danger>.13&&!p.down;
 const arc=el.querySelector('.threat');
 arc.hidden=!seen;
 if(seen){
  const angle=delta(bearing(p,b)-p.yaw),hot=b.mode==='Hunting';
  arc.style.transform='translate(-50%,-50%) rotate('+angle+'rad)';
  arc.classList.toggle('hot',hot);
  if(hot&&!p.hunted)buzz(p,.22,130);
  p.hunted=hot;
  let side=abs(angle)>2.4?'behind':abs(angle)<.64?'ahead':angle<0?'left':'right';
  put('ping',names[b.kind]+' '+side+' &nbsp; / &nbsp; '+b.mode)
 }else{
  p.hunted=false;
  put('ping',p.down?'':p.low?'Moving quietly':p.light?'Lamp on':'')
 }
 const scope=p.scope&&!p.down;
 el.classList.toggle('scanning',!!scope);
 if(scope){
  let o=p.scan,logged=o&&game.sightings.includes(o.kind);
  put('reading',o?names[o.kind]+' &nbsp; / &nbsp; '+round(dist(p,o))+' m':'Center an animal');
  put('scanstate',o?(o.mode||'Watching')+' &nbsp; · &nbsp; '+(logged?'Recorded':'Scanning'):'Field survey &nbsp; '+game.sightings.length+' / 3');
  el.querySelector('.acquire').style.transform='scaleX('+(logged?1:p.scanTime||0)+')'
 }
}
function chargeMeter(){
 if(game.stage!==4||game.route!=='generator')return '';
 let on=players.some(p=>!p.down&&dist(p,mast)<=24);
 return '<div class="volts">'+(on?'Charging':'Paused')+' &nbsp; '+Math.ceil(relayDuration()-game.charge)+' s left<div class="meter"><i style="width:'+floor(100*game.charge/relayDuration())+'%"></i></div></div>'
}
function mapOptions(){
 let a=[['book','Field notes',journal]],p=players[0];
 if(game.stage!==4||game.route!=='generator'){
  if(game.stage===4&&!game.battery)a.push(['compass',game.detour?'Track the relay':'Track silent cell',()=>{game.detour=!game.detour;track(null)}]);
  let rec=archive.map((o,i)=>i).filter(i=>!game.logs.includes(i)).sort((i,j)=>dist(p,archive[i])-dist(p,archive[j]))[0];
  if(rec!=null)a.push(['audio',game.tracking!=null?'Stop tracking':'Track recorder',()=>track(game.tracking!=null?null:rec),game.tracking!=null?'':'0'+(rec+1)])
 }
 a.push(['back','Return to valley',resume]);return a;
 function track(id){game.tracking=id;snapshot();resume();focusTarget(p);toast(id!=null?'Recorder marked':game.detour?'West ridge marked':'Objective marked')}
}
