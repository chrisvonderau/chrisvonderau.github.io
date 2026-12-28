// Shared GLSL for the table: three area lamps, soft ball and cue shadows traced per pixel, pocket occlusion.
export const LAMPS=/*glsl*/`
uniform vec3 uLP[3];uniform vec3 uLC;uniform float uLR;
uniform vec4 uBall[16];uniform vec3 uBCol[16];uniform vec4 uCa,uCb;uniform vec2 uPk[6];uniform vec2 uH;
float sat1(float x){return clamp(x,0.,1.);}
// irradiance of lamp i on a surface at P facing N (before shadows)
float lampE(int i,vec3 P,vec3 N){vec3 D=uLP[i]-P;float d2=dot(D,D);vec3 l=D/sqrt(d2);
  return sat1((dot(N,l)+.06)/1.06)*max(l.y,0.)*smoothstep(.05,.55,l.y)/d2;}
float holeVis(vec3 P,vec3 L){if(P.y>-.001)return 1.;vec3 q=P+(L-P)*(-P.y/(L.y-P.y));float m=9.;for(int i=0;i<6;i++)m=min(m,distance(q.xz,uPk[i]));return 1.-smoothstep(.042,.066,m);}
// soft visibility of the three lamps past the balls and the cue ; ao.x = ambient left, bleed = light thrown back by nearby balls
vec3 lampVis(vec3 P,vec3 N,float self,out float ao,out vec3 bleed){
  vec3 v=vec3(1.);ao=1.;bleed=vec3(0.);
  vec3 D0=uLP[0]-P,D1=uLP[1]-P,D2=uLP[2]-P;vec3 LL=vec3(length(D0),length(D1),length(D2));mat3 M=mat3(D0/LL.x,D1/LL.y,D2/LL.z);
  for(int i=0;i<16;i++){vec4 b=uBall[i];if(b.w<=0.||abs(float(i)-self)<.5)continue;
    vec3 o=b.xyz-P;float oo=dot(o,o);if(oo>.05)continue;
    float k=b.w*b.w/oo,di=sqrt(oo);float cz=sat1(dot(N,o)/di);float oc=min(cz*k,1.);ao*=1.-oc*.93;bleed+=uBCol[i]*oc*sat1(1.-k*.75);
    vec3 t=o*M,c=sqrt(max(vec3(oo)-t*t,vec3(0.))),w=max(uLR*t/LL,vec3(.0006));
    vec3 s=1.-smoothstep(b.www-w,b.www+w,c);s*=min(vec3(1.),b.w*b.w/(w*w))*step(vec3(0.),t);v*=1.-s;}
  #ifndef NOCUE
  if(uCa.w>0.){vec3 e=uCb.xyz-uCa.xyz;float el=length(e);vec3 u=e/el,r=P-uCa.xyz;float ur=dot(u,r);
    for(int i=0;i<3;i++){vec3 d=M[i];float a=dot(d,u),q=dot(d,r),den=max(1.-a*a,1e-4),s=clamp((a*ur-q)/den,0.,LL[i]);float h=clamp(ur+s*a,0.,el);s=clamp(dot(uCa.xyz+u*h-P,d),0.,LL[i]);
      float cc=distance(P+d*s,uCa.xyz+u*h),rr=mix(uCa.w,uCb.w,h/el),w=max(uLR*s/LL[i],.0008);float o=(1.-smoothstep(rr-w,rr+w,cc))*min(1.,rr/w*1.15)*smoothstep(0.,.004,s);v[i]*=1.-o;}}
  #endif
  return v;}
`;
export const VERT_DECL='\nvarying vec3 vWP;varying vec2 vTuv;\n';
export const VERT_SET='\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vTuv=uv;\n';
export const FRAG_DECL='\nvarying vec3 vWP;varying vec2 vTuv;\n'+LAMPS+/*glsl*/`
mat3 tanFrame(vec3 e,vec3 n,vec2 u){vec3 a=dFdx(e),b=dFdy(e);vec2 s=dFdx(u),t=dFdy(u);vec3 q1=cross(b,n),q0=cross(n,a);vec3 T=q1*s.x+q0*t.x,B=q1*s.y+q0*t.y;float d=max(dot(T,T),dot(B,B));float k=d==0.?0.:inversesqrt(d);return mat3(T*k,B*k,n);}
`;
// replaces the light loops of three's physical shader: the lamps, plus the shadow map of the lamp's spot light (people's arms)
export const LIGHTS=/*glsl*/`
vec3 geometryPosition=-vViewPosition;vec3 geometryNormal=normal;vec3 geometryViewDir=normalize(vViewPosition);vec3 geometryClearcoatNormal=vec3(0.);
#ifdef USE_CLEARCOAT
geometryClearcoatNormal=clearcoatNormal;
#endif
float lAO=1.;vec3 lBleed=vec3(0.);vec3 lampSum=vec3(0.);
{ vec3 wN=inverseTransformDirection(normal,viewMatrix),wV=normalize(cameraPosition-vWP);
  vec3 vis=lampVis(vWP,wN,-1.,lAO,lBleed);
  #ifdef POCKET
  vis*=vec3(holeVis(vWP,uLP[0]),holeVis(vWP,uLP[1]),holeVis(vWP,uLP[2]));
  #endif
  #ifdef CABINET
  vis*=smoothstep(-.03,-.005,vWP.y);
  #endif
  #if defined(USE_SHADOWMAP)&&NUM_SPOT_LIGHT_SHADOWS>0
  if(receiveShadow){SpotLightShadow ss=spotLightShadows[0];float sh=getShadow(spotShadowMap[0],ss.shadowMapSize,ss.shadowIntensity,ss.shadowBias,ss.shadowRadius,vSpotLightCoord[0]);vis*=mix(.22,1.,sh);}
  #endif
  IncidentLight dl;dl.visible=true;
  #ifdef USE_CLEARCOAT
  vec3 rN=inverseTransformDirection(clearcoatNormal,viewMatrix);
  #else
  vec3 rN=wN;
  #endif
  vec3 R=reflect(-wV,rN);
  for(int i=0;i<3;i++){float e=lampE(i,vWP,wN)*vis[i];vec3 E=uLC*e;lampSum+=E;
    reflectedLight.directDiffuse+=E*BRDF_Lambert(material.diffuseColor);
    vec3 D=uLP[i]-vWP;float d=length(D);vec3 rp=D;
    if(R.y>.02){vec2 h=R.xz*(D.y/R.y)-D.xz;float hl=length(h);rp.xz=D.xz+h*min(1.,uLR/max(hl,1e-4));}
    vec3 Lw=normalize(rp);float ndl=sat1(dot(rN,Lw)),ec=ndl*max(Lw.y,0.)*smoothstep(.10,.45,Lw.y)/dot(D,D)*vis[i];
    vec3 Lv=normalize((viewMatrix*vec4(Lw,0.)).xyz);
    float a=material.roughness*material.roughness,an=min(1.,a+uLR/(2.*d));
    reflectedLight.directSpecular+=uLC*ec*BRDF_GGX(Lv,geometryViewDir,normal,material)*(a*a)/(an*an);
    #ifdef USE_CLEARCOAT
    a=material.clearcoatRoughness*material.clearcoatRoughness;an=min(1.,a+uLR/(2.*d));
    clearcoatSpecularDirect+=uLC*ec*BRDF_GGX_Clearcoat(Lv,geometryViewDir,clearcoatNormal,material)*(a*a)/(an*an);
    #endif
  } }
#ifdef BOUNCE
{vec3 bN=inverseTransformDirection(normal,viewMatrix),bP=vec3(clamp(vWP.x,-uH.x+.03,uH.x-.03),0.,clamp(vWP.z,-uH.y+.03,uH.y-.03));vec3 e=vec3(0.);for(int i=0;i<3;i++)e+=uLC*lampE(i,bP,vec3(0.,1.,0.));
 reflectedLight.directDiffuse+=e*uCloth*BRDF_Lambert(material.diffuseColor)*pow(.5-.5*bN.y,1.4)*1.5*smoothstep(1.2,.0,vWP.y*4.)*step(abs(vWP.x),uH.x+.06)*step(abs(vWP.z),uH.y+.06);}
#endif
vec3 iblIrradiance=vec3(0.);vec3 irradiance=getAmbientLightIrradiance(ambientLightColor);vec3 radiance=vec3(0.);vec3 clearcoatRadiance=vec3(0.);
`;
export const ENV=/*glsl*/`
uniform sampler2D uEnv;uniform float uEnvI,uEnvW;
vec3 envDir(vec3 d,float lod){vec2 u=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);return min(textureLod(uEnv,u,lod).rgb,vec3(40.))*uEnvI;}
`;
export const BALL_V=/*glsl*/`
attribute vec4 iP;attribute vec4 iQ;attribute vec2 iF;   // centre + id, rotation, (in pocket, tint)
varying vec3 vO,vWP;flat varying vec4 vP;flat varying vec4 vQ;flat varying vec2 vF;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vO=position;vP=iP;vQ=iQ;vF=iF;vec3 w=iP.xyz+qr(iQ,position)*RAD;vWP=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}
`;
export const BALL_F=/*glsl*/`
precision highp float;
varying vec3 vO,vWP;flat varying vec4 vP;flat varying vec4 vQ;flat varying vec2 vF;
uniform sampler2D tDig,tScuff;uniform vec3 uCloth,uWood;uniform vec4 uFrame;
`+LAMPS+ENV+/*glsl*/`
#include <common>
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
const vec3 IVORY=vec3(.70,.635,.51);
vec3 skin(vec3 o,float id,float aa){
  if(id<.5){vec3 a=abs(o);float m=max(a.x,max(a.y,a.z));float d=sqrt(max(0.,1.-m*m));vec3 c=vec3(.70,.645,.53);return mix(c,vec3(.50,.018,.014),1.-smoothstep(.135-aa,.135+aa,d));}
  int n=int(id+.5);vec3 col=uBCol[n],c=col;
  if(n>8)c=mix(col,IVORY,smoothstep(.535-aa,.535+aa,abs(o.y)));
  float r=length(o.yz);
  float rim=.372;if(r<rim+aa*2.){vec2 q=vec2(-o.z*sign(o.x),o.y)/.70+.5;float dg=0.;
    if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 cell=vec2(float(n%4),float(n/4));vec2 u=(cell+vec2(q.x,1.-q.y))/4.;float s=(textureLod(tDig,u,0.).r-.5)*(20./128.)*.70;dg=smoothstep(-aa*.6,aa*.6,s);}
    c=mix(c,mix(IVORY,vec3(.012),dg),1.-smoothstep(rim-aa,rim+aa,r));}
  return c;}
float holeAt(vec2 q){vec2 a=abs(q);return smoothstep(.050,.062,min(distance(a,abs(uPk[0])),distance(a,abs(uPk[1]))));}
vec3 lampDisc(vec3 P,vec3 R,vec3 vis,float blur){vec3 c=vec3(0.);if(R.y<.03)return c;
  for(int i=0;i<3;i++){vec3 D=uLP[i]-P;vec2 h=R.xz*(D.y/R.y)-D.xz;float d=length(h)/uLR,f=max(blur*length(D)/uLR/R.y,.02);
    float disc=1.-smoothstep(1.-f,1.+f,d),k=.62+.38*sat1(1.-d*d)+2.3*exp(-d*d*22.)-.45*smoothstep(.90,.97,d);
    c+=disc*k*vis[i]/(1.+f*f*1.5);}
  return c*uLC/(PI*uLR*uLR);}
void main(){
  vec3 o=normalize(vO),C=vP.xyz;float id=vP.w,pocket=vF.x;
  float aa=length(fwidth(o))*.75;
  vec3 alb=skin(o,id,aa);
  // hairline scuffs from years of play
  vec3 a=abs(o);vec2 su=a.x>a.y&&a.x>a.z?o.yz:a.y>a.z?o.zx+.37:o.xy+.71;vec3 sc=texture2D(tScuff,su*.62+id*.173).rgb;vec2 sn=(sc.rg-.502)*smoothstep(.030,.004,aa);
  vec3 no=a.x>a.y&&a.x>a.z?vec3(0.,sn):a.y>a.z?vec3(sn.y,0.,sn.x):vec3(sn,0.);
  vec3 Ng=normalize(vWP-C),V=normalize(cameraPosition-vWP),N=normalize(Ng+qr(vQ,no)*.050),Ns=normalize(Ng+qr(vQ,no)*1.2);
  N=normalize(N+V*max(0.,.03-dot(N,V)));float ndv=max(dot(N,V),.001);vec3 R=reflect(-V,N);
  float ao;vec3 bleed;vec3 vis=lampVis(vWP+Ng*.0002,Ng,id,ao,bleed);
  vec3 hv=vec3(1.);if(pocket>.5){hv=vec3(holeVis(vWP,uLP[0]),holeVis(vWP,uLP[1]),holeVis(vWP,uLP[2]));vis*=hv;}
  float amb=pocket>.5?.10+.25*hv.y:1.;
  vec3 E=vec3(0.);for(int i=0;i<3;i++)E+=uLC*lampE(i,vWP,Ng)*vis[i];
  if(pocket>.5)E+=uLC*.42*exp(vWP.y*5.)*(.45+.55*Ng.y);
  // light bounced up off the cloth, dying away towards the contact point
  float h=(vWP.y-C.y)/RAD+1.;vec3 cE=vec3(0.);for(int i=0;i<3;i++)cE+=uLC*lampE(i,vec3(C.x,0.,C.z),vec3(0.,1.,0.));
  vec3 up=uCloth*cE;float dn=.5-.5*Ng.y;
  if(pocket<.5)E+=up*dn*dn*smoothstep(0.,1.5,h)*.95;
  E+=envDir(vec3(Ng.x,abs(Ng.y)*.6+.2,Ng.z),max(uEnvW-3.,0.))*PI*(1.-dn*.85)*ao*amb*.55;
  E+=bleed*cE*.22*(1.-.5*dn);
  vec3 col=alb*E*RECIPROCAL_PI;
  // reflections are traced: lamps, room, cloth, rails and the other balls
  float fw=length(fwidth(R))*.5;vec3 rc=vec3(0.);bool done=false;vec3 P=vWP;
  float lod=clamp(log2(fw*exp2(uEnvW)*.318+1e-5),0.,7.);
  if(pocket<.5){
    #ifdef HQ
    float bt=9.;int hi=-1;for(int i=0;i<16;i++){vec4 b=uBall[i];if(b.w<=0.||abs(float(i)-id)<.5)continue;vec3 oc=P-b.xyz;float B=dot(oc,R),c2=dot(oc,oc)-b.w*b.w,q=B*B-c2;if(q>0.&&B<0.){float t=-B-sqrt(q);if(t<bt){bt=t;hi=i;}}}
    if(hi>=0){vec3 q=P+R*bt,n=normalize(q-uBall[hi].xyz);vec3 e=vec3(0.);for(int i=0;i<3;i++)e+=uLC*lampE(i,q,n);e+=up*.6*(.5-.5*n.y)*smoothstep(-1.,.4,n.y);vec3 r2=reflect(R,n);float f2=.04+.96*pow(1.-sat1(-dot(R,n)),5.);
      rc=uBCol[hi]*e*RECIPROCAL_PI*1.0+f2*(r2.y>0.?lampDisc(q,r2,vec3(1.),.05)+envDir(r2,2.):up*RECIPROCAL_PI);done=true;}
    #endif
    if(!done){vec2 s=sign(R.xz),tw=(s*uH-P.xz)/(R.xz+s*1e-5);float t=min(tw.x,tw.y),yw=P.y+R.y*t;
      if(yw<0.){vec3 q=P+R*(-P.y/R.y);vec3 e=vec3(0.),v2=vec3(1.);float a2=1.;vec3 bl;
        #ifdef HQ
        v2=lampVis(q,vec3(0.,1.,0.),-1.,a2,bl);
        #else
        vec3 z=C-q;a2=1.-RAD*RAD*z.y/pow(dot(z,z),1.5)*.93;v2=vec3(a2*a2);
        #endif
        for(int i=0;i<3;i++)e+=uLC*lampE(i,q,vec3(0.,1.,0.))*v2[i];rc=uCloth*(e*RECIPROCAL_PI+envDir(vec3(0.,1.,0.),7.)*.5*a2)*holeAt(q.xz);done=true;}
      else if(yw<.040){vec3 q=P+R*t,n=tw.x<tw.y?vec3(-s.x,.35,0.):vec3(0.,.35,-s.y);n=normalize(n);vec3 e=vec3(0.);for(int i=0;i<3;i++)e+=uLC*lampE(i,q,n);rc=uCloth*e*RECIPROCAL_PI*smoothstep(-.01,.03,yw)*holeAt(q.xz);done=true;}
      else if(R.y<0.){vec3 q=P+R*((.045-P.y)/R.y);if(P.y>.045&&abs(q.x)<uFrame.x&&abs(q.z)<uFrame.y){vec3 e=vec3(0.);for(int i=0;i<3;i++)e+=uLC*lampE(i,q,vec3(0.,1.,0.));rc=uWood*e*RECIPROCAL_PI+.06*envDir(vec3(R.x,-R.y,R.z),2.);done=true;}}
    }
    if(!done&&uCa.w>0.){vec3 e=uCb.xyz-uCa.xyz;float el=length(e);vec3 u=e/el,r=P-uCa.xyz;float a3=dot(R,u),q=dot(R,r),ur=dot(u,r),den=max(1.-a3*a3,1e-4),s=(a3*ur-q)/den;float hh=clamp(ur+s*a3,0.,el);if(s>0.){float d=distance(P+R*s,uCa.xyz+u*hh);float w=1.-smoothstep(uCa.w*.85,uCa.w*1.1,d);if(w>0.){rc=mix(rc,vec3(.55,.40,.22)*uLC*.5,w);done=w>.9;}}}
  }
  if(!done)rc=envDir(R,lod)*amb+lampDisc(P,R,pocket>.5?hv:vec3(1.),fw);
  float F=.042+.958*pow(1.-ndv,5.);
  // broad halo of the scuffed skin round each lamp
  vec3 hz=vec3(0.);for(int i=0;i<3;i++){vec3 H=normalize(normalize(uLP[i]-P)+V);float nh=sat1(dot(Ns,H));hz+=uLC*lampE(i,P,Ng)*vis[i]*(.030*pow(nh,90.)+sc.b*.35*pow(nh,900.));}
  col=col*(1.-F)+rc*F+hz;
  if(vF.y>0.)col=mix(col,vec3(.75,.05,.03)*(.4+.6*ndv),vF.y);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
export const GUIDE_V=/*glsl*/`
attribute vec4 iA;attribute vec4 iB;attribute vec4 iC;   // A: x0 z0 x1 z1 | B: half width, type, height, phase | C: colour, alpha
varying vec2 vL;varying float vS;flat varying vec4 vA,vB,vC;varying vec3 vW;
void main(){vA=iA;vB=iB;vC=iC;vec3 p;
  if(iB.y<.5){vec2 d=iA.zw-iA.xy;float l=length(d);d/=max(l,1e-5);vec2 n=vec2(-d.y,d.x);float dist=distance(cameraPosition.xz,(iA.xy+iA.zw)*.5)+cameraPosition.y;float W=max(iB.x*5.,.012+dist*.012);
    vec2 q=mix(iA.xy-d*W*.3,iA.zw+d*W*.3,position.x*.5+.5)+n*W*position.z;p=vec3(q.x,iB.z,q.y);vL=vec2(dot(q-iA.xy,d),dot(q-iA.xy,n));vS=l;}
  else if(iB.y<1.5){float W=iA.z*1.9+.012;p=vec3(iA.x+position.x*W,iB.z,iA.y+position.z*W);vL=position.xz*W;vS=iA.z;}
  else{vec2 c=(iA.xy+iA.zw)*.5,h=(iA.zw-iA.xy)*.5;p=vec3(c.x+position.x*h.x,iB.z,c.y+position.z*h.y);vL=position.xz*h;vS=0.;}
  vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
`;
export const GUIDE_F=/*glsl*/`
precision highp float;varying vec2 vL;varying float vS;flat varying vec4 vA,vB,vC;varying vec3 vW;uniform float uT,uDk;
#include <common>
float halo(float g,float core){return g*(1.-core)*(1.+uDk*2.6);}
void main(){float a=0.,k=1.;vec3 c=vC.rgb;
  if(vB.y<.5){float px=fwidth(vL.y),w=max(vB.x,px*(.85+.55*uDk)),d=abs(vL.y);float core=1.-smoothstep(w-px*.8,w+px*.8,d),gl=exp(-d*d/(w*w*7.))*.17;
    float s=vL.x/vS;a=halo(gl,core);k=core/(core+a+1e-4);a+=core;a*=smoothstep(0.,.02,vL.x)*(1.-smoothstep(vS-min(.10,vS*.35),vS,vL.x)*(vB.w>=0.?1.:0.))*step(vL.x,vS);
    if(vB.w>0.){float f=fract(vL.x*3.2-uT*.55);a*=.80+.35*exp(-pow((f-.5)*5.,2.));}}
  else if(vB.y<1.5){float r=length(vL),px=fwidth(r),w=clamp(px*.85,vB.x,max(vB.x*2.2,min(px*.85,.0045))),d=abs(r-vS);float core=1.-smoothstep(w-px*.8,w+px*.8,d);a=halo(exp(-d*d/(w*w*7.))*.15,core);k=core/(core+a+1e-4);a+=core*mix(1.,.75,smoothstep(.002,.006,px))+(vB.w>0.?vB.w*(1.-smoothstep(vS*.2,vS,r)):0.);}
  else{vec2 h=abs(vA.zw-vA.xy)*.5,e=h-abs(vL);float m=min(e.y,vL.x+h.x);a=smoothstep(0.,.05,m)*(.35+.65*smoothstep(-.1,h.x,vL.x))*step(0.,e.x);float px=fwidth(vL.x),l=h.x-vL.x;a=max(a,(1.-smoothstep(.0016,.0016+px*1.5,l))*2.6*smoothstep(0.,.03,e.y));}
  c*=mix(1.,.10,uDk*(1.-k));gl_FragColor=vec4(c,sat(a)*vC.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`.replace('sat(a)','clamp(a,0.,1.)');
export const HAZE_V=/*glsl*/`
attribute vec3 iL;varying vec3 vW;flat varying vec3 vL;void main(){vL=iL;vW=position+iL;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
export const HAZE_F=/*glsl*/`
precision highp float;varying vec3 vW;flat varying vec3 vL;uniform vec3 uLC;uniform float uK,uT,uR0,uR1,uHt;
#include <common>
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 ro=cameraPosition-vL,rd=normalize(vW-cameraPosition);float t1=distance(vW,cameraPosition);
  // cone of radius r(y)=R0 + (-y) k below the shade
  float k=(uR1-uR0)/uHt,A=dot(rd.xz,rd.xz)-k*k*rd.y*rd.y,r0=uR0-k*ro.y,B=dot(ro.xz,rd.xz)+k*r0*rd.y,C=dot(ro.xz,ro.xz)-r0*r0,q=B*B-A*C;float t0=0.;
  if(C>0.&&q>0.&&abs(A)>1e-5){float a=(-B-sqrt(q))/A,b=(-B+sqrt(q))/A;float m=min(a,b);t0=m>0.?m:max(a,b);t0=clamp(t0,0.,t1);}
  float s=0.,dt=(t1-t0)/8.,j=h3(vec3(gl_FragCoord.xy,1.));
  for(int i=0;i<8;i++){vec3 p=ro+rd*(t0+(float(i)+j)*dt);float y=-p.y;if(y<0.)continue;float R=uR0+k*y,r=length(p.xz)/R;float d=(1.-smoothstep(.35,1.,r))/(.16+y*y*1.5)*(1.-smoothstep(uHt*.72,uHt,y));
    s+=d*(.60+.8*ns((p+vL)*vec3(5.,3.,5.)+vec3(uT*.05,uT*.03,-uT*.04)));}
  gl_FragColor=vec4(uLC*s*dt*uK,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
