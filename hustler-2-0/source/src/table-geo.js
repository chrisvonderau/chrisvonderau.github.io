// Hustler 2.0 table geometry, built from BPH.T so the picture and the physics share one set of numbers.
// Everything is written in three.js space (x = table length, y up, z = table width).
import {BufferGeometry,Float32BufferAttribute,ShapeUtils,Vector2} from 'three';
const {PI,sin,cos,sqrt,abs,max,min,hypot,atan2}=Math;
export class Build{
  constructor(x=0){this.p=[];this.n=[];this.t=[];this.x=[];this.i=[];this.k=x}
  v(p,n,t,x){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.t.push(t[0],t[1]);for(let j=0;j<this.k;j++)this.x.push(x?x[j]??0:0);return this.p.length/3-1}
  tri(a,b,c,f){f?this.i.push(a,c,b):this.i.push(a,b,c)}
  // f(i,j) -> [pos, uv, extra]; repeated rows or columns make creases, wrap joins the first and last column's normals
  grid(nu,nv,f,{flip=false,wrap=false}={}){
    const P=[],b=this.p.length/3;
    for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)P.push(f(i,j));
    const N=P.map(()=>[0,0,0]),id=(i,j)=>i*(nv+1)+j,T=[];
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=id(i,j),c=id(i+1,j),d=id(i+1,j+1),e=id(i,j+1);T.push([a,c,d],[a,d,e])}
    const live=[];
    for(const t of T){const[a,c,d]=t.map(q=>P[q][0]),ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
      let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;if(flip){x=-x;y=-y;z=-z}
      if(hypot(x,y,z)<1e-13)continue;live.push(t);for(const q of t){N[q][0]+=x;N[q][1]+=y;N[q][2]+=z}}
    if(wrap)for(let j=0;j<=nv;j++){const a=N[id(0,j)],c=N[id(nu,j)];for(let q=0;q<3;q++)a[q]=c[q]=a[q]+c[q]}
    P.forEach((q,i)=>{const n=N[i],l=hypot(...n)||1;this.v(q[0],[n[0]/l,n[1]/l,n[2]/l],q[1]||[0,0],q[2])});
    for(const[a,c,d]of live)this.tri(b+a,b+c,b+d,flip)}
  // flat polygon: pts -> [pos,uv,extra], plane normal n
  poly(pts,n,uvw2){const c=pts.map(uvw2),b=this.p.length/3,V=c.map(q=>new Vector2(q[0],q[1]));
    pts.forEach(q=>this.v(q[0],n,q[1]||[0,0],q[2]));
    for(const f of ShapeUtils.triangulateShape(V,[])){const[a,d,e]=f.map(q=>pts[q][0]),ux=d[0]-a[0],uy=d[1]-a[1],uz=d[2]-a[2],vx=e[0]-a[0],vy=e[1]-a[1],vz=e[2]-a[2];
      const s=(uy*vz-uz*vy)*n[0]+(uz*vx-ux*vz)*n[1]+(ux*vy-uy*vx)*n[2];this.tri(b+f[0],b+f[1],b+f[2],s<0)}}
  geo(name='aX'){const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(this.p,3));g.setAttribute('normal',new Float32BufferAttribute(this.n,3));g.setAttribute('uv',new Float32BufferAttribute(this.t,2));if(this.k)g.setAttribute(name,new Float32BufferAttribute(this.x,this.k));g.setIndex(this.i);return g}
}
const arc=(cx,cy,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[cx+r*cos(t),cy+r*sin(t)]});
export const TILE=.115;                      // cloth texture tile, metres
export const IRON={r0:.0600,r1:.0750,top:.0512};
// pocket openings: the direction from the hole centre to the table, and the arc the casting covers
export function pocketArc(T,p,r,back=T.hy+T.CW){
  if(p.type==='side'){const s=Math.sign(p.y),d=back-abs(p.y),a=Math.asin(d/r);return s>0?[a,PI-a]:[PI+a,2*PI-a]}
  const d=T.CW-.02,a=Math.asin(d/r),m=atan2(Math.sign(p.y),Math.sign(p.x)),h=PI*3/4-a;return[m-h,m+h]}

