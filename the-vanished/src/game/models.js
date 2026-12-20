// Wires real assets (when present in the manifest) onto the cast and the sound table.
// Everything here is optional: with an empty assets/ folder the game runs on procedural figures and synth audio.
import * as THREE from 'three';
import { GeoBatch } from '../engine/props.js';

const C = 'assets/models/characters/';
const MEN = [C + 'anim_men.glb'], WOMEN = [C + 'anim_women.glb'];

// Engine state → Quaternius Universal Animation Library clip (identical names in anim_men / anim_women).
export const HUMAN_CLIPS = { idle: 'Idle', walk: 'Walk', run: 'Run', jump: 'JumpLoop', fall: 'JumpLoop', dodge: 'Roll', melee: 'PunchCross', shoot: 'PistolShoot', aim: 'PistolIdle', hit: 'HitChest', death: 'Death', talk: 'Talk', sit: 'SitIdle', wave: 'Yes', cheer: 'Dance', interact: 'Interact' };
const SWORD_CLIPS = Object.assign({}, HUMAN_CLIPS, { melee: 'SwordSlashA', aim: 'SwordIdle' });
const HUMAN_TIME = { dodge: 2.7, melee: 2.1, shoot: 1.5, hit: 1.2, death: 1.6 };
const SWORD_TIME = Object.assign({}, HUMAN_TIME, { melee: 1.0 });
const human = (model, o = {}) => Object.assign({ model: C + model, anims: /woman/.test(model) ? WOMEN : MEN, clipMap: HUMAN_CLIPS, timeScale: HUMAN_TIME, walkSpeed: 1.7, runSpeed: 5.2 }, o);

const M = (c, r = 0.7, m = 0, e = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, e));
const PI = Math.PI;
// Small procedural accessories authored in character space (Y up, Z forward, metres), origin at the bone they hang from.
// Each is baked to one mesh per material, so a hat is a draw call or two, not six.
const acc = (build) => () => { const b = new GeoBatch(); const extra = build((mat, geo, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, color = 0xffffff) => b.add(mat, geo, { pos, rot, scale }, color)) || []; const g = b.build({ receiveShadow: false }); for (const e of extra) g.add(e); return g; };
const leather = () => M(0x5c3d24, 0.62), steelM = () => M(0xcfd6dc, 0.28, 0.9), glassM = () => M(0x10161c, 0.08, 0.6), cloth = (c) => M(c, 0.9);

const glasses = acc((add) => { const m = M(0x1a1e22, 0.35, 0.7); for (const x of [-0.036, 0.036]) { add(m, new THREE.TorusGeometry(0.026, 0.0042, 6, 18), [x, 0, 0]); add(m, new THREE.BoxGeometry(0.005, 0.005, 0.12), [x * 1.85, 0.004, -0.058], [0, x > 0 ? -0.1 : 0.1, 0]); } add(m, new THREE.BoxGeometry(0.022, 0.005, 0.005), [0, 0.006, 0]); });
// Earhart: leather flying helmet with ear flaps and chin strap, goggles pushed up on the brow
const flightCap = acc((add) => { const l = leather(), st = steelM(), gl = glassM();
  add(l, new THREE.SphereGeometry(0.157, 20, 14, 0, PI * 2, 0, PI * 0.58), [0, 0, 0], [-0.12, 0, 0], [1, 1.03, 1.09]);
  for (const x of [-1, 1]) { add(l, new THREE.SphereGeometry(0.062, 10, 8), [x * 0.142, -0.055, -0.005], [0, 0, 0], [0.42, 1.2, 0.9]); add(l, new THREE.BoxGeometry(0.012, 0.11, 0.03), [x * 0.132, -0.145, 0.03], [0.35, 0, x * 0.18]); }
  add(l, new THREE.TorusGeometry(0.158, 0.011, 6, 22), [0, 0.012, 0.004], [PI / 2 - 0.12, 0, 0], [1, 1.09, 1]);
  add(M(0x2c2018, 0.6), new THREE.TorusGeometry(0.159, 0.009, 6, 22), [0, 0.085, -0.005], [PI / 2 - 0.5, 0, 0], [1, 1.07, 1]);       // goggle strap
  for (const x of [-0.04, 0.04]) { add(st, new THREE.CylinderGeometry(0.031, 0.031, 0.026, 16), [x, 0.103, 0.125], [PI / 2 - 0.72, 0, 0]); add(gl, new THREE.CylinderGeometry(0.025, 0.025, 0.03, 16), [x, 0.104, 0.127], [PI / 2 - 0.72, 0, 0]); }
  add(l, new THREE.BoxGeometry(0.024, 0.016, 0.016), [0, 0.103, 0.128], [-0.72, 0, 0]); });
