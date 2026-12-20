// ─────────────────────────────────────────────────────────────────────────────────────────────
//  ROANOKE — scene construction: terrain, palisade, the town, the woods, the Hollow, lamp system.
//  Everything static is baked into a handful of vertex-coloured meshes (a few draw calls for the
//  whole town) and the forest is instanced per map cell so it can be culled by distance in the fog.
// ─────────────────────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';

export const TOWN = { x0: -32, x1: 32, z0: -28, z1: 30 };
export const GATE = { x: 0, z: -28, w: 6.4 };
export const WICKET = { x: 10, z: 30, w: 2.8 };
export const PATH = [{ x: 10, z: 30 }, { x: 12, z: 44 }, { x: 4, z: 58 }, { x: -8, z: 70 }, { x: -4, z: 84 }, { x: 4, z: 93 }];
export const HOLLOW = { x: 4, z: 100, r: 15 };
export const BRAZIERS = [{ x: -3.5, z: 92.5 }, { x: 11.5, z: 92.5 }, { x: 11.5, z: 107.5 }, { x: -3.5, z: 107.5 }];
export const POSTS = [{ x: 12.6, z: 45 }, { x: 2.6, z: 59.6 }, { x: -9.4, z: 71 }, { x: -2.2, z: 84.6 }];

/** Named places in the town (x, z). */
export const SPOT = {
  spawn: { x: 0, z: -54 }, gateTalk: { x: 0, z: -34 },
  bracket: { x: 0, z: 11.6 }, bell: { x: 4.6, z: 9.4 }, well: { x: -7, z: -7 }, pump: { x: -4.6, z: -8.6 },
  meeting: { x: 0, z: 21 }, forge: { x: -22, z: 2 }, store: { x: -22, z: 20 }, church: { x: 23, z: 19 },
  ledger: { x: -17.4, z: 22.6 }, cellar: { x: -22, z: 16.3 }, forgeBack: { x: -23.2, z: 6.5 }, hut: { x: 15.2, z: 26.6 }, hutDoor: { x: 15.2, z: 24.9 },
  post: { x: -3.75, z: -28.5 },
};

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
function distSeg(px, pz, a, b) { const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz; let t = l2 ? ((px - a.x) * dx + (pz - a.z) * dz) / l2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - a.x - dx * t, pz - a.z - dz * t); }
export function distToPath(x, z) { let d = 1e9; for (let i = 0; i < PATH.length - 1; i++) d = Math.min(d, distSeg(x, z, PATH[i], PATH[i + 1])); return d; }

/** Ground height. Pure. The town is dead flat; the woods roll; the path sinks toward the Hollow. */
export function height(x, z) {
  const dx = Math.max(TOWN.x0 - 5 - x, 0, x - (TOWN.x1 + 5)), dz = Math.max(TOWN.z0 - 5 - z, 0, z - (TOWN.z1 + 5));
  const d = Math.hypot(dx, dz);
  let h = (Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.04 + 0.4) * 2.6 + Math.sin(x * 0.11 + z * 0.07) * 0.9 + Math.sin(z * 0.13 - x * 0.05) * 0.45) * sstep(0, 24, d);
  if (z < -20) h *= sstep(4, 11, Math.abs(x));                                   // the south road
  const kp = 1 - sstep(3, 9, distToPath(x, z));                                 // the north path
  if (kp > 0) h = lerp(h, -1.5 * sstep(56, 94, z), kp);
  const dh = Math.hypot(x - HOLLOW.x, z - HOLLOW.z), kb = 1 - sstep(HOLLOW.r * 0.75, HOLLOW.r * 1.55, dh);   // the Hollow: a bowl with a spring at the bottom
  if (kb > 0) h = lerp(h, -1.6 - 0.35 * (1 - sstep(0, 5.5, dh)), kb);
  return h;
}

// ─────────────────────────────────────────────────────────────── palette (1580s timber town, not a fairy tale)
const PAL = {
  Wood: 0x3a2a1f, Wood_Side: 0x2b1f17, WoodSide: 0x2b1f17, Wood_Light: 0x6a5238, DarkWood: 0x2a1e16, LightWood: 0x5c4733,
  Plaster: 0xb4a88f, Beige: 0xa3957b, RoofTiles: 0x6f6040, RoofTiles_Red: 0x473d30, Stone_Light: 0x807d75, Stone_Dark: 0x55524c, Stone: 0x6a6761,
  Bell: 0x9a8246, Metal: 0x4c4c50, DarkMetal: 0x2e2e32, Red: 0x6a2a22, Bag: 0x8a7a5a, Leather: 0x5a4030, Hay: 0x9a8548, Green: 0x2f4a2c, Rock: 0x5c5c57,
  LightRock: 0x6a6660, DarkRock: 0x4a4844, Black: 0x1a1a1a, Celing: 0x4a3a2a, Banner: 0x5a2a22, Soup: 0x6a7a3a, Orange: 0xc87830, Smoke: 0x9aa0a0,
  Mushroom_Top: 0x8a3a2a, Mushroom_Bottom: 0xc8c0a8, 'Material.006': 0x3a2a1f, White: 0xd8d2c4,
};
const WARM = 0xffb45a;

// ─────────────────────────────────────────────────────────────── static batcher
const _c = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3(), _m4 = new THREE.Matrix4();

/** Accumulates many meshes into a few big vertex-coloured geometries ("buckets"). */
export class Batcher {
  constructor() { this.b = new Map(); }
  _bucket(key) { let b = this.b.get(key); if (!b) { b = { pos: [], nor: [], col: [], idx: [], n: 0 }; this.b.set(key, b); } return b; }
  /** Add a BufferGeometry with a transform and one colour (hex) or a per-vertex colour function (x,y,z local) → hex. */
  add(key, geo, matrix, color, shade = 1) {
    const b = this._bucket(key), p = geo.attributes.position, nr = geo.attributes.normal, base = b.n;
    _nm.getNormalMatrix(matrix);
    const fn = typeof color === 'function' ? color : null; if (!fn) { _c.set(color); }
    for (let i = 0; i < p.count; i++) {
      if (fn) _c.set(fn(p.getX(i), p.getY(i), p.getZ(i)));
      _v.fromBufferAttribute(p, i).applyMatrix4(matrix); b.pos.push(_v.x, _v.y, _v.z);
      if (nr) { _n.fromBufferAttribute(nr, i).applyMatrix3(_nm).normalize(); b.nor.push(_n.x, _n.y, _n.z); } else b.nor.push(0, 1, 0);
      b.col.push(Math.round(Math.min(1, _c.r * shade) * 255), Math.round(Math.min(1, _c.g * shade) * 255), Math.round(Math.min(1, _c.b * shade) * 255));
    }
    if (geo.index) { const ix = geo.index; for (let i = 0; i < ix.count; i++) b.idx.push(base + ix.getX(i)); } else for (let i = 0; i < p.count; i++) b.idx.push(base + i);
    b.n += p.count;
  }
  /**
   * Add every mesh of a loaded model. pal(materialName) → hex | {hex, glow:true} | null (skip) | undefined (default palette).
   * Faces whose material glows go to `key + ':glow'`.
   */
  addModel(key, root, matrix, pal) {
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      const name = (o.material && o.material.name) || '';
      let c = pal ? pal(name) : undefined;
      if (c === null) return;
      if (c === undefined) c = PAL[name] !== undefined ? PAL[name] : (o.material && o.material.color ? o.material.color.getHex() : 0x808080);
      const glow = typeof c === 'object' && c.glow; const hex = typeof c === 'object' ? c.hex : c;
      _m4.multiplyMatrices(matrix, o.matrixWorld);
      this.add(glow ? key + ':glow' : key, o.geometry, _m4.clone(), hex);
    });
  }
  geometry(key) {
    const b = this.b.get(key); if (!b || !b.n) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.nor), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(b.col), 3, true));
    g.setIndex(new THREE.BufferAttribute(b.n > 65535 ? new Uint32Array(b.idx) : new Uint16Array(b.idx), 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    this.b.delete(key);
    return g;
  }
  keys() { return [...this.b.keys()]; }
  tris() { let t = 0; for (const b of this.b.values()) t += b.idx.length / 3; return t; }
}
const mat4 = (x, y, z, ry = 0, s = 1, sy = s) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, sy, s));
const mat4r = (x, y, z, rx, ry, rz, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));

function makeRng(seed) { let s = seed >>> 0 || 1; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; r.range = (a, b) => a + r() * (b - a); return r; }

function radialTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,255,255,0.35)', size = 128) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); gr.addColorStop(0, inner); gr.addColorStop(0.25, mid); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ─────────────────────────────────────────────────────────────── lamp system
/**
 * Every lantern, brazier and lit window "light" in the region. Looks: one Points cloud of additive glows and one
 * merged ground-pool decal mesh (two draw calls for all of them). Real light: a fixed pool of PointLights that hops to
 * the lamps nearest the player, so the light count never changes (no shader recompiles) and stays inside the budget.
 */
export class Lamps {
  constructor(ctx, poolSize = 4) {
    this.ctx = ctx; this.list = []; this.pool = []; this.t = 0; this._acc = 1; this.poolSize = poolSize;
  }
  /** o: {color, size (glow diameter m), pool (ground glow radius m, 0 = none), power (real light intensity), dist, lit, safe (gameplay light radius)} */
  add(x, y, z, o = {}) {
    const l = Object.assign({ x, y, z, color: WARM, size: 2.6, pool: 4.2, power: 26, dist: 15, lit: true, safe: 0, seed: this.list.length * 12.9898, k: 0 }, o);
    l.k = l.lit ? 1 : 0; l.index = this.list.length; this.list.push(l); return l;
  }
  build(scene) {
    const n = this.list.length, ctx = this.ctx;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    this.list.forEach((l, i) => { pos[i * 3] = l.x; pos[i * 3 + 1] = l.y; pos[i * 3 + 2] = l.z; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 30), 400);
    this.glowTex = radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.28)');
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.6, map: this.glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: false, toneMapped: false }));
    this.points.renderOrder = 20; this.points.frustumCulled = false; scene.add(this.points);
    // ground pools: one quad per lamp, vertex colours carry the lamp colour × lit amount
    const quads = this.list.filter((l) => l.pool > 0);
    const qp = new Float32Array(quads.length * 12), quv = new Float32Array(quads.length * 8), qc = new Float32Array(quads.length * 12), qi = [];
    quads.forEach((l, i) => {
      const gy = ctx.world.heightAt(l.x, l.z) + 0.07, r = l.pool; l.quad = i;
      const c = [[-r, -r], [r, -r], [r, r], [-r, r]];
      for (let k = 0; k < 4; k++) { qp[i * 12 + k * 3] = l.x + c[k][0]; qp[i * 12 + k * 3 + 1] = gy; qp[i * 12 + k * 3 + 2] = l.z + c[k][1]; quv[i * 8 + k * 2] = k === 1 || k === 2 ? 1 : 0; quv[i * 8 + k * 2 + 1] = k >= 2 ? 1 : 0; }
      qi.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2);
    });
    const qg = new THREE.BufferGeometry(); qg.setAttribute('position', new THREE.BufferAttribute(qp, 3)); qg.setAttribute('uv', new THREE.BufferAttribute(quv, 2)); qg.setAttribute('color', new THREE.BufferAttribute(qc, 3)); qg.setIndex(qi);
    qg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 30), 400);
    this.poolTex = radialTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0.42)');
    this.pools = new THREE.Mesh(qg, new THREE.MeshBasicMaterial({ map: this.poolTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.pools.renderOrder = 3; this.pools.frustumCulled = false; scene.add(this.pools);
    for (let i = 0; i < this.poolSize; i++) { const light = new THREE.PointLight(WARM, 0, 15, 1.7); light.castShadow = false; scene.add(light); this.pool.push({ light, lamp: null, fade: 0 }); }
    this._c = new THREE.Color();
  }
  setLit(l, on) { l.lit = !!on; }
  /** Is (x,z) inside the gameplay light of a lit lamp? Returns the lamp or null. */
  inLight(x, z) { for (const l of this.list) if (l.safe > 0 && l.k > 0.5) { const dx = x - l.x, dz = z - l.z; if (dx * dx + dz * dz < l.safe * l.safe) return l; } return null; }
  update(dt, focus, cam) {
    this.t += dt; const t = this.t, c = this._c;
    const col = this.points.geometry.attributes.color, qc = this.pools.geometry.attributes.color, pos = this.points.geometry.attributes.position;
    for (const l of this.list) {
      l.k += ((l.lit ? 1 : 0) - l.k) * Math.min(1, dt * 3);
      const f = 0.84 + Math.sin(t * 9.1 + l.seed) * 0.07 + Math.sin(t * 21.3 + l.seed * 2.1) * 0.05 + Math.sin(t * 4.3 + l.seed * 0.7) * 0.04; l.f = f;
      const dx = l.x - cam.x, dz = l.z - cam.z, d2 = dx * dx + dz * dz, far = Math.exp(-d2 / 5200);          // the fog swallows distant lamps
      const near = Math.min(1, d2 / 30);                                                                     // and a glow in your face is not blinding
      c.set(l.color); const a = l.k * f * far * (0.35 + 0.65 * near) * (l.size / 2.6) * 0.75;
      col.setXYZ(l.index, c.r * a, c.g * a, c.b * a);
      if (l.moving) pos.setXYZ(l.index, l.x, l.y, l.z);
      if (l.glass) l.glass.material.color.set(l.color).multiplyScalar(0.05 + 1.7 * l.k * f);
      if (l.quad !== undefined) { const q = l.k * (0.2 + 0.05 * f) * far; for (let k = 0; k < 4; k++) qc.setXYZ(l.quad * 4 + k, c.r * q, c.g * q, c.b * q); }
    }
    col.needsUpdate = true; qc.needsUpdate = true; if (this._moving) pos.needsUpdate = true;
    // real lights hop to the nearest lit lamps
    this._acc += dt;
    if (this._acc > 0.25) {
      this._acc = 0; const near = [];
      for (const l of this.list) { if (l.k < 0.05 || l.power <= 0) continue; const d = (l.x - focus.x) ** 2 + (l.z - focus.z) ** 2; l._d = d; near.push(l); }
      near.sort((a, b) => a._d - b._d); near.length = Math.min(near.length, this.pool.length);
      for (const p of this.pool) { const i = near.indexOf(p.lamp); if (i >= 0) near.splice(i, 1); else p.lamp = null; }
      for (const p of this.pool) if (!p.lamp && near.length) { p.lamp = near.shift(); p.fade = 0; }
    }
    for (const p of this.pool) {
      const l = p.lamp; if (!l) { p.light.intensity = 0; continue; }
      p.fade = Math.min(1, p.fade + dt * 2.5);
      p.light.position.set(l.x, l.y + 0.1, l.z); p.light.color.set(l.color); p.light.distance = l.dist; p.light.intensity = l.power * l.f * l.k * p.fade;
    }
  }
  /** A lamp whose position changes (a carried lantern). */
  markMoving(l) { l.moving = true; this._moving = true; }
}

// ─────────────────────────────────────────────────────────────── the build
export async function buildWorld(ctx, R) {
  const { world, scene, assets } = ctx;
  const low = ctx.renderer.level === 'low' || (ctx.quality.drawDist ?? 1) < 1;      // Low quality: thin the forest and extras
  const rng = makeRng(1587);

  // ── ground
  const ground = await assets.pbr('assets/textures/ground/forest_ground_04');
  const cGreen = new THREE.Color(0x77805a), cEarth = new THREE.Color(0xa08a68), cWood = new THREE.Color(0x767a62), cDark = new THREE.Color(0x565c4c), cc = new THREE.Color();
  world.makeTerrain({
    size: 264, segments: low ? 88 : 110, height, material: ground, texRepeat: 58,
    color: (x, z, y, slope) => {
      const inTown = x > TOWN.x0 && x < TOWN.x1 && z > TOWN.z0 && z < TOWN.z1;
      const n = Math.sin(x * 0.7 + z * 0.3) * Math.sin(z * 0.9 - x * 0.2) * 0.5 + 0.5;
      if (inTown) {
        // worn earth: the lanes between the gate, the green, and each door
        const lane = Math.min(Math.abs(x) - 2.2 + (z > 6 ? 30 : 0), Math.abs(z - 6.5) - 2 + (Math.abs(x) > 22 ? 30 : 0), Math.hypot(x, z - 10) - 6.5);
        const k = 1 - sstep(0, 3.5, lane);
        return cc.copy(cGreen).lerp(cEarth, Math.min(1, k * 0.85 + n * 0.18));
      }
      const road = z < -20 ? 1 - sstep(2.2, 5, Math.abs(x)) : 0, path = 1 - sstep(1.4, 4, distToPath(x, z));
      const dh = Math.hypot(x - HOLLOW.x, z - HOLLOW.z);
      cc.copy(cWood).lerp(cDark, Math.min(1, n * 0.6 + slope * 3));
      if (dh < HOLLOW.r) cc.lerp(cDark, 0.5 * (1 - dh / HOLLOW.r));
      return cc.lerp(cEarth, Math.max(road, path) * 0.8);
    },
  });
  world.dustColor = 0x8a8a7a;

  // ── models used (all vertex/material coloured Quaternius kits → baked)
  const V = 'assets/models/props/village/', N = 'assets/models/props/nature/', F = 'assets/models/props/fort/';
  const names = { house1: V + 'house_1.glb', house2: V + 'house_2.glb', house3: V + 'house_3.glb', house4: V + 'house_4.glb', inn: V + 'inn.glb', smith: V + 'blacksmith.glb', tower: V + 'bell_tower.glb', stable: V + 'stable.glb',
    well: V + 'well.glb', gazebo: V + 'gazebo.glb', cart: V + 'cart.glb', stand1: V + 'marketstand_1.glb', stand2: V + 'marketstand_2.glb', fence: V + 'fence.glb', bench: V + 'bench_1.glb', hay: V + 'hay.glb',
    bags: V + 'bags.glb', cauldron: V + 'cauldron.glb', bonfire: V + 'bonfire.glb', watch: F + 'watchtower.glb', watchroof: F + 'watchtowerwroof.glb',
    pine1: N + 'pinetree_1.glb', pine3: N + 'pinetree_3.glb', dead1: N + 'commontree_dead_1.glb', dead2: N + 'willow_dead_2.glb', dead3: N + 'commontree_dead_3.glb', bush: N + 'bush_1.glb', stump: N + 'treestump.glb', log: N + 'woodlog.glb',
    rock: N + 'rock_moss_4.glb' };
  const M = {}; await Promise.all(Object.entries(names).map(async ([k, p]) => { const g = assets.has(p) ? await assets.gltf(p) : null; M[k] = g ? g.scene : null; }));

  const B = new Batcher(); const lamps = R.lamps = new Lamps(ctx, 4);
  const chunk = (x, z) => 'c' + Math.max(0, Math.min(3, Math.floor((x - TOWN.x0) / 16))) + Math.max(0, Math.min(3, Math.floor((z - TOWN.z0) / 14.5)));   // 16 m cells: culled by frustum and by distance in the fog
  const box = new THREE.BoxGeometry(1, 1, 1), cyl6 = new THREE.CylinderGeometry(0.5, 0.5, 1, 6), cyl8 = new THREE.CylinderGeometry(0.5, 0.5, 1, 8), cone6 = new THREE.ConeGeometry(0.5, 1, 6), cone4 = new THREE.ConeGeometry(0.5, 1, 4), cone5 = new THREE.ConeGeometry(0.5, 1, 5), cone7 = new THREE.ConeGeometry(0.5, 1, 7);
  const addBox = (key, x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0) => B.add(key, box, mat4r(x, y + h / 2, z, rx, ry, rz, w, h, d), color);
  const TIMBER = 0x33251b, TIMBER2 = 0x46331f, THATCH = 0x7d6c44, DAUB = 0xa89c84, IRON = 0x2a2a2e;

  /** Place a kit building. o: {x,z,ry,s,lit (windows glow), roof (hex), solid (collider shrink)} → bbox size in metres. */
  const place = (model, o) => {
    const key = chunk(o.x, o.z), src = M[model];
    const y = o.y ?? 0, s = o.s ?? 2.3, ry = o.ry ?? 0;
    if (!src) {                                   // model missing: a plain timber-and-thatch block so the town still stands
      const w = (o.fw ?? 6), d = (o.fd ?? 6), h = (o.fh ?? 4);
      addBox(key, o.x, y, o.z, w, h, d, DAUB, ry); B.add(key, cone4, mat4r(o.x, y + h + 1.2, o.z, 0, ry + Math.PI / 4, 0, w * 1.5, 2.4, d * 1.5), o.roof ?? THATCH);
      if (o.collide !== false) world.addBox(o.x, o.z, w, d, { rot: ry });
      return { w, d, h };
    }
    const bb = new THREE.Box3().setFromObject(src), cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    const m = mat4(o.x, y, o.z, ry, s).multiply(new THREE.Matrix4().makeTranslation(-cx, -bb.min.y, -cz));
    B.addModel(key, src, m, (n) => {
      if (n === 'Windows') return o.lit === false ? 0x15191b : { hex: o.glow ?? WARM, glow: true };
      if (/^RoofTiles/.test(n) && o.roof !== undefined) return o.roof;
      if (o.pal && o.pal[n] !== undefined) return o.pal[n];
      return undefined;
    });
    const w = (bb.max.x - bb.min.x) * s, d = (bb.max.z - bb.min.z) * s, h = (bb.max.y - bb.min.y) * s;
    if (o.shadow !== false && h > 2.4) { addBox('shadow', o.x, y, o.z, w * 0.84, h * 0.62, d * 0.84, 0, ry); addBox('shadow', o.x, y, o.z, w * 0.5, h * 0.93, d * 0.5, 0, ry); }
    if (o.collide !== false) world.addBox(o.x, o.z, w * (o.cw ?? 0.9), d * (o.cd ?? 0.9), { rot: ry });
    return { w, d, h };
  };
  /** Small dressing prop from the kit (no collider unless r given). */
  const prop = (model, x, z, s, ry = 0, r = 0, y = 0, pal) => {
    const src = M[model]; if (!src) return;
    const bb = new THREE.Box3().setFromObject(src), cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    B.addModel(chunk(x, z), src, mat4(x, y, z, ry, s).multiply(new THREE.Matrix4().makeTranslation(-cx, -bb.min.y, -cz)), pal ? (n) => pal[n] : undefined);
    if (r) world.addCircle(x, z, r, { top: y + (bb.max.y - bb.min.y) * s, camera: false });
  };
  /** A lantern on a post (or a bracket on a wall when post=false). Returns the lamp. */
  const lantern = (x, z, o = {}) => {
    const key = o.key || chunk(x, z), gy = o.y ?? world.heightAt(x, z), h = o.h ?? 2.9, ry = o.ry ?? 0, ax = Math.sin(ry), az = Math.cos(ry);
    if (o.post !== false) { addBox(key, x, gy, z, 0.15, h + 0.25, 0.15, TIMBER, ry); world.addCircle(x, z, 0.18, { top: gy + h, camera: false }); }
    addBox(key, x + ax * 0.28, gy + h, z + az * 0.28, 0.07, 0.07, 0.62, TIMBER2, ry);
    const lx = x + ax * 0.52, lz = z + az * 0.52, ly = gy + h - 0.34;
    addBox(key, lx, ly + 0.16, lz, 0.26, 0.05, 0.26, IRON, ry); addBox(key, lx, ly - 0.2, lz, 0.24, 0.04, 0.24, IRON, ry);
    for (const [ox, oz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) addBox(key, lx + ox * 0.105, ly - 0.18, lz + oz * 0.105, 0.025, 0.36, 0.025, IRON);
    const lamp = lamps.add(lx, ly, lz, Object.assign({ pool: 4.4 }, o.lamp));
    if (o.toggle) {                                 // a lantern that can be lit or doused keeps its own little pane
      const glass = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false })); glass.scale.set(0.17, 0.28, 0.17); glass.position.set(lx, ly - 0.01, lz); glass.rotation.y = ry; scene.add(glass); lamp.glass = glass;
    } else addBox(key + ':glow', lx, ly - 0.15, lz, 0.17, 0.28, 0.17, o.color ?? WARM);
    return lamp;
  };

  // ── palisade: sharpened logs, instanced per side
  {
    const lg = new Batcher(); lg.add('log', cyl6, mat4r(0, 0.5, 0, 0, 0, 0, 0.44, 1, 0.44), (x, y) => (y > 0.3 ? 0x4a3828 : 0x33261c)); lg.add('log', cone6, mat4r(0, 1.045, 0, 0, 0, 0, 0.44, 0.09, 0.44), 0x6a5238);
    const logGeo = lg.geometry('log'), logMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
    const runs = [];   // [x0,z0,x1,z1]
    const g0 = GATE.x - GATE.w / 2, g1 = GATE.x + GATE.w / 2, w0 = WICKET.x - WICKET.w / 2, w1 = WICKET.x + WICKET.w / 2;
    runs.push([TOWN.x0, TOWN.z0, g0, TOWN.z0], [g1, TOWN.z0, TOWN.x1, TOWN.z0], [TOWN.x1, TOWN.z0, TOWN.x1, TOWN.z1], [TOWN.x1, TOWN.z1, w1, TOWN.z1], [w0, TOWN.z1, TOWN.x0, TOWN.z1], [TOWN.x0, TOWN.z1, TOWN.x0, TOWN.z0]);
    const d = new THREE.Object3D(), col = new THREE.Color();
    for (const [x0, z0, x1, z1] of runs) {
      const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 0.47)), im = new THREE.InstancedMesh(logGeo, logMat, n);
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; d.position.set(lerp(x0, x1, t) + rng.range(-0.05, 0.05), -0.2, lerp(z0, z1, t) + rng.range(-0.05, 0.05)); d.rotation.set(rng.range(-0.03, 0.03), rng() * 6, rng.range(-0.03, 0.03)); const hh = rng.range(4.1, 4.8); d.scale.set(1, hh, 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); const v = rng.range(0.72, 1.08); im.setColorAt(i, col.setRGB(v, v * rng.range(0.94, 1), v * rng.range(0.88, 0.98))); }
      im.castShadow = false; im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im);
      addBox('shadow', (x0 + x1) / 2, 0, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.3, 4.3, Math.abs(z1 - z0) + 0.3, 0);
      world.addBox((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.5, Math.abs(z1 - z0) + 0.5);
      // inner rail, so it reads as carpentry and not a row of pencils
      const horiz = Math.abs(x1 - x0) > Math.abs(z1 - z0), inX = horiz ? 0 : (x0 < 0 ? 0.3 : -0.3), inZ = horiz ? (z0 < 0 ? 0.3 : -0.3) : 0;
      for (const ry of [1.3, 3.0]) addBox('pal', (x0 + x1) / 2 + inX, ry, (z0 + z1) / 2 + inZ, horiz ? len : 0.12, 0.16, horiz ? 0.12 : len, TIMBER2);
    }
  }
  // ── south gate: squared posts, lintel, leaves swung open; the word is on the left-hand post
  {
    const gx = GATE.x, gz = GATE.z, hw = GATE.w / 2;
    for (const s of [-1, 1]) { addBox('pal', gx + s * (hw + 0.45), 0, gz, 0.9, 5.6, 0.9, 0x3b2c20); addBox('pal', gx + s * (hw + 0.45), 5.6, gz, 1.1, 0.22, 1.1, TIMBER); world.addBox(gx + s * (hw + 0.45), gz, 1, 1); }
    addBox('pal', gx, 4.9, gz, GATE.w + 2.2, 0.5, 0.6, 0x3b2c20); addBox('pal', gx, 5.4, gz, GATE.w + 3, 0.14, 1.3, THATCH);
    for (const s of [-1, 1]) {   // open leaves, folded back inside
      const px = gx + s * hw, ry = s * 1.25, lx = px + Math.sin(ry) * 0 + s * 0.2, len = hw - 0.1;
      const cx = px + s * Math.cos(1.25) * len * 0.5 * -1 + s * 0, cz = gz + 0.3 + Math.sin(1.25) * len * 0.5;
      addBox('pal', px - s * Math.cos(1.25) * len * 0.5 + s * 0.1, 0.15, cz, len, 4.2, 0.16, 0x4a3828, s * 1.25); void lx; void cx;
      for (const yy of [0.9, 2.2, 3.5]) addBox('pal', px - s * Math.cos(1.25) * len * 0.5 + s * 0.1 + 0.09 * s, yy, cz, len * 0.96, 0.16, 0.06, IRON, s * 1.25);
      world.addBox(px - s * Math.cos(1.25) * len * 0.5 + s * 0.1, cz, len, 0.4, { rot: -s * 1.25, top: 4.3 });
    }
    lantern(gx - hw - 0.45, gz - 0.55, { key: 'pal', post: false, h: 3.5, ry: Math.PI, lamp: { pool: 5 } });
    lantern(gx + hw + 0.45, gz - 0.55, { key: 'pal', post: false, h: 3.5, ry: Math.PI, lamp: { pool: 5 } });
    lantern(gx + hw + 0.3, gz + 0.9, { key: 'pal', post: false, h: 3.3, ry: 0 });
    for (const s of [-1, 1]) { place('watchroof', { x: gx + s * 9.5, z: gz + 3.6, s: 2.1, collide: false }); world.addBox(gx + s * 9.5, gz + 3.6, 2.6, 2.6, { top: 2.2 }); }
    // road lanterns leading up to the gate
    lantern(-4.2, -42, { key: 'pal', ry: Math.PI / 2 }); lantern(4.2, -51, { key: 'pal', ry: -Math.PI / 2 });
  }
  // ── north wicket: a low door in the wall (the door itself is a separate mesh so it can swing)
  {
    const wx = WICKET.x, wz = WICKET.z, hw = WICKET.w / 2;
    for (const s of [-1, 1]) addBox('pal', wx + s * (hw + 0.3), 0, wz, 0.6, 4.6, 0.6, 0x3b2c20);
    addBox('pal', wx, 3.2, wz, WICKET.w + 1.2, 0.4, 0.5, 0x3b2c20); addBox('pal', wx, 3.6, wz, WICKET.w, 1, 0.3, 0x3a2b1f);
    const door = new THREE.Group(); const dm = new THREE.MeshStandardMaterial({ color: 0x4a3828, roughness: 0.9 });
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(WICKET.w, 3.15, 0.14), dm); leaf.position.set(WICKET.w / 2, 1.6, 0); leaf.castShadow = true; door.add(leaf);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(WICKET.w * 0.9, 0.14, 0.1), new THREE.MeshStandardMaterial({ color: IRON, roughness: 0.6, metalness: 0.5 })); bar.position.set(WICKET.w / 2, 1.45, -0.12); door.add(bar);
    door.position.set(wx - hw, 0, wz); scene.add(door); R.wicketDoor = door; R.wicketCollider = world.addBox(wx, wz, WICKET.w, 0.6);
    R.wicketLamp = lantern(wx + hw + 0.3, wz - 0.5, { key: 'pal', post: false, h: 3.0, ry: Math.PI, toggle: true, lamp: { pool: 4.6 } });
  }

  // ── the buildings
  // meeting house (largest, lit) with the lamp frame in front of it
  place('inn', { x: SPOT.meeting.x, z: SPOT.meeting.z, s: 2.5, ry: Math.PI, roof: 0x3c352a, fw: 10, fd: 10, fh: 6 });
  place('gazebo', { x: SPOT.bracket.x, z: SPOT.bracket.z + 0.9, s: 3.1, ry: 0, roof: 0x3c352a, collide: false });
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) world.addCircle(SPOT.bracket.x + sx * 1.45, SPOT.bracket.z + 0.9 + sz * 1.75, 0.22, { top: 3.4, camera: false });
  // the empty hook and chain where the Heart hung
  addBox(chunk(SPOT.bracket.x, SPOT.bracket.z), SPOT.bracket.x, 2.72, SPOT.bracket.z + 0.9, 0.035, 0.5, 0.035, IRON); B.add(chunk(SPOT.bracket.x, SPOT.bracket.z), new THREE.TorusGeometry(0.07, 0.016, 5, 10), mat4r(SPOT.bracket.x, 2.66, SPOT.bracket.z + 0.9, 0, 0, 0, 1), IRON);
  // town bell on its own frame beside the green
  {
    const bx = SPOT.bell.x, bz = SPOT.bell.z;
    for (const s of [-1, 1]) addBox(chunk(SPOT.bell.x, SPOT.bell.z), bx + s * 0.7, 0, bz, 0.16, 2.7, 0.16, TIMBER);
    addBox(chunk(SPOT.bell.x, SPOT.bell.z), bx, 2.6, bz, 1.8, 0.16, 0.2, TIMBER); addBox(chunk(SPOT.bell.x, SPOT.bell.z), bx, 2.76, bz, 2.1, 0.08, 0.7, THATCH);
    B.add(chunk(SPOT.bell.x, SPOT.bell.z), new THREE.CylinderGeometry(0.16, 0.3, 0.42, 10, 1, true), mat4r(bx, 2.2, bz, 0, 0, 0, 1), 0x9a8246); B.add(chunk(SPOT.bell.x, SPOT.bell.z), new THREE.SphereGeometry(0.16, 8, 6, 0, 6.3, 0, 1.6), mat4r(bx, 2.41, bz, 0, 0, 0, 1), 0x9a8246);
    addBox(chunk(SPOT.bell.x, SPOT.bell.z), bx, 1.2, bz, 0.03, 0.9, 0.03, 0x8a7a5a);
    world.addCircle(bx - 0.7, bz, 0.2, { top: 2.7, camera: false }); world.addCircle(bx + 0.7, bz, 0.2, { top: 2.7, camera: false });
  }
  // forge: open smithy with a glowing hearth
  place('smith', { x: SPOT.forge.x, z: SPOT.forge.z, s: 2.3, ry: Math.PI / 2, roof: 0x41392d, fw: 8, fd: 7, fh: 4.5, cw: 0.62, cd: 0.86 });
  // storehouse (the stone store) with a lean-to desk for the ledger and a cellar hatch
  place('house3', { x: SPOT.store.x, z: SPOT.store.z, s: 2.9, ry: Math.PI / 2, fw: 5.6, fd: 6, fh: 6, pal: { Stone_Light: 0x7a766c, Stone_Dark: 0x4f4c46, Stone: 0x65625b } });
  place('stand1', { x: SPOT.ledger.x - 0.6, z: SPOT.ledger.z + 0.2, s: 2.5, ry: -Math.PI / 2, collide: false, pal: { RoofTiles_Red: THATCH, Beige: 0x8a7d66 } });
  world.addBox(SPOT.ledger.x - 1.1, SPOT.ledger.z + 0.2, 1.4, 2.6, { top: 1.2, camera: false });
  { // cellar hatch: a slanted double door at the foot of the wall
    const x = SPOT.cellar.x, z = SPOT.cellar.z + 0.5;
    B.add(chunk(SPOT.cellar.x, SPOT.cellar.z), box, mat4r(x, 0.42, z, -0.72, 0, 0, 2.1, 0.12, 1.6), 0x4a3828); B.add(chunk(SPOT.cellar.x, SPOT.cellar.z), box, mat4r(x, 0.44, z, -0.72, 0, 0, 0.05, 0.14, 1.6), IRON);
    addBox(chunk(SPOT.cellar.x, SPOT.cellar.z), x - 1.1, 0, z + 0.2, 0.14, 0.95, 1.3, 0x5a574f); addBox(chunk(SPOT.cellar.x, SPOT.cellar.z), x + 1.1, 0, z + 0.2, 0.14, 0.95, 1.3, 0x5a574f);
    world.addBox(x, z + 0.25, 2.3, 1.4, { top: 0.9, camera: false });
  }
  // church: bell tower and a fenced yard with benches and a preaching cross (no graves)
  place('tower', { x: SPOT.church.x, z: SPOT.church.z + 3, s: 2.3, ry: Math.PI, roof: 0x3c352a, fw: 4.5, fd: 5, fh: 11, lit: true });
  { const x = SPOT.church.x - 5.5, z = SPOT.church.z - 3.5; addBox(chunk(SPOT.church.x, SPOT.church.z), x, 0, z, 0.18, 3.1, 0.18, TIMBER); addBox(chunk(SPOT.church.x, SPOT.church.z), x, 2.2, z, 1.3, 0.18, 0.18, TIMBER); addBox(chunk(SPOT.church.x, SPOT.church.z), x, 0, z, 0.9, 0.3, 0.9, 0x696660); world.addCircle(x, z, 0.5, { top: 3, camera: false }); }
  prop('bench', SPOT.church.x - 7.5, SPOT.church.z - 0.5, 2.6, Math.PI / 2, 0.7); prop('bench', SPOT.church.x - 3.5, SPOT.church.z - 0.2, 2.6, -Math.PI / 2 + 0.2, 0.7);
  // cottages
  const hA = place('house2', { x: -17, z: -18.5, s: 2.2, ry: Math.PI / 2, roof: THATCH, fw: 5, fd: 7.5, fh: 7 });      // the Assistant's house, by the gate
  place('house1', { x: 20, z: -17, s: 2.25, ry: -Math.PI / 2, roof: THATCH, fw: 5, fd: 6, fh: 7 });
  place('house1', { x: 25, z: -3, s: 2.1, ry: -Math.PI / 2, roof: 0x6a5c3c, fw: 5, fd: 6, fh: 7, lit: false });
  place('house2', { x: 24.5, z: 7, s: 2.0, ry: -Math.PI / 2, roof: THATCH, fw: 5, fd: 7, fh: 6.5 });
  place('house1', { x: -25, z: -6.5, s: 2.0, ry: Math.PI / 2, roof: 0x6a5c3c, fw: 5, fd: 6, fh: 7 });
  place('house4', { x: 8.5, z: -22.5, s: 2.3, ry: 0, fw: 4.5, fd: 5, fh: 2.5, lit: false, pal: { Stone_Light: 0x7a766c, Stone_Dark: 0x4f4c46, Stone: 0x65625b } });   // the powder store
  place('stable', { x: 18, z: -24, s: 1.55, ry: Math.PI, roof: THATCH, fw: 7, fd: 5, fh: 3.5, cw: 0.5, cd: 0.6 });
  void hA;
  // watch hut by the wicket (timber, small)
  {
    const x = SPOT.hut.x, z = SPOT.hut.z, w = 2.8, dd = 3.0, h = 2.4;
    addBox(chunk(SPOT.hut.x, SPOT.hut.z), x, 0, z, w, h, dd, 0x3e2e22); for (const s of [-1, 1]) for (const t of [-1, 1]) addBox(chunk(SPOT.hut.x, SPOT.hut.z), x + s * (w / 2), 0, z + t * (dd / 2), 0.16, h + 0.1, 0.16, TIMBER);
    B.add(chunk(SPOT.hut.x, SPOT.hut.z), box, mat4r(x - w * 0.27, h + 0.45, z, 0, 0, 0.62, w * 0.72, 0.12, dd + 0.6), THATCH); B.add(chunk(SPOT.hut.x, SPOT.hut.z), box, mat4r(x + w * 0.27, h + 0.45, z, 0, 0, -0.62, w * 0.72, 0.12, dd + 0.6), THATCH);
    addBox(chunk(SPOT.hut.x, SPOT.hut.z), x, 0, z - dd / 2 - 0.03, 0.95, 1.95, 0.06, 0x4a3828); addBox(chunk(SPOT.hut.x, SPOT.hut.z), x + 0.36, 1.0, z - dd / 2 - 0.07, 0.12, 0.05, 0.05, IRON);
    world.addBox(x, z, w, dd);
  }
  // photographed dressing at the well (assets/models/props_real, Poly Haven CC0); absent if the files are
  { const PR = 'assets/models/props_real/', put = async (file, x, z, o = {}) => { const m = await ctx.assets.model(PR + file, { scale: o.scale || 1, castShadow: false }); if (!m) return null; m.position.set(x, world.heightAt(x, z) + (o.y || 0), z); m.rotation.y = o.ry || 0; ctx.scene.add(m); if (o.collide) world.addCircle(x, z, o.collide, { top: 1.1, camera: false }); return m; };
    await put('wooden_bucket_01.glb', SPOT.pump.x + 0.1, SPOT.pump.z + 0.62, { scale: 1.1, ry: 0.7 });
    await put('wine_barrel_01.glb', SPOT.well.x - 1.9, SPOT.well.z + 0.9, { scale: 1.15, ry: 0.3, collide: 0.5 });
    await put('wine_barrel_01.glb', SPOT.well.x - 2.2, SPOT.well.z - 0.2, { scale: 1.1, ry: 1.9, collide: 0.5 });
    const lan = ctx.quality.particles < 0.6 ? null : await put('wooden_lantern_01.glb', SPOT.well.x - 1.2, SPOT.well.z + 1.5, { scale: 1.15, ry: -0.5 });
    if (lan && ctx.props.glow) { const gl = ctx.props.glow(0xffc27a, 0.9, 1.4); gl.position.set(0, 0.28, 0); lan.add(gl); } }
  // well and the pump beside it
  place('well', { x: SPOT.well.x, z: SPOT.well.z, s: 2.1, ry: 0.4, roof: 0x4a4034, collide: false }); world.addCircle(SPOT.well.x, SPOT.well.z, 1.25, { top: 1.3 });
  { const x = SPOT.pump.x, z = SPOT.pump.z, k = chunk(x, z);
    addBox(k, x, 0, z, 0.24, 1.25, 0.24, 0x5a452e); addBox(k, x, 1.25, z, 0.3, 0.07, 0.3, IRON); addBox(k, x, 0.82, z + 0.2, 0.09, 0.09, 0.3, IRON);
    B.add(k, box, mat4r(x, 1.18, z - 0.34, 0.5, 0, 0, 0.06, 0.06, 0.8), IRON);                                                    // the handle
    addBox(k, x, 0, z + 0.62, 0.62, 0.3, 0.9, 0x4a3828); addBox(k, x, 0.24, z + 0.62, 0.5, 0.05, 0.78, 0x22323a);                    // trough, with water in it
    world.addCircle(x, z, 0.35, { top: 1.4, camera: false }); }
  // gardens: fenced plots with rows of green
  const plot = (x0, z0, w, d, seed) => {
    const r = makeRng(seed), fs = 3.0, fw = 0.79 * fs;
    for (let x = x0 + fw / 2; x < x0 + w; x += fw) { prop('fence', x, z0, fs, 0); prop('fence', x, z0 + d, fs, 0); }
    for (let z = z0 + fw / 2; z < z0 + d; z += fw) { if (Math.abs(z - (z0 + d / 2)) > 0.9) prop('fence', x0, z, fs, Math.PI / 2); prop('fence', x0 + w, z, fs, Math.PI / 2); }
    world.addBox(x0 + w / 2, z0, w, 0.2, { top: 1, camera: false }); world.addBox(x0 + w / 2, z0 + d, w, 0.2, { top: 1, camera: false }); world.addBox(x0 + w, z0 + d / 2, 0.2, d, { top: 1, camera: false });
    for (let x = x0 + 0.9; x < x0 + w - 0.5; x += 0.95) for (let z = z0 + 0.8; z < z0 + d - 0.5; z += 1.3) {
      const k = r(); if (k < 0.12) continue; const px = x + r.range(-0.15, 0.15), pz = z + r.range(-0.15, 0.15), hh = k < 0.6 ? r.range(0.3, 0.5) : r.range(0.6, 1.0), ww = k < 0.6 ? 0.6 : 0.34;
      B.add(chunk(x0, z0), cone5, mat4r(px, 0.1 + hh / 2, pz, Math.PI, r() * 6, 0, ww, hh, ww), k < 0.6 ? 0x3d5a34 : 0x55683a);
      if (k > 0.9) B.add(chunk(x0, z0), cone5, mat4r(px, 0.1 + hh, pz, 0, 0, 0, 0.16, 0.16, 0.16), 0xc8b860);
    }
    for (let z = z0 + 0.8; z < z0 + d - 0.5; z += 1.3) addBox(chunk(x0, z0), x0 + w / 2, 0.01, z, w - 0.8, 0.1, 0.7, 0x3a2e22);
  };
  plot(9.5, -14.5, 7.5, 6.5, 11); plot(-14.5, -3.5, 6.5, 6, 23); plot(11.5, 1.2, 6.5, 5.6, 37);
  // dressing
  const barrel = (x, z, y = 0, sc = 1) => { const k = chunk(x, z); B.add(k, cyl8, mat4r(x, y + 0.5 * sc, z, 0, x, 0, 0.74 * sc, 1.0 * sc, 0.74 * sc), (px, py) => (Math.abs(py) > 0.42 ? 0x2e2118 : 0x4a3626)); for (const by of [0.22, 0.78]) B.add(k, cyl8, mat4r(x, y + by * sc, z, 0, x, 0, 0.79 * sc, 0.06 * sc, 0.79 * sc), IRON); };
  const crate = (x, z, y = 0, sc = 1, ry = 0) => { const k = chunk(x, z); addBox(k, x, y, z, 0.9 * sc, 0.9 * sc, 0.9 * sc, 0x5a452e, ry); addBox(k, x, y + 0.36 * sc, z, 0.95 * sc, 0.12 * sc, 0.95 * sc, 0x3a2b1f, ry); };
  const stack = (x, z, seed) => { const r = makeRng(seed); for (let i = 0; i < 5; i++) { const k = r(), px = x + r.range(-1, 1), pz = z + r.range(-0.9, 0.9); if (k < 0.45) barrel(px, pz, 0, r.range(0.9, 1.1)); else crate(px, pz, 0, r.range(0.8, 1.05), r() * 3); } crate(x + 0.2, z, 0.82, 0.7, r() * 3); world.addCircle(x, z, 1.25, { top: 1.1, camera: false }); };
  stack(-18.2, 17.2, 3); stack(-25.6, 15.5, 5); stack(12.5, -24.5, 7); stack(-18.5, -2.4, 9); stack(-9, 22.6, 13);
  prop('cart', 13.5, -19.5, 2.6, 0.7, 1.2);
  prop('stand2', -8.6, 4.6, 2.4, 1.2, 1.0, 0, { RoofTiles_Red: 0x5a4a34, Beige: 0x8a7d66 });
  for (const [x, z] of [[16, -21.5], [16.9, -22.4], [20, -22], [-12, -9.5], [-13, -10.2], [22, 2.4]]) prop('hay', x, z, 6.5, x);
  prop('bags', -19.2, 23.4, 4.6, 0.3); prop('bags', -15.8, 20, 4.2, 1.9); prop('bags', 10, -20.8, 4.4, 2.4);
  prop('cauldron', 9.4, 9.6, 2.6, 0.2, 0.55); prop('bonfire', 9.4, 9.6, 2.9, 0);
  prop('bench', -2.6, 4.6, 2.6, 0.2, 0.7); prop('bench', 3.6, -2.4, 2.6, 2.2, 0.7);
  // lanterns round the town (the pooled real lights pick the nearest four)
  for (const [x, z, ry] of [[-3.4, -20, 0], [3.4, -10, Math.PI], [-9.5, -1.5, 1.6], [6.6, 2.5, -1.6], [-11.5, 10.5, 0.8], [8.2, 14.2, -2.2], [-16, 12.5, 1.6], [16.5, 11, -1.2], [-15.5, -12.5, 2.6], [15, -9, -0.6], [-13.4, 23.6, 2.4], [19.5, 24.5, 3.1], [-27.5, 9.5, 1.2], [27.5, -10, -1.6], [1.5, 27.6, 0], [-28, 26, 2.2]]) lantern(x, z, { ry });
  // window light spilling from the lit houses (no real light: glow + ground pool only)
  for (const [x, z] of [[-3.6, 15], [3.6, 15], [-13.8, -18.5], [17, -17], [21.6, 7], [-22, -6.5], [20.6, 20.4]]) lamps.add(x, 1.9, z, { size: 3.4, pool: 3.6, power: 0 });
  // forge hearth
  R.forgeFire = new THREE.Vector3(SPOT.forge.x + 3.6, 1.15, SPOT.forge.z + 1.6);
  lamps.add(R.forgeFire.x, 1.3, R.forgeFire.z, { color: 0xff7a2a, size: 4.4, pool: 5.5, power: 0 });
  addBox(chunk(SPOT.forge.x, SPOT.forge.z), R.forgeFire.x, 0, R.forgeFire.z, 1.3, 0.9, 1.1, 0x55524c); addBox((chunk(SPOT.forge.x, SPOT.forge.z)) + ':glow', R.forgeFire.x, 0.9, R.forgeFire.z, 0.9, 0.1, 0.7, 0xff6a20);
  addBox(chunk(SPOT.forge.x, SPOT.forge.z), R.forgeFire.x - 1.8, 0, R.forgeFire.z - 0.6, 0.5, 0.55, 0.35, 0x3a2b1f); addBox(chunk(SPOT.forge.x, SPOT.forge.z), R.forgeFire.x - 1.8, 0.55, R.forgeFire.z - 0.6, 0.72, 0.2, 0.26, 0x2e2e32);      // anvil
  addBox(chunk(SPOT.forge.x, SPOT.forge.z), R.forgeFire.x - 0.4, 0.9, R.forgeFire.z - 1.5, 2.4, 0.06, 0.06, TIMBER2); for (const s of [-1, 1]) addBox(chunk(SPOT.forge.x, SPOT.forge.z), R.forgeFire.x - 0.4 + s * 1.2, 0, R.forgeFire.z - 1.5, 0.08, 0.92, 0.08, TIMBER2);   // the rail where the spare gloves hang
  world.addCircle(R.forgeFire.x, R.forgeFire.z, 0.9, { top: 1, camera: false }); world.addBox(R.forgeFire.x - 0.4, R.forgeFire.z - 1.5, 2.5, 0.2, { top: 0.95, camera: false });
  R.forgeLight = new THREE.PointLight(0xff7a2a, 0, 16, 1.7); R.forgeLight.position.copy(R.forgeFire).y += 0.6; scene.add(R.forgeLight);

  // ── the word on the post
  {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 512; const g = cv.getContext('2d');
    g.fillStyle = '#4b392a'; g.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${20 + (i * 37) % 40},${14 + (i * 17) % 22},8,${0.18 + (i % 5) * 0.05})`; g.lineWidth = 1 + (i % 3); const x = (i * 53) % 128; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, 170, x - 6, 340, x + 3, 512); g.stroke(); }
    g.font = '700 54px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    'CROATOAN'.split('').forEach((ch, i) => { const y = 38 + i * 62; g.fillStyle = 'rgba(12,8,5,0.95)'; g.fillText(ch, 66, y + 2); g.fillStyle = 'rgba(214,190,150,0.5)'; g.fillText(ch, 63.5, y - 1); g.fillStyle = 'rgba(28,19,12,1)'; g.fillText(ch, 64.6, y + 0.6); });
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 2.8), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    m.position.set(SPOT.post.x, 2.35, GATE.z - 0.46); m.rotation.y = Math.PI; scene.add(m); R.croatoan = m;
  }

  // ── the Hollow: spring pool, the old spring-house, the dead oak, four cold braziers
  {
    const hx = HOLLOW.x, hz = HOLLOW.z, gy = height(hx, hz);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(4.6, 28), new THREE.MeshStandardMaterial({ color: 0x1a2a30, roughness: 0.08, metalness: 0.6, transparent: true, opacity: 0.88 }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(hx, gy + 0.32, hz); scene.add(pool); R.pool = pool;
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + 0.2, r = 4.7 + (i % 3) * 0.3, x = hx + Math.cos(a) * r, z = hz + Math.sin(a) * r; if (M.rock) prop('rock', x, z, 0.9 + (i % 4) * 0.3, a, 0, height(x, z) - 0.15, { Rock: 0x5a5c58, Green: 0x3a4a34 }); }
    // spring-house: squat stone hut, door facing the pool
    const sx = hx, sz = hz + 13.2, sy = height(sx, sz) - 0.1;
    place('house4', { x: sx, z: sz, y: sy, s: 2.0, ry: Math.PI, fw: 4, fd: 4.2, fh: 2.3, lit: false, pal: { Stone_Light: 0x6c6a62, Stone_Dark: 0x45433e, Stone: 0x595750, Wood: 0x2e2218, Wood_Side: 0x241a12 } });
    R.springHouse = { x: sx, z: sz };
    for (const [ox, oz] of [[-2.9, -1.4], [2.8, -1.8], [3.3, -0.3]]) { const py = height(sx + ox, sz + oz) - 0.05; if (ox < 0) B.add('hollow', cyl8, mat4r(sx + ox, py + 0.5, sz + oz, 0, 0, 0, 0.74, 1, 0.74), 0x3a2b1f); else addBox('hollow', sx + ox, py, sz + oz, 0.85, 0.85, 0.85, 0x4a3828, ox); world.addCircle(sx + ox, sz + oz, 0.5, { top: py + 1, camera: false }); }
    // dead oak
    const ox = hx - 12, oz = hz + 0.5, oy = height(ox, oz) - 0.2;
    if (M.dead1) { const bb = new THREE.Box3().setFromObject(M.dead1); B.addModel('hollow', M.dead1, mat4(ox, oy, oz, 0.4, 3.9).multiply(new THREE.Matrix4().makeTranslation(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2)), () => 0x2a221c); }
    else addBox('hollow', ox, oy, oz, 0.7, 7, 0.7, 0x2a221c);
    world.addCircle(ox, oz, 0.7, { camera: false }); R.oak = { x: ox, z: oz, y: oy };
    // braziers (cold iron baskets on three legs; the flame is added when they are lit)
    R.braziers = BRAZIERS.map((b, i) => {
      const y = height(b.x, b.z);
      B.add('hollow', new THREE.CylinderGeometry(0.46, 0.26, 0.44, 10, 1, true), mat4r(b.x, y + 1.02, b.z, 0, 0, 0, 1), 0x34302c);
      B.add('hollow', new THREE.CylinderGeometry(0.27, 0.27, 0.05, 10), mat4r(b.x, y + 0.8, b.z, 0, 0, 0, 1), 0x2a2622);
      for (let k = 0; k < 3; k++) { const a = k / 3 * 6.283; B.add('hollow', box, mat4r(b.x + Math.cos(a) * 0.3, y + 0.42, b.z + Math.sin(a) * 0.3, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3, 0.06, 0.9, 0.06), 0x2a2622); }
      for (let k = 0; k < 5; k++) { const a = k * 1.3; B.add('hollow', box, mat4r(b.x + Math.cos(a) * 0.16, y + 1.12, b.z + Math.sin(a) * 0.16, a, a * 2, 0.4, 0.42, 0.1, 0.1), 0x241c16); }
      world.addCircle(b.x, b.z, 0.5, { top: y + 1.3, camera: false });
      const lamp = lamps.add(b.x, y + 1.55, b.z, { color: 0xffa040, size: 5.2, pool: 8.5, power: 44, dist: 20, lit: false, safe: 8.5 });
      return { x: b.x, z: b.z, y, lamp, lit: false, index: i };
    });
  }
  // ── lantern posts along the path to the Hollow (unlit until the party lights them)
  R.posts = POSTS.map((p, i) => { const lamp = lantern(p.x, p.z, { key: 'path', ry: i % 2 ? 2.2 : -1.0, toggle: true, lit: false, lamp: { lit: false, pool: 6.5, size: 3.6, power: 34, dist: 18, safe: 6.5 } }); return { x: p.x, z: p.z, lamp, lit: false, index: i }; });
  // "CRO" cut into a tree by the path — the first three letters, where someone was interrupted
  {
    const tx = 6.6, tz = 50.5, ty = height(tx, tz);
    B.add('path', cyl8, mat4r(tx, ty + 3.4, tz, 0, 0, 0.03, 1.0, 7.2, 1.0), 0x2f2620); world.addCircle(tx, tz, 0.6, { camera: false });
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d'); g.clearRect(0, 0, 256, 128);
    g.font = '700 92px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(200,180,140,0.55)'; g.fillText('CRO', 126, 62); g.fillStyle = 'rgba(16,11,7,0.95)'; g.fillText('CRO', 128, 65);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }));
    const a = Math.atan2(PATH[1].x + 0.4 - tx, 47 - tz); m.position.set(tx + Math.sin(a) * 0.515, ty + 1.7, tz + Math.cos(a) * 0.515); m.rotation.y = a; scene.add(m); R.croTree = { x: tx, z: tz };
  }

  // ── bake the static town
  const stdMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0 });
  const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: true });
  glowMat.color.setScalar(1.6);
  R.staticTris = B.tris(); R.chunks = [];
  // The sun's shadow cascades would redraw every baked chunk twice more, so the real geometry does not cast:
  // a few hundred triangles of invisible stand-in boxes (one per building, one per wall run) cast instead.
  const shadowMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  for (const key of B.keys()) {
    const glow = key.endsWith(':glow'), proxy = key === 'shadow', geo = B.geometry(key); if (!geo) continue;
    const m = new THREE.Mesh(geo, proxy ? shadowMat : glow ? glowMat : stdMat); m.name = 'rk:' + key; m.castShadow = proxy; m.receiveShadow = !glow && !proxy; if (proxy) m.renderOrder = -5; scene.add(m); if (!proxy) R.chunks.push(m);
  }

  // ── the forest: instanced per 32 m cell, culled by distance in update
  {
    const types = {};
    const bake = (k, color, trunk) => { const src = M[k]; if (!src) return; const bb = new THREE.Box3().setFromObject(src); const tb = new Batcher(); tb.addModel('g', src, new THREE.Matrix4().makeTranslation(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2), (n) => (n === 'Green' ? color : n === 'Rock' ? 0x5a5c58 : trunk)); types[k] = { geo: tb.geometry('g'), h: bb.max.y - bb.min.y }; };
    bake('pine1', 0x1d3226, 0x2a2019); bake('pine3', 0x22382a, 0x2a2019); bake('dead1', 0, 0x2c241e); bake('dead2', 0, 0x322a24); bake('dead3', 0, 0x2a221c); bake('bush', 0x2a4230, 0x2a2019); bake('rock', 0x3a4a34, 0x2a2019); bake('stump', 0x3a4a34, 0x3a2a1f); bake('log', 0x3a4a34, 0x33261c);
    const forestMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 });
    const cells = new Map(), CELL = 28;
    const put = (type, x, z, s, ry, tilt = 0) => { if (!types[type]) return; const k = Math.floor(x / CELL) + ':' + Math.floor(z / CELL) + ':' + type; let a = cells.get(k); if (!a) { a = []; cells.set(k, a); } a.push({ x, z, s, ry, tilt }); };
    const clear = (x, z, m = 0) => {
      if (x > TOWN.x0 - 3.5 - m && x < TOWN.x1 + 3.5 + m && z > TOWN.z0 - 3.5 - m && z < TOWN.z1 + 3.5 + m) return false;
      if (z < TOWN.z0 && Math.abs(x) < 5.2 + m) return false;
      if (distToPath(x, z) < 3.4 + m) return false;
      if (Math.hypot(x - HOLLOW.x, z - HOLLOW.z) < HOLLOW.r - 1.5 + m) return false;
      return true;
    };
    // the bulk of the wood: a seven-tier pine with ragged skirts in ~125 triangles (reads as a pine in fog at any distance)
    { const tb = new Batcher(), tr = makeRng(77);
      tb.add('g', cyl6, mat4r(0, 0.55, 0, 0, 0, 0, 0.1, 1.1, 0.1), 0x2a2019);
      for (let i = 0; i < 7; i++) {
        const g = new THREE.ConeGeometry(0.5, 1, 8, 1), p = g.attributes.position, jit = []; for (let k = 0; k < 8; k++) jit.push([tr.range(0.74, 1.2), tr.range(-0.2, 0.08)]);
        for (let v = 0; v < p.count; v++) if (p.getY(v) < -0.49) { const x = p.getX(v), z = p.getZ(v); if (Math.hypot(x, z) > 0.01) { const k = ((Math.round(Math.atan2(z, x) / (Math.PI / 4)) % 8) + 8) % 8; p.setXYZ(v, x * jit[k][0], -0.5 + jit[k][1], z * jit[k][0]); } }
        g.computeVertexNormals();
        const w = 1.02 - i * 0.125, y = 0.74 + i * 0.295, hh = 0.56 - i * 0.02;
        tb.add('g', g, mat4r(tr.range(-0.02, 0.02), y, tr.range(-0.02, 0.02), tr.range(-0.05, 0.05), tr() * 6, tr.range(-0.05, 0.05), w, hh, w), (x, yy) => (yy > 0.1 ? 0x29412f : i % 2 ? 0x1b2f24 : 0x203628));
      }
      types.pineLo = { geo: tb.geometry('g'), h: 2.8 }; }
    const fr = makeRng(90210), nTrees = low ? 300 : 430, heroMax = low ? 22 : 44; let colliders = 0; const list = [];
    for (let i = 0, tries = 0; i < nTrees && tries < 6000; tries++) {
      const x = fr.range(-92, 92), z = fr.range(-96, 132); if (!clear(x, z)) continue;
      const k = fr(); list.push({ x, z, k, s: fr.range(3.4, 5.6) * (fr() < 0.12 ? 1.35 : 1), ry: fr() * 6.283, tilt: fr.range(-0.05, 0.05), near: Math.min(distToPath(x, z), z < TOWN.z0 ? Math.abs(x) + Math.max(0, -62 - z) : 99) }); i++;
    }
    // the kit's detailed pines go where the party will actually brush past them: beside the road and the path
    const byNear = list.filter((t) => t.k < 0.93).sort((a, b2) => a.near - b2.near); byNear.slice(0, heroMax).forEach((t, i) => { t.hero = i % 2 ? 'pine1' : 'pine3'; });
    for (const t of list) {
      const type = t.hero && types[t.hero] ? t.hero : t.k < 0.93 ? 'pineLo' : t.k < 0.965 ? 'dead1' : 'dead2', dead = type.startsWith('dead');
      put(type, t.x, t.z, dead ? 2.4 + (t.s - 3.4) * 0.5 : t.s * (type === 'pineLo' ? 1.1 : 1), t.ry, t.tilt);
      if (colliders < 170 && Math.abs(t.x) < 56 && t.z > -66 && t.z < 122) { world.addCircle(t.x, t.z, dead ? 0.35 : 0.5, { camera: false }); colliders++; }
    }
    // spooky dead trees placed by hand at the Hollow's rim and along the path
    for (const [x, z, s, t] of [[HOLLOW.x + 13, HOLLOW.z - 9, 3.4, 'dead2'], [HOLLOW.x + 15.5, HOLLOW.z + 6, 3.0, 'dead3'], [HOLLOW.x - 7, HOLLOW.z + 15, 3.3, 'dead1'], [HOLLOW.x - 14.5, HOLLOW.z - 9.5, 3.6, 'dead3'], [16.5, 50, 3.0, 'dead1'], [-13.5, 66, 3.2, 'dead2'], [2, 77, 3.0, 'dead3']]) { put(t, x, z, s, x); world.addCircle(x, z, 0.35, { camera: false }); }
    const ur = makeRng(4242), nUnder = low ? 60 : 120;
    for (let i = 0, tries = 0; i < nUnder && tries < 3000; tries++) {
      const x = ur.range(-70, 70), z = ur.range(-80, 126); if (!clear(x, z, -1.4)) continue; i++;
      const k = ur(); put(k < 0.5 ? 'bush' : k < 0.86 ? 'rock' : k < 0.95 ? 'stump' : 'log', x, z, k < 0.5 ? ur.range(1, 1.7) : k < 0.86 ? ur.range(0.8, 2) : ur.range(0.9, 1.3), ur() * 6.283);
    }
    R.forest = []; const d = new THREE.Object3D(); let ftris = 0;
    for (const [k, list] of cells) {
      const [cx, cz, type] = k.split(':'), t = types[type]; const im = new THREE.InstancedMesh(t.geo, forestMat, list.length);
      list.forEach((o, i) => { d.position.set(o.x, height(o.x, o.z) - 0.15, o.z); d.rotation.set(o.tilt, o.ry, o.tilt * 0.7); d.scale.setScalar(o.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
      im.castShadow = false; im.receiveShadow = false; im.computeBoundingSphere(); im.name = 'rk:forest'; scene.add(im);
      R.forest.push({ mesh: im, x: (+cx + 0.5) * CELL, z: (+cz + 0.5) * CELL }); ftris += list.length * (t.geo.index.count / 3);
    }
    R.forestTris = ftris;
  }

  // ── low fog sheets drifting over the ground (skipped on Low)
  if (!low) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); const img = g.createImageData(128, 128);
    const nr = makeRng(31337), lat = (n) => { const a2 = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a2[i] = nr(); return a2; }, L = [[5, lat(5)], [11, lat(11)], [23, lat(23)]];
    const samp = (n, d, u, v2) => { const x = u * (n - 1), y = v2 * (n - 1), xi = Math.min(n - 2, Math.floor(x)), yi = Math.min(n - 2, Math.floor(y)); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a2 = d[yi * n + xi], b2 = d[yi * n + xi + 1], c2 = d[(yi + 1) * n + xi], d2 = d[(yi + 1) * n + xi + 1]; return a2 + (b2 - a2) * fx + (c2 - a2) * fy + (a2 - b2 - c2 + d2) * fx * fy; };
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const u = x / 127, v2 = y / 127, n = samp(L[0][0], L[0][1], u, v2) * 0.55 + samp(L[1][0], L[1][1], u, v2) * 0.3 + samp(L[2][0], L[2][1], u, v2) * 0.15;
      const ex = Math.min(1, Math.sin(u * Math.PI) * 1.6), ey = Math.min(1, Math.sin(v2 * Math.PI) * 1.6), i = (y * 128 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = Math.max(0, Math.min(255, (n - 0.36) * 520 * ex * ey));
    }
    g.putImageData(img, 0, 0); const tex = new THREE.CanvasTexture(cv);
    const fb = new Batcher(), plane = new THREE.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
    const sheets = [[0, -40, 46, 0.7], [-20, 4, 40, 0.55], [18, 14, 44, 0.8], [10, 46, 40, 0.9], [-4, 72, 46, 0.8], [6, 100, 52, 0.6], [30, -18, 36, 1.2], [-30, 34, 38, 1.1]];
    const pos = [], uv = [], idx = [];
    sheets.forEach(([x, z, s, y], i) => { const gy = height(x, z) + y, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let k = 0; k < 4; k++) { pos.push(x + c[k][0] * s / 2, gy, z + c[k][1] * s / 2); uv.push(k === 1 || k === 2 ? 1 : 0, k >= 2 ? 1 : 0); } idx.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2); });
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); void fb;
    const fm = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: tex, color: 0x9fb0b2, transparent: true, opacity: 0.16, depthWrite: false, fog: true, side: THREE.DoubleSide }));
    fm.renderOrder = 8; fm.frustumCulled = false; scene.add(fm); R.fogSheets = fm;
  }

  return R;      // the caller adds its own lamps (the Heart, a carried lantern) and then calls R.lamps.build(scene)
}
