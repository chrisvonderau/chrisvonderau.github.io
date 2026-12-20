require('./common.cjs')(async({p,ev,snap})=>{
 await ev('Promise.all(loaders).then(()=>true)');console.log(await ev('[$("boot").hidden,typeof nextTick,renderer?.info.render]'));await snap('home');
 await ev('devices=[newController(0)];devices[0].buttons[0].value=1;step(66);devices[0].buttons[0].value=0;step(66);');
 console.log(await ev('mode'));
 console.log(await ev('for(let i=0;i<485;i++)physics(.016);step(66);[mode,race.x,race.s,race.speed]'));await snap('ride');
 console.log(await ev('for(let i=0;i<600&&race.s<122;i++)physics(.016);step(66);[mode,race.x,race.s,race.air,race.score]'));await snap('jump')
},{file:!!process.env.FILE}).catch(e=>{console.log(e.message.slice(0,500));process.exitCode=1});
