// Sky dressing for Flight 19: impostor cloud puffs (one draw call, normal-mapped billboards lit by the sun),
// the cloud sea, floating rock islands (instanced), ring gates, supply crates, tracers, lightning, god rays.
import * as THREE from 'three';

const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color();

// ------------------------------------------------------------------------------------------------ cloud puffs
/** 2×2 atlas of puff impostors: RG = normal.xy, B = thickness, A = coverage. */
function puffAtlas(rng) {
  const N = 192, S = N * 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), img = g.createImageData(S, S), h = new Float32Array(N * N);
  for (let v = 0; v < 4; v++) {
    h.fill(0);
    const blobs = []; const nb = 9 + Math.floor(rng() * 5);
    for (let i = 0; i < nb; i++) { const a = rng() * 6.283, d = Math.pow(rng(), 0.7) * 0.27, r = 0.13 + rng() * 0.14; blobs.push([0.5 + Math.cos(a) * d * 1.15, 0.52 + Math.sin(a) * d * 0.62 - (v === 3 ? 0.03 : 0), r]); }
    for (let i = 0; i < 5; i++) blobs.push([0.24 + i * 0.13, 0.66 + rng() * 0.04, 0.12 + rng() * 0.04]);          // flat-ish base
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; const u = (x + 0.5) / N, w = (y + 0.5) / N; for (const b of blobs) { const dx = (u - b[0]) / b[2], dy = (w - b[1]) / b[2], d2 = dx * dx + dy * dy; if (d2 < 1) { const k = 1 - d2; s += k * k * (0.55 + b[2] * 2); } } h[y * N + x] = s; }
    const ox = (v % 2) * N, oy = Math.floor(v / 2) * N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, c = h[i], l = h[y * N + Math.max(0, x - 1)], r = h[y * N + Math.min(N - 1, x + 1)], up = h[Math.max(0, y - 1) * N + x], dn = h[Math.min(N - 1, y + 1) * N + x];
      let nx = (l - r) * 2.4, ny = (dn - up) * 2.4; const len = Math.hypot(nx, ny, 1); nx /= len; ny /= len;
      const edge = Math.min(1, Math.min(x, y, N - 1 - x, N - 1 - y) / 9);
      const a = Math.min(1, Math.max(0, (c - 0.1) * 2.3)) * edge, o = ((oy + y) * S + ox + x) * 4;
      img.data[o] = (nx * 0.5 + 0.5) * 255; img.data[o + 1] = (ny * 0.5 + 0.5) * 255; img.data[o + 2] = Math.min(1, c * 0.75) * 255; img.data[o + 3] = a * a * (3 - 2 * a) * 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.premultiplyAlpha = false; return t;
}

