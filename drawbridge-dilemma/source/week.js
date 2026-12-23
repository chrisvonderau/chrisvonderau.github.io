/* ===== the week: seven shifts, story beats ===== */
const SHIPS = {
  kayak: { name: 'Rowboat', req: 0, len: 5, beam: 2, v: 2.6, pts: 0, icon: '🛶' }, runabout: { name: 'Speedboat', req: 0, len: 8, beam: 3.4, v: 7, pts: 0, icon: '🚤' },
  sail: { name: 'Sailboat', req: 0.4, len: 13, beam: 6, v: 5.6, pts: 50, icon: '⛵', pat: 24 }, tug: { name: 'Crane barge', req: 0.7, len: 36, beam: 9, v: 6.8, pts: 100, icon: '🏗️', pat: 20 },
  cargo: { name: 'Cargo ship', req: 1, len: 50, beam: 13, v: 9, pts: 150, icon: '🚢', pat: 18 }, cruise: { name: 'Cruise ship', req: 1, len: 64, beam: 15, v: 8.4, pts: 250, icon: '🛳️', pat: 26 },
  duck: { name: 'Giant rubber duck', req: 0.55, len: 34, beam: 12, v: 7.6, pts: 125, icon: '🦆', pat: 99, noradio: 1, fixed: 'Sir Quacks-a-Lot' }, pirate: { name: 'Pirate party ship', req: 0.85, len: 38, beam: 13, v: 7, pts: 175, icon: '🏴‍☠️', pat: 26, fixed: 'The Jolly Refund' },
  ghost: { name: '???', req: 1, len: 36, beam: 14, v: 7, pts: 500, icon: '👻', pat: 999, noradio: 1, fixed: 'Unlisted vessel' }, runaway: { name: 'Runaway freighter', req: 1, len: 50, beam: 13, v: 12, pts: 600, icon: '🚨', pat: 999, noradio: 1, fixed: 'No One Aboard' }
};
const SHIFTS = [
  { day: 'MON', name: 'First Day', pal: 'morning', music: 'mon', len: 125, carRate: 0.32, shipGap: [15, 20], types: { sail: 6, tug: 3 }, small: 8, warn: 15, amb: 1, fly: 0, tip: 'Hold LIFT until the tower light is green. Then LOWER.', intro: ['j1', 'p1', 'd1a', 'd1b'], outro: 'd1e',
    beats: [[0.5, () => { G.noShips = true; const s = spawnShip('sail', 1, { eta: 19 }); s.name = 'Knot Guilty'; VO.story(['d1c']); s.onPass = () => { VO.story(['d1d']); G.noShips = false; G.shipT = 9; }; }], [34, () => { G.noShips = false; }], [58, () => { VO.say(CHARS[G.char].v[1]); }]] },
  { day: 'TUE', name: 'Tall Boats, Short Tempers', pal: 'midday', music: 'tue', len: 135, carRate: 0.32, shipGap: [18, 25], types: { sail: 4, tug: 4, cargo: 2 }, small: 8, warn: 14, amb: 1, fly: 1, event: 'regatta', at: 62, tip: 'RADIO asks a captain to wait. Hold one, let the next catch up, lift once: DOUBLE LIFT.', intro: ['j2', 'd2a'], outro: 'p2', beats: [[104, () => spawnShip('duck', 1)]] },
  { day: 'WED', name: 'The Future Arrives', pal: 'evening', music: 'wed', len: 140, carRate: 0.4, shipGap: [18, 24], types: { sail: 3, tug: 3, cargo: 3 }, small: 9, warn: 13, amb: 2, fly: 2, event: 'stuck', at: 40, tip: 'Start lowering the instant a ship is clear for a QUICK DROP bonus.', intro: ['j3', 'd3a', 'p3', 'v3', 'v3b'], outro: 'dend', beats: [[86, () => spawnShip('duck', 1)]] },
  { day: 'THU', name: 'Something in the Fog', pal: 'fog', music: 'thu', len: 140, carRate: 0.32, shipGap: [17, 23], types: { sail: 3, tug: 3, cargo: 3 }, small: 6, warn: 9, amb: 1, fog: true, fly: 3, tip: 'Radar is short in fog. Listen for the horns.', intro: ['j4', 'd4a'], outro: 'dend',
    beats: [[58, () => { const s = spawnShip('ghost', 1, { eta: 25 }); VO.story(['d4b']); s.onPass = () => VO.story(['d4c']); }]] },
  { day: 'FRI', name: 'Fired by Friday', pal: 'festival', music: 'fri', len: 150, carRate: 0.4, shipGap: [19, 25], types: { sail: 4, tug: 3, cargo: 2 }, small: 9, warn: 13, amb: 2, fly: 4, event: 'festival', at: 22, tip: 'If the robot grabs the controls, HOLD LIFT until it lets go.', intro: ['j5', 'p5', 'd5a'], outro: 'd5c', outro2: 'p5b',
    beats: [[52, () => spawnShip('pirate', 1)], [84, () => { spawnShip('sail', 1, { eta: 21 }); }], [90, () => { VO.story(['v5', 'a5', 'd5b']); }], [93, () => robot()], [118, () => spawnShip('pirate', -1)], [124, () => { VO.say('a5b'); robot(); }]] },
  { day: 'SAT', name: 'Fireworks & the Dream', pal: 'night', music: 'sat', len: 150, carRate: 0.36, shipGap: [17, 23], types: { sail: 3, tug: 3, cargo: 4 }, small: 5, warn: 12, amb: 2, fly: 5, event: 'fireworks', tip: 'Drivers slow down to watch the fireworks. Give them time.', intro: ['j6', 'd6a', 'p6'], outro: 'dend',
    beats: [[42, () => { G.shipT = Math.max(G.shipT, 14); const s = spawnShip('cruise', 1, { eta: 26 }); VO.story(['d6b']); s.onPass = () => VO.story(['d6c']); }], [96, () => spawnShip('duck', -1)], [112, () => spawnShip('cruise', -1, { eta: 25 })]] },
  { day: 'SUN', name: 'Hurricane Bernice', pal: 'storm', music: 'sun', len: 175, carRate: 0.42, shipGap: [16, 21], types: { sail: 4, tug: 4, cargo: 3 }, small: 10, warn: 11, amb: 2, fog: false, rain: true, wind: true, fly: 6, tip: 'Get everybody home.', intro: ['j7', 'd7a', 'a7', 'v7'], outro: null,
    beats: [[8, () => { VO.story(['d7b']); G.surge = 34; }], [62, () => { G.crank = { n: 0, t: 38 }; Snd.play('clunk', 1); Snd.thunder(); W3.flash = 1; banner('POWER OUT!', 'Tap LIFT fast to crank it by hand', 3.2); VO.story(['d7c']); }], [100, () => { G.crank = null; banner('POWER IS BACK!', '', 1.8); Snd.ready(); }], [126, () => { G.noShips = true; VO.story(['d7d']); }], [134, () => { banner('RUNAWAY FREIGHTER!', 'Clear the bridge and lift all the way', 3.2); const s = spawnShip('runaway', 1, { eta: 24 }); s.onPass = () => { G.shiftLeft = Math.min(G.shiftLeft, 5); banner('YOU DID IT!', 'Everybody is home', 3); Snd.chime(); }; }]] }
];
const ENDPAL = ['morning', 'midday', 'festival', 'evening', 'night', 'fog', 'storm'], ENDSHIFT = { day: '∞', name: 'Endless', pal: 'morning', music: 'endless', len: 9e9, carRate: 0.34, shipGap: [16, 22], types: { sail: 4, tug: 3, cargo: 3, duck: 1, pirate: 1 }, small: 8, warn: 13, amb: 1, fly: 4, intro: [], beats: [] };
const VSROUNDS = [0, 1, 4, 5];
const G = {
  kind: store.get('kind', 'story'), mode: store.get('mode', 'solo'), diff: store.get('diff', 'easy'), ai: store.get('ai', 'steady'), char: store.get('char', 'chris'), char2: store.get('char2', 'susan'),
  state: 'loading', demo: true, shiftIdx: 0, endless: false, t: 0, time: 0, endT: 0, spans: [], lanes: [], ships: [], fx: [], texts: [], players: [], upg: {}, sid: 0, pal: 'morning', fog: 0, rain: false, event: null, shake: 0, slow: 0, waveCd: [0, 0], quotes: [], stats: null, over: false, ambTimes: [], gull: null, beats: [], intro: false, introT: 0
};
const SH = () => G.endless ? ENDSHIFT : twoSpan() ? SHIFTS[VSROUNDS[Math.min(3, G.shiftIdx)]] : SHIFTS[Math.min(6, G.shiftIdx)];
const numShifts = () => twoSpan() ? 4 : 7;
function robot() { if (G.over) return; const sp0 = G.spans[0]; if (sp0.stuck > 0 || G.ships.some(s => s.req > 0 && !s.passed[0] && !s.gone && shipETA(s, sp0) < 7)) { G.beats.unshift([G.t + 0.6, robot]); return; } const n = { easy: 1.3, normal: 2, hard: 2.6 }[G.diff]; G.robot = { t: 20, hold: 0, need: n }; banner('AUTOLIFT HAS CONTROL', 'HOLD LIFT to take it back', 2.6); Snd.tone(220, 0.5, 'square', 0.1, { to: 110, lp: 900 }); if (pads[0]) Snd.rumble(pads[0], 1, 500); }
function newRun(demo, idx = 0, endless = false) {
  G.demo = !!demo; G.players = [newPlayer(), newPlayer()]; G.over = false; G.endT = 0; G.finale = false; G.crashCam = null; if (demo) G.upg = {};
  G.runStats = { cars: 0, ships: 0, angry: 0, scrapes: 0 }; startShift(idx, endless);
}
function startShift(i, endless = false) {
  G.shiftIdx = i; G.endless = endless; G.ambNext = rand(25, 35); const S = SH();
  G.pal = G.demo && !endless ? ['morning', 'evening', 'night', 'festival'][i % 4] : S.pal; G.fog = S.fog ? 1 : 0; G.rain = !!S.rain; G.wind = !!S.wind; G.t = 0; G.shiftLen = twoSpan() ? 100 : S.len; G.shiftLeft = G.demo ? 60 : G.shiftLen;
  G.ships = []; G.fx = []; G.texts = []; G.quotes = []; G.gull = null; G.waveCd = [0, 0]; G.robot = null; G.crank = null; G.noShips = false; G.freshUsed = false; G.slow = 0; G.surge = 0; G.boltT = 4;
  G.stats = { cars: 0, ships: 0, angry: 0, near: 0, scrapes: 0, amb: 0, ambLost: 0 }; G.players.forEach(p => { p.shiftScore = 0; p.combo = 0; p.maxCombo = 0; });
  if (twoSpan()) { G.spans = [mkSpan(0, DB, 0), mkSpan(1, DB2, 1)]; G.lanes = [mkLane(0, 1, 0, 0), mkLane(1, -1, 0, 1)]; } else { G.spans = [mkSpan(0, DB, 0)]; G.lanes = [mkLane(0, 1, -2.4, 0), mkLane(0, -1, 2.4, 0)]; }
  G.lanes.forEach(L => { for (let k = 0; k < 5; k++) { const c = mkCar(L); c.p = -ROAD_END + 30 + k * 44 + rand(0, 10); c.v = c.vmax; if (c.p > STOP_P) c.committed = true; L.cars.unshift(c); } L.cars.sort((a, b) => b.p - a.p); });
  G.shipT = 5; G.smallT = rand(2, 6); G.regatta = null; G.cruiseAt = -1; G.event = G.demo || twoSpan() ? null : S.event || null; G.eventAt = S.at || 20; G.eventFired = false;
  G.ambTimes = []; for (let k = 0; k < S.amb; k++) G.ambTimes.push(rand(24, G.shiftLen - 40)); G.beats = G.demo || twoSpan() ? [] : S.beats.slice(); G.intro = false;
  if (!G.demo) {
    $('skip').onclick = () => { wake(); skipIntro(); };
    Snd.weather(G.rain ? 0.6 : 0, G.wind ? 0.55 : 0); Snd.music(S.music); VO.clear();
    if (!twoSpan() && !G.endless) { G.intro = true; G.introT = 0; $('hud').classList.add('quiet'); show('skip', true); dayCard(S); VO.story(S.intro.concat(i === 0 && CHARS[G.char].v[0] ? [CHARS[G.char].v[0]] : []), () => { if (G.intro) endIntro(); }); }
    else { banner(G.endless ? 'ENDLESS SHIFT' : 'ROUND ' + (i + 1), G.endless ? 'How long can you last?' : 'Most points wins', 2.6); }
  }
}
function dayCard(S) { const e = $('dayCard'); e.innerHTML = '<span>' + { MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday', FRI: 'Friday', SAT: 'Saturday', SUN: 'Sunday' }[S.day] + '</span><b>' + S.name + '</b>'; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
function skipIntro() { if (!G.intro) return; Snd.click(); VO.clear(); endIntro(); }
function endIntro() { G.intro = false; $('hud').classList.remove('quiet'); show('skip', false); $('dayCard').classList.remove('go'); banner('GO!', SH().tip || '', 3.4); Snd.ready(); }
const EVENT_TEXT = { festival: ['Festival traffic!'], regatta: ['A regatta is sailing in'], stuck: ['Watch the old lift motor'], cruise: ['A cruise ship is visiting'], duck: ['Giant duck inbound'], pirate: ['Party pirates ahead'], fireworks: ['Fireworks tonight'] };
const DJ = { good: 'jg', meh: 'jm', bad: 'jb' };
/* ---------- messages ---------- */
let bannerT = 0, subT = 0, toastT = 0;
function banner(t, s, dur = 2.2) { if (G.demo && !G.finale) return; const b = $('banner'); b.innerHTML = t + (s ? '<small>' + s + '</small>' : ''); b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); b.style.opacity = 1; bannerT = dur; }
function showSub(who, text, id, dur) { const e = $('sub'); const f = id && face(id); e.innerHTML = (f ? '<div class="pf">' + f + '</div>' : '') + '<div class="tx"><b>' + who + '</b><span>' + text + '</span></div>'; e.classList.add('on', 'talk'); subT = dur || 3; }
function hideSub() { $('sub').classList.remove('on', 'talk'); subT = 0; }
function say(who, text, dur = 3.5, id) { if (G.demo || G.intro) return; VO.text(who, text, dur, id); }
function toast(t, dur = 2.2) { const e = $('toast'); e.textContent = t; e.style.opacity = 1; toastT = dur; }
function floatText(x, e, d, text, color = '#ffe3a3', size = 1) { G.texts.push({ x, e, d, text, color, t: 0, life: 1.7, size }); }
function quote(q) { if (!G.demo) G.quotes.push(q); }
function confetti(n = 160) { for (let i = 0; i < n; i++) { const c = pick([[1, .8, .2], [.3, .8, 1], [1, .35, .4], [.4, 1, .5], [1, 1, 1]]); G.fx.push({ k: 'conf', x: rand(-50, 50), e: rand(40, 75), d: rand(80, 140), vx: rand(-5, 5), ve: rand(-3, 6), vd: rand(-3, 3), t: 0, life: rand(3, 6), rgb: c }); } }
