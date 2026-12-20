// Pooled GPU-point particle system: two draw calls total (additive + alpha), CPU simulated.
// Additive particles can streak along their motion (sparks, tracers); alpha particles are ragged, top-lit puffs.
import * as THREE from 'three';

const VERT = /* glsl */`
attribute float aSize; attribute float aAlpha; attribute vec3 aColor; attribute vec3 aVel; attribute vec2 aMisc;   // aMisc: x = streak amount, y = random seed
varying float vAlpha; varying vec3 vColor; varying vec2 vDir; varying float vStretch, vSeed;
uniform float uScale;
void main(){
  vAlpha = aAlpha; vColor = aColor; vSeed = aMisc.y;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  // sparks stretch along their screen-space velocity
  vec3 vv = (viewMatrix * vec4(aVel, 0.0)).xyz; float sp = length(vv.xy);
  vDir = sp > 1e-4 ? vec2(vv.x, -vv.y) / sp : vec2(1.0, 0.0);
  vStretch = clamp(sp * 0.09 * aMisc.x, 0.0, 0.86);
  gl_PointSize = aSize * uScale / max(0.1, -mv.z) * (1.0 + vStretch * 2.2);
}`;
const FRAG_ADD = /* glsl */`
precision mediump float;
varying float vAlpha; varying vec3 vColor; varying vec2 vDir; varying float vStretch, vSeed;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float along = dot(c, vDir), across = dot(c, vec2(-vDir.y, vDir.x));
  float d = length(vec2(along * (1.0 - vStretch * 0.6), across * (1.0 + vStretch * 7.0))) * 2.0;
  float a = smoothstep(1.0, 0.0, d); a *= a;
  float core = smoothstep(0.5, 0.0, d);
  if (a * vAlpha < 0.003) discard;
  gl_FragColor = vec4(vColor * (1.0 + core * 1.8), a * vAlpha);        // hot centre so embers and flashes reach the bloom threshold
}`;
const FRAG_ALPHA = /* glsl */`
precision mediump float;
varying float vAlpha; varying vec3 vColor; varying float vSeed;
void main(){
  vec2 c = gl_PointCoord - 0.5; float d = length(c) * 2.0;
  // a ragged edge and a little internal structure so puffs of dust and smoke never read as discs
  float ang = atan(c.y, c.x) + vSeed * 6.283;
  float edge = 0.78 + 0.14 * sin(ang * 3.0 + vSeed * 20.0) + 0.08 * sin(ang * 7.0 - vSeed * 31.0);
  float body = 0.82 + 0.18 * sin(c.x * 11.0 + vSeed * 40.0) * sin(c.y * 9.0 - vSeed * 23.0);
  float a = smoothstep(edge, edge * 0.25, d) * body * vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor * (0.82 + 0.4 * (0.5 - c.y)), a);          // lit from above
}`;

