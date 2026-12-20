// Modal panels: pause menu, settings, controls reference, status (map/back button), P2 character pick, confirm.
// Hub stations use Panels.open() too.
import { el, esc } from '../engine/util.js';
import { button } from '../engine/nav.js';
import { QUALITY } from '../engine/renderer.js';
import { CHARACTERS, BUDDIES, ABILITY_INFO, SKILL_INFO, PARTS, PART_ORDER, CREW, DIFFICULTY } from './data.js';

export class Panels {
  constructor(game) { this.game = game; this.root = game.dom.panel; this.stack = []; }
  get open_() { return this.stack.length > 0; }

  /**
   * Open a modal panel. o: {title, kicker, html | build(content, panel), footer (html), narrow, onClose, resHeader (show scrap/cells/rations)}
   * Returns {el, content, close(), refresh()}. B/Esc closes. The game is frozen (state 'panel') while any panel is open.
   */
  open(o) {
    const g = this.game;
    const wasPlay = g.state === 'play'; if (wasPlay) { g.state = 'panel'; g.input.releasePointer(); g.input.touch.show(false); g.input.stopRumble(); }
    const p = el('div', 'pnl' + (o.narrow ? ' narrow' : ''));
    const inv = g.inventory;
    const res = () => `<div class="res"><span><i class="ico scrap"></i>${inv.scrap}</span><span><i class="ico cell"></i>${inv.cell}</span><span><i class="ico ration"></i>${inv.ration}</span><span><i class="ico ammo"></i>${inv.ammo}</span></div>`;
    p.innerHTML = `<header><div><small>${esc(o.kicker || '')}</small><h2>${esc(o.title || '')}</h2></div><div class="hres">${o.resHeader ? res() : ''}</div></header><div class="content"></div><footer><span class="fl">${o.footer || ''}</span><span class="fr"></span></footer>`;
    const content = p.querySelector('.content'), fr = p.querySelector('.fr');
    for (const prev of this.stack) prev.el.style.display = 'none';
    this.root.appendChild(p); this.root.classList.remove('hidden');
    const panel = { el: p, content, o, wasPlay,
      close: () => this._close(panel),
      refresh: (focusSel) => { if (o.resHeader) p.querySelector('.hres').innerHTML = res(); content.innerHTML = ''; if (o.build) o.build(content, panel); else content.innerHTML = o.html || ''; g.nav.refresh(focusSel); } };
    const back = button({ label: 'Back', cls: 'back', onClick: () => panel.close() }); back.dataset.nav = ''; fr.appendChild(back);
    if (o.build) o.build(content, panel); else content.innerHTML = o.html || '';
    this.stack.push(panel);
    // ☰ (or P) while paused resumes from anywhere in the pause menu, the way every console game does
    g.nav.push(p, { onBack: () => panel.close(), onStart: () => { if (this.stack.some((x) => x.isPause)) this.closeFromTop(); }, initial: o.initial || content.querySelector('[data-nav]') || back });
    g.audio.sfx('ui_open');
    return panel;
  }
  _close(panel) {
    const g = this.game, i = this.stack.indexOf(panel); if (i < 0) return;
    this.stack.splice(i, 1); g.nav.pop(panel.el); panel.el.remove();
    const top = this.stack[this.stack.length - 1]; if (top) top.el.style.display = '';
    if (!this.stack.length) { this.root.classList.add('hidden'); if (g.state === 'panel' || (g.state === 'pause' && panel.isPause)) { g.state = 'play'; g._touch(); } }
    if (panel.o.onClose) panel.o.onClose();
  }
  /** Close every open panel from the top down, running each panel's onClose (settings are saved, the game resumes). */
  closeFromTop() { let n = 12; while (this.stack.length && n-- > 0) this.stack[this.stack.length - 1].close(); }
  closeAll() { while (this.stack.length) { const p = this.stack.pop(); this.game.nav.pop(p.el); p.el.remove(); } this.root.classList.add('hidden'); }

  confirm(title, text, yesLabel = 'Yes') {
    return new Promise((resolve) => {
      let answered = false;
      const p = this.open({ title, kicker: 'Confirm', narrow: true, onClose: () => { if (!answered) resolve(false); },
        build: (c, panel) => { c.innerHTML = `<p class="note" style="margin:0 0 1em">${text}</p>`; const s = el('div', 'stack'); s.appendChild(button({ label: yesLabel, cls: 'primary', onClick: () => { answered = true; panel.close(); resolve(true); } })); s.appendChild(button({ label: 'Cancel', onClick: () => panel.close() })); c.appendChild(s); } });
      return p;
    });
  }

