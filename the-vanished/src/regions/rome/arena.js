// The Ninth Legion — FIGHT. A locked arena camera, the legion in the stands, three escalating rounds:
//   I   tirones with wooden swords            (plain brawl: learn dodge + melee)
//   II  a three-man shield wall               (nothing gets through the front: flank it, break it, or punish the bash)
//   III Ferox, champion of the Ninth          (telegraphed cleave / pilum / charge / leaping slam, three phases)
// Nobody dies in this arena: Romans are carried off, Ferox yields.
import * as THREE from 'three';
import { ARENA as C } from './layout.js';

const angDelta = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const TIRO_NAMES = ['Felix', 'Pullo', 'Rufus', 'Quintus', 'Sextus', 'Tertius', 'Decimus'];
const TIRO_OUT = ['I yield! I yield!', 'Mother said join the navy.', 'Tell Varro… I kept my guard up.', 'That is not a regulation punch!', 'I regret volunteering.', 'Ow. Ow. Honourably: ow.'];

/** Reusable red ground shapes that warn of an incoming blow. */
class Telegraphs {
  constructor(ctx) {
    const mat = () => new THREE.MeshBasicMaterial({ color: 0xff3a20, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const mk = (geo) => { geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, mat()); m.visible = false; m.renderOrder = 6; m.position.y = 0.09; ctx.scene.add(m); return m; };
    this.ring = mk(new THREE.RingGeometry(0.82, 1, 44)); this.disc = mk(new THREE.CircleGeometry(1, 36));
    const sg = new THREE.PlaneGeometry(1, 1); sg.translate(0, 0.5, 0); this.strip = mk(sg);              // local +Z-ish after rotate: extends "forward"
    this.arc = mk(new THREE.CircleGeometry(1, 20, Math.PI / 2 - 1.2, 2.4));
    this.all = [this.ring, this.disc, this.strip, this.arc]; this.t = 0;
  }
  hide() { for (const m of this.all) m.visible = false; }
  showRing(x, z, r) { this.ring.visible = this.disc.visible = true; this.ring.position.set(x, 0.09, z); this.disc.position.set(x, 0.08, z); this.ring.scale.setScalar(r); this.disc.scale.setScalar(r); }
  /** strip from (x,z) along yaw, `len` long, `w` wide */
  showStrip(x, z, yaw, len, w) { const s = this.strip; s.visible = true; s.position.set(x, 0.09, z); s.rotation.y = yaw + Math.PI; s.scale.set(w, 1, len); }
  showArc(x, z, yaw, r) { const a = this.arc; a.visible = true; a.position.set(x, 0.09, z); a.rotation.y = yaw + Math.PI; a.scale.setScalar(r); }
  update(dt) { this.t += dt; const p = 0.34 + Math.sin(this.t * 16) * 0.14; this.ring.material.opacity = p + 0.3; this.disc.material.opacity = p * 0.35; this.strip.material.opacity = p * 0.7; this.arc.material.opacity = p * 0.75; }
}

export class Arena {
  constructor(R, ctx) {
    this.R = R; this.ctx = ctx; this.active = false; this.dead = false; this.round = 0; this.state = 'idle'; this.foes = [];
    this.excite = 0; this.booV = 0; this.giftCd = 10; this.idle = 0; this.volT = 0; this.squad = null; this.boss = null; this._down = new Set(); this.hints = {};
    this.tele = new Telegraphs(ctx); this.cheerH = null; this.booH = null; this.exhibition = false;
    this.yield = ctx.world.addInteractable({ pos: { x: C.x, y: 0, z: C.z - C.r + 1.3 }, radius: 2.6, label: 'Yield and leave the arena', enabled: false, onUse: () => this.withdraw() });
  }
  get easy() { return this.ctx.difficulty.id === 'easy'; }
  get hard() { return this.ctx.difficulty.id === 'hard'; }
  crew() { return this.ctx.world.actors.filter((a) => a.team === 'crew' && a.alive && !a.ghost); }
  pickTarget(from) { let best = null, bd = 1e9; for (const a of this.crew()) { const d = Math.hypot(a.pos.x - from.x, a.pos.z - from.z) * (a.isPlayer ? 0.8 : 1); if (d < bd) { bd = d; best = a; } } return best; }
  hint(key, html) { if (this.hints[key]) return; this.hints[key] = true; this.ctx.tally.hint(html); }

  // ── the crowd ──────────────────────────────────────────────────────────────────────────────
  cheer(n) { this.excite = Math.min(1.6, this.excite + n); this.idle = 0; }
  boo(n = 0.5) { this.booV = Math.min(0.7, this.booV + n); this.excite = Math.max(0, this.excite - 0.2); }
  throwGift() {
    const { ctx } = this, a = Math.random() * 6.28, r = 2 + Math.random() * 6; const hurt = ctx.party.anyHurt();
    ctx.spawn.pickup(hurt ? 'health' : (ctx.inventory.ammo < 12 ? 'ammo' : 'scrap'), { x: C.x + Math.cos(a) * r, y: 7, z: C.z + Math.sin(a) * r });
    ctx.toast('The Ninth throws you a gift'); ctx.audio.sfx('rome_coins');
  }

