import {topSheet} from './rider-print.js';
import {boardPrint} from './board-print.js';
import {medal} from './profile.js';
import {icon} from './marks.js';
import {number} from './localize.js';

const kits=[
  ['Signal','信號',0],
  ['Sounding','測深',55],
  ['Afterglow','餘暉',70],
  ['Zenith','天頂',85]
];
export function suitName(i,{zh}) {
  return kits[i][+zh];
}

export function dressingRoom(a,lang,button,tool) {
  const {tr}=lang;
  const {pick,profile}=a;
  const earned=medal(profile.best), worn=a.settings.kit;
  const changed=a.deck!==a.settings.board;
  const tabs=a.mayChange?'<div class="decks">'+
    button('deck:0',tr('Skis','雙板'),a.deck?'':'chosen','skis','aria-pressed="'+!a.deck+'"')+
    button('deck:1',tr('Snowboard','單板'),a.deck?'chosen':'','board','aria-pressed="'+a.deck+'"')+'</div>':'';
  const score=kits[pick][2];
  const stats=[[tr('Best','最佳'),number(profile.best)],[tr('Finishes','完賽'),profile.runs],[tr('Wins','冠軍'),profile.wins]];
  const pair=(_,i)=>{
    const mark=i>earned?'lock':worn===i&&!changed?'check':'';
    const title=suitName(i,lang);
    return button('showKit:'+i,'<canvas data-pair="'+i+'" width="288" height="452"></canvas>'+
      (mark?icon(mark):'')+'<b>'+title+'</b>','pair'+(i===pick?' chosen':''),'',
      'aria-pressed="'+(i===pick)+'"'+(i===pick&&pick>earned?' data-default':''));
  };
  const locked=pick>earned;
  const same=pick===worn&&!changed;
  const apply=locked?'<p>'+icon('lock')+tr('Score '+score+' or more to unlock','取得 '+score+' 分以上解鎖')+'</p>':
    button(same?'back':'equip',same?tr('Done','完成'):tr('Use this kit','使用這套裝備'),'action primary','check','data-default');
  return '<div id="orbit"></div><div class="gear-fade"></div>'+
    '<div class="gear-back">'+button('back',tr('Back','返回'),'soft','back')+'</div>'+
    '<div class="gear-orbit">'+tool('orbit:-1',tr('Turn left','向左旋轉'),'back')+
      tool('orbit:1',tr('Turn right','向右旋轉'),'right')+'</div>'+
    '<section class="gear"><div class="gear-stats">'+stats.map(([label,value])=>
      '<span>'+label+'<b>'+value+'</b></span>').join('')+'</div>'+
    '<h1>'+tr('Rider kit','選擇裝備')+'</h1>'+tabs+'<div class="pairs">'+kits.map(pair).join('')+'</div>'+
    '<footer>'+apply+'</footer></section>';
}

const samples=[];
function crop(i,board) {
  const slot=i+(board?4:0);
  if(samples[slot])return samples[slot];
  const canvas=document.createElement('canvas');
  canvas.width=288;canvas.height=452;
  const g=canvas.getContext('2d');
  if(board) {
    const print=boardPrint(i);
    g.drawImage(print.image,0,0,384,597,0,0,288,452);
    print.dispose();
  }else{
    g.translate(20,10);
    g.transform(1,0,-.065,1,0,0);
    for(const side of [-1,1]){
      const ski=topSheet(side,i);
      g.drawImage(ski.image,0,0,192,678,side===-1?3:144,0,138,488);
      ski.dispose();
    }
  }
  samples[slot]=canvas;
  return canvas;
}

export function gearInputs(el,a) {
  for(const node of document.querySelectorAll('canvas[data-pair]')){
    node.getContext('2d').drawImage(crop(+node.dataset.pair,a.deck),0,0);
  }
  let start;
  el.onpointerdown=e=>{
    el.setPointerCapture(e.pointerId);
    start={x:e.clientX,yaw:a.orbit};
  };
  el.onpointermove=e=>{
    if(start&&el.hasPointerCapture(e.pointerId))a.orbit=start.yaw+(e.clientX-start.x)*5/Math.min(innerWidth,innerHeight);
  };
  el.onlostpointercapture=()=>{start=null;};
}

