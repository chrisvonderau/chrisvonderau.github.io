// Procedural prop kit. Every function returns a THREE.Object3D positioned at the origin (feet on y=0)
// unless noted. Use real models from assets/ when they exist; these keep any scene dressed regardless.
import * as THREE from 'three';
import { makeRng } from './util.js';
import { procTexture } from './assets.js';

import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FILES } from '../assets.manifest.js';

const M = (color, rough = 0.8, metal = 0, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra));
const mesh = (geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; return m; };

// ───────────────────────────────────────────────────────────── batching
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
/**
 * Collects many small pieces and bakes them into ONE mesh per material (one draw call each).
 *   const b = new GeoBatch(); b.add(mat, geometry, { pos:[x,y,z], rot:[x,y,z], scale:1|[x,y,z] } | Matrix4, tintHex);  scene.add(b.build());
 * Geometry passed in is consumed (transformed in place) — do not reuse it. Materials get vertexColors switched on.
 */
export class GeoBatch {
  constructor() { this.groups = new Map(); }
  add(mat, geo, xf = null, color = 0xffffff) {
    let g = geo.index ? geo.toNonIndexed() : geo; if (g !== geo) geo.dispose();
    if (xf) {
      if (xf.isMatrix4) g.applyMatrix4(xf);
      else { const sc = xf.scale ?? 1; _p.fromArray(xf.pos || [0, 0, 0]); _e.fromArray(xf.rot || [0, 0, 0]); _q.setFromEuler(_e); if (Array.isArray(sc)) _s.fromArray(sc); else _s.setScalar(sc); g.applyMatrix4(_m4.compose(_p, _q, _s)); }
    }
    const n = g.attributes.position.count;
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.color || color !== 0xffffff) {
      const old = g.attributes.color, col = new Float32Array(n * 3); _c.set(color);
      for (let i = 0; i < n; i++) { col[i * 3] = _c.r * (old ? old.getX(i) : 1); col[i * 3 + 1] = _c.g * (old ? old.getY(i) : 1); col[i * 3 + 2] = _c.b * (old ? old.getZ(i) : 1); }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    g.morphAttributes = {};
    if (!this.groups.has(mat)) this.groups.set(mat, []);
    this.groups.get(mat).push(g); return this;
  }
  /** Bake an existing Object3D tree (its static meshes, in world space — position/rotate/scale the tree first) into the batch. */
  addObject(root, matOverride = null, color = 0xffffff) {
    root.updateMatrixWorld(true);
    root.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.visible) this.add(matOverride || o.material, o.geometry.clone(), o.matrixWorld, color); });
    return this;
  }
  /** → Group holding one Mesh per material. o: {castShadow=true, receiveShadow=true} */
  build(o = {}) {
    const out = new THREE.Group();
    for (const [mat, list] of this.groups) {
      const geo = list.length === 1 ? list[0] : mergeGeometries(list, false); if (!geo) continue;
      if (list.length > 1) for (const l of list) l.dispose();
      let m = mat;
      if (!m.vertexColors) {   // never flip a cached material other meshes still use: keep one vertex-coloured twin per shared material
        if (m.userData && m.userData.shared) { if (!mat.userData._vc) { const c = mat.clone(); c.userData = { shared: true }; c.vertexColors = true; mat.userData._vc = c; } m = mat.userData._vc; }
        else { m.vertexColors = true; m.needsUpdate = true; }
      }
      const mesh = new THREE.Mesh(geo, m); mesh.castShadow = o.castShadow !== false && !m.transparent; mesh.receiveShadow = o.receiveShadow !== false; out.add(mesh);
    }
    this.groups.clear(); return out;
  }
}

