#!/usr/bin/env python3
"""
Xbox Controller Display Stand — procedural STL generator.

Builds the same design described parametrically in controller-stand.scad:
a sculptural wedge stand (side profile extruded across the width) that
cradles an Xbox wireless controller upright at a ~70 degree display angle,
with a circular medallion embossed on the sloped front face and a shallow
groove on each side face that accepts a separately printed stripe inlay.

Outputs (../stl/):
  controller-stand-plain.stl       blank medallion
  controller-stand-gridiron.stl    football-helmet medallion
  controller-stand-neon-wheel.stl  prize-wheel medallion
  stripe-inlay.stl                 accent stripe inlay (print 2, one per side)

Units: millimetres. Requires: trimesh, numpy, shapely, manifold3d.
STLs are written in ASCII format so they stay diff-friendly in git.
"""

import os
import numpy as np
import trimesh
from shapely.geometry import Polygon, Point, LineString

# ---------------------------------------------------------------- parameters
# These numbers MUST match controller-stand.scad (the audit cross-checks them).
STAND_WIDTH   = 120.0   # X, across the stand
BASE_DEPTH    = 110.0   # Y, front (0) to back (110)
BACK_HEIGHT   = 120.0   # Z, top of the back spine
DISPLAY_ANGLE = 70.5    # degrees from horizontal, cradle back-wall lean

# Side profile in the (Y=depth, Z=height) plane, counter-clockwise from the
# front-bottom chamfer. The cradle is the notch between the front lip and the
# back wall: floor from (81,72) to (56,64), front lip up to (44,94).
PROFILE = [
    (0.0,   4.0),    # front-bottom chamfer, top end
    (4.0,   0.0),    # front-bottom chamfer, bottom end
    (106.0, 0.0),    # base
    (110.0, 4.0),    # back-bottom chamfer
    (110.0, 116.0),  # back face
    (106.0, 120.0),  # back-top chamfer
    (98.0,  120.0),  # top plateau, front edge
    (81.0,  72.0),   # cradle back wall, bottom (wall leans at DISPLAY_ANGLE)
    (56.0,  64.0),   # cradle floor, front edge
    (44.0,  94.0),   # front lip, top
]                    # front face closes back to (0,4)

# Front face line: from (0,4) to (44,94).
FACE_P0 = np.array([0.0, 4.0])
FACE_P1 = np.array([44.0, 94.0])
_d = FACE_P1 - FACE_P0
FACE_LEN = float(np.linalg.norm(_d))
FACE_DIR = _d / FACE_LEN                    # (y,z) unit vector along face, up
FACE_NORMAL = np.array([-FACE_DIR[1], FACE_DIR[0]])  # (y,z) outward normal

MEDALLION_RADIUS = 26.0
MEDALLION_S      = 50.0     # distance along the front face to medallion centre
MEDALLION_PROUD  = 3.0      # how far the disc stands proud of the front face
MEDALLION_EMBED  = 2.0      # how far the disc sinks into the body
MOTIF_PROUD      = 1.6      # motif emboss height above the disc face

GROOVE_OFFSET = 9.0         # groove centreline distance behind the front face
GROOVE_WIDTH  = 6.4
GROOVE_DEPTH  = 1.3
GROOVE_S0, GROOVE_S1 = 7.0, 84.0   # groove run along the face (stops below the lip)
INLAY_WIDTH   = 6.0
INLAY_THICK  = 1.2
INLAY_S0, INLAY_S1 = 10.0, 78.0

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "stl")

# Permutation: shapely/extrude space (x=depth, y=height, z=width) -> model
# space (X=width, Y=depth, Z=height). Proper rotation (det +1).
PERM = np.array([[0, 0, 1, 0],
                 [1, 0, 0, 0],
                 [0, 1, 0, 0],
                 [0, 0, 0, 1]], dtype=float)


def extrude_yz(polygon, width):
    """Extrude a shapely polygon drawn in (depth, height) across `width`."""
    mesh = trimesh.creation.extrude_polygon(polygon, height=width)
    mesh.apply_transform(PERM)
    return mesh


def body_mesh():
    return extrude_yz(Polygon(PROFILE), STAND_WIDTH)


def groove_cutters():
    """Two boxes (as extruded rounded-end strips) that carve the side grooves."""
    c0 = FACE_P0 + FACE_DIR * GROOVE_S0 - FACE_NORMAL * GROOVE_OFFSET
    c1 = FACE_P0 + FACE_DIR * GROOVE_S1 - FACE_NORMAL * GROOVE_OFFSET
    strip = LineString([c0, c1]).buffer(GROOVE_WIDTH / 2.0, cap_style=1)
    cutters = []
    for x0 in (-1.0, STAND_WIDTH - GROOVE_DEPTH):
        m = extrude_yz(strip, GROOVE_DEPTH + 1.0)
        m.apply_translation([x0, 0, 0])
        cutters.append(m)
    return cutters


def medallion_transform():
    """Rotation+translation placing local medallion space onto the front face.

    Local frame: X = stand width direction, Y = up the front face,
    Z = outward face normal. Disc centre sits on the face at s=MEDALLION_S,
    shifted so the disc embeds MEDALLION_EMBED and stands MEDALLION_PROUD.
    """
    # Frame origin sits ON the face plane at s = MEDALLION_S; disc geometry
    # is built with local z spanning -MEDALLION_EMBED..+MEDALLION_PROUD.
    centre_yz = FACE_P0 + FACE_DIR * MEDALLION_S
    R = np.eye(4)
    R[0:3, 0] = [1.0, 0.0, 0.0]                                   # local X -> global X
    R[0:3, 1] = [0.0, FACE_DIR[0], FACE_DIR[1]]                    # local Y -> face dir
    R[0:3, 2] = [0.0, FACE_NORMAL[0], FACE_NORMAL[1]]              # local Z -> normal
    R[0:3, 3] = [STAND_WIDTH / 2.0, centre_yz[0], centre_yz[1]]    # origin
    return R


