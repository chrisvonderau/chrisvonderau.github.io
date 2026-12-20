// Unified input: up to two gamepads, keyboard + mouse, on-screen touch controls.
// Player 0 = first pad + keyboard/mouse + touch.  Player 1 = second pad only.
import { clamp, el, isTouchDevice } from './util.js';

export const BUTTONS = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'back', 'start', 'ls', 'rs', 'dup', 'ddown', 'dleft', 'dright'];
const PAD_INDEX = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, back: 8, start: 9, ls: 10, rs: 11, dup: 12, ddown: 13, dleft: 14, dright: 15 };
const KEYMAP = {
  Space: 'a', ShiftLeft: 'b', ShiftRight: 'b', KeyF: 'x', KeyJ: 'x', KeyE: 'y', KeyK: 'rt', KeyL: 'lt',
  KeyQ: 'rb', KeyR: 'lb', Digit1: 'dup', Digit2: 'dright', Digit3: 'ddown', Digit4: 'dleft',
  Escape: 'start', KeyP: 'start', Tab: 'back', KeyM: 'back',
};
const DEAD = 0.18;
const dz = (v) => (Math.abs(v) < DEAD ? 0 : (v - Math.sign(v) * DEAD) / (1 - DEAD));

class PlayerInput {
  constructor(index) {
    this.index = index;
    this.move = { x: 0, y: 0 };   // x right, y forward (up on stick = +1)
    this.look = { x: 0, y: 0 };   // x right, y up; units ≈ "stick" (-1..1), mouse/touch add larger impulses
    this.lookIsDelta = false;     // true when look came from mouse/touch drag this frame (already per-frame delta)
    this.now = {}; this.prev = {}; this.val = {};
    for (const b of BUTTONS) { this.now[b] = false; this.prev[b] = false; this.val[b] = 0; }
    this.device = index === 0 ? 'kb' : 'none';
    this.connected = false;       // a gamepad is assigned
  }
  down(b) { return !!this.now[b]; }
  pressed(b) { return this.now[b] && !this.prev[b]; }
  released(b) { return !this.now[b] && this.prev[b]; }
  value(b) { return this.val[b] || 0; }
}

export class Input {
  constructor(canvas, touchRoot) {
    this.canvas = canvas;
    this.players = [new PlayerInput(0), new PlayerInput(1)];
    this.padSlots = [null, null];          // gamepad.index per player
    this.keys = new Set(); this._tapped = new Set(); this._k = new Set();
    this.mouse = { dx: 0, dy: 0, left: false, right: false, locked: false };
    this.lastDevice = isTouchDevice() ? 'touch' : 'kb';   // 'kb' | 'pad' | 'touch'
    this.rumbleEnabled = true;
    this.wantPointerLock = false;          // set true during gameplay
    this.sensitivity = 1;
    this.invertY = false;
    this.menu = { up: false, down: false, left: false, right: false, confirm: false, back: false, start: false, any: false };
    this._menuRepeat = { dir: null, t: 0 };
    this._menuPrev = {};
    this._anyPressFlag = false;
    this.onFirstGesture = null;
    this.onDeviceChange = null;
    this.touch = new TouchControls(touchRoot, this);
    this._bind();
  }

