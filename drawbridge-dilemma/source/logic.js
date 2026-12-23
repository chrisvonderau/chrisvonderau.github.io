/* ===== world: constants, rules, simulation, AI ===== */
const DB = 120, DB2 = 134, CAMY = 26, DECK = 8, LIFT = 28, SPAN_HALF = 16, TOWER_W = 4.5;
const GATE_X = 27, STOP_P = -GATE_X - 3, WATER_HALF = 74, ROAD_END = 210, ROAD_HW = 5;
const TOWER_TOP = DECK + LIFT + 12, SPAN_BOT = DECK - 1.8;

const DIFF = {
  easy: { pat: 1.3, cap: 1.45, strikes: Infinity, scrape: 150, dens: 0.8, amb: 44, label: 'Easy' },
  normal: { pat: 0.82, cap: 1, strikes: 3, scrape: 250, dens: 1, amb: 36, label: 'Normal' },
  hard: { pat: 0.72, cap: 0.8, strikes: 1, scrape: 300, dens: 1.15, amb: 30, label: 'Hard' }
};
const shipTop = req => SPAN_BOT + req * LIFT - 0.7;
const UPGRADES = [
  { id: 'motor', name: 'Turbo Lift Motor', desc: 'Span lifts and lowers 25% faster', icon: '⚙️', max: 2 },
  { id: 'radar', name: 'Long-Range Radar', desc: 'Ships show on radar 50% sooner, even in fog', icon: '📡', max: 1 },
  { id: 'coffee', name: 'Free Coffee Cart', desc: 'Drivers wait 25% longer before giving up', icon: '☕', max: 2 },
  { id: 'smooth', name: 'Smooth-Talking Radio', desc: 'Captains will hold 40% longer', icon: '🎙️', max: 2 },
  { id: 'gates', name: 'Quick Gates', desc: 'Gates swing twice as fast and cars launch quicker', icon: '🚧', max: 1 },
  { id: 'mega', name: 'Bigger Megaphone', desc: 'Wave recharges twice as fast and calms more', icon: '📣', max: 1 },
  { id: 'hull', name: 'Fender Bumpers', desc: 'One more scrape allowed (Easy: scrapes cost half)', icon: '🛟', max: 2 },
  { id: 'tips', name: 'Toll-Free Tips', desc: 'Cars and trucks are worth +5 points', icon: '💵', max: 2 }
];
const CAR_COLORS = ['#b8202a', '#1f4e8c', '#e8e4da', '#2b2b2e', '#8a8f96', '#c96a1b', '#2f6b3b', '#d6b33a', '#6a2c6e', '#3d8fb0', '#f2f2f2', '#7b1d1d'];
const Q = {
  wait: ["I'm late for work AGAIN.", 'I can see my house from here.', 'My GPS said 4 minutes. FOUR.', 'Is that boat paying for my coffee?', "I'm gonna miss my 341 meeting!", 'My ice cream is soup now.', 'Should have taken the Isabel Holmes.', 'Just build a tunnel!', 'I left the stove on. Probably.', 'This bridge owes me three years of my life.', 'Honk if you love waiting.', 'Every. Single. Morning.', 'Is that a sailboat? For ONE guy?', "My dog's judging me.", 'I named this car after my patience. Both are gone.', "Tell the boat I'm in a hurry too."],
  angry: ['Fine! I\'ll take the ferry!', 'I\'m writing a strongly worded Yelp review!', 'Turning around. This is my life now.', 'You raised it on PURPOSE!', 'I\'m moving to Leland.', 'Forget it, I\'m working from home!', 'Bridge: 1, Me: 0.', 'I want to speak to the river\'s manager!'],
  hold: ['Do you know how much this ship costs per minute?!', "I've got 4,000 bananas going soft back here!", 'My crew is starting a mutiny. Over.', 'This is the captain. I am NOT amused.', 'We could have swum there by now.', "I'm billing you for the fuel. Over.", 'Holding. Grumpily. Over.', "Copy, bridge. I'll just float here, then."],
  ack: ['Copy that, bridge. Holding. Over.', 'Roger, easing off. Make it quick.', 'Holding position. Tick tock, bridge.', 'Fine. Holding. But I\'m not happy about it.'],
  go: ['Much obliged, bridge!', 'About time! Full ahead!', 'Thank you kindly. Here we come.', 'Now THAT\'s service. Over.'],
  cant: ["Negative! I can't stop this thing on a dime!", 'Too late, bridge! We are COMMITTED!', 'You want me to stop THIS? Physics says no.'],
  defy: ["That's it. We're coming through!", 'Patience expired. Full speed ahead!', 'I waited long enough. Get that span UP!'],
  thanks: ['Smooth lift, bridge!', 'Clean pass. Nice work up there.', 'Not a scratch. Beautiful.'],
  scrape: ['WHAT WAS THAT?!', 'You scraped my mast!', "That's coming out of YOUR paycheck!", 'My insurance agent just felt that.'],
  tourist: ['Uh, hi bridge, which way to the battleship?', 'Is this the way to Wrightsville Beach?', 'Do you guys have a bathroom?', 'Can you take our picture when we go under?'],
  amb: ['Coming through! Emergency!', 'Patient on board, make a hole!']
};
const SHIP_NAMES = ['Automatic Stay', 'Fresh Start', 'Chapter Thirteen', 'Lazy Susan', 'Miss Demeanor', 'Knot Guilty', 'Reel Estate', 'Sea-Section', 'Nauti Buoy', 'Shore Thing', 'Cape Fear Factor', 'Means Test', 'Discharge', 'Unsinkable II', 'Port Authority', 'Aquaholic', 'Dolly Mae', 'Sir Reel', 'Bow Tide', 'Pier Pressure', 'Current Affairs', 'Hull Raiser', 'Wilmington Belle'];
const CAPTAINS = ['Capt. Marge', 'Capt. Bubba', 'Capt. Lou', 'Capt. Pearl', 'Capt. Duke', 'Capt. Earl', 'Capt. Dottie', 'Capt. Ray', 'Capt. Hank', 'Capt. Birdie'];
const RANKS = [[0, 'Professional Traffic Jammer'], [600, 'Gate Flapper'], [1500, 'Span Apprentice'], [3000, 'Seasoned Lift Operator'], [5500, 'Certified Bridge Whisperer'], [9000, 'Legend of the Cape Fear']];
const AISK = { relaxed: { margin: -0.3, hold: false }, steady: { margin: 0.9, hold: true }, ruthless: { margin: 0.45, hold: true } };

