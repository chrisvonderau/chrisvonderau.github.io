// Race graphics, drawn on their own 2D canvas over the mountain.
import {cast} from './script.js';
import {live} from './input.js';

const TAU=Math.PI*2,{min,max,abs,sin,cos,round,floor,PI}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ramp=(a,b,v)=>clamp((v-a)/(b-a)),ease=v=>1-Math.pow(1-clamp(v),3);
const FACE='"Barlow Condensed","Arial Narrow",Impact,sans-serif',TEXT='Barlow,"Helvetica Neue",Arial,sans-serif';
const NAVY='rgba(8,20,37,.80)',NAVY2='rgba(8,20,37,.58)',INK='#0a182b',SNOW='#f6f9fc',ICE='#a9c1d9',WARM='#ff7a45',RED='#ff3a2c',GOLD='#ffd166';
const FINISH=1100;
const grabNames={mute:'Mute',safety:'Indy',tail:'Tail',japan:'Japan',shifty:'Shifty',spread:'Method',daffy:'Nose'};
const grades={stomped:['STOMPED',WARM,INK],heavy:['HEAVY',SNOW,INK],'back-seat':['BACK SEAT','#e9c46a',INK],crash:['WIPEOUT',RED,'#fff']};

export const ordinal=n=>{const t=n%100;return t>10&&t<14?'TH':['TH','ST','ND','RD'][n%10]||'TH'};
export const clockText=(t,digits=2)=>{if(t==null||!isFinite(t))return '-:--.--';const m=floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+(floor(s*10**digits)/10**digits).toFixed(digits)};
export const comma=n=>round(n||0).toString().replace(/\B(?=(\d{3})+$)/g,',');

