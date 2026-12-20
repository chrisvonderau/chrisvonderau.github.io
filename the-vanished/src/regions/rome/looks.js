// The Ninth Legion — character looks. Everything here goes through the documented chars API:
// recoloured Quaternius rigs, head swaps, and small procedural accessories parented to bones.
// Each accessory is ONE merged, vertex-coloured mesh (one draw call) built in character space
// (Y up, Z forward, origin at the bone in the T-pose).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HUMAN_CLIPS } from '../../game/models.js';

const C = 'assets/models/characters/';
const MEN = [C + 'anim_men.glb'];
const SWORD = Object.assign({}, HUMAN_CLIPS, { melee: 'SwordSlashA', aim: 'SwordIdle' });
const SHIELD = Object.assign({}, HUMAN_CLIPS, { melee: 'ShieldBash', aim: 'SwordBlock', idle: 'ShieldIdle' });
const TIME = { dodge: 2.7, melee: 1.0, shoot: 1.5, hit: 1.2, death: 1.6 };

const STEEL = 0xc2c8d0, BRONZE = 0xc89a48, GOLD = 0xf2c050, RED = 0xa81c1c, WOOD = 0x7a5630, LEATHER = 0x5a3a22, BLACK = 0x18161a;

// ── tiny merged-geometry builder ───────────────────────────────────────────────────────────────
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
/** part(geo, color, [x,y,z], [rx,ry,rz], [sx,sy,sz]) → geometry with baked transform + vertex colour */
export function part(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  _m4.compose(_p.fromArray(pos), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2])), _s.fromArray(scale)); g.applyMatrix4(_m4);
  _c.set(color); const n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k);
  return g;
}
export function merged(parts, shared = false) { const g = mergeGeometries(parts, false); if (shared) g.userData.shared = true; return g; }

// shared across scene loads (flagged so the engine's scene disposal leaves them alone)
const cache = new Map();
const geo = (key, build) => { let g = cache.get(key); if (!g) cache.set(key, g = merged(build(), true)); return g; };
let _metal = null, _cloth = null;
const metalMat = () => { if (!_metal) { _metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.62, side: THREE.DoubleSide }); _metal.userData.shared = true; } return _metal; };
const clothMat = () => { if (!_cloth) { _cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.02, side: THREE.DoubleSide }); _cloth.userData.shared = true; } return _cloth; };
const acc = (g, mat) => { const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; };

// ── helmets ────────────────────────────────────────────────────────────────────────────────────
function crestShape(r, depth) { const s = new THREE.Shape(); s.moveTo(-r, 0); s.absarc(0, 0, r, Math.PI, 0, true); s.lineTo(-r, 0); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -depth / 2); return g; }
function helmetParts(metal = STEEL, trim = BRONZE) {
  return [
    part(new THREE.SphereGeometry(0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), metal, [0, 0.135, 0], [0, 0, 0], [1, 1.02, 1.1]),
    part(new THREE.BoxGeometry(0.3, 0.035, 0.05), trim, [0, 0.118, 0.165]),                                   // brow band
    part(new THREE.BoxGeometry(0.024, 0.15, 0.1), metal, [0.152, 0.045, 0.06]), part(new THREE.BoxGeometry(0.024, 0.15, 0.1), metal, [-0.152, 0.045, 0.06]),   // cheek guards
    part(new THREE.BoxGeometry(0.3, 0.022, 0.13), metal, [0, 0.03, -0.185], [0.55, 0, 0]),                    // neck guard
    part(new THREE.CylinderGeometry(0.022, 0.03, 0.05, 6), trim, [0, 0.315, 0]),                              // crest knob
  ];
}
/** kind: 'legionary' (front-to-back red crest) · 'centurion' (broad transverse crest) · 'optio' (white-and-black plume) · 'champion' (tall black fin, face grille) · 'plain' */
function helmet(kind) {
  return acc(geo('helmet:' + kind, () => {
    if (kind === 'plain') return helmetParts();
    if (kind === 'legionary') return [...helmetParts(), part(crestShape(0.25, 0.035), RED, [0, 0.135, -0.01], [0, Math.PI / 2, 0])];
    if (kind === 'optio') return [...helmetParts(), part(crestShape(0.26, 0.04), 0xe8e2d0, [0, 0.135, -0.01], [0, Math.PI / 2, 0]), part(new THREE.ConeGeometry(0.03, 0.2, 5), BLACK, [0.17, 0.26, 0]), part(new THREE.ConeGeometry(0.03, 0.2, 5), BLACK, [-0.17, 0.26, 0])];
    if (kind === 'centurion') return [...helmetParts(STEEL, GOLD), part(crestShape(0.3, 0.06), RED, [0, 0.14, 0], [0, 0, 0], [1, 0.95, 1])];
    // champion: bronze murmillo — wide brim, tall fin, grille
    return [
      part(new THREE.SphereGeometry(0.185, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), BRONZE, [0, 0.125, 0], [0, 0, 0], [1, 1.05, 1.1]),
      part(new THREE.CylinderGeometry(0.29, 0.3, 0.025, 16), BRONZE, [0, 0.13, 0]),
      part(new THREE.BoxGeometry(0.2, 0.17, 0.03), 0x4a3a22, [0, 0.03, 0.185]),
      part(new THREE.BoxGeometry(0.03, 0.17, 0.035), BRONZE, [0, 0.03, 0.19]), part(new THREE.BoxGeometry(0.2, 0.025, 0.035), BRONZE, [0, 0.05, 0.19]),
      part(new THREE.BoxGeometry(0.026, 0.19, 0.16), BRONZE, [0.165, 0.03, 0.09]), part(new THREE.BoxGeometry(0.026, 0.19, 0.16), BRONZE, [-0.165, 0.03, 0.09]),
      part(crestShape(0.31, 0.04), BLACK, [0, 0.13, -0.03], [0, Math.PI / 2, 0], [1, 1.12, 1]),
    ];
  }), metalMat());
}

