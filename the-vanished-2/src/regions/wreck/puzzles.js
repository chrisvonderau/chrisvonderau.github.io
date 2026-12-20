// The City of Z — the three chambers. Each has ONE mechanic, built from the ordinary controls (walk + Y),
// and each needs a second pair of hands: the ship was built for a crew, which is why one man has been stuck here for a century.
import * as THREE from 'three';
import { PAL, Batch, GLYPH_NAMES, drawGlyph, canvasTex, mat4, mergeGeos } from './kit.js';

const crewNear = (world, x, z, r) => { for (const a of world.actors) if (a.team === 'crew' && !a.removed && Math.hypot(a.pos.x - x, a.pos.z - z) < r) return a; return null; };

// ════════════════════════════════════════════════════════════════════════════════════════════
//  1. THE PRISM HALL — turn the glasses so the light reaches the door. A gate across the beam
//     opens only while somebody stands on the plate.
// ════════════════════════════════════════════════════════════════════════════════════════════
export class PrismRoom {
  constructor(R) {
    this.R = R; this.solved = false; this.secret = false; this.gateOpen = false; this.turns = 0;
    this.gx = (i) => -10 + i * 5; this.gz = (j) => -56 + j * 5;
    this.plate = { x: 10, z: -41 };
    //  glass type 0 = "/" (turns +x⇄+z), type 1 = "\" (turns +x⇄−z). C starts right; turning it the other way finds the hidden receiver.
    this.prisms = [{ id: 'A', i: 3, j: 1, type: 0 }, { id: 'B', i: 0, j: 1, type: 0 }, { id: 'C', i: 0, j: 3, type: 0 }, { id: 'D', i: 2, j: 3, type: 1 }];
    this.onSolved = null; this.onSecret = null; this.onTurn = null; this.onGate = null;
  }
  // The beam enters at column 3 heading +z, is turned toward −x (screen right) through the gate, then +z, then +x, then +z into the door.
  //   A(3,1): +z → −x needs type 1.   B(0,1): −x → +z needs type 1.   C(0,3): +z → +x needs type 0.   D(2,3): +x → +z needs type 0.
  static get SOLUTION() { return { A: 1, B: 1, C: 0, D: 0 }; }

