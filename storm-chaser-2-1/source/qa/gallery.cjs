require('./common.cjs')(async({ev,shot,p})=>{
 await p.waitForTimeout(520);await shot('title');
 await ev("profile.voice=false;profile.vol=0;show('career');Math.random=rng(842);launch()");
 let drive=async t=>console.log(await ev(`(()=>{let inp={gas:1,turn:0,stop:0,pan:0,tilt:0};while(game.t<${t}&&mode==='drive'){step(1/60,inp);if(!game.count&&car.z<716&&!game.arm)deploy()}renderDrive(.016);return [game.t,car.v,game.count,renderer.info.render.calls]})()`));
 await drive(5.1);await shot('coast');
 await drive(9.7);await shot('storm');
 await ev("game.cam=1;renderDrive(.016)");await shot('driver');
 await drive(12.77);await shot('windshield');
 await ev("game.cam=0;renderDrive(.016)");await shot('funnel');
 await ev("game.track=true;takePhoto();renderDrive(.016);finish(false,'Field test');game.playback=clock-6;show('replay')");await shot('replay');
 await ev("show('title');openGarage().then(()=>drawGarage(.05))");await p.waitForTimeout(670);await shot('garage');
},1366,768)
