// Animated characters.
//  • RiggedVisual  — a skinned GLB (Mixamo-style) with clip mapping, external animation libraries,
//                    SkeletonUtils clone, crossfades, tint/outfit variants.
//  • ProcVisual    — a fully procedural articulated figure with procedural animation; used whenever
//                    a model is missing, so the game always runs.
// Both expose the same interface:  root, height, play(state, opts), update(dt, speed), setTint(),
// attach(kind), head (Object3D anchor), hand (Object3D anchor), dispose().
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { damp, clamp } from './util.js';
import { live } from './renderer.js';

/** Engine animation states. Region code may `visual.play()` any of these (or a raw clip name on rigged models). */
export const STATES = ['idle', 'walk', 'run', 'jump', 'fall', 'dodge', 'melee', 'shoot', 'aim', 'hit', 'death', 'talk', 'sit', 'wave', 'cheer', 'interact'];
const ONE_SHOT = { melee: 0.45, dodge: 0.55, hit: 0.32, death: 1.3, interact: 0.8, wave: 1.6, cheer: 1.6 };
const FUZZY = {
  idle: /(^|[^a-z])(idle|stand|breath)/i, walk: /walk/i, run: /run|jog|sprint/i, jump: /jump/i, fall: /fall/i, dodge: /roll|dodge|dash/i,
  melee: /punch|attack|slash|melee|swing|sword|kick|strike/i, shoot: /shoot|fire|gun|pistol|rifle/i, aim: /aim/i, hit: /hit|hurt|react|damage|impact/i,
  death: /death|die|dying|dead/i, talk: /talk|speak|convers/i, sit: /sit/i, wave: /wave|greet/i, cheer: /cheer|victory|clap|celebrat/i, interact: /interact|pick|use|button/i,
};
const FALLBACK = { walk: ['run', 'idle'], run: ['walk', 'idle'], jump: ['fall', 'idle'], fall: ['jump', 'idle'], dodge: ['jump', 'run', 'idle'], melee: ['shoot', 'idle'], shoot: ['aim', 'idle'], aim: ['shoot', 'idle'], hit: ['idle'], death: ['hit', 'idle'], talk: ['idle'], sit: ['idle'], wave: ['talk', 'idle'], cheer: ['wave', 'idle'], interact: ['idle'], idle: ['walk'] };

const normBone = (n) => n.replace(/^mixamorig[:_]?/i, '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

/**
 * Make a clip safe for an arbitrary same-topology skeleton: rename tracks to the target's bone names,
 * drop scale tracks and non-root translation, and strip horizontal root motion (the controller moves the body).
 */
export function retargetClip(clip, targetRoot, { inPlace = true, posture = false } = {}) {
  const map = new Map();
  targetRoot.traverse((o) => { if (o.isBone || o.type === 'Bone') map.set(normBone(o.name), o.name); });
  const tracks = [];
  for (const t of clip.tracks) {
    const dot = t.name.lastIndexOf('.'); const bone = t.name.slice(0, dot), prop = t.name.slice(dot + 1);
    const target = map.get(normBone(bone));
    if (!target) continue;
    if (prop === 'scale') continue;
    const isRoot = /hips|pelvis|root/i.test(bone);
    if (prop === 'position') {
      if (!isRoot) continue;
      const nt = t.clone(); nt.name = target + '.position';
      if (inPlace) { const v = nt.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } }
      tracks.push(nt); continue;
    }
    const nt = t.clone(); nt.name = target + '.' + prop; tracks.push(nt);
  }
  if (posture) straighten(tracks);
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}

/**
 * The shared human clips are authored with a slouch: the chest pitches forward about 16° and the head another 9°, so
 * in Idle, Talk, Walk and Run every character looked at the ground. Measure the clip's own forward lean of the head
 * (Hips·Torso·Chest·Neck·Head at three keyframes) and take most of it out again, part at the chest and part at the
 * head, by a fixed rotation about each bone's own side-to-side axis. Clips that are upright already are left alone.
 */
const _sq = new THREE.Quaternion(), _sq2 = new THREE.Quaternion(), _sv = new THREE.Vector3();
function straighten(tracks) {
  const by = {}; for (const t of tracks) if (t.name.endsWith('.quaternion')) by[t.name.slice(0, -11)] = t;
  const chain = ['Hips', 'Torso', 'Chest', 'Neck', 'Head'].map((n) => by[n]);
  if (chain.some((t) => !t || t.values.length < 4)) return;
  const leanAt = (f) => { _sq.identity(); for (const t of chain) { const n = t.values.length / 4, i = Math.min(n - 1, Math.round(f * (n - 1))) * 4; _sq.multiply(_sq2.fromArray(t.values, i)); } _sv.set(0, 1, 0).applyQuaternion(_sq); return Math.atan2(_sv.z, _sv.y); };
  const lean = Math.min(leanAt(0), leanAt(0.5), leanAt(1));
  const fix = Math.min(0.38, Math.max(0, lean - 0.07)); if (fix < 0.03) return;          // radians; leave about 4° of the pose's character
  const apply = (t, ang) => { const c = _sq2.set(Math.sin(-ang / 2), 0, 0, Math.cos(-ang / 2)).clone(), v = t.values; for (let i = 0; i < v.length; i += 4) { _sq.fromArray(v, i).multiply(c); _sq.toArray(v, i); } };
  apply(by.Chest, fix * 0.4); apply(by.Head, fix * 0.6);
}


// ---------------------------------------------------------------------------
// Look: every rigged character is rebuilt as ONE skinned mesh with one material (≈1 draw call instead of 13–19),
// with crease-aware smooth normals, per-surface PBR values chosen by material name, a sky-coloured rim light and
// a warm scatter on skin. Colours, roughness, metalness and glow travel as vertex attributes.

/** Shared look uniforms; the environment writes the rim colour whenever the sky changes. */
export const charLook = { rim: { value: new THREE.Color(0x6f8fc8) }, rimPower: { value: 2.6 } };

/** Surface class by material name → [roughness, metalness, crease angle°, skin amount]. */
function surfaceFor(name) {
  const n = name || '';
  if (/^Skin/i.test(n)) return [0.58, 0, 72, 1];
  if (/Eye(?!brow)/i.test(n)) return [0.12, 0, 60, 0];
  if (/Hair|Eyebrow|Moustache|Beard|Fur/i.test(n)) return [0.5, 0, 66, 0];
  if (/Gold|Earring/i.test(n)) return [0.3, 1, 40, 0];
  if (/Metal_Dark|Swat_Black/i.test(n)) return [0.4, 0.7, 36, 0];
  if (/Metal|Visor/i.test(n)) return [0.28, 0.9, 38, 0];
  if (/SciFi_Light_Accent/i.test(n)) return [0.42, 0.1, 40, 0];
  if (/SciFi_MainDark/i.test(n)) return [0.38, 0.45, 38, 0];
  if (/SciFi_Main/i.test(n)) return [0.5, 0.2, 40, 0];
  if (/SciFi_Light/i.test(n)) return [0.62, 0.03, 44, 0];
  if (/Swat/i.test(n)) return [0.55, 0.25, 40, 0];
  if (/^Main$/.test(n)) return [0.32, 0.25, 50, 0];                 // TALLY's shell: glossy ceramic
  if (/Black|Grey/i.test(n)) return [0.55, 0.3, 46, 0];
  if (/Brown|Leather|Belt/i.test(n)) return [0.62, 0.0, 52, 0];
  return [0.82, 0, 56, 0];                                          // cloth
}

/**
 * The source heads have eyes that are two flat dark patches. Give each a white, a narrower dark iris and a catch-light:
 * the patch is squeezed sideways and nudged forward, a pale ellipse is laid where it was, and a small bright dot sits on top.
 * Works in bind space from the patch's own shape, so it needs no per-model measurements. Returns the new vertex count.
 */
function paintEyes(mats, n, A) {
  const mi = mats.findIndex((m) => /^Eye$/i.test(m.name)); if (mi < 0) return n;
  const idx = []; for (let i = 0; i < n; i++) if (A.mid[i] === mi) idx.push(i);
  if (idx.length < 6 || idx.length > 400) return n;
  const P = (i) => new THREE.Vector3(A.pos[i * 3], A.pos[i * 3 + 1], A.pos[i * 3 + 2]);
  // split into left / right along the patch set's longest axis
  const box = new THREE.Box3(); for (const i of idx) box.expandByPoint(P(i)); const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  const ax = size.x >= size.y && size.x >= size.z ? 'x' : size.y >= size.z ? 'y' : 'z';
  const groups = [idx.filter((i) => P(i)[ax] < mid[ax]), idx.filter((i) => P(i)[ax] >= mid[ax])]; if (!groups[0].length || !groups[1].length) return n;
  const cen = groups.map((g) => { const c = new THREE.Vector3(); for (const i of g) c.add(P(i)); return c.multiplyScalar(1 / g.length); });
  const white = mats.length; mats.push({ name: 'EyeWhite', base: new THREE.Color(0.74, 0.72, 0.69), rough: 0.3, metal: 0, em: 0, skin: 0 });
  const spark = mats.length; mats.push({ name: 'EyeSpark', base: new THREE.Color(1, 1, 1), rough: 0.1, metal: 0, em: 1.2, skin: 0 });
  mats[mi].rough = 0.1;
  // facing: from the middle of the head's skin (same bone as the eyes) out through the point between the eyes
  const bone = A.si[idx[0] * 4], hc = new THREE.Vector3(); let hn = 0;
  for (let i = 0; i < n; i++) if (mats[A.mid[i]].skin && A.si[i * 4] === bone && A.sw[i * 4] > 0.6) { hc.x += A.pos[i * 3]; hc.y += A.pos[i * 3 + 1]; hc.z += A.pos[i * 3 + 2]; hn++; }
  if (hn < 12) return n; hc.multiplyScalar(1 / hn);
  const right = new THREE.Vector3().subVectors(cen[1], cen[0]).normalize(), fwd = new THREE.Vector3().addVectors(cen[0], cen[1]).multiplyScalar(0.5).sub(hc); fwd.addScaledVector(right, -fwd.dot(right)).normalize();
  // refine with the eye geometry itself: the patches are little boxes set into the face, so take the box faces that look outward
  { const acc = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(); for (let k = 0; k + 2 < idx.length; k += 3) { e1.subVectors(P(idx[k + 1]), P(idx[k])); e2.subVectors(P(idx[k + 2]), P(idx[k])); e1.cross(e2); const l = e1.length(); if (l > 0 && e1.dot(fwd) / l > 0.75) acc.add(e1); } if (acc.lengthSq() > 0) { fwd.copy(acc).normalize(); fwd.addScaledVector(right, -fwd.dot(right)).normalize(); } }
  const up = new THREE.Vector3().crossVectors(fwd, right).normalize(); let flip = false;
  const bi = mats.findIndex((m) => /Eyebrow/i.test(m.name));
  if (bi >= 0) { const bc = new THREE.Vector3(); let bn = 0; for (let i = 0; i < n; i++) if (A.mid[i] === bi) { bc.x += A.pos[i * 3]; bc.y += A.pos[i * 3 + 1]; bc.z += A.pos[i * 3 + 2]; bn++; } if (bn) { bc.multiplyScalar(1 / bn).sub(cen[0]).addScaledVector(cen[1], 0).sub(new THREE.Vector3().subVectors(cen[1], cen[0]).multiplyScalar(0.5)); if (bc.dot(up) < 0) { up.negate(); flip = true; } } }
  groups.forEach((g) => {
    const c = new THREE.Vector3(); for (const i of g) c.add(P(i)); c.multiplyScalar(1 / g.length);
    let hw = 0, hh = 0, zf = -Infinity; for (const i of g) { const d = P(i).sub(c); hw = Math.max(hw, Math.abs(d.dot(right))); hh = Math.max(hh, Math.abs(d.dot(up))); zf = Math.max(zf, d.dot(fwd)); }
    if (hw < 1e-9 || hh < 1e-9) return; const eps = Math.min(hw, hh) * 0.14;
    for (const i of g) { const d = P(i).sub(c), x = d.dot(right), y = d.dot(up), z = d.dot(fwd); const q = c.clone().addScaledVector(right, x * 0.56).addScaledVector(up, y * 0.96).addScaledVector(fwd, z + eps * 1.6); A.pos[i * 3] = q.x; A.pos[i * 3 + 1] = q.y; A.pos[i * 3 + 2] = q.z; A.pbr[i * 4] = 0.1; }
    const src = g[0];
    const put = (p, m) => { A.pos[n * 3] = p.x; A.pos[n * 3 + 1] = p.y; A.pos[n * 3 + 2] = p.z; const mm = mats[m]; A.colr[n * 3] = mm.base.r; A.colr[n * 3 + 1] = mm.base.g; A.colr[n * 3 + 2] = mm.base.b; A.pbr[n * 4] = mm.rough; A.pbr[n * 4 + 1] = 0; A.pbr[n * 4 + 2] = Math.min(1, mm.em / 4); A.pbr[n * 4 + 3] = 0; for (let j = 0; j < 4; j++) { A.si[n * 4 + j] = A.si[src * 4 + j]; A.sw[n * 4 + j] = A.sw[src * 4 + j]; } A.mid[n] = m; A.crease[n] = 0.5; n++; };
    const fan = (centre, rx, ry, seg, m) => { for (let k = 0; k < seg; k++) { const t0 = k / seg * Math.PI * 2, t1 = (k + 1) / seg * Math.PI * 2, p0 = centre.clone().addScaledVector(right, Math.cos(t0) * rx).addScaledVector(up, Math.sin(t0) * ry), p1 = centre.clone().addScaledVector(right, Math.cos(t1) * rx).addScaledVector(up, Math.sin(t1) * ry); put(centre, m); if (flip) { put(p1, m); put(p0, m); } else { put(p0, m); put(p1, m); } } };
    fan(c.clone().addScaledVector(fwd, zf + eps * 0.5), hw * 1.1, hh * 1.18, 10, white);
    fan(c.clone().addScaledVector(right, hw * 0.14).addScaledVector(up, hh * 0.42).addScaledVector(fwd, zf + eps * 2.6), hh * 0.2, hh * 0.2, 6, spark);
  });
  return n;
}

