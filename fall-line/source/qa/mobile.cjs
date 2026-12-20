const assert=require('node:assert/strict');
require('./common.cjs')(async({ev,p,snap})=>{
 await ev('Promise.all(loaders).then(()=>document.fonts.ready).then(()=>true)');
 console.log(await ev('[mode,booting,touch,renderer?.info.render]'));await snap('phone');
 const tap=async sel=>{
  const rect=await p.locator(sel).boundingBox();await p.touchscreen.tap(rect.x+rect.width*.5,rect.y+rect.height*.5)
 };
 await tap('.mountain button:last-child');assert.equal(await ev('hill.i'),1);
 await p.setViewportSize({width:852,height:393});await p.waitForTimeout(250);await ev('Promise.all(loaders).then(()=>{resize();step(100);return true})');await snap('mobile');
 await tap('[data-item="ride"]');await ev('for(let i=0;i<410;i++)physics(.01);step(55)');
 assert.equal(await ev('mode'),'play');await snap('ridephone');
 await tap('[data-control="jump"]');await ev('step(45)');assert.equal(await ev('race.air'),true);
 await tap('[data-control="cam"]');assert.equal(await ev('cfg.cam'),1);
 await tap('[data-control="pause"]');assert.equal(await ev('mode'),'pause');
 await tap('[data-item="resume"]');assert.equal(await ev('mode'),'play');
 console.log('Touch passed. Audio',await ev('[ac?.state,Object.keys(clips).length]'))
},{width:393,height:852,mobile:true}).catch(e=>{console.log(e.message.slice(0,600));process.exitCode=1})
