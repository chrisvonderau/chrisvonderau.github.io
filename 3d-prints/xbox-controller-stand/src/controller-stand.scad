// ============================================================================
// Xbox Controller Display Stand — parametric OpenSCAD source (canonical)
// ----------------------------------------------------------------------------
// A sculptural wedge stand that cradles an Xbox wireless controller upright
// at a ~70.5 degree display angle. Deep navy in the rendering is a filament
// choice (navy PLA); the accent stripe is a separate inlay piece printed in
// a contrasting filament and glued into the side grooves.
//
// This file and src/generate_stl.py describe the SAME design with the SAME
// numbers; AUDIT.md cross-checks them. Units: millimetres.
//
// Medallion variants: set MEDALLION to "plain", "gridiron" (football
// helmet) or "neon-wheel" (prize wheel) and re-render.
// ============================================================================

$fn = 72;

// ---- Parameters (must match generate_stl.py) -------------------------------
STAND_WIDTH   = 120;    // X, across the stand
BASE_DEPTH    = 110;    // Y, front (0) to back (110)
BACK_HEIGHT   = 120;    // Z, top of the back spine
DISPLAY_ANGLE = 70.5;   // cradle back-wall lean, degrees from horizontal

MEDALLION       = "gridiron";  // "plain" | "gridiron" | "neon-wheel"
MEDALLION_RADIUS = 26;
MEDALLION_S      = 50;  // distance along the front face to medallion centre
MEDALLION_PROUD  = 3;   // disc stands this far proud of the front face
MEDALLION_EMBED  = 2;   // disc sinks this far into the body
MOTIF_PROUD      = 1.6; // motif emboss height above the disc face

GROOVE_OFFSET = 9;      // groove centreline distance behind the front face
GROOVE_WIDTH  = 6.4;
GROOVE_DEPTH  = 1.3;
GROOVE_S0 = 7;  GROOVE_S1 = 84;    // groove run along the face (stops below the lip)
INLAY_WIDTH = 6;
INLAY_THICK = 1.2;
INLAY_S0 = 10;    INLAY_S1 = 78;

// Side profile in (depth, height), counter-clockwise from the front-bottom
// chamfer. The cradle notch sits between the front lip (44,94) and the back
// wall down to (81,72); the pocket floor runs (81,72) -> (56,64).
PROFILE = [
    [0,   4],     // front-bottom chamfer, top end
    [4,   0],     // front-bottom chamfer, bottom end
    [106, 0],     // base
    [110, 4],     // back-bottom chamfer
    [110, 116],   // back face
    [106, 120],   // back-top chamfer
    [98,  120],   // top plateau, front edge
    [81,  72],    // cradle back wall, bottom
    [56,  64],    // cradle floor, front edge
    [44,  94]     // front lip, top
];

// Front face line (0,4) -> (44,94); its angle drives the medallion/groove
// placement frames below.
FACE_P0 = [0, 4];
FACE_P1 = [44, 94];
FACE_D  = FACE_P1 - FACE_P0;
FACE_LEN = norm(FACE_D);
FACE_DIR = FACE_D / FACE_LEN;              // up the face, in (depth, height)
FACE_NORMAL = [-FACE_DIR[1], FACE_DIR[0]]; // outward, in (depth, height)

// ---- Body ------------------------------------------------------------------
module body_profile() polygon(points = PROFILE);

module body() linear_extrude(height = STAND_WIDTH) body_profile();

// ---- Stripe groove ---------------------------------------------------------
// A rounded-end channel following the front face, cut into each side face.
module groove_cutter() {
    c0 = FACE_P0 + FACE_DIR * GROOVE_S0 - FACE_NORMAL * GROOVE_OFFSET;
    c1 = FACE_P0 + FACE_DIR * GROOVE_S1 - FACE_NORMAL * GROOVE_OFFSET;
    hull() {
        translate(c0) circle(r = GROOVE_WIDTH / 2);
        translate(c1) circle(r = GROOVE_WIDTH / 2);
    }
}

