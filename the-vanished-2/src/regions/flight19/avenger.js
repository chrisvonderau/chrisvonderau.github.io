// Procedural Grumman TBM Avenger-style torpedo bomber. Local +Z = nose, +Y = up, origin on the thrust line
// roughly at the centre of gravity. Everything is baked into a handful of vertex-coloured meshes so one
// aircraft costs ~9 draw calls. No text, no real markings beyond a plain star-and-bar shape.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const SEA_BLUE = 0x152c4c, SEA_BLUE_HI = 0x21426a, DARK = 0x14181d, STEEL = 0x8b939b, TYRE = 0x0d0e10, KHAKI = 0x9a8c62, LEATHER = 0x4a321f;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();

let SHARED = null;
function shared() {
  if (SHARED) return SHARED;
  const mark = (o) => { o.userData.shared = true; return o; };
  // insignia: white star between two white bars (transparent ground), plain geometry only
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
  g.clearRect(0, 0, 256, 128); g.fillStyle = 'rgba(244,244,238,0.96)';
  g.fillRect(14, 46, 62, 36); g.fillRect(180, 46, 62, 36);
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 19 : 50; g[i ? 'lineTo' : 'moveTo'](128 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill();
  g.strokeStyle = 'rgba(244,244,238,0.9)'; g.lineWidth = 4; g.beginPath(); g.arc(128, 64, 56, 0.62, Math.PI - 0.62); g.stroke(); g.beginPath(); g.arc(128, 64, 56, Math.PI + 0.62, -0.62); g.stroke();
  const insignia = mark(new THREE.CanvasTexture(cv)); insignia.colorSpace = THREE.SRGBColorSpace; insignia.anisotropy = 4;
  // propeller blur disc
  const pv = document.createElement('canvas'); pv.width = pv.height = 128; const p = pv.getContext('2d');
  const gr = p.createRadialGradient(64, 64, 6, 64, 64, 64);
  gr.addColorStop(0, 'rgba(20,22,26,0.0)'); gr.addColorStop(0.16, 'rgba(30,34,40,0.42)'); gr.addColorStop(0.8, 'rgba(40,46,54,0.2)'); gr.addColorStop(0.9, 'rgba(240,200,60,0.5)'); gr.addColorStop(0.97, 'rgba(240,200,60,0.34)'); gr.addColorStop(1, 'rgba(240,200,60,0)');
  p.fillStyle = gr; p.fillRect(0, 0, 128, 128);
  p.globalCompositeOperation = 'lighter'; p.translate(64, 64);
  for (let i = 0; i < 3; i++) { p.rotate(Math.PI * 2 / 3); const lg = p.createLinearGradient(0, -18, 0, 18); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.14)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); p.fillStyle = lg; p.beginPath(); p.moveTo(0, 0); p.lineTo(62, -20); p.lineTo(62, 20); p.closePath(); p.fill(); }
  const disc = mark(new THREE.CanvasTexture(pv)); disc.colorSpace = THREE.SRGBColorSpace;
  SHARED = {
    paint: mark(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0.18 })),
    glass: mark(new THREE.MeshStandardMaterial({ color: 0x9fc6dc, roughness: 0.08, metalness: 0.85, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true })),
    decal: mark(new THREE.MeshStandardMaterial({ map: insignia, transparent: true, roughness: 0.6, metalness: 0.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })),
    disc: mark(new THREE.MeshBasicMaterial({ map: disc, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0, forceSinglePass: true })),
  };
  return SHARED;
}

// ---------------------------------------------------------------------------------------------- geometry helpers
class Bake {
  constructor() { this.list = []; }
  /** Add a geometry (consumed) with a transform and a flat colour. */
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    _m.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)); g.applyMatrix4(_m);
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count, col = new Float32Array(n * 3); _c.set(color);
    for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.list.push(g); return this;
  }
  mesh(material, cast = true) {
    const g = mergeGeometries(this.list, false); for (const x of this.list) x.dispose(); this.list.length = 0;
    const m = new THREE.Mesh(g, material); m.castShadow = cast; m.receiveShadow = cast; return m;
  }
}

