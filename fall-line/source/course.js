const labels={};
function signMat(label,back,front='#ffffff'){
 let k=label+back+front;if(labels[k])return labels[k];
 let tex=canvTex(512,128,(p,w,h)=>{p.fillStyle=back;p.fillRect(0,0,w,h);p.fillStyle=front;p.font='italic 900 74px Arial';p.textAlign='center';p.fillText(label,w/2,91,465)});
 return labels[k]=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
}
function makeCourse(){
 let trees=pineMaterial(),rock=mat(0x797c85,'rock_face_03'),ice=mat(0xf4f9ff),steel=mat(0x344353),night=mat(0x0c2032),blue=basic(0x0583dc),red=basic(0xff4823),cyan=basic(0x00bfc7),trunk=mat(0x413b38);
 let boulder=geo('stone',()=>new T.IcosahedronGeometry(1,1)),line=new T.Group(),decor=new T.Group();
 function stone(g,x,y,s,w){y=meshHeight(x,s)-.23*w;let z=-s,rot=random()*PI;
  let a=mesh(g,boulder,rock,x,y,z,w*1.6,w*.93,w);a.rotation.set(-.18,rot,.04);
  mesh(g,boulder,ice,x,y+w*.49,z,w*1.42,w*.54,w*.98).rotation.copy(a.rotation)}
 for(let i=-24;i<hill.len+100;i+=150){
  let g=new T.Group();g.userData.span=i;
  for(let side of [-1,1])for(let j=0;j<122;j++){
   let s=i+random()*150,d=lane(s)+random()**1.54*57+.4;
   let x=route(s)+side*d,y=meshHeight(x,s);
   if(side===-1&&abs(d-26)<3||s<30&&s>-9&&d<16)continue;
   if(j<12+(1-hill.woods)*18){stone(g,x,y,s,(.56+random()*2.89)*(.72+min(1,(d-lane(s))*.056)));continue}
   if(random()<hill.woods*(.91+.33*cos(s*.067))){
    let h=(4.3+random()*10)*(.8+.33*random()),k=h*(.79+random()*.29);
    mesh(g,fir(j%3?1:0),trees,x,y-.27,-s,k,h,k).rotation.y=random()*PI;
    
   }
  }
  batch(g,true)
 }
 for(let s=27;s<hill.len-12;s+=22)for(let k of [-1,1]){
  let x=route(s)+k*lane(s)*.93,y=ground(x,s);pole(line,x,y+.67,-s,.042,1.56,night);pole(line,x,y+1.24,-s,.045,.41,red)
 }
 // Padded obstacles and isolated rocks on the outside line
 for(let s=172;s<hill.len-56;s+=123){
  if(launchAt(s,route(s)))continue;
  let x=route(s)+lane(s)*.81*(random()<.5?-1:1);
  stone(line,x,ground(x,s),s,1.28);env.debris.push({x,s})
 }
 for(let [index,r] of env.gates.entries()){
  for(let k of [-1,1]){
   let x=r.x+r.wide*k,y=ground(x,r.s),m=index%2?blue:red;
   pole(line,x,y+1.28,-r.s,.046,2.75,m);pole(line,x,y+.52,-r.s,.085,1.15,m);
   box(line,x+k*.53,y+2.1,-r.s,1.07,.83,.047,m);
   for(let d of [-1,1])box(line,x+k*.52,y+2.1+d*.108,-r.s+.036,.083,.342,.034,ice).rotation.z=-k*d*.72
  }
 }
 for(let r of env.jumps.values()){
  for(let k of [-1,1]){
   let x=r.x+k*4.34,y=ground(x,r.s);
   pole(line,x,y+1.65,-r.s,.052,3.41,cyan);
   box(line,x,y+2.82,-r.s,.81,1.3,.065,cyan);
   for(let d of [-1,1])box(line,x+.149*d,y+2.82,-r.s+.049,.093,.475,.037,ice).rotation.z=d*.76;
   let prev;
   for(let j=-11;j<=0;j++){let x=r.x+k*3.04,s=r.s+j,next=v(x,ground(x,s)+.022,-s);if(prev)beam(line,prev,next,.049,cyan);prev=next}
  }
 }
 let finish=hill.len,fx=route(finish),fy=ground(fx,finish);
 for(let k of [-1,1]){
  box(line,fx+k*16,fy+3,-finish,1.25,8,1.4,red);
  box(line,fx+k*16,fy+2,-finish,1.33,4,1.56,night);
  for(let j=0;j<7;j++){
   let s=finish-j*5,x=route(s)+k*15,y=ground(x,s);
   box(line,x,y+.78,-s,.18,1.26,5.36,j%2?red:night).rotation.x=-hill.slope
  }
 }
 box(line,fx,fy+6.74,-finish,33.2,2.02,1.42,night);mesh(line,plane,signMat('FINISH','#ff5027'),fx,fy+6.74,-finish+.73,8,2);
 for(let j=-5;j<=5;j++)box(line,fx+j*2.76,fy+5.68,-finish,1.36,.17,1.48,ice);
 for(let t of [-1,1]){
  let x=t*9,s=8,y=ground(x,s);
  pole(line,x,y+1.83,-s,.061,3.76,night);box(line,x,y+2.18,-s,.9,3.13,.093,red);
  mesh(line,plane,signMat('FALL LINE','#ff4925'),x,y+2.18,-s+.053,3.12,.85).rotation.z=t*PI/2;
 }
 for(let i=0;i<9;i++){
  let x=fx+(i-4)*10,s=finish+46+random()*26,y=ground(x,s),h=5+random()*3;
  box(line,x,y+1,-s,8,2*h-2,7,mat(0x603c27));
  for(let j of [-1,1])box(line,x+j*2.3,y+h+.78,-s,5.25,.47,8,ice).rotation.z=-j*.43;
  for(let j=0;j<3;j++)for(let k=-1;k<=1;k++)box(line,x+k*2,y+h-.92-j*1.68,-s+3.52,1.31,1.04,.05,basic(0xffde9a))
 }
 batch(line,true);
 let last;
 for(let s=-32;s<hill.len+90;s+=72){
  let x=route(s)-26,y=ground(x,s),top=max(y+9,valley(s)+16);
  pole(decor,x,(y+top)/2,-s,.29,top-y+1.5,steel);box(decor,x,top,-s,7,.42,1.6,steel);
  for(let k of [-1,1]){
   beam(decor,v(x,top-3,-s),v(x+2.92*k,top,-s),.11,steel);
   for(let j=-2;j<=2;j++)pole(decor,x+k*3,top+.17,j*.72-s,.34,.31,night).rotation.z=PI/2;
   if(last)beam(decor,v(last.x+3*k,last.y+.44,-last.s),v(x+k*3,top+.44,-s),.05,night)
  }
  env.lift.push(last={x,s,y:top})
 }
 batch(decor,true);env.chairs=[];
 let g=new T.Group();
  pole(g,0,-1.26,0,.064,2.5,steel);box(g,0,-2.67,0,2.86,.19,.83,night);
  box(g,0,-2.18,.39,2.86,.91,.11,blue);box(g,0,-2.54,0,2.84,.09,.83,ice);
  for(let k of [-1,1])beam(g,v(0,-1.23,0),v(k*1.37,-2.76,0),.046,steel);
 // Stream a single set of instance matrices for the whole ski lift.
 rigid(g);let model=g.children[0];
 env.cars=new T.InstancedMesh(model.geometry,model.material,16);
 scene.add(env.cars);env.cars.frustumCulled=false;
 for(let i=-3;i<13;i++)env.chairs.push({i,g:new T.Object3D()})
}
function makeEffects(){
 const mist=canvTex(80,80,p=>{let k=p.createRadialGradient(40,40,0,40,40,40);k.addColorStop(0,'#fff');k.addColorStop(.44,'#ffffffae');k.addColorStop(1,'#ffffff00');p.fillStyle=k;p.fillRect(0,0,80,80)});
 env.mist=mist;
 let shade=temp(new T.MeshBasicMaterial({color:0x142834,map:mist,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide}));
 env.shadow=mesh(scene,plane,shade,0,0,0,1.16,2.32,1);env.shadow.castShadow=false;
 for(let key of ['dust','flakes']){
  let n=key==='dust'?320:hill.i===1?1360:180;
  let g=temp(new T.BufferGeometry()),pos=new Float32Array(n*3);pos.fill(-3000);g.setAttribute('position',new T.BufferAttribute(pos,3));
  let o=new T.Points(g,temp(new T.PointsMaterial({color:0xffffff,map:mist,size:key==='dust'?.178:.09,transparent:true,opacity:.79,depthWrite:false})));
  scene.add(o);o.frustumCulled=false;env[key]={o,pos,n,tail:0,life:new Float32Array(n),vel:new Float32Array(n*3)}
 }
 let strip=env.strip=new Float32Array(360*6),idx=[];
 for(let i=0;i<359;i++){let k=i*2;idx.push(k,k+1,k+2,k+2,k+1,k+3)}
 let geo=temp(shaped(strip,idx));env.track=mesh(scene,geo,temp(new T.MeshBasicMaterial({color:0x5987a0,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide})),0,0,0);env.track.frustumCulled=env.track.castShadow=false;
 env.trail=geo.attributes.position;env.trail.setUsage(T.DynamicDrawUsage)
}
function atmosphere(dt,race){
 let {s,y,x,speed,lean,air}=race;env.cars.count=0;
 for(let {i,g} of env.chairs){
  let a=(floor(s/29)+i)*29+clock*3.4%29,j=floor((a+32)/72),l=env.lift[j],n=env.lift[j+1];
  if(!(g.visible=!!(l&&n)))continue;
  let t=(a-l.s)/72;put(g,lerp(l.x,n.x,t)+3,lerp(l.y,n.y,t)+.44,-a);
  g.rotation.y=-atan((n.x-l.x)/72);g.rotation.z=.036*sin(a*.17+clock);g.updateMatrix();env.cars.setMatrixAt(env.cars.count++,g.matrix)
 }
 env.cars.instanceMatrix.needsUpdate=true;
 for(let b of env.batches){let d=b.userData.span-s;b.visible=d>=-180&&d<(b.isInstancedMesh?(cfg.quality===0?385:638):(cfg.quality===0?640:1020))}
 let h=ground(x,s);put(env.shadow,x,h+.078,-s);env.shadow.quaternion.setFromUnitVectors(v(0,0,1),normals(x,s));env.shadow.material.opacity=.48/(1+max(0,y-h)*1.21);
 let f=env.flakes;
 for(let i=0;i<f.n;i++){let j=i*3;f.pos[j]=x+(i*23.13+sin(i+clock)+clock*1.7)%33-16;f.pos[j+1]=y+((i*9.1+(100000-clock)*1.96)%25)-12;f.pos[j+2]=-s+((i*17.987+s)%38)-32}
 f.o.geometry.attributes.position.needsUpdate=true;
 let e=env.dust;
 if(dt>0&&!air&&speed>1){
  let q=abs(lean)+race.brake+.08;
  for(let c=0;c<dt*speed*24*q+race.burst;c++){
   let i=e.tail++%e.n,j=i*3;e.life[i]=.21+Math.random()*.56;
   e.pos[j]=x-.44*sin(race.yaw)+Math.random()*.28-.14;e.pos[j+1]=y+.11;e.pos[j+2]=-s+.48;
   e.vel[j]=(Math.random()-.5)*3-lean*6;e.vel[j+1]=Math.random()*(1+q*3);e.vel[j+2]=Math.random()*1.7
  }
  race.burst=0
 }
 for(let i=0;i<e.n;i++)if(e.life[i]>0){
  let j=i*3; e.life[i]-=dt;
  for(let k=0;k<3;k++)e.pos[j+k]+=e.vel[j+k]*dt;
  e.vel[j+1]-=9*dt;if(e.life[i]<=0)e.pos[j+1]=-3000
 }
 e.o.geometry.attributes.position.needsUpdate=true;
 if(!air&&speed>.8&&s-env.lastS>.22){
  let a=env.trail.array;a.copyWithin(0,6);
  let w=.089+abs(lean)*.06;
  for(let i=0;i<=1;i++){
   let dx=x+(i*2-1)*w;a.set([dx,ground(dx,s)+.066,-s],a.length-6+i*3)
  }
  if(s-env.lastS>2)env.trace=0;
  env.trace=min(360,env.trace+1);env.track.geometry.setDrawRange((360-env.trace)*6,max(0,env.trace-1)*6);env.lastS=s;env.trail.needsUpdate=true
 }
}
function drawWorld(dt){
 let replay=mode==='replay',r=replay?playback.sample:race,{s,x,y,yaw,lean,speed}=r,home=mode==='home'||mode==='options'||mode==='guide'||mode==='credits',helmet=!replay&&!home&&cfg.cam===2&&mode!=='result',portrait=innerWidth<innerHeight*.92;
 let presentation=home||mode==='result';
 let heading=presentation?.94:yaw;
 pose(rider,x,s,y,heading,lean,r.tuck,r.air,r.spin,r.flip,r.grab,r.fall,presentation,r.compress,r.switchSide);
 rider.root.visible=!helmet;
 phantom.root.visible=false;
 if(cfg.ghost&&ghostData.length>2&&mode==='play'){
  let u=r.elapsed*10,i=floor(u),a=ghostData[i],b=ghostData[i+1];
  if(a&&b){let [gx,gs,gy,ga,gl,side=0]=a.map((e,j)=>lerp(e,b[j],u-i));
   if(hypot(gx-x,gs-s)>1.6){phantom.root.visible=true;pose(phantom,gx,gs,gy,ga,gl,0,gy>ground(gx,gs)+.45,0,0,0,0,false,0,round(side))}}
 }
 let fov;
 if(replay){
  let a=.44+smooth(playback.progress)*1.94,dist=(portrait?4.82:3.67)+.5*cos(playback.progress*TAU);
  let cx=x+sin(a)*dist,cz=-s+cos(a)*dist;
  put(camera,cx,max(ground(cx,-cz)+.62,y+1.03+cos(a)*.7),cz);
  camera.lookAt(x,y+.81,-s-.27);camera.rotateZ(.035*sin(a));fov=portrait?52:43
 }else if(presentation){
  let a=.055*sin(clock*.35),dist=portrait?5.45:3.81;
  put(camera,x+sin(a+.05)*dist,y+1.24+(mode==='result'?.56:0),-s+cos(a+.05)*dist);
  camera.lookAt(x-(portrait?min(.72,innerWidth/innerHeight*.99):clamp(innerWidth/innerHeight*.602,.44,1.74)),y+(portrait?-.35:.73),-s);
  fov=portrait?55:38;
 }else{
  let q=cfg.cam===1?3.11:4.47;
  let d=helmet?-.23:q+.6*speed/30;
  let dir=r.cYaw,cy=max(y,ground(x,s-d)-d*hill.slope);
  let cx=x-sin(dir)*d,cz=-s+cos(dir)*d,camY=helmet?y+1.43-r.tuck*.28-r.compress*.12:max(cy+(q>4?2.53:1.91)+hill.slope*d*.61,ground(cx,-cz)+1.13);
  put(camera,cx,camY+r.shake*(Math.random()-.5),cz);
  camera.lookAt(x+sin(dir)*8,y+(helmet?1.17:1.53)-hill.slope*7.92,-s-8*cos(dir));
  camera.rotateZ(-lean*(helmet?.101:.041));fov=(helmet?79:60)+speed*.32+(portrait?9:0)
 }
 camera.fov=fov;camera.updateProjectionMatrix();sky.position.copy(camera.position);
 put(sun.target,x,y,-s-8);put(sun,x+35,y+45,-s+29);
 atmosphere(replay?dt*.47:dt,r);renderer.render(scene,camera)
}
