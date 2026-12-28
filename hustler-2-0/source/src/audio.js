// Hustler 2.0 sound: recorded pool balls that follow the physics, six rooms, late-night music and voices.
// createAudio() -> unlock, ready, update, hall, scene, music, play, cueStrike, ballHit, cushion, pocket, chalk, coin, crowd, sting, voice, preload, set, suspend, resume, setCamera
/*MANIFEST*/const MUSIC={title:{a:19.45,len:76.189,from:0},breakwater:{a:0.25,len:76.799625},pew:{a:0.25,len:66.462},lowwater:{a:0.25,len:65.448},truck40:{a:0.25,len:55.951},turquoise:{a:0.25,len:64.987},velvet:{a:0.25,len:73.841},tense:{a:0.25,len:76.452},story:{a:0.25,len:61.420469},ending:{a:0.25,len:76.802}},
 SFX={ball:{at:[[0.05,0.13],[0.26,0.13],[0.47,0.13],[0.68,0.13],[0.89,0.13],[1.1,0.13],[1.31,0.09],[1.48,0.2],[1.76,0.2],[2.04,0.2],[2.32,0.2],[2.6,0.2]]},ballsoft:{at:[[0.05,0.14],[0.27,0.14],[0.49,0.14],[0.71,0.12],[0.91,0.12],[1.11,0.12]]},break:{at:[[0.05,1.5],[1.63,1.5],[3.21,1.4],[4.69,1.3]]},cuesoft:{at:[[0.05,0.16],[0.29,0.16],[0.53,0.16],[0.77,0.2]]},cue:{at:[[0.05,0.24],[0.37,0.24],[0.69,0.24],[1.01,0.24],[1.33,0.17]]},cushion:{at:[[0.05,0.24],[0.37,0.24],[0.69,0.24],[1.01,0.24],[1.33,0.24],[1.65,0.24]]},pocket:{at:[[0.05,0.62],[0.75,0.55],[1.38,0.6],[2.06,0.6],[2.74,0.6]]},jaw:{at:[[0.05,0.13],[0.26,0.13],[0.47,0.13],[0.68,0.13]]},settle:{at:[[0.05,0.26],[0.39,0.26],[0.73,0.26],[1.07,0.26]]},chalk:{at:[[0.05,0.89],[1.02,0.75],[1.85,0.8]]},coin:{at:[[0.05,0.85],[0.98,0.62],[1.68,0.85],[2.61,0.7]]},notes:{at:[[0.05,0.6],[0.73,0.6],[1.41,0.7],[2.19,0.75]]},chips:{at:[[0.05,0.9],[1.03,0.65],[1.76,1.05]]},stamp:{at:[[0.05,0.7]]},page:{at:[[0.05,0.62],[0.75,0.65],[1.48,0.85]]},rack:{at:[[0.05,4.6]]},glass:{at:[[0.05,0.9],[1.03,0.9]]},bell:{at:[[0.05,2.8]]},set:{at:[[0.05,0.2]]},ui:{at:[[0.05,0.1],[0.23,0.22],[0.53,0.2]]},heart:{at:[[0.05,0.62]]},ooh:{at:[[0.05,1.68],[1.81,1.65],[3.54,1.9]]},groan:{at:[[0.05,1.92],[2.05,1.83],[3.96,2.05]]},clap:{at:[[0.05,4.6],[4.73,5.0]]},far_breakwater:{at:[[0.05,7.4],[7.53,4.7],[12.31,9.6]]},far_pew:{at:[[0.05,1.2786],[1.4086,1.9],[3.3886,0.9],[4.3686,0.78],[5.2286,4.03],[9.3386,4.25]]},far_lowwater:{at:[[0.05,2.2],[2.33,2.2],[4.61,2.2],[6.89,2.0],[8.97,2.0],[11.05,1.8],[12.93,1.3]]},far_truck40:{at:[[0.05,17.0],[17.13,1.2]]},far_turquoise:{at:[[0.05,8.0]]},far_velvet:{at:[[0.05,3.7],[3.83,6.0]]},bed_breakwater:{a:0.12,len:14.0},bed_pew:{a:0.12,len:14.0},bed_lowwater:{a:0.12,len:14.0},bed_truck40:{a:0.12,len:14.0},bed_turquoise:{a:0.12,len:14.0},bed_velvet:{a:0.12,len:14.0},murmur:{a:0.12,len:11.0},roll:{a:0.12,len:5.0}},
 STING={win:[0.05,5.6],lose:[5.73,6.58],clue:[12.39,6.23],deed:[18.7,7.32]};/*END*/