const _geoCache = new Map();
const _mA = new THREE.Matrix4(), _mB = new THREE.Matrix4(), _vA = new THREE.Vector3();
const sameMatrix = (a, b) => { for (let i = 0; i < 16; i++) if (Math.abs(a.elements[i] - b.elements[i]) > 1e-4) return false; return true; };

/**
 * Merge every mesh under `model` (skinned parts on one skeleton + rigid parts parented to its bones) into a single SkinnedMesh.
 * Returns {mesh, material} or null when the rig is not mergeable (textured creature, mismatched skeletons…), in which case the caller keeps the original meshes.
 */
function mergeRig(model, def, key) {
  const skinned = [], rigid = [];
  model.traverse((o) => { if (o.isSkinnedMesh) skinned.push(o); else if (o.isMesh) rigid.push(o); });
  if (!skinned.length) return null;
  const hide = def.hideMats || null;
  for (let i = rigid.length - 1; i >= 0; i--) if (rigid[i].material && rigid[i].material.transparent) rigid.splice(i, 1);      // glass (bubble helmets) stays a mesh of its own
  const all = [...skinned, ...rigid];
  for (const o of all) { const m = o.material; if (Array.isArray(m) || !m || m.map || m.transparent || !o.geometry.attributes.position) return null; }
  const master = skinned[0].skeleton, bind = skinned[0].bindMatrix, byObj = new Map(master.bones.map((b, i) => [b, i])), byName = new Map(master.bones.map((b, i) => [b.name, i]));
  const plan = [];
  for (const o of skinned) {
    if (!sameMatrix(o.bindMatrix, bind)) return null;
    const remap = o.skeleton.bones.map((b) => byObj.get(b) ?? byName.get(b.name)); if (remap.some((v) => v === undefined)) return null;
    if (hide && hide.test(o.name + '|' + (o.parent ? o.parent.name : '') + '|' + o.material.name)) continue;
    plan.push({ o, remap, xf: null, bone: -1 });
  }
  model.updateMatrixWorld(true);
  const bindInv = _mA.copy(bind).invert().clone();
  for (const o of rigid) {
    let b = o.parent; while (b && !b.isBone) b = b.parent; const bi = b ? byObj.get(b) : undefined; if (bi === undefined) return null;
    // vertex in bind space = bind⁻¹ · boneInverse⁻¹ · (bone⁻¹ · meshWorld) · v
    const rel = _mB.copy(b.matrixWorld).invert().multiply(o.matrixWorld).clone(), xf = bindInv.clone().multiply(_mA.copy(master.boneInverses[bi]).invert()).multiply(rel);
    plan.push({ o, remap: null, xf, bone: bi });
  }
  let geo = _geoCache.get(key);
  if (!geo) {
    let N = 0; for (const p of plan) { const g = p.o.geometry; N += g.index ? g.index.count : g.attributes.position.count; }
    const N0 = N; N += 240;                                   // head-room for the painted eyes
    const pos = new Float32Array(N * 3), fn = new Float32Array(N * 3), nor = new Float32Array(N * 3), colr = new Float32Array(N * 3), pbr = new Float32Array(N * 4), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), mid = new Uint8Array(N), crease = new Float32Array(N);
    const mats = []; let v = 0; const c = new THREE.Color();
    for (const p of plan) {
      const g = p.o.geometry, P = g.attributes.position, VC = p.remap ? null : g.attributes.color, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, idx = g.index, cnt = idx ? idx.count : P.count, m = p.o.material, id = mats.length;
      const surf = m.name ? surfaceFor(m.name) : [m.roughness ?? 0.8, m.metalness ?? 0, 50, 0]; let rough = surf[0], metal = surf[1], em = 0; c.copy(m.color);
      if (!m.name) { if (m.isMeshBasicMaterial) { em = 4; rough = 1; metal = 0; const mx = Math.max(c.r, c.g, c.b, 1); c.multiplyScalar(1 / mx); } else if (m.emissive && m.emissiveIntensity > 0 && (m.emissive.r + m.emissive.g + m.emissive.b) > 0) em = m.emissiveIntensity; }
      if (surf[3]) c.lerp(new THREE.Color().setRGB(c.r * 0.98, c.g * 0.98 + 0.012, c.b * 1.18 + 0.03), 0.6);       // pull raw orange skin toward a natural tone
      if (def.tints) for (const t of def.tints) if (t.match.test(m.name)) { if (t.color !== undefined) c.set(t.color); if (t.emissive !== undefined) em = (t.emissiveIntensity ?? 1); if (t.rough !== undefined) rough = t.rough; if (t.metal !== undefined) metal = t.metal; }
      mats.push({ name: m.name, base: c.clone(), rough, metal, em, skin: surf[3] });
      for (let i = 0; i < cnt; i++, v++) {
        const k = idx ? idx.getX(i) : i; _vA.fromBufferAttribute(P, k); if (p.xf) _vA.applyMatrix4(p.xf);
        pos[v * 3] = _vA.x; pos[v * 3 + 1] = _vA.y; pos[v * 3 + 2] = _vA.z;
        if (p.remap) { let ws = 0; for (let j = 0; j < 4; j++) { const w = SW.getComponent(k, j); si[v * 4 + j] = w > 0 ? p.remap[SI.getComponent(k, j)] : 0; sw[v * 4 + j] = w; ws += w; } if (ws > 0) for (let j = 0; j < 4; j++) sw[v * 4 + j] /= ws; else sw[v * 4] = 1; }
        else { si[v * 4] = p.bone; sw[v * 4] = 1; }
        if (VC) { colr[v * 3] = c.r * VC.getX(k); colr[v * 3 + 1] = c.g * VC.getY(k); colr[v * 3 + 2] = c.b * VC.getZ(k); } else { colr[v * 3] = c.r; colr[v * 3 + 1] = c.g; colr[v * 3 + 2] = c.b; } pbr[v * 4] = rough; pbr[v * 4 + 1] = metal; pbr[v * 4 + 2] = Math.min(1, em / 4); pbr[v * 4 + 3] = surf[3];
        mid[v] = id; crease[v] = Math.cos(surf[2] * Math.PI / 180);
      }
    }
    if (def.eyes !== false) v = paintEyes(mats, v, { pos, colr, pbr, si, sw, mid, crease });
    N = v;
    // face normals (area-weighted), then smooth across every vertex that shares a position unless the faces meet at a crease
    const bucket = new Map(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    let minY = Infinity, maxY = -Infinity; for (let i = 0; i < N; i++) { const y = pos[i * 3 + 1]; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    const q = 4000 / Math.max(1e-6, maxY - minY);           // quantise to ~1/4000 of the figure's height
    for (let t = 0; t < N; t += 3) {
      A.fromArray(pos, t * 3); B.fromArray(pos, t * 3 + 3); C.fromArray(pos, t * 3 + 6); e1.subVectors(B, A); e2.subVectors(C, A); e1.cross(e2);
      for (let j = 0; j < 3; j++) { const i = t + j; fn[i * 3] = e1.x; fn[i * 3 + 1] = e1.y; fn[i * 3 + 2] = e1.z; const kk = Math.round(pos[i * 3] * q) + '_' + Math.round(pos[i * 3 + 1] * q) + '_' + Math.round(pos[i * 3 + 2] * q); let b = bucket.get(kk); if (!b) bucket.set(kk, b = []); b.push(i); }
    }
    for (const b of bucket.values()) for (const i of b) {
      const ax = fn[i * 3], ay = fn[i * 3 + 1], az = fn[i * 3 + 2], al = Math.hypot(ax, ay, az) || 1; let x = 0, y = 0, z = 0;
      for (const j of b) { const bx = fn[j * 3], by = fn[j * 3 + 1], bz = fn[j * 3 + 2], bl = Math.hypot(bx, by, bz) || 1; if ((ax * bx + ay * by + az * bz) / (al * bl) >= Math.max(crease[i], crease[j])) { x += bx; y += by; z += bz; } }
      const l = Math.hypot(x, y, z) || 1; nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l;
    }
    let g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, N * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor.subarray(0, N * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(colr.subarray(0, N * 3), 3)); g.setAttribute('aPbr', new THREE.BufferAttribute(pbr.subarray(0, N * 4), 4));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si.subarray(0, N * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw.subarray(0, N * 4), 4)); g.setAttribute('aMat', new THREE.BufferAttribute(mid.subarray(0, N), 1));
    try { g = mergeVertices(g, 1e-5); } catch (_) { /* keep unindexed */ }
    g.userData.matIds = g.attributes.aMat.array.slice(); g.userData.mats = mats; g.deleteAttribute('aMat');
    g.userData.shared = true; g.computeBoundingSphere(); g.computeBoundingBox();
    _geoCache.set(key, geo = g);
  }
  const material = characterMaterial();
  const mesh = new THREE.SkinnedMesh(geo, material); mesh.name = 'body'; mesh.frustumCulled = false; mesh.receiveShadow = false;
  const parent = skinned[0].parent; for (const o of all) o.parent.remove(o);
  parent.add(mesh); mesh.bind(master, bind.clone());
  return { mesh, material };
}

/** PBR material that reads roughness / metalness / glow / skin from the aPbr vertex attribute and adds the rim light. */
export function characterMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1 });
  m.userData.base = new THREE.Color(1, 1, 1); m.customProgramCacheKey = () => 'vanished-char';
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = charLook.rim; sh.uniforms.uRimPower = charLook.rimPower;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aPbr; varying vec4 vPbr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = aPbr;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vPbr; uniform vec3 uRim; uniform float uRimPower;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= vPbr.x;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= vPbr.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vPbr.z * 4.0;')
      .replace('#include <opaque_fragment>', /* glsl */`
  { float ndv = saturate(dot(normalize(vViewPosition), normal));
    float rimK = pow(1.0 - ndv, uRimPower) * (0.35 + 0.65 * saturate(normal.y * 0.5 + 0.75));
    outgoingLight += uRim * rimK * (0.55 + 0.45 * diffuseColor.rgb);
    outgoingLight += diffuseColor.rgb * vec3(0.9, 0.28, 0.2) * vPbr.w * (pow(1.0 - ndv, 1.6) * 0.22 + 0.03); }   // light bleeding through skin at grazing angles
  #include <opaque_fragment>`);
  };
  return m;
}

let _blobGeo = null, _blobMat = null;
/** Soft contact shadow disc under a character; shown on the tiers that have no ambient occlusion (and instead of cast shadows on Low). */
function blobShadow(radius) {
  if (!_blobGeo) {
    _blobGeo = new THREE.PlaneGeometry(1, 1); _blobGeo.rotateX(-Math.PI / 2); _blobGeo.userData.shared = true;
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(cv); t.userData.shared = true;
    _blobMat = new THREE.MeshBasicMaterial({ map: t, color: 0x000000, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: false, toneMapped: false }); _blobMat.userData.shared = true;
  }
  const m = new THREE.Mesh(_blobGeo, _blobMat); m.scale.setScalar(radius * 2); m.position.y = 0.035; m.renderOrder = 2; m.name = 'blob'; m.castShadow = false; m.receiveShadow = false;
  return m;
}
/** Apply the live quality tier to a character root: who casts into the shadow map, who gets a blob. */
function applyCharQuality(visual, q) {
  const cast = q.charShadows !== false;
  visual.root.traverse((o) => { if ((o.isMesh || o.isSkinnedMesh) && o.name !== 'blob' && o.userData.cast !== false) o.castShadow = cast; });
  if (visual.blob) visual.blob.visible = !!q.blob;
}


