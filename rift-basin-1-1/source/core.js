const T=THREE, $=id=>document.getElementById(id), V=(...a)=>new T.Vector3(...a), C=x=>new T.Color(x), {sin,cos,atan2,abs,pow,PI,sqrt,min,max,hypot,floor,round,exp}=Math,TAU=PI*2;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,u)=>a+(b-a)*u,delta=a=>atan2(sin(a),cos(a)),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),bearing=(a,b)=>atan2(b.x-a.x,a.z-b.z),decay=(s,d)=>1-exp(-s*d);
function rng(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
let random=rng(27051); const rand=(lo=0,hi=1)=>mix(lo,hi,random()),pick=a=>a[floor(random()*a.length)];
const storageKey='vg.riftbasin.1_1.',read=(name,fallback)=>{try{return JSON.parse(localStorage.getItem(storageKey+name))??fallback}catch{return fallback}},write=(name,v)=>{try{localStorage.setItem(storageKey+name,JSON.stringify(v));return true}catch{return false}};
const opts={quality:1,sensitivity:3,invert:false,rumble:true,mute:false,voice:true,bob:true,...read('options',{})};
let setup={difficulty:1,count:1,season:0}, endings=read('endings',[]), saved=read('camp',null), state='home', active=false,uiIndex=0, rows=[], menuBack=null, players=[], game={},worldBuilt=false, R,sky,hemi,sun,water,rain,flash,gate,pyre,lens,playerLamp,plants=[],glows=[],rocks=[],walkers=[],props=[],beasts=[],suns=[],spores,radar,stationary=[],aims=[],wire=[],air,cf,scriptTime=0,clock=0,tick=0,anim=0,timeLast=0,rendered=0,team=0;
const scene=new T.Scene(), tw=V(), up=V(0,1,0), cinemaCamera=new T.PerspectiveCamera(66,1,.05,540),tmp=new T.Object3D();
const groundMats={},walls=[],collect=[],effects=[],fauna=[],foils=[],torches=[],shapes={},maps={};
function group(to=scene,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);to?.add(o);return o}
function material(color,map,extra={}){return new T.MeshStandardMaterial({color,roughness:.9,map:map?maps[map]:null,...extra})}
const flat=(color,props={})=>new T.MeshBasicMaterial({color,...props});
function mesh(g,m,p=scene,x=0,y=0,z=0,shadow=true){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=shadow;p.add(o);return o}
const geom=(key,construct)=>shapes[key]||(shapes[key]=construct());
function box(p,m,x,y,z,w,h,d){let o=mesh(geom('cube',()=>new T.BoxGeometry()),m,p,x,y,z);o.scale.set(w,h,d);return o}
function oval(p,m,x,y,z,w,h,d,n=12){let o=mesh(geom('egg'+n,()=>new T.SphereGeometry(1,n,max(6,n/2))),m,p,x,y,z);o.scale.set(w,h,d);return o}
function cyl(p,m,x,y,z,r,u,h,n=12){let o=mesh(geom('tube'+[r/u,n],()=>new T.CylinderGeometry(r/u,1,1,n)),m,p,x,y,z);o.scale.set(u,h,u);return o}
function rod(p,m,a,b,r,r2=r,n=9){let d=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(d,.5),l=cyl(p,m,...mid.toArray(),r2,r,d.length(),n);l.quaternion.setFromUnitVectors(up,d.normalize());return l}
function geo(points,indices,uv,colors){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g}
function instances(g,m,arr,sh=true,p=scene,radius=0){if(!arr.length)return;let o=new T.InstancedMesh(g,m,arr.length);arr.forEach(([x,y,z,w,h,d,ry=0,rx=0,rz=0,c],i)=>{tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();o.setMatrixAt(i,tmp.matrix);if(c)o.setColorAt(i,c)});o.castShadow=sh;o.receiveShadow=true;p.add(o);if(radius){o.frustumCulled=false;groves.push({o,radius,arr,mat:o.instanceMatrix.array.slice(),tint:o.instanceColor?.array.slice()})}return o}
function texture(w,h,paint,repeat=false){let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;paint(canvas.getContext('2d'),w,h);let t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function mistMap(){return texture(128,128,(c)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.24,'#ffffff97');g.addColorStop(.55,'#ffffff35');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})}
function glow(p,x,y,z,size,color,opacity=1,add=true){let a=new T.Sprite(new T.SpriteMaterial({map:maps.halo,color,transparent:true,opacity,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));a.position.set(x,y,z);a.scale.setScalar(size);p.add(a);return a}
function body(x,z,r,tall=false){walls.push({x,z,r,tall})}
function ground(x,z){return group(scene,x,height(x,z),z)}
const camp={x:-36,z:44},crash={x:-.65,z:90.7},cave={x:-54,z:-7},mast={x:50,z:-24},portal={x:0,z:-96},start={x:0,z:101};
const mirrors=[{x:-10,z:-70},{x:11,z:-70}],source={x:-10,z:-58},receiver={x:11,z:-91};
const archive=[{x:24,z:72},{x:-76,z:26},{x:15,z:-40}];
const path=[start,crash,{x:-20,z:66},camp,{x:-54,z:14},cave,{x:-54,z:-24},{x:-13,z:-35},mast,{x:27,z:-56},mirrors[0],mirrors[1],receiver,portal];
function trail(x,z){
 let v=clamp(((x+54)*(-18)+(z+24)*(-28))/(18*18+28*28));
 let d=(x+54+18*v)**2+(z+24+28*v)**2;for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,k=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz));d=min(d,(x-a.x-dx*k)**2+(z-a.z-dz*k)**2)}return sqrt(d)}
