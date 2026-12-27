import {icon,wordmark} from './marks.js';
import {timeText} from './localize.js';

export const frameTime=t=>timeText(t+.00001)+'.'+String(Math.floor(t*100+.001)%100).padStart(2,'0');

export function photoPanel(a,lang,button,tool){
  const {tr}=lang,p=a.photo;
  const replay=a.view==='replay';
  const stamp=p.mark?'<canvas id="byline"></canvas>':'';
  const surface='<div id="orbitFrame"></div>'+stamp;
  if(p.clean)return surface;
  const model=[tr('Portrait','特寫'),tr('Valley','山谷'),tr('Skyline','仰角'),tr('Overhead','俯視'),tr('Long lens','長焦')][p.index];
  const toggle=(cmd,name,glyph)=>tool('lens:'+cmd,name,glyph,p[cmd]?'selected':'');
  const k=(cmd,n,name,glyph)=>tool('lens:'+cmd+'/'+n,name,glyph);
  const step=replay?`<div class="film-step">
    ${tool('nudge:-1',tr('Previous frame','上一格'),'prior')}
    <output id="frameTime">${frameTime(a.replay.playback.s.t)}</output>
    ${tool('nudge:1',tr('Next frame','下一格'),'next')}</div>`:'';
  const hints=a.touch?tr('Drag to orbit · Pinch to zoom · Two fingers to pan and roll','拖曳旋轉・雙指縮放、平移及傾斜'):
    tr('Drag to orbit · Scroll to zoom · Right drag to pan · Shift + scroll to roll',
       '拖曳旋轉・滾輪縮放・右鍵拖曳平移・Shift 加滾輪傾斜');
  return surface+`
    ${p.grid?'<div class="thirds"></div>':''}
    <nav class="photo-top">
      ${button('back',replay?tr('Replay','重播'):tr('Back','返回'),'soft','back','aria-label="'+tr('Back','返回')+'"')}
      ${button('lens:preset',model+icon('right'),'soft preset','photo','data-default')}
      ${toggle('grid',tr('Grid','格線'),'grid')}
      <button class="tool logo-switch${p.mark?' selected':''}" data-do="lens:mark" title="${tr('Event mark','賽事標誌')}">${wordmark}</button>
      ${tool('lens:clean',tr('Hide controls · Tap to restore','隱藏操作・輕觸恢復'),'full')}
      ${button('export',tr('Save PNG','儲存相片'),'soft photo-save','download','aria-label="'+tr('Save PNG','儲存相片')+'"')}
    </nav>
    <div class="photo-tools">
      <output id="photoHint" data-hint="${hints}">${hints}</output>
      <nav class="focus-ring">
        ${tool('lens:reset',tr('Reset lens','重設鏡頭'),'refresh')}
        ${k('turn',-1,tr('Orbit left','向左旋轉'),'left')}${k('turn',1,tr('Orbit right','向右旋轉'),'right')}
        ${k('tilt',1,tr('Raise lens','提高視角'),'up')}${k('tilt',-1,tr('Lower lens','降低視角'),'down')}
        ${k('zoom',-1,tr('Zoom out','縮小'),'minus')}${k('zoom',1,tr('Zoom in','放大'),'plus')}
        ${step}
      </nav>
    </div>`;
}

export const photoStyle=`
#orbitFrame,.thirds,#byline{inset:0;width:100%;height:100%}
#byline,.thirds{pointer-events:none}
#orbitFrame{pointer-events:auto;touch-action:none;cursor:grab}
#orbitFrame.moving{cursor:grabbing}
.thirds{background:
 linear-gradient(90deg,transparent calc(33.33% - .5px),#fff8 33.33%,transparent calc(33.33% + .8px)) center/100% 100%,
 linear-gradient(90deg,transparent calc(66.66% - .5px),#fff8 66.66%,transparent calc(66.66% + .8px)),
 linear-gradient(0deg,transparent calc(33.33% - .5px),#fff8 33.33%,transparent calc(33.33% + .8px)),
 linear-gradient(0deg,transparent calc(66.66% - .5px),#fff8 66.66%,transparent calc(66.66% + .8px))}
.photo-top,.focus-ring,.film-step{display:flex;align-items:center;gap:.55rem}
.photo-top{top:var(--top);left:3.4vw;right:3.4vw}
.preset{margin-right:auto;min-width:9rem}
.preset span{display:flex;align-items:center;gap:.5rem;justify-content:space-between;flex:1}
.preset span .icon{width:1rem}
.logo-switch{width:5.2rem;padding:.41rem}
.logo-switch .wordmark{width:100%;margin:0;color:inherit;filter:none}
.photo-save{color:var(--ink);background:var(--signal);border-color:transparent}
.photo-tools{bottom:var(--foot);left:50%;transform:translateX(-50%);display:grid;place-items:center;gap:.65rem}
#photoHint{white-space:nowrap;text-align:center;color:white;font-size:.9rem;text-shadow:0 .08rem .25rem #06162e,0 .07rem .32rem #020b18,0 0 .61rem #06162e}
#photoHint.notice{display:block;font-weight:700;background:#071831da;padding:.55rem .93rem;border-radius:.3rem}
.focus-ring{padding:.36rem .52rem;background:#061932e6;border-radius:.42rem;gap:.13rem}
.focus-ring .tool{background:none;box-shadow:none;border:0;backdrop-filter:none}
.focus-ring .tool:hover{color:var(--signal)}
.film-step{gap:.25rem;padding-left:.42rem;border-left:1px solid #d2e7ff48}
#frameTime{min-width:4.08rem;text-align:center}
@media(max-width:710px){
 .photo-top{gap:.4rem}
 .photo-top button:not(.preset){min-width:0;padding:.45rem}
 .photo-top button:not(.preset) span{display:none}
 .photo-top .preset{min-width:6.6rem;font-size:.85rem;padding:.48rem}
 .photo-top .preset>svg{display:none}
 .logo-switch{width:3.87rem}
 #photoHint{display:none}
 .focus-ring{flex-wrap:wrap;justify-content:center;width:min(94vw,24rem)}
 .film-step{border-left:none;padding:0}
 .film-step .tool{height:2.25rem}
 .focus-ring>.tool{width:min(2.55rem,11.7vw)}
 #ui[data-view=photo] .photo-tools{bottom:max(1.6vh,env(safe-area-inset-bottom))}
}
@media(max-height:425px){
 #photoHint{display:none}
 .photo-top{top:2.5vh}
 .photo-top button,.focus-ring .tool{min-height:0;height:2.3rem}
 .photo-tools{bottom:2.5vh}
 .focus-ring{padding-block:.16rem}
}
@media(max-width:980px){
 #ui[data-view=photo] #byline~.photo-tools{bottom:calc(5.4vh + min(9vw,12vh) + .5rem)}
}
@media(max-width:360px){.photo-top .logo-switch{width:2.85rem}.photo-top .preset{min-width:5.23rem}}
@media(max-width:430px){
 .replay-top{gap:.36rem}
 .replay-top .soft{gap:.34rem;padding:.42rem}
 .replay-top .soft:nth-child(2) span{display:none}
}
`;