// a white silk scarf: a loose loop at the throat and one tail thrown back over the shoulder
const scarf = acc((add) => { const s = M(0xf2ece0, 0.8, 0, { side: THREE.DoubleSide });
  add(s, new THREE.TorusGeometry(0.078, 0.026, 8, 18), [0, 0, 0.005], [PI / 2 + 0.18, 0, 0], [1, 1.05, 0.75]);
  add(s, new THREE.SphereGeometry(0.036, 8, 6), [0.035, -0.045, 0.085], [0, 0, 0], [1, 1.2, 0.8]);
  const tail = new THREE.PlaneGeometry(0.085, 0.34, 1, 5), p = tail.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, Math.sin((y + 0.17) * 9) * 0.02); p.setX(i, p.getX(i) * (1 + (0.17 - y) * 0.5)); } tail.computeVertexNormals();
  add(s, tail, [0.06, -0.19, 0.1], [-0.16, 0.25, 0.14]); add(s, tail.clone(), [-0.075, -0.03, -0.13], [0.55, PI + 0.3, -0.2]); });
const crest = acc((add) => { const hm = M(0xb9a15a, 0.32, 0.95), red = M(0x7e1414, 0.95);
  add(hm, new THREE.SphereGeometry(0.165, 18, 12, 0, PI * 2, 0, PI * 0.55)); for (const x of [-1, 1]) add(hm, new THREE.BoxGeometry(0.022, 0.15, 0.09), [x * 0.145, -0.07, 0.04]);
  add(hm, new THREE.BoxGeometry(0.2, 0.03, 0.04), [0, 0.02, 0.16]); add(hm, new THREE.BoxGeometry(0.03, 0.05, 0.3), [0, 0.165, 0]);
  add(red, new THREE.CylinderGeometry(0.21, 0.21, 0.04, 20, 1, false, 0, PI), [0, 0.15, 0], [0, PI / 2, PI / 2]); });
const brimHat = (color, tall = 0.1, band = 0x2a2018) => acc((add) => { const m = cloth(color); add(m, new THREE.CylinderGeometry(0.098, 0.124, tall, 16), [0, tall / 2, 0]); add(m, new THREE.SphereGeometry(0.098, 14, 6, 0, PI * 2, 0, PI / 2), [0, tall, 0], [0, 0, 0], [1, 0.35, 1]); add(m, new THREE.CylinderGeometry(0.215, 0.225, 0.012, 24), [0, 0.004, 0], [0.04, 0, 0]); add(cloth(band), new THREE.CylinderGeometry(0.126, 0.127, 0.03, 16, 1, true), [0, 0.022, 0]); });
// Slim: a well-worn ball cap, bill forward
const ballCap = (color, front) => acc((add) => { const m = cloth(color);
  add(m, new THREE.SphereGeometry(0.128, 18, 10, 0, PI * 2, 0, PI * 0.5), [0, 0, -0.005], [-0.05, 0, 0], [1, 0.86, 1.08]);
  add(cloth(front), new THREE.SphereGeometry(0.1295, 12, 8, PI * 0.25, PI * 0.5, PI * 0.12, PI * 0.36), [0, 0, -0.005], [-0.05, 0, 0], [1, 0.86, 1.08]);
  const bill = new THREE.CylinderGeometry(0.105, 0.105, 0.012, 18, 1, false, -PI / 2, PI); add(m, bill, [0, 0.012, 0.095], [0.16, -PI / 2, 0], [1, 1, 1.25]); add(m, new THREE.SphereGeometry(0.012, 6, 5), [0, 0.111, -0.005]); });
const garrisonCap = acc((add) => { const m = cloth(0x7a6c48); const g = new THREE.BoxGeometry(0.17, 0.07, 0.27, 1, 1, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) p.setX(i, p.getX(i) * 0.22); p.setY(i, p.getY(i) - Math.abs(p.getZ(i)) * 0.16); } g.computeVertexNormals(); add(m, g, [0, 0, 0], [-0.06, 0, 0]); add(M(0xc9a84a, 0.3, 0.9), new THREE.SphereGeometry(0.011, 6, 5), [0.04, -0.012, 0.115]); });
// Commander: the mission patch — a disc, a ring, a rising delta and three stars; plain shapes, nobody's emblem
const missionPatch = acc((add) => { const navy = cloth(0x16243e), gold = M(0xd9aa4a, 0.45, 0.6), white = cloth(0xf2f2ee), orange = cloth(0xff7a2a);
  add(navy, new THREE.CylinderGeometry(0.046, 0.046, 0.006, 22)); add(gold, new THREE.TorusGeometry(0.046, 0.0045, 5, 24), [0, 0.002, 0], [PI / 2, 0, 0]);
  const d = new THREE.Shape(); d.moveTo(0, 0.03); d.lineTo(0.02, -0.022); d.lineTo(0, -0.012); d.lineTo(-0.02, -0.022); d.closePath(); const dg = new THREE.ExtrudeGeometry(d, { depth: 0.003, bevelEnabled: false }); add(white, dg, [0, 0.003, 0.0], [-PI / 2, 0, 0]);
  add(orange, new THREE.TorusGeometry(0.03, 0.003, 4, 18, PI * 0.9), [0, 0.0045, 0], [-PI / 2, 0, PI * 0.05]);
  for (const x of [-0.024, 0, 0.024]) add(gold, new THREE.OctahedronGeometry(0.0045), [x, 0.005, 0.03 - Math.abs(x) * 0.25]); });
