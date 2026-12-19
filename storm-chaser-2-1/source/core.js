const $=id=>document.getElementById(id),T=THREE,V=T.Vector3,PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos,atan=Math.atan2,abs=Math.abs,sq=Math.sqrt,
clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>clamp(t)**2*(3-2*clamp(t)),ang=a=>atan(sin(a),cos(a)),
dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),heading=(a,b)=>atan(b.x-a.x,a.z-b.z),pick=(list,r)=>list[Math.floor(r()*list.length)],
ms=t=>Math.floor(t/60)+':'+('0'+Math.floor(t%60)).slice(-2),pad=n=>String(n).padStart(2,'0'),
metres=d=>d>999?(d/1000).toFixed(1)+' km':Math.round(d)+' m',
rng=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296),
amber='#ffb73f',mint='#7af2da',ice='#edf7f8',red='#ff735c',ink='#08151c';
const districts=['Wrightsville Beach','Wilmington','Carolina Beach','Pender County'],
kinds=['EF1','EF2','EF3','EF4','EF5','CAT 1','CAT 2','CAT 3'],
wind=[99,123,158,182,213,87,104,126],lightNames=['Overcast','Golden hour','Night'],
missions=[
// place, storm, hour, task, route flavour
 ['Banks Channel',0,1,0,'Follow the sound north. Drop a probe in the marked zone and bring the truck home.'],
 ['River District',1,0,1,'Track a fast rope funnel between the warehouses. Watch the cross streets for loose metal.'],
 ['King Tide',2,5,0,'A hurricane is pushing water over the beach road. Stay on the crown of the pavement.'],
 ['Pine Barrens',3,2,1,'A long-track supercell is cutting through timber country. Watch for falling poles.'],
 ['Black Current',0,6,2,'Catch the outer bands after dark. High water takes away traction on the causeway.'],
 ['Power Cut',1,2,2,'Transformers are going up along the river. Follow the reflectors past the dark blocks.'],
 ['South End',2,3,0,'A violent funnel is crossing the dunes. The inland lane offers a way around the core.'],
 ['Cotton Fields',3,1,0,'A fast-moving cell over open country. Look for a second touchdown beyond the first.'],
 ['Surge on the Sound',0,7,1,'Rising water is swallowing the shoulder. Cut inland at the next intersection.'],
 ['Port in Peril',1,3,1,'Keep ahead of the debris front on the waterfront. A long lens shot is worth the risk.'],
 ['Midnight Warning',2,6,2,'Rain bands are rolling inland after dark. Use the radar to find a break in the wind.'],
 ['The Last Mile',3,4,0,'A wedge and its satellite are bearing down on the county line. Bring the research home.']
].map(([name,area,kind,light,brief],id)=>({name,area,kind,light,brief,id}));
function contract(m=mission){
 let i=m.id;
 return {need:free?1:Math.max([1,1,1,2,1,2,2,2,2,2,2,3][i],profile.level+1),photo:!free&&[1,5,7,9,11].includes(i),west:!free&&[2,4,6,8,10].includes(i)}
}
let freeRig=0;
const rigs=[
 {name:'Scout 4×4',cost:0,paint:0xcf581a,top:44,acc:8.6,grip:1,hp:100,desc:'A fast, light pickup with a Doppler pod and three drop probes.'},
 {name:'Mobile Lab',cost:1750,paint:0xd1dedc,top:41,acc:8,grip:1.08,hp:128,desc:'Longer probe reach, higher photo payout and better flood traction.'},
 {name:'Interceptor',cost:3950,paint:0x485862,top:39,acc:7.6,grip:1.2,hp:180,desc:'Heavy armor, wider tires and low skirts resist debris and wind.'}
];
const oldStorageKey='vg.stormchaser.2.cape-fear',storageKey='vg.stormchaser.2.1.cape-fear';
let profile={cash:0,cleared:0,owned:[true,false,false],rig:0,up:[0,0,0],stars:[],scores:[],level:0,vol:2,voice:true,rumble:true,quality:1,assist:true,flash:1};
let canSave=true;
try{
 let data=JSON.parse(localStorage.getItem(storageKey)||localStorage.getItem(oldStorageKey)||'{}');
 for(let key of Object.keys(profile)){
  let v=data?.[key];
  if(Array.isArray(profile[key])){
   if(Array.isArray(v)&&v.length>=profile[key].length)profile[key]=v.slice(0,12);
  }else if(typeof v===typeof profile[key])profile[key]=v
 }
 for(let [k,max] of Object.entries({rig:2,level:2,quality:2,vol:3,flash:1,cleared:12}))profile[k]=clamp(Math.floor(profile[k]),0,max);
 profile.up=profile.up.slice(0,3).map(n=>clamp(n|0,0,3));profile.stars=profile.stars.map(n=>clamp(n|0,0,3));profile.scores=profile.scores.map(n=>Math.max(0,n|0));
 profile.owned[0]=true;if(!profile.owned[profile.rig])profile.rig=0;
}catch(e){canSave=false}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(profile))}catch(e){canSave=false}}
let mode='title',cur=0,mission=missions[0],free=false,crew=false,selectedRig=0,choices=[],focus=0,prevPage='title',optionsFrom='title',game=null,car=null,skyData=null,frameTime=0,scrW,scrH,radio=null,toastTimer,clock=0,usingPad=false,devices=[],padCount=-1,pulsed=0,graphics=true;
const lobby=$('lobby'),hud=$('overlay'),ctx=hud.getContext('2d'),world=$('world');
function toast(s){$('hint').textContent=s;$('hint').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('hint').hidden=true,3000)}
const images={};let art=Promise.all(Object.entries({pine:'@pine.png',pave:'@asphalt_02.jpg',earth:'@ground_mud.jpg',clouds:'@sky.png'}).map(([key,url])=>new Promise((ok,no)=>{let im=new Image();im.onload=()=>{images[key]=im;ok()};im.onerror=no;im.src=url})));
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(el,repeat=false){let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
let renderer,scene,camera,hemi,sun,sky,cloud,worldGroup,rig,uniforms,things=[],trees=[],loose=[],bolts=[],glows=[],roads=[],buildings=[],beams=[],dropRings=[],waters=[],clouds=[],tornadoes=[],debris=[],spray=[],surface,assets=new Set(),roadSigns={};
function initGL(){
 if(renderer)return;
 renderer=new T.WebGLRenderer({canvas:world,antialias:true,alpha:false,powerPreference:'high-performance'});
 camera=new T.PerspectiveCamera(62,1,.08,4200);resize()
}
function resize(){
 scrW=innerWidth;scrH=innerHeight;let dpr=Math.min(devicePixelRatio||1,1.65);
 hud.width=Math.round(scrW*dpr);hud.height=Math.round(scrH*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 if(renderer){let res=[900,1512,2240][profile.quality];let scale=Math.min(devicePixelRatio||1,res/Math.max(scrW,scrH*1.42));renderer.setSize(scrW*scale,scrH*scale,false);camera.aspect=scrW/scrH;camera.updateProjectionMatrix()}
}
addEventListener('resize',resize);resize();
let mirror=null,mirrorCam=null,conceal=[];
function clearScene(){
 if(mirror){mirror.dispose();mirror=null}conceal=[];
 if(!scene)return;
 scene.traverse(o=>{if(o.geometry)assets.add(o.geometry);if(o.material){assets.add(o.material);if(o.material.map)assets.add(o.material.map)}if(o.isInstancedMesh)o.dispose()});
 assets.forEach(a=>a.dispose());assets.clear();scene=null;rig=null;roadSigns={};things=[];trees=[];loose=[];bolts=[];glows=[];roads=[];buildings=[];beams=[];dropRings=[];waters=[];clouds=[];tornadoes=[];debris=[];spray=[];surface=null
}
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
const basic=(color,extra)=>new T.MeshBasicMaterial({color,...extra}),paint=(color,extra)=>new T.MeshPhongMaterial({color,specular:0x232b2f,shininess:18,...extra}),mat=m=>m.isMaterial?m:paint(m);
let unit,util,prism;
function box(p,x,y,z,w,h,d,m,rx=0,ry=0,rz=0){let o=mesh(p,unit,mat(m),x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);return o}
function cyl(p,x,y,z,r,h,m,n=12,top=r){return mesh(p,new T.CylinderGeometry(top,r,h,n),mat(m),x,y,z)}
function ball(p,x,y,z,w,h,d,m){let o=mesh(p,util,mat(m),x,y,z);o.scale.set(w,h,d);return o}
function beam(p,a,b,r,m){let v=new V(...a),u=new V(...b),d=u.clone().sub(v),o=box(p,...v.lerp(u,.5).toArray(),r,d.length(),r,m);o.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return o}
function labelTexture(t,color='#fff',bg='#132127',w=512,h=96,size=67){
 let c=canvas(w,h),g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=size+'px Face,sans-serif';g.fillText(t,w/2,h*.5,w-20);return tex(c)
}
function sticker(p,x,y,z,w,h,map,ry=0){let m=basic(0xffffff,{map,transparent:true,side:T.DoubleSide});let o=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=ry;return o}
function initScene(){
 clearScene();initGL();scene=new T.Scene();unit=new T.BoxGeometry();util=new T.SphereGeometry(1,16,10);prism=new T.IcosahedronGeometry(1,0);
 let l=mission.light;scene.background=new T.Color([0xa2b9af,0xe8b693,0x344659][l]);scene.fog=new T.FogExp2([0x829e98,0xbea68c,0x293d4b][l],.0017);
 hemi=new T.HemisphereLight([0xe0ffff,0xfff3d6,0x9fbde3][l],0x8a8173,1.65);sun=new T.DirectionalLight([0xe6f9ec,0xffdeae,0x92c7ff][l],1.8);sun.position.set(100,120,-160);scene.add(hemi,sun);
 mirrorCam=new T.PerspectiveCamera();
 let w=profile.quality===2?860:534;mirror=new T.WebGLRenderTarget(w,Math.round(w/camera.aspect));
 uniforms={wetMirror:{value:mirror.texture},reflectMix:{value:profile.quality>0?1:0},time:{value:0},flash:{value:0},dusk:{value:l===1?1:0},night:{value:l===2?1:0},cellPos:{value:new V()},eye:{value:new V()},wind:{value:0},truck:{value:new V()},ahead:{value:new V()},water:{value:0},vortex:{value:new V()},storm:{value:mission.kind>=5?1:0}};
}
