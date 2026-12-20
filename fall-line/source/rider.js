// Tailored shell profiles, flexible limbs and a cambered twin tip.
function garment(key,rings,N=24){
 return geo(key,()=>{
 let a=[],b=[],uv=[];
 rings=[[rings[0][0],.0001,.0001],...rings,[rings[rings.length-1][0],.0001,.0001]];
 rings.forEach(([y,w,d,x=0],i)=>{
  for(let k=0;k<=N;k++){let u=k/N,r=u*TAU,l=1+.021*sin(r*8+y*6)+.012*cos(r*12-y*14);
   a.push(x+w*l*cos(r),y,d*l*sin(r));uv.push(u,y+.5);
   if(i&&k){let j=i*(N+1)+k;b.push(j-N-2,j-1,j,j-N-2,j,j-N-1)}
  }
 });return shaped(a,b,uv)
 })
}
function makeRider(ghost){
 let root=group(scene),pivot=group(root,0,.78,0),body=group(pivot,0,-.78,0),stance=group(body),coat=group(stance),head=group(coat,.04,.56,-.05);
 let orange=mat(shells[cfg.jacket],'cotton_jersey',10),dark=mat(0x131f2a,'denim_fabric',4),black=mat(0x0e151d),ice=mat(0x90fff6,'',33),white=mat(0xf8fcff),grey=mat(0x364554,'',10),lining=mat(0x303a46,'denim_fabric',4);
 let deck=geo('board',()=>{
  let a=[],u=[],b=[];
  for(let j=0;j<=64;j++){let z=(j-32)*.026,t=abs(z),h=pow(max(0,(t-.586)*4),2.15)*.075+.008*cos(z*4);
   let w=(.143+.036*t*t)*sqrt(max(.0005,1-pow(clamp((t-.706)/.126),2)));
   for(let [i,m] of [[-1,0],[1,0],[1,1],[-1,1]]){a.push(w*i,h+m*.021,z);u.push((i+1)*.5,j/64)}
   if(j)for(let k=0;k<4;k++){let f=j*4+k,g=j*4+(k+1)%4;b.push(f-4,g-4,g,f-4,g,f)}
  }return shaped(a,b,u)
 });
 mesh(body,deck,black,0,.022,0);mesh(body,deck,ice,0,.016,0,1.016,.74,1.005);
 for(let k of [-1,1]){
  for(let i=0;i<4;i++){let z=.52+.038*i;let q=box(body,0,.044+pow(max(0,(z-.586)*4),2)*.075,k*z,.274,.004,.024,i===0?white:orange);q.rotation.x=-k*max(0,z-.586)*2.3}
 }
 let jacket=mesh(coat,garment('shell',[[-.105,.04,.06],[-.097,.165,.211],[-.065,.176,.225],[-.044,.171,.216],[-.017,.182,.222],[.076,.177,.212],[.087,.172,.214],[.119,.176,.215],[.31,.168,.234,.026],[.42,.139,.242,.035],[.465,.112,.18,.04],[.49,.05,.08,.03]]),orange,0,0,0);
 oval(coat,.018,.41,-.006,.164,.089,.25,black);
 oval(coat,-.099,.439,.015,.128,.126,.204,orange).rotation.z=-.5;
 oval(coat,.044,.5,-.027,.128,.104,.135,dark);
 beam(coat,v(.174,-.036,0),v(.202,.365,0),.006,black);
 // Ridged avalanche pack with compression straps
 oval(coat,-.167,.216,.017,.112,.248,.177,black);
 oval(coat,-.214,.221,.017,.085,.213,.148,lining);
 box(coat,-.296,.24,.017,.007,.033,.175,black);
 for(let k of [-1,1]){
  oval(coat,.013,.3,.154*k,.174,.173,.032,black).rotation.z=.23;
  box(coat,-.273,.24,.014+k*.085,.011,.292,.016,black).rotation.x=-.11*k;
  box(coat,-.278,.17,.014+k*.085,.016,.042,.019,orange)
 }
 for(let k=-1;k<2;k++)box(coat,-.30,.305,.019+.024*k,.009,.052,.012,white).rotation.x=.47;
 // Helmet, strap, goggles and mask
 oval(head,0,.063,0,.122,.144,.12,black);
 oval(head,0,.105,.009,.136,.124,.143,grey);
 pole(head,0,.098,0,.137,.046,black);
 oval(head,0,.171,-.037,.139,.027,.156,grey).rotation.x=-.11;
 oval(head,0,.078,-.104,.143,.072,.064,black);
 oval(head,0,.079,-.117,.134,.061,.063,mat(0x00cee1,'',90));
 oval(head,0,.104,-.128,.119,.018,.048,ice);
 for(let k of [-1,1]){
  oval(head,k*.108,.04,.018,.025,.058,.058,dark);
  box(head,k*.137,.097,.023,.005,.025,.041,white);
  for(let z of [-.03,.014,.054])oval(head,k*.061,.212-abs(z)*.28,z,.01,.006,.021,black);
 }
 let limbs=[];
 let pants=garment('baggy',[[-.55,.022,.021],[-.51,.094,.1],[-.437,.113,.11],[-.366,.104,.107],[-.317,.117,.115],[-.091,.109,.104],[.11,.095,.095],[.195,.1,.099],[.271,.097,.097],[.312,.106,.103],[.46,.099,.094],[.55,.063,.057]]);
 let sleeve=garment('sleeve',[[-.62,.018,.018],[-.51,.066,.069],[-.422,.074,.073],[-.38,.069,.07],[-.3,.078,.081],[-.09,.081,.082],[.05,.078,.081],[.091,.085,.084],[.32,.085,.091],[.41,.081,.084],[.51,.069,.066],[.64,.019,.016]]);
 for(let k of [-1,1]){
  let foot=group(stance,0,.057,.285*k);foot.rotation.y=-k*.36;
  box(foot,0,0,0,.328,.033,.142,grey);
  box(foot,-.021,.054,0,.295,.103,.133,dark);
  oval(foot,.084,.055,0,.094,.057,.074,black);
  box(foot,-.06,.121,0,.16,.194,.133,black);
  box(foot,-.131,.117,0,.045,.201,.146,grey).rotation.z=-.13;
  for(let [x,y] of [[.094,.074],[-.008,.124]]){box(foot,x,y,0,.044,.085,.151,ice).rotation.z=-.44;box(foot,x,y+.018,0,.025,.08,.155,black).rotation.z=-.44}
  limbs.push({k,ankle:v(-.045,.167,k*.306),leg:mesh(stance,pants,dark,0,0,0),thigh:mesh(stance,pants,dark,0,0,0,1.17,1,1.22),knee:oval(stance,0,0,0,.112,.11,.108,dark),arm:mesh(stance,sleeve,orange,0,0,0),pad:mesh(stance,sleeve,orange,0,0,0,.95,1,.95),elbow:oval(stance,0,0,0,.078,.079,.079,orange),hand:oval(stance,0,0,0,.064,.116,.06,black),cuff:pole(stance,0,0,0,.075,.07,black),band:pole(stance,0,0,0,.089,.032,white)})
 }
 // Rigid attachments can share a draw call, while joints still animate independently.
 for(let part of [head,coat,body,...stance.children.filter(o=>o.isGroup&&o!==coat)])rigid(part);
 if(ghost){let glass=temp(new T.MeshBasicMaterial({color:0x5decff,opacity:.24,transparent:true,depthWrite:false}));root.traverse(o=>{if(o.isMesh){o.material=glass;o.castShadow=false}})}
 return {root,pivot,body,stance,coat,head,limbs}
}
function pose(o,x,s,y,yaw,lean,fold,air,spin,flip,grab,fall,showcase=false,compress=0,switchSide=0){
 let sign=(cfg.stance?-1:1)*(switchSide?-1:1);
 put(o.root,x,y+.029,-s);
 o.root.rotation.order='YXZ';o.root.rotation.y=-yaw;
 let n=normals(x,s);
 o.root.rotation.x=air?-hill.slope*.68:atan((n.z*cos(yaw)-n.x*sin(yaw))/n.y);
 o.root.rotation.z=air?-.13*lean:atan((-n.x*cos(yaw)-n.z*sin(yaw))/n.y)*.52-lean*.29;
 o.pivot.rotation.order='YXZ';o.pivot.rotation.y=spin+switchSide*PI;o.pivot.rotation.x=flip+fall*1.52;
 o.pivot.position.y=.78-.38*fall;
 o.stance.scale.x=cfg.stance?-1:1;
 let q=showcase?.075+.026*sin(clock*1.66):clamp(.11+fold*.53+compress*.48+abs(lean)*.27+(air?.36:0)+(grab?.31:0)+sin(s*.7)*.022);
 let hip=v(-.12-.117*q,.846-.259*q,(.05+.056*q)*(switchSide?-1:1));
 o.coat.position.copy(hip);o.coat.rotation.order='ZYX';o.coat.rotation.z=-.26-q*.52-lean*sign*.232;o.coat.rotation.y=(.57+.24*q)*(switchSide?-1:1);o.coat.rotation.x=-.15;
 o.head.rotation.y=showcase?-1.25+.14*sin(clock*.6):switchSide?-1.94+lean*.23:-.46-lean*sign*.4;o.head.rotation.z=-o.coat.rotation.z*.72;o.head.rotation.x=-.13-q*.17;
 o.coat.updateMatrix();
 for(let r of o.limbs){
  let k=r.k, knee=v(.061+.176*q+lean*sign*.068,.486-.079*q,.34*k+.02);
  connect(r.ankle,knee,r.leg);connect(knee,hip.clone().add(v(.016,0,.125*k)),r.thigh);r.knee.position.copy(knee);
  let sh=v(.028,.38,k*.203).applyMatrix4(o.coat.matrix),reach=air&&!grab?.38:.07+.056*abs(lean);
  reach+=compress*.23;
  let el=sh.clone().add(v(-.042+.08*q,-.288+reach*.39,k*(.11+reach*.37)));
  let hand=el.clone().add(v(.132+.124*q,-.229+reach*.48+k*.063*lean*sign,k*(.089+reach*.44)));
  if(grab===(switchSide?-k:k)){hand.set(k<0?.126:-.125,.071,k*.28);el.copy(sh).lerp(hand,.51).add(v(.041,.009,k*.098))}
  connect(el,sh,r.arm);connect(hand,el,r.pad);r.elbow.position.copy(el);
  r.hand.position.copy(hand);r.hand.quaternion.copy(r.pad.quaternion);
  r.cuff.position.copy(hand).lerp(el,.224);r.cuff.quaternion.copy(r.pad.quaternion);
  r.band.position.copy(el).lerp(sh,.49);r.band.quaternion.copy(r.arm.quaternion)
 }
}
