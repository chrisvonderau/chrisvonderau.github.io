require('./common.cjs')(async({ev,p})=>{
 console.log(await ev(async()=>{
 let ensure=(b,m)=>{if(!b)throw new Error(m)};profile.cash=5000;profile.vol=0;await openGarage();
 setFocus(0);action(1);ensure(selectedRig===1,'change truck');setFocus(1);action();ensure(profile.owned[1]&&profile.rig===1&&profile.cash===3250,'buy');
 setFocus(2);action();ensure(profile.cash===2825&&profile.up[0]===1,'armor');
 setFocus(0);action(1);setFocus(1);action();ensure(profile.cash===2825&&!profile.owned[2],'insufficient funds');
 back();show('settings');setFocus(3);action();ensure(!profile.assist,'assist');
 return [mode,profile.cash,profile.rig,profile.owned,profile.up]
 }));
 await p.reload();console.log(await ev("if(profile.cash!==2825||profile.rig!==1||profile.up[0]!==1||profile.assist)throw Error('Save did not reload'); 'Garage and options restored'"));
 for(let [w,h] of [[1280,720],[990,676],[1536,864],[1920,1080],[820,540]]){
 await p.setViewportSize({width:w,height:h});
 console.log(w,h,await ev(`(()=>{let out=[];for(let m of ['title','career','settings','free','guide']){
 show(m);let top=lobby.querySelector('header').getBoundingClientRect().bottom,bot=lobby.querySelector('footer').getBoundingClientRect().top;
 for(let el of lobby.querySelectorAll('.item,.column,.module')){let r=el.getBoundingClientRect();if(r.top<top||r.bottom>bot||r.right>innerWidth)out.push([m,el.className,r.top|0,r.bottom|0,bot|0])}}
 return out})()`))
 }
})
