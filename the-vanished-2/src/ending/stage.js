// Stage helpers for the in-engine ending shots: a scripted camera driver (documented ctx.cam.cut every frame),
// puppets (character rigs driven directly, no AI), rocket flame, the black-hole billboard, soot and small set pieces.
import * as THREE from 'three';
import { clamp, lerp, ease, fovFor } from './kit.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _a = new THREE.Vector3(), _b = new THREE.Vector3();

/** Camera driver. `play(fn)` where fn(t, dt) → {p:Vector3|[x,y,z], l:…, f:fov}. Adds a little handheld drift. */
export class Cam {
  constructor(sc, ticker) {
    this.sc = sc; this.rig = sc.cam; this.fn = null; this.t = 0; this.drift = 0.012; this.seed = Math.random() * 100; this.enabled = true;
    this._p = new THREE.Vector3(); this._l = new THREE.Vector3(); this.pos = new THREE.Vector3(); this.look = new THREE.Vector3(); this.fov = 45;
    this._off = ticker.add((dt) => this.update(dt));
  }
  dispose() { if (this._off) this._off(); this.fn = null; }
  /** Start a new shot (hard cut). */
  play(fn, { drift = 0.012 } = {}) { this.fn = fn; this.t = 0; this.drift = drift; this.update(0); }
  /** Static or moving shot between two framings. a/b: {p:[x,y,z], l:[x,y,z], f}. */
  move(a, b, secs = 4, e = 'inout', opts) {
    const ap = toV(a.p), al = toV(a.l), bp = toV((b || a).p), bl = toV((b || a).l), af = a.f ?? 45, bf = (b || a).f ?? af, ef = ease[e] || ease.inout;
    const p = new THREE.Vector3(), l = new THREE.Vector3();
    this.play((t) => { const k = ef(clamp(t / Math.max(1e-3, secs), 0, 1)); return { p: p.lerpVectors(ap, bp, k), l: l.lerpVectors(al, bl, k), f: lerp(af, bf, k) }; }, opts);
  }
  shake(amount, secs) { try { this.rig.shake(amount, secs); } catch (_) { /* ignore */ } }
  update(dt) {
    if (!this.fn || !this.enabled) return; this.t += dt;
    let r; try { r = this.fn(this.t, dt); } catch (e) { console.error('[ending cam]', e); return; }
    if (!r) return;
    const p = Array.isArray(r.p) ? this._p.fromArray(r.p) : this._p.copy(r.p), l = Array.isArray(r.l) ? this._l.fromArray(r.l) : this._l.copy(r.l);
    if (this.drift) { const t = this.t + this.seed, d = this.drift * p.distanceTo(l); l.x += Math.sin(t * 0.63) * d * 0.6 + Math.sin(t * 1.71) * d * 0.25; l.y += Math.sin(t * 0.47 + 1.3) * d * 0.5 + Math.sin(t * 1.33) * d * 0.2; }
    this.pos.copy(p); this.look.copy(l); this.fov = r.f ?? 45;
    this.rig.cut(p, l, fovFor(this.fov));
  }
}
function toV(a) { return Array.isArray(a) ? new THREE.Vector3().fromArray(a) : a.clone(); }

/**
 * A character rig driven directly. Lives in whatever parent you give it; call update(dt) every frame.
 * walkTo() moves along the ground function `ground(x,z)` (parent-local), turning to face travel.
 */
