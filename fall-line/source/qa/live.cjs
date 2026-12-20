const assert=require('node:assert/strict');
require('./common.cjs')(async({p,ev,snap})=>{
 for(let i=0;i<80&&await ev('booting');i++)await p.waitForTimeout(150);
 console.log(await ev('[mode,booting,renderer.info.render]'));assert.equal(await ev('booting'),false);
 await p.keyboard.press("Enter");
 await p.keyboard.down('ArrowUp');
 for(let i=0;i<100&&await ev('mode==="count"');i++)await p.waitForTimeout(180);
 console.log(await ev('[mode,race.speed,race.s,ac?.state,Object.keys(clips)]'));assert.equal(await ev('mode'),'play');
 await p.keyboard.down('ArrowRight');await p.waitForTimeout(430);console.log(await ev('[race.yaw,race.lean]'));
 await p.keyboard.up('ArrowRight');await p.keyboard.press('Space');await p.waitForTimeout(100);
 await p.keyboard.press('Escape');await p.keyboard.up('ArrowUp');assert.equal(await ev('mode'),'pause');
 await p.keyboard.press('Enter');assert.equal(await ev('mode'),'play');await snap(process.env.USE_WEBKIT?'webkit':'live');
 console.log('Realtime keyboard pass',await ev('[race.s,race.speed]'))
},{manual:false,width:960,height:600,file:!!process.env.FILE}).catch(e=>{console.log(e.message.slice(0,900));process.exitCode=1})