export function clothGeo(T){                 // aX: 0 = bed, 1 = cushion ; second value = height of nap run
  const b=new Build(1),hx=T.hx,hy=T.hy,E=.046,r0=.0632,r1=.0578;
  const P=[],q=(x,y)=>P.push([x,y]),lips=[];
  // outline of the bed, corner by corner, with the pocket bites taken out
  const bite=(p)=>{const s=[Math.sign(p.x),Math.sign(p.y)];let a;
    if(p.type==='side'){const A=Math.asin((hy+E-abs(p.y))/r0);a=s[1]>0?[PI-A,2*PI+A]:[-A,PI+A]}
    else{const A=Math.asin((E-.02)/r0),m=atan2(-s[1],-s[0]),h=PI/4+A;a=[m-h,m+h]}
    return a};
  const by=[...T.pockets].map(p=>({p,a:bite(p)})).sort((a,c)=>atan2(a.p.y,a.p.x)-atan2(c.p.y,c.p.x));   // counter-clockwise in x,y
  for(const{p,a}of by){const pts=arc(p.x,p.y,r0,a[1],a[0],22);pts.forEach(v=>P.push(v));lips.push([p,a])}
  b.poly(P.map(v=>[[v[0],0,v[1]],[v[0]/TILE,-v[1]/TILE],[0]]),[0,1,0],q=>[q[0][0],q[0][2]]);
  const prof=[[r0,0],[r0-.0012,-.0002],[r0-.003,-.0011],[r0-.0045,-.0029],[r1,-.0062],[r1,-.012],[r1,-.026]];
  for(const[p,a]of lips)b.grid(28,prof.length-1,(i,j)=>{const t=a[0]+(a[1]-a[0])*i/28,[r,z]=prof[j],x=p.x+r*cos(t),y=p.y+r*sin(t);return[[x,z,y],[x/TILE-z*cos(t)/TILE*1.0,-(y-z*sin(t))/TILE],[0]]},{flip:false});
  // cushions: [depth behind the nose, height]
  const C=[[.0500,.0425],[.0500,.0440],[.0470,.0446],[.0360,.0440],[.0240,.0428],[.0140,.0412],[.0070,.0395],[.0030,.0381],[.0010,.0366],[.0001,.0348],[.0004,.0330],[.0018,.0312],[.0045,.0290],[.0090,.0250],[.0140,.0190],[.0180,.0120],[.0205,.0050],[.0215,-.0005]];
  let L=0;const Ls=C.map((c,i)=>i?L+=hypot(c[0]-C[i-1][0],c[1]-C[i-1][1]):0),R=.0065;
  for(const c of T.cushions){const[A,B,Bb,Ab]=c,len=hypot(B.x-A.x,B.y-A.y),ux=(B.x-A.x)/len,uy=(B.y-A.y)/len;
    const st=[0,.0006,.0015,.003,.0045,.0065,len/2,len-.0065,len-.0045,len-.003,len-.0015,len-.0006,len];
    const cross=ux*(Ab.y-A.y)-uy*(Ab.x-A.x),flip=cross<0;
    const pos=(s,c)=>{const e=min(s,len-s),dm=e<R?R-sqrt(max(0,R*R-(R-e)**2)):0,d=max(c[0],min(dm,.05)),k=d/T.CW,ax=A.x+(Ab.x-A.x)*k,ay=A.y+(Ab.y-A.y)*k,bx=B.x+(Bb.x-B.x)*k,by=B.y+(Bb.y-B.y)*k,f=s/len;return[ax+(bx-ax)*f,c[1],ay+(by-ay)*f]};
    b.grid(st.length-1,C.length-1,(i,j)=>{const p=pos(st[i],C[j]);return[p,[(p[0]*ux+p[2]*uy)/TILE,Ls[j]/TILE],[1]]},{flip:flip});
    for(const e of[0,1]){const s=e?len:0,J=[[A,Ab],[B,Bb]][e],jx=J[1].x-J[0].x,jy=J[1].y-J[0].y,l=hypot(jx,jy),n=[-jy/l,0,jx/l],mx=(A.x+B.x)/2-J[0].x,my=(A.y+B.y)/2-J[0].y;if(n[0]*mx+n[2]*my>0){n[0]*=-1;n[2]*=-1}
      const q=C.map(c=>{const d=max(c[0],R);return[pos(s,[d,c[1]]),[d/TILE+.4,c[1]/TILE],[1]]});q.push([pos(s,[.05,-.0005]),[.05/TILE+.4,0],[1]]);b.poly(q,n,v=>[hypot(v[0][0]-J[0].x,v[0][2]-J[0].y),v[0][1]])}}
  return b.geo('aX')}

