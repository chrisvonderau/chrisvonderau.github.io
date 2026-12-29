// The dive into the black hole (and, with final=true, the climb back out): a third-person 3D run through
// eight gates. Player one steers; player two (or the computer) is the debris gunner.
//
//   import { diveRun } from './src/two/dive.js';
//   const hits = await diveRun(g);                  // 0..8, or 0 if skipped
//   const hits = await diveRun(g, { final: true }); // 0..8, or -1 if aborted
import * as THREE from 'three';
import { buildShip } from '../game/ship.js';
import { glow } from '../engine/props.js';
import { backdrop, noiseTexture, Sparks, Streaks, rockGeometry, makeGate, makeGuide } from './dive-fx.js';
import { DiveUI } from './dive-ui.js';

const GATES = 8, Z_SPAWN = -230, ROCK_Z = -165, SHIP_SCALE = 0.125;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

const TUNING = {
  //        gate radius │ s between gates │ s between rocks │ rock flight │ shove │ pull │ computer gunner: reacts at, miss odds
  easy:   { radius: 3.0,  period: 4.4, rocks: 1.8,  flight: 4.0, shove: 7,  pull: 0,    react: 2.4, miss: 0.04, assist: 1.5 },
  normal: { radius: 2.2,  period: 3.9, rocks: 1.1,  flight: 3.3, shove: 12, pull: 0.45, react: 1.6, miss: 0.3, assist: 0 },
  hard:   { radius: 1.7,  period: 3.3, rocks: 0.8,  flight: 2.7, shove: 16, pull: 0.9,  react: 1.15, miss: 0.45, assist: 0 },
};

const LINES = {
  dive: ['Eight beacons ahead. Whoever dropped them did not make it back.', 'Gate two. Hull temperature is what I would call ambitious.',
    'That capsule is a 1960s design. It should not be out here.', 'Halfway. The clocks on board now disagree with each other.',
    'Debris includes a wine barrel. I have no explanation on file.', 'I am receiving a radio call dated 1937. A woman\u2019s call sign.',
    'Gravity is winning. That was always the likely result.', 'Last gate. Whatever is down there, it has been collecting.'],
  home: ['The relays are holding the passage open. Briefly.', 'Gate two. The corridor is narrowing behind us.',
    'I can hear them on the relay. They are counting with me.', 'Halfway. Four is the number that matters.',
    'The sky ahead has the correct constellations. Encouraging.', 'Do not look back. There is nothing there I can measure.',
    'One gate after this. I have prepared no contingency.', 'That light is the Sun. Our Sun. Hold her steady.'],
};

let active = null;                 // a second call while one is flying returns the same run

export function diveRun(g, opts = {}) {
  if (!active) active = fly(g, opts).finally(() => { active = null; });
  return active;
}

