// Actor = any character in the world (player, crewmate, recruit, NPC, enemy).
// A controller (player / companion AI / enemy AI / none) fills `actor.intent` each frame;
// Actor.update() turns intent into movement, combat and animation.
import * as THREE from 'three';
import { clamp, dampAngle, angleDelta, dist2D, rand, pick } from './util.js';
import { makeNamePlate } from './characters.js';

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
let _uid = 1;

export const DEFAULT_STATS = {
  maxHp: 100, speed: 5.2, jump: 7.6, radius: 0.42,
  meleeDmg: 22, meleeRange: 2.1, meleeArc: 1.25, meleeCd: 0.5, meleeKnock: 5,
  rangedDmg: 16, fireCd: 0.3, projSpeed: 46, projColor: 0x7ff0ff, usesAmmo: false, range: 42,
  dodgeSpeed: 11.5, dodgeTime: 0.5, dodgeCd: 0.75, abilityCd: 12,
};

export class Actor {
  /**
   * @param world  World
   * @param visual CharacterVisual (RiggedVisual | ProcVisual)
   * @param o {id, name, team:'crew'|'enemy'|'neutral', stats:{…}, pos:{x,z}|Vector3, yaw, isPlayer, charId, plate (bool), plateColor}
   */
  constructor(world, visual, o = {}) {
    this.uid = _uid++; this.world = world; this.visual = visual;
    this.id = o.id || 'actor' + this.uid; this.name = o.name || ''; this.charId = o.charId || (visual && visual.id) || null;
    this.team = o.team || 'neutral';
    this.stats = Object.assign({}, DEFAULT_STATS, o.stats);
    this.hp = this.maxHp = this.stats.maxHp;
    this.root = new THREE.Group(); this.root.name = 'actor:' + this.id;
    if (visual) this.root.add(visual.root);
    this.pos = this.root.position; this.vel = new THREE.Vector3(); this.yaw = o.yaw || 0; this.root.rotation.y = this.yaw;
    if (o.pos) this.pos.set(o.pos.x, o.pos.y ?? 0, o.pos.z);
    this.pos.y = world.heightAt(this.pos.x, this.pos.z);
    this.radius = this.stats.radius; this.height = visual ? visual.height : 1.8;
    this.grounded = true; this.dead = false; this.down = false; this.invuln = 0; this.frozen = false; this.controlLocked = false;
    this.intent = { mx: 0, mz: 0, jump: false, dodge: false, melee: false, fire: false, aim: false, ability: false, aimDir: null, face: null, run: true };
    this.t = { melee: 0, meleeHit: -1, fire: 0, dodge: 0, dodgeCd: 0, stagger: 0, ability: 0, shootPose: 0, step: 0, downT: 0, windup: 0 };
    this.dodgeDir = new THREE.Vector3(0, 0, 1);
    this.controller = null; this.isPlayer = !!o.isPlayer; this.playerIndex = o.playerIndex ?? -1;
    this.ability = o.ability || null;       // {name, cd, use(actor, world) → bool}
    this.onDeath = o.onDeath || null; this.onDamage = o.onDamage || null;
    this.loot = o.loot || null; this.buff = { dmg: 1, guard: 1, speed: 1, t: 0 };
    this.target = null; this.speedNow = 0; this.visible = true; this.ghost = false; // ghost: no collision / untargetable
    this.plate = null; this.bar = null;
    if (o.plate !== false && this.name && !this.isPlayer) {
      this.plate = makeNamePlate(this.name, { color: o.plateColor || (this.team === 'enemy' ? '#ff9a8a' : this.team === 'crew' ? '#8ff0e0' : '#ffe2a8') });
      this.plate.position.y = this.height + 0.38; this.plate.visible = false; this.root.add(this.plate);
    }
    world.scene.add(this.root); world.actors.push(this);
  }

