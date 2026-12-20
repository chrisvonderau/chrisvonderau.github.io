// ─────────────────────────────────────────────────────────────────────────────────────────────
//  THE CITY OF Z — the alien wreck. Hardest region: three chambers and the Warden.
//
//  Colonel Percy Fawcett walked into the Amazon in 1925 looking for a lost city he called "Z".
//  He found it: a colossal starship, wrecked ages ago and half swallowed by glowing jungle — the
//  oldest thing the black hole ever took. Every door of it was built for a crew, and he is one man.
//
//  Files:  wreck.js (this: world + story flow) · wreck/kit.js (building kit) · wreck/puzzles.js
//          (Prism Hall, Mill, Choir) · wreck/warden.js (the Heart chamber + boss) · wreck/script.js (captions)
//
//  Axes: the party walks +Z. With the camera behind them, world +X is on the LEFT of the screen.
// ─────────────────────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { PAL, CHALK, Batch, mat4, hash, instances, modelInstances, colorMerge, mergeGeos, Glows, LightPool, drawGlyph, drawRune, canvasTex, runeStrip, wrapText, panelBackground, chalk, arrow, makeMural, rasterWalls, makeDoor } from './wreck/kit.js';
import { PrismRoom, Mill, MILL, Choir, CHORD } from './wreck/puzzles.js';
import { WardenFight, CORE } from './wreck/warden.js';
import * as TXT from './wreck/script.js';

const sstep = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;

// Walkable rectangles (1 m grid). Walls are generated around their union.
const RECTS = {
  porch:    { minX: -4, maxX: 4, minZ: -108, maxZ: -98 },
  nave:     { minX: -9, maxX: 9, minZ: -98, maxZ: -66 },
  t1:       { minX: -3, maxX: 3, minZ: -66, maxZ: -62 },
  prism:    { minX: -14, maxX: 14, minZ: -62, maxZ: -30 },
  t2:       { minX: -3, maxX: 3, minZ: -30, maxZ: -26 },
  junction: { minX: -7, maxX: 7, minZ: -26, maxZ: -14 },
  g1: { minX: 7, maxX: 28, minZ: -23, maxZ: -17 }, g2: { minX: 22, maxX: 28, minZ: -17, maxZ: -12 },      // left: the Gallery
  gallery:  { minX: 14, maxX: 38, minZ: -12, maxZ: 18 },
  g3: { minX: 22, maxX: 28, minZ: 18, maxZ: 28 }, g4: { minX: 7, maxX: 28, minZ: 22, maxZ: 28 },
  s1: { minX: -28, maxX: -7, minZ: -23, maxZ: -17 }, s2: { minX: -28, maxX: -22, minZ: -17, maxZ: -12 },  // right: the Spine
  spine:    { minX: -38, maxX: -14, minZ: -12, maxZ: 18 },
  s3: { minX: -28, maxX: -22, minZ: 18, maxZ: 28 }, s4: { minX: -28, maxX: -7, minZ: 22, maxZ: 28 },
  rejoin:   { minX: -7, maxX: 7, minZ: 20, maxZ: 30 },
  t3:       { minX: -3, maxX: 3, minZ: 30, maxZ: 34 },
  mill:     { minX: -8, maxX: 8, minZ: 34, maxZ: 70 },
  t4:       { minX: -3, maxX: 3, minZ: 70, maxZ: 74 },
  choir:    { minX: -12, maxX: 12, minZ: 74, maxZ: 100 },
  t5:       { minX: -3, maxX: 3, minZ: 100, maxZ: 104 },
  ante:     { minX: -4, maxX: 4, minZ: 104, maxZ: 116 },
};
const BOUNDS = { minX: -42, maxX: 42, minZ: -108, maxZ: 118 };
const SPAWN = { x: 0, z: -144 }, CAMP = { x: 5.5, z: -111 };

// Ground the party actually walks on: gentle jungle floor outside, dead flat deck inside the ship.
const approachH = (x, z) => {
  const edge = sstep(Math.abs(x), 3, 10), fade = 1 - sstep(z, -113, -104);
  return (Math.sin(x * 0.23 + 1.3) * Math.cos(z * 0.19) * 0.5 + Math.sin(z * 0.11 + x * 0.07) * 0.45 + 0.45) * edge * fade;
};
const heightFn = (x, z) => (z < -104 ? approachH(x, z) : 0);
const mound = (x, z) => 1.5 + Math.sin(x * 0.13 + z * 0.07) * 1.2 + Math.sin(x * 0.31 - z * 0.23) * 0.6;

const KINDS = {
  collector: { id: 'z_collector', hp: 64, hover: 1.15, eye: PAL.teal, stats: { speed: 4.4, rangedDmg: 7, projSpeed: 22, projColor: 0x7fffe0, radius: 0.55 }, ai: { attack: 'ranged', aggro: 28, noLeash: true, rangedRange: 11, keepAway: 5, attackCd: 1.9 }, loot: [{ kind: 'scrap', chance: 0.45 }, { kind: 'ammo', chance: 0.22, amount: 4 }] },
  strider:   { id: 'z_strider', hp: 120, eye: PAL.amber, stats: { speed: 3.0, rangedDmg: 11, projSpeed: 26, projColor: 0xffb060, radius: 0.7, meleeDmg: 14, meleeRange: 2.4 }, ai: { attack: 'both', aggro: 28, noLeash: true, rangedRange: 14, keepAway: 4, attackCd: 2.2, windup: 0.5 }, loot: [{ kind: 'ammo', chance: 0.5, amount: 5 }, { kind: 'scrap', chance: 0.6 }] },
  sentinel:  { id: 'z_sentinel', hp: 240, eye: PAL.red, stats: { speed: 2.7, rangedDmg: 13, projSpeed: 24, projColor: 0xff6a4a, radius: 0.95, meleeDmg: 20, meleeRange: 2.8 }, ai: { attack: 'both', aggro: 32, noLeash: true, rangedRange: 15, keepAway: 3, attackCd: 1.8, windup: 0.55 }, loot: [{ kind: 'ammo', amount: 8 }, { kind: 'health' }, { kind: 'cell', chance: 0.5 }] },
  sleeper:   { id: 'z_sleeper', hp: 84, stats: { speed: 3.7, meleeDmg: 14, meleeRange: 2.1 }, ai: { attack: 'melee', aggro: 32, noLeash: true, attackCd: 1.6, windup: 0.45 }, loot: [{ kind: 'scrap', chance: 0.4 }, { kind: 'health', chance: 0.2 }] },
};

function registerCast(ctx) {
  const CR = 'assets/models/creatures/', guardian = (accent, build = 1) => ({ kind: 'guardian', suit: 0x10141c, trim: 0x0a0c12, accent, build });
  const echo = ctx.chars.get('echo') || {};
  ctx.chars.register({
    z_collector: { id: 'z_collector', name: 'Collector', height: 0.8, model: CR + 'robot_enemy_flying_gun.glb', look: guardian(0x35ffd0, 0.8), walkSpeed: 2, runSpeed: 4.4 },
    z_strider:   { id: 'z_strider', name: 'Strider', height: 1.55, model: CR + 'robot_enemy_2legs_gun.glb', look: guardian(0xffb060), walkSpeed: 1.6, runSpeed: 3 },
    z_sentinel:  { id: 'z_sentinel', name: 'Sentinel', height: 2.3, model: CR + 'robot_enemy_large_gun.glb', look: guardian(0xff6a4a, 1.25), walkSpeed: 1.6, runSpeed: 2.7 },
    z_sleeper:   Object.assign({}, echo, { id: 'z_sleeper', name: 'Sleeper', look: guardian(0xffa040), tints: [{ match: /^Swat_Black$/, color: 0x141a20, rough: 0.35, metal: 0.7 }, { match: /^Swat$/, color: 0x26323a, rough: 0.4, metal: 0.6 }, { match: /^Skin$/, color: 0x141a20 }, { match: /^Visor$/, color: 0xffa040, emissive: 0xffa040, emissiveIntensity: 3 }] }),
    z_warden:    { id: 'z_warden', name: 'The Warden', height: 5.6, model: CR + 'mech_george.glb', look: guardian(0x35ffd0, 1.3), tint: 0x9ab4bc, walkSpeed: 2.6, runSpeed: 3.2,
      clipMap: { idle: 'Idle', walk: 'Walk', run: 'Walk', melee: 'Punch', shoot: 'Shoot', death: 'Death', hit: 'HitRecieve_1', jump: 'Jump', fall: 'Idle', cheer: 'Dance', wave: 'Hello', interact: 'Pickup', dodge: 'Jump', aim: 'Idle', talk: 'Idle', sit: 'Idle' } },
  });
}
function registerAudio(ctx) {
  const S = 'assets/audio/sfx/', M = 'assets/audio/music/', reg = {};
  const map = { z_prism: S + 'k_ui_switch_001.m4a', z_gate: S + 'k_scifi_doorOpen_001.m4a', z_gate2: S + 'k_scifi_doorClose_001.m4a', z_roll: S + 'k_scifi_spaceEngineLow_001.m4a', z_thud: S + 'k_scifi_impactMetal_002.m4a', z_anchor: S + 'k_scifi_impactMetal_004.m4a',
    z_voice: S + 'k_ui_bong_001.m4a', z_wrong: S + 'k_ui_error_002.m4a', z_chord: M + 'k_jingles_steel07.m4a', z_wake: S + 'k_scifi_lowFrequency_explosion_000.m4a', z_break: S + 'k_scifi_explosionCrunch_003.m4a', z_charge: S + 'k_scifi_forceField_002.m4a',
    z_bolt: S + 'k_scifi_laserLarge_003.m4a', z_slam: S + 'k_scifi_lowFrequency_explosion_001.m4a', z_windup: S + 'k_scifi_forceField_004.m4a', z_well: S + 'k_scifi_engineCircular_002.m4a', z_shot: S + 'k_scifi_laserRetro_001.m4a', z_relic: S + 'k_ui_confirmation_002.m4a', z_page: S + 'k_rpg_bookFlip1.m4a' };
  for (const k in map) if (ctx.assets.has(map[k])) reg[k] = map[k];
  ctx.audio.register(reg);
  for (const k in reg) ctx.audio.load && ctx.audio.load(reg[k]);
}

/** Robots from the kit are white and orange with a red eye; the city's constructs are dark metal with a lit eye. */
function dressConstruct(a, eye = PAL.teal) {
  const mats = a.visual && a.visual._mats; if (!mats || a.visual.kind !== 'rigged') return;
  const e = new THREE.Color(eye);
  for (const m of mats) {
    const c = m.userData.base || m.color; if (!c || !m.isMeshStandardMaterial) continue;
    if (c.r > 0.45 && c.g < 0.2 && c.b < 0.2) { m.color.copy(e); m.emissive.copy(e); m.emissiveIntensity = 3; }                       // the eye
    else if (c.r > 0.6 && c.g > 0.3 && c.b < 0.3) { m.color.set(0x1d4a4a); m.metalness = 0.8; m.roughness = 0.35; m.emissive.copy(e); m.emissiveIntensity = 0.25; }   // orange trim
    else { m.color.multiply(new THREE.Color(0x4e6268)); m.metalness = Math.max(m.metalness, 0.55); m.roughness = Math.min(m.roughness, 0.5); }
    m.userData.base = m.color.clone(); m.userData.em = m.emissive.clone(); m.userData.emI = m.emissiveIntensity;
  }
}

