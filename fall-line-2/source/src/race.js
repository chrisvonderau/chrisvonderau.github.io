// The game on top of the mountain: riders, rivals, boost, rails, tricks and the avalanche.
import {createState,step,STEP,takeoff,emit,crash,setVelocity,AIR_G,TOP} from './engine/physics.js';
import {autopilot} from './engine/autopilot.js';
import {height,clamp,smooth,FINISH} from './engine/terrain.js';
import {lines,lineX,lineHeading} from './engine/course.js';
import {rails as railData,kickers} from './park.js';
import {radio as chatter,cast} from './script.js';
const {abs,sin,cos,min,max,sign,hypot,PI}=Math;

// ---- rails follow the smoothed hill at a steady height
export const rails=railData.map((r,id)=>{
 const n=Math.round(r.to-r.from),pts=[];
 const ground=d=>{let h=0;for(let k=-3;k<=3;k++)h+=height(lineX(r.route,d+k)+r.side,d+k);return h/7};
 for(let i=0;i<=n;i++){const d=r.from+i,t=i/n,x=lineX(r.route,d)+r.side;
   pts.push({x,d,y:max(ground(d),height(x,d))+r.h[0]+(r.h[1]-r.h[0])*t+r.arc*sin(PI*t)})}
 for(let pass=0;pass<4;pass++)for(let i=1;i<n;i++)pts[i].y=max(height(pts[i].x,pts[i].d)+.3,(pts[i-1].y+2*pts[i].y+pts[i+1].y)/4);
 return {...r,id,n,pts}
});
export function railAt(r,d,out={}){
 const u=clamp(d-r.from,0,r.n-1e-4),i=u|0,f=u-i,a=r.pts[i],b=r.pts[i+1];
 out.x=a.x+(b.x-a.x)*f;out.y=a.y+(b.y-a.y)*f;out.sx=b.x-a.x;out.sy=b.y-a.y;return out
}
const levels=[
 {assist:1,rival:[15.2,17],lead:10,chase:1.1,avalanche:17.2,want:46,recover:1.05,boost:.30,balance:.35},
 {assist:.45,rival:[20,22.4],lead:26,chase:.8,avalanche:20.5,want:30,recover:1.5,boost:.22,balance:.8},
 {assist:0,rival:[23.6,26.5],lead:60,chase:1.15,avalanche:23.5,want:20,recover:1.9,boost:.17,balance:1.15}
];
const habits={gus:{line:0,noise:.02,seed:3,pace:.985},bix:{line:0,noise:.07,seed:5,pace:.98},ingrid:{line:1,noise:.01,seed:7,pace:1.02},duke:{line:2,noise:.03,seed:2,pace:1.045},teddy:{line:0,noise:.13,seed:9,pace:.93},joss:{line:0,noise:.02,seed:4,pace:1}};
const names={mute:'Mute',safety:'Indy',tail:'Tail',japan:'Japan',shifty:'Shifty',spread:'Method',daffy:'Nose'};
const pick=(a,r)=>a[(r()*a.length)|0];
function rng(seed){return()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296}

