// The hub: the landed ship on the shore of the lost. Intro (wake-up, Earhart, TALLY's tutorial),
// then the loop: map table, workshop, supplies, roster, ship status and — with four parts — the launch console.
// Implemented as an ordinary scene module, i.e. the same interface the regions use.
import * as THREE from 'three';
import { fbm, smooth, clamp, el, esc, pick, dist2D } from '../engine/util.js';
import { button } from '../engine/nav.js';
import { PathAI } from '../engine/actor.js';
import { buildShip } from './ship.js';
import { GeoBatch, groundSet, glow } from '../engine/props.js';
import { CHARACTERS, REGIONS, REGION_ORDER, PARTS, PART_ORDER, UPGRADES, BUDDIES, CREW, LOST, ABILITY_INFO, SKILL_INFO, DIFFICULTY } from './data.js';

const SHIP = { x: 0, z: -12 };
const ST = { map: { x: 8.5, z: 5 }, work: { x: -9.5, z: 4 }, supply: { x: -10.5, z: 11 }, roster: { x: 5.5, z: 12.5 }, launch: { x: 4.6, z: -3.2 } };
// The landing site: a shallow blast bowl with a raised rim around the ship, soft rolls through the camp, dunes and
// wind-cut ridges beyond. Everything that stands on it (and collision) reads the same function.
const hubHeight = (x, z) => {
  const d = Math.hypot(x, z + 4), k = smooth(clamp((d - 24) / 40, 0, 1)), ds = Math.hypot(x - SHIP.x, z - SHIP.z);
  const dunes = (fbm(x * 0.012 + 3, z * 0.012 + 7, 4, 5) - 0.42) * 26 + Math.sin(x * 0.05) * 1.2;
  const ridge = Math.pow(1 - Math.abs(fbm(x * 0.022 + 11, z * 0.022 - 4, 3, 21) * 2 - 1), 3) * 7 * smooth(clamp((d - 55) / 60, 0, 1));
  const rolls = (fbm(x * 0.06 + 1.7, z * 0.06 - 2.3, 3, 9) - 0.5) * 0.7 * (0.35 + 0.65 * smooth(clamp((d - 9) / 14, 0, 1)));
  const rim = 0.34 * Math.exp(-Math.pow((ds - 12.5) / 2.6, 2)) * smooth(clamp((z - SHIP.z + 9) / -8 + 1.6, 0.25, 1)) - 0.22 * Math.exp(-Math.pow(ds / 7.5, 2));
  return k * (dunes + ridge) + rolls + rim * (1 - k);
};

const CHATTER = {
  slim: ['If there is a thing on this rock with wings, I can bounce it down a runway.', 'Coming in over the dunes, wind off the left, the crowd is on its FEET— sorry. Habit.', 'Technically I have never crashed. I have had several landings that were early.'],
  dottie: ['Marguerite needs four parts and an apology. I can supply one of those.', 'Do not lean on Gerald. Gerald is a load-bearing toolbox.', 'I fixed the hatch with a spoon. No, you may not have the spoon back.'],
  doc: ['I have alphabetised the med bay. It was the only thing here I could control.', 'If anyone finds a fruit, do not eat the fruit. Bring me the fruit. I will also not eat the fruit.', 'My pulse is a hundred and ten. That is either the atmosphere or everything.'],
  noonan: ['Fred Noonan, navigator. I would tell you where we are, but I have been working on it since thirty-seven.', 'The stars here match no chart, so I started my own. It is mostly question marks.', 'She flies, I navigate. One of us has had a quiet eighty years.'],
};