/** 1925 British explorer: the engine already gives him khaki and a slouch hat; add the moustache, pipe, satchel of maps and puttees. */
function dressFawcett(a) {
  const v = a.visual; if (!v || v.kind !== 'rigged' || !v.attachToBone) return;
  const tryBone = (names, obj, o) => { for (const n of names) if (v.attachToBone(n, obj, o)) return true; return false; };
  // handlebar moustache, pipe (with a lit bowl) and a band on the slouch hat: one mesh on the head bone
  const face = colorMerge([
    // (the realistic Fawcett has his grey beard and moustache in the face texture, so the modelled moustache is for the low-poly rig only)
    ...(v.real ? [] : [[new THREE.ConeGeometry(0.015, 0.08, 6), 0xd6d2c6, mat4(-0.036, 0.062, 0.128, 0, 0, -1.9)], [new THREE.ConeGeometry(0.015, 0.08, 6), 0xd6d2c6, mat4(0.036, 0.062, 0.128, 0, 0, 1.9)]]),
    [new THREE.CylinderGeometry(0.006, 0.006, 0.09, 6), 0x2a1c12, mat4(0.03, 0.028, 0.172, Math.PI / 2 - 0.25, 0, 0)], [new THREE.CylinderGeometry(0.018, 0.013, 0.038, 8), 0x5a3420, mat4(0.03, 0.022, 0.218)],
    [new THREE.CylinderGeometry(0.012, 0.012, 0.006, 8), 0xff6a1a, mat4(0.03, 0.043, 0.218)], [new THREE.CylinderGeometry(0.128, 0.13, 0.03, 14), 0x2e241a, mat4(0, 0.262, 0)],
  ]);
  tryBone(['Head'], face, {});
  // satchel stuffed with rolled maps, slung on the left hip
  const bag = colorMerge([
    [new THREE.BoxGeometry(0.1, 0.24, 0.3), 0x6a4a2a], [new THREE.BoxGeometry(0.106, 0.1, 0.31), 0x4e361e, mat4(0, 0.08, 0)],
    [new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), 0xe8dcb8, mat4(0, 0.2, -0.09, 0.25, 0, -0.12)], [new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), 0xf2e8c8, mat4(0, 0.21, 0, 0.03, 0, 0)], [new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), 0xd8caa0, mat4(0, 0.19, 0.085, -0.2, 0, 0.12)],
    [new THREE.BoxGeometry(0.012, 0.62, 0.035), 0x4e361e, mat4(-0.16, 0.36, 0.02, 0, 0, -0.62)],
  ]);
  tryBone(['Hips', 'Pelvis', 'Root', 'Torso', 'Abdomen'], bag, { pos: [0.25, 0.0, -0.02] });
  // puttees: cloth wound round the lower legs
  for (const side of ['L', 'R']) { const wrap = colorMerge([0, 1, 2, 3].map((k) => [new THREE.CylinderGeometry(0.064 - k * 0.005, 0.06 - k * 0.005, 0.085, 10), k % 2 ? 0x857548 : 0x9a8a5c, mat4(0, -0.05 - k * 0.085, 0)])); tryBone(['LowerLeg' + side, 'Shin' + side, 'Leg' + side], wrap, {}); }
}
// ───────────────────────────────────────────────────────────────────────────── murals (canvas art)
const INK = '#8ff5e0';
const ICON = {
  legion(g, s) { for (let k = -1.5; k <= 1.5; k++) { const x = k * s * 0.42; g.beginPath(); g.arc(x, -s * 0.45, s * 0.11, 0, 6.3); g.moveTo(x, -s * 0.34); g.lineTo(x, s * 0.35); g.stroke(); g.strokeRect(x - s * 0.13, -s * 0.2, s * 0.26, s * 0.4); } g.beginPath(); g.moveTo(-s * 0.8, s * 0.5); g.lineTo(s * 0.8, s * 0.5); g.stroke(); },
  village(g, s) { for (let k = -1; k <= 1; k++) { const x = k * s * 0.55, w = s * 0.36; g.beginPath(); g.rect(x - w / 2, 0, w, s * 0.4); g.moveTo(x - w / 2 - 4, 0); g.lineTo(x, -s * 0.36); g.lineTo(x + w / 2 + 4, 0); g.stroke(); } g.beginPath(); for (let k = -4; k <= 4; k++) { g.moveTo(k * s * 0.2, s * 0.62); g.lineTo(k * s * 0.2, s * 0.44); } g.stroke(); },
  self(g, s) { g.beginPath(); g.arc(0, -s * 0.38, s * 0.15, 0, 6.3); g.moveTo(-s * 0.32, -s * 0.5); g.lineTo(s * 0.32, -s * 0.5); g.moveTo(0, -s * 0.23); g.lineTo(0, s * 0.3); g.lineTo(-s * 0.2, s * 0.7); g.moveTo(0, s * 0.3); g.lineTo(s * 0.2, s * 0.7); g.moveTo(-s * 0.3, 0); g.lineTo(s * 0.3, 0); g.moveTo(s * 0.12, -s * 0.34); g.lineTo(s * 0.34, -s * 0.28); g.stroke(); },
  plane(g, s) { g.beginPath(); g.moveTo(0, -s * 0.7); g.lineTo(0, s * 0.7); g.moveTo(-s * 0.75, -s * 0.12); g.lineTo(s * 0.75, -s * 0.12); g.moveTo(-s * 0.28, s * 0.6); g.lineTo(s * 0.28, s * 0.6); g.stroke(); },
  five(g, s) { for (const [x, y] of [[0, -0.5], [-0.42, -0.05], [0.42, -0.05], [-0.8, 0.42], [0.8, 0.42]]) { g.save(); g.translate(x * s, y * s); ICON.plane(g, s * 0.3); g.restore(); } },
  capsule(g, s) { g.beginPath(); g.moveTo(-s * 0.5, s * 0.5); g.lineTo(-s * 0.22, -s * 0.5); g.lineTo(s * 0.22, -s * 0.5); g.lineTo(s * 0.5, s * 0.5); g.closePath(); g.stroke(); g.beginPath(); g.arc(0, s * 0.05, s * 0.15, 0, 6.3); g.stroke(); },
  rocket(g, s) { g.beginPath(); g.moveTo(0, -s * 0.85); g.quadraticCurveTo(s * 0.26, -s * 0.5, s * 0.2, -s * 0.2); g.lineTo(s * 0.2, s * 0.55); g.lineTo(s * 0.45, s * 0.8); g.lineTo(-s * 0.45, s * 0.8); g.lineTo(-s * 0.2, s * 0.55); g.lineTo(-s * 0.2, -s * 0.2); g.quadraticCurveTo(-s * 0.26, -s * 0.5, 0, -s * 0.85); g.stroke(); },
};
const ARRIVALS = ['legion', 'village', 'self', 'plane', 'five', 'capsule', 'rocket'];

function drawCatalogue(g, W, H) {
  panelBackground(g, W, H, 5);
  const n = 8, cw = (W - 80) / n;
  for (let i = 0; i < n; i++) {
    const cx = 40 + cw * (i + 0.5), cy = 236;
    g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 3.5; g.shadowColor = INK; g.shadowBlur = 10; g.setLineDash(i === n - 1 ? [9, 9] : []);
    g.beginPath(); g.roundRect ? g.roundRect(cx - cw * 0.42, cy - 82, cw * 0.84, 164, 20) : g.rect(cx - cw * 0.42, cy - 82, cw * 0.84, 164); g.stroke(); g.setLineDash([]);
    if (i < n - 1) { g.save(); g.translate(cx, cy); g.lineWidth = 3; ICON[ARRIVALS[i]](g, 44); g.restore(); }
    g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy - 112, 9, 0, 6.3); g.stroke(); g.beginPath(); g.moveTo(cx, cy - 103); g.lineTo(cx, cy - 84); g.stroke();
  }
  g.lineWidth = 3; g.beginPath(); g.moveTo(40, 124); g.lineTo(W - 40, 124); g.stroke();
  chalk(g, 25); g.textAlign = 'center';
  ['AD 117?', 'c. 1590', '1925 (me)', '1937', '1945', '1962', 'LAST WEEK!', ''].forEach((t, i) => g.fillText(t, 40 + cw * (i + 0.5), 348));
  chalk(g, 44); g.textAlign = 'left'; g.fillText('NOT WRECKAGE \u2014 a CATALOGUE.', 52, 64);
  chalk(g, 28, '#ffe9a8'); g.fillText('the wall draws each one as it comes.  who keeps the list?', 54, 420);
  chalk(g, 30, '#ffb0a0'); g.textAlign = 'right'; g.fillText('one niche left. EMPTY. it GLOWS since Tues.', W - 150, 468); arrow(g, W - 140, 462, W - 88, 334);
}

function drawCityMap(g, W, H) {
  panelBackground(g, W, H, 8);
  chalk(g, 34); g.textAlign = 'left'; g.fillText('CITY of Z \u2014 midships', 40, 44); chalk(g, 22, '#d8d4c4'); g.fillText('surveyed P.H.F. 1925 \u2013', 44, 78);
  const box = (x, y, w, h, t, size = 26, col = '#f4f1e4') => { chalk(g, size, col); g.strokeRect(x, y, w, h); g.textAlign = 'center'; g.fillText(t, x + w / 2, y + h / 2); };
  box(432, 410, 160, 62, 'PRISM HALL', 22); chalk(g, 20, '#ffe9a8'); g.textAlign = 'center'; g.fillText('you are here', 512, 492);
  chalk(g, 26); g.beginPath(); g.moveTo(512, 410); g.lineTo(512, 350); g.stroke();
  // left: Gallery
  g.beginPath(); g.moveTo(512, 350); g.lineTo(250, 350); g.lineTo(250, 300); g.stroke(); box(120, 190, 260, 110, '', 26);
  chalk(g, 30); g.textAlign = 'center'; g.fillText('GALLERY', 250, 222); chalk(g, 24, '#f4f1e4'); g.fillText('the SLEEPERS', 250, 254);
  chalk(g, 34, '#ff9a8a'); g.fillText('AVOID !!', 250, 284); g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(180, 304 + k * 7); g.lineTo(322, 302 + k * 7); g.stroke(); }
  chalk(g, 26); g.beginPath(); g.moveTo(250, 190); g.lineTo(250, 132); g.lineTo(440, 132); g.stroke();
  // right: Spine
  g.beginPath(); g.moveTo(512, 350); g.lineTo(774, 350); g.lineTo(774, 300); g.stroke(); box(644, 190, 260, 110, '', 26);
  chalk(g, 30); g.textAlign = 'center'; g.fillText('SPINE', 774, 222); chalk(g, 26, '#b8f5c0'); g.fillText('clear \u2014 3 min', 774, 256); g.fillText('my study \u2713', 774, 286);
  chalk(g, 26); g.beginPath(); g.moveTo(774, 190); g.lineTo(774, 132); g.lineTo(584, 132); g.stroke();
  box(440, 104, 144, 56, 'the MILL', 24); arrow(g, 512, 104, 512, 66, 12); chalk(g, 22); g.textAlign = 'left'; g.fillText('\u2192 the CHOIR \u2192 the HEART', 530, 62); chalk(g, 19, '#d8d4c4'); g.fillText('(never been in)', 760, 86);
  chalk(g, 21, '#ffe9a8'); g.textAlign = 'left'; g.fillText('LEFT', 150, 372); g.textAlign = 'right'; g.fillText('RIGHT', 880, 372);
  chalk(g, 19, '#d8d4c4'); g.textAlign = 'left'; wrapText(g, 'each glass turns the light a corner. the gate wants a man on the plate.', 44, 430, 330, 24);
}

function drawLedger(g, W, H) {
  panelBackground(g, W, H, 13);
  chalk(g, 40); g.textAlign = 'left'; g.fillText('ARRIVALS', 44, 52); chalk(g, 22, '#d8d4c4'); g.fillText('kept by P.H.F.', 300, 58);
  const rows = ['AD 117 \u2014 a legion (Romans!)', 'c. 1590 \u2014 a village, entire', '1925 \u2014 self', '1937 \u2014 aeroplane; a lady flying', '1945 \u2014 FIVE aeroplanes', '1962 \u2014 small capsule, one ape', 'NOW \u2014 a rocket, crew of 4'];
  chalk(g, 26); rows.forEach((t, i) => g.fillText(t, 48, 112 + i * 48));
  // the sum: gaps between arrivals
  const ox = 600, oy = 330; chalk(g, 22); g.beginPath(); g.moveTo(ox, 96); g.lineTo(ox, oy); g.lineTo(980, oy); g.stroke();
  g.fillText('gap (years)', ox + 10, 100); g.textAlign = 'right'; g.fillText('arrivals \u2192', 980, oy + 26);
  const gaps = [1473, 335, 12, 8, 17, 64]; g.beginPath(); gaps.forEach((v, i) => { const x = ox + 40 + i * 62, y = oy - Math.log10(v + 1) / 3.3 * 220; if (i) g.lineTo(x, y); else g.moveTo(x, y); g.fillRect(x - 4, y - 4, 8, 8); }); g.stroke();
  g.setLineDash([8, 8]); g.beginPath(); g.moveTo(ox + 40 + 5 * 62, oy - Math.log10(65) / 3.3 * 220); g.lineTo(ox + 40 + 6 * 62 - 10, oy - 6); g.stroke(); g.setLineDash([]);
  chalk(g, 30, '#ffb0a0'); g.textAlign = 'left'; g.fillText('the gaps SHRINK.', ox + 30, 376); chalk(g, 26, '#ffe9a8'); g.fillText('NOT weather. it CHOOSES.', ox + 30, 414);
  chalk(g, 32, '#ffb0a0'); g.strokeRect(ox + 20, 440, 372, 52); g.fillText('next: SOON.  LARGE.', ox + 36, 467);
  chalk(g, 21, '#d8d4c4'); wrapText(g, 'the Heart hums when one is due. it is humming now.', 48, 462, 480, 26);
}

function drawMillDiagram(g, W, H) {
  g.fillStyle = '#141c1c'; g.fillRect(0, 0, W, H); g.strokeStyle = '#6a5a3a'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
  chalk(g, 44); g.textAlign = 'left'; g.fillText('the MILL', 40, 58); chalk(g, 24, '#d8d4c4'); g.fillText('seen from the door', 280, 64);
  const cx = 300, cy = 380, s = 190; chalk(g, 30); g.lineWidth = 5; g.strokeRect(cx - s, cy - s, s * 2, s * 2);
  chalk(g, 46); g.textAlign = 'center'; g.fillText('I', cx, cy + s + 42); g.fillText('II', cx + s + 48, cy); g.fillText('III', cx, cy - s - 34); g.fillText('IV', cx - s - 48, cy);
  chalk(g, 24, '#d8d4c4'); g.fillText('(floor, now)', cx, cy + s + 86);
  // plates
  chalk(g, 24, '#ffe9a8'); g.lineWidth = 6; g.strokeRect(cx + s - 74, cy - 46, 62, 92); g.fillText('NEAR', cx + s - 150, cy - 16); g.fillText('bridge', cx + s - 150, cy + 14);
  g.strokeRect(cx - s + 12, cy - 46, 62, 92); g.fillText('FAR', cx - s + 150, cy - 16); g.fillText('bridge', cx - s + 150, cy + 14);
  // turn arrow from II down to the floor
  chalk(g, 26, '#b8f5c0'); g.beginPath(); g.arc(cx, cy, s * 0.62, -0.25, Math.PI / 2 - 0.3); g.stroke(); arrow(g, cx + s * 0.62 * Math.cos(Math.PI / 2 - 0.45), cy + s * 0.62 * Math.sin(Math.PI / 2 - 0.45), cx + s * 0.62 * Math.cos(Math.PI / 2 - 0.2), cy + s * 0.62 * Math.sin(Math.PI / 2 - 0.2), 18);
  chalk(g, 28); g.textAlign = 'left'; let y = 150; const x = 600;
  y = wrapText(g, 'SHORT lever: a quarter turn. II comes down.', x, y, 390, 36) + 18;
  y = wrapText(g, 'LONG lever (middle rock): a HALF turn. brings IV down.', x, y, 390, 36) + 12;
  chalk(g, 30, '#ffb0a0'); y = wrapText(g, 'SPRINGS BACK unless held!!', x, y, 390, 38) + 18;
  chalk(g, 26, '#ffe9a8'); y = wrapText(g, 'needs 2 men. I am 1 man.', x, y, 390, 34) + 18;
  chalk(g, 24, '#d8d4c4'); wrapText(g, 'amber console, far side: ANCHORS all of it.', x, y, 390, 32);
}

function drawDoorSong(g, W, H) {
  panelBackground(g, W, H, 21);
  chalk(g, 44); g.textAlign = 'left'; g.fillText('THE DOOR-SONG', 44, 56); chalk(g, 22, '#d8d4c4'); g.fillText('nine years to learn. P.H.F.', 470, 62);
  const names = { river: 'River', ladder: 'Ladder', eye: 'Eye', moons: 'Twin Moons', hand: 'Hand' };
  const put = (name, x, y, num) => { chalk(g, 30); g.lineWidth = 6; drawGlyph(g, name, x, y, 46); chalk(g, 26); g.textAlign = 'center'; g.fillText(names[name], x, y + 84); if (num) { chalk(g, 34, '#ffe9a8'); g.fillText(num, x, y - 78); } };
  put('river', 110, 230, '1'); put('ladder', 268, 230, '2'); put('eye', 426, 230, '3');
  chalk(g, 30); for (const x of [189, 347]) arrow(g, x - 20, 230, x + 20, 230, 12); arrow(g, 505, 230, 545, 230, 12);
  put('moons', 640, 230); put('hand', 800, 230);
  chalk(g, 30, '#ffe9a8'); g.lineWidth = 5; g.beginPath(); g.moveTo(574, 160); g.lineTo(562, 160); g.lineTo(562, 340); g.lineTo(574, 340); g.moveTo(866, 160); g.lineTo(878, 160); g.lineTo(878, 340); g.lineTo(866, 340); g.stroke();
  g.textAlign = 'center'; g.fillText('4 \u2014 TOGETHER!', 720, 132); chalk(g, 24, '#ffe9a8'); g.fillText('two voices at once. I have only the one.', 720, 372);
  // never the tooth
  chalk(g, 28, '#ff9a8a'); g.lineWidth = 6; drawGlyph(g, 'tooth', 945, 240, 38); g.beginPath(); g.moveTo(895, 190); g.lineTo(995, 292); g.moveTo(995, 190); g.lineTo(895, 292); g.stroke();
  g.textAlign = 'center'; g.fillText('NEVER', 945, 330); chalk(g, 20, '#ff9a8a'); g.fillText('never never', 945, 358); g.fillText('NEVER', 945, 382);
  chalk(g, 24, '#d8d4c4'); g.textAlign = 'left'; wrapText(g, 'wrong order wakes the collectors. the Tooth wakes everything.', 48, 440, 760, 30);
}