class Pool {
  constructor(max, additive) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.size = new Float32Array(max); this.alpha = new Float32Array(max);
    this.vel = new Float32Array(max * 3); this.life = new Float32Array(max); this.maxLife = new Float32Array(max);
    this.grav = new Float32Array(max); this.drag = new Float32Array(max); this.size0 = new Float32Array(max); this.size1 = new Float32Array(max);
    this.a0 = new Float32Array(max); this.col1 = new Float32Array(max * 3); this.col0 = new Float32Array(max * 3); this.floorY = new Float32Array(max); this.misc = new Float32Array(max * 2);
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aVel', new THREE.BufferAttribute(this.vel, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aMisc', new THREE.BufferAttribute(this.misc, 2).setUsage(THREE.DynamicDrawUsage));
    g.setDrawRange(0, 0);
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: additive ? FRAG_ADD : FRAG_ALPHA, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { uScale: { value: 600 } },
    });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = additive ? 20 : 19;
  }
  spawn() { if (this.n >= this.max) return -1; return this.n++; }
  update(dt) {
    const { pos, vel, life, maxLife, grav, drag, size, size0, size1, alpha, a0, col, col0, col1, floorY } = this;
    for (let i = 0; i < this.n; i++) {
      life[i] -= dt;
      if (life[i] <= 0) { this._swap(i, --this.n); i--; continue; }
      const i3 = i * 3, k = Math.max(0, 1 - drag[i] * dt);
      vel[i3] *= k; vel[i3 + 1] = vel[i3 + 1] * k - grav[i] * dt; vel[i3 + 2] *= k;
      pos[i3] += vel[i3] * dt; pos[i3 + 1] += vel[i3 + 1] * dt; pos[i3 + 2] += vel[i3 + 2] * dt;
      if (pos[i3 + 1] < floorY[i]) { pos[i3 + 1] = floorY[i]; vel[i3 + 1] *= -0.3; vel[i3] *= 0.6; vel[i3 + 2] *= 0.6; }
      const t = 1 - life[i] / maxLife[i];
      size[i] = size0[i] + (size1[i] - size0[i]) * t;
      alpha[i] = a0[i] * (t < 0.1 ? t / 0.1 : 1 - (t - 0.1) / 0.9);
      col[i3] = col0[i3] + (col1[i3] - col0[i3]) * t; col[i3 + 1] = col0[i3 + 1] + (col1[i3 + 1] - col0[i3 + 1]) * t; col[i3 + 2] = col0[i3 + 2] + (col1[i3 + 2] - col0[i3 + 2]) * t;
    }
    const g = this.geo; g.setDrawRange(0, this.n);
    for (const k of ['position', 'aColor', 'aSize', 'aAlpha', 'aVel', 'aMisc']) { const a = g.attributes[k]; a.needsUpdate = true; }
  }
  _swap(a, b) {
    if (a === b) return;
    for (const arr of [this.pos, this.vel, this.col, this.col0, this.col1]) { arr[a * 3] = arr[b * 3]; arr[a * 3 + 1] = arr[b * 3 + 1]; arr[a * 3 + 2] = arr[b * 3 + 2]; }
    for (const arr of [this.size, this.alpha, this.life, this.maxLife, this.grav, this.drag, this.size0, this.size1, this.a0, this.floorY]) arr[a] = arr[b];
    this.misc[a * 2] = this.misc[b * 2]; this.misc[a * 2 + 1] = this.misc[b * 2 + 1];
  }
}

const _c0 = new THREE.Color(), _c1 = new THREE.Color();

export class Particles {
  constructor(scene, quality = 1) {
    this.scene = scene; this.quality = quality;
    this.add = new Pool(2600, true); this.alpha = new Pool(1400, false);
    scene.add(this.add.points, this.alpha.points);
    this.emitters = new Set(); this.rings = [];
  }
  setViewport(h, pixelRatio = 1) { const s = h * 0.9 * pixelRatio; this.add.mat.uniforms.uScale.value = s; this.alpha.mat.uniforms.uScale.value = s; }

