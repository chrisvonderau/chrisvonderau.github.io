require('./common.cjs')(async({ev,shot,p})=>{
 if(process.env.PREVIEW_URL)await p.goto(process.env.PREVIEW_URL);await p.waitForTimeout(540);
 await ev("profile.quality=0;profile.voice=false;profile.vol=0");
 await p.keyboard.press('Enter');await p.waitForFunction("mode==='career'");
 await p.keyboard.press('Enter');await p.waitForFunction("mode==='drive'",{}, {polling:200,timeout:90000});
 await p.keyboard.down('w');await p.waitForFunction("car.v>1",{}, {polling:160,timeout:35000});await p.keyboard.up('w');
 await p.keyboard.press('c');await p.waitForFunction("game.cam===1",{}, {polling:250});
 await p.keyboard.press('Escape');await p.waitForFunction("mode==='pause'",{}, {polling:180});
 console.log('Keyboard',await ev('[mode,car.v,game.t,game.cam,renderer.info.render.calls]'));
 await p.getByText('Field guide',{exact:true}).click();await p.waitForTimeout(300);await shot('guide');
 await p.keyboard.press('Escape');await p.waitForFunction("mode==='pause'");await p.getByText('Abandon chase',{exact:true}).click();await p.waitForFunction("mode==='title'");
 console.log('Returned',await ev('[mode,location.href,!!navigator.getGamepads,isSecureContext]'));
},900,520,true)