function drawNiche(g, W, H) {
  panelBackground(g, W, H, 34, '#08161a');
  const cx = W / 2, cy = H / 2 + 20, R = 196;
  g.strokeStyle = INK; g.fillStyle = INK; g.shadowColor = INK; g.shadowBlur = 12; g.lineWidth = 3;
  for (let k = 0; k < 36; k++) { const a = k / 36 * 6.2832; g.beginPath(); g.moveTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62); g.lineTo(cx + Math.cos(a) * (96 + (k % 3) * 14), cy + Math.sin(a) * (96 + (k % 3) * 14)); g.stroke(); }
  g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, 58, 0, 6.3); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, 58, 0, 6.3); g.stroke(); g.beginPath(); g.ellipse(cx, cy, 118, 26, -0.3, 0, 6.3); g.stroke();
  g.fillStyle = INK;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i + 1) / 8 * 6.2832, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    g.lineWidth = 3.5; g.setLineDash(i === 7 ? [8, 8] : []); g.beginPath(); g.arc(x, y, 50, 0, 6.3); g.stroke(); g.setLineDash([]);
    g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 124, cy + Math.sin(a) * 124); g.lineTo(cx + Math.cos(a) * (R - 52), cy + Math.sin(a) * (R - 52)); g.stroke();
    if (i < 7) { g.save(); g.translate(x, y); g.lineWidth = 3; ICON[ARRIVALS[i]](g, 30); g.restore(); }
  }
  g.lineWidth = 3; for (let i = 0; i < 9; i++) { drawRune(g, 400 + i, 70, 60 + i * 60, 17); drawRune(g, 500 + i, W - 70, 60 + i * 60, 17); }
}