// ───────────────────────────────────────────────────────────── shared texture sets (loaded lazily, cached for the session)
const _sets = new Map(), _has = new Set(FILES); let _loader = null;
/** PBR maps from assets/textures/ground/<name>_* as plain material params; they fill in as they arrive. {} if the files are absent. */
export function groundSet(name, repeat = 1) {
  const key = name + '|' + repeat; if (_sets.has(key)) return _sets.get(key);
  const out = {}, base = 'assets/textures/ground/' + name; _loader = _loader || new THREE.TextureLoader();
  const load = (suffix, srgb) => { const f = base + suffix + '.jpg'; if (!_has.has(f)) return null; const t = _loader.load(f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; t.userData.shared = true; return t; };
  const d = load('_diff', true), n = load('_nor', false), r = load('_rough', false);
  if (d) out.map = d; if (n) out.normalMap = n; if (r) out.roughnessMap = r;
  _sets.set(key, out); return out;
}
/** Soft round glow sprite texture (shared). */
let _glowTex = null;
export function glowTexture() {
  if (_glowTex) return _glowTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); _glowTex = new THREE.CanvasTexture(cv); _glowTex.userData.shared = true; return _glowTex;
}
/** Additive glow sprite (lamp halos, running lights). */
export function glow(color = 0xffc070, size = 1, intensity = 1) {
  const m = new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, toneMapped: false });
  m.color.multiplyScalar(intensity); const s = new THREE.Sprite(m); s.scale.setScalar(size); s.renderOrder = 16; return s;
}

