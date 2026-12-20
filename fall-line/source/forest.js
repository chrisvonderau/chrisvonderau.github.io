// Radial branch cards keep individual needles legible without a mesh per twig.
let foliage;
function pineMaterial(){
 if(foliage)return foliage;
 let t=canvTex(1024,1024,(p,w,h)=>{
 let rand=rng(711);
 function line(x,y,u,v,color,weight){p.strokeStyle=color;p.lineWidth=weight;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()}
 for(let j=0;j<2;j++){
  let cx=256+j*512;
  line(cx,1024,cx,50,'#322e2d',13);
  for(let i=0;i<180;i++){
   let a=1-i/182,y=24+a*893,t=(.12+rand()*.76)*PI+(rand()<.5?0:PI),l=(30+a*191)*(.6+.43*rand()),x1=cx+sin(t)*l,y1=y+(.5+rand()*.16)*l-20;
   let b=j?.8:.42, c=cos(t),v=c<0?'#183333':'#39534a',light=c<0?'#96b3c7':'#eef8ff';
   line(cx,y,x1,y1,v,5+3*a);
   for(let r=0;r<42;r++){
    let u=r/42,px=lerp(cx,x1,u),py=lerp(y,y1,u)+sin(u*PI)*l*.12;
    let dx=(l*.13+12)*(rand()-.5)*2+sin(t)*12,dy=(l*.24+10)*(.66+rand()*.64)*(1-u*.4);
    line(px,py,px+dx,py+dy,v,6+rand()*7);
    for(let k=0;k<5;k++)line(px+dx*k/5,py+dy*k/5,px+dx*k/5+rand()*20-10,py+dy*k/5+13,v,3);
    if(rand()<b){
     line(px,py-5,px+dx*.89,py+dy*.57,'#748fa6',10);
     line(px,py-8,px+dx*.76,py+dy*.39-5,light,5+rand()*7);
    }
   }
  }
 }
 });
 t.anisotropy=1;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
 return foliage=new T.MeshLambertMaterial({map:t,alphaTest:.44,side:T.DoubleSide})
}
function fir(style){
 return geo('fir'+style,()=>{
  let a=[],uv=[],idx=[];
  for(let i=0;i<3;i++){
   let k=i*4,q=PI*i/3,d=.263;
   for(let [x,y] of [[-1,0],[1,0],[1,1],[-1,1]]){
    a.push(x*d*cos(q),y,x*d*sin(q));uv.push((style+(x+1)*.5)*.5,y)
   }
   idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  return shaped(a,idx,uv)
 })
}
// Triangular interpolation matches the visible snow mesh on steep banks.
function meshHeight(x,s){
 let j=floor(s),d=env.distances,t=s-j,offset=x-lerp(route(j),route(j+1),t),i=1;
 while(i<d.length-1&&d[i]<offset)i++;
 let u=clamp((offset-d[i-1])/(d[i]-d[i-1])),h=(a,k)=>ground(route(a)+d[k],a);
 return u>t?h(j,i-1)*(1-u)+h(j,i)*(u-t)+h(j+1,i)*t:h(j,i-1)*(1-t)+h(j+1,i-1)*(t-u)+h(j+1,i)*u
}
