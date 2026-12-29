// DOM layer for the black-hole dive: score pips, captions, reticle, threat marks, pause menu, touch input.
const CSS = `
#dive{position:fixed;inset:0;z-index:10000;pointer-events:auto;touch-action:none;color:#eafcff;font:14px/1.4 "Avenir Next","Segoe UI",system-ui,sans-serif;user-select:none;-webkit-user-select:none;overflow:hidden}
#dive *{box-sizing:border-box}
#dive .top{position:absolute;left:0;right:0;top:calc(10px + env(safe-area-inset-top,0px));text-align:center;pointer-events:none;text-shadow:0 1px 8px #000,0 0 3px #000}
#dive .kicker{font:600 11px ui-monospace,Menlo,monospace;letter-spacing:.3em;text-transform:uppercase;color:#8ff6ee}
#dive.final .kicker{color:#ffd58c}
#dive .pips{display:flex;gap:7px;justify-content:center;margin:8px 0 4px}
#dive .pips i{width:22px;height:8px;border-radius:5px;background:#ffffff26;border:1px solid #ffffff55}
#dive .pips i.now{border-color:#fff;background:#ffffff66}
#dive .pips i.hit{background:#5fffe8;border-color:#c9fff7;box-shadow:0 0 10px #5fffe8}
#dive.final .pips i.hit{background:#ffc766;border-color:#ffedc4;box-shadow:0 0 10px #ffc766}
#dive .pips i.miss{background:#ff6a5a99;border-color:#ff9d92}
#dive .score{font-size:13px;letter-spacing:.06em}
#dive .btns{position:absolute;right:calc(10px + env(safe-area-inset-right,0px));top:calc(78px + env(safe-area-inset-top,0px));display:flex;flex-direction:column;gap:8px}
#dive button{font:600 14px "Avenir Next",system-ui,sans-serif;color:#eafcff;background:#06121ecc;border:1px solid #7fd9d455;border-radius:10px;min-height:44px;min-width:64px;padding:8px 14px;cursor:pointer;touch-action:manipulation}
#dive button.hot{background:#ffca84;color:#201409;border-color:#fff0ce}
#dive .cap{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom,0px));width:min(640px,92vw);text-align:center;pointer-events:none;background:#040c16c4;border:1px solid #7fd9d433;border-radius:12px;padding:9px 14px;transition:opacity .35s}
#dive .cap b{display:block;font:700 10px ui-monospace,Menlo,monospace;letter-spacing:.3em;color:#8ff6ee;margin-bottom:2px}
#dive .card{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:min(460px,88vw);text-align:center;pointer-events:none;background:#040c16e0;border:1px solid #7fd9d455;border-radius:16px;padding:18px 20px;transition:opacity .4s}
#dive .card h2{margin:0 0 8px;font:400 clamp(24px,5vw,38px)/1.1 Didot,"Bodoni 72",Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#fff2da}
#dive .card p{margin:6px 0;color:#d4e6f0;font-size:14px}
#dive .card p b{color:#ffd28f}
#dive .ret{position:absolute;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border:2px solid #ffb454;border-radius:50%;pointer-events:none;box-shadow:0 0 12px #ffb45488}
#dive .ret:before,#dive .ret:after{content:"";position:absolute;left:50%;top:50%;background:#ffb454;transform:translate(-50%,-50%)}
#dive .ret:before{width:62px;height:1px}#dive .ret:after{height:62px;width:1px}
#dive .ret.cpu{opacity:.45;border-style:dashed}
#dive .ret.fire{border-color:#fff;transform-origin:center}
#dive .ret span{position:absolute;left:50%;top:calc(100% + 9px);transform:translateX(-50%);font:700 9px ui-monospace,monospace;letter-spacing:.2em;color:#ffcf8a;white-space:nowrap;text-shadow:0 0 4px #000}
#dive .mark{position:absolute;left:0;top:0;pointer-events:none;border:2px solid #ff6a5a;border-radius:6px;transform:translate(-50%,-50%) rotate(45deg);box-shadow:0 0 10px #ff6a5a99}
#dive .hurt{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 110px 30px #ff2a1a;opacity:0}
#dive .menu{position:absolute;inset:0;background:#02070ecc;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
#dive .menu h2{margin:0 0 6px;font:400 30px Didot,Georgia,serif;letter-spacing:.24em;text-transform:uppercase}
#dive .menu button{width:min(280px,80vw)}
#dive [hidden]{display:none!important}
@media (max-height:480px){#dive .card{padding:10px 14px}#dive .card p{font-size:12px;margin:3px 0}#dive .btns{top:10px;flex-direction:row}#dive .cap{font-size:12px;padding:6px 10px;width:min(520px,70vw)}}
`;

