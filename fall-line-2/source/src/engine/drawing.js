import {lines,features} from './course.js';
import {icon} from './marks.js';
import {maxPins} from './plan.js';

const byDepth=features.slice().sort((a,b)=>a.d-b.d);

export function trialState(a,{tr,term}){
  const pins=a.line.features;
  const n=pins.length;
  const trial=a.survey;
  let verdict=tr('Tap the snow or pick a feature below.','點選雪坡，或從下方挑選地形。');
  if(a.planNote==='limit')verdict=tr('12 pins placed. Remove one to add another.','已有 12 個標記。先移除一個，再加上新的標記。');
  else if(a.planNote==='outside')verdict=tr('Place pins between the start and finish.','請標記在起點和終點之間。');
  else if(n){
    const hits=trial?.hits.filter(Boolean).length;
    verdict=tr('Test rider','試滑員')+' &nbsp; '+(!trial?tr('Checking…','試滑中…'):
      (trial.ok?tr('Finished','完賽'):trial.reason?term('why-'+trial.reason):tr('Stopped','停下'))+
      ' &nbsp; '+tr(hits+'/'+n+' pins',hits+' / '+n+' 個標記'));
  }
  return {verdict,warning:!!(a.planNote||trial&&(!trial.ok||trial.hits.includes(false)))};
}
export function planPanel(a,lang,button){
  const {tr,name,term}=lang;
  const pins=a.line.features,n=pins.length,trial=a.survey;
  const {verdict,warning}=trialState(a,lang);
  const row=(f,id,ok)=>button('unpin:'+id,
    `<i>${id+1}</i><b>${name(f)}</b><small>${term(f.kind)} &nbsp;${f.drop?f.drop+' m':f.angle+'°'}</small>${icon('close')}`,
    'feature pin'+(ok===false?' skipped':''),'',`aria-label="${tr('Remove ','移除')+name(f)}"`);
  const choices=byDepth.filter(f=>!pins.some(p=>p.id===f.id)).map(f=>
    button('pin:'+f.id,`<i>${icon('plus')}</i><b>${name(f)}</b><small>${term(f.kind)}${f.drop?' &nbsp;'+f.drop+' m':''}</small>`,
    'feature available','',`style="--route:${lines[f.route].colour}"`)).join('');
  return `<div class="plan-state">
    <span>${tr('Pins','標記')} &nbsp; ${n} / ${maxPins}</span>
    ${button('undo',tr('Undo','復原'),'plain','back',a.past.length?'':'disabled')}
    ${button('clearPins',tr('Clear','清空'),'plain','',n?'':'disabled')}
  </div>
  <output id="trial" class="trial${warning?' warning':''}">${verdict}</output>
  <div class="line-detail pin-list">
    <nav class="features">${pins.map((f,i)=>row(f,i,trial?.hits[i])).join('')}</nav>
    <b class="pin-more">${tr('Add a feature','加入地形')}</b>
    <nav class="features">${choices}</nav>
  </div>`;
}

export function planTraces(a,xy,r,lang,path,hazard){
  const {features:pins,colour}=a.line;
  const trial=a.survey;
  let graphic=hazard;
  if(pins.length){
    const data=path(a.line);
    graphic+=`<g fill="none" stroke-linejoin="round" stroke-linecap="round">
      <path d="${data}" stroke="#081734" stroke-width="6.8" opacity=".85"/>
      <path d="${data}" stroke="${colour}" stroke-width="3.5"/></g>`;
    if(trial){
      const trail=trial.trail.map(([x,d])=>{const q=xy(x,d);return q.x+','+q.y;});
      graphic+=`<polyline points="${trail.join(' ')}" stroke="#08182e" stroke-width="1.9" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>`;
      if(!trial.ok){
        const {x,y}=xy(trial.x,trial.d);
        graphic+=`<g transform="translate(${x} ${y})" stroke="#ff623c" stroke-width="3"><circle r="${r+1}" fill="#1e2033"/>
          <path d="M-5 -5 5 5M-5 5 5 -5"/></g>`;
      }
    }
  }
  for(const f of features){
    if(pins.some(p=>p.id===f.id))continue;
    const {x,y}=xy(f.x,f.d);
    const k=r*.74;
    graphic+=`<g class="interactive" data-do="pin:${f.id}" transform="translate(${x} ${y})"><title>${lang.name(f)}</title>
      <circle r="${k+6}" fill="transparent"/>
      <circle r="${k}" fill="#0b203c" stroke="white" stroke-width="1.1"/>
      <path d="M-4 0H4M0 -4V4" stroke="${lines[f.route].colour}" stroke-width="2"/></g>`;
  }
  for(const [i,f] of pins.entries()){
    const {x,y}=xy(f.x,f.d);
    const fill=trial?.hits[i]===false?'#ff8359':colour;
    graphic+=`<g class="interactive" data-do="unpin:${i}" transform="translate(${x} ${y})"><title>${lang.name(f)}</title>
      <circle r="${r+4}" fill="transparent"/><circle r="${r}" fill="${fill}" stroke="#081734" stroke-width="2"/>
      <text y="${r*.4}" text-anchor="middle" fill="#081734" font-size="${r*1.11}" font-weight="850">${i+1}</text></g>`;
  }
  return graphic;
}

export const drawingStyle=`
#linecard .line-tabs .pencil{flex:.91;border-bottom-color:#ffd76391;color:#ffd763;gap:.24rem}
#linecard .line-tabs .pencil.selected{background:#ffd763;color:var(--ink)}
.plan-state{display:flex;align-items:center;font-weight:750;color:var(--route);font-size:.95em}
.plan-state>span{margin-right:auto}
.plan-state button{min-height:1.85em;color:white}
.plan-state button:hover{color:var(--signal)}
.trial{display:block;border-left:3px solid var(--signal);background:#fff1;padding:.48rem .68rem;font-size:.9rem}
.trial.warning{border-color:#ff8359}
.pin-list .pin>span{gap:.5rem}
.pin .icon{color:var(--muted);width:1rem}
.pin.skipped i{background:#ff8359;color:var(--ink)}
.pin-more{display:block;font-weight:560;margin:.6rem auto .75rem;color:var(--muted);font-size:.87rem}
.available .icon{width:1.32em}
#traces.plan{cursor:crosshair}
@media(max-height:540px) and (orientation:landscape){
 .trial{padding:.24rem .57rem}
}
#linecard .line-tabs button{font-size:.83rem}
#linecard .line-tabs button:nth-child(2){flex:1.12}
#linecard .line-tabs button:nth-child(3){flex:1.11}
#ui #traces .interactive:hover circle[fill=transparent]{fill:transparent}
#ui #traces:not(.plan) .interactive:hover text{fill:var(--ink)}
#ui #traces.plan .interactive:hover path{stroke:var(--ink)}
@media(max-width:1600px), (max-height:540px){
 .pencil .icon{display:none}
 #linecard .line-tabs .pencil{flex:.74}
}
#linecard .pencil span{white-space:nowrap}
@media(min-width:1601px){
 #linecard .line-tabs .pencil{flex:1.04}
}
`;
