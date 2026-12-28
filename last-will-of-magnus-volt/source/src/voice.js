// The cast, out loud. VOICE maps "who|line" to [file, seconds].
// A line that is missing, muted or still loading simply stays a caption.
const Voice={
 bank:{},busy:{},source:null,ticket:0,until:0,
 find(who,line){return VOICE[who+'|'+line]||(who==='seven'?VOICE['magnus|'+line]:null)},
 on(){const a=audioEngine;return opt.voice&&opt.sound&&a.ctx&&a.master},
 ready(who,line){
   const v=this.find(who,line);if(!v||!this.on())return null;
   const f=v[0];
   if(this.bank[f])return Promise.resolve(this.bank[f]);
   return this.busy[f]||=fetch(ASSET+'voice/'+f).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>audioEngine.ctx.decodeAudioData(b)).then(b=>this.bank[f]=b).catch(()=>{delete this.busy[f];return null})
 },
 bus(){
   const a=audioEngine;
   if(!this.out||this.out.context!==a.ctx){this.out=a.ctx.createGain();this.out.gain.value=1.35;this.out.connect(a.master)}
   return this.out
 },
 // Returns the length in seconds when the line will be spoken.
 say(who,line,{delay=0,race=false}={}){
   const v=this.find(who,line),p=v&&this.ready(who,line);if(!p)return 0;
   const my=++this.ticket,asked=performance.now();
   p.then(b=>{
     // In a race a late call is worse than none.
     if(!b||my!==this.ticket||!this.on()||race&&performance.now()-asked>450)return;
     this.stop();
     const c=audioEngine.ctx,s=this.source=c.createBufferSource(),t=c.currentTime+delay;
     s.buffer=b;s.connect(this.bus());s.start(t);this.until=t+b.duration;
     if(race)audioEngine.dip=max(audioEngine.dip,this.until);else audioEngine.duck(true);
     s.onended=()=>{s.disconnect();if(this.source===s){this.source=null;if(!race)audioEngine.duck(false)}}
   });
   return v[1]
 },
 stop(){const s=this.source;if(!s)return;this.source=null;try{s.stop()}catch(_){}},
 hush(){this.ticket++;this.stop();if(audioEngine.ctx)audioEngine.duck(false)},
 // Calls from the bench. Later rulings interrupt earlier shouting.
 calls:{cornelius:"You've been served!",ottoline:'Champagne, darling?',twins:'Installing update!',philippa:'Mind the gravity.',beau:'One more time!',magnus:'Read the fine print, kid!'},
 warm(r){
   if(!this.on()||!r?.plan?.cheats)return;
   for(const l of ['Sustained.','Sustained. With prejudice.','Overruled.'])this.ready('prudence',l);
   this.ready('dell','Objection!');this.ready('marge','Objection!');
   for(const c of r.list)if(this.calls[c.heir])this.ready(c.heir,this.calls[c.heir])
 },
 court(v,name){
   const k=v.law?.verdict,q=v.law?.threat;
   if(name==='warning'&&q)this.say(q.from.heir,this.calls[q.from.heir],{race:true});
   else if(name==='object')this.say(v.player===1?'marge':'dell','Objection!',{race:true});
   else if(name==='sustained'&&k?.kind==='marge')this.say('marge','Objection!',{race:true});
   else if(name==='sustained')this.say('prudence','Sustained.',{race:true,delay:.55});
   else if(name==='prejudice')this.say('prudence','Sustained. With prejudice.',{race:true,delay:.55});
   else if(name.startsWith('cheat_')&&k?.kind==='overruled')this.say('prudence','Overruled.',{race:true,delay:.1})
 }
};
