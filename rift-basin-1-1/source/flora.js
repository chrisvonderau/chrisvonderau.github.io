const groves=[];let lastForest='';
function updateGroves(){
 let key=opts.quality+';'+players.map(p=>round(p.x/4)+','+round(p.z/4)).join(';');if(lastForest===key)return;lastForest=key;
 for(let {o,radius,arr,mat,tint} of groves){
 let rr=(radius*[.76,1,1.26][opts.quality])**2,idx=0;
 for(let j=0;j<arr.length;j++){
 let a=arr[j];if(!players.some(p=>(p.x-a[0])**2+(p.z-a[2])**2<rr))continue;
 o.instanceMatrix.array.set(mat.subarray(j*16,j*16+16),idx*16);if(tint)o.instanceColor.array.set(tint.subarray(j*3,j*3+3),idx*3);idx++
 }
 o.count=idx;o.instanceMatrix.needsUpdate=true;if(tint)o.instanceColor.needsUpdate=true;
 }
}
function crown(n=14){
 const xyz=[],indices=[],color=[],uv=[],r=rng(371);
 for(let i=0;i<n;i++){
 let a=i*2.4,h=i/n,len=1-h*.61;
 for(let j=0;j<=6;j++){let t=j/6,d=t*len,y=t*(h*1.24-.28)+t*(1-t)*1.62;
 for(let k=0;k<3;k++){let w=(k-1)*.28*len,p=xyz.length/3;
 xyz.push(d*cos(a)+w*sin(a),y-abs(w)*.48,d*sin(a)-w*cos(a));
 let v=.6+.48*t;color.push(v,v,v);uv.push(.505+k*.24,.513+t*.472);
 if(j&&k)indices.push(p,p-3,p-1,p-3,p-4,p-1)}}}
 return geo(xyz,indices,uv,color)
}
const wind={value:0};
function forest(){
 let canopy=new T.MeshLambertMaterial({map:maps.foliage,side:T.DoubleSide,alphaTest:.42,vertexColors:true,emissive:0x0d1508});
 canopy.onBeforeCompile=s=>{s.uniforms.wind=wind;s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed.x+=.039*(uv.y-.5)*sin(wind*1.8+instanceMatrix[3].z*.8+instanceMatrix[3].x*.4+position.y*2.);`)};
 plants=[canopy];
 const bark=material(0xaa977b,'bark',{bumpMap:maps.bark,bumpScale:.5}),canopies=[],logs=[],palms=[],small=[],sedges=[],buds=[],vines=[],branches=[];
 const tint=()=>C(pick([0xbcd98f,0xacc587,0xbed1a1,0xe4e298,0xcfe2ab,0x9dcba4,0xe4e5c2]));
 function trunk(a,b,r){let d=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(d,.5),rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up,d.clone().normalize()),'YXZ');logs.push([...mid.toArray(),r,d.length(),r,rot.y,rot.x,rot.z,C(0xffffff)])}
 function tree(x,z,h,big=false){
 let y=height(x,z),r=h*(big?.031:.026),dx=rand(-1.8,1.8),dz=rand(-1.8,1.8);
 trunk([x,y-.68,z],[x+dx,y+h,z+dz],r);body(x,z,r*.78,true);
 for(let j=0;j<(big?6:3);j++){let a=j*2.4;trunk([x+cos(a)*r*3.7,y-.45,z+sin(a)*r*3.7],[x+dx*.17,y+min(h*.22,2.8),z+dz*.17],r*.59)}
 for(let j=0;j<(big?4:1);j++){let a=j*2.4,q=h*rand(.16,.29),tx=x+dx+cos(a)*q,tz=z+dz+sin(a)*q,ty=y+h*rand(.8,1.14);
 if(big){trunk([x+dx*.68,y+h*.68,z+dz*.68],[tx,ty,tz],r*.44);
 canopies.push([tx,ty,tz,q*1.14,q*1.61,q*1.14,a,0,0,tint()]);
 branches.push([tx,ty-q*.49,tz,q*.94,q*.97,q*.94,a,0,0,tint()]);
 if(random()<.55)for(let k=0;k<4;k++){let l=rand(2,h*.74);vines.push([tx+rand(-1,1),ty-l/2,tz+rand(-1,1),.032,l,.034,a,0,rand(-.08,.08)])}
 }else palms.push([x+dx,y+h,z+dz,q*2.67,q*1.56,q*2.67,a,0,0,tint()])
 }}
 for(let i=0;i<655;i++){let x=rand(-118,118),z=rand(-118,118),big=random()<.61;
 if(waterway(x,z)<2||trail(x,z)<(big?7:5)||near(x,z,8)||abs(x)<28&&z<-51||abs(x+54)<10&&abs(z)<28||z>15&&abs(x-6)<21||abs(x+80)<14&&z>41&&z<76)continue;
 tree(x,z,big?rand(11,27):rand(4,10),big)}
 for(let [x,z,h,b] of [[-8,96,14,1],[9,95,13,0],[-13,86,19,1],[18,82,21,1],[-19,54,22,1],[-42,40,16,0],[6,103,24,1]])tree(x,z,h,b);
 for(let i=0;i<6400;i++){let x=rand(-113,113),z=rand(-113,113),y=height(x,z),d=trail(x,z);if(y<.1||d<1.9||abs(x+54)<5&&abs(z)<20||abs(x)<21&&z<-57||near(x,z,3.9))continue;
 let scale=rand(.42,1.78)*(d<4?.56:1),a=rand(0,TAU);small.push([x,y-.12,z,scale*.79,scale,scale*.79,a,0,0,tint()]);
 if(random()<.095)for(let j=0;j<4;j++)buds.push([x+rand(-.5,.5),y+rand(.32,.81),z+rand(-.5,.5),.068,rand(.088,.22),.057,a,rand(-1,1),0,C(pick([0xf27e36,0xf6a034,0xe14422]))])}
 for(let i=0;i<17000;i++){let x=rand(-109,109),z=rand(-109,108),y=height(x,z);if(trail(x,z)<1.25||y<-.1||abs(x)<21&&z<-58||isCave({x,z}))continue;let l=rand(.27,.78);sedges.push([x,y-.063,z,l*.65,l,l*.65,rand(0,TAU),0,0,tint()])}
 let sg=new T.CylinderGeometry(.61,1,1,7);
 instances(sg,bark,logs,true,scene,127);instances(sg,material(0x46542a),vines,false,scene,51);
 instances(bough(0,true),canopy,canopies,true,scene,111);instances(bough(1,true),canopy,branches,false,scene,63);
 instances(bough(2,false),canopy,small,false,scene,51);instances(bough(3,false),canopy,sedges,false,scene,29);
 instances(crown(),canopy,palms,true,scene,75);instances(new T.IcosahedronGeometry(1,0),material(0xffffff),buds,false,scene,34)
}
async function buildWorld(){
 if(worldBuilt)return;
 R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.domElement.id='world';$('app').prepend(R.domElement);
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
 R.autoClear=false;maps.halo=mistMap();let loader=new T.TextureLoader();
 await Promise.all(['ground_forest','ground_mud','ground_moss','rock','bark','foliage'].map(async name=>{let t=maps[name]=await loader.loadAsync(files[name]);if(name!=='foliage')t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4}));
 maps.bark.repeat.set(2,3);random=rng(27051);atmosphere();land();geology();falls();weather();forest();sites();newSites();wildlife();worldBuilt=true;resize();
}
// Intersecting textured boughs give depth at the forest edge and fill the gaps between the curved fronds.
function bough(index,big){
 let points=[],uv=[],ids=[],cols=[];
 const u0=(index%2)*.5+.006,v0=index<2?.526:.006,v1=index<2?.996:.489;
 for(let j=0;j<(big?4:3);j++){
 let a=j*2.4+index,off=j%2?.12:-.12,l=big?1.45:1.03,h=big?1.09:.97;
 for(let k=0;k<=2;k++)for(let i=0;i<=4;i++){
 let id=points.length/3,x=(i-2)*l*.5,y=(k*.5-(big?.47:0))*h,z=off+.17*cos(i*1.57)+y*(j%2?.36:-.36);
 points.push(cos(a)*x+sin(a)*z,y+sin(i*1.4+a)*.041,sin(a)*x-cos(a)*z);
 uv.push(u0+i*.122,mix(v0,v1,k*.5));
 let v=.61+k*.38;cols.push(v,v,v);if(i&&k)ids.push(id-6,id-5,id,id,id-1,id-6)
 }}
 return geo(points,ids,uv,cols)
}
function shadeForest(){
 for(let m of plants)m.color.set([0xf3ffcc,0xf5f3bc,0xffbc79,0xcedeeb][game.season]);
}
