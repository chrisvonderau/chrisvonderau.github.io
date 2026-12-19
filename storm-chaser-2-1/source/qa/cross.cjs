const run=require('./common.cjs');
run(async({ev})=>{
 const results=await ev(async()=>{
 let report=[];Math.random=rng(3024);profile.quality=0;profile.vol=0;profile.assist=true;
 // Simulate road following at 60 Hz. Skip scene creation and collisions with scenery here.
 initScene=landscape=makeRig=air=()=>{};
 finish=(success,reason)=>{game.success=success;game.reason=reason;mode='news'};
 for(let difficulty=0;difficulty<3;difficulty++)for(const m of missions){
 profile.level=difficulty;mission=m;free=false;startRun();mode='drive';
 let turns=0,events=[],st=0,past='',far=0;
 for(let i=0;i<177*60&&mode==='drive';i++){
  if(game.requirePhoto&&car.z<474&&!game.photos){game.photos++;game.shotValue=600}
  if(!game.crossing&&crossingPlan()){queueCross();turns++}
  if(!game.arm&&game.index<3&&dist(car,destination())<124)deploy();
  if(game.crossing&&past!==game.crossing.stage){events.push([game.crossing.stage,Math.round(car.z),Math.round(car.x)]);past=game.crossing.stage}
  if(game.crossing)far=Math.max(far,roadInfo(car.x,car.z).d);
  step(1/60,{turn:0,gas:1,stop:0,brakeTurn:false,boost:false,pan:0,tilt:0});
 }
 report.push([difficulty,m.id+1,game.reason,game.t|0,game.count,turns,Math.round(far),game.bounty,game.success?'':[Math.round(car.x),Math.round(car.z),events.slice(0,9)]])
 }
 return report
 });for(const row of results)console.log(JSON.stringify(row));
},624,352)