  build(group) {
    const { ctx, glows, hullMat } = this.R, world = ctx.world;
    const dark = hullMat, crystalM = glows.std(0x9ffff0, PAL.teal, 0.9, { params: { transparent: true, opacity: 0.8, roughness: 0.06, metalness: 0.1, side: THREE.DoubleSide }, amp: 0.25, speed: 1.6 });
    const glassGeo = new THREE.BoxGeometry(1.9, 1.5, 0.12), ringGeo = new THREE.TorusGeometry(0.62, 0.06, 8, 24), hull = [];
    for (const p of this.prisms) {
      p.x = this.gx(p.i); p.z = this.gz(p.j);
      const g = new THREE.Group(); g.position.set(p.x, 0, p.z);
      hull.push([new THREE.CylinderGeometry(0.5, 0.75, 1.0, 10), mat4(p.x, 0.5, p.z)]);
      p.ringM = glows.basic(PAL.teal, 0.5, { amp: 0.3, speed: 3 }); const ring = new THREE.Mesh(ringGeo, p.ringM); ring.rotation.x = Math.PI / 2; ring.position.y = 1.02; g.add(ring);
      p.glass = new THREE.Mesh(glassGeo, crystalM); p.glass.position.y = 1.85; p.glass.rotation.y = p.type ? Math.PI / 4 : -Math.PI / 4; g.add(p.glass);
      group.add(g);
      world.addCircle(p.x, p.z, 0.8, { top: 2.6, camera: false });
      p.it = world.addInteractable({ pos: { x: p.x, y: 0, z: p.z }, radius: 2.4, label: 'Turn the glass', onUse: (a) => this.turn(p, a) });
    }
    // emitter (south wall) and the two receivers
    const lensM = glows.basic(0xffffff, 3, { amp: 0.1 });
    const em = new THREE.Group(); em.position.set(this.gx(3), 0, -61.2);
    hull.push([new THREE.BoxGeometry(1.6, 2.6, 1.2), mat4(this.gx(3), 1.3, -61.2)]);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), lensM); lens.position.set(0, 1.85, 0.6); em.add(lens); group.add(em);
    const recv = (x, z, color, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const m = glows.basic(color, 0.35, { amp: 0.3, speed: 2 });
      const fr = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.12, 8, 24), m); fr.position.y = 1.85; g.add(fr); group.add(g); return m; };
    this.doorRecvM = this.R.doorB ? this.R.doorB.glowM : recv(this.gx(2), -30.75, PAL.teal, Math.PI); this.secretRecvM = recv(-13.72, this.gz(3), PAL.amber, Math.PI / 2);
    // the gate across the beam on row 1 (between columns 1 and 2), and its plate
    this.gateX = -2.5; const gz = this.gz(1);
    const gate = new THREE.Group(); gate.position.set(this.gateX, 0, gz); group.add(gate);
    for (const s of [-1, 1]) hull.push([new THREE.BoxGeometry(0.5, 3.4, 0.5), mat4(this.gateX, 1.7, gz + s * 1.9)]);
    hull.push([new THREE.BoxGeometry(0.6, 0.4, 4.3), mat4(this.gateX, 3.5, gz)]);
    this.gateM = glows.basic(PAL.red, 1.6, { amp: 0.25, speed: 4 });
    this.gateBars = new THREE.Mesh(mergeGeos([0, 1, 2, 3, 4].map((k) => [new THREE.BoxGeometry(0.12, 0.12, 3.3), mat4(0, 0.6 + k * 0.6, 0)])), this.gateM); gate.add(this.gateBars);
    this.gateCol = world.addBox(this.gateX, gz, 0.5, 4.2, { top: 3.4, camera: false });
    this.plateM = glows.basic(PAL.amber, 1.1, { amp: 0.3, speed: 2.5 });
    const pl = new THREE.Group(); pl.position.set(this.plate.x, 0, this.plate.z);
    hull.push([new THREE.CylinderGeometry(1.35, 1.5, 0.16, 20), mat4(this.plate.x, 0.08, this.plate.z)]);
    pl.add(new THREE.Mesh(mergeGeos([[new THREE.TorusGeometry(1.15, 0.07, 6, 32), mat4(0, 0.18, 0, Math.PI / 2)], [new THREE.CylinderGeometry(0.5, 0.5, 0.02, 6), mat4(0, 0.175, 0)]]), this.plateM)); group.add(pl);
    const hm = new THREE.Mesh(mergeGeos(hull), dark); hm.castShadow = true; hm.receiveShadow = true; group.add(hm);
    // beam segments (pooled)
    this.beamM = glows.basic(0xbffff4, 3.2, { amp: 0.12, speed: 7 }); this.beams = [];
    const bg = new THREE.BoxGeometry(1, 0.1, 0.1);
    for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(bg, this.beamM); b.visible = false; b.position.y = 1.85; group.add(b); this.beams.push(b); }
    this.spark = new THREE.Vector3(); this.sparkOn = false;
    this.trace(true);
  }

  turn(p, actor) {
    if (p.busy) return; p.busy = true; this.turns++;
    const { ctx } = this.R; const from = p.glass.rotation.y, to = from + Math.PI / 2; p.type ^= 1;
    ctx.audio.sfx('z_prism', { pos: p.glass.position.clone().add(p.glass.parent.position), rate: 0.9 + this.turns % 4 * 0.08 });
    if (actor && actor.emote) actor.emote('interact', 0.6);
    ctx.tween(0.32, (k) => { p.glass.rotation.y = from + (to - from) * k; }).then(() => { p.busy = false; p.glass.rotation.y = p.type ? Math.PI / 4 : -Math.PI / 4; this.trace(); if (this.onTurn) this.onTurn(p); });
  }

  /** Follow the light. Returns what it ended on: 'door' | 'secret' | 'gate' | 'wall'. */
  trace(silent) {
    const segs = []; let i = 3, j = -1, di = 0, dj = 1, sx = this.gx(3), sz = -60.5, hit = 'wall';
    for (const p of this.prisms) p.lit = false;
    for (let n = 0; n < 14; n++) {
      const ni = i + di, nj = j + dj;
      if (j === 1 && dj === 0 && ((i === 2 && ni === 1) || (i === 1 && ni === 2)) && !this.gateOpen) { segs.push([sx, sz, this.gateX + (di < 0 ? 0.15 : -0.15), this.gz(1)]); hit = 'gate'; break; }
      if (ni < 0 || ni > 4 || nj < 0 || nj > 4) {
        const door = dj > 0 && i === 2, ex = di ? (di > 0 ? 13.6 : -13.6) : this.gx(i), ez = dj ? (dj > 0 ? (door ? (this.solved ? -24 : -28.4) : -30.4) : (i === 2 ? -66 : -61.4)) : this.gz(j);
        if (door) hit = 'door'; else if (di < 0 && j === 3) hit = 'secret';
        segs.push([sx, sz, ex, ez]); break;
      }
      i = ni; j = nj;
      const p = this.prisms.find((q) => q.i === i && q.j === j);
      if (p) { segs.push([sx, sz, p.x, p.z]); sx = p.x; sz = p.z; p.lit = true; const a = di, b = dj; if (p.type === 0) { di = b; dj = a; } else { di = -b; dj = -a; } }
    }
    this.beams.forEach((b, k) => { const s = segs[k]; b.visible = !!s; if (!s) return; const len = Math.hypot(s[2] - s[0], s[3] - s[1]); b.position.set((s[0] + s[2]) / 2, 1.85, (s[1] + s[3]) / 2); b.scale.set(Math.max(0.01, len), 1, 1); b.rotation.y = -Math.atan2(s[3] - s[1], s[2] - s[0]); });
    const last = segs[segs.length - 1]; this.spark.set(last[2], 1.85, last[3]); this.sparkOn = true;
    const G = this.R.glows; for (const p of this.prisms) G.setBase(p.ringM, p.lit ? 2.6 : 0.5);
    G.setBase(this.doorRecvM, hit === 'door' || this.solved ? 3 : 0.35); G.setBase(this.secretRecvM, hit === 'secret' || this.secret ? 3 : 0.35);
    this.hit = hit;
    if (!silent) { if (hit === 'door' && !this.solved) { this.solved = true; if (this.onSolved) this.onSolved(); } if (hit === 'secret' && !this.secret) { this.secret = true; if (this.onSecret) this.onSecret(); } }
    return hit;
  }
  /** What should be done next (for TALLY): {kind:'prism', p} | {kind:'plate'} | null */
  nextStep() {
    const S = PrismRoom.SOLUTION, P = Object.fromEntries(this.prisms.map((p) => [p.id, p]));
    if (P.A.type !== S.A) return { kind: 'prism', p: P.A, x: P.A.x, z: P.A.z };
    if (!this.gateOpen) return { kind: 'plate', x: this.plate.x, z: this.plate.z };
    for (const id of ['B', 'C', 'D']) if (P[id].type !== S[id]) return { kind: 'prism', p: P[id], x: P[id].x, z: P[id].z };
    return null;
  }
  update(dt) {
    const { ctx, glows } = this.R; const held = !!crewNear(ctx.world, this.plate.x, this.plate.z, 1.5);
    if (held !== this.gateOpen) {
      this.gateOpen = held; this.gateCol.disabled = held; glows.setBase(this.plateM, held ? 3 : 1.1);
      ctx.audio.sfx(held ? 'z_gate' : 'z_gate2', { pos: { x: this.gateX, y: 1, z: this.gz(1) } });
      const from = this.gateBars.scale.y, to = held ? 0.02 : 1; ctx.tween(0.3, (k) => { this.gateBars.scale.y = from + (to - from) * k; this.gateBars.visible = this.gateBars.scale.y > 0.05; });
      this.trace(); if (this.onGate) this.onGate(held);
    }
    if (this.sparkOn && Math.random() < dt * 9) ctx.fx.burst({ pos: this.spark, count: 2, color: 0xbffff4, color2: PAL.teal, speed: 1.6, life: 0.4, size: 0.14, drag: 2 });
  }
}

