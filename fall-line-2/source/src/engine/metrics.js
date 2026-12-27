// Collect a bounded number of frames. Percentiles are computed on demand.
export function metrics(renderer){
  const frameTimes=[],cpu=[],triangles=[],calls=[];
  let collecting=false;
  function reset(){
    frameTimes.length=cpu.length=triangles.length=calls.length=0;
    collecting=true;
  }
  function record(ms,start){
    if(!collecting||frameTimes.length>=18000)return;
    frameTimes.push(ms);
    cpu.push(performance.now()-start);
    const r=renderer.info.render;
    triangles.push(r.triangles);calls.push(r.calls);
  }
  function report(){
    const summary=a=>{
      const b=[...a].sort((x,y)=>x-y);
      const p=frac=>+(b[Math.floor(frac*(b.length-1))]||0).toFixed(2);
      return {median:p(.5),p90:p(.9),p95:p(.95),p99:p(.99),max:p(1)};
    };
    const duration=frameTimes.reduce((a,b)=>a+b,0)/1000;
    return {
      resolution:[renderer.domElement.width,renderer.domElement.height],
      frames:frameTimes.length,seconds:+duration.toFixed(2),
      fps:+(frameTimes.length/duration).toFixed(2),
      frameMs:summary(frameTimes),submitMs:summary(cpu),
      calls:summary(calls),triangles:summary(triangles),
      framesOver20:frameTimes.filter(n=>n>20).length,
      framesOver33:frameTimes.filter(n=>n>33).length
    };
  }
  return {record,reset,report,stop(){collecting=false;}};
}
