// Visual kit for the black-hole dive (dive.js): lensed black hole / return corridor backdrops, pooled
// particles, star streaks, rocks and gates. Everything here is procedural or already in assets/.
import * as THREE from 'three';

const TAU = Math.PI * 2;

/** Tileable fbm noise, generated once per dive: far cheaper on a phone than noise in the shader. */
export function noiseTexture() {
  const N = 256, data = new Uint8Array(N * N * 4);
  const hash = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const value = (u, v, f, s) => {
    const x = u * f, y = v * f, xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
    const h = (i, j) => hash(i % f, j % f, s);
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    for (let ch = 0; ch < 3; ch++) {
      let sum = 0, amp = 0.5, norm = 0;
      for (let o = 0; o < 4; o++) { sum += value(x / N, y / N, 8 << o, ch * 13 + o) * amp; norm += amp; amp *= 0.55; }
      data[i + ch] = Math.max(0, Math.min(255, ((sum / norm - 0.5) * 1.6 + 0.5) * 255));
    }
    data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;   // no mipmaps: they would draw a seam where atan() wraps
  return t;
}

const SKY_VERT = /* glsl */`
uniform mat4 uProjInv, uCamWorld; varying vec3 vDir;
void main(){
  vec4 v = uProjInv * vec4(position.xy, 1.0, 1.0);
  vDir = mat3(uCamWorld) * (v.xyz / v.w);
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}`;

const COMMON = /* glsl */`
precision highp float;
varying vec3 vDir;
uniform sampler2D tStars, tNoise; uniform float uTime, uR, uProgress, uHasStars, uFlash; uniform vec3 uHole;
vec3 sky(vec3 d){
  vec2 uv = vec2(atan(d.x, -d.z) / 6.2831853 + 0.62, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5);
  vec3 c = texture2D(tStars, uv).rgb * uHasStars;
  vec2 g = uv * vec2(520.0, 260.0), id = floor(g), f = fract(g) - 0.5;        // a few crisp stars over the photograph
  float h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
  c += vec3(0.8, 0.88, 1.0) * step(0.985, h) * smoothstep(0.28, 0.0, length(f)) * (h - 0.985) * 90.0;
  return c;
}
/** coordinates on the plane facing the hole, in units of its shadow radius */
vec2 holePlane(vec3 d, out float facing){
  vec3 right = normalize(cross(uHole, vec3(0.0, 1.0, 0.0))), up = cross(right, uHole);
  facing = dot(d, uHole);
  return vec2(dot(d, right), dot(d, up)) / max(facing, 0.2) / uR;
}
`;

const HOLE_FRAG = COMMON + /* glsl */`
vec3 ramp(float t){                       // 0 = inner edge (white hot) … 1 = outer (dull ember)
  vec3 c = mix(vec3(1.0, 0.93, 0.78), vec3(1.0, 0.55, 0.16), smoothstep(0.0, 0.34, t));
  return mix(c, vec3(0.42, 0.07, 0.03), smoothstep(0.34, 1.0, t));
}
float gas(float rd, float phi){
  float u = phi / 6.2831853, spin = uTime * 0.11 / pow(max(rd, 1.0), 1.3);
  float a = texture2D(tNoise, vec2(u * 2.0 + spin * 2.0 + rd * 0.09, rd * 0.34)).r;
  float b = texture2D(tNoise, vec2(u * 5.0 + spin * 5.0, rd * 1.05 + 0.37)).g;
  return clamp(a * a * 1.7 + b * b * 0.9 - 0.12, 0.0, 1.7);
}
vec4 disk(float rd, float phi, float inner, float outer){
  float t = (rd - inner) / (outer - inner);
  float mask = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.45, 1.0, t));
  float g = gas(rd, phi);
  float doppler = 1.0 - 0.6 * cos(phi);                   // the side swinging toward us burns brighter and whiter
  vec3 col = ramp(t) * (0.25 + 1.15 * g) * doppler * mix(1.9, 0.6, t);
  col = mix(col, col.bgr * vec3(1.25, 1.1, 0.9), max(0.0, -cos(phi)) * 0.14);
  return vec4(col, mask * clamp(0.35 + g, 0.0, 1.0));
}
void main(){
  vec3 d = normalize(vDir);
  float facing; vec2 p = holePlane(d, facing);
  float roll = -0.13 + 0.03 * sin(uTime * 0.21); p = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * p;
  float r = length(p);
  // background stars, bent around the hole
  float bend = 1.7 / max(r * r, 0.6) * step(0.0, facing);
  vec3 right = normalize(cross(uHole, vec3(0.0, 1.0, 0.0))), up = cross(right, uHole);
  vec3 bd = normalize(d - (right * p.x + up * p.y) * uR * bend);
  vec3 col = sky(bd) * (0.85 + 0.6 * exp(-(r - 1.3) * (r - 1.3)));
  if (facing > 0.0) {
    float phi = atan(p.y, p.x);
    float shadow = smoothstep(0.985, 1.02, r);
    col *= shadow;
    // the far side of the disk, bent up over the top of the shadow and faintly under it
    float over = smoothstep(-0.25, 0.75, p.y / max(r, 0.001));
    float width = mix(0.42, 1.25, over);
    if (r > 1.0 && r < 1.06 + width) {
      vec4 k = disk(1.45 + (r - 1.06) / width * 3.6, phi * 1.0, 1.42, 5.1);
      col += k.rgb * k.a * mix(0.45, 0.95, over) * shadow;
    }
    // photon ring
    float ring = exp(-pow((r - 1.035) / 0.022, 2.0));
    col += vec3(1.0, 0.82, 0.55) * ring * (1.5 - 0.7 * cos(phi));
    col += vec3(1.0, 0.45, 0.16) * exp(-max(r - 1.0, 0.0) * 1.7) * 0.11 * shadow;
    // the disk itself, nearly edge-on: its near half crosses in front of the shadow
    vec2 q = vec2(p.x, (p.y + 0.05) / 0.17);
    float rd = length(q);
    if (rd > 1.3 && rd < 6.6) {
      vec4 k = disk(rd, atan(q.y, q.x), 1.42, 6.4);
      float behind = q.y > 0.0 ? smoothstep(1.02, 1.5, r) : 1.0;
      col = mix(col, k.rgb, k.a * behind * 0.94);
    }
    col += vec3(1.0, 0.6, 0.3) * exp(-abs(p.y + 0.05) * 7.0) * exp(-abs(p.x) * 0.38) * 0.07;
  }
  col += vec3(0.35, 0.08, 0.05) * uFlash;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const CORRIDOR_FRAG = COMMON + /* glsl */`
void main(){
  vec3 d = normalize(vDir);
  float facing; vec2 p = holePlane(d, facing);
  float r = max(length(p), 0.02), a = atan(p.y, p.x) / 6.2831853;
  float z = 1.6 / r;                                    // depth along the throat
  float tw = a + 0.09 * z + uTime * 0.025;
  float n1 = texture2D(tNoise, vec2(tw * 3.0, z * 0.11 + uTime * 0.21)).r;
  float n2 = texture2D(tNoise, vec2(tw * 7.0 + 0.3, z * 0.27 + uTime * 0.55)).g;
  float fil = pow(max(0.0, 1.0 - abs(n2 - 0.5) * 4.0), 3.0);
  float wall = smoothstep(0.7, 2.4, r);
  vec3 cloud = mix(vec3(0.03, 0.07, 0.2), vec3(0.08, 0.5, 0.55), smoothstep(0.3, 0.85, n1));
  cloud = mix(cloud, vec3(0.38, 0.12, 0.62), smoothstep(0.55, 0.9, texture2D(tNoise, vec2(tw, z * 0.05)).b));
  vec3 col = cloud * (0.25 + 1.5 * n1 * n1) + vec3(0.55, 0.9, 1.0) * fil * 0.75 * smoothstep(0.35, 0.8, n1);
  col *= wall * (1.0 - smoothstep(3.5, 9.0, r) * 0.55);
  // the way home: open sky at the far end, widening with every gate
  float mouth = 0.85 + uProgress * 0.75;
  vec3 home = sky(normalize(vec3(d.x * 2.4, d.y * 2.4, d.z))) * 1.3 + mix(vec3(0.16, 0.3, 0.55), vec3(1.0, 0.8, 0.5), exp(-r / mouth * 2.6)) * exp(-r / mouth * 1.5) * 1.6;
  home += vec3(1.0, 0.92, 0.75) * exp(-r * r / (mouth * mouth * 0.07)) * 1.7;
  col = mix(home, col, smoothstep(mouth * 0.5, mouth * 1.5, r));
  col += vec3(1.0, 0.75, 0.45) * exp(-pow((r - mouth) / 0.07, 2.0)) * (0.7 + 0.6 * n2);
  col += vec3(0.35, 0.08, 0.05) * uFlash;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function backdrop(final, noise) {
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const mat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERT, fragmentShader: final ? CORRIDOR_FRAG : HOLE_FRAG, depthWrite: false, depthTest: false,
    uniforms: { uProjInv: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() }, tStars: { value: blank }, tNoise: { value: noise },
      uTime: { value: 0 }, uR: { value: 0.12 }, uProgress: { value: 0 }, uHasStars: { value: 0 }, uFlash: { value: 0 }, uHole: { value: new THREE.Vector3(0, 0, -1) } },
  });
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = -100;
  mesh.userData.blank = blank;
  return mesh;
}

