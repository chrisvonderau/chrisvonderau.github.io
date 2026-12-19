function textAt(t,x,y,s=16,c=ice,align='left',face='Face',g=ctx){
 g.font=(face==='monospace'?'bold ':'')+s+'px '+face;g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)
}
function line(x,y,x2,y2,c,w=1,g=ctx){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}
function circle(x,y,r,c,fill=false,w=1,g=ctx){g.beginPath();g.arc(x,y,r,0,TAU);if(fill){g.fillStyle=c;g.fill()}else{g.lineWidth=w;g.strokeStyle=c;g.stroke()}}
function panel(x,y,w,h,c='#06141dde',r=5,g=ctx){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
function arrow(x,y,angle,size,c,g=ctx){
 g.save();g.translate(x,y);g.rotate(angle);g.fillStyle=c;g.beginPath();g.moveTo(0,-size);g.lineTo(size*.74,size*.73);g.lineTo(0,size*.4);g.lineTo(-size*.74,size*.73);g.closePath();g.fill();g.restore()
}
function gradient(x,y,w,h,from,to){let a=ctx.createLinearGradient(0,y,0,y+h);a.addColorStop(0,from);a.addColorStop(1,to);ctx.fillStyle=a;ctx.fillRect(x,y,w,h)}
function cameraGlass(W,H){
 let t=game.t,r=rng(9934),cab=game.cam===1&&!game.track;
 let count=cab?158:35;
 for(let i=0;i<count;i++){
 let x=r()*W,y=((r()+t*(.038+r()*.13))%1)*H,w=.54+r()*2.36;
 if(cab){
 let cleared=false;
 for(let j=0;j<2;j++){
  let dx=x-W*(.32+j*.42),dy=H*.886-y,a=atan(dx,dy),r=Math.hypot(dx,dy)/H;
  if(r>.17&&r<.543&&a>-1.18&&a<.68){
   let pass=(a+1.18)/1.86,phase=(t*6)%TAU,alpha=Math.acos(clamp(1-2*pass,-1,1));
   let since=Math.min((phase-alpha+TAU)%TAU,(phase+alpha)%TAU)/6;
   if(since<.43+i%8*.044)cleared=true
  }
 }
 if(cleared)continue
 }
 ctx.beginPath();ctx.ellipse(x,y,w,w*1.39,-.28,0,TAU);ctx.fillStyle='#13242c38';ctx.fill();line(x,y+w,x+w*.6,y+w*.76,'#ebffff76',.65)
 }
 if(!cab)return;
 ctx.save();ctx.fillStyle='#0b161d';
 for(let j of [-1,1]){
 ctx.save();if(j>0){ctx.translate(W,0);ctx.scale(-1,1)}ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W*.14,0);ctx.lineTo(W*.007,H*.82);ctx.lineTo(0,H);ctx.fill();
 line(W*.14,0,W*.007,H*.82,'#34424a',6);ctx.restore()
 }
 gradient(0,0,W,110,'#081118f9','#06131b00');
 let sw=sin(t*6-1.55)*.5+.5;
 for(let j=0;j<2;j++){
 let x=W*(.32+j*.42),y=H*.886,a=-1.24+sw*1.8;
 let tx=x+sin(a)*H*.312,ty=y-cos(a)*H*.312;
 line(x,y,tx,ty,'#111b20',6);line(tx-sin(a+.41)*H*.23,ty+cos(a+.41)*H*.23,tx+sin(a+.41)*H*.239,ty-cos(a+.41)*H*.239,'#10181c',7)
 }
 ctx.beginPath();ctx.moveTo(0,H*.77);ctx.quadraticCurveTo(W*.5,H*.703,W,H*.77);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fillStyle='#20292f';ctx.fill();
 gradient(0,H*.77,W,H*.23,'#212932','#060b10');
 line(0,H*.77,W,H*.77,'#515b5f',2);let x=W*.413;
 let hood=W*.7;
 panel(hood-100,H*.806,200,H*.21,'#06161c',12);
 panel(hood-86,H*.826,172,H*.181,'#112b34',5);
 textAt('WX     /     CAPE FEAR',hood,H*.854,15,mint,'center');
 for(let j=0;j<51;j++){
 let q=clamp(.28+.16*sin(t*1.24+j*.23)+.135*sin(j*3.2+t)+game.risk*.4);
 line(hood-76+j*3,H*.946,hood-76+j*3,H*.946-H*.071*q,q>.64?amber:mint,2)
 }
 textAt(game.gust+' MPH     '+game.count+' / 3  PROBES',hood,H*.97,14,ice,'center');
 circle(x,H*1.147,H*.342,'#080e13',false,33);circle(x,H*1.147,H*.366,'#41494b',false,3);
 for(let j of [-1,1]){
 let a=x+j*52,b=H*.935;circle(a,b,44,'#080f13',true);circle(a,b,44,'#70787b',false,2);
 for(let i=-12;i<=12;i++){let d=i*.18;line(a+sin(d)*34,b-cos(d)*34,a+sin(d)*40,b-cos(d)*40,i>8?red:ice,1.6)}
 let angle=(j===-1?abs(car.v%12)/12:abs(car.v)/57)*4-2.12;
 line(a,b,a+sin(angle)*35,b-cos(angle)*35,'#ff622a',2.4);circle(a,b,4,'#ccc',true)
 }
 ctx.restore()
}
function radar(g,cx,cy,r,wide=false,report=false){
 let s=game,p=car,centerZ=wide?-90:p.z,centerX=wide?-50:p.x,scale=wide?r/1130:r/355;
 let xy=o=>[(o.x-centerX)*scale,(o.z-centerZ)*scale],sweep=(clock*1.34)%TAU;
 g.save();g.translate(cx,cy);
 if(wide){panel(-r*.74,-r,r*1.48,r*2,'#091d24',6,g);g.beginPath();g.rect(-r*.74,-r,r*1.48,r*2);g.clip()}
 else{circle(0,0,r,'#071a22ec',true,1,g);g.beginPath();g.arc(0,0,r,0,TAU);g.clip();g.rotate(-p.h)}
 for(let i=1;i<=5;i++){circle(0,0,r*i/5,'#b4e5dd28',false,.8,g)}
 for(let i=-5;i<=5;i++){line(-r,i*r/5,r,i*r/5,'#9be0d421',.7,g);line(i*r/5,-r,i*r/5,r,'#9be0d421',.7,g)}
 for(let lane of [0,offset]){
 g.strokeStyle='#8faaaa';g.lineWidth=wide?4:3;g.beginPath();
 for(let z=950;z>=-1150;z-=10){let [x,y]=xy(positionAt(z,lane));g.lineTo(x,y)}g.stroke()
 }
 for(let z of junctions)line(...xy(positionAt(z)),...xy(positionAt(z,offset)),'#8faaaa',3,g);
 if(mission.kind>=5)for(let z=944;z>-1150;z-=12)if(floodAt(z)>.44)line(...xy(positionAt(z)),...xy(positionAt(z-12)),'#4cbdff',4,g);
 if(s.feed.length>1){
 let len=report?Math.max(1,Math.floor(clamp(((clock-s.playback)%10)*.12)*s.feed.length)):s.feed.length;
 for(let j=0;j<(report?2:1);j++){g.strokeStyle=j?'#ff7963':ice;g.lineWidth=2;g.beginPath();
 for(let i=0;i<len;i++){let f=s.feed[i];g.lineTo(...xy(j?{x:f.cx,z:f.cz}:f))}g.stroke();
 if(report&&len>0){let f=s.feed[len-1];circle(...xy(j?{x:f.cx,z:f.cz}:f),6,j?red:ice,true,1,g)}
 }
 }
 if(!report){
 g.setLineDash([4,4]);g.beginPath();g.moveTo(...xy(p));let to=s.spot.pin||destination();for(let v of routeTo(to))g.lineTo(...xy(v));
 g.strokeStyle=s.spot.pin?'#a8bafa':amber;g.lineWidth=2;g.stroke();g.setLineDash([]);
 let prev=s.cell;
 for(let i=2;i<=s.horizon;i+=2){let next=pathAt(s.t+i);line(...xy(prev),...xy(next),'#fb887597',(21-s.count*4)*(wide?1:.72),g);circle(...xy(next),1.3,red,true,1,g);prev=next}
 }
 if(!report)for(let cell of s.twin?[s.cell,s.satellite]:[s.cell]){
 let [x,y]=xy(cell),rr=(mission.kind>=5?346:210)*scale*(cell===s.cell?1:.62);
 let flood=g.createRadialGradient(x,y,0,x,y,rr);
 for(let [n,c] of [[0,'#ff3441eb'],[.29,'#f54831b5'],[.52,'#ff9a2e91'],[.74,'#fcff5671'],[1,'#2fec8e00']])flood.addColorStop(n,c);
 circle(x,y,rr,flood,true,1,g);circle(x,y,5,'#fff4e6',false,1.8,g);circle(x,y,2,red,true,1,g)
 }
 g.save();g.rotate(sweep);line(0,0,0,-r,'#7effd947',1.2,g);g.restore();
 for(let e of [...s.sites,s.exit]){
 let [x,y]=xy(e),a=e.i===3?(relayReady()?mint:'#b0babd'):e.done?'#9aaeb1':amber;
 if(!wide&&Math.hypot(x,y)>r-9){if(e!==destination())continue;let k=(r-10)/Math.hypot(x,y);x*=k;y*=k}
 g.save();g.translate(x,y);if(!wide)g.rotate(p.h);
 if(!report&&!e.done&&s.promising?.site===e){g.save();g.rotate(PI/4);g.strokeStyle=amber;g.lineWidth=2;let z=12+2*sin(clock*5);g.strokeRect(-z,-z,z*2,z*2);g.restore()}
 circle(0,0,wide?9:7,a,true,1,g);textAt(e.done?'✓':e.i===3?'R':e.i+1,0,0,wide?15:12,ink,'center','Face',g);g.restore()
 }
 if(s.spot.pin)circle(...xy(s.spot.pin),8,'#adbfff',false,3,g);
 if(!report&&crew&&(wide||s.spot.moved)){let [x,y]=xy(s.spot);line(x-10,y,x+10,y,'#b3bfff',2,g);line(x,y-10,x,y+10,'#b3bfff',2,g)}
 if(!report)arrow(...xy(p),p.h,10,ice,g);g.restore();
 if(!wide){circle(cx,cy,r,'#b2dfd392',false,1.5,g);textAt('N',cx-sin(p.h)*(r-12),cy-cos(p.h)*(r-12),12,mint,'center')}
}
function keycap(g,x,y,k,name){
 let sz=Math.max(22,k.length*8+13);panel(x,y-11,sz,22,'#dce8e9',4,g);textAt(k,x+sz*.5,y+1,14,ink,'center','Face',g);textAt(name,x+sz+7,y+1,15,'#eff6ef','left','Face',g);return x+sz+g.measureText(name).width+23
}
function drawHUD(){
 const g=game,p=car,r=ctx,t=g.t,fac=clamp(Math.min(scrW/1280,scrH/740),.45,1.55),W=scrW/fac,H=scrH/fac;
 r.clearRect(0,0,scrW,scrH);r.save();r.scale(fac,fac);
 if(g.track){showLens(W,H);r.restore();return}
 cameraGlass(W,H);gradient(0,0,W,151,'#020c17aa','#030e1900');gradient(0,H,W,-142,'#040b14a1','#04111d00');
 let s=destination(),probe=g.sites.find(o=>!o.done&&dist(o,p)<=g.deploy),d=dist(p,s),exit=s.i===3,
 route=routeTo(s),mid=route.find(o=>dist(p,o)>21)||s,forward=heading(p,mid),turn=ang(forward-p.h),spin=ang(heading(p,s)-p.h-g.look),rate=g.risk,ok=g.count>=g.need;
 let dir=abs(turn)<.39?'STRAIGHT':abs(turn)>2.43?'TURN BACK':turn<0?'LEFT':'RIGHT';
 let photoNeeded=needsPhoto();
 let cue=g.crossing||crossingPlan();
 if(cue&&cue.stage===0){turn=ang(heading(cue.a,cue.b)-p.h);dir=turn<0?'LEFT IN':'RIGHT IN';mid=cue.a}
 if(cue&&cue.stage===1){turn=ang(heading(cue.b,cue.end)-heading(cue.a,cue.b));dir=turn<0?'LEFT IN':'RIGHT IN';mid=cue.b}
 let mainText=exit?(photoNeeded?'Photo required':'Return to relay'):'Probe site 0'+(s.i+1);
 panel(27,26,277,86);panel(27,26,4,86,amber,1);
 textAt(free?'FREE CHASE':('CHASE '+pad(mission.id+1)+'    /    '+districts[mission.area].toUpperCase()),45,47,15,amber);
 textAt(free?'Explore the storm':ok&&!exit?'Bonus probe 0'+(s.i+1):ok?(photoNeeded?'Photograph storm':contract().west?'Reach inland relay':'Reach coast relay'):'Deploy '+g.need+' probe'+(g.need>1?'s':'')+(photoNeeded?' + photo':''),45,72,24);
 for(let i=0;i<3;i++)panel(45+i*34,93,29,5,i<g.count?mint:i<g.need?amber:'#516367',1);
 textAt(g.count+' / 3   ONLINE',155,96,13,'#bdcfce');
 panel(W-237,26,209,86);panel(W-221,40,61,25,g.risk>.6?red:amber,3);textAt(kinds[mission.kind],W-191,53,19,ink,'center');
 textAt(free?ms(t):ms(Math.ceil(g.limit-t)),W-43,55,25,!free&&g.limit-t<30?red:ice,'right','monospace');
 textAt('WIND  '+g.gust+' MPH',W-221,87,16,g.risk>.64?red:ice);
 textAt(metres(dist(p,g.cell)),W-43,87,16,ice,'right');
 panel(W/2-130,27,260,62,'#061720cb');
 arrow(W/2-102,57,turn,15,exit&&!photoNeeded?mint:amber);
 textAt(mainText.toUpperCase(),W/2-73,47,17,ice);textAt(dir+(dir.endsWith(' IN')?'  ':'  ·  ')+metres(dist(p,mid)),W/2-73,69,16,exit&&!photoNeeded?mint:amber);
 if(!g.track&&route.length===1&&abs(spin)<.84&&d<540){
 let v=new V(s.x,3.9+Math.min(d*.065,18),s.z).project(camera);
 if(v.z<1&&d>g.deploy){
 let x=clamp(W*(1+v.x)/2,40,W-40),y=clamp(H*(1-v.y)/2-34,148,H*.53),c=exit&&!photoNeeded?mint:amber;
 panel(x-36,y-31,72,26,ink,4);textAt(metres(d),x,y-17,17,ice,'center');
 r.save();r.translate(x,y+10);r.rotate(.785398);panel(-12,-12,24,24,c,3);r.restore();
 textAt(exit?'R':s.i+1,x,y+11,18,ink,'center');line(x,y+29,x,y+49,c,2)
 }}
 let msg=g.wet?'DEEP WATER':g.risk>.77?'EXTREME WINDS':g.flood>.6?'FLOODED ROAD':g.stuck>1?(usingPad?'↓ TO RECOVER':'T TO RECOVER'):g.lastSnap+1.55>t?(g.shot<g.shotValue?'BEST KEPT   $'+g.shotValue:'PHOTO SAVED   $'+g.shot):g.measure>0?'PROBE ONLINE    +9s':g.danger?'CORE AHEAD   '+g.danger+'s':g.routeAlert>t?'CROSSING REROUTED':'';
 if(msg){let c=msg.startsWith('PROBE')||msg.startsWith('CROSSING')||msg.includes('$')?mint:red;panel(W/2-101,100,202,29,c,2);textAt(msg,W/2,115,17,ink,'center')}
 networkPanel(g,W,H);crossingDisplay(W,H);
 if(!g.track&&photoNeeded&&ok){panel(27,120,277,35,ink,3);textAt(usingPad?'CLICK RS   /   Y   PHOTO   $100+':'V   LOCK    /    P   PHOTO   $100+',43,138,16,amber)}
 let y0=H-108;
 let armable=withinReach();
 if(probe||armable){
 probe=probe||armable;
 panel(W/2-148,H*.53,296,48,amber,4);textAt(g.arm?'ARMED    /    DRIVE THROUGH':(usingPad?'A':'SPACE')+(dist(p,probe)>g.deploy?'    ARM PROBE 0':'    DEPLOY PROBE 0')+(probe.i+1),W/2,H*.53+25,23,ink,'center')
 }else if(g.t<6&&abs(p.v)<.86){
 panel(W/2-131,H*.53,262,47,amber,4);textAt(usingPad?'RT    /    ACCELERATE':'W   /   ↑     ACCELERATE',W/2,H*.53+24,22,ink,'center')
 }
 if(radio&&radio.until>t&&W>740){
 let w=Math.min(W-493,555);r.font='19px Face';let s=radio.line.split(' '),rows=[''];for(let v of s){let q=rows.length-1;if(r.measureText(rows[q]+v).width>w-42)rows.push(v+' ');else rows[q]+=v+' '}
 y0=H-86-(rows.length-1)*22;
 panel(W/2-w/2,y0-25,w,54+(rows.length-1)*22,'#07161ce5');
 let x=W/2-w/2+16;textAt('◖))   '+radio.who+'    /    RADIO  04',x,y0-9,14,mint);
 rows.forEach((s,i)=>textAt(s,x,y0+13+i*22,18,ice))
 }
 if(crew){panel(21,H-369,214,352,'#091a20ed');textAt('02   /   SPOTTER',39,H-346,16,'#b9c7ff');radar(r,127,H-192,133,true);textAt('A  PROBE    X  PIN    Y  PHOTO',36,H-39,14,ice)}
 else{radar(r,129,H-130,97);panel(72,H-46,113,23,ink,3);textAt('RADAR    +'+g.horizon+'s',128,H-34,14,mint,'center')}
 let x=W-136,y=H-113;panel(W-238,H-152,210,126,'#05131de3');
 r.font='italic 66px Face';r.fillStyle=ice;r.textAlign='right';r.fillText(pad(Math.round(abs(p.v)*2.237)),x+13,y+2);
 textAt('MPH',x+26,y+12,16,'#b4c4c9');textAt(p.v<-.3?'R':p.v<.36?'N':'D'+Math.min(6,1+Math.floor(p.v/9)),x+28,y-12,20,amber);
 for(let i=0;i<2;i++){let amount=i?p.boost/100:p.hp/p.armor,yy=y+39+22*i;
 textAt(i?'BOOST':'TRUCK',x-84,yy,13,'#d2e3e1');panel(x-37,yy-3,124,6,'#405155',1);panel(x-37,yy-3,amount*124,6,i?amber:amount<.3?red:mint,1)}
 let keys=usingPad?[['A','Probe'],['X','View'],['Y','Photo'],['VIEW','Radar'],['☰','Pause']]:[['SPACE','Probe'],['C','View'],['P','Photo'],['TAB','Radar'],['ESC','Pause']];
 if(ok&&g.count<3&&!probe&&!armable)keys[0]=[usingPad?'B':'E',exit?'More probes':'Relay'];
 keys.splice(2,0,[usingPad?'RS':'V','Lock']);
 if(W>1010&&g.cam!==1){let w=keys.reduce((a,[k,v])=>{r.font='15px Face';return a+Math.max(22,k.length*8+13)+r.measureText(v).width+23},0);
 let x=W/2-w/2+8;for(let [k,v] of keys)x=keycap(r,x,H-32,k,v)}
 if(g.spot.pin){let pin=g.spot.pin;panel(W-227,122,199,40,'#131736df');arrow(W-205,142,ang(heading(p,pin)-p.h),10,'#c0c5ff');textAt('PIN    '+metres(dist(pin,p)),W-182,142,18,'#c0c5ff');if(dist(p,pin)<17)g.spot.pin=null}
 if(g.hit>0){gradient(0,0,W,100,'rgba(255,50,13,'+g.hit*.57+')','#ff320000')}
 if(g.flick>0&&profile.flash){r.fillStyle='rgba(255,255,255,'+g.flick*1.54+')';r.fillRect(0,0,W,H)}
 r.restore()
}