const twoSpan = () => G.mode === 'vs' || G.mode === 'vsai';
const humans = () => (G.mode === 'coop' || G.mode === 'vs') ? 2 : 1;
const perk = id => !G.demo && !twoSpan() && (G.char === id || ((G.mode === 'coop' || G.mode === 'coopai') && G.char2 === id));
const liftTime = () => 2.6 / (1 + 0.25 * (G.upg.motor || 0) + (perk('dottie') ? 0.25 : 0));
const gateSpeed = () => (G.upg.gates ? 3.4 : 1.7);
const bow = s => s.d + s.dir * s.len / 2, stern = s => s.d - s.dir * s.len / 2;
const strikesAllowed = () => G.diff === 'easy' ? (G.endless ? 5 + (G.upg.hull || 0) : Infinity) : DIFF[G.diff].strikes + (G.upg.hull || 0);

function newPlayer() { return { score: 0, combo: 0, maxCombo: 0, strikes: 0, shiftScore: 0, best: 0 }; }
function mult(P) { return Math.min(5, 1 + Math.floor(P.combo / 8)); }

function mkSpan(i, d, owner) { return { i, d, owner, h: 0, vel: 0, raiseReq: false, lowering: false, gateA: 0, stuck: 0, hist: [], histT: 0, bellT: 0, wasMoving: false, ai: false }; }
function mkLane(span, dir, dOff, owner) { return { span, dir, dOff, owner, cars: [], next: rand(0.5, 2), ambQ: [] }; }
function mkCar(L, type) {
  if (!type) { const r = Math.random(); type = r < 0.14 ? 'truck' : r < 0.32 ? 'pickup' : r < 0.42 ? 'van' : 'car'; }
  const len = { car: 4.6, pickup: 5.4, truck: 8.2, van: 5.0, ambulance: 6.6 }[type];
  const pm = 40 * DIFF[G.diff].pat * (1 + 0.25 * (G.upg.coffee || 0)) * (perk('mo') ? 1.3 : 1) * rand(0.85, 1.15);
  return { lane: L, type, len, p: -ROAD_END, v: 12, vmax: type === 'truck' ? 14 : rand(15, 18.5), color: type === 'ambulance' ? '#f4f4f0' : type === 'truck' ? pick(['#e8e4da', '#d9d2c3', '#c33a2b', '#f0c419']) : pick(CAR_COLORS),
    pat: pm, patMax: pm, committed: false, state: 'go', a: 1, dog: type === 'car' && Math.random() < 0.12, bubble: null, scored: false, aside: 0,
    deadline: type === 'ambulance' ? DIFF[G.diff].amb : 0, sandwich: type === 'car' && Math.random() < 0.08, wob: rand(0, 6) };
}

/* ---------- scoring ---------- */
function award(pi, base, x, e, d, label, useCombo = true) {
  if (G.demo || G.over) return; const P = G.players[pi]; const m = useCombo ? mult(P) : 1, pts = Math.round(base * m);
  P.score += pts; P.shiftScore += pts; if (useCombo) { P.combo++; if (P.combo > P.maxCombo) P.maxCombo = P.combo; if (!G.demo) Snd.tick(P.combo % 24); if (P.combo % 8 === 0 && P.combo <= 32) { banner('COMBO ×' + mult(P), '', 1.1); Snd.ready(); } }
  floatText(x, e, d, '+' + pts + (label ? ' ' + label : '') + (m > 1 ? ' ×' + m : ''), pts >= 100 ? '#ffd27a' : '#e9ffd8', pts >= 100 ? 1.3 : 1);
}
function penalty(pi, pts, x, e, d, label) {
  if (G.demo || G.over) return; const P = G.players[pi]; P.score = Math.max(0, P.score - pts); P.shiftScore -= pts; P.combo = 0;
  floatText(x, e, d, '−' + pts + (label ? ' ' + label : ''), '#ff8a7a', 1.2);
}
const scorer = owner => twoSpan() ? owner : 0;

