// HUSTLER 2.0 input. Ported from Byrnes Pool Hall (Vonderau Games), the owner's own game: the aiming curves, gains,
// hold-to-draw timing, trigger mapping and gestures below are his numbers, unchanged. Do not tune them.
// createInput(canvas, hooks) -> {update(dt), lastDevice, pads, padCount(), isStroking(), cancelStroke(), resetSpin(), rumble()}
// hooks: shoot commitPlace cyclePocket choosePocket toggleView pause replay replayCtl skipReplay coach pushOut
//        pick(clientX,clientY)->{x,y}|null  toScreen(x,y,z)->{x,y}|null  ui (createUI result)  sound {uiMove,uiBack,unlock}  settings
let live = null;

// One low-level buzz. Safari and Firefox may have no actuator, or only the older pulse(): both are fine.
function play(pad, strong, weak, ms) {
  try {
    const va = pad && pad.vibrationActuator;
    if (va && va.playEffect) va.playEffect(va.type || 'dual-rumble', {startDelay: 0, duration: ms, strongMagnitude: strong, weakMagnitude: weak})?.catch?.(() => {});
    else pad?.hapticActuators?.[0]?.pulse?.(Math.max(strong, weak), ms)?.catch?.(() => {});
  } catch (_) {}
}
// rumble(strong 0..1, weak 0..1, ms, player?) : player 0 or 1 picks that person's controller; leave it out for whoever played last.
export function rumble(strong, weak, ms = 120, player) { live?.rumble(strong, weak, ms, player); }

