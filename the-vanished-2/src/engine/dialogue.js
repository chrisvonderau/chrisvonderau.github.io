// Dialogue: captions with portrait + name plate, typewriter text, choices. Never any speech audio.
import { el, esc } from './util.js';
import { button } from './nav.js';

const fmt = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');

export class Dialogue {
  constructor(game, root) { this.game = game; this.root = root; this.active = false; this._line = null; this._queue = Promise.resolve(); }

  /**
   * Play a conversation. Each line: {who, text, choices?, side?, emote?, onShow?}
   *   who     — character id from CHARACTERS ('vonderau','slim','dottie','doc','tally','earhart',…) or {name, title, portrait, id}
   *   text    — caption; *asterisks* highlight a phrase
   *   choices — [{text, value, sub}] ends the line with a choice; say() resolves to the chosen value
   *   emote   — animation state to play on the speaking actor if it is in the scene ('talk' by default)
   * Options: {lock=true (freeze players + letterbox), keepOpen=false}
   * Returns Promise<value of the last choice made | undefined>.
   */
  say(lines, opts = {}) {
    if (!Array.isArray(lines)) lines = [lines];
    const run = async () => {
      const g = this.game; let result;
      const lock = opts.lock !== false;
      if (lock) g.pushLock('dialogue');
      this.active = true; this.root.classList.remove('hidden'); this._skip = false; this._hold = 0;
      try { for (const line of lines) { const r = await this._show(line); if (r !== undefined) result = r; } }
      finally { this._close(); this.active = false; this._skip = false; this._hold = 0; if (lock) g.popLock('dialogue'); }
      return result;
    };
    this._queue = this._queue.then(run, run);
    return this._queue;
  }
  /** One question with choices. Resolves to the chosen value. */
  choice(who, text, choices) { return this.say([{ who, text, choices }]); }
  /** Speech bubble over an actor's head; does not pause the game. */
  bark(actor, text, secs) { const def = this.game.chars.get(actor.charId); this.game.hud.bark(actor, text, secs, actor.name || (def && def.name) || ''); }

  _close() { if (this.game.voices) this.game.voices.stop(); this.root.classList.add('hidden'); this.root.innerHTML = ''; if (this._nav) { this.game.nav.pop(this.root); this._nav = false; } this._line = null; }

