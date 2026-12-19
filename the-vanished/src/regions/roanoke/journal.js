// ─────────────────────────────────────────────────────────────────────────────────────────────
//  ROANOKE — the case journal. A two-pane panel (list on the left, page on the right) that reads
//  on a phone in landscape and is driven by stick / d-pad / arrows + A, by mouse, or by touch.
//  It rides on the game's own panel + menu-navigation system, so B/Esc closes and the game pauses.
// ─────────────────────────────────────────────────────────────────────────────────────────────
import { SUSPECTS, SUSPECT, SHOES, TIMELINE, CLUE_ORDER, tallyHint } from './case.js';

const CSS = `
.rkj{display:grid;grid-template-columns:minmax(11.5em,34%) 1fr;gap:1.1em;min-height:0;height:100%}
.rkj-list{display:flex;flex-direction:column;gap:.32em;overflow:auto;-webkit-overflow-scrolling:touch;padding:.1em .5em .1em .1em;min-height:0}
.rkj-list h4{margin:.5em 0 .1em;font-size:.66em;letter-spacing:.3em;text-transform:uppercase;color:var(--teal);font-weight:600}
.rkj-list h4:first-child{margin-top:0}
.rkj-item{pointer-events:auto;display:flex;align-items:center;gap:.6em;text-align:left;width:100%;padding:.42em .7em;min-height:2.5em;background:rgba(14,26,38,.7);border:1px solid var(--line);color:var(--text);font:inherit;font-size:.9em;letter-spacing:.04em;cursor:pointer;transition:background .12s,border-color .12s}
.rkj-item.focus,.rkj-item.sel{border-color:var(--teal);background:linear-gradient(90deg,rgba(95,224,208,.3),rgba(95,224,208,.07));color:#fff}
.rkj-item.sel:not(.focus){border-color:var(--line2);background:rgba(95,224,208,.12)}
.rkj-item.unk{opacity:.5}
.rkj-item .dot{width:.55em;height:.55em;flex:none;border:1px solid var(--amber);transform:rotate(45deg)}
.rkj-item.known .dot{background:var(--amber);box-shadow:0 0 .5em var(--amber)}
.rkj-item .flag{margin-left:auto;font-size:.68em;letter-spacing:.14em;color:var(--amber);text-transform:uppercase;white-space:nowrap}
.rkj-item small{display:block;font-size:.72em;color:var(--dim);letter-spacing:.06em}
.rkj-item.tally{border-color:rgba(255,180,84,.5)}
.rkj-page{overflow:auto;-webkit-overflow-scrolling:touch;min-height:0;padding:.1em .3em .6em .1em;touch-action:pan-y}
.rkj-page h3{margin:0 0 .1em;font-family:var(--display);font-weight:400;font-size:1.35em;letter-spacing:.14em;text-transform:uppercase}
.rkj-page .sub{font-size:.72em;letter-spacing:.24em;text-transform:uppercase;color:var(--teal);margin-bottom:.7em}
.rkj-page p,.rkj-page li{font-size:.95em;line-height:1.5;color:#d2e2e4}
.rkj-page p{margin:.35em 0}
.rkj-page ul{margin:.3em 0 .6em;padding-left:1.2em}
.rkj-page b{color:#fff}
.rkj-page .lbl{font-size:.66em;letter-spacing:.28em;text-transform:uppercase;color:var(--amber);margin:.9em 0 .15em}
.rkj-page .head{display:flex;gap:.9em;align-items:center;margin-bottom:.5em}
.rkj-page .face{width:4.2em;height:4.2em;flex:none;background:#16283a center/cover;border:1px solid var(--line2)}
.rkj-page .caught{border-left:.22em solid var(--amber);padding:.3em .7em;background:rgba(255,180,84,.1);margin:.5em 0}
.rkj-page .means{border-left:.22em solid var(--teal);padding:.3em .7em;background:rgba(95,224,208,.08);margin:.5em 0}
.rkj-page .hint{border:1px solid rgba(255,180,84,.45);padding:.6em .8em;background:rgba(255,180,84,.08)}
.rkj-trust{display:flex;gap:.3em;align-items:center}.rkj-trust i{width:.7em;height:.9em;border:1px solid var(--amber);border-radius:.35em .35em .1em .1em;opacity:.45}.rkj-trust i.on{background:var(--amber);opacity:1;box-shadow:0 0 .6em var(--amber)}
.rkj-chip{position:absolute;left:50%;top:calc(.7em + var(--safe-t,0px));transform:translateX(-50%);pointer-events:auto;display:flex;align-items:center;gap:.55em;padding:.34em .8em;background:var(--glass,rgba(8,16,24,.7));border:1px solid var(--line2);color:var(--text);font:inherit;font-size:.78em;letter-spacing:.16em;text-transform:uppercase;cursor:pointer;white-space:nowrap}
.rkj-chip b{color:var(--amber);font-weight:600}
.rkj-chip.pulse{animation:rkjp 1s ease 2}
@keyframes rkjp{50%{border-color:var(--amber);box-shadow:0 0 1.2em rgba(255,180,84,.5)}}
.rkj-accuse{display:grid;grid-template-columns:repeat(3,1fr);gap:.7em}
.rkj-accuse .card{min-height:0}
.rkj-accuse .face{width:3.6em;height:3.6em;background:#16283a center/cover;border:1px solid var(--line2);flex:none}
.rkj-accuse .card .top{display:flex;gap:.7em;align-items:center}
@media (max-width:700px),(max-height:440px){.rkj{grid-template-columns:minmax(10em,38%) 1fr;gap:.7em}.rkj-page h3{font-size:1.1em}.rkj-item{font-size:.84em;min-height:2.3em;padding:.3em .55em}.rkj-accuse{grid-template-columns:repeat(3,1fr);gap:.45em}.rkj-accuse .card p{display:none}.rkj-accuse .face{width:2.6em;height:2.6em}}
@media (max-width:520px){.rkj{grid-template-columns:1fr;grid-template-rows:minmax(7em,40%) 1fr}.rkj-accuse{grid-template-columns:repeat(2,1fr)}}
`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class Journal {
  /** @param ctx region ctx  @param st case state {v (variant), heard, found, pressed, trust, hintLevel, bracket}  */
  constructor(ctx, st) {
    this.ctx = ctx; this.st = st; this.panel = null; this.sel = 'timeline';
    if (!document.getElementById('rk-journal-css')) { const s = document.createElement('style'); s.id = 'rk-journal-css'; s.textContent = CSS; document.head.appendChild(s); }
    // HUD chip: shows the count and opens the journal (mouse / touch); the d-pad shortcut is polled by the region
    const chip = this.chip = document.createElement('button'); chip.type = 'button'; chip.className = 'rkj-chip'; chip.style.display = 'none';
    chip.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); if (ctx.game.state === 'play' && !ctx.game.locks.size) this.open(); });
    chip.addEventListener('pointerdown', (e) => e.stopPropagation()); chip.tabIndex = -1; chip.addEventListener('mousedown', (e) => e.preventDefault()); chip.addEventListener('focus', () => chip.blur());   // never keep keyboard focus: Space/Enter must stay game keys
    ctx.hud.root.appendChild(chip);
  }
  get open_() { return !!this.panel; }
  get maxHint() { const d = this.ctx.difficulty.id; return d === 'easy' ? 4 : d === 'normal' ? 3 : 2; }
  counts() { const st = this.st; return { heard: SUSPECTS.filter((s) => st.heard[s.id]).length, found: CLUE_ORDER.filter((c) => st.found[c]).length }; }
  showChip(on) { this.chip.style.display = on ? '' : 'none'; if (on) this.refreshChip(); }
  refreshChip(pulse) {
    const c = this.counts(), g = this.ctx.input.glyph('dright');
    this.chip.innerHTML = `<span class="kbd">${esc(g)}</span> Journal <b>${c.heard}/6</b> heard · <b>${c.found}/6</b> signs`;
    if (pulse) { this.chip.classList.remove('pulse'); void this.chip.offsetWidth; this.chip.classList.add('pulse'); }
  }
  dispose() { if (this.chip) this.chip.remove(); const s = document.getElementById('rk-journal-css'); if (s) s.remove(); this.chip = null; this.panel = null; }

  // ------------------------------------------------------------------ the journal
  open(select) {
    const ctx = this.ctx, g = ctx.game; if (this.panel || !g.panels) return;
    if (select) this.sel = select;
    ctx.audio.play('assets/audio/sfx/k_rpg_bookFlip1.m4a', { volume: 0.7 });
    const trust = this.st.trust;
    this.panel = g.panels.open({
      title: 'Case journal', kicker: 'The lamp that never needed oil',
      footer: `<span class="rkj-trust">Town\u2019s trust&nbsp; ${[0, 1, 2].map((i) => `<i class="${i < trust ? 'on' : ''}"></i>`).join('')}</span>`,
      onClose: () => {
        this.panel = null; if (this._obs) { this._obs.disconnect(); this._obs = null; }
        // engine quirk: Esc is both "back" and "pause", so closing a panel with Esc opens the pause menu in the same frame. Undo that.
        const k = ctx.input && ctx.input._k; if (k && k.has && k.has('Escape')) setTimeout(() => { const st = g.panels.stack; if (g.state === 'pause' && st.length === 1 && st[0].isPause) st[0].close(); }, 30);
      },
      build: (content) => this._build(content),
    });
  }
  _build(content) {
    const st = this.st, v = st.v;
    content.style.overflow = 'hidden'; content.style.display = 'flex'; content.style.flexDirection = 'column';
    const root = document.createElement('div'); root.className = 'rkj'; content.appendChild(root);
    const list = document.createElement('div'); list.className = 'rkj-list'; const page = this.page = document.createElement('div'); page.className = 'rkj-page'; root.append(list, page);
    const item = (id, label, sub, known, flag, cls = '') => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'rkj-item ' + (known ? 'known ' : 'unk ') + cls; b.dataset.nav = ''; b.dataset.id = id;
      b.innerHTML = `<i class="dot"></i><span>${esc(label)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${flag ? `<span class="flag">${esc(flag)}</span>` : ''}`;
      b.addEventListener('click', () => this._select(id, list)); list.appendChild(b); return b;
    };
    const h = (t) => { const e = document.createElement('h4'); e.textContent = t; list.appendChild(e); };
    h('The night'); item('timeline', 'What is known', 'The hours of the theft', true);
    h('Neighbours');
    for (const s of SUSPECTS) item('p:' + s.id, st.heard[s.id] ? s.name : s.role, st.heard[s.id] ? s.role : 'Not yet heard', !!st.heard[s.id], st.pressed[s.id] && v.press[s.id] && v.press[s.id].caught ? 'Caught out' : '');
    h('Signs');
    if (st.bracket) item('c:bracket', 'The empty hook', 'Meeting-house lamp frame', true);
    for (const c of CLUE_ORDER) if (st.found[c]) item('c:' + c, v.clues[c].title, v.clues[c].where, true);
    const missing = CLUE_ORDER.filter((c) => !st.found[c]).length; if (missing) item('c:none', `${missing} still to find`, 'Search the town', false);
    h('Help'); item('tally', 'Ask TALLY', 'A hint, if you want one', true, '', 'tally');
    // follow the menu focus: the page shows whatever is highlighted
    if (this._obs) this._obs.disconnect();
    this._focusId = null;      // react only when the highlighted row actually changes (not to our own class edits)
    this._obs = new MutationObserver(() => { const e = list.querySelector('.rkj-item.focus'); const id = e ? e.dataset.id : null; if (id && id !== this._focusId) { this._focusId = id; this._select(id, list, true); } });
    this._obs.observe(list, { attributes: true, attributeFilter: ['class'], subtree: true });
    this._select(this.sel, list, true);
    const f0 = list.querySelector('.rkj-item.focus'); if (f0) this._focusId = f0.dataset.id;
  }
  _select(id, list, quiet) {
    if (id === 'tally' && !quiet) { this.st.hintLevel = Math.min(this.maxHint + 0, (this.st.hintLevel || 0) + 1); this.st.hintsAsked = (this.st.hintsAsked || 0) + 1; this.ctx.audio.sfx('tally'); }
    if (id === 'tally' && quiet && !this.st.hintLevel) { this.page.innerHTML = '<h3>Ask TALLY</h3><div class="sub">Ship\u2019s robot \u00b7 keeps count</div><p>Press <b>A</b> / tap here and I will tell you what I think you should look at next. Ask again and I will be less subtle about it.</p>'; this._mark(id, list); return; }
    this.sel = id; this._mark(id, list);
    this.page.innerHTML = this._page(id); this.page.scrollTop = 0;
    const g = this.ctx.game; if (g.panels && g.panels.faces) g.panels.faces(this.page);
  }
  _mark(id, list) { if (!list) return; list.querySelectorAll('.rkj-item').forEach((e) => e.classList.toggle('sel', e.dataset.id === id)); }
  _page(id) {
    const st = this.st, v = st.v;
    if (id === 'timeline') {
      const pair = st.found.frost ? `<div class="lbl">The thief\u2019s prints</div><p>${SHOES[v.frost].name}: ${esc(SHOES[v.frost].desc)}</p>` : '';
      return `<h3>What is known</h3><div class="sub">The night the lamp went dark</div><ul>${TIMELINE.map((t) => `<li>${t}</li>`).join('')}</ul>
        <div class="lbl">How to be sure</div><p>The cold of the Heart <b>freezes the ground</b> where it is carried: the frozen prints are the thief\u2019s. Find out whose shoes fit, who can be vouched for \u2014 and whose story does not match the signs.</p>${pair}
        <div class="lbl">When you are certain</div><p>Ring the <b>bell on the green</b> and name them before the town. A wrong name costs the town\u2019s trust.</p>`;
    }
    if (id === 'tally') { return `<h3>TALLY</h3><div class="sub">Hint ${Math.min(st.hintLevel, this.maxHint)} of ${this.maxHint}</div><div class="hint"><p>${tallyHint(v, st, st.hintLevel, this.maxHint)}</p></div><p style="opacity:.7">${st.hintLevel >= this.maxHint ? (this.ctx.difficulty.id === 'easy' ? 'That is everything I have.' : 'That is as far as I go on this difficulty. The rest is yours.') : 'Ask again for a stronger hint.'}</p>`; }
    if (id === 'c:none') return '<h3>Signs</h3><div class="sub">Still to find</div><p>The ground does not lie. Look for frozen prints, things dropped or moved, a latch colder than it should be, and the storehouse ledger.</p>';
    if (id === 'c:bracket') return '<h3>The empty hook</h3><div class="sub">Meeting-house lamp frame</div><p>The chain was <b>lifted off its hook</b>, not cut or broken. Frost still rimes the post. Two trails of footprints lead away.</p><div class="means"><p>No force was used. Whoever took the lamp knew how it hung.</p></div>';
    if (id.startsWith('c:')) { const c = v.clues[id.slice(2)]; return `<h3>${esc(c.title)}</h3><div class="sub">${esc(c.where)}</div><p>${c.text}</p><div class="lbl">What it tells us</div><div class="means"><p>${esc(c.means)}</p></div>`; }
    const s = SUSPECT[id.slice(2)]; if (!s) return '';
    if (!st.heard[s.id]) return `<div class="head"><div class="face" data-face="${s.char}"></div><div><h3>${esc(s.role)}</h3><div class="sub">Not yet heard</div></div></div><p>${esc(s.about)}</p><p style="opacity:.7">Speak to them to hear where they were between the bells.</p>`;
    const stt = v.statements[s.id], pr = st.pressed[s.id] ? v.press[s.id] : null;
    return `<div class="head"><div class="face" data-face="${s.char}"></div><div><h3>${esc(s.name)}</h3><div class="sub">${esc(s.role)}</div></div></div>
      <div class="lbl">Says, of last night</div><ul>${stt.summary.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="lbl">Shoes \u2014 TALLY\u2019s note</div><p><b>${SHOES[s.shoes].name}.</b> ${esc(SHOES[s.shoes].desc)}</p>
      ${pr ? `<div class="lbl">${pr.caught ? 'Caught out' : 'When pressed'}</div><div class="${pr.caught ? 'caught' : 'means'}"><p>${esc(pr.note)}</p></div>` : ''}`;
  }

  // ------------------------------------------------------------------ naming the thief
  /** Six portraits. Resolves the chosen suspect id, or null if the player backs out. */
  accuse() {
    const ctx = this.ctx, g = ctx.game;
    return new Promise((resolve) => {
      let done = false;
      g.panels.open({
        title: 'Name the thief', kicker: 'Before the whole town', footer: 'A wrong name costs the town\u2019s trust',
        onClose: () => { if (!done) resolve(null); },
        build: (content, panel) => {
          const grid = document.createElement('div'); grid.className = 'rkj-accuse';
          for (const s of SUSPECTS) {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'card'; b.dataset.nav = '';
            b.innerHTML = `<div class="top"><div class="face" data-face="${s.char}"></div><div><div class="era">${esc(s.role)}</div><h3>${esc(s.name.replace(/^(Master|Goodwife|Reverend|Widow) /, ''))}</h3></div></div><p>${SHOES[s.shoes].name}</p>`;
            b.addEventListener('click', () => { done = true; panel.close(); resolve(s.id); });
            grid.appendChild(b);
          }
          content.appendChild(grid); if (g.panels.faces) g.panels.faces(content);
        },
      });
    });
  }
}