const PUFF_VERT = /* glsl */`
attribute vec3 aPos; attribute vec3 aSize; attribute vec3 aShade;
varying vec2 vUv; varying vec3 vShade; varying float vFade; varying vec3 vView;
uniform float uNear;
#include <common>
#include <fog_pars_vertex>
void main(){
  float idx = floor(aSize.z + 0.001); float flip = fract(aSize.z) > 0.25 ? -1.0 : 1.0;
  vec2 cell = vec2(mod(idx, 2.0), floor(idx * 0.5));
  vUv = (vec2(uv.x * flip + (flip < 0.0 ? 1.0 : 0.0), uv.y) * 0.96 + 0.02 + cell) * 0.5;
  vec4 mvPosition = viewMatrix * vec4(aPos, 1.0);
  float d = length(mvPosition.xyz);
  vFade = smoothstep(uNear * 0.25 + aSize.x * 0.12, uNear + aSize.x * 0.55, d);
  vView = normalize(mvPosition.xyz);
  mvPosition.xy += position.xy * aSize.xy;
  vShade = aShade;
  gl_Position = vFade <= 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const PUFF_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; varying vec3 vShade; varying float vFade; varying vec3 vView;
uniform sampler2D uMap; uniform vec3 uLight, uShadow, uStorm, uSunView, uSunColor, uFlashView; uniform float uFlash, uOpacity;
#include <common>
#include <fog_pars_fragment>
void main(){
  vec4 t = texture2D(uMap, vUv);
  float a = t.a * vFade * vShade.z * uOpacity;
  if (a < 0.012) discard;
  vec3 n = normalize(vec3(t.rg * 2.0 - 1.0, 0.62));
  float ndl = dot(n, uSunView);
  float lit = smoothstep(-0.45, 0.85, ndl);
  lit = lit * (0.62 + 0.38 * t.b) + 0.1;
  vec3 col = mix(uShadow, uLight, clamp(lit, 0.0, 1.0)) * vShade.x;
  col = mix(col, uStorm * (0.55 + 0.6 * lit), vShade.y);
  float fwd = pow(max(dot(vView, uSunView), 0.0), 10.0);
  col += uSunColor * fwd * (1.0 - t.b * 0.85) * 0.9 * (1.0 - vShade.y * 0.7);                 // silver lining toward the sun
  col += vec3(0.75, 0.8, 1.0) * uFlash * (0.35 + vShade.y * 1.4) * pow(max(dot(vView, uFlashView), 0.0), 3.0);
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

export class CloudField {
  constructor(max, rng) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.size = new Float32Array(max * 3); this.shade = new Float32Array(max * 3);
    this._p = new Float32Array(max * 3); this._s = new Float32Array(max * 3); this._h = new Float32Array(max * 3); this._d = new Float32Array(max); this._order = [];
    const g = this.geo = new THREE.InstancedBufferGeometry(); const q = new THREE.PlaneGeometry(1, 1);
    g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    g.setAttribute('aPos', new THREE.InstancedBufferAttribute(this._p, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.InstancedBufferAttribute(this._s, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aShade', new THREE.InstancedBufferAttribute(this._h, 3).setUsage(THREE.DynamicDrawUsage));
    this.tex = puffAtlas(rng);
    this.uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uLight: { value: new THREE.Color(1.75, 1.72, 1.66) }, uShadow: { value: new THREE.Color(0.5, 0.6, 0.78) }, uStorm: { value: new THREE.Color(0.1, 0.11, 0.15) },
      uSunView: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color(1.6, 1.45, 1.2) }, uFlashView: { value: new THREE.Vector3(0, 0, -1) },
      uFlash: { value: 0 }, uOpacity: { value: 1 }, uNear: { value: 70 },
    }]);
    this.uniforms.uMap = { value: this.tex };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: PUFF_VERT, fragmentShader: PUFF_FRAG, transparent: true, depthWrite: false, fog: true });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.mesh.name = 'clouds';
    this._sortT = 0; this.sun = new THREE.Vector3(0.4, 0.8, 0.3).normalize(); this.flashPos = new THREE.Vector3(); this.flash = 0;
  }
  /** add a puff. w/h metres, bright ≈ 0.85..1.1, dark 0 (white) .. 1 (storm), alpha 0..1 */
  add(x, y, z, w, h, bright = 1, dark = 0, alpha = 1, variant = 0) {
    if (this.n >= this.max) return -1; const i = this.n++, i3 = i * 3;
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z; this.size[i3] = w; this.size[i3 + 1] = h; this.size[i3 + 2] = variant; this.shade[i3] = bright; this.shade[i3 + 1] = dark; this.shade[i3 + 2] = alpha; return i;
  }
  /** a towering cumulus: a stack of puffs from `base` up to `top` */
  tower(rng, x, z, base, top, width, dark = 0, alpha = 1) {
    const n = Math.max(3, Math.round((top - base) / (width * 0.3)));
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), w = width * (1.25 - k * 0.62) * (0.88 + rng() * 0.24), spread = width * (0.42 - k * 0.3);
      this.add(x + (rng() - 0.5) * spread, base + (top - base) * k + w * 0.1, z + (rng() - 0.5) * spread, w, w * (0.6 + rng() * 0.12), 0.9 + k * 0.16, dark * (1 - k * 0.2), alpha, Math.floor(rng() * 4) + (rng() < 0.5 ? 0.5 : 0));
    }
  }
  finish() { this.geo.instanceCount = this.n; this._order.length = 0; for (let i = 0; i < this.n; i++) this._order.push(i); this.sort(null, true); }
  sort(cam, force) {
    const n = this.n, d = this._d, o = this._order;
    if (cam) { const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z; for (let i = 0; i < n; i++) { const i3 = i * 3, dx = this.pos[i3] - cx, dy = this.pos[i3 + 1] - cy, dz = this.pos[i3 + 2] - cz; d[i] = dx * dx + dy * dy + dz * dz; } o.sort((a, b) => d[b] - d[a]); }
    else if (!force) return;
    for (let k = 0; k < n; k++) { const i3 = o[k] * 3, k3 = k * 3; this._p[k3] = this.pos[i3]; this._p[k3 + 1] = this.pos[i3 + 1]; this._p[k3 + 2] = this.pos[i3 + 2]; this._s[k3] = this.size[i3]; this._s[k3 + 1] = this.size[i3 + 1]; this._s[k3 + 2] = this.size[i3 + 2]; this._h[k3] = this.shade[i3]; this._h[k3 + 1] = this.shade[i3 + 1]; this._h[k3 + 2] = this.shade[i3 + 2]; }
    this.geo.attributes.aPos.needsUpdate = true; this.geo.attributes.aSize.needsUpdate = true; this.geo.attributes.aShade.needsUpdate = true;
  }
  update(dt, cam) {
    this._sortT -= dt; if (this._sortT <= 0) { this._sortT = 0.45; this.sort(cam); }
    const u = this.uniforms; _v.copy(this.sun).transformDirection(cam.matrixWorldInverse); u.uSunView.value.copy(_v);
    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 3.2); _v.copy(this.flashPos).sub(cam.position).normalize().transformDirection(cam.matrixWorldInverse); u.uFlashView.value.copy(_v); }
    u.uFlash.value = this.flash * this.flash;
  }
  setLook(light, shadow, sunColor, storm) { const u = this.uniforms; if (light) u.uLight.value.copy(light); if (shadow) u.uShadow.value.copy(shadow); if (sunColor) u.uSunColor.value.copy(sunColor); if (storm) u.uStorm.value.copy(storm); }
  dispose() { this.geo.dispose(); this.mat.dispose(); this.tex.dispose(); }
}

// ------------------------------------------------------------------------------------------------ cloud sea
const SEA_VERT = /* glsl */`
varying vec3 vWorld;
#include <common>
#include <fog_pars_vertex>
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const SEA_FRAG = /* glsl */`
precision highp float;
varying vec3 vWorld; uniform sampler2D uNoise; uniform vec3 uLight, uShadow, uSun, uCam; uniform float uTime;
#include <common>
#include <fog_pars_fragment>
float h(vec2 p){ return texture2D(uNoise, p * 0.00031 + uTime * 0.0005).r * 0.58 + texture2D(uNoise, p * 0.0013 - uTime * 0.0009).r * 0.3 + texture2D(uNoise, p * 0.0057 + 0.3).r * 0.12; }
void main(){
  vec2 p = vWorld.xz; float c = h(p); float e = 34.0;
  vec3 n = normalize(vec3(h(p - vec2(e, 0.0)) - h(p + vec2(e, 0.0)), 0.07, h(p - vec2(0.0, e)) - h(p + vec2(0.0, e))));
  float lit = clamp(dot(n, normalize(uSun)) * 0.9 + 0.22, 0.0, 1.0);
  float billow = smoothstep(0.28, 0.72, c);
  vec3 col = mix(uShadow, uLight, clamp(lit * (0.35 + 0.65 * billow) + 0.06, 0.0, 1.0));
  col = mix(col, uShadow * 0.72, (1.0 - billow) * 0.6);                       // blue hollows between the billows
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
export function makeCloudSea(noiseTex, y) {
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uLight: { value: new THREE.Color(1.6, 1.58, 1.54) }, uShadow: { value: new THREE.Color(0.5, 0.6, 0.78) }, uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, uCam: { value: new THREE.Vector3() }, uTime: { value: 0 } }]);
  uniforms.uNoise = { value: noiseTex };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: SEA_VERT, fragmentShader: SEA_FRAG, fog: true });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(9000, 40), mat); mesh.rotation.x = -Math.PI / 2; mesh.position.y = y; mesh.frustumCulled = false; mesh.name = 'cloud-sea';
  return { mesh, uniforms, mat };
}

// ------------------------------------------------------------------------------------------------ floating islands
export function islandGeometry(seed, noise) {
  const g = new THREE.IcosahedronGeometry(1, 3); const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const top = new THREE.Color(0x7d8a4e), top2 = new THREE.Color(0xa59a6c), rock = new THREE.Color(0x7a6f64), rock2 = new THREE.Color(0x4f4a4c), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n1 = noise(x * 1.7 + seed * 9.1, z * 1.7 - seed * 3.3), n2 = noise(x * 4.1 + seed, y * 4.1 + z * 3.0);
    if (y > 0) { y = y * (0.16 + n1 * 0.2); const rr = 1 + (n1 - 0.5) * 0.4; x *= rr; z *= rr; }
    else { const k = -y; const taper = 1 - k * (0.5 + n1 * 0.3); x *= taper * (0.9 + n2 * 0.3); z *= taper * (0.9 + n2 * 0.3); y = -k * (1.15 + n1 * 0.9) - k * k * 0.5; }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); const nr = g.attributes.normal;
  for (let i = 0; i < p.count; i += 3) {
    const ny = (nr.getY(i) + nr.getY(i + 1) + nr.getY(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, n = noise(p.getX(i) * 3 + seed, p.getZ(i) * 3);
    if (ny > 0.55) c.copy(top).lerp(top2, n); else c.copy(rock).lerp(rock2, Math.min(1, Math.max(0, -y * 0.55 + n * 0.5 - 0.1)));
    c.multiplyScalar(0.85 + n * 0.3);
    for (let k = 0; k < 3; k++) { col[(i + k) * 3] = c.r; col[(i + k) * 3 + 1] = c.g; col[(i + k) * 3 + 2] = c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('uv'); return g;
}
/** islands: [{x,y,z,r,ry,v}] → array of InstancedMesh (one per variant) */
export function makeIslands(islands, noise) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 }); const out = [];
  for (let v = 0; v < 3; v++) {
    const list = islands.filter((i) => i.v === v); if (!list.length) continue;
    const im = new THREE.InstancedMesh(islandGeometry(v + 1, noise), mat, list.length);
    list.forEach((s, i) => { _q.setFromAxisAngle(_v.set(0, 1, 0), s.ry || 0); _m.compose(_v.set(s.x, s.y, s.z), _q, _s.set(s.r, s.r * (s.sy || 1), s.r)); im.setMatrixAt(i, _m); });
    im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; out.push(im);
  }
  return out;
}

// ------------------------------------------------------------------------------------------------ instanced helpers
export class Pool {
  /** A fixed pool of instances of one geometry; hide by zero scale. */
  constructor(geo, mat, count, colored = false) {
    this.mesh = new THREE.InstancedMesh(geo, mat, count); this.count = count; this.mesh.frustumCulled = false; this.mesh.castShadow = false;
    _m.makeScale(0, 0, 0); for (let i = 0; i < count; i++) { this.mesh.setMatrixAt(i, _m); if (colored) this.mesh.setColorAt(i, _c.set(0xffffff)); }
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.dirty = false;
  }
  set(i, pos, quat, sx, sy = sx, sz = sx) { _m.compose(pos, quat, _s.set(sx, sy, sz)); this.mesh.setMatrixAt(i, _m); this.dirty = true; }
  hide(i) { _m.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, _m); this.dirty = true; }
  color(i, c) { this.mesh.setColorAt(i, c); if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; }
  flush() { if (this.dirty) { this.mesh.instanceMatrix.needsUpdate = true; this.dirty = false; } }
}

// ------------------------------------------------------------------------------------------------ lightning
export class Bolt {
  constructor() {
    const N = 22; this.N = N; this.pos = new Float32Array(N * 4 * 3); const idx = [];
    for (let i = 0; i < N - 1; i++) for (let r = 0; r < 2; r++) { const a = (i * 2 + r) * 2, b = ((i + 1) * 2 + r) * 2; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    this.mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5.4, 7), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, forceSinglePass: true });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.t = 0;
  }
  strike(from, to, width = 3.5) {
    const N = this.N, p = this.pos; let ox = 0, oz = 0;
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1), amp = Math.sin(k * Math.PI) * 46 + 4; ox += (Math.random() - 0.5) * amp * 0.6; oz += (Math.random() - 0.5) * amp * 0.6; if (i === N - 1) { ox = 0; oz = 0; }
      const x = from.x + (to.x - from.x) * k + ox * (1 - k * 0.3), y = from.y + (to.y - from.y) * k, z = from.z + (to.z - from.z) * k + oz * (1 - k * 0.3), w = width * (1 - k * 0.5), o = i * 12;
      p[o] = x - w; p[o + 1] = y; p[o + 2] = z; p[o + 3] = x + w; p[o + 4] = y; p[o + 5] = z; p[o + 6] = x; p[o + 7] = y; p[o + 8] = z - w; p[o + 9] = x; p[o + 10] = y; p[o + 11] = z + w;
    }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.visible = true; this.t = 0.34; this.mat.opacity = 1;
  }
  update(dt) { if (this.t <= 0) return; this.t -= dt; this.mat.opacity = this.t > 0.2 ? 1 : Math.max(0, this.t / 0.2) * (Math.random() < 0.3 ? 0.4 : 1); if (this.t <= 0) this.mesh.visible = false; }
}

/** Soft additive shafts of light (god rays) fanning down from `origin` along -sunDir. */
export function makeGodRays(count = 7) {
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 128; const g = cv.getContext('2d');
  const lg = g.createLinearGradient(0, 0, 32, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.fillRect(0, 0, 32, 128);
  g.globalCompositeOperation = 'destination-in'; const vg = g.createLinearGradient(0, 0, 0, 128); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.12, 'rgba(0,0,0,0.9)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, 32, 128);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.5, 1.3, 0.95), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false });
  mat.forceSinglePass = true;
  const N = count, pos = new Float32Array(N * 12), uv = new Float32Array(N * 8), idx = [];
  for (let i = 0; i < N; i++) { uv.set([0, 1, 1, 1, 0, 0, 1, 0], i * 8); idx.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 1, i * 4 + 2, i * 4 + 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const group = new THREE.Mesh(geo, mat); group.name = 'god-rays'; group.frustumCulled = false; group.renderOrder = 6; group.visible = false;
  const o = new THREE.Object3D(), p = new THREE.Vector3();
  return { group, mat, tex,
    /** lay the shafts out: origin (Vector3), sunDir (unit, toward the sun), length, spread */
    place(origin, sunDir, length = 900, spread = 420, width = 150) {
      for (let i = 0; i < N; i++) { const k = i / (N - 1) - 0.5, a = i * 2.4;
        o.position.set(origin.x + Math.cos(a) * spread * Math.abs(k) * 1.6 + k * spread, origin.y, origin.z + Math.sin(a) * spread * 0.5);
        o.scale.set(width * (0.7 + (i % 3) * 0.35), length * (0.8 + (i % 2) * 0.3), 1); o.quaternion.setFromUnitVectors(_v.set(0, 1, 0), sunDir); o.rotateY(a * 1.3); o.updateMatrix();
        [[-0.5, 0], [0.5, 0], [-0.5, -1], [0.5, -1]].forEach(([x, y], c) => { p.set(x, y, 0).applyMatrix4(o.matrix); pos[(i * 4 + c) * 3] = p.x; pos[(i * 4 + c) * 3 + 1] = p.y; pos[(i * 4 + c) * 3 + 2] = p.z; }); }
      geo.attributes.position.needsUpdate = true; },
  };
}
