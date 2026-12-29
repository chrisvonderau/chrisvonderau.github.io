// The six-to-ten seconds after the choice: a community lights its relay and cheers, or watches it go dark.
// Self-contained: its own scene, camera and overlay. Captions only. Cleans up before resolving.
import * as THREE from 'three';
import { fire, glow, crystal } from '../engine/props.js';
import { makeRng, fbm } from '../engine/util.js';
import { buildAvenger } from '../regions/flight19/avenger.js';
import { buildRelay, RELAY, RELAY_IDS } from './relay-kit.js';

const A = 'assets/models/props/', SKY = 'assets/textures/sky_real/';
const LINES = {
  rome: { gain: 'A sentry of the Ninth joins your camp with ammunition.', who: 'Smith of the Ninth', on: 'Shields up, lads — all the way up! Commander, your camp has our spears now.', off: 'We melted our shields for that mast. You took the fire out of it.' },
  flight19: { gain: 'Their radio man joins your camp with a power cell.', who: 'Flight 19 radio operator', on: 'Loud and clear! Fox Tare has the lady’s signal — we will carry it across the sea.', off: 'Radio’s dead, sir. That was the last battery we had.' },
  roanoke: { gain: 'A provisioner joins your camp with rations.', who: 'Keeper of the colony', on: 'The cellar is cold and the coast is lit. Eleanor says your pilots will not go hungry.', off: 'The cellar is warming. We will bar the gate and manage, as we always have.' },
  wreck: { gain: 'The caretaker joins your camp with salvage.', who: 'Caretaker of the City', on: 'THE SECOND SOCKET WAKES. THE DOOR REMEMBERS HOW TO OPEN WIDE.', off: 'THE SOCKET SLEEPS. THE DOOR WILL STAY NARROW.' },
};
const SETS = {
  rome: { haze: 0x4c463a, sky: 'sky_rome_golden_1k', ground: 'sand_01', tint: 0x9a806a, crowd: ['legionary', 'legionary', 'legionary', 'legionary', 'legionary', 'legionary'], rep: 'legionary',
    props: [['rome/temple_firstage_level3', -15, -19, 8, 0.5], ['rome/barracks_firstage_level3', 15, -18, 7, -0.6], ['rome/arena_banner', -7.5, -9, 3.6, 0.2], ['rome/arena_banner', 7.5, -9, 3.6, -0.2], ['rome/arena_weapon-rack', -11, -4, 1.8, 0.9], ['rome/arena_weapon-rack', 11.5, -4, 1.8, -1]], fires: [['brazier', -5.6, -7], ['brazier', 5.6, -7], ['brazier', -9, 0], ['brazier', 9, -1]] },
  flight19: { haze: 0x2a3448, sky: 'sky_flight19_highcloud_1k', ground: 'rocky_terrain_02', tint: 0x6f7888, crowd: ['airman', 'airman', 'airman', 'airman', 'airman'], rep: 'airman',
    props: [['camp/tent-canvas', -10, -8, 2.8, 0.7], ['camp/box-large', -6, -3, 0.9, 0.3], ['village/barrel', 6.2, -3.4, 1.1, 0], ['camp/box-large', 6.8, -2.6, 0.7, 1]], planes: [[-13.5, -15, 0.75], [14, -13, -0.9]], fires: [['campfire', -7, -1], ['campfire', 8, -5]] },
  roanoke: { haze: 0x161e22, sky: 'sky_roanoke_overcast_night_1k', ground: 'forest_ground_04', tint: 0x6a7266, crowd: ['colonist', 'colonist', 'colonist', 'colonist', 'colonist', 'colonist'], rep: 'colonist',
    props: [['village/house_1', -12, -15, 6, 0.6], ['village/house_2', 12, -15, 6, -0.6], ['village/house_3', -16, -5, 5.5, 1.2], ['village/house_4', 16, -6, 5.5, -1.2], ['village/well', 7, -7, 2.2, 0], ['village/fence', -7.5, -8, 1, 0.2], ['village/cart', -8, -2, 1.4, 0.8]], fires: [['lantern', -5, -5], ['lantern', 5, -4], ['torch', -10, 0], ['torch', 10, -1]] },
  wreck: { haze: 0x0e2830, sky: 'sky_wreck_bluehour_1k', ground: 'rock_ground', tint: 0x4a6a70, crowd: ['echo', 'echo', 'echo', 'echo'], rep: 'echo',
    props: [['scifi/column_1', -9, -13, 8, 0], ['scifi/column_1', 9, -13, 8, 0], ['scifi/column_3', -14, -6, 6, 0], ['scifi/column_3', 14, -6, 6, 0], ['scifi/props_statue', -8, -5, 3, 0.5], ['scifi/props_statue', 8, -5, 3, -0.5]], crystals: true, fires: [] },
};