  // ------------------------------------------------------------------ pause
  pause() {
    const g = this.game; const inRegion = g.mod && g.mod.id !== 'hub';
    const p = this.open({ title: 'Paused', kicker: g.mod ? g.mod.name : '', narrow: true, onClose: () => { if (g.state === 'pause') { g.state = 'play'; g._touch(); } },
      build: (c, panel) => {
        const s = el('div', 'stack');
        s.appendChild(button({ label: 'Resume', cls: 'primary', onClick: () => panel.close() }));
        s.appendChild(button({ label: 'Settings', onClick: () => this.settings() }));
        s.appendChild(button({ label: 'Full screen', value: g.isFullscreen ? 'On' : 'Off', onClick: (e, b) => { g.toggleFullscreen(); setTimeout(() => b.setValue(g.isFullscreen ? 'On' : 'Off'), 300); } }));
        s.appendChild(button({ label: 'Controls', onClick: () => this.controls() }));
        s.appendChild(button({ label: 'Crew & status', onClick: () => this.status() }));
        if (inRegion) s.appendChild(button({ label: 'Return to ship', sub: 'Keeps your loot. The expedition can be tried again.', onClick: async () => { if (await this.confirm('Return to ship?', 'You keep everything you picked up. This expedition starts over next time.', 'Return to ship')) { this.closeAll(); g.state = 'play'; g.goHub({ from: g.mod.id }); } } }));
        s.appendChild(button({ label: 'Quit to title', onClick: async () => { if (await this.confirm('Quit to title?', 'Progress is saved at the ship.', 'Quit')) { this.closeAll(); g.save.commit(); g.goTitle(); } } }));
        c.appendChild(s);
      } });
    p.isPause = true; g.state = 'pause';
    return p;
  }

  settings() {
    const g = this.game, st = g.save.settings; const pct = (v) => Math.round(v * 100) + '%';
    const qNames = ['auto', 'low', 'medium', 'high'];
    return this.open({ title: 'Settings', kicker: 'Options', narrow: true, onClose: () => g.save.saveSettings(),
      build: (c) => {
        const s = el('div', 'stack');
        const cyc = (label, get, set, sub) => s.appendChild(button({ label, sub, value: get(), cycle: (d, b) => { set(d); b.setValue(get()); g.applySettings(); } }));
        cyc('Graphics', () => (st.quality === 'auto' ? `Auto (${g.renderer.q.label})` : QUALITY[st.quality].label), (d) => { st.quality = qNames[(qNames.indexOf(st.quality) + d + 4) % 4]; }, 'Auto lowers quality by itself if the frame rate drops.');
        if (g.save.exists && g.state !== 'title') cyc('Difficulty', () => DIFFICULTY[g.save.data.difficulty].label, (d) => { const ids = ['easy', 'normal', 'hard']; g.save.data.difficulty = ids[(ids.indexOf(g.save.data.difficulty) + d + 3) % 3]; if (g.world) g.world.difficulty = g.difficulty; });
        cyc('Music', () => pct(st.music), (d) => { st.music = Math.max(0, Math.min(1, Math.round((st.music + d * 0.1) * 10) / 10)); });
        cyc('Sound effects', () => pct(st.sfx), (d) => { st.sfx = Math.max(0, Math.min(1, Math.round((st.sfx + d * 0.1) * 10) / 10)); g.audio.sfx('pickup'); });
        cyc('Voices (experimental)', () => (st.voices ? 'On' : 'Off'), () => { st.voices = !st.voices; if (st.voices) g.voices.preload(); else g.voices.stop(); }, 'Sample narrator and one spoken line per crew member. Captions always stay on.');
        cyc('Controller rumble', () => (st.rumble ? 'On' : 'Off'), () => { st.rumble = !st.rumble; if (st.rumble) setTimeout(() => g.input.rumbleAll(0.6, 200), 50); });
        cyc('Camera speed', () => st.sensitivity.toFixed(1) + '×', (d) => { st.sensitivity = Math.max(0.4, Math.min(2, Math.round((st.sensitivity + d * 0.2) * 10) / 10)); });
        cyc('Invert look up/down', () => (st.invertY ? 'On' : 'Off'), () => { st.invertY = !st.invertY; });
        cyc('Camera follows behind', () => (st.autoFollow ? 'On' : 'Off'), () => { st.autoFollow = !st.autoFollow; }, 'Swings the camera behind you when you leave the right stick alone.');
        c.appendChild(s);
      } });
  }

