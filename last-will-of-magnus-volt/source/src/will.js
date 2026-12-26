// THE LAST WILL OF MAGNUS VOLT
// Drivers with names, and a courtroom that runs at 200 miles an hour.
// Heirs cheat. A human who objects at the right instant turns it around.
const heirs={
 cornelius:{name:'Cornelius',full:'Cornelius Volt III',role:'Nephew. Has sued everyone, including himself.',kind:'paper',cheat:'SERVING PAPERS',ink:0xc77dff,car:4,verb:'is serving you'},
 ottoline:{name:'The Baroness',full:'Baroness Ottoline von Hapsworth',role:'Fourth wife. Second favorite.',kind:'cork',cheat:'CHAMPAGNE SLICK',ink:0x3ddc97,car:29,verb:'popped a cork'},
 twins:{name:'Chip & Skip',full:'Chip and Skip Volt',role:'Twin nephews. Disrupting inheritance.',kind:'update',cheat:'FORCED UPDATE',ink:0x2ee6d6,car:32,verb:'pushed an update'},
 philippa:{name:'Dr. Philippa',full:'Dr. Philippa Volt',role:'Daughter. Physicist. Not speaking to gravity.',kind:'gravity',cheat:'GRAVITY WELL',ink:0x7aa2ff,car:39,verb:'bent spacetime'},
 beau:{name:'Beau',full:'Beau Volt',role:'Cousin. Eleven albums, one chord.',kind:'horn',cheat:'ENCORE',ink:0xff9d3c,car:23,verb:'started a chorus'},
 seven:{name:'Number Seven',full:'Number Seven',role:'Nobody knows. He tips well.',kind:'',cheat:'',ink:0xffcf4a,car:28,verb:''},
 magnus:{name:'Magnus',full:'Magnus Volt',role:'Deceased, allegedly.',kind:'any',cheat:'FINE PRINT',ink:0xffcf4a,car:28,verb:'cited the fine print'},
 marge:{name:'Marge',full:'Marge Okafor',role:'Runs the office. Now runs the road.',ink:0xff7ab8,car:15}
};
const cheatKinds=['paper','cork','update','gravity','horn'];
const cheatNames={paper:'SERVING PAPERS',cork:'CHAMPAGNE SLICK',update:'FORCED UPDATE',gravity:'GRAVITY WELL',horn:'ENCORE'};
const idleInput={steer:0,gas:false,drift:false,nitro:false,item:false};
// warning length, sustain window, with-prejudice window, seconds between cheats
const benches=[{warn:2.7,win:1.2,sharp:.3,rest:1.4,marge:.4},{warn:2.15,win:.66,sharp:.2,rest:1,marge:.24},{warn:1.75,win:.44,sharp:.15,rest:.9,marge:.1}];
const sameTeam=(r,a,b)=>!!(r.plan?.team&&(a.human||a.ally)&&(b.human||b.ally));
const slots=[[-21,0],[-21,-4.6],[-12,-4.6],[-12,0],[-12,4.6],[-21,4.6]];
function fillGrid(plan,list,level,rand){
 const [,second]=plan.humans;
 if(second){const c=rider(second.car,1,...slots[1]);c.human=true;list.push(c)}
 const field=[...(plan.ally&&!second?[{ally:true,heir:'marge',car:plan.ally}]:[]),...plan.grid];
 for(const g of field){
   const i=list.length;if(i>5)break;
   const [s,x]=slots[i],c=rider(g.car,i,s,x);
   c.heir=g.heir||'';c.ally=!!g.ally;c.muscle=g.muscle||1;
   c.seed=rand(0,80);c.pace=(level===0?.99:level===1?1.101:1.155)+rand(-.015,.018)-.011*(i-1);
   c.gear=rivalGear[level]+(4-i)*.003;
   c.nextMove=rand(1.92,5.313);c.target=c.x;c.nextBoost=rand(7,27);
   list.push(c)
 }
}
const freshLaw=()=>({threat:null,sustained:0,prejudice:0,hits:0,streak:0,best:0,paper:0,update:0,draft:0,shout:0,verdict:null});
function raceViews(r){
 const people=r.list.filter(c=>c.human);
 r.court={next:r.plan?.firstCheat||11,gossip:25,turn:0};r.law=freshLaw();
 if(people.length<2){r.player=0;r.views=[r];people[0].view=r;return r}
 r.views=people.map((a,player)=>{
   const v=Object.create(r);
   return Object.assign(v,{base:r,a,player,law:freshLaw(),laps:[],lapStart:0,finish:0,rank:4,prevRank:4,roadRank:4,leader:null,driftMsg:'',msgLife:0,driftCam:0,
     sinceStart:0,events:[],result:null,samples:[],call:null,callLeft:0,small:null,smallLeft:0,shake:0,flash:0,camKick:0,boostView:0,driftView:0,pressed:{},
     lastBurst:-10,lastBump:-10,incoming:0,incomingCD:0,particles:[],trails:[],flare:null,nitroPan:null,reveals:0,reveal:null,routeCue:null,gateFlash:null,relayFlash:null,
     perfectCount:0,perfectAt:-9,jetDown:0,nitroTap:null,crownCooldown:0,traceTime:0})
 });
 people.forEach((c,i)=>c.view=r.views[i]);
 return r
}
function nearestView(r,c){
 if(!r.views||r.views.length<2)return r;
 const [p,q]=r.views;
 if(p.a.done!==q.a.done)return p.a.done?q:p;
 return abs(p.a.s-c.s)<=abs(q.a.s-c.s)?p:q
}
// The race is over when both people are home, or a minute after the first.
function closeSplitRace(r){
 const waiting=r.views.filter(v=>!v.a.done);
 if(waiting.length===r.views.length)return;
 if(waiting.length){
   if(r.lastCall==null)r.lastCall=60;
   r.lastCall-=1/120;
   if(r.lastCall>0)return;
   for(const v of waiting){
     const c=v.a,t=r.clock+(r.total-c.s)/max(38,c.v);
     c.done=v.finish=t;v.result={time:t,rank:6,best:min(t,...v.laps),laps:[...v.laps],peak:round(c.peak*3.6),style:c.style,flights:c.flights,saves:c.saves}
   }
 }
 const best=r.views.reduce((a,b)=>a.a.done-allowance(a.a,raceLeader(r.list))<=b.a.done-allowance(b.a,raceLeader(r.list))?a:b);
 r.a=best.a;r.result=best.result;r.laps=best.laps;r.particles=best.particles;r.trails=best.trails;
 r.finish=max(...r.views.map(v=>v.finish))
}
function rule(r,kind,who=''){r.law.verdict={kind,who,at:r.clock}}
function bringThreat(base,r,c){
 const L=benches[base.level],h=heirs[c.heir];
 const kind=h.kind==='any'?cheatKinds[floor(base.rand()*5)]:h.kind;
 const slow=base.plan.lesson&&r.law.sustained<1?1.35:1;
 r.law.threat={from:c,kind,name:h.name,label:cheatNames[kind],ink:h.ink,left:L.warn*slow,total:L.warn*slow,win:L.win*slow,sharp:L.sharp*slow,called:false,
   marge:base.list.some(b=>b.ally&&abs(b.s-r.a.s)<170)&&base.rand()<L.marge&&!base.plan.lesson};
 emit(r,'warning')
}
function courtroom(base,dt){
 const q=base.court,L=benches[base.level];
 if(!base.plan.cheats)return;
 q.next-=dt;q.gossip-=dt;
 if(q.next<=0){
   const r=base.views[q.turn++%base.views.length],a=r.a;
   const near=base.list.filter(c=>c.heir&&!c.ally&&heirs[c.heir].kind&&!c.done&&!c.out&&c.slow<=0&&abs(c.s-a.s)<150).sort((x,y)=>abs(x.s-a.s)-abs(y.s-a.s));
   if(near.length&&!a.done&&!a.out&&!a.airtime&&a.v>18&&!r.law.threat&&a.s<base.total-180&&r.incoming<=0){
     bringThreat(base,r,near[floor(base.rand()*min(3,near.length))]);
     q.next=base.rand(8.5,14.5)*L.rest*(base.plan.cheatRate||1)/base.views.length
   }else q.next=.7
 }
 if(q.gossip<=0){
   q.gossip=base.rand(15,27);
   const pool=base.list.filter(c=>c.heir&&!c.ally&&!c.done&&!c.out);
   const crook=pool.filter(c=>heirs[c.heir].kind);
   if(crook.length&&pool.length>1){
     const c=crook[floor(base.rand()*crook.length)],rest=pool.filter(b=>b!==c),b=rest[floor(base.rand()*rest.length)];
     b.slow=max(b.slow,1.15);c.pulse=.5;
     const kind=heirs[c.heir].kind==='any'?'paper':heirs[c.heir].kind,set=gossip[kind];
     base.ticker={text:set[floor(base.rand()*set.length)].replace('{a}',heirs[c.heir].name).replace('{b}',heirs[b.heir].name),left:4.6,who:c.heir}
   }
 }
}
const gossip={
 paper:['{a} is suing {b}. For rubbernecking.','{a} just served {b} at two hundred miles an hour.','{b} has been subpoenaed by {a}. Again.'],
 cork:['{b} has discovered {a}\'s champagne. With all four tires.','{a} toasts {b}. {b} is now sideways.','A very good vintage, and {b} is spinning in it.'],
 update:['{a} updated {b} without consent.','{b} must now accept cookies from {a}.','{b} is at 99 percent. {b} has been at 99 percent for a while.'],
 gravity:['{a} has made {b} heavier. Academically.','{b} is experiencing {a}\'s thesis.','{a} turned up gravity. {b} noticed first.'],
 horn:['{a} is playing the new single at {b}.','{b} requested silence. {a} does not take requests.','{a} held a note. {b} held a wall.']
};
function sustain(base,r,threat,sharp,marge=false){
 const a=r.a,c=threat.from,law=r.law;
 law.threat=null;law.sustained++;law.streak++;law.best=max(law.best,law.streak);if(sharp)law.prejudice++;
 const punish=(b,k)=>{b.slow=max(b.slow,1.75*k);b.v*=1-.36*k;b.pulse=.73;b.nitroFire=b.boost=0};
 punish(c,1);
 if(sharp)for(const b of base.list)if(b.heir&&!b.ally&&b!==c&&!b.done&&!b.out&&abs(b.s-a.s)<140)punish(b,.6);
 addFuel(a,sharp?.34:.2);a.turbo=max(a.turbo,sharp?1.9:1.05);a.boost=max(a.boost,a.turbo);
 r.flash=max(r.flash,sharp?.7:.45);r.camKick=max(r.camKick,.15);
 rule(r,marge?'marge':sharp?'prejudice':'sustained',threat.name);emit(r,sharp?'prejudice':'sustained')
}
function suffer(base,r,t){
 const a=r.a,law=r.law,soft=base.level===0?.62:1;
 law.threat=null;
 if(a.out||a.done)return;
 if(a.shield>0||a.inv>.1){rule(r,'blocked',t.name);return}
 law.hits++;law.streak=0;r.shake=max(r.shake,.2);rule(r,t.called?'overruled':'hit',t.name);emit(r,'cheat_'+t.kind);
 if(t.kind==='paper')law.paper=3.3*soft;
 else if(t.kind==='cork'){a.slip=max(a.slip,1.05*soft);a.vx+=(base.rand()<.5?-1:1)*5*soft}
 else if(t.kind==='update'){law.update=2.3*soft;a.slow=max(a.slow,1.2*soft);stopJet(a)}
 else if(t.kind==='gravity'){a.v*=1-.26*soft;a.slow=max(a.slow,1.15*soft)}
 else{a.vx+=(a.x>0?-1:1)*12*soft;a.v*=1-.07*soft;r.shake=.34}
}
function counsel(base,r,input,dt){
 const a=r.a,law=r.law,press=!!input.objection&&!r.pressed.objection;
 r.pressed.objection=!!input.objection;
 law.shout=max(0,law.shout-dt);law.update=max(0,law.update-dt);
 law.paper=max(0,law.paper-dt*(1+1.7*a.drift+abs(input.steer||0)*.7));
 // Drafting a friend, or the one driver out here who seems to like you.
 const pull=base.list.find(c=>(c.ally||c.heir==='seven')&&!c.done&&c.path===a.path&&c.s-a.s>5&&c.s-a.s<46&&!a.airtime);
 law.draft=damp(law.draft,pull?1:0,pull?3:6,dt);law.draftWho=pull?.heir||law.draftWho;
 if(pull&&!a.spray)addFuel(a,dt*(pull.ally?.022:.034));
 const t=law.threat;
 if(a.done||a.out){law.threat=null;return}
 if(!t){
   if(press&&law.shout<=0){law.shout=1.6;rule(r,'nothing');emit(r,'object')}
   return
 }
 t.left-=dt;
 if(press&&!t.called){
   law.shout=1;emit(r,'object');
   if(t.left<=t.sharp)return sustain(base,r,t,true);
   if(t.left<=t.win)return sustain(base,r,t,false);
   t.called=true;rule(r,'early',t.name)
 }
 if(t.marge&&!t.called&&t.left<t.win*.4)return sustain(base,r,t,false,true);
 if(t.left<=0)suffer(base,r,t)
}

// Keep the family close enough to cheat. The leash is long on Expert.
// Marge aims to run just ahead of you, where you can use her draft.
const leash=[[.25,.13,95],[.075,.125,110],[.045,.03,160]];
function packPace(r,c){
 if(!r.plan)return 1;
 const gap=r.a.s-c.s,home=r.a.s>r.total-420?.45:1;
 if(c.ally)return 1+clamp((gap+17)/120,-.2,.17);
 const [up,down,far]=leash[r.level];
 return 1+clamp((gap-10-6*c.id)/far,-1,home)*(gap>0?up:down)
}
// Drift assist holds the slide for new drivers. A forced update takes nitro.
function steadyHand(base,r,input){
 // Same object back: one tap is recognised by identity across physics steps.
 const a=r.a,out=input===idleInput?{...input}:input;
 if(base.assist?.[r.player]&&!a.airtime&&a.v>20){
   const road=a.path||r.route;
   if(road.driftAt(a.s)||road.driftAt(a.s+8))out.drift=true
 }
 if(r.law?.update>0)out.nitro=out.nitroTap=false;
 return out
}
