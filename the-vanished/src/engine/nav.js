// Menu navigation shared by every screen: controller d-pad/stick, keyboard arrows/WASD, mouse and touch.
// Any element with [data-nav] inside the active context is focusable; A/Enter clicks it; B/Esc calls onBack.
// An element may expose el._cycle(dir) to react to left/right (difficulty, quality, sliders).
export class Nav {
  constructor(input, audio) { this.input = input; this.audio = audio; this.stack = []; this.cooldown = 0; }
  get top() { return this.stack[this.stack.length - 1] || null; }
  get active() { return this.stack.length > 0; }

  /** Activate a context. opts: {onBack(), onStart() (☰ / P), initial: Element|selector, wrap=true} */
  push(root, opts = {}) {
    const ctx = { root, opts, focused: null };
    this.stack.push(ctx);
    root.addEventListener('pointermove', ctx._hover = (e) => { const el = e.target.closest && e.target.closest('[data-nav]'); if (el && root.contains(el) && el !== ctx.focused && e.pointerType === 'mouse') this._focus(ctx, el, true); });
    const init = typeof opts.initial === 'string' ? root.querySelector(opts.initial) : opts.initial;
    this._focus(ctx, init || this._items(ctx)[0] || null, true);
    this.cooldown = 0.18;
    return ctx;
  }
  pop(root) {
    const i = root ? this.stack.findIndex((c) => c.root === root) : this.stack.length - 1;
    if (i < 0) return;
    const [c] = this.stack.splice(i, 1); c.root.removeEventListener('pointermove', c._hover);
    if (c.focused) c.focused.classList.remove('focus');
    this.cooldown = 0.18;
  }
  clear() { while (this.stack.length) this.pop(); }
  /** Re-evaluate focus after the context's DOM was rebuilt. */
  refresh(preferSelector) { const c = this.top; if (!c) return; const items = this._items(c); let el = preferSelector ? c.root.querySelector(preferSelector) : null; if (!el || !items.includes(el)) el = items.includes(c.focused) ? c.focused : items[0]; this._focus(c, el || null, true); }

  _items(c) { return Array.from(c.root.querySelectorAll('[data-nav]')).filter((e) => !e.disabled && !e.classList.contains('off') && e.offsetParent !== null); }
  _focus(c, el, silent) {
    if (c.focused === el) return;
    if (c.focused) c.focused.classList.remove('focus');
    c.focused = el;
    if (el) { el.classList.add('focus'); if (el.scrollIntoView) { try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) { /* ignore */ } } if (!silent) this.audio.sfx('ui_move'); if (c.opts.onFocus) c.opts.onFocus(el); }
  }
  focus(el) { const c = this.top; if (c) this._focus(c, el, true); }

  update(dt) {
    const c = this.top; if (!c) return;
    if (this.cooldown > 0) { this.cooldown -= dt; return; }
    const m = this.input.menu, items = this._items(c);
    if (!items.includes(c.focused)) this._focus(c, items[0] || null, true);
    const dir = m.up ? 'up' : m.down ? 'down' : m.left ? 'left' : m.right ? 'right' : null;
    if (dir && c.focused) {
      if ((dir === 'left' || dir === 'right') && c.focused._cycle) { c.focused._cycle(dir === 'right' ? 1 : -1); this.audio.sfx('ui_move'); return; }
      const next = this._neighbor(items, c.focused, dir, c.opts.wrap !== false);
      if (next) this._focus(c, next, false);
    } else if (dir && items.length) this._focus(c, items[0], false);
    // every press a menu acts on is consumed, so it cannot also pause / jump / dodge in the game this frame
    if (m.confirm && c.focused) { this.audio.sfx('ui_ok'); const f = c.focused; this.input.consume(); f.click(); }
    else if (m.back && c.opts.onBack) { this.audio.sfx('ui_back'); this.input.consume(); c.opts.onBack(); }
    else if (m.start && c.opts.onStart) { this.audio.sfx('ui_back'); this.input.consume(); c.opts.onStart(); }
  }

  _neighbor(items, from, dir, wrap) {
    const a = from.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bs = 1e12;
    for (const el of items) {
      if (el === from) continue;
      const b = el.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
      const dx = bx - ax, dy = by - ay;
      let prim, sec;
      if (dir === 'up') { prim = -dy; sec = Math.abs(dx); } else if (dir === 'down') { prim = dy; sec = Math.abs(dx); }
      else if (dir === 'left') { prim = -dx; sec = Math.abs(dy); } else { prim = dx; sec = Math.abs(dy); }
      if (prim < 4) continue;
      const s = prim + sec * 2.5; if (s < bs) { bs = s; best = el; }
    }
    if (!best && wrap) { // wrap to the far end along the same axis
      let far = null, fs = -1e12;
      for (const el of items) {
        if (el === from) continue; const b = el.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
        const prim = dir === 'up' ? by : dir === 'down' ? -by : dir === 'left' ? bx : -bx; const sec = (dir === 'up' || dir === 'down') ? Math.abs(bx - ax) : Math.abs(by - ay);
        const s = prim - sec * 2.5; if (s > fs) { fs = s; far = el; }
      }
      best = far;
    }
    return best;
  }
}

/** Build a button. opts: {label, sub, value, onClick, cycle(dir), cls, disabled} */
export function button(o) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (o.cls || ''); b.dataset.nav = '';
  if (o.id) b.dataset.id = o.id;
  const render = () => { b.innerHTML = `<span>${o.label}${o.sub ? `<small>${o.sub}</small>` : ''}</span>${b._value !== undefined && b._value !== null ? `<span class="val">${b._value}</span>` : ''}`; };
  b._value = o.value; b.setValue = (v) => { b._value = v; render(); }; b.setLabel = (l, s) => { o.label = l; if (s !== undefined) o.sub = s; render(); };
  render();
  if (o.disabled) b.disabled = true;
  if (o.cycle) { b._cycle = (d) => o.cycle(d, b); b.addEventListener('click', () => o.cycle(1, b)); }
  else if (o.onClick) b.addEventListener('click', (e) => o.onClick(e, b));
  return b;
}
