// Asset loading with caching and graceful failure. Nothing here ever throws to the caller:
// a missing file resolves to null and the caller uses its procedural fallback.
//
// `has(path)` answers from the static list in src/assets.manifest.js (so we never fire a request
// that would 404 and dirty the console). Regenerate that list whenever assets/ changes:
//     node src/tools/gen-manifest.mjs
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { FILES } from '../assets.manifest.js';
import { withTimeout } from './util.js';

const fileSet = new Set(FILES);

export class Assets {
  constructor(renderer) {
    this.renderer = renderer;
    this.base = '';                       // paths are relative to index.html
    this._gltf = new Map(); this._tex = new Map(); this._json = new Map(); this._probe = new Map();
    this.gltfLoader = new GLTFLoader();
    try { this.gltfLoader.setMeshoptDecoder(MeshoptDecoder); } catch (_) { /* optional */ }
    this._draco = false;
    this.texLoader = new THREE.TextureLoader();
  }

  /** True if the file was present when the manifest was generated. Path like 'assets/models/ship.glb'. */
  has(path) { return fileSet.has(path); }
  /** All manifest paths that start with a prefix (e.g. list('assets/audio/sfx/')). */
  list(prefix) { return FILES.filter((f) => f.startsWith(prefix)); }
  /** First existing path from a list of candidates, else null. */
  first(...paths) { for (const p of paths.flat()) if (fileSet.has(p)) return p; return null; }

  /** Runtime existence check (HEAD request). Use only for files that may be added after the manifest was built (e.g. ending clips). */
  probe(url) {
    if (fileSet.has(url)) return Promise.resolve(true);
    if (!this._probe.has(url)) {
      this._probe.set(url, withTimeout(fetch(url, { method: 'HEAD', cache: 'no-store' }).then((r) => r.ok), 4000, false));
    }
    return this._probe.get(url);
  }

  async _enableDraco() {
    if (this._draco) return; this._draco = true;
    try {
      const { DRACOLoader } = await import('three/addons/loaders/DRACOLoader.js');
      const d = new DRACOLoader(); d.setDecoderPath('vendor/three/addons/libs/draco/gltf/'); this.gltfLoader.setDRACOLoader(d);
    } catch (_) { /* ignore */ }
  }

  /** Load a GLB/GLTF. Resolves the parsed gltf ({scene, animations}) or null. Cached; clone before use (see characters.js / cloneModel). */
  gltf(path, { timeout = 30000 } = {}) {
    if (!path) return Promise.resolve(null);
    if (this._gltf.has(path)) return this._gltf.get(path);
    const p = withTimeout((async () => {
      await this._enableDraco();
      return await new Promise((res, rej) => this.gltfLoader.load(this.base + path, res, undefined, rej));
    })(), timeout, null).then((g) => { if (!g) console.warn('[assets] model unavailable, using fallback:', path); return g; });
    this._gltf.set(path, p);
    return p;
  }

  /**
   * Static (non-skinned) model instance: a deep clone that shares geometry/materials with the cache.
   * opts: {scale, height (normalise to this height), castShadow=true, receiveShadow=true}
   */
  async model(path, opts = {}) {
    const g = await this.gltf(path);
    if (!g) return null;
    const obj = g.scene.clone(true);
    prepModel(obj, opts, this.renderer);
    return obj;
  }

  /** Load a texture. opts: {srgb=true, repeat:[x,y], anisotropy}. Resolves null on failure. */
  texture(path, opts = {}) {
    if (!path) return Promise.resolve(null);
    const key = path + '|' + JSON.stringify(opts);
    if (this._tex.has(key)) return this._tex.get(key);
    const p = withTimeout(new Promise((res, rej) => this.texLoader.load(this.base + path, res, undefined, rej)), 20000, null).then((t) => {
      if (!t) return null;
      t.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
      if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(opts.repeat[0], opts.repeat[1]); }
      t.anisotropy = opts.anisotropy ?? (this.renderer ? this.renderer.q.anisotropy : 4);
      t.userData.shared = true;
      return t;
    });
    this._tex.set(key, p);
    return p;
  }

  /**
   * PBR texture set by folder convention: <dir>/<name>_color|_normal|_rough|_ao .jpg (any missing map is skipped).
   * Resolves a MeshStandardMaterial params object ({} if nothing exists).
   */
  async pbr(dirAndName, repeat = [1, 1]) {
    const out = {};
    const tryExt = (suffixes) => { for (const s of suffixes) for (const e of ['.jpg', '.png', '.webp']) { const p = dirAndName + s + e; if (fileSet.has(p)) return p; } return null; };
    const c = tryExt(['_color', '_diff', '_albedo', '_basecolor', '']); const n = tryExt(['_normal', '_nor', '_nor_gl']);
    const r = tryExt(['_rough', '_roughness']); const ao = tryExt(['_ao']); const arm = tryExt(['_arm']);
    if (c) out.map = await this.texture(c, { repeat });
    if (n) out.normalMap = await this.texture(n, { repeat, srgb: false });
    if (r) out.roughnessMap = await this.texture(r, { repeat, srgb: false });
    if (ao) out.aoMap = await this.texture(ao, { repeat, srgb: false });
    if (arm) { const t = await this.texture(arm, { repeat, srgb: false }); if (t) { out.aoMap = t; out.roughnessMap = t; out.metalnessMap = t; } }
    for (const k in out) if (!out[k]) delete out[k];
    return out;
  }

  json(path, { timeout = 6000 } = {}) {
    if (this._json.has(path)) return this._json.get(path);
    const p = withTimeout(fetch(this.base + path, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)), timeout, null);
    this._json.set(path, p); return p;
  }
}