def disc_mesh():
    h = MEDALLION_PROUD + MEDALLION_EMBED
    disc = trimesh.creation.cylinder(radius=MEDALLION_RADIUS, height=h,
                                     sections=72)
    # cylinder is centred on origin; shift so z spans -EMBED..+PROUD
    disc.apply_translation([0, 0, (MEDALLION_PROUD - MEDALLION_EMBED) / 2.0])
    return disc


def helmet_motif():
    """Simplified embossed football helmet, in medallion local frame.

    Drawn in profile: dome with a facemask notch and one horizontal bar.
    Local z spans MEDALLION_PROUD .. MEDALLION_PROUD+MOTIF_PROUD.
    """
    outline = [(-14, -8), (-15, 2), (-11, 11), (-3, 16), (6, 15), (12, 10),
               (13, 2), (17, 0), (17, -8), (12, -8), (12, -4), (8, -4),
               (8, -8)]
    shell = trimesh.creation.extrude_polygon(Polygon(outline),
                                             height=MOTIF_PROUD)
    shell.apply_translation([0, 0, MEDALLION_PROUD])
    bar = trimesh.creation.box(extents=[9.0, 1.8, MOTIF_PROUD])
    bar.apply_translation([12.5, -4.8, MEDALLION_PROUD + MOTIF_PROUD / 2.0])
    return [shell, bar]


def wheel_motif():
    """Prize wheel: outer ring, 12 spokes, hub. Medallion local frame."""
    parts = []
    ring = Point(0, 0).buffer(17.0, resolution=48) \
        .difference(Point(0, 0).buffer(13.5, resolution=48))
    ring_m = trimesh.creation.extrude_polygon(ring, height=MOTIF_PROUD)
    ring_m.apply_translation([0, 0, MEDALLION_PROUD])
    parts.append(ring_m)
    for k in range(12):
        ang = np.deg2rad(k * 30.0)
        spoke = trimesh.creation.box(extents=[10.5, 2.4, MOTIF_PROUD])
        spoke.apply_translation([8.25, 0, MEDALLION_PROUD + MOTIF_PROUD / 2.0])
        rot = trimesh.transformations.rotation_matrix(ang, [0, 0, 1])
        spoke.apply_transform(rot)
        parts.append(spoke)
    hub = trimesh.creation.cylinder(radius=4.2, height=MOTIF_PROUD, sections=32)
    hub.apply_translation([0, 0, MEDALLION_PROUD + MOTIF_PROUD / 2.0])
    parts.append(hub)
    return parts


def build_stand(motif=None):
    body = body_mesh()
    for cutter in groove_cutters():
        body = trimesh.boolean.difference([body, cutter], engine="manifold")
    R = medallion_transform()
    disc = disc_mesh()
    disc.apply_transform(R)
    parts = [body, disc]
    if motif == "gridiron":
        for m in helmet_motif():
            m.apply_transform(R)
            parts.append(m)
    elif motif == "neon-wheel":
        for m in wheel_motif():
            m.apply_transform(R)
            parts.append(m)
    stand = trimesh.boolean.union(parts, engine="manifold")
    stand.merge_vertices()
    return stand


def build_inlay():
    c0 = FACE_P0 + FACE_DIR * INLAY_S0 - FACE_NORMAL * GROOVE_OFFSET
    c1 = FACE_P0 + FACE_DIR * INLAY_S1 - FACE_NORMAL * GROOVE_OFFSET
    strip = LineString([c0, c1]).buffer(INLAY_WIDTH / 2.0, cap_style=1)
    return extrude_yz(strip, INLAY_THICK)


def write_ascii_stl(mesh, path):
    """Write an ASCII STL (keeps the file UTF-8 / git-diff friendly)."""
    normals = mesh.face_normals
    with open(path, "w") as f:
        f.write("solid controller-stand\n")
        for i, face in enumerate(mesh.faces):
            n = normals[i]
            f.write(f"  facet normal {n[0]:.6e} {n[1]:.6e} {n[2]:.6e}\n")
            f.write("    outer loop\n")
            for v in mesh.vertices[face]:
                f.write(f"      vertex {v[0]:.6e} {v[1]:.6e} {v[2]:.6e}\n")
            f.write("    endloop\n  endfacet\n")
        f.write("endsolid controller-stand\n")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    jobs = [("controller-stand-plain.stl", None),
            ("controller-stand-gridiron.stl", "gridiron"),
            ("controller-stand-neon-wheel.stl", "neon-wheel")]
    for name, motif in jobs:
        mesh = build_stand(motif)
        path = os.path.join(OUT_DIR, name)
        write_ascii_stl(mesh, path)
        print(f"{name}: watertight={mesh.is_watertight} "
              f"volume={mesh.volume:,.0f} mm^3 faces={len(mesh.faces)}")
    inlay = build_inlay()
    path = os.path.join(OUT_DIR, "stripe-inlay.stl")
    write_ascii_stl(inlay, path)
    print(f"stripe-inlay.stl: watertight={inlay.is_watertight} "
          f"volume={inlay.volume:,.0f} mm^3 faces={len(inlay.faces)}")


if __name__ == "__main__":
    main()
