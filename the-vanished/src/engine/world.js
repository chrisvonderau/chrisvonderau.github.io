// World: one per scene. Owns the THREE.Scene, terrain height, static collision, actors, projectiles,
// pickups, interactables, triggers, breakables, timers and particles.
import * as THREE from 'three';
import { clamp, dist2D, rand, disposeTree } from './util.js';
import { Particles } from './particles.js';
import { Environment, noiseTexture } from './env.js';
import { procTexture } from './assets.js';

const _a = new THREE.Vector3(), _b = new THREE.Vector3();

export const PICKUPS = {
  ammo:   { label: 'Ammo',        color: 0x7ff0ff, amount: 6 },
  scrap:  { label: 'Scrap',       color: 0xc9d2da, amount: 1 },
  cell:   { label: 'Power cell',  color: 0xffd45a, amount: 1 },
  ration: { label: 'Rations',     color: 0x9be07a, amount: 1 },
  health: { label: 'Med patch',   color: 0xff6a7a, amount: 30 },
  part:   { label: 'Ship part',   color: 0xffffff, amount: 1 },
};

export class World {
  constructor(game) {
    this.game = game; this.input = game.input; this.audio = game.audio; this.inventory = game.inventory;
    this.scene = new THREE.Scene(); this.scene.name = 'world';
    this.fx = new Particles(this.scene, game.renderer.q.particles);
    this.env = new Environment(this.scene, game.renderer);
    this.camera = null;                       // CameraRig, set by the game
    this.difficulty = game.difficulty; this.playerDamageMul = 1; this.abilityCdMul = 1;
    this.gravity = 22; this.time = 0; this.timeScale = 1; this._hitStop = 0;
    this.actors = []; this.colliders = []; this.platforms = []; this.projectiles = []; this.pickups = []; this.interactables = []; this.triggers = []; this.breakables = [];
    this._timers = []; this._tweens = []; this._updaters = new Set();
    this.bounds = null;                       // {r} circle around origin, or {minX,maxX,minZ,maxZ}
    this._hf = null;                          // height grid
    this.heightFn = () => 0;
    this.dusty = true; this.dustColor = 0x9a8a78; this.peaceful = false;
    this.stepSound = 'step';                  // footstep sound for this scene: 'step' (sand/earth) | 'step_metal' | 'step_wood'
    this.stepSoundAt = null;                  // optional (x, z, y) => name | null for mixed surfaces (null = stepSound)
    this.onCrewDown = null; this.onCrewRevive = null; this.onEnemyKilled = null; this.onOutOfAmmo = null;
    this._projGeo = new THREE.SphereGeometry(0.09, 8, 6); this._projMats = new Map(); this._projPool = [];
    this._pickupGeo = {};
    this.focus = new THREE.Vector3();
  }

