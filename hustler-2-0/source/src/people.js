// Hustler 2.0: the people. Nine skinned characters who wait beside the table, chalk up, walk round it,
// get down behind the cue ball and shoot. Bodies: Microsoft Rocketbox (MIT), re-dressed in people/scripts.
// Every pose is solved in world space each frame: mocap (walk, idle, gestures) underneath, then a pool
// stance and two-bone IK on top, so hands sit on the cue for any aim and feet stay where they were put.
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

const BASE='assets/people/',PI=Math.PI,TAU=PI*2;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Qn=()=>new T.Quaternion();
const {sin,cos,abs,min,max,hypot,sqrt,atan2,acos,exp,sign}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,ease=x=>{x=clamp(x);return x*x*(3-2*x)},sm=(a,b,x)=>ease((x-a)/(b-a));
const wrap=a=>{a=(a+PI)%TAU;return a<0?a+PI:a-PI},damp=(r,dt)=>1-exp(-r*dt);
const FLOOR=-.79,CUE=1.47,X=V(1,0,0),Y=V(0,1,0);
const cueR=s=>.0063+(.0146-.0063)*clamp(s/CUE)**1.15;

// walk: clip, rest: how they wait, hold: height of the hand on a standing cue, look: [butt, wrap] of their own cue
export const PEOPLE={
  rae:    {name:'Rae Tully',        walk:'walkF', idle:'idleF', talk:'talkF', rest:['cue','hip'],  butt:'2a1712',wrap:'101012',belly:0,   pace:1.05},
  roy:    {name:'Captain Roy Tillery',walk:'stroll',idle:'idleM2',talk:'talkM2',rest:['both','cue'],butt:'5a2f1a',wrap:'c8bda6',belly:.03,pace:.86},
  voss:   {name:'Sterling Voss',    walk:'cool',  idle:'idleM', talk:'talkM', rest:['fold','cue'], butt:'0d0d10',wrap:'77777f',belly:.0, pace:1.0},
  tug:    {name:'Tug Barlow',       walk:'walk',  idle:'idleM2',talk:'talkM', rest:['fold','cue'], butt:'6b3d1c',wrap:'1a1a1a',belly:.065,pace:.95},
  loretta:{name:'Loretta Pike',     walk:'walkF', idle:'idleF', talk:'talkF', rest:['hip','cue'],  butt:'7a1420',wrap:'b8a47c',belly:.0, pace:1.0},
  deacon: {name:'Deacon Price',     walk:'stroll',idle:'idleM', talk:'talkM2',rest:['both','cue'], butt:'3a1d10',wrap:'d9cba8',belly:.025,pace:.80},
  wade:   {name:'Wade Cobb',        walk:'cool',  idle:'idleM2',talk:'talkM', rest:['cue','fold'], butt:'8a5a2a',wrap:'203050',belly:.0, pace:1.05},
  wyatt:  {name:'Wyatt Cobb',       walk:'walk',  idle:'idleM', talk:'talkM2',rest:['fold','cue'], butt:'22262a',wrap:'8a2e24',belly:.0, pace:1.05,base:'wade'},
  inez:   {name:'Professor Inez Duarte',walk:'walkF',idle:'idleF',talk:'talkF',rest:['cue','fold'],butt:'43304a',wrap:'e6dccb',belly:.0,pace:1.0}
};

// ---------------------------------------------------------------- loading
let clipsP;const cache=new Map();
const gl=new GLTFLoader(),tl=new T.TextureLoader();
function clips(){return clipsP??=(async()=>{
  const b=await (await fetch(BASE+'clips.bin')).arrayBuffer(),n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,nb=h.bones.length;
  for(const c of Object.values(h.clips)){c.q=new Int16Array(b,o+c.off,c.n*nb*4);c.p=new Int16Array(b,o+c.poff,c.n*3);c.len=(c.n-1)/c.fps}
  return h})().catch(e=>{clipsP=null;throw e})}
function remember(key,make){let e=cache.get(key);if(!e){e={n:0,p:make()};e.p.catch(()=>cache.delete(key));cache.set(key,e)}e.n++;return e.p}
function release(key){const e=cache.get(key);if(e&&--e.n<=0){cache.delete(key);e.p.then(v=>v.dispose?.()).catch(()=>{})}}
function tex(file,size,srgb){return remember(file+size,async()=>{const t=await tl.loadAsync(BASE+file);
  if(size&&t.image.width>size){const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(t.image,0,0,size,size);t.image=c}
  t.flipY=false;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t})}
function model(id){return remember(id+'.glb',async()=>{
  const g=await gl.loadAsync(BASE+id+'.glb'),ex=g.scene.userData,geo={};g.scene.traverse(o=>{if(o.isMesh)geo[o.name]=o.geometry});
  for(const k of ['head','hair'])if(geo[k]&&ex.morph[k]){const m=ex.morph[k],a=(await g.parser.getDependency('accessor',m.acc)).array,n=m.count*3;
    geo[k].morphAttributes.position=ex.morph.names.map((_,i)=>{const f=new Float32Array(n);for(let j=0;j<n;j++)f[j]=a[i*n+j]*m.scale;return new T.BufferAttribute(f,3)});geo[k].morphTargetsRelative=true}
  return {geo,ex,dispose(){for(const x of Object.values(geo))x.dispose()}}})}
let weaveT;
function weave(){ // twill: a small tangent-space tile shared by all cloth
  if(weaveT)return weaveT;const n=64,h=new Float32Array(n*n),b=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x+y*.5)%8/8,v=y%4/4;h[y*n+x]=abs(sin(u*PI))*.8+abs(sin(v*PI))*.5+((x*73+y*151+(x*y)%17*31)%97)/97*.35}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=4*(y*n+x);b[i]=128-(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*46;b[i+1]=128-(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*46;b[i+2]=255;b[i+3]=255}
  const t=new T.DataTexture(b,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return weaveT=t}

// ---------------------------------------------------------------- materials
const LIGHTS='#include <lights_physical_pars_fragment>';
// skin: light creeps past the edge of the shadow, red first
const softSkin=T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
  'float nlS=dot(geometryNormal,directLight.direction);vec3 wS=vec3(.30,.14,.09);vec3 sS=saturate((nlS+wS)/(1.+wS));sS*=sS*(vec3(1.)+.05*(1.-sS));\n\treflectedLight.directDiffuse += directLight.color*mix(sS,vec3(dotNL),.25) * BRDF_Lambert( material.diffuseColor );');
// light thrown back up by the lit cloth: faces, chins and the undersides of hands and sleeves
const BOUNCE={value:new T.Color(.05,.085,.07)};
const SPILL={value:new T.Color(1.33,.95,.63)}; // lamp light scattered off the table reaches whoever stands near it
export function setSpill(k){k*=1.9;SPILL.value.setRGB(.70*k,.50*k,.33*k)}
function bounce(s){s.uniforms.clothUp=BOUNCE;s.uniforms.spill=SPILL;s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=transformed;');
  s.fragmentShader='uniform vec3 clothUp,spill;varying vec3 vWp;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 wn=inverseTransformDirection(normal,viewMatrix);float o=length(max(abs(vWp.xz)-vec2(1.0,.45),0.)),up=saturate(.35-wn.y*.75);outgoingLight+=diffuseColor.rgb*clothUp*up*exp(-o*2.6)*smoothstep(-.12,.02,vWp.y)*exp(-max(vWp.y,0.)*1.7)*2.3;
 vec3 gl=vec3(-vWp.x,.22-vWp.y*.7,-vWp.z);gl/=length(gl)+.55;outgoingLight+=diffuseColor.rgb*spill*max(.34+.66*dot(wn,gl),0.)*smoothstep(-1.1,.1,vWp.y)/(1.15+o*o*1.1);
 float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);outgoingLight+=(diffuseColor.rgb*.75+.045)*spill*rim*.55*smoothstep(-.9,.2,vWp.y);outgoingLight+=diffuseColor.rgb*spill*.085;}
#include <opaque_fragment>`)}
export function setClothBounce(hex,k=1){const c=new T.Color(hex);BOUNCE.value.set(.22*c.r+.02,.22*c.g+.02,.22*c.b+.02).multiplyScalar(k)}
function bodyMat(map,normalMap,rm){
  const m=new T.MeshStandardMaterial({map,normalMap,roughnessMap:rm,metalnessMap:rm,roughness:1,metalness:1,normalScale:new T.Vector2(1.1,1.1)});
  m.onBeforeCompile=s=>{s.uniforms.weave={value:weave()};s.fragmentShader='uniform sampler2D weave;\n'+s.fragmentShader
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;vec4 texelRoughness=texture2D(roughnessMap,vRoughnessMapUv);roughnessFactor*=texelRoughness.r;')
    .replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;','mapN.xy *= normalScale; mapN.xy += (texture2D(weave,vNormalMapUv*46.).xy*2.-1.)*.30*smoothstep(.62,.8,texture2D(roughnessMap,vRoughnessMapUv).r);'))
    .replace('#include <opaque_fragment>','outgoingLight+=reflectedLight.directDiffuse*smoothstep(.6,.85,roughnessFactor)*.55*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);\n#include <opaque_fragment>')};
  {const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);bounce(s)}}m.customProgramCacheKey=()=>'h2-body';return m}
function headMat(map,normalMap,rm){
  const m=new T.MeshStandardMaterial({map,normalMap,roughnessMap:rm,roughness:1,metalness:0,normalScale:new T.Vector2(1,1)});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace(LIGHTS,softSkin)};
  {const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);bounce(s)}}m.customProgramCacheKey=()=>'h2-head';return m}
function hairMat(map){const m=new T.MeshStandardMaterial({map,roughness:.6,metalness:0,side:T.DoubleSide,alphaTest:.42});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};{const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);bounce(s)}}m.customProgramCacheKey=()=>'h2-hair';return m}
function accMat(){ // vertex colour; alpha says what it is: 1 cloth, .6 gloss, .2 metal
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,side:T.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.weave={value:weave()};s.vertexShader='varying vec2 vWv;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvWv=(uv-.5)*4.;');
    s.fragmentShader='uniform sampler2D weave;varying vec2 vWv;\n'+s.fragmentShader
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vColor.a>.8?.92:vColor.a>.4?.22:.26;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vColor.a<.4?.9:0.;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(vColor.a>.8){vec3 wv=texture2D(weave,vWv*22.).xyz*2.-1.;normal=normalize(normal+.32*(wv.x*normalize(dFdx(vViewPosition)+1e-6)+wv.y*normalize(dFdy(vViewPosition)+1e-6)));}')
    .replace('#include <opaque_fragment>','diffuseColor.a=1.;\n#include <opaque_fragment>')};
  {const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);bounce(s)}}m.customProgramCacheKey=()=>'h2-acc';return m}

