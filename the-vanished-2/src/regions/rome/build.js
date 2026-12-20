// The Ninth Legion — scenery. Marching camp, arena, training field, ravine.
// Everything repeated is instanced; kit models are instanced per sub-mesh; fires share a pool of four lights.
import * as THREE from 'three';
import { part, merged, eagleParts } from './looks.js';
import { SPAWN, CAMP, GATES, PLAZA, ARENA, FIELD, RAVINE, BOUNDS, makeHeight, flatMask, roadMask, pathDist, sstep } from './layout.js';

const K = 'assets/models/props/';
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
const compose = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));

/** Collects placements of kit models and turns each sub-mesh into one InstancedMesh. */
class Kit {
  constructor(ctx) { this.ctx = ctx; this.items = new Map(); }
  add(file, x, y, z, ry = 0, s = 1, shadow = true, tint = null) { const path = K + file; let a = this.items.get(path); if (!a) this.items.set(path, a = { list: [], shadow, tint }); a.list.push([x, y, z, ry, s]); }
  async flush(scene) {
    const base = new THREE.Matrix4();
    for (const [path, { list, shadow, tint }] of this.items) {
      if (!this.ctx.assets.has(path)) continue;
      const g = await this.ctx.assets.gltf(path); if (!g) continue;
      g.scene.updateMatrixWorld(true);
      g.scene.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.userData.shared = true; for (const mm of (Array.isArray(o.material) ? o.material : [o.material])) mm.userData.shared = true;
        let mat = o.material; if (tint !== null) { const tm = (m0) => { const m1 = m0.clone(); m1.color.multiply(_c.set(tint)); return m1; }; mat = Array.isArray(mat) ? mat.map(tm) : tm(mat); }
        const inst = new THREE.InstancedMesh(o.geometry, mat, list.length);
        list.forEach((t, i) => { base.copy(compose(t[0], t[1], t[2], t[3], t[4])).multiply(o.matrixWorld); inst.setMatrixAt(i, base); });
        inst.castShadow = shadow; inst.receiveShadow = true; inst.name = 'kit:' + path.split('/').pop(); scene.add(inst);
      });
    }
  }
}

function instanced(scene, geo, mat, list, { shadow = true, colors = null } = {}) {
  const inst = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((t, i) => { inst.setMatrixAt(i, compose(t[0], t[1], t[2], t[3] || 0, t[4] ?? 1, t[5] ?? t[4] ?? 1, t[6] ?? t[4] ?? 1)); if (colors) inst.setColorAt(i, _c.set(colors[i])); });
  inst.castShadow = shadow; inst.receiveShadow = true; scene.add(inst); return inst;
}
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function bannerTex(text, sub) {
  return canvasTex(256, 384, (g, w, h) => {
    g.fillStyle = '#8c1a16'; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,200,120,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8b84a'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = '#f0c458'; g.textAlign = 'center'; g.font = '700 112px Georgia, "Times New Roman", serif'; g.fillText(text, w / 2, 190);
    g.font = '700 34px Georgia, "Times New Roman", serif'; g.fillText(sub, w / 2, 262);
    g.beginPath(); g.arc(w / 2, 318, 26, 0, 6.283); g.lineWidth = 7; g.stroke();
    g.fillStyle = '#5a100e'; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 16, h - 26); g.lineTo(i * 32 + 32, h); g.fill(); }
  });
}

