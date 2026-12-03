/* Unicorn Joust 2 - all drawing: riders, props, platforms, backgrounds. Pure canvas, no images. */
window.UJ = window.UJ || {};
UJ.Art = (() => {
  const TAU = Math.PI * 2;
  const FONT = '"Fredoka","SF Pro Rounded",ui-rounded,"Avenir Next","Arial Rounded MT Bold",system-ui,sans-serif';
  const RS = 1.15; // rider art scale in world units

  function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function shade(hex, a) {
    let [r, g, b] = hexToRgb(hex);
    if (a < 0) { r *= 1 + a; g *= 1 + a; b *= 1 + a; } else { r += (255 - r) * a; g += (255 - g) * a; b += (255 - b) * a; }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }
  function rgba(hex, al) { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${al})`; }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); }
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- Riders ----------
  function wing(c, P, ang, front, s) {
    c.save(); c.translate(-2, -9); c.rotate(ang);
    const g = c.createLinearGradient(0, 0, -40, -30);
    g.addColorStop(0, front ? P.wing[0] : shade(P.wing[1], -0.15)); g.addColorStop(1, front ? P.wing[1] : shade(P.wing[1], -0.3));
    c.fillStyle = g;
    for (let k = 3; k >= 0; k--) { ell(c, -10 - k * 8, -12 - k * 4, 17 - k * 1.8, 6.2, -0.45 - k * 0.16); c.fill(); }
    c.strokeStyle = front ? "rgba(255,255,255,.6)" : "rgba(0,0,0,.15)"; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-18, -14, -38, -22); c.stroke();
    c.restore();
  }
  function leg(c, x, y, a1, a2, col, hoof) {
    c.save(); c.translate(x, y); c.rotate(a1);
    c.strokeStyle = col; c.lineWidth = 7; c.lineCap = "round";
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 9); c.stroke();
    c.translate(0, 9); c.rotate(a2);
    c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 9); c.stroke();
    c.fillStyle = hoof; rr(c, -4, 8, 8, 5, 2); c.fill();
    c.restore();
  }

  function rider(c, e, t) {
    const P = e.pal, s = (e.scale || 1) * RS, dir = e.dir || 1;
    const fly = !e.grounded, sp = Math.min(1, Math.abs(e.vx) / 3);
    const seed = e.seed || 0;
    const bob = fly ? Math.sin(t * 0.13 + seed) * 2.2 : Math.sin(t * 0.4 + seed) * 1.4 * sp;
    c.save();
    c.translate(e.x, e.y + bob);
    c.scale(dir * s, s);
    if (e.tilt) c.rotate(e.tilt);
    const wingAng = e.wingAng == null ? -0.3 : e.wingAng;

    // tail
    for (let i = 0; i < P.mane.length; i++) {
      const w = Math.sin(t * 0.17 + i * 0.7 + seed) * (fly ? 6 : 3);
      c.strokeStyle = P.mane[i]; c.lineWidth = 6.5 - i * 0.5; c.lineCap = "round";
      c.beginPath(); c.moveTo(-33, -3 + i * 1.6);
      c.bezierCurveTo(-50, -12 + i * 3 + w * 0.3, -60, 2 + i * 3 + w, -74, (fly ? 4 : 14) + i * 3.4 + w);
      c.stroke();
    }
    wing(c, P, wingAng - 0.25, false, s);

    // legs
    const g = t * 0.42 + seed;
    const dark = shade(P.body, -0.28);
    if (fly) {
      leg(c, -26, 12, 0.9, 0.5, dark, P.hoof); leg(c, -10, 14, 0.7, 0.6, dark, P.hoof);
      leg(c, 16, 13, -0.6, 1.1, P.body, P.hoof); leg(c, 30, 8, -0.9, 1.2, P.body, P.hoof);
    } else {
      const k = sp;
      leg(c, -26, 12, Math.sin(g) * 0.6 * k, Math.max(0, Math.sin(g + 1)) * 0.6 * k, dark, P.hoof);
      leg(c, -10, 14, Math.sin(g + 2.4) * 0.6 * k, Math.max(0, Math.sin(g + 3.4)) * 0.6 * k, dark, P.hoof);
      leg(c, 16, 13, Math.sin(g + 1.2) * 0.6 * k, -Math.max(0, Math.sin(g + 2.2)) * 0.5 * k, P.body, P.hoof);
      leg(c, 30, 8, Math.sin(g + 3.6) * 0.6 * k, -Math.max(0, Math.sin(g + 4.6)) * 0.5 * k, P.body, P.hoof);
    }

    // body
    const bg = c.createRadialGradient(-6, -8, 4, 0, 4, 46);
    bg.addColorStop(0, shade(P.body, 0.45)); bg.addColorStop(0.55, P.body); bg.addColorStop(1, shade(P.body, -0.3));
    c.fillStyle = bg; ell(c, 0, 4, 40, 21, -0.06); c.fill();
    // neck
    c.beginPath(); c.moveTo(18, -8); c.bezierCurveTo(26, -30, 38, -42, 48, -38); c.lineTo(52, -24); c.bezierCurveTo(44, -18, 40, -4, 36, 14); c.closePath(); c.fill();
    // head
    const hg = c.createLinearGradient(40, -44, 64, -16);
    hg.addColorStop(0, shade(P.body, 0.35)); hg.addColorStop(1, shade(P.body, -0.1));
    c.fillStyle = hg; ell(c, 52, -31, 19, 13, -0.32); c.fill();
    c.fillStyle = P.muzzle; ell(c, 64, -24, 10.5, 8.5, -0.2); c.fill();
    c.fillStyle = "rgba(0,0,0,.45)"; ell(c, 69, -25, 1.6, 1.2); c.fill();
    if (P.grumpy) { c.strokeStyle = "rgba(0,0,0,.5)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(62, -18); c.quadraticCurveTo(66, -21, 70, -18); c.stroke(); }
    else { c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(62, -19); c.quadraticCurveTo(66, -15, 70, -20); c.stroke();
      c.fillStyle = "rgba(255,120,150,.35)"; ell(c, 57, -25, 4.5, 3); c.fill(); }
    // ear
    c.fillStyle = shade(P.body, 0.1); c.beginPath(); c.moveTo(42, -40); c.lineTo(45, -56); c.lineTo(51, -41); c.closePath(); c.fill();
    c.fillStyle = P.muzzle; c.beginPath(); c.moveTo(44, -42); c.lineTo(45.5, -51); c.lineTo(48.5, -42); c.closePath(); c.fill();
    // eye
    const blink = (Math.floor(t + seed * 50) % 220) < 6;
    if (blink) { c.strokeStyle = "#1b1530"; c.lineWidth = 2; c.beginPath(); c.moveTo(49, -33); c.lineTo(57, -33); c.stroke(); }
    else {
      c.fillStyle = "#fff"; ell(c, 53, -33, 4.8, 5.6); c.fill();
      c.fillStyle = "#1b1530"; ell(c, 54.3, -32.5, 3, 3.8); c.fill();
      c.fillStyle = "#fff"; ell(c, 55.3, -34.2, 1.2, 1.4); c.fill();
    }
    c.strokeStyle = "#1b1530"; c.lineWidth = 2; c.lineCap = "round";
    if (P.grumpy) { c.beginPath(); c.moveTo(47, -42); c.lineTo(58, -37); c.stroke(); }
    else { c.beginPath(); c.moveTo(50, -38.5); c.lineTo(48, -41); c.moveTo(53, -39.5); c.lineTo(52.5, -42.5); c.stroke(); }
    // horn
    c.save();
    const golden = e.horn > 0;
    if (golden) { c.shadowColor = "#ffd43b"; c.shadowBlur = 16; }
    const tipX = golden ? 86 : 76, tipY = golden ? -80 : -68;
    const hgr = c.createLinearGradient(56, -40, tipX, tipY);
    hgr.addColorStop(0, golden ? "#fff3bf" : P.horn[0]); hgr.addColorStop(1, golden ? "#fab005" : P.horn[1]);
    c.fillStyle = hgr; c.beginPath(); c.moveTo(54, -40); c.lineTo(61, -44); c.lineTo(tipX, tipY); c.closePath(); c.fill();
    c.restore();
    c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 1.2;
    for (let i = 1; i < 4; i++) { const f = i / 4.3; c.beginPath(); c.moveTo(54 + (tipX - 54) * f, -40 + (tipY + 40) * f + 2); c.lineTo(61 + (tipX - 61) * f, -44 + (tipY + 44) * f - 1); c.stroke(); }
    // mane on neck
    for (let i = 0; i < P.mane.length; i++) {
      const w = Math.sin(t * 0.2 + i * 0.8 + seed) * (fly ? 4 : 2) - (fly ? 3 : 0);
      c.strokeStyle = P.mane[i]; c.lineWidth = 6 - i * 0.4; c.lineCap = "round";
      c.beginPath(); c.moveTo(44 - i * 1.5, -46 + i * 1.5);
      c.bezierCurveTo(36 - i * 2 + w, -38 + i * 3, 28 - i * 2 + w, -26 + i * 3, 18 - i * 1.5 + w * 1.6, -8 + i * 2.4);
      c.stroke();
    }
    c.strokeStyle = P.mane[0]; c.lineWidth = 5; c.beginPath(); c.moveTo(46, -45); c.quadraticCurveTo(52, -47, 55, -41); c.stroke();

    // front wing
    wing(c, P, wingAng, true, s);

    // saddle
    c.fillStyle = P.saddle; rr(c, -19, -14, 36, 15, 6); c.fill();
    c.strokeStyle = P.hoof; c.lineWidth = 2; rr(c, -17, -12, 32, 11, 4); c.stroke();

    // rider
    const ag = c.createLinearGradient(-8, -50, 10, -12);
    ag.addColorStop(0, shade(P.armor, 0.5)); ag.addColorStop(0.5, P.armor); ag.addColorStop(1, P.armorDark);
    c.strokeStyle = P.armorDark; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.moveTo(0, -14); c.lineTo(7, 2); c.stroke();
    c.fillStyle = ag; rr(c, -8, -38, 17, 26, 7); c.fill();
    c.fillStyle = P.saddle; c.fillRect(-8, -18, 17, 3.5);
    // shield on back arm
    c.fillStyle = shade(P.armorDark, 0.1); ell(c, -9, -24, 7.5, 9); c.fill();
    c.fillStyle = P.plume; ell(c, -9, -24, 4, 5); c.fill();
    // lance
    c.save();
    const lx0 = 8, ly0 = -26, lx1 = golden ? 92 : 82, ly1 = -44;
    c.translate(lx0, ly0); const la = Math.atan2(ly1 - ly0, lx1 - lx0); c.rotate(la);
    const L = Math.hypot(lx1 - lx0, ly1 - ly0);
    const lg = c.createLinearGradient(0, -4, 0, 4); lg.addColorStop(0, "#fff"); lg.addColorStop(1, golden ? "#f59f00" : "#ced4da");
    c.fillStyle = lg; c.beginPath(); c.moveTo(0, -4.2); c.lineTo(L, 0); c.lineTo(0, 4.2); c.closePath(); c.fill();
    c.fillStyle = P.pennant;
    for (let i = 1; i < 5; i++) { const x = i * L / 6, h = 4.2 * (1 - x / L); c.beginPath(); c.moveTo(x, -h); c.lineTo(x + 5, -h * 0.9); c.lineTo(x + 2, h); c.lineTo(x - 3, h); c.closePath(); c.fill(); }
    c.fillStyle = shade(P.armor, -0.1); c.beginPath(); c.moveTo(10, 0); c.lineTo(3, -8); c.lineTo(3, 8); c.closePath(); c.fill();
    // pennant flag
    const fw = Math.sin(t * 0.35 + seed) * 3;
    c.fillStyle = P.pennant; c.beginPath(); c.moveTo(18, -3); c.quadraticCurveTo(10, -12 + fw, 0, -14 + fw * 1.4); c.lineTo(4, -8 + fw); c.quadraticCurveTo(10, -6 + fw * 0.5, 18, 0); c.closePath(); c.fill();
    c.restore();
    // arm
    c.strokeStyle = P.armor; c.lineWidth = 5.5; c.beginPath(); c.moveTo(2, -32); c.lineTo(10, -26); c.stroke();
    // head + helmet
    if (P.grumpy && !P.crown) {
      c.fillStyle = ag; rr(c, -9, -60, 19, 20, 4); c.fill();
      c.fillStyle = shade(P.armorDark, -0.2); c.fillRect(-9, -52, 19, 4);
      c.fillStyle = "#fff"; ell(c, 3, -50, 1.8, 1.4); c.fill(); ell(c, 7.5, -50, 1.8, 1.4); c.fill();
      c.strokeStyle = "#fff"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(1, -53); c.lineTo(5, -51.5); c.moveTo(9.5, -53); c.lineTo(6, -51.5); c.stroke();
      c.fillStyle = P.plume; ell(c, 0, -62, 3.5, 5, -0.4); c.fill();
    } else {
      c.fillStyle = ag; ell(c, 1, -48, 10, 10.5); c.fill();
      c.fillStyle = "rgba(20,16,40,.75)"; rr(c, 1, -50, 11, 3.6, 1.8); c.fill();
      c.fillStyle = "rgba(255,255,255,.55)"; ell(c, -3, -53, 3, 2, -0.6); c.fill();
      if (!P.crown) {
        const pw = Math.sin(t * 0.22 + seed) * 3 + (fly ? 3 : 0);
        c.strokeStyle = P.plume; c.lineWidth = 6; c.lineCap = "round";
        c.beginPath(); c.moveTo(0, -58); c.bezierCurveTo(-6, -70, -16, -68 + pw, -24, -58 + pw); c.stroke();
        c.strokeStyle = shade(P.plume, 0.4); c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(0, -58); c.bezierCurveTo(-6, -68, -14, -66 + pw, -21, -59 + pw); c.stroke();
      }
    }
    if (P.crown) {
      c.fillStyle = "#ffd43b"; c.beginPath(); c.moveTo(-9, -56); c.lineTo(-9, -66); c.lineTo(-4, -61); c.lineTo(1, -69); c.lineTo(6, -61); c.lineTo(11, -66); c.lineTo(11, -56); c.closePath(); c.fill();
      c.fillStyle = "#f03e3e"; ell(c, 1, -59, 2, 2); c.fill();
      c.fillStyle = "#fff"; c.fillRect(-1, -48, 2, 0); // keep path state simple
      // big grumpy mustache for bosses
      c.fillStyle = "#3b2a20"; c.beginPath(); c.ellipse(6, -43, 6, 2.4, 0.3, 0, TAU); c.ellipse(-1, -43, 5, 2.2, -0.3, 0, TAU); c.fill();
    }
    c.restore();
  }

  // ---------- Props ----------
  function egg(c, e, t) {
    const crack = e.crack || 0;
    c.save(); c.translate(e.x, e.y); c.rotate(Math.sin(t * (0.08 + crack * 0.5)) * (0.08 + crack * 0.25));
    const g = c.createRadialGradient(-5, -8, 2, 0, 0, 22);
    g.addColorStop(0, "#ffffff"); g.addColorStop(1, crack > 0.6 ? "#ffd8a8" : "#e7dcf8");
    c.fillStyle = g; ell(c, 0, 0, 14, 18.5); c.fill();
    c.fillStyle = "rgba(160,120,220,.35)";
    [[-5, -6, 2.5], [5, 2, 2], [-2, 8, 1.8], [6, -9, 1.5]].forEach(([x, y, r]) => { ell(c, x, y, r, r); c.fill(); });
    if (crack > 0.25) {
      c.strokeStyle = "#5f3dc4"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-11, -2); c.lineTo(-5, 2); c.lineTo(-1, -4);
      if (crack > 0.55) { c.lineTo(4, 1); c.lineTo(9, -3); } c.stroke();
    }
    c.restore();
  }
  function chick(c, e, t) {
    const hop = Math.abs(Math.sin(t * 0.25 + e.seed)) * 5;
    c.save(); c.translate(e.x, e.y - hop); c.scale(e.dir || 1, 1);
    c.fillStyle = "#f59f00"; c.fillRect(-5, 9 + hop * 0.2, 2.5, 6); c.fillRect(3, 9 + hop * 0.2, 2.5, 6);
    const g = c.createRadialGradient(-4, -6, 2, 0, 0, 16); g.addColorStop(0, "#fff9db"); g.addColorStop(1, "#fcc419");
    c.fillStyle = g; ell(c, 0, 0, 13, 12.5); c.fill();
    c.fillStyle = "#fab005"; ell(c, -9, 2, 5, 3.5, 0.5 + Math.sin(t * 0.6) * 0.3); c.fill();
    c.fillStyle = "#fd7e14"; c.beginPath(); c.moveTo(10, -2); c.lineTo(17, 0); c.lineTo(10, 3); c.closePath(); c.fill();
    c.fillStyle = "#1b1530"; ell(c, 5, -3, 1.8, 2.2); c.fill();
    c.strokeStyle = "#1b1530"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(1, -8); c.lineTo(8, -6); c.stroke();
    // tiny knight helmet
    c.fillStyle = "#adb5bd"; c.beginPath(); c.arc(0, -8, 8, Math.PI, 0); c.closePath(); c.fill();
    c.fillStyle = "#e03131"; ell(c, 0, -17, 2.2, 3.5); c.fill();
    c.restore();
  }
  const PU_COL = { horn: "#ffd43b", shield: "#4dabf7", wings: "#63e6be", heart: "#ff6b8a" };
  function powerup(c, p, t) {
    const col = PU_COL[p.type];
    c.save(); c.translate(p.x, p.y + Math.sin(t * 0.08 + p.seed) * 5);
    const a = p.life < 120 && Math.floor(t / 6) % 2 ? 0.4 : 1; c.globalAlpha = a;
    c.shadowColor = col; c.shadowBlur = 22;
    const g = c.createRadialGradient(-6, -7, 2, 0, 0, 22); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.5, rgba(col, 0.55)); g.addColorStop(1, rgba(col, 0.25));
    c.fillStyle = g; ell(c, 0, 0, 20, 20); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2; ell(c, 0, 0, 20, 20); c.stroke();
    c.fillStyle = shade(col, -0.35); c.strokeStyle = shade(col, -0.35);
    if (p.type === "horn") { c.beginPath(); c.moveTo(-6, 8); c.lineTo(2, 8); c.lineTo(7, -11); c.closePath(); c.fill(); }
    else if (p.type === "shield") { c.beginPath(); c.moveTo(0, -10); c.lineTo(9, -6); c.quadraticCurveTo(8, 6, 0, 11); c.quadraticCurveTo(-8, 6, -9, -6); c.closePath(); c.fill(); }
    else if (p.type === "wings") { for (let k = 0; k < 3; k++) { ell(c, -3 - k * 3, -2 - k * 3, 9 - k, 3.4, -0.6); c.fill(); } }
    else { c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-14, -2, -6, -14, 0, -5); c.bezierCurveTo(6, -14, 14, -2, 0, 9); c.fill(); }
    c.rotate(t * 0.05); c.fillStyle = "#fff";
    for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); ell(c, 26, 0, 2.2, 2.2); c.fill(); }
    c.restore();
  }
  function pie(c, p, t) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0);
    c.fillStyle = "#c2884e"; ell(c, 0, 4, 18, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.ellipse(0, 0, 16, 7, 0, Math.PI, 0); c.fill();
    for (let i = -2; i <= 2; i++) { ell(c, i * 6, -5 + Math.abs(i), 4, 4); c.fill(); }
    c.fillStyle = "#e03131"; ell(c, 0, -9, 3, 3); c.fill();
    c.restore();
  }
  function shard(c, s, t) {
    c.save(); c.translate(s.x, s.y);
    if (s.state === "warn") c.translate(Math.sin(t * 1.7) * 2, 0);
    const g = c.createLinearGradient(-12, -40, 12, 30); g.addColorStop(0, "#e5dbff"); g.addColorStop(0.5, "#9775fa"); g.addColorStop(1, "#5f3dc4");
    c.shadowColor = "#b197fc"; c.shadowBlur = 14; c.fillStyle = g;
    c.beginPath(); c.moveTo(-14, -38); c.lineTo(14, -38); c.lineTo(4, 20); c.lineTo(0, 34); c.lineTo(-4, 20); c.closePath(); c.fill();
    c.shadowBlur = 0; c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.moveTo(-8, -36); c.lineTo(-2, -36); c.lineTo(-1, 18); c.closePath(); c.fill();
    c.restore();
  }

  // ---------- Platforms ----------
  function platformShape(c, w, depth, r, bumps) {
    c.beginPath(); c.moveTo(20, 20); c.lineTo(20 + w, 20);
    const n = Math.max(3, Math.floor(w / 40));
    for (let i = 0; i <= n; i++) {
      const x = 20 + w - (w * i) / n; const edge = Math.min(i, n - i) / (n / 2);
      const y = 20 + 14 + depth * Math.pow(edge, 0.7) + (bumps ? (r() * 10 - 5) * edge : 0);
      c.lineTo(x, y);
    }
    c.closePath();
  }
  function paintPlatform(c, type, w, seed, floor) {
    const r = rng(seed), H = floor ? 120 : 90, depth = floor ? 80 : 34;
    const cx = 20 + w / 2;
    if (type === "grass" || type === "pumpkin") {
      const g = c.createLinearGradient(0, 20, 0, H); g.addColorStop(0, type === "grass" ? "#8b5e3c" : "#5c3d2e"); g.addColorStop(1, type === "grass" ? "#4a2f1f" : "#2b1b16");
      c.fillStyle = g; if (floor) c.fillRect(0, 26, w + 40, H); else { platformShape(c, w, depth, r, true); c.fill(); }
      c.fillStyle = "rgba(0,0,0,.15)"; for (let i = 0; i < w / 18; i++) { ell(c, 25 + r() * w, 34 + r() * (floor ? 70 : 18), 3 + r() * 4, 2 + r() * 2); c.fill(); }
      if (!floor) { c.strokeStyle = type === "grass" ? "#3b2a1a" : "#1e140f"; c.lineWidth = 2; for (let i = 0; i < w / 60; i++) { const x = 30 + r() * (w - 20); c.beginPath(); c.moveTo(x, 36); c.quadraticCurveTo(x + 6, 50, x - 2, 58 + r() * 14); c.stroke(); } }
      const gg = c.createLinearGradient(0, 12, 0, 30); gg.addColorStop(0, type === "grass" ? "#94e65a" : "#5c940d"); gg.addColorStop(1, type === "grass" ? "#2f9e44" : "#2b5a14");
      c.fillStyle = gg; rr(c, 12, 13, w + 16, 15, 7); c.fill();
      c.fillStyle = type === "grass" ? "#b2f2bb" : "#82c91e";
      for (let x = 16; x < w + 24; x += 5 + r() * 4) { c.beginPath(); c.moveTo(x, 16); c.lineTo(x + 2, 8 - r() * 5); c.lineTo(x + 4, 16); c.fill(); }
      if (type === "grass") { for (let i = 0; i < w / 45; i++) { const x = 24 + r() * (w - 8); c.fillStyle = ["#ff8fab", "#fff", "#ffe066", "#d0bfff"][i % 4]; for (let k = 0; k < 5; k++) { ell(c, x + Math.cos(k * 1.26) * 3, 12 + Math.sin(k * 1.26) * 3, 2, 2); c.fill(); } c.fillStyle = "#fab005"; ell(c, x, 12, 1.6, 1.6); c.fill(); } }
      else { for (let i = 0; i < w / 90; i++) { const x = 34 + r() * (w - 30); const pg = c.createRadialGradient(x - 3, 6, 1, x, 9, 11); pg.addColorStop(0, "#ffc078"); pg.addColorStop(1, "#e8590c"); c.fillStyle = pg; ell(c, x, 9, 10, 8); c.fill(); c.fillStyle = "#2b8a3e"; c.fillRect(x - 1, -1, 3, 4); c.fillStyle = "#ffe066"; c.beginPath(); c.moveTo(x - 5, 7); c.lineTo(x - 2, 5); c.lineTo(x - 2, 8); c.fill(); c.beginPath(); c.moveTo(x + 5, 7); c.lineTo(x + 2, 5); c.lineTo(x + 2, 8); c.fill(); } }
    } else if (type === "rock") {
      const g = c.createLinearGradient(0, 14, 0, H); g.addColorStop(0, "#9c8a74"); g.addColorStop(0.45, "#5e4b3c"); g.addColorStop(1, "#2a1d17");
      c.fillStyle = g; platformShape(c, w, depth + 10, r, true); c.fill();
      c.save(); c.clip(); c.fillStyle = "rgba(255,120,40,.28)"; c.fillRect(0, 44, w + 40, H);
      c.fillStyle = "rgba(0,0,0,.22)"; for (let i = 0; i < w / 14; i++) { c.fillRect(22 + r() * w, 26 + r() * 40, 4 + r() * 8, 3 + r() * 4); }
      c.strokeStyle = "#ff922b"; c.lineWidth = 2; c.shadowColor = "#ff6b00"; c.shadowBlur = 8;
      for (let i = 0; i < w / 70; i++) { let x = 30 + r() * (w - 20), y = 40 + r() * 10; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 3; k++) { x += r() * 14 - 7; y += 6 + r() * 6; c.lineTo(x, y); } c.stroke(); }
      c.restore();
      c.fillStyle = "#b8a68e"; rr(c, 14, 12, w + 12, 12, 3); c.fill();
      c.fillStyle = "#d9cbb5"; for (let x = 16; x < w + 18; x += 9 + r() * 10) c.fillRect(x, 12, 5 + r() * 6, 3);
      c.fillStyle = "#6e5d4c"; for (let x = 16; x < w + 20; x += 7 + r() * 9) c.fillRect(x, 21, 4 + r() * 5, 3);
    } else if (type === "cloud") {
      c.fillStyle = "rgba(160,120,220,.35)"; for (let x = 24; x < w + 18; x += 22) { ell(c, x + 4, 32 + r() * 6, 18 + r() * 8, 13); c.fill(); }
      for (let x = 22; x < w + 20; x += 18) {
        const rad = 14 + r() * 9, y = 22 + r() * 6;
        const g = c.createRadialGradient(x - 4, y - 6, 2, x, y, rad); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#ffd6ec");
        c.fillStyle = g; ell(c, x, y, rad, rad * 0.8); c.fill();
      }
      if (floor) { const g = c.createLinearGradient(0, 30, 0, H); g.addColorStop(0, "#ffe3f1"); g.addColorStop(1, "#c5a3ff"); c.fillStyle = g; c.fillRect(0, 34, w + 40, H); }
    } else if (type === "crystal") {
      const g = c.createLinearGradient(0, 20, 0, H); g.addColorStop(0, "#3b3561"); g.addColorStop(1, "#15122b");
      c.fillStyle = g; if (floor) c.fillRect(0, 22, w + 40, H); else { platformShape(c, w, depth + 6, r, true); c.fill(); }
      c.fillStyle = "#56508a"; rr(c, 14, 16, w + 12, 9, 4); c.fill();
      for (let i = 0; i < w / 50; i++) {
        const x = 26 + r() * (w - 12), hh = 10 + r() * 16, col = ["#91a7ff", "#e599f7", "#63e6be"][i % 3];
        c.save(); c.shadowColor = col; c.shadowBlur = 10; c.fillStyle = col;
        c.beginPath(); c.moveTo(x - 5, 18); c.lineTo(x, 18 - hh); c.lineTo(x + 5, 18); c.closePath(); c.fill();
        if (!floor) { c.beginPath(); c.moveTo(x - 4, 38); c.lineTo(x + 1, 38 + hh * 0.9); c.lineTo(x + 5, 38); c.closePath(); c.fill(); }
        c.restore();
      }
    } else if (type === "stone") {
      const g = c.createLinearGradient(0, 18, 0, H); g.addColorStop(0, "#868e96"); g.addColorStop(1, "#343a40");
      c.fillStyle = g; const bh = floor ? H : 44; c.fillRect(16, 18, w + 8, bh);
      c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 1.5;
      for (let y = 18, row = 0; y < 18 + bh; y += 11, row++) { c.beginPath(); c.moveTo(16, y); c.lineTo(w + 24, y); c.stroke(); for (let x = 16 + (row % 2) * 12; x < w + 24; x += 24) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 11); c.stroke(); } }
      c.fillStyle = "#adb5bd"; for (let x = 16; x < w + 18; x += 22) { c.fillRect(x, 8, 13, 12); }
      c.fillStyle = "rgba(255,255,255,.25)"; for (let x = 16; x < w + 18; x += 22) c.fillRect(x, 8, 13, 3);
      c.fillStyle = "rgba(81,207,102,.45)"; for (let i = 0; i < w / 40; i++) { ell(c, 20 + r() * w, 20 + r() * 20, 6, 3); c.fill(); }
      if (!floor) { c.fillStyle = "#343a40"; c.beginPath(); c.moveTo(16, 62); c.lineTo(cx, 84); c.lineTo(w + 24, 62); c.closePath(); c.fill(); }
    } else if (type === "cake") {
      const bh = floor ? H : 38;
      const layers = ["#ffe8cc", "#ff8787", "#ffe8cc", "#ff8787", "#ffe8cc"];
      for (let i = 0; i < 5; i++) { c.fillStyle = layers[i]; c.fillRect(18, 20 + (i * bh) / 5, w + 4, bh / 5 + 1); }
      c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(18, 20 + bh - 4, w + 4, 4);
      c.fillStyle = "#6b3e26"; rr(c, 12, 10, w + 16, 14, 7); c.fill();
      for (let x = 20; x < w + 18; x += 14 + r() * 12) { const d = 6 + r() * 14; rr(c, x, 18, 7, d, 3.5); c.fill(); }
      const cols = ["#ff6b6b", "#ffe066", "#74c0fc", "#b2f2bb", "#fff", "#e599f7"];
      for (let i = 0; i < w / 6; i++) { c.save(); c.translate(16 + r() * (w + 8), 12 + r() * 8); c.rotate(r() * 3); c.fillStyle = cols[i % 6]; c.fillRect(-2.5, -1, 5, 2); c.restore(); }
      if (!floor) { for (let i = 0; i < w / 80; i++) { const x = 30 + r() * (w - 20); c.fillStyle = "#c92a2a"; ell(c, x, 6, 5, 5); c.fill(); c.fillStyle = "#2b8a3e"; c.fillRect(x - 0.5, -2, 1.5, 4); } }
    } else if (type === "ice") {
      const g = c.createLinearGradient(0, 18, 0, H); g.addColorStop(0, "rgba(208,235,255,.95)"); g.addColorStop(1, "rgba(77,171,247,.75)");
      c.fillStyle = g; if (floor) c.fillRect(0, 22, w + 40, H); else { platformShape(c, w, depth - 6, r, false); c.fill(); }
      c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.5; for (let i = 0; i < w / 50; i++) { const x = 30 + r() * w; c.beginPath(); c.moveTo(x, 26); c.lineTo(x + 10, 40); c.lineTo(x + 4, 50); c.stroke(); }
      if (!floor) { c.fillStyle = "rgba(208,235,255,.9)"; for (let x = 26; x < w + 14; x += 16 + r() * 10) { const d = 10 + r() * 18; c.beginPath(); c.moveTo(x - 4, 38); c.lineTo(x, 38 + d); c.lineTo(x + 4, 38); c.fill(); } }
      c.fillStyle = "#fff"; rr(c, 12, 12, w + 16, 13, 6.5); c.fill();
      for (let x = 18; x < w + 20; x += 16) { ell(c, x, 14, 8, 5); c.fill(); }
    } else if (type === "rainbow") {
      const g = c.createLinearGradient(20, 0, 20 + w, 0);
      ["#ff8787", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc"].forEach((col, i) => g.addColorStop(i / 4, col));
      c.save(); c.shadowColor = "#e599f7"; c.shadowBlur = 16;
      c.fillStyle = "rgba(255,255,255,.18)"; rr(c, 16, 14, w + 8, floor ? H : 26, 12); c.fill(); c.restore();
      c.fillStyle = g; rr(c, 14, 12, w + 12, 8, 4); c.fill();
      c.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < w / 30; i++) { const x = 24 + r() * w, y = 26 + r() * (floor ? 60 : 10); ell(c, x, y, 1.5, 1.5); c.fill(); }
    }
  }
  const pcache = new Map();
  function platformSprite(type, w, seed, floor, k) {
    const key = type + "|" + w + "|" + seed + "|" + (floor ? 1 : 0) + "|" + k.toFixed(2);
    let s = pcache.get(key); if (s) return s;
    const H = floor ? 120 : 90;
    s = document.createElement("canvas"); s.width = Math.ceil((w + 40) * k); s.height = Math.ceil(H * k);
    const c = s.getContext("2d"); c.scale(k, k); paintPlatform(c, type, w, seed, floor);
    s.dw = w + 40; s.dh = H;
    if (pcache.size > 120) pcache.clear();
    pcache.set(key, s); return s;
  }

  // ---------- Backgrounds (virtual 1280x720) ----------
  function sky(c, stops) { const g = c.createLinearGradient(0, 0, 0, 720); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(-400, -200, 2080, 1120); }
  function glow(c, x, y, r, col, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function ridge(c, seed, base, amp, col, rough = 1) {
    const r = rng(seed), ph = [r() * 6, r() * 6, r() * 6];
    c.fillStyle = col; c.beginPath(); c.moveTo(-400, 900);
    for (let x = -400; x <= 1680; x += 10) {
      const y = base - amp * (0.55 * Math.sin(x * 0.004 + ph[0]) + 0.3 * Math.sin(x * 0.011 + ph[1]) * rough + 0.15 * Math.sin(x * 0.03 + ph[2]) * rough);
      c.lineTo(x, y);
    }
    c.lineTo(1680, 900); c.closePath(); c.fill();
  }
  function peaks(c, seed, base, h, col, snow) {
    const r = rng(seed); c.fillStyle = col;
    for (let x = -400; x < 1700; x += 140 + r() * 120) {
      const ph = h * (0.6 + r() * 0.5), wd = 160 + r() * 140;
      c.fillStyle = col; c.beginPath(); c.moveTo(x - wd, base); c.lineTo(x, base - ph); c.lineTo(x + wd, base); c.fill();
      if (snow) { c.fillStyle = snow; c.beginPath(); c.moveTo(x - wd * 0.28, base - ph * 0.72); c.lineTo(x, base - ph); c.lineTo(x + wd * 0.28, base - ph * 0.72); c.lineTo(x + wd * 0.1, base - ph * 0.66); c.lineTo(x - wd * 0.05, base - ph * 0.75); c.closePath(); c.fill(); }
    }
  }
  function puff(c, x, y, s, col, col2) {
    const g = c.createLinearGradient(0, y - 40 * s, 0, y + 20 * s); g.addColorStop(0, col); g.addColorStop(1, col2 || col);
    c.fillStyle = g;
    [[0, 0, 40], [35, -12, 32], [70, 0, 36], [-35, 4, 28], [100, 8, 24]].forEach(([dx, dy, rad]) => { ell(c, x + dx * s, y + dy * s, rad * s, rad * s * 0.8); c.fill(); });
  }
  function stars(c, seed, n, maxY) { const r = rng(seed); for (let i = 0; i < n; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = r() < 0.1 ? 2.2 : 1.2; c.fillRect(r() * 1680 - 200, r() * maxY, s, s); } }
  function castle(c, x, base, s, col, windows) {
    c.fillStyle = col;
    const tower = (tx, w, h) => { c.fillRect(tx, base - h, w, h); for (let i = 0; i < w; i += w / 4) c.fillRect(tx + i, base - h - 8 * s, w / 8, 8 * s); c.beginPath(); c.moveTo(tx - 4 * s, base - h - 8 * s); c.lineTo(tx + w / 2, base - h - 40 * s); c.lineTo(tx + w + 4 * s, base - h - 8 * s); c.fill(); };
    c.fillRect(x, base - 90 * s, 220 * s, 90 * s);
    tower(x - 20 * s, 50 * s, 150 * s); tower(x + 190 * s, 50 * s, 170 * s); tower(x + 85 * s, 50 * s, 210 * s);
    if (windows) { c.fillStyle = windows; [[x - 5 * s, base - 120 * s], [x + 100 * s, base - 170 * s], [x + 205 * s, base - 140 * s], [x + 50 * s, base - 60 * s], [x + 150 * s, base - 60 * s]].forEach(([wx, wy]) => { rr(c, wx, wy, 10 * s, 16 * s, 5 * s); c.fill(); }); }
  }

  function background(c, theme) {
    const r = rng(theme * 977 + 13);
    switch (theme) {
      case 10: { // molten pit: classic arcade night over lava
        sky(c, ["#05030f", "#0d0a2b", "#2a0f2e", "#5a1a1a"]);
        stars(c, 41, 220, 420);
        glow(c, 640, 820, 760, "#ff4d00", 0.5); glow(c, 220, 760, 300, "#ff922b", 0.25); glow(c, 1060, 760, 300, "#ff922b", 0.25);
        c.fillStyle = "#1a0f1c"; // jagged far spires
        for (let x = -300; x < 1650; x += 70 + r() * 90) { const h = 120 + r() * 260, wd = 30 + r() * 50; c.beginPath(); c.moveTo(x - wd, 720); c.lineTo(x - wd * 0.3, 720 - h); c.lineTo(x + wd * 0.2, 720 - h - 20 * r()); c.lineTo(x + wd, 720); c.fill(); }
        c.fillStyle = "#2b1420";
        for (let x = -300; x < 1650; x += 110 + r() * 120) { const h = 60 + r() * 140, wd = 50 + r() * 70; c.beginPath(); c.moveTo(x - wd, 720); c.lineTo(x - wd * 0.2, 720 - h); c.lineTo(x + wd * 0.3, 720 - h + 15); c.lineTo(x + wd, 720); c.fill(); }
        c.globalAlpha = 0.5; c.fillStyle = "#ff6b00"; for (let i = 0; i < 40; i++) { c.fillRect(r() * 1500 - 100, 300 + r() * 380, 2, 2); } c.globalAlpha = 1;
        // moon
        glow(c, 1050, 130, 120, "#ffd8a8", 0.35); c.fillStyle = "#ffe8cc"; ell(c, 1050, 130, 34, 34); c.fill(); c.fillStyle = "rgba(180,120,90,.35)"; ell(c, 1040, 122, 8, 8); c.fill(); ell(c, 1062, 142, 6, 6); c.fill();
        break; }
      case 0: // meadow sunrise
        sky(c, ["#3b4cca", "#9775fa", "#ffa8a8", "#ffd8a8"]);
        stars(c, 3, 60, 200);
        glow(c, 930, 470, 380, "#fff3bf", 0.7); glow(c, 930, 470, 90, "#ffffff", 0.95);
        peaks(c, 4, 560, 260, "#b197fc", "#f3d9fa");
        ridge(c, 5, 560, 60, "#8ec07c"); 
        castle(c, 140, 500, 0.55, "#e599f7", "#fff3bf");
        ridge(c, 6, 620, 50, "#5c9e5a");
        c.fillStyle = "#3f7d4f"; for (let i = 0; i < 26; i++) { const x = r() * 1500 - 100, y = 600 + r() * 30; ell(c, x, y - 18, 14, 22); c.fill(); }
        ridge(c, 7, 690, 30, "#2f6b3f");
        break;
      case 1: // cotton candy clouds
        sky(c, ["#74c0fc", "#a5d8ff", "#fcc2d7", "#ffdeeb"]);
        glow(c, 300, 180, 260, "#fff9db", 0.8);
        c.save(); c.globalAlpha = 0.35; c.lineWidth = 22;
        ["#ff8787", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc"].forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.arc(820, 760, 520 - i * 22, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); });
        c.restore();
        for (let i = 0; i < 9; i++) puff(c, r() * 1500 - 100, 520 + r() * 120, 1.2 + r(), "#ffffff", "#ffc9de");
        for (let i = 0; i < 8; i++) puff(c, r() * 1500 - 100, 660 + r() * 60, 1.6 + r(), "#fff0f6", "#e5b3ff");
        break;
      case 2: // crystal caverns
        sky(c, ["#0b0a1f", "#1d1745", "#2b2161", "#120f2a"]);
        for (let i = 0; i < 14; i++) glow(c, r() * 1280, r() * 720, 120 + r() * 160, ["#7048e8", "#0ca678", "#e64980"][i % 3], 0.18);
        c.fillStyle = "#1a1538"; c.beginPath(); c.moveTo(-400, 0);
        for (let x = -400; x < 1700; x += 40) c.lineTo(x, 40 + r() * 50 + (r() < 0.25 ? 70 : 0));
        c.lineTo(1700, -10); c.lineTo(-400, -10); c.fill();
        for (let i = 0; i < 18; i++) {
          const x = r() * 1500 - 100, h = 60 + r() * 140, col = ["#5f3dc4", "#1098ad", "#a61e4d"][i % 3];
          c.save(); c.globalAlpha = 0.55; c.shadowColor = col; c.shadowBlur = 20; c.fillStyle = col;
          c.beginPath(); c.moveTo(x - 18, 720); c.lineTo(x - 6, 720 - h); c.lineTo(x + 8, 720 - h * 0.8); c.lineTo(x + 20, 720); c.fill(); c.restore();
        }
        ridge(c, 9, 700, 40, "#110e26");
        break;
      case 3: // pumpkin patch dusk
        sky(c, ["#1f1442", "#4c2a6e", "#c2255c", "#ff922b"]);
        stars(c, 11, 90, 300);
        glow(c, 980, 260, 300, "#ffa94d", 0.55); 
        c.fillStyle = "#ffd8a8"; ell(c, 980, 260, 95, 95); c.fill(); c.fillStyle = "rgba(230,140,60,.35)"; ell(c, 950, 240, 20, 16); c.fill(); ell(c, 1010, 290, 26, 18); c.fill();
        ridge(c, 12, 560, 70, "#3a1f4f");
        c.fillStyle = "#24123a"; for (let i = 0; i < 7; i++) { const x = r() * 1400, b = 600; c.fillRect(x, b - 120, 10, 120); c.strokeStyle = "#24123a"; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 5, b - 100); c.lineTo(x - 30, b - 150); c.moveTo(x + 5, b - 80); c.lineTo(x + 40, b - 130); c.stroke(); }
        ridge(c, 13, 640, 40, "#2a1638");
        for (let i = 0; i < 14; i++) { const x = r() * 1400 - 60, y = 640 + r() * 50, s = 0.6 + r() * 0.8; glow(c, x, y, 40 * s, "#ff922b", 0.35); c.fillStyle = "#e8590c"; ell(c, x, y, 22 * s, 17 * s); c.fill(); c.fillStyle = "#ffe066"; c.beginPath(); c.moveTo(x - 10 * s, y - 3 * s); c.lineTo(x - 5 * s, y - 9 * s); c.lineTo(x - 2 * s, y - 3 * s); c.fill(); c.beginPath(); c.moveTo(x + 10 * s, y - 3 * s); c.lineTo(x + 5 * s, y - 9 * s); c.lineTo(x + 2 * s, y - 3 * s); c.fill(); c.beginPath(); c.moveTo(x - 9 * s, y + 4 * s); c.lineTo(x + 9 * s, y + 4 * s); c.lineTo(x, y + 9 * s); c.fill(); }
        break;
      case 4: // stormy castle
        sky(c, ["#060a14", "#121b2e", "#24324d", "#3b4a66"]);
        for (let i = 0; i < 10; i++) puff(c, r() * 1500 - 100, 60 + r() * 160, 1.6 + r() * 1.4, "#2b3447", "#1a2133");
        castle(c, 470, 640, 1.25, "#141a26", "#ffd43b");
        ridge(c, 15, 660, 30, "#0e131d");
        break;
      case 5: // lava bakery
        sky(c, ["#2b0f0e", "#5c1d16", "#a8452b", "#ff922b"]);
        glow(c, 640, 760, 600, "#ff6b00", 0.45);
        for (let i = 0; i < 6; i++) { // giant cupcakes
          const x = 80 + i * 230 + r() * 40, b = 640, s = 0.8 + r() * 0.6;
          c.fillStyle = "rgba(60,20,20,.55)"; c.beginPath(); c.moveTo(x - 60 * s, b); c.lineTo(x - 45 * s, b - 90 * s); c.lineTo(x + 45 * s, b - 90 * s); c.lineTo(x + 60 * s, b); c.fill();
          c.fillStyle = "rgba(90,30,40,.55)"; ell(c, x, b - 100 * s, 62 * s, 36 * s); c.fill(); ell(c, x, b - 130 * s, 40 * s, 28 * s); c.fill();
          c.fillStyle = "rgba(201,42,42,.6)"; ell(c, x, b - 162 * s, 12 * s, 12 * s); c.fill();
        }
        for (let i = 0; i < 8; i++) glow(c, r() * 1280, 300 + r() * 300, 60, "#ffd43b", 0.12);
        break;
      case 6: // frozen peaks aurora
        sky(c, ["#06142b", "#0e2a4a", "#1c4b74", "#7fb8d9"]);
        stars(c, 17, 140, 380);
        c.save(); c.globalCompositeOperation = "lighter";
        for (let k = 0; k < 3; k++) { const col = ["#38d9a9", "#9775fa", "#63e6be"][k]; c.strokeStyle = rgba(col, 0.18); c.lineWidth = 50 - k * 12; c.beginPath(); for (let x = -200; x < 1500; x += 20) c.lineTo(x, 150 + k * 40 + Math.sin(x * 0.006 + k) * 50); c.stroke(); }
        c.restore();
        peaks(c, 18, 600, 360, "#3b5b80", "#e7f5ff");
        peaks(c, 19, 650, 240, "#22405e", "#d0ebff");
        ridge(c, 20, 690, 25, "#dbe9f5");
        break;
      case 7: // rainbow throne
        sky(c, ["#12062e", "#2b0f5c", "#5a2a8a", "#c2255c"]);
        stars(c, 21, 220, 600);
        c.save(); c.globalAlpha = 0.55; c.lineWidth = 26; c.globalCompositeOperation = "lighter";
        ["#ff8787", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc"].forEach((col, i) => { c.strokeStyle = rgba(col, 0.55); c.beginPath(); c.arc(640, 860, 640 - i * 26, Math.PI, 0); c.stroke(); });
        c.restore();
        castle(c, 500, 640, 1.1, "rgba(229,153,247,.45)", "#fff3bf");
        glow(c, 640, 330, 180, "#fcc2d7", 0.35);
        ridge(c, 22, 680, 20, "#2b0f5c");
        break;
    }
  }

  // ---------- Text helpers ----------
  function text(c, str, x, y, size, col, o = {}) {
    c.font = `${o.weight || 700} ${size}px ${FONT}`; c.textAlign = o.align || "center"; c.textBaseline = o.base || "middle";
    if (o.stroke) { c.lineJoin = "round"; c.lineWidth = o.strokeW || size * 0.18; c.strokeStyle = o.stroke; c.strokeText(str, x, y); }
    if (o.glow) { c.save(); c.shadowColor = o.glow; c.shadowBlur = o.glowB || 16; c.fillStyle = col; c.fillText(str, x, y); c.restore(); }
    else { c.fillStyle = col; c.fillText(str, x, y); }
  }
  function logo(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const words = ["UNICORN", "JOUST"];
    words.forEach((wd, wi) => {
      const size = wi ? 118 : 86, yy = wi ? 70 : -36;
      c.font = `700 ${size}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
      const width = c.measureText(wd).width; let cx = -width / 2;
      for (let i = 0; i < wd.length; i++) {
        const ch = wd[i], cw = c.measureText(ch).width, by = Math.sin(t * 0.07 + i * 0.6 + wi) * 5;
        const g = c.createLinearGradient(0, yy - size / 2, 0, yy + size / 2);
        const hue = (i * 40 + wi * 160 + t * 0.6) % 360;
        g.addColorStop(0, `hsl(${hue},100%,88%)`); g.addColorStop(1, `hsl(${(hue + 40) % 360},90%,62%)`);
        c.lineJoin = "round"; c.lineWidth = size * 0.2; c.strokeStyle = "#1b1036"; c.strokeText(ch, cx + cw / 2, yy + by);
        c.save(); c.shadowColor = `hsl(${hue},100%,70%)`; c.shadowBlur = 24; c.fillStyle = g; c.fillText(ch, cx + cw / 2, yy + by); c.restore();
        c.fillStyle = "rgba(255,255,255,.35)"; c.fillText(ch, cx + cw / 2 - 2, yy + by - 3); c.fillStyle = g; c.fillText(ch, cx + cw / 2, yy + by);
        cx += cw;
      }
    });
    c.restore();
  }

  return { FONT, RS, TAU, shade, rgba, rr, ell, rng, rider, egg, chick, powerup, pie, shard, platformSprite, background, glow, text, logo, PU_COL };
})();
