// Organise the tape around what happened on the mountain. A landing and the
// cliff credited at that instant are one chapter, even on an improvised line.
export function chapters(run) {
  const j=run.judge;
  const list=[];
  for(const m of j.moments){
    if(m.type==='land'&&m.airTime<.53&&!m.trick&&m!==j.bestAir)continue;
    const isAir=m.type==='land';
    const last=list.at(-1);
    // Some lips earn credit on approach, just before the skis lift.
    const takeoff=m.t-(isAir?m.airTime:0);
    const merged=last&&isAir&&!last.air&&(last.end===m.t||Math.abs(last.end-takeoff)<.69);
    const item=merged?last:{end:m.t,id:null,air:null};
    if(!merged)list.push(item);
    if(isAir)item.air=m;
    else item.id=m.id;
    item.end=m.t;
    item.t=takeoff;
    item.rewind=Math.max(0,item.t-(isAir?1.78:2.15));
    item.highlight=m===j.bestAir;
  }
  if(run.s.crashed){
    const t=run.s.crashStart?.t??j.time;
    list.push({t,end:j.time,rewind:Math.max(0,t-2.9),crash:run.s.reason});
  }
  return list.sort((a,b)=>a.t-b.t);
}

// Keep each complete takeoff, including its landing, within one shot. Give
// the biggest jump priority, then choose views to suit the action. During
// long traverses the lens changes every few seconds even without a marker.
export function edit(points,duration){
  const hero=points.find(p=>p.highlight);
  const landmarks=[];
  for(const p of points){
    if(hero&&p!==hero&&p.t<hero.end+3.05&&p.end>hero.t-3.05)continue;
    const prev=landmarks.at(-1);
    if(prev&&p.t-prev.end<3.05){
      if(p.crash||(p.air?.maxHeight||0)>(prev.air?.maxHeight||0))landmarks.pop();
      else continue;
    }
    landmarks.push(p);
  }
  const cuts=[{t:0,cam:'helmet'}];
  const order=['judges','drone','helmet','chase','judges','pole','drone','helmet'];
  let index=0;
  const add=(t,cam)=>{
    const prev=cuts.at(-1);
    if(cam!==prev.cam&&t-prev.t>1.6)cuts.push({t,cam});
  };
  function between(end){
    let start=cuts.at(-1).t;
    while(end-start>7.35){
      const remaining=end-start;
      const length=start===0?3.4:Math.min(5.32,remaining*.54);
      let next=order[index++%order.length];
      if(next===cuts.at(-1).cam)next=order[index++%order.length];
      start=Math.max(start+length,free);
      if(end-start<2.4)break;
      add(start,next);
    }
  }
  let air=0,turn=0,free=0;
  for(const point of landmarks){
    const pos=Math.max(free,point.t-(point.air?1.77:2.15));
    between(pos);
    const cam=point.highlight||point.crash?'pole':point.air?
      ['judges','drone','pole','chase'][air++%4]:
      ['judges','helmet','drone','chase'][turn++%4];
    if(pos>2.9){
      const prev=cuts.at(-1);
      const repeat=prev.cam===cam&&pos-prev.t>5.8&&!point.highlight;
      add(pos,repeat?(cam==='drone'?'chase':'drone'):cam);
    }
    free=point.end+1.21;
  }
  const last=Math.max(free,duration-5.1);
  between(last);
  if(last<duration-2.2)add(last,'drone');
  return cuts;
}

export function shotAt(cuts,t){
  for(let i=cuts.length-1;i>0;i--)if(t>=cuts[i].t)return cuts[i].cam;
  return cuts[0].cam;
}
