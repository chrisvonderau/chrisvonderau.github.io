// Ending UI: one overlay inside the cine layer that sits above the film player and the 3D canvas.
// Captions (portrait + name plate, typewriter, never any speech audio), hold-to-skip ring, cover/flash,
// letterbox band for tall screens, rack-focus blur, epilogue cards, the credit roll and the radio panel.
import { clamp, layout, SKIP } from './kit.js';
import { CREDITS, CREDIT_NAME } from './script.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

const CSS = `
.end-ui{position:absolute;inset:0;z-index:20;pointer-events:none;overflow:hidden;font-family:var(--ui);color:#eef6f6}
.end-ui em{font-style:normal;color:var(--amber)}
.end-cover{position:absolute;inset:0;background:#000;opacity:0;z-index:30}
.end-band i{position:absolute;left:0;right:0;background:#000;z-index:4;height:0}
.end-band i.t{top:0}.end-band i.b{bottom:0}
.end-grade{position:absolute;inset:0;z-index:2;opacity:0;background:radial-gradient(120% 90% at 50% 50%,transparent 45%,rgba(0,0,0,.72) 100%)}
.end-blur{position:absolute;inset:0;z-index:1;opacity:0}
.end-tint{position:absolute;inset:0;z-index:3;opacity:0;background:#fff;mix-blend-mode:screen}
/* captions */
.end-cap{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(9vh + 1.5em + var(--safe-b));width:min(50em,calc(100vw - 2.4em - var(--safe-l) - var(--safe-r)));z-index:12;
  display:flex;gap:1em;align-items:center;padding:.75em 1.1em .8em .8em;background:linear-gradient(180deg,rgba(8,14,22,.80),rgba(4,8,14,.90));border:1px solid var(--line);border-left:.22em solid var(--teal);
  box-shadow:0 .8em 2.6em rgba(0,0,0,.55);opacity:0;transition:opacity .22s ease,transform .22s ease;transform:translate(-50%,.5em)}
.end-cap.on{opacity:1;transform:translate(-50%,0)}
.end-cap .port{flex:none;width:4.4em;height:4.4em;background:#16283a center/cover;border:1px solid var(--line2);display:flex;align-items:center;justify-content:center}
.end-cap .port .bot{width:3em;height:3em}
.end-cap .body{flex:1;min-width:0}
.end-cap .who{font-size:.78em;letter-spacing:.26em;text-transform:uppercase;color:var(--teal2);font-weight:600;margin-bottom:.3em;display:flex;gap:.9em;align-items:baseline}
.end-cap .who i{font-style:normal;letter-spacing:.14em;color:var(--dim);font-weight:400;font-size:.9em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.end-cap .text{font-size:1.24em;line-height:1.42;color:#f4fbfb;min-height:2.84em}
.end-cap.stage .text{font-style:italic;color:#dfeaea}
.end-cap.tally{border-left-color:var(--amber)}.end-cap.tally .who{color:var(--amber)}
.end-cap .next{position:absolute;right:.8em;bottom:.45em;font-size:.68em;letter-spacing:.2em;text-transform:uppercase;color:var(--dim);opacity:0}
.end-cap .next.on{opacity:1;animation:pulse 1.4s infinite}
.end-cap.compact{background:linear-gradient(180deg,rgba(6,10,16,.62),rgba(3,6,10,.78));border-color:rgba(140,230,220,.16)}
.end-cap.compact .port{width:3.2em;height:3.2em}.end-cap.compact .text{min-height:1.42em;font-size:1.16em}
/* hold to skip */
.end-ui .skip{opacity:0;transition:opacity .3s;pointer-events:none}
.end-ui .skip.on{opacity:1}
.end-ui .skip.btn-like{pointer-events:auto;padding:.5em .7em;background:rgba(6,11,18,.6);border:1px solid var(--line)}
/* centre title cards */
.end-title{position:absolute;inset:0;z-index:31;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2em;opacity:0;transition:opacity .9s ease}
.end-title.on{opacity:1}
.end-title small{font-size:.86em;letter-spacing:.62em;text-transform:uppercase;color:var(--teal);margin-bottom:1.4em;padding-left:.62em}
.end-title b{font-family:var(--display);font-weight:400;font-size:clamp(1.7em,6vmin,4em);letter-spacing:.26em;text-transform:uppercase;color:#f1fafa;padding-left:.26em;line-height:1.25}
.end-title span{margin-top:1.3em;font-size:clamp(.9em,2.3vmin,1.25em);letter-spacing:.3em;text-transform:uppercase;color:var(--amber);padding-left:.3em}
.end-title.sequel b{background:linear-gradient(180deg,#fff 20%,#ffd9a0 60%,#ff9a50);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 .5em rgba(255,150,70,.45))}
/* epilogue cards */
.end-epi{position:absolute;z-index:14;left:calc(4vw + var(--safe-l));bottom:calc(12vh + var(--safe-b));width:min(35em,calc(100vw - 2.4em));padding:1.3em 1.5em 1.4em;
  background:linear-gradient(180deg,rgba(7,12,20,.86),rgba(4,7,13,.93));border:1px solid var(--line);border-top:.2em solid var(--amber);box-shadow:0 1.2em 3.6em rgba(0,0,0,.6);
  opacity:0;transform:translateY(.8em);transition:opacity .7s ease,transform .7s ease}
.end-epi.on{opacity:1;transform:none}
.end-epi .head{display:flex;gap:1em;align-items:center;margin-bottom:.9em}
.end-epi .port{flex:none;width:4.6em;height:4.6em;background:#16283a center/cover;border:1px solid var(--line2)}
.end-epi .port.two{width:7.4em;display:flex;gap:2px;background:none;border:0}.end-epi .port.two i{flex:1;background:#16283a center/cover;border:1px solid var(--line2)}
.end-epi h3{margin:0;font-family:var(--display);font-weight:400;font-size:1.75em;letter-spacing:.1em;color:#fff;line-height:1.15}
.end-epi .tag{font-size:.74em;letter-spacing:.3em;text-transform:uppercase;color:var(--amber);margin-top:.45em}
.end-epi p{margin:0;font-size:1.13em;line-height:1.58;color:#e3eeee}
.end-epi .seen{margin-top:1em;padding-top:.9em;border-top:1px solid var(--line);font-size:.8em;letter-spacing:.24em;text-transform:uppercase;color:var(--teal2);display:flex;justify-content:space-between;gap:1em;align-items:center;flex-wrap:wrap}
.end-epi .dots{display:flex;gap:.36em;flex-wrap:wrap}.end-epi .dots i{width:.6em;height:.6em;border:1px solid var(--teal);transform:rotate(45deg);opacity:.45}.end-epi .dots i.on{background:var(--teal);opacity:1;box-shadow:0 0 .5em var(--teal)}.end-epi .dots i.new{background:var(--amber);border-color:var(--amber);box-shadow:0 0 .6em var(--amber);opacity:1}
.end-epi .more{margin-top:.7em;font-size:.86em;line-height:1.5;color:var(--dim);letter-spacing:.04em;text-transform:none}
.end-epi .next{position:absolute;right:1em;bottom:.6em;font-size:.68em;letter-spacing:.2em;text-transform:uppercase;color:var(--dim);opacity:0}
.end-epi .next.on{opacity:1;animation:pulse 1.4s infinite}
/* credit roll */
.end-credits{position:absolute;inset:0;z-index:10;opacity:0;transition:opacity 1.2s ease}
.end-credits.on{opacity:1}
.end-credits .scrim{position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,6,11,0) 30%,rgba(3,6,11,.62) 52%,rgba(3,6,11,.84) 100%)}
.end-credits .view{position:absolute;top:0;bottom:0;right:calc(3vw + var(--safe-r));width:min(56vw,46em);overflow:hidden;
  -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 16%,#000 82%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 16%,#000 82%,transparent 100%)}
.end-credits .roll{position:absolute;left:0;right:0;top:0;will-change:transform;text-shadow:0 .1em .6em rgba(0,0,0,.9)}
.cr-title{text-align:center;padding:1em 0 0}
.cr-title b{display:block;font-family:var(--display);font-weight:400;font-size:clamp(1.9em,5.4vmin,3.5em);letter-spacing:.24em;text-transform:uppercase;padding-left:.24em}
.cr-title span{display:block;margin-top:.7em;font-size:.95em;letter-spacing:.56em;text-transform:uppercase;color:var(--amber);padding-left:.56em}
.cr-h{text-align:center;font-size:.8em;letter-spacing:.6em;text-transform:uppercase;color:var(--teal);margin:1.4em 0 1.1em;padding-left:.6em}
.cr{display:grid;grid-template-columns:minmax(0,1fr) max-content;column-gap:1.3em;align-items:baseline;margin:.62em 0}
.cr .r{text-align:right;font-size:.86em;letter-spacing:.16em;text-transform:uppercase;color:#a9c0c4;line-height:1.3}
.cr .n{text-align:left;font-size:1.16em;letter-spacing:.04em;color:#fff;white-space:nowrap}
.cr.big{display:block;text-align:center;margin:1.7em 0}
.cr.big .r{text-align:center;font-size:.82em;letter-spacing:.44em;color:var(--teal2);margin-bottom:.55em;padding-left:.44em}
.cr.big .n{text-align:center;font-family:var(--display);font-size:1.95em;letter-spacing:.08em}
.cr.wide{display:block;text-align:center}.cr.wide .r{text-align:center;margin-bottom:.4em;text-transform:none;letter-spacing:.06em;font-size:.98em}.cr.wide .n{text-align:center}
.cr-note{text-align:center;font-style:italic;font-size:1.04em;line-height:1.5;color:#dbe7e7;margin:.9em auto;max-width:27em}
.cr-note.strong{font-style:normal;font-family:var(--display);font-size:1.4em;letter-spacing:.14em;color:#fff}
.cr-straight{text-align:center;font-size:.9em;line-height:1.7;letter-spacing:.05em;color:#c5d6d8;margin:1em auto;max-width:30em;padding:1em 1.2em;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.cr-gap{height:2.6em}
.end-credits .hint{position:absolute;left:calc(1.4em + var(--safe-l));bottom:calc(1.1em + var(--safe-b));font-size:.74em;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.55)}
.end-credits.glitch .roll{filter:blur(.6px) contrast(1.3);opacity:.86}
/* radio */
.end-radio{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(11vh + var(--safe-b));width:min(46em,calc(100vw - 2.4em));z-index:15;opacity:0;transition:opacity .5s ease;
  padding:1em 1.3em 1.2em;background:linear-gradient(180deg,rgba(4,8,12,.72),rgba(2,4,7,.9));border:1px solid rgba(255,180,84,.34);box-shadow:0 0 3em rgba(255,150,60,.08) inset,0 1em 3em rgba(0,0,0,.6)}
.end-radio.on{opacity:1}
.end-radio .hd{display:flex;align-items:center;gap:.8em;font-size:.72em;letter-spacing:.34em;text-transform:uppercase;color:var(--amber);margin-bottom:.8em}
.end-radio .hd i{width:.62em;height:.62em;border-radius:50%;background:var(--amber);box-shadow:0 0 .8em var(--amber);animation:pulse .9s infinite;flex:none}
.end-radio canvas{display:block;width:100%;height:2.4em;margin-bottom:.9em;opacity:.9}
.end-radio .tx{font-family:"SF Mono","Menlo","Consolas","Courier New",monospace;font-size:1.2em;line-height:1.55;color:#ffe7c4;min-height:3.1em;letter-spacing:.02em;text-shadow:0 0 .7em rgba(255,170,80,.35)}
.end-radio .tx em{color:#fff;text-shadow:0 0 .8em rgba(255,200,120,.9)}
.end-radio .tx .cur{display:inline-block;width:.55em;height:1em;background:var(--amber);vertical-align:-.12em;margin-left:.12em;animation:pulse .7s infinite}
.end-static{position:absolute;inset:0;z-index:9;opacity:0;pointer-events:none;mix-blend-mode:screen}
/* tall screens: the picture is a centred 16:9 band; text lives in the black below it */
@media (max-aspect-ratio:13/10){
  #cine .film video{object-fit:contain}
  #cine .film .bar{height:0!important}
  .end-cap{bottom:auto;top:var(--below,62vh)}
  .end-epi{left:50%;transform:translate(-50%,.8em);bottom:auto;top:var(--below,62vh);width:min(35em,calc(100vw - 2em))}
  .end-epi.on{transform:translate(-50%,0)}
  .end-radio{bottom:auto;top:var(--below,62vh)}
  .end-credits .scrim{background:rgba(3,6,11,.66)}
  .end-credits .view{left:1em;right:1em;width:auto}
  .cr{display:block;text-align:center;margin:1em 0}.cr .r,.cr .n{text-align:center}.cr .r{margin-bottom:.25em}.cr .n{white-space:normal}
}
@media (max-height:480px){
  .end-cap{bottom:calc(9vh + .5em + var(--safe-b));padding:.5em .9em .55em .6em}
  .end-cap .port{width:3.4em;height:3.4em}.end-cap .text{font-size:1.14em;min-height:2.6em}
  .end-epi{bottom:calc(9vh + .4em + var(--safe-b));padding:.8em 1em .9em;width:min(37em,60vw)}
  .end-epi .port{width:3.2em;height:3.2em}.end-epi h3{font-size:1.35em}.end-epi .head{margin-bottom:.5em}.end-epi p{font-size:1.02em;line-height:1.42}
  .end-epi .seen{margin-top:.6em;padding-top:.5em}
  .end-radio{bottom:calc(9vh + .4em + var(--safe-b))}.end-radio canvas{height:1.6em;margin-bottom:.5em}
}
`;