// ════════════════════════════════════════════════════════════════════════════════════════════
//  2. THE MILL — choose which wall is "down". Bridge plates are bolted to two of the four walls.
//     Short lever: a quarter turn. Long lever (on the middle rock): a half turn that springs back
//     unless somebody leans on it. Anchor it from the far side.
// ════════════════════════════════════════════════════════════════════════════════════════════
export const MILL = { minZ: 34, maxZ: 70, span1: [39, 48], span2: [56, 65], cy: 4, cz: 52, half: 8, lane: 3 };
export class Mill {
  constructor(R) { this.R = R; this.steps = 0; this.angle = 0; this.rolling = false; this.lever = false; this.anchored = false; this.leverT = 0; this.rolls = 0; this.holder = null;
    this.shortPos = { x: -5.4, z: 36.8 }; this.leverPos = { x: 5.4, z: 52 }; this.anchorPos = { x: -5.4, z: 67.4 };
    this.onRoll = null; this.onLever = null; this.onSpring = null; this.onSolved = null; }
  get face() { return ((this.steps % 4) + 4) % 4; }
  bridged(n, face = this.face) { return this.anchored || (n === 1 ? face === 1 : face === 3); }

  build(group) {
    const { ctx, glows, hullMat, floorMat, runeMat } = this.R, world = ctx.world, M = MILL;
    // fixed: two landings and the floating middle rock
    const fb = new Batch(), gb = new Batch();
    const slab = (z0, z1) => { fb.box(M.half * 2, 0.8, z1 - z0, 0, -0.4, (z0 + z1) / 2); gb.box(M.half * 2 + 0.1, 0.1, 0.12, 0, -0.06, z0 + 0.02); gb.box(M.half * 2 + 0.1, 0.1, 0.12, 0, -0.06, z1 - 0.02); };
    slab(M.minZ, M.span1[0]); slab(M.span1[1], M.span2[0]); slab(M.span2[1], M.maxZ);
    const fixed = fb.build(floorMat, { receive: true }); group.add(fixed);
    this.edgeM = glows.basic(PAL.teal, 1.8, { amp: 0.2 }); group.add(gb.build(this.edgeM, { receive: false }));
    // underside glow of the floating rock
    const under = new THREE.Mesh(new THREE.PlaneGeometry(M.half * 2 - 1, 7), glows.basic(PAL.violet, 1.4, { amp: 0.35, speed: 1.3, params: { transparent: true, opacity: 0.8, side: THREE.DoubleSide } })); under.rotation.x = Math.PI / 2; under.position.set(0, -0.85, 52); group.add(under);
    // colliders: outer sides, the two always-void strips beside each lane, and the lane itself when unbridged
    for (const s of [-1, 1]) world.addBox(s * (M.half + 0.5), M.cz, 1, M.maxZ - M.minZ, { top: 3, camera: false });
    this.laneCol = {};
    for (const [n, sp] of [[1, M.span1], [2, M.span2]]) { const zc = (sp[0] + sp[1]) / 2, len = sp[1] - sp[0];
      for (const s of [-1, 1]) world.addBox(s * (M.lane + (M.half - M.lane) / 2), zc, M.half - M.lane, len - 0.2, { top: 3, camera: false });
      this.laneCol[n] = world.addBox(0, zc, M.lane * 2, len - 0.9, { top: 3, camera: false }); }
    // the turning shell
    const drum = this.drum = new THREE.Group(); drum.position.set(0, M.cy, M.cz); group.add(drum);
    const R0 = 11.3, L = M.maxZ - M.minZ - 0.6;
    const faceB = new Batch(), bandB = new Batch(), edgeB = new Batch(), plateB = [new Batch(), new Batch()], plateEdge = [new Batch(), new Batch()];
    for (let f = 0; f < 4; f++) {
      const rot = mat4(0, 0, 0, 0, 0, -f * Math.PI / 2), add = (b, w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.applyMatrix4(mat4(x, y, z)); g.applyMatrix4(rot); b.g.push(g); };
      add(faceB, R0 * 2 + 0.8, 0.8, L, 0, -R0 - 0.4, 0);
      for (const z of [-12, 0, 12]) add(bandB, R0 * 2, 0.06, 0.5, 0, -R0 + 0.04, z);
      for (const x of [-7, 7]) add(edgeB, 0.25, 0.08, L, x, -R0 + 0.05, 0);
      add(edgeB, 0.3, 0.3, L, -R0, -R0, 0);
      // loose furniture bolted to each wall so the turn reads at a glance
      for (let k = 0; k < 3; k++) add(faceB, 1.6 + k * 0.5, 1.2 + ((f + k) % 3) * 0.9, 2.2, -8 + ((f * 5 + k * 7) % 16), -R0 + 0.6 + ((f + k) % 3) * 0.45, -13 + k * 11 + f * 1.3);
    }
    const plate = (pi, zc) => { const b = plateB[pi], e = plateEdge[pi];
      b.box(M.lane * 2, 0.5, 9.4, 0, -M.cy - 0.25, zc); for (const x of [-2, 2]) for (const z of [-3, 3]) b.box(0.4, R0 - M.cy - 0.5, 0.4, x, -(R0 + M.cy + 0.5) / 2, zc + z);
      for (const x of [-M.lane, M.lane]) e.box(0.14, 0.14, 9.4, x, -M.cy + 0.02, zc); };
    plate(0, M.span1[0] + 4.5 - M.cz); plate(1, M.span2[0] + 4.5 - M.cz);
    const faces = faceB.build(hullMat, { receive: true }); faces.matrixAutoUpdate = true; drum.add(faces);
    const bands = bandB.build(runeMat, { receive: false }); drum.add(bands);
    drum.add(edgeB.build(glows.basic(PAL.teal, 1.3, { amp: 0.25, speed: 0.7 }), { receive: false }));
    this.plateG = []; this.plateM = [];
    for (let pi = 0; pi < 2; pi++) { const g = new THREE.Group(); g.rotation.z = -(pi === 0 ? 1 : 3) * Math.PI / 2; const pm = plateB[pi].build(floorMat, { receive: true, cast: true }); g.add(pm);
      const m = glows.basic(PAL.amber, 2, { amp: 0.25, speed: 1.6 }); g.add(plateEdge[pi].build(m, { receive: false })); drum.add(g); this.plateG.push(g); this.plateM.push(m); }
    // Fawcett's chalk numerals, four metres tall, one on every wall
    const nums = ['I', 'II', 'III', 'IV'];
    for (let f = 0; f < 4; f++) { const tex = canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.font = '150px "Chalkduster","Bradley Hand","Marker Felt",cursive'; g.fillStyle = '#f4f1e4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#fff'; g.shadowBlur = 8; g.fillText(nums[f], 128, 138); });
      const m = glows.basic(0xffffff, 1.5, { params: { map: tex, transparent: true, depthWrite: false }, amp: 0.05 });
      const q = new THREE.Mesh(mergeGeos([-9, 9].map((z) => [new THREE.PlaneGeometry(5, 5), mat4(0, -R0 + 0.12, z, -Math.PI / 2, Math.PI, 0)])), m); q.rotation.z = -f * Math.PI / 2; drum.add(q); }
    // controls
    const stands = [];
    const consoleAt = (pos, color, label, text, fn, ry) => {
      stands.push([new THREE.CylinderGeometry(0.3, 0.42, 0.14, 12), mat4(pos.x, 0.07, pos.z)], [new THREE.CylinderGeometry(0.08, 0.1, 1.0, 8), mat4(pos.x, 0.6, pos.z)], [new THREE.BoxGeometry(1.0, 0.08, 0.66), mat4(pos.x, 1.12, pos.z, ry ? 0.5 : -0.5, 0, 0)]);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.52), glows.basic(color, 2, { amp: 0.3, speed: 2.4 })); scr.position.set(pos.x, 1.17, pos.z + (ry ? 0.02 : -0.02)); scr.rotation.set(-Math.PI / 2 + (ry ? 0.5 : -0.5), 0, 0); group.add(scr);
      world.addCircle(pos.x, pos.z, 0.5, { top: 1.4, camera: false });
      return world.addInteractable({ pos: { x: pos.x, y: 0, z: pos.z }, radius: 2.3, label: text, onUse: fn }); };
    this.itShort = consoleAt(this.shortPos, PAL.teal, 'quarter', 'Pull the short lever — a quarter turn', (a) => this.useShort(a), 0);
    this.itAnchor = consoleAt(this.anchorPos, PAL.amber, 'anchor', 'Anchor the Mill', (a) => this.useAnchor(a), Math.PI);
    const lv = new THREE.Group(); lv.position.set(this.leverPos.x, 0, this.leverPos.z); group.add(lv);
    stands.push([new THREE.BoxGeometry(0.9, 0.5, 0.9), mat4(this.leverPos.x, 0.25, this.leverPos.z)]);
    const sm = new THREE.Mesh(mergeGeos(stands), hullMat); sm.castShadow = true; group.add(sm);
    this.arm = new THREE.Group(); this.arm.position.y = 0.45; lv.add(this.arm); this.arm.rotation.x = -0.7;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.7, 8), hullMat); rod.position.y = 0.85; this.arm.add(rod);
    this.knobM = glows.basic(PAL.amber, 2.2, { amp: 0.3, speed: 3 }); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), this.knobM); knob.position.y = 1.75; this.arm.add(knob);
    world.addCircle(this.leverPos.x, this.leverPos.z, 0.5, { top: 1.2, camera: false });
    this.itLever = world.addInteractable({ pos: { x: this.leverPos.x, y: 0, z: this.leverPos.z }, radius: 2.3, label: 'Throw the long lever — a half turn', onUse: (a) => this.useLever(a) });
    this._sync();
  }
  _sync() { this.laneCol[1].disabled = this.bridged(1); this.laneCol[2].disabled = this.bridged(2); this.itLever.enabled = !this.anchored && !this.lever; this.itShort.enabled = !this.anchored; this.itAnchor.enabled = !this.anchored; }

  useShort() { if (this.rolling || this.anchored) return; if (this.lever) { this.R.ctx.audio.sfx('deny'); return; } this.roll(this.steps + 1); }
  useLever(a) { if (this.rolling || this.anchored || this.lever) return; this.lever = true; this.leverT = 0.6; this.R.ctx.tween(0.3, (k) => { this.arm.rotation.x = -0.7 + 1.4 * k; }); this.roll(this.steps + 2); if (this.onLever) this.onLever(a); }
  useAnchor() {
    if (this.rolling || this.anchored) return; const { ctx, glows } = this.R;
    this.anchored = true; this.lever = false; ctx.audio.sfx('z_anchor'); ctx.input.rumbleAll({ weak: 0.5, strong: 0.8 }, 500); ctx.cam.shake(0.3, 0.5);
    // swing whichever plates are not already down into place and lock everything
    for (let pi = 0; pi < 2; pi++) { const g = this.plateG[pi], from = g.rotation.z, to = -this.steps * Math.PI / 2 + Math.round((from + this.steps * Math.PI / 2) / (Math.PI * 2)) * Math.PI * 2; ctx.tween(1.6, (k) => { g.rotation.z = from + (to - from) * k; }); glows.setBase(this.plateM[pi], 3); }
    ctx.after(1.6, () => { this._sync(); if (this.onSolved) this.onSolved(); });
  }

  /** Turn the shell to a new step count. The party floats while "down" changes; anyone on a plate that is leaving is set back on a ledge. */
  roll(steps) {
    const { ctx } = this.R, M = MILL; if (this.rolling) return;
    this.rolling = true; this.rolls++; const from = this.angle, to = steps * Math.PI / 2, newFace = ((steps % 4) + 4) % 4;
    const party = ctx.party.all(), moved = [];
    for (const a of party) {
      let tz = null; const z = a.pos.z;
      if (z > M.span1[0] && z < M.span1[1] && !this.bridged(1, newFace)) tz = z < (M.span1[0] + M.span1[1]) / 2 ? M.span1[0] - 1.4 : M.span1[1] + 1.4;
      if (z > M.span2[0] && z < M.span2[1] && !this.bridged(2, newFace)) tz = z < (M.span2[0] + M.span2[1]) / 2 ? M.span2[0] - 1.4 : M.span2[1] + 1.4;
      moved.push({ a, z0: z, z1: tz ?? z, y0: a.pos.y }); a.flying = true; a.vel.set(0, 0, 0);
    }
    this.laneCol[1].disabled = this.laneCol[2].disabled = true;      // nobody is walking; avoids shoving people during the lift
    ctx.lock('mill'); ctx.audio.sfx('z_roll'); ctx.cam.shake(0.22, 2.2); ctx.input.rumbleAll({ weak: 0.35, strong: 0.55 }, 2200);
    const dir = Math.sign(to - from) || 1;
    ctx.tween(2.3, (k, lin) => {
      this.angle = from + (to - from) * k; this.drum.rotation.z = this.angle;
      const lift = Math.sin(lin * Math.PI) * 0.9;
      for (const m of moved) { if (m.a.removed) continue; m.a.pos.y = m.y0 + lift; m.a.pos.z = m.z0 + (m.z1 - m.z0) * k; m.a.vel.set(0, 0, 0); m.a.yaw += dir * 0.006 * Math.sin(lin * Math.PI); }
    }).then(() => {
      this.steps = steps; this.angle = to; this.drum.rotation.z = to; this.rolling = false;
      for (const m of moved) { if (m.a.removed) continue; m.a.flying = false; m.a.pos.y = ctx.world.heightAt(m.a.pos.x, m.a.pos.z); }
      this._sync(); this.leverT = 1.6; ctx.unlock('mill'); ctx.audio.sfx('z_thud'); ctx.cam.shake(0.3, 0.25); ctx.input.rumbleAll({ weak: 0.3, strong: 0.9 }, 160);
      for (const n of [1, 2]) if (this.bridged(n)) { const sp = n === 1 ? M.span1 : M.span2; ctx.fx.ring({ x: 0, y: 0, z: (sp[0] + sp[1]) / 2 }, { color: PAL.amber, radius: 5, life: 0.7 }); }
      if (this.onRoll) this.onRoll(this.face, moved.filter((m) => m.z1 !== m.z0).map((m) => m.a));
    });
  }
  update(dt) {
    if (this.anchored || this.rolling || !this.lever) return;
    const { ctx } = this.R; this.leverT -= dt; if (this.leverT > 0) return;
    if (this.holder && !this.holder.removed) return;                         // a computer crewmate has been asked to lean on it
    if (!crewNear(ctx.world, this.leverPos.x, this.leverPos.z, 2.1)) {     // nobody leaning on it: it springs back
      this.lever = false; ctx.tween(0.25, (k) => { this.arm.rotation.x = 0.7 - 1.4 * k; }); ctx.audio.sfx('z_gate2', { pos: { x: this.leverPos.x, y: 1, z: this.leverPos.z } });
      this.roll(this.steps - 2); if (this.onSpring) this.onSpring();
    }
  }
}

