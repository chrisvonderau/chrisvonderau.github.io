const $=s=>document.getElementById(s),T=THREE,PI=Math.PI,TAU=PI*2,{sin,cos,atan,atan2,sqrt,max,min,abs,hypot,floor,round,pow}=Math,
clamp=(a,l=0,h=1)=>min(h,max(l,a)),lerp=(a,b,f)=>a+(b-a)*f,follow=(a,b,f,dt)=>lerp(a,b,1-Math.exp(-f*dt)),smooth=a=>(a=clamp(a),a*a*(3-2*a)),
rng=s=>()=>((s=Math.imul(1664525,s)+1013904223|0)>>>0)/4294967296,
v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),put=(o,x=0,y=0,z=0)=>(o.position.set(x,y,z),o),pad=n=>String(n).padStart(2,'0'),fmt=t=>{let ticks=round(t*100);return floor(ticks/6000)+':'+pad(floor(ticks/100)%60)+'.'+pad(ticks%100)},
hud=$('hud'),ctx=hud.getContext('2d'),menu=$('menu'),controls=$('controls'),storage='vonderau.fall-line.world.1.1';
const mountains=[
 ['Alta','Wasatch Range','UTAH   /   USA','Ghost Powder','Alta imagined • open bowls and dry powder','alta',40.58,3110,1950,.282,16,.62,'kloofendal_48d_partly_cloudy_puresky',0xfff0d5,0xd7e9fc,2.9,'utah'],
 ['Whistler','Coast Mountains','BC   /   CANADA','Cedar Run','Snowfall • tight turns through evergreens','whistler',50.06,2180,2320,.302,12,1,'snow_field_2_puresky',0xeeefff,0xb8cde1,3.6,'canada'],
 ['Chamonix','Mont Blanc massif','ALPS   /   FRANCE','Glacier Express','High alpine • fast ice and rocky chutes','chamonix',45.95,2950,2620,.373,13,.11,'lago_disola',0xfff6ed,0xbfdbf1,4.11,'france'],
 ['Cardrona','Southern Alps','OTAGO   /   NEW ZEALAND','Southern Air','Golden hour • big kickers and open ridges','cardrona',-44.88,1845,1740,.246,18,.045,'stierberg_sunrise',0xffd7a4,0xf6ddce,2.22,'nz']
].map(([name,range,region,line,blurb,key,lat,alt,len,slope,width,woods,sky,sun,fog,rot,voice],i)=>({name,range,region,line,blurb,key,lat,alt,len,slope,width,woods,sky,sun,fog,rot,voice,i}));
let cfg={hill:0,event:0,cam:0,quality:matchMedia('(pointer:coarse)').matches?0:1,volume:2,voice:1,metric:0,assist:1,jacket:0,rumble:1,stance:0,lineGuide:1,best:{},ghost:1,tour:0,record:0};
try{
 const saved=localStorage.getItem(storage);
 if(saved)Object.assign(cfg,JSON.parse(saved));
 else{
  let legacy=JSON.parse(localStorage.getItem('vonderau.fall-line.world.1')||'{}');
  for(let key of ['hill','cam','volume','voice','quality','metric','assist','jacket','rumble','stance','ghost'])if(Number.isInteger(legacy[key]))cfg[key]=legacy[key]
 }
}catch{}
cfg.tour=0;
let mode='home',hill,scene,camera,renderer,sun,sky,rider,phantom,ghostData=[],race,env,clock=0,notice=0,random=rng(97),booting=true,gamepad=null,usePad=false,touch=matchMedia('(pointer:coarse)').matches,goTour=false,tourPts=0,timeLast=0;
const events=['Free ride','Gate rush','Trick attack','World tour'],cameras=['Follow','Close','Helmet'],jackets=['Ember','Glacier','Lime','Lavender'],shells=[0xf74919,0x019bb9,0xc3eb25,0x9360ea],units=n=>cfg.metric?Math.round(n)+' m':Math.round(n*3.28084).toLocaleString('en-US')+' ft',speedUnit=()=>cfg.metric?'KM/H':'MPH',speedVal=s=>round(s*(cfg.metric?3.6:2.23694));
function storeProfile(){try{localStorage.setItem(storage,JSON.stringify(cfg))}catch{toast('Storage unavailable • session only')}}
function toast(s,t=3){$('toast').textContent=s;notice=clock+t}
const loaders=[],texlib={},mats=new Map(),geos=new Map(),loadTex=new T.TextureLoader();
function imageMap(name,linear=false){
 if(texlib[name])return texlib[name];let t;
 loaders.push(new Promise(r=>{t=loadTex.load(A[name],r,undefined,()=>{console.warn('Texture error',name);r()})}));
 t.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return texlib[name]=t
}
function mat(color,tex='',shine=7){
 if(color?.isMaterial)return color;
 let k=[color,tex,shine].join(',');
 if(!mats.has(k)){let q={color,shininess:shine+10,specular:new T.Color(0x333333).multiplyScalar(shine/23)};
 if(tex)q.map=imageMap(tex);
 mats.set(k,new T.MeshPhongMaterial(q))}
 return mats.get(k)
}
function basic(c){let k='flat'+c;if(!mats.has(k))mats.set(k,new T.MeshBasicMaterial({color:c}));return mats.get(k)}
function geo(k,f){if(!geos.has(k))geos.set(k,f());return geos.get(k)}
const cube=geo('b',()=>new T.BoxGeometry()),ball=geo('s',()=>new T.SphereGeometry(1,18,12)),tube=geo('t',()=>new T.CylinderGeometry(1,1,1,12)),plane=geo('p',()=>new T.PlaneGeometry());
function mesh(parent,g,m,x,y,z,w=1,h=1,d=1){let o=put(new T.Mesh(g,mat(m)),x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
const group=(p,...xyz)=>{let g=put(new T.Group(),...xyz);p.add(g);return g},box=(p,x,y,z,w,h,d,m)=>mesh(p,cube,m,x,y,z,w,h,d),oval=(p,x,y,z,w,h,d,m)=>mesh(p,ball,m,x,y,z,w,h,d),pole=(p,x,y,z,r,h,m)=>mesh(p,tube,m,x,y,z,r,h,r);
function connect(a,b,o){o.position.copy(a).lerp(b,.5);let diff=b.clone().sub(a);o.scale.y=diff.length();o.quaternion.setFromUnitVectors(v(0,1,0),diff.normalize());return o}
const beam=(p,a,b,r,m)=>connect(a,b,pole(p,0,0,0,r,1,m));
function canvTex(w,h,f){let q=document.createElement('canvas');q.width=w;q.height=h;f(q.getContext('2d'),w,h);let t=new T.CanvasTexture(q);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function shaped(points,indices,uv,colors){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));if(indices)g.setIndex(indices);
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g
}
function resize(){
 let w=innerWidth,h=innerHeight,d=min(2,devicePixelRatio||1),q=cfg.quality;
 hud.width=w*d;hud.height=h*d;ctx.setTransform(d,0,0,d,0,0);
 if(renderer){renderer.setPixelRatio(min(d,[.94,1.28,1.72][q],sqrt([760000,1810000,3120000][q]/(w*h))));renderer.setSize(w,h,false);renderer.shadowMap.enabled=q>0}
 if(camera){camera.aspect=w/h;camera.updateProjectionMatrix()}
}
addEventListener('resize',resize);
function release(){
 if(!scene)return;
 if(env?.mist)env.mist.dispose();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry?.userData.temp)o.geometry.dispose();if(o.material?.userData.temp)o.material.dispose();if(o.shadow)o.shadow.dispose()});scene.clear()
}
const temp=t=>{t.userData.temp=true;return t};
function batch(root,shadow=false){
 let piles=new Map();root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh)return;let k=o.geometry.id+':'+o.material.id;if(!piles.has(k))piles.set(k,[]);piles.get(k).push(o)});
 for(let a of piles.values()){let q=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);a.forEach((o,i)=>q.setMatrixAt(i,o.matrixWorld));q.castShadow=shadow;q.receiveShadow=true;scene.add(q);if(root.userData.span!=null){q.userData.span=root.userData.span;env.batches.push(q)}}
 root.clear()
}
// Transform and batch rigid parts in parent-local space. Animated children stay separate.
function rigid(parent){
 let fixed=parent.children.filter(o=>o.isMesh&&!o.material.map);
 if(fixed.length<2)return;
 let positions=[],normals=[],colors=[],indices=[],point=v(),matrix=new T.Matrix3();
 for(let part of fixed){
  part.updateMatrix();matrix.getNormalMatrix(part.matrix);
  let g=part.geometry,n=g.attributes.position.count,base=positions.length/3,col=part.material.color;
  for(let i=0;i<n;i++){
   point.fromBufferAttribute(g.attributes.position,i).applyMatrix4(part.matrix);positions.push(point.x,point.y,point.z);
   point.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(matrix);normals.push(point.x,point.y,point.z);
   colors.push(col.r,col.g,col.b)
  }
  if(g.index)for(let j of g.index.array)indices.push(base+j);
  else for(let j=0;j<n;j++)indices.push(base+j);
  parent.remove(part)
 }
 let g=temp(new T.BufferGeometry());g.setIndex(indices);
 for(let [k,a] of [['position',positions],['normal',normals],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
 if(!mats.has('rigid'))mats.set('rigid',new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:0x202936}));
 mesh(parent,g,mats.get('rigid'),0,0,0)
}