export class EndUI {
  constructor(ctx, ticker, controls) {
    this.ctx = ctx; this.ticker = ticker; this.controls = controls; this.portraits = new Map();
    const host = this.host = ctx.dom.cine;
    this.style = el('style'); this.style.textContent = CSS; document.head.appendChild(this.style);
    const root = this.root = el('div', 'end-ui');
    root.innerHTML = `<div class="end-blur a"></div><div class="end-blur b"></div><div class="end-grade"></div><div class="end-tint"></div><div class="end-band"><i class="t"></i><i class="b"></i></div>
      <canvas class="end-static"></canvas>
      <div class="end-credits"><div class="scrim"></div><div class="view"><div class="roll"></div></div><div class="hint"></div></div>
      <div class="end-cap"><div class="port"></div><div class="body"><div class="who"><b></b><i></i></div><div class="text"></div></div><div class="next"></div></div>
      <div class="end-epi"></div>
      <div class="end-radio"><div class="hd"><i></i><span></span></div><canvas width="640" height="40"></canvas><div class="tx"></div></div>
      <div class="end-cover"></div>
      <div class="end-title"></div>
      <div class="skip"><span></span><div class="ring"></div></div>`;
    host.appendChild(root);
    const q = (s) => root.querySelector(s);
    this.coverEl = q('.end-cover'); this.capEl = q('.end-cap'); this.skipEl = q('.skip'); this.titleEl = q('.end-title'); this.epiEl = q('.end-epi');
    this.creditsEl = q('.end-credits'); this.radioEl = q('.end-radio'); this.gradeEl = q('.end-grade'); this.tintEl = q('.end-tint'); this.staticEl = q('.end-static');
    this.blurA = q('.end-blur.a'); this.blurB = q('.end-blur.b'); this.bandT = q('.end-band .t'); this.bandB = q('.end-band .b');
    this._cap = null; this._skip = null; this._skipHold = 0; this._coverTween = null; this._static = 0;
    this.blurOK = !!(window.CSS && CSS.supports && (CSS.supports('backdrop-filter', 'blur(2px)') || CSS.supports('-webkit-backdrop-filter', 'blur(2px)')));
    this._onResize = () => this.relayout(); window.addEventListener('resize', this._onResize); window.addEventListener('orientationchange', this._onResize);
    this.relayout();
    this._off = ticker.add((dt, raw) => this._tick(dt, raw));
    this._skipTouch = { down: false };
    this.skipEl.dataset.endBtn = '1';
    const sd = (e) => { this._skipTouch.down = true; e.stopPropagation(); }, su = () => { this._skipTouch.down = false; };
    this.skipEl.addEventListener('pointerdown', sd); this.skipEl.addEventListener('pointerup', su); this.skipEl.addEventListener('pointercancel', su); this.skipEl.addEventListener('pointerleave', su);
  }

