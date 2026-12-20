// The hero ship: a tall stainless-steel rocket matching the one in the film clips — ring-welded barrel, ogive nose,
// lattice grid fins at two heights, aft flaps, black heat-shield tiles down one side, soot-stained engine bells and
// landing legs. Built procedurally (no comparable model exists) and baked into a handful of draw calls.
// Reused by the hub and available to the ending:  import { buildShip } from './game/ship.js'
import * as THREE from 'three';
import { GeoBatch, glow } from '../engine/props.js';
import { makeRng } from '../engine/util.js';

// ───────────────────────────────────────────────────────────── procedural PBR textures (generated once, shared)
let _tex = null;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function noiseCanvas(size, seed, lo = 0, hi = 255) {
  const c = canvas(size, size), g = c.getContext('2d'), img = g.createImageData(size, size); let s = seed;
  for (let i = 0; i < size * size; i++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; const v = lo + (((s >>> 8) & 0xffff) / 65535) * (hi - lo); img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); return c;
}
/** Height canvas (grey) → tangent-space normal map canvas. */
function normalFromHeight(hc, strength = 2) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data, out = canvas(w, h), g = out.getContext('2d'), img = g.createImageData(w, h), d = img.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) / 255 * strength, dy = (H(x, y + 1) - H(x, y - 1)) / 255 * strength, l = 1 / Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (-dx * l * 0.5 + 0.5) * 255; d[i + 1] = (dy * l * 0.5 + 0.5) * 255; d[i + 2] = (l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return out;
}
const tex = (c, srgb, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; t.userData.shared = true; return t; };

