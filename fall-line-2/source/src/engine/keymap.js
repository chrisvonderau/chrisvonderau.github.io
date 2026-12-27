import {GRABS} from './physics.js';
import {bindingLabel,DEFAULT_BINDINGS,aliases,codeLabel} from './bindings.js';

export function label(a,lang,action,device=a.device==='pad'?'pad':'keyboard'){
  const text=bindingLabel(a.settings.bindings,device,action);
  return text==='Space'?lang.tr('Space','空白鍵'):text;
}

function titleOf(key,{term,tr},invert){
  if(GRABS.includes(key))return term(key);
  const names={
    left:tr('Steer left','向左轉'),right:tr('Steer right','向右轉'),tuck:tr('Tuck','前傾'),
    back:tr('Lean back','後傾'),brake:tr('Brake or slash','煞車或橫剎'),jump:tr('Crouch and pop','蹲下起跳'),
    spinLeft:tr('Spin left','向左旋轉'),spinRight:tr('Spin right','向右旋轉'),
    front:tr('Front flip','前空翻'),backflip:tr('Backflip','後空翻'),
    camera:tr('Camera','鏡頭'),guide:tr('Line guide','引導線'),pause:tr('Pause','暫停'),
    retry:tr('Retry feature','重試地形'),restart:tr('Free ride from top','從山頂自由滑行'),
    sound:tr('Sound','聲音'),help:tr('Controls','操作說明'),rewind:tr('Rewind free ride','自由滑行倒帶')
  };
  if(invert&&['front','backflip'].includes(key))key=key==='front'?'backflip':'front';
  return names[key];
}
export function bindingMenu(a,lang,button){
  const {tr}=lang,device=a.remap,waiting=a.listening,defaults=DEFAULT_BINDINGS[device];
  const pad=device==='pad';
  const mode=(d,caption)=>button('device:'+d,caption,d===device?'selected':'');
  const title=key=>titleOf(key,lang,a.settings.invert);
  const entries=Object.keys(defaults);
  const pairs=entries.map((key,i)=>{
    const active=key===waiting,custom=a.settings.bindings[device][key]!==defaults[key];
    const alternatives=pad?'':aliases(a.settings.bindings,key).map(codeLabel).join('  ');
    return button('bind:'+key,`<b>${title(key)}</b><em>${alternatives?'<small>'+alternatives+'</small>':''}
      <kbd>${active?'…':label(a,lang,key,device)}</kbd></em>`,
      'row'+(custom?' changed':'')+(active?' listening':''),'',i===0?'data-default':'');
  });
  let notice=tr('Choose an action. Assigning a key already in use swaps the two actions.',
    '選擇動作，若指定已使用的按鍵，兩者會互換。');
  if(pad)notice=tr('Choose an action, then press a button. The sticks and menu controls stay fixed.',
    '選擇動作後按下手把按鍵。搖桿及選單操作固定不變。');
  if(waiting)notice='<strong>'+title(waiting)+'</strong> &nbsp; '+(pad?
    tr('Press a gamepad button','請按下手把按鍵'):tr('Press a key · Esc cancels','請按下按鍵・Esc 取消'));
  return `<div class="line-tabs">${mode('keyboard',tr('Keyboard','鍵盤'))}${mode('pad',tr('Gamepad','手把'))}</div>
    <p role="status">${notice}</p>
    <div class="scroll assignments">${pairs.join('')}</div>
    <footer>${button(waiting?'cancelBind':'resetKeys',waiting?tr('Cancel','取消'):tr('Restore defaults','恢復預設'),'plain',waiting?'close':'refresh')}
    ${button('back',tr('Done','完成'),'plain','check')}</footer>`;
}

