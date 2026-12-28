// HALLS: six baked rooms. Geometry, lightmaps and tiling PBR come from halls/scripts (Blender/Cycles); this file only draws them.
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';

export const HALLS = ['breakwater', 'pew', 'lowwater', 'truck40', 'turquoise', 'velvet'];
const BASE = 'assets/halls/';

// ---------------------------------------------------------------- loading
const loadImg = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = () => no(new Error('halls: cannot load ' + url)); i.src = url; });
function tex(img, { srgb = false, repeat = false, mip = true, aniso = 4 } = {}) {
  const t = new THREE.Texture(img); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.generateMipmaps = mip;
  t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = aniso; t.needsUpdate = true; return t;
}
// sqrt(c/16) WebP -> half-float equirect: one plain texture for PMREM, one with blurred mips for our own shader
function envTextures(img) {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data;
  let cur = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const s = (y * w + i) * 4, o = ((h - 1 - y) * w + i) * 3; for (let k = 0; k < 3; k++) { const v = d[s + k] / 255; cur[o + k] = v * v * 16; } }
  const H = THREE.DataUtils.toHalfFloat, one = H(1), pack = (a, n) => { const o = new Uint16Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = H(a[i * 3]); o[i * 4 + 1] = H(a[i * 3 + 1]); o[i * 4 + 2] = H(a[i * 3 + 2]); o[i * 4 + 3] = one; } return o; };
  const lv0 = pack(cur, w * h), mips = [{ data: lv0, width: w, height: h }]; let W = w, Hh = h; const k4 = [.125, .375, .375, .125];
  while (Hh > 4) {
    const nw = W >> 1, nh = Hh >> 1, tmp = new Float32Array(nw * Hh * 3), nx = new Float32Array(nw * nh * 3);
    for (let y = 0; y < Hh; y++) for (let i = 0; i < nw; i++) for (let j = 0; j < 4; j++) { const s = (y * W + ((i * 2 - 1 + j + W) % W)) * 3, o = (y * nw + i) * 3; tmp[o] += cur[s] * k4[j]; tmp[o + 1] += cur[s + 1] * k4[j]; tmp[o + 2] += cur[s + 2] * k4[j]; }
    for (let y = 0; y < nh; y++) for (let j = 0; j < 4; j++) { const sy = Math.min(Hh - 1, Math.max(0, y * 2 - 1 + j)); for (let i = 0; i < nw * 3; i++) nx[y * nw * 3 + i] += tmp[sy * nw * 3 + i] * k4[j]; }
    cur = nx; W = nw; Hh = nh; mips.push({ data: pack(cur, W * Hh), width: W, height: Hh });
  }
  while (W > 1) { const nw = Math.max(1, W >> 1), nh = Math.max(1, Hh >> 1), nx = new Float32Array(nw * nh * 3); for (let y = 0; y < nh; y++) for (let i = 0; i < nw; i++) for (let k = 0; k < 3; k++) nx[(y * nw + i) * 3 + k] = (cur[((Math.min(Hh - 1, y * 2)) * W + Math.min(W - 1, i * 2)) * 3 + k] + cur[((Math.min(Hh - 1, y * 2 + 1)) * W + Math.min(W - 1, i * 2 + 1)) * 3 + k]) / 2; cur = nx; W = nw; Hh = nh; mips.push({ data: pack(cur, W * Hh), width: W, height: Hh }); }
  const env = new THREE.DataTexture(lv0, w, h, THREE.RGBAFormat, THREE.HalfFloatType); env.mapping = THREE.EquirectangularReflectionMapping; env.colorSpace = THREE.LinearSRGBColorSpace; env.magFilter = env.minFilter = THREE.LinearFilter; env.wrapS = THREE.RepeatWrapping; env.generateMipmaps = false; env.needsUpdate = true;
  const m = new THREE.DataTexture(lv0, w, h, THREE.RGBAFormat, THREE.HalfFloatType); m.mipmaps = mips; m.generateMipmaps = false; m.magFilter = THREE.LinearFilter; m.minFilter = THREE.LinearMipmapLinearFilter; m.wrapS = THREE.RepeatWrapping; m.needsUpdate = true;
  return { env, mips: m };
}
function decode(buf, meta) {
  const b = unzlibSync(new Uint8Array(buf)); let p = 0; const lo = meta.lo, hi = meta.hi;
  const get = (n, c, by) => { const t = n * c, o = by === 2 ? new Uint16Array(t) : new Uint8Array(t); for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++) { const q = k * n + i; v += by === 2 ? b[p + q] | (b[p + t + q] << 8) : b[p + q]; o[i * c + k] = v; } } p += t * by; return o; };
  return meta.batches.map((m) => {
    const n = m.v, P = get(n, 3, 2), N = get(n, 4, 1), U = get(n, 2, 2), L = get(n, 2, 2), C = get(n, 4, 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), us = new Int16Array(U.buffer);
    // blender (x,y,z up) -> three (x, z, -y)
    for (let i = 0; i < n; i++) { const x = lo[0] + (P[i * 3] / 65535) * (hi[0] - lo[0]), y = lo[1] + (P[i * 3 + 1] / 65535) * (hi[1] - lo[1]), z = lo[2] + (P[i * 3 + 2] / 65535) * (hi[2] - lo[2]); pos[i * 3] = x; pos[i * 3 + 1] = z; pos[i * 3 + 2] = -y; uv[i * 2] = us[i * 2] / 32767 * m.us; uv[i * 2 + 1] = us[i * 2 + 1] / 32767 * m.us; }
    const nn = new Int8Array(N.buffer); for (let i = 0; i < n; i++) { const y = nn[i * 4 + 1]; nn[i * 4 + 1] = nn[i * 4 + 2]; nn[i * 4 + 2] = -y; }
    const idx = n < 65536 ? new Uint16Array(m.i) : new Uint32Array(m.i); let v = 0; for (let i = 0; i < m.i; i++) { const z = (b[p + i] | (b[p + m.i + i] << 8) | (b[p + 2 * m.i + i] << 16) | (b[p + 3 * m.i + i] << 24)) >>> 0; v += (z >>> 1) ^ -(z & 1); idx[i] = v; } p += m.i * 4;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('nrm', new THREE.BufferAttribute(nn, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('lm', new THREE.BufferAttribute(L, 2, true)); g.setAttribute('col', new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g;
  });
}

// ---------------------------------------------------------------- shaders
const VERT = `
attribute vec4 nrm; attribute vec2 lm; attribute vec4 col; uniform float uCM;
varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec2 vL; varying vec4 vC; varying float vM;
void main(){ vP=position; vN=nrm.xyz; vM=nrm.w; vU=uv; vL=lm; vC=vec4(col.rgb*col.rgb*uCM,col.a); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const COMMON = `
precision highp float; precision highp int;
uniform sampler2D tE; uniform vec3 uB0,uB1; uniform float uExp; uniform vec3 uHaze;
varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec2 vL; varying vec4 vC; varying float vM;
vec3 envAt(vec3 d,float lod){ vec2 u=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5); return textureLod(tE,u,lod).rgb; }
vec3 boxDir(vec3 p,vec3 d){ vec3 a=(uB1-p)/d,b=(uB0-p)/d,m=max(a,b); float t=min(min(m.x,m.y),m.z); return p+d*max(t,0.)-vec3(0.,.12,0.); }
float lodOf(float r){ return clamp(log2(max(1.,r*r*330.))-.6,0.,7.5); }
vec3 haze(vec3 c,float d){ return mix(c,uHaze,1.-exp(-d*.018)); }`;
const FRAG = COMMON + `
uniform sampler2D tC,tN,tA,tD,tBm; uniform float uB,uNk,uHi; 
#ifdef PROJ
uniform vec3 uPL,uPC; uniform vec4 uW[NW]; uniform vec2 uWY[NW]; uniform vec2 uWG;
#endif
vec3 pnorm(vec3 N,vec3 m){ vec3 q0=dFdx(vP),q1=dFdy(vP); vec2 s0=dFdx(vU),s1=dFdy(vU); vec3 a=cross(q1,N),b=cross(N,q0); vec3 T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float d=max(dot(T,T),dot(B,B)); float k=d==0.?0.:inversesqrt(d); return normalize(T*(m.x*k)+B*(m.y*k)+N*m.z); }
void main(){
  vec3 G=normalize(vN),V=cameraPosition-vP; float dist=length(V); V/=dist; vec3 N=G; vec4 vc=vC; vec3 alb=vc.rgb; float rough=vc.a;
#ifdef MAP
  alb*=texture2D(tC,vU).rgb;
#endif
#ifdef NRM
  vec3 q=texture2D(tN,vU).rgb; vec2 xy=(q.xy*2.-1.)*uNk; N=pnorm(G,vec3(xy,sqrt(max(.05,1.-dot(xy,xy))))); rough=clamp(q.z*vc.a*2.,.04,1.);
#endif
  if(dot(N,V)<.02) N=normalize(N+V*(.02-dot(N,V)));
  vec3 a=texture2D(tA,vL).rgb; vec3 L=a*a*8.;
#ifdef LMB
  vec3 b2=texture2D(tBm,vL).rgb; L+=b2*b2*8.*uB;
#endif
  // three-basis directional lightmap (baked in blender axes)
  vec3 g=vec3(G.x,-G.z,G.y),n=vec3(N.x,-N.z,N.y),up=abs(g.z)>.9?vec3(1.,0.,0.):vec3(0.,0.,1.); vec3 T=normalize(cross(up,g)),B=cross(g,T); vec3 bw=texture2D(tD,vL).rgb; bw*=bw;
  vec3 n0=.57735*g+.8165*T,n1=.57735*g-.40825*T+.70711*B,n2=.57735*g-.40825*T-.70711*B; vec3 w=max(vec3(dot(n,n0),dot(n,n1),dot(n,n2)),0.); w*=w; float bs=max(1e-3,dot(bw,vec3(.33333))); vec3 E=L*(dot(w,bw)/bs);
#ifdef PROJ
  vec3 pl=uPL-vP; float ld=length(pl); pl/=ld; float nl=max(0.,dot(N,pl))*step(0.,dot(G,pl)); if(nl>0.&&uPC.x+uPC.z>0.){ float m=0.; for(int i=0;i<NW;i++){ vec2 A=uW[i].xy,D=uW[i].zw-A,p=vP.xz,r=pl.xz; float den=r.x*D.y-r.y*D.x; if(abs(den)<1e-4) continue; vec2 o=A-p; float t=(o.x*D.y-o.y*D.x)/den, s=(o.x*r.y-o.y*r.x)/den; if(t<=0.) continue; float y=(vP.y+pl.y*t-uWY[i].x)/(uWY[i].y-uWY[i].x); float e=.012+.018*t; vec2 q=vec2(s,y),f=smoothstep(vec2(0.),vec2(e),q)*smoothstep(vec2(0.),vec2(e),1.-q); vec2 gr=abs(fract(q*uWG)-.5); float bars=smoothstep(.5,.5-e*2.5-.03,gr.x)*smoothstep(.5,.5-e*2.5-.03,gr.y); m=max(m,f.x*f.y*(.35+.65*bars)); } E+=uPC*nl*m; }
#endif
  vec3 bd=bw.x*n0+bw.y*n1+bw.z*n2; float dl=length(bd)/(bw.x+bw.y+bw.z+1e-3); vec3 D=normalize(bd+1e-4*g); D=vec3(D.x,D.z,-D.y);
  float nv=max(dot(N,V),.02); vec3 F0=mix(vec3(.04),alb,vM); float lum=dot(L,vec3(.3,.5,.2));
  vec4 r4=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a4=min(r4.x*r4.x,exp2(-9.28*nv))*r4.x+r4.y; vec2 ab=vec2(-1.04,1.04)*a4+r4.zw; vec3 Fe=F0*ab.x+ab.y;
  vec3 R=boxDir(vP,reflect(-V,N)); float lod=lodOf(rough); vec3 es=envAt(normalize(R),lod);
#ifdef FLOOR
  // stretched highlights of a polished floor
  { vec3 r0=reflect(-V,N); vec3 e1=envAt(normalize(boxDir(vP,normalize(r0+vec3(0.,.10,0.)))),lod),e2=envAt(normalize(boxDir(vP,normalize(r0-vec3(0.,min(.10,r0.y*.6),0.)))),lod); es=es*.4+(e1+e2)*.3; es*=1.-.85*uHi; }
#endif
  float occ=mix(.12,1.,smoothstep(0.,.025,lum)); vec3 spec=es*Fe*occ;
  { vec3 H=normalize(D+V); float al=rough*rough+.03,nh=max(dot(N,H),0.),nd=max(dot(N,D),0.),a2=al*al,dd=nh*nh*(a2-1.)+1.; float dg=a2/(3.14159*dd*dd); float k=al*.5; float vis=.25/((nv*(1.-k)+k)*(nd*(1.-k)+k)); vec3 F=F0+(1.-F0)*pow(1.-max(dot(V,H),0.),5.); spec+=min(dg*vis*nd,6.)*F*L*3.14159*smoothstep(.25,.75,dl); }
  vec3 c=alb*(1.-vM)*E+spec; gl_FragColor=vec4(haze(c*uExp,dist),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const EMIT = COMMON + `uniform float uB; void main(){ float d=distance(cameraPosition,vP); vec3 V=(cameraPosition-vP)/d; float f=max(0.,dot(normalize(vN),V)); vec3 c=vC.rgb*vC.a*40.;
#ifdef NEON
  c=c*(.75+.25*f)+vec3(dot(c,vec3(.33)))*pow(f,3.)*.55; c*=.04+.96*uB;
#endif
  gl_FragColor=vec4(haze(c*uExp,d),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// ---- windows: a far panorama seen through wet, dusty or clean glass (all noise here is our own)
const WIN = COMMON + `
uniform sampler2D tV; uniform vec4 uAz; uniform float uDist,uT,uGain; uniform vec3 uFlash;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h2(vec2 p){ float n=h1(p); return vec2(n,h1(p+n+7.1)); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
vec2 panoUV(vec3 dir){ vec3 p=vP+dir*uDist; float az=mod(atan(p.z,p.x)-uAz.x,6.2831853); return vec2(az/(uAz.y-uAz.x),(p.y/length(p.xz)-uAz.z)/(uAz.w-uAz.z)); }
#ifdef RAIN
// beads: xy = lens normal, z = coverage
vec3 beads(vec2 u,float s,float dens){ vec2 g=u*s,i=floor(g); vec3 o=vec3(0.); vec2 r=h2(i); if(r.x<dens){ vec2 c=.3+.4*h2(i+3.7); float R=.10+.22*r.y*r.y; float life=fract(uT*(.02+.05*r.y)+r.x*9.); R*=smoothstep(0.,.12,life)*smoothstep(1.,.85,life); vec2 d=(fract(g)-c)*vec2(1.,.82); float l=length(d); o=vec3(d/max(R,1e-3),1.)*smoothstep(R,R*.8,l); } return o; }
vec3 runs(vec2 u,float s,float sp){ vec2 g=vec2(u.x*s,u.y*s*.22); float cx=floor(g.x); float r=h1(vec2(cx,3.1)); g.y+=uT*sp*(.35+.65*r)+r*17.; float cy=floor(g.y); vec2 q=h2(vec2(cx,cy)); vec3 o=vec3(0.); if(q.x>.72) return o; float y=fract(g.y); float wig=.5+.26*(q.y-.5)*2.+.07*sin(u.y*s*2.1+q.x*40.)+.03*sin(u.y*s*7.+r*9.); float x=fract(g.x)-wig; float hy=.16+.1*sin(uT*.7+q.x*30.)*.3; vec2 d=vec2(x,(y-hy)/ .22*1.); d.y*=.75; float R=.085+.05*q.y; float l=length(d*vec2(1.,.72)); o=vec3(d/R,1.)*smoothstep(R,R*.75,l);
  float tr=step(hy,y)*(1.-smoothstep(hy,.98,y)); float w=.035*tr+.012; float st=smoothstep(w,w*.4,abs(x))*tr; float dr=fract(u.y*s*3.3+q.x*5.); float dd=length(vec2(x/.05,(dr-.5)*2.2)); vec3 t=vec3(vec2(x/.05,(dr-.5)*2.2)*.6,.9)*smoothstep(.9,.55,dd)*tr; o=max(o.z,.0)>.01?o:(t.z>.01?t:vec3(x/w*.35,0.,.55)*st); return o; }
#endif
void main(){
  vec3 V=vP-cameraPosition; float d=length(V); V/=d; vec3 N=normalize(vN); vec2 off=vec2(0.); float lod=0.,cov=0.;
#ifdef RAIN
  vec3 b=beads(vU,50.,.26); vec3 b2=beads(vU+3.3,25.,.15); vec3 r1=runs(vU,14.,.34); vec3 r2=runs(vU+1.7,23.,.22); vec3 r3=runs(vU+4.1,33.,.17); vec3 w=b; w=b2.z>.05?b2:w; w=r3.z>.05?r3:w; w=r2.z>.05?r2:w; w=r1.z>.05?r1:w; off=w.xy*w.z; cov=w.z;
  float sheet=ns(vec2(vU.x*105.+ns(vU*vec2(9.,3.))*2.,vU.y*1.5+uT*.8)),sh=smoothstep(.70,.96,sheet)*(.45+.55*ns(vec2(vU.x*210.,vU.y*34.+uT*7.)))*(1.-cov); off+=vec2((sheet-.8)*.8,.55)*sh; float mist=ns(vU*vec2(5.,3.))*.5+ns(vU*vec2(190.,60.)+vec2(0.,uT*7.))*.35; lod=mix(1.1+1.2*mist,0.,cov);
#endif
  vec3 dir=V; vec3 side=normalize(vec3(N.z,0.,-N.x)); dir+=side*off.x*.16-vec3(0.,1.,0.)*off.y*.13; vec2 uv=panoUV(normalize(dir));
#ifdef CITY
  uv.x+=0.; 
#endif
  vec3 c=textureLod(tV,clamp(uv,.002,.998),lod).rgb;
#ifdef DUST
  { vec2 q=vec2(uv.x*15.-uT*.42,uv.y*4.5); float f=ns(q)*.55+ns(q*vec2(2.1,2.9)-vec2(uT*.55,0.))*.30+ns(q*vec2(6.,4.)-vec2(uT*2.6,uT*.3))*.20; float g=smoothstep(.34,.80,f); float s=smoothstep(.60,1.,ns(vec2(vU.x*30.-uT*17.+ns(vU*5.)*3.,vU.y*62.+uT*2.+ns(vU*vec2(2.,7.))*9.))); c=mix(c,vec3(.115,.056,.020)*(.30+1.15*f*f*1.6),.18+.66*g); c*=.66; c+=vec3(.085,.045,.018)*s*(.05+.40*g); }
#endif
#ifdef PLANES
  for(int i=0;i<3;i++){ float fi=float(i); float ph=fract(uT*(.006+.002*fi)+fi*.37); vec2 p=vec2(mix(-.05,1.05,i==1?1.-ph:ph),.70+.09*fi+.03*sin(ph*3.)); vec2 e=(uv-p)*vec2((uAz.y-uAz.x)/(uAz.w-uAz.z),1.); float l=dot(e,e); float bl=step(.86,fract(uT*.8+fi*.3)); c+=(vec3(1.,.9,.75)*.7*exp(-l*90000.)+vec3(1.,.08,.05)*bl*1.6*exp(-l*60000.)); }
#endif
  c*=uGain; 
#ifdef RAIN
  c=c*(1.+cov*.22+sh*.9)+vec3(.010,.018,.034)*(1.-cov*.5)+vec3(.020,.032,.055)*sh; float hl=max(0.,dot(normalize(vec3(off,.6)),normalize(vec3(-.4,.75,.5)))); c+=cov*pow(hl,24.)*vec3(.25,.32,.42)*.22;
#endif
  c+=uFlash*(.25+.75*smoothstep(-.1,.5,dir.y))*(1.-.4*cov); float fr=.035+.965*pow(1.-max(0.,-dot(V,N)),5.); vec3 R=reflect(V,N); c=mix(c,envAt(normalize(boxDir(vP,R)),1.5),min(.55,fr)); gl_FragColor=vec4(haze(c*uExp,d),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// stained glass and other back-lit panels: atlas colour x light, slow shimmer
const PANEL = COMMON + `uniform sampler2D tC; uniform float uT,uB; void main(){ float d=distance(cameraPosition,vP); vec3 a=texture2D(tC,vU).rgb; float s=.86+.14*sin(vP.y*3.1+uT*.35+sin(vP.x*2.+vP.z*2.3+uT*.21)*2.); vec3 c=a*vC.rgb*vC.a*40.*s*uB; gl_FragColor=vec4(haze(c*uExp,d),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const FIRE = COMMON + `uniform float uT; float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 u=vU; float s=vC.a*20.; vec2 p=vec2(u.x*3.2+s,u.y*2.2-uT*1.35); float n=ns(p)*.55+ns(p*2.1+vec2(3.,-uT*.8))*.3+ns(p*4.3+vec2(0.,-uT*1.6))*.15; float x=(u.x-.5)*2.; x+=(n-.5)*.9*u.y; float w=mix(.80,.05,pow(u.y,.8)); float f=smoothstep(w,w*.15,abs(x))*smoothstep(1.02,.25,u.y+(.5-n)*.95)*smoothstep(0.,.06,u.y); f*=.55+.9*n; vec3 c=mix(vec3(1.,.16,.02),vec3(1.,.62,.18),smoothstep(.15,.8,f)); c=mix(c,vec3(1.,.92,.62),smoothstep(.75,1.15,f)); gl_FragColor=vec4(c*f*3.4*uExp,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const SPV = `attribute vec4 sp; attribute vec4 sc; attribute vec2 q; varying vec2 vQ; varying vec3 vC; uniform float uB,uHi; void main(){ vQ=q; vec4 m=viewMatrix*vec4(sp.xyz,1.); float s=sp.w*.5; m.xy+=q*s; m.xyz*=1.-.16/max(.4,-m.z); float hid=step(1.0,sp.y)*uHi; vC=sc.rgb*mix(1.,uB,step(.5,sc.w))*(1.-hid); gl_Position=projectionMatrix*m; }`;
const SPF = `precision highp float; varying vec2 vQ; varying vec3 vC; uniform float uExp; void main(){ float r=length(vQ); float g=max(0.,1.-r); g=g*g*(.35+.65*g*g); gl_FragColor=vec4(vC*g*uExp,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const DUV = `attribute vec4 a; uniform float uT,uPx; varying float vA; void main(){ vec3 p=position; float t=uT*(.02+.03*a.x); p.x+=sin(t*3.+a.y*6.3)*.28+sin(t*1.3+a.x*20.)*.2; p.z+=cos(t*2.3+a.z*6.3)*.26; p.y=mod(p.y+.79-uT*.006*(.4+a.w)+sin(t*4.+a.w*9.)*.05,2.7)-.79; vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; float cone=1.-smoothstep(.0,.55,max(0.,max(abs(p.x)-1.15,abs(p.z)-.55)/max(.25,1.2-p.y))); cone*=1.-smoothstep(.88,1.0,p.y); float tw=.6+.4*sin(uT*(.5+a.z)+a.y*30.); vA=(.05+.95*cone)*tw*smoothstep(.25,.8,-m.z); gl_PointSize=clamp(uPx*(.0016+.0022*a.w*a.w)/-m.z,1.,5.); }`;
const DUF = `precision highp float; varying float vA; uniform vec3 uC; uniform float uExp; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(uC*vA*smoothstep(1.,.2,r)*uExp,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// ---------------------------------------------------------------- per-room behaviour
const flick = (t, s) => Math.sin(t * s * 7.3) * Math.sin(t * s * 3.1 + 1.7) * .5 + Math.sin(t * s * 13.7 + .6) * .3 + Math.sin(t * s * 1.9) * .2;
const FX = {
  breakwater: { proj: true, step(h, t, dt) { // neon hum, rare stumble; distant lightning
    h.buzz = Math.max(0, h.buzz - dt); if (Math.random() < dt * .012) h.buzz = .5; h.u.uB.value = h.buzz > 0 && Math.sin(t * 90) * Math.sin(t * 37) > .1 ? .35 : 1 - .02 * Math.sin(t * 50);
    h.next -= dt; if (h.next < 0) { h.next = 16 + Math.random() * 26; h.bolt = 1; h.boltPos = Math.random(); h.thunder = .8 + Math.random() * 2.2; if (h.api.onLightning) h.api.onLightning(h.thunder); }
    h.bolt = Math.max(0, h.bolt - dt * 1.5); const f = h.bolt > 0 ? h.bolt * h.bolt * (.55 + .45 * Math.sign(Math.sin(h.bolt * 34))) : 0; h.api.flash = f; h.u.uFlash.value.setRGB(.28, .36, .55).multiplyScalar(f * .9); h.u.uPC.value.set(.55, .72, 1.1).multiplyScalar(f * 4.2); h.u.uPL.value.set(-9 + 22 * h.boltPos, 4.2, 24); } },
  pew: { step(h, t) { h.u.uB.value = .93 + .07 * Math.sin(t * .31) + .02 * Math.sin(t * 1.7); } },
  lowwater: { step(h, t, dt) { h.buzz = Math.max(0, h.buzz - dt); if (Math.random() < dt * .05) h.buzz = .3 + Math.random() * .4; h.u.uB.value = h.buzz > 0 ? .62 + .3 * flick(t, 4) : .97 + .02 * Math.sin(t * 24); } },
  truck40: { proj: true, step(h, t, dt) { h.u.uB.value = .96 + .03 * Math.sin(t * 41) + (Math.sin(t * .37) > .985 ? -.4 * (Math.sin(t * 60) > 0) : 0);
    h.next -= dt; if (h.next < -7) { h.next = 6 + Math.random() * 12; h.dir = Math.random() < .5 ? 1 : -1; } if (h.next < 0) { const k = -h.next / 7, s = h.dir * (k * 2 - 1), e = Math.sin(k * Math.PI); const w = h.meta.truck || { x: 9, z: 0, ax: 'z' }; h.u.uPL.value.set(w.ax === 'x' ? s * 16 : w.x, .75, w.ax === 'x' ? w.z : s * 16); h.u.uPC.value.set(1, .80, .55).multiplyScalar(e * e * 2.4); h.u.uFlash.value.setRGB(.30, .20, .10).multiplyScalar(e * e * .55); h.api.truck = { k, dir: h.dir }; } else { h.u.uPC.value.set(0, 0, 0); h.u.uFlash.value.setRGB(0, 0, 0); h.api.truck = null; } } },
  turquoise: { step(h, t) { h.u.uB.value = .86 + .24 * flick(t, 1.05) + .06 * Math.sin(t * 2.2); } },
  velvet: { step(h, t) { h.u.uB.value = .97 + .03 * Math.sin(t * .8); } },
};

export async function createHall(scene, id, { quality = 'high' } = {}) {
  if (typeof id === 'number') id = HALLS[id]; const dir = BASE + id + '/', low = quality === 'low' || quality === 0;
  const meta = await (await fetch(dir + 'room.json')).json();
  const keys = [...new Set(meta.batches.map((b) => b.m))].filter((k) => !['plain', 'atlas', 'emit', 'emitb', 'win', 'panel', 'fire'].includes(k)); const has = (k) => meta.batches.some((b) => b.m === k);
  const [bin, lma, lmd, lmb, atlas, envI, view, ...maps] = await Promise.all([fetch(dir + 'room.bin').then((r) => r.arrayBuffer()), loadImg(dir + 'lma.webp'), loadImg(dir + 'lmd.webp'), meta.lmb ? loadImg(dir + 'lmb.webp') : null, loadImg(dir + 'atlas.webp'), loadImg(dir + 'env.webp'), has('win') ? loadImg(dir + 'view.webp') : null, ...keys.flatMap((k) => [loadImg(BASE + 'shared/' + k + '_c.webp'), loadImg(BASE + 'shared/' + k + '_n.webp')])]);
  const T = [], keep = (t) => (T.push(t), t), { env, mips } = envTextures(envI); keep(env); keep(mips);
  const wins = meta.windows || [], fx = FX[id], proj = fx.proj && wins.length > 0, b = meta.box;
  const u = { tE: { value: mips }, uB0: { value: new THREE.Vector3(b[0], b[2], -b[4]) }, uB1: { value: new THREE.Vector3(b[3], b[5], -b[1]) }, uExp: { value: meta.exp || 1.12 }, uHaze: { value: new THREE.Color(...(meta.haze || [.030, .020, .012])) },
    tA: { value: keep(tex(lma, { mip: true, aniso: 2 })) }, tD: { value: keep(tex(lmd, { mip: true, aniso: 1 })) }, tBm: { value: lmb ? keep(tex(lmb, { mip: true, aniso: 1 })) : null }, uB: { value: 1 }, uT: { value: 0 }, uHi: { value: 0 }, uFlash: { value: new THREE.Color(0, 0, 0) }, uPC: { value: new THREE.Vector3() }, uPL: { value: new THREE.Vector3(20, 10, 0) }, uPx: { value: 1000 } };
  if (proj) { u.uW = { value: wins.map((w) => new THREE.Vector4(w[0], w[1], w[2], w[3])) }; u.uWY = { value: wins.map((w) => new THREE.Vector2(w[4], w[5])) }; u.uWG = { value: new THREE.Vector2(...(meta.wgrid || [2, 4])) }; }
  const root = new THREE.Group(); root.name = 'hall-' + id; const ceil = new THREE.Group(); root.add(ceil); const M = [], G = decode(bin, meta), at = keep(tex(atlas, { srgb: true, aniso: 8 }));
  const V = meta.view, vt = view ? keep(tex(view, { srgb: true, aniso: 4 })) : null;
  meta.batches.forEach((bt, i) => {
    const uu = { ...u, uCM: { value: bt.cm } }, d = {}; let fs = FRAG, opt = {}; const k = bt.m;
    if (k === 'emit' || k === 'emitb') { fs = EMIT; if (k === 'emitb') d.NEON = 1; }
    else if (k === 'win') { fs = WIN; Object.assign(uu, { tV: { value: vt }, uAz: { value: new THREE.Vector4(V.az0, V.az1, V.e0, V.e1) }, uDist: { value: V.dist }, uGain: { value: V.gain ?? 1 } }); if (meta.rain) d.RAIN = 1; if (meta.dust) d.DUST = 1; if (meta.planes) d.PLANES = 1; }
    else if (k === 'panel') { fs = PANEL; uu.tC = { value: at }; }
    else if (k === 'fire') { fs = FIRE; opt = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }; }
    else { uu.uNk = { value: 1 }; if (k === 'atlas') { d.MAP = 1; uu.tC = { value: at }; } else if (k !== 'plain') { const j = keys.indexOf(k); d.MAP = 1; d.NRM = 1; uu.tC = { value: keep(tex(maps[j * 2], { srgb: true, repeat: true, aniso: 8 })) }; uu.tN = { value: keep(tex(maps[j * 2 + 1], { repeat: true, aniso: 4 })) }; if (k === meta.floor && !low) d.FLOOR = 1; } if (lmb) d.LMB = 1; if (proj) { d.PROJ = 1; d.NW = wins.length; } }
    const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: fs, uniforms: uu, defines: d, toneMapped: true, ...opt }); m.name = 'hall-' + k; M.push(m); const o = new THREE.Mesh(G[i], m); o.name = k; o.frustumCulled = false; o.renderOrder = opt.transparent ? 4 : k === 'win' ? 1 : 0; (bt.g === 'ceil' ? ceil : root).add(o);
  });
  // glow sprites, one draw call
  const S = meta.sprites || []; if (S.length) { const n = S.length, sp = new Float32Array(n * 16), sc = new Float32Array(n * 16), q = new Float32Array(n * 8), ix = []; S.forEach((s, i) => { for (let j = 0; j < 4; j++) { sp.set([s[0], s[1], s[2], s[3]], (i * 4 + j) * 4); sc.set([s[4] * s[7], s[5] * s[7], s[6] * s[7], s[8]], (i * 4 + j) * 4); q.set([j & 1 ? 1 : -1, j & 2 ? 1 : -1], (i * 4 + j) * 2); } ix.push(i * 4, i * 4 + 1, i * 4 + 3, i * 4, i * 4 + 3, i * 4 + 2); }); const g = new THREE.BufferGeometry(); g.setAttribute('sp', new THREE.BufferAttribute(sp, 4)); g.setAttribute('sc', new THREE.BufferAttribute(sc, 4)); g.setAttribute('q', new THREE.BufferAttribute(q, 2)); g.setIndex(ix); G.push(g); const m = new THREE.ShaderMaterial({ vertexShader: SPV, fragmentShader: SPF, uniforms: u, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); M.push(m); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 5; root.add(o); }
  { const n = low ? 60 : 170, p = new Float32Array(n * 3), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const c = i < n * .7; p[i * 3] = (Math.random() - .5) * (c ? 3.2 : 7); p[i * 3 + 1] = -.79 + Math.random() * 2.7; p[i * 3 + 2] = (Math.random() - .5) * (c ? 2 : 5.6); for (let j = 0; j < 4; j++) a[i * 4 + j] = Math.random(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); G.push(g); const m = new THREE.ShaderMaterial({ vertexShader: DUV, fragmentShader: DUF, uniforms: { ...u, uC: { value: new THREE.Color(.30, .21, .12) } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); M.push(m); const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; root.add(o); }
  scene.add(root);
  const h = { u, meta, buzz: 0, next: 9, bolt: 0, boltPos: .5, dir: 1 };
  const api = h.api = { id, root, env, cloth: meta.cloth, lamp: { color: meta.lamp.color, intensity: meta.lamp.intensity }, flash: 0, onLightning: null,
    /** t seconds, dt seconds */ update(t, dt = .016) { u.uT.value = t % 3600; fx.step(h, t, Math.min(.1, dt)); },
    setCamera(c) { const hi = c.position.y > 1.9; ceil.visible = !hi; u.uHi.value = hi ? 1 : 0; const hgt = (typeof innerHeight === 'number' ? innerHeight : 800) * Math.min(2, (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1)); u.uPx.value = hgt / (2 * Math.tan(((c.fov || 45) * Math.PI) / 360)); },
    setExposure(k) { u.uExp.value = (meta.exp || 1.12) * k; },
    dispose() { scene.remove(root); G.forEach((g) => g.dispose()); M.forEach((m) => m.dispose()); T.forEach((t) => t.dispose()); } };
  api.debug = h; api.update(0, 0); return api;
}
