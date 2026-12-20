// ─────────────────────────────────────────────────────────────────────────────────────────────
//  FLIGHT 19 — the five Avengers on the plateau above the cloud sea.  Twist: you fly one.
//  Part: Nav Gyro.  Recruits: Lt. Charles Taylor, Colonel Biscuit.
//
//  On foot: meet the flight, fuel Fox Tare 3 (and see off the cloud crabs).  In the air: canyon rings,
//  a dogfight, the storm and the Squall Queen, a short-ledge landing on the Anvil.  On foot again:
//  the capsule, Colonel Biscuit, the gyro.  Then home in formation into the sunset.
//
//  Files: flight19/avenger.js (the aircraft) · skyworld.js (clouds, islands, lightning) ·
//         flight.js (flight model, hostiles, course) · lines.js (every caption).
//  Dev: add &f19=fly|leg2|leg3|boss|approach|isle|home|landhome|debrief to the URL to jump ahead.
// ─────────────────────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HUMAN_CLIPS, REAL_VEST } from '../game/models.js';
import { PathAI } from '../engine/actor.js';
import { buildAvenger } from './flight19/avenger.js';
import { CloudField, makeCloudSea, makeIslands, islandGeometry } from './flight19/skyworld.js';
import { Flight, DECK, STRIP, ISLE, LEDGE, ARENA, LEG1, LEG3, HOME, HOMEAPP } from './flight19/flight.js';
import * as L from './flight19/lines.js';

const C = 'assets/models/characters/', CR = 'assets/models/creatures/';
const M = (c, r = 0.7, m = 0, e = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, e));
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- the plateau -------------------------------------------------------------------------------
const PLAT = { cx: 0, cz: 12, rx: 68, rz: 104 };
function plateauHeight(noise) {
  return (x, z) => {
    const ang = Math.atan2(z - PLAT.cz, x - PLAT.cx), e = Math.hypot((x - PLAT.cx) / PLAT.rx, (z - PLAT.cz) / PLAT.rz) * (1 + (noise(Math.cos(ang) * 2.2 + 5, Math.sin(ang) * 2.2 + 9) - 0.5) * 0.16);
    const ax = x < -40 ? -40 - x : x > 12 ? x - 12 : 0;                                                    // flat under the strip and the apron
    const bumps = (noise(x * 0.035 + 3, z * 0.035 + 7) - 0.5) * 2.6 * smooth(0, 16, ax) * (0.35 + 0.65 * smooth(14, 26, Math.hypot(x - 30, z + 6)));
    if (e < 0.9) return bumps * (1 - smooth(0.7, 0.9, e) * 0.6);
    const k = smooth(0.9, 1.16, e); return bumps * 0.4 * (1 - k) - k * k * 190 - smooth(0.9, 0.96, e) * 3 + (noise(x * 0.09, z * 0.09) - 0.5) * 14 * k;
  };
}
// ---- the Anvil (the gyro island) ---------------------------------------------------------------
function anvilHeight(noise) {
  return (x, z) => {
    const dx = x - ISLE.x, dz = z - ISLE.z, d = Math.hypot(dx, dz); if (d > ISLE.r + 16) return -1000;
    const ang = Math.atan2(dz, dx), R = ISLE.r * (0.94 + (noise(Math.cos(ang) * 2 + 1, Math.sin(ang) * 2 + 4) - 0.5) * 0.14);
    const strip = 1 - smooth(5, 11, Math.abs(z - LEDGE.z)) * 1;                                             // flat along the ledge
    let y = ISLE.y + (noise(x * 0.06, z * 0.06) - 0.5) * 2.6 * (1 - strip) * smooth(0, 8, Math.hypot(dx - 2, dz - 34) - 5);
    y += 15 * Math.exp(-((dx - 44) ** 2 + (dz - 30) ** 2) / 150) + 7 * Math.exp(-((dx - 20) ** 2 + (dz + 44) ** 2) / 120);   // the spire and a knuckle of rock
    if (d < R) return y;
    const k = smooth(R, R + 14, d); return d > R + 13.5 ? -1000 : y - k * k * 60;
  };
}