  _bind() {
    const gesture = () => { if (this.onFirstGesture) { const f = this.onFirstGesture; this.onFirstGesture = null; f(); } };
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      if (!e.repeat) { this.keys.add(e.code); this._tapped.add(e.code); this._anyPressFlag = true; }
      this._setDevice('kb'); gesture();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => { this.keys.clear(); this.mouse.left = this.mouse.right = false; });
    window.addEventListener('pointerdown', gesture, { passive: true });
    window.addEventListener('touchend', gesture, { passive: true });
    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.mouse.left = true;
      if (e.button === 2) this.mouse.right = true;
      this._setDevice('kb');
      if (this.wantPointerLock && !this.mouse.locked && this.canvas.requestPointerLock) {
        try { const p = this.canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) { /* ignore */ }
      }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.left = false;
      if (e.button === 2) this.mouse.right = false;
    });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { this.mouse.locked = document.pointerLockElement === this.canvas; });
    window.addEventListener('mousemove', (e) => {
      if (this.mouse.locked) { this.mouse.dx += e.movementX || 0; this.mouse.dy += e.movementY || 0; }
    });
    window.addEventListener('gamepadconnected', () => this._assignPads());
    window.addEventListener('gamepaddisconnected', () => this._assignPads());
  }

  _setDevice(d) {
    if (this.lastDevice !== d) { this.lastDevice = d; if (this.onDeviceChange) this.onDeviceChange(d); }
  }

  releasePointer() { this.wantPointerLock = false; if (document.exitPointerLock && this.mouse.locked) { try { document.exitPointerLock(); } catch (_) { /* ignore */ } } }

  _pads() {
    let list = [];
    try { list = navigator.getGamepads ? Array.from(navigator.getGamepads()) : []; } catch (_) { list = []; }
    return list.filter((g) => g && g.connected && g.buttons && g.buttons.length >= 10);
  }

  _assignPads() {
    const pads = this._pads();
    const live = new Set(pads.map((p) => p.index));
    for (let i = 0; i < 2; i++) if (this.padSlots[i] !== null && !live.has(this.padSlots[i])) this.padSlots[i] = null;
    for (const p of pads) {
      if (this.padSlots.includes(p.index)) continue;
      const free = this.padSlots.indexOf(null);
      if (free >= 0) this.padSlots[free] = p.index;
    }
    // keep player 1 on the lowest slot: if slot 0 emptied but slot 1 is alive, promote it
    if (this.padSlots[0] === null && this.padSlots[1] !== null) { this.padSlots[0] = this.padSlots[1]; this.padSlots[1] = null; }
  }

  /** {connected, name} for pad slot 0 or 1 — for the title screen status lights. */
  padStatus(i) {
    const idx = this.padSlots[i];
    if (idx === null) return { connected: false, name: '' };
    const gp = this._pads().find((p) => p.index === idx);
    if (!gp) return { connected: false, name: '' };
    let name = (gp.id || 'Controller').replace(/\s*\(.*?\)\s*/g, ' ').trim();
    if (/xbox|xinput|045e/i.test(gp.id)) name = 'Xbox Wireless Controller';
    return { connected: true, name: name.slice(0, 32), rumble: !!gp.vibrationActuator };
  }

  update(dt) {
    this._assignPads();
    const pads = this._pads();
    for (let i = 0; i < 2; i++) {
      const pi = this.players[i];
      for (const b of BUTTONS) { pi.prev[b] = pi.now[b]; pi.now[b] = false; pi.val[b] = 0; }
      pi.move.x = pi.move.y = pi.look.x = pi.look.y = 0; pi.lookIsDelta = false;
      const gp = this.padSlots[i] !== null ? pads.find((p) => p.index === this.padSlots[i]) : null;
      pi.connected = !!gp;
      if (gp) {
        const ax = gp.axes || [];
        pi.move.x = dz(ax[0] || 0); pi.move.y = -dz(ax[1] || 0);
        pi.look.x = dz(ax[2] || 0); pi.look.y = -dz(ax[3] || 0);
        let active = Math.abs(pi.move.x) + Math.abs(pi.move.y) + Math.abs(pi.look.x) + Math.abs(pi.look.y) > 0.3;
        for (const b of BUTTONS) {
          const btn = gp.buttons[PAD_INDEX[b]];
          if (!btn) continue;
          const v = typeof btn === 'object' ? btn.value : btn;
          pi.val[b] = v;
          if ((typeof btn === 'object' && btn.pressed) || v > 0.5) { pi.now[b] = true; active = true; }
        }
        if (pi.now.dup) pi.move.y = Math.max(pi.move.y, 0); // d-pad stays "quick items" in game; menus read it separately
        if (active) { pi.device = 'pad'; if (i === 0) this._setDevice('pad'); }
        for (const b of BUTTONS) if (pi.now[b] && !pi.prev[b]) { this._anyPressFlag = true; if (this.onFirstGesture) { const f = this.onFirstGesture; this.onFirstGesture = null; f(); } }
      } else if (i === 1) pi.device = 'none';
    }

    // keyboard + mouse → player 0
    // keys held now, plus any that went down and up again between two frames (so a quick tap is never lost)
    this._k = new Set(this.keys); for (const c of this._tapped) this._k.add(c); this._tapped.clear();
    const p0 = this.players[0], k = this._k;
    let kx = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0);
    let ky = (k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0);
    if (kx || ky) { const n = Math.hypot(kx, ky); p0.move.x = kx / n; p0.move.y = ky / n; p0.device = 'kb'; }
    const lx = (k.has('ArrowRight') ? 1 : 0) - (k.has('ArrowLeft') ? 1 : 0);
    const ly = (k.has('ArrowUp') ? 1 : 0) - (k.has('ArrowDown') ? 1 : 0);
    if (lx || ly) { p0.look.x = lx; p0.look.y = ly * 0.7; }
    for (const code in KEYMAP) if (k.has(code)) { p0.now[KEYMAP[code]] = true; p0.val[KEYMAP[code]] = 1; }
    if (this.mouse.locked) {
      if (this.mouse.left) { p0.now.rt = true; p0.val.rt = 1; }
      if (this.mouse.right) { p0.now.lt = true; p0.val.lt = 1; }
      if (this.mouse.dx || this.mouse.dy) {
        p0.look.x = this.mouse.dx * 0.0022; p0.look.y = -this.mouse.dy * 0.0022; p0.lookIsDelta = true;
      }
    }
    this.mouse.dx = this.mouse.dy = 0;

    // touch → player 0
    const t = this.touch;
    if (t.active) {
      if (t.stick.x || t.stick.y) { p0.move.x = t.stick.x; p0.move.y = t.stick.y; this._setDevice('touch'); p0.device = 'touch'; }
      if (t.lookDX || t.lookDY) { p0.look.x = t.lookDX * 0.0055; p0.look.y = -t.lookDY * 0.0055; p0.lookIsDelta = true; }
      t.lookDX = t.lookDY = 0;
      for (const b in t.buttons) if (t.buttons[b]) { p0.now[b] = true; p0.val[b] = 1; this._setDevice('touch'); }
    }
    if (this.invertY) for (const p of this.players) p.look.y = -p.look.y;

    this._updateMenu(dt);
  }

  _updateMenu(dt) {
    const m = this.menu, k = this._k;
    let x = 0, y = 0, confirm = false, back = false, start = false;
    for (const p of this.players) {
      if (!p.connected) continue;
      if (Math.abs(p.move.x) > 0.55) x = Math.sign(p.move.x);
      if (Math.abs(p.move.y) > 0.55) y = Math.sign(p.move.y);
      if (p.now.dleft) x = -1; if (p.now.dright) x = 1; if (p.now.dup) y = 1; if (p.now.ddown) y = -1;
      if (p.pressed('a')) confirm = true;
      if (p.pressed('b')) back = true;
      if (p.pressed('start')) start = true;
    }
    if (k.has('ArrowLeft') || k.has('KeyA')) x = -1;
    if (k.has('ArrowRight') || k.has('KeyD')) x = 1;
    if (k.has('ArrowUp') || k.has('KeyW')) y = 1;
    if (k.has('ArrowDown') || k.has('KeyS')) y = -1;
    const kc = k.has('Enter') || k.has('Space') || k.has('NumpadEnter'), kb = k.has('Escape') || k.has('Backspace');
    const ks = k.has('KeyP');
    if (kc && !this._menuPrev.kc) confirm = true;
    if (kb && !this._menuPrev.kb) back = true;
    if (ks && !this._menuPrev.ks) start = true;
    this._menuPrev.kc = kc; this._menuPrev.kb = kb; this._menuPrev.ks = ks;
    const dir = x < 0 ? 'left' : x > 0 ? 'right' : y > 0 ? 'up' : y < 0 ? 'down' : null;
    m.up = m.down = m.left = m.right = false;
    const rep = this._menuRepeat;
    if (dir !== rep.dir) { rep.dir = dir; rep.t = 0.38; if (dir) m[dir] = true; }
    else if (dir) { rep.t -= dt; if (rep.t <= 0) { rep.t = 0.13; m[dir] = true; } }
    m.confirm = confirm; m.back = back; m.start = start;
    m.any = this._anyPressFlag; this._anyPressFlag = false;
  }

  /** Make `pressed()` false for the rest of this frame (used between simulation sub-steps so one press acts once). */
  clearEdges() { for (const p of this.players) for (const b of BUTTONS) p.prev[b] = p.now[b]; }
  /**
   * Swallow this frame's button presses: a press that a menu, panel or dialogue acted on must not also reach the game
   * in the same frame (Esc is both "back" and "pause"; A is both "confirm" and "jump"; B is both "back" and "dodge").
   */
  consume() { this.clearEdges(); const m = this.menu; m.confirm = m.back = m.start = false; }

  /** Rumble one pad. intensity 0..1 (or {weak,strong}), duration in ms. Safe everywhere. */
  rumble(player, intensity = 0.5, duration = 150) {
    if (!this.rumbleEnabled) return;
    const idx = this.padSlots[player];
    if (idx === null || idx === undefined) return;
    const gp = this._pads().find((p) => p.index === idx);
    if (!gp) return;
    const weak = clamp(typeof intensity === 'object' ? intensity.weak ?? 0 : intensity, 0, 1);
    const strong = clamp(typeof intensity === 'object' ? intensity.strong ?? 0 : intensity * 0.8, 0, 1);
    try {
      const a = gp.vibrationActuator;
      if (a && a.playEffect) {
        const p = a.playEffect('dual-rumble', { startDelay: 0, duration: Math.max(1, duration | 0), weakMagnitude: weak, strongMagnitude: strong });
        if (p && p.catch) p.catch(() => {});
      } else if (a && a.pulse) { a.pulse(Math.max(weak, strong), duration); }
      else if (gp.hapticActuators && gp.hapticActuators[0] && gp.hapticActuators[0].pulse) gp.hapticActuators[0].pulse(Math.max(weak, strong), duration);
    } catch (_) { /* unsupported — fine */ }
  }
  rumbleAll(intensity, duration) { this.rumble(0, intensity, duration); this.rumble(1, intensity, duration); }
  stopRumble() {
    for (const idx of this.padSlots) {
      if (idx === null) continue;
      const gp = this._pads().find((p) => p.index === idx);
      try { if (gp && gp.vibrationActuator && gp.vibrationActuator.reset) { const p = gp.vibrationActuator.reset(); if (p && p.catch) p.catch(() => {}); } } catch (_) { /* ignore */ }
    }
  }

  /** Human label for a button on the device the player last used: glyph('y') → "Y" / "E" / "Y". */
  glyph(b) {
    if (this.lastDevice === 'kb') {
      return ({ a: 'Space', b: 'Shift', x: 'F', y: 'E', rt: 'Click', lt: 'R-Click', rb: 'Q', lb: 'R', start: 'Esc', back: 'Tab', dup: '1', dright: '2', ddown: '3', dleft: '4' })[b] || b.toUpperCase();
    }
    return ({ a: 'A', b: 'B', x: 'X', y: 'Y', rt: 'RT', lt: 'LT', rb: 'RB', lb: 'LB', start: '☰', back: '⧉', dup: '▲', ddown: '▼', dleft: '◀', dright: '▶' })[b] || b.toUpperCase();
  }
}

