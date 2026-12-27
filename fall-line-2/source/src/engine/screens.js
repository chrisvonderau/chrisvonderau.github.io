import {badge,wordmark,icon} from './marks.js';
import {languageOf,number,timeText} from './localize.js';
import {lines,features} from './course.js';
import {scoreBars,scoreNotes} from './score-sheet.js';
import {conditions,medal} from './profile.js';
import {help,bindingMenu,label} from './keymap.js';
import {GRABS} from './physics.js';
import {trailMenu} from './trails.js';
import {runLog} from './runlog.js';
import {dressingRoom,suitName} from './equipment.js';
import {readFace} from './inspection.js';
import {planPanel} from './drawing.js';
import {canRewind} from './rewind.js';
import {records} from './records.js';
import {sheetFor} from './progress.js';
import {photoPanel} from './photo-panel.js';
import {drills,drillGoal,debrief} from './clinic.js';

export function button(action,text,style='',glyph='',attrs=''){
  return `<button type="button" data-do="${action}" class="${style}" ${attrs}>${glyph?icon(glyph):''}<span>${text}</span></button>`;
}
export function tool(action,name,glyph,style='',id=''){
  return `<button class="tool ${style}" ${id?'id="'+id+'"':''} data-do="${action}" type="button" aria-label="${name}" title="${name}">${icon(glyph)}</button>`;
}
const medalName=n=>['','bronze','silver','gold'][medal(n)];
function touchGrab(g,{term,tr,board}){
  const labels={mute:'交叉',safety:board?'趾刃':'同側',tail:'板尾',japan:'繞抓',shifty:'扭板',
    spread:board?'跟刃':'展鷹',daffy:board?'板頭':'分腿'};
  const name=term(g),short=tr(g==='spread'&&!board?'Spread':name,labels[g]);
  return `<button data-control="${g}" aria-label="${name}">${short}</button>`;
}
const podium=(score,term)=>score?`<span class="award ${medalName(score)}">${medal(score)?icon('medal'):''}${medal(score)?term(medalName(score)):''}</span>`:'';

function atGate(a,lang){
  const {tr,name}=lang;
  const pad=a.device==='pad',touch=a.touch&&!pad,lesson=a.mode==='lesson';
  const first=a.settings.guide&&a.line.features[0];
  const aim=first&&Math.abs(first.x)>.17*first.d?
    first.x<0?tr(' · Start left ↖','・往左出發 ↖'):tr(' · Start right ↗','・往右出發 ↗'):'';
  const line=lesson?tr('Learn to turn, stop and jump','學習轉彎、煞車和起跳'):
    a.focus?.id==='slab'?tr('Wind slab ahead. Ease off the edges.','前方有風積雪板，請減輕板壓。'):
    a.focus?name(a.focus):tr('689 m vertical','垂直落差 689 公尺')+aim;
  const key=action=>'<kbd>'+label(a,lang,action)+'</kbd>';
  const pairs=touch||lesson?'':`<div class="primer">
    <span>${pad?'<kbd>'+tr('Left stick','左搖桿')+'</kbd>':key('left')+key('right')} ${tr('Steer','轉向')}</span>
    <span>${key('brake')} ${tr('Brake','煞車')}</span>
    <span>${key('jump')} ${tr('Hold, release to pop','按住後放開起跳')}</span>
    </div>`;
  const start=tr('Drop in','出發')+(touch?'':'<kbd>'+(pad?'A':'Enter')+'</kbd>');
  return `<div class="start-panel summit">
    <div>${line}</div>
    ${button('go',start,'action primary','play','data-default')}
    ${lesson?button('clinic',tr('Air practice','空中練習'),'soft clinic-link','lesson'):''}
    ${pairs}
    ${button('controls',tr('Controls','操作說明'),'soft','keyboard')}
  </div>`;
}


const optics=tr=>`<nav class="map-optics">
      ${tool('scale:1.5',tr('Zoom in','放大'),'plus')}
      <output id="mapZoom">1.0×</output>
      ${tool('scale:0.666666',tr('Zoom out','縮小'),'minus')}
      ${tool('traces',tr('Show or hide routes','顯示或隱藏路線'),'layers','selected','layers')}
    </nav>`;