// ── shields: authored for the LEFT forearm in the T-pose (arm along +X); with the arm lowered the long axis hangs vertical ──
function scutum(size = 1, face = RED, front = false) {
  return acc(geo('scutum:' + size + ':' + face + ':' + front, () => {
    const L = 1.02 * size, arc = 1.25, R = 0.5 * size;
    const mk = (r, col, len, a) => { const g = new THREE.CylinderGeometry(r, r, len, 8, 1, true, -a / 2, a); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2); return part(g, col, [0.02, -R + 0.07, 0]); };   // axis along X, bulge toward +Y
    const list = [
      mk(R, face, L, arc), mk(R + 0.004, GOLD, 0.05, arc * 1.02).translate(L / 2 - 0.02, 0, 0), mk(R + 0.004, GOLD, 0.05, arc * 1.02).translate(-L / 2 + 0.02, 0, 0),
      part(new THREE.SphereGeometry(0.085 * size, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), GOLD, [0.02, 0.07, 0], [0, 0, 0], [1, 0.7, 1]),
      part(new THREE.BoxGeometry(0.34 * size, 0.012, 0.045), GOLD, [0.02, 0.066, 0.13 * size], [0, 0.5, -0.24]), part(new THREE.BoxGeometry(0.34 * size, 0.012, 0.045), GOLD, [0.02, 0.066, -0.13 * size], [0, -0.5, 0.24]),
      part(new THREE.BoxGeometry(0.34 * size, 0.012, 0.045), GOLD, [0.02, 0.066, 0.13 * size], [0, -0.5, -0.24]), part(new THREE.BoxGeometry(0.34 * size, 0.012, 0.045), GOLD, [0.02, 0.066, -0.13 * size], [0, 0.5, 0.24]),
    ];
    // `front`: stand it upright facing forward (long axis Y, boss toward +Z) for rigid mounting on the chest
    if (front) { const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)); for (const g of list) g.applyMatrix4(m); }
    return list;
  }), metalMat());
}
function wickerShield() {   // trainees: round wicker practice shield
  return acc(geo('wicker', () => { const d = new THREE.CylinderGeometry(0.36, 0.36, 0.04, 12); return [part(d, 0xb89858, [0.02, 0.06, 0]), part(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 8), WOOD, [0.02, 0.08, 0])]; }), clothMat());
}

