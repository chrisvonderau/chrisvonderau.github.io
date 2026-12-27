import {features,lines} from './course.js';
import {categories} from './judge.js';
import {number,timeText} from './localize.js';

function advice(r,{tr,term}) {
  if(r.dnf&&!r.reason)return tr('The test rider ran out of time. Try a shorter traverse between pins.',
    '試滑員未能在時限內抵達。請縮短兩個標記間的橫切距離。');
  if(r.dnf)return r.reason==='withdraw'?term('why-withdraw'):term('hint-'+r.reason);
  if(r.backseat)return tr('Land centred. The panel marked '+r.backseat+' back-seat landing'+(r.backseat>1?'s.':'.'),
    '落地時把重心移回腳下。評審記錄到 '+r.backseat+' 次重心後傾。');
  if(r.sluffs)return tr('Loose snow reached you. Cut across after your next slash.',
    '後方流雪追上來了。下次橫剎後向側邊切出。');
  if(r.stalls>.9)return tr('You spent '+number(r.stalls)+' s nearly stopped. Plan the exit before each lip.',
    '你幾乎停滯了 '+number(r.stalls)+' 秒。接近風唇前先看好出口。');
  if(r.slips>2)return tr('Try rounder turns. You spent '+number(r.slips)+' s sliding sideways.',
    '你側滑了 '+number(r.slips)+' 秒。嘗試更圓順的轉彎。');
  if(r.heavy>=2)return tr('Absorb the lip to soften the landing. You had '+r.heavy+' heavy impacts.',
    '你有 '+r.heavy+' 次重落地。壓低身體滑過風唇，減小衝擊。');
  if(r.score.air<10)return tr('Pop off a wind lip and hold a grab. Release before touchdown.',
    '在風唇起跳並抓板。觸雪前記得放開。');
  if(r.linked<4)return tr('Link more turns. Hold an edge, then roll onto the other side.',
    '試著多連接幾個轉彎。保持立刃，再換至另一側。');
  return tr(r.linked+' linked turns and '+r.stomps+' clean landings. Try another combination on your biggest drop.',
    r.linked+' 次連續轉彎，'+r.stomps+' 次穩定落地。下次在大斷崖挑戰新的組合動作。');
}
export function pointTitle(point,{name,term,tr}){
  if(point.crash)return term('why-'+point.crash);
  if(point.id)return name(features.find(f=>f.id===point.id));
  return tr('Open face','自由路線');
}
export function inFrame(p,t,lang){
  if(!p)return '';
  const {air}=p;
  const move=air?(lang.trick(air.trick)||lang.tr('Straight air','直跳')):'';
  const title=pointTitle(p,lang);
  if(!air)return '<b>'+title+'</b>';
  return '<small>'+title+'</small><b>'+move+'</b><small>'+
    (t>=air.t?lang.term(air.grade)+' · ':'')+number(air.maxHeight)+' m</small>';
}

export function runLog(a,lang,button){
  const {term,name,tr,trick}=lang;
  const r=a.lastResult;
  const rider=a.run.rider;
  const route=a.study?name(a.line):r.route<0?tr('Open face','自由路線'):name(lines[r.route]);
  const stats=[
    [tr('Time','時間'),timeText(r.time)],
    [tr('Top speed','最高時速'),Math.round(r.peak*3.6)+' km/h'],
    [tr('Linked turns','連續轉彎'),r.linked],
    [tr('Clean landings','穩定落地'),r.stomps+' / '+r.airs]
  ];
  const list=a.points.map((p,i)=>{
    const f=p.id&&features.find(f=>f.id===p.id);
    const title=pointTitle(p,lang),m=p.air;
    const subtitle=m?(trick(m.trick)||tr('Straight air','直跳'))+' · '+term(m.grade):
      f?term(f.kind):tr('Fall','摔倒');
    const total=m?number(m.maxHeight)+' m':'';
    const body=`<time>${timeText(p.t)}</time><b>${title}<small>${subtitle}</small></b>
      <em>${total}</em>`;
    return button('jumpTo:'+i,body,'moment'+(p.highlight?' highlight':''),'play',
      p.highlight||!r.airs&&!i?'data-default':'');
  });
  const detail=a.study?`<p>${r.dnf?advice(r,lang):tr('Pick a moment to see the turn and speed on approach.','選擇片段，觀察進入地形前的轉向和速度。')}</p>`:!rider?`<p>${advice(r,lang)}</p>`:
    `<div class="rival-log">${r.dnf?term('why-'+r.reason):Object.keys(categories).map(k=>
      `<span>${term(k)} <b>${number(r.score[k])}</b></span>`).join('')}</div>
      ${button('trails',tr('Compare lines','比較滑行路線'),'soft','mountain')}`;
  return `<div class="scroll">
    <div class="run-heading">${rider?rider.name+' &nbsp; / &nbsp; ':''}${route} &nbsp; / &nbsp; ${term(a.study?a.settings.weather:a.archive[rider?.attempt??a.review].weather)}</div>
    <div class="metrics">${stats.map(([label,value])=>'<div><small>'+label+'</small><b>'+value+'</b></div>').join('')}</div>
    ${detail}
    ${list.length?'<h2>'+tr('Replay a moment','選擇重播片段')+'</h2>'+list.join(''):''}
  </div>`;
}
