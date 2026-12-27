import {createWorld} from './world.js';
import {readout} from './readout.js';
import {createAudio} from './audio.js';
import {createControls} from './controls.js';
import {DEFAULT_BINDINGS,rebind} from './bindings.js';
import {createInterface} from './ui.js';
import {metrics} from './metrics.js';
import {clamp} from './terrain.js';
import {STEP} from './physics.js';
import {pose} from './poses.js';
import {canRewind,rewind,takeControl} from './rewind.js';
import {comparisons} from './score-sheet.js';
import {leePocket} from './pocket.js';
import {createScope,centreScope,zoomScope} from './inspection.js';
import {autopilot} from './autopilot.js';
import {guideFinish} from './runout.js';
import {sheetFor,updateProgress} from './progress.js';
import {setLens,compose,savePhoto} from './photo.js';
import {addPin,drawnLine,startSurvey} from './plan.js';
import {lines,features} from './course.js';
import {openProfile,SAVE_KEY,personalBest,conditions,medal} from './profile.js';
import {saveTape,loadTape,tapeInfo,TAPE_KEY} from './tape.js';
import {chapters} from './director.js';
import {previewRun,rememberSpot} from './preview.js';
import {begin,ride,createField,result,stopInput,replay,replayShot,replayStep,replayRate,setupFor} from './competition.js';
import {lessonPlan,coach} from './lesson.js';
import {drillInput,drillCheck,startDrill} from './clinic.js';

function cycle(options,value,delta=1){
  const i=options.indexOf(value);
  return options[(i+delta+options.length)%options.length];
}
const choices={
  language:['en','zh'],camera:['helmet','pole','chase'],quality:['high','low'],
  trickCam:[true,false,'rotate'],
  distortion:[0,.2,.4,.6,.8,1],motion:[0,.25,.5,.75,1],
  volume:[0,.1,.2,.3,.4,.5,.6,.65,.7,.8,.9,1],steering:[.5,.75,1,1.25,1.5]
};