export const HALL_IDS=['breakwater','pew','lowwater','truck40','turquoise','velvet'];
// credit lines the licences ask us to show, then thanks for the CC0 recordings
export const SOUND_CREDITS=[
 '"Hard Boiled", "I Knew a Guy", "Nile\'s Blues", "Laid Back Guitars", "Deadly Roulette", "Bass Walker", "Night on the Docks - Sax" and "Smooth Lovin" Kevin MacLeod (incompetech.com)',
 'Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/ (edited: shortened and looped)',
 '"Cryin In My Beer" and "Solo Acoustic Blues" by Jason Shaw (audionautix.com), licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/ (edited: shortened and looped)',
 'Pool table, room and crowd recordings: Freesound contributors, public domain (CC0 1.0). Thank you to AmberdeMeillon, ChloePieterse, Cymeon, craigsmith, harrisonlace, Caitlin_100, csaszi, aifoon, kyles, felix.blume, TRP and many more.'
];
// each room: echo length s, how dark it is, how much of it, bed level, crowd level, far sounds [variations, level, seconds between]
const ROOM={
 breakwater:{t:.85,damp:3000,wet:.17,bed:.12,crowd:.06,far:[[[0,1],.10,[38,80]],[[2],.16,[45,100]]]},
 pew:{t:1.7,damp:3600,wet:.27,bed:.075,crowd:.055,far:[[[0,1,2,3],.07,[9,26]],[[4,5],.10,[24,50],1]]},
 lowwater:{t:.62,damp:1700,wet:.24,bed:.10,crowd:.07,far:[[[0,1,2],.13,[4,11]],[[3,4],.09,[9,24]],[[5,6],.12,[16,38]]]},
 truck40:{t:.42,damp:2600,wet:.13,bed:.12,crowd:.045,far:[[[0],.22,[26,60]],[[1],.10,[30,70]]]},
 turquoise:{t:.55,damp:3000,wet:.15,bed:.11,crowd:.04,far:[[[0],.05,[45,110]]]},
 velvet:{t:.36,damp:1900,wet:.13,bed:.11,crowd:.09,far:[[[0],.05,[14,34]],[[1],.09,[20,46]]]}
};
// what plays when a hall's own track has gone round and the band takes a breath
const SECOND={breakwater:'story',pew:'truck40',lowwater:'breakwater',truck40:'pew',turquoise:'story',velvet:'tense'};
const SCENES={title:{m:'title',room:'breakwater',bed:.8},story:{m:'story',bed:.7},map:{m:'truck40',bed:0},road:{m:'truck40',room:'truck40',bed:.75},match:{m:'hall',bed:1},tense:{m:'tense',bed:.8},ending:{m:'ending',bed:0},off:{m:null,bed:0}};
const ALIAS={menu:'title',scene:'story',cut:'story',cutscene:'story',play:'match',game:'match',hall:'match',final:'tense',end:'ending',credits:'ending',none:'off'};
const NAMES={move:['ui',.45,0],hover:['ui',.3,0],ok:['ui',.8,1],select:['ui',.8,1],start:['ui',1,1],back:['ui',.7,2],error:['cushion',.35],deny:['cushion',.35],place:['set',.5],ballset:['set',.5],flip:['page',.7],paper:['page',.7],deed:['stamp',1],money:['notes',.8],drink:['glass',.7]};
const SHARP=new Set(['ball','ballsoft','break','cue','cuesoft','cushion','pocket','jaw','settle','stamp','bell','ui','heart','coin','chips','set']);
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,num=(x,d=0)=>Number.isFinite(x)?x:d,rnd=(a,b)=>a+Math.random()*(b-a),none={duration:0,stop(){}};

