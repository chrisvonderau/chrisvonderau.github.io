let audio=null,lastLine='',speaking=null;
function audioOn(){
 if(!audio)try{
 let ac=new (window.AudioContext||window.webkitAudioContext)(),out=ac.createGain();out.gain.value=0;out.connect(ac.destination);
 function channel(source,kind,hz){let g=ac.createGain(),f=ac.createBiquadFilter();f.type=kind;f.frequency.value=hz;g.gain.value=0;source.connect(f).connect(g).connect(out);source.start();return {source,g,f}}
 let noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),arr=noise.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;
 function hiss(k,hz){let s=ac.createBufferSource();s.buffer=noise;s.loop=true;return channel(s,k,hz)}
 function motor(w){let o=ac.createOscillator();o.type=w;return channel(o,'lowpass',350)}
 audio={ac,out,noise,rain:hiss('highpass',1800),gust:hiss('bandpass',185),roar:hiss('lowpass',125),tires:hiss('bandpass',940),engine:motor('sawtooth'),rev:motor('triangle')};
 let bytes=Uint8Array.from(atob('@rain.ogg'.split(',')[1]),c=>c.charCodeAt(0));
 ac.decodeAudioData(bytes.buffer).then(buf=>{
 let layer=ac.createBufferSource();layer.buffer=buf;layer.loop=true;let g=ac.createGain();g.gain.value=0;layer.connect(g).connect(out);audio.ambient=g;layer.start()
 }).catch(()=>{});
 }catch(e){}
 if(audio){audio.ac.resume().catch(()=>{});audio.out.gain.setTargetAtTime(profile.vol*.19,audio.ac.currentTime,.05)}
}
function ping(f=540,d=.08,v=.13,end=f,delay=0,noise=false){
 if(!audio||!profile.vol)return;let {ac,out}=audio,t=ac.currentTime+delay,g=ac.createGain(),s=noise?ac.createBufferSource():ac.createOscillator(),n=s;
 if(noise){s.buffer=audio.noise;s.loop=true;let b=ac.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(end,t+d);s.connect(b);n=b}else{s.type='sine';s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(end,t+d)}
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.025,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(g).connect(out);s.start(t);s.stop(t+d+.01)
}
function thunder(d){let a=Math.min(1.6,d/340);ping(1600,1.1,.7,90,a,true);ping(160,4,2,48,a+.12,true);ping(69,2,.32,24,a+.1)}
function audioUpdate(){
 if(!audio)return;let {ac,rain,gust,roar,tires,engine,rev}=audio,t=ac.currentTime,active=mode==='drive',mix=active?1:0;
 let w=active?game.risk:0,v=active?abs(car.v):0,rpm=38+(v%10)*3+v*.5+(active?car.gas*12:0);
 if(audio.ambient)audio.ambient.gain.setTargetAtTime(mix*(.71+w*.43),t,.18);
 for(let [c,vol] of [[rain,(audio.ambient?.033:.066)+w*.067],[gust,.14+w*.75],[roar,.12+1.3*w],[engine,.062+v*.0017],[rev,.085+v*.001],[tires,v*.004]])c.g.gain.setTargetAtTime(mix*vol,t,.16);
 gust.f.frequency.setTargetAtTime(230+w*540+70*sin(clock*2),t,.18);engine.source.frequency.setTargetAtTime(rpm,t,.06);rev.source.frequency.setTargetAtTime(rpm*1.99,t,.09)
}
function silence(){if(speaking)try{speechSynthesis.cancel()}catch(e){}speaking=null}
function say(line,seconds=5,force=false,who='DOC REYES'){
 if(!game||(!force&&radio&&radio.until>game.t))return;
 radio={line,who,until:game.t+seconds};ping(990,.07,.13);ping(610,.06,.12,610,.08);
 if(profile.voice&&profile.vol&&'speechSynthesis'in window)try{
 silence();let v=new SpeechSynthesisUtterance(line);v.lang='en-US';v.rate=1.045;v.pitch=.88;v.volume=profile.vol*.28;
 let voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang==='en-US'&&/Samantha|Ava|Zira|Daniel/.test(v.name))||speechSynthesis.getVoices().find(v=>v.localService&&v.lang==='en-US');
 if(voice){v.voice=voice;speaking=v;speechSynthesis.speak(v)}
 }catch(e){}
}