export default {
  id: 'flight19',
  name: 'Flight 19',

  // ═════════════════════════════════════════════════════════════════════════════════════ load
  async load(ctx) {
    const { world, scene, props, assets, util } = ctx; const rng = ctx.rng, noise = (x, y) => util.fbm(x, y, 4, 19);
    this.ctx = ctx; this.alive = true; this.stage = 'arrive'; this.drums = 0; this.crabs = []; this.carry = null; this.recruited = []; this.t = 0; this.spin = []; this._npcT = 0;
    const low = ctx.quality.particles < 0.6;
    this.registerCast(ctx);

    // ── sky, light, haze
    this.sky = 'day'; this.applySky(ctx, 'day');
    ctx.env.setShadowRange(46);
    const cam = ctx.cam.cam; this._far = cam.far; cam.far = 9000; cam.updateProjectionMatrix();

    // ── the plateau
    const hf = plateauHeight(noise);
    const ground = await assets.pbr('assets/textures/ground/leafy_grass');
    const grass = new THREE.Color(0xd6d8ac), dry = new THREE.Color(0xf6ecc6), cliff = new THREE.Color(0x9c8a7c), cliff2 = new THREE.Color(0x5a5260), c = new THREE.Color();
    world.makeTerrain({ size: 280, segments: 112, height: hf, material: ground, texRepeat: 34,
      color: (x, z, y, slope) => { const n = noise(x * 0.08, z * 0.08); if (y < -2 || slope > 0.25) return c.copy(cliff).lerp(cliff2, Math.min(1, Math.max(0, (Math.sin(y * 0.22 + n * 5) * 0.5 + 0.5) * 0.8 + slope * 0.3))); return c.copy(grass).lerp(dry, n * 1.1); } });
    const homeH = world.heightFn, isleH = anvilHeight(noise);
    world.setHeightFn((x, z) => (x > -139 && x < 139 && z > -139 && z < 139 ? homeH(x, z) : isleH(x, z)));
    world.dustColor = 0xa89a80;
    this.homeBounds = { minX: -60, maxX: 60, minZ: -80, maxZ: 100 }; world.setBounds(this.homeBounds);
    this.rim = []; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; this.rim.push(world.addCircle(PLAT.cx + Math.cos(a) * PLAT.rx * 0.97, PLAT.cz + Math.sin(a) * PLAT.rz * 0.97, 9, { camera: false })); }

    // ── the strip: salvaged planking, an apron for the parked ships, flare pots down both edges
    scene.add(this.buildPlanks(rng));
    world.addPlatform({ x: STRIP.x, z: (STRIP.z0 + STRIP.z1) / 2, w: STRIP.w, d: STRIP.z1 - STRIP.z0, top: 0.1 });
    world.stepSoundAt = (x, z) => (Math.abs(x - STRIP.x) < STRIP.w / 2 && z > STRIP.z0 && z < STRIP.z1 ? 'step_wood' : null);   // boots on the planking
    const pots = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.16, 0.24, 8), M(0x2a2220, 0.7, 0.4, { emissive: 0xff7a20, emissiveIntensity: 2.4 }), 28); const dm = new THREE.Object3D();
    for (let i = 0; i < 28; i++) { dm.position.set(STRIP.x + (i % 2 ? 1 : -1) * (STRIP.w / 2 + 0.7), 0.14, STRIP.z0 + 4 + Math.floor(i / 2) * 9.4); dm.updateMatrix(); pots.setMatrixAt(i, dm.matrix); } scene.add(pots);

    // ── five Avengers. 0 = Fox Tare 3 (yours, yellow nose) · 1 = Taylor's FT-28 · 2 Powers · 3 Stivers · 4 Gerber's (wings folded)
    this.fleet = []; this.parks = [{ x: 0, z: STRIP.z0 + 8, yaw: 0 }, { x: -27, z: -18, yaw: 0.62 }, { x: -28, z: 8, yaw: 0.62 }, { x: -28, z: 34, yaw: 0.62 }, { x: -29, z: 60, yaw: 0.62 }];
    for (let i = 0; i < 5; i++) {
      const a = buildAvenger({ trim: i === 0 ? 0xf0c020 : i === 1 ? 0xe8e8e0 : null, finBands: i === 1 ? 2 : i === 0 ? 0 : (i % 2), fold: i === 4 ? 1 : 0, turret: i === 0, shadows: true });
      scene.add(a.object); this.fleet.push(a); this.parkPlane(i);
      const p = this.parks[i]; world.addBox(p.x, p.z, 2.2, 11, { rot: p.yaw, top: 3.2 }); if (i !== 4) world.addBox(p.x + Math.sin(p.yaw) * 1.2, p.z + Math.cos(p.yaw) * 1.2, 15, 2.6, { rot: p.yaw, top: 1.2, camera: false });
    }

    // ── camp: tents, fire, radio table, windsock, fuel dump
    await this.buildCamp(ctx, rng);

    // ── the sky world: clouds, the cloud sea, floating rocks, wreckage of other eras, the Anvil
    const clouds = this.clouds = new CloudField(low ? 520 : 900, rng); this.buildClouds(clouds, rng, low); clouds.finish(); scene.add(clouds.mesh);
    const nz = this.noiseTex(rng); this.sea = makeCloudSea(nz, DECK); scene.add(this.sea.mesh);
    this.applySky(ctx, 'day');
    this.rocks = this.buildRocks(rng); for (const im of makeIslands(this.rocks, noise)) scene.add(im);
    for (const r of this.rocks) { r.cy = r.y - r.r * 0.5; r.cr = r.r * 0.8; }
    await this.buildWrecks(ctx);
    await this.buildAnvil(ctx, noise, isleH);

    // ── people
    await this.buildPeople(ctx);

    // ── the flying part
    this.flight = new Flight(ctx, this);
    await this.flight.build(this.fleet, clouds, this.rocks);

    ctx.setSpawn(26, -64, -0.35); ctx.setCheckpoint(26, -64, -0.35);
  },

  // ─────────────────────────────────────────────────────────────────── cast
  registerCast(ctx) {
    const helmet = (goggles = 0.085) => () => { const g = new THREE.Group(), l = M(0x5a3d26, 0.8); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.158, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), l); cap.scale.set(1, 1.04, 1.1); cap.castShadow = true; g.add(cap);
      for (const x of [-1, 1]) { const flap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), l); flap.position.set(x * 0.135, -0.05, 0.0); flap.scale.set(0.6, 1.3, 1); g.add(flap); }
      const gm = M(0xcfd6dc, 0.3, 0.8), gl = M(0x3a4a52, 0.1, 0.6); for (const x of [-0.05, 0.05]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.011, 6, 14), gm); r.position.set(x, goggles, 0.128); r.rotation.x = -0.45; g.add(r); const d = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), gl); d.position.copy(r.position); d.rotation.x = -0.45; g.add(d); }
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.009, 5, 24), M(0x2a2018, 0.8)); strap.rotation.x = Math.PI / 2 - 0.25; strap.position.y = goggles - 0.03; g.add(strap); return g; };
    const khaki = (shade = 0xa89868) => [{ match: /^Worker_Yellow$/, color: shade }, { match: /^Worker_Vest$/, color: 0xe9b416 }, { match: /^LightBrown$/, color: 0x8a7a54 }, { match: /^Black$/, color: 0x3a2c1c }, { match: /^Grey$/, color: 0x6a5a40 }];
    const airman = (id, name, head, shade, o = {}) => ({ id, name, short: name, height: o.h || 1.8, model: C + 'man_worker.glb', anims: [C + 'anim_men.glb'], clipMap: HUMAN_CLIPS, timeScale: { dodge: 2.7, melee: 2.1, shoot: 1.5, hit: 1.2, death: 1.6 }, walkSpeed: 1.7, runSpeed: 5.2,
      headFrom: head ? C + head : undefined, tints: [...khaki(shade), ...(o.tints || [])], accessories: [{ bone: 'Head', make: helmet(o.goggles), pos: [0, 0.13, 0.01] }],
      real: { rig: o.real || 'airman_a', accessories: [REAL_VEST] },          // realistic rig: khaki with the soft cap built in, plus the yellow life vest
      look: { kind: 'airman', suit: shade, trim: 0x3a2c1c, accent: 0xe9b416, skin: o.skin || 0xe8b894, hair: 0x3a2a1c, hat: 'flight' } });
    const creature = (id, name, file, height, clipMap, o = {}) => Object.assign({ id, name, height, model: CR + file, clipMap, walkSpeed: 3, runSpeed: 5, look: { kind: 'guardian', suit: 0x2a1c2c, trim: 0x100a14, accent: 0xff5a8a } }, o);
    ctx.chars.register({
      f19_powers: airman('f19_powers', 'Capt. Powers', 'man_suit.glb', 0x9c9070, { real: 'airman_a', tints: [{ match: /^Hair$|^Eyebrows$/, color: 0x2a2018 }] }),
      f19_stivers: airman('f19_stivers', 'Capt. Stivers', 'man_casual.glb', 0xa89868, { real: 'airman_b', h: 1.84, tints: [{ match: /^Hair$|^Eyebrows$/, color: 0x6a4a2a }] }),
      f19_gerber: airman('f19_gerber', 'Lt. Gerber', 'man_casual2.glb', 0xb0a070, { real: 'taylor', goggles: 0.13, tints: [{ match: /^Hair$|^Eyebrows$/, color: 0x8a6a3a }] }),
      f19_bossi: airman('f19_bossi', 'Ens. Bossi', 'man_beach.glb', 0xa49466, { real: 'airman_b', h: 1.74, tints: [{ match: /^Hair$|^Eyebrows$/, color: 0x1c1410 }] }),
      f19_gallivan: airman('f19_gallivan', 'Sgt. Gallivan', null, 0x94885c, { real: 'airman_a', goggles: 0.13 }),
      f19_parpart: airman('f19_parpart', 'Radioman Parpart', 'man_casual.glb', 0xa89868, { real: 'taylor', h: 1.72, tints: [{ match: /^Hair$|^Eyebrows$/, color: 0x3a2a1c }, { match: /^Skin$/, color: 0xd9a57c }] }),
      f19_crab: creature('f19_crab', 'Cloud crab', 'crab.glb', 1.05, { idle: 'MonsterArmature|Idle', walk: 'MonsterArmature|Walk', run: 'MonsterArmature|Walk', melee: 'MonsterArmature|Bite_Front', death: 'MonsterArmature|Death', hit: 'MonsterArmature|HitRecieve', jump: 'MonsterArmature|Jump' }, { tint: 0xc8d8ff, timeScale: { melee: 1.2 } }),
      f19_wasp: creature('f19_wasp', 'Squall wasp', 'wasp.glb', 13, { idle: 'WaspArmature|Wasp_Flying', walk: 'WaspArmature|Wasp_Flying', run: 'WaspArmature|Wasp_Flying', melee: 'WaspArmature|Wasp_Attack', death: 'WaspArmature|Wasp_Death' }),
      f19_drone: creature('f19_drone', 'Sentinel', 'alien_flying.glb', 13, { idle: 'CharacterArmature|Flying_Idle', walk: 'CharacterArmature|Fast_Flying', run: 'CharacterArmature|Fast_Flying', melee: 'CharacterArmature|Headbutt', shoot: 'CharacterArmature|Punch', death: 'CharacterArmature|Death', hit: 'CharacterArmature|HitReact' }),
      f19_gunbot: creature('f19_gunbot', 'Gun construct', 'robot_enemy_flying_gun.glb', 5.4, { idle: 'CharacterArmature|Idle', walk: 'CharacterArmature|Walk', run: 'CharacterArmature|Run', melee: 'CharacterArmature|Attack', shoot: 'CharacterArmature|Shoot', death: 'CharacterArmature|Dead' }),
      f19_queen: creature('f19_queen', 'The Squall Queen', 'wasp.glb', 46, { idle: 'WaspArmature|Wasp_Flying', walk: 'WaspArmature|Wasp_Flying', run: 'WaspArmature|Wasp_Flying', melee: 'WaspArmature|Wasp_Attack', death: 'WaspArmature|Wasp_Death' }, { tint: 0x8a6ac8 }),
    });
  },

  // ─────────────────────────────────────────────────────────────────── sky states
  applySky(ctx, name) {
    this.sky = name; const C3 = (r, g, b) => new THREE.Color(r, g, b);
    const looks = {
      day:    { env: ['day', { top: 0x1c58b8, horizon: 0xa4cdec, bottom: 0xcfe2f0, haze: 0.22, sunDir: [-0.62, 0.6, 0.38], sunColor: 0xfff1d6, sunIntensity: 3.9, sunSize: 1.1, hemiSky: 0xc8dcff, hemiGround: 0x9a9688, hemiIntensity: 1.05, fog: { color: 0xb2d4ee, density: 0.00034 }, exposure: 1.02 }], light: C3(1.95, 1.92, 1.86), shadow: C3(0.52, 0.62, 0.82), sun: C3(1.5, 1.35, 1.1), storm: C3(0.13, 0.15, 0.2), seaL: C3(1.75, 1.74, 1.7), seaS: C3(0.5, 0.6, 0.8) },
      storm:  { env: ['day', { photo: { gain: 0.3, tint: 0x9aa8c4 }, top: 0x141e34, horizon: 0x586a80, bottom: 0x46566a, haze: 0.3, sunDir: [-0.62, 0.6, 0.38], sunColor: 0xcfd8e8, sunIntensity: 1.7, sunSize: 2, hemiSky: 0x8a9ab8, hemiGround: 0x4a4a52, hemiIntensity: 0.85, fog: { color: 0x53647a, density: 0.0007 }, exposure: 1.0 }], light: C3(1.0, 1.04, 1.12), shadow: C3(0.24, 0.29, 0.4), sun: C3(0.5, 0.55, 0.7), storm: C3(0.09, 0.1, 0.14), seaL: C3(0.5, 0.55, 0.66), seaS: C3(0.13, 0.17, 0.26) },
      clear:  { env: ['day', { top: 0x2258a8, horizon: 0xbcd4e4, bottom: 0xc8d8e4, haze: 0.3, sunDir: [-0.7, 0.42, 0.2], sunColor: 0xffe6c0, sunIntensity: 3.6, sunSize: 1.3, hemiSky: 0xc8d8f4, hemiGround: 0x9a9080, hemiIntensity: 1.0, fog: { color: 0xbcd0e0, density: 0.00042 }, exposure: 1.02 }], light: C3(1.9, 1.8, 1.62), shadow: C3(0.5, 0.56, 0.74), sun: C3(1.8, 1.5, 1.0), storm: C3(0.9, 0.92, 1.0), seaL: C3(1.7, 1.62, 1.5), seaS: C3(0.48, 0.55, 0.72) },
      sunset: { env: ['dusk', { top: 0x1d2a66, horizon: 0xff9c58, bottom: 0xe0946c, haze: 0.62, sunDir: [-0.9, 0.13, -0.24], sunColor: 0xffae6c, sunIntensity: 3.4, sunSize: 2.2, hemiSky: 0xb8a4d0, hemiGround: 0x7a5444, hemiIntensity: 0.95, stars: 0.12, nebula: 0.0, fog: { color: 0xe7a074, density: 0.00042 }, exposure: 1.04, scar: { dir: [0.4, 0.62, 0.5], size: 0.04, power: 0.45 } }], light: C3(2.1, 1.35, 0.92), shadow: C3(0.46, 0.36, 0.62), sun: C3(2.6, 1.3, 0.55), storm: C3(0.8, 0.6, 0.7), seaL: C3(1.9, 1.2, 0.86), seaS: C3(0.42, 0.34, 0.6) },
    };
    const k = looks[name] || looks.day; ctx.env.set(k.env[0], k.env[1]);
    ctx.renderer.setBloom({ strength: 0.42, radius: 0.55, threshold: 1.55 });
    const sun = new THREE.Vector3().fromArray(k.env[1].sunDir).normalize();
    if (this.clouds) { this.clouds.setLook(k.light, k.shadow, k.sun, name === 'clear' ? null : k.storm); this.clouds.sun.copy(sun); this._stormTo = name === 'clear' ? k.storm : null; }
    if (this.sea) { this.sea.uniforms.uLight.value.copy(k.seaL); this.sea.uniforms.uShadow.value.copy(k.seaS); this.sea.uniforms.uSun.value.copy(sun); }
  },
  /** called by the flight when the weather changes */
  setSky(name) { this.applySky(this.ctx, name); },

  noiseTex(rng) {
    const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), img = g.createImageData(N, N), f = new Float32Array(N * N);
    for (let o = 0; o < 5; o++) { const n = 4 << o, lat = new Float32Array(n * n); for (let i = 0; i < n * n; i++) lat[i] = rng(); const amp = 0.5 / (1 << o);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * n, v = y / N * n, xi = Math.floor(u), yi = Math.floor(v); let fx = u - xi, fy = v - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const x1 = (xi + 1) % n, y1 = (yi + 1) % n; const a = lat[yi * n + xi], b = lat[yi * n + x1], c = lat[y1 * n + xi], d = lat[y1 * n + x1]; f[y * N + x] += (a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy) * amp; } }
    for (let i = 0; i < N * N; i++) { const v = Math.min(255, Math.max(0, (f[i] - 0.18) * 1.6 * 255)); img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
    g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; this._noiseTex = t; return t;
  },

  // ─────────────────────────────────────────────────────────────────── builders
  buildPlanks(rng) {
    const geos = [], col = new THREE.Color(), tmp = new THREE.Object3D();
    const lay = (x0, x1, z0, z1, y) => { for (let x = x0; x < x1 - 0.01; x += 1.02) { let z = z0 - rng() * 3; while (z < z1) { const len = 3 + rng() * 4.5, zz = Math.max(z0, z), ze = Math.min(z1, z + len); if (ze - zz > 0.6) { const gg = new THREE.BoxGeometry(0.96, 0.09, ze - zz - 0.06).toNonIndexed(); gg.deleteAttribute('uv'); tmp.position.set(x + 0.5, y + rng() * 0.02, (zz + ze) / 2); tmp.rotation.set((rng() - 0.5) * 0.012, (rng() - 0.5) * 0.02, (rng() - 0.5) * 0.02); tmp.updateMatrix(); gg.applyMatrix4(tmp.matrix);
            const k = rng(); col.setHex(k < 0.1 ? 0x4c5a66 : k < 0.2 ? 0x6e3c2c : 0x8c7250).multiplyScalar(0.7 + rng() * 0.5); const n = gg.attributes.position.count, ca = new Float32Array(n * 3); for (let i = 0; i < n; i++) { ca[i * 3] = col.r; ca[i * 3 + 1] = col.g; ca[i * 3 + 2] = col.b; } gg.setAttribute('color', new THREE.BufferAttribute(ca, 3)); geos.push(gg); } z += len; } } };
    lay(STRIP.x - STRIP.w / 2, STRIP.x + STRIP.w / 2, STRIP.z0, STRIP.z1, 0.05);
    lay(-37, -19, -30, 72, 0.02);
    const mesh = new THREE.Mesh(mergeGeometries(geos, false), M(0xffffff, 0.86, 0, { vertexColors: true })); for (const g of geos) g.dispose(); mesh.receiveShadow = true; mesh.castShadow = false; return mesh;
  },
  parkPlane(i) { const a = this.fleet[i], p = this.parks[i], o = a.object; o.visible = true; o.position.set(p.x, this.ctx.world.heightAt(p.x, p.z) + a.groundY, p.z); o.rotation.set(a.groundPitch, p.yaw, 0, 'YXZ'); a.setGear(true, true); },

  async buildCamp(ctx, rng) {
    const { world, scene, props, assets } = ctx; const H = (x, z) => world.heightAt(x, z);
    const put = (o, x, z, ry = 0, y = 0) => { if (!o) return null; o.position.set(x, H(x, z) + y, z); o.rotation.y = ry; scene.add(o); return o; };
    const kit = (f, s = 4.2) => assets.model('assets/models/props/camp/' + f, { scale: s });
    for (const [x, z, ry] of [[34, -22, -1.2], [41, -8, -1.7], [35, 7, -2.1]]) { const t = await kit('tent-canvas.glb', 5.4) || props.supplyCrate(); put(t, x, z, ry); world.addCircle(x, z, 2.1, { top: 3 }); }
    const fire = props.fire('campfire', ctx); put(fire.object, 27, -8); world.addCircle(27, -8, 0.7, { top: 0.5, camera: false });
    for (const [f, x, z, ry, s] of [['bedroll.glb', 29.5, -4, 0.5, 4], ['bedroll.glb', 24, -11, 2.2, 4], ['box-large.glb', 23, 5.2, 0.2, 4.4], ['box.glb', 24.4, 6.6, 0.9, 4], ['workbench.glb', 20, 3, 1.6, 4.2], ['bucket.glb', 30, -11.5, 0, 4], ['signpost.glb', 14, -30, 0.5, 5]]) { const o = await kit(f, s); put(o, x, z, ry); }
    world.addCircle(23.5, 5.8, 1.3, { top: 1.2, camera: false }); world.addCircle(20, 3, 0.9, { top: 1.2, camera: false });
    // radio mast with a wire aerial
    const mast = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 7, 6), M(0x5a4a3a, 0.9)); pole.position.y = 3.5; pole.castShadow = true; mast.add(pole);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 9, 4), M(0x2a2a2a, 0.5, 0.6)); wire.position.set(2.6, 4.2, 0); wire.rotation.z = 0.62; mast.add(wire); put(mast, 21, 6.5);
    // windsock (parachute silk)
    const sock = new THREE.Group(); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 6, 6), M(0x6a5a4a, 0.9)); sp.position.y = 3; sp.castShadow = true; sock.add(sp);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.16, 2.6, 10, 4, true), M(0xf07a2a, 0.9, 0, { side: THREE.DoubleSide })); cone.rotation.z = Math.PI / 2 + 0.18; cone.position.set(1.4, 5.7, 0); const sw = new THREE.Group(); sw.position.set(0, 0, 0); sw.add(cone); sock.add(sw); this.sock = sw; put(sock, 13, 28);
    // fuel dump: drums, a hand pump, crates
    this.dump = { x: 36, z: 50 };
    for (const [dx, dz] of [[2.6, 1.2], [3.4, -0.6], [1.6, -1.9], [4.4, 1.4]]) { const b = props.barrel(0x4a5a3a); b.scale.setScalar(1.25); put(b, this.dump.x + dx, this.dump.z + dz, rng() * 3); world.addCircle(this.dump.x + dx, this.dump.z + dz, 0.5, { top: 1.3, camera: false }); }
    for (const [dx, dz, s] of [[5.6, -2.4, 1.3], [6.2, 0.2, 1.0]]) { const k = props.crate(s); put(k, this.dump.x + dx, this.dump.z + dz, rng() * 3); world.addCircle(this.dump.x + dx, this.dump.z + dz, s * 0.6, { top: s, camera: false }); }
    this.drumObjs = [];
    for (let i = 0; i < 3; i++) { const b = props.barrel(0x7a2c1c); b.scale.setScalar(1.15); put(b, this.dump.x - 1.6 + i * 0.2, this.dump.z - 2.2 + i * 2.1, rng() * 3); this.drumObjs.push(b); }
    // a few boulders at the rim, and scrub
    const spots = []; props.scatter({ count: 34, radius: 96, inner: 30, seed: 41, avoid: [{ x: 0, z: 20, r: 22 }, { x: -28, z: 20, r: 30 }, { x: 32, z: -6, r: 16 }, { x: this.dump.x, z: this.dump.z, r: 9 }],
      make: (i, x, z, r) => { const e = Math.hypot((x - PLAT.cx) / PLAT.rx, (z - PLAT.cz) / PLAT.rz); if (e < 0.84 && Math.abs(x) > 12) spots.push({ x, z, y: H(x, z), s: 0.5 + r() * (i % 5 === 0 ? 2.6 : 1.1), ry: r() * 6 }); } });
    if (spots.length) { scene.add(props.rockField(spots, 0x8a7f74, 7)); for (const s of spots) if (s.s > 1.5) world.addCircle(s.x, s.z, s.s * 0.8, { top: s.y + s.s }); }
    const bush = await assets.gltf('assets/models/props/nature/bush_1.glb');
    if (bush) { let geo = null, mat = null; bush.scene.traverse((o) => { if (o.isMesh && !geo) { geo = o.geometry; mat = o.material; } }); if (geo) { const im = new THREE.InstancedMesh(geo, mat, 22), d = new THREE.Object3D(); let n = 0; for (let i = 0; i < 80 && n < 22; i++) { const x = (rng() - 0.5) * 120, z = (rng() - 0.3) * 170; const e = Math.hypot((x - PLAT.cx) / PLAT.rx, (z - PLAT.cz) / PLAT.rz); if (e > 0.82 || Math.abs(x) < 13 || (x < -15 && x > -42) || Math.hypot(x - 32, z + 6) < 15) continue; d.position.set(x, H(x, z), z); d.scale.setScalar(1 + rng() * 1.2); d.rotation.y = rng() * 6; d.updateMatrix(); im.setMatrixAt(n++, d.matrix); } im.count = n; im.castShadow = true; scene.add(im); } }
  },

  buildClouds(F, rng, low) {
    const keep = (p) => !low || rng() < p, side = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
    const along = (pts, n, fn) => { const cv = new THREE.CatmullRomCurve3(pts); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = cv.getPointAt(t), tg = cv.getTangentAt(t); side.crossVectors(tg, UP).normalize(); fn(p, side, i); } };
    // canyon walls along the first leg
    along(LEG1, 15, (p, s, i) => { for (const sd of [-1, 1]) { if (!keep(0.7)) continue; const off = 185 + rng() * 110, w = 170 + rng() * 110; F.tower(rng, p.x + s.x * sd * off, p.z + s.z * sd * off, DECK - 10, p.y + 40 + rng() * 190, w); } });
    // the dogfight bowl
    for (let i = 0; i < 12; i++) { if (!keep(0.75)) continue; const a = i / 12 * 6.283, r = ARENA.r + 180 + rng() * 120; F.tower(rng, ARENA.x + Math.cos(a) * r, ARENA.z + Math.sin(a) * r, DECK - 10, ARENA.y + 60 + rng() * 260, 230 + rng() * 120); }
    // the storm: dark walls along the third leg and a ring around the Anvil, with an anvil cap
    along(LEG3, 7, (p, s) => { for (const sd of [-1, 1]) { if (!keep(0.8)) continue; const off = 200 + rng() * 90; F.tower(rng, p.x + s.x * sd * off, p.z + s.z * sd * off, DECK - 10, p.y + 120 + rng() * 160, 220 + rng() * 90, 0.82); } });
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + 0.2, r = 620 + rng() * 160; if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.33) continue; F.tower(rng, ISLE.x + Math.cos(a) * r, ISLE.z + Math.sin(a) * r, DECK - 10, ISLE.y + 260 + rng() * 200, 260 + rng() * 120, 0.9); }
    for (let i = 0; i < (low ? 7 : 12); i++) { const a = rng() * 6.283, r = 150 + rng() * 520; F.add(ISLE.x + Math.cos(a) * r, ISLE.y + 560 + rng() * 80, ISLE.z + Math.sin(a) * r, 520 + rng() * 260, 150 + rng() * 60, 0.9, 0.95, 0.92, Math.floor(rng() * 4)); }
    // the way home
    along(HOME, 6, (p, s) => { for (const sd of [-1, 1]) { if (!keep(0.6)) continue; const off = 210 + rng() * 140; F.tower(rng, p.x + s.x * sd * off, p.z + s.z * sd * off, DECK - 10, p.y - 20 + rng() * 150, 190 + rng() * 110); } });
    // a low carpet of puffs lying on the sea, so the deck has relief everywhere you fly
    for (let i = 0; i < (low ? 60 : 105); i++) { const x = -700 + rng() * 4000, z = -1100 + rng() * 3400; if (Math.hypot(x, z - 12) < 190) continue; const w = 230 + rng() * 170; F.add(x, DECK + 6 + rng() * 16, z, w, w * (0.16 + rng() * 0.06), 0.96 + rng() * 0.08, Math.hypot(x - ISLE.x, z - ISLE.z) < 760 ? 0.75 : 0, 0.95, Math.floor(rng() * 4) + (rng() < 0.5 ? 0.5 : 0)); }
    // the far wall of giants on the horizon
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + rng() * 0.2, r = 3300 + rng() * 1500, x = 1300 + Math.cos(a) * r, z = 700 + Math.sin(a) * r; F.tower(rng, x, z, DECK, 500 + rng() * 900, 800 + rng() * 500, 0, 1); }
    // around the plateau rim
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + rng() * 0.3, x = PLAT.cx + Math.cos(a) * (PLAT.rx + 60 + rng() * 60), z = PLAT.cz + Math.sin(a) * (PLAT.rz + 60 + rng() * 60); if (Math.abs(x) < 80 && z > 0) continue; F.add(x, DECK + 12 + rng() * 16, z, 150 + rng() * 90, 60 + rng() * 26, 1, 0, 0.95, Math.floor(rng() * 4)); }
    for (const [x, z, top, w] of [[-420, 240, 260, 300], [-520, -260, 320, 340], [380, -420, 220, 280], [-260, 620, 300, 300]]) F.tower(rng, x, z, DECK - 10, top, w);
  },

  buildRocks(rng) {
    const out = [], side = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
    const along = (pts, n, fn) => { const cv = new THREE.CatmullRomCurve3(pts); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = cv.getPointAt(t), tg = cv.getTangentAt(t); side.crossVectors(tg, UP).normalize(); fn(p, side, i); } };
    const add = (x, y, z, r) => out.push({ x, y, z, r, ry: rng() * 6.283, v: out.length % 3, sy: 0.9 + rng() * 0.5 });
    along(LEG1, 13, (p, s, i) => { const sd = i % 2 ? 1 : -1, off = 62 + rng() * 60, r = 20 + rng() * 26; add(p.x + s.x * sd * off, p.y - 12 + rng() * 34, p.z + s.z * sd * off, r); if (i % 4 === 2) add(p.x - s.x * sd * (56 + rng() * 30), p.y - 20 + rng() * 20, p.z - s.z * sd * (56 + rng() * 30), 18 + rng() * 12); });
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 0.4, r = ARENA.r + 40 + rng() * 60; add(ARENA.x + Math.cos(a) * r, ARENA.y - 60 + rng() * 150, ARENA.z + Math.sin(a) * r, 44 + rng() * 40); }
    along(LEG3, 6, (p, s, i) => { const sd = i % 2 ? 1 : -1, off = 70 + rng() * 50; add(p.x + s.x * sd * off, p.y - 20 + rng() * 40, p.z + s.z * sd * off, 22 + rng() * 22); });
    for (const [dx, dy, dz, r] of [[-190, -30, 170, 30], [150, 20, -200, 36], [230, -10, 160, 28], [-120, 40, -230, 24]]) add(ISLE.x + dx, ISLE.y + dy, ISLE.z + dz, r);
    along(HOME, 6, (p, s, i) => { const sd = i % 2 ? 1 : -1, off = 90 + rng() * 80; add(p.x + s.x * sd * off, p.y - 40 + rng() * 40, p.z + s.z * sd * off, 22 + rng() * 26); });
    for (const [x, y, z, r] of [[-170, 6, 150, 22], [150, 22, 210, 16], [-210, -6, -60, 26], [190, 30, -90, 14]]) add(x, y, z, r);                                    // seen from the strip
    // keep every flight corridor clear: drop any rock that crowds a path, an approach or a departure
    const V = (x, y, z) => new THREE.Vector3(x, y, z), lanes = [];
    const line = (pts) => { const cv = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5); for (const p of cv.getSpacedPoints(Math.ceil(cv.getLength() / 24))) lanes.push(p); };
    line(LEG1); line(LEG3); line(HOME);
    line([V(0, 4, STRIP.z1), LEG1[0]]); line([LEG1[LEG1.length - 1], V(ARENA.x, ARENA.y, ARENA.z), LEG3[0]]);
    line([V(ISLE.x - 1200, ISLE.y + 160, LEDGE.z), V(ISLE.x - 560, ISLE.y + 78, LEDGE.z), V(LEDGE.x0, ISLE.y + 4, LEDGE.z)]); line([V(LEDGE.x1, ISLE.y + 4, LEDGE.z), V(ISLE.x + 220, ISLE.y + 60, LEDGE.z + 80), HOME[0]]);
    line([HOME[HOME.length - 1], HOMEAPP[0], V(0, 4, STRIP.z0)]);
    return out.filter((r) => { const cy = r.y - r.r * 0.5, lim = r.r * 0.8 + 26; for (const p of lanes) { const dx = p.x - r.x, dy = p.y - cy, dz = p.z - r.z; if (dx * dx + dy * dy + dz * dz < lim * lim) return false; } return true; }).map((r, i) => Object.assign(r, { v: i % 3 }));
  },

  async buildWrecks(ctx) {
    // things the black hole swallowed in other centuries, lodged on the floating rocks
    const { assets, scene } = ctx, R = this.rocks; this.drift = [];
    const sets = [[1, 'assets/models/vehicles/ww1_plane.glb', 1.5, [0.2, 0.9, -0.25]], [4, 'assets/models/props/rome/temple_firstage_level2.glb', 9, [0, 0.4, 0]], [7, 'assets/models/vehicles/spaceship_2.glb', 2.2, [0.5, 2.2, 0.3]], [10, 'assets/models/props/village/mill.glb', 5.5, [0.06, 1, 0.04]], [14, 'assets/models/vehicles/biplane.glb', 1.4, [-0.3, 0.4, 0.5]], [17, 'assets/models/props/pickups/cannon.glb', 3.2, [0, 2, 0.1]], [20, 'assets/models/props/village/bell_tower.glb', 5, [0.12, 0.3, -0.08]], [26, 'assets/models/vehicles/k_rocket_fuelB.glb', 9, [1.2, 0.5, 0.3]], [R.length - 4, 'assets/models/vehicles/ww1_plane.glb', 1.2, [0.1, 2.4, 0.3]], [R.length - 2, 'assets/models/props/alien/k_satelliteDish_large.glb', 9, [0.1, 1, 0]]];
    for (const [i, file, scale, rot] of sets) { const r = R[i]; if (!r) continue; const o = await assets.model(file, { scale, castShadow: false, receiveShadow: false }); if (!o) continue; o.position.set(r.x, r.y + r.r * 0.16, r.z); o.rotation.set(rot[0], rot[1], rot[2]); scene.add(o); }
    // two pieces adrift
    for (const [file, scale, p] of [['assets/models/vehicles/k_rocket_topA.glb', 10, [-150, 96, 980]], ['assets/models/props/rome/arena_column-damaged.glb', 16, [1100, 170, 1930]]]) { const o = await assets.model(file, { scale, castShadow: false }); if (!o) continue; o.position.fromArray(p); scene.add(o); this.drift.push(o); }
  },

  async buildAnvil(ctx, noise, isleH) {
    const { scene, world, props } = ctx; const grp = new THREE.Group(); grp.name = 'anvil';
    // walkable top (matches the height function exactly) + a stalactite underside
    const size = 176, seg = 64, geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    const top = new THREE.Color(0x8c8f6a), top2 = new THREE.Color(0xb0a680), rock = new THREE.Color(0x77706c), rock2 = new THREE.Color(0x4a4650), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + ISLE.x, z = pos.getZ(i) + ISLE.z; let y = isleH(x, z); if (y < -500) y = ISLE.y - 62; pos.setXYZ(i, x, y, z); }
    geo.computeVertexNormals(); const nr = geo.attributes.normal;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), n = noise(pos.getX(i) * 0.09, pos.getZ(i) * 0.09), sl = 1 - nr.getY(i); if (y < ISLE.y - 1.2 || sl > 0.3) c.copy(rock).lerp(rock2, Math.min(1, sl * 0.8 + n * 0.5)); else c.copy(top).lerp(top2, n * 1.2); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const topMesh = new THREE.Mesh(geo, M(0xffffff, 0.95, 0, { vertexColors: true })); topMesh.receiveShadow = true; grp.add(topMesh);
    const under = new THREE.Mesh(islandGeometry(7, noise), M(0xffffff, 0.95, 0, { vertexColors: true, flatShading: true })); under.scale.set(ISLE.r + 9, 78, ISLE.r + 9); under.position.set(ISLE.x, ISLE.y - 9, ISLE.z); grp.add(under);
    // the ledge: a few salvaged planks and two flare pots, so the "runway" reads from the air
    const lp = []; for (let i = 0; i < 26; i++) { const g = new THREE.BoxGeometry(3.4, 0.08, 0.9).toNonIndexed(); g.deleteAttribute('uv'); g.translate(LEDGE.x0 + 4 + i * 3.5, ISLE.y + 0.06, LEDGE.z + (i % 2 ? 1.6 : -1.6)); lp.push(g); }
    const lm = new THREE.Mesh(mergeGeometries(lp, false), M(0x8c7250, 0.9)); lp.forEach((g) => g.dispose()); lm.receiveShadow = true; grp.add(lm);
    scene.add(grp);
    // the capsule: 1960s, bell-shaped, half-buried, parachute draped over the rocks
    const cap = this.capsule = new THREE.Group(); const shingle = M(0x2c313a, 0.42, 0.85), dark = M(0x15171c, 0.6, 0.5);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.0, 1.7, 20, 6), shingle); bell.position.y = 1.0; bell.castShadow = true; cap.add(bell);
    for (let i = 0; i < 6; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98 - i * 0.097, 0.018, 4, 24), dark); ring.rotation.x = Math.PI / 2; ring.position.y = 0.2 + i * 0.283; cap.add(ring); }
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.6, 16), M(0x8a9098, 0.35, 0.9)); neck.position.y = 2.15; neck.castShadow = true; cap.add(neck);
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.4, 0.42, 14), dark); nose.position.y = 2.66; cap.add(nose);
    const shield = new THREE.Mesh(new THREE.SphereGeometry(1.06, 20, 8, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28), M(0x3a2a22, 0.95)); shield.position.y = 0.92; shield.castShadow = true; cap.add(shield);
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), M(0x9fd8ff, 0.1, 0.6, { emissive: 0x4a8ab0, emissiveIntensity: 0.6 })); win.position.set(0, 1.5, 0.63); win.rotation.x = -0.34; cap.add(win);
    const hatch = this.hatch = new THREE.Group(); hatch.position.set(0.62, 0.55, 0.52); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.7), shingle); hd.position.set(0, 0.45, -0.35); hatch.add(hd); hatch.rotation.y = 0.9; cap.add(hatch);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.86), new THREE.MeshBasicMaterial({ color: 0x05070a })); hole.position.set(0.44, 1.0, 0.52); hole.rotation.set(-0.33, 0.7, 0, 'YXZ'); cap.add(hole);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.8, 0.16, 20, 1, true), M(0xe8e8e0, 0.6, 0.2)); band.position.y = 1.0; cap.add(band);
    // the real thing, if it is there: NASA's Mercury capsule (Freedom 7, public domain) replaces the modelled bell; hatch, window and
    // the dark doorway stay where they were so the scene with the Colonel plays unchanged
    { const real = await ctx.assets.model('assets/models/props_real/nasa_mercury_capsule.glb');
      if (real) { const bb = new THREE.Box3().setFromObject(real), sz = bb.getSize(new THREE.Vector3()), k = 2.9 / Math.max(0.01, sz.y); real.scale.multiplyScalar(k); real.position.set(-(bb.min.x + bb.max.x) / 2 * k, -bb.min.y * k, -(bb.min.z + bb.max.z) / 2 * k);
        for (const o of [bell, neck, nose, shield, band]) cap.remove(o); for (const o of cap.children.slice()) if (o.geometry && o.geometry.type === 'TorusGeometry') cap.remove(o);
        real.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); cap.add(real); win.visible = false; } }
    this.capPos = { x: ISLE.x + 2, z: ISLE.z + 34 }; cap.position.set(this.capPos.x, world.heightAt(this.capPos.x, this.capPos.z) - 0.25, this.capPos.z); cap.rotation.set(0.2, 2.5, -0.26); cap.scale.setScalar(1.45); scene.add(cap);
    world.addCircle(this.capPos.x, this.capPos.z, 1.7, { top: ISLE.y + 3.5 });
    const chute = new THREE.Mesh(new THREE.SphereGeometry(4.2, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), M(0xf0ebe0, 0.9, 0, { side: THREE.DoubleSide, vertexColors: false })); chute.scale.set(1, 0.34, 1.25); chute.position.set(this.capPos.x - 6, ISLE.y + 0.3, this.capPos.z + 3.5); chute.rotation.z = 0.12; chute.castShadow = true; scene.add(chute);
    const stripe = new THREE.Mesh(new THREE.SphereGeometry(4.24, 16, 8, 0, Math.PI * 0.5, 0, Math.PI * 0.5), M(0xf07a2a, 0.9, 0, { side: THREE.DoubleSide })); stripe.scale.copy(chute.scale); stripe.position.copy(chute.position); stripe.rotation.copy(chute.rotation); scene.add(stripe);
    // the Colonel's command post: a crate desk, a row of tools laid out square, whitewashed stones in a line
    const desk = props.crate(0.8); desk.position.set(this.capPos.x + 3.2, world.heightAt(this.capPos.x + 3.2, this.capPos.z + 1.5), this.capPos.z + 1.5); scene.add(desk); world.addCircle(desk.position.x, desk.position.z, 0.6, { top: ISLE.y + 1, camera: false });
    { const inst = await ctx.assets.model('assets/models/props_real/vintage_spacecraft_instrument.glb', { scale: 1.5, castShadow: false }); if (inst) { inst.position.set(desk.position.x, desk.position.y + 0.8, desk.position.z); inst.rotation.y = -0.9; scene.add(inst); } }      // salvaged from the capsule, on the Colonel's desk
    const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.2), M(0xf2f2ea, 0.9), 14), d = new THREE.Object3D(); for (let i = 0; i < 14; i++) { const x = this.capPos.x - 4 + i * 0.75, z = this.capPos.z - 4.6; d.position.set(x, world.heightAt(x, z) + 0.1, z); d.rotation.set(i, i * 2, 0); d.updateMatrix(); stones.setMatrixAt(i, d.matrix); } scene.add(stones);
    for (let i = 0; i < 4; i++) { const t = ctx.makeProp(i % 2 ? 'wrench' : 'blaster'); if (i % 2 === 0) continue; t.position.set(desk.position.x - 0.25 + i * 0.16, desk.position.y + 0.83, desk.position.z - 0.1); t.rotation.y = Math.PI / 2; scene.add(t); }
    // the Nav Gyro, wedged high in the spire
    const gy = this.gyro = new THREE.Group(); const gold = M(0xd8b860, 0.25, 1.0), glow = new THREE.MeshStandardMaterial({ color: 0x9ff4ff, emissive: 0x5fe0ff, emissiveIntensity: 3.2, roughness: 0.2 });
    this.gyroRings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.5 - i * 0.12, 0.035, 8, 32), gold); r.castShadow = true; gy.add(r); this.gyroRings.push(r); }
    gy.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), glow)); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.14, 16), M(0x3a4048, 0.4, 0.8)); base.position.y = -0.62; gy.add(base);
    this.gyroLight = new THREE.PointLight(0x7fe9ff, 40, 26, 1.8); gy.add(this.gyroLight);
    this.gyroAt = { x: ISLE.x + 36, z: ISLE.z + 24 }; this.gyroHigh = world.heightAt(ISLE.x + 41, ISLE.z + 28) + 0.6; gy.position.set(ISLE.x + 41, this.gyroHigh, ISLE.z + 28); gy.rotation.set(0.5, 0, 0.7); scene.add(gy);
    world.addCircle(ISLE.x + 44, ISLE.z + 30, 6.5, { top: ISLE.y + 14 });
    // scrub and stones on the Anvil
    const spots = []; props.scatter({ count: 26, radius: ISLE.r - 10, inner: 6, seed: 77, make: (i, x, z, r) => { const wx = ISLE.x + x, wz = ISLE.z + z; if (Math.abs(wz - LEDGE.z) < 11 || Math.hypot(wx - this.capPos.x, wz - this.capPos.z) < 7 || Math.hypot(x - 44, z - 30) < 10) return; spots.push({ x: wx, z: wz, y: world.heightAt(wx, wz), s: 0.4 + r() * 1.3, ry: r() * 6 }); } });
    if (spots.length) { scene.add(props.rockField(spots, 0x7a726c, 9)); for (const s of spots) if (s.s > 1.2) world.addCircle(s.x, s.z, s.s * 0.8, { top: s.y + s.s, camera: false }); }
  },

  async buildPeople(ctx) {
    const say = (npc, key) => { const a = L.AIRMEN_BARKS[key]; npc._n = ((npc._n || 0) + 1) % a.length; ctx.dialogue.bark(npc, a[npc._n], 4); };
    this.taylor = await ctx.spawn.npc('taylor', { pos: { x: 13, z: -22 }, yaw: 2.6, marker: true, label: 'Talk to Lt. Taylor', radius: 3, talk: () => this.talkTaylor(ctx) });
    this.airmen = {};
    for (const [key, x, z, yaw, emote] of [['powers', -20, -10, 1.2, 'IdleFoldArms'], ['stivers', 23, -4, 2.3, 'sit'], ['gerber', 12, 26, -1.2, null], ['bossi', 5, -40, 0.4, null], ['gallivan', -23, 14, 1.4, 'Repair'], ['parpart', 22.6, 7.8, 2.8, 'RadioTalk']]) {
      const a = this.airmen[key] = await ctx.spawn.npc('f19_' + key, { pos: { x, z }, yaw, name: L.WHO[key].name, label: 'Talk', talk: (npc) => this.talkAirman(ctx, key, npc, say) });
      a._emote = null; a.homeEmote = emote; if (emote && a.visual.has && a.visual.has(emote)) a.emote(emote); else if (emote === 'sit') a.emote('sit');
    }
    // the rest of the crew are here too (whoever is not walking with the Commander), each busy being themselves
    this.crewNpc = {};
    const crew = [['slim', -17, -13, 1.9, 'idle', L.SLIM_GAWK], ['dottie', -24.5, 11.6, 1.5, 'interact', L.DOTTIE_ENGINE], ['doc', 29, -10.5, -1.4, 'sit', L.DOC_HEIGHT]];
    for (const [id, x, z, yaw, emote, lines] of crew) { const a = this.crewNpc[id] = await ctx.spawn.npc(id, { pos: { x, z }, yaw, label: 'Talk', talk: () => this.talkCrew(ctx, id, lines) }); a.homeEmote = emote; a.home = { x, z, yaw }; if (emote !== 'idle') a.emote(emote); }
    this.tallyNpc = await ctx.spawn.npc('tally', { pos: { x: 19.5, z: -1 }, yaw: 2.4, label: 'Talk', talk: () => ctx.dialogue.say(L.TALLY_STRIP) });
    this.biscuit = await ctx.spawn.npc('biscuit', { pos: { x: this.capPos.x + 1.2, z: this.capPos.z + 1.2 }, yaw: 2.6 });
    this.npcs = [this.taylor, this.tallyNpc, this.biscuit, ...Object.values(this.airmen), ...Object.values(this.crewNpc)];
    for (const a of this.npcs) { a._meshes = []; a.root.traverse((o) => { if (o.isMesh && o.castShadow) a._meshes.push(o); }); a._sh = true; }
    this.setOff(this.biscuit, true);
    await ctx.chars.preload(['f19_crab']);
    this.syncCrew(ctx);
  },
  /** hide the stand-in of whichever crew member is currently walking with the Commander (P2 may swap at any time) */
  syncCrew(ctx) { const b = ctx.party && ctx.party.buddy ? ctx.party.buddy.charId : ctx.save.data.buddy; for (const id in this.crewNpc) { const a = this.crewNpc[id], off = id === b || !!a._away; if (a._off !== off) this.setOff(a, off); } },
  /** logically remove / restore an NPC (visibility itself is decided every frame by cullNpcs) */
  setOff(a, off) { if (!a) return; a._off = off; a.ghost = off; a.hidePlate = off; if (off) a.root.visible = false; if (a.interact) a.interact.enabled = !off && !a._noTalk; },
  /** rigged characters are never frustum-culled by the engine and cost ~25 draw calls each (twice that with shadows):
   *  hide the ones that are out of view, and only let the near ones cast shadows */
  cullNpcs(ctx, flying) {
    const cam = ctx.cam.cam, e = cam.matrixWorld.elements, fx = -e[8], fy = -e[9], fz = -e[10], cx = cam.position.x, cy = cam.position.y, cz = cam.position.z;
    for (const a of this.npcs) {
      if (a.removed) continue; let vis = !a._off && !flying;
      if (vis) { const dx = a.pos.x - cx, dy = a.pos.y + 1 - cy, dz = a.pos.z - cz, d = Math.hypot(dx, dy, dz); vis = d < 150 && (d < 7 || (dx * fx + dy * fy + dz * fz) / d > 0.22); const sh = d < 36; if (a._sh !== sh) { a._sh = sh; for (const m of a._meshes) m.castShadow = sh; } }
      if (a.root.visible !== vis) a.root.visible = vis;
    }
  },

  // ═════════════════════════════════════════════════════════════════════════════════════ start
  async start(ctx) {
    ctx.music('explore');
    this.wind = ctx.audio.play('amb:wind', { loop: true, volume: 0.3, fadeIn: 2 }); this.camp = ctx.audio.play('amb:camp', { loop: true, volume: 0.22, fadeIn: 2 });
    this.syncCrew(ctx);
    const dev = ctx.game.debug.get('f19');
    if (dev) { await this.devJump(ctx, dev); return; }
    ctx.titleCard('Lost 5 December 1945', 'Flight 19', 'The plateau above the cloud sea');
    ctx.objectives.set('Find the Nav Gyro', ['Meet the airmen of Flight 19'], 'Flight 19');
    ctx.cam.faceDirection(-0.5, 1);
    await ctx.wait(1.2); if (!this.alive) return;
    await ctx.dialogue.say(L.INTRO); if (!this.alive) return;
    ctx.tally.hint('Their flight leader is by the strip. <b>Y</b> talks. The Doc\u2019s pulse is 140; he says it is the scenery.');
  },

  async devJump(ctx, dev) {
    const F = this.flight; ctx.objectives.set('Fly to the Anvil', ['Thread the canyon rings', 'Clear the sky', 'Cross the storm', 'Land on the Anvil'], 'Flight 19');
    if (dev === 'errand') { this.stage = 'met'; this.beginErrand(ctx); return; }
    if (dev === 'ready') { this.stage = 'ready'; this.makeBoard(ctx, 'out'); ctx.party.place(4, -30, 0); return; }
    if (dev === 'isle') { F.begin('out'); F.mode = 'landed'; F.st.pos.set(LEDGE.x1 - 22, ISLE.y + this.fleet[0].groundY, LEDGE.z); F.st.yaw = Math.PI / 2; F._applyPlane(); this.applySky(ctx, 'clear'); await this.onLanded('isle', 2); return; }
    if (dev === 'debrief') { F.begin('home'); F.mode = 'landed'; this.gotGyro = true; this.applySky(ctx, 'sunset'); await this.onLanded('home', 1); return; }
    if (dev === 'home' || dev === 'landhome') { this.applySky(ctx, 'sunset'); this.gotGyro = true; F.begin('home'); if (dev === 'landhome') { F.mode = 'fly'; F.st.pos.set(300, 110, -760); F.st.yaw = -1.2; F.st.speed = 60; F.player.setGear(false, true); F._setPhase('home'); F._setPhase('approachHome'); } return; }
    F.begin('out'); this.stage = 'flying';
    if (dev !== 'fly') {
      F.mode = 'fly'; F.st.speed = 62; F.st.throttle = 0.7; F.player.setGear(false, true); F.stats.ringsTotal = 16;
      const at = (x, y, z, yaw) => { F.st.pos.set(x, y, z); F.st.yaw = yaw; F.checkpoint = { p: F.st.pos.clone(), yaw }; };
      if (dev === 'leg1') { at(0, 40, 120, 0); F._setPhase('leg1'); }
      else if (dev === 'leg2') { at(1420, 112, 1560, 2.2); F._setPhase('leg2'); }
      else if (dev === 'leg3') { at(1960, 138, 1180, 2.5); F._setPhase('leg3'); }
      else if (dev === 'boss') { at(2140, 122, 380, 2.2); this.applySky(ctx, 'storm'); F.storm = 1; F._setPhase('boss'); }
      else if (dev === 'approach') { at(ISLE.x - 900, ISLE.y + 110, LEDGE.z + 60, Math.PI / 2); this.applySky(ctx, 'clear'); F._setPhase('approach'); }
    }
  },

  // ─────────────────────────────────────────────────────────────────── on foot: the strip
  async talkTaylor(ctx) {
    if (this.busy) return; this.busy = true;
    try {
      if (this.stage === 'arrive') {
        const a = await ctx.dialogue.say(L.TAYLOR_MEET); if (!this.alive) return;
        if (a === 'ask') await ctx.dialogue.say(L.TAYLOR_ASK);
        await ctx.dialogue.say(L.TAYLOR_PLAN); if (!this.alive) return;
        ctx.tally.nearMiss('slim', 'Slim has been grounded by an officer who died before he was born. That is {n}.');
        this.stage = 'met'; ctx.objectives.done(0); this.beginErrand(ctx);
      } else if (this.stage === 'errand') {
        if (this.t - this.errandT > 150) {   // never let the errand hold the story up: the ground crew finishes it
          await ctx.dialogue.say([{ who: 'taylor', text: 'You have done your share, Commander. Bossi\u2019s crew will roll the rest across. Let us get you airborne.' }]); if (!this.alive) return;
          for (const c of this.crabs) if (c.alive) c.damage(9999, null, { silent: true });
          if (this.carry) { const { obj, actor } = this.carry; actor.root.remove(obj); this.carry = null; }
          if (this.drumIts) for (const it of this.drumIts) it.remove(); this.drums = 3; ctx.objectives.done(0); this.checkErrand(ctx);
        } else ctx.dialogue.bark(this.taylor, this.drums < 3 ? 'Three drums, Commander. The dump is at the north-east rim.' : 'See those crabs off before they get into the gasoline.', 4);
      }
      else if (this.stage === 'ready') ctx.dialogue.bark(this.taylor, 'She is fuelled. Climb aboard Fox Tare 3 when you are ready.', 4);
      else ctx.dialogue.bark(this.taylor, 'Fort Lauderdale tower, this is Fox Tare Two-Eight...', 3);
    } finally { this.busy = false; }
  },
  async talkAirman(ctx, key, npc, say) {
    if (key === 'gallivan' && !this._gladys && ctx.party.buddy && ctx.party.buddy.charId === 'dottie') { this._gladys = true; await ctx.dialogue.say(L.DOTTIE_ENGINE); return; }
    say(npc, key);
  },
  async talkCrew(ctx, id, lines) {
    const k = '_t_' + id; if (this[k]) { const a = this.crewNpc[id]; ctx.dialogue.bark(a, id === 'doc' ? 'Still holding the ground. It is still holding me.' : id === 'dottie' ? 'Shh. Gladys is idling.' : 'They FOLD, Commander.', 3.5); return; }
    this[k] = true; if (id === 'dottie') this._gladys = true; await ctx.dialogue.say(lines);
  },

  beginErrand(ctx) {
    this.stage = 'errand'; this.drums = 0; this.errandT = this.t;
    ctx.objectives.set('Fuel Fox Tare 3', ['Carry three fuel drums to the aircraft (0/3)', 'Drive off the cloud crabs'], 'Flight 19');
    ctx.tally.hint(L.ERRAND_START); ctx.setCheckpoint(10, -20, 0);
    const ti = this.taylor.interact; if (ti && ti._marker) { ctx.scene.remove(ti._marker); ti._marker = null; }
    this.drumIts = this.drumObjs.map((obj, i) => ctx.world.addInteractable({ pos: obj, radius: 2.4, label: 'Pick up a fuel drum', marker: true, markerColor: 0xffb454, onUse: (actor, it) => this.pickDrum(ctx, i, actor, it) }));
    const p = this.parks[0]; this.fuelSpot = { x: p.x + 5.2, z: p.z + 2.5 };
    const ring = this.fuelRing = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.1, 40), new THREE.MeshBasicMaterial({ color: 0xffb454, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(this.fuelSpot.x, 0.2, this.fuelSpot.z); ctx.scene.add(ring);
    ctx.cam.faceDirection(this.dump.x - ctx.p1.pos.x, this.dump.z - ctx.p1.pos.z);
  },
  pickDrum(ctx, i, actor, it) {
    if (this.carry) { ctx.toast('One drum at a time'); return; }
    const obj = this.drumObjs[i]; it.remove(); ctx.scene.remove(obj); actor.root.add(obj); obj.position.set(0, 0.95, 0.62); obj.rotation.set(0, 0, Math.PI / 2); obj.scale.setScalar(0.9);
    this.carry = { obj, actor }; ctx.audio.sfx('deploy', { pos: actor.pos, volume: 0.7 }); ctx.input.rumble(actor.playerIndex, 0.4, 120);
    ctx.toast('Fuel drum \u2014 carry it to the <b>yellow-nosed</b> Avenger');
    ctx.cam.faceDirection(this.fuelSpot.x - actor.pos.x, this.fuelSpot.z - actor.pos.z);
  },
  deliverDrum(ctx) {
    const { obj, actor } = this.carry; this.carry = null; actor.root.remove(obj); ctx.scene.add(obj);
    obj.position.set(this.fuelSpot.x + 1.6 + this.drums * 0.9, ctx.world.heightAt(this.fuelSpot.x, this.fuelSpot.z), this.fuelSpot.z - 1.5); obj.rotation.set(0, this.drums, 0); obj.scale.setScalar(1.15);
    this.drums++; ctx.audio.sfx('deploy', { pos: obj.position }); ctx.audio.sfx('pickup', { volume: 0.8 }); ctx.fx.glow(obj.position, 0xffb454, 14); ctx.input.rumble(actor.playerIndex, { weak: 0.4, strong: 0.5 }, 160);
    ctx.objectives.current.steps[0].text = `Carry three fuel drums to the aircraft (${this.drums}/3)`; ctx.hud.setObjective(ctx.objectives.current);
    if (this.drums === 1) this.spawnCrabs(ctx, ctx.difficulty.id === 'easy' ? 2 : 3, true);
    else if (this.drums === 2) this.spawnCrabs(ctx, ctx.difficulty.id === 'easy' ? 3 : 4);
    if (this.drums >= 3) { ctx.objectives.done(0); this.checkErrand(ctx); }
  },
  async spawnCrabs(ctx, n, first) {
    if (first) { ctx.tally.hint(L.CRAB_HINT); ctx.music('battle'); ctx.dialogue.bark(this.taylor, 'Crabs at the dump! Mind the claws!', 3.5); }
    for (let i = 0; i < n; i++) {
      const a = 0.25 + i * 0.3, x = 50 - i * 2.2, z = 62 - Math.sin(a) * 6;
      const crab = await ctx.spawn.enemy('f19_crab', { pos: { x, z }, name: 'Cloud crab', hp: 34, stats: { speed: 3.6, meleeDmg: 9, meleeRange: 1.9, radius: 0.75 }, ai: { aggro: 80, noLeash: true, leash: 400, attackCd: 1.7, windup: 0.5, group: 'crabs' }, loot: [{ kind: 'scrap', chance: 0.6 }, { kind: 'health', chance: 0.3 }], onDeath: () => this.checkErrand(ctx) });
      if (!this.alive) return; this.crabs.push(crab); ctx.fx.dust(crab.pos, 0xdfe8f4, 10);
    }
    ctx.audio.sfx('growl', { pos: { x: 48, y: 0, z: 60 }, volume: 0.8, rate: 1.5 });
  },
  checkErrand(ctx) {
    if (this.stage !== 'errand') return; const left = this.crabs.filter((c) => c.alive).length;
    if (this.drums >= 3 && left === 0) {
      this.stage = 'ready'; ctx.objectives.done(1); ctx.music('explore'); ctx.setCheckpoint(6, -34, 0);
      if (this.fuelRing) { ctx.scene.remove(this.fuelRing); this.fuelRing.geometry.dispose(); this.fuelRing.material.dispose(); this.fuelRing = null; }
      ctx.objectives.set('Fly to the Anvil', ['Climb aboard Fox Tare 3'], 'Flight 19'); ctx.tally.hint(L.BOARD_HINT); this.makeBoard(ctx, 'out');
    }
  },
  makeBoard(ctx, route) {
    const o = this.fleet[0].object; if (this.boardIt) this.boardIt.remove();
    this.boardIt = ctx.world.addInteractable({ pos: { x: o.position.x + Math.cos(o.rotation.y) * 4.6, y: o.position.y - 2, z: o.position.z - Math.sin(o.rotation.y) * 4.6 }, radius: 4.2, label: route === 'out' ? 'Climb aboard Fox Tare 3' : 'Take off for home', marker: true, markerColor: 0xffd65a, priority: 2, onUse: () => this.board(ctx, route) });
  },
  async board(ctx, route) {
    if (this.busy) return; this.busy = true;
    try {
      if (this.boardIt) { this.boardIt.remove(); this.boardIt = null; }
      if (route === 'out') await ctx.dialogue.say(L.BOARD);
      if (!this.alive) return;
      ctx.lock('f19'); await ctx.game.fade(true, 500); if (!this.alive) return;
      this.stage = 'flying'; ctx.hud.clearBarks && ctx.hud.clearBarks();
      if (route === 'home') { this.applySky(ctx, 'sunset'); this.setIsleCast(ctx, false); }
      for (const id of ['slim', 'dottie']) if (this.crewNpc[id]) { this.crewNpc[id]._away = true; } this.syncCrew(ctx);
      this.setOff(this.taylor, true); for (const k of ['powers', 'stivers']) this.setOff(this.airmen[k], true);
      if (this.camp) this.camp.setVolume(0, 0.5); ctx.music('flight');
      ctx.unlock('f19'); this.flight.begin(route);
      await ctx.game.fade(false, 700);
    } finally { this.busy = false; }
  },

  // ─────────────────────────────────────────────────────────────────── landings (called by the flight)
  async onLanded(where, bounces) {
    const ctx = this.ctx, F = this.flight; if (!this.alive) return;
    ctx.lock('f19'); await ctx.game.fade(true, 600); if (!this.alive) return;
    const st = F.stats; F.end();
    if (where === 'isle') {
      this.stage = 'isle';
      // Taylor sets down beside you; Powers and Stivers hold overhead
      const t = this.fleet[1]; t.object.position.set(LEDGE.x0 + 18, ISLE.y + t.groundY, LEDGE.z + 15); t.object.rotation.set(t.groundPitch, Math.PI / 2 + 0.3, 0, 'YXZ'); t.setGear(true, true);
      this.orbit = { x: ISLE.x, y: ISLE.y + 120, z: ISLE.z, r: 330, a: 0 };
      const o = this.fleet[0].object; const px = o.position.x - 4, pz = o.position.z + 7;
      ctx.party.place(px, pz, 0.6); ctx.setControlMode(null); ctx.world.setBounds({ r: ISLE.r - 9, x: ISLE.x, z: ISLE.z }); ctx.setCheckpoint(px, pz, 0.6);
      ctx.world.addBox(o.position.x, o.position.z, 11, 2.2, { top: ISLE.y + 3.2 }); ctx.world.addBox(t.object.position.x, t.object.position.z, 11, 2.4, { rot: -0.3, top: ISLE.y + 3.2 });
      this.setIsleCast(ctx, true, px, pz);
      ctx.cam.follow({ yaw: Math.atan2(-(this.capPos.x - px), -(this.capPos.z - pz)), pitch: 0.3, snap: true });
      ctx.music('wonder'); if (this.wind) this.wind.setVolume(0.42, 1);
      ctx.objectives.set('The Anvil', ['Investigate the capsule', 'Recover the Nav Gyro'], 'Flight 19');
      ctx.unlock('f19'); await ctx.game.fade(false, 800); if (!this.alive) return;
      ctx.tally.nearMiss('vonderau', `The Commander has landed. Bounces: ${bounces}. I have opened a column. That is {n}.`);
      await ctx.dialogue.say(L.ISLE_ARRIVE); if (!this.alive) return;
      this.capTrigger = ctx.world.addTrigger({ pos: this.capPos, radius: 9.5, once: true, onEnter: () => this.meetBiscuit(ctx) });
    } else {
      this.stage = 'debrief'; this.orbit = null;
      for (let i = 1; i < 5; i++) this.parkPlane(i);
      const o = this.fleet[0].object; ctx.world.setBounds(this.homeBounds);
      const px = 8, pz = o.position.z - 4; ctx.party.place(px, pz, 2.2); ctx.setControlMode(null); ctx.setCheckpoint(px, pz, 2.2);
      this.setIsleCast(ctx, false); for (const id of ['slim', 'dottie']) if (this.crewNpc[id]) this.crewNpc[id]._away = false; this.syncCrew(ctx);
      this.taylor._noTalk = false; this.setOff(this.taylor, false); this.taylor.setPos(px + 2.6, pz + 3.2, -2.2);
      const pw = this.airmen.powers; this.setOff(pw, false); pw.setPos(px + 5, pz + 1.2, -1.9); if (pw.visual.has && pw.visual.has('IdleFoldArms')) pw.emote('IdleFoldArms');
      const sv = this.airmen.stivers; this.setOff(sv, false); sv.clearEmote(); sv.setPos(px + 6.4, pz + 4, -2.2);
      if (this.biscuit) { const on = this.recruited.includes('biscuit'); this.setOff(this.biscuit, !on); if (on) { this.biscuit.controller = null; this.biscuit.setPos(px - 2.4, pz + 2.6, 2.6); this.biscuit.emote('idle'); } }
      ctx.cam.follow({ yaw: 2.2 + Math.PI - 0.5, pitch: 0.22, snap: true });
      ctx.music('wonder'); if (this.camp) this.camp.setVolume(0.22, 1);
      ctx.objectives.set('Home plate', ['Speak with Lt. Taylor'], 'Flight 19'); ctx.objectives.done(0);
      ctx.unlock('f19'); await ctx.game.fade(false, 800); if (!this.alive) return;
      await this.debrief(ctx, st, bounces);
    }
  },
  /** bring the people who "rode along" onto the Anvil (or send them home again) */
  setIsleCast(ctx, on, px = 0, pz = 0) {
    const show = (a, x, z, yaw) => { if (!a) return; a._noTalk = true; this.setOff(a, false); a.clearEmote(); a.setPos(x, z, yaw); };
    if (on) {
      show(this.taylor, px + 3.4, pz + 3.6, -2.4);
      const b = ctx.party.buddy ? ctx.party.buddy.charId : '';
      for (const [id, dx, dz] of [['slim', -3.2, 2.2], ['dottie', -1.4, 4.6]]) { const a = this.crewNpc[id]; if (!a) continue; a._away = id === b; if (id !== b) show(a, px + dx, pz + dz, 0.4); }
    } else {
      for (const id of ['slim', 'dottie']) { const a = this.crewNpc[id]; if (!a) continue; a._noTalk = false; a.setPos(a.home.x, a.home.z, a.home.yaw); if (a.homeEmote !== 'idle') a.emote(a.homeEmote); }
      const t = this.taylor; t._noTalk = false; t.setPos(13, -22, 2.6);
    }
  },

  // ─────────────────────────────────────────────────────────────────── on foot: the Anvil
  async meetBiscuit(ctx) {
    if (!this.alive || this.stage !== 'isle') return; this.stage = 'biscuit';
    const B = this.biscuit, cp = this.capPos, H = (x, z) => ctx.world.heightAt(x, z);
    await ctx.cutscene(async () => {
      ctx.cam.cut({ x: cp.x + 6.5, y: H(cp.x, cp.z) + 2.2, z: cp.z - 5.5 }, { x: cp.x + 0.6, y: H(cp.x, cp.z) + 1.4, z: cp.z + 0.6 }, 44);
      ctx.cam.moveTo({ x: cp.x + 5, y: H(cp.x, cp.z) + 1.7, z: cp.z - 4 }, { x: cp.x + 1.2, y: H(cp.x, cp.z) + 1.0, z: cp.z + 1.2 }, 4, 40);
      await ctx.wait(0.7); ctx.audio.sfx('door', { pos: this.capsule.position }); ctx.input.rumbleAll({ weak: 0.3, strong: 0.2 }, 200);
      await ctx.tween(0.9, (k) => { this.hatch.rotation.y = 0.9 + k * 1.2; });
      this.setOff(B, false); B.setPos(cp.x + 1.7, cp.z + 1.4, 2.3); ctx.fx.dust(B.pos, 0xc8c0b0, 8); ctx.audio.sfx('jump', { pos: B.pos });
      B.emote('wave', 3); await ctx.wait(1.0);
      await ctx.dialogue.say(L.BISCUIT_MEET.slice(0, 4), { lock: false }); if (!this.alive) return;
      // the inspection: he walks the line
      const p = ctx.p1.pos; ctx.cam.moveTo({ x: p.x + 5.5, y: p.y + 2.2, z: p.z - 5 }, { x: p.x, y: p.y + 1.1, z: p.z + 1 }, 2.4, 46);
      await this.walk(B, [{ x: p.x + 1.6, z: p.z + 1.4 }], true); B.faceTo(p); B.emote('interact', 2);
      await ctx.dialogue.say(L.BISCUIT_MEET.slice(4), { lock: false }); if (!this.alive) return;
      // the wrench
      B.visual.attach(ctx.makeProp('wrench')); ctx.audio.sfx('swing', { pos: B.pos }); ctx.audio.sfx('pickup', { volume: 0.6 });
      const g = this.gyroAt; ctx.cam.moveTo({ x: g.x - 7, y: H(g.x, g.z) + 3, z: g.z - 6 }, { x: g.x + 2, y: H(g.x, g.z) + 3, z: g.z + 2 }, 3, 46);
      await this.walk(B, [{ x: g.x - 0.6, z: g.z - 0.8 }], true);
      await ctx.dialogue.say(L.BISCUIT_WRENCH.slice(0, 2), { lock: false }); if (!this.alive) return;
      B.faceTo({ x: g.x + 5, z: g.z + 4 }); if (B.visual.has && B.visual.has('Repair')) B.emote('Repair', 3); else B.emote('interact', 3);
      for (let i = 0; i < 3; i++) { await ctx.wait(0.5); ctx.audio.sfx('sword', { pos: B.pos, volume: 0.5, rate: 1.5 }); ctx.fx.spark(this.gyro.position); ctx.input.rumbleAll(0.25, 80); }
      const y0 = this.gyro.position.y, x0 = this.gyro.position.x, z0 = this.gyro.position.z, y1 = H(g.x, g.z) + 1.05;
      await ctx.tween(0.7, (k) => { this.gyro.position.set(x0 + (g.x - x0) * k, y0 + (y1 - y0) * k * k + Math.sin(k * Math.PI) * 1.2, z0 + (g.z - z0) * k); this.gyro.rotation.set(0.5 * (1 - k), 0, 0.7 * (1 - k)); }, 'linear');
      ctx.audio.sfx('part', { volume: 0.5 }); ctx.fx.glow(this.gyro.position, 0x7fe9ff, 26); ctx.input.rumbleAll({ weak: 0.5, strong: 0.3 }, 300);
      B.faceTo(ctx.p1.pos); B.emote('wave', 3);
      await ctx.dialogue.say(L.BISCUIT_WRENCH.slice(2), { lock: false });
    });
    if (!this.alive) return;
    ctx.objectives.done(0); this.stage = 'gyro'; ctx.tally.nearMiss('dottie', 'Dottie has been out-engineered by a chimpanzee. That is {n}.');
    // the gyro is now a pickup: walk into it
    const obj = this.gyro; ctx.scene.remove(obj); const gp = { x: this.gyroAt.x, y: obj.position.y - 0.6, z: this.gyroAt.z };
    ctx.spawn.pickup('part', gp, { object: obj, label: 'Nav Gyro', toss: false, magnet: true, onCollect: () => this.gotTheGyro(ctx) });
    this.gyroPicked = true; ctx.tally.hint('The Nav Gyro is free. Walk up and take it. Politely. He is watching.');
  },
  /** scripted walk for an NPC; resolves on arrival (or after a time-out, so a cutscene can never hang) */
  walk(actor, pts, run) { const ctx = this.ctx; return new Promise((res) => { let done = false; const fin = () => { if (!done) { done = true; actor.controller = null; actor.intent.mx = actor.intent.mz = 0; res(); } }; actor.clearEmote(); actor.frozen = false; actor.immovable = false; actor.stats.speed = run ? 5.4 : 2.4; actor.controller = new PathAI(pts, { run, onArrive: fin }); ctx.after(7, () => { if (!done) { const p = pts[pts.length - 1]; actor.setPos(p.x, p.z); fin(); } }); }); },

  async gotTheGyro(ctx) {
    if (!this.alive) return; this.gotGyro = true; this.gyro = null; this.gyroRings = []; ctx.objectives.done(1);
    await ctx.dialogue.say(L.GYRO_GOT.slice(0, 1)); if (!this.alive) return;
    const yes = await ctx.dialogue.say([L.BISCUIT_OFFER]); if (!this.alive) return;
    if (yes) { this.recruited.push('biscuit'); this.biscuit.emote('cheer', 3); ctx.audio.sfx('objective'); await ctx.dialogue.say(L.BISCUIT_YES); ctx.tally.nearMiss('slim', 'Slim has lost his seat to a colonel. That is {n}.'); }
    else await ctx.dialogue.say(L.BISCUIT_NO);
    if (!this.alive) return;
    await ctx.dialogue.say(L.GYRO_GOT.slice(1)); if (!this.alive) return;
    this.stage = 'depart'; ctx.objectives.set('Fly home', ['Return to Fox Tare 3'], 'Flight 19'); this.makeBoard(ctx, 'home');
    const o = this.fleet[0].object; ctx.setCheckpoint(o.position.x - 4, o.position.z + 7, 0.6);
    if (yes) { this.walk(this.biscuit, [{ x: o.position.x - 2, z: o.position.z + 5 }], true); }
  },

  // ─────────────────────────────────────────────────────────────────── home
  async debrief(ctx, st, bounces) {
    this.flight.radioQ.length = 0;
    await ctx.dialogue.say([{ who: 'slim', text: L.RADIO.critique[0][1] }, { who: 'tally', text: L.RADIO.critique[1][1] + ` Commander: ${st.bounces} bounce${st.bounces === 1 ? '' : 's'} today, ${st.rings} rings threaded, ${st.kills} hostiles splashed.` }]); if (!this.alive) return;
    await ctx.dialogue.say(L.DEBRIEF); if (!this.alive) return;
    const yes = await ctx.dialogue.say([L.TAYLOR_OFFER]); if (!this.alive) return;
    if (yes) { this.recruited.push('taylor'); await ctx.dialogue.say(L.TAYLOR_YES); } else await ctx.dialogue.say(L.TAYLOR_NO);
    if (!this.alive) return;
    await ctx.dialogue.say(L.OUTRO); if (!this.alive) return;
    // what the crates held
    const scrap = 2 + Math.min(6, st.crates), ammo = 6 + st.crates * 2; ctx.inventory.add('scrap', scrap); ctx.inventory.add('ammo', ammo); if (st.crates >= 4) ctx.inventory.add('cell', 1); if (st.crates >= 2) ctx.inventory.add('ration', 2);
    ctx.toast(`Salvage from the crates: <b>+${scrap}</b> scrap, <b>+${ammo}</b> ammo`);
    ctx.flag('bounces', st.bounces); ctx.flag('rings', st.rings);
    await ctx.wait(1.4); if (!this.alive) return;
    ctx.completeRegion({ part: 'nav_gyro', recruited: this.recruited.slice() });
  },

  // ═════════════════════════════════════════════════════════════════════════════════════ update
  update(dt, ctx) {
    this.t += dt; const cam = ctx.cam.cam;
    if (this.clouds) this.clouds.update(dt, cam);
    if (this.sea) { this.sea.uniforms.uTime.value += dt; this.sea.mesh.position.x = cam.position.x; this.sea.mesh.position.z = cam.position.z; }
    if (this._stormTo && this.clouds) this.clouds.uniforms.uStorm.value.lerp(this._stormTo, 1 - Math.exp(-0.5 * dt));
    if (this.sock) { this.sock.rotation.y = Math.sin(this.t * 0.6) * 0.25 + 0.4; this.sock.children[0].rotation.x = Math.sin(this.t * 3.1) * 0.08; }
    if (this.gyroRings && this.gyroRings.length) { this.gyroRings[0].rotation.x += dt * 2.6; this.gyroRings[1].rotation.y += dt * 3.4; this.gyroRings[2].rotation.x -= dt * 4.2; this.gyroRings[2].rotation.z += dt * 1.7; }
    if (this.drift) for (let i = 0; i < this.drift.length; i++) { const o = this.drift[i]; o.rotation.x += dt * 0.05; o.rotation.y += dt * 0.08; o.position.y += Math.sin(this.t * 0.3 + i) * dt * 0.6; }
    const F = this.flight; if (!F) return;
    // aircraft that are not being flown: idle props, the pair holding overhead
    if (F.mode === 'off') {
      for (let i = 0; i < this.fleet.length; i++) this.fleet[i].spin(dt, i === 0 && (this.stage === 'ready' || this.stage === 'depart') ? 0.16 : 0);
      if (this.orbit) { const o = this.orbit; o.a += dt * 0.17; for (let i = 2; i <= 3; i++) { const a = o.a + (i - 2) * 0.5, ob = this.fleet[i].object; ob.position.set(o.x + Math.cos(a) * o.r, o.y + (i - 2) * 16, o.z + Math.sin(a) * o.r); ob.rotation.set(0, -a, 0.5, 'YXZ'); this.fleet[i].setGear(false, true); this.fleet[i].spin(dt, 0.8); } }
    }
    // the fuel errand
    if (this.stage === 'errand') {
      if (this.fuelRing) { this.fuelRing.material.opacity = this.carry ? 0.5 + Math.sin(this.t * 4) * 0.2 : 0.12; }
      if (this.carry) { const a = this.carry.actor; if (Math.hypot(a.pos.x - this.fuelSpot.x, a.pos.z - this.fuelSpot.z) < 3.4) this.deliverDrum(ctx); }
    }
    this._npcT -= dt; if (this._npcT <= 0) { this._npcT = 0.5; if (F.mode === 'off') this.syncCrew(ctx); }
    this.cullNpcs(ctx, F.mode !== 'off');
  },

  onRespawn(ctx) { if (this.carry) { const { obj, actor } = this.carry; actor.root.add(obj); } ctx.tally.hint('Back on your feet. The crabs have been told you are coming.'); },

  dispose(ctx) {
    this.alive = false;
    for (const k of ['wind', 'camp']) if (this[k]) { this[k].stop(0.5); this[k] = null; }
    if (this.flight) { this.flight.dispose(); this.flight = null; }
    const cam = ctx.cam.cam; if (this._far) { cam.far = this._far; cam.near = 0.15; cam.updateProjectionMatrix(); }
    if (this.clouds) { this.clouds.dispose(); this.clouds = null; } if (this._noiseTex) { this._noiseTex.dispose(); this._noiseTex = null; }
    if (this.fleet) for (const a of this.fleet) a.dispose();
    ctx.renderer.setBloom({ strength: 0.55, radius: 0.6, threshold: 0.82 });
    this.fleet = null; this.sea = null; this.rocks = null; this.taylor = null; this.airmen = null; this.crewNpc = null; this.tallyNpc = null; this.biscuit = null; this.capsule = null; this.hatch = null; this.gyro = null; this.gyroRings = null; this.gyroLight = null;
    this.crabs = null; this.drumObjs = null; this.drumIts = null; this.carry = null; this.fuelRing = null; this.boardIt = null; this.sock = null; this.drift = null; this.rim = null; this.ctx = null;
  },
};