export class Puppet {
  constructor(id, visual, parent) {
    this.id = id; this.v = visual; this.root = visual.root; this.height = visual.height || 1.8; this.walk = null; this.ground = null; this.state = 'idle'; this.jitter = 0; this._jt = 0; this.baseYaw = 0;
    this.root.traverse((o) => { if (o.isMesh || o.isSkinnedMesh) o.frustumCulled = false; });
    if (parent) parent.add(this.root);
  }
  place(x, y, z, yaw = 0) { this.root.position.set(x, y, z); this.root.rotation.y = yaw; this.baseYaw = yaw; return this; }
  face(x, z) { this.baseYaw = this.root.rotation.y = Math.atan2(x - this.root.position.x, z - this.root.position.z); return this; }
  /** Play an engine state or a raw clip name (falls back to `alt` when the rig does not have it). */
  play(state, o = {}, alt = 'idle') { const v = this.v; const s = !v.has || v.has(state) ? state : alt; this.state = s; try { v.play(s, Object.assign({ once: false, force: true }, o)); } catch (_) { /* procedural figure: ignore */ } return this; }
  walkTo(x, z, { speed = 1.5, then = null, run = false } = {}) { this.walk = { x, z, speed, then }; this.play(run ? 'run' : 'walk'); return new Promise((res) => { this.walk.res = res; }); }
  update(dt) {
    const w = this.walk, r = this.root;
    if (w) {
      const dx = w.x - r.position.x, dz = w.z - r.position.z, d = Math.hypot(dx, dz);
      if (d < 0.08) { this.walk = null; this.play(w.then || 'idle'); if (w.res) w.res(); }
      else { const st = Math.min(d, w.speed * dt); r.position.x += dx / d * st; r.position.z += dz / d * st; const want = Math.atan2(dx, dz); let dy = want - r.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); r.rotation.y += dy * Math.min(1, dt * 8); this.baseYaw = r.rotation.y; if (this.ground) r.position.y = this.ground(r.position.x, r.position.z); }
    }
    if (this.jitter) { this._jt += dt; r.rotation.z = Math.sin(this._jt * 47) * this.jitter * 0.5; r.rotation.x = Math.sin(this._jt * 39 + 1) * this.jitter * 0.4; }
    try { this.v.update(dt, w ? w.speed : 0); } catch (_) { /* ignore */ }
  }
}
/** Create a puppet for a cast id. Always resolves (procedural fallback inside the factory). */
export async function makePuppet(sc, id, parent, overrides = {}) {
  const visual = await sc.chars.create(id, Object.assign({ prop: null }, overrides));
  return new Puppet(id, visual, parent);
}

// ───────────────────────────────────────────── rocket flame
let _flameTex = null;
function flameTex() {
  if (_flameTex) return _flameTex;
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.12, 'rgba(255,244,214,0.95)'); gr.addColorStop(0.4, 'rgba(255,170,80,0.55)'); gr.addColorStop(0.75, 'rgba(255,90,30,0.18)'); gr.addColorStop(1, 'rgba(255,60,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  // streaks
  g.globalCompositeOperation = 'destination-in'; const s = g.createLinearGradient(0, 0, 64, 0); for (let i = 0; i <= 16; i++) s.addColorStop(i / 16, `rgba(255,255,255,${0.72 + 0.28 * Math.sin(i * 2.4)})`); g.fillStyle = s; g.fillRect(0, 0, 64, 256);
  _flameTex = new THREE.CanvasTexture(cv); _flameTex.colorSpace = THREE.SRGBColorSpace; _flameTex.wrapS = THREE.RepeatWrapping; _flameTex.userData.shared = true;
  return _flameTex;
}
/**
 * Engine plume pointing down (−Y) from y=0. Returns {object, light, set(power 0..1), update(dt)}.
 * radius = hull radius; length = plume length at full power.
 */
export function makeFlame(radius = 4.3, length = 60, { light = true } = {}) {
  const g = new THREE.Group(); g.name = 'flame'; const tex = flameTex(); const layers = [];
  const mk = (r0, r1, len, color, op) => {
    const geo = new THREE.CylinderGeometry(r0, r1, len, 20, 1, true); geo.translate(0, -len / 2, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.renderOrder = 20; m.frustumCulled = false; g.add(m); layers.push({ m, op, len }); return m;
  };
  mk(radius * 0.78, radius * 0.34, length, 0xffa860, 0.85);
  mk(radius * 0.56, radius * 0.16, length * 0.72, 0xffe0b0, 0.9);
  mk(radius * 0.34, radius * 0.06, length * 0.44, 0xffffff, 1.0);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.9, 24), new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  disc.rotation.x = Math.PI / 2; disc.position.y = -0.3; disc.renderOrder = 20; g.add(disc);
  let pl = null;
  if (light) { pl = new THREE.PointLight(0xff9a4a, 0, 160, 1.3); pl.position.y = -radius * 1.6; g.add(pl); }
  let power = 0, t = Math.random() * 10; g.visible = false;
  return { object: g, light: pl, lightBase: 900,
    set(p) { power = clamp(p, 0, 1.5); g.visible = power > 0.005; },
    get power() { return power; },
    update(dt) {
      t += dt; if (!g.visible) { if (pl) pl.intensity = 0; return; }
      const fl = 0.9 + 0.1 * Math.sin(t * 53) + 0.08 * Math.sin(t * 31 + 2) + (Math.random() - 0.5) * 0.08;
      layers.forEach((L, i) => { L.m.scale.set(1 + 0.04 * Math.sin(t * 40 + i), Math.max(0.02, power * fl * (1 + 0.05 * Math.sin(t * 23 + i * 2))), 1 + 0.04 * Math.cos(t * 37 + i)); L.m.material.opacity = L.op * Math.min(1, power * 1.4); L.m.material.map.offset.x = t * (0.6 + i * 0.3); });
      disc.material.opacity = 0.9 * Math.min(1, power * 2);
      if (pl) pl.intensity = this.lightBase * power * fl;
    } };
}

