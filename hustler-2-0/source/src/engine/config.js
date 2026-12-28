// From Byrnes Pool Hall (Vonderau Games). Attaches to window.BPH.

// Byrnes Pool Hall — shared constants and table geometry. Loaded first.
// World units: meters. Origin = table center. Table plane is z = 0 (z up).
// x runs along the LENGTH (head end at -x, foot end at +x). y runs along the WIDTH.
// In three.js the renderer maps world (x, y, z) -> three (x, z_up -> y, y -> z): see contract.
(function () {
  var BPH = (window.BPH = window.BPH || {});
  var L = 2.235, W = 1.1175;              // 8-ft table playing surface (88" x 44")
  var R = 0.028575;                       // ball radius (2.25" diameter)
  var CW = 0.05;                          // cushion depth (nose line -> back of cushion)
  var RAIL = 0.12;                        // wood rail width beyond the cushion
  var dC = 0.118 / Math.SQRT2;            // corner mouth tips offset along each rail (mouth 4.65")
  var jC = 0.06;                          // corner jaw back offset (throat narrows to ~3.95")
  var sTip = 0.066;                       // side mouth half width (mouth 5.2")
  var sBack = 0.061;                      // side jaw back half width
  var hx = L / 2, hy = W / 2;

  // Pockets: 0 top-left corner, 1 top side, 2 top-right corner, 3 bottom-left, 4 bottom side, 5 bottom-right.
  // "top" = -y. x,y = hole center (visual + capture reference); r = hole radius.
  var pockets = [
    { id: 0, type: 'corner', x: -hx - 0.02, y: -hy - 0.02, r: 0.058, mouth: { x: -hx + dC / 2, y: -hy + dC / 2 } },
    { id: 1, type: 'side',   x: 0,          y: -hy - 0.036, r: 0.058, mouth: { x: 0, y: -hy } },
    { id: 2, type: 'corner', x: hx + 0.02,  y: -hy - 0.02, r: 0.058, mouth: { x: hx - dC / 2, y: -hy + dC / 2 } },
    { id: 3, type: 'corner', x: -hx - 0.02, y: hy + 0.02,  r: 0.058, mouth: { x: -hx + dC / 2, y: hy - dC / 2 } },
    { id: 4, type: 'side',   x: 0,          y: hy + 0.036,  r: 0.058, mouth: { x: 0, y: hy } },
    { id: 5, type: 'corner', x: hx + 0.02,  y: hy + 0.02,  r: 0.058, mouth: { x: hx - dC / 2, y: hy - dC / 2 } }
  ];

  // Cushions: polygons [noseA, noseB, backB, backA]. Edges noseA->noseB (the nose, faces the playing
  // surface), noseA->backA and noseB->backB (the pocket jaws) are collision edges; backA->backB is not.
  function P(x, y) { return { x: x, y: y }; }
  var cushions = [
    // top rail, left half (pocket 0 -> 1)
    [P(-hx + dC, -hy), P(-sTip, -hy), P(-sBack, -hy - CW), P(-hx + dC - jC, -hy - CW)],
    // top rail, right half (1 -> 2)
    [P(sTip, -hy), P(hx - dC, -hy), P(hx - dC + jC, -hy - CW), P(sBack, -hy - CW)],
    // bottom rail, left half (3 -> 4)
    [P(-hx + dC, hy), P(-sTip, hy), P(-sBack, hy + CW), P(-hx + dC - jC, hy + CW)],
    // bottom rail, right half (4 -> 5)
    [P(sTip, hy), P(hx - dC, hy), P(hx - dC + jC, hy + CW), P(sBack, hy + CW)],
    // head (left) end rail (0 -> 3)
    [P(-hx, -hy + dC), P(-hx, hy - dC), P(-hx - CW, hy - dC + jC), P(-hx - CW, -hy + dC - jC)],
    // foot (right) end rail (2 -> 5)
    [P(hx, -hy + dC), P(hx, hy - dC), P(hx + CW, hy - dC + jC), P(hx + CW, -hy + dC - jC)]
  ];

  BPH.T = {
    L: L, W: W, R: R, CW: CW, RAIL: RAIL,
    hx: hx, hy: hy,
    headX: -L / 4,            // head string (kitchen is x < headX)
    footX: L / 4,             // foot spot at (footX, 0)
    pockets: pockets,
    cushions: cushions,
    // outer edge of the wooden frame
    frame: { x0: -hx - CW - RAIL, x1: hx + CW + RAIL, y0: -hy - CW - RAIL, y1: hy + CW + RAIL },
    railTopZ: 0.037,          // cushion nose height above slate (~1.45", 63.5% of ball dia)
    railWoodZ: 0.045,         // top of wood rail
    maxSpeed: 9.0             // m/s, hardest break
  };

  // Ball ids: 0 cue, 1-7 solids, 8 eight, 9-15 stripes.
  BPH.BALL_COLORS = ['#f4f1e6', '#f2c200', '#1446b8', '#d0261c', '#5a2a8c', '#f06a12', '#0f7a3e', '#7a1c22',
    '#121212', '#f2c200', '#1446b8', '#d0261c', '#5a2a8c', '#f06a12', '#0f7a3e', '#7a1c22'];
  BPH.isSolid = function (id) { return id >= 1 && id <= 7; };
  BPH.isStripe = function (id) { return id >= 9 && id <= 15; };

  BPH.FELT = '#1d5fa6';          // tournament blue (his pick)
  BPH.NAMES = ['Christopher', 'John'];
  BPH.SIGN_TEXT = 'Byrnes Pool Hall';
})();

;