// ---------------------------------------------------------------------------
// Realistic rigs (assets/models/cast_real, see assets/REAL-ASSETS.md). Two skeleton families: Rocketbox ("rb", bones in
// centimetres under a 0.01-scaled `rig` node) and MakeHuman ("mh", Mixamo names). Each family has its own clip library with
// the same 54 clip names as the low-poly library, so clip maps and raw clip names keep working. Region code keeps using the
// old bone names ('Head', 'HandR', 'LowerArmL', 'Chest' …): they are aliased here, and accessories authored for the big
// low-poly heads and the T-pose arms are re-fitted (see attachToBone).
const sides = (o, f) => { for (const s of ['L', 'R']) Object.assign(o, f(s)); return o; };
const RB_BONES = sides({ Hips: 'Bip01_Pelvis', Abdomen: 'Bip01_Spine', Torso: 'Bip01_Spine1', Chest: 'Bip01_Spine2', Neck: 'Bip01_Neck', Head: 'Bip01_Head' },
  (s) => ({ ['Shoulder' + s]: `Bip01_${s}_Clavicle`, ['UpperArm' + s]: `Bip01_${s}_UpperArm`, ['LowerArm' + s]: `Bip01_${s}_Forearm`, ['Hand' + s]: `Bip01_${s}_Hand`, ['UpperLeg' + s]: `Bip01_${s}_Thigh`, ['LowerLeg' + s]: `Bip01_${s}_Calf`, ['Foot' + s]: `Bip01_${s}_Foot` }));
const MH_BONES = sides({ Hips: 'mixamorigHips', Abdomen: 'mixamorigSpine', Torso: 'mixamorigSpine1', Chest: 'mixamorigSpine2', Neck: 'mixamorigNeck', Head: 'mixamorigHead' },
  (s) => { const S = s === 'L' ? 'Left' : 'Right'; return { ['Shoulder' + s]: `mixamorig${S}Shoulder`, ['UpperArm' + s]: `mixamorig${S}Arm`, ['LowerArm' + s]: `mixamorig${S}ForeArm`, ['Hand' + s]: `mixamorig${S}Hand`, ['UpperLeg' + s]: `mixamorig${S}UpLeg`, ['LowerLeg' + s]: `mixamorig${S}Leg`, ['Foot' + s]: `mixamorig${S}Foot` }; });
// fit: how an accessory authored for the low-poly rig is scaled / moved on this family, per (old) bone name. Head values are for
// a head 0.22 m tall from the head bone to the crown and are scaled to each character's own head.
export const REAL_FAMILIES = {
  rb: { bones: RB_BONES, still: /Eye|Jaw|Lip|Tongue|Mouth|Masseter|Caninus|Cheek|Eyebrow|Nose|Finger|Toe/,
        fit: { Head: { s: [0.66, 0.684, 0.76], off: [0, 0.023, 0.012] }, Neck: { s: [0.72, 0.8, 0.76], off: [0, 0.01, 0.01] }, Chest: { s: [0.9, 0.9, 0.9], off: [0, 0.03, 0.02] }, Hips: { s: [0.92, 0.92, 0.92], off: [0, 0.1, 0] }, ShoulderL: { s: [0.66, 0.66, 0.66], off: [0.13, 0.02, 0] }, ShoulderR: { s: [0.66, 0.66, 0.66], off: [-0.13, 0.02, 0] } } },
  mh: { bones: MH_BONES, still: /Hand(Index|Middle|Pinky|Ring|Thumb)/,
        fit: { Head: { s: [0.66, 0.684, 0.76], off: [0, 0.023, 0.034] }, Neck: { s: [0.72, 0.8, 0.76], off: [0, 0.01, 0.02] }, Chest: { s: [0.9, 0.9, 0.9], off: [0, 0.07, 0.03] }, Hips: { s: [0.92, 0.92, 0.92], off: [0, 0.13, 0] }, ShoulderL: { s: [0.66, 0.66, 0.66], off: [0.12, 0.02, 0] }, ShoulderR: { s: [0.66, 0.66, 0.66], off: [-0.12, 0.02, 0] } } },
};
for (const k in REAL_FAMILIES) { const f = REAL_FAMILIES[k]; f.canon = {}; for (const n in f.bones) f.canon[f.bones[n]] = n; }

/**
 * Prepare a family's clip library once: drop scale tracks and tracks that never move (fingers, face), and take the authored
 * slouch out of every clip (same rule as straighten() above, but measured on the posed skeleton, because these bones are not
 * axis-aligned at rest). The clips are shared by every character of the family. Returns Map(name → clip).
 */
function prepRealClips(lib, fam) {
  const scene = lib.scene, node = {}, rest = {}; scene.updateMatrixWorld(true);
  scene.traverse((o) => { node[o.name] = o; rest[o.name] = o.quaternion.clone(); });
  const head = node[fam.bones.Head], chest = node[fam.bones.Chest], out = new Map(), report = {};
  const hW = head ? head.getWorldQuaternion(new THREE.Quaternion()) : null, cW = chest ? chest.getWorldQuaternion(new THREE.Quaternion()) : null, hInv = hW ? hW.clone().invert() : null;
  const mixer = new THREE.AnimationMixer(scene), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v3 = new THREE.Vector3();
  for (const src of lib.animations || []) {
    const tracks = [];
    for (const t of src.tracks) {
      const dot = t.name.lastIndexOf('.'), bone = t.name.slice(0, dot), prop = t.name.slice(dot + 1);
      if (prop === 'scale' || !node[bone]) continue;
      if (prop === 'quaternion') {
        const a = t.values; let still = true; for (let i = 4; i < a.length && still; i++) if (Math.abs(a[i] - a[i % 4]) > 2e-4) still = false;
        if (still) { if (fam.still.test(bone)) continue; const r = rest[bone]; if (Math.abs(a[0] * r.x + a[1] * r.y + a[2] * r.z + a[3] * r.w) > 0.99999) continue; }
      }
      const nt = t.clone();
      // the controller moves the body: no horizontal root motion (same rule as retargetClip; the hips' parent keeps Y up in both families)
      if (prop === 'position') { const a = nt.values, x0 = a[0], z0 = a[2]; for (let i = 0; i < a.length; i += 3) { a[i] = x0; a[i + 2] = z0; } }
      tracks.push(nt);
    }
    const clip = new THREE.AnimationClip(src.name, src.duration, tracks);
    if (head && chest) {
      const by = {}; for (const t of tracks) if (t.name.endsWith('.quaternion')) by[t.name.slice(0, -11)] = t;
      const act = mixer.clipAction(clip); act.play();
      const leanAt = (f) => { act.time = f * clip.duration * 0.999; mixer.update(0); scene.updateMatrixWorld(true); head.getWorldQuaternion(q).multiply(hInv); v3.set(0, 1, 0).applyQuaternion(q); return Math.atan2(v3.z, v3.y); };
      const l0 = leanAt(0), l1 = leanAt(0.5), l2 = leanAt(1), lo = Math.min(l0, l1, l2);
      act.stop(); mixer.uncacheAction(clip);
      const fix = Math.min(0.38, Math.max(0, lo - 0.07));
      report[clip.name] = [+lo.toFixed(3), fix >= 0.03 ? +fix.toFixed(3) : 0];
      if (fix >= 0.03) {
        // rotate about the bone's own side-to-side axis (the axis that lies along world X at rest)
        const apply = (t, W, ang) => { if (!t) return; q2.set(Math.sin(-ang / 2), 0, 0, Math.cos(-ang / 2)); const c = W.clone().invert().multiply(q2).multiply(W), a = t.values; for (let i = 0; i < a.length; i += 4) { q.fromArray(a, i).multiply(c); q.toArray(a, i); } };
        const ht = by[fam.bones.Head], ct = by[fam.bones.Chest];
        if (ht && ct) { apply(ct, cW, fix * 0.4); apply(ht, hW, fix * 0.6); } else apply(ht || ct, ht ? hW : cW, fix);
      }
    }
    out.set(clip.name, clip);
  }
  mixer.stopAllAction(); for (const n in node) node[n].quaternion.copy(rest[n]);
  out.report = report;
  return out;
}

/** A realistic rig's material for one character instance: the file's own textures, plus the game's sky-coloured rim light. */
function realMaterial(src) {
  const m = src.clone(); m.name = src.name;
  if (m.transparent) { m.transparent = false; m.alphaTest = 0.34; m.depthWrite = true; }       // hair cards: cut-out sorts correctly against fog and particles
  m.customProgramCacheKey = () => 'vanished-real';
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = charLook.rim; sh.uniforms.uRimPower = charLook.rimPower;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim; uniform float uRimPower;')
      .replace('#include <opaque_fragment>', /* glsl */`
  { float ndv = saturate(dot(normalize(vViewPosition), normal));
    float rimK = pow(1.0 - ndv, uRimPower) * (0.35 + 0.65 * saturate(normal.y * 0.5 + 0.75));
    outgoingLight += uRim * rimK * (0.4 + 0.3 * diffuseColor.rgb); }
  #include <opaque_fragment>`);
  };
  return m;
}
const _aq = new THREE.Quaternion(), _av = new THREE.Vector3(), _av2 = new THREE.Vector3(), _box = new THREE.Box3();

