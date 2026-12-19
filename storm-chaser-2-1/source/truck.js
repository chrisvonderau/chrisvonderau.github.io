function halo(parent,x,y,z,size,color,strength=1){
 let c=canvas(96),g=c.getContext('2d'),a=g.createRadialGradient(48,48,0,48,48,48);
 for(let [r,v] of [[0,1],[.11,.74],[.32,.22],[.66,.056],[1,0]])a.addColorStop(r,'rgba(255,255,255,'+v+')');
 g.fillStyle=a;g.fillRect(0,0,96,96);let s=new T.Sprite(new T.SpriteMaterial({map:tex(c),color,transparent:true,opacity:strength,blending:T.AdditiveBlending,depthWrite:false}));s.scale.set(size,size,1);s.position.set(x,y,z);parent.add(s);return s
}
function makeRig(index){
 const base=group(scene),p=group(base),b=batch(),body=rigs[index].paint,steel=0x979e9d,matte=0x171f22,shade=0x2c383e,rubber=0x101313,armor=index===2,lab=index===1;
 let flare=armor?1.31:1.17;
 let orange=paint(body,{specular:0xe5dfc7,shininess:27}),glass=paint(0x112c37,{specular:0x9bdbed,shininess:55}),white=basic(0xe5f8f4),redLight=basic(0xff301a);
 let wheels=[],signals=[],taillights=[];
 let wear=tex(images.pave,true);wear.repeat.set(2,1);orange.bumpMap=wear;orange.bumpScale=.014;orange.shininess=22;
 const reflections=tex(images.clouds);reflections.mapping=T.EquirectangularReflectionMapping;
 orange.envMap=reflections;orange.combine=T.MixOperation;orange.reflectivity=.14;
 glass.envMap=reflections;glass.combine=T.MixOperation;glass.reflectivity=.37;assets.add(reflections);assets.add(wear);
 b.add(0,.73,0,2.17,.28,5.05,rubber);
 box(p,0,1.16,0,2.26,.8,5.32,orange);box(p,0,1.58,-1.9,2.2,.145,1.57,orange,-.079);box(p,0,1.64,-1.76,1.48,.13,1.28,orange,-.086);
 b.add(0,1.22,-2.681,1.48,.68,.09,matte);b.add(0,.72,-2.71,2.42,.28,.27,shade);b.add(0,.82,2.72,2.43,.24,.26,matte);
 for(let k=0;k<6;k++)b.add(0,1+k*.085,-2.735,1.45,.018,.04,steel);
 box(p,0,2,-1.03,2.12,.97,.08,glass,.48);box(p,0,2,.99,2.1,.88,.09,glass,.09);
 box(p,0,2.43,.07,2.18,.14,2.08,orange);
 b.add(0,1.66,1.84,2.16,.09,1.57,rubber);box(p,0,1.32,2.63,2.23,.61,.18,orange);b.add(0,1.665,2.61,2.22,.075,.18,matte);
 for(let i=0;i<11;i++)b.add(i*.179-.895,1.682,1.864,.032,.018,1.37,0x323d42);
 for(let i=0;i<5;i++)b.add(-.38+i*.19,2.196,1.083,.014,.25,.06,0x303b41);
 b.add(0,1.535,2.732,.46,.092,.06,rubber);b.add(0,.963,2.699,1.8,.055,.08,shade);
 sticker(p,0,1.26,2.735,1.41,.235,labelTexture('I N T E R C E P T','#182126','transparent'));
 sticker(p,0,.82,2.862,.62,.204,labelTexture('NC  •  SC 02','#122333','#e5e1cc',384,130,86));
 b.add(0,.49,2.63,.21,.28,.54,rubber);b.add(0,.45,2.88,.16,.14,.11,steel);
 for(let j of [-1,1]){
 box(p,j*1.049,1.97,.055,.12,.86,1.95,glass,0,0,j*.063);
 b.add(j*1.045,1.99,-1.036,.138,.99,.135,body,.48);b.add(j*1.036,2,.105,.156,.89,.105,matte);
 b.add(j*1.03,1.99,1.005,.2,.89,.151,body,.1);
 b.add(j*1.11,1.58,.065,.11,.072,2.05,matte);
 b.add(j*1.17,.655,0,.28,.13,2.15,shade);
 b.add(j*1.167,.973,.013,.09,.155,2.11,rubber);
 b.add(j*1.24,1.845,-.8,.4,.074,.075,shade);
 b.add(j*1.4,1.939,-.8,.24,.27,.22,matte);b.add(j*1.4,1.94,-.685,.19,.218,.04,steel);
 for(let k of [-.18,.806])b.add(j*1.149,1.44,k,.05,.072,.256,shade);
 box(p,j*.937,1.353,-2.7,.36,.24,.081,white);
 b.add(j*1.086,1.525,1.845,.135,.26,1.66,body);
 b.add(j*1.086,1.67,1.84,.135,.045,1.65,matte);
 b.add(j*1.008,1.316,2.709,.229,.615,.111,matte);
 box(p,j*1.012,1.33,2.78,.176,.512,.044,redLight);
 box(p,j*1.012,1.226,2.808,.176,.077,.024,white);
 taillights.push(halo(p,j*1.012,1.379,2.84,1.22,0xff2816,.62));
 b.add(j*.82,2.576,.073,.083,.187,1.81,matte);
 for(let k of [-.6,.65])b.add(j*.82,2.623,k,.12,.08,.12,steel);
 for(let k of [-1,1]){
 let z=k*1.752,g=group(p,j*flare,.59,z),roll=group(g);
 let tire=cyl(roll,0,0,0,.577,.406,0x131617,22);tire.rotation.z=PI/2;
 for(let a=0;a<18;a++){let f=a*TAU/18;b.add(j*1.093,.58+sin(a*PI/17)*.696,z+cos(a*PI/17)*.696,.39,.139,.18,rubber,PI/2-a*PI/17);
 }
 let rim=cyl(roll,j*.211,0,0,.346,.044,shade,18);rim.rotation.z=PI/2;
 cyl(roll,j*.241,0,0,.209,.066,rubber,15).rotation.z=PI/2;
 let nuts=batch();
 for(let k=0;k<12;k++){let f=k*TAU/12;nuts.add(j*.27,.269*cos(f),.269*sin(f),.045,.137,.043,steel,f)}
 for(let k=0;k<24;k++){let f=k*TAU/24;nuts.add(0,.58*cos(f),.58*sin(f),.41,.046,.087,0x181b1b,f)}
 nuts.build(roll);wheels.push({g,roll,front:k<0})
 }
 if(armor){b.add(j*1.21,.796,0,.14,.86,2.28,shade,0,0,j*.12);for(let k=0;k<8;k++)b.add(j*1.164,1.98,k*.226-.796,.063,.72,.056,steel)}
 for(let k=0;k<3;k++)b.add(j*.71,1.77+k*.084,1.49,.43,.082,.62,k===1?0xe49735:matte)
 b.add(j*.81,1.996,1.5,.059,.48,.057,matte);
 let aerial=beam(p,[j*.94,1.64,2.21],[j*1.045,3.55,2.44],.024,0x131719);
 b.add(j*.94,1.84,2.214,.076,.41,.076,matte)
 }
 b.add(0,2.668,.2,1.96,.095,1.19,rubber);
 if(lab){
 b.add(0,2.042,1.817,2.15,.866,1.45,body);b.add(0,2.06,2.55,1.76,.5,.05,glass.color.getHex());b.add(0,2.469,1.83,2.26,.09,1.63,matte);
 sticker(p,0,2.064,2.59,1.49,.28,labelTexture('FIELD RESEARCH','#fafefe','#15363e'))
 }else{
 b.add(0,1.85,1.55,.817,.307,.791,shade);
 for(let i=-1;i<=1;i++)b.add(i*.27,1.861,1.95,.06,.33,.03,steel)
 }
 cyl(p,.39,2.794,.357,.36,.152,matte,20);ball(p,.39,2.885,.357,.35,.245,.35,0xf3efde);
 cyl(p,-.567,2.99,.35,.039,.697,matte);
 let windCup=group(p,-.567,3.31,.35);
 for(let i=0;i<3;i++){let a=i*TAU/3;beam(windCup,[0,0,0],[cos(a)*.3,0,sin(a)*.3],.025,matte);ball(windCup,cos(a)*.3,0,sin(a)*.3,.081,.069,.085,0x0f1618)}
 for(let i=-1;i<=1;i++){b.add(i*.66,2.61,-.79,.642,.13,.19,shade);box(p,i*.66,2.61,-.897,.568,.095,.05,white)}
 for(let i of [-1,1]){box(p,i*.676,2.815,.768,.51,.155,.15,basic(0xff9b18));signals.push(halo(p,i*.676,2.845,.869,1.52,0xff8a16))}
 box(p,0,2.427,1.144,.61,.063,.052,redLight);b.build(p);
 let shadow=mesh(base,new T.CircleGeometry(1,32),basic(0x040809,{transparent:true,opacity:.58,depthWrite:false}));shadow.scale.set(1.592,3.37,1);shadow.rotation.x=-PI/2;shadow.position.y=.056;
 rig={base,p,wheels,windCup,taillights,signals,redLight,shadow};return rig
}
function updateTruck(t,dt){
 let {base,p,wheels,windCup,taillights,signals,redLight}=rig;
 if(car){
 base.position.set(car.x,0,car.z);base.rotation.y=-car.h;let jolt=car.shake*(.51+sin(t*72)*.44);
 p.rotation.z=car.steer*clamp(abs(car.v)/38)*.069+sin(t*8)*jolt*.03;
 p.rotation.x=car.acc*.0025+sin(t*17)*jolt*.025;
 p.position.y=.019*sin(t*7)*clamp(abs(car.v/15))+jolt*.05;
 for(let w of wheels){w.roll.rotation.x-=car.v*dt/.59;w.g.rotation.y=w.front?-car.steer*.41:0}
 for(let tail of taillights)tail.material.opacity=car.braking?1:.56;
 redLight.color.set(car.braking?0xff725a:0xf72314)
 }
 windCup.rotation.y=t*(10+(game?.risk||0)*6);signals.forEach((s,i)=>s.material.opacity=Math.floor(t*3)%2===i?1:.065)
}
