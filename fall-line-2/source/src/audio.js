// Sound for the whole game: recorded snow, wind and steel that follow the board, and music that follows the ride.
// createAudio({music,sfx,split,base}) -> unlock, ready, set, music, scene, update, ui, play, duck, stopRide
/*MANIFEST*/const MUSIC={race:{bpm:143.0,a:0.25,len:80.559433,bars:48},race2:{bpm:160.0,a:0.25,len:48.0,bars:32},race3:{bpm:140.0,a:0.25,len:75.428571,bars:44},tricks:{bpm:121.0,a:0.25,len:71.404966,bars:36},free:{bpm:120.0,a:0.25,len:80.0,bars:40},story:{bpm:95.0,a:0.25,len:70.736848,bars:28},menu:{bpm:80.0,a:0.25,len:72.0,bars:24}},
 SFX={powder:{a:0.12,len:4.5},groom:{a:0.12,len:4.2},ice:{a:0.12,len:4.2},carve:{a:0.12,len:4.0},crust:{a:0.12,len:3.4},brake:{a:0.12,len:3.4},grind:{a:0.12,len:3.6},wind:{a:0.12,len:6.5},jacket:{a:0.12,len:3.0},boost:{a:0.12,len:3.2},rumble:{a:0.12,len:6.0},crowd:{a:0.12,len:6.0},bells:{a:0.12,len:5.0},lift:{a:0.12,len:5.5},pop:{},land_soft:{},land_hard:{},land_ice:{},slam:{},crash:{},whoosh:{},pass:{},grab:{},lock:{},railoff:{},boost_on:{},boost_empty:{},beep:{},go:{},gate:{},strap:{},check:{},trick:{},stones:{},slab:{},cheer:{},drum:{},ui_move:{},ui_ok:{},ui_back:{},radio:{}};/*END*/
const TRACK={raceA:'race',raceB:'race2',raceC:'race3',avalanche:'race3',trick:'tricks',freeride:'free',hut:'story',title:'menu',results:'free'};
const RIDE=new Set(['race','race2','race3','tricks','free']);
const SCENES={
 menu:{track:'menu',wind:.10,bells:.05},H:{track:'story',wind:.10,lift:.10},S:{track:'story',wind:.34,lift:.16},T:{track:'story',wind:.10,crowd:.12,bells:.10},
 G:{track:'story',wind:.28,rumble:.10},results:{track:'free',wind:.06,crowd:.10,bells:.07},ride:{},off:{track:null}
};
Object.assign(SCENES,{hut:SCENES.H,summit:SCENES.S,timing:SCENES.T,finish:SCENES.T,glacier:SCENES.G,title:SCENES.menu,race:SCENES.ride,story:SCENES.H});
const UI={move:['ui_move',.5],hover:['ui_move',.4],ok:['ui_ok',.7],select:['ui_ok',.7],start:['gate',.8],back:['ui_back',.6],error:['boost_empty',.5],deny:['boost_empty',.5],pause:['ui_back',.6],resume:['ui_ok',.6],next:['ui_move',.8],line:['ui_move',.3],page:['ui_move',.45],toggle:['ui_move',.8],medal:['trick',.9],record:['trick',1],win:['cheer',.7],radio:['radio',.4],strap:['strap',1],print:['strap',.8]};
// lines the licences ask us to show on the credits screen, then the CC0 thanks
export const SOUND_CREDITS=[
 'Ski lift, chairlift arriving at the top, by Dan_AudioFile (freesound.org/s/631820), CC BY 4.0, edited',
 'Landslide, by bikesnbassboi (freesound.org/s/543837), CC BY 4.0, edited',
 'Crowd Cheering - Ambience and Cheering, by GregorQuendel (freesound.org/s/481775), CC BY 4.0, edited',
 'Ice Block - Sliding, Crunching, Scraping, by Percy Duke (freesound.org/s/420634), CC BY 3.0, edited',
 'Music (CC0): Black Diamond by Joth, ld47 by bertsz, Space Ranger by Nostromo, and four tracks by HoliznaCC0'
];
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,num=(x,d=0)=>Number.isFinite(x)?x:d,smooth=x=>(x=clamp(x),x*x*(3-2*x));

