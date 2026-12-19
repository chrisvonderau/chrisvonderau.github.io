function air(){
 game.ribbon=new T.InstancedMesh(unit,basic(0xffbe48,{transparent:true,opacity:.77,depthWrite:false}),160);
 game.ribbon.visible=false;game.ribbon.frustumCulled=false;scene.add(game.ribbon);
 let c=canvas(256),g=c.getContext('2d'),img=g.createImageData(256,256),r=rng(512);
 for(let i=0;i<img.data.length;i+=4){img.data[i]=r()*255;img.data[i+1]=r()*255;img.data[i+3]=255}
 g.putImageData(img,0,0);let n=tex(c,true);n.colorSpace=T.NoColorSpace;n.anisotropy=1;assets.add(n);
 let map=tex(images.clouds);assets.add(map);
 let mat=shader(atm+`
 uniform sampler2D panorama,noiseMap;
 float wx(vec2 p){return texture2D(noiseMap,p/256.).r;}
 float turb(vec2 q){
   mat2 m=mat2(1.58,-1.26,1.26,1.58);
   float f=.51*wx(q);q=m*q+7.1;f+=.26*wx(q);
   q=m*q;f+=.14*wx(q);q=m*q;return f+.09*wx(q);
 }
 void main(){
 vec3 d=normalize(P-eye);
 float a=atan(d.x,-d.z)/6.2831853;
 float r=asin(d.y);
 vec2 q=vec2(.5+.94*a,.112+r*1.51);
 q.x+=time*.0016; q.x=abs(fract(q.x*.5)*2.-1.);
 float t=texture2D(noiseMap,d.xz*.125+d.xy*.15+time*.002).r;
 q.y+=.007*t;vec3 c=texture2D(panorama,vec2(q.x,clamp(q.y,0.,1.))).rgb;
 c=pow(c,vec3(.435)); c=mix(c,vec3(dot(c,vec3(.28,.62,.10))),.34);
 c=c*vec3(.83,.99,1.14);
 c=mix(c,vec3(.046,.094,.130),smoothstep(.47,1.16,r));
 c=mix(vec3(.55,.652,.651),c,smoothstep(-.108,.042,r));
 // Intersect the view ray with a rotating, turbulent cloud base in world space.
 if(d.y>.013){
  vec2 u=(eye.xz+d.xz*((242.-eye.y)/max(.014,d.y))-cellPos.xz)*.0022;
  float radius=length(u),yaw=.53*radius+time*.062;
  u=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*u;
  float billow=turb(u*4.-time*.019);
  float rag=turb(u*13.+billow*2.-time*.07);
  float ring=.5+.5*cos(18.*radius-6.*billow+rag*1.72-time*.17);
  float shell=(1.-smoothstep(.53,1.82,radius+billow*.72-.4))*smoothstep(.024,.17,d.y);
  vec3 scud=mix(vec3(.032,.077,.097),vec3(.38,.49,.48),sat((billow-.22)*1.23+.38*(rag-.46)-.08*ring));
  scud*=.63+.47*smoothstep(.03,.48,radius);
  c=mix(c,scud,shell*.93);
  c+=vec3(.39,.53,.63)*flash*shell*rag;
 }
 c=tint(c);c+=flash*(.31+c*.57);
 gl_FragColor=vec4(c,1.);
 }`,{panorama:{value:map},noiseMap:{value:n}},vert,{side:T.BackSide,depthWrite:false});
 sky=mesh(scene,new T.SphereGeometry(2800,40,22),mat);sky.renderOrder=-30;
 const vortexMat=shader(atm+`
 uniform sampler2D n;uniform float speed,power,theta;
 float noise(vec2 q){return texture2D(n,q/256.).r;}
 float fbm(vec2 q){float f=noise(q)*.54;q=mat2(1.67,-1.04,1.04,1.67)*q;f+=.27*noise(q);q=mat2(1.79,-1.14,1.14,1.79)*q;return f+.13*noise(q)+.06*noise(2.2*q);}
 void main(){
 float s=time*speed;float y=v.y;
 float warp=.072*sin(y*4.3+s*.26)*sin(y*3.14)+.08*y*sin(s*.47+theta)-.041*sin(y*10.-s*.5)*sin(y*3.1416);
 float x=v.x-.5-warp;
 float radius=.021+.035*power+.023*y+.20*pow(y,2.65)+.14*pow(y,7.)+.044*exp(-y*20.);
 float p=x/radius;float h=y*11.-s*.94;
 float e=atan(p,sqrt(max(.001,1.-p*p)));
 vec2 uv=vec2(e*2.13+theta*2.-s*3.3+y*6.7,h);
 float body=fbm(uv*.94+fbm(uv*1.86)*.67);
 float k=fbm(vec2(x*33.-s*2.,h*2.3));
 float dmg=(k-.5)*.65+(body-.5)*.45;
 float shape=1.-smoothstep(.69,1.27,abs(p)-dmg);
 float strands=(1.-smoothstep(.77,1.54,abs(p)-.5*dmg))*smoothstep(.37,.78,k);
 float skirt=1.-smoothstep(.022,.128+.043*power, y+abs(x)*.85-.085*(k-.5));
 float shade=.66+.25*p-body*.6-.12*k;
 vec3 core=mix(vec3(.042,.088,.104),vec3(.41,.51,.487),sat(shade));
 core+=vec3(.055,.035,.019)*(1.-smoothstep(.03,.19,y));
 core+=.062*sin(30.*y+3.*body+s*.94)*smoothstep(.31,1.,y);
 vec3 col=tint(core)*(1.+flash*.34);
 float a=sat(.97*shape+.51*strands+.72*skirt)*(1.-smoothstep(.56,.94,y+.21*(k-.5)));
 a*=smoothstep(0.,.017,y)*smoothstep(.0,.087,min(v.x,1.-v.x));
 gl_FragColor=vec4(mix(col,tint(vec3(.41,.52,.53)),min(.41,length(eye-P)*.00029)),a);
 }`,{n:{value:n},power:{value:Math.min(mission.kind,4)*.44},speed:{value:1},theta:{value:0}},vert,{transparent:true,side:T.DoubleSide,depthWrite:false});
 for(let i=0;i<(game.twin?2:1);i++){
 let m=i?shader(vortexMat.fragmentShader,{n:{value:n},theta:{value:0},power:{value:.1},speed:{value:1.35}},vert,{transparent:true,side:T.DoubleSide,depthWrite:false}):vortexMat;
 if(i){m.uniforms.n.value=n;m.uniforms.time=uniforms.time;m.uniforms.eye=uniforms.eye;m.uniforms.flash=uniforms.flash;m.uniforms.power.value=.1;m.uniforms.speed.value=1.35}
 let f=mesh(scene,new T.PlaneGeometry(1,1),m);f.renderOrder=-8;tornadoes.push(f)
 }
 const plume=shader(atm+`uniform sampler2D n;
 void main(){vec2 u=v-.5;float a=clamp(1.-2.1*length(u),0.,1.);a=a*a*(.37+texture2D(n,v*.022+time*.003).r);gl_FragColor=vec4(tint(mix(vec3(.16,.23,.23),vec3(.47,.49,.44),v.y))+.2*flash,a*.86);}`,{n:{value:n}},vert,{transparent:true,depthWrite:false});
 for(let i=0;i<38;i++){let o=mesh(scene,new T.PlaneGeometry(1,1),plume);o.renderOrder=-7;clouds.push(o)}
 // Slanting curtains of rain follow the rotating outer rain bands.
 let sheetM=shader(atm+`uniform sampler2D n;
 void main(){
 vec2 coord=v;coord.x+=.19*coord.y;
 float haze=texture2D(n,coord*vec2(.057,.007)+time*vec2(.007,.01)).r*.43+
 texture2D(n,coord*vec2(.47,.024)+time*vec2(.013,.032)).r*.24+
 texture2D(n,coord*vec2(.017,.012)+time*vec2(.002,.003)).r*.33;
 float border=sin(v.x*3.14159)*smoothstep(.0,.06,v.y)*(1.-smoothstep(.28,.94,v.y));
 float alpha=(.19+.32*storm)*border*haze;
 gl_FragColor=vec4(tint(vec3(.21,.32,.35)+haze*.28)+flash*.37,alpha);
 }`,{n:{value:n}},vert,{transparent:true,side:T.DoubleSide,depthWrite:false});
 for(let j=0;j<7;j++){let o=mesh(scene,new T.PlaneGeometry(462,324),sheetM);o.renderOrder=j%2===0?-9:-6;waters.push(o)}
 let flecks=new T.InstancedMesh(unit,paint(0xffffff),360);flecks.frustumCulled=false;scene.add(flecks);
 for(let i=0;i<360;i++)flecks.setColorAt(i,col3.set(pick([0x293026,0x564539,0x1c2723,0x969585,0x51362b],r)));
 let shards=new T.InstancedMesh(unit,paint(0xffffff),210);shards.frustumCulled=false;scene.add(shards);
 let drops=new T.InstancedMesh(unit,basic(0xcadfda,{transparent:true,opacity:.38,depthWrite:false}),130);drops.frustumCulled=false;scene.add(drops);
 let rainG=new T.BufferGeometry(),count=profile.quality===0?700:1450;rainG.setAttribute('position',new T.BufferAttribute(new Float32Array(count*6),3));
 let rain=new T.LineSegments(rainG,new T.LineBasicMaterial({color:0xcdeaf1,transparent:true,opacity:.2,depthWrite:false}));rain.frustumCulled=false;scene.add(rain);
 let flash=new T.PointLight(0x9bcfff,0,120,1.6);scene.add(flash);
 surface={flecks,shards,rain,drops,flash,streams:Array.from({length:count},()=>[r(),r(),r()]),nextBolt:1.35,light:0};
 for(let [i,t] of [...game.sites,game.exit].entries()){
 let p=group(scene,t.x,0,t.z),color=i===3?0x65f7ce:0xffb131;
 let m=basic(color,{transparent:true,opacity:.86,side:T.DoubleSide,depthWrite:false});
 let o=mesh(p,new T.RingGeometry(13,13.5,64),m,0,.103,0);o.rotation.x=-PI/2;
 let m2=shader(`varying vec2 v;uniform vec3 c; void main(){gl_FragColor=vec4(c,pow(1.-v.y,3.)*.35);}`,{c:{value:new T.Color(color)}},vert,{transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
 let wall=mesh(p,new T.CylinderGeometry(13.4,13.4,4,48,1,true),m2,0,2,0);
 p.scale.setScalar((i===3?21:game.deploy)/13.4);
 for(let lane of [-1,1]){let k=13.4/(i===3?21:game.deploy);let bollard=group(p,lane*5.3*k,0,0);bollard.scale.setScalar(k);
 cyl(bollard,0,1.16,0,.079,2.33,0x212820);box(bollard,0,1.87,0,.225,.52,.235,m);halo(bollard,0,2.19,0,2.8,color)}
 
 let sensor=group(scene,t.x,0,t.z);cyl(sensor,0,.475,0,.41,.86,0xe9881e);cyl(sensor,0,1.16,0,.08,1.56,0x293538);ball(sensor,0,1.8,0,.22,.24,.22,basic(0x8dffdb));sensor.visible=false;
 dropRings.push({p,sensor,m,wall})
 }
}
function inst(o,i,x,y,z,w,h,d,rx=0,ry=0,rz=0){trans.position.set(x,y,z);trans.scale.set(w,h,d);trans.rotation.set(rx,ry,rz);trans.updateMatrix();o.setMatrixAt(i,trans.matrix)}
function fork(x,y,z,top=false){
 let a=new V(x,y,z),pts=[a],n=top?22:10;for(let i=1;i<=n;i++){
 let q=i/n;pts.push(new V(x+sin(i)*3+(Math.random()-.5)*17+q*34,y+q*(top?298:84),z+(Math.random()-.5)*11))
 }
 let o=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xeeffff,transparent:true,opacity:1}));scene.add(o);bolts.push(o);
 if(top){
 let stroke=new T.CatmullRomCurve3(pts,false,'centripetal');
 for(let size of [.59,2,6]){
 let streak=mesh(scene,new T.TubeGeometry(stroke,74,size,4,false),basic(size>1?0x92caff:0xffffff,{transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false}));
 streak.userData.force=size===6?.097:size===2?.29:1;bolts.push(streak)
 }
 }
 if(top)for(let i=6;i<18;i+=5){let p=pts[i];fork(p.x,p.y,p.z)}
}
function strike(x,z,near=false){
 surface.light=near?.78:1;surface.flash.position.set(x,15,z);
 if(!near){surface.strikeTime=game.t;surface.boltPosition=new V(x,86,z);for(let o of bolts){scene.remove(o);o.geometry.dispose();o.material.dispose()}bolts=[];fork(x,0,z,true);thunder(dist(car,{x,z}))}
 else{ping(1900,.5,.93,114,0,true);blast(x,7.8,z,18,true)}
}
function blast(x,y,z,count,spark=false){
 for(let i=0;i<count;i++){
 let r=Math.random,w=spark?.11:.25+r()*1.3;
 debris.push({x,y,z,spark,w,dx:(r()-.5)*26+5,dy:r()*17,dz:(r()-.5)*24,t:spark?.74:3,rot:r()*9,c:spark?0xffd961:pick([0x757367,0x2d322f,0x947051,0xdee0d9,0x513930],r)})
 }
 if(debris.length>210)debris.splice(0,debris.length-210)
}
function updateAir(dt){
 let {rain,streams,flecks,shards,drops,flash}=surface,t=game.t,q=game.cell,hurricane=mission.kind>=5,k=game.risk,night=mission.light===2;
 let d=dist(car,q),u=uniforms;u.time.value=t;u.eye.value.copy(camera.position);u.truck.value.set(car.x,.7,car.z);u.ahead.value.set(sin(car.h),0,-cos(car.h));u.vortex.value.set(q.x,0,center(car.z));u.cellPos.value.set(q.x,0,q.z);u.wind.value=k;
 sky.position.copy(camera.position);
 if(t>surface.nextBolt){surface.nextBolt=t+4+Math.random()*(6-k*4);strike(q.x+Math.random()*530-248,q.z-55)}
 surface.light=Math.max(0,surface.light-dt*3.4);
 let l=surface.light*(surface.light>.71||surface.light<.43?1:.18)*(profile.flash?.85:.075);
 u.flash.value=l;flash.intensity=l*250;for(let o of bolts){o.visible=l>.03;o.material.opacity=l*1.6*(o.userData.force||1)}
 hemi.intensity=(night?.71:1.55)*(1.-k*.17)+l*2.8;sun.intensity=(night?.25:1.54)*(1.-k*.56)+l*2.8;scene.fog.density=.00166+k*.00083+(hurricane?.00052:0);
 let scale=hurricane?1.6:1.01+mission.kind*.11;
 tornadoes.forEach((o,i)=>{
 let a=i?game.satellite:q,s=i?.56:scale,theta=atan(camera.position.x-a.x,camera.position.z-a.z);o.position.set(a.x,161*s-2,a.z);o.scale.set(708*s,322*s,1);o.rotation.y=theta;o.material.uniforms.theta.value=theta;o.visible=!hurricane
 });
 for(let i=0;i<clouds.length;i++){
 let a=t*1.18+i*9,y=3+(i*31%14),r=(37+(i%7)*6)*scale;
 let o=clouds[i];if(hurricane){r+=145;y*=3}o.position.set(q.x+cos(a)*r,y,q.z+sin(a)*r);o.scale.set(84*scale,(41+(i%9)*5)*scale,1);o.quaternion.copy(camera.quaternion)
 }
 waters.forEach((o,i)=>{let a=i*2.4+t*.085,rad=hurricane?220:147;
 o.position.set(q.x+sin(a)*rad,146,q.z+cos(a)*rad);o.rotation.y=a+.58});
 for(let i=0;i<flecks.count;i++){
 let h=((t*.68+i*9.73)%23)**1.6,a=t*(.82+i%7*.16)+i*4.76,r=(16+i*9.39%68+h*.24)*scale+(hurricane?110:0);
 inst(flecks,i,q.x+sin(a)*r,h,q.z+cos(a)*r,.8+i%3, .15+i%2*.49, .48+i%5*.63,a*4,i,t*2+i)
 }
 flecks.instanceMatrix.needsUpdate=true;
 debris.forEach((a,i)=>{
 inst(shards,i,a.x,a.y,a.z,a.w,a.w*.25,a.w*.52,t*7+a.rot,i,t*4);shards.setColorAt(i,col3.set(a.c))
 });shards.count=debris.length;shards.instanceMatrix.needsUpdate=true;if(shards.instanceColor)shards.instanceColor.needsUpdate=true;
 let points=rain.geometry.attributes.position;
 rain.material.opacity=.14+k*.136+(hurricane?.064:0);
 for(let i=0;i<streams.length;i++){
 let a=streams[i],j=(a[0]+t*(.18+k*.3))%1,x=camera.position.x+(j-.5)*44,y=(1-(a[1]+t*(1.1+(i%4)*.12))%1)*21,z=camera.position.z+(a[2]-.5)*54;
 points.setXYZ(i*2,x,y,z);points.setXYZ(i*2+1,x-.14-k*.38,y+.54,z+car.v*.019)
 }
 points.needsUpdate=true;
 let v=clamp(abs(car.v)*.045);drops.visible=rig.base.visible&&v>.15;
 if(drops.visible){for(let i=0;i<130;i++){let a=((i*7.433+t*2.26)%1),side=(i%2?1:-1)*(1.16+a*(.29+i%9*.16)),back=1.61+a*(1+i%5*.32)*v;inst(drops,i,car.x+side*cos(car.h)-back*sin(car.h),.13+a*(1-a)*(1+i%7*.51)*v,car.z+side*sin(car.h)+back*cos(car.h),.038,.036,.11,a, -car.h,i)}drops.instanceMatrix.needsUpdate=true}
 game.ribbon.visible=false;roadRibbon();updateDistrictDetail();let target=destination();
 dropRings.forEach(({p,sensor,m,wall},i)=>{
  let site=game.sites[i]||game.exit;
  p.visible=!game.track&&(site===target||(!site.done&&i<3&&dist(car,site)<146));
  sensor.visible=!!site.done;m.opacity=.72+.23*sin(t*4);
  if(i===3){m.color.set(relayReady()?0x65f7ce:0xf88042);wall.material.uniforms.c.value.copy(m.color)}
 });
}
function renderScene(){
 if(profile.quality>0){
 mirrorCam.copy(camera);mirrorCam.position.y=-camera.position.y;mirrorCam.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,'YXZ');
 for(let o of conceal)o.visible=false;
 renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam);renderer.setRenderTarget(null);
 for(let o of conceal)o.visible=true
 }
 renderer.render(scene,camera)
}
