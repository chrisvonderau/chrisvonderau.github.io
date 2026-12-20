// Each mountain has separate targets. Gate Rush uses adjusted seconds.
const standards=[
 [[2100,4000,6700],[128,104,91],[1100,3300,6200],[3650,5550,8300]],
 [[2400,4400,7350],[147,122,106],[1250,3600,6500],[4200,6350,9200]],
 [[2700,4850,7800],[148,119,100],[1400,3800,6800],[4800,7200,10200]],
 [[2300,4200,7800],[119,101,89],[1550,4600,8700],[3750,6100,9800]]
],metals=['Finisher','Bronze','Silver','Gold'],medalColor=['#b5f8ff','#ffb88d','#deeefa','#ffdc72'];
function medalOf(score,h=hill.i,e=cfg.event){
 return score==null?0:standards[h][e].filter(target=>e===1?score<=target:score>=target).length
}
function valueOfRun(value){return cfg.event===1?fmt(value):value.toLocaleString('en-US')+' pts'}
function goalLine(value){
 let level=medalOf(value);
 if(level===3)return 'Gold earned   /   '+valueOfRun(value);
 return metals[level+1]+'   /   '+valueOfRun(standards[hill.i][cfg.event][level])
}
function nextRamp(s){
 return env.jumps.get(max(0,Math.ceil((s-112)/env.spacing)))
}
function posture(r){
 const yaw=abs(r.spin-round(r.spin/PI)*PI),roll=abs(r.flip-round(r.flip/TAU)*TAU);
 return max(yaw/(cfg.assist?1.34:1.15),roll/(cfg.assist?1.29:1.08))
}
function snapshot(r){
 // Compact 24 Hz ring plus a short copy of the best landing. Never sent off-device.
 let f=[r.elapsed,r.x,r.s,r.y,r.yaw,r.lean,r.tuck,r.spin,r.flip,r.grab,r.fall,+r.air,r.speed,r.brake,r.compress,r.switchSide];
 if(r.recent.length>=190)r.recent.shift();
 r.recent.push(f);r.nextFrame+=1/24;
 if(r.clip&&r.elapsed<r.clip.at+1.43)r.clip.frames.push(f)
}
function highlight(r,label,quality){
 if(r.clip&&quality<=r.clip.quality)return;
 let end=r.elapsed;
 r.clip={at:end,quality,label,frames:r.recent.filter(f=>f[0]>=end-r.hang-1.15)}
}
let playback=null;
function watch(){
 let r=race,clip=r.clip||{label:'Finish line',frames:r.recent.slice(-105),at:r.elapsed-1.27};
 if(clip.frames.length<3)return;
 let frames=clip.frames;
 playback={frames,label:clip.label,at:clip.at,start:frames[0][0],end:frames[frames.length-1][0],time:frames[0][0],i:0,sample:{}};
 mode='replay';menu.hidden=controls.hidden=true;clearDrive();quiet();env.lastS=-1e3;
 env.track.geometry.setDrawRange(0,0);env.trace=0;env.dust.life.fill(0);env.dust.pos.fill(-3000);env.dust.o.geometry.attributes.position.needsUpdate=true;
 advanceClip(0)
}
function exitClip(){
 playback=null;panel('result',0);env.track.geometry.setDrawRange(0,0);env.trace=0;env.lastS=-1000
}
function advanceClip(dt){
 let p=playback;
 p.time+=dt*(p.time>p.at+.32?.79:p.time<p.at-2?.76:.42);
 if(p.time>p.end+.26){exitClip();return}
 while(p.i<p.frames.length-2&&p.frames[p.i+1][0]<p.time)p.i++;
 let a=p.frames[p.i],b=p.frames[p.i+1],q=clamp((p.time-a[0])/(b[0]-a[0]));
 let [elapsed,x,s,y,yaw,lean,tuck,spin,flip,grab,fall,air,speed,brake,compress,switchSide]=a.map((n,i)=>i===15||i===11||i===9||(i===7||i===8)&&a[11]!==b[11]?q<.5?n:b[i]:lerp(n,b[i],q));
 p.sample={elapsed,x,s,y,yaw,lean,tuck,spin,flip,grab,fall,air,speed,brake,compress,switchSide,burst:p.sample.air&&!air?64:0};
 p.progress=clamp((p.time-p.start)/(p.end-p.start))
}
// Prorate the clock bonus to distance travelled. Speed and line accuracy both matter on tour.
function stageScore(r){
 let distance=min(r.s,hill.len),adjusted=round((r.elapsed+r.penalty)*100)/100;
 let speedPts=round(max(0,distance-9*adjusted)*1.9);
 return round((r.score+speedPts)*(r.gate?.5+.5*r.hits/r.gate:1))
}
function split(r){
 let i=r.splits.length,value=cfg.event===1?r.elapsed+r.penalty:goTour?stageScore(r):r.score;
 r.splits.push(value);
 let old=cfg.splits?.[r.key]?.[i],diff=old==null?null:(cfg.event===1?old-value:value-old);
 r.split={until:r.elapsed+2.42,diff,label:'S'+(i+1)+'    '+(old==null?valueOfRun(value):abs(diff)<.005?'On pace':valueOfRun(abs(diff))+(diff>0?' ahead':' behind'))}
}
