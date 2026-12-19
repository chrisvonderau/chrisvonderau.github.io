// Small runtime kit shared by the ending modules: a frame ticker, cancellable section tokens,
// input helpers, easing, picture-area layout (letterbox band on tall screens) and a sound-bed group.

export const SKIP = Symbol('skip');
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  linear: (k) => k,
  inout: (k) => k * k * (3 - 2 * k),
  out: (k) => 1 - (1 - k) * (1 - k),
  in: (k) => k * k,
  out3: (k) => 1 - Math.pow(1 - k, 3),
  in3: (k) => k * k * k,
};
/** 0..1 ramp of x between a and b (smoothstep). */
export const ramp = (x, a, b) => { const k = clamp((x - a) / (b - a || 1e-6), 0, 1); return k * k * (3 - 2 * k); };

/** One requestAnimationFrame loop for all ending UI and shot scripting. dt is real seconds (clamped), scaled by `speed`. */
export class Ticker {
  constructor() { this.fns = new Set(); this.speed = 1; this.running = false; this._last = 0; this.time = 0; }
  start() {
    if (this.running) return; this.running = true; this._last = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      this._raf = requestAnimationFrame(loop);
      const raw = Math.min(0.25, Math.max(0, (now - this._last) / 1000)); this._last = now;   // same ceiling as the engine's loop, so a slow device keeps wall-clock pace
      const dt = raw * this.speed; this.time += dt;
      for (const fn of Array.from(this.fns)) { try { fn(dt, raw); } catch (e) { console.error('[ending tick]', e); } }
    };
    this._raf = requestAnimationFrame(loop);
  }
  stop() { this.running = false; if (this._raf) cancelAnimationFrame(this._raf); this.fns.clear(); }
  add(fn) { this.fns.add(fn); return () => this.fns.delete(fn); }
}

/**
 * A section token. `await tok.wait(s)` / `tok.tween(s, fn)` / `tok.until(fn)` reject with SKIP once the
 * section is skipped, so a section can be written as straight-line async code and still be skippable anywhere.
 */
export class Token {
  constructor(ticker) { this.ticker = ticker; this.skipped = false; this._rej = new Set(); this._clean = []; }
  skip() { if (this.skipped) return; this.skipped = true; for (const r of Array.from(this._rej)) r(SKIP); this._rej.clear(); }
  check() { if (this.skipped) throw SKIP; }
  /** Run cleanup callbacks registered with onEnd (always, skipped or not). */
  end() { for (const f of this._clean.splice(0)) { try { f(); } catch (e) { console.error(e); } } }
  onEnd(f) { this._clean.push(f); return f; }
  /** Fire-and-forget a guarded promise: a later skip must not surface as an unhandled rejection. */
  bg(p) { Promise.resolve(p).catch((e) => { if (e !== SKIP) console.error('[ending]', e); }); return p; }
  _guard(run) {
    if (this.skipped) return Promise.reject(SKIP);
    return new Promise((res, rej) => { this._rej.add(rej); run((v) => { this._rej.delete(rej); res(v); }); });
  }
  wait(sec) { return this._guard((done) => { let t = 0; const off = this.ticker.add((dt) => { t += dt; if (t >= sec || this.skipped) { off(); done(); } }); }); }
  /** fn(k eased 0..1, raw 0..1) each frame for sec seconds. */
  tween(sec, fn, e = 'inout') { const ef = typeof e === 'function' ? e : (ease[e] || ease.inout); return this._guard((done) => { let t = 0; const off = this.ticker.add((dt) => { if (this.skipped) { off(); return; } t += dt; const k = Math.min(1, t / Math.max(1e-4, sec)); try { fn(ef(k), k); } catch (er) { console.error(er); } if (k >= 1) { off(); done(); } }); }); }
  /** Resolve when fn() is truthy (polled every frame) or after `max` seconds. */
  until(fn, max = 30) { return this._guard((done) => { let t = 0; const off = this.ticker.add((dt) => { t += dt; let ok = false; try { ok = fn(dt); } catch (_) { ok = true; } if (ok || t >= max || this.skipped) { off(); done(); } }); }); }
  /** Wrap any promise so it rejects with SKIP when the section is skipped. */
  race(p) { return this._guard((done) => { Promise.resolve(p).then(done, done); }); }
}