/** The Flux Coil as the legion mounted it: a gleaming helix round a glowing core. */
export function makeCoil() {
  class Helix extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const a = t * Math.PI * 2 * 6.5; return o.set(Math.cos(a) * 0.2, (t - 0.5) * 0.72, Math.sin(a) * 0.2); } }
  const g = new THREE.Group();
  const copper = new THREE.MeshStandardMaterial({ color: 0xffb060, metalness: 1, roughness: 0.16, emissive: 0x6a3a10, emissiveIntensity: 0.5 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xd8dde3, metalness: 0.95, roughness: 0.22 });
  const core = new THREE.MeshBasicMaterial({ color: 0x7ff0ff, toneMapped: false }); core.color.multiplyScalar(2.4);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new Helix(), 130, 0.034, 6, false), copper));
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 10), core));
  for (const y of [-0.42, 0.42]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.07, 16), steel); cap.position.y = y; g.add(cap); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export async function buildScene(R, ctx) {
  const { world, scene, assets, util } = ctx;
  const low = !ctx.quality.shadows;                       // Low quality: thin out the extras
  const kit = new Kit(ctx);
  const B = R.built = { gates: {}, fires: [], npcSpots: {}, crowd: null };

  // ── sky, light, air ─────────────────────────────────────────────────────────────────────────
  ctx.env.set('dusk', {
    top: 0x2c3c6a, horizon: 0xf4b672, bottom: 0x4a2c18, haze: 0.85,
    sunDir: [0.5, 0.3, -0.64], sunColor: 0xffc48a, sunIntensity: 3.2, sunSize: 1.5,
    hemiSky: 0xd8c2aa, hemiGround: 0x6e4a2c, hemiIntensity: 0.95, stars: 0.12, nebula: 0.1,
    fog: { color: 0xcf9c66, density: 0.0085 }, scar: { dir: [0.45, 0.5, 0.7], size: 0.04, power: 0.5 }, exposure: 1.05,
  });
  ctx.env.setShadowRange(30);
  ctx.renderer.setBloom({ strength: 0.6, radius: 0.65, threshold: 0.8 });

  // ── ground ──────────────────────────────────────────────────────────────────────────────────
  const height = makeHeight(util);
  const ground = await assets.pbr('assets/textures/ground/dry_ground_01');
  const dust = new THREE.Color(0xd2ac7c), road = new THREE.Color(0xe6cfa4), tramp = new THREE.Color(0xb48a5c), rock = new THREE.Color(0x8a7460), sandc = new THREE.Color(0xe2c692), c = new THREE.Color();
  world.makeTerrain({ size: 330, segments: low ? 110 : 144, height, material: ground, texRepeat: 62,
    color: (x, z, y, slope) => {
      c.copy(dust).multiplyScalar(0.86 + util.fbm(x * 0.07, z * 0.07, 3, 3) * 0.28);
      const inCamp = x > CAMP.minX && x < CAMP.maxX && z > CAMP.minZ && z < CAMP.maxZ; if (inCamp) c.lerp(tramp, 0.55);
      if (Math.abs(x - FIELD.x) < 24 && Math.abs(z - FIELD.z) < 15) c.lerp(sandc, 0.6);
      c.lerp(road, roadMask(x, z) * 0.85);
      c.lerp(rock, Math.min(1, slope * 3.2));
      if (pathDist(x, z) < 12 && x > 46) c.multiplyScalar(0.82);
      return c;
    } });
  world.setBounds(BOUNDS);
  world.dustColor = 0xc9a274;

  const wood = ctx.procTexture({ a: '#4a3220', b: '#8a6238', scale: 3, octaves: 4, contrast: 1.4, seed: 21 });
  const plain = ctx.procTexture({ a: '#a89880', b: '#ffffff', scale: 5, octaves: 4, contrast: 1.2, seed: 41 });
  const stoneT = ctx.procTexture({ a: '#8f8676', b: '#e2d6bc', scale: 5, octaves: 4, contrast: 1.3, seed: 8, lines: 4 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb08a5a, map: wood.map, bumpMap: wood.bumpMap, bumpScale: 1.5, roughness: 0.9 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x7a5a3a, map: wood.map, roughness: 0.92 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd8c8a8, map: stoneT.map, bumpMap: stoneT.bumpMap, bumpScale: 1.2, roughness: 0.9 });
  const vcMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.1, side: THREE.DoubleSide });
  const goldMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.95 });
  B.mats = { woodMat, darkWood, stoneMat, vcMat, goldMat };

  // ── palisade: one InstancedMesh of sharpened stakes for every wall, fence and lane ──────────
  const stakes = [], stakeCol = [];
  const rng = util.makeRng(1171);
  const stakeLine = (x0, z0, x1, z1, h = 1, step = 0.46) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / step));
    for (let i = 0; i <= n; i++) { const t = i / n, hh = h * (0.92 + rng() * 0.16); stakes.push([x0 + (x1 - x0) * t + (rng() - 0.5) * 0.06, 0, z0 + (z1 - z0) * t + (rng() - 0.5) * 0.06, rng() * 6, 1, hh, 1]); stakeCol.push(new THREE.Color().setHSL(0.075 + rng() * 0.02, 0.42, 0.5 + rng() * 0.2).getHex()); }
  };
  const GW = 2.7;                                           // half-width of a gate opening
  const wallWithGate = (x0, z0, x1, z1, gate) => {
    if (!gate) { stakeLine(x0, z0, x1, z1, 1); world.addBox((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) + 1.2, Math.abs(z1 - z0) + 1.2, { top: 4 }); return; }
    const ax = gate.alongX;
    const a0 = ax ? x0 : z0, a1 = ax ? x1 : z1, gc = ax ? gate.x : gate.z;
    for (const [s, e] of [[a0, gc - GW], [gc + GW, a1]]) {
      if (ax) { stakeLine(s, z0, e, z0, 1); world.addBox((s + e) / 2, z0, Math.abs(e - s), 1.2, { top: 4 }); }
      else { stakeLine(x0, s, x0, e, 1); world.addBox(x0, (s + e) / 2, 1.2, Math.abs(e - s), { top: 4 }); }
    }
  };
  wallWithGate(CAMP.minX, CAMP.minZ, CAMP.maxX, CAMP.minZ, GATES.S); wallWithGate(CAMP.minX, CAMP.maxZ, CAMP.maxX, CAMP.maxZ, GATES.N);
  wallWithGate(CAMP.minX, CAMP.minZ, CAMP.minX, CAMP.maxZ, GATES.W); wallWithGate(CAMP.maxX, CAMP.minZ, CAMP.maxX, CAMP.maxZ, GATES.E);
  // the earth bank the stakes stand in
  { const parts = []; const bank = (x, z, w, d) => parts.push(part(new THREE.BoxGeometry(w, 0.7, d), 0x8e6c48, [x, 0.25, z]));
    const W = CAMP.maxX - CAMP.minX, D = CAMP.maxZ - CAMP.minZ, cz = (CAMP.minZ + CAMP.maxZ) / 2;
    for (const g of [GATES.S, GATES.N]) { bank((CAMP.minX + g.x - GW) / 2, g.z, g.x - GW - CAMP.minX, 2.2); bank((CAMP.maxX + g.x + GW) / 2, g.z, CAMP.maxX - g.x - GW, 2.2); }
    for (const g of [GATES.W, GATES.E]) { bank(g.x, (CAMP.minZ + g.z - GW) / 2, 2.2, g.z - GW - CAMP.minZ); bank(g.x, (CAMP.maxZ + g.z + GW) / 2, 2.2, CAMP.maxZ - g.z - GW); }
    void W; void D; void cz;
    const m = new THREE.Mesh(merged(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.receiveShadow = true; scene.add(m); }

  // ── gates: two kit watchtowers, a lintel with the legion's board, and timber leaves that swing ──
  const signTex = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#5a1512'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8b84a'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#f0c458'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 54px Georgia, "Times New Roman", serif'; g.fillText('LEG · IX · HISPANA', w / 2, h / 2 + 3, w - 30); });
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8 });
  const leafGeo = new THREE.BoxGeometry(GW, 3.5, 0.16); leafGeo.translate(GW / 2, 1.75, 0);
  const TS = 2.7;                                           // tower scale → ≈4 m square, ≈10 m tall
  for (const key of Object.keys(GATES)) {
    const g = GATES[key], ax = g.alongX, grp = new THREE.Group(); grp.position.set(g.x, 0, g.z); if (!ax) grp.rotation.y = Math.PI / 2; scene.add(grp);
    for (const sgn of [-1, 1]) { const tx = ax ? g.x + sgn * (GW + 1.9) : g.x, tz = ax ? g.z : g.z + sgn * (GW + 1.9); kit.add('fort/watchtowerwroof.glb', tx, 0, tz, 0, TS, true, 0xc09866); world.addCircle(tx, tz, 1.7, { top: 9 }); B.fires.push({ x: tx + (ax ? 0 : (g.x < 0 ? 2.2 : -2.2)), y: 0, z: tz + (ax ? (g.z < 0 ? 2.2 : -2.2) : 0), kind: 'torch' }); }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(GW * 2 + 0.6, 0.45, 0.5), woodMat); lintel.position.y = 3.95; lintel.castShadow = true; grp.add(lintel);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.8, 0.12), [woodMat, woodMat, woodMat, woodMat, signMat, signMat]); sign.position.y = 4.75; grp.add(sign);
    const leaves = [];
    for (const sgn of [-1, 1]) { const piv = new THREE.Group(); piv.position.x = sgn * GW; if (sgn > 0) piv.rotation.y = Math.PI; const leaf = new THREE.Mesh(leafGeo, darkWood); leaf.castShadow = true; piv.add(leaf); grp.add(piv); leaves.push({ piv, sgn, base: piv.rotation.y }); }
    const collider = ax ? world.addBox(g.x, g.z, GW * 2, 0.8, { top: 4 }) : world.addBox(g.x, g.z, 0.8, GW * 2, { top: 4 });
    const gate = B.gates[key] = { key, leaves, collider, open: false, k: 0,
      set(k) { this.k = k; for (const l of leaves) l.piv.rotation.y = l.base + (l.sgn < 0 ? 1 : -1) * k * 1.75; },
      async swing(open, secs = 1.6) { if (this.open === open) return; this.open = open; collider.disabled = open; ctx.audio.sfx('rome_gate', { pos: grp.position, rate: 0.8 }); const from = this.k, to = open ? 1 : 0; await ctx.tween(secs, (e) => this.set(from + (to - from) * e)); } };
    gate.set(0);
  }
  for (const [x, z] of [[CAMP.minX, CAMP.minZ], [CAMP.maxX, CAMP.minZ], [CAMP.minX, CAMP.maxZ], [CAMP.maxX, CAMP.maxZ]]) { kit.add('fort/watchtowerwroof.glb', x, 0, z, 0, TS * 0.9); world.addCircle(x, z, 1.7, { top: 9 }); }

  // ── tents: two blocks of leather contubernia, one draw call ─────────────────────────────────
  { const hide = ctx.procTexture({ a: '#a88a62', b: '#f0dcb4', scale: 4, octaves: 4, contrast: 1.2, seed: 33 });
    const prism = (() => { const w = 1.6, h = 2.1, d = 1.9, v = [-w, 0, -d, w, 0, -d, 0, h, -d, -w, 0, d, w, 0, d, 0, h, d], idx = [0, 2, 1, 3, 4, 5, 0, 3, 5, 0, 5, 2, 1, 2, 5, 1, 5, 4];
      const pos = [], uv = []; for (const i of idx) { pos.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); uv.push(v[i * 3 + 2] * 0.25 + v[i * 3] * 0.2, v[i * 3 + 1] * 0.4); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; })();
    const tents = [], cols = [];
    const block = (x0, z0, nx, nz, ry) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + i * 5.2, z = z0 + j * 5.4; tents.push([x, 0, z, ry + (rng() - 0.5) * 0.08, 1, 0.95 + rng() * 0.12, 1]); cols.push(new THREE.Color().setHSL(0.085 + rng() * 0.03, 0.32 + rng() * 0.15, 0.62 + rng() * 0.2).getHex()); world.addBox(x, z, 3.0, 3.6, { top: 2.0, rot: -ry }); } };
    block(-26, -20, 4, 3, 0); block(10, -20, 4, 2, 0);
    instanced(scene, prism, new THREE.MeshStandardMaterial({ map: hide.map, bumpMap: hide.bumpMap, bumpScale: 1.4, roughness: 0.95, side: THREE.DoubleSide }), tents, { colors: cols });
    // dark door slits so they read as tents, not wedges
    const slit = new THREE.PlaneGeometry(0.55, 1.3); slit.translate(0, 0.65, 1.905);
    instanced(scene, slit, new THREE.MeshBasicMaterial({ color: 0x140c08 }), tents.flatMap((t) => [[t[0], 0, t[2], t[3]], [t[0], 0, t[2], t[3] + Math.PI]]), { shadow: false });
  }

  // ── buildings and dressing from the kits ────────────────────────────────────────────────────
  kit.add('rome/barracks_firstage_level3.glb', -17, 0, 17, Math.PI / 2, 6.2); world.addBox(-17, 17, 9.6, 14, { top: 6 });         // praetorium
  kit.add('rome/barracks_firstage_level2.glb', 17.5, 0, 18, -Math.PI / 2, 6); world.addBox(17.5, 18, 9, 10.5, { top: 5 });         // principia
  kit.add('rome/storage_firstage_level1.glb', -25, 0, 7.6, Math.PI / 2, 4.4); world.addBox(-25, 7.6, 6.4, 6.4, { top: 3.2 });                // horreum (granary)
  kit.add('rome/market_firstage_level1.glb', -9.5, 0, 9.5, Math.PI, 4.2); world.addBox(-9.5, 9.5, 6.4, 4.6, { top: 2.2 });                // quartermaster's stall
  kit.add('camp/workbench-anvil.glb', 10.5, 0, 8.5, 0.6, 3.2); world.addCircle(10.5, 8.5, 0.6, { top: 1.1, camera: false });
  kit.add('camp/workbench-grind.glb', 12.6, 0, 9.6, -0.4, 3.2); world.addCircle(12.6, 9.6, 0.6, { top: 1.1, camera: false });
  for (const [x, z, r, s] of [[-14, 12.6, 0.3, 3.6], [-5.4, 11.6, 1.1, 3.2], [26.5, -2.2, 0, 3.4], [27.4, -3.4, 0.7, 3.2], [-4.6, -21.6, 0, 3.4], [-27, 24, 0, 3.6], [27, 25, 2, 3.6], [15, 9.5, 0.2, 3.2], [8.4, -5.5, 0.4, 3.2]]) { kit.add('camp/barrel.glb', x, 0, z, r, s); world.addCircle(x, z, 0.45, { top: 1.1, camera: false }); }
  // photographed dressing where the party stands to talk (assets/models/props_real, Poly Haven CC0); simply absent if the files are
  { const PR = 'assets/models/props_real/', stone = new THREE.MeshStandardMaterial({ color: 0xb8a58c, roughness: 0.85 });
    for (const [x, z, ry] of [[-3.4, 4.9, 2.7], [3.4, 4.9, -2.7]]) {
      const bust = await ctx.assets.model(PR + 'marble_bust_01.glb', { scale: 1.7, castShadow: false }); if (!bust) break;          // the plinth casts; 14k triangles need not go through the shadow map twice
      const y = world.heightAt(x, z), pl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.15, 0.62), stone); pl.position.set(x, y + 0.575, z); pl.rotation.y = ry; pl.castShadow = pl.receiveShadow = true; scene.add(pl);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.76), stone); cap.position.set(x, y + 1.2, z); cap.rotation.y = ry; cap.castShadow = true; scene.add(cap);
      bust.position.set(x, y + 1.25, z); bust.rotation.y = ry; scene.add(bust); world.addCircle(x, z, 0.5, { top: 2.2, camera: false });
    }
    const lowQ = ctx.quality.particles < 0.6;          // Low keeps the busts only
    const vase = lowQ ? null : await ctx.assets.model(PR + 'antique_ceramic_vase_01.glb', { scale: 1.6, castShadow: false }); if (vase) { vase.position.set(4.3, world.heightAt(4.3, 5.4), 5.4); scene.add(vase); world.addCircle(4.3, 5.4, 0.3, { top: 0.8, camera: false }); }
    for (const [x, z, r] of lowQ ? [] : [[14.1, 8.7, 0.5], [9.3, -5.1, 2.0]]) { const b = await ctx.assets.model(PR + 'wine_barrel_01.glb', { scale: 1.2, castShadow: false }); if (b) { b.position.set(x, world.heightAt(x, z), z); b.rotation.y = r; scene.add(b); world.addCircle(x, z, 0.5, { top: 1.1, camera: false }); } }
  }
  for (const [x, z, r] of [[-27, -5.2, 0.2], [26.5, 10.4, 1.4], [5.2, -21.6, 0], [-10, 25.4, 0.4]]) kit.add('rome/logs.glb', x, 0.25, z, r, 2.2);
  for (const [x, z] of [[-27.2, 21], [27.2, 13], [14.2, 11.6], [17.5, -8.4]]) { kit.add('camp/box-large.glb', x, 0, z, x, 3.4); world.addCircle(x, z, 0.6, { top: 1, camera: false }); }
  // signa lining the roads, and stacked pila with a shield outside the tents: two merged shapes, instanced
  { const sig = merged([part(new THREE.CylinderGeometry(0.035, 0.045, 3.9, 6), 0x5a3e24, [0, 1.95, 0]), part(new THREE.BoxGeometry(0.9, 0.05, 0.05), 0x5a3e24, [0, 3.45, 0]), part(new THREE.BoxGeometry(0.78, 0.95, 0.03), 0xa81c1c, [0, 2.93, 0]), part(new THREE.BoxGeometry(0.78, 0.08, 0.035), 0xe8b84a, [0, 2.48, 0]),
      ...[0, 1, 2].map((i) => part(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 10), 0xf2c050, [0, 1.35 + i * 0.36, 0.05], [Math.PI / 2, 0, 0])), part(new THREE.ConeGeometry(0.07, 0.3, 4), 0xf2c050, [0, 4.02, 0]), part(new THREE.TorusGeometry(0.13, 0.025, 4, 10), 0xf2c050, [0, 3.75, 0])]);
    const list = [];
    for (const z of [-19.5, -12.5, -5.5, 16, 23]) for (const sx of [-4.1, 4.1]) list.push([sx, 0, z, sx < 0 ? Math.PI / 2 : -Math.PI / 2]);
    for (const x of [-24, -16, -8, 8, 16, 24]) for (const sz of [-2.2, 6.2]) list.push([x, 0, sz, sz < 2 ? 0 : Math.PI]);
    for (const z of [-30, -38, -46]) for (const sx of [-4.4, 4.4]) list.push([sx, 0, z, sx < 0 ? Math.PI / 2 : -Math.PI / 2]);
    for (const z of [31.5, 36]) for (const sx of [-4.4, 4.4]) list.push([sx, 0, z, sx < 0 ? Math.PI / 2 : -Math.PI / 2]);
    instanced(scene, sig, vcMat, list);
    const stack = [0, 1, 2].map((i) => part(new THREE.CylinderGeometry(0.02, 0.02, 2.1, 5), 0x6a4a2a, [Math.cos(i * 2.094) * 0.22, 1.0, Math.sin(i * 2.094) * 0.22], [Math.sin(i * 2.094) * 0.22, 0, -Math.cos(i * 2.094) * 0.22]));
    for (let i = 0; i < 3; i++) stack.push(part(new THREE.ConeGeometry(0.035, 0.3, 5), 0xc2c8d0, [Math.cos(i * 2.094) * -0.02, 2.12, Math.sin(i * 2.094) * -0.02]));
    { const sh = new THREE.CylinderGeometry(0.5, 0.5, 1.05, 8, 1, true, -0.62, 1.24); stack.push(part(sh, 0xa81c1c, [0.55, 0.54, -0.42], [-0.28, 0.4, 0]), part(new THREE.SphereGeometry(0.09, 8, 5), 0xf2c050, [0.75, 0.62, 0.05])); }
    const sl = [];
    for (const t of [[-26, -20], [-20.8, -20], [-15.6, -20], [-10.4, -20], [-26, -14.6], [-15.6, -14.6], [-20.8, -9.2], [-10.4, -9.2], [10, -20], [20.4, -20], [15.2, -14.6], [25.6, -14.6]]) sl.push([t[0] + 2.1, 0, t[1] + 2.5, t[0] * 0.7]);
    for (const t of [[7, 9.5], [-13.2, 6.4], [-27.4, -3.2], [27.2, 8], [9, 26.2], [-9, 26.2], [-36.6, -6.4]]) sl.push([t[0], 0, t[1], t[0]]);
    instanced(scene, merged(stack), vcMat, sl);
    for (const t of sl) world.addCircle(t[0], t[2], 0.45, { top: 1.6, camera: false });
  }

  // latrine (the Doc's favourite): a plank bench over a trench, behind a wattle screen
  { const parts = [part(new THREE.BoxGeometry(5.2, 0.5, 1.1), 0x8a6a42, [0, 0.45, 0]), part(new THREE.BoxGeometry(5.4, 1.9, 0.12), 0x7a5a36, [0, 0.95, -0.75]), part(new THREE.BoxGeometry(0.12, 1.9, 2.4), 0x7a5a36, [-2.7, 0.95, 0.4]), part(new THREE.BoxGeometry(0.12, 1.9, 2.4), 0x7a5a36, [2.7, 0.95, 0.4]), part(new THREE.BoxGeometry(0.8, 0.5, 0.5), 0x6a5a48, [2, 0.25, 1.3])];
    for (let i = 0; i < 5; i++) parts.push(part(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 8), 0x1c140e, [-2 + i, 0.705, 0.05]));
    for (let i = 0; i < 3; i++) parts.push(part(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 5), 0x9a7a4a, [1.85 + i * 0.14, 0.75, 1.3], [0.2 * (i - 1), 0, 0.15 * (i - 1)]), part(new THREE.SphereGeometry(0.06, 6, 5), 0xd8c89a, [1.85 + i * 0.14 + 0.05 * (i - 1), 1.1, 1.3 + 0.07 * (i - 1)]));
    const m = new THREE.Mesh(merged(parts), vcMat); m.position.set(23, 0, -7.2); m.rotation.y = Math.PI; m.castShadow = true; m.receiveShadow = true; scene.add(m); world.addBox(23, -7, 5.8, 2.6, { top: 2 }); B.latrine = { x: 23, z: -9.6 }; }

  // ── the plaza: stepped dais, a little colonnade, and the standard with OUR coil on top ──────
  { const dais = new THREE.Group(); dais.position.set(PLAZA.x, 0, PLAZA.z + 5.5); scene.add(dais); B.dais = dais; B.daisPos = { x: PLAZA.x, z: PLAZA.z + 5.5 };
    for (const [r, h, y] of [[3.6, 0.25, 0.125], [2.7, 0.25, 0.375]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.08, h, 28), stoneMat); s.position.y = y; s.castShadow = s.receiveShadow = true; dais.add(s); }
    world.addPlatform({ x: dais.position.x, z: dais.position.z, r: 3.6, top: 0.25 }); world.addPlatform({ x: dais.position.x, z: dais.position.z, r: 2.7, top: 0.5 }); world.addCircle(dais.position.x, dais.position.z, 0.5, { top: 7, camera: false });
    for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, x = dais.position.x + Math.sin(a) * 5.2, z = dais.position.z + Math.cos(a) * 5.2; kit.add('rome/arena_column.glb', x, 0, z, a, 3.7); world.addCircle(x, z, 0.9, { top: 4.2 }); }
    { const g = new THREE.TorusGeometry(5.2, 0.42, 4, 14, 2.25); g.rotateX(Math.PI / 2); g.rotateY(-(Math.PI / 2 - 2.25 / 2)); const arch = new THREE.Mesh(g, stoneMat); arch.position.set(dais.position.x, 3.98, dais.position.z); arch.scale.y = 0.8; arch.castShadow = true; scene.add(arch); }
    const pole = new THREE.Group(); pole.position.y = 0.5; dais.add(pole); B.pole = pole;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 5.2, 8), darkWood); shaft.position.y = 2.6; shaft.castShadow = true; pole.add(shaft);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), darkWood); bar.rotation.z = Math.PI / 2; bar.position.y = 4.35; pole.add(bar);
    const vex = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.75), new THREE.MeshStandardMaterial({ map: bannerTex('IX', 'HISPANA'), side: THREE.DoubleSide, roughness: 0.9 })); vex.position.set(0, 3.45, -0.02); vex.rotation.y = Math.PI; vex.castShadow = true; pole.add(vex); B.vexillum = vex;
    const discs = new THREE.Mesh(merged([0, 1, 2].map((i) => part(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 14), 0xf2c050, [0, 1.5 + i * 0.5, 0.07], [Math.PI / 2, 0, 0]))), goldMat); pole.add(discs);
    const cradle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 16), goldMat.clone()); cradle.material.vertexColors = false; cradle.material.color.set(0xf2c050); cradle.rotation.x = Math.PI / 2; cradle.position.y = 5.2; pole.add(cradle);
    const coil = makeCoil(); coil.scale.setScalar(1.35); coil.position.y = 5.86; pole.add(coil); B.coil = coil;
    B.coilLight = new THREE.PointLight(0x8ff0ff, 9, 12, 1.8); B.coilLight.position.y = 5.7; pole.add(B.coilLight);
    const eagle = new THREE.Mesh(merged(eagleParts()), goldMat); eagle.scale.setScalar(1.7); eagle.position.y = 5.2; eagle.visible = false; eagle.castShadow = true; pole.add(eagle); B.eagle = eagle;
    const pigeon = new THREE.Mesh(merged(eagleParts(0x9a7448)), vcMat); pigeon.scale.set(1.3, 1.0, 1.5); pigeon.position.y = 5.2; pigeon.visible = false; pole.add(pigeon); B.pigeon = pigeon;
    for (const sx of [-1, 1]) B.fires.push({ x: dais.position.x + sx * 4.4, y: 0, z: dais.position.z - 2.2, kind: 'brazier' });
  }
  for (const [x, z] of [[-6, -20], [6, -20], [-6, 24.5], [6, 24.5], [-26.5, -1.2], [26.5, 5.4], [-8, -5.2], [-9, 15.5], [11.5, 12.5]]) B.fires.push({ x, y: 0, z, kind: 'brazier' });
  for (const sx of [-1, 1]) B.fires.push({ x: sx * 7.4, y: 0, z: CAMP.minZ - 2.6, kind: 'torch' }, { x: sx * 4.6, y: 0, z: SPAWN.z + 14, kind: 'torch' });
  // a cooking fire with two men at dice (Slim's weakness)
  B.dice = { x: 12, z: -8.4 }; B.fires.push({ x: 12, y: -0.75, z: -8.4, kind: 'campfire' });
  { const stones = []; for (let i = 0; i < 9; i++) stones.push(part(new THREE.DodecahedronGeometry(0.17), 0x6a6258, [Math.cos(i * 0.7) * 0.6, 0.08, Math.sin(i * 0.7) * 0.6])); for (let i = 0; i < 4; i++) stones.push(part(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 5), 0x3a2a1a, [0, 0.15, 0], [1.1, i * 1.57, 0])); const m = new THREE.Mesh(merged(stones), vcMat); m.position.set(12, 0, -8.4); scene.add(m); world.addCircle(12, -8.4, 0.6, { top: 0.5, camera: false }); }

  // ── the arena ───────────────────────────────────────────────────────────────────────────────
  await buildArena(R, ctx, kit, { stakeLine, B, woodMat, darkWood, stoneMat, vcMat, goldMat, low, rng });

  // ── the training field (EARN) ───────────────────────────────────────────────────────────────
  { const F = FIELD;
    for (const [x0, z0, x1, z1] of [[-34, 14, -84, 14], [-84, 14, -84, -10], [-84, -10, -34, -10], [-34, 14, -34, 5.5], [-34, -1.5, -34, -10]]) { stakeLine(x0, z0, x1, z1, 0.34, 0.9); world.addBox((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.5, Math.abs(z1 - z0) + 0.5, { top: 1.2, camera: false }); }
    stakeLine(-44, 2, -72, 2, 0.3, 1.1); world.addBox(-58, 2, 28, 0.5, { top: 1.0, camera: false });           // the spine between the two lanes
    const parts = [];
    B.hurdles = [-50, -58, -66];
    for (const hx of B.hurdles) { parts.push(part(new THREE.CylinderGeometry(0.2, 0.2, 11.4, 8), 0x7a5632, [hx, 0.62, 8], [Math.PI / 2, 0, 0])); for (const zz of [3, 8, 13]) parts.push(part(new THREE.CylinderGeometry(0.13, 0.15, 0.8, 6), 0x5a3e24, [hx, 0.4, zz])); world.addBox(hx, 8, 0.34, 11.8, { top: 0.55, camera: false }); }
    // three bolt-throwers on the spine, aimed across the return lane
    B.throwers = [-64, -56, -48];
    for (const tx of B.throwers) { parts.push(part(new THREE.BoxGeometry(0.5, 0.9, 0.5), 0x5a3e24, [tx, 0.45, 0.9]), part(new THREE.BoxGeometry(0.22, 0.2, 1.5), 0x7a5632, [tx, 1.0, 0.6]), part(new THREE.BoxGeometry(1.5, 0.08, 0.12), 0x8a6a42, [tx, 1.08, 0.1], [0, 0, 0]), part(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), 0xc2c8d0, [tx, 1.14, 0.1], [Math.PI / 2, 0, 0])); world.addCircle(tx, 0.9, 0.5, { top: 1.2, camera: false }); }
    // start / finish posts
    for (const [x, z] of [[F.start.x, 5.2], [F.start.x, 10.8], [F.finish.x, -7], [F.finish.x, -1]]) parts.push(part(new THREE.CylinderGeometry(0.09, 0.11, 3.2, 6), 0x5a3e24, [x, 1.6, z]), part(new THREE.BoxGeometry(0.04, 0.7, 0.9), 0xa81c1c, [x, 2.75, z + 0.5]));
    // a big sandglass beside the Optio
    parts.push(part(new THREE.ConeGeometry(0.3, 0.5, 10), 0xe8d8a8, [-37.2, 0.95, 10.6], [Math.PI, 0, 0]), part(new THREE.ConeGeometry(0.3, 0.5, 10), 0xe8d8a8, [-37.2, 0.45, 10.6]), part(new THREE.CylinderGeometry(0.36, 0.36, 0.07, 10), 0x5a3e24, [-37.2, 1.22, 10.6]), part(new THREE.CylinderGeometry(0.36, 0.36, 0.07, 10), 0x5a3e24, [-37.2, 0.18, 10.6]), part(new THREE.BoxGeometry(0.9, 0.16, 0.9), 0x8a7a66, [-37.2, 0.08, 10.6]));
    const m = new THREE.Mesh(merged(parts), vcMat); m.castShadow = m.receiveShadow = true; scene.add(m);
    kit.add('rome/archery_firstage_level2.glb', -79, 0, 9.5, Math.PI / 2, 5.2); world.addBox(-79.5, 9.5, 6, 8, { top: 4 });
    kit.add('fort/targetwitharrows.glb', -82, 0, -4, Math.PI / 2, 2.4); kit.add('fort/target.glb', -82, 0, -7, Math.PI / 2, 2.4);
    B.fires.push({ x: -36.5, y: 0, z: 6.5, kind: 'brazier' }, { x: -36.5, y: 0, z: -2.5, kind: 'brazier' }, { x: -80, y: 0, z: -2, kind: 'brazier' });
  }

  // ── the ravine (TRADE) ──────────────────────────────────────────────────────────────────────
  { const rocks = [], r2 = util.makeRng(77);
    const P = RAVINE.path;
    for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len, nz = (bx - ax) / len;
      for (let t = 0; t < len; t += 3.4) { for (const side of [-1, 1]) { const off = 8.5 + r2() * 5, x = ax + (bx - ax) * (t / len) + nx * off * side, z = az + (bz - az) * (t / len) + nz * off * side; if (x < 47 || Math.hypot(x - RAVINE.nook.x, z - RAVINE.nook.z) < 9) continue; const s = 1.1 + r2() * 2.2; rocks.push({ x, z, y: height(x, z) - 0.2, s, ry: r2() * 6 }); if (s > 2) world.addCircle(x, z, s * 0.75, { top: height(x, z) + s }); } } }
    for (let i = 0; i < 7; i++) { const a = 0.3 + i * 0.5, x = RAVINE.den.x + Math.cos(a) * 12.5, z = RAVINE.den.z + Math.sin(a) * 12.5, s = 3 + r2() * 2; rocks.push({ x, z, y: height(x, z) - 0.5, s, ry: i }); world.addCircle(x, z, s * 0.7, { top: 50 }); }
    for (let i = 0; i < 46; i++) { const x = 44 + r2() * 66, z = -30 + r2() * 80; if (pathDist(x, z) < 7 || flatMask(x, z) > 0.2) continue; rocks.push({ x, z, y: height(x, z) - 0.1, s: 0.4 + r2() * 1.1, ry: r2() * 6 }); }
    ctx.props.scatter({ count: low ? 50 : 90, radius: 120, inner: 8, seed: 5, avoid: [{ x: 0, z: 2, r: 52 }, { x: ARENA.x, z: ARENA.z, r: 30 }, { x: FIELD.x, z: FIELD.z, r: 34 }, { x: 0, z: -46, r: 16 }, { x: 78, z: 12, r: 44 }], make: (i, x, z, rr) => rocks.push({ x, z, y: height(x, z) - 0.1, s: 0.5 + rr() * (i % 6 === 0 ? 2.6 : 1.1), ry: rr() * 6 }) });
    scene.add(ctx.props.rockField(rocks, 0x9a826a, 4));
    for (const r of rocks) if (r.s > 1.8 && r.x < 44) world.addCircle(r.x, r.z, r.s * 0.75, { top: r.y + r.s });
    const trees = [[54, 9, 3], [58, -3, 2.6], [66, 14, 3.2], [70, 5, 2.4], [80, 19, 3], [84, 3, 2.8], [92, 16, 3.4], [96, 10, 2.6], [105, 27, 3.2], [93, 27, 2.8], [76, 31, 3], [84, 24, 2.6]];
    trees.forEach(([x, z, s], i) => { kit.add(i % 2 ? 'nature/commontree_dead_1.glb' : 'nature/willow_dead_2.glb', x, height(x, z) - 0.15, z, i * 1.3, s); world.addCircle(x, z, 0.35, { camera: false }); });
    for (const [x, z, s] of [[-12, -40, 3], [14, -46, 2.6], [-40, -30, 3.2], [44, -26, 2.8], [-50, 30, 3], [-30, 44, 2.6], [36, 46, 3], [-64, -22, 2.8], [60, -40, 3]]) kit.add('nature/commontree_dead_3.glb', x, height(x, z) - 0.1, z, x, s);
    // the eagle, where it fell: its pole jammed between the den's stones
    const ey = height(RAVINE.den.x + 3, RAVINE.den.z + 4);
    const staff = new THREE.Mesh(merged([part(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 6), 0x6a4a2a, [0, 1.2, 0]), ...eagleParts().map((g) => g.scale(1.5, 1.5, 1.5).translate(0, 2.4, 0))]), goldMat); staff.position.set(RAVINE.den.x + 3, ey - 0.1, RAVINE.den.z + 4); staff.rotation.set(0.22, 0.8, -0.3); staff.castShadow = true; scene.add(staff); B.lostEagle = staff; B.eaglePos = { x: RAVINE.den.x + 3, y: ey, z: RAVINE.den.z + 4 };
    world.addCircle(B.eaglePos.x, B.eaglePos.z, 0.3, { top: ey + 3, camera: false });
    // old bones in the den
    const bones = []; for (let i = 0; i < 14; i++) { const a = r2() * 6.28, d = 2 + r2() * 5; bones.push(part(new THREE.CylinderGeometry(0.035, 0.035, 0.5 + r2() * 0.4, 5), 0xe2dccb, [Math.cos(a) * d, 0.05, Math.sin(a) * d], [Math.PI / 2, r2() * 6, 0])); }
    const bm = new THREE.Mesh(merged(bones), vcMat); bm.position.set(RAVINE.den.x, height(RAVINE.den.x, RAVINE.den.z) + 0.02, RAVINE.den.z); scene.add(bm);
  }

  // horizon: the kit's mountain cluster, huge and far, mostly fog
  for (const [x, z, r, s] of [[-150, 130, 0, 30], [20, 190, 1.4, 34], [170, 120, 2.2, 28], [190, -40, 0.7, 30], [80, -170, 3, 32], [-110, -150, 4.2, 30], [-190, -10, 5, 34]]) kit.add('rome/mountain_group_1.glb', x, -2, z, r, s, false, 0xb0907a);

  // ── stakes, fires, loot ─────────────────────────────────────────────────────────────────────
  { const g = merged([part(new THREE.CylinderGeometry(0.17, 0.2, 3.3, 6), 0xffffff, [0, 2.0, 0]), part(new THREE.ConeGeometry(0.17, 0.5, 6), 0xffffff, [0, 3.9, 0])]);
    instanced(scene, g, new THREE.MeshStandardMaterial({ map: plain.map, roughness: 0.95 }), stakes, { colors: stakeCol }); }
  buildFires(R, ctx, B, vcMat);
  await kit.flush(scene);

  for (const [x, z] of [[-4.5, -48], [5.6, -29], [-22.5, -3.4], [24.8, 12], [-24, 25], [11.6, 25], [-40, 12.4], [-78, -8], [52, -1], [69, 12.5], [97, 14], [6, 31.5], [-6, 36], [-9.5, 13.2]]) ctx.spawn.crate({ x, z });
  ctx.spawn.pickup('scrap', { x: -27.5, z: 26 }, { toss: false }); ctx.spawn.pickup('ammo', { x: 26, z: -21 }, { toss: false }); ctx.spawn.pickup('scrap', { x: 90, z: 6 }, { toss: false }); ctx.spawn.pickup('cell', { x: -86, z: 11.5 }, { toss: false });

  ctx.setSpawn(SPAWN.x, SPAWN.z, 0); ctx.setCheckpoint(SPAWN.x, SPAWN.z, 0);
  return B;
}

