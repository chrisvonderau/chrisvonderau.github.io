let wreck,smoke=[],flags=[],decor=[],loot=[],burn=[],crystals=[],posts=[],endArc,skybeam,camplight;
const copper=material(0x985f36,null,{metalness:.6,roughness:.43}),iron=material(0x2d3837,null,{metalness:.44,roughness:.59}),amber=flat(0xffc65a),blue=flat(0x77ffff),red=material(0xd4401d),ivory=material(0xe0dfc5);
function label(o,text,x,y,z,w,h,bg,ink){
 let t=texture(512,128,(c)=>{c.fillStyle=bg;c.fillRect(0,0,512,128);c.fillStyle=ink;c.textAlign='center';c.font='98px Basin';c.fillText(text,256,100,465)});
 return mesh(new T.PlaneGeometry(w,h),flat(0xffffff,{map:t,transparent:true}),o,x,y,z,false)
}
function plane(){
 let g=wreck=ground(3,86);g.rotation.y=-.26;g.rotation.z=-.137;g.rotation.x=.18;
 let m=material(0xe7e3cb,'rock');
 let paint=texture(512,512,(c,w,h)=>{c.fillStyle='#f7f5ed';c.fillRect(0,0,w,h);let r=rng(8);
 for(let i=0;i<5500;i++){c.fillStyle=r()>.5?'#33221730':'#4034251d';c.fillRect(r()*w,r()*h,1+r()*4,r()*1.75)}
 for(let k=0;k<5;k++){c.fillStyle='#30190546';c.fillRect(k*128,0,2,512);for(let y=0;y<512;y+=12){c.fillStyle='#281706a8';c.fillRect(k*128+5,y,3,2)}}},true);
 for(let mat of [ivory,red]){mat.map=paint;mat.bumpMap=paint;mat.bumpScale=.15}let trunk=group(g,0,1.06,0);trunk.rotation.z=-PI/2;
 cyl(trunk,ivory,0,.1,0,1.08,1.14,3.9,28);cyl(trunk,ivory,0,-4.5,0,1.13,.3,5.36,28);cyl(trunk,red,0,2.4,0,.93,1.1,.82,24);cyl(trunk,iron,0,2.9,0,.71,.83,.35,24);
 for(let i of [-1,1]){box(g,red,.16,.92,1.11*i,3.76,.28,.05);
 for(let j=0;j<4;j++){let x=-1.48+j*.91;box(g,iron,x,1.47,1.035*i,.78,.6,.055).rotation.x=-.33*i;box(g,flat(0x344f54),x,1.51,1.081*i,.69,.51,.03).rotation.x=-.33*i}
 let wing=group(g,-.45,1.99,.2*i);wing.rotation.z=.08;wing.rotation.x=i>0?.14:.08;wing.rotation.y=i>0?.19:0;
 box(wing,ivory,0,0,i*3.35,2.26,.16,6.7);box(wing,red,0,0,i*6.35,2.32,.19,.57);
 for(let j=0;j<7;j++)box(wing,m,-.96,0,i*(j+.34),.32,.17,.04);
 rod(g,iron,[-.95,.19,i*.88],[-.51,1.38,3*i],.052);
 let wheel=cyl(g,iron,.55,.14,1.35*i,.46,.46,.35,18);wheel.rotation.x=PI/2;
 }
 box(g,ivory,-6.65,1.05,0,1.7,.17,4.35);box(g,red,-6.58,2.2,0,1.38,2.77,.16).rotation.z=.39;
 box(g,ivory,-6.73,2.54,0,1.57,.42,.17).rotation.z=.39;
 label(g,'27',-6.55,1.93,.1,.84,.59,'#0000','#fff8da');label(g,'SURVEY',-.23,.9,1.153,2.45,.36,'#0000','#fff5dc');
 oval(g,copper,3.16,1,0,.27,.37,.37);
 for(let i=0;i<3;i++){let blade=group(g,3.25,1,0);blade.rotation.x=i*TAU/3+.17;oval(blade,iron,0,.9,0,.083,1.08,.15);box(blade,amber,0,1.72,0,.1,.108,.2)}
 for(let i=0;i<27;i++){let x=-1.67+i*.134;for(let y of [.64,1.106])oval(g,iron,x,y,1.115,.018,.018,.018,5)}
 for(let i=0;i<4;i++)box(g,iron,-1.95+i*1.27,1.2,1.113,.017,.84,.04);
 for(let i=0;i<12;i++){let o=glow(g,2.9,3,0,3,0x352f29,.43,false);smoke.push(o)}
 for(let k=-5;k<=3;k+=1.2)body(3+k,86+k*.26,1.02);
 let kit=ground(crash.x,crash.z);box(kit,red,0,.3,0,1.04,.6,.63);box(kit,iron,0,.64,0,.97,.09,.67);box(kit,iron,.1,.83,0,.53,.36,.34);rod(kit,iron,[.23,.9,0],[.37,1.66,.02],.017);box(kit,amber,.1,.86,.18,.29,.085,.015);label(kit,'S  •  27',0,.31,.32,.71,.28,'#0000','#fff3be')
}
function station(){
 let g=ground(camp.x,camp.z);let tarp=material(0xb18037,'rock',{side:T.DoubleSide});
 for(let x of [-1,1]){let s=box(g,tarp,2.05*x,1.85,-3.5,5.02,.09,5.7);s.rotation.z=-x*.56;
 for(let z of [-.5,-6.5]){rod(g,iron,[0,3.25,z],[4.66*x,-.4,z],.074);rod(g,iron,[0,3.12,z],[0,-.1,z],.069)}}
 box(g,iron,-1,.51,-2.3,2.25,.13,1);box(g,red,-1,.34,-2.3,1.21,.65,.78);box(g,iron,-1,.81,-2.3,.79,.48,.55);
 label(g,'CAMP  /  01',0,2.61,-.42,2.15,.5,'#222c23','#ffe6a3');
 for(let i=0;i<8;i++){let o=box(g,copper,sin(i)*.31,.17,cos(i)*.31,.16,.16,1.1);o.rotation.y=i}
 pyre=group(g);for(let j=0;j<18;j++)burn.push(glow(pyre,sin(j)*.24,.4,cos(j)*.25,.85,0xff740a));
 camplight=new T.PointLight(0xff9133,12,12);camplight.position.y=1;pyre.add(camplight);
 mergeParts(g);let q=ground(mast.x,mast.z);
 for(let i of [-1,1])for(let j of [-1,1])rod(q,iron,[i*2,0,j*2],[i*.25,16,j*.25],.12,.08);
 for(let k=0;k<10;k++){let s=2-k*.17;rod(q,k%2?ivory:red,[-s,k*1.6,s],[s-.17,k*1.6+1.6,s-.17],.075);rod(q,iron,[s,k*1.6,s],[.17-s,k*1.6+1.6,s-.17],.06)}
 let dish=cyl(q,ivory,0,14,0,2.3,.6,1.05,28);dish.rotation.x=1.2;glow(q,0,16,0,2.2,0xff2400);box(q,iron,0,1,0,2,2,.81);box(q,amber,0,1.25,.417,1.4,.13,.04);label(q,'ANTENNA  •  27',0,1.63,.42,1.83,.45,'#0000','#ffe7ac');
 mergeParts(q);let bank=group();for(let j=0;j<68;j++){let s=j%2?1:-1,z=rand(-21,10),x=-54+s*rand(2.35,3.6),h=rand(.37,1.75),g=ground(x,z);
 bank.add(g);let o=cyl(g,j%3?blue:amber,0,h*.41,0,.012,.157,h,5);o.rotation.z=s*rand(-.7,.3);if(j%5===0)crystals.push(glow(g,0,h*.5,0,h*3,0x36daff,.36))}
 for(let g of bank.children.slice()){
 for(let child of g.children.slice())bank.attach(child);g.removeFromParent()
 }
 mergeParts(bank);
 let altar=ground(cave.x,cave.z);box(altar,iron,0,.63,0,1,1.26,1);lens=mesh(new T.OctahedronGeometry(.42),blue,altar,0,1.95,0);glow(lens,0,0,0,3,0x00ffee);let l=new T.PointLight(0x38e7ff,14,12);altar.add(l);l.position.y=2.65;
}
function relic(o,i){
 let g=ground(o.x,o.z);box(g,iron,0,.37,0,.93,.74,.8);box(g,red,0,.66,0,1,.28,.84);label(g,'REC  0'+(i+1),0,.32,.41,.81,.27,'#0000','#ffeeca');rod(g,iron,[.3,.8,0],[.35,1.45,0],.021);let a=glow(g,0,1.05,0,1.61,0x6affea);decor.push(a)
}
function supplies(){
 let loc=[[-5,91],[-31,43],[-35,49],[-40,44],[-15,73],[43,-23],[21,-42],[0,-59],[-58,-26],[12,90],[-54,14]];
 for(let i=0;i<70;i++){
 let [x,z]=loc[i]||[rand(-98,98),rand(-94,92)];if(i>=loc.length&&(waterway(x,z)<2||walls.some(b=>dist(b,{x,z})<b.r+1)||abs(x)<20&&z<-53))continue;
 let g=ground(x,z);box(g,i%2?copper:iron,0,.27,0,.98,.54,.76);box(g,iron,0,.55,0,1.03,.14,.78);
 for(let d of [-1,1])box(g,amber,.31*d,.31,0,.09,.63,.79);
 let o=glow(g,0,.88,0,1.32,0xffcf66,.69);mergeParts(g);loot.push({x,z,g,o})}
}
function observatory(){
 let stone=material(0x56604f,'rock',{bumpMap:maps.rock,bumpScale:.55});
 for(let j=0;j<14;j++){let a=j*TAU/14,x=sin(a)*23,z=-78+cos(a)*23,h=rand(2.7,10);if(abs(z+57)<4)continue;let g=ground(x,z);box(g,stone,0,h/2,0,2,h,2).rotation.y=a;box(g,copper,0,h*.77,0,2.1,.45,2.1).rotation.y=a;body(x,z,1)}
 for(let [i,o] of [source,...mirrors,receiver].entries()){
 let g=ground(o.x,o.z);cyl(g,stone,0,.22,0,1.17,1.32,.44,10);cyl(g,copper,0,.37,0,1.26,1.26,.12,16);
 if(i===0||i===3){cyl(g,stone,0,1.21,0,.46,.7,1.92,6);mesh(new T.OctahedronGeometry(.62),i?blue:amber,g,0,2.25,0);glow(g,0,2.25,0,3.5,i?0x53eeee:0xffb045)}
 else{let r=group(g,0,2.25,0);let rim=mesh(new T.TorusGeometry(1.38,.105,8,40),copper,r);let panel=mesh(new T.CircleGeometry(1.335,40),material(0x7dd4d2,null,{roughness:.18,metalness:.41,side:T.DoubleSide}),r);
 for(let k of [-1,1]){box(r,amber,0,.93,k*.05,.054,.74,.04);box(r,iron,0,-1.61,0,.18,.42,.16)}
 foils.push(r)}
 }
 for(let j=0;j<4;j++){let ray=cyl(scene,j===3?blue:amber,0,0,0,.054,.054,1,8);ray.castShadow=false;let haze=cyl(ray,flat(j===3?0x33f6ff:0xff9527,{transparent:true,opacity:.18,blending:T.AdditiveBlending,depthWrite:false}),0,0,0,.21,.21,1,8);haze.castShadow=false;wire.push(ray)}
 let g=ground(portal.x,portal.z);
 for(let j=0;j<3;j++)mesh(new T.TorusGeometry(4.1+j*.41,j===0?.16:.27,9,57),[blue,iron,copper][j],g,0,4.17,0);
 for(let k=0;k<16;k++){let a=k*PI/8;box(g,stone,5.18*sin(a),4.17+5.18*cos(a),0,1,1.68,1.32).rotation.z=-a}
 mergeParts(g);let mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:{value:0}},vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec2 u;
 uniform float t;
 float hash(vec2 p){return fract(sin(dot(p,vec2(53.17,291.71)))*8623.35);}
 float cloud(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
 }
 void main(){
  vec2 p=(u-.5)*2.;
  float r=length(p),a=atan(p.y,p.x+.00001),d=log(.06+r),theta=a+d*3.4-.38*t;
  vec2 v=vec2(cos(theta),sin(theta))*(.58+r);
  float haze=cloud(v*3.+t*.16)*.6+cloud(v*8.-t*.31)*.28+cloud(v*31.+t*.4)*.12;
  float spiral=.5+.5*sin(4.*theta+9.*haze+d*4.);
  float silk=pow(spiral,5.)*.44+.62*haze+.22*sin(5.*theta+19.*haze);
  vec3 c=mix(vec3(.018,.052,.126),vec3(.14,.97,.97),max(.0,silk*1.5-.23));
  c+=vec3(.18,.12,.28)*(.5+.5*cos(3.*theta+t));
  vec2 cell=v*59.;
  c+=vec3(.86,.97,1.)*step(.982,hash(floor(cell)))*(1.-smoothstep(.03,.29,length(fract(cell)-.5)));
  c+=vec3(.8,1.,.91)*(pow(r,12.)+pow(1.-r,17.)+.2*pow(spiral,12.));
  gl_FragColor=vec4(c,1.);
 }`});
 gate=mesh(new T.CircleGeometry(4.1,64),mat,g,0,4.17,0,false);endArc=mesh(new T.PlaneGeometry(17,17),flat(0x62fcea,{map:maps.halo,transparent:true,opacity:.56,depthWrite:false,blending:T.AdditiveBlending}),gate,0,0,-.22,false)
}
function beam(i,a,b){let ray=wire[i],p=V(a.x,5.65,a.z),q=V(b.x,5.65,b.z);ray.visible=true;ray.position.copy(p).lerp(q,.5);ray.scale.y=p.distanceTo(q);ray.quaternion.setFromUnitVectors(up,q.sub(p).normalize())}
// A plane turned by 22.5 degrees deflects the beam by 45 degrees.
function optics(){
 wire.forEach(o=>o.visible=false);gate.visible=game.stage===7;
 if(game.stage<5)return 0;
 beam(0,source,mirrors[0]);let solved=0,heading=0;
 foils.forEach((r,i)=>{r.rotation.y=PI/4+game.angle[i]*PI/8});
 for(let i=0;i<2;i++){
 let a=mirrors[i],b=i?receiver:mirrors[1];heading=delta(PI-2*foils[i].rotation.y-heading);
 let hit=abs(delta(heading-bearing(a,b)))<.001;
 beam(i+1,a,hit?b:{x:a.x+22*sin(heading),z:a.z-22*cos(heading)});if(!hit)break;solved++
 }
 if(solved===2)beam(3,receiver,portal);return solved
}
function sites(){plane();mergeParts(wreck);station();archive.forEach(relic);supplies();observatory()}
let lastOptics='';function updateSites(t){updateRelay(t);
 gate.material.uniforms.t.value=t;pyre.visible=game.stage>=3;camplight.intensity=10+2*sin(t*10);
 burn.forEach((o,i)=>{let k=(i*.33+t*1.68)%1;o.position.y=.34+k;o.material.opacity=(1-k)*.85});
 smoke.forEach((o,i)=>{let k=(i*.11+t*.104)%1;o.position.y=1.84+9*k;o.position.x=2.73+k*k*6;o.material.opacity=(1-k)*.43;o.scale.setScalar(1.8+6*k)});
 lens.visible=game.stage<4;lens.rotation.y=t;lens.position.y=1.91+.12*sin(t*2);
 loot.forEach((a,i)=>{a.g.visible=!game.taken.includes(i)&&players.some(p=>dist(p,a)<74);a.o.material.opacity=.55+.35*sin(t*2+i)});decor.forEach((o,i)=>o.visible=!game.logs.includes(i));
 let phase=game.stage+'-'+game.angle.join('-');
 if(phase!==lastOptics){optics();lastOptics=phase}
}