const rr=(hx,hy,r,n)=>{const o=[];for(let k=0;k<4;k++){const sx=k===0||k===3?1:-1,sy=k<2?1:-1;for(let i=0;i<=n;i++){const a=k*PI/2+i/n*PI/2;o.push([sx*(hx-r)+r*cos(a),sy*(hy-r)+r*sin(a),cos(a),sin(a)])}}o.push([...o[0]]);let L=0;o.forEach((p,i)=>{if(i)L+=hypot(p[0]-o[i-1][0],p[1]-o[i-1][1]);p.push(L)});return o};

export function woodGeo(T){                  // aX: [frieze u, frieze v, frieze on]
  const b=new Build(3),X1=T.frame.x1,Y1=T.frame.y1,xi=T.hx+T.CW,yi=T.hy+T.CW,z1=T.railWoodZ,rc=.0668,RO=.052,px=T.hx+.02,py=T.hy+.02,sy=T.hy+.036;
  // rail profiles, [inset, height]; inner edges hug the cushion, outer edges are a full thumbnail round over a bead
  const q=(r,n)=>Array.from({length:n+1},(_,i)=>{const a=i/n*PI/2;return[r*(1-sin(a)),z1-r*(1-cos(a))]});
  const outer=[...q(.017,7),[0,.004],[0,.004],[.0035,.001],[.0035,.001],[.0012,-.004],[.0002,-.0085],[.0012,-.013],[.0035,-.018],[.0035,-.018],[.0035,-.046]],inner=[...q(.0022,3)];while(inner.length<outer.length)inner.push([0,.014]);
  const S=[...outer.keys()].map(j=>j?hypot(outer[j][0]-outer[j-1][0],outer[j][1]-outer[j-1][1]):0);for(let j=1;j<S.length;j++)S[j]+=S[j-1];
  // pts: [x,y], cls[i] = class of the edge i -> i+1 : 'i' inner, 'o' outer, 's' seam
  const piece=(pts,cls,end,off,fx,fy)=>{const n=pts.length,flip=fx*fy<0,area=ShapeUtils.area(pts.map(p=>new Vector2(p[0],p[1])))>0?1:-1;
    const en=pts.map((p,i)=>{const r=pts[(i+1)%n],dx=r[0]-p[0],dy=r[1]-p[1],l=hypot(dx,dy);return[dy/l*area,-dx/l*area]});   // outward
    const at=(i,j)=>{const a=(i+n-1)%n,ca=cls[a],cb=cls[i],da=ca==='o'?outer[j][0]:ca==='i'?inner[j][0]:0,db=cb==='o'?outer[j][0]:cb==='i'?inner[j][0]:0,z=ca==='o'||cb==='o'?outer[j][1]:inner[j][1];
      const[ax,ay]=en[a],[bx,by]=en[i],D=ax*by-ay*bx;let dx,dy;if(abs(D)<1e-3){const m=(da+db)/2;dx=-(ax+bx)/2*m;dy=-(ay+by)/2*m}else{dx=(-da*by+db*ay)/D;dy=(-db*ax+da*bx)/D}
      return[pts[i][0]+dx,z,pts[i][1]+dy]};
    const uv=(p,s)=>{const o=end?p[0]:p[2],l=end?p[2]:p[0];return[l/.90*fx*(end?0:1)+(end?l/.90:0)+off,(o*(end?fx:fy)+s)/.45+off*.7]};
    const M=p=>[p[0]*fx,p[1],p[2]*fy];
    b.poly(pts.map((_,i)=>{const p=at(i,0);return[M(p),uv(p,0)]}),[0,1,0],v=>[v[0][0],v[0][2]]);
    // walls: runs of same-class edges share smooth normals through grid()
    let s0=cls.findIndex((c,i)=>c==='s'&&cls[(i+1)%n]!=='s');
    for(let k=0;k<n;){const i=(s0+1+k)%n;if(cls[i]==='s'){k++;continue}let m=0;while(cls[(i+m)%n]===cls[i]&&m<n)m++;
      const o=cls[i]==='o',idx=[];for(let e=0;e<=m;e++){const w=(i+e)%n;idx.push(w);if(e&&e<m){const a=en[(w+n-1)%n],c=en[w];if(a[0]*c[0]+a[1]*c[1]<.85)idx.push(w)}}
      const nj=o?outer.length-1:4;b.grid(idx.length-1,nj,(e,j)=>{const p=at(idx[e],j);return[M(p),uv(p,o?S[j]:0)]},{flip:(area>0)===flip?true:false});k+=m}};
  const cx=px-sqrt(rc*rc-(yi-py)**2),aC=atan2(yi-py,cx-px),aS=Math.asin((yi-sy)/rc),A45=PI/4,O=[X1-RO,Y1-RO],o45=[O[0]+RO*cos(A45),O[1]+RO*sin(A45)];
  // long rail, right half at +y: seam x=0 -> side pocket -> cushion line -> corner pocket -> mitre -> outer edge
  { const p=[],c=[],add=(v,k)=>{p.push(v);c.push(k)};
    const s=arc(0,sy,rc,PI/2,aS,14);s.forEach((v,i)=>add(v,'i'));const k=arc(px,py,rc,aC,A45,14);k.forEach((v,i)=>add(v,i===k.length-1?'s':'i'));
    const r=arc(O[0],O[1],RO,A45,PI/2,8);r.forEach(v=>add(v,'o'));add([0,Y1],'s');
    [[1,1,.1],[-1,1,.1],[1,-1,.61],[-1,-1,.61]].forEach(([a,d,o])=>piece(p,c,false,o,a,d)) }
  { const p=[],c=[],add=(v,k)=>{p.push(v);c.push(k)};
    const y2=py-sqrt(rc*rc-(xi-px)**2),a2=atan2(y2-py,xi-px);
    arc(px,py,rc,A45,a2,14).forEach(v=>add(v,'i'));const m=arc(px,-py,rc,-a2,-A45,14);m.forEach((v,i)=>add(v,i===m.length-1?'s':'i'));
    arc(X1-RO,-(Y1-RO),RO,-A45,0,8).forEach(v=>add(v,'o'));const r=arc(O[0],O[1],RO,0,A45,8);r.forEach((v,i)=>add(v,i===r.length-1?'s':'o'));
    piece(p,c,true,.15,1,1);piece(p,c,true,.58,-1,1) }
  // cabinet: apron with a carved frieze between two mouldings
  const ap=rr(X1-.010,Y1-.010,.046,8),F0=-.074,F1=-.158;
  const A=[[-.004,-.040],[-.004,-.046],[-.004,-.046],[-.010,-.050],[-.016,-.056],[-.018,-.062],[-.018,-.062],[-.022,-.064],[-.022,-.068],[-.022,-.068],[-.028,-.070],[-.028,F0],[-.028,F0],[-.028,F1],[-.028,F1],[-.028,-.162],[-.022,-.164],[-.022,-.164],[-.0215,-.170],[-.018,-.176],[-.0125,-.181],[-.010,-.188],[-.0125,-.195],[-.018,-.199],[-.018,-.199],[-.030,-.201],[-.040,-.201]];
  let al=0;const As=A.map((a,i)=>i?al+=hypot(a[0]-A[i-1][0],a[1]-A[i-1][1]):0),per=ap[ap.length-1][4],nT=Math.round(per/(2*(F0-F1)));
  b.grid(ap.length-1,A.length-1,(i,j)=>{const o=ap[i],a=A[j],f=j===12||j===13;return[[o[0]+o[2]*a[0],a[1],o[1]+o[3]*a[0]],[o[4]/.9,As[j]/.45+.2],[o[4]/per*nT,j===13?0:1,f?1:0]]},{flip:false});
  // legs: panelled block, turned and reeded baluster, bun foot
  const Lg=[[.050,-.300],[.058,-.304],[.064,-.312],[.064,-.312],[.060,-.318],[.044,-.330],[.040,-.340],[.040,-.340],[.052,-.346],[.055,-.353],[.052,-.360],[.052,-.360],[.046,-.366],[.056,-.392],[.069,-.430],[.074,-.470],[.071,-.510],[.060,-.560],[.050,-.605],[.045,-.640],[.045,-.640],[.055,-.646],[.058,-.654],[.055,-.662],[.055,-.662],[.044,-.668],[.044,-.676],[.056,-.690],[.066,-.708],[.070,-.728],[.066,-.750],[.054,-.768],[.050,-.776],[.050,-.790]];
  for(const sx of[-1,1])for(const sz of[-1,1]){const lx=sx*(X1-.118),lz=sz*(Y1-.118);
    b.grid(48,Lg.length-1,(i,j)=>{const t=-i/48*2*PI,[r,y]=Lg[j],k=y<-.37&&y>-.63?1-.055*abs(sin(t*12))**.6*min(1,(y+.63)*12,(-.37-y)*14):1;return[[lx+r*k*cos(t),y,lz+r*k*sin(t)],[y/.9+.3*sx,i/48*.42/.45],[0,0,0]]},{wrap:true});
    const bl=rr(.066,.066,.008,3),Bp=[[-.004,-.190],[-.004,-.200],[-.004,-.200],[0,-.204],[0,-.290],[-.004,-.296],[-.016,-.300],[-.066,-.300]];
    b.grid(bl.length-1,Bp.length-1,(i,j)=>{const o=bl[i],a=Bp[j];return[[lx+o[0]+o[2]*a[0],a[1],lz+o[1]+o[3]*a[0]],[a[1]/.9+.6,o[4]/.45],[0,0,0]]},{flip:false})}
  b.poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(v=>[[v[0]*(X1-.03),-.2,v[1]*(Y1-.03)],[0,0]]),[0,-1,0],v=>[v[0][0],v[0][2]]);
  return b.geo('aX')}