/** Shadow flags, optional height normalisation, anisotropy. */
export function prepModel(obj, opts = {}, renderer = null) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = opts.castShadow !== false; o.receiveShadow = opts.receiveShadow !== false;
      if (o.geometry) o.geometry.userData.shared = true;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) { if (!m) continue; m.userData.shared = true; if (m.map && renderer) m.map.anisotropy = renderer.q.anisotropy; }
    }
  });
  if (opts.height) {
    const box = new THREE.Box3().setFromObject(obj); const h = box.max.y - box.min.y;
    if (h > 0.0001) obj.scale.multiplyScalar(opts.height / h);
    const b2 = new THREE.Box3().setFromObject(obj); obj.position.y -= b2.min.y;
  }
  if (opts.scale) obj.scale.multiplyScalar(opts.scale);
  return obj;
}

// ---------------------------------------------------------------------------
// Procedural textures (canvas) so nothing is ever flat-shaded when a texture file is missing.
const _procCache = new Map();
/**
 * Tiling noise texture. opts: {size=256, a='#445', b='#667', scale=6, octaves=4, seed=1, contrast=1, speck=0, repeat:[x,y], lines=0 (panel seams)}
 * Returns {map, bumpMap} CanvasTextures (shared + cached).
 */
export function procTexture(opts = {}) {
  const key = JSON.stringify(opts);
  if (_procCache.has(key)) return _procCache.get(key);
  const size = opts.size ?? 256, scale = opts.scale ?? 6, oct = opts.octaves ?? 4, seed = opts.seed ?? 1;
  const ca = new THREE.Color(opts.a ?? '#444455'), cb = new THREE.Color(opts.b ?? '#666677');
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d');
  const bv = document.createElement('canvas'); bv.width = bv.height = size; const gb = bv.getContext('2d');
  const img = g.createImageData(size, size), bimg = gb.createImageData(size, size);
  // tileable value noise via wrapped lattice
  const lat = (n) => { const arr = new Float32Array(n * n); let s = seed * 9973 + n * 31; for (let i = 0; i < n * n; i++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; arr[i] = ((s >>> 8) & 0xffff) / 65535; } return arr; };
  const layers = []; for (let o = 0; o < oct; o++) { const n = Math.max(2, Math.round(scale * Math.pow(2, o))); layers.push({ n, d: lat(n) }); }
  const sample = (L, u, v) => { const x = u * L.n, y = v * L.n; const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = xi % L.n, x1 = (xi + 1) % L.n, y0 = yi % L.n, y1 = (yi + 1) % L.n;
    const a = L.d[y0 * L.n + x0], b = L.d[y0 * L.n + x1], c = L.d[y1 * L.n + x0], d = L.d[y1 * L.n + x1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  const contrast = opts.contrast ?? 1, speck = opts.speck ?? 0, lines = opts.lines ?? 0;
  let s2 = seed * 7919;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let amp = 0.5, sum = 0, norm = 0;
    for (const L of layers) { sum += amp * sample(L, x / size, y / size); norm += amp; amp *= 0.5; }
    let v = sum / norm; v = Math.min(1, Math.max(0, (v - 0.5) * contrast + 0.5));
    s2 = (Math.imul(s2, 1664525) + 1013904223) | 0; const r = ((s2 >>> 8) & 0xffff) / 65535;
    if (speck && r < speck) v = Math.min(1, v + 0.35);
    let h = v;
    if (lines) { const px = (x / size * lines) % 1, py = (y / size * lines) % 1; const e = Math.min(px, 1 - px, py, 1 - py) * size / lines; if (e < 1.2) { v *= 0.62; h = 0; } }
    const i = (y * size + x) * 4;
    img.data[i] = (ca.r + (cb.r - ca.r) * v) * 255; img.data[i + 1] = (ca.g + (cb.g - ca.g) * v) * 255; img.data[i + 2] = (ca.b + (cb.b - ca.b) * v) * 255; img.data[i + 3] = 255;
    bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = h * 255; bimg.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); gb.putImageData(bimg, 0, 0);
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1]); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; t.userData.shared = true; return t; };
  const out = { map: mk(cv, true), bumpMap: mk(bv, false) };
  _procCache.set(key, out);
  return out;
}
