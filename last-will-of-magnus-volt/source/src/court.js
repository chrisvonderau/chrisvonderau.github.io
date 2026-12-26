// Everything the courtroom draws over the race: name tags, threats, stamps,
// flying paperwork, and a complete dashboard when two people share a screen.
const portraits={};
function face(id,mood='calm'){
 const key=id+'-'+mood;
 if(!portraits[key]){const m=portraits[key]=new Image();m.decoding='async';m.src=ASSET+'face/'+key+'.webp';m.onerror=()=>{if(mood!=='calm')portraits[key]=face(id)}}
 return portraits[key]
}
const HUDFONT='"Barlow Condensed",Impact,"Arial Narrow",sans-serif';
class Court{
 constructor(){this.c=el('fx');this.x=this.c.getContext('2d');this.w=0;this.papers=Array.from({length:16},(_,i)=>({a:rng(91*i+7)}))}
 fit(){
   const w=innerWidth,h=innerHeight,d=min(devicePixelRatio||1,1.6);
   if(this.w===w&&this.h===h&&this.d===d)return;
   this.w=w;this.h=h;this.d=d;this.c.width=round(w*d);this.c.height=round(h*d)
 }
 clear(){if(this.dirty){this.x.setTransform(1,0,0,1,0,0);this.x.clearRect(0,0,this.c.width,this.c.height);this.dirty=false}}
 rects(split){const {w,h}=this;return split==='rows'?[[0,0,w,h/2],[0,h/2,w,h/2]]:split==='cols'?[[0,0,w/2,h],[w/2,0,w/2,h]]:[[0,0,w,h]]}
 draw(r,cams,split,t){
   this.fit();const x=this.x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.c.width,this.c.height);this.dirty=true;
   const boxes=this.rects(split);
   r.views.forEach((v,i)=>{
     const [bx,by,bw,bh]=boxes[i]||boxes[0];if(i&&!boxes[i])return;
     x.save();x.setTransform(this.d,0,0,this.d,bx*this.d,by*this.d);x.beginPath();x.rect(0,0,bw,bh);x.clip();
     const u=split?clamp(min(bh/430,bw/760),.62,1.5):clamp(min(bh/640,bw/900),.6,1.45);
     if(r.plan&&cams[i])this.tags(v,cams[i],bw,bh,u);
     if(r.plan)this.effects(v,bw,bh,u,t);
     if(split)this.dash(v,bw,bh,u,t,i);
     if(r.plan)this.bench(v,bw,bh,u,t,split);
     x.restore()
   });
   x.setTransform(this.d,0,0,this.d,0,0);
   if(split){x.fillStyle='#ffcf4a';if(split==='rows')x.fillRect(0,this.h/2-1.5,this.w,3);else x.fillRect(this.w/2-1.5,0,3,this.h);this.map(r,split)}
   if(r.ticker&&r.countdown<=0)this.wire(r.ticker,split)
 }
 text(s,x,y,size,ink='#fff',align='left',weight=700,ital=false,stroke=0){
   const c=this.x;c.font=(ital?'italic ':'')+weight+' '+size+'px '+HUDFONT;c.textAlign=align;c.textBaseline='alphabetic';
   if(stroke){c.lineJoin='round';c.lineWidth=stroke;c.strokeStyle='#0a0d1ce0';c.strokeText(s,x,y)}
   c.fillStyle=ink;c.fillText(s,x,y)
 }
 round(x,y,w,h,r){const c=this.x;c.beginPath();c.roundRect(x,y,w,h,min(r,w/2,h/2))}
 bust(id,mood,x,y,r,ring){
   const c=this.x,m=face(id,mood);
   c.save();c.beginPath();c.arc(x,y,r,0,TAU);const g=c.createLinearGradient(x,y-r,x,y+r);g.addColorStop(0,'#2b3768');g.addColorStop(1,'#0c1024');c.fillStyle=g;c.fill();c.clip();
   if(m.complete&&m.naturalWidth){c.drawImage(m,x-r*1.04,y-r*.98,r*2.08,r*2.08)}
   c.restore();if(ring){c.beginPath();c.arc(x,y,r,0,TAU);c.lineWidth=max(2,r*.09);c.strokeStyle=ring;c.stroke()}
 }
 project(cam,p,w,h){
   const m=cam.vp,W=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(W<.5)return null;
   return [(1+(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/W)*w/2,(1-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/W)*h/2,W]
 }
 tags(v,cam,w,h,u){
   if(v.countdown>0||v.finish)return;
   const a=v.a,list=v.list.filter(c=>c!==a&&(c.heir||c.human)&&c.path===a.path&&c.s-a.s>2&&c.s-a.s<130&&!c.out).sort((p,q)=>q.s-p.s);
   for(const c of list){
     const f=(c.path||v.route).surface(c.s),q=this.project(cam,mad(mad(f.p,f.r,c.x),f.u,2.7),w,h);
     if(!q||q[0]<20||q[0]>w-20||q[1]<h*.12||q[1]>h*.8)continue;
     const d=c.s-a.s,k=clamp(1.18-d/150,.45,1)*u,fade=step(2,9,d)*step(130,95,d);if(fade<.05)continue;
     const c2=this.x;c2.save();c2.globalAlpha=fade*.94;
     const id=c.human?(c.view?.player?'marge':'dell'):c.heir,who=c.human?(v.plan?.story?(c.view.player?'Marge':'Dell'):'P'+(c.view.player+1)):heirs[id].name;
     const ink=c.human||c.ally?'#ff9ccb':paintHex(heirs[id].ink),rad=15*k,sz=17*k;
     c2.font='700 '+sz+'px '+HUDFONT;const tw=c2.measureText(who).width,W=rad*2+tw+14*k,X=q[0]-W/2,Y=q[1]-rad*2-9*k;
     this.round(X,Y,W,rad*2,rad);c2.fillStyle='#0a0d1cc4';c2.fill();c2.lineWidth=1.6*k;c2.strokeStyle=ink;c2.stroke();
     c2.beginPath();c2.moveTo(q[0]-5*k,Y+rad*2);c2.lineTo(q[0]+5*k,Y+rad*2);c2.lineTo(q[0],Y+rad*2+7*k);c2.fillStyle=ink;c2.fill();
     if(!c.human||v.plan?.story)this.bust(id,'calm',X+rad,Y+rad,rad*.92);
     this.text(who,X+rad*2+5*k,Y+rad+sz*.34,sz,'#fff');
     if(v.law.threat?.from===c){c2.globalAlpha=.6+.4*sin(v.clock*18);c2.lineWidth=4*k;c2.strokeStyle='#ff3b52';this.round(X-3,Y-3,W+6,rad*2+6,rad+3);c2.stroke()}
     c2.restore()
   }
 }
 // The threat dial. The outer ring falls onto the gold seal: object on gold.
 bench(v,w,h,u,t,split){
   const law=v.law,q=law.threat,c=this.x,R=(split?39:47)*u,cx=w/2,cy=split?h*.235+R*.2:h*.325;
   if(q&&v.countdown<=0&&!v.finish){
     const live=q.left<=q.win,sharp=q.left<=q.sharp,n=clamp(q.left/q.total),inner=R*1.12;
     c.save();if(q.called)c.globalAlpha=.55;
     const lw=R*.13;c.lineWidth=lw;
     // sustain zone, with-prejudice core
     const at=s=>inner+(R*2.1)*(s/q.total);
     c.beginPath();c.arc(cx,cy,(at(q.win)+inner)/2,0,TAU);c.lineWidth=at(q.win)-inner;c.strokeStyle=live?'#ffcf4a66':'#ffcf4a33';c.stroke();
     c.beginPath();c.arc(cx,cy,(at(q.sharp)+inner)/2,0,TAU);c.lineWidth=max(3,at(q.sharp)-inner);c.strokeStyle=sharp?'#fff':'#ffcf4a';c.stroke();
     c.beginPath();c.arc(cx,cy,at(n*q.total),0,TAU);c.lineWidth=lw*.85;c.strokeStyle=live?'#fff':'#ff3b52';c.stroke();
     this.bust(q.from.heir,'win',cx,cy,R,live?'#ffcf4a':'#ff3b52');
     const by=cy+R*1.1+26*u;
     this.text(q.label,cx,by,26*u,'#fff','center',800,true,6*u);
     const key=G.touch&&!v.base?'':pads.now[v.player]?'Ⓑ  ':v.base&&v.player?'Enter  ':'Q  ';
     if(live&&!q.called){const s=1+.07*sin(t*26);c.translate(cx,by+37*u);c.scale(s,s);this.plate(key+'OBJECTION!',0,0,31*u,'#c8283c','#ffcf4a')}
     else this.text(q.called?'Overruled. Too early.':'Wait for gold...',cx,by+25*u,19*u,q.called?'#ff9aa5':'#ffe7a8','center',600,false,4*u);
     c.restore()
   }
   const s=law.verdict,age=s?v.clock-s.at:9;
   if(s&&age<(s.kind==='nothing'?1.1:1.75)){
     const words={sustained:['SUSTAINED!','#ffcf4a'],prejudice:['WITH PREJUDICE!','#fff'],marge:['MARGE OBJECTS!','#ff9ccb'],early:['TOO EARLY','#c7cde6'],overruled:['OVERRULED','#ff7a88'],hit:['',''],blocked:['SHIELDED','#7fe6ff'],nothing:['NO CHEATING YET','#c7cde6']}[s.kind];
     if(words[0]){
       const z=opt.calm?1:1+1.5*exp(-age*17),o=step(s.kind==='nothing'?1.1:1.75,1.35,age);
       c.save();c.globalAlpha=o;c.translate(cx,h*(split?.33:.34));c.rotate(-.1);c.scale(z,z);
       const big=(s.kind==='prejudice'?58:s.kind==='nothing'||s.kind==='early'?28:52)*u;
       this.stamp(words[0],0,0,big,words[1],s.kind);
       if(['sustained','prejudice','marge'].includes(s.kind)){const l=s.kind==='prejudice'?'Everyone nearby regrets it':s.who+(s.who.includes('&')?' regret':' regrets')+' it';this.text(l,0,big*.98,21*u,'#fff','center',600,false,5*u)}
       c.restore()
     }
   }
   if(law.streak>1&&!q&&age>1.75&&age<4&&v.countdown<=0)this.text(law.streak+' objections in a row',split?cx:w*.985,h*(split?.3:.2),20*u,'#ffcf4a',split?'center':'right',700,true,4*u);
   if(law.draft>.25&&!q){c.save();c.globalAlpha=law.draft;const id=law.draftWho;this.text((id==='seven'?'Number Seven is letting you draft':'Drafting Marge')+'  +nitro',cx,h*(split?.93:.9),18*u,id==='seven'?'#ffcf4a':'#ff9ccb','center',600,false,4*u);c.restore()}
 }
 plate(s,x,y,size,back,ink){
   const c=this.x;c.font='italic 800 '+size+'px '+HUDFONT;const w=c.measureText(s).width+size*1.1,h=size*1.42;
   c.save();c.translate(x,y);c.transform(1,0,-.14,1,0,0);this.round(-w/2,-h/2,w,h,size*.2);c.fillStyle=back;c.fill();c.lineWidth=size*.08;c.strokeStyle=ink;c.stroke();c.restore();
   this.text(s,x,y+size*.34,size,'#fff','center',800,true)
 }
 stamp(s,x,y,size,ink,kind){
   const c=this.x;c.font='italic 800 '+size+'px '+HUDFONT;const w=c.measureText(s).width+size*.7,h=size*1.28;
   if(kind!=='nothing'&&kind!=='early'){this.round(x-w/2,y-h*.72,w,h,size*.14);c.fillStyle=kind==='overruled'?'#2a1420d9':kind==='prejudice'?'#c8283cf0':'#0a0d1cd9';c.fill();c.lineWidth=size*.075;c.strokeStyle=ink;c.stroke()}
   this.text(s,x,y+size*.24,size,ink,'center',800,true,kind==='nothing'||kind==='early'?5:0)
 }
 effects(v,w,h,u,t){
   const law=v.law,c=this.x;
   if(law.paper>0){
     const p=clamp(law.paper/1.1),titles=['SUMMONS','COMPLAINT','NOTICE','EXHIBIT Q','SUBPOENA','WHEREAS','MOTION TO MOTION','RE: YOU'];
     for(let i=0;i<13;i++){
       const g=rng(97*i+31),sz=g(.2,.34)*h,life=mod(t*g(.32,.62)+g(),1),fx=g(-.05,1.05)*w+sin(t*2+i)*30*u,fy=mix(-.25,1.2,life)*h;
       // keep the racing line readable: sheets thin out near the center
       const mid=1-.62*exp(-(((fx-w/2)/(w*.17))**2)-(((fy-h*.56)/(h*.25))**2));
       c.save();c.globalAlpha=p*mid*.95;c.translate(fx,fy);c.rotate(sin(t*1.7+i*2)*.5+g(-.5,.5));c.scale(1,.62+.38*cos(t*2.6+i));
       c.fillStyle='#f3e6c8';c.fillRect(-sz*.38,-sz*.5,sz*.76,sz);c.fillStyle='#3a2f2a';c.font='800 '+sz*.1+'px '+HUDFONT;c.textAlign='center';c.fillText(titles[i%8],0,-sz*.33);
       c.fillStyle='#3a2f2a55';for(let j=0;j<8;j++)c.fillRect(-sz*.3,-sz*.22+j*sz*.075,sz*(j%3===2?.38:.6),sz*.022);
       c.beginPath();c.arc(sz*.2,sz*.4,sz*.06,0,TAU);c.fillStyle='#c8283c';c.fill();c.restore()
     }
     this.text('Drift to shake them off',w/2,h*.9,19*u,'#fff','center',700,false,5*u)
   }
   if(law.update>0){
     const W=330*u,H=104*u,X=w/2-W/2,Y=h*.36;
     c.save();c.globalAlpha=clamp(law.update*3);
     for(let i=0;i<9;i++){c.fillStyle=['#27e9ff22','#ff337c22','#ffffff18'][i%3];c.fillRect(0,mod(i*97.3+floor(t*24)*61.7,h),w,3+9*abs(sin(i*7+floor(t*20))))}
     this.round(X,Y,W,H,10*u);c.fillStyle='#e9f3f6f2';c.fill();c.fillStyle='#0f8f86';this.round(X,Y,W,28*u,10*u);c.fill();
     this.text('Chip & Skip would like to update your car',X+12*u,Y+20*u,16*u,'#fff');
     this.text('Installing 1 of 412. Nitro is unavailable.',X+12*u,Y+53*u,17*u,'#16323a','left',600);
     c.fillStyle='#b8cdd3';c.fillRect(X+12*u,Y+67*u,W-24*u,13*u);c.fillStyle='#13b5a6';c.fillRect(X+12*u,Y+67*u,(W-24*u)*(.99-.08*law.update),13*u);
     c.restore()
   }
 }
 wire(k,split){
   const u=clamp(min(this.w/1000,this.h/640),.6,1.2),c=this.x,size=19*u;
   c.save();c.globalAlpha=clamp(k.left*2.5)*clamp((4.6-k.left)*5);c.font='600 '+size+'px '+HUDFONT;
   const w=min(c.measureText(k.text).width+56*u,this.w*.94),x=this.w/2-w/2,y=split==='rows'?this.h/2-17*u:G.touch&&!split?this.h*.73:this.h-46*u;
   this.round(x,y,w,34*u,17*u);c.fillStyle='#0a0d1ce6';c.fill();c.lineWidth=1.5;c.strokeStyle='#ffcf4a';c.stroke();
   this.bust(k.who,'win',x+18*u,y+17*u,14*u);this.text(k.text,x+40*u,y+23.5*u,size,'#ffeec2','left',600);c.restore()
 }
 dash(v,w,h,u,t,i){
   const a=v.a,c=this.x,m=14*u;
   const plan=v.plan,size=v.list.filter(q=>!sameTeam(v,a,q)||q===a).length;
   // place and lap
   this.text(String(v.rank),m,m+56*u,72*u,'#fff','left',800,true,6*u);c.font='italic 800 '+72*u+'px '+HUDFONT;const pw=c.measureText(String(v.rank)).width;
   this.text(['','st','nd','rd'][v.rank]||'th',m+pw+4*u,m+28*u,24*u,'#ffcf4a','left',800,true,4*u);this.text('of '+size,m+pw+6*u,m+55*u,20*u,'#cfd6f2','left',600,false,4*u);
   this.text('LAP '+min(a.lap,v.goal)+'/'+v.goal,m,m+84*u,24*u,'#fff','left',700,false,4*u);
   this.text(plan?.story?(i?'MARGE':'DELL'):'PLAYER '+(i+1),w-m-(i?0:60),m+20*u,22*u,i?'#ff9ccb':'#7fe6ff','right',800,true,4*u);
   this.text(clockSmall(v.finish||v.clock),w-m-(i?0:60),m+43*u,20*u,'#fff','right',600,false,4*u);
   // speed and nitro
   const by=h-m,mph=String(floor(a.v*2.23694));
   this.text(mph,w-m-38*u,by-22*u,54*u,'#fff','right',800,true,6*u);this.text('mph',w-m,by-22*u,20*u,'#cfd6f2','right',700,true,4*u);
   const bw=176*u,bx=w-m-bw,q=a.spray;c.fillStyle='#0a0d1cc0';this.round(bx-3,by-15*u,bw+6,15*u,6*u);c.fill();
   if(q&&!q.used&&a.nitro>=q.lo){c.fillStyle='#ffcf4a';c.fillRect(bx+bw*clamp(q.lo),by-13*u,bw*(clamp(q.hi)-clamp(q.lo)),11*u)}
   c.fillStyle=a.perfect>0?'#ffcf4a':q?'#8ff1ff':'#27a9ff';c.globalAlpha=q&&!q.used?.55:1;c.fillRect(bx,by-13*u,bw*a.nitro,11*u);c.globalAlpha=1;
   if(q){c.fillStyle=inGold(a)?'#fff':'#dff';c.fillRect(bx+bw*a.nitro-2,by-18*u,4,19*u)}
   if(inGold(a))this.text('NOW! Tap nitro',bx+bw/2,by-78*u,20*u,'#ffcf4a','center',800,true,5*u);
   if(v.mode===2&&a.item){const it=items[a.item];this.round(m,by-46*u,122*u,44*u,8*u);c.fillStyle='#0a0d1cd0';c.fill();c.lineWidth=2;c.strokeStyle=paintHex(it.color);c.stroke();this.text(it.name,m+61*u,by-17*u,24*u,'#fff','center',800,true)}
   // drift chain
   if(a.flow>.05&&!a.done){const tone=a.flow>=6?'#ff8a2b':a.flow>=2?'#c86bff':'#35d4ff';this.text((a.valid?'DRIFT ':'LINK ')+a.flow.toFixed(1)+'s',w/2,h*.79,27*u,tone,'center',800,true,5*u);
     const L=150*u,p=a.valid?(a.flow<2?a.flow/2:a.flow<6?(a.flow-2)/4:1):a.grace/LINK_TIME;c.fillStyle='#0a0d1cb0';c.fillRect(w/2-L/2,h*.81,L,6*u);c.fillStyle=tone;c.fillRect(w/2-L/2,h*.81,L*clamp(p),6*u)}
   else if(!a.done&&v.countdown<=0){
     const road=a.path||v.route,s=mod(a.s,road.length),next=road.frames[floor(s)].upcoming,sec=road.driftAt(a.s),d=sec?0:mod(next.start-s,road.length);
     if((sec||d<clamp(a.v*1.6,50,90))&&!a.airtime&&!a.heldDrift)this.text((next.dir<0?'← ':'')+'HOLD DRIFT'+(next.dir>0?' →':''),w/2,h*.79,24*u,'#ffe27a','center',800,true,5*u)
   }
   // forks
   const s=mod(a.s,v.route.length),fork=!a.fork&&v.route.forks.find(g=>s<g.start&&s>=g.start-clamp(a.v*3,120,210));
   if(fork&&!v.law.threat){const l=fork.other?(fork.side<0?fork:fork.other):fork.side<0?fork:null,rr=fork.other?(fork.side<0?fork.other:fork):fork.side>0?fork:null;
     if(l)this.text('← '+l.name,w*.3,h*.42,21*u,paintHex(l.color),'center',700,true,5*u);if(rr)this.text(rr.name+' →',w*.7,h*.42,21*u,paintHex(rr.color),'center',700,true,5*u)}
   // messages
   const count=v.countdown>0&&v.tick<=3,head=count?String(v.tick):v.callLeft>0?v.call?.msg:'';
   if(head){this.text(head,w/2,h*.47,(count?96:62)*u,'#fff','center',800,true,8*u);if(!count&&v.call?.sub)this.text(v.call.sub,w/2,h*.47+30*u,22*u,'#ffe7a8','center',600,false,4*u)}
   else if(v.smallLeft>0&&v.small&&!v.law.threat)this.text(v.small,w/2,h*.63,21*u,'#fff','center',600,false,5*u);
   if(v.incoming>0)this.text('Pulse incoming! Shield!',w/2,h*.2,24*u,'#ff7ab8','center',800,true,5*u);
   if(a.done)this.text(ordinal(1+v.list.filter(q=>q!==a&&q.done&&q.done<a.done).length)+' across the line. Waiting for your partner...',w/2,h*.2,26*u,'#ffcf4a','center',800,true,5*u);
   else if(v.lastCall!=null)this.text('Finish within '+ceil(v.lastCall)+' s',w/2,h*.13,24*u,'#ff7a88','center',800,true,5*u)
 }
 map(r,split){
   const key=r.route.meta.id+':'+r.route.reverse;
   if(this.mapKey!==key){this.mapKey=key;const b=this.base=document.createElement('canvas');b.width=300;b.height=200;const c=b.getContext('2d');this.at=traceMap(c,r.route,300,200,20);c.lineJoin='round';c.strokeStyle='#060d23d0';c.lineWidth=13;c.stroke();c.lineWidth=6;c.strokeStyle='#f8faffdf';c.stroke()}
   const u=clamp(min(this.w/1200,this.h/800),.5,1),W=180*u,H=120*u,x=split==='rows'?this.w-W-10:this.w/2-W/2,y=split==='rows'?this.h/2-H/2:this.h-H-6,c=this.x;
   c.save();c.globalAlpha=.92;c.drawImage(this.base,x,y,W,H);
   for(const q of [...r.list].reverse()){const [px,py]=this.at((q.path||r.route).at(q.s).p);c.beginPath();c.arc(x+px*W/300,y+py*H/200,(q.human?7:4.5)*u,0,TAU);c.fillStyle=q.human?(q.view.player?'#ff7ab8':'#27e9ff'):q.ally?'#ff9ccb':q.heir?paintHex(heirs[q.heir].ink):'#ff597d';c.fill();c.lineWidth=2*u;c.strokeStyle='#0a0d1c';c.stroke()}
   c.restore()
 }
}
let court=null;
