// Cameras. The aiming view is Byrnes Pool Hall's: low over the cue, sighting through the cue ball.
import {PerspectiveCamera,Vector3,Raycaster,Plane,Vector2} from 'three';
const T=window.BPH.T,PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const vfov=(h,lo,hi,asp)=>clamp(2*Math.atan(Math.tan(h*PI/360)/asp)*180/PI,lo,hi);
export function createCameras(canvas){
 const cam=new PerspectiveCamera(50,1,.02,60),eye=new Vector3(),tgt=new Vector3(),up=new Vector3(0,1,0),dE=new Vector3(),dT=new Vector3(),dU=new Vector3(0,1,0),V=new Vector3();
 let pf=0,hold=0,ra=0,rx=0,ry=0,kind='',settle=1,init=false,angle=0,dir=1,ax=0,ay=0,time=0,w=1,h=1,shotCam=0,rise=0,shake=0,cut=false,idle=0;
 const set=(v,x,y,z)=>v.set(x,z,y);
 const api={camera:cam,top:90,cueRise:null,kind:()=>kind,focus:.8,dof:0,shake(p){shake=Math.max(shake,p)},cut(){cut=true},resize(a,b){w=a;h=b;cam.aspect=a/b;cam.updateProjectionMatrix()},
  toScreen(x,y,z){cam.updateMatrixWorld();V.set(x,z||0,y).project(cam);return{x:(V.x+1)/2*w,y:(1-V.y)/2*h,behind:V.z>1}},
  pick(x,y){const n=new Vector2(x/w*2-1,1-y/h*2),r=new Raycaster();cam.updateMatrixWorld();r.setFromCamera(n,cam);const q=r.ray.intersectPlane(new Plane(new Vector3(0,1,0),-T.R),V);return q&&Math.abs(q.x)<3&&Math.abs(q.z)<3?{x:q.x,y:q.z}:null},
  update(G,dt,calm){
   time+=dt;const asp=w/Math.max(1,h),port=asp<1,m=G.mode;let k;
   if(m==='title'||m==='scene')k='orbit';else if(m==='paused'||m==='wait'||m==='choice')k=kind||'aim';else if(m==='over')k='over';else if(G.view==='top')k='top';else if(m==='cpu')k=G.cpuAim?'rival':'watch';else if(m==='aim')k='aim';else if(m==='place')k='place';else if(m==='rolling')k=G.shotNo===1?'break':'action';else if(m==='replay')k='replay';else k='aim';
   if(k==='action'&&kind==='rival'){if(!hold)hold=.95;hold-=dt;if(hold>0)k='rival';else hold=0}else hold=0;
   if(k!==kind){const was=kind;if(was&&(k==='action'&&was==='rival'||k==='rival'&&was!=='watch'||k==='watch'||k==='top'||was==='top'))cut=true;if(k==='action'||k==='break'||k==='replay')dir=Math.cos(k==='replay'?G.replayInfo?.angle||0:angle)>=0?1:-1;if(k==='replay'){shotCam=(shotCam+1)%2;cut=true}kind=k;settle=0;idle=0}
   settle=Math.min(1,settle+dt*1.1);idle+=dt;
   const c=G.balls[0];let cx=c&&c.onTable?c.x:T.headX,cy=c&&c.onTable?c.y:0,fov=50;if(m==='place'){cx=G.place.x;cy=G.place.y}dU.set(0,1,0);api.dof=0;
   if(k==='aim'){const a=+(G.line??G.aim.angle)||0;angle+=wrap(a-angle)*(init?1-Math.exp(-dt*11):1);const ca=Math.cos(angle),sa=Math.sin(angle),back=(port?.78:.74)+G.aim.stroke*.05,u=port?.37:.34;
     
     // over a rail or a ball the cue tips up: stand up with it, so it never crosses the line of sight
     const low=Math.atan2(u-T.R,back),need=Math.max(0,(api.cueRise?.(G)??0)+.32-low);rise=init&&!cut?rise+(need-rise)*(1-Math.exp(-dt*7)):need;
     const th=low+rise,D=Math.hypot(back,u-T.R)*(1+rise*.35),eb=D*Math.cos(th),eh=T.R+D*Math.sin(th),far=(eh-.035)/Math.tan(Math.atan2(u-.035,back+1.43)+rise*.86)-eb;
     set(dE,cx-ca*eb,cy-sa*eb,eh);set(dT,cx+ca*far,cy+sa*far,.035);fov=vfov(74,54,76,asp)-G.aim.stroke*2.5;}
   else if(k==='rival'){const a=G.cpuAim?.angle??ra,co=Math.cos(a),sn=Math.sin(a),f=port?1.85:1.6,o=port?-.42:-.62;ra=a;if(hold>0){cx=rx;cy=ry}else{rx=cx;ry=cy}set(dE,clamp(cx+co*f-sn*o,-2.9,2.9),clamp(cy+sn*f+co*o,-2.3,2.3),.6);set(dT,cx-co*.15,cy-sn*.15,.2);fov=vfov(56,36,72,asp);api.dof=.5;api.focus=0}
   else if(k==='watch'){set(dE,-2.05,-1.65,1.2);set(dT,.4,0,.1);fov=vfov(78,50,82,asp)}
   else if(k==='action'||k==='break'){let mx=0,my=0,n=0;for(const b of G.balls)if(b.onTable&&Math.abs(b.vx)+Math.abs(b.vy)>.03){mx+=b.x;my+=b.y;n++}if(n){mx/=n;my/=n}else{mx=cx;my=cy}ax+=(mx-ax)*Math.min(1,dt*2);ay+=(my-ay)*Math.min(1,dt*2);
     set(dE,-dir*(port?2.5:2.2),ay*.15,port?1.55:1.22);set(dT,dir*.14+ax*.3,ay*.3,-.05);fov=vfov(64,44,80,asp)}
   else if(k==='replay'){const F=G.balls;let b=null,bd=0;for(const q of F)if(q.id&&q.onTable){}b=F[0];ax+=((b.onTable?b.x:ax)-ax)*Math.min(1,dt*3);ay+=((b.onTable?b.y:ay)-ay)*Math.min(1,dt*3);
     if(shotCam){const s=ay>0?-1:1;set(dE,ax*.4-dir*.5,s*1.05,.26);set(dT,ax*.75+dir*.15,ay*.5,0)}else{set(dE,dir*1.62,-.62,.42);set(dT,ax*.4,ay*.5,-.02)}fov=vfov(62,40,74,asp);api.dof=.35;api.focus=0}
   else if(k==='place'){set(dE,-2.0,0,port?1.7:1.35);set(dT,-.1,0,-.05);fov=vfov(64,46,82,asp)}
   else if(k==='orbit'||k==='over'){const oa=time*(calm?.03:.06)+2.6;set(dE,Math.cos(oa)*2.1,Math.sin(oa)*1.55,.5+.16*Math.sin(time*.11));set(dT,Math.cos(oa)*.1+(port?0:.0),0,.02);fov=port?66:44;api.dof=.4;api.focus=0}
   else{fov=36;const F=T.frame,fw=F.x1-F.x0+.08,fh=F.y1-F.y0+.08;let sw=fw,sh=fh,tf=clamp(api.top/h,.1,.3)/(1-clamp(api.top/h,.1,.3)-.03),bf=.03/(1-clamp(api.top/h,.1,.3)-.03);if(port){sw=fh;sh=fw;tf=.13;bf=.16;dU.set(1,0,0)}else dU.set(0,0,-1);
     const tv=Math.tan(fov*PI/360),d=Math.max(sh*(1+tf+bf)/2/tv,sw*1.04/2/(tv*asp)),o=sh*(tf-bf)/2;dE.set(dU.x*o,d+.05,dU.z*o+.0001);dT.set(dU.x*o,0,dU.z*o)}
   if(!init||cut){eye.copy(dE);tgt.copy(dT);up.copy(dU);cam.fov=fov;init=true;cut=false;settle=1}
   const q=1-Math.exp(-dt*lerp(3.2,k==='aim'?22:6,settle*settle));eye.lerp(dE,q);tgt.lerp(dT,q);up.lerp(dU,q).normalize();const f0=pf;cam.fov+=(fov-cam.fov)*q;
   cam.position.copy(eye);shake*=Math.exp(-dt*9);if(!calm&&shake>.001&&k!=='top'){cam.position.x+=Math.sin(time*71)*shake*.012;cam.position.y+=Math.sin(time*93)*shake*.01}
   cam.up.copy(up);cam.lookAt(tgt);if(Math.abs(f0-cam.fov)>.001){pf=cam.fov;cam.updateProjectionMatrix()}if(!api.focus)api.focus=eye.distanceTo(tgt)}};
 return api}
