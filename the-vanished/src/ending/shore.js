// Ending, part one (in-engine): the goodbyes at the ship on the shore of the lost, the launch on a column
// of fire, and the dive back into the black-hole scar. A scene module (party:false) plus its two sections.
import * as THREE from 'three';
import { clamp, lerp } from './kit.js';
import { Cam, makePuppet, makeFlame, makeBlackHole, V } from './stage.js';
import { GOODBYE } from './script.js';

const SHIP = { x: 0, z: -12 };
const SCAR = new THREE.Vector3(0.1, 0.62, -0.78).normalize();

export function makeShore(E) {
  const { ui, ticker, beds, controls, seats, left } = E;
  const S = { cast: {}, crowd: [], updaters: [] };

  const mod = {
    id: 'ending_shore', name: 'The Shore of the Lost', party: false,

    async load(sc) {
      const { world, assets, scene, props, util } = sc; S.sc = sc;
      const hubHeight = (x, z) => { const d = Math.hypot(x, z + 4); const k = util.smooth(util.clamp((d - 24) / 40, 0, 1)); return k * ((util.fbm(x * 0.012 + 3, z * 0.012 + 7, 4, 5) - 0.42) * 26 + Math.sin(x * 0.05) * 1.2) + (util.fbm(x * 0.09, z * 0.09, 2, 9) - 0.5) * 0.18 * (0.3 + k); };
      S.h = hubHeight;
      sc.env.set('hub', { scar: { dir: SCAR.toArray(), size: 0.055, power: 0.95 } }); sc.env.setShadowRange(34);
      sc.renderer.setBloom({ strength: 0.62, radius: 0.7, threshold: 0.8 });
      world.dustColor = 0x8a7f86;
      const mat = await assets.pbr('assets/textures/ground/sand_01', [1, 1]);
      const cA = new THREE.Color(0xc6c8e0), cB = new THREE.Color(0x7c8ab4), cC = new THREE.Color(0x46567a), tmp = new THREE.Color();
      world.makeTerrain({ size: 420, segments: 130, height: hubHeight, texRepeat: 70, material: mat, tex: { a: '#9a9098', b: '#ffffff', scale: 6 },
        color: (x, z, y, slope) => { const n = util.fbm(x * 0.03, z * 0.03, 3, 2); tmp.copy(cA).lerp(cB, util.clamp(n * 1.2 + slope * 2.5, 0, 1)).lerp(cC, util.clamp((Math.hypot(x, z) - 60) / 140, 0, 0.75)); const d = Math.hypot(x - SHIP.x, z - SHIP.z); if (d < 13) tmp.multiplyScalar(0.45 + 0.55 * util.smooth(util.clamp((d - 5) / 8, 0, 1))); return tmp; } });
      // the ship
      const hull = await assets.pbr('assets/textures/ground/metal_plate', [1, 1]);
      const ship = S.ship = E.ctx.buildShip({ maps: hull }); const base = hubHeight(SHIP.x, SHIP.z);
      ship.object.position.set(SHIP.x, base, SHIP.z); scene.add(ship.object); ship.setParts(4); ship.setInterior(true); S.shipBase = base;
      const flame = S.flame = makeFlame(ship.radius, 46); flame.lightBase = 700; ship.object.add(flame.object); flame.object.position.y = (ship.lift || 0) - 0.9;
      // camp dressing (the same places as the hub, so it is recognisably the same shore)
      const spots = []; props.scatter({ count: 60, radius: 150, inner: 20, seed: 41, avoid: [{ x: 0, z: 4, r: 24 }], make: (i, x, z, r) => spots.push({ x, z, y: hubHeight(x, z), s: 0.4 + r() * (i % 9 === 0 ? 3.2 : 1.1), ry: r() * 6 }) });
      scene.add(props.rockField(spots, 0x5e5a66, 3));
      for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.5, r = 30 + (i % 4) * 9; const t = props.strangeTree(4 + (i % 3) * 1.6, i + 3, i % 2 ? 0x5fe0d0 : 0xb48cff); const x = Math.cos(a) * r, z = Math.sin(a) * r + 2; t.position.set(x, hubHeight(x, z) - 0.1, z); scene.add(t); }
      const fire = props.fire('campfire', sc, { intensity: 26, distance: 18 }); fire.object.position.set(-7.5, hubHeight(-7.5, 15), 15); scene.add(fire.object);
      const place = async (path, x, z, o = {}) => { const m = await assets.model(path, o); if (!m) return null; m.position.set(x, hubHeight(x, z) + (o.y || 0), z); m.rotation.y = o.rot || 0; scene.add(m); return m; };
      const K = 'assets/models/props/camp/';
      await Promise.all([
        place('assets/models/vehicles/rover.glb', -17, 13, { rot: 2.3, scale: 0.8 }), place(K + 'tent.glb', 12.5, 18, { scale: 3.6, rot: -2.4 }), place(K + 'tent-canvas.glb', 16.5, 12.5, { scale: 3.6, rot: -1.9 }),
        place(K + 'bedroll.glb', -4.5, 17.6, { scale: 3.4, rot: -0.5 }), place(K + 'box-large.glb', -11.3, 2, { scale: 3.6, rot: 0.3 }), place(K + 'barrel.glb', -12.4, 11.6, { scale: 2.6 }),
      ]);
      // ── cast ──
      const hatch = ship.hatch || new THREE.Vector3(0, 2.05, ship.radius + 0.1);
      const rampTopZ = SHIP.z + hatch.z, rampLen = 6.0, rampTopY = base + hatch.y;
      S.ground = (x, z) => { const g = hubHeight(x, z); if (Math.abs(x - SHIP.x) < 1.15 && z > rampTopZ - 0.6 && z < rampTopZ + rampLen) return Math.max(g, lerp(rampTopY, g, clamp((z - rampTopZ) / rampLen, 0, 1))); return g; };
      S.hatchPos = V(SHIP.x, rampTopY, rampTopZ - 0.2);
      const add = async (id, x, z, yaw, o) => { const p = await makePuppet(sc, id, scene, o); p.ground = S.ground; p.place(x, S.ground(x, z), z, yaw); S.cast[id] = p; return p; };
      await add('vonderau', 0, 1.5, 0);
      await add('slim', -3.1, -0.3, 0.35); await add('dottie', 3.0, -0.2, -0.3); await add('doc', 4.1, 1.1, -0.55); await add('tally', -2.3, 2.4, 0.5);
      const seatPos = [[-1.55, 0.95, 0.12], [1.55, 0.95, -0.12]];
      for (let i = 0; i < seats.length; i++) await add(seats[i], seatPos[i][0], seatPos[i][1], seatPos[i][2]);
      const crowd = [...left, 'noonan']; const n = crowd.length;
      for (let i = 0; i < n; i++) { const a = (n === 1 ? 0 : (i / (n - 1) - 0.5)) * 1.5, x = Math.sin(a) * 5.4, z = 2.2 + Math.cos(a) * 5.6; const p = await add(crowd[i], x, z, 0); p.face(0, 1.0); S.crowd.push(p); }
      S.cam = new Cam(sc, ticker);
      // the scar, close up (hidden until the dive)
      const bh = S.bh = makeBlackHole(); scene.add(bh.mesh);
      let wt = 0; sc.onUpdate((dt) => { wt += dt; for (const id in S.cast) S.cast[id].update(dt); flame.update(dt); bh.update(dt); if (ship.update) ship.update(dt, wt); for (const f of S.updaters) f(dt); });
      // first framing, so the warm-up frame is already the shot
      S.cam.move({ p: [-9, 2.1, 19], l: [0, 10, -12], f: 50 }, { p: [-6.5, 1.9, 14.5], l: [0, 9.5, -12], f: 50 }, 9, 'out');
      sc.audio.preload(['talk', 'ui_move', 'explode', 'whoosh', 'tally']);
    },
    async start(sc) { sc.lock('cutscene'); sc.hud.minimal(true); },
    dispose() { if (S.cam) S.cam.dispose(); S.cast = {}; S.crowd = []; S.updaters.length = 0; S.sc = null; },
  };

  // ───────────────────────────────────────────── section 1: goodbyes
  const speak = (id, state = 'talk') => { const p = S.cast[id]; if (p) p.play(state, {}, 'idle'); };
  const hush = (id) => { const p = S.cast[id]; if (p && !p.walk) p.play('idle'); };
  /** One caption with the speaker animated; the camera framing is the caller's business. */
  async function line(tok, l) { const id = typeof l.who === 'string' ? l.who : null; if (id) speak(id, l.emote || 'talk'); try { await ui.say(tok, l); } finally { if (id) hush(id); } }
  const eye = (id, dy = 0) => { const p = S.cast[id]; return p ? V(p.root.position.x, p.root.position.y + p.height * (p.v && p.v.real ? 0.925 : 0.9) + dy, p.root.position.z) : V(0, 1.6, 0); };
  /** Medium close-up on a cast member standing near the ramp, from the camp side. */
  function closeOn(id, { side = 1, dist = 3.1, fov = 30, secs = 7, push = 0.5 } = {}) {
    const e = eye(id), small = S.cast[id] && S.cast[id].height < 1.4;
    const p0 = V(e.x + side * 0.95, e.y + (small ? 0.25 : 0.05), e.z + dist), p1 = V(e.x + side * 0.75, e.y + (small ? 0.2 : 0.03), e.z + dist - push);
    // aim at the collar rather than the eyes: the face sits in the upper third of the frame, clear of the caption box
    const drop = small ? 0.2 : 0.34;
    S.cam.move({ p: p0, l: V(e.x, e.y - drop, e.z), f: fov }, { p: p1, l: V(e.x, e.y - drop, e.z), f: fov }, secs, 'out');
  }

  async function goodbyes(tok) {
    const sc = S.sc, cast = S.cast;
    sc.music('goodbye', { fade: 2.5 });
    beds.loop('camp', 'amb:camp', 0.35, 1.5); beds.loop('wind', 'amb:wind', 0.12, 2);
    // establishing: the ship, the scar above it, everyone gathered at the ramp
    S.cam.move({ p: [-9, 2.1, 19], l: [0, 10, -12], f: 50 }, { p: [-6.5, 1.9, 14.5], l: [0, 9.5, -12], f: 50 }, 9, 'out');
    await tok.wait(2.2);
    await line(tok, GOODBYE.open[0]);
    closeOn('vonderau', { side: 1, dist: 3.4, fov: 32, secs: 14 });
    await line(tok, GOODBYE.open[1]); await line(tok, GOODBYE.open[2]);
    // the two who are coming
    if (!seats.length) { await line(tok, GOODBYE.nobody); }
    for (let i = 0; i < seats.length; i++) {
      const id = seats[i], b = GOODBYE.board[id]; if (!b || !cast[id]) continue;
      closeOn(id, { side: i ? -1 : 1, secs: 8 });
      await line(tok, Object.assign({ who: id }, b));
      // they step onto the ramp
      const p = cast[id]; p.walkTo(i ? 0.45 : -0.45, -2.6 - i * 0.2, { speed: 1.25 }).then(() => p.face(0, 6));
    }
    // those who stay see you off
    const stayers = S.crowd.slice(0, 4);
    if (stayers.length) {
      S.cam.move({ p: [1.6, 2.5, -1.4], l: [0.4, 1.35, 7.5], f: 46 }, { p: [-1.2, 2.3, -0.4], l: [-0.2, 1.35, 7.5], f: 44 }, 4 + stayers.length * 3.4, 'inout');
      for (const p of S.crowd) p.play('wave', { once: false }, 'talk');
      const shown = stayers.filter((p) => GOODBYE.stay[p.id]).slice(-3);
      for (const p of shown) { p.play('talk'); try { await ui.say(tok, { who: p.id, text: GOODBYE.stay[p.id], secs: 4.4, stage: p.id === 'biscuit' }); } finally { p.play('wave', { once: false }, 'idle'); } }
    }
    // the promise
    closeOn('vonderau', { side: -1, dist: 2.7, fov: 28, secs: 9, push: 0.6 });
    await line(tok, GOODBYE.promise[0]);
    S.cam.move({ p: [-5.6, 1.9, 4.4], l: [-1.6, 1.5, 0.2], f: 36 }, { p: [-5.2, 1.85, 4.0], l: [-1.4, 1.5, 0.2], f: 36 }, 9, 'out');
    await line(tok, GOODBYE.promise[1]); await line(tok, GOODBYE.promise[2]);
    // everybody aboard
    S.cam.move({ p: [8.5, 2.6, 0.5], l: [0.2, 2.6, -6.2], f: 40 }, { p: [7.6, 2.4, 1.6], l: [0.2, 2.8, -6.6], f: 40 }, 9, 'out');
    for (const p of S.crowd) p.play('wave', { once: false }, 'idle');
    const order = [...seats, 'doc', 'slim', 'tally', 'dottie', 'vonderau'].filter((id) => cast[id]);
    const board = order.map((id, i) => (async () => { await tok.wait(i * 0.85); const p = cast[id]; await tok.race(Promise.race([p.walkTo((i % 2 ? 0.3 : -0.3), S.hatchPos.z + 5.4, { speed: 1.7 }), tok.wait(7).catch(() => {})])); await tok.race(Promise.race([p.walkTo(0, S.hatchPos.z - 0.6, { speed: 1.7 }), tok.wait(6).catch(() => {})])); p.root.visible = false; })());
    const boarding = Promise.all(board).catch(() => {});
    await tok.wait(2.4);
    await ui.say(tok, GOODBYE.hatch);
    await tok.race(Promise.race([boarding, tok.wait(16).catch(() => {})]));
    await tok.wait(0.5);
  }
  /** State the launch expects, however the goodbyes ended (played through or skipped). */
  function settleForLaunch() {
    for (const id of ['vonderau', 'slim', 'dottie', 'doc', 'tally', ...seats]) { const p = S.cast[id]; if (p) { p.walk = null; p.root.visible = false; } }
    const n = S.crowd.length; S.crowd.forEach((p, i) => { const a = (n === 1 ? 0 : (i / (n - 1) - 0.5)) * 1.1, x = Math.sin(a) * 9, z = 15 + Math.cos(a) * 5; p.walk = null; p.place(x, S.ground(x, z), z, 0); p.face(0, -12); p.play('wave', { once: false }, 'idle'); });
    ui.clearCaption();
  }

  // ───────────────────────────────────────────── section 2: launch and the dive
  async function launch(tok) {
    const sc = S.sc, ship = S.ship, flame = S.flame, base = S.shipBase, fx = sc.fx;
    settleForLaunch();
    const st = { y: 0, power: 0, glow: 0 }; const shipPos = ship.object.position;
    let rum = 0;
    const off = ticker.add((dt) => { flame.set(st.power); if (ship.engineGlow) ship.engineGlow.material.opacity = clamp(st.power * 1.4, 0, 1); shipPos.y = base + st.y; rum -= dt; if (rum <= 0 && st.rumble > 0.02) { rum = 0.09; controls.rumble(clamp(st.rumble, 0, 1), clamp(st.rumble * 0.85, 0, 1), 160); } });
    tok.onEnd(off); st.rumble = 0;
    const pad = V(SHIP.x, base + 0.3, SHIP.z);
    // L1: ignition, low and close
    S.cam.move({ p: [8.5, 1.1, 5.5], l: [0, 4.5, -12], f: 42 }, { p: [9.5, 1.0, 7.5], l: [0, 6.5, -12], f: 42 }, 5, 'out', { drift: 0.02 });
    sc.music('triumph', { fade: 1.2 });
    beds.loop('rumble', 'amb:rocket_rumble', 0.0, 0.2); beds.level('rumble', 0.9, 1.2);
    await tok.wait(0.7);
    beds.one(beds.pick('assets/audio/sfx/k_scifi_lowFrequency_explosion_000.m4a', 'assets/audio/sfx/explosion.m4a'), 0.9); try { sc.audio.sfx('explode', { volume: 0.5 }); } catch (_) { /* ignore */ }
    const dust = fx.emitter({ pos: pad, rate: 60, color: 0xc8b8b0, speed: 9, up: 0.6, life: 2.4, size: 1.6, size2: 6.5, alpha: 0.3, additive: false, radius: 3.5, drag: 0.9, spread: 1 });
    const sparks = fx.emitter({ pos: pad, rate: 50, color: 0xffd08a, color2: 0xff5a1a, speed: 14, up: 1, life: 0.9, size: 0.5, gravity: 6, drag: 0.6, radius: 3 });
    tok.onEnd(() => { dust.stop(); sparks.stop(); });
    try { fx.ring(pad, { color: 0xffc890, radius: 26, life: 1.4 }); } catch (_) { /* ignore */ }
    S.cam.shake(0.25, 3.2);
    await tok.tween(1.5, (k) => { st.power = k * 0.55; st.rumble = 0.25 + k * 0.4; }, 'in');
    beds.loop('roar', 'amb:rocket_roar', 0.0, 0.2); beds.level('roar', 1.0, 0.8);
    await tok.tween(1.3, (k) => { st.power = 0.55 + k * 0.5; st.rumble = 0.65 + k * 0.35; });
    // L2: she lifts; seen from behind the ones who stay
    const look = V(0, 14, -12); const camP = V(-5.5, 1.75, 26);
    S.cam.play(() => ({ p: camP, l: look, f: 50 }), { drift: 0.014 }); S.cam.shake(0.35, 4);
    let T = 0; const climb = ticker.add((dt) => { T += dt; st.y = 1.15 * Math.pow(T, 2.25); pad.y = base + 0.3; look.y = lerp(look.y, base + st.y + 22, Math.min(1, dt * 2.2)); dust.opts.rate = Math.max(0, 60 - T * 9); sparks.opts.rate = Math.max(0, 50 - T * 14); st.rumble = clamp(1 - T * 0.07, 0.35, 1); });
    tok.onEnd(climb);
    await tok.wait(2.6);
    ui.caption({ who: 'noonan', text: 'Godspeed, Marguerite.', secs: 2.8 }, { film: true });
    await tok.wait(4.0);
    // L3: the dive. Look where she is going; the scar opens and takes the frame.
    climb(); ui.clearCaption();
    const cp = V(3, base + 1.6, 9); const bh = S.bh; bh.mesh.visible = true;
    const far = cp.clone().addScaledVector(SCAR, 620); const from = V(SHIP.x + 6, base + st.y, SHIP.z - 10); const dive = { k: 0, rad: 0.055 };
    S.cam.play(() => ({ p: cp, l: far, f: lerp(44, 30, dive.k) }), { drift: 0.008 });
    const diveTick = ticker.add(() => { shipPos.lerpVectors(from, far, clamp(dive.k * 1.25, 0, 1)); ship.object.scale.setScalar(lerp(1, 0.25, clamp(dive.k * 1.5, 0, 1))); bh.place(cp, SCAR, dive.rad, 640); bh.set(0.9 + dive.k * 1.6); });
    tok.onEnd(diveTick);
    beds.one('assets/audio/cinematic/cine_07_blackhole.m4a', 1.0);
    beds.level('roar', 0.25, 2.5); beds.level('rumble', 0.4, 2.5); sc.music(null, { fade: 3 });
    tok.bg(tok.wait(1.0).then(() => ui.caption({ who: 'tally', text: 'Entering the scar. For the record, this went badly last time.', secs: 3.2 }, { film: true })));
    await tok.tween(4.9, (k, raw) => { dive.k = raw; dive.rad = 0.055 + Math.pow(raw, 3.4) * 1.5; st.rumble = 0.25 + raw * 0.75; st.power = 1; ui.grade(raw * 0.7); if (raw > 0.82) ui.tint((raw - 0.82) / 0.18 * 0.5); }, 'linear');
  }

  /** White-out that ends the shore: always runs, even after a skip, so the cut to the film is the same. */
  async function whiteOut() {
    beds.stopAll(0.5); ui.clearCaption();
    beds.one('assets/audio/cinematic/cine_white_flash.m4a', 0.9);
    controls.rumble(1, 1, 280);
    await ui.cover(1, 0.35, '#fff'); ui.grade(0); ui.tint(0);
  }

  return { mod, goodbyes, launch, whiteOut, settleForLaunch, S };
}
