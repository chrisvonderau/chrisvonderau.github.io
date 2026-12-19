const chapters=[
 ['01   /   Impact','Recover the radio','Search the orange case beside Survey 27.',crash],
 ['02   /   Double exposure','Find the field camp','Cross the shallows. Keep low when the forest falls silent.',camp],
 ['02   /   Double exposure','Light the campfire','Salvage two bundles from striped crates, then light the fire.',camp],
 ['03   /   Under the falls','Retrieve the prism','Enter the tunnel under the western ridge. Switch on your torch.',cave],
 ['04   /   The long signal','Restore the antenna','Leave through the north entrance. Follow the signal east across the marsh.',mast],
 ['05   /   Borrowed light','Turn the west mirror','Aim the amber beam east at the second brass disc.',mirrors[0]],
 ['05   /   Borrowed light','Turn the east mirror','Aim north at the crystal beside the ring.',mirrors[1]],
 ['06   /   Tomorrow','Approach the gate','You can still find the three black boxes before choosing your ending.',portal]
];
const interact=['Recover radio','Search camp','Build fire · 2 salvage','Take prism','Tune the relay','Turn west mirror','Turn east mirror','Decide your fate'];
const memories=[
 'Flight recorder one. The survey team came through twice. We put up the tower on our first pass.',
 'Flight recorder two. The ring is a clock. It lets a flight through and sends its echo back one day.',
 'Flight recorder three. Invert the signal. Both flights merge. The valley stays hidden.'
];
function objective(){let s=game.stage;if(game.tracking!=null&&!game.logs.includes(game.tracking))return archive[game.tracking];if(s===4&&game.detour&&!game.battery)return batterySite;if(s===2&&game.stock<2)return closestCase(players[0])||camp;return chapters[s][3]}
function closestCase(p){return loot.filter((a,i)=>!game.taken.includes(i)).sort((a,b)=>dist(a,p)-dist(b,p))[0]}
function player(x,z,i){return {x,z,i,yaw:.02,pitch:-.015,low:false,run:false,grounded:true,lift:0,vy:0,hp:100,stamina:100,danger:0,step:0,walk:0,hit:0,shake:0,kick:0,down:0,invul:4,light:game.difficulty===3,scope:false,cd:0,cam:new T.PerspectiveCamera(69,1,.048,620)}}
function snapshot(){
 let d={...game,at:players.map(p=>({x:p.x,z:p.z,yaw:p.yaw,hp:max(1,Math.ceil(p.hp)),light:p.light})),count:players.length};
 saved=JSON.parse(JSON.stringify(d));if(!write('camp',saved))toast('Storage unavailable • checkpoint held in this tab')
}
function guidePoint(p){
 
 let fallen=players.find(o=>o!==p&&o.down>0);if(fallen)return {x:fallen.x,z:fallen.z,waypoint:'Revive partner'};
 if(game.stage===4&&game.route==='generator')return {...mast,waypoint:dist(p,mast)>24?'Return to the relay':'Protect the relay'};
 if(game.tracking!=null&&isCave(p)){
 const north=archive[game.tracking].z<0;
 return {x:-54,z:north?-25:13,waypoint:north?'North passage':'South passage'}
 }
 if(game.tracking!=null&&!game.logs.includes(game.tracking))return {...archive[game.tracking],waypoint:'Recorder 0'+(game.tracking+1)};
 if(game.stage===3&&p.z>11&&abs(p.x+54)>3.4)return {x:-54,z:13,waypoint:'Tunnel entrance'};
 if(game.stage===4&&abs(p.x+54)<8&&p.z>-22)return {x:-54,z:-25,waypoint:'North passage'};
 if(game.stage===4&&game.detour&&!game.battery)return {...batterySite,waypoint:'Find the silent cell'};
 return objective()
}
function focusTarget(p){p.yaw=bearing(p,guidePoint(p));p.pitch=0}
async function begin(resume=false,solo=false){
 if(state==='loading')return;
 unlock();clearInputs();$('cinema').innerHTML='';state='loading';$('loading').hidden=false;await new Promise(r=>setTimeout(r,45));
 try{
 await buildWorld();
 game=resume?JSON.parse(JSON.stringify(saved)):{...setup,time:0,elapsed:0,stage:0,route:null,battery:false,detour:false,tracking:null,charge:0,stock:0,kits:2,flares:3,lures:3,tide:0,storm:0,logs:[],taken:[],journal:[],angle:[2+setup.difficulty,5-setup.difficulty],sightings:[],camps:[]};
 if(solo)game.count=1;anim=game.time;
 players=Array.from({length:game.count},(_,i)=>{let p=player(i*2,101,i);if(resume){Object.assign(p,game.at[i]);p.invul=7}return p});
 shadeForest();resetCreatures();for(let e of effects)disposeEffect(e);effects.length=0;
 for(let c of stationary)disposeRig(c);stationary.length=0;for(let a of game.camps)shelter(a.x,a.z);
 active=true;setGamePads();prepareViews();updateSites(0);resize();hideMenu();scriptTime=0;caption=notification=0;wind.value=0;$('notify').textContent='';$('subtitle').textContent='';
 state=resume?'play':'intro';$('cinema').innerHTML=resume?'':'<b>SURVEY 27 &nbsp; / &nbsp; FINAL APPROACH</b><span>'+keycap('A','ENTER')+' &nbsp; SKIP</span>';
 if(resume)toast('Expedition restored');else {snapshot();chime();note(61,9,.12,39,'triangle')}
 $('loading').hidden=true;timeLast=performance.now();if(!padList().length&&!touching)lockMouse()
 }catch(e){showError(e)}
}
function wake(){
 state='play';$('cinema').innerHTML='';$('subtitle').textContent='';speechStop();boom(.55);
 tell('Survey 27','The plane is down. Two suns. Find the radio.',4,false);
 for(let p of players){p.shake=.14;buzz(p,.7,370)}
}
function advance(text,source='Survey 27   +24 h'){
 game.stage++;game.tracking=null;chime();for(let p of players)buzz(p,.27,195);
 tell(source,text,max(5,text.length/14));toast('Checkpoint saved   /   '+chapters[game.stage][0].slice(7),2.3);snapshot()
}
function nearby(p){
 let other=players.find(o=>o!==p&&o.down>0&&dist(p,o)<3);
 if(other)return {name:'Revive partner',use(){other.down=0;other.hp=60;other.invul=6;chime()}};
 let s=game.stage,o=chapters[s][3];
 if(s===4&&game.route!=='generator'&&!game.battery&&dist(p,batterySite)<3.8)
 return {name:'Recover silent cell',use(){game.battery=true;game.detour=false;game.lures++;toast('Silent cell   /   +1 scent lure');game.tracking=null;note(528,.58,.14,792);tell('West ridge','Cell intact. Throw a lure off the trail to slip past the hunters on your way east.',5);snapshot()}};
 if(!(s===4&&game.route==='generator')&&dist(p,o)<(s===7?5:3.65)&&!(s===2&&game.stock<2))return {name:interact[s],use(){act(s,p)}};
 let k=archive.findIndex((a,i)=>!game.logs.includes(i)&&dist(p,a)<3.45);
 if(k>=0)return {name:'Read black box 0'+(k+1),use(){game.logs.push(k);game.tracking=null;tell('Black box 0'+(k+1),memories[k],8);toast(game.logs.length===3?'Signal inversion unlocked':game.logs.length+' / 3 recordings');chime();snapshot()}};
 let j=loot.findIndex((a,i)=>!game.taken.includes(i)&&dist(p,a)<3.15);
 if(j>=0)return {name:'Salvage supply crate',use(){game.taken.push(j);game.stock+=2;if(j%2)game.lures++;else game.flares++;toast('+2 salvage   •   +1 '+(j%2?'scent lure':'flare'));note(300,.22,.095,150);snapshot()}};
 if(game.stage>=3&&dist(p,camp)<4||game.camps.some(a=>dist(p,a)<3.7))return {name:'Rest until sunrise',use(){game.time=(floor(game.time/500)+1)*500;players.forEach(o=>{o.hp=100;o.invul=6});resetCreatures();snapshot();chime();toast('Rested   /   Health restored')}};
 return null
}
function act(s,p){
 if(s!==game.stage)return;
 if(s===0){advance('Survey Two-Seven, this is you. Tomorrow. Do not open the gate. Get to the camp.');sample('rumble1',.7)}
 else if(s===1)advance('My handwriting. My flight jacket. How long have I been here? Light the fire.','Field notes');
 else if(s===2){if(game.stock<2)return;game.stock-=2;game.kits++;for(let q of players)q.hp=100;advance('The smoke keeps them away. Find the glass key beneath the ridge. Follow the blue crystals.')}
 else if(s===3){advance('The tower needs power. Check your map for a silent cell, or risk the generator.');sample('roar1',.48)}
 else if(s===4){speechStop();towerChoice()}
 else if(s<7){
 let j=s-5;game.angle[j]=(game.angle[j]+1)%8;let n=optics();note(335+40*game.angle[j],.27,.12,100);buzz(p,.27,90);
 if(n>j){if(j===0)advance('West mirror locked. The second disc needs to face the northern receiver.','Observatory');
 else {advance('Opening the gate sends the next flight here. If you have all three recordings, there is another way.');boom(2.3)}}
 else {toast('Beam heading   /   '+['N','NE','E','SE','S','SW','W','NW'][((j?0:2)-game.angle[j]+8)%8],1);snapshot()}
 }else chooseEnding()
}
function hurt(p,dmg,b){
 if(p.invul>0||p.down>0)return;p.invul=1.46;p.hp=max(0,p.hp-dmg);p.hit=1;p.shake=.18;buzz(p,.92,360);boom(.31);
 if(p.hp===0){p.down=15;if(players.every(o=>o.down>0))lost();else toast('Partner down   /   Reach them to revive',4)}
}
function shelter(x,z){let g=ground(x,z);stationary.push(g);for(let s of [-1,1]){box(g,material(0x76603b),1.02*s,1.06,0,2.96,.06,3.7).rotation.z=-.78*s;rod(g,copper,[s*2,0,1.8],[0,2.16,1.8],.055)}glow(g,0,.31,1,.95,0xffa854);return g}
function craft(k){
 let p=players[0],cost=[1,1,1,3][k];
 if(game.stock<cost||game.stage<3&&game.stock-cost<2&&game.stage===2)return toast('Keep two salvage for camp');
 if(k===3){if(height(p.x,p.z)<1.1||isCave(p))return $('info').textContent='Find dry ground outside the cave.';game.camps.push({x:p.x,z:p.z});shelter(p.x,p.z)}
 else game[['kits','flares','lures'][k]]+=k===2?2:1;
 game.stock-=cost;snapshot();chime();packMenu(k)
}
function useKit(p){
 if(p.hp>=100||!game.kits)return toast(p.hp>=100?'Health full':'Craft a kit in your pack');
 game.kits--;p.hp=min(100,p.hp+54);p.invul=1.2;note(294,.32,.15,587);toast('Field dressing applied');buzz(p,.16,130)
}
function launch(p,kind){
 let flare=kind==='flare',key=flare?'flares':'lures';if(p.cd>0)return;if(game[key]<=0){toast('Empty   /   Salvage a crate or craft in your pack');return}
 game[key]--;p.cd=.61;p.kick=1;let s=flare?24:14,v=s*cos(p.pitch),obj=group();
 if(flare){glow(obj,0,0,0,2.2,0xff5905);let l=new T.PointLight(0xff6512,18,13);obj.add(l);boom(.31);buzz(p,.78,165)}
 else {sample('hiss_1',.4);buzz(p,.29,90);glow(obj,0,0,0,.92,0x92ff96)}
 oval(obj,flare?amber:copper,0,0,0,.13,.13,.13);
 effects.push({kind,obj,x:p.x,y:height(p.x,p.z)+1.5,z:p.z,vx:v*sin(p.yaw),vz:-v*cos(p.yaw),vy:sin(p.pitch)*s+(flare?3:4),ttl:flare?8:14});
 toast(flare?'Flare   /   Predators scatter':'Scent lure   /   Move away',1.4)
}
function updateEffects(dt){
 for(let j=effects.length-1;j>=0;j--){let e=effects[j];e.ttl-=dt;if(e.ttl<=0){disposeEffect(e);effects.splice(j,1);continue}
 e.x+=e.vx*dt;e.z+=e.vz*dt;e.vy-=14*dt;e.y+=e.vy*dt;let ground=max(height(e.x,e.z),game.tide)+.26;
 if(e.y<ground){e.landed=true;e.y=ground;e.vx=e.vy=e.vz=0}e.obj.position.set(e.x,e.y,e.z)}
}
function move(p,ctrl,dt){
 p.down=max(0,p.down-dt);if(p.hp===0){if(p.down===0)lost();return}
 p.cd=max(0,p.cd-dt);p.hit=max(0,p.hit-dt*1.4);p.shake=max(0,p.shake-dt*.5);p.kick=max(0,p.kick-dt*3.2);p.invul-=dt;
 if(ctrl.crouch)p.low=!p.low;if(ctrl.light){p.light=!p.light;click()}
 p.scope=ctrl.aim;let speed=(.52+opts.sensitivity*.21)*(p.scope?.42:1);
 p.yaw+=speed*(ctrl.yaw*dt+ctrl.mx);p.pitch=clamp(p.pitch+(opts.invert?-1:1)*speed*(ctrl.pitch*dt+ctrl.my),-1.31,1.31);
 let mag=min(1,hypot(ctrl.x,ctrl.z));if(ctrl.jump&&p.lift===0){p.vy=5;p.low=false}
 if(ctrl.use)nearby(p)?.use();if(state!=='play')return;
 if(ctrl.med)useKit(p);if(ctrl.lure)launch(p,'lure');if(ctrl.fire)launch(p,'flare');
 if(ctrl.focus)focusTarget(p);
 p.run=mag>.1&&ctrl.run&&!p.low&&!p.scope&&p.stamina>0&&!p.exhaust;
 p.stamina=clamp(p.stamina+(p.run?-12:10)*dt,0,100);if(!p.stamina)p.exhaust=true;if(p.stamina>21)p.exhaust=false;
 p.vy-=13*dt;p.lift=max(0,p.lift+p.vy*dt);if(!p.lift)p.vy=0;
 let wet=height(p.x,p.z)<game.tide,ds=dt*(p.low?1.89:p.run?7.95:p.scope?2.65:4.35)*(wet?.65:1)/max(1,hypot(ctrl.x,ctrl.z));
 p.x+=ds*(ctrl.x*cos(p.yaw)+ctrl.z*sin(p.yaw));p.z+=ds*(ctrl.x*sin(p.yaw)-ctrl.z*cos(p.yaw));circleBlock(p);
 p.walk+=mag*ds*2.38;p.step-=mag*ds;p.moving=mag;
 if(p.step<=0&&p.lift===0){p.step=1.95;note(wet?167:91,.12,p.low?.032:.075,40,'triangle')}
 scan(p,dt)
}
