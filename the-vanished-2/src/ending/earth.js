// Ending, part two (in-engine): dawn on the Texas coast. The ship that came back hangs in the tower's arms
// while the ship that is about to leave lifts off a few metres away — close enough to see the faces in its windows.
// One scene module serves the faces-in-the-windows shot, the cockpit radio for the mid-credits sting,
// and the in-engine fallbacks used when a film clip cannot be played.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, lerp, ramp } from './kit.js';
import { Cam, makePuppet, makeFlame, makeSoot, keyed, V } from './stage.js';
import { SHOT, FILM_CAPTIONS } from './script.js';

const BASE = 44;            // height of the caught ship's base above the pad (it hangs in the arms)
const GAP = 14.6;           // distance between the two ships' axes: "a few metres" of air between the hulls
const SUN = [0.6, 0.16, 0.78];

export function makeEarth(E) {
  const { ui, ticker, beds, controls, seats } = E;
  const S = { ours: null, theirs: null, present: {}, past: {}, all: [], rel: -60, ready: false };

  // ───────────────────────────────────────────── helpers
  /** The window band near the nose, in body space, sorted by x. Falls back to the documented layout. */
  function bandWindows(ship) {
    const H = ship.height - (ship.lift || 0), body = ship.body || ship.object; ship.object.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(body.matrixWorld).invert(), bq = body.getWorldQuaternion(new THREE.Quaternion()).invert();
    let ws = (ship.windows || []).map((w) => { w.updateMatrixWorld(true); return { pos: w.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv), quat: bq.clone().multiply(w.getWorldQuaternion(new THREE.Quaternion())), mesh: w }; }).filter((w) => w.pos.y > H * 0.7);
    if (ws.length < 3) {
      ws = []; const wy = H * 0.84, R = ship.radius, bodyH = H * 0.74, wr = R * Math.pow(Math.cos(((wy - bodyH) / (H - bodyH)) * Math.PI / 2), 0.62);
      for (let i = -2; i <= 2; i++) { const a = Math.PI / 2 + i * 0.3, o = new THREE.Object3D(); o.position.set(Math.cos(a) * wr, wy, Math.sin(a) * wr); o.lookAt(0, wy + 1.2, 0); ws.push({ pos: o.position.clone(), quat: o.quaternion.clone(), mesh: null }); }
    }
    // make every window's local +Z point into the ship, whichever way the model was authored
    const zAx = new THREE.Vector3(), turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
    for (const w of ws) { zAx.set(0, 0, 1).applyQuaternion(w.quat); if (zAx.x * w.pos.x + zAx.z * w.pos.z > 0) w.quat.multiply(turn); }
    ws.sort((a, b) => a.pos.x - b.pos.x);
    return ws;
  }

  /**
   * Cut the window band out of a ship (material clipping, so whatever the hull looks like it stays the hull)
   * and build a cabin behind it: frames, glass, console, floor, back wall, light.
   * o: {floorDrop, warm:boolean, scorched:boolean, seats:boolean}
   */
  function buildCabin(ship, o) {
    const body = ship.body || ship.object, ws = bandWindows(ship), n = ws.length;
    const wy = ws.reduce((s, w) => s + w.pos.y, 0) / n; const floorY = wy - o.floorDrop, ceilY = wy + 1.5, shelfY = wy - 0.86;
    const g = new THREE.Group(); g.name = 'cabin'; body.add(g);
    const frameM = new THREE.MeshStandardMaterial({ color: o.scorched ? 0x2a2622 : 0x565e68, metalness: 0.75, roughness: o.scorched ? 0.7 : 0.38 });
    const panelM = new THREE.MeshStandardMaterial({ color: o.warm ? 0x2c3038 : 0x171b21, metalness: 0.3, roughness: 0.75 });
    const seatM = new THREE.MeshStandardMaterial({ color: 0x1b1f26, metalness: 0.2, roughness: 0.8 });
    const glowM = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: o.warm ? 0xffb060 : 0xff8a3a, emissiveIntensity: o.warm ? 2.4 : 1.1 });
    const tealM = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x5fe0d0, emissiveIntensity: o.warm ? 2.0 : 0.9 });
    const frames = [], panels = [], glows = [], teals = [], seatsG = []; const slots = [];
    const box = (list, w, h, d, m, x, y, z, rx = 0) => { const ge = new THREE.BoxGeometry(w, h, d); if (rx) ge.rotateX(rx); ge.translate(x, y, z); if (m) ge.applyMatrix4(m); list.push(ge); };
    const mat = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
    const pitch = n > 1 ? clamp(ws[0].pos.distanceTo(ws[1].pos), 0.8, 1.4) : 1.1, hp = pitch / 2, pw = pitch + 0.14;
    let xm = 0, zMin = 1e9;
    const glassM = new THREE.MeshStandardMaterial({ color: 0x9fc4d8, metalness: 1, roughness: 0.04, transparent: true, opacity: 0.11, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide });
    ws.forEach((w, i) => {
      mat.compose(w.pos, w.quat, one);
      // frame: two posts, two rails (one unit per window, as wide as the window pitch)
      box(frames, 0.12, 1.52, 0.66, mat, -hp, 0, 0.2); box(frames, 0.12, 1.52, 0.66, mat, hp, 0, 0.2);
      box(frames, pw, 0.17, 0.66, mat, 0, 0.675, 0.2); box(frames, pw, 0.17, 0.66, mat, 0, -0.675, 0.2);
      // wall below and above, console shelf with lights
      const lowH = Math.max(0.2, o.floorDrop - 0.7); box(panels, pw, lowH, 0.1, mat, 0, -0.72 - lowH / 2, 0.5); box(panels, pw, 0.95, 0.1, mat, 0, 0.72 + 0.47, 0.5);
      box(panels, pw, 0.09, 0.56, mat, 0, -0.86, 0.72); box(panels, pw, 0.3, 0.06, mat, 0, -0.98, 0.98);
      box(glows, 0.42, 0.02, 0.05, mat, -0.24, -0.805, 0.6); box(teals, 0.3, 0.02, 0.16, mat, 0.28, -0.805, 0.74); box(glows, 0.08, 0.02, 0.08, mat, 0.02, -0.805, 0.86);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(pitch - 0.06, 1.2), glassM); pane.position.copy(w.pos); pane.quaternion.copy(w.quat); pane.renderOrder = 5; g.add(pane);
      const nrm = new THREE.Vector3(w.pos.x, 0, w.pos.z).normalize(); const yaw = Math.atan2(nrm.x, nrm.z);
      slots.push({ i, win: w.pos.clone(), n: nrm, yaw, stand: new THREE.Vector3(w.pos.x - nrm.x * 0.66, floorY, w.pos.z - nrm.z * 0.66), sit: new THREE.Vector3(w.pos.x - nrm.x * 1.02, floorY, w.pos.z - nrm.z * 1.02), shelf: new THREE.Vector3(w.pos.x - nrm.x * 0.52, shelfY + 0.05, w.pos.z - nrm.z * 0.52) });
      if (o.seats) { const sm = new THREE.Matrix4().compose(new THREE.Vector3(w.pos.x - nrm.x * 1.08, floorY, w.pos.z - nrm.z * 1.08), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), one); box(seatsG, 0.52, 0.1, 0.5, sm, 0, 0.46, 0); box(seatsG, 0.52, 0.95, 0.1, sm, 0, 0.9, -0.3); box(seatsG, 0.06, 0.06, 0.42, sm, -0.29, 0.68, 0.02); box(seatsG, 0.06, 0.06, 0.42, sm, 0.29, 0.68, 0.02); }
      xm = Math.max(xm, Math.abs(w.pos.x) + Math.abs(nrm.z) * (hp + 0.03)); zMin = Math.min(zMin, w.pos.z);
      if (w.mesh) w.mesh.visible = false;
    });
    // room shell
    const rIn = Math.min(3.3, Math.hypot(ws[0].pos.x, ws[0].pos.z) - 0.45), half = Math.atan2(Math.abs(ws[0].pos.x), ws[0].pos.z) + 0.2;
    const wall = new THREE.CylinderGeometry(rIn, rIn, ceilY - floorY, 28, 1, true, half, Math.PI * 2 - half * 2); wall.translate(0, (ceilY + floorY) / 2, 0);
    const wallMesh = new THREE.Mesh(wall, new THREE.MeshStandardMaterial({ color: o.warm ? 0x31363f : 0x14181d, metalness: 0.3, roughness: 0.8, side: THREE.DoubleSide })); g.add(wallMesh);
    for (const s of [-1, 1]) { const jm = new THREE.Matrix4().makeRotationY(s * (half - 0.02)); box(panels, 0.1, ceilY - floorY, 1.3, jm, 0, (ceilY + floorY) / 2, rIn + 0.45); }
    const fl = new THREE.CircleGeometry(rIn + 1.0, 28); fl.rotateX(-Math.PI / 2); fl.translate(0, floorY, 0); panels.push(fl);
    const cl = new THREE.CircleGeometry(rIn + 1.0, 28); cl.rotateX(Math.PI / 2); cl.translate(0, ceilY, 0); panels.push(cl);
    // a few instrument lights on the back wall
    for (let k = 0; k < 7; k++) { const a = Math.PI + (k - 3) * 0.3, lm = new THREE.Matrix4().makeRotationY(a); box(k % 2 ? teals : glows, 0.34 - (k % 3) * 0.08, 0.05, 0.03, lm, 0, floorY + 1.15 + (k % 3) * 0.3, rIn - 0.03); }
    const mk = (list, m, cast = true) => { if (!list.length) return null; const ge = mergeGeometries(list.map((x) => (x.index ? x.toNonIndexed() : x)), false); list.forEach((x) => x.dispose()); const me = new THREE.Mesh(ge, m); me.castShadow = cast; me.receiveShadow = true; g.add(me); return me; };
    mk(frames, frameM); mk(panels, panelM); mk(glows, glowM, false); mk(teals, tealM, false); mk(seatsG, seatM);
    const light = new THREE.PointLight(o.warm ? 0xffc48a : 0x7f9ac8, o.warm ? 11 : 1.6, 8, 1.5); light.position.set(0, wy + 1.05, 1.5); g.add(light);
    const fill = new THREE.PointLight(o.warm ? 0xffd9a8 : 0x5fe0d0, o.warm ? 3.2 : 0.5, 5, 1.6); fill.position.set(0, shelfY + 0.25, ws[(n / 2) | 0].pos.z - 0.9); g.add(fill);
    // clip box (body space): the band of hull the frames replace
    const clip = { xm, y0: wy - 0.69, y1: wy + 0.69, z0: zMin - 1.05 };
    const planes = [0, 1, 2, 3, 4].map(() => new THREE.Plane());
    ship.object.traverse((ob) => {
      if (!ob.isMesh || !ob.material) return; let p = ob; while (p && p !== g) p = p.parent; if (p === g) return;     // not the cabin itself
      const apply = (m) => { const c = m.clone(); c.clippingPlanes = planes; c.clipIntersection = true; c.clipShadows = true; return c; };
      ob.material = Array.isArray(ob.material) ? ob.material.map(apply) : apply(ob.material);
    });
    return { group: g, slots, wy, floorY, shelfY, light, fill, planes, clip, glass: glassM, glowM, tealM, rIn };
  }
  const _wp = new THREE.Vector3();
  function updateClip(ship, cab, flip) {
    const b = ship.body || ship.object; b.getWorldPosition(_wp); const c = cab.clip, P = cab.planes;
    P[0].normal.set(-1, 0, 0); P[0].constant = _wp.x - c.xm; P[1].normal.set(1, 0, 0); P[1].constant = -(_wp.x + c.xm);
    P[2].normal.set(0, -1, 0); P[2].constant = _wp.y + c.y0; P[3].normal.set(0, 1, 0); P[3].constant = -(_wp.y + c.y1);
    if (flip) { P[4].normal.set(0, 0, 1); P[4].constant = -(_wp.z - c.z0); } else { P[4].normal.set(0, 0, -1); P[4].constant = _wp.z + c.z0; }
  }

  function buildTower(scene) {
    const steel = new THREE.MeshStandardMaterial({ color: 0x3c4046, metalness: 0.7, roughness: 0.5 }); const list = [];
    const b = (w, h, d, x, y, z, rz = 0) => { const ge = new THREE.BoxGeometry(w, h, d); if (rz) ge.rotateZ(rz); ge.translate(x, y, z); list.push(ge); };
    const TX = -15, TW = 4.2, TH = BASE + 62;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b(0.9, TH, 0.9, TX + sx * TW, TH / 2, sz * TW);
    for (let y = 6; y < TH; y += 7.5) { for (const sz of [-1, 1]) { b(TW * 2, 0.4, 0.4, TX, y, sz * TW); b(TW * 2.6, 0.3, 0.3, TX, y + 3.7, sz * TW, (y / 7.5 % 2 ? 1 : -1) * 0.72); } for (const sx of [-1, 1]) b(0.4, 0.4, TW * 2, TX + sx * TW, y, 0); }
    // the arms that caught her, closed round the hull under the forward flaps
    const ay = BASE + 30.2;
    for (const sz of [-1, 1]) { b(21, 1.5, 1.3, TX + 9.5, ay, sz * 5.1); b(21, 0.5, 0.5, TX + 9.5, ay + 2.2, sz * 5.1); for (let k = 0; k < 6; k++) b(0.3, 2.4, 0.3, TX + 1.5 + k * 3.4, ay + 1.1, sz * 5.1, k % 2 ? 0.5 : -0.5); b(1.6, 2.2, 1.0, 3.2, ay, sz * 4.75); }
    b(2.4, 3.2, 11.5, TX + TW, ay + 0.3, 0);
    const m = new THREE.Mesh(mergeGeometries(list, false), steel); list.forEach((x) => x.dispose()); m.castShadow = true; m.receiveShadow = true; scene.add(m);
    // pad for the ship that is leaving, and a few tanks so the ground is not empty
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(11, 12.5, 1.2, 28), new THREE.MeshStandardMaterial({ color: 0x5a5a5c, roughness: 0.9 })); pad.position.set(0, 0.6, GAP); pad.receiveShadow = true; scene.add(pad);
    const tanks = []; for (let i = 0; i < 5; i++) { const ge = new THREE.CapsuleGeometry(3.2, 10, 4, 12); ge.rotateZ(Math.PI / 2); ge.translate(-70 - (i % 2) * 9, 3.4, -40 + i * 16); tanks.push(ge); }
    const tk = new THREE.Mesh(mergeGeometries(tanks, false), new THREE.MeshStandardMaterial({ color: 0xe6e9ec, roughness: 0.5, metalness: 0.1 })); tanks.forEach((x) => x.dispose()); scene.add(tk);
    const lamps = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3a2a })); lamps.position.set(TX, TH + 0.6, 0); scene.add(lamps);
    return m;
  }

  function buildRadio() {
    const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: 0x1a1e24, metalness: 0.6, roughness: 0.45 }), trim = new THREE.MeshStandardMaterial({ color: 0x7c868f, metalness: 0.9, roughness: 0.3 });
    const add = (ge, m, x, y, z) => { const me = new THREE.Mesh(ge, m); me.position.set(x, y, z); me.castShadow = true; g.add(me); return me; };
    add(new THREE.BoxGeometry(0.62, 0.3, 0.26), dark, 0, 0.15, 0);
    add(new THREE.BoxGeometry(0.66, 0.03, 0.3), trim, 0, 0.315, 0); add(new THREE.BoxGeometry(0.66, 0.03, 0.3), trim, 0, 0.0, 0);
    // speaker grille
    for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.2, 0.012, 0.01), trim, -0.17, 0.07 + i * 0.034, -0.133);
    // dial + tuning display
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const scrM = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.6, roughness: 0.4 });
    const scr = add(new THREE.PlaneGeometry(0.3, 0.11), scrM, 0.13, 0.21, -0.132); scr.rotation.y = Math.PI;
    const knob = add(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 14), trim, 0.05, 0.09, -0.14); knob.rotation.x = Math.PI / 2;
    const knob2 = add(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 12), trim, 0.16, 0.09, -0.14); knob2.rotation.x = Math.PI / 2;
    const lampM = new THREE.MeshStandardMaterial({ color: 0x221008, emissive: 0xffa040, emissiveIntensity: 0 }); add(new THREE.SphereGeometry(0.02, 10, 8), lampM, 0.25, 0.09, -0.135);
    const ant = add(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 5), trim, 0.26, 0.56, 0.08); ant.rotation.z = -0.2;
    const lamp = new THREE.PointLight(0xffa040, 0, 3.2, 1.6); lamp.position.set(0.1, 0.2, -0.5); g.add(lamp);
    let t = 0, level = 0;
    const draw = () => { const c = cv.getContext('2d'); c.fillStyle = '#120a04'; c.fillRect(0, 0, 256, 96); c.strokeStyle = '#ffb060'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= 256; x += 4) { const y = 48 + (Math.random() - 0.5) * 70 * level * (0.4 + 0.6 * Math.abs(Math.sin(x * 0.05 + t * 3))); if (!x) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); c.fillStyle = '#ffb060'; c.fillRect(8 + ((t * 9) % 240), 84, 6, 6); tex.needsUpdate = true; };
    draw();
    return { object: g, set(v) { level = v; }, update(dt) { t += dt; if (level > 0.01 || lampM.emissiveIntensity > 0.01) { const f = level * (0.6 + 0.4 * Math.random()); lampM.emissiveIntensity = f * 6; lamp.intensity = f * 5; if (((t * 20) | 0) !== (((t - dt) * 20) | 0)) draw(); } } };
  }

  // ───────────────────────────────────────────── the scene module
  const mod = {
    id: 'ending_earth', name: 'Launch day', party: false,

    async load(sc) {
      const { world, assets, scene } = sc; S.sc = sc;
      sc.env.set('day', { photo: { name: 'sky_dawn_launch', az: 0.62, mix: 0.85, gain: 0.95, tint: 0xfff0e2 }, top: 0x3b69ad, horizon: 0xf2b78c, bottom: 0x77706e, haze: 0.6, sunDir: SUN, sunColor: 0xffb878, sunIntensity: 3.6, sunSize: 1.5,
        hemiSky: 0x9fb9e6, hemiGround: 0x6a5648, hemiIntensity: 0.6, stars: 0, nebula: 0, moons: null, giant: null, scar: null, fog: { color: 0xdcb99c, density: 0.0019 }, exposure: 1.0 });
      sc.env.setShadowRange(20);
      sc.renderer.setBloom({ strength: 0.5, radius: 0.62, threshold: 0.86 });
      world.dusty = false;
      // coast: flat scrub, a strip of sea to the east
      const tmp = new THREE.Color(), cA = new THREE.Color(0x8a8468), cB = new THREE.Color(0x6f7a5a), cS = new THREE.Color(0x9fb4c4);
      world.makeTerrain({ size: 2600, segments: 40, height: () => 0, texRepeat: 260, tex: { a: '#8a8478', b: '#ffffff', scale: 5 },
        color: (x, z) => { const n = sc.util.fbm(x * 0.006, z * 0.006, 3, 4); tmp.copy(cA).lerp(cB, n); if (x > 380 + Math.sin(z * 0.01) * 60) tmp.copy(cS); return tmp; } });
      buildTower(scene);
      const hull = await assets.pbr('assets/textures/ground/metal_plate', [1, 1]);
      // ── the ship that came back ──
      const ours = S.ours = E.ctx.buildShip({ maps: hull, ramp: false, legs: false }); ours.setParts(4); ours.setInterior(false);
      ours.object.position.set(0, BASE, 0); scene.add(ours.object);
      const cabO = S.cabO = buildCabin(ours, { floorDrop: 1.5, warm: false, scorched: true });
      ours.object.traverse((ob) => { if (ob.isMesh && ob.material && ob.material.color && !ob.material.transparent) { let p = ob; while (p && p !== cabO.group) p = p.parent; if (p === cabO.group) return; const m = ob.material; m.color.multiply(tmp.set(0xa3978c)); if (m.roughness !== undefined) m.roughness = Math.min(1, m.roughness + 0.22); if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.6; } });
      const Hh = ours.height - (ours.lift || 0);
      (ours.body || ours.object).add(makeSoot(ours.radius + 0.03, Hh * 0.7, 0.5, 5));
      // ── the ship that is about to leave ──
      const theirs = S.theirs = E.ctx.buildShip({ maps: hull, ramp: false, legs: false }); theirs.setParts(4); theirs.setInterior(true);
      theirs.object.rotation.y = Math.PI; theirs.object.position.set(0, 0, GAP); scene.add(theirs.object);
      const cabT = S.cabT = buildCabin(theirs, { floorDrop: 1.13, warm: true, seats: true });
      const flame = S.flame = makeFlame(theirs.radius, 70); flame.lightBase = 1500; theirs.object.add(flame.object); flame.object.position.y = -0.9;
      const flameO = S.flameO = makeFlame(ours.radius, 55, { light: false }); ours.object.add(flameO.object); flameO.object.position.y = -0.9;
      S.Yw = BASE + cabO.wy; S.wyT = cabT.wy;
      // ── cast ──
      const soot = { tint: 0xd8cdc2 };
      const sO = cabO.slots, mid = (sO.length / 2) | 0, bodyO = ours.body || ours.object, bodyT = theirs.body || theirs.object;
      const putO = async (id, slot, kind = 'stand', o = soot) => { if (!slot) return null; const p = await makePuppet(sc, id, bodyO, o); const s = slot[kind]; p.place(s.x, s.y, s.z, slot.yaw); S.present[id] = p; S.all.push(p); return p; };
      const r0 = seats[0], r1 = seats[1];
      await putO('vonderau', sO[mid]); await putO('slim', sO[mid - 1]); await putO('dottie', sO[mid + 1]);
      const kindOf = (id) => (id === 'biscuit' ? 'shelf' : 'stand');
      if (r0) await putO(r0, sO[0], kindOf(r0));
      if (r1) await putO(r1, sO[sO.length - 1], kindOf(r1));
      if (r0 && r1) { const a = sO[mid].stand, b = sO[mid - 1].stand; const p = await makePuppet(sc, 'doc', bodyO, soot); p.place((a.x + b.x) / 2, a.y, (a.z + b.z) / 2 - 0.9, -0.1); S.present.doc = p; S.all.push(p); }
      else await putO('doc', r0 ? sO[sO.length - 1] : sO[0]);
      // TALLY perches on the console shelf by the post between two windows. At full size he filled the centre windows and
      // hid the crew's faces from outside, so here he is kept small and tucked low against the frame.
      { const a = sO[mid - 1].shelf, b = sO[mid].shelf; const p = await makePuppet(sc, 'tally', bodyO); p.place((a.x + b.x) / 2, a.y - 0.02, (a.z + b.z) / 2 + 0.09, -0.12); p.root.scale.setScalar(0.56); S.present.tally = p; S.all.push(p); }
      const sT = cabT.slots, midT = (sT.length / 2) | 0;
      const putT = async (id, slot, kind, clip, alt) => { if (!slot) return null; const p = await makePuppet(sc, id, bodyT); const s = slot[kind]; p.place(s.x, s.y, s.z, slot.yaw); p.play(clip, {}, alt); S.past[id] = p; S.all.push(p); return p; };
      await putT('vonderau', sT[midT], 'sit', 'SitIdle', 'sit');
      const pSlim = await putT('slim', sT[midT + 1], 'sit', 'SitTalk', 'sit'); if (pSlim) pSlim.root.rotation.y += -0.22;
      const pDot = await putT('dottie', sT[midT - 1], 'stand', 'Interact', 'interact'); if (pDot) { pDot.root.rotation.y += 0.3; pDot.root.position.y -= 0.02; }
      const pDoc = await putT('doc', sT[0], 'sit', 'Drive', 'sit'); if (pDoc) pDoc.jitter = 0.035;
      const pTal = await putT('tally', sT[sT.length - 1], 'shelf', 'idle', 'idle'); if (pTal) pTal.root.rotation.y += -0.4;
      // ── the radio for the sting ──
      const radio = S.radio = buildRadio(); const rs = sO[mid + 1]; radio.object.position.set(rs.win.x - rs.n.x * 0.74, cabO.shelfY + 0.06, rs.win.z - rs.n.z * 0.74); radio.object.rotation.y = rs.yaw; bodyO.add(radio.object); radio.object.visible = false;
      // key light spill from the other ship's engines onto our hull and faces (moves with their base)
      S.cam = new Cam(sc, ticker);
      const three = sc.renderer && sc.renderer.three; if (three) { S._clipWas = three.localClippingEnabled; three.localClippingEnabled = true; }
      let wt = 0; sc.onUpdate((dt) => { wt += dt; for (const p of S.all) p.update(dt); flame.update(dt); flameO.update(dt); radio.update(dt); if (ours.update) ours.update(dt, wt); if (theirs.update) theirs.update(dt, wt); });
      S.off = ticker.add(() => { if (!S.ready) return; theirs.object.position.y = S.Yw + S.rel - S.wyT; updateClip(ours, cabO, false); updateClip(theirs, cabT, true); });
      S.ready = true; S.rel = -60; theirs.object.position.y = S.Yw + S.rel - S.wyT; updateClip(ours, cabO, false); updateClip(theirs, cabT, true);
      S.cam.move({ p: [1.2, S.Yw + 0.15, -2.3], l: [-0.3, S.Yw - 0.1, 4], f: 50 }, null, 1);
      sc.audio.preload(['talk', 'ui_move', 'tally', 'radio']);
    },
    async start(sc) { sc.lock('cutscene'); sc.hud.minimal(true); },
    dispose(sc) { if (S.off) S.off(); if (S.cam) S.cam.dispose(); const three = sc && sc.renderer && sc.renderer.three; if (three) three.localClippingEnabled = !!S._clipWas; S.ready = false; S.all = []; S.present = {}; S.past = {}; S.sc = null; },
  };

  // ───────────────────────────────────────────── the shot
  const present = (on) => { for (const id in S.present) S.present[id].root.visible = on; };
  const past = (on) => { for (const id in S.past) S.past[id].root.visible = on; };
  function reset() {
    const sc = S.sc; if (!sc) return; sc.world.timeScale = 1; S.radio.object.visible = false; S.radio.set(0); present(true); past(true);
    S.theirs.object.visible = true; S.ours.object.position.y = BASE; S.flameO.set(0); S.cabO.light.intensity = 1.6; S.cabO.fill.intensity = 0.5;
    for (const id in S.present) S.present[id].play('idle'); ui.focus(null); ui.grade(0); ui.tint(0);
  }

  /** The faces-in-the-windows shot. About 33 seconds, fixed timing (captions are timed, not waited on). */
  async function shot(tok) {
    const sc = S.sc, Yw = S.Yw, cam = S.cam, flame = S.flame; reset();
    const zO = S.cabO.slots[(S.cabO.slots.length / 2) | 0].win.z, zT = GAP - zO;          // our glass, their glass (world z)
    // their climb: velocity keys (m/s) against shot time, integrated every frame
    const vel = keyed([[0, 15], [3.2, 9], [5.2, 2.6], [8.5, 1.5], [11, 0.5], [12.4, 0.1], [19.6, 0.1], [28.0, 0.13], [29.0, 3], [30.4, 20], [33, 48]]);
    const STEP = 0.02, cum = [0]; for (let t = 0; t < 36; t += STEP) cum.push(cum[cum.length - 1] + vel(t) * STEP);
    const dispAt = (T) => { const i = clamp(T / STEP, 0, cum.length - 1), a = Math.floor(i), b = Math.min(a + 1, cum.length - 1); return cum[a] + (cum[b] - cum[a]) * (i - a); };
    const rel0 = -0.5 - dispAt(12.4); S.rel = rel0;
    const st = { T: 0, rumble: 0.25, power: 1, slow: 1 };
    let rum = 0;
    tok.onEnd(ticker.add((dt) => { st.T += dt; S.rel = rel0 + dispAt(st.T); flame.set(st.power); rum -= dt; if (rum <= 0 && st.rumble > 0.02) { rum = 0.09; controls.rumble(clamp(st.rumble * 0.8, 0, 1), clamp(st.rumble, 0, 1), 160); } }));
    tok.onEnd(() => { sc.world.timeScale = 1; ui.focus(null); ui.grade(0); beds.stop('heart', 0.2); beds.stop('cabin', 0.3); });
    const at = (T) => tok.until(() => st.T >= T, 60);
    sc.renderer.setExposure(1.0);
    beds.loop('cabin', 'amb:ship', 0.3, 0.3); beds.loop('rumble', 'amb:rocket_rumble', 0.55, 0.4); beds.loop('roar', 'amb:rocket_roar', 0.12, 0.6);
    ui.grade(0.45);

    // A — inside, behind the crew: dawn through the windows, the pad lighting up below
    cam.move({ p: [1.5, Yw + 0.28, -2.2], l: [-0.35, Yw - 0.12, 4], f: 52 }, { p: [1.1, Yw + 0.2, -1.5], l: [-0.25, Yw - 0.08, 4], f: 50 }, 5.4, 'out');
    cam.shake(0.03, 5);
    tok.bg((async () => { await at(0.5); ui.caption(SHOT.setup[0], { film: true }); await at(3.5); ui.caption(SHOT.setup[1], { film: true }); })());
    await tok.tween(5.2, (k) => { st.rumble = 0.25 + k * 0.4; beds.level('rumble', 0.55 + k * 0.35, 0.2); }, 'linear');

    // B — over the Commander's shoulder. Steel slides past the glass; time runs down; the sound goes away.
    ui.clearCaption();
    const cmd = S.present.vonderau ? S.present.vonderau.root.position : V(0, 0, zO - 0.66);
    cam.move({ p: [cmd.x + 0.56, Yw + 0.13, cmd.z - 1.5], l: [cmd.x - 0.12, Yw - 0.02, zT], f: 36 }, { p: [cmd.x + 0.47, Yw + 0.1, cmd.z - 0.95], l: [cmd.x - 0.05, Yw - 0.03, zT], f: 23 }, 7.2, 'inout', { drift: 0.006 });
    tok.bg(tok.tween(2.6, (k) => { sc.world.timeScale = lerp(1, 0.3, k); beds.level('rumble', 0.9 * (1 - k), 0.1); beds.level('roar', 0.12 * (1 - k), 0.1); beds.level('cabin', 0.3 * (1 - k), 0.1); st.rumble = 0.65 * (1 - k); }));
    tok.bg((async () => { await at(8.0); beds.loop('heart', 'amb:heartbeat', 0.5, 1.2); })());
    // rack focus: from the shoulder in the foreground to the windows across the gap
    await tok.tween(7.2, (k, raw) => { const f = ramp(raw, 0.45, 0.8); ui.focus({ x: 0.44, y: 0.47, r: 0.34, inside: (1 - f) * 5, outside: f * 3.2 }); }, 'linear');

    // C — across the gap, close: four people who do not know they are being watched
    ui.focus(null); ui.grade(0.3);
    const bandY = () => Yw + S.rel;
    const cz = zT - 3.25, lp = new THREE.Vector3(), cp = new THREE.Vector3(); let cT = 0;
    cam.play((t, dt) => { cT += dt; const k = ramp(cT, 0, 7.2), x = lerp(1.95, -2.1, k); cp.set(x, bandY() + 0.1, cz); lp.set(x * 0.9, bandY() + 0.04, zT + 1.2); return { p: cp, l: lp, f: 27 }; }, { drift: 0.004 });
    await at(19.6);

    // D — and back: the ones at our glass, sunrise on their faces, the other engines flickering up from below
    const pushD = { k: 0 };
    cam.play(() => ({ p: cp.set(lerp(-1.0, -0.35, pushD.k), Yw + lerp(0.22, 0.14, pushD.k), zO + lerp(4.3, 2.75, pushD.k)), l: lp.set(lerp(0.1, 0.0, pushD.k), Yw + 0.03, zO - 0.6), f: lerp(40, 29, pushD.k) }), { drift: 0.004 });
    tok.bg(tok.tween(9.2, (k) => { pushD.k = k; }, 'inout'));
    await at(21.0); ui.caption(SHOT.commander, { film: false }); if (S.present.vonderau) S.present.vonderau.play('talk', {}, 'idle');
    await at(25.6); if (S.present.vonderau) S.present.vonderau.play('idle'); ui.caption(SHOT.tally, { film: false }); try { sc.audio.sfx('tally', { volume: 0.7 }); } catch (_) { /* ignore */ } if (S.present.tally) S.present.tally.play('talk', {}, 'idle');
    await at(29.0);

    // F — the rest of her goes by: flaps, tanks, engines. Sound and fire come back all at once.
    ui.clearCaption(); beds.stop('heart', 0.15); sc.world.timeScale = 1; ui.grade(0.2);
    beds.level('roar', 1.0, 0.25); beds.level('rumble', 1.0, 0.25); st.rumble = 1;
    cam.move({ p: [-1.5, Yw + 0.24, -1.4], l: [0.5, Yw - 0.05, 4.5], f: 50 }, { p: [-1.2, Yw + 0.2, -0.9], l: [0.4, Yw + 0.1, 4.5], f: 47 }, 3.6, 'out', { drift: 0.02 }); cam.shake(0.12, 3.4);
    for (const id in S.present) if (id !== 'tally') S.present[id].play('hit', { once: true }, 'idle');
    await tok.tween(3.1, (k, raw) => { ui.tint(ramp(raw, 0.5, 1) * 0.95, '#fff3dc'); sc.renderer.setExposure(1 + raw * raw * 1.6); }, 'linear');
  }
  /** Always runs after the shot (played or skipped): hold white for the cut into clip 12. */
  async function shotOut() {
    ui.clearCaption(); ui.focus(null); beds.stop('heart', 0.1); beds.stop('cabin', 0.2);
    await ui.cover(1, 0.22, '#fff'); ui.tint(0); ui.grade(0);
    if (S.sc) { S.sc.renderer.setExposure(1.0); S.sc.world.timeScale = 1; }
    S.flame.set(0); controls.stopRumble();
  }

  // ───────────────────────────────────────────── the cockpit radio (mid-credits)
  /** Frame the dark cabin and its radio. Returns a function that sets the signal level (0..1). */
  function radioShot() {
    const sc = S.sc; reset(); present(false); S.theirs.object.visible = false; S.flame.set(0); S.rel = 400;
    S.radio.object.visible = true; S.cabO.light.intensity = 0.25; S.cabO.fill.intensity = 0.1; sc.renderer.setExposure(0.62);
    const rp = S.radio.object.getWorldPosition(new THREE.Vector3()); const slot = S.cabO.slots[((S.cabO.slots.length / 2) | 0) + 1], n = slot.n;
    const from = V(rp.x - n.x * 1.25 - n.z * 0.55, rp.y + 0.42, rp.z - n.z * 1.25 + n.x * 0.55), to = V(rp.x - n.x * 0.8 - n.z * 0.3, rp.y + 0.3, rp.z - n.z * 0.8 + n.x * 0.3), look = V(rp.x, rp.y + 0.2, rp.z);
    S.cam.move({ p: from, l: look, f: 38 }, { p: to, l: look, f: 34 }, 46, 'out', { drift: 0.004 });
    return (v) => S.radio.set(v);
  }
  function radioOut() { if (!S.sc) return; S.radio.set(0); S.sc.renderer.setExposure(1.0); }

  // ───────────────────────────────────────────── in-engine fallbacks for film clips that will not play
  /** Stands in for clips 08–11: she comes down on her engines and the arms close. */
  async function fallbackArrival(tok) {
    const sc = S.sc, cam = S.cam; reset(); S.rel = -S.Yw + S.wyT; S.flame.set(0);     // the other ship sits on its pad
    const st = { y: 300, p: 1 }; tok.onEnd(ticker.add(() => { S.ours.object.position.y = BASE + st.y; S.flameO.set(st.p); }));
    tok.onEnd(() => { S.ours.object.position.y = BASE; S.flameO.set(0); });
    const look = new THREE.Vector3();
    cam.play(() => ({ p: [78, 30, 104], l: look.set(0, BASE + st.y * 0.6 + 26, 0), f: 40 }), { drift: 0.006 });
    beds.loop('roar', 'amb:rocket_roar', 0.8, 0.5); beds.loop('wind', 'amb:wind', 0.4, 0.5);
    tok.bg((async () => { await tok.wait(0.6); ui.caption(FILM_CAPTIONS['09'][0], { film: true }); await tok.wait(4.6); ui.caption(FILM_CAPTIONS['11'][0], { film: true }); })());
    await tok.tween(9, (k, raw) => { st.y = 300 * Math.pow(1 - raw, 2.2); controls.rumble(0.4, 0.3, 120); }, 'linear');
    st.p = 0; beds.stop('roar', 0.15); cam.shake(0.5, 0.5); controls.rumble(1, 1, 300);
    beds.one(beds.pick('assets/audio/sfx/k_scifi_impactMetal_002.m4a', 'assets/audio/sfx/k_scifi_impactMetal_000.m4a'), 1.0);
    await tok.wait(1.2); ui.caption(FILM_CAPTIONS['11'][1], { film: true });
    await tok.wait(3.4); ui.clearCaption(); beds.stop('wind', 0.5);
  }
  /** Stands in for clip 12: the other ship climbs away past the arms. */
  async function fallbackPass(tok) {
    const cam = S.cam; reset(); present(false); S.rel = 20; S.flame.set(1);
    const st = { T: 0 }; tok.onEnd(ticker.add((dt) => { st.T += dt; S.rel += (30 + st.T * 26) * dt; controls.rumble(0.8, 0.8, 120); }));
    const look = new THREE.Vector3();
    cam.play(() => ({ p: [-34, S.Yw - 20, 58], l: look.set(0, lerp(look.y || S.Yw, S.Yw + S.rel - 12, 0.08), GAP), f: 46 }), { drift: 0.01 }); cam.shake(0.2, 5);
    beds.loop('roar', 'amb:rocket_roar', 1.0, 0.2);
    await tok.wait(5.2); beds.stop('roar', 1.2);
  }
  /** Stands in for clip 13: a still, wide sunrise with the caught ship in the arms. */
  function backdrop() {
    reset(); present(false); S.theirs.object.visible = false; S.flame.set(0); S.rel = 600;
    S.cam.move({ p: [92, 34, 128], l: [-4, BASE + 24, 0], f: 34 }, { p: [80, 40, 120], l: [-4, BASE + 24, 0], f: 34 }, 240, 'linear', { drift: 0.002 });
  }

  return { mod, shot, shotOut, radioShot, radioOut, fallbackArrival, fallbackPass, backdrop, reset, S };
}