// ── cloaks, weapons ────────────────────────────────────────────────────────────────────────────
function cloak(color = RED, len = 1.12) {
  return acc(geo('cloak:' + color + ':' + len, () => {
    const g = new THREE.PlaneGeometry(0.66, len, 4, 5), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = 0.5 - y / len; p.setZ(i, -0.03 - t * 0.22 + Math.abs(x) * 0.2 * (1 - t * 0.6) + Math.sin(x * 9 + t * 5) * 0.012); p.setX(i, x * (1 + t * 0.35)); }
    g.computeVertexNormals();
    return [part(g, color, [0, -len / 2 + 0.08, -0.15]), part(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 8), GOLD, [0.2, 0.1, 0.05], [Math.PI / 2, 0, 0]), part(new THREE.BoxGeometry(0.5, 0.05, 0.1), color, [0, 0.11, -0.1])];
  }), clothMat());
}
function shoulderGuard() { return acc(geo('manica', () => [part(new THREE.SphereGeometry(0.13, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), BRONZE, [0.03, 0.02, 0], [0, 0, 0], [1.3, 1, 1.2]), part(new THREE.ConeGeometry(0.03, 0.12, 5), BRONZE, [0.03, 0.17, 0])]), metalMat()); }
// hand props point +Z (the engine turns them along the arm)
function woodenSword() { return acc(geo('rudis', () => [part(new THREE.BoxGeometry(0.05, 0.022, 0.62), WOOD, [0, 0, 0.4]), part(new THREE.BoxGeometry(0.16, 0.035, 0.035), LEATHER, [0, 0, 0.08]), part(new THREE.CylinderGeometry(0.022, 0.022, 0.13, 6), LEATHER, [0, 0, 0.01], [Math.PI / 2, 0, 0])]), clothMat()); }
function greatSword() { return acc(geo('ferox-blade', () => [part(new THREE.BoxGeometry(0.085, 0.016, 1.15), STEEL, [0, 0, 0.7]), part(new THREE.ConeGeometry(0.043, 0.16, 4), STEEL, [0, 0, 1.35], [Math.PI / 2, Math.PI / 4, 0], [1, 1, 0.2]), part(new THREE.BoxGeometry(0.26, 0.04, 0.05), GOLD, [0, 0, 0.11]), part(new THREE.CylinderGeometry(0.024, 0.024, 0.2, 6), LEATHER, [0, 0, 0], [Math.PI / 2, 0, 0]), part(new THREE.SphereGeometry(0.04, 8, 6), GOLD, [0, 0, -0.11])]), metalMat()); }
function vineStaff() { return acc(geo('vitis', () => [part(new THREE.CylinderGeometry(0.014, 0.018, 0.85, 6), 0x4a3320, [0, 0, 0.3], [Math.PI / 2, 0, 0]), part(new THREE.SphereGeometry(0.028, 6, 5), 0x4a3320, [0, 0, 0.73])]), clothMat()); }
/** The aquila on its pole — carried on the Commander's back during the trade errand. */
export function eagleParts(gold = GOLD) {
  return [
    part(new THREE.SphereGeometry(0.1, 8, 6), gold, [0, 0.16, 0], [0, 0, 0], [1, 1.25, 1.1]),                                                  // body
    part(new THREE.SphereGeometry(0.055, 8, 6), gold, [0, 0.32, 0.04]), part(new THREE.ConeGeometry(0.022, 0.08, 5), gold, [0, 0.31, 0.11], [Math.PI / 2, 0, 0]),   // head, beak
    part(new THREE.BoxGeometry(0.3, 0.02, 0.13), gold, [0.2, 0.3, -0.02], [0, 0, 0.75]), part(new THREE.BoxGeometry(0.3, 0.02, 0.13), gold, [-0.2, 0.3, -0.02], [0, 0, -0.75]),   // wings raised
    part(new THREE.BoxGeometry(0.2, 0.02, 0.1), gold, [0.36, 0.45, -0.02], [0, 0, 1.05]), part(new THREE.BoxGeometry(0.2, 0.02, 0.1), gold, [-0.36, 0.45, -0.02], [0, 0, -1.05]),
    part(new THREE.BoxGeometry(0.34, 0.035, 0.06), gold, [0, 0.03, 0]), part(new THREE.TorusGeometry(0.16, 0.018, 5, 14), gold, [0, 0.2, -0.04]),     // thunderbolt perch, wreath
  ];
}
function eagleStaff() { return acc(geo('aquila-staff', () => [part(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 6), WOOD, [0, 0.4, 0]), ...eagleParts().map((g) => g.translate(0, 1.35, 0))]), metalMat()); }
export const makeEagleStaff = eagleStaff;

