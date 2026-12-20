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
 text(hill.name.toUpperCase(),m,top,27,'white','left',true);
 text((goTour?'STAGE '+(cfg.tour+1)+' / 4':events[cfg.event].toUpperCase())+'   •   '+round(r.s/hill.len*100)+'%',m,top+21*z,15,a);
 let timer=cfg.event===1;
 text(timer?fmt(r.elapsed+r.penalty):r.score.toLocaleString('en-US')+' PTS',w-m,top,27,'white','right',true);
 text(r.hits+' / '+env.gates.length+' GATES'+(timer?'   +'+r.penalty+'s':''),w-m,top+21*z,15,a,'right');
 if(!small&&!virtual){
  let b=min(w*.29,z*380);
  box((w-b)/2,top-7*z,b,4*z,'#071c3499');box((w-b)/2,top-7*z,b*r.s/hill.len,4*z,o);
  text(units(hill.len-r.s).toUpperCase()+' TO GO',w/2,top+17*z,14,'#fff','center')
 }
 let side=virtual?h*.44:h-52*z;
 let speed=speedVal(r.speed);
 text(speed,m,side,virtual?43:70,'#fff','left',true);
 text(speedUnit(),m+z*3,side+20*z,17,a);
 if(!virtual){
  box(m,side+30*z,z*100,3*z,'#06183199');box(m,side+30*z,100*z*clamp(r.speed/35),3*z,o);
  text(fmt(r.elapsed),w-m,h-44*z,32,'white','right',true);
  text('ALT   '+units(hill.alt+valley(r.s)-valley(0)).toUpperCase(),w-m,h-23*z,14,a,'right')
 }
 let post=env.gates[r.gate];
 if(post&&mode==='play'&&(!small||timer)&&!virtual){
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
 if(mode==='count'){
  text(Math.ceil(r.count),w*.5,h*.42,108,'white','center',true);
  text(hill.line.toUpperCase(),w*.5,h*.42+32*z,23,a,'center')
 }else if(r.fall||r.air||r.noteTime>0||r.elapsed<.86){
  let air=r.air&&!r.fall;
  let str=r.fall?'WIPEOUT   +2s':air?abs(round(r.spin*180/PI))+'°   '+(r.grab?(r.grab<0?'INDY':'MELON'):'AIR')+'   '+r.hang.toFixed(1)+'s':r.elapsed<.86?'GO':r.note.toUpperCase();
  c.save();c.translate(w/2,max(top+64*z,h*.22));c.transform(1,0,-.13,1,0,0);
  let b=(str.length*7.2+42)*z;
  box(-b/2,-26*z,b,37*z,'#071c35dd');box(-b/2,-26*z,4*z,37*z,r.fall?o:a);
  text(str,0,0,22,r.fall?'#ff9060':'white','center');
  if(r.combo>1)text('×'+r.combo+'  FLOW',0,34*z,20,a,'center');c.restore()
 }
 if(!virtual&&r.elapsed<11&&w>600){
  let msg=usePad?(r.elapsed<5?'STICK   CARVE       RT   TUCK       LT   BRAKE':'A   JUMP       LB / RB   GRAB       Y   CAMERA'):(r.elapsed<5?'←  →   CARVE       ↑   TUCK       ↓   BRAKE':'SPACE   JUMP       Q / E   GRAB       C   CAMERA');
  text(msg,w*.5,h-31*z,15,'white','center')
 }
}