  // ── entering ───────────────────────────────────────────────────────────────────────────────
  async begin(exhibition = false) {
    const { ctx, R } = this; if (this.active) return; this.active = true; this.exhibition = exhibition; this.state = 'intro'; R.stage = 'fight'; R.hideCamp = true; R.clearBeacons();
    const H = R.hostWho, B = R.built;
    this.cheerH = ctx.audio.play('amb:crowd_cheer', { loop: true, volume: 0.001, fadeIn: 1 }); this.booH = ctx.audio.play('amb:crowd_cheer', { loop: true, volume: 0.001, rate: 0.56 });
    await ctx.cutscene(async () => {
      R.host.setPos(B.pulvinar.x, B.pulvinar.z, Math.PI); R.host.root.visible = true;
      ctx.party.place(C.x, C.z - 8.5, 0);
      ctx.cam.cut({ x: C.x + 6, y: 1.7, z: C.z - 12 }, { x: C.x, y: 3.6, z: C.z + 12 }, 58);
      ctx.cam.moveTo({ x: C.x - 5, y: 2.4, z: C.z - 11 }, { x: C.x, y: 3.8, z: C.z + 13 }, 9);
      B.portcullis.set(true); this.cheer(1.3); ctx.input.rumbleAll({ weak: 0.3, strong: 0.5 }, 600);
      await ctx.wait(0.9);
      await ctx.dialogue.say(exhibition ? [
        { who: H, text: 'Legion! Our sky-fallen friends are back, and they have asked — *asked* — to be hit again.' },
        { who: 'slim', text: 'I did not ask. I want that on the record. The Commander asked.' },
      ] : [
        { who: H, text: 'Legion! These sky-fallen claim our standard *by right of arms*. Three rounds. First blood only — no man dies in my arena. There are too few of us to waste.' },
        { who: 'dottie', text: 'I have turned the blasters down to "stern talking-to". Nobody gets vaporised. Probably.' },
        { who: 'slim', text: 'Folks, welcome to the Colosseum of the Lost, where your Commander is about to box the entire Roman army. Conditions: dusty.' },
        { who: 'tally', text: 'Spectators: five thousand, two hundred and forty. Spectators on our side: zero. I have rounded up.' },
      ], { lock: false });
    }, { keepCamera: true });
    if (this.dead) return;
    if (!exhibition) ctx.tally.nearMiss('vonderau', 'The Commander has volunteered the crew for gladiatorial combat. That is {n}.');
    ctx.cam.setArena({ center: { x: C.x, y: 0, z: C.z }, radius: 17, height: 13, yaw: Math.PI, fov: 44, track: 0.5 });   // closer and tracking harder than before: the fighters were specks on a tablet
    ctx.music('arena'); this.yield.enabled = true;
    ctx.objectives.set(exhibition ? 'Exhibition bout' : 'Win the Flux Coil by arms', ['Round I — the tirones', 'Round II — the shield wall', 'Round III — the champion'], 'The arena');
    this.hint('cam', 'The camera is fixed for the bout. <b>B</b> rolls through a blow, <b>X</b> strikes, <b>RT</b> fires — and ammunition is short. Please the crowd and they will throw you supplies.');
    this.startRound(1);
  }