// ---- seven-segment lamps, shared with the menus: the clock that never stopped
const lamps={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg','-':'g'};
function segment(x,k,px,py,w,h,t){
 const g=t*.14,a=w,b=h/2;x.beginPath();
 const bar=(X,Y,L)=>{const q=t/2;x.moveTo(X+g,Y);x.lineTo(X+g+q,Y-q);x.lineTo(X+L-g-q,Y-q);x.lineTo(X+L-g,Y);x.lineTo(X+L-g-q,Y+q);x.lineTo(X+g+q,Y+q);x.closePath()};
 const post=(X,Y,L)=>{const q=t/2;x.moveTo(X,Y+g);x.lineTo(X+q,Y+g+q);x.lineTo(X+q,Y+L-g-q);x.lineTo(X,Y+L-g);x.lineTo(X-q,Y+L-g-q);x.lineTo(X-q,Y+g+q);x.closePath()};
 if(k==='a')bar(px,py,a);else if(k==='g')bar(px,py+b,a);else if(k==='d')bar(px,py+h,a);
 else if(k==='f')post(px,py,b);else if(k==='b')post(px+a,py,b);else if(k==='e')post(px,py+b,b);else post(px+a,py+b,b)
}
export function ledWidth(s,h){let w=0;for(const c of s)w+=c===' '?h*.3:/[:.]/.test(c)?h*.26:h*.72;return w-h*.18}
export function drawLED(x,s,px,py,h,on='#ff3524',ghost='rgba(255,70,45,.10)'){
 const w=h*.5,t=h*.135;x.save();x.translate(px,py);x.transform(1,0,-.09,1,h*.09,0);let X=0;
 for(const c of s){
  if(c===' '){X+=h*.3;continue}
  if(c===':'||c==='.'){x.fillStyle=on;const r=t*.62;for(const y of c===':'?[h*.3,h*.72]:[h*.98]){x.beginPath();x.arc(X+h*.04,y,r,0,TAU);x.fill()}X+=h*.26;continue}
  const lit=lamps[c]||'';
  for(const k of 'abcdefg'){segment(x,k,X,0,w,h,t);x.fillStyle=lit.includes(k)?on:ghost;x.fill()}
  X+=h*.72
 }
 x.restore()
}

export function createHUD(){
 const c=document.createElement('canvas'),x=c.getContext('2d');c.id='hud';c.setAttribute('aria-hidden','true');document.body.append(c);
 const probe=document.createElement('div');probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';document.body.append(probe);
 let W=0,H=0,D=1,safe={t:0,r:0,b:0,l:0},dirty=false,time=0,calm=false;
 const mem=[{},{}],tick={text:'',in:0};
 try{for(const f of ['900 italic 40px','800 italic 30px','700 italic 20px','600 14px','700 14px','600 italic 14px'])document.fonts.load(f+' "Barlow Condensed"');document.fonts.load('500 16px Barlow')}catch(_){}
 function fit(){
  const w=innerWidth,h=innerHeight,d=min(devicePixelRatio||1,2);if(w===W&&h===H&&d===D)return;
  W=w;H=h;D=d;c.width=round(w*d);c.height=round(h*d);
  const s=getComputedStyle(probe);safe={t:parseFloat(s.paddingTop)||0,r:parseFloat(s.paddingRight)||0,b:parseFloat(s.paddingBottom)||0,l:parseFloat(s.paddingLeft)||0}
 }
 const font=(size,weight=700,italic=true,face=FACE)=>{x.font=(italic?'italic ':'')+weight+' '+size+'px '+face};
 function text(s,px,py,size,ink=SNOW,align='left',weight=700,italic=true,edge=0){
  font(size,weight,italic);x.textAlign=align;x.textBaseline='alphabetic';
  if(edge){x.lineJoin='round';x.lineWidth=edge;x.strokeStyle='rgba(6,16,30,.82)';x.strokeText(s,px,py)}
  x.fillStyle=ink;x.fillText(s,px,py);return x.measureText(s).width
 }
 const wide=(s,size,weight=700,italic=true)=>{font(size,weight,italic);return x.measureText(s).width};
 function fitted(s,size,room,weight=900){const w=wide(s,size,weight);return w>room?size*room/w:size}
 // The house shape: a slab cut on the angle of the hill.
 function slab(px,py,w,h,fill=NAVY,cut=.22){const k=h*cut;x.beginPath();x.moveTo(px+k,py);x.lineTo(px+w+k,py);x.lineTo(px+w,py+h);x.lineTo(px,py+h);x.closePath();x.fillStyle=fill;x.fill()}
 function dial(px,py,r,a,b,w,ink){x.beginPath();x.arc(px,py,r,a,b);x.lineWidth=w;x.strokeStyle=ink;x.stroke()}
 function glyph(dev,px,py,s){
  // returns width; draws the boost button for whatever is in the player's hands
  if(dev==='pad'){x.beginPath();x.arc(px+s/2,py,s/2,0,TAU);x.fillStyle='#1b63d6';x.fill();x.lineWidth=max(1.2,s*.07);x.strokeStyle='#dbe9ff';x.stroke();text('X',px+s/2,py+s*.27,s*.74,'#fff','center',700,false);return s}
  if(dev==='touch')return 0;
  const label=dev==='keysR'?'R SHIFT':dev==='keysL'?'L SHIFT':'SHIFT',w=wide(label,s*.6,700,false)+s*.5;
  x.beginPath();x.roundRect(px,py-s*.46,w,s*.92,s*.18);x.fillStyle=SNOW;x.fill();text(label,px+w/2,py+s*.21,s*.6,INK,'center',700,false);return w
 }

 const capUnit=()=>clamp(min(W/1240,H/760),.74,1.2);
 function pane(race,r,i,box,split,dt,opt){
  const {w,h}=box,u=split?clamp(min(w/860,h/440),.5,1.2):clamp(min(w/1240,h/760),.62,1.3),fs=n=>max(n*u,10.5);
  const m=mem[i],s=r.s||{},edgeL=box.x<=1,edgeR=box.x+w>=W-1,edgeT=box.y<=1,edgeB=box.y+h>=H-1;
  const pad=18*u+4,L=pad+(edgeL?safe.l:0),R=w-pad-(edgeR?safe.r:0),T=pad*.85+(edgeT?safe.t:0),cols=split==='cols',rows=split==='rows';
  const B=h-pad*.85-(edgeB?safe.b*.7:0)-(cols?capUnit()*54:0);
  const thumbs=live.touchShown&&(!split||i===1),device=live.device[i]||'keys',cx=w/2;
  const short=h<260;

  // ---- avalanche: the pane floods from below as it closes in
  const av=race.avalanche;m.av=m.av||0;m.av+=((av?.on&&race.phase==='ride'&&r.done==null?1:0)-m.av)*min(1,dt*5);
  if(m.av>.02){
   const near=1-ramp(12,140,av.gap??200),beat=calm?.6:.5+.5*sin(time*(5+near*9)),rise=h*(.10+.30*near)*m.av;
   const g=x.createLinearGradient(0,h,0,h-rise);g.addColorStop(0,`rgba(232,36,24,${(.42+.3*near*beat)*m.av})`);g.addColorStop(1,'rgba(232,36,24,0)');x.fillStyle=g;x.fillRect(0,h-rise,w,rise)
  }

  // ---- place, clock, gap
  const big=(short?96:112)*u,tricks=race.kind==='tricks',free=race.kind==='free',bw=(short?238:262)*u,bh=(short?88:104)*u;
  slab(L,T,bw,bh,NAVY,.16);slab(L,T+bh,bw-.0,4*u,WARM,0);
  let tx;
  if(free){text('FREE RIDE',L+20*u,T+bh*.42,30*u,WARM,'left',800);text(clockText(race.t,1),L+18*u,T+bh*.86,44*u,SNOW,'left',800);tx=null}
  else{
   const p=r.place||1;if(m.place!==p){if(m.place)m.bump=1,m.up=p<m.place;m.place=p}m.bump=max(0,(m.bump||0)-dt*1.8);
   const k=1+(calm?0:.26*m.bump*m.bump),ink=m.bump>0&&m.up?WARM:SNOW;
   x.save();x.translate(L+18*u,T+bh*.87);x.scale(k,k);const pw=text(String(p),0,0,big,ink,'left',900);x.restore();
   text(ordinal(p),L+22*u+pw,T+bh*.45,34*u,ink,'left',800);text('/'+(race.riders?.length||6),L+22*u+pw,T+bh*.85,fs(27),ICE,'left',700);
   tx=L+22*u+pw+max(44*u,wide(ordinal(p),34*u,800)+8*u)
  }
  if(tx!=null){
   x.fillStyle='rgba(169,193,217,.35)';x.fillRect(tx+2*u,T+16*u,1.5,bh-32*u);tx+=14*u;
   text('TIME',tx,T+bh*.27,fs(15),ICE,'left',600,false);
   text(clockText(r.done??race.t,1),tx,T+bh*.60,fs(36),SNOW,'left',800);
   if(tricks)text('POINTS WIN',tx,T+bh*.86,fs(16),WARM,'left',700);
   else if(race.phase==='countdown'||race.phase==='grid')text('ALTA',tx,T+bh*.86,fs(18),ICE,'left',700);
   else if(r.place===1)text('LEADING',tx,T+bh*.86,fs(18),WARM,'left',700);
   else if(r.gapAhead!=null)text('+'+r.gapAhead.toFixed(1)+' TO '+(r.place-1)+ordinal(r.place-1),tx,T+bh*.86,fs(18),ICE,'left',700)
  }

  // ---- the hill, top to bottom, down the left side
  const ty=T+bh+(short?16:26)*u,tb=(short?h-pad:min(B,h*(thumbs?.86:.80))),X=L+9*u,span=tb-ty;
  if(span>46){
   x.lineCap='round';x.beginPath();x.moveTo(X,ty);x.lineTo(X,tb);x.lineWidth=7*u+2;x.strokeStyle=NAVY2;x.stroke();
   x.beginPath();x.moveTo(X,ty);x.lineTo(X,ty+span*clamp(r.progress||0));x.lineWidth=max(2,3*u);x.strokeStyle='rgba(246,249,252,.85)';x.stroke();
   const q=max(2.4,3.4*u);for(let a=0;a<2;a++)for(let b=0;b<4;b++){x.fillStyle=(a+b)%2?SNOW:INK;x.fillRect(X-q*2+b*q,tb+a*q,q,q)}
   if(av?.on&&m.av>.05){
    const back=(r.progress||0)-(av.gap||0)/FINISH,ay=ty+span*clamp(back);x.beginPath();x.moveTo(X,ty);x.lineTo(X,ay);x.lineWidth=7*u+2;x.strokeStyle=RED;x.stroke()
   }
   for(const o of [...(race.riders||[])].sort((a,b)=>(a===r)-(b===r))){
    const y=ty+span*clamp(o.progress||0),me=o===r,rad=(me?8.5:o.human||o.ally?6:4.8)*u+1.2;
    x.beginPath();x.arc(X,y,rad,0,TAU);x.fillStyle=cast[o.id]?.ink||SNOW;x.fill();x.lineWidth=me?max(2,2.6*u):1.3;x.strokeStyle=me?SNOW:INK;x.stroke();
    if(me){x.beginPath();x.moveTo(X+rad+4*u,y);x.lineTo(X+rad+13*u,y-6*u);x.lineTo(X+rad+13*u,y+6*u);x.closePath();x.fillStyle=SNOW;x.fill()}
   }
   x.lineCap='butt'
  }

  // ---- score
  const sr=R-(live.touchShown&&edgeR&&edgeT?52:0);m.score=m.score??0;const want=r.score||0;m.score+=(want-m.score)*min(1,dt*9);if(abs(want-m.score)<1)m.score=want;
  if(!m.last||want>m.last)m.pop=want>(m.last||0)?1:0;m.last=want;m.pop=max(0,(m.pop||0)-dt*2.4);
  const st=comma(m.score),ss=(tricks?70:44)*u*(1+(calm?0:.12*m.pop)),sw=max(wide(st,ss,900),70*u)+44*u,sh=(tricks?98:70)*u;
  slab(sr-sw-sh*.16,T,sw,sh,NAVY,.16);slab(sr-sw-sh*.16,T+sh,sw,4*u,tricks?WARM:'rgba(169,193,217,.5)',0);
  text(tricks?'TRICK SCORE':'SCORE',sr-14*u,T+(tricks?25:21)*u+1,fs(15),ICE,'right',600,false);
  text(st,sr-15*u,T+sh*.87,ss,m.pop>.05?GOLD:SNOW,'right',900);
  if(r.combo>1){const cs='x'+r.combo,cw=wide(cs,34*u,900)+26*u,cy=T+sh+10*u;slab(sr-cw-8*u,cy,cw,40*u,WARM);text(cs,sr-cw/2-3*u,cy+32*u,34*u,INK,'center',900);if(!short)text('COMBO',sr-cw-18*u,cy+27*u,fs(18),SNOW,'right',700,true,3*u)}

  // ---- speed and boost
  const mph=round((s.speed||0)*2.23694),full=(r.boost||0)>=.995,on=!!(r.boosting||s.boosting),bk=thumbs?.8:1,mw=240*u*bk,mh=20*u*bk;
  let mx=R-mw-8*u,my=B-mh;if(thumbs){mx=cols?L+34*u:cx-mw/2;my=cols?B-mh:h-safe.b*.6-mh-10}
  const num=(short?78:98)*u*(thumbs?.62:1);
  if(!thumbs){slab(mx-20*u,my-num*.9,mw+20*u,num*.9+mh+9*u,NAVY,.12)}
  const base=my-10*u*bk,nx=thumbs?mx+mw/2+18*u:R-52*u;
  text(String(mph),nx,base,num,on?WARM:SNOW,'right',900,true,thumbs?5*u:0);text('MPH',nx+7*u,base-2*u,fs(22),on?WARM:ICE,'left',700,true,thumbs?3*u:0);
  if(live.touchShown&&(split?live.device[i]==='touch':1))live.full=full&&!on&&r.done==null;
  const beat=calm?.8:.5+.5*sin(time*9),n=12,cw=mw/n,lit=(r.boost||0)*n;
  if(full||on){const rx=mw*.62,g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(255,122,69,${.42+.34*beat})`);g.addColorStop(1,'rgba(255,122,69,0)');x.save();x.translate(mx+mw/2,my+mh/2);x.scale(rx,mh*(2.1+.5*beat));x.globalCompositeOperation='lighter';x.fillStyle=g;x.beginPath();x.arc(0,0,1,0,TAU);x.fill();x.restore()}
  for(let j=0;j<n;j++){
   const f=clamp(lit-j),px=mx+j*cw;slab(px,my,cw-3*u,mh,thumbs?NAVY:'rgba(169,193,217,.20)',.4);
   if(f>0){const wave=full||on?.5+.5*sin(time*(on?22:10)-j*.75):0;x.globalAlpha=.35+.65*f;slab(px,my,cw-3*u,mh,full||on?`rgb(255,${round(122+110*wave)},${round(69+130*wave)})`:j>n*.66?'#ff9a5e':WARM,.4);x.globalAlpha=1}
  }
  if(full&&!on&&r.done==null&&!thumbs){
   const gs=30*u*(1+(calm?0:.07*beat)),tw=wide('BOOST',30*u,900),by=thumbs?my-mh:my-num*.9-22*u,gw=device==='pad'?gs:wide('SHIFT',gs*.6,700,false)+gs*.5+(device==='keys'?0:14*u),px=R-tw-gw-24*u;
   slab(px-12*u,by-20*u,tw+gw+32*u,40*u,WARM,.2);glyph(device,px+2*u,by,gs);text('BOOST',R-10*u,by+11*u,30*u,INK,'right',900)
  }

  // ---- middle of the screen
  const lip=rows&&i===1?22*u+8:0,air=!s.grounded&&!s.crashed&&(s.airTime||0)>.35&&race.phase==='ride',call=r.call&&r.call.age<2.9?r.call:null;
  let cyTop=(thumbs&&!split?h*.30:h*(short?.24:.25))+lip*.5;const room=w-(short||cols?bw*(cols?.0:1)*2:bw*1.2)-40*u-(cols?70*u:0);
  if(cols)cyTop=max(cyTop,T+bh+74*u);
  if(race.phase==='countdown'||race.phase==='grid'||race.phase==='ride'&&race.t<.95)count(race,m,cx,h,u,short);
  else if(r.done!=null)stamp(r,race,m,cx,h*(short?.46:.33),u,dt);
  else{
   m.doneAt=null;
   if(call)drawCall(call,cx,cyTop,room,u,short||rows);
   else if(air)drawAir(s,cx,cyTop,room,u,fs,dt);
   if(s.grind)drawGrind(s.grind,cx,h*(short?.60:.57),u,fs);
   if(m.av>.05)drawAvalanche(av,m.av,cols?thumbs?L+130*u:max(L+118*u,(L+mx-20*u)/2):thumbs&&rows?w*.29:cx,thumbs&&!rows?my-num*.9-36*u:rows?h-(i?44:62)*u-8:(cols?B-26*u:h-(short?62:122)*u-(edgeB?safe.b:0)),u,fs,short||cols||thumbs&&rows)
  }
 }

 function count(race,m,cx,h,u,short){
  if(race.phase==='ride'){
   const a=1-ramp(.55,.95,race.t),k=1+(calm?0:.5*(1-ease(race.t/.22)));x.save();x.globalAlpha=a;x.translate(cx,h*(short?.42:.29));x.scale(k,k);slab(-120*u,-62*u,226*u,108*u,WARM,.2);text('GO',0,34*u,(110)*u,INK,'center',900);x.restore();return
  }
  if(race.phase==='grid'||!(race.count>0))return;
  // Start clock: same lamps as the one at the bottom.
  const n=String(Math.ceil(race.count)),f=race.count%1||1,s=(short?84:128)*u,bw=s*1.5,bh=s*1.5,X=cx-bw/2,Y=h*(short?.42:.29)-bh/2;
  x.fillStyle='rgba(10,6,8,.90)';x.beginPath();x.roundRect(X,Y,bw,bh,10*u);x.fill();x.lineWidth=3*u;x.strokeStyle='rgba(246,249,252,.7)';x.stroke();
  const g=x.createRadialGradient(cx,Y+bh/2,0,cx,Y+bh/2,bw*.7);g.addColorStop(0,`rgba(255,50,30,${.12+.28*f})`);g.addColorStop(1,'rgba(255,50,30,0)');x.fillStyle=g;x.fillRect(X,Y,bw,bh);
  drawLED(x,n,cx-s*.29,Y+bh/2-s/2,s,'#ff3a26')
 }
 function drawCall(q,cx,cy,room,u,short){
  const a=q.age||0,k=calm?1:a<.3?1+.7*Math.exp(-a*13)*cos(a*24):1,out=1-ramp(2.45,2.85,a),[tag,paint,ink]=grades[q.grade]||[(q.grade||'').toUpperCase(),WARM,INK];
  const main=(q.text||'').toUpperCase(),same=!main||main===tag||main.replace('!','')===tag;let y=cy;
  x.save();x.globalAlpha=out*clamp(a/.06);x.translate(cx,cy);x.scale(k,k);x.translate(-cx,-cy);
  if(tag&&!same){const tw=wide(tag,34*u,900)+40*u;slab(cx-tw/2-4*u,y-34*u,tw,42*u,paint,.2);text(tag,cx,y,34*u,ink,'center',900);y+=(short?56:74)*u}
  const size=fitted(main||tag,(short?62:80)*u,room);text(main||tag,cx,y,size,same?paint:SNOW,'center',900,true,9*u);
  const pts=q.points?'+'+comma(q.points):'',sub=(q.sub||'').toUpperCase();y+=(short?36:46)*u;
  if(pts||sub){const ps=(short?36:46)*u,b=wide(pts,ps,900),z=(short?20:24)*u,zw=sub?wide(sub,z,700)+(pts?16*u:0):0,left=cx-(b+zw)/2;if(pts)text(pts,left,y,ps,GOLD,'left',900,true,7*u);if(sub)text(sub,left+b+(pts?16*u:0),y-2*u,z,SNOW,'left',700,true,5*u)}
  x.restore()
 }
 function trickName(s){
  const out=[],turn=round(abs(s.spin||0)*180/PI/180)*180,flips=round(abs(s.flip||0)/TAU*2)/2;
  if(flips>=1)out.push((flips>=3?'Triple ':flips>=2?'Double ':'')+(s.flip>0?'Backflip':'Frontflip'));
  if(turn>=180)out.push(turn);if(s.grab)out.push(grabNames[s.grab]||s.grab);
  return out.join(' ')||(typeof s.trick==='string'?s.trick:'')||'Air'
 }
 function drawAir(s,cx,cy,room,u,fs){
  const name=trickName(s).toUpperCase(),a=clamp((s.airTime-.35)/.18),z=fitted(name,54*u,room);
  x.globalAlpha=a;text(name,cx,cy+22*u,z,SNOW,'center',900,true,8*u);
  const line=s.airTime.toFixed(1)+'s',b=wide(line,34*u,800),lab='AIR',lw=wide(lab,fs(20),700)+8*u;
  text(lab,cx-(b+lw)/2,cy+60*u,fs(20),ICE,'left',700,true,5*u);text(line,cx-(b+lw)/2+lw,cy+60*u,34*u,WARM,'left',800,true,6*u);x.globalAlpha=1
 }
 function drawGrind(g,cx,cy,u,fs){
  const R=132*u,sweep=.95,mid=-PI/2,b=clamp(g.balance||0,-1,1),risk=abs(b),hot=risk>.68;
  dial(cx,cy,R,mid-sweep,mid+sweep,17*u,NAVY);dial(cx,cy,R,mid-sweep,mid-sweep*.68,9*u,RED);dial(cx,cy,R,mid+sweep*.68,mid+sweep,9*u,RED);
  dial(cx,cy,R,mid-sweep*.66,mid+sweep*.66,9*u,'rgba(246,249,252,.45)');dial(cx,cy,R,mid-sweep*.2,mid+sweep*.2,9*u,WARM);
  const a=mid+b*sweep,k=hot&&!calm?1+.15*sin(time*30):1;x.save();x.translate(cx+cos(a)*R,cy+sin(a)*R);x.rotate(a+PI/2);x.scale(k,k);x.beginPath();x.moveTo(0,8*u);x.lineTo(-13*u,-20*u);x.lineTo(13*u,-20*u);x.closePath();x.fillStyle=hot?RED:SNOW;x.fill();x.lineWidth=2.5*u;x.strokeStyle=INK;x.stroke();x.restore();
  text('GRIND '+(g.t||0).toFixed(1)+'s',cx,cy-R+44*u,fs(26),hot?'#ff8d80':SNOW,'center',800,true,5*u)
 }
 function drawAvalanche(av,fade,cx,y,u,fs,short){
  const gap=max(0,round(av.gap||0)),near=1-ramp(12,140,gap),a='AVALANCHE',b=gap+' m',c=short?'':'BEHIND YOU',A=30*u,Bz=44*u;
  const wa=wide(a,A,900),wb=wide(b,Bz,900),wc=c?wide(c,fs(18),700)+10*u:0,tot=wa+wb+wc+54*u,bh=50*u,pulse=calm?1:.75+.25*sin(time*(6+near*10));
  x.globalAlpha=fade;slab(cx-tot/2,y-bh/2,tot,bh,`rgba(${round(176+60*pulse*near)},24,18,.94)`,.2);
  text(a,cx-tot/2+20*u,y+11*u,A,'#fff','left',900);text(b,cx-tot/2+34*u+wa,y+16*u,Bz,'#fff','left',900);if(c)text(c,cx-tot/2+44*u+wa+wb,y+7*u,fs(18),'#ffd9d4','left',700);
  slab(cx-tot/2-1*u,y+bh/2+4*u,tot,6*u,'rgba(8,20,37,.7)',.2);slab(cx-tot/2-1*u,y+bh/2+4*u,tot*(.06+.94*near),6*u,'#fff',.2);x.globalAlpha=1
 }
 function stamp(r,race,m,cx,cy,u,dt){
  m.doneAt=(m.doneAt||0)+dt;const a=m.doneAt,k=calm?1:1+1.3*Math.exp(-a*14),p=r.place||1,win=p===1&&race.kind!=='free',ink=win?GOLD:SNOW;
  const head=race.kind==='free'?'HOME':p+ordinal(p),time=clockText(r.done),w1=wide(head,128*u,900),w2=max(wide(time,56*u,900),wide('FINISHED',30*u,800)),w=w1+w2+72*u,h=132*u;
  x.save();x.globalAlpha=clamp(a/.08);x.translate(cx,cy);x.rotate(-.055);x.scale(k,k);
  x.fillStyle='rgba(8,20,37,.86)';x.fillRect(-w/2,-h/2,w,h);x.lineWidth=5*u;x.strokeStyle=ink;x.strokeRect(-w/2+7*u,-h/2+7*u,w-14*u,h-14*u);
  text(head,-w/2+26*u,45*u,128*u,ink,'left',900);text('FINISHED',-w/2+46*u+w1,-14*u,30*u,WARM,'left',800);text(time,-w/2+46*u+w1,38*u,56*u,SNOW,'left',900);x.restore()
 }

 // ---- KALT 1430: one caption strip for everybody
 function caption(race,split,dt,phone){
  const q=race.radio;if(q&&q.text){if(tick.text!==q.text){tick.text=q.text;tick.who=q.who;tick.age=0}tick.live=true}else tick.live=false;
  tick.age=(tick.age||0)+dt;tick.in+=((tick.live?1:0)-tick.in)*min(1,dt*9);if(tick.in<.02||!tick.text)return;
  const u=capUnit(),who=cast[tick.who]||cast.earl,name=who.name.replace(' on the radio','').toUpperCase();
  let z=21*u,pad=16*u,h=z*1.9;
  x.font='700 '+z*.92+'px '+FACE;const nw=x.measureText(name).width+pad*2;
  const top=phone&&!split,sides=split==='cols'?W*.2:split==='rows'?W*.56:top?2*(262*clamp(min(W/1240,H/760),.62,1.3)+40+safe.l):W*.52,room=max(230,W-sides);
  let lines;for(;;){x.font='500 '+z+'px '+TEXT;lines=wrap(tick.text,room-nw-pad*2);if(lines.length<=2||z<11)break;z*=.93}
  if(lines.length>2)lines.length=2;
  if(lines.length>1)h=z*2.95;
  const tw=max(...lines.map(l=>x.measureText(l).width)),w=nw+tw+pad*2,px=(W-w)/2,slide=(1-ease(tick.in))*20;
  let y=split==='rows'?H/2-h/2:top?10+safe.t:H-h-14*u-safe.b*.7;y+=top?-slide:slide;
  x.globalAlpha=clamp(tick.in);const k=h*.16;
  slab(px,y,w,h,'rgba(8,20,37,.92)',.16);slab(px,y,nw,h,who.ink,.16);
  x.textBaseline='middle';x.textAlign='center';x.font='700 '+z*.92+'px '+FACE;x.fillStyle=INK;x.fillText(name,px+nw/2+k/2,y+h/2+1);
  x.textAlign='left';x.font='500 '+z+'px '+TEXT;x.fillStyle=SNOW;lines.forEach((l,j)=>x.fillText(l,px+nw+pad*.8+k/2,y+h/2+1+(j-(lines.length-1)/2)*z*1.2));x.globalAlpha=1;x.textBaseline='alphabetic'
 }
 function wrap(s,room){const out=[];let l='';for(const w of s.split(' ')){const t=l?l+' '+w:w;if(l&&x.measureText(t).width>room){out.push(l);l=w}else l=t}out.push(l);return out}

 return {
  canvas:c,
  draw(race,views,layout,dt=.016,options={}){
   fit();dt=min(dt,.1);time+=dt;calm=!!options.reduceMotion;x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);dirty=true;
   const split=layout.length<2?'':layout[1].y>layout[0].y+1?'rows':'cols';
   views.forEach((r,i)=>{const b=layout[i];if(!b||!r)return;x.save();x.beginPath();x.rect(b.x,b.y,b.w,b.h);x.clip();x.translate(b.x,b.y);pane(race,r,i,b,split,dt,options);x.restore()});
   if(split){x.fillStyle=INK;if(split==='rows')x.fillRect(0,layout[1].y-2,W,4);else x.fillRect(layout[1].x-2,0,4,H)}
   caption(race,split,dt,live.touchShown)
  },
  clear(){if(dirty){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);dirty=false}},
  reset(){mem[0]={};mem[1]={};tick.text='';tick.in=0}
 }
}