export default {
  id: 'hub', name: 'The Shore of the Lost',

  async load(ctx) {
    const { world, assets, scene, props } = ctx, save = ctx.save, d = save.data;
    ctx.env.set('hub'); ctx.env.setShadowRange(38);
    ctx.renderer.setBloom({ strength: 0.6, radius: 0.7, threshold: 0.8 });
    world.dustColor = 0x8a7f86;
    // ground: twilight sand with rock breaking through on the steeper faces; scorched in a star around the engines
    const [mat, rockSet] = await Promise.all([assets.pbr('assets/textures/ground/sand_01', [1, 1]), assets.pbr('assets/textures/ground/rock_ground', [1, 1])]);
    const cA = new THREE.Color(0xd2c8cc), cB = new THREE.Color(0x8e8aa6), cC = new THREE.Color(0x4a587c), soot = new THREE.Color(0x2a2426), tmp = new THREE.Color();
    world.makeTerrain({ size: 420, segments: ctx.quality.ao ? 190 : ctx.quality.msaa ? 160 : 120, height: hubHeight, texRepeat: 84, material: mat, layer2: rockSet, layer2Tint: 0xb4a8b8, slope: 0.1, patches: 0.3, macro: 0.55, tex: { a: '#9a9098', b: '#ffffff', scale: 6 },
      color: (x, z, y, slope) => {
        const n = fbm(x * 0.03, z * 0.03, 3, 2); tmp.copy(cA).lerp(cB, clamp(n * 1.2 + slope * 2.5, 0, 1)).lerp(cC, clamp((Math.hypot(x, z) - 70) / 150, 0, 0.7));
        const dx = x - SHIP.x, dz = z - SHIP.z, sc = Math.hypot(dx, dz);
        if (sc < 22) { const ray = 0.5 + 0.5 * Math.sin(Math.atan2(dz, dx) * 9 + fbm(x * 0.2, z * 0.2, 2, 4) * 5); const reach = 9 + ray * 9; tmp.lerp(soot, clamp(1 - (sc - 4) / reach, 0, 0.82) * (0.55 + 0.45 * ray)); }
        return tmp; } });
    world.setBounds({ r: 52, x: 0, z: 2 });

    // ── the ship ──
    const ship = this.ship = buildShip({}); ship.object.position.set(SHIP.x, hubHeight(SHIP.x, SHIP.z), SHIP.z); scene.add(ship.object);
    ship.setParts(d.parts.length); ship.setInterior(true);
    world.addCircle(SHIP.x, SHIP.z, ship.radius + 1.3); world.addBox(SHIP.x, SHIP.z + ship.radius + 3.1, 2.4, 6.4, { top: 3, camera: false });
    this.vent = ctx.fx.emitter({ pos: new THREE.Vector3(SHIP.x + 3.2, hubHeight(SHIP.x + 3.2, SHIP.z + 2.6) + 0.5, SHIP.z + 2.6), rate: 5, color: 0xcfd8e6, speed: 0.5, up: 0.9, life: 2.6, size: 0.9, size2: 2.6, alpha: 0.13, additive: false, radius: 1.2, drag: 0.4 });
    // everything static in the hub is baked into one mesh per material
    const stat = this._static = new GeoBatch(), far = new GeoBatch();
    // ── horizon: four wrecks, one for each place the parts went ──
    this._horizon(ctx, far);
    // ── camp dressing ──
    const spots = [], grit = []; props.scatter({ count: 80, radius: 150, inner: 19, seed: 41, avoid: [{ x: 0, z: 4, r: 21 }], make: (i, x, z, r) => spots.push({ x, z, y: hubHeight(x, z), s: 0.4 + r() * (i % 9 === 0 ? 3.4 : 1.1), ry: r() * 6 }) });
    scene.add(props.rockField(spots, 0x6c6674, 3));
    for (const s of spots) if (s.s > 1.3 && Math.hypot(s.x, s.z - 2) < 54) world.addCircle(s.x, s.z, s.s * 0.8, { top: s.y + s.s });
    props.scatter({ count: ctx.quality.particles < 0.6 ? 140 : 320, radius: 62, inner: 2, seed: 7, avoid: [{ x: SHIP.x, z: SHIP.z, r: 7 }], make: (i, x, z, r) => grit.push({ x, z, y: hubHeight(x, z) - 0.03, s: 0.05 + r() * r() * 0.26, ry: r() * 6 }) });
    scene.add(props.pebbleField(grit, 0x7a7480, 1));
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.5, r = 30 + (i % 4) * 9; const t = props.strangeTree(4 + (i % 3) * 1.6, i + 3, i % 2 ? 0x5fe0d0 : 0xb48cff); const x = Math.cos(a) * r, z = Math.sin(a) * r + 2; t.position.set(x, hubHeight(x, z) - 0.1, z); stat.addObject(t); world.addCircle(x, z, 0.4, { camera: false }); }
    const fire = props.fire('campfire', ctx, { intensity: 30, distance: 20 }); fire.object.position.set(-1.5, hubHeight(-1.5, 14), 14); scene.add(fire.object); world.addCircle(-1.5, 14, 0.7, { top: 0.6, camera: false });
    const place = async (path, x, z, o = {}) => { const m = await assets.model(path, o); if (!m) return null; m.position.set(x, hubHeight(x, z) + (o.y || 0), z); m.rotation.y = o.rot || 0; stat.addObject(m, null, o.tint ?? 0x9c8e86); if (o.collide) world.addCircle(x, z, o.collide, { camera: o.collide > 1.5 }); return m; };
    const K = 'assets/models/props/camp/';
    // photographed props (assets/models/props_real, Poly Haven CC0) where the camp is seen close up; each falls back to the kit piece
    const PR = 'assets/models/props_real/';
    const real = async (file, x, z, o = {}, fallback = null) => { const m = await assets.model(PR + file, { scale: o.scale || 1, castShadow: o.cast !== false }); if (!m) return fallback ? fallback() : null; m.position.set(x, hubHeight(x, z) + (o.y || 0), z); m.rotation.y = o.rot || 0; scene.add(m); if (o.collide) world.addCircle(x, z, o.collide, { camera: false }); return m; };
    await Promise.all([
      real('stone_fire_pit.glb', -1.5, 14, { scale: 1.12, y: 0.2, rot: 0.6, cast: false }),
      // small, triangle-heavy pieces (14k each): not on Low
      ...(ctx.quality.particles < 0.6 ? [] : [
        real('lantern_01.glb', 2.6, 15.6, { scale: 1.7, rot: 1.1, cast: false }).then((m) => { if (m) { const gl = props.glow(0xffc27a, 0.7, 1.6); gl.position.set(0, 0.2, 0); m.add(gl); } }),
        real('lantern_01.glb', -5.6, 16.0, { scale: 1.7, rot: -0.4, cast: false }).then((m) => { if (m) { const gl = props.glow(0xffc27a, 0.7, 1.6); gl.position.set(0, 0.2, 0); m.add(gl); } }),
        real('vintage_spacecraft_instrument.glb', ST.work.x - 0.9, ST.work.z - 2.6, { scale: 1.5, rot: 0.9, cast: false }),
      ]),
    ]);
    await Promise.all([
      place('assets/models/vehicles/rover.glb', -15, 13, { rot: 2.3, collide: 2.6, scale: 0.8, tint: 0xffffff }),
      place(K + 'tent.glb', 11.5, 17, { scale: 3.6, rot: -2.4, collide: 1.6 }), place(K + 'tent-canvas.glb', 15.5, 12.5, { scale: 3.6, rot: -1.9, collide: 1.6 }),
      place(K + 'bedroll.glb', 1.5, 16, { scale: 3.4, rot: 0.4 }), place(K + 'bedroll.glb', -4.5, 16.6, { scale: 3.4, rot: -0.5 }),
      place(K + 'workbench.glb', ST.work.x - 2.4, ST.work.z + 1.2, { scale: 3.6, rot: 1.2, collide: 1.2 }), real('wooden_crate_02.glb', ST.work.x - 1.8, ST.work.z - 2, { scale: 1.5, rot: 0.3, collide: 0.8 }, () => place(K + 'box-large.glb', ST.work.x - 1.8, ST.work.z - 2, { scale: 3.6, rot: 0.3, collide: 0.8 })),
      real('wine_barrel_01.glb', ST.supply.x - 1.9, ST.supply.z + 0.6, { scale: 1.15, rot: 0.4, collide: 0.45 }, () => place(K + 'barrel.glb', ST.supply.x - 1.9, ST.supply.z + 0.6, { scale: 2.6, collide: 0.4 })),
      real('wine_barrel_01.glb', ST.supply.x - 2.3, ST.supply.z - 0.4, { scale: 1.15, rot: 2.1, collide: 0.45 }, () => place(K + 'barrel.glb', ST.supply.x - 2.3, ST.supply.z - 0.4, { scale: 2.6, collide: 0.4 })),
    ]);
    // ── stations ──
    this._stations(ctx, stat);
    const near = stat.build(); near.name = 'hubStatic'; scene.add(near);
    const dist = far.build({ castShadow: false, receiveShadow: false }); dist.name = 'hubHorizon'; scene.add(dist); this._static = null;
    // ── people ──
    const others = BUDDIES.filter((id) => id !== d.buddy);
    const spotsN = [{ x: ST.work.x + 1.6, z: ST.work.z + 0.4, yaw: -1.6 }, { x: -3.2, z: 15.2, yaw: 2.6 }, { x: 6.5, z: 9.6, yaw: -2.4 }];
    const order = ['dottie', 'doc', 'slim'].filter((id) => others.includes(id));
    this.npcs = {};
    for (const id of order) { const sp = id === 'dottie' ? spotsN[0] : id === 'doc' ? spotsN[1] : spotsN[2]; this.npcs[id] = await ctx.spawn.npc(id, { pos: sp, yaw: sp.yaw, talk: (a) => ctx.dialogue.bark(a, pick(CHATTER[id]), 4.2) }); }
    this.npcs.noonan = await ctx.spawn.npc('noonan', { pos: { x: 13.6, z: 14.6 }, yaw: -2.2, talk: (a) => ctx.dialogue.bark(a, pick(CHATTER.noonan), 4.6) });
    // Earhart stands at the camp until recruited into the away team; other recruits who stayed home loiter too
    if (!d.away.includes('earhart')) this.npcs.earhart = await ctx.spawn.npc('earhart', { pos: { x: 10.5, z: 13 }, yaw: -2.6, talk: () => this._earhartTalk(ctx) });
    let k = 0; for (const id of d.recruits) { if (d.away.includes(id) || id === 'earhart' || !CHARACTERS[id]) continue; const a = 0.9 + k * 0.7; this.npcs[id] = await ctx.spawn.npc(id, { pos: { x: Math.cos(a) * 9 - 1, z: Math.sin(a) * 6 + 13 }, yaw: Math.PI + a, talk: (ac) => ctx.dialogue.bark(ac, CHARACTERS[id].seat, 4.5) }); k++; }
    // TALLY hovers/trots after the Commander
    this.tallyActor = null; this.tallyBot = null;
    if (CHARACTERS.tally.model) { const t = this.tallyActor = await ctx.spawn.actor('tally', { pos: { x: 2.5, z: 7 }, name: 'TALLY', team: 'neutral', stats: { speed: 5.6 } }); t.ghost = true; t.silent = true; t.hidePlate = false; }
    else { const b = this.tallyBot = props.tallyBot(); b.object.position.set(2.5, 0, 7); scene.add(b.object); }
    await ctx.chars.preload(['vonderau', d.buddy, ...d.away]);
    ctx.setSpawn(0, 7.5, Math.PI);
    ctx.audio.preload(['step', 'swing', 'hit', 'shoot', 'pickup', 'ui_ok', 'ui_move', 'ui_open', 'ui_back', 'talk', 'tally', 'objective', 'part']);
  },

  /** Four wrecks from four eras on the horizon, each a real place you can make out from the ramp. Baked into `b`. */
  _horizon(ctx, b) {
    const { props } = ctx, PI = Math.PI, T = THREE;
    const M = (c, r = 0.9, m = 0, e = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, e));
    const lamp = (c, k = 3) => { const m = new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false }); m.color.multiplyScalar(k); return m; };
    const rockSet = groundSet('gray_rocks', 1), rustSet = groundSet('green_metal_rust', 1);
    const stone = M(0xfff0dc, 0.95, 0, rockSet.map ? { map: rockSet.map, normalMap: rockSet.normalMap } : {}); if (rockSet.map) stone.color.multiplyScalar(1.5);
    // one matte material carries most of the painted surfaces; colour rides on the vertices
    const matte = M(0xffffff, 0.92), matteDS = M(0xffffff, 0.9, 0, { side: T.DoubleSide }), tint = (m, c) => ({ m, c });
    const crimson = tint(matteDS, 0x9c1f1c), bronze = M(0xc79a3c, 0.35, 0.95), tan = tint(matte, 0xb89a6c);
    const navy = M(0x4a6c9c, 0.5, 0.55, rustSet.map ? { normalMap: rustSet.normalMap, roughnessMap: rustSet.roughnessMap } : {}), pale = tint(matte, 0xd8dce0), glass = M(0x10161c, 0.1, 0.9);
    const wood = tint(matte, 0x5a4230), thatch = tint(matte, 0x8a7448), daub = tint(matte, 0xc8bca0), sail = tint(matteDS, 0xcfc4a8);
    const warm = lamp(0xffffff, 1), alien = M(0x12262c, 0.3, 0.75), fireGlow = tint(warm, new T.Color(0xff9a40).multiplyScalar(3.2)), lanternGlow = tint(warm, new T.Color(0xffd27a).multiplyScalar(2.6)), tealGlow = this._zGlow = lamp(0x35e0c0, 2.4), blueGlow = this._f19Glow = lamp(0x9ad0ff, 3);
    // a site places pieces in its own frame; each piece sits on the dune beneath it
    const site = (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry); const put = (mat, geo, lx, ly, lz, rot = [0, 0, 0], scale = 1, color = 0xffffff) => { const wx = x + lx * c + lz * s, wz = z - lx * s + lz * c; if (mat.m) { color = color === 0xffffff ? mat.c : new T.Color(mat.c).multiply(new T.Color(color)); mat = mat.m; } b.add(mat, geo, { pos: [wx, hubHeight(wx, wz) + ly, wz], rot: [rot[0], rot[1] + ry, rot[2]], scale }, color); }; put.obj = (o, lx, ly, lz, ry2 = 0, sc = 1) => { const wx = x + lx * c + lz * s, wz = z - lx * s + lz * c; o.position.set(wx, hubHeight(wx, wz) + ly, wz); o.rotation.y = ry + ry2; o.scale.setScalar(sc); b.addObject(o, stone); }; return put; };

    // west — the Ninth Legion: a ruined colonnade, a triumphal arch, the eagle standard and campfires
    { const R = site(-150, 20, PI / 2);
      const hs = [15, 15, 6.5, 15, 15, 9, 15];
      hs.forEach((h, i) => { R.obj(props.column(h, 1.15, 0xffffff, h < 12), -24 + i * 8, -0.4, 0, i, 1); });
      for (const [i0, i1] of [[0, 1], [3, 4]]) { R(stone, new T.BoxGeometry(11.5, 1.5, 3.2), -24 + (i0 + i1) * 4, 16.4, 0); R(stone, new T.BoxGeometry(12.2, 0.6, 3.8), -24 + (i0 + i1) * 4, 17.4, 0); }
      for (let k = 0; k < 4; k++) R(stone, new T.CylinderGeometry(1.0, 1.05, 3.2, 14), -4 + k * 4.2, 0.7, 7 + (k % 2) * 2.5, [PI / 2, 0.3 + k * 0.5, 0]);
      for (const sx of [-1, 1]) R(stone, new T.BoxGeometry(3.4, 13, 4), 22 + sx * 5.2, 6.5, -12, [0, 0.25, 0]);
      R(stone, new T.TorusGeometry(5.2, 1.7, 6, 16, PI), 22, 11.5, -12, [0, 0.25, 0], [1, 1, 1.1]); R(stone, new T.BoxGeometry(15.5, 3.2, 4.6), 22, 18.3, -12, [0, 0.25, 0]); R(stone, new T.BoxGeometry(16.6, 0.7, 5.2), 22, 20.2, -12, [0, 0.25, 0]);
      // aquila standard
      R(wood, new T.CylinderGeometry(0.14, 0.18, 14, 8), 4, 7, 14); R(wood, new T.BoxGeometry(3.2, 0.16, 0.16), 4, 11.6, 14);
      R(crimson, new T.PlaneGeometry(2.8, 3.4, 3, 3), 4, 9.8, 14.05, [0.06, 0, 0]); R(bronze, new T.BoxGeometry(2.8, 0.14, 0.08), 4, 8.05, 14.1);
      for (let k = 0; k < 3; k++) R(bronze, new T.CylinderGeometry(0.42, 0.42, 0.1, 14), 4, 12.4 + k * 0.62, 14, [PI / 2, 0, 0]);
      R(bronze, new T.SphereGeometry(0.5, 10, 8), 4, 14.6, 14, [0, 0, 0], [1.1, 0.8, 0.7]); R(bronze, new T.SphereGeometry(0.24, 8, 6), 4, 15.1, 14.35);
      for (const sx of [-1, 1]) R(bronze, new T.BoxGeometry(1.5, 0.12, 0.7), 4 + sx * 0.95, 15.05, 14, [0, 0, sx * 0.55]);
      R(bronze, new T.TorusGeometry(0.55, 0.07, 6, 16), 4, 13.9, 14);
      for (let k = 0; k < 10; k++) { const tx = -22 + (k % 5) * 6.5, tz = 22 + Math.floor(k / 5) * 7; R(k % 3 ? tan : crimson, new T.ConeGeometry(2.6, 3.2, 4), tx, 1.6, tz, [0, PI / 4, 0]); }
      for (const [fx, fz] of [[-8, 18], [10, 20], [0, 9], [16, 4]]) { R(wood, new T.CylinderGeometry(0.4, 0.2, 1.2, 8), fx, 0.6, fz); R(fireGlow, new T.SphereGeometry(0.55, 8, 6), fx, 1.5, fz, [0, 0, 0], [1, 1.5, 1]); }
    }
    // east — Flight 19: five Avengers down in the dunes, tails and wings standing out of the sand, a radio mast still blinking
    { const F = site(150, -28, -PI / 2);
      const finShape = new T.Shape(); finShape.moveTo(0, 0); finShape.lineTo(3.6, 0); finShape.lineTo(2.9, 3.6); finShape.quadraticCurveTo(2.2, 4.5, 1.3, 4.2); finShape.closePath();
      const plane = (lx, lz, yaw, pitch, roll, sink) => {
        const m = new T.Matrix4().compose(new T.Vector3(), new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, roll, 'YXZ')), new T.Vector3(1, 1, 1));
        const part = (mat, geo, x, y, z, rot = [0, 0, 0], sc = [1, 1, 1], col = 0xffffff) => { const lm = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rot[0], rot[1], rot[2])), new T.Vector3(sc[0], sc[1], sc[2])); geo.applyMatrix4(lm.premultiply(m)); F(mat, geo, lx, 1.2 - sink, lz, [0, 0, 0], 1, col); };
        part(navy, new T.CylinderGeometry(1.0, 0.45, 12, 12), 0, 0, -1, [PI / 2, 0, 0], [1, 1, 1.25]);                    // fuselage (nose toward +Z)
        part(navy, new T.SphereGeometry(1.0, 12, 8), 0, 0, 5, [0, 0, 0], [1, 1.25, 1.5]);                                // cowling
        part(glass, new T.CapsuleGeometry(0.62, 3.4, 4, 8), 0, 1.0, 1.2, [PI / 2, 0, 0], [1, 1, 0.9]);                    // long greenhouse canopy
        for (const sx of [-1, 1]) { part(navy, new T.BoxGeometry(8.2, 0.34, 3.2), sx * 4.6, -0.35 + 0.35, 1.6, [0, sx * -0.06, sx * 0.1]); part(pale, new T.BoxGeometry(0.9, 0.36, 3.0), sx * 7.6, 0.33, 1.5, [0, sx * -0.06, sx * 0.1]); part(navy, new T.BoxGeometry(3.4, 0.2, 1.7), sx * 1.9, 0.5, -6.2); }
        const fin = new T.ExtrudeGeometry(finShape, { depth: 0.22, bevelEnabled: false }); fin.translate(-1.8, 0, -0.11); part(navy, fin, 0, 0.4, -6.4, [0, -PI / 2, 0]);
        part(pale, new T.BoxGeometry(0.26, 1.1, 0.5), 0, 3.4, -7.0);
        for (let k = 0; k < 3; k++) part(pale, new T.BoxGeometry(0.34, 3.0, 0.08), Math.sin(k * 2.094) * 1.5, Math.cos(k * 2.094) * 1.5, 6.3, [0, 0, -k * 2.094], [1, 1, 1], 0x8a8a8a);
      };
      plane(0, 0, 0.4, 0.05, 0.06, 1.3); plane(-17, 9, 2.2, -0.75, 0.3, 2.2); plane(15, 13, -1.0, 0.62, -0.5, 0.6); plane(-9, -17, 3.6, -1.05, 0.1, 3.4); plane(22, -11, 1.3, 0.35, 1.2, 1.2);
      F(wood, new T.CylinderGeometry(0.12, 0.2, 17, 6), 6, 8.5, 9); for (const k of [0, 1, 2]) F(wood, new T.CylinderGeometry(0.03, 0.03, 18, 4), 6 + Math.cos(k * 2.1) * 3.6, 8.3, 9 + Math.sin(k * 2.1) * 3.6, [Math.sin(k * 2.1) * -0.43, 0, Math.cos(k * 2.1) * 0.43]);
      F(blueGlow, new T.SphereGeometry(0.55, 8, 6), 6, 17.3, 9); F(fireGlow, new T.SphereGeometry(0.5, 8, 6), 3, 1.2, 4, [0, 0, 0], [1, 1.4, 1]);
      for (let k = 0; k < 4; k++) F(tan, new T.ConeGeometry(2.2, 2.6, 4), -3 + k * 4.4, 1.3, 16 + (k % 2) * 3, [0, PI / 4, 0]);
    }
    // north — Roanoke: a palisade with lanterns along it, steep thatched roofs behind, and the ship that brought them, beached
    { const O = site(46, 150, PI);
      const stake = () => { const g = new T.CylinderGeometry(0.36, 0.42, 6.2, 6); const tip = new T.ConeGeometry(0.36, 0.9, 6); tip.translate(0, 3.55, 0); const pos = new Float32Array([...g.toNonIndexed().attributes.position.array, ...tip.toNonIndexed().attributes.position.array]); const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(pos, 3)); o.computeVertexNormals(); return o; };
      for (let i = 0; i < 58; i++) { const t = i / 57, a = (t - 0.5) * 1.9, x = Math.sin(a) * 40, z = 14 - Math.cos(a) * 18; if (Math.abs(t - 0.5) < 0.045) continue; O(wood, stake(), x, 3.0 + (i % 3) * 0.25 - 0.4, z, [0, i, (i % 5 - 2) * 0.012], 1, i % 4 === 0 ? 0xc8c0b8 : 0xffffff); }
      O(wood, new T.BoxGeometry(7.4, 0.7, 0.8), 0, 6.3, -4); for (const sx of [-1, 1]) O(wood, new T.BoxGeometry(0.8, 7.4, 0.8), sx * 3.4, 3.4, -4);
      for (const [tx, tz] of [[-24, 0.5], [24, 0.5]]) { for (const [px, pz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) O(wood, new T.CylinderGeometry(0.22, 0.26, 10.5, 6), tx + px, 5.2, tz + pz); O(wood, new T.BoxGeometry(4.6, 0.3, 4.6), tx, 8.2, tz); O(wood, new T.BoxGeometry(4.6, 1.0, 0.16), tx, 8.9, tz - 2.2); O(thatch, new T.ConeGeometry(3.9, 2.8, 4), tx, 12.0, tz, [0, PI / 4, 0]); O(lanternGlow, new T.SphereGeometry(0.42, 8, 6), tx, 9.6, tz - 1.2); }
      const roof = new T.Shape(); roof.moveTo(-3.4, 0); roof.lineTo(0, 4.6); roof.lineTo(3.4, 0); roof.closePath();
      for (const [hx, hz, hr, hl] of [[-13, 12, 0.2, 8], [-2, 16, -0.15, 9], [10, 11, 0.5, 7], [17, 20, 1.2, 8], [-20, 22, 1.5, 7]]) { O(daub, new T.BoxGeometry(5.8, 3.4, hl), hx, 1.7, hz, [0, hr, 0]); const rg = new T.ExtrudeGeometry(roof, { depth: hl + 0.8, bevelEnabled: false }); rg.translate(0, 0, -(hl + 0.8) / 2); O(thatch, rg, hx, 3.4, hz, [0, hr, 0]); O(daub, new T.BoxGeometry(1.0, 2.6, 1.0), hx + Math.cos(hr) * 1.6, 6.4, hz, [0, hr, 0], 1, 0x9a8c7c); O(lanternGlow, new T.BoxGeometry(0.7, 0.9, 0.12), hx + Math.sin(hr) * (hl / 2 + 0.06), 1.9, hz + Math.cos(hr) * (hl / 2 + 0.06), [0, hr, 0]); }
      for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 1.7; if (i === 4) continue; O(lanternGlow, new T.SphereGeometry(0.36, 8, 6), Math.sin(a) * 39.4, 6.7, 13.4 - Math.cos(a) * 17.6); }
      // the galleon
      const hullPts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; hullPts.push(new T.Vector2(5.2 * Math.sin(t * PI * 0.5) ** 0.7, -6 + t * 9)); }
      const GZ = -38; const gh = new T.LatheGeometry(hullPts, 14); gh.scale(1, 1, 3.6); O(wood, gh, 6, 3.4, GZ, [0, 1.25, 0.2], 1, 0xe0c8b0);
      O(wood, new T.BoxGeometry(9.4, 3.2, 8), 6 - 13.5, 8.2, GZ + 4.6, [0, 1.25, 0.2], 1, 0xe0c8b0); O(wood, new T.BoxGeometry(8, 1.6, 5), 6 + 13, 7.2, GZ - 4.4, [0, 1.25, 0.2], 1, 0xe0c8b0);
      for (const [k, mh] of [[-0.55, 24], [0.05, 30], [0.6, 15]]) { const mx = 6 + Math.sin(1.25) * 30 * k * -1 + 0, mz = GZ + Math.cos(1.25) * 30 * k * 1; O(wood, new T.CylinderGeometry(0.3, 0.5, mh, 8), mx - mh * 0.1, 6 + mh / 2, mz, [0, 0, 0.2]); if (mh > 20) { O(wood, new T.BoxGeometry(0.4, 0.4, 13), mx - mh * 0.15, 6 + mh * 0.74, mz, [0, 1.25, 0.2]); O(sail, new T.PlaneGeometry(11, 7.5, 4, 3), mx - mh * 0.13, 6 + mh * 0.55, mz, [0, 1.25 - PI / 2, 0.16], 1, k > 0 ? 0xffffff : 0xb8b0a0); } }
    }
    // south-west — the city of Z: the ribbed spine of something vast, veined with light, and the spires around it
    { const Z = site(-104, -128, 0.7);
      const curve = new T.CatmullRomCurve3([new T.Vector3(-48, 3, 4), new T.Vector3(-30, 9, -2), new T.Vector3(-10, 13, 1), new T.Vector3(12, 12, -3), new T.Vector3(32, 7, 2), new T.Vector3(50, 1, -1)]);
      const spine = new T.TubeGeometry(curve, 40, 1.7, 8, false); Z(alien, spine, 0, 0, 0);
      const vein = new T.TubeGeometry(curve, 40, 0.34, 5, false); vein.translate(0, 1.6, 0); Z(tealGlow, vein, 0, 0, 0);
      for (let i = 0; i < 11; i++) {
        const t = 0.06 + i / 10 * 0.88, p = curve.getPoint(t), tan = curve.getTangent(t), r = 9 + 12 * Math.sin(t * PI) ** 0.8, yaw = Math.atan2(tan.x, tan.z);
        for (const sx of [-1, 1]) {
          const rib = new T.TorusGeometry(r, 0.85 - i * 0.02, 6, 22, PI * 0.556); rib.translate(r * 0.174, -r * 0.985, 0); if (sx < 0) rib.rotateY(PI);
          Z(alien, rib, p.x, p.y - 0.4, p.z, [0, yaw + sx * 0.1, 0]);
          const v = new T.TorusGeometry(r + 0.82, 0.17, 4, 22, PI * 0.5); v.rotateZ(PI * 0.03); v.translate(r * 0.174, -r * 0.985, 0); if (sx < 0) v.rotateY(PI);
          Z(tealGlow, v, p.x, p.y - 0.4, p.z, [0, yaw + sx * 0.1, 0]);
        }
        Z(tealGlow, new T.OctahedronGeometry(0.7), p.x, p.y + 2.6, p.z);
      }
      Z(alien, new T.IcosahedronGeometry(9, 1), 56, 3, -2, [0.3, 0.2, 0], [1.2, 0.8, 0.9]); Z(tealGlow, new T.TorusGeometry(4.4, 0.3, 5, 24), 62.5, 4.5, -2.6, [0.1, PI / 2 + 0.15, 0], [1, 0.45, 1]);
      for (let i = 0; i < 9; i++) { const a = i * 2.39, rr = 26 + (i % 4) * 9, h = 20 + (i * 7 % 5) * 7; Z(alien, new T.ConeGeometry(1.6 + (i % 3) * 0.6, h, 5), Math.cos(a) * rr * 1.5, h / 2 - 2, Math.sin(a) * rr * 0.7 - 16, [(i % 3 - 1) * 0.07, i, (i % 2 ? 1 : -1) * 0.06]); Z(tealGlow, new T.OctahedronGeometry(0.9), Math.cos(a) * rr * 1.5, h - 1.6, Math.sin(a) * rr * 0.7 - 16); }
    }
  },

  _stations(ctx, stat) {
    const { world, scene, props, game } = ctx; const self = this, T = THREE;
    const beams = new GeoBatch(), beamMat = props.beacon(0xffffff, 1).material; beamMat.color.set(0xffffff); beamMat.opacity = 0.2;
    const beam = (x, y, z, h, color) => { const g = new T.CylinderGeometry(0.12, 0.3, h, 12, 1, true); beams.add(beamMat, g, { pos: [x, y + h / 2, z] }, color); };
    const stand = (key, label, color, title, open) => {
      const c = props.consoleStand(color, label); const p = ST[key]; c.position.set(p.x, hubHeight(p.x, p.z), p.z); c.lookAt(0, c.position.y, 8); world.addCircle(p.x, p.z, 0.5, { top: 1.3, camera: false });
      const base = c.getObjectByName('static'); if (base) { c.updateMatrixWorld(true); stat.addObject(base); c.remove(base); }
      scene.add(c); beam(p.x, hubHeight(p.x, p.z), p.z, 9, color);
      return world.addInteractable({ pos: { x: p.x, y: 0, z: p.z }, radius: 2.7, label: title, marker: true, markerColor: color, onUse: () => open() });
    };
    // map table: a round steel table with a glowing relief of the shore and a pin for each expedition
    const p = ST.map, y0 = hubHeight(p.x, p.z), dark = new T.MeshStandardMaterial({ color: 0x1c2530, roughness: 0.4, metalness: 0.7 }), steel = new T.MeshStandardMaterial({ color: 0x8f99a3, roughness: 0.3, metalness: 0.9 });
    stat.add(dark, new T.CylinderGeometry(1.35, 1.35, 0.1, 32), { pos: [p.x, y0 + 0.95, p.z] }); stat.add(steel, new T.TorusGeometry(1.35, 0.045, 8, 32), { pos: [p.x, y0 + 1.0, p.z], rot: [Math.PI / 2, 0, 0] });
    stat.add(steel, new T.CylinderGeometry(0.2, 0.5, 0.95, 14), { pos: [p.x, y0 + 0.47, p.z] }); stat.add(dark, new T.CylinderGeometry(0.62, 0.7, 0.07, 18), { pos: [p.x, y0 + 0.035, p.z] });
    // the relief: a small height map of the real terrain, lit from inside
    const rel = new T.CircleGeometry(1.2, 40, 0, Math.PI * 2); rel.rotateX(-Math.PI / 2); { const rp = rel.attributes.position, col = new Float32Array(rp.count * 3); for (let i = 0; i < rp.count; i++) { const h = hubHeight(rp.getX(i) * 150, rp.getZ(i) * 150); rp.setY(i, clamp(h * 0.012, -0.03, 0.2)); const k = clamp(0.35 + h * 0.06, 0.18, 1); col[i * 3] = 0.37 * k; col[i * 3 + 1] = 0.88 * k; col[i * 3 + 2] = 0.82 * k; } rel.setAttribute('color', new T.BufferAttribute(col, 3)); }
    const holo = new T.Mesh(rel, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, blending: T.AdditiveBlending, depthWrite: false, wireframe: false })); holo.position.set(p.x, y0 + 1.04, p.z); scene.add(holo);
    const pins = []; REGION_ORDER.forEach((id, i) => { const a = [Math.PI, 0, -Math.PI / 2, 2.4][i]; const pin = new T.Mesh(new T.ConeGeometry(0.09, 0.34, 6), new T.MeshBasicMaterial({ color: 0xffb454, toneMapped: false })); pin.position.set(p.x + Math.cos(a) * 0.85, y0 + 1.3, p.z - Math.sin(a) * 0.85); pin.rotation.x = Math.PI; scene.add(pin); pins.push(pin); });
    this.pins = pins; this._pinY = y0 + 1.3; world.addCircle(p.x, p.z, 1.4, { top: 1.2, camera: false });
    const ml = new T.PointLight(0x5fe0d0, 7, 8, 2); ml.position.set(p.x, y0 + 2, p.z); scene.add(ml);
    beam(p.x, y0 + 1, p.z, 10, 0x5fe0d0);
    this.iMap = world.addInteractable({ pos: { x: p.x, y: 0, z: p.z }, radius: 3.1, label: 'Map table — choose an expedition', onUse: () => self.openMap(ctx) });
    this.iWork = stand('work', 'Workshop', 0xffb454, 'Workshop — upgrades', () => self.openWorkshop(ctx));
    this.iSupply = stand('supply', 'Supplies', 0x9be07a, 'Supplies — power & rations', () => self.openSupplies(ctx));
    this.iRoster = stand('roster', 'Roster', 0xb48cff, 'Roster — crew & recruits', () => self.openRoster(ctx));
    this.iLaunch = stand('launch', 'Launch', 0xff6a5a, 'Launch console', () => self.openLaunch(ctx));
    const bm = beams.build({ castShadow: false, receiveShadow: false }); bm.children.forEach((m) => { m.renderOrder = 15; }); scene.add(bm);
    void game;
  },

  // ------------------------------------------------------------------ start
  async start(ctx) {
    const d = ctx.save.data, g = ctx.game;
    ctx.music('hub');
    this.amb = ctx.audio.play('amb:wind', { loop: true, volume: 0.35, fadeIn: 2 });
    const white = g._whiteOut; g._whiteOut = false;
    if (!d.flags.introDone) { await this._intro(ctx, white); }
    else {
      g.dom.fade.style.background = '#000'; g.dom.fade.style.opacity = 0;
      ctx.titleCard('The landing site', 'The Shore of the Lost', `${d.parts.length} of 4 parts fitted`);
      await this._arrival(ctx);
    }
    this._objective(ctx);
  },

  _objective(ctx) {
    const d = ctx.save.data;
    if (d.parts.length >= 4) ctx.objectives.set('Go home', ['Use the launch console by the ramp', 'Choose who takes the two spare seats'], 'The ship is whole');
    else ctx.objectives.set('Repair the ship', PART_ORDER.map((id) => ({ text: `${PARTS[id].name} — ${REGIONS[PARTS[id].region].name}`, done: d.parts.includes(id) })), 'Four parts are missing');
  },

  async _arrival(ctx) {
    const d = ctx.save.data, p = ctx.params || {};
    if (p.part && PARTS[p.part]) {
      await ctx.wait(1.2);
      const n = d.parts.length; this.ship.setParts(n); const ring = this.ship.partRings[n - 1];
      if (ring) { const wp = ring.getWorldPosition(new THREE.Vector3()); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; ctx.fx.glow(new THREE.Vector3(wp.x + Math.cos(a) * 4.4, wp.y, wp.z + Math.sin(a) * 4.4), 0xffb454, 6); } }
      ctx.audio.sfx('power'); ctx.toast(`<b>${esc(PARTS[p.part].name)}</b> fitted — ${n} of 4`);
      const lines = [
        [{ who: 'dottie', text: `${PARTS[p.part].name} is in. Marguerite says thank you. Well — she hummed. I am counting it.` }, { who: 'tally', text: `That is ${n} of four. I have updated the ship. I have also updated the tally, for unrelated reasons.` }],
        [{ who: 'tally', text: `${PARTS[p.part].name} fitted. ${4 - n} to go.` }, { who: 'slim', text: 'And the crowd goes wild. You hear that? That is the sound of a crowd going wild.' }, { who: 'vonderau', text: 'That is the wind, Slim.' }],
        [{ who: 'doc', text: `I have wiped down the ${PARTS[p.part].name}. Twice. It had been somewhere.` }, { who: 'vonderau', text: 'Good work, everyone. Rest up — we go again soon.' }],
      ];
      await ctx.dialogue.say(n >= 4 ? [{ who: 'tally', text: 'All four components are fitted. The ship can fly. I would like that sentence on the record, as I did not expect to say it.' }, { who: 'vonderau', text: 'Then we are going home. TALLY — how many seats?' }, { who: 'tally', text: 'Two spare, Commander. The same two as before. The launch console by the ramp is live when you have decided who gets them.' }] : lines[(n - 1) % lines.length]);
      if (n === 2 && !d.flags.twistTold) { d.flags.twistTold = true; await this._twist(ctx); }
    }
    if (p.recruited && p.recruited.length) for (const id of p.recruited) if (CHARACTERS[id]) ctx.toast(`<b>${esc(CHARACTERS[id].name)}</b> has joined you`);
    if (d.power < 25) ctx.tally.hint('Ship power is low. Install a <b>power cell</b> at the supplies console. Nothing bad happens if you do not. It is simply embarrassing.');
  },

  async _twist(ctx) {
    await ctx.dialogue.say([
      { who: 'earhart', text: 'Commander. A word, now you have half an engine. I promised you a catch.' },
      { who: 'earhart', text: 'Nobody ages here. But the ones who tried the old ways out — rafts, balloons — we watched what happened at the edge. *Time catches up.* All of it, all at once.' },
      { who: 'doc', text: 'That is... medically, that is the worst thing I have ever heard, and I once read a cruise-ship kitchen inspection.' },
      { who: 'earhart', text: 'Your ship may carry us through it. It may not. So when you offer someone a seat — let them think it over. It is their choice. Mine too.' },
      { who: 'vonderau', text: 'Understood. Nobody gets on that ship who has not chosen to.' },
    ]);
  },

  async _earhartTalk(ctx) {
    const d = ctx.save.data;
    const r = await ctx.dialogue.say([{ who: 'earhart', text: 'What can I tell you, Commander?', choices: [{ text: 'Where should we go first?', value: 'where' }, { text: 'Tell me about this place.', value: 'place' }, { text: d.away.includes('earhart') ? 'Stay here and rest.' : 'Come with us.', value: 'join' }, { text: 'Nothing for now.', value: 'bye' }] }]);
    if (r === 'where') await ctx.dialogue.say([{ who: 'earhart', text: 'The Legion, to the west. They are loud and proud and honest — you will know where you stand. Leave the old city for last. It rearranges people.' }]);
    if (r === 'place') await ctx.dialogue.say([{ who: 'earhart', text: 'It is a shore. Whatever the dark swallows, washes up. I have seen a Viking longboat, a mail plane and a great many left socks.' }, { who: 'earhart', text: 'You stop counting days when the days stop counting you. Fred still keeps a log. It is a very long log.' }]);
    if (r === 'join') await ctx.dialogue.say([{ who: 'earhart', text: 'Put me on the roster board and I am yours. I have not had a proper flight plan in eighty years.' }]);
  },

  // ------------------------------------------------------------------ intro
  async _intro(ctx, white) {
    const g = ctx.game, d = ctx.save.data, party = ctx.party, p1 = party.p1, fade = g.dom.fade;
    const crew = [p1, party.buddy, ...Object.entries(this.npcs).filter(([id]) => CREW.includes(id)).map(([, a]) => a)];
    // everyone starts flat on the sand outside the ship
    const lay = [{ x: 0, z: 6.5 }, { x: 2.6, z: 8.2 }, { x: -2.8, z: 8.6 }, { x: 0.6, z: 10.6 }];
    crew.forEach((a, i) => { a.setPos(lay[i].x, lay[i].z, Math.PI + (i - 1.5) * 0.5); a.emote('death'); a.visual.update(2, 0); });
    const tally = this.tallyActor; if (tally) tally.setPos(1.4, 4.2, 0.2);
    await ctx.cutscene(async () => {
      ctx.cam.cut({ x: 2.2, y: 0.7, z: 12.5 }, { x: 0, y: 12, z: SHIP.z }, 58);
      if (!white) { fade.style.transitionDuration = '0ms'; fade.style.background = '#fff'; fade.style.opacity = 1; }
      await ctx.wait(0.4);
      fade.style.transitionDuration = '3200ms'; fade.style.opacity = 0;
      ctx.cam.moveTo({ x: 3.4, y: 1.5, z: 13.5 }, { x: 0, y: 6.5, z: SHIP.z }, 5);
      await ctx.wait(3.4); fade.style.background = '#000';
      ctx.titleCard('Somewhere else', 'The Shore of the Lost', 'Time: unclear');
      await ctx.wait(1.6);
      // wake up one by one
      for (const a of crew) { a.emote(a.visual.has && a.visual.has('WakeUp') ? 'WakeUp' : 'idle', 1.5); await ctx.wait(0.35); }
      await ctx.wait(1.3);
      ctx.cam.moveTo({ x: 4.6, y: 2.0, z: 12.6 }, { x: 0, y: 1.4, z: 7.6 }, 2.2);
      crew.forEach((a) => { a.clearEmote(); a.faceTo({ x: 1.4, z: 4.2 }); });
      await ctx.dialogue.say([
        { who: 'tally', text: 'Good morning. You have been unconscious for either nine minutes or four hundred years. My clock is being unhelpful.' },
        { who: 'vonderau', text: 'TALLY. Status.' },
        { who: 'tally', text: 'The ship is upright. The crew is outside it. One of those is correct.' },
        { who: 'slim', text: 'And *that*, folks, is a textbook landing. Ship is vertical, crew is horizontal, pilot is magnificent.' },
        { who: 'vonderau', text: 'Slim. We were thrown out of the airlock.' },
        { who: 'slim', text: 'Thrown *clear*, Commander. There is a difference. Ask anybody I have landed.' },
        { who: 'dottie', text: 'Nobody talk to Marguerite for a minute. She has had a day.' },
        { who: 'vonderau', text: 'Who is Marguerite?' },
        { who: 'dottie', text: 'The *ship*, Commander. We have been over this.' },
        { who: 'doc', text: 'Nobody breathe! I have not tested the air.' },
        { who: 'vonderau', text: 'Doc, you have been breathing it for nine minutes.' },
        { who: 'doc', text: '...Then I would like it noted that I objected.' },
        { who: 'tally', text: 'Noted. Updating the tally of near-disasters per crew member. Slim: four. Dottie: one. Doctor: zero. Commander: zero.' },
        { who: 'slim', text: 'Four! Leading the league. You hear that, Doc?' },
        { who: 'tally', text: 'Damage report. Four components are missing: the *Flux Coil*, the *Nav Gyro*, the *Coolant Heart* and the *Singularity Core*. They did not burn up. They were... collected.' },
        { who: 'vonderau', text: 'Collected. By whom?' },
      ], { lock: false });
      // Earhart walks up
      let am = this.npcs.earhart; if (!am) am = this.npcs.earhart = await ctx.spawn.npc('earhart', { pos: { x: 10.5, z: 13 }, yaw: -2.6, talk: () => this._earhartTalk(ctx) });
      am.setPos(13, 15, -2.3); am.controller = new PathAI([{ x: 4.2, z: 9.6 }], { run: false, face: p1.pos });
      ctx.cam.moveTo({ x: -3.6, y: 1.9, z: 4.6 }, { x: 4.5, y: 1.4, z: 10.5 }, 2.6);
      await ctx.wait(0.4);
      await ctx.dialogue.say([{ who: 'earhart', text: 'By the neighbours, I expect. They take anything shiny. Do not hold it against them — nothing new has washed up in a good while.' }], { lock: false });
      crew.forEach((a) => a.faceTo(am.pos));
      await ctx.wait(1.6);
      ctx.cam.moveTo({ x: 0.2, y: 1.8, z: 4.2 }, { x: 3.4, y: 1.45, z: 9.4 }, 1.6);
      await ctx.dialogue.say([
        { who: 'vonderau', text: 'Ma\u2019am. Commander Vonderau. And you are—' },
        { who: 'earhart', text: 'Amelia. I came down about two miles that way in an Electra. Nineteen thirty-seven. Fred is still cross about the landing.' },
        { who: 'slim', text: 'Amelia *Earhart*? Commander, that is— she is— I had a *poster*—' },
        { who: 'doc', text: 'That is not possible. She would be well over a hundred and—' },
        { who: 'earhart', text: 'Nobody gets older here, Doctor. Time does not pass. Go on — look at your watch.' },
        { who: 'tally', text: 'This explains my clock. I withdraw my complaint.' },
        { who: 'earhart', text: 'Everything the dark ever swallowed ends up on this shore. Ships. Aeroplanes. A whole Roman legion, very set in their ways. And nobody — not one — has ever got home.' },
        { who: 'vonderau', text: 'We intend to be the first.' },
        { who: 'earhart', text: 'Then you will want your four pieces back. The *Legion* has one. Some Navy fliers have another — good boys, hopelessly lost. The *colony* folk keep the third. And the fourth is in the old city, where I do not go.' },
      ], { lock: false });
      const r = await ctx.dialogue.say([{ who: 'earhart', text: 'Well, Commander?', choices: [{ text: 'Will you help us?', value: 'help' }, { text: 'Why has nobody left before?', value: 'why' }] }], { lock: false });
      if (r === 'why') await ctx.dialogue.say([{ who: 'earhart', text: 'No ship that could. Until this morning. ...And there is a catch. I will tell you when you have a working engine. No sense borrowing trouble.' }, { who: 'vonderau', text: 'Fair enough. Will you help us?' }], { lock: false });
      await ctx.dialogue.say([
        { who: 'earhart', text: 'I have waited eighty-odd years for somebody to land something that still flies. Try and stop me.' },
        { who: 'tally', text: 'There are two spare seats aboard. I mention it now so that nobody is surprised later.' },
      ], { lock: false });
    });
    ctx.save.addRecruit('earhart'); d.flags.introDone = true; ctx.save.commit();
    ctx.toast('<b>Amelia Earhart</b> has joined you');
    this.npcs.earhart.controller = new PathAI([{ x: 10.5, z: 13 }], { face: { x: 0, z: 8 } });
    // back on their feet and to their posts
    for (const [id, a] of Object.entries(this.npcs)) if (CREW.includes(id)) { const sp = id === 'dottie' ? { x: ST.work.x + 1.6, z: ST.work.z + 0.4 } : id === 'doc' ? { x: -3.2, z: 15.2 } : { x: 6.5, z: 9.6 }; a.controller = new PathAI([sp], { face: { x: 0, z: 8 } }); }
    const want = await ctx.dialogue.say([{ who: 'tally', text: 'Before anyone is allowed near a Roman: a brief competency check. Commander?', choices: [{ text: 'Run me through the controls.', value: true }, { text: 'Skip it — I know what I am doing.', value: false }] }]);
    if (want) await this._tutorial(ctx);
    else await ctx.dialogue.say([{ who: 'tally', text: 'Confidence. I have a column for that as well. The *map table* is the glowing one — choose an expedition when you are ready.' }]);
    d.flags.tutorialDone = true; ctx.save.commit();
  },

  async _tutorial(ctx) {
    const g = ctx.game, p1 = ctx.p1, k = (b, cls = '') => `<span class="kbd ${cls}">${g.input.glyph(b)}</span>`, dev = g.input.lastDevice;
    const moveKey = dev === 'kb' ? '<span class="kbd">WASD</span>' : dev === 'touch' ? 'the <b>left side</b> of the screen' : 'the <b>left stick</b>';
    const lookKey = dev === 'kb' ? 'the <b>mouse</b> (click the game first) or arrow keys' : dev === 'touch' ? 'a drag on the <b>right side</b>' : 'the <b>right stick</b>';
    ctx.objectives.set('TALLY\u2019s competency check', ['Walk to the marker', 'Look around', 'Jump', 'Dodge roll', 'Smash the crate', 'Shoot the practice target', 'Use your ability', 'Open the map table'], 'Tutorial');
    const until = (test) => new Promise((res) => { const off = ctx.onUpdate(() => { if (test()) { off(); res(); } }); });
    const step = async (i, hint, test, setup) => { ctx.tally.hint(hint, { secs: 14 }); if (setup) await setup(); await until(test); g.hud._tallyT = Math.min(g.hud._tallyT, 0.01); ctx.objectives.done(i); await ctx.wait(0.45); };
    // 1 move
    const mark = ctx.props.beacon(0xffb454, 7); mark.position.set(-4, 3.5, 3); ctx.scene.add(mark);
    await step(0, `Move with ${moveKey}. Walk to the amber marker.`, () => dist2D(p1.pos, { x: -4, z: 3 }) < 1.8);
    ctx.scene.remove(mark);
    // 2 look
    let look = 0; const offL = ctx.onUpdate((dt) => { const l = g.input.players[0].look; look += (Math.abs(l.x) + Math.abs(l.y)) * (g.input.players[0].lookIsDelta ? 1 : dt); });
    await step(1, `Look around with ${lookKey}. Leave it alone and the camera swings behind you by itself.`, () => look > 0.9); offL();
    // 3 jump, 4 dodge
    await step(2, `${k('a', 'a')} jumps.`, () => !p1.grounded);
    await step(3, `${k('b', 'b')} is a dodge roll. Nothing can hurt you mid-roll. Roll <b>through</b> attacks when an enemy flashes red.`, () => p1.t.dodge > 0);
    // Things to hit are put in front of the camera, never behind the player, and the camera is turned to them.
    const ahead = (d, side = 0) => { const y = ctx.cam.yaw, fx = -Math.sin(y), fz = -Math.cos(y); return { x: p1.pos.x + fx * d + Math.cos(y) * side, z: p1.pos.z + fz * d - Math.sin(y) * side }; };
    // 5 melee a crate
    let broken = false; await step(4, `${k('x', 'x')} is a melee swing. It needs no ammunition. Demonstrate on that crate — Dottie says it is not one of the named ones.`, () => broken, () => { const c = ahead(3.2, -0.8); ctx.spawn.crate(c, { hp: 30, onBreak: () => { broken = true; }, loot: [{ kind: 'scrap' }, { kind: 'ammo' }] }); ctx.fx.dust(new THREE.Vector3(c.x, ctx.world.heightAt(c.x, c.z) + 0.3, c.z)); });
    // 6 shoot a target
    // (the sidearm cannot run dry during the lesson: a learner who sprays the whole magazine at the sky is not stuck)
    let shot = false; const offAmmo = ctx.onUpdate(() => { if (ctx.inventory.ammo < 4) ctx.inventory.add('ammo', 10); });
    await step(5, `${k('rt')} fires your sidearm and uses <b>ammo</b>. Hold ${k('lt')} to aim. Shoot the practice drone.`, () => shot, async () => { const at = ahead(8.5, 1.2); const t = await ctx.spawn.enemy('echo', { pos: at, name: 'Practice target', hp: 30, passive: true, ai: { wander: 0 }, loot: [{ kind: 'ammo', amount: 8 }], onDeath: () => { shot = true; } }); t.stats.speed = 0; ctx.fx.glow(t.chest, 0x35ffd0, 20); ctx.cam.faceDirection(at.x - p1.pos.x, at.z - p1.pos.z); });
    offAmmo();
    // 7 ability
    await step(6, `${k('rb')} is your crew ability. Yours is <b>Rally</b>: everyone nearby hits harder and catches their breath. It recharges.`, () => p1.t.ability > 0);
    // 8 interact
    this._tutMap = false; await step(7, `${k('y', 'y')} talks and interacts. Walk to the glowing <b>map table</b> and open it.`, () => this._tutMap);
    await ctx.dialogue.say([{ who: 'tally', text: 'Competent. Barely. I have logged it. One more thing: *LB* calls on a recruit — Miss Earhart, for instance — and the *workshop*, *supplies* and *roster* consoles are around the camp.' }, { who: 'tally', text: 'I will be nearby. I am always nearby. It is in my name. It is not in my name.' }]);
  },

  // ------------------------------------------------------------------ station panels
  openMap(ctx) {
    this._tutMap = true;
    const g = ctx.game, d = ctx.save.data;
    g.panels.open({ title: 'Map table', kicker: 'Choose an expedition', resHeader: true, footer: 'Each expedition spends a little ship power and one meal',
      build: (c, panel) => {
        const grid = el('div', 'grid');
        const card = (id, r) => { const done = d.regionsDone.includes(id); const b = el('button', 'card' + (done ? ' done' : '')); b.type = 'button'; b.dataset.nav = ''; b.dataset.id = id;
          b.innerHTML = `<div class="swatch" style="--sw:${r.sw}"></div><div class="era">${esc(r.era)}</div><h3>${esc(r.name)}</h3><p>${esc(r.blurb)}</p><div class="tag"><span>${esc(r.twist)}</span><span>${done ? '✓ ' : ''}${r.part ? esc(PARTS[r.part].name) : ''}</span></div>`;
          b.addEventListener('click', async () => { if (await g.panels.confirm(r.name, `${esc(r.blurb)}<br><br><b>TALLY:</b> ${esc(r.tip)}.` + (done ? '<br><br>You already hold this part; you can go back for loot.' : ''), 'Set out')) { g.panels.closeAll(); g.state = 'play'; g.startRegion(id); } });
          grid.appendChild(b); };
        for (const id of REGION_ORDER) card(id, REGIONS[id]);
        c.appendChild(grid);
      } });
  },

  openWorkshop(ctx) {
    const g = ctx.game, inv = ctx.inventory, save = ctx.save;
    g.panels.open({ title: 'Workshop', kicker: 'Dottie\u2019s bench — spend scrap on upgrades', resHeader: true, footer: 'Scrap comes from crates and fallen Echoes',
      build: (c, panel) => {
        const grid = el('div', 'grid');
        for (const id in UPGRADES) {
          const u = UPGRADES[id], lvl = save.upgrade(id), maxed = lvl >= u.max, cost = maxed ? 0 : u.cost[lvl], can = !maxed && inv.scrap >= cost;
          const b = el('button', 'card' + (maxed ? ' done' : '')); b.type = 'button'; b.dataset.nav = ''; b.dataset.id = id;
          b.innerHTML = `<div class="era">Level ${lvl} / ${u.max}</div><h3>${esc(u.name)}</h3><p>${esc(u.desc)}</p><div class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('')}</div><div class="tag"><span>${maxed ? 'Fully upgraded' : can ? 'Build' : 'Not enough scrap'}</span><span>${maxed ? '' : `<i class="ico scrap"></i> ${cost}`}</span></div>`;
          b.addEventListener('click', () => { if (!can) { g.audio.sfx('deny'); return; } inv.spend('scrap', cost); save.data.upgrades[id] = lvl + 1; save.commit(); g.audio.sfx('deploy'); this._applyUpgrades(ctx); panel.refresh(`[data-id="${id}"]`); if (this.npcs.dottie) ctx.dialogue.bark(this.npcs.dottie, pick(['Lovely. I shall call it Winifred.', 'There. Do not tell the old one it was replaced.', 'Built. It has a name now, so be nice.']), 3); });
          grid.appendChild(b);
        }
        c.appendChild(grid);
      } });
  },
  _applyUpgrades(ctx) { const g = ctx.game, s = ctx.save, w = ctx.world; w.playerDamageMul = 1 + s.upgrade('damage') * 0.15; w.abilityCdMul = 1 - s.upgrade('cooldown') * 0.12; for (const a of g.party.all()) { const base = (CHARACTERS[a.charId].stats.maxHp || 100) + s.upgrade('health') * 20; a.maxHp = a.stats.maxHp = base; a.hp = base; } },

  openSupplies(ctx) {
    const g = ctx.game, inv = ctx.inventory, save = ctx.save, d = save.data, diff = DIFFICULTY[d.difficulty];
    g.panels.open({ title: 'Supplies', kicker: 'Ship power & rations', resHeader: true, narrow: false,
      build: (c, panel) => {
        const pm = save.powerMax, drain = Math.round(12 * diff.drain * (1 - save.upgrade('power') * 0.25));
        c.innerHTML = `<div class="two"><div><h4 class="sec">Ship power — ${Math.round(d.power)} / ${pm}</h4><div class="meter"><i style="width:${clamp(d.power / pm, 0, 1) * 100}%"></i></div>
          <p class="note" style="margin-top:.8em">Each expedition draws about <b>${drain}</b>. Above 25 the fabricator tops your sidearm up to <b>16 rounds</b> before you leave; below that, only 8.${diff.id === 'easy' ? ' <b>On Easy you always leave with 24.</b>' : ''}</p><div class="stack a"></div></div>
          <div><h4 class="sec">Rations — ${inv.ration}</h4><div class="meter g"><i style="width:${clamp(inv.ration / 12, 0, 1) * 100}%"></i></div>
          <p class="note" style="margin-top:.8em">The crew eats before each expedition. <b>Fed crews get +10% health.</b>${diff.id === 'easy' ? ' On Easy an empty larder costs nothing.' : ' Hungry crews lose 10%.'} In the field, <span class="kbd">${g.input.glyph('dup')}</span> eats a ration to heal.</p><div class="stack b"></div></div></div>
          <p class="note" style="margin-top:1em"><b>TALLY:</b> Nothing here will stop you flying. Running out is not fatal. It is merely the kind of thing I write down.</p>`;
        c.querySelector('.a').appendChild(button({ id: 'cell', label: 'Install a power cell', sub: `+30 power · you have ${inv.cell}`, disabled: inv.cell < 1 || d.power >= pm, onClick: () => { if (!inv.spend('cell', 1)) return; d.power = Math.min(pm, d.power + 30); save.commit(); g.audio.sfx('power'); panel.refresh('[data-id="cell"]'); } }));
        c.querySelector('.b').appendChild(button({ id: 'trade', label: 'Trade 3 scrap for 2 rations', sub: 'Noonan knows a man with a garden', disabled: inv.scrap < 3, onClick: () => { if (!inv.spend('scrap', 3)) return; inv.add('ration', 2); save.commit(); g.audio.sfx('pickup'); panel.refresh('[data-id="trade"]'); } }));
      } });
  },

  openRoster(ctx) {
    const g = ctx.game, save = ctx.save, d = save.data; let dirty = false;
    g.panels.open({ title: 'Roster', kicker: 'Who goes with the Commander', footer: 'One crewmate (computer, or player two) and up to two of the lost',
      onClose: () => { if (dirty) { save.commit(); g.goHub({}); } },
      build: (c, panel) => {
        let h = `<h4 class="sec">Crewmate at your side${g.party.p2Human ? ' — player two is playing' : ' — played by the computer'}</h4><div class="grid a"></div><h4 class="sec">The lost — choose up to two to travel with you</h4><div class="grid b"></div>`;
        if (!d.recruits.length) h += '<p class="note">Nobody has joined you yet.</p>';
        h += `<h4 class="sec">TALLY\u2019s running count of near-disasters</h4><p class="note">${CREW.map((id) => `${esc(CHARACTERS[id].short)} <b>${d.tally[id] || 0}</b>`).join(' &nbsp;·&nbsp; ')}</p>`;
        c.innerHTML = h; const A = c.querySelector('.a'), B = c.querySelector('.b');
        for (const id of BUDDIES) { const ch = CHARACTERS[id], ab = ABILITY_INFO[ch.ability], on = d.buddy === id; const b = el('button', 'card' + (on ? ' done' : '')); b.type = 'button'; b.dataset.nav = ''; b.dataset.id = id;
          b.innerHTML = `<div class="row" style="border:0;padding:0"><div class="face" data-face="${id}"></div><div><div class="era">${esc(ch.role)}</div><h3>${esc(ch.short)}</h3></div></div><p>${esc(ab.name)} — ${esc(ab.desc)}</p><div class="tag"><span>${on ? '✓ With you' : 'Select'}</span><span>HP ${ch.stats.maxHp}</span></div>`;
          b.addEventListener('click', () => { if (on) return; d.buddy = id; dirty = true; panel.refresh(`[data-id="${id}"]`); }); A.appendChild(b); }
        for (const id of d.recruits) { const ch = CHARACTERS[id]; if (!ch) continue; const sk = SKILL_INFO[ch.skill], on = d.away.includes(id); const b = el('button', 'card' + (on ? ' done' : '')); b.type = 'button'; b.dataset.nav = ''; b.dataset.id = id;
          b.innerHTML = `<div class="row" style="border:0;padding:0"><div class="face" data-face="${id}"></div><div><div class="era">${esc(ch.title)}</div><h3>${esc(ch.short)}</h3></div></div><p>${esc(sk.name)} — ${esc(sk.desc)}</p><div class="tag"><span>${on ? '✓ Travelling with you' : d.away.length >= 2 ? 'Team is full' : 'Bring along'}</span></div>`;
          b.addEventListener('click', () => { if (on) d.away = d.away.filter((x) => x !== id); else if (d.away.length < 2) d.away.push(id); else { g.audio.sfx('deny'); return; } dirty = true; panel.refresh(`[data-id="${id}"]`); }); B.appendChild(b); }
        g.panels.faces(c);
      } });
  },

  openLaunch(ctx) {
    const g = ctx.game, d = ctx.save.data, n = d.parts.length, ready = n >= 4; const seats = [];
    g.panels.open({ title: 'Launch console', kicker: ready ? 'All systems fitted' : `${n} of 4 parts fitted`,
      build: (c, panel) => {
        let h = `<div class="shipparts">${PART_ORDER.map((id) => `<div class="${d.parts.includes(id) ? 'on' : ''}"><b>${PARTS[id].glyph}</b>${esc(PARTS[id].name)}<br><span style="opacity:.7">${d.parts.includes(id) ? 'Fitted' : esc(REGIONS[PARTS[id].region].name)}</span></div>`).join('')}</div>`;
        if (!ready) { h += `<p class="note" style="margin-top:1.2em"><b>TALLY:</b> The ship will not fly with ${4 - n} component${4 - n === 1 ? '' : 's'} missing. I have run the numbers. I ran them again in case they had improved. Use the <b>map table</b>.</p>`; c.innerHTML = h; return; }
        const max = Math.min(2, d.recruits.length);
        h += `<h4 class="sec">Two spare seats — choose who comes home (${seats.length} of ${max})</h4><p class="note" style="margin:0 0 .8em">Once the ship leaves this shore, time catches up with whoever is aboard. Everyone here knows it. Whoever you ask has already decided to say yes.</p><div class="grid s"></div><div class="stack" style="margin-top:1em"></div>`;
        c.innerHTML = h; const S = c.querySelector('.s');
        for (const id of d.recruits) { const ch = CHARACTERS[id]; if (!ch) continue; const on = seats.includes(id); const b = el('button', 'card' + (on ? ' done' : '')); b.type = 'button'; b.dataset.nav = ''; b.dataset.id = id;
          b.innerHTML = `<div class="row" style="border:0;padding:0"><div class="face" data-face="${id}"></div><div><div class="era">${esc(ch.title)}</div><h3>${esc(ch.name)}</h3></div></div><p>${esc(ch.seat || '')}</p><div class="tag"><span>${on ? '✓ Seat ' + (seats.indexOf(id) + 1) : seats.length >= max ? 'Seats are full' : 'Offer a seat'}</span></div>`;
          b.addEventListener('click', () => { const i = seats.indexOf(id); if (i >= 0) seats.splice(i, 1); else if (seats.length < max) seats.push(id); else { g.audio.sfx('deny'); return; } panel.refresh(`[data-id="${id}"]`); }); S.appendChild(b); }
        c.querySelector('.stack').appendChild(button({ id: 'go', label: 'Begin the launch', sub: seats.length < max ? `Choose ${max - seats.length} more` : 'There is no coming back to the shore', cls: 'primary', disabled: seats.length < max, onClick: async () => { if (await g.panels.confirm('Leave the shore?', 'The ship lifts with ' + (seats.map((s) => CHARACTERS[s].name).join(' and ') || 'only the crew') + ' aboard. This begins the ending.', 'Launch')) { g.panels.closeAll(); g.state = 'play'; g.launchEnding(seats.slice()); } } }));
        g.panels.faces(c);
      } });
  },

  // ------------------------------------------------------------------ frame
  update(dt, ctx) {
    const t = ctx.world.time, p1 = ctx.p1; if (!p1) return;
    // TALLY keeps the Commander company
    const ta = this.tallyActor;
    if (ta && !ta.removed) { const gx = p1.pos.x + Math.cos(p1.yaw) * 1.7 - Math.sin(p1.yaw) * 0.6, gz = p1.pos.z - Math.sin(p1.yaw) * 1.7 - Math.cos(p1.yaw) * 0.6; const dx = gx - ta.pos.x, dz = gz - ta.pos.z, dd = Math.hypot(dx, dz); const it = ta.intent; if (dd > (this._tm ? 0.5 : 2)) { it.mx = dx / dd; it.mz = dz / dd; it.run = dd > 4; this._tm = true; if (dd > 30) ta.setPos(gx, gz); } else { it.mx = it.mz = 0; this._tm = false; it.face = p1.pos; } }
    if (this.tallyBot) { const b = this.tallyBot; b.update(dt, t); const gx = p1.pos.x + Math.cos(p1.yaw) * 1.6, gz = p1.pos.z - Math.sin(p1.yaw) * 1.6; b.object.position.x += (gx - b.object.position.x) * Math.min(1, dt * 2.5); b.object.position.z += (gz - b.object.position.z) * Math.min(1, dt * 2.5); b.object.position.y = ctx.world.heightAt(b.object.position.x, b.object.position.z); b.look(p1.pos); }
    if (this.pins) this.pins.forEach((p, i) => { p.position.y = this._pinY + Math.sin(t * 2 + i) * 0.04; p.material.color.set(ctx.save.data.regionsDone.includes(REGION_ORDER[i]) ? 0x5fe0d0 : 0xffb454); });
    if (this.ship.update) this.ship.update(dt, t);
    if (this._zGlow) this._zGlow.color.setHex(0x35e0c0).multiplyScalar(2.0 + Math.sin(t * 0.9) * 0.7);
    if (this._f19Glow) this._f19Glow.color.setHex(0x9ad0ff).multiplyScalar((t * 0.5) % 1 < 0.12 ? 4 : 0.6);
    // the fitting rings breathe
    const n = ctx.save.data.parts.length; this.ship.partRings.forEach((r, i) => { if (i < n) r.material.emissiveIntensity = 2.2 + Math.sin(t * 2 + i) * 0.5; });
    this.iLaunch.label = n >= 4 ? 'Launch console — go home' : `Launch console — ${n} of 4 parts`;
  },

  dispose(ctx) { if (this.amb) this.amb.stop(0.5); this.vent = null; this._zGlow = this._f19Glow = null; this.npcs = {}; this.tallyActor = null; this.tallyBot = null; this.pins = null; void ctx; void LOST; },
};
