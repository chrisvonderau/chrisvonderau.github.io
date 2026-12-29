// The Impossible Rescue — the one you fly. Four legs of about eighteen seconds each, one community per leg:
//   the colony lights the coast → the Ninth raises its antenna → five Avengers climb → the city rises.
// Player 1 flies the ship through the lights. Player 2 works the guns (the computer does it when nobody else is there).
// Easy cannot fail. Normal/Hard: if the hull gives out, TALLY rewinds to the start of that leg. Then dawn on Earth.
// World axes: the flight runs toward +Z, so screen-right is −X.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, ramp, SKIP } from '../ending/kit.js';
import { makeFlame, makeBlackHole, V } from '../ending/stage.js';
import { glow } from '../engine/props.js';
import { makeNinth, makeColony, makeSquadron, makeCity, makeBoat } from './ending-allies.js';

const SPEED = 34, LEG = 18, LEGS = 4, END = SPEED * LEG * LEGS;     // metres
const SCALE = 0.34;                                                  // the 46 m ship, drawn to fit the chase camera
const BOUND_X = 17, BOUND_Y = 8;
const altAt = (z) => 15 + 70 * ramp(z, 0, END);
const LEG_INFO = [
  { key: 'roanoke', kicker: 'The Lost Colony', title: 'They light the coast', color: 0xff9a40, job: 'Fly through the fire rings' },
  { key: 'rome', kicker: 'The Ninth Legion', title: 'They raise the antenna', color: 0xffd45a, job: 'Fly through the charge rings' },
  { key: 'flight19', kicker: 'Flight 19', title: 'Five Avengers climb', color: 0xcfe4ff, job: 'Stay with the flight path' },
  { key: 'wreck', kicker: 'The City of Z', title: 'The city rises', color: 0x35ffd0, job: 'Thread the light to the scar' },
];

