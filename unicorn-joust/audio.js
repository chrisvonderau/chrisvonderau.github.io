/* Unicorn Joust 2 - soft synthesized sound and music (no samples, gentle top end for Patches). */
window.UJ = window.UJ || {};
UJ.Audio = (() => {
  let ctx = null, master, sfxBus, musBus, noiseBuf;
  const st = { sound: true, music: true };
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    const soft = ctx.createBiquadFilter(); soft.type = "lowpass"; soft.frequency.value = 4800; soft.Q.value = 0.3;
    master = ctx.createGain(); master.gain.value = 0.75;
    master.connect(soft); soft.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = st.sound ? 0.9 : 0; sfxBus.connect(master);
    musBus = ctx.createGain(); musBus.gain.value = st.music ? 0.3 : 0; musBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (pendingTheme != null) startMusic(pendingTheme);
  }

  function tone(freq, dur, o = {}) {
    if (!ctx) return;
    const bus = o.bus || sfxBus;
    const t0 = ctx.currentTime + (o.at || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (o.bend) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + o.bend), t0 + dur);
    if (o.detune) osc.detune.value = o.detune;
    if (o.vib) {
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = o.vib; lg.gain.value = freq * 0.03;
      lfo.connect(lg); lg.connect(osc.frequency); lfo.start(t0); lfo.stop(t0 + dur + 0.05);
    }
    const vol = o.vol == null ? 0.15 : o.vol;
    const atk = o.attack || 0.006;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = osc;
    if (o.lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; osc.connect(f); node = f; }
    node.connect(g); g.connect(bus);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, o = {}) {
    if (!ctx) return;
    const t0 = ctx.currentTime + (o.at || 0);
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = o.ftype || "bandpass";
    f.frequency.setValueAtTime(o.freq || 800, t0); f.Q.value = o.q || 1;
    if (o.sweep) f.frequency.exponentialRampToValueAtTime(Math.max(40, (o.freq || 800) + o.sweep), t0 + dur);
    const g = ctx.createGain(); const vol = o.vol == null ? 0.1 : o.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(o.bus || sfxBus);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.05);
  }

  const last = {};
  function gate(name, gap) { const n = performance.now(); if (last[name] && n - last[name] < gap) return false; last[name] = n; return true; }

  const sfx = {
    flap(p) { if (!gate("flap" + p, 90)) return; noise(0.16, { freq: 520 + p * 120, q: 0.8, vol: 0.05, sweep: 500 }); },
    clang() { tone(523, 0.35, { type: "triangle", vol: 0.13 }); tone(784, 0.3, { type: "sine", vol: 0.08, at: 0.01 }); tone(1047, 0.25, { type: "sine", vol: 0.04, at: 0.02 }); noise(0.06, { freq: 1800, q: 2, vol: 0.05 }); },
    bonk() { tone(330, 0.22, { type: "sine", vol: 0.16, bend: -200 }); tone(660, 0.18, { type: "triangle", vol: 0.08, at: 0.06 }); tone(880, 0.2, { type: "triangle", vol: 0.07, at: 0.12 }); },
    bounce() { if (!gate("bounce", 80)) return; tone(220, 0.16, { type: "sine", vol: 0.1, bend: 260 }); },
    ouch() { tone(392, 0.22, { type: "sawtooth", vol: 0.07, lp: 900, bend: -30 }); tone(370, 0.22, { type: "sawtooth", vol: 0.07, lp: 900, at: 0.22, bend: -30 }); tone(349, 0.5, { type: "sawtooth", vol: 0.08, lp: 800, at: 0.44, bend: -60, vib: 6 }); },
    egg() { tone(660, 0.12, { type: "sine", vol: 0.12 }); tone(880, 0.16, { type: "sine", vol: 0.1, at: 0.07 }); tone(1175, 0.2, { type: "sine", vol: 0.06, at: 0.13 }); },
    peep() { if (!gate("peep", 250)) return; tone(880, 0.09, { type: "sine", vol: 0.06, bend: 160 }); tone(820, 0.1, { type: "sine", vol: 0.05, at: 0.11, bend: -120 }); },
    hatch() { noise(0.08, { freq: 1400, q: 3, vol: 0.06 }); tone(700, 0.12, { type: "sine", vol: 0.06, at: 0.05, bend: 200 }); },
    remount() { tone(180, 0.3, { type: "triangle", vol: 0.1, bend: 160 }); noise(0.25, { freq: 400, q: 0.7, vol: 0.05, sweep: 900 }); },
    power() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { type: "triangle", vol: 0.08, at: i * 0.06 })); },
    life() { [587, 740, 880, 1175].forEach((f, i) => tone(f, 0.3, { type: "sine", vol: 0.09, at: i * 0.08 })); },
    shieldPop() { noise(0.2, { freq: 900, q: 1.5, vol: 0.08, sweep: -500 }); tone(600, 0.2, { type: "sine", vol: 0.08, bend: -300 }); },
    spawn() { if (!gate("spawn", 120)) return; tone(300, 0.35, { type: "sine", vol: 0.05, bend: 400, attack: 0.08 }); },
    wave() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, { type: "triangle", vol: 0.07, at: i * 0.08 })); },
    arena() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, { type: "triangle", vol: 0.08, at: i * 0.11 })); tone(262, 1.1, { type: "sine", vol: 0.08, at: 0.1 }); },
    thunder() { noise(1.4, { ftype: "lowpass", freq: 260, q: 0.5, vol: 0.12, attack: 0.03 }); },
    zap() { noise(0.25, { freq: 2400, q: 1, vol: 0.06, sweep: -1800 }); },
    crack() { noise(0.12, { freq: 1600, q: 4, vol: 0.06 }); },
    shatter() { noise(0.35, { freq: 2200, q: 1.2, vol: 0.06, sweep: -1200 }); tone(1100, 0.2, { type: "sine", vol: 0.04 }); },
    lava() { if (!gate("lava", 200)) return; tone(110, 0.25, { type: "sine", vol: 0.08, bend: 90 }); },
    hot() { tone(600, 0.1, { type: "square", vol: 0.04, lp: 1500 }); tone(700, 0.1, { type: "square", vol: 0.04, lp: 1500, at: 0.12 }); tone(800, 0.12, { type: "square", vol: 0.04, lp: 1500, at: 0.24 }); },
    wind() { noise(1.6, { freq: 500, q: 0.6, vol: 0.06, attack: 0.4, sweep: 300 }); },
    bossHit() { tone(196, 0.4, { type: "triangle", vol: 0.15, bend: -60 }); noise(0.2, { freq: 700, q: 1, vol: 0.08 }); tone(392, 0.25, { type: "sine", vol: 0.08, at: 0.05 }); },
    laugh() { for (let i = 0; i < 4; i++) tone(150 - i * 6, 0.13, { type: "sawtooth", vol: 0.06, lp: 700, at: i * 0.15, bend: -30 }); },
    whoosh() { noise(0.45, { freq: 400, q: 0.7, vol: 0.07, sweep: 1200 }); },
    pie() { tone(400, 0.3, { type: "sine", vol: 0.06, bend: -150 }); },
    splat() { noise(0.25, { ftype: "lowpass", freq: 500, q: 1, vol: 0.12 }); tone(140, 0.2, { type: "sine", vol: 0.1, bend: -60 }); },
    menu() { if (!gate("menu", 50)) return; tone(660, 0.06, { type: "sine", vol: 0.06 }); },
    select() { tone(523, 0.1, { type: "triangle", vol: 0.08 }); tone(784, 0.14, { type: "triangle", vol: 0.08, at: 0.06 }); },
    gameOver() { [392, 349, 311, 262].forEach((f, i) => tone(f, 0.5, { type: "triangle", vol: 0.09, at: i * 0.28 })); },
    victory() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, { type: "triangle", vol: 0.08, at: i * 0.13 })); },
    pop() { tone(500 + Math.random() * 300, 0.12, { type: "sine", vol: 0.04, bend: 200 }); },
  };

  // ---- Music: gentle procedural loops, one per arena ----
  const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10] };
  const THEMES = [
    { bpm: 100, root: 60, mode: "major", prog: [0, 4, 5, 3], motif: [0, 2, 4, 2, 5, 4, 2, 1] },  // meadow
    { bpm: 92, root: 65, mode: "major", prog: [0, 5, 3, 4], motif: [4, 2, 0, 2, 4, 4, 5, 4] },   // clouds
    { bpm: 86, root: 57, mode: "dorian", prog: [0, 3, 0, 4], motif: [0, 2, 4, 6, 4, 2, 3, 1] },  // caverns
    { bpm: 108, root: 62, mode: "minor", prog: [0, 5, 3, 4], motif: [0, 0, 4, 3, 2, 3, 4, 0] },  // pumpkin
    { bpm: 118, root: 55, mode: "minor", prog: [0, 5, 6, 4], motif: [0, 2, 3, 4, 3, 2, 0, 6] },  // storm
    { bpm: 112, root: 63, mode: "major", prog: [0, 3, 4, 3], motif: [0, 4, 2, 4, 5, 4, 2, 0] },  // bakery
    { bpm: 90, root: 64, mode: "minor", prog: [0, 5, 3, 6], motif: [4, 3, 2, 0, 2, 3, 4, 6] },   // frozen
    { bpm: 122, root: 60, mode: "major", prog: [0, 4, 5, 3], motif: [0, 2, 4, 7, 6, 4, 5, 4] },  // rainbow throne
    { bpm: 96, root: 62, mode: "major", prog: [0, 5, 3, 4], motif: [0, 4, 2, 4, 3, 2, 1, 2] },   // title
    { bpm: 128, root: 57, mode: "minor", prog: [0, 6, 5, 4], motif: [0, 0, 2, 3, 4, 3, 2, 4] },  // boss
  ];
  let mus = null, pendingTheme = null;
  function noteOf(th, degree, octave) {
    const sc = SCALES[th.mode]; const n = sc.length;
    const o = Math.floor(degree / n); const d = ((degree % n) + n) % n;
    return th.root + sc[d] + 12 * (o + octave);
  }
  function schedule() {
    if (!mus || !ctx) return;
    const th = THEMES[mus.theme];
    const stepDur = 60 / th.bpm / 4;
    while (mus.next < ctx.currentTime + 0.2) {
      const s = mus.step, at = mus.next - ctx.currentTime;
      const bar = Math.floor(s / 16) % th.prog.length;
      const deg = th.prog[bar];
      if (s % 16 === 0) {
        [0, 2, 4].forEach((k, i) => tone(mtof(noteOf(th, deg + k, 0)), stepDur * 16, { type: "sine", vol: 0.035, attack: 0.25, at, detune: i * 4 - 4, bus: musBus }));
      }
      if (s % 4 === 0) tone(mtof(noteOf(th, deg, -2)), stepDur * 3.5, { type: "triangle", vol: 0.13, at, bus: musBus, lp: 600 });
      if (s % 2 === 0) {
        const arp = [0, 2, 4, 2, 4, 7, 4, 2][(s / 2) % 8];
        tone(mtof(noteOf(th, deg + arp, 1)), stepDur * 1.6, { type: "triangle", vol: 0.028, at, bus: musBus, lp: 2400 });
      }
      if (s % 4 === 2 && (Math.floor(s / 32) % 2 === 1)) {
        const m = th.motif[(s >> 2) % 8];
        tone(mtof(noteOf(th, m, 1)), stepDur * 3, { type: "sine", vol: 0.05, at, bus: musBus, vib: 5 });
      }
      if (s % 8 === 4) noise(0.05, { freq: 3000, q: 1.5, vol: 0.012, at, bus: musBus });
      mus.step++; mus.next += stepDur;
    }
  }
  let timer = null;
  function startMusic(theme) {
    pendingTheme = theme;
    if (!ctx) return;
    if (mus && mus.theme === theme) return;
    mus = { theme, step: 0, next: ctx.currentTime + 0.1 };
    if (!timer) timer = setInterval(schedule, 60);
  }
  function stopMusic() { mus = null; pendingTheme = null; }
  function setSound(on) { st.sound = on; if (sfxBus) sfxBus.gain.value = on ? 0.9 : 0; }
  function setMusic(on) { st.music = on; if (musBus) musBus.gain.value = on ? 0.3 : 0; }
  return { init, sfx: new Proxy(sfx, { get: (o, k) => (...a) => { try { if (ctx && st.sound && o[k]) o[k](...a); } catch (e) {} } }), startMusic, stopMusic, setSound, setMusic, st };
})();
