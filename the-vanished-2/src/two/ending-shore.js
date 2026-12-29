// Two endings that stay on the shore of the lost: The Sacrifice and The Stranded.
import * as THREE from 'three';
import { clamp, lerp } from '../ending/kit.js';
import { makeFlame, makeBlackHole, V } from '../ending/stage.js';
import { glow } from '../engine/props.js';
import { makeNinth, makeColony, makeSquadron, makeCity, makeBonfire } from './ending-allies.js';

export const SCAR = new THREE.Vector3(0.12, 0.6, -0.79).normalize();
const SHIP = { x: 0, z: -12 };

/** The beach everyone knows: sand, rocks, strange trees. Returns the height function. */
export async function buildShore(sc, { preset = 'hub', over = {}, snow = false } = {}) {
  const { world, assets, scene, props, util } = sc;
  const h = (x, z) => { const d = Math.hypot(x, z + 4), k = util.smooth(util.clamp((d - 30) / 50, 0, 1)); return k * ((util.fbm(x * 0.012 + 3, z * 0.012 + 7, 4, 5) - 0.42) * 18) + (util.fbm(x * 0.09, z * 0.09, 2, 9) - 0.5) * 0.18 * (0.3 + k); };
  sc.env.set(preset, over); sc.env.setShadowRange(30); world.dusty = false;
  sc.renderer.setBloom({ strength: 0.6, radius: 0.65, threshold: 0.82 });
  const mat = await assets.pbr('assets/textures/ground/sand_01', [1, 1]);
  const cA = new THREE.Color(snow ? 0xf4f8ff : 0xc6c8e0), cB = new THREE.Color(snow ? 0xc8d6ee : 0x7c8ab4), tmp = new THREE.Color();
  world.makeTerrain({ size: 440, segments: 100, height: h, texRepeat: 70, material: snow ? null : mat, tex: { a: snow ? '#e8eef8' : '#9a9098', b: '#ffffff', scale: 6 },
    color: (x, z, y, slope) => tmp.copy(cA).lerp(cB, util.clamp(util.fbm(x * 0.03, z * 0.03, 3, 2) * 1.2 + slope * 2.5, 0, 1)) });
  const spots = []; props.scatter({ count: 46, radius: 130, inner: 30, seed: 41, make: (i, x, z, r) => spots.push({ x, z, y: h(x, z), s: 0.5 + r() * (i % 8 === 0 ? 3 : 1), ry: r() * 6 }) });
  scene.add(props.rockField(spots, snow ? 0x9aa4b8 : 0x5e5a66, 3));
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + 0.5, r = 34 + (i % 4) * 9, t = props.strangeTree(4 + (i % 3) * 1.6, i + 3, i % 2 ? 0x5fe0d0 : 0xb48cff); const x = Math.cos(a) * r, z = Math.sin(a) * r + 2; t.position.set(x, h(x, z) - 0.1, z); scene.add(t); }
  return h;
}

/** The four communities round the bay, lit or dark according to what was done to them. */
async function ring(E, sc, h, park = (i) => [26 + i * 2.5, 2 - i * 9]) {
  const { scene, assets } = sc, b = E.b, all = [];
  const put = (a, x, z, y = 0, ry = 0) => { a.object.position.set(x, h(x, z) + y, z); a.object.rotation.y = ry; scene.add(a.object); all.push(a); return a; };
  const ninth = put(makeNinth({ h: 24, lit: b.rome }), 30, -36);
  const colony = put(await makeColony(assets, { span: 44, fires: 6, houses: 3, lit: b.roanoke }), -32, -28, 0, Math.PI - 0.45);
  const city = put(makeCity({ h: 62, radius: 70, inner: 0.5, lit: b.wreck, beam: false }), -26, -175);
  const sq = makeSquadron({ lit: b.flight19 }); scene.add(sq.object); all.push(sq);
  sq.planes.forEach((p, i) => { if (!sq.lit) { const [px, pz] = park(i); p.object.position.set(px, h(px, pz) + p.wheelY(0.2), pz); p.object.rotation.set(-0.2, -1.9, 0, 'YXZ'); } });
  let t = 0;
  E.onTick((dt) => {
    t += dt; for (const a of all) a.update(dt);
    if (sq.lit) sq.planes.forEach((p, i) => { const a = t * 0.16 + i * 0.17 + 2.2; p.object.position.set(Math.sin(a) * 58, 27 + i * 0.9 + Math.sin(t + i) * 0.4, -20 + Math.cos(a) * 42); p.object.rotation.set(0, a + Math.PI / 2, -0.25, 'YXZ'); });
  });
  return { ninth, colony, city, sq, light(k) { ninth.set(k * 2); colony.set(k * 1.7); city.set(k * 1.2 - 0.2); } };
}

