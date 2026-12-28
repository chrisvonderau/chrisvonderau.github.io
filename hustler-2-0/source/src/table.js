// Hustler 2.0 : the table, sixteen balls, the cue, the guides and the lamp.
import * as THREE from 'three';
import {clothGeo,woodGeo,ironGeo,pocketGeo,sightGeo,cueGeo,lampGeos,cueR,LAMP} from './table-geo.js';
import {VERT_DECL,VERT_SET,FRAG_DECL,LIGHTS,BALL_V,BALL_F,GUIDE_V,GUIDE_F,HAZE_V,HAZE_F} from './table-glsl.js';
const {PI,sin,cos,sqrt,abs,min,max,hypot,exp}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const LIN=h=>new THREE.Color(h);                                   // sRGB hex -> linear
export const CUES=[{id:'house',name:'The House Cue'},{id:'tug',name:'The Towline'},{id:'loretta',name:'Rhinestone Rose'},{id:'deacon',name:'The Quiet Deacon'},{id:'cobb',name:'The Long Haul'},{id:'inez',name:'Turquoise Theorem'},{id:'voss',name:'The Silver Lie'}];
export const CUE_LENGTH=1.4718;

// a warm dark room, used until a hall hands over its own picture
export function defaultEnv(w=512){const h=w/2,d=new Uint16Array(w*h*4),H=THREE.DataUtils.toHalfFloat;
  const g=(x,c,s)=>exp(-(((x-c)/s)**2)),lamps=[[.12,.56],[.20,.56],[.42,.56],[.50,.56],[.86,.56],[.93,.56]];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i+.5)/w,v=(j+.5)/h;let r,gg,b;const wall=smooth(.40,.47,v)*(1-smooth(.70,.78,v)),pan=.75+.25*Math.sign(sin(u*2*PI*22)),bot=1-smooth(.38,.46,v);
    r=.012+wall*.050*pan+bot*.022;gg=.007+wall*.022*pan+bot*.011;b=.005+wall*.010*pan+bot*.006;
    for(const[x,y]of lamps){const k=g(u,x,.006)*g(v,y,.016)*26+g(u,x,.035)*g(v,y,.09)*.42;r+=k;gg+=k*.52;b+=k*.19}
    if(u>.62&&u<.80&&v>.46&&v<.68){const fx=(u-.62)/.18*4%1,fy=(v-.46)/.22*3%1,m=fx<.09||fy<.07?0:1;r=.004+m*.05;gg=.004+m*.10;b=.004+m*.20;if(v<.53&&m){const s=max(0,sin(u*700)*sin(u*311+2))**6;r+=s*2.2;gg+=s*1.3;b+=s*.7}}
    const o=(j*w+i)*4;d[o]=H(r);d[o+1]=H(gg);d[o+2]=H(b);d[o+3]=H(1)}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.LinearSRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}