/** Held / pressed helpers over the engine input (controller 1+2, keyboard, touch hold on the cine layer). */
export class Controls {
  constructor(ctx, el) {
    this.input = ctx.input; this.touchHold = false; this.touchTap = false; this._el = el;
    this._pd = (e) => { if (e.target && e.target.closest && e.target.closest('[data-end-btn]')) return; this.touchHold = true; this._downAt = performance.now(); };
    this._pu = () => { if (this.touchHold && performance.now() - (this._downAt || 0) < 350) this.touchTap = true; this.touchHold = false; };
    el.addEventListener('pointerdown', this._pd); el.addEventListener('pointerup', this._pu); el.addEventListener('pointercancel', this._pu); el.addEventListener('pointerleave', this._pu);
  }
  dispose() { const el = this._el; el.removeEventListener('pointerdown', this._pd); el.removeEventListener('pointerup', this._pu); el.removeEventListener('pointercancel', this._pu); el.removeEventListener('pointerleave', this._pu); }
  get device() { return this.input.lastDevice; }
  _any(b) { const p = this.input.players; return p[0].down(b) || p[1].down(b); }
  /** B / Esc held (touch: handled by the caller, because a touch hold means different things per section). */
  get skipHeld() { return this._any('b') || this.input.keys.has('Escape') || this.input.keys.has('Backspace'); }
  /** A / RT / Space / Enter / touch held: "faster". */
  get fastHeld() { const k = this.input.keys; return this._any('a') || this._any('rt') || this._any('x') || this._any('y') || k.has('Space') || k.has('Enter') || k.has('ArrowDown') || k.has('KeyS') || this.touchHold; }
  /** One-shot confirm (A / Enter / Space / tap). Consumes the tap. */
  confirm() { const m = this.input.menu; const tap = this.touchTap; this.touchTap = false; return !!(m.confirm || tap); }
  rumble(weak, strong, ms = 160) { try { this.input.rumbleAll({ weak, strong }, ms); } catch (_) { /* ignore */ } }
  stopRumble() { try { this.input.stopRumble(); } catch (_) { /* ignore */ } }
}

/**
 * Picture layout. On wide screens the picture fills the window (film is `cover`, 9vh bars).
 * On tall screens (portrait phones, squarish windows) film and in-engine shots are shown as a centred 16:9 band.
 */
export function layout() {
  const W = Math.max(1, window.innerWidth), H = Math.max(1, window.innerHeight), aspect = W / H;
  const band = aspect < 1.3;
  const picH = band ? Math.min(H, W * 9 / 16) : H, picTop = (H - picH) / 2;
  return { W, H, aspect, band, picH, picTop, portrait: aspect < 0.9 };
}
/** Vertical FOV to hand the camera so the 16:9 framing is preserved inside the band (identity on wide screens). */
export function fovFor(base, lay = layout()) {
  if (!lay.band) return base;
  const t = Math.tan((base * Math.PI / 180) / 2) * (16 / 9) / lay.aspect;
  return clamp(2 * Math.atan(t) * 180 / Math.PI, 5, 150);
}

/** A group of looping sound beds / one-shots that can be faded and stopped together. Never throws. */
export class Beds {
  constructor(ctx) { this.ctx = ctx; this.audio = ctx.audio; this.assets = ctx.assets; this.h = {}; }
  _src(name) { if (!name) return null; if (/[\/.]/.test(name)) return this.assets.has(name) ? name : null; return name; }
  /** Start (or re-level) a named looping bed. src: registered name ('amb:wind') or asset path. */
  loop(key, src, volume = 1, fadeIn = 0.6) {
    const s = this._src(src); if (!s) return;
    if (this.h[key]) { this.h[key].setVolume(volume, Math.max(0.05, fadeIn / 3)); return; }
    try { this.h[key] = this.audio.play(s, { loop: true, volume, fadeIn }); } catch (_) { /* ignore */ }
  }
  level(key, volume, time = 0.3) { if (this.h[key]) { try { this.h[key].setVolume(volume, time); } catch (_) { /* ignore */ } } }
  stop(key, fade = 0.4) { if (this.h[key]) { try { this.h[key].stop(fade); } catch (_) { /* ignore */ } delete this.h[key]; } }
  stopAll(fade = 0.4) { for (const k of Object.keys(this.h)) this.stop(k, fade); }
  /** One-shot file or registered name through the bed bus (not positional). */
  one(src, volume = 1, rate = 1) { const s = this._src(src); if (!s) return null; try { return this.audio.play(s, { volume, rate }); } catch (_) { return null; } }
  /** First existing path of several. */
  pick(...paths) { for (const p of paths) if (this.assets.has(p)) return p; return null; }
}