  dispose() {
    if (this._off) this._off(); window.removeEventListener('resize', this._onResize); window.removeEventListener('orientationchange', this._onResize);
    this.root.remove(); this.style.remove();
  }

  relayout() {
    const L = this.lay = layout();
    const bar = L.band ? Math.max(0, L.picTop) : 0;
    this.bandT.style.height = bar + 'px'; this.bandB.style.height = bar + 'px';
    this.root.style.setProperty('--below', Math.round(L.picTop + L.picH + Math.max(10, L.H * 0.018)) + 'px');
    this.root.classList.toggle('band', L.band);
    if (this.onLayout) this.onLayout(L);
  }

  // ───────── cover / flash / grade
  /** Fade the full-screen cover to `opacity` over `secs` in `color`. Resolves when done (not skippable: it is a transition). */
  cover(opacity, secs = 0.6, color) {
    if (color) this.coverEl.style.background = color;
    const from = parseFloat(this.coverEl.style.opacity || '0') || 0; const e = this.coverEl;
    if (this._coverTween) this._coverTween();
    if (secs <= 0) { e.style.opacity = opacity; return Promise.resolve(); }
    return new Promise((res) => { let t = 0; const off = this.ticker.add((dt, raw) => { t += raw; const k = Math.min(1, t / secs); e.style.opacity = from + (opacity - from) * (k * k * (3 - 2 * k)); if (k >= 1) { off(); this._coverTween = null; res(); } }); this._coverTween = () => { off(); res(); }; });
  }
  get covered() { return parseFloat(this.coverEl.style.opacity || '0') > 0.98; }
  grade(v) { this.gradeEl.style.opacity = v; }
  /** Additive white wash (0..1) under the captions: engine glare, heat. */
  tint(v, color) { if (color) this.tintEl.style.background = color; this.tintEl.style.opacity = clamp(v, 0, 1); }

