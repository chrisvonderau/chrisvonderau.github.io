import {lines,features,lineX} from './course.js';
import {height,FINISH} from './terrain.js';
import {icon,badge} from './marks.js';
import {number} from './localize.js';
import {moves,sheetFor} from './progress.js';

// A side elevation of the selected line, sampled from the same snow as
// the large face map. Dots show which features were actually ridden.
function elevation(l,sheet){
  const locate=(x,d)=>[8+d/FINISH*272,Math.round(8-height(x,d)*.139)];
  let path='';
  for(let d=0;d<=FINISH;d+=4){
    path+=(d?'L':'M')+locate(lineX(l,d),d).join(' ');
  }
  const dots=l.features.map(f=>{
    const [x,y]=locate(f.x,f.d);
    const earned=sheet.ridden.includes(f.id);
    return '<circle r="4.4" cx="'+x+'" cy="'+y+'" fill="'+(earned?l.colour:'#102341')+
      '" stroke="'+l.colour+'" stroke-width="1.75"/>';
  }).join('');
  return `<svg aria-hidden="true" viewBox="0 0 288 118" class="profile-cut">
    <defs><linearGradient id="snowline" x2="0" y2="1"><stop stop-color="${l.colour}" stop-opacity=".47"/>
    <stop offset="1" stop-color="${l.colour}" stop-opacity="0"/></linearGradient></defs>
    <path d="M8 20H280M8 46H280M8 72H280M8 98H280" stroke="currentColor" stroke-opacity=".2" fill="none" stroke-dasharray="3 4"/>
    <path d="${path}V118H8Z" fill="url(#snowline)"/>
    <path d="${path}" stroke="${l.colour}" stroke-width="1.8" fill="none"/>${dots}
  </svg>`;
}

export function records(a,lang,button){
  const {tr,name,term,trick,board}=lang;
  const sheet=sheetFor(a.profile,board);
  const page=a.bookPage,line=lines[page];
  const canStart=a.view==='title'||a.mode!=='comp'||a.runs.length===2;
  const tab=(id,text,colour)=>button('page:'+id,text,page===id?'selected':'','',
    'style="--route:'+colour+'" aria-pressed="'+(page===id)+'"');
  const nav='<nav class="line-tabs">'+lines.map(l=>tab(l.id,name(l),l.colour)).join('')+
    tab(3,tr('Tricks','特技'),'#d6fa45')+'</nav>';
  let content;
  if(line){
    const next=line.features.find(f=>!sheet.ridden.includes(f.id));
    const linked=sheet.linked.includes(line.id);
    const info=linked?tr('All features linked in one run','已在單趟滑行中連接全線地形'):
      tr('Link every feature in one full run','從山頂出發，在一趟內連接全線地形');
    const list=line.features.map((f,i)=>{
      const done=sheet.ridden.includes(f.id);
      const row=`<i>${done?icon('check'):i+1}</i><b>${name(f)}</b><small>${term(f.kind)}${f.drop?' &nbsp; '+f.drop+' m':''}</small>`;
      const style='feature'+(done?' cleared':'');
      return canStart?button('scout:'+f.id,row+icon('right'),style,'',
        (next||line.features[0])===f?'data-default':''):'<div class="'+style+'"><span>'+row+'</span></div>';
    }).join('');
    const note=canStart?tr('Choose a feature to find it in Free ride.','選取地形，在自由滑行中查看位置。'):
      tr('Practice from the main menu after run 2.','第二趟結束後，可從主選單進入練習。');
    content=`<div class="stamp${linked?' earned':''}">${icon('star')}${info}</div>
      <div class="features">${list}</div><p>${note}</p>`;
  }else{
    const label=id=>id==='combo'?tr('Flip + spin','翻轉加旋轉'):term(trick(id));
    const row=id=>{
      const done=sheet.landed.includes(id);
      return '<div class="move-check'+(done?' cleared':'')+'"><i>'+(done?icon('check'):'')+'</i>'+label(id)+'</div>';
    };
    content=`<p>${tr('Stomp each move on the face. Heavy and back-seat landings still count for points.','在雪山上穩穩落地完成各項特技。重落地或重心後傾仍可獲得分數。')}</p>
      <div class="moves">${moves.map(row).join('')}</div>
      ${canStart?button('clinic',tr('Learn in air practice','前往空中練習'),'plain','lesson','data-default'):''}`;
  }
  const ratio=(count,total,text)=>'<div><dt>'+text+'</dt><dd>'+count+' <span>/ '+total+'</span></dd></div>';
  return `<div class="book-grid scroll" style="--route:${line?.colour||'#d6fa45'}">
    <article class="book-stats">
      <div class="book-id">${badge}Veyra Open <b>17</b></div>
      <h2>${icon(board?'board':'skis')}${board?tr('Snowboard','單板'):tr('Skis','雙板')}</h2>
      ${elevation(line||lines[2],sheet)}
      <dl>
        ${ratio(sheet.ridden.length,features.length,tr('Features','完成地形'))}
        ${ratio(sheet.landed.length,moves.length,tr('Tricks','特技'))}
        ${ratio(sheet.linked.length,lines.length,tr('Full lines','完整路線'))}
        <div><dt>${tr('Highest stomp','穩定落地最高紀錄')}</dt><dd>${number(sheet.height)} <span>m</span></dd></div>
      </dl>
    </article>
    <article class="book-page">${nav}${content}</article>
  </div>`;
}