const rankBars = acc((add) => { const gold = M(0xd9aa4a, 0.45, 0.6), navy = cloth(0x16243e); add(navy, new THREE.BoxGeometry(0.07, 0.005, 0.05)); for (const z of [-0.012, 0.012]) add(gold, new THREE.BoxGeometry(0.052, 0.007, 0.011), [0, 0.002, z]); });
// Dottie: tool belt — pouches, a hanging wrench, and the roll of duct tape that holds the mission together
const toolBelt = acc((add) => { const l = M(0x4a3220, 0.7), st = steelM(), tape = M(0xb8bcc0, 0.45, 0.4);
  add(l, new THREE.TorusGeometry(0.168, 0.02, 6, 24), [0, 0, 0], [PI / 2, 0, 0], [1, 0.78, 1.5]); add(M(0xd9aa4a, 0.4, 0.8), new THREE.BoxGeometry(0.045, 0.045, 0.012), [0, 0, 0.134]);
  add(l, new THREE.BoxGeometry(0.075, 0.09, 0.045), [0.135, -0.055, 0.07], [0, 0.6, 0]); add(l, new THREE.BoxGeometry(0.06, 0.075, 0.04), [-0.15, -0.05, 0.03], [0, -1.2, 0]); add(l, new THREE.BoxGeometry(0.08, 0.1, 0.04), [-0.06, -0.06, -0.125], [0, PI, 0]);
  add(st, new THREE.BoxGeometry(0.02, 0.17, 0.012), [0.168, -0.12, -0.02], [0, 0, 0.08]); add(st, new THREE.TorusGeometry(0.024, 0.008, 5, 10, 4.6), [0.176, -0.215, -0.02], [0, PI / 2, 0.3]);
  add(tape, new THREE.TorusGeometry(0.036, 0.016, 8, 16), [-0.168, -0.075, -0.05], [0, PI / 2, 0]); add(M(0xff7a2a, 0.5), new THREE.CylinderGeometry(0.012, 0.012, 0.11, 8), [0.1, -0.03, -0.12], [0, 0, 0.2]); });
// Dottie's welding goggles, worn up in her hair
const browGoggles = acc((add) => { const st = M(0xffc928, 0.4, 0.5), gl = glassM(); add(M(0x2b3440, 0.7), new THREE.TorusGeometry(0.128, 0.012, 6, 22), [0, 0, -0.01], [PI / 2 - 0.3, 0, 0], [1, 1.08, 1]); for (const x of [-0.047, 0.047]) { add(st, new THREE.CylinderGeometry(0.038, 0.04, 0.035, 14), [x, 0.035, 0.115], [PI / 2 - 0.3, 0, 0]); add(gl, new THREE.CylinderGeometry(0.03, 0.03, 0.038, 14), [x, 0.036, 0.117], [PI / 2 - 0.3, 0, 0]); } });
// Doc: medical bag at the hip (teal cross — no real-world emblem) on a shoulder strap
const medBag = acc((add) => { const w = M(0xf0f2f2, 0.55), teal = M(0x2fbf96, 0.5, 0, { emissive: 0x2fbf96, emissiveIntensity: 0.25 }), strap = M(0x2a4a4a, 0.8);
  add(w, new THREE.BoxGeometry(0.2, 0.15, 0.085), [0, 0, 0], [0, 0, 0]); add(M(0xcfd6dc, 0.3, 0.8), new THREE.BoxGeometry(0.205, 0.02, 0.09), [0, 0.07, 0]); add(strap, new THREE.TorusGeometry(0.045, 0.008, 5, 12, PI), [0, 0.08, 0]);
  add(teal, new THREE.BoxGeometry(0.075, 0.024, 0.006), [0, -0.005, 0.044]); add(teal, new THREE.BoxGeometry(0.024, 0.075, 0.006), [0, -0.005, 0.044]); });
