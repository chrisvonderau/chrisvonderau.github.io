// The four relay masts, shared by the choice moment and the beach hub so the player recognises each one.
import * as THREE from 'three';
import { GeoBatch, glow } from '../engine/props.js';

export const RELAY_IDS = ['rome', 'flight19', 'roanoke', 'wreck'];
export const RELAY = {
  rome:     { name: 'Ninth Legion',    color: 0xff9030, recruit: 'marcus'  },
  flight19: { name: 'Flight 19',       color: 0x58aaff, recruit: 'taylor'  },
  roanoke:  { name: 'Roanoke Colony',  color: 0xffcc55, recruit: 'dare'    },
  wreck:    { name: 'City of Z',       color: 0x28f0c0, recruit: 'fawcett' },
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * buildRelay(id) → { object, height, setLevel(0..1), setBreak(0..1), update(t), top(v3) }
 * level lights the mast from the ground up (so it dies from the top down); break folds the upper half over.
 */
export function buildRelay(id) {
  const color = RELAY[id].color, H = 17, hinge = 9, root = new THREE.Group(), upper = new THREE.Group();
  upper.position.y = hinge; root.add(upper);
  const std = (c, r = 0.8, m = 0.1) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const low = new GeoBatch(), high = new GeoBatch(), lamps = [];
  // add a piece in mast coordinates; it lands in the half that folds or the half that stays
  const add = (mat, geo, x, y, z, rot = [0, 0, 0], sc = 1) => (y >= hinge ? high : low).add(mat, geo, { pos: [x, y >= hinge ? y - hinge : y, z], rot, scale: sc });
  const strut = (mat, a, b, r) => {          // a cylinder from a to b, split at the hinge
    if (a.y < hinge - 0.01 && b.y > hinge + 0.01) { const m = a.clone().lerp(b, (hinge - a.y) / (b.y - a.y)); strut(mat, a, m, r); strut(mat, m, b, r); return; }
    const up = (a.y + b.y) / 2 >= hinge, d = b.clone().sub(a), g = new THREE.CylinderGeometry(r * 0.85, r, d.length(), 6);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
    (up ? high : low).add(mat, g, { pos: [(a.x + b.x) / 2, (a.y + b.y) / 2 - (up ? hinge : 0), (a.z + b.z) / 2] });
  };
  const lamp = (y, geo, x = 0, z = 0, rot) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false, fog: false }));
    m.position.set(x, y >= hinge ? y - hinge : y, z); if (rot) m.rotation.set(...rot); (y >= hinge ? upper : root).add(m); lamps.push({ m, y });
  };
  const stone = std(0x77706a, 0.95), wood = std(0x5a4028, 0.9), thatch = std(0x8a7446, 1), bronze = std(0xb8863a, 0.4, 0.75), steel = std(0x8a949e, 0.45, 0.7), dark = std(0x1a2a30, 0.3, 0.6), red = std(0x8c1c16, 0.8);
  add(stone, new THREE.CylinderGeometry(2.7, 3.1, 0.7, 10), 0, 0.35, 0);
  add(stone, new THREE.CylinderGeometry(2.0, 2.4, 0.6, 10), 0, 1.0, 0);

  if (id === 'rome') {          // the legion's shields, beaten into one long antenna
    strut(wood, V(0, 1.2, 0), V(0, H, 0), 0.34);
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; strut(wood, V(Math.cos(a) * 2, 1.2, Math.sin(a) * 2), V(0, 7.5, 0), 0.14); }
    for (let i = 0; i < 6; i++) {
      const y = 3 + i * 2.1, w = 3.3 - i * 0.3;
      add(wood, new THREE.BoxGeometry(w, 0.16, 0.16), 0, y, 0);
      for (const s of [-1, 1]) {
        add(red, new THREE.CylinderGeometry(0.72, 0.72, 0.1, 20), s * w / 2, y, 0.05, [Math.PI / 2, 0, 0], [1, 1, 1.15]);
        add(bronze, new THREE.TorusGeometry(0.72, 0.07, 6, 22), s * w / 2, y, 0.1, [0, 0, 0], [1, 1.15, 1]);
        lamp(y, new THREE.SphereGeometry(0.24, 12, 8), s * w / 2, 0.22);
      }
    }
    for (const s of [-1, 1]) add(bronze, new THREE.BoxGeometry(1.5, 0.14, 0.5), s * 0.85, H + 0.15, 0, [0, 0, s * 0.5]);
  } else if (id === 'flight19') {          // a lattice radio mast rigged from airframe tube
    const at = (k, y) => { const a = k * Math.PI / 2 + Math.PI / 4, r = 2.1 - (y / H) * 1.75; return V(Math.cos(a) * r, y, Math.sin(a) * r); };
    for (let k = 0; k < 4; k++) { strut(steel, at(k, 1.2), at(k, H), 0.13); for (let y = 1.2; y < H - 2; y += 2.6) { strut(steel, at(k, y), at(k + 1, y + 2.6), 0.055); strut(steel, at(k, y + 2.6), at(k + 1, y + 2.6), 0.055); } }
    for (let i = 0; i < 6; i++) { const y = 3.2 + i * 2.5; for (const k of [0, 1]) { const p = at(k, y); lamp(y, new THREE.SphereGeometry(0.23, 10, 8), p.x * 1.12, p.z * 1.12); } }
    add(steel, new THREE.SphereGeometry(1.3, 20, 10, 0, 6.283, 0, 0.9), 0, H - 1.3, 1.5, [-2.0, 0, 0]);
  } else if (id === 'roanoke') {          // a timber watchtower carrying a ladder of lanterns
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) strut(wood, V(x * 1.8, 1, z * 1.8), V(x * 0.9, 10.5, z * 0.9), 0.22);
    for (const y of [4, 7]) for (const s of [-1, 1]) { const w = 3.4 - y * 0.15; add(wood, new THREE.BoxGeometry(w, 0.18, 0.18), 0, y, s * w / 2); add(wood, new THREE.BoxGeometry(0.18, 0.18, w), s * w / 2, y, 0); }
    add(wood, new THREE.BoxGeometry(3.4, 0.25, 3.4), 0, 10.5, 0);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) strut(wood, V(x * 1.4, 10.5, z * 1.4), V(x * 1.4, 12.6, z * 1.4), 0.12);
    add(thatch, new THREE.ConeGeometry(2.8, 2.2, 4), 0, 13.7, 0, [0, Math.PI / 4, 0]);
    strut(wood, V(0, 14.5, 0), V(0, H, 0), 0.13);
    for (const y of [3.4, 6.4, 8.8]) for (const s of [-1, 1]) lamp(y, new THREE.BoxGeometry(0.34, 0.46, 0.34), s * (2 - y * 0.1), 1.9 - y * 0.09);
    lamp(11.5, new THREE.SphereGeometry(0.75, 14, 10)); lamp(16, new THREE.SphereGeometry(0.34, 10, 8));
  } else {          // the city's own spire: black glass and rings that wake
    add(dark, new THREE.ConeGeometry(1.7, 9.5, 6), 0, 5.6, 0); add(dark, new THREE.ConeGeometry(1.1, 7.5, 6), 0, 12.6, 0);
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; add(dark, new THREE.ConeGeometry(0.45, 4.5, 5), Math.cos(a) * 2.2, 3, Math.sin(a) * 2.2, [-Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25]); }
    for (let i = 0; i < 5; i++) lamp(3.4 + i * 2.7, new THREE.TorusGeometry(1.9 - i * 0.26, 0.11, 8, 32), 0, 0, [Math.PI / 2 + (i % 2 ? 0.14 : -0.14), 0, 0]);
    lamp(H - 0.4, new THREE.OctahedronGeometry(0.75));
  }
  const bl = low.build(), bh = high.build(); root.add(bl); upper.add(bh);

  const head = glow(color, 6, 1.6); head.position.y = H + 0.4 - hinge; head.material.fog = false; upper.add(head);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.3, 160, 12, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  beam.position.y = H + 80; beam.renderOrder = 14; root.add(beam);
  lamps.sort((a, b) => a.y - b.y);
  let level = 0, brk = 0;
  const base = new THREE.Color(color), off = new THREE.Color(0x0c0a0a), headSize = head.scale.x;
  const api = {
    object: root, height: H,
    setLevel(v) { level = clamp(v, 0, 1); },
    setBreak(k) { brk = clamp(k, 0, 1); upper.rotation.z = -1.95 * brk; upper.rotation.x = 0.2 * brk; },
    top(out = new THREE.Vector3()) { root.updateMatrixWorld(true); return upper.localToWorld(out.set(0, H - hinge, 0)); },
    update(t) {
      const n = lamps.length;
      lamps.forEach((l, i) => { const k = clamp(level * (n + 0.5) - i, 0, 1); l.m.material.color.copy(off).lerp(base, k); if (k > 0) l.m.material.color.multiplyScalar(1 + k * (1.5 + Math.sin(t * 6 + i * 1.7) * 0.35)); });
      const full = clamp((level - 0.85) / 0.15, 0, 1);
      head.material.opacity = full; head.visible = full > 0.01; head.scale.setScalar(headSize * (1 + Math.sin(t * 3) * 0.08));
      beam.visible = full > 0.01 && brk < 0.05; beam.material.opacity = full * (0.34 + Math.sin(t * 4.3) * 0.05);
    },
  };
  api.update(0);
  return api;
}