  controls() {
    const k = (b, cls = '') => `<span class="kbd ${cls}">${b}</span>`;
    const rows = [
      [k('L'), 'Move', k('WASD'), 'Move'], [k('R'), 'Camera / aim', 'Mouse', 'Camera / aim'],
      [k('A', 'a'), 'Jump · confirm', k('Space'), 'Jump'], [k('B', 'b'), 'Dodge roll · back', k('Shift'), 'Dodge roll'],
      [k('X', 'x'), 'Melee', k('F'), 'Melee'], [k('Y', 'y'), 'Talk · interact', k('E'), 'Talk · interact'],
      [k('RT'), 'Fire (uses ammo)', 'Click', 'Fire'], [k('LT'), 'Aim', 'R-click', 'Aim'],
      [k('RB'), 'Crew ability', k('Q'), 'Crew ability'], [k('LB'), 'Call a recruit\u2019s skill', k('R'), 'Recruit skill'],
      [k('▲'), 'Eat a ration (heal)', k('1'), 'Eat a ration'], [k('▼'), 'Repeat TALLY\u2019s hint', k('3'), 'Repeat hint'],
      [k('☰'), 'Pause · P2 join/leave', k('Esc'), 'Pause'], [k('⧉'), 'Crew & status', k('Tab'), 'Crew & status'],
    ];
    return this.open({ title: 'Controls', kicker: 'Xbox controller · keyboard & mouse', html: `<div class="ctl">${rows.map((r) => `<div>${r[0]}</div><span>${r[1]}</span><div>${r[2]}</div><span>${r[3]}</span>`).join('')}</div><p class="note" style="margin-top:1.2em"><b>Touch:</b> left side of the screen is the move stick, drag on the right to look, and the buttons mirror the controller. <b>Two players:</b> a second controller presses ☰ to join as Slim, Dottie or the Doc, and again to hand back to the computer.</p>` });
  }

  /** Back/View button: objective, ship parts, crew with the running tally, recruits. */
  status() {
    const g = this.game, d = g.save.data;
    return this.open({ title: 'Crew & status', kicker: `${d.parts.length} of 4 ship parts · ${DIFFICULTY[d.difficulty].label}`, resHeader: true,
      build: (c) => {
        const obj = g.hud.objective;
        let h = '';
        if (obj && obj.title) h += `<h4 class="sec">Current objective</h4><p class="note" style="margin:0"><b>${esc(obj.title)}</b>${obj.steps.length ? '<br>' + obj.steps.map((s) => (s.done ? '✓ ' : '◇ ') + esc(s.text)).join('<br>') : ''}</p>`;
        h += `<h4 class="sec">Ship parts</h4><div class="shipparts">${PART_ORDER.map((id) => `<div class="${d.parts.includes(id) ? 'on' : ''}"><b>${PARTS[id].glyph}</b>${esc(PARTS[id].name)}</div>`).join('')}</div>`;
        h += `<h4 class="sec">Crew — near-disasters, as counted by TALLY</h4>`;
        for (const id of CREW) { const ch = CHARACTERS[id], ab = ABILITY_INFO[ch.ability]; h += `<div class="row"><div class="face" data-face="${id}"></div><div><h3>${esc(ch.name)}</h3><p>${esc(ch.title)} · <b style="color:var(--teal2)">${esc(ab.name)}</b> — ${esc(ab.desc)}</p></div><div class="r">Tally<br><b style="font-size:1.6em;color:#fff">${d.tally[id] || 0}</b></div></div>`; }
        if (d.recruits.length) { h += `<h4 class="sec">The lost who have joined you</h4>`; for (const id of d.recruits) { const ch = CHARACTERS[id], sk = SKILL_INFO[ch.skill]; h += `<div class="row"><div class="face" data-face="${id}"></div><div><h3>${esc(ch.name)}</h3><p>${esc(ch.title)} · <b style="color:var(--teal2)">${esc(sk.name)}</b> — ${esc(sk.desc)}</p></div><div class="r">${d.away.includes(id) ? 'With you' : 'At the ship'}</div></div>`; } }
        c.innerHTML = h; this.faces(c);
      } });
  }
  /** Fill every [data-face="charId"] element under root with that character's portrait. */
  faces(root) { const g = this.game; root.querySelectorAll('[data-face]').forEach((e) => { g.chars.portrait(e.dataset.face, g.renderer).then((u) => { if (u) e.style.backgroundImage = `url(${u})`; }); }); }

  pickP2() {
    const g = this.game;
    return this.open({ title: 'Player two', kicker: 'Choose your crew member', footer: 'Press ☰ on controller two again to hand back to the computer',
      build: (c, panel) => {
        const grid = el('div', 'grid');
        for (const id of BUDDIES) {
          const ch = CHARACTERS[id], ab = ABILITY_INFO[ch.ability];
          const b = el('button', 'card'); b.dataset.nav = ''; b.type = 'button';
          b.innerHTML = `<div class="row" style="border:0;padding:0"><div class="face" data-face="${id}"></div><div><div class="era">${esc(ch.role)}</div><h3>${esc(ch.short)}</h3></div></div><p>${esc(ch.title)}. Health ${ch.stats.maxHp} · shot ${ch.stats.rangedDmg} · melee ${ch.stats.meleeDmg}</p><div class="tag"><span>RB ${esc(ab.name)}</span></div><p>${esc(ab.desc)}</p>`;
          b.addEventListener('click', () => { panel.close(); g.joinP2(id); });
          grid.appendChild(b);
        }
        c.appendChild(grid); this.faces(c);
      } });
  }
}
