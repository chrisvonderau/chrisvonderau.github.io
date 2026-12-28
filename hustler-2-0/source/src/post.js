// Hustler 2.0 picture finish: multisampled HDR scene, bloom, close-up depth of field, filmic curve, warm shadows, vignette, grain.
import * as THREE from 'three';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const mat=(fs,un,d={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'precision highp float;varying vec2 u;\n'+fs,uniforms:un,defines:d,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending});
export function createPost(renderer,quality='high'){
  let q=quality,W=2,H=2,D=1,time=0,scn=null,low=false;const levels=[];
  const quad=new THREE.Mesh(new THREE.BufferGeometry()),cam=new THREE.Camera(),sc=new THREE.Scene();quad.geometry.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));quad.geometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));quad.frustumCulled=false;sc.add(quad);
  const px=()=>({value:new THREE.Vector2()}),tx=()=>({value:null});
  // 13-tap downsample; the first one also keeps single hot pixels from flickering
  const mDown=mat(`uniform sampler2D t;uniform vec2 p;uniform float first;vec3 s(vec2 o){return min(texture2D(t,u+o*p).rgb,vec3(60.));}float w(vec3 c){return first>.5?1./(1.+max(c.r,max(c.g,c.b))):1.;}
    void main(){vec3 a=s(vec2(-2,-2)),b=s(vec2(0,-2)),c=s(vec2(2,-2)),d=s(vec2(-2,0)),e=s(vec2(0)),f=s(vec2(2,0)),g=s(vec2(-2,2)),h=s(vec2(0,2)),i=s(vec2(2,2)),j=s(vec2(-1,-1)),k=s(vec2(1,-1)),l=s(vec2(-1,1)),m=s(vec2(1,1));
    vec3 A=(j+k+l+m)*.25,B=(a+b+d+e)*.25,C=(b+c+e+f)*.25,E=(d+e+g+h)*.25,F=(e+f+h+i)*.25;float wa=.5*w(A),wb=.125*w(B),wc=.125*w(C),we=.125*w(E),wf=.125*w(F);vec3 r=(A*wa+B*wb+C*wc+E*we+F*wf)/(wa+wb+wc+we+wf);
    if(first>.5){float m2=max(r.r,max(r.g,r.b));r*=smoothstep(.75,2.6,m2)*.92+.02;}gl_FragColor=vec4(r,1.);}`,{t:tx(),p:px(),first:{value:0}});
  const mUp=mat(`uniform sampler2D t,b;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(t,u+vec2(x,y)*p).rgb*w;}gl_FragColor=vec4(texture2D(b,u).rgb+c/16.*k,1.);}`,{t:tx(),b:tx(),p:px(),k:{value:1}});
  const COC=`uniform sampler2D z;uniform vec2 nf;uniform float focus,amt;float lz(vec2 v){float d=texture2D(z,v).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}float coc(float d){float c=(d-focus)/d;return clamp(sign(c)*max(abs(c)-.055,0.)*amt,-1.,1.);}`;
  const mDof=mat(COC+`uniform sampler2D t;uniform vec2 p;uniform float rad;float h(vec2 v){return fract(52.9829189*fract(dot(v,vec2(.06711056,.00583715))));}
    void main(){float c0=coc(lz(u)),a=h(gl_FragCoord.xy)*6.2832;vec3 s=min(texture2D(t,u).rgb,vec3(12.));float w=1.;float best=abs(c0);
    for(int i=0;i<TAPS;i++){float f=(float(i)+.5)/float(TAPS),r=sqrt(f),th=float(i)*2.39996+a;vec2 o=vec2(cos(th),sin(th))*r*rad;float c=coc(lz(u+o*p)),reach=c>c0+.02?min(abs(c),abs(c0)):abs(c);float k=smoothstep(r-.12,r+.12,reach);s+=min(texture2D(t,u+o*p).rgb,vec3(12.))*k;w+=k;if(c<0.)best=max(best,k*abs(c)*.9);}
    gl_FragColor=vec4(s/w,smoothstep(.04,.22,best));}`,{t:tx(),z:tx(),p:px(),nf:px(),focus:{value:1},amt:{value:1},rad:{value:10}},{TAPS:26});
  const mEnd=mat(`uniform sampler2D t,b,d;uniform float kb,kd,vig,grain,flash,time,sat,con,ex;uniform vec3 shTint,hiTint;uniform vec2 p;uniform float asp;
    #define toneMappingExposure ex
    ${THREE.ShaderChunk.tonemapping_pars_fragment.replace(/uniform float toneMappingExposure;/,'')}
    float h(vec2 v){vec3 p=fract(vec3(v.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    void main(){vec3 c=texture2D(t,u).rgb;if(kd>0.){vec4 f=texture2D(d,u);c=mix(c,f.rgb,f.a*kd);}c+=texture2D(b,u).rgb*kb;
    vec2 q=(u-.5)*vec2(mix(1.,asp,.55),1.);float r2=dot(q,q);c*=mix(1.,1./pow(1.+r2*1.55,2.2),vig);
    c=ACESFilmicToneMapping(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
    c+=shTint*(1.-smoothstep(0.,.34,l))*(1.-c)*1.;c*=mix(vec3(1.),hiTint,smoothstep(.25,.95,l));
    c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),con);c+=flash*vec3(1.,.95,.86)*(1.-c);
    c=mix(1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));
    float g=h(floor(gl_FragCoord.xy/max(1.,GS))+floor(fract(time*7.13)*vec2(617.,293.)))+h(floor(gl_FragCoord.xy/max(1.,GS))+floor(fract(time*3.71)*vec2(171.,839.)))-1.;c+=g*grain*(1.-.65*smoothstep(.15,.9,l));c+=(h(gl_FragCoord.xy+.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`,
    {t:tx(),b:tx(),d:tx(),kb:{value:.1},kd:{value:0},vig:{value:.6},grain:{value:.03},flash:{value:0},time:{value:0},sat:{value:1},con:{value:.12},ex:{value:1},shTint:{value:new THREE.Color()},hiTint:{value:new THREE.Color()},p:px(),asp:{value:1.6}},{GS:'1.'});
  const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:THREE.HalfFloatType,format:THREE.RGBAFormat,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,...o});
  let dofRT=null,ups=[];
  function free(){scn?.depthTexture?.dispose();scn?.dispose();scn=null;for(const l of levels)l.dispose();levels.length=0;for(const l of ups)l.dispose();ups=[];dofRT?.dispose();dofRT=null}
  function build(){free();if(q==='low'||W<2)return;const depth=q==='high';scn=rt(W,H,{depthBuffer:true,samples:4});if(depth){scn.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);dofRT=rt(W/2,H/2)}
    const n=q==='high'?6:5;let w=W/2,h=H/2;for(let i=0;i<n;i++){levels.push(rt(w,h));if(i<n-1)ups.push(rt(w,h));w/=2;h/=2}}
  const pass=(m,to)=>{quad.material=m;renderer.setRenderTarget(to);renderer.render(sc,cam)};
  const g0={exposure:1,saturation:1.04,contrast:.16,shadow:'#120804',highlight:'#fff6e8',bloom:1,grain:1};
  return{get target(){return scn},
    resize(w,h,dpr=1){D=dpr;W=Math.max(2,Math.round(w*dpr));H=Math.max(2,Math.round(h*dpr));build()},
    setQuality(x){if(x===q)return;q=x;build()},
    // opts: focus (metres from the eye), dof 0..1, grade {exposure,saturation,contrast,shadow,highlight,bloom,grain} or a number (exposure), flash 0..1, vignette 0..1
    render(scene,camera,opts={},dt=0){time=(time+dt)%97;const gr={...g0,...(typeof opts.grade==='number'?{exposure:opts.grade}:opts.grade||{})};
      const tm=renderer.toneMapping,te=renderer.toneMappingExposure,ac=renderer.autoClear;
      if(q==='low'||!scn){renderer.setRenderTarget(null);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=gr.exposure*.90;renderer.render(scene,camera);renderer.toneMapping=tm;renderer.toneMappingExposure=te;return}
      renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(scn);renderer.autoClear=true;renderer.render(scene,camera);renderer.autoClear=false;const info={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};this.info=info;
      let src=scn.texture;const U=mDown.uniforms;for(let i=0;i<levels.length;i++){U.t.value=src;const w=i?levels[i-1].width:W,h=i?levels[i-1].height:H;U.p.value.set(1/w,1/h);U.first.value=i?0:1;pass(mDown,levels[i]);src=levels[i].texture}
      const V=mUp.uniforms;for(let i=levels.length-2;i>=0;i--){V.t.value=src;V.b.value=levels[i].texture;V.p.value.set(1/levels[i+1].width,1/levels[i+1].height);V.k.value=.92;pass(mUp,ups[i]);src=ups[i].texture}
      const E=mEnd.uniforms,dof=dofRT?Math.max(0,Math.min(1,opts.dof||0)):0;
      if(dof>.01){const F=mDof.uniforms;F.t.value=scn.texture;F.z.value=scn.depthTexture;F.nf.value.set(camera.near,camera.far);F.focus.value=Math.max(.05,opts.focus||1);F.amt.value=1.5*dof;F.p.value.set(1/H*H/W,1/H);F.rad.value=H*.0125;pass(mDof,dofRT)}
      E.t.value=scn.texture;E.b.value=src;E.d.value=dofRT?.texture||null;E.kd.value=dof>.01?1:0;E.kb.value=.085*gr.bloom;E.vig.value=opts.vignette??.6;E.grain.value=.020*gr.grain;E.flash.value=opts.flash||0;E.time.value=time;E.sat.value=gr.saturation;E.con.value=gr.contrast;E.ex.value=gr.exposure*1.0;E.shTint.value.set(gr.shadow);E.hiTint.value.set(gr.highlight);E.asp.value=W/H;const gs=(D>1.6?D/1.35:1).toFixed(2);if(mEnd.defines.GS!==gs){mEnd.defines.GS=gs;mEnd.needsUpdate=true}pass(mEnd,null);
      renderer.toneMapping=tm;renderer.toneMappingExposure=te;renderer.autoClear=ac},
    dispose(){free();for(const m of[mDown,mUp,mDof,mEnd])m.dispose();quad.geometry.dispose()}}}
