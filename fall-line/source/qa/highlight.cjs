const assert=require('node:assert/strict');
require('./common.cjs')(async({ev,p,snap})=>{
 await ev('Promise.all(loaders).then(()=>document.fonts.ready).then(()=>true)');
 let run=await p.evaluate(()=>{
  cfg.event=2;cfg.hill=3;setupMountain(3);panel('home',2);startRide();
  keys.add('KeyW');poll();for(let i=0;i<365;i++)physics(1/120);poll();
  if(!drive.tuck)throw Error('Held tuck lost on start');
  let pops=0,first=0;
  for(let j=0;j<24000&&mode!=='result';j++){
   let r=race,ramp=nextRamp(r.s);
   if(!r.air&&ramp&&ramp.s-r.s<r.speed*.24&&!r.armed){action('jump');pops++}
   drive.turn=r.air&&r.hang<.69?1:0;
   drive.grab=r.air&&r.hang<1.12?(r.lands%2?1:-1):0;
   physics(1/120);
   if(r.ramp&&r.boost&&r.air)first++;
  }
  let r=race;
  return [mode,r.score,r.bestTrick,r.medal,r.splits,r.clip?.label,pops,first,r.recent.length,env.gates.length,r.peak]
 });
 console.log('Run',run);assert.equal(run[0],'result');assert.ok(run[2]>0&&run[3]>0&&run[4].length===3&&run[7]>0&&run[8]<=190&&run[9]===0);
 await ev('Promise.all(loaders).then(()=>true)');await ev('step(50)');await snap('tricks');
 await p.keyboard.press('c');assert.equal(await ev('mode'),'replay');
 await ev('while(playback.time<playback.at-1.3)advanceClip(.01);step(60)');await snap('replay');
 await ev('while(playback.time<playback.at-.12)advanceClip(.01);step(60)');await snap('land');
 await ev('for(let i=0;i<1200&&mode==="replay";i++)physics(1/120);step(60)');
 assert.equal(await ev('mode'),'result');assert.equal(await ev('race.score'),run[1]);
 assert.equal(await ev('cfg.best[race.key]'),run[1]);assert.deepEqual(await ev('cfg.splits[race.key]'),run[4]);
 await ev('devices=[newController(0)];devices[0].buttons[3].value=1;poll()');assert.equal(await ev('mode'),'replay');
 await ev('devices[0].buttons[1].value=1;poll();devices=[];poll()');assert.equal(await ev('mode'),'result');
 await ev('menuAction("highlight")');await p.mouse.click(430,359);assert.equal(await ev('mode'),'result');
 await ev('menuAction("again");for(let i=0;i<8500&&race.splits.length<1;i++)physics(1/120);step(60)');
 assert.equal(await ev('race.split.diff'),(await ev('race.splits[0]'))-run[4][0]);
 await snap('sector');console.log('Replay, input, bounded recording, medals, countdown tuck and PB splits passed')
},{file:true,width:1200,height:700}).catch(e=>{console.log(e.message.slice(0,720));process.exitCode=1})

