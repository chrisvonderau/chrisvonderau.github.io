// From Byrnes Pool Hall (Vonderau Games). Attaches to window.BPH.

// Byrnes Pool Hall — physics. Owner: PHYSICS agent.
// Geometry note: BPH.T from config.js is used as-is (checked: cushion quads are convex, jaws converge toward
// the holes, corner throat ~0.104 m, side mouth 0.132 m; no workaround needed).
//
// Model (per ball): 2D motion on the slate, full 3D angular velocity.
//  - Sliding: kinetic cloth friction muSlide on the contact-point slip; exact sliding->rolling transition
//    inside a substep (slip shrinks along a fixed direction at 3.5*mu*g).
//  - Rolling: rolling resistance muRoll, w locked to v. Spin about z decays at spinDecel rad/s^2.
//  - Ball-ball: exact time-of-impact (event-driven inside each substep, so nothing tunnels), restitution eBall,
//    speed-dependent ball-ball friction (Alciatore fit) on the full 3D contact slip -> cut throw, spin throw,
//    and spin transfer.
//  - Cushions: nose height railTopZ (contact above the ball's equator, theta ~17deg), restitution falling with
//    speed, cushion friction on the 3D slip at the nose (english changes the rebound angle, top/draw matter),
//    plus slate friction from the downward component of the cushion impulse. Jaws/points: same, softer.
//  - Pockets: capture when the ball center passes over the hole edge (capR per pocket); jaws can rattle
//    firm off-line shots out.
(function () {
  'use strict';
  var BPH = (window.BPH = window.BPH || {});
  var T = BPH.T, R = T.R, R2 = R * R, D = 2 * R, D2 = D * D;
  var g = 9.81;
  var HX = T.hx, HY = T.hy;

  var K = {
    H: 1 / 240,          // max substep (s); collisions are exact inside it
    muSlide: 0.2,        // ball-cloth sliding friction
    muRoll: 0.009,       // rolling resistance
    spinDecel: 10.0,     // rad/s^2 decay of z spin (contact patch)
    eBall: 0.96,         // ball-ball restitution
    muBallA: 0.00995, muBallB: 0.108, muBallC: 1.088,   // ball-ball friction mu(slip) = A + B exp(-C slip)
    eCushMax: 0.87, eCushSlope: 0.035, eCushMin: 0.64,   // cushion restitution vs normal speed
    muCush: 0.18,        // cushion rubber friction
    muCushSpin: 0.08,    // extra cushion grip from side spin (reverse english shortens the angle)
    eJaw: 0.58, muJaw: 0.22,  // pocket facings / points (leather, deader)
    vStop: 0.006,        // rolling balls below this stop
    squirt: 0.022,       // rad of cue-ball deflection at full side english
    sinkTime: 0.35,
    capCorner: 0.056,    // capture radius about the hole center (hole r = 0.058)
    capSide: 0.058
  };
  var sinT = (T.railTopZ - R) / R, cosT = Math.sqrt(1 - sinT * sinT);

  // ---------- geometry precompute ----------
  var EDGES = [], VERTS = [], CBOX = [];
  (function () {
    T.cushions.forEach(function (poly, ci) {
      var cx = 0, cy = 0, i;
      for (i = 0; i < 4; i++) { cx += poly[i].x / 4; cy += poly[i].y / 4; }
      var segs = [[poly[0], poly[1], false], [poly[0], poly[3], true], [poly[1], poly[2], true]];
      var ids = [];
      segs.forEach(function (s) {
        var a = s[0], b = s[1], dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy);
        var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
        var mx = (a.x + b.x) / 2 - cx, my = (a.y + b.y) / 2 - cy;
        if (mx * nx + my * ny < 0) { nx = -nx; ny = -ny; }
        ids.push(EDGES.length);
        EDGES.push({ ax: a.x, ay: a.y, ux: ux, uy: uy, len: len, nx: nx, ny: ny, jaw: s[2], ci: ci });
      });
      var vids = [];
      for (i = 0; i < 4; i++) { vids.push(VERTS.length); VERTS.push({ x: poly[i].x, y: poly[i].y, ci: ci }); }
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (i = 0; i < 4; i++) { x0 = Math.min(x0, poly[i].x); x1 = Math.max(x1, poly[i].x); y0 = Math.min(y0, poly[i].y); y1 = Math.max(y1, poly[i].y); }
      CBOX.push({ x0: x0, x1: x1, y0: y0, y1: y1, edges: ids, verts: vids });
    });
  })();
  var POCK = T.pockets.map(function (p) {
    var cap = p.type === 'side' ? K.capSide : K.capCorner;
    return { id: p.id, x: p.x, y: p.y, cap: cap, cap2: cap * cap, type: p.type, mx: p.mouth.x, my: p.mouth.y };
  });

  // ---------- balls ----------
  function randQuat(rng) {
    rng = rng || Math.random;
    var u1 = rng(), u2 = rng(), u3 = rng();
    var a = Math.sqrt(1 - u1), b = Math.sqrt(u1);
    return [a * Math.sin(2 * Math.PI * u2), a * Math.cos(2 * Math.PI * u2), b * Math.sin(2 * Math.PI * u3), b * Math.cos(2 * Math.PI * u3)];
  }
  function makeBall(id) {
    return { id: id, x: 0, y: 0, vx: 0, vy: 0, w: { x: 0, y: 0, z: 0 }, q: randQuat(), onTable: true, pocketed: false, pocketId: -1, sink: 0 };
  }
  function createBalls() {
    var b = [];
    for (var i = 0; i < 16; i++) b.push(makeBall(i));
    rack(b);
    return b;
  }
  function resetBall(b, x, y) {
    b.x = x; b.y = y; b.vx = 0; b.vy = 0; b.w.x = 0; b.w.y = 0; b.w.z = 0;
    b.onTable = true; b.pocketed = false; b.pocketId = -1; b.sink = 0;
  }
  function rack(balls, rng) {
    rng = rng || Math.random;
    var gap = 0.0002, d = D + gap, rowDx = d * Math.sqrt(3) / 2;
    var solids = [1, 2, 3, 4, 5, 6, 7], stripes = [9, 10, 11, 12, 13, 14, 15];
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    shuffle(solids); shuffle(stripes);
    var cs = solids.pop(), cst = stripes.pop();
    var rest = shuffle(solids.concat(stripes));
    var slots = [];
    for (var r = 0; r < 5; r++) for (var j = 0; j <= r; j++) slots.push({ r: r, j: j });
    var order = [];
    for (var o = 0; o < 15; o++) order.push(null);
    order[4] = 8;                                   // middle of row 3 (slots: 0 | 1 2 | 3 4 5 | ...)
    var flip = rng() < 0.5;
    order[10] = flip ? cs : cst; order[14] = flip ? cst : cs;   // back corners: one of each
    var k = 0;
    for (var i = 0; i < order.length; i++) if (order[i] == null) order[i] = rest[k++];
    for (i = 0; i < slots.length; i++) {
      var s = slots[i], b = balls[order[i]];
      var jx = (rng() - 0.5) * 0.00006, jy = (rng() - 0.5) * 0.00006;
      resetBall(b, T.footX + s.r * rowDx + jx, (s.j - s.r / 2) * d + jy);
      b.q = randQuat(rng);
    }
    resetBall(balls[0], T.headX, 0);
    balls[0].q = randQuat(rng);
  }
  function clone(balls) {
    var out = new Array(balls.length);
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      out[i] = { id: b.id, x: b.x, y: b.y, vx: b.vx, vy: b.vy, w: { x: b.w.x, y: b.w.y, z: b.w.z },
        q: b.q ? b.q.slice() : [1, 0, 0, 0], onTable: b.onTable, pocketed: b.pocketed, pocketId: b.pocketId, sink: b.sink };
    }
    return out;
  }

  function powerToSpeed(p) { p = Math.max(0, Math.min(1, p)); return 0.35 + 8.6 * Math.pow(p, 1.5); }
  function speedToPower(v) { var x = (v - 0.35) / 8.6; if (x <= 0) return 0; return Math.min(1, Math.pow(x, 2 / 3)); }

  // ---------- cue strike ----------
  function strike(balls, angle, speed, spinX, spinY) {
    var c = balls[0];
    if (!c || !c.onTable) return;
    spinX = +spinX || 0; spinY = +spinY || 0; speed = Math.max(0, Math.min(T.maxSpeed + 0.5, +speed || 0));
    var m = Math.sqrt(spinX * spinX + spinY * spinY);
    if (m > 1) { spinX /= m; spinY /= m; }
    if (!isFinite(angle)) angle = 0;
    // Handedness (screen mirror, per lead): the shooter's RIGHT when aiming along `angle` is world (-sin a, cos a).
    // spinX > 0 = tip hit on that side. Squirt pushes the cue ball away from the english side.
    var a = angle - K.squirt * spinX;
    var dx = Math.cos(a), dy = Math.sin(a);
    c.vx = speed * dx; c.vy = speed * dy;
    var ox = spinX * 0.5 * R, oy = spinY * 0.5 * R;   // tip offset (right = (-sin a, cos a), up)
    var k = 2.5 * speed / R2;                         // w = r x J / I
    var lx = -Math.sin(angle), ly = Math.cos(angle);  // horizontal axis for top/draw spin (w = k*oy*(this))
    c.w.x = k * oy * lx; c.w.y = k * oy * ly; c.w.z = -k * ox;   // r x J for an offset on the (-sin,cos) side
  }

  // ---------- per-ball cloth friction over h ----------
  function friction(b, h) {
    var w = b.w, vx = b.vx, vy = b.vy;
    if (w.z !== 0) { var dz = K.spinDecel * h; if (w.z > dz) w.z -= dz; else if (w.z < -dz) w.z += dz; else w.z = 0; }
    var ux = vx - R * w.y, uy = vy + R * w.x;
    var us = Math.sqrt(ux * ux + uy * uy);
    var tRoll = h;
    if (us > 1e-7) {
      var a = K.muSlide * g;
      var tSlide = us / (3.5 * a);
      if (tSlide < h) {
        var dv0 = a * tSlide;
        vx -= ux / us * dv0; vy -= uy / us * dv0;
        w.x = -vy / R; w.y = vx / R;                // exact natural roll
        tRoll = h - tSlide;
      } else {
        var dv = a * h, ex = ux / us, ey = uy / us;
        vx -= ex * dv; vy -= ey * dv;
        w.x -= 2.5 * dv * ey / R; w.y += 2.5 * dv * ex / R;
        tRoll = 0;
      }
    }
    if (tRoll > 0) {
      var sp = Math.sqrt(vx * vx + vy * vy);
      if (sp > 0) {
        var dec = K.muRoll * g * tRoll;
        if (sp <= dec || sp < K.vStop) { vx = 0; vy = 0; }
        else { var f = (sp - dec) / sp; vx *= f; vy *= f; }
      }
      w.x = -vy / R; w.y = vx / R;
    }
    // HUSTLER: Sterling Voss's weighted cue ball walks left, only when it rolls slowly.
    if (K.drift && b.id === 0) {
      var ds = Math.sqrt(vx * vx + vy * vy);
      if (ds > 0.02 && ds < 1.8) { var th = -K.drift * ds * h * (1 - ds / 1.8), co = Math.cos(th), si = Math.sin(th), nx0 = vx * co - vy * si; vy = vx * si + vy * co; vx = nx0; }
    }
    b.vx = vx; b.vy = vy;
  }

  // ---------- collision responses ----------
  function ballBall(A, B, events) {
    var dx = B.x - A.x, dy = B.y - A.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d < 1e-9) { dx = 1; dy = 0; d = 1; }
    var nx = dx / d, ny = dy / d;
    var vn = (A.vx - B.vx) * nx + (A.vy - B.vy) * ny;
    if (vn <= 0) return;
    var Jn = (1 + K.eBall) / 2 * vn;
    A.vx -= Jn * nx; A.vy -= Jn * ny; B.vx += Jn * nx; B.vy += Jn * ny;
    // contact slip (A's contact point relative to B's), rA = R n, rB = -R n
    var wa = A.w, wb = B.w;
    var sx = (A.vx - B.vx) + (-wa.z * R * ny) - (wb.z * R * ny);
    var sy = (A.vy - B.vy) + (wa.z * R * nx) - (-wb.z * R * nx);
    var sz = R * (wa.x * ny - wa.y * nx) + R * (wb.x * ny - wb.y * nx);
    var sn = sx * nx + sy * ny; sx -= sn * nx; sy -= sn * ny;      // tangential only
    var s = Math.sqrt(sx * sx + sy * sy + sz * sz);
    if (s > 1e-7) {
      var mu = K.muBallA + K.muBallB * Math.exp(-K.muBallC * s);
      var jt = Math.min(mu * Jn, s / 7);
      var ex = -sx / s * jt, ey = -sy / s * jt, ez = -sz / s * jt;   // impulse on A (per unit mass)
      A.vx += ex; A.vy += ey; B.vx -= ex; B.vy -= ey;
      // dw = r x J * 2.5/R^2 ; rA = R n ; for B: rB x (-J) = rA x J -> same dw
      var k = 2.5 / R;
      var dwx = k * (ny * ez), dwy = k * (-nx * ez), dwz = k * (nx * ey - ny * ex);
      wa.x += dwx; wa.y += dwy; wa.z += dwz; wb.x += dwx; wb.y += dwy; wb.z += dwz;
    }
    if (events) events.push({ t: 'ball', a: A.id, b: B.id, v: vn });
  }

  // ---------- clustered (frozen / racked) collisions ----------
  // When a hit lands on a group of touching balls (the rack, frozen combos) the impulse really travels through
  // the group as a compression wave. Pairwise hard-sphere resolution channels all the energy down one line, so
  // instead we run a tiny Hertz-contact simulation of just that group (normal forces only), then keep the
  // resulting velocities at the original positions. This is what makes the break spread like a real one.
  var CL_GAP = 0.0012, CL_K = 4.5e8, CL_M = 0.17, CL_DT = 4e-6;
  var cl = [], clx = new Float64Array(16), cly = new Float64Array(16), clvx = new Float64Array(16), clvy = new Float64Array(16);
  var clHit = new Float64Array(256);
  function clusterCollide(balls, A, B, events) {
    cl.length = 0; cl.push(A, B);
    var lim = (D + CL_GAP) * (D + CL_GAP);
    for (var s = 0; s < cl.length; s++) {
      var c = cl[s];
      for (var i = 0; i < balls.length; i++) {
        var o = balls[i];
        if (!o.onTable || cl.indexOf(o) >= 0) continue;
        var dx = o.x - c.x, dy = o.y - c.y;
        if (dx * dx + dy * dy < lim) cl.push(o);
      }
    }
    if (cl.length <= 2) return false;
    var n = cl.length, k, j;
    var vImp = ((A.vx - B.vx) * (B.x - A.x) + (A.vy - B.vy) * (B.y - A.y)) / D;
    if (vImp < 0.4) return false;     // gentle touches: pairwise is fine and far cheaper
    for (k = 0; k < n; k++) { clx[k] = cl[k].x; cly[k] = cl[k].y; clvx[k] = cl[k].vx; clvy[k] = cl[k].vy; }
    for (k = 0; k < n * n; k++) clHit[k] = 0;
    var vRef = Math.max(0.3, vImp);
    var alpha = 1.5 * (1 - K.eBall) / vRef;
    var steps = 0, quiet = 0;
    while (steps < 3000) {
      steps++;
      var anyContact = false;
      for (k = 0; k < n; k++) {
        for (j = k + 1; j < n; j++) {
          var ddx = clx[j] - clx[k], ddy = cly[j] - cly[k], d2 = ddx * ddx + ddy * ddy;
          if (d2 >= D2) continue;
          var d = Math.sqrt(d2), nx = ddx / d, ny = ddy / d, del = D - d;
          var closing = (clvx[k] - clvx[j]) * nx + (clvy[k] - clvy[j]) * ny;
          if (clHit[k * n + j] === 0) clHit[k * n + j] = Math.max(1e-4, closing);
          var F = CL_K * del * Math.sqrt(del) * (1 + alpha * closing);
          if (F <= 0) continue;
          anyContact = true;
          var a = F / CL_M * CL_DT;
          clvx[k] -= a * nx; clvy[k] -= a * ny; clvx[j] += a * nx; clvy[j] += a * ny;
        }
      }
      for (k = 0; k < n; k++) { clx[k] += clvx[k] * CL_DT; cly[k] += clvy[k] * CL_DT; }
      if (anyContact) { quiet = 0; continue; }
      if (++quiet % 8 !== 0) continue;
      // done when no pair in the group is closing while (nearly) touching
      var pending = false;
      for (k = 0; k < n && !pending; k++) for (j = k + 1; j < n; j++) {
        var ex = clx[j] - clx[k], ey = cly[j] - cly[k], e2 = ex * ex + ey * ey;
        if (e2 > lim) continue;
        var el = Math.sqrt(e2), cv = -((clvx[j] - clvx[k]) * ex + (clvy[j] - clvy[k]) * ey) / el;
        // still closing and about to touch within ~0.3 ms: keep going; slower approaches go back to the event loop
        if (cv > 0 && el - D < cv * 3e-4 + 1e-6) { pending = true; break; }
      }
      if (!pending) break;
    }
    for (k = 0; k < n; k++) { cl[k].vx = clvx[k]; cl[k].vy = clvy[k]; }
    if (events) for (k = 0; k < n; k++) for (j = k + 1; j < n; j++) if (clHit[k * n + j] > 0) events.push({ t: 'ball', a: cl[k].id, b: cl[j].id, v: clHit[k * n + j] });
    return true;
  }

  function cushionHit(b, nx, ny, jaw, events) {
    var vn = -(b.vx * nx + b.vy * ny);
    if (vn <= 0) return;
    var e = jaw ? K.eJaw : Math.max(K.eCushMin, Math.min(K.eCushMax, K.eCushMax - K.eCushSlope * (vn - 0.5)));
    var mu = jaw ? K.muJaw : K.muCush;
    // side spin drags harder on the rubber while the cushion is compressed (single-impulse models undersell
    // reverse english); grows with how much the spin outruns the approach speed, capped within real-table range
    if (!jaw && b.w.z) mu += K.muCushSpin * Math.min(1, Math.abs(b.w.z) * R / (vn + 0.5));
    var Ph = (1 + e) * vn;
    b.vx += Ph * nx; b.vy += Ph * ny;
    var Jn = Ph / cosT;
    var w = b.w;
    // contact point rc = R*(-n cosT + z sinT)
    var rx = -nx * cosT * R, ry = -ny * cosT * R, rz = sinT * R;
    // slip = v + w x rc
    var sx = b.vx + (w.y * rz - w.z * ry);
    var sy = b.vy + (w.z * rx - w.x * rz);
    var sz = (w.x * ry - w.y * rx);
    var rn = (sx * rx + sy * ry + sz * rz) / R2;             // remove radial component
    sx -= rn * rx; sy -= rn * ry; sz -= rn * rz;
    var s = Math.sqrt(sx * sx + sy * sy + sz * sz);
    var k = 2.5 / R2;
    if (s > 1e-7) {
      var jt = Math.min(mu * Jn, s / 3.5);
      var jx = -sx / s * jt, jy = -sy / s * jt, jz = -sz / s * jt;
      b.vx += jx; b.vy += jy;
      w.x += k * (ry * jz - rz * jy); w.y += k * (rz * jx - rx * jz); w.z += k * (rx * jy - ry * jx);
    }
    // slate friction from the downward part of the cushion impulse
    var N = Jn * sinT;
    var ux = b.vx - R * w.y, uy = b.vy + R * w.x, us = Math.sqrt(ux * ux + uy * uy);
    if (us > 1e-7) {
      var j2 = Math.min(K.muSlide * N, us / 3.5);
      var fx = -ux / us * j2, fy = -uy / us * j2;
      b.vx += fx; b.vy += fy;
      w.x += 2.5 * fy / R; w.y -= 2.5 * fx / R;
    }
    // never leave it heading into the cushion
    var vn2 = b.vx * nx + b.vy * ny;
    if (vn2 < 0) { b.vx -= vn2 * nx; b.vy -= vn2 * ny; }
    if (events) events.push({ t: 'cushion', jaw:!!jaw, a: b.id, v: vn });
  }

  // ---------- event-driven motion inside a substep ----------
  var evT, evKind, evI, evJ;
  var movingFlags = new Uint8Array(32);
  function findEvent(balls, tMax) {
    evT = tMax; evKind = 0;
    var n = balls.length, i, j;
    for (i = 0; i < n; i++) {
      var b = balls[i];
      movingFlags[i] = (b.onTable && (b.vx !== 0 || b.vy !== 0)) ? 1 : 0;
    }
    for (i = 0; i < n; i++) {
      var bi = balls[i];
      if (!bi.onTable) continue;
      var mi = movingFlags[i];
      if (mi) cushionTOI(bi, i);
      for (j = i + 1; j < n; j++) {
        if (!mi && !movingFlags[j]) continue;
        var bj = balls[j];
        if (!bj.onTable) continue;
        var dx = bj.x - bi.x, dy = bj.y - bi.y, dvx = bj.vx - bi.vx, dvy = bj.vy - bi.vy;
        var bb = dx * dvx + dy * dvy;
        if (bb >= 0) continue;
        var c = dx * dx + dy * dy - D2;
        var t;
        if (c <= 0) t = 0;
        else {
          var a = dvx * dvx + dvy * dvy;
          // reach test: closing distance within the window?
          var reach = evT * Math.sqrt(a);
          var gapd = Math.sqrt(c + D2) - D;
          if (gapd > reach) continue;
          var disc = bb * bb - a * c;
          if (disc < 0) continue;
          t = (-bb - Math.sqrt(disc)) / a;
          if (t < 0) t = 0;
        }
        if (t < evT) { evT = t; evKind = 1; evI = i; evJ = j; }
      }
    }
  }
  function cushionTOI(b, i) {
    var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    var reach = sp * evT + R + 0.002;
    if (b.x > -HX + reach && b.x < HX - reach && b.y > -HY + reach && b.y < HY - reach) return;
    for (var c = 0; c < CBOX.length; c++) {
      var bx = CBOX[c];
      if (b.x < bx.x0 - reach || b.x > bx.x1 + reach || b.y < bx.y0 - reach || b.y > bx.y1 + reach) continue;
      var k, t;
      for (k = 0; k < 3; k++) {
        var e = EDGES[bx.edges[k]];
        var vn = b.vx * e.nx + b.vy * e.ny;
        if (vn >= 0) continue;
        var s = (b.x - e.ax) * e.nx + (b.y - e.ay) * e.ny;
        if (s < 0.4 * R) continue;
        t = (s - R) / -vn;
        if (t < 0) t = 0;
        if (t >= evT) continue;
        var px = b.x + b.vx * t - e.ax, py = b.y + b.vy * t - e.ay;
        var al = px * e.ux + py * e.uy;
        if (al < 0 || al > e.len) continue;
        evT = t; evKind = 2; evI = i; evJ = bx.edges[k];
      }
      for (k = 0; k < 4; k++) {
        var v = VERTS[bx.verts[k]];
        var dx = b.x - v.x, dy = b.y - v.y;
        var bb = dx * b.vx + dy * b.vy;
        if (bb >= 0) continue;
        var cc = dx * dx + dy * dy - R2;
        if (cc <= 0) t = 0;
        else {
          var a = b.vx * b.vx + b.vy * b.vy;
          var disc = bb * bb - a * cc;
          if (disc < 0) continue;
          t = (-bb - Math.sqrt(disc)) / a;
          if (t < 0) t = 0;
        }
        if (t < evT) { evT = t; evKind = 3; evI = i; evJ = bx.verts[k]; }
      }
    }
  }
  function advance(balls, t, events) {
    if (t <= 0) return;
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      if (!b.onTable || (b.vx === 0 && b.vy === 0)) continue;
      b.x += b.vx * t; b.y += b.vy * t;
      if (b.x < -HX + 0.075 || b.x > HX - 0.075 || b.y < -HY + 0.075 || b.y > HY - 0.075) capture(b, events);
    }
  }
  function capture(b, events) {
    for (var p = 0; p < 6; p++) {
      var P = POCK[p], dx = b.x - P.x, dy = b.y - P.y;
      if (dx * dx + dy * dy < P.cap2) {
        var v = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
        b.onTable = false; b.pocketed = true; b.pocketId = p; b.sink = 0;
        b.vx = 0; b.vy = 0;
        if (events) events.push({ t: 'pocket', a: b.id, p: p, v: v });
        return true;
      }
    }
    return false;
  }

  function validSpot(x, y) {
    return x >= -HX + R - 1e-6 && x <= HX - R + 1e-6 && y >= -HY + R - 1e-6 && y <= HY - R + 1e-6;
  }
  function nearPocket(x, y, extra) {
    for (var p = 0; p < 6; p++) { var dx = x - POCK[p].x, dy = y - POCK[p].y; if (dx * dx + dy * dy < (0.058 + extra) * (0.058 + extra)) return p; }
    return -1;
  }
  function freeSpot(balls, x, y, self) {
    x = Math.max(-HX + R + 0.001, Math.min(HX - R - 0.001, x));
    y = Math.max(-HY + R + 0.001, Math.min(HY - R - 0.001, y));
    for (var ring = 0; ring < 40; ring++) {
      var rr = ring * R * 0.6, steps = ring === 0 ? 1 : 8 + ring * 2;
      for (var s = 0; s < steps; s++) {
        var a = s / steps * Math.PI * 2;
        var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
        if (!validSpot(px, py) || nearPocket(px, py, 0.01) >= 0) continue;
        var ok = true;
        for (var i = 0; i < balls.length; i++) {
          var o = balls[i]; if (o === self || !o.onTable) continue;
          var dx = o.x - px, dy = o.y - py; if (dx * dx + dy * dy < D2 + 1e-6) { ok = false; break; }
        }
        if (ok) return { x: px, y: py };
      }
    }
    return { x: x, y: y };
  }

  function sanitize(balls, events) {
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      if (!(isFinite(b.x) && isFinite(b.y) && isFinite(b.vx) && isFinite(b.vy) && isFinite(b.w.x) && isFinite(b.w.y) && isFinite(b.w.z))) {
        var fx = isFinite(b.x) ? b.x : T.footX, fy = isFinite(b.y) ? b.y : 0;
        b.vx = b.vy = 0; b.w.x = b.w.y = b.w.z = 0;
        if (b.onTable) { var s0 = freeSpot(balls, fx, fy, b); b.x = s0.x; b.y = s0.y; }
        else { b.x = fx; b.y = fy; }
      }
      if (!b.onTable) continue;
      if (!validSpot(b.x, b.y)) {
        // allowed only inside a pocket mouth region
        if (nearPocket(b.x, b.y, 0.05) >= 0 && Math.abs(b.x) < HX + 0.07 && Math.abs(b.y) < HY + 0.07) continue;
        if (capture(b, events)) continue;
        var s = freeSpot(balls, b.x, b.y, b);
        b.x = s.x; b.y = s.y; b.vx *= -0.3; b.vy *= -0.3;
      }
    }
  }
  function separate(balls) {
    // safety net only: resolve residual overlaps (should not happen with exact TOI)
    for (var i = 0; i < balls.length; i++) {
      var a = balls[i]; if (!a.onTable) continue;
      for (var j = i + 1; j < balls.length; j++) {
        var b = balls[j]; if (!b.onTable) continue;
        var dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 < D2 - 1e-9) {
          var d = Math.sqrt(d2) || 1e-6, push = (D - d) / 2 + 1e-7;
          if (d2 === 0) { dx = 1; dy = 0; d = 1; }
          a.x -= dx / d * push; a.y -= dy / d * push; b.x += dx / d * push; b.y += dy / d * push;
        }
      }
    }
  }

  function integrateQuat(b, h) {
    var w = b.w, wl = Math.sqrt(w.x * w.x + w.y * w.y + w.z * w.z);
    if (wl < 1e-6) return;
    var half = 0.5 * wl * h, s = Math.sin(half) / wl, c = Math.cos(half);
    var ax = w.x * s, ay = w.y * s, az = w.z * s, q = b.q;
    var qw = q[0], qx = q[1], qy = q[2], qz = q[3];
    // dq (x) q
    var nw = c * qw - ax * qx - ay * qy - az * qz;
    var nx = c * qx + ax * qw + ay * qz - az * qy;
    var ny = c * qy - ax * qz + ay * qw + az * qx;
    var nz = c * qz + ax * qy - ay * qx + az * qw;
    var l = Math.sqrt(nw * nw + nx * nx + ny * ny + nz * nz) || 1;
    q[0] = nw / l; q[1] = nx / l; q[2] = ny / l; q[3] = nz / l;
  }

  var MAXITER = 400;
  function substep(balls, h, events, quat) {
    var i, b, any = false;
    for (i = 0; i < balls.length; i++) {
      b = balls[i];
      if (b.onTable) {
        if (b.vx !== 0 || b.vy !== 0 || b.w.x !== 0 || b.w.y !== 0 || b.w.z !== 0) { friction(b, h); any = true; }
      } else if (b.pocketed && b.sink < 1) {
        var P = POCK[b.pocketId] || POCK[0];
        b.sink = Math.min(1, b.sink + h / K.sinkTime);
        var f = Math.min(1, h * 14);
        b.x += (P.x - b.x) * f; b.y += (P.y - b.y) * f;
      }
    }
    if (!any) return;
    var left = h, iter = 0;
    while (left > 0) {
      findEvent(balls, left);
      if (evKind === 0 || iter++ > MAXITER) { advance(balls, left, events); break; }
      advance(balls, evT, events);
      left -= evT;
      if (evKind === 1) {
        var A = balls[evI], B = balls[evJ];
        if (A.onTable && B.onTable && !clusterCollide(balls, A, B, events)) ballBall(A, B, events);
      } else if (evKind === 2) {
        var e = EDGES[evJ]; b = balls[evI];
        if (b.onTable) cushionHit(b, e.nx, e.ny, e.jaw, events);
      } else {
        var v = VERTS[evJ]; b = balls[evI];
        if (b.onTable) {
          var dx = b.x - v.x, dy = b.y - v.y, dl = Math.sqrt(dx * dx + dy * dy) || 1;
          cushionHit(b, dx / dl, dy / dl, true, events);
        }
      }
    }
    if (iter > MAXITER) separate(balls);
    sanitize(balls, events);
    if (quat) for (i = 0; i < balls.length; i++) { b = balls[i]; if (b.onTable && b.q) integrateQuat(b, h); }
  }

  function stepInternal(balls, dt, events, quat) {
    if (!(dt > 0)) return;
    if (dt > 0.1) dt = 0.1;
    var n = Math.ceil(dt / K.H - 1e-9), h = dt / n;
    for (var s = 0; s < n; s++) substep(balls, h, events, quat);
  }
  function step(balls, dt) {
    var events = [];
    stepInternal(balls, dt, events, true);
    return events;
  }
  function isMoving(balls) {
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      if (b.onTable) { if (b.vx !== 0 || b.vy !== 0 || Math.abs(b.w.x) > 1e-6 || Math.abs(b.w.y) > 1e-6) return true; }
      else if (b.pocketed && b.sink < 1) return true;
    }
    return false;
  }
  function isRolling(balls) {
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      if (b.onTable && (b.vx !== 0 || b.vy !== 0 || Math.abs(b.w.x) > 1e-6 || Math.abs(b.w.y) > 1e-6)) return true;
    }
    return false;
  }

  // ---------- shot tracker (same logic main uses) ----------
  function shotTracker() {
    var tr = { firstHit: -1, pocketed: [], pocketOf: {}, cuePocketed: false, railAfterContact: false, objRails: 0, _rail: {} };
    tr.feed = function (evs) {
      for (var i = 0; i < evs.length; i++) {
        var e = evs[i];
        if (e.t === 'ball') { if (tr.firstHit < 0 && (e.a === 0 || e.b === 0)) tr.firstHit = e.a === 0 ? e.b : e.a; }
        else if (e.t === 'cushion') {
          if (tr.firstHit >= 0) tr.railAfterContact = true;
          if (e.a !== 0 && !tr._rail[e.a]) { tr._rail[e.a] = 1; tr.objRails++; }
        } else if (e.t === 'pocket') {
          if (e.a === 0) tr.cuePocketed = true; else { tr.pocketed.push(e.a); tr.pocketOf[e.a] = e.p; }
        }
      }
    };
    return tr;
  }

  function simulate(balls, angle, speed, spinX, spinY, maxT) {
    var c = clone(balls);
    strike(c, angle, speed, spinX, spinY);
    var tr = shotTracker(), t = 0, ev = [];
    maxT = maxT || 15;
    while (t < maxT) {
      ev.length = 0;
      stepInternal(c, 0.1, ev, false);
      tr.feed(ev);
      t += 0.1;
      if (!isRolling(c)) break;
    }
    for (var i = 0; i < c.length; i++) if (c[i].pocketed) { c[i].sink = 1; var P = POCK[c[i].pocketId]; if (P) { c[i].x = P.x; c[i].y = P.y; } }
    return { firstHit: tr.firstHit, pocketed: tr.pocketed, pocketOf: tr.pocketOf, cuePocketed: tr.cuePocketed,
      railAfterContact: tr.railAfterContact, objRails: tr.objRails, balls: c, time: t };
  }

  // ---------- ray casting for preview / AI ----------
  function rayBall(px, py, dx, dy, bx, by, rad) {
    var ox = bx - px, oy = by - py, tc = ox * dx + oy * dy;
    if (tc <= 0) return Infinity;
    var d2 = ox * ox + oy * oy - tc * tc, r2 = rad * rad;
    if (d2 > r2) return Infinity;
    var t = tc - Math.sqrt(r2 - d2);
    return t < 0 ? 0 : t;
  }
  var rayN = { x: 0, y: 0 };
  function rayCushion(px, py, dx, dy) {
    var best = Infinity;
    for (var i = 0; i < EDGES.length; i++) {
      var e = EDGES[i], vn = dx * e.nx + dy * e.ny;
      if (vn >= 0) continue;
      var s = (px - e.ax) * e.nx + (py - e.ay) * e.ny;
      if (s < 0.4 * R) continue;
      var t = (s - R) / -vn; if (t < 0) t = 0;
      if (t >= best) continue;
      var al = (px + dx * t - e.ax) * e.ux + (py + dy * t - e.ay) * e.uy;
      if (al < 0 || al > e.len) continue;
      best = t; rayN.x = e.nx; rayN.y = e.ny;
    }
    for (i = 0; i < VERTS.length; i++) {
      var v = VERTS[i], t2 = rayBall(px, py, dx, dy, v.x, v.y, R);
      if (t2 < best) { best = t2; var cx = px + dx * t2 - v.x, cy = py + dy * t2 - v.y, l = Math.sqrt(cx * cx + cy * cy) || 1; rayN.x = cx / l; rayN.y = cy / l; }
    }
    return best;
  }
  var rayP = -1;
  function rayPocket(px, py, dx, dy) {
    var best = Infinity; rayP = -1;
    for (var p = 0; p < 6; p++) {
      var t = rayBall(px, py, dx, dy, POCK[p].x, POCK[p].y, POCK[p].cap);
      if (t < best) { best = t; rayP = p; }
    }
    return best;
  }
  function firstBallOnRay(balls, px, py, dx, dy, skipA, skipB) {
    var best = Infinity, id = -1;
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      if (!b.onTable || i === skipA || i === skipB) continue;
      var t = rayBall(px, py, dx, dy, b.x, b.y, D);
      if (t < best) { best = t; id = i; }
    }
    return { t: best, id: id };
  }

  function aimPreview(balls, angle) {
    var c = balls[0];
    var out = { ghost: null, hitId: -1, hitCushion: null, cuePath: [], objDir: null, cueAfter: null, objPocket: -1, objEnd: null, cuePocket: -1 };
    if (!c || !c.onTable) return out;
    var dx = Math.cos(angle), dy = Math.sin(angle);
    var fb = firstBallOnRay(balls, c.x, c.y, dx, dy, 0, -1);
    var tc = rayCushion(c.x, c.y, dx, dy), cnx = rayN.x, cny = rayN.y;
    var tp = rayPocket(c.x, c.y, dx, dy), pp = rayP;
    out.cuePath.push({ x: c.x, y: c.y });
    if (fb.t < tc && fb.t < tp) {
      var gx = c.x + dx * fb.t, gy = c.y + dy * fb.t, o = balls[fb.id];
      out.ghost = { x: gx, y: gy }; out.hitId = fb.id;
      out.cuePath.push({ x: gx, y: gy });
      var ox = o.x - gx, oy = o.y - gy, ol = Math.sqrt(ox * ox + oy * oy) || 1;
      ox /= ol; oy /= ol;
      out.objDir = { x: ox, y: oy };
      var dot = dx * ox + dy * oy, tx = dx - dot * ox, ty = dy - dot * oy, tl = Math.sqrt(tx * tx + ty * ty);
      if (tl > 0.02) out.cueAfter = { x: tx / tl, y: ty / tl };
      // object ball path
      var ob = firstBallOnRay(balls, o.x, o.y, ox, oy, fb.id, 0);
      var oc = rayCushion(o.x, o.y, ox, oy);
      var op = rayPocket(o.x, o.y, ox, oy), opp = rayP;
      var tEnd = Math.min(ob.t, oc, op);
      if (op <= ob.t && op <= oc) out.objPocket = opp;
      if (isFinite(tEnd)) out.objEnd = { x: o.x + ox * tEnd, y: o.y + oy * tEnd };
    } else if (tp < tc) {
      out.cuePath.push({ x: c.x + dx * tp, y: c.y + dy * tp });
      out.cuePocket = pp;
    } else if (isFinite(tc)) {
      var hx = c.x + dx * tc, hy = c.y + dy * tc;
      out.hitCushion = { x: hx, y: hy };
      out.cuePath.push({ x: hx, y: hy });
      var d2 = dx * cnx + dy * cny, rx = dx - 2 * d2 * cnx, ry = dy - 2 * d2 * cny;
      var nb = firstBallOnRay(balls, hx, hy, rx, ry, 0, -1);
      var nc = rayCushion(hx + rx * 1e-4, hy + ry * 1e-4, rx, ry);
      var L = Math.min(0.6, nb.t, nc);
      out.cuePath.push({ x: hx + rx * L, y: hy + ry * L });
    }
    return out;
  }

  function placeValid(balls, x, y, kitchen) {
    if (!isFinite(x) || !isFinite(y)) return false;
    if (x < -HX + R || x > HX - R || y < -HY + R || y > HY - R) return false;
    if (kitchen && x >= T.headX) return false;
    if (nearPocket(x, y, 0.0) >= 0) return false;
    for (var i = 1; i < balls.length; i++) {
      var b = balls[i];
      if (!b.onTable) continue;
      var dx = b.x - x, dy = b.y - y;
      if (dx * dx + dy * dy < D2 + 1e-7) return false;
    }
    return true;
  }

  BPH.Physics = {
    K: K,
    createBalls: createBalls, rack: rack, strike: strike, step: step, isMoving: isMoving, isRolling: isRolling,
    aimPreview: aimPreview, simulate: simulate, placeValid: placeValid, clone: clone,
    powerToSpeed: powerToSpeed, speedToPower: speedToPower, shotTracker: shotTracker, freeSpot: freeSpot,
    resetBall: resetBall,
    // internals for AI
    _ray: { ball: rayBall, cushion: rayCushion, pocket: rayPocket, firstBall: firstBallOnRay, lastPocket: function () { return rayP; } },
    _pockets: POCK
  };
})();

;
