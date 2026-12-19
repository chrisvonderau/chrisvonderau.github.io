// ─────────────────────────────────────────────────────────────────────────────────────────────
//  ROANOKE — the finale in the fog-bound woods. Light against fog:
//    the path  → light the lantern posts (each one is a checkpoint and a patch of safe ground)
//    the Hollow → light four braziers while a colonist works the Heart free; fetches burn in firelight
//    the keeper → the cold itself gets up; lure it into the light
//  Fetches are the will-o'-the-wisps seen from the wall: far off they are only a pale light, close to
//  they are a figure of mist. Procedural visual (three draw calls each), ordinary engine Actor + EnemyAI.
// ─────────────────────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { Actor, EnemyAI, PathAI } from '../../engine/actor.js';
import { HOLLOW, PATH, WICKET, height, Batcher } from './build.js';

const rnd = (a, b) => a + Math.random() * (b - a);
let SH = null;
function shared() {
  if (SH) return SH;
  const b = new Batcher(), I = new THREE.Matrix4();
  // shroud: a tall cone with a ragged hem
  const cone = new THREE.CylinderGeometry(0.11, 0.5, 1.55, 11, 5, true); const p = cone.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = (0.775 - y) / 1.55; if (k > 0.99) { const a = Math.atan2(p.getZ(i), p.getX(i)); const rag = Math.sin(a * 5) * 0.16 + Math.sin(a * 3 + 1) * 0.1; p.setY(i, y + rag + 0.08); p.setX(i, p.getX(i) * (1.05 + rag * 0.5)); p.setZ(i, p.getZ(i) * (1.05 + rag * 0.5)); } else { const w = 1 + Math.sin(y * 9) * 0.04; p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * w); } }
  cone.computeVertexNormals();
  b.add('body', cone, new THREE.Matrix4().makeTranslation(0, 0.92, 0), (x, y) => (y > 0.3 ? 0xdff4f0 : y > -0.3 ? 0xb8dcd8 : 0x86b4b4));
  const head = new THREE.SphereGeometry(0.19, 10, 8); b.add('body', head, new THREE.Matrix4().compose(new THREE.Vector3(0, 1.78, 0.02), new THREE.Quaternion(), new THREE.Vector3(0.92, 1.12, 1)), 0xe8f8f4);
  for (const s of [-1, 1]) b.add('body', new THREE.SphereGeometry(0.038, 6, 5), new THREE.Matrix4().makeTranslation(s * 0.07, 1.8, 0.175), 0x0a1620);     // hollow eyes
  void I;
  const arm = new THREE.ConeGeometry(0.07, 0.95, 5); arm.translate(0, -0.475, 0);
  for (const s of [-1, 1]) b.add('arms', arm, new THREE.Matrix4().compose(new THREE.Vector3(s * 0.2, 0, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, s * 0.22)), new THREE.Vector3(1, 1, 1)), (x, y) => (y > -0.4 ? 0xcfeae6 : 0x9cc8c8));
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  SH = { body: b.geometry('body'), arms: b.geometry('arms'), glow: tex, mat: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false, fog: true }) };
  return SH;
}
export function disposeFetchShared() { if (SH) { SH.body.dispose(); SH.arms.dispose(); SH.glow.dispose(); SH.mat.dispose(); SH = null; } }

const COLD = new THREE.Color(0x9fe6ff), ANGRY = new THREE.Color(0xff5a30), BURN = new THREE.Color(0xffc060), _col = new THREE.Color();

