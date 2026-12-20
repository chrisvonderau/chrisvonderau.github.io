// Local riding coordinates use positive distance downhill and world -Z.
function route(s){
 let i=hill.i,scale=[1,1.18,.95,.96][i];
 return scale*(16*sin(s*.012+i*.7)+7*sin(s*.023+2.1)+13*sin(s*.0053+1))*smooth(s/130)
}
function tangent(s){return (route(s+1)-route(s-1))*.5}
function lane(s){return hill.width*(1+.165*sin(.018*s)+.075*sin(.031*s+hill.i))}
function valley(s){return -s*hill.slope+1.45*sin(s*.053)+3.1*sin(s*.022+hill.i)+.23*sin(s*.151)}
function launchAt(s,x){
 let r=env.jumps.get(Math.round((s-112)/env.spacing));if(!r)return null;
 return abs(r.s-s)<=14&&abs(x-r.x)<5.3?r:null
}
function kicker(s,x){
 let r=launchAt(s,x);if(!r)return 0;
 let d=s-r.s,u=clamp((d+12)/12);
 return r.height*(d<=0?u*u:1-smooth(d/5))*smooth((5.3-abs(x-r.x))/2.15)
}
function ground(x,s){
 let u=x-route(s),side=abs(u),k=lane(s),edge=max(0,side-k*.68),rough=smooth(edge*.09);
 return valley(s)+.012*u*sin(s*.064)+.073*cos(u*.49+s*.09)+.043*sin(u*.87+s*.4)+kicker(s,x)+
 min([.37,.49,.75,.29][hill.i],edge*.012)*edge*(.79+.265*sin(s*.016+u*.013)+.089*cos(x*.11))+rough*(.46*sin(x*.32+s*.093)+1.1*sin(x*.18+s*.055)+.45*cos(x*.11-s*.21))
}
function incline(x,s){return (ground(x,s+.27)-ground(x,s-.27))/.54}
function normals(x,s){return v((ground(x-.24,s)-ground(x+.24,s))/.48,1,incline(x,s)).normalize()}
function seeds(){
 env={batches:[],spacing:[220,247,263,134][hill.i],jumps:new Map(),gates:[],debris:[],lift:[],flag:[],firstGate:0};
 for(let i=0,s=112;s<hill.len-65;s+=env.spacing,i++)env.jumps.set(i,{s,x:route(s)+[0,4.5,-5.5,1][i%4],height:hill.i===3?3.25:2.15+.34*(i%3)});
 // Keep the approach and first landing clear. Timed events ask for a tighter line.
 let steps=[[86,76,92,88],[78,68,86,72],[96,83,79,93],[78,68,66,74]][hill.i],timed=cfg.event===1||cfg.event===3;
 let offset=[.12,-.51,.38,.55,-.2,.46,-.47,-.28,.48,-.49,.17,-.44];
 for(let i=0,s=62;s<hill.len-44;i++,s+=steps[i%4]){
  if(cfg.event===2)break;
  let jump=env.jumps.get(round((s-112)/env.spacing));
  if(jump&&s>jump.s-19&&s<jump.s+29)continue;
  let n=env.gates.length,w=lane(s),wide=min(w*.45,n===0?5.3:timed?3.7:4.6);
  let lateral=offset[n%offset.length]*(timed?1:.91)*min(16,w);
  env.gates.push({x:route(s)+clamp(lateral,-w*.91+wide,w*.91-wide),s,wide,hit:0})
 }
}
function snowpack(){
 let tex=hill.i===1||hill.i===3?'snow_04':'snow_02';
 const snow=temp(new T.MeshPhongMaterial({color:0xffffff,map:imageMap(tex),normalMap:imageMap(tex+'_n',true),normalScale:new T.Vector2(.23,.23),vertexColors:true,shininess:36,specular:0x212630,side:T.DoubleSide}));
 if(tex==='snow_04'){snow.normalScale.set(.078,.064)}
 snow.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', tex==='snow_04'?'vec3 detail=texture2D(map,vMapUv).rgb;diffuseColor.rgb*=vec3(.82,.85,.875)+detail*.29;':'vec3 detail=texture2D(map,vMapUv).rgb;diffuseColor.rgb*=vec3(.57,.61,.65)+detail*.56;')};
 let distances=[-113,-86,-65,-54,-48,-42,-38,-34,-30,-27,-24,-22,-20,-18];
 for(let i=-17;i<=17;i+=.85)distances.push(i);
 distances.push(18,20,22,24,27,30,34,38,42,48,54,65,86,113);
 let N=distances.length;env.distances=distances;
 for(let start=-96;start<hill.len+180;start+=128){
  let xyz=[],uv=[],c=[],idx=[];
  for(let j=0;j<=128;j++){
   let s=start+j,mid=route(s),width=lane(s);
   for(let k=0;k<N;k++){
    let u=distances[k],x=u+mid,y=ground(x,s),edge=smooth((abs(u)/width-.6)*1.6),m=.94+.024*sin(x*1.62+s*.03)+.019*cos(s*.025+x*.7);
    let stripe=(abs(abs(u)-width*.83)<.44&&cfg.event===1)?.22:0;
    let r=launchAt(s,x);if(r&&abs(r.s-s)<1.1)m*=.87;
    xyz.push(x,y,-s);uv.push(tex==='snow_04'?u*.92+s*.006:x*.139,s*.174);
    c.push((.91-.16*edge-stripe)*m,(.965-.105*edge-stripe*.53)*m,(1.04-.04*edge)*m);
    if(j&&k){let a=j*N+k;idx.push(a-N-1,a-N,a,a-N-1,a,a-1)}
   }
  }
  let o=mesh(scene,temp(shaped(xyz,idx,uv,c)),snow,0,0,0);o.castShadow=false;o.userData.span=start;env.batches.push(o)
 }
}
function mountainData(){
 let str=atob(A[hill.key].split(',')[1]),arr=new Uint8Array(str.length);for(let i=0;i<arr.length;i++)arr[i]=str.charCodeAt(i);
 let heights=new Int16Array(arr.buffer),a=hill.rot,c=cos(a),d=sin(a);
 function sample(x,y){
  let u=clamp(192+x*c+y*d,0,382),v=clamp(192+y*c-x*d,0,382),i=floor(v)*384+floor(u);
  return lerp(lerp(heights[i],heights[i+1],u%1),lerp(heights[i+384],heights[i+385],u%1),v%1)
 }
 let lo=1e4,hi=0;for(let n of heights){lo=min(lo,n);hi=max(hi,n)}
 let xyz=[],uv=[],idx=[],colors=[],N=311;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  let x=(i-155)*36,s=(j-155)*36+hill.len/2;
  let outside=max(abs(x),-s-170,s-hill.len-170),distance=hypot(x,s-hill.len*.5);
  let z=sample((i-155)*.86,(j-155)*.86),m=(z-lo)/(hi-lo),rough=(sin(i*.49-j*.26)+sin(i*1.21+j*.972)*.35+sin(j*.71+i*.23)*.67+(random()-.5)*.49);
  let peak=(m-.44)*[1270,1340,2010,1120][hill.i]+rough*(21+20*m)+distance*.049;
  let y=lerp(-clamp(s,0,hill.len)*hill.slope-105+min(305,max(0,outside-80)*.64),peak,smooth((outside-112)/1450));
  if(outside<80)y-=140;
  if(outside>100)y+=max(0,1-abs(outside-395)/285)*rough*19;
  xyz.push(x,y,-s);uv.push(x*.009+(y*.001),s*.009+y*.003);
  if(i&&j){let k=j*N+i;idx.push(k-N-1,k-N,k,k-N-1,k,k-1)}
 }
 let g=temp(shaped(xyz,idx,uv)),n=g.attributes.normal;
 for(let i=0;i<n.count;i++){
  let x=xyz[i*3],y=xyz[i*3+1],s=-xyz[i*3+2],steep=n.getY(i);
  let light=clamp(.5-.43*n.getX(i)+.33*n.getZ(i)),ice=smooth((steep-.787+sin(s*.038+x*.034)*.045+(random()-.5)*.097)*5.3);
  let k=.54+.46*light;
  colors.push((.086+.9*ice)*k,(.117+.95*ice)*k,(.17+1.04*ice)*k)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 let rock=temp(new T.MeshLambertMaterial({map:imageMap('rock_face_03'),vertexColors:true,side:T.DoubleSide}));
 rock.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','vec3 grit = texture2D(map,vMapUv).rgb; diffuseColor.rgb *= vec3(.42) + grit * 2.09;')};
 // Share the full-resolution vertex field and its normals. Cull terrain outside the view.
 const chunk=62,pt=v();
 for(let row=0;row<N-1;row+=chunk)for(let col=0;col<N-1;col+=chunk){
  let ranges=[],tile=temp(new T.BufferGeometry()),bounds=new T.Box3();
  for(let k in g.attributes)tile.setAttribute(k,g.attributes[k]);
  for(let j=row;j<=row+chunk;j++)for(let i=col;i<=col+chunk;i++){
   let k=j*N+i;
   bounds.expandByPoint(pt.fromBufferAttribute(g.attributes.position,k));
   if(i>col&&j>row)ranges.push(k-N-1,k-N,k,k-N-1,k,k-1)
  }
  tile.setIndex(ranges);tile.boundingBox=bounds;tile.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
  let m=mesh(scene,tile,rock,0,0,0);m.castShadow=m.receiveShadow=false
 }
}
function setupMountain(i){
 release();hill=mountains[i];random=rng(1947+i*221);scene=new T.Scene();
 camera=new T.PerspectiveCamera(59,innerWidth/innerHeight,.107,12800);
 scene.background=new T.Color(hill.fog);scene.fog=new T.FogExp2(hill.fog,[.000295,.000695,.000232,.00034][i]);
 let skyMat=temp(new T.MeshBasicMaterial({map:imageMap(hill.sky),side:T.BackSide,fog:false}));
 let dome=geo('dome'+i,()=>{let g=new T.SphereGeometry(1,64,48),uv=g.attributes.uv;
 for(let j=0;j<uv.count;j++){let t=uv.getY(j);uv.setY(j,i===2?.761+(.437*(t-.5)):i===1?.544+.84*(t-.5):t)}
 return g});
 sky=mesh(scene,dome,skyMat,0,0,0,10020,10020,10020);sky.castShadow=sky.receiveShadow=false;sky.rotation.y=[1.91,.94,1.66,1.49][i];sky.rotation.x=[-.06,0,0,.055][i];
 let ambient=new T.HemisphereLight([0xb8d7ff,0xb8d2ef,0xc1dafe,0xabc7fe][i],0xd6d9eb,[1.58,2.14,1.57,1.56][i]);scene.add(ambient);
 sun=new T.DirectionalLight(hill.sun,[2.46,1.14,2.76,2.29][i]);scene.add(sun,sun.target);
 sun.castShadow=cfg.quality>0;sun.shadow.mapSize.setScalar(cfg.quality===2?2048:1024);
 Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:.6,far:140});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00023;sun.shadow.normalBias=.022;sun.shadow.radius=2;
 seeds();mountainData();snowpack();makeCourse();makeEffects();rider=makeRider(false);phantom=makeRider(true);phantom.root.visible=false;
 resetRide();resize()
}
