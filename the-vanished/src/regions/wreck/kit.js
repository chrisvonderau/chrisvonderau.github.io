// The City of Z — building kit: merged static geometry, instancing, glow registry, glyph art, murals, pooled lights.
// Everything here is owned by the wreck region (src/regions/wreck.js).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const PAL = { teal: 0x35ffd0, cyan: 0x7fe9ff, amber: 0xffb454, violet: 0xb07aff, red: 0xff4a3a, gold: 0xffd98a, hull: 0x22353d, floor: 0x10191d };
export const CHALK = '"Chalkduster","Bradley Hand","Noteworthy","Marker Felt","Segoe Print","Comic Sans MS",cursive';

export function mat4(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
}
const toM = (t) => (t.isMatrix4 ? t : mat4(t.x, t.y || 0, t.z, t.rx || 0, t.ry || 0, t.rz || 0, t.sx ?? t.s ?? 1, t.sy ?? t.s ?? 1, t.sz ?? t.s ?? 1));
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Collect primitives, then merge them into ONE mesh (one draw call). */
export class Batch {
  constructor() { this.g = []; }
  /** Box with UVs in metres (so a tiling texture never stretches). */
  box(w, h, d, x, y, z, ry = 0, tile = 4, rx = 0, rz = 0, tileV = tile) {
    const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tileV); }
    geo.applyMatrix4(mat4(x, y, z, rx, ry, rz)); this.g.push(geo); return this;
  }
  /** Flat quad on the floor (y up), UVs in metres. */
  quad(w, d, x, y, z, ry = 0, tile = 4) {
    const geo = new THREE.PlaneGeometry(w, d), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile);
    geo.applyMatrix4(mat4(x, y, z, -Math.PI / 2, ry, 0)); this.g.push(geo); return this;
  }
  add(geo, m) { const g = geo.clone(); if (m) g.applyMatrix4(m); this.g.push(g); return this; }
  get count() { return this.g.length; }
  build(material, { cast = false, receive = true, name = '' } = {}) {
    if (!this.g.length) return null;
    const merged = mergeGeometries(this.g, false); for (const g of this.g) g.dispose(); this.g.length = 0;
    const m = new THREE.Mesh(merged, material); m.castShadow = cast; m.receiveShadow = receive; m.name = name; m.matrixAutoUpdate = false; m.updateMatrix(); return m;
  }
}

/** One InstancedMesh from a list of transforms ({x,y,z,rx,ry,rz,s|sx,sy,sz} or Matrix4). */
export function instances(geo, mat, list, { cast = false, receive = false } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); im.count = list.length;
  list.forEach((t, i) => im.setMatrixAt(i, toM(t)));
  im.instanceMatrix.needsUpdate = true; im.castShadow = cast; im.receiveShadow = receive; im.computeBoundingSphere(); im.matrixAutoUpdate = false; return im;
}
/** Instance every mesh of a (static) GLB. One draw call per mesh in the file. Resolves null if the file is missing. */
export async function modelInstances(ctx, path, list, o = {}) {
  if (!list.length || !ctx.assets.has(path)) return null;
  const g = await ctx.assets.gltf(path); if (!g) return null;
  g.scene.updateMatrixWorld(true);
  const group = new THREE.Group(), tmp = new THREE.Matrix4(); group.name = path.split('/').pop();
  g.scene.traverse((src) => {
    if (!src.isMesh) return;
    src.geometry.userData.shared = true;
    const m = src.material.clone(); m.userData = {}; if (m.map) m.map.userData.shared = true;
    if (o.tint !== undefined) m.color.multiply(new THREE.Color(o.tint));
    if (o.glow && m.isMeshStandardMaterial) {
      m.emissive = new THREE.Color(o.glowColor ?? 0xffffff); if (m.map) m.emissiveMap = m.map; else m.emissive.copy(src.material.color); m.emissiveIntensity = o.glow;
      if (o.glows) o.glows.push({ m, base: o.glow, std: true, phase: o.phase ?? 0, amp: 0.22, speed: 0.7, fixed: false });
      if (o.tips) {      // bioluminescence: dark at the root, alight toward the tips (height measured along the model's own up axis)
        const up = new THREE.Vector3(0, 1, 0).transformDirection(new THREE.Matrix4().copy(src.matrixWorld).invert()), bb = src.geometry.boundingBox || (src.geometry.computeBoundingBox(), src.geometry.boundingBox);
        let lo = Infinity, hi = -Infinity; for (let c = 0; c < 8; c++) { const d = up.x * (c & 1 ? bb.max.x : bb.min.x) + up.y * (c & 2 ? bb.max.y : bb.min.y) + up.z * (c & 4 ? bb.max.z : bb.min.z); lo = Math.min(lo, d); hi = Math.max(hi, d); }
        const uUp = { value: up }, uR = { value: new THREE.Vector2(lo + (hi - lo) * (o.tips[0] ?? 0.2), lo + (hi - lo) * (o.tips[1] ?? 0.85)) };
        m.onBeforeCompile = (sh) => { sh.uniforms.uTipUp = uUp; sh.uniforms.uTipR = uR;
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTip; uniform vec3 uTipUp; uniform vec2 uTipR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTip = smoothstep(uTipR.x, uTipR.y, dot(position, uTipUp));');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTip;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= (0.05 + vTip * vTip);'); };
        m.customProgramCacheKey = () => 'z-tips';
      }
    }
    if (o.rough !== undefined) m.roughness = o.rough; if (o.metal !== undefined) m.metalness = o.metal;
    const im = new THREE.InstancedMesh(src.geometry, m, list.length);
    list.forEach((t, i) => im.setMatrixAt(i, tmp.multiplyMatrices(toM(t), src.matrixWorld)));
    im.instanceMatrix.needsUpdate = true; im.castShadow = !!o.cast; im.receiveShadow = false; im.computeBoundingSphere(); im.matrixAutoUpdate = false;
    group.add(im);
  });
  return group;
}

