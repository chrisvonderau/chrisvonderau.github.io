const drive={turn:0,brake:0,tuck:0,grab:0,flip:0,jump:0};
function resetRide(){
 race={switchSide:0,recent:[],nextFrame:0,clip:null,splits:[],bestTrick:0,clean:0,streak:0,streakBest:0,lastFlat:-100,lastTrick:'',repeat:0,compress:0,armed:null,s:0,x:0,y:ground(0,0),speed:0,peak:0,yaw:0,cYaw:0,lean:0,brake:0,tuck:0,spin:0,flip:0,grab:0,grabTime:0,fall:0,elapsed:0,penalty:0,score:0,hits:0,miss:0,gate:0,combo:0,falls:0,air:false,vy:0,hang:0,airTotal:0,bestAir:0,lands:0,shake:0,burst:0,note:'',noteTime:0,count:3,log:[],key:hill.key+cfg.event};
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
 let r=race;r.feedback='';r.score+=pts;r.note=message+(pts?'   +'+pts.toLocaleString('en-US'):'');r.noteTime=t
}
function pop(power,ramp=false,boost=false){
 let r=race;if(r.air||r.fall||r.speed<1)return;
 r.air=true;r.ramp=ramp;r.boost=boost;r.armed=null;r.steerLock=ramp&&abs(drive.turn)>.22;r.grabTime=r.spin=r.flip=r.hang=0;
 r.vy=power-hill.slope*r.speed*cos(r.yaw);r.y+=.05;noise(.13,.22,1100);rumble(.16,80)
}
function recover(wipeout=false){
 let r=race;
 r.streak=r.combo=r.repeat=0;r.lastTrick='';r.armed=null;r.compress=0;
 if(wipeout){
  r.air=false;r.y=ground(r.x,r.s);r.grab=r.spin=r.flip=0;
  r.fall=1;r.falls++;r.shake=.28;r.penalty+=2;r.speed*=.29;r.combo=0;rumble(.79,230);noise(.55,.83,510);
  award(cfg.event===1||goTour?'Wipeout   +2s':'Wipeout');if(r.falls===1)voice('recovery');return
 }
 r.x=route(r.s);r.y=ground(r.x,r.s);r.yaw=atan(tangent(r.s));r.cYaw=r.yaw;
 r.switchSide=0;r.air=false;r.lean=r.spin=r.flip=r.grab=r.fall=0;r.speed=clamp(r.speed,4,13);
 env.lastS=-20;env.track.geometry.setDrawRange(0,0);r.safe=1
}
function land(){
 let r=race,err=posture(r),grade=err<.21?'Stomped':err<.67?'Clean':'Skidded';
 if(abs(r.grab)>.1&&grade==='Stomped')grade='Clean';
 r.air=false;r.shake=.03+min(.15,err*.14);r.burst=round(37+min(54,r.hang*20));r.compress=1;
 let turns=round(r.spin/PI),rolls=round(r.flip/TAU);
 let label=[rolls?((abs(rolls)>1?abs(rolls)+'× ':'')+(rolls<0?'Front flip':'Back flip')):'',turns?abs(turns)*180+'°':'',r.grabTime>.17?(r.lastGrab<0?'Indy':'Melon'):''].filter(Boolean).join(' + ');
 r.grab=r.spin=r.flip=0;
 if(err>1){recover(true);return}
 r.switchSide^=abs(turns)%2;
 r.lands++;r.airTotal+=r.hang;r.bestAir=max(r.bestAir,r.hang);
 let scrub=grade==='Skidded',perfect=grade==='Stomped';
 if(scrub){r.speed*=.78;r.combo=0}
 else if(perfect)r.clean++;
 // A flat ollie is useful for balance and clearing rocks. It cannot mint points or stack flow.
 let valid=!!label&&(r.ramp||r.s-r.lastFlat>=62),pts=0;
 if(valid){
  if(!r.ramp)r.lastFlat=r.s;
  let repeat=label===r.lastTrick;
  r.repeat=repeat?r.repeat+1:0;r.lastTrick=label;
  if(!scrub&&r.ramp)r.combo=repeat?1:min(4,r.combo+1);
  let base=abs(turns)*165+abs(rolls)*480+(r.grabTime>.17?105+min(r.grabTime,2)*58:0);
  pts=round((base+(r.ramp?100*r.hang:0))*(r.ramp?(1+.35*max(0,r.combo-1)):.38)*(r.boost?1.23:1)*(perfect?1.15:scrub?.42:1)*max(.28,1-.33*r.repeat));
  if(pts>r.bestTrick){r.bestTrick=pts;r.bestLabel=label}
 }else if(r.ramp&&!label){pts=round((r.boost?142:78)*(scrub?.42:1))}
 if(r.ramp||pts)highlight(r,(label||'Straight air')+'   /   '+grade,pts+r.hang*3);
 let msg=valid?(r.repeat?'Repeat · ':'')+label:label?'Space out tricks':r.ramp?(r.boost?'Pop bonus':'Air'):grade;
 if(scrub)msg='Skidded'+(valid?' · '+label:'');
 if(cfg.event===1){award(scrub?'Skidded · speed lost':grade,0,.76)}
 else award(msg,pts,1.48);
 r.feedback=valid&&cfg.event!==1?(grade+(r.boost?'  /  Timed pop':'')+(r.ramp&&r.combo>1?'  /  Flow '+r.combo:' ')):'';
 noise(.23,.38,420);rumble(scrub?.63:.27,110);
 if(pts>0&&(r.lands===1||pts>1050&&r.lands%3===0))voice(pts>=1050?'big':'clean')
}
function finish(){
 let r=race;
 r.switchSide=0;r.compress=0;r.s=hill.len+8;r.x=route(r.s);r.y=ground(r.x,r.s);r.air=false;r.spin=r.flip=r.lean=r.grab=r.shake=r.fall=r.speed=0;
 r.time=Math.round((r.elapsed+r.penalty)*100)/100;r.total=goTour?stageScore(r):r.score+round(hill.len*clamp(1-r.time/(hill.len/9))*1.9);
 r.value=cfg.event===1?r.time:cfg.event===3?r.total:r.score;
 r.medal=medalOf(r.value);let was=r.was=cfg.best[r.key];r.record=was==null||(cfg.event===1?r.value<was:r.value>was);
 if(r.record){
  cfg.best[r.key]=r.value;cfg.splits??={};cfg.splits[r.key]=r.splits;storeProfile();
  try{localStorage.setItem(storage+r.key,JSON.stringify(r.log))}catch{}
 }
 if(goTour){tourPts+=r.total;if(cfg.tour===3){cfg.record=max(cfg.record,tourPts);storeProfile()}}
 panel('result');voice(goTour&&cfg.tour===3?'tour':r.record&&was!=null?'pb':'finish');ding(608);ding(912,.13)
}
function physics(dt){
 let r=race;
 if(mode==='replay'){advanceClip(dt);return}
 if(mode==='count'){
  let digit=Math.ceil(r.count);r.count-=dt;
  if(r.count<=0){r.speed=5;panel('play');ding(1150);if(!speaking())voice('go')}
  else if(digit!==Math.ceil(r.count))ding(535);
  return
 }
 if(mode!=='play')return;
 r.elapsed+=dt;r.noteTime-=dt;r.shake=max(0,r.shake-dt*.46);r.safe=max(0,(r.safe||0)-dt);
 if(r.elapsed>=r.nextFrame)snapshot(r);
 r.compress=follow(r.compress,0,7.9,dt);
 if(r.log.length<=r.elapsed*10&&r.log.length<5100)r.log.push([r.x,r.s,r.y,r.yaw,r.lean,r.switchSide].map(a=>round(a*100)/100));
 if(r.fall){r.fall=max(0,r.fall-dt*.92);if(!r.fall)recover();return}
 let s=r.s,x=r.x,u=x-route(s),w=lane(s),off=abs(u)/w,slip=hill.i===2;
 let tilt=clamp(drive.turn,-1,1);
 r.lean=follow(r.lean,tilt,slip?5.9:8.8,dt);
 r.brake=follow(r.brake,drive.brake,11,dt);r.tuck=follow(r.tuck,drive.tuck*(1-r.brake),6.5,dt);
 if(!r.air){
  let bend=atan(tangent(s+6)),guide=cfg.assist?bend*(.89-.46*abs(tilt))-((cfg.event===1||goTour)?.16:.24)*clamp(u/12,-1,1)*(1-abs(tilt)):.0;
  let yaw=guide+r.lean*(1.08-.245*r.tuck)-Math.sign(u)*.63*smooth((off-.81)/.42);
  r.yaw=follow(r.yaw,clamp(yaw,-1.23,1.23),slip?3.21:4.66,dt);
  let slope=clamp(-incline(x,s)*cos(r.yaw),-.21,.58);
  let drag=(slip?.0045:.0065)-r.tuck*.0031+.004*abs(r.lean)+.026*max(0,off-.77);
  let accel=9.81*slope/sqrt(1+slope*slope)-.24-r.brake*(9+r.speed*.21)-drag*r.speed*r.speed;
  if(r.speed<3&&r.brake<.12)accel=max(1.46,accel);
  r.speed=clamp(r.speed+dt*accel,0,35.2);
  if(drive.jump>0){
   let ramp=launchAt(s,x);
   if(ramp&&r.speed>6&&ramp.s>=s&&ramp.s-s<r.speed*.39&&abs(ramp.x-x)<4.7){r.armed=ramp;drive.jump=0}
   else if(r.speed>1){pop(4.26);drive.jump=0}
  }
 }else{
  r.hang+=dt;
  if(r.hang>.145||abs(tilt)<.18)r.steerLock=false;
  if(!r.steerLock)r.spin+=tilt*dt*4.46;r.flip+=drive.flip*dt*4.73;
  r.grab=drive.grab;if(r.grab){r.lastGrab=r.grab;r.grabTime+=dt}
  r.vy-=dt*9.81;r.y+=dt*r.vy;r.speed=min(36,r.speed+dt*1.12);
  if(cfg.assist&&r.vy+hill.slope*r.speed<0){
   if(abs(tilt)<.22)r.spin=follow(r.spin,round(r.spin/PI)*PI,6.35,dt);
   if(!drive.flip)r.flip=follow(r.flip,round(r.flip/TAU)*TAU,7.1,dt)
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
  if(kick&&s<=kick.s&&r.s>kick.s&&abs(r.x-kick.x)<4.62&&r.speed>6)pop(clamp(r.speed*.172+kick.height*1.28,5.4,9.45)+(r.armed===kick?1.35:0),true,r.armed===kick)
 }
 if(!r.safe&&!r.fall&&(abs(r.x-route(r.s))>lane(r.s)*1.075||(!r.air&&env.debris.some(p=>abs(p.s-r.s)<1.49&&abs(r.x-p.x)<1.91))))recover(true);
 let post=env.gates[r.gate];
 if(post&&r.s>=post.s){
  r.gate++;
  if(!r.fall&&abs(r.x-post.x)<=post.wide){
   post.hit=1;r.hits++;r.streakBest=max(r.streakBest,++r.streak);ding(752+min(r.streak,8)*43);rumble(.1,46);
   let center=abs(r.x-post.x)<post.wide*.33,points=cfg.event===1?0:125+(center?50:0)+min(5,r.streak-1)*10;r.score+=points;
   if(!r.air&&r.noteTime<=0)award((center?'Bullseye':'Gate '+r.hits)+(points?'   +'+points:'')+(r.streak>2?'    /    '+r.streak+' in a row':''),0,.76)
  }else{
   post.hit=-1;r.miss++;r.streak=0;
   if(cfg.event===1||goTour){r.penalty+=3;award('Missed gate   +3s',0,.95);ding(185)}
  }
 }
 if(r.splits.length<3&&r.s>=hill.len*(r.splits.length+1)*.25)split(r);
 if(r.s>=hill.len*.5&&s<hill.len*.5)voice('half');
 if(r.s>=hill.len-180&&s<hill.len-180)voice('final');
 if(r.s>=hill.len)finish()
}
