// Flight 19 — the flying twist. Arcade flight model, wing guns, P2/AI turret, wingmen, flying hostiles,
// ring-gate course, storm + lightning, the boss, forgiving landings. Driven from ctx.setControlMode().
import * as THREE from 'three';
import { Pool, Bolt, makeGodRays } from './skyworld.js';
import { RADIO, WHO, FLIGHT_HINTS } from './lines.js';

export const DECK = -34;                                           // top of the cloud sea
export const STRIP = { x: 0, z0: -46, z1: 84, w: 16 };              // home strip (heading +Z)
export const ISLE = { x: 2650, y: 50, z: 150, r: 66 };              // the Anvil
export const LEDGE = { x0: ISLE.x - 60, x1: ISLE.x + 34, z: ISLE.z - 14 };   // its landing ledge (heading +X)
export const ARENA = { x: 1900, y: 135, z: 1250, r: 470 };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const LEG1 = [V(0, 26, 250), V(40, 52, 540), V(-160, 80, 840), V(-400, 58, 1100), V(-420, 36, 1400), V(-180, 32, 1640), V(120, 52, 1740), V(400, 82, 1700), V(660, 110, 1780), V(940, 138, 1830), V(1230, 124, 1700), V(1480, 112, 1500)];
export const LEG3 = [V(2080, 142, 1060), V(2330, 170, 900), V(2560, 150, 720), V(2490, 118, 480), V(2260, 108, 380), V(2070, 128, 200), V(2130, 140, -20)];
export const APPROACH = [V(ISLE.x - 560, ISLE.y + 78, LEDGE.z), V(ISLE.x - 380, ISLE.y + 46, LEDGE.z), V(ISLE.x - 210, ISLE.y + 20, LEDGE.z)];
export const HOME = [V(ISLE.x + 380, 150, 330), V(2420, 190, 640), V(1900, 170, 560), V(1350, 150, 300), V(850, 120, -150), V(420, 96, -520)];
export const HOMEAPP = [V(0, 74, -640), V(0, 46, -440), V(0, 22, -250)];

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _f = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _col = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(0, 0, 1);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
const adelta = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const KIND = {
  wasp:   { id: 'f19_wasp',   hp: 40,  r: 9,   speed: 92 },
  drone:  { id: 'f19_drone',  hp: 64,  r: 8,   speed: 78, shoots: 1 },
  gunbot: { id: 'f19_gunbot', hp: 130, r: 9.5, speed: 70, shoots: 3 },
};
// each wave is a queue that trickles in, a few hostiles at a time
const WAVES = [['wasp', 'wasp', 'wasp', 'wasp', 'wasp', 'wasp'], ['drone', 'wasp', 'drone', 'wasp', 'drone', 'wasp', 'drone', 'wasp'], ['gunbot', 'wasp', 'drone', 'gunbot', 'wasp', 'gunbot', 'drone', 'wasp'], ['gunbot', 'drone', 'wasp', 'gunbot', 'wasp', 'drone', 'gunbot', 'wasp', 'gunbot', 'drone', 'wasp']];

function gatesFrom(points, n, r, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'catmullrom', 0.5), out = [];
  for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); out.push({ p: curve.getPointAt(t), n: curve.getTangentAt(t).normalize(), r, state: 0 }); }
  return { gates: out, curve, length: curve.getLength() };
}

