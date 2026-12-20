const assert=require('node:assert/strict');
require('./common.cjs')(async({ev,p,snap})=>{
 await ev('Promise.all(loaders).then(()=>document.fonts.ready).then(()=>true)');
 let tests=await p.evaluate(()=>{
  const checks=[];
  function check(q,n){if(!q)throw Error(n+': '+mode);checks.push(n)}
  devices=[newController(0)];let pad=devices[0],b=pad.buttons;
  let click=i=>{b[i].value=1;poll();b[i].value=0;poll()};
  let run=q=>{for(let i=0;i<q;i++)physics(1/120)};
  poll();click(15);check(hill.i===1,'Dpad next');click(14);check(hill.i===0,'Dpad previous');
  click(12);click(15);check(cfg.event===1,'Event select');click(14);click(13);click(0);check(mode==='count','A starts');
  run(370);check(mode==='play','Countdown');
  b[7].value=.74;poll();run(500);check(race.tuck>.68&&race.s>15,'Analog tuck');
  pad.axes[0]=.62;poll();run(40);check(race.lean>.33&&race.yaw>.21,'Analog carve');
  pad.axes[0]=0;b[7].value=0;b[6].value=.85;poll();let old=race.speed;run(22);check(race.speed<old&&race.brake>.3,'Analog brake');
  b[6].value=0;poll();click(0);run(8);check(race.air,'Ollie');
  b[4].value=1;pad.axes[0]=1;poll();run(63);check(race.grab===-1&&race.spin>1.9,'Spin and grab');
  pad.axes[0]=0;b[4].value=0;poll();run(120);check(!race.air&&race.score>0&&race.lands===1,'Clean landing');
  click(3);click(3);check(cfg.cam===2,'Helmet camera');
  click(2);check(Math.abs(race.x-route(race.s))<.01,'Reset');
  click(9);let t=race.elapsed;run(120);check(mode==='pause'&&race.elapsed===t,'Pause');click(9);check(mode==='play','Resume');
  devices=[];poll();check(mode==='pause','Disconnect pauses');devices=[pad];poll();click(1);check(mode==='play','B returns');
  click(3);run(20500);check(mode==='result'&&cfg.best[race.key]>0,'Complete and save');
  click(0);run(700);check(ghostData.length>300,'Best run loaded');
  recover(true);run(140);check(race.falls===1&&!race.fall,'Fall recovery');
  click(9);for(let i=0;i<5;i++)click(13);click(0);check(mode==='home','Exit to menu');
  click(13);click(0);check(mode==='guide','Ride guide');click(1);
  click(13);click(13);click(0);check(mode==='options','Options');
  click(15);check(cfg.jacket===1,'Wardrobe');
  click(1);check(mode==='home','Return home');
  return checks
 });
 console.log(tests);
 await p.waitForTimeout(400);console.log('Audio',await ev('[Object.keys(clips).length,ac?.state]'));
 assert.equal(tests.length,25);assert.equal(await ev('Object.keys(clips).length'),13)
},{width:900,height:540,file:true}).catch(e=>{console.log(e.message.slice(0,600));process.exitCode=1})