  // ───────── rack focus (CSS backdrop blur with a circular mask). x,y,r in fractions of the picture.
  /** inside/outside: blur radius in px for the region inside / outside the circle. */
  focus(o) {
    if (!this.blurOK || !o) { this.blurA.style.opacity = 0; this.blurB.style.opacity = 0; return; }
    const L = this.lay, cx = (o.x ?? 0.5) * L.W, cy = L.picTop + (o.y ?? 0.5) * L.picH, r = (o.r ?? 0.25) * L.picH, soft = (o.soft ?? 0.35) * r;
    const set = (e, px, mask) => { if (px < 0.15) { e.style.opacity = 0; return; } e.style.opacity = 1; const b = `blur(${px.toFixed(2)}px)`; e.style.backdropFilter = b; e.style.webkitBackdropFilter = b; e.style.maskImage = mask; e.style.webkitMaskImage = mask; };
    set(this.blurA, o.inside || 0, `radial-gradient(circle at ${cx.toFixed(1)}px ${cy.toFixed(1)}px,#000 ${Math.max(0, r - soft).toFixed(1)}px,transparent ${r.toFixed(1)}px)`);
    set(this.blurB, o.outside || 0, `radial-gradient(circle at ${cx.toFixed(1)}px ${cy.toFixed(1)}px,transparent ${Math.max(0, r - soft * 0.4).toFixed(1)}px,#000 ${(r + soft).toFixed(1)}px)`);
  }