// ───────────────────────────────────────────────────────────────────────────── build the world
async function build(ctx) {
  const { world, scene, assets } = ctx, rng = ctx.util.makeRng(1925);
  const R = { ctx, t: 0, skipTo: (stage) => skipTo(R, stage), stage: 'approach', route: null, mapSeen: false, met: false, hoverers: [], relics: [], areas: [], gates: [], cullT: 0, gateT: 0, hinter: null, sporePos: new THREE.Vector3(0, 3, SPAWN.z), busy: false, fawcett: null, sleepers: [], once: {} };
  registerCast(ctx); try { registerAudio(ctx); } catch (_) { /* audio is optional */ }

  // sky: the alien preset, with a ringed giant low ahead and the scar hanging over the Heart
  ctx.env.set('alien', { fog: { color: 0x06262a, density: 0.0125 }, hemiSky: 0x6aa4b0, hemiGround: 0x1a1a34, hemiIntensity: 0.9, sunColor: 0xa6f2e2, sunIntensity: 1.9, sunDir: [0.35, 0.5, -0.75],
    giant: { dir: [0.5, 0.15, 1], size: 0.19, colorA: 0x1c5a58, colorB: 0x3a2258, ring: 0x5aa89c, tilt: -0.32 }, scar: { dir: [-0.14, 0.6, 0.78], size: 0.085, power: 1.0 }, exposure: 1.1 });
  ctx.env.setShadowRange(30);
  ctx.renderer.setBloom({ strength: 0.82, radius: 0.72, threshold: 0.8 });
  world.dusty = true; world.dustColor = 0x2c5550;
  world.stepSoundAt = (x, z) => (z > -108 ? 'step_metal' : null);      // deck plating inside the ship, jungle floor outside
  world.setHeightFn(heightFn);
  world.setBounds({ minX: -40.5, maxX: 40.5, minZ: -150, maxZ: 154.5 });

  const glows = R.glows = new Glows(), lights = R.lights = new LightPool(scene, 5);
  const low = !ctx.quality.bloom;                                   // Low quality: thin out the extras
  // shared materials
  const hullTex = ctx.procTexture({ a: '#27383f', b: '#7d9aa2', scale: 3, octaves: 4, lines: 2, seed: 11, contrast: 1.35 });
  const floorTex = ctx.procTexture({ a: '#1c2a30', b: '#5d777f', scale: 4, octaves: 3, lines: 4, seed: 23, contrast: 1.2 });
  R.hullMat = new THREE.MeshStandardMaterial({ color: 0x86a6ae, map: hullTex.map, bumpMap: hullTex.bumpMap, bumpScale: 1.6, roughness: 0.6, metalness: 0.4 });
  R.floorMat = new THREE.MeshStandardMaterial({ color: 0x5b7178, map: floorTex.map, bumpMap: floorTex.bumpMap, bumpScale: 0.6, roughness: 0.27, metalness: 0.82 });
  R.hullMat.userData.shared = true; R.floorMat.userData.shared = true;      // (breakables dispose what they are made of; these are everybody's)
  R.runeMat = glows.basic(0xffffff, 1.75, { params: { map: runeStrip(3) }, amp: 0.16, speed: 0.8 });
  const trimMat = glows.basic(PAL.teal, 0.8, { amp: 0.3, speed: 0.6 }), lineMat = glows.basic(PAL.teal, 1.15, { amp: 0.38, speed: 1.1 });
  const statics = new THREE.Group(); statics.name = 'z-static'; scene.add(statics);

  // ── walls, floors and the glowing lines along them ─────────────────────────────────────────
  const ras = R.ras = rasterWalls(Object.values(RECTS).concat([{ minX: -22, maxX: 22, minZ: 114, maxZ: 118 }]), BOUNDS);
  const wallB = new Batch(), bandB = new Batch(), trimB = new Batch(), floorB = new Batch(), lineB = new Batch();
  for (const w of ras.walls) {
    if (w.z > 115.4) continue;
    if (w.z > MILL.minZ + 0.5 && w.z < MILL.maxZ - 0.5 && Math.abs(w.x) > 7) continue;        // the Mill has no fixed side walls
    const h = 6.5 + hash(w.x, w.z) * 3.6;
    wallB.box(w.w, h + 1, w.d, w.x, h / 2 - 0.5, w.z);
    bandB.box(w.w + 0.06, 0.46, w.d + 0.06, w.x, 2.75, w.z, 0, 7.2, 0, 0, 0.46);
    trimB.box(w.w + 0.1, 0.1, w.d + 0.1, w.x, h + 0.03, w.z);
    world.addBox(w.x, w.z, w.w, w.d, { top: h });
  }
  for (const [k, r] of Object.entries(RECTS)) {
    if (k === 'mill') continue;
    const w = r.maxX - r.minX, d = r.maxZ - r.minZ, cx = (r.minX + r.maxX) / 2, cz = (r.minZ + r.maxZ) / 2;
    floorB.quad(w, d, cx, 0.02, cz);
    if (w >= 10 && d >= 10) { for (const s of [-1, 1]) { lineB.quad(0.16, d - 1.6, cx + s * (w / 2 - 0.8), 0.045, cz); lineB.quad(w - 1.6, 0.16, cx, 0.045, cz + s * (d / 2 - 0.8)); } }
    else if (d >= w) lineB.quad(0.22, d, cx, 0.045, cz); else lineB.quad(w, 0.22, cx, 0.045, cz);
  }
  // the Mill's end bulkheads (its shell is open at the ends otherwise) and the great torn hull the party walks in through
  for (const z of [33.5, 70.5]) { wallB.box(12, 27, 1, -9.5, 4, z); wallB.box(12, 27, 1, 9.5, 4, z); wallB.box(7, 10, 1, 0, 12.5, z); wallB.box(7, 9, 1, 0, -5, z); }
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, k = Math.floor(i / 2), x = s * (6.2 + k * 3.4 + hash(i, 3) * 1.2), h = 9 + hash(i, 7) * 15 + (k < 3 ? 6 - k * 2 : 0), wd = 3.2 + hash(i, 9) * 1.6;
    wallB.box(wd, h, 1.4, x, h / 2 - 1, -101.4 - hash(i, 5) * 1.6, (hash(i, 11) - 0.5) * 0.25, 4, (hash(i, 13) - 0.5) * 0.14, s * (0.02 + hash(i, 15) * 0.1));
    if (i % 3 === 0) bandB.box(wd + 0.1, 0.46, 1.5, x, 3.2 + hash(i, 4) * 5, -101.4 - hash(i, 5) * 1.6, 0, 7.2, 0, 0, 0.46);
  }
  for (const s of [-1, 1]) { world.addBox(s * 11.2, -103.4, 13.6, 2.2, { top: 9 }); world.addBox(s * 17.6, -128, 1.2, 48, { top: 4, camera: false }); }
  const walls = wallB.build(R.hullMat, { cast: true, receive: true, name: 'z-walls' }); statics.add(walls);
  statics.add(bandB.build(R.runeMat, { receive: false })); statics.add(trimB.build(trimMat, { receive: false }));
  statics.add(floorB.build(R.floorMat, { receive: true, name: 'z-floor' })); statics.add(lineB.build(lineMat, { receive: false }));

  // ── the jungle floor (visual only; heightFn above is what actors stand on) ─────────────────
  {
    const geo = new THREE.PlaneGeometry(132, 330, 44, 110); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, 4);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), lo = new THREE.Color(0x35585a), hi = new THREE.Color(0x7fb4a8), vio = new THREE.Color(0x6a4a8a);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i); let y;
      if (z <= -104) y = Math.abs(x) < 17 ? approachH(x, z) : lerp(approachH(x, z), mound(x, z) + 1.2, sstep(Math.abs(x), 17, 26));
      else if (Math.abs(x) < 15.5 && z > 30.5 && z < 73.5) y = -13;
      else if (Math.hypot(x - CORE.x, z - CORE.z) < 24.5) y = -0.7;
      else { const d = ras.distToFloor(x, z, 5); y = d < 4.4 ? -0.7 : lerp(-0.7, mound(x, z), sstep(d, 4.4, 5)); }
      pos.setY(i, y);
      const n = hash(Math.round(x), Math.round(z)); c.copy(lo).lerp(hi, sstep(y, -0.2, 3) * 0.7 + n * 0.3).lerp(vio, Math.max(0, Math.sin(x * 0.21 + z * 0.13)) * 0.3);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const gm = await assets.pbr('assets/textures/ground/alien_teal', [26, 64]);
    const mat = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.92, metalness: 0 }, gm));
    if (!gm.map) { const t = ctx.procTexture({ a: '#4a6a66', b: '#a8d8cc', scale: 5, octaves: 5, contrast: 1.4, speck: 0.01 }); mat.map = t.map; mat.bumpMap = t.bumpMap; }
    const ground = new THREE.Mesh(geo, mat); ground.receiveShadow = true; ground.name = 'z-ground'; ground.matrixAutoUpdate = false; statics.add(ground);
  }

  // ── ribs: the ship's own, arching over every hall, and colossal broken ones against the sky ──
  {
    const ribs = [], rib = (x, z, r, ry = 0, hk = 1) => ribs.push({ x, y: -0.4, z, ry, sx: r, sy: r * hk, sz: r });
    for (let z = -95.5; z < -66; z += 5.6) rib(0, z, 11.4, 0, 1.08);
    for (let z = -59; z < -30; z += 7) rib(0, z, 16.6, 0, 0.92);
    rib(0, -20, 9.2); rib(0, 25, 9.2);
    for (const s of [-1, 1]) for (let z = -9; z < 18; z += 6.5) rib(s * 26, z, 14.2, 0, 0.95);
    rib(0, 32.6, 17.5, 0, 1.05); rib(0, 71.4, 17.5, 0, 1.05);
    for (let z = 76.5; z < 100; z += 5.5) rib(0, z, 14.3, 0, 1.02);
    for (const z of [106, 110.5, 114.6]) rib(0, z, 6.4, 0, 1.2);
    for (let k = 0; k < 6; k++) if (k !== 3) rib(CORE.x, CORE.z, 22.6, k * Math.PI / 6, 1.06);      // (not the one that would stand in front of the boss camera)
    const ribM = new THREE.MeshStandardMaterial({ color: 0x5f7f88, roughness: 0.5, metalness: 0.55 });
    const im = instances(new THREE.TorusGeometry(1, 0.042, 5, 24, Math.PI), ribM, ribs, { cast: !low, receive: false }); im.name = 'z-ribs'; statics.add(im);
    statics.add(instances(new THREE.TorusGeometry(0.953, 0.011, 3, 24, Math.PI), glows.basic(PAL.teal, 1.0, { amp: 0.4, speed: 0.5 }), ribs));
    // silhouettes (never fogged: they are meant to be seen from the landing site)
    const far = []; const F = (x, z, r, ry, rz, rx = 0) => far.push({ x, y: -6, z, ry, rz, rx, s: r });
    F(-30, 190, 78, 0.15, 0.1); F(40, 230, 96, -0.1, -0.18); F(0, 280, 120, 0.05, 0.04); F(-95, 60, 64, 1.3, 0.3); F(100, 20, 70, 1.75, -0.25); F(-80, -40, 44, 1.1, 0.5); F(85, -70, 40, 2.0, -0.45, 0.2); F(10, 150, 58, 0.3, 0.6);
    const sil = instances(new THREE.TorusGeometry(1, 0.03, 5, 26, 2.25), new THREE.MeshBasicMaterial({ color: 0x030a0c, fog: false }), far); sil.name = 'z-far'; sil.frustumCulled = false; statics.add(sil);
    const silG = instances(new THREE.TorusGeometry(0.967, 0.0035, 3, 26, 2.25), glows.basic(PAL.teal, 0.55, { amp: 0.5, speed: 0.35, params: { fog: false } }), far); silG.frustumCulled = false; statics.add(silG);
  }

  // ── areas: heavy dressing is grouped by stretch of the ship and hidden when far away ───────
  // (z0..z1 is the stretch of the party's own z from which the area can actually be seen: the hull walls hide the rest)
  const area = (name, z0, z1) => { const g = new THREE.Group(); g.name = 'z-' + name; scene.add(g); const a = { name, g, z0, z1 }; R.areas.push(a); return g; };
  const A = { approach: area('approach', -200, -68), nave: area('nave', -150, -26), prism: area('prism', -104, 2), fork: area('fork', -64, 62), mill: area('mill', 8, 104), choir: area('choir', 36, 160), core: area('core', 72, 200) };
  const zArea = (z) => (z < -100 ? 'approach' : z < -64 ? 'nave' : z < -27 ? 'prism' : z < 31 ? 'fork' : z < 72 ? 'mill' : z < 108 ? 'choir' : 'core');

  // ── flora: every plant is an instance; each kind is one draw call per area ─────────────────
  {
    const P = 'assets/models/props/alien/';
    //            file                glow  tips(from,to)  albedo tint
    const KIND = { lamp: ['tree_light_2.glb', 0.95, [0.5, 0.85], 0x56646e], swirl: ['tree_swirl_2.glb', 0.55, [0.4, 1.05], 0x5a5c74], coil: ['tree_floating_3.glb', 0.5, [0.35, 1.1], 0x466a70],
      pod: ['tree_lava.glb', 0.7, [0.3, 1.0], 0x5c5258], twist: ['plant.glb', 0.6, [0.25, 1.1], 0x4e686e], curl: ['bush.glb', 0.45, [0.3, 1.1], 0x5a5a74], ribbon: ['tree_spiral_3.glb', 0.5, [0.35, 1.1], 0x76606a] };
    const beds = {}; const put = (ar, kind, x, z, s, y) => { const k = ar + ':' + kind; (beds[k] || (beds[k] = [])).push({ x, y: y ?? 0, z, ry: rng() * 6.283, rz: (rng() - 0.5) * 0.16, s }); };
    // the approach: a glowing corridor through the canopy
    for (let i = 0; i < (low ? 54 : 70); i++) {
      const z = -152 + rng() * 48, side = rng() < 0.5 ? -1 : 1, band = rng();
      const ax = band < 0.42 ? 5.2 + rng() * 4 : band < 0.8 ? 9 + rng() * 8 : 17 + rng() * 14, x = side * ax;
      if (Math.hypot(x - CAMP.x, z - CAMP.z) < 6) continue;
      const y = (ax < 17 ? approachH(x, z) : lerp(approachH(x, z), mound(x, z) + 1.2, sstep(ax, 17, 26))) - 0.15;
      if (band < 0.42) { const kind = rng.pick(['twist', 'curl', 'lamp', 'twist', 'twist']); put('approach', kind, x, z, kind === 'lamp' ? 0.5 + rng() * 0.35 : 0.7 + rng() * 0.8, y); }
      else if (band < 0.8) { const kind = rng.pick(['lamp', 'lamp', 'ribbon', 'pod', 'swirl', 'curl', 'ribbon']); put('approach', kind, x, z, kind === 'lamp' ? 0.7 + rng() * 0.5 : (kind === 'curl' ? 1.8 : 1.2) + rng() * 1.0, y); if (ax < 16) world.addCircle(x, z, 0.5, { top: 3, camera: false }); }
      else put('approach', rng.pick(['swirl', 'ribbon', 'ribbon', 'swirl', i % 9 ? 'ribbon' : 'coil', 'pod']), x, z, 2.4 + rng() * 1.8, y);
    }
    // outside the hull: giants leaning over the walls
    for (let i = 0, n = 0; i < 900 && n < (low ? 46 : 74); i++) {
      const x = -52 + rng() * 104, z = -100 + rng() * 262, d = ras.distToFloor(x, z, 9);
      if (d < 3.2 || d >= 9 || Math.hypot(x - CORE.x, z - CORE.z) < 25 || (Math.abs(x) < 16.5 && z > 30 && z < 74)) continue;
      put(zArea(z), rng.pick(['swirl', 'ribbon', 'pod', 'ribbon', 'swirl', 'ribbon', n % 7 ? 'swirl' : 'coil']), x, z, 2.6 + rng() * 2.4, mound(x, z) - 0.4); n++;
    }
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + 0.2, r = 27 + rng() * 6; put('core', rng.pick(['swirl', 'pod', 'ribbon']), CORE.x + Math.sin(a) * r, CORE.z + Math.cos(a) * r, 3 + rng() * 2, 0); }
    // inside: small growth creeping along the foot of the walls
    const inside = (r, n, skip) => { for (let i = 0; i < n; i++) { const along = rng(), sideX = rng() < 0.5; let x, z; if (sideX) { x = rng() < 0.5 ? r.minX + 0.9 : r.maxX - 0.9; z = lerp(r.minZ + 1, r.maxZ - 1, along); } else { z = rng() < 0.5 ? r.minZ + 0.9 : r.maxZ - 0.9; x = lerp(r.minX + 1, r.maxX - 1, along); if (Math.abs(x) < 4.5) continue; } if (skip && skip(x, z)) continue; const kind = rng.pick(['twist', 'curl', 'lamp', 'twist', 'pod']); put(zArea(z), kind, x, z, kind === 'lamp' ? 0.45 + rng() * 0.3 : 0.55 + rng() * 0.6, 0.02); } };
    inside(RECTS.nave, 14, (x, z) => x > 7 && Math.abs(z + 82) < 6.5); inside(RECTS.prism, 12, (x, z) => (z > -32 && x < -3) || (x < -12 && Math.abs(z + 41) < 3)); inside(RECTS.junction, 4); inside(RECTS.gallery, 8); inside(RECTS.spine, 8, (x, z) => x < -36 && Math.abs(z - 8) < 5); inside(RECTS.rejoin, 4); inside(RECTS.choir, 10, (x, z) => x > 10 && z < 84); inside(RECTS.ante, 3);
    const jobs = [];
    for (const key in beds) { const [ar, kind] = key.split(':'); jobs.push(modelInstances(ctx, P + KIND[kind][0], beds[key], { glow: KIND[kind][1], tips: KIND[kind][2], tint: KIND[kind][3], glows: glows.list, phase: jobs.length }).then((g) => { if (g) A[ar].add(g); })); }
    await Promise.all(jobs);
    // spore pods: little lanterns scattered wherever something grows (one draw call per area)
    const podGeo = new THREE.SphereGeometry(1, 8, 6), cols = [PAL.teal, PAL.violet, PAL.amber, PAL.cyan].map((c) => new THREE.Color(c)), byArea = {};
    for (const key in beds) { const ar = key.split(':')[0]; for (const t of beds[key]) { if (t.s > 2.4 || rng() < 0.35) continue; const n = 1 + Math.floor(rng() * 3); for (let k = 0; k < n; k++) (byArea[ar] || (byArea[ar] = [])).push({ x: t.x + (rng() - 0.5) * 2.2, y: t.y + 0.1 + rng() * 0.25, z: t.z + (rng() - 0.5) * 2.2, s: 0.07 + rng() * 0.1 }); } }
    for (const ar in byArea) { const im = instances(podGeo, glows.basic(0xffffff, 2.3, { amp: 0.45, speed: 1.7 }), byArea[ar]); byArea[ar].forEach((_, i) => im.setColorAt(i, cols[i % 4])); im.instanceColor.needsUpdate = true; A[ar].add(im); }
  }

  // ── gravity has opinions here: wreckage hangs in the air and turns over slowly ─────────────
  {
    const bits = [], add = (x, y, z, s) => bits.push({ x, y, z, rx: rng() * 6, ry: rng() * 6, rz: rng() * 6, sx: s * (0.5 + rng() * 0.9), sy: s * (0.12 + rng() * 0.25), sz: s * (0.6 + rng() * 1.1) });
    for (let i = 0; i < 9; i++) add(-7 + rng() * 14, 5 + rng() * 5, -96 + rng() * 28, 0.5 + rng() * 0.7);
    for (let i = 0; i < 8; i++) add(-11 + rng() * 22, 6 + rng() * 6, -58 + rng() * 24, 0.5 + rng() * 0.9);
    for (let i = 0; i < 8; i++) add(-10 + rng() * 20, 6 + rng() * 5, 78 + rng() * 20, 0.4 + rng() * 0.8);
    for (let i = 0; i < 14; i++) { const a = rng() * 6.283, r = 6 + rng() * 12; add(CORE.x + Math.sin(a) * r, 9 + rng() * 8, CORE.z + Math.cos(a) * r, 0.4 + rng() * 0.9); }
    for (let i = 0; i < 6; i++) add(-12 + rng() * 24, 4 + rng() * 6, -140 + rng() * 30, 0.4 + rng() * 0.6);
    R.debris = instances(new THREE.OctahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x2c3c44, roughness: 0.5, metalness: 0.7, flatShading: true }), bits); R.debris.matrixAutoUpdate = true; R.debris.frustumCulled = false; scene.add(R.debris);
    // shafts of light falling between the ribs
    const shaftTex = canvasTex(64, 128, (g) => { const img = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const u = Math.abs(x - 31.5) / 31.5, v = y / 127, a = Math.pow(Math.max(0, 1 - u), 2.2) * (0.25 + 0.75 * (1 - v)) * Math.min(1, v * 6 + 0.4); const k = (y * 64 + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = a * 255; } g.putImageData(img, 0, 0); });
    const pa = new THREE.PlaneGeometry(2, 1), pb = new THREE.PlaneGeometry(2, 1); pb.rotateY(Math.PI / 2); const sgB = new Batch(); sgB.g.push(pa, pb); const sg = sgB.build(new THREE.MeshBasicMaterial()).geometry; sg.translate(0, 0.5, 0);
    const shafts = [[-3, -88, 2.4, 0.2], [4, -74, 2, -0.24], [-6, -50, 3, 0.18], [7, -38, 2.4, -0.2], [26, 4, 2.6, 0.2], [-26, 2, 2.6, -0.2], [-5, 82, 2.6, 0.2], [6, 94, 2.2, -0.22], [-9, 128, 3, 0.16], [9, 142, 3, -0.16], [-7, -132, 2.4, 0.22], [8, -120, 2, -0.2]]
      .map(([x, z, r, tilt]) => ({ x, y: -0.2, z, rz: tilt, rx: tilt * 0.6, sx: r, sy: 20, sz: r }));
    const sm = new THREE.MeshBasicMaterial({ color: 0x9ffff0, map: shaftTex, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: true });
    const sh = instances(sg, sm, shafts); sh.renderOrder = 14; sh.frustumCulled = false; scene.add(sh); R.shaftMat = sm;
  }

  // ── light anchors (five real lights hop between these) ─────────────────────────────────────
  for (const [x, y, z, c, i, d] of [[0, 3.5, -139, PAL.teal, 34], [-6, 3, -124, PAL.violet, 30], [0, 5, -91, PAL.teal, 60], [0, 5, -74, PAL.cyan, 55], [-7, 5, -52, PAL.cyan, 70, 34], [7, 5, -40, PAL.teal, 70, 34], [0, 4, -20, PAL.teal, 45],
    [26, 5, -2, PAL.amber, 55], [26, 5, 12, PAL.red, 40], [-26, 5, -2, PAL.teal, 55], [-33, 3.5, 11, PAL.amber, 42], [0, 4, 25, PAL.teal, 42], [0, 5, 37, PAL.teal, 50], [0, 5, 52, PAL.violet, 75, 36], [0, 5, 67, PAL.amber, 50],
    [0, 5.5, 80, PAL.violet, 70, 32], [0, 5, 95, PAL.teal, 50], [0, 4, 110, PAL.teal, 40], [0, 9, 134, PAL.gold, 150, 48], [0, 3.5, 149, PAL.gold, 46], [9, 5, 126, PAL.teal, 46], [-9, 5, 142, PAL.teal, 46]]) lights.add(x, y, z, c, i, d || 28);

  // ── doors ──────────────────────────────────────────────────────────────────────────────────
  const door = (g, o) => { const d = makeDoor(ctx, glows, Object.assign({ hullMat: R.hullMat }, o)); g.add(d.group); return d; };
  R.doorB = door(A.prism, { x: 0, z: -28, w: 6.4, h: 7, color: PAL.teal, eyeY: 1.85 });
  R.gateL = door(A.fork, { x: 8.5, z: -20, w: 6.4, h: 6.5, ry: Math.PI / 2, color: PAL.amber });
  R.gateR = door(A.fork, { x: -8.5, z: -20, w: 6.4, h: 6.5, ry: Math.PI / 2, color: PAL.teal });
  R.doorD = door(A.mill, { x: 0, z: 72, w: 6.4, h: 7, color: PAL.amber });
  R.doorE = door(A.choir, { x: 0, z: 102, w: 6.4, h: 7.4, color: PAL.violet });

  // ── the three chambers and the Heart ───────────────────────────────────────────────────────
  R.prism = new PrismRoom(R); R.prism.build(A.prism);
  R.mill = new Mill(R); R.mill.build(A.mill);
  R.choir = new Choir(R); R.choir.build(A.choir);
  R.fight = new WardenFight(R); R.fight.build(A.core);

  // ── murals ─────────────────────────────────────────────────────────────────────────────────
  const mural = (g, o, label, fn) => { const m = makeMural(glows, o); g.add(m.mesh); m.it = world.addInteractable({ pos: { x: o.x + m.normal.x * 1.6, y: 0, z: o.z + m.normal.z * 1.6 }, radius: 3.4, label, onUse: () => fn(m) }); return m; };
  R.mCatalogue = mural(A.nave, { x: 8.93, y: 3.9, z: -82, ry: -Math.PI / 2, w: 9.6, h: 4.8, draw: drawCatalogue }, 'Study the wall', (m) => examine(R, m, TXT.catalogue(), 'catalogue'));
  R.mMap = mural(A.prism, { x: -8.6, y: 3.7, z: -30.06, ry: Math.PI, w: 8, h: 4, draw: drawCityMap }, 'Read the Colonel\u2019s map', (m) => examine(R, m, TXT.cityMap(), 'map'));
  R.mLedger = mural(A.fork, { x: -37.93, y: 3.6, z: 8, ry: Math.PI / 2, w: 8, h: 4, draw: drawLedger }, 'Read the ledger', (m) => examine(R, m, TXT.ledger(), 'ledger'));
  R.mSong = mural(A.choir, { x: 11.93, y: 3.7, z: 79.5, ry: -Math.PI / 2, w: 8, h: 4, draw: drawDoorSong }, 'Read the door-song', (m) => examine(R, m, TXT.choirChart(), 'song'));
  // the Mill diagram is a chalkboard propped on the first landing
  { const bx = 5.2, bz = 37.8; const back = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.3, 0.12), new THREE.MeshStandardMaterial({ color: 0x4a3a26, roughness: 0.9 })); back.position.set(bx, 2.15, bz + 0.08); back.rotation.x = 0.1; A.mill.add(back);
    R.mMill = mural(A.mill, { x: bx, y: 2.15, z: bz, ry: Math.PI, w: 4.3, h: 3.0, draw: drawMillDiagram, bright: 1.1 }, 'Read the Colonel\u2019s diagram', (m) => examine(R, m, TXT.millDiagram(), 'mill')); R.mMill.mesh.rotation.x = -0.1; world.addBox(bx, bz + 0.1, 4.4, 0.5, { top: 3.6, camera: false }); }
  // the builders' own last panel, behind the cradle: seven niches filled, one waiting
  { const nz = CORE.z + CORE.r - 0.15; const m = makeMural(glows, { x: 0, y: 6.4, z: nz, ry: Math.PI, w: 10, h: 6, draw: drawNiche, bright: 1.1 }); A.core.add(m.mesh); R.mNiche = m;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(10.6, 6.6, 0.9), R.hullMat); slab.position.set(0, 6.4, nz + 0.47); A.core.add(slab);
    const tex = canvasTex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 7; g.shadowColor = '#fff'; g.shadowBlur = 10; g.beginPath(); g.arc(64, 64, 40, 0.6, 5.4); g.stroke(); g.beginPath(); g.arc(64, 64, 20, 3.4, 8.2); g.stroke(); g.beginPath(); g.arc(64, 64, 6, 0, 6.3); g.fill(); });
    R.nicheM = glows.basic(0xffc890, 0.0, { fixed: true, amp: 0.35, speed: 3.2, params: { map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), R.nicheM); q.position.set(0, 6.4 + 176 / 614 * 6, nz - 0.04); q.rotation.y = Math.PI; A.core.add(q); }

  // ── Fawcett's camp at the breach ───────────────────────────────────────────────────────────
  {
    const cy = heightFn(CAMP.x, CAMP.z), fx0 = CAMP.x - 1.6, fz0 = CAMP.z + 1.4, fy0 = heightFn(fx0, fz0);
    { // the campfire: one merged mesh, one flame, one warm light in a cold blue city
      const parts = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; parts.push([new THREE.CylinderGeometry(0.06, 0.07, 0.8, 6), 0x3a2a1a, new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * 0.18, 0.2, Math.sin(a) * 0.18), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.sin(a), 0, Math.cos(a))), new THREE.Vector3(1, 1, 1))]); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; parts.push([new THREE.DodecahedronGeometry(0.13), 0x5a5650, mat4(Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55)]); }
      const logs = colorMerge(parts, { roughness: 0.95 }); logs.position.set(fx0, fy0, fz0); logs.castShadow = false; A.approach.add(logs);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.55, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff9a40).multiplyScalar(1.8), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })); flame.position.set(fx0, fy0 + 0.5, fz0); A.approach.add(flame);
      const light = new THREE.PointLight(0xff9a40, 26, 15, 1.8); light.position.set(fx0, fy0 + 0.7, fz0); A.approach.add(light);
      ctx.fx.emitter({ pos: new THREE.Vector3(fx0, fy0 + 0.6, fz0), rate: 12, count: 1, color: 0xffb050, color2: 0xff3a10, speed: 0.4, up: 1.6, life: 0.7, size: 0.5, size2: 0.05, drag: 0.5, radius: 0.2 });
      ctx.onUpdate((dt, t) => { const f = 0.82 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23.7) * 0.07 + Math.sin(t * 5.1) * 0.05; light.intensity = 26 * f; flame.scale.set(1, 0.85 + f * 0.3, 1); }); }
    const tent = await assets.model('assets/models/props/camp/tent-canvas.glb', { scale: 4.2 }); if (tent) { tent.position.set(CAMP.x + 2.6, cy - 0.05, CAMP.z - 1.2); tent.rotation.y = -2.2; A.approach.add(tent); world.addCircle(CAMP.x + 2.6, CAMP.z - 1.2, 1.5, { top: 2.2, camera: false }); }
    { const parts = []; for (const [dx, dz, s] of [[-3.4, -1.2, 0.8], [-3.0, -2.1, 0.6], [1.0, 3.0, 0.7]]) { const x = CAMP.x + dx, z = CAMP.z + dz, y = heightFn(x, z); parts.push([new THREE.BoxGeometry(s, s, s), 0x7a5c38, mat4(x, y + s / 2, z, 0, dx, 0)], [new THREE.BoxGeometry(s * 1.04, s * 0.08, s * 1.04), 0x32373e, mat4(x, y + s * 0.14, z, 0, dx, 0)], [new THREE.BoxGeometry(s * 1.04, s * 0.08, s * 1.04), 0x32373e, mat4(x, y + s * 0.86, z, 0, dx, 0)]); world.addCircle(x, z, s * 0.6, { top: 1, camera: false }); }
      A.approach.add(colorMerge(parts)); }
    // his survey board: a hundred years of chalk, started on a tent pole
    const board = makeMural(glows, { x: CAMP.x - 3.6, y: cy + 1.5, z: CAMP.z + 3.6, ry: 2.5, w: 1.9, h: 1.3, bright: 1.0, draw: (g, W, H) => { g.fillStyle = '#16201f'; g.fillRect(0, 0, W, H); chalk(g, 330); g.textAlign = 'center'; g.fillText('Z', W / 2, H * 0.4); chalk(g, 92, '#ffe9a8'); g.fillText('found it.  P.H.F.', W / 2, H * 0.84); } });
    A.approach.add(board.mesh); for (const s of [-0.8, 0.8]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 6), new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 0.9 })); leg.position.set(CAMP.x - 3.6 + Math.cos(2.5) * s, cy + 1.0, CAMP.z + 3.6 - Math.sin(2.5) * s); A.approach.add(leg); }
    R.npc = await ctx.spawn.npc('fawcett', { pos: { x: CAMP.x, z: CAMP.z }, yaw: Math.PI + 0.3, marker: true, label: 'Talk to the man at the fire', radius: 3, talk: (npc) => meet(R, npc) });
    dressFawcett(R.npc);
  }

  // ── his study in the Spine: a desk, a pennant he had no business planting, a century of sums ──
  {
    const g = new THREE.Group(); A.fork.add(g);
    const wood = new THREE.MeshStandardMaterial({ color: 0x5a4226, roughness: 0.9 }), paper = new THREE.MeshStandardMaterial({ color: 0xe8dcb8, roughness: 0.95 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.2), wood); desk.position.set(-34.5, 0.95, 13.2); desk.castShadow = true; g.add(desk);
    for (const [dx, dz] of [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), wood); leg.position.set(-34.5 + dx, 0.475, 13.2 + dz); g.add(leg); }
    for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.3), paper); p.position.set(-35.3 + k * 0.42, 1.02 + k * 0.004, 13.1 + Math.sin(k * 2.3) * 0.25); p.rotation.y = Math.sin(k * 1.7) * 0.5; g.add(p); }
    for (let k = 0; k < 4; k++) { const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), paper); roll.position.set(-36.6, 0.5 + k * 0.02, 14.6 + k * 0.14); roll.rotation.set(0.2, 0, 0.3 + k * 0.1); g.add(roll); }
    world.addBox(-34.5, 13.2, 2.8, 1.4, { top: 1.1, camera: false });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 3.2, 6), wood); pole.position.set(-31.5, 1.6, 15.4); g.add(pole);
    const flagT = canvasTex(256, 128, (c) => { c.fillStyle = '#8c2a22'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#f1e6c8'; c.font = '700 84px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Z', 70, 66); c.font = '600 26px Georgia,serif'; c.fillText('R.G.S. 1925', 176, 68); });
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshStandardMaterial({ map: flagT, roughness: 0.9, side: THREE.DoubleSide })); flag.position.set(-30.74, 2.75, 15.4); g.add(flag); R.flag = flag;
  }
  // the Gallery's sleeper pods (instanced kit pieces down both long walls)
  {
    const pods = []; for (let k = 0; k < 6; k++) for (const s of [-1, 1]) pods.push({ x: 26 + s * 10.6, y: 0, z: -8.5 + k * 4.6, ry: s > 0 ? -Math.PI / 2 : Math.PI / 2, s: 1.0 });
    const g = await modelInstances(ctx, 'assets/models/props/scifi/props_pod.glb', pods, { tint: 0x6f8f98, metal: 0.6, rough: 0.4 }); if (g) A.fork.add(g);
    R.podPos = pods; for (const p of pods) world.addCircle(p.x, p.z, 0.95, { top: 3.4, camera: false });
    R.podM = glows.basic(PAL.amber, 0.35, { amp: 0.4, speed: 2 }); A.fork.add(instances(new THREE.SphereGeometry(0.2, 8, 6), R.podM, pods.map((p) => ({ x: p.x + (p.x > 26 ? -0.95 : 0.95), y: 2.9, z: p.z }))));
  }

  // ── supplies: little, and placed where a fight has just been or is about to be ─────────────
  // (the builders' canisters: one mesh each, so a room full of them costs next to nothing)
  const canM = glows.basic(PAL.amber, 1.5, { amp: 0.3, speed: 2 }); canM.userData.shared = true; R.canM = canM;
  const canister = (x, z, loot) => { const g = new THREE.Mesh(mergeGeos([[new THREE.CylinderGeometry(0.42, 0.5, 0.95, 6), mat4(0, 0.475, 0)], [new THREE.CylinderGeometry(0.5, 0.5, 0.1, 6), mat4(0, 0.95, 0)], [new THREE.CylinderGeometry(0.54, 0.54, 0.08, 6), mat4(0, 0.2, 0)]]), R.hullMat); g.castShadow = true;
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.49, 0.07, 6), canM)); g.children[0].position.y = 0.62; g.position.set(x, heightFn(x, z), z); g.rotation.y = hash(x, z) * 3; A[zArea(z)].add(g);
    return world.addBreakable(Object.assign({ object: g, radius: 0.7, hp: 18, color: 0x3a5a5a }, loot ? { loot } : {})); };
  for (const [x, z] of [[-9, -133], [10.5, -118], [-6.5, -94], [6.5, -68.5], [11.5, -59], [-4.5, -16], [32.5, -10.4], [-17, 15.5], [4.5, 22.5], [-9.5, 76.5], [-9.5, 97]]) canister(x, z);
  canister(-2.6, 108, [{ kind: 'ammo', amount: 12 }, { kind: 'health' }]); canister(2.6, 109.5, [{ kind: 'ammo', amount: 10 }, { kind: 'ration' }]);

  // ── relics (hidden; kept across replays) ───────────────────────────────────────────────────
  R.relicGeo = new THREE.OctahedronGeometry(0.26); R.relicRing = new THREE.TorusGeometry(0.42, 0.025, 6, 24); R.relicM = glows.basic(PAL.gold, 2.6, { fixed: true, amp: 0.3, speed: 3 });
  addRelic(R, 'compass', 13.6, -127.5, A.approach); addRelic(R, 'faceplate', 36.4, 16.9, A.fork); addRelic(R, 'notebook', -34.6, 14.7, A.fork, 1.5); addRelic(R, 'boot', 10.7, 86.4, A.choir);
  R.guide = ctx.props.beacon(PAL.amber, 9); R.guide.visible = false; scene.add(R.guide);

  await ctx.chars.preload(['z_collector', 'z_strider', 'z_sentinel', 'z_sleeper', 'z_warden', 'fawcett']);
  wireStory(R);
  ctx.setSpawn(SPAWN.x, SPAWN.z, 0); ctx.setCheckpoint(SPAWN.x, SPAWN.z, 0);
  return R;
}