const CSS = 'position:fixed;inset:0;z-index:10001;pointer-events:auto;touch-action:none;font:16px/1.45 system-ui;color:#effbff;cursor:pointer';
function overlay(ui) {
  const o = document.createElement('div'); o.id = 'relayMoment'; o.style.cssText = CSS;
  o.innerHTML = `<div data-veil style="position:absolute;inset:0;background:#02050b;opacity:1"></div>
<div style="position:absolute;top:0;left:0;right:0;height:7vh;background:#000"></div><div style="position:absolute;bottom:0;left:0;right:0;height:7vh;background:#000"></div>
<div data-head style="position:absolute;top:calc(9vh + env(safe-area-inset-top));left:4vw;text-shadow:0 2px 8px #000;opacity:0;transition:opacity .5s"><small style="font:600 13px monospace;letter-spacing:.2em;text-transform:uppercase"></small><div style="font:normal clamp(22px,3.4vw,40px)/1.15 Georgia;color:#fff2da"></div><p data-sub style="margin:4px 0 0;font-size:clamp(13px,1.7vw,17px);color:#cfe0ee"></p></div>
<div data-cap style="position:absolute;bottom:8.5vh;left:50%;transform:translateX(-50%);width:min(760px,90vw);text-align:center;background:#06101ed9;border:1px solid #48607688;border-radius:12px;padding:12px 20px;opacity:0;transition:opacity .4s;font-size:clamp(15px,2.4vh,21px)"><b style="display:block;font:600 12px monospace;letter-spacing:.16em;text-transform:uppercase"></b><span></span></div>
<button type="button" style="position:absolute;bottom:calc(2vh + env(safe-area-inset-bottom));right:3vw;font:600 14px system-ui;color:#e6f4ff;background:#091726;border:1px solid #486076;border-radius:8px;min-height:40px;padding:6px 18px;cursor:pointer">Skip ▸</button>`;
  ui.append(o); return o;
}

