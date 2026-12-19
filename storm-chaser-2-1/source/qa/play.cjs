const run=require('./common.cjs');
run(async({ev,shot,p})=>{
 console.log(await ev(async()=>{
 window.makeController=index=>({index,id:'Xbox gamepad',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false})),vibrationActuator:{playEffect:async()=>window.rumbled=true}});
 testDevices=[makeController(0),makeController(1)];
 window.assert=(test,why)=>{if(!test)throw Error(why+' '+mode)};
 window.tickSim=(advance=1/60,render=false)=>{
 clock+=advance;padsNow();if(mode==='drive'){let input=inputState(advance);if(input){step(advance,input);if(mode==='drive'&&render)renderDrive(advance)}}else if(!busy)nav();presses.clear()
 };
 window.push=(key,i=0,render=false)=>{testDevices[i].buttons[key].value=1;tickSim(.016,render);testDevices[i].buttons[key].value=0;tickSim()};
 profile.quality=0;profile.voice=false;Math.random=rng(913);tickSim();
 push(0);assert(mode==='career','career');push(13);push(15);assert(selected===1,'mission selection');push(14);
 push(13);push(15);assert(profile.level===1,'level');push(14);push(13);push(15);assert(crew,'crew');push(13);push(13);push(0);return mode
 }));
 await p.waitForFunction('!busy',{}, {polling:100});
 console.log(await ev(`(async()=>{
 assert(mode==='drive','launch');
 push(9);assert(mode==='pause','pause');push(1);assert(mode==='drive','resume');
 push(8);assert(mode==='map','radar');push(8);assert(mode==='drive','close map');
 push(2);assert(game.cam===1,'cockpit');push(2);push(2);
 testDevices[1].axes[0]=.76;tickSim(.08);push(2,1);assert(!!game.spot.pin,'spotter pin');testDevices[1].axes[0]=0;
 testDevices[0].axes[0]=.44;tickSim();assert(car.steer>0,'steering');testDevices[0].axes[0]=0;
 testDevices[0].buttons[7].value=.9;for(let i=0;i<60;i++)tickSim();let before=car.v;
 testDevices[0].buttons[6].value=1;for(let i=0;i<16;i++)tickSim();assert(car.v<before,'braking');testDevices[0].buttons[6].value=0;
 testDevices[0].buttons[7].value=1;testDevices[0].buttons[5].value=1;for(let i=0;i<40;i++)tickSim();assert(car.boost<97,'boost');testDevices[0].buttons[5].value=0;
 while(car.z>740&&game.t<20)tickSim();
 push(0,1);assert(game.arm,'arm');while(car.z>635&&game.t<21)tickSim();assert(game.count===1,'deployed on pass');assert(window.rumbled,'controller vibration request');
 renderDrive(.016);return [game.count,game.t,car.v,!!audio.ambient]
 })()`));
 await shot('crew');
 console.log(await ev(`(()=>{
 push(11);assert(game.track,'track');push(3,1,true);assert(game.shotValue>100,'spotter camera');assert(!game.track,'release');push(1);assert(game.index===1,'bonus probe');
 while(car.z>game.sites[1].z+30&&game.t<31)tickSim();
 push(0);while(car.z>120&&game.t<38)tickSim();assert(game.count===2,'second probe');
 push(12);while(car.z>game.sites[2].z+14&&game.t<55)tickSim();push(0,1);
 while(mode==='drive'&&game.t<160)tickSim();
 assert(mode==='news'&&game.success&&game.stars===3&&game.count===3,'successful return');return [game.reason,game.earned,game.stars,game.t,car.hp,JSON.parse(localStorage.getItem(storageKey)).cleared]
 })()`));
 await p.waitForTimeout(600);await shot('news');
 console.log(await ev(`(()=>{push(1);assert(mode==='title','exit');
 push(13);push(0);assert(mode==='free','free');push(13);push(15);push(13);push(15);push(15);push(13);push(15);push(15);push(13);push(15);assert(freeRig===1,'vehicle');return [mode,freeCfg]})()`));
 await p.waitForTimeout(500);await shot('free');await ev("launch()");await ev('renderDrive(.016)');await shot('night');
 console.log(await ev(`(()=>{testDevices.pop();tickSim();assert(mode==='pause','disconnect');push(13);push(13);push(13);push(0);assert(mode==='settings','settings');return [mode,profile.vol,profile.quality]})()`));
 await p.waitForTimeout(550);await shot('settings')
},1152,648)