export function ironGeo(T){                  // pocket castings and screws
  const b=new Build(),{r0,r1,top}=IRON,z0=T.railWoodZ-.001,w=(r1-r0)/2,m=(r0+r1)/2;
  const X=[[-w,.031],[-w,.0455],[-w+.0008,.0492],[-w+.0028,.0508],[-w+.0055,top],[w-.0045,top],[w-.0022,.0504],[w-.0006,.0488],[w,.0468],[w,z0]];
  for(const p of T.pockets){const a=pocketArc(T,p,m),e=w/m,st=[];for(let k=0;k<6;k++)st.push([a[0]-e*cos(k/6*PI/2)*.62,sin(k/6*PI/2)]);for(let k=0;k<=36;k++)st.push([a[0]+(a[1]-a[0])*k/36,1]);for(let k=5;k>=0;k--)st.push([a[1]+e*cos(k/6*PI/2)*.62,sin(k/6*PI/2)]);
    b.grid(st.length-1,X.length-1,(i,j)=>{const[t,s]=st[i],c=X[j],r=m+c[0]*max(s,.001),y=j===0&&s<1?T.railWoodZ-.004:c[1]>z0?z0+(c[1]-z0)*(.35+.65*s):c[1];return[[p.x+r*cos(t),y,p.y+r*sin(t)],[t*m*8,j*.05]]},{flip:false});
    for(const t of[a[0]+.02,(a[0]+a[1])/2,a[1]-.02]){const cx=p.x+m*cos(t),cz=p.y+m*sin(t);b.grid(14,4,(i,j)=>{const h=i/14*2*PI,k=j/4*PI/2,r=.0036*sin(k);return[[cx+r*cos(h),top-.0006+.0017*cos(k),cz+r*sin(h)],[0,0]]},{wrap:true,flip:true})}}
  return b.geo()}

