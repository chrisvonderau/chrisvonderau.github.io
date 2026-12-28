// From Byrnes Pool Hall (Vonderau Games). Attaches to window.BPH.

// Byrnes Pool Hall — computer opponent ("Graveyard Gus"). Owner: PHYSICS agent.
// level 0 Horrible, 1 Bad, 2 Decent, 3 Shark.
(function () {
  'use strict';
  var BPH = (window.BPH = window.BPH || {});
  var T = BPH.T, R = T.R, D = 2 * R;

  var LV = [
    // aim sigma (rad), power sigma (fraction), validate top N, budget ms, safety threshold, position play
    { aim: 0.030, pow: 0.45, top: 0, budget: 0, safety: -1, pos: 0 },
    { aim: 0.0115, pow: 0.16, top: 2, budget: 35, safety: -1, pos: 0 },
    { aim: 0.0050, pow: 0.08, top: 4, budget: 70, safety: 0.22, pos: 0.5 },
    { aim: 0.0016, pow: 0.04, top: 7, budget: 85, safety: 0.30, pos: 1.0 }
  ];

  function now() { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); }
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function erf(x) { // Abramowitz-Stegun
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }

  // pocket aim points and acceptance axes
  var PK = T.pockets.map(function (p) {
    var ax = p.x - p.mouth.x, ay = p.y - p.mouth.y, l = Math.sqrt(ax * ax + ay * ay);
    var depth = p.type === 'corner' ? 0.45 : 0.35;
    return { id: p.id, type: p.type, tx: p.mouth.x + ax * depth, ty: p.mouth.y + ay * depth, ax: ax / l, ay: ay / l,
      half: p.type === 'corner' ? 0.030 : 0.034, maxAng: p.type === 'corner' ? 0.95 : 0.85 };
  });

  function segClear(balls, x0, y0, x1, y1, skipA, skipB, rad) {
    var dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy;
    if (L2 < 1e-12) return true;
    var r2 = rad * rad;
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      if (!b.onTable || i === skipA || i === skipB) continue;
      var t = ((b.x - x0) * dx + (b.y - y0) * dy) / L2;
      if (t < 0) t = 0; else if (t > 1) t = 1;
      var ex = x0 + dx * t - b.x, ey = y0 + dy * t - b.y;
      if (ex * ex + ey * ey < r2) return false;
    }
    return true;
  }
  function onSlate(x, y) { return Math.abs(x) <= T.hx - R + 1e-4 && Math.abs(y) <= T.hy - R + 1e-4; }

  // Every direct (target, pocket) shot from cue position (cx, cy). tol = angular aim tolerance (rad).
  function candidates(balls, cx, cy, targets) {
    var out = [];
    for (var ti = 0; ti < targets.length; ti++) {
      var id = targets[ti], o = balls[id];
      if (!o || !o.onTable) continue;
      for (var p = 0; p < 6; p++) {
        var P = PK[p];
        var dx = P.tx - o.x, dy = P.ty - o.y, d2 = Math.sqrt(dx * dx + dy * dy);
        if (d2 < 1e-6) continue;
        dx /= d2; dy /= d2;
        var appr = Math.acos(clamp(dx * P.ax + dy * P.ay, -1, 1));
        if (appr > P.maxAng) continue;
        var gx = o.x - dx * D, gy = o.y - dy * D;
        if (!onSlate(gx, gy)) continue;
        var ux = gx - cx, uy = gy - cy, d1 = Math.sqrt(ux * ux + uy * uy);
        if (d1 < 1e-6) continue;
        ux /= d1; uy /= d1;
        var cc = ux * dx + uy * dy;           // cos(cut)
        if (cc < 0.17) continue;               // > ~80 deg
        if (!segClear(balls, o.x, o.y, P.tx, P.ty, id, 0, D * 0.98)) continue;
        if (!segClear(balls, cx, cy, gx, gy, id, 0, D * 0.98)) continue;
        var half = P.half * (P.type === 'side' ? Math.cos(appr) * Math.cos(appr) : (0.55 + 0.45 * Math.cos(appr)));
        var tol = half * D * cc / (Math.max(0.12, d1) * Math.max(0.1, d2));
        out.push({ id: id, p: p, angle: Math.atan2(uy, ux), gx: gx, gy: gy, d1: d1, d2: d2, cut: Math.acos(clamp(cc, -1, 1)), cc: cc, tol: tol });
      }
    }
    out.sort(function (a, b) { return b.tol - a.tol; });
    return out;
  }
  function pMake(tol, sigma) { return erf(tol / (sigma * Math.SQRT2)); }

  // cue speed (m/s) to send the object ball d2 with some pace, starting d1 away
  function speedFor(c, k) {
    var vo = Math.sqrt(0.35 * 0.35 + 2 * 0.16 * c.d2) / 0.8;  // object leaves sliding, loses ~2/7 to roll
    var vc = vo / Math.max(0.25, c.cc * 0.975);
    vc = Math.sqrt(vc * vc + 2 * 0.5 * c.d1);
    return clamp(vc * (k || 1), 0.6, 7.5);
  }

  function nextTargets(state, player, balls, shotTarget) {
    if(state.nine)return BPH.Rules.legalTargets(state,player,balls);
    // what this player will need after successfully pocketing shotTarget
    var g = state.groups[player];
    if (!g || state.open) g = BPH.Rules.groupOf(shotTarget);
    var ids = g === 'solids' ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15], out = [];
    for (var i = 0; i < ids.length; i++) if (balls[ids[i]].onTable) out.push(ids[i]);
    if (!out.length && balls[8].onTable) out.push(8);
    return out;
  }
  function bestTol(balls, targets) {
    var c = balls[0];
    if (!c.onTable) return 0;
    var cs = candidates(balls, c.x, c.y, targets);
    return cs.length ? cs[0].tol : 0;
  }

  function shotOk(r, cand, targets, state) {
    if (r.cuePocketed) return false;
    if (targets.indexOf(r.firstHit) < 0) return false;
    if (r.pocketed.indexOf(cand.id) < 0) return false;
    if(state.nine)return true;
    if (cand.id === 8) { if (r.pocketOf[8] !== cand.p) return false; }
    else if (r.pocketed.indexOf(8) >= 0) return false;
    return true;
  }

  function chooseBreak(balls, state, level) {
    var kx = T.headX - 0.02 - Math.random() * 0.08;
    var ky = level >= 2 ? (Math.random() - 0.5) * 0.12 : (Math.random() - 0.5) * 0.5;
    var apex = balls[0];
    var tx = T.footX, ty = 0;
    // aim at the apex ball (whatever is closest to the foot spot)
    var best = 1e9;
    for (var i = 1; i < 16; i++) { var b = balls[i]; if (!b.onTable) continue; var d = Math.hypot(b.x - T.footX, b.y); if (d < best) { best = d; tx = b.x; ty = b.y; } }
    var ang = Math.atan2(ty - ky, tx - kx) + gauss() * [0.035, 0.012, 0.005, 0.002][level];
    var power = level === 0 ? 0.55 + Math.random() * 0.45 : level === 1 ? 0.8 + Math.random() * 0.15 : 0.93 + Math.random() * 0.07;
    return { angle: ang, power: power, spinX: level === 0 ? gauss() * 0.3 : 0, spinY: level >= 2 ? -0.15 : gauss() * 0.2,
      calledPocket: -1, place: { x: kx, y: ky } };
  }

  // ball in hand: put the cue ball behind the easiest shot
  function choosePlace(balls, state, player, level, kitchen, targets) {
    var P = BPH.Physics;
    function ok(x, y) { return P.placeValid(balls, x, y, kitchen); }
    if (level === 0) {
      for (var k = 0; k < 60; k++) {
        var x = kitchen ? -T.hx + R + Math.random() * (T.headX - (-T.hx + R) - 0.01) : (Math.random() * 2 - 1) * (T.hx - R - 0.02);
        var y = (Math.random() * 2 - 1) * (T.hy - R - 0.02);
        if (ok(x, y)) return { x: x, y: y };
      }
    }
    var best = null, bestV = -1;
    var cue = balls[0], saveX = cue.x, saveY = cue.y, saveOn = cue.onTable;
    cue.onTable = false;
    var all = [];
    for (var ti = 0; ti < targets.length; ti++) {
      var o = balls[targets[ti]];
      if (!o.onTable) continue;
      for (var p = 0; p < 6; p++) {
        var Pk = PK[p], dx = Pk.tx - o.x, dy = Pk.ty - o.y, d2 = Math.hypot(dx, dy);
        dx /= d2; dy /= d2;
        var gx = o.x - dx * D, gy = o.y - dy * D;
        var dists = [0.22, 0.35, 0.5], angs = level >= 2 ? [0, 0.25, -0.25, 0.5, -0.5] : [0, 0.3, -0.3];
        for (var a = 0; a < angs.length; a++) for (var di = 0; di < dists.length; di++) {
          var ca = Math.cos(angs[a]), sa = Math.sin(angs[a]);
          var rx = dx * ca - dy * sa, ry = dx * sa + dy * ca;
          var x2 = gx - rx * dists[di], y2 = gy - ry * dists[di];
          if (ok(x2, y2)) all.push({ x: x2, y: y2 });
        }
      }
    }
    if (kitchen) for (var kk = 0; kk < 12; kk++) all.push({ x: -T.hx + 0.1 + Math.random() * (T.headX - (-T.hx + 0.1) - 0.02), y: (Math.random() * 2 - 1) * 0.45 });
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (!ok(c.x, c.y)) continue;
      var cs = candidates(balls, c.x, c.y, targets);
      var v = cs.length ? cs[0].tol + 0.15 * (cs.length > 1 ? cs[1].tol : 0) : 0;
      if (v > bestV) { bestV = v; best = c; }
    }
    cue.onTable = saveOn; cue.x = saveX; cue.y = saveY;
    if (!best) {
      var f = P.freeSpot(balls, kitchen ? T.headX - 0.15 : 0, 0, balls[0]);
      if (kitchen && f.x >= T.headX) f.x = T.headX - 0.05;
      best = f;
    }
    return best;
  }

  function chooseShot(balls, state, player, level) {
    var P = BPH.Physics, Rules = BPH.Rules;
    level = clamp(level | 0, 0, 3);
    var L = LV[level], t0 = now();
    if (state && (state.isBreak || state.breakShot)) return chooseBreak(balls, state, level);

    var targets = Rules.legalTargets(state, player, balls);
    var res = { angle: 0, power: 0.4, spinX: 0, spinY: 0, calledPocket: -1, place: null };
    var work = P.clone(balls);
    if (state && state.ballInHand) {
      res.place = choosePlace(work, state, player, level, !!state.kitchen, targets);
      P.resetBall(work[0], res.place.x, res.place.y);
    }
    var cue = work[0];
    if (!cue.onTable) { P.resetBall(cue, T.headX, 0); }
    var cands = candidates(work, cue.x, cue.y, targets);

    // ---- Dean at his worst ----
    if (level === 0) return horrible(work, cands, targets, res);

    var best = null, bestV = -1, sims = 0;
    var top = cands.slice(0, L.top);
    var speeds = level >= 2 ? [1.0, 1.35] : [1.15];
    var spins = level === 3 ? [0, 0.45, -0.5] : [0];
    outer:
    for (var i = 0; i < top.length; i++) {
      var c = top[i], pm = pMake(c.tol, L.aim);
      for (var s = 0; s < speeds.length; s++) {
        for (var k = 0; k < spins.length; k++) {
          if (sims > 0 && now() - t0 > L.budget) break outer;
          var sp = speedFor(c, speeds[s]) * (spins[k] < 0 ? 1.12 : 1);
          var r = P.simulate(work, c.angle, sp, 0, spins[k], 12); sims++;
          if (!shotOk(r, c, targets, state)) continue;
          var v = pm;
          if (L.pos > 0) {
            var nt = nextTargets(state, player, r.balls, c.id);
            var after = (c.id === (state.nine?9:8)) ? 1 : pMake(bestTol(r.balls, nt), L.aim);
            v = pm * (0.55 + 0.45 * after * L.pos + (1 - L.pos) * 0.45);
          }
          if (v > bestV) { bestV = v; best = { c: c, speed: sp, spinY: spins[k], pm: pm }; }
        }
      }
    }
    if (!best && cands.length && level === 1) best = { c: cands[0], speed: speedFor(cands[0], 1.15), spinY: 0, pm: pMake(cands[0].tol, L.aim) };

    var plan = null;
    if (best && (L.safety < 0 || best.pm >= L.safety)) {
      plan = { angle: best.c.angle, speed: best.speed, spinX: 0, spinY: best.spinY, pocket: best.c.p };
    } else if (L.safety >= 0) {
      var saf = safety(work, state, player, targets, level, t0, best);
      if (saf) plan = saf;
      else if (best) plan = { angle: best.c.angle, speed: best.speed, spinX: 0, spinY: best.spinY, pocket: best.c.p };
    }
    if (!plan) plan = kickOrPoke(work, state, player, targets, level, t0);

    // execution error
    res.angle = plan.angle + gauss() * L.aim;
    var spd = plan.speed * Math.max(0.4, 1 + gauss() * L.pow);
    res.power = clamp(P.speedToPower(spd), 0.03, 1);
    res.spinX = plan.spinX || (Math.random() < 0.25 ? clamp(gauss() * 0.2, -0.4, 0.4) : 0); res.spinY = clamp(plan.spinY + gauss() * 0.04 * (4 - level), -0.9, 0.9);
    res.calledPocket = plan.pocket != null ? plan.pocket : -1;
    if (targets.length === 1 && targets[0] === 8 && res.calledPocket < 0) res.calledPocket = guessPocket(work, plan.angle);
    return res;
  }

  function guessPocket(balls, angle) {
    var pv = BPH.Physics.aimPreview(balls, angle);
    return pv.objPocket >= 0 ? pv.objPocket : 5;
  }

  function horrible(work, cands, targets, res) {
    var P = BPH.Physics, cue = work[0], aimAng, speed, pocket = -1;
    var r = Math.random();
    if (r < 0.13) {
      // "I meant that": smacks whatever ball he's looking at, legal or not
      var pool = [];
      for (var i = 1; i < 16; i++) if (work[i].onTable && (i !== 8 || Math.random() < 0.2)) pool.push(i);
      if (!pool.length) pool.push(targets[0]);
      var id = pool[Math.floor(Math.random() * pool.length)];
      aimAng = Math.atan2(work[id].y - cue.y, work[id].x - cue.x);
      speed = 2.5 + Math.random() * 5.5;
    } else if (cands.length) {
      // picks a shot (often not the easy one) and mangles it
      var c = cands[Math.floor(Math.pow(Math.random(), 1.6) * Math.min(cands.length, 6))];
      aimAng = c.angle; pocket = c.p;
      speed = speedFor(c, 1) * Math.exp(gauss() * 0.45) * (Math.random() < 0.35 ? 2.0 : 1.1);
    } else {
      var t = nearest(work, targets);
      aimAng = Math.atan2(work[t].y - cue.y, work[t].x - cue.x) + (Math.random() - 0.5) * 0.15;
      speed = 1.5 + Math.random() * 4;
    }
    var err = Math.random() < 0.12 ? 0.09 : LV[0].aim;
    res.angle = aimAng + gauss() * err;
    res.power = clamp(P.speedToPower(clamp(speed, 0.5, 8.9)), 0.08, 1);
    var sx = gauss() * 0.35, sy = gauss() * 0.4 + (Math.random() < 0.25 ? 0.5 : 0);
    var m = Math.hypot(sx, sy); if (m > 0.95) { sx *= 0.95 / m; sy *= 0.95 / m; }
    res.spinX = sx; res.spinY = sy;
    res.calledPocket = pocket >= 0 ? pocket : (targets.length === 1 && targets[0] === 8 ? guessPocket(work, res.angle) : -1);
    return res;
  }

  function nearest(work, targets) {
    var cue = work[0], best = targets[0], bd = 1e9;
    for (var i = 0; i < targets.length; i++) {
      var b = work[targets[i]]; if (!b || !b.onTable) continue;
      var d = Math.hypot(b.x - cue.x, b.y - cue.y); if (d < bd) { bd = d; best = targets[i]; }
    }
    return best;
  }

  function legalResult(r, targets) {
    if (r.cuePocketed) return false;
    if (targets.indexOf(r.firstHit) < 0) return false;
    if (r.pocketed.indexOf(8) >= 0 && !(targets.length === 1 && targets[0] === 8)) return false;
    if (targets.length === 1 && targets[0] === 8 && r.pocketed.indexOf(8) >= 0) return false; // 8 in an uncalled pocket risk
    return r.railAfterContact || r.pocketed.length > 0;
  }

  // safety: legal hit that leaves the opponent the least
  function safety(work, state, player, targets, level, t0, fallback) {
    var P = BPH.Physics, cue = work[0], opp = 1 - player;
    var oppTargets = BPH.Rules.legalTargets(state, opp, work);
    var ids = targets.slice().sort(function (a, b) {
      return Math.hypot(work[a].x - cue.x, work[a].y - cue.y) - Math.hypot(work[b].x - cue.x, work[b].y - cue.y);
    }).slice(0, 4);
    var best = null, bestV = -1e9, budget = Math.min(110, LV[level].budget + 30);
    var offs = [0, 0.55, -0.55, 0.85, -0.85], spds = [1.1, 1.8, 2.8];
    for (var i = 0; i < ids.length; i++) {
      var o = work[ids[i]];
      var dx = o.x - cue.x, dy = o.y - cue.y, d = Math.hypot(dx, dy);
      if (d < 1e-6) continue;
      var base = Math.atan2(dy, dx);
      for (var k = 0; k < offs.length; k++) {
        var a = base + Math.asin(clamp(offs[k] * D / d, -1, 1));
        for (var s = 0; s < spds.length; s++) {
          if (now() - t0 > budget) return best;
          var r = P.simulate(work, a, spds[s], 0, 0, 10);
          if (!legalResult(r, targets)) continue;
          var made = 0;
          for (var m = 0; m < r.pocketed.length; m++) if (targets.indexOf(r.pocketed[m]) >= 0 || (state.open && r.pocketed[m] !== 8)) made = 1;
          var oppT = oppTargets.filter(function (id) { return r.balls[id].onTable; });
          if (!oppT.length) oppT = [8];
          var leave = pMake(bestTol(r.balls, oppT), 0.004);
          var v = (made ? 0.6 : 0) - leave;
          if (v > bestV) { bestV = v; best = { angle: a, speed: spds[s], spinX: 0, spinY: 0, pocket: -1 }; }
        }
      }
    }
    return best;
  }

  // no direct shot at all: find any legal contact (kick off a rail, or the fullest hit available)
  function kickOrPoke(work, state, player, targets, level, t0) {
    var P = BPH.Physics, cue = work[0];
    var t = nearest(work, targets), o = work[t];
    var direct = { angle: Math.atan2(o.y - cue.y, o.x - cue.x), speed: 2.2, spinX: 0, spinY: 0, pocket: -1 };
    if (level < 1) return direct;
    var tries = [];
    // direct line clear?
    if (segClear(work, cue.x, cue.y, o.x, o.y, t, 0, D * 0.98)) tries.push(direct.angle);
    // one-rail kicks: mirror the target across each rail line (offset by R)
    var lines = [{ ax: 'x', v: T.hx - R }, { ax: 'x', v: -(T.hx - R) }, { ax: 'y', v: T.hy - R }, { ax: 'y', v: -(T.hy - R) }];
    for (var j = 0; j < targets.length && j < 4; j++) {
      var b = work[targets[j]];
      for (var i = 0; i < 4; i++) {
        var l = lines[i], mx = b.x, my = b.y;
        if (l.ax === 'x') mx = 2 * l.v - b.x; else my = 2 * l.v - b.y;
        tries.push(Math.atan2(my - cue.y, mx - cue.x));
      }
    }
    for (var k = 0; k < 12; k++) tries.push(Math.random() * Math.PI * 2);
    var budget = 125;
    for (i = 0; i < tries.length; i++) {
      if (now() - t0 > budget) break;
      for (var s = 0; s < 2; s++) {
        var sp = s ? 3.2 : 2.2;
        var r = P.simulate(work, tries[i], sp, 0, 0, 10);
        if (legalResult(r, targets)) return { angle: tries[i], speed: sp, spinX: 0, spinY: 0, pocket: -1 };
      }
    }
    return direct;
  }

  BPH.AI = { speedFor,defend:safety,chooseShot: chooseShot, _candidates: candidates, levels: LV };
})();

;