/* ---------- span ---------- */
function gateOpen(sp) { return sp.h <= 0 && !sp.raiseReq && !sp.lowering && sp.gateA < 0.04; }
function spanClear(sp) {
  for (const L of G.lanes) { if (L.span !== sp.i) continue; for (const c of L.cars) { if (c.state === 'angry' || !c.committed) continue; const b = c.p - c.len / 2; if (b < SPAN_HALF + TOWER_W + 1) return false; } }
  return true;
}
function updateSpan(sp, inp, dt) {
  const rate = 1 / liftTime();
  if (G.robot && !sp.ai && !G.demo) { const r = G.robot; r.t -= dt; if (inp.lift > 0.05) r.hold += dt; else r.hold = Math.max(0, r.hold - dt * 0.5); if (r.hold > r.need || r.t <= 0) { G.robot = null; toast('You have the controls!'); Snd.ready(); banner('MANUAL OVERRIDE', 'The bridge is yours again', 1.8); VO.story(['a5c', 'v5b']); sp.lowering = false; pads.forEach(p => Snd.rumble(p, 0.6, 250)); } else { inp = { lift: 0, lowerPress: sp.h > 0 }; sp.jolt = 0.1; } }
  if (G.crank && !sp.ai && !G.demo) { if (inp.liftPress) { G.crank.n++; sp.crankV = Math.min(1.25, (sp.crankV || 0) + 0.42); Snd.play('thud', 0.5, { rate: 0.8 + Math.random() * 0.2 }); pads.forEach(p => Snd.rumble(p, 0.35, 90)); } sp.crankV = Math.max(0, (sp.crankV || 0) - dt * 1.1); const base = G.diff === 'easy' ? 0.5 : G.diff === 'normal' ? 0.25 : 0; const v = Math.max(sp.crankV, inp.lift > 0.05 ? base : 0); if (v > 0.03) inp = Object.assign({}, inp, { lift: Math.max(0.12, v) }); }
  if (inp.lift > 0.05) { if (!sp.raiseReq && sp.h <= 0 && !G.demo) Snd.gateClick(); sp.raiseReq = true; sp.lowering = false; }
  if (inp.lowerPress && (sp.h > 0 || sp.raiseReq) && !sp.lowering) { sp.lowering = true; if (!G.demo && !sp.ai && sp.clearT !== undefined && G.time - sp.clearT < 1.6 && sp.liftN) { sp.clearT = undefined; award(scorer(sp.owner), 40, 0, DECK + sp.h * LIFT + 9, sp.d, 'QUICK DROP', false); } }
  if (sp.stuck > 0 && inp.liftPress) { sp.stuck -= 0.55; sp.jolt = 0.25; if (!G.demo) Snd.gateClick(); }
  const gt = (sp.raiseReq || sp.h > 0) ? 1 : 0; const pg = sp.gateA;
  if (gt > sp.gateA) sp.gateA = Math.min(1, sp.gateA + dt * gateSpeed()); else if (gt < sp.gateA) sp.gateA = Math.max(0, sp.gateA - dt * gateSpeed());
  let tv = 0; sp.waiting = false;
  if (sp.stuck > 0) { sp.stuck -= dt; tv = 0; if (sp.stuck <= 0) { sp.stuck = 0; if (!G.demo) { toast('Motor unjammed!'); Snd.clank(); } } }
  else if (sp.lowering) tv = -rate;
  else if (inp.lift > 0.05 && sp.raiseReq) {
    if (sp.gateA >= 0.98 && (sp.h > 0 || spanClear(sp))) tv = rate * clamp(inp.lift, G.crank ? 0.1 : 0.25, 1); else sp.waiting = true;
  }
  // jam event: trigger on first real lift of the shift after 20s
  if (G.event === 'stuck' && !G.eventFired && G.t > (G.eventAt || 20) && tv > 0 && sp.h > 0.05 && !G.demo) {
    G.eventFired = true; sp.stuck = G.diff === 'easy' ? 3 : 4.5; tv = 0; sp.vel = 0;
    banner('MOTOR JAMMED!', (sp.ai ? 'Hang on...' : 'Tap LIFT fast to kick it loose'), 2.5); Snd.play('clunk', 1); G.shake = 0.5; if (!twoSpan() && !G.endless) VO.story(['d3b', 'v6']);
  }
  const acc = rate * 5;
  sp.vel = sp.vel < tv ? Math.min(tv, sp.vel + acc * dt) : Math.max(tv, sp.vel - acc * dt);
  sp.h += sp.vel * dt;
  if (sp.h >= 1) { sp.h = 1; if (sp.vel > 0 && !G.demo) Snd.play('thud', 0.5); sp.vel = 0; }
  if (sp.h <= 0) {
    sp.h = 0;
    if (sp.lowering) { sp.lowering = false; sp.raiseReq = false; if (sp.vel < -0.05 && !G.demo) { Snd.clank(); G.shake = Math.max(G.shake, 0.12); } sp.vel = 0; sp.liftN = 0; sp.clearT = undefined; }
  }
  const moving = Math.abs(sp.vel) > 0.01 || (sp.gateA > 0.02 && sp.gateA < 0.98);
  sp.moving = moving;
  if (pg < 0.02 && sp.gateA >= 0.02 || pg > 0.98 && sp.gateA <= 0.98) { if (!G.demo) Snd.gateClick(); }
  sp.histT += dt; if (sp.histT >= 0.1) { sp.histT = 0; sp.hist.push(sp.h); if (sp.hist.length > 30) sp.hist.shift(); }
  if (sp.jolt) sp.jolt = Math.max(0, sp.jolt - dt);
  sp.nextReq = nextReqFor(sp); const rdy = sp.nextReq > 0 && sp.h >= sp.nextReq - 0.004;
  if (rdy && !sp.wasReady && sp.vel > 0 && sp.nextReq < 1 && !sp.ai && !G.demo) Snd.ready();
  sp.wasReady = rdy;
}
function nextReqFor(sp) {
  let best = 0, be = 60;
  for (const s of G.ships) { if (s.req <= 0 || s.gone || s.passed[sp.i]) continue; const e = shipETA(s, sp); if (e < be) { be = e; best = s.req; } }
  return best;
}
function spanLabel(sp) {
  if (sp.stuck > 0) return ['JAMMED! TAP LIFT', '#ff6a5a'];
  if (sp.lowering) return ['LOWERING ' + Math.round(sp.h * 100) + '%', '#8fd3ff'];
  if (sp.h <= 0 && !sp.raiseReq) return ['OPEN TO TRAFFIC', '#7ddc7a'];
  if (sp.h <= 0 && sp.waiting) return [sp.gateA < 0.98 ? 'GATES CLOSING' : 'WAITING FOR CARS TO CLEAR', '#ffd27a'];
  if (sp.h <= 0) return ['GATES CLOSED', '#ffd27a'];
  if (Math.abs(sp.vel) > 0.01) return ['RAISING ' + Math.round(sp.h * 100) + '%', '#ffb36b'];
  return ['HOLDING AT ' + Math.round(sp.h * 100) + '%', '#ffb36b'];
}