/** One draw call of additive glowing points with per-particle size, colour and fade. */
export class Sparks {
  constructor(n = 700) {
    this.n = n; this.i = 0;
    const mk = (k) => new Float32Array(n * k);
    this.pos = mk(3); this.vel = mk(3); this.col = mk(3); this.size = mk(1); this.alpha = mk(1); this.life = mk(1); this.max = mk(1); this.base = mk(1);
    const g = this.geo = new THREE.BufferGeometry();
    for (const [name, arr, k] of [['position', this.pos, 3], ['aColor', this.col, 3], ['aSize', this.size, 1], ['aAlpha', this.alpha, 1]]) g.setAttribute(name, new THREE.BufferAttribute(arr, k).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uScale: { value: 500 } },
      vertexShader: 'attribute vec3 aColor; attribute float aSize, aAlpha; varying vec3 vC; varying float vA; uniform float uScale; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vC = aColor; vA = aAlpha; gl_PointSize = min(220.0, aSize * uScale / max(1.0, -mv.z)); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = max(0.0, 1.0 - d); gl_FragColor = vec4(vC * (a * a * 1.6), vA * a); }',
    });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false;
    this._c = new THREE.Color();
  }
  add(x, y, z, vx, vy, vz, color, size, life) {
    const i = this.i = (this.i + 1) % this.n, c = this._c.set(color);
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z; this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.col[i * 3] = c.r; this.col[i * 3 + 1] = c.g; this.col[i * 3 + 2] = c.b; this.base[i] = size; this.life[i] = this.max[i] = life;
  }
  burst(p, count, color, speed, size, life, vz = 0) {
    for (let k = 0; k < count; k++) {
      const a = Math.random() * TAU, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u), v = speed * (0.3 + Math.random() * 0.7);
      this.add(p.x, p.y, p.z, Math.cos(a) * s * v, Math.sin(a) * s * v, u * v + vz, color, size * (0.5 + Math.random()), life * (0.5 + Math.random() * 0.8));
    }
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.alpha[i] = 0; this.size[i] = 0; continue; }
      this.life[i] -= dt; const k = Math.max(0, this.life[i] / this.max[i]);
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      this.alpha[i] = k; this.size[i] = this.base[i] * (0.4 + 0.6 * k);
    }
    for (const k in this.geo.attributes) this.geo.attributes[k].needsUpdate = true;
  }
}