// Colonel Biscuit: a friendly chimp face — big bright eyes, a pale muzzle with a small smile, round ears — inside a glass bubble
const chimpHelmet = acc((add) => { const fur = M(0x33241c, 0.85), tan = M(0xd4a886, 0.62), white = M(0xfafafa, 0.25), iris = M(0x4a2c14, 0.2), pupil = M(0x060606, 0.1), shine = new THREE.MeshBasicMaterial({ color: 0xffffff }), ring = steelM(), accent = M(0xff7a2a, 0.5);
  add(fur, new THREE.SphereGeometry(0.118, 18, 14), [0, 0.012, -0.012], [0, 0, 0], [1, 1.04, 0.98]);
  add(tan, new THREE.SphereGeometry(0.088, 16, 12), [0, 0.006, 0.048], [0, 0, 0], [1.02, 1.0, 0.72]);                       // face mask
  add(tan, new THREE.SphereGeometry(0.066, 16, 12), [0, -0.05, 0.078], [0, 0, 0], [1.12, 0.8, 0.86]);                      // muzzle
  add(fur, new THREE.SphereGeometry(0.03, 8, 6), [0, 0.105, 0.03], [0, 0, 0], [1.6, 0.8, 1]);                              // a tuft on top
  for (const x of [-1, 1]) {
    add(tan, new THREE.SphereGeometry(0.046, 12, 10), [x * 0.122, 0.02, -0.005], [0, 0, 0], [0.5, 1, 0.85]); add(M(0xb98a6e, 0.7), new THREE.SphereGeometry(0.028, 8, 6), [x * 0.132, 0.02, 0.004], [0, 0, 0], [0.4, 1, 0.8]);     // ears
    add(white, new THREE.SphereGeometry(0.027, 14, 10), [x * 0.04, 0.028, 0.102], [0, 0, 0], [1, 1.08, 0.7]); add(iris, new THREE.SphereGeometry(0.0175, 12, 8), [x * 0.039, 0.027, 0.116], [0, 0, 0], [1, 1, 0.6]);
    add(pupil, new THREE.SphereGeometry(0.0095, 10, 6), [x * 0.0385, 0.027, 0.1225], [0, 0, 0], [1, 1, 0.5]); add(shine, new THREE.SphereGeometry(0.0042, 6, 5), [x * 0.0385 + 0.006, 0.034, 0.126]);
    add(fur, new THREE.BoxGeometry(0.036, 0.008, 0.012), [x * 0.04, 0.063, 0.106], [0, 0, x * -0.22]);                                  // raised, curious brows
    add(pupil, new THREE.SphereGeometry(0.0045, 6, 4), [x * 0.011, -0.03, 0.135]);                                                    // nostrils
  }
  add(M(0x7a4a3a, 0.6), new THREE.TorusGeometry(0.03, 0.0042, 5, 14, PI * 0.8), [0, -0.058, 0.123], [0.25, 0, PI + PI * 0.1]);          // smile
  add(ring, new THREE.TorusGeometry(0.125, 0.026, 8, 24), [0, -0.135, 0], [PI / 2, 0, 0]); add(accent, new THREE.TorusGeometry(0.127, 0.011, 6, 24), [0, -0.108, 0], [PI / 2, 0, 0]);
  add(ring, new THREE.CylinderGeometry(0.012, 0.012, 0.035, 6), [0.09, -0.135, 0.09]);
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 20), new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.02 })); bubble.position.y = 0.012; bubble.userData.cast = false; bubble.renderOrder = 6;
  return [bubble]; });
// TALLY: lit irises in those big dark eyes, and an antenna with a beacon
const tallyFace = acc((add) => { const eye = new THREE.MeshBasicMaterial({ color: 0x7ffff0, toneMapped: false }); eye.color.multiplyScalar(2.4); const st = steelM(), amber = new THREE.MeshBasicMaterial({ color: 0xffb454, toneMapped: false }); amber.color.multiplyScalar(2.6);
  // (the rig's rest pose has the head turned a little, so the two eyes are not mirror images)
  for (const [x, y, z] of [[-0.246, 0.131, 0.287], [0.1, 0.144, 0.359]]) { add(eye, new THREE.TorusGeometry(0.04, 0.007, 6, 22), [x, y, z], [0, -0.2, 0]); add(eye, new THREE.SphereGeometry(0.015, 10, 8), [x - 0.001, y, z + 0.005], [0, -0.2, 0], [1, 1, 0.4]); }
  add(st, new THREE.CylinderGeometry(0.007, 0.011, 0.2, 6), [0.12, 0.5, -0.06], [0, 0, -0.14]); add(amber, new THREE.SphereGeometry(0.03, 10, 8), [0.134, 0.61, -0.06]); add(st, new THREE.CylinderGeometry(0.026, 0.036, 0.03, 8), [0.106, 0.4, -0.06]); });
const tallyChest = acc((add) => { const teal = new THREE.MeshBasicMaterial({ color: 0x5fe0d0, toneMapped: false }); teal.color.multiplyScalar(2.2); add(teal, new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16), [0, 0, 0], [PI / 2, 0, 0]); add(M(0x1c2530, 0.4, 0.7), new THREE.TorusGeometry(0.04, 0.008, 6, 16), [0, 0, 0]); });

