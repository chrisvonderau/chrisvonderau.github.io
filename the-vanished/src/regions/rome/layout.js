// The Ninth Legion — shared layout (metres; +Z is north; yaw 0 faces +Z).
//
//                         ARENA (0,60)  — FIGHT
//                            │ lane
//        ┌──────────── N gate (0,28) ────────────┐
//        │ praetorium            principia        │
//  FIELD │                                        │ RAVINE → den (100,20)
//  EARN  W gate (-30,2) ── standard (0,2) ── E gate (30,2)   TRADE
//        │ tents                    tents/latrine │
//        └──────────── S gate (0,-24) ───────────┘
//                            │ road
//                         spawn (0,-56)
export const SPAWN = { x: 0, z: -56 };
export const CAMP = { minX: -30, maxX: 30, minZ: -24, maxZ: 28 };
export const GATES = { S: { x: 0, z: -24, alongX: true }, N: { x: 0, z: 28, alongX: true }, W: { x: -30, z: 2, alongX: false }, E: { x: 30, z: 2, alongX: false } };
export const PLAZA = { x: 0, z: 2 };
export const ARENA = { x: 0, z: 60, r: 13.4, outer: 22, gap: 0.4, wallTop: 2.4 };
export const FIELD = { x: -58, z: 2, start: { x: -40, z: 8 }, posts: { x: -76, z: 2 }, finish: { x: -40, z: -4 } };
export const RAVINE = { path: [[36, 2], [50, 3], [62, 6], [74, 13], [86, 10], [100, 20]], den: { x: 100, z: 20 }, nook: { x: 79, z: 27 } };
export const BOUNDS = { minX: -90, maxX: 113, minZ: -64, maxZ: 86 };

const sstep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const boxDist = (x, z, cx, cz, hw, hd) => Math.hypot(Math.max(0, Math.abs(x - cx) - hw), Math.max(0, Math.abs(z - cz) - hd));
export function pathDist(x, z, pts = RAVINE.path) {
  let best = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1], dx = bx - ax, dz = bz - az;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < best) best = d;
  }
  return best;
}
/** 1 where the ground must be dead flat (built areas), fading to 0 over ~10 m. */
export function flatMask(x, z) {
  const d = Math.min(
    boxDist(x, z, 0, 2, 35, 31),                    // camp
    Math.max(0, Math.hypot(x - ARENA.x, z - ARENA.z) - 25),   // arena
    boxDist(x, z, 0, -42, 5, 18),                   // approach road
    boxDist(x, z, FIELD.x - 2, FIELD.z, 26, 17),    // training field
    boxDist(x, z, 40, 2, 8, 4),                     // east gate apron
  );
  return 1 - sstep(0, 11, d);
}
export function makeHeight(util) {
  return (x, z) => {
    const m = flatMask(x, z);
    let h = (util.fbm(x * 0.021 + 5, z * 0.021 + 9, 4, 11) - 0.5) * 7 + Math.sin(x * 0.045) * Math.cos(z * 0.05) * 1.2;
    const far = Math.hypot(x, z - 10);
    h += sstep(105, 165, far) * 16;                                         // rim of low hills closes the horizon
    h += sstep(44, 64, x) * 3.2 * (1 - sstep(60, 110, Math.abs(z - 12)));   // the eastern shelf the ravine cuts into
    h *= 1 - m;
    const d = pathDist(x, z), depth = sstep(44, 62, x) * 6.2;
    h -= depth * (1 - sstep(4.5, 12, d));                                   // the Wolves' Gullet
    const dd = Math.hypot(x - RAVINE.den.x, z - RAVINE.den.z); h -= 5.5 * (1 - sstep(7, 13, dd)) * sstep(44, 62, x) * sstep(4.5, 12, d);   // the den bowl
    const dn = Math.hypot(x - RAVINE.nook.x, z - RAVINE.nook.z); h -= 5 * (1 - sstep(3, 8, dn)) * sstep(4.5, 12, d);                      // a side nook
    return h;
  };
}
/** 0..1 "road-ness" for vertex tinting. */
export function roadMask(x, z) {
  const strip = (d, w) => 1 - sstep(w * 0.5, w * 0.5 + 2.2, d);
  let r = 0;
  if (z > SPAWN.z - 6 && z < ARENA.z - ARENA.r) r = Math.max(r, strip(Math.abs(x), 5));          // via praetoria, spawn → arena
  if (x > -44 && x < 40) r = Math.max(r, strip(Math.abs(z - 2), 5));                              // via principalis, field → east gate
  r = Math.max(r, strip(pathDist(x, z), 3) * 0.8);
  return r;
}
export { sstep };
