import {height,clamp} from './terrain.js';
import {lineX} from './course.js';

// Angle of approach over the 20 m leading up to each crest. Use the actual
// incoming direction so a traverse on the map reads shallower than a chute.
export function readings(f){
  const x0=lineX(f.route,f.d-24),x1=lineX(f.route,f.d-4);
  const rise=height(x0,f.d-24)-height(x1,f.d-4);
  const gradient=Math.atan2(rise,Math.hypot(20,x1-x0));
  return {angle:Math.round(gradient*180/Math.PI),descent:Math.round(-height(f.x,f.d))};
}

const tips={
  '0-0':['Hold your crouch to absorb the roll, or pop just before the crest.','壓低身體吸收坡頂起伏，或在稜線前放開起跳。'],
  '0-1':['Link long turns on the firmer snow. Leave speed for the pillow below.','在硬雪上連接大彎，保留速度滑向下方雪枕。'],
  '0-2':['The rounded takeoff points right. Pop for an extra moment in the air.','順著圓弧向右起跳，延長滯空時間。'],
  '0-3':['Stay on the sunny crest. A quick edge change sets up the next cliff.','沿著向陽的稜頂滑行，快速換刃對準下一道斷崖。'],
  '0-4':['The short drop has a quick landing. Save the bigger tricks for Wind Harp.','小落差很快就會落地，留到風弦再做大招。'],
  '0-5':['Keep a little left over the lip. The landing opens into a wide bowl.','越過風唇時保持偏左，落地後進入開闊雪盆。'],
  '0-6':['Let gravity take over. The banks feed into a tracked finish.','放開雪板順勢加速。沿兩側雪堤滑向終點的雪轍。'],
  '1-0':['Aim left from the start. Finish the turn before the rock walls.','出發後朝左切，在兩側石壁前完成轉彎。'],
  '1-1':['Stay light on your edges and let the walls guide you left.','輕輕立刃，順著兩側岩壁往左帶。'],
  '1-2':['Square up before the edge. The landing runs straight down the fall line.','離崖前擺正雪板，落地後沿滾落線直下。'],
  '1-3':['Follow the crest left. A late turn puts you above the far wall.','順著稜線往左，太晚轉會滑向對面的岩壁。'],
  '1-4':['Give the walls space. Make small corrections through the pinch.','與岩壁保持距離，通過窄口時只做小幅修正。'],
  '1-5':['Ride straight over the lip. A big right turn leads into Lee Pocket.','直越風唇，大幅右轉會進入背風窩。'],
  '1-6':['Carry the right traverse over the rock. Leave room to absorb the landing.','保持向右的斜滑方向越過岩帶，預留落地緩衝。'],
  '1-7':['One last right turn on firm snow. Watch for the arch below.','在硬雪上做最後一個右彎，瞄準下方終點拱門。'],
  '2-0':['Traverse right early to reach the raised wind lip.','提早向右斜滑，對準隆起的風唇。'],
  '2-1':['Take the middle of the cliff. The soft landing bends gently right.','從斷崖中央起跳，順著綿軟的落地坡向右滑。'],
  '2-2':['Ride the ridge to its right shoulder, then look for the next drop.','沿稜線滑向右側坡肩，尋找下一處落差。'],
  '2-3':['The wall falls away sharply. Set your angle early and relax on touchdown.','崖壁陡降，提早調整角度，落地時放鬆雙腿。'],
  '2-4':['The pillow kicks higher than it looks. Set up for a left turn after landing.','雪枕的彈力強，落地後準備往左切。'],
  '2-5':['Hold a clean left traverse. Centre your weight for the deepest landing.','穩定向左斜滑，面對最大落差時保持重心居中。'],
  '2-6':['Keep moving left across the face. Check the landing before you spin.','繼續橫越山壁向左，旋轉前先看清落地點。'],
  '2-7':['A smaller lip with a short landing. Point back toward the corral.','較小的風唇，落地距離短。轉回終點圍欄的方向。']
};
export function readFace(f,tr){
  const {angle,descent}=readings(f);
  return {
    stats:tr(angle+'° approach  ·  '+descent+' m below start','進坡 '+angle+'° ・ 起點下方 '+descent+' 公尺'),
    tip:tr(...tips[f.id])
  };
}

// A zoom is expressed in full-frame units, so focus survives a resize.
// Dragging or pinching never changes the skier's chosen practice start.
export function createScope(){
  return {x:0,y:0,zoom:1,hidden:false};
}
export function centreScope(a){
  Object.assign(a.scope,{x:0,y:0,zoom:a.focus?3.6:1,hidden:false});
}
export function zoomScope(a,factor,x,y){
  const {left=0,top=0,bottom=0}=a.mapInset||{};
  const s=a.scope,z=clamp(s.zoom*factor,1,9.5);
  const delta=1/s.zoom-1/z;
  if(x!==undefined){
    s.x+=delta*(x-(innerWidth+left)*.5)/innerWidth;
    s.y+=delta*(y-(innerHeight+top-bottom)*.5)/innerHeight;
  }
  s.x=clamp(s.x,-.72,.72);s.y=clamp(s.y,-1,1);
  s.zoom=z;
}

// Listen on the SVG, leaving the list and its vertical scrolling independent.
export function scopeInputs(svg,a,redraw){
  const fingers=new Map();
  let dragging=false;
  function points(){
    const [p,q]=fingers.values();
    if(!q)return {...p,r:0};
    return {x:(p.x+q.x)*.5,y:(p.y+q.y)*.5,r:Math.hypot(p.x-q.x,p.y-q.y)};
  }
  svg.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(!fingers.size)dragging=false;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  });
  function end(e){
    fingers.delete(e.pointerId);
    if(!fingers.size)svg.classList.remove('dragging');
  }
  svg.addEventListener('pointerup',end);
  svg.addEventListener('pointercancel',end);
  svg.addEventListener('pointerleave',e=>{if(!dragging)end(e);});
  svg.addEventListener('pointermove',e=>{
    if(!fingers.has(e.pointerId))return;
    const pos=fingers.get(e.pointerId);
    if(!dragging&&Math.hypot(e.clientX-pos.x,e.clientY-pos.y)<4)return;
    dragging=true;
    svg.setPointerCapture(e.pointerId);
    svg.classList.add('dragging');
    const prev=points();
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const now=points(),s=a.scope;
    s.x-=(now.x-prev.x)/(innerWidth*s.zoom);
    s.y-=(now.y-prev.y)/(innerHeight*s.zoom);
    zoomScope(a,prev.r>4&&now.r>4?now.r/prev.r:1,now.x,now.y);
    redraw();
  });
  svg.addEventListener('click',e=>{if(dragging)e.stopPropagation();},true);
  svg.addEventListener('wheel',e=>{
    e.preventDefault();
    const amount=e.deltaY*(e.deltaMode===0?.0016:.05);
    zoomScope(a,Math.exp(clamp(-amount,-.79,.79)),e.clientX,e.clientY);
    redraw();
  },{passive:false});
}