  async _show(line) {
    const g = this.game; const def = typeof line.who === 'string' ? (g.chars.get(line.who) || { name: line.who }) : (line.who || { name: '' });
    const id = typeof line.who === 'string' ? line.who : def.id;
    if (this._nav) { g.nav.pop(this.root); this._nav = false; }
    // Hold B (Esc / a long press) skips the rest of a conversation up to its next choice. Skipped lines still run their
    // onShow hooks, because scenes hang actions on them.
    if (this._skip && !line.choices) { if (line.onShow) { try { line.onShow(id && g.world ? g.world.actors.find((a) => a.charId === id && !a.dead) || null : null); } catch (e) { console.error(e); } } return undefined; }
    this._skip = false; this._hold = 0;
    this.root.innerHTML = '';
    const tap = el('div', 'dlg-tap'); const box = el('div', 'dlg' + (line.side === 'right' ? ' side-r' : ''));
    const isTally = id === 'tally';
    box.innerHTML = `<div class="port${isTally ? ' tally' : ''}">${isTally ? '<div class="bot"></div>' : ''}</div><div class="body"><div class="who"><b>${esc(def.name || '')}</b><i>${esc(def.title || '')}</i></div><div class="text"></div><div class="choices"></div><div class="next">${g.input.lastDevice === 'touch' ? 'Tap' : `<span class="kbd a">${g.input.lastDevice === 'kb' ? '⏎' : 'A'}</span>`} continue<span class="skiphint"> · hold ${g.input.lastDevice === 'touch' ? '' : `<span class="kbd b">${g.input.lastDevice === 'kb' ? 'Esc' : 'B'}</span> `}to skip</span></div><i class="skipbar"></i></div>`;
    this.root.append(tap, box);
    const port = box.querySelector('.port'), textEl = box.querySelector('.text'), nextEl = box.querySelector('.next'), chEl = box.querySelector('.choices');
    if (!isTally) { if (def.portrait) port.style.backgroundImage = `url(${def.portrait})`; if (id) g.chars.portrait(id, g.renderer).then((u) => { if (u && port.isConnected) port.style.backgroundImage = `url(${u})`; }); }
    // animate the speaker if present
    const speaker = id && g.world ? g.world.actors.find((a) => a.charId === id && !a.dead) : null;
    if (speaker && !speaker.isPlayer && speaker.speedNow < 0.3) speaker.emote(line.emote || 'talk', 60);
    if (line.onShow) { try { line.onShow(speaker); } catch (e) { console.error(e); } }
    const full = line.text || ''; const html = fmt(full);
    // "Voices (experimental)": the one recorded sample line per character, only when the setting is on. The caption is typed out regardless.
    const voiced = g.voices ? g.voices.line(id, full) : false;
    let shown = 0, done = false, acc = 0, blip = 0;
    const finish = () => { done = true; textEl.innerHTML = html; if (!line.choices) nextEl.classList.add('on'); };
    const state = this._line = { advance: null };
    const result = await new Promise((resolve) => {
      const showChoices = () => {
        chEl.innerHTML = '';
        line.choices.forEach((c, i) => chEl.appendChild(button({ label: fmt(c.text), sub: c.sub, onClick: () => resolve(c.value !== undefined ? c.value : i) })));
        g.nav.push(this.root, {}); this._nav = true;
      };
      state.tick = (dt) => {
        if (done) return;
        acc += dt * 52; const n = Math.floor(acc);
        if (n > 0) { acc -= n; shown = Math.min(full.length, shown + n); textEl.innerHTML = fmt(full.slice(0, shown)); blip += n; if (blip >= 3) { blip = 0; if (!voiced) g.audio.sfx(isTally ? 'ui_move' : 'talk', { volume: 0.5 }); } }
        if (shown >= full.length) { finish(); if (line.choices) showChoices(); }
      };
      state.advance = () => {
        if (!done) { finish(); if (line.choices) showChoices(); return; }
        if (!line.choices) { g.audio.sfx('ui_move'); resolve(undefined); }
      };
      // touch: a tap advances, a long press skips
      const down = () => { this._touchHold = true; }, up = (e) => { const long = this._hold > 0.45; this._touchHold = false; if (long || (e && e.target.closest && e.target.closest('.btn'))) return; state.advance(); };
      for (const n of [tap, box]) { n.addEventListener('pointerdown', down); n.addEventListener('pointerup', up); n.addEventListener('pointercancel', () => { this._touchHold = false; }); }
      state.skip = () => { if (line.choices) return; this._skip = true; this._touchHold = false; if (!done) finish(); g.audio.sfx('ui_back'); resolve(undefined); };
      state.bar = box.querySelector('.skipbar'); state.hasChoices = !!line.choices;
    });
    if (speaker && speaker._emote) speaker.clearEmote();
    return line.choices ? result : undefined;
  }

  update(dt) {
    const s = this._line; if (!s) return;
    if (s.tick) s.tick(dt);
    const inp = this.game.input, m = inp.menu;
    // hold B / Esc / the screen for 0.7 s: skip to the end of the conversation (or to its next choice)
    const held = !s.hasChoices && (inp.players[0].down('b') || inp.players[1].down('b') || inp.keys.has('Escape') || inp.keys.has('Backspace') || this._touchHold);
    this._hold = held ? (this._hold || 0) + dt : 0;
    if (s.bar) s.bar.style.transform = `scaleX(${Math.min(1, this._hold / 0.7)})`;
    if (held && this._hold >= 0.7 && s.skip) { this._hold = 0; s.skip(); return; }
    if (!this._nav && (m.confirm || m.back)) s.advance();
  }
}