module body_with_grooves() {
    difference() {
        body();
        // groove on the x=0 side
        translate([0, 0, -0.5])
            linear_extrude(height = GROOVE_DEPTH + 0.5) groove_cutter();
        // groove on the x=STAND_WIDTH side
        translate([0, 0, STAND_WIDTH - GROOVE_DEPTH])
            linear_extrude(height = GROOVE_DEPTH + 0.5) groove_cutter();
    }
}

// NOTE on axes: in this SCAD build the profile plane is (depth, height) and
// the extrusion runs along +Z, so "width" is Z here. The Python generator
// permutes to (X=width, Y=depth, Z=height); the geometry is identical.

// ---- Medallion -------------------------------------------------------------
// Local medallion frame (same as generate_stl.py): origin on the front-face
// plane at s = MEDALLION_S, local +X across the stand, local +Y up the face,
// local +Z along the outward face normal. The placement matrix maps local
// axes to this build's axes (X=depth, Y=height, Z=width): local X -> global
// +Z (width), local Y -> FACE_DIR, local Z -> FACE_NORMAL.
module medallion_placement() {
    c = FACE_P0 + FACE_DIR * MEDALLION_S;
    multmatrix([
        [0, FACE_DIR[0], FACE_NORMAL[0], c[0]],
        [0, FACE_DIR[1], FACE_NORMAL[1], c[1]],
        [1, 0,           0,              STAND_WIDTH / 2],
        [0, 0,           0,              1]])
        children();
}

module medallion_disc() {
    // Cylinder axis is local +Z; spans -MEDALLION_EMBED..+MEDALLION_PROUD.
    translate([0, 0, -MEDALLION_EMBED])
        cylinder(h = MEDALLION_PROUD + MEDALLION_EMBED, r = MEDALLION_RADIUS);
}

module helmet_motif() {
    // Simplified embossed football helmet in profile (dome + facemask
    // notch + one horizontal bar), extruded MOTIF_PROUD above the disc.
    translate([0, 0, MEDALLION_PROUD]) {
        linear_extrude(height = MOTIF_PROUD)
            polygon(points = [
                [-14, -8], [-15, 2], [-11, 11], [-3, 16], [6, 15], [12, 10],
                [13, 2], [17, 0], [17, -8], [12, -8], [12, -4], [8, -4],
                [8, -8]]);
        translate([12.5, -4.8, MOTIF_PROUD / 2])
            cube([9, 1.8, MOTIF_PROUD], center = true);
    }
}

module wheel_motif() {
    // Prize wheel: outer ring (r 17 / 13.5), 12 spokes, hub (r 4.2).
    translate([0, 0, MEDALLION_PROUD]) {
        linear_extrude(height = MOTIF_PROUD)
            difference() { circle(r = 17); circle(r = 13.5); }
        for (k = [0 : 11])
            rotate([0, 0, k * 30])
                translate([8.25, 0, MOTIF_PROUD / 2])
                    cube([10.5, 2.4, MOTIF_PROUD], center = true);
        translate([0, 0, 0])
            cylinder(h = MOTIF_PROUD, r = 4.2);
    }
}

module medallion() {
    medallion_placement() {
        medallion_disc();
        if (MEDALLION == "gridiron") helmet_motif();
        if (MEDALLION == "neon-wheel") wheel_motif();
    }
}

// ---- Stripe inlay (separate piece; print 2, one per side) ------------------
module stripe_inlay() {
    c0 = FACE_P0 + FACE_DIR * INLAY_S0 - FACE_NORMAL * GROOVE_OFFSET;
    c1 = FACE_P0 + FACE_DIR * INLAY_S1 - FACE_NORMAL * GROOVE_OFFSET;
    linear_extrude(height = INLAY_THICK)
        hull() {
            translate(c0) circle(r = INLAY_WIDTH / 2);
            translate(c1) circle(r = INLAY_WIDTH / 2);
        }
}

// ---- Assembly ---------------------------------------------------------------
stand();            // the stand with the selected medallion
// stripe_inlay();  // uncomment to render the inlay instead

module stand() {
    union() {
        body_with_grooves();
        medallion();
    }
}