/* ---------- traffic ---------- */
function updateLanes(dt) {
  const S = SH(), rateBase = S.carRate * DIFF[G.diff].dens * (G.surge > 0 ? 1.8 : 1) * (G.endless ? 1 + G.endT / 240 : 1);
  if (G.surge > 0) G.surge -= dt;
  const rubber = G.event === 'fireworks' && G.t > 15;
  for (const L of G.lanes) {
    const sp = G.spans[L.span], open = gateOpen(sp), cs = L.cars;
    L.next -= dt;
    if (L.next <= 0) {
      const last = cs[cs.length - 1];
      if ((!last || last.p - last.len > -ROAD_END + 4) && cs.length < 17) { const c = mkCar(L, L.ambQ.length ? L.ambQ.shift() : null); if (last) c.v = Math.min(c.v, last.v + 2); cs.push(c); c.lane = L; if (c.type === 'ambulance' && !G.demo) { if (!VO.say('damb', { gap: 5 })) say('Dispatch', pick(Q.amb), 3, 'doris'); Snd.setSiren(true); } }
      L.next = -Math.log(1 - Math.random()) / rateBase + 0.35;
    }
    for (let k = 0; k < cs.length; k++) {
      const c = cs[k];
      if (c.state === 'angry') { c.a -= dt * 0.9; c.lift = (c.lift || 0) + dt * 2; continue; }
      if (c.aside > 0) c.aside -= dt;
      let target = c.vmax * (rubber ? 0.72 : 1);
      let limit = Infinity;
      for (let j = k - 1; j >= 0; j--) { const o = cs[j]; if (o.state === 'angry' || o.aside > 0 && c.type === 'ambulance') continue; limit = (o.p - o.len / 2) - (c.p + c.len / 2) - 2.2; break; }
      if (!c.committed) {
        const front = c.p + c.len / 2, dist = STOP_P - front;
        if (dist <= 0.05) { if (open) c.committed = true; else limit = Math.min(limit, dist); }
        else if (!open) { if (sp.raiseReq && sp.h <= 0 && c.v * c.v / 40 > dist && dist < 6) c.committed = true; else limit = Math.min(limit, dist - 0.05); }
      }
      const vT = Math.min(target, Math.sqrt(2 * 9 * Math.max(0, limit - 0.15)));
      const acc = (G.rain ? 7.5 : 9.5) * (G.upg.gates ? 1.3 : 1);
      if (c.v < vT) c.v = Math.min(vT, c.v + acc * dt); else c.v = Math.max(vT, c.v - 30 * dt);
      if (limit < 0.05) c.v = 0;
      c.p += c.v * dt;
      c.brake = c.v < vT - 0.1 || c.v < 0.5;
      // patience
      if (c.type === 'ambulance') {
        if (!c.scored) { c.deadline -= dt; if (c.deadline <= 0) { c.state = 'angry'; c.a = 1; G.stats.ambLost++; penalty(scorer(L.owner), 100, laneX(L, c.p), DECK + 3, sp.d + L.dOff, 'ambulance detoured'); say('Dispatch', 'The ambulance had to go the long way around. Not great.', 3, 'doris'); } }
      } else if (!c.committed && c.v < 1.5 && c.p > -ROAD_END + 3) {
        c.pat -= dt * (rubber ? 0.65 : 1);
        if (c.pat < c.patMax * 0.45 && !c.bubble && Math.random() < dt * 0.12) { const v = !G.demo && !G.intro && Snd.gap('dv', 11) ? pick(['w1', 'w2', 'w3', 'w5', 'x2', 'x3', 'x5']) : null; if (v && VO.say(v, { gap: 60 })) c.bubble = { text: LINES[v].text, t: 3.2 }; else c.bubble = { text: pick(Q.wait), t: 3.2 }; if (!G.demo && Math.random() < 0.5) Snd.honks(); }
        if (c.pat <= 0) {
          c.state = 'angry'; c.a = 1; let q = pick(Q.angry); { const v = pick(['w4', 'x1']); if (!G.demo && VO.say(v, { gap: 45 })) q = LINES[v].text; } c.bubble = { text: q, t: 2.6, angry: true }; quote('“' + q + '”, a driver');
          G.stats.angry++; if (G.runStats) G.runStats.angry++;
          penalty(scorer(L.owner), 25, laneX(L, c.p), DECK + 3, sp.d + L.dOff, 'angry driver');
          if (!G.demo) Snd.angry();
        }
      }
      if (c.bubble) { c.bubble.t -= dt; if (c.bubble.t <= 0) c.bubble = null; }
      if (!c.scored && c.p > GATE_X + 4) {
        c.scored = true;
        if (c.type === 'ambulance') { award(scorer(L.owner), 75, laneX(L, c.p), DECK + 3, sp.d + L.dOff, 'lifesaver!'); G.stats.amb++; VO.say('damb2', { gap: 5 }); }
        else { const base = (c.type === 'truck' ? 15 : 10) + 5 * (G.upg.tips || 0); award(scorer(L.owner), base, laneX(L, c.p), DECK + 3, sp.d + L.dOff, ''); G.stats.cars++; if (G.runStats) G.runStats.cars++; }
      }
    }
    for (let k = cs.length - 1; k >= 0; k--) { const c = cs[k]; if (c.p > ROAD_END + 6 || c.a <= 0) cs.splice(k, 1); }
    cs.sort((a, b) => b.p - a.p);
  }
  if (!G.lanes.some(L => L.cars.some(c => c.type === 'ambulance' && c.state !== 'angry' && !c.scored))) Snd.setSiren(false);
}
function laneX(L, p) { return p * L.dir; }
function ambulanceWaiting(pi) {
  for (const L of G.lanes) { if (twoSpan() && L.owner !== pi) continue; const cs = L.cars; const a = cs.find(c => c.type === 'ambulance' && !c.committed && c.state !== 'angry');
    if (!a) continue; const f = cs.findIndex(c => !c.committed && c.state !== 'angry'); if (f >= 0 && cs[f] !== a) return { L, a, f }; }
  return null;
}
function doClear(pi) {
  const w = ambulanceWaiting(pi); if (!w) { if (!G.demo) { toast('No ambulance stuck in line'); Snd.deny(); } return; }
  const { L, a, f } = w, cs = L.cars, front = cs[f];
  for (let k = f; k < cs.length && cs[k] !== a; k++) cs[k].aside = 4;
  a.p = Math.max(a.p, Math.min(front.p + front.len / 2 + a.len / 2 + 1, STOP_P - a.len / 2 - 0.3));
  cs.sort((x, y) => y.p - x.p);
  if (!G.demo) { toast('🚑 Cars pull over. Go, go, go!'); Snd.select(); }
}
function doWave(pi) {
  if (G.waveCd[pi] > 0) { if (!G.demo) Snd.deny(); return; }
  let n = 0; const amt = G.upg.mega ? 0.45 : 0.32, dog = perk('patches');
  for (const L of G.lanes) { if (twoSpan() && L.owner !== pi) continue; for (const c of L.cars) if (!c.committed && c.state === 'go' && c.type !== 'ambulance') { c.pat = Math.min(c.patMax, c.pat + c.patMax * amt); if (n < 4 && Math.random() < 0.5) c.bubble = { text: pick(dog ? ['Aww, PUPPY!', 'Who is a good boy?', '🐶❤️', 'OK, I can wait for him.'] : ['👋 Oh, hi!', 'Aww, thanks!', '👋', 'OK, OK, I can wait.', 'Nice wave!']), t: 1.8 }; n++; } }
  G.waveCd[pi] = (G.upg.mega ? 4 : 8) * (dog ? 0.5 : 1);
  if (!G.demo) { Snd.wave(); toast(dog ? '🐶 Woof! Everybody feels better.' : '👋 You wave. Drivers calm down.'); const v = CHARS[pi && twoSpan() ? G.char2 : G.char].v[3]; if (v) VO.say(v, { gap: 25 }); }
}