export class DiveUI {
  constructor({ final, onPause, onSkip, onFull, onDrag, onTap }) {
    this.style = document.createElement('style'); this.style.textContent = CSS; document.head.append(this.style);
    const root = this.root = document.createElement('div'); root.id = 'dive'; if (final) root.className = 'final';
    root.innerHTML = `<div class="hurt"></div><div class="marks"></div><div class="ret"><span></span></div>
      <div class="top"><div class="kicker">${final ? 'Return corridor · 4 gates to pass' : 'Black hole · 4 gates save the cargo'}</div><div class="pips">${'<i></i>'.repeat(8)}</div><div class="score"></div></div>
      <div class="btns"><button data-a="pause" aria-label="Pause">Pause</button><button data-a="skip">${final ? 'Abort' : 'Skip'}</button></div>
      <div class="cap" style="opacity:0"><b>TALLY</b><span></span></div>
      <div class="card"></div>
      <div class="menu" hidden><h2>Paused</h2><button data-m="resume">Resume</button><button data-m="full">Full screen</button><button data-m="skip">${final ? 'Abort departure' : 'Skip the dive'}</button></div>`;
    document.body.append(root);
    const q = (s) => root.querySelector(s);
    this.hurtEl = q('.hurt'); this.ret = q('.ret'); this.retLabel = q('.ret span'); this.marksEl = q('.marks'); this.score = q('.score');
    this.pips = [...root.querySelectorAll('.pips i')]; this.cap = q('.cap'); this.capText = q('.cap span'); this.card = q('.card'); this.menu = q('.menu');
    this.items = [...this.menu.querySelectorAll('button')]; this.sel = 0; this.marks = [];
    q('[data-a=pause]').onclick = () => onPause(); q('[data-a=skip]').onclick = () => onSkip();
    const acts = { resume: () => onPause(), full: onFull, skip: onSkip };
    this.items.forEach((b, i) => { b.onclick = () => acts[b.dataset.m](); b.onpointerenter = () => this.select(i); });
    this.select(0);
    // drag to steer (relative, so the finger never has to cover the ship); a quick tap shoots
    const pts = new Map(); let steer = null;
    root.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || !this.menu.hidden) return;
      e.preventDefault(); try { root.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() });
      if (steer === null) steer = e.pointerId;
    });
    root.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId); if (!p) return;
      if (e.pointerId === steer) onDrag(e.clientX - p.x, e.clientY - p.y);
      p.x = e.clientX; p.y = e.clientY;
    });
    const up = (e) => {
      const p = pts.get(e.pointerId); if (!p) return;
      pts.delete(e.pointerId);
      if (e.type === 'pointerup' && performance.now() - p.t < 260 && Math.hypot(p.x - p.x0, p.y - p.y0) < 14) onTap(p.x, p.y);
      if (steer === e.pointerId) steer = pts.size ? pts.keys().next().value : null;
    };
    root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
    root.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  select(i) { this.sel = (i + this.items.length) % this.items.length; this.items.forEach((b, n) => b.classList.toggle('hot', n === this.sel)); }
  paused(on) { this.menu.hidden = !on; if (on) this.select(0); }
  pip(i, state) { this.pips[i].className = state; }
  say(text) { this.capText.textContent = text; this.cap.style.opacity = 1; }
  quiet() { this.cap.style.opacity = 0; }
  showCard(html) { this.card.innerHTML = html; this.card.style.opacity = 1; }
  hideCard() { this.card.style.opacity = 0; }
  reticle(x, y, { cpu, label, visible, firing }) {
    const e = this.ret; e.hidden = !visible; if (!visible) return;
    e.style.transform = `translate(${x}px,${y}px) scale(${firing ? 0.8 : 1})`;
    if (e._cpu !== cpu) { e._cpu = cpu; e.classList.toggle('cpu', cpu); }
    if (this.retLabel.textContent !== label) this.retLabel.textContent = label;
  }
  mark(i, x, y, size) {
    let m = this.marks[i];
    if (!m) { m = this.marks[i] = document.createElement('div'); m.className = 'mark'; this.marksEl.append(m); }
    m.hidden = false; m.style.left = x + 'px'; m.style.top = y + 'px'; m.style.width = m.style.height = size + 'px';
  }
  hideMarks(from) { for (let i = from; i < this.marks.length; i++) this.marks[i].hidden = true; }
  dispose() { this.root.remove(); this.style.remove(); }
}