export async function startGame(){
  const params=new URLSearchParams(location.search);
  let storage;
  try{storage=window.localStorage;}catch{}
  const {profile,sync,save}=openProfile(storage),settings=profile.settings;
  const savedTape=tapeInfo(storage);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced)settings.motion=0;
  if(params.has('lang'))settings.language=params.get('lang').startsWith('zh')?'zh':'en';
  if(params.get('quality')==='low')settings.quality='low';
  if(params.has('distortion'))settings.distortion=clamp(+params.get('distortion'));
  if(params.has('tint'))settings.goggles=true;
  if(params.has('kit'))settings.kit=clamp(+params.get('kit')|0,0,3);
  if(params.has('board'))settings.board=params.get('board')==='1';
  if(['day','dawn','storm'].includes(params.get('weather')))settings.weather=params.get('weather');
  if(params.has('guide'))settings.guide=params.get('guide')!=='0';
  if(params.has('trickCam')){
    const cam=params.get('trickCam');
    settings.trickCam=cam==='rotate'?cam:cam==='pole';
  }
  let sketch=drawnLine(profile.pins),scout;
  const lineFor=index=>Number(index)===3?sketch:lines[Number(index)]||lines[0];
  const a={
    profile,settings,line:lineFor(params.get('line')),mode:params.get('mode')==='free'?'free':'comp',
    view:'title',overlay:null,focus:null,run:begin(undefined,true,settings.board),runs:[],board:[],hold:false,replayCam:'auto',
    hide:params.get('hud')==='0',touch:matchMedia('(pointer: coarse)').matches||params.get('touch')==='1',
    mapInset:null,frozen:params.get('freeze')==='1',auto:params.get('autopilot')==='1',
    cam:params.get('cam')||'',device:'keyboard',record:false,unlocks:[],replaySpeed:1,
    archive:[],review:0,scope:createScope(),remap:'keyboard',listening:null,layer:+params.get('layer')||0,
    tape:savedTape?.score===profile.best?savedTape:null,points:[],past:[],survey:null
  };
  const bot={seed:+params.get('seed')||1,speed:+params.get('pace')||19,noise:+params.get('noise')||0};
  const audio=createAudio();
  const world=await createWorld(),probe=metrics(world.renderer);
  const ui=createInterface(a,world,dispatch);
  const controls=createControls(world.renderer.domElement,{
    bindings:()=>settings.bindings,capture:assign,
    view:()=>a.overlay||a.view,playing:()=>a.view==='run'&&!a.overlay,key,blur:()=>{
      if(a.view==='run'&&!a.overlay&&!a.auto&&!a.frozen)dispatch('pause');
    }
  });
  let field=createField(profile.runs%9,settings.board),acc=0,frame=0,elapsed=0,menuTime=0;
  let currentMode='helmet',demoLine=lines[0],postTime=0,probeActive=false,ready=false;
  let lastMs=performance.now();
  let lost=false;
  const canvas=world.renderer.domElement;
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    if(a.view==='run'&&!a.overlay)dispatch('pause');
    if(a.view==='replay'&&!a.hold&&!a.overlay)dispatch('hold');
    lost=true;
    controls.clear();
    audio.update({},STEP,{sound:false});
    readout('restore',settings.language);
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    world.resize(settings.quality);
    controls.clear();
    document.getElementById('readout')?.remove();
    lastMs=performance.now();lost=false;
  });
  const returnStack=[],events=[];
  const model=begin([-20,0,0,-1.76],false,settings.board).s;
  const appTime=[];
  const passive=()=>a.view==='title'||a.view==='inspect';
  function refreshRecords(){
    sync();
    const film=tapeInfo(storage);
    a.tape=film?.score===profile.best?film:null;
  }
  addEventListener('storage',e=>{
    if(e.storageArea!==storage||![SAVE_KEY,TAPE_KEY].includes(e.key))return;
    refreshRecords();
    if(a.view==='title'&&!a.overlay)ui.paint();
  });
  const playing=()=>a.overlay==='rewind'?a.rewind.playback:a.view==='replay'?a.replay.playback:a.run;
  const soundStart=()=>{if(settings.sound)audio.start();};
  addEventListener('pointerdown',soundStart,{passive:true});
  addEventListener('keydown',soundStart);
  addEventListener('resize',()=>{world.resize(settings.quality);ui.layout();});
  function setView(view){
    if(view!=='replay'&&a.replay?.anchor){
      world.tracks.forgetAnchor();
      a.replay.anchor=null;
    }
    a.listening=null;
    a.view=view;
    if(view==='inspect')centreScope(a);
    a.overlay=null;
    returnStack.length=0;
    controls.clear();
    ui.paint();
  }
  function overlay(view){
    a.listening=null;
    returnStack.push(a.overlay);a.overlay=view;
    controls.clear();ui.paint();
  }
  function reset(start=[0,0,0,0],record=true){
    a.study=null;
    a.run=begin(start,record,settings.board);
    a.replay=null;
    a.rewind=null;a.countIn=0;
    events.length=0;
    world.reset(a.mode==='comp'&&a.runs.length===1?a.archive[0]?.imprints:null);
    elapsed=postTime=acc=0;
    a.lastResult=null;
    a.checkpoint=null;
  }
  function home(){
    a.cam='';a.auto=false;a.probe=false;a.frozen=false;a.focus=null;a.runs=[];a.archive=[];a.replay=null;
    menuTime=0;demoLine=lines[0];field=createField(profile.runs%9,settings.board);
    reset(undefined,false);
    setView('title');
  }
  function inspect(mode,keep=false){
    if(!keep) {
      a.runs=[];a.board=[];a.archive=[];
      if(a.mode!==mode&&a.mode!=='best')a.line=lines[0];
    }
    a.mode=mode;a.focus=null;a.cam='';
    if(!keep)reset();
    setView('inspect');
  }
  function editSketch(pins,undo=false){
    if(a.line!==sketch)return;
    if(pins===profile.pins){
      a.planNote='limit';ui.paint('pin');return;
    }
    if(!undo){
      if(a.past.length>=48)a.past.shift();
      a.past.push(profile.pins);
    }
    a.planNote=null;
    profile.pins=pins;
    sketch=drawnLine(pins);
    a.line=sketch;a.survey=null;a.scope.hidden=false;
    save();
    ui.paint();
  }
  function surveySketch(){
    if(a.view!=='inspect'||a.line!==sketch||!sketch.features.length||a.overlay)return;
    if(scout?.line!==sketch||scout.board!==settings.board){
      scout=startSurvey(sketch,settings.board);a.survey=null;
    }
    if(!a.survey){
      a.survey=scout.advance();
      if(a.survey)ui.survey();
    }
  }
  function gate(start){
    a.lesson=lessonPlan();
    if(a.mode!=='free')a.focus=null;
    const section=a.mode==='free'&&a.focus;
    reset(start||(a.mode==='lesson'?[222,0,2,0]:setupFor(section)));
    setView('gate');
  }
  function go(){
    if(a.view!=='gate')return;
    a.frozen=false;
    setView('run');
    audio.cue(a.run.s.board?'boardStart':'start');
  }
  function clinic(index=0,launch=false){
    const rate=a.drill?.rate||.5;
    a.drill=startDrill(index,rate);
    a.line=lines[a.drill.f.route];
    a.mode='clinic';a.focus=a.drill.f;a.cam='pole';
    a.runs=[];a.archive=[];
    reset(a.drill.start);
    setView(launch?'run':'clinic');
    if(launch)audio.cue('start');
  }
  function coachTick(input,quiet=false){
    const task=a.drill;
    a.device=controls.device();
    apply(drillInput(task,a.run.s,input,a.auto),quiet);
    const step=drillCheck(task,a.run.s,STEP);
    if(step==='pass'&&!a.auto&&!quiet){
      profile.drills|=1<<task.index;save();audio.cue('medal');
    }
    if(step==='show')setView('coached');
  }
  function retry(){
    if(a.mode==='clinic'){clinic(a.drill.index,true);return;}
    if(a.mode==='lesson'){gate();return;}
    const s=a.run.s;
    const focused=a.mode==='free'&&a.focus&&Math.abs(s.d-a.focus.d)<=74;
    const previous=focused?a.focus:features.filter(f=>f.d<s.d+5&&s.d-f.d<74&&Math.abs(f.x-s.x)<52)
      .sort((u,v)=>Math.hypot(u.x-s.x,u.d-s.d)-Math.hypot(v.x-s.x,v.d-s.d))[0];
    const point=a.checkpoint?.findLast(c=>s.d-c[1]>=52);
    a.mode='free';a.runs=[];a.archive=[];
    if(previous&&a.line!==sketch)a.line=lines[previous.route];
    a.focus=previous||null;
    gate(previous?setupFor(previous):point||[0,0,0,0]);
    if(a.run.s.d>0)go();
  }
  // Keep the simulation and its input tape with the result, even if the
  // skier visits a different start gate before watching the replay.
  function showResult(index,view='results') {
    const saved=a.archive[index];
    if(!saved)return;
    a.review=index;
    a.run=saved.run;a.lastResult=saved.result;
    a.record=saved.record;a.unlocks=saved.unlocks;
    a.points=chapters(a.run);
    a.hold=false;
    setView(view);
  }
  function watchBest(){
    refreshRecords();
    const saved=loadTape(storage);
    if(!saved||saved.result.score.total!==profile.best){
      a.tape=null;ui.paint();return;
    }
    a.line=lineFor(saved.result.route);
    a.mode='best';a.auto=false;a.cam='';a.focus=null;
    a.archive=[saved];a.runs=[];a.board=[];
    showResult(0);
    watch();
  }
  function finish(withdraw=false){
    if(!a.lastResult){
      const r=result(a.run);
      if(withdraw&&!a.run.judge.finished&&!a.run.s.crashed){
        r.dnf=true;r.score.total=0;r.reason='withdraw';
      }
      a.lastResult=r;
      if(a.mode==='comp')a.runs.push(r);
      a.board=a.mode==='comp'?field.standings(a.runs):[];
      refreshRecords();
      const unlocked=conditions(profile);
      const owned=medal(profile.best);
      const eligible=!a.auto&&!a.probe&&!a.run.demo;
      a.record=eligible&&personalBest(profile,r).record;
      a.unlocks=eligible?conditions(profile).filter(key=>!unlocked.includes(key)):[];
      for(let i=owned+1;i<=medal(profile.best);i++)a.unlocks.push(i);
      if(eligible){
        const best=a.board[0]?.best;
        if(a.board[0]?.player&&a.runs.length===2&&best>0&&
          (r.score.total===best||a.archive[0].eligible))profile.wins++;
        save();
      }
      if(a.mode!=='comp')a.archive=[];
      a.review=a.archive.length;
      const imprints=a.mode==='comp'&&a.review===0?world.tracks.snapshot():null;
      a.archive.push({run:a.run,weather:settings.weather,kit:settings.kit,result:r,record:a.record,unlocks:a.unlocks,imprints,eligible});
      // If storage was unavailable when the record was set, a tied run
      // can restore a missing film without announcing a new personal best.
      const recover=eligible&&!a.tape&&!r.dnf&&!r.section&&r.score.total===profile.best;
      if((a.record||recover)&&r.score.total===profile.best){
        a.tape=saveTape(storage,a.run,settings.weather,settings.kit)?tapeInfo(storage):null;
        if(a.record)audio.cue('medal');
      }
    }
    showResult(a.review);
  }
  // A field replay owns its own tape and kit. Leave the selected personal
  // result in the archive so closing the replay restores it unchanged.
  function watchScore(number,attempt){
    if(a.mode!=='comp'||!a.archive[attempt]||a.view!=='results')return;
    if(number===17)showResult(attempt);
    else{
      const run=field.watch(number,attempt);
      if(!run)return;
      a.run=run;
      a.points=chapters(run);
      a.lastResult=result(run);
    }
    watch();
  }
  function resetReplay(){
    world.reset(!a.study&&!a.run.rider&&a.review?a.archive[0].imprints:null);
  }
  // A map preview never enters the score archive. Preserve the exact
  // first attempt and inspection zoom while the demo has the camera.
  function preview(){
    if(a.view!=='inspect'||a.overlay||!a.line.features.length||a.study||a.focus?.id==='slab')return;
    const {run,entry,places}=previewRun(a.line,settings.board,a.focus);
    a.study={places,run:a.run,scope:{...a.scope},points:a.points,lastResult:a.lastResult,
      scroll:document.querySelector('.line-detail')?.scrollTop||0};
    a.run=run;a.lastResult=result(run);
    a.replay=replay(run);a.points=a.replay.points;
    a.replayCam='chase';a.hold=false;a.rate=1;a.replaySpeed=1;acc=elapsed=0;
    resetReplay();
    setView('replay');
    scrub(entry);
  }
  function endFilm(){
    if(!a.study){finish();return;}
    const {run,scope,points,lastResult,scroll}=a.study;
    a.study=null;a.run=run;a.points=points;a.lastResult=lastResult;
    world.reset(a.runs.length===1?a.archive[0]?.imprints:null);
    setView('inspect');a.replay=null;
    Object.assign(a.scope,scope);
    const panel=document.querySelector('.line-detail');
    if(panel)panel.scrollTop=scroll;
    events.length=0;acc=elapsed=0;ui.layout();
  }
  function resumePractice(run){
    a.run=run;
    a.checkpoint=a.checkpoint?.filter(p=>p[1]<=run.s.d);
    a.countIn=1.5;postTime=acc=elapsed=0;
    a.frozen=a.auto=false;
    events.length=0;
    setView('run');
  }
  function watch(){
    if(!a.lastResult||!a.archive[a.review])return;
    a.replay=replay(a.run);
    resetReplay();
    a.replayCam='auto';a.hold=false;a.rate=1;a.replaySpeed=1;acc=elapsed=0;
    setView('replay');
  }
  function jumpTo(index){
    const point=a.points[index];
    if(!point)return;
    if(a.overlay)back();
    if(a.view!=='replay')watch();
    if(a.view==='replay'){
      scrub(point.rewind);a.hold=false;ui.paint('chapters');
    }
  }
  function scrub(t){
    const r=a.replay;
    const goal=clamp(Math.round(t/STEP),0,r.tape.length);
    if(goal<r.cursor){
      const mark=r.anchor;
      const restored=mark&&goal>=mark.cursor&&mark.restore();
      if(restored){
        r.cursor=mark.cursor;r.playback=restored;
      }else{
        r.anchor=null;r.cursor=0;r.playback=begin(a.run.start,false,a.run.s.board);
        resetReplay();
      }
      // One lazy restore point for a reverse drag or frame-by-frame photos.
      // Forward playback alone never allocates a restore point.
      const span=Math.round(8/STEP);
      if(goal-r.cursor>1.5*span&&typeof structuredClone==='function'){
        while(r.cursor<goal-span&&replayStep(r))world.tick(r.playback.s);
        r.anchor={cursor:r.cursor,restore:world.replayAnchor(r.playback)};
      }
    }
    while(r.cursor<goal&&replayStep(r))world.tick(r.playback.s);
    if(a.overlay==='photo')ui.printFrame();
    events.length=0;
  }
  function back(){
    if(a.overlay){
      if(a.overlay==='rewind'){
        a.rewind.cancel();
        a.rewind=null;
      }
      a.listening=null;controls.clear();
      a.overlay=returnStack.pop()||null;
      ui.paint();return;
    }
    if(a.view==='replay'||a.view==='trails'){endFilm();return;}
    if(a.view==='coached'){clinic(a.drill.index);return;}
    if(a.view==='clinic'){dispatch('lesson');return;}
    if(a.view==='inspect'&&a.focus){dispatch('unfocus');return;}
    if(a.view==='inspect'&&a.runs.length){showResult(a.runs.length-1);return;}
    if(a.view==='gate'&&a.mode!=='lesson'){inspect(a.mode,true);return;}
    if(a.view==='run')overlay('paused');
    else if(a.view!=='title')home();
  }
  function change(key,dir=1){
    const list=choices[key];
    settings[key]=list?cycle(list,settings[key],dir):!settings[key];
    if(key==='camera')a.cam='';
    if(key==='sound'&&settings.sound)audio.start();
    save();
    if(a.view!=='run'||a.overlay)ui.paint('set:'+key);
    else if(key==='guide')document.querySelector('[data-do="guide"]')?.classList.toggle('selected',settings.guide);
  }
  function assign(device,action,value){
    a.device=controls.device();a.listening=null;
    if(value!==null){
      settings.bindings=rebind(settings.bindings,device,action,value);
      save();
      audio.cue('confirm');
    }
    ui.paint('bind:'+action);
  }
  function dispatch(command,value){
    if(lost)return;
    const [cmd,arg]=command.split(':');
    a.device=controls.device();
    // There is a brief coast after crossing the line and a tumble after a
    // crash. A command during either can skip the animation, never the result.
    if(a.view==='run'&&!a.overlay&&(a.mode==='comp'||a.mode==='free')){
      const pause=cmd==='pause'||cmd==='back';
      if(a.run.judge.finished&&(pause||['retry','restart','withdraw','rewind'].includes(cmd))){
        finish();return;
      }
      if(a.run.s.crashed&&pause){setView('crash');return;}
    }
    if(cmd!=='seek'&&cmd!=='go')audio.cue(cmd==='comp'||cmd==='gate'?'confirm':'select');
    switch(cmd){
      case 'comp':case 'free':inspect(cmd);break;
      case 'lesson':a.mode='lesson';a.line=lines[0];a.runs=[];a.archive=[];a.focus=null;a.cam='';gate();break;
      case 'clinic':clinic(a.drill?.index||0);break;
      case 'drill':a.frozen=false;clinic(+arg,true);break;
      case 'tempo':a.drill.rate=a.drill.rate===.5?1:.5;ui.paint('tempo');break;
      case 'settings':case 'controls':overlay(cmd);break;
      case 'photo':{
        const preset=arg==null&&a.view==='replay'&&a.replayCam==='judges'?4:+arg||0;
        a.photo=setLens(preset,a.photo,playing().s);
        overlay('photo');break;
      }
      case 'lens':{
        const [action,n]=arg.split('/');
        compose(a.photo,action,n,playing().s);
        if(['clean','mark','grid','preset'].includes(action))ui.paint(command);
        break;
      }
      case 'nudge':{
        if(a.view==='replay'){
          scrub((a.replay.cursor+2*(+arg))*STEP);
        }
        break;
      }
      case 'export':
        if(a.overlay==='photo'){
          // Capture in the same task as the draw. The default WebGL buffer
          // is discarded as soon as the browser composites the page.
          draw();
          savePhoto(world.renderer.domElement,a.photo,playing().s.t,a.run.rider?.number??17,ui.saved);
        }
        break;
      case 'progress':{
        const sheet=sheetFor(profile,a.run.s.board);
        const missing=lines.find(l=>!sheet.linked.includes(l.id)&&l.features.some(f=>!sheet.ridden.includes(f.id)));
        a.bookPage=a.view==='results'?(a.lastResult.route>=0?a.lastResult.route:a.line.id):
          missing?.id??3;
        overlay('progress');break;
      }
      case 'page':
        a.bookPage=clamp(+arg|0,0,3);
        ui.paint();break;
      case 'scout':{
        const f=features.find(f=>f.id===arg);
        if(f){
          a.line=lines[f.route];a.mode='free';
          inspect('free');a.focus=f;centreScope(a);ui.paint('focus:'+f.index);
        }
        break;
      }
      case 'gear':
        a.pick=arg?clamp(+arg|0,0,3):settings.kit;model.t=0;
        a.deck=settings.board;
        a.orbit=a.deck?.82:-.66;
        a.mayChange=a.view==='title'||a.view==='inspect'&&!a.runs.length;
        overlay('gear');break;
      case 'deck':
        if(a.mayChange){
          a.deck=arg==='1';a.orbit=a.deck?.82:-.66;ui.paint();
        }
        break;
      case 'orbit':a.orbit+=+arg*Math.PI/3;break;
      case 'showKit':a.pick=clamp(+arg|0,0,3);ui.paint();break;
      case 'equip':
        if(a.pick<=medal(profile.best)){
          if(a.mayChange&&settings.board!==a.deck){
            settings.board=a.deck;
            field=createField(profile.runs%9,settings.board);
            reset(undefined,a.view!=='title');
            menuTime=0;
          }
          settings.kit=a.pick;save();back();
        }
        break;
      case 'bindings':a.remap=a.device==='pad'?'pad':'keyboard';overlay('bindings');break;
      case 'device':
        if(Object.hasOwn(DEFAULT_BINDINGS,arg)){
          a.remap=arg;a.listening=null;controls.clear();ui.paint();
        }
        break;
      case 'bind':
        if(a.listening===arg){controls.capture(null);a.listening=null;}
        else a.listening=controls.capture(a.remap,arg)?arg:null;
        ui.paint(command);break;
      case 'cancelBind':
        controls.capture(null);assign(a.remap,a.listening,null);break;
      case 'resetKeys':
        settings.bindings={...settings.bindings,[a.remap]:DEFAULT_BINDINGS[a.remap]};
        save();ui.paint(command);break;
      case 'weather':
        if(!arg)overlay('weather');
        else if(conditions(profile).includes(arg)){settings.weather=arg;save();back();}
        break;
      case 'line':a.planNote=null;a.line=lineFor(arg);a.focus=null;centreScope(a);ui.paint();break;
      case 'pin':{
        const f=arg?features.find(q=>q.id===arg):value;
        if(f)editSketch(addPin(profile.pins,f.x,f.d));
        else{a.planNote='outside';ui.paint('pin');}
        break;
      }
      case 'unpin':editSketch(profile.pins.filter((p,i)=>i!==+arg));break;
      case 'clearPins':editSketch([]);break;
      case 'undo':if(a.past.length)editSketch(a.past.pop(),true);break;
      case 'focus':{
        const f=arg==='slab'?leePocket:a.line.features[+arg];
        if(f===leePocket)a.line=lines[1];
        a.focus=a.focus===f?null:f;
        centreScope(a);ui.paint(command);break;
      }
      case 'unfocus':a.focus=null;centreScope(a);ui.paint();break;
      case 'scale':zoomScope(a,+arg);ui.layout();break;
      case 'traces':a.scope.hidden=!a.scope.hidden;ui.layout();break;
      case 'gate':gate();break;
      case 'map':inspect(a.mode,true);break;
      case 'go':go();break;
      case 'set':change(arg,value);break;
      case 'lang':change('language');break;
      case 'sound':case 'guide':change(cmd);break;
      case 'camera':
        if(a.view==='replay'){
          a.replayCam=cycle(['auto','helmet','pole','chase','drone','judges'],a.replayCam);
          ui.paint('camera');
        }else change('camera');
        break;
      case 'pause':if(!a.overlay)overlay('paused');break;
      case 'rewind':
        if(canRewind(a)&&(!a.overlay||a.overlay==='paused')){
          a.rewind=rewind(a.run,world);
          overlay('rewind');
        }
        break;
      case 'stepBack':case 'stepNext':
        if(a.overlay==='rewind')a.rewind.seek(a.rewind.playback.s.t+(cmd==='stepNext'?.5:-.5));
        break;
      case 'takeover':
        if(a.overlay==='rewind'){
          resumePractice(a.rewind.resume());a.rewind=null;
        }else if(a.study&&a.mode==='free'&&a.view==='replay'&&!a.overlay){
          // Give a rider joining the final stop or a crash enough room
          // to change the outcome. Otherwise hand over this exact frame.
          const p=a.replay.playback;
          if(p.s.crashed||p.judge.finished)scrub(Math.max(0,a.run.judge.time-4));
          const run=takeControl(a.run,a.replay);
          a.checkpoint=a.study.places;
          a.study=null;a.lastResult=null;a.points=[];a.cam='';
          resumePractice(run);a.replay=null;
        }
        break;
      case 'resume':case 'back':back();break;
      case 'home':home();break;
      case 'retry':retry();break;
      case 'restart':
        if(a.mode==='clinic'){retry();break;}
        if(a.mode!=='lesson'){a.mode='free';a.runs=[];a.archive=[];}
        a.focus=null;gate();break;
      case 'withdraw':finish(true);break;
      case 'results':endFilm();break;
      case 'review':showResult(+arg);break;
      case 'notes':
        if(a.view==='results'){
          a.opponent=0;a.category=arg||'line';
          overlay('notes');
        }
        break;
      case 'versus':{
        const n=comparisons(a).length;
        if(n)a.opponent=(a.opponent+Number(arg)+n)%n;
        ui.paint(command);break;
      }
      case 'category':a.category=arg;ui.paint(command);break;
      case 'trails':
        if(a.view!=='trails'){a.focus=null;centreScope(a);}
        if(a.run.rider){setView('trails');break;}
        showResult(arg===undefined?a.review:+arg,'trails');break;
      case 'watchScore':watchScore(...arg.split('/').map(Number));break;
      case 'replay':watch();break;
      case 'preview':preview();break;
      case 'chapters':if(a.lastResult)overlay('chapters');break;
      case 'jumpTo':jumpTo(+arg);break;
      case 'best':watchBest();break;
      case 'next':inspect('comp',true);break;
      case 'again':
        field=createField(profile.runs%9,settings.board);
        inspect(a.mode==='comp'?'comp':'free');
        break;
      case 'hold':a.hold=!a.hold;ui.paint('hold');break;
      case 'rate':a.rate=cycle([1,1.5,2,.25,.5],a.rate);break;
      case 'seek':
        if(a.overlay==='rewind')a.rewind.seek(value);
        else if(a.view==='replay')scrub(value);
        break;
    }
  }
  function key(code){
    if(lost)return true;
    a.device=controls.device();
    if(a.overlay==='photo'){
      const shortcuts={KeyH:'lens:clean',KeyC:'lens:preset',Digit0:'lens:reset',
        BracketLeft:'nudge:-1',BracketRight:'nudge:1',Equal:'lens:zoom/1',Minus:'lens:zoom/-1'};
      if(shortcuts[code]){dispatch(shortcuts[code]);return true;}
    }
    if(!a.overlay&&a.view==='replay'&&code==='KeyP'){dispatch('photo');return true;}
    if(code==='Escape'||code==='KeyP'&&(a.view==='run'||a.overlay==='paused')){
      dispatch('back');return true;
    }
    if(code==='KeyM'){dispatch('sound');return true;}
    if(code==='KeyY'&&canRewind(a)&&(!a.overlay||a.overlay==='paused')){
      dispatch('rewind');return true;
    }
    if(!a.overlay){
      if(code==='KeyC'&&['gate','run','replay'].includes(a.view)){dispatch('camera');return true;}
      if(code==='KeyG'){dispatch('guide');return true;}
      if(code==='KeyR'&&(a.view==='crash'||a.view==='coached'||a.view==='run'&&a.mode!=='comp')){dispatch('retry');return true;}
      if(code==='KeyT'&&a.mode==='free'&&['run','crash'].includes(a.view)){dispatch('restart');return true;}
      if(code==='KeyH'){dispatch('controls');return true;}
      if(a.view==='gate'&&['KeyW','ArrowUp','KeyA','KeyD'].includes(code)){dispatch('go');return true;}
    }
    return ui.nav(code);
  }
  function apply(input,quiet=false) {
    const run=a.run;
    // Pre-driven views can transition to manual play. Keep them separate
    // from a rider's records even if the pilot was turned off partway down.
    if(a.auto||a.probe)run.demo=true;
    const old=run.judge.moments.length;
    const s=ride(run,input);
    world.tick(s);
    if(!quiet){
      for(const e of s.events)events.push(e);
      if(run.judge.moments[old]?.type==='feature')audio.cue('feature');
      rememberSpot(a.checkpoint??=[],s);
    }
  }
  function tick(){
    const s=a.run.s;
    if(a.view==='title'){
      menuTime+=STEP;
      if(menuTime<4||reduced){elapsed+=STEP;return;}
      apply(autopilot(s,demoLine,bot),true);
      if(a.run.judge.finished||s.crashed&&s.crashTime>1.6){
        const idx=(demoLine.id+1)%3;
        reset(undefined,false);demoLine=lines[idx];menuTime=1;
      }
    } else if(a.view==='run'){
      if(a.countIn>0){
        a.countIn=Math.max(0,a.countIn-STEP);
        if(!a.countIn)audio.cue('start');
        return;
      }
      if(a.mode==='clinic'){coachTick(controls.read(settings));return;}
      if(postTime>0){
        postTime+=STEP;
        apply(stopInput(a.run));
        if(a.run.judge.finished&&postTime>1.44)finish();
        else if(s.crashed&&postTime>1.76)setView('crash');
        return;
      }
      const guided=settings.guide&&a.mode!=='lesson'&&!a.auto;
      const input=a.auto?autopilot(s,a.line,bot):controls.read(settings);
      const j=a.run.judge,old=j.moments.length;
      apply(guided?guideFinish(s,input,a.line):input);
      if(!a.run.demo&&(a.mode==='free'||a.mode==='comp')&&(j.moments.length>old||j.finished)){
        if(updateProgress(profile,a.run,old))save();
      }
      if(a.mode==='lesson'){
        a.device=controls.device();
        const tip=coach(a.lesson,s,STEP);
        if(tip==='step')audio.cue('feature');
        if(tip==='done'){profile.lesson=true;save();audio.cue('medal');setView('graduation');}
        if(tip==='again')reset([222,0,4,0]);
      }else if(s.crashed||a.run.judge.finished){
        postTime=STEP;
        if(!s.crashed)audio.cue('finish');
      }
    } else if(a.view==='replay'&&!a.hold){
      const r=a.replay;
      if(!replayStep(r)){endFilm();return;}
      for(const e of r.playback.s.events)events.push(e);
      world.tick(r.playback.s);
    } else if(a.view!=='replay')elapsed+=STEP;
  }
  function camera(){
    if(a.overlay==='photo')return 'photo';
    if(a.view==='inspect'||a.view==='trails')return 'map';
    if(a.view==='replay')return a.replayCam==='auto'?replayShot(a.replay):a.replayCam;
    if(a.cam)return a.cam;
    if(a.view==='title'){
      const t=a.run.s.t;
      if(t<6.9)return 'helmet';
      return ['pole','helmet','chase','drone','helmet','pole','judges','helmet'][Math.floor((t-6.9)/5.8)%8];
    }
    if(a.view==='results')return 'drone';
    return settings.camera;
  }
  function draw(dt=0) {
    const preview=a.overlay==='gear';
    model.board=a.deck;
    if(preview&&!a.frozen)model.t+=dt;
    const s=preview?model:playing().s;
    const rider=a.run.rider;
    const archived=!a.study&&['replay','results'].includes(a.view)?a.archive[rider?.attempt??a.review]:null;
    const gaze=controls.gaze(dt);
    const opts={
      ...settings,layer:a.layer,yaw:gaze.yaw,pitch:gaze.pitch*(settings.invert?-1:1),
      weather:preview?'day':archived?.weather??settings.weather,
      kit:preview?a.pick:rider?.kit??archived?.kit??settings.kit,
      bib:preview?17:rider?.number??17,
      orbit:a.orbit,photo:a.photo,lesson:!preview&&a.mode==='lesson'&&a.view!=='title',
      goggles:!preview&&settings.goggles,
      trickCam:a.view==='replay'&&a.replayCam!=='auto'&&settings.trickCam!=='rotate'?false:settings.trickCam,
      clock:s.t+elapsed,idleClock:!preview&&(a.view==='gate'||a.view==='title')?s.t+elapsed:undefined,
      focus:a.focus,mapInset:a.mapInset,scope:a.scope,
      guideLine:!preview&&a.overlay!=='photo'&&(a.view==='run'||a.study)&&settings.guide&&a.line.features.length&&
        a.mode!=='lesson'&&a.mode!=='clinic'&&(!a.hide||params.get('guide')==='1')?a.line:-1
    };
    currentMode=world.draw(s,preview?'gear':camera(),opts);
    controls.feedback(s,events,settings.rumble&&a.view==='run'&&!a.overlay&&!a.auto&&
      !a.countIn&&!a.frozen&&!document.hidden);
    if(a.view==='run')a.device=controls.device();
    ui.draw(currentMode);
    audio.update(s,dt,{
      view:a.overlay||a.view,weather:opts.weather,camera:currentMode,clock:opts.clock,
      sound:settings.sound&&!document.hidden,music:settings.music,
      volume:settings.volume,heli:world.heli,events,rate:a.view==='replay'?a.hold?0:a.replaySpeed:1
    });
    events.length=0;
  }

  function advance(sec,input) {
    const ticks=clamp(Math.round(sec/STEP),0,120*180);
    for(let i=0;i<ticks;i++){
      const s=a.run.s;
      if(a.run.judge.finished||s.crashTime>1.8)break;
      apply(input??(a.auto?autopilot(s,a.line,bot):{}),true);
    }
  }
  function seek(t){
    reset();
    advance(t);
  }
  function forceView(view,t=0,opts=Object.fromEntries(params)){
    if(a.study)endFilm();
    if(view==='start')view='gate';
    if(pose(view,t,opts,a,reset,apply)){
      setView(view==='crash'?'crash':'run');
      return;
    }
    if(view==='title'){
      menuTime=0;demoLine=a.line;reset(undefined,false);
      if(t){menuTime=t+4;advance(t);}
      setView('title');
    }else if(view==='gear'){
      setView('title');dispatch('gear:'+clamp(+opts.pick|0,0,3));
      if(opts.orbit!=null)a.orbit=Number(opts.orbit)||0;
    }else if(view==='clinic'||view==='drill'||view==='coached'){
      clinic(+opts.drill,view!=='clinic');
      const count=view==='coached'?1600:Math.max(0,Math.round(t/STEP));
      for(let i=0;i<count&&a.view==='run';i++)coachTick({},true);
    }else if(view==='gate'||view==='lesson'){
      if(view==='lesson')a.mode='lesson';
      gate();
    }else if(view==='preview'){
      a.cam='';
      setView('inspect');preview();
      if(a.study){
        if(t)scrub(t);
        if(['helmet','pole','chase','drone','judges','auto'].includes(opts.cam)){
          a.replayCam=opts.cam;ui.paint();
        }
      }
    }else if(view==='inspect'){
      setView('inspect');
    }else if(view==='best'){
      if(a.tape)watchBest();
      else setView('title');
    }else if(['results','replay','chapters','trails','rival','photo','notes'].includes(view)){
      const keep=a.auto;a.auto=true;
      a.runs=[];a.archive=[];
      reset();
      advance(140);
      finish();
      a.auto=keep;
      if(view==='replay'||view==='rival'||view==='photo'){
        if(view==='rival')watchScore(+opts.bib||21,0);
        else watch();
        if(a.view!=='replay')return;
        scrub(t);
        if(view==='photo'){
          dispatch('photo:'+(opts.preset||0));
          if(opts.mark==='1')dispatch('lens:mark');
        }
        if(['helmet','pole','chase','drone','judges'].includes(opts.cam)){
          a.replayCam=opts.cam;ui.paint('camera');
        }
      }else if(view==='chapters')overlay('chapters');
      else if(view==='notes')dispatch('notes:'+(['line','air','control','fluidity','technique'].includes(opts.mark)?opts.mark:'line'));
      else if(view==='trails')dispatch('trails');
    }else if(view==='graduation'){
      a.mode='lesson';a.lesson=lessonPlan();a.lesson.stage=6;
      reset([222,66,9,0]);setView('graduation');
    }else if(view==='progress'){
      setView('title');dispatch('progress');
      if(opts.page!=null)dispatch('page:'+opts.page);
    }else if(view==='rewind'){
      a.mode='free';a.auto=true;seek(t||26);a.auto=false;
      setView('run');dispatch('rewind');
    }else if(['settings','paused','controls','weather','bindings'].includes(view)){
      setView(view==='paused'?'run':'title');
      overlay(view);
    }else{
      reset(a.focus&&!params.has('d')?setupFor(a.focus):[+params.get('x'),+params.get('d'),+params.get('speed'),+params.get('heading')]);
      if(t||['x','d','speed','heading'].some(k=>params.has(k)))a.run.demo=true;
      if(t)advance(t);
      setView('run');
    }
  }
  const debug={
    state:()=>playing().s,place:(x=0,d=0,speed=0,heading=0)=>reset([x,d,speed,heading]),advance,seek,
    freeze:(b=true)=>a.frozen=b,camera:n=>a.cam=n,opts:settings,layer:n=>a.layer=n,
    pose:(name,opts={})=>{a.frozen=true;a.cam=opts.cam||'helmet';forceView(name,opts.t,opts);draw();},
    auto:(on=true)=>a.auto=on,view:forceView,action:dispatch,audio:audio.stats,
    info:()=>({view:a.view,overlay:a.overlay,line:a.line.id,mode:a.mode,preview:!!a.study,focus:a.focus?.id,
      camera:currentMode,scope:{...a.scope},settings,lesson:a.lesson,drill:a.drill,results:a.runs,review:a.review,board:a.board,active:result(playing()),profile}),
    stats:()=>({frame,render:world.renderer.info.render,tracks:world.tracks.stats(),crags:world.crags.count,ms:appTime.slice(-120)}),
    timeline:()=>({saved:a.tape,points:a.points,cuts:a.replay?.cuts,time:a.replay?.playback.s.t,rate:a.replaySpeed,rider:a.run.rider,score:a.lastResult?.score}),
    survey:()=>a.survey,pick:(x,y)=>world.pick(x,y),
    lens:()=>a.photo,
    photo:async ({cam:view,t=0,line:id=Number(params.get('line'))||0})=>{
      a.line=lineFor(id);a.focus=null;a.cam=view;a.frozen=true;a.auto=true;
      if(a.mode==='clinic'||a.mode==='lesson')a.mode='free';
      setView('run');seek(t);draw();
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
      const s=a.run.s;
      return {t:s.t,x:s.x,d:s.d,y:s.y,speed:s.speed,air:s.height,cam:currentMode,crashed:s.crashed};
    },
    startProbe:()=>{
      reset();a.auto=true;a.probe=true;a.frozen=false;setView('run');probe.reset();probeActive=true;
    },
    probeDone:()=>!probeActive,
    report:()=>({...probe.report(),line:a.line.name,quality:settings.quality,cam:a.cam||settings.camera,
      finish:a.run.judge.finished,simTime:a.run.s.t})
  };
  const view=params.get('view')||(params.has('t')||params.has('d')||a.auto||a.cam?'run':'title');
  const feature=params.get('feature')==='slab'?leePocket:features.find(f=>f.id===params.get('feature'));
  if(feature){a.focus=feature;a.line=lines[feature.route];}
  forceView(view,+params.get('t'));
  document.getElementById('readout')?.remove();
  window.game={get ready(){return ready;},debug};
  soundStart();
  world.renderer.setAnimationLoop(now=>{
    if(lost)return;
    const start=performance.now(),ms=ready?Math.max(0,now-lastMs):0;
    const dt=ready?clamp(ms*.001,0,.12):0;
    if(ready&&ms>0){
      if(appTime.length>=240)appTime.splice(0,120);
      appTime.push(ms);
    }
    lastMs=now;
    controls.poll();
    if(passive()&&!a.frozen)field.simulate(540);
    surveySketch();
    a.replaySpeed=a.view==='replay'?replayRate(a.replay)*a.rate:1;
    const slowDrill=a.mode==='clinic'&&a.view==='run'&&!a.run.s.grounded&&!a.drill.outcome;
    if(!a.overlay&&!a.frozen)acc+=dt*(slowDrill?a.drill.rate:a.replaySpeed);
    while(acc>=STEP){acc-=STEP;tick();}
    draw(dt);
    if(probeActive){
      probe.record(ms,start);
      const s=a.run.s;
      if(a.run.judge.finished||s.crashed||s.t>150){probe.stop();probeActive=false;}
    }
    window.__frames=++frame;
    if(!ready)lastMs=performance.now();
    ready=true;
  });
}