// ───────────────────────────────────────────────────────────── rocks
const _rockGeo = new Map();
function rockGeometry(seed, detail = 2) {
  const key = seed + '|' + detail; if (_rockGeo.has(key)) return _rockGeo.get(key);
  const r = makeRng(seed * 7919 + 13), g0 = new THREE.IcosahedronGeometry(1, detail), p = g0.attributes.position;
  // a few random cutting planes + lumpy noise give boulders flat facets and a seated base instead of a blob
  const planes = []; for (let i = 0; i < 6; i++) { const n = new THREE.Vector3(r() - 0.5, r() - 0.35, r() - 0.5).normalize(); planes.push({ n, d: 0.62 + r() * 0.3 }); }
  const ph = [r() * 6, r() * 6, r() * 6], v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const lump = 1 + 0.16 * Math.sin(v.x * 3.1 + ph[0]) * Math.sin(v.y * 2.7 + ph[1]) + 0.12 * Math.sin(v.z * 4.3 + ph[2] + v.x * 2.0);
    v.multiplyScalar(lump);
    for (const pl of planes) { const dd = v.dot(pl.n) - pl.d; if (dd > 0) v.addScaledVector(pl.n, -dd * 0.92); }
    v.y *= 0.78; if (v.y < -0.32) v.y = -0.32 + (v.y + 0.32) * 0.15;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g0.deleteAttribute('normal'); g0.deleteAttribute('uv');
  const g = g0.index ? g0.toNonIndexed() : g0; if (g !== g0) g0.dispose(); g.computeVertexNormals();
  // crease-aware smoothing (soften within 50°) then box-projected UVs so the stone texture has a consistent scale
  const pos = g.attributes.position, nor = g.attributes.normal, n = pos.count, bucket = new Map(), face = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { face[i * 3] = nor.getX(i); face[i * 3 + 1] = nor.getY(i); face[i * 3 + 2] = nor.getZ(i); const k = Math.round(pos.getX(i) * 500) + '_' + Math.round(pos.getY(i) * 500) + '_' + Math.round(pos.getZ(i) * 500); let b = bucket.get(k); if (!b) bucket.set(k, b = []); b.push(i); }
  const uv = new Float32Array(n * 2), cosT = Math.cos(50 * Math.PI / 180);
  for (const b of bucket.values()) for (const i of b) { let x = 0, y = 0, z = 0; for (const j of b) { const d = face[i * 3] * face[j * 3] + face[i * 3 + 1] * face[j * 3 + 1] + face[i * 3 + 2] * face[j * 3 + 2]; if (d >= cosT) { x += face[j * 3]; y += face[j * 3 + 1]; z += face[j * 3 + 2]; } } const l = Math.hypot(x, y, z) || 1; nor.setXYZ(i, x / l, y / l, z / l); }
  for (let i = 0; i < n; i += 3) { const ax = Math.abs(face[i * 3]), ay = Math.abs(face[i * 3 + 1]), az = Math.abs(face[i * 3 + 2]); for (let k = i; k < i + 3; k++) { const X = pos.getX(k), Y = pos.getY(k), Z = pos.getZ(k); if (ay >= ax && ay >= az) { uv[k * 2] = X * 0.5; uv[k * 2 + 1] = Z * 0.5; } else if (ax >= az) { uv[k * 2] = Z * 0.5; uv[k * 2 + 1] = Y * 0.5; } else { uv[k * 2] = X * 0.5; uv[k * 2 + 1] = Y * 0.5; } } }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.userData.shared = true;
  _rockGeo.set(key, g); return g;
}
const _rockMat = new Map();
function rockMaterial(color) {
  if (_rockMat.has(color)) return _rockMat.get(color);
  const set = groundSet('gray_rocks'); let m;
  if (set.map) { m = M(color, 1, 0, set); m.color.multiplyScalar(1.9); m.normalScale = new THREE.Vector2(1.3, 1.3); }
  else { const t = procTexture({ a: '#777', b: '#fff', scale: 4, contrast: 1.6, seed: 3 }); m = M(color, 0.95, 0, { map: t.map, bumpMap: t.bumpMap, bumpScale: 1.2 }); }
  m.userData.shared = true; _rockMat.set(color, m); return m;
}
/** Boulder. size ≈ radius. */
export function rock(size = 1, seed = 1, color = 0x6a6660) {
  const r = makeRng(seed * 7919 + 13), m = mesh(rockGeometry(seed % 5), rockMaterial(color));
  m.scale.setScalar(size); m.position.y = size * 0.22; m.rotation.y = r() * 6.28;
  return m;
}
/** Many rocks in one draw call. spots: [{x,y,z,s,ry}] */
export function rockField(spots, color = 0x6a6660, seed = 2, detail = 1) {
  const inst = new THREE.InstancedMesh(rockGeometry(seed % 5, detail), rockMaterial(color), spots.length); const d = new THREE.Object3D(), r = makeRng(seed * 97 + 5);
  spots.forEach((s, i) => { const k = s.s || 1; d.position.set(s.x, (s.y || 0) + k * 0.2, s.z); d.scale.set(k * (0.8 + r() * 0.5), k * (0.7 + r() * 0.6), k * (0.8 + r() * 0.5)); d.rotation.set((r() - 0.5) * 0.5, s.ry || i * 1.7, (r() - 0.5) * 0.5); d.updateMatrix(); inst.setMatrixAt(i, d.matrix); });
  inst.castShadow = true; inst.receiveShadow = true; inst.computeBoundingSphere(); return inst;
}
/** Small stones and grit, one draw call, no shadows cast. spots: [{x,y,z,s,ry}] */
export function pebbleField(spots, color = 0x6a6660, seed = 4) {
  const inst = rockField(spots, color, seed, 0); inst.castShadow = false; return inst;
}
export function crate(size = 0.9, color = 0x8a6a42) {
  const g = new THREE.Group(); const t = procTexture({ a: '#6b4f2e', b: '#a9895c', scale: 3, octaves: 3, lines: 3, seed: 5 });
  g.add(mesh(new THREE.BoxGeometry(size, size, size), M(color, 0.85, 0, { map: t.map, bumpMap: t.bumpMap, bumpScale: 2 }), 0, size / 2, 0));
  const band = M(0x3a3f46, 0.5, 0.8); for (const y of [0.12, 0.88]) g.add(mesh(new THREE.BoxGeometry(size * 1.03, size * 0.07, size * 1.03), band, 0, size * y, 0));
  return g;
}
export function supplyCrate(color = 0x2f4a5a) {
  const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(1.1, 0.7, 0.75), M(color, 0.5, 0.5), 0, 0.35, 0)); g.add(mesh(new THREE.BoxGeometry(1.14, 0.1, 0.79), M(0x9aa3ad, 0.35, 0.9), 0, 0.68, 0));
  g.add(mesh(new THREE.BoxGeometry(0.3, 0.12, 0.02), M(0x5fe0d0, 0.3, 0, { emissive: 0x5fe0d0, emissiveIntensity: 2 }), 0, 0.42, 0.385)); return g;
}
export function barrel(color = 0x4a5a3a) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.95, 14), M(color, 0.6, 0.5), 0, 0.475, 0)); for (const y of [0.2, 0.75]) g.add(mesh(new THREE.TorusGeometry(0.365, 0.02, 6, 16), M(0x2a2e33, 0.5, 0.8), 0, y, 0)).rotation.x = Math.PI / 2; return g; }

/**
 * Flame light source. Returns {object, light, update(t)} — call update from ctx.onUpdate or pass ctx to auto-register.
 * kind: 'torch' (pole) | 'brazier' | 'campfire' | 'lantern' (post)
 */
