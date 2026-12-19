let ac,master,bed,windGain,ambience=0,caption=0,notification=0,throb=0,radioLog=[],voice=null;
function unlock(){
 if(opts.mute)return;
 try{
 if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=.75;master.connect(ac.destination);
 let buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=buf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 let s=ac.createBufferSource(),lp=ac.createBiquadFilter();lp.frequency.value=910;s.buffer=buf;s.loop=true;windGain=ac.createGain();windGain.gain.value=0;s.connect(lp);lp.connect(windGain);windGain.connect(master);s.start();
 bed=new Audio(files.bed_insects);bed.loop=true;bed.volume=.23}
 if(ac.state==='suspended')ac.resume().catch(()=>{});if(bed.paused)bed.play().catch(()=>{if(active&&!opts.mute)toast('Click once or press a key for sound')})
 }catch{}
}
function muteSound(){opts.mute=!opts.mute;if(!opts.mute)unlock();else speechStop();if(master)master.gain.value=opts.mute?0:.75;if(bed)bed.muted=opts.mute;write('options',opts);toolsUI()}
function sample(id,v=.5,rate=1){if(opts.mute||!ac||!files[id])return;let s=new Audio(files[id]);s.playbackRate=rate;s.volume=clamp(v);s.play().catch(()=>{})}
function note(hz,d=.15,v=.09,end=hz,type='sine',after=0){
 if(!ac||opts.mute)return;let t=ac.currentTime+after,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.04)
}
function click(){note(570,.07,.06,290)}
function chime(){[293.66,440,587.33,696].forEach((n,i)=>note(n,1.8,.074,n,'sine',i*.113))}
function boom(t=1){note(120,t,.45,28,'triangle');note(64,t*1.5,.35,22)}
function speechStop(){if(voice){window.speechSynthesis?.cancel();voice=null}}
function tell(who,line,secs=5,readAloud=true){
 caption=secs;$('subtitle').innerHTML='<b>'+who.toUpperCase()+'</b> &nbsp; '+line;
 if(active&&game.journal&&game.journal.at(-1)!==line)game.journal.push(line);
 speechStop();
 if(readAloud&&!opts.mute&&opts.voice&&'speechSynthesis'in window){
 try{voice=new SpeechSynthesisUtterance(line);voice.lang='en-US';voice.pitch=.83;voice.rate=.99;voice.volume=.88;
 let v=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en')&&/Daniel|Alex|Tom|Aaron|Samantha/.test(v.name));
 if(v)voice.voice=v;else {v=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en'));if(v)voice.voice=v;else return}
 window.speechSynthesis.speak(voice)}catch{}
 }}
function toast(s,d=2.8){notification=d;$('notify').textContent=s}
function ambienceTick(dt){
 caption-=dt;notification-=dt;ambience-=dt;throb-=dt;
 if(caption<=0)$('subtitle').textContent='';if(notification<=0)$('notify').textContent='';
 if(!bed||!ac)return;
 let p=players[0],danger=max(...players.map(p=>p.danger)),falls=clamp(1-hypot(p.x+79,p.z-56)/40);
 bed.volume=(isCave(p)?.024:.26)*clamp(1-danger*1.65);windGain.gain.setTargetAtTime(.042+.33*game.storm+.58*falls,ac.currentTime,.17);
 if(danger>.35&&throb<=0){throb=1.12-.58*danger;note(86,.21,.27,42);note(78,.18,.14,38,'sine',.15)}
 if(ambience<0&&danger<.35){
 ambience=rand(4,9);sample(isCave(p)?'rumble2':pick(['toucan_2','bellow_far','toucan_1','crane_a2','frogs_1','croak_1','raven_2','rumble3']),.31);
 let n=pick([73.42,98,110,146.83]);note(n,6,.038,n);note(n*1.5,5,.03,n*1.498,'sine',.5)}
}