// ───────────────────────────────────────────── the scar, close up: a camera-facing black hole that can swallow the frame
const BH_VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const BH_FRAG = /* glsl */`
precision highp float; varying vec2 vUv; uniform float uTime, uPower, uHole;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*noise(p); p = p*2.03 + 7.1; a *= .5; } return s; }
void main(){
  vec2 p = (vUv - 0.5) * 2.0;            // -1..1, the hole radius is uHole
  float r = length(p) / uHole; float ang = atan(p.y, p.x);
  float swirl = fbm(vec2(ang * 2.2 + r * 3.0 - uTime * 0.9, r * 2.4 - uTime * 0.25));
  float ring = exp(-pow((r - 1.02) * 7.5, 2.0)) * (0.7 + 1.1 * swirl);
  float halo = exp(-max(r - 1.0, 0.0) * 2.6) * 0.55 * (0.6 + swirl);
  float disk = exp(-pow(p.y / uHole * 5.5, 2.0)) * smoothstep(3.2, 1.0, abs(p.x) / uHole) * step(1.0, r) * (0.5 + swirl);
  vec3 hot = mix(vec3(1.0, 0.58, 0.24), vec3(0.8, 0.92, 1.0), swirl);
  float hole = smoothstep(1.0, 0.86, r);
  vec3 col = hot * (ring * 1.9 + halo + disk * 1.3) * uPower;
  float edge = smoothstep(1.0, 0.72, length(p));      // fade the quad's border
  float a = max(hole, clamp((ring + halo + disk) * uPower, 0.0, 1.0)) * edge;
  gl_FragColor = vec4(mix(col, vec3(0.0), hole) , a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** Returns {mesh, place(camera, dir, angularRadius), set(power), update(dt)}. Draw it after everything else. */
export function makeBlackHole() {
  const u = { uTime: { value: 0 }, uPower: { value: 1 }, uHole: { value: 0.26 } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: u, vertexShader: BH_VERT, fragmentShader: BH_FRAG, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: true }));
  mesh.renderOrder = 900; mesh.frustumCulled = false; mesh.visible = false;
  return { mesh, uniforms: u,
    /** Put the hole `dist` metres from the camera along `dir`, with the event horizon spanning `rad` radians. */
    place(camPos, dir, rad, dist = 700) { _a.copy(dir).normalize(); mesh.position.copy(camPos).addScaledVector(_a, dist); mesh.lookAt(camPos); const holeR = Math.tan(Math.min(1.45, rad)) * dist; const size = holeR / u.uHole.value * 2; mesh.scale.set(size, size, 1); },
    set(p) { u.uPower.value = p; }, update(dt) { u.uTime.value += dt; } };
}

// ───────────────────────────────────────────── soot streaks for the ship that came back
/** A canvas of vertical scorch streaks; wrap it round a hull as a slightly larger open cylinder. */
export function makeSoot(radius, height, y0, seed = 3) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const g = cv.getContext('2d'); let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 512, w = 6 + rnd() * 46, top = rnd() * 300, len = 120 + rnd() * 380, a = 0.08 + rnd() * 0.3;
    const gr = g.createLinearGradient(0, top, 0, top + len); gr.addColorStop(0, 'rgba(12,8,6,0)'); gr.addColorStop(0.3, `rgba(14,9,6,${a})`); gr.addColorStop(1, `rgba(40,22,10,${a * 0.9})`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, top + len / 2, w / 2, len / 2, 0, 0, Math.PI * 2); g.fill();
  }
  const gr = g.createLinearGradient(0, 300, 0, 512); gr.addColorStop(0, 'rgba(20,12,8,0)'); gr.addColorStop(1, 'rgba(24,14,8,0.55)'); g.fillStyle = gr; g.fillRect(0, 300, 512, 212);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(2, 1);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 48, 1, true), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.95, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.position.y = y0 + height / 2; m.renderOrder = 2; m.name = 'soot';
  return m;
}

/** Keyed, smoothly interpolated scalar: keys [[t,v],…]. */
export function keyed(keys) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const a = keys[i - 1], b = keys[i], k = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (k * k * (3 - 2 * k)); }
    return keys[keys.length - 1][1];
  };
}

/** Dispose helper for objects not parented into the scene at teardown. */
export function disposeObject(o) { if (!o) return; o.traverse((n) => { if (n.geometry) n.geometry.dispose(); const ms = n.material ? [].concat(n.material) : []; for (const m of ms) m.dispose(); }); }
export { _a as tmpA, _b as tmpB };
