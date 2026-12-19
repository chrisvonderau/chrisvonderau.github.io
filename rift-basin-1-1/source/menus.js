const strokes={
 play:'M6 3L21 12 6 21Z',new:'M12 3v18M3 12h18',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1V20',
 compass:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M16 7l-2 7-7 3 3-7z',
 settings:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h2m4 0h12M8 4v4h4V4zM14 10v4h4v-4zM5 16v4h4v-4z',
 pad:'M8 6h8q4 0 5 4l1.5 7q-1 5-5 0l-1.5-2H8l-1.5 2q-4 5-5 0L3 10q1-4 5-4ZM5 10.5h5M7.5 8v5M15 11h.2M18 9h.2',
 audio:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6M22 9l-6 6',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',back:'M11 5l-7 7 7 7M5 12h16',
 save:'M4 4h12l4 4v12H4zM8 4v6h7V4M8 20v-6h8v6',pack:'M9 6V3h6v3M4 19V9q0-4 8-4t8 4v10q0 2-2 2H6q-2 0-2-2M8 21v-7h8v7M9 10h6',
 eye:'M1 12q11-16 22 0-11 16-22 0M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',check:'M4 12l6 6L21 5',map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+strokes[k]+'"/></svg>';
function fullscreen(){try{let a=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();a?.catch(()=>{})}catch{}}
function toolsUI(){$('audio').innerHTML=icon(opts.mute?'mute':'audio');$('full').innerHTML=icon('full')}
function keycap(a,b){return padMode?'<kbd class="pad">'+a+'</kbd>':'<kbd>'+b+'</kbd>'}
function padLabel(){
 let count=padList().length;
 $('status').innerHTML=icon('pad')+(count?count===2?'Two controllers':'Controller connected':'Xbox ready')+'<i></i>v1.1';
 $('keys').innerHTML=(padMode?'<kbd>✚</kbd>':'<kbd>↑ ↓</kbd>')+' Navigate<i></i>'+keycap('A','ENTER')+' Select'+(menuBack?'<i></i>'+keycap('B','ESC')+' Back':'')
}
function selectAt(i,sfx=true){if(!rows.length)return;uiIndex=(i+rows.length)%rows.length;
 let a=Array.from($('items').children);a.forEach((e,j)=>e.classList.toggle('hot',uiIndex===j));if(sfx){click();a[uiIndex].scrollIntoView({block:'nearest'})}}
function choose(i,dir=1){unlock();click();if(rows[i])rows[i][2](rows[i][3]===undefined?undefined:dir)}
function menu(name,title,content,items,back=null,info='',idx=0,over='Survey   /   27'){
 state=name;clearInputs();menuBack=back;rows=items;if(document.pointerLockElement)document.exitPointerLock();
 $('play').hidden=true;$('screen').hidden=false;$('screen').className=(active?'inside ':'')+(name==='home'?'home':'detail');
 $('title').hidden=name!=='home';$('other').innerHTML=title?'<div class="over">'+over+'</div><h2>'+title+'</h2>'+content:'';
 $('items').innerHTML='';for(let [i,[kind,label,fn,value]] of items.entries()){
 let button=document.createElement('button');button.className='row';button.innerHTML=icon(kind)+'<span>'+label+'</span>'+(value!==undefined?'<em>'+value+'</em>':'');button.onpointermove=e=>{if(e.pointerType==='mouse'&&i!==uiIndex)selectAt(i,false)};button.onclick=()=>choose(i);$('items').append(button)
 }
 $('info').textContent=info;$('panel').scrollTop=0;selectAt(idx,false);padLabel();fitTitle()
}
function fitTitle(){let h=document.querySelector('h1');if(h.offsetWidth)h.style.transform='scaleX('+($('title').offsetWidth/h.scrollWidth)+')'}
function hideMenu(){$('screen').hidden=true;$('play').hidden=false;$('touch').hidden=!touching;clearInputs();if(document.activeElement instanceof HTMLElement)document.activeElement.blur()}
function home(){
 speechStop();active=false;if(bed)bed.volume=.08;if(windGain)windGain.gain.value=.01;let items=[];if(saved)items.push(['play','Continue',restore]);
 items.push([saved?'new':'play','New expedition',config],['book','Field manual',manual],['settings','Settings',settings]);
 menu('home','','',items,null,endings.length?endings.length+' of 3 endings found':'')
}
const diffs=['Story','Normal','Hard','Nightfall'],seasons=['Spring','Summer','Autumn','Winter'];
function config(i=0){
 let change=(k,n,j)=>d=>{setup[k]=(setup[k]+d+n)%n;config(j)};
 menu('config','Expedition','<p>'+['More forgiving encounters. Take your time exploring.','Predators track movement and sound.','Faster hunters with sharper senses.','Heightened danger in permanent darkness.'][setup.difficulty]+'</p>',[
 ['play','Begin',()=>{if(setup.count===2&&!padList().length)return $('info').textContent='Connect a gamepad and press A. Player 1 can use the keyboard.';if(saved)confirmNew();else begin()}],
 ['pad','Players',()=>{setup.count=3-setup.count;config(1)},setup.count===1?'Solo':'Split screen'],
 ['compass','Difficulty',change('difficulty',4,2),diffs[setup.difficulty]],
 ['eye','Season',change('season',4,3),seasons[setup.season]],['back','Return',home]],home,setup.count===2?'Two controllers or keyboard + controller. Shared supplies.':'Use left and right to change options.',i)
}
function confirmNew(){menu('confirm','Start over?','<p>A new expedition replaces your 1.1 checkpoint. Discovered endings stay in your log.</p>',[['back','Go back',config],['new','Start afresh',()=>begin()]],config)}
function restore(){if(saved.count===2&&!padList().length){menu('restore','Two explorers','<p>Connect a controller for split screen or carry on alone.</p>',[['pad','Check controllers',restore],['play','Resume solo',()=>begin(true,true)],['back','Return',home]],home);return}begin(true)}
function settings(idx=0){
 let back=active?pause:home;
 let arr=[['quality','Graphics',['Performance','Balanced','Cinematic']],['sensitivity','Look speed',['1','2','3','4','5','6']],['invert','Invert vertical'],['rumble','Vibration'],['bob','Camera motion'],['voice','Radio voice']];
 let choices=arr.map(([k,label,list],j)=>['settings',label,d=>{let lo=k==='sensitivity'?1:0;opts[k]=list?(opts[k]-lo+d+list.length)%list.length+lo:!opts[k];if(!opts.voice)speechStop();if(k==='quality'&&R)resize();write('options',opts);settings(j)},list?list[opts[k]-(k==='sensitivity'?1:0)]:opts[k]?'On':'Off']);
 choices.push(['back','Return',back]);menu('settings','Settings','',choices,back,'Sound and full screen are in the upper right.',idx)
}
function manual(page=0){
 let back=active?pause:home;
 let list=page?[
 ['Move · look','WASD · mouse / arrows'],['Run · sneak · jump','Shift · C · Space'],['Interact · turn mirror','E'],['Scan · launch flare','Right click · left click / F'],['Scent lure · heal','Q · H'],['Lamp · face goal','L · R'],['Map · craft · pause','M · Tab · Esc']
 ]:[['Move · look','Left stick · right stick'],['Sprint · sneak · jump','LB · B · A'],['Interact · turn mirror','X'],['Scan · launch flare','LT · RT'],['Scent lure · heal','Y · D-pad up'],['Lamp · face goal','RB · right stick click'],['Map · craft · pause','View · D-pad down · Menu']];
 menu('manual',page?'Keyboard':'Xbox controller','<div class="grid">'+list.map(([a,b])=>'<div class="line">'+a+'<b>'+b+'</b></div>').join('')+'</div><p>Walk quietly. Flares repel hunters and scent lures attract them. Campfires and the tunnel offer cover. Hold your sights on an animal to log it and earn salvage.</p>',[['pad',page?'Xbox controls':'Keyboard controls',()=>manual(1-page)],['back','Return',back]],back)
}
function resume(){if(players.length===2&&!padList().length){menu('disconnect','Partner offline','<p>Reconnect a controller or continue the expedition alone.</p>',[['pad','Reconnect',pause],['play','Resume solo',()=>{players.length=1;game.count=1;setGamePads();prepareViews();resize();resume()}]]);return}setGamePads();unlock();hideMenu();state='play';timeLast=performance.now();if(!touching&&!padMode)lockMouse()}
function pause(reason=''){
 if(!active||state==='loading')return;
 speechStop();menu('pause','Paused','<p>'+signalInfo()+'</p>',[
 ['play','Resume',()=>{setGamePads();if(players.length===2&&!padList().length){menu('pad','Controller lost','<p>Reconnect the second input or continue with the first explorer.</p>',[['pad','Check connection',pause],['play','Continue solo',()=>{players.length=1;game.count=1;prepareViews();resize();resume()}]],pause);return}resume()}],
 ['map','Basin map',fieldMap],['pack','Crafting',packMenu],['book','Field manual',manual],['settings','Settings',settings],['save','Save and exit',()=>{snapshot();home()}]],resume,typeof reason==='string'?reason:'',0,chapters[game.stage][0])
}
function packMenu(i=0){
 let arr=['Medical kit','Signal flare','Scent lure × 2','Build shelter'].map((s,k)=>['new',s,()=>{let n=k===3?3:1;if(game.stock<n||(game.stage===2&&game.stock-n<2)){$('info').textContent=game.stage===2?'Keep two salvage for camp.':'Find more striped supply crates.';return}craft(k)},(k===3?3:1)+' scrap']);
 arr.push(['back','Return to valley',resume]);menu('pack','Crafting','<p>'+game.kits+' kits &nbsp; · &nbsp; '+game.flares+' flares &nbsp; · &nbsp; '+game.lures+' lures</p>',arr,resume,'Striped cases contain salvage. Rest at shelters to recover.',i,game.stock+' salvage available')
}
function fieldMap(){
 menu('map','Basin map','<canvas id="map" width="540" height="540"></canvas><p>'+signalInfo()+'</p>',mapOptions(),resume,'',0,'Recorders  '+game.logs.length+' / 3    •    Wildlife  '+game.sightings.length+' / 3');
 let c=$('map').getContext('2d');c.translate(270,270);c.scale(2.28,2.28);
 for(let x=-119;x<119;x++)for(let z=-119;z<119;z++){let y=height(x,z);c.fillStyle=y<game.tide?'#214656':y>7?'#3e4941':y%1<.09?'#66775a':y>3?'#3b5546':'#263e35';c.fillRect(x,z,1.2,1.2)}
 c.lineWidth=.34;c.strokeStyle='#cddaac44';for(let i=-100;i<120;i+=20){c.beginPath();c.moveTo(i,-120);c.lineTo(i,120);c.moveTo(-120,i);c.lineTo(120,i);c.stroke()}
 c.font='7px Basin';c.fillStyle='#fff2d9';for(let [o,title] of [[camp,'CAMP'],[cave,'HOLLOW'],[crash,'SURVEY 27'],[mast,'RELAY'],[portal,'GATE']])c.fillText(title,o.x+6,o.z+2);
 if(game.stage===4&&!game.battery&&game.route!=='generator'){
 c.fillStyle='#81e8ed';c.fillText('◆ CELL',batterySite.x-2,batterySite.z+2)
 }
 if(game.stage===4&&game.route==='generator'){c.strokeStyle='#efa134';c.lineWidth=1;c.beginPath();c.arc(mast.x,mast.z,24,0,TAU);c.stroke()}
 let goal=guidePoint(players[0]);c.strokeStyle='#ffd66c';c.setLineDash([2,2]);c.lineWidth=.8;c.beginPath();c.moveTo(players[0].x,players[0].z);c.lineTo(goal.x,goal.z);c.stroke();
 for(let [i,o] of archive.entries())if(!game.logs.includes(i)){c.fillStyle='#94fff0';c.fillText('◆ REC',o.x,o.z)}
 for(let [j,o] of loot.entries())if(!game.taken.includes(j)){c.fillStyle='#e7c493';c.fillRect(o.x-1,o.z-1,2,2)}
 c.setLineDash([]);c.lineWidth=1.2;c.beginPath();c.arc(goal.x,goal.z,5,0,TAU);c.stroke();
 for(let p of players){c.save();c.translate(p.x,p.z);c.rotate(p.yaw);c.fillStyle=p.i?'#6edcf4':'white';c.beginPath();c.moveTo(0,-6);c.lineTo(-4,5);c.lineTo(0,3);c.lineTo(4,5);c.fill();c.restore()}
}
function journal(i=0){let notes=game.journal;menu('journal','Field notes','<p>'+(notes[notes.length-1-i]||'Recover the flight radio to begin your log.')+'</p><p>Wildlife observed · '+(game.sightings.map(k=>names[k]).join(', ')||'Hold the scanner on an animal.')+'</p>',[...(notes.length>1?[['book','Earlier entry',()=>journal((i+1)%notes.length),(notes.length-i)+' / '+notes.length]]:[]),['map','Basin map',fieldMap],['back','Return to valley',resume]],fieldMap)}
function lost(){speechStop();boom();menu('lost','Signal lost','<p>Your last checkpoint is safe. Use a flare to drive a hunter back or throw a lure away from your route.</p>',[['play','Retry checkpoint',restore],['back','Title screen',home]])}
function chooseEnding(){
 const list=[['play','Cross the rift',()=>finale(0)],['compass','Seal the gate',()=>finale(1)]];
 if(game.logs.length===3)list.push(['new','Invert the signal',()=>finale(2)]);
 list.push(['back','Keep exploring',resume]);menu('choice','Two flights','<p>Your own voice breaks through. “If you step through, I crash tomorrow. Seal it, and you stay here.”</p>',list,resume,game.logs.length<3?'Find all three recorders to recover a third choice.':'All three frequencies recovered.',0,'Last transmission')
}
function finish(i){
 let scenes=[['Homeward','The runway lights come into view. Your radio crackles. A familiar pilot reports two suns. You key the microphone and tell yourself to turn back.'],['The keeper','You pull the glass key. One sun goes dark. The radio falls silent. At dawn, a herd crosses the river below your new home.'],['One sky','Three recordings play in reverse. Two flights become one. You wake above a familiar coast with a blue crystal in your pocket. No signal follows you home.']];
 if(!endings.includes(i))endings.push(i);write('endings',endings);boom();chime();speechStop();
 menu('end',scenes[i][0],'<p>'+scenes[i][1]+'</p><div class="grid"><div class="line">Relay<b>'+(game.route==='cell'?'Silent cell':'Generator')+'</b></div><div class="line">Recorders<b>'+game.logs.length+' / 3</b></div><div class="line">Species logged<b>'+game.sightings.length+' / 3</b></div><div class="line">Expedition<b>'+diffs[game.difficulty]+' · '+floor(game.elapsed/60)+'m '+floor(game.elapsed%60)+'s</b></div></div>',[['play','Return to checkpoint',restore],['back','Title screen',home]],home,'',0,'Ending 0'+(i+1)+'    /    '+endings.length+' of 3 discovered')
}

// Tune each band by matching the live trace to the recorded carrier.
const bands=['Carrier','Phase','Gain'];
function tuning(i=0){
 game.signal??=[1,7,2];const target=[6,2,5+game.difficulty%3],err=target.map((n,k)=>abs(n-game.signal[k])),locked=err.every(e=>!e);
 let actions=bands.map((title,k)=>[err[k]?'settings':'check',title,step=>{
 game.signal[k]=(game.signal[k]+step+10)%10;
 let exact=target[k]===game.signal[k];note(170+game.signal[k]*38,.32,.135);if(exact){note(689,.65,.13,689,'sine',.125);buzz(players[0],.3,120)}
 tuning(k)
 },'‹   '+game.signal[k]+'   ›']);
 actions.push(['audio',locked?'Send transmission':'Test signal',()=>{
 if(!locked){let j=err.findIndex(e=>e);selectAt(j);$('info').textContent=bands[j]+(target[j]>game.signal[j]?' is too low. Increase it.':' is too high. Reduce it.');note(197,.4,.22,90);return}
 sendSignal()
 }],['back','Step away',resume]);
 const label=locked?'All bands locked   /   Transmit when ready':'Select a dial and change it with ← → or tap the row.';
 menu('tuning','Echo receiver','<canvas id="signal" width="720" height="144"></canvas>',actions,resume,label,i,'Relay station   /   Match the amber waves to white');
 let c=$('signal').getContext('2d');c.fillStyle='#081c1c';c.fillRect(0,0,720,144);
 c.strokeStyle='#beded429';c.beginPath();for(let j=0;j<36;j++){c.moveTo(j*20,0);c.lineTo(j*20,144)}for(let j=0;j<8;j++){c.moveTo(0,j*20);c.lineTo(720,j*20)}c.stroke();
 for(let k=0;k<3;k++){
 let origin=k*240;c.fillStyle=!err[k]?'#93ebcf':'#ffce7d';c.font='21px Basin';c.textAlign='center';c.fillText(!err[k]?'LOCKED':bands[k].toUpperCase(),origin+120,132);
 for(let v of [target,game.signal]){
 c.strokeStyle=v===target?'#fffbe5':err[k]?'#fab642':'#85ffde';c.lineWidth=v===target?2:4;c.beginPath();
 for(let x=8;x<232;x++){let phase=x/224*TAU*(k===0?1+v[k]*.3:2)+(k===1?v[k]*.55:0),y=56+sin(phase)*(k===2?8+v[k]*4.1:32);c.lineTo(x+origin,y)}
 c.stroke()}
 }
}
