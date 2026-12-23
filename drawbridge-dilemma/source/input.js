/* ---------- keyboard ---------- */
const KMAP1 = { Space: 'lift', KeyS: 'lower', KeyR: 'radio', KeyW: 'wave', KeyE: 'clear' };
const KMAP2 = { ArrowUp: 'lift', ArrowDown: 'lower', KeyL: 'radio', KeyK: 'wave', KeyJ: 'clear' };
addEventListener('keydown', e => {
  wake(); usedKeysOrPad = true;
  const c = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) e.preventDefault();
  if (e.repeat) return;
  kbDown[c] = true;
  if (G.state === 'play') {
    if (c === 'KeyP' || c === 'Escape') return pause();
    if (G.intro && (c === 'Enter' || c === 'Space')) return skipIntro();
    if (c === 'KeyM') return toggleMute();
    if (c === 'KeyF') return toggleFS();
    kbHit.add(c);
    return;
  }
  // menus
  if (c === 'KeyM') return toggleMute();
  if (c === 'KeyF') return toggleFS();
  if (c === 'ArrowUp') moveFocus(0, -1); else if (c === 'ArrowDown') moveFocus(0, 1);
  else if (c === 'ArrowLeft') moveFocus(-1, 0); else if (c === 'ArrowRight') moveFocus(1, 0);
  else if (c === 'Enter' || c === 'Space' || c === 'NumpadEnter') menuConfirm();
  else if (c === 'Escape' || c === 'KeyP' || c === 'Backspace') menuBack();
});
addEventListener('keyup', e => { kbDown[e.code] = false; });
function kbSource(map) {
  const o = { lift: 0, liftPress: false, lowerPress: false, radio: false, wave: false, clear: false };
  for (const k in map) {
    const a = map[k];
    if (a === 'lift') { if (kbDown[k]) o.lift = 1; if (kbHit.has(k)) o.liftPress = true; }
    else if (kbHit.has(k)) { if (a === 'lower') o.lowerPress = true; else o[a] = true; }
  }
  return o;
}

/* ---------- touch ---------- */
function bindTouch(id, fn) {
  const el = $(id);
  el.addEventListener('pointerdown', e => { e.preventDefault(); wake(); try { el.setPointerCapture(e.pointerId); } catch (x) {} fn(true); });
  const up = e => { fn(false); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
  el.addEventListener('contextmenu', e => e.preventDefault());
}
bindTouch('tLift', on => { touchSt.lift = on; if (on) touchSt.hits.add('liftPress'); });
bindTouch('tLower', on => { if (on) touchSt.hits.add('lowerPress'); });
bindTouch('tRadio', on => { if (on) touchSt.hits.add('radio'); });
bindTouch('tWave', on => { if (on) touchSt.hits.add('wave'); });
bindTouch('tClear', on => { if (on) touchSt.hits.add('clear'); });
function touchSource() {
  const h = touchSt.hits;
  return { lift: touchSt.lift ? 1 : 0, liftPress: h.has('liftPress'), lowerPress: h.has('lowerPress'), radio: h.has('radio'), wave: h.has('wave'), clear: h.has('clear') };
}
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

/* ---------- gamepads ---------- */
function pollPads() {
  const raw = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
  pads = raw.filter(p => p && p.connected).sort((a, b) => a.index - b.index).slice(0, 2);
  return pads.map((p, slot) => {
    const prev = padPrev[p.index] || { b: [], up: false, down: false, left: false, right: false };
    const b = p.buttons.map(x => x.pressed || x.value > 0.5), val = i => (p.buttons[i] ? p.buttons[i].value : 0);
    const ay = p.axes[1] || 0, ax = p.axes[0] || 0;
    const dirs = { up: b[12] || ay < -0.55, down: b[13] || ay > 0.6, left: b[14] || ax < -0.6, right: b[15] || ax > 0.6 };
    const hit = i => b[i] && !prev.b[i], dHit = k => dirs[k] && !prev[k];
    padPrev[p.index] = Object.assign({ b }, dirs);
    if (b.some(x => x)) { usedKeysOrPad = true; wake(); }
    const lift = Math.max(b[0] ? 1 : 0, val(7) > 0.08 ? clamp(val(7) * 1.15, 0.3, 1) : 0, ay < -0.3 ? clamp(-ay * 1.2, 0.3, 1) : 0, b[12] ? 1 : 0);
    return {
      pad: p, slot,
      src: { lift, liftPress: hit(0) || hit(7) || dHit('up'), lowerPress: hit(1) || dHit('down'), radio: hit(2), wave: hit(3), clear: hit(4) || hit(5) },
      menu: { up: dHit('up'), down: dHit('down'), left: dHit('left'), right: dHit('right'), a: hit(0), b: hit(1), start: hit(9), view: hit(8) }
    };
  });
}
addEventListener('gamepadconnected', e => { wake(); const n = (navigator.getGamepads ? Array.from(navigator.getGamepads()) : []).filter(p => p && p.connected).length; toast('🎮 Controller connected: Player ' + Math.min(n, 2)); Snd.select(); updatePadLine(); });
addEventListener('gamepaddisconnected', () => { toast('🎮 Controller disconnected'); updatePadLine(); if (G.state === 'play') pause(); });
function merge(list) {
  const o = { lift: 0, liftPress: false, lowerPress: false, radio: false, wave: false, clear: false };
  for (const s of list) { if (!s) continue; o.lift = Math.max(o.lift, s.lift); for (const k of ['liftPress', 'lowerPress', 'radio', 'wave', 'clear']) o[k] = o[k] || s[k]; }
  return o;
}

function btnsIn(id) { return Array.from($(id).querySelectorAll('.btn')).filter(b => b.offsetParent !== null && !b.disabled); }
function clearFocus() { if (focusEl) focusEl.classList.remove('focus'); focusEl = null; }
function setFocus(b) { if (!b) return; clearFocus(); focusEl = b; b.classList.add('focus'); try { b.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
function moveFocus(dx, dy) {
  const id = curScreen(); if (!id) return; const bs = btnsIn(id); if (!bs.length) return;
  if (!focusEl || !bs.includes(focusEl)) { setFocus(defaultBtn(id) || bs[0]); Snd.click(); return; }
  const r = focusEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let best = null, bd = Infinity;
  for (const b of bs) {
    if (b === focusEl) continue; const q = b.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy;
    const along = x * dx + y * dy; if (along <= 6) continue;
    const score = along + Math.abs(x * dy - y * dx) * 2.5; if (score < bd) { bd = score; best = b; }
  }
  if (best) { setFocus(best); Snd.click(); }
}
function menuConfirm() {
  const id = curScreen(); if (!id) return;
  if (!focusEl || !btnsIn(id).includes(focusEl)) setFocus(defaultBtn(id));
  if (focusEl) focusEl.click();
}