  // ───────── portraits
  async preloadPortraits(ids) {
    for (const id of ids) { if (id === 'tally' || this.portraits.has(id)) continue; try { const u = await Promise.race([this.ctx.chars.portrait(id, this.ctx.renderer), new Promise((r) => setTimeout(() => r(null), 5000))]); if (u) this.portraits.set(id, u); } catch (_) { /* optional */ } }
  }
  _portrait(node, id) {
    node.innerHTML = ''; node.style.backgroundImage = '';
    if (id === 'tally') { node.innerHTML = '<div class="bot"></div>'; node.style.background = 'radial-gradient(circle at 50% 60%,#1c3446,#0a141e)'; return; }
    node.style.background = '';
    const u = this.portraits.get(id);
    if (u) node.style.backgroundImage = `url(${u})`;
    else if (id) this.ctx.chars.portrait(id, this.ctx.renderer).then((url) => { if (url) { this.portraits.set(id, url); if (this._cap && this._cap.id === id) node.style.backgroundImage = `url(${url})`; } }).catch(() => {});
  }

  // ───────── captions
  /**
   * Show one caption. line: {who: id|{name,title,id}, text, secs, stage}. mode 'film' = compact, timed, never waits for input.
   * Returns a handle; `handle.done` resolves when the caption has gone.
   */
  caption(line, { film = false, advance = false } = {}) {
    this.clearCaption(true);
    const CH = this.ctx.CHARACTERS, def = typeof line.who === 'string' ? (CH[line.who] || { name: line.who }) : (line.who || {});
    const id = typeof line.who === 'string' ? line.who : def.id;
    const e = this.capEl; e.className = 'end-cap' + (film ? ' compact' : '') + (id === 'tally' ? ' tally' : '') + (line.stage ? ' stage' : '');
    e.querySelector('.who b').textContent = def.name || ''; e.querySelector('.who i').textContent = film ? '' : (def.title || '');
    this._portrait(e.querySelector('.port'), id);
    const textEl = e.querySelector('.text'), nextEl = e.querySelector('.next'); textEl.innerHTML = ''; nextEl.className = 'next';
    nextEl.innerHTML = advance ? (this.controls.device === 'touch' ? 'Tap' : `<span class="kbd a">${this.controls.device === 'kb' ? '⏎' : 'A'}</span>`) : '';
    const full = line.text || ''; const secs = line.secs ?? Math.max(2.6, 1.4 + full.length / 17);
    let res; const done = new Promise((r) => { res = r; });
    const cap = this._cap = { id, full, shown: 0, acc: 0, t: 0, secs, advance, textEl, nextEl, res, blip: 0, tally: id === 'tally', film, typed: false };
    cap.done = done; cap.finish = () => { if (this._cap === cap) this.clearCaption(); else res(); };
    void e.offsetWidth; e.classList.add('on');
    return cap;
  }
  clearCaption(instant) { const c = this._cap; this._cap = null; if (c) c.res(); if (!instant || !c) this.capEl.classList.remove('on'); }

