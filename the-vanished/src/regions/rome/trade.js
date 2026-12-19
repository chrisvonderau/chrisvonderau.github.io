// The Ninth Legion — TRADE. The legion's real eagle fell into a ravine when they came through the mist.
// Wolves den there, and no Roman will raise iron against a wolf. The crew are not Roman.
// Wolves are driven off, never killed: at low health they yelp, turn and run.
import { RAVINE, GATES } from './layout.js';
import { makeEagleStaff } from './looks.js';

const CASSIUS = 'rome_aquilifer';

export class Trade {
  constructor(R, ctx) { this.R = R; this.ctx = ctx; this.state = ctx.flag('eagle') ? 'done' : 'idle'; this.wolves = []; this.fleeing = []; this.driven = 0; this.total = 0; this.alpha = null; this.dead = false; this.sparkT = 0; this.carry = null; }

  async talk(npc) {
    const { ctx, R } = this;
    if (this.state === 'done') { await ctx.dialogue.say([{ who: CASSIUS, text: 'She is home. I polish her twice a day. Three times, if nobody is looking.' }]); return; }
    if (this.state === 'carry') { ctx.dialogue.bark(npc, 'You have her?! To the standard — go, go!', 3); return; }
    if (this.state === 'hunt') { ctx.dialogue.bark(npc, 'The Gullet lies out this gate, toward the sunset. Drive them off — do not kill them.', 4); return; }
    if (R.stage !== 'choose') { ctx.dialogue.bark(npc, R.stage === 'won' ? 'Go to the standard. The Centurion waits.' : 'Speak to the Centurion first, stranger. I am only the man who lost the eagle.', 3.5); return; }
    const go = await ctx.dialogue.say([
      { who: CASSIUS, text: 'Aquilifer Cassius. Eagle-bearer of the Ninth. You will notice I am not bearing an eagle.' },
      { who: CASSIUS, text: 'When the mist took us I was carrying her. The ground went out from under the whole legion, and when it came back she was gone — down the *Wolves\u2019 Gullet*, out this gate, toward the sunset.' },
      { who: 'vonderau', text: 'You know where it is. Why is it still there?' },
      { who: CASSIUS, text: 'A she-wolf suckled Romulus. No man of the Ninth will raise iron against a wolf — and a whole pack came through the mist with us, and dens on top of her. So I look at that ravine every evening, and the ravine looks back.' },
      { who: 'doc', text: 'He said wolves. Plural. I would like everyone to have heard the plural.' },
      { who: CASSIUS, text: 'You are not Roman. *Drive them off* — a wolf that is hurt will run — and bring her home. Marcus would trade that shining thing for her in a heartbeat. So would I, and I only just met you.',
        choices: [{ text: 'We will bring your eagle home.', value: true, sub: 'Trade: the ravine beyond this gate' }, { text: 'Not yet.', value: false }] },
    ]);
    if (go) this.begin();
  }

  async begin() {
    const { ctx, R } = this; if (this.state !== 'idle') return; this.state = 'hunt'; R.setPath('trade');
    ctx.objectives.set('Bring home the eagle of the Ninth', ['Follow the ravine toward the sunset', 'Drive the wolves from their den', 'Take the eagle', 'Carry it back to the camp'], 'Trade');
    ctx.tally.hint('Wolves are quick and they flank. A wolf that is badly hurt will <b>run</b> — that counts. Keep your back to a rock and save your ammunition for the big one.');
    R.setBeacon(RAVINE.den.x, RAVINE.den.z, 0xffd27a);
    await this.pack({ x: 63, z: 6 }, ctx.difficulty.id === 'easy' ? 2 : 3, 'pack1');
    await this.pack({ x: 82, z: 11 }, ctx.difficulty.id === 'hard' ? 4 : 3, 'pack2');
    this.denTrigger = ctx.world.addTrigger({ pos: { x: RAVINE.den.x - 5, z: RAVINE.den.z - 3 }, radius: 15, onEnter: () => this.denReveal() });
    this.mouth = ctx.world.addTrigger({ pos: { x: 52, z: 3 }, radius: 8, onEnter: () => { ctx.objectives.done(0); ctx.setCheckpoint(48, 2, -Math.PI / 2); this.buddyLine(['Commander, I am counting eyes in those rocks. I am up to "plenty".', 'Those are dens. Somebody has been living down here a long while.', 'I have had my shots. I have not had THOSE shots.']); } });
  }
  buddyLine(lines) { const b = this.ctx.party.buddy; if (!b || !b.alive) return; const i = ['slim', 'dottie', 'doc'].indexOf(b.charId); b.say(lines[Math.max(0, i)], 3.6); }