  /**
   * Burst of particles.
   * o: {pos, count=12, color=0xffffff, color2 (fade to), speed=3, speedVar=0.5, dir:{x,y,z} (optional bias), spread=1 (0=along dir, 1=sphere),
   *     up=0 (extra upward speed), life=0.8, lifeVar=0.3, size=0.25, size2 (end size), gravity=0, drag=0.5, alpha=1, additive=true, radius=0 (spawn sphere), floor=-1e9,
   *     streak=0 (0..1: stretch each particle along its motion — sparks, tracers)}
   * A short, aimed additive burst (life ≤ 0.2 with a `dir`) is treated as a muzzle flash and gets a bright core for free.
   */
  burst(o) {
    if (o.dir && o.additive !== false && (o.life ?? 0.8) <= 0.2 && !o._flash) { this.flash(o.pos, o.color ?? 0xffffff, (o.size ?? 0.25) * 4.2, 0.07); this.burst({ pos: o.pos, count: 3, exact: true, color: 0xffffff, color2: o.color, speed: (o.speed ?? 3) * 3.5, dir: o.dir, spread: 0.12, life: 0.07, size: (o.size ?? 0.25) * 1.3, streak: 1, drag: 0, _flash: true }); }
    const pool = o.additive === false ? this.alpha : this.add;
    const count = Math.max(1, Math.round((o.count ?? 12) * (o.exact ? 1 : this.quality)));
    _c0.set(o.color ?? 0xffffff); _c1.set(o.color2 ?? o.color ?? 0xffffff);
    const sp = o.speed ?? 3, sv = o.speedVar ?? 0.5, spread = o.spread ?? 1, d = o.dir;
    for (let k = 0; k < count; k++) {
      const i = pool.spawn(); if (i < 0) return;
      const i3 = i * 3;
      let x = Math.random() * 2 - 1, y = Math.random() * 2 - 1, z = Math.random() * 2 - 1; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      const r = o.radius ?? 0;
      pool.pos[i3] = o.pos.x + x * r * Math.random(); pool.pos[i3 + 1] = o.pos.y + y * r * Math.random(); pool.pos[i3 + 2] = o.pos.z + z * r * Math.random();
      if (d) { x = d.x + x * spread; y = d.y + y * spread; z = d.z + z * spread; const l2 = Math.hypot(x, y, z) || 1; x /= l2; y /= l2; z /= l2; }
      const s = sp * (1 - sv + Math.random() * sv * 2);
      pool.vel[i3] = x * s; pool.vel[i3 + 1] = y * s + (o.up ?? 0); pool.vel[i3 + 2] = z * s;
      const life = (o.life ?? 0.8) * (1 - (o.lifeVar ?? 0.3) + Math.random() * (o.lifeVar ?? 0.3) * 2);
      pool.life[i] = pool.maxLife[i] = life; pool.grav[i] = o.gravity ?? 0; pool.drag[i] = o.drag ?? 0.5;
      pool.size0[i] = pool.size[i] = (o.size ?? 0.25) * (0.7 + Math.random() * 0.6); pool.size1[i] = (o.size2 ?? (o.size ?? 0.25) * 0.3);
      pool.a0[i] = o.alpha ?? 1; pool.alpha[i] = 0; pool.floorY[i] = o.floor ?? -1e9; pool.misc[i * 2] = o.streak ?? 0; pool.misc[i * 2 + 1] = Math.random();
      pool.col0[i3] = pool.col[i3] = _c0.r; pool.col0[i3 + 1] = pool.col[i3 + 1] = _c0.g; pool.col0[i3 + 2] = pool.col[i3 + 2] = _c0.b;
      pool.col1[i3] = _c1.r; pool.col1[i3 + 1] = _c1.g; pool.col1[i3 + 2] = _c1.b;
    }
  }

  /** Continuous emitter. Same options as burst plus `rate` (per second). Returns {pos (mutable), opts, stop()}. `pos` may be a live Vector3 (e.g. object.position). */
  emitter(o) {
    const e = { pos: o.pos, opts: o, acc: 0, alive: true, stop: () => { e.alive = false; this.emitters.delete(e); } };
    this.emitters.add(e); return e;
  }