  // ------------------------------------------------------------------ terrain
  /**
   * Build a displaced, vertex-coloured, textured ground mesh and use it for heightAt().
   * o: {size=240, segments=120, height:(x,z)=>y, color:(x,z,y,slope)=>hex|THREE.Color, tex:{a,b,scale,…procTexture opts}, texRepeat=40,
   *     material:{…MeshStandardMaterial params (e.g. loaded PBR maps)}, roughness=0.95, receiveShadow=true,
   *     layer2:{map, normalMap, roughnessMap} second PBR set blended in on slopes and in patches (optional),
   *     slope=0.16 (where layer2 starts), patches=0.35 (how much layer2 appears on flat ground), macro=0.5 (large-scale tone variation), normalScale=1}
   * The ground shader breaks up tiling by itself (two rotated tilings + a far tiling, mixed by noise), so one texture set never reads as a stretched sheet.
   * Returns the mesh (already added to the scene).
   */
  makeTerrain(o = {}) {
    const size = o.size ?? 240, seg = o.segments ?? 120, hf = o.height || (() => 0), n = seg + 1;
    const grid = new Float32Array(n * n);
    const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, colors = new Float32Array(pos.count * 3), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = hf(x, z); pos.setY(i, y); const gx = Math.round((x / size + 0.5) * seg), gz = Math.round((z / size + 0.5) * seg); grid[gz * n + gx] = y; }
    // normals from the height function itself (finer than the grid) so lighting shows relief the mesh is too coarse to model
    const nor = geo.attributes.normal, e = Math.min(0.6, size / seg * 0.5);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); _a.set(hf(x - e, z) - hf(x + e, z), 2 * e, hf(x, z - e) - hf(x, z + e)).normalize(); nor.setXYZ(i, _a.x, _a.y, _a.z); }
    for (let i = 0; i < pos.count; i++) {
      const slope = 1 - nor.getY(i); const v = o.color ? o.color(pos.getX(i), pos.getZ(i), pos.getY(i), slope) : 0x8a8a8a;
      if (v && v.isColor) c.copy(v); else c.set(v);
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    const rep = o.texRepeat ?? 40;
    let params = { vertexColors: true, roughness: o.roughness ?? 0.95, metalness: 0 };
    const wrap = (t) => { if (!t) return t; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; };
    if (o.material && Object.keys(o.material).length) { Object.assign(params, o.material); for (const k of ['map', 'normalMap', 'roughnessMap', 'aoMap']) wrap(params[k]); }
    else { const t = procTexture(Object.assign({ a: '#8c8c8c', b: '#ffffff', scale: 5, octaves: 5, contrast: 1.5, speck: 0.01 }, o.tex)); const map = t.map.clone(), bump = t.bumpMap.clone(); map.repeat.set(rep, rep); bump.repeat.set(rep, rep); map.needsUpdate = bump.needsUpdate = true; params.map = map; params.bumpMap = bump; params.bumpScale = o.bumpScale ?? 0.9; }
    const mat = new THREE.MeshStandardMaterial(params);
    if (mat.normalMap) mat.normalScale.setScalar(o.normalScale ?? 1.15);
    this._terrainShader(mat, o);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = o.receiveShadow !== false; mesh.name = 'terrain';
    mesh.userData.onQuality = (q) => { const lv = q.ao ? 2 : q.msaa ? 1 : 0; if (mat.defines.TERRAIN_DETAIL !== lv) { mat.defines.TERRAIN_DETAIL = lv; mat.needsUpdate = true; } };
    this.scene.add(mesh);
    this._hf = { grid, n, size, seg }; this.terrain = mesh;
    this.heightFn = (x, z) => this._sampleGrid(x, z);
    return mesh;
  }
  /** Ground material: noise-mixed double tiling, far tiling, macro tone variation, optional second layer on slopes/patches. */
  _terrainShader(mat, o) {
    const q = this.game.renderer.q, L2 = o.layer2 && o.layer2.map ? o.layer2 : null;
    const u = { tNoise: { value: noiseTexture() }, uTerr: { value: new THREE.Vector4(o.macro ?? 0.5, o.patches ?? 0.35, o.slope ?? 0.16, L2 ? 1 : 0) },
      tMap2: { value: L2 ? L2.map : null }, tNormal2: { value: L2 && L2.normalMap ? L2.normalMap : null }, uTint2: { value: new THREE.Color(o.layer2Tint ?? 0xffffff) } };
    if (L2) for (const k of ['map', 'normalMap']) if (L2[k]) { L2[k].wrapS = L2[k].wrapT = THREE.RepeatWrapping; }
    mat.defines = Object.assign(mat.defines || {}, { TERRAIN_DETAIL: q.ao ? 2 : q.msaa ? 1 : 0 });
    if (L2) mat.defines.TERRAIN_LAYER2 = ''; if (L2 && L2.normalMap) mat.defines.TERRAIN_NORMAL2 = '';
    mat.userData.terrain = u;
    mat.customProgramCacheKey = () => 'terrain' + (L2 ? (L2.normalMap ? 2 : 1) : 0);
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTerrPos; varying float vTerrSlope;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTerrPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vTerrSlope = 1.0 - normal.y;');
      const head = /* glsl */`
uniform sampler2D tNoise; uniform vec4 uTerr; uniform sampler2D tMap2, tNormal2; uniform vec3 uTint2;
varying vec3 vTerrPos; varying float vTerrSlope;
float terrMix, terrFar, terrMacro, terrL2;
vec2 terrUvB(vec2 uv){ return mat2(0.7986, -0.6018, 0.6018, 0.7986) * uv * 0.53 + vec2(0.37, 0.11); }
void terrainSetup(){
  vec3 nz = texture2D(tNoise, vTerrPos.xz * 0.013).rgb;
  terrMix = smoothstep(0.34, 0.66, nz.r);
  terrMacro = texture2D(tNoise, vTerrPos.xz * 0.0031 + 0.3).g;
  terrFar = smoothstep(14.0, 60.0, length(vViewPosition));
  terrL2 = uTerr.w * clamp(smoothstep(uTerr.z, uTerr.z + 0.16, vTerrSlope + (nz.b - 0.5) * 0.16) + uTerr.y * smoothstep(0.58, 0.74, nz.g * 0.6 + terrMacro * 0.4), 0.0, 1.0);
}
vec4 terrainAlbedo(){
  vec4 a = texture2D(map, vMapUv);
#if TERRAIN_DETAIL > 0
  a = mix(a, texture2D(map, terrUvB(vMapUv)), terrMix);
#endif
  a = mix(a, texture2D(map, vMapUv * 0.137 + 0.21), terrFar * 0.75);
#ifdef TERRAIN_LAYER2
  vec4 b = texture2D(tMap2, vMapUv * 0.71 + 0.4); b.rgb *= uTint2;
  a = mix(a, b, terrL2);
#endif
  a.rgb *= 1.0 + (terrMacro - 0.5) * 1.3 * uTerr.x;
  return a;
}
#ifdef USE_NORMALMAP
vec4 terrainNormal(){
  vec4 a = texture2D(normalMap, vNormalMapUv);
#if TERRAIN_DETAIL > 1
  a = mix(a, texture2D(normalMap, terrUvB(vNormalMapUv)), terrMix);
#endif
  a = mix(a, vec4(0.5, 0.5, 1.0, 1.0), terrFar * 0.55);
#ifdef TERRAIN_NORMAL2
  a = mix(a, texture2D(tNormal2, vNormalMapUv * 0.71 + 0.4), terrL2);
#endif
  return a;
}
#endif
#ifdef USE_ROUGHNESSMAP
vec4 terrainRough(){ vec4 a = texture2D(roughnessMap, vRoughnessMapUv); a.g = mix(a.g, 0.82, terrFar * 0.6); a.g = clamp(a.g * (1.0 - (terrMacro - 0.5) * 0.35), 0.05, 1.0); return a; }
#endif
void main() {
  terrainSetup();`;
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', head)
        .replace('#include <map_fragment>', THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'terrainAlbedo()'))
        .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv )', 'terrainNormal()'))
        .replace('#include <roughnessmap_fragment>', THREE.ShaderChunk.roughnessmap_fragment.replace('texture2D( roughnessMap, vRoughnessMapUv )', 'terrainRough()'));
    };
  }
  _sampleGrid(x, z) {
    const h = this._hf, fx = clamp((x / h.size + 0.5) * h.seg, 0, h.seg - 0.0001), fz = clamp((z / h.size + 0.5) * h.seg, 0, h.seg - 0.0001);
    const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz, n = h.n, g = h.grid;
    const a = g[iz * n + ix], b = g[iz * n + ix + 1], c = g[(iz + 1) * n + ix], d = g[(iz + 1) * n + ix + 1];
    // match the mesh triangulation closely enough (bilinear)
    return a + (b - a) * tx + (c - a) * tz + (a - b - c + d) * tx * tz;
  }
  /** Set a custom ground function without a mesh (e.g. a flat arena floor you built yourself). */
  setHeightFn(fn) { this.heightFn = fn; }

  /** Ground height at x,z. With `y` given, walkable platforms at or below y+0.6 count as ground. */
  heightAt(x, z, y) {
    let h = this.heightFn(x, z);
    if (this.platforms.length) {
      const lim = y === undefined ? Infinity : y + 0.6;
      for (const p of this.platforms) {
        if (p.top <= h || p.top > lim) continue;
        const dx = x - p.x, dz = z - p.z, lx = dx * p.c + dz * p.s, lz = -dx * p.s + dz * p.c;
        if (p.r !== undefined ? (dx * dx + dz * dz <= p.r * p.r) : (Math.abs(lx) <= p.hw && Math.abs(lz) <= p.hd)) h = p.ramp ? Math.max(h, p.ramp(lx, lz)) : p.top;
      }
    }
    return h;
  }

  // ------------------------------------------------------------------ static collision
  /** Circle blocker. top = world Y of its top (actors above it pass; default: infinitely tall). camera=false lets the camera ignore it. */
  addCircle(x, z, r, { top = Infinity, camera = true } = {}) { const c = { type: 'c', x, z, r, top, camera }; this.colliders.push(c); return c; }
  /** Oriented box blocker. w = size along local X, d = along local Z, rot = yaw (radians). */
  addBox(x, z, w, d, { rot = 0, top = Infinity, camera = true } = {}) { const c = { type: 'b', x, z, hw: w / 2, hd: d / 2, c: Math.cos(rot), s: Math.sin(rot), top, camera }; this.colliders.push(c); return c; }
  /** Walkable flat top (box or circle). Combine with addBox/addCircle(top) for a solid block you can stand on. ramp:(lx,lz)=>y for slopes/stairs. */
  addPlatform({ x, z, w, d, r, rot = 0, top, ramp = null }) { const p = { x, z, hw: (w || 0) / 2, hd: (d || 0) / 2, r, c: Math.cos(rot), s: Math.sin(rot), top, ramp }; this.platforms.push(p); return p; }
  /** Solid block you can also stand on. */
  addBlock(x, z, w, d, top, rot = 0) { this.addBox(x, z, w, d, { rot, top: top - 0.45 }); return this.addPlatform({ x, z, w, d, rot, top }); }
  removeCollider(c) { const i = this.colliders.indexOf(c); if (i >= 0) this.colliders.splice(i, 1); const j = this.platforms.indexOf(c); if (j >= 0) this.platforms.splice(j, 1); }
  /** Playable area. setBounds({r:60}) or setBounds({minX,maxX,minZ,maxZ}) */
  setBounds(b) { this.bounds = b; }

  resolve(a) {
    const p = a.pos, r = a.radius;
    for (const c of this.colliders) {
      if (c.disabled || p.y >= c.top) continue;
      if (c.type === 'c') {
        const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + r;
        if (d < m) { if (d < 0.0001) { p.x += m; } else { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; } }
      } else {
        const dx = p.x - c.x, dz = p.z - c.z, lx = dx * c.c + dz * c.s, lz = -dx * c.s + dz * c.c;
        const ox = c.hw + r - Math.abs(lx), oz = c.hd + r - Math.abs(lz);
        if (ox > 0 && oz > 0) {
          let nlx = lx, nlz = lz;
          if (ox < oz) nlx = (lx < 0 ? -1 : 1) * (c.hw + r); else nlz = (lz < 0 ? -1 : 1) * (c.hd + r);
          p.x = c.x + nlx * c.c - nlz * c.s; p.z = c.z + nlx * c.s + nlz * c.c;
        }
      }
    }
    // soft separation between actors
    for (const o of this.actors) {
      if (o === a || o.dead || o.ghost || o.down) continue;
      const dx = p.x - o.pos.x, dz = p.z - o.pos.z, m = r + o.radius, d2 = dx * dx + dz * dz;
      if (d2 < m * m && d2 > 1e-6 && Math.abs(p.y - o.pos.y) < 1.6) { const d = Math.sqrt(d2), push = (m - d) * (o.immovable ? 1 : 0.5); p.x += dx / d * push; p.z += dz / d * push; }
    }
    const b = this.bounds;
    if (b) {
      if (b.r !== undefined) { const cx = b.x || 0, cz = b.z || 0, d = Math.hypot(p.x - cx, p.z - cz); if (d > b.r) { p.x = cx + (p.x - cx) / d * b.r; p.z = cz + (p.z - cz) / d * b.r; } }
      else { p.x = clamp(p.x, b.minX, b.maxX); p.z = clamp(p.z, b.minZ, b.maxZ); }
    }
  }

  /** Fraction (0..1) along from→to at which something solid is hit; 1 = clear. Used by camera and line of sight. */
  segmentClear(from, to, forCamera = false) {
    let best = 1; const dx = to.x - from.x, dz = to.z - from.z, dy = to.y - from.y;
    for (const c of this.colliders) {
      if (c.disabled || (forCamera && !c.camera)) continue;
      let t = 1;
      if (c.type === 'c') {
        const fx = from.x - c.x, fz = from.z - c.z, A = dx * dx + dz * dz, B = 2 * (fx * dx + fz * dz), C = fx * fx + fz * fz - c.r * c.r;
        if (C < 0) continue; const disc = B * B - 4 * A * C; if (disc < 0 || A < 1e-9) continue;
        t = (-B - Math.sqrt(disc)) / (2 * A);
      } else {
        const fx = from.x - c.x, fz = from.z - c.z, ox = fx * c.c + fz * c.s, oz = -fx * c.s + fz * c.c, ddx = dx * c.c + dz * c.s, ddz = -dx * c.s + dz * c.c;
        let t0 = 0, t1 = 1, ok = true;
        for (const [o, d, h] of [[ox, ddx, c.hw], [oz, ddz, c.hd]]) {
          if (Math.abs(d) < 1e-9) { if (Math.abs(o) > h) ok = false; continue; }
          let ta = (-h - o) / d, tb = (h - o) / d; if (ta > tb) { const s = ta; ta = tb; tb = s; }
          t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) ok = false;
        }
        if (!ok || t0 <= 0) continue; t = t0;
      }
      if (t > 0 && t < best && from.y + dy * t < c.top) best = t;
    }
    // terrain
    const steps = 8;
    for (let i = 1; i <= steps; i++) { const t = i / steps; if (t >= best) break; if (from.y + dy * t < this.heightFn(from.x + dx * t, from.z + dz * t) + 0.15) { best = Math.max(0, t - 1 / steps); break; } }
    return best;
  }
  lineOfSight(from, to) { return this.segmentClear(from, to, false) >= 0.999; }

  // ------------------------------------------------------------------ projectiles
  spawnProjectile(o) {
    let mat = this._projMats.get(o.color); if (!mat) { mat = new THREE.MeshBasicMaterial({ color: o.color, toneMapped: false }); mat.color.multiplyScalar(2.2); this._projMats.set(o.color, mat); }
    const mesh = this._projPool.pop() || new THREE.Mesh(this._projGeo, mat); mesh.material = mat; mesh.visible = true;
    const s = o.size ?? 1; mesh.scale.set(s, s, s * 7); mesh.position.copy(o.pos); mesh.lookAt(_a.copy(o.pos).add(o.dir));
    this.scene.add(mesh);
    const p = { mesh, pos: mesh.position, vel: o.dir.clone().multiplyScalar(o.speed), dmg: o.dmg, owner: o.owner, team: o.team, life: o.life ?? 1.2, pierce: o.pierce ?? 0, color: o.color, radius: 0.35 * s, hit: new Set(), gravity: o.gravity ?? 0, onHit: o.onHit || null };
    this.projectiles.push(p); return p;
  }
  _updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i]; let dead = false;
      p.life -= dt; p.vel.y -= p.gravity * dt;
      _a.copy(p.pos); p.pos.addScaledVector(p.vel, dt);
      if (p.life <= 0) dead = true;
      // actors (segment vs sphere)
      if (!dead) for (const a of this.actors) {
        if (a.dead || a.down || a.ghost || a.team === 'neutral' || a.team === p.team || p.hit.has(a)) continue;
        const cy = a.pos.y + a.height * 0.5; _b.set(a.pos.x, cy, a.pos.z);
        const seg = p.pos.clone().sub(_a), L2 = seg.lengthSq(); let t = L2 > 0 ? clamp(_b.clone().sub(_a).dot(seg) / L2, 0, 1) : 0;
        const cx = _a.x + seg.x * t, cz = _a.z + seg.z * t, cyy = _a.y + seg.y * t;
        if (Math.hypot(cx - a.pos.x, cz - a.pos.z) < a.radius + p.radius && cyy > a.pos.y - 0.2 && cyy < a.pos.y + a.height + 0.2) {
          p.hit.add(a);
          if (a.damage(p.dmg, p.owner, { knock: 2.5, dir: _b.copy(p.vel).setY(0).normalize() })) { if (p.onHit) p.onHit(a, p); }
          if (p.pierce-- <= 0) { dead = true; break; }
        }
      }
      if (!dead) for (const b of this.breakables) { if (!b.broken && p.team === 'crew' && dist2D(b.pos, p.pos) < b.radius + 0.3 && Math.abs(p.pos.y - b.pos.y - 0.6) < 1.4) { this.hitBreakable(b, p.dmg, p.owner); dead = true; break; } }
      if (!dead && (p.pos.y < this.heightFn(p.pos.x, p.pos.z) || this.segmentClear(_a, p.pos) < 1)) { dead = true; this.fx.spark(p.pos, p.color); }
      if (dead) { this.scene.remove(p.mesh); p.mesh.visible = false; this._projPool.push(p.mesh); this.projectiles.splice(i, 1); }
    }
  }

  // ------------------------------------------------------------------ pickups & loot
  _pickupMesh(kind) {
    const def = PICKUPS[kind] || PICKUPS.scrap; const g = new THREE.Group();
    const glow = new THREE.MeshStandardMaterial({ color: def.color, emissive: def.color, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.2 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.35, metalness: 0.9 });
    const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    if (kind === 'ammo') { add(new THREE.BoxGeometry(0.34, 0.22, 0.2), new THREE.MeshStandardMaterial({ color: 0x1e2a33, roughness: 0.5, metalness: 0.5 })); for (let i = -1; i <= 1; i++) add(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), glow, i * 0.09, 0.16, 0); }
    else if (kind === 'scrap') { add(new THREE.TorusGeometry(0.16, 0.05, 6, 8), metal).rotation.x = 1; add(new THREE.BoxGeometry(0.3, 0.04, 0.1), metal, 0.05, 0.05, 0).rotation.y = 0.8; }
    else if (kind === 'cell') { add(new THREE.CylinderGeometry(0.1, 0.1, 0.34, 12), glow); add(new THREE.CylinderGeometry(0.115, 0.115, 0.06, 12), metal, 0, 0.17, 0); add(new THREE.CylinderGeometry(0.115, 0.115, 0.06, 12), metal, 0, -0.17, 0); }
    else if (kind === 'ration') { add(new THREE.BoxGeometry(0.3, 0.2, 0.22), new THREE.MeshStandardMaterial({ color: 0x5a7a48, roughness: 0.8 })); add(new THREE.BoxGeometry(0.31, 0.05, 0.23), glow); }
    else if (kind === 'health') { add(new THREE.BoxGeometry(0.3, 0.22, 0.14), new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 })); add(new THREE.BoxGeometry(0.16, 0.05, 0.16), glow); add(new THREE.BoxGeometry(0.05, 0.16, 0.16), glow); }
    else { add(new THREE.OctahedronGeometry(0.32), glow); add(new THREE.TorusGeometry(0.46, 0.03, 8, 28), metal).rotation.x = Math.PI / 2; }
    return g;
  }
  /** Drop a pickup. kind: ammo|scrap|cell|ration|health|part. o: {amount, object (custom mesh), onCollect(actor), magnet=true, label, toss=true} */
  spawnPickup(kind, pos, o = {}) {
    const def = PICKUPS[kind] || PICKUPS.scrap; const obj = o.object || this._pickupMesh(kind);
    const y = this.heightAt(pos.x, pos.z, pos.y ?? 1e9);
    obj.position.set(pos.x, Math.max(pos.y ?? y, y) + 0.6, pos.z); this.scene.add(obj);
    const toss = o.toss === false ? null : new THREE.Vector3(rand(-2, 2), rand(3.5, 5.5), rand(-2, 2));
    const p = { kind, obj, amount: o.amount ?? def.amount, label: o.label ?? def.label, color: def.color, t: Math.random() * 6, vel: toss, ground: y, onCollect: o.onCollect || null, magnet: o.magnet !== false, age: 0 };
    this.pickups.push(p); return p;
  }
  /** Default loot roll for a defeated enemy (override per enemy with actor.loot = [{kind, amount, chance}] or false). */
  dropLoot(actor) {
    const table = Array.isArray(actor.loot) ? actor.loot : [
      { kind: 'ammo', chance: 0.5 * this.difficulty.loot }, { kind: 'scrap', chance: 0.6 * this.difficulty.loot },
      { kind: 'health', chance: (this.game.party && this.game.party.anyHurt() ? 0.4 : 0.12) * this.difficulty.loot },
      { kind: 'ration', chance: 0.1 }, { kind: 'cell', chance: 0.06 },
    ];
    for (const l of table) if (Math.random() < (l.chance ?? 1)) this.spawnPickup(l.kind, actor.pos, { amount: l.amount });
  }
  _updatePickups(dt) {
    const players = this.game.party ? this.game.party.humans() : [];
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i], o = p.obj; p.t += dt; p.age += dt;
      if (p.vel) { p.vel.y -= 16 * dt; o.position.addScaledVector(p.vel, dt); if (o.position.y <= p.ground + 0.6) { o.position.y = p.ground + 0.6; p.vel = null; } }
      else o.position.y = p.ground + 0.6 + Math.sin(p.t * 2.2) * 0.1;
      o.rotation.y += dt * 1.6;
      if (p.age < 0.35) continue;
      for (const a of players) {
        if (!a.alive) continue; const d = dist2D(a.pos, o.position);
        if (p.kind === 'health' && a.hp >= a.maxHp && !this.game.party.anyHurt()) continue;
        if (p.magnet && d < 3.4 && !p.vel) { o.position.x += (a.pos.x - o.position.x) * dt * 6; o.position.z += (a.pos.z - o.position.z) * dt * 6; }
        if (d < 1.15 && Math.abs(a.pos.y - p.ground) < 2.5) {
          this.fx.pickup(o.position, p.color); this.audio.sfx(p.kind === 'part' ? 'part' : 'pickup', { pos: o.position });
          this.game.collect(p, a);
          if (p.onCollect) p.onCollect(a, p);
          this.scene.remove(o); disposeTree(o); this.pickups.splice(i, 1); break;
        }
      }
    }
  }

  // ------------------------------------------------------------------ interactables, triggers, breakables
  /**
   * Something the player can use with Y. o: {pos:{x,y,z}|object3D, radius=2.4, label:'Talk', onUse(actor, self), enabled=true, once=false, priority=0, marker=true}
   * Returns the interactable ({enabled, label, remove()}).
   */
  addInteractable(o) {
    const it = Object.assign({ radius: 2.4, label: 'Use', enabled: true, once: false, priority: 0 }, o);
    it.getPos = () => (it.pos && it.pos.isObject3D ? it.pos.getWorldPosition(new THREE.Vector3()) : it.actor ? it.actor.pos : it.pos);
    it.remove = () => { const i = this.interactables.indexOf(it); if (i >= 0) this.interactables.splice(i, 1); if (it._marker) { this.scene.remove(it._marker); disposeTree(it._marker); } };
    if (o.marker) {   // soft beacon ring on the ground so the player can find it
      const m = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.9, 32), new THREE.MeshBasicMaterial({ color: o.markerColor ?? 0x5fe0d0, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; const p = it.getPos(); m.position.set(p.x, this.heightAt(p.x, p.z, p.y) + 0.06, p.z); this.scene.add(m); it._marker = m;
    }
    this.interactables.push(it); return it;
  }
  /** Best interactable in reach of an actor (or null). */
  interactableFor(a) {
    let best = null, bs = -1e9;
    for (const it of this.interactables) {
      if (!it.enabled) continue; const p = it.getPos(); const d = Math.hypot(p.x - a.pos.x, p.z - a.pos.z);
      if (d > it.radius || Math.abs((p.y ?? a.pos.y) - a.pos.y) > 3.5) continue;
      const s = it.priority * 10 - d; if (s > bs) { bs = s; best = it; }
    }
    return best;
  }
  useInteractable(it, a) { if (!it || !it.enabled) return; if (it.once) it.remove(); this.audio.sfx('ui_ok'); it.onUse && it.onUse(a, it); }

  /** Zone that fires when a human player (or any crew with who:'crew') walks in. o: {pos, radius=4, once=true, onEnter(actor), onExit(actor), who:'player'|'crew'} */
  addTrigger(o) { const t = Object.assign({ radius: 4, once: true, who: 'player', inside: false, enabled: true }, o); t.remove = () => { const i = this.triggers.indexOf(t); if (i >= 0) this.triggers.splice(i, 1); }; this.triggers.push(t); return t; }

  /** Smashable prop. o: {object, radius=0.7, hp=20, loot:[{kind,amount,chance}], onBreak(self, by)} — object is removed with a burst when broken. */
  addBreakable(o) {
    const b = Object.assign({ radius: 0.7, hp: 20, broken: false }, o); b.pos = o.object.position;
    b.collider = this.addCircle(b.pos.x, b.pos.z, b.radius * 0.8, { top: b.pos.y + 1.2, camera: false });
    this.breakables.push(b); return b;
  }
  hitBreakable(b, dmg, by) {
    if (b.broken) return; b.hp -= dmg; this.fx.spark(_a.set(b.pos.x, b.pos.y + 0.6, b.pos.z)); this.audio.sfx('hit', { pos: b.pos, volume: 0.7 });
    if (b.hp > 0) return;
    b.broken = true; this.removeCollider(b.collider);
    const p = _a.set(b.pos.x, b.pos.y + 0.5, b.pos.z).clone(); this.fx.burst({ pos: p, count: 18, color: b.color ?? 0xa07a4a, speed: 5, up: 2, life: 0.9, size: 0.22, gravity: 14, additive: false, floor: b.pos.y }); this.fx.dust(p, this.dustColor, 10);
    this.scene.remove(b.object); disposeTree(b.object);
    for (const l of b.loot || [{ kind: 'scrap', chance: 0.7 }, { kind: 'ammo', chance: 0.45 }, { kind: 'health', chance: 0.15 }]) if (Math.random() < (l.chance ?? 1)) this.spawnPickup(l.kind, p, { amount: l.amount });
    if (b.onBreak) b.onBreak(b, by);
  }

  // ------------------------------------------------------------------ time helpers (all pause with the game)
  /** Run fn after `sec` of game time. Returns a cancel function. */
  after(sec, fn) { const t = { t: sec, fn }; this._timers.push(t); return () => { t.dead = true; }; }
  /** Promise that resolves after `sec` of game time. */
  wait(sec) { return new Promise((res) => this.after(sec, res)); }
  /** Tween: calls fn(k 0..1 eased) every frame for `sec`. Resolves when done. ease: 'linear'|'inout'|'out' */
  tween(sec, fn, ease = 'inout') { return new Promise((res) => this._tweens.push({ t: 0, d: Math.max(0.0001, sec), fn, res, ease })); }
  /** Register a per-frame callback; returns an unregister function. */
  onUpdate(fn) { this._updaters.add(fn); return () => this._updaters.delete(fn); }
  hitStop(sec) { this._hitStop = Math.max(this._hitStop, sec); }

  // ------------------------------------------------------------------ frame
  update(rawDt) {
    if (this._hitStop > 0) { this._hitStop -= rawDt; rawDt *= 0.08; }
    const dt = rawDt * this.timeScale; this.time += dt;
    for (let i = this._timers.length - 1; i >= 0; i--) { const t = this._timers[i]; if (t.dead) { this._timers.splice(i, 1); continue; } t.t -= dt; if (t.t <= 0) { this._timers.splice(i, 1); try { t.fn(); } catch (e) { console.error(e); } } }
    for (let i = this._tweens.length - 1; i >= 0; i--) { const t = this._tweens[i]; t.t += dt; let k = Math.min(1, t.t / t.d); const e = t.ease === 'linear' ? k : t.ease === 'out' ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k); try { t.fn(e, k); } catch (er) { console.error(er); } if (k >= 1) { this._tweens.splice(i, 1); t.res(); } }
    for (const fn of this._updaters) { try { fn(dt, this.time); } catch (e) { console.error(e); } }
    for (let i = this.actors.length - 1; i >= 0; i--) { const a = this.actors[i]; if (a) a.update(dt); }
    this._updateProjectiles(dt); this._updatePickups(dt);
    const humans = this.game.party ? this.game.party.humans() : [];
    for (const t of this.triggers.slice()) {
      if (!t.enabled) continue; let inside = null;
      const list = t.who === 'crew' ? this.actors.filter((a) => a.team === 'crew') : humans;
      for (const a of list) if (a.alive && dist2D(a.pos, t.pos) < t.radius) { inside = a; break; }
      if (inside && !t.inside) { t.inside = true; if (t.once) t.remove(); try { t.onEnter && t.onEnter(inside, t); } catch (e) { console.error(e); } }
      else if (!inside && t.inside) { t.inside = false; t.onExit && t.onExit(t); }
    }
    for (const it of this.interactables) if (it._marker) { it._marker.visible = it.enabled; const s = 1 + Math.sin(this.time * 3) * 0.08; it._marker.scale.set(s, s, s); }
    this.fx.update(dt);
    const cam = this.camera && this.camera.cam;
    this.env.update(dt, cam, this.focus);
  }

  dispose() {
    for (const a of this.actors.slice()) a.visual.dispose && a.visual.dispose();
    this.actors.length = 0; this.projectiles.length = 0; this.pickups.length = 0; this.interactables.length = 0; this.triggers.length = 0;
    this._timers.length = 0; this._tweens.forEach((t) => t.res()); this._tweens.length = 0; this._updaters.clear();
    this.fx.dispose(); this.env.dispose();
    disposeTree(this.scene);
    this._projGeo.dispose(); this._projMats.forEach((m) => m.dispose());
    this.scene.clear();
  }
}
