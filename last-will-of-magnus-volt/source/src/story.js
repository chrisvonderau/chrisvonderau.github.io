const blankWill=()=>({race:0,seals:{},mercy:0,level:-1,two:false,done:false,wins:0,met:false});
const will=Object.assign(blankWill(),local.get('will',{}));
const saveWill=()=>local.set('will',will);
const sealCount=()=>Object.values(will.seals).reduce((n,v)=>n+(v&1)+(v>>1&1)+(v>>2&1),0);
// Thirteen cars to begin with. Every wax seal hands over the keys to one more.
const starters=new Set([0,1,2,3,4,5,6,7,8,9,10,11,16]);
const gifts=[17,28,15,30,20,33,13,36,22,12,39,25,18,31,26,14,38,21,34,29,24,35,19,37,27,32,23];
const carOpen=i=>opt.allcars||starters.has(i)||gifts.indexOf(i)<sealCount();
const sealsFor=i=>gifts.indexOf(i)+1-sealCount();
const benchNames=['Easy','Standard','Expert'];
function humanList(two){return [{car:selectedCar()},...(two?[{car:finishCar(cars[opt.car2],opt.paint2)}]:[])]}
function storyPlan(i){
 const c=chapters[i],two=will.two;
 return {story:true,chapter:i,laps:c.laps,team:true,cheats:true,cheatRate:c.cheatRate,lesson:c.lesson&&!will.met,firstCheat:c.lesson&&!will.met?13:9,mercy:will.mercy,
   humans:humanList(two),ally:two?null:cars[heirs.marge.car],
   grid:c.heirs.map(h=>({heir:h,car:cars[heirs[h].car],muscle:h===c.boss?1.012:h==='seven'?1.006:1}))}
}
function quickPlan(){
 if(opt.mode===1)return null;
 const two=G.two,ally=!two&&opt.mate,pool=['cornelius','ottoline','twins','philippa','beau','seven',...(will.done?['magnus']:[])];
 for(let i=pool.length-1;i>0;i--){const j=floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 return {story:false,laps:tracks[opt.course].length>9000?2:3,team:two?opt.duo===1:ally,cheats:opt.cheat,humans:humanList(two),ally:ally?cars[heirs.marge.car]:null,mercy:0,firstCheat:9,
   grid:pool.slice(0,two||ally?4:5).map(h=>({heir:h,car:cars[heirs[h].car]}))}
}
// ---- spoken scenes
const Story={
 queue:null,index:0,typed:0,
 choices(){return !!$('#scene .deed button:not([hidden])')&&!el('deed').hidden},
 play(lines,back,song,done){
   this.queue=lines;this.index=-1;this.done=done;
   const s=el('scene');s.hidden=false;el('deed').hidden=true;el('talk').hidden=false;s.dataset.back='';
   this.back(back);audioEngine.theme(song);cleanInput();Nav.clear();changed=true;this.next(true)
 },
 back(b){const s=el('scene');if(s.dataset.back!==b){s.dataset.back=b;el('backdrop').style.backgroundImage='url("'+ASSET+'scene/'+(b==='G'?'garage':'office')+'.webp")'}},
 next(first=false){
   if(!this.queue)return;
   const txt=el('line');
   if(!first&&this.full&&txt.textContent.length<this.full.length){txt.textContent=this.full;clearInterval(this.timer);return}
   this.index++;Voice.hush();
   if(this.index>=this.queue.length){this.end();return}
   let row=this.queue[this.index];
   if(row[0]==='G'||row[0]==='O'){this.back(row[0]);row=row.slice(1)}
   const [who,mood,line,cue]=row,h=heirs[who]||{dell:{name:'Dell Pruitt',role:'Attorney at law, technically'},prudence:{name:'Prudence Thistlewood, Esq.',role:'Executor'}}[who];
   const mine=who==='dell'||who==='marge',side=mine?'left':'right',other=mine?'right':'left',img=el(side+'Face');
   if(img.dataset.who!==who){img.classList.remove('enter');void img.offsetWidth;img.classList.add('enter')}
   img.dataset.who=who;img.classList.toggle('flip',!mine&&who!=='seven');img.onerror=()=>{img.onerror=null;img.src=ASSET+'cast/'+who+'-calm.webp'};img.src=ASSET+'cast/'+who+'-'+mood+'.webp';img.hidden=false;img.classList.add('talking');el(other+'Face').classList.remove('talking');
   if(mood==='shock'){img.classList.remove('jolt');void img.offsetWidth;img.classList.add('jolt')}
   el('speaker').textContent=h.full||h.name;el('speakerRole').textContent=h.role||'';el('talk').dataset.side=side;
   if(cue)audioEngine.sample(cue,.9);
   this.full=line;txt.textContent='';clearInterval(this.timer);
   // Captions keep pace with the voice. Without one they type at the old speed.
   const spoken=Voice.say(who,line),step=spoken?max(14,spoken*820/line.length):11;let n=0;
   for(const q of this.queue.slice(this.index+1,this.index+3)){const l=q[0]==='G'||q[0]==='O'?q.slice(1):q;Voice.ready(l[0],l[2])}
   if(opt.calm){txt.textContent=line}else{const t0=performance.now();this.timer=setInterval(()=>{n=floor((performance.now()-t0)/step)+1;txt.textContent=line.slice(0,n);if(n>=line.length)clearInterval(this.timer)},22)}
   if(this.index)audioEngine.sample('tick',.25)
 },
 skip(){if(this.choices()){if(this.leave)this.leave();return}if(this.queue)this.end()},
 end(){clearInterval(this.timer);Voice.hush();this.queue=null;this.full='';const d=this.done;this.done=null;for(const s of ['left','right']){const f=el(s+'Face');f.classList.remove('talking')}d?.()},
 // a parchment with something to sign
 deed(html,back,song,leave,cls=''){
   const s=el('scene');s.hidden=false;this.queue=null;this.leave=leave;el('talk').hidden=true;
   for(const x of ['left','right'])el(x+'Face').hidden=true;
   this.back(back);audioEngine.theme(song);
   const d=el('deed');d.hidden=false;d.className='deed '+cls;d.innerHTML=html;Nav.clear();
   if(pads.count)Nav.ensure()
 },
 close(){Voice.hush();el('scene').hidden=true;el('deed').hidden=true;this.leave=null;Nav.clear();changed=true}
};
const sealImg=(on,label)=>`<span class="wax ${on?'on':''}"><img src="${ASSET}props/seal.webp" alt=""><small>${label}</small></span>`;
function goalText(c){return c.goal.label}
function needText(c){
 const n=c.need[will.level];
 return c.boss?'Beat '+heirs[c.boss].full+(n>1&&n<4?' and finish in the top '+n:n===1?' and win the race':''):n===1?'Win the race':'Finish in the top '+n+' of 5'
}
function startStory(two){
 will.two=two;G.two=two;
 if(will.level<0||will.done&&will.race>=9){pickLevel(two);return}
 saveWill();enterChapter()
}
function pickLevel(two){
 const rows=[['Easy','Steering, gas and drifting are helped along. The heirs are polite cheats. You will see the ending.'],['Standard','You drift for yourself. The heirs mean it.'],['Expert','Fast heirs, tiny windows, no mercy. For people who read page ninety.']];
 Story.deed(`<h2>Choose your bench</h2><p class="fine">You can change this between races.</p><div class="benches">${rows.map((r,i)=>`<button data-act="bench" data-id="${i}" class="${i===max(0,will.level)?'active':''}"><strong>${r[0]}</strong><span>${r[1]}</span></button>`).join('')}</div>`,'O','will',()=>{Story.close();showTitle()},'pick')
}
function chooseBench(i){
 const fresh=will.level<0||will.done&&will.race>=9;
 will.level=i;if(fresh)Object.assign(will,{race:0,mercy:0,met:false,intro:false});
 saveWill();Story.close();enterChapter()
}
function enterChapter(){
 el('title').hidden=true;
 if(!will.intro){Story.play(prologue,'G','will',()=>{will.intro=true;saveWill();clauseSheet()});return}
 clauseSheet()
}
const chapterNow=()=>G.replay??min(8,will.race);
function clauseSheet(){
 const i=chapterNow(),c=chapters[i],got=will.seals[i]||0;
 opt.course=c.track;G.reverse=false;
 const cast=c.heirs.map(h=>`<span class="rival" style="--ink:${paintHex(heirs[h].ink)}"><i><img src="${ASSET}face/${h}-calm.webp" alt=""></i><b>${heirs[h].name}</b><small>${heirs[h].cheat||'Does not cheat'}</small></span>`).join('');
 Story.deed(`<header><small>${will.mercy?'APPEAL NO. '+will.mercy+'. THE HEIRS HAVE BEEN ASKED TO SLOW DOWN.':'THE LAST WILL OF MAGNUS VOLT'}</small><h2>${c.title}</h2></header>
  <blockquote>${c.text}</blockquote>
  <div class="terms"><div><small>TO PASS</small><b>${needText(c)}</b></div><div><small>FOR AN EXTRA SEAL</small><b>${goalText(c)}</b></div><div><small>THE ROAD</small><b>${tracks[c.track].name}, ${c.laps} laps</b></div></div>
  <div class="rivals">${cast}</div>
  <div class="waxes">${sealImg(got&1,'Passed')}${sealImg(got&2,'Clause')}${sealImg(got&4,'First')}</div>
  <div class="deedButtons"><button data-act="storyGo" class="hot">${will.mercy?'File the appeal':'To the starting line'}</button><button data-act="storyCar" class="minor">Car: ${selectedCar().cn}</button><button data-act="storyLevel" class="minor">${benchNames[will.level]}</button><button data-act="storyExit" class="minor">Back</button></div>`,'O','will',()=>{Story.close();showTitle()},'clause');
 audioEngine.sample('paper',.6)
}
function storyGo(){
 const at=chapterNow(),c=chapters[at];
 const go=()=>{Story.close();G.plan=storyPlan(at);opt.mode=0;start()};
 if(will.mercy||will.seen===at){go();return}
 will.seen=at;saveWill();el('deed').hidden=true;Story.play(c.pre,'O','will',go)
}
// Who beat whom, and did anybody read the clause?
function judge(r){
 const i=r.plan.chapter,c=chapters[i],rows=r.result.rows,team=rows.filter(q=>q.player>=0),best=team[0];
 const place=1+rows.filter(q=>q.heir&&!q.ally&&q.net<best.net).length;
 const boss=c.boss&&rows.find(q=>q.heir===c.boss);
 const pass=place<=c.need[will.level]&&(!boss||best.net<boss.net);
 const V=r.views,sum=f=>V.reduce((n,v)=>n+f(v),0),top=f=>max(...V.map(f)),g=c.goal;
 const got={style:sum(v=>v.a.style),clean:sum(v=>v.a.saves),saved:sum(v=>v.a.saved),prejudice:sum(v=>v.law.prejudice),peak:top(v=>v.a.peak*3.6),loops:sum(v=>v.a.loopHits),record:top(v=>v.a.record),perfect:sum(v=>v.perfectCount||0),sustained:sum(v=>v.law.sustained)}[g.kind];
 const clause=g.kind==='clean'?got===0:got>=g.n-1e-6;
 return {i,c,place,pass,clause,first:place===1&&(!boss||best.net<boss.net),got,sustained:sum(v=>v.law.sustained),prejudice:sum(v=>v.law.prejudice),streak:top(v=>v.law.best),boss}
}
function verdictSheet(){
 const r=G.race,j=judge(r),old=will.seals[j.i]||0;
 const now=j.pass?old|1|(j.clause?2:0)|(j.first?4:0):old,before=sealCount();
 will.seals[j.i]=now;const fresh=sealCount()-before,keys=gifts.slice(before,before+fresh);
 will.met=will.met||j.sustained>0;
 if(j.pass){will.mercy=0;will.race=min(9,max(will.race,j.i+1));if(j.i===8)will.done=true}else will.mercy=min(7,will.mercy+1);
 will.last=j.i;saveWill();
 const unit={style:v=>v.toFixed(0)+' s drifting',clean:v=>v?v+(v===1?' tumble':' tumbles'):'Never left the road',saved:v=>round(v)+' m saved',prejudice:v=>v+' with prejudice',peak:v=>mph(v)+' mph',loops:v=>v+' lights',record:v=>v.toFixed(1)+' s chain',perfect:v=>v+' perfect',sustained:v=>v+' sustained'}[j.c.goal.kind];
 home();
 el('title').hidden=true;
 Story.deed(`<header><small>${j.c.title.toUpperCase()}</small><h2>${j.pass?j.first?'Sustained. In first place.':'Clause satisfied':'Mistrial'}</h2></header>
  <div class="terms"><div><small>FINISHED</small><b>${ordinal(j.place)} of 5</b></div><div><small>${goalText(j.c)}</small><b>${unit(j.got)}${j.clause?' ✓':''}</b></div><div><small>OBJECTIONS WON</small><b>${j.sustained}${j.streak>2?', '+j.streak+' in a row':''}</b></div></div>
  <div class="waxes big">${sealImg(now&1,'Passed')}${sealImg(now&2,'Clause')}${sealImg(now&4,'First')}</div>
  ${keys.length?`<p class="keys">New in the garage: <b>${keys.map(k=>cars[k].cn).join(', ')}</b></p>`:''}
  <div class="deedButtons"><button data-act="storyOn" class="hot">Continue</button></div>`,'O','will',()=>storyOn(),'clause verdict');
 audioEngine.sample(j.pass?'stingwin':'stinglose',.8);if(fresh)setTimeout(()=>audioEngine.sample('seal',.9),500);
 G.verdict=j
}
function storyOn(){
 const j=G.verdict;if(!j)return clauseSheet();
 G.verdict=null;el('deed').hidden=true;
 if(j.pass)G.replay=null;
 if(!j.pass)Story.play(mistrials[(will.mercy-1)%mistrials.length],'O','will',clauseSheet);
 else if(j.i===8)Story.play(epilogue,'O','finale',credits);
 else Story.play(j.c.win,'O','will',clauseSheet)
}
function credits(){
 const n=sealCount();
 Story.deed(`<header><small>THE LAST WILL OF MAGNUS VOLT</small><h2>Case closed</h2></header><blockquote>${n>=27?'All twenty-seven seals. Magnus has asked you to stop, as he is running out of wax.':'You hold '+n+' of 27 seals. The rest are still on file, if you care to appeal.'}</blockquote>
  <div class="terms"><div><small>DELL PRUITT</small><b>Has a client</b></div><div><small>MARGE OKAFOR</small><b>Has a copier</b></div><div><small>MAGNUS VOLT</small><b>Has opened his mail</b></div></div>
  <p class="fine">Built for Vonderau Games on Volt 4WD by Wang Sir · Sean (MIT). Music, art and sound credits are in the credits file. Every person here is invented, especially the living ones.</p>
  <div class="deedButtons"><button data-act="caseFile" class="hot">Case file</button><button data-act="storyExit" class="minor">Title</button></div>`,'O','finale',()=>{Story.close();showTitle()},'clause')
}
function caseFile(){
 const rows=chapters.map((c,i)=>{const s=will.seals[i]||0,open=i<=will.race;return `<button data-act="chapter" data-id="${i}" ${open?'':'disabled'}><b>${i+1}</b><span><strong>${open?tracks[c.track].name:'Sealed'}</strong><small>${open?goalText(c):'Win the race before it'}</small></span><i class="${s&1?'on':''}"></i><i class="${s&2?'on':''}"></i><i class="${s&4?'on':''}"></i></button>`}).join('');
 Story.deed(`<header><small>CASE FILE</small><h2>${sealCount()} of 27 seals</h2></header><p class="fine">Seals, left to right: passed, clause, first place. Each new seal opens a car.</p><div class="docket">${rows}</div><div class="deedButtons"><button data-act="storyExit" class="hot">Back</button><button data-act="resetWill" class="minor">Start over</button></div>`,'O','menu',()=>{Story.close();showTitle()},'file')
}
function showTitle(){
 G.verdict=null;G.plan=null;G.replay=null;
 if(G.screen!=='home')home();
 el('title').hidden=false;el('garage').hidden=true;
 const n=min(9,will.race+1),going=will.level>=0&&will.intro&&!will.done;
 el('titleStory').querySelector('small').textContent=will.done?'Replay it, or chase the last seals':going?'Continue at race '+n+' of 9':'Start here. Easy, Standard or Expert';
 el('titleDuo').querySelector('small').textContent='Dell and Marge, split screen';
 el('titleSeals').textContent=sealCount()+' / 27 seals';
 el('titleDaily').textContent=dailyNote();
 audioEngine.theme('menu');Nav.clear();if(pads.count)Nav.ensure();changed=true
}
function quickGarage(two){
 G.two=two;G.plan=null;el('title').hidden=true;el('garage').hidden=false;
 if(two&&opt.mode===1)opt.mode=0;
 updateGarage();Nav.clear();changed=true
}
function mateLabel(){
 const b=el('mateChoice');if(!b)return;
 b.hidden=opt.mode===1;
 b.querySelector('small').textContent=G.two?'PLAYER 2':'TEAMMATE';
 b.querySelector('strong').textContent=G.two?cars[opt.car2].cn:opt.mate?'Marge':'None';
 b.querySelector('span').textContent=G.two?(opt.duo?'On your side':'Against you'):opt.mate?'Computer partner':'Every heir for himself'
}
function mateSheet(){
 const two=G.two;
 modal('mate',two?'Player 2':'Teammate',two?'CAR AND SIDES':'COMPUTER PARTNER',
  (two?`<div class="setting"><div><strong>Sides</strong><small>Race each other, or work together against the heirs</small></div><div class="choiceSet">${['Versus','Same team'].map((s,i)=>`<button data-act="duo" data-id="${i}" class="${opt.duo===i?'on':''}">${s}</button>`).join('')}</div></div>
   <div class="carGrid">${cars.filter(c=>carOpen(c.id)).map(c=>`<button class="carCard ${c.id===opt.car2?'active':''}" data-act="car2" data-id="${c.id}"><img alt="" src="${photo(c.id)}"><strong><small>${c.no}</small>${c.cn}</strong>${c.id===opt.car2?ok:''}</button>`).join('')}</div>`:
  `<div class="setting"><div><strong>Marge rides along</strong><small>She runs just ahead so you can use her draft, and sometimes objects for you</small></div><button class="toggle ${opt.mate?'on':''}" role="switch" aria-checked="${opt.mate}" data-act="mateToggle"></button></div>`)+
  `<div class="setting"><div><strong>Heirs cheat</strong><small>Turn off for a clean race without objections</small></div><button class="toggle ${opt.cheat?'on':''}" role="switch" aria-checked="${opt.cheat}" data-act="cheatToggle"></button></div>`,two?'wide':'')
}

// Today's hearing: one road, one borrowed car, the same for everybody that day.
const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function dailyCard(){
 const g=rng(today()*7+13);g();g();
 return {course:floor(g()*9),car:floor(g()*cars.length),reverse:g()<.35,heirs:['cornelius','ottoline','twins','philippa','beau','seven'].map(h=>[g(),h]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(v=>v[1])}
}
function dailyPlan(){
 const c=G.daily;
 return {story:false,daily:true,laps:tracks[c.course].length>9000?1:2,team:false,cheats:true,humans:[{car:cars[c.car]}],ally:null,mercy:0,firstCheat:8,grid:c.heirs.map(h=>({heir:h,car:cars[heirs[h].car]}))}
}
function dailyStart(){
 if(!G.daily){G.kept={car:opt.car,paint:opt.paint,course:opt.course,mode:opt.mode,reverse:G.reverse};G.daily=dailyCard()}
 const c=G.daily;Object.assign(opt,{car:c.car,paint:0,course:c.course,mode:0});G.reverse=c.reverse;G.two=false;G.plan=null;el('title').hidden=true;updateGarage(true);start()
}
function dailyEnd(){
 if(!G.kept)return;
 const {reverse,...rest}=G.kept;Object.assign(opt,rest);G.reverse=reverse;G.kept=G.daily=null;updateGarage(true)
}
function dailySave(r){
 const d=local.get('daily',{})||{},k=today(),t=r.result.net;
 if(!d.best||d.day!==k){const y=new Date(Date.now()-864e5),yk=y.getFullYear()*10000+(y.getMonth()+1)*100+y.getDate();d.streak=d.day===yk?(d.streak||0)+1:1;d.best=t;r.result.newBest=true}
 else{r.result.newBest=t<d.best;d.best=min(d.best,t)}
 d.day=k;local.set('daily',d)
}
function dailyNote(){
 const d=local.get('daily',{})||{},c=dailyCard(),name=tracks[c.course].name;
 return d.day===today()?name+' · best '+clockSmall(d.best)+(d.streak>1?' · '+d.streak+' days running':''):name+' in the '+cars[c.car].cn
}

function creditsSheet(){
 const mac=Object.values(songs).filter(s=>/MacLeod/.test(s.author||'')).map(s=>'"'+s.title+'" Kevin MacLeod (incompetech.com)').join('<br>');
 const free=Object.values(songs).filter(s=>s.author&&!/MacLeod/.test(s.author)).map(s=>'"'+s.title+'" '+s.author).join('<br>');
 const line=(t,b)=>`<article><b>${t}</b><p>${b}</p></article>`;
 modal('credits','Credits','WITH THANKS','<div class="helpGrid">'+
  line('Built on','Volt 4WD by Wang Sir · Sean, MIT License. The cars, circuits and graphics engine come from that remarkable open-source game.<br>github.com/Xzhisan/volt-4wd')+
  line('Music',mac+'<br>Licensed under Creative Commons: By Attribution 4.0 License<br>http://creativecommons.org/licenses/by/4.0/')+
  line('More music, CC0',free)+
  line('Cast','Characters built from the Microsoft Rocketbox avatars (MIT). Sets and props use Poly Haven models and light (CC0).')+
  line('Sound','Kenney, OpenGameArt, SoundKit and freesound.org recordists, all CC0.')+
  line('Fine print','Every person here is invented, especially the living ones. Nothing in this game is legal advice. File early.')+'</div>','mid')
}