  /** Play lines one after another; each auto-advances after its `secs`, or sooner on A / Enter / tap. Skippable through tok. */
  async say(tok, lines, opts = {}) {
    for (const line of [].concat(lines)) {
      tok.check();
      if (line.onShow) { try { line.onShow(); } catch (e) { console.error(e); } }
      const cap = this.caption(line, { advance: true, film: opts.film });
      try { await tok.race(cap.done); } catch (e) { this.clearCaption(); throw e; }
      if (opts.gap) await tok.wait(opts.gap);
    }
    this.clearCaption();
  }

  // ───────── hold to skip
  /** Arm the skip ring. onSkip is called once after a 0.9 s hold (B / Esc, or holding the screen when touchAnywhere). */
  armSkip(onSkip, { label = 'skip', touchAnywhere = true, show = true } = {}) {
    this._skip = { onSkip, touchAnywhere, fired: false }; this._skipHold = 0;
    const d = this.controls.device, e = this.skipEl;
    e.firstElementChild.innerHTML = d === 'touch' ? `Hold to ${esc(label)}` : `Hold <span class="kbd b">${d === 'kb' ? 'Esc' : 'B'}</span> ${esc(label)}`;
    e.classList.toggle('btn-like', d === 'touch' && !touchAnywhere);
    e.classList.toggle('on', !!show);
  }
  disarmSkip() { this._skip = null; this._skipHold = 0; this.skipEl.classList.remove('on', 'btn-like'); this.skipEl.querySelector('.ring').style.setProperty('--p', 0); }

  // ───────── titles
  async title(tok, { kicker = '', title = '', sub = '', cls = '' }, secs = 3.2, { hold = false } = {}) {
    const e = this.titleEl; e.className = 'end-title ' + cls;
    e.innerHTML = `${kicker ? `<small>${esc(kicker)}</small>` : ''}<b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}`;
    void e.offsetWidth; e.classList.add('on');
    try { await tok.wait(secs); } finally { if (!hold) e.classList.remove('on'); }
  }
  hideTitle() { this.titleEl.classList.remove('on'); }

  // ───────── static noise overlay (radio sting)
  staticNoise(v) { this._static = v; this.staticEl.style.opacity = clamp(v, 0, 1); }

