// Survey coordinates use metres. North is -Z, east is +X.
const junctions=[840,500,120,-300,-680,-1080],offset=-126;
function center(z){
 let s=900-z;
 if(mission.area===1)return 0;
 let q=mission.area===3?1.45:mission.area===2?1.2:1;
 return q*(15*sin(s/111)-7*sin(s/55)+12*sin(s/223)+11*sin(s/144+mission.id*.33)-11*sin(mission.id*.33))
}
function slope(z){return (center(z-.5)-center(z+.5))}
function nearestCross(z){return junctions.reduce((a,b)=>abs(z-a)<abs(z-b)?a:b)}
function roadInfo(x,z){
 let u=x-center(z),c=nearestCross(z),a=abs(u),b=abs(u-offset),d=u>=offset-5&&u<=5?abs(c-z):999,val=Math.min(a,b,d);
 return {u,c,d:val,main:a<=b&&a<=d,cross:d<a&&d<b,side:b<a&&b<d,road:val<6.6}
}
function waterLand(x,z){
 if(mission.area===3)return false;
 let r=roadInfo(x,z);
 if(mission.area===1)return r.u>48;
 return r.d>10&&((r.u>0&&r.u>13+6*sin(z*.026))||(r.u<offset-23)||(r.u<-24&&r.u>offset+26&&sin(z*.011)<.4))
}
function floodAt(z){
 if(mission.kind<5)return 0;
 return clamp((cos(z*.017+mission.id)+.1)*.84+game.t*.001,0,.98)
}
function routeTo(t){
 let a=roadInfo(car.x,car.z),b=roadInfo(t.x,t.z),xs=a.u<-63?offset:0,xt=b.u<-63?offset:0,n=[],z=car.z;
 if(a.cross&&abs(a.u-xs)>7){
 n.push({x:center(a.c)+xt,z:a.c})
 }else if(xs!==xt){
 let cost=j=>abs(j-z)+abs(j-t.z)+.32*abs(j-z)+((j-z)*cos(car.h)>9?230:0);
 let best=junctions.reduce((k,j)=>cost(j)<cost(k)?j:k);
 if(t===destination()&&game.bypass?.target===t&&game.bypass.from===best)best=game.bypass.to;
 n.push({x:center(best)+xs,z:best},{x:center(best)+xt,z:best})
 }
 n.push(t);
 return n
}
const vert=`varying vec3 P;varying vec2 v;varying vec4 vClip; void main(){v=uv;P=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);vClip=gl_Position;}`;
const atm=`uniform sampler2D wetMirror;uniform float reflectMix;varying vec4 vClip;
 vec3 reflected(vec2 shift){vec2 uv=vec2(.5)+.5*vClip.xy/vClip.w*vec2(1.,-1.);return pow(texture2D(wetMirror,clamp(uv+shift,.002,.998)).rgb,vec3(.77));}
 uniform float time,flash,dusk,night,wind,water,storm;uniform vec3 eye,truck,ahead,vortex,cellPos;
varying vec3 P; varying vec2 v;
float sat(float a){return clamp(a,0.,1.);}
vec3 tint(vec3 c){return c*mix(vec3(.90,1.,1.01),vec3(1.3,.94,.71),dusk)*mix(vec3(1.),vec3(.19,.26,.39),night);}
vec3 fog(vec3 c,float d){return mix(c,tint(vec3(.56,.66,.64)),1.-exp(-pow(d*.00188,2.)))+flash*.26;}
float beamLight(vec2 w){float l=dot(w,ahead.xz),s=abs(dot(w,vec2(ahead.z,-ahead.x)));return smoothstep(0.,3.,l)*exp(-l*.045)*sat(1.-s/(2.7+l*.32));}
`;
function shader(fragment,extras={},vs=vert,params={}){return new T.ShaderMaterial({uniforms:{...uniforms,...extras},vertexShader:vs,fragmentShader:fragment,...params})}
function geometry(v,a,b){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(a,2));if(b)g.setIndex(b);g.computeVertexNormals();return g}
function asphalt(){
 let road=shader(atm+`uniform sampler2D asphalt;
 void main(){
 vec2 pos=P.xz, d=pos-truck.xz; float L=length(P-eye);
 vec3 r=texture2D(asphalt,v*vec2(.076,.082)).rgb;
 float noise=r.r*3.3;
 float puddle=smoothstep(.025,.17,texture2D(asphalt,v*vec2(.22,.075)+noise*.028).r);
 vec3 col=vec3(.094,.119,.143)+r*.54;
 float far=1.-smoothstep(40.,130.,L);
 float stripe=1.-smoothstep(.058,.075+L*.0015,abs(abs(v.x)-.155));
 float edge=1.-smoothstep(.064,.09+L*.0015,abs(abs(v.x)-5.93));
 float bikes=1.-smoothstep(.045,.07+L*.001,abs(abs(v.x)-4.52));
 float ticks=step(.87,fract(v.y*.066));
 float cross=abs(v.y-840.);cross=min(cross,abs(v.y-500.));cross=min(cross,abs(v.y-120.));cross=min(cross,abs(v.y+300.));cross=min(cross,abs(v.y+680.));cross=min(cross,abs(v.y+1080.));
 float strength=smoothstep(5.,7.,cross);
 col=mix(col,vec3(.96,.71,.26),stripe*strength*(.67+.28*far));
 col=mix(col,vec3(.79,.86,.86),max(edge,bikes*ticks)*strength*.92);
 float slick=pow(1.-sat((eye.y-P.y)/L),4.);
 float band=sin(pos.y*.017+${Number(mission.id).toFixed(1)});
 float tide=storm*sat((cos(pos.y*.017+${Number(mission.id).toFixed(1)})+.1)*.84+time*.001)*step(-50.,P.x-vortex.z);
 float flood=smoothstep(.35,.77,tide+abs(v.x)*.047);
 float breaker=storm*smoothstep(.64,.97,tide)*smoothstep(.4,.95,cos(pos.x*1.25+time*3.+pos.y*.24+r.r*6.));
 float shine=.16+slick*.31+(.11+flood*.14)*sin(pos.x*17.+sin(pos.y*14.)*1.4+r.r*60.);
 col+=vec3(.56,.71,.71)*shine*(.21+puddle*.43);
 vec3 reflection=reflected(vec2(sin(pos.x*54.+pos.y*19.)*.003,(r.r-.09)*.215));
 col+=reflection*reflectMix*(.13+.41*puddle)*(.18+.81*slick)*(1.-.41*(stripe+edge));
 col*=.8;
 col*=.87+.16*noise;
 col=mix(col,vec3(.29,.43,.47)+sin(pos.y*10.+pos.x*1.9+time*4.+r.r*20.)*.09,flood*.74)+breaker*.29;
 float rear=dot(d,ahead.xz),side=dot(d,vec2(ahead.z,-ahead.x));
 float stormShade=smoothstep(65.,420.,length(pos-cellPos.xz));
 col*=mix(vec3(.58,.64,.71),vec3(1.),stormShade);
 float shadow=1.-smoothstep(.78,1.33,length(vec2(side/1.57,rear/3.55)));
 col=tint(col)*(1.-shadow*.87);
 float trail=exp(-abs(abs(side)-.96+sin(P.z*31.)*.15)*3.)*step(rear,-2.5)*exp((min(rear,0.)+2.5)*.32);
 col+=vec3(1.,.13,.014)*trail*(.53+noise);
 float strobe=exp(-abs(side+.65*sign(sin(9.42*time)))*3.4)*step(rear,-2.5)*exp(min(rear+4.,0.)*.35);
 col+=vec3(.86,.35,.025)*strobe*(.6+noise);
 col+=vec3(.82,.86,.76)*beamLight(d)*(.27+.62*night);
 float bulb=exp(-abs(mod(pos.y-16.+20.,40.)-20.)*.4)*exp(-abs(abs(v.x)-5.)*.4);
 col+=vec3(1.,.67,.31)*bulb*(.12+.37*night);
 gl_FragColor=vec4(fog(col,L),1.);
 }`,{asphalt:{value:tex(images.pave,true)}});assets.add(road.uniforms.asphalt.value);road.side=T.DoubleSide;
 for(let off of [0,offset]){
 let v=[],a=[],b=[];
 for(let i=0;i<=440;i++){
 let z=980-i*5;for(let u of [-6.6,6.6]){v.push(center(z)+u+off,.028,z);a.push(u,z)}
 let k=i*2;if(i)b.push(k-2,k-1,k,k,k-1,k+1)
 }
 conceal.push(mesh(scene,geometry(v,a,b),road))
 }
 for(let z of junctions){
 let v=[],a=[];for(let x of [offset+5, -5])for(let w of [-6.5,6.5]){v.push(center(z+w)+x,.034,z+w);a.push(w,x-1510)}
 conceal.push(mesh(scene,geometry(v,a,[0,1,2,1,3,2]),road))
 }
 let bank=tex(images.earth,true),soil=paint(mission.area===1?0x777574:0x818257,{map:bank,side:T.DoubleSide,shininess:2});
 let v=[],a=[],b=[],cols=[-575,-210,-160,-149,-137,-135,-134,-133,-119,-118,-116,-104,-84,-62,-44,-25,-12,-9,-8,-7,7,8,9,11,14,20,28,42,55,80,240,560];
 for(let i=0;i<=340;i++){
 let z=1120-i*7;cols.forEach((u,j)=>{
 let x=center(z)+u,r=roadInfo(x,z),y=waterLand(x,z)?-1.35:r.d<9?-.02:-.06+sin(x*.6)*.05+sin(z*.17)*.06;
 v.push(x,y,z);a.push(x*.09,z*.09);let k=i*cols.length+j,m=k-cols.length;if(i&&j)b.push(m-1,m,k-1,k-1,m,k)
 })
 }
 conceal.push(mesh(scene,geometry(v,a,b),soil));
 let sea=shader(atm+`uniform sampler2D ripple;
 void main(){
 vec2 q=P.xz;float l=distance(P,eye);
 float n=texture2D(ripple,q*vec2(.023,.09)+vec2(.15,.06)*time).r;
 float e=texture2D(ripple,q*vec2(.059,.23)-vec2(.058,.045)*time).r;
 float b=sin(q.y*3.+q.x*.86+n*22.+e*41.+time*2.)*.23+sin(q.y*6.+q.x*.54+n*63.-time*3.)*.26;
 vec3 col=tint(mix(vec3(.13,.25,.28),vec3(.61,.71,.69),sat(.28+b*.4+n*.4+l*.002)))+smoothstep(.45,.51,b)*.24;
 vec3 m=reflected(vec2(b*.031,b*.091+n*.11));col=mix(col*.84,m*.68+.11*col,.57*reflectMix);
 gl_FragColor=vec4(fog(col,l),1.);
 }`,{ripple:{value:tex(images.earth,true)}});assets.add(sea.uniforms.ripple.value);
 let water=mesh(scene,new T.PlaneGeometry(3600,3800),sea,0,-.31,-100);water.rotation.x=-PI/2;conceal.push(water);
}
// Batch static objects into one draw per block, keeping debris groups independent.
const mtx=new T.Matrix4(),trans=new T.Object3D(),col3=new T.Color();
function batch(){
 let data=[];return {
 add(x,y,z,w,h,d,color,rx=0,ry=0,rz=0){data.push([x,y,z,w,h,d,color,rx,ry,rz])},
 build(p,shape=unit,m=paint(0xffffff)){
 if(!data.length)return;let o=new T.InstancedMesh(shape,m,data.length);
 data.forEach(([x,y,z,w,h,d,c,ax,ay,az],i)=>{trans.position.set(x,y,z);trans.rotation.set(ax,ay,az);trans.scale.set(w,h,d);trans.updateMatrix();o.setMatrixAt(i,trans.matrix);o.setColorAt(i,col3.set(c))});
 p.add(o);return o}
 }
}
function sign(x,z,msg,sub,r=0){
 let c=canvas(640,256),g=c.getContext('2d');g.fillStyle='#054536';g.fillRect(0,0,640,256);g.lineWidth=7;g.strokeStyle='#d8f1d9';g.strokeRect(10,10,620,236);g.fillStyle='#f6fff6';g.textAlign='center';g.font='86px Face';g.fillText(msg,320,110,578);g.font='57px Face';g.fillText(sub,320,201,575);let o=group(scene,x,0,z);o.rotation.y=r;
 sticker(o,0,3.42,0,6.4,2.56,tex(c));for(let i of [-1,1])box(o,i*2.17,1.6,-.1,.12,3.6,.14,0x9a9c93)
}
function house(x,z,r,city){
 let p=group(scene,x,0,z),b=batch(),roof=batch(),a=city?8+r()*3:5+r()*3,d=city?9:5+r()*2,
 stilts=city?.15:mission.area===3?.32:2.55,h=city?6+Math.floor(r()*5)*3:3.5+(r()<.32?3:0),y=stilts+h,
 siding=city?pick([0x714c40,0x968072,0x56413b,0x988775],r):pick([0x878c82,0x8ba5ac,0xaba88e,0xa68871,0xe0d5ae,0x839798],r),
 iron=0x293336,trim=0xdbd6c7;
 b.add(0,stilts+h/2,0,a*2,h,d*2,siding);b.add(0,stilts,0,a*2+.5,.32,d*2+.5,trim);
 for(let j of [-1,1]){
 for(let i=-1;i<=1;i++){b.add(i*(a-.34),stilts*.5,j*(d-.35),.39,stilts,.39,0x5e5142)}
 for(let k=.16;k<h;k+=city?.62:.32){
 b.add(0,stilts+k,j*(d+.005),2*a,.017,.031,0x414944);b.add(j*(a+.005),stilts+k,0,.03,.019,2*d,0x434b46)
 }
 b.add(j*a,y-h*.5,d,.22,h,.2,trim);b.add(0,y-h*.5,j*d,2*a,.12,.13,trim);
 for(let k=0;k<h-2;k+=3){
 for(let i=-a+1.58;i<a-.5;i+=3){
 let q=stilts+k+1.68;
 b.add(i,q,j*(d+.08),1.44,1.74,.12,trim);b.add(i,q,j*(d+.15),1.22,1.51,.06,r()>.88?0xe0ac67:0x17282e);b.add(i,q,j*(d+.19),1.32,.08,.07,trim)
 }
 for(let i=-d+1.8;i<d-.5;i+=3.12){
 b.add(j*(a+.06),stilts+k+1.66,i,.14,1.55,1.59,trim);
 b.add(j*(a+.15),stilts+k+1.66,i,.08,1.3,1.36,r()>.91?0xffc16c:0x203238)
 }}
 if(!city){
 b.add(j*(a+.84),stilts,0,1.88,.25,d*2,0x967960);
 for(let i=-d;i<=d;i+=1.66)b.add(j*(a+1.6),stilts+.55,i,.08,1.1,.08,trim);
 b.add(j*(a+1.6),stilts+1.07,0,.14,.09,2*d,trim);
 roof.add(j*a*.5,.8,0,a*1.24,.34,2*d+1.45,iron,0,0,-j*.28)
 }else{roof.add(0,.2,0,2*a+.6,.44,d*2+.7,iron);roof.add(j*3,1,0,2.25,1.5,3.2,0x827970)}
 }
 b.add(0,y,0,2*a+.6,.21,2*d+.8,trim);
 if(!city){
 // Raised porches, entry doors and steps.
 let side=x>center(z)?-1:1;
 b.add(side*(a+.22),stilts+1.18,-1,.16,2.36,1.45,0x314543);
 b.add(side*(a+.31),stilts+1.64,-1,.06,.85,.83,0xadc4c3);
 b.add(side*(a+.12),y-.66,.5,.44,1.93,.59,0x61564b);
 for(let k=0;k<7;k++)b.add(side*(a+.68),stilts-(k+.5)*stilts/7,d+.29+k*.37,1.69,.22,.4,0x867960);
 for(let v of [-1,1]){
  b.add(side*(a+.95),stilts+1.97,v*d,.16,3.94,.16,trim);
  b.add(side*(a+1.2),stilts+3.57,v*d*.49,2.56,.18,d+.88,iron,0,0,-side*.18);
 }
 
 }
 let wall=b.build(p),top=group(p,0,y,0);roof.build(top);
 let o={x,z,a,d,siding,stilts,group:p,wall,top,y,city,stage:0,hit:0};buildings.push(o);things.push(o)
}
function landscape(){
 let r=rng(742+mission.area*180+mission.id),city=mission.area===1,rural=mission.area===3;
 asphalt();
 let wood=0x55493b,steels=0x959d9a;
 let foliage=basic(mission.light===2?0x566478:0xbac8c7,{map:tex(images.pine),alphaTest:.33,side:T.DoubleSide});
 let tufts=paint(0xffffff,{side:T.DoubleSide});let leafGeo=geometry([-.5,0,0,.5,0,0,.65,1,0],[0,0,1,0,1,1]);
 foliage.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:uniforms.time,wind:uniforms.wind});s.vertexShader='uniform float time,wind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=uv.y*uv.y*(.12+wind*.26)*(.66+.26*sin(time*4.+instanceMatrix[3].z));')};
 for(let seg=0;seg<11;seg++){
 let b=batch(),fol=batch(),grass=batch(),wires=[],lit=batch();
 for(let i=0;i<5;i++){
 let z=956-seg*200-i*40,c=center(z),j=abs(nearestCross(z)-z)<10;
 if(!j){
 let side=mission.area===2?1:-1;
 let x=c+side*9;
 b.add(x,5.14,z,.26,10.3,.26,wood);b.add(x,9.4,z,3.7,.17,.24,wood);b.add(x,8.26,z,2.75,.14,.18,wood);
 for(let k of [-1,0,1]){
 b.add(x+k*1.6,9.62,z,.2,.3,.18,0x191c1b);
 let at=t=>[center(z-40*t)+side*9+k*1.6,9.72-3.6*t*(1-t),z-40*t];
 for(let u=0;u<6;u++)wires.push(...at(u/6),...at((u+1)/6))
 }
 if(i%2===0){b.add(x+side*.5,7.8,z,.8,1.3,.78,0x898e87);loose.push({x,z,y:7.8,kind:0,hit:false})}
 b.add(x-1.24*side,7.36,z,2.5,.1,.11,steels);lit.add(x-side*2.4,7.27,z,.75,.12,.52,0xffd69b);
 if(mission.light===2)halo(scene,x-side*2.4,7.16,z,5,0xffcb72,.89);
 let x2=c+offset+(i%2?16:-17);
 if(r()<(city?.97:rural?.4:.74))house(x2,z,r,city);
 if(r()<(city?1:rural?.26:.56))house(c-(city?23:25),z,r,city);
 if((city||r()<.33)&&!rural)house(c+(city?24:34),z-4,r,city);
 }
 for(let n=0;n<26;n++){
 let zz=z-r()*40,u=pick([-164,-98,-61,-40,-15,17,26,65,140],r)+(r()-.5)*7,x=center(zz)+u;
 if(abs(zz-nearestCross(zz))<9||waterLand(x,zz)||(!rural&&r()<.45))continue;
 let h=(rural?11:7)+r()*12;if(abs(u)<22&&zz>790)continue;
 for(let rot of [0,1.57])fol.add(x+cos(rot)*h*.13,h*.5-.4,zz-sin(rot)*h*.13,h*.73,h,1,0xffffff,0,rot)
 }
 for(let k=0;k<10;k++){
 let zz=z-k*4,cc=center(zz),angle=-Math.atan(slope(zz));
 if(abs(zz-nearestCross(zz))>8){
 for(let side of [-1,1]){
 if(!rural&&(side===1||city)){
 b.add(cc+side*7.42,.41,zz,.15,.83,.2,steels);b.add(cc+side*7.42,.67,zz,.17,.29,4.2,steels,0,angle);
 }
 if(k%2===0){
 b.add(cc+side*6.96,.42,zz,.11,.83,.12,0xe6e7dd);lit.add(cc+side*6.96,.71,zz,.13,.17,.14,0xfca434);
 }
 for(let q=0;q<13;q++){
 let w=zz-r()*4,x=center(w)+side*(7.7+r()*5.6);
 if(waterLand(x,w))continue;grass.add(x,-.16,w,.028+r()*.074,.31+r()*.68,.094,pick([0x5a5d2c,0x9e9251,0x48572d],r),0,r()*PI,-.34)
 }
 }
 }
 if(k===2&&r()<.37&&abs(zz-nearestCross(zz))>22){
 let x=cc+(r()<.5?-1:1)*(4.9+r()*1.1),o=group(scene,x,.4,zz);cyl(o,0,.1,0,.41,1,0xe05917,12,.32);cyl(o,0,.25,0,.365,.179,basic(0xf3deaf),12,.353);cyl(o,0,-.35,0,.465,.105,0x262525,12);loose.push({x,z:zz,y:.4,kind:1,hit:false,o})
 }
 }
 }
 let fg=fol.build(scene,new T.PlaneGeometry(1,1),foliage);if(fg)trees.push(fg);
 grass.build(scene,leafGeo,tufts);b.build(scene);lit.build(scene,unit,basic(0xffffff));
 let wireGeo=new T.BufferGeometry();wireGeo.setAttribute('position',new T.Float32BufferAttribute(wires,3));scene.add(new T.LineSegments(wireGeo,new T.LineBasicMaterial({color:0x172229,transparent:true,opacity:.82})))
 }
 let stops=[['Wrightsville Beach','Banks Channel','Shell Island'],['Wilmington','Cape Fear River','Port of Wilmington'],['Carolina Beach','Snow’s Cut','Kure Beach'],['Pender County','Rocky Point','Burgaw']][mission.area];
 for(let [i,z] of junctions.entries()){sign(center(z+21)+11,z+21,stops[Math.floor(i/2)],'←  INLAND     /     N  ↑',-.23);sign(center(z-18)+offset-10,z-18,'Coast Road','←   EAST     /     S  ↑',PI-.3)}
 // Water towers, docks and industrial cranes
 for(let z of [701,-137,-881]){
 let p=group(scene,center(z)-65,0,z),b=batch();
 for(let j of [-1,1])for(let k of [-1,1]){b.add(j*4,12,k*4,.45,24,.45,steels);b.add(j*4,12,0,.27,24,.3,steels,.34)}
 b.build(p);cyl(p,0,25,0,6.1,6,0xb4bbb8,20);cyl(p,0,29,0,6.2,2,0x5b6b70,20,.15);ball(p,0,22,0,6,3,6,0x969c98);sticker(p,0,25,6.12,7.5,1.4,labelTexture('CAPE FEAR','#173344','#acbcb9'));
 if(city){let a=batch();for(let k=0;k<3;k++){let x=87+k*38;a.add(x,23,0,3,46,4,0x96442a);a.add(x,38,-11,4,2,56,0xbd5f28);a.add(x,29,-33,.25,18,.25,0x151818);a.add(x,20,-33,10,4,4,0x424638)}a.build(p)}
 }
}
// Swap tiny distant facades for a single batch. Retain full destructible geometry nearby.
function updateDistrictDetail(){
 if(!game.distant){
  const proxy=new T.InstancedMesh(unit,paint(0xffffff),buildings.length*5);
  proxy.frustumCulled=false;scene.add(proxy);game.distant=proxy
 }
 let proxy=game.distant,n=0,cut=[190,290,440][profile.quality];
 for(const b of buildings){
  let d=dist(car,b);
  b.group.visible=d<cut||(b.stage===1&&b.hit<3.6&&d<540);
  if(b.group.visible||d>820||b.stage===2)continue;
  let height=b.y-b.stilts;
  inst(proxy,n,b.x,b.stilts+height/2,b.z,2*b.a,height,2*b.d,0,0,0);proxy.setColorAt(n++,col3.set(b.siding));
  if(b.stage===0)for(let side of [-1,1]){
   inst(proxy,n,b.x+side*b.a*.5,b.y+(b.city?.2:.8),b.z,b.a*1.2,.44,b.d*2+1.2,0,0,b.city?0:-side*.28);proxy.setColorAt(n++,col3.set(0x303a40))
  }
  if(b.stilts>1)for(let side of [-1,1]){
   inst(proxy,n,b.x+side*b.a*.83,b.stilts*.5,b.z,.61,b.stilts,b.d*1.8,0,0,0);proxy.setColorAt(n++,col3.set(0x544638))
  }
 }
 proxy.count=n;proxy.instanceMatrix.needsUpdate=true;if(proxy.instanceColor)proxy.instanceColor.needsUpdate=true
}