  async startRound(n) {
    const { ctx } = this; this.round = n; this.state = 'intro'; this.squad = null; this.boss = null; this.tele.hide(); const tok = this.tok = (this.tok || 0) + 1, stale = (a) => { if (this.dead || !this.active || tok !== this.tok) { if (a && !a.removed) { a.remove(); if (a === (this.ctx.hud._boss && this.ctx.hud._boss.actor)) this.ctx.hud.hideBoss(); } return true; } return false; };
    ctx.setCheckpoint(C.x, C.z - 8, 0);
    const T = [null, ['Round I', 'The Tirones', 'Recruits with wooden swords'], ['Round II', 'The Shield Wall', 'Three shields, one mind'], ['Round III', 'Ferox', 'Champion of the Ninth']][n];
    ctx.titleCard(T[0], T[1], T[2]); ctx.audio.sfx('rome_fanfare', { volume: 0.8 }); this.cheer(0.5);
    await ctx.wait(1.7); if (stale()) return;
    const door = { x: C.x, z: C.z + C.r - 2 };
    if (n === 1) {
      const count = ({ easy: 3, normal: 4, hard: 5 })[ctx.difficulty.id] + Math.max(0, ctx.party.all().length - 2);
      for (let i = 0; i < count; i++) {
        const foe = await ctx.spawn.enemy('rome_tiro', { pos: { x: door.x + (i - (count - 1) / 2) * 1.7, z: door.z - (i % 2) * 1.6 }, yaw: Math.PI, name: 'Tiro ' + TIRO_NAMES[i % TIRO_NAMES.length], hp: 64,
          stats: { speed: 4.2, meleeDmg: 8, meleeRange: 2.0, meleeKnock: 3 }, ai: { attack: 'melee', aggro: 80, noLeash: true, group: 'tirones', windup: 0.5, attackCd: 1.9, wander: 0 }, loot: false,
          onDeath: (a) => { a.say(TIRO_OUT[Math.floor(Math.random() * TIRO_OUT.length)], 2.4); this.foeDown(a); } });
        if (stale(foe)) return; foe.onDamage = () => this.cheer(0.1); this.foes.push(foe); ctx.fx.dust(foe.pos, 0xd8b888, 6);
      }
      this.R.host.say('Tirones! Show them what six weeks of Varro has made of you!', 3.5);
      this.hint('r1', 'Recruits. Enthusiastic, under-trained. They glow <b>red</b> before they swing — that is your cue to roll or simply hit them first.');
    } else if (n === 2) {
      const sq = this.squad = new Squad(this);
      for (let i = 0; i < 3; i++) {
        const a = await ctx.spawn.enemy('rome_scutarius', { pos: { x: door.x + (i - 1) * 1.15, z: door.z }, yaw: Math.PI, name: ['Shield of Gaius', 'Shield of Titus', 'Shield of Lucius'][i], hp: 150,
          stats: { speed: 4.4, meleeDmg: 13, meleeRange: 2.6, meleeArc: 0.95, meleeKnock: 9, meleeCd: 0.3 }, ai: {}, loot: false, onDeath: (x) => this.foeDown(x) });
        if (stale(a)) return; sq.add(a); this.foes.push(a);
      }
      this.R.host.say('Testudo! Let us see the sky-men find a way round Roman discipline.', 3.5);
      this.hint('r2', 'A shield wall. <b>Nothing</b> gets through the front. It turns slowly: get <b>behind</b> it, or let it bash, roll clear with <b>B</b>, and hit it while the shields are down.');
    } else {
      const hp = 640 + Math.max(0, ctx.party.all().length - 2) * 160;
      const a = await ctx.spawn.enemy('rome_champion', { pos: door, yaw: Math.PI, name: 'Ferox', hp, boss: true, stats: { speed: 3.7, radius: 0.62, meleeDmg: 0, meleeRange: 0 }, ai: {}, loot: false });
      if (stale(a)) return; this.boss = new Champion(this, a); a.controller = this.boss; this.foes.push(a);
      ctx.cam.shake(0.4, 0.5); ctx.audio.sfx('growl', { pos: a.pos, rate: 0.8 }); this.cheer(1.2);
      this.R.host.say('FEROX! Thirty campaigns. He has never lost a bout. Mostly because nobody dares.', 4);
      this.hint('r3', 'That is a large Roman. Watch the <b>red marks</b> on the sand: they show where the blow lands. Be somewhere else, then hit him while he recovers.');
    }
    this.state = 'fight'; this.idle = 0;
    if (this.foes.length && this.foes.every((f) => f.dead || f.removed)) this.roundWon();
  }

  foeDown(a) {
    this.cheer(0.7); const { ctx } = this;
    if (this.state !== 'fight') return;
    if (this.foes.some((f) => f !== a && !f.dead && !f.removed)) { if (this.round === 2 && this.squad) this.R.host.say('Close the gap! CLOSE THE GAP!', 2.5); return; }
    this.roundWon();
  }
  async roundWon() {
    const { ctx, R } = this, n = this.round; this.state = 'between'; this.foes.length = 0; this.tele.hide(); this.squad = null;
    this.cheer(1.4); ctx.audio.sfx('rome_win', { volume: 0.9 }); ctx.objectives.done(n - 1); ctx.input.rumbleAll({ weak: 0.4, strong: 0.3 }, 300);
    for (const p of ctx.party.all()) { if (p.down) p.revive(0.6); p.heal(p.maxHp * (this.easy ? 1 : 0.4)); ctx.fx.heal(p.chest); }
    ctx.spawn.pickup('ammo', { x: C.x - 2, y: 7, z: C.z }); if (!this.easy) ctx.spawn.pickup('health', { x: C.x + 2, y: 7, z: C.z + 1 });
    if (n === 1) { R.host.say('Hm. Varro will hear of this. Send in the wall.', 3.2); ctx.after(1.2, () => this.buddySay(['And the rookies go DOWN, folks!', 'I would like to apologise to those boys. Later.', 'Their form was dreadful. Their spirit was lovely.'])); }
    if (n === 2) { R.host.say('You broke a testudo. I did not think soft boots could do it. …Ferox. Wake up.', 4); ctx.after(1.2, () => this.buddySay(['That wall is CLOSED for renovation!', 'Structurally, that formation had one weakness. Us.', 'Is it over? Tell me when it is over.'])); }
    const tok = this.tok; await ctx.wait(3.6); if (this.dead || !this.active || tok !== this.tok) return;
    if (n < 3) this.startRound(n + 1); else this.victory();
  }
  buddySay(lines) { const b = this.ctx.party.buddy; if (!b || !b.alive) return; const i = ['slim', 'dottie', 'doc'].indexOf(b.charId); b.say(lines[i < 0 ? 0 : i], 3); }

