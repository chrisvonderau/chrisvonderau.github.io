// Everything around the ride: title, menus, story scenes, results.
import {cast} from './script.js';
import {drawLED,ledWidth,clockText,comma,ordinal} from './hud.js';

const START=Date.UTC(1987,11,26,17,14,0);          // 26 Dec 1987, 10:14 Mountain Time
const ASSET='assets/',MPH=2.23694;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const safe=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const levels=[['Easy','You will see the ending','Friendly rivals, soft landings, and a hand on the balance.'],['Standard','A fair fight','Rivals ride to win. Land it clean or lose the points.'],['Expert','No help at all','A fast field and hard snow. Marlo is watching.']];
const modes=[
 {id:'story',name:'Story',note:'Find Dutch. Gus rides with you and talks the whole way.',kind:'race',story:true,two:false},
 {id:'story2',name:'Story for two',note:'Joss and Gus, side by side on one screen.',kind:'race',story:true,two:true},
 {id:'race',name:'Race',note:'Six riders, one mountain, one clock that works.',kind:'race',story:false,two:false},
 {id:'tricks',name:'Trick Run',note:'Points win. Style counts. Rocks do not care.',kind:'tricks',story:false,two:false},
 {id:'free',name:'Free Ride',note:'No rivals, no timer, no Gus.',kind:'free',story:false,two:false},
 {id:'versus',name:'Two-player versus',note:'Settle it. Any two controllers, or one keyboard.',kind:'race',story:false,two:true}
];
const kinds={race:'Race',tricks:'Trick Run',free:'Free Ride'};
const settings=[
 ['level','Level',[[0,'Easy'],[1,'Standard'],[2,'Expert']]],
 ['quality','Graphics',[['auto','Automatic'],['high','High'],['low','Fast']]],
 ['music','Music',null],['sfx','Sound effects',null],
 ['rumble','Controller rumble',[[true,'On'],[false,'Off']]],
 ['split','Split screen',[['rows','Top and bottom'],['cols','Side by side']]],
 ['camera','Camera',[['chase','Chase'],['close','Close'],['helmet','Helmet']]],
 ['reduceMotion','Reduce motion',[[false,'Off'],[true,'On']]]
];

// Prompts: <kbd> for keys, round caps for the controller.
const cap=(t,c='')=>`<i class="cap ${c}">${t}</i>`,key=t=>`<kbd>${t}</kbd>`;
const G={A:cap('A','a'),B:cap('B','b'),X:cap('X','x'),Y:cap('Y','y'),LB:cap('LB','bar'),RB:cap('RB','bar'),LT:cap('LT','bar'),RT:cap('RT','bar'),LS:cap('L','stick'),RS:cap('R','stick'),MENU:cap('&#9776;','small'),VIEW:cap('&#10697;','small')};
const controls={
 pad:[['Steer',G.LS],['Tuck for speed',G.RT],['Brake',G.LT],['Pop: hold, let go at the lip',G.A],['Boost',G.X+' <em>or</em> '+G.RB],['Spin and flip in the air',G.RS],['Grab: Indy, Method, Mute',G.B+G.Y+G.LB],['Grab: Japan, Tail',G.LB+'<em>+</em>'+G.Y+' '+G.LB+'<em>+</em>'+G.B],['Pause, camera',G.MENU+G.VIEW]],
 keys:[['Steer',key('A')+key('D')+' <em>or</em> '+key('&larr;')+key('&rarr;')],['Tuck for speed',key('W')+' <em>or</em> '+key('&uarr;')],['Brake',key('S')+' <em>or</em> '+key('&darr;')],['Pop: hold, let go at the lip',key('Space')],['Boost',key('Shift')],['Spin left, right',key('Q')+key('E')],['Flip back, front',key('R')+key('F')],['Grabs',key('Z')+key('X')+key('C')+key('V')+key('B')],['Pause, camera, full screen',key('Esc')+key('T')+key('G')]],
 two:[['Steer, tuck, brake',key('WASD')+'<em>|</em>'+key('Arrows')],['Pop: hold, let go at the lip',key('Space')+'<em>|</em>'+key('Enter')],['Boost',key('L Shift')+'<em>|</em>'+key('R Shift')],['Grabs',key('Q')+key('E')+'<em>|</em>'+key(',')+key('.')],['Spin','Steer in the air'],['Backflip','Brake in the air'],['Cameras',key('T')+'<em>|</em>'+key('/')],['One controller plugged in','Player two gets the keyboard']],
 touch:[['Steer','Left thumb, side to side'],['Tuck for speed','Left thumb up'],['Brake','Left thumb down'],['Pop: hold, let go at the lip',cap('POP','pill')],['Boost',cap('BOOST','pill')],['Grab: hold, flick to change',cap('GRAB','pill')],['Spin','Steer in the air'],['Flip','Thumb up or down in the air']]
};
const tips=[['Crouch, then let go','Hold pop on the way up the lip. Release at the edge. Late is better than early.'],['Land pointing downhill','Finish the spin before the snow does it for you.'],['Tricks fill the boost bar','Boost goes faster. The bar glows when it is full. Use it.'],['Avalanches do not negotiate','When the screen turns red, tuck, boost, and stop admiring the view.']];
const quips=['','First. Marlo has written it down twice.','Second. Gus has saved you a chair.','Third. Still on the podium, near the edge.','Fourth. The best view of a podium.','Fifth. Teddy would like to compare notes.','Sixth. The mountain has seen worse, once.'];

