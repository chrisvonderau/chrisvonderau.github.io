// In-game HUD (DOM overlay): player cards, objective tracker, inventory, prompts, TALLY hints,
// toasts, boss bar, title cards, crosshair, speech-bubble barks.
import * as THREE from 'three';
import { el, esc, clamp } from './util.js';

const _v = new THREE.Vector3();

export class HUD {
  constructor(game, root) {
    this.game = game; this.root = root;
    root.innerHTML = '';
    this.vignette = el('div', 'vignette'); this.players = el('div', 'hud-players'); this.obj = el('div', 'hud-obj hidden');
    this.inv = el('div', 'hud-inv'); this.promptEl = el('div', 'hud-prompt'); this.tallyEl = el('div', 'hud-tally');
    this.toasts = el('div', 'hud-toasts'); this.boss = el('div', 'hud-boss hidden'); this.card = el('div', 'hud-card');
    this.cross = el('div', 'hud-cross'); this.join = el('div', 'hud-join hidden'); this.barks = el('div', 'layer'); this.lb = el('div', 'layer letterbox');
    root.append(this.vignette, this.lb, this.barks, this.players, this.obj, this.inv, this.promptEl, this.tallyEl, this.toasts, this.boss, this.card, this.cross, this.join);
    this.tallyEl.innerHTML = '<div class="bot"></div><div><b class="lbl">TALLY</b><span></span><div class="count"></div></div>';
    this.inv.innerHTML = '<div class="ammo"><small>AMMO</small><span>0</span></div><div class="res"><span><i class="ico scrap"></i><b class="n-scrap">0</b></span><span><i class="ico cell"></i><b class="n-cell">0</b></span><span><i class="ico ration"></i><b class="n-ration">0</b></span></div>';
    this._cards = []; this._barks = []; this._tallyT = 0; this._tallyQueue = []; this._boss = null; this._prompt = ''; this._last = {};
    this.objective = { title: '', steps: [] };
  }
  show(on) { this.root.classList.toggle('hidden', !on); }
  /** Hide everything but dialogue-friendly bits (cutscenes). */
  minimal(on) { for (const e of [this.players, this.inv, this.obj, this.toasts, this.join]) e.style.visibility = on ? 'hidden' : ''; this._minimal = on; }
  letterbox(on) { this.lb.classList.toggle('on', !!on); }

  // ---- players
  async rebuildPlayers() {
    const g = this.game, party = g.party; this.players.innerHTML = ''; this._cards = [];
    if (!party) return;
    const list = party.all();
    for (const a of list) {
      const small = !a.isPlayer; const c = el('div', 'pc' + (small ? ' small' : ''));
      const def = g.chars.get(a.charId) || {};
      c.innerHTML = `<div class="face">${a.isPlayer ? `<i>P${a.playerIndex + 1}</i>` : ''}</div><div class="meta"><div class="nm"><b>${esc(def.short || a.name)}</b><span>${esc(a.isPlayer ? (def.role || '') : (a.recruit ? 'ALLY' : 'CPU'))}</span></div><div class="hp"><i class="lag"></i><i></i></div>${a.ability ? '<div class="ab"><i></i></div>' : ''}</div>`;
      this.players.appendChild(c);
      const card = { a, c, hp: c.querySelectorAll('.hp i')[1], lag: c.querySelector('.hp i.lag'), hpWrap: c.querySelector('.hp'), ab: c.querySelector('.ab i'), abWrap: c.querySelector('.ab'), face: c.querySelector('.face') };
      this._cards.push(card);
      g.chars.portrait(a.charId, g.renderer).then((url) => { if (url) card.face.style.backgroundImage = `url(${url})`; });
    }
    this.players.appendChild(this.join);
  }

  // ---- objective
  setObjective(o) { this.objective = o; this._renderObjective(); }
  _renderObjective() {
    const o = this.objective, g = this.game;
    if (!o || !o.title) { this.obj.classList.add('hidden'); return; }
    this.obj.classList.remove('hidden');
    const parts = g.save ? g.save.data.parts.length : 0;
    this.obj.innerHTML = `<div class="h"><span>${esc(o.kicker || 'Objective')}</span><span class="parts" title="Ship parts">${[0, 1, 2, 3].map((i) => `<i class="${i < parts ? 'on' : ''}"></i>`).join('')}</span></div><div class="t">${esc(o.title)}</div>${o.steps && o.steps.length ? `<ul>${o.steps.map((s) => `<li class="${s.done ? 'done' : ''}">${esc(s.text)}</li>`).join('')}</ul>` : ''}`;
  }