/* ---------- ships ---------- */
function nearSpan() { return G.spans[0]; }
function farSpan() { return G.spans[G.spans.length - 1]; }
function holdLine(s) { return s.dir > 0 ? nearSpan().d - ROAD_HW - 16 : farSpan().d + ROAD_HW + 16; }
function spawnShip(type, dir, opts = {}) {
  const T = SHIPS[type]; const vm = T.v * (G.endless ? 1 + G.endT / 400 : 1);
  const s = { id: ++G.sid, type, T, dir, len: T.len, beam: T.beam, req: T.req, vmax: vm, v: vm, x: (dir > 0 ? 1 : -1) * (T.beam > 11 ? 7.3 : 6 + rand(-1, 1)),
    hold: false, defiant: false, entered: [false, false], passed: [false, false], scrapedOn: [false, false], scrapeCd: 0, blocked: false,
    name: T.fixed || (type === 'cruise' ? 'Carolina Dream' : pick(SHIP_NAMES)), captain: CAPT[type] ? SPEAK[CAPT[type]].name : pick(CAPTAINS), bob: rand(0, 6), hornT: 0, regatta: opts.regatta,
    pat: 0, patMax: 0, colors: pick([['#1d3557', '#c0392b'], ['#22313f', '#a93226'], ['#5b2c2c', '#7d1f1f'], ['#1e4d40', '#922b21'], ['#2c3e50', '#b03a2e']]), cont: [] };
  s.patMax = s.pat = (T.pat || 20) * DIFF[G.diff].cap * (1 + 0.4 * (G.upg.smooth || 0)) * (perk('susan') ? 1.4 : 1); if (T.noradio) s.noradio = true; if (type === 'runaway' || type === 'ghost') s.defiant = true; s.mute = T.noradio;
  if (type === 'sail') s.sailCol = pick(['#f6f1e4', '#f6f1e4', '#e8d9b5', '#f2e2e2']);
  if (type === 'cargo') for (let i = 0; i < 40; i++) s.cont.push(pick(['#b03a2e', '#2e86c1', '#d68910', '#1e8449', '#7d3c98', '#5d6d7e', '#ca6f1e', '#1f618d', '#c0392b']));
  const eta = opts.eta || rand(22, 27);
  if (dir > 0) { const edge = nearSpan().d - ROAD_HW; s.d = edge - vm * eta - s.len / 2; }
  else { const edge = farSpan().d + ROAD_HW; s.d = edge + vm * eta + s.len / 2; }
  if (opts.offset) s.d -= dir * opts.offset;
  G.ships.push(s);
  if (!G.demo && T.req > 0) { if (type === 'ghost') Snd.ghost(); else if (type === 'cruise' || type === 'cargo' || type === 'pirate' || type === 'runaway') setTimeout(() => { if (G.state === 'play') Snd.horn(type); }, 400); }
  return s;
}
function weightedPick(w) { let tot = 0; for (const k in w) tot += w[k]; let r = Math.random() * tot; for (const k in w) { r -= w[k]; if (r <= 0) return k; } return Object.keys(w)[0]; }
function capt(s, key, dur = 3.2) { const p = CPRE[s.type]; if (G.demo) return ''; if (p) { let id = p + '_' + key; if (id === 'b_ack' && Math.random() < 0.5) id = 'b_ack2'; if (LINES[id] && VO.say(id, { gap: 34 })) return LINES[id].text; } if (s.mute) return ''; const q = pick(Q[{ ack: 'ack', go: 'go', cant: 'cant', defy: 'defy', thx: 'thanks', scr: 'scrape', wait: 'hold' }[key]]); say(s.captain + ' (' + s.name + ')', q, dur, CAPT[s.type]); return q; }
function shipETA(s, sp) {
  sp = sp || (s.dir > 0 ? nearSpan() : farSpan());
  if (s.entered[sp.i] && !s.passed[sp.i]) return 0;
  const edge = s.dir > 0 ? sp.d - ROAD_HW : sp.d + ROAD_HW, dist = (edge - bow(s)) * s.dir;
  if (dist <= 0) return 0;
  return dist / Math.max(s.v, 0.25);
}
function bigShips() { return G.ships.filter(s => s.req > 0 && !s.passed.every((p, i) => p || i >= G.spans.length) && !s.gone); }
function shipDone(s) { for (let i = 0; i < G.spans.length; i++) if (!s.passed[i]) return false; return true; }
function radioTarget(pi) {
  let best = null, be = Infinity; const vd = twoSpan() && pi !== undefined ? (pi === 0 ? 1 : -1) : 0;
  for (const s of G.ships) { if (vd && s.dir !== vd) continue; if (s.req <= 0 || s.defiant || s.noradio || shipDone(s) || s.entered.some((e, i) => e && i < G.spans.length)) continue; const e = s.hold ? shipETAfree(s) : shipETA(s); if (e < be) { be = e; best = s; } }
  return best;
}
function shipETAfree(s) { const sp = s.dir > 0 ? nearSpan() : farSpan(); const edge = s.dir > 0 ? sp.d - ROAD_HW : sp.d + ROAD_HW; return Math.max(0, (edge - bow(s)) * s.dir) / s.vmax; }
function canStop(s) { const dist = (holdLine(s) - bow(s)) * s.dir; return dist > s.v * s.v / 2.0 * 0.9; }
function doRadio(pi) {
  const s = radioTarget(pi); if (!G.demo) Snd.radio();
  if (!s) { if (!G.demo) { const d = G.ships.find(o => o.noradio && !shipDone(o)); toast(d ? (d.type === 'duck' ? '🦆 The duck does not have a radio.' : d.type === 'ghost' ? '📻 ...only static. And a faint sea shanty.' : '📻 Nobody aboard is answering!') : '📻 No ships to call right now'); } return; }
  if (s.hold) { s.hold = false; capt(s, 'go'); }
  else if (!canStop(s)) { capt(s, 'cant'); if (!G.demo) Snd.deny(); }
  else { s.hold = true; capt(s, 'ack'); }
}
function updateShips(dt) {
  const S = SH(), sc = G.endless ? 1 + G.endT / 120 : 1;
  // scheduling
  G.shipT -= dt;
  if (G.shipT <= 0 && !G.noShips) {
    const w = Object.assign({}, S.types); if (G.endless) { w.cargo = (w.cargo || 0) + G.endT / 40; w.cruise = (w.cruise || 0) + G.endT / 120; }
    const pr = G.pairDir, type = weightedPick(w), dir = pr || (Math.random() < (twoSpan() ? 0.5 : 0.64) ? 1 : -1);
    spawnShip(type, dir);
    G.shipT = rand(S.shipGap[0], S.shipGap[1]) / sc / (twoSpan() ? 1.05 : 1) * (G.diff === 'easy' ? 1.15 : G.diff === 'hard' ? 0.92 : 1);
    if (!pr && Math.random() < 0.34) { G.pairDir = dir; G.shipT = rand(3.5, 6); } else { if (pr) G.shipT += 3; G.pairDir = 0; }
  }
  G.smallT -= dt;
  if (G.smallT <= 0) { const t = Math.random() < 0.55 ? 'kayak' : 'runabout'; const s = spawnShip(t, Math.random() < 0.5 ? 1 : -1, { eta: rand(18, 26) }); s.x = (s.dir > 0 ? 1 : -1) * rand(29, 38);
    if (t === 'runabout' && Math.random() < 0.3) setTimeout(() => { if (G.state === 'play') say('Tourist boat', pick(Q.tourist), 3, 'driverA'); }, 3000);
    G.smallT = rand(S.small * 0.7, S.small * 1.4) * (G.event === 'fireworks' ? 0.5 : 1); }
  if (G.event === 'regatta' && !G.eventFired && G.t > (G.eventAt || 22) && !G.demo) {
    G.eventFired = true; G.regatta = { left: 5, clean: true }; for (let k = 0; k < 5; k++) { const s = spawnShip('sail', 1, { eta: 18, offset: k * 15, regatta: true }); s.x = rand(-4, 9); }
    banner('REGATTA!', 'Five sailboats in a row. Lift once for all of them.', 2.6); if (!twoSpan() && !G.endless) VO.story(['d2b']);
  }
  if (G.cruiseAt > 0 && G.t > G.cruiseAt && !G.demo) { G.cruiseAt = -1; spawnShip('cruise', 1, { eta: 26 }); }
  for (const s of G.ships) {
    let vt = s.vmax;
    if (s.scrapeCd > 0) s.scrapeCd -= dt;
    if (s.blocked) {
      let ok = true; for (const sp of G.spans) if (!s.passed[sp.i] && sp.h < s.req - 0.004) ok = false;
      if (ok) s.blocked = false; else { vt = 0; s.v = 0; }
    }
    if (s.hold && !s.defiant) { const dist = (holdLine(s) - bow(s)) * s.dir; vt = Math.min(vt, Math.sqrt(2 * 1.0 * Math.max(0, dist - 0.3))); }
    for (const o of G.ships) {
      if (o === s || o.dir !== s.dir || o.gone || (o.req > 0) !== (s.req > 0)) continue;
      const gap = (stern(o) - bow(s)) * s.dir; if (gap > 0 && gap < 45) vt = Math.min(vt, Math.max(0, Math.sqrt(2 * 1.2 * Math.max(0, gap - 7)), o.v * (gap > 12 ? 1 : 0)));
    }
    s.v = s.v > vt ? Math.max(vt, s.v - 1.6 * dt) : Math.min(vt, s.v + 0.7 * dt);
    s.d += s.v * s.dir * dt;
    s.bob += dt;
    // captain patience
    if (s.req > 0 && !s.defiant && !shipDone(s) && s.v < s.vmax * 0.6) {
      s.pat -= dt;
      if (s.pat < s.patMax * 0.5 && Math.random() < dt * 0.08) capt(s, 'wait');
      if (s.pat <= 0) { s.defiant = true; s.hold = false; s.blocked = false; capt(s, 'defy'); quote('“' + pick(Q.hold) + '”, ' + s.captain); if (!G.demo) Snd.horn(s.type); }
    }
    s.hornT -= dt;
    // bridge interaction
    const lo = Math.min(bow(s), stern(s)), hi = Math.max(bow(s), stern(s));
    for (const sp of G.spans) {
      const over = hi > sp.d - ROAD_HW && lo < sp.d + ROAD_HW;
      if (over && !s.passed[sp.i]) {
        if (!s.entered[sp.i]) {
          s.entered[sp.i] = true;
          if (s.req > 0) { const ago = sp.hist.length > 20 ? sp.hist[sp.hist.length - 20] : 1; if (ago < s.req - 0.004 && sp.h >= s.req - 0.004 && !G.demo) { G.stats.near++; G.slow = 0.7; award(scorer(sp.owner), 25, s.x, shipTop(s.req) + 6, sp.d, '', false); floatText(s.x, shipTop(s.req) + 3, sp.d, 'CLOSE CALL!', '#ffb36b', 1.3); } }
        }
        if (s.req > 0 && sp.h < s.req - 0.004 && s.scrapeCd <= 0 && !s.blocked) { if (s.type === 'ghost') { if (!s.spook) { s.spook = true; G.shake = 0.5; Snd.ghost(); banner('IT WENT RIGHT THROUGH!', 'Everyone agrees not to talk about it', 2.6); G.lanes.forEach(L => L.cars.forEach(c => { if (Math.random() < 0.5) c.bubble = { text: pick(['NOPE.', 'Did you SEE that?!', 'I need to call my mother.', '👻']), t: 3 }; })); } } else collide(s, sp); }
      }
      if (s.entered[sp.i] && !s.passed[sp.i] && ((s.dir > 0 && lo > sp.d + ROAD_HW) || (s.dir < 0 && hi < sp.d - ROAD_HW))) {
        s.passed[sp.i] = true; if (s.req > 0 && !s.scrapedOn[sp.i] && !G.demo && s.type !== 'ghost') { sp.liftN = (sp.liftN || 0) + 1; sp.clearT = G.time; if (sp.liftN > 1 && !s.regatta) { award(scorer(sp.owner), 60 * (sp.liftN - 1), 0, DECK + sp.h * LIFT + 11, sp.d, ['', '', 'DOUBLE LIFT!', 'TRIPLE LIFT!', 'QUAD LIFT!', 'LIFT PARADE!'][Math.min(5, sp.liftN)], false); Snd.bigPoints(); } }
        if (s.req > 0 && twoSpan() && !s.scrapedOn[sp.i]) award(sp.owner, s.T.pts, s.x, shipTop(s.req) + 2, sp.d, s.T.name.toLowerCase());
      }
    }
    if (s.req > 0 && shipDone(s) && !s.scored) {
      s.scored = true; G.stats.ships++; if (G.runStats) G.runStats.ships++;
      if (!twoSpan() && !s.scrapedOn[0]) { award(0, s.T.pts, s.x, shipTop(s.req) + 2, G.spans[0].d, s.T.name.toLowerCase()); if (s.type === 'cruise' || s.type === 'pirate' || Math.random() < 0.45) capt(s, 'thx'); if (s.onPass) s.onPass(); if (!G.demo && s.T.pts >= 150) Snd.bigPoints(); else if (!G.demo) Snd.points(); }
      if (s.regatta && G.regatta) { G.regatta.left--; if (s.scrapedOn[0]) G.regatta.clean = false; if (G.regatta.left === 0) { if (G.regatta.clean) { award(0, 300, 0, 30, DB, 'REGATTA BONUS', false); banner('REGATTA BONUS!', '+300', 2); Snd.chime(); } G.regatta = null; } }
    }
    if (s.dir > 0 && stern(s) > farSpan().d + 220) s.gone = true;
    if (s.dir < 0 && stern(s) < 6) s.gone = true;
  }
  G.ships = G.ships.filter(s => !s.gone);
}
function collide(s, sp) {
  s.scrapeCd = 2.2; s.scrapedOn[sp.i] = true; if (!G.demo) sp.clearT = undefined; if (s.regatta && G.regatta) G.regatta.clean = false;
  const pi = scorer(sp.owner), P = G.players[pi];
  G.shake = 0.9; Snd.scrape(); Snd.horn(s.type);
  for (let k = 0; k < 40; k++) G.fx.push({ k: 'spark', x: s.x + rand(-s.beam / 2, s.beam / 2), e: SPAN_BOT + sp.h * LIFT, d: sp.d + rand(-3, 3), vx: rand(-8, 8), ve: rand(-2, 9), vd: rand(-3, 3), t: 0, life: rand(0.5, 1.1) });
  if (G.demo) { sp.h = Math.max(sp.h, s.req); s.blocked = true; return; }
  const free = perk('chris') && !G.freshUsed; if (free) G.freshUsed = true; else P.strikes++; G.stats.scrapes++; if (G.runStats) G.runStats.scrapes++;
  const q = capt(s, 'scr') || 'WHAT WAS THAT?!'; quote('“' + q + '”, ' + s.captain);
  pads.forEach(p => Snd.rumble(p, 1, 500));
  const lim = strikesAllowed();
  if (P.strikes >= lim) { crashOut(s, sp, pi); return; }
  const cost = Math.round(DIFF[G.diff].scrape * (G.diff === 'easy' && G.upg.hull ? 0.5 : 1) * (free ? 0 : perk('chris') ? 0.5 : 1));
  if (!twoSpan()) setTimeout(() => { if (G.state === 'play' && !G.over) { const v = CHARS[G.char].v[2]; if (!(v && Math.random() < 0.5 && VO.say(v, { gap: 30 }))) VO.say(pick(['dscr1', 'dscr2', 'ps1', 'ps2', 'p2']), { gap: 60 }); } }, 2600);
  if (free) { banner('FRESH START!', 'First scrape forgiven', 1.8); P.combo = 0; } else penalty(pi, cost, s.x, shipTop(s.req) + 3, sp.d, 'SCRAPE!');
  if (!free) banner('SCRAPE!', lim === Infinity ? 'It cost you points. Get that span up!' : (lim - P.strikes) + ' scrape' + (lim - P.strikes === 1 ? '' : 's') + ' left', 1.8);
  // if the ship was only arriving, it backs off; if it was mid-pass, the span is bumped up
  const lo = Math.min(bow(s), stern(s)), hi = Math.max(bow(s), stern(s));
  const depthIn = s.dir > 0 ? hi - (sp.d - ROAD_HW) : (sp.d + ROAD_HW) - lo;
  if (depthIn < 6) { s.d -= s.dir * (depthIn + 2.5); s.v = 0; s.blocked = true; }
  else { sp.h = Math.max(sp.h, s.req); sp.lowering = false; sp.vel = 0; }
}
function crashOut(s, sp, pi) {
  G.over = true; Snd.crash(); G.shake = 2; G.crashCam = { s }; G.slow = 1.6; VO.clear();
  for (let k = 0; k < 70; k++) G.fx.push({ k: 'smoke', x: s.x + rand(-6, 6), e: SPAN_BOT + sp.h * LIFT + rand(-2, 4), d: sp.d + rand(-4, 4), vx: rand(-2, 2), ve: rand(1, 5), vd: rand(-1, 1), t: 0, life: rand(1.5, 3), r: rand(2, 5) });
  s.v = 0; s.blocked = true; sp.crashed = true;
  banner('CRUNCH!', twoSpan() ? 'Player ' + (pi + 1) + ' hit a ship!' : 'The ' + s.T.name.toLowerCase() + ' hit the span', 2.5);
  G.crashInfo = { pi, ship: s.T.name };
  setTimeout(() => { if (G.over && G.state === 'play') { Snd.trombone(); gameOver(); } }, 3000);
}