const relayLedger = (E) => {
  const on = { rome: 'The Ninth keeps a sentry on the ridge every night.', flight19: 'The pilots fly the shoreline at dusk, out of habit and fuel they did not have before.', roanoke: 'The colony sends bread on Sundays.', wreck: 'The city hums whenever the radio does.' };
  const off = { rome: 'The Ninth has not forgiven the forge going cold.', flight19: 'Five planes sit with folded wings.', roanoke: 'The colony’s windows are dark, and its cellar is warm.', wreck: 'The city stayed under the sand.' };
  return { name: 'The Four Relays', tag: 'What you powered, and what you took', text: ['rome', 'flight19', 'roanoke', 'wreck'].map((id) => (E.b[id] ? on[id] : off[id])).join(' ') };
};

// ═════════════════════════════════════════════════════════════ THE SACRIFICE
export async function sacrifice(E) {
  const { ui, beds, controls, seats, spare } = E; const S = {};
  await E.stage('sacrifice', { kicker: 'Ending', title: 'The Sacrifice' }, async (sc) => {
    const h = S.h = await buildShore(sc, { over: { scar: { dir: SCAR.toArray(), size: 0.06, power: 1 } } });
    S.ring = await ring(E, sc, h); S.ring.light(E.b.rome || E.b.roanoke ? 0.12 : 0);
    const ship = S.ship = E.X.buildShip(); const base = S.base = h(SHIP.x, SHIP.z); ship.object.position.set(SHIP.x, base, SHIP.z); ship.setParts(4); ship.setInterior(true); sc.scene.add(ship.object);
    const flame = S.flame = makeFlame(ship.radius, 46); flame.lightBase = 700; flame.object.position.y = (ship.lift || 0) - 0.9; ship.object.add(flame.object);
    const hatch = ship.hatch; S.hatchZ = SHIP.z + hatch.z; const topY = base + hatch.y;
    S.ground = (x, z) => (Math.abs(x) < 1.15 && z > S.hatchZ - 0.6 && z < S.hatchZ + 6 ? Math.max(h(x, z), lerp(topY, h(x, z), clamp((z - S.hatchZ) / 6, 0, 1))) : h(x, z));
    // the relay switch: the one thing that has to be held from this end
    const sx = 7.5, sz = 6, sw = S.sw = new THREE.Group(); sw.position.set(sx, h(sx, sz), sz); sw.rotation.y = 0.5; sc.scene.add(sw);
    sw.add(sc.props.consoleStand(0x5fe0d0, 'RELAY'));
    const halo = S.halo = glow(0x5fe0d0, 3.5, 1.2); halo.position.y = 1.3; sw.add(halo);
    const beam = S.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 200, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0x5fffe0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); beam.position.y = 101; sw.add(beam);
    const fire = S.fire = makeBonfire(0.8); fire.object.position.set(-6.5, h(-6.5, 9), 9); fire.set(1); sc.scene.add(fire.object);
    const pl = new THREE.PointLight(0xff9a40, 30, 22, 1.6); pl.position.set(-6.5, h(-6.5, 9) + 1.4, 9); sc.scene.add(pl);
    const bh = S.bh = makeBlackHole(); sc.scene.add(bh.mesh);
    E.onTick((dt) => { flame.update(dt); fire.update(dt); bh.update(dt); ship.update(dt, performance.now() / 1000); });
    const add = async (id, x, z, yaw) => { const p = await E.puppet(id); p.ground = S.ground; p.place(x, S.ground(x, z), z, yaw); return p; };
    S.cmd = await add('vonderau', 0, S.hatchZ + 1.2, 0);
    S.spare = spare ? await add(spare, 0.6, S.hatchZ + 7.6, Math.PI) : null;
    S.others = [];
    const ids = [...seats, 'slim', 'dottie', 'doc', 'tally'];
    for (let i = 0; i < ids.length; i++) { const side = i % 2 ? 1 : -1, x = side * (2 + Math.floor(i / 2) * 1.25); S.others.push(await add(ids[i], x, S.hatchZ + 6.6 + (i % 3) * 0.5, -side * 0.35)); }
    E.cam.move({ p: [-9, 2.4, 19], l: [0, 8, -12], f: 50 }, { p: [-6, 2.1, 14], l: [0, 6, -10], f: 48 }, 14, 'out');
  });
  const sc = E.sc, cam = E.cam;
  ui.cover(0, 1.6); sc.music('goodbye', { fade: 2 }); beds.loop('wind', 'amb:wind', 0.18, 2); beds.loop('camp', 'amb:camp', 0.25, 2);
  const boarded = () => { for (const p of [...S.others, S.spare]) if (p) { p.walk = null; p.root.visible = false; } };

  await E.section('farewell', async (tok) => {
    await E.say(tok, 'tally', 'The corridor closes unless someone holds the relay from this end. I ran the numbers. Then I ran them again, hoping for different ones.');
    cam.move({ p: [2.6, 4.6, -0.5], l: [0, 2.9, S.hatchZ + 1.4], f: 40 }, { p: [1.9, 4.3, 0.3], l: [0, 2.8, S.hatchZ + 1.6], f: 36 }, 10, 'out');
    await E.say(tok, 'vonderau', 'Then somebody holds it. It is my ship. That makes it my switch.');
    if (spare) {
      cam.move({ p: [-4, 2.6, 5], l: [0, 1.7, -3], f: 40 }, { p: [-3.4, 2.4, 4.4], l: [0, 1.9, -3.6], f: 38 }, 9, 'out');
      S.cmd.walkTo(-0.8, S.hatchZ + 6.6, { speed: 1.4 }).then(() => S.cmd.face(0, S.hatchZ + 8));
      S.spare.walkTo(0.7, S.hatchZ + 5.6, { speed: 0.8 }).then(() => S.spare.face(-0.8, S.hatchZ + 6.6));
      await tok.wait(2.6);
      await E.say(tok, spare, 'That seat is yours, Commander. You are certain?');
      await E.say(tok, 'vonderau', `It is yours now. Sit in it properly. Seat belt. I mean it, ${E.name(spare)}.`);
      S.spare.walkTo(0, S.hatchZ - 0.4, { speed: 1.5 }).then(() => { S.spare.root.visible = false; });
    } else await E.say(tok, 'tally', 'Your chair will stay empty. I will not allow anyone to put coats on it.');
    await E.say(tok, 'slim', 'So… is your bunk spoken for, or— Sorry. Too soon. Way too soon.');
    cam.move({ p: [9, 3, 4], l: [0, 2.6, -6], f: 46 }, { p: [10, 3.2, 7], l: [0, 3, -8], f: 46 }, 8, 'inout');
    S.others.forEach((p, i) => E.onTick(once(i * 0.35, () => p.walkTo(0, S.hatchZ + 5.4, { speed: 2 }).then(() => p.walkTo(0, S.hatchZ - 0.4, { speed: 2 })).then(() => { p.root.visible = false; }))));
    S.cmd.walkTo(7.0, 6.9, { speed: 2.2 }).then(() => S.cmd.face(S.sw.position.x + 0.2, S.sw.position.z - 0.6));
    await tok.wait(6.5);
  });
  boarded(); S.cmd.walk = null; S.cmd.place(7.0, S.h(7.0, 7.0), 7.0, Math.PI - 0.1); S.cmd.play('interact');

  // ── hold the switch: your hand, your ship. Nothing here can fail. ──
  const st = { k: 0, y: 0 };
  const pos = S.ship.object.position;
  await E.section('hold', async (tok) => {
    const lo = V(0, 16, -12);
    cam.play((t) => ({ p: V(12.8 - Math.min(t, 12) * 0.12, 2.9, 13.5), l: lo, f: 52 }), { drift: 0.008 });
    beds.loop('rumble', 'amb:rocket_rumble', 0.1, 0.3); sc.music('triumph', { fade: 2 });
    const pr = prompt(ui, controls, 'Hold', 'to keep the relay open');
    let idle = 0, held = 0, said = 0, rum = 0;
    const counts = ['Relay holding. The lights around the bay are answering you.', 'Engines lit. Please do not let go. I have grown attached to them.', 'She is clear of the tower we did not build.', 'Three. Two. I am going to miss being able to see you.'];
    await tok.until((dt) => {
      const on = controls.fastHeld; idle = on ? 0 : idle + dt; if (on) held += dt;
      pr.set(on, st.k);
      // easy carries on by itself; the others wait a moment for you, then help
      const rate = on ? 1 : sc.difficulty.id === 'easy' ? 0.55 : idle > 3 ? 0.4 : 0;
      st.k = Math.min(1, st.k + dt * rate / 13);
      if (said < 4 && st.k > 0.04 + said * 0.27) { ui.caption({ who: 'tally', text: counts[said++], secs: 4.2 }, { film: true }); }
      S.ring.light(Math.min(1, 0.15 + st.k * 1.3));
      const lift = Math.max(0, st.k - 0.22); st.y = Math.pow(lift, 2.1) * 170; pos.y = S.base + st.y; S.flame.set(clamp(st.k * 4, 0, 1.1)); lo.y = 9 + st.y * 0.75;
      S.beam.material.opacity = 0.25 + (on ? 0.35 : 0.05) + 0.05 * Math.sin(st.k * 90); S.halo.scale.setScalar(on ? 5 : 3);
      rum -= dt; if (rum <= 0) { rum = 0.12; controls.rumble(on ? 0.2 + st.k * 0.5 : 0, st.k * 0.45, 170); if (st.k > 0.22 && st.k < 0.8) sc.cam.shake(0.08, 0.2); }
      return st.k >= 1;
    }, 90);
    pr.done();
  }, { touchAnywhere: false });
  hidePrompt(ui);
  S.ship.object.visible = false; S.ring.light(1); beds.stop('rumble', 2); controls.stopRumble(); S.beam.material.opacity = 0.2;

  await E.section('gone', async (tok) => {
    cam.move({ p: [10.5, 2.2, 13], l: [5.5, 4.5, -8], f: 46 }, { p: [9.2, 2, 11], l: [5.5, 9, -12], f: 44 }, 11, 'inout');
    S.cmd.play('idle'); S.cmd.face(0, -60);
    const cp = V(9.5, 2, 11); S.bh.mesh.visible = true;
    tok.onEnd(E.onTick(() => S.bh.place(cp, SCAR, 0.07, 600)));
    const star = glow(0xfff0d0, 14, 3); sc.scene.add(star);
    tok.bg(tok.tween(5, (k) => { star.position.copy(cp).addScaledVector(SCAR, 200 + k * 390); star.scale.setScalar(lerp(16, 0.2, k)); }, 'in'));
    await E.say(tok, 'tally', 'I can still see you. You are very small. You are waving. …You are not waving. That is a bush.', 5.4);
    S.cmd.play('wave');
    await E.say(tok, 'vonderau', 'Go on, Tally. Take them home.');
    await tok.until(() => star.scale.x < 0.4, 8); star.visible = false;
    await E.say(tok, 'tally', 'Carrier lost. Total aboard is correct. Total on the beach is one. I do not care for that number.', 5.6);
  });
  S.bh.mesh.visible = false;

  // ── dawn ──
  await ui.cover(1, 0.8, '#000');
  sc.renderer.setBloom({ strength: 0.4, radius: 0.55, threshold: 0.9 });
  sc.env.set('dusk', { sunDir: [-0.75, 0.2, -0.2], sunColor: 0xffc890, sunIntensity: 2.2, hemiIntensity: 0.8, exposure: 0.78, fog: { color: 0xa87860, density: 0.004 }, shafts: 0, scar: { dir: SCAR.toArray(), size: 0.03, power: 0.4 }, stars: 0.25 });
  S.beam.material.opacity = 0; S.halo.scale.setScalar(2); beds.stop('camp', 1);
  S.cmd.walk = null; const fz = 9; S.cmd.place(-5.2, S.h(-5.2, fz + 1), fz + 1, -2.0); S.cmd.play('SitIdle', {}, 'sit'); seat(sc.scene, -5.2, S.h(-5.2, fz + 1), fz + 1, -2.0);
  const radio = new THREE.Group(); radio.position.set(-5.5, S.h(-5.5, 10.9) + 0.12, 10.9); sc.scene.add(radio);
  radio.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.3), new THREE.MeshStandardMaterial({ color: 0x3a4048, metalness: 0.7, roughness: 0.4 })));
  const lamp = glow(0xffb040, 1.1, 3); lamp.position.set(0.15, 0.25, 0); lamp.visible = false; radio.add(lamp);
  const friends = [];
  const who = [['rome', 'legionary', -8.6, 9.6, 1.6], ['flight19', 'airman', -7.8, 7.4, 0.7], ['roanoke', 'colonist', -5.6, 7.0, -0.2], ['wreck', 'fawcett', -8.2, 11.6, 2.3]];
  for (const [id, cast, x, z, yaw] of who) if (E.b[id] && !seats.includes(cast) && spare !== cast) { const p = await E.puppet(cast); p.place(x, S.h(x, z), z, yaw); p.play('SitIdle', {}, 'sit'); seat(sc.scene, x, S.h(x, z), z, yaw); friends.push(p); }
  cam.move({ p: [-1.2, 1.9, 13.4], l: [-6, 0.9, 9.4], f: 40 }, { p: [-2.4, 1.6, 12.6], l: [-5.8, 0.9, 9.8], f: 34 }, 16, 'out');
  await E.section('dawn', async (tok) => {
    ui.cover(0, 2); sc.music('wonder', { fade: 3 });
    await E.say(tok, 'vonderau', 'Six months of mornings. Same beach. Same radio. Same terrible coffee.');
    for (let i = 0; i < 2; i++) { lamp.visible = true; sc.audio.sfx('radio', { volume: 0.7, rate: 1.5 }); controls.rumble(0.5, 0.8, 130); await tok.wait(0.28); lamp.visible = false; await tok.wait(0.34); }
    await E.say(tok, { name: 'The radio', title: 'two short taps' }, '*click*  *click*', 3);
    await E.say(tok, 'vonderau', 'Still here.', 3);
    S.cmd.play('SitIdle', {}, 'sit');
    await E.say(tok, { name: 'Commander’s log', title: friends.length ? 'company' : 'alone' }, friends.length ? 'Nobody says anything. Somebody passes the cup. That is how you keep a man company.' : 'No one else comes down to the beach. There was nobody left who owed this fire anything.', 5.4);
  });
  return { title: 'The Sacrifice', music: 'goodbye', cards: [
    { ids: spare ? [spare] : [], name: 'The Sacrifice', tag: 'Final transmission', text: `Vonderau unclips his harness. ${spare ? E.CH[spare].name + ' takes his seat.' : 'The Commander’s chair sits empty.'} Tally counts down from orbit. On the beach, the Commander holds the switch until the last light disappears.` },
    { ids: ['vonderau'], name: 'Every Dawn', tag: 'Six months later', text: 'The radio clicks twice. Two short taps. The crew’s old signal for *still here*. Some mornings he gets there first.' },
    relayLedger(E),
  ] };
}