/** A figure of mist with a light in its chest. Implements the engine's character-visual interface. */
export class FetchVisual {
  constructor(o = {}) {
    const S = shared(); this.kind = 'fetch'; this.scale = o.scale ?? 1; this.height = 1.95 * this.scale; this.id = 'rk_fetch'; this.def = { id: 'rk_fetch' };
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.body.scale.setScalar(this.scale); this.root.add(this.body);
    this.mat = S.mat.clone(); if (o.tint) this.mat.color.set(o.tint);
    this.shroud = new THREE.Mesh(S.body, this.mat); this.shroud.frustumCulled = false; this.body.add(this.shroud);
    this.arms = new THREE.Mesh(S.arms, this.mat); this.arms.position.set(0, 1.42, 0.05); this.arms.frustumCulled = false; this.body.add(this.arms);
    this.core = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.glow, color: 0x9fe6ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.core.position.set(0, 1.25, 0); this.core.scale.setScalar(1.7); this.body.add(this.core);
    this.head = new THREE.Object3D(); this.head.position.y = this.height; this.root.add(this.head); this.hand = null;
    this.state = 'idle'; this.t = 0; this.clock = Math.random() * 20; this._flash = 0; this.burn = 0; this.appear = 0; this.actor = null; this.baseOpacity = o.opacity ?? 0.6;
  }
  has() { return true; }
  duration(s) { return s === 'melee' ? 0.6 : 0.5; }
  play(state, { force = false } = {}) { if (state === this.state && !force) return; this.state = state; this.t = 0; }
  flash() { this._flash = 0.14; }
  tickFlash() {}
  setTint() {}
  attach(o) { return o; }
  update(dt) {
    this.clock += dt; this.t += dt; const c = this.clock, a = this.actor, b = this.body;
    this.appear = Math.min(1, this.appear + dt * 1.6);
    if (this._flash > 0) this._flash -= dt; if (this.burn > 0) this.burn -= dt;
    let lean = 0, armX = Math.sin(c * 1.7) * 0.18, sy = 1, sxz = 1, op = this.baseOpacity * this.appear, coreS = 1.7 + Math.sin(c * 3.1) * 0.25;
    const windup = a && a.t.windup > 0;
    if (this.state === 'death') { const k = Math.min(1, this.t / 0.9); sy = 1 + k * 0.7; sxz = 1 - k * 0.75; op *= 1 - k; coreS *= 1 + k * 2.2; this.core.material.opacity = 1 - k; }
    else {
      this.core.material.opacity = this.appear;
      if (this.state === 'melee') { const k = Math.min(1, this.t / 0.6), s = Math.sin(k * Math.PI); lean = s * 0.5; armX = -1.1 * s - 0.3; }
      else if (windup) { lean = -0.28; armX = 0.9; coreS *= 1.35; }
      else if (this.state === 'hit') { op *= 0.5 + 0.5 * Math.sin(c * 60); }
      else if (this.state === 'walk' || this.state === 'run') { lean = 0.16; armX = -0.5 + Math.sin(c * 2.6) * 0.2; }
    }
    b.position.y = 0.16 + Math.sin(c * 2.1) * 0.09; b.rotation.x = lean; b.rotation.z = Math.sin(c * 1.3) * 0.07;
    b.scale.set(this.scale * sxz * (1 + Math.sin(c * 2.7) * 0.035), this.scale * sy * this.appear, this.scale * sxz * (1 + Math.cos(c * 2.3) * 0.035));
    this.arms.rotation.x = armX; this.mat.opacity = op * (this.burn > 0 ? 0.72 : 1);
    _col.copy(COLD); if (windup || this._flash > 0) _col.copy(ANGRY); else if (this.burn > 0) _col.lerp(BURN, 0.7);
    this.core.material.color.copy(_col); this.core.scale.setScalar(coreS * this.scale * 0.9);
  }
  dispose() { this.mat.dispose(); this.core.material.dispose(); }
}

/** Walks beside a leader without fighting (Eleanor with her lantern; the penitent on the way out). */
export class Follow {
  constructor(leader, side = 1.6, back = 1.4) { this.leader = leader; this.side = side; this.back = back; this.moving = false; this.paused = false; }
  update(a) {
    const it = a.intent; it.mx = it.mz = 0; it.run = true; it.face = null; it.jump = it.melee = it.fire = it.dodge = false;
    const L = this.leader(); if (!L || this.paused) return;
    const gx = L.pos.x - Math.sin(L.yaw) * this.back + Math.cos(L.yaw) * this.side, gz = L.pos.z - Math.cos(L.yaw) * this.back - Math.sin(L.yaw) * this.side;
    const dx = gx - a.pos.x, dz = gz - a.pos.z, d = Math.hypot(dx, dz);
    if (d > 26) { a.setPos(gx, gz, L.yaw); return; }
    if (d > (this.moving ? 0.6 : 2.0)) { it.mx = dx / d; it.mz = dz / d; it.run = d > 3.5; this.moving = true; } else { this.moving = false; it.face = L.pos; }
  }
}

function buildHeart() {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshStandardMaterial({ color: 0xdff6ff, emissive: 0x8fdcff, emissiveIntensity: 3.2, roughness: 0.2 })); core.scale.set(1, 1.2, 0.9); g.add(core);
  const cage = new THREE.MeshStandardMaterial({ color: 0x8f99a3, roughness: 0.3, metalness: 0.9 });
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.018, 6, 20), cage); r.rotation.set(i * 1.05, i * 0.6, 0); g.add(r); }
  for (const y of [-0.3, 0.3]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.08, 10), cage); cap.position.y = y; g.add(cap); }
  g.userData.core = core; return g;
}