export function createTable(scene,{renderer,quality='high'}={}){
  const BPH=window.BPH,T=BPH.T,R=T.R,root=new THREE.Group();root.name='table';scene.add(root);
  const trash=[],keep=x=>(trash.push(x),x),aniso=min(renderer.capabilities.getMaxAnisotropy(),quality==='low'?4:16);
  // ---------- textures
  const jobs=[],loader=new THREE.TextureLoader();
  const tex=(n,{srgb=false,wrap=true,mip=true}={})=>{let ok;jobs.push(new Promise(r=>ok=r));const t=loader.load('assets/table/'+n+'.webp',()=>ok(),undefined,()=>{console.warn('table texture missing',n);ok()});
    t.flipY=false;t.wrapS=t.wrapT=wrap?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.anisotropy=aniso;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;if(!mip){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}return keep(t)};
  const tCloth=tex('cloth'),tWear=tex('wear',{wrap:false}),tDig=tex('digits',{wrap:false,mip:false}),tScuff=tex('scuff'),tWal=tex('walnut',{srgb:true}),tLea=tex('leather'),tFri=tex('frieze'),tMap=tex('maple',{srgb:true});
  // ---------- shared uniforms
  const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),V4=()=>new THREE.Vector4(0,0,0,0);
  const U={uLP:{value:LAMP.x.map(x=>V3(x,LAMP.y+.012,0))},uLC:{value:new THREE.Color(1,.87,.68).multiplyScalar(3.6)},uLR:{value:LAMP.R},
    uBall:{value:Array.from({length:16},V4)},uBCol:{value:BPH.BALL_COLORS.map((c,i)=>{const k=LIN(c);return V3(k.r,k.g,k.b).multiplyScalar(i===8?.55:.92)})},uCa:{value:V4()},uCb:{value:V4()},
    uPk:{value:T.pockets.map(p=>new THREE.Vector2(p.x,p.y))},uH:{value:new THREE.Vector2(T.hx,T.hy)}};
  // the eight Aramith colours, as resin rather than as screen colours
  [[0,'#e6dcc0'],[1,'#f0b000'],[2,'#0c2f96'],[3,'#ad120f'],[4,'#3f1a74'],[5,'#e4520c'],[6,'#06572c'],[7,'#5e1018'],[8,'#0b0b0c']].forEach(([i,c])=>{const k=LIN(c);U.uBCol.value[i].set(k.r,k.g,k.b);if(i&&i<8)U.uBCol.value[i+8].copy(U.uBCol.value[i])});
  const uCloth={value:LIN('#0b4549')},uWood={value:LIN('#3a1a0e')},uEnv={value:null},uEnvI={value:1},uEnvW={value:9},uT={value:0},uFade={value:1},uDk={value:0};
  const envMats=[];
  const patch=(m,uni,{vd='',vs='',fd='',swap=[]})=>{m.fog=false;envMats.push(m);const key='h2t'+envMats.length;m.customProgramCacheKey=()=>key;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,uni);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>'+VERT_DECL+vd).replace('#include <project_vertex>','#include <project_vertex>'+VERT_SET+vs);
      let f=s.fragmentShader.replace('#include <lights_fragment_begin>',LIGHTS).replace('#include <clipping_planes_pars_fragment>','#include <clipping_planes_pars_fragment>'+FRAG_DECL+fd);
      for(const[a,b]of swap)f=f.replace(a,b);s.fragmentShader=f};return keep(m)};
  // ---------- cloth
  const cloth=patch(new THREE.MeshStandardMaterial({roughness:.95,envMapIntensity:.55}),{tCloth:{value:tCloth},tWear:{value:tWear},uCloth},{vd:'attribute float aX;varying float vX;\n',vs:'vX=aX;\n',fd:`varying float vX;uniform sampler2D tCloth,tWear;uniform vec3 uCloth;vec3 wr;vec4 c1;`,swap:[
    ['#define STANDARD','#define STANDARD\n#define BOUNCE'],
    ['#include <map_fragment>',`
      c1=texture2D(tCloth,vTuv);vec4 c2=texture2D(tCloth,vTuv.yx*.37+.31),c3=texture2D(tCloth,vWP.xz*1.9+.17);
      wr=vX<.5?texture2D(tWear,vWP.xz/(2.*uH)+.5).rgb:vec3(.02,.0,.03);
      float fine=clamp(.5+(c1.b-.5)*2.7+(c2.b-.49)*.9,.04,1.7);float tone=.34+1.04*fine+(c3.b-.49)*.16;
      diffuseColor.rgb=uCloth*tone;
      vec3 lum=vec3(dot(uCloth,vec3(.25,.6,.15)));
      diffuseColor.rgb=mix(diffuseColor.rgb,(uCloth*1.25+lum*.45)*(.70+.6*fine),clamp(wr.g*.55,0.,.6));          // nap pressed flat by the balls
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.31,.42)*(.55+.9*fine),clamp(wr.r*.34,0.,.5));               // chalk
      diffuseColor.rgb*=1.-clamp((wr.b-.08)*1.05,0.,.9);
      float lint=smoothstep(.80,.93,texture2D(tCloth,vTuv.yx*.63+.13).b)*smoothstep(.60,.70,texture2D(tCloth,vWP.zx*1.37+.4).b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.27,.17),lint*.55*(1.-vX));
      if(vWP.y<-.0002)diffuseColor.rgb*=mix(1.,.35,clamp(-vWP.y/.02,0.,1.));`],
    ['#include <roughnessmap_fragment>','float roughnessFactor=mix(.96,.72,clamp(wr.g*.7,0.,.5));'],
    ['#include <normal_fragment_maps>',`{mat3 tf=tanFrame(-vViewPosition,normal,vTuv);vec2 n2=(c1.rg-.502)*2.;normal=normalize(tf*vec3(n2*mix(1.9,.9,clamp(wr.g,0.,1.)),1.));}`],
    ['#include <aomap_fragment>',`{ // the cushions overhang the bed
      vec2 dd=uH-abs(vWP.xz);float dn=min(dd.x,dd.y),co=vX<.5?mix(.42,1.,smoothstep(-.012,.045,dn)):mix(.55,1.,smoothstep(.0,.026,vWP.y));
      float a=lAO*co;reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a*.35;reflectedLight.directDiffuse*=mix(1.,co,.75)*mix(1.,lAO,.35);reflectedLight.directSpecular*=co*.8;
      vec3 V=normalize(cameraPosition-vWP),gn=inverseTransformDirection(nonPerturbedNormal,viewMatrix);float fz=pow(1.-sat1(dot(gn,V)),3.);
      reflectedLight.directDiffuse+=lampSum*uCloth*(fz*.16*(.5+c1.b))*a+lBleed*uCloth*lampSum*1.1*RECIPROCAL_PI; }`]]});
  const mCloth=new THREE.Mesh(keep(clothGeo(T)),cloth);
  // ---------- walnut
  const wood=patch(new THREE.MeshPhysicalMaterial({roughness:.42,clearcoat:.85,clearcoatRoughness:.15,envMapIntensity:1}),{tWal:{value:tWal},tFri:{value:tFri},tScuff:{value:tScuff}},{vd:'attribute vec3 aX;varying vec3 vX;\n',vs:'vX=aX;\n',fd:'varying vec3 vX;uniform sampler2D tWal,tFri,tScuff;vec3 wc,fr;float seam;',swap:[
    ['#define STANDARD','#define STANDARD\n#define CABINET'],
    ['#include <map_fragment>',`wc=texture2D(tWal,vTuv).rgb;wc=wc*wc*1.75+wc*.18;seam=1.;fr=vec3(.502,.502,.75);
      if(vWP.y>.043){vec2 q=abs(vWP.xz)-abs(uPk[0]);if(q.x>-.02&&q.y>-.02)seam=smoothstep(.0002,.0009,abs(q.x-q.y)*.7071);seam=min(seam,smoothstep(.0002,.0009,abs(vWP.x)));}
      if(vX.z>.5)fr=texture2D(tFri,vX.xy).rgb;
      diffuseColor.rgb=wc*seam*mix(1.,mix(.16,1.35,fr.b),vX.z);if(vWP.y>.0435)diffuseColor.rgb*=1.06;`],
    ['#include <roughnessmap_fragment>','float roughnessFactor=mix(.50,.36,clamp(wc.r*4.,0.,1.));'],
    ['#include <normal_fragment_maps>','if(vX.z>.5){mat3 tf=tanFrame(-vViewPosition,normal,vX.xy);normal=normalize(tf*vec3((fr.rg-.502)*2.,1.));}else{vec3 sc=texture2D(tScuff,vWP.xz*2.3+vWP.yy).rgb;normal=normalize(normal+vec3((sc.rg-.502)*.14,0.));}'],
    ['#include <clearcoat_normal_fragment_begin>','vec3 clearcoatNormal=vX.z>.5?normal:normalize(mix(nonPerturbedNormal,normal,.5));'],
    ['#include <aomap_fragment>',`{float a=vWP.y<-.03?mix(.30,1.,smoothstep(-.8,-.1,vWP.y))*mix(1.,.55,smoothstep(-.13,-.05,vWP.y)):1.;vec2 e=abs(vWP.xz)-uH;if(vWP.y>.02)a*=mix(.55,1.,smoothstep(.0495,.056,max(e.x,e.y)));a*=mix(1.,fr.b,vX.z);
      reflectedLight.indirectDiffuse*=a*lAO;reflectedLight.indirectSpecular*=a;clearcoatSpecularIndirect*=a*mix(1.,lAO,.7);}`]]});
  const mWood=new THREE.Mesh(keep(woodGeo(T)),wood);
  // ---------- castings, sights, leather and nets
  const brass=patch(new THREE.MeshStandardMaterial({color:0xc08a3e,metalness:1,roughness:.24,envMapIntensity:1.25}),{tScuff:{value:tScuff}},{fd:'uniform sampler2D tScuff;',swap:[
    ['#include <map_fragment>','vec3 sc=texture2D(tScuff,vWP.xz*6.+vWP.y*3.).rgb;diffuseColor.rgb*=.86+.25*sc.b;'],['#include <roughnessmap_fragment>','float roughnessFactor=roughness+.10*sc.b+.06*sin(vWP.x*61.+vWP.z*47.);'],['#include <normal_fragment_maps>','normal=normalize(normal+vec3((sc.rg-.502)*.35,0.));'],
    ['#include <aomap_fragment>',`{vec3 bv=normalize(vWP-cameraPosition),br=reflect(bv,inverseTransformDirection(normal,viewMatrix));float k=vWP.y<.044?.45:1.;reflectedLight.indirectSpecular*=k;
      vec3 near=mix(lampSum*vec3(.085,.045,.024),uLC*.085,smoothstep(-.15,.85,br.y));reflectedLight.indirectSpecular+=material.specularColor*near*k;}`]]});
  const mIron=new THREE.Mesh(keep(ironGeo(T)),brass);
  const pearl=patch(new THREE.MeshPhysicalMaterial({roughness:.28,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.1}),{tLea:{value:tLea}},{vd:'attribute vec2 aX;varying vec2 vX;\n',vs:'vX=aX;\n',fd:'varying vec2 vX;uniform sampler2D tLea;',swap:[
    ['#include <map_fragment>',`float w=textureLod(tLea,vTuv*.30+vX.x*3.1,3.).b*7.+textureLod(tLea,vTuv.yx*.13,4.).b*9.;vec3 vv=normalize(cameraPosition-vWP);float ph=w+dot(vv,vec3(3.1,1.7,2.3))*1.4;vec3 ir=.5+.5*cos(ph*2.2+vec3(0.,1.9,3.9));
      diffuseColor.rgb=vX.y>.5?vec3(.012,.008,.006):mix(vec3(.80,.77,.70),ir,.24)*(.74+.26*sin(w*3.+vX.x*40.));`]]});
  const mSight=new THREE.Mesh(keep(sightGeo(T)),pearl);
  const leather=patch(new THREE.MeshStandardMaterial({roughness:.55,side:THREE.DoubleSide,envMapIntensity:.5}),{tLea:{value:tLea}},{vd:'attribute vec4 aX;varying vec4 vX;\n',vs:'vX=aX;\n',fd:'varying vec4 vX;uniform sampler2D tLea;vec3 lt;',swap:[
    ['#define STANDARD','#define STANDARD\n#define POCKET'],
    ['#include <map_fragment>',`lt=texture2D(tLea,vTuv).rgb;diffuseColor.rgb=vX.rgb;
      if(vX.a<.5){diffuseColor.rgb*=.5+lt.b;float sy=min(abs(vWP.y+.066),abs(vWP.y+.030));float st=(1.-smoothstep(.0006,.0011,sy))*smoothstep(.25,.4,abs(fract(vTuv.x*30.)-.5)*2.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.36,.20),st*.8);}
      else if(vX.a<1.5){float tw=sin(vTuv.x*26.+vTuv.y*6.2832);diffuseColor.rgb*=.62+.38*tw;}`],
    ['#include <roughnessmap_fragment>','float roughnessFactor=vX.a<.5?mix(.62,.42,lt.b):.95;'],
    ['#include <normal_fragment_maps>','if(vX.a<.5){mat3 tf=tanFrame(-vViewPosition,normal,vTuv);normal=normalize(tf*vec3((lt.rg-.502)*1.6,1.));}'],
    ['#include <aomap_fragment>','{float a=exp(min(vWP.y,0.)*9.)*(vWP.y>0.?.8:.75);reflectedLight.directDiffuse+=material.diffuseColor*uLC*.050*exp(min(vWP.y,0.)*5.);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a*a*.6;}']]});
  const mPock=new THREE.Mesh(keep(pocketGeo(T)),leather);
  for(const m of[mCloth,mWood,mIron,mPock,mSight]){m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m)}
  // soft dark pool on the floor beneath the cabinet
  const sh=new THREE.Mesh(keep(new THREE.PlaneGeometry(3.7,2.55).rotateX(-PI/2)),keep(new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,blending:THREE.MultiplyBlending,premultipliedAlpha:true,vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;void main(){vec2 d=max(abs(p)-vec2(.85,.32),0.);float s=1.-smoothstep(0.,.92,length(d));gl_FragColor=vec4(vec3(1.-.72*s*s),1.);}'})));
  sh.position.y=-.786;sh.renderOrder=-1;root.add(sh);

  // ---------- balls
  const bg=keep(new THREE.InstancedBufferGeometry()),sph=new THREE.SphereGeometry(1,64,40);bg.index=sph.index;bg.setAttribute('position',sph.attributes.position);
  const iP=new THREE.InstancedBufferAttribute(new Float32Array(64),4),iQ=new THREE.InstancedBufferAttribute(new Float32Array(64),4),iF=new THREE.InstancedBufferAttribute(new Float32Array(32),2);
  for(const a of[iP,iQ,iF])a.setUsage(THREE.DynamicDrawUsage);bg.setAttribute('iP',iP);bg.setAttribute('iQ',iQ);bg.setAttribute('iF',iF);
  const ballMat=keep(new THREE.ShaderMaterial({defines:{RAD:R.toFixed(6)},uniforms:{...U,tDig:{value:tDig},tScuff:{value:tScuff},uCloth,uWood,uEnv,uEnvI,uEnvW,uFrame:{value:new THREE.Vector4(T.frame.x1,T.frame.y1,0,0)}},vertexShader:BALL_V,fragmentShader:BALL_F}));
  const mBalls=new THREE.Mesh(bg,ballMat);mBalls.frustumCulled=false;root.add(mBalls);

  // ---------- cue
  const cueU={tC:{value:null},tM:{value:null},tMap:{value:tMap},tCloth:{value:tCloth},uCloth},cueTex={};
  const cueMat=patch(new THREE.MeshPhysicalMaterial({roughness:.4,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:1.1}),cueU,{vd:'attribute float aX;varying float vX;\n',vs:'vX=aX;\n',fd:'varying float vX;uniform sampler2D tC,tM,tMap,tCloth;uniform vec3 uCloth;vec3 cm;float ccK;',swap:[
    ['#define STANDARD','#define STANDARD\n#define NOCUE\n#define BOUNCE'],
    ['#include <map_fragment>',`float s=vX;vec2 cu=vec2(vTuv.x,s);cm=vec3(0.,.30,0.);ccK=1.;vec3 cc;float fw=fwidth(s)*.7+1e-5;
      if(s>.70){vec2 q=vec2(cu.x,(s-.70)/.77);vec2 gx=dFdx(q),gy=dFdy(q);if(abs(gx.x)>.5)gx.x-=sign(gx.x);if(abs(gy.x)>.5)gy.x-=sign(gy.x);cc=textureGrad(tC,q,gx,gy).rgb;cm=textureGrad(tM,q,gx,gy).rgb;ccK=1.-smoothstep(.35,.55,cm.g);}
      else{vec3 mp=texture2D(tMap,vec2(vTuv.x*1.0,s*2.3)).rgb;float gr=texture2D(tMap,vec2(vTuv.x*2.,s*.9+.3)).g;cc=mix(vec3(.66,.485,.285),mp,.20);cc*=(1.+(gr/.428-1.)*1.8)*(1.+(mp.g/.428-1.)*1.6);
        cc=mix(cc,cc*vec3(.62,.74,.95),.30*exp(-max(s-.034,0.)*9.));cc=mix(cc,cc*.86,smoothstep(.40,.70,s)*.5);
        vec3 fe=vec3(.80,.745,.62)*(1.-.18*exp(-(s-.0094)*160.));cc=mix(fe,cc,smoothstep(.034-fw,.034+fw,s));cc*=1.-.55*(1.-smoothstep(.0004,.0004+fw,abs(s-.034)));
        if(s<.0094){float r=texture2D(tCloth,vWP.xz*7.+vWP.yy*5.+vTuv*.11).b,r2=texture2D(tCloth,vTuv*vec2(.5,2.)+s*20.).b;vec3 ch=mix(vec3(.030,.115,.28),vec3(.16,.34,.58),clamp(r*.9+r2*.5-.15,0.,1.));vec3 le=vec3(.10,.055,.03)*(.6+.8*r);cc=mix(ch,mix(le,ch,.45*r2),smoothstep(.0048,.0066,s));cc*=1.-.6*smoothstep(.0088,.0094,s);cm=vec3(0.,.97,0.);ccK=0.;}
        else if(s<.034)cm.g=.25;}
      diffuseColor.rgb=cc;`],
    ['#include <roughnessmap_fragment>','float roughnessFactor=clamp(cm.g,.06,1.);'],['#include <metalnessmap_fragment>','float metalnessFactor=cm.r;'],
    ['#include <normal_fragment_maps>','if(vX<.0094){vec4 g=texture2D(tCloth,vWP.xz*7.+vWP.yy*5.);normal=normalize(normal+vec3(g.rg-.5,0.)*1.0);}else if(cm.b>.2){vec2 g=fract(sin(floor(vec2(vTuv.x*60.,vX*420.))*mat2(12.9,78.2,37.7,4.1))*4375.5)-.5;normal=normalize(normal+vec3(g,0.)*1.3*cm.b);}'],
    ['#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.clearcoat*=ccK;'],
    ['#include <aomap_fragment>','{vec3 br=reflect(normalize(vWP-cameraPosition),inverseTransformDirection(normal,viewMatrix));reflectedLight.indirectSpecular+=material.specularColor*metalnessFactor*mix(lampSum*.05,uLC*(.06+.10*cm.b),smoothstep(-.2,.7,br.y));}']]});
  const cue=new THREE.Mesh(keep(cueGeo()),cueMat);cue.frustumCulled=false;cue.visible=false;root.add(cue);
  let cueId='';
  function setCue(id){if(!CUES.some(c=>c.id===id))id='house';if(id===cueId)return;cueId=id;const c=cueTex[id]||(cueTex[id]=[tex('cue_'+id,{srgb:true}),tex('cue_'+id+'_m')]);for(const t of c){t.wrapT=THREE.ClampToEdgeWrapping}cueU.tC.value=c[0];cueU.tM.value=c[1]}
  setCue('house');

  // ---------- guides (one instanced draw)
  const GN=20,gg=keep(new THREE.InstancedBufferGeometry());gg.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));gg.setIndex([0,2,1,0,3,2]);
  const iA=new THREE.InstancedBufferAttribute(new Float32Array(GN*4),4),iB=new THREE.InstancedBufferAttribute(new Float32Array(GN*4),4),iC=new THREE.InstancedBufferAttribute(new Float32Array(GN*4),4);for(const a of[iA,iB,iC])a.setUsage(THREE.DynamicDrawUsage);gg.setAttribute('iA',iA);gg.setAttribute('iB',iB);gg.setAttribute('iC',iC);
  const gm=new THREE.Mesh(gg,keep(new THREE.ShaderMaterial({uniforms:{uT,uDk},vertexShader:GUIDE_V,fragmentShader:GUIDE_F,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:THREE.DoubleSide})));gm.frustumCulled=false;gm.renderOrder=4;gm.visible=false;root.add(gm);
  let gn=0;const put=(a,b,c,al)=>{if(gn>=GN)return;iA.setXYZW(gn,...a);iB.setXYZW(gn,...b);iC.setXYZW(gn,c.r,c.g,c.b,al);gn++};
  const seg=(x0,y0,x1,y1,w,c,al,flow=0)=>{if(hypot(x1-x0,y1-y0)>2e-3)put([x0,y0,x1,y1],[w,0,.0011,flow],c,al)};
  const ring=(x,y,r,w,c,al,fill=0,z=.0014)=>put([x,y,r,0],[w,1,z,fill],c,al);
  const K={cue:new THREE.Color(1.0,.95,.86),obj:new THREE.Color(1.25,.66,.14),drop:new THREE.Color(.20,1.12,.34),carom:new THREE.Color(.28,.62,1.15),stop:new THREE.Color(.16,1.08,.66),bad:new THREE.Color(1.5,.12,.05),gold:new THREE.Color(1.2,.70,.18),chalk:new THREE.Color(1,.95,.85)};
  const ghost=new THREE.Mesh(keep(new THREE.SphereGeometry(R,40,24)),keep(new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:{value:new THREE.Color(1,.98,.92)}},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;uniform vec3 uC;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(uC,.07+.46*pow(f,2.4));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})));
  ghost.renderOrder=5;ghost.visible=false;root.add(ghost);
  const chev=new THREE.Mesh(keep(new THREE.OctahedronGeometry(.017,0)),keep(new THREE.MeshBasicMaterial({color:K.gold,fog:false})));chev.visible=false;root.add(chev);

  // ---------- lamp
  const lampG=new THREE.Group();lampG.name='lamp';const L=lampGeos();keep(L.glass);keep(L.inner);keep(L.brass);
  const uK={value:1};
  const glassM=keep(new THREE.MeshPhysicalMaterial({color:0x06301c,roughness:.22,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.3,emissive:0x0b5a2c,emissiveIntensity:.55}));glassM.fog=false;envMats.push(glassM);
  const lampBrass=keep(new THREE.MeshStandardMaterial({color:0xc58f42,metalness:1,roughness:.22,envMapIntensity:1.9,emissive:0x2a1402,emissiveIntensity:.35}));lampBrass.fog=false;envMats.push(lampBrass);
  const innerM=keep(new THREE.ShaderMaterial({uniforms:{uLC:U.uLC,uK,uFade},vertexShader:'attribute float aX;varying float a;varying vec3 n,v;void main(){a=aX;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying float a;varying vec3 n,v;uniform vec3 uLC;uniform float uFade;void main(){vec3 c;if(a>1.5){float f=abs(dot(normalize(n),normalize(v)));c=uLC*vec3(1.,1.08,1.25)*(3.2+5.*f*f);}else{float g=exp(-pow((a-.28)*2.4,2.));c=uLC*vec3(1.,.93,.80)*(.17+.62*g)*(1.-.35*smoothstep(.9,1.,a));}gl_FragColor=vec4(c,uFade);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  const lamps=[new THREE.Mesh(L.glass,glassM),new THREE.Mesh(L.inner,innerM),new THREE.Mesh(L.brass,lampBrass)];lamps.forEach(m=>{m.matrixAutoUpdate=false;lampG.add(m)});root.add(lampG);
  const HT=LAMP.y-.002,hz=keep(new THREE.InstancedBufferGeometry()),cone=new THREE.CylinderGeometry(LAMP.R*.94,.55,HT,28,1).translate(0,-HT/2,0);hz.index=cone.index;hz.setAttribute('position',cone.attributes.position);hz.setAttribute('iL',new THREE.InstancedBufferAttribute(new Float32Array(LAMP.x.flatMap(x=>[x,LAMP.y,0])),3));hz.instanceCount=3;
  const hazeM=keep(new THREE.ShaderMaterial({uniforms:{uLC:U.uLC,uK:{value:.0055},uT,uR0:{value:LAMP.R*.94},uR1:{value:.55},uHt:{value:HT}},vertexShader:HAZE_V,fragmentShader:HAZE_F,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide}));
  const haze=new THREE.Mesh(hz,hazeM);haze.frustumCulled=false;haze.renderOrder=6;root.add(haze);
  // the one real light: warms people and floor, and throws their shadows (the table's own surfaces use the traced lamps)
  const spot=new THREE.SpotLight(0xffd0a0,8,0,1.18,.85,2);spot.position.set(0,LAMP.y+.03,0);spot.target.position.set(0,-.8,0);spot.shadow.camera.near=.12;spot.shadow.camera.far=5;spot.shadow.bias=-.0012;spot.shadow.normalBias=.012;spot.shadow.radius=5;root.add(spot,spot.target);
  const blockM=keep(new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));const block=new THREE.Mesh(keep(new THREE.BoxGeometry(T.frame.x1*2-.03,.13,T.frame.y1*2-.03)),blockM);block.position.y=-.115;block.castShadow=true;root.add(block);

  // ---------- chalk
  const PN=56,pg=keep(new THREE.InstancedBufferGeometry());pg.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));pg.setIndex([0,1,2,0,2,3]);const pA=new THREE.InstancedBufferAttribute(new Float32Array(PN*4),4),pB=new THREE.InstancedBufferAttribute(new Float32Array(PN*2),2);pA.setUsage(THREE.DynamicDrawUsage);pB.setUsage(THREE.DynamicDrawUsage);pg.setAttribute('iA',pA);pg.setAttribute('iB',pB);
  const puffM=new THREE.Mesh(pg,keep(new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'attribute vec4 iA;attribute vec2 iB;varying vec2 p,q;void main(){p=position.xy;q=iB;float a=iB.y*6.;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));vec4 m=viewMatrix*vec4(iA.xyz,1.);m.xy+=r*position.xy*iA.w;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec2 p,q;float h(vec2 v){return fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);}float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float r=length(p);float a=smoothstep(1.,.1,r)*(.35+.95*n(p*2.3+q.y*37.)*n(p*5.+q.y*11.)*1.6)*q.x;gl_FragColor=vec4(vec3(.40,.46,.53),a*.8);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})));puffM.frustumCulled=false;puffM.renderOrder=7;puffM.visible=false;root.add(puffM);
  const dust=[];
  function puff(x,y,power=1){power=clamp(power,0,1);const n=Math.round((quality==='low'?6:10)+16*power);for(let i=0;i<n;i++){if(dust.length>=PN)dust.shift();const a=Math.random()*2*PI,e=Math.random(),s=(.08+.5*power)*(.3+Math.random());dust.push({x:x+cos(a)*.004,y:R*1.2+e*.006,z:y+sin(a)*.004,vx:cos(a)*s*.55,vy:.05+e*s*.7,vz:sin(a)*s*.55,r:.004+Math.random()*.006,g:.035+.05*Math.random(),t:0,l:.55+Math.random()*.9,a:.20+.26*power,s:Math.random()})}}
  function stepDust(dt){let n=0;for(let i=dust.length-1;i>=0;i--){const d=dust[i];d.t+=dt;if(d.t>=d.l){dust.splice(i,1);continue}const k=exp(-dt*4.2);d.vx*=k;d.vz*=k;d.vy=d.vy*k-.035*dt;d.x+=d.vx*dt;d.y=max(.004,d.y+d.vy*dt);d.z+=d.vz*dt}
    for(const d of dust){const u=d.t/d.l;pA.setXYZW(n,d.x,d.y,d.z,d.r+d.g*sqrt(u));pB.setXY(n,d.a*min(1,u*14)*(1-u)**1.6,d.s);n++}pg.instanceCount=n;puffM.visible=n>0;if(n){pA.needsUpdate=pB.needsUpdate=true}}

  // ---------- balls: positions, sinking, nets
  const nets=T.pockets.map(()=>[]);
  // resting places inside a net, lowest first (each new ball sits in the hollow left by the ones below)
  const REST=[[-.012,-.1440],[.0225,-.1125],[-.0225,-.0790],[.0225,-.0450]].map(([o,y],i)=>[o,y,i]);
  const from=new Map(),tq=new THREE.Quaternion(),tq2=new THREE.Quaternion(),ax=V3();
  function balls(G){let n=0;const bs=G.balls||[];for(const v of U.uBall.value)v.w=0;
    for(const l of nets)for(let i=l.length-1;i>=0;i--){const b=bs[l[i]];if(!b||b.onTable||!b.pocketed||b.pocketId<0||nets[b.pocketId]!==l||(l[i]===0&&G.mode==='place'))l.splice(i,1)}
    for(let i=0;i<bs.length&&i<16;i++){const b=bs[i];if(!b)continue;const id=b.id??i;let x=b.x,z=b.y,y=R,show=!!b.onTable,pock=0,tint=0;
      if(id===0&&G.mode==='place'&&G.place){x=G.place.x;z=G.place.y;show=true;tint=G.place.valid===false?.55:0}
      else if(!b.onTable&&b.pocketed&&b.pocketId>=0){const p=T.pockets[b.pocketId],l=nets[b.pocketId],s=clamp(b.sink??1,0,1);let k=l.indexOf(id);if(k<0){l.push(id);k=l.length-1;from.set(id,[b.x,b.y])}
        if(k<REST.length||s<.98){const f=from.get(id)||[p.x,p.y],[o,ry]=REST[min(k,REST.length-1)],a=b.pocketId*1.9+.6,tx=p.x+cos(a)*o,tz=p.y+sin(a)*o,tt=s*.35,fall=R-4.905*(tt*1.45)**2,land=sqrt((R-ry)/4.905)/1.45/.35,u=s/land;
          y=u<1?fall:ry+abs(sin((s-land)/(1-land+1e-6)*PI))*.016*(1-s)-.010*sin(min(1,(s-land)/(1-land+1e-6))*PI)*(1-s);const m=smooth(0,.8,u);x=lerp(f[0],tx,m);z=lerp(f[1],tz,m);y=max(y,ry-.012);show=true;pock=y<.012?1:0}}
      if(!show||!isFinite(x)||!isFinite(z))continue;
      iP.setXYZW(n,x,y,z,id);const q=b.q;if(q)tq.set(-q[1],-q[3],-q[2],q[0]);else tq.identity();
      if(!b.onTable&&b.pocketed&&!(id===0&&G.mode==='place')){ax.set(sin(id*2.1),.3,cos(id*1.7)).normalize();tq.premultiply(tq2.setFromAxisAngle(ax,clamp(b.sink??1,0,1)*2.6))}
      iQ.setXYZW(n,tq.x,tq.y,tq.z,tq.w);iF.setXY(n,pock,tint);U.uBall.value[id].set(x,y,z,pock?0:R);n++}
    bg.instanceCount=n;mBalls.visible=n>0;iP.needsUpdate=iQ.needsUpdate=iF.needsUpdate=true}

  // ---------- cue pose
  const pose={visible:false,tip:V3(),dir:V3(1,0,0),elev:.09,angle:0,length:CUE_LENGTH},cs={gap:.03,gap0:.03,was:0,elev:.09,x:0,y:0,sx:0,sy:0,a:0,init:false},UP=V3(0,1,0),dn=V3();
  function clearance(G,tx,ty,tz,ca,sa){let e=.075;const at=(s,h)=>{e=max(e,Math.atan2(h-tz,max(s,.012)))};
    // rails: from where the stick crosses the nose until it leaves the frame
    const bx=-ca,by=-sa,out=(hx,hy)=>min(bx>1e-6?(hx-tx)/bx:bx<-1e-6?(-hx-tx)/bx:9,by>1e-6?(hy-ty)/by:by<-1e-6?(-hy-ty)/by:9),s0=max(0,out(T.hx,T.hy)),s1=max(0,out(T.frame.x1,T.frame.y1));
    if(s0<CUE_LENGTH){at(s0,T.railTopZ+.004+cueR(s0));at(min(s1,CUE_LENGTH),T.railWoodZ+.007+cueR(min(s1,CUE_LENGTH)))}
    for(const b of G.balls||[]){if(!b||!b.onTable||(b.id===0))continue;const dx=b.x-tx,dy=b.y-ty,s=dx*bx+dy*by;if(s<-.01||s>CUE_LENGTH)continue;const lat=abs(dx*by-dy*bx),rr=R+cueR(max(s,0))+.003;if(lat<rr)at(max(s,.03),R+sqrt(rr*rr-lat*lat))}
    return min(e,.62)}
  // how steep the cue must be for the shot being aimed; the aiming camera rises with it
  function cueRise(G){const c=G.balls&&G.balls[0];if(!c||!c.onTable)return .075;const aim=G.aim||{},a=(G.line!=null?G.line:+aim.angle)||0,ca=cos(a),sn=sin(a),ox=clamp(+aim.spinX||0,-1,1)*.5*R,oz=clamp(+aim.spinY||0,-1,1)*.5*R,d=sqrt(max(0,R*R-ox*ox-oz*oz))+.015;return clearance(G,c.x-sn*ox-ca*d,c.y+ca*ox-sn*d,R+oz,ca,sn)}
  function cues(G,dt,t){const c=G.balls&&G.balls[0],sa=G.strikeAnim||0,aim=G.aim||{};if(G.cue)setCue(G.cue);
    const show=(G.mode==='aim'||G.mode==='cpu-shoot')&&!G.replaying&&c&&c.onTable,strike=sa>.04&&!G.replaying&&(G.mode==='rolling'||show);
    if(sa>cs.was+.3)cs.gap0=cs.gap;cs.was=sa;if(G.hideCue||!show&&!strike){pose.visible=cue.visible=false;U.uCa.value.w=0;cs.init=false;return}
    if(!strike){cs.a=(G.line!=null?G.line:+aim.angle)||0;cs.sx=clamp(+aim.spinX||0,-1,1);cs.sy=clamp(+aim.spinY||0,-1,1);cs.x=c.x;cs.y=c.y;cs.gap=.015+clamp(+aim.stroke||0,0,1)*.2+(G.mode==='aim'&&!aim.stroke?.0018*sin(t*2.1):0)}
    let gap=cs.gap;if(strike){const k=clamp((1-sa)/.22,0,1),m=clamp((1-sa-.22)/.5,0,1);gap=lerp(lerp(cs.gap0,-.004,k*k),-.115,1-(1-m)**2.2);if(k<1)gap=lerp(cs.gap0,-.004,k*k)}
    const ca=cos(cs.a),sn=sin(cs.a),ox=cs.sx*.5*R,oz=cs.sy*.5*R,dep=sqrt(max(0,R*R-ox*ox-oz*oz)),bx=cs.x-sn*ox,by=cs.y+ca*ox,tz=R+oz;
    const want=clearance(G,bx-ca*(dep+.015),by-sn*(dep+.015),tz,ca,sn);cs.elev=cs.init?cs.elev+(want-cs.elev)*(1-exp(-dt*14)):want;cs.init=true;
    const ce=cos(cs.elev),se=sin(cs.elev);dn.set(-ca*ce,se,-sn*ce);cue.position.set(bx,tz,by).addScaledVector(dn,dep+gap);cue.position.y=max(cue.position.y,.0075);cue.quaternion.setFromUnitVectors(UP,dn);cue.visible=true;
    pose.visible=true;pose.tip.copy(cue.position);pose.dir.copy(dn);pose.elev=cs.elev;pose.angle=cs.a;
    U.uCa.value.set(cue.position.x,cue.position.y,cue.position.z,.0063);dn.multiplyScalar(CUE_LENGTH).add(cue.position);U.uCb.value.set(dn.x,dn.y,dn.z,.0146)}

  // ---------- guides: the same information as Byrnes Pool Hall's updateGuide()
  const unit=(v,ox,oy)=>{if(!v)return null;const l=hypot(v.x,v.y);if(abs(l-1)<.02)return v;const dx=v.x-ox,dy=v.y-oy,d=hypot(dx,dy)||1;return{x:dx/d,y:dy/d}};
  function guides(G,t){gn=0;ghost.visible=chev.visible=false;const mode=G.mode,full=G.guide==='full',c=G.balls&&G.balls[0],live=mode==='aim'||mode==='place';
    if(mode==='place'&&G.place){if(G.place.kitchen)put([-T.hx,-T.hy,T.headX,T.hy],[0,2,.0009,0],K.chalk,.06);const ok=G.place.valid!==false;ring(G.place.x,G.place.y,R*(1.42+.05*sin(t*3.2)),.0013,ok?K.stop:K.bad,.9,.10)}
    const cp=G.callPocket;if(live&&cp&&cp.needed&&cp.pocket>=0){const p=T.pockets[cp.pocket],s=1+.035*sin(t*4);ring(p.x,p.y,.083*s,.0022,K.gold,.95,.06,.0535);chev.visible=true;chev.position.set(p.x,.125+.010*sin(t*2.6),p.y);chev.scale.set(.9,1.7,.9);chev.rotation.y=t*1.3}
    if(full&&live&&G.state?.nine){let id=-1;try{id=BPH.Rules.legalTargets(G.state,G.activePlayer,G.balls)[0]}catch{}if(id==null||id<0)id=(G.balls.find((b,i)=>i&&b&&b.onTable)||{}).id??-1;const b=G.balls[id];if(b&&b.onTable)ring(b.x,b.y,.0405*(1+.045*sin(t*3)),.0015,K.gold,.85)}
    if(full&&mode==='aim'&&c&&c.onTable){const P=G.preview,ro=G.readout,bad=!!(ro&&ro.scratch)||!!(P&&P.cuePocket>=0),a=(G.line??G.aim?.angle)||0,ca=cos(a),sa=sin(a);
      if(ro&&!ro.scratch)ring(ro.x,ro.y,R*1.08,.0021,K.stop,.92,.10);
      const w=.0017,CL=P&&P.cuePocket>=0?K.bad:K.cue;
      if(P&&P.cuePath&&P.cuePath.length>=2){for(let i=0;i<P.cuePath.length-1;i++){let p0=P.cuePath[i],p1=P.cuePath[i+1];if(i===0)p0={x:c.x+ca*R*1.15,y:c.y+sa*R*1.15};
          if(i===0&&P.ghost){const dx=p1.x-p0.x,dy=p1.y-p0.y,d=hypot(dx,dy);if(d>R)p1={x:p1.x-dx/d*R,y:p1.y-dy/d*R};else continue}seg(p0.x,p0.y,p1.x,p1.y,w,CL,i===0?.86:.5,i===0?-1:0)}}
      else{const hx=T.hx-R,hy=T.hy-R,tx=ca>0?(hx-c.x)/ca:ca<0?(-hx-c.x)/ca:9,ty=sa>0?(hy-c.y)/sa:sa<0?(-hy-c.y)/sa:9,l=max(.05,min(tx,ty));seg(c.x+ca*R*1.15,c.y+sa*R*1.15,c.x+ca*l,c.y+sa*l,w,K.cue,.8,-1)}
      if(P&&P.ghost){const gx=P.ghost.x,gy=P.ghost.y,ob=P.hitId>=0&&G.balls[P.hitId],od=unit(P.objDir,ob?ob.x:gx,ob?ob.y:gy);ghost.visible=true;ghost.position.set(gx,R,gy);ring(gx,gy,R*.98,.0009,K.cue,.75);
        if(ob&&od){let l=.9;if(P.objEnd)l=min(l,hypot(P.objEnd.x-ob.x,P.objEnd.y-ob.y)+R);const drop=P.objPocket>=0;seg(ob.x+od.x*R*1.1,ob.y+od.y*R*1.1,ob.x+od.x*l,ob.y+od.y*l,.0021,drop?K.drop:K.obj,.92,1)}
        const cd=unit(P.cueAfter,gx,gy);if(cd)seg(gx+cd.x*R*1.15,gy+cd.y*R*1.15,gx+cd.x*.42,gy+cd.y*.42,.0014,bad?K.bad:K.carom,bad?.95:.66)}
      else if(P&&P.hitCushion)ring(P.hitCushion.x,P.hitCushion.y,R*.98,.0010,K.obj,.8);
      if(bad){let p=P&&P.cuePocket>=0?T.pockets[P.cuePocket]:null;if(!p&&ro){let m=.2;for(const q of T.pockets){const d=hypot(q.x-ro.x,q.y-ro.y);if(d<m){m=d;p=q}}}if(p)ring(p.x,p.y,.083*(1+.05*sin(t*6)),.0028,K.bad,.95,.10,.0535)}}
    gg.instanceCount=gn;gm.visible=gn>0;if(gn)iA.needsUpdate=iB.needsUpdate=iC.needsUpdate=true}

  // ---------- lamp fade
  let fade=1,fadeSet=-1;
  function lampFade(cam,dt){let f=1;if(cam){const p=cam.position,near=Math.min(...LAMP.x.map(x=>hypot(p.x-x,p.z,p.y-LAMP.y-.06)));f=(1-smooth(.76,.85,p.y))*smooth(.24,.42,near);if(cam.isOrthographicCamera)f=0}
    fade=dt>0&&dt<.5?fade+(f-fade)*(1-exp(-dt*9)):f;if(fade<.004)fade=0;if(fade>.996)fade=1;if(fade===fadeSet)return;fadeSet=fade;uFade.value=fade;lampG.visible=fade>0;haze.visible=fade>0&&quality!=='low';hazeM.uniforms.uK.value=.0055*fade;
    for(const m of[glassM,innerM,lampBrass]){m.opacity=fade;const tr=fade<1;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true}}}

  // ---------- outside
  let ownEnv=null;
  function setEnv(tx,intensity=1){if(!tx)tx=ownEnv||(ownEnv=keep(defaultEnv()));tx.mapping=THREE.EquirectangularReflectionMapping;const w=tx.image?.width||512;
    if(!tx.generateMipmaps&&!(tx.mipmaps&&tx.mipmaps.length>1)&&!tx.isCompressedTexture&&!tx.isRenderTargetTexture){tx.generateMipmaps=true;tx.minFilter=THREE.LinearMipmapLinearFilter;tx.magFilter=THREE.LinearFilter;tx.needsUpdate=true}
    uEnv.value=tx;uEnvI.value=intensity;uEnvW.value=Math.log2(w);for(const m of envMats){m.envMap=tx;m._ei??=m.envMapIntensity;m.envMapIntensity=m._ei*intensity}}
  function setCloth(h){const c=uCloth.value.set(h),l=.2126*c.r+.7152*c.g+.0722*c.b;   // pale cloths would burn out under the lamps: hold them to a real cloth's reflectance
    if(l>.13)c.multiplyScalar((.13+(l-.13)*.30)/l);uDk.value=smooth(.09,.16,.2126*c.r+.7152*c.g+.0722*c.b)}
  function setLamp({color='#fff0d8',intensity=1}={}){const c=LIN(color),m=max(c.r,c.g,c.b)||1;U.uLC.value.setRGB(c.r/m,c.g/m,c.b/m).multiplyScalar(3.6*intensity);spot.color.setRGB(c.r/m,c.g/m,c.b/m);spot.intensity=8*intensity;lampG.visible=fade>0&&intensity>.02}
  function setQuality(q){quality=q;const hq=q!=='low';if(!!ballMat.defines.HQ!==hq){if(hq)ballMat.defines.HQ=1;else delete ballMat.defines.HQ;ballMat.needsUpdate=true}
    spot.castShadow=hq;const s=q==='high'?1024:512;if(spot.shadow.mapSize.x!==s){spot.shadow.mapSize.set(s,s);spot.shadow.map?.dispose();spot.shadow.map=null}if(hq){renderer.shadowMap.enabled=true}fadeSet=-1}
  setEnv(null);setLamp();setQuality(quality);
  const api={root,cues:CUES,cuePose:pose,cueRise,lampGroup:lampG,spot,setCloth,setCue,setEnv,setLamp,setQuality,puff,
    setCasting(k){brass.color.set(k==='black'?0x1b1a1c:0xc08a3e);brass.roughness=k==='black'?.42:.24},
    ready:null,
    update(G,dt=0,t=0,camera){uT.value=t%1000;balls(G);cues(G,dt,t);guides(G,t);lampFade(camera,dt);if(dust.length||puffM.visible)stepDust(dt)},
    dispose(){scene.remove(root);for(const x of trash)x.dispose?.();spot.shadow.map?.dispose()}};
  api.ready=Promise.all(jobs).then(()=>api);
  return api}