// ---------------------------------------------------------------------------
export class RiggedVisual {
  /**
   * @param gltf  parsed gltf (cached original; this clones it)
   * @param def   {height=1.8, scale, clipMap:{state:'ClipName'}, extraClips:[AnimationClip], tint, tints:[{match:RegExp,color}], yaw (model faces +Z after this), timeScale:{state:n}}
   */
  constructor(gltf, def = {}) {
    this.kind = 'rigged'; this.def = def;
    if (def.realRig) { this._initReal(gltf, def); return; }
    this.root = new THREE.Group();
    this.model = SkeletonUtils.clone(gltf.scene);
    this.root.add(this.model);
    if (def.yaw) this.model.rotation.y = def.yaw;
    if (def.headGltf) this._swapHead(def.headGltf);
    if (def.hideHead) { const rm = []; this.model.traverse((o) => { if (o.isSkinnedMesh && (/head/i.test(o.name) || (o.parent && /head/i.test(o.parent.name)))) rm.push(o); }); rm.forEach((o) => o.parent.remove(o)); }
    // normalise height (measure in bind pose)
    this.model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(this.model); const h = Math.max(0.001, box.max.y - box.min.y);
    this.height = def.height ?? 1.8;
    const s = (this.height / h) * (def.scale ?? 1); this.model.scale.multiplyScalar(s);
    this.model.position.y = -box.min.y * s;
    if (def.accessories && def.merge !== false) { for (const a of def.accessories) { try { this.attachToBone(a.bone, a.make(), a); } catch (e) { console.warn('[characters] accessory failed', e); } } this._accDone = true; }
    this._mats = []; this.body = null;
    // one skinned mesh, one material (falls back to the original meshes for rigs that cannot be merged)
    let merged = null;
    if (def.merge !== false && def.model) { try { merged = mergeRig(this.model, def, [def.model, def.headFrom || '', def.hideHead ? 1 : 0, (def.tints || []).map((t) => [String(t.match), t.color, t.emissive, t.emissiveIntensity, t.rough, t.metal]), def.id || '', (def.accessories || []).length, String(def.hideMats || ''), def.eyes === false ? 0 : 1].join('|')); } catch (e) { console.warn('[characters] merge failed, keeping separate meshes:', def.id, e); merged = null; } }
    if (merged) { this.body = merged.mesh; merged.mesh.castShadow = true; this._mats.push(merged.material); this._merged = true; }
    else this.model.traverse((o) => {
      if (o.isMesh || o.isSkinnedMesh) {
        o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
        o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.userData.base = m.color ? m.color.clone() : null; m.userData.meshName = o.name; if (m.isMeshStandardMaterial && !m.map) { const sf = surfaceFor(m.name); m.roughness = sf[0]; m.metalness = sf[1]; } this._mats.push(m); });
      }
    });
    this.blob = blobShadow((def.radius ?? 0.42) * (this.height / 1.8) * 1.15); this.root.add(this.blob);
    this.root.userData.onQuality = (q) => applyCharQuality(this, q);
    this.head = new THREE.Object3D(); this.head.position.y = this.height * 1.02; this.root.add(this.head);
    this.hand = null; let headBone = null;
    this.model.traverse((o) => { if (o.isBone) { const n = normBone(o.name); if (n === 'righthand' || (!this.hand && /hand.*r$|r.*hand$/.test(n))) this.hand = o; if (n === 'head') headBone = o; } });
    this.headBone = headBone;
    this.mixer = new THREE.AnimationMixer(this.model);
    this.clips = {};
    const all = [...(gltf.animations || []), ...(def.extraClips || [])].map((c) => retargetClip(c, this.model, { inPlace: def.inPlace !== false, posture: !!def.anims && def.posture !== false }));
    this.clipNames = all.map((c) => c.name);
    const byName = new Map(all.map((c) => [c.name, c]));
    for (const st of STATES) {
      let clip = def.clipMap && def.clipMap[st] ? byName.get(def.clipMap[st]) : null;
      if (!clip) clip = all.find((c) => FUZZY[st].test(c.name)) || null;
      if (clip && clip.tracks.length) this.clips[st] = clip;
    }
    this._byName = byName;
    this.actions = {}; this.current = null; this.state = null; this._onDone = null;
    this.mixer.addEventListener('finished', (e) => { if (this.current === e.action && this._onDone) { const f = this._onDone; this._onDone = null; f(); } });
    if (def.tint !== undefined || (def.tints && !this._merged)) this.setTint(def.tint, this._merged ? undefined : def.tints);
    applyCharQuality(this, live.q);
    this.play('idle', { fade: 0 });
  }
  /** Replace this rig's *_Head part with the head from another character on the same skeleton. */
  _swapHead(gltf) {
    const isHead = (o) => /head/i.test(o.name) || (o.parent && /head/i.test(o.parent.name));
    const bones = {}; this.model.traverse((o) => { if (o.isBone) bones[o.name] = o; });
    const old = []; let parent = null;
    this.model.traverse((o) => { if (o.isSkinnedMesh && isHead(o)) { old.push(o); } });
    const donor = SkeletonUtils.clone(gltf.scene); donor.updateMatrixWorld(true); const add = [];
    donor.traverse((o) => { if (o.isSkinnedMesh && isHead(o)) add.push(o); });
    if (!add.length || !old.length) return;
    parent = old[0].parent && old[0].parent.isSkinnedMesh ? old[0].parent.parent : old[0].parent;
    if (/head/i.test(parent.name) && parent.parent) parent = parent.parent;
    for (const o of old) o.parent.remove(o);
    for (const m of add) {
      const mapped = m.skeleton.bones.map((b) => bones[b.name]);
      if (mapped.some((b) => !b)) continue;
      m.skeleton = new THREE.Skeleton(mapped, m.skeleton.boneInverses); m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1);
      parent.add(m);
    }
  }
  /** Build from a realistic rig (def.realRig = the rig's table entry with its family; def.realClips = the family's prepared clips). */
  _initReal(gltf, def) {
    const R = this.real = def.realRig, F = R.family;
    this.root = new THREE.Group(); this.model = SkeletonUtils.clone(gltf.scene); this.root.add(this.model);
    if (def.yaw) this.model.rotation.y = def.yaw;
    // The files are in metres with the feet at y = 0: scale the scene root only (never the rig / armature node inside it).
    this.height = def.height ?? R.h; const k = this._k = (this.height / R.h) * (def.scale ?? 1); this.model.scale.setScalar(k);
    this._mats = []; this.body = null; this._merged = false; this._bone = {};
    const meshes = []; this.model.traverse((o) => { if (o.isBone) this._bone[o.name] = o; else if (o.isSkinnedMesh) meshes.push(o); });
    const tint = R.tint !== undefined && R.tint !== null ? new THREE.Color(R.tint) : null;
    let master = null;
    for (const o of meshes) {
      o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
      const m = realMaterial(o.material); if (tint && (!R.tintMatch || R.tintMatch.test(m.name))) m.color.multiply(tint);
      m.userData.base = m.color.clone(); m.userData.meshName = o.name; o.material = m; this._mats.push(m);
      // garments that share one armature: one Skeleton (one bone texture) for all of them
      if (!master) master = o; else if (o.skeleton !== master.skeleton && o.skeleton.bones.length === master.skeleton.bones.length && o.skeleton.bones.every((b, i) => b === master.skeleton.bones[i]) && o.skeleton.boneInverses.every((bi, i) => sameMatrix(bi, master.skeleton.boneInverses[i]))) o.bind(master.skeleton, o.bindMatrix);
    }
    this.body = meshes[0] || null;
    // Culling: a skinned mesh has no usable bounds of its own (and these sit under scaled rig nodes), so give every part one
    // generous sphere round the whole figure (it covers lunges, rolls and a body lying down). Off-screen characters then cost nothing.
    // Brows, eyes and hair cards are too small to matter in the shadow map: they do not cast.
    this.root.updateMatrixWorld(true);
    for (const o of meshes) {
      const sc = o.getWorldScale(_av2).x || 1;
      o.boundingSphere = new THREE.Sphere(o.worldToLocal(_av.set(0, this.height * 0.5, 0)).clone(), this.height * 1.3 / sc); o.frustumCulled = true;
      if (/eyebrow|low-poly|_hair/.test(o.material.name)) o.userData.cast = false;
    }
    this.blob = blobShadow((def.radius ?? 0.42) * (this.height / 1.8) * 1.0); this.root.add(this.blob);
    this.root.userData.onQuality = (q) => applyCharQuality(this, q);
    this.head = new THREE.Object3D(); this.head.position.y = this.height * 1.02; this.root.add(this.head);
    this._alias = F.bones; this.headBone = this._bone[F.bones.Head] || null; this.hand = this._bone[F.bones.HandR] || null;
    this.root.updateMatrixWorld(true);
    this.headRest = this.headBone ? this.headBone.getWorldQuaternion(new THREE.Quaternion()) : null;
    // accessories go on in the rest pose, before any clip plays
    const accs = R.accessories || def.accessories || [];
    for (const a of accs) { try { this.attachToBone(a.bone, a.make(), a.real ? Object.assign({}, a, a.real) : a); } catch (e) { console.warn('[characters] accessory failed', def.id, e); } }      // an entry may carry `real: {pos, rot, scale, fit}` for these rigs
    this._accDone = true;
    this.mixer = new THREE.AnimationMixer(this.model);
    const byName = this._byName = def.realClips; this.clipNames = [...byName.keys()]; this.clips = {};
    for (const st of STATES) { const n = def.clipMap && def.clipMap[st], c = (n && byName.get(n)) || [...byName.values()].find((x) => FUZZY[st].test(x.name)) || null; if (c && c.tracks.length) this.clips[st] = c; }
    this.actions = {}; this.current = null; this.state = null; this._onDone = null;
    this.mixer.addEventListener('finished', (e) => { if (this.current === e.action && this._onDone) { const f = this._onDone; this._onDone = null; f(); } });
    if (def.tint !== undefined) this.setTint(def.tint);
    applyCharQuality(this, live.q);
    this.play('idle', { fade: 0 });
  }
  /**
   * Parent an object to a bone (name as GLTFLoader gives it, e.g. 'Head', 'HandR'); pos/scale are in metres of the finished character.
   * On the realistic rigs the same (low-poly) bone names work; the object is authored exactly as before: in character space with the
   * arms in a T-pose and for the big low-poly head. It is turned onto the rig's real rest arm and fitted to the real head / body
   * (pass `fit:false` to place it in true metres at the bone instead).
   */
  attachToBone(boneName, obj, { pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, fit } = {}) {
    let bone = boneName && boneName.isBone ? boneName : null;
    if (!bone && this.real) bone = this._bone[boneName] || this._bone[this._alias[boneName]] || null;
    else if (!bone) this.model.traverse((o) => { if (o.isBone && o.name === boneName) bone = o; });
    if (!bone || !obj) return null;
    const holder = new THREE.Group(); bone.add(holder);
    this.model.updateMatrixWorld(true); this.root.updateMatrixWorld(true);
    // cancel the bone's world rotation/scale so the accessory is authored in character space (Y up, Z forward)
    const q = bone.getWorldQuaternion(new THREE.Quaternion()), rq = this.root.getWorldQuaternion(new THREE.Quaternion());
    holder.quaternion.copy(q.invert().multiply(rq));
    const ws = bone.getWorldScale(new THREE.Vector3()); holder.scale.setScalar(1 / ws.x);
    if (this.real) {
      const R = this.real, F = R.family, canon = F.canon[bone.name] || '', k = this._k;
      // arms: these rigs rest in an A-pose; turn the accessory from the T-pose arm it was authored for onto the real one
      const arm = /^(Shoulder|UpperArm|LowerArm|Hand)([LR])$/.exec(canon);
      if (arm) {
        let a = bone, b = null; if (arm[1] === 'Hand') { b = bone; a = bone.parent; } else b = bone.children.find((c) => c.isBone && !/Twist|Roll/i.test(c.name));
        if (a && b && a.isBone) { const dir = b.getWorldPosition(_av).sub(a.getWorldPosition(_av2)).applyQuaternion(rq.clone().invert()).normalize(); if (dir.lengthSq() > 0.5) holder.quaternion.multiply(_aq.setFromUnitVectors(_av2.set(arm[2] === 'L' ? 1 : -1, 0, 0), dir)); }
      }
      const g = new THREE.Group(); holder.add(g); g.add(obj);
      const f = fit === false ? null : (R.fit && R.fit[canon]) || F.fit[canon] || null;
      if (f) { const hk = canon === 'Head' && R.top ? (R.top - R.head) / 0.22 : 1; g.scale.set(f.s[0] * hk * k, f.s[1] * hk * k, f.s[2] * hk * k); g.position.set(f.off[0] * hk * k, f.off[1] * hk * k, f.off[2] * hk * k); }
      else g.scale.setScalar(k);
    } else holder.add(obj);
    obj.position.set(pos[0], pos[1], pos[2]); obj.rotation.set(rot[0], rot[1], rot[2]); obj.scale.multiplyScalar(scale);
    // collars, bands and the like were hung just under the low-poly head bone (which sat at the base of the neck); a real head bone
    // is at the jaw, so anything whose middle was below the old chin drops to the real neck
    if (this.real && fit !== false && this.real.family.canon[bone.name] === 'Head') {
      const par = obj.parent; par.remove(obj); obj.updateMatrixWorld(true); const cy = _box.setFromObject(obj).getCenter(_av).y; par.add(obj);
      if (isFinite(cy) && cy < 0.06) obj.position.y += (0.064 + (cy - 0.06) * 2.06 - (0.684 * cy + 0.023)) / 0.684;
    }
    return holder;
  }
  _resolve(state) {
    if (this.clips[state]) return this.clips[state];
    if (this._byName.has(state)) return this._byName.get(state);
    for (const f of FALLBACK[state] || ['idle']) if (this.clips[f]) return this.clips[f];
    return this.clips.idle || this._byName.values().next().value || null;
  }
  has(state) { return !!this.clips[state] || this._byName.has(state); }
  play(state, { fade = 0.18, once, speed = 1, onDone = null, force = false } = {}) {
    if (state === this.state && !force) return;
    const clip = this._resolve(state); this.state = state; this._onDone = onDone;
    if (!clip) return;
    let a = this.actions[clip.name]; if (!a) a = this.actions[clip.name] = this.mixer.clipAction(clip);
    const isOnce = once ?? (state in ONE_SHOT);
    a.reset(); a.setLoop(isOnce ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = isOnce;
    a.timeScale = speed * ((this.def.timeScale && this.def.timeScale[state]) || 1);
    a.enabled = true; a.setEffectiveWeight(1);
    if (this.current && this.current !== a) a.crossFadeFrom(this.current, fade, false);
    a.play(); this.current = a;
  }
  /** Duration (s) the state will take on this rig, for timing hits. */
  duration(state) { const c = this._resolve(state); return c ? c.duration / (((this.def.timeScale && this.def.timeScale[state]) || 1)) : (ONE_SHOT[state] || 0.5); }
  update(dt, speed = 0) {
    if (this.current && (this.state === 'walk' || this.state === 'run')) {
      const ref = this.state === 'run' ? (this.def.runSpeed ?? 5.5) : (this.def.walkSpeed ?? 1.8);
      this.current.timeScale = clamp(speed / ref, 0.5, 1.6);
    }
    this.mixer.update(dt);
  }
  /** tint: colour multiplied into every material; tints: [{match:/name/i, color}] replace colour on matching material/mesh names. */
  setTint(tint, tints) {
    if (this._merged) {
      const m = this._mats[0]; m.color.setRGB(1, 1, 1); if (tint !== undefined && tint !== null) m.color.multiply(new THREE.Color(tint));
      if (tints && this.body) {        // repaint this instance's vertex colours (the cached geometry is shared, so work on a private copy)
        const src = this.body.geometry, g = src.clone(); g.userData = { mats: src.userData.mats, matIds: src.userData.matIds }; const col = g.attributes.color, pb = g.attributes.aPbr, ids = src.userData.matIds, c = new THREE.Color();
        for (let i = 0; i < col.count; i++) { const mm = src.userData.mats[ids[i]]; c.copy(mm.base); let em = mm.em, ro = mm.rough, me = mm.metal; for (const t of tints) if (t.match.test(mm.name)) { if (t.color !== undefined) c.set(t.color); if (t.emissive !== undefined) em = t.emissiveIntensity ?? 1; if (t.rough !== undefined) ro = t.rough; if (t.metal !== undefined) me = t.metal; } col.setXYZ(i, c.r, c.g, c.b); pb.setXYZ(i, ro, me, Math.min(1, em / 4)); }
        this.body.geometry = g; this._ownGeo = g;
      }
      return;
    }
    for (const m of this._mats) {
      if (!m.color || !m.userData.base) continue;
      m.color.copy(m.userData.base);
      if (tint !== undefined && tint !== null) m.color.multiply(new THREE.Color(tint));
      if (tints) for (const t of tints) if (t.match.test(m.name)) { if (t.color !== undefined) m.color.set(t.color); if (t.emissive !== undefined && m.emissive) { m.emissive.set(t.emissive); m.emissiveIntensity = t.emissiveIntensity ?? 1; m.userData.em = m.emissive.clone(); m.userData.emI = m.emissiveIntensity; } if (t.rough !== undefined) m.roughness = t.rough; if (t.metal !== undefined) m.metalness = t.metal; }
      m.needsUpdate = true;
    }
  }
  flash(color = 0xffffff, amount = 0.6) { for (const m of this._mats) if (m.emissive) { if (m.userData.em === undefined) { m.userData.em = m.emissive.clone(); m.userData.emI = m.emissiveIntensity; } m.emissive.set(color); m.emissiveIntensity = amount; } this._flash = 0.12; }
  tickFlash(dt) { if (this._flash > 0) { this._flash -= dt; if (this._flash <= 0) for (const m of this._mats) if (m.emissive && m.userData.em) { m.emissive.copy(m.userData.em); m.emissiveIntensity = m.userData.emI; } } }
  /** Put a prop in the right hand. Props are authored pointing +Z; in the T-pose the right arm points −X, so they are turned to lie along it. */
  attach(obj) { if (!obj) return obj; if (!this.hand || !this.attachToBone(this.hand, obj, { rot: [0, -Math.PI / 2, 0], pos: [-0.04, 0, 0.02] })) { obj.position.set(-0.25, this.height * 0.55, 0.2); this.root.add(obj); } return obj; }
  dispose() { this.mixer.stopAllAction(); this._mats.forEach((m) => m.dispose()); if (this._ownGeo) this._ownGeo.dispose(); }
}