/** Star streaks rushing past: one LineSegments. */
export class Streaks {
  constructor(n, color) {
    this.n = n; this.p = new Float32Array(n * 3); this.pos = new Float32Array(n * 6);
    const col = new Float32Array(n * 6), c = new THREE.Color(color);
    for (let i = 0; i < n; i++) { this._seed(i, -Math.random() * 190); const k = 0.3 + Math.random() * 0.9; col.set([c.r * k, c.g * k, c.b * k, 0, 0, 0], i * 6); }
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    this.lines = new THREE.LineSegments(this.geo, this.mat); this.lines.frustumCulled = false;
  }
  _seed(i, z) { const a = Math.random() * TAU, r = 7 + Math.random() * 34; this.p[i * 3] = Math.cos(a) * r; this.p[i * 3 + 1] = Math.sin(a) * r * 0.75; this.p[i * 3 + 2] = z; }
  update(dt, speed) {
    for (let i = 0; i < this.n; i++) {
      let z = this.p[i * 3 + 2] + speed * dt;
      if (z > 25) { this._seed(i, -170 - Math.random() * 30); z = this.p[i * 3 + 2]; }
      this.p[i * 3 + 2] = z;
      const x = this.p[i * 3], y = this.p[i * 3 + 1];
      this.pos.set([x, y, z, x * 1.004, y * 1.004, z - speed * 0.07], i * 6);
    }
    this.geo.attributes.position.needsUpdate = true;
  }
}

