# Xbox Controller Display Stand — Gridiron & Neon Wheel Editions

![Design rendering](rendering.png)

A sculptural wedge stand that cradles an Xbox wireless controller upright at
a **70.5° display angle** — built for the game room, designed for a
**FlashForge AD5M** (220 × 220 × 220 mm bed).

The stand is a solid side-profile wedge (120 mm wide × 110 mm deep × 120 mm
tall) with a cradle pocket at the top: the controller's bottom rim seats on
the pocket floor, its back leans on the angled back wall, and the front lip
keeps it from sliding off. A circular medallion (Ø 52 mm) is embossed on the
sloped front face, and a thin accent stripe runs along each side.

## Variants

| File | Medallion |
|---|---|
| `stl/controller-stand-plain.stl` | Blank disc |
| `stl/controller-stand-gridiron.stl` | Football helmet (embossed) |
| `stl/controller-stand-neon-wheel.stl` | Prize wheel — ring, 12 spokes, hub (embossed) |
| `stl/stripe-inlay.stl` | Accent stripe inlay — **print 2**, one per side |

## The two-color stripe

The stripe is **not** a filament swap. Each side face of the stand has a
shallow groove (6.4 mm wide × 1.3 mm deep) that follows the front face.
Print `stripe-inlay.stl` twice in a contrasting filament (the rendering uses
a neon green against navy), then glue each strip into its groove with a drop
of CA glue. The inlay is 6.0 mm wide × 1.2 mm thick, so it sits just below
flush. The strip is symmetric — the same file serves both sides.

Colors are filament choices, not part of the model: the rendering's look is
**deep navy PLA** for the stand and **neon green PLA** for the inlays.

## Print settings (FlashForge AD5M, PLA)

- **Layer height:** 0.20 mm (0.16 mm if you want the medallion crisper)
- **Walls:** 3 perimeters
- **Infill:** 15–20% gyroid or grid — the model is a solid wedge in the file;
  your slicer's infill setting decides the real material use
- **Supports:** none. The stand prints upright on its base exactly as
  modeled; the audit (see `AUDIT.md`) found no unexplained overhangs
  steeper than 45°
- **Orientation:** as modeled, flat base on the bed — do not rotate
- **Estimated filament:** ~350 g per stand at the settings above (solid-model
  volume is 947 cm³; the inlay is under 1 g each)
- **Bed fit:** the stand is 120 × 110 mm on the plate — comfortably inside
  the AD5M's 220 × 220 mm with ~100 mm to spare on the longest axis

## Dimensions

- Stand: **120 (W) × 110 (D) × 120 (H) mm**
- Cradle: pocket floor seat 26.2 mm, pocket opening 28.2 mm, back wall at
  70.5° — sized for an Xbox wireless controller (152 × 103 mm, ~55 mm at
  the grips). The controller's ~20 mm bottom rim seats in the pocket with
  ~6 mm of spare room along the floor; the grips rest against the back wall
  and front lip
- Medallion: Ø 52 mm disc, 3 mm proud of the front face, motif embossed a
  further 1.6 mm

## Files

- `src/controller-stand.scad` — canonical parametric OpenSCAD source
  (parameters at the top; set `MEDALLION` to `"plain"`, `"gridiron"` or
  `"neon-wheel"`)
- `src/generate_stl.py` — Python generator (trimesh / shapely / manifold3d)
  that builds the identical design and exports the STLs in ASCII format
- `stl/*.stl` — ready-to-slice models
- `AUDIT.md` — full geometry audit: mesh integrity, wall thickness, cradle
  fit, overhang analysis, and the SCAD↔Python cross-check
- `rendering.png` — the design rendering this project was modeled from

## Note

This design was AI-generated and then machine-audited (see `AUDIT.md` for
exactly what was checked and the numbers). It has not yet been test-printed —
if the controller fit feels off on your first print, the cradle dimensions
are parameters at the top of both source files.
