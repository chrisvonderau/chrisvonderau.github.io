import * as T from 'three';
import {frameCamera,cameraTick} from './cameras.js';
import {createWeather} from './weather.js';
import {createLens} from './lens.js';
import {createTracks} from './tracks.js';
import {createSpray} from './snowfx.js';
import {createVenue} from './venue.js';
import {sample,height,smooth} from './terrain.js';
import {STEP} from './physics.js';
import {createSnowfield} from './snowfield.js';
import {createCrags} from './crags.js';
import {createRider} from './rider.js';
import {createRanges,prepareRanges} from './ranges.js';
import {createTreeline} from './treeline.js';
import {snowHit} from './plan.js';

// The close moving shadow map sees poles, skier and nearby rocks. A much
// taller ridge can hide the sun from the skier beyond the map's footprint.
// Trace at body height so the rider lights up while rising out of a gully.
function ridgeShadow(body){
  const visibility={value:1},materials=new Set();
  body.traverse(o=>{
    if(o.isMesh&&(o.material.isMeshLambertMaterial||o.material.isMeshPhongMaterial))
      materials.add(o.material);
  });
  for(const mat of materials){
    const base=mat.onBeforeCompile,signature=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>signature+'-ridge';
    mat.onBeforeCompile=shader=>{
      base.call(mat,shader);
      shader.uniforms.ridgeLight=visibility;
      shader.fragmentShader='uniform float ridgeLight;\n'+shader.fragmentShader.replace(
        '#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          reflectedLight.directDiffuse*=ridgeLight;
          reflectedLight.directSpecular*=ridgeLight;
          reflectedLight.indirectDiffuse*=mix(vec3(.88,.97,1.12),vec3(1.),ridgeLight);
        `);
    };
  }
  return (s,sun,storm)=>{
    let clear=1;
    if(!storm)for(let k=1;k<490&&clear>-.88;k+=.66+k*.024){
      const h=height(s.x+k*sun.x,s.d-k*sun.z);
      clear=Math.min(clear,s.y+1+k*sun.y-h);
    }
    visibility.value=smooth(-.88,.79,clear);
  };
}

export async function createWorld(){
  const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const canvas=renderer.domElement;
  canvas.id='scene';
  document.body.prepend(canvas);
  const scene=new T.Scene();
  scene.background=new T.Color(0x437eb5);
  const camera=new T.PerspectiveCamera(94,1,.09,35000);
  const lightPos=new T.Vector3();
  const sun=new T.DirectionalLight(0xfff5dd,2.85);
  const sky=new T.HemisphereLight(0xc4deff,0xa6b6d0,1.66);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:120});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(2048);
  sun.shadow.bias=-.0001;
  sun.shadow.normalBias=.012;
  sun.castShadow=true;
  scene.add(sky,sun,sun.target);
  const preparation=prepareRanges();
  await preparation.started;
  const lens=createLens(renderer),tracks=createTracks();
  const field=createSnowfield(scene,tracks);
  const gusts=createWeather(scene,field.uniforms);
  const crags=createCrags(scene,field.uniforms);
  const rider=createRider(scene),venue=createVenue(scene,renderer,field.uniforms),spray=createSpray(scene,field);
  const shade=ridgeShadow(rider.root);
  const grove=createTreeline(scene,field.uniforms.mountainAir);
  const ranges=createRanges(scene,field.uniforms,await preparation.ready);
  const heli={distance:1000,pan:0};
  const v=new T.Vector3();
  let quality;
  function reset(previous){
    tracks.reset(previous);
    spray.reset();
  }
  function tick(s){
    cameraTick(s,STEP);
    tracks.mark(s);
    spray.tick(s,STEP);
  }
  // These filters and emitters live outside the rider state. Restoring just
  // the skier would change both the helmet view and the visible powder.
  function replayAnchor(playback){
    const saved=structuredClone(playback),eye={...cameraTick(playback.s,0)};
    const snow=tracks.anchor(),plume=spray.anchor();
    return ()=>{
      if(!snow())return null;
      const copy=structuredClone(saved);
      Object.assign(cameraTick(copy.s,0),eye);
      plume();
      return copy;
    };
  }
  function resize(q){
    quality=q;
    const low=q==='low';
    const scale=low?Math.min(.84,1152/innerWidth):Math.min(1.5,devicePixelRatio,2560/innerWidth);
    renderer.setPixelRatio(scale);
    renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;
    const resolution=low?1024:2048;
    if(sun.shadow.mapSize.x!==resolution){
      sun.shadow.map?.dispose();sun.shadow.map=null;
      sun.shadow.mapSize.setScalar(resolution);
    }
  }
  function draw(s,cam,opts){
    if(quality!==opts.quality)resize(opts.quality);
    const weather=cam==='map'?'day':opts.weather;
    const dawn=weather==='dawn',storm=weather==='storm';
    if(dawn)lightPos.set(-.83,.36,-.06);
    else lightPos.set(-.80,.56,.285);
    lightPos.normalize();
    const mode=frameCamera(camera,s,cam,opts);
    camera.userData.still=mode==='photo';
    field.uniforms.diagnostic.value=opts.layer||0;
    rider.update(s,mode==='helmet',sample,opts.kit,opts.bib,opts.idleClock,camera);
    shade(s,lightPos,storm);
    sun.color.setHex(dawn?0xffc097:0xfff5dd);
    sun.intensity=storm?.59:dawn?2.47:2.85;
    sky.intensity=storm?2.26:dawn?1.5:1.72;
    sun.target.position.set(s.x,s.y,-s.d);
    sun.position.copy(sun.target.position).addScaledVector(lightPos,60);
    field.update(camera,s,lightPos,weather,quality,opts.guideLine);
    crags.update(camera,field.uniforms.riderPos.value,quality);
    ranges.update(camera,opts.clock,weather,quality);
    venue.update(s,opts.clock,weather,quality,lightPos,camera,opts.lesson);
    grove.update(s,opts.clock,weather,quality,lightPos,camera);
    spray.update(s,lens,mode==='photo'&&opts.photo.index===4?'judges':mode,weather,quality);
    gusts.update(camera,s,opts,mode);
    lens.render(scene,camera,mode,opts,s);
    v.copy(venue.helicopter.position).sub(camera.position);
    heli.distance=v.length();
    heli.pan=v.normalize().dot(new T.Vector3(1,0,0).applyQuaternion(camera.quaternion));
    return mode;
  }
  function project(x,y,d){
    v.set(x,y,-d).project(camera);
    return {x:Math.round((1+v.x)*innerWidth*.5),y:Math.round((1-v.y)*innerHeight*.5),z:v.z};
  }
  function pick(x,y){
    v.set(x*2/innerWidth-1,1-y*2/innerHeight,.5).unproject(camera).sub(camera.position);
    return snowHit(camera.position,v);
  }
  return {reset,tick,replayAnchor,resize,draw,project,pick,heli,renderer,tracks,camera,crags};
}
