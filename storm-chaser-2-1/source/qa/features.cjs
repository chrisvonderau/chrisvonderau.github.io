const check=require('./common.cjs'),assert=require('node:assert/strict');
check(async({ev,p,shot})=>{
 await ev(`localStorage.removeItem(storageKey);localStorage.setItem(oldStorageKey,JSON.stringify({...profile,cash:1024,cleared:2}))`);
 await p.reload();await ev("Promise.all([art,document.fonts.ready])");
 assert.equal(await ev("profile.cash===1024&&profile.cleared===2"),true);
 await ev(`window.expect=(ok,label)=>{if(!ok)throw Error(label)};Math.random=rng(986);profile.vol=0;profile.voice=false;usingPad=true;
 window.throttle={gas:1,stop:0,brakeTurn:false,turn:0,boost:false,pan:0,tilt:0,px:0,pz:0};
 window.driveTo=(z,boost=false)=>{for(let i=0;car.z>z&&i<60*95&&mode==='drive';i++)step(1/60,{...throttle,boost});expect(car.z<=z||game.success,'driveTo '+z)};
 selected=0;show('career');launch()`);
 console.log(await ev(`(()=>{
 driveTo(809); deploy();expect(game.arm,'early probe');driveTo(650,true);expect(game.count===1,'deployed');
 driveTo(559,true);expect(pad(Math.round(car.v*2.237)).length===3,'mph');
 renderDrive(.016);return [car.v,renderer.info.render.calls,game.promising?.site.i]
 })()`));await shot('speed');
 await ev(`toggleCamera();expect(slowFocus(),'focus');renderDrive(.016)`);await shot('lens');
 console.log(await ev(`(()=>{
 const v=shotMeter().score;takePhoto();renderDrive(0);
 expect(game.shotValue===v&&v>=450&&!game.track,'shot preview '+game.shotValue+' '+v);
 driveTo(299);deploy();driveTo(96);expect(game.count===2,'bonus probe');renderDrive(.016);
 return [game.shotValue,game.bounty,game.sites[1].peak]
 })()`));await shot('bonus');
 await ev(`driveTo(-1021);expect(game.success&&game.earned&&game.bounty===250,'bonus paid');expect(JSON.parse(localStorage.getItem(oldStorageKey)).cash===1024,'old save untouched');
 window.initial=JSON.stringify(pathAt(12));launch(true)`);
 assert.equal(await ev("initial===JSON.stringify(pathAt(12))"),true);
 await ev(`show('title');selected=2;show('career');launch()`);
 await ev(`driveTo(730);deploy();driveTo(594);
 testDevices=[{index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))}];
 testDevices[0].buttons[10].value=1;padsNow();inputState(.016);
 expect(!!game.crossing,'LS click');
 step(.016,{...throttle,turn:.45});expect(!game.crossing,'override');queueCross();driveTo(539);renderDrive(.016)`);await shot('crossing');
 console.log(await ev(`(()=>{
 driveTo(431);expect(!game.crossing&&roadInfo(car.x,car.z).side,'inland');driveTo(-1020);expect(game.success,'finish inland');
 return [game.reason,game.t,car.hp]})()`));
 await ev(`show('title');selected=1;show('career');launch()`);
 await ev(`driveTo(711);deploy();driveTo(-1021);step(.016,throttle);
 expect(game.track&&game.relayWait&&!game.done,'needs shot');
 takePhoto();renderDrive(0);step(.016,throttle);expect(game.success&&game.shotValue>=100,'finish after shot')`);
 await shot('late');console.log('PASS: migration, speed, network, photo, retry, turn assist and final relay');
},1366,768);