/** A lumpy asteroid shared by every rock instance. */
export function rockGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, v = new THREE.Vector3();
  const n = (x, y, z) => Math.sin(x * 2.3 + y * 1.7) * Math.cos(z * 2.9 - x) * 0.22 + Math.sin(y * 5.1 + z * 3.7) * Math.sin(x * 4.3) * 0.11 + Math.sin(x * 9 + z * 8) * Math.sin(y * 10) * 0.04;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + n(v.x, v.y, v.z)); v.y *= 0.82; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  return g;
}

/** Where-to-be marker: a dashed circle of radius 1. */
export function makeGuide() {
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const group = new THREE.Group(), geo = new THREE.RingGeometry(0.965, 1.01, 6, 1, 0, TAU / 34);
  for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(geo, mat); m.rotation.z = i / 20 * TAU; group.add(m); }
  group.userData.mat = mat;
  return group;
}

/** A gate: heavy ring, thin halo and marker blades. Geometry is radius 1; scale the group to the gate radius. */
export function makeGate(final) {
  const color = new THREE.Color(final ? 0xffc766 : 0x52fff0);
  const group = new THREE.Group();
  const mat = (k) => new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const main = mat(1.9), halo = mat(0.7), veil = mat(0.16); veil.side = THREE.DoubleSide;
  const seg = final ? 6 : 72;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, seg), main);
  const outer = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.012, 5, seg), halo);
  const glowRing = new THREE.Mesh(new THREE.RingGeometry(0.78, 1.0, seg), veil);
  const blades = new THREE.Group();
  const blade = new THREE.BoxGeometry(0.34, 0.055, 0.055);
  const count = final ? 6 : 4;
  for (let i = 0; i < count; i++) { const a = i / count * TAU + (final ? 0 : TAU / 8); const b = new THREE.Mesh(blade, main); b.position.set(Math.cos(a) * 1.36, Math.sin(a) * 1.36, 0); b.rotation.z = a; blades.add(b); }
  group.add(ring, outer, glowRing, blades);
  group.userData = { main, halo, veil, blades, color, base: [color.clone().multiplyScalar(1.9), color.clone().multiplyScalar(0.7), color.clone().multiplyScalar(0.16)] };
  return group;
}
