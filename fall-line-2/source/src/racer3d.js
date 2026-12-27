// Six skinned riders driven by the engine's code-posed snowboarder.
// The engine rig runs unseen: it decides stance, knees, grabs and tumbles. Each update reads its
// joints and solves a 34-bone body onto them. The flexing board, bindings and boots stay the engine's.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createRider } from './engine/rider.js';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, ease=x=>x*x*(3-2*x);
const BASE='assets/rider/';
// kit = engine outfit whose board and boots suit the jacket. chest/hips/head scale the build.
export const RACERS={
  joss:  {bib:17,kit:0,chest:[.89,.90],hips:[.95,.95],leg:.92,head:.97},
  gus:   {bib:2, kit:1,chest:[1.0,1.08],hips:[1.03,1.08],leg:1.0,head:1},
  bix:   {bib:21,kit:2,chest:[.94,.93],hips:[.96,.95],leg:1.05,head:1},
  ingrid:{bib:22,kit:1,chest:[.90,.90],hips:[.95,.94],leg:.90,head:.97},
  duke:  {bib:23,kit:3,chest:[1.07,1.05],hips:[1.0,1.0],leg:1.02,head:1.02},
  teddy: {bib:24,kit:3,chest:[1.0,1.02],hips:[1.02,1.03],leg:1.0,head:1}
};