// ═════════════════════════════════════════════════════════════ THE STRANDED
export async function stranded(E) {
  const { ui, beds, controls, seats } = E; const S = {};
  await E.stage('stranded', { kicker: 'Ending', title: 'The Stranded' }, async (sc) => {
    const h = S.h = await buildShore(sc, { over: { scar: { dir: SCAR.toArray(), size: 0.07, power: 1 } } });
    S.ring = await ring(E, sc, h); S.ring.light(1);
    const ship = S.ship = E.X.buildShip({ legs: false, ramp: false }); ship.setParts(4); ship.setInterior(true); sc.scene.add(ship.object);
    const flame = S.flame = makeFlame(ship.radius, 40); flame.lightBase = 500; flame.object.position.y = -0.9; ship.object.add(flame.object);
    E.onTick((dt) => { flame.update(dt); ship.update(dt, performance.now() / 1000); });
    E.cam.move({ p: [-16, 3, 30], l: [0, 22, -12], f: 55 }, null, 1);
  });
  let sc = E.sc; const cam = E.cam, ship = S.ship;
  const crash = { from: V(-60, 95, -60), to: V(22, 4.2, -12) };
  ui.cover(0, 0.6); sc.music('battle', { fade: 0.6 }); beds.loop('roar', 'amb:rocket_roar', 0.7, 0.3);
  await E.section('crash', async (tok) => {
    ui.caption({ who: 'tally', text: 'The corridor has twisted shut. Firing landing jets. Please hold something that is bolted down.', secs: 4.4 }, { film: true });
    const look = new THREE.Vector3(), p = new THREE.Vector3(); let k = 0, rum = 0;
    cam.play(() => ({ p: V(-10, 3.2, 27), l: look.lerp(V(p.x + 4, p.y + 3, p.z), 0.15), f: 55 }), { drift: 0.03 });
    look.copy(crash.from);
    tok.onEnd(E.onTick((dt) => { rum -= dt; if (rum <= 0) { rum = 0.11; controls.rumble(0.3 + k * 0.5, k * 0.8, 150); } }));
    S.flame.set(1);
    await tok.tween(4.6, (v, raw) => { k = raw; p.lerpVectors(crash.from, crash.to, v); p.y = lerp(crash.from.y, crash.to.y, Math.pow(raw, 0.75)); ship.object.position.copy(p); ship.object.rotation.z = lerp(0.15, Math.PI / 2, Math.pow(raw, 2.5)); ship.object.rotation.x = Math.sin(raw * 26) * 0.07 * (1 - raw); }, 'out');
    S.flame.set(0); beds.stop('roar', 0.3); sc.audio.sfx('explode', { volume: 0.8 }); controls.rumble(1, 1, 600); sc.cam.shake(0.9, 1.4);
    sc.fx.burst({ pos: V(8, 1, -8), count: 140, color: 0xc8b8a8, speed: 16, spread: 1, up: 1.2, life: 2.6, size: 2.2, size2: 7, alpha: 0.45, additive: false, radius: 10, drag: 1.4 });
    sc.fx.explosion(V(20, 2, -9), 1.6);
    cam.move({ p: [-9, 3.6, 26], l: [14, 6, -12], f: 55 }, { p: [-6, 3.2, 23], l: [16, 4, -12], f: 50 }, 6, 'out');
    await tok.wait(1.6);
    await E.say(tok, 'slim', 'I have had worse landings. I want it noted that I am not the one who had this one.');
  });
  ship.object.position.copy(crash.to); ship.object.rotation.set(0, 0, Math.PI / 2); S.flame.set(0); beds.stop('roar', 0.3); controls.stopRumble();

  // ── winter ──
  await E.stage('winter', { kicker: 'By winter', title: 'The School in the Cargo Bay' }, async (sc2) => {
    const h = S.h = await buildShore(sc2, { preset: 'hub', snow: true, over: { top: 0x2a3c66, horizon: 0x8aa0c0, sunColor: 0xfff0e0, sunIntensity: 2.6, sunDir: [-0.5, 0.45, 0.6], hemiSky: 0xcfe0ff, hemiGround: 0x8088a0, hemiIntensity: 1.1, fog: { color: 0x8a9cc0, density: 0.006 }, stars: 0.15, photo: null, giant: null, scar: { dir: SCAR.toArray(), size: 0.03, power: 0.45 } } });
    S.ring = await ring(E, sc2, h, (i) => [-20 - i * 2, 8 - i * 7]); S.ring.light(1); // the ship lies where the planes usually park
    const s2 = E.X.buildShip({ legs: false, ramp: false }); s2.setParts(4); s2.setInterior(true); s2.object.position.set(22, 3.9, -12); s2.object.rotation.z = Math.PI / 2; sc2.scene.add(s2.object);
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa2aa, metalness: 0.8, roughness: 0.42, side: THREE.DoubleSide }), wood = new THREE.MeshStandardMaterial({ color: 0x5a4028, roughness: 0.9 }), snowM = new THREE.MeshStandardMaterial({ color: 0xf2f6ff, roughness: 0.95 });
    const box = (w, hh, d, m, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = o.receiveShadow = true; sc2.scene.add(o); return o; };
    // the wings are a roof
    for (const x of [-6.5, 1.5]) { box(7.6, 0.18, 6.4, steel, x, 4.15, -4.9, 0.17); box(7.4, 0.14, 5.4, snowM, x, 4.32, -5.1, 0.17); for (const dx of [-3.4, 3.4]) box(0.22, 3.7, 0.22, wood, x + dx, 1.85, -2.2); }
    // the column TALLY keeps open
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const c = cv.getContext('2d');
    c.fillStyle = '#16241e'; c.fillRect(0, 0, 512, 320); c.strokeStyle = '#e8efe6'; c.fillStyle = '#e8efe6'; c.lineWidth = 4; c.font = '30px "Chalkduster","Bradley Hand",cursive';
    c.fillText('STARS', 40, 54); c.fillText('ATTEMPT 2', 300, 54); c.beginPath(); c.moveTo(256, 20); c.lineTo(256, 300); c.moveTo(20, 74); c.lineTo(492, 74); c.stroke();
    for (let g = 0; g < 9; g++) { const x = 40 + (g % 3) * 70, y = 100 + Math.floor(g / 3) * 62; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(x + i * 11, y); c.lineTo(x + i * 11 + 2, y + 40); } c.moveTo(x - 6, y + 34); c.lineTo(x + 42, y + 6); c.stroke(); }
    c.font = '24px "Chalkduster","Bradley Hand",cursive'; c.fillText('(reserved)', 320, 190);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    box(3.6, 2.3, 0.12, wood, -6.8, 1.9, -6.4);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.06), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35, roughness: 0.9 })); board.position.set(-6.8, 1.9, -6.32); sc2.scene.add(board);
    const lamp = new THREE.PointLight(0xffc080, 18, 14, 1.6); lamp.position.set(-4, 3.2, -3.6); sc2.scene.add(lamp);
    const fire = makeBonfire(0.85); fire.object.position.set(2.5, h(2.5, 3), 3); fire.set(1); sc2.scene.add(fire.object);
    // snow
    const N = sc2.quality.particles < 0.6 ? 350 : 900, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = Math.random() * 60 - 30; pos[i * 3 + 1] = Math.random() * 18; pos[i * 3 + 2] = Math.random() * 44 - 20; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const flakes = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false })); flakes.frustumCulled = false; sc2.scene.add(flakes);
    let t = 0; E.onTick((dt) => { t += dt; fire.update(dt); for (let i = 0; i < N; i++) { let y = pos[i * 3 + 1] - dt * (0.9 + (i % 5) * 0.14); if (y < 0) y += 18; pos[i * 3 + 1] = y; pos[i * 3] += Math.sin(t + i) * dt * 0.25; } sg.attributes.position.needsUpdate = true; s2.update(dt, t); });
    // the school
    const add = async (id, x, z, yaw, o) => { const p = await E.puppet(id, null, o); p.place(x, h(x, z), z, yaw); return p; };
    await add('tally', -4.2, -5.4, 0.35);
    const pupils = E.b.roanoke ? [['colonist', 1.15], ['colonist', 1.05], ['colonist', 1.2]] : [['colonist', 1.1]];
    for (let i = 0; i < pupils.length; i++) { const x = -8.6 + i * 1.25, z = -3.2 + (i % 2) * 0.5; box(0.8, 0.34, 0.45, wood, x, 0.17, z + 0.05); const p = await add(pupils[i][0], x, z, Math.PI, { height: pupils[i][1] }); p.play('SitIdle', {}, 'sit'); }
    const dot = await add('dottie', -1.6, -3.9, -1.2); dot.play('Repair', {}, 'interact');
    const sl = await add('slim', 4.3, 3.6, -1.9); sl.play('SitIdle', {}, 'sit'); seat(sc2.scene, 4.3, h(4.3, 3.6), 3.6, -1.9);
    const doc = await add('doc', 1.1, 4.6, 0.9); doc.play('SitIdle', {}, 'sit'); seat(sc2.scene, 1.1, h(1.1, 4.6), 4.6, 0.9);
    await add('vonderau', 2.3, 0.6, -0.5);
    for (let i = 0; i < seats.length; i++) await add(seats[i], 4.6 - i * 7.2, 0.8 + i * 0.6, -0.9 + i * 1.5);
    // a dozen people is the most a phone should have to animate
    let room = 12 - (6 + pupils.length + seats.length);
    for (const [id, cast, hero, x, z, yaw] of [['rome', 'legionary', 'marcus', -11.5, -1, 0.8], ['flight19', 'airman', 'taylor', 7.5, 0.4, -0.7], ['wreck', 'fawcett', 'fawcett', -10.6, 2.2, 1.6]]) if (E.b[id] && !seats.includes(hero) && room-- > 0) await add(cast, x, z, yaw);
    E.cam.move({ p: [9, 5.4, 15], l: [-2, 2.2, -5], f: 48 }, { p: [3, 3.6, 11], l: [-3.5, 1.8, -5], f: 46 }, 12, 'inout');
  });
  sc = E.sc; const cam2 = E.cam;
  ui.cover(0, 1.4); sc.music('mystery', { fade: 2 }); beds.loop('wind', 'amb:wind', 0.25, 2); beds.loop('camp', 'amb:camp', 0.2, 2);
  await E.section('winter', async (tok) => {
    await E.say(tok, 'vonderau', 'The wings make a decent roof. The cargo bay makes a better school. Nobody tell the manufacturer.');
    cam2.move({ p: [-3.6, 2.6, 2.6], l: [-6.6, 1.3, -5.6], f: 44 }, { p: [-4.6, 2.3, 1.2], l: [-6.4, 1.3, -5.8], f: 40 }, 12, 'out');
    await E.say(tok, 'tally', E.b.roanoke ? 'Class. Count the stars. No, Temperance, you may not count that one twice.' : 'Class. Count the stars. Both of you. …There is one of you. Count them anyway.');
    await E.say(tok, 'tally', 'This column is for a second attempt. You may not draw in it.');
    cam2.move({ p: [9.5, 2.4, 9.5], l: [1.5, 1.2, 0], f: 44 }, { p: [8, 2.2, 8], l: [1.5, 1.2, 0.5], f: 40 }, 12, 'out');
    await E.say(tok, 'slim', 'Is anyone else going to mention it has been winter for a week and Doc has diagnosed himself with all of it?');
    await E.say(tok, 'doc', 'Seasonal. Chronic. Possibly contagious. Sit further away.');
    const none = ['rome', 'flight19', 'roanoke', 'wreck'].filter((id) => !E.b[id]).length;
    if (none) { await E.say(tok, 'vonderau', none === 4 ? 'No one has come to help with the roof. I cannot say I blame them.' : 'Some of the neighbours have not come by. We took their power. We can start by giving them a roof.'); }
    else await E.say(tok, 'vonderau', 'Everyone we helped turned up with something. A mule would have been nice. They brought a city.');
    cam2.move({ p: [12, 7, 20], l: [-2, 4, -14], f: 52 }, { p: [14, 10, 26], l: [-2, 6, -18], f: 54 }, 8, 'inout'); await tok.wait(3.5);
  });
  return { title: 'The Stranded', music: 'hub', cards: [
    { ids: seats, name: 'The Stranded', tag: 'Final transmission', text: 'The corridor twists shut. Tally fires the landing jets just in time. By winter, the wings are a roof and the cargo bay is a school.' },
    { ids: ['vonderau'], name: 'A Second Attempt', tag: 'Six months later', text: 'The children learn to count by following the stars. Tally keeps one column open for a second attempt. Lately it has started pencilling things in.' },
    relayLedger(E),
  ] };
}

