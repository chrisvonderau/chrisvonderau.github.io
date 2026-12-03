/* Unicorn Joust 2 - game logic, AI, flow and rendering. */
(() => {
  "use strict";
  const { Audio: AU, Input: IN, Data: D, Art: A } = UJ;
  const cv = document.getElementById("game"), mainCtx = cv.getContext("2d"); let ctx = mainCtx, lowCv = null, lowCtx = null, scanPat = null;
  const fsBtn = document.getElementById("fsBtn");
  const W = 1280, H = 720, FLOOR = 660, TAU = Math.PI * 2, BODY = 29, GRAV = 0.46;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const wrapDX = (a, b) => { let d = b - a; if (d > W / 2) d -= W; if (d < -W / 2) d += W; return d; };
  const wrapX = (x) => ((x % W) + W) % W;

  // ---------- view ----------
  let vw = 1, vh = 1, dpr = 1, sc = 1, ox = 0, oy = 0, bgCanvas = null, bgKey = "";
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth; vh = window.innerHeight;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    sc = Math.min(vw / W, vh / H);
    ox = (vw - W * sc) / 2; oy = (vh - H * sc) * 0.8;
    bgKey = "";
  }
  addEventListener("resize", resize); resize();
  const toWorld = (x, y) => ({ x: (x - ox) / sc, y: (y - oy) / sc });

  // ---------- save / settings ----------
  const KEY = "unicornJoust2";
  let save = { unlocked: 1, best: 0, settings: {} };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  const S = Object.assign({ mode: "quest", humans: 1, partner: "friend", diff: 0, arena: 0, music: true, sound: true, look: "retro" }, save.settings);
  S.arena = clamp(S.arena | 0, 0, 7); if (S.mode === "quest") S.arena = Math.min(S.arena, save.unlocked - 1);
  const qa = /[?&]arena=(\d)/.exec(location.search || ""); if (qa) { save.unlocked = 8; S.arena = clamp(+qa[1] - 1, 0, 7); }
  function persist() { save.settings = S; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  AU.setMusic(S.music); AU.setSound(S.sound);

  // ---------- fullscreen ----------
  const de = document.documentElement;
  const fsSupported = !!(de.requestFullscreen || de.webkitRequestFullscreen);
  const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function toggleFs() {
    try {
      if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else { const r = (de.requestFullscreen || de.webkitRequestFullscreen).call(de, { navigationUI: "hide" }); if (r && r.catch) r.catch(() => {}); }
    } catch (e) {}
  }
  fsBtn.addEventListener("click", (e) => { e.stopPropagation(); AU.init(); toggleFs(); });
  if (!fsSupported) fsBtn.style.display = "none";
  addEventListener("keydown", (e) => { if (e.code === "KeyF") toggleFs(); });
  IN.onUserGesture = () => { AU.init(); AU.startMusic(musicTheme()); };

  // ---------- state ----------
  const G = {
    screen: "title", t: 0, demo: true, paused: false, sel: 0,
    ai: 0, arena: D.arenas[0], plats: [], wave: 0, waves: 3, phase: "play", phaseT: 0,
    players: [], foes: [], boss: null, eggs: [], chicks: [], pus: [], parts: [], pops: [], shards: [], pies: [], bolts: [], gust: null, amb: [],
    shake: 0, flash: 0, flashCol: "#fff", hitstop: 0, banner: null, puT: 400, hazT: 300, duel: [0, 0], continues: 0, overT: 0, lavaT: 0, nameIdx: 0,
  };
  const diff = () => D.diffs[S.diff];
  const isLava = () => G.arena.hazard === "lava";
  function musicTheme() {
    if (G.screen === "title" || G.screen === "menu") return 8;
    if (G.boss && G.boss.state !== "dying") return 9;
    return G.arena.theme > 9 ? 5 : G.arena.theme;
  }

  // ---------- builders ----------
  function buildPlats() {
    const a = G.arena; G.plats = a.platforms.map((p, i) => ({ ...p, type: a.plat, seed: i * 31 + G.ai * 7 }));
    if (a.hazard === "lava" && a.base) G.plats.push({ x: 360, y: FLOOR - 4, w: 560, type: a.plat, seed: 93, ledge: true });
    else if (a.hazard === "lava") { G.plats.push({ x: -20, y: FLOOR, w: 190, type: a.plat, seed: 91, ledge: true }); G.plats.push({ x: 1110, y: FLOOR, w: 190, type: a.plat, seed: 92, ledge: true }); }
    else G.plats.push({ x: -60, y: FLOOR, w: W + 120, type: a.floor, floor: true, seed: 99 });
  }
  function makePlayer(i, control, role) {
    const d = diff();
    return {
      isPlayer: true, idx: i, control, role, pal: i ? D.pal.p2 : D.pal.p1,
      name: control === "ai" ? (role === "rival" ? "CPU RIVAL" : "CPU PAL") : "P" + (i + 1),
      x: i ? W - 260 : 260, y: FLOOR - BODY - 2, prevY: 0, vx: 0, vy: 0, dir: i ? -1 : 1, grounded: false,
      alive: true, respawn: 0, invuln: 120, lives: d.lives, score: 0, horn: 0, wings: 0, shield: false, combo: 0,
      wingAng: 0.3, wingPh: 0, flapHeld: false, flapAnim: 0, seed: Math.random() * 10, stun: 0, splat: 0,
      aiT: 0, aiOut: { x: 0, flap: false }, infinite: control === "ai" && role === "friend",
    };
  }
  function makeFoe(x, y, tier) {
    const d = diff();
    G.nameIdx = (G.nameIdx + 1) % D.knightNames.length;
    return {
      foe: true, tier, pal: D.pal["e" + tier], name: D.knightNames[G.nameIdx], x, y, prevY: y, vx: rand(-1.5, 1.5), vy: 0,
      dir: Math.random() < 0.5 ? 1 : -1, grounded: false, alive: true, speed: [0.22, 0.28, 0.34][tier] * d.speed,
      flapT: rand(10, 60), mind: rand(30, 120), spawning: 60, seed: Math.random() * 10, wingAng: -0.4, wingPh: 0, flapAnim: 0, scale: 1,
    };
  }

  // ---------- particles & popups ----------
  function burst(x, y, n, cols, o = {}) {
    for (let i = 0; i < n && G.parts.length < 700; i++) {
      const a = Math.random() * TAU, s = rand(o.min || 1, o.speed || 5);
      G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o.up || 0), life: rand(25, o.life || 60), max: o.life || 60,
        size: rand(1.5, o.size || 4), col: pick(cols), kind: o.kind || "spark", rot: Math.random() * TAU, vr: rand(-0.2, 0.2), g: o.g == null ? 0.08 : o.g });
    }
  }
  function ring(x, y, col, r = 60) { G.parts.push({ x, y, vx: 0, vy: 0, life: 22, max: 22, size: r, col, kind: "ring", g: 0 }); }
  function pop(x, y, text, col = "#fff", size = 26, o = {}) { for (let k = 0; k < 6 && G.pops.some((q) => q.life > q.max - 40 && Math.abs(q.x - x) < 150 && Math.abs(q.y - y) < size * 1.1); k++) y -= size * 1.15; G.pops.push({ x, y, text, col, size, life: o.life || 70, max: o.life || 70, vy: o.vy == null ? -0.9 : o.vy, bubble: o.bubble }); }
  function banner(title, sub, t = 140, small) { G.banner = { title, sub, t, max: t, small }; }
  function rumbleP(p, s, w, ms) { if (p && p.control === "human" && p.padSlot != null) IN.rumble(p.padSlot, s, w, ms); }
  function rumbleAll(s, w, ms) { G.players.forEach((p) => rumbleP(p, s, w, ms)); }

  // ---------- game flow ----------
  function humans() { return G.players.filter((p) => p.control === "human"); }
  function setupPlayers(demo) {
    G.players = [];
    if (demo) { G.players.push(makePlayer(0, "ai", "rival"), makePlayer(1, "ai", "rival")); return; }
    G.players.push(makePlayer(0, "human"));
    if (S.humans === 2) G.players.push(makePlayer(1, "human"));
    else if (S.mode === "duel") G.players.push(makePlayer(1, "ai", "rival"));
    else if (S.partner === "friend") G.players.push(makePlayer(1, "ai", "friend"));
    const n = IN.padCount();
    G.players.forEach((p) => { if (p.control === "human") p.padSlot = S.humans === 1 ? 0 : (p.idx < n ? p.idx : null); });
  }
  function clearWorld() { G.foes = []; G.boss = null; G.eggs = []; G.chicks = []; G.pus = []; G.shards = []; G.pies = []; G.bolts = []; G.gust = null; G.parts = []; G.pops = []; G.amb = []; G.hand = null; G.handT = 300; G.players && G.players.forEach((p) => (p.grabbed = false)); }
  function placePlayer(p) {
    const plat = p.idx === 0 ? G.plats[0] : G.plats[1] || G.plats[0];
    p.x = plat.x + plat.w / 2 + (p.idx ? 30 : -30); p.y = plat.y - BODY - 40; p.prevY = p.y; p.vx = 0; p.vy = -2; p.dir = p.idx ? -1 : 1;
    p.alive = true; p.invuln = diff().invuln; p.stun = 0; p.splat = 0; p.grounded = false;
  }
  function startArena(i) {
    G.ai = i; G.arena = D.arenas[i]; buildPlats(); clearWorld();
    G.wave = 0; G.waves = 3; G.phase = "intro"; G.phaseT = G.demo ? 0 : 190;
    G.puT = rand(500, 800); G.hazT = rand(240, 360);
    G.players.forEach(placePlayer);
    if (!G.demo) { banner(`Arena ${i + 1}`, "", 190); AU.sfx.arena(); }
    AU.startMusic(musicTheme());
  }
  function startGame() {
    G.demo = false; G.paused = false; G.sel = 0;
    setupPlayers(false);
    G.continues = diff().continues; G.duel = [0, 0];
    G.screen = "play";
    if (S.mode === "duel") { G.ai = S.arena; G.arena = D.arenas[S.arena]; buildPlats(); clearWorld(); G.players.forEach(placePlayer); G.phase = "duel"; G.puT = 200; G.hazT = 300; banner("Duel!", `${D.arenas[S.arena].name}. First to 5 bonks wins.`, 170); AU.sfx.arena(); AU.startMusic(G.arena.theme); }
    else startArena(S.arena);
    persist();
  }
  function startDemo() {
    G.demo = true; setupPlayers(true); G.ai = 0; G.arena = D.arenas[0]; buildPlats(); clearWorld(); G.players.forEach(placePlayer);
    G.phase = "duel"; G.players.forEach((p) => (p.infinite = true));
  }
  function spawnPoints() { return [{ x: 140, y: 150 }, { x: W - 140, y: 150 }, { x: 330, y: 260 }, { x: W - 330, y: 260 }, { x: W / 2, y: 120 }]; }
  function startWave() {
    G.wave++; G.phase = "play";
    const d = diff(), a = G.arena;
    if (a.boss && G.wave === G.waves) { spawnBoss(a.boss); return; }
    const helpers = G.players.length;
    const n = clamp(2 + Math.floor(G.ai * 0.7) + (G.wave - 1) + d.countAdj + (helpers > 1 ? 1 : 0), 2, 9);
    const sp = spawnPoints();
    for (let i = 0; i < n; i++) {
      let tier = 0;
      if (G.ai >= 4 && i % 4 === 3) tier = 2; else if (G.ai >= 1 && i % 3 === 2) tier = 1;
      if (G.ai >= 6 && i % 2 === 1) tier = Math.max(tier, 1);
      const p = sp[i % sp.length];
      const f = makeFoe(p.x + rand(-40, 40), p.y + rand(-20, 20), tier); f.spawning = 50 + i * 14; G.foes.push(f);
    }
    if (G.wave > 1) banner(`Wave ${G.wave}`, "", 90, true);
    AU.sfx.spawn();
  }
  function spawnBoss(kind) {
    const B = D.bosses[kind], d = diff();
    const hp = d.bossHp[kind === "baron" ? 0 : 1];
    G.boss = { isBoss: true, foe: true, kind, B, pal: D.pal[B.pal], scale: B.scale, hp, maxHp: hp, x: W / 2, y: -160, homeY: 250, vx: 0, vy: 0, dir: -1,
      state: "enter", st: 150, inv: 0, t: 0, pieT: 200, minionT: 420, seed: 3, wingAng: -0.4, wingPh: 0, flapAnim: 0, grounded: false, alive: true, tilt: 0 };
    banner(B.name, B.intro, 190); AU.sfx.laugh(); AU.startMusic(9);
  }
  function waveCleared() {
    G.phase = "clear"; G.phaseT = 140;
    const d = diff();
    G.players.forEach((p) => { if (p.alive || p.lives > 0) { p.score += 300; if (d.waveLife && p.control === "human" && p.lives < d.maxLives) { p.lives++; pop(p.x, p.y - 70, "+1 Life", "#ff8fab", 24); } } });
    if (G.wave >= G.waves) banner("Arena Clear!", D.arenaQuips[G.ai], 150); else banner("Wave Clear!", pick(D.waveQuips), 120, true);
    AU.sfx.wave(); rumbleAll(0.2, 0.3, 120);
  }
  function arenaCleared() {
    save.unlocked = Math.max(save.unlocked, Math.min(8, G.ai + 2));
    const total = G.players.reduce((s, p) => s + p.score, 0); save.best = Math.max(save.best, total); persist();
    G.screen = G.ai >= 7 ? "victory" : "arenaClear"; G.sel = 0;
    if (G.screen === "victory") { AU.sfx.victory(); }
    G.players.forEach((p) => { if (p.control === "human") p.lives = Math.min(diff().maxLives, Math.max(p.lives, 0) + (S.diff === 0 ? 2 : 1)); });
  }
  function gameOver() {
    G.screen = "gameover"; G.sel = 0; AU.sfx.gameOver(); G.overLine = pick(D.gameOverLines);
    const total = G.players.reduce((s, p) => s + p.score, 0); save.best = Math.max(save.best, total); persist();
  }
  function continueGame() {
    if (G.continues !== Infinity) G.continues--;
    G.players.forEach((p) => { p.lives = diff().lives; p.score = Math.floor(p.score / 2); });
    G.screen = "play"; startArena(G.ai);
  }

  // ---------- input to riders ----------
  function humanInput(p) {
    let x = 0, flap = false;
    const one = S.humans === 1;
    const L = p.idx === 0 ? ["KeyA"].concat(one ? ["ArrowLeft"] : []) : ["ArrowLeft"];
    const R = p.idx === 0 ? ["KeyD"].concat(one ? ["ArrowRight"] : []) : ["ArrowRight"];
    const F = p.idx === 0 ? ["KeyW", "Space"].concat(one ? ["ArrowUp"] : []) : ["ArrowUp", "Enter", "Numpad0", "ShiftRight"];
    if (L.some(IN.key)) x -= 1; if (R.some(IN.key)) x += 1; if (F.some(IN.key)) flap = true;
    const pads = one ? [0, 1, 2, 3] : [p.padSlot];
    for (const s of pads) { const pd = s == null ? null : IN.pad(s); if (pd) { if (Math.abs(pd.x) > Math.abs(x)) x = pd.x; if (pd.flap) flap = true; if (one && (pd.x || pd.flap)) p.padSlot = s; } }
    const z = "p" + p.idx;
    if (IN.zoneDown(z + "l")) x = -1; if (IN.zoneDown(z + "r")) x = 1; if (IN.zoneDown(z + "f")) flap = true;
    return { x: clamp(x, -1, 1), flap };
  }
  function aiInput(p, dt) {
    p.aiT -= dt;
    if (p.aiT <= 0) { p.aiT = p.role === "friend" ? 9 : [16, 10, 6][S.diff] * (G.demo ? 0.8 : 1); decide(p); }
    return p.aiOut;
  }
  function decide(p) {
    let tgt = null, best = 1e9, kind = "";
    const consider = (o, k, w) => { const d = Math.hypot(wrapDX(p.x, o.x), o.y - p.y) * w; if (d < best) { best = d; tgt = o; kind = k; } };
    if (p.role === "rival") G.players.forEach((q) => { if (q !== p && q.alive) consider(q, "rider", 1); });
    else { G.foes.forEach((e) => { if (e.spawning <= 0) consider(e, "rider", 1); }); if (G.boss && G.boss.state !== "dying" && G.boss.state !== "enter") consider(G.boss, "boss", p.role === "friend" && humans().some((h) => h.alive) ? 1.8 : 0.9); }
    G.chicks.forEach((c) => consider(c, "item", 0.6)); G.eggs.forEach((e) => consider(e, "item", 0.7)); G.pus.forEach((u) => consider(u, "item", 0.75));
    let mx = 0, wantY = 380;
    if (tgt) {
      const dx = wrapDX(p.x, tgt.x);
      if (kind === "item") { wantY = tgt.y - 5; mx = Math.sign(dx); }
      else {
        const above = kind === "boss" ? 95 * G.boss.scale : 46;
        const close = Math.abs(dx) < (kind === "boss" ? 280 : 210);
        wantY = tgt.y - above;
        if (p.y > tgt.y - (kind === "boss" ? 70 : 16) && close) { mx = -Math.sign(dx) || 1; wantY = tgt.y - above - 70; }
        else { mx = Math.sign(dx); if (p.y < tgt.y - above + 12 && close) wantY = tgt.y - 24; }
      }
      if (Math.abs(dx) < 10) mx = 0;
    }
    if (isLava()) wantY = Math.min(wantY, FLOOR - 110);
    G.bolts.forEach((b) => { const d = wrapDX(b.x, p.x); if (Math.abs(d) < 90) mx = d >= 0 ? 1 : -1; });
    G.pies.forEach((pi) => { const d = wrapDX(pi.x, p.x); if (Math.abs(d) < 90 && pi.y < p.y && p.y - pi.y < 220) mx = d >= 0 ? 1 : -1; });
    const skill = p.role === "friend" ? 0.85 : G.demo ? 0.8 : diff().ai;
    if (Math.random() > skill) mx = pick([-1, 0, 1]);
    wantY = clamp(wantY, 70, FLOOR - 40);
    let flap = p.y > wantY + 6 || (p.vy > 5 && p.y > wantY - 30);
    if (flap && p.flapHeld && Math.random() < 0.35) flap = false;
    p.aiOut = { x: mx, flap };
  }

  // ---------- physics ----------
  function ceiling() { return G.arena.hazard === "stalactite" ? 100 : 56; }
  function physics(e, dt) {
    e.prevY = e.y;
    const was = e.grounded; e.grounded = false;
    e.vy = clamp(e.vy + GRAV * dt, -12, 11);
    const icy = G.arena.plat === "ice";
    if (was) e.vx *= icy ? 0.985 : 0.86; else e.vx *= 0.992;
    if (G.gust && G.gust.state === "on") e.vx += G.gust.dir * (was ? 0.04 : 0.13) * dt;
    e.x += e.vx * dt; e.y += e.vy * dt;
    const top = ceiling();
    if (e.y < top) { e.y = top; e.vy = Math.abs(e.vy) * 0.3; }
    e.x = wrapX(e.x);
    const bouncy = G.arena.hazard === "bouncy";
    for (const p of G.plats) {
      const inX = (p.floor) || (e.x > p.x - 22 && e.x < p.x + p.w + 22);
      const oB = e.prevY + BODY, nB = e.y + BODY;
      if (e.vy >= 0 && inX && oB <= p.y + 6 && nB >= p.y) {
        e.y = p.y - BODY;
        if (bouncy && e.vy > 3) { e.vy = -e.vy * 0.62; AU.sfx.bounce(); burst(e.x, p.y, 6, ["#fff", "#ffc9de"], { speed: 2, g: 0.02, life: 30 }); if (e.isPlayer) rumbleP(e, 0.1, 0.2, 60); }
        else { e.vy = 0; e.grounded = true; }
        if (e.isPlayer) e.combo = 0;
        break;
      }
    }
    if (isLava() && e.y + BODY > FLOOR + 10) lavaTouch(e);
  }
  function lavaTouch(e) {
    e.y = FLOOR + 10 - BODY; e.vy = -12.5; e.vx *= 0.6;
    burst(e.x, FLOOR + 14, 18, ["#ffd43b", "#ff922b", "#f03e3e"], { speed: 5, up: 3, life: 40 }); AU.sfx.lava();
    if (e.isPlayer) {
      if (e.invuln > 0) return;
      if (e.shield) { popShield(e); return; }
      if (diff().hurts) hurtPlayer(e, null, "Too hot!");
      else { pop(e.x, e.y - 60, "HOT HOT HOT!", "#ffa94d", 28); AU.sfx.hot(); e.stun = 25; e.invuln = 60; rumbleP(e, 0.5, 0.5, 160); }
    }
  }
  function animWings(e, dt, flapping) {
    if (flapping) { e.wingPh += 0.55 * dt; e.wingAng = -0.25 + Math.sin(e.wingPh) * 0.95; }
    else if (!e.grounded) { e.wingPh += 0.08 * dt; e.wingAng += (-0.95 + Math.sin(e.wingPh) * 0.15 - e.wingAng) * 0.15; }
    else e.wingAng += (0.45 - e.wingAng) * 0.2;
  }

  // ---------- updates ----------
  function updatePlayers(dt) {
    for (const p of G.players) {
      if (!p.alive) {
        p.respawn -= dt;
        if (p.respawn <= 0 && (p.lives > 0 || p.infinite || S.mode === "duel")) { placePlayer(p); burst(p.x, p.y, 26, [p.pal.mane[0], p.pal.mane[2], "#fff"], { speed: 4, kind: "star" }); ring(p.x, p.y, "#fff", 70); }
        continue;
      }
      const inp = p.control === "human" ? humanInput(p) : aiInput(p, dt);
      let ix = inp.x, fl = inp.flap;
      if (p.stun > 0) { p.stun -= dt; ix *= 0.3; fl = false; }
      const acc = (p.wings > 0 ? 0.5 : 0.38) * (p.grounded ? 1.15 : 1);
      if (ix) { p.vx += ix * acc * dt; p.dir = ix > 0 ? 1 : -1; }
      if (fl) {
        if (!p.flapHeld) { p.vy -= p.grounded ? 8.6 : 3.4; AU.sfx.flap(p.idx); p.flapAnim = 14; if (!p.grounded) burst(p.x - p.dir * 10, p.y + 10, 3, ["rgba(255,255,255,.8)", p.pal.wing[1]], { speed: 1.5, g: 0.02, life: 26, kind: "puff", size: 6 }); }
        else p.vy -= (p.wings > 0 ? 0.8 : 0.7) * dt;
      }
      p.flapHeld = fl;
      const mv = p.wings > 0 ? 7.6 : 6.2;
      p.vx = clamp(p.vx, -mv, mv); p.vy = clamp(p.vy, -11, 11);
      p.flapAnim = Math.max(0, p.flapAnim - dt);
      p.invuln = Math.max(0, p.invuln - dt); p.horn = Math.max(0, p.horn - dt); p.wings = Math.max(0, p.wings - dt); p.splat = Math.max(0, p.splat - dt);
      animWings(p, dt, fl || p.flapAnim > 0);
      physics(p, dt);
      if (p.horn > 0 && G.t % 3 === 0) burst(p.x + p.dir * 60, p.y - 50, 1, ["#ffd43b", "#fff"], { speed: 0.6, g: -0.01, life: 30, kind: "star", size: 3 });
      if (p.wings > 0 && G.t % 2 === 0 && !p.grounded) burst(p.x - p.dir * 40, p.y, 1, p.pal.mane, { speed: 0.5, g: 0, life: 30, size: 3 });
    }
  }
  function nearestHero(e) {
    let best = null, bd = 1e9;
    for (const p of G.players) { if (!p.alive) continue; const d = Math.hypot(wrapDX(e.x, p.x), e.y - p.y); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  function updateFoes(dt) {
    const d = diff();
    for (const e of G.foes) {
      if (e.spawning > 0) { e.spawning -= dt; e.y += Math.sin(G.t * 0.1 + e.seed) * 0.3; animWings(e, dt, true); if (e.spawning <= 0) { burst(e.x, e.y, 16, ["#fff", e.pal.mane[0]], { speed: 3, kind: "star" }); } continue; }
      const tgt = nearestHero(e);
      e.mind -= dt; e.flapT -= dt;
      let flapped = false;
      if (tgt) {
        const dx = wrapDX(e.x, tgt.x);
        e.vx += (dx >= 0 ? 1 : -1) * e.speed * dt;
        const wantsH = e.y > tgt.y - 20 || e.y > FLOOR - 90;
        const nearEdge = e.grounded && Math.abs(dx) < 150;
        if ((wantsH || nearEdge) && e.flapT <= 0) { e.vy -= rand(6, 8.4) * (0.85 + 0.15 * d.speed); e.flapT = (rand(30, 80) - Math.min(G.ai * 2, 14)) * d.flap; flapped = true; }
      } else if (e.flapT <= 0) { e.vy -= rand(5, 7); e.flapT = rand(45, 90); flapped = true; }
      if (isLava() && e.y > FLOOR - 120 && e.vy > 0 && e.flapT < 12) { e.vy -= 6.5; e.flapT = 22; flapped = true; }
      if (e.mind <= 0) { e.vx += rand(-1.6, 1.6); e.mind = rand(45, 140); }
      const mx = (4 + e.tier * 0.45) * (0.7 + 0.3 * d.speed);
      e.vx = clamp(e.vx, -mx, mx);
      if (Math.abs(e.vx) > 0.3) e.dir = e.vx > 0 ? 1 : -1;
      if (flapped) e.flapAnim = 12; e.flapAnim = Math.max(0, e.flapAnim - dt);
      animWings(e, dt, e.flapAnim > 0);
      physics(e, dt);
    }
  }
  function overlap(a, b, r) { const dx = wrapDX(a.x, b.x), dy = a.y - b.y; return dx * dx + dy * dy < r * r; }
  function bounceApart(a, b, f = 2.6) {
    const push = wrapDX(b.x, a.x) >= 0 ? 1 : -1;
    a.vx += push * f; b.vx -= push * f; a.vy -= 2.6; b.vy -= 2.2;
    burst((a.x + b.x) / 2, (a.y + b.y) / 2 - 20, 10, ["#fff", "#fff3bf"], { speed: 3.5, life: 26, size: 3 });
    AU.sfx.clang(); if (a.isPlayer) rumbleP(a, 0.25, 0.4, 80);
  }
  function lanceEdge(p, e) {
    const T = diff().tie; let d = e.y - p.y; // + means p higher
    if (p.horn > 0) d += 16;
    if (e.isPlayer && e.horn > 0) d -= 16;
    if (diff().tieWin && !e.isPlayer) return d > -T ? 1 : -1;
    return d > T ? 1 : d < -T ? -1 : 0;
  }
  function jousts() {
    for (const p of G.players) {
      if (!p.alive) continue;
      for (let i = G.foes.length - 1; i >= 0; i--) {
        const e = G.foes[i]; if (e.spawning > 0 || !overlap(p, e, 64)) continue;
        const r = lanceEdge(p, e);
        if (r > 0) defeatFoe(p, e, i);
        else if (p.invuln > 0) continue;
        else if (r < 0) hurtPlayer(p, e);
        else bounceApart(p, e);
        if (!p.alive) break;
      }
      if (G.boss && p.alive) bossContact(p, G.boss);
    }
    const [a, b] = G.players;
    if (a && b && a.alive && b.alive && overlap(a, b, 60)) {
      if (S.mode === "duel" || G.demo) {
        if (a.invuln > 0 || b.invuln > 0) { if (a.invuln <= 0 || b.invuln <= 0) bounceApart(a, b, 1.6); return; }
        const r = lanceEdge(a, b);
        if (r > 0) duelPoint(a, b); else if (r < 0) duelPoint(b, a); else bounceApart(a, b);
      } else { const push = wrapDX(b.x, a.x) >= 0 ? 1 : -1; a.vx += push * 0.6; b.vx -= push * 0.6; }
    }
  }
  function scoreFx(p, pts, x, y, word) {
    p.combo++;
    const mult = Math.max(1, p.combo);
    const total = pts * mult; p.score += total;
    pop(x, y - 40, `+${total}`, "#fff3bf", 24);
    const cw = D.comboWords[Math.min(p.combo, D.comboWords.length - 1)];
    pop(x, y - 72, cw || word, cw ? "#ffd43b" : "#ffffff", cw ? 32 : 26, { life: 80 });
  }
  function defeatFoe(p, e, i) {
    G.foes.splice(i, 1);
    if (p) { scoreFx(p, [150, 250, 400][e.tier], e.x, e.y, pick(D.bonkWords)); pop(e.x, e.y - 100, e.name, "#ffd8e6", 16, { life: 70 }); p.vy = Math.min(p.vy, -3.5); rumbleP(p, 0.35, 0.55, 110); }
    G.eggs.push({ x: e.x, y: e.y - 10, prevY: e.y, vx: e.vx * 0.3, vy: -5, hatch: 480 * diff().hatch, max: 480 * diff().hatch, tier: e.tier, seed: Math.random() * 9, landed: false });
    G.shake = Math.max(G.shake, 7); G.hitstop = 4;
    burst(e.x, e.y, 26, [e.pal.mane[0], e.pal.mane[1], "#fff", "#ffd43b"], { speed: 6, kind: "star", size: 5 });
    burst(e.x, e.y, 10, [e.pal.wing[0], "#fff"], { speed: 3, kind: "feather", size: 7, life: 90, g: 0.03 });
    ring(e.x, e.y, "#fff", 80);
    AU.sfx.bonk();
  }
  function popShield(p) { p.shield = false; p.invuln = 70; AU.sfx.shieldPop(); ring(p.x, p.y, "#74c0fc", 90); burst(p.x, p.y, 20, ["#a5d8ff", "#fff"], { speed: 5 }); pop(p.x, p.y - 70, "Shield saved you!", "#a5d8ff", 22); rumbleP(p, 0.4, 0.4, 120); p.vy = -6; }
  function hurtPlayer(p, by, msg) {
    if (!p.alive || p.invuln > 0) return;
    if (p.shield) { popShield(p); if (by) bounceApart(p, by, 3); return; }
    p.alive = false; p.combo = 0; p.horn = 0; p.wings = 0;
    if (!p.infinite && S.mode !== "duel" && !G.demo) p.lives--;
    p.respawn = p.infinite ? 150 : 110;
    G.shake = Math.max(G.shake, 14); G.hitstop = 6; G.flash = 6; G.flashCol = "#ff8787";
    burst(p.x, p.y, 34, [p.pal.mane[0], p.pal.mane[2], p.pal.body, "#fff"], { speed: 6.5, kind: "star", size: 5 });
    burst(p.x, p.y, 14, [p.pal.wing[0], p.pal.wing[1]], { speed: 3.5, kind: "feather", size: 8, life: 110, g: 0.03 });
    pop(p.x, p.y - 60, msg || (by && by.foe ? pick(D.taunts) : "Oof!"), "#ffc9c9", 24, { life: 90 });
    if (by && by.foe) by.vy -= 4;
    AU.sfx.ouch(); rumbleP(p, 1, 1, 380);
  }
  function duelPoint(w, l) {
    if (G.demo) { l.alive = false; l.respawn = 80; burst(l.x, l.y, 30, l.pal.mane.concat(["#fff"]), { speed: 6, kind: "star", size: 5 }); AU.sfx.bonk(); w.vy = -4; return; }
    G.duel[w.idx]++;
    pop(w.x, w.y - 70, `${w.name} scores!`, w.pal.tag, 28);
    hurtPlayer(l, w, pick(["Bonk!", "Ouch!", "Not fair!", "Rematch!"]));
    rumbleP(w, 0.5, 0.5, 150); w.vy = -4; AU.sfx.bonk();
    if (G.duel[w.idx] >= 5) { G.screen = "duelEnd"; G.sel = 0; G.winner = w; AU.sfx.victory(); for (let i = 0; i < 6; i++) setTimeout(() => confetti(rand(200, 1080), rand(150, 400)), i * 200); }
  }
  function confetti(x, y) { burst(x, y, 40, ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc", "#fff"], { speed: 8, kind: "confetti", size: 6, life: 120, g: 0.12 }); AU.sfx.pop(); }

  // ---------- boss ----------
  function bossContact(p, b) {
    if (b.state === "enter" || b.state === "dying") return;
    if (!overlap(p, b, 72 * b.scale)) return;
    const need = S.diff === 0 ? 10 : 28;
    if (b.inv > 0) { const push = wrapDX(b.x, p.x) >= 0 ? 1 : -1; p.vx = push * 6; p.vy = -5; return; }
    if (p.y < b.y - need * b.scale || (p.horn > 0 && p.y < b.y)) bossHit(p, b);
    else if (p.invuln <= 0) hurtPlayer(p, b, pick(["The boss bonked you!", "Ouch, big lance!", "From ABOVE!"]));
    else { const push = wrapDX(b.x, p.x) >= 0 ? 1 : -1; p.vx = push * 6; p.vy = -5; }
  }
  function bossHit(p, b) {
    b.hp--; b.inv = 80; b.state = "float"; b.st = rand(80, 140); b.vy = 4;
    p.vy = -9.5; p.vx = (wrapDX(b.x, p.x) >= 0 ? 1 : -1) * 5;
    p.score += 500; pop(p.x, p.y - 50, "+500", "#fff3bf", 24);
    G.shake = 12; G.hitstop = 7; G.flash = 5; G.flashCol = "#fff";
    burst(b.x, b.y - 60, 30, ["#ffd43b", "#fff", b.pal.mane[0]], { speed: 7, kind: "star", size: 6 }); ring(b.x, b.y - 40, "#ffd43b", 140);
    AU.sfx.bossHit(); rumbleP(p, 0.8, 0.6, 220);
    if (b.hp <= 0) {
      b.state = "dying"; b.vy = -8; b.inv = 999;
      pop(b.x, b.y - 150, b.B.defeat, "#fff", 26, { life: 160, bubble: true, vy: -0.2 });
      p.score += 3000; pop(p.x, p.y - 90, "+3000 BOSS BONKED!", "#ffd43b", 32, { life: 120 });
      for (let i = 0; i < 8; i++) setTimeout(() => confetti(rand(200, 1080), rand(120, 420)), i * 160);
      G.foes.forEach((f) => { burst(f.x, f.y, 14, ["#fff", f.pal.mane[0]], { speed: 4, kind: "star" }); p.score += 100; });
      G.foes = []; G.pies = [];
      AU.sfx.victory(); rumbleAll(1, 1, 500);
    } else pop(b.x, b.y - 150, pick(b.B.hurt), "#fff", 24, { life: 110, bubble: true, vy: -0.2 });
  }
  function updateBoss(b, dt) {
    const d = diff(); b.t += dt; b.st -= dt; b.inv = Math.max(0, b.inv - dt);
    const spd = (b.kind === "duchess" ? 2.1 : 1.6) * (0.75 + 0.25 * d.speed);
    const tgt = nearestHero(b) || { x: W / 2, y: 300 };
    const dx = wrapDX(b.x, tgt.x);
    b.wingPh += (b.state === "charge" ? 0.5 : 0.25) * dt; b.wingAng = -0.3 + Math.sin(b.wingPh) * 0.8;
    switch (b.state) {
      case "enter": b.y += (b.homeY - b.y) * 0.03 * dt; if (b.st <= 0) { b.state = "float"; b.st = 120; } break;
      case "float": {
        const ty = 230 + Math.sin(b.t * 0.013) * 110;
        b.vy += ((ty - b.y) * 0.004 - b.vy * 0.04) * dt; b.vx += (Math.sign(dx) * spd - b.vx) * 0.04 * dt;
        if (Math.abs(dx) > 40) b.dir = Math.sign(b.vx) || b.dir;
        if (b.kind === "duchess") { b.pieT -= dt; if (b.pieT <= 0) { throwPie(b, tgt); b.pieT = rand(140, 220) / (0.6 + 0.4 * d.speed); } }
        b.minionT -= dt;
        const cap = [2, 3, 4][S.diff];
        if (b.minionT <= 0) { b.minionT = rand(420, 600); if (G.foes.length < cap) { const n = Math.min(cap - G.foes.length, S.diff === 0 ? 1 : 2); for (let i = 0; i < n; i++) { const f = makeFoe(wrapX(b.x + (i ? 90 : -90)), b.y - 40, Math.min(G.ai >= 7 ? 1 : 0, 2)); f.spawning = 40; G.foes.push(f); } pop(b.x, b.y - 150, b.B.minion, "#fff", 22, { life: 100, bubble: true, vy: -0.2 }); AU.sfx.laugh(); } }
        if (b.st <= 0) { b.state = "warn"; b.st = S.diff === 0 ? 75 : 55; b.chargeY = clamp(tgt.y, 150, FLOOR - 80); b.dir = Math.sign(dx) || 1; }
        break;
      }
      case "warn": b.vx *= 0.9; b.vy *= 0.9; if (b.st <= 0) { b.state = "charge"; b.st = 110; b.vx = b.dir * (S.diff === 0 ? 7 : 9.5) * (0.8 + 0.2 * d.speed); AU.sfx.whoosh(); } break;
      case "charge": b.vy += ((b.chargeY - b.y) * 0.02 - b.vy * 0.1) * dt; if (G.t % 2 === 0) burst(b.x - b.dir * 80, b.y, 2, [b.pal.mane[0], "#fff"], { speed: 1, g: 0, life: 24 }); if (b.st <= 0) { b.state = "float"; b.st = rand(200, 320) * (S.diff === 0 ? 1.3 : 1); } break;
      case "dying": b.vy += 0.35 * dt; b.tilt += 0.08 * dt; b.vx *= 0.98; if (G.t % 4 === 0) burst(b.x, b.y, 4, ["#ffd43b", "#fff", "#ff8787"], { speed: 3, kind: "star" }); if (b.y > H + 300) G.boss = null; break;
    }
    b.x = wrapX(b.x + b.vx * dt); b.y += b.vy * dt;
    if (b.state !== "dying") b.y = clamp(b.y, 120, FLOOR - 60);
  }
  function throwPie(b, tgt) {
    const dx = wrapDX(b.x, tgt.x), T = 60;
    G.pies.push({ x: b.x + b.dir * 60, y: b.y - 80, vx: dx / T, vy: -6, rot: 0 });
    if (Math.random() < 0.4) pop(b.x, b.y - 160, "Have a pie in the eye!", "#fff", 20, { life: 80, bubble: true, vy: -0.2 });
    AU.sfx.pie();
  }

  // ---------- eggs, chicks, power-ups ----------
  function updateEggs(dt) {
    for (let i = G.eggs.length - 1; i >= 0; i--) {
      const e = G.eggs[i];
      e.prevY = e.y; e.vy = Math.min(e.vy + 0.3 * dt, 7); e.x = wrapX(e.x + e.vx * dt); e.y += e.vy * dt; e.vx *= 0.985; e.landed = false;
      for (const p of G.plats) { const inX = p.floor || (e.x > p.x + 2 && e.x < p.x + p.w - 2); if (e.vy >= 0 && inX && e.prevY + 16 <= p.y + 4 && e.y + 16 >= p.y) { e.y = p.y - 16; e.vy = e.vy > 2 ? -e.vy * 0.35 : 0; e.vx *= 0.85; e.landed = true; break; } }
      if (isLava() && e.y > FLOOR + 6) { G.eggs.splice(i, 1); burst(e.x, FLOOR + 10, 14, ["#fff", "#ffd43b"], { speed: 4, up: 2 }); pop(e.x, FLOOR - 40, "Poached!", "#fff3bf", 24); AU.sfx.lava(); continue; }
      if (e.landed || e.vy === 0) e.hatch -= dt;
      e.crack = 1 - e.hatch / e.max;
      let got = false;
      for (const p of G.players) {
        if (!p.alive || !overlap(p, e, 44)) continue;
        const mid = !e.landed && e.vy !== 0;
        const pts = mid ? 500 : 250; p.score += pts;
        pop(e.x, e.y - 30, mid ? `Midair catch! +${pts}` : `+${pts}`, mid ? "#63e6be" : "#fff3bf", mid ? 26 : 22);
        burst(e.x, e.y, 16, ["#fff3bf", "#63e6be", "#fff"], { speed: 4, kind: "star", size: 4 }); AU.sfx.egg(); rumbleP(p, 0.15, 0.25, 60);
        got = true; break;
      }
      if (got) { G.eggs.splice(i, 1); continue; }
      if (e.hatch <= 0) {
        G.eggs.splice(i, 1);
        G.chicks.push({ x: e.x, y: e.y - 2, dir: Math.random() < 0.5 ? -1 : 1, t: 260 * diff().hatch, tier: e.tier, seed: Math.random() * 9, line: pick(D.chickLines) });
        burst(e.x, e.y, 12, ["#fff", "#e7dcf8"], { speed: 3, size: 4 }); AU.sfx.hatch(); AU.sfx.peep();
      }
    }
    for (let i = G.chicks.length - 1; i >= 0; i--) {
      const c = G.chicks[i]; c.t -= dt;
      const plat = G.plats.find((p) => Math.abs(p.y - (c.y + 16)) < 4 && (p.floor || (c.x > p.x && c.x < p.x + p.w)));
      c.x = wrapX(c.x + c.dir * 0.7 * dt);
      if (plat && !plat.floor && (c.x < plat.x + 10 || c.x > plat.x + plat.w - 10)) c.dir *= -1;
      if (Math.random() < 0.004) AU.sfx.peep();
      let got = false;
      for (const p of G.players) { if (p.alive && overlap(p, c, 46)) { p.score += 500; pop(c.x, c.y - 40, "Chick wrangled! +500", "#ffe066", 24); burst(c.x, c.y, 18, ["#ffe066", "#fff"], { speed: 4, kind: "star" }); AU.sfx.egg(); got = true; break; } }
      if (got) { G.chicks.splice(i, 1); continue; }
      if (c.t <= 0) {
        G.chicks.splice(i, 1);
        const f = makeFoe(c.x, c.y - 40, Math.min(2, c.tier + 1)); f.spawning = 30; G.foes.push(f);
        pop(c.x, c.y - 60, "Remounted!", "#ffa8a8", 24); AU.sfx.remount(); burst(c.x, c.y, 16, ["#868e96", "#fff"], { speed: 3, kind: "puff", size: 8 });
      }
    }
  }
  function updatePowerups(dt) {
    G.puT -= dt;
    if (G.puT <= 0) {
      G.puT = S.mode === "duel" ? rand(360, 560) : rand(600, 900);
      if (G.pus.length < 2) {
        const bag = ["horn", "horn", "shield", "shield", "wings", "wings"];
        if (S.mode !== "duel" && !G.demo && G.players.some((p) => p.control === "human" && p.lives < diff().maxLives)) bag.push("heart");
        G.pus.push({ type: pick(bag), x: rand(120, W - 120), y: rand(150, 430), vx: rand(-0.6, 0.6), life: 720, seed: Math.random() * 9 });
      }
    }
    for (let i = G.pus.length - 1; i >= 0; i--) {
      const u = G.pus[i]; u.life -= dt; u.x = wrapX(u.x + u.vx * dt);
      if (u.life <= 0) { G.pus.splice(i, 1); continue; }
      for (const p of G.players) {
        if (!p.alive || !overlap(p, u, 50)) continue;
        const names = { horn: "Golden Horn!", shield: "Bubble Shield!", wings: "Turbo Wings!", heart: "Extra Life!" };
        if (u.type === "horn") p.horn = 560; else if (u.type === "wings") p.wings = 560; else if (u.type === "shield") p.shield = true;
        else { if (p.control === "human") p.lives = Math.min(diff().maxLives, p.lives + 1); else { const h = humans().sort((a, b) => a.lives - b.lives)[0]; if (h) h.lives = Math.min(diff().maxLives, h.lives + 1); } }
        pop(u.x, u.y - 30, names[u.type], A.PU_COL[u.type], 28, { life: 90 }); ring(u.x, u.y, A.PU_COL[u.type], 70);
        burst(u.x, u.y, 22, [A.PU_COL[u.type], "#fff"], { speed: 5, kind: "star" });
        if (u.type === "heart") AU.sfx.life(); else AU.sfx.power();
        rumbleP(p, 0.2, 0.3, 90); G.pus.splice(i, 1); break;
      }
    }
  }
  function updatePies(dt) {
    for (let i = G.pies.length - 1; i >= 0; i--) {
      const q = G.pies[i]; q.vy += 0.22 * dt; q.x = wrapX(q.x + q.vx * dt); q.y += q.vy * dt; q.rot += 0.15 * dt;
      let gone = q.y > FLOOR + 10;
      for (const p of G.plats) if (!p.floor && q.vy > 0 && q.x > p.x && q.x < p.x + p.w && Math.abs(q.y - p.y) < 8) gone = true;
      for (const p of G.players) {
        if (!p.alive || !overlap(p, q, 38)) continue;
        gone = true;
        if (p.shield) popShield(p);
        else if (p.invuln > 0) {}
        else if (diff().hurts) hurtPlayer(p, null, "SPLAT! Pie in the eye!");
        else { p.splat = 160; p.stun = 30; p.vy = 2; pop(p.x, p.y - 70, "SPLAT!", "#fff", 32); AU.sfx.splat(); rumbleP(p, 0.6, 0.6, 200); }
      }
      if (gone) { burst(q.x, q.y, 16, ["#fff", "#fff9db", "#c2884e"], { speed: 4, kind: "puff", size: 6, life: 40 }); G.pies.splice(i, 1); }
    }
  }

  // ---------- hazards ----------
  function hazardHit(r, msg) {
    if (r.isPlayer) {
      if (!r.alive || r.invuln > 0) return;
      if (r.shield) { popShield(r); return; }
      if (diff().hurts) hurtPlayer(r, null, msg);
      else { r.stun = 40; r.invuln = 80; r.vy = -5; pop(r.x, r.y - 70, "Ow! " + msg, "#ffd8a8", 24); AU.sfx.ouch(); rumbleP(r, 0.7, 0.6, 220); }
    } else if (r.foe && !r.isBoss && r.spawning <= 0) {
      const i = G.foes.indexOf(r); if (i >= 0) { defeatFoe(null, r, i); pop(r.x, r.y - 70, "Ha! Even nature hates them.", "#e5dbff", 18); }
    }
  }
  function updateHazards(dt) {
    const hz = G.arena.hazard; if (!hz || hz === "bouncy" || hz === "lava") return;
    G.hazT -= dt;
    const sp = [1.5, 1, 0.75][S.diff];
    if (hz === "stalactite") {
      if (G.hazT <= 0 && G.shards.length < 2) { G.hazT = rand(260, 400) * sp; const h = pick(G.players.filter((p) => p.alive)) ; const x = h && S.diff === 2 ? h.x : rand(60, W - 60); G.shards.push({ x, y: 72, vy: 0, state: "warn", t: S.diff === 0 ? 100 : 75 }); AU.sfx.crack(); }
      for (let i = G.shards.length - 1; i >= 0; i--) {
        const s = G.shards[i]; s.t -= dt;
        if (s.state === "warn") { if (G.t % 8 === 0) burst(s.x, 90, 2, ["#b197fc", "#e5dbff"], { speed: 1, g: 0.1, life: 30, size: 2 }); if (s.t <= 0) s.state = "fall"; continue; }
        s.vy += 0.42 * dt; s.y += s.vy * dt;
        let hit = s.y + 30 > FLOOR;
        for (const p of G.plats) if (!p.floor && s.x > p.x && s.x < p.x + p.w && s.y + 30 > p.y && s.y + 30 - s.vy < p.y + 4) hit = true;
        for (const r of G.players.concat(G.foes)) if (r.alive !== false && Math.abs(wrapDX(s.x, r.x)) < 30 && Math.abs(s.y - (r.y - 20)) < 45) { hazardHit(r, "Crystal to the helmet!"); hit = true; }
        if (hit) { burst(s.x, s.y + 20, 24, ["#b197fc", "#e5dbff", "#fff"], { speed: 5, size: 4, kind: "star" }); AU.sfx.shatter(); G.shards.splice(i, 1); }
      }
    } else if (hz === "lightning") {
      if (G.hazT <= 0) { G.hazT = rand(280, 420) * sp; const h = pick(G.players.filter((p) => p.alive)); const x = h && Math.random() < 0.5 ? clamp(h.x + rand(-120, 120), 40, W - 40) : rand(60, W - 60); G.bolts.push({ x, state: "warn", t: S.diff === 0 ? 120 : 90, seed: Math.random() * 99 }); AU.sfx.zap(); }
      for (let i = G.bolts.length - 1; i >= 0; i--) {
        const b = G.bolts[i]; b.t -= dt;
        if (b.state === "warn" && b.t <= 0) {
          b.state = "strike"; b.t = 16; G.flash = 8; G.flashCol = "#e7f5ff"; G.shake = 10; AU.sfx.thunder(); rumbleAll(0.5, 0.5, 220);
          for (const r of G.players.concat(G.foes)) if (Math.abs(wrapDX(b.x, r.x)) < 46) hazardHit(r, "Zapped!");
          burst(b.x, FLOOR, 30, ["#e7f5ff", "#74c0fc", "#fff"], { speed: 6, up: 2, kind: "star" });
        } else if (b.state === "strike" && b.t <= 0) G.bolts.splice(i, 1);
      }
    } else if (hz === "wind") {
      if (!G.gust && G.hazT <= 0) { G.gust = { dir: Math.random() < 0.5 ? -1 : 1, state: "warn", t: 80 }; }
      if (G.gust) {
        const g = G.gust; g.t -= dt;
        if (g.state === "warn" && g.t <= 0) { g.state = "on"; g.t = 220 / sp; AU.sfx.wind(); pop(W / 2, 110, g.dir > 0 ? "Gust! >>>" : "<<< Gust!", "#e7f5ff", 26); }
        else if (g.state === "on" && g.t <= 0) { G.gust = null; G.hazT = rand(320, 460) * sp; }
      }
    }
  }

  // ---------- ambience ----------
  function updateAmbient(dt) {
    const th = G.arena.theme;
    const want = [40, 30, 40, 40, 130, 50, 110, 60][th];
    const v0 = -ox / sc - 40, v1 = (vw - ox) / sc + 40;
    while (G.amb.length < want) {
      const a = { x: rand(v0, v1), y: rand(-20, H), seed: Math.random() * 99, life: rand(200, 600), max: 600 };
      if (th === 4) { a.y = rand(-200, H); a.vx = -2; a.vy = 14; }
      else if (th === 6) { a.vx = rand(-0.6, 0.2); a.vy = rand(0.6, 1.6); }
      else if (th === 5) { a.y = rand(H * 0.5, H + 40); a.vx = rand(-0.3, 0.3); a.vy = rand(-1.4, -0.4); }
      else { a.vx = rand(-0.3, 0.3); a.vy = rand(-0.3, 0.3); }
      G.amb.push(a);
    }
    for (let i = G.amb.length - 1; i >= 0; i--) {
      const a = G.amb[i];
      let vx = a.vx, vy = a.vy;
      if (G.gust && G.gust.state === "on") vx += G.gust.dir * 6;
      a.x += vx * dt; a.y += vy * dt; a.life -= dt;
      if (a.life <= 0 || a.y > H + 40 || a.y < -260 || a.x < v0 - 80 || a.x > v1 + 80) G.amb.splice(i, 1);
    }
  }

  // ---------- main update ----------
  function updateFx(dt) {
    for (let i = G.parts.length - 1; i >= 0; i--) {
      const p = G.parts[i]; p.life -= dt;
      if (p.kind === "feather") { p.vx *= 0.96; p.vy = Math.min(p.vy + p.g, 1.2); p.x += (p.vx + Math.sin(p.life * 0.12) * 0.8) * dt; }
      else { p.vy += p.g * dt; p.x += p.vx * dt; p.vx *= p.kind === "puff" ? 0.94 : 0.99; }
      p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.life <= 0) G.parts.splice(i, 1);
    }
    for (let i = G.pops.length - 1; i >= 0; i--) { const p = G.pops[i]; p.life -= dt; p.y += p.vy * dt; if (p.life <= 0) G.pops.splice(i, 1); }
    G.shake = Math.max(0, G.shake - 0.7 * dt); G.flash = Math.max(0, G.flash - dt);
    if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
    updateAmbient(dt);
  }
  function updateWorld(dt) {
    if (G.hitstop > 0) { G.hitstop--; updateFx(dt * 0.3); return; }
    updatePlayers(dt); updateFoes(dt);
    if (G.boss) updateBoss(G.boss, dt);
    jousts(); updateEggs(dt); updatePowerups(dt); updatePies(dt); updateHazards(dt); if (G.arena.hand) updateHand(dt);
    updateFx(dt);
    if (G.demo || S.mode === "duel") return;
    if (G.phase === "intro") { G.phaseT -= dt; if (G.phaseT <= 0) startWave(); }
    else if (G.phase === "play") { if (!G.foes.length && !G.eggs.length && !G.chicks.length && !G.boss) waveCleared(); }
    else if (G.phase === "clear") { G.phaseT -= dt; if (G.phaseT <= 0) { if (G.wave >= G.waves) arenaCleared(); else startWave(); } }
    const hs = humans();
    if (hs.length && hs.every((p) => !p.alive && p.lives <= 0)) { G.overT += dt; if (G.overT > 90) { G.overT = 0; gameOver(); } } else G.overT = 0;
  }

  // ---------- the Magma Mitt (classic lava hand) ----------
  function updateHand(dt) {
    let h = G.hand;
    if (!h) {
      G.handT = (G.handT == null ? 300 : G.handT) - dt; if (G.handT > 0 || G.phase === "intro") return;
      const c = G.players.filter((p) => p.alive && p.y > FLOOR - 175 && (p.x < 340 || p.x > 940));
      if (!c.length) { G.handT = 30; return; }
      const tg = pick(c); G.hand = h = { x: tg.x, y: FLOOR + 70, tg, t: 0, state: "rise", grip: 0 };
      AU.sfx.lava(); pop(tg.x, FLOOR - 30, pick(["Gimme!", "Grabby time!", "Come down here!", "Ooh, a snack!"]), "#ffa94d", 22); return;
    }
    const tg = h.tg; h.t += dt;
    if (h.state === "rise") {
      h.x += wrapDX(h.x, tg.x) * 0.12 * dt; h.y -= 6 * dt;
      if (tg.alive && Math.abs(wrapDX(h.x, tg.x)) < 46 && Math.abs(h.y - (tg.y + 30)) < 34) { h.state = "grab"; h.t = 0; tg.grabbed = true; AU.sfx.crack(); rumbleP(tg, 0.7, 0.7, 260); pop(tg.x, tg.y - 70, "GRABBED! Flap flap flap!", "#ff8787", 24); }
      else if (h.y < FLOOR - 190 || h.t > 80 || !tg.alive) h.state = "sink";
    } else if (h.state === "grab") {
      const pull = [0.18, 0.32, 0.42][S.diff];
      tg.vy += pull * dt; h.x = tg.x; h.y = tg.y + 30;
      if (!tg.alive || tg.y < FLOOR - 200 || h.t > 110) { if (tg.alive && tg.y < FLOOR - 200) { pop(tg.x, tg.y - 70, "Slipped free!", "#8ce99a", 24); AU.sfx.whoosh(); } tg.grabbed = false; h.state = "sink"; }
    } else { h.y += 5 * dt; if (h.y > FLOOR + 90) { G.hand = null; G.handT = rand(260, 460) * (S.diff === 0 ? 1.6 : 1); } }
  }
  function drawHand() {
    const h = G.hand; if (!h) return;
    const t = G.t, top = h.y, x = h.x;
    ctx.save();
    const g = ctx.createLinearGradient(0, top, 0, FLOOR + 40); g.addColorStop(0, "#5c2b1a"); g.addColorStop(1, "#ff6b00");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 20, FLOOR + 40); ctx.quadraticCurveTo(x - 26 + Math.sin(t * 0.2) * 4, (top + FLOOR) / 2, x - 16, top + 10); ctx.lineTo(x + 16, top + 10); ctx.quadraticCurveTo(x + 26 + Math.sin(t * 0.2 + 1) * 4, (top + FLOOR) / 2, x + 20, FLOOR + 40); ctx.fill();
    ctx.strokeStyle = "#ffd43b"; ctx.lineWidth = 2; ctx.shadowColor = "#ff922b"; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.moveTo(x - 6, FLOOR + 30); ctx.lineTo(x + 4, (top + FLOOR) / 2); ctx.lineTo(x - 3, top + 18); ctx.stroke();
    ctx.shadowBlur = 0;
    const open = h.state === "grab" ? 0.2 : 1;
    ctx.fillStyle = "#4a2416";
    A.ell(ctx, x, top + 4, 24, 18); ctx.fill();
    for (let i = 0; i < 4; i++) { const a = -2.3 + i * 0.5 * open + (1 - open) * 0.6, fx = x + Math.cos(a) * 22, fy = top + Math.sin(a) * 22; ctx.save(); ctx.translate(fx, fy); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = "#4a2416"; A.rr(ctx, -6, -26, 12, 28, 6); ctx.fill(); ctx.fillStyle = "#ffa94d"; A.rr(ctx, -4, -26, 8, 6, 3); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = "#ffd43b"; A.ell(ctx, x - 7, top + 2, 3, 3); ctx.fill(); A.ell(ctx, x + 7, top + 2, 3, 3); ctx.fill();
    ctx.restore();
  }
  // ---------- menus ----------
  let rowsCache = [];
  function menuRows() {
    const r = [];
    r.push({ k: "mode", label: "Game", val: S.mode === "quest" ? "Quest: team up vs. the Grumpicorns" : "Duel: rider vs. rider" });
    r.push({ k: "humans", label: "Riders", val: S.humans === 1 ? "1 Player" : "2 Players" });
    if (S.humans === 1) r.push({ k: "partner", label: S.mode === "quest" ? "Sidekick" : "Opponent", val: S.mode === "quest" ? (S.partner === "friend" ? "Computer friend rides with you" : "Ride solo") : "Computer rival" });
    else r.push({ k: "none", label: S.mode === "quest" ? "Team" : "Opponent", val: S.mode === "quest" ? "P1 and P2 together" : "P1 vs. P2" });
    r.push({ k: "diff", label: "Difficulty", val: D.diffs[S.diff].name, desc: D.diffs[S.diff].desc });
    const lockMax = S.mode === "quest" ? save.unlocked - 1 : 7;
    r.push({ k: "arena", label: S.mode === "quest" ? "Start at" : "Arena", val: `${S.arena + 1}. ${D.arenas[S.arena].name}`, desc: S.mode === "quest" && lockMax < 7 ? `Arenas unlocked: ${lockMax + 1} of 8` : "" });
    r.push({ k: "look", label: "Look", val: S.look === "hd" ? "Smooth HD" : "Retro 90s arcade" });
    r.push({ k: "music", label: "Music", val: S.music ? "On" : "Off" });
    r.push({ k: "sound", label: "Sound effects", val: S.sound ? "On" : "Off" });
    r.push({ k: "fs", label: "Full screen", val: fsSupported ? (isFs() ? "On" : "Off") : "Use Share > Add to Home Screen" });
    r.push({ k: "go", label: "RIDE!", go: true });
    return r;
  }
  function changeRow(k, dir) {
    const lockMax = S.mode === "quest" ? save.unlocked - 1 : 7;
    switch (k) {
      case "mode": S.mode = S.mode === "quest" ? "duel" : "quest"; S.arena = Math.min(S.arena, S.mode === "quest" ? save.unlocked - 1 : 7); break;
      case "humans": S.humans = 3 - S.humans; break;
      case "partner": if (S.mode === "quest") S.partner = S.partner === "friend" ? "solo" : "friend"; break;
      case "diff": S.diff = (S.diff + dir + 3) % 3; break;
      case "arena": S.arena = (S.arena + dir + lockMax + 1) % (lockMax + 1); break;
      case "look": S.look = S.look === "hd" ? "retro" : "hd"; break;
      case "music": S.music = !S.music; AU.setMusic(S.music); break;
      case "sound": S.sound = !S.sound; AU.setSound(S.sound); break;
      case "fs": toggleFs(); break;
      case "go": AU.sfx.select(); startGame(); return;
      default: return;
    }
    AU.sfx.menu(); persist();
  }
  const ROW = { x: 260, w: 760, y0: 168, h: 46 };
  function listInput(rows, onPick, opts = {}) {
    const nav = IN.nav();
    if (nav.up) { G.sel = (G.sel - 1 + rows.length) % rows.length; AU.sfx.menu(); }
    if (nav.down) { G.sel = (G.sel + 1) % rows.length; AU.sfx.menu(); }
    G.sel = clamp(G.sel, 0, rows.length - 1);
    const r = rows[G.sel];
    if (opts.lr && (nav.left || nav.right) && r && !r.go) onPick(r, nav.left ? -1 : 1, true);
    if (nav.ok && r) onPick(r, 1, false);
    for (const tp of IN.taps()) {
      const w = toWorld(tp.x, tp.y);
      rows.forEach((row, i) => { if (row.rect && w.x > row.rect.x && w.x < row.rect.x + row.rect.w && w.y > row.rect.y && w.y < row.rect.y + row.rect.h) { G.sel = i; const left = row.rect.lr && w.x < row.rect.x + 290 + 120; onPick(row, left ? -1 : 1, false); } });
    }
    return nav;
  }
  function screenInput() {
    const nav0 = IN.nav();
    switch (G.screen) {
      case "title": {
        if (nav0.ok || nav0.start || IN.taps().length || IN.anyPadHit("a")) { AU.init(); AU.sfx.select(); G.screen = "menu"; G.sel = rowsCache.length ? rowsCache.length - 1 : 0; AU.startMusic(8); }
        break;
      }
      case "menu": {
        rowsCache = menuRows();
        if (G.sel >= rowsCache.length) G.sel = rowsCache.length - 1;
        layoutRows(rowsCache, ROW.y0, true);
        const nav = listInput(rowsCache, (row, dir, isLR) => changeRow(row.k, dir), { lr: true });
        if (nav.back) { G.screen = "title"; AU.sfx.menu(); }
        break;
      }
      case "play": {
        if (nav0.pause || tapIn(pauseRect())) { G.screen = "paused"; G.sel = 0; AU.sfx.menu(); }
        break;
      }
      case "paused": {
        const rows = [{ k: "resume", label: "Resume" }, { k: "restart", label: S.mode === "duel" ? "Restart duel" : "Restart arena" }, { k: "music", label: "Music: " + (S.music ? "On" : "Off") }, { k: "fs", label: "Full screen: " + (isFs() ? "On" : "Off") }, { k: "quit", label: "Quit to menu" }];
        layoutRows(rows, 250, false, 420); rowsCache = rows;
        const nav = listInput(rows, (row) => {
          AU.sfx.select();
          if (row.k === "resume") G.screen = "play";
          else if (row.k === "restart") { G.screen = "play"; if (S.mode === "duel") startGame(); else { G.players.forEach((p) => (p.lives = Math.max(p.lives, 1))); startArena(G.ai); } }
          else if (row.k === "music") { S.music = !S.music; AU.setMusic(S.music); persist(); }
          else if (row.k === "fs") toggleFs();
          else { G.screen = "menu"; G.sel = 0; startDemo(); AU.startMusic(8); }
        });
        if (nav.pause && !nav.ok) G.screen = "play"; else if (nav.back) G.screen = "play";
        break;
      }
      case "arenaClear": case "gameover": case "duelEnd": case "victory": {
        let rows;
        if (G.screen === "arenaClear") rows = [{ k: "next", label: `Ride on to Arena ${G.ai + 2}` }, { k: "menu", label: "Menu" }];
        else if (G.screen === "gameover") rows = (G.continues > 0 ? [{ k: "cont", label: `Continue (${G.continues === Infinity ? "unlimited" : G.continues + " left"})` }] : []).concat([{ k: "menu", label: "Back to menu" }]);
        else if (G.screen === "duelEnd") rows = [{ k: "again", label: "Rematch" }, { k: "menu", label: "Menu" }];
        else rows = [{ k: "menu", label: "Back to menu" }];
        layoutRows(rows, 470, false, 420); rowsCache = rows;
        listInput(rows, (row) => {
          AU.sfx.select();
          if (row.k === "next") { G.screen = "play"; startArena(G.ai + 1); }
          else if (row.k === "cont") continueGame();
          else if (row.k === "again") startGame();
          else { G.screen = "menu"; G.sel = 0; startDemo(); AU.startMusic(8); }
        });
        break;
      }
    }
  }
  function layoutRows(rows, y0, lr, w = ROW.w) {
    const x = (W - w) / 2;
    rows.forEach((r, i) => (r.rect = { x, y: y0 + i * ROW.h, w, h: ROW.h - 6, lr: lr && !r.go && r.k !== "none" }));
  }
  function pauseRect() { return { x: W / 2 - 26, y: 8, w: 52, h: 40 }; }
  function tapIn(r) { return IN.taps().some((tp) => { const w = toWorld(tp.x, tp.y); return w.x > r.x && w.x < r.x + r.w && w.y > r.y && w.y < r.y + r.h; }); }

  // ---------- step ----------
  function step() {
    IN.poll(); G.t++;
    screenInput();
    const live = G.screen === "play" || G.screen === "title" || G.screen === "menu" || G.screen === "duelEnd" || G.screen === "victory";
    if (live) updateWorld(1); else updateFx(G.screen === "paused" ? 0 : 1);
    IN.endStep();
    const showFs = G.screen !== "play";
    fsBtn.classList.toggle("hidden", !showFs);
  }

  // ---------- rendering ----------
  function buildBg() {
    const key = G.arena.theme + "|" + vw + "|" + vh + "|" + dpr;
    if (key === bgKey) return; bgKey = key;
    bgCanvas = bgCanvas || document.createElement("canvas");
    bgCanvas.width = cv.width; bgCanvas.height = cv.height;
    const c = bgCanvas.getContext("2d");
    const k = Math.max(vw / W, vh / H);
    c.setTransform(dpr * k, 0, 0, dpr * k, dpr * (vw - W * k) / 2, dpr * (vh - H * k) / 2);
    A.background(c, G.arena.theme);
    c.setTransform(1, 0, 0, 1, 0, 0);
    const vg = c.createRadialGradient(cv.width / 2, cv.height / 2, Math.min(cv.width, cv.height) * 0.35, cv.width / 2, cv.height / 2, Math.max(cv.width, cv.height) * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.35)");
    c.fillStyle = vg; c.fillRect(0, 0, cv.width, cv.height);
  }
  let shX = 0, shY = 0;
  function worldT(off = 0) { ctx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * (ox + shX + off * sc), dpr * (oy + shY)); }
  function offsets() {
    const v0 = -ox / sc, v1 = (vw - ox) / sc, o = [0];
    if (v0 < 0) o.push(-W); if (v1 > W) o.push(W); return { o, v0, v1 };
  }
  function drawAmbient(th) {
    const t = G.t;
    for (const a of G.amb) {
      const f = Math.min(1, a.life / 60, (a.max - a.life + 600) / 60);
      if (th === 4) { ctx.strokeStyle = "rgba(170,200,255,.35)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x - 3, a.y + 18); ctx.stroke(); continue; }
      if (th === 6) { ctx.fillStyle = "rgba(255,255,255,.85)"; A.ell(ctx, a.x + Math.sin(t * 0.03 + a.seed) * 6, a.y, 2.4, 2.4); ctx.fill(); continue; }
      if (th === 3 && a.seed < 10) { // bats
        const fl = Math.sin(t * 0.4 + a.seed) * 6;
        ctx.strokeStyle = "rgba(20,10,30,.8)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a.x - 10, a.y - fl); ctx.quadraticCurveTo(a.x - 4, a.y, a.x, a.y + 2); ctx.quadraticCurveTo(a.x + 4, a.y, a.x + 10, a.y - fl); ctx.stroke(); a.vx = 1.4; continue;
      }
      const col = ["#fff3bf", "#ffffff", "#b197fc", "#ffd43b", "#fff", "#ffa94d", "#fff", "#fcc2d7"][th];
      const tw = 0.5 + 0.5 * Math.sin(t * 0.08 + a.seed);
      ctx.globalAlpha = f * (0.35 + 0.65 * tw);
      A.glow(ctx, a.x, a.y, th === 5 ? 5 : 7, col, 0.9); ctx.globalAlpha = 1;
    }
  }
  function drawLava(v0, v1) {
    const t = G.t;
    const g = ctx.createLinearGradient(0, FLOOR, 0, H + 200); g.addColorStop(0, "#ffd43b"); g.addColorStop(0.15, "#ff922b"); g.addColorStop(0.6, "#e8590c"); g.addColorStop(1, "#862e0f");
    ctx.save(); ctx.shadowColor = "#ff922b"; ctx.shadowBlur = 30;
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(v0 - 20, H + 300);
    for (let x = v0 - 20; x <= v1 + 20; x += 16) ctx.lineTo(x, FLOOR + 16 + Math.sin(x * 0.03 + t * 0.06) * 4 + Math.sin(x * 0.011 - t * 0.04) * 3);
    ctx.lineTo(v1 + 20, H + 300); ctx.fill(); ctx.restore();
    if (t % 10 === 0) { const x = rand(v0, v1); burst(x, FLOOR + 14, 3, ["#ffd43b", "#ff922b"], { speed: 1.5, up: 2.5, life: 30, size: 3 }); }
  }
  function drawShadow(e) {
    let best = null;
    for (const p of G.plats) if ((p.floor || (e.x > p.x && e.x < p.x + p.w)) && p.y >= e.y + BODY - 2 && (!best || p.y < best.y)) best = p;
    if (!best) return;
    const d = best.y - (e.y + BODY), s = (e.scale || 1) * clamp(1 - d / 400, 0.25, 1);
    ctx.fillStyle = `rgba(0,0,0,${0.28 * s})`; A.ell(ctx, e.x, best.y + 2, 44 * s, 8 * s); ctx.fill();
  }
  function drawRider(e) {
    if (e.isPlayer && !e.alive) return;
    if (e.isPlayer && e.invuln > 0 && Math.floor(G.t / 5) % 2 === 0) ctx.globalAlpha = 0.45;
    if (e.isBoss && e.inv > 0 && e.state !== "dying" && Math.floor(G.t / 4) % 2 === 0) ctx.globalAlpha = 0.5;
    if (e.foe && e.spawning > 0) {
      const k = 1 - e.spawning / 60; ctx.globalAlpha = clamp(k, 0.1, 1);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; A.glow(ctx, e.x, e.y - 10, 70 * (1 - k * 0.5), "#e599f7", 0.6); ctx.restore();
    }
    if (e.isBoss && e.state === "warn") { ctx.save(); A.text(ctx, "!", e.x, e.y - 175 * e.scale * 0.6, 70, "#ffd43b", { stroke: "#1b1036", strokeW: 10 }); ctx.restore(); ctx.translate(Math.sin(G.t * 1.3) * 3, 0); }
    A.rider(ctx, e, G.t);
    if (e.isBoss && e.state === "warn") ctx.translate(-Math.sin(G.t * 1.3) * 3, 0);
    ctx.globalAlpha = 1;
    if (e.isPlayer && e.shield) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const r = 62 + Math.sin(G.t * 0.1) * 3;
      const g = ctx.createRadialGradient(e.x, e.y - 18, r * 0.6, e.x, e.y - 18, r); g.addColorStop(0, "rgba(116,192,252,0)"); g.addColorStop(1, "rgba(116,192,252,.45)");
      ctx.fillStyle = g; A.ell(ctx, e.x, e.y - 18, r, r); ctx.fill(); ctx.restore();
    }
    if (e.isPlayer && e.splat > 0) { ctx.fillStyle = "rgba(255,255,255,.95)"; const hx = e.x + e.dir * 62, hy = e.y - 38; for (let i = 0; i < 5; i++) { A.ell(ctx, hx + Math.cos(i * 1.3) * 9, hy + Math.sin(i * 1.3) * 7, 9, 7); ctx.fill(); } }
  }
  function drawEntities(off, v0, v1) {
    const inV = (x, m = 140) => x + off > v0 - m && x + off < v1 + m;
    for (const p of G.plats) {
      if (p.floor) { const s = A.platformSprite(p.type, p.w, p.seed, true, sc * dpr); ctx.drawImage(s, p.x - 20, p.y - 20, s.dw, s.dh); continue; }
      const s = A.platformSprite(p.type, p.w, p.seed, false, sc * dpr); ctx.drawImage(s, p.x - 20, p.y - 20, s.dw, s.dh);
    }
    for (const e of G.players.concat(G.foes)) if (e.alive !== false && inV(e.x)) drawShadow(e);
    for (const e of G.eggs) if (inV(e.x)) A.egg(ctx, e, G.t);
    for (const c of G.chicks) if (inV(c.x)) {
      A.chick(ctx, c, G.t);
      if ((G.t + c.seed * 30) % 200 < 90) { ctx.fillStyle = "rgba(255,255,255,.92)"; A.rr(ctx, c.x - 50, c.y - 58, 100, 24, 10); ctx.fill(); A.text(ctx, c.line, c.x, c.y - 46, 14, "#3b2a5c", { weight: 600 }); }
    }
    for (const u of G.pus) if (inV(u.x)) A.powerup(ctx, u, G.t);
    for (const s of G.shards) if (inV(s.x)) A.shard(ctx, s, G.t);
    for (const f of G.foes) if (inV(f.x)) drawRider(f);
    if (G.boss && inV(G.boss.x, 260)) drawRider(G.boss);
    for (const p of G.players) if (inV(p.x)) drawRider(p);
    for (const q of G.pies) if (inV(q.x)) A.pie(ctx, q, G.t);
  }
  function drawBolts() {
    for (const b of G.bolts) {
      if (b.state === "warn") {
        const a = 0.15 + 0.2 * (Math.sin(G.t * 0.5) * 0.5 + 0.5);
        const g = ctx.createLinearGradient(b.x - 46, 0, b.x + 46, 0); g.addColorStop(0, "rgba(116,192,252,0)"); g.addColorStop(0.5, `rgba(165,216,255,${a})`); g.addColorStop(1, "rgba(116,192,252,0)");
        ctx.fillStyle = g; ctx.fillRect(b.x - 46, 0, 92, FLOOR);
        A.text(ctx, "⚡", b.x, 90, 34, "#fff3bf", { glow: "#74c0fc" });
      } else {
        ctx.save(); ctx.shadowColor = "#74c0fc"; ctx.shadowBlur = 30; ctx.strokeStyle = "#fff"; ctx.lineWidth = 7; ctx.lineJoin = "round";
        const r = A.rng((b.seed * 1000 + G.t) | 0); ctx.beginPath(); let x = b.x; ctx.moveTo(x, 0);
        for (let y = 40; y <= FLOOR; y += 40) { x = b.x + (r() - 0.5) * 50; ctx.lineTo(x, y); }
        ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#a5d8ff"; ctx.stroke(); ctx.restore();
      }
    }
    if (G.gust && G.gust.state === "warn") { for (let i = 0; i < 5; i++) A.text(ctx, G.gust.dir > 0 ? "»" : "«", ((G.t * 6 * G.gust.dir + i * 260) % W + W) % W, 150 + i * 90, 40, "rgba(231,245,255,.7)"); }
    if (G.gust && G.gust.state === "on") { ctx.strokeStyle = "rgba(231,245,255,.35)"; ctx.lineWidth = 2; for (let i = 0; i < 14; i++) { const y = (i * 53 + 40) % FLOOR, x = ((G.t * 14 * G.gust.dir + i * 211) % W + W) % W; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - G.gust.dir * 60, y); ctx.stroke(); } }
    if (G.arena.hazard === "stalactite") { for (const s of G.shards) if (s.state === "warn") A.text(ctx, "!", s.x, 128, 30, "#ffd43b", { stroke: "#1b1036", strokeW: 6 }); }
  }
  function drawParts() {
    for (const p of G.parts) {
      const a = clamp(p.life / p.max, 0, 1);
      if (p.kind === "ring") { ctx.globalAlpha = a; ctx.strokeStyle = p.col; ctx.lineWidth = 4 * a + 1; A.ell(ctx, p.x, p.y, p.size * (1.2 - a), p.size * (1.2 - a)); ctx.stroke(); continue; }
      ctx.globalAlpha = a;
      if (p.kind === "feather") { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + Math.sin(p.life * 0.1)); ctx.fillStyle = p.col; A.ell(ctx, 0, 0, p.size, p.size * 0.35); ctx.fill(); ctx.restore(); }
      else if (p.kind === "confetti") { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore(); }
      else if (p.kind === "puff") { ctx.fillStyle = p.col; A.ell(ctx, p.x, p.y, p.size * (1.6 - a * 0.6), p.size * (1.6 - a * 0.6)); ctx.fill(); }
      else if (p.kind === "star") { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; const s = p.size; ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.4 : s * 1.4; ctx.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); } ctx.fill(); ctx.restore(); }
      else { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = p.col; A.ell(ctx, p.x, p.y, p.size, p.size); ctx.fill(); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
  }
  function drawPops() {
    for (const p of G.pops) {
      const a = clamp(p.life / 20, 0, 1), age = p.max - p.life, s = age < 8 ? 0.6 + age * 0.06 : 1;
      ctx.globalAlpha = a;
      if (p.bubble) {
        ctx.font = `700 ${p.size}px ${A.FONT}`; const w = ctx.measureText(p.text).width + 30, x = clamp(p.x, w / 2 + 10, W - w / 2 - 10), y = Math.max(p.y, 70);
        ctx.fillStyle = "rgba(255,255,255,.95)"; A.rr(ctx, x - w / 2, y - p.size, w, p.size * 2, 16); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - 10, y + p.size - 1); ctx.lineTo(x, y + p.size + 14); ctx.lineTo(x + 10, y + p.size - 1); ctx.fill();
        A.text(ctx, p.text, x, y, p.size, "#3b2a5c");
      } else { ctx.save(); ctx.translate(clamp(p.x, 80, W - 80), p.y); ctx.scale(s, s); A.text(ctx, p.text, 0, 0, p.size, p.col, { stroke: "rgba(27,16,54,.85)", strokeW: p.size * 0.22 }); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
  }
  function heart(x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + 6 * s); ctx.bezierCurveTo(x - 9 * s, y - 1 * s, x - 5 * s, y - 9 * s, x, y - 4 * s); ctx.bezierCurveTo(x + 5 * s, y - 9 * s, x + 9 * s, y - 1 * s, x, y + 6 * s); ctx.fill(); }
  function drawHud() {
    G.players.forEach((p, i) => {
      const right = i === 1, w = 300, x = right ? W - 16 - w : 16, y = 10;
      ctx.fillStyle = "rgba(20,12,44,.55)"; A.rr(ctx, x, y, w, 50, 18); ctx.fill();
      ctx.fillStyle = p.pal.tag; A.rr(ctx, right ? x + w - 82 : x + 6, y + 6, 76, 38, 14); ctx.fill();
      A.text(ctx, p.name, right ? x + w - 44 : x + 44, y + 26, p.name.length > 3 ? 14 : 20, "#fff");
      const sx = right ? x + w - 96 : x + 96;
      A.text(ctx, String(p.score).padStart(6, "0"), sx, y + 18, 20, "#fff", { align: right ? "right" : "left" });
      if (S.mode === "duel" && !G.demo) { for (let k = 0; k < 5; k++) { ctx.fillStyle = k < G.duel[i] ? p.pal.tag : "rgba(255,255,255,.2)"; A.ell(ctx, right ? sx - k * 18 - 6 : sx + k * 18 + 6, y + 38, 6, 6); ctx.fill(); } A.text(ctx, "", 0, 0, 1, "#fff"); }
      else if (p.infinite) A.text(ctx, "helps forever", sx, y + 38, 12, "rgba(255,255,255,.7)", { align: right ? "right" : "left", weight: 500 });
      else for (let k = 0; k < Math.min(p.lives, 9); k++) heart(right ? sx - k * 17 - 6 : sx + k * 17 + 6, y + 37, 0.85, "#ff6b8a");
      const icons = []; if (p.horn > 0) icons.push(["horn", p.horn / 560]); if (p.wings > 0) icons.push(["wings", p.wings / 560]); if (p.shield) icons.push(["shield", 1]);
      icons.forEach(([k, f], j) => { const ix = right ? x - 24 - j * 40 : x + w + 24 + j * 40; ctx.fillStyle = A.PU_COL[k]; ctx.globalAlpha = 0.85; A.ell(ctx, ix, y + 25, 15, 15); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ix, y + 25, 15, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke(); A.text(ctx, k === "horn" ? "H" : k === "wings" ? "W" : "S", ix, y + 26, 14, "#1b1036"); });
    });
    if (G.demo) return;
    if (S.mode === "quest") {
      A.text(ctx, `${G.ai + 1}. ${G.arena.name}`, W / 2, 24, 18, "#fff", { stroke: "rgba(20,12,44,.7)", strokeW: 5 });
      for (let k = 0; k < G.waves; k++) { ctx.fillStyle = k < G.wave ? "#ffd43b" : "rgba(255,255,255,.3)"; A.ell(ctx, W / 2 - (G.waves - 1) * 10 + k * 20, 46, 5.5, 5.5); ctx.fill(); }
    } else A.text(ctx, "DUEL - first to 5", W / 2, 24, 18, "#fff", { stroke: "rgba(20,12,44,.7)", strokeW: 5 });
    const pr = pauseRect();
    if (IN.touchMode) { ctx.fillStyle = "rgba(20,12,44,.5)"; A.rr(ctx, pr.x, pr.y + 54, pr.w, pr.h, 12); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(pr.x + 18, pr.y + 64, 5, 20); ctx.fillRect(pr.x + 29, pr.y + 64, 5, 20); pr.y += 54; }
    const b = G.boss;
    if (b && b.state !== "enter") {
      const w = 420, x = W / 2 - w / 2, y = 64 + (IN.touchMode ? 50 : 0);
      A.text(ctx, b.B.name, W / 2, y, 16, "#fff", { stroke: "rgba(20,12,44,.8)", strokeW: 5 });
      ctx.fillStyle = "rgba(20,12,44,.7)"; A.rr(ctx, x, y + 12, w, 16, 8); ctx.fill();
      const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#ff6b6b"); g.addColorStop(1, "#ffd43b");
      ctx.fillStyle = g; A.rr(ctx, x + 3, y + 15, Math.max(0, (w - 6) * b.hp / b.maxHp), 10, 5); ctx.fill();
    }
  }
  function pauseRectTouch() { return pauseRect(); }
  function drawBanner() {
    const b = G.banner; if (!b) return;
    const age = b.max - b.t, inA = clamp(age / 18, 0, 1), outA = clamp(b.t / 18, 0, 1), a = Math.min(inA, outA);
    const ease = 1 - Math.pow(1 - inA, 3);
    ctx.save(); ctx.globalAlpha = a;
    const y = b.small ? 200 : 260;
    if (!b.small) { ctx.fillStyle = "rgba(20,12,44,.45)"; ctx.fillRect(-W, y - 70, W * 3, 160); }
    ctx.translate(W / 2 + (1 - ease) * -200, y);
    if (b.title.startsWith("Arena ") && G.phase === "intro") {
      A.text(ctx, b.title.toUpperCase(), 0, -40, 26, "#ffd43b", { stroke: "#1b1036", strokeW: 6 });
      A.text(ctx, G.arena.name, 0, 10, 62, "#fff", { stroke: "#1b1036", strokeW: 12, glow: "#e599f7" });
      A.text(ctx, G.arena.tip, 0, 64, 22, "#e5dbff", { stroke: "#1b1036", strokeW: 5, weight: 600 });
    } else {
      A.text(ctx, b.title, 0, 0, b.small ? 44 : 58, "#fff", { stroke: "#1b1036", strokeW: 11, glow: "#ffd43b" });
      if (b.sub) A.text(ctx, b.sub, 0, b.small ? 42 : 56, 22, "#fff3bf", { stroke: "#1b1036", strokeW: 5, weight: 600 });
    }
    ctx.restore();
  }
  function dimAll() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); }
  function card(x, y, w, h) {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 30; ctx.fillStyle = "rgba(24,14,56,.82)"; A.rr(ctx, x, y, w, h, 26); ctx.fill(); ctx.restore();
    ctx.strokeStyle = "rgba(229,153,247,.45)"; ctx.lineWidth = 2; A.rr(ctx, x, y, w, h, 26); ctx.stroke();
  }
  function drawRows(rows, valueMode) {
    rows.forEach((r, i) => {
      const R = r.rect, on = i === G.sel, pulse = on ? Math.sin(G.t * 0.15) * 0.5 + 0.5 : 0;
      if (on) { const g = ctx.createLinearGradient(R.x, 0, R.x + R.w, 0); g.addColorStop(0, "rgba(255,107,203,.55)"); g.addColorStop(1, "rgba(116,192,252,.55)"); ctx.fillStyle = g; A.rr(ctx, R.x, R.y, R.w, R.h, 14); ctx.fill(); ctx.strokeStyle = `rgba(255,255,255,${0.5 + pulse * 0.5})`; ctx.lineWidth = 2; A.rr(ctx, R.x, R.y, R.w, R.h, 14); ctx.stroke(); }
      else if (r.go) { ctx.fillStyle = "rgba(255,212,59,.25)"; A.rr(ctx, R.x, R.y, R.w, R.h, 14); ctx.fill(); }
      if (valueMode && !r.go) {
        A.text(ctx, r.label, R.x + 24, R.y + R.h / 2, 20, on ? "#fff" : "#d0bfff", { align: "left", weight: 600 });
        const vx = R.x + 290;
        if (R.lr) { A.text(ctx, "◀", vx, R.y + R.h / 2, 18, on ? "#fff" : "rgba(255,255,255,.4)"); A.text(ctx, "▶", R.x + R.w - 24, R.y + R.h / 2, 18, on ? "#fff" : "rgba(255,255,255,.4)"); }
        A.text(ctx, r.val, (vx + R.x + R.w - 24) / 2, R.y + R.h / 2, 20, "#fff", { weight: 600 });
      } else A.text(ctx, r.label, R.x + R.w / 2, R.y + R.h / 2, r.go ? 28 : 22, r.go ? "#ffd43b" : "#fff", r.go ? { stroke: "#1b1036", strokeW: 6 } : {});
    });
  }
  function drawScreens() {
    const t = G.t;
    if (G.screen === "title") {
      ctx.fillStyle = "rgba(10,6,30,.25)"; dimAll();
      A.logo(ctx, W / 2, 230, 1, t);
      A.text(ctx, "Lances up. Dignity optional.", W / 2, 380, 26, "#fff3bf", { stroke: "#1b1036", strokeW: 6, weight: 600 });
      const a = 0.55 + 0.45 * Math.sin(t * 0.09);
      ctx.globalAlpha = a; A.text(ctx, IN.touchMode ? "Tap to start" : "Press A, Space or click to start", W / 2, 520, 30, "#fff", { stroke: "#1b1036", strokeW: 7 }); ctx.globalAlpha = 1;
      if (save.best) A.text(ctx, `Best score ${save.best}`, W / 2, 570, 18, "#e5dbff", { stroke: "#1b1036", strokeW: 4, weight: 600 });
      A.text(ctx, IN.padCount() ? `${IN.padCount()} controller${IN.padCount() > 1 ? "s" : ""} connected` : "Xbox controllers: press any button to wake them up", W / 2, 690, 16, "rgba(255,255,255,.75)", { weight: 500 });
      return;
    }
    if (G.screen === "menu") {
      ctx.fillStyle = "rgba(10,6,30,.35)"; dimAll();
      A.logo(ctx, W / 2, 72, 0.42, t);
      card(230, 150, 820, rowsCache.length * ROW.h + 46);
      drawRows(rowsCache, true);
      const sel = rowsCache[G.sel];
      const desc = sel && sel.desc ? sel.desc : D.diffs[S.diff].desc;
      A.text(ctx, desc, W / 2, 150 + rowsCache.length * ROW.h + 70, 18, "#fff3bf", { stroke: "#1b1036", strokeW: 4, weight: 600 });
      A.text(ctx, "Controller: stick or D-pad steers, hold A to fly, Start pauses.  Keyboard: P1 A/D + W, P2 arrows.  Touch: on-screen buttons.", W / 2, 696, 14, "rgba(255,255,255,.8)", { weight: 500 });
      return;
    }
    if (G.screen === "paused") {
      ctx.fillStyle = "rgba(10,6,30,.55)"; dimAll();
      card(410, 150, 460, rowsCache.length * ROW.h + 140);
      A.text(ctx, "Paused", W / 2, 200, 44, "#fff", { stroke: "#1b1036", strokeW: 8 });
      drawRows(rowsCache, false); return;
    }
    if (G.screen === "arenaClear" || G.screen === "gameover" || G.screen === "duelEnd" || G.screen === "victory") {
      ctx.fillStyle = "rgba(10,6,30,.5)"; dimAll();
      card(290, 110, 700, 384 + Math.max(1, rowsCache.length) * ROW.h);
      let title, sub;
      if (G.screen === "arenaClear") { title = `${G.arena.name} cleared!`; sub = D.arenaQuips[G.ai]; }
      else if (G.screen === "gameover") { title = "Game Over"; sub = G.overLine; }
      else if (G.screen === "duelEnd") { title = `${G.winner.name} wins the duel!`; sub = `${G.duel[0]} to ${G.duel[1]}. The loser buys the hay.`; }
      else { title = "VICTORY!"; sub = "The Rainbow Kingdom is saved. The chicks are still grumpy."; }
      A.text(ctx, title, W / 2, 175, G.screen === "victory" ? 72 : 48, "#fff", { stroke: "#1b1036", strokeW: 10, glow: "#ffd43b" });
      A.text(ctx, sub, W / 2, 235, 20, "#fff3bf", { weight: 600 });
      if (S.mode === "quest") {
        G.players.forEach((p, i) => { A.text(ctx, `${p.name}: ${p.score}`, W / 2 + (G.players.length > 1 ? (i ? 150 : -150) : 0), 300, 30, p.pal.tag, { stroke: "#1b1036", strokeW: 6 }); });
        A.text(ctx, `Best score ${save.best}`, W / 2, 350, 18, "#e5dbff", { weight: 600 });
        if (G.screen === "arenaClear" && S.diff === 0) A.text(ctx, "Bonus lives added for the next arena!", W / 2, 390, 18, "#ff8fab", { weight: 600 });
      }
      drawRows(rowsCache, false);
      if (G.screen === "victory" && t % 40 === 0) confetti(rand(200, 1080), rand(100, 300));
    }
  }
  function touchLayout() {
    const z = [];
    if (!IN.touchMode || G.screen !== "play") { IN.setZones(z); return z; }
    const hs = humans(); const r = Math.max(40, Math.min(62, vh * 0.085));
    const pad = Math.max(16, vw * 0.02), by = vh - r - pad - 8;
    if (hs.length === 1) { z.push({ id: "p0l", x: pad + r, y: by, r, label: "◀" }, { id: "p0r", x: pad + r * 3.3, y: by, r, label: "▶" }, { id: "p0f", x: vw - pad - r * 1.3, y: by - r * 0.3, r: r * 1.3, label: "FLAP" }); }
    else hs.forEach((p, i) => { const sx = i ? vw - pad - r * 3.3 : pad + r; z.push({ id: `p${i}l`, x: sx, y: by, r: r * 0.85, label: "◀" }, { id: `p${i}r`, x: sx + r * 2.3, y: by, r: r * 0.85, label: "▶" }, { id: `p${i}f`, x: sx + r * 1.15, y: by - r * 2.1, r: r, label: "FLAP" }); });
    IN.setZones(z); return z;
  }
  function drawTouch(z) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const b of z) {
      const on = IN.zoneDown(b.id);
      ctx.fillStyle = on ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.14)"; A.ell(ctx, b.x, b.y, b.r, b.r); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 2; ctx.stroke();
      A.text(ctx, b.label, b.x, b.y, b.label === "FLAP" ? b.r * 0.42 : b.r * 0.6, "rgba(255,255,255,.9)");
    }
  }
  function render() {
    buildBg();
    // Retro look: the world is drawn into a small canvas and blown up with hard pixels, like a 90s arcade board.
    const retro = S.look !== "hd", realDpr = dpr;
    let f = 1;
    if (retro) {
      f = Math.min(1, 336 / (H * sc * dpr));
      const lw = Math.max(1, Math.round(cv.width * f)), lh = Math.max(1, Math.round(cv.height * f));
      if (!lowCv) { lowCv = document.createElement("canvas"); lowCtx = lowCv.getContext("2d"); }
      if (lowCv.width !== lw || lowCv.height !== lh) { lowCv.width = lw; lowCv.height = lh; }
      f = lw / cv.width; ctx = lowCtx; dpr = realDpr * f; ctx.imageSmoothingEnabled = true;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0, bgCanvas.width * f, bgCanvas.height * f); else { ctx.fillStyle = "#140f2e"; ctx.fillRect(0, 0, cv.width * f, cv.height * f); }
    shX = G.shake ? rand(-G.shake, G.shake) : 0; shY = G.shake ? rand(-G.shake, G.shake) : 0;
    const { o, v0, v1 } = offsets();
    worldT(0); drawAmbient(G.arena.theme);
    if (isLava()) drawLava(v0, v1);
    if (G.hand) drawHand();
    for (const off of o) {
      worldT(off); drawEntities(off, v0, v1);
      if (off === 0) { drawBolts(); }
    }
    // floor fill below the world on tall screens
    const floorPlat = G.plats.find((p) => p.floor);
    worldT(0);
    const below = (vh - oy) / sc;
    if (floorPlat && below > FLOOR + 96) { const col = { grass: "#4a2f1f", pumpkin: "#2b1b16", cloud: "#c5a3ff", crystal: "#15122b", stone: "#343a40", ice: "#4dabf7", rainbow: "#2b0f5c" }[floorPlat.type] || "#222"; ctx.fillStyle = col; ctx.fillRect(v0 - 10, FLOOR + 96, v1 - v0 + 20, below - FLOOR - 90); }
    for (const off of o) { worldT(off); drawParts(); }
    worldT(0); drawPops();
    if (retro) {
      ctx = mainCtx; dpr = realDpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(lowCv, 0, 0, cv.width, cv.height); ctx.imageSmoothingEnabled = true;
      // CRT scanlines, one dark line per blown-up pixel row
      const step = Math.max(2, Math.round(1 / f));
      if (!scanPat || scanPat.step !== step) { const pc = document.createElement("canvas"); pc.width = 2; pc.height = step; const px = pc.getContext("2d"); px.fillStyle = "rgba(0,0,0,.22)"; px.fillRect(0, step - Math.max(1, Math.round(step / 3)), 2, Math.max(1, Math.round(step / 3))); scanPat = ctx.createPattern(pc, "repeat"); scanPat.step = step; }
      ctx.fillStyle = scanPat; ctx.fillRect(0, 0, cv.width, cv.height);
    }
    if (G.screen !== "title" && G.screen !== "menu") drawHud();
    drawBanner();
    if (G.flash > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = G.flash / 14; ctx.fillStyle = G.flashCol; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }
    worldT(0); drawScreens();
    drawTouch(touchLayout());
  }

  // ---------- loop ----------
  let last = performance.now(), acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 16.6667; last = now; if (dt > 5) dt = 5; acc += dt;
    let n = 0; while (acc >= 1 && n < 4) { step(); acc -= 1; n++; } if (n >= 4) acc = 0;
    try { render(); } catch (e) { console.error(e); }
  }
  startDemo();
  window.unicornJoustGame = { G, S, getState: () => ({ screen: G.screen }), _t: { startGame, startArena, startDemo, step, render, humans } };
  const go = () => requestAnimationFrame((t) => { last = t; frame(t); });
  if (document.fonts && document.fonts.load) Promise.race([document.fonts.load('700 40px "Fredoka"'), new Promise((r) => setTimeout(r, 1500))]).then(go, go); else go();
})();
