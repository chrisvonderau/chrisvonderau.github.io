import * as T from 'three';
import {height,clamp,smooth} from './engine/terrain.js';
import {airShader} from './engine/atmosphere.js';
// A wall of powder: big lit puffs that boil forward over the hill, with tumbling blocks in front.
const N=420,BLOCKS=150;
export function createAvalanche(scene,field){
 const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.setIndex(q.index);g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
 const at=new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage),look=new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage);
 g.setAttribute('at',at);g.setAttribute('look',look);
 const uniforms={drift:field.drift,sunDir:field.sunDir,dawn:field.dawn,storm:field.storm,mountainAir:field.mountainAir};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
  attribute vec4 at,look;varying vec2 vUv;varying vec4 vLook;varying vec3 vWorld,vR,vU;
  void main(){vUv=uv*2.-1.;vLook=look;
   vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vR=r;vU=u;
   float c=cos(look.y),s=sin(look.y);vec2 p=mat2(c,s,-s,c)*position.xy*at.w;
   vWorld=at.xyz+r*p.x+u*p.y;gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);}`,
 fragmentShader:`uniform sampler2D drift;uniform vec3 sunDir;uniform float dawn,storm;varying vec2 vUv;varying vec4 vLook;varying vec3 vWorld,vR,vU;${airShader}
  void main(){float r2=dot(vUv,vUv);if(r2>1.)discard;
   vec2 st=vUv*.23+vec2(vLook.z*3.7,vLook.z*1.9);vec4 a=texture2D(drift,st),b=texture2D(drift,st*2.7+.37);
   float n=.62*a.b+.38*b.b,edge=1.-sqrt(r2);
   float body=smoothstep(.03,.7,edge*1.15+(n-.5)*.95);
   vec3 N=normalize(vR*(vUv.x+(.5-a.r)*1.5)+vU*(vUv.y+(a.g-.5)*1.5)+cross(vR,vU)*sqrt(max(0.,1.-r2)));
   float lit=smoothstep(-.35,.9,dot(N,sunDir));
   vec3 blue=mix(vec3(.47,.57,.71),vec3(.50,.45,.58),dawn),white=mix(vec3(1.,.995,.985),vec3(1.,.85,.70),dawn);
   vec3 c=mix(blue,white,clamp(lit*.9+.16+.55*(n-.45),0.,1.));c=mix(c,vec3(.75,.8,.86),storm*.6);
   c=throughAir(c,distance(cameraPosition,vWorld));
   gl_FragColor=sRGBTransferEOTF(vec4(c,body*vLook.x));
   #include <colorspace_fragment>
  }`});
 const cloud=new T.Mesh(g,mat);cloud.frustumCulled=false;cloud.renderOrder=5;cloud.visible=false;scene.add(cloud);
 const lump=new T.IcosahedronGeometry(1,2),lp=lump.attributes.position,V=new T.Vector3();
 for(let i=0;i<lp.count;i++){V.fromBufferAttribute(lp,i);const k=.74+.2*Math.sin(V.x*3.1+V.y*2.3)+.17*Math.sin(V.z*4.7-V.x*2.2)+.12*Math.sin(V.y*9+V.z*7);V.multiplyScalar(k);lp.setXYZ(i,V.x,V.y,V.z)}lump.computeVertexNormals();
 const rock=new T.InstancedMesh(lump,new T.MeshLambertMaterial({color:0xe6effb,flatShading:true}),BLOCKS);
 rock.frustumCulled=false;rock.visible=false;rock.castShadow=true;scene.add(rock);
 const r=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
 const P=Array.from({length:N},(_,i)=>({u:r(i,1)*2-1,row:r(i,2)**1.5,size:.6+r(i,3)*.9,spin:r(i,4)*6.28,rate:(r(i,5)-.5)*1.6,seed:r(i,6),cyc:r(i,7),h:r(i,8)}));
 const o=new T.Object3D();let fade=0;const order=P.map((p,i)=>i),dist=new Float32Array(N);
 function update(A,t,dt,quality){
  fade+=((A.on?1:0)-fade)*Math.min(1,dt*(A.on?.9:.7));
  const live=fade>.02&&A.d>-100;cloud.visible=rock.visible=live;if(!live)return;
  const n=quality==='low'?210:N;
  for(let i=0;i<n;i++){const p=P[i],phase=(p.cyc+t*(.22+.16*p.seed))%1;
   // each puff is born at the toe, rises, rolls back over the front and is left behind
   const width=60+p.row*30,x=A.x+p.u*width+Math.sin(t*.8+p.seed*9)*2;
   const wing=smooth(.45,1,Math.abs(p.u)),lag=p.row*46+phase*20,d=A.d+3-lag+wing*30;
   const y=height(x,d),tall=(3+13*(1-Math.exp(-lag*.07)))*(1-.35*p.u*p.u);
   const lift=(.15+.85*p.h)*tall*(.35+.65*smooth(0,.6,phase)),size=(4.5+9*p.size*(.35+lag*.028))*(.55+.55*phase);
   const a=smooth(0,.12,phase)*smooth(1,.62,phase)*fade*(.95-.35*p.row);
   at.setXYZW(i,x,y+lift+size*.12,-d,size);look.setXYZW(i,a,p.spin+t*p.rate,p.seed*5,0)}
  g.instanceCount=n;at.needsUpdate=look.needsUpdate=true;
  const m=quality==='low'?70:BLOCKS;
  for(let i=0;i<m;i++){const u=r(i,11)*2-1,ph=(r(i,12)+t*(.55+.5*r(i,13)))%1,runner=i%4===0,d=runner?A.d+6+((r(i,12)+t*(.16+.1*r(i,13)))%1)*62:A.d+7*(1-u*u)-ph*15+r(i,14)*3,x=A.x+(runner?Math.sign(u)*(2.6+Math.abs(u)*17):u*58),b=Math.abs(Math.sin(ph*9+i))*1.7*(1-ph),s=(.16+r(i,15)**3*(runner?.62:1.1))*fade*(1-ph*.5);
   o.position.set(x,height(x,d)+b+s*.3,-d);o.rotation.set(t*(3+i%5)+i,i*1.7,t*(2+i%3));o.scale.set(s*1.2,s*.8,s);o.updateMatrix();rock.setMatrixAt(i,o.matrix)}
  rock.count=m;rock.instanceMatrix.needsUpdate=true
 }
 return {update}
}