// ════════════════════════════════════════════════════════════════════════════════════════════
//  3. THE CHOIR — six voices; the door wants a song. The song is chalked on the wall.
//     River, Ladder, Eye — then the Twin Moons and the Hand TOGETHER. Never the Tooth.
// ════════════════════════════════════════════════════════════════════════════════════════════
export const SONG = ['river', 'ladder', 'eye'];
export const CHORD = ['moons', 'hand'];
const VOICE = { river: [PAL.cyan, 1.0], ladder: [PAL.amber, 1.19], eye: [PAL.violet, 1.335], moons: [0xcfe4ff, 1.5], hand: [PAL.gold, 1.78], tooth: [0xff6a8a, 0.7] };
export class Choir {
  constructor(R) { this.R = R; this.order = ['moons', 'ladder', 'eye', 'tooth', 'river', 'hand']; this.progress = 0; this.pending = null; this.pendingT = 0; this.solved = false; this.fails = 0; this.flashT = 0; this.window = 4;
    this.pillars = []; this.onProgress = null; this.onFail = null; this.onChord = null; this.onChordLost = null; this.onSolved = null; }
  build(group) {
    const { ctx, glows, hullMat } = this.R, world = ctx.world, c = { x: 0, z: 80 }, rad = 9.5;
    const face = new THREE.PlaneGeometry(1.3, 1.3), cap = new THREE.OctahedronGeometry(0.34), bodies = [];
    this.order.forEach((name, i) => {
      const a = (-62.5 + i * 25) * Math.PI / 180, x = c.x + Math.sin(a) * rad, z = c.z + Math.cos(a) * rad, ry = a + Math.PI;
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
      bodies.push([new THREE.BoxGeometry(1.5, 4.2, 0.7), mat4(x, 2.1, z, 0, ry, 0)]);
      const col = '#' + new THREE.Color(VOICE[name][0]).getHexString();
      const tex = canvasTex(256, 256, (cx) => { cx.fillStyle = '#04090b'; cx.fillRect(0, 0, 256, 256); cx.strokeStyle = col; cx.fillStyle = col; cx.lineWidth = 13; cx.shadowColor = col; cx.shadowBlur = 14; drawGlyph(cx, name, 128, 128, 78); });
      const m = glows.basic(0xffffff, 0.75, { params: { map: tex }, amp: 0.12, speed: 1.1, phase: i });
      const f = new THREE.Mesh(face, m); f.position.set(0, 2.5, 0.36); g.add(f);
      const cm = glows.basic(VOICE[name][0], 0.6, { amp: 0.3, speed: 1.4, phase: i * 2 }); const top = new THREE.Mesh(cap, cm); top.position.y = 4.75; g.add(top);
      group.add(g); world.addBox(x, z, 1.7, 0.9, { rot: ry, top: 4.2, camera: false });
      const front = { x: x - Math.sin(a) * 1.7, z: z - Math.cos(a) * 1.7 };
      const p = { name, i, x, z, front, m, cm, top, lit: false };
      p.it = world.addInteractable({ pos: { x: front.x, y: 0, z: front.z }, radius: 2.1, label: () => (ctx.difficulty.id === 'hard' ? 'Sound the glyph' : `Sound ${GLYPH_NAMES[name]}`), onUse: (act) => this.touch(i, act) });
      this.pillars.push(p);
    });
    const bm = new THREE.Mesh(mergeGeos(bodies), hullMat); bm.castShadow = true; bm.receiveShadow = true; group.add(bm);
    // four lamps over the door count the notes
    this.lamps = []; for (let k = 0; k < 4; k++) { const m = glows.basic(PAL.teal, 0.25, { amp: 0.1 }); const s = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), m); s.position.set(2.25 - k * 1.5, 6.6, 101.2); group.add(s); this.lamps.push(m); }
    this.window = ctx.difficulty.id === 'easy' ? 9 : ctx.difficulty.id === 'hard' ? 2.6 : 4;
  }
  pillar(name) { return this.pillars.find((p) => p.name === name); }
  _light(p, on) { p.lit = on; const G = this.R.glows; G.setBase(p.m, on ? 2.6 : 0.75); G.setBase(p.cm, on ? 3 : 0.6); }
  _lamps() { const n = this.solved ? 4 : this.progress + (this.pending ? 0.5 : 0); this.lamps.forEach((m, k) => this.R.glows.setBase(m, k < n ? 3 : 0.25)); }
  /** The next thing to sound, for TALLY and for helpers. */
  next() { if (this.solved) return null; if (this.progress < 3) return [SONG[this.progress]]; return this.pending ? [CHORD.find((n) => n !== this.pending)] : CHORD; }
  touch(i, actor) {
    const { ctx } = this.R; if (this.solved || this.flashT > 0) return; const p = this.pillars[i], name = p.name;
    ctx.audio.sfx('z_voice', { pos: { x: p.x, y: 2, z: p.z }, rate: VOICE[name][1], vary: 0 }); ctx.fx.glow({ x: p.x, y: 2.6, z: p.z }, VOICE[name][0], 14);
    if (actor && actor.emote) actor.emote('interact', 0.6);
    if (this.progress < 3) {
      if (name === SONG[this.progress]) { this.progress++; this._light(p, true); this._lamps(); ctx.input.rumbleAll(0.25, 90); if (this.onProgress) this.onProgress(this.progress, name); }
      else this.fail(name);
    } else if (CHORD.includes(name)) {
      if (this.pending && this.pending !== name) { this._light(p, true); this.solve(); }
      else if (!this.pending) { this.pending = name; this.pendingT = this.window; this._light(p, true); this._lamps(); if (this.onChord) this.onChord(name, actor); }
    } else this.fail(name);
  }
  fail(name) {
    const { ctx, glows } = this.R; this.fails++; this.progress = 0; this.pending = null; this.flashT = 1.0;
    for (const p of this.pillars) { p.lit = false; glows.entry(p.cm).c.set(PAL.red); glows.setBase(p.cm, 3); glows.setBase(p.m, 0.3); }
    ctx.audio.sfx('deny'); ctx.audio.sfx('z_wrong'); ctx.cam.shake(0.2, 0.3); ctx.input.rumbleAll({ weak: 0.6, strong: 0.4 }, 220); this._lamps();
    if (this.onFail) this.onFail(name, this.fails);
  }
  solve() { const { ctx } = this.R; this.solved = true; this.pending = null; for (const p of this.pillars) if (p.name !== 'tooth') this._light(p, true); this._lamps(); ctx.audio.sfx('z_chord'); ctx.input.rumbleAll({ weak: 0.4, strong: 0.7 }, 600); for (const p of this.pillars) p.it.enabled = false; if (this.onSolved) this.onSolved(); }
  update(dt) {
    if (this.flashT > 0) { this.flashT -= dt; if (this.flashT <= 0) for (const p of this.pillars) { this.R.glows.entry(p.cm).c.set(VOICE[p.name][0]); this._light(p, false); } }
    if (this.pending && !this.solved) { this.pendingT -= dt; if (this.pendingT <= 0) { const p = this.pillar(this.pending); this.pending = null; this._light(p, false); this._lamps(); this.R.ctx.audio.sfx('z_gate2'); if (this.onChordLost) this.onChordLost(); } }
    for (const p of this.pillars) p.top.rotation.y += dt * (p.lit ? 3 : 0.6);
  }
}