export function pocketGeo(T){                // aX: colour rgb, kind (0 leather, 1 cord, 2 black)
  const b=new Build(4),LE=[.105,.048,.026,0],CO=[.62,.50,.33,1];
  for(const p of T.pockets){const a=pocketArc(T,p,.06);a[0]-=.16;a[1]+=.16;
    const C=[[.0608,.0400],[.0608,.0330],[.0597,.0322],[.0592,.010],[.0580,-.008],[.0574,-.020]];
    b.grid(30,C.length-1,(i,j)=>{const t=a[0]+(a[1]-a[0])*i/30,[r,y]=C[j];return[[p.x+r*cos(t),y,p.y+r*sin(t)],[t*.06/.11,y/.11],LE]});
    const D=[[.0586,-.0225],[.0574,-.026],[.0562,-.034],[.0552,-.052],[.0545,-.070],[.0535,-.0735],[.0525,-.0765],[.0530,-.0805],[.0550,-.0820]];
    b.grid(40,D.length-1,(i,j)=>{const t=i/40*2*PI,[r,y]=D[j];return[[p.x+r*cos(t),y,p.y+r*sin(t)],[t*.06/.11,y/.11],LE]},{wrap:true});
    // cotton net: two families of cords on a sagging bowl, knotted to a ring
    const bowl=u=>{const y=-.078-u*.098,k=min(1,max(0,(u-.62)/.38));return[.0545-.004*u-(.0545-.004)*(1-sqrt(max(0,1-k*k*.985)))*.96,y]},N=12,SG=11;
    for(const d of[-1,1])for(let q=0;q<N;q++){const cen=i=>{const u=min(1,i/SG*1.0),[r,y]=bowl(u),t=q/N*2*PI+d*u*1.05+(d<0?PI/N:0)*0,o=d*.0006*sin(u*N*2);return[(r+o)*cos(t),y,(r+o)*sin(t)]};
      b.grid(SG,4,(i,j)=>{const c=cen(i),e=cen(min(SG,i+.4)),f=cen(max(0,i-.4));let tx=e[0]-f[0],ty=e[1]-f[1],tz=e[2]-f[2],l=hypot(tx,ty,tz);tx/=l;ty/=l;tz/=l;const rl=hypot(c[0],c[2])||1,nx=-c[0]/rl,nz=-c[2]/rl,k=nx*tx+nz*tz;let ax=nx-tx*k,ay=-ty*k,az=nz-tz*k;l=hypot(ax,ay,az)||1;ax/=l;ay/=l;az/=l;const bx=ty*az-tz*ay,by=tz*ax-tx*az,bz=tx*ay-ty*ax,h=j/4*2*PI,R=.00125;
        return[[p.x+c[0]+(ax*cos(h)+bx*sin(h))*R,c[1]+(ay*cos(h)+by*sin(h))*R,p.y+c[2]+(az*cos(h)+bz*sin(h))*R],[i*1.6,j/4],CO]},{wrap:false,flip:true})}
    const w=[[.070,-.028],[.070,-.190],[0,-.191]];b.grid(20,2,(i,j)=>{const t=i/20*2*PI,[r,y]=w[j];return[[p.x+r*cos(t),y,p.y+r*sin(t)],[0,0],[.006,.005,.004,2]]},{wrap:true})}
  return b.geo('aX')}

