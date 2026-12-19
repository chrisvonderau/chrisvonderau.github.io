const test=require('./common.cjs');
test(async({ev})=>{
console.log(await ev(async()=>{
 let report=[];Math.random=rng(2409);profile.quality=0;profile.vol=0;profile.level=0;profile.assist=true;let target=null;
 let runs=[0,1,2].flatMap(difficulty=>missions.map(m=>({difficulty,m})));
 for(let {difficulty,m,weather,attempt=0} of runs){profile.level=difficulty;profile.rig=difficulty?2:0;profile.up=difficulty?[3,3,3]:[0,0,0];
 mission=m;free=false;startRun();if(weather)Object.assign(game,weather);mode='drive';
 let left=0,n=0,run=[],lane=0;
 let stops=[...game.sites.slice(0,game.need),game.exit];
 for(let site of stops){
 let next=site.x-center(site.z);
 if(next!==lane){let z=junctions.find(z=>z<((run.at(-1)?.z??911)-52)&&z>site.z);if(!z)throw Error('no cross '+m.id);
 run.push({...positionAt(z,lane),corner:1,lane},{...positionAt(z,next),across:true,corner:1});lane=next
 }
 run.push({...site,lane,corner:0})
 }
 let at=0,events=[],intersections=0;
 let dt=1/60;
 for(let j=0;j<160*60&&mode==='drive';j++){
 let q=run[at],d=dist(car,q);
 if(game.requirePhoto&&car.z<471&&!game.photos){game.track=true;takePhoto();renderDrive(dt);game.track=false;}
 if(q.corner&&d<9){events.push(['turn',Math.round(car.x),Math.round(car.z),car.v|0]);at++;intersections++;continue}
 if(!q.corner&&d<game.deploy&&q.i<3){deploy();at++;continue}
 let v=abs(car.v),fast=attempt?[0,42,37,31,44][attempt]:car.z<-480?30:33,limit=q.corner?Math.min(fast,Math.sqrt(Math.max(49,19*(d-19)))):fast;
 let aim=q.across?{x:clamp(q.x-car.x,-14,14)+car.x,z:q.z}:positionAt(Math.max(q.z,car.z-clamp(v*.42,11,26)),q.lane);
 let error=ang(heading(car,aim)-car.h),turn=clamp(error*1.88,-1,1);
 if(abs(error)>.5)limit=7.4;
 let gas=car.v<limit?1:0,stop=car.v>limit+1?1:0;
 step(dt,{turn,gas,stop,brakeTurn:false,boost:false,pan:0,tilt:0});
 if(j%600===0)events.push([Math.round(car.x),Math.round(car.z),at,Math.round(d)]);
 }
 report.push([difficulty,m.id+1,game.reason,game.count,game.shotValue,car.hp|0,game.t|0,intersections,game.limit,attempt])
 if(!game.success&&attempt<4){
  const {phase,rate,drift}=game;
  runs.push({difficulty,m,weather:{phase,rate,drift},attempt:attempt+1})
 }
 }
 return JSON.stringify(report)
}))
},640,360)