// ─────────────────────────────────────────────────────────────── glow registry
/** Every emissive thing registers here so the whole city can pulse slowly and dim when the core is taken. */
export class Glows {
  constructor() { this.list = []; this.power = 1; this.t = 0; }
  /** MeshBasicMaterial whose colour is driven above 1.0 (HDR) so it blooms. */
  basic(color, base = 2, o = {}) {
    const m = new THREE.MeshBasicMaterial(Object.assign({ color: 0xffffff }, o.params)); const c = new THREE.Color(color);
    const e = { m, c, base, std: false, phase: o.phase ?? Math.random() * 6, amp: o.amp ?? 0.18, speed: o.speed ?? 0.9, fixed: !!o.fixed }; m.color.copy(c).multiplyScalar(base); this.list.push(e); return m;
  }
  /** MeshStandardMaterial with a driven emissive. */
  std(color, emissive, base = 1.5, o = {}) {
    const m = new THREE.MeshStandardMaterial(Object.assign({ color, emissive, emissiveIntensity: base, roughness: 0.4, metalness: 0.2 }, o.params));
    this.list.push({ m, base, std: true, phase: o.phase ?? Math.random() * 6, amp: o.amp ?? 0.18, speed: o.speed ?? 0.9, fixed: !!o.fixed }); return m;
  }
  entry(m) { return this.list.find((e) => e.m === m); }
  setBase(m, base) { const e = this.entry(m); if (e) e.base = base; }
  update(dt) {
    this.t += dt; const t = this.t, P = this.power;
    for (let i = 0; i < this.list.length; i++) {
      const e = this.list[i], k = e.base * (e.fixed ? 1 : P) * (1 + Math.sin(t * e.speed + e.phase) * e.amp);
      if (e.std) e.m.emissiveIntensity = k; else e.m.color.copy(e.c).multiplyScalar(k);
    }
  }
}

// ─────────────────────────────────────────────────────────────── pooled point lights
/** Many light "anchors", a handful of real PointLights that hop to whichever anchors are nearest the action. */
export class LightPool {
  constructor(scene, n = 5) {
    this.slots = []; this.anchors = []; this.power = 1; this.t = 0;
    for (let i = 0; i < n; i++) { const l = new THREE.PointLight(0xffffff, 0, 28, 1.7); l.castShadow = false; scene.add(l); this.slots.push({ l, a: null, k: 0 }); }
  }
  add(x, y, z, color = PAL.teal, intensity = 50, dist = 28) { const a = { x, y, z, color, intensity, dist, on: true, want: false, held: false, d: 0, mul: 1 }; this.anchors.push(a); return a; }
  update(dt, f) {
    this.t -= dt; const n = this.slots.length;
    if (this.t <= 0) {
      this.t = 0.3;
      for (const a of this.anchors) { a.d = a.on ? (a.x - f.x) ** 2 + (a.z - f.z) ** 2 : 1e12; a.want = false; }
      for (let k = 0; k < n; k++) { let best = null; for (const a of this.anchors) if (!a.want && a.d < 1e11 && (!best || a.d < best.d)) best = a; if (best) best.want = true; }
    }
    for (const s of this.slots) {
      if (s.a && s.a.want) s.k = Math.min(1, s.k + dt * 2.5);
      else { s.k = Math.max(0, s.k - dt * 3); if (s.k <= 0) { if (s.a) s.a.held = false; s.a = null; for (const a of this.anchors) if (a.want && !a.held) { a.held = true; s.a = a; s.l.position.set(a.x, a.y, a.z); s.l.color.set(a.color); s.l.distance = a.dist; break; } } }
      s.l.intensity = s.a ? s.a.intensity * s.a.mul * s.k * this.power : 0;
    }
  }
}