  // ---- prompts / toasts / cards
  prompt(html) { if (html === this._prompt) return; this._prompt = html; if (html) { this.promptEl.innerHTML = html; this.promptEl.classList.add('on'); } else this.promptEl.classList.remove('on'); }
  toast(html) { const t = el('div', 'toast', html); this.toasts.appendChild(t); while (this.toasts.children.length > 5) this.toasts.firstChild.remove(); setTimeout(() => t.remove(), 2700); }
  /** Big centred title card: titleCard('Region one', 'The Ninth Legion', 'Dust and torchlight') */
  titleCard(kicker, title, sub = '') { this.card.innerHTML = `<small>${esc(kicker)}</small><b>${esc(title)}</b>${sub ? `<i>${esc(sub)}</i>` : ''}`; this.card.classList.remove('on'); void this.card.offsetWidth; this.card.classList.add('on'); }
  /** TALLY speaks (bottom-left). counts: optional {name: n} shown as the running tally. */
  tally(text, { secs = 6, counts = null, sound = true } = {}) {
    this._tallyQueue.push({ text, secs, counts, sound });
  }
  _showTally(t) {
    this.tallyEl.querySelector('span').innerHTML = t.text;
    this.tallyEl.querySelector('.count').innerHTML = t.counts ? Object.entries(t.counts).map(([k, v]) => `${esc(k)} <em>${v}</em>`).join(' · ') : '';
    this.tallyEl.classList.add('on'); this._tallyT = t.secs; if (t.sound) this.game.audio.sfx('tally');
  }
  bossBar(name, actor) { this._boss = { name, actor }; this.boss.classList.remove('hidden'); this.boss.innerHTML = `<b>${esc(name)}</b><div class="hp"><i class="lag"></i><i></i></div>`; }
  hideBoss() { this._boss = null; this.boss.classList.add('hidden'); }

  // ---- barks (speech bubbles over heads)
  bark(actor, text, secs = 3.2, name = '') {
    this._barks = this._barks.filter((b) => { if (b.actor === actor) { b.e.remove(); return false; } return true; });
    const e = el('div', 'bark', (name ? `<b>${esc(name)}</b>` : '') + esc(text)); this.barks.appendChild(e);
    this._barks.push({ actor, e, t: secs });
  }
  clearBarks() { for (const b of this._barks) b.e.remove(); this._barks.length = 0; }

  update(dt) {
    const g = this.game, inv = g.inventory, L = this._last;
    for (const c of this._cards) {
      const a = c.a, f = clamp(a.hp / a.maxHp, 0, 1) * 100;
      if (c._f !== f) { c._f = f; c.hp.style.width = c.lag.style.width = f + '%'; c.hpWrap.classList.toggle('low', f < 30); }
      const down = a.down; if (c._d !== down) { c._d = down; c.c.classList.toggle('down', down); }
      if (c.ab) { const cd = a.ability ? (a.ability.cd ?? a.stats.abilityCd) * (g.world ? g.world.abilityCdMul : 1) : 1; const k = clamp(1 - a.t.ability / cd, 0, 1); c.ab.style.width = k * 100 + '%'; const r = k >= 1; if (c._r !== r) { c._r = r; c.abWrap.classList.toggle('ready', r); } }
    }
    if (L.ammo !== inv.ammo) { L.ammo = inv.ammo; const e = this.inv.querySelector('.ammo'); e.querySelector('span').textContent = inv.ammo; e.classList.toggle('empty', inv.ammo <= 0); }
    for (const k of ['scrap', 'cell', 'ration']) if (L[k] !== inv[k]) { L[k] = inv[k]; this.inv.querySelector('.n-' + k).textContent = inv[k]; }
    // TALLY queue
    if (this._tallyT > 0) { this._tallyT -= dt; if (this._tallyT <= 0) this.tallyEl.classList.remove('on'); }
    else if (this._tallyQueue.length && g.state === 'play') { this._gap = (this._gap || 0) - dt; if (this._gap <= 0) { this._showTally(this._tallyQueue.shift()); this._gap = 0.5; } }
    // boss
    if (this._boss) { const a = this._boss.actor; const f = clamp(a.hp / a.maxHp, 0, 1) * 100; const bars = this.boss.querySelectorAll('.hp i'); bars[0].style.width = bars[1].style.width = f + '%'; if (a.dead) this.hideBoss(); }
    // hurt vignette
    const p1 = g.party && g.party.p1; if (p1) { const v = p1.down ? 1 : clamp(1 - p1.hp / p1.maxHp - 0.55, 0, 0.45) * 2; if (this._vg !== v) { this._vg = v; this.vignette.style.opacity = v; } }
    // crosshair
    const aim = g.state === 'play' && p1 && p1.intent.aim && g.camera.mode === 'follow'; if (this._aim !== aim) { this._aim = aim; this.cross.classList.toggle('on', !!aim); }
    // barks follow their speakers
    const cam = g.camera && g.camera.cam;
    for (let i = this._barks.length - 1; i >= 0; i--) {
      const b = this._barks[i]; b.t -= dt;
      if (b.t <= 0 || b.actor.removed) { b.e.remove(); this._barks.splice(i, 1); continue; }
      if (!cam) continue;
      _v.set(b.actor.pos.x, b.actor.pos.y + b.actor.height + 0.5, b.actor.pos.z).project(cam);
      const vis = _v.z < 1 && Math.abs(_v.x) < 1.1 && Math.abs(_v.y) < 1.1;
      b.e.style.display = vis ? '' : 'none';
      if (vis) b.e.style.transform = `translate(${((_v.x * 0.5 + 0.5) * window.innerWidth).toFixed(1)}px,${((-_v.y * 0.5 + 0.5) * window.innerHeight).toFixed(1)}px) translate(-50%,-100%)`;
      b.e.style.opacity = b.t < 0.3 ? b.t / 0.3 : 1;
    }
  }
}
