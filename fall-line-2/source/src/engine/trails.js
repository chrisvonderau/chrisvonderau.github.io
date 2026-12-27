import {replay,replayStep} from './competition.js';
import {STEP} from './physics.js';
import {pointTitle} from './runlog.js';
import {number,timeText} from './localize.js';

// Rebuild the path once, on demand, so inspecting a run costs no work while
// riding. Include the actual aerial arc, and stop at impact or the timing line.
const paths=new WeakMap();
export function retrace(run){
  if(paths.has(run))return paths.get(run);
  const r=replay(run);
  const {s,judge}=r.playback;
  const path=[],pins=[];
  let distance=0;
  const point=()=>({x:s.x,y:s.y,d:s.d,t:s.t,speed:s.speed});
  let previous=point();
  path.push(previous);
  for(;;){
    while(pins.length<r.points.length&&s.t+STEP*.5>=r.points[pins.length].t)pins.push(point());
    if(judge.finished||s.crashed||!replayStep(r))break;
    distance+=Math.hypot(s.x-previous.x,s.y-previous.y,s.d-previous.d);
    previous=point();
    if(r.cursor%6===0)path.push(previous);
  }
  if(path.at(-1).t!==s.t)path.push(previous);
  while(pins.length<r.points.length)pins.push(previous);
  const data={path,pins,distance};
  paths.set(run,data);
  return data;
}

export function trailMenu(a,lang,button){
  const {tr}=lang;
  const {distance,pins}=retrace(a.run);
  const rider=a.run.rider;
  const times=rider?`<div class="trace-key"><b>${rider.name}</b>
    <span>${tr('Your run '+(rider.attempt+1),'你的第 '+(rider.attempt+1)+' 趟')}</span></div>`:
    a.archive.length>1?'<nav class="line-tabs">'+a.archive.map((entry,i)=>button('trails:'+i,
    tr('Run ','第 ')+(i+1)+tr('',' 趟')+' &nbsp; '+(entry.result.dnf?tr('DNF','未完賽'):number(entry.result.score.total)),
    i===a.review?'selected':'')).join('')+'</nav>':'';
  const chapters=a.points.map((p,i)=>{
    const speed=Math.round(pins[i].speed*3.6);
    const body='<i>'+(i+1)+'</i><b>'+pointTitle(p,lang)+'</b><small>'+speed+' km/h</small>';
    return button('jumpTo:'+i,body,'feature'+(p.highlight?' active':''),'',p.highlight?'data-default':'');
  }).join('');
  return `<svg id="traces" aria-label="${tr('Your route','你的路線')}"></svg>
    <aside id="linecard" class="trails">
      <header>${button('back',tr('Results','成績'),'plain back','back')}<b>${timeText(a.lastResult.time)}</b></header>
      <h1>${rider?tr('Compare lines','比較滑行路線'):tr('Your line','你的滑行路線')}</h1>${times}
      <div class="route-title"><strong>${tr('Path length','滑行距離')} &nbsp; ${Math.round(distance)} m</strong>
        <span>${tr('Entry speed','進入速度')}</span></div>
      <div class="line-detail"><nav class="features">${chapters}</nav></div>
      <div class="line-actions">${button('replay',tr('Full replay','完整重播'),'action primary','video',
      a.points.some(p=>p.highlight)?'':'data-default')}</div>
    </aside>`;
}

export function plotTrails(a,lang,project,radius){
  const selected=retrace(a.run);
  const pos=p=>project(p.x,p.y,p.d);
  function stroke(track,active){
    const {path}=track;
    const data=path.map((p,i)=>{
      const {x,y}=pos(p);
      return (i?'L':'M')+x+' '+y;
    }).join('');
    const start=pos(path[0]),end=pos(path.at(-1));
    return `<g stroke-linejoin="round" stroke-linecap="round" fill="none" opacity="${active?1:.7}">
      <path d="${data}" stroke="#071932" stroke-width="${active?7:5}"/>
      <path d="${data}" stroke="${active?'#ceff50':'white'}" stroke-width="${active?3.5:2}" ${active?'':'stroke-dasharray="4 6"'}/>
      ${active?`<circle cx="${start.x}" cy="${start.y}" r="5" fill="#ceff50" stroke="#071932" stroke-width="3"/>
      <rect x="${end.x-5}" y="${end.y-5}" width="10" height="10" fill="#ceff50" stroke="#071932" stroke-width="3"/>`:''}
    </g>`;
  }
  const occupied=[];
  const pins=selected.pins.map((p,i)=>{
    const item=a.points[i],mark=pos(p);
    const {x,y}=mark;
    // Put a closely spaced pair of takeoffs on separate leaders.
    let offset=0;
    while(occupied.some(q=>Math.hypot(x+offset-q.x,y-q.y)<2*radius+3)){
      offset=offset>0?-offset:-offset+2*radius+4;
    }
    occupied.push({x:x+offset,y});
    const title=pointTitle(item,lang)+' · '+timeText(item.t);
    return `<g class="interactive" data-do="jumpTo:${i}" transform="translate(${x+offset} ${y})">
      <title>${title}</title>
      ${offset?`<path d="M0 0H${-offset}" stroke="#071932" stroke-width="2"/>`:''}
      <circle r="${radius}" fill="${item.crash?'#ff8957':item.highlight?'#ceff50':'#fff'}" stroke="#071932" stroke-width="2.5"/>
      <text text-anchor="middle" font-size="${radius*1.12}" y=".36em" fill="#071932" font-weight="800">${i+1}</text>
    </g>`;
  });
  const other=a.run.rider?[a.archive[a.run.rider.attempt]]:a.archive.filter(item=>item.run!==a.run);
  return other.map(item=>stroke(retrace(item.run),false)).join('')+
    stroke(selected,true)+pins.join('');
}