// ── Realistic cast (assets/models/cast_real, see assets/REAL-ASSETS.md) ─────────────────────────────────────────────
// h = modelled height, head = head-bone height, top = crown height (metres, rest pose). The engine scales the scene root
// to the character's `height`, hangs accessories on the old bone names and re-fits them (characters.js → attachToBone).
const RC = 'assets/models/cast_real/';
const rig = (id, fam, h, head, top, o) => ({ [id]: Object.assign({ model: RC + id + '.glb', fam, anim: RC + 'anim_' + fam + '.glb', h, head, top }, o) });
const GARMENT = /viking|robe|boots|sweater|pants/;          // MakeHuman clothing materials (a rig tint recolours clothes, never skin or hair)
export const REAL_RIGS = Object.assign({},
  rig('vonderau', 'rb_m', 1.81, 1.587, 1.806), rig('slim', 'rb_m', 1.82, 1.587, 1.825), rig('dottie', 'rb_f', 1.74, 1.522, 1.74), rig('doc', 'rb_m', 1.81, 1.587, 1.809),
  rig('earhart', 'rb_f', 1.75, 1.522, 1.742), rig('noonan', 'rb_m', 1.82, 1.587, 1.818, { tintMatch: /_body/ }), rig('taylor', 'rb_m', 1.83, 1.587, 1.825), rig('airman_a', 'rb_m', 1.81, 1.587, 1.808),
  rig('airman_b', 'rb_m', 1.82, 1.587, 1.815), rig('fawcett', 'rb_m', 1.81, 1.587, 1.812, { tintMatch: /_body/ }),
  rig('marcus', 'mh_m', 1.85, 1.615, 1.84, { tintMatch: GARMENT }), rig('legionary_a', 'mh_m', 1.79, 1.553, 1.78, { tintMatch: GARMENT }), rig('legionary_b', 'mh_m', 1.82, 1.6, 1.81, { tintMatch: GARMENT }),
  rig('dare', 'mh_f', 1.68, 1.455, 1.66, { tintMatch: GARMENT }), rig('colonist_f', 'mh_f', 1.65, 1.426, 1.63, { tintMatch: GARMENT }), rig('colonist_m_a', 'mh_m', 1.77, 1.542, 1.76, { tintMatch: GARMENT }), rig('colonist_m_b', 'mh_m', 1.74, 1.528, 1.73, { tintMatch: GARMENT }));

// Roanoke dress for the realistic rigs: close linen coif, plain falling collar (on the neck, true metres), tall-crowned hat.
const LINEN = 0xe6dfcf;
const coif = acc((add) => { add(cloth(LINEN), new THREE.SphereGeometry(0.128, 14, 10, 0, PI * 2, 0, PI * 0.55), [0, 0, 0], [-0.75, 0, 0], [1, 1, 1.08]); });
const fallingCollar = acc((add) => { add(M(LINEN, 0.9, 0, { side: THREE.DoubleSide }), new THREE.CylinderGeometry(0.06, 0.125, 0.05, 18, 1, true), [0, 0, 0], [0.12, 0, 0], [1, 1, 0.9]); });
const capotain = acc((add) => { const m = cloth(0x17171a); add(m, new THREE.CylinderGeometry(0.085, 0.118, 0.2, 14), [0, 0.1, 0]); add(m, new THREE.CylinderGeometry(0.215, 0.215, 0.014, 20)); add(cloth(0x2e2620), new THREE.CylinderGeometry(0.121, 0.123, 0.035, 14), [0, 0.03, 0]); add(M(0xb9a15a, 0.4, 0.8), new THREE.BoxGeometry(0.04, 0.04, 0.012), [0, 0.03, 0.121]); });
export const REAL_COLLAR = { bone: 'Neck', make: fallingCollar, pos: [0, 0.0, 0.012], fit: false };
/** 1945 inflatable life vest ("Mae West"): a yellow yoke behind the neck and two lobes down the chest. True metres on the chest bone. */
export const lifeVest = acc((add) => { const y = M(0xe0ae1a, 0.82), strap = M(0x4a4030, 0.9);
  for (const x of [-1, 1]) add(y, new THREE.CapsuleGeometry(0.062, 0.2, 4, 10), [x * 0.082, -0.05, 0.168], [-0.24, 0, x * -0.08], [1, 1, 0.6]);
  add(y, new THREE.TorusGeometry(0.086, 0.036, 8, 16, PI), [0, 0.13, 0.03], [-PI / 2 + 0.5, 0, 0], [1, 1.2, 0.75]);
  add(strap, new THREE.BoxGeometry(0.31, 0.03, 0.012), [0, -0.19, 0.172]); });
export const REAL_VEST = { bone: 'Chest', make: lifeVest, pos: [0, 0.03, 0.0], fit: false };