// ───────────────────────────────────────────────────────────────────────────── arena
async function buildArena(R, ctx, kit, H) {
  const { world, scene } = ctx, { B, stoneMat, woodMat, darkWood, vcMat, goldMat, low, rng, stakeLine } = H;
  const A = ARENA, gapC = Math.PI;                         // the gap faces south (toward the camp)
  const at = (phi, r) => ({ x: A.x + Math.sin(phi) * r, z: A.z + Math.cos(phi) * r });

  // lane from the camp's north gate to the arena, and the wedge-shaped tunnel through the stands
  stakeLine(-3.2, 29.5, -3.2, 38.4, 0.8); stakeLine(3.2, 29.5, 3.2, 38.4, 0.8); world.addBox(-3.4, 34, 0.9, 9.4, { top: 3 }); world.addBox(3.4, 34, 0.9, 9.4, { top: 3 });

  // podium wall + four timber tiers: one lathe, flat-shaded, tinted per face
  const prof = [[A.r, 0], [A.r, 2.4], [14.6, 2.4], [14.6, 3.0], [16.2, 3.0], [16.2, 3.7], [17.8, 3.7], [17.8, 4.4], [19.4, 4.4], [19.4, 5.1], [21.0, 5.1], [21.0, 6.4], [A.outer, 6.4], [A.outer, 0]].map(([r, y]) => new THREE.Vector2(r, y));
  let lg = new THREE.LatheGeometry(prof, low ? 40 : 56, gapC + A.gap / 2, Math.PI * 2 - A.gap).toNonIndexed(); lg.computeVertexNormals();
  { const p = lg.attributes.position, n = lg.attributes.normal, col = new Float32Array(p.count * 3), cs = new THREE.Color(0xe0cfaa), cw = new THREE.Color(0xa07a4c), cd = new THREE.Color(0x7c5a38), c = new THREE.Color();
    for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, r = Math.hypot(p.getX(i), p.getZ(i)), up = Math.abs(n.getY(i)) > 0.5;
      if (r < 14.7 && y < 2.45) c.copy(cs).multiplyScalar(up ? 1.05 : 0.92 + (y / 2.4) * 0.12); else if (r > 21.4) c.copy(cs).multiplyScalar(0.8); else c.copy(up ? cw : cd);
      for (let k = 0; k < 3; k++) { col[(i + k) * 3] = c.r; col[(i + k) * 3 + 1] = c.g; col[(i + k) * 3 + 2] = c.b; } }
    lg.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  const plank = ctx.procTexture({ a: '#c4bcae', b: '#ffffff', scale: 7, octaves: 4, contrast: 1.0, seed: 12, lines: 6 });
  const tm = plank.map.clone(); tm.repeat.set(44, 7); tm.needsUpdate = true;
  const stands = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ vertexColors: true, map: tm, roughness: 0.92, side: THREE.DoubleSide })); stands.position.set(A.x, 0, A.z); stands.castShadow = true; stands.receiveShadow = true; scene.add(stands);

  // sand
  const sand = await ctx.assets.pbr('assets/textures/ground/sand_01', [5, 5]);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(A.r + 0.15, 48), new THREE.MeshStandardMaterial(Object.assign({ color: 0xf0d6a2, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, sand))); floor.rotation.x = -Math.PI / 2; floor.position.set(A.x, 0.035, A.z); floor.receiveShadow = true; scene.add(floor);

  // tunnel cheeks + gatehouse over the inner mouth
  { const parts = [];
    for (const sgn of [-1, 1]) { const phi = gapC + sgn * (A.gap / 2 + 0.012), mid = at(phi, (A.r + A.outer) / 2); parts.push(part(new THREE.BoxGeometry(0.5, 6.4, A.outer - A.r + 0.3), 0xd8c6a0, [mid.x - A.x, 3.2, mid.z - A.z], [0, phi, 0])); world.addBox(mid.x, mid.z, 1.1, A.outer - A.r + 1.5, { rot: -phi, top: 7 }); }
    const m0 = at(gapC, A.r + 0.5), m1 = at(gapC, A.outer - 0.4);
    parts.push(part(new THREE.BoxGeometry(6.2, 1.1, 1.2), 0xd0be98, [m0.x - A.x, 4.2, m0.z - A.z]), part(new THREE.BoxGeometry(9.6, 1.3, 1.0), 0xc8b690, [m1.x - A.x, 5.0, m1.z - A.z]), part(new THREE.BoxGeometry(6.6, 0.3, 9), 0x7c5a38, [0, 5.55, (m0.z + m1.z) / 2 - A.z]));
    const m = new THREE.Mesh(merged(parts), new THREE.MeshStandardMaterial({ vertexColors: true, map: stoneMat.map, roughness: 0.9 })); m.position.set(A.x, 0, A.z); m.castShadow = m.receiveShadow = true; scene.add(m);
    // portcullis
    const bars = []; for (let i = -4; i <= 4; i++) bars.push(part(new THREE.CylinderGeometry(0.055, 0.055, 3.7, 6), 0x3a3430, [i * 0.62, 1.85, 0])); for (const y of [0.5, 1.9, 3.3]) bars.push(part(new THREE.BoxGeometry(5.4, 0.09, 0.09), 0x3a3430, [0, y, 0]));
    const port = new THREE.Mesh(merged(bars), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.7, roughness: 0.5 })); port.position.set(m0.x, 3.7, m0.z + 0.2); port.castShadow = true; scene.add(port);
    const collider = world.addBox(m0.x, m0.z + 0.2, 6.4, 0.7, { top: 4.5 }); collider.disabled = true;
    B.portcullis = { mesh: port, collider, down: false, async set(down, secs = 1.1) { if (this.down === down) return; this.down = down; collider.disabled = !down; ctx.audio.sfx('rome_latch', { pos: port.position }); const y0 = port.position.y, y1 = down ? 0 : 3.7; await ctx.tween(secs, (k) => { port.position.y = y0 + (y1 - y0) * k; }, down ? 'out' : 'inout'); if (down) { ctx.cam.shake(0.2, 0.2); ctx.audio.sfx('deploy', { pos: port.position }); } } };
    for (const sgn of [-1, 1]) { const p = at(gapC + sgn * 0.19, A.outer + 2.2); kit.add('rome/arena_statue.glb', p.x, 0, p.z, Math.PI, 3.2); world.addCircle(p.x, p.z, 1.1, { top: 4 }); B.fires.push({ x: p.x + sgn * 2.2, y: 0, z: p.z - 0.6, kind: 'brazier' }); }
  }
  // collision: a 28-sided ring under the stands (open at the tunnel)
  { const N = 28, d = A.outer - A.r + 1.2, mid = A.r + d / 2;
    for (let k = 0; k < N; k++) { const phi = (k / N) * Math.PI * 2; let dphi = Math.abs(phi - gapC); if (dphi > Math.PI) dphi = Math.PI * 2 - dphi; if (dphi < 0.42) continue; const p = at(phi, mid); world.addBox(p.x, p.z, 5.6, d, { rot: -phi, top: 2.3 }); } }

  // the legate's box (pulvinar) on the north side
  { const cz = A.z + A.r + 1.4, parts = [part(new THREE.BoxGeometry(6.4, 0.66, 2.8), 0x8a6642, [0, 2.73, 0]), part(new THREE.BoxGeometry(6.4, 3.1, 0.16), 0x8c1a16, [0, 4.6, 1.4]), part(new THREE.BoxGeometry(7.2, 0.28, 3.8), 0x7a2018, [0, 6.14, 0.1]), part(new THREE.BoxGeometry(7.2, 0.5, 0.12), 0xe8b84a, [0, 5.86, -1.8]), part(new THREE.BoxGeometry(6.4, 0.85, 0.14), 0x8c1a16, [0, 3.48, -1.4]), part(new THREE.BoxGeometry(6.4, 0.12, 0.2), 0xe8b84a, [0, 3.94, -1.4])];
    for (const [x, z] of [[-3, -1.25], [3, -1.25], [-3, 1.2], [3, 1.2]]) parts.push(part(new THREE.CylinderGeometry(0.16, 0.19, 2.96, 8), 0xe2d6bc, [x, 4.53, z]));
    const m = new THREE.Mesh(merged(parts), vcMat); m.position.set(A.x, 0, cz); m.castShadow = m.receiveShadow = true; scene.add(m);
    const eg = new THREE.Mesh(merged(eagleParts().map((g) => g.scale(1.6, 1.6, 1.6))), goldMat); eg.position.set(A.x, 6.3, cz - 1.8); eg.rotation.y = Math.PI; scene.add(eg);
    world.addPlatform({ x: A.x, z: cz, w: 6.4, d: 2.8, top: 3.06 });
    B.pulvinar = { x: A.x, z: cz - 0.35 };
    for (const sx of [-1, 1]) B.fires.push({ x: A.x + sx * 4.6, y: 2.4, z: cz - 0.75, kind: 'brazier' });
  }
  // braziers round the podium rim, weapon racks at the wall, posts and standards on the top rim
  for (let i = 0; i < 6; i++) { const phi = 0.52 + i * ((Math.PI * 2 - 1.04) / 5), p = at(phi, A.r + 0.65); if (Math.abs(phi - gapC) < 0.5) continue; B.fires.push({ x: p.x, y: 2.4, z: p.z, kind: 'brazier' }); }
  for (let i = 0; i < 14; i++) { const phi = 0.22 + i * ((Math.PI * 2 - 0.44) / 13); if (Math.abs(phi - gapC) < 0.3) continue; const p = at(phi, A.outer - 0.5); kit.add('rome/arena_banner.glb', p.x, 6.4, p.z, phi + Math.PI, 3.4); }
  // a dark doorway under the box where challengers come out
  { const d = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.1), new THREE.MeshBasicMaterial({ color: 0x120c08 })); d.position.set(A.x, 1.06, A.z + A.r - 0.06); d.rotation.y = Math.PI; scene.add(d);
    const fr = new THREE.Mesh(merged([part(new THREE.BoxGeometry(3.6, 0.3, 0.3), 0x7c5a38, [0, 2.2, 0]), part(new THREE.BoxGeometry(0.3, 2.2, 0.3), 0x7c5a38, [-1.7, 1.1, 0]), part(new THREE.BoxGeometry(0.3, 2.2, 0.3), 0x7c5a38, [1.7, 1.1, 0])]), vcMat); fr.position.set(A.x, 0, A.z + A.r - 0.12); scene.add(fr); }

  // ── the Ninth, in the stands: one instanced figure, cheering by nudging one matrix element ──
  { const fig = merged([
      part(new THREE.BoxGeometry(0.3, 0.74, 0.2), 0x6a4a30, [0, 0.37, 0]), part(new THREE.BoxGeometry(0.42, 0.62, 0.26), 0xa02018, [0, 1.03, 0]), part(new THREE.BoxGeometry(0.45, 0.32, 0.29), 0xb4bac2, [0, 1.16, 0]),
      part(new THREE.BoxGeometry(0.2, 0.22, 0.2), 0xd9a57c, [0, 1.47, 0]), part(new THREE.SphereGeometry(0.145, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0xc2c8d0, [0, 1.53, 0]), part(new THREE.BoxGeometry(0.035, 0.11, 0.3), 0xc02a1c, [0, 1.71, 0]),
      part(new THREE.BoxGeometry(0.1, 0.56, 0.1), 0xd9a57c, [0.31, 1.5, 0.04], [0, 0, -0.55]), part(new THREE.BoxGeometry(0.1, 0.56, 0.1), 0xd9a57c, [-0.31, 1.5, 0.04], [0, 0, 0.55]),
    ]);
    const spots = [], cols = [], fill = low ? 0.34 : 0.56;
    [[15.4, 3.0], [17.0, 3.7], [18.6, 4.4], [20.2, 5.1]].forEach(([r, y], tier) => { const n = Math.floor((Math.PI * 2 * r) / 1.02);
      for (let i = 0; i < n; i++) { const phi = (i / n) * Math.PI * 2; let dg = Math.abs(phi - gapC); if (dg > Math.PI) dg = Math.PI * 2 - dg; if (dg < 0.33) continue; if (tier === 0 && (phi < 0.34 || phi > Math.PI * 2 - 0.34)) continue; if (rng() > fill) continue;
        const p = at(phi, r + (rng() - 0.5) * 0.3); spots.push([p.x, y, p.z, phi + Math.PI, 0.94 + rng() * 0.14]); cols.push(new THREE.Color().setHSL(0.02 + rng() * 0.05, 0.1 + rng() * 0.2, 0.72 + rng() * 0.26).getHex()); } });
    const inst = instanced(scene, fig, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.15 }), spots, { colors: cols, shadow: false });
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage); inst.frustumCulled = false;
    B.crowd = { inst, n: spots.length, baseY: Float32Array.from(spots, (s) => s[2 - 1]), phase: Float32Array.from(spots, () => rng() * 6.283), speed: Float32Array.from(spots, () => 7 + rng() * 5) };
  }
}

