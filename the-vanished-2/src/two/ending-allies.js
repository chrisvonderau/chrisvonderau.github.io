// What the four communities build when somebody powers their relay — and what is left when somebody strips it.
// Each maker returns { object, set(k 0..1), update(dt) }. A stripped community is the same place with the lights off.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glow } from '../engine/props.js';
import { buildAvenger } from '../regions/flight19/avenger.js';

const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6, metalness: 0.2 }, o));
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const UP = new THREE.Vector3(0, 1, 0);
function rod(list, a, b, r) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 5);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); list.push(g);
}
const merged = (list, mat) => { const g = mergeGeometries(list, false); list.forEach((x) => x.dispose()); return new THREE.Mesh(g, mat); };

/** A camp fire seen from far off: two cones of flame, a glow, no real light. */
export function makeBonfire(size = 1) {
  const o = new THREE.Group();
  const logs = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; rod(logs, new THREE.Vector3(Math.cos(a) * size, 0.15, Math.sin(a) * size), new THREE.Vector3(-Math.cos(a) * size, 0.4, -Math.sin(a) * size), size * 0.12); }
  o.add(merged(logs, M(0x2c1d12)));
  const fm = new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  const flame = new THREE.Group();
  for (const [r, h] of [[0.7, 2.4], [0.4, 1.5]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(r * size, h * size, 7, 1, true), fm); c.position.y = h * size / 2; flame.add(c); }
  o.add(flame);
  const halo = glow(0xffa04a, 8 * size, 1.4); halo.position.y = 1.4 * size; o.add(halo);
  let t = Math.random() * 9, k = 0;
  return { object: o, set(v) { k = clamp01(v); flame.visible = halo.visible = k > 0.01; },
    update(dt) { if (k <= 0.01) return; t += dt; const f = 0.85 + 0.15 * Math.sin(t * 11) + 0.1 * Math.sin(t * 23); flame.scale.set(k, k * f, k); halo.scale.setScalar(8 * size * k * (0.9 + 0.1 * f)); } };
}