export const recordStyle=`
.drawer.book{width:min(94vw,55rem);padding:1.62rem 1.9rem}
.book-grid{display:grid;grid-template-columns:2fr 3fr;gap:2.1rem;padding:.3rem}
.book-stats{background:#162d46;display:flex;flex-direction:column;padding:1.35rem 1.45rem;border-radius:.5rem;align-self:stretch}
.book h2,.book-id,.stamp,.move-check,.book dl>div{display:flex;gap:.57rem;align-items:center}
.book-id{font-size:.87rem;text-transform:uppercase;font-style:italic;font-weight:850}
.book-id b{margin-left:auto;color:var(--route);font-size:2.3rem;line-height:1}
.book-id .badge{color:var(--route)}
.book h2{color:var(--muted);font-size:1rem;font-weight:600;padding-top:.74rem}
.profile-cut{width:100%;margin:1.4rem auto}
.book dl{margin:auto 0 0}
.book dl>div{border-top:1px solid #e5f4ff22;padding:.57rem 0;justify-content:space-between}
.book dd{font-size:1.2rem;font-weight:800;margin:0;white-space:nowrap}
.book dd span{color:var(--muted);font-size:.86rem;font-weight:600}
.book .feature{min-height:2.65rem}
.book .feature>span>.icon{color:var(--muted);width:1.08rem}
.book .feature.cleared i,.feature .visited,.move-check.cleared i{background:var(--route);color:var(--ink)}
.feature .visited{font-size:.78rem;width:1.26rem;height:1.26rem;display:grid;place-items:center;border-radius:50%}
.book p{font-size:.9rem;margin:1rem 0 .5rem;color:var(--muted)}
.stamp{min-height:3.42rem;font-size:.93rem}
.stamp.earned{color:var(--route)}
.stamp.earned .icon{fill:currentColor}
.moves{display:grid;grid-template-columns:1fr 1fr;column-gap:1.1rem;margin:.6rem 0 1.1rem}
.move-check{padding:.66rem 0;border-bottom:1px solid #e1eef920}
.move-check i{display:grid;place-items:center;font-size:.76em;background:#fff1;width:1.7em;height:1.7em;border-radius:50%;border:1px solid #fff3}
.new-stamps{font-size:.92rem;padding:0;min-height:2.03rem;color:var(--signal)}
.title-menu .help+.help{margin-left:.47rem}
@media(max-width:740px){
  .drawer.book{padding:1.1rem;width:min(94vw,33rem)}
  .book-grid{display:block;padding:.2rem}
  .book-stats{padding:.92rem 1rem;margin-bottom:.87rem;display:block}
  .profile-cut,.book-id{display:none}
  .book h2{padding:0 0 .69rem}
  .book dl{display:grid;grid-template-columns:1fr 1fr;column-gap:1.1rem}
  .book dl>div{font-size:.85rem;padding:.3rem 0}
  .book dd,.book dd span{font-size:.95rem}
  .book .line-tabs button{font-size:.84rem}
  .book .feature{min-height:2.87rem}
}
@media(max-height:475px) and (min-width:741px){
 .book-stats{padding:1rem}
 .profile-cut{margin:.7rem 0}
}
`;