export const gearStyle=`
#orbit{inset:0;pointer-events:auto;cursor:grab;touch-action:none}
#orbit:active{cursor:grabbing}
.gear-fade{inset:0;background:linear-gradient(90deg,#031128fa,#0a1d3bd1 31%,#0a1d3b00 65%)}
.gear-back,.gear-orbit{top:var(--top)}
.gear-back{left:var(--gutter)}
.gear-orbit{right:3.4vw;display:flex;gap:.4em}
.gear{left:var(--gutter);width:min(40vw,31rem);top:53%;transform:translateY(-50%)}
.gear h1{font-size:clamp(1.6rem,3.3vw,3rem);margin-bottom:1rem}
.decks{display:flex;background:#06172fe0;border-radius:.35rem;padding:.23rem;margin:0 0 1.2rem}
.decks button{flex:1;min-height:2.5rem;font-weight:690;border-radius:.25rem}
.decks button.chosen{background:var(--snow);color:var(--ink)}
.decks button:hover:not(.chosen){background:#ffffff24}
.gear-stats{display:flex;gap:2rem;margin-bottom:5.5vh}
.gear-stats span{display:grid;gap:.1rem;font-size:.91rem;color:#b7cee6}
.gear-stats b{font-size:1.69em;line-height:1;color:white;letter-spacing:-.055em}
.pairs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.62rem}
.pair{display:block;border-radius:.42rem;overflow:hidden;text-align:left;position:relative;background:#152b49;box-shadow:0 4px 12px #00143247}
.pair canvas{display:block;width:100%;height:min(23vh,13vw,11.5rem);object-fit:cover;object-position:center top}
.pair .icon{position:absolute;top:.38rem;right:.38rem;background:#06132eeb;width:1.86rem;height:1.86rem;padding:.35rem;border-radius:50%}
.pair b{display:block;font-size:clamp(10px,1.08vw,1rem);padding:.8em .17em;text-align:center}
.pair:hover,.pair.chosen{background:#f5faff;color:var(--ink)}
.pair.chosen{background:var(--signal);box-shadow:0 0 0 .17rem var(--signal)}
.pair .icon{color:white}
.gear footer{display:flex;align-items:center;height:4.2rem;margin-top:2rem}
.gear footer p{display:flex;gap:.52rem;color:white;align-items:center;font-weight:670}
.gear footer .action{margin-left:.45rem;min-width:11em}
@media (max-aspect-ratio:10/11){
 .gear-fade{background:linear-gradient(0deg,#031128fa,#071934f7 30%,#09203b00 55%)}
 .gear{width:min(90vw,31rem);top:auto;bottom:max(env(safe-area-inset-bottom),2.5vh);left:50%;transform:translateX(-50%)}
 .gear-stats{display:none}
 .decks{margin-bottom:.85rem}
 .gear h1{font-size:1.83rem;text-shadow:0 2px 4px #0311289f}
 .pair b{font-size:clamp(11px,2.9vw,.96rem)}
 .pair canvas{height:min(18vh,28vw)}
 .gear footer{margin-top:1.45vh;height:3.4rem;justify-content:center}
 .gear footer .action{min-height:3rem;font-size:1.1rem;justify-content:center}
}
@media (max-height:560px) and (min-aspect-ratio:10/11){
 .gear-stats{display:none}
 .decks{margin-bottom:.77rem}
 .decks button{min-height:2rem}
 .gear{top:57%;width:42vw}
 .gear h1{font-size:1.85rem}
 .gear footer{margin-top:1rem;height:3.4rem}
 .gear footer .action{min-height:2.9rem;font-size:1.12rem}
}
`;
