'use strict'
const snacks=(()=>{
 const synth=window.speechSynthesis, canSpeak=!!(synth&&window.SpeechSynthesisUtterance)
 let on=read('speak',false),last='',token=0,utterance=null,timeout
 const toggle=$('#speak'), repeat=$('#repeat'),state=$('#talkState'), cast=$('#cast')
 function face(img,i){
  const box=document.createElement('span')
  box.className='snacks';img.replaceWith(box);box.append(img)
  box.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" viewBox="0 0 1254 1254">
   <defs><linearGradient id="feather${i}" x2=".2" y2="1"><stop stop-color="#fff2dc"/><stop offset="1" stop-color="#fbe7cf"/></linearGradient><linearGradient id="bill${i}" x2="0" y2="1"><stop stop-color="#df7006"/><stop offset=".75" stop-color="#ffb51b"/><stop offset="1" stop-color="#ffdf6d"/></linearGradient></defs>
   <g class="blink" fill="url(#feather${i})">
   <path d="M399 395Q425 297 512 316 Q593 341 592 461L577 474Q521 446 454 471L418 468Z"/>
   <path d="M654 312Q654 260 692 261 Q745 253 777 374L710 401L662 382Z"/>
   <path d="M423 425 Q492 340 565 412M672 346Q702 290 756 341" stroke="#241622" stroke-width="15" stroke-linecap="round" fill="none"/></g>
   <g class="jaw"><path d="M508 499Q614 526 749 491L737 596Q718 740 611 680Q559 645 508 499" fill="url(#feather${i})"/>
   <path class="bill" fill="url(#bill${i})" stroke="#491b11" stroke-linejoin="round" stroke-width="9" d="M507 493Q590 560 694 501L748 488Q715 580 632 582Q565 584 507 493Z"/>
   <path fill="none" d="M511 491Q589 554 694 501Q715 492 748 488" stroke="#421513" stroke-width="10"/></g>
   </svg>`)
 }
 ;[$('.captain img'),$('.chatHead img')].forEach(face)
 const bodies=$$('.snacks')
 const set=(name,value)=>bodies.forEach(b=>b.classList.toggle(name,value))
 function populate(){
  if(!canSpeak)return
  const voices=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith('en')&&v.localService)
  const options=voices.filter(v=>!/bells|bahh|bad news|boing|bubbles|cellos|whisper|wobble|trinoids|zarvox|hysterical|organ|superstar|jester|good news/i.test(v.name))
  const preferred=['Eddy','Daniel','Aaron','Alex','Tom','Samantha','Karen','Moira']
  function priority(v){let i=preferred.findIndex(s=>v.name.startsWith(s));return (i<0?99:i)+(v.lang==='en-US'?0:.5)}
  options.sort((a,b)=>priority(a)-priority(b))
  cast.replaceChildren(...options.map(v=>new Option(v.name.split(' (')[0]+' · '+v.lang,v.voiceURI)))
  if(!options.length)cast.add(new Option('Device default',''))
  else if(options.some(v=>v.voiceURI===read('cast','')))cast.value=read('cast','')
 }
 function label(){
  toggle.textContent=on?'Voice on':'Voice off'
  toggle.setAttribute('aria-pressed',String(on))
  repeat.disabled=!canSpeak
 }
 function stop(){
  token++;clearTimeout(timeout)
  if(utterance&&synth)synth.cancel()
  utterance=null;set('speaking',false);set('beat',false)
  repeat.textContent='Replay';state.textContent=''
 }
 function speak(text,once=false){
  stop();last=text
  if(!chat.open||(!once&&!on))return
  if(!canSpeak){state.textContent='Try Safari or Chrome for speech.';return}
  const id=token
  const u=new SpeechSynthesisUtterance(text.replace(/[*#_]/g,'').replace(/\bWASD\b/gi,'W A S D').replace(/\bNC\b/g,'North Carolina').replace(/\p{Extended_Pictographic}/gu,''))
  utterance=u
  const v=synth.getVoices().find(v=>v.voiceURI===cast.value)
  if(v)u.voice=v
  u.lang=v?.lang||'en-US';u.rate=1.02;u.pitch=1.17
  function fail(){if(id!==token)return;stop();state.textContent='Speech unavailable. Try Replay or a different voice.'}
  u.onstart=()=>{if(id!==token)return;clearTimeout(timeout);set('speaking',true);state.textContent='Speaking…';repeat.textContent='Stop'}
  u.onboundary=()=>{if(id!==token)return;set('beat',true);setTimeout(()=>{if(id===token)set('beat',false)},95)}
  u.onend=()=>{if(id===token)stop()};u.onerror=fail
  repeat.textContent='Stop';state.textContent='Starting voice…'
  timeout=setTimeout(fail,6000);try{synth.speak(u)}catch{fail()}
 }
 const greeting="Ahoy! Captain Snacks here. Who’s playing today? And more importantly, who's bringing the fries?"
 function react(kind){for(const c of ['thinking','cheer','fries'])set(c,c===kind)}
 toggle.onclick=()=>{on=!on;save('speak',on);label();if(on)speak(last||greeting);else stop()}
 repeat.onclick=()=>utterance?stop():speak(last||greeting,true)
 cast.onchange=()=>{save('cast',cast.value);speak("Ahoy, matey! I’m Captain Snacks. Let’s play!",true)}
 chat.addEventListener('close',()=>{react('');stop()})
 window.addEventListener('pagehide',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 populate();synth?.addEventListener('voiceschanged',populate);label()
 return {open(){if(!canSpeak)state.textContent='Use Chrome or Safari for speech.';else speak(last||greeting)},
  thinking(){stop();react('thinking')},
  answer(text,q){react(/fries|snack|food|hungry/i.test(q)?'fries':'cheer');speak(text)},
  reset(){last='';stop();react('')}}
})()
