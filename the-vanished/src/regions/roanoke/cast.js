// ─────────────────────────────────────────────────────────────────────────────────────────────
//  ROANOKE — the people of the town. (`real:` = the realistic rig each one uses when assets/models/cast_real is present;
//  the low-poly definition beside it is the automatic fallback.)
//  ROANOKE — the people of the town. 1580s English colonists: dark wool, white collars and coifs,
//  tall hats, aprons. Built from the shared Quaternius rigs by recolouring materials and adding
//  small procedural accessories on bones (the documented chars/looks API). Adults only.
// ─────────────────────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { HUMAN_CLIPS, REAL_COLLAR } from '../../game/models.js';

const C = 'assets/models/characters/';
const TIME = { dodge: 2.7, melee: 2.1, shoot: 1.5, hit: 1.2, death: 1.6 };
const rig = (model, o) => Object.assign({ model: C + model, anims: [C + (/woman/.test(model) ? 'anim_women.glb' : 'anim_men.glb')], clipMap: HUMAN_CLIPS, timeScale: TIME, walkSpeed: 1.7, runSpeed: 5.2 }, o);

const M = (c, r = 0.85, m = 0, e = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, e));
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };
const LINEN = 0xe6dfcf;

// accessories are authored in character space (Y up, Z forward) with the origin at the bone
/** The tall-crowned "capotain" hat with a buckled band. */
const capotain = (color = 0x17171a, tall = 0.2) => () => {
  const g = new THREE.Group(), m = M(color, 0.92);
  g.add(mesh(new THREE.CylinderGeometry(0.085, 0.118, tall, 14), m, 0, tall / 2, 0)); g.add(mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.014, 20), m));
  g.add(mesh(new THREE.CylinderGeometry(0.121, 0.123, 0.035, 14), M(0x2e2620, 0.8), 0, 0.03, 0)); g.add(mesh(new THREE.BoxGeometry(0.04, 0.04, 0.012), M(0xb9a15a, 0.4, 0.8), 0, 0.03, 0.121));
  return g;
};
/** Flat-crowned felt hat (workmen, the watch). */
const flatHat = (color = 0x3a2e24) => () => { const g = new THREE.Group(), m = M(color, 0.95); g.add(mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.085, 14), m, 0, 0.042, 0)); g.add(mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.014, 18), m)); return g; };
/** Close white linen coif. */
const coifOf = (color = LINEN) => () => { const g = new THREE.Group(), m = M(color, 0.95); const c = mesh(new THREE.SphereGeometry(0.128, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), m); c.scale.set(1, 1, 1.08); c.rotation.x = -0.75; g.add(c); return g; };
const coif = coifOf();
const COIF_REAL = { pos: [0, 0.125, -0.018], scale: 1.2 };          // on the realistic rigs: a little larger and further forward (real heads are deeper than they are wide)
/** The plain white falling collar. */
const collar = (r = 0.135) => () => { const g = new THREE.Group(); const c = mesh(new THREE.CylinderGeometry(r * 0.62, r, 0.05, 16, 1, true), M(LINEN, 0.9, 0, { side: THREE.DoubleSide })); g.add(c); return g; };
/** Preaching bands: two little white tabs under the chin. */
const bands = () => { const g = new THREE.Group(), m = M(LINEN, 0.9); for (const x of [-0.022, 0.022]) g.add(mesh(new THREE.BoxGeometry(0.034, 0.1, 0.008), m, x, -0.05, 0)); return g; };
/** Apron hanging from the waist (linen or leather). */
const apron = (color = LINEN, w = 0.3, h = 0.52) => () => { const g = new THREE.Group(); const geo = new THREE.BoxGeometry(w, h, 0.012); geo.translate(0, -h / 2, 0); const a = mesh(geo, M(color, 0.92)); a.rotation.x = -0.1; g.add(a); return g; };