// Mountains for when no picture has arrived: four ridgelines and a cold morning.
const lift=(h,k)=>'#'+[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16);return Math.round(v+(255-v)*k).toString(16).padStart(2,'0')}).join('');
function ridges(sky,tones,seed=3,snow=true){
 let n=seed;const r=()=>(n=(n*16807)%2147483647)/2147483647;
 const line=(base,amp)=>{let p=[[0,base],[1600,base-amp*.25]];for(let d=0,a=amp;d<8;d++,a*=.53){const q=[p[0]];for(let i=1;i<p.length;i++){const m=[(p[i-1][0]+p[i][0])/2,(p[i-1][1]+p[i][1])/2+(r()-.56)*a*2];q.push(m,p[i])}p=q}return p};
 const layers=tones.map((t,i)=>{const p=line(430+i*125,250-i*42),d='M'+p.map(q=>q[0].toFixed(0)+' '+q[1].toFixed(0)).join('L')+'V900H0Z';
  // Sun from the right: every face that falls away to the right catches it.
  let rim='';for(let j=1;j<p.length;j++)if(p[j][1]>p[j-1][1])rim+=`M${p[j-1][0].toFixed(0)} ${p[j-1][1].toFixed(0)}L${p[j][0].toFixed(0)} ${p[j][1].toFixed(0)}`;
  const id='r'+seed+i;return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lift(t,.22)}"/><stop offset=".7" stop-color="${t}"/></linearGradient><path d="${d}" fill="url(#${id})"/>${snow&&i<3?`<path d="${rim}" fill="none" stroke="#ffd9c2" stroke-width="${3.4-i}" opacity="${.85-i*.28}"/>`:''}`}).join('');
 return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="k${seed}" x1="0" y1="0" x2="0" y2="1">${sky.map((c,i)=>`<stop offset="${i/(sky.length-1)*.72}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="1600" height="900" fill="url(#k${seed})"/>${layers}</svg>`
}
const views={
 title:()=>ridges(['#0b1c35','#24466f','#7f8fae','#f0a988'],['#5f7698','#33507a','#17304f','#0a1a2f'],11),
 S:()=>ridges(['#2a69a8','#79b1da','#dcecf6'],['#a9c4dc','#7096ba','#dbe8f2','#f3f8fc'],23),
 G:()=>ridges(['#17324a','#3f7f97','#a7d6de'],['#6fa9b8','#3f7c92','#bfe2ea','#e4f4f7'],37),
 T:()=>ridges(['#101a30','#3a3e63','#b06f62'],['#474f74','#2b3557','#18233f','#0c1528'],41),
 H:()=>`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="lamp" cx=".5" cy=".12" r=".9"><stop offset="0" stop-color="#ffcf8f"/><stop offset=".35" stop-color="#a8683c"/><stop offset="1" stop-color="#23150f"/></radialGradient></defs><rect width="1600" height="900" fill="url(#lamp)"/>${Array.from({length:10},(_,i)=>`<rect x="${i*160}" width="5" height="900" fill="#1a0e08" opacity=".45"/>`).join('')}<rect x="560" y="170" width="480" height="300" fill="#8fb9da"/><path d="M560 470V360l120-90 90 70 110-120 160 130v120Z" fill="#eef5fa"/><path d="M560 170h480v300H560zM800 170v300M560 320h480" fill="none" stroke="#2b1a11" stroke-width="20"/></svg>`
};

export function createShell({root,options={},saveOptions,input,audio,actions={}}){
 const doc=document.documentElement;
 root.classList.add('fl');root.hidden=true;
 root.innerHTML=`<div class="fl-back"><div class="fl-art"></div><div class="fl-photo"></div></div><canvas class="fl-snow"></canvas><div class="fl-scrim"></div>
  <main class="fl-page"></main>
  <div class="fl-scene" hidden></div>
  <div class="fl-toast" role="status" hidden></div>
  <div class="fl-turn"><b>Turn it sideways</b><span>Mountains are wide.</span></div>`;
 const $=q=>root.querySelector(q),page=$('.fl-page'),scn=$('.fl-scene'),snow=$('.fl-snow'),toastEl=$('.fl-toast');
 let screen=null,base='title',stack=[],node=null,pick=modes[0],event='race',story=null,time=0,lastDevice='',result=null,after={},toastLeft=0,pointer=false,credits=null,lastMode='story';
 const cue=n=>{try{audio?.ui?.(n)}catch(_){}},unlock=()=>{try{audio?.unlock?.()}catch(_){}};
 addEventListener('pointerdown',unlock,{passive:true});addEventListener('keydown',unlock,{passive:true});

 $('.fl-art').innerHTML=views.title();
 photo(ASSET+'title/title.webp',$('.fl-photo'));
 function photo(src,node){const m=new Image();m.onload=()=>{node.style.backgroundImage=`url("${src}")`;node.classList.add('in')};m.onerror=()=>node.classList.remove('in');m.src=src}

 // ------------------------------------------------------------ small helpers
 const dev=()=>{const d=input?.device?.(0)||'keys';return d.startsWith('keys')?'keys':d};
 const okCap=()=>dev()==='pad'?G.A:key('Enter'),backCap=()=>dev()==='pad'?G.B:key('Esc');
 const hint=(ok='Select',back='Back')=>`<footer class="hint">${dev()==='touch'?'':`<span>${okCap()} ${ok}</span>${back?`<span>${backCap()} ${back}</span>`:''}`}</footer>`;
 const button=(act,label,cls='',extra='')=>`<button type="button" data-nav data-act="${act}" class="btn ${cls}" ${extra}><span>${label}</span></button>`;
 const head=(title,note='')=>`<header class="head">${button('back','Back','quiet backBtn')}<h2>${title}</h2>${note?`<p>${note}</p>`:''}</header>`;
 const canFull=()=>!!(doc.requestFullscreen||doc.webkitRequestFullscreen),isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
 const standalone=()=>navigator.standalone||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches;
 const fullLabel=()=>isFull()?'Leave full screen':'Full screen';
 function toast(t,s=4){toastEl.textContent=t;toastEl.hidden=false;toastLeft=s}
 function full(){
  if(!canFull()){toast('iPhone: tap Share, then Add to Home Screen. It opens full size from there.',6);return}
  try{
   const p=isFull()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(doc.requestFullscreen||doc.webkitRequestFullscreen).call(doc,{navigationUI:'hide'});
   p?.catch?.(()=>toast('Click Full screen with the mouse, or press G on the keyboard.'))
  }catch(_){toast('Click Full screen with the mouse, or press G on the keyboard.')}
 }
 for(const t of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(t,()=>{for(const n of root.querySelectorAll('[data-act=full] span'))n.textContent=fullLabel()});
 function set(name,value){options[name]=value;try{saveOptions?.(options)}catch(_){}actions.option?.(name,value)}
 function sync(){const open=!!screen||!!story;root.hidden=!open;doc.classList.toggle('shell-open',open);root.classList.toggle('over-game',base==='game'&&!story);root.classList.toggle('calm',!!options.reduceMotion)}

 // ----------------------------------------------------------------- screens
 const pages={
  title:()=>`<div class="title">
    <header class="mark"><h1>Fall Line<sup>2.0</sup></h1><p><span>The Clock Is Still Running</span></p></header>
    <nav class="modes">${modes.map(m=>`<button type="button" data-nav data-act="mode" data-id="${m.id}" class="mode"><strong>${m.name}</strong><small>${m.note}</small></button>`).join('')}</nav>
    <aside class="clock"><header><b>Bib 17</b> D. Halloran <em>On course</em></header><canvas></canvas><small>Left the gate 26 December 1987, 10:14 am. Nobody stopped the clock.</small></aside>
    <div class="extras">${button('go:settings','Settings','quiet')}${button('go:help','How to ride','quiet')}${button('go:credits','Credits','quiet')}${standalone()?'':button('full',fullLabel(),'quiet')}</div>
   </div>`,
  level:()=>`<div class="sheet">${head(pick.name,pick.note)}
    ${pick.id==='versus'?`<div class="events" role="group">${Object.entries(kinds).map(([k,n])=>`<button type="button" data-nav data-act="event" data-id="${k}" class="chip ${event===k?'on':''}">${n}</button>`).join('')}</div>`:''}
    <div class="levels">${levels.map((l,i)=>`<button type="button" data-nav data-act="start" data-id="${i}" class="level l${i} ${options.level===i?'last':''}"><svg viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${[30,16,2][i]} C34 ${[31,20,6][i]} 50 ${[38,34,30][i]} 100 46 H0Z"/></svg><strong>${l[0]}</strong><b>${l[1]}</b><small>${l[2]}</small></button>`).join('')}</div>${hint('Drop in')}</div>`,
  settings:()=>`<div class="sheet">${head('Settings')}<div class="rows">${settings.map(row).join('')}</div><footer class="hint">${dev()==='touch'?'':`<span>${dev()==='pad'?G.LS:key('&larr;')+key('&rarr;')} Change</span><span>${backCap()} Back</span>`}</footer></div>`,
  help:()=>{const d=pages.tab||dev(),tabs=[['pad','Controller'],['keys','Keyboard'],['two','Two on one keyboard'],...(input?.touch?[['touch','Touch']]:[])];
   return `<div class="sheet">${head('How to ride')}<div class="events">${tabs.map(([k,n])=>`<button type="button" data-nav data-act="tab" data-id="${k}" class="chip ${d===k?'on':''}">${n}</button>`).join('')}</div>
    <div class="howto"><dl class="controls">${controls[d].map(c=>`<div><dt>${c[0]}</dt><dd>${c[1]}</dd></div>`).join('')}</dl><ul class="tips">${tips.map(t=>`<li><b>${t[0]}</b>${t[1]}</li>`).join('')}</ul></div>${hint('Change tab')}</div>`},
  credits:()=>`<div class="sheet">${head('Credits','People who gave their work away. Better than most of us.')}<div class="scroll" tabindex="-1">${credits||'<p>Loading the list.</p>'}</div><footer class="hint">${dev()==='touch'?'':`<span>${dev()==='pad'?G.LS:key('&uarr;')+key('&darr;')} Scroll</span><span>${backCap()} Back</span>`}</footer></div>`,
  pause:()=>`<div class="pause"><header class="head"><h2>Paused</h2><p>The other clock did not stop.</p></header><nav class="list">${button('resume','Resume','main')}${button('restart','Start over')}${button('go:settings','Settings')}${button('go:help','How to ride')}${standalone()?'':button('full',fullLabel())}${button('quit','Quit to title')}</nav>${hint('Select','Resume')}</div>`,
  loading:()=>`<div class="loading"><header class="mark"><h1>Fall Line<sup>2.0</sup></h1><p><span>The Clock Is Still Running</span></p></header><div class="load"><b>0</b><div><i></i></div><small>Waxing the board</small></div></div>`,
  results:()=>resultPage()
 };
 function row([name,label,list]){
  const v=options[name];
  const body=list?`<output>${(list.find(q=>q[0]===v)||list[0])[1]}</output>`:`<output class="bar" style="--v:${clamp(v??.8)}">${Array.from({length:10},(_,i)=>`<i class="${i<Math.round((v??.8)*10)?'on':''}"></i>`).join('')}</output>`;
  return `<div class="row" data-nav data-opt="${name}" tabindex="-1" role="group" aria-label="${label}"><span>${label}</span><button type="button" tabindex="-1" data-step="-1" aria-label="${label} down">&#9664;</button>${body}<button type="button" tabindex="-1" data-step="1" aria-label="${label} up">&#9654;</button></div>`
 }
 function step(name,d,wrap=false){
  const s=settings.find(q=>q[0]===name),v=options[name];let to;
  if(!s[2]){to=Math.round(((v??.8)+d*.1)*10)/10;if(wrap&&to>1)to=0;to=clamp(to)}
  else{const i=Math.max(0,s[2].findIndex(q=>q[0]===v));to=s[2][(i+d+s[2].length)%s[2].length][0]}
  if(to===v)return;set(name,to);cue('move');if(name==='rumble'&&to)input?.rumble?.(0,.6,.6,220);
  const old=page.querySelector(`[data-opt="${name}"]`),on=old===node;old.outerHTML=row(s);if(on)select(page.querySelector(`[data-opt="${name}"]`));sync()
 }

 // ----------------------------------------------------------------- results
 const medalName=['','bronze','silver','gold'];
 const metal=(r,p)=>r.kind==='race'?(p.place<=3?medalName[4-p.place]:''):medalName[p.medal??r.medal??0]||'';
 const medalArt=m=>m?`<svg class="medal ${m}" viewBox="0 0 80 104" role="img" aria-label="${m} medal"><path d="M18 0h18l12 44H34zM62 0H44L32 44h14z" class="rib"/><circle cx="40" cy="68" r="33" class="rim"/><circle cx="40" cy="68" r="26" class="disc"/><path d="M20 80l13-20 7 9 6-11 14 22z" class="hill"/></svg>`:'';
 const stats=p=>[['Score',comma(p.score)],['Best trick',p.bestTrick?`${safe(p.bestTrick.name)} <em>+${comma(p.bestTrick.points)}</em>`:'None, on purpose'],['Tricks landed',p.tricks??0],['Top speed',Math.round((p.topSpeed||0)*MPH)+' mph'],['Longest air',(p.airBest||0).toFixed(1)+' s']];
 const table=p=>`<dl>${stats(p).map(s=>`<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('')}</dl>`;
 function resultPage(){
  const r=result||{},two=(r.perPlayer?.length||0)>1,free=r.kind==='free',tr=r.kind==='tricks';
  const nextLabel=after.nextLabel||(after.story?'Continue':'Next: '+kinds[nextKind(r.kind)]);
  const buttons=`<nav class="ends">${button('next',nextLabel,'main')}${button('retry','Ride it again')}${button('quit','Menu')}</nav>`;
  if(two){
   const [a,b]=r.perPlayer,lead=tr||free?(a.score===b.score?-1:a.score>b.score?0:1):(a.place<b.place?0:1);
   const title=after.title||(lead<0?'A tie. Nobody is happy.':`${safe((cast[r.perPlayer[lead].id]||{name:'Player '+(lead+1)}).name)} ${after.story?'got there first':'wins'}`);
   return `<div class="results duo"><header class="head"><h2>${title}</h2>${r.record?'<p class="record">New record</p>':''}</header><div class="pair">${r.perPlayer.map((p,i)=>`<section class="${i===lead?'lead':''}" style="--ink:${cast[p.id]?.ink||'#fff'}"><header><b>Player ${i+1}</b><span>${safe(cast[p.id]?.name||'')}</span>${medalArt(metal(r,p))}</header><div class="line">${free?'':`<strong>${p.place}<sup>${ordinal(p.place).toLowerCase()}</sup></strong>`}<output>${clockText(p.time)}</output></div>${table(p)}</section>`).join('')}</div>${buttons}</div>`
  }
  const m=metal(r,r),t=after.title||(free?'Home in one piece':'');
  return `<div class="results solo"><section class="place">${free?'<h2>Free Ride</h2>':`<strong>${r.place||'-'}<sup>${ordinal(r.place||0).toLowerCase()}</sup></strong><span>of ${r.of||6}</span>`}${medalArt(m)}</section>
   <section class="tell"><header><small>${kinds[r.kind]||'Race'}, ${levels[r.level||0][0]}</small>${r.record?'<b class="record">New record</b>':''}</header><div class="time"><canvas data-led="${clockText(r.time)}"></canvas></div><p>${safe(t||(tr?(m==='gold'?'The judges have run out of numbers.':'The judges conferred. Briefly.'):quips[r.place]||''))}</p>${table(r)}</section>${buttons}</div>`
 }
 const order=['race','tricks','free'],nextKind=k=>order[(order.indexOf(k)+1)%3]||'tricks';

 // -------------------------------------------------------------- navigation
 const pool=()=>[...page.querySelectorAll('[data-nav]')].filter(n=>!n.disabled&&n.getClientRects().length);
 function select(n,quiet=true){
  if(node===n)return;node?.classList.remove('nav');node=n||null;if(!n)return;
  n.classList.add('nav');n.focus?.({preventScroll:true});n.scrollIntoView?.({block:'nearest'});if(!quiet)cue('move')
 }
 function first(){const p=pool();return (screen==='title'&&p.find(n=>n.dataset.id===lastMode))||p.find(n=>n.classList.contains('last'))||p.find(n=>n.classList.contains('main'))||p.find(n=>n.classList.contains('chip')&&n.classList.contains('on'))||p.find(n=>!n.classList.contains('backBtn'))||p[0]}
 function move(dx,dy){
  const p=pool();if(!node||!p.includes(node)){select(first(),false);return}
  if(screen==='credits'&&dy){page.querySelector('.scroll').scrollBy({top:dy*90,behavior:'smooth'});return}
  if(node.dataset.opt&&dx){step(node.dataset.opt,dx);return}
  const a=node.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,cost=1e9;
  for(const n of p){
   if(n===node)continue;const b=n.getBoundingClientRect(),X=b.left+b.width/2-ax,Y=b.top+b.height/2-ay,along=dx?X*dx:Y*dy;if(along<4)continue;
   const gap=dx?Math.max(0,b.top-a.bottom,a.top-b.bottom):Math.max(0,b.left-a.right,a.left-b.right),q=along+gap*3.2+Math.abs(dx?Y:X)*.35;if(q<cost){cost=q;best=n}
  }
  if(best)select(best,false);
  else if(dy&&(screen==='title'||screen==='pause')){const e=p.filter(n=>Math.abs(n.getBoundingClientRect().left-a.left)<a.width);select(e[dy>0?0:e.length-1],false)}
 }
 function press(){if(!node||!node.isConnected){select(first());return}if(node.dataset.opt)step(node.dataset.opt,1,true);else act(node.dataset.act,node.dataset.id)}
 function back(){
  if(screen==='pause'){act('resume');return}
  if(screen==='title'||screen==='results'||screen==='loading')return;
  cue('back');const to=stack.pop()||(base==='game'?'pause':'title');draw(to)
 }
 function begin(level){set('level',level);const m=pick;cue('start');hide();actions.start?.({kind:m.id==='versus'?event:m.kind,story:m.story,two:m.two,level})}
 function act(name,id){
  if(!name)return;const go=name.startsWith('go:')?name.slice(3):'';
  if(go){cue('ok');stack.push(screen);if(go==='help')pages.tab=null;draw(go);return}
  if(name==='back'){back();return}
  if(name==='full'){full();return}
  if(name==='event'||name==='tab'){cue('move');if(name==='event')event=id;else pages.tab=id;draw(screen,`[data-act=${name}][data-id=${id}]`);return}
  if(name==='mode'){cue('ok');pick=modes.find(m=>m.id===id);lastMode=id;stack.push('title');draw('level');return}
  if(name==='start'){begin(+id);return}
  cue('ok');
  if(name==='resume'){hide();actions.resume?.()}
  else if(name==='restart'||name==='retry'){hide();(after.retry&&name==='retry'?after.retry:actions.restart)?.()}
  else if(name==='quit'){hide();actions.quit?.()}
  else if(name==='next'){const r=result||{},f=after.next;hide();if(f)f();else if(after.story)actions.quit?.();else actions.start?.({kind:nextKind(r.kind),story:false,two:(r.perPlayer?.length||0)>1,level:r.level??options.level??0})}
 }
 root.addEventListener('click',e=>{
  if(story){if(e.target.closest('.skip'))endScene();else if(e.target.closest('.fl-scene'))next();return}
  const s=e.target.closest('[data-step]');if(s){const r=s.closest('.row');select(r);step(r.dataset.opt,+s.dataset.step);return}
  const n=e.target.closest('[data-nav]');if(!n)return;select(n);if(n.dataset.opt)step(n.dataset.opt,1,true);else act(n.dataset.act,n.dataset.id)
 });
 root.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||story)return;pointer=true;const n=e.target.closest('[data-nav]');if(n&&n!==node)select(n)},{passive:true});
 root.addEventListener('focusin',e=>{const n=e.target.closest?.('[data-nav]');if(n&&n!==node)select(n)});

 function draw(name,keep){
  screen=name;page.innerHTML=pages[name]();page.dataset.name=name;root.dataset.screen=name;node=null;page.scrollTop=0;sync();
  if(!keep){page.classList.remove('enter');void page.offsetWidth;page.classList.add('enter')}
  const n=keep?page.querySelector(keep):first();if(n)select(n);if(dev()==='touch'&&n){n.classList.remove('nav')}
  if(name==='credits')loadCredits();lamps(true)
 }
 async function loadCredits(){
  if(credits)return;
  try{const r=await fetch(ASSET+'CREDITS.md');if(!r.ok)throw 0;credits=markdown(await r.text())}
  catch(_){if(screen==='credits')page.querySelector('.scroll').innerHTML='<p>The credits list is not here yet. Neither is Dutch.</p>';return}
  if(screen==='credits')page.querySelector('.scroll').innerHTML=credits
 }
 function markdown(t){
  const inline=s=>safe(s).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'$1 <u>$2</u>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'$1').replace(/\s*\u2014\s*/g,', ');
  return t.split(/\r?\n/).map(l=>{const h=l.match(/^#{1,6}\s+(.*)/);if(h)return `<h3>${inline(h[1])}</h3>`;if(/^\s*\|?[\s:|-]+\|?\s*$/.test(l))return '';if(/^\s*\|/.test(l))return `<p>${inline(l.replace(/^\s*\||\|\s*$/g,'').split('|').map(s=>s.trim()).filter(Boolean).join('. '))}</p>`;const b=l.match(/^\s*[-*]\s+(.*)/);return b?`<p class="li">${inline(b[1])}</p>`:`<p>${inline(l)}</p>`}).join('')
 }

 // ------------------------------------------------------------------- lamps
 function elapsed(){
  const d=new Date(),n=d.getTime();let y=d.getUTCFullYear()-1987,from=Date.UTC(1987+y,11,26,17,14);if(from>n)from=Date.UTC(1987+--y,11,26,17,14);
  const s=(n-from)/1000,days=Math.floor(s/86400),q=s-days*86400,p=v=>String(Math.floor(v)).padStart(2,'0');
  return [[String(y),'years'],[String(days).padStart(3,'0'),'days'],[p(q/3600)+':'+p(q/60%60)+':'+p(q%60)+'.'+Math.floor(q*10%10),'hours']]
 }
 let shownTick='';
 function lamps(force){
  const c=page.querySelector('.clock canvas');
  if(c){
   const parts=elapsed(),id=parts.map(p=>p[0]).join();if(force||id!==shownTick){
    shownTick=id;const w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio||1,2);if(w<4)return;
    if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
    const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
    const gap=.62,units=parts.reduce((s,p)=>s+ledWidth(p[0],1),0)+gap*2,H=Math.min(h*.66,(w-6)/(units+.12));let X=(w-units*H)/2;
    for(const [s,l] of parts){const pw=ledWidth(s,H);drawLED(x,s,X,H*.12,H);x.font='600 '+Math.max(10,H*.27)+'px "Barlow Condensed",sans-serif';x.fillStyle='#c98f86';x.textAlign='left';x.fillText(l.toUpperCase(),X,H*1.12+Math.max(12,H*.34));X+=pw+gap*H}
   }
  }
  if(force)for(const c of page.querySelectorAll('canvas[data-led]')){const s=c.dataset.led,w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio||1,2);c.width=w*d;c.height=h*d;const x=c.getContext('2d');x.scale(d,d);const H=Math.min(h*.76,w/(ledWidth(s,1)+.2));drawLED(x,s,H*.05,(h-H)/2,H)}
 }
 addEventListener('resize',()=>{if(screen)lamps(true)});

 // -------------------------------------------------------------------- snow
 const flakes=Array.from({length:70},(_,i)=>({x:Math.random(),y:Math.random(),z:.3+Math.random()*.7,p:i}));
 function flurry(dt){
  const show=!options.reduceMotion&&base==='title'&&!story;snow.hidden=!show;if(!show)return;
  const w=innerWidth,h=innerHeight;if(snow.width!==w||snow.height!==h){snow.width=w;snow.height=h}
  const x=snow.getContext('2d');x.clearRect(0,0,w,h);x.fillStyle='#fff';
  for(const f of flakes){f.y+=dt*(.03+.07*f.z);f.x-=dt*(.02+.035*f.z)+Math.sin(time*.8+f.p)*dt*.008;if(f.y>1.02){f.y=-.02;f.x=Math.random()*1.3}if(f.x<-.02)f.x+=1.04;x.globalAlpha=.18+.5*f.z*f.z;x.beginPath();x.arc(f.x*w,f.y*h,.6+f.z*f.z*2.4,0,7);x.fill()}
 }

 // ------------------------------------------------------------------- story
 const ours=new Set(['joss','gus']);
 const initials=n=>n.replace(/^Dr\.\s*/,'').replace(/ on the radio/,'').split(' ').map(q=>q[0]).join('').slice(0,2);
 function scene(lines,done){
  story={lines:lines||[],i:-1,done,full:'',shown:0,hold:0,place:''};screen=null;page.innerHTML='';node=null;
  scn.innerHTML=`<div class="place art"></div><div class="place shot"></div><div class="shade"></div>
   <figure class="who left"><img alt=""><div class="card"></div></figure><figure class="who right"><img alt=""><div class="card"></div></figure>
   <section class="say"><header><b></b><small></small></header><p aria-live="polite"></p><footer></footer></section>
   <button type="button" class="skip btn quiet"><span>Skip</span><i></i></button>`;
  scn.hidden=false;sync();
  const seen=new Set();for(const l of story.lines){const q=l.length>3?l.slice(1):l,k=q[0]+'-'+q[1];if(!seen.has(k)){seen.add(k);new Image().src=ASSET+'cast/'+k+'.webp'}}
  prompts();next()
 }
 function prompts(){const f=scn.querySelector('footer');if(f)f.innerHTML=dev()==='touch'?'<span>Tap to go on</span>':`<span>${dev()==='pad'?G.A:key('Space')} Next</span><span>${dev()==='pad'?G.B:key('Esc')} Hold to skip</span>`}
 function setting(p){
  if(!p||p===story.place)return;story.place=p;try{audio?.scene?.(p)}catch(_){}const art=scn.querySelector('.art'),shot=scn.querySelector('.shot');
  art.innerHTML=(views[p]||views.S)();shot.className='place shot';shot.style.backgroundImage='';photo(ASSET+'scene/'+p+'.webp',shot)
 }
 function portrait(fig,who,mood){
  const img=fig.querySelector('img'),card=fig.querySelector('.card'),c=cast[who]||{name:who,ink:'#fff'},fresh=fig.dataset.who!==who;
  fig.dataset.who=who;fig.style.setProperty('--ink',c.ink);
  if(fresh){fig.classList.remove('photo','in');void fig.offsetWidth;fig.classList.add('in');card.innerHTML=`<em>${initials(c.name)}</em>${c.bib?`<b>${c.bib}</b>`:'<b class="none">ALTA</b>'}<small>${safe(c.name)}</small>`}
  const tryOne=list=>{const src=list.shift();if(!src){fig.classList.remove('photo');img.removeAttribute('src');return}const t=new Image();t.onload=()=>{if(fig.dataset.who===who&&fig.dataset.want===want){img.src=src;fig.classList.add('photo')}};t.onerror=()=>tryOne(list);t.src=src};
  const want=fig.dataset.want=who+mood+story.i;tryOne([...new Set([mood,'calm'])].map(m=>ASSET+'cast/'+who+'-'+m+'.webp'));
  if(mood==='shock'&&!options.reduceMotion){fig.classList.remove('jolt');void fig.offsetWidth;fig.classList.add('jolt')}
 }
 function next(){
  const s=story;if(!s)return;const p=scn.querySelector('.say p');
  if(s.i>=0&&s.shown<s.full.length){s.shown=s.full.length;p.textContent=s.full;return}
  s.i++;if(s.i>=s.lines.length){endScene();return}
  let l=s.lines[s.i];if(l.length>3){setting(l[0]);l=l.slice(1)}else if(!s.place)setting('S');
  const [who,mood,line]=l,c=cast[who]||{name:who,role:''},left=ours.has(who),fig=scn.querySelector(left?'.left':'.right'),other=scn.querySelector(left?'.right':'.left');
  portrait(fig,who,mood||'calm');fig.classList.add('talk');other.classList.remove('talk');
  const say=scn.querySelector('.say');say.dataset.side=left?'left':'right';say.style.setProperty('--ink',c.ink||'#fff');say.querySelector('b').textContent=c.name;say.querySelector('small').textContent=c.role||'';
  s.full=line;s.shown=options.reduceMotion?line.length:0;p.innerHTML='';p.textContent=options.reduceMotion?line:'';if(s.i)cue('page')
 }
 function endScene(){const d=story?.done;story=null;scn.hidden=true;scn.innerHTML='';sync();d?.()}

 // ------------------------------------------------------------------ public
 function show(name,data){
  if(name==='pause')base='game',stack=[];
  if(name==='title')base='title',stack=[];
  if(name==='loading')base='title';
  if(name==='results'){results(data);return}
  if(story){story=null;scn.hidden=true;scn.innerHTML=''}
  draw(name)
 }
 function hide(){screen=null;page.innerHTML='';node=null;stack=[];sync()}
 function progress(p,text){
  if(screen!=='loading')show('loading');const l=page.querySelector('.load');l.querySelector('b').textContent=Math.round(clamp(p)*100);l.style.setProperty('--p',clamp(p));if(text)l.querySelector('small').textContent=text
 }
 // extra (optional): {story:true, title:'...', next:fn, nextLabel:'...', retry:fn}
 function results(r,extra){base='game';stack=[];result=r;after=extra||{story:!!r?.story};if(story){story=null;scn.hidden=true}draw('results')}
 function update(dt=.016,cmd=null){
  time+=dt;if(toastLeft>0&&(toastLeft-=dt)<=0)toastEl.hidden=true;
  if(cmd==='full')full();
  if(!screen&&!story)return;
  const d=dev();
  if(d!==lastDevice){lastDevice=d;root.dataset.device=d;if(story)prompts();else if(screen&&screen!=='loading'){const i=pool().indexOf(node),y=page.querySelector('.scroll')?.scrollTop;if(screen==='help')pages.tab=null;const s=screen;page.innerHTML=pages[s]();node=null;const n=pool()[i];if(n)select(n);if(y)page.querySelector('.scroll').scrollTop=y;lamps(true)}}
  if(story){
   const s=story;if(s.shown<s.full.length){s.shown=Math.min(s.full.length,s.shown+dt*72);scn.querySelector('.say p').textContent=s.full.slice(0,Math.floor(s.shown))}
   if(cmd==='ok'||cmd==='right')next();if(!story)return;
   const held=input?.held?input.held('back'):false;story.hold=held?story.hold+dt:Math.max(0,story.hold-dt*3);scn.querySelector('.skip').style.setProperty('--h',clamp(story.hold/.7));if(story.hold>=.7)endScene();return
  }
  if(cmd&&screen!=='loading'){
   if(cmd==='up')move(0,-1);else if(cmd==='down')move(0,1);else if(cmd==='left')move(-1,0);else if(cmd==='right')move(1,0);
   else if(cmd==='ok')press();else if(cmd==='back')back();
   else if(cmd==='pause'){if((screen==='title'||screen==='results')&&d==='pad')press();else back()}
  }
  if(screen){lamps(false);flurry(dt)}
 }
 return {live(on=true){root.classList.toggle('live',on)},show,hide,scene,progress,results,update,isOpen:()=>!!screen||!!story,screen:()=>story?'scene':screen}
}