// ── definitions ────────────────────────────────────────────────────────────────────────────────
const king = (o) => Object.assign({ model: C + 'man_king.glb', headFrom: C + 'man_beach.glb', anims: MEN, clipMap: SWORD, timeScale: TIME, walkSpeed: 1.7, runSpeed: 5.2, height: 1.82 }, o);
const tunic = (red, metal = 0xa9afb8, leg = 0x5a3a22) => [{ match: /^Blue$/, color: red }, { match: /^Beige$/, color: 0xb8a078 }, { match: /^Metal$/, color: metal, metal: 0.75, rough: 0.38 }, { match: /^Metal_Dark$/, color: 0x6a6e76, metal: 0.7, rough: 0.45 }, { match: /^Gold$/, color: BRONZE }, { match: /^DarkBrown$/, color: leg }, { match: /^Hair$|^Eyebrows$/, color: 0x2a1c14 }];
const romanLook = (o) => Object.assign({ kind: 'roman', suit: 0xa8acb2, trim: 0x5a3a1c, accent: 0x8c1c1c, skin: 0xd9a57c, hair: 0x2a1c14, hat: 'crest', cape: null }, o);
// realistic rigs (assets/models/cast_real): the two legionary faces alternate; a missing file falls back to the low-poly rig above
const LEGION = ['legionary_a', 'legionary_b'];
const HELM = { pos: [0, 0.034, -0.008] };          // on a real head the brow band sits above the eyes, not on them
const SHIELD_AT = { bone: 'LowerArmL', pos: [0.1, 0, 0.02], rot: [-0.25, 0, 0] };
const HAND = { bone: 'HandR', pos: [-0.04, 0, 0.02], rot: [0, -Math.PI / 2, 0] };

