const assert=require('node:assert/strict');
require('./common.cjs')(async({p,ev,snap})=>{
 await ev('Promise.all(loaders).then(()=>true)');
 console.log(await ev('[document.fonts.check("700 36px Barlow"),Array.from(document.fonts,f=>[f.family,f.status]),...[".wordmark",".mountain .value",".brand","button"].map(x=>getComputedStyle(document.querySelector(x)).font),document.querySelector(".wordmark").scrollWidth]'));
 console.log(await ev('let tsout=[];let sim=(tour,throttle)=>{startRide();for(let k=0;k<4;k++){ if(k){if(tour)menuAction("advance");else{cfg.hill=k;setupMountain(k);startRide()}} for(let j=0;j<18000&&mode!=="result";j++){drive.tuck=throttle;physics(1/90)}let r=race;tsout.push([hill.name,mode,Math.round(r.elapsed),r.hits,env.gates.length,r.lands,r.falls,Math.round(r.peak),r.score,r.total,tourPts]);}};cfg.event=3;sim(true,1);tsout'));
 await ev('Promise.all(loaders).then(()=>true)');await ev('step(100)');await snap('finish');
 await ev('cfg.event=1;cfg.hill=2;setupMountain(2);panel("home",2);step(65)');await snap('alps');
 await ev('startRide();for(let i=0;i<2110;i++){drive.tuck=1;physics(.01)}step(68)');await snap('glacier');
 await ev('cfg.hill=1;setupMountain(1);startRide();for(let i=0;i<2050;i++){drive.tuck=1;physics(.01)}step(68)');await snap('canada');
 await ev('cfg.hill=3;setupMountain(3);startRide();for(let i=0;i<2600;i++){drive.tuck=1;physics(.01)}step(68)');await snap('cardrona')
},{file:true,width:960,height:540}).catch(e=>{console.log(e.message.slice(0,500));process.exitCode=1})