// ───────────────────────────────────────────────────────────────────────────── small helpers
const bark = (R, a, text, secs = 3.8) => { if (a && !a.removed && text) R.ctx.dialogue.bark(a, text, secs); };
const cpuBuddy = (R) => { const b = R.ctx.party.buddy; return b && !R.ctx.party.p2Human && !b.removed ? b : null; };
const tune = (R, e, n, h) => (R.ctx.difficulty.id === 'easy' ? e : R.ctx.difficulty.id === 'hard' ? h : n);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function fHold(R, x, z) { const f = R.fawcett; if (!f || f.removed || !f.controller || !f.controller.holdAt) return; f.controller.holdAt({ x, z }); f.controller.moving = true; R.fGoal = { x, z, t: 0, stuck: 0 }; }
function fFree(R) { const f = R.fawcett; R.fGoal = null; if (f && !f.removed && f.controller && f.controller.release) f.controller.release(); }
/** Companions have no path-finding: if the Colonel has not reached where he was sent (a wall in the way), put him there. */
function fWatch(R, dt) { const f = R.fawcett, G = R.fGoal; if (!G || !f || f.removed || R.ctx.game.locks.size) return; const d = dist(f.pos, G); if (d < 1.1) { G.t = 0; G.stuck = 0; return; } G.t += dt; if (f.speedNow < 0.6) G.stuck += dt; else G.stuck = 0; if ((G.stuck > 1.4 || G.t > 7) && f.alive) { R.ctx.fx.glow(f.chest, 0x8ff0e0, 10); f.setPos(G.x, G.z, f.yaw); R.ctx.fx.glow(f.chest, 0x8ff0e0, 10); G.t = 0; G.stuck = 0; } }
function showGuide(R, x, z) { R.guide.position.set(x, 0, z); R.guide.visible = true; }
function hideGuide(R) { R.guide.visible = false; }
function gate(R, id, test, fn) { R.gates.push({ id, test, fn, done: false }); }
function setStep(R, i, text) { const o = R.ctx.objectives.current; if (o.steps[i]) { o.steps[i].text = text; R.ctx.hud.setObjective(o); } }

/** TALLY's escalating hints for a chamber. steps: [{at (s since last progress), say: html | () => html, then?: fn, loop?: s}] — quicker on Easy, slower on Hard. */
function makeHinter(R, steps) {
  const k = tune(R, 0.5, 1, 1.7);
  return { t: 0, i: 0,
    reset() { this.t = Math.min(this.t, this.i < steps.length ? steps[this.i].at * k - 16 * k : 0); if (this.t < 0) this.t = 0; },
    bump() { if (this.i < steps.length) this.t = steps[this.i].at * k; },
    update(dt) {
      this.t += dt; if (this.i >= steps.length || this.t < steps[this.i].at * k || R.ctx.game.locks.size) return;
      const s = steps[this.i]; const html = typeof s.say === 'function' ? s.say() : s.say; if (html) R.ctx.tally.hint(html); if (s.then) s.then();
      if (s.loop) this.t = (s.at - s.loop) * k; else this.i++;
    } };
}