function shipTextures(name) {
  if (_tex) return _tex;
  const big = Math.min(window.innerWidth, window.innerHeight) >= 600 && (window.devicePixelRatio || 1) * window.innerWidth > 1300;
  const W = big ? 1024 : 512, H = W * 2, r = makeRng(4711);
  // ── hull: one unique unwrap of the whole barrel + nose (u around, v up) ──
  const alb = canvas(W, H), orm = canvas(W, H), hgt = canvas(W / 2, H / 2), a = alb.getContext('2d'), o = orm.getContext('2d'), hh = hgt.getContext('2d');
  a.fillStyle = '#c4c9ce'; a.fillRect(0, 0, W, H); o.fillStyle = 'rgb(0,84,255)'; o.fillRect(0, 0, W, H); hh.fillStyle = '#808080'; hh.fillRect(0, 0, W / 2, H / 2);
  const bands = 25, bh = H / bands, hs = 0.5;
  for (let b = 0; b < bands; b++) {
    const plates = b > 20 ? 6 : 9, off = (b % 2) * 0.5 / plates + r() * 0.02, y = H - (b + 1) * bh;
    for (let p = 0; p < plates; p++) {
      const x = ((p / plates + off) % 1) * W, w = W / plates, l = 194 + r() * 20, warm = (r() - 0.5) * 6, rough = 58 + r() * 50;
      for (const xx of [x, x - W]) {       // wrap around the seam
        a.fillStyle = `rgb(${l + warm | 0},${l | 0},${l - warm + 2 | 0})`; a.fillRect(xx, y, w + 1, bh + 1);
        o.fillStyle = `rgb(0,${rough | 0},255)`; o.fillRect(xx, y, w + 1, bh + 1);
        // each plate bows a little between its welds ("oil canning") — this is what makes real steel hulls shimmer
        const cx = (xx + w / 2) * hs, cy = (y + bh / 2) * hs, gr = hh.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, bh) * hs * 0.75), amp = 0.1 + r() * 0.16, up = r() < 0.75;
        gr.addColorStop(0, up ? `rgba(255,255,255,${amp})` : `rgba(0,0,0,${amp})`); gr.addColorStop(1, 'rgba(128,128,128,0)'); hh.fillStyle = gr; hh.fillRect(xx * hs, y * hs, w * hs, bh * hs);
      }
    }
  }
  // brushed grain: fine noise stretched around the circumference
  const nz = noiseCanvas(256, 77, 90, 255);
  a.globalCompositeOperation = 'multiply'; a.globalAlpha = 0.17; a.imageSmoothingEnabled = true; for (let y = 0; y < H; y += 56) a.drawImage(nz, 0, (y * 7) % 200, 256, 56, 0, y, W * 6, 56); a.globalAlpha = 0.07; for (let x = 0; x < W; x += 160) a.drawImage(nz, 0, 0, 256, 256, x, 0, 160, H * 2.5);
  a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1;
  o.globalCompositeOperation = 'overlay'; o.globalAlpha = 0.5; for (let y = 0; y < H; y += 56) o.drawImage(nz, 0, (y * 7) % 200, 256, 56, 0, y, W * 6, 56); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1;
  hh.globalAlpha = 0.05; for (let y = 0; y < H * hs; y += 64) hh.drawImage(nz, 0, 0, 256, 256, 0, y, W * hs * 2, 64); hh.globalAlpha = 1;
  // weld seams: a raised bead, a dark line and straw/blue heat tint either side
  for (let b = 0; b <= bands; b++) {
    const y = H - b * bh;
    let gr = a.createLinearGradient(0, y - 14, 0, y + 14); gr.addColorStop(0, 'rgba(96,120,170,0)'); gr.addColorStop(0.3, 'rgba(96,120,170,0.13)'); gr.addColorStop(0.44, 'rgba(176,138,84,0.26)'); gr.addColorStop(0.5, 'rgba(40,40,44,0.7)'); gr.addColorStop(0.56, 'rgba(176,138,84,0.26)'); gr.addColorStop(0.7, 'rgba(96,120,170,0.13)'); gr.addColorStop(1, 'rgba(96,120,170,0)');
    a.fillStyle = gr; a.fillRect(0, y - 14, W, 28);
    o.fillStyle = 'rgba(0,160,255,0.8)'; o.fillRect(0, y - 2, W, 4);
    hh.fillStyle = 'rgba(255,255,255,0.5)'; hh.fillRect(0, y * hs - 1.5, W * hs, 3); hh.fillStyle = 'rgba(0,0,0,0.22)'; hh.fillRect(0, y * hs - 3.5, W * hs, 1.5); hh.fillRect(0, y * hs + 2, W * hs, 1.5);
    const plates = b > 20 ? 6 : 9;
    if (b < bands) for (let p = 0; p < plates; p++) { const x = ((p / plates + (b % 2) * 0.5 / plates) % 1) * W; a.fillStyle = 'rgba(60,60,66,0.32)'; a.fillRect(x - 1, y - bh, 2, bh); a.fillStyle = 'rgba(170,140,100,0.07)'; a.fillRect(x - 5, y - bh, 10, bh); o.fillStyle = 'rgba(0,140,255,0.5)'; o.fillRect(x - 1.5, y - bh, 3, bh); hh.fillStyle = 'rgba(255,255,255,0.22)'; hh.fillRect(x * hs - 1, (y - bh) * hs, 2, bh * hs); }
  }
  // re-entry discolouration along the edges of the tiled side (u ≈ 0.3 and 0.7)
  for (const u of [0.3, 0.7]) { const x = u * W, gr = a.createLinearGradient(x - W * 0.07, 0, x + W * 0.07, 0); gr.addColorStop(0, 'rgba(150,110,60,0)'); gr.addColorStop(0.35, 'rgba(160,112,58,0.32)'); gr.addColorStop(0.5, 'rgba(70,74,120,0.42)'); gr.addColorStop(0.65, 'rgba(160,112,58,0.32)'); gr.addColorStop(1, 'rgba(150,110,60,0)'); a.fillStyle = gr; a.fillRect(x - W * 0.07, 0, W * 0.14, H); }
  // soot climbing from the engines, then pale dust settled on the lowest plates
  const sootTop = H * 0.8;
  for (let i = 0; i < 110; i++) {
    const x = r() * W, w = 6 + r() * (W / 14), top = sootTop + (0.25 + 0.75 * r()) * (H - sootTop) * 0.9, al = 0.07 + r() * 0.2;
    for (const [cx, col] of [[a, '18,15,13'], [o, '0,225,40']]) { const gr = cx.createLinearGradient(0, top, 0, H); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.5, `rgba(${col},${al * 0.7})`); gr.addColorStop(1, `rgba(${col},${Math.min(1, al * 2.2)})`); cx.fillStyle = gr; cx.fillRect(x - w / 2, top, w, H - top); if (x < w) cx.fillRect(x - w / 2 + W, top, w, H - top); }
  }
  for (const [cx, col, al] of [[a, '20,17,15', 0.55], [o, '0,215,70', 0.6]]) { const gr = cx.createLinearGradient(0, H * 0.925, 0, H); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${al})`); cx.fillStyle = gr; cx.fillRect(0, H * 0.925, W, H * 0.075); }
  { const gr = a.createLinearGradient(0, H * 0.955, 0, H); gr.addColorStop(0, 'rgba(150,134,128,0)'); gr.addColorStop(1, 'rgba(150,134,128,0.5)'); a.fillStyle = gr; a.fillRect(0, H * 0.955, W, H * 0.045); }
  // Dottie's hand-painted name by the hatch (no real-world markings anywhere on the ship)
  if (name) { a.save(); a.translate(W * 0.062, H * 0.925); a.fillStyle = 'rgba(26,30,38,0.82)'; a.font = `700 ${Math.round(W * 0.019)}px "Avenir Next","Helvetica Neue",Arial,sans-serif`; a.textBaseline = 'middle'; a.fillText(name.split('').join('\u200a'), 0, 0); a.fillStyle = 'rgba(190,60,40,0.8)'; a.fillRect(0, W * 0.016, W * 0.1, W * 0.003); a.restore(); }
  const hullN = normalFromHeight(hgt, 2.6);

  // ── loose steel (flaps, legs, ramp): small tiling brushed plate ──
  const sa = canvas(256, 256), so = canvas(256, 256), sh = canvas(256, 256), g1 = sa.getContext('2d'), g2 = so.getContext('2d'), g3 = sh.getContext('2d');
  g1.fillStyle = '#c2c7cc'; g1.fillRect(0, 0, 256, 256); g2.fillStyle = 'rgb(0,92,255)'; g2.fillRect(0, 0, 256, 256); g3.fillStyle = '#808080'; g3.fillRect(0, 0, 256, 256);
  g1.globalCompositeOperation = 'multiply'; g1.globalAlpha = 0.16; g1.drawImage(nz, 0, 0, 256, 32, 0, 0, 256, 256); g1.globalCompositeOperation = 'source-over'; g1.globalAlpha = 1;
  g2.globalCompositeOperation = 'overlay'; g2.globalAlpha = 0.5; g2.drawImage(nz, 0, 0, 256, 32, 0, 0, 256, 256); g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = 1;
  for (const p of [0, 128]) { g1.fillStyle = 'rgba(50,52,58,0.4)'; g1.fillRect(0, p, 256, 2); g1.fillRect(p, 0, 2, 256); g3.fillStyle = 'rgba(0,0,0,0.4)'; g3.fillRect(0, p, 256, 3); g3.fillRect(p, 0, 3, 256); g2.fillStyle = 'rgb(0,170,255)'; g2.fillRect(0, p, 256, 3); g2.fillRect(p, 0, 3, 256); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 12 + i * 64 - (i % 2) * 8 + (i > 1 ? 8 : 0), y = 12 + j * 64; g1.fillStyle = 'rgba(70,72,78,0.3)'; g1.beginPath(); g1.arc(x, y, 2.2, 0, 6.3); g1.fill(); g3.fillStyle = 'rgba(255,255,255,0.4)'; g3.beginPath(); g3.arc(x, y, 2.6, 0, 6.3); g3.fill(); }

  // ── heat-shield: staggered hexagonal black tiles ──
  const T = 256, ta = canvas(T, T), to = canvas(T, T), th = canvas(T, T), t1 = ta.getContext('2d'), t2 = to.getContext('2d'), t3 = th.getContext('2d');
  t1.fillStyle = '#050607'; t1.fillRect(0, 0, T, T); t2.fillStyle = 'rgb(0,235,0)'; t2.fillRect(0, 0, T, T); t3.fillStyle = '#000'; t3.fillRect(0, 0, T, T);
  const cols = 4, rows = 4, hw = T / cols, hhh = T / rows;
  for (let j = -1; j <= rows * 2; j++) for (let i = -1; i <= cols; i++) {
    const cx = i * hw + (j % 2 ? hw / 2 : 0) + hw / 2, cy = j * hhh / 2, rr = hw * 0.56, l = 18 + r() * 16, odd = r() < 0.06;
    const hex = (c, R) => { c.beginPath(); for (let k = 0; k < 6; k++) { const an = k / 6 * 6.283 + 0.5236; c.lineTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R * (hhh / hw) * 0.99); } c.closePath(); c.fill(); };
    t1.fillStyle = odd ? `rgb(${l + 34 | 0},${l + 34 | 0},${l + 38 | 0})` : `rgb(${l | 0},${l + 1 | 0},${l + 4 | 0})`; hex(t1, rr);
    t2.fillStyle = `rgb(0,${150 + r() * 70 | 0},0)`; hex(t2, rr);
    t3.fillStyle = '#9a9a9a'; hex(t3, rr); t3.fillStyle = '#ffffff'; hex(t3, rr * 0.86);
  }
  const hullORM = tex(orm, false), steelORM = tex(so, false, [1, 1]);
  _tex = {
    hull: { map: tex(alb, true), roughnessMap: hullORM, metalnessMap: hullORM, normalMap: tex(hullN, false) },
    steel: { map: tex(sa, true, [1, 1]), roughnessMap: steelORM, metalnessMap: steelORM, normalMap: tex(normalFromHeight(sh, 2.2), false, [1, 1]) },
    tile: { map: tex(ta, true, [10, 26]), roughnessMap: tex(to, false, [10, 26]), normalMap: tex(normalFromHeight(th, 3.2), false, [10, 26]) },
  };
  return _tex;
}

/**
 * @param o {height=46, radius=4.3, ramp=true, legs=true, name='MARGUERITE' (painted by the hatch; '' for none), maps: accepted for compatibility, no longer needed}
 * @returns {object: Group (base at y=0, hatch + ramp face +Z), height, radius, hatch: Vector3 (local), windows: Mesh[], partRings: Mesh[4],
 *           setParts(n) lights the four fitting rings, setInterior(on), engineGlow: Mesh, nose: Vector3, update(dt, t) blinks the running lights (optional)}
 */
export function buildShip(o = {}) {
  const H = o.height ?? 46, R = o.radius ?? 4.3, g = new THREE.Group(); g.name = 'ship';
  const TX = shipTextures(o.name ?? 'MARGUERITE'), bodyH = H * 0.74, PI = Math.PI;
  const hullMat = new THREE.MeshStandardMaterial(Object.assign({ color: 0xffffff, metalness: 1, roughness: 1, envMapIntensity: 1.15 }, TX.hull)); hullMat.normalScale.set(0.62, 0.62);
  const steel = new THREE.MeshStandardMaterial(Object.assign({ color: 0xffffff, metalness: 1, roughness: 1, envMapIntensity: 1.1 }, TX.steel)); steel.normalScale.set(0.7, 0.7);
  const heat = new THREE.MeshStandardMaterial(Object.assign({ color: 0xffffff, metalness: 0.15, roughness: 1 }, TX.tile)); heat.normalScale.set(1.2, 1.2);
  const dark = new THREE.MeshStandardMaterial({ color: 0x23272d, metalness: 0.85, roughness: 0.42 });
  const soot = new THREE.MeshStandardMaterial({ color: 0x16130f, metalness: 0.55, roughness: 0.7, side: THREE.DoubleSide });
  const batch = new GeoBatch();
  const noseR = (y) => R * Math.pow(Math.cos(Math.min(1, (y - bodyH) / (H - bodyH)) * PI / 2), 0.62);
  const radiusAt = (y) => (y <= bodyH ? R : noseR(y));

  // ── hull (lathe): engine skirt → barrel → ogive nose, UVs remapped so v is true height ──
  const pts = [new THREE.Vector2(R * 0.93, 0), new THREE.Vector2(R * 0.985, H * 0.012), new THREE.Vector2(R, H * 0.03)];
  for (let i = 1; i <= 12; i++) pts.push(new THREE.Vector2(R, H * 0.03 + (bodyH - H * 0.03) * i / 12));
  for (let i = 1; i <= 20; i++) { const y = bodyH + (H - bodyH) * i / 20; pts.push(new THREE.Vector2(Math.max(0.02, noseR(y)), y)); }
  const hullGeo = new THREE.LatheGeometry(pts, 56, 0, PI * 2); { const p = hullGeo.attributes.position, uv = hullGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, p.getY(i) / H); }
  const hull = new THREE.Mesh(hullGeo, hullMat); hull.name = 'hull'; hull.castShadow = hull.receiveShadow = true; g.add(hull);
  // heat-shield side (the half facing −Z), laid a hair outside the hull
  const hp = pts.slice(2).map((p) => new THREE.Vector2(p.x * 1.007 + 0.012, p.y));
  const shield = new THREE.Mesh(new THREE.LatheGeometry(hp, 28, PI * 0.5 + 0.38, PI - 0.76), heat); shield.name = 'heatshield'; shield.castShadow = false; shield.receiveShadow = true; g.add(shield);
  { const p = shield.geometry.attributes.position, uv = shield.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, p.getY(i) / H); }

  // ── stiffener rings, the dark catch band, cable raceways, nose cap ──
  const ringAt = (y, tube = 0.05, mat = steel, rr = null, col = 0xffffff) => batch.add(mat, new THREE.TorusGeometry((rr ?? radiusAt(y)) + 0.012, tube, 6, 56), { pos: [0, y, 0], rot: [PI / 2, 0, 0] }, col);
  for (const f of [0.03, 0.2, 0.4, 0.74]) ringAt(H * f, 0.06);
  batch.add(dark, new THREE.CylinderGeometry(R + 0.035, R + 0.035, H * 0.028, 56, 1, true), { pos: [0, H * 0.62, 0] }); ringAt(H * 0.62 + H * 0.014, 0.05, dark); ringAt(H * 0.62 - H * 0.014, 0.05, dark);
  for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; batch.add(steel, new THREE.BoxGeometry(0.16, H * 0.016, 0.06), { pos: [Math.sin(a) * (R + 0.05), H * 0.62, Math.cos(a) * (R + 0.05)], rot: [0, a, 0] }); }
  for (const a of [0.62, -0.62]) batch.add(steel, new THREE.BoxGeometry(0.42, bodyH * 0.9, 0.16), { pos: [Math.sin(a) * (R + 0.06), bodyH * 0.5 + 0.8, Math.cos(a) * (R + 0.06)], rot: [0, a, 0] }, 0xd8dce0);
  batch.add(dark, new THREE.ConeGeometry(0.34, 0.9, 12), { pos: [0, H + 0.2, 0] }); batch.add(dark, new THREE.CylinderGeometry(0.03, 0.05, 1.6, 6), { pos: [0, H + 1.2, 0] });

  // ── grid fins: lattice panels at two heights on the ±X sides ──
  const gridFin = (y, sx, w, hgt) => {
    const rr = radiusAt(y), x0 = sx * (rr + 0.25), t = 0.34, bar = 0.07, m = new THREE.Matrix4();
    const put = (geo, x, yy, z = 0) => batch.add(dark, geo, m.makeTranslation(x0 + sx * x, y + yy, z));
    put(new THREE.BoxGeometry(w, 0.13, t), w / 2, hgt / 2); put(new THREE.BoxGeometry(w, 0.13, t), w / 2, -hgt / 2);
    put(new THREE.BoxGeometry(0.13, hgt, t), w - 0.065, 0); put(new THREE.BoxGeometry(0.2, hgt, t * 1.15), 0.1, 0);
    const nx = Math.round(w / 0.36), ny = Math.round(hgt / 0.36);
    for (let i = 1; i < nx; i++) put(new THREE.BoxGeometry(bar, hgt, t * 0.8), w * i / nx, 0);
    for (let j = 1; j < ny; j++) put(new THREE.BoxGeometry(w, bar, t * 0.8), w / 2, -hgt / 2 + hgt * j / ny);
    batch.add(steel, new THREE.CylinderGeometry(0.24, 0.3, 0.9, 10), { pos: [sx * (rr + 0.1), y, 0], rot: [0, 0, PI / 2] });      // hinge
    batch.add(dark, new THREE.BoxGeometry(0.5, hgt * 0.7, 0.5), { pos: [sx * (rr - 0.05), y, 0] });
  };
  for (const sx of [-1, 1]) { gridFin(H * 0.865, sx, 2.2, 2.6); gridFin(H * 0.57, sx, 2.3, 2.9); }

  // ── aft flaps on the ±X sides: steel toward the camp, tiles on the back ──
  const flapShape = (w, hgt, taper) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, hgt * 0.1); s.lineTo(w * 1.02, hgt * 0.2); s.lineTo(w * taper, hgt * 0.92); s.lineTo(0, hgt); s.closePath(); return s; };
  const fw = R * 1.12, fh = H * 0.19, fy = H * 0.028;
  for (const sx of [-1, 1]) {
    const mk = (depth, bevel) => { const geo = new THREE.ExtrudeGeometry(flapShape(fw, fh, 0.62), { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, UVGenerator: { generateTopUV: (gg, v, a, b, c) => [new THREE.Vector2(v[a * 3] * 0.22, v[a * 3 + 1] * 0.22), new THREE.Vector2(v[b * 3] * 0.22, v[b * 3 + 1] * 0.22), new THREE.Vector2(v[c * 3] * 0.22, v[c * 3 + 1] * 0.22)], generateSideWallUV: () => [new THREE.Vector2(0, 0), new THREE.Vector2(0.1, 0), new THREE.Vector2(0.1, 0.1), new THREE.Vector2(0, 0.1)] } }); geo.translate(0, 0, -depth / 2); return geo; };
    const m = new THREE.Matrix4().makeScale(sx, 1, 1).setPosition(sx * (R - 0.2), fy, 0.06);
    const gs = mk(0.3, 0.07); if (sx < 0) flip(gs); batch.add(steel, gs, m);
    const gt = mk(0.12, 0.03); if (sx < 0) flip(gt); { const uv = gt.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 0.9); }
    batch.add(heat, gt, new THREE.Matrix4().makeScale(sx, 1, 1).setPosition(sx * (R - 0.2), fy, -0.2));
    batch.add(steel, new THREE.CylinderGeometry(0.3, 0.3, fh * 0.96, 10), { pos: [sx * (R + 0.02), fy + fh / 2, 0.05] });                        // hinge fairing
  }

  // ── engine section: closed bay, three small centre bells and three wide vacuum bells, all sooted ──
  batch.add(soot, new THREE.CylinderGeometry(R * 0.93, R * 0.9, 0.55, 40, 1, true), { pos: [0, -0.26, 0] });
  batch.add(soot, new THREE.CircleGeometry(R * 0.93, 40), { pos: [0, 0.02, 0], rot: [PI / 2, 0, 0] });
  const bell = (rt, re, len) => { const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8; p.push(new THREE.Vector2(rt + (re - rt) * Math.pow(t, 0.62), -len * t)); } return new THREE.LatheGeometry(p, 18); };
  for (let i = 0; i < 6; i++) { const inner = i < 3, a = i / 3 * PI * 2 + (inner ? 0 : PI / 3), rr = inner ? R * 0.26 : R * 0.62; batch.add(soot, inner ? bell(0.22, 0.56, 1.15) : bell(0.26, 0.86, 1.3), { pos: [Math.cos(a) * rr, -0.02, Math.sin(a) * rr] }, inner ? 0xffffff : 0xc8b8a8); batch.add(dark, new THREE.CylinderGeometry(0.3, 0.26, 0.3, 10), { pos: [Math.cos(a) * rr, 0.0, Math.sin(a) * rr] }); }
  const engineGlow = new THREE.Mesh(new THREE.CircleGeometry(R * 0.85, 32), new THREE.MeshBasicMaterial({ color: 0xff8a40, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); engineGlow.rotation.x = PI / 2; engineGlow.position.y = -1.15; g.add(engineGlow);

  // ── landing legs: four A-frames between the flaps and the ramp ──
  const lift = o.legs === false ? 0 : 1.9;
  if (lift) for (let i = 0; i < 4; i++) {
    const a = PI / 4 + i * PI / 2, ca = Math.cos(a), sa = Math.sin(a), rp = R + 1.15, top = new THREE.Vector3(ca * (R - 0.05), 2.6, sa * (R - 0.05)), foot = new THREE.Vector3(ca * rp, -lift + 0.16, sa * rp);
    const strut = (p, q, rad, mat, col) => { const d = q.clone().sub(p), geo = new THREE.CylinderGeometry(rad, rad, d.length(), 8), m = new THREE.Matrix4(); m.lookAt(p, q, new THREE.Vector3(0, 1, 0)); m.multiply(new THREE.Matrix4().makeRotationX(PI / 2)); m.setPosition(p.clone().add(q).multiplyScalar(0.5)); batch.add(mat, geo, m, col); };
    strut(top, foot, 0.2, steel, 0xd0d4d8);
    for (const s of [-1, 1]) strut(new THREE.Vector3(ca * R - sa * s * 1.3, 0.5, sa * R + ca * s * 1.3), foot.clone().lerp(top, 0.3), 0.085, dark);
    strut(foot.clone().lerp(top, 0.62), foot.clone().lerp(top, 0.2).add(new THREE.Vector3(0, 0.02, 0)), 0.27, dark);                    // shock sleeve
    batch.add(steel, new THREE.BoxGeometry(0.9, 1.5, 0.5), { pos: [ca * (R + 0.08), 2.3, sa * (R + 0.08)], rot: [0, -a + PI / 2, 0] });   // hull fairing
    batch.add(dark, new THREE.CylinderGeometry(0.62, 0.78, 0.16, 14), { pos: [foot.x, -lift + 0.08, foot.z] }); batch.add(steel, new THREE.SphereGeometry(0.26, 10, 8), { pos: [foot.x, -lift + 0.24, foot.z] });
  }

  // ── cockpit windows on the nose + three crew portholes (separate meshes: the ending lights faces behind them) ──
  const glass = new THREE.MeshStandardMaterial({ color: 0x0a1016, metalness: 0.9, roughness: 0.06, emissive: 0xffc890, emissiveIntensity: 0.0, envMapIntensity: 1.6 });
  const windows = [], wy = H * 0.84, wr = noseR(wy), slope = Math.atan2(noseR(wy - 0.6) - noseR(wy + 0.6), 1.2);
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.27, w = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.15, 0.1), glass.clone()); w.position.set(Math.sin(a) * (wr + 0.03), wy, Math.cos(a) * (wr + 0.03)); w.rotation.set(-slope, a, 0, 'YXZ'); g.add(w); windows.push(w);
    const fr = new THREE.BoxGeometry(0.96, 1.31, 0.12); batch.add(dark, fr, new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * (wr - 0.02), wy, Math.cos(a) * (wr - 0.02)), new THREE.Quaternion().setFromEuler(new THREE.Euler(-slope, a, 0, 'YXZ')), new THREE.Vector3(1, 1, 1)));
  }
  for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.55, y = H * 0.56; const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 18), glass.clone()); w.position.set(Math.sin(a) * (R + 0.02), y, Math.cos(a) * (R + 0.02)); w.rotation.set(PI / 2, 0, -a, 'ZYX'); w.rotation.set(0, a, 0); w.rotateX(PI / 2); g.add(w); windows.push(w); batch.add(dark, new THREE.TorusGeometry(0.4, 0.07, 8, 20), { pos: [Math.sin(a) * (R + 0.02), y, Math.cos(a) * (R + 0.02)], rot: [0, a, 0] }); }

  // ── hatch, lit interior, raised plug door and ramp (faces +Z) ──
  const hatchY = 1.25, hatch = new THREE.Vector3(0, hatchY - 1.1, R + 0.1);
  for (const sx of [-1, 1]) batch.add(dark, new THREE.BoxGeometry(0.22, 3.0, 0.5), { pos: [sx * 1.06, hatchY + 0.35, R - 0.05] });
  batch.add(dark, new THREE.BoxGeometry(2.34, 0.22, 0.5), { pos: [0, hatchY + 1.86, R - 0.05] }); batch.add(dark, new THREE.BoxGeometry(2.34, 0.16, 0.6), { pos: [0, hatchY - 1.1, R - 0.02] });
  batch.add(steel, new THREE.BoxGeometry(2.2, 0.12, 2.5), { pos: [0, hatchY + 2.75, R + 0.92], rot: [-0.62, 0, 0] });                    // plug door, swung up as a canopy
  for (const sx of [-1, 1]) batch.add(dark, new THREE.CylinderGeometry(0.035, 0.035, 2.2, 6), { pos: [sx * 0.95, hatchY + 1.6, R + 0.75], rot: [0.75, 0, 0] });
  const ic = canvas(128, 176), ig = ic.getContext('2d'); { const gr = ig.createLinearGradient(0, 0, 0, 176); gr.addColorStop(0, '#fff3d8'); gr.addColorStop(0.55, '#ffcf8a'); gr.addColorStop(1, '#c8742c'); ig.fillStyle = gr; ig.fillRect(0, 0, 128, 176); ig.strokeStyle = 'rgba(120,60,20,0.45)'; ig.lineWidth = 3; for (let i = 1; i < 5; i++) { const k = i * 13; ig.strokeRect(k, k * 0.9, 128 - 2 * k, 176 - k * 1.5); } ig.fillStyle = 'rgba(90,40,10,0.35)'; ig.fillRect(0, 150, 128, 26); }
  const it = new THREE.CanvasTexture(ic); it.colorSpace = THREE.SRGBColorSpace;
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.6), new THREE.MeshBasicMaterial({ map: it, toneMapped: false })); inner.material.color.multiplyScalar(1.5); inner.position.set(0, hatchY + 0.3, R - 0.12); g.add(inner);
  const hatchLight = new THREE.PointLight(0xffc890, 14, 15, 1.8); hatchLight.position.set(0, hatchY + 0.9, R + 1.7); g.add(hatchLight);
  const lamps = new THREE.Group(); g.add(lamps); const lampBatch = new GeoBatch();
  const strip = new THREE.MeshBasicMaterial({ color: 0xffb060, toneMapped: false }); strip.color.multiplyScalar(2.2);
  if (o.ramp !== false) {
    const rise = hatchY - 1.0 + lift, len = 6.2, ang = Math.atan2(rise, 6.0), cy = (hatchY - 1.0 - lift) / 2 - 0.05, cz = R + 3.0;
    batch.add(steel, new THREE.BoxGeometry(2.0, 0.12, len), { pos: [0, cy, cz], rot: [ang, 0, 0] }, 0xb8bcc0);
    for (let i = 0; i < 13; i++) { const t = (i + 0.5) / 13 - 0.5; batch.add(dark, new THREE.BoxGeometry(1.7, 0.035, 0.07), { pos: [0, cy + 0.07 - Math.sin(ang) * t * len, cz + Math.cos(ang) * t * len], rot: [ang, 0, 0] }); }
    for (const sx of [-1, 1]) {
      batch.add(dark, new THREE.BoxGeometry(0.07, 0.07, len), { pos: [sx * 0.98, cy + 0.9, cz], rot: [ang, 0, 0] });
      for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4 - 0.5; batch.add(dark, new THREE.BoxGeometry(0.05, 0.9, 0.05), { pos: [sx * 0.98, cy + 0.45 - Math.sin(ang) * t * len, cz + Math.cos(ang) * t * len] }); }
      lampBatch.add(strip, new THREE.BoxGeometry(0.05, 0.03, len * 0.96), { pos: [sx * 0.9, cy + 0.085, cz], rot: [ang, 0, 0] });
    }
  }
  // door-frame light bar and the running lights (port red, starboard green, white strobes)
  lampBatch.add(strip, new THREE.BoxGeometry(1.8, 0.07, 0.06), { pos: [0, hatchY + 1.7, R + 0.22] }); { const lb = lampBatch.build({ castShadow: false, receiveShadow: false }); lamps.add(lb); }
  const nav = [];
  const lamp = (x, y, z, color, size, blink) => { const s = glow(color, size, 1.6); s.position.set(x, y, z); g.add(s); nav.push({ s, base: size, blink, ph: nav.length * 0.37 }); return s; };
  lamp(-(R + fw * 0.95), fy + fh * 0.2, 0.1, 0xff3030, 1.6, 0); lamp(R + fw * 0.95, fy + fh * 0.2, 0.1, 0x30ff70, 1.6, 0);
  lamp(0, H + 2.05, 0, 0xffffff, 2.6, 1); for (const a of [0, PI * 1.5]) lamp(Math.sin(a + 0.3) * (R + 0.15), H * 0.62, Math.cos(a + 0.3) * (R + 0.15), 0xffd9a0, 1.0, 2);

  // ── the four fitting rings: dark sockets that light amber as parts are installed ──
  const partRings = []; for (let i = 0; i < 4; i++) { const m = new THREE.MeshStandardMaterial({ color: 0x15181c, metalness: 0.6, roughness: 0.4, emissive: 0xffb454, emissiveIntensity: 0 }); const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.06, 0.11, 8, 56), m); ring.rotation.x = PI / 2; ring.position.y = 4.2 + i * 1.5; g.add(ring); partRings.push(ring); }

  const built = batch.build(); built.name = 'shipParts'; g.add(built);
  g.position.y = lift;
  const root = new THREE.Group(); root.add(g);
  let interior = true;
  return { object: root, body: g, height: H + lift, radius: R, hatch: hatch.clone().setY(hatch.y + lift), windows, partRings, engineGlow, hatchLight, lift,
    nose: new THREE.Vector3(0, H + lift, 0),
    setParts(n) { partRings.forEach((r, i) => { r.material.emissiveIntensity = i < n ? 2.6 : 0; r.material.color.set(i < n ? 0x5a3a12 : 0x15181c); }); },
    setInterior(on) { interior = on; for (const w of windows) w.material.emissiveIntensity = on ? 2.2 : 0; inner.visible = on; hatchLight.visible = on; lamps.visible = on; },
    /** Optional: blink the strobes. t = seconds. */
    update(dt, t) { for (const n of nav) { const k = n.blink === 1 ? (((t * 0.8 + n.ph) % 1) < 0.08 ? 1 : 0.08) : n.blink === 2 ? 0.75 + 0.25 * Math.sin(t * 1.3 + n.ph * 9) : 1; n.s.scale.setScalar(n.base * (interior || n.blink !== 2 ? k : 0.3)); } } };
}

/** Reverse triangle winding of a non-indexed geometry (for mirrored copies). */
function flip(geo) {
  if (geo.index) { const a = geo.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 2]; a[i + 2] = t; } return geo; }
  for (const k of Object.keys(geo.attributes)) { const at = geo.attributes[k], n = at.itemSize, a = at.array; for (let i = 0; i < at.count; i += 3) for (let j = 0; j < n; j++) { const t = a[i * n + j]; a[i * n + j] = a[(i + 2) * n + j]; a[(i + 2) * n + j] = t; } }
  return geo;
}
