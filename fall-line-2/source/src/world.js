import * as T from 'three';
import {frameCamera,cameraTick,rushOf} from './engine/cameras.js';
import {createWeather} from './engine/weather.js';
import {createLens} from './engine/lens.js';
import {createTracks} from './engine/tracks.js';
import {createSpray} from './engine/snowfx.js';
import {createVenue} from './engine/venue.js';
import {sample,height,smooth} from './engine/terrain.js';
import {createSnowfield} from './engine/snowfield.js';
import {createCrags} from './engine/crags.js';
import {createRider} from './engine/rider.js';
import {createRanges,prepareRanges} from './engine/ranges.js';
import {createTreeline} from './engine/treeline.js';
import {createAvalanche} from './avalanche.js';
import {createProps} from './props.js';
import {rails} from './race.js';

const suits={joss:0,gus:1,bix:2,ingrid:3,duke:4,teddy:5};
export async function createWorld(progress=()=>{}){
 const pause=()=>new Promise(r=>setTimeout(r));
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.autoClear=true;renderer.info.autoReset=false;
 const canvas=renderer.domElement;canvas.id='scene';document.body.prepend(canvas);
 const scene=new T.Scene();scene.background=new T.Color(0x437eb5);
 const cams=[0,1].map(()=>new T.PerspectiveCamera(66,1,.09,35000));
 const sunAt=new T.Vector3(),sun=new T.DirectionalLight(0xfff5dd,2.85),sky=new T.HemisphereLight(0xc4deff,0xa6b6d0,1.66);
 Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:130});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.mapSize.setScalar(2048);sun.shadow.bias=-.0001;sun.shadow.normalBias=.012;sun.castShadow=true;scene.add(sky,sun,sun.target);
 progress(.08,'Raising the Wasatch');await pause();
 const prep=prepareRanges();await prep.started;await pause();
 const lens=createLens(renderer),tracks=createTracks();progress(.24,'Letting it snow');await pause();
 const field=createSnowfield(scene,tracks);progress(.42,'Grooming, badly');await pause();
 const gusts=[createWeather(scene,field.uniforms),null];
 const crags=createCrags(scene,field.uniforms);progress(.52,'Hiding the rocks');await pause();
 const venue=createVenue(scene,renderer,field.uniforms);await pause();
 const sprays=[createSpray(scene,field),null,null];
 const grove=createTreeline(scene,field.uniforms.mountainAir);progress(.66,'Planting trees');await pause();
 const ranges=createRanges(scene,field.uniforms,await prep.ready);progress(.82,'Waking the avalanche');await pause();
 const slide=createAvalanche(scene,field.uniforms),props=createProps(scene,rails,field.uniforms);
 const bodies=new Map();let maker=null;
 function body(id){if(!bodies.has(id)){const r=maker?.(id)||(()=>{const e=createRider(scene);return {root:e.root,update:(s,smp,clock,cam,pov)=>e.update(s,pov,smp,suits[id],{joss:17,gus:2,bix:21,ingrid:22,duke:23,teddy:24}[id],clock,cam),setVisible:v=>e.root.visible=v}})();bodies.set(id,r)}return bodies.get(id)}
 let race=null,quality='',scale=1,W=0,H=0;
 const fades=[0,0];
 function setRace(r){
  race=r;tracks.reset();for(const s of sprays)s?.reset();fades.fill(0);
  if(r.views.length>1){gusts[1]??=createWeather(scene,field.uniforms);sprays[1]??=createSpray(scene,field)}
  if(r.riders.length>r.views.length)sprays[2]??=createSpray(scene,field);
  for(const b of bodies.values())b.setVisible(false);
  for(const q of r.riders)body(q.id).setVisible(true);
  r.onTick=dt=>{
   const near=r.views;
   for(const q of r.riders){const s=q.s;cameraTick(s,dt);
    if(q.human||near.some(v=>Math.abs(v.s.d-s.d)<70)){tracks.mark(s)}
   }
   r.views.forEach((v,i)=>sprays[i].tick(v.s.grind?{...v.s,grounded:false,spray:0}:v.s,dt));
   if(quality!=='low'&&sprays[2]){const lead=r.views[0].s;let best=null,bd=60;for(const q of r.riders)if(!q.human&&!q.s.grind){const g=q.s.d-lead.d;if(g>-6&&Math.abs(g)<bd){bd=Math.abs(g);best=q}}if(best)sprays[2].tick(best.s,dt)}
  }
 }
 function resize(q,s){quality=q;scale=s;W=innerWidth;H=innerHeight;
  const pr=Math.min(devicePixelRatio||1,q==='ultra'?2:q==='high'?1.5:1);renderer.setPixelRatio(pr);renderer.setSize(W,H,false);
  const m=q==='low'?1024:2048;if(sun.shadow.mapSize.x!==m){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.setScalar(m)}}
 // layout: css pixel panes. opts: {quality,scale,camera,motion,weather,clock}
 function draw(layout,opts,dt){
  if(!race)return;
  if(opts.quality!==quality||opts.scale!==scale||W!==innerWidth||H!==innerHeight)resize(opts.quality,opts.scale);
  renderer.info.reset();
  const weather=opts.weather||'day',dawn=weather==='dawn',storm=weather==='storm',pr=renderer.getPixelRatio();
  if(dawn)sunAt.set(-.83,.36,-.06);else sunAt.set(-.80,.56,.285);sunAt.normalize();
  sun.color.setHex(dawn?0xffc097:0xfff5dd);sun.intensity=storm?.59:dawn?2.47:2.85;sky.intensity=storm?2.26:dawn?1.5:1.72;
  const clock=opts.clock,two=layout.length>1,q=opts.quality==='ultra'?'high':opts.quality;
  slide.update(race.avalanche,clock,dt,q);props.update(clock);
  // cameras first: a view may need the first-person body
  const modes=layout.map((p,i)=>{const s=race.views[i].s,cam=cams[i];cam.aspect=p.w/p.h;
   return frameCamera(cam,s,(opts.back?.[i]||race.glance>0)&&!s.crashed&&race.views[i].done==null?'back':race.phase==='countdown'&&opts.camera!=='helmet'?'chase':opts.camera==='close'?'pole':opts.camera==='helmet'&&!two?'helmet':'chase',{yaw:opts.look||0,pitch:0,motion:opts.motion,distortion:.6,trickCam:true,clock,weather,idleClock:race.phase==='countdown'?clock:undefined})});
  for(const r of race.riders)body(r.id).update(r.s,sample,race.phase==='countdown'?clock:undefined,cams[Math.max(0,r.player)],modes[r.player]==='helmet',dt);
  layout.forEach((p,i)=>{
   const v=race.views[i],s=v.s,cam=cams[i],mode=modes[i];
   if(gusts[1]){/* each view keeps its own flakes */}
   sun.target.position.set(s.x,s.y,-s.d);sun.position.copy(sun.target.position).addScaledVector(sunAt,65);
   field.update(cam,s,sunAt,weather,q,opts.guide??-1);crags.update(cam,field.uniforms.riderPos.value,q);
   ranges.update(cam,clock,weather,q);venue.update(s,clock,weather,q,sunAt,cam);grove.update(s,clock,weather,q,sunAt,cam);
   sprays.forEach((e,k)=>e?.update(k<race.views.length?race.views[k].s:s,lens,mode,weather,q));
   gusts[i].update(cam,s,{clock,quality:q,weather,photo:null},mode);
   fades[i]+=((s.reason==='avalanche'&&s.crashed?.9:race.avalanche.on&&race.views[i].done==null?.3*smooth(13,3,race.avalanche.gap):0)-fades[i])*Math.min(1,dt*(s.crashed?5:2.2));
   // nobody stands between a player and the lens
   const hidden=[];for(const r of race.riders)if(r.s!==s){const b=body(r.id),dx=r.s.x-s.x,dd=s.d-r.s.d;if(dd>.4&&dd<8.5&&Math.abs(dx)<1.1+dd*.12){b.setVisible(false);hidden.push(b)}}
   lens.render(scene,cam,mode,{quality:opts.quality,scale:opts.scale,distortion:.6,motion:opts.motion,rush:opts.motion*(rushOf(s)*.75),fade:fades[i]},s,{x:p.x*pr,y:(H-p.y-p.h)*pr,w:p.w*pr,h:p.h*pr});
   for(const b of hidden)b.setVisible(true);
  });
 }
 progress(.94,'Waxing the boards');await pause();
 return {renderer,scene,cams,setRace,draw,resize,tracks,field,setMaker(f){maker=f;for(const b of bodies.values())b.dispose?b.dispose():b.root?.removeFromParent();bodies.clear();if(race)for(const q of race.riders)body(q.id).setVisible(true)},info:()=>renderer.info.render,
  async warm(){const r=renderer;await r.compileAsync?.(scene,cams[0]);}}
}
