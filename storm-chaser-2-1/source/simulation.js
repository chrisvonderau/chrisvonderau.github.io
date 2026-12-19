const positionAt=(z,lane=0)=>({x:center(z)+lane,z});
function pathAt(t){
 let {phase,drift,rate}=game,s=t*rate+phase;
 if(free)s=(t%248<124?t%248:248-t%248)*rate+phase;
 if(free)t=(s-phase)/rate;
 return {z:289-7.9*t*rate+97*sin(s*.074)+drift,x:24+176*sin(s*.068+2.32)+38*sin(s*.129+.28)}
}
function plan(){
 let alt=[0,3,6,8,11].includes(mission.id),j=mission.id;
 let lanes=alt?[0,0,0]:[0,offset,j%2?offset:0];
 if(j===8)lanes=[0,offset,0];if(j===7)lanes=[0,0,offset];
 let zs=[675-16*(j%4),196-23*(j%3),-539+14*(j%4)];
 return {sites:zs.map((z,i)=>({...positionAt(z,lanes[i]),i,done:false})),exit:{...positionAt(-1040,contract().west?offset:0),i:3}}
}
function startRun(repeat=false){
 let previous=repeat&&game;
 let vehicle=free?freeRig:profile.rig,equipment=rigs[vehicle],p=plan(),lev=profile.level;
 game={...p,t:0,phase:previous?previous.phase:Math.random()*5-2.5,drift:previous?previous.drift:Math.random()*90-45,rate:previous?previous.rate:(.88+Math.random()*.23)*(1+mission.id*.014),twin:[7,11].includes(mission.id)&&!free,
 focusLeft:4,goalWind:Math.round(wind[mission.kind]*.67),bounty:0,peakProbe:0,crossing:null,signal:-1,horizon:8,area:mission.area,risk:0,gust:21,topWind:0,closest:9999,hit:0,shot:0,shotValue:0,photos:0,flick:0,frame:null,picture:null,report:null,feed:[],
 cooldown:0,stuck:0,count:0,index:0,need:contract().need,limit:[154,126,104][lev]+(mission.id>=6?12:0),
 vehicle,deploy:vehicle===1?24:16,arm:false,track:false,requirePhoto:contract().photo,measure:0,warning:false,cell:null,satellite:null,under:0,zoom:1,photoSide:0,
 earned:0,done:false,parkTime:0,recover:0,guide:0,navAngle:0,cam:0,look:0,lookY:0,lastCall:-10,lastSnap:-50,hold:0,turnWarn:0,
 spot:{x:center(675),z:675,pin:null,look:0},windSide:0};
 car={...positionAt(911),v:0,h:Math.atan(slope(911)),gas:0,steer:0,shake:0,braking:false,acc:0,boost:100,boosting:false,top:equipment.top+profile.up[1]*2.7,engine:equipment.acc+profile.up[1]*.92,armor:equipment.hp+profile.up[0]*22,hp:equipment.hp+profile.up[0]*22,grip:equipment.grip+profile.up[2]*.1};
 game.cell=pathAt(0);game.satellite=secondCell(game.cell,0);radio=null;initScene();landscape();makeRig(vehicle);air();
}
function destination(){return game.sites[game.index]||game.exit}
function chooseNext(){
 let open=game.sites.filter(s=>!s.done);
 if(!open.length){game.index=3;return}
 let ahead=open.filter(s=>s.z<car.z+35);
 game.index=(ahead.length?ahead:open).reduce((a,b)=>dist(car,a)<dist(car,b)?a:b).i
}
function selectProbe(delta=1){
 let ar=game.sites.filter(s=>!s.done);if(game.count>=game.need)ar.push(game.exit);
 game.arm=false;game.crossing=null;game.bypass=null;if(ar.length)game.index=ar[(ar.indexOf(destination())+delta+ar.length)%ar.length].i;
 ping(580);game.spot.pin=null
}
function exitMode(){
 if(game.count<game.need){say('We still need '+(game.need-game.count)+' more. Hit the amber zone.',3,true);return}
 game.arm=false;game.crossing=null;game.bypass=null;if(game.index===3&&game.count<3)chooseNext();else game.index=3;game.spot.pin=null;ping(775);
 say(game.index===3&&needsPhoto()?'Take a storm photo before the relay.':game.index===3?'Route set for the relay. Bring it home.':'Going back for another reading. Keep an eye on the wind.',3,true)
}
function deploy(){
 let a=withinReach();if(a&&dist(car,a)>game.deploy){
 game.arm=true;game.index=a.i;ping(780);say('Armed. Stay on the line.',1.4,true);return
 }
 let s=game.sites.find(s=>!s.done&&dist(s,car)<=game.deploy);
 if(!s){say(game.count>=game.need&&needsPhoto()?'Data received. Get a storm photo to open the relay.':game.count===3?'All three are online.':'Get inside a probe circle to deploy.',2,true);return}
 game.arm=false;game.crossing=null;game.bypass=null;s.done=true;game.count++;car.boost=Math.min(100,car.boost+24);sampleNetwork();game.horizon=8+game.count*9;game.measure=1.36;game.spot.pin=null;
 if(game.count>=game.need)game.index=3;else chooseNext();game.nextCall=game.t+4.7;game.scanAt=game.t;forecastSite();
 ping(600,.22);ping(980,.21,.16,980,.1);ping(1240,.31,.14,1240,.19);rumble(.22,.15,160);
 say(game.count>=game.need&&needsPhoto()?'Data received. Get a storm photo to open the relay.':game.count===3?'Full track confirmed. Head to the green relay.':game.count>=game.need?'Relay is green. Drop a probe in strong winds for a bonus.':'Probe online. '+(game.need-game.count)+' more to clear. Follow the next beacon.',5,true)
}
function recover(){
 if(game.recover>0)return;game.crossing=null;game.bypass=null;game.track=game.arm=false;
 let z=clamp(car.z,-1098,927),side=car.x<center(z)-63?offset:0;
 Object.assign(car,positionAt(z,side),{v:0,h:Math.atan(slope(z)),steer:0});game.look=game.lookY=0;game.recover=1.6;game.under=0;
 if(!free)game.t+=3;game.stuck=0;say(free?'Back on the road.':'Back on the road. Three seconds lost.',2,true)
}
function damage(amount,line){
 if(game.hit>0||game.recover>0)return;
 let v=amount*[.6,1,1.25][profile.level];car.hp=Math.max(free?1:0,car.hp-v);game.hit=.89;car.shake=1;rumble(.73,.39,240);
 ping(420,.44,.87,58,0,true);ping(84,.32,.27,35);say(line,2.8,true)
}
function collide(){
 let r=roadInfo(car.x,car.z),speed=abs(car.v),hit=false;
 if(r.u>270||r.u< -310||car.z< -1164||car.z>954){recover();return}
 for(let o of buildings){
 if(o.stage===2||abs(o.z-car.z)>o.d+1.7||abs(o.x-car.x)>o.a+1.4)continue;
 let x=car.x-o.x,z=car.z-o.z;
 if(o.a+1.4-abs(x)<o.d+1.7-abs(z))car.x=o.x+Math.sign(x||1)*(o.a+1.41);else car.z=o.z+Math.sign(z||1)*(o.d+1.71);hit=true;break
 }
 let rail=mission.area!==3&&abs(car.z-r.c)>8&&(r.u>6.14&&r.u<9.2||mission.area===1&&r.u<-6.14&&r.u>-9.2);
 if(rail){car.x=center(car.z)+Math.sign(r.u)*6.115;
 let base=Math.atan(slope(car.z));if(cos(car.h-base)<0)base+=PI;
 if(abs(ang(car.h-base))>.22&&speed>12)damage(speed*.22,'Easy on the guardrail.');car.h=base-Math.sign(r.u)*.06;car.v*=.955}
 for(let o of loose)if(!o.hit&&abs(car.z-o.z)<2.6&&abs(car.x-o.x)<1.4){
 if(o.kind===1){o.hit=true;o.o.visible=false;blast(o.x,1,o.z,7);damage(4,'Debris hit!');car.v*=.82}else{hit=true;car.z=o.z+(car.z>o.z?2.8:-2.8)}
 }
 if(hit){if(speed>3)damage(5+speed*.4,'Impact! Back up or recover the truck.');car.v=-Math.sign(car.v)*2}
}
function hazards(dt){
 let s=game.cell,hur=mission.kind>=5,level=mission.kind,range=hur?194:60+level*17;
 for(let b of buildings){
 if(b.stage===2)continue;let d=dist(s,b);
 if(!b.stage&&d<range*(b.city?.78:1.02)){
 b.stage=1;blast(b.x,b.y,b.z,22);if(dist(car,b)<145)ping(255,.72,.56,66,0,true)
 }
 if(b.stage===1){
 b.hit+=dt;let t=b.hit;
 b.top.rotation.set(t*.5,t*1.2,t);b.top.position.set(t*13,b.y+18*t-t*t*5,-t*5);b.top.visible=t<3.6;
 if(!b.city&&t>.97&&t<2.75){b.wall.rotation.z=-.53*(t-.97);b.wall.position.y=-(t-.97)*b.y*.64}
 if(t>2.75&&!b.city){b.stage=2;b.top.visible=false;b.wall.scale.set(1.14,.14,.92);b.wall.position.y=-.45;b.wall.rotation.z=-.04;blast(b.x,2,b.z,14)}
 }
 }
 for(let o of loose)if(!o.hit&&dist(s,o)<range*1.3){
 o.hit=true;if(o.kind===1){o.o.visible=false;blast(o.x,.7,o.z,6)}
 else if(dist(car,o)<240)strike(o.x,o.z,true)
 }
 for(let a of debris){
 a.t-=dt;a.x+=a.dx*dt;a.z+=a.dz*dt;a.y+=a.dy*dt;a.dy-=17*dt;if(a.y<.08)a.t=0;
 if(a.t>0&&!a.spark&&a.y<2.6&&abs(a.x-car.x)<1&&abs(a.z-car.z)<1.3){damage(7,'Flying debris. Move!');a.t=0}
 }
 debris=debris.filter(a=>a.t>0)
}
function step(dt,input){
 if(mode!=='drive')return;
 let g=game,p=car;g.t+=dt;g.cell=pathAt(g.t);let s=g.cell,t=g.t,hur=mission.kind>=5;
 g.satellite=secondCell(s,t);sampleNetwork();forecastSite();
 let d=rangeToCell(p,s,g.satellite),windSpeed=wind[mission.kind];
 let {near,risk,mph}=windSample(d,t);
 g.closest=Math.min(g.closest,d);
 g.risk=risk;g.gust=mph;g.topWind=Math.max(g.topWind,g.gust);
 if(g.t>12&&g.t>g.lastCall+17&&near<.43&&!g.requirePhoto){
 let line=hur?'The coast road is flooding. The inland road is still clear.':g.count<g.need?'Use your radar. The next marker is amber.':g.count===3?'That is a full data set. Now make the relay.':'You have enough to finish. Another probe buys a longer forecast.';
 say(line,4);g.lastCall=t
 }
 g.windSide=clamp((s.z-p.z)/150,-1,1)*g.risk+sin(t*1.7)*.16;
 for(let k of ['hit','measure','flick','cooldown','recover','turnWarn'])g[k]=Math.max(0,g[k]-dt);
 p.shake*=Math.exp(-dt*4.7);
 let r=roadInfo(p.x,p.z),v=abs(p.v),inWater=waterLand(p.x,p.z),flood=r.main&&r.road?floodAt(p.z):0;
 g.flood=flood;g.wet=inWater;g.under=inWater?g.under+dt:0;
 if(g.under>1.2){damage(16,'Deep water! Towing you out.');recover()}
 input=turnControl(input);let turn=input.turn,dir=Math.atan(slope(p.z));
 if(cos(p.h-dir)<0)dir+=PI;
 if(!g.crossing&&profile.assist&&!input.brakeTurn&&abs(turn)<.08&&r.road&&v>3&&abs(cos(p.h))<.44&&abs(p.z-r.c)<6.5){
 let aim=sin(p.h)>0?PI/2:-PI/2;turn=clamp(ang(aim-p.h)+.08*(r.c-p.z)*Math.sign(sin(p.h)),-.46,.46)
 }else if(!g.crossing&&profile.assist&&!input.brakeTurn&&abs(turn)<.08&&r.road&&abs(ang(p.h-dir))<.36&&v>3&&Math.min(abs(r.u),abs(r.u-offset))<7){
 let lane=r.side?offset:0,lead=clamp(v*.66,9,28),m=p.z-lead*Math.sign(cos(p.h));
 let targetAngle=heading(p,{x:center(m)+lane,z:m});
 turn=clamp(ang(targetAngle-p.h)*2.17,-.46,.46)
 }
 p.steer=lerp(p.steer,turn,1-Math.exp(-dt*6.8));p.gas=input.gas;
 p.braking=input.stop>.12||input.brakeTurn;
 p.boosting=input.boost&&p.boost>.6&&input.gas>.1&&!p.braking;
 p.boost=clamp(p.boost+dt*(p.boosting?-24:input.boost?0:3.85),0,100);
 let limiter=(inWater?.18:r.road?1:.53)*(1-.31*flood/p.grip);
 let top=p.top*limiter*(p.boosting?1.36:1);
 let acc=input.gas*(p.v<-.25?17:p.engine*(p.boosting?1.9:1))-input.stop*(p.v>.2?19:6.8);
 let friction=1.5+(r.road?.021:.088)*v;
 if(input.brakeTurn)friction+=13;
 p.v+=acc*dt;p.v=Math.sign(p.v)*Math.max(0,abs(p.v)-dt*friction);
 if(p.v>top)p.v=Math.max(top,p.v-dt*16);p.v=Math.max(-11,p.v);
 p.acc=lerp(p.acc,acc,clamp(dt*5));
 let grip=clamp((p.grip-flood*.24)*(r.road?1:.81),.56,1.25);
 p.h=ang(p.h+p.steer*clamp(p.v*.29,-1,1)*(1.95-v*.022)*grip*(input.brakeTurn?1.55:1)*dt);
 let drift=g.windSide*g.risk*(2.8+mission.kind*.49)/p.grip*(profile.assist?.6:1);
 p.x+=dt*(sin(p.h)*p.v+drift);p.z-=dt*cos(p.h)*p.v;
 collide();hazards(dt);
 g.look=ang(g.look+dt*input.pan*2.43);g.lookY=clamp(g.lookY-dt*input.tilt*.94,-.38,.68);
 if(abs(input.pan)>.03||abs(input.tilt)>.03)g.hold=1.85;
 if((g.hold-=dt)<=0){g.look*=Math.exp(-dt*2.85);g.lookY*=Math.exp(-dt*3.4)}
 if(crew){
 let z=g.spot;z.x=clamp(z.x+dt*input.px*178,-320,198);z.z=clamp(z.z+dt*input.pz*270,-1120,940);
 }
 if(t>.36&&t<3&&g.lastCall<0){
 g.lastCall=t;say(free?'Free chase. No deadline. Shoot the storm or test your gear.':'We need '+g.need+(g.need===1?' probe.':' probes.')+' Arm within 145 meters and drive through the marker.',5,true)
 }
 if(near>.58&&!g.warning){g.warning=true;say(hur?'Storm surge! Keep off the shoulder.':'You are too close to the funnel. Get clear!',3,true,'STORM WARNING');rumble(.5,.26,340)}
 if(near<.42)g.warning=false;
 if(near>.59&&Math.floor(t*2)!==g.lastBuffet){g.lastBuffet=Math.floor(t*2);rumble(.15+near*.2,.09,130)}
 if(near>.56){p.shake=Math.max(p.shake,near*.36);if(t>g.lastCall+2.1){g.lastCall=t;blast(p.x+Math.random()*12-6,3,p.z-8,5)}}
 if(d<(hur?84:48+mission.kind*8))damage((9+windSpeed*.043)*(profile.level===0?.7:1),'Core winds! Get moving.');
 if(hur&&flood>.64&&t>g.lastCall+10){say('Water across the pavement. Ease off the throttle.',3);g.lastCall=t}
 if(v<.6&&input.gas>.4&&t>2)g.stuck+=dt;else g.stuck=0;
 let site=destination();
 if(site.i!==g.navSite||!g.nextRoute||t>g.nextRoute){g.route=routeTo(site);g.navSite=site.i;g.nextRoute=t+.24}
 if(g.route.length>1&&dist(p,g.route[0])<127&&dist(p,g.route[0])>44&&g.lastTurn!==g.route[0].z){
 g.lastTurn=g.route[0].z;if(!g.crossing&&g.route.length===3)say('Slow down. Take the next '+((g.route[1].x-g.route[0].x)*cos(p.h)<0?'left.':'right.'),2.6)
 }
 if(g.arm&&site.i<3&&dist(p,site)<g.deploy)deploy();
 if(g.arm&&dist(p,site)>155)g.arm=false;
 if(!g.crossing&&g.count<g.need&&site.z>p.z+36&&v>4&&cos(p.h)>.5&&g.turnWarn===0){
 let n=g.sites.find(o=>!o.done&&o.z<p.z-12);if(n){g.index=n.i;say('Missed it. I’ve marked the next site.',2.5,true)}
 else say('Turn back for the last reading.',2.5,true);g.turnWarn=9
 }
 if(t-g.guide>.36){g.guide=t;g.feed.push({x:p.x,z:p.z,cx:s.x,cz:s.z});if(g.feed.length>540)g.feed.shift()}
 if(!free){
 if(g.relayWait&&relayReady())return finish(true,'Data received');
 if(p.hp<=0)return finish(false,'Truck disabled');
 if(t>=g.limit)return finish(false,'Relay offline');
 if(g.requirePhoto&&g.shotValue<100&&g.count>=g.need){
 if(!g.photoHint&&g.t>g.nextCall){g.photoHint=true;say('We need a photo. Lock on to the storm and shoot.',4,true)}
 if(dist(p,g.exit)<21&&!g.relayWait){
   g.track=true;g.relayWait=true;g.focusLeft=4;
   say('Truck parked. Take a photo to send your report.',4,true)
  }
  if(g.relayWait){p.v=0;p.x=g.exit.x;p.z=g.exit.z;p.boosting=false}
 }else if(g.count>=g.need&&dist(p,g.exit)<21)return finish(true,'Data received');
 if(g.limit-t<25&&!g.lastWarn){g.lastWarn=true;say('Twenty five seconds to relay cutoff!',3,true)}
 }
 if(g.count>=g.need&&g.index!==3&&p.z<-923&&cos(p.h)>.3&&!g.crossing&&site.z>p.z)g.index=3
}
function cameraUpdate(dt,photo=false){
 let g=game,p=car,dir=p.h,near=g.risk,angle=g.track?heading(p,g.cell):dir+g.look,inside=g.cam===1&&!photo&&!g.track,high=g.cam===2&&!photo&&!g.track;
 rig.base.visible=!inside&&!photo&&!g.track;
 camera.fov=g.track?clamp(atan(219,dist(p,g.cell))*360/PI,34,76):(inside?70:high?60:59)+clamp(abs(p.v)/48)*6+(p.boosting?4:0);camera.updateProjectionMatrix();
 let len=g.track?0:inside||photo?-.46:high?16.4:10.65,h=inside?2.14:photo?3.48:high?9.26:4.71;
 let jitter=(p.shake*.11+.009*near)*sin(g.t*33);
 camera.position.set(p.x-sin(angle)*len,h+jitter,p.z+cos(angle)*len);
 let elevate=g.track?clamp(atan(107,dist(p,g.cell)),.09,.46):g.lookY+(inside||photo?.046:high?-.346:-.083);
 camera.rotation.order='YXZ';camera.rotation.set(elevate,-angle,p.steer*.009+jitter*.12,'YXZ')
}
function renderDrive(dt){
 updateTruck(game.t,dt);cameraUpdate(dt);updateAir(dt);renderScene();
 if(game.shutter){
 game.shutter=false;let releaseLock=game.track;let photo=canvas(960,540),g=photo.getContext('2d');let crop=Math.min(world.width/960,world.height/540);
 g.drawImage(world,(world.width-crop*960)/2,(world.height-crop*540)/2,crop*960,crop*540,0,0,960,540);
 let {score,grade}=shotMeter();let needed=needsPhoto();
 if(!game.picture||score>=game.shotValue){game.picture=photo;game.shotValue=score;game.bestGrade=grade}
 game.flick=.26;game.lastSnap=game.t;game.photos++;game.shot=score;if(releaseLock)game.track=false;
 if(needed&&relayReady())say('Photo received. Relay is green.',2.4,true);ping(1700,.1,.5,530,0,true);rumble(.15,.13,85)
 }
 drawHUD()
}
function takePhoto(){if(game.t-game.lastSnap>.65)game.shutter=true}
function finish(success,reason){
 let g=game;if(g.done)return;if(!g.picture){cameraUpdate(0);updateAir(0);renderScene()}g.done=true;g.playback=clock;g.success=success;g.reason=reason;silence();
 let extra=g.photos>0&&g.shotValue>=pressMark,stars=success?1+Number(g.count===3)+Number(extra):0;g.stars=stars;
 g.timePay=Math.max(0,Math.floor((g.limit-g.t)*2));g.basePay=420+g.count*180;
 g.totalBase=g.basePay+g.shotValue+g.bounty+g.timePay;
 let value=success&&!free?Math.round(g.totalBase*(1+profile.level*.19)):0;
 g.bestBefore=profile.scores[mission.id]||0;g.newBest=value>g.bestBefore;
 g.earned=value;
 if(success&&!free){
 let id=mission.id;profile.cleared=Math.min(12,Math.max(profile.cleared,id+1));profile.stars[id]=Math.max(profile.stars[id]||0,stars);profile.cash+=value;profile.scores[id]=Math.max(value,profile.scores[id]||0);save()
 }
 if(!g.picture){let c=canvas(960,540),s=Math.min(world.width/960,world.height/540);c.getContext('2d').drawImage(world,(world.width-960*s)/2,(world.height-540*s)/2,960*s,540*s,0,0,960,540);g.picture=c}
 ping(success?376:260,.6,.18,success?752:95);ping(success?740:140,.57,.17,success?990:63,.27);
 show('news')
}