export function createRace({kind='race',story=false,two=false,level=0,partners=true,seed=7}={}){
 const L=levels[level],rand=rng(seed*7919+13);
 const race={phase:'countdown',count:3.4,t:0,kind,story,two,level,riders:[],views:[],avalanche:{on:false,gap:999,power:0,d:-999,x:0,spent:false},radio:null,events:[],rails,result:null,after:0,glance:0};
 const ids=kind==='race'?['joss','gus','bix','ingrid','duke','teddy']:two?['joss','gus']:['joss'];
 ids.forEach((id,i)=>{
   const slot=[[-1.1,1.4],[1.1,1.4],[-3.1,.2],[3.1,.2],[-5,-1],[5,-1]][i];
   const s=createState(slot[0],slot[1],0,0,true),human=i===0||two&&i===1;
   s.assist=human?L.assist:1;
   const r={id,name:cast[id].name,short:cast[id].name.split(' ').at(id==='teddy'?1:0),human,player:human?i:-1,ally:id==='gus'&&!human,s,place:i+1,progress:0,done:null,boost:human?.35:.4,boosting:false,combo:0,comboLeft:0,score:0,tricks:0,bestTrick:null,airBest:0,topSpeed:0,call:null,gapAhead:null,habit:habits[id],flow:0,last:'',repeat:0,railUsed:-1,stuck:0,mood:rand()};
   race.riders.push(r);if(human)race.views.push(r)
 });
 const say=(key,who,vars={},hold=4.2)=>{
   if(race.radio&&race.radio.left>1.6&&key!=='avalanche'&&key!=='last')return;
   let text=pick(chatter[key],rand);for(const k in vars)text=text.replaceAll('{'+k+'}',vars[k]);
   race.radio={text,who:who||'earl',left:hold}
 };
 const ev=(type,o={})=>race.events.push({type,...o});

 // ---- boost and scoring
 const fill=(r,v)=>{const was=r.boost;r.boost=clamp(r.boost+v);if(was<1&&r.boost>=1)ev('boostFull',{rider:r})};
 function reward(r,name,points,grade,extra=''){
   const same=name===r.last;r.repeat=same?r.repeat+1:0;r.last=name;
   r.combo=r.comboLeft>0?min(8,r.combo+(same?0:1)):1;r.comboLeft=9;
   const total=Math.round(points*(1+.25*(r.combo-1))*max(.35,1-.25*r.repeat)/10)*10;
   r.score+=total;r.tricks++;fill(r,.12+total/3600);
   if(!r.bestTrick||total>r.bestTrick.points)r.bestTrick={name,points:total};
   r.call={text:name,sub:extra||(r.combo>1?'x'+r.combo+' combo':''),points:total,grade,age:0};
   return total
 }
 function landed(r,e){
   if(e.airTime<.28&&!e.trick)return;
   r.airBest=max(r.airBest,e.airTime);
   const label=[e.flip?(abs(e.flip)>=720?abs(e.flip)/360+'x ':'')+(e.flip>0?'Backflip':'Front flip'):'',e.spin?abs(e.spin)+'':'',...e.grabs.map(g=>names[g])].filter(Boolean).join(' ');
   if(e.grade==='crash')return;
   const grade={stomped:'STOMPED',heavy:'CLEAN','back-seat':'SKETCHY'}[e.grade],k={stomped:1.25,heavy:1,'back-seat':.5}[e.grade];
   let points=0;
   if(label){points=(abs(e.spin)/180*160+abs(e.flip)/360*520+(e.grab?160+min(e.grabTime,2)*160:0)+e.airTime*110)*k;points=reward(r,label,points,grade)}
   else if(e.airTime>1.15){points=reward(r,e.airTime>2.2?'Huge air':'Big air',e.airTime*90*k,grade)}
   ev('land',{rider:r,grade,points,impact:e.impact,airTime:e.airTime});
   if(r.human&&e.airTime>2.1&&rand()<.5)say('bigair','earl',{p:r.short})
 }
 // ---- rails
 const spot={};
 function rail(r,input,dt){
   const s=r.s;
   if(s.grind){
     const g=s.grind,q=g.rail;
     g.t+=dt;const t=railAt(q,s.d,spot),len=hypot(1,spot.sx,spot.sy);
     g.speed=clamp(g.speed+(-spot.sy/len*8.2-.25+(r.boosting?7:0))*dt,7,TOP);
     s.d+=g.speed/len*dt;railAt(q,s.d,spot);
     s.x=spot.x;s.y=spot.y;s.heading=Math.atan(spot.sx);s.speed=g.speed;s.pitch=Math.atan(spot.sy);
     setVelocity(s,g.speed/len*hypot(1,spot.sx),g.speed*spot.sy/len);
     const steer=clamp(input.steer||0,-1,1),need=L.balance*(r.human?1:0);
     g.balance+=(g.drift*need*(.45+g.t*.35)+steer*1.9-g.balance*(1.6-need*.9))*dt;
     if(g.t>g.flip){g.flip=g.t+.7+rand()*.8;g.drift=(rand()<.5?-1:1)*(.6+rand()*.6)}
     g.style=clamp(g.style+((input.spin||0)*3.5)*dt,-1,1);
     s.skid+=(g.style*1.4+g.balance*.18-s.skid)*min(1,10*dt);s.edge=g.balance*.55;s.crouch=max(.35,s.crouch);
     s.compression*=.92;s.height=max(0,s.y-height(s.x,s.d));s.dx=0;s.dd=spot.sy;s.grounded=true;s.surface='ice';s.depth=0;s.spray=0;s.airTime=0;
     r.flow+=dt;fill(r,dt*.13);
     const off=abs(g.balance)>1.05,end=s.d>=q.to-.05,hop=g.held&&!input.jump;
     g.held=!!input.jump;
     if(off||end||hop){
       const pts=Math.round((90+g.t*230)*(abs(s.skid)>.7?1.35:1));
       s.grind=null;s.surface='powder';r.railUsed=q.id;
       ev('grindOff',{rider:r});
       if(off&&r.human&&!L.assist){crash(s,'balance');return}
       reward(r,(abs(s.skid)>.7?'Boardslide ':'50-50 ')+q.name,pts,g.t>1.1?'STOMPED':'CLEAN');
       s.skid=0;takeoff(s,hop?4.6:1.1);s.x+=off?sign(g.balance)*.4:0;
     }
     return true
   }
   if(s.crashed||r.done!=null)return;
   for(const q of rails){
     if(s.d<q.from-2.6||s.d>q.to-5||r.railUsed===q.id)continue;
     const t=railAt(q,s.d,spot),side=abs(s.x-spot.x),dy=s.y-spot.y;
     const reach=1.05+.75*L.assist*(r.human?1:.5);
     if(side>reach)continue;
     const drop=s.vy<spot.sy*s.vd+.6;
     // Easy: roll at the end of a rail and the board hops on by itself.
     if(!s.grounded&&dy<1.15&&dy>-.5&&drop||s.grounded&&s.assist>.4&&s.d<q.from+1&&s.speed>7){
       if(s.d<q.from)s.d=q.from+.05;
       s.grind={rail:q,t:0,speed:max(9,s.speed),balance:clamp((s.x-spot.x)*.3,-.4,.4),drift:rand()<.5?-.7:.7,flip:.8,held:!!input.jump,style:clamp(Math.sin(s.spin||0),-1,1)};
       s.spin=s.flip=s.spinRate=s.flipRate=0;s.grab=s.trick='';s.grabMix=s.grabTime=0;s.grabs=[];s.grounded=true;s.timeSinceLand=0;s.compression=.5;
       ev('grindOn',{rider:r});if(r.human&&rand()<.35)say('grind','earl',{p:r.short});
       return true
     }
   }
 }
 // ---- rivals
 function lineFor(r){
   // Rivals pick a line at the top, then drift back together below the cliffs.
   if(r.habit.now==null)r.habit={...r.habit,now:kind==='race'?r.habit.line:0};
   return lines[r.habit.now]
 }
 function drive(r,dt){
   const s=r.s,lead=race.views.reduce((a,b)=>a.s.d>b.s.d?a:b),gap=s.d-lead.s.d;
   const base=L.rival[0]+(L.rival[1]-L.rival[0])*r.mood;
   let pace=base*r.habit.pace*(r.ally?1.02:1);
   if(r.ally)pace+=clamp((lead.s.d+9-s.d)*.12,-4,6);
   else pace+=gap<0?min(7,Math.max(0,-gap-[14,0,0][level])*.07)*L.chase*2:-clamp((gap-L.lead)*.12,0,7);
   s.power=1+clamp(gap<-8?-gap*.006:0,0,.3)*(r.ally?1.3:L.chase*1.3)+(gap<L.lead?[0,.05,.14][level]:0);
   const input=autopilot(s,lineFor(r),{speed:pace,noise:r.habit.noise,seed:r.habit.seed+seed%5,tricks:true});
   if(kind==='race'&&s.t<2)input.lean=1;
   input.boost=(r.boost>.45&&gap<[-30,-12,6][level]&&s.grounded||r.boosting&&r.boost>.08&&gap<L.lead)&&!s.grind;
   return input
 }
 const nearest=s=>lines[[0,1,2].reduce((a,b)=>abs(lineX(a,s.d)-s.x)<abs(lineX(b,s.d)-s.x)?a:b)];
 function recover(r){
   const s=r.s,t=s.t,d=min(FINISH-4,s.d+2);
   // back on the nearest suggested line, but not across the hill
   const near=[0,1,2].map(i=>lineX(i,d)).reduce((a,b)=>abs(a-s.x)<abs(b-s.x)?a:b);
   const x=abs(near-s.x)<14?near:s.x+clamp(near-s.x,-14,14),keep={assist:s.assist,switch:false};
   const fresh=createState(x,d,11,lineHeading([0,1,2].reduce((a,b)=>abs(lineX(a,d)-x)<abs(lineX(b,d)-x)?a:b),d),true);
   Object.assign(s,fresh,keep,{t,invulnerable:2.4});r.stuck=0
 }
 // ---- the avalanche waits until the last third
 function slide(dt){
   const A=race.avalanche;if(kind!=='race'||A.spent&&!A.on)return;
   const up=race.views.filter(v=>v.done==null);if(!up.length){if(A.on){A.on=false;A.spent=true;ev('escaped')}return}
   const back=up.reduce((a,b)=>a.s.d<b.s.d?a:b),front=up.reduce((a,b)=>a.s.d>b.s.d?a:b);
   if(!A.on){
     if(front.s.d<610)return;
     A.on=true;A.d=min(back.s.d-95,front.s.d-95);A.v=12;A.power=0;ev('avalanche');race.glance=1.5;say('avalanche','ingrid',{},5);
     for(const v of race.views)v.call={text:'AVALANCHE',sub:'Ride!',points:0,grade:'',age:0}
   }
   const gap=back.s.d-A.d;
   A.power=min(1,A.power+dt*.5);A.x+=(back.s.x-A.x)*min(1,dt*.8);
   const top=L.avalanche+(gap>L.want*2?5:0);
   // It closes in on anyone who dawdles. A clean line with boost still outruns it.
   A.time=(A.time||0)+dt;const reach=level?L.want-A.time*[0,1.5,1.9][level]:max(10,L.want-A.time*1.8);
   const want=clamp(back.s.vd+(gap-reach)*.13,11,top);
   A.v+=(want-A.v)*min(1,dt*1.4);A.d+=A.v*dt;A.gap=max(0,gap);
   for(const v of up)if(A.d>v.s.d-1.5&&!v.s.crashed&&!v.buried){v.buried=true;v.s.grind=null;crash(v.s,'avalanche');v.boost*=.5;v.combo=0;v.boosting=false;ev('crash',{rider:v,reason:'avalanche'});A.d-=[75,62,48][level];A.v*=.55;A.time=0}
   if(A.d>front.s.d+40||A.d>1075){A.on=false;A.spent=true}
 }
 // ---- one physics tick for everyone
 function tick(inputs,dt){
   race.t+=dt;
   for(const r of race.riders){
     const s=r.s;let input;
     if(r.done!=null){input={brake:s.d>FINISH+4?1:.15,steer:s.d>FINISH+6?(r.player>=0?.35:sign(s.x||1)*.4):0};s.boosting=r.boosting=false;if(s.speed<.6){s.events.length=0;s.t+=dt;s.timeSinceLand+=dt;continue}}
     else input=r.human?race.glance>0?{...autopilot(s,nearest(s),{speed:30,tricks:false}),boost:false}:inputs[r.player]||{}:drive(r,dt);
     // boost
     const wants=input.boost&&!s.crashed&&r.done==null;
     if(wants&&!r.boosting&&r.boost>.06){r.boosting=true;ev('boost',{rider:r})}
     if(r.boosting&&(!wants||r.boost<=0)){r.boosting=false;if(r.boost<=0)ev('boostEmpty',{rider:r})}
     if(r.boosting)r.boost=max(0,r.boost-dt*L.boost);
     s.boosting=r.boosting;
     if(r.human&&L.assist===1&&!r.boosting)fill(r,dt*.018);
     r.comboLeft=max(0,r.comboLeft-dt);if(!r.comboLeft)r.combo=0;
     if(!rail(r,input,dt)){
       if(r.human&&s.assist&&s.grounded&&!s.crashed){
         // Easy keeps the board pointed down the hill when the stick is released
         const away=s.heading;if(!input.steer&&abs(away)>.12)input={...input,steer:clamp(-away*.8,-.5,.5)*s.assist}
       }
       step(s,input,dt,!r.human);
     }else{s.t+=dt;s.timeSinceLand+=dt;if(!s.grind){}}
     for(const e of s.events){
       if(e.type==='takeoff')ev('takeoff',{rider:r,big:e.speed>15});
       else if(e.type==='land')landed(r,e);
       else if(e.type==='crash'){r.boosting=false;r.combo=0;ev('crash',{rider:r,reason:e.reason});if(r.human&&rand()<.6)say('crash','earl',{p:r.short})}
     }
     if(r.human&&s.grabMix>.9&&!r.held){r.held=true;ev('grab',{rider:r})}else if(!s.grabMix)r.held=false;
     if(s.crashed&&s.crashTime>(r.human?(r.buried?1.9:L.recover):1.1)){recover(r);r.buried=false}
     if((s.speed<1||!r.human&&s.vd<3.5)&&s.grounded&&!s.crashed&&race.t>3&&r.done==null){r.stuck+=dt;if(r.stuck>(r.human?2:1))recover(r)}else r.stuck=0;
     if(abs(s.x)>330&&s.grounded&&r.done==null&&!s.crashed){s.x-=sign(s.x)*dt*4}
     r.topSpeed=max(r.topSpeed,s.speed);r.progress=clamp(s.d/FINISH);
     if(r.done==null&&s.d>=FINISH){s.grind=null;r.done=race.t;ev('finish',{rider:r})}
   }
   // riders shoulder past each other
   const R=race.riders;for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){
     const a=R[i].s,b=R[j].s,dx=b.x-a.x,dd=b.d-a.d,dist=hypot(dx,dd);
     if(dist<1.15&&abs(a.y-b.y)<1.2&&!a.crashed&&!b.crashed&&!a.grind&&!b.grind){const p=(1.15-dist)*.5,n=dist>.01?dx/dist:1;a.x-=n*p*.5;b.x+=n*p*.5;if(!R[i].bump||race.t-R[i].bump>1){R[i].bump=race.t;ev('bump',{rider:R[i],other:R[j]})}}
     // ride close behind someone for a tow
     else if(dist<13&&abs(dx)<1.7){const back=dd>0?R[i]:R[j];if(back.human)fill(back,dt*(R[i].ally||R[j].ally?.075:.045))}
   }
   slide(dt)
 }
 function places(){
   const was=new Map(race.riders.map(r=>[r,r.place]));
   const order=[...race.riders].sort((a,b)=>a.done!=null||b.done!=null?(a.done??1e9)-(b.done??1e9):b.s.d-a.s.d);
   order.forEach((r,i)=>{r.place=i+1;const n=order[i-1];r.gapAhead=n&&r.done==null&&n.done==null?(n.s.d-r.s.d)/max(6,r.s.vd):null});
   if(race.t<4||kind!=='race')return;
   for(const v of race.views)if(v.done==null&&was.get(v)!==v.place){
     const up=v.place<was.get(v),o=order[up?v.place:v.place-2];if(!o)continue;
     ev(up?'pass':'passed',{rider:v,other:o});
     if(!o.human&&!o.ally&&rand()<.45)say(up?'pass':'passed','earl',{p:v.short,a:o.short})
   }
 }
 const seen=new Set();
 function flags(){
   const lead=race.views.reduce((a,b)=>a.s.d>b.s.d?a:b).s.d;
   for(const [d,key,who] of [[470,'ridge','gus'],[930,'last','earl']])if(lead>d&&!seen.has(key)&&kind==='race'){seen.add(key);say(key,who)}
 }
 function result(){
   const row=r=>({id:r.id,name:r.name,player:r.player,place:r.place,of:race.riders.length,time:r.done??race.t,score:r.score,bestTrick:r.bestTrick,topSpeed:r.topSpeed,airBest:r.airBest,tricks:r.tricks});
   const per=race.views.map(row),best=per.reduce((a,b)=>kind==='tricks'?a.score>=b.score?a:b:a.place<=b.place?a:b);
   const marks=[[3500,8000,15000],[6000,13000,24000],[9000,20000,36000]][level];
   const medal=kind==='tricks'?marks.filter(m=>best.score>=m).length:kind==='race'?max(0,4-best.place):0;
   return {...best,level,kind,story,two,perPlayer:per,medal,order:[...race.riders].sort((a,b)=>a.place-b.place).map(row)}
 }
 let carry=0;
 race.update=(inputs,dt)=>{
   race.events.length=0;
   if(race.radio&&(race.radio.left-=dt)<=0)race.radio=null;
   for(const v of race.views)if(v.call&&(v.call.age+=dt)>2.6)v.call=null;
   if(race.phase==='countdown'){
     const a=Math.ceil(race.count);race.count-=dt;const b=Math.ceil(race.count);
     if(b!==a&&b>0&&b<=3)ev('countdown',{n:b});
     if(race.count<=0){race.phase='ride';ev('go');say('start','earl');for(const r of race.riders){r.s.speed=5.5;setVelocity(r.s,5.5*cos(r.s.pitch),5.5*sin(r.s.pitch))}}
     else return
   }
   // a slow glance over the shoulder when the hill lets go
   if(race.glance>0){race.glance-=dt;dt*=.42}
   carry=min(carry+dt,.1);
   while(carry>=STEP){carry-=STEP;tick(inputs,STEP);race.onTick?.(STEP);for(const r of race.riders)r.s.events.length=0}
   places();flags();
   if(race.phase==='ride'){
     const done=race.views.filter(v=>v.done!=null);
     if(done.length===race.views.length||done.length&&race.t-done[0].done>45)race.phase='done'
   }else if(race.phase==='done'){race.after+=dt;race.result??=result()}
 };
 return race
}