// ---------------------------------------------------------------------------
// Procedural figure.
const SKIN = [0xf1c9a5, 0xd9a57c, 0x8d5a3b, 0x5c3a25, 0xe8b894];
const stdMat = (color, rough = 0.75, metal = 0.0, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra));

/**
 * look: {
 *   kind: 'crew' | 'roman' | 'airman' | 'colonist' | 'explorer' | 'pilot37' | 'chimp' | 'guardian' | 'townsfolk',
 *   suit, trim, accent, skin, hair   (hex colours)
 *   hairStyle: 'short' | 'bun' | 'bald' | 'long' | 'curly',  beard: bool, moustache: bool, glasses: bool,
 *   hat: 'none' | 'cap' | 'crest' | 'pith' | 'flight' | 'bubble' | 'colonial' | 'bonnet' | 'fedora',
 *   cape: hex | null, skirt: bool, build: 0.9..1.15 (shoulder width), scale
 * }
 */
export class ProcVisual {
  constructor(look = {}, def = {}) {
    this.kind = 'proc'; this.look = look; this.def = def;
    this.height = (def.height ?? 1.8); const S = this.height / 1.8;
    this.root = new THREE.Group();
    this.body = new THREE.Group(); this.body.scale.setScalar(S); this.root.add(this.body);
    this._mats = []; this.j = {}; this.state = 'idle'; this.t = 0; this.phase = Math.random() * 6; this.pose = {}; this.cur = {}; this._onDone = null; this._flash = 0;
    this._build(look);
    this.head = new THREE.Object3D(); this.head.position.y = this.height * 1.04; this.root.add(this.head);
    this.blob = blobShadow(0.42 * S * 1.15); this.root.add(this.blob);
    this.root.userData.onQuality = (q) => applyCharQuality(this, q); applyCharQuality(this, live.q);
    this._applyPose(this._poseFor('idle', 0), 1, 1);
  }
  _m(color, rough, metal, extra) { const m = stdMat(color, rough, metal, extra); m.userData.base = m.color.clone(); this._mats.push(m); return m; }
  _mesh(geo, mat, parent, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; }
  _build(L) {
    const kind = L.kind || 'crew';
    const suit = this._m(L.suit ?? 0xd8dde3, kind === 'roman' ? 0.4 : 0.78, kind === 'roman' ? 0.75 : 0.02);
    const trim = this._m(L.trim ?? 0x2b3440, 0.5, 0.3);
    const accent = this._m(L.accent ?? 0xff7a2a, 0.6, 0.1);
    const skin = this._m(L.skin ?? SKIN[0], 0.62, 0);
    const hair = this._m(L.hair ?? 0x2a1c14, 0.85, 0);
    const dark = this._m(0x15181c, 0.6, 0.2);
    const w = L.build ?? 1;
    const hips = this.j.hips = new THREE.Group(); hips.position.y = 0.94; this.body.add(hips);
    // pelvis + torso
    this._mesh(new THREE.CapsuleGeometry(0.155 * w, 0.1, 4, 10), kind === 'roman' ? accent : suit, hips, 0, 0, 0).rotation.z = Math.PI / 2;
    const spine = this.j.spine = new THREE.Group(); spine.position.y = 0.08; hips.add(spine);
    const torso = this._mesh(new THREE.CapsuleGeometry(0.185 * w, 0.3, 6, 12), suit, spine, 0, 0.27, 0); torso.scale.z = 0.72;
    this._mesh(new THREE.CylinderGeometry(0.19 * w, 0.19 * w, 0.06, 14), trim, spine, 0, 0.03, 0).scale.z = 0.74; // belt
    if (kind === 'crew') {
      this._mesh(new THREE.BoxGeometry(0.26, 0.32, 0.1), trim, spine, 0, 0.3, -0.17);                 // life-support pack
      this._mesh(new THREE.BoxGeometry(0.12, 0.07, 0.02), accent, spine, 0.07 * w, 0.36, 0.142);      // chest patch
      this._mesh(new THREE.TorusGeometry(0.1, 0.022, 8, 18), trim, spine, 0, 0.51, 0).rotation.x = Math.PI / 2; // collar ring
      const stripe = this._mesh(new THREE.BoxGeometry(0.03, 0.3, 0.02), accent, spine, -0.1 * w, 0.28, 0.135); stripe.rotation.z = 0.05;
    } else if (kind === 'roman') {
      for (let i = 0; i < 4; i++) this._mesh(new THREE.TorusGeometry(0.175 * w - i * 0.004, 0.026, 6, 16), suit, spine, 0, 0.12 + i * 0.085, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.2; this._mesh(new THREE.BoxGeometry(0.05, 0.2, 0.012), accent, hips, Math.sin(a) * 0.17, -0.16, Math.cos(a) * 0.13).rotation.y = a; }
    } else if (kind === 'airman' || kind === 'pilot37') {
      this._mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 16), accent, spine, 0, 0.5, 0).rotation.x = Math.PI / 2; // fleece collar / scarf
      if (kind === 'airman') { const v = this._mesh(new THREE.CapsuleGeometry(0.19 * w, 0.14, 4, 10), accent, spine, 0, 0.32, 0.02); v.scale.z = 0.7; v.scale.x = 0.8; }
    } else if (kind === 'explorer') {
      this._mesh(new THREE.BoxGeometry(0.08, 0.09, 0.03), trim, spine, 0.09, 0.3, 0.135); this._mesh(new THREE.BoxGeometry(0.08, 0.09, 0.03), trim, spine, -0.09, 0.3, 0.135);
      const strap = this._mesh(new THREE.BoxGeometry(0.04, 0.5, 0.02), dark, spine, 0, 0.27, 0.14); strap.rotation.z = 0.7;
    } else if (kind === 'colonist' || kind === 'townsfolk') {
      this._mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.05, 14), this._m(0xe9e2d0, 0.9, 0), spine, 0, 0.49, 0); // collar
    } else if (kind === 'guardian') {
      suit.emissive = new THREE.Color(L.accent ?? 0x35ffd0); suit.emissiveIntensity = 0.25;
      this._mesh(new THREE.OctahedronGeometry(0.09), this._m(L.accent ?? 0x35ffd0, 0.2, 0, { emissive: L.accent ?? 0x35ffd0, emissiveIntensity: 2.2 }), spine, 0, 0.3, 0.14);
    } else if (kind === 'chimp') {
      this._mesh(new THREE.BoxGeometry(0.24, 0.26, 0.12), trim, spine, 0, 0.28, -0.16);
      this._mesh(new THREE.BoxGeometry(0.1, 0.06, 0.02), accent, spine, 0, 0.36, 0.142);
    }
    if (L.skirt) { const sk = this._mesh(new THREE.CylinderGeometry(0.17 * w, 0.34, 0.78, 16, 1, true), suit, hips, 0, -0.42, 0); sk.material.side = THREE.DoubleSide; this.j.skirt = sk; }
    if (L.cape !== undefined && L.cape !== null) {
      const cm = this._m(L.cape, 0.85, 0); cm.side = THREE.DoubleSide;
      const cape = this.j.cape = new THREE.Group(); cape.position.set(0, 0.5, -0.13); spine.add(cape);
      const g = new THREE.PlaneGeometry(0.46, 0.95, 4, 6); g.translate(0, -0.475, 0); this._mesh(g, cm, cape);
    }
    // head
    const neck = this.j.neck = new THREE.Group(); neck.position.y = 0.54; spine.add(neck);
    this._mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 10), skin, neck, 0, 0.02, 0);
    const head = this.j.head = new THREE.Group(); head.position.y = 0.16; neck.add(head);
    const skull = this._mesh(new THREE.SphereGeometry(0.118, 18, 14), skin, head); skull.scale.set(0.92, 1.06, 1);
    if (kind === 'chimp') { skull.material = this._m(0x3a2a20, 0.9, 0); const mz = this._mesh(new THREE.SphereGeometry(0.075, 12, 10), this._m(0xc79a7a, 0.7, 0), head, 0, -0.035, 0.075); mz.scale.set(1, 0.8, 0.8); for (const sx of [-1, 1]) this._mesh(new THREE.SphereGeometry(0.04, 8, 8), this._m(0xc79a7a, 0.7, 0), head, sx * 0.12, 0.01, 0); }
    if (kind === 'guardian') { skull.material = suit; }
    const eyeM = kind === 'guardian' ? this._m(L.accent ?? 0x35ffd0, 0.2, 0, { emissive: L.accent ?? 0x35ffd0, emissiveIntensity: 3 }) : dark;
    for (const sx of [-1, 1]) this._mesh(new THREE.SphereGeometry(kind === 'guardian' ? 0.022 : 0.014, 8, 6), eyeM, head, sx * 0.042, 0.015, 0.105);
    if (kind !== 'guardian' && kind !== 'chimp') {
      this._mesh(new THREE.SphereGeometry(0.018, 8, 6), skin, head, 0, -0.012, 0.118); // nose
      for (const sx of [-1, 1]) this._mesh(new THREE.BoxGeometry(0.04, 0.008, 0.01), hair, head, sx * 0.043, 0.042, 0.108); // brows
      const hs = L.hairStyle ?? 'short';
      if (hs !== 'bald') { const cap = this._mesh(new THREE.SphereGeometry(0.124, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, head, 0, 0.012, -0.008); cap.scale.set(0.96, 1.08, 1.04); cap.rotation.x = -0.18; }
      if (hs === 'bun') this._mesh(new THREE.SphereGeometry(0.055, 10, 8), hair, head, 0, 0.07, -0.12);
      if (hs === 'long') { const b = this._mesh(new THREE.CapsuleGeometry(0.1, 0.14, 4, 10), hair, head, 0, -0.07, -0.05); b.scale.z = 0.6; }
      if (hs === 'curly') for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; this._mesh(new THREE.SphereGeometry(0.05, 8, 6), hair, head, Math.cos(a) * 0.085, 0.07 + (i % 2) * 0.03, Math.sin(a) * 0.085 - 0.01); }
      if (L.beard) { const b = this._mesh(new THREE.SphereGeometry(0.09, 12, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), hair, head, 0, -0.03, 0.03); b.scale.set(1, 1.15, 1.05); }
      if (L.moustache) this._mesh(new THREE.CapsuleGeometry(0.012, 0.05, 3, 6), hair, head, 0, -0.04, 0.112).rotation.z = Math.PI / 2;
      if (L.glasses) for (const sx of [-1, 1]) this._mesh(new THREE.TorusGeometry(0.026, 0.005, 6, 14), dark, head, sx * 0.043, 0.015, 0.112);
    }
    const hat = L.hat ?? 'none';
    if (hat === 'cap') { this._mesh(new THREE.SphereGeometry(0.128, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), accent, head, 0, 0.03, 0); const br = this._mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 14, 1, false, 0, Math.PI), accent, head, 0, 0.065, 0.09); br.rotation.y = -Math.PI / 2; }
    if (hat === 'crest') { const hm = this._m(0xb9a15a, 0.35, 0.9); this._mesh(new THREE.SphereGeometry(0.135, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hm, head, 0, 0.01, 0); for (const sx of [-1, 1]) this._mesh(new THREE.BoxGeometry(0.02, 0.12, 0.07), hm, head, sx * 0.118, -0.05, 0.03); const cr = this._mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16, 1, false, 0, Math.PI), this._m(L.cape ?? 0xa01818, 0.9, 0), head, 0, 0.12, 0); cr.rotation.set(0, 0, Math.PI / 2); cr.rotation.y = Math.PI / 2; cr.scale.set(1, 1, 0.8); }
    if (hat === 'pith' || hat === 'fedora') { const hm = this._m(hat === 'pith' ? 0xcbb98a : 0x5a4632, 0.9, 0); this._mesh(new THREE.SphereGeometry(0.13, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, head, 0, 0.04, 0).scale.y = hat === 'pith' ? 1.05 : 0.85; this._mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.014, 20), hm, head, 0, 0.045, 0); }
    if (hat === 'flight') { const hm = this._m(0x5a3d26, 0.8, 0); this._mesh(new THREE.SphereGeometry(0.128, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hm, head, 0, 0.012, -0.012).rotation.x = -0.2; for (const sx of [-1, 1]) this._mesh(new THREE.SphereGeometry(0.045, 8, 8), hm, head, sx * 0.112, -0.03, 0); for (const sx of [-1, 1]) this._mesh(new THREE.TorusGeometry(0.03, 0.009, 6, 14), this._m(0xcfd6dc, 0.3, 0.8), head, sx * 0.043, 0.085, 0.085).rotation.x = -0.6; }
    if (hat === 'colonial') { const hm = this._m(0x2a241e, 0.9, 0); this._mesh(new THREE.CylinderGeometry(0.085, 0.12, 0.15, 14), hm, head, 0, 0.14, 0); this._mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.014, 20), hm, head, 0, 0.07, 0); }
    if (hat === 'bonnet') { const hm = this._m(0xeee6d6, 0.95, 0); const b = this._mesh(new THREE.SphereGeometry(0.135, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.7), hm, head, 0, 0.012, -0.025); b.rotation.x = -0.5; }
    if (hat === 'bubble') { this._mesh(new THREE.SphereGeometry(0.19, 20, 16), new THREE.MeshPhysicalMaterial({ color: 0xcfefff, roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: 0.22, depthWrite: false }), head, 0, 0.02, 0).castShadow = false; this._mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 18), trim, head, 0, -0.12, 0).rotation.x = Math.PI / 2; }
    // limbs
    const armM = (kind === 'roman') ? skin : suit, legM = (kind === 'roman') ? skin : (L.legs !== undefined ? this._m(L.legs, 0.8, 0) : suit);
    const mkArm = (sx) => {
      const sh = new THREE.Group(); sh.position.set(sx * 0.235 * w, 0.46, 0); spine.add(sh);
      this._mesh(new THREE.SphereGeometry(0.075, 10, 8), kind === 'roman' ? suit : armM, sh);
      this._mesh(new THREE.CapsuleGeometry(0.055, 0.2, 4, 8), armM, sh, 0, -0.15, 0);
      const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
      this._mesh(new THREE.CapsuleGeometry(0.048, 0.2, 4, 8), armM, el, 0, -0.13, 0);
      this._mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 10), trim, el, 0, -0.22, 0);
      const hand = new THREE.Group(); hand.position.y = -0.29; el.add(hand);
      this._mesh(new THREE.SphereGeometry(0.05, 8, 8), kind === 'crew' || kind === 'chimp' ? trim : skin, hand);
      return { sh, el, hand };
    };
    const mkLeg = (sx) => {
      const hp = new THREE.Group(); hp.position.set(sx * 0.095 * w, -0.04, 0); hips.add(hp);
      this._mesh(new THREE.CapsuleGeometry(0.075, 0.28, 4, 8), legM, hp, 0, -0.2, 0);
      const kn = new THREE.Group(); kn.position.y = -0.43; hp.add(kn);
      this._mesh(new THREE.CapsuleGeometry(0.06, 0.28, 4, 8), legM, kn, 0, -0.2, 0);
      const boot = this._mesh(new THREE.BoxGeometry(0.11, 0.1, 0.24), trim, kn, 0, -0.44, 0.04);
      boot.geometry.translate(0, 0, 0);
      return { hp, kn };
    };
    this.j.aL = mkArm(-1); this.j.aR = mkArm(1); this.j.lL = mkLeg(-1); this.j.lR = mkLeg(1);
    this.hand = this.j.aR.hand;
    if (kind === 'chimp') { this.j.aL.sh.scale.y = this.j.aR.sh.scale.y = 1.25; this.j.lL.hp.scale.y = this.j.lR.hp.scale.y = 0.8; hips.position.y = 0.78; }
    this._hipsY = hips.position.y;
  }

  has() { return true; }
  duration(state) { return ONE_SHOT[state] || 0.5; }
  play(state, { onDone = null, force = false, speed = 1 } = {}) {
    if (state === this.state && !force) return;
    this.state = STATES.includes(state) ? state : 'idle'; this.t = 0; this._onDone = onDone; this._speed = speed;
  }
  _poseFor(state, t, speed = 0) {
    // angles: positive = forward. sh/hip = [forward, outward]
    const p = { hipsY: 0, lean: 0, twist: 0, roll: 0, pitch: 0, headX: 0, headY: 0, lSh: [0.05, 0.1], rSh: [0.05, 0.1], lEl: 0.2, rEl: 0.2, lHip: 0, rHip: 0, lKn: 0, rKn: 0 };
    const ph = this.phase, br = Math.sin(this.clock * 1.6) * 0.02;
    switch (state) {
      case 'walk': case 'run': {
        const run = state === 'run', A = run ? 0.95 : 0.5, s = Math.sin(ph), c = Math.cos(ph);
        p.lHip = s * A; p.rHip = -s * A; p.lKn = Math.max(0, -c) * (run ? 1.5 : 0.8) + 0.08; p.rKn = Math.max(0, c) * (run ? 1.5 : 0.8) + 0.08;
        p.lSh = [-s * A * 0.8, 0.08]; p.rSh = [s * A * 0.8, 0.08]; p.lEl = p.rEl = run ? 1.25 : 0.35;
        p.hipsY = -Math.abs(c) * (run ? 0.05 : 0.02) - (run ? 0.03 : 0); p.lean = run ? 0.22 : 0.05; p.twist = s * 0.12; break;
      }
      case 'jump': p.lSh = [0.6, 0.5]; p.rSh = [0.6, 0.5]; p.lEl = p.rEl = 0.7; p.lHip = 0.7; p.rHip = 0.25; p.lKn = 1.1; p.rKn = 0.6; p.lean = 0.1; break;
      case 'fall': p.lSh = [0.2, 1.1]; p.rSh = [0.2, 1.1]; p.lEl = p.rEl = 0.4; p.lHip = 0.3; p.rHip = 0.1; p.lKn = 0.5; p.rKn = 0.3; break;
      case 'dodge': { const k = clamp(t / ONE_SHOT.dodge, 0, 1); p.roll = k * Math.PI * 2; p.hipsY = -0.45 * Math.sin(k * Math.PI); p.lHip = p.rHip = 1.6; p.lKn = p.rKn = 1.9; p.lSh = [1.2, 0.2]; p.rSh = [1.2, 0.2]; p.lEl = p.rEl = 1.6; p.lean = 0.5; break; }
      case 'melee': { const k = clamp(t / ONE_SHOT.melee, 0, 1); const sw = k < 0.3 ? -k / 0.3 : -1 + (k - 0.3) / 0.35 * 2.6; const s = clamp(sw, -1, 1.6);
        p.rSh = [0.9 + s * 0.9, 0.5 - s * 0.5]; p.rEl = 0.5 - Math.min(0.4, s * 0.3); p.twist = -s * 0.55; p.lSh = [-0.3, 0.3]; p.lEl = 0.9; p.lean = 0.12 + Math.max(0, s) * 0.12; p.lHip = 0.3; p.rHip = -0.25; p.lKn = 0.3; p.rKn = 0.15; break; }
      case 'shoot': case 'aim': { const kick = state === 'shoot' ? Math.max(0, 1 - t * 9) * 0.25 : 0; p.rSh = [1.5 + kick, 0.02]; p.rEl = 0.06; p.lSh = [1.25, -0.42]; p.lEl = 0.75; p.twist = -0.12; p.lHip = 0.14; p.rHip = -0.12; p.lKn = 0.12; break; }
      case 'hit': { const k = Math.sin(clamp(t / ONE_SHOT.hit, 0, 1) * Math.PI); p.lean = -0.4 * k; p.lSh = [-0.3, 0.8 * k]; p.rSh = [-0.3, 0.8 * k]; p.headX = -0.3 * k; p.lKn = p.rKn = 0.2 * k; break; }
      case 'death': { const k = clamp(t / 0.8, 0, 1), e = k * k * (3 - 2 * k); p.pitch = -e * (Math.PI / 2 - 0.05); p.hipsY = -e * 0.78; p.lSh = [-0.2, 1.2 * e]; p.rSh = [0.1, 1.0 * e]; p.lKn = 0.3 * e; p.rHip = 0.2 * e; p.headX = -0.2 * e; break; }
      case 'talk': { const g = Math.sin(this.clock * 3.1), g2 = Math.sin(this.clock * 2.3 + 1); p.rSh = [0.55 + g * 0.15, 0.15]; p.rEl = 1.2 + g2 * 0.3; p.lSh = [0.1, 0.12]; p.lEl = 0.4; p.headY = g2 * 0.12; p.headX = g * 0.05; break; }
      case 'sit': p.hipsY = -0.42; p.lHip = p.rHip = 1.5; p.lKn = p.rKn = 1.5; p.lSh = [0.5, 0.1]; p.rSh = [0.5, 0.1]; p.lEl = p.rEl = 0.6; break;
      case 'wave': { const g = Math.sin(this.clock * 9); p.rSh = [0.1, 2.5]; p.rEl = 0.6 + g * 0.4; p.headY = 0.1; break; }
      case 'cheer': { const g = Math.sin(this.clock * 8); p.rSh = [0.2, 2.7 + g * 0.1]; p.lSh = [0.2, 2.7 - g * 0.1]; p.lEl = p.rEl = 0.3; p.hipsY = Math.abs(g) * 0.05; break; }
      case 'interact': { const k = Math.sin(clamp(t / ONE_SHOT.interact, 0, 1) * Math.PI); p.rSh = [1.1 * k, 0.05]; p.rEl = 0.5 * k; p.lean = 0.25 * k; break; }
      default: p.lSh = [0.04 + br, 0.1]; p.rSh = [0.04 - br, 0.1]; p.hipsY = br * 0.3; p.headY = Math.sin(this.clock * 0.5) * 0.15; break;
    }
    return p;
  }
  _applyPose(p, k, kFast) {
    const c = this.cur;
    const mix = (key, v, kk = k) => { c[key] = c[key] === undefined ? v : c[key] + (v - c[key]) * kk; return c[key]; };
    const j = this.j;
    j.hips.position.y = this._hipsY + mix('hipsY', p.hipsY);
    // roll (dodge) is applied directly, not damped, so the tumble completes
    j.hips.rotation.x = mix('pitch', p.pitch) + p.roll;
    j.spine.rotation.x = mix('lean', p.lean); j.spine.rotation.y = mix('twist', p.twist, kFast);
    j.head.rotation.x = mix('headX', p.headX); j.head.rotation.y = mix('headY', p.headY);
    j.aL.sh.rotation.x = -mix('lShF', p.lSh[0], kFast); j.aL.sh.rotation.z = -mix('lShO', p.lSh[1], kFast);
    j.aR.sh.rotation.x = -mix('rShF', p.rSh[0], kFast); j.aR.sh.rotation.z = mix('rShO', p.rSh[1], kFast);
    j.aL.el.rotation.x = -mix('lEl', p.lEl, kFast); j.aR.el.rotation.x = -mix('rEl', p.rEl, kFast);
    j.lL.hp.rotation.x = -mix('lHip', p.lHip, kFast); j.lR.hp.rotation.x = -mix('rHip', p.rHip, kFast);
    j.lL.kn.rotation.x = mix('lKn', p.lKn, kFast); j.lR.kn.rotation.x = mix('rKn', p.rKn, kFast);
    if (j.cape) j.cape.rotation.x = mix('cape', 0.12 + Math.abs(p.lHip) * 0.5 + p.lean * 0.6);
  }
  update(dt, speed = 0) {
    this.clock = (this.clock || 0) + dt; this.t += dt * (this._speed || 1);
    if (this.state === 'walk' || this.state === 'run') this.phase += dt * (this.state === 'run' ? 2.3 + speed * 1.5 : 2.5 + speed * 2.6);
    const dur = ONE_SHOT[this.state];
    if (dur && this.t >= dur && this._onDone) { const f = this._onDone; this._onDone = null; f(); }
    const fast = this.state === 'melee' || this.state === 'dodge' || this.state === 'hit' || this.state === 'shoot';
    this._applyPose(this._poseFor(this.state, this.t, speed), 1 - Math.exp(-10 * dt), 1 - Math.exp(-(fast ? 30 : 14) * dt));
    this.tickFlash(dt);
  }
  setTint(tint) { for (const m of this._mats) { m.color.copy(m.userData.base); if (tint !== undefined && tint !== null) m.color.multiply(new THREE.Color(tint)); } }
  flash(color = 0xffffff, amount = 0.7) { for (const m of this._mats) { if (m.userData.em === undefined) { m.userData.em = m.emissive.clone(); m.userData.emI = m.emissiveIntensity; } m.emissive.set(color); m.emissiveIntensity = amount; } this._flash = 0.1; }
  tickFlash(dt) { if (this._flash > 0) { this._flash -= dt; if (this._flash <= 0) for (const m of this._mats) if (m.userData.em) { m.emissive.copy(m.userData.em); m.emissiveIntensity = m.userData.emI; } } }
  attach(obj) { if (obj) { obj.rotation.x = Math.PI / 2; obj.position.set(0, -0.03, 0.02); this.hand.add(obj); } return obj; }
  dispose() { this.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); this._mats.forEach((m) => m.dispose()); }
}