// ---------------------------------------------------------------- shared assets
let shared;
function loadShared(){
  return shared??=(async()=>{
    const [gltf,normal]=await Promise.all([new GLTFLoader().loadAsync(BASE+'riders.glb'),texture(BASE+'cloth-n.webp',1024,false)]);
    const geo={};
    gltf.scene.traverse(o=>{if(o.isMesh)geo[o.name]=o.geometry;});
    return {geo,normal,meta:gltf.scene.userData,weave:weave()};
  })().catch(e=>{shared=null;throw e;});
}
async function texture(url,size,colour=true){
  const t=await new T.TextureLoader().loadAsync(url);
  if(t.image.width>size){
    const c=document.createElement('canvas');c.width=c.height=size;
    c.getContext('2d').drawImage(t.image,0,0,size,size);t.image=c;
  }
  t.flipY=false;t.anisotropy=4;if(colour)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;
  return t;
}
// Ripstop: a tiny tangent-space normal tile shared by every garment.
function weave(){
  const n=64,h=new Float32Array(n*n),b=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)
    h[y*n+x]=.5*Math.sin(x*Math.PI/4)*Math.sin(y*Math.PI/4)+((x%16)<2||(y%16)<2?.8:0);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const dx=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],dy=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x],i=4*(y*n+x);
    b[i]=128-dx*60;b[i+1]=128-dy*60;b[i+2]=255;b[i+3]=255;
  }
  const t=new T.DataTexture(b,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
  return t;
}
function clothMaterial(map,a){
  const m=new T.MeshStandardMaterial({map,normalMap:a.normal,roughness:.86,metalness:0,normalScale:new T.Vector2(1.15,1.15)});
  m.onBeforeCompile=s=>{
    s.uniforms.weave={value:a.weave};
    s.fragmentShader='uniform sampler2D weave;\n'+s.fragmentShader
      .replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps
        .replace('mapN.xy *= normalScale;','mapN.xy *= normalScale; mapN.xy += (texture2D(weave,vNormalMapUv*30.).xy*2.-1.)*.34;'))
      // Nylon scatters a little light at grazing angles, which keeps shaded folds from going dead.
      .replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.16*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey=()=>'racer-cloth';
  return m;
}
function headMaterial(map){return new T.MeshStandardMaterial({map,roughness:.74,metalness:0});}
// Helmet shell, goggle frame and mirror lens in one draw. Colour alpha 0 marks the lens.
function gearMaterial(tints){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:0,side:T.DoubleSide});
  const u=tints.map(h=>({value:new T.Color('#'+h)}));
  m.onBeforeCompile=s=>{
    s.uniforms.lensLow=u[0];s.uniforms.lensMid=u[1];s.uniforms.lensHigh=u[2];
    s.fragmentShader='uniform vec3 lensLow,lensMid,lensHigh;\n'+s.fragmentShader
      .replace('#include <opaque_fragment>',`
        if(vColor.a<.5){
          vec3 e=normalize(vViewPosition),r=reflect(-e,normal),w=inverseTransformDirection(r,viewMatrix);
          float ridge=.05*sin(atan(w.x,w.z)*9.)+.03*sin(atan(w.x,w.z)*23.);
          vec3 c=mix(lensLow,lensMid,smoothstep(-.55,.02+ridge,w.y));
          c=mix(c,lensHigh,smoothstep(.0+ridge,.05+ridge,w.y)*.55);
          c=mix(c,lensMid*1.1,smoothstep(.06,.4,w.y));
          c+=vec3(.25,.32,.4)*pow(1.-abs(dot(normal,e)),3.);
          #if NUM_DIR_LIGHTS > 0
            c+=directionalLights[0].color*.8*pow(max(dot(r,directionalLights[0].direction),0.),420.);
          #endif
          outgoingLight=c;
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'racer-gear';
  return m;
}

// ---------------------------------------------------------------- boards
// Top sheet and base, drawn nose-up on a 256 x 1024 canvas. Joss rides her father's 1987 board.
const FONT='900 ',FACE='px "Arial Black",Impact,sans-serif';
const BOARDS={
  joss:{top:'#f3e7cb',base:'#c8322b',word:'HALLORAN',ink:'#f3e7cb',draw(c){
    ['#c8322b','#e8662c','#f3a63a','#1d3557'].forEach((h,i)=>{c.strokeStyle=h;c.lineWidth=22;c.beginPath();c.arc(128,330,150-i*26,Math.PI,0);c.lineTo(278-i*26,1100);c.moveTo(-22+i*26,330);c.lineTo(-22+i*26,1100);c.stroke();});
    c.fillStyle='#1d3557';word(c,'17',128,195,96);word(c,'87',128,900,70);
    c.strokeStyle='#0002';c.lineWidth=1.5;for(let i=0;i<26;i++){const x=(i*97)%256,y=(i*211)%1024;c.beginPath();c.moveTo(x,y);c.lineTo(x+22-(i%5)*9,y+60);c.stroke();}}},
  gus:{top:'#1c62b8',base:'#ffcf3a',word:'LINDQVIST',ink:'#1c62b8',draw(c){
    c.fillStyle='#ffcf3a';c.fillRect(104,0,48,1024);c.fillRect(0,300,256,48);c.fillStyle='#fff';c.beginPath();c.arc(128,840,74,0,7);c.fill();c.fillStyle='#1c62b8';word(c,'2',128,842,104);}},
  bix:{top:'#20183a',base:'#45e0d8',word:'LIVE',ink:'#20183a',draw(c){
    for(let i=0;i<46;i++){c.fillStyle=['#ff4fa0','#45e0d8','#b04cf2','#f7f06a'][i%4];c.fillRect((i*53)%256-40,(i*137)%1024,60+(i*31)%110,7+(i*7)%22);}
    c.fillStyle='#e8252f';c.fillRect(28,120,200,74);c.fillStyle='#fff';word(c,'LIVE',140,158,48);c.beginPath();c.arc(54,158,11,0,7);c.fill();}},
  ingrid:{top:'#eef4f2',base:'#0f4a48',word:'NEI',ink:'#7de3c3',draw(c){
    [['#cfe5de',330,150],['#46c9a4',470,120],['#0f4a48',620,150]].forEach(([h,y,a],k)=>{c.fillStyle=h;c.beginPath();c.moveTo(0,1024);for(let x=0;x<=256;x+=32)c.lineTo(x,y+a*Math.abs(((x/32+k*2)%4)/2-1));c.lineTo(256,1024);c.fill();});
    c.fillStyle='#0f4a48';c.beginPath();c.arc(128,200,38,0,7);c.fill();}},
  duke:{top:'#15161b',base:'#ffbe12',word:'DUKE',ink:'#15161b',draw(c){
    c.strokeStyle='#ffbe12';c.lineWidth=9;for(let i=-256;i<1280;i+=64){c.beginPath();c.moveTo(0,i);c.lineTo(256,i+256);c.moveTo(256,i);c.lineTo(0,i+256);c.stroke();}
    c.fillStyle='#15161b';c.fillRect(40,90,176,230);c.fillStyle='#ffbe12';word(c,'3X',128,170,76);word(c,'CHAMPION',128,255,27);}},
  teddy:{top:'#72b832',base:'#f5f5f2',word:'FLOSS',ink:'#2f5d33',draw(c){
    c.fillStyle='#2f5d33';for(let y=0;y<1024;y+=128)c.fillRect(0,y,256,40);
    c.fillStyle='#fff';c.beginPath();c.moveTo(60,150);c.bezierCurveTo(50,70,110,90,128,110);c.bezierCurveTo(146,90,206,70,196,150);c.bezierCurveTo(192,230,176,300,160,300);c.bezierCurveTo(146,300,150,230,128,230);c.bezierCurveTo(106,230,110,300,96,300);c.bezierCurveTo(80,300,64,230,60,150);c.fill();}}
};
function word(c,t,x,y,size){c.font=FONT+size+FACE;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y);}
function boardArt(id,base){
  const b=BOARDS[id]||BOARDS.joss,k=document.createElement('canvas');k.width=256;k.height=1024;const c=k.getContext('2d');
  c.fillStyle=base?b.base:b.top;c.fillRect(0,0,256,1024);
  if(base){c.save();c.translate(128,512);c.rotate(-Math.PI/2);c.fillStyle=b.ink;let z=190;c.font=FONT+z+FACE;z*=Math.min(1,900/c.measureText(b.word).width);word(c,b.word,0,8,z);c.restore();}
  else b.draw(c);
  const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}

// ---------------------------------------------------------------- the engine rig, by structure
// rider.js returns {root,update}. If it is ever changed to return {root,update,rig}, that is used instead.
function driverRig(r){
  if(r.rig?.boarder)return {body:r.rig.body,shell:r.rig.shell,helmet:r.rig.helmet,limbs:r.rig.limbs,deck:r.rig.boarder.gear.deck};
  const body=r.root.children[0].children[0],c=body.children,limbs=[];
  for(const [i,side] of [[1,-1],[9,1]]){
    const [foot,ski,hand,stick,thigh,shin,fore,arm]=c.slice(i,i+8);
    limbs.push({side,foot,ski,hand,stick,thigh,shin,fore,arm});
  }
  return {body,shell:c[0],helmet:c[0].children.find(o=>o.isGroup),limbs,deck:c.slice(19).find(o=>o.isGroup)};
}

// ---------------------------------------------------------------- bones
const frameM=new T.Matrix4(),fx=V(),fy=V(),fz=V();
function frame(out,dir,pole){           // x along the bone, y towards the bend
  fx.copy(dir).normalize();fy.copy(pole).addScaledVector(fx,-pole.dot(fx));
  if(fy.lengthSq()<1e-8)fy.set(-fx.y,fx.x,0.001).addScaledVector(fx,0);
  fy.normalize();fz.crossVectors(fx,fy);
  return out.setFromRotationMatrix(frameM.makeBasis(fx,fy,fz));
}
class Puppet{
  constructor(meta,cfg){
    this.cfg=cfg;this.names=meta.order;this.rest={};this.root=new T.Group();this.bones=[];this.b={};
    const inv=[];
    for(const n of meta.order){
      const p=V(...meta.joints[n]);this.rest[n]=p;
      const b=new T.Bone();b.name=n;b.position.copy(p);this.root.add(b);this.bones.push(b);this.b[n]=b;
      inv.push(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z));
    }
    this.rest.head=V(...meta.head);
    this.skeleton=new T.Skeleton(this.bones,inv);
    const r=this.rest;
    this.sides=['L','R'].map((k,i)=>{
      const side=i?1:-1,o={k,side};
      const limb=(a,b,c)=>{
        const A=r[a+k],B=r[b+k],C=c?r[c+k]:V(A.x*1.33,.102,.015),pole=B.clone().sub(A.clone().add(C).multiplyScalar(.5));
        const u=B.clone().sub(A),l=C.clone().sub(B);
        return {l1:u.length(),l2:l.length(),q1:frame(Q(),u,pole).invert(),q2:frame(Q(),l,pole).invert(),axis:l.clone().normalize()};
      };
      o.arm=limb('arm','fore','hand');o.leg=limb('thigh','calf',null);
      // glove frame used by the engine: +y out of the back of the hand, fingers along -z
      const f=r['f2a'+k].clone().sub(r['hand'+k]).normalize(),across=r['f1a'+k].clone().sub(r['f4a'+k]);
      const x=V().crossVectors(f,across).normalize();if(x.y+x.x*side<0)x.negate();
      const z=f.clone().negate(),xx=V().crossVectors(x,z).normalize();
      o.hand=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(xx,x,z)).invert();
      o.curl=V().crossVectors(x,f).normalize();         // turning about this closes the fingers
      o.palm=f.clone().multiplyScalar(.062).addScaledVector(x,-.022);
      o.thumb=f.clone();
      return o;
    });
  }
}
const qS=Q(),qH=Q(),qC=Q(),qM=Q(),qN=Q(),qHead=Q(),d1=Q(),d2=Q(),qa=Q(),qb=Q(),qHand=Q(),e1=new T.Euler();
const X=V(1,0,0),Y=V(0,1,0);
const hip=V(),pS=V(),off=V(),sh=V(),shD=V(),wrD=V(),target=V(),mid=V(),pole=V(),dir=V(),joint=V(),tmp=V(),tmp2=V(),lever=V(),omega=V();
const lastPole=V();let turn=.3;
const ARM=1.07,TORSO=.95;

function limbSolve(L,a,c,poleV,stretch,A,B){          // a = root joint, c = tip. Writes both bones.
  dir.subVectors(c,a);let d=dir.length();const full=(L.l1+L.l2)*stretch;
  let k=stretch;if(d>full*.998)k=stretch*Math.min(1.06,d/(full*.998));
  const l1=L.l1*k,l2=L.l2*k;d=Math.min(d,(l1+l2)*.9995);d=Math.max(d,Math.abs(l1-l2)+.02);
  dir.normalize();
  pole.copy(poleV).addScaledVector(dir,-poleV.dot(dir));if(pole.lengthSq()<1e-9)pole.set(0,0,-1).addScaledVector(dir,dir.z);pole.normalize();
  if(L.last){                                          // turn the hinge about the limb no faster than an arm can
    lastPole.copy(L.last).addScaledVector(dir,-L.last.dot(dir));
    if(lastPole.lengthSq()>1e-4){
      lastPole.normalize();const w=Math.atan2(tmp.crossVectors(lastPole,pole).dot(dir),clamp(lastPole.dot(pole),-1,1));
      if(Math.abs(w)>turn)pole.copy(lastPole).applyAxisAngle(dir,turn*Math.sign(w));
    }
  }
  (L.last??=V()).copy(pole);
  const along=(l1*l1-l2*l2+d*d)/(2*d),high=Math.sqrt(Math.max(0,l1*l1-along*along));
  joint.copy(a).addScaledVector(dir,along).addScaledVector(pole,high);
  // The hinge plane comes from the pole, so a nearly straight limb never rolls over.
  A.position.copy(a);A.quaternion.copy(frame(qa,tmp.subVectors(joint,a),pole)).multiply(L.q1);
  tmp2.copy(a).addScaledVector(dir,d);
  B.position.copy(joint);B.quaternion.copy(frame(qa,tmp.subVectors(tmp2,joint),pole)).multiply(L.q2);
  return tmp2;
}

const TAU=Math.PI*2;
function solve(p,rig,s,dt=1/60){
  const rate=1-Math.exp(-28*clamp(dt,0,.1));turn=clamp(dt,.004,.1)*15;
  const {b,rest,cfg}=p,{shell,helmet,limbs}=rig;
  const [cw,cd]=cfg.chest,[hw,hd]=cfg.hips;
  qS.copy(shell.quaternion);pS.copy(shell.position);
  const fallen=s.crashed?ease(clamp((s.crashTime||0)/.35)):0;
  const bend=clamp(-shell.rotation.x,-.4,1.3),hy=clamp(helmet.rotation.y,-1.3,1.3);
  const a=.10+.40*Math.max(0,bend)+.12*fallen;
  // The pelvis stays flatter than the engine's one-piece trunk; the spine rounds forward above it.
  qH.copy(qS).multiply(d1.setFromAxisAngle(X,a));
  qM.copy(qS).multiply(d1.setFromAxisAngle(X,a*.28)).multiply(d2.setFromAxisAngle(Y,hy*.07));
  qC.copy(qS).multiply(d1.setFromAxisAngle(X,-a*.62-.16*fallen)).multiply(d2.setFromAxisAngle(Y,hy*.15));
  hip.copy(pS);
  if(fallen)hip.addScaledVector(tmp.set(0,1,0).applyQuaternion(qS),-.05*fallen);
  else if(s.grounded!==false&&s.lean>0){               // racing tuck: hips drop towards the bindings, chest over the front knee
    const f=s.lean*clamp((s.speed||0)/16)*(1-.6*Math.abs(s.edge||0));
    mid.addVectors(limbs[0].shin.position,limbs[1].shin.position).multiplyScalar(.5);
    hip.lerp(mid,.17*f);qC.multiply(d1.setFromAxisAngle(X,-.24*f));qM.multiply(d1.setFromAxisAngle(X,-.12*f));
  }
  const grips=[0,0],soft=1-Math.exp(-20*clamp(dt,0,.1));
  const amount=clamp(s.grabMix||0)*(s.grounded===false?1:0);
  function trunk(){
    b.hips.position.copy(hip);b.hips.quaternion.copy(qH);b.hips.scale.set(hw,1,hd);
    off.subVectors(rest.spine,rest.hips);off.y*=TORSO;b.spine.position.copy(off.applyQuaternion(qH).add(hip));
    b.spine.quaternion.copy(qM);b.spine.scale.set((hw+cw)/2,1,(hd+cd)/2);
    off.subVectors(rest.chest,rest.spine);off.y*=TORSO;b.chest.position.copy(off.applyQuaternion(qM).add(b.spine.position));
    b.chest.quaternion.copy(qC);b.chest.scale.set(cw,1,cd);
  }
  function clavicle(o){
    const n='clav'+o.k,c=b[n];
    off.subVectors(rest[n],rest.chest);off.x*=cw;off.y*=TORSO;c.position.copy(off.applyQuaternion(qC).add(b.chest.position));
    // The collarbone follows a raised or crossed arm part of the way.
    tmp.copy(o.want).sub(c.position).applyQuaternion(d1.copy(qC).invert()).normalize();
    d2.setFromEuler(e1.set(0,clamp(-o.side*tmp.z*-.0+(-tmp.z)*o.side*.22,-.25,.25),o.side*clamp(tmp.y*.30+.10,-.08,.34)));
    c.quaternion.copy(qC).multiply(d2);c.scale.set(cw,1,1);
    off.subVectors(rest['arm'+o.k],rest[n]);off.x*=cw;return sh.copy(off.applyQuaternion(c.quaternion).add(c.position));
  }
  trunk();
  for(let i=0;i<2;i++){
    const l=limbs[i],o=p.sides[i];
    o.want??=V();o.q??=Q();o.pole??=V();o.free??=V();
    shD.set(.208*l.side,.438,0).applyQuaternion(qS).add(pS);
    wrD.copy(l.fore.position);
    o.q.copy(l.hand.quaternion).multiply(o.hand);
    // the driver's elbow, as a bend direction
    tmp.copy(l.arm.position).sub(mid.addVectors(shD,wrD).multiplyScalar(.5)).normalize();
    if(o.live)o.pole.lerp(tmp,soft);else o.pole.copy(tmp);
    tmp.subVectors(wrD,shD).multiplyScalar(.80);if(o.live)o.free.lerp(tmp,soft*1.0);else o.free.copy(tmp);
    const m=l.hand.children[l.hand.children.length-1].morphTargetInfluences;
    o.close=m?(m[1]>0?.5+m[1]*.5:m[0]*.5):.4;
    grips[i]=amount&&!s.crashed?amount*ease(clamp((o.close-.45)/.45)):0;
    grips[i]=o.grip=o.live?o.grip+(grips[i]-o.grip)*soft:grips[i];
    o.want.copy(l.hand.position).sub(tmp.copy(o.palm).applyQuaternion(o.q));
  }
  // Reaching for the board folds the trunk and drops the hips, as it does on a real grab.
  for(let pass=0;pass<4;pass++){
    let moved=false;
    for(let i=0;i<2;i++)if(grips[i]>.02){
      const o=p.sides[i];clavicle(o);
      const reach=(o.arm.l1+o.arm.l2)*ARM*.985;tmp.subVectors(o.want,sh);const gap=tmp.length()-reach;
      if(gap<.002)continue;
      moved=true;tmp.multiplyScalar(gap*grips[i]/(gap+reach));
      hip.addScaledVector(tmp,.22);
      lever.subVectors(sh,hip);omega.crossVectors(lever,tmp).multiplyScalar(.95/lever.lengthSq());
      const w=omega.length();if(w>1e-5){
        omega.multiplyScalar(1/w);
        qC.premultiply(d1.setFromAxisAngle(omega,Math.min(w,.5)));qM.premultiply(d1.setFromAxisAngle(omega,Math.min(w,.5)*.7));
        qH.premultiply(d1.setFromAxisAngle(omega,Math.min(w,.5)*.3));
      }
      trunk();
    }
    if(!moved)break;
  }
  // head and neck
  qHead.copy(qS).multiply(helmet.quaternion);
  off.subVectors(rest.neck,rest.chest);off.y*=TORSO;b.neck.position.copy(off.applyQuaternion(qC).add(b.chest.position));
  b.neck.quaternion.copy(qN.copy(qC).slerp(qHead,.45));
  off.subVectors(rest.head,rest.neck).applyQuaternion(b.neck.quaternion).add(b.neck.position);
  p.headPos=(p.headPos||V()).copy(off);p.headQ=(p.headQ||Q()).copy(qHead);
  for(let i=0;i<2;i++){
    const l=limbs[i],o=p.sides[i],k=o.k,g=grips[i];
    clavicle(o);
    if(g<1)o.want.lerp(tmp.addVectors(sh,o.free),1-g);
    const A=b['arm'+k],F=b['fore'+k],H=b['hand'+k];
    const end=limbSolve(o.arm,sh,o.want,o.pole,ARM,A,F);
    H.position.copy(end);
    // Half of the wrist's roll belongs to the forearm. Both the roll and the limit on the bend stay on
    // the branch they were on last frame, so passing 180 degrees never flips the glove over.
    qb.copy(F.quaternion).invert().multiply(o.q);
    const ax=o.arm.axis;let t=2*Math.atan2(qb.x*ax.x+qb.y*ax.y+qb.z*ax.z,qb.w);
    if(t>Math.PI)t-=TAU;if(t<-Math.PI)t+=TAU;
    if(o.live){if(t-o.roll>Math.PI)t-=TAU;else if(o.roll-t>Math.PI)t+=TAU;}
    if(Math.abs(t)>4.1)t-=TAU*Math.sign(t);
    o.roll=o.live?o.roll+clamp((t-o.roll)*rate,-turn,turn):t;
    F.quaternion.multiply(d1.setFromAxisAngle(ax,clamp(o.roll*.5,-1.25,1.25)));
    qb.copy(F.quaternion).invert().multiply(o.q);
    o.bend??=Q();
    if(o.live?qb.dot(o.bend)<0:qb.w<0)qb.set(-qb.x,-qb.y,-qb.z,-qb.w);
    const ang=2*Math.acos(clamp(qb.w,-1,1)),lim=1.1+.5*g;
    if(ang>lim){tmp.set(qb.x,qb.y,qb.z).normalize();qb.setFromAxisAngle(tmp,lim);}
    if(o.live)o.bend.slerp(qb,Math.min(rate,turn/Math.max(.001,o.bend.angleTo(qb))));else o.bend.copy(qb);
    o.live=true;
    H.quaternion.copy(F.quaternion).multiply(o.bend);
    const c=o.close;
    for(let f=0;f<5;f++){
      const an=`f${f}a${k}`,bn=`f${f}b${k}`,J1=b[an],J2=b[bn];
      J1.position.copy(off.subVectors(rest[an],rest['hand'+k]).applyQuaternion(H.quaternion).add(H.position));
      J1.quaternion.copy(H.quaternion).multiply(d1.setFromAxisAngle(o.curl,f?.12+c*(1.0+.05*f):.10+.30*c));
      J2.position.copy(off.subVectors(rest[bn],rest[an]).applyQuaternion(J1.quaternion).add(J1.position));
      J2.quaternion.copy(J1.quaternion).multiply(d1.setFromAxisAngle(o.curl,f?.15+c*1.35:.1+.5*c));
    }
    // legs
    off.set(rest['thigh'+k].x*hw,0,0).applyQuaternion(b.hips.quaternion).add(hip);
    wrD.copy(l.shin.position);
    pole.copy(l.thigh.position);joint.addVectors(off,wrD).multiplyScalar(.5);tmp.subVectors(pole,joint).normalize();if(o.knee)o.knee.lerp(tmp,soft);else o.knee=tmp.clone();
    const TH=b['thigh'+k],CA=b['calf'+k];
    limbSolve(o.leg,off,wrD,o.knee,1,TH,CA);
    TH.scale.set(cfg.leg,1,cfg.leg);CA.scale.set(cfg.leg,1,cfg.leg);
  }
}

// ---------------------------------------------------------------- public
export async function createRacer3D(scene,id,{quality='high'}={}){
  const cfg=RACERS[id]||RACERS.joss,size=quality==='low'?512:1024;
  const [a,map,face]=await Promise.all([loadShared(),texture(BASE+id+'.webp',size),texture(BASE+id+'-head.webp',size/2)]);
  const driver=createRider(scene),root=driver.root;
  let rig=null,visible=true,far=false;
  const puppet=new Puppet(a.meta,cfg);
  const cloth=clothMaterial(map,a),skin=headMaterial(face),shellMat=gearMaterial(a.meta.lens[id]);
  const body=new T.SkinnedMesh(a.geo.body,cloth);
  body.bindMode=T.DetachedBindMode;body.bind(puppet.skeleton,new T.Matrix4());
  body.boundingSphere=new T.Sphere(V(0,.8,0),1.5);
  const art=[boardArt(id,false),boardArt(id,true)];
  const headGroup=new T.Group(),h0=puppet.rest.head;
  const head=new T.Mesh(a.geo['head-'+id],skin),gear=new T.Mesh(a.geo['gear-'+id],shellMat);
  for(const m of [head,gear]){m.position.set(-h0.x,-h0.y,-h0.z);headGroup.add(m);}
  headGroup.scale.setScalar(cfg.head);
  for(const m of [body,head,gear]){m.castShadow=m.receiveShadow=true;m.name=id+'-'+(m===body?'body':m===head?'head':'gear');}
  const boardState=new WeakMap();
  function ridden(s){                                  // the engine poses a skier unless s.board is set
    if(s.board)return s;
    let p=boardState.get(s);if(!p)boardState.set(s,p=Object.create(s,{board:{value:true}}));return p;
  }
  function attach(){
    rig=driverRig(driver);
    rig.shell.visible=false;
    for(const l of rig.limbs)for(const k of ['foot','ski','hand','stick','thigh','shin','fore','arm'])l[k].visible=false;
    rig.body.add(body,headGroup);
    rig.deck.children[0].material.map=art[0];rig.deck.children[1].material.map=art[1];
  }
  let ok=false;
  function update(s,sample,clock,camera,dt){
    driver.update(ridden(s),false,sample||null,cfg.kit,cfg.bib,clock,Array.isArray(camera)?camera[0]:camera);
    if(!rig)attach();
    solve(puppet,rig,s,dt);
    for(const b of puppet.bones)if(!Number.isFinite(b.position.x+b.quaternion.w+b.quaternion.x)){ok&&console.warn('racer3d: bad pose',id,b.name);b.position.copy(puppet.rest[b.name]);b.quaternion.identity();}
    ok=true;
    puppet.root.updateMatrixWorld(true);
    headGroup.position.copy(puppet.headPos);headGroup.quaternion.copy(puppet.headQ);
    if(camera){
      let d=Infinity;for(const c of Array.isArray(camera)?camera:[camera])if(c)d=Math.min(d,Math.hypot(c.position.x-s.x,c.position.y-s.y,c.position.z+s.d));
      const f=far?d>56:d>62;
      if(f!==far){far=f;body.geometry=f?a.geo['body-lod']:a.geo.body;head.castShadow=gear.castShadow=!f;}
    }
  }
  return {
    root,id,update,body,get rig(){return rig;},
    setVisible(v){visible=v;root.visible=v;},
    get visible(){return visible;},
    setHead(v){headGroup.visible=v;},                  // hide for a helmet camera
    dispose(){
      scene.remove(root);puppet.skeleton.dispose();
      for(const m of [cloth,skin,shellMat])m.dispose();map.dispose();face.dispose();
      const shared=new Set(Object.values(a.geo));
      root.traverse(o=>{if(o.isMesh&&!shared.has(o.geometry)){o.geometry.dispose();for(const m of [].concat(o.material)){m.map?.dispose();m.dispose();}}});
    }
  };
}
