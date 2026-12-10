/* VGPad v1 - Xbox / standard-mapping gamepad navigation for the game launcher.
   Standalone, no dependencies. ES2017, Safari 15+ and Chrome. */
(function () {
  'use strict';
  if (window.VGPad) return;
  window.VGPad = { version: 1 };

  var doc = document;
  var root = doc.documentElement;

  /* ---------- pure geometry (unit-tested; keep self-contained) ---------- */
  /*PICK-START*/
  // from: rect {left,top,right,bottom}; cands: [{el, rect}]; dir: 'up'|'down'|'left'|'right'
  // Returns the best candidate object or null.
  function pickBest(from, cands, dir) {
    var horiz = dir === 'left' || dir === 'right';
    var sign = dir === 'right' || dir === 'down' ? 1 : -1;
    var fcx = (from.left + from.right) / 2, fcy = (from.top + from.bottom) / 2;
    var best = null, bestScore = Infinity;
    for (var i = 0; i < cands.length; i++) {
      var r = cands[i].rect;
      var cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
      // must lie in the requested direction (centre past centre, and leading edge past ours)
      var centreDelta = horiz ? (cx - fcx) * sign : (cy - fcy) * sign;
      if (centreDelta <= 1) continue;
      var edgePast = horiz
        ? (sign > 0 ? r.right - from.right : from.left - r.left)
        : (sign > 0 ? r.bottom - from.bottom : from.top - r.top);
      if (edgePast <= 0) continue;
      // primary distance: gap between facing edges (0 if they overlap)
      var gap = horiz
        ? (sign > 0 ? r.left - from.right : from.left - r.right)
        : (sign > 0 ? r.top - from.bottom : from.top - r.bottom);
      var primary = Math.max(0, gap);
      // perpendicular overlap / offset
      var overlap = horiz
        ? Math.min(from.bottom, r.bottom) - Math.max(from.top, r.top)
        : Math.min(from.right, r.right) - Math.max(from.left, r.left);
      var perpGap = overlap > 0 ? 0 : -overlap;
      var perpCentre = Math.abs(horiz ? cy - fcy : cx - fcx);
      var score = primary + perpGap * 3 + perpCentre * 0.15 + centreDelta * 0.01 +
        (overlap > 0 ? 0 : 1000);
      if (score < bestScore) { bestScore = score; best = cands[i]; }
    }
    return best;
  }
  /*PICK-END*/

  /* ---------- styles + hint ---------- */
  var css = doc.createElement('style');
  css.textContent = 'html.pad-on [data-nav]:focus{outline:3px solid #fff;outline-offset:4px;' +
    'box-shadow:0 0 0 7px rgba(124,231,255,.55),0 0 34px rgba(124,231,255,.6)}';
  (doc.head || root).appendChild(css);

  var hint = null, hintTimer = 0;
  function ensureHint() {
    if (hint || !doc.body) return hint;
    hint = doc.createElement('div');
    hint.id = 'pad-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = '🎮 D-pad move · A play · B back · X random · LB/RB jump rows · Y search';
    hint.style.cssText = 'position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom, 0px));' +
      'transform:translateX(-50%) translateY(8px);z-index:2147483000;pointer-events:none;' +
      'max-width:calc(100vw - 24px - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px));' +
      'box-sizing:border-box;padding:9px 18px;border-radius:999px;background:rgba(10,12,24,.78);' +
      'color:#fff;font:600 13px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.02em;' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' +
      'border:1px solid rgba(124,231,255,.45);box-shadow:0 6px 24px rgba(0,0,0,.45);' +
      '-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);' +
      'opacity:0;transition:opacity .3s ease,transform .3s ease;';
    doc.body.appendChild(hint);
    return hint;
  }
  function showHint() {
    if (!ensureHint()) return;
    hint.style.opacity = '1';
    hint.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(hintTimer);
    hintTimer = setTimeout(hideHint, 6000);
  }
  function hideHint() {
    if (!hint) return;
    hint.style.opacity = '0';
    hint.style.transform = 'translateX(-50%) translateY(8px)';
  }
  function activity() {
    if (!root.classList.contains('pad-on')) root.classList.add('pad-on');
    showHint();
  }

  /* ---------- DOM helpers ---------- */
  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    if (el.closest('[hidden]')) return false;
    // inside a closed <details>, only its own <summary> (and its contents) is visible
    var node = el.parentElement;
    while (node) {
      if (node.tagName === 'DETAILS' && !node.open) {
        var sum = null;
        for (var c = node.firstElementChild; c; c = c.nextElementSibling) {
          if (c.tagName === 'SUMMARY') { sum = c; break; }
        }
        if (!sum || !(sum === el || sum.contains(el))) return false;
      }
      node = node.parentElement;
    }
    var r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    var cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    return true;
  }
  function navItems(scope) {
    var list = (scope || doc).querySelectorAll('[data-nav]');
    var out = [];
    for (var i = 0; i < list.length; i++) if (isVisible(list[i])) out.push(list[i]);
    return out;
  }
  function current() {
    var a = doc.activeElement;
    if (a && a !== doc.body && a.hasAttribute && a.hasAttribute('data-nav') && isVisible(a)) return a;
    return null;
  }
  function smooth() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }
  function scrollToEl(el) {
    var behavior = smooth();
    var r = el.getBoundingClientRect();
    var track = el.closest('.track');
    if (track && track !== el) {
      var tr = track.getBoundingClientRect();
      var left = track.scrollLeft + (r.left - tr.left) - (tr.width - r.width) / 2;
      try { track.scrollTo({ left: Math.max(0, left), behavior: behavior }); }
      catch (e) { track.scrollLeft = Math.max(0, left); }
    }
    var vh = window.innerHeight || root.clientHeight;
    if (r.top < vh * 0.15 || r.bottom > vh * 0.85) {
      var top = window.pageYOffset + r.top - (vh - r.height) / 2;
      try { window.scrollTo({ top: Math.max(0, top), behavior: behavior }); }
      catch (e2) { window.scrollTo(0, Math.max(0, top)); }
    }
  }
  function focusEl(el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    if (doc.activeElement !== el) {
      el.setAttribute('tabindex', '-1');
      try { el.focus({ preventScroll: true }); } catch (e3) { el.focus(); }
    }
    scrollToEl(el);
  }
  function focusFirst() {
    var items = navItems();
    if (!items.length) return null;
    var vh = window.innerHeight, vw = window.innerWidth;
    var best = null, bt = Infinity, bl = Infinity;
    for (var i = 0; i < items.length; i++) {
      var r = items[i].getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
      if (r.top < bt - 2 || (Math.abs(r.top - bt) <= 2 && r.left < bl)) { best = items[i]; bt = r.top; bl = r.left; }
    }
    best = best || items[0];
    focusEl(best);
    return best;
  }
  function move(dir) {
    var cur = current();
    if (!cur) { focusFirst(); return; }
    var from = cur.getBoundingClientRect();
    var items = navItems(), cands = [];
    for (var i = 0; i < items.length; i++) {
      if (items[i] !== cur) cands.push({ el: items[i], rect: items[i].getBoundingClientRect() });
    }
    var best = pickBest(from, cands, dir);
    if (best) focusEl(best.el);
  }
  function shelfJump(step) {
    var all = doc.querySelectorAll('section.shelf'), shelves = [];
    for (var i = 0; i < all.length; i++) {
      if (isVisible(all[i]) && navItems(all[i]).length) shelves.push(all[i]);
    }
    if (!shelves.length) return;
    var cur = current(), target = null;
    var inShelf = cur && cur.closest('section.shelf');
    var idx = inShelf ? shelves.indexOf(inShelf) : -1;
    if (idx >= 0) {
      target = shelves[idx + step] || null;
    } else {
      var refY = cur ? cur.getBoundingClientRect().top : 0;
      if (step > 0) {
        for (var j = 0; j < shelves.length; j++) {
          if (shelves[j].getBoundingClientRect().top > refY + 1) { target = shelves[j]; break; }
        }
      } else {
        for (var k = shelves.length - 1; k >= 0; k--) {
          if (shelves[k].getBoundingClientRect().top < refY - 1) { target = shelves[k]; break; }
        }
      }
    }
    if (!target) return;
    var items = navItems(target), first = null;
    for (var m = 0; m < items.length; m++) if (items[m].classList.contains('card')) { first = items[m]; break; }
    focusEl(first || items[0]);
  }
  function rumble(pad) {
    try {
      var va = pad && pad.vibrationActuator;
      if (va && typeof va.playEffect === 'function') {
        var p = va.playEffect('dual-rumble', { startDelay: 0, duration: 40, weakMagnitude: 0.25, strongMagnitude: 0.1 });
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) { /* ignore */ }
  }
  function press(el) {
    if (!el) return;
    if (el.tagName === 'SUMMARY' && el.parentElement && el.parentElement.tagName === 'DETAILS') {
      el.parentElement.open = !el.parentElement.open;
    } else {
      el.click();
    }
  }

  /* ---------- actions ---------- */
  function actA(pad) {
    var cur = current();
    if (!cur) { focusFirst(); return; }
    rumble(pad);
    press(cur);
  }
  function actB() {
    var q = doc.getElementById('q');
    var a = doc.activeElement;
    if (q && (a === q || q.value)) {
      q.value = '';
      q.blur();
      q.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    var vault = a && a.closest ? a.closest('details.vault') : null;
    if (vault && vault.open) {
      vault.open = false;
      var s = vault.querySelector('summary');
      if (s) focusEl(s);
      return;
    }
    try { window.scrollTo({ top: 0, behavior: smooth() }); } catch (e) { window.scrollTo(0, 0); }
    var hp = doc.getElementById('hero-play');
    if (hp) { try { hp.focus({ preventScroll: true }); } catch (e2) { hp.focus(); } }
  }
  function actX() { var r = doc.querySelector('[data-random]'); if (r) r.click(); }
  function actY() { var q = doc.getElementById('q'); if (q) focusEl(q); }
  function actStart() { var hp = doc.getElementById('hero-play'); if (hp) hp.click(); }

  /* ---------- polling ---------- */
  var DEAD = 0.5, FIRST = 380, REPEAT = 110;
  var state = {};        // per pad index: {btn:[], dir:'', next:0}
  var running = false, rafId = 0;

  function pads() {
    var list = [];
    try { list = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { list = []; }
    var out = [];
    for (var i = 0; i < list.length && i < 4; i++) if (list[i] && list[i].connected !== false) out.push(list[i]);
    return out;
  }
  function down(pad, i) {
    var b = pad.buttons[i];
    return !!b && (b.pressed || b.value > 0.5);
  }
  function dirOf(pad) {
    if (down(pad, 12)) return 'up';
    if (down(pad, 13)) return 'down';
    if (down(pad, 14)) return 'left';
    if (down(pad, 15)) return 'right';
    var x = pad.axes[0] || 0, y = pad.axes[1] || 0;
    if (Math.abs(x) >= Math.abs(y)) {
      if (x > DEAD) return 'right';
      if (x < -DEAD) return 'left';
    } else {
      if (y > DEAD) return 'down';
      if (y < -DEAD) return 'up';
    }
    return '';
  }
  var ACTIONS = { 0: actA, 1: actB, 2: actX, 3: actY, 4: function () { shelfJump(-1); },
    5: function () { shelfJump(1); }, 9: actStart };

  function frame(now) {
    var list = pads();
    if (!list.length) { stop(); return; }
    now = now || Date.now();
    for (var p = 0; p < list.length; p++) {
      var pad = list[p];
      var st = state[pad.index];
      var nb = pad.buttons.length, cur = [], any = false, i;
      for (i = 0; i < nb; i++) { cur[i] = down(pad, i); if (cur[i]) any = true; }
      var dir = dirOf(pad);
      if (!st) {
        // first sight: adopt current state so the press that woke Safari is not replayed
        state[pad.index] = { btn: cur, dir: dir, next: now + FIRST };
        if (any || dir) activity();
        continue;
      }
      if (any || dir) activity();
      for (var k in ACTIONS) {
        if (cur[k] && !st.btn[k]) ACTIONS[k](pad);
      }
      st.btn = cur;
      if (dir !== st.dir) {
        st.dir = dir;
        if (dir) { move(dir); st.next = now + FIRST; }
      } else if (dir && now >= st.next) {
        move(dir);
        st.next = now + REPEAT;
      }
    }
    rafId = requestAnimationFrame(frame);
  }
  function start() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  window.addEventListener('gamepadconnected', function (e) {
    if (e && e.gamepad) delete state[e.gamepad.index];
    start();
  });
  window.addEventListener('gamepaddisconnected', function (e) {
    if (e && e.gamepad) delete state[e.gamepad.index];
    if (!pads().length) stop();
  });
  if (pads().length) start();

  /* ---------- hand control back to mouse / touch ---------- */
  var lastX = null, lastY = null;
  function off() { root.classList.remove('pad-on'); hideHint(); }
  window.addEventListener('mousemove', function (e) {
    // ignore synthetic moves fired by scrolling (same screen position)
    if (lastX !== null && Math.abs(e.screenX - lastX) + Math.abs(e.screenY - lastY) > 3) {
      if (root.classList.contains('pad-on')) off();
    }
    lastX = e.screenX; lastY = e.screenY;
  }, { passive: true });
  window.addEventListener('touchstart', function () {
    if (root.classList.contains('pad-on')) off();
  }, { passive: true });

  if (doc.body) ensureHint();
  else doc.addEventListener('DOMContentLoaded', ensureHint);
})();
