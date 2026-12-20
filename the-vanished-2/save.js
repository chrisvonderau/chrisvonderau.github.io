// Save/load (localStorage) + inventory. Storage failures (private mode) are swallowed: the game keeps running in memory.
import { NEW_SAVE, UPGRADES } from '../the-vanished/src/game/data.js';
const SAVE_KEY='vanished-beyond-2', SETTINGS_KEY='vanished-beyond-options-2';
import { clamp } from '../the-vanished/src/engine/util.js';

function read(key) { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : null; } catch (_) { return null; } }
function write(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (_) { return false; } }

export class Save {
  constructor() {
    this.settings = Object.assign({ quality: 'auto', difficulty: 'easy', music: 0.6, sfx: 0.9, rumble: true, invertY: false, sensitivity: 1, autoFollow: true, voices: false }, read(SETTINGS_KEY) || {});
    this.data = NEW_SAVE(); this.exists = false;
    const d = read(SAVE_KEY);
    if (d && d.v === 1) { this.data = this._merge(NEW_SAVE(), d); this.exists = true; }
  }
  _merge(base, d) { for (const k in d) { if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && base[k] && typeof base[k] === 'object') base[k] = Object.assign(base[k], d[k]); else base[k] = d[k]; } return base; }
  newGame(difficulty) { this.data = NEW_SAVE(); this.data.difficulty = difficulty; this.exists = true; this.commit(); }
  commit() { this.data.updated = Date.now(); this.exists = true; return write(SAVE_KEY, this.data); }
  saveSettings() { write(SETTINGS_KEY, this.settings); }
  erase() { try { localStorage.removeItem(SAVE_KEY); } catch (_) { /* ignore */ } this.exists = false; this.data = NEW_SAVE(); }

  // convenience
  flag(name, v) { if (v !== undefined) { this.data.flags[name] = v; } return this.data.flags[name]; }
  hasPart(id) { return this.data.parts.includes(id); }
  addPart(id) { if (id && !this.hasPart(id)) this.data.parts.push(id); }
  hasRecruit(id) { return this.data.recruits.includes(id); }
  addRecruit(id) { if (id && !this.hasRecruit(id)) { this.data.recruits.push(id); if (this.data.away.length < 2) this.data.away.push(id); } }
  upgrade(id) { return this.data.upgrades[id] || 0; }
  get powerMax() { return 100 + this.upgrade('power') * 25; }
  summary() { const d = this.data; return `${d.parts.length}/4 parts · ${d.recruits.length} recruited · ${d.difficulty}`; }
}

export class Inventory {
  constructor(save) { this.save = save; }
  get d() { return this.save.data.inv; }
  get ammo() { return this.d.ammo; } get scrap() { return this.d.scrap; } get cell() { return this.d.cell; } get ration() { return this.d.ration; }
  get ammoMax() { return 40 + this.save.upgrade('ammo') * 15; }
  /** Add items; returns the amount actually added (ammo is capped). */
  add(kind, n = 1) { if (!(kind in this.d)) this.d[kind] = 0; const before = this.d[kind]; this.d[kind] = kind === 'ammo' ? clamp(before + n, 0, this.ammoMax) : Math.max(0, before + n); return this.d[kind] - before; }
  spend(kind, n = 1) { if ((this.d[kind] || 0) < n) return false; this.d[kind] -= n; return true; }
  has(kind, n = 1) { return (this.d[kind] || 0) >= n; }
  canAfford(upId) { const u = UPGRADES[upId], lvl = this.save.upgrade(upId); return lvl < u.max && this.scrap >= u.cost[lvl]; }
}