/** Fill in model/animation info on the character definitions for every model file that exists. */
export function applyModelMap(chars, assets) {
  const set = (id, o) => { if (chars.defs[id] && assets.has(o.model)) Object.assign(chars.defs[id], o); };
  // spacesuit colourways: (light panels, dark panels, accent, trim) — the accent carries a faint glow so crew read at a distance
  const suit = (light, main, dark, accent, glow = 0.35) => [{ match: /^SciFi_Light$/, color: light }, { match: /^SciFi_Main$/, color: main }, { match: /^SciFi_MainDark$/, color: dark }, { match: /^SciFi_Light_Accent$/, color: accent, emissive: accent, emissiveIntensity: glow }];
  // ── crew: one spacesuit rig, three heads, four colourways ──
  set('vonderau', human('man_spacesuit.glb', { headFrom: C + 'man_suit.glb', tints: [...suit(0xe6eaee, 0x24365c, 0x141c2c, 0xe8862e), { match: /^Hair$/, color: 0x9a9692 }, { match: /^Eyebrows$/, color: 0x6e6a66 }, { match: /^Skin$/, color: 0xd9a07a }],
    accessories: [{ bone: 'UpperArmL', make: missionPatch, pos: [0.115, 0.066, 0.0] }, { bone: 'UpperArmR', make: rankBars, pos: [-0.115, 0.064, 0.0] }] }));
  set('slim', human('man_spacesuit.glb', { headFrom: C + 'man_worker.glb', tints: [...suit(0xd9cfb6, 0x6a3328, 0x2a1a16, 0xc8362c), { match: /^Brown2?$|^Moustache$|^Eyebrows$/, color: 0x5a3a1c }, { match: /^Skin$/, color: 0xcf9468 }], hideMats: /Head.*\|Worker_Yellow$/,
    accessories: [{ bone: 'Head', make: ballCap(0x8a2a22, 0xe6dcc6), pos: [0, 0.182, -0.012], rot: [-0.16, 0, 0], scale: 0.94 }] }));
  set('doc', human('man_spacesuit.glb', { headFrom: C + 'man_casual.glb', tints: [...suit(0xf0f3f4, 0x2c5a58, 0x183030, 0x38c89a), { match: /^Hair$|^Eyebrows$/, color: 0xd2bd84 }, { match: /^Skin$/, color: 0xedc8ae }],
    accessories: [{ bone: 'Head', make: glasses, pos: [0, 0.105, 0.135] }, { bone: 'Hips', make: medBag, pos: [-0.215, 0.0, 0.03], rot: [0, -0.5, 0.06] }] }));
  set('dottie', human('woman_scifi.glb', { tints: [{ match: /^Blue$/, color: 0xe2e6ea }, { match: /^LightBlue$/, color: 0xf7b81e, emissive: 0xf7b81e, emissiveIntensity: 0.45 }, { match: /^Black$/, color: 0x2b3440 }, { match: /^Metal$/, color: 0xaab2ba }, { match: /^Skin$/, color: 0x8a5632 }, { match: /^Hair_Black$/, color: 0x17110f }, { match: /^Brown$/, color: 0x2a1c14 }],
    accessories: [{ bone: 'Hips', make: toolBelt, pos: [0, 0.035, 0.0] }] }));
  if (assets.has(C + 'robot_tally.glb')) Object.assign(chars.defs.tally, { model: C + 'robot_tally.glb', height: 1.15, clipMap: { idle: 'Idle', walk: 'Walking', run: 'Running', jump: 'Jump', fall: 'Jump', melee: 'Punch', death: 'Death', talk: 'Yes', wave: 'Wave', cheer: 'ThumbsUp', sit: 'Sitting', interact: 'No', dodge: 'WalkJump', hit: 'No', shoot: 'Punch', aim: 'Idle' }, inPlace: true, walkSpeed: 1.6, runSpeed: 4, portraitY: 0.78, portraitDist: 0.9,
    tints: [{ match: /^Main$/, color: 0xf2f4f6 }, { match: /^Grey$/, color: 0x58d8c8, emissive: 0x58d8c8, emissiveIntensity: 0.9, rough: 0.35, metal: 0.2 }, { match: /^Black$/, color: 0x0a0e12, rough: 0.12, metal: 0.6 }], accessories: [{ bone: 'Head', make: tallyFace, pos: [0, 0, 0] }] });
  // ── the lost ──
  set('earhart', human('woman_adventurer.glb', { tints: [{ match: /^Green$/, color: 0x6b4526 }, { match: /^LightGreen$/, color: 0xb9a37c }, { match: /^Hair_Brown$/, color: 0xa87848 }, { match: /^Brown$/, color: 0x3a2618 }, { match: /^White$/, color: 0xeee6d6 }, { match: /^Skin$/, color: 0xe2b594 }],
    accessories: [{ bone: 'Head', make: flightCap, pos: [0, 0.13, 0.01] }, { bone: 'Neck', make: scarf, pos: [0, 0.035, 0.0] }] }));
  set('marcus', human('man_king.glb', { headFrom: C + 'man_beach.glb', clipMap: SWORD_CLIPS, timeScale: SWORD_TIME, tints: [{ match: /^Blue$/, color: 0x8c1c1c }, { match: /^Beige$/, color: 0xb8a078 }, { match: /^Hair$|^Eyebrows$/, color: 0x2a1c14 }, { match: /^Metal$/, color: 0xb8bcc2 }, { match: /^Gold$/, color: 0xd0a24a }], accessories: [{ bone: 'Head', make: crest, pos: [0, 0.14, 0.0], real: { pos: [0, 0.172, -0.008] } }] }));
  set('taylor', human('man_worker.glb', { tints: [{ match: /^Worker_Yellow$/, color: 0x9a8c62 }, { match: /^Worker_Vest$/, color: 0x6b4a2c }, { match: /^LightBrown$/, color: 0x8a7c58 }, { match: /^Black$/, color: 0x3a2a1c }], hideMats: /Head.*\|Worker_Yellow$/, accessories: [{ bone: 'Head', make: garrisonCap, pos: [0, 0.225, 0.0] }] }));
  set('dare', human('woman_medieval.glb', { tints: [{ match: /^LightBrown$/, color: 0x4f6274 }, { match: /^DarkBrown$/, color: 0x2a323a }, { match: /^Black$/, color: 0x39424c }, { match: /^White$/, color: 0xe9e2d0 }] }));
  set('fawcett', human('man_adventurer.glb', { tints: [{ match: /^Green$/, color: 0xa89868 }, { match: /^LightGreen$/, color: 0xc8b888 }, { match: /^Hair$|^Eyebrows$/, color: 0xa4a49e }], accessories: [{ bone: 'Head', make: brimHat(0x6a5236, 0.11, 0x2e2216), pos: [0, 0.24, 0.0] }] }));
  // Colonel Biscuit: no primate model exists, so he is a small spacesuit rig with a procedural chimp head in a bubble helmet.
  set('biscuit', human('man_spacesuit.glb', { height: 1.08, hideHead: true, tints: suit(0xf1f2f3, 0xb9bfc6, 0x7c848e, 0xff7a2a, 0.5), walkSpeed: 1.4, runSpeed: 5.5, portraitY: 0.92, portraitDist: 0.75, accessories: [{ bone: 'Head', make: chimpHelmet, pos: [0, 0.1, 0.01] }, { bone: 'UpperArmL', make: missionPatch, pos: [0.115, 0.066, 0.0] }] }));
  // ── others ──
  set('noonan', human('man_casual2.glb', { tints: [{ match: /^LightBrown$/, color: 0x3a3a44 }, { match: /^LightBlue$/, color: 0x4a4a52 }], accessories: [{ bone: 'Head', make: brimHat(0x2e2a26, 0.1, 0x141210), pos: [0, 0.24, 0.0] }] }));
  set('legionary', human('man_king.glb', { headFrom: C + 'man_beach.glb', clipMap: SWORD_CLIPS, timeScale: SWORD_TIME, tints: [{ match: /^Blue$/, color: 0x7a1c1c }, { match: /^Gold$/, color: 0x9aa0a6 }, { match: /^Hair$|^Eyebrows$/, color: 0x2a1c14 }], accessories: [{ bone: 'Head', make: crest, pos: [0, 0.14, 0.0], real: { pos: [0, 0.172, -0.008] } }] }));
  set('airman', human('man_worker.glb', { tints: [{ match: /^Worker_Yellow$/, color: 0x8a7c58 }, { match: /^Worker_Vest$/, color: 0xc8a82c }] }));
  set('colonist', human('man_farmer.glb', { tints: [{ match: /^LightBlue$/, color: 0x5a4a3a }] }));
  set('echo', human('man_swat.glb', { tints: [{ match: /^Swat_Black$/, color: 0x0c1016, rough: 0.35, metal: 0.6 }, { match: /^Swat$/, color: 0x1a222c, rough: 0.4, metal: 0.5 }, { match: /^Skin$/, color: 0x0c1016 }, { match: /^Visor$/, color: 0x35ffd0, emissive: 0x35ffd0, emissiveIntensity: 3 }] }));
  // ── realistic rigs for the people (Colonel Biscuit, TALLY and the Echoes keep theirs). Each definition above stays as the
  //    automatic fallback: a missing or failing file, `?cast=old`, or a quality tier with realCast:false uses the low-poly rig.
  chars.registerReal(REAL_RIGS);
  const real = (id, spec) => { const d = chars.defs[id]; if (!d) return; d.real = spec; if (!d.clipMap) Object.assign(d, { clipMap: HUMAN_CLIPS, timeScale: HUMAN_TIME, walkSpeed: 1.7, runSpeed: 5.2 }); };
  real('vonderau', { rig: 'vonderau', accessories: [] });
  real('slim', { rig: 'slim', accessories: [{ bone: 'Head', make: ballCap(0x8a2a22, 0xe6dcc6), pos: [0, 0.158, -0.012], rot: [-0.12, 0, 0], scale: 1.08 }] }); real('doc', { rig: 'doc', accessories: [{ bone: 'Head', make: glasses, pos: [0, 0.096, 0.119], scale: 0.86, fit: false }, { bone: 'Hips', make: medBag, pos: [-0.215, 0.0, 0.03], rot: [0, -0.5, 0.06] }] }); real('dottie', 'dottie'); real('earhart', 'earhart'); real('noonan', 'noonan'); real('fawcett', 'fawcett');
  real('marcus', 'marcus'); real('legionary', ['legionary_a', 'legionary_b']);
  real('taylor', { rig: 'taylor', accessories: [] }); real('airman', { rig: ['airman_a', 'airman_b'], accessories: [] });
  const COIF = { bone: 'Head', make: coif, pos: [0, 0.125, -0.018], scale: 1.2 }, TALL_HAT = { bone: 'Head', make: capotain, pos: [0, 0.235, 0] };
  real('dare', { rig: 'dare', accessories: [COIF, REAL_COLLAR] });
  real('colonist', { rig: ['colonist_m_a', 'colonist_m_b', 'colonist_f'], accessories: (id) => (id === 'colonist_f' ? [COIF, REAL_COLLAR] : [TALL_HAT, REAL_COLLAR]), pick: (d, n) => (d.look && (d.look.skirt || d.look.hat === 'bonnet') ? 'colonist_f' : ['colonist_m_a', 'colonist_m_b'][n % 2]) });
  if (assets.has('assets/models/creatures/alien_large.glb')) Object.assign(chars.defs.echo_brute, { model: 'assets/models/creatures/alien_large.glb', height: 2.7, walkSpeed: 2, runSpeed: 4.5, timeScale: { melee: 1.4 }, tint: 0x6a4a8a });
}

