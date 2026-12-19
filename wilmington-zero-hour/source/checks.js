const reportFile = (n, b) => fetch('/' + n, { method: 'POST', body: b });
window.freezeFrames = true;
async function testGame() {
  try {
    if (!$('load').hidden) return setTimeout(testGame, 250);
    const shotsQA = [],
      check = (cond, label) => {
        shotsQA.push([!!cond, label]);
        if (!cond) console.log('FAIL', label);
      };
    function size(w, h) {
      W = w;
      H = h;
      R.setPixelRatio(1);
      R.setSize(w, h);
    }
    async function imageQA(n) {
      let canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      let ctx = canvas.getContext('2d');
      ctx.drawImage(R.domElement, 0, 0, W, H);
      let root = document.createElement('div');
      root.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
      root.style = 'position:absolute;inset:0;color:#fff6e4;font:bold clamp(12px,1.15vw,18px) Arial;';
      let mapImg = $('map').toDataURL();
      for (let k of ['grade', 'menu', 'hud', 'dialog', 'flash']) {
        let o = $(k).cloneNode(true);
        root.append(o);
        if (k === 'hud') {
          let c = o.querySelector('canvas');
          if (c) {
            let img = document.createElement('img');
            img.id = 'map';
            img.src = mapImg;
            c.replaceWith(img);
          }
        }
      }
      let css = document.createElement('style');
      css.textContent = Array.from(document.querySelectorAll('style'))
        .map((s) => s.textContent)
        .join('\n');
      root.prepend(css);
      let svg =
        '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        W +
        '" height="' +
        H +
        '"><foreignObject x="0" y="0" width="100%" height="100%">' +
        new XMLSerializer().serializeToString(root) +
        '</foreignObject></svg>';
      let img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      try {
        await img.decode();
        ctx.drawImage(img, 0, 0);
      } catch (e) {}
      let b = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.92));
      await reportFile(n, b);
    }
    settings.audio = 0;
    settings.rumble = 0;
    let pl = playing[0],
      p2 = playing[1],
      total = () => colliders.filter((b) => b.dead).length;
    const paint = () => {
      ret[1].hidden = true;
      render(pl, 0);
      if (split) render(p2, 1);
      ui();
    };
    const playFor = (t, ps = []) => {
      for (let i = 0; i < Math.round(t * 25); i++) step(0.04, 0.04, ps);
    };
    function look(x, y, z) {
      let q = V(x, y, z).sub(pl.pos).normalize();
      pl.yaw = Math.atan2(-q.x, -q.z);
      pl.pitch = Math.asin(q.y);
    }
    let gp = {
      index: 0,
      buttons: Array.from({ length: 17 }, () => ({ value: 0, pressed: false })),
      axes: [0, 0, 0, 0],
    };
    let press = (i, v) => {
        gp.buttons[i] = { pressed: v, value: v ? 1 : 0 };
        poll([gp]);
      },
      tap = (i) => {
        press(i, true);
        press(i, false);
      };
    size(1280, 760);
    exterior();
    await imageQA('intro');
    tap(0);
    paint();
    await imageQA('play');
    check(
      status === 'play' && !targets.length && pl.sight.a.b.name === 'HARBOR SUPPLY',
      'controller launch + unmarked free play',
    );
    tap(8);
    check(status === 'armory', 'open arsenal');
    tap(13);
    tap(13);
    await imageQA('wheel');
    tap(0);
    check(status === 'play' && pl.weapon === 2, 'select sonic');
    playFor(0.04, [gp]);
    press(7, true);
    playFor(0.32, [gp]);
    press(7, false);
    paint();
    await imageQA('blast');
    check(shots.length === 1 && score > 0, 'right trigger score');
    tap(9);
    check(status === 'pause', 'pause');
    tap(0);
    check(status === 'play', 'resume');
    tap(2);
    tap(3);
    tap(5);
    press(6, true);
    gp.axes = [0.35, 0.7, 0.6, -0.35];
    playFor(0.12, [gp]);
    check(
      pl.zoom && pl.third && pl.flight && pl.weapon === 3 && pl.pos.x !== -12 && pl.yaw !== -0.65,
      'sticks + LT + camera + flight + RB',
    );
    gp.axes.fill(0);
    press(6, false);
    mode = 2;
    launch();
    playFor(0.24);
    paint();
    await imageQA('hud');
    check(risk(pl) === 1, 'plasma green preview');
    pl.weapon = 8;
    paint();
    check(risk(pl) === 2, 'splash warning before shot');
    check(targets.length === 3 && marks.every((m) => !m.hidden), 'precision pins');
    blast(V(16.86, 2, 12), 4, pl);
    check(penalty > 0 && score < 0, 'collateral');
    for (let b of targets) blast(V(b.x, 1, b.z), 2, pl);
    playFor(2);
    check(total() >= 3 && status === 'results', 'finish precision');
    for (let j = 1; j < 3; j++) {
      check(nextJob, 'next job offered');
      tap(0);
      paint();
      check(
        job === j && pl.sight.a?.b === targets[0],
        'aim first marker in job ' + j + ' hit ' + pl.sight.a?.b.name + ' expected ' + targets[0].name,
      );
      for (let b of targets) blast(V(b.x, 1, b.z), 2, pl);
      playFor(2);
      check(status === 'results' && targets.every((b) => b.dead), 'complete job ' + j);
    }
    check(!nextJob, 'all jobs done');
    job = 0;
    mode = 3;
    launch();
    playFor(0.2, [gp]);
    press(7, true);
    playFor(0.52, [gp]);
    press(7, false);
    paint();
    await imageQA('split');
    check(p2.score > 0 && pl.score === 0 && shots[0]?.index === 1, 'controller right seat');
    keys.add('KeyZ');
    playFor(0.48, [gp]);
    keys.clear();
    check(p2.score > 0 && pl.score > 0 && score === p2.score + pl.score, 'duel separate scores');
    elapsed = 89.98;
    playFor(1.3);
    check(status === 'results', 'duel finish');
    mode = 4;
    launch();
    check(pl.flight && pl.pos.y === 12, 'god mode');
    mode = 0;
    launch();
    let b = colliders[8];
    blast(V(b.x, b.height - 1, b.z), 2, pl);
    playFor(1.4);
    check(
      !b.dead &&
        b.cells.some((a) => a.alive && a.level === 0) &&
        !b.cells.some((a) => a.alive && a.level === b.levels - 1),
      'partial collapse leaves street level',
    );
    launch();
    check(
      cells.every((a) => a.alive) &&
        !active.length &&
        !dust.length &&
        !fx.length &&
        !pieces.length &&
        !score,
      'reset',
    );
    blast(V(3, 2, 12), 2, pl);
    blast(V(3, 2, 54), 2, pl);
    check(pl.chain === 2 && pl.latest.mult > 1, 'chain multiplier');
    blast(V(0, 120, 0), 0, pl);
    check(pl.chain === 0, 'miss resets');
    playFor(0.6);
    changeLight();
    changeLight();
    launch();
    noticeTime = 0;
    paint();
    await imageQA('night');
    changeLight();
    size(430, 790);
    mode = 2;
    launch();
    paint();
    await imageQA('mobile');
    size(1280, 760);
    mode = 1;
    savedBest = 0;
    Storage.prototype.setItem = () => {};
    for (let j = 0; j < 9; j++) {
      launch();
      pl.weapon = j;
      shoot(pl);
      playFor(2);
      check(
        score > 0 && score < 200000 && impacts.length === 1,
        'opening weapon ' + (j + 1) + ' = ' + score,
      );
    }
    launch();
    elapsed = 59.91;
    pl.weapon = 6;
    shoot(pl);
    playFor(0.76);
    check(status === 'play' && pending === 1 && ending, 'meteor in flight at timeout');
    playFor(2.6);
    check(status === 'results' && score > 0 && !pending, 'meteor counted');
    launch();
    pl.flight = true;
    pl.weapon = 8;
    pl.pos.set(-8, 42, 17);
    for (let b of [8, 13, 2, 24, 31, 19, 4, 15, 33, 27, 18, 7, 10, 22, 17, 34, 20]) {
      let x = colliders[b];
      look(x.x, 4, x.z);
      keys.add('KeyZ');
      playFor(0.08);
      keys.clear();
      playFor(3.36);
      if (score >= 1000000) break;
    }
    let out = [score, elapsed, shots.length, total()];
    check(score >= 1000000, 'million via timed shots ' + out);
    elapsed = 59.99;
    playFor(1.5);
    check(status === 'results', 'results');
    await imageQA('end');
    let prev = total();
    replay();
    for (let j = 0; j < 65; j++) drone(0.04);
    await imageQA('replay');
    for (let j = 0; j < 770 && status === 'replay'; j++) drone(0.04);
    check(
      total() === prev && status === 'results',
      'drone restores count ' + total() + ' expected ' + prev,
    );
    action('Enter');
    check(status === 'play' && !score && !total() && !impacts.length, 'quick restart');
    tap(9);
    action('ArrowDown');
    action('ArrowDown');
    action('ArrowDown');
    action('Enter');
    check(status === 'settings', 'controller settings');
    let x = settings.audio;
    tap(0);
    check(settings.audio !== x, 'change volume');
    settings.audio = 0;
    tap(1);
    check(status === 'pause', 'back to pause');
    home();
    size(1280, 760);
    mode = 0;
    launch();
    tap(2);
    tap(3);
    playFor(0.6);
    paint();
    await imageQA('compare');

    // Assert standard dual-pad assignment and pause on unplug.
    mode = 3;
    launch();
    let g2 = {
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
      axes: gp.axes,
      index: 1,
    };
    playFor(0.12, [gp, g2]);
    g2.buttons[7] = { pressed: true, value: 1 };
    playFor(0.36, [gp, g2]);
    check(pl.score === 0 && p2.score > 0, 'second pad controls right');
    gp.buttons[7] = { pressed: true, value: 1 };
    playFor(0.36, [gp, g2]);
    check(pl.score > 0, 'first pad controls left');
    window.dispatchEvent(new Event('gamepaddisconnected'));
    check(status === 'pause', 'disconnect pauses game');
    mode = 0;
    launch();
    pl.pos.set(-4.4, 1.88, 12.13);
    pl.pitch = 0;
    pl.yaw = -Math.PI / 2;
    keys.add('KeyW');
    playFor(0.32);
    keys.clear();
    check(pl.pos.x < -3, 'solid wall blocks travel');
    shoot(pl);
    playFor(0.44);
    keys.add('KeyW');
    playFor(0.45);
    keys.clear();
    check(pl.pos.x > -2, 'walk through fresh breach');
    launch();
    keys.add('KeyZ');
    let frames = 0,
      first = performance.now(),
      peak = 0;
    // Hand off to the real browser animation loop for a sustained burst.
    size(1152, 720);
    window.freezeFrames = false;
    clock.getDelta();
    frame();
    await new Promise((resolve) => {
      function sample(t) {
        frames++;
        peak = Math.max(peak, R.info.render.triangles);
        if (frames < 45 && t - first < 6500) requestAnimationFrame(sample);
        else {
          window.freezeFrames = true;
          resolve();
        }
      }
      requestAnimationFrame(sample);
    });
    check(
      status === 'play' && shots.length >= 1 && frames > 1 && peak > 0,
      'live browser frames ' +
        frames +
        ' time ' +
        Math.round(performance.now() - first) +
        'ms peak triangles ' +
        peak,
    );
    await reportFile('report', JSON.stringify(shotsQA));
  } catch (e) {
    await reportFile('error', String(e.stack));
  }
}
testGame();
