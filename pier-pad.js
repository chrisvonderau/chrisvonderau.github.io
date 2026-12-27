// D-pad or left stick to navigate, A to activate, B to go back.
(()=>{
let last=0,held=false,slot=0
function step(t){
 requestAnimationFrame(step)
 const pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean);if(!pad)return
 const down=i=>pad.buttons[i]?.pressed,a=down(0),b=down(1)
 const x=down(15)?1:down(14)?-1:Math.abs(pad.axes[0])>.62?Math.sign(pad.axes[0]):0
 const y=down(13)?1:down(12)?-1:Math.abs(pad.axes[1])>.62?Math.sign(pad.axes[1]):0
 if(!a&&!b&&!x&&!y){held=false;last=0;return}
 if(held||t-last<205)return
 last=t
 const box=document.querySelector('dialog[open]')||document.body
 const nodes=Array.from(box.querySelectorAll('button:not(:disabled),a[href],input,select,summary')).filter(e=>e.offsetWidth&&e.offsetHeight)
 const current=document.activeElement
 if(b){held=true;if(box!==document.body)box.close();else{document.querySelector('[data-go=all]').focus();window.scrollTo(0,0)}return}
 if(a){held=true;if(nodes.includes(current))current.click();else nodes[0]?.focus();return}
 if(!nodes.includes(current)){nodes[0]?.focus();return}
 if(current.tagName==='SELECT'&&x){current.selectedIndex=Math.max(0,Math.min(current.options.length-1,current.selectedIndex+x));current.dispatchEvent(new Event('change'));return}
 const center=e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
 const [cx,cy]=center(current);let best=Infinity,target
 for(const el of nodes){if(el===current)continue;const [ex,ey]=center(el),dx=ex-cx,dy=ey-cy
 const forward=y?dy*y:dx*x,side=Math.abs(y?dx:dy)
 if(forward<9)continue
 const cost=forward+side*2+side*side/(forward+1)
 if(cost<best){best=cost;target=el}}
 if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',inline:'nearest'})}
}
requestAnimationFrame(step)
})()