/** Map engine sound names onto recorded files (arrays = random variants). Unmapped names keep their synth recipe. */
export function registerAudio(audio, assets) {
  const S = 'assets/audio/sfx/', Mu = 'assets/audio/music/', A = 'assets/audio/ambient/';
  const map = {
    ui_move: ['k_ui_tick_001'], ui_ok: ['k_ui_select_001', 'k_ui_select_002'], ui_back: ['k_ui_back_001'], ui_open: ['k_ui_open_001', 'k_ui_maximize_001'], deny: ['error_buzz'],
    talk: ['blip_mid'], tally: ['robot_beep_1', 'robot_beep_2', 'robot_beep_3', 'robot_beep_4'], hint: ['hint_chirp'],
    step: ['footstep_sand', 'footstep_sand_2', 'footstep_sand_3', 'footstep_sand_4', 'footstep_sand_5', 'footstep_sand_6'], swing: ['swoosh'], hit: ['hit_thud'], shoot: ['k_scifi_laserSmall_000', 'k_scifi_laserSmall_001', 'k_scifi_laserSmall_002', 'k_scifi_laserSmall_003'],
    shoot_heavy: ['k_scifi_laserLarge_000', 'k_scifi_laserLarge_002'], enemy_shoot: ['alien_zap'], pickup: ['pickup'], part: ['pickup_part'], objective: ['objective_complete'],
    explode: ['explosion', 'k_scifi_explosionCrunch_000', 'k_scifi_explosionCrunch_002'], door: ['k_scifi_doorOpen_000'], whoosh: ['swoosh'], radio: ['radio_blip'], deploy: ['k_scifi_impactMetal_000'],
    ability: ['k_scifi_forceField_000'], power: ['k_scifi_computerNoise_000'], sword: ['sword_clash_1', 'sword_clash_2', 'sword_clash_3', 'sword_clash_4'], growl: ['creature_growl'], gun: ['gunshot_pistol'], rifle: ['gunshot_rifle'], musket: ['gunshot_blackpowder'], shield: ['shield_block'], fail: ['fail_sting'],
    step_metal: ['footstep_metal', 'footstep_metal_2', 'footstep_metal_3', 'footstep_metal_4'], step_wood: ['footstep_wood_1', 'footstep_wood_2', 'footstep_wood_3'], prop_start: ['propeller_start'],
    thunder: ['thunder_1', 'thunder_2', 'thunder_3', 'thunder_4'], bell: ['church_bell'], clamp: ['metal_clamp'],
  };
  const reg = {};
  for (const k in map) { const files = map[k].map((n) => S + n + '.m4a').filter((f) => assets.has(f)); if (files.length) reg[k] = files.length === 1 ? files[0] : files; }
  const music = { opening: 'music_opening', title: 'music_opening', crawl: 'music_opening', hub: 'music_hub', explore: 'music_mysterious', mystery: 'music_fog', battle: 'music_tense', wonder: 'music_mysterious', flight: 'music_flight', triumph: 'music_triumphant', ending: 'music_triumphant', credits: 'music_credits',
    // per-region cues (each falls back to the generic mood below when its file is missing)
    rome: 'music_rome', arena: 'music_rome_arena', dogfight: 'music_flight_dogfight', chase: 'music_roanoke_chase', wreck: 'music_wreck', boss: 'music_wreck_boss', goodbye: 'music_goodbye', suspense: 'music_suspense' };
  const fallback = { rome: 'explore', arena: 'battle', dogfight: 'battle', chase: 'battle', wreck: 'wonder', boss: 'battle', goodbye: 'opening', suspense: 'mystery' };
  for (const k in music) { const f = Mu + music[k] + '.m4a'; if (assets.has(f)) reg['music:' + k] = f; }
  for (const k in fallback) if (!reg['music:' + k] && reg['music:' + fallback[k]]) reg['music:' + k] = reg['music:' + fallback[k]];
  // one-shot stingers: ctx.audio.play('sting_triumph', { bus: 'music' })  ·  'sting_radio'
  for (const k of ['sting_triumph', 'sting_radio']) { const f = Mu + k + '.m4a'; if (assets.has(f)) reg[k] = f; }
  for (const f of assets.list(A)) { const k = f.slice(A.length).replace(/(_loop)?\.m4a$/, ''); reg['amb:' + k] = f; if (k.startsWith('amb_')) reg['amb:' + k.slice(4)] = f; }
  audio.register(reg);
}