function addRelic(R, id, x, z, group, y = 1.0) {
  if (R.ctx.flag('relic_' + id)) return null;
  const g = new THREE.Group(); g.add(new THREE.Mesh(R.relicGeo, R.relicM)); const ring = new THREE.Mesh(R.relicRing, R.relicM); ring.rotation.x = Math.PI / 2; g.add(ring);
  g.position.set(x, heightFn(x, z) + y, z); (group || R.ctx.scene).add(g); const r = { id, g, x, z }; R.relics.push(r); return r;
}
function collectRelic(R, r) {
  const { ctx } = R; R.relics.splice(R.relics.indexOf(r), 1); r.g.parent && r.g.parent.remove(r.g); ctx.flag('relic_' + r.id, true);
  const n = Object.keys(TXT.RELICS).filter((id) => ctx.flag('relic_' + id)).length;
  ctx.fx.pickup(r.g.position, PAL.gold); ctx.audio.sfx('z_relic'); ctx.audio.sfx('pickup'); ctx.inventory.add('scrap', 2); ctx.input.rumbleAll(0.3, 120);
  ctx.toast(`<b>Relic ${n}/6</b> \u2014 ${TXT.RELICS[r.id]}`); ctx.save.commit && ctx.save.commit();
  if (n === 6) ctx.tally.hint('That is every relic in the city. The Colonel would like them back. I have told him they are evidence.');
}

async function spawnFoe(R, kind, x, z, onDeath, o = {}) {
  const { ctx } = R, K = KINDS[kind]; R.hostiles = (R.hostiles || 0) + 1;
  const e = await ctx.spawn.enemy(K.id, Object.assign({ pos: { x, z }, hp: K.hp, stats: K.stats, ai: K.ai, loot: K.loot, onDeath: (a) => { R.hostiles--; if (onDeath) onDeath(a); } }, o));
  if (kind !== 'sleeper') dressConstruct(e, K.eye);
  if (K.hover) { e.visual.root.position.y = K.hover; e._hover = K.hover; e.height += K.hover * 0.85; if (e.plate) e.plate.position.y += K.hover; R.hoverers.push(e); }
  ctx.fx.glow(e.chest, K.eye || PAL.amber, 14);
  return e;
}
async function wave(R, list, onClear, onKill) {
  let dead = 0; const out = [];
  for (const [kind, x, z] of list) out.push(await spawnFoe(R, kind, x, z, () => { dead++; if (onKill) onKill(dead, list.length); if (dead === list.length && onClear) onClear(); }));
  return out;
}

/** Look closely at a wall: the camera frames the mural (upper part of the screen, clear of the captions) while the crew read it. */
async function examine(R, m, lines, key) {
  const { ctx } = R; if (R.examining) return; if (R.hostiles > 0) { ctx.audio.sfx('deny'); ctx.toast('Not while something is shooting at you'); return; }
  R.examining = true; const first = !R.once['ex_' + key]; R.once['ex_' + key] = true;
  await ctx.cutscene(async () => {
    const cam = ctx.cam.cam, fov = 44, aspect = cam.aspect || window.innerWidth / window.innerHeight;
    const visH = Math.max(m.h / 0.62, m.w / 0.94 / aspect), d = visH / (2 * Math.tan(fov * Math.PI / 360)), c = m.pos, n = m.normal, ly = c.y - visH * 0.17;
    ctx.cam.cut({ x: c.x + n.x * d, y: ly, z: c.z + n.z * d }, { x: c.x, y: ly, z: c.z }, fov); ctx.audio.sfx('z_page');
    await ctx.wait(first ? 1.3 : 0.5);
    await ctx.dialogue.say(first ? lines : lines.slice(0, 1), { lock: false });
  });
  R.examining = false;
  if (key === 'map') { R.mapSeen = true; if (first) ctx.tally.hint('Filed: the Colonel\u2019s own map, in the Colonel\u2019s own hand. I expect it will come up.'); }
  if (key === 'catalogue' || key === 'ledger') ctx.flag('saw_' + key, true);
  if (key === 'song' && R.hinter && first) R.hinter.reset();
}

// ───────────────────────────────────────────────────────────────────────────── the story
function wireStory(R) {
  const { ctx } = R, P = R.prism, M = R.mill, C = R.choir, F = R.fight;
  R.hostiles = 0;
  gate(R, 'reveal', (p) => p.z > -131, () => reveal(R));
  gate(R, 'meet', (p) => p.z > -118.5, () => meet(R, R.npc));
  gate(R, 'nave', (p) => p.z > -95.5 && R.fawcett, () => naveFight(R));
  gate(R, 'prism', (p) => p.z > -60.5 && R.naveDone, () => prismIntro(R));
  gate(R, 'fork', (p) => p.z > -25.2 && P.solved && !R.hostiles, () => fork(R));
  gate(R, 'gallery', (p) => R.route === 'trust' && p.x > 15.5 && p.z > -9.5, () => galleryFight(R));
  gate(R, 'spine', (p) => R.route === 'defy' && p.x < -15.5 && p.z > -9.5, () => spineFight(R));
  gate(R, 'rejoin', (p) => p.z > 21 && Math.abs(p.x) < 7.5 && R.routeDone, () => rejoin(R));
  gate(R, 'mill', (p) => p.z > 34.8 && Math.abs(p.x) < 9 && R.routeDone, () => millIntro(R));
  gate(R, 'across', (p) => p.z > 65.6 && Math.abs(p.x) < 9 && !M.anchored, () => { ctx.objectives.done(1); ctx.tally.hint('You are across. The <b>amber console</b> anchors the Mill so the others can follow.'); R.hinter && R.hinter.reset(); });
  gate(R, 'choir', (p) => p.z > 75.4 && M.anchored, () => choirIntro(R));
  gate(R, 'core', (p) => p.z > 116.4 && C.solved && !R.hostiles, () => coreIntro(R));

  // 1. the Prism Hall
  P.onTurn = () => { if (R.hinter) R.hinter.reset(); if (R.guide.visible) { const n = P.nextStep(); if (n) showGuide(R, n.x, n.z); else hideGuide(R); } };
  P.onGate = (open) => { if (open && !R.once.gate) { R.once.gate = true; bark(R, R.fawcett, 'The gate is open! Mind you, I cannot move.', 3.5); } if (R.guide.visible) { const n = P.nextStep(); if (n) showGuide(R, n.x, n.z); } };
  P.onSolved = () => prismSolved(R);
  P.onSecret = () => { ctx.toast('<b>A hidden receiver</b> answers the light'); ctx.audio.sfx('z_chord'); ctx.cam.shake(0.15, 0.3); const r = addRelic(R, 'lens', -11.2, -44.5, null); if (r) { ctx.fx.ring({ x: r.x, y: 0, z: r.z }, { color: PAL.amber, radius: 4 }); ctx.tally.hint(TXT.prismSecret); } };
  // 2. the Mill
  M.onRoll = (face, lifted) => {
    if (!R.once.roll) { R.once.roll = true; const b = ctx.party.buddy; if (b) bark(R, b, TXT.millFirstRoll[b.charId] || 'Whoa!'); }
    if (lifted.some((a) => a.isPlayer) && !R.once.air) { R.once.air = true; ctx.tally.nearMiss('vonderau', TXT.millAir); }
    if (M.bridged(1) && R.stage === 'mill') ctx.objectives.done(0);
    if (R.hinter) R.hinter.reset(); hideGuide(R);
  };
  M.onLever = () => {
    const b = cpuBuddy(R);
    if (b && b.controller && b.controller.holdAt) { M.holder = b; R.leverHolder = b; b.controller.holdAt({ x: M.leverPos.x - 0.8, z: M.leverPos.z + 0.5 }); b.controller.moving = true; bark(R, b, TXT.millHold[b.charId] || 'I have it. Go!'); }
    else if (!R.once.leverHint) { R.once.leverHint = true; ctx.tally.hint('The long lever only holds while somebody stays beside it. One of you crosses; one of you leans.'); }
  };
  M.onSpring = () => { if (!R.once.spring) { R.once.spring = true; bark(R, R.fawcett, TXT.millSpring, 4.5); } };
  M.onSolved = () => millSolved(R);
  // 3. the Choir
  C.onProgress = (n) => { setStep(R, 0, `Sound the door-song (${n}/4)`); if (R.hinter) R.hinter.reset(); if (R.guide.visible) markChoir(R); if (n === 3) bark(R, R.fawcett, 'The last is two at once. I shall take the far stone!', 4); };
  C.onFail = (name, fails) => { setStep(R, 0, 'Sound the door-song (0/4)'); bark(R, R.fawcett, name === 'tooth' ? TXT.choirTooth : TXT.choirWrong); R.partnerPillar = null; fFree(R); if (R.hinter) R.hinter.bump(); choirPenalty(R, name, fails); };
  C.onChord = (name, actor) => { if (actor && actor.isPlayer && !R.once.chord) { R.once.chord = true; bark(R, R.fawcett, TXT.choirChord, 3); } };
  C.onChordLost = () => ctx.tally.hint('Two voices at the <b>same</b> moment. Wait until the Colonel is standing at the far stone, then sound yours.');
  C.onSolved = () => choirSolved(R);
  // 4. the Warden
  F.onShield = (up, n) => { R.bossIdle = 0; if (!up) { hideGuide(R); ctx.objectives.done(0); if (n === 1) ctx.tally.hint('Shield down! Everything you have, <b>now</b>. <b>X</b> costs nothing.'); } };
  F.onDischarge = (caught) => { if (!caught && !R.once.miss) { R.once.miss = true; ctx.tally.hint('Missed. Let it walk right up to the pylon first, <b>then</b> throw the switch and get clear.'); } };
  F.onWell = () => { if (!R.once.well) { R.once.well = true; ctx.tally.hint('It is bending gravity toward itself. Run <b>away</b> from it, and keep running.'); } };
  F.onPhase = (ph) => bossPhase(R, ph);
  F.onDefeat = () => bossDefeated(R);
}

async function begin(R) {
  const { ctx } = R;
  // a Fawcett already recruited on an earlier run cannot walk in with the party to meet himself
  const dup = ctx.party.recruits.findIndex((r) => r.charId === 'fawcett');
  if (dup >= 0) { const a = ctx.party.recruits[dup]; ctx.party.recruits.splice(dup, 1); a.remove(); ctx.hud.rebuildPlayers(); }
  R.returning = !!ctx.flag('done');
  ctx.music('wreck'); R.amb = ctx.audio.play('amb:alien', { loop: true, volume: 0.45, fadeIn: 2 }); R.hum = ctx.audio.drone('hum'); R.hum.set(0.09, 150);
  R.spores = ctx.fx.emitter({ pos: R.sporePos, rate: 18, count: 1, color: 0x9fffe0, color2: 0xb07aff, speed: 0.22, up: 0.1, life: 6, lifeVar: 0.4, size: 0.12, size2: 0.05, drag: 0.1, radius: 13, alpha: 0.85 });
  ctx.titleCard('Lost 1925', 'The City of Z', 'Colonel Fawcett found it after all');
  ctx.objectives.set('Find the Singularity Core', ['Follow the glow into the jungle']);
  ctx.cam.faceDirection(0, 1);
  const dev = ctx.game.debug && ctx.game.debug.get('zstage');         // dev switch: ?scene=wreck&zstage=prism|fork|trust|defy|mill|choir|core|boss|after
  if (dev) { await skipTo(R, dev); return; }
  await ctx.wait(2.8);
  if (!R.returning) await ctx.dialogue.say(TXT.intro());
  ctx.tally.hint('The Core\u2019s signal is straight ahead, under the big ribs. Ammunition is scarce in there. <b>X</b> never runs out.');
  R.started = true;
}

async function reveal(R) {
  const { ctx } = R;
  await ctx.cutscene(async () => {
    ctx.cam.cut({ x: -10, y: 4.5, z: -134 }, { x: 3, y: 10, z: -96 }, 60);
    ctx.cam.moveTo({ x: -5, y: 11, z: -127 }, { x: 0, y: 15, z: -70 }, 8, 64);
    await ctx.wait(1.5);
    await ctx.dialogue.say(R.returning ? TXT.reveal().slice(0, 2) : TXT.reveal(), { lock: false });
  });
  if (!R.returning) ctx.tally.nearMiss('slim', 'Irony counts. That is {n} for Slim.');
  ctx.objectives.done(0); ctx.objectives.add('Speak to the man at the campfire');
  if (!R.once.docGag) { R.once.docGag = true; ctx.after(7, () => { if (!R.met) ctx.tally.nearMiss('doc', 'The Doc has tried to hold his breath for an entire expedition. That is {n}.'); }); }
}

async function meet(R, npc) {
  const { ctx } = R; if (R.met) return; R.met = true;
  npc.faceTo(ctx.p1.pos);
  await ctx.dialogue.say(R.returning ? TXT.meetAgain() : TXT.meet());
  const pos = { x: npc.pos.x, z: npc.pos.z }, yaw = npc.yaw; if (npc.interact) npc.interact.remove(); npc.remove(); R.npc = null;
  const f = R.fawcett = await ctx.spawn.ally('fawcett', { pos, yaw, style: 'ranged' }); dressFawcett(f);
  ctx.objectives.set('Into the City of Z', ['Follow Colonel Fawcett into the wreck']);
  ctx.setCheckpoint(0, -110, 0); fHold(R, 1.6, -99.5);
  ctx.tally.hint('Colonel Fawcett is travelling with us. <b>LB</b> asks him for dynamite. I have asked him to throw it <b>away</b> from us.');
}

async function naveFight(R) {
  const { ctx } = R; ctx.music('battle'); fFree(R); bark(R, R.fawcett, TXT.naveFight); R.stage = 'nave';
  ctx.objectives.set('Into the City of Z', ['Clear the Collectors out of the Nave (0/4)']);
  await wave(R, [['collector', -5, -80], ['collector', 5.5, -76], ['collector', 0, -71], ['strider', 2.5, -73.5]], () => naveClear(R), (k, n) => setStep(R, 0, `Clear the Collectors out of the Nave (${k}/${n})`));
  ctx.tally.hint('Collectors keep their distance and shoot. Close in and use <b>X</b>: it saves ammunition, and there is very little of that in here.');
}
async function naveClear(R) {
  const { ctx } = R; ctx.music('wreck'); ctx.objectives.done(0); ctx.setCheckpoint(0, -70, 0);
  await ctx.wait(0.9); await ctx.dialogue.say(TXT.naveClear());
  ctx.objectives.set('Into the City of Z', ['Go deeper: the Prism Hall']); R.naveDone = true;
  if (!R.once.ex_catalogue) ctx.tally.hint('The left-hand wall is one of the builders\u2019 own pictures, with the Colonel\u2019s chalk all over it. <b>Y</b> looks closely.');
}

