let ac,master,wind,edge,sample,radio,clips={},radioEnd=0;
function unlock(){
 if(!ac)try{
  ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);
  sample=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
  let a=sample.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  wind=noise(0,0,300);edge=noise(0,0,1200);mix();
  for(let k of 'utah canada france nz go half final clean pb big finish recovery tour'.split(' ')){
   if(!A[k])continue;let raw=Uint8Array.from(atob(A[k].split(',')[1]),c=>c.charCodeAt(0));
   ac.decodeAudioData(raw.buffer,b=>clips[k]=b,()=>{})
  }
 }catch{}
 if(ac?.state==='suspended')ac.resume().catch(()=>{})
}
function noise(t,g,f){
 if(!ac)return;
 let n=ac.createBufferSource(),k=ac.createBiquadFilter(),a=ac.createGain();
 n.buffer=sample;n.loop=!t;k.type='lowpass';k.frequency.value=f;k.Q.value=.48;
 n.connect(k);k.connect(a);a.connect(master);
 a.gain.value=g;
 if(t)a.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+t);
 n.start(0,Math.random());if(t)n.stop(ac.currentTime+t);
 return {a:a.gain,f:k.frequency}
}
function mix(){
 if(!wind)return;
 let t=ac.currentTime,s=(mode==='replay'?playback.sample.speed*.63:race.speed)/32,on=mode==='play';
 master.gain.setTargetAtTime([0,.34,.7,1][cfg.volume],t,.06);
 wind.f.setTargetAtTime(330+s*485+83*sin(clock*.7),t,.15);
 wind.a.setTargetAtTime(on?.076+.391*s:mode==='replay'?.16:.061,t,.16);
 edge.f.setTargetAtTime(900+1300*abs(race.lean)+1300*race.brake,t,.045);
 edge.a.setTargetAtTime(on&&!race.air&&!race.fall?.033+s*.144+abs(race.lean)*.17+race.brake*.28:0,t,.067)
}
function ding(f,d=0){
 if(!ac||!cfg.volume)return;
 let n=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d;
 n.frequency.value=f;g.gain.setValueAtTime(.083,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);n.connect(g);g.connect(master);n.start(t);n.stop(t+.32)
}
function speaking(){return ac&&radioEnd>ac.currentTime}
function quiet(){if(radio)try{radio.stop()}catch{}radioEnd=0}
function voice(k,tries=0){
 if(!ac||!cfg.volume||!cfg.voice)return;
 if(!clips[k]){if(tries<10)setTimeout(()=>voice(k,tries+1),75);return}
 quiet();radio=ac.createBufferSource();radio.buffer=clips[k];radioEnd=ac.currentTime+radio.buffer.duration;
 radio.connect(master);noise(.091,.13,3600);radio.start()
}
function rumble(m,d){
 if(!cfg.rumble||!gamepad?.vibrationActuator?.playEffect)return;
 try{gamepad.vibrationActuator.playEffect('dual-rumble',{duration:d,strongMagnitude:m,weakMagnitude:m*.85}).catch(()=>{})}catch{}
}