export class Flight {
  constructor(ctx, region) {
    this.ctx = ctx; this.region = region; this.mode = 'off'; this.phase = ''; this.alive = true; this.time = 0;
    const d = ctx.difficulty.id; this.easy = d === 'easy'; this.hard = d === 'hard';
    this.st = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, roll: 0, speed: 0, throttle: 0.7, boost: 1, hull: 100, ammo: 0, rollT: 0, rollDir: 1, invuln: 0, fireT: 0, gunSide: 0, hitFlash: 0, bumpT: 0 };
    this.fwd = new THREE.Vector3(0, 0, 1); this.vel = new THREE.Vector3();
    this.ammoMax = this.easy ? 1400 : this.hard ? 520 : 800; this.st.ammo = this.ammoMax;
    this.assist = this.easy ? 0.42 : this.hard ? 0 : 0.2;   // Easy used to be 0.8, which flew the whole route hands-off: every ring, no input. Now it is a hand on the shoulder, not an autopilot
    this.cone = this.easy ? 0.2 : this.hard ? 0.05 : 0.1;
    this.gates = []; this.gateIdx = 0; this.curve = null; this.stats = { rings: 0, ringsTotal: 0, crates: 0, kills: 0, bounces: 0, bumps: 0 };
    this.enemies = []; this.boss = null; this.wave = -1; this.waveT = 0; this.wingmen = []; this.crates = []; this.orbs = []; this.shots = [];
    this.turret = { yaw: 0, pitch: 0.25, cd: 0, target: null, said: 0 };
    this.radioQ = []; this.radioT = 0; this.radioGap = 0; this._said = {}; this._hudT = 0; this._arrowT = 0; this._hud = {};
    this.storm = 0; this.boltT = 3; this.ambT = 1; this.turbT = 0; this.tele = []; this.goArounds = 0; this.auto = null;
  }

  // ------------------------------------------------------------------------------------------------ build (load time)
  async build(fleet, clouds, rocks) {
    const ctx = this.ctx, scene = ctx.scene; this.fleet = fleet; this.clouds = clouds; this.rocks = rocks;
    this.player = fleet[0];
    for (let i = 1; i <= 3; i++) this.wingmen.push({ api: fleet[i], pos: fleet[i].object.position, yaw: 0, pitch: 0, roll: 0, slot: V([-26, 26, -52][i - 1], [4, 7, 12][i - 1], [-30, -34, -62][i - 1]), wob: i * 2.1, fire: 0, target: null, home: fleet[i].object.position.clone(), homeQ: fleet[i].object.quaternion.clone(), who: ['taylor', 'powers', 'stivers'][i - 1] });
    // rings (current leg only) + marker
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false });
    this.rings = new Pool(new THREE.TorusGeometry(1, 0.045, 8, 44), ringMat, 22, true); this.rings.mesh.renderOrder = 4; scene.add(this.rings.mesh);
    this.ringGlow = new Pool(new THREE.TorusGeometry(1.0, 0.16, 6, 44), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }), 22, true); scene.add(this.ringGlow.mesh);
    // crates on parachutes
    this.crateBox = new Pool(new THREE.BoxGeometry(4.2, 3.6, 4.2), new THREE.MeshStandardMaterial({ color: 0x8a6a3c, roughness: 0.8, emissive: 0x3a2a10, emissiveIntensity: 0.6 }), 26); scene.add(this.crateBox.mesh);
    const chuteGeo = new THREE.SphereGeometry(6.5, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.5); chuteGeo.translate(0, 7, 0);
    this.crateChute = new Pool(chuteGeo, new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xff8a30, emissiveIntensity: 0.25 }), 26); scene.add(this.crateChute.mesh);
    // tracers + hostile shots
    const trGeo = new THREE.BoxGeometry(0.22, 0.22, 9); this.tracers = new Pool(trGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.6, 1.1), toneMapped: false, fog: false }), 110); scene.add(this.tracers.mesh);
    for (let i = 0; i < 110; i++) this.shots.push({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, dmg: 0, pl: false });
    this.orbPool = new Pool(new THREE.IcosahedronGeometry(1.7, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 1.0, 1.6), toneMapped: false, fog: false }), 44); scene.add(this.orbPool.mesh);
    for (let i = 0; i < 44; i++) this.orbs.push({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0 });
    // reticle, lock, next-ring marker (sprites: no DOM work per frame)
    const sprite = (draw, size) => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); draw(g); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, fog: false, toneMapped: false })); s.scale.setScalar(size); s.renderOrder = 50; s.visible = false; scene.add(s); return s; };
    this.reticle = sprite((g) => { g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 4; g.strokeStyle = 'rgba(255,255,255,1)'; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 19, 0, 6.283); g.stroke(); g.lineWidth = 4; for (const [x0, y0, x1, y1] of [[32, 2, 32, 14], [32, 50, 32, 62], [2, 32, 14, 32], [50, 32, 62, 32]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } g.fillStyle = '#fff'; g.fillRect(30, 30, 4, 4); }, 0.062);
    this.lock = sprite((g) => { g.strokeStyle = '#ff5a4a'; g.lineWidth = 5; for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.beginPath(); g.moveTo(32 + sx * 28, 32 + sy * 12); g.lineTo(32 + sx * 28, 32 + sy * 28); g.lineTo(32 + sx * 12, 32 + sy * 28); g.stroke(); } }, 0.075);
    this.tReticle = sprite((g) => { g.strokeStyle = '#7ddc6a'; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 8); g.lineTo(56, 32); g.lineTo(32, 56); g.lineTo(8, 32); g.closePath(); g.stroke(); g.fillStyle = '#7ddc6a'; g.fillRect(30, 30, 4, 4); }, 0.045);
    this.marker = sprite((g) => { g.fillStyle = 'rgba(255,214,90,0.95)'; g.beginPath(); g.moveTo(32, 60); g.lineTo(12, 26); g.lineTo(52, 26); g.closePath(); g.fill(); g.fillRect(24, 4, 16, 20); }, 0.036);
    // a small red marker on every live hostile so they read at any distance (one draw call)
    { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const g = cv.getContext('2d'); g.strokeStyle = '#ff5a4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(16, 3); g.lineTo(29, 16); g.lineTo(16, 29); g.lineTo(3, 16); g.closePath(); g.stroke();
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; this.blipPos = new Float32Array(16 * 3); const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(this.blipPos, 3).setUsage(THREE.DynamicDrawUsage)); bg.setDrawRange(0, 0);
      this.blips = new THREE.Points(bg, new THREE.PointsMaterial({ map: t, size: 26, sizeAttenuation: false, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); this.blips.frustumCulled = false; this.blips.renderOrder = 49; scene.add(this.blips); }
    // lightning + telegraph columns + god rays
    this.bolts = [new Bolt(), new Bolt(), new Bolt()]; for (const b of this.bolts) scene.add(b.mesh);
    const colGeo = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true); colGeo.translate(0, 0.5, 0);
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(colGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.8, 2.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, forceSinglePass: true })); m.visible = false; m.frustumCulled = false; scene.add(m); this.tele.push({ m, t: 0, d: 1, x: 0, z: 0, real: true }); }
    this.rays = makeGodRays(7); scene.add(this.rays.group);
    // hostiles: pooled rigged creatures (procedural fallback if a model is missing)
    const mk = async (kind) => { const K = KIND[kind]; const vis = await ctx.chars.create(K.id); vis.root.visible = false; vis.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); scene.add(vis.root); this.enemies.push({ kind, K, vis, root: vis.root, pos: vis.root.position, vel: new THREE.Vector3(), alive: false, hp: 0, maxHp: 1, state: 'idle', t: 0, cd: 0, slot: new THREE.Vector3(), anchor: null, flash: 0, dying: 0, r: K.r }); };
    const lowQ = ctx.quality.particles < 0.6;
    for (let i = 0; i < (this.hard ? 7 : 6); i++) await mk('wasp');
    for (let i = 0; i < (lowQ ? 4 : 5); i++) await mk('drone');
    for (let i = 0; i < 4; i++) await mk('gunbot');
    const qv = await ctx.chars.create('f19_queen'); qv.root.visible = false; qv.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; } }); scene.add(qv.root);
    const crown = new THREE.Group(); const cm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.4, 3.6), toneMapped: false, fog: false });
    for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(15 + i * 4, 0.5, 6, 40), cm); t.rotation.x = Math.PI / 2 + i * 0.5; crown.add(t); }
    crown.position.y = 18; qv.root.add(crown);
    this.boss = { vis: qv, root: qv.root, pos: qv.root.position, vel: new THREE.Vector3(), hp: 1, maxHp: 1, dead: true, alive: false, ang: 0, t: 0, cd: 4, cd2: 9, state: 'orbit', r: 24, crown, crownMat: cm, flash: 0, said: 0, brood: 0, name: 'The Squall Queen' };
    this._buildHud();
  }

  // ------------------------------------------------------------------------------------------------ DOM HUD (updated a few times a second, never per frame)
  _buildHud() {
    const ctx = this.ctx, el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
    if (!document.getElementById('f19-style')) {
      const s = document.createElement('style'); s.id = 'f19-style'; s.textContent = `
.f19-g{position:absolute;left:50%;bottom:calc(1.1em + var(--safe-b,0px));transform:translateX(-50%);display:flex;gap:1em;align-items:flex-end;padding:.55em .9em;background:var(--glass,rgba(7,13,21,.74));border:1px solid var(--line,rgba(140,230,220,.26));font-family:var(--ui,sans-serif);color:#e6f3f4;pointer-events:none;white-space:nowrap}
.f19-g small{display:block;font-size:.6em;letter-spacing:.24em;color:var(--teal,#5fe0d0);margin-bottom:.3em}
.f19-g .bar{width:7.5em;height:.55em;background:rgba(255,255,255,.12);position:relative;overflow:hidden}.f19-g .bar i{position:absolute;left:0;top:0;bottom:0;width:100%;background:linear-gradient(90deg,#5fe0d0,#a8fff2);transform-origin:0 50%;transition:transform .2s}
.f19-g .hull i{background:linear-gradient(90deg,#7ddc6a,#d6ff9a)}.f19-g .hull.low i{background:#ff6a5a}.f19-g .boost i{background:linear-gradient(90deg,#ffb454,#ffe2a8)}
.f19-g b{font-size:1.25em;font-weight:700;letter-spacing:.03em}.f19-g .n{min-width:3.2em}.f19-g .low b{color:#ff6a5a}
.f19-r{position:absolute;left:calc(1em + var(--safe-l,0px));top:calc(4.6em + var(--safe-t,0px));transform:translate(0,-.6em);max-width:min(40em,calc(100vw - 4.6em - min(23em,46vw) - var(--safe-l,0px) - var(--safe-r,0px)));display:flex;gap:.7em;align-items:center;padding:.45em .9em .45em .5em;background:var(--glass2,rgba(12,22,34,.86));border:1px solid var(--line2,rgba(140,230,220,.5));border-left:.25em solid var(--amber,#ffb454);color:#e6f3f4;font-family:var(--ui,sans-serif);opacity:0;transition:opacity .18s,transform .18s;pointer-events:none}
.f19-r.on{opacity:1;transform:translate(0,0)}.f19-r .p{width:2.6em;height:2.6em;flex:none;background:#16283a center/cover;border:1px solid rgba(255,255,255,.2)}
.f19-r b{display:block;font-size:.66em;letter-spacing:.24em;text-transform:uppercase;color:var(--amber,#ffb454);margin-bottom:.15em}.f19-r span{font-size:.95em;line-height:1.3}
.f19-a{position:absolute;left:0;top:0;width:0;height:0;border-left:.9em solid transparent;border-right:.9em solid transparent;border-bottom:1.7em solid #ffd65a;filter:drop-shadow(0 0 .3em rgba(0,0,0,.8));opacity:0;transition:opacity .2s;pointer-events:none}
.f19-b{position:absolute;left:50%;top:calc(1em + var(--safe-t,0px));transform:translateX(-50%);width:min(30em,44vw);text-align:center;color:#e6f3f4;font-family:var(--display,serif);letter-spacing:.3em;text-transform:uppercase;pointer-events:none}
.f19-b .hp{height:.7em;margin-top:.35em}.f19-b .hp i{width:100%;background:linear-gradient(90deg,#b06aff,#ff6ab0);transform-origin:0 50%;transition:transform .2s}
.f19-w{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font-family:var(--ui,sans-serif);font-weight:700;letter-spacing:.3em;font-size:1.1em;color:#ff6a5a;text-shadow:0 0 .5em #000;opacity:0;transition:opacity .15s;pointer-events:none;text-transform:uppercase}
@media (max-height:500px){.f19-g{font-size:.82em;bottom:calc(.5em + var(--safe-b,0px))}.f19-r{top:calc(.8em + var(--safe-t,0px));max-width:calc(100vw - 4.6em - min(23em,40vw) - var(--safe-l,0px) - var(--safe-r,0px))}}`;
      document.head.appendChild(s);
    }
    const root = this.hudRoot = el('div', 'layer'); root.style.display = 'none';
    const g = el('div', 'f19-g', '<div class="hull"><small>HULL</small><div class="bar"><i></i></div></div><div class="boost"><small>BOOST</small><div class="bar boost"><i></i></div></div><div class="n ammo"><small>GUNS</small><b>0</b></div><div class="n spd"><small>KNOTS</small><b>0</b></div><div class="n rng"><small>RINGS</small><b>0</b></div>');
    const r = el('div', 'f19-r', '<div class="p"></div><div><b></b><span></span></div>'); const a = el('div', 'f19-a'); const b = el('div', 'f19-b', '<span></span><div class="hp"><i></i></div>'); b.style.display = 'none'; const w = el('div', 'f19-w');
    root.append(g, r, a, b, w); ctx.hud.root.appendChild(root);
    this.dom = { g, hull: g.querySelector('.hull'), hullBar: g.querySelector('.hull i'), boostBar: g.querySelector('.boost i'), ammo: g.querySelector('.ammo'), ammoN: g.querySelector('.ammo b'), spd: g.querySelector('.spd b'), rng: g.querySelector('.rng b'), rngL: g.querySelector('.rng small'), r, rp: r.querySelector('.p'), rn: r.querySelector('b'), rt: r.querySelector('span'), a, b, bn: b.querySelector('span'), bhp: b.querySelector('.hp i'), w };
  }
  _hudTick(dt) {
    this._hudT -= dt; if (this._hudT > 0) return; this._hudT = 0.16;
    const s = this.st, d = this.dom, L = this._hud;
    const hull = Math.round(s.hull), boost = Math.round(s.boost * 20), ammo = Math.round(s.ammo / 10) * 10, spd = Math.round(s.speed * 1.944 / 5) * 5;
    if (L.hull !== hull) { L.hull = hull; d.hullBar.style.transform = `scaleX(${clamp(hull / 100, 0, 1)})`; d.hull.classList.toggle('low', hull < 30); }
    if (L.boost !== boost) { L.boost = boost; d.boostBar.style.transform = `scaleX(${boost / 20})`; }
    if (L.ammo !== ammo) { L.ammo = ammo; d.ammoN.textContent = ammo; d.ammo.classList.toggle('low', ammo < 60); }
    if (L.spd !== spd) { L.spd = spd; d.spd.textContent = spd; }
    const fight = this.phase === 'leg2' || this.phase === 'boss'; const rt = fight ? 'K' + this.stats.kills : this.gateIdx + '/' + this.gates.length;
    if (L.rt !== rt) { L.rt = rt; d.rngL.textContent = fight ? 'SPLASHED' : 'RINGS'; d.rng.textContent = fight ? String(this.stats.kills) : rt; }
    const B = this.boss; const bossOn = B && B.alive;
    if (L.bossOn !== bossOn) { L.bossOn = bossOn; d.b.style.display = bossOn ? '' : 'none'; if (bossOn) d.bn.textContent = B.name; }
    if (bossOn) { const f = Math.round(clamp(B.hp / B.maxHp, 0, 1) * 100); if (L.bhp !== f) { L.bhp = f; d.bhp.style.transform = `scaleX(${f / 100})`; } }
  }
  /** off-screen arrow toward the next ring / the boss (throttled) */
  _arrowTick(dt, target) {
    this._arrowT -= dt; if (this._arrowT > 0) return; this._arrowT = 0.1;
    const d = this.dom, cam = this.ctx.cam.cam; let show = false;
    if (target) {
      _a.copy(target).project(cam); const behind = _a.z > 1; let x = _a.x, y = _a.y; if (behind) { x = -x; y = -y; }
      if (behind || Math.abs(x) > 0.92 || Math.abs(y) > 0.9) { const m = Math.max(Math.abs(x) / 0.86, Math.abs(y) / 0.8, 0.001); x /= m; y /= m; if (behind && Math.abs(x) < 0.5 && Math.abs(y) < 0.5) { y = -0.8; }
        const px = (x * 0.5 + 0.5) * window.innerWidth, py = (-y * 0.5 + 0.5) * window.innerHeight, ang = Math.atan2(x, y);
        d.a.style.transform = `translate(${px.toFixed(0)}px,${py.toFixed(0)}px) translate(-50%,-50%) rotate(${ang.toFixed(2)}rad)`; show = true; }
    }
    if (this._arrowOn !== show) { this._arrowOn = show; d.a.style.opacity = show ? 0.95 : 0; }
  }
  warn(text, secs = 1.2) { const w = this.dom.w; w.textContent = text; w.style.opacity = 1; this._warnT = secs; }

  // ------------------------------------------------------------------------------------------------ radio captions
  /** say(key) picks a random line of RADIO[key]; once=true only ever says it once; gap = min seconds between lines of that key */
  say(key, { once = false, gap = 0, urgent = false, all = false } = {}) {
    const set = RADIO[key]; if (!set) return; const m = this._said[key] || (this._said[key] = { n: 0, t: -1e9 });
    if (once && m.n) return; if (this.time - m.t < gap) return; m.n++; m.t = this.time;
    const lines = all ? set : [set[(m.n - 1 + (once ? 0 : Math.floor(Math.random() * set.length))) % set.length]];
    if (urgent) this.radioQ.length = 0; else if (this.radioQ.length > 3) return;
    for (const l of lines) this.radioQ.push(l);
  }
  _radioTick(dt) {
    if (this._warnT > 0) { this._warnT -= dt; if (this._warnT <= 0) this.dom.w.style.opacity = 0; }
    if (this.radioT > 0) { this.radioT -= dt; if (this.radioT <= 0) { this.dom.r.classList.remove('on'); this.radioGap = 0.45; if (this._static) { this._static.stop(0.2); this._static = null; } } return; }
    if (this.radioGap > 0) { this.radioGap -= dt; return; }
    const l = this.radioQ.shift(); if (!l) return;
    const ctx = this.ctx, d = this.dom, who = WHO[l[0]] || ctx.chars.get(l[0]) || { name: l[0] }, id = WHO[l[0]] ? WHO[l[0]].id : l[0];
    d.rn.textContent = (who.short || who.name || '') + (WHO[l[0]] ? ' \u00b7 ' + WHO[l[0]].title : ''); d.rt.textContent = l[1]; d.rp.style.backgroundImage = '';
    ctx.chars.portrait(id, ctx.renderer).then((u) => { if (u && d.rt.textContent === l[1]) d.rp.style.backgroundImage = `url(${u})`; }).catch(() => {});
    d.r.classList.add('on'); this.radioT = clamp(1.7 + l[1].length * 0.05, 2.4, 6.5);
    ctx.audio.sfx('radio', { volume: 0.55 }); if (this._static) this._static.stop(0.1); this._static = ctx.audio.play('amb:radio_static', { loop: true, volume: 0.07, fadeIn: 0.1 });
    const stat = this._static; setTimeout(() => { if (stat) stat.stop(0.5); if (this._static === stat) this._static = null; }, 900);
  }

  // ------------------------------------------------------------------------------------------------ course set-up
  setGates(list, color) {
    this.gates = list; this.gateIdx = 0; this.gateColor = color || 0xffd65a;
    for (let i = 0; i < this.rings.count; i++) { if (i < list.length) this._drawGate(i); else { this.rings.hide(i); this.ringGlow.hide(i); } }
    this.rings.flush(); this.ringGlow.flush();
  }
  _drawGate(i) {
    const g = this.gates[i]; _q.setFromUnitVectors(FWD, g.n);
    const next = i === this.gateIdx, k = g.state === 1 ? 0.55 : next ? 1.0 + Math.sin(this.time * 6) * 0.05 : 1;
    if (g.state === 2 || (g.state === 1 && g.fade <= 0)) { this.rings.hide(i); this.ringGlow.hide(i); return; }
    this.rings.set(i, g.p, _q, g.r * k); this.ringGlow.set(i, g.p, _q, g.r * k);
    _col.set(g.state === 1 ? 0x7dff9a : next ? this.gateColor : 0xffffff); if (next) _col.multiplyScalar(2.4); else if (g.state === 0) _col.multiplyScalar(0.9);
    this.rings.color(i, _col); this.ringGlow.color(i, _col);
  }
  placeCrates(curve, n, rng, lateral = 34) {
    this.crates.length = 0;
    for (let i = 0; i < n; i++) { const t = (i + 0.55) / n, p = curve.getPointAt(t), tg = curve.getTangentAt(t); _a.crossVectors(tg, UP).normalize(); const off = (rng() - 0.5) * 2 * lateral; this.crates.push({ p: p.clone().addScaledVector(_a, off).add(_b.set(0, (rng() - 0.5) * 22, 0)), got: false, ph: rng() * 6 }); }
    for (let i = 0; i < this.crateBox.count; i++) { this.crateBox.hide(i); this.crateChute.hide(i); }
  }

  // ------------------------------------------------------------------------------------------------ phases
  /** Start flying. route: 'out' (strip → the Anvil) or 'home' (the Anvil → strip). */
  begin(route, from) {
    const ctx = this.ctx, s = this.st; this.route = route; this.mode = 'takeoff'; this.time = 0;
    const runway = route === 'out' ? { p: V(STRIP.x, ctx.world.heightAt(STRIP.x, STRIP.z0 + 8), STRIP.z0 + 8), yaw: 0, len: STRIP.z1 - STRIP.z0 - 10 } : { p: V(LEDGE.x0 + 6, ISLE.y, LEDGE.z), yaw: Math.PI / 2, len: LEDGE.x1 - LEDGE.x0 + 16 };
    if (from) { runway.p.copy(from.p); runway.yaw = from.yaw; runway.len = from.len; }
    this.runway = runway; s.pos.copy(runway.p); s.pos.y += this.player.groundY; s.yaw = runway.yaw; s.pitch = 0.247; s.roll = 0; s.speed = 0; s.hull = Math.max(s.hull, 60); s.boost = 1; s.rollT = 0; s.invuln = 0;
    this.takeT = 0; this.player.setGear(true, true); this._applyPlane();
    ctx.setControlMode({ name: 'avenger', prompt: '', hideParty: true, update: (dt, players) => this.update(dt, players), exit: () => this._exit() });
    this.camChase = { object: this.player.object, offset: new THREE.Vector3(0, 5.4, -19), look: new THREE.Vector3(0, 3.2, 40), damping: 5.5, fov: 64, roll: 0.42 };
    ctx.cam.setChase(this.camChase); const cam = ctx.cam.cam; this._camFar = cam.far; this._camNear = cam.near; cam.far = 9000; cam.near = 0.5; cam.updateProjectionMatrix();
    this.hudRoot.style.display = ''; if (ctx.hud.inv) ctx.hud.inv.style.visibility = 'hidden'; if (ctx.hud.players) ctx.hud.players.style.visibility = 'hidden';
    const t = ctx.input.touch; if (t && t.setLabels) t.setLabels({ rt: 'GUNS', a: 'BOOST', b: 'ROLL', lt: 'BRAKE', x: 'GUNS', y: '\u2014', rb: '\u2014', lb: '\u2014' });
    this.engine = ctx.audio.play('amb:propeller', { loop: true, volume: 0.0, fadeIn: 0.5 }); this.engineIdle = ctx.audio.play('amb:propeller_idle', { loop: true, volume: 0.35, fadeIn: 0.4 });
    this.wind = ctx.audio.drone('wind'); this.rumbleDrone = ctx.audio.drone('rumble');
    ctx.audio.sfx('prop_start', { volume: 0.9 });
    // wingmen: line up behind on the strip (out) or already circling (home)
    this.wingmen.forEach((w, i) => { w.api.setGear(false, true); w.api.object.visible = true; w.pos.copy(s.pos).add(_a.set(w.slot.x, 90 + i * 14, w.slot.z - 260).applyAxisAngle(UP, s.yaw)); w.yaw = s.yaw; w.pitch = 0; w.roll = 0; w.entered = false; });
    this.reticle.visible = false; this.marker.visible = false;
    if (route === 'out') { this.phase = 'takeoff'; this.say('takeoff', { all: true }); }
    else { this.phase = 'takeoff2'; this.say('takeoff2', { all: true }); }
  }
  _setPhase(p) {
    const ctx = this.ctx, rng = ctx.rng; this.phase = p; this.phaseT = 0;
    if (p === 'leg1') { const g = gatesFrom(LEG1, 16, 17); this.curve = g.curve; this.setGates(g.gates, 0xffd65a); this.stats.ringsTotal += 16; this.placeCrates(g.curve, 10, rng); ctx.objectives.set('Fly to the Anvil', ['Thread the canyon rings', 'Clear the sky', 'Cross the storm', 'Land on the Anvil'], 'Flight 19'); ctx.tally.hint(FLIGHT_HINTS.basics); ctx.after(7, () => { if (this.alive && this.mode === 'fly') ctx.tally.hint(FLIGHT_HINTS.speed); }); if (ctx.party.p2Human) ctx.after(14, () => this.alive && ctx.tally.hint(FLIGHT_HINTS.p2)); }
    else if (p === 'leg2') { this.setGates([], 0); this.curve = null; this.wave = -1; this.waveT = 2.2; this.queue = null; ctx.objectives.done(0); ctx.music('dogfight'); this.say('leg2', { all: true, urgent: true }); ctx.tally.hint(FLIGHT_HINTS.fight); this.crates.length = 0; this._hideCrates(); this.checkpoint = { p: V(ARENA.x - 380, ARENA.y, ARENA.z + 180), yaw: Math.atan2(380, -180) }; }
    else if (p === 'leg3') { const g = gatesFrom(LEG3, 11, 19); this.curve = g.curve; this.setGates(g.gates, 0x9fd8ff); this.stats.ringsTotal += 11; this.placeCrates(g.curve, 5, rng, 26); ctx.objectives.done(1); this.say('leg2done', { all: true, urgent: true }); ctx.music('mystery'); this.region.setSky('storm'); this.storm = 0.01; ctx.after(5, () => { if (this.alive) { ctx.tally.hint(FLIGHT_HINTS.storm); this.say('storm', { all: true }); } }); }
    else if (p === 'boss') { this.setGates([], 0); this.curve = null; this._hideCrates(); this.crates.length = 0; ctx.objectives.done(2); ctx.objectives.current.steps[3].text = 'Bring down the Squall Queen'; ctx.hud.setObjective(ctx.objectives.current); this._spawnBoss(); ctx.music('dogfight'); this.say('boss', { all: true, urgent: true }); ctx.tally.hint(FLIGHT_HINTS.boss); this.checkpoint = { p: V(ISLE.x - 620, ISLE.y + 110, ISLE.z - 200), yaw: Math.atan2(620, 200) }; }
    else if (p === 'approach') { this._beginApproach(APPROACH, { touch: V(LEDGE.x0 + 16, ISLE.y, LEDGE.z), dir: V(1, 0, 0), roll: LEDGE.x1 - LEDGE.x0 - 34 }); ctx.objectives.current.steps[3].text = 'Land on the Anvil'; ctx.hud.setObjective(ctx.objectives.current); ctx.music('wonder'); ctx.tally.hint(FLIGHT_HINTS.land); this.say('approach', { all: true }); }
    else if (p === 'home') { const g = gatesFrom(HOME, 8, 24); this.curve = g.curve; this.setGates(g.gates, 0xffb070); this.placeCrates(g.curve, 5, rng, 20); ctx.objectives.set('Fly home', ['Follow the flight into the sunset', 'Land at the plateau'], 'Flight 19'); ctx.tally.hint(FLIGHT_HINTS.home); ctx.music('flight'); }
    else if (p === 'approachHome') { this._beginApproach(HOMEAPP, { touch: V(STRIP.x, ctx.world.heightAt(STRIP.x, STRIP.z0 + 22), STRIP.z0 + 22), dir: V(0, 0, 1), roll: 74 }); ctx.objectives.done(0); this.say('homeLand', { all: true }); }
  }
  _hideCrates() { for (let i = 0; i < this.crateBox.count; i++) { this.crateBox.hide(i); this.crateChute.hide(i); } this.crateBox.flush(); this.crateChute.flush(); }
  _beginApproach(points, runway) {
    const gates = points.map((p, i) => ({ p: p.clone(), n: runway.dir.clone(), r: 24 - i * 2, state: 0 })); for (const g of gates) g.n.y = -0.12, g.n.normalize();
    this.setGates(gates, 0x7dff9a); this.curve = null; this.landRunway = runway; this.goArounds = 0; this.talkDown = false; this.player.setGear(true);
    this.iaf = points[0].clone().addScaledVector(runway.dir, -520); this.iaf.y += 34;
    this.vector = _a.copy(this.st.pos).sub(points[0]).dot(runway.dir) > -280 ? 1 : 0;              // not behind the first ring yet: fly the pattern first
  }

  // ------------------------------------------------------------------------------------------------ the frame
  update(dt, players) {
    if (!this.alive || this.mode === 'off') return;
    const ctx = this.ctx, s = this.st; this.time += dt; this.phaseT = (this.phaseT || 0) + dt;
    for (const a of ctx.party.all()) if (!a.frozen || a.visible) { a.frozen = true; a.ghost = true; a.visible = false; a.root.visible = false; }   // P2 may have swapped crewmate mid-flight
    const p1 = players[0], p2 = players[1];
    if (this.mode === 'takeoff') this._takeoff(dt, p1);
    else if (this.mode === 'fly') this._fly(dt, p1);
    else if (this.mode === 'autoland') this._autoland(dt);
    this._applyPlane();
    this.player.spin(dt, this.mode === 'landed' ? 0.14 : 0.3 + s.throttle * 0.7);
    this._turret(dt, p2);
    this._wingmen(dt); this._enemies(dt); this._boss(dt); this._shots(dt); this._orbs(dt); this._gates(dt); this._crates(dt); this._storm(dt);
    for (const b of this.bolts) b.update(dt);
    this._sound(dt); this._radioTick(dt); this._hudTick(dt);
    // sprites
    const flying = this.mode === 'fly';
    this.reticle.visible = flying; if (flying) this.reticle.position.copy(s.pos).addScaledVector(this.fwd, 320);
const vec = this.landRunway && this.vector === 1;
    const tgt = flying ? (this.boss.alive ? this.boss.pos : vec ? this.iaf : this.gates[this.gateIdx] ? this.gates[this.gateIdx].p : this._nearestEnemy()) : null;
    this.marker.visible = !!(flying && this.gates[this.gateIdx]); if (this.marker.visible) { if (vec) this.marker.position.copy(this.iaf); else this.marker.position.copy(this.gates[this.gateIdx].p).add(_a.set(0, this.gates[this.gateIdx].r + 9, 0)); }
    this._arrowTick(dt, tgt);
    if (this.rays.mat.opacity > 0.004 || this.raysTarget) { this.rays.mat.opacity = damp(this.rays.mat.opacity, this.raysTarget || 0, 0.8, dt); this.rays.group.visible = this.rays.mat.opacity > 0.004; }
  }
  _nearestEnemy() { let best = null, bd = 1e12; for (const e of this.enemies) if (e.alive) { const d = e.pos.distanceToSquared(this.st.pos); if (d < bd) { bd = d; best = e.pos; } } return best; }

  _applyPlane() {
    const s = this.st, o = this.player.object; let roll = s.roll;
    if (s.rollT > 0) roll += s.rollDir * (1 - s.rollT / 0.72) * Math.PI * 2;
    o.position.copy(s.pos); o.rotation.set(-s.pitch, s.yaw, roll, 'YXZ');
    const cp = Math.cos(s.pitch); this.fwd.set(Math.sin(s.yaw) * cp, Math.sin(s.pitch), Math.cos(s.yaw) * cp); this.vel.copy(this.fwd).multiplyScalar(s.speed);
  }

  // ---- take-off roll: automatic, a little steering, always ends airborne (off the cliff edge if need be)
  _takeoff(dt, p) {
    const s = this.st, ctx = this.ctx, rw = this.runway; this.takeT += dt;
    const t = this.takeT; s.throttle = clamp(t / 2.2, 0.15, 1);
    if (t > 1.0) s.speed = Math.min(60, s.speed + dt * 15.5);
    const run = _a.copy(s.pos).sub(rw.p).setY(0).length();
    const lift = run > rw.len || s.speed >= 58;
    if (!this._lifted) s.pitch = damp(s.pitch, s.speed > 26 ? 0.03 : 0.247, 2.2, dt);
    s.pos.x += Math.sin(s.yaw) * s.speed * dt; s.pos.z += Math.cos(s.yaw) * s.speed * dt;
    const wh = this.player.wheelY(Math.max(0, s.pitch)), gy = ctx.world.heightAt(s.pos.x, s.pos.z) + wh;
    if (!this._lifted) { if (lift) { this._lifted = true; this._liftT = 0; this.say('airborne', { once: true }); ctx.input.rumbleAll({ weak: 0.4, strong: 0.2 }, 300); } s.pos.y = run <= rw.len ? gy : Math.max(gy, s.pos.y - dt * 5); if (Math.random() < dt * 14 && s.speed > 6) ctx.fx.dust(_b.copy(s.pos).setY(gy - wh + 0.2), 0x9a8a78, 2); if (s.speed > 4 && Math.random() < dt * 9) ctx.input.rumble(0, { weak: 0.12, strong: 0.2 }, 80); }
    else { this._liftT += dt; const k = this._liftT; s.pitch = damp(s.pitch, k < 0.7 ? -0.12 : 0.24, 2.2, dt); s.pos.y += Math.sin(s.pitch) * s.speed * dt; s.roll = damp(s.roll, -p.move.x * 0.25, 2, dt);
      if (k > 0.5) this.player.setGear(false);
      if (k > 2.6) { this.mode = 'fly'; this._lifted = false; s.throttle = 0.7; this._setPhase(this.route === 'out' ? 'leg1' : 'home'); this.checkpoint = { p: s.pos.clone(), yaw: s.yaw }; } }
  }

  // ---- free flight
  _fly(dt, p) {
    const s = this.st, ctx = this.ctx, inv = ctx.input.invertY ? -1 : 1;
    let sx = p.move.x, sy = p.move.y * inv;
    // throttle trim on the right stick / arrow keys / touch drag
    if (Math.abs(p.look.y) > 0.05) s.throttle = clamp(s.throttle + p.look.y * (p.lookIsDelta ? 0.9 : dt * 0.7), 0.35, 1);
    const brake = p.down('lt') ? 1 : 0, boosting = p.down('a') && s.boost > 0.02;
    if (boosting) { s.boost = Math.max(0, s.boost - dt * 0.3); if (!this._boosting) { ctx.audio.sfx('whoosh', { volume: 0.7 }); ctx.input.rumble(0, { weak: 0.5, strong: 0.2 }, 160); } }
    else s.boost = Math.min(1, s.boost + dt * (this.easy ? 0.16 : 0.1));
    this._boosting = boosting;
    // steering assist: toward the next ring / back into the play area / (easy) toward the nearest hostile
    let aimP = null, strength = this.assist;
    const g = this.gates[this.gateIdx];
    if (g) {
      aimP = _c.copy(g.p).addScaledVector(g.n, 30);
      if (this.landRunway) {   // approach: Taylor vectors you round to a fix behind the first ring, then it is rings to the deck
        strength = Math.max(strength, 0.45);
        if (this.vector === 1) { aimP.copy(this.iaf); strength = 1; if (_a.copy(s.pos).sub(this.iaf).length() < 170) this.vector = this.talkDown ? 2 : 0; }
        else if (this.vector === 2) strength = 1;
      }
    }
    else if (this.phase === 'leg2') { const dx = s.pos.x - ARENA.x, dz = s.pos.z - ARENA.z; if (dx * dx + dz * dz > ARENA.r * ARENA.r || s.pos.y > ARENA.y + 230) { aimP = _c.set(ARENA.x, ARENA.y, ARENA.z); strength = 1; } else if (this.easy) { const e = this._nearestEnemy(); if (e) { aimP = _c.copy(e); strength = 0.32; } } }
    else if (this.phase === 'boss' && this.boss.alive) { const d = _a.set(s.pos.x - ISLE.x, 0, s.pos.z - ISLE.z).length(); if (d > 900) { aimP = _c.copy(this.boss.pos); strength = 1; } else if (this.easy) { aimP = _c.copy(this.boss.pos); strength = 0.32; } }
    if (this.curve && g) { const dd = _a.copy(s.pos).sub(g.p).length(); if (dd > 520) strength = 1; }
    let rollT = sx * 1.08, pitchT = sy * 0.6;
    if (aimP && strength > 0) {
      const dx = aimP.x - s.pos.x, dy = aimP.y - s.pos.y, dz = aimP.z - s.pos.z, dh = Math.hypot(dx, dz);
      const yawErr = adelta(s.yaw, Math.atan2(dx, dz)), pitchWant = clamp(Math.atan2(dy, dh), -0.5, 0.5);
      const stick = Math.min(1, Math.hypot(sx, sy)), k = strength >= 1 ? 1 : strength * (1 - stick * 0.65);
      rollT += clamp(-yawErr * 2.4, -1, 1) * 1.0 * k; pitchT += (pitchWant - (strength >= 1 ? 0 : 0)) * k * (1 - Math.abs(sy) * 0.6);
    }
    rollT = clamp(rollT, -1.15, 1.15); pitchT = clamp(pitchT, -0.7, 0.7);
    // weather
    if (this.storm > 0.2) { const tb = (this.easy ? 0.05 : 0.11) * this.storm; rollT += Math.sin(this.time * 3.1) * tb + Math.sin(this.time * 7.3) * tb * 0.6; pitchT += Math.sin(this.time * 2.3 + 1) * tb * 0.5; }
    s.roll = damp(s.roll, rollT, 4.2, dt); s.pitch = damp(s.pitch, pitchT, 3.4, dt);
    const turn = (0.78 + brake * 0.38) * (boosting ? 0.85 : 1);
    s.yaw -= (s.roll / 1.08) * turn * dt;
    const want = 40 + s.throttle * 38 + (boosting ? 34 : 0) - brake * 22 - Math.sin(s.pitch) * 16;
    s.speed = damp(s.speed, want, boosting ? 2.2 : 1.1, dt);
    this._applyPlane(); s.pos.addScaledVector(this.fwd, s.speed * dt);
    if (this.camChase) { this.camChase.fov = damp(this.camChase.fov, boosting ? 76 : 64, 3, dt); if (ctx.cam.chase) ctx.cam.chase.fov = this.camChase.fov; }
    // barrel roll
    if (s.rollT > 0) s.rollT -= dt;
    else if (p.pressed('b')) { s.rollT = 0.72; s.rollDir = sx < -0.2 ? -1 : sx > 0.2 ? 1 : (s.roll < 0 ? -1 : 1); s.invuln = Math.max(s.invuln, 0.8); ctx.audio.sfx('whoosh', { volume: 0.9, rate: 0.8 }); ctx.input.rumble(0, { weak: 0.4, strong: 0.1 }, 220); }
    if (s.rollT > 0) { _a.crossVectors(this.fwd, UP).normalize(); s.pos.addScaledVector(_a, -s.rollDir * 26 * dt); }
    if (s.invuln > 0) s.invuln -= dt; if (s.bumpT > 0) s.bumpT -= dt;
    // guns
    s.fireT -= dt;
    if ((p.down('rt') || p.down('x')) && s.fireT <= 0) {
      if (s.ammo > 0) { s.fireT = 0.085; s.ammo--; this._fireGuns(); }
      else { s.fireT = 0.4; ctx.audio.sfx('empty', { volume: 0.6 }); }
    } else if (!p.down('rt') && !p.down('x') && s.ammo < 80) s.ammo += dt * 14;                      // Dottie's hand-cranked belt feed: never truly dry
    // world limits
    if (s.pos.y < DECK + 9) { s.pos.y = DECK + 9; s.pitch = Math.max(s.pitch, 0.22); if (s.bumpT <= 0) { s.bumpT = 1.6; ctx.cam.shake(0.5, 0.4); ctx.input.rumble(0, { weak: 0.5, strong: 0.6 }, 260); this.say('deck', { gap: 14 }); if (!this.easy) this._hurt(4, true); } }
    if (s.pos.y > 430) { s.pos.y = 430; s.pitch = Math.min(s.pitch, -0.05); }
    const gy = ctx.world.heightAt(s.pos.x, s.pos.z);
    if (gy > -500 && s.pos.y < gy + 3.2 && !(this.landRunway && this.gateIdx >= this.gates.length)) { s.pos.y = gy + 3.4; s.pitch = Math.max(s.pitch, 0.3); this._bump(null); }
    for (const r of this.rocks) { const dx = s.pos.x - r.x, dy = s.pos.y - r.cy, dz = s.pos.z - r.z, rr = r.cr + 4; if (dx * dx + dy * dy + dz * dz < rr * rr) { this._bump(r); break; } }
    if (s.hitFlash > 0) s.hitFlash -= dt;
    // phase logic
    if (this.phase === 'leg2') this._waves(dt);
  }
  _bump(rock) {
    const s = this.st, ctx = this.ctx;
    if (rock) { _a.set(s.pos.x - rock.x, s.pos.y - rock.cy, s.pos.z - rock.z).normalize(); s.pos.set(rock.x + _a.x * (rock.cr + 5), rock.cy + _a.y * (rock.cr + 5), rock.z + _a.z * (rock.cr + 5)); const want = Math.atan2(_a.x, _a.z); s.yaw += adelta(s.yaw, want) * 0.3; s.pitch = clamp(s.pitch + _a.y * 0.5, -0.4, 0.5); }
    if (s.bumpT > 0) return; s.bumpT = 1.0; this.stats.bumps++;
    s.speed *= 0.72; ctx.cam.shake(0.9, 0.5); ctx.input.rumbleAll({ weak: 0.8, strong: 1 }, 320); ctx.audio.sfx('deploy', { volume: 1 }); ctx.audio.sfx('hit', { volume: 0.9, rate: 0.7 }); ctx.fx.spark(_b.copy(s.pos).addScaledVector(this.fwd, 3)); ctx.fx.dust(s.pos, 0x8a8078, 10);
    this.say('bump', { gap: 9 }); if (!this.easy) this._hurt(this.hard ? 20 : 13, true);
  }
  _hurt(n, silent) {
    const s = this.st, ctx = this.ctx; if (s.invuln > 0 || this.mode !== 'fly') return false;
    n *= ctx.difficulty.playerDamageTaken; s.hull -= n; s.hitFlash = 0.3; s.invuln = Math.max(s.invuln, 0.35);
    if (!silent) { ctx.cam.shake(0.6, 0.3); ctx.input.rumbleAll({ weak: 0.6, strong: 0.9 }, 200); ctx.audio.sfx('hit', { volume: 1 }); ctx.audio.sfx('deploy', { volume: 0.7, rate: 1.3 }); ctx.fx.spark(s.pos); this.say('hurt', { gap: 16 }); }
    if (s.hull <= 0) { if (this.easy) { s.hull = 12; s.invuln = 2.5; this.say('respawn', { gap: 20 }); } else this._respawn(); }
    return true;
  }
  _respawn() {
    const s = this.st, ctx = this.ctx; const g = this.gates[Math.max(0, this.gateIdx - 1)], cp = this.checkpoint;
    ctx.tally.nearMiss('vonderau', 'The Commander has flown the aircraft into something. That is {n}. Slim is delighted.');
    if (g && this.gateIdx > 0) { s.pos.copy(g.p).addScaledVector(g.n, -70); s.yaw = Math.atan2(g.n.x, g.n.z); }
    else if (cp) { s.pos.copy(cp.p); s.yaw = cp.yaw; }
    s.pitch = 0; s.roll = 0; s.speed = 60; s.hull = 65; s.invuln = 3; s.boost = 1; ctx.cam._first = true; this.say('respawn', { urgent: true }); ctx.fx.glow(s.pos, 0x8ff0e0, 30); ctx.audio.sfx('fail', { volume: 0.5 });
    for (const o of this.orbs) o.on = false;
  }

  _fireGuns() {
    const s = this.st, ctx = this.ctx, o = this.player.object; s.gunSide ^= 1; o.updateMatrixWorld();
    const muzzle = _a.copy(this.player.muzzles[s.gunSide]).applyMatrix4(o.matrixWorld);
    // aim assist: converge on the best hostile inside the cone
    let best = null, bc = Math.cos(this.cone), bp = _d;
    const test = (e) => { const dist = e.pos.distanceTo(s.pos); if (dist > 620) return; const t = dist / 430; _b.copy(e.pos).addScaledVector(e.vel, t).sub(muzzle).normalize(); const c = _b.dot(this.fwd); if (c > bc) { bc = c; best = e; bp.copy(_b); } };
    for (const e of this.enemies) if (e.alive) test(e); if (this.boss.alive) test(this.boss);
    const dir = best ? bp : _b.copy(this.fwd); this.lockOn = best; this.lockT = 0.25;
    dir.x += (Math.random() - 0.5) * 0.012; dir.y += (Math.random() - 0.5) * 0.012; dir.z += (Math.random() - 0.5) * 0.012; dir.normalize();
    this._shot(muzzle, dir, 430 + s.speed * 0.3, 6, true);
    if ((this._gunSnd = (this._gunSnd || 0) + 1) % 2 === 0) ctx.audio.sfx('rifle', { volume: 0.34, rate: 1.35 });
    ctx.input.rumble(0, { weak: 0.22, strong: 0.1 }, 50);
    if (Math.random() < 0.5) ctx.fx.burst({ pos: muzzle, count: 2, color: 0xffe2a0, speed: 12, dir: this.fwd, spread: 0.3, life: 0.08, size: 1.2 });
  }
  _shot(p, dir, speed, dmg, pl) { for (const sh of this.shots) if (!sh.on) { sh.on = true; sh.p.copy(p); sh.v.copy(dir).multiplyScalar(speed); sh.life = 1.5; sh.dmg = dmg; sh.pl = pl; return; } }
  _shots(dt) {
    const ctx = this.ctx; let i = 0;
    for (const sh of this.shots) {
      const idx = i++; if (!sh.on) continue;
      sh.life -= dt; _a.copy(sh.p); sh.p.addScaledVector(sh.v, dt);
      let hit = null;
      if (sh.life > 0) { for (const e of this.enemies) if (e.alive && this._segHit(_a, sh.p, e.pos, e.r * (this.easy ? 1.5 : 1.15))) { hit = e; break; } if (!hit && this.boss.alive && this._segHit(_a, sh.p, this.boss.pos, this.boss.r)) hit = this.boss; }
      if (hit) { this._damage(hit, sh.dmg, sh.pl); ctx.fx.burst({ pos: sh.p, count: 4, color: 0xffe2a0, color2: 0xff5a20, speed: 14, life: 0.25, size: 1.6 }); }
      if (hit || sh.life <= 0) { sh.on = false; this.tracers.hide(idx); continue; }
      _q.setFromUnitVectors(FWD, _b.copy(sh.v).normalize()); this.tracers.set(idx, sh.p, _q, 1);
    }
    this.tracers.flush();
    if (this.lockT > 0) this.lockT -= dt; const L = this.lockOn; this.lock.visible = !!(L && L.alive && this.lockT > 0 && this.mode === 'fly'); if (this.lock.visible) this.lock.position.copy(L.pos);
  }
  _segHit(a, b, c, r) { _c.copy(b).sub(a); const l2 = _c.lengthSq(); const t = l2 > 0 ? clamp(_d.copy(c).sub(a).dot(_c) / l2, 0, 1) : 0; _d.copy(a).addScaledVector(_c, t); return _d.distanceToSquared(c) < r * r; }
  _damage(e, n, byPlayer) {
    const ctx = this.ctx; e.hp -= n; e.flash = 0.12; if (e.vis.flash) e.vis.flash(0xffffff, 0.9);
    if (byPlayer) ctx.input.rumble(0, { weak: 0.15, strong: 0.05 }, 40);
    if (e === this.boss) { if (e.hp <= 0) this._bossDown(); return; }
    if (e.hp <= 0 && e.alive) this._kill(e, byPlayer);
  }
  _kill(e, byPlayer) {
    const ctx = this.ctx; e.alive = false; e.dying = 0.9; this.stats.kills++; if (e.vis.play) e.vis.play('death', { force: true });
    ctx.fx.explosion(e.pos, 4.5); ctx.fx.burst({ pos: e.pos, count: 26, color: 0xffd27a, color2: 0xff3a10, speed: 38, life: 0.9, size: 3.5, drag: 1.5 });
    const d = e.pos.distanceTo(this.st.pos); ctx.audio.sfx('explode', { volume: clamp(1.2 - d / 500, 0.25, 1) }); if (d < 160) { ctx.cam.shake(0.4, 0.3); ctx.input.rumbleAll({ weak: 0.5, strong: 0.5 }, 180); }
    ctx.save.data.stats.kills++;
    if (e.anchor && byPlayer) this.say('thanks', { gap: 8 }); else this.say('kill', { gap: 6.5 });
    if (Math.random() < 0.35) this.st.ammo = Math.min(this.ammoMax, this.st.ammo + 40);
  }

  // ---- turret: player two aims it; otherwise the computer crewmate does
  _turret(dt, p2) {
    const T = this.turret, ctx = this.ctx, api = this.player, human = !!(ctx.party.p2Human && p2 && p2.connected), flying = this.mode === 'fly';
    T.cd -= dt; api.object.updateMatrixWorld(); _q.copy(api.object.quaternion);
    let fire = false;
    if (human) {
      const lx = Math.abs(p2.look.x) > Math.abs(p2.move.x) ? p2.look.x : p2.move.x, ly = Math.abs(p2.look.y) > Math.abs(p2.move.y) ? p2.look.y : p2.move.y;
      T.yaw -= lx * dt * 2.4; T.pitch = clamp(T.pitch + ly * dt * 1.6, -0.25, 1.35); fire = flying && (p2.down('rt') || p2.down('x') || p2.down('a'));
      // light assist: nudge toward a hostile close to the line of fire
      _f.set(Math.sin(T.yaw) * Math.cos(T.pitch), Math.sin(T.pitch), -Math.cos(T.yaw) * Math.cos(T.pitch)).applyQuaternion(_q);
      this.tReticle.visible = flying; this.tReticle.position.copy(this.st.pos).addScaledVector(_f, 260);
    } else {
      this.tReticle.visible = false;
      let best = null, bd = 330 * 330; if (flying) { for (const e of this.enemies) if (e.alive) { const d = e.pos.distanceToSquared(this.st.pos); if (d < bd) { bd = d; best = e; } } if (!best && this.boss.alive && this.boss.pos.distanceToSquared(this.st.pos) < 420 * 420) best = this.boss; }
      if (best) { _a.copy(best.pos).addScaledVector(best.vel, 0.3).sub(this.st.pos).normalize().applyQuaternion(_q2.copy(_q).invert()); const wy = Math.atan2(_a.x, -_a.z), wp = Math.asin(clamp(_a.y, -1, 1)); const dy = adelta(T.yaw, wy); T.yaw += clamp(dy, -dt * 2.6, dt * 2.6); T.pitch = clamp(T.pitch + clamp(wp - T.pitch, -dt * 2, dt * 2), -0.25, 1.35); fire = Math.abs(dy) < 0.12 && Math.abs(wp - T.pitch) < 0.14; T.target = best; }
      else { T.yaw += adelta(T.yaw, 0) * Math.min(1, dt * 1.5); T.pitch = damp(T.pitch, 0.25, 1.5, dt); T.target = null; }
      _f.set(Math.sin(T.yaw) * Math.cos(T.pitch), Math.sin(T.pitch), -Math.cos(T.yaw) * Math.cos(T.pitch)).applyQuaternion(_q);
    }
    api.turret.rotation.y = -T.yaw; api.gun.rotation.x = T.pitch;
    if (fire && T.cd <= 0) {
      T.cd = human ? 0.1 : 0.16; _a.copy(api.turret.position).applyMatrix4(api.object.matrixWorld).addScaledVector(_f, 1.6);
      _b.copy(_f); if (!human && T.target) { const t = T.target.pos.distanceTo(_a) / 420; _b.copy(T.target.pos).addScaledVector(T.target.vel, t).sub(_a).normalize(); const sp = this.easy ? 0.02 : 0.045; _b.x += (Math.random() - 0.5) * sp; _b.y += (Math.random() - 0.5) * sp; _b.z += (Math.random() - 0.5) * sp; _b.normalize(); }
      this._shot(_a, _b, 420, human ? 6 : 3, human);
      if ((this._tSnd = (this._tSnd || 0) + 1) % 2 === 0) ctx.audio.sfx('gun', { volume: 0.22, rate: 1.5 });
      if (human) ctx.input.rumble(1, { weak: 0.2, strong: 0.08 }, 50); else if (this.time - T.said > 26) { T.said = this.time; this.say('turret', { gap: 26 }); }
    }
  }

  // ---- wingmen: formation flying, and a helping hand in a fight
  _wingmen(dt) {
    const s = this.st, fight = this.phase === 'leg2' || this.phase === 'boss', flying = this.mode !== 'off';
    for (const w of this.wingmen) {
      if (!w.api.object.visible) continue;
      w.wob += dt; const k = fight ? 2.4 : 1;
      _a.set(w.slot.x * k + Math.sin(w.wob * 0.5) * (fight ? 36 : 3), w.slot.y + Math.sin(w.wob * 0.8) * (fight ? 16 : 1.5), w.slot.z * (fight ? 0.2 : 1) + Math.cos(w.wob * 0.37) * (fight ? 70 : 4) + (fight ? 60 : 0));
      _a.applyAxisAngle(UP, s.yaw).add(s.pos);
      if (this.mode === 'autoland' || this.mode === 'landed' || this.mode === 'takeoff') { _a.set(w.slot.x * 2.2, 70 + w.slot.y * 3, w.slot.z * 2 - 120 + (this.mode === 'takeoff' ? -160 : 0)).applyAxisAngle(UP, s.yaw).add(s.pos); }
      const px = w.pos.x, py = w.pos.y, pz = w.pos.z;
      w.pos.lerp(_a, 1 - Math.exp(-(fight ? 0.9 : 1.6) * dt));
      const vx = (w.pos.x - px) / dt, vy = (w.pos.y - py) / dt, vz = (w.pos.z - pz) / dt, sp = Math.hypot(vx, vz);
      if (sp > 4) { const wy = Math.atan2(vx, vz), dy = adelta(w.yaw, wy); w.yaw += dy * Math.min(1, dt * 3); w.roll = damp(w.roll, clamp(-dy * 2.2, -0.9, 0.9), 3, dt); w.pitch = damp(w.pitch, clamp(Math.atan2(vy, sp), -0.4, 0.4), 3, dt); }
      w.api.object.rotation.set(-w.pitch, w.yaw, w.roll, 'YXZ'); w.api.spin(dt, 0.85);
      // gunnery: pick something in front, burn it down slowly
      w.fire -= dt;
      if (fight && flying) {
        if (!w.target || !w.target.alive || Math.random() < dt * 0.3) { w.target = null; let bd = 420 * 420; for (const e of this.enemies) if (e.alive) { const d = e.pos.distanceToSquared(w.pos); if (d < bd) { bd = d; w.target = e; } } if (!w.target && this.boss.alive && this.boss.pos.distanceToSquared(w.pos) < 520 * 520) w.target = this.boss; }
        if (w.target && w.fire <= 0) { w.fire = 0.2 + Math.random() * 0.25; _b.copy(w.target.pos).addScaledVector(w.target.vel, 0.4).sub(w.pos).normalize(); _b.x += (Math.random() - 0.5) * 0.06; _b.y += (Math.random() - 0.5) * 0.06; _b.normalize(); _c.copy(w.pos).addScaledVector(_b, 6); this._shot(_c, _b, 400, this.easy ? 2.2 : 1.5, false); }
      }
    }
  }

  // ---- hostiles
  _spawn(kind, pos, anchor) {
    for (const e of this.enemies) if (!e.alive && e.dying <= 0 && e.kind === kind) {
      e.alive = true; e.hp = e.maxHp = Math.round(e.K.hp * this.ctx.difficulty.enemyHp); e.pos.copy(pos); e.vel.set(0, 0, 0); e.root.visible = true; e.root.scale.setScalar(1); e.state = 'engage'; e.t = Math.random() * 3; e.cd = 2.5 + Math.random() * 4; e.anchor = anchor || null; e.tele = 0;
      this._newSlot(e); if (e.vis.play) e.vis.play('run', { force: true }); return e;
    }
    return null;
  }
  _newSlot(e) { const side = Math.random() < 0.5 ? -1 : 1; if (e.anchor) e.slot.set(side * 14, 6, -58); else e.slot.set(side * (24 + Math.random() * 100), -16 + Math.random() * 60, 120 + Math.random() * 150); }
  _waves(dt) {
    const s = this.st; let alive = 0; for (const e of this.enemies) if (e.alive) alive++;
    const waves = this.easy ? 3 : 4, cap = this.easy ? 4 : this.hard ? 7 : 6;
    this.waveT -= dt;
    if (!this.queue || !this.queue.length) {
      if (alive > 0 || this.waveT > 0) return;
      this.wave++;
      if (this.wave >= waves) { this._setPhase('leg3'); return; }
      if (this.wave > 0) this.say('wave', { gap: 4 });
      this.queue = WAVES[this.wave].slice(); if (this.hard) this.queue.push('wasp', 'drone'); this.tailed = false; this.waveT = 0;
    }
    if (this.waveT > 0 || alive >= cap) return;
    // bring in the next two, from ahead and a little to one side
    for (let k = 0; k < 2 && this.queue.length && alive < cap; k++) {
      const kind = this.queue[0], a = (Math.random() - 0.5) * 1.5;
      _a.set(Math.sin(s.yaw + a) * (480 + Math.random() * 160), -60 + Math.random() * 120, Math.cos(s.yaw + a) * (480 + Math.random() * 160)).add(s.pos); _a.y = clamp(_a.y, DECK + 50, 380);
      const anchor = kind === 'wasp' && this.wave > 0 && !this.tailed ? this.wingmen[1 + (this.wave % 2)] : null;
      const e = this._spawn(kind, _a, anchor); if (!e) break;
      this.queue.shift(); alive++; if (anchor) { this.tailed = true; this.ctx.after(3.5, () => { if (this.alive && e.alive) this.say('tail', { gap: 10 }); }); }
    }
    this.waveT = this.queue.length ? 2.8 : 2.4;
  }
  _enemies(dt) {
    const s = this.st, ctx = this.ctx, cd = ctx.difficulty.enemyCd; let nb = 0; const bp = this.blipPos;
    for (const e of this.enemies) {
      if (!e.alive) { if (e.dying > 0) { e.dying -= dt; e.root.scale.setScalar(Math.max(0.01, e.dying / 0.9)); e.pos.y -= dt * 30; e.root.rotation.z += dt * 6; if (e.vis.update) e.vis.update(dt, 0); if (e.dying <= 0) e.root.visible = false; } continue; }
      e.t += dt; e.cd -= dt;
      const anchorPos = e.anchor ? e.anchor.pos : s.pos, anchorYaw = e.anchor ? e.anchor.yaw : s.yaw;
      let goal = _a, speed = e.K.speed;
      if (e.state === 'engage') {
        goal.set(e.slot.x + Math.sin(e.t * 0.9) * 26, e.slot.y + Math.sin(e.t * 1.3) * 14, e.slot.z + Math.cos(e.t * 0.6) * 40).applyAxisAngle(UP, anchorYaw).add(anchorPos);
        if (!e.anchor && e.cd <= 0 && this.mode === 'fly') { e.state = 'tele'; e.tele = 0.55 * ctx.difficulty.enemyWindup; if (e.vis.flash) e.vis.flash(0xff2010, 1.6); ctx.audio.sfx(e.K.shoots ? 'ability' : 'growl', { volume: 0.5, rate: e.K.shoots ? 1.6 : 1.4 }); if (e.vis.play) e.vis.play(e.K.shoots ? 'shoot' : 'melee', { force: true }); }
      } else if (e.state === 'tele') {
        goal.copy(e.pos); e.tele -= dt; if (e.vis.flash && Math.random() < dt * 14) e.vis.flash(0xff2010, 1.6);
        if (e.tele <= 0) {
          if (e.K.shoots) { for (let i = 0; i < e.K.shoots; i++) this._orb(e.pos, i * 0.16); e.state = 'engage'; e.cd = (3.2 + Math.random() * 3) * cd; if (Math.random() < 0.4) this._newSlot(e); if (e.vis.play) e.vis.play('run'); }
          else { e.state = 'dive'; e.tele = 2.6; }
        }
      } else if (e.state === 'dive') {
        goal.copy(s.pos).addScaledVector(this.vel, 0.35); speed = e.K.speed * 1.55; e.tele -= dt;
        const d = e.pos.distanceTo(s.pos);
        if (d < 11) { if (this._hurt(9)) this.warn('Stung!'); e.state = 'break'; e.tele = 1.6; _b.copy(e.pos).sub(s.pos).normalize(); e.vel.addScaledVector(_b, 60); }
        else if (e.tele <= 0) { e.state = 'break'; e.tele = 1.4; }
      } else {   // break away, then pick a new slot
        goal.set(e.slot.x * 2, 70, -90).applyAxisAngle(UP, anchorYaw).add(anchorPos); e.tele -= dt; if (e.tele <= 0) { e.state = 'engage'; e.cd = (2.4 + Math.random() * 3.5) * cd; this._newSlot(e); if (e.vis.play) e.vis.play('run'); }
      }
      // steer: chase the goal, matching the anchor's velocity so slots hold in a moving fight
      _b.copy(goal).sub(e.pos); const dist = _b.length(); if (dist > 0.01) _b.multiplyScalar(Math.min(speed, dist * 1.6) / dist);
      if (e.state === 'engage' || e.state === 'break') _b.addScaledVector(this.vel, e.anchor ? 1 : 0.92);
      e.vel.lerp(_b, 1 - Math.exp(-2.2 * dt)); e.pos.addScaledVector(e.vel, dt);
      if (e.pos.y < DECK + 16) e.pos.y = DECK + 16;
      // face: shooters look at the player, wasps along their flight
      if (e.K.shoots || e.state === 'tele') _c.copy(s.pos); else _c.copy(e.pos).add(e.vel);
      e.root.lookAt(_c);
      if (e.vis.update) e.vis.update(dt, 5); if (e.vis.tickFlash) e.vis.tickFlash(dt);
      if (nb < 16) { bp[nb * 3] = e.pos.x; bp[nb * 3 + 1] = e.pos.y; bp[nb * 3 + 2] = e.pos.z; nb++; }
    }
    if (this._nb !== nb || nb) { this._nb = nb; this.blips.geometry.setDrawRange(0, this.mode === 'fly' ? nb : 0); this.blips.geometry.attributes.position.needsUpdate = true; }
  }
  _orb(from, delay) {
    const s = this.st, ctx = this.ctx; const launch = () => { if (!this.alive || this.mode !== 'fly') return; for (const o of this.orbs) if (!o.on) { o.on = true; o.p.copy(from); const sp = 118, t = from.distanceTo(s.pos) / sp; _a.copy(s.pos).addScaledVector(this.vel, t * (this.easy ? 0.55 : 0.9)); const err = ctx.difficulty.enemySpread * 260; _a.x += (Math.random() - 0.5) * err; _a.y += (Math.random() - 0.5) * err; _a.z += (Math.random() - 0.5) * err; o.v.copy(_a).sub(from).normalize().multiplyScalar(sp); o.life = 5; ctx.audio.sfx('enemy_shoot', { volume: clamp(1 - from.distanceTo(s.pos) / 500, 0.1, 0.6) }); return; } };
    if (delay > 0) ctx.after(delay, launch); else launch();
  }
  _orbs(dt) {
    const s = this.st; let i = 0; _q.identity();
    for (const o of this.orbs) {
      const idx = i++; if (!o.on) continue; o.life -= dt; o.p.addScaledVector(o.v, dt);
      const d2 = o.p.distanceToSquared(s.pos);
      if (d2 < 36 && this.mode === 'fly') { if (this._hurt(8)) this.ctx.fx.burst({ pos: o.p, count: 12, color: 0xff5a9a, speed: 18, life: 0.4, size: 2 }); o.on = false; }
      if (o.life <= 0) o.on = false;
      if (!o.on) { this.orbPool.hide(idx); continue; }
      this.orbPool.set(idx, o.p, _q, 1 + Math.sin(this.time * 18 + idx) * 0.15);
    }
    this.orbPool.flush();
  }

  // ---- rings and crates
  _gates(dt) {
    const s = this.st, ctx = this.ctx, gs = this.gates; if (!gs.length) return;
    for (let i = 0; i < gs.length; i++) { const g = gs[i]; if (g.state === 1 && g.fade > 0) { g.fade -= dt; this._drawGate(i); } }
    const i = this.gateIdx, g = gs[i];
    if (g && this.mode === 'fly' && this.landRunway && this.vector === 1) { g.prev = undefined; this._drawGate(i); }
    else if (g && this.mode === 'fly') {
      this._drawGate(i);
      const d = _a.copy(s.pos).sub(g.p).dot(g.n);
      if (g.prev !== undefined && g.prev < 0 && d >= 0) {
        const lat = _a.copy(s.pos).sub(g.p).addScaledVector(g.n, -d).length();
        if (lat <= g.r * (this.easy ? 1.6 : 1.2)) { g.state = 1; g.fade = 1.2; this.stats.rings++; ctx.audio.sfx('pickup', { volume: 0.9, rate: 1 + i * 0.03 }); ctx.input.rumble(0, { weak: 0.3, strong: 0.1 }, 90); ctx.fx.burst({ pos: g.p, count: 30, color: this.gateColor, speed: 26, life: 0.7, size: 2.4, radius: g.r }); s.boost = Math.min(1, s.boost + 0.12); if (!this.landRunway) this.say('ringHit', { gap: 13 }); }
        else if (this.landRunway) { g.prev = d; this._goAround(); return; }
        else { g.state = 2; ctx.audio.sfx('deny', { volume: 0.35 }); this.say('ringMiss', { gap: 11 }); }
        this.gateIdx++; this._drawGate(i); if (gs[this.gateIdx]) this._drawGate(this.gateIdx);
        if (i === 3 && this.phase === 'leg1') this.say('canyon', { once: true, all: true });
        if (this.phase === 'home') { if (i === 1) this.say('homeA', { once: true }); if (i === 3) this.say('homeB', { once: true }); if (i === 4) this.say('homeC', { once: true, all: true }); if (i === 6) this.say('homeD', { once: true, all: true }); }
        if (this.gateIdx >= gs.length) this._legDone();
      }
      g.prev = d;
    }
    this.rings.flush(); this.ringGlow.flush();
  }
  _goAround() {
    this.goArounds++; const gs = this.gates;
    if (this.goArounds >= 2 || this.easy) { this.talkDown = true; this.say('talkDown', { urgent: true }); } else this.say('goAround', { urgent: true });
    for (const g of gs) { g.state = 0; g.prev = undefined; } this.gateIdx = 0; for (let i = 0; i < gs.length; i++) this._drawGate(i); this.vector = 1;
  }
  _legDone() {
    if (this.phase === 'leg1') this._setPhase('leg2');
    else if (this.phase === 'leg3') this._setPhase('boss');
    else if (this.phase === 'home') this._setPhase('approachHome');
    else if (this.landRunway) this._startAutoland();
  }
  _crates(dt) {
    const s = this.st, ctx = this.ctx, cs = this.crates; if (!cs.length) return; _q.identity();
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i]; if (c.got) continue; c.ph += dt; _a.copy(c.p); _a.y += Math.sin(c.ph * 0.7) * 3;
      _q.setFromAxisAngle(UP, c.ph * 0.4); this.crateBox.set(i, _a, _q, 1); _b.copy(_a); this.crateChute.set(i, _b, _q, 1);
      if (this.mode === 'fly' && _a.distanceToSquared(s.pos) < (this.easy ? 30 * 30 : 20 * 20)) {
        c.got = true; this.crateBox.hide(i); this.crateChute.hide(i); this.stats.crates++; s.ammo = Math.min(this.ammoMax, s.ammo + 160); s.hull = Math.min(100, s.hull + 14); s.boost = 1;
        ctx.audio.sfx('pickup', { volume: 1, rate: 0.8 }); ctx.fx.pickup(_a, 0xffd65a); ctx.fx.burst({ pos: _a, count: 20, color: 0xffd65a, speed: 20, life: 0.6, size: 2 }); ctx.input.rumble(0, { weak: 0.4, strong: 0.3 }, 120); ctx.toast('<b>Supply crate</b> \u2014 guns, hull patch, boost'); this.say('crate', { gap: 16 });
      }
    }
    this.crateBox.flush(); this.crateChute.flush();
  }

  // ---- the storm: lightning that announces itself, and turbulence you feel in your hands
  _storm(dt) {
    if (this.storm <= 0) return; const s = this.st, ctx = this.ctx, C = this.clouds;
    if (this.storm < 1 && this.stormTarget !== 0) this.storm = Math.min(1, this.storm + dt * 0.12);
    if (this.stormTarget === 0) { this.storm = Math.max(0, this.storm - dt * 0.25); if (this.storm <= 0) { for (const t of this.tele) { t.m.visible = false; t.t = 0; } return; } }
    // turbulence
    this.turbT -= dt; if (this.turbT <= 0 && this.mode === 'fly') { this.turbT = 0.35 + Math.random() * 0.5; const k = this.storm * (this.easy ? 0.5 : 1); ctx.cam.shake(0.22 * k, 0.4); ctx.input.rumbleAll({ weak: 0.22 * k, strong: 0.12 * k }, 220); }
    // ambient lightning in the cloud walls
    this.ambT -= dt; if (this.ambT <= 0) { this.ambT = 1.2 + Math.random() * 2.6; const a = Math.random() * 6.283, d = 500 + Math.random() * 700; _a.set(s.pos.x + Math.cos(a) * d, 260, s.pos.z + Math.sin(a) * d); _b.set(_a.x + (Math.random() - 0.5) * 120, DECK, _a.z + (Math.random() - 0.5) * 120); this.bolts[2].strike(_a, _b, 5); C.flashPos.copy(_a); C.flash = 0.8; const vol = clamp(1.1 - d / 1300, 0.2, 0.8); ctx.after(d / 900, () => this.alive && this._thunder(vol)); }
    // aimed strikes: a pale column first, then the bolt
    this.boltT -= dt;
    if (this.boltT <= 0 && this.mode === 'fly' && this.stormTarget !== 0) {
      this.boltT = (this.phase === 'boss' ? 4.2 : 2.6) * (this.easy ? 1.6 : 1) * (0.7 + Math.random() * 0.7);
      const lead = 1.35 * (this.easy ? 1.3 : 1) + 0.2; _a.copy(s.pos).addScaledVector(this.vel, lead); _c.crossVectors(this.fwd, UP).normalize(); _a.addScaledVector(_c, (Math.random() - 0.5) * 130);
      for (const t of this.tele) if (t.t <= 0) { t.t = t.d = lead; t.x = _a.x; t.z = _a.z; t.m.position.set(t.x, DECK, t.z); t.m.scale.set(26, 640, 26); t.m.visible = true; t.m.material.opacity = 0; break; }
    }
    for (const t of this.tele) {
      if (t.t <= 0) continue; t.t -= dt; const k = 1 - t.t / t.d; t.m.material.opacity = 0.07 + k * 0.22 + Math.sin(this.time * 30) * 0.04 * k; t.m.scale.x = t.m.scale.z = 26 - k * 8;
      if (t.t <= 0) {
        t.m.visible = false; _a.set(t.x + (Math.random() - 0.5) * 60, 460, t.z + (Math.random() - 0.5) * 60); _b.set(t.x, DECK, t.z); this.bolts[0].t > 0 ? this.bolts[1].strike(_a, _b, 6) : this.bolts[0].strike(_a, _b, 6);
        C.flashPos.set(t.x, s.pos.y, t.z); C.flash = 1; this._thunder(1); ctx.cam.shake(0.5, 0.35); ctx.input.rumbleAll({ weak: 0.7, strong: 0.5 }, 260);
        const d = Math.hypot(s.pos.x - t.x, s.pos.z - t.z);
        if (d < 30 && this.mode === 'fly') { if (this._hurt(this.hard ? 20 : 14)) { this.say('boltHit', { gap: 12, urgent: true }); this.warn('Struck!'); ctx.cam.shake(1.2, 0.6); ctx.input.rumbleAll({ weak: 1, strong: 1 }, 500); } }
        else if (d < 120) this.say('bolt', { gap: 22 });
      }
    }
  }
  _thunder(vol) { const ctx = this.ctx, a = ctx.audio;
    if (a.has('thunder')) { const f = a.files.thunder, url = Array.isArray(f) ? f[Math.floor(Math.random() * f.length)] : f; a.play(url, { volume: Math.min(1, vol * 1.1), rate: 0.92 + Math.random() * 0.16 }); if (vol > 0.8) a.play('assets/audio/sfx/k_scifi_lowFrequency_explosion_000.m4a', { volume: vol * 0.4, rate: 0.8 }); }   // recorded thunder; a sub thump under the close strikes
    else { a.sfx('explode', { volume: vol, rate: 0.5 + Math.random() * 0.12 }); a.play('assets/audio/sfx/k_scifi_lowFrequency_explosion_000.m4a', { volume: vol * 0.7, rate: 0.8 }); } }

  // ---- the Squall Queen
  _spawnBoss() {
    const B = this.boss, ctx = this.ctx; B.alive = true; B.dead = false; B.maxHp = B.hp = Math.round(1500 * ctx.difficulty.enemyHp); B.ang = Math.atan2(this.st.pos.z - ISLE.z, this.st.pos.x - ISLE.x) + Math.PI * 0.6; B.t = 0; B.cd = 5; B.cd2 = 9; B.root.visible = true; B.root.scale.setScalar(0.01); B.said = 0; B.brood = 0;
    B.pos.set(ISLE.x + Math.cos(B.ang) * 300, ISLE.y + 30, ISLE.z + Math.sin(B.ang) * 300); if (B.vis.play) B.vis.play('run', { force: true });
    ctx.audio.sfx('growl', { volume: 1, rate: 0.55 }); ctx.cam.shake(0.8, 1.2); ctx.input.rumbleAll({ weak: 0.6, strong: 0.9 }, 900);
  }
  _boss(dt) {
    const B = this.boss; if (!B.root.visible) return; const s = this.st, ctx = this.ctx;
    if (!B.alive) { if (B.dying > 0) { B.dying -= dt; B.pos.y -= dt * (26 + (3.2 - B.dying) * 16); B.root.rotation.z += dt * 0.9; B.root.rotation.x += dt * 0.4; if (Math.random() < dt * 7) { _a.copy(B.pos).add(_b.set((Math.random() - 0.5) * 40, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 40)); ctx.fx.explosion(_a, 6); ctx.audio.sfx('explode', { volume: 0.7 }); } if (B.vis.update) B.vis.update(dt, 0); if (B.dying <= 0 || B.pos.y < DECK - 30) { B.root.visible = false; B.dying = 0; this._afterBoss(); } } return; }
    B.t += dt; B.cd -= dt; B.cd2 -= dt; const sc = B.root.scale.x; if (sc < 1) B.root.scale.setScalar(Math.min(1, sc + dt * 0.8));
    const frac = B.hp / B.maxHp, speedK = frac < 0.35 ? 1.35 : 1;
    B.ang += dt * 0.115 * speedK; const R = 300 + Math.sin(B.t * 0.23) * 60;
    _a.set(ISLE.x + Math.cos(B.ang) * R, ISLE.y + 95 + Math.sin(B.t * 0.5) * 36, ISLE.z + Math.sin(B.ang) * R);
    B.vel.copy(_a).sub(B.pos).divideScalar(Math.max(dt, 0.001)).clampLength(0, 70); B.pos.addScaledVector(B.vel, dt);
    _c.copy(s.pos); B.root.lookAt(_c); B.crown.rotation.y += dt * 1.6; B.crown.children[1].rotation.z += dt * 2.2;
    if (B.vis.update) B.vis.update(dt, 5); if (B.vis.tickFlash) B.vis.tickFlash(dt);
    const cdK = ctx.difficulty.enemyCd;
    if (this.mode === 'fly') {
      if (B.tele > 0) { B.tele -= dt; B.crownMat.color.setRGB(4 + Math.sin(this.time * 40) * 2, 1.2, 1.6); if (B.tele <= 0) { B.crownMat.color.setRGB(2.2, 1.4, 3.6); const n = frac < 0.5 ? 7 : 5; for (let i = 0; i < n; i++) this._orb(_a.copy(B.pos).add(_b.set((i - n / 2) * 7, -6, 0)).clone(), i * 0.09); } }
      else if (B.cd <= 0) { B.cd = (5.5 - (1 - frac) * 2) * cdK; B.tele = 0.8 * ctx.difficulty.enemyWindup; ctx.audio.sfx('ability', { volume: 0.8, rate: 0.7 }); if (B.vis.play) B.vis.play('melee', { force: true }); this.warn('Incoming!', 0.9); }
      if (B.cd2 <= 0 && B.brood < 3) { B.cd2 = 15 * cdK; B.brood++; for (let i = 0; i < (this.easy ? 2 : 3); i++) this._spawn('wasp', _a.copy(B.pos).add(_b.set((i - 1) * 16, -12, 0)), null); ctx.audio.sfx('growl', { volume: 0.8, rate: 0.9 }); }
    }
    if (frac < 0.66 && B.said < 1) { B.said = 1; this.say('bossMid', { all: true, urgent: true }); }
    if (frac < 0.25 && B.said < 2) { B.said = 2; this.say('bossLow', { urgent: true }); }
  }
  _bossDown() {
    const B = this.boss, ctx = this.ctx; if (!B.alive) return; B.alive = false; B.dead = true; B.dying = 3.2; B.hp = 0; this.stats.kills++;
    for (const e of this.enemies) if (e.alive) this._kill(e, false); for (const o of this.orbs) o.on = false;
    ctx.fx.explosion(B.pos, 12); ctx.audio.sfx('explode', { volume: 1 }); ctx.audio.sfx('growl', { volume: 1, rate: 0.4 }); ctx.cam.shake(1.4, 1.2); ctx.input.rumbleAll({ weak: 1, strong: 1 }, 900);
    this.say('bossDead', { all: true, urgent: true }); ctx.music('triumph'); this.stormTarget = 0;
  }
  _afterBoss() {
    this.region.setSky('clear'); this.raysTarget = 0.34; this.rays.place(_a.set(ISLE.x - 120, ISLE.y + 760, ISLE.z), this.clouds.sun, 1100, 330, 150);
    this.ctx.after(2.2, () => { if (this.alive) this._setPhase('approach'); });
  }

  // ---- landing: the last ring hands over to a talk-down that always ends on the deck (with bounces)
  _startAutoland() {
    const s = this.st, rw = this.landRunway; this.mode = 'autoland'; this.reticle.visible = false; this.marker.visible = false; this.setGates([], 0); this.player.setGear(true);
    const hot = clamp((s.speed - 46) / 30, 0, 1), bounces = this.goArounds > 0 ? 2 : s.speed < 50 ? 1 : hot > 0.6 ? 3 : 2;
    const touch = rw.touch.clone(); touch.y += this.player.wheelY(0.1);
    const dist = touch.distanceTo(s.pos), T = clamp(dist / ((s.speed + 30) * 0.5), 2.2, 16);
    this.auto = { t: 0, T, p0: s.pos.clone(), v0: this.fwd.clone().multiplyScalar(Math.min(dist * 1.4, s.speed * T)), p1: touch, v1: rw.dir.clone().multiplyScalar(Math.min(dist * 1.4, 30 * T)), stage: 0, bounces, left: bounces, bt: 0, bd: 1, bh: 0, run: 0, speed: 30, yaw1: Math.atan2(rw.dir.x, rw.dir.z), rollLen: rw.roll };
    this.stats.bounces += bounces;
  }
  _autoland(dt) {
    const s = this.st, A = this.auto, ctx = this.ctx, rw = this.landRunway; A.t += dt; s.throttle = damp(s.throttle, 0.3, 2, dt); s.rollT = 0;
    if (A.stage === 0) {
      const k = Math.min(1, A.t / A.T), k2 = k * k, k3 = k2 * k;
      const h00 = 2 * k3 - 3 * k2 + 1, h10 = k3 - 2 * k2 + k, h01 = -2 * k3 + 3 * k2, h11 = k3 - k2;
      _a.copy(s.pos); s.pos.set(0, 0, 0).addScaledVector(A.p0, h00).addScaledVector(A.v0, h10).addScaledVector(A.p1, h01).addScaledVector(A.v1, h11);
      const gy = ctx.world.heightAt(s.pos.x, s.pos.z); if (gy > -500 && s.pos.y < gy + this.player.groundY) s.pos.y = gy + this.player.groundY;
      _b.copy(s.pos).sub(_a); const sp = _b.length() / Math.max(dt, 0.001); s.speed = damp(s.speed, clamp(sp, 30, 80), 4, dt);
      if (_b.lengthSq() > 1e-6) { const wy = Math.atan2(_b.x, _b.z), dy = adelta(s.yaw, wy); s.yaw += dy * Math.min(1, dt * 4); s.roll = damp(s.roll, clamp(-dy * 2, -0.7, 0.7) * (1 - k), 3, dt); s.pitch = damp(s.pitch, clamp(Math.atan2(_b.y, Math.hypot(_b.x, _b.z)), -0.3, 0.3) + k * 0.1, 3, dt); }
      if (k >= 1) { A.stage = 1; s.yaw = A.yaw1; this._touch(1); }
    } else {
      // bouncing roll-out along the runway
      A.speed = Math.max(0, A.speed - dt * (A.left > 0 || A.bt > 0 ? 8.5 : 14)); s.speed = A.speed; A.run += A.speed * dt;
      s.pos.x += rw.dir.x * A.speed * dt; s.pos.z += rw.dir.z * A.speed * dt; s.yaw = A.yaw1; s.roll = damp(s.roll, 0, 5, dt);
      const gy = rw.touch.y + this.player.wheelY(Math.max(0, s.pitch));
      if (A.bt > 0) { A.bt -= dt; const k = 1 - A.bt / A.bd; s.pos.y = gy + Math.sin(k * Math.PI) * A.bh; s.pitch = damp(s.pitch, 0.1 - k * 0.14, 5, dt); if (A.bt <= 0) this._touch(0); }
      else { s.pos.y = gy; s.pitch = damp(s.pitch, A.speed < 16 ? 0.247 : 0.05, 2.2, dt); if (Math.random() < dt * 12 && A.speed > 5) ctx.fx.dust(_b.copy(s.pos).setY(rw.touch.y + 0.2), 0x9a8a78, 2); }
      if (A.run > A.rollLen) A.speed = Math.min(A.speed, 6);
      if (A.speed <= 0.3 && A.bt <= 0) { this.mode = 'landed'; s.speed = 0; this.say(A.bounces >= 3 ? 'bounce3' : A.bounces === 2 ? 'bounce2' : 'bounce1', { urgent: true }); const where = this.phase === 'approach' ? 'isle' : 'home'; ctx.after(1.6, () => { if (this.alive) this.region.onLanded(where, A.bounces); }); }
    }
  }
  _touch(first) {
    const A = this.auto, ctx = this.ctx, s = this.st; ctx.audio.sfx('land', { volume: 1 }); ctx.audio.sfx('deploy', { volume: 0.8, rate: 0.7 }); ctx.cam.shake(0.7, 0.35); ctx.input.rumbleAll({ weak: 0.7, strong: 1 }, 260); ctx.fx.dust(_b.copy(s.pos).setY(s.pos.y - this.player.groundY + 0.2), 0x9a8a78, 14);
    if (A.left > 0) { const n = A.bounces - A.left; A.left--; A.bh = [3.2, 1.9, 1.0][n] || 0.8; A.bd = A.bt = [1.0, 0.8, 0.6][n] || 0.5; }
    void first;
  }

  // ---- engine / wind audio follow the throttle
  _sound(dt) {
    const s = this.st, k = this.mode === 'landed' ? 0 : clamp((s.speed - 20) / 70, 0, 1), thr = s.throttle + (this._boosting ? 0.35 : 0);
    if (this.engine) { this.engine.setVolume(0.22 + k * 0.4, 0.25); const src = this.engine.src; if (src && src.playbackRate) src.playbackRate.setTargetAtTime(0.72 + thr * 0.5 + Math.sin(s.pitch) * -0.08, src.context.currentTime, 0.2); }
    if (this.engineIdle) this.engineIdle.setVolume(0.38 * (1 - k), 0.3);
    if (this.wind) this.wind.set(0.05 + k * 0.22 + this.storm * 0.18, 420 + s.speed * 9);
    if (this.rumbleDrone) this.rumbleDrone.set(0.1 + thr * 0.16, 80 + thr * 70);
  }

  // ------------------------------------------------------------------------------------------------ leaving the cockpit
  /** Stop flying (after a landing). Leaves the aircraft where it stands. */
  end() {
    const ctx = this.ctx; this.mode = 'off'; this.landRunway = null; this.auto = null;
    for (const k of ['engine', 'engineIdle']) if (this[k]) { this[k].stop(0.8); this[k] = null; }
    for (const k of ['wind', 'rumbleDrone']) if (this[k]) { this[k].stop(0.8); this[k] = null; }
    if (this._static) { this._static.stop(0.1); this._static = null; }
    this.hudRoot.style.display = 'none'; if (ctx.hud.inv) ctx.hud.inv.style.visibility = ''; if (ctx.hud.players) ctx.hud.players.style.visibility = '';
    this.reticle.visible = this.lock.visible = this.marker.visible = this.tReticle.visible = false; this.dom.a.style.opacity = 0; this._arrowOn = false; this.dom.r.classList.remove('on'); this.radioQ.length = 0; this.radioT = 0;
    this.setGates([], 0); this._hideCrates(); for (const sh of this.shots) sh.on = false; for (let i = 0; i < this.tracers.count; i++) this.tracers.hide(i); this.tracers.flush(); for (const o of this.orbs) o.on = false; for (let i = 0; i < this.orbPool.count; i++) this.orbPool.hide(i); this.orbPool.flush();
    const cam = ctx.cam.cam; if (this._camFar) { cam.far = Math.max(this._camFar, 6000); cam.near = this._camNear; cam.updateProjectionMatrix(); }
    const t = ctx.input.touch; if (t && t.setLabels) t.setLabels({ rt: 'FIRE', a: 'A', b: 'B', lt: 'AIM', x: 'X', y: 'Y', rb: 'RB', lb: 'LB' });
    this.player.spin(0.016, 0.14);
  }
  _exit() { /* control mode replaced or cleared: nothing else to undo here (end() does it) */ }
  dispose() {
    this.alive = false; if (this.mode !== 'off') this.end();
    const ctx = this.ctx, cam = ctx.cam.cam; if (this._camFar) { cam.far = this._camFar; cam.near = this._camNear; cam.updateProjectionMatrix(); }
    if (this.hudRoot) this.hudRoot.remove(); const st = document.getElementById('f19-style'); if (st) st.remove();
    if (this.rays) this.rays.tex.dispose();
    this.enemies.length = 0; this.wingmen.length = 0; this.fleet = null; this.player = null; this.clouds = null;
  }
}
