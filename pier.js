'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('pier1.'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('pier1.'+k,JSON.stringify(v));return true}catch{return false}}
const all=catalog.filter(g=>g.cat!='vault').sort((a,b)=>(Date.parse(b.updated)||0)-(Date.parse(a.updated)||0)), by=id=>catalog.find(g=>g.slug===id)
const clips={'hat-trick-havoc':'hockey','wrightsville-surf-3-0':'surf','wingsuit-beyond-the-summit':'wings','hoop-havoc':'hoop','reverse-bowling':'reverse','ice-fishing-havoc-2-0':'ice','redline-and-rust':'race','pin-havoc':'pins','racquetball-havoc':'racquet'}
const latest=all.filter(g=>Number.isFinite(Date.parse(g.updated))).slice(0,20)
const releaseDate=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'America/New_York'})
const cats={all:'All games',latest:'Fresh on the Pier',recent:'Recently opened',saved:'Favorites',sports:'Sports',action:'Action',racing:'Racing',adventure:'Adventure',party:'Party',strategy:'Strategy',shooters:'Shooters',puzzles:'Puzzles',family:'Family',vault:'Vault'}
const sport=g=>/hat-trick|hoop-havoc|pin-havoc|bowling|gridiron|hustler|fishing|lacrosse|racquetball|fall-line|wrightsville-surf|byrnes-pool/.test(g.slug)
const title=g=>g.name===g.name.toUpperCase()?g.name.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()):g.name
const panel=$('#panel'), chat=$('#chat'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let filter='all',favorites=read('favorites',[]),recent=read('recent',[]),timer
function notify(s){$('#notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',2300)}
function modal(s){panel.removeAttribute("aria-labelledby");if(chat.open)chat.close();for(const v of $$('video'))v.pause();panel.innerHTML='<button data-close aria-label="Close">×</button>'+s;if(!panel.open)panel.showModal();panel.scrollTop=0}
function closeModal(){panel.close();panel.innerHTML=''}
panel.addEventListener('close',()=>{if(!panel.open)panel.innerHTML=''})
for(const d of [panel,chat])d.addEventListener('click',e=>{if(e.target.closest('[data-close]'))d.close();else if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})
for(let i=0;i<37;i++){const s=document.createElement('i');s.className='twinkle';s.style.cssText='left:'+(3+94*Math.random())+'%;top:'+(2+Math.random()*61)+'%;animation-delay:-'+Math.random()*8+'s;animation-duration:'+(1.3+Math.random()*2.1)+'s';$('#spark').append(s)}
$('#slogan').textContent=all.length+' games. One pier. No quarters required.'
function media(g,big=false){let c=clips[g.slug];return '<span class="media"><img '+(big?'':'loading="lazy"')+' alt="" src="'+esc(g.slug==='hoop-havoc'?'art/hoop.jpg':g.cover)+'">'+(c?'<video playsinline muted loop preload="none" data-clip="clips/'+c+'.mp4"></video>':'')+'</span>'}
function beginClip(el,force=false){let v=el?.querySelector('video');if(!v||reduce&&!force)return;for(let a of $$('video'))if(a!==v){a.pause();a.classList.remove('running')}if(!v.getAttribute('src'))v.src=v.dataset.clip;v.muted=true;v.play().then(()=>{if(!v.paused)v.classList.add('running')}).catch(()=>{})}
function endClip(el){let v=el.querySelector('video');if(v){v.pause();v.classList.remove('running')}}
function card(g,dated=false){
 const debut=g.debutAt===g.updated
 const label=!dated?'':debut?'<button class="badge release debut" data-intro="'+esc(g.slug)+'" aria-haspopup="dialog" aria-label="New — about '+esc(title(g))+' and how to play" title="About this game and how to play">NEW</button>':
  '<button class="badge release upgrade" data-notes="'+esc(g.slug)+'" aria-haspopup="dialog" aria-label="Updated — what’s new in '+esc(title(g))+'?" title="See what changed">UPDATED</button>'
 const stamp=dated?' · <time datetime="'+esc(g.updated)+'">'+releaseDate.format(new Date(g.updated))+'</time>':''
 const saved=favorites.includes(g.slug),clip=clips[g.slug];return '<article class="card"><button data-game="'+g.slug+'">'+media(g)+(clip?'<span class="badge'+(dated?' belowRelease':'')+'">▶ Preview</span>':'')+'<span class="caption"><b>'+esc(title(g))+'</b><small>'+esc(g.cat==='vault'?'Vault':sport(g)?'Sports':cats[g.cat]||g.cat)+stamp+'</small></span></button>'+label+'<button aria-pressed="'+saved+'" aria-label="Favorite '+esc(title(g))+'" class="heart '+(saved?'on':'')+'" data-fav="'+g.slug+'">'+(saved?'♥':'♡')+'</button></article>'}
function cards(el,gs){el.innerHTML=gs.map(g=>card(g,el.id==='latestStrip'||(el.id==='grid'&&filter==='latest'))).join('');el.querySelectorAll('.card').forEach(a=>{a.onpointerenter=e=>{if(e.pointerType!=='touch')beginClip(a)};a.onpointerleave=()=>endClip(a);a.onfocusin=()=>beginClip(a);a.onfocusout=()=>endClip(a)})}
cards($('#latestStrip'),latest)
$('#seeLatest').textContent='See all '+latest.length
cards($('#strip'),all.filter(g=>clips[g.slug]))
if(reduce||matchMedia('(hover:none)').matches)$('#hint').textContent='Open a card to preview'
function wireShelf(s,prev,next,paged=false){
 for(const [button,d] of [[prev,-1],[next,1]])button.onclick=()=>{
  const gap=parseFloat(getComputedStyle(s).gap)
  const stride=s.firstElementChild.offsetWidth+gap
  const count=paged?Math.max(1,Math.floor((s.clientWidth+gap)/stride)):1
  let pos=s.scrollLeft+d*stride*count
  if(d===1&&s.scrollLeft+s.clientWidth>=s.scrollWidth-5)pos=0
  if(d===-1&&s.scrollLeft<5)pos=s.scrollWidth
  s.scrollTo({left:pos,behavior:reduce?'instant':'smooth'})
 }
}
wireShelf($('#latestStrip'),$('#olderBack'),$('#olderNext'),true)
wireShelf($('#strip'),$('#prev'),$('#next'))
function paint(){
 const q=$('#search').value.toLowerCase().trim().split(/\s+/)
 let gs=filter==='vault'?catalog.filter(g=>g.cat==='vault'):filter==='saved'?favorites.map(by).filter(Boolean):filter==='recent'?recent.map(by).filter(Boolean):filter==='all'?all:filter==='latest'?latest:all.filter(g=>filter==='sports'?sport(g)||g.cat==='sports':g.cat===filter)
 gs=gs.filter(g=>q.every(t=>(g.name+' '+g.blurb+' '+g.tags+' '+g.slug).toLowerCase().includes(t)))
 $('#libname').textContent=cats[filter]+' · '+gs.length
 $('#tabs').innerHTML=Object.entries(cats).map(([id,t])=>'<button class="chip '+(filter===id?'active':'')+'" aria-pressed="'+(filter===id)+'" data-tab="'+id+'">'+t+'</button>').join('')
 cards($('#grid'),gs)
 if(!gs.length)$('#grid').innerHTML='<p style="grid-column:1/-1">'+(filter==='saved'?'Tap a heart on any game to save it here.':filter==='recent'?'Games you launch will show up here.':'No matches on this shelf. Try a different search or shelf.')+'</p>'
}
function go(k){filter=k;$('#search').value='';paint();$('#library').scrollIntoView()}
$('#search').oninput=paint;$('#find').onclick=()=>{go('all');$('#search').focus({preventScroll:true})}
function play(g,label='Play now ↗'){return '<a class="yellow" data-launch="'+g.slug+'" href="'+esc(g.href)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>'}
function showIntro(g){
 const steps=g.howToPlay||'Open Full controls for the objective and your first moves with Captain Snacks.'
 modal('<div class="inner releaseNotes debutIntro"><small>New on the Pier · '+releaseDate.format(new Date(g.updated))+'</small>'+
  '<h2 id="introTitle">'+esc(title(g))+'</h2><p>'+esc(g.intro||g.blurb)+'</p>'+
  '<h3>How to play</h3><p>'+esc(steps)+'</p>'+
  '<div class="actions">'+play(g)+'<button class="plain" data-guide="'+esc(g.slug)+'">Full controls</button></div></div>')
 panel.setAttribute('aria-labelledby','introTitle')
}
function showNotes(g){
 const notes=g.changesAt===g.updated && typeof g.changes==='string' && g.changes.trim()
 const text=notes||'Release notes for this version haven’t been posted yet.'
 modal('<div class="inner releaseNotes"><small>What’s new · '+releaseDate.format(new Date(g.updated))+'</small>'+
  '<h2 id="notesTitle">'+esc(title(g))+'</h2><p>'+esc(text)+'</p>'+
  '<div class="actions">'+play(g)+'<button class="plain" data-game="'+esc(g.slug)+'">Game details</button></div></div>')
 panel.setAttribute('aria-labelledby','notesTitle')
}
function detail(g){modal('<div class="detail">'+media(g,true)+'<div class="inner"><small>'+esc(cats[g.cat]||g.cat)+'</small><h2>'+esc(title(g))+'</h2><p>'+esc(g.blurb)+'</p><div class="actions">'+play(g)+(g.cat==='vault'?'':'<button class="plain" data-guide="'+g.slug+'">How to play</button>')+(clips[g.slug]?'<button class="plain" id="toggleClip">Play preview</button>':'')+'<button class="plain" data-ask="'+g.slug+'">Ask Snacks</button></div></div></div>')
 let v=panel.querySelector('video');if(v){v.onplaying=()=>$('#toggleClip')&&($('#toggleClip').textContent='Pause clip');v.onpause=()=>$('#toggleClip')&&($('#toggleClip').textContent='Play preview');$('#toggleClip').onclick=()=>v.paused?beginClip(panel,true):v.pause();beginClip(panel)}}
$('#random').onclick=()=>detail(all[Math.floor(Math.random()*all.length)])
document.addEventListener('click',e=>{
 let b=e.target.closest('button,a');if(!b)return;let d=b.dataset
 if(d.launch){recent=[d.launch,...recent.filter(x=>x!==d.launch)].slice(0,16);save('recent',recent);if(filter==='recent')paint()}
 if(d.go)go(d.go)
 if(d.tab){filter=d.tab;paint();$('#tabs [data-tab="'+filter+'"]').focus({preventScroll:true})}
 if(d.fav){let id=d.fav,s=favorites.includes(id);favorites=s?favorites.filter(i=>i!==id):[id,...favorites];save('favorites',favorites);$$('[data-fav="'+id+'"]').forEach(n=>{n.textContent=s?'♡':'♥';n.classList.toggle('on',!s);n.setAttribute('aria-pressed',!s)});if(filter==='saved')paint();notify(s?'Removed from favorites':'Saved to favorites')}
 if(d.guide)showGuide(by(d.guide))
 if(d.intro)showIntro(by(d.intro))
 if(d.notes)showNotes(by(d.notes))
 if(d.game)detail(by(d.game))
 if('ask'in d)openChat(d.ask)
 if('night'in d)night()
})
paint()
let turns=[],busy=false
function message(t,user=false){const p=document.createElement('p');p.className=user?'user':'';p.textContent=t;$('#messages').append(p);bottom();return p}
function bottom(){let m=$('#messages');m.scrollTop=m.scrollHeight}
function hello(){$('#messages').innerHTML='';message("Ahoy! I'm Captain Snacks. Tell me who's playing, what you like, and how many controllers you've got. I accept tips in fries.")}
hello()
async function status(){let ready=false;try{ready=(await (await fetch('https://captain-snacks.nclaw98.workers.dev/status')).json()).ready}catch{}$('#aiStatus').textContent=ready?'● Cloudflare AI':location.protocol==='file:'?'Run Open Play Pier.command':'Catalog mode';return ready}
function openChat(slug){for(const v of $$('video'))v.pause();if(panel.open)closeModal();if(!chat.open)chat.showModal();snacks.open();status();$('#question').focus();if(slug)$('#question').value='Tell me about '+by(slug).name+'. ';bottom()}
$('#clear').onclick=()=>{if(!busy){turns=[];snacks.reset();hello();$('#question').value=''}}
let guideCache,guideTime=0
async function showGuide(g){
 if(busy){notify('Wait for the current reply, then try again.');return}
 openChat()
 $('#question').value=''
 busy=true;$('#send').disabled=$('#clear').disabled=true
 const q='How do I play '+g.name+'?'
 message(q,true)
 const m=message('Checking the pier…')
 snacks.thinking()
 let tip=''
 try{
  if(!guideCache||Date.now()-guideTime>120000){
   const r=await fetch('/snacks-guides.json?pier='+Math.floor(Date.now()/120000))
   if(!r.ok)throw Error()
   guideCache=await r.json();guideTime=Date.now()
  }
  const row=guideCache[g.slug]
  if(row&&row.name===g.name&&row.updated===(g.updated??null)&&new URL(row.href,location.href).href===new URL(g.href,location.href).href)tip=row.tips
 }catch{}
 if(g.controls||g.howToPlay)tip=[g.howToPlay||g.blurb,g.controls||tip.replace(/^[^\n]+\n(?=Keyboard \/ mouse: )/,'')].filter(Boolean).join('\n')
 if(!/^.+\nKeyboard \/ mouse: .+\nXbox: .+\nTouch: .+$/s.test(tip))tip=tip.replace(/\s*\n\s*/g,' ')
 if(!tip)tip=g.blurb+' Full controls aren’t available for this edition yet.'
 const [goal,...inputs]=tip.split('\n')
 const heading=title(g)+'\n'
 const answer=heading+goal
 m.textContent=answer
 snacks.answer(answer,q)
 turns=turns.concat({role:'user',content:q},{role:'assistant',content:answer}).slice(-6)
 const details=document.createElement('p')
 details.hidden=true
 const keys=document.createElement('div')
 keys.style.cssText='display:flex;flex-wrap:wrap;gap:6px'
 for(const line of inputs){
  const btn=document.createElement('button')
  btn.textContent=line.split(':')[0]
  btn.setAttribute('aria-pressed','false')
  btn.onclick=()=>{
   if(busy)return
   for(const other of keys.children){other.style.background='';other.setAttribute('aria-pressed','false')}
   btn.setAttribute('aria-pressed','true');btn.style.background='#304a68'
   details.hidden=false;details.textContent=line
   snacks.answer(line,btn.textContent)
   turns=turns.concat({role:'user',content:btn.textContent+' controls for '+g.name},{role:'assistant',content:line}).slice(-6)
   details.scrollIntoView({block:'nearest'})
  }
  keys.append(btn)
 }
 const start=document.createElement('a')
 start.href=g.href;start.textContent='▶ Play '+title(g);start.dataset.launch=g.slug
 start.className='yellow';start.target='_blank';start.rel='noopener noreferrer'
 start.style.cssText='display:inline-block;margin:4px 0 16px'
 $('#messages').append(keys,details,start)
 busy=false;$('#send').disabled=$('#clear').disabled=false
 bottom()
}

async function talk(text){
 const q=text.trim();if(busy||!q)return
 busy=true;$('#send').disabled=$('#clear').disabled=true;$('#question').value='';message(q,true)
 snacks.thinking();const m=message('Checking the pier…')
 try{
 if(!await status())throw Error('The AI service is unavailable. You can still browse and play.')
 let c=turns.concat({role:'user',content:q}).slice(-7)
 let r=await fetch('https://captain-snacks.nclaw98.workers.dev/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(c)})
 let a=await r.json();if(!a.answer)throw Error(a.error||'Try asking again.')
 if(a.fallback)$("#aiStatus").textContent="Catalog mode";m.textContent=a.answer;snacks.answer(a.answer,q);turns=c.concat({role:'assistant',content:a.answer})
 for(let id of a.links){let g=by(id);if(!g)continue;let b=document.createElement('button');b.textContent='▶ '+title(g);b.dataset.game=id;$('#messages').append(b)}
 }catch(e){snacks.reset();m.textContent=e.message;$('#question').value=q}
 busy=false;$('#send').disabled=$('#clear').disabled=false;bottom();if(chat.open)$('#question').focus()
}
$('#talk').onsubmit=e=>{e.preventDefault();talk($('#question').value)}
for(let [label,text] of [["What’s new?", "What's new on the pier?"],['Two players','We have two Xbox controllers. What should we play against each other?'],['Wilmington','Recommend an adventure set in Wilmington.'],['Game Night','How do we run Game Night?']]){let b=document.createElement('button');b.textContent=label;b.className='chip';b.onclick=()=>talk(text);$('#suggest').append(b)}
$('#credits').onclick=()=>modal('<div class="inner"><h2>Behind the pier</h2><p>Use Tab and Enter to explore. Open a card to see the game or its silent preview. Games open in a separate tab. Use the heart to save favorites on this browser.</p><p>Vonderau Games • Original game art and in-engine footage. Pier and Captain Snacks illustrated with OpenAI ImageGen. Bungee and Outfit under the SIL Open Font License.</p><p>Captain Snacks sends your question and recent chat to Cloudflare Workers AI. Avoid sensitive information. Voice playback uses your browser. Game Night results and favorites stay in this browser.</p><a class="plain" href="credits.txt" target="_blank">Full credits ↗</a></div>')