// ---------------------------------------------------------------------------
// Touch controls: floating left stick, drag-to-look on the right, action buttons.
class TouchControls {
  constructor(root, input) {
    this.root = root; this.input = input;
    this.active = false;
    this.stick = { x: 0, y: 0 };
    this.lookDX = 0; this.lookDY = 0;
    this.buttons = {};
    this._stickId = null; this._lookId = null; this._origin = { x: 0, y: 0 }; this._last = { x: 0, y: 0 };
    if (!root) return;
    root.innerHTML = '';
    this.zoneL = el('div', 'tzone tzone-l'); this.zoneR = el('div', 'tzone tzone-r');
    this.base = el('div', 'tstick-base'); this.knob = el('div', 'tstick-knob'); this.base.appendChild(this.knob);
    root.append(this.zoneL, this.zoneR, this.base);
    const defs = [
      ['rt', 'FIRE', 'tb-rt'], ['a', 'A', 'tb-a'], ['b', 'B', 'tb-b'], ['x', 'X', 'tb-x'], ['y', 'Y', 'tb-y'],
      ['rb', 'RB', 'tb-rb'], ['lb', 'LB', 'tb-lb'], ['lt', 'AIM', 'tb-lt'], ['start', 'II', 'tb-start'], ['back', 'MAP', 'tb-back'],
    ];
    this.btnEls = {};
    for (const [id, label, cls] of defs) {
      const b = el('div', 'tbtn ' + cls, `<span>${label}</span>`);
      b.dataset.btn = id; root.appendChild(b); this.btnEls[id] = b;
      const on = (e) => { e.preventDefault(); e.stopPropagation(); this.buttons[id] = true; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } };
      const off = (e) => { e.preventDefault(); this.buttons[id] = false; b.classList.remove('on'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    }
    const R = 56;
    this.zoneL.addEventListener('pointerdown', (e) => {
      if (this._stickId !== null) return;
      e.preventDefault(); this._stickId = e.pointerId; this._origin = { x: e.clientX, y: e.clientY };
      this.base.style.left = e.clientX + 'px'; this.base.style.top = e.clientY + 'px'; this.base.classList.add('on');
      try { this.zoneL.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    });
    this.zoneL.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this._stickId) return;
      let dx = e.clientX - this._origin.x, dy = e.clientY - this._origin.y; const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      this.knob.style.transform = `translate(${dx}px,${dy}px)`;
      const m = Math.min(1, d / R); const dzm = m < 0.15 ? 0 : m;
      this.stick.x = d ? (dx / (d > R ? R : d)) * dzm * (d > R ? 1 : 1) : 0;
      this.stick.y = d ? -(dy / (d > R ? R : d)) * dzm : 0;
      if (d <= R && d > 0) { this.stick.x = (dx / R); this.stick.y = -(dy / R); if (m < 0.15) this.stick.x = this.stick.y = 0; }
    });
    const endStick = (e) => {
      if (e.pointerId !== this._stickId) return;
      this._stickId = null; this.stick.x = this.stick.y = 0; this.knob.style.transform = ''; this.base.classList.remove('on');
    };
    this.zoneL.addEventListener('pointerup', endStick); this.zoneL.addEventListener('pointercancel', endStick);
    this.zoneR.addEventListener('pointerdown', (e) => {
      if (this._lookId !== null) return;
      e.preventDefault(); this._lookId = e.pointerId; this._last = { x: e.clientX, y: e.clientY };
      try { this.zoneR.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    });
    this.zoneR.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this._lookId) return;
      this.lookDX += e.clientX - this._last.x; this.lookDY += e.clientY - this._last.y;
      this._last = { x: e.clientX, y: e.clientY };
    });
    const endLook = (e) => { if (e.pointerId === this._lookId) this._lookId = null; };
    this.zoneR.addEventListener('pointerup', endLook); this.zoneR.addEventListener('pointercancel', endLook);
  }
  /** Show/hide the on-screen controls (game shows them only during gameplay on touch devices). */
  show(on) {
    if (!this.root) return;
    this.active = !!on;
    this.root.classList.toggle('hidden', !on);
    if (!on) { this.stick.x = this.stick.y = 0; this.buttons = {}; this._stickId = this._lookId = null; if (this.base) this.base.classList.remove('on'); }
  }
  /** Relabel the context buttons, e.g. setLabels({rb:'HEAL'}) */
  setLabels(map) { for (const k in map) if (this.btnEls && this.btnEls[k]) this.btnEls[k].firstChild.textContent = map[k]; }
}
