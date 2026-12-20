// Smoke-test the built file across 16 route/event combinations, including scene obstacles.
const assert=require('node:assert/strict');
require('./common.cjs')(async({ev,p,snap})=>{
 await ev('Promise.all(loaders).then(()=>document.fonts.ready).then(()=>true)');
 const {checks,table}=await p.evaluate(()=>{
  const checks=[],table=[];
  const verify=(value,description)=>{if(!value)throw Error(description);checks.push(description)};
  cfg.volume=0;
  for(let e=0;e<4;e++){
   cfg.event=e;cfg.hill=0;cfg.tour=0;
   for(let i=0;i<4;i++){
    if(i&&e===3)menuAction('advance');
    else {cfg.hill=i;setupMountain(i);startRide()}
    let r=race;
    for(let j=0;j<26000&&mode!=='result';j++){
     drive.tuck=1;drive.turn=r.air&&e!==1&&r.hang<.66?1:0;
     drive.grab=r.air&&e!==1?(r.lands%2?1:-1):0;
     physics(1/120)
    }
    let label=hill.name+' / '+events[e];
    verify(mode==='result'&&r.splits.length===3&&hill.i===i&&Number.isFinite(r.value)&&cfg.best[r.key]===r.value,label);
    verify(r.hits+r.miss===env.gates.length&&r.penalty===2*r.falls+([1,3].includes(e)?3*r.miss:0),label+' scoring');
    if(e===3)verify(r.total===stageScore(r)&&!(r.hits<r.gate/2&&r.medal===3),'Gates matter on tour');
    if(e===1)verify(r.score===0&&r.time===r.value,'Timed only');
    if(e===2)verify(!env.gates.length&&r.bestTrick>0,'Trick only');
    let before=[tourPts,r.score,r.time,cfg.record].join('/');
    menuAction('highlight');
    for(let j=0;j<2100&&mode==='replay';j++){
     physics(1/90);
     if(playback&&!Number.isFinite(playback.sample.y))throw Error('Invalid replay frame')
    }
    verify(mode==='result'&&[tourPts,r.score,r.time,cfg.record].join('/')===before,label+' replay');
    table.push([label,r.falls,r.penalty,r.medal,r.value]);
   }
  }
  verify(cfg.record===tourPts&&tourPts>0,'Tour record');
  verify(Object.keys(cfg.best).length===16,'16 separate records');
  verify(fmt(59.999)==='1:00.00'&&fmt(58.29)==='0:58.29','Hundredths rollover');
  let v=standards[hill.i][1];
  verify(medalOf(v[2],hill.i,1)===3&&medalOf(v[0]+1,hill.i,1)===0,'Time medal direction');
  cfg.event=2;setupMountain(0);startRide();mode='play';let r=race;
  let jump=(angle,ramp=false)=>{r.air=true;r.spin=angle;r.hang=1;r.ramp=ramp;land()};
  jump(0);verify(!r.score&&!r.combo,'Plain flat ollie gives zero');
  jump(Math.PI,true);verify(r.switchSide===1&&r.combo===1&&r.score>0,'180 lands switch');
  jump(-Math.PI,true);verify(r.switchSide===0&&r.repeat===1,'Repeat trick penalty');
  jump(2*Math.PI,true);verify(r.combo===2,'Variation builds flow');
  jump(Math.PI/2,true);verify(r.fall>0&&r.penalty===2&&r.combo===0,'Sideways landing wipes out');
  recover();drive.turn=0;drive.tuck=0;drive.brake=1;
  for(let i=0;i<280;i++)physics(.01);
  verify(r.speed===0,'Braking stops board');drive.brake=0;for(let i=0;i<50;i++)physics(.01);
  verify(r.speed>0&&r.speed<2,'Natural restart');
  return {checks,table}
 });
 console.table(table);console.log(checks.length,'checks passed');assert.equal(table.length,16);
},{width:960,height:600,file:true}).catch(e=>{console.error(e.message.slice(0,600));process.exitCode=1})