// ───────────────────────────────────────────────────────────────────────────── fires
function buildFires(R, ctx, B, vcMat) {
  const { scene } = ctx; const braz = [], torch = [], embers = [];
  const FY = { brazier: 1.2, torch: 2.35, campfire: 1.0 };
  for (const f of B.fires) {
    f.fy = f.y + FY[f.kind]; f.big = f.kind !== 'torch';
    if (f.kind === 'brazier') { braz.push([f.x, f.y, f.z, f.x * 1.7]); ctx.world.addCircle(f.x, f.z, 0.42, { top: f.y + 1.2, camera: false }); }
    else if (f.kind === 'torch') torch.push([f.x, f.y, f.z, 0]);
    embers.push([f.x, f.fy - 0.08, f.z, 0, f.big ? 1 : 0.45]);
    f.pos = new THREE.Vector3(f.x, f.fy + 0.12, f.z); f.seed = Math.random() * 100;
    f.emitter = ctx.fx.emitter({ pos: f.pos, rate: f.big ? 11 : 7, color: 0xffb450, color2: 0xff3a10, speed: 0.35, up: f.big ? 1.9 : 1.5, life: 0.75, size: f.big ? 0.5 : 0.3, size2: 0.05, drag: 0.5, radius: f.big ? 0.16 : 0.05 });
  }
  if (braz.length) { const g = merged([part(new THREE.CylinderGeometry(0.44, 0.24, 0.4, 10, 1, true), 0x3a3028, [0, 1.0, 0]), part(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 10), 0x2a2420, [0, 0.82, 0]), ...[0, 1, 2].map((i) => part(new THREE.CylinderGeometry(0.03, 0.035, 0.95, 5), 0x2a2420, [Math.cos(i * 2.094) * 0.27, 0.42, Math.sin(i * 2.094) * 0.27], [-Math.sin(i * 2.094) * 0.26, 0, Math.cos(i * 2.094) * 0.26]))]);
    instanced(scene, g, new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.7, roughness: 0.5, side: THREE.DoubleSide }), braz); }
  if (torch.length) { const g = merged([part(new THREE.CylinderGeometry(0.05, 0.065, 2.2, 6), 0x4a3420, [0, 1.1, 0]), part(new THREE.CylinderGeometry(0.12, 0.06, 0.24, 7), 0x2a2a2a, [0, 2.26, 0])]); instanced(scene, g, vcMat, torch); }
  { const em = new THREE.MeshBasicMaterial({ color: 0xff9a3a, toneMapped: false }); em.color.multiplyScalar(2.2); instanced(scene, new THREE.SphereGeometry(0.3, 8, 5), em, embers.map((e) => [e[0], e[1], e[2], 0, e[4], e[4] * 0.45, e[4]]), { shadow: false }); }
  // a pool of four real lights that hop to whichever fires are nearest the action
  B.lights = [];
  for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0xff9a48, 0, 17, 1.7); l.position.set(0, -50, 0); scene.add(l); B.lights.push({ l, fire: null, k: 0, want: null }); }
  B.fireT = 0;
}
/** Called from the region's update: reassign the pooled lights, flicker them, and rest distant emitters. */
export function updateFires(B, dt, focus, time) {
  B.fireT -= dt;
  if (B.fireT <= 0) {
    B.fireT = 0.35;
    for (const f of B.fires) { f.d = Math.hypot(f.x - focus.x, f.z - focus.z); f.emitter.opts.rate = f.d < 62 ? (f.big ? 11 : 7) : 0; f.taken = false; }
    const near = B.fires.slice().sort((a, b) => a.d - b.d).slice(0, B.lights.length);
    for (const s of B.lights) { if (s.fire && near.includes(s.fire)) s.fire.taken = true; else s.want = 'free'; }
    for (const s of B.lights) if (s.want === 'free') { s.want = near.find((f) => !f.taken) || null; if (s.want) s.want.taken = true; }
  }
  for (const s of B.lights) {
    if (s.want !== null && s.want !== s.fire) { s.k -= dt * 4; if (s.k <= 0) { s.k = 0; s.fire = s.want === 'free' ? null : s.want; s.want = null; if (s.fire) s.l.position.set(s.fire.x, s.fire.fy + 0.35, s.fire.z); } }
    else { s.want = null; if (s.fire && s.k < 1) s.k = Math.min(1, s.k + dt * 3); }
    const f = s.fire; s.l.intensity = f ? s.k * (f.big ? 46 : 30) * (0.84 + Math.sin(time * 11 + f.seed) * 0.08 + Math.sin(time * 23.7 + f.seed * 2) * 0.07) : 0;
  }
}
/** Crowd bob. excite 0..1.5 */
export function updateCrowd(B, time, excite) {
  const c = B.crowd; if (!c) return;
  const on = excite > 0.02; if (!on && !c.dirty) return;
  const arr = c.inst.instanceMatrix.array, amp = Math.min(1.2, excite) * 0.42;
  for (let i = 0; i < c.n; i++) { const s = Math.sin(time * c.speed[i] + c.phase[i]); arr[i * 16 + 13] = c.baseY[i] + (s > 0 ? s * amp : 0); }
  c.inst.instanceMatrix.needsUpdate = true; c.dirty = on;
}