export function sightGeo(T){                 // mother-of-pearl diamonds, let into the rails with a hair of ebony round them
  const b=new Build(2),y0=T.railWoodZ,oy=T.hy+T.CW+T.RAIL*.47,ox=T.hx+T.CW+T.RAIL*.47,L=[];let id=0;
  for(const s of[-1,1]){for(const k of[-.75,-.5,-.25,.25,.5,.75])L.push([k*T.hx,s*oy,0]);for(const k of[-.5,0,.5])L.push([s*ox,k*T.hy,1])}
  for(const[x,z,e]of L){id++;const a=.0135,w=.0068,g=.0010;const at=(u,v,y,q)=>[[x+(e?v:u),y,z+(e?u:v)],[u/.02+id*.37,v/.02+id*.61],[id/18,q]];
    b.poly([[-a-g*2,0],[0,-w-g*1.2],[a+g*2,0],[0,w+g*1.2]].map(v=>at(v[0],v[1],y0+.00015,1)),[0,1,0],v=>[v[0][0],v[0][2]]);
    b.poly([[-a,0],[0,-w],[a,0],[0,w]].map(v=>at(v[0],v[1],y0+.0003,0)),[0,1,0],v=>[v[0][0],v[0][2]])}
  return b.geo('aX')}

// ---- cue: tip at the origin, butt along +Y. aX = distance from the tip
export const cueR=s=>s<.034?.0063:s<.30?.0063+(s-.034)*.0014:s<.74?.00667+((s-.30)/.44)**1.25*.0043:.01097+(s-.74)/.73*.0036;
export function cueGeo(){const b=new Build(1),P=[[0,0],[.0018,.0001],[.0034,.0005],[.0048,.0012],[.0057,.0022],[.00625,.0034],[.0064,.005],[.0064,.0092],[.0063,.0094],[.0063,.0094],[.0063,.034]];
  for(const s of[.12,.2,.3,.4,.5,.6,.68,.74,.85,1.0,1.2,1.4,1.452])P.push([cueR(s),s]);P.push([.0146,1.4605],[.0146,1.4605],[.0143,1.466],[.0125,1.4705],[.008,1.4715],[0,1.4718]);
  b.grid(32,P.length-1,(i,j)=>{const t=-i/32*2*PI,[r,y]=P[j];return[[r*cos(t),y,r*sin(t)],[i/32,y],[y]]},{wrap:true});return b.geo('aX')}