// ---------------------------------------------------------------------------
/** Small hand props so characters are never empty-handed. kind: 'blaster' | 'rifle' | 'gladius' | 'wrench' | 'medkit' | 'lantern' | 'pilum' | 'shield' */
export function makeProp(kind) {
  const g = new THREE.Group(); const metal = stdMat(0x9aa3ad, 0.3, 0.9), dark = stdMat(0x1c2026, 0.5, 0.4);
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  if (kind === 'blaster') { add(new THREE.BoxGeometry(0.05, 0.07, 0.24), dark, 0, 0.02, 0.1); add(new THREE.CylinderGeometry(0.016, 0.02, 0.16, 8), metal, 0, 0.03, 0.27).rotation.x = Math.PI / 2; add(new THREE.BoxGeometry(0.04, 0.11, 0.05), dark, 0, -0.06, 0.02); add(new THREE.BoxGeometry(0.052, 0.02, 0.1), new THREE.MeshStandardMaterial({ color: 0x5fe0d0, emissive: 0x5fe0d0, emissiveIntensity: 2 }), 0, 0.045, 0.12); }
  else if (kind === 'rifle') { add(new THREE.BoxGeometry(0.05, 0.08, 0.6), stdMat(0x5a3d26, 0.7, 0), 0, 0.01, 0.2); add(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 8), dark, 0, 0.04, 0.55).rotation.x = Math.PI / 2; }
  else if (kind === 'gladius') { add(new THREE.BoxGeometry(0.05, 0.012, 0.55), metal, 0, 0, 0.36); add(new THREE.BoxGeometry(0.14, 0.03, 0.03), stdMat(0xb9a15a, 0.4, 0.9), 0, 0, 0.08); add(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8), stdMat(0x4a2c18, 0.8, 0), 0, 0, 0.01).rotation.x = Math.PI / 2; }
  else if (kind === 'pilum') { add(new THREE.CylinderGeometry(0.014, 0.014, 1.7, 6), stdMat(0x6a4a2a, 0.8, 0), 0, 0, 0.5).rotation.x = Math.PI / 2; add(new THREE.ConeGeometry(0.03, 0.2, 6), metal, 0, 0, 1.44).rotation.x = Math.PI / 2; }
  else if (kind === 'wrench') { add(new THREE.BoxGeometry(0.035, 0.02, 0.34), metal, 0, 0, 0.16); add(new THREE.TorusGeometry(0.04, 0.014, 6, 12, 4.6), metal, 0, 0, 0.36).rotation.x = Math.PI / 2; }
  else if (kind === 'medkit') { add(new THREE.BoxGeometry(0.2, 0.15, 0.08), stdMat(0xe8e8e8, 0.6, 0), 0, -0.1, 0.02); add(new THREE.BoxGeometry(0.07, 0.02, 0.085), stdMat(0xd02a2a, 0.6, 0), 0, -0.1, 0.02); add(new THREE.BoxGeometry(0.02, 0.07, 0.085), stdMat(0xd02a2a, 0.6, 0), 0, -0.1, 0.02); }
  else if (kind === 'lantern') { add(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 8), new THREE.MeshStandardMaterial({ color: 0xffc070, emissive: 0xffa040, emissiveIntensity: 2.5 }), 0, -0.14, 0.02); add(new THREE.TorusGeometry(0.05, 0.008, 6, 12), dark, 0, -0.04, 0.02); }
  else if (kind === 'shield') { const s = add(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20, 1, false, 0, Math.PI), stdMat(0x9a1c1c, 0.7, 0.1), 0, 0, 0.1); s.rotation.z = Math.PI / 2; s.scale.set(1.3, 1, 0.75); }
  return bakeStatic(g);
}