  get alive() { return !this.dead && !this.down; }
  get chest() { return new THREE.Vector3(this.pos.x, this.pos.y + this.height * 0.62, this.pos.z); }
  forward(out = new THREE.Vector3()) { return out.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  hostileTo(o) { return o !== this && this.team !== 'neutral' && o.team !== 'neutral' && o.team !== this.team; }
  distTo(o) { return dist2D(this.pos, o.pos || o); }
  setPos(x, z, yaw) { this.pos.set(x, this.world.heightAt(x, z), z); this.vel.set(0, 0, 0); if (yaw !== undefined) { this.yaw = yaw; this.root.rotation.y = yaw; } }
  faceTo(p) { this.yaw = Math.atan2(p.x - this.pos.x, p.z - this.pos.z); }
  say(text, secs) { this.world.game && this.world.game.dialogue.bark(this, text, secs); }
  /** Play an animation and hold it (emotes in cutscenes). Cleared by the next movement. */
  emote(state, secs = 0) { this._emote = state; this._emoteT = secs || 1e9; this.visual.play(state, { force: true }); }
  clearEmote() { this._emote = null; }

  heal(n) { if (this.dead) return; this.hp = Math.min(this.maxHp, this.hp + n); }

  /** Apply damage. src: Actor or null. Returns true if it landed. */
  damage(amount, src = null, { knock = 0, dir = null, silent = false } = {}) {
    if (this.dead || this.down || this.invuln > 0 || this.team === 'neutral' || this.godMode) return false;
    const w = this.world, d = w.difficulty;
    if (this.team === 'crew') amount *= this.isPlayer ? d.playerDamageTaken : d.playerDamageTaken * 0.6;
    if (src && src.buff) amount *= src.buff.dmg || 1;
    amount *= this.buff.guard;
    amount = Math.max(1, Math.round(amount));
    this.hp -= amount;
    this.t.stagger = this.stats.noStagger ? 0 : 0.22; this.t.windup = 0;
    if (knock) { const k = dir || (src ? _v.set(this.pos.x - src.pos.x, 0, this.pos.z - src.pos.z).normalize() : _v.set(0, 0, 0)); this.vel.x += k.x * knock; this.vel.z += k.z * knock; }
    this.visual.flash && this.visual.flash(this.team === 'enemy' ? 0xffffff : 0xff3020, 0.8);
    if (!silent) { w.fx.hit(this.chest, this.team === 'enemy' ? 0xffe2a0 : 0xff6a50); w.audio.sfx(this.team === 'enemy' ? 'hit' : 'hurt', { pos: this.pos }); }
    if (this.isPlayer) { w.input.rumble(this.playerIndex, { weak: 0.6, strong: 0.9 }, 180); w.camera && w.camera.shake(0.25, 0.2); }
    if (this.team === 'enemy') this._showBar();
    if (this.onDamage) this.onDamage(this, amount, src);
    if (this.controller && this.controller.onDamaged) this.controller.onDamaged(src);
    if (this.hp <= 0) { this.hp = 0; this._die(src); } else if (!this.stats.noStagger && this.t.melee <= 0) this.visual.play('hit', { force: true });
    return true;
  }
  _showBar() {
    if (!this.bar) {
      const mk = (c, o) => new THREE.Sprite(new THREE.SpriteMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false }));
      const bg = mk(0x05080c, 0.7), fg = mk(0xff5a4a, 1); bg.center.set(0, 0.5); fg.center.set(0, 0.5);
      const g = new THREE.Group(); g.add(bg, fg); bg.scale.set(1.2, 0.1, 1); fg.scale.set(1.2, 0.07, 1); bg.position.x = fg.position.x = -0.6; fg.renderOrder = 32; bg.renderOrder = 31;
      g.position.y = this.height + 0.22; this.root.add(g); this.bar = { g, fg };
    }
    this.bar.fg.scale.x = Math.max(0.001, 1.2 * this.hp / this.maxHp); this.bar.g.visible = true; this.bar.t = 4;
  }
  _die(src) {
    const w = this.world;
    if (this.team === 'crew') {            // crew never die: they go down and get back up
      this.down = true; this.t.downT = this.isPlayer ? w.difficulty.reviveTime : 6; this.visual.play('death', { force: true });
      w.audio.sfx('death', { pos: this.pos });
      if (w.onCrewDown) w.onCrewDown(this, src);
      return;
    }
    this.dead = true; this.visual.play('death', { force: true }); this._fade = 2.2;
    w.audio.sfx('death', { pos: this.pos, volume: 0.7 });
    if (this.bar) this.bar.g.visible = false; if (this.plate) this.plate.visible = false;
    if (this.loot !== false) w.dropLoot(this);
    if (this.onDeath) this.onDeath(this, src);
    if (w.onEnemyKilled) w.onEnemyKilled(this, src);
  }
  revive(frac = 1) { this.down = false; this.dead = false; this.hp = Math.max(1, Math.round(this.maxHp * frac)); this.invuln = 2.5; this.visual.play('idle', { force: true }); this.world.fx.heal(this.chest); }
  remove() { const w = this.world; w.scene.remove(this.root); const i = w.actors.indexOf(this); if (i >= 0) w.actors.splice(i, 1); this.visual.dispose && this.visual.dispose(); this.removed = true; }

  /**
   * Outgoing damage multiplier. Crew only: workshop upgrades × the difficulty's fight-length dials (data.js → DIFFICULTY).
   * kind: 'melee' | 'ranged'. Computer-played allies hit softer so the player stays the star.
   */
  damageScale(kind = 'melee') {
    if (this.team !== 'crew') return 1;
    const d = this.world.difficulty || {};
    return this.world.playerDamageMul * (this.isPlayer ? (kind === 'ranged' ? d.rangedDamage ?? 1 : d.meleeDamage ?? 1) : (d.allyDamage ?? 0.45));
  }

  // ------------------------------------------------------------------ combat helpers
  /** Best hostile to aim at from direction `dir` within `cone` radians and `range`. */
  findTarget(dir, cone, range) {
    let best = null, bestScore = 1e9; const from = this.pos;
    for (const a of this.world.actors) {
      if (!this.hostileTo(a) || !a.alive || a.ghost || !a.visible) continue;
      const dx = a.pos.x - from.x, dz = a.pos.z - from.z, d = Math.hypot(dx, dz);
      if (d > range || d < 0.01) continue;
      const ang = Math.acos(clamp((dx * dir.x + dz * dir.z) / d, -1, 1));
      if (ang > cone) continue;
      const score = ang * 14 + d * 0.5;
      if (score < bestScore) { bestScore = score; best = a; }
    }
    return best;
  }
  nearestHostile(range = 20) { let best = null, bd = range; for (const a of this.world.actors) { if (!this.hostileTo(a) || !a.alive || a.ghost) continue; const d = this.distTo(a); if (d < bd) { bd = d; best = a; } } return best; }

  _startMelee() {
    const s = this.stats;
    // light lock-on: turn toward the nearest hostile in front
    const tgt = this.findTarget(this.forward(_v), 1.9, s.meleeRange + 1.6);
    if (tgt) this.faceTo(tgt.pos);
    const dur = Math.max(0.3, Math.min(0.8, this.visual.duration('melee')));
    this.t.melee = dur; this.t.meleeHit = dur * 0.42; this._meleeDur = dur;
    this.visual.play('melee', { force: true, speed: 1 });
    this.world.audio.sfx('swing', { pos: this.pos });
    const f = this.forward(_v); this.vel.x += f.x * 2.2; this.vel.z += f.z * 2.2; // lunge
  }
  _meleeStrike() {
    const s = this.stats, f = this.forward(new THREE.Vector3()); let hitAny = false;
    for (const a of this.world.actors) {
      if (!this.hostileTo(a) || !a.alive || a.ghost) continue;
      const dx = a.pos.x - this.pos.x, dz = a.pos.z - this.pos.z, d = Math.hypot(dx, dz);
      if (d > s.meleeRange + a.radius || Math.abs(a.pos.y - this.pos.y) > 2.2) continue;
      const ang = d < 0.3 ? 0 : Math.acos(clamp((dx * f.x + dz * f.z) / d, -1, 1));
      if (ang > s.meleeArc) continue;
      if (a.damage(s.meleeDmg * this.damageScale('melee'), this, { knock: s.meleeKnock })) hitAny = true;
    }
    for (const b of this.world.breakables) if (!b.broken && dist2D(b.pos, this.pos) < s.meleeRange + b.radius) { this.world.hitBreakable(b, s.meleeDmg, this); hitAny = true; }
    if (hitAny && this.isPlayer) { this.world.input.rumble(this.playerIndex, { weak: 0.3, strong: 0.7 }, 90); this.world.hitStop(0.05); }
  }

  /** Fire one projectile. opts override stats: {dmg, speed, color, pierce, size, spread, dir} */
  fire(opts = {}) {
    const s = this.stats, w = this.world;
    let dir = opts.dir ? _v.copy(opts.dir) : this.intent.aimDir ? _v.copy(this.intent.aimDir) : this.forward(_v);
    dir = dir.clone().normalize();
    const muzzle = new THREE.Vector3(this.pos.x + Math.sin(this.yaw) * 0.5, this.pos.y + this.height * 0.72, this.pos.z + Math.cos(this.yaw) * 0.5);
    // aim assist (crew only): snap toward the best target inside a cone that scales with difficulty
    if (this.team === 'crew' && !opts.noAssist) {
      const flat = _v.set(dir.x, 0, dir.z).normalize();
      const cone = this.isPlayer ? (this.intent.aim ? w.difficulty.aimCone : w.difficulty.hipCone) : 0.6;
      const tgt = opts.target || this.findTarget(flat, cone, s.range);
      if (tgt) { dir.copy(tgt.chest).sub(muzzle).normalize(); this.faceTo(tgt.pos); this.target = tgt; }
    } else if (this.target && this.target.alive) {
      dir.copy(this.target.chest).sub(muzzle);
      const lead = dir.length() / (opts.speed ?? s.projSpeed);
      dir.x += this.target.vel.x * lead * 0.6; dir.z += this.target.vel.z * lead * 0.6; dir.normalize();
    }
    const sp = opts.spread ?? (this.team === 'enemy' ? w.difficulty.enemySpread : 0);
    if (sp) { dir.x += rand(-sp, sp); dir.y += rand(-sp, sp) * 0.4; dir.z += rand(-sp, sp); dir.normalize(); }
    w.spawnProjectile({ pos: muzzle, dir, speed: opts.speed ?? s.projSpeed, dmg: (opts.dmg ?? s.rangedDmg) * this.damageScale('ranged'), owner: this, team: this.team,
      color: opts.color ?? s.projColor, pierce: opts.pierce ?? 0, size: opts.size ?? 1, life: s.range / (opts.speed ?? s.projSpeed) });
    this.t.shootPose = 0.45; this.visual.play('shoot', { force: true });
    w.audio.sfx(opts.sfx || (this.team === 'enemy' ? 'enemy_shoot' : 'shoot'), { pos: this.pos });
    w.fx.burst({ pos: muzzle, count: 5, color: opts.color ?? s.projColor, speed: 3, dir, spread: 0.5, life: 0.15, size: 0.25 });
    if (this.isPlayer) w.input.rumble(this.playerIndex, { weak: 0.35, strong: 0.15 }, 60);
  }

  // ------------------------------------------------------------------ frame update
  update(dt) {
    const w = this.world, s = this.stats, t = this.t, it = this.intent, vis = this.visual;
    if (this.removed) return;
    if (this.dead) {
      vis.update(dt, 0);
      if (this._fade !== undefined) { this._fade -= dt; if (this._fade < 0.8) this.root.position.y -= dt * 0.9; if (this._fade <= 0) this.remove(); }
      return;
    }
    if (this.controller && !this.frozen && !this.down) this.controller.update(this, dt);
    if (this.frozen || this.controlLocked || this.down) { it.mx = it.mz = 0; it.jump = it.dodge = it.melee = it.fire = it.ability = false; it.aim = false; }
    for (const k of ['melee', 'fire', 'dodge', 'dodgeCd', 'stagger', 'ability', 'shootPose', 'windup']) if (t[k] > 0) t[k] -= dt;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.buff.t > 0) { this.buff.t -= dt; if (this.buff.t <= 0) { this.buff.dmg = 1; this.buff.guard = 1; this.buff.speed = 1; } }
    if (this.down) {
      t.downT -= dt; this.vel.x *= 0.8; this.vel.z *= 0.8;
      if (t.downT <= 0) { if (w.onCrewRevive) w.onCrewRevive(this); else this.revive(0.6); }
    }
    const busy = t.stagger > 0 || this.down;
    // --- actions
    if (!busy) {
      if (it.dodge && t.dodgeCd <= 0 && this.grounded && t.melee <= 0) {
        const m = Math.hypot(it.mx, it.mz);
        if (m > 0.2) this.dodgeDir.set(it.mx / m, 0, it.mz / m); else this.forward(this.dodgeDir);
        t.dodge = s.dodgeTime; t.dodgeCd = s.dodgeTime + s.dodgeCd; this.invuln = Math.max(this.invuln, s.dodgeTime * 0.75);
        this.yaw = Math.atan2(this.dodgeDir.x, this.dodgeDir.z);
        vis.play('dodge', { force: true }); w.audio.sfx('dodge', { pos: this.pos }); w.fx.dust(this.pos);
      }
      if (it.melee && t.melee <= 0 && t.dodge <= 0) this._startMelee();
      if (it.fire && t.fire <= 0 && t.melee <= 0 && t.dodge <= 0) {
        if (s.usesAmmo && this.isPlayer && w.inventory && w.inventory.ammo <= 0) {
          t.fire = 0.4; w.audio.sfx('empty', { pos: this.pos }); if (w.onOutOfAmmo) w.onOutOfAmmo(this);
        } else {
          if (s.usesAmmo && this.isPlayer && w.inventory) w.inventory.spend('ammo', 1);
          t.fire = s.fireCd; this.fire();
        }
      }
      if (it.ability && this.ability && t.ability <= 0) {
        if (this.ability.use(this, w) !== false) { t.ability = (this.ability.cd ?? s.abilityCd) * (this.team === 'crew' ? w.abilityCdMul : 1); }
      }
    }
    if (t.meleeHit >= 0 && t.melee > 0 && t.melee <= this._meleeDur - t.meleeHit) { t.meleeHit = -1; this._meleeStrike(); }

    // --- movement
    let wishX = it.mx, wishZ = it.mz; const wm = Math.hypot(wishX, wishZ); if (wm > 1) { wishX /= wm; wishZ /= wm; }
    let speed = s.speed * this.buff.speed * (it.run === false ? 0.42 : 1) * (it.aim ? 0.55 : 1) * (t.melee > 0 ? 0.25 : 1) * (t.shootPose > 0.25 ? 0.7 : 1);
    if (busy) speed = 0;
    if (t.dodge > 0) { this.vel.x = this.dodgeDir.x * s.dodgeSpeed; this.vel.z = this.dodgeDir.z * s.dodgeSpeed; }
    else {
      const acc = this.grounded ? 16 : 5, k = 1 - Math.exp(-acc * dt);
      this.vel.x += (wishX * speed - this.vel.x) * k; this.vel.z += (wishZ * speed - this.vel.z) * k;
    }
    if (it.jump && this.grounded && !busy && t.dodge <= 0) { this.vel.y = s.jump; this.grounded = false; w.audio.sfx('jump', { pos: this.pos }); }
    if (!this.flying) this.vel.y -= w.gravity * dt;
    this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt; this.pos.y += this.vel.y * dt;
    if (!this.ghost) w.resolve(this);
    const gy = w.heightAt(this.pos.x, this.pos.z, this.pos.y);
    if (this.pos.y <= gy) {
      if (!this.grounded && this.vel.y < -6) { w.audio.sfx('land', { pos: this.pos }); w.fx.dust(this.pos); if (this.isPlayer) w.input.rumble(this.playerIndex, 0.25, 70); }
      this.pos.y = gy; this.vel.y = 0; this.grounded = true;
    } else if (this.pos.y > gy + 0.12) this.grounded = false;
    else if (this.grounded) this.pos.y = gy; // stick to slopes
    this.speedNow = Math.hypot(this.vel.x, this.vel.z);

    // --- facing
    let faceYaw = null;
    if (t.dodge > 0 || busy) faceYaw = null;
    else if (it.face) faceYaw = Math.atan2(it.face.x - this.pos.x, it.face.z - this.pos.z);
    else if ((it.aim || t.shootPose > 0) && it.aimDir) faceYaw = (t.shootPose > 0 && this.target && this.target.alive) ? Math.atan2(this.target.pos.x - this.pos.x, this.target.pos.z - this.pos.z) : Math.atan2(it.aimDir.x, it.aimDir.z);
    else if (t.melee > 0) faceYaw = null;
    else if (wm > 0.15) faceYaw = Math.atan2(wishX, wishZ);
    if (faceYaw !== null) this.yaw = dampAngle(this.yaw, faceYaw, it.aim ? 18 : 12, dt);
    this.root.rotation.y = this.yaw;

    // --- animation state
    let st = 'idle';
    if (this.down) st = 'death';
    else if (t.dodge > 0) st = 'dodge';
    else if (t.melee > 0) st = 'melee';
    else if (t.stagger > 0) st = 'hit';
    else if (!this.grounded && !this.flying) st = this.vel.y > 0 ? 'jump' : 'fall';
    else if (t.shootPose > 0) st = 'shoot';
    else if (it.aim) st = 'aim';
    else if (this.speedNow > s.speed * 0.6) st = 'run';
    else if (this.speedNow > 0.35) st = 'walk';
    if (this._emote) { this._emoteT -= dt; if (st !== 'idle' || this._emoteT <= 0) this._emote = null; else st = this._emote; }
    if (st !== 'melee' && st !== 'dodge' && st !== 'hit' && st !== 'death' && st !== 'shoot') vis.play(st);
    else if (vis.state !== st) vis.play(st);
    vis.update(dt, this.speedNow);
    vis.tickFlash && vis.kind === 'rigged' && vis.tickFlash(dt);

    // footsteps + dust
    if (this.grounded && this.speedNow > 1.2 && !this.silent) { t.step -= dt * this.speedNow; if (t.step <= 0) { t.step = 2.3; const near = w.camera ? dist2D(this.pos, w.camera.cam.position) < 30 : true; if (near) { w.audio.sfx(w.stepSoundAt ? (w.stepSoundAt(this.pos.x, this.pos.z, this.pos.y) || w.stepSound) : w.stepSound, { pos: this.pos, volume: this.isPlayer ? 0.7 : 0.4, vary: 0.14 }); if (this.speedNow > 4 && w.dusty) w.fx.dust(this.pos, w.dustColor, 2); } } }

    // overhead UI
    if (this.plate) { const cam = w.camera && w.camera.cam; const d = cam ? this.pos.distanceTo(cam.position) : 0; this.plate.visible = this.visible && d > 2.5 && d < (this.team === 'enemy' ? 14 : 16) && !this.hidePlate && !(w.game.party && w.game.party.all().includes(this)); }
    if (this.bar && this.bar.g.visible) { this.bar.t -= dt; if (this.bar.t <= 0) this.bar.g.visible = false; }
  }
}

