// Audio manager: WebAudio, music crossfade, positional one-shots, Safari-safe unlock.
// Every sound has a synthesized fallback, so the game is never silent when a file is missing.
// NO speech is ever synthesized here (owner's rule) — only effects, drones and music.
import { clamp } from './util.js';

const AC = window.AudioContext || window.webkitAudioContext;

// Procedural music moods (used when no music file is registered for a track name).
const MOODS = {
  title:   { root: 45, chords: [[0, 7, 12, 16], [-4, 3, 8, 12], [-7, 0, 5, 9], [-2, 5, 10, 14]], bar: 9, cutoff: 900, arp: 0.25, pulse: 0 },
  crawl:   { root: 41, chords: [[0, 7, 14, 15], [-2, 5, 12, 14], [-5, 2, 10, 14], [-7, 0, 7, 12]], bar: 10, cutoff: 700, arp: 0.18, pulse: 0 },
  hub:     { root: 48, chords: [[0, 7, 11, 14], [-3, 4, 9, 12], [-5, 2, 7, 11], [-7, 0, 5, 9]], bar: 8, cutoff: 1100, arp: 0.3, pulse: 0 },
  explore: { root: 46, chords: [[0, 7, 10, 14], [-2, 5, 9, 12], [-4, 3, 8, 12], [-7, 0, 5, 10]], bar: 8, cutoff: 1000, arp: 0.28, pulse: 0 },
  mystery: { root: 43, chords: [[0, 6, 10, 15], [-1, 6, 11, 14], [-4, 3, 8, 11], [-6, 1, 6, 10]], bar: 9, cutoff: 650, arp: 0.15, pulse: 0 },
  battle:  { root: 40, chords: [[0, 7, 12, 15], [-2, 5, 10, 14], [-4, 3, 8, 12], [-5, 2, 7, 10]], bar: 4, cutoff: 1500, arp: 0.35, pulse: 1 },
  wonder:  { root: 50, chords: [[0, 4, 7, 14], [-5, 2, 7, 11], [-3, 4, 9, 12], [-7, 0, 5, 9]], bar: 8, cutoff: 1400, arp: 0.4, pulse: 0 },
  ending:  { root: 48, chords: [[0, 4, 7, 12], [-3, 4, 9, 12], [-5, 2, 7, 11], [-7, 0, 5, 12]], bar: 7, cutoff: 1500, arp: 0.4, pulse: 0 },
};
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class AudioManager {
  constructor() {
    this.ctx = null; this.unlocked = false;
    this.vol = { master: 0.9, music: 0.6, sfx: 0.9 };
    this.files = {};        // name → url  (registered from the asset manifest)
    this.buffers = new Map();  // url → AudioBuffer | Promise
    this.listener = { x: 0, y: 0, z: 0, rx: 1, rz: 0 }; // position + right vector (for pan)
    this._music = null; this._musicName = null;
    this._noise = null;
    this._pending = [];
  }

  _ensure() {
    if (this.ctx || !AC) return !!this.ctx;
    try {
      const c = this.ctx = new AC({ latencyHint: 'interactive' });
      this.master = c.createGain(); this.master.gain.value = this.vol.master;
      this.comp = c.createDynamicsCompressor();
      this.comp.threshold.value = -14; this.comp.ratio.value = 4; this.comp.attack.value = 0.005; this.comp.release.value = 0.2;
      this.master.connect(this.comp); this.comp.connect(c.destination);
      this.musicBus = c.createGain(); this.musicBus.gain.value = this.vol.music; this.musicBus.connect(this.master);
      this.sfxBus = c.createGain(); this.sfxBus.gain.value = this.vol.sfx; this.sfxBus.connect(this.master);
      // shared feedback delay as a cheap "space" send
      this.send = c.createGain(); this.send.gain.value = 0.35;
      const d = c.createDelay(1.0); d.delayTime.value = 0.31;
      const fb = c.createGain(); fb.gain.value = 0.42;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
      this.send.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(this.master);
    } catch (_) { this.ctx = null; }
    return !!this.ctx;
  }

  /** Call from a user gesture. Idempotent. */
  unlock() {
    if (!this._ensure()) return;
    const c = this.ctx;
    try {
      if (c.state !== 'running') { const p = c.resume(); if (p && p.catch) p.catch(() => {}); }
      const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
    } catch (_) { /* ignore */ }
    this.unlocked = true;
    const q = this._pending; this._pending = [];
    for (const f of q) { try { f(); } catch (_) { /* ignore */ } }
  }
  get ready() { return !!this.ctx && this.unlocked && this.ctx.state === 'running'; }

  setVolume(kind, v) {
    this.vol[kind] = clamp(v, 0, 1);
    if (!this.ctx) return;
    const node = kind === 'master' ? this.master : kind === 'music' ? this.musicBus : this.sfxBus;
    node.gain.setTargetAtTime(this.vol[kind], this.ctx.currentTime, 0.05);
  }

  /** Register real audio files: register({ shoot:'assets/audio/sfx/laser.mp3', 'music:hub':'assets/audio/music/hub.mp3' }) */
  register(map) { Object.assign(this.files, map); }
  has(name) { return !!this.files[name]; }

  load(url) {
    if (this.buffers.has(url)) return Promise.resolve(this.buffers.get(url));
    if (!this._ensure()) return Promise.resolve(null);
    const p = fetch(url).then((r) => { if (!r.ok) throw new Error('404'); return r.arrayBuffer(); })
      .then((ab) => new Promise((res, rej) => { try { const pr = this.ctx.decodeAudioData(ab, res, rej); if (pr && pr.catch) pr.catch(rej); } catch (e) { rej(e); } }))
      .then((buf) => { this.buffers.set(url, buf); return buf; })
      .catch(() => { this.buffers.set(url, null); return null; });
    this.buffers.set(url, p);
    return p;
  }
  /** Preload registered names (array) so the first play is instant. */
  preload(names) { return Promise.all(names.filter((n) => this.files[n]).flatMap((n) => [].concat(this.files[n])).map((u) => this.load(u))); }

  /**
   * Play a file by URL or registered name (beds, stingers, ambience loops). Returns a handle {stop(fadeSec), setVolume(v, time)}.
   * opts: {volume=1, loop=false, bus:'sfx'|'music', fadeIn=0, rate=1}. Safe to call before unlock (starts once audio is running).
   */
  play(urlOrName, opts = {}) {
    let url = this.files[urlOrName] || urlOrName; if (Array.isArray(url)) url = url[0];
    const nop = { stop() {}, setVolume() {} };
    if (!this.files[urlOrName] && !/[\/.]/.test(String(urlOrName))) return nop;   // unregistered name: stay silent rather than 404
    if (!this._ensure()) return nop;
    const h = { stopped: false, src: null, g: null, stop: (fade = 0.15) => { h.stopped = true; if (h.g) { const t = this.ctx.currentTime; h.g.gain.cancelScheduledValues(t); h.g.gain.setValueAtTime(h.g.gain.value, t); h.g.gain.linearRampToValueAtTime(0, t + fade); const src = h.src; setTimeout(() => { try { src.stop(); } catch (_) { /* ignore */ } }, fade * 1000 + 60); } }, setVolume: (v, time = 0.2) => { h.vol = v; if (h.g) h.g.gain.setTargetAtTime(v, this.ctx.currentTime, time); } };
    h.vol = opts.volume ?? 1;
    const start = () => {
      if (h.stopped) return;
      this.load(url).then((buf) => {
        if (!buf || h.stopped || !this.ctx) return;
        const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.loop = !!opts.loop; s.playbackRate.value = opts.rate ?? 1;
        g.gain.value = opts.fadeIn ? 0 : h.vol; if (opts.fadeIn) g.gain.linearRampToValueAtTime(h.vol, c.currentTime + opts.fadeIn);
        s.connect(g); g.connect(opts.bus === 'music' ? this.musicBus : this.sfxBus); s.start(); h.src = s; h.g = g;
      });
    };
    if (this.ready) start(); else this._pending.push(start);
    return h;
  }

  setListener(pos, right) { this.listener.x = pos.x; this.listener.y = pos.y; this.listener.z = pos.z; if (right) { this.listener.rx = right.x; this.listener.rz = right.z; } }

  _spatial(pos, maxDist = 45) {
    if (!pos) return { gain: 1, pan: 0 };
    const dx = pos.x - this.listener.x, dy = (pos.y || 0) - this.listener.y, dz = pos.z - this.listener.z;
    const d = Math.hypot(dx, dy, dz);
    const gain = clamp(1 - d / maxDist, 0, 1) ** 1.6;
    const pan = d > 0.01 ? clamp((dx * this.listener.rx + dz * this.listener.rz) / d, -1, 1) * 0.8 : 0;
    return { gain, pan };
  }
  _out(gain, pan, wet = 0) {
    const c = this.ctx; const g = c.createGain(); g.gain.value = gain;
    let tail = g;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); tail = p; }
    tail.connect(this.sfxBus);
    if (wet > 0) { const w = c.createGain(); w.gain.value = wet; tail.connect(w); w.connect(this.send); }
    return g;
  }

  /**
   * One-shot. opts: {volume=1, rate=1, pos:{x,y,z} (positional), maxDist, wet}
   * Uses a registered file if there is one, otherwise the synthesized recipe of the same name.
   */
  sfx(name, opts = {}) {
    if (!this.ready) return;
    const sp = this._spatial(opts.pos, opts.maxDist);
    const vol = (opts.volume ?? 1) * sp.gain;
    if (vol < 0.01) return;
    let url = this.files[name];
    if (Array.isArray(url)) url = url[Math.floor(Math.random() * url.length)];
    if (url) {
      const buf = this.buffers.get(url);
      if (buf && buf.getChannelData) {
        const s = this.ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = (opts.rate ?? 1) * (1 + (Math.random() - 0.5) * (opts.vary ?? 0.06));
        s.connect(this._out(vol, sp.pan, opts.wet ?? 0.08)); s.start();
        return;
      }
      if (buf === undefined) this.load(url);
      if (buf !== null) return; // still loading: skip this one rather than play the wrong timbre
    }
    const fn = SYNTH[name] || SYNTH.ui_move;
    try { fn(this, this._out(vol, sp.pan, opts.wet ?? 0.1), opts); } catch (_) { /* ignore */ }
  }

  noiseBuffer() {
    if (this._noise) return this._noise;
    const c = this.ctx, len = c.sampleRate * 2, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = w * 0.5 + last * 6; }
    return (this._noise = b);
  }

  // ------------------------------------------------------------------ music
  /** Crossfade to a track. `name` is a registered file key ('music:hub') or a mood ('hub','battle',…). null = silence. */
  music(name, { fade = 2.0, volume = 1 } = {}) {
    if (name === this._musicName) return;
    this._musicName = name;
    if (!this.ready) { this._pending = this._pending.filter((f) => !f._music); const f = () => { const n = this._musicName; this._musicName = undefined; this.music(n, { fade, volume }); }; f._music = true; this._pending.push(f); return; }
    const c = this.ctx, t = c.currentTime;
    if (this._music) { const old = this._music; old.gain.gain.cancelScheduledValues(t); old.gain.gain.setValueAtTime(old.gain.gain.value, t); old.gain.gain.linearRampToValueAtTime(0, t + fade); setTimeout(() => old.stop(), fade * 1000 + 200); this._music = null; }
    if (!name) return;
    const g = c.createGain(); g.gain.value = 0; g.connect(this.musicBus);
    g.gain.linearRampToValueAtTime(volume, t + fade);
    const key = this.files['music:' + name] ? 'music:' + name : this.files[name] ? name : null;
    const track = { gain: g, stop() {} };
    this._music = track;
    if (key) {
      this.load(this.files[key]).then((buf) => {
        if (this._music !== track) return;
        if (!buf) { this._startProc(track, name); return; }
        const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(g); s.start();
        track.stop = () => { try { s.stop(); } catch (_) { /* ignore */ } g.disconnect(); };
      });
    } else this._startProc(track, name);
  }

  _startProc(track, name) {
    const mood = MOODS[name] || MOODS.explore, c = this.ctx, g = track.gain;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = mood.cutoff; lp.Q.value = 0.7;
    const pad = c.createGain(); pad.gain.value = 0.16; lp.connect(pad); pad.connect(g);
    const wet = c.createGain(); wet.gain.value = 0.5; pad.connect(wet); wet.connect(this.send);
    const lfo = c.createOscillator(), lfoG = c.createGain(); lfo.frequency.value = 0.07; lfoG.gain.value = mood.cutoff * 0.35; lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start();
    const voices = [];
    for (let i = 0; i < 4; i++) for (const det of [-7, 6]) {
      const o = c.createOscillator(); o.type = i === 0 ? 'triangle' : 'sawtooth'; o.detune.value = det + (Math.random() - 0.5) * 4;
      const vg = c.createGain(); vg.gain.value = i === 0 ? 0.5 : 0.22; o.connect(vg); vg.connect(lp); o.start(); voices.push({ o, i });
    }
    let step = 0, alive = true, next = c.currentTime;
    const setChord = (time) => {
      const ch = mood.chords[step % mood.chords.length];
      for (const v of voices) { const f = mtof(mood.root + ch[v.i] + (v.i === 0 ? -12 : 0)); v.o.frequency.setTargetAtTime(f, time, 0.6); }
      // sparse arpeggio "glass" notes
      const n = Math.floor(mood.bar * 2 * mood.arp);
      for (let k = 0; k < n; k++) {
        const tt = time + Math.random() * mood.bar; const note = mood.root + 12 + ch[Math.floor(Math.random() * ch.length)] + (Math.random() < 0.4 ? 12 : 0);
        const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(note);
        const eg = c.createGain(); eg.gain.setValueAtTime(0, tt); eg.gain.linearRampToValueAtTime(0.07, tt + 0.02); eg.gain.exponentialRampToValueAtTime(0.0008, tt + 2.2);
        o.connect(eg); eg.connect(g); eg.connect(wet); o.start(tt); o.stop(tt + 2.4);
      }
      if (mood.pulse) {
        const beat = mood.bar / 8;
        for (let k = 0; k < 8; k++) {
          const tt = time + k * beat; const o = c.createOscillator(); o.type = 'square'; o.frequency.value = mtof(mood.root + ch[0] - 12);
          const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
          const eg = c.createGain(); eg.gain.setValueAtTime(0.0001, tt); eg.gain.linearRampToValueAtTime(k % 2 ? 0.1 : 0.16, tt + 0.01); eg.gain.exponentialRampToValueAtTime(0.0008, tt + beat * 0.8);
          o.connect(f); f.connect(eg); eg.connect(g); o.start(tt); o.stop(tt + beat);
          // soft noise tick
          const s = c.createBufferSource(); s.buffer = this.noiseBuffer(); const hf = c.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 5000;
          const ng = c.createGain(); ng.gain.setValueAtTime(0.03, tt + beat / 2); ng.gain.exponentialRampToValueAtTime(0.0005, tt + beat / 2 + 0.06);
          s.connect(hf); hf.connect(ng); ng.connect(g); s.start(tt + beat / 2); s.stop(tt + beat / 2 + 0.08);
        }
      }
      step++;
    };
    const tick = () => {
      if (!alive) return;
      while (next < c.currentTime + 1.5) { setChord(Math.max(next, c.currentTime)); next += mood.bar; }
      timer = setTimeout(tick, 500);
    };
    let timer = 0; tick();
    track.stop = () => { alive = false; clearTimeout(timer); try { lfo.stop(); voices.forEach((v) => v.o.stop()); } catch (_) { /* ignore */ } g.disconnect(); };
  }

  /**
   * Continuous controllable drone (engine rumble, wind, eerie hum). Returns {set(level, cutoffHz, time), tone(hz), stop(fade)}.
   * kind: 'rumble' | 'wind' | 'hum'
   */
  drone(kind = 'rumble') {
    const dummy = { set() {}, tone() {}, stop() {} };
    if (!this.ready) return dummy;
    const c = this.ctx, g = c.createGain(); g.gain.value = 0; g.connect(this.sfxBus);
    const lp = c.createBiquadFilter(); lp.type = kind === 'wind' ? 'bandpass' : 'lowpass'; lp.frequency.value = kind === 'wind' ? 600 : 120; lp.Q.value = kind === 'wind' ? 0.6 : 0.9; lp.connect(g);
    const src = c.createBufferSource(); src.buffer = this.noiseBuffer(); src.loop = true;
    const nodes = [src];
    if (kind === 'hum') {
      const o1 = c.createOscillator(), o2 = c.createOscillator(); o1.type = 'sine'; o2.type = 'sine'; o1.frequency.value = 55; o2.frequency.value = 82.6;
      const og = c.createGain(); og.gain.value = 0.5; o1.connect(og); o2.connect(og); og.connect(g); o1.start(); o2.start(); nodes.push(o1, o2);
      const ng = c.createGain(); ng.gain.value = 0.15; src.connect(ng); ng.connect(lp);
      dummy.o = [o1, o2];
    } else src.connect(lp);
    if (kind === 'rumble') {
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 38; const og = c.createGain(); og.gain.value = 0.35; o.connect(og); og.connect(lp); o.start(); nodes.push(o);
    }
    src.start();
    return {
      set: (level, cutoff, time = 0.15) => { const t = c.currentTime; g.gain.setTargetAtTime(clamp(level, 0, 1.5), t, time); if (cutoff) lp.frequency.setTargetAtTime(cutoff, t, time); },
      tone: (hz, time = 0.3) => { if (dummy.o) { dummy.o[0].frequency.setTargetAtTime(hz, c.currentTime, time); dummy.o[1].frequency.setTargetAtTime(hz * 1.502, c.currentTime, time); } },
      stop: (fade = 0.4) => { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, Math.max(0.005, fade / 4)); setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch (_) { /* ignore */ } }); g.disconnect(); }, fade * 1000 + 300); },
    };
  }
}

