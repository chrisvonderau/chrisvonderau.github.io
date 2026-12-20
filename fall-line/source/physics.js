const drive={turn:0,brake:0,tuck:0,grab:0,flip:0,jump:0};
function resetRide(){
 race={s:0,x:0,y:ground(0,0),speed:0,peak:0,yaw:0,cYaw:0,lean:0,brake:0,tuck:0,spin:0,flip:0,grab:0,grabTime:0,fall:0,elapsed:0,penalty:0,score:0,hits:0,miss:0,gate:0,combo:0,falls:0,air:false,vy:0,hang:0,airTotal:0,bestAir:0,lands:0,shake:0,burst:0,note:'',noteTime:0,count:3,log:[],key:hill.key+cfg.event};
 for(let e of env.gates)e.hit=0;
 env.lastS=-100;env.trace=0;env.track.geometry.setDrawRange(0,0);
 env.dust.life.fill(0);env.dust.pos.fill(-3000);env.dust.o.geometry.attributes.position.needsUpdate=true;
 if(env.chairs)for(let c of env.chairs)c.g.visible=false;
 try{ghostData=JSON.parse(localStorage.getItem(storage+race.key)||'[]')}catch{ghostData=[]}
}
function startRide(fresh=true){
 goTour=cfg.event===3;if(fresh)tourPts=0;
 resetRide();panel('count');voice(hill.voice);ding(460)
}
function award(message,pts=0,t=1.33){
 let r=race;r.score+=pts;r.note=message+(pts?'   +'+pts.toLocaleString('en-US'):'');r.noteTime=t
}
function pop(power){
 let r=race;if(r.air||r.fall||r.speed<1)return;
 r.air=true;r.grabTime=r.spin=r.flip=r.hang=0;
 r.vy=power-hill.slope*r.speed*cos(r.yaw);r.y+=.05;noise(.13,.22,1100);rumble(.16,80)
}
function recover(wipeout=false){
 let r=race;
 if(wipeout){
  r.fall=1;r.falls++;r.shake=.28;r.penalty+=2;r.speed*=.29;r.combo=0;rumble(.79,230);noise(.55,.83,510);
  award('Wipeout   +2s');if(r.falls===1)voice('recovery');return
 }
 r.x=route(r.s);r.y=ground(r.x,r.s);r.yaw=atan(tangent(r.s));r.cYaw=r.yaw;
 r.air=false;r.lean=r.spin=r.flip=r.grab=r.fall=0;r.speed=clamp(r.speed,4,13);
 env.lastS=-20;env.track.geometry.setDrawRange(0,0);r.safe=1
}
function land(){
 let r=race;
 r.air=false;r.shake=.066;r.burst=71;
 let turns=round(r.spin/PI),rolls=round(r.flip/TAU),fumble=abs(r.spin-turns*PI)>(cfg.assist?1.44:1.22)||abs(r.flip-rolls*TAU)>1.48;
 let label=[rolls?(rolls<0?'Front flip':'Back flip'):'',turns?abs(turns)*180+'°':'',r.grabTime>.17?(r.lastGrab<0?'Indy':'Melon'):''].filter(Boolean).join(' + ');
 r.grab=r.spin=r.flip=0;
 if(fumble){recover(true);return}
 r.combo=min(5,r.combo+1);r.lands++;r.airTotal+=r.hang;r.bestAir=max(r.bestAir,r.hang);
 let pts=round((r.hang*120+abs(turns)*155+abs(rolls)*470+r.grabTime*170)*r.combo);
 award(label||'Clean air',pts,1.65);noise(.23,.38,420);rumble(.38,114);
 if(r.lands===1||pts>2800&&r.lands%3===0)voice(pts>=1100?'big':'clean')
}
function finish(){
 let r=race;
 r.s=hill.len+8;r.x=route(r.s);r.y=ground(r.x,r.s);r.air=false;r.spin=r.flip=r.lean=r.grab=r.shake=r.fall=r.speed=0;
 r.time=r.elapsed+r.penalty;r.total=r.score+round(hill.len*clamp(1-r.time/(hill.len/9))*1.9);
 r.value=cfg.event===1?r.time:cfg.event===3?r.total:r.score;
 let was=cfg.best[r.key];r.record=was==null||(cfg.event===1?r.value<was:r.value>was);
 if(r.record){
  cfg.best[r.key]=r.value;storeProfile();
  try{localStorage.setItem(storage+r.key,JSON.stringify(r.log))}catch{}
 }
 if(goTour){tourPts+=r.total;if(cfg.tour===3){cfg.record=max(cfg.record,tourPts);storeProfile()}}
 panel('result');voice(goTour&&cfg.tour===3?'tour':r.record&&was!=null?'pb':'finish');ding(608);ding(912,.13)
}
function physics(dt){
 let r=race;
 if(mode==='count'){
  let digit=Math.ceil(r.count);r.count-=dt;
  if(r.count<=0){r.speed=5;panel('play');ding(1150);if(!speaking())voice('go')}
  else if(digit!==Math.ceil(r.count))ding(535);
  return
 }
 if(mode!=='play')return;
 r.elapsed+=dt;r.noteTime-=dt;r.shake=max(0,r.shake-dt*.46);r.safe=max(0,(r.safe||0)-dt);
 if(r.log.length<=r.elapsed*10&&r.log.length<5100)r.log.push([r.x,r.s,r.y,r.yaw,r.lean].map(a=>round(a*100)/100));
 if(r.fall){r.fall=max(0,r.fall-dt*.92);if(!r.fall)recover();return}
 let s=r.s,x=r.x,u=x-route(s),w=lane(s),off=abs(u)/w,slip=hill.i===2;
 let tilt=clamp(drive.turn,-1,1);
 r.lean=follow(r.lean,tilt,slip?5.9:8.8,dt);
 r.brake=follow(r.brake,drive.brake,11,dt);r.tuck=follow(r.tuck,drive.tuck*(1-r.brake),6.5,dt);
 if(!r.air){
  let bend=atan(tangent(s+6)),guide=cfg.assist?bend*(1-.52*abs(tilt))-(cfg.event===1?.14:.28)*clamp(u/12,-1,1)*(1-abs(tilt)):.0;
  let yaw=guide+r.lean*(1.08-.245*r.tuck)-Math.sign(u)*.63*smooth((off-.81)/.42);
  r.yaw=follow(r.yaw,clamp(yaw,-1.23,1.23),slip?3.21:4.66,dt);
  let slope=clamp(-incline(x,s)*cos(r.yaw),-.21,.58);
  let drag=(slip?.0045:.0065)-r.tuck*.0031+.004*abs(r.lean)+.026*max(0,off-.77);
  let accel=9.81*slope/sqrt(1+slope*slope)-.24-r.brake*(9+r.speed*.21)-drag*r.speed*r.speed;
  r.speed=clamp(r.speed+dt*accel,r.brake>.15?.05:2.7,35.2);
  if(drive.jump>0)pop(4.26)
 }else{
  r.hang+=dt;r.spin+=tilt*dt*4.46;r.flip+=drive.flip*dt*4.73;
  r.grab=drive.grab;if(r.grab){r.lastGrab=r.grab;r.grabTime+=dt}
  r.vy-=dt*9.81;r.y+=dt*r.vy;r.speed=min(36,r.speed+dt*1.12);
  if(cfg.assist&&r.vy+hill.slope*r.speed<0){
   if(abs(tilt)<.22)r.spin=follow(r.spin,round(r.spin/PI)*PI,8.9,dt);
   if(!drive.flip)r.flip=follow(r.flip,round(r.flip/TAU)*TAU,11,dt)
  }
 }
 drive.jump=max(0,drive.jump-dt);
 r.s+=dt*r.speed*cos(r.yaw);r.x+=dt*r.speed*sin(r.yaw);
 r.cYaw=follow(r.cYaw,r.yaw*.71+atan(tangent(r.s+8))*.16,5.86,dt);
 r.peak=max(r.peak,r.speed);
 let groundY=ground(r.x,r.s);
 if(r.air){
  if(r.y<=groundY&&r.hang>.073){r.y=groundY;land()}
 }else{
  r.y=groundY;let kick=launchAt(s,x);
  if(kick&&s<=kick.s&&r.s>kick.s&&abs(r.x-kick.x)<4.62&&r.speed>6)pop(clamp(r.speed*.172+kick.height*1.28,5.4,9.45))
 }
 if(!r.safe&&!r.fall&&(abs(r.x-route(r.s))>lane(r.s)*1.075||(!r.air&&env.debris.some(p=>abs(p.s-r.s)<1.49&&abs(r.x-p.x)<1.91))))recover(true);
 let post=env.gates[r.gate];
 if(post&&r.s>=post.s){
  r.gate++;
  if(abs(r.x-post.x)<=post.wide){post.hit=1;r.hits++;ding(785+r.combo*43);rumble(.1,46);let points=cfg.event===2?0:125;r.score+=points;
   if(!r.air&&r.noteTime<=0)award('Gate '+r.hits+(points?'   +125':''),0,.76)
  }else{
   post.hit=-1;r.miss++;
   if(cfg.event===1||goTour){r.penalty+=3;award('Missed gate   +3s',0,.95);ding(185)}
  }
 }
 if(r.s>=hill.len*.5&&s<hill.len*.5)voice('half');
 if(r.s>=hill.len-180&&s<hill.len-180)voice('final');
 if(r.s>=hill.len)finish()
}