  async pack(c, n, group) {
    const { ctx } = this;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283, x = c.x + Math.cos(a) * 3.2, z = c.z + Math.sin(a) * 3.2;
      const w = await ctx.spawn.enemy('rome_wolf', { pos: { x, z }, yaw: a, name: 'Wolf', hp: 44, stats: { speed: 6.0, meleeDmg: 9, meleeRange: 1.9, radius: 0.5, meleeKnock: 3 },
        ai: { attack: 'melee', aggro: 14, leash: 46, wander: 4, group, windup: 0.45, attackCd: 1.6 }, loot: false });
      if (this.dead) return; this.adopt(w, 0.36);
    }
  }
  adopt(w, fleeAt) {
    this.wolves.push(w); this.total++;
    w.onDamage = (a, amt, src) => {
      if (a._fled || a.hp > a.maxHp * fleeAt) return;
      a.hp = Math.max(1, a.hp); a._fled = true; this.flee(a, src);
    };
  }
  flee(a, src) {
    const { ctx } = this, w = ctx.world; a.team = 'neutral'; a.godMode = true; if (a.bar) a.bar.g.visible = false; a.hidePlate = true;
    const from = src && src.pos ? src.pos : ctx.p1.pos; let dx = a.pos.x - from.x, dz = a.pos.z - from.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    a.controller = { update(x) { const it = x.intent; it.mx = dx; it.mz = dz; it.run = true; it.melee = it.fire = it.jump = it.dodge = false; it.face = null; } };
    a.stats.speed = 8.5; this.fleeing.push({ a, t: 3.2 }); this.driven++;
    w.audio.sfx('growl', { pos: a.pos, rate: 1.9, volume: 0.7 }); w.fx.dust(a.pos, 0xc9a274, 6);
    if (Math.random() < 0.45 * ctx.difficulty.loot) ctx.spawn.pickup(Math.random() < 0.5 ? 'ammo' : 'scrap', a.pos);
    if (a === this.alpha) this.alphaGone();
  }

  async denReveal() {
    const { ctx } = this; if (this.state !== 'hunt' || this.alpha) return;
    ctx.setCheckpoint(RAVINE.den.x - 14, RAVINE.den.z - 9, -1);
    const D = RAVINE.den;
    const alpha = await ctx.spawn.enemy('rome_alpha', { pos: { x: D.x + 1, z: D.z + 1.5 }, yaw: -2.3, name: 'The Old Grey', hp: 230, boss: true, stats: { speed: 6.5, meleeDmg: 17, meleeRange: 2.6, radius: 0.8, meleeKnock: 8 },
      ai: { attack: 'melee', aggro: 20, leash: 44, wander: 2, group: 'den', windup: 0.55, attackCd: 1.5 }, loot: false });
    if (this.dead) return; this.alpha = alpha; this.adopt(alpha, 0.2);
    await this.pack({ x: D.x - 2, z: D.z + 5 }, 2, 'den');
    ctx.audio.sfx('growl', { pos: alpha.pos, rate: 0.6 }); ctx.cam.shake(0.3, 0.5); ctx.music('battle'); ctx.objectives.done(0);
    ctx.tally.hint('That one is the size of a pony and it is <b>guarding</b> something. It flashes red before it lunges. Roll <b>through</b> the lunge, then answer.');
    ctx.tally.nearMiss('doc', 'The Doc has attempted to back away from a wolf, into a second wolf. That is {n}.');
  }
  alphaGone() {
    const { ctx, R } = this; ctx.hud.hideBoss(); ctx.music('explore'); ctx.cam.shake(0.25, 0.4);
    for (const w of this.wolves) if (!w._fled && !w.dead && !w.removed) { w._fled = true; this.flee(w, ctx.p1); }
    ctx.objectives.done(1); ctx.tally.hint('The Old Grey has given ground and taken the pack with it. Nobody was eaten. I am marking this down as a success.');
    const B = R.built;
    this.take = ctx.world.addInteractable({ pos: B.eaglePos, radius: 3, label: 'Take the eagle of the Ninth', marker: true, once: true, onUse: () => this.takeEagle() });
  }
  async takeEagle() {
    const { ctx, R } = this, B = R.built, p1 = ctx.p1; this.state = 'carry';
    await ctx.cutscene(async () => {
      ctx.cam.cut({ x: B.eaglePos.x - 4.5, y: B.eaglePos.y + 1.6, z: B.eaglePos.z - 4 }, { x: B.eaglePos.x, y: B.eaglePos.y + 1.9, z: B.eaglePos.z }, 46);
      ctx.cam.moveTo({ x: B.eaglePos.x - 3.4, y: B.eaglePos.y + 2.4, z: B.eaglePos.z - 3 }, { x: B.eaglePos.x, y: B.eaglePos.y + 2.2, z: B.eaglePos.z }, 5);
      await ctx.wait(0.8); ctx.audio.sfx('part'); ctx.fx.glow({ x: B.eaglePos.x, y: B.eaglePos.y + 2.4, z: B.eaglePos.z }, 0xffd27a, 30); ctx.input.rumbleAll({ weak: 0.4, strong: 0.3 }, 400);
      await ctx.dialogue.say([
        { who: 'vonderau', text: 'Got her. She is heavier than she looks.' },
        { who: 'dottie', text: 'Solid gold on an ash pole, wedged in a rock for who knows how long, and not a scratch. I am calling her *Aquilina*. Nobody tell the Romans.' },
        { who: 'tally', text: 'One eagle, legionary, lost. Recovered. Updating the count of things the crew has found on purpose: one.' },
      ], { lock: false });
    });
    B.lostEagle.visible = false;
    const staff = makeEagleStaff();
    if (p1.visual.attachToBone) this.carry = p1.visual.attachToBone('Chest', staff, { pos: [-0.12, -0.42, -0.2], rot: [0.12, 0, 0.1] });
    if (!this.carry) { staff.position.set(-0.15, 0.7, -0.22); p1.visual.root.add(staff); this.carry = staff; }
    ctx.objectives.done(2); ctx.flag('eagle', true); R.setBeacon(GATES.E.x + 4, GATES.E.z, 0xffd27a);
    this.back = ctx.world.addTrigger({ pos: { x: GATES.E.x + 5, z: GATES.E.z }, radius: 6, onEnter: () => this.homecoming() });
    ctx.tally.hint('Carry it back through the sunset gate. Walk like you meant to find it.');
  }
  async homecoming() {
    const { ctx, R } = this; if (this.state !== 'carry') return; this.state = 'done';
    const c = R.cassius;
    await ctx.cutscene(async () => {
      ctx.party.place(GATES.E.x + 4.5, GATES.E.z, -Math.PI / 2);
      if (c) { c.setPos(GATES.E.x - 1.5, GATES.E.z + 0.6, Math.PI / 2); c.root.visible = true; }
      ctx.cam.cut({ x: GATES.E.x + 1, y: 1.8, z: GATES.E.z - 4.5 }, { x: GATES.E.x + 2, y: 1.7, z: GATES.E.z }, 50); ctx.cam.moveTo({ x: GATES.E.x + 2.5, y: 2.2, z: GATES.E.z - 5 }, { x: GATES.E.x + 1.5, y: 1.8, z: GATES.E.z }, 8);
      ctx.audio.sfx('rome_fanfare');
      await ctx.dialogue.say([
        { who: CASSIUS, text: '…That is her. That is her wing, the left one, I dented it at Eboracum. I *know* that dent.' },
        { who: CASSIUS, text: 'I have stood at this gate every evening since the mist. I had my speech ready. I find I have forgotten all of it.' },
        { who: 'slim', text: 'Take your time, partner. I do the same thing at weddings.' },
        { who: CASSIUS, text: 'Bring her to the standard. Let the whole Ninth see who carries her in. It should be you.' },
      ], { lock: false });
    });
    ctx.objectives.done(3);
    R.pathDone('trade');
  }
  /** Take the eagle off the Commander's back (ceremony). */
  dropCarry() { if (this.carry) { this.carry.removeFromParent(); this.carry = null; } }

  update(dt) {
    for (let i = this.fleeing.length - 1; i >= 0; i--) { const f = this.fleeing[i]; f.t -= dt; if (f.t <= 0) { if (!f.a.removed) { this.ctx.fx.dust(f.a.pos, 0xc9a274, 5); f.a.remove(); } this.fleeing.splice(i, 1); } }
    if (this.state === 'hunt' || this.state === 'idle') { this.sparkT -= dt; if (this.sparkT <= 0) { this.sparkT = 0.5; const B = this.R.built; if (B && B.lostEagle.visible && Math.hypot(this.ctx.world.focus.x - B.eaglePos.x, this.ctx.world.focus.z - B.eaglePos.z) < 50) this.ctx.fx.burst({ pos: { x: B.eaglePos.x, y: B.eaglePos.y + 2.5, z: B.eaglePos.z }, count: 2, color: 0xffe9a0, speed: 0.5, life: 0.9, size: 0.14, radius: 0.5 }); } }
  }
  onRespawn() { if (this.state === 'hunt') this.ctx.tally.hint('The wolves have let you go. They are still down there. So is the eagle.'); }
  dispose() { this.dead = true; this.wolves.length = 0; this.fleeing.length = 0; this.alpha = null; this.carry = null; }
}
