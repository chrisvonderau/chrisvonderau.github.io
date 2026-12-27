import {plotTrails} from './trails.js';
import {screen} from './screens.js';
import {label} from './keymap.js';
import {inFrame} from './runlog.js';
import {local,languageOf,number,timeText} from './localize.js';
import {css} from './style.js';
import {gearInputs,gearStyle} from './equipment.js';
import {notesStyle} from './score-sheet.js';
import {recordStyle} from './records.js';
import {photoGestures,signature} from './photo.js';
import {previewInputs} from './preview.js';
import {photoStyle,frameTime} from './photo-panel.js';
import {lines,lineX,features} from './course.js';
import {height,sample,FINISH} from './terrain.js';
import {scorecard,BASE_ELEVATION} from './judge.js';
import {guideHint,lipPrompt} from './runout.js';
import {slabPoint} from './slab.js';
import {leePocket} from './pocket.js';
import {scopeInputs} from './inspection.js';
import {drawingStyle,planTraces,trialState} from './drawing.js';
import {drillGoal,drillProgress} from './clinic.js';
import {predictLanding} from './autopilot.js';

const inks=['#00a578','#0777d1','#ff5725'];
export function createInterface(a,world,send) {
  const sheet=document.createElement('style');
  sheet.textContent=css+gearStyle+recordStyle+photoStyle+drawingStyle+notesStyle;document.head.append(sheet);
  const host=document.createElement('main');
  host.id='ui';document.body.append(host);
  let active=null,buttons=[],elements={},mapDirty=true,lastTime=0;
  let lang=local('en');
  const nodes=selector=>Array.from(host.querySelectorAll(selector));
  host.addEventListener('click',e=>{
    const cmd=e.target.closest('[data-do]')?.dataset.do;
    if(cmd)send(cmd);
    else if(a.view==='inspect'&&a.line.id===3&&elements.traces?.contains(e.target)&&!a.scope.hidden){
      // A second tap can arrive between the route changing and its next
      // paint. Match the centres on the projected photo in that gap.
      const match=items=>items.find(f=>{
        const p=world.project(f.x,height(f.x,f.d),f.d);
        return Math.hypot(e.clientX-p.x,e.clientY-p.y)<9;
      });
      const old=match(a.line.features);
      if(old)send('unpin:'+old.index);
      else send('pin',match(features)||world.pick(e.clientX,e.clientY));
    }
  });
  host.addEventListener('input',e=>{
    if(e.target.id==='seek')send('seek',Number(e.target.value));
  });
  function surveyPointer(e){
    if(e.pointerType==='touch'||e.buttons)return;
    const tip=host.querySelector('.map-tip');
    const reset=()=>tip.textContent=tip.dataset.hint;
    tip.dataset.hint??=tip.textContent;
    if(e.type==='pointerleave'||a.scope.hidden){reset();return;}
    const [cmd,id]=e.target.closest('[data-do]')?.dataset.do.split(':')||[];
    const mark=cmd==='pin'?features.find(f=>f.id===id):cmd==='unpin'?a.line.features[+id]:id==='slab'?leePocket:null;
    const p=mark||world.pick(e.clientX,e.clientY);
    if(!p){reset();return;}
    const q=sample(p.x,p.d);
    const angle=Math.round(Math.atan(Math.hypot(q.dx,q.dd))*180/Math.PI);
    const drop=Math.round(-q.y);
    tip.textContent=(mark?lang.name(mark)+'   /   ':'')+lang.term(q.surface)+'  ·  '+angle+'°  ·  '+
      lang.tr(drop+' m below start','起點下方 '+drop+' 公尺');
  }
  function paint(keep=''){
    const scroller=host.querySelector('.scroll,.line-detail');
    const top=scroller?.scrollTop||0;
    const view=a.overlay||a.view;
    lang=languageOf(a);
    document.documentElement.lang=lang.zh?'zh-Hant':'en';
    host.dataset.view=view;
    host.dataset.mode=a.mode;
    host.dataset.touch=String(a.touch);
    host.style.setProperty('--route',a.line.colour);
    host.hidden=a.hide;
    host.innerHTML=screen(a);
    elements=Object.fromEntries(nodes('[id]').map(n=>[n.id,n]));
    if(elements.traces)scopeInputs(elements.traces,a,()=>{mapDirty=true;});
    if(elements.traces&&view==='inspect'&&a.line.id===3){
      elements.traces.addEventListener('pointermove',surveyPointer);
      elements.traces.addEventListener('pointerleave',surveyPointer);
    }
    if(elements.orbit)gearInputs(elements.orbit,a);
    if(elements.orbitFrame)photoGestures(elements.orbitFrame,a.photo,()=>send('lens:clean'));
    buttons=nodes('button[data-do]:not([disabled])');
    const first=buttons.find(n=>n.hasAttribute('data-default'));
    if(first){
      const i=buttons.indexOf(first);
      buttons=buttons.slice(i).concat(buttons.slice(0,i));
    }
    active=(view==='inspect'&&a.line.id!==3?first:buttons.find(b=>b.dataset.do===keep))||first||buttons[0];
    if(keep) {
      const scroll=host.querySelector('.scroll,.line-detail');
      if(scroll)scroll.scrollTop=top;
    }
    if((keep||view==='progress')&&a.device==='pad')focus(active);
    if(view==='inspect'&&keep.startsWith('focus:')){
      host.querySelector('.feature.active,.advisory.current')?.scrollIntoView({block:'nearest'});
    }
    lastTime=-1;
    layout();
  }
  function layout(){
    mapDirty=true;
    if(elements.orbitFrame)printFrame();
    const panel=elements.linecard;
    if(!panel||a.hide){
      if(a.view!=='inspect')a.mapInset=null;
      return;
    }
    const r=panel.getBoundingClientRect();
    a.mapInset=r.width>=innerWidth*.89?{bottom:r.height,top:65}:{left:r.width,top:18,bottom:35};
  }
  function printFrame(){
    const t=(a.view==='replay'?a.replay.playback:a.run).s.t;
    html('frameTime',frameTime(t));
    const tag=elements.byline;
    if(!tag)return;
    tag.width=world.renderer.domElement.width;
    tag.height=world.renderer.domElement.height;
    signature(tag,t,a.run.rider?.number??17);
  }
  function saved(ok){
    const hint=elements.photoHint;
    if(!hint)return;
    clearTimeout(hint.timer);
    hint.classList.add('notice');
    hint.innerText=ok?lang.tr('Photo ready','相片已就緒'):lang.tr('Could not save photo','無法儲存相片');
    hint.timer=setTimeout(()=>{
      hint.classList.remove('notice');
      hint.innerText=hint.dataset.hint;
    },1380);
  }
  function focus(b){
    active?.classList.remove('navfocus');
    active=b;
    if(b){
      b.classList.add('navfocus');
      b.focus({preventScroll:true});
      b.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  }
  function nav(key){
    const view=a.overlay||a.view;
    if(view==='run')return false;
    if(view==='photo'&&a.photo.clean){send('lens:clean');return true;}
    if(view==='inspect'||view==='trails'){
      if(key==='Equal'||key==='NumpadAdd'){send('scale:1.5');return true;}
      if(key==='Minus'||key==='NumpadSubtract'){send('scale:0.66667');return true;}
      if(key==='Digit0'){send('unfocus');return true;}
      if(key==='KeyL'){send('traces');return true;}
    }
    const focused=buttons.includes(document.activeElement)?document.activeElement:active;
    const visible=buttons.filter(b=>!b.hidden);
    const n=visible.length;
    if(key==='ArrowRight'||key==='ArrowLeft'){
      const direction=key==='ArrowRight'?1:-1;
      if(view==='inspect')send('line:'+((a.line.id+direction+4)%4));
      else if(view==='progress')send('page:'+((a.bookPage+direction+4)%4));
      else if(view==='notes'&&a.mode==='comp')send('versus:'+direction);
      else if(view==='gear'){
        if(focused?.dataset.do.startsWith('deck:'))send('deck:'+(a.deck?0:1));
        else send('showKit:'+((a.pick+direction+4)%4));
      }
      else if(view==='trails'&&!a.run.rider&&a.archive.length===2)send('trails:'+(1-a.review));
      else if(view==='results'&&focused?.classList.contains('entry')&&a.runs.length===2){
        const row=focused.closest('tr');
        focus(Array.from(row.querySelectorAll('button')).find(b=>b!==focused));
      }
      else if(view==='results'&&a.runs.length===2)send('review:'+(1-a.review));
      else if(view==='settings'&&focused?.dataset.do.startsWith('set:'))send(focused.dataset.do,direction);
      else if(view==='replay')send('seek',a.replay.playback.s.t+direction*5);
      else if(view==='rewind')send('seek',a.rewind.playback.s.t+direction*.5);
      else focus(visible[(visible.indexOf(focused)+direction+n)%n]);
      return true;
    }
    if(key==='ArrowUp'||key==='ArrowDown'){
      const delta=key==='ArrowDown'?1:-1;
      if(focused?.classList.contains('entry')){
        const row=focused.closest('tr');
        const next=delta>0?row.nextElementSibling:row.previousElementSibling;
        if(next){
          focus(next.querySelectorAll('button')[focused.closest('td').cellIndex-2]);return true;
        }
      }
      focus(visible[(visible.indexOf(focused)+delta+n)%n]);return true;
    }
    if(key==='Enter'||key==='Space'){
      if(view==='replay'&&key==='Space')send('hold');
      else if(focused)send(focused.dataset.do);
      return true;
    }
    return false;
  }
  function traces(){
    if(!elements.traces||a.hide)return;
    const {hidden,zoom,x,y}=a.scope;
    if(elements.mapZoom)elements.mapZoom.textContent=zoom.toFixed(1)+'×';
    if(elements.layers)elements.layers.classList.toggle('selected',!hidden);
    if(elements.toFace)elements.toFace.hidden=!a.focus&&zoom===1&&!x&&!y&&!hidden;
    if(hidden){elements.traces.replaceChildren();mapDirty=false;return;}
    const {name}=lang;
    const xy=(x,d)=>world.project(x,height(x,d),d);
    const path=(line)=>{
      let v='';
      for(let d=0;d<=FINISH;d+=2){
        const p=xy(lineX(line,d),d);
        v+=(d?'L':'M')+p.x+' '+p.y;
      }
      return v;
    };
    const radius=Math.max(10,Math.min(16,innerHeight/58,innerWidth/31));
    if(a.view==='trails'){
      elements.traces.innerHTML=plotTrails(a,lang,world.project,radius);
      mapDirty=false;return;
    }
    const route=l=>{
      const active=l===a.line,ink=inks[l.id],data=path(l);
      let markup=`<g fill="none" stroke-linejoin="round" stroke-linecap="round" opacity="${active?1:.61}">
        <path d="${data}" stroke="#071932" stroke-width="${active?6.4:4}" opacity=".84"/>
        <path d="${data}" stroke="${active?l.colour:'#faffff'}" stroke-width="${active?3.4:2}" ${active?'':'stroke-dasharray="3 7"'} />
        <path d="${data}" class="interactive" data-do="line:${l.id}" stroke-width="16" stroke="transparent" style="pointer-events:stroke"/>
        </g>`;
      if(active)for(const f of l.features) {
        const {x,y}=xy(f.x,f.d);
        const r=a.focus===f?radius*1.22:radius;
        markup+=`<g class="interactive" data-do="focus:${f.index}" transform="translate(${x},${y})">
          <title>${name(f)}</title><circle r="${r+6}" fill="transparent"/>
          <circle r="${r}" fill="#071c38" stroke="white" stroke-width="1.5"/>
          <text text-anchor="middle" fill="${l.colour}" y="${r*.42}" font-weight="850" font-size="${r*1.16}px">${f.index+1}</text></g>`;
      }
      return markup;
    };
    const centre=xy(leePocket.x,leePocket.d);
    const points=[];
    for(let side=0;side<4;side++)for(let i=0;i<32;i++){
      const t=i/32;
      const u=[2*t-1,1,1-2*t,-1][side],v=[0,t,1,1-t][side];
      const pt=slabPoint(u,v),p=xy(pt.x,pt.d);
      points.push(p.x+','+p.y);
    }
    const r=radius;
    const tag=a.focus===leePocket?'':`<g transform="translate(${centre.x},${centre.y})">
      <path d="M0 ${-r} L${r} ${r*.77} H${-r} Z" stroke="#06172f" stroke-linejoin="round" stroke-width="2.4" fill="#ffb435"/>
      <text font-weight="900" text-anchor="middle" font-size="${r*1.14}" y="${r*.54}" fill="#06172f">!</text></g>`;
    const hazard=`<g class="interactive" data-do="focus:slab"><title>${name(leePocket)} · ${lang.term('slab')}</title>
      <polygon points="${points.join(' ')}" fill="#ff921d" fill-opacity=".36" stroke="#973e0b" stroke-width="2" stroke-dasharray="4 3"/>${tag}</g>`;
    elements.traces.innerHTML=a.line.id===3?planTraces(a,xy,radius,lang,path,hazard):
      lines.filter(l=>l!==a.line).map(route).join('')+hazard+route(a.line);
    mapDirty=false;
  }
  function html(id,content){
    const el=elements[id];
    if(!el||el._last===content)return;
    el._last=content;el.innerHTML=content;
  }
  function clinicCue(s){
    const {tr,term}=lang,{target,outcome}=a.drill;
    const pad=a.device==='pad',invert=a.settings.invert;
    const active=target.flip||target.spin;
    const up=(target.flip<0)!==invert;
    const turn=target.flip?(up?'↑':'↓'):'→';
    const controls=[];
    if(active)controls.push(pad?tr('Right stick ','右搖桿 ')+turn:a.touch?tr('Air ','空中 ')+turn:
      label(a,lang,target.flip?up?'front':'backflip':'spinRight'));
    if(target.grab)controls.push(a.touch&&!pad?term(target.grab):label(a,lang,target.grab));
    const progress=drillProgress(a.drill,s);
    const done=progress>=.98;
    const setup=target.spin===1080?tr('Hold now','現在按住'):tr('At takeoff','起跳時');
    const cue=outcome?outcome.success?tr('Landed','成功落地'):tr('Try again','再試一次'):
      s.grounded?setup+' &nbsp; '+controls.join(' + '):
      done?'<em>'+tr('Release','放開')+'</em>':tr('Hold','按住')+' &nbsp; '+controls.join(' + ');
    html('next','<strong>'+drillGoal(target,lang)+'</strong><div class="coach">'+cue+
      '<i style="--fill:'+Math.round((outcome?+outcome.success:progress)*100)+'%"></i></div>');
  }
  function draw(mode){
    if(!a.hide&&a.overlay==='rewind'){
      const s=a.rewind.playback.s;
      if(!elements.seek.matches(':active'))elements.seek.value=s.t;
      const state=s.grounded?lang.term(s.surface):number(s.height)+lang.tr(' m air',' 公尺騰空');
      html('frameTime',frameTime(s.t));
      html('position',Math.round(s.speed*3.6)+' km/h &nbsp; · &nbsp; '+state);
      return;
    }
    if(a.hide||a.overlay)return;
    if(elements.traces&&mapDirty)traces();
    if(a.view==='replay'){
      const r=a.replay;
      const t=r.playback.s.t;
      if(a.study)html('play-input',previewInputs(r,lang));
      const point=r.points.findLast(p=>t>=p.t-.48&&t<=p.end+1.11);
      html('chapter-caption',inFrame(point,t,lang));
      html('timer',timeText(r.playback.s.t));
      html('rate',Math.round(a.replaySpeed*100)/100+'×');
      if(!elements.seek.matches(':active'))elements.seek.value=r.playback.s.t;
      return;
    }
    if(a.view!=='run')return;
    if(host.dataset.camera!==mode)host.dataset.camera=mode;
    const {tr,term,name,trick}=lang;
    const {s,judge:j}=a.run;
    if(elements.countIn){
      elements.countIn.hidden=!a.countIn;
      if(a.countIn){
        const hint=s._jump?tr('Hold to keep crouching','按住保持低姿勢'):tr('Get ready','準備');
        html('countIn',hint+' &nbsp; '+number(a.countIn));
      }
    }
    if(Math.abs(s.t-lastTime)<.045)return;
    lastTime=s.t;
    html('kmh',Math.round(s.speed*3.6));
    const stance=s.switch?tr(' · Switch','・倒滑'):'';
    html('snow',s.grounded?term(s.surface)+stance:number(s.height)+tr(' m air',' 公尺騰空'));
    const remaining=Math.max(0,s.y-BASE_ELEVATION);
    html('vertical',j.finished?'':Math.round(remaining)+tr(' m to base',' 公尺至山腳'));
    html('score','<small>'+tr('Score','分數')+'</small><b>'+number(scorecard(j).total)+'</b>');
    const credit=j.credit;
    if(!s.crashed&&credit&&s.t-credit.t<(credit.type==='link'?1.14:1.92)){
      const label=credit.type==='link'?tr('Linked turn','連續轉彎'):
        credit.type==='sluff'?tr('Sluff','流雪'):credit.type==='ride'?term('line'):
        credit.id?name(features.find(f=>f.id===credit.id)):term('air');
      const up=credit.delta>=0;
      const fresh=credit.id&&a.run.discoveries?.includes(credit.id);
      html('credit','<small>'+(fresh?tr('New · ','首次・'):'')+label+'</small><em class="'+(up?'plus':'minus')+'">'+
        (credit.delta?(up?'+':'−')+number(Math.abs(credit.delta)):'✓')+'</em>');
    }else html('credit','');
    if(a.mode==='lesson'){
      const stage=a.lesson.stage;
      const hints=a.touch&&a.device!=='pad'?['←','→',tr('Brake','煞車'),tr('Pop','起跳'),tr('Pop','起跳')]:
        ['left','right','brake','jump','jump'].map((k,i)=>a.device==='pad'&&i<2?['←','→'][i]:label(a,lang,k));
      const pushOff=stage===3&&(s.speed<2.1||s.brake>.25);
      const hint=pushOff?'':hints[stage];
      const text=pushOff?tr('Release the brake to glide','放開煞車，向前滑行'):term('lesson-'+stage);
      const progress=!pushOff&&stage<4?'<i style="--progress:'+Math.round(a.lesson.progress*100)+'%"></i>':'';
      html('next','<small>'+Math.min(stage+1,6)+' / 6</small>');
      html('combo','<span>'+(hint?'<kbd>'+hint+'</kbd> &nbsp; ':'')+text+progress+'</span>');
      return;
    }
    if(j.finished){
      const text=j.finishZone==='open'?tr('Open finish','山腳完賽'):
        j.finishZone==='side'?tr('Side finish','側邊完賽'):tr('Finish','完賽');
      html('next','<span class="clock-stop">'+text+' <b>'+timeText(j.time)+'</b></span>');
      html('combo','');
      html('danger','');
      return;
    }
    const guided=a.settings.guide&&a.line.features.length&&!(a.focus===leePocket&&s.d<730);
    const {open,end,next,arrow:direction}=guideHint(s,guided?a.line:null);
    const distance=next?Math.hypot(next.d-s.d,next.x-s.x,height(next.x,next.d)-s.y):0;
    const arrow=direction<0?' ↖':direction>0?' ↗':'';
    const runout=open?tr('Reach base elevation','滑至山腳高度'):Math.ceil(Math.hypot(Math.max(0,FINISH-s.d),Math.max(0,Math.abs(s.x)-10)))+' m';
    html('next',next?`<strong>${name(next)}${arrow}</strong><small>${term(next.kind)}${next.drop?' '+next.drop+' m':''} &nbsp; / &nbsp; ${Math.ceil(distance)} m</small>`:
      end?`<strong>${open?tr('Open finish','山腳終點'):tr('Finish','終點')+arrow}</strong><small>${runout}</small>`:'');
    const bank=s.slab;
    let alarm='';
    if(s.sluffDanger>.47&&!s.crashed){
      const dir=s.sluffCut<0?tr('← Cut left','← 左切'):s.sluffCut>0?tr('Cut right →','右切 →'):tr('Cut across','向側邊切出');
      alarm=tr('Sluff! ','流雪！')+(s.brake>.22?tr('Release brake · ','放開煞車・'):'')+'<b>'+dir+'</b>';
    }
    if(bank.released&&bank.age<3.5)alarm=tr('Slab moving! Release brake','雪板崩落！快放開煞車');
    if(bank.warning>.32){
      alarm=tr('Wind slab · Easy on the edges','風積雪板・減輕板壓')+
        '<i style="--progress:'+Math.round(bank.load*100)+'%"></i>';
    }
    if(a.mode==='clinic')clinicCue(s);
    html('danger',alarm);
    const last=j.moments.at(-1);
    let text='';
    const assist=a.mode!=='clinic'&&a.settings.airHints;
    const lip=guided&&assist&&!alarm&&lipPrompt(s,next);
    const meter=f=>'<i class="meter" style="--fill:'+Math.round(f*100)+'%"></i>';
    if(s.crashed){
      text='';
    }else if(!s.grounded&&s.airTime>.13){
      const move=trick(s.trick)||tr('Air','騰空');
      const time=assist?predictLanding(s)?.time:0;
      if(assist&&time+s.airTime>.61){
        const cue=time<.52&&s._hold?tr('Release grab','放開抓板'):
          number(time)+tr(' s to land',' 秒落地');
        text=move+'<small>'+cue+'</small>'+meter(time/(time+s.airTime));
      }else text=move+'<small>'+number(s.airTime)+' s</small>';
    }else if(lip==='hold'){
      const touch=a.touch&&a.device!=='pad';
      const key=touch?tr('Pop','起跳'):label(a,lang,'jump');
      text='<span class="pop-key">'+tr('Hold ','按住 ')+'<kbd>'+key+'</kbd>'+(touch?'':tr(' to pop',' 起跳'))+'</span>';
    }else if(lip==='release'){
      text='<span class="pop-now">'+tr('Release!','放開！')+'</span>';
    }else if(assist&&s._jump>.045){
      const strength=Math.min(1,s._jump/.48);
      text='<small>'+tr('Pop','起跳')+' &nbsp; '+Math.round(strength*100)+'%</small>'+meter(strength);
    }else if(last&&s.t-last.t<1.78){
      if(last.type==='land'){
        const cue=assist&&last.grade==='back-seat'&&s.wobble>.1?tr(' · Lean forward','・向前傾'):'';
        text=(trick(last.trick)||number(last.maxHeight)+' m')+'<small>'+term(last.grade)+cue+'</small>';
      }
      else text=name(features.find(f=>f.id===last.id));
    }
    html('combo',text);
  }
  function survey(){
    if(!elements.trial)return;
    const {verdict,warning}=trialState(a,lang);
    elements.trial.innerHTML=verdict;
    elements.trial.classList.toggle('warning',warning);
    nodes('.pin').forEach((n,i)=>n.classList.toggle('skipped',!a.survey.hits[i]));
    mapDirty=true;
  }
  return {paint,nav,draw,layout,printFrame,saved,survey};
}