  async victory() {
    const { ctx, R } = this, boss = this.boss && this.boss.a; this.state = 'won'; this.tele.hide(); ctx.hud.hideBoss(); ctx.music('triumph'); this.cheer(1.6); this.yield.enabled = false;
    await ctx.cutscene(async () => {
      const bx = boss ? boss.pos.x : C.x, bz = boss ? boss.pos.z : C.z;
      ctx.party.place(bx, bz - 4.2, 0);
      ctx.cam.cut({ x: bx + 4.5, y: 1.5, z: bz - 6.5 }, { x: bx, y: 1.5, z: bz }, 50); ctx.cam.moveTo({ x: bx + 3, y: 1.8, z: bz - 6 }, { x: bx, y: 1.6, z: bz + 1 }, 7);
      await ctx.dialogue.say([
        { who: 'rome_champion', text: 'Enough. *Enough.* Thirty campaigns, and I am put on the sand by a man dressed as a boiled egg.' },
        { who: 'rome_champion', text: 'You roll like a coward and hit like a mule. It is a good combination. I will be teaching it.' },
        { who: 'vonderau', text: 'You nearly took my head off four times.' },
        { who: 'rome_champion', text: 'Five. You did not see the fifth. …The Ninth yields the bout, sky-man. Go and collect what you won.' },
        { who: 'tally', text: 'For the record: the crowd is now chanting. I believe the word is "ovum". It means egg.' },
      ], { lock: false });
    });
    this.end(true);
  }
  /** Leave without winning: nothing is lost, the other two ways stay open. */
  withdraw() { if (!this.active || this.state === 'won') return; this.boo(0.6); this.R.host.say('They yield! …No shame in it. There are other ways to earn a thing.', 4); this.end(false); }
  end(won) {
    const { ctx, R } = this;
    for (const f of this.foes) if (!f.removed && f !== (won && this.boss && this.boss.a)) f.remove();
    this.foes.length = 0; this.squad = null; this.tele.hide(); ctx.hud.hideBoss(); this.active = false; this.tok = (this.tok || 0) + 1; this.state = 'idle'; this.yield.enabled = false; this.round = 0;
    if (this.boss && this.boss.a.stats._speed0) this.boss.a.stats.speed = this.boss.a.stats._speed0;
    if (!won && this.boss && !this.boss.a.removed) this.boss.a.remove();
    R.built.portcullis.set(false); ctx.cam.follow({ yaw: 0 }); R.hideCamp = false;
    if (this.cheerH) { this.cheerH.stop(2.5); this.cheerH = null; } if (this.booH) { this.booH.stop(1); this.booH = null; }
    ctx.music('rome');
    R.arenaEnded(won);
  }
  /** Normal/Hard: the party was sent back to the checkpoint — the round starts over (finished rounds stay finished). */
  restartRound() {
    if (!this.active || this.state === 'won') return; const n = this.round;
    if (this.state === 'between') return;
    for (const f of this.foes) if (!f.removed) f.remove(); this.foes.length = 0; this.ctx.hud.hideBoss(); this.tele.hide(); this.boo(0.4);
    this.R.host.say('Up, sky-man! The Ninth does not count a bout until it is finished.', 3.5);
    this.startRound(n);
  }

