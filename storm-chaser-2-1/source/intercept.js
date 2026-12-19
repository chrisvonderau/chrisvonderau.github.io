// Shared storm model for the moving truck, radar and stationary probes.
function windSample(distance,t){
 const hurricane=mission.kind>=5,near=clamp(1-distance/(hurricane?365:250+mission.kind*24));
 const risk=clamp((hurricane?.39:.09)+near*.95+.05*sin(t*.61));
 return {near,risk,mph:Math.round(19+(wind[mission.kind]-19)*risk)}
}
function secondCell(cell,time){return {x:cell.x+139*sin(time*.29),z:cell.z+127*cos(time*.29)}}
function rangeToCell(pos,cell,satellite){
 return game.twin?Math.min(dist(pos,cell),dist(pos,satellite)*1.4):dist(pos,cell)
}
function needsPhoto(){return game.requirePhoto&&game.shotValue<100}
function relayReady(){return game.count>=game.need&&!needsPhoto()}
const pressMark=450,interceptPay=250;
function sampleNetwork(){
 const g=game;
 for(let site of g.sites){
  if(!site.done)continue;
  const reading=windSample(rangeToCell(site,g.cell,g.satellite),g.t);
  site.mph=reading.mph;site.peak=Math.max(site.peak||0,site.mph);
  if(!site.intercept&&site.peak>=g.goalWind){
   site.intercept=true;g.bounty+=interceptPay;g.signal=g.t+3;g.caught=site.i;
   ping(781,.15,.16);ping(1174,.32,.13,1568,.12);rumble(.16,.29,140)
  }
 }
}
// A sighting can be filed from a distance. A feature photo takes timing and a clear view.
function shotMeter(){
 const g=game,d=dist(car,g.cell),locked=g.track;
 const yaw=locked?0:abs(ang(heading(car,g.cell)-car.h-g.look));
 const pitch=locked?0:abs(g.lookY+(g.cam===1?.046:g.cam===2?-.346:-.083)-clamp(atan(62,d),.07,.35));
 const aim=clamp(1-yaw/.89)*clamp(1-Math.max(0,pitch-.28)*1.65);
 let clear=true;
 for(const o of buildings){
  if(o.stage===2)continue;
  const dx=g.cell.x-car.x,dz=g.cell.z-car.z;
  const k=((o.x-car.x)*dx+(o.z-car.z)*dz)/Math.max(d*d,1);
  if(k>0&&k<1&&3.5+k*65<o.y&&abs(car.x+dx*k-o.x)<o.a&&abs(car.z+dz*k-o.z)<o.d){clear=false;break}
 }
 let light=false;
 if(surface.strikeTime!==undefined&&g.t-surface.strikeTime<.85){
  const strike=surface.boltPosition.clone().project(camera);
  light=strike.z<1&&strike.z>0&&abs(strike.x)<Math.min(1,(16/9)/camera.aspect)&&abs(strike.y)<Math.min(1,camera.aspect*9/16)
 }
 const range=smooth(1-Math.max(0,Math.abs(d-315)-75)/346);
 let score=Math.round(aim*(105+range*545*(clear?1:.28)+(light&&d<650&&clear?200:0))*(g.vehicle===1?1.4:1));
 const grade=aim<.55?'OFF CENTER':!clear?'OBSTRUCTED':light&&d<650?'LIGHTNING':d>420?'DISTANT':d<151?'TOO CLOSE':'IN RANGE';
 return {score,grade,d,light}
}
// A queued crossing stays on the chosen pair of corners until it is complete.
// The player supplies throttle throughout. Steering or braking releases it.
function crossingPlan(){
 const route=routeTo(destination());
 if(route.length!==3||Math.abs(cos(car.h))<.55)return null;
 const [a,b,end]=route;
 if((car.z-a.z)*Math.sign(cos(car.h))<0||dist(a,car)>255)return null;
 return {a,b,end,stage:0,lane:a.x-center(a.z),out:b.x-center(b.z),dir:Math.sign(car.z-a.z)||1}
}
function queueCross(){
 if(game.crossing){game.crossing=null;ping(390);return}
 const turn=crossingPlan();
 if(!turn){say('Queue the turn within 255 meters of a marked junction.',2,true);return}
 game.crossing=turn;ping(960);rumble(.1,.14,120)
}
function turnControl(input){
 const q=game.crossing,p=car,v=abs(p.v);
 if(!q)return input;
 if(abs(input.turn)>.16||input.brakeTurn||input.stop>.1||q.end!==destination()){
  game.crossing=null;return input
 }
 let aim,cap=p.top;
 if(!q.stage&&dist(p,q.a)<9)q.stage=1;
 if(q.stage===1&&dist(p,q.b)<9)q.stage=2;
 if(q.stage<2){
  const cross=q.stage===1,t=cross?q.b:q.a;
  const gap=dist(t,p);
  cap=Math.min(cross?24:p.top,sq(Math.max(49,21*(gap-21))));
  aim=cross?{x:clamp(t.x-p.x,-14,14)+p.x,z:t.z}:positionAt(p.z-q.dir*Math.min(clamp(v*.42,11,26),abs(p.z-t.z)),q.lane)
 }else{
  const sign=Math.sign(q.b.z-q.end.z)||1;
  aim=positionAt(p.z-sign*12,q.out);
  cap=14;
  if((q.b.z-p.z)*sign>13&&abs(ang(heading(p,aim)-p.h))<.2){game.crossing=null;ping(676)}
 }
 let error=ang(heading(p,aim)-p.h);
 if(abs(error)>.47)cap=7.2;
 return {...input,turn:clamp(error*1.96,-1,1),gas:p.v<cap?input.gas:0,stop:p.v>cap+.5?1:0,boost:false}
}
function toggleCamera(){
 game.track=!game.track;game.look=game.lookY=0;
 if(game.track)game.focusStart=game.t;
 ping(830)
}
function slowFocus(){return game.track&&game.focusLeft>0}
function forecastSite(){
 const g=game;
 if(g.t<(g.scanAt||0))return;
 g.scanAt=g.t+.42;g.promising=null;g.danger=0;
 checkCrossingWeather();
 let peak=g.goalWind-1;
 for(let i=0;i<=g.horizon;i++){
  const cell=pathAt(g.t+i),other=secondCell(cell,g.t+i);
  if(!g.danger&&i>0&&i<=12&&car.v>5){
    const lane=roadInfo(car.x,car.z),z=car.z-car.v*i*cos(car.h);
    const predicted=lane.cross?{x:car.x+car.v*i*sin(car.h),z}:positionAt(z,lane.side?offset:0);
    if(rangeToCell(predicted,cell,other)<(mission.kind>=5?102:64+mission.kind*8))g.danger=i
   }
   for(let site of g.sites){
   if(site.done||dist(car,site)>100+55*i)continue;
   const reading=windSample(rangeToCell(site,cell,other),g.t+i);
   if(reading.mph>peak){peak=reading.mph;g.promising={site,eta:i,peak}}
  }
 }
}
function withinReach(){
 return game.sites.find(s=>!s.done&&dist(car,s)<145&&
  (dist(car,s)<=game.deploy||routeTo(s).length===1||s===destination()&&game.crossing))
}
// Only suggest a bypass when another junction remains before the target.
// Use the probe forecast window and preserve any turn already confirmed by the driver.
function checkCrossingWeather(){
 const g=game,target=destination();
 if(g.bypass&&(g.bypass.target!==target||car.z<g.bypass.from-10))g.bypass=null;
 if(g.bypass||g.crossing||car.v<8||cos(car.h)<.76||g.count<1)return;
 const route=routeTo(target);
 if(route.length!==3)return;
 const [from,to]=route;
 let ahead=car.z-from.z;
 if(ahead<34||ahead>340)return;
 const later=junctions.find(z=>z<from.z-50&&z>target.z+44);
 if(later===undefined)return;
 let start=ahead/clamp(car.v,18,44)+2;
 let exposure=0;
 for(let i=0;i<=10&&start+i<=g.horizon;i++){
  let t=g.t+start+i,cell=pathAt(t),s=secondCell(cell,t);
  let d=rangeToCell({x:lerp(from.x,to.x,clamp(i/8)),z:from.z-Math.max(0,i-8)*12},cell,s);
  if(d<(mission.kind>=5?94:54+mission.kind*8))exposure++
 }
 if(exposure>=4){
  g.bypass={target,from:from.z,to:later};g.routeAlert=g.t+4;
  say('Core over the crossing. Stay straight. I marked the next turn.',3.6,true)
 }
}