export function createAudio(options={}){
 const W=typeof window==='undefined'?globalThis:window,AC=W.AudioContext||W.webkitAudioContext,OC=W.OfflineAudioContext||W.webkitOfflineAudioContext;
 const base=options.base??'assets/',opt={music:.8,sfx:.9,split:'rows'};
 let ctx=options.context||null,G=null,dead=!AC&&!ctx,unlocked=false,hidden=false,ducked=false,lastRadio='',ride=null,closed=null,scenery={},manual=false,turn=0,want=null,cur=null,job=0,drumAt=0,stoneAt=0,shimmer=0;
 const bufs={},bytes={},live=new Set(),amb={};
 // ---------- files ----------
 const get=url=>options.load?options.load(url):fetch(base+url).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()});
 function decode(data,ch){ // 32 kHz keeps a whole track near 20 MB; older Safari only has the callback form
  const run=c=>new Promise((ok,no)=>{const p=c.decodeAudioData(data.slice(0),ok,no);p?.then?.(ok,no)});
  let small=null;try{small=new OC(ch,1,32000)}catch(_){}
  return small?run(small).catch(()=>ctx?run(ctx):null):ctx?run(ctx):Promise.reject()
 }
 function head(b){ // skip codec padding so hits land on time
  const x=b.getChannelData(0);let p=0;for(let i=0;i<x.length;i+=7)p=Math.max(p,Math.abs(x[i]));
  let i=0;while(i<x.length&&Math.abs(x[i])<p*.02)i++;return Math.max(0,i/b.sampleRate-.0015)
 }
 const bank=dead?Promise.resolve(false):Promise.all(Object.keys(SFX).map(n=>get('sfx/'+n+'.m4a').then(d=>decode(d,1)).then(b=>{if(b)bufs[n]={b,at:SFX[n].len?SFX[n].a:head(b)}}).catch(()=>{}))).then(()=>{ready=true;if(unlocked)applyScene();return true});
 let ready=false;
 const fetchTrack=n=>bytes[n]||(bytes[n]=get('music/'+n+'.m4a').catch(()=>{delete bytes[n];return null}));

 // ---------- graph ----------
 const now=()=>ctx.currentTime;
 // smooth approach that skips calls which would change nothing
 function to(p,v,tau=.06){if(!Number.isFinite(v))return;const l=p._v;if(l!==undefined&&Math.abs(l-v)<=Math.max(1e-4,Math.abs(l)*.012)&&p._t===tau&&v!==0)return;if(l===v&&p._t===tau)return;p._v=v;p._t=tau;p.setTargetAtTime(v,now(),tau)}
 const gain=(v,out)=>{const g=ctx.createGain();g.gain.value=v;g.gain._v=v;out&&g.connect(out);return g};
 const filt=(type,f,q,out)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;out&&b.connect(out);return b};
 function pan(v,out){if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=v;p.connect(out);return p}return gain(1,out)}
 function build(){
  if(G)return;const g=G={};
  // music -> thin / muffle / open -> duck -> volume; effects -> volume; both -> limiter -> soft ceiling
  const curve=new Float32Array(4097);for(let i=0;i<4097;i++){const x=(i/2048-1)*3,a=Math.abs(x);curve[i]=Math.sign(x)*(a<.78?a:.78+.19*(1-Math.exp(-(a-.78)/.19)))}
  g.shape=ctx.createWaveShaper();g.shape.curve=curve;g.meter=ctx.createAnalyser();g.meter.fftSize=2048;g.shape.connect(g.meter);g.meter.connect(ctx.destination);
  g.pre=gain(1/3,g.shape);g.out=gain(.85,g.pre);
  g.lim=ctx.createDynamicsCompressor();g.lim.threshold.value=-10;g.lim.knee.value=8;g.lim.ratio.value=8;g.lim.attack.value=.004;g.lim.release.value=.18;g.lim.connect(g.out);
  g.sfx=gain(opt.sfx,g.lim);g.ui=gain(opt.sfx,g.lim);g.mus=gain(opt.music*.8,g.lim);
  g.duck=gain(1,g.mus);g.level=gain(1,g.duck);g.shelf=filt('highshelf',3600,.7,g.level);g.shelf.gain.value=0;
  g.lp=filt('lowpass',16000,.5,g.shelf);g.hp=filt('highpass',20,.6,g.lp);g.in=gain(1,g.hp);
  g.echo=ctx.createDelay(1.2);g.echo.delayTime.value=.31;g.loop=gain(.44);g.wet=gain(.0,g.level);g.ehp=filt('highpass',500,.5,g.echo);g.hp.connect(g.ehp);g.echo.connect(g.loop);g.loop.connect(g.echo);g.echo.connect(g.wet);
  const n=ctx.createBuffer(1,ctx.sampleRate*3|0,ctx.sampleRate),d=n.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=.6*b+.4*(Math.random()*2-1);d[i]=b*.35}
  const f=1200;for(let i=0;i<f;i++){const k=i/f;d[d.length-f+i]=d[d.length-f+i]*(1-k)+d[i]*k}g.noise=n;g.noiseFrom=f/ctx.sampleRate
 }
 function loop(name,out,r=1){
  const e=name==='noise'?{b:G.noise}:bufs[name];if(!e)return null;const s=ctx.createBufferSource(),m=SFX[name];s.buffer=e.b;s.loop=true;
  if(m){s.loopStart=m.a;s.loopEnd=Math.min(e.b.duration,m.a+m.len)}else{s.loopStart=G.noiseFrom;s.loopEnd=e.b.duration}
  s.playbackRate.value=r;s.connect(out);s.start(now(),s.loopStart+Math.random()*(s.loopEnd-s.loopStart)*.98);return s
 }
 function play(name,o={}){
  if(!ctx||!G||!unlocked||hidden)return null;const e=bufs[name];if(!e||live.size>=28)return null;
  const p=o.player>=0&&ride?.views[o.player]?.pan0||0,v=clamp(num(o.gain,1),0,2);if(v<.004)return null;
  try{
   const s=ctx.createBufferSource(),g=gain(v),q=pan(clamp(num(o.pan,p),-1,1),o.bus||G.sfx);s.buffer=e.b;s.playbackRate.value=clamp(num(o.rate,1),.25,4);s.connect(g);g.connect(q);
   s.start(Math.max(now(),num(o.when,0)),e.at);live.add(s);s.onended=()=>{live.delete(s);try{q.disconnect();g.disconnect()}catch(_){}};return s
  }catch(_){return null}
 }

 // ---------- music ----------
 function stopTrack(t,fade){if(!t)return;if(t.g.gain.cancelAndHoldAtTime)t.g.gain.cancelAndHoldAtTime(now());else t.g.gain.cancelScheduledValues(now());t.g.gain.setTargetAtTime(0,now(),Math.max(.008,fade/4));try{t.s.stop(now()+fade+.05)}catch(_){}const s=t.s;s.onended=()=>{try{s.disconnect();t.g.disconnect();s.buffer=null}catch(_){}}}
 function startTrack(name,buf,fade){
  const m=MUSIC[name],s=ctx.createBufferSource(),g=ctx.createGain(),t0=now()+.012;s.buffer=buf;s.loop=true;s.loopStart=m.a;s.loopEnd=Math.min(buf.duration,m.a+m.len);
  g.gain.setValueAtTime(fade>.05?0:1,now());if(fade>.05)g.gain.linearRampToValueAtTime(1,t0+fade);s.connect(g);g.connect(G.in);s.start(t0,m.a);return {name,buf,s,g,t0,bpm:m.bpm}
 }
 async function music(name,{fade=.8,auto=false}={}){
  const asked=name;name=TRACK[name]||name;if(name&&!MUSIC[name])return;if(!auto)manual=asked!=='results'&&RIDE.has(name);
  if(want===name&&(cur||!unlocked))return;want=name;const id=++job;
  if(name)fetchTrack(name);if(!unlocked||!ctx)return;
  const old=cur;cur=null;if(old){stopTrack(old,fade*.7);old.buf=null}
  if(!name)return;
  const [data]=await Promise.all([fetchTrack(name),old&&!options.offline?new Promise(r=>setTimeout(r,fade*700+60)):0]); // the old track is gone before the new one is decoded
  if(id!==job||!data)return;const buf=await decode(data,2).catch(()=>null);if(id!==job||!buf)return;
  cur=startTrack(name,buf,old?fade*.5:Math.min(fade,.6))
 }
 function drop(){if(!cur?.buf)return;const o=cur;cur=startTrack(o.name,o.buf,0);o.buf=null;stopTrack(o,.05)} // race start: straight to the first beat

 // ---------- places ----------
 function ambience(name,v,f=9000){
  let a=amb[name];if(!a){if(v<.003||!bufs[name])return;const g=gain(0,G.sfx),l=filt('lowpass',f,.4,g);a=amb[name]={g,l,s:loop(name,l)}}
  to(a.g.gain,v,.5);to(a.l.frequency,f,.4);
  if(v<.003){if(!a.off)a.off=now()+3;else if(now()>a.off){try{a.s.stop()}catch(_){}a.g.disconnect();delete amb[name]}}else a.off=0
 }
 function applyScene(){if(!G||!ready)return;for(const n of ['wind','lift','crowd','bells','rumble'])ambience(n,scenery[n]||0,n==='wind'?1500:n==='rumble'?300:7000)}
 function scene(name){const s=SCENES[name]||SCENES.ride;scenery=s;if(s!==SCENES.ride)stopRide();if(s.track!==undefined)music(s.track,{auto:true});applyScene()}

 // ---------- the ride ----------
 const BEDS=['wind','powder','groom','crust','ice','carve','brake','grind','jacket','boost'];
 function openRide(race){
  stopRide();const two=race.views.length>1,side=opt.split==='cols'?.55:.34;
  ride={race,views:[],t:0,go:race.phase!=='countdown'&&race.phase!=='grid',end:false};
  ride.views=race.views.map((v,i)=>{
   const pan0=two?(i?side:-side):0,out=gain(two?.74:1),p=pan(pan0,G.sfx);out.connect(p);const beds={};
   for(const n of BEDS){if(!bufs[n])continue;const g=gain(0,out),f=filt('lowpass',800,.5,g);beds[n]={g,f,s:loop(n,f)}}
   {const g=gain(0,out),f=filt('bandpass',900,.6,g);beds.hiss={g,f,s:loop('noise',f)}}
   return {v,out,p,pan0,beds,seed:i*7.3+Math.random()*9,spin:0,air:0,crash:0,near:0}
  });
  // the start hut picks a track for the kind of run unless one was asked for
  if(!(manual&&RIDE.has(want))){const pick=race.kind==='tricks'?'tricks':race.kind==='free'?'free':race.story?'race':['race','race2','race3'][turn++%3];music(pick,{auto:true,fade:.5})}
  manual=false
 }
 function stopRide(){
  if(ride)closed=ride.race;if(!ride||!G){ride=null;return}const r=ride;ride=null;drumAt=0;lastRadio='';
  for(const v of r.views){to(v.out.gain,0,.08);for(const n in v.beds)try{v.beds[n].s.stop(now()+.6)}catch(_){}const o=v.out,p=v.p;if(!options.offline)setTimeout(()=>{try{o.disconnect();p.disconnect()}catch(_){}},900)}
  for(const n of ['rumble','crowd','bells','lift','wind'])if(amb[n])to(amb[n].g.gain,scenery[n]||0,.3);
  mood({})
 }
 // every way the music bends, in one place
 function mood({air=0,crash=0,boost=0,speed=1,grid=0,pause=0,over=0,tense=0,talk=0}){
  if(!G)return;const a=Math.pow(clamp(air),.7);
  to(G.hp.frequency,20*Math.pow(24,a),air>0?.3:.012);                       // thin the drums out in the air, slam them back
  let lp=9500+6500*clamp(speed);lp=boost?16000:lp;if(grid)lp=620;if(over)lp=5200;if(crash)lp=Math.min(lp,16000*Math.pow(.028,crash));if(pause)lp=700;
  to(G.lp.frequency,lp,grid||pause?.2:crash?.05:boost?.08:.28);
  to(G.shelf.gain,boost*4.5+a*2.2,.12);
  to(G.level.gain,(1+.22*a)*(1+.16*boost)*(1-.35*crash)*(grid?.62:1)*(pause?.5:1)*(over?.8:1)*(1+.05*tense),air>0||crash?.12:.03);
  to(G.wet.gain,.34*a+.1*tense,a?.25:.05);to(G.echo.delayTime,.31+.05*a,.5); // the echo drags a little while the board is off the snow
  to(G.duck.gain,ducked?.42:talk?.8:1,.18)
 }
 function rideView(o,race,dt,mute){
  const r=o.v,s=r.s,B=o.beds,v=clamp(num(s.speed)/30,0,1.4),air=!s.grounded&&!s.grind,grind=!!s.grind,crash=!!s.crashed,e=Math.abs(clamp(num(s.edge),-1,1)),br=clamp(num(s.brake)),spray=clamp(num(s.spray)),skid=clamp(Math.abs(num(s.skid))/.6),
   on=mute?0:1,snow=air||grind?0:1,t=o.seed+race.t,drift=Math.sin(t*.73)*.5+Math.sin(t*1.91+2)*.3+Math.sin(t*4.7)*.2;
  const bed=(n,g,f,rate,tau=.07)=>{const b=B[n];if(!b)return;to(b.g.gain,clamp(num(g),0,1.6)*on,g>b.g.gain._v?tau*.6:tau);to(b.f.frequency,clamp(num(f,800),80,15000),.09);to(b.s.playbackRate,clamp(num(rate,1),.4,2.6),.12)};
  bed('wind',.05*(v>.02)+.78*Math.pow(v,1.7)*(air?1.35:1),420+5200*Math.pow(v,1.25)*(air?1.2:1)+300*drift,.8+.45*v+.03*drift,.16);
  const go=snow*smooth(num(s.speed)/5)*(.2+.5*Math.pow(v,.8))*(1-.45*e)*(crash?1.2:1),sf=s.surface,deep=clamp(num(s.depth,.5)/.8);
  const mix={powder:0,groom:0,crust:0,ice:0};
  if(sf==='tracked')mix.groom=.85,mix.powder=.2;else if(sf==='crust')mix.crust=.95,mix.groom=.35;else if(sf==='ice')mix.ice=.9,mix.groom=.25;else if(sf==='rock')mix.crust=1.2,mix.ice=.5;else mix.powder=.7+.35*deep,mix.groom=.3*(1-deep);
  const chat=1+clamp(num(s.chatter)*3,0,.6);
  bed('powder',go*mix.powder*1.05,500+3600*v+1400*spray,.72+.5*v+.04*drift);
  bed('groom',go*mix.groom*1.0,1100+6500*v,.78+.42*v+.03*drift);
  bed('crust',go*mix.crust*chat,1500+6000*v,(sf==='rock'?.6:.75)+.55*v+.05*drift);
  bed('ice',go*mix.ice,1800+8000*v,.8+.5*v+.05*drift);
  const cut=snow*(crash?0:1)*Math.pow(e,1.25)*Math.pow(v,.85);
  bed('carve',cut*(.45+.75*spray)*1.15,900+3000*v+6500*e*spray+(sf==='ice'?2500:0),.72+.38*v+.16*e+(sf==='ice'?.18:0)+.03*drift,.05);
  bed('brake',snow*(crash?.35:1)*clamp(br+.7*skid)*Math.pow(v,.6)*.95,1000+5200*v+1500*br,.7+.4*v+.04*drift,.05);
  bed('grind',grind?.5+.3*v:0,2200+6500*v+1500*Math.abs(num(s.grind?.balance)),.8+.4*v+.07*num(s.grind?.balance)+.02*drift,.03);
  bed('jacket',(air?.55*Math.min(1,.35+v):.13*v*v)*(1+.25*drift),1400+6000*v,.82+.6*v+.05*drift,air?.12:.18);
  const boost=!!(r.boosting||s.boosting);bed('boost',boost?.62:0,boost?2600+3600*v:500,.85+.35*v,boost?.07:.2);
  if(B.hiss){const h=.05*v+.16*go+.22*cut+.1*snow*br*v;to(B.hiss.g.gain,clamp(h)*on,.08);to(B.hiss.f.frequency,clamp(500+2600*v+2600*e*spray+260*drift,200,9000),.1)}
  // half turns in the air
  const turnNow=Math.abs(num(s.spin))+Math.abs(num(s.flip));
  if(air&&!crash){if(o.air===0)o.spin=turnNow;o.air=num(s.airTime,o.air+dt)||1e-3;const half=Math.floor((turnNow-o.spin)/Math.PI+.12);if(half>0){o.spin+=half*Math.PI;o.n=(o.n||0)+1;if(!mute)play('whoosh',{gain:.38+.05*Math.min(o.n,6),rate:.86+.07*Math.min(o.n,7),pan:o.pan0})}}else{o.air=0;o.n=0}
  o.crash=crash?1:Math.max(0,o.crash-dt*1.6);
  return {air:air&&!crash&&num(s.airTime)>.35?1:0,crash:o.crash,boost:boost?1:0,v}
 }
 function hear(race,e){
  const r=e.rider,i=r?race.views.indexOf(r):-1,o=ride.views[i],two=race.views.length>1,s=r?.s;
  if(r&&i<0){ // another rider: only when close
   let d=1e9,side=0,at=0;race.views.forEach((v,k)=>{const q=Math.hypot(num(v.s.x-s?.x),num(v.s.d-s?.d));if(q<d){d=q;side=num(s?.x-v.s.x);at=k}});const g=clamp(1-d/28);if(g<=0)return;
   const n={land:'land_soft',crash:'crash',grindOn:'lock',boost:'boost_on'}[e.type];if(n)play(n,{gain:.38*g*g,rate:.95,pan:clamp(side/14,-.8,.8)*.8+(ride.views[at]?.pan0||0)*.5});return
  }
  const P=(n,gain=1,rate=1)=>play(n,{gain:gain*(two&&i>=0?.82:1),rate:rate*(.97+Math.random()*.06),pan:o?.pan0||0}),v=clamp(num(s?.speed)/30);
  switch(e.type){
   case 'countdown':play('beep',{gain:.55,rate:1,bus:G.ui});if(e.n===3)play('strap',{gain:.9});break;
   case 'go':play('go',{gain:.6,bus:G.ui});play('gate',{gain:.9});play('slam',{gain:.5});play('cheer',{gain:.22});ride.go=true;drop();break;
   case 'takeoff':if(num(s?.airTime)<.02||e.big)P('pop',e.big?.8:.5,.94+.16*v);break;
   case 'land':{
    if(e.grade==='crash')break;const air=num(e.airTime,num(s?.lastLanding?.airTime)),hit=clamp(num(e.impact,num(s?.lastLanding?.impact,4))/11),hard=e.grade==='heavy'||e.grade==='back-seat';if(air<.12)break;
    P(s?.surface==='ice'||s?.surface==='crust'?'land_ice':'land_soft',.3+.65*hit,1.08-.2*hit);if(hard||hit>.55)P('land_hard',.35+.6*hit,1.02-.14*hit);
    if(air>.35)play('slam',{gain:(.28+.75*clamp(air/2))*(two?.5:1),rate:1.05-.15*hit});
    if(num(e.points)>0&&(e.grade==='stomped'||!e.grade))play('trick',{gain:.22+.3*clamp(e.points/900),rate:1+.12*Math.min(4,num(r.combo)),pan:o?.pan0||0,bus:G.ui});
    if(num(s?.d)>900&&num(e.points)>0)play('cheer',{gain:.25+.3*clamp(e.points/900)});break}
   case 'crash':P('crash',.95);if(num(s?.d)>880)play('cheer',{gain:.12,rate:.82});break;
   case 'grab':P('grab',.6);break;
   case 'grindOn':P('lock',.85);break;case 'grindOff':P('railoff',.6);break;
   case 'boost':P('boost_on',.85);break;case 'boostEmpty':P('boost_empty',.45);break;case 'boostFull':P('check',.3,1.5);break;
   case 'bump':P('land_ice',.5,.9);break;
   case 'pass':P('pass',.75,1.08);break;case 'passed':P('pass',.6,.8);break;
   case 'checkpoint':P('check',.6);break;
   case 'avalanche':play('slab',{gain:1.1});play('stones',{gain:.5,rate:.8});break;
   case 'escaped':play('stones',{gain:.4,rate:.7});play('trick',{gain:.45,bus:G.ui});break;
   case 'finish':play('check',{gain:.55,bus:G.ui});play('cheer',{gain:r.place===1?1:.7});play('slam',{gain:.5});break
  }
 }
 function danger(race,level,mute){
  const t=now();ambience('rumble',mute?0:level>0?.12+1.05*level:0,140+1500*level*level);
  if(level<=0||mute){drumAt=0;return}
  if(t>stoneAt){if(stoneAt)play('stones',{gain:.16+.6*level,rate:.7+Math.random()*.5,pan:Math.random()*1.2-.6});stoneAt=t+1.1+Math.random()*2.6*(1.2-level)}
  // drums on the song's own beat, doubling as it closes in
  if(cur){const b=60/cur.bpm*(level>.6?1:2)*(cur.bpm>150?1:1);if(!drumAt||drumAt<t-.5)drumAt=cur.t0+Math.ceil((t-cur.t0)/b)*b;
   while(drumAt<t+.12){const k=Math.round((drumAt-cur.t0)/b)%4;play('drum',{when:drumAt,gain:(.24+.55*level)*(k?.72:1),rate:k===3?1.18:k?1:.86});drumAt+=b}}
 }
 function update(race,dt=1/60,paused=false){
  if(dead||!ctx||!G||!unlocked||!ready)return;
  try{
   if(race&&race===closed&&!ride&&(scenery!==SCENES.ride&&scenery.track||race.phase==='done'))race=null; // results are up: that run is over
   if(!race){if(ride)stopRide();applyScene();mood({pause:paused?1:0});return}
   if(!ride||ride.race!==race)openRide(race);
   dt=clamp(num(dt),0,.1);const mute=paused||race.phase==='grid';let air=0,crash=0,boost=0,v=0,d=0;
   if(!paused)for(const e of race.events)hear(race,e);if(!ride)return;
   for(const o of ride.views){const q=rideView(o,race,dt,mute);air+=q.air;crash+=q.crash;boost=Math.max(boost,q.boost);v=Math.max(v,q.v);d=Math.max(d,num(o.v.s.d))}
   const n=ride.views.length||1,A=race.avalanche,lvl=A?.on?clamp(Math.max(num(A.power)*.7,1-(num(A.gap,999)-5)/95),.12,1):0;
   danger(race,lvl,mute);
   if(race.radio&&race.radio.text!==lastRadio){lastRadio=race.radio.text;if(!paused)play('radio',{gain:.35,bus:G.ui})}
   const grid=!ride.go&&(race.phase==='grid'||race.phase==='countdown'),fin=smooth((d-950)/140),start=clamp(1-d/70);
   ambience('crowd',mute&&!grid?0:.95*fin+.16*start,900+7000*fin+2500*start);ambience('bells',mute&&!grid?0:.6*fin+.16*start,8000);ambience('lift',mute&&!grid?0:.22*clamp(1-d/110),3500);ambience('wind',grid?.16:0,1500);
   mood({air:air/n,crash:crash/n*(n>1?.7:1),boost,speed:v,grid:grid?1:0,pause:paused?1:0,over:race.phase==='done'?1:0,tense:lvl,talk:race.radio&&!paused?1:0})
  }catch(err){if(options.debug)throw err}
 }

 // ---------- life cycle ----------
 function unlock(){
  if(dead)return Promise.resolve(false);
  try{
   if(!ctx)ctx=new AC({latencyHint:'interactive'});build();
   try{if(W.navigator?.audioSession)W.navigator.audioSession.type='playback'}catch(_){} // play with the iPhone silent switch on
   if(!options.offline&&ctx.state!=='running'){const p=ctx.resume?.();p?.catch?.(()=>{})}
   if(!unlocked){unlocked=true;const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,ctx.sampleRate);s.connect(ctx.destination);s.start(0);applyScene();const n=want;want=null;if(n)music(n,{auto:!manual,fade:.6})}
   return bank
  }catch(_){dead=true;return Promise.resolve(false)}
 }
 if(!options.offline&&W.document){
  const again=()=>{if(ctx&&unlocked&&!hidden&&ctx.state!=='running')ctx.resume?.()?.catch?.(()=>{})};
  for(const e of ['pointerup','touchend','keydown'])W.addEventListener(e,()=>unlocked?again():unlock(),{passive:true,capture:true});
  const vis=()=>{hidden=W.document.hidden;if(!ctx||!unlocked)return;if(hidden)ctx.suspend?.()?.catch?.(()=>{});else again()};
  W.document.addEventListener('visibilitychange',vis);W.addEventListener('pagehide',()=>ctx?.suspend?.()?.catch?.(()=>{}));W.addEventListener('pageshow',vis)
 }
 const api={
  unlock,ready:()=>bank,get isReady(){return ready},
  set(o={}){for(const k of ['music','sfx'])if(Number.isFinite(o[k]))opt[k]=clamp(o[k]);if(o.split)opt.split=o.split;if(G){to(G.sfx.gain,opt.sfx,.04);to(G.ui.gain,opt.sfx,.04);to(G.mus.gain,opt.music*.8,.04)}},
  music,scene,update,stopRide,preload:n=>{n=TRACK[n]||n;if(MUSIC[n]&&!dead)fetchTrack(n)},
  ui(name){const u=UI[name]||(bufs[name]?[name,.6]:UI.move);if(G)play(u[0],{gain:u[1],bus:G.ui})},
  play:(n,o)=>play(n,o),duck(on){ducked=!!on;if(G)to(G.duck.gain,ducked?.42:1,.18)},
  // for tests and the sound page
  inspect:()=>({state:ctx?.state,track:cur?.name||null,want,voices:live.size,seconds:Object.values(bufs).reduce((a,e)=>a+e.b.duration*e.b.sampleRate*e.b.numberOfChannels*4,0)/1e6+(cur?.buf?cur.buf.length*8/1e6:0),hp:G?.hp.frequency._v,lp:G?.lp.frequency._v,shelf:G?.shelf.gain._v,wet:G?.wet.gain._v,duck:G?.duck.gain._v,rumble:amb.rumble?.g.gain._v||0,crowd:amb.crowd?.g.gain._v||0,beds:ride?.views.map(o=>Object.fromEntries(Object.entries(o.beds).map(([k,b])=>[k,+b.g.gain._v.toFixed(3)])))}),
  get graph(){return G},get context(){return ctx}
 };
 api.set(options);return api
}
