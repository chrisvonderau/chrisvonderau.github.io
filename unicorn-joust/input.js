/* Unicorn Joust 2 - keyboard, Xbox controllers (Gamepad API), touch and mouse. */
window.UJ = window.UJ || {};
UJ.Input = (() => {
  const keys = new Set(), keyHit = new Set();
  const block = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"]);
  addEventListener("keydown", (e) => {
    if (block.has(e.code)) e.preventDefault();
    if (!e.repeat) keyHit.add(e.code);
    keys.add(e.code);
    api.lastDevice = "keys";
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());

  // ---- Gamepads ----
  const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, BACK: 8, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
  let pads = [], prevPads = [];
  function readPad(gp) {
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5));
    let ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (Math.abs(ax) < 0.22) ax = 0; if (Math.abs(ay) < 0.35) ay = 0;
    let x = ax; if (b(BTN.LEFT)) x = -1; if (b(BTN.RIGHT)) x = 1;
    return {
      gp, x, y: ay,
      flap: b(BTN.A) || b(BTN.B) || b(BTN.RT) || b(BTN.LT) || b(BTN.X),
      a: b(BTN.A), b: b(BTN.B), start: b(BTN.START), back: b(BTN.BACK),
      up: b(BTN.UP) || ay < -0.6, down: b(BTN.DOWN) || ay > 0.6,
      left: b(BTN.LEFT) || ax < -0.6, right: b(BTN.RIGHT) || ax > 0.6,
    };
  }
  function pollPads() {
    prevPads = pads;
    let list = [];
    try { list = navigator.getGamepads ? Array.from(navigator.getGamepads()) : []; } catch (e) { list = []; }
    pads = list.filter((g) => g && g.connected).sort((a, b) => a.index - b.index).map(readPad);
    if (pads.some((p) => p.flap || p.x || p.start || p.up || p.down)) api.lastDevice = "pad";
  }
  const pad = (slot) => pads[slot] || null;
  const padHit = (slot, name) => { const a = pads[slot], b = prevPads.find((p) => a && p.gp.index === a.gp.index); return !!(a && a[name] && !(b && b[name])); };
  const anyPadHit = (name) => pads.some((_, i) => padHit(i, name));

  function rumble(slot, strong = 0.6, weak = 0.4, ms = 140) {
    const p = pads[slot]; if (!p) return;
    const act = p.gp.vibrationActuator;
    try {
      if (act && act.playEffect) act.playEffect("dual-rumble", { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => {});
      else if (p.gp.hapticActuators && p.gp.hapticActuators[0]) p.gp.hapticActuators[0].pulse(strong, ms);
    } catch (e) {}
  }

  // ---- Touch / mouse ----
  const touches = new Map(); // id -> {x,y,sx,sy,t}
  const taps = [];
  let zones = []; // [{id,x,y,r}]
  const down = new Set();
  const cv = () => document.getElementById("game");
  function onStart(e) {
    api.touchMode = true; api.lastDevice = "touch";
    for (const t of e.changedTouches) touches.set(t.identifier, { x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY, t: performance.now() });
    refreshZones(); if (api.onUserGesture) api.onUserGesture(); e.preventDefault();
  }
  function onMove(e) { for (const t of e.changedTouches) { const o = touches.get(t.identifier); if (o) { o.x = t.clientX; o.y = t.clientY; } } refreshZones(); e.preventDefault(); }
  function onEnd(e) {
    for (const t of e.changedTouches) {
      const o = touches.get(t.identifier);
      if (o && Math.hypot(o.x - o.sx, o.y - o.sy) < 24 && performance.now() - o.t < 600) taps.push({ x: o.x, y: o.y });
      touches.delete(t.identifier);
    }
    refreshZones(); e.preventDefault();
  }
  function refreshZones() {
    down.clear();
    for (const t of touches.values()) for (const z of zones) if (Math.hypot(t.x - z.x, t.y - z.y) < z.r * 1.25) down.add(z.id);
  }
  window.addEventListener("load", () => {
    const c = cv();
    c.addEventListener("touchstart", onStart, { passive: false });
    c.addEventListener("touchmove", onMove, { passive: false });
    c.addEventListener("touchend", onEnd, { passive: false });
    c.addEventListener("touchcancel", onEnd, { passive: false });
    c.addEventListener("mousedown", (e) => { if (api.onUserGesture) api.onUserGesture(); taps.push({ x: e.clientX, y: e.clientY }); });
    document.addEventListener("gesturestart", (e) => e.preventDefault());
  });
  addEventListener("keydown", () => api.onUserGesture && api.onUserGesture());

  const api = {
    BTN, touchMode: false, lastDevice: "keys", onUserGesture: null,
    poll() { pollPads(); },
    endStep() { keyHit.clear(); taps.length = 0; },
    key: (c) => keys.has(c), keyHit: (c) => keyHit.has(c),
    pad, padHit, anyPadHit, padCount: () => pads.length, rumble,
    setZones(z) { zones = z; refreshZones(); },
    zoneDown: (id) => down.has(id),
    taps: () => taps,
    nav() {
      const k = (c) => keyHit.has(c);
      return {
        up: k("ArrowUp") || k("KeyW") || anyPadHit("up"),
        down: k("ArrowDown") || k("KeyS") || anyPadHit("down"),
        left: k("ArrowLeft") || k("KeyA") || anyPadHit("left"),
        right: k("ArrowRight") || k("KeyD") || anyPadHit("right"),
        ok: k("Enter") || k("Space") || k("NumpadEnter") || anyPadHit("a"),
        back: k("Escape") || k("Backspace") || anyPadHit("b") || anyPadHit("back"),
        pause: k("KeyP") || k("Escape") || anyPadHit("start"),
        start: anyPadHit("start"),
      };
    },
  };
  return api;
})();