  _tick(dt, raw) {
    // caption typewriter + timing
    const c = this._cap;
    if (c) {
      c.t += dt;
      if (c.shown < c.full.length) {
        c.acc += dt * (c.film ? 70 : 46); const n = Math.floor(c.acc);
        if (n > 0) { c.acc -= n; c.shown = Math.min(c.full.length, c.shown + n); c.textEl.innerHTML = fmt(c.full.slice(0, c.shown)); c.blip += n; if (c.blip >= 3) { c.blip = 0; try { this.ctx.audio.sfx(c.tally ? 'ui_move' : 'talk', { volume: c.film ? 0.3 : 0.45 }); } catch (_) { /* ignore */ } } }
        if (c.advance && this.controls.confirm()) { c.shown = c.full.length; c.textEl.innerHTML = fmt(c.full); }
      } else {
        if (!c.typed) { c.typed = true; c.textEl.innerHTML = fmt(c.full); if (c.advance) c.nextEl.classList.add('on'); }
        if (c.t >= c.secs || (c.advance && c.t > 0.35 && this.controls.confirm())) { if (c.advance) { try { this.ctx.audio.sfx('ui_move', { volume: 0.4 }); } catch (_) { /* ignore */ } } c.finish(); }
      }
    }
    // skip ring
    const s = this._skip;
    if (s && !s.fired) {
      const held = this.controls.skipHeld || this._skipTouch.down || (s.touchAnywhere && this.controls.touchHold && performance.now() - (this.controls._downAt || 0) > 260);
      this._skipHold = held ? this._skipHold + raw : Math.max(0, this._skipHold - raw * 2);
      this.skipEl.querySelector('.ring').style.setProperty('--p', Math.min(1, this._skipHold / 0.9));
      if (this._skipHold >= 0.9) { s.fired = true; this.skipEl.classList.remove('on'); try { s.onSkip(); } catch (e) { if (e !== SKIP) console.error(e); } }
    }
    // static noise
    if (this._static > 0.01) this._drawStatic();
  }
  _drawStatic() {
    const cv = this.staticEl; if (cv.width !== 160) { cv.width = 160; cv.height = 90; cv.style.width = '100%'; cv.style.height = '100%'; cv.style.imageRendering = 'pixelated'; }
    const g = cv.getContext('2d'), img = this._sImg || (this._sImg = g.createImageData(160, 90)), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const band = ((i / 640) | 0) % 7 === ((performance.now() / 60) | 0) % 7 ? 60 : 0; const v = (Math.random() * 150 + band) | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    g.putImageData(img, 0, 0);
  }

  // ───────── epilogue cards
  /** card: {ids:[id…] (1 or 2 portraits), name, tag, text, seen:{n,total,keys,isNew}} — resolves when read (secs) or advanced. */
  async epilogue(tok, card) {
    const e = this.epiEl; e.classList.remove('on'); await tok.wait(0.35);
    const two = card.ids && card.ids.length > 1;
    let h = `<div class="head"><div class="port${two ? ' two' : ''}">${two ? card.ids.map(() => '<i></i>').join('') : ''}</div><div><h3>${esc(card.name)}</h3>${card.tag ? `<div class="tag">${esc(card.tag)}</div>` : ''}</div></div>`;
    if (card.text) h += `<p>${fmt(card.text)}</p>`;
    if (card.seen) {
      const s = card.seen;
      h += `<div class="seen"><span>Endings seen: ${s.n} of ${s.total}</span><span class="dots">${s.dots.map((d) => `<i class="${d}"></i>`).join('')}</span></div>${s.more ? `<div class="more">${fmt(s.more)}</div>` : ''}`;
    }
    h += `<div class="next">${this.controls.device === 'touch' ? 'Tap' : `<span class="kbd a">${this.controls.device === 'kb' ? '⏎' : 'A'}</span>`}</div>`;
    e.innerHTML = h;
    const port = e.querySelector('.port');
    if (card.ids && card.ids.length) {
      const nodes = two ? Array.from(port.children) : [port];
      card.ids.forEach((id, i) => { const u = this.portraits.get(id); if (u && nodes[i]) nodes[i].style.backgroundImage = `url(${u})`; });
    } else port.remove();
    void e.offsetWidth; e.classList.add('on');
    const secs = card.secs ?? Math.max(6, 3 + (card.text || '').length / 15); let t = 0;
    const next = e.querySelector('.next');
    try { await tok.until((dt) => { t += dt; if (t > 1.6) next.classList.add('on'); return t > 1.2 && this.controls.confirm(); }, secs); }
    finally { e.classList.remove('on'); }
    await tok.wait(0.5);
  }
  hideEpilogue() { this.epiEl.classList.remove('on'); }

