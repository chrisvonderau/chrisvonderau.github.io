function smooth(a,b,v){let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
function river(x){return 62+sin(x*.052)*5+cos(x*.11)*1.4}
function waterway(x,z){return min(abs(z-river(x))-3.8,hypot((x+80)*.75,z-63)-13,hypot((x-46)*.7,z+9)-10)}
function height(x,z){
 let h=2.15+1.13*cos(x*.093+sin(z*.12))*cos(z*.075)+.45*sin(z*.21+x*.088)+.19*sin(x*.35-z*.14)+.075*sin(z*.93)*sin(.65*x);
 h+=1.6*sin(x*.037+2)*sin(.027*z)+max(0,abs(x)-88)*.25;
 h=mix(h,2.6,1-smooth(5,16,hypot(x-3,z-87)));h=mix(h,2,1-smooth(3,11,hypot(x+36,z-44)));
 h=mix(h,2.1,(1-smooth(4,12,abs(x+54)))*(1-smooth(16,25,abs(z+5))));
 h=mix(max(.56,h),3.4,(1-smooth(23,36,abs(x)))*(1-smooth(-55,-43,z)));
 return mix(-.78+.09*sin(x+z),h,smooth(-2.2,7,waterway(x,z)))+max(0,max(abs(x),abs(z))-113)*1.3
}
function land(){
 let pos=[],idx=[],uv=[],col=[],n=288;
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let x=i-n/2,z=j-n/2,y=height(x,z),k=j*(n+1)+i;
 pos.push(x,y,z);uv.push(x/5,z/5);col.push(1-smooth(.3,3.2,trail(x,z)+.55*sin(x*1.6+z)),smooth(.4,1.45,y),.5+.5*sin(x*.52+z*.39)*cos(x*.26-z*.16));
 if(i<n&&j<n)idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
 const g=geo(pos,idx,uv,col),m=material(0xffffff,'ground_forest',{vertexColors:true,bumpMap:maps.ground_forest,bumpScale:.35});
 m.onBeforeCompile=s=>{s.uniforms.moss={value:maps.ground_moss};s.uniforms.dirt={value:maps.ground_mud};s.fragmentShader='uniform sampler2D moss,dirt;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 vec3 soil=texture2D(dirt,vMapUv*.71).rgb;
 vec3 grass=texture2D(moss,vMapUv*.81).rgb;
 float footpath=smoothstep(.13,.85,vColor.r+soil.r*.7);
 diffuseColor.rgb= mix(mix(diffuseColor.rgb*1.34,grass*vec3(.81,.92,.55),vColor.b*.88),soil*1.48,max(footpath,1.-vColor.g));
 diffuseColor.rgb*=.83+.38*texture2D(moss,vMapUv*.18).g;`)};
 mesh(g,m).castShadow=false;
 water=mesh(new T.PlaneGeometry(284,284,160,160),new T.ShaderMaterial({transparent:true,uniforms:{tm:{value:0},tint:{value:C(0x538778)},sun:{value:V()},rock:{value:maps.rock}},
 vertexShader:`varying vec3 wp;uniform float tm;void main(){vec3 p=position;p.z=.035*sin(p.x*1.6+tm*1.2)*sin(p.y*1.2+tm);wp=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`varying vec3 wp;uniform vec3 tint,sun;uniform sampler2D rock;uniform float tm;
 void main(){vec2 u=wp.xz*.085;float a=texture2D(rock,u+vec2(tm*.038,0.)).r,b=texture2D(rock,u.yx*2.+tm*.021).r;
 vec3 v=normalize(cameraPosition-wp),n=normalize(vec3((a-.3)*.42,1.,(b-.3)*.5));float f=pow(1.-max(0.,dot(n,v)),3.);vec3 r=reflect(-v,n);
 float shine=pow(max(0.,dot(r,sun)),80.);float ripple=.018*sin(u.y*341.+tm*2.+a*19.)+.025*sin(u.x*212.-tm+b*7.);vec3 col=vec3(ripple)*f+tint*(.56+a*.5+f*1.28)+vec3(1.,.77,.45)*shine*2.2;
 gl_FragColor=vec4(col,.79+.17*f);
 #include <colorspace_fragment>
 }`}),scene,0,0,0,false);water.rotation.x=-PI/2;
}
function atmosphere(){
 scene.fog=new T.FogExp2(0xe0c590,.011);
 hemi=new T.HemisphereLight(0xd2edf0,0x989169,1.58);scene.add(hemi);
 sun=new T.DirectionalLight(0xffcb82,3.2);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{near:.5,far:210,left:-51,right:51,top:51,bottom:-51});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.05;sun.shadow.bias=-.0003;sun.shadow.radius=2;scene.add(sun,sun.target);
 flash=new T.DirectionalLight(0xdbf2ff,0);flash.position.set(-4,10,8);scene.add(flash);
 let u={sDir:{value:V()},top:{value:C(0x478da0)},mist:{value:C(0xffde92)},light:{value:1},tm:{value:0}};
 sky=mesh(new T.SphereGeometry(405,36,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:u,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 top,mist,sDir;uniform float light,tm;varying vec3 d;
 float hash(vec2 a){vec3 p=fract(vec3(a.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec2 p){vec2 f=fract(p),s=f*f*(3.-2.*f),i=floor(p);return mix(mix(hash(i),hash(i+vec2(1,0)),s.x),mix(hash(i+vec2(0,1)),hash(i+1.),s.x),s.y);}
 void main(){vec3 n=normalize(d);float h=max(0.,n.y);vec3 col=mix(mist,top,smoothstep(0.,.65,h));
 float a=distance(n,sDir),b=distance(n,normalize(sDir+vec3(.115,-.043,.025)));
 vec3 sun=vec3(1.,.58,.2)*light;col+=sun*(.09/(.065+a)+.03/(.05+b));
 if(h>.02){vec2 p=n.xz/(h+.06)*2.+vec2(tm*.008,0.);
 float f=noise(p)*.56+noise(p*2.15)*.25+noise(p*4.55)*.121+noise(p*9.)*.069+noise(p*21.)*.032;
 col=mix(col,(mist*.62+top*.33)*(.6+f)+sun*.14,smoothstep(.47,.75,f)*.86*smoothstep(.01,.17,h));
 float star=step(.9986,hash(floor(n.xz/(.2+h)*570.)));col+=star*(1.-light)*.48;}
 col+=sun*(3.*(1.-smoothstep(.031,.033,a))+1.8*(1.-smoothstep(.013,.015,b))+.28*exp(-a*14.));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}),scene,0,0,0,false);sky.renderOrder=-20;
 let mtn=material(0xffffff,'rock',{vertexColors:true,side:T.DoubleSide});
 for(let i=0;i<2;i++){let pos=[],idx=[],uv=[],colors=[];for(let j=0;j<=256;j++){
 let a=j*TAU/256,r=134+i*58+9*sin(a*7+i),top=39+26*i+16*cos(a*13+2*i)+7*sin(a*31)+rand(-5,6);
 for(let l=0;l<=6;l++){let k=pos.length/3,dr=r+(l-4)*6+rand(-5,6);
 pos.push(sin(a)*dr,top*l/6-4,cos(a)*dr);uv.push(j/3,l/2);colors.push(...C(l>=5?0x8c9782:0x5e7552).toArray());if(j&&l)idx.push(k,k-1,k-7,k-7,k-1,k-8)}
 }mesh(geo(pos,idx,uv,colors),mtn,scene,0,0,0,false)}
}
function lighting(t,dt){
 const u=sky.material.uniforms,day=game.difficulty===3?.032:clamp(.5+sin(game.time/500*TAU+.42)*.83,.035,1),cloud=game.storm;
 let a=(game.time%500)/500*TAU+.42,dir=u.sDir.value.set(.18+.52*sin(a-.42),.16+.42*max(0,sin(a)), -1).normalize();
 let twilight=1-abs(day*2-1);
 u.light.value=day*(1-.85*cloud);u.top.value.set(0x071028).lerp(C(0x448ea8),day).lerp(C(0x3e535f),cloud*.75);u.mist.value.set(0x37556b).lerp(C(0xffdb9f),day).lerp(C(0x879798),cloud*.78);u.tm.value=game.time;
 scene.fog.color.copy(u.mist.value).lerp(C(0x9eb7a6),day*.45);scene.fog.density=.0091+cloud*.005+(1-day)*.004;
 hemi.intensity=.78+day*1.55;hemi.color.set(0x7baded).lerp(C(0xfff9ee),day);sun.color.set(0x789cd8).lerp(C(0xffdb9f),day);sun.intensity=(.65+day*3.45)*(1-cloud*.74);
 let p=players[0];sun.target.position.set(p.x,0,p.z);sun.position.copy(sun.target.position).addScaledVector(dir,96);
 water.material.uniforms.sun.value.copy(dir);water.material.uniforms.tm.value=t;water.material.uniforms.tint.value.set(0x132a37).lerp(C(0x24584d),day);water.position.y=game.tide;
 flash.intensity*=exp(-11*dt);
 for(let i=0;i<glows.length;i++){let a=glows[i];a.position.x=a.userData.x+sin(t*.06+i)*5;a.material.opacity=(.078+.035*sin(i+t*.25))*(.5+day)}
}
function geology(){
 let stone=material(0xb7b39d,'rock',{bumpMap:maps.rock,bumpScale:.58}),chunk=new T.DodecahedronGeometry(1,1);
 let arr=chunk.attributes.position;for(let i=0;i<arr.count;i++){let x=arr.getX(i),y=arr.getY(i),z=arr.getZ(i),r=1+.14*sin(x*9+z*3)*cos(y*4);arr.setXYZ(i,x*r,y*r,z*r)}chunk.computeVertexNormals();
 let blocks=[];function b(x,y,z,w,h,d,c=0xaaaf95){blocks.push([x,y,z,w,h,d,rand(-.15,.15),rand(-.1,.1),rand(-.17,.17),C(c)])}
 for(let j=0;j<315;j++){let a=rand(-115,115),r=rand(115,135),w=rand(7,20);b(j%2?a:j%4?r:-r,6,j%2?(j%4===1?r:-r):a,w,rand(9,45),w,0x889780)}
 for(let i=0;i<390;i++){let x=rand(-110,110),z=rand(-110,110),r=rand(.27,3.6);if(abs(x+80)<12&&abs(z-55)<13||near(x,z,8)||trail(x,z)<r+4||z<-50&&abs(x)<26)continue;b(x,height(x,z)-.22,z,r,r*rand(.6,1.85),r);if(r>.8)body(x,z,r*.85)}
 for(let x of [-61,-47])for(let z=-21;z<12;z+=3){b(x,4,z,3.45,rand(6,10),4.8,0x667870);body(x,z,3.25);if(x===-61)b(-54,10+rand(-.6,.6),z,9,3.55,4.4,0x7e8279)}
 for(let x=-96;x<=-64;x+=4){b(x,7,42,7,rand(22,33),10);body(x,43,5)}
 instances(chunk,stone,blocks);
 for(let i=0;i<56;i++){let x=rand(-110,110),z=rand(-110,104);let o=glow(scene,x,height(x,z)+rand(1.3,5),z,rand(15,43),0xe4efe5,.08);o.scale.y*=.13;o.userData.x=x;glows.push(o)}
}
function falls(){
 let tex=texture(128,512,(c,w,h)=>{let f=rng(17);for(let i=0;i<2400;i++){c.fillStyle='rgba(235,255,255,'+f()*.18+')';let x=f()*w,y=f()*h;for(let k of [0,-h])c.fillRect(x,y+k,1+f()*2,50+f()*90)}},true);maps.fall=tex;
 const m=flat(0xd1f2ef,{map:tex,side:T.DoubleSide,transparent:true,opacity:.76,depthWrite:false});
 for(let i=0;i<10;i++){let o=mesh(new T.PlaneGeometry(rand(1,3),30),m,scene,-84+i*.88,14+rand(-.4,.4),52+rand(-.4,.4),false);o.rotation.x=-.13;o.rotation.y=rand(-.25,.25)}
 for(let i=0;i<14;i++){let a=glow(scene,-79+rand(-7,7),rand(.5,4),55+rand(-3,3),rand(4,11),0xe6fff6,.14);a.userData.x=a.position.x;glows.push(a)}
}
function weather(){
 let v=[];for(let i=0;i<1800;i++)v.push(rand(-20,20),rand(0,22),rand(-20,20));let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));rain=new T.Points(g,new T.PointsMaterial({size:.09,transparent:true,opacity:.55,color:0xccecff,depthWrite:false}));rain.frustumCulled=false;scene.add(rain);
 let p=[];for(let i=0;i<1500;i++)p.push(rand(-110,110),rand(1.1,9),rand(-112,110));
 let s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(p,3));spores=new T.Points(s,new T.PointsMaterial({map:maps.halo,size:.26,color:0xffda67,transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending}));scene.add(spores)
}
function updateWeather(dt,t){
 let snow=game.season===3,cloud=(1-cos(TAU*clamp((((game.time+10)%168)-60)/71)))/2;
 game.storm=clamp(cloud+(game.season===0?.04:game.season===1?-.19:.13));
 game.tide=game.storm*.96+.1*sin(t*.42);
 if(!snow&&game.storm>.61&&Math.random()<dt*.18){flash.intensity=4;boom(1.8)}
 rain.visible=game.storm>.14||snow;rain.material.opacity=snow?.68:game.storm*.6;rain.material.size=snow?.13:.068;
 let attr=rain.geometry.attributes.position;for(let i=1;i<attr.array.length;i+=3)attr.array[i]=(attr.array[i]-dt*(snow?1.8:14)+22)%22;attr.needsUpdate=true;
 spores.position.set(3*sin(t*.12),sin(t*.66)*.55,cos(t*.19));maps.fall.offset.y=(t*.73)%1;
}