// ---------------------------------------------------------------- their own cue: butt at the origin, pointing up
function cueGeo(c){
  const h=x=>new T.Color('#'+x),R=[[0,.0125,'151515'],[.012,.0146,'151515'],[.012,.0146,c.butt],[.20,.0140,c.butt],[.20,.0141,'d8c79c'],[.204,.0141,'d8c79c'],[.204,.0139,c.wrap],[.50,.0126,c.wrap],[.50,.0127,'d8c79c'],[.504,.0127,'d8c79c'],[.504,.0125,c.butt],[.735,.0108,c.butt],[.735,.0109,'c9a659'],[.747,.0109,'c9a659'],[.747,.0107,'dcb983'],[1.10,.0083,'e2c08c'],[1.437,.0064,'e2c08c'],[1.437,.0064,'f2eee2'],[1.457,.0063,'f2eee2'],[1.457,.0063,'33506f'],[1.468,.0058,'33506f'],[1.47,.003,'33506f']];
  const n=10,P=[],N=[],C=[],I=[];R.forEach(([y,r,k],j)=>{const q=h(k);for(let i=0;i<=n;i++){const a=i/n*TAU;P.push(cos(a)*r,y,sin(a)*r);N.push(cos(a),0,sin(a));C.push(q.r,q.g,q.b)}if(j)for(let i=0;i<n;i++){const a=(j-1)*(n+1)+i,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}

// ---------------------------------------------------------------- the table as an obstacle (three axes: x, z)
let TB=null;
function table(){if(TB)return TB;const t=globalThis.BPH.T;return TB={hx:t.hx,hy:t.hy,fx:t.frame.x1,fy:t.frame.y1,R:t.R,top:t.railTopZ,wood:t.railWoodZ,cw:t.CW,pockets:t.pockets}}
function surface(x,z){const t=table(),q=max(abs(x)-t.hx,abs(z)-t.hy);return q<0?0:q<t.cw?lerp(t.top,t.wood,q/t.cw):q<t.fx-t.hx?t.wood:-1}
// ring coordinate: u runs round the frame (metres, corners counted as arcs of radius ARC), o is the distance from it
const ARC=.62;
function ringLen(){const t=table();return 4*(t.fx+t.fy)+TAU*ARC}
function ringPos(u,o,out){const t=table(),L=ringLen(),q=PI/2*ARC;u=((u%L)+L)%L;
  const S=[[2*t.fx,-t.fx,-t.fy,1,0,0,-1],[2*t.fy,t.fx,-t.fy,0,1,1,0],[2*t.fx,t.fx,t.fy,-1,0,0,1],[2*t.fy,-t.fx,t.fy,0,-1,-1,0]];
  for(let i=0;i<4;i++){const s=S[i];if(u<s[0])return out.set(s[1]+s[3]*u+s[5]*o,0,s[2]+s[4]*u+s[6]*o);u-=s[0];
    if(u<q){const a=u/ARC,cx=s[1]+s[3]*s[0],cz=s[2]+s[4]*s[0];return out.set(cx+(s[5]*cos(a)+s[3]*sin(a))*o,0,cz+(s[6]*cos(a)+s[4]*sin(a))*o)}u-=q}
  return out.set(-t.fx,0,-t.fy-o)}
const RP={u:0,o:0};
function ringProject(x,z){const t=table(),q=PI/2*ARC,cx=clamp(x,-t.fx,t.fx),cz=clamp(z,-t.fy,t.fy);let dx=x-cx,dz=z-cz;const a=2*t.fx,b=2*t.fy;
  if(!dx&&!dz){const l=[t.fy+z,t.fx-x,t.fy-z,t.fx+x],i=l.indexOf(min(...l));RP.o=-l[i];RP.u=i===0?x+t.fx:i===1?a+q+z+t.fy:i===2?a+b+2*q+t.fx-x:2*a+b+3*q+t.fy-z;return RP}
  RP.o=hypot(dx,dz);
  if(!dx)RP.u=dz<0?x+t.fx:a+b+2*q+t.fx-x;else if(!dz)RP.u=dx>0?a+q+z+t.fy:2*a+b+3*q+t.fy-z;
  else if(dz<0&&dx>0)RP.u=a+atan2(dx,-dz)*ARC;else if(dx>0)RP.u=a+q+b+atan2(dz,dx)*ARC;else if(dz>0)RP.u=2*a+b+2*q+atan2(-dx,dz)*ARC;else RP.u=2*a+2*b+3*q+atan2(-dz,-dx)*ARC;
  return RP}
function outside(p,m){const t=table(),cx=clamp(p.x,-t.fx,t.fx),cz=clamp(p.z,-t.fy,t.fy),dx=p.x-cx,dz=p.z-cz,d=hypot(dx,dz);
  if(!dx&&!dz){const l=[t.fy+p.z,t.fx-p.x,t.fy-p.z,t.fx+p.x],i=l.indexOf(min(...l));if(i===0)p.z=-t.fy-m;else if(i===1)p.x=t.fx+m;else if(i===2)p.z=t.fy+m;else p.x=-t.fx-m}
  else if(d<m){p.x=cx+dx/d*m;p.z=cz+dz/d*m}return p}

// ---------------------------------------------------------------- frames and limbs
const M=new T.Matrix4(),f1=V(),f2=V(),f3=V();
function frame(out,x,y){f1.copy(x).normalize();f2.copy(y).addScaledVector(f1,-y.dot(f1));if(f2.lengthSq()<1e-9)f2.set(-f1.y,f1.x,.001).addScaledVector(f1,0);f2.normalize();f3.crossVectors(f1,f2);return out.setFromRotationMatrix(M.makeBasis(f1,f2,f3))}
const yawQ=(q,a)=>q.setFromAxisAngle(Y,a);
const fwd=(a,o)=>o.set(-sin(a),0,-cos(a)),yawOf=(x,z)=>atan2(-x,-z);
const a1=V(),a2=V(),a3=V(),a4=V(),a5=V(),jn=V(),end=V(),q1=Qn(),q2=Qn(),q3=Qn(),q4=Qn(),qf=Qn();
function twist(q,ax){let t=2*atan2(q.x*ax.x+q.y*ax.y+q.z*ax.z,q.w);if(t>PI)t-=TAU;if(t<-PI)t+=TAU;return t}
function limb(L,a,c,pole,A,B,reach=1.02){ // two bones from a to c; returns the joint in jn and the tip in end
  a1.subVectors(c,a);let d=a1.length();a1.multiplyScalar(1/(d||1));const full=L.l1+L.l2;let k=1;if(d>full*.995)k=min(reach,d/(full*.995));
  const l1=L.l1*k,l2=L.l2*k;d=clamp(d,abs(l1-l2)+.02,(l1+l2)*.9992);a2.copy(pole).addScaledVector(a1,-pole.dot(a1));if(a2.lengthSq()<1e-8)a2.set(.01,0,-1).addScaledVector(a1,a1.z);a2.normalize();
  const al=(l1*l1-l2*l2+d*d)/(2*d),h=sqrt(max(0,l1*l1-al*al));jn.copy(a).addScaledVector(a1,al).addScaledVector(a2,h);end.copy(a).addScaledVector(a1,d);
  A.copy(frame(qf,a3.subVectors(jn,a),a2)).multiply(L.q1);B.copy(frame(qf,a3.subVectors(end,jn),a2)).multiply(L.q2)}

const NAMES=['hips','spine','spine1','chest','neck','head','eyeL','eyeR'];
class Rig{
  constructor(ex,clipBones){
    this.order=ex.order;this.i={};this.rest={};this.b=[];this.pos=[];this.q=[];this.inv=[];const s=this.scale=ex.scale;
    ex.order.forEach((n,i)=>{this.i[n]=i;const p=V(...ex.joints[n]);this.rest[n]=p;const b=new T.Bone();b.matrixAutoUpdate=false;b.matrixWorldAutoUpdate=false;b.name=n;this.b.push(b);this.pos.push(p.clone());this.q.push(Qn());this.inv.push(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z))});
    this.skel=new T.Skeleton(this.b,this.inv);const r=this.rest;this.eye=V(...ex.eye);
    this.ci=clipBones.map(n=>this.i[n]);this.cInv=clipBones.map(n=>{const q=ex.restq[n];return new T.Quaternion(q[1],q[2],q[3],q[0]).invert()});this.cIdx={};clipBones.forEach((n,i)=>this.cIdx[n]=i);
    this.sides=['L','R'].map((k,i)=>{const sd=i?1:-1,o={k,sd};
      const mk=(a,b,c,poleV)=>{const u=r[b+k].clone().sub(r[a+k]),l=r[c+k].clone().sub(r[b+k]),p=poleV;return{l1:u.length(),l2:l.length(),q1:frame(Qn(),u,p).invert(),q2:frame(Qn(),l,p).invert(),d1:u.clone().normalize(),d2:l.clone().normalize()}};
      const mid=r['arm'+k].clone().add(r['hand'+k]).multiplyScalar(.5);o.arm=mk('arm','fore','hand',r['fore'+k].clone().sub(mid));o.leg=mk('thigh','calf','foot',V(0,0,-1));
      const h=r['hand'+k],F=r['f2a'+k].clone().sub(h).normalize(),ac=r['f1a'+k].clone().sub(r['f4a'+k]),N=V().crossVectors(F,ac).multiplyScalar(sd).normalize();if(N.y+N.x*sd<0)N.negate();const Tm=V().crossVectors(F,N).multiplyScalar(-sd);
      o.hB=Qn().setFromRotationMatrix(new T.Matrix4().makeBasis(F,N,V().crossVectors(F,N))).invert();o.loc=p=>V(p.x*F.x+p.y*F.y+p.z*F.z,p.dot(N),p.dot(Tm));
      o.F=F;o.N=N;o.Tm=Tm;const ld=(n,m)=>r[n+k].clone().sub(r[m+k]);
      o.fing=[0,1,2,3,4].map(f=>{const a=o.loc(ld(`f${f}a`,'hand')),b=o.loc(ld(`f${f}b`,`f${f}a`)),c=o.loc(ld(`f${f}c`,`f${f}b`)),tip=c.clone().multiplyScalar(f?.95:1.0);return{a,b,c,tip,ia:this.i[`f${f}a${k}`],ib:this.i[`f${f}b${k}`],ic:this.i[`f${f}c${k}`]}});
      const toe=r['toe'+k].clone().sub(r['foot'+k]);o.toeYaw=yawOf(toe.x,toe.z);o.ankle=r['foot'+k].y;o.toeLen=hypot(toe.x,toe.z);
      o.roll=0;o.live=false;o.w=V();o.hq=Qn();o.pole=V();o.S=V();o.clipW=V();o.clipQ=Qn();o.clipE=V();
      o.curl=[0,1,2,3,4].map(f=>f?[.35,.5,.3,0]:[0,0,0,0]);o.thumb=[V(),V(),V()];o.thumbOn=0;
      o.foot={p:V(),yaw:0,pitch:0,toe:0,sw:-1,p0:V(),p1:V(),y0:0,y1:0,h:.06,d:.34,lock:false,lp:V(),ly:0,off:V(),want:V(),wy:0};return o});
    this.head=r.head;
  }
}

// ---------------------------------------------------------------- the crowd knows about itself
const crowd=new Set();
const CLIPPED=22;

export async function createPerson(scene,id,{quality='high'}={}){
  const cfg=PEOPLE[id]||PEOPLE.rae,base=cfg.base||id,hq=quality!=='low',sz=hq?1024:512;
  const files=[[id+'-b.webp',sz,1],[base+'-bn.webp',sz,0],[id+'-h.webp',sz,1],[base+'-hn.webp',sz,0],[id+'-r.webp',512,0]];
  const [CL,md,...tx]=await Promise.all([clips(),model(base),...files.map(f=>tex(...f))]);
  const hairT=md.geo.hair?await tex(base+'-o.webp',512,1):null;
  const rig=new Rig(md.ex,CL.bones),R=rig.rest,I=rig.i,P=rig.pos,Qs=rig.q,S=rig.scale,sides=rig.sides;
  const root=new T.Group();root.name='person-'+id;const mats=[bodyMat(tx[0],tx[1],tx[4]),headMat(tx[2],tx[3],tx[4])],sphere=new T.Sphere(V(),1.25),meshes=[];
  const add=(g,m,shadow=true)=>{const o=new T.SkinnedMesh(g,m);o.bindMode=T.DetachedBindMode;o.bind(rig.skel,new T.Matrix4());o.boundingSphere=sphere;o.castShadow=shadow&&hq;o.receiveShadow=true;o.matrixAutoUpdate=false;root.add(o);meshes.push(o);return o};
  add(md.geo.body,mats[0]);const headM=add(md.geo.head,mats[1]);let hairM=null;if(md.geo.hair){const m=hairMat(hairT);mats.push(m);hairM=add(md.geo.hair,m)}
  if(md.geo.acc){const m=accMat();mats.push(m);let g=md.geo.acc;add(g,m)}
  const cueM=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:0}),_=cueM.onBeforeCompile=bounce,cue=new T.Mesh(cueGeo(cfg),cueM);cue.castShadow=hq;cue.receiveShadow=true;root.add(cue);mats.push(cueM);
  const chalkM=new T.MeshStandardMaterial({color:'#3f79b8',roughness:.95}),chalk=new T.Mesh(new T.BoxGeometry(.022,.022,.022),chalkM);chalk.visible=false;root.add(chalk);mats.push(chalkM);
  scene.add(root);
  const L1=sides[0].leg,legLen=L1.l1+L1.l2,L1a=sides[0].arm.l1+sides[0].arm.l2,ankle=sides[0].ankle,hipH=R.hips.y,torso=R.armL.clone().add(R.armR).multiplyScalar(.5).distanceTo(R.hips),shW=(R.armR.x-R.armL.x)/2;
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(id.split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0xffffff|1);

  // ---- state
  const s={role:'watch',x:0,z:0,yaw:0,v:0,walk:0,phase:rnd(),path:null,sig:0,down:false,shot:null,hold:0,post:null,cueMode:'floor',cm:{},chalkT:0,think:0,stood:0,spotBad:9,
    act:null,actT:0,actW:0,face:{},blink:1+rnd()*3,look:V(0,0,0),lookT:0,eyeT:V(),headQ:Qn(),headSet:false,restK:0,restT:4+rnd()*6,idleT:rnd()*9,hand:1,cueB:V(),cueD:V(0,1,0),cueSet:false,gripS:.9,talk:0,saw:0,jaw:0,modePrev:'',followT:9,strike:0};
  const base0={q:Array.from({length:CLIPPED},Qn),p:V()},walkP={q:Array.from({length:CLIPPED},Qn),p:V()},actP={q:Array.from({length:CLIPPED},Qn),p:V()};
  const ST={hip:V(),qH:Qn(),q1:Qn(),q2:Qn(),qC:Qn(),feet:[{p:V(),yaw:0,pitch:0},{p:V(),yaw:0,pitch:0}],h:1,ok:false,tip0:V(),dn:V(),elev:.09,sb:.19,sg:1.15,gap:.03,lift:0,B:V(),d:V(),r:V(),eyeAt:V(),stood:V()};

  // ---- mocap
  const qa=Qn(),qb=Qn();
  function sample(c,t,out,yaw){const n=c.n-1;let f=t*c.fps;f=c.loop?((f%n)+n)%n:clamp(f,0,n-.001);const i=f|0,k=f-i,q=c.q,nb=CLIPPED;yawQ(q4,yaw);
    for(let b=0;b<nb;b++){const a=(i*nb+b)*4,e=a+nb*4;qa.set(lerp(q[a+1],q[e+1],k),lerp(q[a+2],q[e+2],k),lerp(q[a+3],q[e+3],k),lerp(q[a],q[e],k)).normalize();out.q[b].copy(q4).multiply(qa).multiply(rig.cInv[b])}
    const p=c.p,a=i*3;out.p.set(lerp(p[a],p[a+3],k)*1e-4,lerp(p[a+1],p[a+4],k)*1e-4,lerp(p[a+2],p[a+5],k)*1e-4);return out}
  const off=V(),tmp=V(),tmp2=V(),tmp3=V(),tmp4=V();
  const child=(o,par,qpar,n,pn)=>o.copy(R[n]).sub(R[pn]).applyQuaternion(qpar).add(par);

  // ---- where the cue lies (the same rule as the table's own cue)
  function cueLine(G,ball,ang,sx,sy,out){const t=table(),ca=cos(ang),sa=sin(ang),r=t.R,ox=sx*.5*r,oz=sy*.5*r,dep=sqrt(max(0,r*r-ox*ox-oz*oz)),bx=ball.x-sa*ox,by=ball.y+ca*ox,tz=r+oz,tx=bx-ca*(dep+.015),ty=by-sa*(dep+.015);
    let e=.075;const at=(q,h)=>{e=max(e,atan2(h-tz,max(q,.012)))},gx=-ca,gy=-sa,ed=(hx,hy)=>min(gx>1e-6?(hx-tx)/gx:gx<-1e-6?(-hx-tx)/gx:9,gy>1e-6?(hy-ty)/gy:gy<-1e-6?(-hy-ty)/gy:9),s0=max(0,ed(t.hx,t.hy)),s1=max(0,ed(t.fx,t.fy));
    if(s0<CUE){at(s0,t.top+.004+cueR(s0));at(min(s1,CUE),t.wood+.007+cueR(min(s1,CUE)))}
    for(const b of G.balls||[]){if(!b||!b.onTable||b.id===0)continue;const dx=b.x-tx,dy=b.y-ty,q=dx*gx+dy*gy;if(q<-.01||q>CUE)continue;const la=abs(dx*gy-dy*gx),rr=r+cueR(max(q,0))+.003;if(la<rr)at(max(q,.03),r+sqrt(rr*rr-la*la))}
    e=min(e,.62);out.elev=e;out.dn.set(-ca*cos(e),sin(e),-sa*cos(e));out.tip0.set(bx,tz,by).addScaledVector(out.dn,dep);out.d.set(ca,0,sa);out.r.set(-sa,0,ca);out.s0=s0;out.s1=s1}

  // ---- choose where to stand for a shot: right- or left-handed, behind or beside the line
  const cand=V(),PL={tip0:V(),dn:V(),d:V(),r:V()};
  function plan(G,ball,ang){const sh={ang,x:ball.x,y:ball.y,h:1,s:1.15,l:-.1,cost:1e9};const d=a3.set(cos(ang),0,sin(ang)).clone(),r=V(-sin(ang),0,cos(ang)),t=table(),m=.155+cfg.belly;cueLine(G,ball,ang,0,0,PL);const si=1.06-.75*max(0,PL.elev-.12);
    for(const h of [1,-1])for(let l=.10;l<=1.02;l+=.09)for(let q=.45;q<=1.62;q+=.09){cand.set(ball.x,0,ball.y).addScaledVector(d,-q).addScaledVector(r,-h*l);
      const dx=max(abs(cand.x)-t.fx,0),dz=max(abs(cand.z)-t.fy,0);if(hypot(dx,dz)<m-1e-3)continue;
      const reach=hypot(q-.58,l-.10),over=max(0,reach-.62*S);let c=((q-si)*1.1)**2+((l-.12)*.85)**2+over*over*40+(h<0?.16:0)+(q<.58?(.58-q)*.8:0);
      if(c<sh.cost)Object.assign(sh,{cost:c,h,s:q,l,over})}
    return sh}

  // ---- the stance itself
  const TT=V(),hd=V(),SL=V(),SR=V(),up=V(),rt=V(),bk=V(),nose=V(),err=V();
  function basis(q,right,upv){rt.copy(right).addScaledVector(upv,-right.dot(upv)).normalize();bk.crossVectors(rt,upv);return q.setFromRotationMatrix(M.makeBasis(rt,upv,bk))}
  function stance(G,sh,ball,ang,sx,sy){
    const o=ST;if(o.key===sh&&o.kt===3&&abs(o.ka-ang)<1e-5&&o.kx===sx&&o.ky===sy)return o;o.kt=o.key===sh&&abs(o.ka-ang)<1e-5?(o.kt||0)+1:0;o.key=sh;o.ka=ang;o.kx=sx;o.ky=sy; // nothing moved: keep the solution
    cueLine(G,ball,ang,sx,sy,o);const {d,r,dn}=o,h=sh.h,t=table(),lo=h>0?0:1; // lo: bridge side (0 left)
    o.h=h;
    // bridge length: on the cloth if there is room, otherwise on the rail; keep off pockets and other balls
    const deep=clamp(sh.over/.15)*.08;let sb=o.s0>.315+deep?.19+deep:o.s0>.235?o.s0-.118:max(.105,o.s0+.066),best=1e9,pick=sb;
    for(const k of [0,.03,-.03,.06,.09,-.05,.12]){const q=sb+k;if(q<.095||q>.33)continue;let c=abs(k)*1.2;const x=o.tip0.x+dn.x*(q+.03),z=o.tip0.z+dn.z*(q+.03);
      for(const p of t.pockets)c+=max(0,.088-hypot(p.x-x,p.y-z))*30;for(const b of G.balls||[])if(b&&b.onTable&&b.id!==0)c+=max(0,.082-hypot(b.x-x-(-r.x*h*.03),b.y-z+r.z*h*.03))*22;const nz=o.s0-q;if(nz>-.045&&nz<.10)c+=.35;if(o.s1-q<.02)c+=(.02-(o.s1-q))*9;if(c<best){best=c;pick=q}}
    if(sh.sb==null||abs(sh.sb-pick)>.02&&s.sig<.4)sh.sb=pick;sb=o.sb=sh.sb;const B=o.B.copy(o.tip0).addScaledVector(dn,sb);
    // hips
    o.hip.set(ball.x,0,ball.y).addScaledVector(d,-sh.s).addScaledVector(r,-h*sh.l);outside(o.hip,.155+cfg.belly);
    const hs=-tmp.set(o.hip.x-ball.x,0,o.hip.z-ball.y).dot(d),hl=-h*tmp.dot(r),side=sm(.25,.8,hl);
    // feet: bridge-side foot leads, the other trails and turns out
    const F=o.feet[lo],K=o.feet[1-lo],face=yawOf(d.x,d.z),fr=lerp(.20,.24,side),bkw=lerp(.24,.20,side);
    F.p.copy(o.hip).addScaledVector(d,fr*S).addScaledVector(r,-h*.13*S);K.p.copy(o.hip).addScaledVector(d,-bkw*S).addScaledVector(r,h*lerp(.13,.02,side)*S);
    outside(F.p,.13);outside(K.p,.16);const ap=tmp2.subVectors(F.p,K.p);ap.y=0;const al=ap.length();if(al<.34){K.p.addScaledVector(al>.05?ap.normalize():ap.copy(d),-(.34-al));outside(K.p,.16)}
    F.yaw=face-h*.12-h*side*.55;K.yaw=face-h*lerp(.72,1.0,side);F.pitch=K.pitch=0;F.p.y=K.p.y=FLOOR+ankle;
    // shoulders: low over the line, chin just above the cue; a long reach goes lower still
    const cy=q=>o.tip0.y+dn.y/hypot(dn.x,dn.z)*q,sc=max(.40,lerp(.62,.56,side)-.42*max(0,o.elev-.11)),over=max(0,hypot(hs-sc,hl-.10)-.52*S),lift=o.lift=ease(clamp((over-.07)/.17));TT.set(ball.x,0,ball.y).addScaledVector(d,-sc).addScaledVector(r,-h*lerp(.10,.13,side));TT.y=cy(sc)+lerp(.222,.165,clamp(over/.2))*S;
    if(lift>0){ // lie into it: thighs on the rail, the back leg comes up
      tmp.set(TT.x-o.hip.x,0,TT.z-o.hip.z).normalize();o.hip.addScaledVector(tmp,.13*lift);K.p.addScaledVector(tmp,-.16*lift);K.p.y+=.32*lift;K.pitch=-.95*lift;F.pitch=-.42*lift;F.p.y+=.05*lift;F.p.addScaledVector(tmp,.02)}
    let hy=FLOOR+hipH-.012+.10*lift;const maxH=f=>{const dx=hypot(f.p.x-o.hip.x,f.p.z-o.hip.z)-.03;return f.p.y+sqrt(max(.2,(legLen*.996)**2-dx*dx))};hy=min(hy,maxH(F),lift>.2?9:maxH(K)+.015);o.hip.y=hy;
    const sr=tmp4.copy(d).multiplyScalar(-h*lerp(.66,.70,side)).addScaledVector(r,lerp(.76,.70,side)).addScaledVector(Y,h*.10).normalize(); // character's left-to-right shoulder line
    const goal=TT.clone(),hip0=tmp3.copy(o.hip).clone();hd.subVectors(TT,o.hip).normalize();
    for(let it=0;it<10;it++){
      // pelvis tips about half as far as the back
      up.copy(Y).lerp(hd,.62).normalize();tmp.copy(d).multiplyScalar(-h*.55).addScaledVector(r,.84);basis(o.qH,tmp,up);
      up.copy(hd).addScaledVector(Y,.16).normalize();basis(o.qC,sr,up);o.q1.copy(o.qH).slerp(o.qC,.38);o.q2.copy(o.qH).slerp(o.qC,.75);
      chain(o.hip,o.qH,o.q1,o.q2,o.qC);const C=P[3];child(SL,C,o.qC,'armL','chest');child(SR,C,o.qC,'armR','chest');err.copy(goal).sub(tmp.addVectors(SL,SR).multiplyScalar(.5));
      // eyes over the cue
      child(tmp2,C,o.qC,'neck','chest');tmp3.copy(tmp2).addScaledVector(up,.066*S).addScaledVector(d,.10*S).addScaledVector(Y,.115*S);const es=-tmp.copy(tmp3).sub(o.tip0).dot(d),el=tmp.dot(r);err.addScaledVector(r,-el*.55);const ye=(cy(es)+.172*S*cos(o.elev)-tmp3.y)*.45*(1-lift);if(it<6)goal.addScaledVector(r,-el*.2);
      tmp.copy(o.B).addScaledVector(d,-.082*S).sub(lo?SR:SL);const ex=tmp.length()-(L1a*.985);err.y+=ex>-.01?min(0,ye):ye;if(ex>0){if(it>3)goal.addScaledVector(tmp.normalize(),ex*.8);else err.addScaledVector(tmp.normalize(),ex)}else if(ex<-L1a*.13)err.addScaledVector(tmp.setY(tmp.y*.4).normalize(),(ex+L1a*.13)*.8);
      // turn the back towards the error; what a turn cannot fix, the hips give a little
      const along=err.dot(hd);hd.addScaledVector(err,.85/torso);hd.y=max(hd.y,-.02);hd.normalize();
      if(it>1){tmp.copy(hd).multiplyScalar(along*.6);tmp.y=0;o.hip.add(tmp);tmp.subVectors(o.hip,hip0).setY(0);const l=tmp.length(),mx=.13;if(l>mx)tmp.multiplyScalar(mx/l);o.hip.x=hip0.x+tmp.x;o.hip.z=hip0.z+tmp.z;const y=o.hip.y;outside(o.hip,lerp(.135,.0,lift)+cfg.belly);o.hip.y=y}}
    // grip under the elbow
    const G_=h>0?SR:SL,gs=-tmp.copy(G_).sub(o.tip0).dot(d);const want=clamp(gs+.20*S,.62,1.30);o.sg=want;o.ok=true;return o}
  function chain(hip,qH,qa_,qb_,qC){P[0].copy(hip);child(P[1],P[0],qH,'spine','hips');child(P[2],P[1],qa_,'spine1','spine');child(P[3],P[2],qb_,'chest','spine1')}

  // ---- fingers
  const fq=Qn(),fp=V(),ax=V(),zq=Qn();
  function handBasis(o){return fq.copy(o.hq).multiply(zq.copy(o.hB).invert())} // hand axes (F,N,F x N) -> world
  const loc2=(o,v,out)=>out.set(v.x,v.y,-o.sd*v.z); // (F,N,Tm) -> (F,N,FxN)
  const bend=Qn(),spl=Qn(),jq=Qn();
  function finger(o,f,a,b,c,sp,write,tip){ // curls about the thumb axis; returns the fingertip in tip
    const g=o.fing[f],hb=handBasis(o),w=o.w;ax.set(0,0,1);spl.setFromAxisAngle(tmp3.set(0,1,0),-o.sd*sp*-1);
    fp.copy(loc2(o,g.a,tmp3)).applyQuaternion(hb).add(w);const cur=(ang)=>bend.setFromAxisAngle(ax,-ang);
    jq.copy(hb).multiply(spl).multiply(cur(a));if(write){P[g.ia].copy(fp);Qs[g.ia].copy(jq).multiply(o.hB)}
    fp.add(loc2(o,g.b,tmp3).applyQuaternion(jq));jq.multiply(cur(b));if(write){P[g.ib].copy(fp);Qs[g.ib].copy(jq).multiply(o.hB)}
    fp.add(loc2(o,g.c,tmp3).applyQuaternion(jq));jq.multiply(cur(c));if(write){P[g.ic].copy(fp);Qs[g.ic].copy(jq).multiply(o.hB)}
    if(tip)tip.copy(fp).add(loc2(o,g.tip,tmp3).applyQuaternion(jq))}
  const p0=V(),p1=V(),p2=V(),p3=V(),dA=V(),dB=V();
  function thumb(o,t1,t2,t3,k){ // aim the three thumb bones at points given in hand axes (F,N,Tm)
    const g=o.fing[0],hb=handBasis(o).clone(),w=o.w;let a=loc2(o,g.a,p0).applyQuaternion(hb).add(w);const L=[g.b,g.c,g.tip],id=[g.ia,g.ib,g.ic],tg=[t1,t2,t3];jq.copy(hb);
    for(let i=0;i<3;i++){loc2(o,L[i],dA);const len=dA.length();dB.copy(loc2(o,tg[i],p3)).applyQuaternion(hb).add(w).sub(a).normalize();dA.normalize().applyQuaternion(hb);bend.setFromUnitVectors(dA,dB);jq.copy(hb).slerp(bend.multiply(hb),k);P[id[i]].copy(a);Qs[id[i]].copy(jq).multiply(o.hB);a.add(loc2(o,L[i],dA).applyQuaternion(jq))}}
  const TH={relax:[V(.052,-.028,.044),V(.078,-.040,.050),V(.100,-.050,.052)],grip:[V(.050,-.036,.036),V(.074,-.050,.020),V(.088,-.056,.000)],bridge:[V(.050,-.018,.046),V(.080,-.006,.056),V(.102,.008,.057)],pinch:[V(.058,-.036,.034),V(.084,-.042,.026),V(.104,-.042,.020)],flat:[V(.050,-.020,.048),V(.078,-.026,.062),V(.100,-.030,.072)]};
  const CU={relax:[[.22,.42,.25,.0],[.28,.50,.30,.0],[.34,.56,.32,-.02],[.38,.60,.34,-.05]],grip:[[.62,1.05,.62,.02],[.72,1.18,.70,0],[.78,1.22,.72,0],[.80,1.20,.72,-.03]],loose:[[.45,.80,.45,.02],[.62,1.05,.6,0],[.85,1.2,.75,0],[1.0,1.25,.8,-.03]],flat:[[.05,.10,.05,.03],[.06,.10,.06,0],[.08,.12,.08,-.03],[.10,.16,.1,-.08]],pinch:[[.75,.75,.35,-.02],[.85,.85,.45,0],[1.0,1.1,.6,0],[1.1,1.2,.7,0]],fist:[[1.1,1.4,.9,0],[1.15,1.45,.9,0],[1.2,1.45,.9,0],[1.2,1.4,.9,0]]};
  for(const o of sides){o.c=CU.relax.map(a=>a.slice());o.t=TH.relax.map(v=>v.clone());o.pose='relax'}
  function fingersTo(o,name,k){const c=CU[name],t=TH[name];for(let f=0;f<4;f++)for(let j=0;j<4;j++)o.c[f][j]+=(c[f][j]-o.c[f][j])*k;for(let j=0;j<3;j++)o.t[j].lerp(t[j],k)}
  const tipP=V();
  function bridgeFingers(o,k){const c=CU.flat,sp=[.10,.0,-.13,-.30],bn=[.50,.56,.52,.42];
    for(let f=1;f<5;f++){let lo=-.55,hi=1.15;const b=bn[f-1],e=b*.55;finger(o,f,0,b,e,sp[f-1],false,tipP);const sf=surface(tipP.x,tipP.z);let a=.35;
      if(sf>=0){for(let i=0;i<9;i++){a=(lo+hi)/2;finger(o,f,a,b,e,sp[f-1],false,tipP);const q=surface(tipP.x,tipP.z);if(tipP.y>(q<0?sf:q)+.0075)lo=a;else hi=a}}
      const x=o.c[f-1];x[0]+=(a-x[0])*k;x[1]+=(b-x[1])*k;x[2]+=(e-x[2])*k;x[3]+=(sp[f-1]-x[3])*k}
    for(let j=0;j<3;j++)o.t[j].lerp(TH.bridge[j],k)}

  // ---- arms: o.w wrist, o.hq hand, o.pole elbow direction -> bones
  function handTo(o,Fd,Nd){ // orient the hand: fingers along Fd, back of the hand to Nd
    f1.copy(Fd).normalize();f2.copy(Nd).addScaledVector(f1,-Nd.dot(f1)).normalize();f3.crossVectors(f1,f2);return q1.setFromRotationMatrix(M.makeBasis(f1,f2,f3)).multiply(o.hB)}
  function shoulder(o,qC,aim){const n='clav'+o.k,i=I[n];child(P[i],P[3],qC,n,'chest');a4.copy(o.arm.d1).applyQuaternion(qC);a5.subVectors(aim,P[i]).normalize();q2.setFromUnitVectors(a4,a5);q3.identity().slerp(q2,.17);Qs[i].copy(q3).multiply(qC);child(o.S,P[i],Qs[i],'arm'+o.k,n);return o.S}
  function armBones(o,qC,dt){shoulder(o,qC,o.w);const A=I['arm'+o.k],AT=A+1,Fo=A+2,FT=A+3,Ha=A+4;limb(o.arm,o.S,o.w,o.pole,Qs[AT],Qs[Fo],1.05);if(o.brk&&jn.y<.062&&surface(jn.x,jn.z)>=0)for(let i=0;i<5&&jn.y<.062;i++){o.pole.addScaledVector(Y,.55).normalize();limb(o.arm,o.S,o.w,o.pole,Qs[AT],Qs[Fo],1.05)}o.w.copy(end);
    P[A].copy(o.S);P[AT].copy(o.S);P[Fo].copy(jn);P[FT].copy(jn);P[Ha].copy(end);Qs[Ha].copy(o.hq);
    a4.copy(o.arm.d1).applyQuaternion(Qs[A-1]);q2.setFromUnitVectors(a4,a5.subVectors(jn,o.S).normalize()).multiply(Qs[A-1]);Qs[A].copy(q2).slerp(Qs[AT],.35);
    q2.copy(Qs[Fo]).invert().multiply(o.hq);let t=twist(q2,o.arm.d2);if(o.live){if(t-o.roll>PI)t-=TAU;else if(o.roll-t>PI)t+=TAU;if(abs(t)>3.6)t-=TAU*sign(t)}o.roll=t;o.live=true;
    Qs[FT].copy(Qs[Fo]).multiply(q3.setFromAxisAngle(o.arm.d2,clamp(t*.82,-2.4,2.4)));Qs[Fo].multiply(q3.setFromAxisAngle(o.arm.d2,clamp(t*.12,-.4,.4)));
    for(let f=1;f<5;f++){const c=o.c[f-1];finger(o,f,c[0],c[1],c[2],c[3],true)}thumb(o,o.t[0],o.t[1],o.t[2],1)}

  // ---- walking round the table
  const pp=V(),pq=V();
  function go(x,z,yaw,{fast=0}={}){const a={...ringProject(s.x,s.z)},b={...ringProject(x,z)},L=ringLen();let du=((b.u-a.u)%L+L)%L;if(du>L/2)du-=L;const lane=du>0?.50:.90; // two people never meet head on
    if(s.avoid&&abs(du)>L*.28){ // prefer the way that does not cross in front of the player
      const hit=dir=>{const n=8;let c=0;for(let i=1;i<n;i++){ringPos(a.u+dir*i/n,lane,pp);if(hypot(pp.x-s.avoid.x,pp.z-s.avoid.z)<.75)c++}return c};const alt=du-sign(du)*L;if(hit(du)>hit(alt)&&abs(alt)<L*.72)du=alt}
    const len=max(.05,hypot(du,b.o-a.o));s.path={u:a.u,o:a.o,du,o1:b.o,lane,len,at:0,yaw,x,z,x0:s.x,z0:s.z,direct:abs(du)<.75,vm:fast?clamp(len/fast,1.05,2.05):1.18*cfg.pace};if(s.path.direct)s.path.len=max(.02,hypot(x-s.x,z-s.z))}
  function pathAt(p,k,out){if(p.direct)return out.set(lerp(p.x0,p.x,k),0,lerp(p.z0,p.z,k));const m=min(.9,p.len*.4)/p.len,o=k<m?lerp(p.o,p.lane,ease(k/m)):k>1-m?lerp(p.lane,p.o1,ease((k-1+m)/m)):p.lane;return ringPos(p.u+p.du*k,o,out)}
  const contact=(c,arr,ph)=>arr[min(c.n-1,ph*(c.n-1)|0)]===1;
  function locomote(dt){const c=CL.clips[cfg.walk];let moved=0;
    if(s.path&&s.sig<.12){const p=s.path,left=p.len-p.at;const vt=min(p.vm,sqrt(max(.0004,2*1.5*left)));pathAt(p,min(1,p.at/p.len+.04),pp);pathAt(p,p.at/p.len,pq);const ty=yawOf(pp.x-pq.x,pp.z-pq.z),dy=wrap(ty-s.yaw),near=left<.55;
      const turn=clamp(cos(dy)*1.3-.1,.0,1);s.v+=clamp(vt*(p.direct&&p.len<.45?1:turn)-s.v,-3.4*dt,2.6*dt);s.v=max(s.v,.10);
      const st=min(left,s.v*dt);p.at+=st;pathAt(p,p.at/p.len,pp);moved=hypot(pp.x-s.x,pp.z-s.z);s.x=pp.x;s.z=pp.z;const goal=near&&p.yaw!=null?(left<.3||p.len<.45?p.yaw:ty):ty;s.yaw=wrap(s.yaw+clamp(wrap(goal-s.yaw),-1,1)*min(1,dt*(near?6:7)));
      if(p.at>=p.len-1e-4){s.path=null;if(p.yaw!=null)s.faceYaw=p.yaw}}
    else{s.v=max(0,s.v-5*dt);if(s.faceYaw!=null&&s.sig<.1){const dy=wrap(s.faceYaw-s.yaw);s.yaw=wrap(s.yaw+clamp(dy,-1,1)*min(1,dt*4.5))}}
    const small=s.path&&s.path.direct&&s.path.len<.45;s.walk+=((s.path&&!small&&s.v>.12?1:0)-s.walk)*damp(9,dt);s.phase=(s.phase+moved/(c.stride*S*hipH/(.895*S)*lerp(.72,1.08,clamp(s.v/1.4))))%1;return c}
  // ankles from the walk clip, planted while they bear weight
  const FQ=[Qn(),Qn()];
  function feet(dt,c,hip){const walking=s.walk>.5&&s.path;
    for(let i=0;i<2;i++){const o=sides[i],f=o.foot,k=o.k;
      if(walking){const qt=walkP.q[rig.cIdx['thigh'+k]],qc=walkP.q[rig.cIdx['calf'+k]],qfoot=walkP.q[rig.cIdx['foot'+k]];tmp.copy(R['thigh'+k]).sub(R.hips).applyQuaternion(walkP.q[0]).add(hip);tmp.add(tmp2.copy(R['calf'+k]).sub(R['thigh'+k]).applyQuaternion(qt)).add(tmp2.copy(R['foot'+k]).sub(R['calf'+k]).applyQuaternion(qc));
        const on=contact(c,i?c.cR:c.cL,s.phase);a4.copy(R['toe'+k]).sub(R['foot'+k]).applyQuaternion(qfoot);const yaw=yawOf(a4.x,a4.z),pit=atan2(-a4.y-o.ankle*.98,o.toeLen);
        if(!f.w){f.w=true;f.off.copy(f.p).sub(tmp);f.oy=wrap(f.yaw-yaw);f.lock=false;f.sw=-1}
        if(on&&!f.lock){f.lock=true;f.lp.copy(tmp).add(f.off);f.lp.y=tmp.y;f.ly=yaw+(f.oy||0)}
        if(!on&&f.lock){f.lock=false;f.off.copy(f.lp).sub(tmp);f.off.y=0;f.oy=wrap(f.ly-yaw)}
        if(f.lock){if(hypot(f.lp.x-tmp.x,f.lp.z-tmp.z)>.24){f.lp.x+=(tmp.x-f.lp.x)*.2;f.lp.z+=(tmp.z-f.lp.z)*.2}f.off.copy(f.lp).sub(tmp);f.off.y=0;f.oy=wrap(f.ly-yaw)}else{const e=exp(-7*dt);f.off.multiplyScalar(e);f.oy*=e}
        f.p.copy(tmp).add(f.off);f.p.y=max(FLOOR+o.ankle*.9,tmp.y);f.yaw=yaw+(f.oy||0);f.pitch=-pit;f.toe=max(0,pit)*.8;outsideFoot(f.p)}
      else{ // stepping: one foot at a time towards where it should be
        f.w=false;const e=hypot(f.want.x-f.p.x,f.want.z-f.p.z),ey=abs(wrap(f.wy-f.yaw)),other=sides[1-i].foot;
        if(f.sw<0){const lim=s.sig>.5||s.down?.05:.075,oe=hypot(other.want.x-other.p.x,other.want.z-other.p.z)+abs(wrap(other.wy-other.yaw))*.25;f.p.y+=(f.want.y-f.p.y)*damp(12,dt);f.pitch+=((f.wp||0)-f.pitch)*damp(10,dt);f.toe*=exp(-10*dt);
          if((e>lim||ey>.34)&&other.sw<0&&e+ey*.25>=oe-.001){f.sw=0;f.p0.copy(f.p);f.y0=f.yaw;f.d=clamp(.24+.30*e,.26,.44);f.h=.035+.09*min(1,e*1.6)}}
        else{f.sw+=dt/f.d;const u=clamp(f.sw),k2=ease(u);f.p.lerpVectors(f.p0,f.want,k2);f.p.y=lerp(f.p0.y,f.want.y,k2)+sin(u*PI)*f.h;outsideFoot(f.p);f.yaw=f.y0+wrap(f.wy-f.y0)*k2;f.pitch=lerp(sin(u*PI)*-.35*(1-u),f.wp||0,u);f.toe=0;if(f.sw>=1){f.sw=-1;f.yaw=wrap(f.wy)}}}
    }}
  const outsideFoot=p=>{const y=p.y;outside(p,.09);p.y=y};
  function legBones(o,qH,hip,kneeDir){const f=o.foot,k=o.k,Ti=I['thigh'+k];child(P[Ti],hip,qH,'thigh'+k,'hips');yawQ(q1,wrap(f.yaw-o.toeYaw));q2.setFromAxisAngle(tmp3.set(cos(f.yaw),0,-sin(f.yaw)),f.pitch);Qs[Ti+2].copy(q2).multiply(q1);
    fwd(f.yaw,tmp4).addScaledVector(kneeDir,.8).addScaledVector(Y,.05).normalize();if(!o.kn)o.kn=tmp4.clone();else o.kn.lerp(tmp4,.35).normalize();limb(o.leg,P[Ti],f.p,o.kn,Qs[Ti],Qs[Ti+1],1.0);P[Ti+1].copy(jn);P[Ti+2].copy(end);child(P[Ti+3],end,Qs[Ti+2],'toe'+k,'foot'+k);Qs[Ti+3].copy(Qs[Ti+2]);if(f.toe||f.pitch<0)Qs[Ti+3].premultiply(q3.setFromAxisAngle(tmp3.set(cos(f.yaw),0,-sin(f.yaw)),max(-f.pitch*.75,f.toe)))}

  // ---- what to do
  const camP=V(),camD=V();
  function spotScore(x,z,G){let c=0;const t=table();if(s.cam){const dx=x-camP.x,dz=z-camP.z,d=hypot(dx,dz)||1,al=(dx*camD.x+dz*camD.z)/d,la=abs(dx*camD.z-dz*camD.x);if(d<1.5)c+=(1.5-d)*6;
      // towards the edge of the picture, across the table; never in the lane between player and balls
      if(al>0){const an=atan2(la,al*d);c+=an<.44?(.44-an)*9:0;c+=an>.70?(an-.70)*.5:0}else c+=.9;if(al*d<2.0&&al>0&&la<.7)c+=2}
    for(const o of crowd)if(o!==api&&o.root.visible){const q=o.place,d=hypot(q.x-x,q.z-z);if(d<1.5)c+=(1.5-d)*3.2}
    if(s.x||s.z)c+=hypot(x-s.x,z-s.z)*.10;return c}
  function chooseSpot(G){let b=1e9,o=null;const L=ringLen();for(let i=0;i<26;i++){ringPos(i/26*L,1.28,pp);const c=spotScore(pp.x,pp.z,G);if(c<b){b=c;o={x:pp.x,z:pp.z}}}return {...o,yaw:yawOf(-o.x*.8,-o.z*.8)}}
  const human=G=>{const p=G.players&&G.players[G.activePlayer];return p?!p.isCPU:true};
  function decide(G,dt){const m=G.mode,shooting=s.role==='shoot',ca=G.cpuAim,cb=G.balls&&G.balls[0];s.stood+=dt;
    const aiming=shooting&&(m==='cpu'&&ca||m==='cpu-shoot')&&cb&&cb.onTable;const live=shooting&&m==='aim'&&s.forceAim;
    if(aiming||live){const ang=ca?ca.angle:G.line??G.aim.angle;let sh=s.shot;
      if(!sh||sh.done||abs(sh.x-cb.x)+abs(sh.y-cb.y)>.02||abs(wrap(ang-sh.ang))>.42){sh=s.shot=plan(G,cb,ang);sh.t=0;s.post=null;s.down=false}
      sh.t+=dt;sh.now=ang;sh.bx=cb.x;sh.by=cb.y;sh.sx=clamp(ca?.spinX??G.aim.spinX??0,-1,1);sh.sy=clamp(ca?.spinY??G.aim.spinY??0,-1,1);
      stance(G,sh,cb,ang,sh.sx,sh.sy);const w=pp.copy(ST.hip);w.y=0;w.addScaledVector(ST.d,-.10);outside(w,.33);ST.stood.copy(w);const far=hypot(w.x-s.x,w.z-s.z);const yaw=yawOf(ST.d.x,ST.d.z)-ST.h*.5;
      if(s.sig<.05&&!s.down){if(far>.10&&(!s.path||hypot(s.path.x-w.x,s.path.z-w.z)>.12)){s.faceYaw=null;go(w.x,w.z,yaw,{fast:2.6})}
        if(!s.path&&far<=.12||s.path&&s.path.len-s.path.at<.30){s.down=true;s.path=null;s.faceYaw=yaw}}
      if(m==='cpu-shoot'&&s.sig<.5||sh.t>6.5&&!s.down){s.x=w.x;s.z=w.z;s.yaw=yaw;s.path=null;s.down=true} // never late for the strike
      if(sh.t>7)s.sig=max(s.sig,.6);
      s.followT=0}
    else if(s.shot&&!s.shot.done){ // struck: stay down on it, then get up
      if((G.strikeAnim||0)>.5&&s.followT===0){s.followT=1e-6;s.gap0=ST.gap}
      if(s.followT>0)s.followT+=dt;const cancelled=s.followT===0;if(cancelled||s.followT>1.05){s.shot.done=true;s.down=false;s.x=ST.stood.x;s.z=ST.stood.z;s.yaw=yawOf(ST.d.x,ST.d.z)-ST.h*.45;s.faceYaw=yawOf(-s.x,-s.z);s.stood=0}}
    if(!s.down&&s.sig<.08&&!aiming){
      if(s.post){if(!s.path&&hypot(s.post.x-s.x,s.post.z-s.z)>.06)go(s.post.x,s.post.z,s.post.yaw)}
      else if(s.role!=='hide'){const wait=shooting&&m!=='aim'?1.4:.5;const p=s.path||{x:s.x,z:s.z};const c=spotScore(p.x,p.z,G)-hypot(p.x-s.x,p.z-s.z)*.1,near=ringProject(p.x,p.z).o<.80;s.spotBad=c>1.15||near?s.spotBad+dt:0;
        if(s.spotBad>wait&&s.stood>1.1&&!(shooting&&(m==='rolling'||m==='cpu'))){s.spotBad=0;s.avoid=s.cam?camP:null;const q=chooseSpot(G);if(hypot(q.x-p.x,q.z-p.z)>.35)go(q.x,q.z,q.yaw)}}}
    // chalk while thinking
    const canChalk=!s.path&&s.sig<.02&&!s.act&&s.walk<.1;if(shooting&&m==='cpu'&&!ca&&canChalk&&s.chalkT<=0&&s.think>12)s.chalkT=1.6;s.think+=dt;if(s.chalkT>0){s.chalkT-=dt;s.think=0;if(!canChalk)s.chalkT=0}else if(!shooting&&canChalk&&s.role==='watch'&&s.think>26+rnd()*30)s.chalkT=3.4;
    s.sig=clamp(s.sig+(s.down?dt/1.05:-dt/.85))}

  // ---- cue in hand. Each mode gives the butt and the direction; modes cross-fade
  const MODE=['floor','carry','crook','chalk','aim','both'];for(const m of MODE)s.cm[m]=m==='floor'?1:0;
  const cb_=V(),cd_=V(),fw=V(),ri=V(),b2=V(),d2=V();
  function cuePose(m,o,dt){ // out: b2, d2
    const g=o.h?1:1;if(m==='aim'){b2.copy(ST.tip0).addScaledVector(ST.dn,ST.gap+CUE);d2.copy(ST.dn).negate();return}
    const x=s.x,z=s.z;const hs=s.cueSide;
    if(m==='floor'){b2.set(x,FLOOR+.004,z).addScaledVector(ri,.30*S*hs).addScaledVector(fw,.20*S);d2.set(0,1,0).addScaledVector(ri,-.055*hs).addScaledVector(fw,.02).normalize()}
    else if(m==='both'){b2.set(x,FLOOR+.004,z).addScaledVector(fw,.31*S).addScaledVector(ri,.03*hs);d2.set(0,1,0).addScaledVector(fw,-.07).normalize()}
    else if(m==='carry'){b2.set(x,FLOOR+.17,z).addScaledVector(ri,.285*S*hs).addScaledVector(fw,.10*S+.02*sin(s.phase*TAU));d2.set(0,1,0).addScaledVector(fw,.20).addScaledVector(ri,.05*hs).normalize()}
    else if(m==='crook'){b2.set(x,FLOOR+.004,z).addScaledVector(ri,-.24*S*hs).addScaledVector(fw,.25*S);d2.set(0,1,0).addScaledVector(fw,-.085).addScaledVector(ri,.035*hs).normalize()}
    else{d2.set(0,1.27*S,0);const l=sqrt(CUE*CUE-(1.27*S)**2);d2.addScaledVector(ri,-hs*.62*l).addScaledVector(fw,-.78*l);b2.set(x,FLOOR+.004,z).addScaledVector(ri,hs*(.62*l+.03)).addScaledVector(fw,.78*l+.27*S);d2.normalize()}}

  // ---- expressions: targets per morph
  const FC={calm:{},good:{smile:.55,brow:.25},bad:{frown:.8,brow:.1},win:{grin:.85,smile:.35},lose:{frown:.45},talk:{smile:.15,brow:.2},aim:{frown:.28},sly:{smile:.4}},MN=md.ex.morph.names,mw=new Float32Array(MN.length);

  const lookDir=V(),chestF=V(),hipU=V(),hipN=V(),qHip=Qn(),q_a=Qn(),q_b=Qn(),q_c=Qn(),kd=V(),want=V(),fv=V(),nv=V(),ww=V(),wq=Qn(),pw=V(),head=V(),qHead=Qn();
  function update(G,dt,t,camera){
    if(!root.visible||s.role==='hide')return;dt=clamp(dt,0,.05);
    if(camera){camP.setFromMatrixPosition(camera.matrixWorld);if(camera.position.distanceToSquared(camP)>4&&!camera.parent)camP.copy(camera.position);camD.set(0,0,-1).applyQuaternion(camera.quaternion);const l=hypot(camD.x,camD.z);s.cam=l>.25&&camP.y<2.3;camD.x/=l||1;camD.z/=l||1}else s.cam=false;
    if(s.fresh){s.fresh=false;s.x=s.z=0;const q=chooseSpot(G),px=q.x,pz=q.z;api.stand(px,pz,0);s.yaw=s.faceYaw=q.yaw;s.post=null}
    decide(G,dt);const sg=ease(s.sig),wc=locomote(dt);
    // stance keeps tracking the ball line while down; after the hit it stays where it was
    if(s.shot&&s.sig>0){const m=G.mode,st=clamp(G.aim?.stroke||0);if(s.followT===0)ST.gap+=((.015+st*.2)-ST.gap)*damp(40,dt);else if(s.followT>0){const u=s.followT/.31,k=clamp(u/.22),j=clamp((u-.22)/.5);ST.gap=u<.22?lerp(s.gap0??.03,-.004,k*k):lerp(-.004,-.115,1-(1-j)**2.2)}}
    s.cueSide=s.shot&&!s.shot.done?s.shot.h:1;
    // ---- layer 1: mocap, upright
    s.idleT+=dt;const id1=CL.clips[cfg.idle];sample(id1,s.idleT,base0,s.yaw);if(s.walk>.01){sample(wc,s.phase*wc.len,walkP,s.yaw);const k=ease(s.walk);for(let i=0;i<CLIPPED;i++)base0.q[i].slerp(walkP.q[i],k);base0.p.lerp(walkP.p,k)}
    let aw=0;if(s.act){const c=CL.clips[s.act.clip];s.actT+=dt*(s.act.speed||1);const L=c.len;aw=s.actW=min(ease(s.actT/.45),ease((L-s.actT)/.5));if(s.sig>.05||s.walk>.3)s.actT=max(s.actT,L-.45);if(s.actT>=L){s.act=null;aw=0}else{sample(c,s.actT,actP,s.yaw);for(let i=0;i<CLIPPED;i++){const lg=i>=6&&(i-6)%8>3;if(!lg&&i>0)base0.q[i].slerp(actP.q[i],aw*(i<4?.8:1))}}}
    fwd(s.yaw,fw);ri.set(cos(s.yaw),0,-sin(s.yaw));
    const c0=hipH/.895;yawQ(q_a,s.yaw);tmp.set(base0.p.x*c0,0,base0.p.z*c0).applyQuaternion(q_a);const hip=want.set(s.x+tmp.x,FLOOR+base0.p.y*(hipH/CLY(cfg)),s.z+tmp.z);
    // feet wanted
    if(s.sig>.0&&s.down&&ST.ok)for(let i=0;i<2;i++){const f=sides[i].foot,w=ST.feet[i];f.want.copy(w.p);f.wy=w.yaw;f.wp=w.pitch;if(s.sig<.75){f.want.y=FLOOR+ankle;f.wp=0}}
    else for(let i=0;i<2;i++){const f=sides[i].foot,sd=i?1:-1;f.want.set(s.x,FLOOR+ankle,s.z).addScaledVector(ri,sd*.115*S).addScaledVector(fw,sd*.03+.0);f.wy=s.yaw-sd*.22;f.wp=0}
    if(!s.init){for(const o of sides){o.foot.p.copy(o.foot.want);o.foot.yaw=o.foot.wy}s.init=true}
    feet(dt,wc,hip);
    // ---- layer 2: the stance
    q_a.copy(base0.q[0]);q_b.copy(base0.q[1]);q_c.copy(base0.q[2]);const qC=wq.copy(base0.q[3]);qHip.copy(q_a);
    if(sg>0&&ST.ok){const h2=hipU.copy(ST.hip);hip.lerp(h2,sg);const e2=ease(clamp(s.sig*1.15-.10));qHip.slerp(ST.qH,e2);q_b.slerp(ST.q1,e2);q_c.slerp(ST.q2,e2);qC.slerp(ST.qC,e2)}
    // standing folk settle their weight between their feet
    if(s.walk<.5&&s.sig<.9){const a=sides[0].foot.p,b=sides[1].foot.p,k=(1-sg)*(1-s.walk)*.5;hip.x=lerp(hip.x,(a.x+b.x)/2-fw.x*.02,k);hip.z=lerp(hip.z,(a.z+b.z)/2-fw.z*.02,k)}
    for(let i=0;i<2;i++){const f=sides[i].foot;child(tmp,hip,qHip,i?'thighR':'thighL','hips');const dx=hypot(f.p.x-tmp.x,f.p.z-tmp.z),mx=sqrt(max(.1,(legLen*.997)**2-dx*dx));const dy=tmp.y-f.p.y-mx;if(dy>0&&!(f.sw>=0&&s.sig<.6&&dy>.12))hip.y-=dy}
    const br=sin(t*TAU/3.9+rig.eye.y*40)*.5+.5;q_c.multiply(q1.setFromAxisAngle(X,-.006*br*(1-sg)));qC.multiply(q1.setFromAxisAngle(X,.010*br*(1-.7*sg)));
    chain(hip,qHip,q_b,q_c,qC);P[3].y+=.0025*br;Qs[0].copy(qHip);Qs[1].copy(q_b);Qs[2].copy(q_c);Qs[3].copy(qC);
    kd.copy(fw).lerp(ST.ok?ST.d:fw,sg);for(const o of sides)legBones(o,qHip,hip,kd);
    // ---- layer 3: head
    child(P[4],P[3],qC,'neck','chest');lookAt(G,dt,camera,t);const cf=chestF.set(0,0,-1).applyQuaternion(qC);
    { // limited turn of the head against the chest when upright; in the stance the eyes run down the cue
      child(P[5],P[4],Qs[4].copy(qC),'head','neck');lookDir.subVectors(s.look,tmp.copy(P[5]).addScaledVector(Y,.09)).normalize();const fy=yawOf(cf.x,cf.z);let yy=clamp(wrap(yawOf(lookDir.x,lookDir.z)-fy),-1.15,1.15)*.92,pt=clamp(Math.asin(clamp(lookDir.y,-1,1))*.80,-.62,.4);
      yawQ(q1,fy+yy);qHead.copy(q1).multiply(q2.setFromAxisAngle(X,pt));const mo=base0.q[5];q3.copy(base0.q[3]).invert().multiply(mo);const an=2*acos(clamp(abs(q3.w),0,1)); // keep a little of the actor's own head motion
      if(s.act&&s.act.head)qHead.slerp(mo,aw*s.act.head);else{q3.slerp(q2.identity(),.72);qHead.multiply(q3)}
      if(sg>0){const roll=-ST.h*.05;tmp.copy(ST.d);const pit=-.10-.30*ST.elev;yawQ(q1,yawOf(tmp.x,tmp.z));q1.multiply(q2.setFromAxisAngle(X,s.lookDown?-.24:pit)).multiply(q2.setFromAxisAngle(tmp2.set(0,0,1),roll));qHead.slerp(q1,ease(s.sig*1.3-.15))}
      if(!s.headSet){s.headQ.copy(qHead);s.headSet=true}s.headQ.slerp(qHead,damp(s.act?14:sg>.5?12:5.5,dt));
      Qs[4].copy(qC).slerp(s.headQ,.5);child(P[5],P[4],Qs[4],'head','neck');Qs[5].copy(s.headQ);
      for(const k of ['eyeL','eyeR']){const i=I[k];child(P[i],P[5],Qs[5],k,'head');tmp.subVectors(s.eyeT,P[i]).applyQuaternion(q1.copy(Qs[5]).invert());const y=clamp(yawOf(tmp.x,tmp.z),-.45,.45),p=clamp(atan2(tmp.y,hypot(tmp.x,tmp.z)),-.38,.30);Qs[i].copy(Qs[5]).multiply(yawQ(q1,y)).multiply(q2.setFromAxisAngle(X,p))}}
    // ---- layer 4: cue and hands
    const wantMode=s.sig>.25&&s.down||s.sig>.55?'aim':s.path&&s.walk>.15||s.walk>.4?'carry':s.act&&s.act.left!==0?(s.act.both?'crook':'floor'):s.chalkT>0?'chalk':restMode(dt);s.rest=wantMode;
    let tot=0;for(const m of MODE){s.cm[m]+=((m===wantMode?1:0)-s.cm[m])*damp(wantMode==='aim'?6.5:5.5,dt);if(s.cm[m]<.002)s.cm[m]=0;tot+=s.cm[m]}
    if(wantMode==='aim'&&s.sig>.93)for(const m of MODE)s.cm[m]=lerp(s.cm[m],m==='aim'?1:0,damp(14,dt));
    cb_.set(0,0,0);cd_.set(0,0,0);tot=0;for(const m of MODE)if(s.cm[m]){cuePose(m,ST,dt);cb_.addScaledVector(b2,s.cm[m]);cd_.addScaledVector(d2,s.cm[m]);tot+=s.cm[m]}
    cb_.multiplyScalar(1/tot);cd_.normalize();const aimW=s.cm.aim/tot;
    if(aimW>.02&&aimW<.98){cb_.y+=.10*sin(aimW*PI);const lo=tmp.copy(cb_).addScaledVector(cd_,CUE);const need=surface(lo.x,lo.z)+.02;if(need>=.02&&lo.y<need)cb_.y+=need-lo.y}
    cue.position.copy(cb_);cue.quaternion.setFromUnitVectors(Y,cd_);cue.visible=!s.noCue;
    const main=s.cueSide>0?sides[1]:sides[0],off2=s.cueSide>0?sides[0]:sides[1];
    arms(main,off2,qC,sg,aimW,aw,dt,t);
    armBones(main,qC,dt);armBones(off2,qC,dt);
    // ---- write
    for(let i=0;i<rig.b.length;i++)rig.b[i].matrixWorld.compose(P[i],Qs[i],ONE);
    sphere.center.copy(hip);sphere.center.y+=.05;expr(G,dt,t);
    // never fill the player's view
    if(camera&&s.cam){const d=hypot(camP.x-hip.x,camP.z-hip.z);const lim=s.role==='shoot'?.62:max(.62,api.nearLimit||0),hid=d<(s.hid&&lim>.7?lim+.12:lim)&&camera.position.y<1.7;s.hid=hid;for(const m of meshes)m.visible=!hid;cue.visible=cue.visible&&!hid}else for(const m of meshes)m.visible=true;
  }
  const ONE=V(1,1,1),CLY=c=>c.walk==='walkF'?.921:.895;
  function restMode(dt){s.restT-=dt;if(s.restT<0){s.restT=9+rnd()*12;s.restK=1-s.restK}const r=cfg.rest[s.restK];s.pose=r;return r==='fold'?'crook':r==='both'?'both':'floor'}

  // hand targets
  const gW=V(),gF=V(),gN=V(),gq=Qn(),gp=V(),clW=V(),clE=V();
  function clipArm(o,qC){const k=o.k,c=rig.cIdx,A=I['clav'+k];child(tmp,P[3],qC,'clav'+k,'chest');q1.copy(base0.q[3]).invert();const rel=n=>q2.copy(qC).multiply(q1).multiply(base0.q[c[n+k]]);
    tmp.add(tmp2.copy(R['arm'+k]).sub(R['clav'+k]).applyQuaternion(rel('clav')));clE.copy(tmp).add(tmp2.copy(R['fore'+k]).sub(R['arm'+k]).applyQuaternion(rel('arm')));clW.copy(clE).add(tmp2.copy(R['hand'+k]).sub(R['fore'+k]).applyQuaternion(rel('fore')));o.clipQ.copy(rel('hand'));o.clipW.copy(clW);o.clipP=(o.clipP||V()).copy(clE).sub(tmp3.addVectors(tmp,clW).multiplyScalar(.5)).normalize()}
  function onCue(o,at,Fd,Nd,k=1){ // hand closed round the cue at a point
    wq2.copy(handTo(o,Fd,Nd));tmp.copy(o.F).multiplyScalar(.083*S).addScaledVector(o.N,-.026*S).addScaledVector(o.Tm,.004).applyQuaternion(wq2);o.tw.copy(at).sub(tmp);o.tq.copy(wq2)}
  const wq2=Qn();for(const o of sides){o.tw=V();o.tq=Qn();o.tp=V(0,-1,0)}
  function set(o,k,first){if(first||!o.sw0){o.w.copy(o.tw);o.hq.copy(o.tq);o.pole.copy(o.tp);o.sw0=1;return}o.w.lerp(o.tw,k);if(o.hq.dot(o.tq)<0)o.tq.set(-o.tq.x,-o.tq.y,-o.tq.z,-o.tq.w);o.hq.slerp(o.tq,k);o.pole.lerp(o.tp,k).normalize()}
  const chestPt=(x,y,z,out)=>out.set(x*S,y*S,-z*S).applyQuaternion(Qs[3]).add(P[3]); // right, up, forward from the breastbone joint
  const chestDir=(x,y,z,out)=>out.set(x,y,-z).applyQuaternion(Qs[3]);
  const cw=V(),cq=Qn(),cpl=V(),mixW=V(),bf=V();
  function arms(m,o,qC,sg,aimW,aw,dt,t){const hs=s.cueSide,k=damp(16,dt),kf=damp(11,dt);clipArm(m,qC);clipArm(o,qC);
    // ---- the hand that owns the cue
    const fold=(s.cm.crook)/(s.cm.floor+s.cm.carry+s.cm.crook+s.cm.chalk+s.cm.aim+s.cm.both),upg=lerp(s.cm.both>.5?1.19:1.13,s.path?.93:1.13,s.cm.carry)*S;
    const gs=lerp(upg,CUE-ST.sg,ease(aimW));const at=gW.copy(cb_).addScaledVector(cd_,gs);
    // fingers wrap across the cue: thumb side towards the tip
    if(aimW>.5){gF.set(0,-1,0).addScaledVector(ST.r,hs*.10).addScaledVector(ST.d,-.05);if(m.el)gF.addScaledVector(m.el,.9);gF.addScaledVector(cd_,-gF.dot(cd_)).normalize();gN.crossVectors(cd_,gF).multiplyScalar(hs>0?-1:1);if(gN.dot(ST.r)*hs<0)gN.negate()}
    else{gF.copy(fw).addScaledVector(ri,-hs*.45).addScaledVector(Y,-.05);gF.addScaledVector(cd_,-gF.dot(cd_)).normalize();gN.crossVectors(cd_,gF).multiplyScalar(-1);if(gN.dot(ri)*hs<0)gN.negate()}
    onCue(m,at,gF,gN);m.tp.copy(Y).multiplyScalar(-1).addScaledVector(ri,hs*.45).addScaledVector(fw,-.55).normalize();
    if(aimW>.02){tmp.copy(Y).multiplyScalar(.9).addScaledVector(ST.d,-.75).addScaledVector(ST.r,hs*.28);m.tp.lerp(tmp,ease(aimW)).normalize()}
    if(fold>.02){foldArm(m,hs,true,aw,cw,cq,cpl);m.tw.lerp(cw,ease(fold));if(m.tq.dot(cq)<0)cq.set(-cq.x,-cq.y,-cq.z,-cq.w);m.tq.slerp(cq,ease(fold));m.tp.lerp(cpl,ease(fold)).normalize()}
    fingersTo(m,fold>.5?(s.act?(s.act.hands||'relax'):'relax'):'grip',kf);const sticky=aimW>.9||s.cm.floor>.9||s.cm.carry>.9||s.cm.both>.9;set(m,sticky?1:damp(aimW>.4?26:18,dt));
    if(aimW>.3){child(tmp,P[3],qC,'arm'+m.k,'chest');limb(m.arm,m.S.lengthSq()?m.S:tmp,m.w,m.pole,q3,q4,1.05);(m.el??=V()).subVectors(end,jn).normalize()}
    // ---- the other hand
    const bw=sg>0&&ST.ok?ease(s.sig*1.7-.7):0;o.tw.copy(o.clipW);o.tq.copy(o.clipQ);o.tp.copy(o.clipP);let fin=s.act?.hands||'relax';
    if(!s.act||s.act.left===0){const r=s.pose;
      if(s.cm.both>.3&&!s.act){const a2_=tmp4.copy(cb_).addScaledVector(cd_,1.12*S+.085);gF.copy(fw).addScaledVector(ri,hs*.55);gF.addScaledVector(cd_,-gF.dot(cd_)).normalize();gN.copy(ri).multiplyScalar(-hs);onCue(o,a2_,gF,gN);o.tp.copy(Y).multiplyScalar(-1).addScaledVector(ri,-hs*.5).addScaledVector(fw,-.4);fin='grip'}
      else if(r==='hip'&&s.walk<.2&&fold<.3&&s.cm.chalk<.2){child(tmp,P[0],Qs[0],'thigh'+o.k,'hips');o.tw.copy(tmp).addScaledVector(Y,.125*S).addScaledVector(ri,-hs*.125*S).addScaledVector(fw,-.035);gF.copy(fw).multiplyScalar(.75).addScaledVector(Y,-.62).addScaledVector(ri,hs*.30);gN.copy(ri).multiplyScalar(-hs).addScaledVector(Y,.35);o.tq.copy(handTo(o,gF,gN));o.tp.copy(ri).multiplyScalar(-hs).addScaledVector(fw,-.55);fin='relax'}}
    if(fold>.02&&!s.act){foldArm(o,hs,false,aw,cw,cq,cpl);const e=ease(fold);o.tw.lerp(cw,e);if(o.tq.dot(cq)<0)cq.set(-cq.x,-cq.y,-cq.z,-cq.w);o.tq.slerp(cq,e);o.tp.lerp(cpl,e).normalize()}
    const cw_=s.cm.chalk;chalk.visible=cw_>.5&&s.chalkT>.15;if(cw_>.02){ // twist the cube on the tip
      const tip=tmp4.copy(cb_).addScaledVector(cd_,CUE+.008),a=sin(t*7)*.35;gF.copy(ri).multiplyScalar(hs*.8).addScaledVector(fw,.45).addScaledVector(Y,.15);gN.copy(Y).addScaledVector(fw,.25+a*.3).addScaledVector(ri,a*.5);const hq=wq2.copy(handTo(o,gF,gN));tmp.copy(o.F).multiplyScalar(.108*S).addScaledVector(o.N,-.046*S).addScaledVector(o.Tm,.018*S).applyQuaternion(hq);cw.copy(tip).sub(tmp);const e=ease(cw_);o.tw.lerp(cw,e);if(o.tq.dot(hq)<0)hq.set(-hq.x,-hq.y,-hq.z,-hq.w);o.tq.slerp(hq,e);o.tp.lerp(tmp2.copy(Y).multiplyScalar(-1).addScaledVector(ri,-hs*.8),e);if(e>.4)fin='pinch';chalk.position.copy(tip);chalk.quaternion.setFromUnitVectors(Y,cd_).multiply(q1.setFromAxisAngle(Y,a*1.6))}
    if(bw>0){bridge(o,hs,cw,cq,cpl);const e=ease(bw);o.tw.lerp(cw,e);o.tw.y+=.13*sin(e*PI);if(o.tq.dot(cq)<0)cq.set(-cq.x,-cq.y,-cq.z,-cq.w);o.tq.slerp(cq,e);o.tp.lerp(cpl,e).normalize()}
    set(o,bw>=1?damp(30,dt):bw>0?damp(22,dt):k);if(bw>.985&&s.sig>=1){o.w.lerp(o.tw,.5)}
    o.brk=bw>.4;m.brk=false;if(bw>.55)bridgeFingers(o,damp(18,dt));else fingersTo(o,fin,kf)}
  function foldArm(o,hs,main,aw,w,q,pl){ // arms crossed, or the clip's own arms for clapping
    if(s.act&&s.act.both){w.copy(o.clipW).lerp(o.w,1-aw);q.copy(o.clipQ);pl.copy(o.clipP);return}
    if(main){chestPt(-hs*.075,-.125,.205+cfg.belly*.7,w);chestDir(-hs,.12,-.32,gF);chestDir(hs*.25,.12,1,gN)}else{chestPt(hs*.085,-.080,.262+cfg.belly*.7,w);chestDir(hs,.22,-.10,gF);chestDir(-hs*.15,.10,1,gN)}
    q.copy(handTo(o,gF,gN));chestDir(main?hs*.8:-hs*.8,-1,.15,pl)}
  function bridge(o,hs,w,q,pl){ // knuckles up, cue in the V between thumb and index
    const B=ST.B,sf=max(surface(B.x,B.z),0),hgt=B.y-sf,sh=tmp4.copy(o.S.lengthSq()?o.S:P[3]);bf.set(B.x-sh.x,0,B.z-sh.z).normalize();const ph=atan2(bf.dot(ST.r)*hs,bf.dot(ST.d)),be=clamp(ph*.55+.16,.22,.64);
    gF.copy(ST.d).multiplyScalar(cos(be)).addScaledVector(ST.r,hs*sin(be));const kn=clamp(hgt-.004,.0115,.055),wr=clamp(hgt*.62,.024,.034);gF.y=(kn-wr)/(.094*S);gF.normalize();gN.copy(Y).addScaledVector(gF,-.02).addScaledVector(ST.r,-hs*.10).normalize();
    q.copy(handTo(o,gF,gN));const g=o.fing[1].a;tmp.copy(o.F).multiplyScalar(g.x+.004).addScaledVector(o.N,g.y+.0095).addScaledVector(o.Tm,g.z+.0165).applyQuaternion(q);w.copy(B).sub(tmp);pl.copy(ST.r).multiplyScalar(-hs*.8).addScaledVector(Y,.42).addScaledVector(ST.d,-.25)}

  // ---- eyes
  function lookAt(G,dt,camera,t){s.lookT-=dt;const b=G.balls||[];let g=null,fast=.12;for(const q of b)if(q&&q.onTable){const v=hypot(q.vx||0,q.vy||0);if(v>fast){fast=v;g=q}}const cb=b[0];s.lookDown=false;
    if(s.sig>.5&&s.shot&&!s.shot.done){ // cue ball, target, cue ball
      const k=(t*.55)%1<.42;if(s.followT>0&&g)want2.set(g.x,.03,g.y);else if(k){want2.copy(ST.tip0);s.lookDown=true}else want2.copy(ST.tip0).addScaledVector(ST.d,.9);s.eyeT.lerp(want2,damp(16,dt));s.look.lerp(want2,damp(6,dt));return}
    if(g)want2.set(g.x,.03,g.y);else{if(s.lookT<0){s.lookT=1.6+rnd()*3.2;const r=rnd();s.lk=s.act&&s.act.talk?2:s.path?3:r<.55?0:r<.8&&camera&&s.cam?2:1;s.lb=1+(rnd()*15|0)}
      const o=b[s.lb];if(s.path&&s.walk>.4&&s.lk!==0)want2.copy(P[5]).addScaledVector(fw,2).setY(.25);else if(s.lk===2&&camera)want2.copy(camP);else if(s.lk===1&&o&&o.onTable)want2.set(o.x,.03,o.y);else if(cb&&cb.onTable)want2.set(cb.x,.03,cb.y);else want2.set(0,.05,0)}
    if(s.stare)want2.copy(s.stare);if(s.eyeT.distanceToSquared(want2)>.02)s.eyeT.lerp(want2,damp(22,dt));else s.eyeT.copy(want2);s.look.lerp(want2,damp(4.5,dt))}
  const want2=V();
  function expr(G,dt,t){const f=FC[s.mood]||(s.sig>.6?FC.aim:FC.calm);s.moodT=(s.moodT||0)-dt;if(s.moodT<0)s.mood=null;s.blink-=dt;if(s.blink<-.17)s.blink=(s.sig>.6?3:1.6)+rnd()*4.5;const bl=s.blink<0?sin(clamp(-s.blink/.17)*PI):0;
    const talk=s.act&&s.act.talk?max(0,sin(t*11.3)*.5+sin(t*7.1+1)*.45+.12)*s.actW:0;
    MN.forEach((n,i)=>{const v=n==='blink'?max(bl,s.mood==='bad'?.55*clamp(s.moodT):.06):n==='jaw'?max(talk*.42,f.jaw||0):f[n]||0;mw[i]+=(v-mw[i])*(n==='blink'?damp(60,dt):damp(n==='jaw'?24:6,dt));headM.morphTargetInfluences[i]=mw[i];if(hairM)hairM.morphTargetInfluences[i]=mw[i]})}

  const api={id,root,cfg,state:s,rig,cue,stanceInfo:ST,place:{get x(){return s.path?s.path.x:s.x},get z(){return s.path?s.path.z:s.z}},
    update,
    /** true once they are down on the shot and may stroke */
    ready(){return s.role!=='shoot'||s.sig>=.999&&!!s.shot&&!s.shot.done},
    get down(){return s.sig>.02},
    setRole(r){if(r===s.role)return;if(s.role==='hide'&&!s.post)s.fresh=true;s.role=r;root.visible=r!=='hide';if(r==='shoot'){s.think=20}if(r!=='shoot'&&s.shot&&!s.shot.done&&s.followT===0){s.shot.done=true;s.down=false;s.x=ST.stood.x;s.z=ST.stood.z}if(r==='hide'){s.down=false;s.sig=0;s.shot=null;s.path=null}s.spotBad=0},
    /** engine table coordinates and engine angle; they stay until told otherwise */
    stand(x,y,a){s.x=x;s.z=y;s.yaw=yawOf(cos(a),sin(a));s.post={x,z:y,yaw:s.yaw};s.path=null;s.sig=0;s.down=false;s.shot=null;s.faceYaw=null;s.walk=s.v=0;s.init=false;s.headSet=false;for(const o of sides){o.foot.sw=-1;o.foot.w=false;o.sw0=0;o.live=false}for(const m of MODE)s.cm[m]=0;s.cm[restMode(0)]=1},
    walkTo(x,y,a){s.post={x,z:y,yaw:a==null?null:yawOf(cos(a),sin(a))};go(x,y,s.post.yaw)},
    leavePost(){s.post=null},
    lookTo(v){s.stare=v?(s.stare||V()).copy(v):null},
    react(k){const F=cfg.idle==='idleF',A={good:{clip:'nod',head:1,left:0},bad:{clip:rnd()<.5?'shake':'shrug',head:1},win:{clip:rnd()<.6?'laugh':'cheer',head:.6},lose:{clip:F?'clapF':'clap',both:true,hands:'flat',speed:.8},clap:{clip:F?'clapF':'clap',both:true,hands:'flat',speed:.8},talk:{clip:cfg.talk,head:.45,talk:true},nod:{clip:'nod',head:1,left:0},shrug:{clip:'shrug',head:1}}[k];
      s.mood=k==='clap'||k==='nod'?'good':k;s.moodT=k==='talk'?7:2.6;if(A&&s.sig<.05&&s.walk<.3){s.act=A;s.actT=0}},
    quiet(){if(s.act)s.actT=max(s.actT,CL.clips[s.act.clip].len-.5)},
    showCue(v){s.noCue=!v},
    dispose(){crowd.delete(api);scene.remove(root);rig.skel.dispose();for(const m of mats)m.dispose();cue.geometry.dispose();chalk.geometry.dispose();for(const f of files)release(f[0]+f[1]);if(hairT)release(base+'-o.webp'+512);release(base+'.glb')}};
  crowd.add(api);{const q=chooseSpot({balls:[]});s.x=q.x;s.z=q.z;s.yaw=q.yaw;s.faceYaw=q.yaw}
  return api}