/** Plays the moment for one choice. Safe to call with no scene loaded; always resolves. */
export async function relayMoment(g, regionId, powered) {
  const S = SETS[regionId]; if (!S) return;
  const R = g.renderer, info = RELAY[regionId], hex = '#' + new THREE.Color(info.color).getHexString();
  const prev = { onFrame: g.onFrame, hook: g.renderHook, state: g.state, scene: R._scene, cam: R._camera, bloom: { ...R.bloomParams }, exposure: R.exposure, grade: { ...R.grade } };
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.1, 600);
  const visuals = [], sounds = [], owned = [];
  const root = overlay(document.getElementById('ui') || document.body);
  const veil = root.querySelector('[data-veil]'), head = root.querySelector('[data-head]'), cap = root.querySelector('[data-cap]');
  head.firstElementChild.textContent = info.name; head.firstElementChild.style.color = hex;
  let skip = false, age = 0;
  const askSkip = (e) => { e.preventDefault(); e.stopPropagation(); if (age > 0.5) skip = true; };
  root.addEventListener('pointerdown', askSkip);
  const readInput = (dt) => { age += dt; const m = g.input.menu; if (age > 0.5 && (m.confirm || m.back || m.start)) { skip = true; g.input.consume(); } };
  g.state = 'cine'; g.renderHook = null; g.onFrame = (dt) => readInput(Math.min(dt, 0.1));
  g.input.releasePointer(); g.input.wantPointerLock = false; g.input.touch.show(false); g.input.stopRumble();
  try {
    // ── build ──
    const rnd = makeRng(RELAY_IDS.indexOf(regionId) * 977 + 11);
    const model = async (path, x, z, h, ry) => { const m = await g.assets.model(A + path + '.glb', {}); if (!m) return; const b = new THREE.Box3().setFromObject(m), size = b.getSize(new THREE.Vector3()); const k = h / Math.max(0.01, size.y); m.scale.multiplyScalar(k); m.position.set(x, -b.min.y * k, z); m.rotation.y = ry; scene.add(m); };
    const skyP = g.assets.texture(SKY + S.sky + '.jpg').then((t) => { if (!t) return; const s = t.clone(); s.mapping = THREE.EquirectangularReflectionMapping; s.needsUpdate = true; owned.push(s); scene.background = s; scene.environment = s; });
    const gp = g.assets.pbr('assets/textures/ground/' + S.ground, [28, 28]).then((maps) => { const geo = new THREE.PlaneGeometry(240, 240, 96, 96), at = geo.attributes.position; for (let i = 0; i < at.count; i++) { const d = Math.hypot(at.getX(i), at.getY(i) - 8), k = Math.min(1, Math.max(0, (d - 26) / 30)); at.setZ(i, k * (fbm(at.getX(i) * 0.04, at.getY(i) * 0.04, 3, 5) - 0.3) * 14); } geo.computeVertexNormals(); const mat = new THREE.MeshStandardMaterial({ color: S.tint, roughness: 1, ...maps }); delete mat.userData.shared; owned.push(geo, mat); const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); });
    const actors = [];
    const has = (v, ...names) => names.find((n) => v.has(n)) || names[names.length - 1];
    const person = async (id, x, z, yaw) => {
      const v = await g.chars.create(id, id === 'echo' ? { tint: 0xbfffee } : {}); v.root.position.set(x, 0, z); v.root.rotation.y = yaw; scene.add(v.root); visuals.push(v);
      const n = actors.length, a = { v, x, z, yaw, delay: rnd() * 0.5, state: '', party: has(v, ['Dance', 'OverhandThrow', 'Yes'][n % 3], 'cheer') }; actors.push(a); return a;
    };
    const load = (async () => {
      await Promise.all([skyP, gp, ...S.props.map((p) => model(...p))]);
      // the crowd stands either side, leaving the foot of the mast in view
      let i = 0; for (const id of S.crowd) { const side = i % 2 ? 1 : -1, row = i >> 1; const x = side * (2.5 + row * 1.55 + rnd() * 0.4), z = -1.6 - (row % 2) * 1.7 - rnd(); await person(id, x, z, -x * 0.07); i++; }
      return person(S.rep, -2.9, 1.3, 0.34);
    })();
    // never leave the player on a black screen: a slow or failed load skips the moment
    let loaded = false, rep = null; load.then((a) => { rep = a; loaded = true; }, (e) => { console.warn('[relay] could not load', e); skip = true; });
    for (let waited = 0; !loaded && !skip && waited < 20000; waited += 50) await new Promise((r) => setTimeout(r, 50));
    if (skip || !loaded) return;

    const relay = buildRelay(regionId); relay.object.position.set(0, 0, -13); relay.object.scale.setScalar(0.82); scene.add(relay.object);
    for (const [x, z, ry] of S.planes || []) { const p = buildAvenger({ trim: 0xf0c020, shadows: true }); p.object.position.set(x, p.groundY, z); p.object.rotation.set(p.groundPitch, ry, 0, 'YXZ'); scene.add(p.object); }
    if (S.crystals) for (let i = 0; i < 14; i++) { const c = crystal(0.5 + rnd() * 1.1, info.color, i + 2); const s = i % 2 ? 1 : -1; c.position.set(s * (4 + rnd() * 10), 0, -4 - rnd() * 14); scene.add(c); }
    const fires = S.fires.map(([kind, x, z]) => { const f = fire(kind, null, { intensity: 20, distance: 13 }); f.object.position.set(x, 0, z); scene.add(f.object); return f; });
    scene.fog = new THREE.FogExp2(S.haze, 0.017);
    const hazeFull = new THREE.Color(S.haze);
    const hemi = new THREE.HemisphereLight(0x8fa8d8, 0x2a1c18, 1); scene.add(hemi);
    const moon = new THREE.DirectionalLight(0xb8ccff, 1.3); moon.position.set(8, 14, 10); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, far: 50 }); scene.add(moon);
    const flood = new THREE.PointLight(info.color, 0, 60, 1.4); flood.position.set(0, 9, -9); scene.add(flood);
    const face = new THREE.PointLight(0xffe2c4, 14, 14, 1.6); face.position.set(1.2, 3.2, 4.5); scene.add(face);
    // sparks: a small ballistic point cloud of our own
    const N = 420, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), life = new Float32Array(N);
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pos.fill(-99);
    const spark = glow(0xffffff, 1, 1); const sm = new THREE.PointsMaterial({ color: new THREE.Color(info.color).multiplyScalar(3), size: 0.34, map: spark.material.map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const points = new THREE.Points(sg, sm); points.frustumCulled = false; scene.add(points); owned.push(sg, sm, spark.material);
    let next = 0;
    const burst = (at, n, speed) => { for (let k = 0; k < n; k++) { const i = next++ % N, a = rnd() * 6.283, u = rnd() * 2 - 1, q = Math.sqrt(1 - u * u), s = speed * (0.4 + rnd() * 0.6); pos.set([at.x, at.y, at.z], i * 3); vel.set([Math.cos(a) * q * s, u * s + speed * 0.3, Math.sin(a) * q * s], i * 3); life[i] = 0.9 + rnd() * 1.1; } };

    R.bind(scene, cam); R.setBloom({ strength: 0.75, radius: 0.65, threshold: 0.8 }); R.setExposure(1); R.setGrade({ contrast: 0.24, saturation: 1.08, vignette: 0.34 });
    const sfx = (n, o) => g.audio.sfx(n, o), bed = (url, volume) => sounds.push(g.audio.play(url, { loop: true, volume, fadeIn: 0.6 }));
    bed('assets/audio/ambient/' + (powered ? 'fire_loop' : 'wind_loop') + '.m4a', powered ? 0.3 : 0.45);
    for (const a of actors) { a.v.play('idle', { force: true }); a.v.update(rnd() * 2, 0); }
    relay.setLevel(powered ? 0 : 1);
    const T = 8.6, done = {}, once = (k, fn) => { if (!done[k]) { done[k] = true; fn(); } };
    const total = RELAY_IDS.filter((id) => (id === regionId ? powered : g.save.data.flags.beacons?.[id] === true)).length;
    const line = LINES[regionId];
    const title = (big, small) => { head.children[1].textContent = big; head.querySelector('[data-sub]').textContent = small; head.style.opacity = 1; };
    const caption = () => { cap.firstElementChild.textContent = line.who; cap.firstElementChild.style.color = hex; cap.lastElementChild.textContent = powered ? line.on : line.off; cap.style.opacity = 1; };
    const tmp = new THREE.Vector3(), look = new THREE.Vector3(), ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

    await new Promise((resolve) => {
      let t = 0, boom = 0;
      const step = (raw) => {
        const dt = Math.min(raw, 0.1); readInput(dt); t += dt;
        if (skip || t >= T) { g.onFrame = null; resolve(); return; }
        veil.style.opacity = Math.max(1 - t / 0.6, ss(T - 0.6, T, t));
        let level, mood;      // mood: how warm the whole scene is
        if (powered) {
          level = ss(1.3, 3.2, t); mood = level;
          once('start', () => sfx('power'));
          if (t > 1.3) once('charge', () => g.audio.play('assets/audio/sfx/k_scifi_forceField_002.m4a', { volume: 0.7 }));
          if (t > 3.2) once('lit', () => { burst(relay.top(tmp), 180, 9); sfx('part'); sounds.push(g.audio.play('assets/audio/ambient/crowd_cheer_loop.m4a', { loop: true, volume: 0.6, fadeIn: 0.2 })); g.audio.play('sting_triumph', { bus: 'music', volume: 0.7 }); g.input.rumbleAll({ weak: 0.6, strong: 0.4 }, 600); caption(); title(`Relay lit · ${total} of 4`, line.gain); });
          if (t > 3.2) { boom -= dt; if (boom <= 0 && t < 6.6) { boom = 0.55; burst(tmp.set((rnd() - 0.5) * 16, 10 + rnd() * 6, -14 - rnd() * 4), 70, 6); sfx('pickup', { volume: 0.25 }); } }
        } else {
          level = 1 - ss(1.5, 3.8, t); mood = level;
          once('start', () => sfx('power', { volume: 0.5 }));
          if (t > 1.4) once('cut', () => { burst(tmp.set(0, 7.5, -13), 90, 5); g.audio.play('assets/audio/sfx/k_scifi_lowFrequency_explosion_000.m4a', { volume: 0.7 }); g.input.rumbleAll({ weak: 0.3, strong: 0.8 }, 500); });
          relay.setBreak(ss(2.9, 3.9, t) * 0.92);
          if (t > 3.7) once('fall', () => { burst(tmp.set(2.5, 6, -13), 120, 5); g.audio.play('assets/audio/sfx/k_scifi_impactMetal_001.m4a', { volume: 0.9 }); g.input.rumbleAll({ weak: 0.5, strong: 0.7 }, 350); });
          if (t > 4.1) once('cap', () => { caption(); title(`Relay dark · ${total} of 4`, '+20% ship power and 3 scrap. This mast will not light again.'); });
        }
        relay.setLevel(level); relay.update(t);
        flood.intensity = 140 * mood; hemi.intensity = 0.75 + mood * 0.45; moon.intensity = 1.25 + mood * 0.2;
        scene.fog.color.copy(hazeFull).multiplyScalar(0.3 + mood * 0.7);
        scene.backgroundIntensity = 0.16 + mood * 0.3; scene.environmentIntensity = 0.15 + mood * 0.35;
        for (const f of fires) { f.update(t); if (!powered) { const k = ss(2.4, 4.4, t); f.light.intensity *= 1 - k * 0.93; f.object.children.forEach((c) => { if (c.isSprite) c.scale.multiplyScalar(1 - k * 0.9); }); } }
        for (const a of actors) {
          let s = 'idle', speed = 0;
          if (powered && t > 3.2 + (a === rep ? 0.2 : a.delay)) s = a === rep ? (t > 5 ? has(a.v, 'Yes', 'wave') : has(a.v, 'OverhandThrow', 'cheer')) : a.party;
          if (!powered && a === rep && t > 4) s = has(a.v, 'IdleFoldArms', 'idle');
          if (!powered && a !== rep && t > 4.3 + a.delay * 2) {        // turn their backs and walk off into the dark
            const away = Math.atan2(Math.sign(a.x) * 1, -0.55); let d = away - a.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); a.yaw += d * Math.min(1, dt * 3);
            s = 'walk'; speed = 1.25; a.x += Math.sin(a.yaw) * speed * dt; a.z += Math.cos(a.yaw) * speed * dt; a.v.root.position.set(a.x, 0, a.z); a.v.root.rotation.y = a.yaw;
          }
          if (a === rep) { if (!powered && t > 6.4) { let d = Math.PI * 0.9 - a.yaw; a.yaw += d * Math.min(1, dt * 1.6); a.v.root.rotation.y = a.yaw; } else if (t < 6.4) a.v.root.rotation.y = a.yaw; }
          if (s !== a.state) { a.state = s; a.v.play(s, { fade: 0.3, once: false }); }
          if (powered && a.state !== 'idle' && a !== rep) a.v.root.position.y = Math.max(0, Math.sin(t * 9 + a.delay * 12)) * 0.22;      // they cannot keep their feet on the ground
          a.v.update(dt, speed);
        }
        for (let i = 0; i < N; i++) { if (life[i] <= 0) continue; life[i] -= dt; if (life[i] <= 0) { pos[i * 3 + 1] = -99; continue; } vel[i * 3 + 1] -= 6 * dt; for (let k = 0; k < 3; k++) pos[i * 3 + k] += vel[i * 3 + k] * dt; }
        sg.attributes.position.needsUpdate = true;
        // camera: powered cranes up with the light; stripped sinks and pulls away
        const k = ss(0, T, t), tall = Math.max(1, 1.25 / cam.aspect);
        cam.aspect = innerWidth / innerHeight; cam.fov = 52; cam.updateProjectionMatrix();
        if (powered) { const up = ss(2.6, 6, t); cam.position.set(3 - k * 2.4, 2 + up * 2, (7.6 + up * 5) * tall); look.set(0, 2.4 + up * 2.6, -9); }
        else { cam.position.set(-2.2 + k * 1.4, 2.9 - k * 0.9, (8 + k * 3.4) * tall); look.set(0, 4.4 - ss(3, 6, t) * 2.4, -10); }
        cam.lookAt(look);
      };
      step(0); g.onFrame = step; g.renderHook = () => R.render();
      R.render();
    });
  } catch (e) { console.warn('[relay] moment skipped', e); }
  finally {
    g.onFrame = prev.onFrame; g.renderHook = prev.hook;
    for (const s of sounds) s.stop(0.4);
    for (const v of visuals) { try { v.root.removeFromParent(); v.dispose(); } catch (_) { /* shared rig data */ } }
    for (const o of owned) o.dispose();
    // free what this scene built itself; cached models and textures are marked shared and stay
    scene.traverse((o) => { if (o.isLight && o.shadow) o.shadow.dispose?.(); if (o.geometry && !o.geometry.userData.shared && !o.isSprite) o.geometry.dispose(); for (const m of [].concat(o.material || [])) if (!m.userData.shared) m.dispose(); });
    R.bind(g.world && g.world.scene === prev.scene ? prev.scene : null, g.world && g.world.scene === prev.scene ? prev.cam : null);
    R.setBloom(prev.bloom); R.setExposure(prev.exposure); R.setGrade(prev.grade);
    g.input.consume();
    g.state = prev.state;
    root.remove();
  }
}