// ===========================================================================
// Controllers
// ===========================================================================

/** Where follower number `slot` stands relative to its leader: metres to the leader's right (negative = left) and behind. */
export function formationOffset(slot) { return { side: (slot % 2 ? 1 : -1) * (2.3 + Math.floor(slot / 2) * 1.5), back: 0.7 + Math.floor(slot / 2) * 1.6 }; }

/** Human player. Movement is camera-relative. */
export class PlayerController {
  constructor(game, index) { this.game = game; this.index = index; }
  update(a) {
    const g = this.game, pin = g.input.players[this.index], it = a.intent, cam = g.camera;
    const yaw = cam.yaw; // camera heading
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    it.mx = fx * pin.move.y + rx * pin.move.x; it.mz = fz * pin.move.y + rz * pin.move.x;
    it.run = true;
    it.jump = pin.pressed('a'); it.dodge = pin.pressed('b'); it.melee = pin.pressed('x');
    it.fire = pin.down('rt'); it.aim = pin.down('lt'); it.ability = pin.pressed('rb');
    it.face = null;
    if (this.index === 0) it.aimDir = (it.aim || pin.down('rt')) && cam.mode === 'follow' ? cam.aimDir : (it.aim ? cam.flatForward : null);
    else it.aimDir = null; // P2 aims with body facing + assist
    if (it.aimDir === null && Math.hypot(it.mx, it.mz) < 0.1) it.aimDir = null;
  }
}