  // ── every step ─────────────────────────────────────────────────────────────────────────────
  update(dt) {
    const { ctx } = this;
    this.excite = Math.max(this.active ? 0.14 : 0, this.excite - dt * 0.32); this.booV = Math.max(0, this.booV - dt * 0.3);
    if (!this.active) return;
    this.tele.update(dt);
    if (this.squad) this.squad.update(dt);
    this.volT -= dt; if (this.volT <= 0) { this.volT = 0.25; if (this.cheerH) this.cheerH.setVolume(0.1 + Math.min(1.2, this.excite) * 0.55, 0.3); if (this.booH) this.booH.setVolume(0.001 + this.booV * 0.8, 0.3); }
    for (const p of ctx.party.all()) { if (p.down && !this._down.has(p)) { this._down.add(p); this.boo(0.5); } else if (!p.down && this._down.has(p)) this._down.delete(p); }
    if (this.state !== 'fight') return;
    this.idle += dt; this.giftCd -= dt;
    if (this.idle > 12) { this.idle = 0; this.boo(0.5); this.R.host.say(['The Ninth did not climb these stands to watch a man jog.', 'Fight, sky-man! They are getting restless.', 'I have seen statues with more attack in them.'][Math.floor(Math.random() * 3)], 3.2); }
    if (this.excite > 1.0 && this.giftCd <= 0) { this.giftCd = 13; this.throwGift(); }
  }
  dispose() { this.dead = true; this.active = false; if (this.cheerH) this.cheerH.stop(0.3); if (this.booH) this.booH.stop(0.3); this.foes.length = 0; this.squad = null; this.boss = null; }
}

// ─────────────────────────────────────────────────────────────────────────── round II: the wall
class Squad {
  constructor(arena) { this.arena = arena; this.m = []; this.cx = C.x; this.cz = C.z + C.r - 3; this.face = Math.PI; this.state = 'advance'; this.t = 1.6; this.open = false; this.blockT = 0; }
  add(a) {
    const sq = this, ar = this.arena, w = ar.ctx.world; this.m.push(a); a._fp = { x: 0, z: 0 };
    a.controller = { update: (x, dt) => sq.drive(x, dt), onDamaged() {} };
    const orig = a.damage.bind(a);
    a.damage = (amount, src, opts = {}) => {
      if (sq.open || a.dead) { const hit = orig(amount, src, opts); if (hit) ar.cheer(0.12); return hit; }
      let dx, dz; if (opts.dir) { dx = -opts.dir.x; dz = -opts.dir.z; } else if (src && src.pos) { dx = src.pos.x - a.pos.x; dz = src.pos.z - a.pos.z; } else return orig(amount, src, opts);
      const d = Math.hypot(dx, dz) || 1, front = (dx * Math.sin(a.yaw) + dz * Math.cos(a.yaw)) / d, heavy = (opts.knock || 0) >= 9;
      if (front > 0.25 && !heavy) {                                                       // on the shield
        if (w.time - sq.blockT > 0.12) { sq.blockT = w.time; w.audio.sfx('shield', { pos: a.pos }); w.fx.spark(a.chest, 0xffe6a0); }
        ar.hint('block', 'On the shield. From the front they stop everything. <b>Flank</b> them — or wait for the bash and punish it.');
        if (ar.easy) return orig(amount * 0.4, src, opts);
        return false;
      }
      const hit = orig(amount, src, opts); if (hit) sq.breakWall(); return hit;
    };
  }
  alive() { return this.m.filter((a) => !a.dead && !a.removed); }
  breakWall() {
    if (this.state === 'broken') return; const ar = this.arena;
    this.state = 'broken'; this.t = ar.hard ? 2.6 : 3.4; this.open = true; ar.cheer(0.55);
    for (const a of this.alive()) { a.visual.flash && a.visual.flash(0xffe080, 0.7); a.t.windup = 0; }
    const first = this.alive()[0]; if (first) first.say('The line is broken!', 2);
    ar.hint('broken', 'The wall is <b>broken</b>. They are open from every side until they re-form. Now.');
  }
  update(dt) {
    const al = this.alive(); if (!al.length) return; const ar = this.arena, w = ar.ctx.world, d = w.difficulty;
    this.t -= dt;
    let sx = 0, sz = 0; for (const a of al) { sx += a.pos.x; sz += a.pos.z; } sx /= al.length; sz /= al.length;
    const tg = ar.pickTarget({ x: sx, z: sz });
    if (this.state === 'broken') { if (this.t <= 0) { this.cx = sx; this.cz = sz; if (tg) this.face = Math.atan2(tg.pos.x - sx, tg.pos.z - sz); this.state = 'advance'; this.open = false; this.t = 1.0; al[0].say('Re-form! Shields!', 2); } return; }
    if (this.state === 'advance') {
      if (!tg) return;
      const want = Math.atan2(tg.pos.x - this.cx, tg.pos.z - this.cz), turn = (ar.easy ? 0.62 : ar.hard ? 1.15 : 0.85) * dt, dl = angDelta(this.face, want);
      this.face += clamp(dl, -turn, turn);
      const dist = Math.hypot(tg.pos.x - this.cx, tg.pos.z - this.cz);
      if (dist > 2.3 && Math.abs(dl) < 0.7) { const sp = 1.55; this.cx += Math.sin(this.face) * sp * dt; this.cz += Math.cos(this.face) * sp * dt; }
      const rc = Math.hypot(this.cx - C.x, this.cz - C.z), lim = C.r - 2.2; if (rc > lim) { this.cx = C.x + (this.cx - C.x) / rc * lim; this.cz = C.z + (this.cz - C.z) / rc * lim; }
      if (dist < 3.1 && Math.abs(dl) < 0.55 && this.t <= 0) { this.state = 'windup'; this.t = 0.8 * d.enemyWindup; for (const a of al) { a.visual.flash && a.visual.flash(0xff4020, 0.9); a.t.windup = this.t; } w.audio.sfx('shield', { pos: al[0].pos, rate: 0.7 }); }
    } else if (this.state === 'windup') { if (this.t <= 0) { this.state = 'bash'; this.t = 0.6; for (const a of al) a._bash = true; }
    } else if (this.state === 'bash') { if (this.t <= 0) { this.state = 'recover'; this.t = ar.easy ? 2.4 : ar.hard ? 1.3 : 1.8; this.open = true; for (const a of al) a.visual.flash && a.visual.flash(0xffe080, 0.5); }
    } else if (this.state === 'recover') { if (this.t <= 0) { this.state = 'advance'; this.open = false; this.t = 1.3; } }
  }
  drive(a) {
    const it = a.intent; it.mx = it.mz = 0; it.jump = it.dodge = it.melee = it.fire = false; it.aim = false; it.run = false; it.face = null;
    if (this.state === 'broken') return;                                                  // reeling
    const al = this.alive(), idx = al.indexOf(a), off = (idx - (al.length - 1) / 2) * 1.14;
    const sx = this.cx + Math.cos(this.face) * off, sz = this.cz - Math.sin(this.face) * off, dx = sx - a.pos.x, dz = sz - a.pos.z, d = Math.hypot(dx, dz);
    if (this.state === 'advance' && d > 0.22) { it.mx = dx / d; it.mz = dz / d; it.run = d > 2.2; }
    a._fp.x = a.pos.x + Math.sin(this.face) * 12; a._fp.z = a.pos.z + Math.cos(this.face) * 12; it.face = a._fp;
    if (a._bash) { a._bash = false; it.melee = true; }
  }
}

// ─────────────────────────────────────────────────────────────────────────── round III: Ferox
class Champion {
  constructor(arena, a) {
    this.arena = arena; this.a = a; this.state = 'enter'; this.t = 1.6; this.phase = 1; this.cd = { cleave: 0, throw: 3.5, charge: 4, slam: 3 }; this.tg = null; this.dir = new THREE.Vector3(0, 0, -1); this.spot = new THREE.Vector3(); this.from = new THREE.Vector3(); this.hitSet = new Set(); this.yielded = false; this.starT = 0;
    a.stats._speed0 = a.stats.speed; a._fp = { x: 0, z: 0 };
    a.onDamage = (x) => {
      arena.cheer(0.07);
      if (x.hp <= 0 && !this.yielded) { x.hp = 1; this.yielded = true; x.godMode = true; x.team = 'neutral'; this.state = 'yield'; arena.tele.hide(); x.stats.speed = x.stats._speed0; x.emote(x.visual.has('CrouchIdle') ? 'CrouchIdle' : 'sit', 1e6); arena.victory(); }
    };
  }
  onDamaged() {}
  W() { return this.arena.ctx.difficulty.enemyWindup; }
  hurt(p, dmg, knock) { const a = this.a; return p.damage(dmg, a, { knock }); }
  update(a, dt) {
    const it = a.intent, ar = this.arena, ctx = ar.ctx, w = ctx.world, T = ar.tele; it.mx = it.mz = 0; it.jump = it.dodge = it.melee = it.fire = false; it.aim = false; it.run = true; it.face = null;
    if (this.state === 'yield') return;
    this.t -= dt; for (const k in this.cd) this.cd[k] -= dt;
    // phases
    const f = a.hp / a.maxHp, ph = f < 0.34 ? 3 : f < 0.67 ? 2 : 1;
    if (ph > this.phase && this.state !== 'slamAir' && this.state !== 'charge') {
      this.phase = ph; this.state = 'roar'; this.t = 1.7; a.godMode = true; T.hide(); a.stats.speed = a.stats._speed0; a.emote('cheer', 1.7); ar.cheer(1.3); ctx.cam.shake(0.45, 0.6); w.audio.sfx('growl', { pos: a.pos, rate: 0.7 }); w.fx.ring(a.pos, { color: 0xffb454, radius: 7, life: 0.7 }); ctx.input.rumbleAll({ weak: 0.5, strong: 0.8 }, 400);
      a.say(ph === 2 ? 'Good. GOOD. Now I am awake.' : 'Thirty campaigns! I will not kneel to an EGG!', 3);
      ctx.spawn.pickup('health', { x: C.x + 3, y: 7, z: C.z - 2 }); ctx.spawn.pickup('ammo', { x: C.x - 3, y: 7, z: C.z - 1 });
      if (ph === 2) ar.hint('charge', 'New trick: when a long <b>red lane</b> appears he is about to charge down it. Step out of the lane — if he meets the wall instead of you, he is dazed.');
      else ar.hint('slam', 'New trick: a <b>red circle</b> means he is about to land on it. Leave the circle, or <b>jump</b> as he lands.');
      return;
    }
    const tg = this.tg && this.tg.alive ? this.tg : (this.tg = ar.pickTarget(a.pos));
    const face = (p) => { a._fp.x = p.x; a._fp.z = p.z; it.face = a._fp; };
    switch (this.state) {
      case 'enter': { it.mz = -0.6; it.run = false; if (this.t <= 0) this.state = 'seek'; break; }
      case 'roar': { if (this.t <= 0) { a.godMode = false; this.state = 'seek'; } break; }
      case 'seek': {
        this.tg = ar.pickTarget(a.pos); const g = this.tg; if (!g) break; face(g.pos);
        const d = a.distTo(g);
        if (this.phase >= 2 && this.cd.charge <= 0 && d > 4.2) { this.state = 'chargeWind'; this.t = this.tAll = 1.05 * this.W(); this.locked = false; a.visual.flash && a.visual.flash(0xff4020, 0.9); a.emote(a.visual.has('SwordIdle') ? 'SwordIdle' : 'aim', this.t); w.audio.sfx('growl', { pos: a.pos, rate: 1.2 }); break; }
        if (this.phase >= 3 && this.cd.slam <= 0) { this.state = 'slamWind'; this.t = 0.55 * this.W(); this.spot.copy(g.pos); const rc = Math.hypot(this.spot.x - C.x, this.spot.z - C.z), lim = C.r - 2; if (rc > lim) { this.spot.x = C.x + (this.spot.x - C.x) / rc * lim; this.spot.z = C.z + (this.spot.z - C.z) / rc * lim; } a.visual.flash && a.visual.flash(0xff4020, 0.9); a.emote(a.visual.has('CrouchIdle') ? 'CrouchIdle' : 'idle', this.t); break; }
        if (d > 7 && this.cd.throw <= 0) { this.state = 'throwWind'; this.t = 0.75 * this.W(); a.visual.flash && a.visual.flash(0xff4020, 0.9); a.emote(a.visual.has('OverhandThrow') ? 'OverhandThrow' : 'melee', this.t + 0.3); break; }
        if (d < 3.1) { if (this.cd.cleave <= 0) { this.state = 'cleaveWind'; this.t = this.tAll = 0.8 * this.W(); a.visual.flash && a.visual.flash(0xff4020, 0.9); a.emote(a.visual.has('SwordAttack') ? 'SwordAttack' : 'melee', this.t + 0.4); w.audio.sfx('rome_draw', { pos: a.pos }); } break; }
        const dx = g.pos.x - a.pos.x, dz = g.pos.z - a.pos.z; it.mx = dx / d; it.mz = dz / d; it.run = d > 6;
        break;
      }
      case 'cleaveWind': {
        if (tg && this.t > this.tAll * 0.4) face(tg.pos);
        T.showArc(a.pos.x, a.pos.z, a.yaw, 3.9);
        if (this.t <= 0) {
          T.hide(); let dodged = false; const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
          for (const p of ar.crew()) { const dx = p.pos.x - a.pos.x, dz = p.pos.z - a.pos.z, d = Math.hypot(dx, dz); if (d > 3.9 + p.radius) continue; if (d > 0.4 && (dx * fx + dz * fz) / d < 0.36) continue; if (!this.hurt(p, 22, 9) && p.invuln > 0) dodged = true; }
          w.audio.sfx('swing', { pos: a.pos, rate: 0.7 }); w.audio.sfx('sword', { pos: a.pos, volume: 0.7 }); w.fx.burst({ pos: { x: a.pos.x + fx * 2.2, y: a.pos.y + 1.2, z: a.pos.z + fz * 2.2 }, count: 16, color: 0xffe2b0, color2: 0xff7a30, speed: 5, life: 0.3, size: 0.3, drag: 2 }); ctx.cam.shake(0.18, 0.15);
          if (dodged) { ar.cheer(0.4); ar.hint('dodged', 'Clean dodge. The Ninth approves, loudly. Dodging <b>through</b> a blow always pleases them.'); }
          this.state = 'recover'; this.t = ar.hard ? 0.7 : 1.05; this.cd.cleave = 0.5;
        }
        break;
      }
      case 'throwWind': {
        if (tg) { face(tg.pos); T.showStrip(a.pos.x, a.pos.z, Math.atan2(tg.pos.x - a.pos.x, tg.pos.z - a.pos.z), a.distTo(tg), 0.7); }
        if (this.t <= 0) {
          T.hide(); this.cd.throw = ar.hard ? 3.2 : 4.6; this.state = 'recover'; this.t = 0.55;
          if (tg) { const from = new THREE.Vector3(a.pos.x + Math.sin(a.yaw) * 0.8, a.pos.y + 1.9, a.pos.z + Math.cos(a.yaw) * 0.8), dir = tg.chest.sub(from); const lead = dir.length() / 27; dir.x += tg.vel.x * lead * 0.5; dir.z += tg.vel.z * lead * 0.5; dir.normalize();
            w.spawnProjectile({ pos: from, dir, speed: 27, dmg: 15, owner: a, team: 'enemy', color: 0xffd9a0, size: 1.7, life: 1.3 }); w.audio.sfx('whoosh', { pos: a.pos, rate: 0.8 }); }
        }
        break;
      }
      case 'chargeWind': {
        if (!this.locked) { if (tg) { face(tg.pos); this.dir.set(tg.pos.x - a.pos.x, 0, tg.pos.z - a.pos.z).normalize(); } if (this.t < this.tAll * 0.42) this.locked = true; }
        else { a._fp.x = a.pos.x + this.dir.x * 10; a._fp.z = a.pos.z + this.dir.z * 10; it.face = a._fp; }
        T.showStrip(a.pos.x, a.pos.z, Math.atan2(this.dir.x, this.dir.z), 24, 2.6);
        if (Math.random() < dt * 14) w.fx.dust(a.pos, 0xd8b888, 3);
        if (this.t <= 0) { this.state = 'charge'; this.t = 1.35; this.hitSet.clear(); a.stats.speed = 13.5; a.clearEmote(); w.audio.sfx('dodge', { pos: a.pos }); }
        break;
      }
      case 'charge': {
        it.mx = this.dir.x; it.mz = this.dir.z; T.showStrip(a.pos.x, a.pos.z, Math.atan2(this.dir.x, this.dir.z), 8, 2.6);
        if (Math.random() < dt * 30) w.fx.dust(a.pos, 0xd8b888, 3);
        for (const p of ar.crew()) { if (this.hitSet.has(p)) continue; if (a.distTo(p) < 1.55 + p.radius) { this.hitSet.add(p); if (!this.hurt(p, 24, 13) && p.invuln > 0) { ar.cheer(0.4); } else ctx.cam.shake(0.3, 0.2); } }
        const rc = Math.hypot(a.pos.x - C.x, a.pos.z - C.z), out = (a.pos.x - C.x) * this.dir.x + (a.pos.z - C.z) * this.dir.z;
        if (rc > C.r - 1.55 && out > 0 && this.t < 1.2) {                                // met the wall
          a.stats.speed = a.stats._speed0; T.hide(); this.state = 'stunned'; this.t = ar.hard ? 1.9 : ar.easy ? 3.4 : 2.7; this.cd.charge = 7; a.buff.guard = 1.6; a.buff.t = this.t;
          w.fx.explosion({ x: a.pos.x + this.dir.x, y: a.pos.y + 1.2, z: a.pos.z + this.dir.z }, 0.5); w.audio.sfx('explode', { pos: a.pos, volume: 0.6, rate: 1.4 }); ctx.cam.shake(0.6, 0.45); ctx.input.rumbleAll({ weak: 0.6, strong: 0.9 }, 300);
          a.vel.x = -this.dir.x * 4; a.vel.z = -this.dir.z * 4; a.emote(a.visual.has('HitHead') ? 'HitHead' : 'hit', this.t); ar.cheer(0.9); a.say('…who moved the wall?', 2.4);
          ar.hint('stun', 'He has hit the wall. The wall is winning. He takes <b>extra</b> damage while he is seeing stars.');
        } else if (this.t <= 0) { a.stats.speed = a.stats._speed0; T.hide(); this.state = 'recover'; this.t = 0.9; this.cd.charge = ar.hard ? 5 : 7.5; }
        break;
      }
      case 'stunned': { this.starT -= dt; if (this.starT <= 0) { this.starT = 0.3; w.fx.burst({ pos: { x: a.pos.x, y: a.pos.y + a.height + 0.3, z: a.pos.z }, count: 5, color: 0xffe27a, speed: 1.4, life: 0.5, size: 0.16, radius: 0.3 }); } if (this.t <= 0) this.state = 'seek'; break; }
      case 'slamWind': {
        T.showRing(this.spot.x, this.spot.z, 4.5); face(this.spot);
        if (this.t <= 0) { this.state = 'slamAir'; this.t = 0; this.from.copy(a.pos); a.vel.y = 11; a.grounded = false; a.clearEmote(); w.audio.sfx('jump', { pos: a.pos }); w.fx.dust(a.pos, 0xd8b888, 10); }
        break;
      }
      case 'slamAir': {
        const u = Math.min(1, (this.airT = (this.airT || 0) + dt) / 0.98);                // ≈ 1 s in the air
        a.pos.x = this.from.x + (this.spot.x - this.from.x) * u; a.pos.z = this.from.z + (this.spot.z - this.from.z) * u; a.vel.x = a.vel.z = 0;
        T.showRing(this.spot.x, this.spot.z, 4.5);
        if (this.airT > 0.3 && a.grounded) {
          this.airT = 0; T.hide(); let dodged = false;
          for (const p of ar.crew()) { if (Math.hypot(p.pos.x - a.pos.x, p.pos.z - a.pos.z) > 4.5 + p.radius) continue; if (!p.grounded) { dodged = true; continue; } if (!this.hurt(p, 24, 11) && p.invuln > 0) dodged = true; }
          w.fx.ring(a.pos, { color: 0xffb454, radius: 4.6, life: 0.45 }); w.fx.dust(a.pos, 0xd8b888, 26); w.fx.burst({ pos: a.pos, count: 26, color: 0xe8c898, speed: 7, up: 3, life: 0.7, size: 0.3, gravity: 14, additive: false, alpha: 0.8 });
          w.audio.sfx('explode', { pos: a.pos, volume: 0.8 }); ctx.cam.shake(0.7, 0.5); ctx.input.rumbleAll({ weak: 0.7, strong: 1 }, 350);
          if (dodged) ar.cheer(0.5);
          this.state = 'recover'; this.t = ar.hard ? 0.9 : 1.4; this.cd.slam = ar.hard ? 6 : 8.5;
        }
        break;
      }
      case 'recover': { if (this.t <= 0) this.state = 'seek'; break; }
    }
  }
}