/**
 * Collapse a small static prop (a Group of plain-coloured meshes) into ONE mesh that uses the character material, with each
 * piece's colour / roughness / metalness / glow written to its vertices. Returns a Group holding that mesh.
 */
export function bakeStatic(group) {
  group.updateMatrixWorld(true);
  const parts = []; let N = 0;
  group.traverse((o) => { if (o.isMesh && o.material && !o.material.transparent && !o.material.map) { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); parts.push({ g, m: o.material }); N += g.attributes.position.count; } });
  if (!parts.length) return group;
  const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 3), pbr = new Float32Array(N * 4), c = new THREE.Color(); let v = 0;
  for (const { g, m } of parts) {
    if (!g.attributes.normal) g.computeVertexNormals();
    let em = 0, rough = m.roughness ?? 0.8, metal = m.metalness ?? 0; c.copy(m.color);
    if (m.isMeshBasicMaterial) { em = 4; rough = 1; metal = 0; c.multiplyScalar(1 / Math.max(c.r, c.g, c.b, 1)); } else if (m.emissive && m.emissiveIntensity > 0 && (m.emissive.r + m.emissive.g + m.emissive.b) > 0) em = m.emissiveIntensity;
    const P = g.attributes.position, Nn = g.attributes.normal;
    for (let i = 0; i < P.count; i++, v++) { pos[v * 3] = P.getX(i); pos[v * 3 + 1] = P.getY(i); pos[v * 3 + 2] = P.getZ(i); nor[v * 3] = Nn.getX(i); nor[v * 3 + 1] = Nn.getY(i); nor[v * 3 + 2] = Nn.getZ(i); col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b; pbr[v * 4] = rough; pbr[v * 4 + 1] = metal; pbr[v * 4 + 2] = Math.min(1, em / 4); }
    g.dispose();
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aPbr', new THREE.BufferAttribute(pbr, 4));
  const mesh = new THREE.Mesh(geo, characterMaterial()); mesh.castShadow = true;
  const out = new THREE.Group(); out.add(mesh); out.userData.dispose = () => { geo.dispose(); mesh.material.dispose(); };
  return out;
}

// ---------------------------------------------------------------------------
/** Billboard name plate (canvas sprite). */
export function makeNamePlate(text, { color = '#dff6f4', sub = '' } = {}) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d');
  g.font = '600 44px "Avenir Next","Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.min(480, g.measureText(text.toUpperCase()).width + 60);
  g.fillStyle = 'rgba(6,12,20,0.62)'; const x = 256 - w / 2; g.beginPath(); g.roundRect ? g.roundRect(x, 22, w, 64, 10) : g.rect(x, 22, w, 64); g.fill();
  g.fillStyle = color; g.fillRect(x, 84, w, 3);
  g.fillStyle = color; g.fillText(text.toUpperCase(), 256, 56, 460);
  if (sub) { g.font = '500 24px "Avenir Next","Segoe UI",system-ui,sans-serif'; g.fillStyle = 'rgba(223,246,244,0.75)'; g.fillText(sub, 256, 108); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: true, fog: false }));
  sp.scale.set(1.15, 0.2875, 1); sp.renderOrder = 30;
  return sp;
}

// ---------------------------------------------------------------------------
/**
 * CharacterFactory: one place that knows how to turn a character definition into a visual.
 * def (see game/data.js CHARACTERS): {
 *   id, name, look:{…ProcVisual look…}, height,
 *   model: 'assets/models/…glb' (optional), anims: ['assets/models/anims/…glb', …] (optional shared clip libraries),
 *   clipMap, tint, tints, yaw, prop: 'blaster' | …
 * }
 */