// ─────────────────────────────────────────────────────────────── glyphs
const GLYPH_DRAW = {
  eye(g, s) { g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.95, s, 0); g.quadraticCurveTo(0, s * 0.95, -s, 0); g.stroke(); g.beginPath(); g.arc(0, 0, s * 0.26, 0, 6.2832); g.fill(); },
  river(g, s) { for (let k = -1; k <= 1; k++) { g.beginPath(); for (let i = 0; i <= 24; i++) { const x = -s + (i / 24) * 2 * s, y = k * s * 0.55 + Math.sin((i / 24) * Math.PI * 3) * s * 0.2; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); } },
  ladder(g, s) { g.beginPath(); for (const x of [-0.5, 0.5]) { g.moveTo(x * s, -s); g.lineTo(x * s, s); } for (let k = 0; k < 4; k++) { const y = -0.72 * s + k * 0.48 * s; g.moveTo(-0.5 * s, y); g.lineTo(0.5 * s, y); } g.stroke(); },
  moons(g, s) { for (const x of [-0.5, 0.5]) { g.beginPath(); g.arc(x * s, 0, s * 0.42, 0, 6.2832); g.stroke(); } g.beginPath(); g.arc(-0.5 * s, 0, s * 0.2, 0, 6.2832); g.fill(); },
  hand(g, s) { g.beginPath(); g.arc(0, s * 0.45, s * 0.42, Math.PI, 0); g.stroke(); g.beginPath(); for (let k = 0; k < 5; k++) { const a = Math.PI * (1.12 + k * 0.19); g.moveTo(Math.cos(a) * s * 0.42, s * 0.45 + Math.sin(a) * s * 0.42); g.lineTo(Math.cos(a) * s * 1.05, s * 0.45 + Math.sin(a) * s * 1.25); } g.stroke(); },
  tooth(g, s) { g.beginPath(); g.moveTo(-0.7 * s, -0.45 * s); g.lineTo(0.7 * s, -0.45 * s); g.lineTo(0, s); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-0.9 * s, -0.85 * s); g.lineTo(0.9 * s, -0.85 * s); g.stroke(); },
};
export const GLYPH_NAMES = { eye: 'the Eye', river: 'the River', ladder: 'the Ladder', moons: 'the Twin Moons', hand: 'the Hand', tooth: 'the Tooth' };
export function drawGlyph(g, name, cx, cy, s) { g.save(); g.translate(cx, cy); g.lineCap = 'round'; g.lineJoin = 'round'; GLYPH_DRAW[name](g, s); g.restore(); }
/** A decorative rune of the builders: strokes on a 3×3 lattice, the same for the same seed. */
export function drawRune(g, seed, cx, cy, s) {
  let n = seed * 9301 + 49297; const r = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
  const P = (i) => [((i % 3) - 1) * s * 0.72, (Math.floor(i / 3) - 1) * s * 0.72];
  g.save(); g.translate(cx, cy); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  let a = Math.floor(r() * 9); g.moveTo(...P(a)); const k = 2 + Math.floor(r() * 3);
  for (let i = 0; i < k; i++) { let b = Math.floor(r() * 9); if (b === a) b = (b + 4) % 9; const p = P(b); if (r() < 0.35) g.quadraticCurveTo(0, 0, p[0], p[1]); else g.lineTo(p[0], p[1]); a = b; }
  g.stroke();
  if (r() < 0.6) { const c = P(Math.floor(r() * 9)); g.beginPath(); g.arc(c[0], c[1], s * 0.15, 0, 6.2832); if (r() < 0.5) g.fill(); else g.stroke(); }
  g.restore();
}
export function canvasTex(w, h, draw, { srgb = true, repeat = false } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
/** A strip of runes that tiles horizontally: used for the glowing bands that run along every wall. */
export function runeStrip(seed = 1, color = '#7dffe6') {
  return canvasTex(1024, 64, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 3.2;
    g.globalAlpha = 0.55; g.fillRect(0, 3, w, 2); g.fillRect(0, h - 5, w, 2); g.globalAlpha = 1;
    for (let i = 0; i < 20; i++) { if (i % 5 === 4) { g.fillRect(i * 51.2 + 22, 28, 8, 8); continue; } drawRune(g, seed * 37 + i, i * 51.2 + 25.6, 32, 17); }
  }, { repeat: true });
}

