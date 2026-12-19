// Continuous contour rings. Each cross section gives forward distance, elevation, half width and depth.
function flesh(parent,mat,sections,n=16){
 let uv=[],xyz=[],ids=[],shade=[];
 let curve=new T.CatmullRomCurve3(sections.map(a=>V(a[0],a[1],a[2]))),depth=new T.CatmullRomCurve3(sections.map((a,i)=>V(i,a[3],0)));
 let steps=(sections.length-1)*3;
 for(let i=0;i<=steps;i++){
 let t=i/steps,p=curve.getPoint(t),r=depth.getPoint(t).y,d=curve.getTangent(t),l=hypot(d.x,d.y)||1;
 for(let j=0;j<=n;j++){let a=j*TAU/n,k=xyz.length/3,x=sin(a)*p.z,h=cos(a)*r;
 xyz.push(x,p.y+h*d.x/l,-p.x+h*d.y/l);uv.push(j/n,t);
 let belly=smooth(.15,.95,-cos(a)),tint=1-.17*cos(a);
 shade.push(tint+.58*belly,tint+.35*belly,tint+.21*belly);
 if(j&&i)ids.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }}
 return mesh(geo(xyz,ids,uv,shade),mat,parent)
}
function hide(hue){
 let map=texture(512,1024,(c,w,h)=>{let f=rng(hue+8);c.fillStyle='#a0977b';c.fillRect(0,0,w,h);
 for(let i=0;i<23;i++){let y=i*47+f()*28;for(let d of [1,-1]){
 c.fillStyle='rgba(31,30,19,'+(.18+.52*f())+')';c.beginPath();c.moveTo(d>0?0:w,y);c.lineTo(d>0?0:w,y+32);c.quadraticCurveTo(d>0?65:w-65,y+25,(d>0?0:w)+d*(70+f()*115),y+f()*65);c.fill()}}
 for(let i=0;i<37000;i++){let x=f()*w,y=f()*h,r=f()*3+.7;c.fillStyle=f()>.49?'#211d1742':'#f0dfa039';c.beginPath();c.ellipse(x,y,r*.82,r,f(),0,TAU);c.fill()}},true);
 return material(hue,null,{map,bumpMap:map,bumpScale:.1,side:T.DoubleSide,vertexColors:true})
}
function animal(kind,x,z,scale,hue){
 let root=group(),core=group(root),skin=hue,details=skin.clone();details.vertexColors=false;details.side=T.FrontSide;
 let herb=kind==='sauropod',rap=kind==='raptor',pred=!herb;
 let legs=[],bodygroup=group(core);
 flesh(bodygroup,skin,herb?[[-2,2.66,.06,.1],[-1.45,2.73,.89,1.08],[-.5,2.76,1.24,1.4],[.47,2.72,1.12,1.29],[1.32,2.85,.68,.91],[2.44,3.98,.44,.55],[3.14,5.72,.34,.42],[3.55,7,.26,.29],[3.97,7.24,.18,.17]]:[[-1.45,2.57,.25,.28],[-.88,2.66,.52,.54],[-.2,2.6,.74,.91],[.83,2.58,.79,.89],[1.48,2.76,.64,.69],[2,3.23,.46,.57],[2.52,3.45,.38,.46],[2.84,3.42,.14,.21]]);
 let tail=group(core,0,herb?2.73:2.67,herb?1.34:.73);
 flesh(tail,skin,[[-(herb?7.6:5.5),.6,.008,.01],[-4.1,.04,.11,.14],[-3,-.18,.21,.22],[-1.5,-.15,.33,.38],[-.6,-.04,.48,.5],[.25,.03,herb?.75:.61,herb?.92:.61]],12);
 let head=group(core,0,herb?7.23:3.44,herb?-3.86:-2.35),jaw=group(head,0,-.24,-.06);
 if(herb)head.scale.setScalar(.55);if(rap)head.scale.set(.72,.78,.9);
 flesh(head,skin,[[-.29,.03,.18,.18],[0,.07,.49,.55],[.39,.14,.52,.52],[.76,.04,.42,.4],[1.26,.02,.36,.29],[1.59,-.05,.28,.23],[1.66,-.14,.05,.07]]);
 flesh(jaw,skin,[[0,.03,.37,.23],[.44,-.08,.42,.22],[1.03,-.14,.33,.16],[1.49,-.1,.23,.12],[1.55,-.05,.05,.03]],12);
 let black=flat(0x151210),gold=flat(0xb88535),tooth=material(0xc4b795),gum=material(0x613c32);
 oval(jaw,gum,0,-.006,-.87,.34,.064,.65);
 for(let s of [-1,1]){
 oval(head,details,s*.44,.37,-.44,.16,.19,.34).rotation.x=.27;
 oval(head,black,s*.51,.22,-.51,.07,.115,.11);
 oval(head,gold,s*.568,.226,-.54,.033,.046,.049);oval(head,black,s*.594,.23,-.55,.023,.036,.028);
 oval(head,black,s*.31,.071,-1.37,.03,.049,.086);
 if(pred)for(let k=0;k<10;k++){let j=.48+k*.112,w=.429-.16*k/9;
 cyl(head,tooth,s*w,-.34,-j,.049,.005,.14+.11*abs(cos(k*1.67)),5);
 cyl(jaw,tooth,s*(w-.052),.024,-j,.004,.04,.134,5)}
 for(let pair of herb?[-1,1]:[0]){
 let hip=group(root,s*(herb?.68:.51),herb?2.68:2.54,herb?pair*1.12:.03),knee=group(hip,0,-1.03,herb?0:-.48),heel=group(knee,0,-.87,herb?0:.72),foot=group(heel,0,-.51,herb?0:-.19);
 let w=herb?.44:.39;oval(hip,details,0,-.37,herb?0:-.21,w,1,herb?.5:.62).rotation.x=herb?0:.36;
 rod(hip,details,[0,-.41,herb?0:-.19],knee.position.toArray(),w,.29);
 rod(knee,details,[0,0,0],heel.position.toArray(),.31,herb?.31:.17);oval(knee,details,0,-.28,herb?0:.21,.29,.66,.3).rotation.x=herb?0:-.65;
 rod(heel,details,[0,.1,0],foot.position.toArray(),herb?.33:.15,herb?.32:.16);
 oval(foot,details,0,herb?-.07:0,-.12,herb?.38:.23,herb?.19:.145,herb?.47:.36);
 for(let i=-1;i<=1;i++){rod(foot,herb?details:skinClaw,[i*.085,-.03,-.16],[i*.22,-.094,herb?-.48:-.66],.098,.016,6)}
 legs.push({hip,knee,heel,foot,phase:PI*(s>0?1:0)+pair*1.24})}
 if(pred){let elbow=[.62*s,1.92,-1.49],hand=[s*.59,rap?1.81:1.91,rap?-2.38:-1.91];rod(core,details,[s*.47,2.61,-1.35],elbow,.21,.096);rod(core,details,elbow,hand,.1,.087);for(let j of [-1,1])rod(core,skinClaw,hand,[hand[0]+j*.094,1.77,hand[2]-.19],.053,.01)}
 }
 root.scale.setScalar(scale);let b={kind,root,core,head,jaw,legs,tail,x,z,x0:x,z0:z,herb,rap,scale,yaw:rand(0,TAU),phase:rand(0,TAU),alert:0,delay:0,speed:0,escape:0,call:0,track:0,id:beasts.length};mergeParts(root);
 // A broad contact shadow anchors the feet in the low graphics mode, too.
 let shadow=mesh(geom('footshade',()=>new T.PlaneGeometry(1,1)),flat(0x100e05,{map:maps.halo,transparent:true,opacity:.66,depthWrite:false}),root,0,.093,0,false);
 shadow.rotation.x=-PI/2;shadow.scale.set(herb?5.3:3.5,herb?7.2:5,1);beasts.push(b);pose(b,0,0)
}
const skinClaw=material(0x342f25);
function pose(b,t,dt){
 let phase=b.phase+=dt*b.speed*1.78/b.scale,bob=sin(phase*2)*.048*clamp(b.speed),amp=clamp(b.speed/(b.herb?4:6));
 b.root.position.set(b.x,height(b.x,b.z),b.z);b.root.rotation.y=-b.yaw;
 b.core.position.y=bob+sin(t*1.7+b.id)*.037;b.core.rotation.z=sin(phase)*amp*.059;
 b.head.rotation.y=.13*sin(t*.92+b.id)+.07*sin(phase);
 b.head.rotation.x=.06*sin(t*1.8)+.03*sin(phase)+(b.call>.5?.13:0);b.tail.rotation.y=.12*cos(phase)+.13*sin(t*.77+b.id);
 b.jaw.rotation.x=b.herb?-.056:-.089-.035*sin(t*2)-(b.call>0?.44*sin(PI*clamp(b.call/1.3)):0);
 for(let l of b.legs){let a=phase+l.phase,advance=cos(a)*amp*.49,lift=max(0,sin(a))*amp;
 l.hip.rotation.x=advance;l.knee.rotation.x=-.68*lift;l.heel.rotation.x=-advance+.75*lift;
 l.foot.rotation.x=-lift*.08;l.hip.position.y=(b.herb?2.68:2.54)+bob-.11*amp}
}
function wildlife(){
 let h=hide(0xabc0a4),r=hide(0xd88952),a=hide(0x978765);
 for(let [x,z,s] of [[-11,74,1.41],[-21,69,1.02],[18,32,1.25],[39,37,.84],[43,29,1.17],[-36,-48,1.32],[-12,-31,.66]])animal('sauropod',x,z,s,h);
 for(let [x,z] of [[-18,34],[-8,31],[-76,-22],[-33,-36],[20,-28],[38,-37],[56,-43],[8,-60],[-27,-73]])animal('raptor',x,z,.42,r);
 animal('rex',10,-10,1.47,a);animal('rex',-67,23,1.28,a);
 let wingm=new T.MeshLambertMaterial({side:T.DoubleSide,color:0x402b21});
 for(let i=0;i<13;i++){
 let root=group(),wings=[];rod(root,wingm,[0,0,.9],[0,.08,-1],.1,.26);rod(root,wingm,[0,.13,-.93],[0,0,-1.9],.14,.008);
 for(let s of [1,-1])wings.push(mesh(geo([0,0,.65,0,0,-.61,1.3*s,.27,-.76,3.3*s,0,.25,1.65*s,0,.25],[0,1,2,0,2,4,4,2,3]),wingm,root));fauna.push({root,wings})}
}
function resetCreatures(){for(let b of beasts)Object.assign(b,{x:b.x0,z:b.z0,alert:0,escape:0,speed:0,delay:0,call:0,search:0,mode:"Roaming",track:0})}
function ai(dt,t){
 let level=[.58,1,1.23,1.33][game.difficulty];
 for(let p of players){p.danger=0;p.threat=null}
 for(let b of beasts){
 let p=players.reduce((a,c)=>dist(a,b)<dist(b,c)?a:c),d=dist(p,b);
 b.root.visible=d<(b.herb?86:58);if(!b.root.visible)continue;
 b.call=max(0,b.call-dt);b.delay-=dt;b.search=max(0,b.search-dt);b.escape-=dt;b.track-=dt;
 let goal={x:b.x0+16*sin(t*.091+b.id*3),z:b.z0+13*cos(t*.13+b.id*.45)},speed=b.herb?.86:b.rap?1.55:1.3;
 const rex=beasts.find(o=>o!==b&&o.kind==='rex'&&dist(b,o)<(b.herb?17:10));
 let signal=b.herb?null:lureOrFlare(b);
 if(b.herb){
 b.mode=b.escape>0?'Stampeding':'Grazing';if(rex||d<6&&p.run){b.escape=2.6;b.away=bearing(rex||p,b)}
 if(b.escape>0){goal={x:b.x+sin(b.away)*9,z:b.z-cos(b.away)*9};speed=5.3}
 }else{
 let target=null,closest=Infinity;
 for(let q of players){
 let range=dist(b,q);
 if(range<closest&&sensed(b,q,level)){target=q;closest=range}
 }
 if(target&&!signal&&b.escape<=0){if(b.alert<=0&&b.delay<=0){b.call=1.3;b.delay=1.38;if(closest<30){sample(b.rap?'bark_1':'roar1',.74);buzz(target,.45,250)}}b.alert=4;b.last={x:target.x,z:target.z}}
 b.alert=max(0,b.alert-dt);
 if(signal?.kind==='flare'||rex||b.z>72||dist(b,camp)<7&&game.stage>=3||b.z<-58&&abs(b.x)<22){
 b.away=bearing(signal?.kind==='flare'?signal:rex||(b.z>72?{x:b.x,z:92}:b.z<-58?portal:camp),b);b.escape=2.65;b.alert=0
 }
 if(b.escape>0){goal={x:b.x+sin(b.away)*15,z:b.z-cos(b.away)*15};speed=6}
 else if(signal){goal=signal;speed=dist(b,signal)>2?5:.06;b.alert=0}
 else if(b.alert>0){goal=b.last;speed=(b.rap?5.42:5.86)*(.65+.35*level);
 if(target&&b.rap&&closest>5){goal={x:target.x+sin(b.id*2.5)*3,z:target.z+cos(b.id)*3}}
 if(target&&closest<(b.rap?1.65:3.68)&&b.delay<0&&cos(bearing(b,target)-b.yaw)>.38){b.delay=2.4;b.call=1.3;hurt(target,(b.rap?19:39)*level,b)}
 }else if(b.search>0){goal=b.last;speed=b.rap?3.9:4.5}else if(!b.rap){let prey=beasts.find(o=>o.herb&&dist(o,b)<20);if(prey){goal=prey;speed=4.2}}
 b.mode=b.escape>0?'Fleeing':signal?'Distracted':b.alert>0?(target?'Hunting':'Searching'):b.search>0?'Investigating':'Roaming';
 for(let q of players)traceThreat(q,b);
 }
 if(isCave(b))goal={x:b.x0,z:b.z0};
 if(dist(b,goal)<.72)speed=0;b.speed=mix(b.speed,speed,decay(4,dt));b.yaw+=clamp(delta(bearing(b,goal)-b.yaw),-dt*(b.herb?.78:b.rap?4:2),dt*(b.herb?.78:b.rap?4:2));
 b.x+=sin(b.yaw)*b.speed*dt;b.z-=cos(b.yaw)*b.speed*dt;
 if(!b.herb&&b.z>73)b.z=73;circleBlock(b);pose(b,t,dt);
 if(d<25&&b.speed>.5&&b.track<0){b.track=b.rap?.66:.97;if(!b.rap){sample('footfall1',.62*(1-d/25),b.herb?.85:1);if(d<12){p.shake=max(p.shake,.03);buzz(p,.16,96)}}}
 }
 fauna.forEach(({root,wings},i)=>{let a=t*.084+i*2.3,r=44+5*i;root.position.set(sin(a)*r,27+8*sin(i)+2*cos(t*.37+i),cos(a)*r);root.rotation.y=a-PI/2;root.rotation.z=.23;wings.forEach((w,s)=>w.rotation.z=(s?-1:1)*(.12+.32*sin(3.1*t+i)*max(.05,sin(t*.6+i))))})
}