async function prismIntro(R) {
  const { ctx } = R, P = R.prism; R.stage = 'prism';
  await ctx.dialogue.say(TXT.prismIntro());
  fHold(R, P.plate.x, P.plate.z);
  ctx.objectives.set('The Prism Hall', ['Turn the glasses until the light reaches the door']);
  const easy = ctx.difficulty.id === 'easy', mark = () => { const n = P.nextStep(); if (n) showGuide(R, n.x, n.z); };
  const text = () => { const n = P.nextStep(); if (!n) return ''; if (n.kind === 'plate') return 'The gate only opens while somebody stands on the <b>amber plate</b>. The Colonel is on his way to it.'; if (n.p.id === 'A') return 'Start with the glass in front of the emitter. Turn it until the beam runs toward the <b>gate</b>.'; return 'Follow the beam to the glass it lands on, and turn <b>that</b> one until the light bends on toward the door.'; };
  R.hinter = makeHinter(R, [{ at: 5, say: 'Each glass turns the light a quarter-turn. <b>Y</b> turns a glass. Follow the beam from the emitter and see where it stops.' }, { at: 36, say: text, then: easy ? mark : null }, { at: 70, say: 'I have put a marker on the glass that is wrong. Turn that one.', then: mark, loop: 16 }]);
}
async function prismSolved(R) {
  const { ctx } = R; R.hinter = null; hideGuide(R); R.doorB.open(); ctx.objectives.done(0); ctx.setCheckpoint(0, -34, 0); ctx.input.rumbleAll({ weak: 0.4, strong: 0.7 }, 400); ctx.audio.sfx('z_chord');
  ctx.after(1.6, () => R.prism.trace(true));
  await ctx.wait(1.2); await ctx.dialogue.say(TXT.prismSolved());
  fHold(R, 1.6, -17.5); R.stage = 'fork';
  ctx.objectives.set('The City of Z', ['Follow the Colonel to the fork']);
  if (!R.mapSeen && ctx.difficulty.id !== 'hard') ctx.tally.hint('The Colonel has drawn a map on the wall to the right of that door. It may be worth a look before we follow him anywhere.');
}

async function fork(R) {
  const { ctx } = R;
  const v = await ctx.dialogue.say(TXT.fork(R.mapSeen)); R.route = v === 'trust' ? 'trust' : 'defy'; ctx.flag('route', R.route); ctx.flag('informed', R.mapSeen);
  await ctx.dialogue.say(R.route === 'trust' ? TXT.forkTrust(R.mapSeen) : TXT.forkDefy(R.mapSeen));
  ctx.setCheckpoint(0, -21, 0); R.stage = R.route === 'trust' ? 'gallery' : 'spine';
  if (R.route === 'trust') {
    R.sleeperDead = 0;
    for (const [x, z] of [[34.4, -3.9], [17.6, 0.7], [34.4, 5.3], [17.6, 9.9], [34.4, 14.5]]) { const s = await spawnFoe(R, 'sleeper', x, z, () => { if (R.onSleeper) R.onSleeper(); }, { passive: true, yaw: x > 26 ? -Math.PI / 2 : Math.PI / 2 }); s.frozen = true; s.godMode = true; s.hidePlate = true; if (s.visual.mixer) s.visual.mixer.timeScale = 0; R.sleepers.push(s); }
    R.gateL.open(); fHold(R, 25, -14.5); ctx.objectives.set('Through the Gallery', ['Follow the Colonel through the Gallery']);
  } else { R.gateR.open(); fHold(R, -25, -14.5); ctx.objectives.set('Down the Spine', ['Take the right-hand passage']); }
}

async function galleryFight(R) {
  const { ctx } = R; ctx.music('battle'); bark(R, R.fawcett, TXT.galleryWake); fFree(R);
  R.glows.entry(R.podM).c.set(PAL.red); R.glows.setBase(R.podM, 3); ctx.cam.shake(0.3, 0.7); ctx.audio.sfx('z_wake'); ctx.input.rumbleAll({ weak: 0.5, strong: 0.5 }, 500);
  const total = R.sleepers.length + 1; let dead = 0;
  R.onSleeper = () => { dead++; setStep(R, 0, `Put the Sleepers back to sleep (${dead}/${total})`); if (dead === total) routeClear(R); };
  ctx.objectives.set('Through the Gallery', [`Put the Sleepers back to sleep (0/${total})`]);
  R.sleepers.forEach((s, i) => ctx.after(0.4 + i * 0.4, () => { if (s.dead || s.removed) return; s.frozen = false; s.godMode = false; s.hidePlate = false; s.controller.passive = false; if (s.visual.mixer) s.visual.mixer.timeScale = 1; ctx.fx.glow(s.chest, PAL.amber, 12); ctx.audio.sfx('z_gate', { pos: s.pos }); }));
  await spawnFoe(R, 'sentinel', 26, 15, () => R.onSleeper());
  ctx.tally.hint('Five Sleepers and something larger. They glow red before they swing. <b>B</b> rolls through it.');
}
async function spineFight(R) {
  const { ctx } = R; ctx.music('battle'); bark(R, R.fawcett, TXT.spineFight, 4); fFree(R);
  ctx.objectives.set('Down the Spine', ['Drive the Collectors out of the study (0/4)']);
  await wave(R, [['collector', -33, 9], ['collector', -30, 14.5], ['collector', -35, 3.5], ['strider', -27, 12]], () => routeClear(R), (k, n) => setStep(R, 0, `Drive the Collectors out of the study (${k}/${n})`));
}
async function routeClear(R) {
  const { ctx } = R, trust = R.route === 'trust'; ctx.music('wreck'); ctx.objectives.done(0); ctx.setCheckpoint(trust ? 25 : -25, 21, 0);
  if (trust) { R.glows.entry(R.podM).c.set(PAL.amber); R.glows.setBase(R.podM, 0.35); }
  await ctx.wait(1.0); await ctx.dialogue.say(trust ? TXT.galleryClear() : TXT.spineClear());
  R.routeDone = true; ctx.objectives.set(trust ? 'Through the Gallery' : 'Down the Spine', ['Follow the passage on to the Mill']);
  if (!trust && !R.once.ex_ledger) ctx.tally.hint('The Colonel\u2019s ledger is on the far wall of the study. <b>Y</b> to read it. I would, and I do not enjoy reading.');
}
function rejoin(R) {
  const { ctx } = R; ctx.setCheckpoint(0, 24, 0); fFree(R); bark(R, R.fawcett, R.route === 'trust' ? TXT.rejoinTrust : TXT.rejoinDefy, 5);
  ctx.objectives.set('The Mill', ['Enter the Mill']);
}

async function millIntro(R) {
  const { ctx } = R, M = R.mill; R.stage = 'mill';
  await ctx.dialogue.say(TXT.millIntro());
  ctx.objectives.set('The Mill', ['Bring a bridge down to the first gap', 'Cross to the far side', 'Anchor the Mill']);
  const easy = ctx.difficulty.id === 'easy', where = () => { const z = ctx.p1.pos.z; return z < 39.5 ? 0 : z < 56.5 ? 1 : 2; };
  const text = () => { const w = where(); if (w === 0) return M.face !== 1 ? 'Pull the <b>short lever</b> until wall <b>II</b> is the floor. Wall II carries the near bridge.' : 'The near bridge is down. Cross to the middle rock.'; if (w === 1) return !M.lever ? 'The <b>long lever</b> gives a half turn. That brings wall <b>IV</b> down, and wall IV carries the far bridge.' : 'The far bridge is down for as long as the lever is held. Cross now.'; return 'The <b>amber console</b> anchors the Mill. Then everyone can cross.'; };
  const mark = () => { const w = where(); if (w === 0 && M.face !== 1) showGuide(R, M.shortPos.x, M.shortPos.z); else if (w === 0) showGuide(R, 0, 50); else if (w === 1 && !M.lever) showGuide(R, M.leverPos.x, M.leverPos.z); else if (w === 1) showGuide(R, 0, 67); else showGuide(R, M.anchorPos.x, M.anchorPos.z); };
  R.hinter = makeHinter(R, [{ at: 5, say: 'Three controls. The short lever turns the room a quarter. Watch which wall comes down \u2014 the Colonel chalked a numeral on each, and drew a diagram on that board.' }, { at: 34, say: text, then: easy ? mark : null }, { at: 66, say: text, then: mark, loop: 18 }]);
}
async function millSolved(R) {
  const { ctx } = R, M = R.mill; R.hinter = null; hideGuide(R); R.doorD.open(); ctx.objectives.done(0); ctx.objectives.done(1); ctx.objectives.done(2); ctx.setCheckpoint(0, 67.5, 0); M.holder = null; R.leverHolder = null;
  let jumped = false, k = 0;
  for (const a of ctx.party.all()) { if (a.isPlayer) continue; if (a.controller && a.controller.release) a.controller.release(); if (a.pos.z < 63) { a.setPos(-2.4 + (k++ % 3) * 2.2, 66.2 + (k % 2) * 1.2, 0); ctx.fx.glow(a.chest, 0x8ff0e0, 14); if (a === ctx.party.buddy) jumped = true; } }
  await ctx.wait(1.1);
  const bid = ctx.party.buddy ? ctx.party.buddy.charId : 'slim', lines = TXT.millSolved(bid);
  await ctx.dialogue.say(jumped ? lines : lines.slice(0, 1));
  if (jumped && TXT.millJump[bid]) ctx.tally.nearMiss(bid, TXT.millJump[bid]);
  ctx.objectives.set('The Choir', ['Go on to the Choir']); R.stage = 'choir';
}

function markChoir(R) { const C = R.choir, nx = C.next(); if (!nx) { hideGuide(R); return; } const p1 = R.ctx.p1.pos; let best = null; for (const n of nx) { const p = C.pillar(n); if (!best || dist(p1, p.front) < dist(p1, best.front)) best = p; } showGuide(R, best.x, best.z); }
async function choirIntro(R) {
  const { ctx } = R; R.stage = 'choir';
  await ctx.dialogue.say(TXT.choirIntro());
  ctx.objectives.set('The Choir', ['Sound the door-song (0/4)']);
  const easy = ctx.difficulty.id === 'easy';
  R.hinter = makeHinter(R, [{ at: 4, say: 'The Colonel has chalked the answer on the left-hand wall. <b>Y</b> to read it. I recommend reading it.' }, { at: 38, say: 'Order matters: <b>River</b>, then <b>Ladder</b>, then <b>Eye</b>. Then the <b>Twin Moons</b> and the <b>Hand</b> at the same moment. Never the Tooth.', then: easy ? () => markChoir(R) : null }, { at: 68, say: 'I have marked the next stone.', then: () => markChoir(R), loop: 14 }]);
}
async function choirPenalty(R, name, fails) {
  const { ctx } = R, easy = ctx.difficulty.id === 'easy', tooth = name === 'tooth'; R.choirAdds = (R.choirAdds || []).filter((e) => e.alive);
  if (easy && !tooth && fails < 3) return; const max = easy ? 1 : tooth ? 3 : 2; let n = tooth && !easy ? 2 : 1;
  for (; n > 0 && R.choirAdds.length < max; n--) R.choirAdds.push(await spawnFoe(R, 'collector', (R.choirAdds.length % 2 ? 1 : -1) * 7, 96.5));
}
async function choirSolved(R) {
  const { ctx } = R; R.hinter = null; hideGuide(R); R.partnerPillar = null; fFree(R);
  for (const e of R.choirAdds || []) if (e.alive) e.damage(99999, null, { silent: true });
  R.doorE.open(); ctx.objectives.done(0); ctx.setCheckpoint(0, 98, 0); setStep(R, 0, 'Sound the door-song (4/4)');
  R.bossReady = R.fight.spawn();
  await ctx.wait(1.6); await ctx.dialogue.say(TXT.choirSolved());
  ctx.objectives.set('The Heart of Z', ['Go through to the Heart']); R.stage = 'ante';
  ctx.tally.hint('There are supplies in the passage ahead. I suggest taking all of them. I have a feeling, and I do not have feelings.');
}
/** While the last note is wanted, the Colonel walks to whichever of the two stones the Commander is not at, and sounds it on cue. */
function choirPartner(R, dt) {
  const C = R.choir, f = R.fawcett, p1 = R.ctx.p1; if (!f || f.removed || !p1) return;
  const pm = C.pillar('moons'), ph = C.pillar('hand'), dm = dist(p1.pos, pm.front), dh = dist(p1.pos, ph.front);
  let want = R.partnerPillar || (dm > dh ? pm : ph);
  if (C.pending) want = C.pillar(C.pending === 'moons' ? 'hand' : 'moons'); else if (want === pm && dm < dh - 3) want = ph; else if (want === ph && dh < dm - 3) want = pm;
  if (want !== R.partnerPillar) { R.partnerPillar = want; fHold(R, want.front.x, want.front.z); }
  if (!C.pending) { R.partnerT = 0; return; }
  const d = dist(f.pos, want.front);
  if (d < 2.4 && f.alive) { R.partnerT = (R.partnerT || 0) + dt; if (R.partnerT > 0.45) { R.partnerT = 0; C.touch(want.i, f); } }
  else if (d < 24) C.pendingT = Math.max(C.pendingT, 0.7);
}