export function help(a,lang,button){
  const {tr,term}=lang;
  const key=name=>label(a,lang,name,'keyboard');
  const pad=name=>label(a,lang,name,'pad');
  const both=(l,r)=>key(l)+' / '+key(r);
  const normal=!a.settings.invert;
  const flip=normal?'↑ ↓':'↓ ↑';
  const hints=[
    [tr('Steer','轉向'),both('left','right'),tr('Left stick','左搖桿'),tr('Drag left pad','拖曳左側控制盤')],
    [tr('Brake or slash','煞車或橫剎'),key('brake'),pad('brake'),tr('Brake','煞車')],
    [tr('Tuck / lean back','前傾／後傾'),both('tuck','back'),tr('Left stick ↕','左搖桿 ↕')+' · '+pad('tuck'),tr('Drag up / down','上下拖曳')],
    [tr('Hold, release to pop','按住後放開起跳'),key('jump'),pad('jump'),tr('Pop','起跳')],
    [tr('Spin in air','空中轉體'),both('spinLeft','spinRight'),tr('Right stick ↔','右搖桿 ↔'),tr('Air pad ↔','空中鍵 ↔')],
    [tr('Front / backflip','前／後空翻'),normal?both('front','backflip'):both('backflip','front'),
      tr('Right stick ','右搖桿 ')+flip,tr('Air pad ','空中鍵 ')+flip],
    [tr('Camera / guide','鏡頭／引導線'),both('camera','guide'),pad('camera')+' / '+pad('guide'),tr('Tap icons','點按圖示')],
    [tr('Rewind free ride','自由滑行倒帶'),key('rewind'),tr('Pause menu','暫停選單'),tr('Pause menu','暫停選單')],
    [tr('Pause','暫停'),key('pause')+' / Esc',pad('pause'),tr('Pause','暫停')]
  ];
  return `<div class="scroll">
    <div class="table-wrap"><table class="bindings"><thead><tr><th></th><th>${tr('Keys','鍵盤')}</th><th>${tr('Gamepad','手把')}</th><th>${tr('Touch','觸控')}</th></tr></thead>
    <tbody>${hints.map(row=>'<tr><th>'+row[0]+'</th>'+row.slice(1).map(text=>'<td>'+text+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
    <p class="move-list">${GRABS.map(g=>`<span><kbd>${key(g)}</kbd><kbd>${pad(g)}</kbd> ${term(g)}</span>`).join(' ')}</p>
    <p>${tr('At the gate, drag or use the right stick to look around. During a run, drag to steer or right drag to look. In free ride, press '+key('retry')+' to retry a feature.',
      '起點可拖曳或用右搖桿環視。滑行時用滑鼠拖曳轉向，按住右鍵環視。自由滑行時按 '+key('retry')+' 重試上一個地形。')}</p>
    <p>${tr('Charge for half a second. Release just before the crest. In the air, hold for about 0.4 s per half turn or 1 s per flip. Release grabs at least 0.2 s before landing.',
      '按住半秒蓄力，在通過坡頂前放開。每轉半圈約需 0.4 秒，每次空翻約 1 秒。落地前至少 0.2 秒放開抓板。')}</p>
    ${lang.board?'<p>'+tr('Your left foot leads. Turn right on your toes and left on your heels. Load the tail for a higher ollie.',
      '左腳在前。用腳尖刃右轉、腳跟刃左轉。壓板尾蓄力可以跳得更高。')+'</p>':''}
    <p>${tr('Link turns to slow down. If loose snow catches up, cut across the slope. Learn the timing in '+term('lesson')+' and Air practice.',
      '連續轉彎可以減速。流雪追上來時向側邊切出。可在'+term('lesson')+'與空中練習熟悉操作時機。')}</p>
    <p>${tr('Use Preview on the map to watch a line or a single approach. In Free ride, choose Ride from here to take control. This is practice only.',
      '在地圖點選預覽，可觀看整條路線或指定地形的進場動作。自由滑行時可選「從此處滑行」接手練習，不計紀錄。')}</p>
    <p>${tr('In competition, your better run counts. Pick any line, keep moving and vary your tricks. Start with grabs on flights longer than 0.9 s. Select a mark at the finish to see the judges’ notes.',
      '比賽採兩趟中的最高分。自由選線，保持流暢並變換動作。初學抓板時建議挑選騰空時間超過 0.9 秒的跳躍。完賽後點選各項得分查看評審講評。')}</p>
  </div>${button('bindings',tr('Remap controls','自訂按鍵'),'plain help','keyboard','data-default')}`;
}