export function createAudio(options={}){
 const W=typeof window==='undefined'?globalThis:window,AC=W.AudioContext||W.webkitAudioContext,OC=W.OfflineAudioContext||W.webkitOfflineAudioContext;
 const base=options.base??'assets/',opt={music:.8,sfx:.9,voices:1},LIVE=!options.offline;
 let ctx=options.context||null,N=null,dead=!AC&&!ctx,unlocked=false,hidden=false,held=false,ready=false,closed=false;
 let room=null,sceneName=null,want=null,cur=null,job=0,passes=0,rest=0,bedLevel=1,cam=null,last=null,talk=null,talkJob=0,tension=0,beatAt=0,armed=false,burst=0,stingEnd=0,oneEnd=0,G0=null;
 const bufs={},loading={},voices=new Map(),live=new Set(),loops={},bag={},farAt=[],balls=[],rails=[],trace=[];
 // ---------- files ----------
 const get=u=>options.load?options.load(u):fetch(u).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()});
 function decode(d,ch){ // 32 kHz keeps a long track near 20 MB; older Safari only has the callback form
  const run=c=>new Promise((ok,no)=>{const p=c.decodeAudioData(d.slice(0),ok,no);p?.then?.(ok,no)});let small=null;try{small=new OC(ch,1,32000)}catch(_){}
  return small?run(small).catch(()=>ctx?run(ctx):null):ctx?run(ctx):Promise.reject()
 }
 function slip(n,b){ // how far the codec moved the first hit
  if(!SHARP.has(n))return 0;const x=b.getChannelData(0),r=b.sampleRate,e=Math.min(x.length,.2*r|0);let p=0;for(let i=0;i<e;i++)p=Math.max(p,Math.abs(x[i]));let i=0;while(i<e&&Math.abs(x[i])<p*.12)i++;
  return clamp(i/r-SFX[n].at[0][0]-.0015,-.03,.09)
 }
 function load(n){
  if(bufs[n])return Promise.resolve(bufs[n]);if(dead||!(SFX[n]||n==='stings'))return Promise.resolve(null);
  return loading[n]||(loading[n]=get(base+(n==='stings'?'music/':'sfx/')+n+'.m4a').then(d=>decode(d,n==='stings'||n.startsWith('bed_')?2:1)).then(b=>{delete loading[n];if(!b)return null;return bufs[n]={b,off:SFX[n]?.at?slip(n,b):0}}).catch(()=>{delete loading[n];return null}))
 }
 const CORE=Object.keys(SFX).filter(n=>!/^(bed|far)_/.test(n)).concat('stings');
 const bank=dead?Promise.resolve(false):Promise.all(CORE.map(load)).then(()=>{ready=true;return true});
 const bytes={},track=n=>bytes[n]||(bytes[n]=get(base+'music/'+n+'.m4a').catch(()=>{delete bytes[n];return null}));

 // ---------- graph ----------
 const now=()=>ctx.currentTime;
 function to(p,v,tau=.06){if(!Number.isFinite(v)||(p._v===v&&p._t===tau))return;if(p._v!==undefined&&v!==0&&p._t===tau&&Math.abs(p._v-v)<Math.abs(p._v)*.01)return;p._v=v;p._t=tau;p.setTargetAtTime(v,now(),tau)}
 const gain=(v,out)=>{const g=ctx.createGain();g.gain.value=v;g.gain._v=v;out&&g.connect(out);return g};
 const filt=(type,f,q,out)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;out&&b.connect(out);return b};
 function panner(v,out){if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=v;p.connect(out);return p}return gain(1,out)}
 function build(){
  if(N)return;const n=N={};
  // everything -> glue limiter -> soft ceiling. A break leans on it, ordinary shots stay clear of it
  const curve=new Float32Array(4097);for(let i=0;i<4097;i++){const x=(i/2048-1)*3,a=Math.abs(x);curve[i]=Math.sign(x)*(a<.76?a:.76+.2*(1-Math.exp(-(a-.76)/.2)))}
  n.shape=ctx.createWaveShaper();n.shape.curve=curve;n.meter=ctx.createAnalyser();n.meter.fftSize=2048;n.shape.connect(n.meter);n.meter.connect(ctx.destination);n.pre=gain(1/3,n.shape);n.out=gain(.9,n.pre);
  n.lim=ctx.createDynamicsCompressor();n.lim.threshold.value=-9;n.lim.knee.value=8;n.lim.ratio.value=8;n.lim.attack.value=.003;n.lim.release.value=.16;n.lim.connect(n.out);
  n.sfx=gain(opt.sfx,n.lim);n.table=gain(1.2,n.sfx);n.air=gain(1,n.sfx);n.folk=gain(1,n.sfx);n.ui=gain(opt.sfx,n.lim);
  n.wet=gain(.15,n.sfx);n.send=gain(1);n.table.connect(n.send);n.folk.connect(n.send);n.far=gain(1,n.air);n.farSend=gain(.7,n.send);n.far.connect(n.farSend);
  n.mus=gain(opt.music*.62,n.lim);n.duck=gain(1,n.mus);n.level=gain(.8,n.duck);n.lp=filt('lowpass',12000,.5,n.level);n.in=gain(1,n.lp);n.stg=gain(opt.music*.72,n.lim);
  n.vox=gain(opt.voices*.9,n.lim);n.voxIn=gain(1,n.vox);n.voxSend=gain(.35,n.send);n.voxIn.connect(n.voxSend)
 }
 function echo(r){ // a small room from filtered noise and a few early walls
  if(!ctx.createConvolver)return;const sr=ctx.sampleRate,L=Math.max(64,r.t*sr|0),b=ctx.createBuffer(2,L,sr);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let a=0,h=0,e=0;const k0=1-Math.exp(-6.283*r.damp*1.8/sr),k1=1-Math.exp(-6.283*r.damp*.45/sr),hk=1-Math.exp(-6.283*140/sr);
   for(let i=0;i<L;i++){const u=i/L,k=k0+(k1-k0)*u;a+=k*(Math.random()*2-1-a);h+=hk*(a-h);d[i]=(a-h)*Math.exp(-6.9*u)*Math.min(1,i/(.007*sr))}
   for(const [t,g] of [[.007,.5],[.0113,-.42],[.0171,.36],[.0237,-.3],[.0331,.24]]){const i=(t*(1+r.t*.5)+c*.0013)*sr|0;if(i<L)d[i]+=g*.5}
   for(let i=0;i<L;i++)e+=d[i]*d[i];const g=1/Math.sqrt(e+1e-9);for(let i=0;i<L;i++)d[i]*=g}
  const v=ctx.createConvolver();v.normalize=false;v.buffer=b;const g=gain(0,N.wet);v.connect(g);N.send.connect(v);to(g.gain,1,.15);const o=N.verb;N.verb={v,g};if(o){to(o.g.gain,0,.15);const off=()=>{try{N.send.disconnect(o.v);o.v.disconnect();o.g.disconnect()}catch(_){}};LIVE?setTimeout(off,1500):0}
 }
 function pick(n){const k=SFX[n].at.length,b=bag[n]||(bag[n]=[]);if(!b.length){for(let i=0;i<k;i++)b.push(i);for(let i=k-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}if(k>1&&b[k-1]===b.last)b.unshift(b.pop())}return b.last=b.pop()}
 // one variation of a family. o: gain, rate, lp, pan, when, i, bus
 function shot(n,o={}){
  if(!N||!unlocked||hidden||held)return null;const e=bufs[n],v=num(o.gain,1);if(!e||!SFX[n]?.at||v<.002||live.size>=30)return null;
  try{
   const [at,len]=SFX[n].at[o.i??pick(n)]||SFX[n].at[0],s=ctx.createBufferSource(),g=gain(Math.min(v,1.6)),q=panner(clamp(num(o.pan),-1,1),o.bus||N.table),r=clamp(num(o.rate,1),.3,3),t=Math.max(now(),num(o.when));let head=g;
   if(o.lp&&o.lp<15000)head=filt('lowpass',clamp(o.lp,120,15000),.4,g);s.buffer=e.b;s.playbackRate.value=r;s.connect(head);g.connect(q);s.start(t,Math.max(0,at+e.off),len+.03);
   const h={s,g,end:t+len/r};live.add(h);s.onended=()=>{live.delete(h);try{q.disconnect();g.disconnect();if(head!==g)head.disconnect()}catch(_){}};if(options.trace)trace.push([+t.toFixed(3),n,+v.toFixed(3)]);return h
  }catch(_){return null}
 }
 function loop(n,out){const e=bufs[n],m=SFX[n];if(!e||!m?.len)return null;const s=ctx.createBufferSource();s.buffer=e.b;s.loop=true;s.loopStart=m.a;s.loopEnd=Math.min(e.b.duration,m.a+m.len);s.connect(out);s.start(now(),m.a+Math.random()*m.len*.95);return s}
 function drone(n,v,lp,tau=.8,pan){ // keep a loop at a level, drop it when silent
  let a=loops[n];if(!a){if(v<.001||!bufs[n])return;const p=panner(0,n==='roll'?N.table:n==='murmur'?N.folk:N.air),g=gain(0,p),f=filt('lowpass',lp||16000,.4,g);a=loops[n]={g,f,p,s:loop(n,f)};if(!a.s){delete loops[n];return}}
  to(a.g.gain,v,tau);if(lp)to(a.f.frequency,lp,.1);if(pan!==undefined&&a.p.pan)to(a.p.pan,pan,.12);
  if(v<.001){a.off=a.off||now()+tau*6;if(now()>a.off){try{a.s.stop()}catch(_){}a.p.disconnect();delete loops[n]}}else a.off=0
 }

 // ---------- where on the table ----------
 // ears follow the camera when there is one (setCamera, or the third argument y); otherwise left is the head of the table
 function where(x,y){
  if(x&&typeof x==='object'){y=x.y;x=x.x}x=num(x);
  if(!Number.isFinite(y)&&last?.balls){const b=last.balls.find(b=>b&&Math.abs(b.x-x)<.004);if(b)y=b.y}
  const m=cam?.matrixWorld?.elements;if(m&&Number.isFinite(y)){const dx=x-m[12],dy=-m[13],dz=y-m[14],d=Math.hypot(dx,dy,dz)||1;return clamp((dx*m[0]+dy*m[1]+dz*m[2])/d*1.25,-.85,.85)}
  return clamp(x/1.15*.5,-.55,.55)
 }

 // ---------- the table ----------
 function cueStrike(power,off=0){
  if(!N)return;const p=clamp(num(power,.5)),o=clamp(Math.abs(num(off))),pan=last?.balls?.[0]?where(last.balls[0].x,last.balls[0].y)*.6:0;
  const hard=clamp((p-.18)/.35);if(hard<1)shot('cuesoft',{gain:(.10+.42*p)*(1-hard*.7),lp:2400+9000*p,rate:rnd(.96,1.04)-o*.07,pan});
  if(hard>0)shot('cue',{gain:(.12+.5*Math.pow(p,.9))*hard,lp:3000+13000*p,rate:rnd(.96,1.03)+.05*p-o*.06,pan});
  if(o>.55)shot('ballsoft',{gain:.10*(o-.4)*(.4+p),rate:rnd(.55,.65),lp:3200,pan}) // the thin edge of a tip near the rim
 }
 function ballHit(v,x,y){
  if(!N)return;v=num(v);if(v<.025)return;const t=now(),n=clamp(v/6.5),pan=where(x,y);
  if(armed&&v>1.5){armed=false;burst=t+.45;const k=clamp((v-1)/6);shot('break',{gain:.34+.72*Math.pow(k,.75),lp:k>.75?0:3500+13000*k,rate:rnd(.97,1.03),pan:pan*.4});to(N.duck.gain,.4,.02);oneEnd=Math.max(oneEnd,t+1.1);balls.push([t,1]);return}
  let near=0,act=0,top=0;for(let i=balls.length-1;i>=0;i--){const a=t-balls[i][0];if(a>.09||a<-.1)balls.splice(i,1);else{act++;if(a<.03){near++;top=Math.max(top,balls[i][1])}}}
  const inBreak=t<burst;if(act>=(inBreak?4:6)||near>=3||(near&&n<top*.35))return;
  const g=(.035+.60*Math.pow(n,.74))/(1+.5*near)*(inBreak?.5:1),lp=2300+15500*Math.pow(n,.6);
  shot(n<.07?'ballsoft':'ball',{gain:g*(n<.07?1.15:1),lp,rate:rnd(.955,1.045)+.04*n,pan,when:near?t+rnd(0,.005):0});balls.push([t,n])
 }
 function cushion(v,x,y){
  if(!N)return;v=num(v);if(v<.05)return;const t=now();for(let i=rails.length-1;i>=0;i--)if(t-rails[i]>.12)rails.splice(i,1);if(rails.length>=(t<burst?2:4))return;
  const n=clamp(v/4.5);shot('cushion',{gain:(.035+.52*Math.pow(n,.85))/(1+.4*rails.length),lp:380+2400*n,rate:rnd(.92,1.08)+.08*n,pan:where(x,y)});rails.push(t)
 }
 function pocket(v,type,x,y){
  if(!N)return;if(typeof type==='number'){y=x;x=type;type='corner'}v=num(v,1);const n=clamp(v/4),side=type==='side',pan=where(x,y);let t=now()+.004;
  if(n>.28){shot('jaw',{gain:.16+.34*n,lp:1800+3500*n,rate:rnd(.95,1.08),pan,when:t});if(n>.55&&Math.random()<.7)shot('jaw',{gain:.22*n,lp:2600,rate:rnd(1,1.12),pan,when:t+rnd(.03,.05)});t+=.035}
  shot('pocket',{gain:.26+.42*Math.pow(n,.8),lp:1500+4200*n,rate:rnd(.94,1.05)*(side?.95:1),pan,when:t});
  const full=(last?.balls||[]).filter(b=>b&&b.pocketed&&num(b.sink,1)>=1&&Math.abs(num(b.x)-num(x&&x.x||x))<.2).length;
  if(full&&Math.random()<.75)shot('ballsoft',{gain:.05+.07*n,lp:2200,rate:rnd(.7,.82),pan,when:t+rnd(.09,.14)});
  shot('settle',{gain:.07+.12*n,lp:1100+900*n,rate:rnd(.88,1.02),pan,when:t+rnd(.24,.34)});if(n>.4)shot('settle',{gain:.05+.05*n,lp:900,rate:rnd(.84,.95),pan,when:t+rnd(.46,.6)})
 }
 const chalk=()=>{shot('chalk',{gain:.34,rate:rnd(.96,1.05),pan:rnd(-.15,.15)})};
 function coin(a=1){if(!N)return;a=Math.abs(num(a,1));const t=now();if(a<100)shot('coin',{gain:.34,rate:rnd(.95,1.05),bus:N.ui});
  else{const k=a>=1000?3:a>=400?2:1;for(let i=0;i<k;i++)shot('notes',{gain:.42,rate:rnd(.95,1.1),when:t+i*.34,bus:N.ui});shot(a>=1000?'chips':'coin',{gain:a>=1000?.34:.2,when:t+k*.34+.08,bus:N.ui})}}
 function crowd(k){
  if(!N)return;if(k==='murmur'){murmurUp=now()+5;return}const e={ooh:['ooh',.30],clap:['clap',.34],groan:['groan',.26],cheer:['clap',.42]}[k];if(!e)return;
  const c=room?clamp(ROOM[room].crowd/.07,.6,1.2):1;shot(e[0],{gain:e[1]*c,rate:rnd(.94,1.04),pan:rnd(-.35,.35),bus:N.folk})}
 let murmurUp=0;
 function play(n,v=1){if(!N||!n)return null;const a=NAMES[n]||(SFX[n]?.at?[n,.6]:null);if(!a||!bufs[a[0]])return null;return shot(a[0],{gain:a[1]*num(v,1),i:a[2],rate:a[0]==='ui'?rnd(.97,1.03):1,bus:N.ui})}
 function sting(n){
  const e=bufs.stings,m=STING[n];if(!N||!m||!e||!unlocked)return 0;try{if(stingNow){const o=stingNow;o.g.gain.setTargetAtTime(0,now(),.08);o.s.stop(now()+.5)}
   const s=ctx.createBufferSource(),g=gain(1,N.stg);s.buffer=e.b;s.connect(g);s.start(now(),m[0],m[1]);stingNow={s,g};stingEnd=now()+m[1]-1.2;to(N.duck.gain,.06,.12);s.onended=()=>{g.disconnect();if(stingNow?.s===s)stingNow=null}}catch(_){}return m[1]}
 let stingNow=null;

 // ---------- voices ----------
 const isBuf=b=>b&&b.getChannelData;
 function clip(u){let p=voices.get(u);if(!p){p=get(u).then(d=>decode(d,1)).catch(()=>{voices.delete(u);return null});voices.set(u,p);p.then(b=>{if(b)p.size=b.length*b.numberOfChannels*4;let sum=0;for(const [k,q] of [...voices].reverse()){sum+=q.size||0;if(sum>9e6&&k!==u)voices.delete(k)}})}else{voices.delete(u);voices.set(u,p)}return p}
 function even(b){ // bring every actor to the same speaking level, whatever the file was
  if(b._even)return b._even;const x=b.getChannelData(0),w=b.sampleRate*.05|0,e=[];for(let i=0;i+w<=x.length;i+=w){let s=0;for(let k=0;k<w;k+=3)s+=x[i+k]*x[i+k];e.push(Math.sqrt(s*3/w))}e.sort((a,b)=>b-a);const r=e[e.length*.2|0]||.13;return b._even=clamp(.14/r,.35,2.6)}
 function preload(urls){for(const u of [].concat(urls||[])){if(MUSIC[u])track(u);else if(SFX['bed_'+u]){load('bed_'+u);load('far_'+u);track(u)}else if(u&&!dead)clip(u)}}
 function hush(){if(!talk)return;const o=talk;talk=null;o.done?.();try{o.g.gain.setTargetAtTime(0,now(),.03);o.s.stop(now()+.2)}catch(_){}}
 async function voice(u){
  const id=++talkJob;hush();if(dead||!u)return {...none,done:Promise.resolve()};const b=await clip(u);if(id!==talkJob||!isBuf(b)||!N||!unlocked||hidden||held)return {...none,done:Promise.resolve()};
  try{const s=ctx.createBufferSource(),g=gain(even(b),N.voxIn);let fin;const done=new Promise(r=>fin=r);s.buffer=b;s.connect(g);s.start(now()+.02);const me=talk={s,g,done:fin};s.onended=()=>{if(talk===me)talk=null;fin();try{g.disconnect()}catch(_){}};mix();return {duration:b.duration,done,stop(){if(talk===me)hush()}}}catch(_){return {...none,done:Promise.resolve()}}
 }

 // ---------- music ----------
 function stopTrack(t,f){if(!t)return;const p=t.g.gain;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now());else p.cancelScheduledValues(now());p.setTargetAtTime(0,now(),Math.max(.01,f/4));try{t.s.stop(now()+f+.05)}catch(_){}t.s.onended=()=>{try{t.s.disconnect();t.g.disconnect();t.s.buffer=null}catch(_){}}}
 async function start(name,fade=1.2){
  const id=++job,old=cur;cur=null;rest=0;if(old)stopTrack(old,Math.min(fade,1.1));if(!name)return;track(name);if(!unlocked||!ctx)return;
  const [d]=await Promise.all([track(name),old&&LIVE?new Promise(r=>setTimeout(r,1000)):0]);if(id!==job||!d)return;const b=await decode(d,2).catch(()=>null);if(id!==job||!b)return; // one long track in memory at a time
  const m=MUSIC[name],s=ctx.createBufferSource(),g=ctx.createGain(),t=now()+.03;s.buffer=b;s.loop=true;s.loopStart=m.a;s.loopEnd=Math.min(b.duration,m.a+m.len);g.gain.setValueAtTime(0,now());g.gain.linearRampToValueAtTime(1,t+(m.from===0?.05:Math.min(fade,1.6)));
  s.connect(g);g.connect(N.in);s.start(t,m.from??m.a);cur={name,s,g,t0:t+(m.from===0?m.a:0),len:m.len}
 }
 const own=()=>sceneName==='match'||sceneName===null; // a hall is playing its own set
 function music(name){name=name?ALIAS[name]&&!MUSIC[name]?ALIAS[name]:name:null;if(name==='match')name=room;if(name&&!MUSIC[name])return;if(want===name&&(cur||rest||!unlocked))return;want=name;passes=0;start(name)}
 function set2(){ // the hall set: three times round, a quiet spell with only the room, then the other tune
  if(!own()||want!==room||!SECOND[room])return;const t=now();
  if(cur&&!rest){const max=cur.name===room?3:2;if(t>cur.t0+cur.len*max-3.2){stopTrack(cur,5);cur=null;job++;rest=t+rnd(16,28);passes++}}
  else if(rest&&t>rest&&tension<.3)start(passes%2?SECOND[room]:room,2.5)
 }
 const songOver=()=>rest>0;

 // ---------- rooms and scenes ----------
 function hall(id){
  if(typeof id==='number')id=HALL_IDS[id];if(!ROOM[id])return;const old=room;room=id;load('bed_'+id);load('far_'+id);
  for(const n of Object.keys(bufs))if(/^(bed|far)_/.test(n)&&!n.endsWith('_'+id)&&n!=='bed_'+old)delete bufs[n];farAt.length=0;
  if(N&&old!==id||N&&!N.verb){echo(ROOM[id]);to(N.wet.gain,ROOM[id].wet,.2)}
  if(own())music(id);else track(id)
 }
 function scene(n){n=ALIAS[n]||n;if(typeof n==='number'||ROOM[n]){sceneName='match';return hall(n)}const s=SCENES[n];if(!s)return;sceneName=n;bedLevel=s.bed;if(s.room&&room!==s.room)hall(s.room);music(s.m==='hall'?room:s.m)}

 // ---------- every frame ----------
 function moneyBall(G){
  const b=G.balls,s=G.state;if(!b||!s||s.over)return false;const on=i=>!!b[i]&&b[i].onTable!==false&&!b[i].pocketed;
  if(s.nine){if(!on(9))return false;for(let i=1;i<9;i++)if(on(i))return false;return true}
  if(s.open||!on(8))return false;const g=s.groups?.[num(G.activePlayer)];if(!g)return false;const a=g==='solids'?1:9;for(let i=a;i<a+7;i++)if(on(i))return false;return true
 }
 function racked(G){let n=0,x=0,y=0,k=0;const top=G.state?.nine?9:15,b=G.balls||[];for(let i=1;i<=top;i++)if(b[i]&&b[i].onTable!==false&&!b[i].pocketed){k++;x+=b[i].x;y+=b[i].y}if(k<top)return false;x/=k;y/=k;for(let i=1;i<=top;i++)if(Math.hypot(b[i].x-x,b[i].y-y)<.2)n++;return n>=top}
 function mix(){ // all level changes for music and talk in one place
  if(!N)return;const t=now(),G=last,m=G?.mode,on=own()||sceneName==='tense';let v=1,lp=14000,tau=.7;
  if(on&&m){if(m==='aim'||m==='place'){v=.5-.14*num(G.aim?.stroke);lp=5200}else if(m==='cpu'||m==='cpu-shoot'){v=.6;lp=7500}else if(m==='rolling'){v=.55;lp=9000;tau=.35}else if(m==='paused'){v=.34;lp=900;tau=.2}else if(m==='replay')v=.75;else v=.92;
   if(tension>.02){v*=1-.8*tension;lp=Math.min(lp,14000*Math.pow(.05,tension));tau=.5}}
  else if(m==='paused'){v=.4;lp=1100}
  to(N.level.gain,v,tau);to(N.lp.frequency,lp,tau);if(t>oneEnd&&t>stingEnd)to(N.duck.gain,talk?.3:1,talk?.12:.6);to(N.air.gain,talk?.6:1,.4)
 }
 function heart(G,dt){
  const on=own()||sceneName==='tense',m=G?.mode,play=m==='aim'||m==='place'||m==='cpu'||m==='cpu-shoot'||m==='rolling',goal=on&&play&&moneyBall(G)?1:0;if(m!=='paused')tension+=clamp(goal-tension,-1.8*dt,.7*dt);
  if(tension<.12||m==='paused'){beatAt=0;return}const t=now(),st=clamp(num(G.aim?.stroke)),bpm=54+22*st+(m==='rolling'?14:0);if(!beatAt||beatAt<t-.3)beatAt=t+.1;
  while(beatAt<t+.09){shot('heart',{gain:(.26+.22*st)*tension,when:beatAt,rate:rnd(.98,1.02),bus:N.sfx});beatAt+=60/bpm}
 }
 function rolling(G){
  let sum=0,x=0,top=0;if(G&&(G.mode==='rolling'||G.mode==='replay'))for(const b of G.balls||[]){if(!b||b.pocketed||b.onTable===false)continue;const v=Math.hypot(num(b.vx),num(b.vy));if(v<.02)continue;const w=Math.sqrt(v);sum+=w;x+=where(b.x,b.y)*w;top=Math.max(top,v)}
  drone('roll',sum?Math.min(.62,.20*Math.sqrt(sum)):0,320+520*Math.min(top,3),.09,sum?x/sum:0)
 }
 function air(G){
  if(!room)return;const r=ROOM[room],b=bedLevel,t=now(),q=G?.mode==='aim'||G?.mode==='place';drone('bed_'+room,r.bed*b,0,.9);for(const n in loops)if(n.startsWith('bed_')&&n!=='bed_'+room)drone(n,0,0,.6);
  const c=own()&&G&&G.mode!=='title'?r.crowd*(1-tension)*(q?.55:1)*(murmurUp>t?1.9:1):0;drone('murmur',c,2400,1.2);
  if(b<.3||talk||tension>.5||G?.mode==='paused')return;
  r.far.forEach((f,i)=>{if(!farAt[i]){farAt[i]=t+rnd(f[2][0]*.3,f[2][1]*.6);return}if(t<farAt[i])return;farAt[i]=t+rnd(...f[2]);if(f[3]&&cur)return; // the lone steel guitar waits until the band is quiet
   shot('far_'+room,{i:f[0][Math.random()*f[0].length|0],gain:f[1]*rnd(.75,1.15)*b,rate:rnd(.96,1.04),pan:rnd(-.8,.8),bus:N.far})})
 }
 function update(G,dt=1/60){
  if(dead||!ctx||!N||!unlocked||held||closed)return;last=G=G||null;
  try{if(G&&G.mode!=='paused')armed=now()>burst+1&&racked(G);heart(G,clamp(num(dt,.016),0,.1));rolling(G);air(G);mix();set2()}catch(e){if(options.debug)throw e}
 }

 // ---------- life cycle ----------
 function unlock(){
  if(dead)return Promise.resolve(false);
  try{
   if(!ctx)ctx=new AC({latencyHint:'interactive'});build();held=false;
   try{if(W.navigator?.audioSession)W.navigator.audioSession.type='playback'}catch(_){} // heard with the iPhone silent switch on
   if(LIVE&&ctx.state!=='running')ctx.resume?.()?.catch?.(()=>{});
   if(!unlocked){unlocked=true;const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,ctx.sampleRate);s.connect(ctx.destination);s.start(0);const r=room?ROOM[room]:ROOM.breakwater;echo(r);to(N.wet.gain,r.wet,.01);if(want)start(want,.8)}
   return bank
  }catch(_){dead=true;return Promise.resolve(false)}
 }
 const wake=()=>{if(ctx&&unlocked&&!hidden&&!held&&ctx.state!=='running')ctx.resume?.()?.catch?.(()=>{})};
 if(LIVE&&W.document){
  for(const e of ['pointerup','touchend','keydown'])W.addEventListener(e,()=>{if(closed)return;unlocked?wake():unlock()},{passive:true,capture:true});
  const vis=()=>{hidden=W.document.hidden;if(!ctx||!unlocked)return;if(hidden)ctx.suspend?.()?.catch?.(()=>{});else wake()};
  W.document.addEventListener('visibilitychange',vis);W.addEventListener('pagehide',()=>ctx?.suspend?.()?.catch?.(()=>{}));W.addEventListener('pageshow',vis);W.addEventListener('focus',wake)
 }
 function set(o={}){for(const k of ['music','sfx','voices'])if(Number.isFinite(o[k]))opt[k]=clamp(o[k]);if(N){to(N.sfx.gain,opt.sfx,.04);to(N.ui.gain,opt.sfx,.04);to(N.mus.gain,opt.music*.62,.04);to(N.stg.gain,opt.music*.72,.04);to(N.vox.gain,opt.voices*.9,.04)}}
 set(options);
 return {
  unlock,ready:()=>bank,update,hall,scene,music,play,cueStrike,ballHit,cushion,pocket,chalk,coin,crowd,sting,voice,preload,set,
  setCamera(c){cam=c||null},stopVoice(){talkJob++;hush()},
  suspend(){held=true;if(ctx&&LIVE)ctx.suspend?.()?.catch?.(()=>{})},resume(){held=false;wake()},
  dispose(){closed=true;hush();try{ctx?.close?.()}catch(_){}},
  // for tests
  inspect:()=>({state:ctx?.state,track:cur?.name||null,want,room,scene:sceneName,rest:songOver(),tension:+tension.toFixed(2),live:live.size,armed,level:N?.level.gain._v,lp:N?.lp.frequency._v,duck:N?.duck.gain._v,roll:loops.roll?.g.gain._v||0,loops:Object.keys(loops),bufs:Object.keys(bufs).length,
   MB:+((Object.values(bufs).reduce((a,e)=>a+e.b.length*e.b.numberOfChannels*4,0)+(cur?.s.buffer?cur.s.buffer.length*8:0)+[...voices.values()].reduce((a,p)=>a+(p.size||0),0))/1e6).toFixed(1)}),
  trace,get graph(){return N},get context(){return ctx}
 };
}
