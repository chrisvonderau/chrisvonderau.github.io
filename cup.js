'use strict'
const events=[
 ['pin-havoc','Each player bowls one frame. Most pins wins. Use a fresh frame per player.',0,4],
 ['gridiron-havoc-5-rivalry-night','Each player takes a kickoff return. Longest return wins. Restart between turns.',0,4],
 ['wingsuit-beyond-the-summit','Fly the same course once each. Highest score wins. Agree on the course first.',0,6],
 ['hat-trick-havoc','Choose Two Xbox Players. First goal wins. If the clock runs out level, call a draw.',2,6],
 ['hoop-havoc','Use two controllers. First player to score five points wins.',2,6],
 ['wrightsville-surf-3-0','Take turns surfing the same break. Best single wave score wins.',0,5],
 ['reverse-bowling','One roll per player. Knock over the most volunteers to win.',0,3],
 ['ice-fishing-havoc-2-0','One minute each at the same fishing spot. Land the most fish to win.',0,4],
 ['hustler-1-0-the-breakwater','Take turns at the practice table. Each player gets three shots. Most balls pocketed wins.',0,4],
 ['redline-and-rust','Using two controllers in split screen, race on the same track. First to finish wins.',2,7]
]
let cup=read('cup',null),draft={}
const namesDefault=['Player 1','Player 2','Player 3','Player 4','Player 5','Player 6']
function storeCup(){if(!save('cup',cup))$('#persist').textContent='Storage unavailable. Keep this tab open.'}
function night(){if(cup)showCup();else setup()}
function setup(){
 const d=draft
 modal('<div class="inner"><small>★ &nbsp; The Pier Cup</small><h2>Game Night</h2><p>Play in new tabs, then come back here to record the winners. The scoreboard saves on this browser.</p><form id="setup"><div class="pair"><label>Players<select id="count">'+[2,3,4,5,6].map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Controllers<select id="pads"><option value="2">2 Xbox controllers</option><option value="1">1 shared controller</option><option value="0">Keyboard / mouse</option></select></label></div><div class="pair" id="players"></div><label>Time available<select id="duration"><option value="15">15 min · Quick cup</option><option value="30">30 min · Classic</option><option value="60">60 min · Championship</option></select></label><p id="info" class="minor"></p><button class="yellow">Build my lineup →</button></form></div>')
 $('#count').value=d.n||2;$('#pads').value=d.pads??2;$('#duration').value=d.minutes||30
 const showNames=()=>{let last=$$('#players input').map(i=>i.value);$('#players').innerHTML=namesDefault.slice(0,+$('#count').value).map((s,i)=>'<label>Player '+(i+1)+'<input maxlength="20" autocomplete="off" placeholder="'+s+'" value="'+esc(last[i]??d.names?.[i]??'')+'"></label>').join('')}
 const update=()=>{$('#info').textContent=(+$('#count').value===2&&+$('#pads').value===2?'Head-to-head and turn-taking rounds. ':'Pass the controls so everyone gets a turn. ')+'Times are estimates. One win earns 3 points. Tied leaders get 1 each.'}
 showNames();update();$('#count').onchange=()=>{showNames();update()};$('#pads').onchange=update
 $('#setup').onsubmit=e=>{
  e.preventDefault()
  const names=$$('#players input').map((x,i)=>x.value.trim()||namesDefault[i])
  if(new Set(names.map(n=>n.toLowerCase())).size!==names.length){$('#info').textContent='Please give each player a different name.';return}
  draft={names,n:names.length,pads:+$('#pads').value,minutes:+$('#duration').value}
  lineup(false)
 }
}
function lineup(shuffle){
 let d=draft, pool=events.filter(x=>!x[2]||d.n===2&&d.pads===2)
 if(shuffle){pool=pool.slice();for(let i=pool.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}}
 else if(d.n===2&&d.pads===2)pool=[events[3],events[0],events[4],events[6],...pool.filter(x=>![0,3,4,6].includes(events.indexOf(x)))]
 if(d.minutes===15&&d.n>=4){
  pool=pool.filter(x=>!x[2]).sort((a,b)=>a[3]-b[3])
  if(shuffle)pool=[...pool.slice(0,1),...pool.slice(1).sort(()=>Math.random()-.5)]
 }
 let mins=0,rounds=[]
 for(let x of pool){let cost=d.minutes===15&&d.n>=4?Math.ceil(x[3]*d.n/3):Math.ceil(x[3]*d.n/2);if(mins+cost<=d.minutes||!rounds.length){mins+=cost;rounds.push(x[0])}}
 draft.rounds=rounds
 modal('<div class="inner"><small>Your lineup &nbsp; ★ &nbsp; About '+mins+' min</small><h2>'+rounds.length+' round'+(rounds.length>1?'s':'')+' on the pier</h2><p>'+d.names.map(esc).join(' • ')+'</p>'+rounds.map((id,i)=>'<div class="line"><b>'+(i+1)+'. '+esc(title(by(id)))+'</b><small>'+ (events.find(x=>x[0]===id)[2]?'Versus':'Take turns')+'</small></div>').join('')+'<div class="actions"><button class="yellow" id="startCup">Start cup</button><button class="plain" id="shuffle">Shuffle</button><button id="edit">Edit players</button></div></div>')
 $('#shuffle').onclick=()=>lineup(true);$('#edit').onclick=setup;$('#startCup').onclick=()=>{cup={...draft,results:[]};showCup();storeCup()}
}
function scores(c){return c.names.map((name,i)=>({name,i,pts:c.results.reduce((sum,a)=>sum+(a.includes(i)?a.length===1?3:1:0),0)})).sort((a,b)=>b.pts-a.pts)}
function showCup(){
 const {names,rounds,results}=cup,index=results.length,done=index===rounds.length,g=by(rounds[index]),standing=scores(cup),leaders=standing.filter(x=>x.pts===standing[0].pts)
 let board='<div class="score">'+standing.map(p=>'<div class="line"><b>'+(p.pts&&p.pts===standing[0].pts?'★ ':'')+esc(p.name)+'</b><strong>'+p.pts+(p.pts===1?' pt':' pts')+'</strong></div>').join('')+'</div>'
 let content=done?'<small>★ &nbsp; The Pier Cup &nbsp; ★</small><h2>'+(leaders.length>1?'Shared victory!':'Pier champion!')+'</h2><h3>'+leaders.map(p=>esc(p.name)).join(' &amp; ')+'</h3><p>'+rounds.length+' rounds complete. Captain Snacks has already eaten the prize fries.</p>':
 '<small>Round '+(index+1)+' of '+rounds.length+' &nbsp; • &nbsp; The Pier Cup</small><h2>'+esc(title(g))+'</h2><p>'+esc(events.find(t=>t[0]===g.slug)[1])+'</p>'+play(g,'Launch round ↗')+'<p>Return here and select the winner. Select multiple names for a tie.</p><div id="winners" class="actions">'+names.map((n,i)=>'<button class="chip" aria-pressed="false" data-player="'+i+'">'+esc(n)+'</button>').join('')+'</div><div class="actions"><button class="yellow" id="record" disabled>Record result</button><button class="plain" id="draw">All tied</button></div>'
 modal('<div class="inner">'+content+board+'<p class="minor" id="persist">Saved on this browser · Win +3 · Tie +1</p>'+results.map((a,i)=>'<div class="line minor"><span>'+esc(title(by(rounds[i])))+'</span><b>'+a.map(j=>esc(names[j])).join(' &amp; ')+'</b></div>').join('')+'<div class="actions">'+(index?'<button class="plain" id="undo">Undo last result</button>':'')+'<button class="danger" id="reset">'+(done?'New cup':'End cup')+'</button></div></div>')
 if(!done){
  const selected=()=>$$('#winners .active').map(x=>+x.dataset.player)
  for(let b of $$('#winners button'))b.onclick=()=>{b.setAttribute('aria-pressed',b.classList.toggle('active'));$('#record').disabled=!selected().length}
  function record(a){if(!a.length||results.length!==index)return;results.push(a);showCup();storeCup()}
  $('#draw').onclick=()=>record(names.map((_,i)=>i));$('#record').onclick=()=>record(selected())
 }
 if(index)$('#undo').onclick=()=>{results.pop();showCup();storeCup()}
 $('#reset').onclick=()=>{modal('<div class="inner"><h2>Start over?</h2><p>This clears the current cup and its scores.</p><div class="actions"><button id="keep" class="yellow">Keep scores</button><button id="end" class="plain">Clear cup</button></div></div>');$('#keep').onclick=showCup;$('#end').onclick=()=>{draft={...cup};cup=null;save('cup',null);setup()}}
}