// ---- lamp: three shades on a brass bar
export const LAMP={y:.955,x:[-.66,0,.66],R:.165};
export function lampGeos(){const {y:Y,x:XS,R}=LAMP,glass=new Build(),inner=new Build(1),brass=new Build(),N=56;
  const lathe=(b,x,P,flip,ex,seg=N,z=0)=>b.grid(seg,P.length-1,(i,j)=>{const t=i/seg*2*PI,[r,y]=P[j];return[[x+r*cos(t),y,z+r*sin(t)],[i/seg,j/(P.length-1)],ex?[ex(j/(P.length-1))]:0]},{wrap:true,flip});
  const dome=k=>{const a=k*PI/2;return[.030+(R-.030)*sin(a)**.92,Y+.118*cos(a)**1.05]};
  const tube=(b,A,B,r,n=12)=>{const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=hypot(...d),u=d.map(v=>v/l),s=abs(u[1])>.9?[1,0,0]:[0,1,0],p=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]],pl=hypot(...p);p.forEach((v,i)=>p[i]=v/pl);const q=[u[1]*p[2]-u[2]*p[1],u[2]*p[0]-u[0]*p[2],u[0]*p[1]-u[1]*p[0]];
    b.grid(n,1,(i,j)=>{const h=i/n*2*PI,c=j?B:A;return[[0,1,2].map(k=>c[k]+(p[k]*cos(h)+q[k]*sin(h))*r),[i/n,j]]},{wrap:true,flip:false})};
  const by=Y+.255;
  for(const x of XS){const D=Array.from({length:15},(_,i)=>dome(i/14));lathe(glass,x,D,false);
    lathe(brass,x,[[R-.0005,Y+.004],[R+.0025,Y+.003],[R+.0032,Y],[R+.0025,Y-.0035],[R-.001,Y-.0045],[R-.004,Y-.003],[R-.004,Y+.002]],true);      // rolled brass rim
    lathe(inner,x,D.map(([r,y])=>[max(.001,r-.0035),y-.003]),true,u=>u);
    lathe(inner,x,Array.from({length:9},(_,i)=>{const a=i/8*PI;return[max(.0002,.031*sin(a)),Y+.050+.036*cos(a)]}),true,()=>2,20);                      // bulb
    lathe(brass,x,[[.001,Y+.176],[.006,Y+.175],[.008,Y+.166],[.013,Y+.162],[.013,Y+.156],[.013,Y+.156],[.022,Y+.150],[.027,Y+.140],[.027,Y+.134],[.027,Y+.134],[.034,Y+.129],[.036,Y+.122],[.034,Y+.113],[.030,Y+.110]],true,null,32);
    tube(brass,[x,Y+.17,0],[x,by,0],.0045);lathe(brass,x,[[.0005,by+.018],[.010,by+.014],[.0155,by],[.010,by-.014],[.0005,by-.018]],true,null,20)}
  tube(brass,[XS[0]-.10,by,0],[XS[2]+.10,by,0],.0095,16);
  for(const s of[-1,1]){const x=XS[2]*s+.10*s;brass.grid(16,8,(i,j)=>{const t=i/16*2*PI,a=j/8*PI,r=.0165*sin(a);return[[x-.0165*cos(a),by+r*cos(t),r*sin(t)],[0,0]]},{wrap:true,flip:true});tube(brass,[XS[2]*s*.5,by,0],[XS[2]*s*.5,by+1.35,0],.0045,10);lathe(brass,XS[2]*s*.5,[[.0005,by+.018],[.010,by+.014],[.0155,by],[.010,by-.014],[.0005,by-.018]],true,null,20)}
  return{glass:glass.geo(),inner:inner.geo('aX'),brass:brass.geo()}}
