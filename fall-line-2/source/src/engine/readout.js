import {wordmark} from './marks.js';

// Keep the same identity during a slow first frame or graphics recovery.
// The contour rings are drawn without needing a rendering context.
function contours(){
  let paths='';
  for(let side=0;side<2;side++)for(let i=1;i<=32;i++){
    let d='';
    for(let j=0;j<128;j++){
      const a=j*Math.PI/64,phase=i*.06+side;
      const r=i*19*(1+.09*Math.sin(4*a+phase)+.046*Math.cos(7*a-phase)+.015*Math.sin(17*a+2*phase));
      const x=(side?1530:126)+r*Math.cos(a)+.38*r*Math.sin(a);
      const y=(side?136:834)+r*.83*Math.sin(a);
      d+=(j?'L':'M')+Math.round(x)+' '+Math.round(y);
    }
    paths+='<path d="'+d+'Z" opacity="'+(i%5===0?.24:.095)+'"/>';
  }
  return '<svg class="elevation" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#6ba2d7" aria-hidden="true">'+paths+'</svg>';
}
export function readout(reason,language){
  const panel=document.getElementById('readout')||document.createElement('div');
  if(!panel.id){
    panel.id='readout';panel.setAttribute('role','status');
    document.body.append(panel);
  }
  panel.innerHTML=contours()+wordmark;
  if(!reason)return;
  let lang=language||new URLSearchParams(location.search).get('lang');
  try{lang||=JSON.parse(localStorage.getItem('rimefall-1'))?.settings?.language;}catch{}
  const zh=(lang||navigator.language).startsWith('zh');
  const text={
    graphics:zh?'無法啟動 3D 畫面。請確認瀏覽器支援 WebGL 2，並已開啟硬體加速。':'Graphics unavailable. Check that your browser supports WebGL 2 and hardware acceleration is on.',
    restore:zh?'已暫停，正在恢復 3D 畫面。重新載入會結束本趟滑行。':'Paused while graphics recover. Reloading will end this run.',
    error:zh?'無法載入雪山。請重新載入遊戲。':'The mountain could not load. Please reload the game.'
  };
  const info=document.createElement('div'),button=document.createElement('button');
  info.textContent=text[reason];
  button.textContent=zh?'重新載入':'Reload';
  button.onclick=()=>location.reload();
  panel.append(info,button);
}