export async function rescue(E) {
  const { ui, beds, controls, g } = E; const S = {};
  const diff = () => E.sc.difficulty.id;

  // ═════════════════════════════════════════ build the night coast
  await E.stage('escape', { kicker: 'Ending', title: 'The Impossible Rescue' }, async (sc) => {
    const { scene, assets, util, world } = sc;
    sc.env.set('hub', { sunDir: [-0.6, 0.2, 0.75], sunIntensity: 2.4, hemiIntensity: 1.15, giant: { dir: [0.55, 0.16, 0.8], size: 0.13, colorA: 0xd0a47a, colorB: 0x7a5676, ring: 0xe8d6b8, tilt: 0.42 }, scar: null, clouds: null, photo: null, top: 0x040a20, horizon: 0x24506e, horizonSun: 0x8a5a68, stars: 1, fog: { color: 0x16324a, density: 0.0022, falloff: 0.006 }, shafts: 0, motes: { density: 0 }, exposure: 1.15 });
    sc.renderer.setBloom({ strength: 0.75, radius: 0.65, threshold: 0.78 });
    world.dusty = false;
    // sea: one plane that travels with the ship; the ripple texture stays put in the world
    const nc = document.createElement('canvas'); nc.width = nc.height = 128; const ng = nc.getContext('2d'), img = ng.createImageData(128, 128);
    let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const waves = Array.from({ length: 22 }, () => { const fx = Math.round(rnd() * 18 - 9), fy = Math.round(rnd() * 18 - 9) || 1; return [fx, fy, rnd() * 7, 26 / (1 + Math.hypot(fx, fy) * 0.45)]; });
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { let dx = 0, dy = 0; for (const [fx, fy, ph, amp] of waves) { const c = Math.cos((x * fx + y * fy) / 128 * Math.PI * 2 + ph) * amp, l = Math.hypot(fx, fy); dx += c * fx / l; dy += c * fy / l; } const i = (y * 128 + x) * 4; img.data[i] = 128 + dx * 0.8; img.data[i + 1] = 128 + dy * 0.8; img.data[i + 2] = 230; img.data[i + 3] = 255; }
    ng.putImageData(img, 0, 0);
    const ripple = S.ripple = new THREE.CanvasTexture(nc); ripple.wrapS = ripple.wrapT = THREE.RepeatWrapping; ripple.repeat.set(34, 34);
    const sea = S.sea = new THREE.Mesh(new THREE.PlaneGeometry(2800, 2800), new THREE.MeshStandardMaterial({ color: 0x0a2438, metalness: 0.75, roughness: 0.4, normalMap: ripple, normalScale: new THREE.Vector2(0.32, 0.32) })); sea.rotation.x = -Math.PI / 2; scene.add(sea);
    // two headlands: the channel the colony marks and the hill the Ninth camps on
    const coast = (side) => {
      const ge = new THREE.PlaneGeometry(150, 1500, 24, 100); ge.rotateX(-Math.PI / 2);
      const p = ge.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) {
        const u = side > 0 ? p.getX(i) + 75 : 75 - p.getX(i), x = side * (46 + u), z = p.getZ(i) + 620;
        const edge = ramp(u, 0, 26) * ramp(1500 / 2 - Math.abs(p.getZ(i)), 0, 140);
        const y = -3 + edge * (5 + util.fbm(x * 0.012, z * 0.012, 4, 8) * 34 * ramp(u, 18, 110));
        p.setXYZ(i, x, y, z); c.set(y < 2 ? 0x8a8290 : 0x2c3c4a).multiplyScalar(0.75 + util.fbm(x * 0.05, z * 0.05, 2, 3) * 0.6); col.push(c.r, c.g, c.b);
      }
      if (side < 0) { const ix = ge.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } }
      ge.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); ge.computeVertexNormals();
      if (ge.attributes.normal.getY(1200) < 0) { const ix = ge.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } ge.computeVertexNormals(); }
      const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); scene.add(m);
    };
    coast(1); coast(-1);
    // ── the allies, placed along the route ──
    S.allies = [];
    const ground = () => 0;
    for (const [z, side] of [[240, 1], [360, -1], [500, 1]]) { const c = await makeColony(assets, { span: 110, fires: 6, houses: 3, lit: E.b.roanoke, ground }); c.object.position.set(side * 56, 3.5, z); c.object.rotation.y = side > 0 ? 0 : Math.PI; c.object.scale.setScalar(1.5); scene.add(c.object); S.allies.push({ a: c, leg: 0, at: z - 330, secs: 4 }); }
    const nin = makeNinth({ h: 62, lit: E.b.rome }); nin.object.position.set(50, 8, END * 0.36 + 90); scene.add(nin.object); S.ninth = nin; S.allies.push({ a: nin, leg: 1, at: END * 0.25 - 40, secs: 6 });
    const nin2 = makeNinth({ h: 40, lit: E.b.rome }); nin2.object.position.set(-58, 8, END * 0.45 + 110); scene.add(nin2.object); S.allies.push({ a: nin2, leg: 1, at: END * 0.3, secs: 5 });
    const city = makeCity({ h: 120, radius: 150, inner: 0.55, lit: E.b.wreck, beam: false, corridor: 52 }); city.object.position.set(0, 0, END * 0.93); scene.add(city.object); S.allies.push({ a: city, leg: 3, at: END * 0.73, secs: 9 });
    const beamCity = makeCity({ h: 90, radius: 26, lit: E.b.wreck, seed: 11 }); beamCity.object.position.set(0, 0, END + 330); scene.add(beamCity.object); S.allies.push({ a: beamCity, leg: 3, at: END * 0.8, secs: 8 });
    const sq = S.sq = makeSquadron({ lit: E.b.flight19 }); scene.add(sq.object); sq.object.visible = false;
    // ── the ship ──
    const ship = S.shipRig = E.X.buildShip({ legs: false, ramp: false }); ship.setParts(4); ship.setInterior(true);
    const hull = S.hull = new THREE.Group(), tilt = new THREE.Group(); hull.add(tilt); tilt.add(ship.object); tilt.scale.setScalar(SCALE); ship.object.rotation.x = Math.PI / 2; ship.object.position.z = -23; scene.add(hull); S.tilt = tilt;
    ship.object.traverse((n) => { if (n.isMesh) n.castShadow = false; }); ship.hatchLight.visible = false;
    const flame = S.flame = makeFlame(ship.radius * 0.7, 18, { light: false }); flame.object.position.y = -0.9; ship.object.add(flame.object);
    const rim = new THREE.PointLight(0xffc890, 55, 34, 1.4); rim.position.set(3, 5, -7); hull.add(rim);
    const shield = S.shield = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x66fff0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); shield.scale.set(4, 3, 10); hull.add(shield);
    // ── rings to fly through ──
    const rg = new THREE.TorusGeometry(3.6, 0.2, 8, 40);
    S.gates = []; const lanes = [[0, 0], [-7, 1], [6, 3], [10, -1], [-4, -3], [-11, 2], [2, 4], [9, 1]];
    for (let leg = 0; leg < LEGS; leg++) {
      const mat = new THREE.MeshBasicMaterial({ color: LEG_INFO[leg].color, transparent: true, opacity: 0.95, toneMapped: false }); mat.color.multiplyScalar(1.7);
      for (let i = 0; i < 6; i++) { const z = SPEED * (leg * LEG + 3.6 + i * 2.5); const [lx, ly] = lanes[(leg * 3 + i) % lanes.length]; const m = new THREE.Mesh(rg, mat); m.position.set(lx * (leg % 2 ? -1 : 1), altAt(z) + ly * 0.9, z); scene.add(m); S.gates.push({ m, leg, z, done: false }); }
    }
    // ── echoes: things the black hole has not finished swallowing ──
    const core = new THREE.IcosahedronGeometry(1.5, 0); const spikes = []; for (let i = 0; i < 8; i++) { const c = new THREE.ConeGeometry(0.34, 2.6, 4); c.translate(0, 2, 0); const n = new THREE.Vector3(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1).normalize(); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n)); spikes.push(c.toNonIndexed()); }
    const eg = mergeGeometries([core, ...spikes], false);
    const em = new THREE.MeshStandardMaterial({ color: 0x1a0a22, roughness: 0.3, metalness: 0.7, emissive: 0xff2a7a, emissiveIntensity: 0.65, flatShading: true });
    S.echo = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(eg, em); m.visible = false; m.scale.setScalar(2); const h = glow(0xff3a8a, 6, 1.5); m.add(h); scene.add(m); return { m, live: false, v: new THREE.Vector3() }; });
    // tracers
    const tg = new THREE.CylinderGeometry(0.09, 0.09, 1, 5); tg.rotateX(Math.PI / 2);
    S.tracers = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.visible = false; m.frustumCulled = false; scene.add(m); return { m, t: 0 }; });
    const bh = S.bh = makeBlackHole(); scene.add(bh.mesh); bh.mesh.visible = true;
    // the fleet behind (those who came the slow way)
    S.fleet = [0, 1, 2, 3, 4, 5].map((i) => { const bt = makeBoat(i % 2 ? 0xe8dcc0 : 0xc86a50); bt.scale.setScalar(0.8); const l = glow(0xffc070, 2.2, 2); l.position.y = 2.6; bt.add(l); scene.add(bt); return bt; });
    S.state = { x: 0, y: 0, vx: 0, vy: 0, z: 0, tx: null, ty: 0 };
    hull.position.set(0, altAt(0), 0);
  });

  const sc = E.sc, cam = E.cam, st = S.state;
  const easy = diff() === 'easy', hard = diff() === 'hard';
  const maxHull = hard ? 4 : 6;
  const score = { gates: 0, gunKills: 0, hits: 0, rewinds: 0 };
  const G = { hull: maxHull, leg: -1, flash: 0, running: false, paused: false, over: false, spawn: 2, fire: 0, p2Idle: 99, chain: 0, ai: 0, sqt: 1.5, arc: 0, boost: 0 };

  // ═════════════════════════════════════════ overlay: banner, hull, reticle, touch and pause
  const hud = document.createElement('div'); hud.style.cssText = 'position:absolute;inset:0;z-index:11;pointer-events:auto;touch-action:none;font-family:var(--ui);user-select:none;-webkit-user-select:none';
  hud.innerHTML = `<div class=top style="position:absolute;top:calc(2.5% + var(--safe-t,0px));left:50%;transform:translateX(-50%);text-align:center;text-shadow:0 2px 6px #000;width:92%">
    <div class=leg style="font:600 .72em monospace;letter-spacing:.3em;text-transform:uppercase;color:#80ebee"></div><div class=job style="font-size:1.25em;margin:.2em 0"></div>
    <div style="height:5px;width:min(22em,70%);margin:.3em auto;background:#ffffff22"><i class=bar style="display:block;height:100%;width:0;background:#5fe0d0"></i></div>
    <div class=stat style="font-size:.82em;color:#ffd9a0"></div></div>
    <div class=who style="position:absolute;left:calc(1em + var(--safe-l,0px));bottom:calc(.8em + var(--safe-b,0px));font-size:.8em;line-height:1.7;text-shadow:0 2px 4px #000"></div>
    <div class=ret style="position:absolute;width:46px;height:46px;margin:-23px;border:2px solid #fff0a0;border-radius:50%;box-shadow:0 0 8px #ffb040;pointer-events:none"><i style="position:absolute;left:20px;top:20px;width:2px;height:2px;background:#fff"></i></div>
    <button class=pz data-end-btn style="position:absolute;z-index:2;right:calc(.8em + var(--safe-r,0px));top:calc(.8em + var(--safe-t,0px));min-width:44px;min-height:44px;background:#061422cc;color:#e6f4ff;border:1px solid #486076;border-radius:8px;font:600 1em system-ui">II</button>
    <div class=flash style="position:absolute;inset:0;background:radial-gradient(transparent 40%,#ff2a5a);opacity:0;pointer-events:none"></div>
    <div class=pause style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:1em;background:#020916cc;font-size:1.6em">Flight paused<small style="font-size:.6em;color:#93aab0">Start / P / the button to fly on</small></div>`;
  ui.root.insertBefore(hud, ui.root.firstChild); E.cleanups.push(() => hud.remove());
  // in flight the captions sit under the banner, never over the ship
  const css = document.createElement('style'); css.textContent = '.two-fly .skip{z-index:13}.two-fly .end-cap{bottom:auto!important;top:calc(6.4em + var(--safe-t,0px))!important}'; document.head.appendChild(css);
  ui.root.classList.add('two-fly'); E.cleanups.push(() => { css.remove(); ui.root.classList.remove('two-fly'); });
  const q = (s) => hud.querySelector(s);
  const el = { leg: q('.leg'), job: q('.job'), bar: q('.bar'), stat: q('.stat'), who: q('.who'), ret: q('.ret'), pz: q('.pz'), flash: q('.flash'), pause: q('.pause'), top: q('.top') };
  const ret = { x: 0.5, y: 0.4 };
  const togglePause = () => { if (G.over) return; G.paused = !G.paused; el.pause.style.display = G.paused ? 'flex' : 'none'; el.pz.textContent = G.paused ? '▶' : 'II'; sc.world.timeScale = G.paused ? 0 : 1; if (G.paused) controls.stopRumble(); };
  el.pz.addEventListener('click', (e) => { e.stopPropagation(); togglePause(); el.pz.blur(); });
  // touch / mouse: drag anywhere to steer (relative, so a thumb never covers the ship)
  let drag = null;
  hud.addEventListener('pointerdown', (e) => { if (e.target === el.pz) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: st.x, sy: st.y }; try { hud.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } });
  hud.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const k = 55 / Math.max(320, Math.min(innerWidth, innerHeight)); st.tx = clamp(drag.sx - (e.clientX - drag.x) * k * 1.3, -BOUND_X, BOUND_X); st.ty = clamp(drag.sy - (e.clientY - drag.y) * k, -BOUND_Y, BOUND_Y); });
  const lift = (e) => { if (drag && e.pointerId === drag.id) { drag = null; st.tx = null; } };
  hud.addEventListener('pointerup', lift); hud.addEventListener('pointercancel', lift);
  const onVis = () => { if (document.hidden && !G.paused && G.running) togglePause(); }; document.addEventListener('visibilitychange', onVis); E.cleanups.push(() => document.removeEventListener('visibilitychange', onVis));
  // a tall phone plays full screen rather than in the cinema band
  const flat = () => { ui.bandT.style.height = ui.bandB.style.height = '0px'; }; ui.onLayout = flat; flat(); E.cleanups.push(() => { ui.onLayout = null; ui.relayout(); });

  // ═════════════════════════════════════════ simulation
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), p2human = () => !!g.input.players[1].connected && G.p2Idle < 8;
  const project = (v, out) => { tmp.copy(v).project(sc.cam.cam); out.x = tmp.x * 0.5 + 0.5; out.y = 0.5 - tmp.y * 0.5; out.z = tmp.z; return out; };
  const sp = { x: 0, y: 0, z: 0 };
  const tracer = (from, to, color = 0xfff0a0) => { const t = S.tracers.find((r) => r.t <= 0); if (!t) return; t.t = 0.12; const m = t.m; m.visible = true; m.material.color.set(color).multiplyScalar(2); m.position.copy(from).lerp(to, 0.5); m.lookAt(to); m.scale.z = from.distanceTo(to); };
  const kill = (e, byGun) => { e.live = false; e.m.visible = false; sc.fx.explosion(e.m.position, 1.1); sc.audio.sfx('explode', { volume: 0.35, rate: 1.3 }); if (byGun) score.gunKills++; };
  const nearest = (maxZ) => { let best = null, bz = 1e9; for (const e of S.echo) if (e.live) { const d = e.m.position.z - st.z; if (d > 4 && d < maxZ && d < bz) { best = e; bz = d; } } return best; };
  const spawnEcho = () => { const e = S.echo.find((x) => !x.live); if (!e) return; e.live = true; e.m.visible = true; const z = st.z + 190; e.m.position.set((Math.random() - 0.5) * 34, altAt(z) + (Math.random() - 0.5) * 18, z);
    // aim at roughly where the ship is now: flying somewhere else is always an answer
    const tt = 190 / (SPEED + 14); e.v.set((st.x + (Math.random() - 0.5) * 5 - e.m.position.x) / tt, (altAt(st.z + SPEED * tt) + st.y - e.m.position.y) / tt, -14); };
  const hurt = () => {
    score.hits++; G.flash = 1; S.shield.material.opacity = 0.7; sc.cam.shake(0.6, 0.5); sc.audio.sfx('shield', { volume: 0.9 }); controls.rumble(0.8, 1, 320);
    if (!easy) G.hull--;
  };
  const sayQ = (who, text, secs = 3.6) => ui.caption({ who, text, secs }, { film: true });
  const legLines = [
    [E.b.roanoke ? { who: 'dare', text: 'We have lit every fire we own. Follow them out to sea.' } : { who: 'tally', text: 'The coast is dark. We will be navigating by memory. Mine, fortunately.' }, { who: 'slim', text: 'Fire rings! Somebody down there has been reading the manual.' }],
    [E.b.rome ? { who: 'marcus', text: 'Ninth! Raise the mast! Every shield you have polished for nineteen centuries, UP!' } : { who: 'tally', text: 'The Ninth is not answering. They remember the forge.' }, { who: 'doc', text: 'I am not saying I am airsick. I am saying medically nobody has ever been this airsick.' }],
    [E.b.flight19 ? { who: 'taylor', text: 'Flight 19, form on the big shiny one. And this time, I am NOT navigating.' } : { who: 'tally', text: 'Five planes on the beach, wings folded. They do not look up.' }, { who: 'tally', text: 'Echoes ahead. The black hole would like its things back.' }],
    [E.b.wreck ? { who: 'fawcett', text: 'My city, sir, is GETTING UP. Kindly inform the Royal Geographical Society!' } : { who: 'tally', text: 'No city. I will have to hold the corridor open by being very stubborn.' }, { who: 'tally', text: 'Scar ahead. For once I have run out of numbers. Keep flying.' }],
  ];
  let lineT = 0, lineN = 2;
  function startLeg(n) {
    G.leg = n; G.hull = maxHull; lineT = 0; lineN = 0; const L = LEG_INFO[n];
    el.leg.textContent = `${n + 1} / ${LEGS} · ${L.kicker}`; el.job.textContent = L.title;
    sc.audio.sfx(n === 3 ? 'ability' : 'objective', { volume: 0.8 }); controls.rumble(0.4, 0.3, 220);
    if (n === 2) { S.sq.object.visible = true; G.sqStart = st.z; sc.audio.sfx('prop_start', { volume: 0.8 }); if (E.b.flight19) beds.loop('props', 'amb:propeller', 0.3, 2); }
    if (n === 3) { sc.music('triumph', { fade: 1.5 }); beds.stop('props', 6); }
    if (n === 1 && E.b.rome) sc.audio.sfx('bell', { volume: 0.7 });
  }
  function rewind() {
    score.rewinds++; const z0 = G.leg * LEG * SPEED; st.z = z0;
    for (const e of S.echo) { e.live = false; e.m.visible = false; }
    for (const gate of S.gates) if (gate.leg === G.leg) { gate.done = false; gate.m.visible = true; }
    G.hull = maxHull; ui.cover(0.9, 0, '#dff'); ui.cover(0, 0.7); sayQ('tally', 'Hull gone. Rewinding. I have always wanted to say that.');
  }

  function step(dt) {
    const [p1, p2] = g.input.players, k = g.input.keys;
    // ── player one: fly ──
    let ax = p1.move.x, ay = p1.move.y;
    if (k.has('ArrowRight')) ax = 1; if (k.has('ArrowLeft')) ax = -1; if (k.has('ArrowUp')) ay = 1; if (k.has('ArrowDown')) ay = -1;
    if (p1.down('dleft')) ax = -1; if (p1.down('dright')) ax = 1;
    ax = clamp(ax, -1, 1); ay = clamp(ay, -1, 1);
    const px = st.x, py = st.y;
    if (st.tx !== null) { st.x += clamp(st.tx - st.x, -26 * dt, 26 * dt); st.y += clamp(st.ty - st.y, -18 * dt, 18 * dt); }
    else { st.vx = lerp(st.vx, -ax * 19, Math.min(1, dt * 7)); st.vy = lerp(st.vy, ay * 12, Math.min(1, dt * 7)); st.x += st.vx * dt; st.y += st.vy * dt; }
    st.x = clamp(st.x, -BOUND_X, BOUND_X); st.y = clamp(st.y, -BOUND_Y, BOUND_Y);
    const rx = (st.x - px) / Math.max(1e-3, dt), ry = (st.y - py) / Math.max(1e-3, dt);
    st.z += SPEED * dt;
    // ── legs and their lines ──
    const leg = Math.min(LEGS - 1, Math.floor(st.z / (LEG * SPEED)));
    if (leg !== G.leg) startLeg(leg);
    lineT += dt;
    if (lineN === 0 && lineT > 0.3) { const l = legLines[leg][0]; sayQ(l.who, l.text, 5); lineN = 1; }
    if (lineN === 1 && lineT > 8.5) { const l = legLines[leg][1]; sayQ(l.who, l.text, 4.6); lineN = 2; }
    // ── rings ──
    for (const gate of S.gates) {
      if (gate.done) continue;
      gate.m.rotation.z += dt * 0.8;
      if (st.z >= gate.z) {
        gate.done = true;
        if (Math.hypot(st.x - gate.m.position.x, altAt(gate.z) + st.y - gate.m.position.y) < (easy ? 5.6 : 4.4)) {
          score.gates++; G.boost = 1; gate.m.visible = false; sc.audio.sfx('pickup', { volume: 0.8, rate: 1 + (score.gates % 6) * 0.05 }); controls.rumble(0.35, 0.15, 110);
          sc.fx.burst({ pos: gate.m.position, count: 36, color: LEG_INFO[gate.leg].color, speed: 9, spread: 1, life: 0.8, size: 0.7, size2: 0.05, drag: 2 });
          // every third ring lets off a pulse that clears the sky: the pilot's reason to chase them
          if (++G.chain >= 3) { G.chain = 0; for (const e of S.echo) if (e.live) kill(e, false); sc.fx.ring(gate.m.position, { color: LEG_INFO[gate.leg].color, radius: 34, life: 0.8, width: 0.6, y: 0 }); sc.audio.sfx('ability', { volume: 0.8 }); controls.rumble(0.8, 0.6, 320); }
        }
      }
    }
    // ── echoes ──
    G.spawn -= dt;
    if (G.spawn <= 0 && st.z < END - 240) { G.spawn = [3.4, 2.1, 1.25, 1.1][leg] * (easy ? 1.25 : hard ? 0.75 : 1); spawnEcho(); if (hard && leg > 1) spawnEcho(); }
    const sy = altAt(st.z) + st.y;
    for (const e of S.echo) if (e.live) {
      e.m.position.addScaledVector(e.v, dt); e.m.rotation.x += dt * 2; e.m.rotation.y += dt * 1.4;
      const dz = e.m.position.z - st.z;
      if (Math.abs(dz) < 3.5 && Math.hypot(e.m.position.x - st.x, e.m.position.y - sy) < (easy ? 3 : 4)) { kill(e, false); hurt(); }
      else if (dz < -16) { e.live = false; e.m.visible = false; }
    }
    // ── the guns ──
    // a second pad left on the sofa does not count: the computer covers until somebody touches it
    G.p2Idle = p2.connected && (Math.hypot(p2.move.x, p2.move.y) > 0.25 || Math.hypot(p2.look.x, p2.look.y) > 0.25 || ['a', 'x', 'rt'].some((b) => p2.down(b))) ? 0 : G.p2Idle + dt;
    G.fire -= dt; const muzzle = tmp2.set(st.x, sy + 1.4, st.z + 4);
    if (p2human()) {
      ret.x = clamp(ret.x + (p2.move.x + p2.look.x) * dt * 0.75, 0.04, 0.96); ret.y = clamp(ret.y - (p2.move.y + p2.look.y) * dt * 1.0, 0.08, 0.92);
      if ((p2.down('a') || p2.down('rt') || p2.down('x')) && G.fire <= 0) {
        G.fire = 0.17; let hit = null, hd = easy ? 0.13 : 0.085; const asp = innerWidth / innerHeight;
        for (const e of S.echo) if (e.live && e.m.position.z - st.z > 4 && e.m.position.z - st.z < 175) { project(e.m.position, sp); const d = Math.hypot((sp.x - ret.x) * asp, sp.y - ret.y); if (d < hd) { hd = d; hit = e; } }
        const aim = hit ? hit.m.position : tmp.set(ret.x * 2 - 1, 1 - ret.y * 2, 0.5).unproject(sc.cam.cam).sub(sc.cam.cam.position).normalize().multiplyScalar(120).add(sc.cam.cam.position);
        tracer(muzzle, aim); sc.audio.sfx('shoot', { volume: 0.35 }); g.input.rumble(1, { weak: 0.3, strong: 0.1 }, 70);
        if (hit) { kill(hit, true); g.input.rumble(1, { weak: 0.6, strong: 0.5 }, 160); }
      }
    } else {
      // the computer: a little late on purpose, so dodging still matters
      G.ai -= dt; const e = nearest(easy ? 120 : 90);
      if (e) { project(e.m.position, sp); ret.x = lerp(ret.x, sp.x, Math.min(1, dt * 7)); ret.y = lerp(ret.y, sp.y, Math.min(1, dt * 7)); }
      else { ret.x = lerp(ret.x, 0.5, dt * 2); ret.y = lerp(ret.y, 0.4, dt * 2); }
      if (e && G.ai <= 0) { G.ai = easy ? 0.8 : hard ? 1.5 : 1.15; tracer(muzzle, e.m.position); sc.audio.sfx('shoot', { volume: 0.25 }); if (easy || Math.random() < 0.75) kill(e, true); }
    }
    // ── help from below ──
    for (const al of S.allies) { al.k = clamp((al.k || 0) + (st.z > al.at ? dt / al.secs : 0), 0, 1); al.a.set(al.k); al.a.update(dt); }
    if (leg === 1 && E.b.rome) { G.arc -= dt; const e = nearest(150); if (G.arc <= 0 && e) { G.arc = 2.6; tracer(tmp.set(50, 8 + S.ninth.tipY, END * 0.36 + 90), e.m.position, 0xffd45a); kill(e, false); } }
    if (S.sq.object.visible) {
      const u = ramp(st.z - G.sqStart, 0, 7 * SPEED);
      S.sq.planes.forEach((p, i) => {
        const slot = [[-13, 1, 22], [13, 0, 24], [-20, 5, 36], [20, 4, 38], [0, 10, 52]][i];
        if (E.b.flight19) { p.object.position.set(st.x * 0.5 + slot[0], lerp(1.5, sy + slot[1], ramp(u, i * 0.08, 0.6 + i * 0.1)), st.z + slot[2] - (1 - u) * 6); p.object.rotation.set(-0.45 * (1 - u), 0, Math.sin(st.z * 0.02 + i) * 0.12 + rx * 0.008, 'YXZ'); }
        else { const z = G.sqStart + 130 + i * 24; p.object.position.set((i % 2 ? 1 : -1) * (60 + i * 3), 10 + i, z); p.object.rotation.set(0, 2.4, 0); }
      });
      S.sq.update(dt);
      if (E.b.flight19 && u > 0.9) { G.sqt -= dt; const e = nearest(130); if (G.sqt <= 0 && e) { G.sqt = 1.9; const p = S.sq.planes[(Math.random() * 5) | 0]; tracer(p.object.position, e.m.position, 0xbfe0ff); kill(e, false); } }
    }
    // ── ship, sea, fleet, camera ──
    S.hull.position.set(st.x, sy, st.z);
    S.tilt.rotation.set(clamp(-ry * 0.022, -0.3, 0.3) - 0.04, clamp(rx * 0.014, -0.25, 0.25), clamp(rx * 0.035, -0.6, 0.6));
    G.boost = Math.max(0, G.boost - dt * 1.4); S.flame.set(0.3 + G.boost * 0.4); S.flame.update(dt);
    S.shield.material.opacity = Math.max(0, S.shield.material.opacity - dt * 1.6);
    S.sea.position.set(0, 0, st.z); S.ripple.offset.set(st.z * 0.0004, -st.z / 2800 * 34 % 1);
    S.fleet.forEach((b, i) => { const show = leg >= 0; b.visible = show; b.position.set((i % 2 ? 1 : -1) * (13 + i * 4), 0.5 + Math.sin(st.z * 0.05 + i) * 0.3, st.z + 40 + i * 17 - st.z * 0.012); });
    for (const t of S.tracers) if (t.t > 0) { t.t -= dt; t.m.material.opacity = clamp(t.t / 0.12, 0, 1); if (t.t <= 0) t.m.visible = false; }
    if (!easy && G.hull <= 0) rewind();
  }

  const camP = new THREE.Vector3(), camL = new THREE.Vector3(), scarDir = new THREE.Vector3();
  const frame = () => {
    const tall = innerWidth / innerHeight < 0.9, back = tall ? 38 : 25, sy = altAt(st.z) + st.y;
    camP.set(st.x * 0.72, sy + (tall ? 18 : 14), st.z - back); camL.set(st.x * 0.86, sy - 1, st.z + 22);
    sc.cam.cut(camP, camL, tall ? 80 : 58);
    scarDir.set(-camP.x * 0.001, 0.02 + 0.05 * ramp(st.z, END * 0.6, END), 1).normalize();
    S.bh.place(camP, scarDir, 0.035 + 0.05 * ramp(st.z, END * 0.55, END) + Math.pow(ramp(st.z, END - 40, END + 90), 2) * 0.9, 750);
    S.bh.set(E.b.wreck ? 1 + ramp(st.z, END * 0.75, END) : 0.9); S.bh.update(1 / 60);
  };
  let hudT = 0;
  function paintHud(dt) {
    G.flash = Math.max(0, G.flash - dt * 2.5); el.flash.style.opacity = (G.flash * 0.7).toFixed(2);
    el.ret.style.left = (ret.x * 100).toFixed(1) + '%'; el.ret.style.top = (ret.y * 100).toFixed(1) + '%';
    el.ret.style.borderColor = p2human() ? '#fff0a0' : '#ffffff66';
    hudT -= dt; if (hudT > 0) return; hudT = 0.25;
    el.bar.style.width = Math.min(100, st.z / END * 100).toFixed(1) + '%';
    el.stat.textContent = `${LEG_INFO[Math.max(0, G.leg)].job}  ·  rings ${score.gates} (pulse in ${3 - G.chain})  ·  echoes ${score.gunKills}  ·  hull ${easy ? '∞' : '◆'.repeat(Math.max(0, G.hull)) + '◇'.repeat(maxHull - Math.max(0, G.hull))}`;
    const d = controls.device;
    const fly = d === 'touch' ? 'drag to fly' : d === 'kb' ? 'WASD / arrows to fly' : 'left stick to fly';
    el.who.innerHTML = `<b style="color:#80ebee">P1</b> ${fly}<br><b style="color:#fff0a0">P2</b> ${p2human() ? 'stick aims · hold <span class="kbd a">A</span> to fire' : 'guns: computer (a second controller takes over)'}`;
  }

  // ═════════════════════════════════════════ fly it
  sc.music('flight', { fade: 1.5 }); beds.loop('roar', 'amb:rocket_roar', 0.25, 1); beds.loop('wind', 'amb:wind', 0.2, 1);
  frame(); ui.cover(0, 1);
  let skipped = false;
  if (Number(g.debug.get('endz'))) st.z = Number(g.debug.get('endz'));
  E.rescueState = { st, G, score, S };
  skipped = await E.section('escape', async (tok) => {
    G.running = true;
    sayQ('vonderau', 'Everyone who is coming is coming. Take us up.', 3);
    let rum = 0, prevStart = false;
    const off = E.onTick((raw) => {
      if (tok.skipped) return;
      // start / P pauses (B and Esc are the hold-to-skip)
      const start = g.input.players.some((p) => p.down('start')) || g.input.keys.has('KeyP');
      if (start && !prevStart) togglePause(); prevStart = start;
      if (G.paused) return;
      let left = Math.min(raw, 0.25); while (left > 0.0001) { const dt = Math.min(left, 1 / 30); left -= dt; step(dt); }
      frame(); paintHud(raw);
      rum -= raw; if (rum <= 0) { rum = 0.3; controls.rumble(0.12, 0.05, 320); }
    });
    tok.onEnd(off);
    await tok.until(() => st.z >= END, 600);
    // into the scar
    G.running = false; el.top.style.display = 'none'; el.ret.style.display = 'none'; el.who.style.display = 'none'; el.pz.style.display = 'none';
    ui.clearCaption(); sc.audio.sfx('ability'); controls.rumble(1, 1, 900); beds.one('assets/audio/cinematic/cine_07_blackhole.m4a', 1);
    off();
    await tok.tween(3, (k) => { st.z = END + k * 95; const sy = altAt(END) + st.y; st.x = lerp(st.x, 0, k * 0.1); st.y = lerp(st.y, 0, k * 0.1); S.hull.position.set(st.x, sy, st.z + k * 60); S.flame.set(1); S.flame.update(1 / 30); frame(); ui.tint(ramp(k, 0.55, 1), '#ffffff'); }, 'in');
  }, { skip: 'skip the flight', touchAnywhere: false });
  G.over = true; G.paused = false; el.pause.style.display = 'none'; controls.stopRumble();
  await ui.cover(1, 0.5, '#fff'); ui.tint(0); beds.stopAll(1); hud.remove(); ui.root.classList.remove('two-fly'); ui.onLayout = null; ui.relayout();

  await arrival(E);

  const gunLine = score.gunKills ? ` The guns accounted for ${score.gunKills} echo${score.gunKills === 1 ? '' : 'es'}.` : '';
  return { title: 'The Impossible Rescue', music: 'credits', cards: [
    { ids: E.seats, name: 'The Impossible Rescue', tag: 'Final transmission', text: 'The Ninth lifts its antenna. The colony lights the coast. Five planes climb through the gap, and the city rises behind them. For once, Tally runs out of numbers.' },
    { ids: ['vonderau'], name: 'The Last Boat', tag: 'Six months later', text: 'At sunrise the last boat lands on Earth. The chimp is still guarding two empty seats. Nobody has the heart to move him.' },
    ...(skipped ? [] : [{ ids: [], name: 'Flight Record', tag: 'Filed by TALLY', text: `${score.gates} of ${LEGS * 6} rings.${gunLine} ${score.hits ? `The hull was touched ${score.hits} time${score.hits === 1 ? '' : 's'}. It has forgiven you.` : 'Not one scratch. Slim is claiming credit.'}${score.rewinds ? ` Rewinds: ${score.rewinds}. We agreed never to discuss them.` : ''}` }]),
  ] };
}