/** Lofted body along Z through elliptical stations [{z,w,h,cy,p}] (p = squareness, 1 = ellipse). Smooth normals, capped. */
function loft(stations, seg = 18) {
  const pos = [], idx = [], n = stations.length;
  for (const s of stations) for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), p = s.p ?? 0.86;
    pos.push(Math.sign(c) * Math.pow(Math.abs(c), p) * s.w, (s.cy || 0) + Math.sign(sn) * Math.pow(Math.abs(sn), p) * s.h * (sn < 0 ? (s.belly ?? 1) : 1), s.z);
  }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg, c = a + seg, d = b + seg; idx.push(a, c, b, b, c, d); }
  const c0 = pos.length / 3; pos.push(0, stations[0].cy || 0, stations[0].z); const c1 = c0 + 1; pos.push(0, stations[n - 1].cy || 0, stations[n - 1].z);
  for (let i = 0; i < seg; i++) { idx.push(c0, i, (i + 1) % seg); idx.push(c1, (n - 1) * seg + (i + 1) % seg, (n - 1) * seg + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

const FOIL = [[0, 0], [0.03, 0.42], [0.12, 0.8], [0.3, 1], [0.55, 0.82], [0.8, 0.42], [1, 0.03], [0.8, -0.16], [0.55, -0.3], [0.3, -0.4], [0.12, -0.36], [0.03, -0.22]];
/** Aerofoil surface between sections [{le:[x,y,z], te:[x,y,z], up:[x,y,z], t: thickness (m)}]. */
function foil(sections) {
  const pos = [], idx = [], k = FOIL.length;
  for (const s of sections) for (const [c, y] of FOIL) pos.push(s.le[0] + (s.te[0] - s.le[0]) * c + s.up[0] * y * s.t, s.le[1] + (s.te[1] - s.le[1]) * c + s.up[1] * y * s.t, s.le[2] + (s.te[2] - s.le[2]) * c + s.up[2] * y * s.t);
  for (let j = 0; j < sections.length - 1; j++) for (let i = 0; i < k; i++) { const a = j * k + i, b = j * k + (i + 1) % k, c = a + k, d = b + k; idx.push(a, c, b, b, c, d); }
  for (const j of [0, sections.length - 1]) for (let i = 1; i < k - 1; i++) { if (j === 0) idx.push(j * k, j * k + i, j * k + i + 1); else idx.push(j * k, j * k + i + 1, j * k + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const flat = g.toNonIndexed(); g.dispose(); flat.computeVertexNormals(); return flat;
}
function fixWinding(g) {   // make sure the faces point away from the centroid (helper for mirrored / hand-built parts)
  g.computeBoundingBox(); const ctr = g.boundingBox.getCenter(new THREE.Vector3()); const p = g.attributes.position, nrm = g.attributes.normal; let out = 0, inn = 0;
  for (let i = 0; i < p.count; i += 3) { const d = (p.getX(i) - ctr.x) * nrm.getX(i) + (p.getY(i) - ctr.y) * nrm.getY(i) + (p.getZ(i) - ctr.z) * nrm.getZ(i); if (d >= 0) out++; else inn++; }
  if (inn > out) { const a = p.array; for (let i = 0; i < p.count; i += 3) { for (let c = 0; c < 3; c++) { const t = a[(i + 1) * 3 + c]; a[(i + 1) * 3 + c] = a[(i + 2) * 3 + c]; a[(i + 2) * 3 + c] = t; } } g.computeVertexNormals(); }
  return g;
}

function wingPanel(side) {   // outer, folding panel: hinge at x = ±2.15 out to the tip, with dihedral
  const s = side;
  return fixWinding(foil([
    { le: [s * 2.15, 0.0, 1.72], te: [s * 2.15, 0.02, -1.55], up: [0, 1, 0], t: 0.34 },
    { le: [s * 5.2, 0.34, 1.42], te: [s * 5.2, 0.36, -1.22], up: [-s * 0.11, 0.99, 0], t: 0.25 },
    { le: [s * 7.7, 0.62, 1.12], te: [s * 7.7, 0.64, -0.82], up: [-s * 0.11, 0.99, 0], t: 0.16 },
    { le: [s * 8.25, 0.68, 0.72], te: [s * 8.25, 0.69, -0.52], up: [-s * 0.11, 0.99, 0], t: 0.07 },
  ]));
}

// ---------------------------------------------------------------------------------------------- the aircraft
/**
 * buildAvenger({ trim: hex | null (cowl ring colour), finBands: 0..2, fold: 0..1 (>0 = hinged outer wings), turret: bool (articulated), crew: true, shadows: true })
 * → { object, prop, turret, gun, gear, hook, muzzles:[Vector3 local ×2], turretMuzzle, setGear(on), setFold(k),
 *     spin(dt, throttle 0..1), groundY (wheel contact below origin), groundPitch (tail-dragger attitude) }
 */
export function buildAvenger(o = {}) {
  const S = shared(), root = new THREE.Group(); root.name = 'avenger';
  const body = new Bake(), cast = o.shadows !== false;
  const blue = SEA_BLUE, hi = SEA_BLUE_HI;

  // fuselage: deep-bellied and stout
  body.add(loft([
    { z: 3.62, w: 0.80, h: 0.84, cy: 0.0 }, { z: 2.7, w: 0.83, h: 0.98, cy: -0.06, belly: 1.08 }, { z: 1.4, w: 0.84, h: 1.02, cy: -0.1, belly: 1.2 },
    { z: -0.4, w: 0.82, h: 1.0, cy: -0.1, belly: 1.22 }, { z: -2.2, w: 0.72, h: 0.9, cy: -0.04, belly: 1.14 }, { z: -3.5, w: 0.56, h: 0.7, cy: 0.1, belly: 0.95 },
    { z: -4.9, w: 0.36, h: 0.5, cy: 0.28 }, { z: -6.2, w: 0.14, h: 0.3, cy: 0.42 }, { z: -6.75, w: 0.04, h: 0.14, cy: 0.48 },
  ], 20), blue);
  // cowl + engine face
  body.add(new THREE.CylinderGeometry(0.9, 0.84, 1.5, 24, 1, true), blue, 0, 0, 4.35, Math.PI / 2, 0, 0);
  body.add(new THREE.TorusGeometry(0.84, 0.085, 10, 28), o.trim ?? hi, 0, 0, 5.1);
  body.add(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 20), DARK, 0, 0, 4.7, Math.PI / 2, 0, 0);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; body.add(new THREE.CylinderGeometry(0.1, 0.12, 0.42, 7), STEEL, Math.cos(a) * 0.46, Math.sin(a) * 0.46, 4.86, 0, 0, a - Math.PI / 2); }
  body.add(new THREE.CylinderGeometry(0.2, 0.26, 0.36, 12), STEEL, 0, 0, 4.98, Math.PI / 2, 0, 0);
  for (let i = 0; i < 8; i++) { const a = -0.75 + i * 0.22; for (const sd of [-1, 1]) body.add(new THREE.BoxGeometry(0.03, 0.2, 0.3), hi, sd * Math.cos(a) * 0.9, Math.sin(a) * 0.9, 3.72, 0, 0, sd * a * -1); }
  for (const sd of [-1, 1]) body.add(new THREE.CylinderGeometry(0.06, 0.07, 0.5, 8), 0x3a2e26, sd * 0.86, -0.42, 3.4, Math.PI / 2 - 0.12, 0, 0);
  // wing centre section (fixed) + hinge fairings
  body.add(fixWinding(foil([{ le: [-2.15, 0, 1.72], te: [-2.15, 0.02, -1.55], up: [0, 1, 0], t: 0.36 }, { le: [2.15, 0, 1.72], te: [2.15, 0.02, -1.55], up: [0, 1, 0], t: 0.36 }])), blue);
  for (const sd of [-1, 1]) { body.add(new THREE.BoxGeometry(0.07, 0.44, 3.2), DARK, sd * 2.15, 0.06, 0.08); body.add(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 6), STEEL, sd * 2.75, 0.0, 1.95, Math.PI / 2, 0, 0); }
  // tail: fin with rudder line, tailplane
  body.add(fixWinding(foil([
    { le: [0, 0.55, -4.25], te: [0, 0.5, -6.85], up: [1, 0, 0], t: 0.15 }, { le: [0, 1.7, -5.0], te: [0, 1.7, -7.0], up: [1, 0, 0], t: 0.13 },
    { le: [0, 2.55, -5.55], te: [0, 2.55, -7.02], up: [1, 0, 0], t: 0.1 }, { le: [0, 2.95, -6.05], te: [0, 2.95, -6.8], up: [1, 0, 0], t: 0.05 },
  ])), blue);
  body.add(new THREE.BoxGeometry(0.2, 2.3, 0.035), DARK, 0, 1.65, -6.28, 0.07, 0, 0);
  for (let b = 0; b < (o.finBands || 0); b++) body.add(new THREE.BoxGeometry(0.185, 0.2, 1.5 - b * 0.3), 0xe8e8e0, 0, 2.0 + b * 0.36, -6.05 - b * 0.08);
  for (const sd of [-1, 1]) body.add(fixWinding(foil([{ le: [sd * 0.12, 0.62, -4.95], te: [sd * 0.12, 0.62, -6.75], up: [0, 1, 0], t: 0.16 }, { le: [sd * 2.6, 0.7, -5.45], te: [sd * 2.6, 0.7, -6.72], up: [0, 1, 0], t: 0.1 }, { le: [sd * 3.1, 0.72, -5.9], te: [sd * 3.1, 0.72, -6.6], up: [0, 1, 0], t: 0.05 }])), blue);
  // greenhouse frame: sill, hoops, spine
  const hoop = (z, w, h, y0) => { const pts = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * w, y0 + Math.sin(a) * h, z)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.03, 5, false); };
  const GH = [[2.42, 0.4, 0.3, 0.78], [1.95, 0.56, 0.66, 0.78], [1.25, 0.6, 0.74, 0.78], [0.5, 0.6, 0.76, 0.78], [-0.3, 0.6, 0.74, 0.78], [-1.1, 0.58, 0.68, 0.78], [-1.75, 0.52, 0.56, 0.76]];
  for (const [z, w, h, y0] of GH) body.add(hoop(z, w, h, y0), hi);
  body.add(new THREE.BoxGeometry(0.05, 0.05, 3.9), hi, 0, 1.5, 0.1, -0.02, 0, 0);
  for (const sd of [-1, 1]) body.add(new THREE.BoxGeometry(0.05, 0.06, 4.2), hi, sd * 0.6, 0.79, 0.32);
  body.add(new THREE.CylinderGeometry(0.66, 0.7, 0.16, 18), hi, 0, 0.8, -2.42);                                  // turret ring
  body.add(new THREE.BoxGeometry(0.7, 0.34, 1.3), blue, 0, -1.16, -2.55, 0.1, 0, 0);                              // ventral gun tunnel step
  body.add(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 5), DARK, 0, 1.92, 0.7, 0, 0, 0);                           // radio mast
  // crew silhouettes under the glass
  if (o.crew !== false) for (const z of [1.5, -0.1]) { body.add(new THREE.SphereGeometry(0.17, 10, 8), LEATHER, 0, 1.2, z); body.add(new THREE.BoxGeometry(0.5, 0.42, 0.3), KHAKI, 0, 0.9, z - 0.05); body.add(new THREE.BoxGeometry(0.36, 0.26, 0.12), 0xe8b818, 0, 0.92, z + 0.12); }
  // decal quads are collected and merged into one mesh (or parented to a folding wing)
  const decalQuad = (w, h, x, y, z, rx, ry, rz) => { const g = new THREE.PlaneGeometry(w, h); _m.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'ZXY')), new THREE.Vector3(1, 1, 1)); g.applyMatrix4(_m); return g; };
  const decals = [];
  for (const sd of [-1, 1]) decals.push(decalQuad(1.9, 0.95, sd * 0.705, 0.02, -2.85, 0, sd * (Math.PI / 2 + 0.085), 0));

  // outer wings: baked into the body unless this aircraft folds them
  const folding = (o.fold || 0) > 0, wings = [];
  const wingBits = (bk, sd, ox, oy, oz) => {
    bk.add(wingPanel(sd), blue, ox, oy, oz);
    bk.add(new THREE.BoxGeometry(2.4, 0.02, 0.05), DARK, sd * 5.9 + ox, 0.475 + oy, -0.6 + oz, 0, 0, sd * 0.11);        // aileron line
  };
  const wingDecal = (sd, ox, oy, oz) => decalQuad(2.7, 1.35, sd * 5.45 + ox, (sd > 0 ? 0.635 : 0.235) + oy, 0.15 + oz, sd > 0 ? -Math.PI / 2 : Math.PI / 2, 0, sd * 0.11);
  if (!folding) for (const sd of [1, -1]) { wingBits(body, sd, 0, 0, 0); decals.push(wingDecal(sd, 0, 0, 0)); }

  // dorsal ball turret with a single .50 — articulated on the player's aircraft, baked in on the others
  const turret = new THREE.Group(); turret.position.set(0, 1.22, -2.42); const gun = new THREE.Group();
  const glassGeo = [loft(GH.map(([z, w, h, y0]) => ({ z, w: w * 0.97, h: h * 0.97, cy: y0, p: 1, belly: 0.02 })), 14)];
  const turretBits = (bk, ox, oy, oz) => {
    for (let i = 0; i < 3; i++) bk.add(new THREE.TorusGeometry(0.6, 0.03, 6, 20), hi, ox, oy, oz, 0, i * Math.PI / 3, 0);
    bk.add(new THREE.TorusGeometry(0.6, 0.035, 6, 20), hi, ox, oy, oz, Math.PI / 2, 0, 0);
    bk.add(new THREE.SphereGeometry(0.17, 10, 8), LEATHER, ox, oy + 0.02, oz + 0.1); bk.add(new THREE.BoxGeometry(0.42, 0.3, 0.3), KHAKI, ox, oy - 0.24, oz + 0.1);
  };
  if (o.turret) {
    root.add(turret); const tb = new Bake(); turretBits(tb, 0, 0, 0); turret.add(tb.mesh(S.paint, false));
    const tg = new THREE.Mesh(new THREE.SphereGeometry(0.585, 16, 12), S.glass); tg.renderOrder = 2; turret.add(tg);
    turret.add(gun); const gunB = new Bake();
    gunB.add(new THREE.CylinderGeometry(0.03, 0.035, 1.25, 8), DARK, 0.12, 0, -0.75, Math.PI / 2, 0, 0); gunB.add(new THREE.BoxGeometry(0.1, 0.14, 0.4), DARK, 0.12, 0, -0.2);
    gun.add(gunB.mesh(S.paint, false)); gun.rotation.x = 0.25;
  } else {
    turretBits(body, 0, 1.22, -2.42);
    body.add(new THREE.CylinderGeometry(0.03, 0.035, 1.25, 8), DARK, 0.12, 1.42, -3.14, Math.PI / 2 - 0.25, 0, 0);
    const tg = new THREE.SphereGeometry(0.585, 16, 12); tg.translate(0, 1.22, -2.42); glassGeo.push(tg);
  }
  const bodyMesh = body.mesh(S.paint, cast); root.add(bodyMesh);

  // glass
  const glass = new THREE.Mesh(mergeGeometries(glassGeo.map((g) => { const n = g.index ? g.toNonIndexed() : g; if (n !== g) g.dispose(); n.deleteAttribute('uv'); return n; }), false), S.glass); glass.renderOrder = 2; root.add(glass);

  if (folding) for (const sd of [1, -1]) {
    const pivot = new THREE.Group(); pivot.position.set(sd * 2.2, 0.06, 1.25);
    const wb = new Bake(); wingBits(wb, sd, -sd * 2.2, -0.06, -1.25); pivot.add(wb.mesh(S.paint, cast));
    const dm = new THREE.Mesh(wingDecal(sd, -sd * 2.2, -0.06, -1.25), S.decal); dm.renderOrder = 1; pivot.add(dm);
    root.add(pivot);
    const qFold = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0.12, -sd).normalize(), new THREE.Vector3(sd, 0, 0), new THREE.Vector3(0, -1, -0.12 * sd).normalize()));
    wings.push({ pivot, qFold });
  }
  const decalMesh = new THREE.Mesh(mergeGeometries(decals, false), S.decal); decals.forEach((g) => g.dispose()); decalMesh.renderOrder = 1; root.add(decalMesh);

  // propeller: three blades + blur disc
  const prop = new THREE.Group(); prop.position.set(0, 0, 5.22); root.add(prop);
  const pb = new Bake(); pb.add(new THREE.ConeGeometry(0.2, 0.36, 12), STEEL, 0, 0, 0.1, Math.PI / 2, 0, 0);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.4; const blade = new THREE.BoxGeometry(0.26, 1.82, 0.05); blade.translate(0, 1.05, 0); const bp = blade.attributes.position; for (let v = 0; v < bp.count; v++) { const y = bp.getY(v); bp.setX(v, bp.getX(v) * (1.15 - y * 0.32)); }
    pb.add(blade, 0x15171a, 0, 0, 0, 0, 0.35, a);
    pb.add(new THREE.BoxGeometry(0.19, 0.22, 0.055), 0xe8b818, Math.sin(-a) * 1.86, Math.cos(a) * 1.86, 0, 0, 0.35, a); }
  const blades = pb.mesh(S.paint, false); prop.add(blades);
  const discMat = S.disc.clone(); const disc = new THREE.Mesh(new THREE.CircleGeometry(2.02, 28), discMat); disc.position.z = 0.02; disc.renderOrder = 3; disc.visible = false; prop.add(disc);

  // undercarriage (tail-dragger) + arrester hook
  const gear = new THREE.Group(); const gb = new Bake();
  for (const sd of [-1, 1]) {
    gb.add(new THREE.CylinderGeometry(0.075, 0.09, 1.95, 8), STEEL, sd * 1.95, -1.05, 1.0, 0.06, 0, 0);
    gb.add(new THREE.BoxGeometry(0.06, 1.2, 0.5), blue, sd * 2.08, -0.8, 1.0);
    gb.add(new THREE.CylinderGeometry(0.5, 0.5, 0.26, 18), TYRE, sd * 1.95, -2.12, 0.95, 0, 0, Math.PI / 2);
    gb.add(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12), STEEL, sd * 1.95, -2.12, 0.95, 0, 0, Math.PI / 2);
  }
  gb.add(new THREE.CylinderGeometry(0.04, 0.05, 0.6, 6), STEEL, 0, -0.42, -5.75, -0.3, 0, 0);
  gb.add(new THREE.CylinderGeometry(0.19, 0.19, 0.12, 12), TYRE, 0, -0.72, -5.84, 0, 0, Math.PI / 2);
  gb.add(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6), STEEL, 0, -0.28, -6.85, Math.PI / 2 + 0.5, 0, 0);                 // arrester hook, down with the wheels
  const gearMesh = gb.mesh(S.paint, cast); gear.add(gearMesh); root.add(gear);
  const hook = gear;

  const api = {
    object: root, prop, turret, gun, gear, hook, wings, groundY: 2.31, groundPitch: -0.247,
    /** height of the origin above the ground when the main wheels touch, for a nose-up pitch (radians) */
    wheelY(pitch) { return 2.62 * Math.cos(pitch) - 0.95 * Math.sin(pitch); },
    muzzles: [new THREE.Vector3(2.75, 0, 2.4), new THREE.Vector3(-2.75, 0, 2.4)], turretMuzzle: new THREE.Vector3(0.12, 0, -1.4),
    _rpm: 0, _gear: 1, _gearTarget: 1,
    setGear(on, instant) { api._gearTarget = on ? 1 : 0; if (instant) { api._gear = api._gearTarget; api._applyGear(); } },
    _applyGear() { const k = api._gear; gear.visible = k > 0.02; gear.scale.set(1, Math.max(0.05, k), 1); gear.position.y = (1 - k) * 0.4; },
    /** fold the outer wing panels back along the fuselage (0 = spread, 1 = folded) */
    setFold(k) { for (const w of wings) w.pivot.quaternion.identity().slerp(w.qFold, k); },
    /** call every frame: spins the propeller; throttle 0..1 (0 = stopped, 0.15 = idle) */
    spin(dt, throttle) {
      api._rpm += (throttle - api._rpm) * Math.min(1, dt * 2.2);
      prop.rotation.z -= dt * (2 + api._rpm * 58);
      const blur = THREE.MathUtils.clamp((api._rpm - 0.12) * 3.2, 0, 1); discMat.opacity = blur * 0.95; disc.visible = blur > 0.01; blades.visible = blur < 0.92;
      if (api._gear !== api._gearTarget) { api._gear += Math.sign(api._gearTarget - api._gear) * Math.min(Math.abs(api._gearTarget - api._gear), dt * 0.9); api._applyGear(); }
    },
    dispose() { discMat.dispose(); },
  };
  api.setFold(o.fold || 0); api._applyGear();
  return api;
}
