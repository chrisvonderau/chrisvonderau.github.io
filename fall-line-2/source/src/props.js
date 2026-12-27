import * as T from 'three';
import {height,clamp} from './engine/terrain.js';
import {lineX,lines} from './engine/course.js';
import {kickers} from './park.js';
// Rails, logs, lip markers and wind flags. Everything is merged per material.
function bark(){const c=document.createElement('canvas');c.width=128;c.height=512;const g=c.getContext('2d');g.fillStyle='#5b4433';g.fillRect(0,0,128,512);
 for(let i=0;i<900;i++){const x=Math.random()*128,y=Math.random()*512,l=20+Math.random()*90;g.strokeStyle=['#3a2a1f','#76593f','#4a3729','#8d6e50'][i%4];g.globalAlpha=.35+.4*Math.random();g.lineWidth=1+Math.random()*3;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+4*Math.random(),y+l*.3,x-4*Math.random(),y+l*.6,x+2,y+l);g.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const haze=(m,air)=>{m.onBeforeCompile=s=>{s.uniforms.mountainAir=air;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vEye;').replace('#include <project_vertex>','#include <project_vertex>\nvEye=length(mvPosition.xyz);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 mountainAir;varying float vEye;').replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.rgb=mix(sRGBTransferEOTF(vec4(mountainAir.rgb,1.)).rgb,gl_FragColor.rgb,exp(-pow(vEye*mountainAir.w,1.25)));')};return m};
export function createProps(scene,rails,field){
 const air=field.mountainAir,v=p=>new T.Vector3(p.x,p.y,-p.d);
 const steel=haze(new T.MeshStandardMaterial({color:0xe9eef4,metalness:.15,roughness:.32}),air),paint=haze(new T.MeshStandardMaterial({color:0xff6a2b,roughness:.45}),air),dark=haze(new T.MeshStandardMaterial({color:0x24303d,roughness:.6}),air),wood=haze(new T.MeshStandardMaterial({map:bark(),roughness:.9}),air),snowy=haze(new T.MeshStandardMaterial({color:0xf1f6ff,roughness:.95}),air),cloth=haze(new T.MeshStandardMaterial({color:0xff6a2b,roughness:.8,side:T.DoubleSide}),air),navy=haze(new T.MeshStandardMaterial({color:0x17324d,roughness:.8,side:T.DoubleSide}),air);
 const add=(geo,m)=>{const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;scene.add(o);return o};
 for(const r of rails){
  const curve=new T.CatmullRomCurve3(r.pts.filter((_,i)=>i%2===0||i===r.n).map(v));
  if(r.style==='log'){
   const geo=new T.TubeGeometry(curve,r.n*2,.24,12,false),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*2,uv.getX(i)*r.n*.35);
   const c=geo.clone();geo.translate(0,-.235,0);add(geo,wood);
   // snow lying along the top, worn thin where boards pass
   const p=c.attributes.position,n=c.attributes.normal;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.235+(n.getY(i)>.55?.0:-.09));c.computeVertexNormals();c.scale(1,1,1);const cap=add(c,snowy);cap.position.y=.006;cap.visible=false;
   for(const e of [r.pts[0],r.pts[r.n]]){const d=new T.CircleGeometry(.24,14),m=add(d,new T.MeshStandardMaterial({color:0xc79a66,roughness:.9}));m.position.copy(v(e)).y-=.235;const t=curve.getTangentAt(e===r.pts[0]?0:1);m.lookAt(m.position.clone().addScaledVector(t,e===r.pts[0]?-1:1))}
   for(let i=3;i<r.n;i+=6){const a=r.pts[i],h=height(a.x,a.d),l=a.y-.35-h;if(l>.15){const m=add(new T.CylinderGeometry(.1,.14,l,7),wood);m.position.set(a.x,h+l/2,-a.d)}}
  }else{
   const g=new T.TubeGeometry(curve,r.n*2,.055,10,false);g.translate(0,-.05,0);add(g,steel);
   const box=new T.TubeGeometry(curve,r.n*2,.035,6,false);box.translate(0,-.28,0);add(box,paint);
   for(let i=1;i<r.n;i+=4){const a=r.pts[i],h=height(a.x,a.d)-.3,l=a.y-.08-h,m=add(new T.CylinderGeometry(.036,.036,l,7),dark);m.position.set(a.x,h+l/2,-a.d)}
  }
 }
 // lip flags: a pair of slim banners at every kicker, so you can read them at speed
 const flags=[];
 const pole=new T.CylinderGeometry(.025,.03,2.7,6),blade=new T.PlaneGeometry(.62,1.7,6,4);
 for(const [i,k] of kickers.entries())for(const s of [-1,1]){
  const x=lineX(k.route,k.d-.6)+k.side+s*(k.width*.5+1.5),d=k.d-.8,y=height(x,d);
  const p=add(pole,dark);p.position.set(x,y+1.3,-d);
  const f=add(blade.clone(),i%2?navy:cloth);f.position.set(x+.33,y+1.75,-d);flags.push(f)
 }
 // painted run-in lines beside each kicker lip
 const stripe=haze(new T.MeshBasicMaterial({color:0x1677b8,transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),air);
 for(const k of kickers){const pos=[],idx=[];let n=0;
  const strip=(x0,x1,d0,d1,steps)=>{for(let i=0;i<=steps;i++){const d=d0+(d1-d0)*i/steps,c=lineX(k.route,d)+k.side;for(const x of [x0,x1])pos.push(c+x,height(c+x,d)+.05,-d);if(i){const a=n+i*2;idx.push(a-2,a-1,a,a,a-1,a+1)}}n+=2*(steps+1)};
  const w=k.width*.5;strip(-w,-w+.16,k.d-k.len,k.d-.2,14);strip(w-.16,w,k.d-k.len,k.d-.2,14);strip(-w,w,k.d-.42,k.d-.2,1);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();const m=new T.Mesh(geo,stripe);m.renderOrder=1;scene.add(m)}
 return {update(t){for(const [i,f] of flags.entries()){const p=f.geometry.attributes.position;for(let k=0;k<p.count;k++){const x=(k%7)/6;p.setZ(k,Math.sin(t*7+i-x*5)*.12*x)}p.needsUpdate=true}}}
}