// ─────────────────────────────────────────────────────────────── murals
export function wrapText(g, text, x, y, maxW, lh) {
  const words = String(text).split(' '); let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = t; }
  if (line) { g.fillText(line, x, y); y += lh; } return y;
}
/** Dark wall panel with faint builder's runes, ready for chalk. */
export function panelBackground(g, W, H, seed = 3, tone = '#0b1a1f') {
  g.fillStyle = tone; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.7); gr.addColorStop(0, 'rgba(60,140,140,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(90,220,200,0.16)'; g.fillStyle = 'rgba(90,220,200,0.16)'; g.lineWidth = 2;
  for (let y = 0; y < 5; y++) for (let x = 0; x < 20; x++) drawRune(g, seed * 100 + y * 31 + x, 30 + x * (W - 60) / 19, 40 + y * (H - 80) / 4, 13);
  g.strokeStyle = 'rgba(120,255,230,0.5)'; g.lineWidth = 4; g.strokeRect(8, 8, W - 16, H - 16);
}
export function chalk(g, size = 34, color = '#f4f1e4') { g.font = `${size}px ${CHALK}`; g.fillStyle = color; g.strokeStyle = color; g.lineWidth = Math.max(2.5, size / 10); g.lineCap = 'round'; g.lineJoin = 'round'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,255,255,0.35)'; g.shadowBlur = 4; }
export function arrow(g, x0, y0, x1, y1, head = 14) { const a = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - 0.45) * head, y1 - Math.sin(a - 0.45) * head); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a + 0.45) * head, y1 - Math.sin(a + 0.45) * head); g.stroke(); }
/**
 * A mural on a wall. o: {x, y (centre height), z, ry (facing: 0 = faces +Z), w, h, draw(g, W, H), bright}
 * Returns {mesh, pos, normal, w, h}.
 */
export function makeMural(glows, o) {
  const W = 1024, H = Math.round(1024 * o.h / o.w), tex = canvasTex(W, H, o.draw);
  const m = glows.basic(0xffffff, o.bright ?? 1.25, { params: { map: tex }, amp: 0.05, speed: 0.6 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), m); mesh.position.set(o.x, o.y, o.z); mesh.rotation.y = o.ry || 0;
  return { mesh, tex, pos: mesh.position, normal: new THREE.Vector3(Math.sin(o.ry || 0), 0, Math.cos(o.ry || 0)), w: o.w, h: o.h, mat: m };
}

// ─────────────────────────────────────────────────────────────── walkable-area raster → walls
/**
 * Rasterise walkable rectangles on a 1 m grid and return the wall boxes that enclose them.
 * rects: [{minX,maxX,minZ,maxZ}], bounds: {minX,maxX,minZ,maxZ}. Returns {walls:[{x,z,w,d}], isFloor(x,z), distToFloor(x,z,max)}.
 */