function near(x,z,r){return [batterySite,...archive,...path].some(o=>hypot(x-o.x,z-o.z)<r)}
function showError(e){console.error(e);$('loading').hidden=true;$('fatal').hidden=false;$('fatal').textContent="The basin could not load. Use current Chrome or Edge with hardware acceleration enabled. "+e.message}
function circleBlock(a){a.x=clamp(a.x,-112,112);a.z=clamp(a.z,-112,112);for(let b of walls){let x=a.x-b.x,z=a.z-b.z,r=b.r+.38,d=x*x+z*z;if(d<r*r){if(d<.00001){a.x+=r;continue}let n=r/sqrt(d)-1;a.x+=x*n;a.z+=z*n}}}
function isCave(p){return abs(p.x+54)<6&&p.z<11&&p.z>-22}
// Batch rigid details together without joining animated joints.
function mergeParts(parent){
 for(let g of parent.children.slice())if(g.isGroup)mergeParts(g);
 let byMat=new Map();
 for(let a of parent.children)if(a.isMesh&&!a.children.length&&!a.material.vertexColors&&!a.material.transparent){
 if(!byMat.has(a.material))byMat.set(a.material,[]);byMat.get(a.material).push(a)}
 for(let [m,set] of byMat){
 if(set.length<2)continue;let vertices=[],normals=[],uvs=[],idx=[];
 for(let item of set){
 item.updateMatrix();let g=item.geometry.clone().applyMatrix4(item.matrix),v=g.attributes.position,offset=vertices.length/3;
 for(let i=0;i<v.count;i++){let a=g.attributes.normal,u=g.attributes.uv;vertices.push(v.getX(i),v.getY(i),v.getZ(i));normals.push(a.getX(i),a.getY(i),a.getZ(i));uvs.push(u?.getX(i)||0,u?.getY(i)||0)}
 if(g.index){for(let index of g.index.array)idx.push(index+offset)}else for(let i=0;i<v.count;i++)idx.push(offset+i);
 item.removeFromParent();g.dispose()
 }
 let newGeo=geo(vertices,idx,uvs);newGeo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));mesh(newGeo,m,parent)
 }
}