export function screen(a) {
  const lang=languageOf(a);
  const {tr,term,name,zh}=lang;
  const {mode,line,settings:pref,profile,focus,overlay}=a;
  const view=overlay||a.view;
  const back=button('back',tr('Back','返回'),'plain back','back');
  const headline=(small,big)=>`<div class="event-tag">${badge}${small}</div><h1>${big}</h1>`;
  const brand=`<div class="event-tag">${badge}Veyra Open</div>`;
  const kit=view==='title'||!a.runs.length?
    button('gear',tr('Skis / Board','雙板／單板'),'soft kit-link',pref.board?'board':'skis','title="'+tr('Rider kit','選擇裝備')+'"'):
    tool('gear',tr('Rider kit','選擇裝備'),'gear');
  const corner=`<nav class="tools">${button('lang',tr('繁體中文','English'),'language')}
    ${kit}${tool('sound',tr('Sound','聲音'),pref.sound?'sound':'mute')}${tool('settings',tr('Settings','設定'),'settings')}</nav>`;
  const drawer=(title,content,kind='')=>`<div class="veil"><section class="drawer ${kind}"><header><h1>${title}</h1>${tool('back',tr('Close','關閉'),'close')}</header>${content}</section></div>`;
  if(view==='gear')return dressingRoom(a,lang,button,tool);
  if(view==='photo')return photoPanel(a,lang,button,tool);
  if(view==='progress')return drawer(tr('Progress','個人進度'),records(a,lang,button),'book');
  if(view==='title'){
    const best=profile.best;
    return `<div class="fade title-fade"></div>${corner}
      <section class="title-menu">
        <div class="title-event">${badge}Veyra Open</div>
        ${wordmark}
        <nav class="choices">
          ${button('comp',term('comp'),'action primary','cup','data-default')}
          ${button('free',term('free'),'action','mountain')}
          ${button('lesson',term('lesson'),'action','lesson')}
        </nav>
        ${button('controls',tr('Controls','操作說明'),'plain help','keyboard')}
        ${button('progress',tr('Progress','個人進度'),'plain help','book')}
      </section>
      <div class="home-caption"><div>${tr('Mount Veyra','維拉峰')}</div>
      <small>${tr('North face','北壁')} &nbsp; / &nbsp; ${tr('689 m vertical','垂直落差 689 公尺')}</small>
      ${a.tape?button('best',tr('Replay best','重播最佳紀錄')+' &nbsp; '+number(best),'soft personal','video'):
        best?`<p>${podium(best,term)}${tr('Best','最佳')} ${number(best)}</p>`:''}</div>`;
  }
  if(view==='trails')return trailMenu(a,lang,button)+optics(tr)+`
    <div class="map-caption">
    ${button('unfocus',tr('Full face','全景'),'soft','mountain','id="toFace" aria-label="'+tr('Full face','全景')+'"')}
    <b>${tr('Mount Veyra','維拉峰')} &nbsp;/&nbsp; 689 m</b></div>
    <div class="map-tip">${tr('Select a number to replay. Drag to pan.','點選編號重播，拖曳移動地圖。')}</div>`;
  if(view==='inspect'){
    const sheet=sheetFor(profile,pref.board);
    const planning=line.id===3;
    const label=mode==='comp'?tr('Run '+(a.runs.length+1)+' of 2','第 '+(a.runs.length+1)+' 趟，共 2 趟'):term('free');
    const scout=focus&&focus.id!=='slab'?readFace(focus,tr):null;
    return `<svg id="traces" class="${planning?'plan':''}" aria-label="${tr('Suggested routes','建議路線')}"></svg>
    <aside id="linecard">
      <header>${back}<b>${label}</b></header>
      <h1>${tr('Inspect the face','勘查山壁')}</h1>
      <div class="line-tabs">${lines.map(l=>button('line:'+l.id,name(l),l===line?'selected':'','',`style="--route:${l.colour}"`)).join('')}
      ${button('line:3',tr('My line','我的路線'),'pencil'+(planning?' selected':''),'pencil')}</div>
      ${planning?planPanel(a,lang,button):`
      ${scout?`<div class="scouting">
        <b>${name(focus)}</b><small>${scout.stats}</small>
        <p>${scout.tip}</p>
      </div>`:''}
      <div class="line-detail">
      ${focus?'':`
      <div class="route-title"><strong style="color:${line.colour}">${term('grade-'+line.id)}</strong>
        <span>${tr('Best','最佳')} &nbsp;${number(profile.lines[line.id])}</span></div>
      <p>${term('line-'+line.id)}</p>`}
      ${line.id===1?button('focus:slab',tr('⚠  Wind slab at Lee Pocket','⚠  背風窩有風積雪板'),'advisory'+(focus?.id==='slab'?' current':'')):''}
      ${focus?.id==='slab'?'<p>'+tr('A hard stop can crack this pocket. Ease off the edges or follow Split Needle around it.','急煞可能使積雪崩裂。減輕板壓，或沿藍線繞過。')+'</p>':''}
      <nav class="features">${line.features.map((f,i)=>button('focus:'+f.index,
        `<i>${i+1}</i><b>${name(f)}</b>${sheet.ridden.includes(f.id)?'<em class="visited" title="'+tr('Ridden','已完成')+'">'+icon('check')+'</em>':''}<small>${term(f.kind)}${f.drop?' &nbsp;'+f.drop+' m':''}</small>`,f===focus?'feature active':'feature')).join('')}</nav>
      </div>`}
      <div class="line-actions">
        ${button('gate',focus&&mode==='free'?tr('<span class="long">Start above '+focus.name+'</span><span class="short">Practice here</span>','從'+focus.zh+'上方出發'):tr('Go to start','前往起點'),'action primary','play','data-default')}
        <div class="map-actions">
          ${line.features.length&&focus?.id!=='slab'?button('preview',tr('Preview','預覽'),'plain','video'):''}
          ${button('guide',tr('Guide','引導線')+' &nbsp; '+(pref.guide?tr('On','開'):tr('Off','關')),'plain','guide')}
        </div>
      </div>
    </aside>
    <div class="map-caption">${kit}${button('weather',term(pref.weather),'soft',pref.weather)}
    ${button('unfocus',tr('Full face','全景'),'soft','mountain','id="toFace"')}
    <b>${tr('Mount Veyra','維拉峰')} &nbsp;/&nbsp; 689 m</b></div>
    ${optics(tr)}
    <div class="map-tip">${planning?tr('Tap to mark snow. Select a pin to remove it. Dots show the test ride.','輕點雪坡標記，點選標記移除。虛線顯示試滑軌跡。'):
      focus?`${name(focus)} &nbsp; / &nbsp; ${term(focus.kind)}${focus.drop?' '+focus.drop+' m':''}`:tr('Select a feature to zoom in. Drag to pan. Ride anywhere.','點選地形放大，拖曳平移。滑行時可自由選線。')}</div>`;
  }
  if(view==='settings'){
    const choose=(key,label,value)=>button('set:'+key,`<b>${label}</b><em>${value}${icon('right')}</em>`,'row');
    const on=key=>pref[key]?tr('On','開'):tr('Off','關');
    const pct=key=>Math.round(pref[key]*100)+'%';
    return drawer(tr('Settings','設定'),`<div class="scroll">
      ${choose('camera',tr('Camera','鏡頭'),term(pref.camera))}
      ${choose('trickCam',tr('Helmet during tricks','特技時的頭盔視角'),pref.trickCam==='rotate'?
        tr('Full rotation','跟隨旋轉'):pref.trickCam?tr('Cut to pole cam','切至雪杖鏡頭'):tr('Steady','穩定'))}
      ${choose('quality',tr('Graphics','畫質'),pref.quality==='high'?tr('High','高'):tr('Light','省電'))}
      ${choose('motion',tr('Camera movement','鏡頭晃動'),pct('motion'))}
      ${choose('distortion',tr('Lens distortion','鏡頭畸變'),pct('distortion'))}
      ${choose('goggles',tr('Goggle tint','雪鏡濾色'),on('goggles'))}
      ${choose('guide',tr('Line guide','引導線'),on('guide'))}
      ${choose('airHints',tr('Pop and landing cues','起跳與落地提示'),on('airHints'))}
      ${button('gear','<b>'+tr('Rider kit','選擇裝備')+'</b><em>'+suitName(pref.kit,lang)+icon('right')+'</em>','row','gear')}
      ${button('bindings','<b>'+tr('Remap controls','自訂按鍵')+'</b><em>'+icon('right')+'</em>','row','keyboard')}
      ${choose('steering',tr('Steering response','轉向靈敏度'),pct('steering'))}
      ${choose('invert',tr('Invert look and flips','反轉視角與翻轉'),on('invert'))}
      ${choose('rumble',tr('Controller vibration','控制器震動'),on('rumble'))}
      ${choose('sound',tr('Sound','聲音'),on('sound'))}
      ${choose('music',tr('Music','音樂'),on('music'))}
      ${choose('volume',tr('Volume','音量'),pct('volume'))}
      ${choose('language',tr('Language','語言'),tr('English','繁體中文'))}
      ${button('controls',tr('View controls','操作說明'),'plain help','keyboard')}
    </div>`,'settings');
  }
  if(view==='controls')return drawer(lang.board?tr('How to snowboard','單板操作'):tr('How to ski','滑雪操作'),help(a,lang,button),'controls');
  if(view==='bindings')return drawer(tr('Remap controls','自訂按鍵'),bindingMenu(a,lang,button),'keymap');
  if(view==='weather'){
    const unlocked=conditions(profile);
    return drawer(tr('Conditions','天候'),['day','dawn','storm'].map((key,i)=>
      button('weather:'+key,`<b>${term(key)}</b><em>${unlocked.includes(key)?(pref.weather===key?icon('check'):''):icon('lock')+tr('Score ','得分 ')+(i===1?55:70)+'+'}</em>`,'row',key,unlocked.includes(key)?'':'disabled')).join(''));
  }
  if(view==='rewind'){
    const title=tr('Rewind','倒帶');
    return `<div class="hud-shade"></div>
      <div class="race-label">${badge}<div><b>${title}</b>
      <small>${tr('Practice only · No personal best','僅供練習，不計入最佳紀錄')}</small></div></div>
      <nav class="tools">${button('back',tr('Cancel','取消'),'soft','close')}</nav>
      <div class="rewind-data"><strong id="frameTime"></strong><span id="position"></span></div>
      <nav class="replay-bar rewind">
        ${tool('stepBack',tr('Back half a second','後退半秒'),'left')}
        <input id="seek" aria-label="${title}" type="range" min="0" max="${a.rewind.end}" step="any" value="${a.rewind.playback.s.t}">
        ${tool('stepNext',tr('Forward half a second','前進半秒'),'right')}
        ${button('takeover',tr('Ride from here','從此處滑行'),'action primary','play','data-default')}
      </nav>`;
  }
  const rewind=canRewind(a)?button('rewind',tr('Rewind','倒帶'),'action','back'):'';
  if(view==='paused'){
    const again=mode==='free'?button('retry',tr('Retry feature','重試地形'),'action','refresh'):'';
    return drawer(tr('Paused','暫停'),`<nav class="choices">
      ${button('resume',tr('Resume','繼續'),'action primary','play','data-default')}
      ${rewind}${again}
      ${button('photo',tr('Photo mode','拍照模式'),'action','photo')}
      ${mode==='clinic'?button('clinic',tr('Air practice','空中練習'),'action','lesson'):''}
      ${a.view==='gate'&&mode!=='lesson'?button('map',tr('Inspect the face','勘查山壁'),'action','mountain'):
        mode==='comp'?button('withdraw',tr('End this run','結束這一趟'),'action','guide'):button('restart',tr('Restart','重新開始'),'action','refresh')}
      ${button('settings',tr('Settings','設定'),'action','settings')}
      ${button('controls',tr('Controls','操作說明'),'action','keyboard')}
      ${button('home',mode==='comp'?tr('Leave event','離開賽事'):tr('Main menu','主選單'),'plain','back')}</nav>`);
  }
  if(view==='crash'){
    const reason=a.run.s.reason;
    return `<div class="fade"></div><section class="crash-card">${headline(tr('Run ended','本趟結束'),term('why-'+reason))}
    <p>${term('hint-'+reason)}</p>
    <nav class="choices">
    ${mode==='comp'?button('results',tr('See standings','查看排名'),'action primary','cup','data-default'):''}
    ${rewind}
    ${button('retry',mode==='comp'?tr('Practise this section','練習這一段'):tr('Retry feature','重試地形'),'action'+(mode==='free'?' primary':''),'refresh',mode==='free'?'data-default':'')}
    ${button('restart',tr('Free ride from top','從山頂自由滑行'),'action','mountain')}
    ${button('home',tr('Main menu','主選單'),'plain','back')}</nav></section>`;
  }
  if(view==='graduation'){
    return drawer(tr('Lesson complete','教學完成'),`<p>${tr('Link turns to control your speed. Hold your crouch over a lip to absorb it, or release to pop.','連續轉彎以控制速度。通過風唇時保持低姿勢吸收衝擊，或放開起跳。')}</p>
      ${button('free',tr('Try First Light','挑戰初曙'),'action primary','mountain','data-default')}
      ${button('clinic',tr('Air practice','空中練習'),'action','lesson')}
      ${button('lesson',tr('Repeat lesson','再練一次'),'action','refresh')}
      ${button('home',tr('Main menu','主選單'),'plain','back')}`);
  }
  if(view==='clinic'){
    const fresh=drills.findIndex((d,i)=>!(profile.drills&1<<i));
    return drawer(tr('Air practice','空中練習'),`<div class="scroll">
      <p>${tr('The coach handles takeoff. Hold the move in the air and release when the bar fills. For 1080°, start holding before takeoff.','教練負責助滑及起跳。騰空時按住，進度條滿時放開。練習 1080° 時要在起跳前就按住。')}</p>
      ${button('tempo',`<b>${tr('Speed in air','空中速度')}</b><em>${a.drill.rate===1?tr('Full speed','正常速度'):tr('Half speed','半速')}${icon('right')}</em>`,'row')}
      ${drills.map((d,i)=>button('drill:'+i,`<b>${i+1} &nbsp; ${drillGoal(d,lang)}</b>
        <em>${name(features.find(f=>f.id===d.feature))}${profile.drills&1<<i?icon('check'):icon('play')}</em>`,
        'row drill'+(profile.drills&1<<i?' complete':''),'',i===Math.max(0,fresh)?'data-default':'')).join('')}
      ${button('lesson',tr('Basic lesson','基礎教學'),'plain help','back')}
    </div>`,'air-menu');
  }
  if(view==='coached'){
    const task=a.drill,passed=task.outcome.success,last=task.index===drills.length-1;
    const landing=task.outcome.landing;
    const grade=landing?.grade==='crash'?term('why-'+a.run.s.reason):term(landing?.grade);
    return drawer(passed?tr('Landed','成功落地'):tr('Try again','再試一次'),`<div class="scroll">
      <h2>${drillGoal(task.target,lang)} &nbsp; / &nbsp; ${name(task.f)}</h2>
      ${landing?`<p class="training-stat">${tr('Your move','你的動作')} &nbsp; ${lang.trick(landing.trick)||tr('Straight air','直跳')} &nbsp; · &nbsp; ${number(landing.airTime)} s &nbsp; · &nbsp; ${grade}</p>`:''}
      <p>${debrief(task,lang)}</p>
      <nav class="choices">
        ${passed?last?button('free',tr('Free ride','自由滑行'),'action primary','mountain','data-default'):
          button('drill:'+(task.index+1),tr('Next','下一項')+' &nbsp; '+drillGoal(drills[task.index+1],lang),'action primary','play','data-default'):''}
        ${button('drill:'+task.index,tr('Retry','重試'),'action'+(passed?'':' primary'),'refresh',passed?'':'data-default')}
        ${button('clinic',tr('All exercises','全部練習'),'plain','lesson')}
      </nav></div>`,'air-menu');
  }
  if(view==='chapters')return drawer(tr('Run log','滑行紀錄'),runLog(a,lang,button),'log');
  if(view==='notes')return drawer(tr('Judges’ notes','評審講評'),scoreNotes(a,lang,button,tool),'notes');
  if(view==='results'){
    const r=a.lastResult,sc=r.score;
    const count=(a.run.discoveries?.length||0)+(a.run.newMoves?.length||0);
    const newLine=lines[a.run.newLine];
    const stamp=newLine?tr('Linked ','全線完成 ')+name(newLine):
      count?tr('Progress +','個人進度 +')+count:'';
    const rank=a.board.findIndex(x=>x.player)+1;
    const official=mode==='comp';
    const round=a.runs.length;
    const best=official?Math.max(...a.runs.map(q=>q.score.total)):sc.total;
    const winningRun=a.runs.findIndex(q=>q.score.total===best)+1;
    const win=best===sc.total?tr('Event winner','賽事冠軍'):
      tr('Won with run '+winningRun+' · '+number(best),'以第 '+winningRun+' 趟奪冠・'+number(best));
    const rankLabel=best===0?tr('Unranked','未排名'):rank===1&&round===2?win:
      tr('Place '+rank+' of '+a.board.length,'第 '+rank+' 名，共 '+a.board.length+' 位');
    const switcher=official&&round===2?`<nav class="attempts">${a.runs.map((_,i)=>button('review:'+i,
      tr('Run '+(i+1),'第 '+(i+1)+' 趟'),a.review===i?'selected':'')).join('')}</nav>`:
      `<strong>${official?tr('Run 1 of 2','第 1 趟，共 2 趟'):mode==='best'?tr('Saved replay','已儲存的重播'):r.section?tr('Section practice','分段練習'):term('free')}</strong>`;
    const score=n=>n===undefined?'—':n===0?tr('DNF','未完賽'):number(n);
    function entry(r,n){
      const value=r.runs[n];
      if(value===undefined)return '<td>—</td>';
      const who=r.player?tr('your run','你的滑行'):r.name;
      const title=tr('Replay '+who+' · Run '+(n+1),'重播 '+who+' · 第 '+(n+1)+' 趟');
      return `<td class="${r.best&&r.best===value?'best':''}">${button('watchScore:'+r.number+'/'+n,
        score(value),'entry','play','title="'+title+'" aria-label="'+title+' · '+score(value)+'"')}</td>`;
    }
    return `<div class="result-bg"></div>
    <section class="results">
      <header>${brand}${switcher}</header>
      <div class="report">
        <article>
          <div class="big-score">${score(sc.total)} ${r.section?'':podium(sc.total,term)}</div>
          <h2>${official?rankLabel:tr('Run score','本趟得分')}${a.record&&sc.total===profile.best?' &nbsp; '+tr('Personal best','個人新高'):''}</h2>
          <div class="scores">${scoreBars(r,lang)}</div>
          <p>${r.dnf?term('why-'+r.reason):timeText(r.time)+' &nbsp; / &nbsp; '+tr(r.features.length+' features',r.features.length+' 個地形')+' &nbsp; / &nbsp; '+number(r.airTime)+' '+tr('s in air','秒騰空')}</p>
          ${stamp?button('progress',stamp+icon('right'),'plain new-stamps',newLine?'star':'book'):''}
        </article>
        ${official?`<article class="standings">
          <h2>${tr('Best of two','兩趟取最佳')} &nbsp; ${score(best)}<small>${tr('Select a score to replay','點選分數即可重播')}</small></h2>
          <table><thead><tr><th></th><th>${tr('Rider','選手')}</th><th>${tr('Run 1','首趟')}</th><th>${tr('Run 2','次趟')}</th></tr></thead>
          <tbody>${a.board.map((r,i)=>`<tr class="${r.player?'player':''}"><td>${r.best?i+1:'—'}</td><th>${r.player?tr('You','你'):r.name}</th>${entry(r,0)}${entry(r,1)}</tr>`).join('')}</tbody></table>
        </article>`:`<article><h2>${tr('Line log','滑行紀錄')}</h2><p>${r.features.map(id=>name(features.find(f=>f.id===id))).join(' · ')||tr('Open face','自由路線')}</p>
        <p>${tr('Top speed','最高時速')} &nbsp; ${Math.round(r.peak*3.6)} km/h</p>
        <p>${tr('Clean landings','穩定落地')} &nbsp;${r.stomps} / ${r.airs}</p>
        <p>${tr('Biggest air','最大離地高度')} &nbsp;${number(r.high)} m</p></article>`}
      </div>
      <footer>${button(official&&round===1?'next':'again',official?(round===1?tr('Choose run 2','選擇第二趟'):tr('New event','新賽事')):tr('Ride again','再滑一次'),'action primary','play','data-default')}
        ${button('replay',round===2?tr('Replay run '+(a.review+1),'重播第 '+(a.review+1)+' 趟'):tr('Watch replay','觀看重播'),'action','video')}
        ${button('chapters',tr('Run log','滑行紀錄'),'plain','layers')}
        ${button('trails',tr('Your line','滑行路線'),'plain','mountain')}
        ${button('home',tr('Main menu','主選單'),'plain','back')}</footer>
      ${a.unlocks.length?button('gear:'+medal(sc.total),tr('Unlocked','已解鎖')+' &nbsp; '+
        a.unlocks.map(id=>typeof id==='number'?suitName(id,lang):term(id)).join(' · '),'unlock','gear'):''}
    </section>`;
  }
  if(view==='replay'){
    const rival=a.run.rider;
    const ticks=a.points.map((p,i)=>`<i class="${p.highlight?'key':''}" style="left:${p.t*100/a.replay.duration}%"></i>`).join('');
    return `<nav class="replay-top">${button('results',a.study?tr('Map','地圖'):tr('Results','成績'),'soft','back')}
      ${button('chapters',tr('Run log','滑行紀錄'),'soft','layers','aria-label="'+tr('Run log','滑行紀錄')+'"')}
      ${tool('photo',tr('Photo mode','拍照模式'),'photo')}
      ${button('camera',term(a.replayCam),'soft','video')}</nav>
      ${a.study?`<aside class="preview-readout"><header>${tr('Preview','預覽')} &nbsp;/&nbsp; ${name(a.line)}</header><div id="play-input"></div>
        ${mode==='free'?button('takeover',tr('Ride from here','從此處滑行'),'soft join','play','data-default'):''}</aside>`:''}
      ${rival?`<div class="start-list"><i>${rival.number}</i><strong>${rival.name}</strong>
        <span>${tr('Run '+(rival.attempt+1),'第 '+(rival.attempt+1)+' 趟')}</span>
        <b>${a.lastResult.dnf?tr('DNF','未完賽'):number(a.lastResult.score.total)}</b></div>`:''}
      <div id="chapter-caption"></div>
      <div class="replay-bar">${tool('hold',tr('Pause / play','暫停／播放'),a.hold?'play':'pause')}
      <b id="timer"></b><div class="scrub">${ticks}<input type="range" id="seek" min="0" max="${a.replay.duration}" step=".01" aria-label="${tr('Replay time','重播時間')}"></div><b>${timeText(a.replay.duration)}</b>
      <button id="rate" data-do="rate">1×</button></div>`;
  }
  // Gate and active run share unobtrusive corner instruments.
  const guide=tool('guide',tr('Line guide','引導線'),'guide',pref.guide?'selected':'');
  return `<div class="hud-shade"></div>
    <div class="race-label">${badge}<div><b>${mode==='clinic'?name(a.drill.f):mode==='lesson'?term('lesson'):name(focus?.id==='slab'?focus:line)}</b>
    <small>${mode==='comp'?tr('Run '+(a.runs.length+1)+' of 2','第 '+(a.runs.length+1)+' 趟，共 2 趟'):mode==='lesson'?tr('Practice bowl','練習雪盆'):mode==='clinic'?tr('Air practice','空中練習')+' &nbsp; '+a.drill.rate+'×':a.run.rewound?a.run.demo?tr('Practice · No records','練習・不計紀錄'):tr('Rewind practice','倒帶練習'):term('free')}</small></div></div>
    <nav class="tools race-tools">${mode==='lesson'||mode==='clinic'?'':guide}${tool('camera',tr('Camera','鏡頭'),'video')}${tool('pause',tr('Pause','暫停'),'pause')}</nav>
    ${view==='gate'?atGate(a,lang):''}
    ${a.run.rewound?'<div id="countIn" hidden></div>':''}
    <div class="next" id="next"></div>
    <div class="combo" id="combo"></div>
    <div class="danger" id="danger"></div>
    <div class="speed"><strong id="kmh"></strong> km/h<small id="snow"></small></div>
    <div class="vertical" id="vertical"></div>
    <div class="running-score"><div id="credit"></div><div id="score"></div></div>
    ${a.touch&&view==='run'?`<div class="touch">
      <div class="pad move" data-control="stick"><i></i><b>${tr('Steer','轉向')}</b></div>
      <div class="pad rotate" data-control="air"><i></i><b>${tr('Air','空中')}</b></div>
      <button class="brake" data-control="brake">${tr('Brake','煞車')}</button>
      <button class="pop" data-control="jump">${tr('Pop','起跳')}</button>
      <div class="touch-grabs">${GRABS.map(g=>touchGrab(g,lang)).join('')}</div>
    </div>`:''}`;
}