/** Something to sit on, tucked under a seated character facing `yaw`. */
function seat(scene, x, y, z, yaw) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 1.0, 9), new THREE.MeshStandardMaterial({ color: 0x4a3422, roughness: 0.95 }));
  m.rotation.set(0, yaw, Math.PI / 2, 'YXZ'); m.position.set(x - Math.sin(yaw) * 0.18, y + 0.22, z - Math.cos(yaw) * 0.18); m.castShadow = m.receiveShadow = true; scene.add(m);
}

function once(delay, fn) { let t = 0, done = false; return (dt) => { if (done) return; t += dt; if (t >= delay) { done = true; fn(); } }; }

/** A big, friendly "hold this" prompt that matches the device in hand. */
function prompt(ui, controls, verb, what) {
  hidePrompt(ui);
  const d = controls.device, key = d === 'touch' ? 'the screen' : d === 'kb' ? '<span class="kbd a">Space</span>' : '<span class="kbd a">A</span>';
  const e = document.createElement('div'); e.className = 'two-prompt';
  e.style.cssText = 'position:absolute;left:50%;top:12%;transform:translateX(-50%);z-index:13;padding:.6em 1.2em .8em;background:rgba(6,12,20,.8);border:1px solid rgba(95,224,208,.45);text-align:center;white-space:nowrap;font-size:1.1em';
  e.innerHTML = `<div>${verb} ${key} ${what}</div><div style="height:.35em;margin-top:.55em;background:#173040"><i style="display:block;height:100%;width:0;background:#5fe0d0"></i></div>`;
  ui.root.appendChild(e);
  return { set(on, k) { e.style.borderColor = on ? '#5fe0d0' : 'rgba(95,224,208,.45)'; e.querySelector('i').style.width = (k * 100).toFixed(1) + '%'; }, done() { e.remove(); } };
}
function hidePrompt(ui) { ui.root.querySelectorAll('.two-prompt').forEach((e) => e.remove()); }