async function coreIntro(R) {
  const { ctx } = R, F = R.fight; R.stage = 'core'; hideGuide(R); await R.bossReady;
  ctx.party.place(0, 118.6, 0); if (R.fawcett && !R.fawcett.removed) R.fawcett.setPos(2.8, 117.4, 0);
  await ctx.cutscene(async () => {
    ctx.cam.cut({ x: -7, y: 1.5, z: 118 }, { x: 0, y: 14.5, z: 134 }, 64);
    ctx.cam.moveTo({ x: -4.5, y: 3.6, z: 121 }, { x: 0, y: 3, z: 150 }, 5.5, 50);
    await ctx.wait(1.6);
    const lines = TXT.coreReveal(R.route);
    await ctx.dialogue.say(lines.slice(0, -1), { lock: false });
    ctx.cam.cut({ x: 5.5, y: 1.3, z: 131.5 }, { x: 0, y: 4.2, z: 141 }, 56);
    await ctx.wait(0.6); F.wake(); F.transT = 60;
    ctx.cam.moveTo({ x: 7.5, y: 2.2, z: 128.5 }, { x: 0, y: 4.6, z: 141 }, 2.4, 62);
    await ctx.wait(1.2);
    await ctx.dialogue.say(lines.slice(-1), { lock: false });
  }, { keepCamera: true });
  startFight(R);
}
function startFight(R) {
  const { ctx } = R, F = R.fight;
  F.transT = 1.2; R.stage = 'boss'; R.bossIdle = 0;
  ctx.music('boss'); ctx.world.setBounds({ r: 19.2, x: CORE.x, z: CORE.z }); ctx.setCheckpoint(0, 119, 0);
  ctx.cam.setArena({ center: { x: 0, y: 0, z: CORE.z }, radius: 25, height: 17.5, yaw: Math.PI, fov: 52, track: 0.4 });
  ctx.objectives.set('The Warden', ['Lure the Warden under a pylon and overload it (Y)', 'Break it while its shield is down', 'Awakening 1 of 3']);
  bark(R, R.fawcett, TXT.bossStart(R.route), 5.5);
  const f = R.fawcett;
  if (f && !f.removed && f.controller && f.controller.o) { if (R.route === 'defy') { R.fEngage = f.controller.o.engage; f.controller.o.engage = 0; fHold(R, 3.5, 118); } else fFree(R); }
  ctx.after(1.5, () => ctx.tally.hint('Its shield drinks from the Heart through those four <b>pylons</b>. <b>Y</b> at the foot of one overloads it. Have the Warden under it when it fires \u2014 and be somewhere else yourself.'));
}
async function bossPhase(R, ph) {
  const { ctx } = R, F = R.fight; ctx.setCheckpoint(0, 119, 0); R.bossIdle = 0; hideGuide(R);
  ctx.objectives.done(1); setStep(R, 2, `Awakening ${ph} of 3`); const o = ctx.objectives.current; o.steps[0].done = false; o.steps[1].done = false; ctx.hud.setObjective(o);
  const heal = tune(R, 0.4, 0.18, 0.08); for (const a of ctx.party.all()) { if (a.down) a.revive(0.6); else a.heal(a.maxHp * heal); ctx.fx.heal(a.chest); }
  ctx.tally.hint(ph === 2 ? 'It is surging the floor conduits. <b>Amber</b> means move. Red means you did not.' : 'Third awakening. It is angry, in so far as I can measure that. I can measure that.');
  const f = R.fawcett;
  if (ph === 3 && R.route === 'defy' && f && !f.removed && f.controller && f.controller.o) { f.controller.o.engage = R.fEngage || 13; fFree(R); bark(R, f, TXT.bossJoin, 5); ctx.fx.glow(f.chest, PAL.amber, 20); }
  const spots = [[-15, 134], [15, 134], [0, 121.5]], n = ph === 2 ? tune(R, 1, 2, 3) : tune(R, 1, 2, 2);
  for (let i = 0; i < n; i++) F.adds.push(await spawnFoe(R, 'collector', spots[i][0], spots[i][1]));
  if (ph === 3 && ctx.difficulty.id !== 'easy') F.adds.push(await spawnFoe(R, 'strider', 0, 147));
}
async function bossDefeated(R) {
  const { ctx } = R, F = R.fight; R.stage = 'aftermath'; hideGuide(R); ctx.music('wonder');
  ctx.world.setBounds({ minX: -40.5, maxX: 40.5, minZ: -150, maxZ: 154.5 }); ctx.cam.follow({ snap: false });
  ctx.objectives.done(0); ctx.objectives.done(1); ctx.objectives.done(2);
  const f = R.fawcett; if (f && !f.removed && f.controller && f.controller.o) { f.controller.o.engage = R.fEngage || f.controller.o.engage || 13; fFree(R); }
  for (const a of ctx.party.all()) { if (a.down) a.revive(0.6); }
  await ctx.wait(2.4); await ctx.dialogue.say(TXT.bossDefeat());
  ctx.objectives.set('The Singularity Core', ['Take the Core from the cradle']);
  const b = F.boss.pos; const r = addRelic(R, 'keystone', THREE.MathUtils.clamp(b.x + 2.2, -15, 15), THREE.MathUtils.clamp(b.z - 1, 120, 147), null); if (r) ctx.fx.pickup(r.g.position, PAL.gold);
  R.cradleIt = ctx.world.addInteractable({ pos: { x: CORE.x, y: 0, z: CORE.z + 13.6 }, radius: 3.2, label: 'Take the Singularity Core', marker: true, onUse: () => takeCore(R) });
}

async function takeCore(R) {
  const { ctx } = R, F = R.fight, cz = CORE.z + 16; if (R.ending) return; R.ending = true; if (R.cradleIt) R.cradleIt.remove();
  let recruited = false;
  ctx.party.place(0, cz - 3.4, 0); const f = R.fawcett; if (f && !f.removed) { fFree(R); f.setPos(2.7, cz - 2.6, -2.2); }
  await ctx.cutscene(async () => {
    ctx.cam.cut({ x: -4.6, y: 2.2, z: cz - 6.4 }, { x: 0, y: 2.3, z: cz - 0.6 }, 44);
    ctx.p1.emote('interact', 2); ctx.audio.sfx('part');
    await ctx.tween(2.4, (k) => { F.coreObj.position.set(0, 2.5 - k * 1.05, -k * 2.3); F.coreObj.scale.setScalar(1 - k * 0.5); });
    // the city settles
    ctx.cam.shake(0.5, 3); ctx.input.rumbleAll({ weak: 0.5, strong: 0.9 }, 2200); ctx.audio.sfx('z_roll'); ctx.audio.sfx('z_slam');
    ctx.cam.moveTo({ x: -11, y: 4, z: CORE.z - 13 }, { x: 0, y: 12.5, z: CORE.z + 2 }, 5, 60);
    await ctx.tween(4.6, (k) => { R.glows.power = 1 - 0.74 * k; R.lights.power = 1 - 0.55 * k; R.shaftMat.opacity = 0.16 * (1 - 0.7 * k); if (Math.random() < 0.5) ctx.fx.burst({ pos: { x: (Math.random() - 0.5) * 30, y: 14, z: CORE.z + (Math.random() - 0.5) * 30 }, count: 2, color: 0x6a8a8a, speed: 0.5, life: 2.4, size: 0.2, gravity: 5, additive: false, alpha: 0.6 }); });
    if (R.hum) R.hum.set(0.035, 90); F.coreObj.visible = false;
    ctx.cam.cut({ x: -3.6, y: 1.9, z: cz - 7.6 }, { x: 1.6, y: 1.7, z: cz - 2.6 }, 40);
    const v = await ctx.dialogue.say(TXT.ending1(), { lock: false });
    await ctx.dialogue.say(TXT.endingAnswer(v), { lock: false });
    recruited = !!(await ctx.dialogue.say(TXT.ending2(), { lock: false }));
    await ctx.dialogue.say(recruited ? TXT.endingRecruit(R.route) : TXT.endingStay(R.route), { lock: false });
    // the last niche
    const np = R.mNiche.pos; ctx.cam.cut({ x: -2, y: 5.2, z: np.z - 11 }, { x: 0, y: 7.2, z: np.z }, 46);
    ctx.cam.moveTo({ x: 0, y: 7, z: np.z - 4.6 }, { x: 0, y: 8.1, z: np.z }, 5, 40); ctx.audio.sfx('z_charge');
    await ctx.tween(3.4, (k) => { R.glows.setBase(R.nicheM, k * 4.2); });
    ctx.input.rumbleAll({ weak: 0.3, strong: 0.2 }, 600);
    await ctx.dialogue.say(TXT.endingNiche(recruited), { lock: false });
  }, { keepCamera: true });
  ctx.flag('fawcett', recruited ? 'recruited' : 'stayed'); ctx.flag('done', true);
  ctx.completeRegion({ part: 'singularity_core', recruited: recruited ? ['fawcett'] : [] });
}

/** Developer shortcut (never used in normal play): put the story in the state it would be in on reaching `stage`. */
async function skipTo(R, stage) {
  const { ctx } = R, order = ['camp', 'nave', 'prism', 'fork', 'trust', 'defy', 'mill', 'choir', 'core', 'boss', 'after'], at = order.indexOf(stage); if (at < 0) { R.started = true; return; }
  const done = (...ids) => { for (const g of R.gates) if (ids.includes(g.id)) g.done = true; }, put = (x, z) => { ctx.party.place(x, z, 0); ctx.cam.follow({ yaw: Math.PI, snap: true }); };
  done('reveal'); put(0, -122);
  if (at >= 1) { done('meet'); if (!R.fawcett) { R.met = true; const n = R.npc; if (n) { if (n.interact) n.interact.remove(); n.remove(); R.npc = null; } R.fawcett = await ctx.spawn.ally('fawcett', { pos: { x: 2, z: -104 }, style: 'ranged' }); dressFawcett(R.fawcett); } put(0, -101); }
  if (at >= 2) { done('nave'); R.naveDone = true; put(0, -65); }
  if (at >= 3) { done('prism'); R.prism.solved = true; R.doorB.open(true); R.stage = 'fork'; put(0, -29.5); }
  if (stage === 'trust' || stage === 'defy') { done('fork'); R.route = stage; R.stage = stage === 'trust' ? 'gallery' : 'spine'; (stage === 'trust' ? R.gateL : R.gateR).open(true); put(0, -20);
    if (stage === 'trust') for (const [x, z] of [[34.4, -3.9], [17.6, 0.7], [34.4, 5.3], [17.6, 9.9], [34.4, 14.5]]) { const s = await spawnFoe(R, 'sleeper', x, z, () => { if (R.onSleeper) R.onSleeper(); }, { passive: true, yaw: x > 26 ? -Math.PI / 2 : Math.PI / 2 }); s.frozen = true; s.godMode = true; s.hidePlate = true; if (s.visual.mixer) s.visual.mixer.timeScale = 0; R.sleepers.push(s); } }
  if (at >= 6) { done('fork', 'gallery', 'spine', 'rejoin'); R.route = R.route || ctx.flag('route') || 'defy'; R.routeDone = true; put(0, 31.5); }
  if (at >= 7) { done('mill', 'across'); R.mill.anchored = true; R.mill._sync(); R.doorD.open(true); R.stage = 'choir'; put(0, 73); }
  if (at >= 8) { done('choir'); R.choir.solved = true; R.doorE.open(true); R.bossReady = R.fight.spawn(); R.stage = 'ante'; put(0, 111); }
  if (at >= 9) { done('core'); await R.bossReady; put(0, 119); R.fight.wake(); startFight(R); }
  if (at >= 10) R.fight.defeat();
  if (R.fawcett) R.fawcett.setPos(ctx.p1.pos.x + 2.2, ctx.p1.pos.z - 1.2, 0);
  R.started = true;
}

// ───────────────────────────────────────────────────────────────────────────── per-step update
function tick(R, dt) {
  const { ctx } = R, p1 = ctx.p1; if (!p1) return;
  R.t += dt; R.glows.update(dt); const pz = p1.pos.z, px = p1.pos.x, cam = ctx.cam.cam.position;
  R.lights.update(dt, ctx.cam.mode === 'script' ? cam : p1.pos);
  R.sporePos.set(px, p1.pos.y + 3, pz);
  R.cullT -= dt;
  if (R.cullT <= 0) { R.cullT = 0.35; const cz = ctx.cam.mode === 'script' ? cam.z : pz; for (const a of R.areas) a.g.visible = (pz > a.z0 && pz < a.z1) || (cz > a.z0 && cz < a.z1); ctx.world.dusty = pz < -104; }
  R.gateT -= dt;
  if (R.gateT <= 0 && R.started && !ctx.game.locks.size) {
    R.gateT = 0.15; const hs = ctx.players();
    for (const g of R.gates) { if (g.done) continue; for (const h of hs) if (h.alive && g.test(h.pos)) { g.done = true; Promise.resolve().then(() => g.fn()).catch((e) => console.error('[wreck]', e)); break; } if (g.done) break; }
  }
  for (let i = R.relics.length - 1; i >= 0; i--) { const r = R.relics[i]; r.g.rotation.y += dt * 1.8; r.g.position.y += Math.sin(R.t * 2 + i) * dt * 0.12; if (Math.abs(r.z - pz) > 6) continue; for (const h of ctx.players()) if (dist(h.pos, r) < 1.5) { collectRelic(R, r); break; } }
  for (let i = R.hoverers.length - 1; i >= 0; i--) { const h = R.hoverers[i]; if (h.removed) { R.hoverers.splice(i, 1); continue; } if (!h.dead) h.visual.root.position.y = h._hover + Math.sin(R.t * 2.3 + h.uid) * 0.14; }
  if (R.debris) R.debris.position.y = Math.sin(R.t * 0.4) * 0.45;
  if (R.guide.visible) R.guide.scale.setScalar(1 + Math.sin(R.t * 4) * 0.12);
  if (pz > -68 && pz < -22) R.prism.update(dt);
  if (pz > 30 && pz < 76) R.mill.update(dt);
  if (pz > 70 && pz < 106) { R.choir.update(dt); if (R.stage === 'choir' && R.choir.progress === 3 && !R.choir.solved) choirPartner(R, dt); }
  if (pz > 100) { R.fight.update(dt); if (R.fight.coreObj.visible) R.fight.coreObj.userData.spin(dt); }
  if (R.hinter) R.hinter.update(dt);
  fWatch(R, dt);
  if (R.stage === 'boss' && R.fight.active && R.fight.shielded) {
    R.bossIdle += dt;
    if (R.bossIdle > tune(R, 14, 26, 45)) { R.bossIdle = 0; R.bossNags = (R.bossNags || 0) + 1; ctx.tally.hint('Its shield is still up. <b>Y</b> at the foot of a pylon, with the Warden close to it \u2014 then get clear before it fires.');
      if (ctx.difficulty.id === 'easy' || R.bossNags > 1) { let best = null; for (const p of R.fight.pylons) if (p.state === 'ready' && (!best || dist(p1.pos, p) < dist(p1.pos, best))) best = p; if (best) showGuide(R, best.x, best.z); } }
  }
}

function respawned(R) {
  const { ctx } = R;
  if (R.stage === 'boss' && R.fight.active) { R.fight.transT = Math.max(R.fight.transT, 2.6); R.fight.act = null; R.fight.slamRing.visible = R.fight.slamDisc.visible = R.fight.wellRing.visible = false; ctx.tally.hint('Back on your feet. The Warden has kept every dent you gave it. So have you.'); }
  else ctx.tally.hint('Back on your feet. Nothing was lost except dignity, and I keep a separate tally for that.');
}
function teardown(R) {
  if (R.amb) R.amb.stop(0.5); if (R.hum) R.hum.stop(0.5); if (R.spores) R.spores.stop();
  for (const m of [R.hullMat, R.floorMat, R.canM]) if (m) m.dispose();
  R.gates.length = 0; R.relics.length = 0; R.hoverers.length = 0; R.hinter = null;
  for (const k of ['prism', 'mill', 'choir', 'fight', 'fawcett', 'npc', 'glows', 'lights', 'areas', 'debris', 'guide', 'sleepers']) R[k] = null;
}

export default {
  id: 'wreck',
  name: 'The City of Z',
  async load(ctx) { this.R = null; this.R = await build(ctx); },
  async start(ctx) { if (this.R) await begin(this.R); },
  update(dt, ctx) { const R = this.R; if (R && R.glows) tick(R, dt); },
  onRespawn(ctx) { if (this.R && this.R.glows) respawned(this.R); },
  dispose(ctx) { if (this.R) teardown(this.R); this.R = null; },
};