export function createInput(canvasEl, hooks = {}) {
  var BPH = (window.BPH = window.BPH || {});
  var PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
  var view = hooks, snd = hooks.sound || BPH.Audio || {};
  var I = { lastDevice: matchMedia('(pointer:coarse)').matches ? 'touch' : 'mouse', spinMode: false, pads: [], update: update };

  // ---------------------------------------------------------------- helpers
  function G() { return BPH.G || null; }
  function ui() { return hooks.ui || BPH.UI; }
  function settings() { var g = G(); return hooks.settings || (g && g.settings) || {}; }
  function nine() { var g = G(); return !!(g && ((g.state && g.state.nine) || (g.cfg && g.cfg.nine))); }
  function easy() { var g = G(); return !!g && !g.trick && (g.level === 0 || g.guide === 'full'); }
  function swapped() { return !!settings().swapPads; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function now() { return (window.performance && performance.now ? performance.now() : Date.now()) / 1000; }
  function wrapA(a) { a = a % TAU; if (a > PI) a -= TAU; if (a <= -PI) a += TAU; return a; }
  function call(obj, fn) {
    try {
      if (obj && typeof obj[fn] === 'function') return obj[fn].apply(obj, Array.prototype.slice.call(arguments, 2));
    } catch (e) { if (window.console) console.warn('input ->', fn, e); }
    return undefined;
  }
  function uiOpen() { return !!call(ui(), 'isOpen'); }
  function nav(dir) { call(ui(), 'nav', dir); }
  function mode() { var g = G(); return g ? g.mode : 'title'; }
  function sens() { var g = G(); var s = settings().sensitivity; return s > 0 ? s : 1; }
  function humanTurn() {
    var g = G(); if (!g) return false;
    var p = g.players && g.players[g.activePlayer];
    return !(p && p.isCPU);
  }
  function canAim() { return mode() === 'aim' && humanTurn() && !uiOpen(); }
  function canPlace() { return mode() === 'place' && humanTurn() && !uiOpen(); }
  function aimObj() {
    var g = G(); if (!g) return null;
    if (!g.aim) g.aim = { angle: 0, power: 0.5, spinX: 0, spinY: 0, stroke: 0 };
    return g.aim;
  }
  function setDevice(d) { if (I.lastDevice !== d) { I.lastDevice = d; } call(ui(), 'setDevice', d); }
  var unlocked = false;
  function unlockAudio() { if (!unlocked) { unlocked = true; } call(snd, 'unlock'); }

  function nudgeAim(d) { var a = aimObj(); if (a) a.angle = wrapA((a.angle || 0) + d); }
  function setSpin(x, y) {
    var a = aimObj(); if (!a) return;
    var m = Math.sqrt(x * x + y * y);
    if (m > 1) { x /= m; y /= m; }
    a.spinX = x; a.spinY = y;
  }
  function cueBall() { var g = G(); return g && g.balls && g.balls[0]; }

  // ---------------------------------------------------------------- stroke / shot
  // Exactly one source owns the visual stroke at a time: 'mouse' | 'slider' | 'pad' | null.
  var strokeOwner = null;
  var fire = null; // {from, t, dur, power, dev, pad} forward stroke animation before calling shoot
  function setStroke(s) { var a = aimObj(); if (a) a.stroke = clamp(s, 0, 1); }
  function cancelStroke() { strokeOwner = null; fire = null; charge = null; }

  // Hold-to-draw: A / Space / Enter / SHOOT button / right trigger draw the cue back while held;
  // release strikes at that power. Visible on the power meter and the cue on screen.
  var charge = null; // {src, t0, pad, s}
  var CHARGE_TIME = 1.5; // seconds from 0 to full power
  var hintShown = 0;
  function startCharge(src, pad) {
    if (!canAim() || fire) return;
    if (strokeOwner && strokeOwner !== src) return;
    charge = { src: src, t0: now(), pad: pad || null, s: 0, selected:aimObj().power };
    strokeOwner = 'charge';
  }
  function releaseCharge(src) {
    if (!charge || charge.src !== src) return;
    var c = charge; charge = null;
    if (!canAim()) { strokeOwner = null; setStroke(0); return; }
    if(G().advice&&src!=='rt'&&now()-c.t0<.22&&G().coachPower>0){
      aimObj().power=G().coachPower;startFire(G().coachPower,src);return
    }
    if(nine()&&src!=='rt'&&now()-c.t0<.23){
      aimObj().power=c.selected;setStroke(c.selected);startFire(c.selected,src);return
    }
    if (c.s < 0.04) {
      strokeOwner = null; setStroke(0);
      if (now() - hintShown > 4) { hintShown = now(); call(ui(), 'toast', 'Hold to draw the cue back, release to shoot', 'info'); }
      return;
    }
    if (c.pad) hit(c.pad, c.s * 0.3);
    startFire(c.s, src);
  }
  function chargeUpdate(dt) {
    if (!charge) return;
    if (!canAim()) { charge = null; strokeOwner = null; setStroke(0); return; }
    var a = aimObj(); if (!a) return;
    if (charge.src === 'rt') return; // trigger depth drives it directly
    var u = clamp((now() - charge.t0 - 0.06) / CHARGE_TIME, 0, 1);
    charge.s = Math.max(0, u);
    setStroke(charge.s); a.power = Math.max(0.02, charge.s);
  }

  function doShoot(power, dev, pad) {
    var g = G(), a = aimObj();
    if (!g || !a || !canAim()) return false;
    power = clamp(power, 0.02, 1);
    a.power = power; a.stroke = 0;
    strokeOwner = null; fire = null; I.spinMode = false;
    call(hooks, 'shoot', power, a.spinX || 0, a.spinY || 0);
    if (pad) hit(pad, power);
    return true;
  }
  // Animate the cue forward from the pulled-back position, then strike (mouse / slider).
  function startFire(power, dev) {
    var a = aimObj(); if (!a) return;
    var from = clamp(a.stroke || power, 0.05, 1);
    fire = { from: from, t: 0, dur: 0.05 + 0.07 * from, power: power, dev: dev };
    strokeOwner = 'fire';
  }
  function hit(pad, p) {
    if (settings().rumble === false) return;
    try {
      var va = pad && pad.vibrationActuator;
      if (va && va.playEffect) play(pad, clamp(0.1 + 0.7 * p * p, 0, 1), clamp(0.25 + 0.6 * p, 0, 1), Math.round(50 + 110 * p));
    } catch (e) {}
  }

  function replay() {
    var g = G();
    if (g && g.canReplay && !uiOpen()) call(hooks, 'replay');
  }
  function skipReplay() { call(hooks, 'skipReplay'); }
  function rctl(cmd, arg) { call(hooks, 'replayCtl', cmd, arg); }
  function toggleView() { call(hooks, 'toggleView'); call(snd, 'uiMove'); }
  function pause() { call(hooks, 'pause'); }

  // ---------------------------------------------------------------- ball in hand
  function clampPlace(x, y) {
    var T = BPH.T, g = G(); if (!T || !g || !g.place) return;
    var R = T.R;
    var x1 = T.hx - R - 0.001;
    if (g.place.kitchen) x1 = Math.min(x1, T.headX - 0.002);
    g.place.x = clamp(x, -T.hx + R + 0.001, x1);
    g.place.y = clamp(y, -T.hy + R + 0.001, T.hy - R - 0.001);
  }
  function commitPlace() {
    var g = G(); if (!g || !g.place) return;
    if (g.place.valid === false) { call(snd, 'uiBack'); return; }
    call(hooks, 'commitPlace');
  }

  // ---------------------------------------------------------------- called pocket by tap/click
  function pickPocketAt(cx, cy) {
    var g = G(), T = BPH.T;
    if (!g || !T || !g.callPocket || !g.callPocket.needed) return false;
    var best = -1, bd = 1e9;
    var w = call(view, 'pick', cx, cy);
    if (w) {
      for (var i = 0; i < T.pockets.length; i++) {
        var p = T.pockets[i], d = Math.hypot(p.x - w.x, p.y - w.y);
        if (d < bd) { bd = d; best = i; }
      }
      if (bd > 0.2) best = -1;
    }
    if (best < 0 && view && view.toScreen) { // fall back to screen distance
      bd = 1e9;
      for (var j = 0; j < T.pockets.length; j++) {
        var s = call(view, 'toScreen', T.pockets[j].x, T.pockets[j].y, 0);
        if (!s) continue;
        var ds = Math.hypot(s.x - cx, s.y - cy);
        if (ds < bd) { bd = ds; best = j; }
      }
      if (bd > 60) best = -1;
    }
    if (best >= 0) { if (hooks.choosePocket) call(hooks, 'choosePocket', best); else { g.callPocket.pocket = best; g.callPocket.manual = true; } call(snd, 'uiMove'); return true; }
    return false;
  }

  // Screen-space direction that means "pull the cue back" (opposite the aim on screen). 3D view => down.
  function backDir() {
    var g = G(), cb = cueBall(), a = aimObj();
    if (g && cb && a && g.view === 'top' && view && view.toScreen) {
      var R = (BPH.T && BPH.T.R) || 0.0286;
      var s0 = call(view, 'toScreen', cb.x, cb.y, R);
      var s1 = call(view, 'toScreen', cb.x + Math.cos(a.angle) * 0.2, cb.y + Math.sin(a.angle) * 0.2, R);
      if (s0 && s1) {
        var dx = s0.x - s1.x, dy = s0.y - s1.y, m = Math.hypot(dx, dy);
        if (m > 2) return { x: dx / m, y: dy / m };
      }
    }
    return { x: 0, y: 1 };
  }

  // ---------------------------------------------------------------- canvas pointer handling
  var canvas = null, root = null, W = {};
  var cp = null; // active canvas pointer {id, type, x0, y0, x, y, t, moved, kind:'aim'|'stroke'|'place', ...}
  var hover = { x: null, y: null, t: 0 };

  function nearWidget(x, y) {
    var list = [W.power, W.fine, W.spin, W.view, W.shoot];
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!el || el.style.display === 'none' || !el.classList.contains('on')) continue;
      var r = el.getBoundingClientRect();
      if (x > r.left - 56 && x < r.right + 56 && y > r.top - 56 && y < r.bottom + 56) return true;
    }
    return false;
  }

  function letGo() { // switching apps never fires a half-drawn shot
    keys = {}; cp = null;
    if (strokeOwner && !fire) { cancelStroke(); setStroke(0); }
  }

  function onCanvasDown(e) {
    var pt = e.pointerType === 'touch' ? 'touch' : 'mouse';
    setDevice(pt); unlockAudio();
    if (uiOpen()) return;
    if (e.button !== undefined && e.button > 0 && pt === 'mouse') { // right/middle: cancel stroke
      if (strokeOwner === 'mouse') { cancelStroke(); setStroke(0); }
      return;
    }
    var m = mode();
    if (m === 'replay') { rctl('toggle'); e.preventDefault(); return; }
    if (cp && cp.type === 'touch' && pt === 'touch') return; // one finger only
    var t = now();
    cp = { id: e.pointerId, type: pt, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: t, t0: t,
      moved: 0, kind: null };
    try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
    if (canPlace()) {
      var g = G();
      cp.kind = 'place';
      var w = call(view, 'pick', e.clientX, e.clientY);
      cp.w0 = w; cp.px = g.place.x; cp.py = g.place.y;
      if (pt === 'mouse' && w) clampPlace(w.x, w.y); // mouse: ball jumps to the pointer
      if (pt === 'mouse') { cp.w0 = w; cp.px = g.place.x; cp.py = g.place.y; }
    } else if (canAim()) {
      if (pt === 'mouse') { cp.kind = 'stroke'; cp.back = backDir(); cp.peak = 0; strokeOwner = 'mouse'; fire = null; }
      else cp.kind = 'aim';
    }
    e.preventDefault();
  }

  function strokeSpan() { return clamp(window.innerHeight * 0.36, 140, 300); }

  function onCanvasMove(e) {
    var pt = e.pointerType === 'touch' ? 'touch' : 'mouse';
    if (cp && e.pointerId === cp.id) {
      var dx = e.clientX - cp.x, dy = e.clientY - cp.y, t = now(), dt = Math.max(0.004, t - cp.t);
      cp.moved += Math.abs(dx) + Math.abs(dy);
      cp.x = e.clientX; cp.y = e.clientY; cp.t = t;
      if (cp.kind === 'stroke' && strokeOwner === 'mouse' && canAim()) {
        var b = cp.back, d = (cp.x - cp.x0) * b.x + (cp.y - cp.y0) * b.y;
        var s = clamp(d / strokeSpan(), 0, 1);
        if (s > cp.peak) cp.peak = s;
        setStroke(s); var a = aimObj(); if (a) a.power = Math.max(0.02, s);
      } else if (cp.kind === 'aim' && canAim()) {
        touchAim(dx, dy, dt, e);
      } else if (cp.kind === 'place' && canPlace()) {
        var w = call(view, 'pick', e.clientX, e.clientY);
        if (w && cp.w0) {
          clampPlace(cp.px + (w.x - cp.w0.x), cp.py + (w.y - cp.w0.y));
        } else if (w && !cp.w0) { cp.w0 = w; var g = G(); cp.px = g.place.x; cp.py = g.place.y; }
      }
      e.preventDefault();
      return;
    }
    // hover (mouse, no button)
    if (pt !== 'mouse') return;
    var hx = hover.x, hy = hover.y, ht = hover.t, tt = now();
    hover.x = e.clientX; hover.y = e.clientY; hover.t = tt;
    if (uiOpen() || hx === null) return;
    var g2 = G(); if (!g2) return;
    if (canPlace()) {
      var wp = call(view, 'pick', e.clientX, e.clientY);
      if (wp) clampPlace(wp.x, wp.y);
      return;
    }
    if (!canAim() || strokeOwner) return;
    setDevice('mouse');
    if (g2.view === 'top' && !e.shiftKey) {
      var cb = cueBall(), w2 = call(view, 'pick', e.clientX, e.clientY);
      if (cb && w2) {
        var ddx = w2.x - cb.x, ddy = w2.y - cb.y;
        if (ddx * ddx + ddy * ddy > 0.0016) aimObj().angle = Math.atan2(ddy, ddx);
      }
      return;
    }
    if (nearWidget(e.clientX, e.clientY)) return;
    var mdx = e.clientX - hx, mdt = Math.max(0.004, tt - ht);
    var v = Math.abs(mdx) / (mdt * 1000); // px/ms
    var gain = 0.0011 * (1 + 2.2 * Math.pow(Math.min(v, 3), 1.25)) * sens();
    if (e.shiftKey) gain = 0.00012 * sens();
    nudgeAim(mdx * gain);
  }

  // Touch one-finger aim: relative with acceleration. In top view, turn like a dial around the cue ball.
  function touchAim(dx, dy, dt, e) {
    var g = G(), a = aimObj(); if (!a) return;
    if (g.view === 'top' && view && view.toScreen) {
      var cb = cueBall();
      var s = cb && call(view, 'toScreen', cb.x, cb.y, (BPH.T && BPH.T.R) || 0.0286);
      if (s) {
        var px = e.clientX - dx - s.x, py = e.clientY - dy - s.y, nx = e.clientX - s.x, ny = e.clientY - s.y;
        var r = Math.hypot(nx, ny);
        if (r > 50) {
          var d0 = Math.atan2(py, px), d1 = Math.atan2(ny, nx);
          // screen angle -> world angle sign: probe with toScreen along +angle
          var sg = screenTurnSign();
          var da = wrapA(d1 - d0) * sg;
          var fine = clamp(r / 350, 0.35, 1); // farther from the ball = full rate
          a.angle = wrapA(a.angle + da * fine * sens());
          return;
        }
      }
    }
    var v = Math.abs(dx) / (dt * 1000);
    var gain = 0.0011 * (1 + 2.6 * Math.pow(Math.min(v, 3), 1.3)) * sens();
    nudgeAim(dx * gain);
  }
  // +1 if increasing world angle rotates clockwise on screen (top view), else -1.
  function screenTurnSign() {
    var cb = cueBall(), a = aimObj();
    if (!cb || !a) return 1;
    var R = (BPH.T && BPH.T.R) || 0.0286;
    var s0 = call(view, 'toScreen', cb.x, cb.y, R);
    var s1 = call(view, 'toScreen', cb.x + Math.cos(a.angle) * 0.2, cb.y + Math.sin(a.angle) * 0.2, R);
    var s2 = call(view, 'toScreen', cb.x + Math.cos(a.angle + 0.1) * 0.2, cb.y + Math.sin(a.angle + 0.1) * 0.2, R);
    if (!s0 || !s1 || !s2) return 1;
    var cr = (s1.x - s0.x) * (s2.y - s0.y) - (s1.y - s0.y) * (s2.x - s0.x);
    return cr >= 0 ? 1 : -1; // screen y is down: positive cross = clockwise
  }

  function onCanvasUp(e) {
    if (!cp || e.pointerId !== cp.id) return;
    var c = cp; cp = null; hover.x = null;
    try { canvas.releasePointerCapture(e.pointerId); } catch (er) {}
    if (e.type === 'pointercancel') { if (c.kind === 'stroke') { cancelStroke(); setStroke(0); } return; }
    var tap = c.moved < 10 && now() - c.t0 < 0.5;
    if (c.kind === 'stroke') {
      var a = aimObj(), s = a ? a.stroke : 0;
      if (strokeOwner === 'mouse' && s > 0.03 && canAim()) startFire(s, 'mouse');
      else { strokeOwner = null; setStroke(0); if (tap) pickPocketAt(c.x, c.y); }
    } else if (c.kind === 'place') {
      if (canPlace() && (c.moved > 4 || c.type === 'mouse' || tap)) commitPlace();
    } else if (c.kind === 'aim') {
      if (tap) pickPocketAt(c.x, c.y);
    }
  }

  function onWheel(e) {
    if (e.ctrlKey) { e.preventDefault(); } // trackpad pinch: no page zoom
    if (uiOpen()) return;
    var mult = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
    var d = (e.deltaY + e.deltaX) * mult;
    if (!d) return;
    e.preventDefault();
    setDevice('mouse');
    if (canAim()) nudgeAim(-d * (e.shiftKey ? 0.00006 : 0.00025) * sens());
    else if (canPlace()) { var g = G(); clampPlace(g.place.x, g.place.y - d * 0.0004); }
  }

  // ---------------------------------------------------------------- keyboard
  var keys = {}; // code -> {t0, t}
  function isTyping(e) {
    var t = e.target;
    if (!t) return false;
    var tag = (t.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;
  }
  function onKeyDown(e) { 
    if (isTyping(e)) { if (/^(Escape|Enter|ArrowUp|ArrowDown)$/.test(e.key)) { e.preventDefault(); try { e.target.blur(); } catch (er) {} if (e.key.indexOf('Arrow') === 0) nav(e.key === 'ArrowUp' ? 'up' : 'down'); } return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    setDevice('mouse');
    unlockAudio();
    var k = e.key, code = e.code;
    if (uiOpen()) {
      var dir = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
        Enter: 'ok', ' ': 'ok', Escape: 'back', Backspace: 'back' }[k];
      if (code === 'Escape') { if (!e.repeat) { keys.Escape = { t0: now() }; nav('back'); } e.preventDefault(); return; }
      if (dir) { e.preventDefault(); if (!e.repeat || dir !== 'ok') nav(dir); }
      else if (code === 'KeyF' && !e.repeat) { e.preventDefault(); call(ui(), 'fullscreen'); }
      return;
    }
    var m = mode(), first = !e.repeat, handled = true;
    if (m === 'replay') {
      var rc = { ' ': 'toggle', Enter: 'toggle', Escape: 'exit', ArrowRight: 'f', ArrowLeft: 'b', Home: 'restart' }[k] ||
        { KeyK: 'toggle', KeyR: 'exit', KeyS: 'speed', KeyX: 'speed', Digit0: 'restart', KeyY: 'restart' }[code];
      if (rc) { e.preventDefault(); if (rc === 'f' || rc === 'b') rctl('step', rc === 'f' ? 1 : -1); else if (first) rctl(rc); }
      return;
    }
    switch (k) {
      case 'ArrowLeft': case 'ArrowRight':
        if (first) {
          keys[k] = { t0: now() };
          if (canAim()) nudgeAim((k === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 0.02 : 0.1) * DEG);
        }
        break;
      case 'ArrowUp': case 'ArrowDown':
        if (canPlace()) { if (first) keys[k] = { t0: now() }; }
        else if (canAim()) { var a = aimObj(); a.power = clamp(Math.round(((a.power || 0) + (k === 'ArrowUp' ? 0.05 : -0.05)) * 20) / 20, 0.05, 1); }
        break;
      case ' ': case 'Enter':
        if (first) {
          if (canAim()) startCharge('key');
          else if (canPlace()) commitPlace();
        }
        break;
      case 'Escape':
        if (strokeOwner === 'mouse' || strokeOwner === 'slider' || strokeOwner === 'charge') { cancelStroke(); setStroke(0); }
        else if (m !== 'title') pause();
        break;
      default:
        handled = false;
    }
    if (!handled && first) {
      handled = true;
      switch (code) {
        case 'KeyV': if (m !== 'title') toggleView(); break;
        case 'KeyR': replay(); break;
        case 'KeyF': call(ui(), 'fullscreen'); break;
        case 'KeyP': if (G() && G().callPocket && G().callPocket.needed) call(hooks, 'cyclePocket', 1); break;
        case 'KeyC': if (G() && G().callPocket && G().callPocket.needed) call(hooks, 'cyclePocket', 1); else if (canAim() && easy()) call(hooks, 'coach'); break;
        case 'KeyO': if (canAim() && G().canPush) call(hooks, 'pushOut'); break;
        case 'KeyW': spinKey(0, 0.1); break;
        case 'KeyS': spinKey(0, -0.1); break;
        case 'KeyA': spinKey(-0.1, 0); break;
        case 'KeyD': spinKey(0.1, 0); break;
        case 'KeyQ': case 'KeyE': if (canAim() || canPlace()) setSpin(0, 0); break;
        default: handled = false;
      }
    } else if (!handled && e.repeat && /^Key[WASD]$/.test(code)) {
      handled = true;
      spinKey(code === 'KeyA' ? -0.05 : code === 'KeyD' ? 0.05 : 0, code === 'KeyW' ? 0.05 : code === 'KeyS' ? -0.05 : 0);
    }
    if (handled) e.preventDefault();
  }
  function spinKey(dx, dy) {
    if (!(canAim() || canPlace())) return;
    var a = aimObj();
    setSpin(Math.round(((a.spinX || 0) + dx) * 100) / 100, Math.round(((a.spinY || 0) + dy) * 100) / 100);
  }
  function onKeyUp(e) {
    delete keys[e.key];
    if (e.key === ' ' || e.key === 'Enter') releaseCharge('key');
    if (!isTyping(e) && (e.key === ' ' || e.key === 'Enter') && uiOpen()) e.preventDefault();
  }
  function keyHold(dt) {
    var t = now();
    ['ArrowLeft', 'ArrowRight'].forEach(function (k) {
      var h = keys[k]; if (!h || !canAim()) return;
      var held = t - h.t0; if (held < 0.25) return;
      var rate = (1.5 + 13 * clamp((held - 0.25) / 1.6, 0, 1)) * DEG * sens(); // deg/s ramps up
      if (keyShift) rate *= 0.15;
      nudgeAim((k === 'ArrowRight' ? 1 : -1) * rate * dt);
    });
    if (canPlace()) {
      var vx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
      var vy = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
      if (vx || vy) {
        var g = G(), sv = screenToWorldDir(vx, vy, g.place.x, g.place.y);
        if (sv) { vx = sv.x; vy = sv.y; }
        clampPlace(g.place.x + vx * 0.35 * dt, g.place.y + vy * 0.35 * dt);
      }
    }
  }
  var keyShift = false;
  function trackShift(e) { keyShift = !!e.shiftKey; }

  // ---------------------------------------------------------------- gamepads
  var padState = {}; // by gamepad.index: {prev:[], rep:{}, rtHist:[]}
  var menuRep = { dir: null, next: 0 };
  var aimVel = 0, aimHold = 0, dotX = 0, dotY = 0;

  function getPads() {
    var raw = [];
    try { raw = (navigator.getGamepads && navigator.getGamepads()) || []; } catch (e) { raw = []; }
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var p = raw[i];
      if (p && p.connected !== false && p.buttons && p.buttons.length && p.axes) out.push(p);
    }
    out.sort(function (a, b) { return a.index - b.index; });
    return out;
  }
  function btn(p, i) {
    var b = p.buttons[i]; if (!b) return 0;
    if (typeof b !== 'object') return +b || 0;
    var v = +b.value || 0;
    return v > 0 ? v : (b.pressed ? 1 : 0);
  }
  function down(p, i) { return btn(p, i) > 0.5; }
  function ax(p, i) { var v = p.axes[i]; return typeof v === 'number' && isFinite(v) ? v : 0; }

  function twoPlayerPads(pads) {
    var g = G();
    if (!g || pads.length < 2 || !g.players || g.players.length < 2) return false;
    if (g.players[0].isCPU || g.players[1].isCPU) return false;
    return true;
  }
  // Partners on one side (Story for Two): 0 or 1 for the partner whose shot it is, or -1 when only one person is playing.
  function mate() {
    var g = G(), i = g ? g.activePlayer || 0 : 0, team = g && g.cfg && g.cfg.teams && g.cfg.teams[i], turn = (g && g.partner && g.partner[i]) || 0;
    if (!g || !humanTurn()) return -1;
    if (team && team.filter(function (m) { return !m.cpu; }).length > 1) { var m = team[turn % team.length]; return m && m.pad != null ? m.pad : turn; }
    return g.coop ? turn : -1;
  }

  function pollPads(dt) {
    var pads = getPads();
    I.pads = pads;
    // a controller that drops out (flat battery, out of range) lets go of the cue instead of leaving it drawn back
    if (charge && charge.pad && !pads.some(function (p) { return p.index === charge.pad.index; })) { cancelStroke(); setStroke(0); }
    if (!pads.length) { I.tipHeld = false; call(ui(), 'hold', !!keys.Escape); return; }
    var g = G(), open = uiOpen(), t = now();
    var split = twoPlayerPads(pads);
    var active = g ? g.activePlayer || 0 : 0;
    var turn = !split && pads.length > 1 ? mate() : -1;
    if (turn > 1) turn = 1;
    if (turn >= 0 && !open && (mode() === 'aim' || mode() === 'place') && I._lastMate !== turn) { I._lastMate = turn; hit(pads[swapped() ? 1 - turn : turn], 0.6); }
    if (split && !open && (mode() === 'aim' || mode() === 'place')) {
      if (I._lastAct !== active) { I._lastAct = active; var dp = pads[swapped() ? 1 - active : active]; if (dp) hit(dp, 0.6); }
    }

    // menu navigation: any pad
    if (open) {
      var dirAny = null, holdB = !!keys.Escape;
      for (var i = 0; i < pads.length; i++) {
        var st = state(pads[i]);
        var p = pads[i];
        if (pressed(p, st, 0)) { nav('ok'); setDevice('pad'); }
        if (pressed(p, st, 1)) { nav('back'); setDevice('pad'); }
        if (pressed(p, st, 9)) { nav('back'); setDevice('pad'); }
        if (down(p, 1)) holdB = true;
        var lx = ax(p, 0), ly = ax(p, 1);
        var d = down(p, 12) || ly < -0.55 ? 'up' : down(p, 13) || ly > 0.55 ? 'down' :
          down(p, 14) || lx < -0.55 ? 'left' : down(p, 15) || lx > 0.55 ? 'right' : null;
        if (d && !dirAny) dirAny = d;
      }
      call(ui(), 'hold', holdB);
      if (dirAny) {
        setDevice('pad');
        if (menuRep.dir !== dirAny) { menuRep.dir = dirAny; menuRep.next = t + 0.38; nav(dirAny); }
        else if (t >= menuRep.next) { menuRep.next = t + 0.12; nav(dirAny); }
      } else menuRep.dir = null;
      endFrame(pads);
      return;
    }
    menuRep.dir = null;

    var m = mode();
    for (var k = 0; k < pads.length; k++) {
      var pad = pads[k], s = state(pad);
      var any = anyInput(pad);
      if (any) { setDevice('pad'); I.lastPad = pad.index; }
      // global buttons (any pad)
      if (pressed(pad, s, 8) && m !== 'title') toggleView();
      if (pressed(pad, s, 9) && m !== 'title') pause();
      if (pressed(pad, s, 10)) replay();
      if (m === 'replay') { // A play/pause, B or L3 done, X speed, Y restart, D-pad/LB-RB/left stick step frames
        if (pressed(pad, s, 0)) rctl('toggle');
        if (pressed(pad, s, 1) || pressed(pad, s, 10)) rctl('exit');
        if (pressed(pad, s, 2)) rctl('speed');
        if (pressed(pad, s, 3)) rctl('restart');
        var sd = (down(pad, 15) || down(pad, 5) || ax(pad, 0) > 0.6) ? 1 : (down(pad, 14) || down(pad, 4) || ax(pad, 0) < -0.6) ? -1 : 0;
        if (sd) { if (s.rDir !== sd) { s.rDir = sd; s.rNext = t + 0.35; rctl('step', sd); } else if (t >= s.rNext) { s.rNext = t + 0.034; rctl('step', sd); } }
        else s.rDir = 0;
        continue;
      }
      var seat = split ? active : turn, drives = seat < 0 || k === (swapped() ? 1 - seat : seat);
      if (!drives) continue;
      if (canAim()) padAim(pad, s, dt, t);
      else if (canPlace()) padPlace(pad, s, dt);
    }
    endFrame(pads);
  }
  function state(p) {
    var s = padState[p.index];
    if (!s || s.id !== p.id) s = padState[p.index] = { id: p.id, prev: [], hold: {}, rtHist: [], rtWas: 0 };
    return s;
  }
  function pressed(p, s, i) { return down(p, i) && !s.prev[i]; }
  function anyInput(p) {
    for (var i = 0; i < p.buttons.length; i++) if (down(p, i)) return true;
    for (var j = 0; j < p.axes.length && j < 4; j++) if (Math.abs(ax(p, j)) > 0.4) return true;
    return false;
  }
  function endFrame(pads) {
    for (var i = 0; i < pads.length; i++) {
      var s = state(pads[i]);
      for (var b = 0; b < pads[i].buttons.length; b++) s.prev[b] = down(pads[i], b);
    }
  }
  // stick response: radial deadzone + curve
  function curve(v, dz, pow) {
    var a = Math.abs(v); if (a < dz) return 0;
    var n = (a - dz) / (1 - dz);
    return (v < 0 ? -1 : 1) * Math.pow(clamp(n, 0, 1), pow);
  }

  function holdNudge(p, s, i, dir, dt, t) {
    // tap = 0.05 deg; hold > 0.28 s = continuous, ramping 1 -> 8 deg/s
    if (pressed(p, s, i)) { s.hold[i] = t; nudgeAim(dir * 0.05 * DEG); return; }
    if (down(p, i) && s.hold[i] != null) {
      var held = t - s.hold[i];
      if (held > 0.28) nudgeAim(dir * (1 + 7 * clamp((held - 0.28) / 1.8, 0, 1)) * DEG * dt * sens());
    } else s.hold[i] = null;
  }

  function padAim(p, s, dt, t) {
    var g = G(), a = aimObj();
    var lx = ax(p, 0), ly = ax(p, 1), ry = ax(p, 3);
    // R3 recenters spin; Y toggles spin mode
    if (pressed(p, s, 11)) setSpin(0, 0);
    if (pressed(p, s, 3)) { I.spinMode = !I.spinMode; call(snd, 'uiMove'); }
    if (I.spinMode && pressed(p, s, 1)) { I.spinMode = false; call(snd, 'uiBack'); s.prev[1] = true; }

    // LT held = tip mode too: left stick (or D-pad in steps) moves the tip anywhere on the cue ball
    I.tipHeld = btn(p, 6) > 0.3;
    var tipMode = I.spinMode || I.tipHeld;
    // D-pad up/down ALWAYS moves the tip up/down (backup for the left stick); left/right does in tip mode
    if (pressed(p, s, 12)) { spinKey(0, 0.05); s.hold.tu = t; }
    else if (down(p, 12) && s.hold.tu != null && t - s.hold.tu > 0.3) setSpin(a.spinX || 0, (a.spinY || 0) + 0.7 * dt);
    if (!down(p, 12)) s.hold.tu = null;
    if (pressed(p, s, 13)) { spinKey(0, -0.05); s.hold.td = t; }
    else if (down(p, 13) && s.hold.td != null && t - s.hold.td > 0.3) setSpin(a.spinX || 0, (a.spinY || 0) - 0.7 * dt);
    if (!down(p, 13)) s.hold.td = null;
    if (tipMode) {
      if (pressed(p, s, 14)) spinKey(-0.05, 0);
      if (pressed(p, s, 15)) spinKey(0.05, 0);
    }
    // LEFT STICK = cue tip, anywhere inside the circle of the cue ball: up = follow, down = draw,
    // sides = English, any diagonal. Slow and curved; it stays where you leave it. R3 recenters.
    var mag = Math.hypot(lx, ly);
    if (mag > 0.15) {
      var nn = clamp((mag - 0.15) / 0.85, 0, 1), rate = (0.05 + 0.75 * nn * nn) * dt;
      setSpin((a.spinX || 0) + lx / mag * rate, (a.spinY || 0) - ly / mag * rate);
    }
    // RIGHT STICK X = aim (turn the cue): a light push turns it a fraction of a degree per second, a full
    // push starts at ~18 deg/s and only builds to ~50 deg/s if you keep holding it
    var rx = ax(p, 2);
    var c = curve(rx, 0.15, 1), n = Math.abs(c);
    if (n) aimHold += dt; else aimHold = 0;
    var ramp = 0.35 + 0.65 * clamp((aimHold - 0.5) / 1.5, 0, 1);
    var target = n ? (c < 0 ? -1 : 1) * (0.004 + 0.9 * n * n * n) * ramp * sens() : 0; // rad/s
    aimVel += (target - aimVel) * clamp(dt * (target ? 8 : 30), 0, 1);
    if (!target && Math.abs(aimVel) < 0.003) aimVel = 0;
    if (Math.abs(aimVel) > 1e-5) nudgeAim(aimVel * dt);
    holdNudge(p, s, 4, -1, dt, t); holdNudge(p, s, 5, 1, dt, t);
    if (!tipMode) { holdNudge(p, s, 14, -1, dt, t); holdNudge(p, s, 15, 1, dt, t); }
    // RT: squeeze to draw the cue back (depth = power), let go to shoot at the deepest point of the last 0.25 s
    var rt = btn(p, 7);
    if (rt > 0.06 && !charge && (!strokeOwner || strokeOwner === 'charge')) startCharge('rt', p);
    if (charge && charge.src === 'rt' && charge.pad && charge.pad.index === p.index) {
      s.rtHist.push([t, rt]); while (s.rtHist.length && t - s.rtHist[0][0] > 0.25) s.rtHist.shift();
      if (rt > 0.06) { var rtT = Math.pow(clamp((rt - 0.06) / 0.9, 0, 1), 1.35); charge.s = (charge.s || 0) + (rtT - (charge.s || 0)) * clamp(dt * 14, 0, 1); setStroke(charge.s); a.power = Math.max(0.02, charge.s); }
      else {
        var pk = s.rtWas || 0; for (var h = 0; h < s.rtHist.length; h++) pk = Math.max(pk, s.rtHist[h][1]);
        charge.s = Math.pow(clamp((pk - 0.06) / 0.9, 0, 1), 1.35); s.rtHist.length = 0;
        releaseCharge('rt');
      }
    }
    s.rtWas = rt;
    if (charge && charge.src === 'rt' && charge.pad && charge.pad.index === p.index && pressed(p, s, 0)) {
      s.rtHist.length = 0; s.prev[0] = true; releaseCharge('rt'); return; // lock: shoot at exactly the power on the meter
    }
    // X = cycle called pocket, or ask the coach on Easy when there is nothing to call
    if (pressed(p, s, 2)) { if (g.callPocket && g.callPocket.needed) call(hooks, 'cyclePocket', 1); else if (easy()) call(hooks, 'coach'); }
    // A = hold to draw the cue back, release to shoot
    if (pressed(p, s, 0)) startCharge('padA', p);
    if (charge && charge.src === 'padA' && charge.pad && charge.pad.index === p.index && !down(p, 0)) { releaseCharge('padA'); return; }
    // B (outside spin mode) cancels a stroke
    if (!I.spinMode && pressed(p, s, 1) && strokeOwner === 'charge') { cancelStroke(); setStroke(0); call(snd, 'uiBack'); }
    else if (!I.spinMode && pressed(p, s, 1) && g.canPush) call(hooks, 'pushOut');
  }

  function padPlace(p, s, dt) {
    var g = G();
    var lx = curve(ax(p, 0), 0.14, 1.8), ly = curve(ax(p, 1), 0.14, 1.8);
    var dx = lx + ((down(p, 15) ? 1 : 0) - (down(p, 14) ? 1 : 0)) * 0.25;
    var dy = ly + ((down(p, 13) ? 1 : 0) - (down(p, 12) ? 1 : 0)) * 0.25;
    if (dx || dy) {
      // move in screen-ish directions: in 3D view, stick up = away from the player along the aim
      // move in screen directions (asks Render how the table is oriented), else relative to the aim
      var vx, vy, sv = screenToWorldDir(dx, dy, g.place.x, g.place.y);
      if (sv) { vx = sv.x; vy = sv.y; } else {
        var an = (aimObj().angle || 0);
        var fx = Math.cos(an), fy = Math.sin(an);     // forward
        var rx = -fy, ry = fx;                        // right (contract: +angle turns right)
        vx = -dy * fx + dx * rx; vy = -dy * fy + dx * ry;
      }
      clampPlace(g.place.x + vx * 0.6 * dt, g.place.y + vy * 0.6 * dt);
    }
    if (pressed(p, s, 11)) setSpin(0, 0);
    if (pressed(p, s, 0)) commitPlace();
  }
  // Convert a screen direction to a world direction using Render.toScreen (top view rotation aware).
  function screenToWorldDir(dx, dy, ox, oy) {
    if (!view || !view.toScreen) return null;
    ox = ox || 0; oy = oy || 0;
    var z = (BPH.T && BPH.T.R) || 0;
    var o = call(view, 'toScreen', ox, oy, z), ex = call(view, 'toScreen', ox + 0.05, oy, z), ey = call(view, 'toScreen', ox, oy + 0.05, z);
    if (!o || !ex || !ey) return null;
    var ax_ = (ex.x - o.x), ay_ = (ex.y - o.y), bx = (ey.x - o.x), by = (ey.y - o.y);
    var det = ax_ * by - bx * ay_; if (Math.abs(det) < 1e-6) return null;
    // solve [ax bx; ay by] [u v]^T = [dx dy]
    var u = (dx * by - bx * dy) / det, v = (ax_ * dy - dx * ay_) / det;
    var m = Math.hypot(u, v), n = Math.hypot(dx, dy);
    if (m < 1e-9) return null;
    return { x: u / m * n, y: v / m * n };
  }

  // ---------------------------------------------------------------- widgets
  function el(tag, cls, parent, id) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (id) e.id = id;
    if (parent) parent.appendChild(e);
    return e;
  }

  function buildWidgets() {
    root = document.getElementById('h2-controls');
    if (!root) root = el('div', null, hooks.root || document.body, 'h2-controls');
    root.innerHTML = '';

    // power slider
    W.power = el('div', 'bc', root, 'h2-power');
    var lab = el('div', 'lbl ttl', W.power); lab.textContent = 'Power';
    W.trk = el('div', 'trk', W.power);
    for (var i = 1; i < 10; i++) { var tk = el('div', 'tick', W.trk); tk.style.top = (i * 10) + '%'; }
    W.fill = el('div', 'fill', W.trk);
    W.mark = el('div', 'mark', W.trk);
    W.knob = el('div', 'knob', W.trk);
    W.pct = el('div', 'pct', W.power);
    W.hint = el('div', 'lbl how', W.power); W.hint.textContent = 'Pull down';
    W.shoot = el('button', 'bc', W.power, 'h2-shoot'); W.shoot.type = 'button'; W.shoot.textContent = 'Shoot';

    // fine aim
    W.fine = el('div', 'bc', root, 'h2-fine');
    var fl = el('div', 'lbl', W.fine); fl.textContent = 'Fine aim';
    W.strip = el('div', 'strip', W.fine);
    W.fineDeg = el('div', 'lbl', W.fine);

    // spin
    W.spin = el('div', 'bc', root, 'h2-spin');
    W.face = el('div', 'face', W.spin);
    el('div', 'ring', W.face); el('div', 'h', W.face); el('div', 'v', W.face);
    W.dot = el('div', 'dot', W.face);
    W.spinLbl = el('div', 'lbl', W.spin);

    // view toggle
    W.view = el('button', 'bc', root, 'h2-view'); W.view.type = 'button'; W.view.textContent = 'Top'; W.view.setAttribute('aria-label', 'Change view');

    wireSlider(); wireFine(); wireSpin();
    W.view.addEventListener('pointerdown', function (e) { e.stopPropagation(); setDevice(e.pointerType === 'touch' ? 'touch' : 'mouse'); unlockAudio(); });
    W.view.addEventListener('click', function (e) { e.preventDefault(); toggleView(); W.view.blur(); });
    W.shoot.addEventListener('pointerdown', function (e) {
      e.stopPropagation(); e.preventDefault(); unlockAudio();
      if (canAim()) { startCharge('btn'); try { W.shoot.setPointerCapture(e.pointerId); } catch (er) {} }
    });
    var shootUp = function (e) { if (charge && charge.src === 'btn') { e.preventDefault(); releaseCharge('btn'); } };
    W.shoot.addEventListener('pointerup', shootUp);
    W.shoot.addEventListener('pointercancel', function () { if (charge && charge.src === 'btn') { cancelStroke(); setStroke(0); } });
    W.shoot.addEventListener('click', function (e) {
      e.preventDefault(); W.shoot.blur();
      if(!e.detail&&canAim()&&!charge&&!fire&&nine())startFire(aimObj().power,'accessible');
      if (canPlace()) commitPlace();
    });
  }

  function wireSlider() {
    var sp = null;
    W.trk.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); unlockAudio();
      setDevice(e.pointerType === 'touch' ? 'touch' : 'mouse');
      if (!canAim()) return;
      sp = { id: e.pointerId, y0: e.clientY, h: W.trk.getBoundingClientRect().height - 10 };
      strokeOwner = 'slider'; fire = null;
      try { W.trk.setPointerCapture(e.pointerId); } catch (er) {}
    });
    W.trk.addEventListener('pointermove', function (e) {
      if (!sp || e.pointerId !== sp.id) return;
      e.preventDefault();
      if (!canAim()) return;
      var s = clamp((e.clientY - sp.y0) / Math.max(60, sp.h * 0.9), 0, 1);
      setStroke(s); aimObj().power = Math.max(0.02, s);
    });
    function up(e) {
      if (!sp || e.pointerId !== sp.id) return;
      sp = null;
      var a = aimObj(), s = a ? a.stroke : 0;
      if (e.type !== 'pointercancel' && strokeOwner === 'slider' && s > 0.03 && canAim()) startFire(s, 'touch');
      else { if (strokeOwner === 'slider') strokeOwner = null; setStroke(0); }
    }
    W.trk.addEventListener('pointerup', up);
    W.trk.addEventListener('pointercancel', up);
  }

  function wireFine() {
    var fp = null, off = 0;
    W.strip.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); unlockAudio();
      setDevice(e.pointerType === 'touch' ? 'touch' : 'mouse');
      fp = { id: e.pointerId, y: e.clientY };
      try { W.strip.setPointerCapture(e.pointerId); } catch (er) {}
    });
    W.strip.addEventListener('pointermove', function (e) {
      if (!fp || e.pointerId !== fp.id) return;
      e.preventDefault();
      var dy = e.clientY - fp.y; fp.y = e.clientY;
      if (!canAim()) return;
      nudgeAim(-dy * 0.02 * DEG * (e.shiftKey ? 0.25 : 1)); // drag up = aim right, 0.02 deg per px
      off = (off + dy) % 1000;
      W.strip.style.backgroundPosition = '0 ' + off + 'px';
    });
    function up(e) { if (fp && e.pointerId === fp.id) fp = null; }
    W.strip.addEventListener('pointerup', up);
    W.strip.addEventListener('pointercancel', up);
  }

  function wireSpin() {
    var sp = null, lastTap = 0;
    function apply(e) {
      var r = W.face.getBoundingClientRect();
      var lim = r.width * 0.38; // dot travel radius (inner ring) == full spin
      var x = (e.clientX - (r.left + r.width / 2)) / lim, y = -(e.clientY - (r.top + r.height / 2)) / lim;
      setSpin(x, y);
    }
    W.face.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); unlockAudio();
      setDevice(e.pointerType === 'touch' ? 'touch' : 'mouse');
      if (!(canAim() || canPlace())) return;
      var t = now();
      if (t - lastTap < 0.3) { setSpin(0, 0); lastTap = 0; sp = null; return; } // double-tap = center
      lastTap = t;
      sp = { id: e.pointerId };
      try { W.face.setPointerCapture(e.pointerId); } catch (er) {}
      apply(e);
    });
    W.face.addEventListener('pointermove', function (e) {
      if (!sp || e.pointerId !== sp.id) return;
      e.preventDefault(); apply(e);
    });
    function up(e) { if (sp && e.pointerId === sp.id) sp = null; }
    W.face.addEventListener('pointerup', up);
    W.face.addEventListener('pointercancel', up);
  }

  // cached widget state (touch DOM only on change)
  var vis = {}, last = {};
  function show(name, on) {
    if (vis[name] === on) return;
    vis[name] = on;
    if (W[name]) W[name].classList.toggle('on', on);
  }
  function setText(node, key, txt) { if (last[key] !== txt) { last[key] = txt; node.textContent = txt; } }
  function setStyle(node, key, prop, val) { if (last[key] !== val) { last[key] = val; node.style[prop] = val; } }

  function updateWidgets() {
    if (!root) return;
    var lefty = !!settings().leftHanded; if (last.lefty !== lefty) { last.lefty = lefty; root.classList.toggle('lefty', lefty); }
    if (last.dev !== I.lastDevice) { last.dev = I.lastDevice; root.dataset.device = I.lastDevice; }
    var g = G(), m = mode(), open = uiOpen();
    var inGame = !!g && m && m !== 'title';
    var aimOn = !open && m === 'aim' && humanTurn();
    var placeOn = !open && m === 'place' && humanTurn();
    show('power', aimOn);
    show('fine', aimOn);
    show('spin', aimOn || placeOn);
    show('view', inGame && !open && m !== 'over');
    show('shoot', aimOn);
    if (!g) return;
    var a = aimObj();
    setText(W.view, 'view', g.view === 'top' ? '3D' : 'Top');
    if (aimOn) {
      setText(W.hint,'hint',nine() ? 'Tap or hold' : 'Pull down');
      var stroking = strokeOwner && (a.stroke || 0) > 0.001;
      var s = stroking ? a.stroke : 0;
      var pw = clamp(a.power || 0, 0, 1);
      setStyle(W.knob, 'knob', 'top', 'calc(25px + ' + (s * 100).toFixed(2) + '% - ' + (s * 50).toFixed(1) + 'px)');
      setStyle(W.fill, 'fill', 'height', 'calc(' + (s * 100).toFixed(2) + '% - ' + (s * 10).toFixed(1) + 'px)');
      setStyle(W.mark, 'mark', 'top', 'calc(5px + ' + (pw * 100).toFixed(1) + '% - ' + (pw * 10).toFixed(1) + 'px)');
      setText(W.pct, 'pct', Math.round((stroking ? s : pw) * 100) + '%');
      var deg = ((a.angle || 0) / DEG + 360) % 360;
      setText(W.fineDeg, 'deg', deg.toFixed(2) + '°');
    }
    if (vis.spin) {
      var ez = I.lastDevice === 'pad' ? 0.35 : 1;   // the dot glides for the stick, sits under a finger or mouse
      dotX += ((a.spinX || 0) - dotX) * ez; dotY += ((a.spinY || 0) - dotY) * ez;
      var sx = dotX, sy = dotY;
      var k = 38; // % of face (matches 0.38 radius in apply())
      setStyle(W.dot, 'dotl', 'left', (50 + sx * k).toFixed(2) + '%');
      setStyle(W.dot, 'dott', 'top', (50 - sy * k).toFixed(2) + '%');
      var parts = [];
      if (Math.abs(sy) >= 0.05) parts.push((sy > 0 ? 'Follow ' : 'Draw ') + Math.round(Math.abs(sy) * 100));
      if (Math.abs(sx) >= 0.05) parts.push((sx > 0 ? 'Right ' : 'Left ') + Math.round(Math.abs(sx) * 100));
      setText(W.spinLbl, 'spinl', (I.spinMode || I.tipHeld) ? 'Move the tip' : parts.length ? parts.join(' · ') : (I.lastDevice === 'pad' ? 'Left stick: tip' : 'Center ball'));
      var pm = (I.spinMode || I.tipHeld) && I.lastDevice === 'pad';
      if (last.spinPad !== pm) { last.spinPad = pm; W.spin.classList.toggle('pad', pm); }
    }
  }

  // ---------------------------------------------------------------- init / update
  var inited = false;
  function init(cv) {
    canvas = cv || document.querySelector('canvas');
    if (!inited) {
      inited = true;
      window.addEventListener('keydown', function (e) { trackShift(e); onKeyDown(e); }, false);
      window.addEventListener('keyup', function (e) { trackShift(e); onKeyUp(e); }, false);
      window.addEventListener('blur', letGo);
      document.addEventListener('visibilitychange', function () { if (document.hidden) letGo(); });
      window.addEventListener('wheel', function (e) { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
      // iOS: no pinch-zoom / double-tap zoom / rubber-band scroll over the game
      ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) {
        document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false });
      });
      document.addEventListener('touchmove', function (e) {
        var t = e.target;
        if (e.touches.length > 1 || !(t && t.closest && t.closest('.scroll,input[type=text]'))) e.preventDefault();
      }, { passive: false });
      document.addEventListener('dblclick', function (e) { if (e.target === canvas) e.preventDefault(); });
      window.addEventListener('gamepadconnected', function () { setDevice('pad'); });
      window.addEventListener('gamepaddisconnected', function (e) {
        try { delete padState[e.gamepad.index]; } catch (er) {}
        if (charge && charge.pad && charge.pad.index === e.gamepad.index) { cancelStroke(); setStroke(0); }
      });
      buildWidgets();
    }
    if (canvas) {
      canvas.style.touchAction = 'none';
      canvas.style.webkitUserSelect = 'none';
      canvas.style.userSelect = 'none';
      canvas.style.webkitTouchCallout = 'none';
      canvas.addEventListener('pointerdown', onCanvasDown);
      canvas.addEventListener('pointermove', onCanvasMove);
      canvas.addEventListener('pointerup', onCanvasUp);
      canvas.addEventListener('pointercancel', onCanvasUp);
      canvas.addEventListener('wheel', onWheel, { passive: false });
      canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      canvas.addEventListener('pointerleave', function () { hover.x = null; });
    }
    return I;
  }

  var lastT = 0;
  function update(dt) {
    var t = now();
    if (!(dt > 0)) dt = lastT ? t - lastT : 1 / 60;
    lastT = t;
    dt = clamp(dt, 0, 0.1);
    var g = G(), a = g && aimObj();
    // abandon strokes if the mode changed under us
    if (strokeOwner && !canAim()) { cancelStroke(); if (a) a.stroke = 0; }
    if (mode() !== 'aim') I.spinMode = I.spinMode && mode() === 'place';
    if (mode() !== 'aim') I.tipHeld = false;
    // forward stroke animation -> shoot
    if (fire && a) {
      fire.t += dt;
      var k = clamp(fire.t / fire.dur, 0, 1);
      a.stroke = fire.from * (1 - k * k);
      if (k >= 1) { var f = fire; fire = null; strokeOwner = null; doShoot(f.power, f.dev); }
    } else if (a && !strokeOwner && a.stroke > 0) {
      a.stroke = Math.max(0, a.stroke - dt * 5);
    }
    keyHold(dt);
    chargeUpdate(dt);
    pollPads(dt);
    updateWidgets();
  }

  I.isStroking = function () { return !!strokeOwner; };
  I.cancelStroke = function () { cancelStroke(); setStroke(0); };
  I.padCount = function () { return getPads().length; };
  I.resetSpin = function () { setSpin(0, 0); };
  I.rumble = function (strong, weak, ms, player) {
    var pads = getPads(), g = G(); if (!pads.length || settings().rumble === false) return;
    var p = pads.find(function (q) { return q.index === I.lastPad; }) || pads[0];
    if (player != null) {
      var who = g && g.players && g.players[player]; if (who && who.isCPU) return;
      if (pads.length > 1 && !twoPlayerPads(pads) && mate() >= 0) p = pads[swapped() ? 1 - mate() : mate()] || p; // the partner at the table
      else if (pads.length > 1 && twoPlayerPads(pads)) p = pads[swapped() ? 1 - player : player] || p;
    }
    play(p, clamp(strong, 0, 1), clamp(weak, 0, 1), clamp(ms || 120, 10, 2000));
  };
  live = I; BPH.Input = I;
  return init(canvasEl);
}