// ---------------------------------------------------------------------- synth recipes
function tone(a, out, { f = 440, f2 = null, type = 'sine', t = 0.15, v = 0.3, attack = 0.005, delay = 0 }) {
  const c = a.ctx, t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + t);
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0006, t0 + t);
  o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + t + 0.03);
}
function noise(a, out, { t = 0.2, v = 0.3, f = 1200, f2 = null, q = 0.8, type = 'bandpass', attack = 0.004, delay = 0 }) {
  const c = a.ctx, t0 = c.currentTime + delay, s = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter();
  s.buffer = a.noiseBuffer(); s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t0 + t);
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0006, t0 + t);
  s.connect(fl); fl.connect(g); g.connect(out); s.start(t0, Math.random()); s.stop(t0 + t + 0.03);
}
const SYNTH = {
  ui_move: (a, o) => tone(a, o, { f: 880, f2: 990, t: 0.06, v: 0.12, type: 'triangle' }),
  ui_ok: (a, o) => { tone(a, o, { f: 660, t: 0.09, v: 0.16, type: 'triangle' }); tone(a, o, { f: 990, t: 0.16, v: 0.16, type: 'triangle', delay: 0.07 }); },
  ui_back: (a, o) => tone(a, o, { f: 520, f2: 330, t: 0.12, v: 0.14, type: 'triangle' }),
  ui_open: (a, o) => { noise(a, o, { f: 600, f2: 3000, t: 0.18, v: 0.08 }); tone(a, o, { f: 440, f2: 880, t: 0.16, v: 0.1 }); },
  talk: (a, o) => tone(a, o, { f: 300 + Math.random() * 120, t: 0.035, v: 0.05, type: 'square' }),
  tally: (a, o) => { tone(a, o, { f: 1320, t: 0.06, v: 0.12, type: 'square' }); tone(a, o, { f: 1760, t: 0.06, v: 0.12, type: 'square', delay: 0.07 }); tone(a, o, { f: 1480, t: 0.1, v: 0.12, type: 'square', delay: 0.14 }); },
  step: (a, o) => noise(a, o, { f: 380 + Math.random() * 200, t: 0.07, v: 0.11, type: 'lowpass' }),
  step_metal: (a, o) => { noise(a, o, { f: 900 + Math.random() * 400, t: 0.06, v: 0.1 }); tone(a, o, { f: 320, f2: 240, t: 0.05, v: 0.03, type: 'triangle' }); },
  step_wood: (a, o) => noise(a, o, { f: 240 + Math.random() * 120, t: 0.08, v: 0.13, type: 'lowpass' }),
  thunder: (a, o) => { noise(a, o, { f: 500, f2: 40, t: 2.4, v: 0.5, type: 'lowpass' }); tone(a, o, { f: 70, f2: 30, t: 1.6, v: 0.3 }); },
  bell: (a, o) => { for (const [f, v] of [[220, 0.22], [440, 0.14], [554, 0.09], [659, 0.07]]) tone(a, o, { f, t: 2.6, v, type: 'sine', attack: 0.003 }); },
  clamp: (a, o) => { noise(a, o, { f: 900, f2: 120, t: 0.5, v: 0.5, type: 'lowpass' }); tone(a, o, { f: 90, f2: 40, t: 0.6, v: 0.4 }); },
  jump: (a, o) => { noise(a, o, { f: 500, f2: 1800, t: 0.14, v: 0.1 }); },
  land: (a, o) => { noise(a, o, { f: 260, t: 0.14, v: 0.22, type: 'lowpass' }); tone(a, o, { f: 90, f2: 45, t: 0.12, v: 0.2 }); },
  dodge: (a, o) => noise(a, o, { f: 900, f2: 300, t: 0.22, v: 0.16 }),
  swing: (a, o) => noise(a, o, { f: 700, f2: 2600, t: 0.16, v: 0.16, q: 1.6 }),
  hit: (a, o) => { noise(a, o, { f: 1400, f2: 300, t: 0.12, v: 0.32 }); tone(a, o, { f: 160, f2: 60, t: 0.14, v: 0.3, type: 'square' }); },
  shoot: (a, o) => { tone(a, o, { f: 1500, f2: 180, t: 0.16, v: 0.2, type: 'sawtooth' }); noise(a, o, { f: 3000, f2: 600, t: 0.1, v: 0.16 }); },
  shoot_heavy: (a, o) => { tone(a, o, { f: 900, f2: 70, t: 0.4, v: 0.3, type: 'sawtooth' }); noise(a, o, { f: 2200, f2: 200, t: 0.35, v: 0.26 }); },
  enemy_shoot: (a, o) => { tone(a, o, { f: 600, f2: 140, t: 0.2, v: 0.16, type: 'square' }); },
  empty: (a, o) => tone(a, o, { f: 180, t: 0.05, v: 0.14, type: 'square' }),
  hurt: (a, o) => { tone(a, o, { f: 220, f2: 90, t: 0.22, v: 0.26, type: 'sawtooth' }); noise(a, o, { f: 800, t: 0.1, v: 0.14 }); },
  death: (a, o) => { tone(a, o, { f: 300, f2: 50, t: 0.6, v: 0.24, type: 'sawtooth' }); noise(a, o, { f: 600, f2: 100, t: 0.5, v: 0.16 }); },
  pickup: (a, o) => { tone(a, o, { f: 880, t: 0.08, v: 0.16, type: 'triangle' }); tone(a, o, { f: 1320, t: 0.14, v: 0.16, type: 'triangle', delay: 0.06 }); },
  heal: (a, o) => { [523, 659, 784, 1047].forEach((f, i) => tone(a, o, { f, t: 0.35, v: 0.12, delay: i * 0.07 })); },
  ability: (a, o) => { tone(a, o, { f: 220, f2: 880, t: 0.3, v: 0.2, type: 'sawtooth' }); noise(a, o, { f: 400, f2: 4000, t: 0.3, v: 0.12 }); },
  deploy: (a, o) => { tone(a, o, { f: 140, f2: 420, t: 0.2, v: 0.2, type: 'square' }); noise(a, o, { f: 2000, t: 0.08, v: 0.2, delay: 0.2 }); },
  deny: (a, o) => { tone(a, o, { f: 200, t: 0.1, v: 0.16, type: 'square' }); tone(a, o, { f: 150, t: 0.16, v: 0.16, type: 'square', delay: 0.11 }); },
  objective: (a, o) => { [659, 784, 988].forEach((f, i) => tone(a, o, { f, t: 0.4, v: 0.14, type: 'triangle', delay: i * 0.1 })); },
  part: (a, o) => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(a, o, { f, t: 0.9, v: 0.13, type: 'triangle', delay: i * 0.11 })); noise(a, o, { f: 3000, f2: 8000, t: 1.2, v: 0.05 }); },
  explode: (a, o) => { noise(a, o, { f: 900, f2: 50, t: 0.9, v: 0.6, type: 'lowpass' }); tone(a, o, { f: 110, f2: 28, t: 0.7, v: 0.5 }); },
  door: (a, o) => { noise(a, o, { f: 300, f2: 120, t: 0.6, v: 0.22, type: 'lowpass' }); tone(a, o, { f: 70, f2: 50, t: 0.6, v: 0.2, type: 'sawtooth' }); },
  power: (a, o) => { tone(a, o, { f: 60, f2: 480, t: 0.9, v: 0.18, type: 'sawtooth' }); },
  whoosh: (a, o) => noise(a, o, { f: 300, f2: 2400, t: 0.5, v: 0.2, q: 0.5 }),
  radio: (a, o) => { noise(a, o, { f: 2400, t: 0.25, v: 0.12, q: 4 }); tone(a, o, { f: 1900, f2: 1700, t: 0.08, v: 0.05, type: 'square', delay: 0.2 }); },
};
export const SFX_NAMES = Object.keys(SYNTH);