export class CharacterFactory {
  constructor(assets) {
    this.assets = assets; this._libs = new Map(); this.defs = {}; this.portraits = new Map();
    // realistic cast: rig table (registerReal), prepared clip libraries per family, round-robin counters for variants.
    // `?cast=old` in the URL keeps the low-poly rigs (for comparison, and as a switch if a device struggles).
    this.realRigs = {}; this._realLibs = new Map(); this._rr = {};
    this.realOff = typeof location !== 'undefined' && /[?&]cast=old\b/.test(location.search);
  }
  /** Register realistic rigs: { id: { model, fam:'rb_m'|'rb_f'|'mh_m'|'mh_f', anim, h, head, top, tint?, tintMatch?, fit? } } (see REAL-ASSETS.md). */
  registerReal(rigs) { Object.assign(this.realRigs, rigs); }
  /** Which realistic rig (if any) a definition should use right now. def.real: 'id' | ['id', …] | { rig, pick(def, n), tint, accessories, fit }. */
  _realSpec(def, overrides = {}) {
    if (this.realOff || !def.real || live.q.realCast === false) return null;
    if (overrides.model !== undefined) return null;                       // the caller asked for a specific model file
    const spec = typeof def.real === 'string' || Array.isArray(def.real) ? { rig: def.real } : def.real;
    let id = spec.rig;
    if (spec.pick || Array.isArray(id)) { const key = def.id || String(id), n = overrides.realVariant ?? (this._rr[key] = (this._rr[key] ?? -1) + 1); id = spec.pick ? spec.pick(def, n) : id[n % id.length]; }
    const rig = this.realRigs[id]; if (!rig || !this.assets.has(rig.model) || !this.assets.has(rig.anim)) return null;
    return { id, rig, spec };
  }
  async _realLib(rig) {
    if (!this._realLibs.has(rig.anim)) this._realLibs.set(rig.anim, (async () => { const lib = await this.assets.gltf(rig.anim); if (!lib || !lib.animations || !lib.animations.length) return null; return prepRealClips(lib, REAL_FAMILIES[rig.fam.slice(0, 2)]); })().catch((e) => { console.warn('[characters] clip library failed', rig.anim, e); return null; }));
    return this._realLibs.get(rig.anim);
  }
  async _createReal(def, r) {
    const g = await this.assets.gltf(r.rig.model); if (!g) return null;
    const clips = await this._realLib(r.rig); if (!clips || !clips.size) return null;
    if (!g.userData.vanishedShared) {
      // first use of this file: keep its geometry and textures across scene changes, and fit it to the quality tier —
      // Low (the phone tier) drops the normal maps and halves the colour maps, which cuts the texture memory by about 8×
      g.userData.vanishedShared = true; const q = live.q, cap = q.realTex || 0, seen = new Set();
      g.scene.traverse((o) => {
        if (o.geometry) o.geometry.userData.shared = true;
        for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) {
          if (q.realNormals === false && m.normalMap) { m.normalMap = null; m.needsUpdate = true; }
          for (const k in m) { const t = m[k]; if (!t || !t.isTexture || seen.has(t)) continue; seen.add(t); t.userData.shared = true;
            const im = t.image; if (cap && im && im.width > cap && typeof document !== 'undefined') { try { const cv = document.createElement('canvas'); cv.width = cap; cv.height = Math.max(1, Math.round(im.height * cap / im.width)); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); t.image = cv; t.needsUpdate = true; } catch (_) { /* keep the full-size map */ } } }
        }
      });
    }
    const realRig = Object.assign({ id: r.id, family: REAL_FAMILIES[r.rig.fam.slice(0, 2)] }, r.rig, r.spec.tint !== undefined ? { tint: r.spec.tint } : null, r.spec.accessories ? { accessories: typeof r.spec.accessories === 'function' ? r.spec.accessories(r.id, def) : r.spec.accessories } : null, r.spec.fit ? { fit: Object.assign({}, r.rig.fit, r.spec.fit) } : null);
    return new RiggedVisual(g, Object.assign({}, def, { realRig, realClips: clips }, r.spec.height ? { height: r.spec.height } : null));
  }
  register(defs) { Object.assign(this.defs, defs); }
  get(idOrDef) { return typeof idOrDef === 'string' ? this.defs[idOrDef] : idOrDef; }

  async _clipLib(urls) {
    const out = [];
    for (const u of urls || []) {
      if (!this.assets.has(u)) continue;
      const g = await this.assets.gltf(u);
      if (g && g.animations) for (const c of g.animations) { const cc = c.clone(); if (g.animations.length === 1 || /mixamo\.com|^take|^armature/i.test(cc.name)) cc.name = u.split('/').pop().replace(/\.\w+$/, ''); out.push(cc); }
    }
    return out;
  }

  /** Preload everything a list of character ids needs (call from region.load). */
  async preload(ids) { await Promise.all(ids.map(async (id) => { const d = this.get(id); if (d && d.real && !this.realOff && live.q.realCast !== false) { const spec = typeof d.real === 'string' || Array.isArray(d.real) ? { rig: d.real } : d.real; for (const rid of [].concat(spec.rig || [])) { const rig = this.realRigs[rid]; if (rig && this.assets.has(rig.model) && this.assets.has(rig.anim)) { await this.assets.gltf(rig.model); await this._realLib(rig); } } if (!spec.pick) return; } if (d && d.model && this.assets.has(d.model)) { await this.assets.gltf(d.model); await this._clipLib(d.anims); if (d.headFrom) await this.assets.gltf(d.headFrom); } })); }

  /** Create a visual. Always resolves (procedural fallback). overrides are merged over the def (e.g. {tint, height, look:{…}}). */
  async create(idOrDef, overrides = {}) {
    const base = this.get(idOrDef) || {};
    const def = Object.assign({}, base, overrides, { look: Object.assign({}, base.look, overrides.look) });
    let visual = null;
    // realistic rig first; anything missing or failing falls through to the low-poly rig, then to the procedural figure
    const real = this._realSpec(def, overrides);
    if (real) { try { visual = await this._createReal(def, real); } catch (e) { console.warn('[characters] realistic rig failed, using the low-poly one:', def.id, e); visual = null; } }
    if (!visual && def.model && this.assets.has(def.model)) {
      try {
        const g = await this.assets.gltf(def.model);
        if (g) {
          const extra = await this._clipLib(def.anims);
          const headGltf = def.headFrom && this.assets.has(def.headFrom) ? await this.assets.gltf(def.headFrom) : null;
          visual = new RiggedVisual(g, Object.assign({}, def, { extraClips: extra, headGltf }));
          if (def.accessories && !visual._accDone) for (const a of def.accessories) { try { visual.attachToBone(a.bone, a.make(), a); } catch (e) { console.warn('[characters] accessory failed', e); } }
        }
      } catch (e) { console.warn('[characters] rig failed, using procedural figure:', def.id, e); visual = null; }
    }
    if (!visual) visual = new ProcVisual(def.look || {}, def);
    visual.def = def; visual.id = def.id;
    if (def.prop) visual.prop = visual.attach(makeProp(def.prop));
    return visual;
  }

  /** Synchronous procedural figure (no model lookup) — handy for crowds and distant extras. */
  createProc(idOrDef, overrides = {}) { const base = this.get(idOrDef) || {}; const def = Object.assign({}, base, overrides, { look: Object.assign({}, base.look, overrides.look) }); const v = new ProcVisual(def.look || {}, def); v.def = def; v.id = def.id; if (def.prop) v.prop = v.attach(makeProp(def.prop)); return v; }

  /** A small fixed "studio" environment for portraits (soft cool sky, warm key side, dark floor), baked once. */
  _studioEnv(renderer) {
    if (this._studio !== undefined) return this._studio;
    this._studio = null;
    try {
      const sc = new THREE.Scene(), geo = new THREE.SphereGeometry(10, 24, 16), pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
      const sky = new THREE.Color(0x8fa6c4), floor = new THREE.Color(0x1a1c24), warm = new THREE.Color(0xffe2c0), dir = new THREE.Vector3(0.5, 0.45, 0.74).normalize(), v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).normalize(); const up = v.y * 0.5 + 0.5; c.copy(floor).lerp(sky, Math.min(1, Math.max(0, up * 1.5 - 0.2))); const k = Math.pow(Math.max(0, v.dot(dir)), 6); c.lerp(warm, k * 0.9).multiplyScalar(1 + k * 1.6); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false }); sc.add(new THREE.Mesh(geo, mat));
      const r = renderer.three, prevRT = r.getRenderTarget(), pm = new THREE.PMREMGenerator(r);
      this._studio = pm.fromScene(sc, 0.04).texture; pm.dispose(); geo.dispose(); mat.dispose(); r.setRenderTarget(prevRT);
    } catch (e) { console.warn('[characters] studio environment unavailable', e); this._studio = null; }
    return this._studio;
  }

  /**
   * Portrait data-URL for the dialogue box. Uses assets/img/portraits/<id>.(jpg|png|webp) if present,
   * otherwise renders the character's own head once with the game renderer.
   */
  async portrait(id, renderer) {
    if (this.portraits.has(id)) return this.portraits.get(id);
    const def = this.get(id);
    const file = this.assets.first(['.jpg', '.png', '.webp'].map((e) => `assets/img/portraits/${id}${e}`));
    if (file) { this.portraits.set(id, file); return file; }
    if (def && def.portrait) { this.portraits.set(id, def.portrait); return def.portrait; }
    if (!def || !renderer) return null;
    let url = null;
    try {
      const v = await this.create(def, { prop: null, realVariant: 0 });
      if (v.blob) v.blob.visible = false;
      v.update(0.016, 0);
      if (v.mixer && v.headBone && v.current) {       // the idle clip glances about: use the moment the head is most upright and square to the lens
        const clip = v.current.getClip(), fw = new THREE.Vector3(), q = new THREE.Quaternion(); let best = 0, bs = -1e9; v.root.updateMatrixWorld(true);
        const restInv = v.headRest ? v.headRest.clone().invert() : null;
        for (let i = 0; i < 12; i++) { const t = clip.duration * i / 12; v.current.time = t; v.mixer.update(0); v.root.updateMatrixWorld(true); v.headBone.getWorldQuaternion(q); if (v.headRest) q.multiply(restInv); fw.set(0, 0, 1).applyQuaternion(q); const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q); const sc = -Math.abs(fw.y) * 1.0 - Math.abs(fw.x) * 0.6 + up.y * 0.2; if (sc > bs) { bs = sc; best = t; } }
        v.current.time = best; v.mixer.update(0);
      }
      // studio set-up: warm key, cool fill, a teal kicker from behind. Nothing here comes from the scene the game happens to be
      // showing (no world sky in the reflections, no sky-coloured rim, no fog), so a portrait looks the same in the hub at dusk,
      // in the Roanoke fog and in the ending's orange dawn.
      const scene = new THREE.Scene(), accent = new THREE.Color(def.portraitBg ?? (def.look && def.look.accent) ?? 0x2a5a78);
      scene.environment = this._studioEnv(renderer); scene.environmentIntensity = 0.85; scene.fog = null;
      scene.add(new THREE.HemisphereLight(0xd6e8ff, 0x3a2c3a, 1.5));
      const key = new THREE.DirectionalLight(0xffe6c8, 3.4); key.position.set(1.6, 1.8, 2.6); scene.add(key);
      const fill = new THREE.DirectionalLight(0x8fb8ff, 0.9); fill.position.set(-2.4, 0.6, 1.6); scene.add(fill);
      const rim = new THREE.DirectionalLight(0x7ff0e0, 2.6); rim.position.set(-1.6, 1.8, -2.4); scene.add(rim);
      const worldRim = charLook.rim.value.clone(); charLook.rim.value.set(0x6f8fc8);
      scene.add(v.root); v.root.rotation.y = -0.38;
      const hy = v.height * (def.portraitY ?? (v.real ? (v.real.head + 0.068) / v.real.h : 0.9)), dist = v.height * (def.portraitDist ?? (v.real ? 0.34 : 0.52));
      const cam = new THREE.PerspectiveCamera(27, 1, 0.05, 20); cam.position.set(0.02, hy - v.height * 0.07, dist + 0.34); cam.lookAt(0, hy + v.height * 0.012, 0);   // from a little below: faces read under hat brims
      const size = 320, r = renderer.three, rt = new THREE.WebGLRenderTarget(size, size, { colorSpace: THREE.SRGBColorSpace, samples: 4 });
      const prevRT = r.getRenderTarget(), prevTM = r.toneMapping, prevClear = r.getClearColor(new THREE.Color()), prevAlpha = r.getClearAlpha();
      r.toneMapping = THREE.NoToneMapping; r.setClearColor(0x000000, 0); r.setRenderTarget(rt); r.clear(); r.render(scene, cam);
      const px = new Uint8Array(size * size * 4); r.readRenderTargetPixels(rt, 0, 0, size, size, px);
      r.setRenderTarget(prevRT); r.toneMapping = prevTM; r.setClearColor(prevClear, prevAlpha); charLook.rim.value.copy(worldRim);
      const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'), fg = document.createElement('canvas'); fg.width = fg.height = size; const fgc = fg.getContext('2d'), img = fgc.createImageData(size, size), d = img.data;
      for (let y = 0; y < size; y++) { const src = (size - 1 - y) * size * 4; d.set(px.subarray(src, src + size * 4), y * size * 4); }
      // An 8-bit sRGB render target stores sRGB-encoded bytes (the GPU encodes on write), so decode to linear light first,
      // then exposure, a soft filmic shoulder and a little contrast, and encode again. (Encoding the bytes a second time
      // without decoding is what used to wash every face out to white.) One 256-entry table does the lot.
      const lut = new Uint8ClampedArray(256);
      for (let b = 0; b < 256; b++) { const s8 = b / 255; let l = (s8 <= 0.04045 ? s8 / 12.92 : Math.pow((s8 + 0.055) / 1.055, 2.4)) * 1.25; l = l / (1 + 0.22 * l * l); l = Math.min(1, l); l = l * l * (3 - 2 * l) * 0.25 + l * 0.75; lut[b] = 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055); }
      for (let i = 0; i < d.length; i += 4) { d[i] = lut[d[i]]; d[i + 1] = lut[d[i + 1]]; d[i + 2] = lut[d[i + 2]]; }
      fgc.putImageData(img, 0, 0);
      // backdrop: a deep vignette in the character's own accent colour with a soft halo behind the head
      const a = accent.clone().multiplyScalar(0.55), hex = (c, k) => `rgb(${Math.round(c.r * 255 * k)},${Math.round(c.g * 255 * k)},${Math.round(c.b * 255 * k)})`;
      g.fillStyle = '#060b12'; g.fillRect(0, 0, size, size);
      let gr = g.createRadialGradient(size * 0.52, size * 0.4, size * 0.05, size * 0.5, size * 0.5, size * 0.75); gr.addColorStop(0, hex(a, 1.5)); gr.addColorStop(0.55, hex(a, 0.5)); gr.addColorStop(1, '#04070c'); g.fillStyle = gr; g.fillRect(0, 0, size, size);
      g.globalAlpha = 0.07; g.strokeStyle = '#ffffff'; g.lineWidth = 1; for (let i = -size; i < size; i += 14) { g.beginPath(); g.moveTo(i, size); g.lineTo(i + size, 0); g.stroke(); } g.globalAlpha = 1;
      g.drawImage(fg, 0, 0);
      gr = g.createLinearGradient(0, size * 0.7, 0, size); gr.addColorStop(0, 'rgba(4,7,12,0)'); gr.addColorStop(1, 'rgba(4,7,12,0.55)'); g.fillStyle = gr; g.fillRect(0, size * 0.7, size, size * 0.3);
      url = cv.toDataURL('image/jpeg', 0.9);
      rt.dispose(); v.dispose();
    } catch (e) { console.warn('[characters] portrait render failed', e); }
    this.portraits.set(id, url); return url;
  }
}
