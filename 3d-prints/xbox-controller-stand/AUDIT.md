# Audit — Xbox Controller Display Stand

Audit run: 2026-12-20, with `audit.py` (trimesh 5.2.5, shapely, manifold3d
ray casting) against the STLs produced by `src/generate_stl.py`.
**Result: ALL CHECKS PASSED** (after two design fixes, noted below).

## 1. Mesh integrity (trimesh)

| File | Watertight | Winding | Components | Degenerate faces | Faces | Volume |
|---|---|---|---|---|---|---|
| controller-stand-plain.stl | yes | consistent | 1 | 0 | 854 | 947,238 mm³ |
| controller-stand-gridiron.stl | yes | consistent | 1 | 0 | 904 | 948,199 mm³ |
| controller-stand-neon-wheel.stl | yes | consistent | 1 | 0 | 2,522 | 948,293 mm³ |
| stripe-inlay.stl | yes | consistent | 1 | 0 | 260 | 523 mm³ |

## 2. Bounding boxes vs. the AD5M bed (220 × 220 × 220 mm)

- All three stands: **120.0 × 110.0 × 120.0 mm** (X × Y × Z), minimum corner
  at the origin — exactly the design footprint and height. Longest axis
  leaves **100 mm of margin** on the bed.
- Stripe inlay: 1.2 × 35.9 × 67.1 mm — fits trivially.

## 3. Wall thickness

Method: (a) exact 2D profile distances — the stand is a profile extrusion,
so the thinnest material behind each surface is a profile-plane distance,
measured from each surface segment to every non-adjacent profile edge;
(b) 3D ray casting through the finished mesh as confirmation; (c) direct
feature arithmetic for the groove and lip.

- Behind cradle back wall: **8.0 mm** minimum
- Behind cradle floor: **24.0 mm** (ray cast downward through the floor:
  68.0 mm of material; ray cast inward through the back wall: 21.7 mm)
- Behind front face: **5.7 mm** minimum
- Front lip: 24.0 mm thick at its base, ≥ 4.8 mm over its lower 80%
  (the crest converges to an edge at the tip, by design)
- Groove: channel edge sits 5.8 mm behind the front-face surface; groove is
  1.3 mm deep into a solid side — no thin wall created
- **No load-bearing region is thinner than 2 mm.** The thinnest designed
  features anywhere are the decorative motif emboss (1.6 mm tall, sitting on
  a 3 mm proud disc) and the inlay (1.2 mm thick, non-structural).

## 4. Cradle fit — Xbox wireless controller (152 W × 103 H × ~55 mm grips)

- Pocket floor seat: **26.2 mm**; horizontal pocket opening at the back of
  the floor: **28.2 mm**
- The controller's bottom rim (~20 mm thick) seats on the floor with
  **~6 mm of spare room** along the seat; the grip bulk (~55 mm) rests
  against the 70.5° back wall and the front lip, outside the pocket
- Display angle: cradle back wall leans at **70.5° from horizontal**
- Controller width (152 mm) overhangs the 120 mm stand symmetrically, as in
  the rendering — the stand is a pedestal, not a tray

## 5. Printability / overhangs

Prints upright on its flat base, no supports. Downward-facing area steeper
than 45° was measured per file and fully accounted for:

| Region | Area | Assessment |
|---|---|---|
| 45° base chamfers | 1,358 mm² | Exactly at the 45° standard limit, on the build plate — not a defect |
| Medallion disc lower rim | 109–247 mm² | 5 mm band growing out of the 64° sloped front face; each layer is offset by the face slope |
| Groove end-cap undersides | 13 mm² | 3.2 mm-radius curve inside a 1.3 mm-deep side recess |
| **Unexplained steep overhang** | **0 mm²** | — |

All other surfaces (cradle floor, back wall, front lip, front face) face
upward or are shallower than 45°.

## 6. SCAD ↔ Python cross-check

`src/controller-stand.scad` is the canonical parametric source;
`src/generate_stl.py` builds the same design procedurally. The audit parsed
both files and compared: all 15 shared parameters (stand width 120, base
depth 110, back height 120, medallion radius 26 / position 50 / proud 3 /
embed 2, motif height 1.6, groove offset 9 / width 6.4 / depth 1.3 / run end
84, inlay width 6 / thickness 1.2 / run end 78) — **all match**, and all 10
side-profile points are identical in both files. The generated stand's
bounding box equals the design dimensions exactly (120 × 110 × 120 mm).

Note: no OpenSCAD binary was available in the build environment, so the
.scad was verified by parameter/profile extraction rather than by rendering
it. The STLs on disk come from the Python generator.

## 7. Fixes applied during the audit

1. **Groove breakthrough (fixed):** the first pass ran the side groove to
   s = 97 along the front face; containment checking showed its channel
   crossed the front lip's inner edge near the crest, which would have
   notched the lip. Groove run shortened to s = 84 and the inlay to s = 78;
   re-audit confirms the channel is now fully inside the profile and the
   inlay fully inside the channel.
2. **Stripe fit (verified):** inlay 6.0 mm wide × 1.2 mm thick vs. groove
   6.4 mm wide × 1.3 mm deep — 0.4 mm width clearance, sits 0.1 mm below
   flush.

## 8. README accuracy

Every number in README.md was checked against this audit: dimensions
(§2), display angle and cradle clearances (§4), medallion size and emboss
(§3/§6), groove and inlay dimensions (§7), the no-supports claim (§5), and
the solid-model volume behind the filament estimate (947 cm³, §1 — the
~350 g figure is the expected slicer output at 3 walls / 15–20% infill,
not a mesh measurement).

## Not verified

- No physical test print has been run; controller fit is verified
  geometrically against the controller's published dimensions, not against
  a printed part.
- The .scad file has not been rendered by OpenSCAD (no binary available);
  it is numerically identical to the generator that produced the STLs.