/**
 * Enemy AI: patrol → chase → attack → (flee). Options:
 * {aggro=14, leash=34, attack:'melee'|'ranged'|'both', rangedRange=13, keepAway=7, attackCd=1.5, windup=0.4,
 *  patrol:[{x,z},…] | wander: radius, home:{x,z}, flee: hpFraction (0=never), group:'name', strafes=true}
 */
export class EnemyAI {
  constructor(o = {}) {
    this.o = Object.assign({ aggro: 14, leash: 34, attack: 'melee', rangedRange: 13, keepAway: 7, attackCd: 1.5, windup: 0.42, wander: 5, flee: 0, group: null, strafes: true }, o);
    this.state = 'patrol'; this.t = rand(0, 2); this.cd = rand(0.5, 1.5); this.wp = 0; this.goal = null; this.strafe = pick([-1, 1]); this.slot = Math.random() * Math.PI * 2; this.passive = !!o.passive;
  }
  onDamaged(src) { if (src && src.alive && this.state !== 'flee') { this.target = src; this.alert(); } this.passive = false; }
  alert() { if (this.state === 'patrol') { this.state = 'chase'; this._shout = true; } }
  _pickTarget(a) {
    let best = null, bd = this.o.aggro * (a.world.difficulty.enemyAggro || 1);
    for (const o of a.world.actors) { if (!a.hostileTo(o) || !o.alive || o.ghost) continue; const d = a.distTo(o) * (o.isPlayer ? 1 : 1.25); if (d < bd) { bd = d; best = o; } }
    return best;
  }
  update(a, dt) {
    const it = a.intent, o = this.o, w = a.world; it.mx = it.mz = 0; it.jump = it.dodge = it.melee = it.fire = false; it.aim = false; it.face = null; it.run = true;
    if (!this.home) this.home = o.home ? { x: o.home.x, z: o.home.z } : { x: a.pos.x, z: a.pos.z };
    this.t -= dt; this.cd -= dt;
    if (this.passive) { this.state = 'patrol'; }
    if (!this.target || !this.target.alive) { this.target = null; if (this.state !== 'patrol' && this.state !== 'return') this.state = 'return'; }
    if ((this.state === 'patrol' || this.state === 'return') && !this.passive && this.t <= 0) {
      const tg = this._pickTarget(a); this.t = 0.3;
      if (tg) { this.target = tg; this.state = 'chase'; this._shout = true; }
    }
    if (this._shout) { this._shout = false; if (o.group) for (const b of w.actors) if (b !== a && b.controller instanceof EnemyAI && b.controller.o.group === o.group && b.controller.state === 'patrol' && b.distTo(a) < 26) { b.controller.target = this.target; b.controller.state = 'chase'; b.controller.passive = false; } }
    const go = (x, z, run = true) => { const dx = x - a.pos.x, dz = z - a.pos.z, d = Math.hypot(dx, dz); if (d > 0.3) { it.mx = dx / d; it.mz = dz / d; } it.run = run; return d; };
    switch (this.state) {
      case 'patrol': {
        if (o.patrol && o.patrol.length) { const p = o.patrol[this.wp % o.patrol.length]; if (go(p.x, p.z, false) < 0.8) this.wp++; }
        else if (o.wander > 0) { if (!this.goal || this.t2 <= 0) { const ang = Math.random() * 6.283, r = Math.random() * o.wander; this.goal = { x: this.home.x + Math.cos(ang) * r, z: this.home.z + Math.sin(ang) * r }; this.t2 = rand(3, 7); this.idle = rand(1, 3); }
          this.t2 -= dt; if (go(this.goal.x, this.goal.z, false) < 0.8) { it.mx = it.mz = 0; } }
        break;
      }
      case 'return': { if (go(this.home.x, this.home.z, false) < 1.2) this.state = 'patrol'; if (a.hp < a.maxHp) a.heal(dt * 6); break; }
      case 'chase': case 'attack': {
        const tg = this.target, d = a.distTo(tg);
        if (dist2D(a.pos, this.home) > o.leash && !o.noLeash) { this.state = 'return'; this.target = null; break; }
        if (o.flee > 0 && a.hp / a.maxHp < o.flee) { this.state = 'flee'; this.t3 = 4; break; }
        a.target = tg; it.face = tg.pos;
        const ranged = o.attack === 'ranged' || (o.attack === 'both' && d > 4.5);
        if (ranged) {
          if (d > o.rangedRange) go(tg.pos.x, tg.pos.z);
          else if (d < o.keepAway) go(a.pos.x * 2 - tg.pos.x, a.pos.z * 2 - tg.pos.z);
          else if (o.strafes) { const dx = tg.pos.x - a.pos.x, dz = tg.pos.z - a.pos.z; it.mx = -dz / d * this.strafe * 0.5; it.mz = dx / d * this.strafe * 0.5; it.run = false; if (Math.random() < dt * 0.4) this.strafe *= -1; }
          if (this.cd <= 0 && d <= o.rangedRange + 2 && w.lineOfSight(a.chest, tg.chest)) { it.fire = true; this.cd = o.attackCd * rand(0.8, 1.3) * w.difficulty.enemyCd; }
        } else {
          const reach = a.stats.meleeRange * 0.8 + tg.radius;
          if (a.t.windup > 0) { /* telegraphing: stand still, then strike */ if (a.t.windup - dt <= 0) { it.melee = true; this.cd = o.attackCd * rand(0.8, 1.3) * w.difficulty.enemyCd; } }
          else if (d > reach) {
            // approach on a personal bearing so a group surrounds instead of queueing
            const ang = this.slot, r = Math.min(reach * 0.9, Math.max(0, d - reach));
            go(tg.pos.x + Math.cos(ang) * r * 0.6, tg.pos.z + Math.sin(ang) * r * 0.6);
          } else if (this.cd <= 0 && a.t.melee <= 0) { a.t.windup = o.windup * w.difficulty.enemyWindup; a.visual.flash && a.visual.flash(0xff4020, 0.9); }
        }
        break;
      }
      case 'flee': {
        const tg = this.target; this.t3 -= dt;
        if (!tg || this.t3 <= 0) { this.state = 'chase'; break; }
        go(a.pos.x * 2 - tg.pos.x, a.pos.z * 2 - tg.pos.z);
        break;
      }
    }
  }
}