function fly(g, { final = false } = {}) {
  return new Promise((resolve) => {
    const diff = g.save?.data?.difficulty || 'easy';
    const T = TUNING[diff] || TUNING.normal;
    const R = g.renderer, input = g.input, audio = g.audio;
    let done = false;

    // ── remember what we are about to borrow ──
    const prev = { scene: R._scene, camera: R._camera, bloom: { ...R.bloomParams }, grade: { ...R.grade }, exposure: R.exposure,
      sun: R.sun.clone(), hook: g.renderHook, music: audio._musicName, ui: g.dom.ui.style.visibility };
    g.state = 'cine'; g.renderHook = null; g.nav.clear(); input.releasePointer(); input.touch.show(false); input.stopRumble();
    g.dom.ui.style.visibility = 'hidden';

    // ── scene ──
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.5, 600);
    const noise = noiseTexture();
    const sky = backdrop(final, noise); scene.add(sky);
    const su = sky.material.uniforms;
    let starTex = null;
    const starPath = R.level === 'high' ? 'assets/textures/sky_real/starmap_4k.jpg' : 'assets/textures/sky_real/starmap_1k.jpg';
    g.assets.texture(starPath, { anisotropy: 1 }).then((t) => {
      if (!t || done) return;
      starTex = t.clone(); starTex.wrapS = THREE.RepeatWrapping; starTex.generateMipmaps = false; starTex.minFilter = THREE.LinearFilter; starTex.needsUpdate = true;
      su.tStars.value = starTex; su.uHasStars.value = final ? 0.8 : 0.42;
    });

    // what the steel reflects: a small sky of our own, baked once
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(final ? 0x10233c : 0x0b0d16);
    const blob = new THREE.SphereGeometry(1, 16, 10);
    const lamp = (color, k, pos, size) => { const m = new THREE.Mesh(blob, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) })); m.position.set(...pos); m.scale.set(...size); envScene.add(m); };
    lamp(final ? 0xffe2b0 : 0xff9a48, 5, [0, 1, -12], [5, final ? 4 : 1.2, 1]);
    lamp(0x7fb8ff, 2.2, [-9, 8, 6], [4, 4, 4]);
    lamp(final ? 0x39c9c0 : 0x5a2418, 1.4, [10, -6, 0], [5, 3, 5]);
    const pmrem = new THREE.PMREMGenerator(R.three);
    const env = pmrem.fromScene(envScene, 0.06);
    pmrem.dispose(); blob.dispose(); envScene.traverse((o) => o.material && o.material.dispose());
    scene.environment = env.texture;

    scene.add(new THREE.HemisphereLight(0x9fc4ff, 0x2a120a, 0.55));
    const front = new THREE.DirectionalLight(final ? 0xffe6bd : 0xffa050, 3.0); front.position.set(0.2, 0.35, -1); scene.add(front);
    const key = new THREE.DirectionalLight(0xcfe4ff, 2.3); key.position.set(-0.6, 0.8, 0.7); scene.add(key);

    // ── the ship ──
    const ship = new THREE.Group(), hull = new THREE.Group(), body = buildShip({ ramp: false, legs: false, name: 'MARGUERITE' });
    body.setInterior(false); body.hatchLight.visible = false;
    for (const w of body.windows) { w.material.emissiveIntensity = 2.0; }
    body.object.rotation.x = -Math.PI / 2; body.object.scale.setScalar(SHIP_SCALE); body.object.position.z = body.height * SHIP_SCALE / 2;
    body.object.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
    hull.add(body.object); ship.add(hull); scene.add(ship);
    body.hatchLight.removeFromParent();
    const tail = body.height * SHIP_SCALE / 2;
    const flames = [[0, 0.95], [0.5, 0.6], [0.95, 0.4]].map(([z, s], i) => { const f = glow(i ? 0x6ab8ff : 0xfff0d0, s, i ? 1.0 : 1.1); f.position.set(0, 0, tail + 0.15 + z); hull.add(f); return { f, s }; });

    // ── world dressing ──
    const sparks = new Sparks(R.level === 'low' ? 420 : 800); scene.add(sparks.points);
    const streaks = new Streaks(R.level === 'low' ? 180 : 360, final ? 0xbfe8ff : 0xffd9b8); scene.add(streaks.lines);
    const rockGeo = rockGeometry();
    const rockMat = new THREE.MeshStandardMaterial({ color: final ? 0x8fa0b8 : 0x9a8578, roughness: 0.92, metalness: 0.08, envMapIntensity: 0.6 });
    for (const [slot, file, srgb] of [['map', 'rock_ground_diff', true], ['normalMap', 'rock_ground_nor', false]]) {
      g.assets.texture(`assets/textures/ground/${file}.jpg`, { srgb }).then((t) => { if (t && !done) { rockMat[slot] = t; rockMat.needsUpdate = true; } });
    }
    const MAXR = 18, AMBIENT = R.level === 'low' ? 36 : 70;
    const rockMesh = new THREE.InstancedMesh(rockGeo, rockMat, MAXR + AMBIENT); rockMesh.frustumCulled = false; rockMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(rockMesh);
    const ambient = Array.from({ length: AMBIENT }, () => ({ a: 0, r: 0, z: -Math.random() * 220, s: 0, spin: Math.random() * 6 }));
    const reseed = (o) => { o.a = Math.random() * Math.PI * 2; o.r = 17 + Math.random() * 34; o.s = 0.25 + Math.random() ** 3 * 2.4; };
    ambient.forEach(reseed);

    // lost things falling in with us (real scanned props; the run is fine without them)
    const relics = [];
    [['nasa_mercury_capsule', 3.4, 2], ['wine_barrel_01', 2.2, 4], ['wooden_crate_02', 1.8, 6]].forEach(([name, size, gate]) => {
      g.assets.model(`assets/models/props_real/${name}.glb`).then((m) => {
        if (!m || done) return;
        const box = new THREE.Box3().setFromObject(m), dim = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
        const k = size / Math.max(dim.x, dim.y, dim.z, 0.001);
        m.position.copy(c).multiplyScalar(-k); m.scale.multiplyScalar(k);
        const holder = new THREE.Group(); holder.add(m); holder.visible = false; scene.add(holder);
        relics.push({ holder, gate, z: -150, side: gate % 4 ? 1 : -1, on: false });
      });
    });

    const gates = Array.from({ length: GATES }, () => { const m = makeGate(final); m.visible = false; scene.add(m); return m; });
    const guide = makeGuide(); scene.add(guide); guide.visible = false;
    const beamGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 6, 1, true); beamGeo.rotateX(Math.PI / 2);
    const beams = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc060).multiplyScalar(3), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.visible = false; scene.add(m); return { m, t: 0 }; });

    // gate track in normalised coordinates, so it fits any screen shape
    const track = [];
    { let x = 0, y = 0; for (let i = 0; i < GATES; i++) {
      let nx, ny, tries = 0;
      do { nx = Math.random() * 1.7 - 0.85; ny = Math.random() * 1.6 - 0.8; tries++; } while (tries < 40 && (Math.hypot(nx - x, ny - y) < 0.55 || Math.hypot(nx - x, ny - y) > (diff === 'easy' ? 1.0 : 1.3)));
      track.push({ x: (x = nx), y: (y = ny) });
    } }

    // ── state ──
    const S = { time: 0, clock: 0, phase: 'intro', hits: 0, passed: 0, nx: 0, ny: 0, vx: 0, vy: 0, shake: 0, flash: 0, invuln: 0, rockT: 3.2, kills: 0, charge: 0, wide: -1,
      paused: false, ending: 0, roll: 0, bx: 8, by: 4.8, lineT: 0, dragX: 0, dragY: 0, p2Idle: 99, cool: 0, cpuCool: 0, rx: window.innerWidth / 2, ry: window.innerHeight * 0.4, fire: 0 };
    const rocks = [];
    const startAt = 3.6, travel = T.period * 1.75;           // gate i crosses the ship at startAt + travel + i*period
    const crossAt = (i) => startAt + travel + i * T.period;
    const tmp = new THREE.Vector3(), mat = new THREE.Matrix4(), quat = new THREE.Quaternion(), eul = new THREE.Euler(), scl = new THREE.Vector3(), zero = new THREE.Matrix4().makeScale(0, 0, 0);

    const ui = new DiveUI({
      final,
      onPause: () => togglePause(),
      onSkip: () => finish(final ? -1 : 0),
      onFull: () => g.toggleFullscreen(),
      onDrag: (dx, dy) => { if (!S.paused) { S.dragX += dx; S.dragY += dy; } },
      onTap: (x, y) => { if (!S.paused && S.phase === 'run' && S.cool <= 0) { const t = rockAt(x, y, 46); if (t) { S.cool = 0.3; shoot(t, false); } } },
    });
    const onVis = () => { if (document.hidden && !S.paused) togglePause(); };
    document.addEventListener('visibilitychange', onVis);
    const kd = (e) => { if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); };
    window.addEventListener('keydown', kd);

    const touchy = input.lastDevice === 'touch' || matchMedia('(pointer: coarse)').matches;
    const steerHelp = input.players[0].connected ? '<b>Left stick</b> steers' : touchy ? '<b>Drag</b> anywhere to steer, <b>tap</b> a rock to shoot it' : '<b>WASD</b> or <b>arrows</b> steer (or drag); click a rock to shoot it';
    ui.showCard(`<h2>${final ? 'The way home' : 'Into the dark'}</h2><p>Fly through the ${final ? 'gold' : 'turquoise'} gates. ${final ? '<b>Four of eight</b> gets you through.' : 'Four of eight keeps the cargo aboard.'} Dead centre clears the debris.</p><p>Pilot: ${steerHelp}.</p><p>Gunner: ${input.players[1].connected ? '<b>Player 2</b> — right stick aims, <b>A</b> fires. Five kills widen the next gate.' : '<b>TALLY</b> has the guns. A second controller takes them over.'}</p>`);
    ui.say(final ? 'Passage computed. I give it odds I will not say aloud.' : 'We are past the point of turning around, Commander.');
    S.lineT = 3.4;

    audio.music(final ? 'chase' : 'flight', { fade: 1.2 });
    const engine = audio.play('amb:rocket_rumble', { loop: true, volume: 0.3, fadeIn: 1.5 });

    R.setBloom({ strength: 0.75, radius: 0.65, threshold: 0.9 });
    R.setGrade({ contrast: 0.2, saturation: 1.1, vignette: 0.32 });
    R.setExposure(1.0); R.setSun(0.5, 0.5, 0);
    R.bind(scene, camera);

    // ── helpers ──
    function togglePause() {
      if (done || S.phase === 'done') return;
      S.paused = !S.paused; ui.paused(S.paused); input.stopRumble(); engine.setVolume(S.paused ? 0 : 0.3);
      audio.sfx(S.paused ? 'ui_open' : 'ui_back');
    }
    function project(v) {
      tmp.copy(v).project(camera);
      return { x: (tmp.x + 1) / 2 * window.innerWidth, y: (1 - tmp.y) / 2 * window.innerHeight, front: tmp.z < 1 };
    }
    const pxRadius = (pos, r) => r / Math.max(1, camera.position.z - pos.z) / Math.tan(camera.fov * Math.PI / 360) * window.innerHeight / 2;
    function rockAt(x, y, slack) {
      let best = null, bd = 1e9;
      for (const k of rocks) {
        if (k.pos.z < -135 || k.pos.z > 3) continue;
        const s = project(k.pos), d = Math.hypot(s.x - x, s.y - y) - pxRadius(k.pos, k.r);
        if (d < slack && d < bd) { bd = d; best = k; }
      }
      return best;
    }
    function beam(to) {
      const b = beams.reduce((a, c) => (a.t <= c.t ? a : c));
      const from = new THREE.Vector3(0, 0.5, -1.2).add(ship.position);
      b.m.position.copy(from).add(to).multiplyScalar(0.5); b.m.scale.set(1, 1, from.distanceTo(to)); b.m.lookAt(to); b.t = 0.14; b.m.visible = true;
    }
    function shoot(k, byP2, missed = false) {
      audio.sfx('shoot', { volume: 0.5 });
      if (byP2) input.rumble(1, { weak: 0.35, strong: 0.1 }, 60);
      if (missed) { beam(new THREE.Vector3(k.pos.x + (Math.random() < 0.5 ? -2.5 : 2.5), k.pos.y + 2, k.pos.z - 8)); return; }
      beam(k.pos);
      rocks.splice(rocks.indexOf(k), 1);
      sparks.burst(k.pos, 34, 0xffa040, 14, 1.6, 0.7, 8); sparks.burst(k.pos, 14, 0xfff2d0, 6, 2.6, 0.35, 8);
      audio.sfx('explode', { volume: 0.45, rate: 1.1 + Math.random() * 0.3 });
      S.kills++;
      if (++S.charge >= 5 && S.wide < 0 && S.passed < GATES) { S.charge = 0; S.wide = S.passed; ui.say('Five rocks cleared. Their ore boosts the next beacon: wider gate.'); S.lineT = 3; audio.sfx('power', { volume: 0.6 }); }
    }
    function spawnRock() {
      const flight = T.flight * (0.85 + Math.random() * 0.3);
      // aimed at where the ship is heading, so standing still is never safe
      const lead = 0.25, tx = clamp(S.nx + S.vx * lead + (Math.random() - 0.5) * 0.22, -1, 1) * S.bx, ty = clamp(S.ny + S.vy * lead + (Math.random() - 0.5) * 0.22, -1, 1) * S.by;
      const a = Math.random() * Math.PI * 2, far = 16 + Math.random() * 16;
      rocks.push({ from: new THREE.Vector3(tx + Math.cos(a) * far, ty + Math.sin(a) * far * 0.6, ROCK_Z), to: new THREE.Vector3(tx, ty, 0), pos: new THREE.Vector3(0, 0, ROCK_Z), r: 0.7 + Math.random() * 0.55, age: 0, flight, spin: Math.random() * 6, past: false });
    }
    function gateRadius(i) { return T.radius * (S.wide === i ? 1.4 : 1); }
    function judge(i) {
      const G = gates[i], dx = ship.position.x - G.position.x, dy = ship.position.y - G.position.y;
      const off = Math.hypot(dx, dy), ok = off <= gateRadius(i), perfect = off <= gateRadius(i) * 0.3;
      if (ok) { S.hits++; sparks.burst(ship.position, 46, final ? 0xffc766 : 0x52fff0, 12, 1.0, 0.7, 14); audio.sfx('part', { volume: 0.8 }); input.rumbleAll({ weak: 0.45, strong: 0.2 }, 140); }
      else { audio.sfx('deny'); input.rumbleAll({ weak: 0.2, strong: 0.55 }, 200); S.shake = Math.max(S.shake, 0.35); }
      ui.pip(i, ok ? 'hit' : 'miss'); if (i + 1 < GATES) ui.pip(i + 1, 'now');
      S.passed = i + 1; if (S.wide === i) S.wide = -1;
      ui.say((final ? LINES.home : LINES.dive)[i]); S.lineT = 3.2;
      // flying a gate dead centre rings the beacon: the shock wave sweeps the debris away
      if (perfect) {
        for (const o of rocks) sparks.burst(o.pos, 24, 0xbffff5, 12, 1.5, 0.6, 6);
        if (rocks.length) audio.sfx('ability', { volume: 0.7 });
        rocks.length = 0; ui.say(`Dead centre. The beacon\u2019s shock wave clears the sky. ${(final ? LINES.home : LINES.dive)[i]}`); S.lineT = 3.6;
      }
    }
    ui.pip(0, 'now');

    function finish(score) {
      if (done) return; done = true;
      g.onFrame = null;
      document.removeEventListener('visibilitychange', onVis); window.removeEventListener('keydown', kd);
      engine.stop(0.4); input.stopRumble(); input.consume();
      ui.dispose();
      const shared = new Set([starTex]);
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry && !o.geometry.userData.shared && !o.isSprite) o.geometry.dispose();
        for (const m of [].concat(o.material || [])) if (!m.userData.shared) { if (o === sky) continue; m.dispose(); }
      });
      // the hatch picture is made per ship build; hull textures are cached by ship.js and must stay
      body.object.traverse((o) => { const m = o.material; if (m && m.isMeshBasicMaterial && m.map && !m.map.userData.shared && !o.isSprite) m.map.dispose(); });
      sky.material.dispose(); sky.userData.blank.dispose(); noise.dispose(); env.dispose(); beamGeo.dispose(); rockGeo.dispose();
      for (const t of shared) if (t) t.dispose();
      scene.clear();
      g.dom.ui.style.visibility = prev.ui;
      R.bind(prev.scene, prev.camera);
      R.setBloom(prev.bloom); R.setGrade(prev.grade); R.setExposure(prev.exposure); R.sun.copy(prev.sun);
      g.renderHook = prev.hook;
      audio.music(prev.music ?? null, { fade: 1 });
      diveRun.state = null;
      resolve(score);
    }

    // ── frame ──
    function frame(raw) {
      const dt = Math.min(raw, 0.1);
      const m = input.menu, [p1, p2] = input.players;
      S.clock += dt;
      if (S.clock > 0.3) {
        const startPressed = m.start || p1.pressed('start') || p2.pressed('start');
        if (startPressed) togglePause();
        else if (S.paused) {
          if (m.up) ui.select(ui.sel - 1);
          if (m.down) ui.select(ui.sel + 1);
          if (m.back) togglePause();
          else if (m.confirm) { ui.items[ui.sel].click(); if (done) return; }
        }
      }
      if (S.paused) { R.render(0); return; }
      if (R.sample) R.sample(raw);
      S.time += dt;
      const t = S.time, w = window.innerWidth, h = window.innerHeight, aspect = w / h, tall = aspect < 0.9;
      S.bx = clamp(aspect * 8.2, 4.2, 9); S.by = tall ? 6 : 4.4;

      // ── flying ──
      if (S.phase === 'intro') {
        if (t > startAt || (t > 0.8 && (p1.pressed('a') || m.confirm))) { if (t < startAt) S.time = startAt; S.phase = 'run'; ui.hideCard(); }
      }
      const k = input.keys;
      let ax = p1.move.x + (k.has('ArrowRight') ? 1 : 0) - (k.has('ArrowLeft') ? 1 : 0);
      let ay = p1.move.y + (k.has('ArrowUp') ? 1 : 0) - (k.has('ArrowDown') ? 1 : 0);
      ax = clamp(ax, -1, 1); ay = clamp(ay, -1, 1);
      const speed = 11.5;
      S.vx = damp(S.vx, ax * speed / S.bx, 9, dt); S.vy = damp(S.vy, ay * speed / S.by, 9, dt);
      const next = S.passed < GATES ? track[S.passed] : null;
      // the hole drags you toward its centre; on easy a gentle beam helps you into the gate
      if (S.phase === 'run') {
        const pull = T.pull * (final ? 0.5 : 1) * (0.4 + S.passed / GATES);
        S.nx -= S.nx * pull * 0.12 * dt; S.ny += (0.15 - S.ny) * pull * 0.12 * dt;
        S.steered = Math.hypot(ax, ay) > 0.1 || S.dragX || S.dragY ? 2 : (S.steered || 0) - dt;
        if (T.assist && next && S.steered > 0 && crossAt(S.passed) - t < 1.3) { S.nx = damp(S.nx, next.x, T.assist * 0.4, dt); S.ny = damp(S.ny, next.y, T.assist * 0.4, dt); }
      }
      const drag = 2.6 / Math.min(w, h);
      S.nx = clamp(S.nx + S.vx * dt + S.dragX * drag * 8 / S.bx, -1, 1);
      S.ny = clamp(S.ny + S.vy * dt - S.dragY * drag * 8 / S.by, -1, 1);
      const bankX = clamp(S.vx * S.bx / speed + S.dragX * 0.08, -1, 1), bankY = clamp(S.vy * S.by / speed - S.dragY * 0.08, -1, 1);
      S.dragX = S.dragY = 0;
      S.knockX = damp(S.knockX || 0, 0, 3, dt); S.knockY = damp(S.knockY || 0, 0, 3, dt);
      S.nx = clamp(S.nx + S.knockX * dt / S.bx, -1, 1); S.ny = clamp(S.ny + S.knockY * dt / S.by, -1, 1);
      ship.position.set(S.nx * S.bx, S.ny * S.by, 0);
      S.roll = damp(S.roll, -bankX * 0.75, 7, dt);
      hull.rotation.set(damp(hull.rotation.x, bankY * 0.28 + 0.07, 7, dt), damp(hull.rotation.y, -bankX * 0.3, 7, dt), S.roll + Math.sin(t * 1.7) * 0.03, 'YXZ');
      S.invuln -= dt; hull.visible = S.invuln <= 0 || Math.floor(t * 14) % 2 === 0;

      // ── camera ──
      S.shake = Math.max(0, S.shake - dt * 1.6); S.flash = Math.max(0, S.flash - dt * 1.8);
      const sh = S.shake * S.shake * 1.6;
      camera.fov = tall ? 72 : 56; camera.aspect = aspect; camera.updateProjectionMatrix();
      const dist = tall ? 19 : aspect > 1.9 ? 15 : 16;
      camera.position.set(ship.position.x * 0.62 + (Math.random() - 0.5) * sh, ship.position.y * 0.6 + 4.8 + (Math.random() - 0.5) * sh, dist);
      camera.lookAt(ship.position.x * 0.45, ship.position.y * 0.45 + 1.2, -18);
      camera.rotateZ(-S.roll * 0.07);
      camera.updateMatrixWorld();

      // ── backdrop ──
      const prog = clamp((t - startAt) / (crossAt(GATES - 1) - startAt), 0, 1);
      su.uTime.value = t; su.uProgress.value = damp(su.uProgress.value, S.passed / GATES, 2, dt); su.uFlash.value = S.flash;
      su.uProjInv.value.copy(camera.projectionMatrixInverse); su.uCamWorld.value.copy(camera.matrixWorld);
      // the shadow grows as we fall toward it
      su.uR.value = final ? 0.15 : (0.07 + 0.085 * prog * prog) * clamp(aspect * 1.25, 0.62, 1);
      su.uHole.value.set(0, tall ? 0.08 : 0.04, -1).normalize();

      streaks.update(dt, 55 + prog * 75);
      sparks.mat.uniforms.uScale.value = h * R.three.getPixelRatio() * 0.55;
      for (let i = 0; i < 2; i++) sparks.add(ship.position.x + (Math.random() - 0.5) * 0.35, ship.position.y + (Math.random() - 0.5) * 0.35, tail + 0.2, (Math.random() - 0.5), (Math.random() - 0.5), 10 + Math.random() * 6, i ? 0x4aa0ff : 0xffa860, 0.34, 0.28);
      flames.forEach(({ f, s }, i) => f.scale.setScalar(s * (0.85 + Math.random() * 0.3 + (i ? 0 : Math.abs(bankY) * 0.2))));
      body.update(dt, t);

      // ── gates ──
      for (let i = 0; i < GATES; i++) {
        const G = gates[i], left = crossAt(i) - t, f = 1 - left / travel;
        G.visible = f > 0 && left > -0.45 && S.phase !== 'intro';
        if (!G.visible) continue;
        G.position.set(track[i].x * S.bx, track[i].y * S.by, left > 0 ? Z_SPAWN * (left / travel) ** 1.15 : -left * 45);
        const isNext = i === S.passed, r = gateRadius(i);
        G.scale.setScalar(r);
        G.userData.blades.rotation.z = t * (isNext ? 0.9 : 0.25);
        const fade = Math.min(1, f * 4) * (isNext ? 1 : i > S.passed ? 0.3 : 0.5) * (left < 0 ? Math.max(0, 1 + left / 0.45) : 1);
        G.userData.main.opacity = fade; G.userData.halo.opacity = fade; G.userData.veil.opacity = fade * (isNext ? 1 : 0.5);
      }
      // where to be: a marker on the ship's own plane, green once you are lined up
      guide.visible = S.phase === 'run' && !!next && crossAt(S.passed) - t < travel * 0.8;
      if (guide.visible) {
        const r = gateRadius(S.passed), inside = Math.hypot(ship.position.x - next.x * S.bx, ship.position.y - next.y * S.by) <= r;
        const near = clamp(1 - (crossAt(S.passed) - t) / (travel * 0.8), 0, 1);
        guide.position.set(next.x * S.bx, next.y * S.by, 0); guide.scale.setScalar(r);
        const paint = guide.userData.mat;
        paint.color.set(inside ? 0x7dff7a : final ? 0xffc766 : 0x52fff0).multiplyScalar(inside ? 1.6 : 1); paint.opacity = 0.2 + near * 0.6;
        guide.rotation.z = t * 0.3;
      }
      if (S.phase === 'run' && S.passed < GATES && t >= crossAt(S.passed)) judge(S.passed);

      // ── rocks ──
      if (S.phase === 'run' && S.passed < GATES && t < crossAt(GATES - 1) - T.flight) {
        S.rockT -= dt;
        if (S.rockT <= 0 && rocks.length < MAXR) { spawnRock(); S.rockT = T.rocks * (0.7 + Math.random() * 0.6) * (1 - prog * 0.25);
          if (diff !== 'easy' && prog > 0.45 && Math.random() < 0.2) { spawnRock(); spawnRock(); S.rockT *= 1.8; } }
      }
      for (let i = rocks.length - 1; i >= 0; i--) {
        const o = rocks[i]; o.age += dt; o.spin += dt * 1.3;
        const f = o.age / o.flight;
        o.pos.lerpVectors(o.from, o.to, f);
        if (!o.past && f >= 1) {
          o.past = true;
          if (Math.hypot(o.pos.x - ship.position.x, o.pos.y - ship.position.y) < o.r + 0.75 && S.invuln <= 0) {
            const dx = ship.position.x - o.pos.x || 0.1, dy = ship.position.y - o.pos.y || 0.1, l = Math.hypot(dx, dy) || 1;
            S.knockX = dx / l * T.shove; S.knockY = dy / l * T.shove; S.invuln = 1.1; S.shake = 1; S.flash = 1;
            sparks.burst(o.pos, 50, 0xff7030, 13, 1.4, 0.6, 6); audio.sfx('explode', { volume: 0.8 }); audio.sfx('hit');
            input.rumbleAll({ weak: 0.8, strong: 1 }, 380);
            rocks.splice(i, 1); continue;
          }
        }
        if (o.pos.z > 24) rocks.splice(i, 1);
      }
      for (let i = 0; i < MAXR; i++) {
        const o = rocks[i];
        if (!o) { rockMesh.setMatrixAt(i, zero); continue; }
        quat.setFromEuler(eul.set(o.spin, o.spin * 0.7, o.spin * 0.3)); mat.compose(o.pos, quat, scl.setScalar(o.r)); rockMesh.setMatrixAt(i, mat);
      }
      for (let i = 0; i < AMBIENT; i++) {
        const o = ambient[i]; o.z += (22 + prog * 30) * dt; o.spin += dt * 0.4;
        if (o.z > 24) { o.z = -220; reseed(o); }
        const a = o.a + t * 0.03;
        quat.setFromEuler(eul.set(o.spin, a, o.spin * 0.5)); mat.compose(tmp.set(Math.cos(a) * o.r, Math.sin(a) * o.r * 0.6, o.z), quat, scl.setScalar(o.s * clamp((o.z + 220) / 40, 0, 1))); rockMesh.setMatrixAt(MAXR + i, mat);
      }
      rockMesh.instanceMatrix.needsUpdate = true;
      for (const o of relics) {
        if (!o.on && S.passed === o.gate) { o.on = true; o.holder.visible = true; o.z = -110; }
        if (!o.on) continue;
        o.z += 24 * dt; o.holder.position.set(o.side * (S.bx + 3.5), 2 - o.gate * 0.5, o.z); o.holder.rotation.x += dt * 0.5; o.holder.rotation.y += dt * 0.8;
        if (o.z > 25) o.holder.visible = false;
      }

      // ── gunner ──
      S.cool -= dt; S.cpuCool -= dt; S.fire -= dt;
      const threats = rocks.filter((o) => !o.past && o.pos.z > -135 && Math.hypot(o.to.x - ship.position.x, o.to.y - ship.position.y) < o.r + 2.6).sort((a, b) => (a.flight - a.age) - (b.flight - b.age));
      let human = false;
      if (p2.connected) {
        const gx = Math.abs(p2.look.x) > Math.abs(p2.move.x) ? p2.look.x : p2.move.x, gy = Math.abs(p2.look.x) + Math.abs(p2.look.y) > Math.abs(p2.move.x) + Math.abs(p2.move.y) ? p2.look.y : p2.move.y;
        // look.y is flipped by the "invert Y" setting; a reticle should not be
        const lookUsed = gy === p2.look.y && input.invertY ? -1 : 1;
        const firing = p2.down('a') || p2.down('rt');
        if (firing || Math.abs(gx) + Math.abs(gy) > 0.15) S.p2Idle = 0; else S.p2Idle += dt;
        human = S.p2Idle < 7;
        if (human) {
          const over = rockAt(S.rx, S.ry, 24), v = Math.min(w, h) * (over ? 0.55 : 1.25);       // sticky over a rock
          S.rx = clamp(S.rx + gx * v * dt, 20, w - 20); S.ry = clamp(S.ry - gy * lookUsed * v * dt, 20, h - 20);
          if (firing && S.cool <= 0 && S.phase === 'run') {
            S.cool = 0.2; S.fire = 0.08;
            const target = rockAt(S.rx, S.ry, 34);
            if (target) shoot(target, true);
            else { audio.sfx('shoot', { volume: 0.3 }); tmp.set(S.rx / w * 2 - 1, 1 - S.ry / h * 2, 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(90).add(camera.position); beam(tmp.clone()); }
          }
        }
      }
      if (!human) {
        const target = threats.find((o) => o.flight - o.age < T.react && !o.dodged);
        let gx = w / 2 + Math.sin(t * 0.7) * w * 0.05, gy = h * 0.36;
        if (target) { const s = project(target.pos); gx = s.x; gy = s.y; }
        S.rx = damp(S.rx, gx, target ? 12 : 3, dt); S.ry = damp(S.ry, gy, target ? 12 : 3, dt);
        if (target && S.cpuCool <= 0 && Math.hypot(S.rx - gx, S.ry - gy) < 40 && S.phase === 'run') {
          const missed = Math.random() < T.miss;
          S.cpuCool = diff === 'easy' ? 0.35 : diff === 'hard' ? 0.85 : 0.7; S.fire = 0.08;
          if (missed) target.dodged = true;
          shoot(target, false, missed);
        }
      }
      ui.reticle(S.rx, S.ry, { cpu: !human, visible: S.phase === 'run' && (human || threats.length > 0 || S.fire > 0), firing: S.fire > 0, label: human ? `P2 GUNNER · ${S.kills}` : `TALLY GUNS · ${S.kills}` });
      let marks = 0;
      for (const o of threats) { if (marks >= 5) break; const s = project(o.pos); if (s.front) ui.mark(marks++, s.x, s.y, clamp(pxRadius(o.pos, o.r) * 1.7, 14, 90)); }
      ui.hideMarks(marks);
      for (const b of beams) { b.t -= dt; b.m.visible = b.t > 0; b.m.material.opacity = Math.max(0, b.t / 0.14); }
      sparks.update(dt);

      // ── words and score ──
      ui.hurtEl.style.opacity = S.flash * 0.75;
      ui.score.textContent = `${S.hits} of ${Math.min(GATES, S.passed)} flown${S.wide === S.passed ? ' · wide gate' : ''}`;
      if (S.lineT > 0 && (S.lineT -= dt) <= 0 && S.phase !== 'intro') ui.quiet();

      // ── the end of the run ──
      if (S.phase === 'run' && S.passed >= GATES) {
        S.phase = 'done'; S.ending = 2.8;
        const pass = S.hits >= 4;
        ui.showCard(`<h2>${S.hits} of 8 gates</h2><p>${final ? (pass ? '<b>The corridor holds.</b> You are through.' : '<b>The corridor twists shut.</b> Four were needed.') : (pass ? '<b>Cargo secured.</b> Brace for the beach.' : '<b>Cargo lost.</b> The ship will still make the beach.')}</p><p>${S.kills} rocks cleared</p>`);
        audio.sfx(pass ? 'objective' : 'fail'); input.rumbleAll(pass ? { weak: 0.5, strong: 0.5 } : { weak: 0.2, strong: 0.8 }, 450);
      }
      if (S.phase === 'done') { S.ending -= dt; R.fadeLevel = clamp(S.ending / 0.6, 0, 1); }

      R.render(dt);
      if (S.phase === 'done' && S.ending <= 0) { R.fadeLevel = 1; finish(S.hits); }
    }

    diveRun.state = { S, track, rocks };          // for automated tests
    g.onFrame = (raw) => {
      if (done) return;
      try { frame(raw); }
      catch (e) { console.error('[dive]', e); finish(final ? -1 : 0); }
    };
  });
}
