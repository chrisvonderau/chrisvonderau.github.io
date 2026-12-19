function showLens(W,H){
 const g=game,{score,grade,d}=shotMeter(),cx=W/2,cy=H/2,c=score>=pressMark?mint:amber;
 let w=Math.min(W-84,(H-70)*16/9),h=w*9/16;
 ctx.save();
 for(let sx of [-1,1])for(let sy of [-1,1]){
  let x=cx+sx*w/2,y=cy+sy*h/2;
  line(x,y,x-sx*35,y,ice,3);line(x,y,x,y-sy*35,ice,3);
  line(cx+sx*w/6,cy-h*.39,cx+sx*w/6,cy+h*.39,'#dff8ff24');
  line(cx-w*.39,cy+sy*h/6,cx+w*.39,cy+sy*h/6,'#dff8ff24');
  x=cx+sx*55;y=cy+sy*47;line(x,y,x-sx*16,y,c,2);line(x,y,x,y-sy*16,c,2)
 }
 circle(cx,cy,2,c,true);
 let x=cx-w/2+18,y=cy-h/2+18;
 panel(x,y,246,43,'#04161de5',3);circle(x+20,y+21,5,red,true);
 textAt('CF 8     /     STORM CAM     '+pad(g.photos+1),x+36,y+22,18);
 let right=cx+w/2-226;panel(right,y,208,43,ink,3);
 textAt(kinds[mission.kind]+'    '+metres(d),right+15,y+22,17,mint);
 textAt(free?ms(g.t):ms(Math.ceil(g.limit-g.t)),right+192,y+22,20,ice,'right','monospace');
 y=cy+h/2-104;
 panel(cx-235,y,470,90,'#04131ef2',5);panel(cx-235,y,4,90,c,2);
 textAt(grade,cx-211,y+24,16,c);textAt(cash(score),cx-211,y+57,36);
 textAt(usingPad?'Y   SHUTTER        RS   RETURN':'P   SHUTTER         V   RETURN',cx-42,y+56,18);
 textAt(g.relayWait?'RELAY    /    SHOOT TO FINISH':needsPhoto()?'REQUIRED   $100+':score>=pressMark?'★   FEATURE PHOTO':'FEATURE   $450+',cx-42,y+24,16,c);
 textAt(slowFocus()?'FOCUS   '+g.focusLeft.toFixed(1)+'s':'LIVE',cx+213,y+24,15,ice,'right');
 panel(cx-42,y+74,255,3,'#41565b');panel(cx-42,y+74,255*g.focusLeft/4,3,c);
 if(g.risk>.72){panel(cx-96,y-40,192,30,red);textAt('PULL CLEAR    '+g.gust+' MPH',cx,y-24,16,ink,'center')}
 ctx.restore()
}
function networkPanel(g,W,H){
 if(!g.count)return;
 const x=27,y=needsPhoto()&&g.count>=g.need?162:119;
 const site=g.sites.filter(s=>s.done).sort((a,b)=>b.peak-a.peak)[0];
 const hot=g.promising&&!g.promising.site.done?g.promising:null;
 const signal=g.signal>g.t,showPeak=signal?g.sites[g.caught]:site;
 const tone=signal?mint:hot?amber:ice;
 panel(x,y,277,53,'#051620d9',4);panel(x,y,4,53,tone,1);
 textAt(signal?'PROBE '+(g.caught+1)+'    /    INTERCEPT':hot?'TARGET   0'+(hot.site.i+1)+'    /    '+hot.eta+'s':'PROBE   0'+(site.i+1)+'    /    PEAK',x+17,y+16,15,tone);
 textAt(signal?'+'+cash(interceptPay):hot?'+'+cash(interceptPay):showPeak.peak+' MPH',x+260,y+16,16,tone,'right');
 let gap=80;
 for(let i=0;i<3;i++){
  let p=g.sites[i],q=x+17+i*gap;
  let active=p.done?clamp(p.mph/wind[mission.kind]):0;
  textAt('0'+(i+1),q,y+36,12,p.done?mint:'#bac6c4');
  panel(q+21,y+33,50,5,'#435860',1);
  if(active)panel(q+21,y+33,50*active,5,p.intercept?mint:amber,1);
  line(q+54,y+32,q+54,y+39,'#efffffaa')
 }
}
function crossingDisplay(W,H){
 const g=game,q=g.crossing||crossingPlan();
 if(!q)return;
 const crossing=!!g.crossing,stage=q.stage;
 const dest=stage===0?q.a:q.b;
 let d=dist(car,dest);
 const color=crossing?mint:amber;
 let label=stage===2?'MERGING':crossing?'TURN ASSIST ACTIVE':d<98?'BRAKE FOR THE TURN':'ROAD CROSSING';
 panel(W*.5-144,136,288,62,'#061720ed');
 panel(W*.5-144,136,5,62,color,2);
 textAt(label,W*.5,154,20,color,'center');
 textAt(crossing?(usingPad?'HOLD RT    /    STEER TO CANCEL':'HOLD W    /    STEER TO CANCEL'):(usingPad?'CLICK LS    /    ASSIST BOTH TURNS':'G    /    ASSIST BOTH TURNS'),W*.5,181,15,ice,'center')
}
function roadRibbon(){
 let g=game,plan=g.crossing||crossingPlan();
 if(!plan||g.track)return;
 let {a,b,end,lane,out,dir,stage}=plan,points=[],sign=Math.sign(b.x-a.x),zsign=Math.sign(b.z-end.z)||1;
 if(stage===0)for(let i=70;i>=10;i-=5)points.push(positionAt(a.z+i*dir,lane));
 function bend(from,via,to){
  for(let i=0;i<6;i++){
   let v=i/6;points.push({x:(1-v)**2*from.x+2*v*(1-v)*via.x+v*v*to.x,z:(1-v)**2*from.z+2*v*(1-v)*via.z+v*v*to.z})
  }
 }
 if(stage===0)bend(positionAt(a.z+dir*10,lane),a,{x:a.x+sign*10,z:a.z});
 if(stage<=1)for(let i=10;i<116;i+=5)points.push({x:a.x+sign*i,z:a.z});
 bend({x:b.x-sign*10,z:b.z},b,positionAt(b.z-10*zsign,out));
 for(let i=10;i<=65;i+=5)points.push(positionAt(b.z-i*zsign,out));
 const stamps=g.ribbon,hot=!!g.crossing;
 stamps.material.color.set(hot?0x66ffda:0xffbe48);let n=0;
 for(let i=1;i<points.length;i++){
  let p=points[i],previous=points[i-1],h=heading(previous,p);
  if(dist(car,p)>160)continue;
  for(let side of [-1,1]){
   inst(stamps,n++,p.x+side*.65*cos(h),.105,p.z+side*.65*sin(h),1.7,.026,.39,0,-h-side*.64,0)
  }
 }
 stamps.count=n;stamps.instanceMatrix.needsUpdate=true;stamps.visible=n>0
}
