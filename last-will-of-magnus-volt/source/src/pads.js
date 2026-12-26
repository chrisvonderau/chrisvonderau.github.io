// Two controllers, two keyboards halves, one set of menus.
class Pads{
 constructor(){this.slots=[-1,-1];this.prev=[{},{}];this.now=[null,null];this.repeat=0;this.dir='';this.seen=false}
 poll(){
   const raw=navigator.getGamepads?[...navigator.getGamepads()].filter(p=>p&&p.connected&&p.buttons.length>9):[];
   for(let i=0;i<2;i++)if(!raw.some(p=>p.index===this.slots[i]))this.slots[i]=-1;
   for(const p of raw)if(!this.slots.includes(p.index)){const k=this.slots.indexOf(-1);if(k>=0)this.slots[k]=p.index}
   for(let i=0;i<2;i++){
     const p=raw.find(q=>q.index===this.slots[i]);
     if(!p){if(this.now[i])this.prev[i]={};this.now[i]=null;continue}
     const b=k=>!!(p.buttons[k]&&(p.buttons[k].pressed||p.buttons[k].value>.4)),v=k=>p.buttons[k]?.value||0;
     const x=p.axes[0]||0,y=p.axes[1]||0;
     this.prev[i]=this.now[i]||{};
     this.now[i]={pad:p,x,y,steer:b(14)?-1:b(15)?1:steerAxis(clamp(x,-1,1),.13),a:b(0),b:b(1),X:b(2),Y:b(3),lb:b(4),rb:b(5),lt:v(6)>.22,rt:v(7)>.12,select:b(8),start:b(9),
       up:b(12)||y<-.6,down:b(13)||y>.6,left:b(14)||x<-.6,right:b(15)||x>.6};
     if(!this.seen&&(this.now[i].a||this.now[i].start)){this.seen=true}
   }
   this.count=this.now.filter(Boolean).length
 }
 edge(i,k){return !!(this.now[i]?.[k]&&!this.prev[i][k])}
 any(k){return this.edge(0,k)||this.edge(1,k)}
 drive(i){
   const p=this.now[i];
   return p?{steer:p.steer,gas:p.rt,drift:p.lt,nitro:p.a||p.rb,nitroTap:this.edge(i,'a')||this.edge(i,'rb'),item:p.X,objection:p.b||p.lb,reset:this.edge(i,'Y')}:null
 }
 rumble(i,strong,weak,ms){
   if(!opt.rumble)return;
   const v=this.now[i]?.pad.vibrationActuator;
   try{v?.playEffect?.('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:strong,weakMagnitude:weak})?.catch?.(()=>{})}catch(_){}
 }
}
const pads=new Pads();
const shakes={rail:[.55,.35,130],rub:[.35,.4,90],land:[.6,.3,150],fall:[.9,.7,420],hit:[.7,.7,260],nitro:[.2,.55,190],perfectJet:[.45,.9,320],burst:[.12,.45,130],pad:[.15,.4,110],jump:[.1,.35,90],
 warning:[0,.5,140],object:[.35,.2,70],sustained:[.8,.6,210],prejudice:[1,1,420],cheat_paper:[.4,.7,280],cheat_cork:[.6,.8,380],cheat_update:[.25,.9,420],cheat_gravity:[1,.3,480],cheat_horn:[1,1,520],finish:[.7,.9,600],go:[.4,.6,240],beep:[0,.25,70]};
function rumbleFor(r,q){
 const s=shakes[q.type];if(!s)return;
 if(q.type==='go'||q.type==='beep'){for(let i=0;i<(r.base?2:1);i++)pads.rumble(i,...s);return}
 pads.rumble(r.player||0,...s)
}
// ---- menus: every visible button can be reached with a stick or arrow keys
const layers=['#scene:not([hidden])','#dialog:not([hidden])','#boardView:not([hidden])','#filmView:not([hidden])','#title:not([hidden])','#inspect:not([hidden])','#garage:not([hidden])'];
const Nav={
 node:null,
 pool(){
   for(const q of layers){const root=$(q);if(root&&root.offsetParent!==null||root&&getComputedStyle(root).position==='fixed'&&!root.hidden){
     if(q.startsWith('#boardView')&&el('afterRace').hidden||q.startsWith('#filmView')&&el('afterRace').hidden)continue;
     return [...root.querySelectorAll('button,[data-act]')].filter(b=>!b.hidden&&!b.disabled&&b.offsetWidth>4&&b.getClientRects().length)
   }}
   return []
 },
 show(n){
   if(this.node&&this.node!==n)this.node.classList.remove('nav');
   this.node=n;if(!n)return;
   n.classList.add('nav');n.scrollIntoView?.({block:'nearest',inline:'nearest'})
 },
 clear(){if(this.node)this.node.classList.remove('nav');this.node=null},
 ensure(){
   const list=this.pool();
   if(this.node&&list.includes(this.node))return this.node;
   const pick=list.find(b=>b.classList.contains('hot'))||list.find(b=>b.classList.contains('active'))||list[0];
   this.show(pick||null);return pick
 },
 move(dx,dy){
   const list=this.pool(),had=this.node&&list.includes(this.node),from=this.ensure();
   if(!had||!from)return;
   const a=from.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;
   let best=null,cost=Infinity;
   for(const n of list){
     if(n===from)continue;
     const b=n.getBoundingClientRect(),x=b.left+b.width/2-ax,y=b.top+b.height/2-ay;
     const along=dx?x*dx:y*dy,gap=dx?max(0,b.top-a.bottom,a.top-b.bottom):max(0,b.left-a.right,a.left-b.right),off=dx?abs(y):abs(x);
     if(along<4)continue;
     const c=along+gap*3.2+off*.35;if(c<cost){cost=c;best=n}
   }
   if(best){this.show(best);audioEngine.sample('tick',.35)}
 },
 press(){const n=this.ensure();if(n){n.click();setTimeout(()=>{if(!this.node?.isConnected)this.node=null},0)}},
 back(){
   if(!el('scene').hidden){Story.skip();return}
   if(G.sheet==='pause'){resume();return}
   if(G.sheet){closeSheet();return}
   if(G.screen==='results'){if(G.post?.view||G.post?.auto)skipReel();return}
   if(G.screen==='inspect'){doAction('home');return}
   if(G.screen==='home'){doAction('title');return}
 }
};
function menuPads(now){
 const p=pads.now[0]&&(pads.now[0].up||pads.now[0].down||pads.now[0].left||pads.now[0].right)?pads.now[0]:pads.now[1]||pads.now[0];
 const dir=!p?'':p.up?'up':p.down?'down':p.left?'left':p.right?'right':'';
 if(dir&&(dir!==pads.dir||now>pads.repeat)){
   pads.repeat=now+(dir!==pads.dir?380:130);
   if(!el('scene').hidden){if(!Story.choices())return void(pads.dir=dir)}
   Nav.move(dir==='left'?-1:dir==='right'?1:0,dir==='up'?-1:dir==='down'?1:0)
 }
 pads.dir=dir;
 if(pads.any('a')){audioEngine.unlock();audioEngine.set(opt.sound,opt.music);if(!el('scene').hidden&&!Story.choices())Story.next();else Nav.press()}
 if(pads.any('b'))Nav.back();
 if(pads.any('start')){
   if(G.sheet==='pause')resume();
   else if(!el('scene').hidden)Story.skip();
   else if(G.screen==='home'&&!G.sheet)doAction('start')
 }
 if(G.screen==='home'&&!G.sheet&&el('scene').hidden){if(pads.any('lb'))doAction('prev');if(pads.any('rb'))doAction('next')}
}