  /** Expanding ground/shock ring (mesh). */
  ring(pos, { color = 0x7fe9ff, radius = 4, life = 0.6, width = 0.18, y = 0.08 } = {}) {
    const m = new THREE.Mesh(new THREE.RingGeometry(1 - width, 1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.set(pos.x, pos.y + y, pos.z); m.scale.setScalar(0.2);
    this.scene.add(m); this.rings.push({ m, t: 0, life, radius });
  }

  // ---- presets -----------------------------------------------------------
  /** One bright, very brief glow (weapon flashes, impacts). */
  flash(pos, color = 0xffffff, size = 1, life = 0.09) { this.burst({ pos, count: 1, exact: true, color: 0xffffff, color2: color, speed: 0, life, lifeVar: 0, size, size2: size * 1.6, drag: 0, alpha: 0.9, _flash: true }); }
  hit(pos, color = 0xffd27a) {
    this.flash(pos, color, 1.1, 0.1);
    this.burst({ pos, count: 12, color: 0xfff4d0, color2: color, speed: 6.5, life: 0.32, size: 0.11, gravity: 9, drag: 1.6, streak: 1 });
    this.burst({ pos, count: 6, color, color2: 0xff4a1a, speed: 2.2, life: 0.4, size: 0.3, size2: 0.06, drag: 2.4, alpha: 0.7 });
  }
  spark(pos, color = 0xfff0b0) { this.flash(pos, color, 0.5, 0.06); this.burst({ pos, count: 12, color: 0xffffff, color2: color, speed: 7, life: 0.55, size: 0.085, size2: 0.03, gravity: 13, drag: 0.9, streak: 1 }); }
  dust(pos, color = 0x9a8a78, n = 8) {
    this.burst({ pos, count: n, color, speed: 1.1, up: 0.55, life: 1.0, size: 0.42, size2: 1.25, drag: 1.7, alpha: 0.3, additive: false, radius: 0.15, spread: 1 });
    if (n >= 6) this.burst({ pos, count: Math.ceil(n / 3), color, speed: 2.2, up: 1.6, life: 0.5, size: 0.06, size2: 0.03, gravity: 9, drag: 0.6, alpha: 0.7, additive: false });
  }
  smoke(pos, color = 0x444444, n = 6) { this.burst({ pos, count: n, color, speed: 0.55, up: 1.3, life: 2.0, size: 0.65, size2: 2.3, drag: 0.55, alpha: 0.34, additive: false, radius: 0.2 }); }
  heal(pos) {
    this.burst({ pos, count: 20, color: 0x7dffb0, color2: 0xd8fff0, speed: 1.0, up: 2.3, life: 1.05, size: 0.16, size2: 0.03, radius: 0.8, drag: 0.8, streak: 0.5 });
    this.burst({ pos, count: 4, color: 0x7dffb0, speed: 0.2, up: 0.6, life: 0.7, size: 1.1, size2: 1.8, drag: 1, alpha: 0.22 });
  }
  glow(pos, color = 0x7fe9ff, n = 16) { this.burst({ pos, count: n, color, color2: 0xffffff, speed: 1.5, life: 0.9, size: 0.26, size2: 0.04, drag: 1.2, radius: 0.3 }); if (n >= 12) this.flash(pos, color, 1.4, 0.18); }
  explosion(pos, scale = 1) {
    this.flash(pos, 0xffe0a0, 5 * scale, 0.14);
    this.burst({ pos, count: 34, color: 0xfff2c0, color2: 0xff4a10, speed: 8 * scale, life: 0.65, size: 0.7 * scale, size2: 0.2 * scale, drag: 2.6, alpha: 0.9 });
    this.burst({ pos, count: 26, color: 0xffffff, color2: 0xff9a40, speed: 15 * scale, life: 0.95, size: 0.12, size2: 0.03, gravity: 14, drag: 0.6, streak: 1 });
    this.burst({ pos, count: 16, color: 0x2a2624, speed: 2.6 * scale, up: 2.2, life: 2.4, size: 1.2 * scale, size2: 3.6 * scale, drag: 0.8, alpha: 0.5, additive: false, radius: 0.5 * scale });
    this.burst({ pos, count: 10, color: 0x6a5a4a, speed: 6 * scale, up: 4, life: 1.1, size: 0.09, gravity: 16, drag: 0.3, alpha: 0.9, additive: false });
    this.ring(pos, { color: 0xffc070, radius: 6 * scale, life: 0.5 });
  }
  pickup(pos, color = 0x7fe9ff) {
    this.flash(pos, color, 1.3, 0.16);
    this.burst({ pos, count: 14, color: 0xffffff, color2: color, speed: 2.6, up: 2.6, life: 0.7, size: 0.13, size2: 0.02, drag: 1.5, streak: 0.8 });
    this.burst({ pos, count: 6, color, speed: 0.4, up: 1.2, life: 0.9, size: 0.07, drag: 0.5, radius: 0.4 });
  }

  update(dt) {
    for (const e of this.emitters) {
      const o = e.opts; e.acc += (o.rate ?? 10) * dt * this.quality;
      const n = Math.floor(e.acc);
      if (n > 0) { e.acc -= n; this.burst(Object.assign({}, o, { pos: e.pos, count: n, exact: true })); }
    }
    this.add.update(dt); this.alpha.update(dt);
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i]; r.t += dt; const t = r.t / r.life;
      if (t >= 1) { this.scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); this.rings.splice(i, 1); continue; }
      r.m.scale.setScalar(0.2 + (r.radius - 0.2) * (1 - (1 - t) * (1 - t))); r.m.material.opacity = 0.9 * (1 - t);
    }
  }
  dispose() {
    for (const p of [this.add, this.alpha]) { this.scene.remove(p.points); p.geo.dispose(); p.mat.dispose(); }
    for (const r of this.rings) { this.scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); }
    this.emitters.clear(); this.rings.length = 0;
  }
}
