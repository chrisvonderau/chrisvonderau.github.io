// The City of Z — the Heart chamber and its Warden.
// The Warden is shielded while it drinks from the Heart. Four pylons share that circuit: overload one (Y) and, if the
// Warden is under it when it fires, the shield drops for a few seconds. Three phases, a checkpoint between each.
import * as THREE from 'three';
import { PAL, Batch, mat4, mergeGeos } from './kit.js';

export const CORE = { x: 0, z: 134, r: 20 };
const TMP = new THREE.Vector3();

export class WardenFight {
  constructor(R) {
    this.R = R; this.boss = null; this.phase = 0; this.shielded = true; this.vulnT = 0; this.stunT = 0; this.transT = 0; this.over = false; this.active = false;
    this.act = null; this.actT = 0; this.cd = 2.5; this.volleyCd = 3; this.wellCd = 8; this.shots = 0; this.shotT = 0;
    this.pylons = []; this.lines = []; this.hazT = 8; this.hazNext = 0; this.adds = []; this.breaks = 0; this.ammoDrops = 0; this.t = 0;
    this.onPhase = null; this.onDefeat = null; this.onShield = null; this.onDischarge = null; this.spawnAdd = null;
  }
  get diff() { return this.R.ctx.difficulty.id; }
  tune(easy, normal, hard) { return this.diff === 'easy' ? easy : this.diff === 'hard' ? hard : normal; }