export function fire(kind = 'torch', ctx = null, { color = 0xff9a40, intensity = 22, distance = 16, shadow = false } = {}) {
  const g = new THREE.Group(), b = new GeoBatch(); let fy = 1.9; void shadow;
  const wood = M(0x4a3420, 0.9), iron = M(0x2a2a2a, 0.55, 0.8), char = M(0x1a1410, 1), stone = M(0x5a5650, 0.95);
  if (kind === 'torch') { b.add(wood, new THREE.CylinderGeometry(0.045, 0.06, 1.8, 8), { pos: [0, 0.9, 0] }); b.add(iron, new THREE.CylinderGeometry(0.11, 0.06, 0.22, 8), { pos: [0, 1.82, 0] }); b.add(char, new THREE.SphereGeometry(0.09, 8, 6), { pos: [0, 1.95, 0], scale: [1, 0.7, 1] }); fy = 2.0; }
  else if (kind === 'brazier') { iron.side = THREE.DoubleSide; b.add(iron, new THREE.CylinderGeometry(0.42, 0.22, 0.4, 12, 1, true), { pos: [0, 1.0, 0] }); b.add(iron, new THREE.TorusGeometry(0.42, 0.03, 6, 14), { pos: [0, 1.2, 0], rot: [Math.PI / 2, 0, 0] }); b.add(char, new THREE.CylinderGeometry(0.36, 0.2, 0.08, 10), { pos: [0, 1.12, 0] }); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; b.add(iron, new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), { pos: [Math.cos(a) * 0.25, 0.42, Math.sin(a) * 0.25], rot: [-Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25] }); } fy = 1.25; }
  else if (kind === 'campfire') { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.3; b.add(i % 2 ? char : wood, new THREE.CylinderGeometry(0.055, 0.075, 0.85, 6), { pos: [Math.cos(a) * 0.17, 0.22, Math.sin(a) * 0.17], rot: [-Math.sin(a) * 1.0, 0, Math.cos(a) * 1.0] }); } for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.add(stone, new THREE.DodecahedronGeometry(0.12 + (i % 3) * 0.025), { pos: [Math.cos(a) * 0.58, 0.05, Math.sin(a) * 0.58], rot: [i, i * 2, 0] }, i % 2 ? 0xffffff : 0xb8b0a8); } b.add(char, new THREE.CylinderGeometry(0.5, 0.56, 0.03, 14), { pos: [0, 0.015, 0] }); fy = 0.42; }
  else { b.add(iron, new THREE.CylinderGeometry(0.05, 0.07, 2.6, 8), { pos: [0, 1.3, 0] }); b.add(iron, new THREE.BoxGeometry(0.5, 0.05, 0.05), { pos: [0.22, 2.55, 0] }); b.add(iron, new THREE.BoxGeometry(0.24, 0.04, 0.24), { pos: [0.42, 2.48, 0] }); b.add(iron, new THREE.BoxGeometry(0.24, 0.04, 0.24), { pos: [0.42, 2.16, 0] }); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(iron, new THREE.BoxGeometry(0.025, 0.3, 0.025), { pos: [0.42 + x * 0.1, 2.32, z * 0.1] }); g.add(mesh(new THREE.BoxGeometry(0.18, 0.26, 0.18), M(color, 0.4, 0, { emissive: color, emissiveIntensity: 3.2 }), 0.42, 2.32, 0, false)); fy = 2.32; }
  g.add(b.build());
  const lx = kind === 'lantern' ? 0.42 : 0, big = kind === 'campfire';
  // the flame itself is particles; this sprite is its soft halo (also what bloom picks up)
  const flame = glow(color, big ? 2.2 : kind === 'lantern' ? 1.1 : 1.3, 1.5); flame.position.set(lx, fy + (big ? 0.3 : 0.15), 0); g.add(flame);
  const core = glow(0xfff0c8, big ? 0.7 : 0.4, kind === 'lantern' ? 0 : 2.2); core.position.set(lx, fy + (big ? 0.2 : 0.12), 0); g.add(core);
  const light = new THREE.PointLight(color, intensity, distance, 1.8); light.position.set(lx, fy + 0.3, 0); light.castShadow = false; g.add(light);
  const seed = Math.random() * 100; let emitter = null; const s0 = flame.scale.x, c0 = core.scale.x;
  const update = (t) => { const f = 0.82 + Math.sin(t * 11 + seed) * 0.08 + Math.sin(t * 23.7 + seed * 2) * 0.07 + Math.sin(t * 5.1 + seed) * 0.05; light.intensity = intensity * f; flame.scale.setScalar(s0 * (0.85 + f * 0.2)); core.scale.setScalar(c0 * (0.7 + f * 0.4)); };
  if (ctx) {
    let t = 0; ctx.onUpdate((dt) => { t += dt; update(t); });
    if (kind !== 'lantern') {
      const p = new THREE.Vector3();
      emitter = ctx.fx.emitter({ pos: p, rate: big ? 26 : 12, count: 1, color: 0xffd070, color2: 0xff3508, speed: 0.25, up: big ? 1.9 : 1.3, life: big ? 0.75 : 0.55, size: big ? 0.52 : 0.26, size2: 0.04, drag: 0.6, radius: big ? 0.2 : 0.05, alpha: 0.9 });
      const embers = ctx.fx.emitter({ pos: p, rate: big ? 5 : 1.5, count: 1, color: 0xffc060, color2: 0xff4a10, speed: 0.6, up: 1.8, life: 2.0, size: 0.045, size2: 0.02, drag: 0.25, gravity: -0.5, radius: 0.15 });
      const smoke = ctx.fx.emitter({ pos: p, rate: big ? 3 : 1.2, count: 1, color: 0x2a2624, speed: 0.2, up: 1.1, life: 3.0, size: big ? 0.6 : 0.35, size2: big ? 2.2 : 1.2, drag: 0.3, alpha: 0.16, additive: false, radius: 0.1 });
      emitter.extra = [embers, smoke]; const stop = emitter.stop; emitter.stop = () => { stop(); embers.stop(); smoke.stop(); };
      ctx.onUpdate(() => { g.updateWorldMatrix(true, false); p.set(0, fy + 0.12, 0).applyMatrix4(g.matrixWorld); });
    }
  }
  return { object: g, light, update, emitter };
}
/** Glowing crystal cluster (alien wreck dressing). */
export function crystal(size = 1, color = 0x35e0c0, seed = 1) {
  const r = makeRng(seed * 31 + 7), g = new THREE.Group(); const mat = M(color, 0.15, 0.1, { emissive: color, emissiveIntensity: 1.3, transparent: true, opacity: 0.92 });
  const n = 3 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) { const h = size * (0.6 + r() * 1.4), w = size * (0.12 + r() * 0.16); const c = mesh(new THREE.CylinderGeometry(w * 0.2, w, h, 5), mat, (r() - 0.5) * size * 0.7, h * 0.45, (r() - 0.5) * size * 0.7); c.rotation.set((r() - 0.5) * 0.7, r() * 6, (r() - 0.5) * 0.7); g.add(c); }
  return g;
}
export function column(height = 5, radius = 0.4, color = 0xd8d0c0, broken = false) {
  const set = groundSet('gray_rocks', 1), t = procTexture({ a: '#b8b0a0', b: '#f2ece0', scale: 4, contrast: 1.3, seed: 9 });
  const m = set.map ? M(color, 0.9, 0, { map: set.map, normalMap: set.normalMap }) : M(color, 0.85, 0, { map: t.map, bumpMap: t.bumpMap, bumpScale: 1 }); if (set.map) m.color.multiplyScalar(1.7);
  const h = broken ? height * 0.55 : height, b = new GeoBatch(), R = radius;
  // fluted shaft with entasis: a lathe profile swept with a scalloped cross-section
  const shaft = new THREE.CylinderGeometry(R * 0.86, R, h, 20, 6), p = shaft.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z); if (rr > 0.01) { const k = 1 - 0.055 * Math.pow(Math.abs(Math.sin(a * 10)), 0.6); p.setX(i, x * k); p.setZ(i, z * k); } }
  shaft.computeVertexNormals(); if (broken) { for (let i = 0; i < p.count; i++) if (p.getY(i) > h * 0.49) p.setY(i, p.getY(i) - Math.abs(Math.sin(p.getX(i) * 9 + p.getZ(i) * 7)) * R * 0.9); }
  b.add(m, shaft, { pos: [0, 0.42 + h / 2, 0] });
  b.add(m, new THREE.BoxGeometry(R * 2.9, 0.22, R * 2.9), { pos: [0, 0.11, 0] }); b.add(m, new THREE.CylinderGeometry(R * 1.12, R * 1.3, 0.2, 20), { pos: [0, 0.32, 0] });
  if (!broken) { b.add(m, new THREE.CylinderGeometry(R * 1.25, R * 0.9, 0.24, 20), { pos: [0, 0.54 + h, 0] }); b.add(m, new THREE.BoxGeometry(R * 2.8, 0.2, R * 2.8), { pos: [0, 0.76 + h, 0] }); }
  const g = b.build(); return g;
}
/** Alien / twilight flora: a bare, bent tree with glowing pods. */
const _shared = new Map();
const sharedMat = (key, make) => { let m = _shared.get(key); if (!m) { m = make(); m.userData.shared = true; _shared.set(key, m); } return m; };
export function strangeTree(height = 5, seed = 1, glowColor = 0x5fe0d0) {
  const r = makeRng(seed * 131 + 3), g = new THREE.Group(), batch = new GeoBatch(), tmp = new THREE.Group();
  const bark = sharedMat('bark', () => M(0x2e2836, 0.92)), pod = sharedMat('pod' + glowColor, () => M(glowColor, 0.3, 0, { emissive: glowColor, emissiveIntensity: 2.6 }));
  // build the branching skeleton as empty pivots, then bake every limb and pod into two meshes
  const limbs = [], pods = [];
  const branch = (parent, len, rad, depth) => { const piv = new THREE.Group(); parent.add(piv); limbs.push({ piv, len, rad }); if (depth > 0) { const n = 2 + (r() < 0.4 ? 1 : 0); for (let i = 0; i < n; i++) { const c = branch(piv, len * (0.55 + r() * 0.25), rad * 0.62, depth - 1); c.position.y = len * (0.75 + r() * 0.25); c.rotation.set((r() - 0.5) * 1.7, r() * 6.28, (r() - 0.5) * 1.7); } } else pods.push({ piv, len, rad }); return piv; };
  const t = branch(tmp, height * 0.45, height * 0.04, 3); t.rotation.z = (r() - 0.5) * 0.3; tmp.updateMatrixWorld(true);
  const m = new THREE.Matrix4(), up = new THREE.Matrix4();
  for (const l of limbs) { const geo = new THREE.CylinderGeometry(l.rad * 0.6, l.rad, l.len * 1.03, 6, 1, true); up.makeTranslation(0, l.len / 2, 0); batch.add(bark, geo, m.multiplyMatrices(l.piv.matrixWorld, up)); }
  for (const p of pods) { const geo = new THREE.SphereGeometry(p.rad * 1.3 + 0.045, 8, 6); up.makeTranslation(0, p.len, 0); batch.add(pod, geo, m.multiplyMatrices(p.piv.matrixWorld, up)); }
  const built = batch.build(); built.children.forEach((c) => { if (c.material.emissiveIntensity > 1) c.castShadow = false; }); g.add(built);
  return g;
}
/** Free-standing console / terminal with a glowing screen (hub stations, puzzles). */
export function consoleStand(color = 0x5fe0d0, label = '') {
  const g = new THREE.Group(), metal = sharedMat('cMetal', () => M(0x8f99a3, 0.32, 0.9)), dark = sharedMat('cDark', () => M(0x1c2530, 0.5, 0.5));
  const b = new GeoBatch(), trim = sharedMat('cTrim', () => new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  b.add(dark, new THREE.CylinderGeometry(0.3, 0.4, 0.1, 18), { pos: [0, 0.05, 0] }); b.add(metal, new THREE.CylinderGeometry(0.32, 0.32, 0.03, 18), { pos: [0, 0.11, 0] });
  b.add(metal, new THREE.CylinderGeometry(0.06, 0.085, 0.95, 10), { pos: [0, 0.57, 0] }); b.add(dark, new THREE.CylinderGeometry(0.1, 0.1, 0.12, 10), { pos: [0, 0.98, 0] });
  b.add(dark, new THREE.BoxGeometry(0.98, 0.07, 0.64), { pos: [0, 1.08, 0], rot: [-0.5, 0, 0] }); b.add(metal, new THREE.BoxGeometry(1.02, 0.03, 0.68), { pos: [0, 1.065, -0.008], rot: [-0.5, 0, 0] });
  b.add(trim, new THREE.BoxGeometry(0.9, 0.014, 0.025), { pos: [0, 0.93, 0.3], rot: [-0.5, 0, 0] }, new THREE.Color(color).multiplyScalar(1.8));
  const base = b.build(); base.name = 'static'; g.add(base);
  const top = new THREE.Group(); top.position.y = 1.08; top.rotation.x = -0.5; g.add(top);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const c = cv.getContext('2d'); c.fillStyle = '#04141a'; c.fillRect(0, 0, 256, 160);
  const hex = '#' + new THREE.Color(color).getHexString(); c.strokeStyle = hex; c.fillStyle = hex; c.lineWidth = 3; c.strokeRect(8, 8, 240, 144);
  c.font = '600 30px "Avenir Next","Segoe UI",sans-serif'; c.textAlign = 'center'; c.fillText(label.toUpperCase(), 128, 60, 220);
  for (let i = 0; i < 9; i++) { c.globalAlpha = 0.3 + (i % 3) * 0.25; c.fillRect(24 + i * 24, 96 + (i * 37 % 30), 16, 40 - (i * 37 % 30)); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = mesh(new THREE.PlaneGeometry(0.86, 0.52), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.5, roughness: 0.3 }), 0, 0.035, 0, false); scr.rotation.x = -Math.PI / 2; top.add(scr);
  return g;
}
/** TALLY, the ship's robot: a hovering ball with one expressive visor. Returns {object, update(dt, t), look(target Vector3)} */
export function tallyBot() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.position.y = 1.25;
  const shell = M(0xeef2f5, 0.25, 0.3), dark = M(0x10161c, 0.25, 0.6), glow = M(0x5fe0d0, 0.3, 0, { emissive: 0x5fe0d0, emissiveIntensity: 3 });
  body.add(mesh(new THREE.SphereGeometry(0.3, 24, 18), shell)); const visor = mesh(new THREE.SphereGeometry(0.305, 24, 12, -0.9, 1.8, 1.15, 0.75), dark, 0, 0, 0, false); visor.rotation.y = Math.PI / 2 - Math.PI / 2; body.add(visor);
  const eyes = new THREE.Group(); for (const x of [-0.09, 0.09]) eyes.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), glow, x, 0.03, 0.285, false)); body.add(eyes);
  const ring = mesh(new THREE.TorusGeometry(0.36, 0.022, 8, 28), M(0xffb454, 0.4, 0.6, { emissive: 0xffb454, emissiveIntensity: 0.6 }), 0, -0.02, 0); ring.rotation.x = Math.PI / 2; body.add(ring);
  const ant = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 5), dark, 0.1, 0.38, -0.05); body.add(ant); body.add(mesh(new THREE.SphereGeometry(0.022, 8, 6), glow, 0.1, 0.5, -0.05, false));
  const thr = mesh(new THREE.ConeGeometry(0.1, 0.24, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0x7ff0ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, -0.42, 0, false); thr.rotation.x = Math.PI; body.add(thr);
  const light = new THREE.PointLight(0x5fe0d0, 2.5, 5, 2); light.position.y = 0.1; body.add(light);
  let blink = 3;
  return { object: g, body,
    update(dt, t) { body.position.y = 1.25 + Math.sin(t * 2.1) * 0.07; ring.rotation.z += dt * 1.4; thr.scale.y = 0.8 + Math.sin(t * 30) * 0.2; blink -= dt; eyes.scale.y = blink < 0.1 ? 0.1 : 1; if (blink < 0) blink = 2 + Math.random() * 4; },
    look(p) { const dx = p.x - g.position.x, dz = p.z - g.position.z; const want = Math.atan2(dx, dz); let d = want - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * 0.08; } };
}
/** Soft glowing beacon column to mark an objective. */
let _beaconTex = null;
export function beacon(color = 0xffb454, height = 14) {
  if (!_beaconTex) { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 128; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.75, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128); _beaconTex = new THREE.CanvasTexture(cv); _beaconTex.userData.shared = true; }
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, height, 12, 1, true), new THREE.MeshBasicMaterial({ color, map: _beaconTex, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: true }));
  m.position.y = height / 2; m.renderOrder = 15; return m;
}
/** Scatter helper: calls make(i, x, z, rng) for `count` random spots inside radius, skipping `avoid` circles [{x,z,r}]. */
export function scatter({ count, radius, inner = 0, seed = 1, avoid = [], make }) {
  const r = makeRng(seed); let made = 0, tries = 0;
  while (made < count && tries++ < count * 20) {
    const a = r() * 6.283, d = inner + Math.sqrt(r()) * (radius - inner), x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (avoid.some((c) => Math.hypot(x - c.x, z - c.z) < c.r)) continue;
    make(made++, x, z, r);
  }
}