export function registerLooks(ctx) {
  const wolfClips = { idle: 'AnimalArmature|Idle', walk: 'AnimalArmature|Walk', run: 'AnimalArmature|Gallop', melee: 'AnimalArmature|Attack', death: 'AnimalArmature|Death', hit: 'AnimalArmature|Idle_HitReact_Left', jump: 'AnimalArmature|Gallop_Jump', fall: 'AnimalArmature|Gallop_Jump', dodge: 'AnimalArmature|Gallop_Jump', talk: 'AnimalArmature|Idle_2', sit: 'AnimalArmature|Idle_2_HeadLow', cheer: 'AnimalArmature|Idle_2', interact: 'AnimalArmature|Eating', shoot: 'AnimalArmature|Attack', aim: 'AnimalArmature|Idle', wave: 'AnimalArmature|Idle_2' };
  const wolf = (o) => Object.assign({ model: 'assets/models/creatures/wolf.glb', clipMap: wolfClips, height: 0.95, walkSpeed: 1.6, runSpeed: 6.5, timeScale: { melee: 1.6 }, look: { kind: 'guardian', suit: 0x3a3a3a, trim: 0x1a1a1a, accent: 0xffd070, build: 1.1 } }, o);
  ctx.chars.register({
    // The Centurion as he stands in his own camp: transverse crest, cloak, vine staff at the belt. (Same character id as the cast's 'marcus'.)
    rome_marcus: king({ real: 'marcus', id: 'marcus', name: 'Centurion Marcus', short: 'Marcus', title: 'Ninth Legion · lost AD 117', height: 1.86, prop: 'gladius',
      look: romanLook({ suit: 0xb8bcc2, cape: 0xa01818, build: 1.08 }), tints: tunic(0x8c1c1c, 0xb9bec6),
      accessories: [{ bone: 'Head', make: () => helmet('centurion'), real: HELM }, { bone: 'Chest', make: () => cloak(RED) }] }),
    rome_host: king({ real: 'legionary_b', id: 'rome_host', name: 'Centurion Drusus', short: 'Drusus', title: 'Acting commander of the Ninth', height: 1.84, prop: 'gladius',
      look: romanLook({ cape: 0xa01818 }), tints: tunic(0x7a2020, 0xaeb4bc), accessories: [{ bone: 'Head', make: () => helmet('centurion'), real: HELM }, { bone: 'Chest', make: () => cloak(0x8a2a1c) }] }),
    rome_legionary: king({ real: LEGION, id: 'rome_legionary', name: 'Legionary', prop: 'gladius', look: romanLook({}), tints: tunic(0x7a1c1c),
      accessories: [{ bone: 'Head', make: () => helmet('legionary'), real: HELM }, Object.assign({ make: () => scutum(1) }, SHIELD_AT)] }),
    rome_sentry: king({ real: LEGION, id: 'rome_sentry', name: 'Sentry', prop: 'pilum', look: romanLook({}), tints: tunic(0x7a1c1c),
      accessories: [{ bone: 'Head', make: () => helmet('legionary'), real: HELM }, Object.assign({ make: () => scutum(1) }, SHIELD_AT)] }),
    rome_optio: king({ real: { rig: 'legionary_a', tint: 0xb89a8a }, id: 'rome_optio', name: 'Optio Varro', short: 'Varro', title: 'Drillmaster of the Ninth', height: 1.8, look: romanLook({}), tints: tunic(0x6a2418, 0x9a9ea6),
      accessories: [{ bone: 'Head', make: () => helmet('optio'), real: HELM }, Object.assign({ make: vineStaff }, HAND)] }),
    rome_aquilifer: king({ real: 'legionary_b', id: 'rome_aquilifer', name: 'Aquilifer Cassius', short: 'Cassius', title: 'Eagle-bearer without an eagle', height: 1.78, look: romanLook({}), tints: tunic(0x7a1c1c, 0x9aa0a8),
      accessories: [{ bone: 'Head', make: () => helmet('plain'), real: HELM }, { bone: 'Chest', make: () => cloak(0x6a5a3a, 0.7) }] }),
    rome_scutarius: king({ real: LEGION, id: 'rome_scutarius', name: 'Shield-bearer', clipMap: SHIELD, prop: 'gladius', look: romanLook({}), tints: tunic(0x7a1c1c),
      accessories: [{ bone: 'Head', make: () => helmet('legionary'), real: HELM }, { bone: 'Chest', make: () => scutum(1.25, RED, true), pos: [0.13, -0.28, 0.3], rot: [0, 0.12, 0] }] }),
    rome_tiro: { real: { rig: LEGION, tint: 0xd8b890 }, id: 'rome_tiro', name: 'Tiro', model: C + 'man_beach.glb', anims: MEN, clipMap: SWORD, timeScale: TIME, walkSpeed: 1.7, runSpeed: 5.2, height: 1.76,
      look: romanLook({ suit: 0xb8a078, hat: 'none' }), tints: [{ match: /^LightBrown$/, color: 0xa8482e }, { match: /^White$/, color: 0xd8c8a0 }, { match: /^Red_Dark$/, color: 0x5a3a22 }, { match: /^Hair$|^Eyebrows$/, color: 0x3a2618 }],
      accessories: [Object.assign({ make: woodenSword }, HAND), Object.assign({ make: wickerShield }, SHIELD_AT)] },
    rome_champion: king({ real: { rig: 'marcus', tint: 0x3c3638 }, id: 'rome_champion', name: 'Ferox', title: 'Champion of the Ninth', height: 2.18, walkSpeed: 2.0, runSpeed: 6.2,
      look: romanLook({ suit: 0x8a6a2a, accent: 0x1a1a1a, build: 1.2 }), tints: [{ match: /^Blue$/, color: 0x1e1a1c }, { match: /^Beige$/, color: 0x5a4a2a }, { match: /^Metal$/, color: 0xb88a3a, metal: 0.85, rough: 0.32 }, { match: /^Metal_Dark$/, color: 0x6a4a1c, metal: 0.8, rough: 0.4 }, { match: /^Gold$/, color: GOLD }, { match: /^DarkBrown$/, color: 0x2a1c14 }],
      accessories: [{ bone: 'Head', make: () => helmet('champion'), real: HELM }, { bone: 'ShoulderR', make: shoulderGuard, pos: [-0.1, 0.02, 0] }, { bone: 'ShoulderL', make: shoulderGuard, pos: [0.1, 0.02, 0] }, Object.assign({ make: greatSword }, HAND), { bone: 'Chest', make: () => cloak(BLACK, 0.9) }] }),
    rome_wolf: wolf({ id: 'rome_wolf', name: 'Wolf' }),
    rome_alpha: wolf({ id: 'rome_alpha', name: 'The Old Grey', height: 1.5, walkSpeed: 2.2, runSpeed: 7.5, tints: [{ match: /^Main$/, color: 0x8a8a8e }, { match: /^Main_Light$/, color: 0xcfcfd2 }] }),
  });
}
export const ROME_IDS = ['rome_marcus', 'rome_legionary', 'rome_sentry', 'rome_optio', 'rome_aquilifer', 'rome_scutarius', 'rome_tiro', 'rome_champion'];