/* ---------- shared lift timing ---------- */
// The AI's existing budget: distance to lift, gate motion and a traffic buffer.
// It is an estimate, so the radar rounds down rather than promising extra time.
function liftLead(sp, required, margin = 0) {
  const rate = 1 / liftTime();
  return Math.max(0, required - sp.h) / rate + (1 - sp.gateA) / gateSpeed() + 2.2 + margin + (sp.h <= 0 ? (sp.waiting ? 3 : 4.5) : 0);
}
function liftApproachETA(ship, sp) {
  // If the leader pulls away (or a captain is released), the boat can
  // accelerate. Estimate that faster approach instead of promising the
  // extra seconds implied by its current slow speed.
  const dist = shipETA(ship, sp) * Math.max(ship.v, 0.25);
  const v = Math.max(0, ship.v), max = Math.max(v, ship.vmax);
  const accel = 0.7;
  const runup = (max * max - v * v) / (2 * accel);
  if (!dist) return 0;
  if (dist <= runup) return 2 * dist / (Math.sqrt(v * v + 2 * accel * dist) + v);
  return (max - v) / accel + (dist - runup) / max;
}
function liftWindow(sp, range) {
  if (sp.stuck > 0) return { action: 'Tap lift to unjam', tone: 'now', detail: 'Lift motor jammed' };
  if (G.robot) return { action: 'Hold lift to override', tone: 'now', detail: 'AutoLift has the controls', seconds: undefined };
  let urgent = null, clear = null, held = null;
  for (const ship of G.ships) {
    if (ship.gone || ship.req <= 0 || ship.passed[sp.i] || ship.type === 'ghost') continue;
    const inside = ship.entered[sp.i] && !ship.passed[sp.i];
    const stopped = ship.hold && !ship.defiant;
    // For the nearer stopped boat, use its unimpeded approach to establish
    // whether remaining patience matters; do not treat it as a live deadline.
    if (stopped && !inside) {
      if (liftApproachETA(ship, sp) <= range && (!held || ship.pat < held.pat)) held = ship;
      continue;
    }
    // A boat backed off after touching this span needs clearance, not a time estimate.
    const blockedHere = ship.blocked && (inside || ship.scrapedOn[sp.i]);
    const required = ship.req - 0.004; // Same clearance tolerance as collision checks.
    const eta = inside || blockedHere ? 0 : liftApproachETA(ship, sp);
    if (eta > range && !inside && !blockedHere) continue;
    if (sp.h >= required && !sp.lowering && sp.vel >= -0.01) {
      if (!clear || eta < clear.eta || (inside && !clear.inside)) clear = { ship, eta, inside };
      continue;
    }
    // Even before a lowering span drops below the required height, include
    // the time needed to stop and reverse the motor. No physics are altered.
    const reversing = sp.lowering || sp.vel < -0.02;
    const start = reversing && eta > 4 ? { h: 0, gateA: 0, waiting: false } : sp;
    const slack = eta - liftLead(start, ship.req, 0.35) - (reversing ? 0.45 : 0);
    if (!urgent || slack < urgent.slack) urgent = { ship, slack, blockedHere, inside };
  }
  if (urgent) {
    const { ship, slack, blockedHere, inside } = urgent;
    const detail = ship.name + ' · needs ' + Math.round(ship.req * 100) + '%';
    const canRadioHold = !inside && !blockedHere && !ship.defiant && radioTarget(sp.owner) === ship && canStop(ship);
    if ((sp.lowering || sp.vel < -0.02) && slack < 2) return { action: 'Reverse · hold lift', tone: 'now', detail };
    if (blockedHere || inside) return { action: 'Hold lift · ship at span', tone: 'now', detail };
    if (sp.waiting) return { action: 'Keep holding lift', tone: slack <= 0 ? 'now' : 'soon', detail: sp.gateA < 0.98 ? 'Gates closing · ' + ship.name : 'Cars clearing · ' + ship.name };
    if (slack < 1 && sp.vel <= 0.015) return { action: canRadioHold ? 'Lift now or radio to hold' : 'Hold lift now', tone: 'now', detail, label: slack < -1 ? 'Past estimated window' : 'Lift window closing' };
    if (sp.vel > 0.015) return { action: 'Keep holding lift', tone: slack < 1 ? 'now' : 'soon', detail };
    return { action: 'Last safe lift', tone: slack <= 4 ? 'soon' : 'hold', detail, seconds: Math.floor(slack), fraction: clamp(slack / 12, 0, 1) };
  }
  if (clear) return { action: clear.inside ? 'Passing · keep span up' : 'Clearance ready', tone: 'clear', detail: clear.ship.name + ' · needs ' + Math.round(clear.ship.req * 100) + '%' };
  if (held) {
    const impatient = held.pat <= 4 && held.v < held.vmax * 0.6;
    return { action: impatient ? 'Ship about to leave hold' : 'Ship holding by radio', tone: impatient ? 'soon' : 'hold', detail: held.name };
  }
  return { action: 'No close tall ships', tone: 'hold', detail: '' };
}
/* ---------- AI ---------- */
function aiSpanInput(sp, sk) {
  const out = { lift: 0, lowerPress: false, liftPress: false };
  let need = 0;
  for (const s of G.ships) {
    if (s.req <= 0 || s.passed[sp.i]) continue;
    const eta = (s.hold && !s.defiant && s.v < 0.2) ? Infinity : shipETA(s, sp);
    const lead = liftLead(sp, s.req, sk.margin);
    const k = s.aiOn || (s.aiOn = [false, false]); if (s.hold && !s.defiant && !s.entered[sp.i]) k[sp.i] = false; if (eta <= lead || k[sp.i] || (s.entered[sp.i] && !s.passed[sp.i])) { k[sp.i] = true; need = Math.max(need, s.req); }
  }
  if (sp.stuck > 0) { out.liftPress = Math.random() < 0.15; out.lift = 1; return out; }
  if (need > 0) { if (sp.h < need + 0.03) out.lift = 1; }
  else if (sp.h > 0 || sp.raiseReq) out.lowerPress = true;
  return out;
}
let aiT = 0;
function aiPartner(dt, pi) {
  aiT -= dt; if (aiT > 0) return; aiT = 0.35;
  if (ambulanceWaiting(pi)) doClear(pi);
  let minR = 1, waiting = 0;
  for (const L of G.lanes) for (const c of L.cars) if (!c.committed && c.state === 'go' && c.type !== 'ambulance' && c.p > -100) { waiting++; minR = Math.min(minR, c.pat / c.patMax); }
  if (G.waveCd[pi] <= 0 && minR < 0.3) doWave(pi);
  const sk = AISK[G.demo ? 'steady' : G.ai]; if (!sk.hold) return;
  const s = radioTarget(pi); if (!s) return;
  const sp = nearSpan(), eta = shipETA(s);
  const other = G.ships.find(o => o !== s && o.dir === s.dir && o.req > 0 && !shipDone(o) && Math.abs(o.d - s.d) < 80);
  if (!s.hold) {
    if (sp.h <= 0 && waiting >= 6 && eta > 7 && eta < 15 && s.pat / s.patMax > 0.7 && canStop(s)) doRadio(pi);
  } else {
    if (s.pat / s.patMax < 0.38 || waiting <= 1 || (other && Math.abs(other.d - s.d) < s.len + 14)) doRadio(pi);
  }
}

