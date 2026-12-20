// The party: Commander (P1), one crewmate (P2 or computer), and up to two recruited allies.
import { Actor, PlayerController, CompanionAI, formationOffset } from '../engine/actor.js';
import { ABILITIES, SKILLS } from './abilities.js';
import { CHARACTERS } from './data.js';

export class Party {
  constructor(game) { this.game = game; this.p1 = null; this.buddy = null; this.recruits = []; this.p2Human = false; this.callIndex = 0; this.hpBonus = 1; }
  all() { return [this.p1, this.buddy, ...this.recruits].filter(Boolean); }
  humans() { const h = []; if (this.p1) h.push(this.p1); if (this.buddy && this.p2Human && this.buddy.isPlayer && !this.buddy.removed) h.push(this.buddy); return h; }
  anyHurt() { return this.all().some((a) => a.hp < a.maxHp * 0.85); }
  leader() { return this.p1; }

  _stats(charId) {
    const g = this.game, def = CHARACTERS[charId], s = Object.assign({}, def.stats);
    s.maxHp = Math.round(((s.maxHp || 100) + g.save.upgrade('health') * 20) * this.hpBonus);
    return s;
  }
  async _make(world, charId, o) {
    const g = this.game, def = CHARACTERS[charId];
    const visual = await g.chars.create(charId);
    return new Actor(world, visual, Object.assign({ id: charId, charId, name: def.short || def.name, team: 'crew', stats: this._stats(charId) }, o));
  }

  /** Create every party member in `world` around a spawn point. */
  async spawn(world, sp = { x: 0, z: 0, yaw: 0 }) {
    const g = this.game, save = g.save.data; this.world = world;
    world.playerDamageMul = 1 + g.save.upgrade('damage') * 0.15; world.abilityCdMul = 1 - g.save.upgrade('cooldown') * 0.12;
    const yaw = sp.yaw || 0, rx = Math.cos(yaw), rz = -Math.sin(yaw), bx = -Math.sin(yaw), bz = -Math.cos(yaw);
    this.p1 = await this._make(world, 'vonderau', { pos: { x: sp.x, z: sp.z }, yaw, isPlayer: true, playerIndex: 0, ability: ABILITIES.rally });
    this.p1.controller = new PlayerController(g, 0);
    this.recruits = [];
    const at = (slot) => { const f = formationOffset(slot); return { x: sp.x + rx * f.side + bx * f.back, z: sp.z + rz * f.side + bz * f.back }; };
    await this._spawnBuddy(save.buddy, at(0), yaw);
    let slot = 1;
    for (const id of save.away.slice(0, 2)) {
      if (!CHARACTERS[id] || !save.recruits.includes(id)) continue;
      const def = CHARACTERS[id];
      const a = await this._make(world, id, { pos: at(slot), yaw });
      a.recruit = true; a.skill = SKILLS[def.skill] || null; a.ability = a.skill;
      a.controller = new CompanionAI({ leader: () => this.p1, slot, style: def.style || 'ranged', abilityWhen: a.skill ? a.skill.when : null });
      this.recruits.push(a); slot++;
    }
    return this;
  }
  async _spawnBuddy(charId, pos, yaw) {
    const g = this.game, def = CHARACTERS[charId] || CHARACTERS.slim;
    const a = await this._make(this.world, def.id, { pos, yaw, isPlayer: this.p2Human, playerIndex: this.p2Human ? 1 : -1, ability: ABILITIES[def.ability] });
    a.controller = this.p2Human ? new PlayerController(g, 1) : new CompanionAI({ leader: () => this.p1, slot: 0, style: 'ranged', abilityWhen: ABILITIES[def.ability].when });
    if (!this.p2Human) a.stats.usesAmmo = false;        // the computer crewmate does not drain the shared ammo
    this.buddy = a; return a;
  }
  /** Swap the crewmate (P2 picked a character, or dropped out). Keeps position. */
  async setBuddy(charId, human) {
    const old = this.buddy; const pos = old ? { x: old.pos.x, z: old.pos.z } : { x: this.p1.pos.x + 1.5, z: this.p1.pos.z }; const yaw = old ? old.yaw : this.p1.yaw; const frac = old ? old.hp / old.maxHp : 1;
    if (old) old.remove();
    this.p2Human = !!human; this.game.save.data.buddy = charId;
    const a = await this._spawnBuddy(charId, pos, yaw); a.hp = Math.max(1, Math.round(a.maxHp * frac));
    this.world.fx.glow(a.chest, 0x8ff0e0, 20);
    await this.game.hud.rebuildPlayers();
    return a;
  }
  /** LB: trigger the next ready recruit skill. */
  callRecruit() {
    const list = this.recruits.filter((r) => r.alive && r.skill);
    if (!list.length) return false;
    for (let i = 0; i < list.length; i++) {
      const r = list[(this.callIndex + i) % list.length];
      if (r.t.ability <= 0) { if (r.skill.use(r, this.world) !== false) { r.t.ability = r.skill.cd; this.callIndex++; return r; } }
    }
    return null;
  }
  /** Freeze/unfreeze every party member (dialogue, cutscenes, panels). */
  lock(on) { for (const a of this.all()) { a.controlLocked = on; if (on) { a.intent.mx = a.intent.mz = 0; } } }
  /** Move the whole party to a point (checkpoints, cutscene blocking). */
  place(x, z, yaw = 0) { const rx = Math.cos(yaw), rz = -Math.sin(yaw), bx = -Math.sin(yaw), bz = -Math.cos(yaw); let i = 0; for (const a of this.all()) { if (a === this.p1) a.setPos(x, z, yaw); else { const side = i % 2 ? -1 : 1, row = 1 + Math.floor(i / 2); a.setPos(x + rx * side * 1.5 + bx * row * 1.5, z + rz * side * 1.5 + bz * row * 1.5, yaw); i++; } } }
  healAll() { for (const a of this.all()) { a.down = false; a.hp = a.maxHp; } }
}