export function rasterWalls(rects, b) {
  const W = b.maxX - b.minX, D = b.maxZ - b.minZ, cell = new Uint8Array(W * D);
  for (const r of rects) for (let z = Math.max(b.minZ, r.minZ); z < Math.min(b.maxZ, r.maxZ); z++) for (let x = Math.max(b.minX, r.minX); x < Math.min(b.maxX, r.maxX); x++) cell[(z - b.minZ) * W + (x - b.minX)] = 1;
  const at = (i, j) => (i < 0 || j < 0 || i >= W || j >= D ? 0 : cell[j * W + i]);
  const wall = new Uint8Array(W * D);
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) { if (cell[j * W + i]) continue; let n = 0; for (let dj = -1; dj <= 1 && !n; dj++) for (let di = -1; di <= 1; di++) if (at(i + di, j + dj) === 1) { n = 1; break; } if (n) wall[j * W + i] = 1; }
  // greedy merge into boxes
  const used = new Uint8Array(W * D), walls = [];
  for (let j = 0; j < D; j++) for (let i = 0; i < W; i++) {
    if (!wall[j * W + i] || used[j * W + i]) continue;
    let w = 1; while (i + w < W && wall[j * W + i + w] && !used[j * W + i + w]) w++;
    let d = 1; grow: while (j + d < D) { for (let k = 0; k < w; k++) if (!wall[(j + d) * W + i + k] || used[(j + d) * W + i + k]) break grow; d++; }
    for (let dj = 0; dj < d; dj++) for (let k = 0; k < w; k++) used[(j + dj) * W + i + k] = 1;
    walls.push({ x: b.minX + i + w / 2, z: b.minZ + j + d / 2, w, d });
  }
  const isFloor = (x, z) => at(Math.floor(x - b.minX), Math.floor(z - b.minZ)) === 1;
  const distToFloor = (x, z, max = 5) => { let best = max; const ci = Math.floor(x - b.minX), cj = Math.floor(z - b.minZ); for (let dj = -max; dj <= max; dj++) for (let di = -max; di <= max; di++) if (at(ci + di, cj + dj) === 1) { const d = Math.hypot(di, dj); if (d < best) best = d; } return best; };
  return { walls, isFloor, distToFloor };
}

/** Merge [[geometry, Matrix4?], …] into one geometry (sources are disposed). */
export function mergeGeos(list) { const gs = list.map(([g, m]) => { if (m) g.applyMatrix4(m); return g; }); const out = mergeGeometries(gs, false); for (const g of gs) g.dispose(); return out; }

/** Sliding door: a slab that sinks into the floor. Returns {group, collider, open(), close(), isOpen}. */
export function makeDoor(ctx, glows, { x, z, w = 6, h = 6, ry = 0, color = PAL.teal, hullMat, eyeY }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), hullMat); slab.position.y = h / 2; g.add(slab);
  const glowM = glows.basic(color, 1.8, { amp: 0.3, speed: 2.2 });
  const ey = (eyeY ?? h / 2 + 0.4) - h / 2;
  slab.add(new THREE.Mesh(mergeGeos([[new THREE.BoxGeometry(0.14, h * 0.8, 0.56), mat4(-w * 0.22, 0, 0)], [new THREE.BoxGeometry(0.14, h * 0.8, 0.56), mat4(w * 0.22, 0, 0)], [new THREE.TorusGeometry(0.55, 0.08, 6, 20), mat4(0, ey, 0.3)], [new THREE.TorusGeometry(0.55, 0.08, 6, 20), mat4(0, ey, -0.3)]]), glowM));
  const horiz = Math.abs(Math.sin(ry)) < 0.5;
  const collider = ctx.world.addBox(x, z, horiz ? w : 0.9, horiz ? 0.9 : w, { top: h });
  const door = { group: g, slab, collider, isOpen: false, glowM,
    open(silent) { if (door.isOpen) return; door.isOpen = true; collider.disabled = true; if (!silent) { ctx.audio.sfx('door', { pos: g.position }); ctx.cam.shake(0.15, 0.4); } ctx.tween(1.4, (k) => { slab.position.y = h / 2 - k * (h + 0.3); }); },
    close() { if (!door.isOpen) return; door.isOpen = false; collider.disabled = false; ctx.audio.sfx('door', { pos: g.position }); ctx.tween(0.8, (k) => { slab.position.y = -h / 2 - 0.3 + k * (h + 0.3); }); } };
  return door;
}

/** Merge small coloured primitives into one mesh (one draw call). parts: [[geometry, colour, Matrix4?], …] */
export function colorMerge(parts, { roughness = 0.85, metalness = 0 } = {}) {
  const geos = parts.map(([g, c, m]) => { const geo = g.index ? g.toNonIndexed() : g.clone(); if (m) geo.applyMatrix4(m); const col = new THREE.Color(c), n = geo.attributes.position.count, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; } geo.setAttribute('color', new THREE.BufferAttribute(arr, 3)); geo.deleteAttribute('uv'); g.dispose(); return geo; });
  const merged = mergeGeometries(geos, false); for (const g of geos) g.dispose();
  const mesh = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness })); mesh.castShadow = true; return mesh;
}