  // ───────── credit roll
  buildCredits() {
    const roll = this.creditsEl.querySelector('.roll'); let h = '';
    for (const c of CREDITS) {
      if (c.title) h += `<div class="cr-title"><b>${esc(c.title)}</b><span>${esc(c.sub || '')}</span></div>`;
      else if (c.gap) h += `<div class="cr-gap" style="height:${c.gap * 2.6}em"></div>`;
      else if (c.h) h += `<div class="cr-h">${esc(c.h)}</div>`;
      else if (c.sting) h += '<div class="cr-sting"></div>';
      else if (c.note) h += `<div class="cr-note${c.strong ? ' strong' : ''}">${esc(c.note)}</div>`;
      else if (c.straight) h += `<div class="cr-straight">${esc(c.straight)}</div>`;
      else if (c.role) h += `<div class="cr${c.big ? ' big' : ''}${c.wide ? ' wide' : ''}"><div class="r">${esc(c.role)}</div><div class="n">${esc(CREDIT_NAME)}</div></div>`;
    }
    roll.innerHTML = h; this._roll = roll; this._rollY = 0;
    return roll;
  }
  /**
   * Scroll the roll from its current position until `stopAt()` (px of roll offset) is reached.
   * opts: {speed px/s base (scaled ×6 while a button is held), onProgress}. Resolves at the stop. Rejects with SKIP if tok is skipped.
   */
  scrollCredits(tok, targetY, { fastMul = 6 } = {}) {
    const roll = this._roll;
    return tok._guard((done) => {
      let v = 0;
      const off = this.ticker.add((dt) => {
        if (tok.skipped) { off(); return; }
        const base = this.lay.H * 0.05; const want = base * (this.controls.fastHeld ? fastMul : 1);
        const left = targetY - this._rollY; const brake = Math.min(1, Math.max(0.12, left / (base * 0.9)));
        v += (want * brake - v) * Math.min(1, dt * 5);
        this._rollY = Math.min(targetY, this._rollY + v * dt);
        roll.style.transform = `translate3d(0,${(-this._rollY).toFixed(2)}px,0)`;
        if (targetY - this._rollY < 0.6) { off(); done(); }
      });
    });
  }
  setCreditsY(y) { this._rollY = y; this._roll.style.transform = `translate3d(0,${(-y).toFixed(2)}px,0)`; }
  /** Roll offset at which `node`'s centre sits at fraction `f` of the view height. */
  creditsOffsetFor(node, f = 0.5) { const view = this.creditsEl.querySelector('.view'); return node.offsetTop + node.offsetHeight / 2 - view.clientHeight * f; }
  showCredits(on) { this.creditsEl.classList.toggle('on', !!on); }
  creditsHint(html) { this.creditsEl.querySelector('.hint').innerHTML = html || ''; }

  // ───────── radio
  radio(on, header = '') {
    this.radioEl.classList.toggle('on', !!on); if (header) this.radioEl.querySelector('.hd span').textContent = header;
    if (on && !this._radioOff) { let t = 0; this._radioLevel = 0.2; this._radioOff = this.ticker.add((dt) => { t += dt; this._wave(t); }); }
    if (!on && this._radioOff) { this._radioOff(); this._radioOff = null; }
  }
  _wave(t) {
    const cv = this.radioEl.querySelector('canvas'), g = cv.getContext('2d'), W = cv.width, H = cv.height, lv = this._radioLevel;
    g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(255,190,100,.9)'; g.lineWidth = 1.6; g.beginPath();
    for (let x = 0; x <= W; x += 3) { const n = (Math.random() - 0.5) * 2, env = 0.35 + 0.65 * Math.abs(Math.sin(x * 0.012 + t * 2.2) * Math.sin(x * 0.05 - t * 5)); const y = H / 2 + n * H * 0.46 * lv * env; if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
  }
  /** Type one transmission line. Resolves after it has been read (secs) or advanced. */
  async radioLine(tok, line) {
    const tx = this.radioEl.querySelector('.tx'); const full = line.text; let shown = 0, acc = 0, t = 0;
    const secs = line.secs ?? 5;
    await tok.until((dt) => {
      t += dt;
      if (shown < full.length) {
        acc += dt * 30 * (0.6 + Math.random() * 0.9); const n = Math.floor(acc);
        if (n > 0) { acc -= n; shown = Math.min(full.length, shown + n); tx.innerHTML = fmt(full.slice(0, shown)) + '<span class="cur"></span>'; this._radioLevel = 0.55 + Math.random() * 0.45; try { this.ctx.audio.sfx('talk', { volume: 0.22, rate: 0.7 }); } catch (_) { /* ignore */ } }
        if (this.controls.confirm()) { shown = full.length; tx.innerHTML = fmt(full); }
        return false;
      }
      this._radioLevel = 0.18 + Math.random() * 0.1;
      if (!line._typed) { line._typed = true; tx.innerHTML = fmt(full); t = Math.min(t, full.length / 30 + 0.2); }
      return t >= secs || (this.controls.confirm());
    }, secs + 8);
  }
}