const DARK = 0x1d1d22, WOOL = 0x2d2b2e;
/** Character definitions for ctx.chars.register(). Ids are prefixed rk_ so they never collide with the cast. */
export const ROANOKE_CHARS = {
  rk_vale: rig('man_suit.glb', { real: { rig: 'noonan', tint: 0x6a6a72, accessories: [{ bone: 'Head', make: capotain(0x15151a, 0.21), pos: [0, 0.235, 0.0] }, REAL_COLLAR] }, id: 'rk_vale', name: 'Master Edmund Vale', short: 'Master Vale', title: 'Governor\u2019s Assistant', height: 1.84,
    look: { kind: 'colonist', suit: DARK, trim: 0x101012, accent: LINEN, skin: 0xe8c4a4, hair: 0x4a4038, hat: 'colonial' },
    tints: [{ match: /^Suit$/, color: 0x1a1a20 }, { match: /^Tie$/, color: 0x101014 }, { match: /^White$/, color: LINEN }, { match: /^Black$/, color: 0x141416 }, { match: /^Hair$|^Eyebrows$/, color: 0x54483c }],
    accessories: [{ bone: 'Head', make: capotain(0x15151a, 0.21), pos: [0, 0.235, 0.0] }, { bone: 'Head', make: collar(0.14), pos: [0, -0.005, 0.012] }] }),
  rk_crane: rig('man_suit.glb', { real: 'colonist_m_b', id: 'rk_crane', name: 'Reverend Obadiah Crane', short: 'The Reverend', title: 'Preacher', height: 1.76,
    look: { kind: 'colonist', suit: 0x16161a, trim: 0x101012, accent: LINEN, skin: 0xf0d2ba, hair: 0xb8b4aa, hat: 'none' },
    tints: [{ match: /^Suit$/, color: 0x15151a }, { match: /^Tie$/, color: 0x15151a }, { match: /^White$/, color: 0x202024 }, { match: /^Black$/, color: 0x101012 }, { match: /^Hair$|^Eyebrows$/, color: 0xb8b4aa }, { match: /^Skin$/, color: 0xf0d2ba }],
    accessories: [{ bone: 'Head', make: collar(0.125), pos: [0, -0.005, 0.012] }, { bone: 'Head', make: bands, pos: [0, -0.01, 0.1] }, { bone: 'Head', make: flatHat(0x121214), pos: [0, 0.235, 0] }] }),
  rk_thorne: rig('man_worker.glb', { real: { rig: 'fawcett', tint: 0x8c7a68 }, id: 'rk_thorne', name: 'Josiah Thorne', short: 'Goodman Thorne', title: 'Blacksmith', height: 1.96, headFrom: C + 'man_adventurer.glb',
    look: { kind: 'townsfolk', suit: 0x4a3a2c, trim: 0x2a2018, accent: LINEN, skin: 0xd9a57c, hair: 0x3a2a1c, beard: true, hat: 'none', build: 1.12 },
    tints: [{ match: /^Worker_Yellow$/, color: 0x6a5c48 }, { match: /^Worker_Vest$/, color: 0x3a2a1e }, { match: /^LightBrown$/, color: 0x4a3a2c }, { match: /^Black$/, color: 0x1c1814 }, { match: /^Grey$/, color: 0x3a342e }, { match: /^Hair$|^Eyebrows$|^Moustache$/, color: 0x3a2a1c }, { match: /^Brown2?$/, color: 0x3a2a1c }, { match: /^Green$|^LightGreen$|^Gold$/, color: 0x3a2a1c }],
    accessories: [{ bone: 'Hips', make: apron(0x4a3424, 0.34, 0.58), pos: [0, 0.1, 0.125] }] }),
  rk_fenn: rig('man_farmer.glb', { real: { rig: 'colonist_m_a', tint: 0xb8c0cc, accessories: [{ bone: 'Head', make: flatHat(0x3a2e24), pos: [0, 0.235, 0] }, { bone: 'Head', make: collar(0.13), pos: [0, -0.005, 0.012] }] }, id: 'rk_fenn', name: 'Tobias Fenn', short: 'Tobias Fenn', title: 'Night watchman', height: 1.78, prop: 'lantern',
    look: { kind: 'townsfolk', suit: 0x4a3a30, trim: 0x2a2420, accent: LINEN, skin: 0xf1c9a5, hair: 0x6a4a2a, hat: 'colonial' },
    tints: [{ match: /^LightBlue$/, color: 0x3c3a44 }, { match: /^Brown$/, color: 0x3a2c22 }, { match: /^Brown2$/, color: 0x2a2018 }, { match: /^Beige$/, color: 0x8a7a5e }, { match: /^Red$/, color: 0x5a2a22 }],
    accessories: [{ bone: 'Head', make: collar(0.13), pos: [0, -0.005, 0.012] }] }),
  rk_ashby: rig('woman_medieval.glb', { real: { rig: 'colonist_f', tint: 0x7a7074 }, id: 'rk_ashby', name: 'Goodwife Temperance Ashby', short: 'Goodwife Ashby', title: 'Storekeeper', height: 1.6,
    look: { kind: 'colonist', suit: WOOL, trim: 0x1a1816, accent: LINEN, skin: 0xf1d2b8, hair: 0x5a4a3a, hat: 'bonnet', skirt: true, build: 0.92 },
    tints: [{ match: /^LightBrown$/, color: 0x2e2a2c }, { match: /^DarkBrown$/, color: 0x1c1a1c }, { match: /^Black$/, color: 0x141214 }, { match: /^Brown$/, color: 0x5a4a3a }, { match: /^White$/, color: LINEN }, { match: /^Gold$|^Metal$/, color: 0x6a665e }],
    accessories: [{ bone: 'Head', make: coif, pos: [0, 0.125, -0.03], real: COIF_REAL }, { bone: 'Head', make: collar(0.13), pos: [0, -0.005, 0.012] }, { bone: 'Hips', make: apron(LINEN, 0.3, 0.56), pos: [0, 0.1, 0.14] }] }),
  rk_lark: rig('woman_medieval.glb', { real: { rig: 'dare', tint: 0x7e9e8e, accessories: [{ bone: 'Head', make: coifOf(0x26292a), pos: [0, 0.125, -0.018], scale: 1.24 }, { bone: 'Head', make: collar(0.13), pos: [0, -0.005, 0.012] }] }, id: 'rk_lark', name: 'Widow Prudence Lark', short: 'Widow Lark', title: 'Herbwife', height: 1.63,
    look: { kind: 'colonist', suit: 0x2a3430, trim: 0x1a1816, accent: LINEN, skin: 0xe8c4a4, hair: 0x8a8a84, hat: 'bonnet', skirt: true, build: 0.92 },
    tints: [{ match: /^LightBrown$/, color: 0x2f3b36 }, { match: /^DarkBrown$/, color: 0x1e2623 }, { match: /^Black$/, color: 0x141614 }, { match: /^Brown$/, color: 0x9a968c }, { match: /^White$/, color: LINEN }, { match: /^Gold$|^Metal$/, color: 0x5a5a54 }, { match: /^Skin$/, color: 0xe6c2a4 }],
    accessories: [{ bone: 'Head', make: coif, pos: [0, 0.125, -0.03], real: COIF_REAL }, { bone: 'Head', make: collar(0.13), pos: [0, -0.005, 0.012] }] }),
  // townsfolk extras
  rk_goodman: rig('man_farmer.glb', { real: { rig: 'colonist_m_a', tint: 0xcaa27e, accessories: [{ bone: 'Head', make: capotain(0x2a221c, 0.17), pos: [0, 0.235, 0] }, { bone: 'Head', make: collar(0.13), pos: [0, -0.005, 0.012] }] }, id: 'rk_goodman', name: 'Goodman', short: 'Goodman Pell', title: 'Colonist', height: 1.8,
    look: { kind: 'townsfolk', suit: 0x4a4034, trim: 0x2a2420, accent: LINEN, skin: 0xe8b894, hair: 0x4a3a2a, hat: 'colonial' },
    tints: [{ match: /^LightBlue$/, color: 0x4a4034 }, { match: /^Brown$/, color: 0x2e241c }, { match: /^Brown2$/, color: 0x2a2018 }, { match: /^Beige$/, color: 0x7a6c54 }, { match: /^Red$/, color: 0x3a3a34 }],
    accessories: [{ bone: 'Head', make: collar(0.13), pos: [0, -0.005, 0.012] }] }),
  rk_goodwife: rig('woman_formal.glb', { real: 'colonist_f', id: 'rk_goodwife', name: 'Goodwife', short: 'Goodwife Marsh', title: 'Colonist', height: 1.64,
    look: { kind: 'colonist', suit: 0x3a2e2e, trim: 0x1a1816, accent: LINEN, skin: 0xf1c9a5, hair: 0x4a3a2a, hat: 'bonnet', skirt: true, build: 0.92 },
    tints: [{ match: /^LimeGreen$/, color: 0x3a2c30 }, { match: /^Red$/, color: 0x2a2224 }, { match: /^Gold$/, color: 0x5a5a54 }, { match: /^Brown$/, color: 0x4a3a2a }],
    accessories: [{ bone: 'Head', make: coif, pos: [0, 0.125, -0.03], real: COIF_REAL }, { bone: 'Head', make: collar(0.13), pos: [0, -0.005, 0.012] }, { bone: 'Hips', make: apron(LINEN, 0.3, 0.5), pos: [0, 0.1, 0.14] }] }),
  // the white deer that watches from the wood's edge
  rk_deer: { id: 'rk_deer', name: '', height: 1.95, model: 'assets/models/creatures/stag.glb', walkSpeed: 1.4, runSpeed: 5,
    clipMap: { idle: 'AnimalArmature|Idle', walk: 'AnimalArmature|Walk', run: 'AnimalArmature|Gallop', talk: 'AnimalArmature|Idle_2', interact: 'AnimalArmature|Idle_Headlow' },
    look: { kind: 'guardian', suit: 0xe8f0f0, trim: 0xd8e0e0, accent: 0xcfe8ff },
    tints: [{ match: /./, color: 0xe6eef0, emissive: 0xaec8d8, emissiveIntensity: 0.55, rough: 0.8 }] },
};

/** Eleanor Dare keeps the cast's own definition; here she only gains her coif and collar for the scenes in town. */
export const ELEANOR_EXTRAS = [{ bone: 'Head', make: coif, pos: [0, 0.125, -0.03], real: COIF_REAL }, { bone: 'Head', make: collar(0.13), pos: [0, -0.005, 0.012] }];