export class Finale {
  /** R = the region module (lamps, posts, braziers, oak, springHouse, pool…). */
  constructor(ctx, R) {
    this.ctx = ctx; this.R = R; this.stage = 'off'; this.fetches = []; this.t = 0; this.burnT = 0; this.spawnT = 3; this.bellT = 8; this.wispT = 0;
    const d = ctx.difficulty.id; this.diff = d === 'easy' ? 0 : d === 'normal' ? 1 : 2;
    // heart, its fixed real light, and its glow in the lamp system (all created at load so the light count never changes)
    this.heart = buildHeart(); this.heart.visible = false; ctx.scene.add(this.heart);
    this.heartLight = new THREE.PointLight(0x9fe0ff, 0, 22, 1.6); ctx.scene.add(this.heartLight);
    this.heartLamp = R.lamps.add(0, -50, 0, { color: 0x9fe0ff, size: 4.6, pool: 6.5, power: 0, lit: false }); R.lamps.markMoving(this.heartLamp);
    this.eleanorLamp = R.lamps.add(0, -50, 0, { size: 2.6, pool: 4.8, power: 24, dist: 13, lit: false, safe: 0 }); R.lamps.markMoving(this.eleanorLamp);
    // distant wisps: one Points cloud
    const n = this.nWisps = ctx.renderer.level === 'low' ? 18 : 30, pos = new Float32Array(n * 3), col = new Float32Array(n * 3); this.wisps = [];
    for (let i = 0; i < n; i++) {
      let x, z, tries = 0; do { const k = Math.random(), s = PATH[1 + Math.floor(Math.random() * (PATH.length - 1))]; x = (i < n * 0.4 ? HOLLOW.x : s.x) + rnd(-22, 22); z = (i < n * 0.4 ? HOLLOW.z : s.z) + rnd(-18, 18); void k; } while (tries++ < 10 && (z < WICKET.z + 6 || Math.hypot(x - HOLLOW.x, z - HOLLOW.z) < 6));
      this.wisps.push({ x, z, r: rnd(1, 4), sp: rnd(0.15, 0.5), ph: rnd(0, 6), h: rnd(0.9, 2.6) });
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(HOLLOW.x, 0, 70), 200);
    this.wispPoints = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, map: shared().glow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, sizeAttenuation: true, toneMapped: false }));
    this.wispPoints.frustumCulled = false; this.wispPoints.renderOrder = 21; ctx.scene.add(this.wispPoints); this.wispK = 1;
    this.flames = [];
  }

  /** Put the Heart where this variant's thief left it. */
  placeHeart(spot) {
    const R = this.R, ctx = this.ctx; let p, work;
    if (spot === 'springhouse') { const x = R.springHouse.x - 0.2, z = R.springHouse.z - 3.4; const c = ctx.props.crate(0.9); c.position.set(x, height(x, z), z); c.rotation.y = 0.4; ctx.scene.add(c); ctx.world.addCircle(x, z, 0.6, { top: height(x, z) + 1, camera: false }); p = new THREE.Vector3(x, height(x, z) + 1.25, z); work = { x: x + 1.3, z: z - 0.5 }; }
    else if (spot === 'oak') { p = new THREE.Vector3(R.oak.x + 1.7, R.oak.y + 3.1, R.oak.z + 0.5); const ch = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.5, 0.03), new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.6, roughness: 0.5 })); ch.position.set(p.x, p.y + 1.0, p.z); ctx.scene.add(ch); this.chain = ch; work = { x: R.oak.x + 1.9, z: R.oak.z + 1.6 }; }
    else { const y = this.R.pool.position.y; p = new THREE.Vector3(HOLLOW.x, y + 0.42, HOLLOW.z); const ice = new THREE.Mesh(new THREE.CircleGeometry(3.3, 20), new THREE.MeshStandardMaterial({ color: 0xdff2f8, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.82, emissive: 0x6fb8d8, emissiveIntensity: 0.35 })); ice.rotation.x = -Math.PI / 2; ice.position.set(HOLLOW.x, y + 0.03, HOLLOW.z); ctx.scene.add(ice); this.ice = ice; work = { x: HOLLOW.x + 4.9, z: HOLLOW.z - 1.2 }; }
    this.heartPos = p; this.workSpot = work; this.heart.position.copy(p); this.heart.visible = true;
    this.heartLight.position.copy(p).y += 0.2; this.heartLight.intensity = 60;
    Object.assign(this.heartLamp, { x: p.x, y: p.y, z: p.z, lit: true });
  }

  // ------------------------------------------------------------------ fetches
  spawnFetch(x, z, o = {}) {
    const ctx = this.ctx, d = ctx.difficulty, boss = !!o.boss;
    const vis = new FetchVisual({ scale: boss ? 2.05 : rnd(0.92, 1.12), tint: boss ? 0xd8e8ff : undefined, opacity: boss ? 0.72 : 0.6 });
    const stats = { maxHp: Math.round((o.hp ?? 44) * d.enemyHp), speed: o.speed ?? (boss ? 3.3 : 3.9), meleeDmg: o.dmg ?? (boss ? 17 : 9), meleeRange: boss ? 3.1 : 2.0, meleeKnock: boss ? 7 : 3, radius: boss ? 0.95 : 0.45, rangedDmg: 9, fireCd: 1, projSpeed: 15, projColor: 0x9fe6ff, range: 26 };
    const a = new Actor(ctx.world, vis, { id: boss ? 'rk_keeper' : 'rk_fetch', charId: 'rk_fetch', name: boss ? o.name : '', team: 'enemy', pos: { x, z }, stats, loot: o.loot ?? [{ kind: 'health', chance: 0.22 * d.loot }, { kind: 'ammo', chance: 0.3 * d.loot }], onDeath: (act, by) => this._fetchDown(act, by) });
    vis.actor = a; a.silent = true; a.isFetch = true; a.boss = boss;
    a.controller = new EnemyAI(Object.assign({ aggro: 42, noLeash: true, attack: 'melee', attackCd: 1.7, windup: 0.5, wander: 3, group: 'fetch', strafes: true }, o.ai));
    if (boss) { a.stats.noStagger = true; ctx.hud.bossBar(a.name, a); }
    this.fetches.push(a);
    ctx.fx.burst({ pos: a.chest, count: 12, color: 0xbfeaff, color2: 0x6a9ab0, speed: 1.6, life: 0.9, size: 0.5, size2: 0.05, gravity: -0.6, drag: 1.5 });
    return a;
  }
  _fetchDown(a) {
    this.ctx.fx.burst({ pos: a.chest, count: 22, color: 0xdff6ff, color2: 0x7aa8c0, speed: 3, up: 1.2, life: 1.1, size: 0.6, size2: 0.05, gravity: -1.2, drag: 1.2 });
    const i = this.fetches.indexOf(a); if (i >= 0) this.fetches.splice(i, 1);
    this.killed = (this.killed || 0) + 1;
    if (a.boss) this._keeperDown(a);
  }
  alive() { let n = 0; for (const f of this.fetches) if (f.alive && !f.boss) n++; return n; }
  /** A point in the dark around a centre. */
  _darkPoint(cx, cz, r0, r1) {
    const R = this.R, b = this.ctx.world.bounds; let x = cx, z = cz;
    for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, r = rnd(r0, r1); x = cx + Math.cos(a) * r; z = cz + Math.sin(a) * r; if (b && b.minX !== undefined) { x = Math.max(b.minX + 2, Math.min(b.maxX - 2, x)); z = Math.max(b.minZ + 2, Math.min(b.maxZ - 2, z)); } if (!R.lamps.inLight(x, z)) break; }
    return { x, z };
  }

  // ------------------------------------------------------------------ flow
  /** o: {trust, worker (Actor), eleanor (Actor|null), variant, onDone()} */
  begin(o) {
    const ctx = this.ctx, R = this.R; Object.assign(this, { trust: o.trust, worker: o.worker, eleanor: o.eleanor, v: o.variant, onDone: o.onDone });
    this.stage = 'trail'; this.postsLit = 0; this.brLit = 0; this.killed = 0;
    ctx.world.peaceful = false;
    this.placeHeart(this.v.heartSpot);
    if (this.eleanor) { this.eleanorLamp.lit = true; this.eleanorLamp.safe = 4.6; }
    // lantern posts
    R.posts.forEach((p, i) => { p.it = ctx.world.addInteractable({ pos: { x: p.x, y: height(p.x, p.z), z: p.z }, radius: 2.6, label: 'Light the lantern', marker: true, markerColor: 0xffb454, once: true, onUse: () => this.lightPost(p) }); });
    if (this.trust >= 2) this.lightPost(R.posts[0], true);
    this._objTrail();
    ctx.world.addTrigger({ pos: { x: R.posts[1].x, z: R.posts[1].z - 4 }, radius: 7, onEnter: () => this._ambush(R.posts[1], this.diff === 0 ? 1 : 2, true) });
    ctx.world.addTrigger({ pos: { x: R.posts[3].x, z: R.posts[3].z - 5 }, radius: 7, onEnter: () => this._ambush(R.posts[3], this.diff === 0 ? 2 : 3, false) });
    ctx.world.addTrigger({ pos: { x: R.croTree.x, z: R.croTree.z - 2 }, radius: 5.5, onEnter: () => R.onCroTree && R.onCroTree() });
    ctx.world.addTrigger({ pos: { x: PATH[5].x, z: PATH[5].z - 1 }, radius: 6.5, onEnter: () => this.enterHollow() });
  }
  _objTrail() { const o = this.ctx.objectives; o.set('Into the fog', [`Light the lanterns along the path (${this.postsLit}/4)`, 'Follow the path to the Hollow'], 'The trail'); if (this.postsLit >= 4) o.done(0); }
  lightPost(p, quiet) {
    if (p.lit) return; const ctx = this.ctx; p.lit = true; p.lamp.lit = true; this.postsLit++; if (p.it) p.it.remove();
    const pos = { x: p.lamp.x, y: p.lamp.y, z: p.lamp.z };
    if (!quiet) { ctx.audio.sfx('ability', { pos, volume: 0.6 }); ctx.fx.ring({ x: p.x, y: height(p.x, p.z) + 0.1, z: p.z }, { color: 0xffb454, radius: p.lamp.safe, life: 0.8 }); ctx.fx.burst({ pos, count: 14, color: 0xffd080, color2: 0xff7020, speed: 2, life: 0.6, size: 0.3 }); ctx.input.rumbleAll({ weak: 0.3, strong: 0.2 }, 160); this._scorch(p.x, p.z, p.lamp.safe, 26); }
    ctx.setCheckpoint(p.x, p.z - 2.2, 0);
    if (this.stage === 'trail') { const s = ctx.objectives.current.steps[0]; if (s) { s.text = `Light the lanterns along the path (${this.postsLit}/4)`; ctx.hud.setObjective(ctx.objectives.current); if (this.postsLit >= 4) ctx.objectives.done(0); } }
  }
  /** Firelight flaring up hurts every fetch inside it. */
  _scorch(x, z, r, dmg) { for (const f of this.fetches.slice()) if (f.alive && Math.hypot(f.pos.x - x, f.pos.z - z) < r) { f.visual.burn = 0.8; f.damage(dmg, null, { silent: true }); } }
  _ambush(post, n, first) {
    if (this.stage !== 'trail') return; const ctx = this.ctx;
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; this.spawnFetch(post.x + s * rnd(9, 12), post.z + rnd(2, 8)); }
    ctx.audio.sfx('growl', { volume: 0.35, rate: 1.7 });
    if (first) { ctx.tally.hint('The lights have noticed us. They <b>flinch from flame</b>: light the lantern post with <b>Y</b> and fight inside its glow. They burn there.'); if (this.eleanor) ctx.dialogue.bark(this.eleanor, 'Fetches! Stay by the light!', 3); }
    else ctx.tally.hint('More of them. A lit post is safe ground \u2014 and a checkpoint. I have checked.');
  }

  async enterHollow() {
    if (this.stage !== 'trail') return; this.stage = 'hollowIntro'; const ctx = this.ctx, R = this.R, v = this.v, W = this.worker;
    ctx.objectives.done(1); ctx.setCheckpoint(PATH[5].x, PATH[5].z - 2, 0);
    for (const f of this.fetches.slice()) if (f.alive) f.damage(9999, null, { silent: true });
    await ctx.cutscene(async () => {
      const hp = this.heartPos, gy = height(HOLLOW.x, HOLLOW.z);
      ctx.cam.cut({ x: PATH[5].x - 1, y: gy + 5.2, z: PATH[5].z - 4 }, { x: hp.x, y: hp.y, z: hp.z }, 48);
      ctx.cam.moveTo({ x: (PATH[5].x + hp.x) / 2 + 3, y: gy + 3.4, z: (PATH[5].z + hp.z) / 2 - 3 }, { x: hp.x, y: hp.y, z: hp.z }, 5.5, 40);
      this.wispK = 0.2; ctx.music('battle');
      await ctx.wait(0.9);
      await ctx.dialogue.say([
        { who: R.who(v.atHeart[0]), text: v.atHeart[1] },
        { who: 'tally', text: 'Fourteen lights. Fifteen. I have stopped counting, which is not a thing I do.' },
        R.eleanorLine('They come for cold as moths come for flame. We call them *fetches*. A lantern holds them off; a good fire burns them.'),
        R.eleanorLine('The old braziers \u2014 all four. Light them, and the Hollow is ours again.'),
      ], { lock: false });
    });
    // the worker goes to the Heart and sets to; from here the fetches can hurt them
    this.stage = 'hollow';
    W.controller = new PathAI([this.workSpot], { run: true, face: this.heartPos, onArrive: (a) => { a.team = 'crew'; a.working = true; a.emote(a.visual.has('Repair') ? 'Repair' : 'interact', 1e9); } });
    W.stats.speed = 5.2; W.hp = W.maxHp = Math.round(120 * (this.diff === 0 ? 1.4 : 1)); W.godMode = false; W.immovable = true;
    ctx.hud.bossBar(`${W.name} \u2014 ${v.work}`, W);
    R.braziers.forEach((b) => { b.it = ctx.world.addInteractable({ pos: { x: b.x, y: b.y, z: b.z }, radius: 2.7, label: 'Light the brazier', marker: true, markerColor: 0xffb454, once: true, onUse: () => this.lightBrazier(b) }); });
    const pre = Math.max(0, Math.min(2, this.trust - 1)); for (let i = 0; i < pre; i++) this.lightBrazier(R.braziers[i], true);
    ctx.objectives.set('The Hollow', [`Light the four braziers (${this.brLit}/4)`, `Keep the fetches off ${W.name}`, 'Take back the Coolant Heart'], 'Light against fog');
    ctx.tally.hint(pre ? `The town came out ahead of us: <b>${pre}</b> ${pre > 1 ? 'braziers are' : 'brazier is'} already lit. Light the rest with <b>Y</b>. Fetches burn in firelight.` : 'Four braziers, all cold. Light them with <b>Y</b>. Fetches burn in firelight, so fight where it is bright.');
    for (let i = 0; i < 2 + this.diff; i++) { const p = this._darkPoint(this.heartPos.x, this.heartPos.z, 5, 9); this.spawnFetch(p.x, p.z); }
    this.spawnT = 5;
    if (this.trust <= 0) ctx.after(4, () => ctx.tally.hint('No bell from the town. They are not ringing for us tonight. We named too many wrong names.'));
  }
  lightBrazier(b, quiet) {
    if (b.lit) return; const ctx = this.ctx; b.lit = true; b.lamp.lit = true; this.brLit++; if (b.it) b.it.remove();
    const pos = new THREE.Vector3(b.x, b.y + 1.35, b.z);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.9, 7), new THREE.MeshBasicMaterial({ color: 0xffc070, toneMapped: false, transparent: true, opacity: 0.92 })); flame.material.color.multiplyScalar(1.8); flame.position.copy(pos).y += 0.25; ctx.scene.add(flame);
    const em = ctx.fx.emitter({ pos, rate: 12, count: 1, color: 0xffb050, color2: 0xff3a10, speed: 0.5, up: 1.9, life: 0.8, size: 0.55, size2: 0.05, drag: 0.5, radius: 0.2 });
    this.flames.push({ mesh: flame, em, seed: Math.random() * 9 });
    if (!quiet) {
      ctx.audio.sfx('explode', { pos, volume: 0.35, rate: 1.5 }); ctx.audio.sfx('ability', { pos, volume: 0.7 }); ctx.fx.ring({ x: b.x, y: b.y + 0.1, z: b.z }, { color: 0xffb454, radius: b.lamp.safe, life: 0.9 }); ctx.fx.burst({ pos, count: 26, color: 0xffd080, color2: 0xff5010, speed: 4, up: 2, life: 0.8, size: 0.4 });
      ctx.input.rumbleAll({ weak: 0.5, strong: 0.5 }, 260); ctx.cam.shake(0.25, 0.3); this._scorch(b.x, b.z, b.lamp.safe + 1, 40);
      ctx.setCheckpoint(b.x, b.z - 1.6, 0);
    }
    if (!this.fireLoop) this.fireLoop = ctx.audio.play('amb:fire', { loop: true, volume: 0.35, fadeIn: 1 });
    const cur = ctx.objectives.current; if (this.stage === 'hollow' && cur.steps[0]) { cur.steps[0].text = `Light the four braziers (${this.brLit}/4)`; ctx.hud.setObjective(cur); }
    if (ctx.scene.fog && 'density' in ctx.scene.fog) this.fogTarget = Math.max(0.02, this.R.fogBase * (1 - 0.1 * this.brLit));
    if (this.brLit >= 4 && this.stage === 'hollow') this.ctx.after(quiet ? 0.1 : 1.2, () => this.raiseKeeper());
    else if (!quiet && this.brLit === 2 && this.eleanor) ctx.dialogue.bark(this.eleanor, 'Two! See how they shrink from it!', 3);
  }

  async raiseKeeper() {
    if (this.stage !== 'hollow') return; this.stage = 'keeperIntro'; const ctx = this.ctx, R = this.R, W = this.worker, v = this.v;
    ctx.objectives.done(0);
    for (const f of this.fetches.slice()) if (f.alive) { f.visual.burn = 1; f.damage(9999, null, { silent: true }); }
    ctx.hud.hideBoss();
    const hp = this.heartPos.clone(), gy = height(HOLLOW.x, HOLLOW.z), kx = HOLLOW.x + 0.5, kz = HOLLOW.z + 0.5;
    await ctx.cutscene(async () => {
      W.working = false; W.team = 'neutral'; W.clearEmote(); W.hp = W.maxHp;
      ctx.cam.cut({ x: hp.x + 4.5, y: hp.y + 1.6, z: hp.z - 5 }, { x: hp.x, y: hp.y, z: hp.z }, 44);
      await ctx.dialogue.say([{ who: R.who(v.culprit), text: v.culprit === 'fenn' ? 'I have it \u2014 I have it, it\u2019s coming loose \u2014' : v.culprit === 'thorne' ? 'She\u2019s cracking. One more \u2014 there! Free!' : 'It is loose. One Coolant Heart, recovered, in \u2014' }], { lock: false });
      ctx.audio.sfx('explode', { volume: 0.5, rate: 0.6 }); ctx.cam.shake(0.6, 0.9); ctx.input.rumbleAll({ weak: 0.7, strong: 1 }, 700);
      ctx.cam.cut({ x: kx - 7, y: gy + 2.2, z: kz - 9 }, { x: kx, y: gy + 2.6, z: kz }, 46);
      // the cold gets up, and takes the Heart into its chest
      this.keeper = this.spawnFetch(kx, kz, { boss: true, name: 'The Keeper of the Cold', hp: 250 * (1 + 0.25 * Math.max(0, 2 - Math.min(2, this.trust))), loot: [{ kind: 'health' }, { kind: 'scrap', amount: 3 }, { kind: 'cell' }], ai: { attack: 'both', rangedRange: 13, keepAway: 0, attackCd: 1.9, windup: 0.65, aggro: 60 } });
      this.keeper.frozen = true; this.keeper.visual.appear = 0; this.heldByKeeper = true;
      if (this.ice) this.ice.material.opacity = 0.35;
      ctx.fx.burst({ pos: { x: kx, y: gy + 1, z: kz }, count: 40, color: 0xdff6ff, color2: 0x6a9ab0, speed: 5, up: 3, life: 1.4, size: 0.7, size2: 0.05, gravity: 2 });
      ctx.cam.moveTo({ x: kx - 5, y: gy + 3.4, z: kz - 7.5 }, { x: kx, y: gy + 3, z: kz }, 3.2);
      await ctx.wait(1.6);
      await ctx.dialogue.say([
        { who: 'tally', text: 'Correction. *Sixteen* lights. The sixteenth is considerably larger and is holding our Coolant Heart.' },
        R.eleanorLine('That is no fetch. That is what the fetches are *pieces* of. Draw it to the fires \u2014 it cannot bear them!'),
      ], { lock: false });
      const safe = R.braziers[0]; W.controller = new PathAI([{ x: safe.x + 1.4, z: safe.z - 1.2 }], { run: true, face: { x: kx, z: kz } });
    });
    this.keeper.frozen = false; this.stage = 'keeper'; this.summoned = false;
    ctx.objectives.done(1); ctx.objectives.current.steps[2].text = 'Defeat the Keeper of the Cold \u2014 lure it into the firelight'; ctx.hud.setObjective(ctx.objectives.current);
    ctx.tally.hint('It <b>burns and slows</b> inside a brazier\u2019s glow. Fight it there. It flashes <b>red</b> before it swings \u2014 <b>B</b> rolls through.');
  }
  _keeperDown(a) {
    const ctx = this.ctx; this.stage = 'heart'; this.heldByKeeper = false; ctx.music('wonder'); ctx.cam.shake(0.5, 0.6); ctx.input.rumbleAll({ weak: 0.6, strong: 0.8 }, 500);
    for (const f of this.fetches.slice()) if (f.alive) f.damage(9999, null, { silent: true });
    this.fogTarget = Math.max(0.016, this.R.fogBase * 0.45); this.wispK = 0;
    const gy = height(a.pos.x, a.pos.z); this.heartPos = new THREE.Vector3(a.pos.x, gy + 1.0, a.pos.z);
    this.heart.visible = false; this.heartLamp.lit = false;
    const obj = buildHeart(); const light = this.heartLight;
    ctx.spawn.pickup('part', { x: a.pos.x, y: gy + 0.4, z: a.pos.z }, { object: obj, label: 'Coolant Heart', toss: false, onCollect: () => { light.intensity = 0; this.stage = 'done'; if (this.fireLoop) this.fireLoop.setVolume(0.15); this.onDone && this.onDone(); } });
    light.position.set(a.pos.x, gy + 1.2, a.pos.z);
    ctx.objectives.current.steps[2].text = 'Take back the Coolant Heart'; ctx.hud.setObjective(ctx.objectives.current);
    ctx.tally.hint('It has let go. The Coolant Heart is on the ground where it fell. Walk over it before anything else gets ideas.');
  }

  // ------------------------------------------------------------------ per step
  update(dt) {
    const ctx = this.ctx, R = this.R, st = this.stage; this.t += dt;
    // wisps drift
    this.wispT += dt;
    const col = this.wispPoints.geometry.attributes.color, pos = this.wispPoints.geometry.attributes.position, t = this.t; this._wk = (this._wk ?? 0) + ((st === 'off' ? 0.55 : this.wispK) - (this._wk ?? 0)) * Math.min(1, dt * 0.8);
    for (let i = 0; i < this.wisps.length; i++) { const w = this.wisps[i], a = t * w.sp + w.ph, x = w.x + Math.cos(a) * w.r, z = w.z + Math.sin(a * 0.8) * w.r; pos.setXYZ(i, x, height(x, z) + w.h + Math.sin(a * 2.3) * 0.4, z); const f = (0.55 + 0.45 * Math.sin(t * 1.7 + w.ph * 3)) * this._wk; col.setXYZ(i, 0.55 * f, 0.9 * f, 1.0 * f); }
    pos.needsUpdate = true; col.needsUpdate = true;
    if (st === 'off') return;
    // the Heart turns; in the Keeper's chest it rides along
    this.heart.rotation.y += dt * 0.8; this.heart.userData.core.material.emissiveIntensity = 2.8 + Math.sin(t * 3) * 0.6;
    if (this.heldByKeeper && this.keeper && !this.keeper.removed) { const k = this.keeper; this.heart.position.set(k.pos.x, k.pos.y + 2.55 + Math.sin(t * 2.1) * 0.15, k.pos.z); this.heartLight.position.copy(this.heart.position); this.heartLamp.x = k.pos.x; this.heartLamp.y = this.heart.position.y; this.heartLamp.z = k.pos.z; }
    if (this.eleanor && this.eleanorLamp.lit) { const e = this.eleanor; this.eleanorLamp.x = e.pos.x + Math.sin(e.yaw) * 0.35; this.eleanorLamp.y = e.pos.y + 1.05; this.eleanorLamp.z = e.pos.z + Math.cos(e.yaw) * 0.35; }
    for (const f of this.flames) { const s = 0.85 + Math.sin(t * 11 + f.seed) * 0.12 + Math.sin(t * 23 + f.seed * 2) * 0.08; f.mesh.scale.set(1, s, 1); }
    if (this.fogTarget !== undefined && ctx.scene.fog && 'density' in ctx.scene.fog) ctx.scene.fog.density += (this.fogTarget - ctx.scene.fog.density) * Math.min(1, dt * 0.6);
    // firelight burns fetches
    this.burnT -= dt;
    if (this.burnT <= 0) {
      this.burnT = 0.4; const tick = [9, 6, 4][this.diff];
      for (let i = this.fetches.length - 1; i >= 0; i--) {
        const f = this.fetches[i]; if (!f.alive) continue;
        if (R.lamps.inLight(f.pos.x, f.pos.z)) { f.visual.burn = 0.6; f.buff.speed = f.boss ? 0.62 : 0.5; f.buff.t = 0.7; f.damage(f.boss ? tick * 0.8 : tick, null, { silent: true }); ctx.fx.burst({ pos: f.chest, count: 3, color: 0xffd080, color2: 0xff6020, speed: 1.2, up: 1.5, life: 0.5, size: 0.22 }); }
      }
    }
    if (st === 'hollow') {
      // waves out of the dark while any brazier is cold
      const W = this.worker;
      this.spawnT -= dt * (W.down ? 1.6 : 1);
      const cap = [2, 3, 4][this.diff] + Math.floor(this.brLit / 2) + (this.trust <= 0 ? 1 : 0);
      if (this.spawnT <= 0 && this.alive() < cap) { this.spawnT = [5.5, 4.2, 3.4][this.diff]; const p = this._darkPoint(HOLLOW.x, HOLLOW.z, 13, 17); this.spawnFetch(p.x, p.z); }
      if (W.working && !W.down && W._emote !== 'Repair' && W._emote !== 'interact') W.emote(W.visual.has('Repair') ? 'Repair' : 'interact', 1e9);
      if (W.down && !this._downSaid) { this._downSaid = true; ctx.tally.hint(`${W.name} has fainted. They will get up. Keep the fetches off them and the work goes on.`); }
    }
    if (st === 'keeper' && this.keeper && this.keeper.alive && !this.keeper.frozen) {
      // a breath of cold thrown at whoever keeps their distance (telegraphed by the red flare)
      const k = this.keeper, tg = k.target; this.volleyT = (this.volleyT ?? 4) - dt;
      if (this.volleyT <= 0) { const d = tg && tg.alive ? k.distTo(tg) : 0; if (d > 5.5 && d < 24 && k.t.windup <= 0 && k.t.melee <= 0) { this.volleyT = [6.5, 5, 4][this.diff]; k.visual._flash = 0.5; this.volleyFire = 0.5; } else this.volleyT = 0.6; }
      if (this.volleyFire > 0) { this.volleyFire -= dt; if (this.volleyFire <= 0) k.fire({ speed: 15, dmg: 9, color: 0x9fe6ff, size: 1.8 }); }
    }
    if (st === 'keeper' && this.keeper && this.keeper.alive) {
      if (!this.summoned && this.keeper.hp < this.keeper.maxHp * 0.5) { this.summoned = true; for (let i = 0; i < (this.diff === 0 ? 1 : 2); i++) { const p = this._darkPoint(this.keeper.pos.x, this.keeper.pos.z, 4, 7); this.spawnFetch(p.x, p.z); } ctx.audio.sfx('growl', { pos: this.keeper.pos, rate: 0.6 }); ctx.tally.hint('It is shedding pieces of itself. Half its strength is gone. The pieces also bite.'); }
    }
    // the town bell: only rings for people the town believes in
    if ((st === 'hollow' || st === 'keeper') && this.trust >= 2) {
      this.bellT -= dt;
      if (this.bellT <= 0) {
        this.bellT = this.trust >= 3 ? 9 : 13; R.toll && R.toll(0.55);
        for (const f of this.fetches) if (f.alive) { if (f.boss) { f.buff.speed = 0.5; f.buff.t = 1.6; } else { f.t.stagger = 1.3; f.visual.play('hit', { force: true }); } ctx.fx.ring({ x: f.pos.x, y: f.pos.y + 0.2, z: f.pos.z }, { color: 0xffe2a8, radius: 2.2, life: 0.5 }); }
        if (!this._bellSaid && this.eleanor) { this._bellSaid = true; ctx.dialogue.bark(this.eleanor, 'That is our bell! They are ringing for us!', 3.5); ctx.tally.hint('The town bell. Every toll <b>staggers</b> the fetches. That is what trust buys.'); }
      }
    }
  }

  dispose() {
    if (this.fireLoop) this.fireLoop.stop(0.3);
    for (const f of this.flames) if (f.em && f.em.stop) f.em.stop();
    this.fetches.length = 0; this.flames.length = 0; this.worker = this.eleanor = this.keeper = null; this.R = null; disposeFetchShared();
  }
}
