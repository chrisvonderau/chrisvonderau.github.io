function drawHUD(){
 const w=innerWidth,h=innerHeight,c=ctx,r=race;
 c.clearRect(0,0,w,h);
 if(!menu.hidden)return;
 let small=w<650,wide=w>h,virtual=touch&&!usePad,z=clamp(min(w/1030,h/623),.76,1.65),m=(small?17:wide&&virtual?50:34)*z,o='#ff6233',a='#a0f6ff';
 function text(str,x,y,size=16,col='#fff',align='left',slant=false){
  c.font=(slant?'italic ':'')+'700 '+(size*z)+'px Barlow,Arial';c.textAlign=align;
  c.fillStyle=col;c.shadowBlur=6;c.shadowColor='#03182e99';c.shadowOffsetY=1;c.fillText(str,x,y);c.shadowBlur=c.shadowOffsetY=0
 }
 function box(x,y,b,d,f){c.fillStyle=f;c.fillRect(x,y,b,d)}
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#02162bcc');g.addColorStop(.22,'#04172c00');g.addColorStop(.7,'#03192c00');g.addColorStop(1,'#061b31b3');box(0,0,w,h,g);
 let top=max(31*z,h*.064,small?51:0);
 if(mode==='replay'){
  let q=playback,b=h*.09;
  box(0,0,w,b,'#051625ed');box(0,h-b,w,b,'#051625ed');box(0,h-b,w*q.progress,3*z,o);
  text('◉   ACTION REPLAY',m,b*.64,18,o);
  text(hill.name.toUpperCase(),w-m,b*.64,17,a,'right');
  text(q.label.toUpperCase(),m,h-b*.36,small?14:19);
  text(usePad?'B    EXIT':touch?'TAP TO EXIT':'ESC    EXIT',w-m,h-b*.36,15,a,'right');return
 }
 text(hill.name.toUpperCase(),m,top,27,'white','left',true);
 text((goTour?'STAGE '+(cfg.tour+1)+' / 4':events[cfg.event].toUpperCase())+'   •   '+round(r.s/hill.len*100)+'%',m,top+21*z,15,a);
 if(r.switchSide&&!r.air&&!r.fall)text('SWITCH',m,top+40*z,14,'#ffe393');
 let timer=cfg.event===1;
 text(timer?fmt(r.elapsed+r.penalty):(goTour?stageScore(r):r.score).toLocaleString('en-US')+' PTS',w-m,top,27,'white','right',true);
 text(cfg.event===2?r.lands+' LANDED   /   '+r.bestTrick+' BEST':r.hits+' / '+env.gates.length+' GATES'+(timer||goTour?'   +'+r.penalty+'s':''),w-m,top+21*z,15,a,'right');
 if(!small&&!virtual){
  let b=min(w*.29,z*380);
  box((w-b)/2,top-7*z,b,4*z,'#071c3499');box((w-b)/2,top-7*z,b*r.s/hill.len,4*z,o);
  for(let i=1;i<=3;i++)box((w-b)/2+b*i*.25,top-9*z,2*z,8*z,'#fcfeff');
  let split=r.split&&r.split.until>r.elapsed;
  text(split?r.split.label.toUpperCase():units(hill.len-r.s).toUpperCase()+' TO GO',w/2,top+17*z,split?17:14,split?(r.split.diff<0?'#ffb389':a):'#fff','center')
 }
 if((virtual||small)&&r.split?.until>r.elapsed)text(r.split.label.toUpperCase(),w-m,top+40*z,14,r.split.diff<0?'#ffbc89':a,'right');
 let side=virtual?h*.44:h-52*z;
 let speed=speedVal(r.speed);
 text(speed,m,side,virtual?43:70,'#fff','left',true);
 text(speedUnit(),m+z*3,side+20*z,17,a);
 if(!virtual){
  box(m,side+30*z,z*100,3*z,'#06183199');box(m,side+30*z,100*z*clamp(r.speed/35),3*z,o);
  text(timer?goalLine(cfg.best[r.key]).toUpperCase():fmt(r.elapsed),w-m,h-44*z,timer?21:32,'white','right',true);
  text('ALT   '+units(hill.alt+valley(r.s)-valley(0)).toUpperCase(),w-m,h-23*z,14,a,'right')
 }
 let post=env.gates[r.gate];
 let ramp=nextRamp(r.s);
 if(mode==='play'&&cfg.lineGuide&&!r.fall){
  // Project the actual feature centre, even as the carve camera turns.
  let mark=cfg.event===2?ramp:!timer&&!goTour&&ramp&&ramp.s<(post?.s??Infinity)?ramp:post;
  if(mark){
   let d=mark.s-r.s,kick=mark===ramp;
   if(d>(kick?.8:4)&&d<215&&(!r.air||d<64)){
    let point=v(mark.x,ground(mark.x,mark.s)+2.4,-mark.s).project(camera);
    let px=(point.x+1)*w*.5,py=(1-point.y)*h*.5;
    let tx=clamp(px,38*z,w-38*z),ty=clamp(py,h*.34,h*.58),tint=kick?'#59fff4':'#ff7847';
    let close=kick&&abs(mark.x-r.x)<4.7&&d<r.speed*.39&&r.speed>6;
    let l=close?(r.armed===ramp?'SET':'POP'):units(d).toUpperCase();
    c.save();c.translate(tx,ty);c.scale(z,z);
    c.globalAlpha=kick?1:clamp((d-4)/6,.1,1);
    c.beginPath();c.moveTo(0,5);c.lineTo(-8,-4);c.lineTo(0,-13);c.lineTo(8,-4);c.closePath();
    c.strokeStyle='#082036';c.lineWidth=3;c.stroke();c.fillStyle=tint;c.fill();
    box(-25,-36,50,21,close?'#00877e':'#082138de');
    text(l,0,-21,14/z,'#fff','center');
    if(tx!==px){let side=Math.sign(px-tx);text(side<0?'◀':'▶',side*18,0,13/z,'#fff','center')}
    c.restore()
   }
  }
 }
 if(!small&&timer&&!virtual&&post&&mode==='play'){
  let mx=w-m-42*z,my=h*.48;
  c.save();c.translate(mx,my);c.scale(z,z);
  for(let j=0;j<3;j++){
   c.beginPath();for(let k=0;k<151;k+=3){let s=min(hill.len,r.s+k),dx=route(s)-r.x;
    c.lineTo(dx*1.32,66-k*.96)}
   c.strokeStyle=['#0a203752','#b0d1edaa','#1c3b57b0'][j];c.lineWidth=[40,36,32][j];c.stroke()
  }
  for(let e of env.gates.slice(r.gate,r.gate+3))if(e.s-r.s<=150)box((e.x-r.x-e.wide)*1.32,66-(e.s-r.s)*.96,e.wide*2.64,4,a);
  c.fillStyle=o;c.beginPath();c.moveTo(0,58);c.lineTo(7,72);c.lineTo(-7,72);c.closePath();c.fill();c.restore()
 }
 if(!virtual&&!small&&mode==='play'&&!timer&&r.elapsed>11){
  let target=goalLine(goTour?cfg.best[r.key]:max(r.score,cfg.best[r.key]||0));
  text((goTour?'STAGE    ':'')+target.toUpperCase(),w*.5,h-28*z,16,a,'center')
 }
 if(mode==='count'){
  text(Math.ceil(r.count),w*.5,h*.42,108,'white','center',true);
  text(hill.line.toUpperCase(),w*.5,h*.42+32*z,23,a,'center')
 }else if(r.fall||r.air||r.noteTime>0||r.elapsed<.86){
  let air=r.air&&!r.fall;
  let rotation=abs(round(r.flip*180/PI)),spin=abs(round(r.spin*180/PI));
  let str=r.fall?(timer||goTour?'WIPEOUT   +2s':'WIPEOUT'):air?(spin>4?spin+'°   ':'')+(rotation>5?'FLIP '+rotation+'°   ':'')+(r.grab?(r.grab<0?'INDY':'MELON'):r.boost?'POP':'AIR')+'   '+r.hang.toFixed(1)+'s':r.elapsed<.86?'GO':r.note.toUpperCase();
  c.save();c.translate(w/2,max(top+(virtual?54:64)*z,h*.22));c.transform(1,0,-.13,1,0,0);
  c.font='700 '+(22*z)+'px Barlow,Arial';let b=min(w-14,c.measureText(str).width+36*z);
  box(-b/2,-26*z,b,37*z,'#071c35dd');box(-b/2,-26*z,4*z,37*z,r.fall?o:a);
  text(str,0,0,min(22,22*(b-18*z)/max(1,c.measureText(str).width)),r.fall?'#ff9060':'white','center');
  c.restore();
  let by=max(top+(virtual?54:64)*z,h*.22)+11*z;
  if(air){
   let err=posture(r),ease=r.vy+hill.slope*r.speed<1.5;
   let call=err<.21?'ALIGNED':err<.67?'ON LINE':err<=1?'SKEWED':'SIDEWAYS';
   let tint=err<.67?'#72fff4':err<1?'#ffe09d':'#ff8555';
   box(w/2-74*z,by,148*z,4*z,'#051c32b0');let meter=74*z*clamp(1-err*.72);
   box(w/2-meter,by,2*meter,4*z,tint);
   text((ease&&cfg.assist&&err>.27?'RELEASE TO ALIGN':call),w/2,by+21*z,14,tint,'center')
  }else if(!r.fall&&r.feedback&&r.noteTime>0)text(r.feedback.toUpperCase(),w/2,by+19*z,16,a,'center')
 }
 if(!virtual&&r.elapsed<11&&w>600){
  let msg=usePad?(r.elapsed<5?'STICK   CARVE       RT   TUCK       LT   BRAKE':'A   JUMP       LB / RB   GRAB       Y   CAMERA'):(r.elapsed<5?'←  →   CARVE       ↑   TUCK       ↓   BRAKE':'SPACE   JUMP       Q / E   GRAB       C   CAMERA');
  text(msg,w*.5,h-31*z,15,'white','center')
 }
}
