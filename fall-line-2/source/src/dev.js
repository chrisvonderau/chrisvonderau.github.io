import {createWorld} from './world.js';import {createRace} from './race.js';import {autopilot} from './engine/autopilot.js';import {lines} from './engine/course.js';
const world=await createWorld((p,t)=>document.title=p+' '+t);
window.D={world,createRace,race:null,clock:0,opts:{quality:'high',scale:1,camera:'chase',motion:1,weather:'day'},
 start(o){this.race=createRace(o);world.setRace(this.race)},
 bot(v,k={}){const s=v.s,i=autopilot(s,lines[k.line??0],{speed:k.speed??22,noise:.02,seed:k.seed??2,tricks:k.tricks!==false});i.boost=v.boost>(v.boosting?.03:.4)&&s.grounded;return Object.assign(i,k.over||{})},
 run(sec,k){for(let i=0;i<sec*60;i++){this.race.update(this.race.views.map((v,j)=>this.bot(v,{...k,line:(k?.line??0)+(j?1:0)})),1/60);this.clock+=1/60}},
 until(f,k,max=90){const g=new Function('r','return '+f);for(let i=0;i<max*60&&!g(this.race);i++){this.race.update(this.race.views.map((v,j)=>this.bot(v,{...k,line:(k?.line??0)+(j?1:0)})),1/60);this.clock+=1/60}return g(this.race)},
 draw(split){const W=innerWidth,H=innerHeight,n=this.race.views.length;const L=n<2?[{x:0,y:0,w:W,h:H}]:split==='cols'?[{x:0,y:0,w:W/2,h:H},{x:W/2,y:0,w:W/2,h:H}]:[{x:0,y:0,w:W,h:H/2},{x:0,y:H/2,w:W,h:H/2}];
  const o={...this.opts,clock:this.clock};world.draw(L,o,.6);world.draw(L,o,1/60);const i=world.info();return [i.calls,i.triangles]}};
window.READY=1;