// ═════════════════════════════════════════ dawn on Earth
async function arrival(E) {
  const { ui, beds, controls, seats } = E; const S = {};
  await E.stage('home', { kicker: 'Earth', title: 'Sunrise' }, async (sc) => {
    const { scene, util, world, assets } = sc;
    sc.env.set('day', { photo: { name: 'sky_dawn_launch', az: 0.62, mix: 0.85, gain: 0.95, tint: 0xfff0e2 }, top: 0x3b69ad, horizon: 0xf2b78c, bottom: 0x77706e, haze: 0.6, sunDir: [0.25, 0.2, -0.95], sunColor: 0xffb878, sunIntensity: 3.4, sunSize: 1.5, hemiSky: 0x9fb9e6, hemiGround: 0x8a6a58, hemiIntensity: 1.0, stars: 0, fog: { color: 0xdcb99c, density: 0.003 }, exposure: 1.0 });
    sc.env.setShadowRange(26); sc.renderer.setBloom({ strength: 0.5, radius: 0.6, threshold: 0.86 }); world.dusty = false;
    const h = (x, z) => (z < -14 ? Math.max(-2, (z + 14) * 0.12) : (util.fbm(x * 0.08, z * 0.08, 2, 9) - 0.5) * 0.15);
    const mat = await assets.pbr('assets/textures/ground/sand_01', [1, 1]);
    world.makeTerrain({ size: 400, segments: 120, height: h, texRepeat: 66, material: mat, tex: { a: '#b0a088', b: '#ffffff', scale: 6 }, color: () => 0xe8c8a0 });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), new THREE.MeshStandardMaterial({ color: 0x2a5a72, metalness: 0.6, roughness: 0.22 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.35, -266); scene.add(sea);
    const ship = E.X.buildShip(); ship.setParts(4); ship.setInterior(true); ship.object.position.set(20, 0, -6); ship.object.rotation.y = -0.7; scene.add(ship.object);
    const boats = [[-9, -17, 0.5, 0xe8dcc0], [-1, -21, -0.1, 0xc86a50], [8, -19, -0.5, 0xe8dcc0]].map(([x, z, ry, c]) => { const b = makeBoat(c); b.position.set(x, 0.2, z); b.rotation.y = ry; scene.add(b); return b; });
    let t = 0; E.onTick((dt) => { t += dt; ship.update(dt, t); boats.forEach((b, i) => { b.position.y = 0.2 + Math.sin(t * 1.3 + i) * 0.12; b.rotation.z = Math.sin(t * 0.9 + i * 2) * 0.05; }); });
    // two empty seats and their guard
    const wood = new THREE.MeshStandardMaterial({ color: 0x6a4428, roughness: 0.8 }), pad = new THREE.MeshStandardMaterial({ color: 0x24365c, roughness: 0.7 });
    for (const x of [3.6, 4.7]) { const chair = new THREE.Group(); const bx = (w, hh, d, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); o.position.set(px, py, pz); o.castShadow = true; chair.add(o); };
      bx(0.7, 0.12, 0.65, pad, 0, 0.55, 0); bx(0.7, 1.0, 0.12, pad, 0, 1.1, -0.32); for (const lx of [-0.3, 0.3]) for (const lz of [-0.27, 0.27]) bx(0.08, 0.5, 0.08, wood, lx, 0.25, lz); chair.position.set(x, 0, 4); chair.rotation.y = -0.2; chair.scale.setScalar(0.72); scene.add(chair); }
    const add = async (id, x, z, yaw) => { const p = await E.puppet(id); p.place(x, h(x, z), z, yaw); p.ground = h; return p; };
    S.biscuit = await add('biscuit', 5.8, 4.3, -0.25);
    await add('vonderau', 0.4, 2.2, 0.25); await add('slim', -1.4, 2.6, 0.5); await add('tally', 1.7, 3.6, -0.3);
    // the rest come up the beach from the boats
    const ids = ['earhart', 'marcus', 'taylor', 'dare', 'fawcett'].filter((id) => !seats.includes(id));
    S.walkers = [];
    for (let i = 0; i < ids.length; i++) S.walkers.push({ p: await add(ids[i], -9 + i * 3.7, -10 - (i % 2) * 2, 0), to: [-6.5 + i * 1.7 + (i > 2 ? 0.6 : 0), -1.6 - (i % 2) * 1.6] });
    for (let i = 0; i < seats.length; i++) await add(seats[i], -2.9 - i * 1.3, 2.3 - i * 0.3, 0.6);
    E.cam.move({ p: [-4, 2.2, 13], l: [0, 2.6, -8], f: 52 }, { p: [-2, 2, 11], l: [0.5, 2, -6], f: 50 }, 12, 'out');
  });
  const sc = E.sc, cam = E.cam;
  ui.cover(0, 2, '#fff'); sc.music('wonder', { fade: 2 }); beds.loop('wind', 'amb:wind', 0.2, 2);
  await E.section('home', async (tok) => {
    for (const w of S.walkers) w.p.walkTo(w.to[0], w.to[1], { speed: 1.5 }).then(() => w.p.face(0.5, 8));
    await E.say(tok, 'vonderau', 'Count them off, Tally.');
    await E.say(tok, 'tally', 'Everybody. That is not a number I have had to use before.', 4.4);
    cam.move({ p: [3.2, 1.5, 8.2], l: [5, 0.85, 4.1], f: 40 }, { p: [3.6, 1.35, 7.4], l: [5.1, 0.85, 4.1], f: 36 }, 12, 'out');
    S.biscuit.play('wave', { once: false }, 'idle'); controls.rumble(0.3, 0.2, 200);
    await E.say(tok, 'slim', 'Colonel, you can stand down. We are home. …He is not standing down.', 4.6);
    S.biscuit.play('idle');
    await E.say(tok, 'vonderau', 'Then he outranks me. Leave him to it.', 3.8);
    cam.move({ p: [-11, 5, 17], l: [0, 2.5, -10], f: 52 }, { p: [-14, 8, 24], l: [0, 3, -12], f: 52 }, 10, 'inout'); await tok.wait(3.5);
  });
}
