/* ===== sound: recorded effects, music, voices ===== */
const SFX = ['amb_rain', 'amb_river', 'amb_traffic', 'amb_wind', 'bark1', 'bark2', 'bell', 'carhorns', 'cheer', 'clunk', 'fw1', 'fw2', 'ghost', 'gull1', 'gull2', 'horn_cargo', 'horn_cruise', 'horn_tug', 'motor', 'scrape', 'siren', 'splash', 'thud', 'thunder'];
const Snd = {
  ctx: null, muted: store.get('muted', false), vol: store.get('vol', 0.85), musicOn: store.get('music', true), voiceOn: store.get('voice', true), buf: {}, loops: {}, last: {},
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); if (this.mel && this.want && this.mel.paused && this.musicOn && !this.hold) this.mel.play().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = this.muted ? 0 : this.vol; const k = c.createDynamicsCompressor(); k.threshold.value = -12; k.ratio.value = 4; this.master.connect(k); k.connect(c.destination);
    const G1 = v => { const g = c.createGain(); g.gain.value = v; g.connect(this.master); return g; }; this.sfx = G1(0.85); this.mus = G1(this.musicOn ? 0.5 : 0); this.amb = G1(0.5); this.vo = G1(1.25);
    // radio colour for captains and dispatch
    const hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), pk = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 380; lp.type = 'lowpass'; lp.frequency.value = 3600; pk.type = 'peaking'; pk.frequency.value = 1700; pk.gain.value = 5; hp.connect(pk); pk.connect(lp); const rg = c.createGain(); rg.gain.value = 1.25; lp.connect(rg); rg.connect(this.vo); this.radioIn = hp;
    const n = c.sampleRate * 2, b = this.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.mel = new Audio(); this.mel.loop = true; this.mel.preload = 'auto'; try { const s = c.createMediaElementSource(this.mel); s.connect(this.mus); } catch (e) {}
    c.resume().catch(() => {}); if (this.want) { const w = this.want; this.want = null; this.music(w); }
    SFX.forEach(x => this.load('sfx/' + x + '.mp3').then(() => { if (x === 'amb_river') this.loop('river', x, 0.5, this.amb); if (x === 'amb_traffic') this.loop('traffic', x, 0.16, this.amb); if (x === 'amb_rain') this.loop('rain', x, 0, this.amb); if (x === 'amb_wind') this.loop('wind', x, 0, this.amb); if (x === 'motor') this.loop('motor', x, 0, this.sfx); if (x === 'siren') this.loop('siren', x, 0, this.sfx); if (x === 'bell') this.loop('bell', x, 0, this.sfx); if (this.wx) this.weather(...this.wx); }).catch(() => {}));
  },
  now() { return this.ctx ? this.ctx.currentTime : 0; },
  async load(p) { if (this.buf[p]) return this.buf[p]; const a = await getBuf(p); const b = await new Promise((r, j) => { const q = this.ctx.decodeAudioData(a, r, j); if (q && q.catch) q.catch(j); }); return this.buf[p] = b; },
  play(name, vol = 1, o = {}) { const b = this.buf['sfx/' + name + '.mp3']; if (!b || !this.ctx) return null; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = o.rate || 1; const t = this.now(); g.gain.setValueAtTime(vol, t); if (o.dur) { g.gain.setValueAtTime(vol, t + o.dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + o.dur); } s.connect(g); g.connect(o.dest || this.sfx); s.start(t, o.off || 0); if (o.dur) s.stop(t + o.dur + 0.05); return s; },
  loop(id, name, vol, dest) { const b = this.buf['sfx/' + name + '.mp3']; if (!b || this.loops[id]) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.loop = true; if (b.duration > 3) { s.loopStart = 0.15; s.loopEnd = b.duration - 0.2; } g.gain.value = vol; s.connect(g); g.connect(dest); s.start(); this.loops[id] = { s, g, v: vol }; },
  lv(id, v, tc = 0.15, rate) { const l = this.loops[id]; if (!l) return; if (Math.abs(l.v - v) > 0.004 || rate) { l.v = v; l.g.gain.setTargetAtTime(v, this.now(), tc); } if (rate) l.s.playbackRate.setTargetAtTime(rate, this.now(), 0.2); },
  setMute(m) { this.muted = m; store.set('muted', m); if (this.master) this.master.gain.setTargetAtTime(m ? 0 : this.vol, this.now(), 0.05); },
  setVol(v) { this.vol = clamp(v, 0, 1); store.set('vol', this.vol); if (this.master && !this.muted) this.master.gain.setTargetAtTime(this.vol, this.now(), 0.05); },
  setMusic(on) { this.musicOn = on; store.set('music', on); if (this.mus) this.duck(false); if (this.mel) { if (on && this.want) this.mel.play().catch(() => {}); else this.mel.pause(); } },
  duck(on) { if (this.mus) this.mus.gain.setTargetAtTime(this.musicOn ? (on ? 0.2 : 0.5) : 0, this.now(), 0.18); },
  async music(name, loop = true) { if (this.want === name) return; this.want = name; if (!this.ctx) return; const E = window.DD_EMBED, p = 'music/' + name + '.mp3'; this.mus.gain.setTargetAtTime(0, this.now(), 0.15); await new Promise(r => setTimeout(r, 380)); if (this.want !== name) return; this.mel.loop = loop; const emb = async () => URL.createObjectURL(new Blob([await getBuf(p)], { type: 'audio/mpeg' })), net = window.DD_NET; this.mel.onerror = null; if (E && E[p]) { if (net && navigator.onLine) { this.mel.crossOrigin = 'anonymous'; this.mel.onerror = async () => { this.mel.onerror = null; const u = await emb(); if (this.want !== name) return; this.mel.src = u; if (this.musicOn) this.mel.play().catch(() => {}); }; this.mel.src = net + p; } else this.mel.src = await emb(); } else this.mel.src = 'assets/' + p + '?v=' + VER; this.duck(!!VO.cur); if (this.musicOn) this.mel.play().catch(() => {}); },
  weather(rain, wind) { this.wx = [rain, wind]; this.lv('rain', rain, 1); this.lv('wind', wind, 1); },
  tone(f, dur, type = 'sine', vol = 0.2, opt = {}) { if (!this.ctx) return; const c = this.ctx, t = opt.at || c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t + dur); let n = o; if (opt.lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = opt.lp; o.connect(q); n = q; } n.connect(g); g.connect(this.sfx); const a = opt.a || 0.01, r = opt.r || dur * 0.6; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + Math.max(a, dur - r)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.start(t); o.stop(t + dur + 0.05); },
  hiss(dur, freq, vol, dest) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1; s.connect(f); f.connect(g); g.connect(dest || this.sfx); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.start(t, Math.random()); s.stop(t + dur + 0.05); },
  gap(k, s) { const t = performance.now() / 1000; if (t - (this.last[k] || -99) < s) return false; this.last[k] = t; return true; },
  click() { this.tone(660, 0.05, 'triangle', 0.08); }, select() { this.tone(523, 0.08, 'triangle', 0.1); this.tone(784, 0.12, 'triangle', 0.09, { at: this.now() + 0.06 }); },
  gateClick() { this.play('thud', 0.35, { rate: 1.3 }); }, clank() { this.play('clunk', 0.9); },
  horn(k) { if (!this.gap('horn' + k, 5)) return; if (k === 'cruise') this.play('horn_cruise', 0.6); else if (k === 'cargo' || k === 'runaway' || k === 'pirate') this.play('horn_cargo', 0.6, k === 'pirate' ? { rate: 1.35 } : {}); else if (k === 'tug') this.play('horn_tug', 0.6); else if (k !== 'ghost') this.play('horn_tug', 0.35, { rate: 1.7 }); },
  honks() { if (this.gap('honk', 3)) this.play('carhorns', 0.42, { off: rand(0, 7), dur: rand(1, 2.2), rate: rand(0.92, 1.1) }); }, angry() { this.honks(); },
  points() { this.tone(880, 0.07, 'triangle', 0.07); this.tone(1320, 0.12, 'triangle', 0.06, { at: this.now() + 0.05 }); },
  tick(n) { this.tone(520 * Math.pow(1.059, Math.min(24, n)), 0.06, 'triangle', 0.045); },
  bigPoints() { const t = this.now(); [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.1, { at: t + i * 0.07 })); },
  ready() { this.tone(880, 0.25, 'sine', 0.12); this.tone(1175, 0.4, 'sine', 0.11, { at: this.now() + 0.09 }); },
  chime() { this.play('cheer', 0.7); const t = this.now(); [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.9, 'sine', 0.09, { at: t + i * 0.12, r: 0.8 })); },
  trombone() { const t = this.now(); [[311, 0], [294, .42], [277, .84], [262, 1.26]].forEach(([f, o], i) => this.tone(f, i === 3 ? 1.3 : 0.4, 'sawtooth', 0.13, { lp: 1100, a: 0.04, at: t + o, r: 0.2 })); },
  scrape() { this.play('scrape', 1); }, crash() { this.play('scrape', 1.1, { rate: 0.75 }); this.play('thunder', 0.7, { rate: 1.3 }); }, radio() { this.hiss(0.12, 2200, 0.16); this.tone(1000, 0.05, 'sine', 0.06, { at: this.now() + 0.1 }); },
  wave() { if (G.char === 'patches') { this.play('bark1', 0.9); setTimeout(() => this.play('bark2', 0.9), 230); setTimeout(() => this.play('bark1', 0.8), 520); } else { this.tone(660, 0.12, 'sine', 0.08); this.tone(880, 0.16, 'sine', 0.08, { at: this.now() + 0.1 }); } },
  deny() { this.tone(180, 0.18, 'square', 0.06, { lp: 700 }); }, firework() { this.play(Math.random() < 0.5 ? 'fw1' : 'fw2', rand(0.4, 0.8), { rate: rand(0.75, 1.1) }); }, gull() { this.play(Math.random() < 0.7 ? 'gull1' : 'gull2', 0.4, { rate: rand(0.9, 1.1) }); }, splash() { this.play('splash', 0.4); }, thunder() { this.play('thunder', rand(0.6, 1), { rate: rand(0.8, 1.1) }); }, ghost() { this.play('ghost', 0.9); },
  setSiren(on) { this.lv('siren', on ? 0.2 : 0, 0.3); }, setBell(on) { this.lv('bell', on ? 0.24 : 0, 0.08); }, setMotor(l, dir) { this.lv('motor', l > 0.02 ? 0.3 + 0.25 * l : 0, 0.1, l > 0.02 ? (dir < 0 ? 0.86 : 0.96) + 0.14 * l : 0); },
  rumble(pad, strong = 0.8, ms = 300) { try { if (pad && pad.vibrationActuator) pad.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * 0.6 }); } catch (e) {} }
};
/* ---- voices: a queue so nobody talks over anybody ---- */
const VO = {
  q: [], cur: null, until: 0, used: {}, src: null,
  line(id) { return LINES[id]; },
  say(id, o = {}) { const L = LINES[id]; if (!L || G.demo && !o.force) return false; if (!o.story && (this.cur || this.q.length)) return false; if (!o.story) { const n = performance.now() / 1000; if (n - (this.used[id] || -999) < (o.gap || 38)) return false; this.used[id] = n; } this.q.push({ id, o }); if (Snd.ctx) Snd.load('vo/' + id + '.mp3').catch(() => {}); this.pump(); return true; },
  text(who, text, dur, face) { if (this.cur || this.q.length) return; showSub(who, text, face, dur); },
  story(ids, done) { ids.forEach((id, i) => this.say(id, { story: 1, done: i === ids.length - 1 ? done : null })); if (!ids.length && done) done(); },
  clear() { this.q = []; if (this.src) try { this.src.onended = null; this.src.stop(); } catch (e) {} this.src = null; const c = this.cur; this.cur = null; this.until = 0; hideSub(); Snd.duck(false); return c; },
  skip() { const c = this.cur, q = this.q; const d = [c, ...q].map(x => x && x.o.done).filter(Boolean); this.clear(); d.forEach(f => f()); },
  async pump() {
    if (this.cur || !this.q.length) return; const it = this.cur = this.q.shift(), L = LINES[it.id]; let dur = 1 + L.text.length * 0.058;
    if (Snd.ctx && Snd.voiceOn && !Snd.muted) { try { const b = await Promise.race([Snd.load('vo/' + it.id + '.mp3'), new Promise((_, j) => setTimeout(j, 2500))]); if (this.cur !== it) return; const s = this.src = Snd.ctx.createBufferSource(); s.buffer = b; const rad = SPEAK[L.who].radio; s.connect(rad ? Snd.radioIn : Snd.vo); if (rad) Snd.radio(); s.start(Snd.now() + (rad ? 0.12 : 0)); dur = b.duration + (rad ? 0.35 : 0.25); Snd.duck(true); } catch (e) { if (this.cur !== it) return; } }
    showSub(SPEAK[L.who].name, L.text, L.who, dur + 0.3); this.until = performance.now() + dur * 1000;
  },
  tick() { if (this.cur && this.until && performance.now() > this.until && G.state !== 'paused') { const c = this.cur; this.cur = null; this.until = 0; this.src = null; if (c.o.done) c.o.done(); if (this.q.length) this.pump(); else Snd.duck(false); } }
};