/** The Ninth: a lattice mast clad in their own shields, run up over the camp. h = full height in metres. */
export function makeNinth({ h = 40, lit = true } = {}) {
  const o = new THREE.Group(), mast = new THREE.Group(); o.add(mast);
  const w = h * 0.11, list = [], V = (x, y, z) => new THREE.Vector3(x, y, z);
  const corner = (i, y) => { const k = 1 - (y / h) * 0.82, a = i * Math.PI / 2 + Math.PI / 4; return V(Math.cos(a) * w * k, y, Math.sin(a) * w * k); };
  for (let s = 0; s < 6; s++) for (let i = 0; i < 4; i++) { const y0 = h * s / 6, y1 = h * (s + 1) / 6; rod(list, corner(i, y0), corner(i, y1), h * 0.006); rod(list, corner(i, y1), corner(i + 1, y1), h * 0.004); rod(list, corner(i, y0), corner(i + 1, y1), h * 0.0035); }
  rod(list, V(0, h, 0), V(0, h * 1.14, 0), h * 0.004);
  mast.add(merged(list, M(0x8a6a3a, { metalness: 0.7, roughness: 0.4 })));
  const shield = new THREE.CylinderGeometry(h * 0.032, h * 0.032, h * 0.006, 12); shield.rotateX(Math.PI / 2);
  const boss = new THREE.SphereGeometry(h * 0.01, 8, 6); boss.translate(0, 0, h * 0.005);
  const n = 20, red = new THREE.InstancedMesh(shield, M(0x8c1c1c, { metalness: 0.45, roughness: 0.45, emissive: 0x300404 }), n), gold = new THREE.InstancedMesh(boss, M(0xd9aa4a, { metalness: 0.8, roughness: 0.3 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1);
  for (let i = 0; i < n; i++) { const side = i % 4, y = h * (0.1 + 0.8 * i / n), a = side * Math.PI / 2, k = 1 - (y / h) * 0.82, r = w * k * 0.74; q.setFromAxisAngle(UP, a); m.compose(V(Math.sin(a) * r, y, Math.cos(a) * r), q, one); red.setMatrixAt(i, m); gold.setMatrixAt(i, m); }
  mast.add(red, gold);
  const tip = glow(0xffd070, h * 0.22, 2.2); tip.position.y = h * 1.14; o.add(tip);
  const rings = []; const rm = new THREE.MeshBasicMaterial({ color: 0xffd070, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 4, 40), rm.clone()); r.rotation.x = Math.PI / 2; r.position.y = h * 1.14; o.add(r); rings.push(r); }
  let k = 0, t = 0;
  const api = { object: o, tipY: h * 1.14,
    set(v) { k = lit ? clamp01(v) : 0; mast.scale.y = lit ? 0.06 + 0.94 * clamp01(k * 1.25) : 0.16; if (!lit) mast.rotation.z = 0.12; tip.visible = lit && k > 0.8; },
    update(dt) { t += dt; const on = lit && k > 0.85; for (let i = 0; i < 3; i++) { const p = (t * 0.45 + i / 3) % 1; rings[i].visible = on; rings[i].scale.setScalar(1 + p * h * 0.5); rings[i].material.opacity = (1 - p) * 0.7; } if (tip.visible) tip.scale.setScalar(h * 0.22 * (0.9 + 0.12 * Math.sin(t * 7))); } };
  api.set(0); return api;
}

/** The Lost Colony: a few houses and a chain of signal fires along the shore. `span` metres long, running along +Z. */
export async function makeColony(assets, { span = 120, fires = 7, houses = 4, lit = true, ground = () => 0 } = {}) {
  const o = new THREE.Group(), beacons = [], windows = [], V = 'assets/models/props/village/';
  const names = ['house_1', 'house_2', 'house_3', 'inn'];
  for (let i = 0; i < houses; i++) {
    const m = await assets.model(V + names[i % 4] + '.glb', { scale: 2.2 });
    const z = span * (i + 0.5) / houses - span / 2, x = 5 + (i % 2) * 6;
    if (m) {
      m.traverse((n) => { if (n.isMesh && n.material && n.material.name === 'Windows') { n.material = n.material.clone(); n.material.emissive = new THREE.Color(0xffb060); n.material.emissiveIntensity = 0; windows.push(n.material); } });
      m.position.set(x, ground(x, z), z); m.rotation.y = -Math.PI / 2 + (i % 3 - 1) * 0.2; o.add(m);
    } else { const box = new THREE.Mesh(new THREE.BoxGeometry(5, 4, 6), M(0x6a5a48)); box.position.set(x, ground(x, z) + 2, z); o.add(box); }
  }
  for (let i = 0; i < fires; i++) { const f = makeBonfire(1.3), z = span * i / Math.max(1, fires - 1) - span / 2; f.object.position.set(-4, ground(-4, z), z); o.add(f.object); beacons.push(f); }
  const api = { object: o,
    set(v) { const k = lit ? clamp01(v) : 0; beacons.forEach((f, i) => f.set(clamp01(k * (fires + 1) - i))); for (const w of windows) w.emissiveIntensity = k * 2.2; },
    update(dt) { for (const f of beacons) f.update(dt); } };
  api.set(0); return api;
}

/** Flight 19: five Avengers. Scenes move `planes[i].object` themselves; spin() keeps the propellers honest. */
export function makeSquadron({ count = 5, lit = true } = {}) {
  const o = new THREE.Group(), planes = [];
  for (let i = 0; i < count; i++) {
    const p = buildAvenger({ fold: lit ? 0 : 1, crew: lit, finBands: i === 0 ? 2 : 0 }); o.add(p.object); planes.push(p);
    p.object.traverse((n) => { if (n.isMesh) n.castShadow = false; });
    if (lit) { const l = glow(i % 2 ? 0xff5040 : 0x60ff90, 1.6, 2); l.position.set(i % 2 ? 8 : -8, 0.6, 0); p.object.add(l); p.setGear(false, true); }
  }
  return { object: o, planes, lit, update(dt) { for (const p of planes) p.spin(dt, lit ? 0.85 : 0); } };
}

/** Fawcett's city: spires that stand up out of the sea, and the beam that opens the sky. h = tallest spire. */
export function makeCity({ h = 90, radius = 60, inner = 0.45, lit = true, beam = true, seed = 5, corridor = 0 } = {}) {
  const o = new THREE.Group(), body = new THREE.Group(); o.add(body);
  let s = seed * 977; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const hull = [], seams = [], caps = [];
  for (let i = 0; i < 22; i++) {
    const a = i * 2.39996, r = radius * (inner + (1 - inner) * rnd()), cx = Math.cos(a) * r, x = Math.abs(cx) < corridor ? (cx < 0 ? -1 : 1) * (corridor + Math.abs(cx)) : cx, z = Math.sin(a) * r * 0.6, hh = h * (0.3 + 0.7 * rnd()), w = h * (0.022 + 0.03 * rnd());
    const c = new THREE.CylinderGeometry(w * 0.55, w, hh, 6); c.translate(x, hh / 2, z); hull.push(c);
    const tip = new THREE.OctahedronGeometry(w * 0.8); tip.scale(1, 2.6, 1); tip.translate(x, hh + w * 2.2, z); caps.push(tip);
    for (const f of [0.35, 0.62, 0.86]) { const ring = new THREE.CylinderGeometry(w * (1.03 - 0.45 * f), w * (1.04 - 0.45 * f), hh * 0.012 + 0.2, 6, 1, true); ring.translate(x, hh * f, z); seams.push(ring); }
  }
  const lineM = new THREE.MeshBasicMaterial({ color: 0x35ffd0, toneMapped: false }), capM = lineM.clone();
  body.add(merged(hull, M(0x22353d, { metalness: 0.75, roughness: 0.38, emissive: 0x04181a })), merged(seams, lineM), merged(caps, capM));
  const beamM = new THREE.MeshBasicMaterial({ color: 0x5fffe0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const bm = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.02, h * 0.07, h * 9, 16, 1, true), beamM); bm.position.y = h * 4.5; o.add(bm);
  const heart = glow(0x5fffe0, h * 0.6, 1.5); heart.position.y = h * 0.9; o.add(heart);
  const off = new THREE.Color(0x0b2426), on = new THREE.Color(0x35ffd0).multiplyScalar(2);
  let k = 0, t = 0;
  const api = { object: o,
    set(v) { k = lit ? clamp01(v) : 0; body.position.y = lit ? -h * 1.3 * (1 - clamp01(k * 1.2)) : -h * 0.72; lineM.color.copy(off).lerp(on, k); capM.color.copy(lineM.color); beamM.opacity = beam ? clamp01((k - 0.75) * 4) * 0.55 : 0; bm.visible = beamM.opacity > 0; heart.visible = k > 0.5; },
    update(dt) { t += dt; if (bm.visible) bm.scale.set(1 + 0.12 * Math.sin(t * 9), 1, 1 + 0.12 * Math.cos(t * 7)); } };
  api.set(0); return api;
}

/** A plain wooden boat with a sail, for the ones who came the slow way. Bow toward +Z. */
export function makeBoat(sail = 0xe8dcc0) {
  const o = new THREE.Group();
  const hull = new THREE.CylinderGeometry(1.5, 1.5, 7, 12, 4, false, Math.PI / 2, Math.PI); hull.rotateX(Math.PI / 2); hull.rotateZ(-Math.PI / 2);
  const p = hull.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 - Math.pow(Math.abs(p.getZ(i)) / 3.6, 2.4) * 0.85; p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * 0.7); } hull.computeVertexNormals();
  const wood = M(0x6a4428, { side: THREE.DoubleSide }); o.add(new THREE.Mesh(hull, wood));
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 5.4, 8), wood); mast.position.y = 2.4; o.add(mast);
  const s = new THREE.PlaneGeometry(2.8, 3, 8, 1), sp = s.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.cos(sp.getX(i) / 1.4 * Math.PI / 2) * 0.6); s.computeVertexNormals();
  const sm = new THREE.Mesh(s, M(sail, { side: THREE.DoubleSide, roughness: 0.9 })); sm.position.set(0, 3.2, 0.12); o.add(sm);
  return o;
}