/**
 * Companion AI — the computer-controlled crewmate and recruited allies.
 * Follows a leader in a formation slot, fights what threatens the party, uses its ability/skill sensibly,
 * and never wanders off (teleports back if left far behind).
 * o: {leader: Actor|()=>Actor, slot: index, style:'ranged'|'melee', engage=13, abilityWhen: (actor, world) => bool}
 */
export class CompanionAI {
  constructor(o = {}) { this.o = Object.assign({ slot: 0, style: 'ranged', engage: 13 }, o); this.cd = 1; this.t = 0; this.stuck = 0; this.hold = null; }
  get leader() { const l = this.o.leader; return typeof l === 'function' ? l() : l; }
  /** Stand at a spot (cutscenes, puzzles): companion.controller.holdAt({x,z}) / .release() */
  holdAt(p) { this.hold = p; } release() { this.hold = null; }
  update(a, dt) {
    const it = a.intent, w = a.world, L = this.leader; it.mx = it.mz = 0; it.jump = it.dodge = it.melee = it.fire = it.ability = false; it.aim = false; it.face = null; it.run = true; it.aimDir = null;
    if (!L) return;
    this.cd -= dt; this.t -= dt;
    const dL = a.distTo(L);
    if (!this.hold && (dL > 38 || (dL > 14 && this.stuck > 2.5))) { // catch up
      const ang = L.yaw + Math.PI + (this.o.slot - 0.5) * 1.2; const x = L.pos.x + Math.sin(ang) * 2.2, z = L.pos.z + Math.cos(ang) * 2.2;
      a.setPos(x, z, L.yaw); w.fx.glow(a.chest, 0x8ff0e0, 10); this.stuck = 0; return;
    }
    // threat = hostile near me or the leader
    let tg = null, bd = this.o.engage;
    if (!w.peaceful) for (const e of w.actors) { if (!a.hostileTo(e) || !e.alive || e.ghost) continue; if (e.controller && e.controller.passive) continue; const d = Math.min(a.distTo(e), e.distTo(L) + 2); if (d < bd) { bd = d; tg = e; } }
    const go = (x, z, run = true) => { const dx = x - a.pos.x, dz = z - a.pos.z, d = Math.hypot(dx, dz); if (d > 0.4) { it.mx = dx / d; it.mz = dz / d; } it.run = run; return d; };
    if (this.o.abilityWhen && a.ability && a.t.ability <= 0 && this.t <= 0) { this.t = 0.5; if (this.o.abilityWhen(a, w, tg)) it.ability = true; }
    if (tg && dL < 26) {
      a.target = tg; it.face = tg.pos; const d = a.distTo(tg);
      if (this.o.style === 'melee') {
        if (d > a.stats.meleeRange * 0.8 + tg.radius) go(tg.pos.x, tg.pos.z); else if (this.cd <= 0) { it.melee = true; this.cd = 0.9; }
      } else {
        if (d < 5) go(a.pos.x * 2 - tg.pos.x, a.pos.z * 2 - tg.pos.z, true); else if (d > 15) go(tg.pos.x, tg.pos.z);
        if (this.cd <= 0 && w.lineOfSight(a.chest, tg.chest)) { it.fire = true; it.aimDir = _v.set(tg.pos.x - a.pos.x, 0, tg.pos.z - a.pos.z).normalize().clone(); this.cd = a.stats.fireCd * 2.4 + rand(0, 0.5); }
        else if (d < 2.4 && this.cd <= 0.3 && a.t.melee <= 0) { it.melee = true; this.cd = 0.9; }
      }
      this.stuck = 0; return;
    }
    a.target = null;
    // follow in formation behind the leader
    let gx, gz;
    if (this.hold) { gx = this.hold.x; gz = this.hold.z; }
    else { const { side, back } = formationOffset(this.o.slot); gx = L.pos.x - Math.sin(L.yaw) * back + Math.cos(L.yaw) * side; gz = L.pos.z - Math.cos(L.yaw) * back - Math.sin(L.yaw) * side; }
    const d = Math.hypot(gx - a.pos.x, gz - a.pos.z);
    if (d > (this.moving ? 0.7 : 2.2)) { go(gx, gz, d > 4.5); this.moving = true; if (a.speedNow < 0.5) this.stuck += dt; else this.stuck = 0; if (this.stuck > 0.6 && a.grounded) it.jump = true; }
    else { this.moving = false; this.stuck = 0; if (this.hold && this.hold.face) it.face = this.hold.face; }
  }
}

/** Scripted walker for cutscenes/NPC routines: actor.controller = new PathAI([{x,z},…], {loop, run, onArrive}) */
export class PathAI {
  constructor(points, o = {}) { this.pts = points; this.o = o; this.i = 0; this.done = false; this.wait = 0; }
  update(a, dt) {
    const it = a.intent; it.mx = it.mz = 0; it.run = !!this.o.run; it.face = null;
    if (this.done) { if (this.o.face) it.face = this.o.face; return; }
    if (this.wait > 0) { this.wait -= dt; return; }
    const p = this.pts[this.i]; const dx = p.x - a.pos.x, dz = p.z - a.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.5) { this.i++; this.wait = p.wait || 0; if (this.i >= this.pts.length) { if (this.o.loop) this.i = 0; else { this.done = true; if (this.o.onArrive) this.o.onArrive(a); } } }
    else { it.mx = dx / d; it.mz = dz / d; }
  }
}