/* ---------- events and fx ---------- */
function updateEvents(dt) {
  if (G.demo) return;
  if (G.event === 'festival' && !G.eventFired && G.t > (G.eventAt || 20)) { G.eventFired = true; G.surge = 32; banner('FESTIVAL TRAFFIC!', 'Cars everywhere for the next 30 seconds', 2.2); if (!twoSpan() && !G.endless) VO.story(['dsurge']); }
  if (G.event === 'fireworks' && G.t > 15 && Math.random() < dt * 0.9) {
    const x = rand(-190, 70), e = rand(62, 118), d = rand(260, 400), col = pick(['#ffb020', '#ff2f5e', '#2f9dff', '#3dff6a', '#c45cff', '#ff6a1a']);
    for (let k = 0; k < 70; k++) { const a = Math.random() * 6.283, z = rand(-1, 1), q = Math.sqrt(1 - z * z), sp = rand(17, 21); G.fx.push({ k: 'fw', x, e, d, vx: Math.cos(a) * q * sp, ve: Math.sin(a) * q * sp, vd: z * sp, t: 0, life: rand(1.2, 2), col }); }
    if (Math.random() < 0.6) Snd.firework();
  }
  for (let k = G.ambTimes.length - 1; k >= 0; k--) if (G.t > G.ambTimes[k]) { G.ambTimes.splice(k, 1); const L = pick(G.lanes); L.ambQ.push('ambulance'); L.next = Math.min(L.next, 0.2); }
  // seagull steals a sandwich
  if (!G.gull && !perk('patches') && Math.random() < dt * 0.03) {
    const cands = []; G.lanes.forEach(L => L.cars.forEach(c => { if (c.sandwich && c.v < 1 && Math.abs(c.p) < 100) cands.push(c); }));
    if (cands.length) { const c = pick(cands); G.gull = { c, t: 0 }; Snd.gull(); }
  }
  if (G.gull) { G.gull.t += dt; if (G.gull.t > 0.9 && G.gull.c.sandwich) { G.gull.c.sandwich = false; G.gull.c.bubble = { text: 'HEY! That was my sandwich!', t: 2.5 }; VO.say('x4', { gap: 60 }); quote('“HEY! That was my sandwich!”, a driver'); } if (G.gull.t > 4) G.gull = null; }
  if (G.endless && !G.demo) { G.ambNext -= dt; if (G.ambNext <= 0) { G.ambNext = rand(40, 55) / (1 + G.endT / 600); const L = pick(G.lanes); L.ambQ.push('ambulance'); L.next = Math.min(L.next, 0.2); } }
  if (G.endless) { G.endT += dt; if (G.endT > 30 && Math.random() < dt / 45) { const ev = pick(['festival', 'regatta', 'stuck', 'cruise', 'duck', 'pirate']); G.eventAt = 0.1; if (ev === 'duck' || ev === 'pirate') spawnShip(ev, 1); G.event = ev; G.eventFired = false; G.t = 0; if (ev === 'cruise') G.cruiseAt = 1; banner(EVENT_TEXT[ev][0].toUpperCase(), '', 2.2); } }
}
function updateFx(dt) {
  for (const f of G.fx) {
    f.t += dt; f.x += f.vx * dt; f.e += f.ve * dt; f.d += f.vd * dt;
    if (f.k === 'spark') f.ve -= 20 * dt; else if (f.k === 'fw') { f.ve -= 4 * dt; f.vx *= 0.985; f.ve *= 0.985; } else if (f.k === 'smoke') { f.vx *= 0.98; }
    else if (f.k === 'splash') f.ve -= 14 * dt; else if (f.k === 'conf') { f.ve = Math.max(-6, f.ve - 9 * dt); f.vx *= 0.99; }
  }
  G.fx = G.fx.filter(f => f.t < f.life);
  for (const t of G.texts) { t.t += dt; t.e += dt * 3; }
  G.texts = G.texts.filter(t => t.t < t.life);
  if (G.fx.length > 1000) G.fx.splice(0, G.fx.length - 1000);
}