  // ─────────────────────────────────────────────────────────── arena
  build(group) {
    const { ctx, glows, hullMat, floorMat, runeMat } = this.R, world = ctx.world, C = CORE;
    // floor disc + rim
    const disc = new THREE.Mesh(new THREE.CircleGeometry(C.r + 0.6, 56), floorMat); disc.rotation.x = -Math.PI / 2; disc.position.set(C.x, 0.02, C.z); disc.receiveShadow = true; group.add(disc);
    const ringM = glows.basic(PAL.teal, 1.5, { amp: 0.25, speed: 0.8 });
    const rb = new Batch(); for (const r of [6, 12, 19.4]) { const g = new THREE.RingGeometry(r - 0.09, r + 0.09, 72); g.applyMatrix4(mat4(C.x, 0.05, C.z, -Math.PI / 2)); rb.g.push(g); }
    group.add(rb.build(ringM, { receive: false }));
    // the circular wall (the south gap is the way in)
    const wb = new Batch(), bb = new Batch(), n = 28;
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * Math.PI * 2, x = C.x + Math.sin(a) * (C.r + 1.1), z = C.z + Math.cos(a) * (C.r + 1.1);
      if (Math.abs(x) < 4.2 && z < C.z) continue;
      const h = 8 + ((i * 7) % 5) * 1.3, w = 2 * Math.PI * (C.r + 1.1) / n + 0.5;
      wb.box(w, h + 1, 1.2, x, h / 2 - 0.5, z, a); bb.box(w + 0.02, 0.4, 1.26, x, 2.5, z, a, 6);
      world.addBox(x, z, w, 1.2, { rot: a, top: h });
    }
    group.add(wb.build(hullMat, { receive: true })); group.add(bb.build(runeMat, { receive: false }));
    // the Heart of Z: a sleeping singularity far overhead, the same breed of thing as the ship's core
    const heart = this.heart = new THREE.Group(); heart.position.set(C.x, 15.5, C.z); group.add(heart);
    heart.add(new THREE.Mesh(new THREE.SphereGeometry(2.7, 28, 20), new THREE.MeshBasicMaterial({ color: 0x000000 })));
    this.heartM = glows.basic(0xffc890, 2.6, { amp: 0.3, speed: 0.7 }); this.heartM2 = glows.basic(0xbfe8ff, 1.6, { amp: 0.35, speed: 1.1 });
    this.hRing = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.16, 8, 64), this.heartM); this.hRing.rotation.x = 1.25; heart.add(this.hRing);
    this.hRing2 = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.07, 6, 56), this.heartM2); this.hRing2.rotation.x = 1.25; heart.add(this.hRing2);
    this.hRing3 = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.04, 6, 64), this.heartM2); this.hRing3.rotation.set(0.5, 0.4, 0); heart.add(this.hRing3);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(2.86, 24, 16), glows.basic(0xffb070, 0.55, { amp: 0.4, speed: 0.7, params: { transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide } })); heart.add(halo);
    // feed lines from the pylons up to the Heart
    // pylons
    const rd = this.dischargeR = this.tune(8, 6.5, 6);
    const telGeo = new THREE.RingGeometry(rd - 0.35, rd, 48), boltGeo = new THREE.CylinderGeometry(0.55, 0.9, 9.5, 10, 1, true), hull = [];
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2, x = C.x + Math.sin(a) * 11.5, z = C.z + Math.cos(a) * 11.5;
      const g = new THREE.Group(); g.position.set(x, 0, z);
      hull.push([new THREE.CylinderGeometry(0.55, 0.85, 9.5, 8), mat4(x, 4.75, z)]);
      const m = glows.basic(PAL.teal, 1.6, { amp: 0.3, speed: 2, phase: i });
      const top = new THREE.Vector3(x, 9.6, z), hp = new THREE.Vector3(C.x, 15.5, C.z), mid = top.clone().lerp(hp, 0.5).sub(g.position), fq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), hp.clone().sub(top).normalize());
      g.add(new THREE.Mesh(mergeGeos([...[1.3, 3.4, 5.5].map((y) => [new THREE.TorusGeometry(0.82 - y * 0.03, 0.07, 6, 20), mat4(0, y, 0, Math.PI / 2)]), [new THREE.TorusGeometry(1.5, 0.13, 6, 28), mat4(0, 9.6, 0, Math.PI / 2)],
        [new THREE.CylinderGeometry(0.05, 0.05, 1, 5), new THREE.Matrix4().compose(mid, fq, new THREE.Vector3(1, top.distanceTo(hp), 1))]]), m));
      const telM = glows.basic(PAL.amber, 2.4, { amp: 0.5, speed: 12, fixed: true, params: { transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false } });
      const tel = new THREE.Mesh(telGeo, telM); tel.rotation.x = -Math.PI / 2; tel.position.y = 0.09; tel.visible = false; g.add(tel);
      const bolt = new THREE.Mesh(boltGeo, glows.basic(0xdffff8, 4, { amp: 0.5, speed: 40, fixed: true, params: { transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide } })); bolt.position.y = 4.75; bolt.visible = false; bolt.scale.set(rd / 2.2, 1, rd / 2.2); g.add(bolt);
      group.add(g); world.addCircle(x, z, 1.0, { top: 9, camera: false });
      const p = { i, x, z, m, tel, telM, bolt, state: 'ready', t: 0 };
      p.it = world.addInteractable({ pos: { x: x - Math.sin(a) * 1.4, y: 0, z: z - Math.cos(a) * 1.4 }, radius: 2.9, label: 'Overload the pylon', enabled: false, onUse: (act) => this.usePylon(p, act) });
      this.pylons.push(p);
    }
    // two conduits cross the floor through the pylons: later the Warden surges them
    for (let k = 0; k < 2; k++) { const m = glows.basic(PAL.teal, 0.9, { amp: 0.3, speed: 1.2, phase: k * 3 }); const q = new THREE.Mesh(new THREE.PlaneGeometry(C.r * 2 - 1, 1.1), m); q.rotation.x = -Math.PI / 2; q.rotation.z = Math.PI / 4 + k * Math.PI / 2; q.position.set(C.x, 0.06 + k * 0.004, C.z); group.add(q); this.lines.push({ m, sign: k ? -1 : 1, state: 'idle', t: 0 }); }
    // slam telegraph (follows the Warden) and the gravity-well ring
    this.slamM = glows.basic(PAL.red, 2.6, { amp: 0.4, speed: 14, fixed: true, params: { transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false } });
    this.slamRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), this.slamM); this.slamRing.rotation.x = -Math.PI / 2; this.slamRing.visible = false; group.add(this.slamRing);
    this.slamDisc = new THREE.Mesh(new THREE.CircleGeometry(1, 40), glows.basic(PAL.red, 0.5, { fixed: true, amp: 0.2, speed: 14, params: { transparent: true, opacity: 0.22, depthWrite: false } })); this.slamDisc.rotation.x = -Math.PI / 2; this.slamDisc.visible = false; group.add(this.slamDisc);
    this.wellM = glows.basic(PAL.violet, 2.4, { amp: 0.4, speed: 10, fixed: true, params: { transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false } });
    this.wellRing = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 56), this.wellM); this.wellRing.rotation.x = -Math.PI / 2; this.wellRing.visible = false; group.add(this.wellRing);
    // the cradle (north) with the ship's Singularity Core docked in it
    const cr = this.cradle = new THREE.Group(); cr.position.set(C.x, 0, C.z + 16); group.add(cr);
    hull.push([new THREE.CylinderGeometry(1.3, 1.9, 1.1, 10), mat4(C.x, 0.55, C.z + 16)]);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; hull.push([new THREE.ConeGeometry(0.22, 2.2, 4), new THREE.Matrix4().compose(new THREE.Vector3(C.x + Math.sin(a) * 1.25, 2.0, C.z + 16 + Math.cos(a) * 1.25), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35)), new THREE.Vector3(1, 1, 1))]); }
    const hm = new THREE.Mesh(mergeGeos(hull), hullMat); hm.castShadow = true; hm.receiveShadow = true; group.add(hm);
    const cm = glows.basic(PAL.teal, 2, { amp: 0.3, speed: 2.6 }); const cring = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.07, 6, 32), cm); cring.rotation.x = Math.PI / 2; cring.position.y = 1.12; cr.add(cring);
    world.addCircle(C.x, C.z + 16, 1.7, { top: 1.2, camera: false });
    this.coreObj = makeCore(glows); this.coreObj.position.set(0, 2.5, 0); cr.add(this.coreObj);
  }

  // ─────────────────────────────────────────────────────────── the Warden
  async spawn() {
    const { ctx, glows } = this.R, C = CORE;
    const a = this.boss = await ctx.spawn.enemy('z_warden', { pos: { x: C.x, z: C.z + 7 }, yaw: Math.PI, name: 'The Warden', hp: this.tune(3000, 3200, 3000), boss: true, loot: false,
      stats: { speed: 2.7, radius: 1.5, meleeDmg: 26, meleeRange: 4.2, rangedDmg: 12, projSpeed: 21, projColor: 0xff7a4a, range: 40, noStagger: true } });
    ctx.hud.hideBoss();
    a.controller = { passive: true, update: (act, dt) => this.think(act, dt), onDamaged() {} };
    a.godMode = true; a.frozen = true; a.immovable = true; a.hidePlate = true;
    for (const m of a.visual._mats || []) { if (!m.isMeshStandardMaterial) continue; if (m.map) m.emissiveMap = m.map; m.emissive.set(0x1c6a62); m.emissiveIntensity = 0.0; m.userData.em = m.emissive.clone(); m.userData.emI = 0; m.needsUpdate = true; }
    if (a.visual.mixer) a.visual.mixer.timeScale = 0;
    // emissive dress: a halo, a ring of orbiting shards, an eye, and the shield
    const H = a.height, dress = this.dress = new THREE.Group(); a.root.add(dress);
    this.dressM = glows.basic(PAL.teal, 0.05, { amp: 0.3, speed: 3, fixed: true });
    this.halo = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.07, 8, 36), this.dressM); this.halo.position.set(0, H + 0.55, -0.2); this.halo.rotation.x = 1.2; dress.add(this.halo);
    this.shards = new THREE.Group(); this.shards.position.y = H * 0.62; dress.add(this.shards);
    this.shards.add(new THREE.Mesh(mergeGeos([0, 1, 2, 3, 4, 5].map((k) => { const an = k / 6 * Math.PI * 2; return [new THREE.OctahedronGeometry(0.3), mat4(Math.sin(an) * 2.3, Math.sin(k * 2.1) * 0.5, Math.cos(an) * 2.3, 0, 0, 0, 0.7, 1.7, 0.7)]; })), this.dressM));
    this.shieldM = glows.basic(PAL.cyan, 0.0, { amp: 0.3, speed: 5, fixed: true, params: { wireframe: true, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false } });
    this.shield = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), this.shieldM); this.shield.scale.set(3.3, H * 0.62, 3.3); this.shield.position.y = H * 0.52; this.shield.visible = false; dress.add(this.shield);
    this.shieldFill = new THREE.Mesh(new THREE.SphereGeometry(0.985, 20, 14), new THREE.MeshBasicMaterial({ color: 0x2ad8c8, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false })); this.shield.add(this.shieldFill);
    a.onDamage = (act, amount) => this.onHit(act, amount);
    return a;
  }

  /** The statue is no longer a statue. */
  wake() {
    const { ctx, glows } = this.R, a = this.boss; if (!a || this.active) return;
    this.active = true; this.phase = 1; this.shielded = true; a.frozen = false; a.controller.passive = false; if (a.visual.mixer) a.visual.mixer.timeScale = 1;
    for (const m of a.visual._mats || []) if (m.isMeshStandardMaterial) { m.emissiveIntensity = 0.55; m.userData.emI = 0.55; }
    glows.setBase(this.dressM, 2.4); glows.setBase(this.shieldM, 1.5); this.shield.visible = true; a.hidePlate = false;
    ctx.hud.bossBar('The Warden', a); this._bar();
    for (const p of this.pylons) p.it.enabled = true;
    ctx.audio.sfx('z_wake', { pos: a.pos }); ctx.cam.shake(0.5, 0.8); ctx.input.rumbleAll({ weak: 0.7, strong: 1 }, 700); ctx.fx.ring(a.pos, { color: PAL.cyan, radius: 12, life: 0.9 });
    this.cd = 2.2; this.vulnWindow = this.tune(14, 10, 7.5); this.hp0 = a.maxHp;
  }
  _bar() { const b = this.R.ctx.hud.boss.querySelector('b'); if (b) b.textContent = this.shielded ? 'The Warden · shielded' : 'The Warden · SHIELD DOWN'; }

  onHit(a) {
    if (this.over) return; const thr = [0.66, 0.33, 0][this.phase - 1] * a.maxHp;
    if (a.hp <= thr) { a.hp = Math.max(1, Math.round(thr)); if (this.phase >= 3) this.defeat(); else this.nextPhase(); }
  }
  nextPhase() {
    const { ctx, glows } = this.R, a = this.boss; this.phase++; this.restoreShield(true); this.transT = 2.4; this.act = null; this.slamRing.visible = this.slamDisc.visible = this.wellRing.visible = false;
    a.stats.speed = this.phase === 2 ? 3.3 : 3.9; a.emote('cheer', 2.2); glows.entry(this.dressM).c.set(this.phase === 2 ? PAL.amber : PAL.red);
    ctx.audio.sfx('z_wake', { pos: a.pos }); ctx.cam.shake(0.6, 0.9); ctx.input.rumbleAll({ weak: 0.8, strong: 1 }, 800); ctx.fx.ring(a.pos, { color: this.phase === 2 ? PAL.amber : PAL.red, radius: 16, life: 0.9 });
    for (const c of ctx.world.actors) if (c.team === 'crew' && !c.removed && c.distTo(a) < 10) { const d = Math.max(0.1, c.distTo(a)); c.vel.x += (c.pos.x - a.pos.x) / d * 13; c.vel.z += (c.pos.z - a.pos.z) / d * 13; }
    for (const p of this.pylons) { p.state = 'ready'; p.t = 0; p.tel.visible = false; p.it.enabled = true; glows.setBase(p.m, 1.6); }
    this.hazT = 4; this.wellCd = 5; this.cd = 2.6;
    if (this.onPhase) this.onPhase(this.phase);
  }
  breakShield() {
    const { ctx, glows } = this.R, a = this.boss; if (!this.shielded || this.over) return;
    this.shielded = false; a.godMode = false; this.stunT = this.tune(3.6, 3, 2.2); this.vulnT = this.vulnWindow; this.shield.visible = false; this.act = null; this.breaks++;
    this.slamRing.visible = this.slamDisc.visible = this.wellRing.visible = false;
    a.emote('hit', 1.2); glows.setBase(this.dressM, 0.5); ctx.fx.explosion(a.chest, 1.2); ctx.fx.ring(a.pos, { color: PAL.cyan, radius: 9, life: 0.7 }); ctx.audio.sfx('z_break', { pos: a.pos });
    this._bar(); if (this.onShield) this.onShield(false, this.breaks);
  }
  restoreShield(silent) {
    const { ctx, glows } = this.R, a = this.boss; if (this.over) return; this.shielded = true; a.godMode = true; this.vulnT = 0; this.shield.visible = true; glows.setBase(this.dressM, 2.4);
    if (!silent) { ctx.audio.sfx('ability', { pos: a.pos }); ctx.fx.ring(a.pos, { color: PAL.cyan, radius: 6, life: 0.5 }); }
    this._bar(); if (this.onShield) this.onShield(true, this.breaks);
  }
  defeat() {
    const { ctx, glows } = this.R, a = this.boss; if (this.over) return; this.over = true; this.active = false;
    a.godMode = true; a.team = 'neutral'; a.hp = 1; a.emote('death', 1e9); a.stats.speed = 0; this.shield.visible = false; glows.setBase(this.dressM, 0.12); a.hidePlate = true;
    this.slamRing.visible = this.slamDisc.visible = this.wellRing.visible = false;
    for (const m of a.visual._mats || []) if (m.isMeshStandardMaterial) { m.userData.emI = 0.08; m.emissiveIntensity = 0.08; }
    for (const p of this.pylons) { p.it.enabled = false; p.tel.visible = false; p.state = 'dead'; }
    for (const l of this.lines) { l.state = 'idle'; glows.setBase(l.m, 0.9); glows.entry(l.m).c.set(PAL.teal); }
    for (const e of this.adds) if (e.alive) { e.godMode = false; e.damage(99999, null, { silent: true }); }
    ctx.hud.hideBoss(); ctx.audio.sfx('z_break', { pos: a.pos }); ctx.audio.sfx('explode', { pos: a.pos }); ctx.cam.shake(0.8, 1.2); ctx.input.rumbleAll({ weak: 1, strong: 1 }, 1100); ctx.fx.explosion(a.chest, 1.6);
    if (this.onDefeat) this.onDefeat();
  }

  // ─────────────────────────────────────────────────────────── pylons
  usePylon(p, actor) {
    const { ctx, glows } = this.R; if (!this.active || p.state !== 'ready') { ctx.audio.sfx('deny'); return; }
    p.state = 'charging'; p.t = this.tune(2.0, 2.5, 2.5); p.tel.visible = true; p.it.enabled = false; glows.setBase(p.m, 3.4); ctx.audio.sfx('z_charge', { pos: { x: p.x, y: 2, z: p.z } });
    if (actor && actor.emote) actor.emote('interact', 0.5);
  }
  discharge(p) {
    const { ctx, glows } = this.R, a = this.boss, rd = this.dischargeR, pos = { x: p.x, y: 0.2, z: p.z };
    p.state = 'cooling'; p.t = this.tune(6, 9, 11); p.tel.visible = false; p.bolt.visible = true; p.boltT = 0.4; glows.setBase(p.m, 0.15);
    ctx.audio.sfx('z_bolt', { pos }); ctx.audio.sfx('explode', { pos, volume: 0.6 }); ctx.cam.shake(0.55, 0.45); ctx.input.rumbleAll({ weak: 0.9, strong: 1 }, 380);
    ctx.fx.burst({ pos: { x: p.x, y: 1.2, z: p.z }, count: 60, color: 0xdffff8, color2: PAL.teal, speed: 12, life: 0.7, size: 0.3, drag: 2, radius: 1.5 }); ctx.fx.ring(pos, { color: PAL.cyan, radius: rd, life: 0.5 });
    let caught = false;
    if (a && !this.over && Math.hypot(a.pos.x - p.x, a.pos.z - p.z) < rd + a.radius) {
      caught = true;
      if (this.shielded) { this.breakShield(); if (this.ammoDrops < 8) { this.ammoDrops++; ctx.spawn.pickup('ammo', { x: p.x + (Math.random() - 0.5) * 3, y: 1, z: p.z + (Math.random() - 0.5) * 3 }, { amount: this.tune(10, 8, 6) }); } }
      else { a.damage(this.tune(90, 70, 60), null, {}); this.stunT = Math.max(this.stunT, 1.6); }
    }
    for (const e of this.adds) if (e.alive && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < rd) e.damage(80, null, { knock: 6 });
    for (const c of ctx.world.actors) if (c.team === 'crew' && c.alive && Math.hypot(c.pos.x - p.x, c.pos.z - p.z) < rd - 0.5) c.damage(this.tune(10, 18, 22), null, { knock: 7, dir: TMP.set(c.pos.x - p.x, 0, c.pos.z - p.z).normalize() });
    if (this.onDischarge) this.onDischarge(caught, p);
  }

  // ─────────────────────────────────────────────────────────── brain
  pickTarget(a) { let best = null, bd = 1e9; for (const o of this.R.ctx.world.actors) { if (o.team !== 'crew' || !o.alive || o.ghost || o.removed) continue; const d = a.distTo(o) * (o.isPlayer ? 1 : 1.6); if (d < bd) { bd = d; best = o; } } return best; }
  think(a, dt) {
    const it = a.intent; it.mx = it.mz = 0; it.melee = it.fire = it.jump = it.dodge = false; it.face = null; it.run = true; it.aim = false;
    if (this.over || !this.active) return;
    if (this.transT > 0) { this.transT -= dt; return; }
    if (this.stunT > 0) { this.stunT -= dt; return; }
    const tg = this.pickTarget(a); if (!tg) return; a.target = tg;
    const d = a.distTo(tg), wind = this.R.ctx.difficulty.enemyWindup, ctx = this.R.ctx;
    this.volleyCd -= dt; this.wellCd -= dt;
    if (this.act === 'slam' || this.act === 'wellslam') {
      this.actT -= dt; const R = this.act === 'slam' ? 5.6 : 7.2, k = 1 - Math.max(0, this.actT) / this.actD;
      this.slamRing.position.set(a.pos.x, 0.1, a.pos.z); this.slamDisc.position.set(a.pos.x, 0.09, a.pos.z); this.slamRing.scale.setScalar(R); this.slamDisc.scale.setScalar(R * k);
      if (this.actT <= 0) {
        this.slamRing.visible = this.slamDisc.visible = false; this.act = 'recover'; this.actT = 0.9;
        ctx.fx.ring(a.pos, { color: PAL.red, radius: R + 1, life: 0.5 }); ctx.fx.dust(a.pos, 0x35504c, 26); ctx.audio.sfx('z_slam', { pos: a.pos }); ctx.cam.shake(0.7, 0.4); ctx.input.rumbleAll({ weak: 0.8, strong: 1 }, 320);
        for (const c of ctx.world.actors) if (c.team === 'crew' && c.alive && c.distTo(a) < R && c.grounded) c.damage(this.phase >= 3 ? 30 : 24, a, { knock: 10 });
      }
      return;
    }
    if (this.act === 'recover') { this.actT -= dt; if (this.actT <= 0) { this.act = null; this.cd = this.tune(2.2, 1.5, 1.0) * (this.phase === 3 ? 0.8 : 1); } return; }
    if (this.act === 'volley') {
      it.face = tg.pos; this.actT -= dt;
      if (this.actT <= 0 && this.shots > 0) { this.shotT -= dt; if (this.shotT <= 0) { this.shotT = 0.2; this.shots--; a.fire({ spread: 0.05 + this.R.ctx.difficulty.enemySpread, size: 1.8, sfx: 'z_shot' }); } }
      if (this.actT <= 0 && this.shots <= 0) { this.act = 'recover'; this.actT = 0.6; }
      return;
    }
    if (this.act === 'well') {
      this.actT -= dt; const k = Math.max(0, this.actT) / this.actD; this.wellRing.position.set(a.pos.x, 0.12, a.pos.z); this.wellRing.scale.setScalar(3 + 15 * ((k * 3) % 1));
      if (this.actT < this.actD - 1.1 * wind) {      // after the warning, it pulls
        const pull = this.tune(2.4, 3.3, 4.0);
        for (const c of ctx.world.actors) if (c.team === 'crew' && c.alive && !c.removed) { const dd = c.distTo(a); if (dd > 2.5 && dd < 19) { c.pos.x += (a.pos.x - c.pos.x) / dd * pull * dt; c.pos.z += (a.pos.z - c.pos.z) / dd * pull * dt; } }
      }
      if (this.actT <= 0) { this.wellRing.visible = false; this.act = 'wellslam'; this.actD = this.actT = 0.75 * wind; this.slamRing.visible = this.slamDisc.visible = true; a.emote('melee', 0.8); a.visual.flash && a.visual.flash(0xff4020, 1.2); }
      return;
    }
    // choose
    it.face = tg.pos; this.cd -= dt;
    if (this.cd <= 0) {
      if (this.phase >= 3 && this.wellCd <= 0 && d < 18) { this.act = 'well'; this.actD = this.actT = 1.1 * wind + 2.3; this.wellCd = this.tune(18, 13, 10); this.wellRing.visible = true; a.emote('cheer', 3); ctx.audio.sfx('z_well', { pos: a.pos }); if (this.onWell) this.onWell(); return; }
      if (d < 6.2) { this.act = 'slam'; this.actD = this.actT = this.tune(1.25, 1.0, 0.8); this.slamRing.visible = this.slamDisc.visible = true; a.emote('melee', 1.0); a.visual.flash && a.visual.flash(0xff4020, 1.2); ctx.audio.sfx('z_windup', { pos: a.pos }); return; }
      if (d > 8.5 && this.volleyCd <= 0) { this.act = 'volley'; this.actT = 0.65 * wind; this.shots = 2 + this.phase; this.shotT = 0; this.volleyCd = this.tune(7, 5, 3.6); a.emote('shoot', 1.6); a.visual.flash && a.visual.flash(0xffa040, 1.0); ctx.audio.sfx('z_windup', { pos: a.pos, rate: 1.4 }); return; }
    }
    if (d > 4.6) { it.mx = (tg.pos.x - a.pos.x) / d; it.mz = (tg.pos.z - a.pos.z) / d; }
  }

  update(dt) {
    const { ctx, glows } = this.R, a = this.boss, C = CORE; this.t += dt;
    this.hRing.rotation.z += dt * 0.5; this.hRing2.rotation.z -= dt * 0.9; this.hRing3.rotation.y += dt * 0.12;
    if (this.dress) { this.halo.rotation.z += dt * 1.2; this.shards.rotation.y += dt * (this.active ? 1.1 + this.phase * 0.5 : 0.1); this.shield.rotation.y -= dt * 0.4; }
    for (const p of this.pylons) {
      if (p.boltT > 0) { p.boltT -= dt; if (p.boltT <= 0) p.bolt.visible = false; }
      if (p.state === 'charging') { p.t -= dt; p.tel.scale.setScalar(0.85 + 0.15 * Math.abs(Math.sin(this.t * 9))); if (Math.random() < dt * 20) ctx.fx.burst({ pos: { x: p.x, y: 9.5, z: p.z }, count: 2, color: PAL.amber, speed: 3, life: 0.5, size: 0.2, gravity: 8 }); if (p.t <= 0) this.discharge(p); }
      else if (p.state === 'cooling') { p.t -= dt; if (p.t <= 0) { p.state = 'ready'; p.it.enabled = this.active; glows.setBase(p.m, 1.6); ctx.audio.sfx('power', { pos: { x: p.x, y: 2, z: p.z }, volume: 0.5 }); } }
    }
    if (!this.active || !a) return;
    if (!this.shielded && this.stunT <= 0 && this.transT <= 0) { this.vulnT -= dt; if (this.vulnT <= 0) this.restoreShield(); }
    // floor conduits surge from phase two
    if (this.phase >= 2) {
      this.hazT -= dt;
      if (this.hazT <= 0) { this.hazT = this.tune(11, 8, 6) - (this.phase === 3 ? 2 : 0); const both = this.phase === 3 && this.diff !== 'easy'; for (let k = 0; k < 2; k++) if (both || k === this.hazNext) { const l = this.lines[k]; l.state = 'warn'; l.t = this.tune(1.9, 1.4, 1.1) + (both ? k * 0.5 : 0); glows.entry(l.m).c.set(PAL.amber); glows.setBase(l.m, 2.6); } this.hazNext ^= 1; ctx.audio.sfx('z_charge', { pos: { x: C.x, y: 0, z: C.z }, volume: 0.6, rate: 1.3 }); }
      for (const l of this.lines) {
        if (l.state === 'warn') { l.t -= dt; if (l.t <= 0) { l.state = 'live'; l.t = 0.45; glows.entry(l.m).c.set(PAL.red); glows.setBase(l.m, 5); ctx.audio.sfx('z_bolt', { pos: { x: C.x, y: 0, z: C.z }, volume: 0.7, rate: 1.5 }); ctx.input.rumbleAll(0.4, 160);
          for (const c of ctx.world.actors) if (c.team === 'crew' && c.alive && c.grounded) { const dx = c.pos.x - C.x, dz = c.pos.z - C.z; if (Math.hypot(dx, dz) < C.r && Math.abs(dx + l.sign * dz) / 1.4142 < 1.25) c.damage(16, null, { knock: 4 }); } } }
        else if (l.state === 'live') { l.t -= dt; if (l.t <= 0) { l.state = 'idle'; glows.entry(l.m).c.set(PAL.teal); glows.setBase(l.m, 0.9); } }
      }
    }
  }
}

/** The Singularity Core: a marble of nothing with a ring of light bent round it. */
export function makeCore(glows, scale = 1) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), new THREE.MeshBasicMaterial({ color: 0x000000 })));
  const m = glows.basic(0xffe0b0, 3.2, { amp: 0.25, speed: 3, fixed: true }), m2 = glows.basic(0xbfe8ff, 2, { amp: 0.3, speed: 4, fixed: true });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 6, 36), m); r1.rotation.x = 1.3; g.add(r1);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.018, 6, 30), m2); r2.rotation.x = 1.3; g.add(r2);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffb070, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide })); g.add(halo);
  g.userData.spin = (dt) => { r1.rotation.z += dt * 2.2; r2.rotation.z -= dt * 3.4; };
  g.scale.setScalar(scale); return g;
}
