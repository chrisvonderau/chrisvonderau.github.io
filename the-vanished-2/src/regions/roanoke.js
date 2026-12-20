// ─────────────────────────────────────────────────────────────────────────────────────────────
//  REGION — "The Lost Colony" (Roanoke, lost c. 1590).  Part: Coolant Heart.  Recruit: Eleanor Dare.
//
//  A palisaded timber town in a wood that is always in fog and lantern-light. The colonists found the
//  ship's Coolant Heart and hung it at the meeting house as a lamp that never needs oil. Last night it
//  vanished. TWIST: a mystery — hear six neighbours, read the ground, catch the lie, name the thief
//  (three scripted culprits; see roanoke/case.js), then go out into the fog and take the Heart back
//  from the things that are drawn to the cold (roanoke/finale.js).
//
//  Files: roanoke/build.js (scene) · cast.js (people) · case.js (the mystery) · journal.js (clue
//  journal UI) · finale.js (the woods).  Dev: add  &variant=a|b|c  to the URL to force a culprit.
// ─────────────────────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { PathAI } from '../engine/actor.js';
import { buildWorld, SPOT, TOWN, GATE, WICKET, PATH, HOLLOW, height, Batcher } from './roanoke/build.js';
import { ROANOKE_CHARS, ELEANOR_EXTRAS } from './roanoke/cast.js';
import { VARIANTS, SUSPECTS, SUSPECT, SHOES, SHOE_DEFENCE, CLUE_ORDER, tallyHint } from './roanoke/case.js';
import { Journal } from './roanoke/journal.js';
import { Finale, Follow } from './roanoke/finale.js';

const SFX = 'assets/audio/sfx/', JINGLE = 'assets/audio/music/k_jingles_steel';
const faceYaw = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
/** Stop a scripted actor dead: dropping a controller alone would leave its last movement intent running. */
const halt = (a) => { if (!a) return; a.controller = null; a.intent.mx = a.intent.mz = 0; a.intent.face = null; a.vel.set(0, 0, 0); };
/** The engine's interact ring is drawn where the actor was spawned; move it to where the actor now stands. */
const ringTo = (a, p) => { const m = a && a.interact && a.interact._marker; if (m) { m.position.x = p.x; m.position.z = p.z; } };
// where each neighbour stands, and what they look toward
const POSTS = {
  vale: { x: -8.6, z: -15.2, look: { x: 0, z: -8 } }, ashby: { x: -16.6, z: 19.4, look: { x: -8, z: 14 } }, thorne: { x: -16.6, z: 3.2, look: { x: -6, z: 4 } },
  crane: { x: 17.6, z: 15.4, look: { x: 6, z: 10 } }, lark: { x: 10.8, z: 10.2, look: { x: 2, z: 8 } }, fenn: { x: 11.6, z: 26.2, look: { x: 4, z: 14 } },
  eleanor: { x: 2.6, z: 8.2, look: { x: 0, z: -2 } },
};
// frost trail (the thief's) per variant, the muddy there-and-back, and where each physical sign lies
const TRAILS = {
  a: [[-0.9, 13.2], [-9, 14.8], [-16.4, 15.4], [-20.4, 15.5], [-16.4, 16.4], [-15.4, 25], [-8, 27.7], [8.7, 28.6]],
  b: [[-0.9, 13.2], [-9.5, 11.6], [-17, 9], [-22, 7.8], [-15, 11.6], [-13.6, 25.2], [-6, 27.8], [8.7, 28.6]],
  c: [[0.9, 13.2], [6.6, 14.4], [8.4, 21.4], [13.6, 24], [14.8, 24.3], [11.4, 26.6], [10, 28.8]],
};
const MUD = [[-0.7, 12.7], [-8.6, 16.4], [-15.6, 20.2], [-18.6, 20.4]];
const SIGNS = {
  frost: { a: { x: -6.2, z: 14.3 }, b: { x: -6.4, z: 12.5 }, c: { x: 7.6, z: 17.8 } },
  mud: { x: -9.4, z: 16.9 },
  cellar: { latch: { x: SPOT.cellar.x, z: SPOT.cellar.z - 0.5 }, glove: { x: -19.4, z: 15.0 } },
  forgeBack: { latch: { x: SPOT.forgeBack.x, z: SPOT.forgeBack.z + 0.9 }, glove: { x: -20.4, z: 8.6 } },
  hut: { latch: { x: SPOT.hutDoor.x, z: SPOT.hutDoor.z - 0.6 } }, wicketGlove: { x: 8.0, z: 27.6 },
  lanternWicket: { x: 12.9, z: 28.2 }, lanternBracket: { x: WICKET.x + 1.7, z: WICKET.z - 1.3 },
};

export default {
  id: 'roanoke',
  name: 'The Lost Colony',

  // ───────────────────────────────────────────────────────────────── load
  async load(ctx) {
    const { world, scene } = ctx;
    // which of the three stories is true this time: seeded by the save, rotating on every visit
    const forced = new URLSearchParams(location.search).get('variant');
    const runs = ctx.flag('runs') || 0; ctx.flag('runs', runs + 1);
    const base = Math.abs(Math.floor((ctx.save.data.started || 0) / 1000)) % 3;
    const key = VARIANTS[forced] ? forced : ['a', 'b', 'c'][(base + runs) % 3];
    const v = VARIANTS[key];
    this.case = { v, heard: {}, found: {}, pressed: {}, trust: 2, wrong: 0, hintLevel: 0, bracket: false };
    this.stage = 'arrive'; this.t = 0; this._acc = 0; this._owl = 9; this._creak = 14; this.npcs = {}; this.extras = []; this.ctx = ctx;

    this.fogBase = 0.03;
    ctx.env.set('fog', { fog: { color: 0x4d5d60, density: this.fogBase }, sunIntensity: 1.05, hemiIntensity: 1.2, envIntensity: 0.6 });
    ctx.env.setShadowRange(30);
    ctx.renderer.setBloom({ strength: 0.85, radius: 0.72, threshold: 0.74 });

    ctx.chars.register(ROANOKE_CHARS);
    await ctx.chars.preload(['rk_vale', 'rk_crane', 'rk_thorne', 'rk_fenn', 'rk_ashby', 'rk_lark', 'rk_goodman', 'rk_goodwife', 'rk_deer', 'dare']);

    await buildWorld(ctx, this);
    this._signProps(ctx, key);
    this.finale = new Finale(ctx, this);
    if (key === 'c') this.wicketLamp.lit = false;                     // the watchman pinched it out
    this.lamps.build(scene);

    world.setBounds({ minX: -44, maxX: 44, minZ: -62, maxZ: 38 });
    world.peaceful = true;
    ctx.setSpawn(SPOT.spawn.x, SPOT.spawn.z, 0); ctx.setCheckpoint(SPOT.spawn.x, SPOT.spawn.z, 0);

    // ── people
    const replayWithEleanor = ctx.save.hasRecruit('dare') && (ctx.save.data.away || []).includes('dare');
    this.dareKnown = ctx.save.hasRecruit('dare');
    for (const s of SUSPECTS) {
      const p = POSTS[s.id], start = s.id === 'vale' ? { x: -1.7, z: -27.2 } : p;
      const a = this.npcs[s.id] = await ctx.spawn.npc(s.char, { id: s.char, pos: start, yaw: s.id === 'vale' ? Math.PI : faceYaw(p, p.look), marker: true, radius: 2.7, talk: () => this.talkSuspect(ctx, s) });
      a.home = p; a.interact.enabled = false;
    }
    if (!replayWithEleanor) {
      const e = this.eleanorNpc = await ctx.spawn.npc('dare', { id: 'rk_eleanor', pos: { x: 1.8, z: -26.6 }, yaw: Math.PI, marker: true, radius: 2.7, talk: () => this.talkEleanor(ctx) });
      e.home = POSTS.eleanor; e.interact.enabled = false;
      if (e.visual.attachToBone && !e.visual.real) for (const acc of ELEANOR_EXTRAS) { try { e.visual.attachToBone(acc.bone, acc.make(), acc); } catch (_) { /* cosmetic */ } }
    }
    this.pell = await ctx.spawn.npc('rk_goodman', { id: 'rk_pell', pos: { x: SPOT.pump.x + 1.3, z: SPOT.pump.z - 0.6 }, yaw: -1.2, talk: () => this.pump(ctx), label: 'Talk', radius: 2.3 });
    const marsh = await ctx.spawn.npc('rk_goodwife', { id: 'rk_marsh', pos: { x: 13, z: -6 }, path: [{ x: 13, z: -6.6, wait: 5 }, { x: 5, z: -4, wait: 1 }, { x: 2, z: 5, wait: 4 }, { x: 8, z: -2, wait: 0 }], talk: (n) => ctx.dialogue.bark(n, ['Mind the beans, sky-folk.', 'We kept the lamp very clean, you know.', 'Mistress Dare vouches for you. That is enough for me. Nearly.'][Math.floor(Math.random() * 3)], 3.2), radius: 2.2 });
    this.extras.push(this.pell, marsh);

    // ── things to look at
    this.itBracket = world.addInteractable({ pos: { x: SPOT.bracket.x, y: 0, z: SPOT.bracket.z + 0.9 }, radius: 2.5, label: 'Examine the empty hook', marker: true, markerColor: 0xffb454, onUse: () => this.examineBracket(ctx) }); this.itBracket.enabled = false;
    this.itBell = world.addInteractable({ pos: { x: SPOT.bell.x, y: 0, z: SPOT.bell.z }, radius: 2.3, label: 'Ring the bell and name the thief', priority: 1, onUse: () => this.ringBell(ctx) }); this.itBell.enabled = false;
    this.itPost = world.addInteractable({ pos: { x: SPOT.post.x, y: 0, z: GATE.z - 1.6 }, radius: 2.4, label: 'Read the word on the post', onUse: () => this.readPost(ctx) }); this.itPost.enabled = false;
    this.itPump = world.addInteractable({ pos: { x: SPOT.pump.x, y: 0, z: SPOT.pump.z }, radius: 1.9, label: 'Look at the pump', onUse: () => this.pump(ctx) }); this.itPump.enabled = false;
    this.signIts = [];
    const sign = (id, pos, label) => { const it = world.addInteractable({ pos: { x: pos.x, y: 0, z: pos.z }, radius: 2.3, label, marker: ctx.difficulty.id !== 'hard', markerColor: 0xffb454, onUse: () => this.findSign(ctx, id, it) }); it.enabled = false; this.signIts.push(it); };
    sign('frost', SIGNS.frost[key], 'Examine the frozen prints'); sign('mud', SIGNS.mud, 'Examine the muddy prints');
    const gs = v.clues.glove.spot; sign('glove', gs === 'wicket' ? SIGNS.wicketGlove : SIGNS[gs].glove, 'Pick up the glove');
    sign('latch', SIGNS[v.clues.latch.spot].latch, 'Examine the latch');
    sign('ledger', { x: SPOT.ledger.x + 0.5, z: SPOT.ledger.z + 0.2 }, 'Read the ledger');
    sign('lantern', v.clues.lantern.spot === 'bracket' ? SIGNS.lanternBracket : SIGNS.lanternWicket, 'Examine the lantern');

    this.journal = new Journal(ctx, this.case);
    this.hearthEm = ctx.fx.emitter({ pos: this.forgeFire, rate: 9, count: 1, color: 0xffb050, color2: 0xff3a10, speed: 0.4, up: 1.5, life: 0.7, size: 0.4, size2: 0.05, drag: 0.5, radius: 0.25 });
  },

  /** Variant-specific physical signs: footprints, the dropped glove, frost on a latch, the ledger, a lantern out of place. */
  _signProps(ctx, key) {
    const { scene } = ctx, v = VARIANTS[key], B = new Batcher();
    const print = new THREE.CircleGeometry(0.5, 10); print.rotateX(-Math.PI / 2);
    const trail = (bucket, pts, colorA, colorB, both) => {
      let side = 1;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 0.72)), ry = Math.atan2(x1 - x0, z1 - z0), nx = Math.cos(ry), nz = -Math.sin(ry);
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; side = -side;
          const put = (ox, flip) => B.add(bucket, print, new THREE.Matrix4().compose(new THREE.Vector3(x + nx * ox, 0.045, z + nz * ox), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry + (flip ? Math.PI : 0), 0)), new THREE.Vector3(0.26, 1, 0.5)), (k + i) % 2 ? colorA : colorB);
          put(side * 0.17, false); if (both) put(-side * 0.17 + 0.55, true);
        }
      }
    };
    trail('frost', TRAILS[key], 0xe8f6ff, 0xbfe2f4, false); trail('mud', MUD, 0x1c150f, 0x241b13, true);
    const fm = new THREE.Mesh(B.geometry('frost'), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, fog: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false })); fm.material.color.setScalar(1.25); fm.renderOrder = 4; scene.add(fm);
    const mm = new THREE.Mesh(B.geometry('mud'), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, fog: true, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false })); mm.renderOrder = 4; scene.add(mm);
    this.trailMeshes = [fm, mm]; fm.visible = mm.visible = false;
    // back door on the forge, and door furniture that can carry frost
    const box = new THREE.BoxGeometry(1, 1, 1), M = (x, y, z, w, h, d, ry = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y + h / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(w, h, d));
    B.add('s', box, M(SPOT.forgeBack.x, 0, SPOT.forgeBack.z + 0.04, 1.0, 2.0, 0.08), 0x4a3828); B.add('s', box, M(SPOT.forgeBack.x + 0.36, 1.0, SPOT.forgeBack.z + 0.1, 0.14, 0.06, 0.06), 0x2a2a2e);
    B.add('s', box, M(SPOT.cellar.x, 0.66, SPOT.cellar.z + 0.02, 0.16, 0.06, 0.1), 0x2a2a2e);
    // ledger on the storehouse desk
    B.add('s', box, M(SPOT.ledger.x - 0.7, 0, SPOT.ledger.z + 0.2, 0.9, 1.0, 1.5), 0x3a2b1f); B.add('s', box, M(SPOT.ledger.x - 0.7, 1.0, SPOT.ledger.z + 0.2, 0.46, 0.07, 0.62, 0.2), 0x5a2a22); B.add('s', box, M(SPOT.ledger.x - 0.7, 1.07, SPOT.ledger.z + 0.2, 0.42, 0.02, 0.58, 0.2), 0xd8d2c4);
    // the glove
    const gs = v.clues.glove.spot, gp = gs === 'wicket' ? SIGNS.wicketGlove : SIGNS[gs].glove;
    B.add('s', box, M(gp.x, 0.03, gp.z, 0.2, 0.07, 0.3, 0.7), 0x5a4030); B.add('s', box, M(gp.x + 0.12, 0.03, gp.z - 0.1, 0.07, 0.06, 0.14, 1.4), 0x5a4030); B.add('glow', box, M(gp.x, 0.1, gp.z, 0.15, 0.012, 0.2, 0.7), 0x9fc4d6);
    // frost on the latch
    const lp = { cellar: [SPOT.cellar.x, 0.7, SPOT.cellar.z - 0.02, 0.26, 0.1, 0.05], forgeBack: [SPOT.forgeBack.x + 0.36, 0.97, SPOT.forgeBack.z + 0.135, 0.24, 0.12, 0.02], hut: [SPOT.hut.x + 0.36, 0.97, SPOT.hut.z - 1.585, 0.24, 0.12, 0.02] }[v.clues.latch.spot];
    B.add('glow', box, M(lp[0], lp[1], lp[2], lp[3], lp[4], lp[5]), 0xa8cee0);
    // the lantern out of place (A and B): set down on the ground by the wicket
    if (v.clues.lantern.spot === 'wicket') { const p = SIGNS.lanternWicket; B.add('s', box, M(p.x, 0, p.z, 0.24, 0.05, 0.24, 0.5), 0x2a2a2e); B.add('s', box, M(p.x, 0.05, p.z, 0.18, 0.3, 0.18, 0.5), key === 'b' ? 0x1a1816 : 0x3a3a34); B.add('s', box, M(p.x, 0.35, p.z, 0.26, 0.05, 0.26, 0.5), 0x2a2a2e); B.add('s', box, M(p.x, 0.4, p.z, 0.04, 0.14, 0.04, 0.5), 0x2a2a2e); }
    const sm = new THREE.Mesh(B.geometry('s'), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); sm.castShadow = true; sm.receiveShadow = true; scene.add(sm);
    const gm = new THREE.Mesh(B.geometry('glow'), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: true })); gm.material.color.setScalar(0.9); scene.add(gm);
  },

  // ───────────────────────────────────────────────────────────────── start
  async start(ctx) {
    ctx.music('mystery');
    this.night = ctx.audio.play('amb:night', { loop: true, volume: 0.42, fadeIn: 2 });
    this.wind = ctx.audio.play('amb:wind', { loop: true, volume: 0.16, fadeIn: 3 });
    ctx.titleCard('Lost c. 1590', 'The Lost Colony', 'Fog and lantern-light');
    ctx.objectives.set('The lights in the fog', ['Follow the road to the palisade gate']);
    ctx.tally.hint('Lanterns ahead, and a timber wall. Somebody has kept a town going out here. I detect <b>woodsmoke</b>, <b>psalms</b> and <b>suspicion</b>.');
    ctx.cam.faceDirection(0, 1);
    ctx.world.addTrigger({ pos: { x: GATE.x, z: GATE.z - 6 }, radius: 7.5, onEnter: () => this.arrive(ctx) });
    ctx.world.addTrigger({ pos: { x: GATE.x, z: GATE.z - 0.5 }, radius: 3.4, onEnter: () => this.arrive(ctx) });
  },

  // ---------------------------------------------------------------- helpers for dialogue
  /** Resolve a speaker code from case.js into something dialogue.say understands. */
  who(w) {
    const ctx = this.ctx;
    if (typeof w !== 'string') return w;
    if (w === 'C') return 'vonderau'; if (w === 'T') return 'tally'; if (w === 'E') return 'dare';
    if (SUSPECT[w]) return SUSPECT[w].char;
    if (w === 'slim' || w === 'dottie' || w === 'doc') { const b = ctx.party && ctx.party.buddy; if (b && b.charId === w) return w; const d = ctx.chars.get(w) || {}; return { id: w, name: d.name || w, title: 'On the radio' }; }
    return w;
  },
  lines(arr) { return arr.map(([w, text]) => { const who = this.who(w); const l = { who, text }; if (who && typeof who === 'object' && who.title === 'On the radio') l.onShow = () => this.ctx.audio.sfx('radio', { volume: 0.4 }); return l; }); },
  say(arr, opts) { return this.ctx.dialogue.say(this.lines(arr), opts); },
  eleanorLine(text) { return { who: 'dare', text }; },
  eleanor() { return this.eleanorNpc || (this.ctx.party && this.ctx.party.recruits.find((a) => a.charId === 'dare')) || null; },
  toll(vol = 0.8) { const a = this.ctx.audio; if (a.has('bell')) { a.play('bell', { volume: Math.min(1, vol * 1.15) }); return; } a.play(SFX + 'k_ui_bong_001.m4a', { volume: vol, rate: 0.4 }); a.play(SFX + 'k_ui_bong_001.m4a', { volume: vol * 0.4, rate: 0.8 }); },
  jingle(n = 7) { this.ctx.audio.play(JINGLE + String(n).padStart(2, '0') + '.m4a', { volume: 0.55 }); },

  // ───────────────────────────────────────────────────────────────── 1 · the gate
  async arrive(ctx) {
    if (this.stage !== 'arrive') return; this.stage = 'intro';
    const vale = this.npcs.vale, el = this.eleanor();
    ctx.objectives.done(0);
    await ctx.cutscene(async () => {
      ctx.party.place(GATE.x, GATE.z - 5.5, 0);
      ctx.cam.cut({ x: 5.2, y: 2.3, z: GATE.z - 9.5 }, { x: -1.5, y: 2.2, z: GATE.z }, 46);
      ctx.cam.moveTo({ x: 3.4, y: 2.1, z: GATE.z - 8.2 }, { x: -1.2, y: 1.9, z: GATE.z }, 9, 42);
      await this.say([
        ['T', 'Palisade. Timber, sharpened. Lanterns lit. Either someone lives here or the fog has taken up carpentry.'],
        ['C', 'There is a word cut into the gate post. C-R-O-A-T-O-A-N.'],
        ['doc', 'Croatoan. *Roanoke.* The Lost Colony. Commander, do not touch anything. That is the sixteenth century in there. It is *all* plague.'],
        ['vale', 'Stand where you are! You come out of the fog in \u2014 whatever those garments are \u2014 the very morning after our lamp is stolen. Name yourselves!'],
        ['C', 'Commander Vonderau. Our ship came down beyond the woods. We lost a piece of her on the way \u2014 a cold, glowing thing, about the size of a man\u2019s heart.'],
        ['vale', 'He *describes* it! You hear him? He stands at our gate and describes the very lamp!'],
      ], { lock: false });
      ctx.cam.cut({ x: -3.6, y: 1.9, z: GATE.z - 4.6 }, { x: 1.6, y: 1.55, z: GATE.z + 1.2 }, 40);
      if (this.dareKnown) await this.say([
        ['E', 'Peace, Master Vale. I know these people. I have *flown* with these people. They are not thieves; they are merely loud.'],
        ['E', 'Commander \u2014 the lamp that hung on our green was lifted off its hook last night, between the watch-bells. Half the town has decided it was you.'],
      ], { lock: false });
      else await this.say([
        ['E', 'Peace, Master Vale. A thief does not walk up to the gate and ask after the thing he stole.'],
        ['E', 'I am Eleanor Dare. This is the City of Raleigh \u2014 what is left of it, and what we have made of it since. Your cold heart fell in our corn. We hung it at the meeting house, and it has lit the green ever since and never wanted oil.'],
        ['E', 'Last night, between the watch-bells, somebody lifted it off its hook. Half the town has decided it was you.'],
      ], { lock: false });
      await this.say([
        ['T', 'For the record, we landed after sunrise. Also for the record: people who have pointed a pike at us this expedition, one. I shall keep the tally current.'],
        ['E', 'I will vouch for you \u2014 *conditionally*. Find who took it, and why. Hear all six of the neighbours who were abroad last night. And look at the ground: the ground does not lie, and my neighbours, God love them, sometimes do.'],
        ['E', 'When you are certain, ring the bell on the green and name them before the town. But *be* certain. Name an innocent neighbour and my vouching will not stretch far.'],
        ['slim', 'So it\u2019s a whodunit. Commander, I\u2019d like to volunteer as the fella who twirls his moustache and says \u201Caha\u201D.'],
      ], { lock: false });
    });
    ctx.tally.nearMiss('doc', 'The Doctor has diagnosed an entire century with plague. That is {n}.');
    this.beginInvestigation(ctx);
    // the welcoming party walks back to its posts
    const walk = (a, pts) => { if (!a || a === this.eleanor() && !this.eleanorNpc) return; a.controller = new PathAI(pts, { loop: false, face: a.home.look, onArrive: (x) => { halt(x); x.yaw = faceYaw(x.home, x.home.look); } }); ringTo(a, a.home); a.stats.speed = 5.0; };
    walk(vale, [{ x: -2.4, z: -22 }, { x: -7, z: -17 }, POSTS.vale]);
    if (this.eleanorNpc) walk(el, [{ x: 1.2, z: -20 }, { x: 1.6, z: -4 }, POSTS.eleanor]);
  },

  beginInvestigation(ctx) {
    this.stage = 'investigate';
    for (const s of SUSPECTS) this.npcs[s.id].interact.enabled = true;
    if (this.eleanorNpc) this.eleanorNpc.interact.enabled = true;
    this.itBracket.enabled = true; this.itBell.enabled = true; this.itPost.enabled = true; this.itPump.enabled = true;
    ctx.setCheckpoint(GATE.x, GATE.z + 4, 0);
    this.journal.showChip(true); this._objective(ctx);
    ctx.tally.hint(`I am keeping a <b>case journal</b>: statements, signs, and everybody\u2019s shoes. <b>${ctx.input.glyph('dright')}</b> opens it. Start at the meeting house, where the lamp hung.`);
  },
  _objective(ctx, chime) {
    const c = this.journal.counts(), st = this.case;
    const steps = [{ text: `Hear all six neighbours (${c.heard}/6)`, done: c.heard >= 6 }, { text: st.bracket ? `Search the town for signs (${c.found}/6)` : 'Examine the hook where the lamp hung', done: c.found >= 6 }, { text: 'Ring the bell on the green and name the thief', done: false }];
    ctx.objectives.set('Who took the lamp?', steps, 'The Lost Colony'); void chime;
    this.journal.refreshChip(true);
  },

  // ───────────────────────────────────────────────────────────────── 2 · the investigation
  async talkSuspect(ctx, s) {
    const st = this.case, v = st.v, npc = this.npcs[s.id];
    if (this.stage !== 'investigate') { ctx.dialogue.bark(npc, this.stage === 'done' ? 'God go with you, sky-folk.' : 'Not now.', 2.4); return; }
    const stmt = v.statements[s.id];
    if (!st.heard[s.id]) {
      await this.say(stmt.lines);
      st.heard[s.id] = true; this.jingle(3);
      ctx.toast(`Statement noted \u00b7 <b>${SHOES[s.shoes].name}</b>`);
      if (s.id === 'thorne') ctx.tally.nearMiss('slim', 'Slim has explained aviation to a blacksmith. The blacksmith has made the sign against evil. That is {n}.');
      if (s.id === 'lark') ctx.tally.nearMiss('doc', 'The Doctor has been out-doctored by fifteen eighty-seven. He is taking it badly. That is {n}.');
      this._objective(ctx); this._nudge(ctx);
      return;
    }
    const pr = v.press[s.id], canPress = pr && st.found[pr.clue] && !st.pressed[s.id];
    const choices = [{ text: 'Tell me again about last night.', value: 'again' }];
    if (canPress) choices.unshift({ text: pr.label, value: 'press', sub: 'Press them on it' });
    choices.push({ text: 'That is all for now.', value: 'bye' });
    const pick = await ctx.dialogue.choice('vonderau', `${s.name}.`, choices);
    if (pick === 'again') await this.say(stmt.lines.filter((l) => l[0] === s.id).slice(-2));
    else if (pick === 'press') {
      await this.say(pr.lines); st.pressed[s.id] = true; this.jingle(pr.caught ? 9 : 5);
      ctx.toast(pr.caught ? 'Journal: <b>caught out</b>' : 'Journal updated'); this.journal.refreshChip(true);
      if (pr.caught) ctx.tally.hint('That is a statement that does not survive the evidence. I have underlined it. Twice.');
    }
  },

  async talkEleanor(ctx) {
    const el = this.eleanor();
    if (this.stage !== 'investigate') { if (el) ctx.dialogue.bark(el, 'Later, Commander.', 2); return; }
    const pick = await ctx.dialogue.choice('dare', 'Well, Commander? How does your looking go?', [
      { text: 'How should I go about this?', value: 'how' }, { text: 'Tell me about your neighbours.', value: 'who' }, { text: 'What was the lamp to this town?', value: 'lamp' }, { text: 'I will keep looking.', value: 'bye' }]);
    if (pick === 'how') await this.say([
      ['E', 'The lamp is so cold it frosts whatever it touches. Whoever carried it left frozen footprints \u2014 follow those, not the plain mud.'],
      ['E', 'Then ask yourself whose shoes made them. There will be more than one pair of such shoes in the town. So ask who can be *vouched for* between the bells \u2014 and whose story the ground calls a lie.'],
      ['T', 'I have everyone\u2019s shoes in the journal. It is the most thorough footwear survey this world has ever had.']]);
    else if (pick === 'who') await this.say([
      ['E', 'Master Vale keeps the keys and believes that makes him the Governor. Goodwife Ashby keeps the stores and forgives nothing that is not written down. Goodman Thorne makes what we cannot do without, and grumbles so we shall not forget it.'],
      ['E', 'The Reverend carries all our griefs and so cannot sleep. The Widow Lark has buried no one in this place, and means to keep it so. And Tobias \u2014 Tobias still watches the wicket for ships.'],
      ['E', 'They are none of them wicked. Remember that, when you find which of them did it.']]);
    else if (pick === 'lamp') await this.say([
      ['E', 'A comfort. Before it came we rationed tallow and sat in the dark by the hour. After, the green was bright as noon and the children \u2014 well. We were all children about it.'],
      ['E', 'I have wondered since whether a comfort that asks nothing of you is altogether good for a town. But I did not take it down, if that is what you are thinking.']]);
  },

  async examineBracket(ctx) {
    const st = this.case; if (this.stage !== 'investigate') return;
    if (!st.bracket) {
      await this.say([
        ['C', 'The hook where it hung. The chain was lifted off clean \u2014 not cut, not forced. And the post is still rimed with frost.'],
        ['dottie', 'Told you she runs cold. Minus eighty at the casing. You\u2019d want a good thick glove to carry her, and you\u2019d leave frost on everything you touched.'],
        ['T', 'Two trails of footprints leave this spot. One is frozen hard. One is ordinary mud. I suggest we take an interest in both.']]);
      st.bracket = true; for (const m of this.trailMeshes) m.visible = true; for (const it of this.signIts) it.enabled = true;
      this.jingle(5); this._objective(ctx);
      ctx.tally.hint('Six signs to find, by my estimate: the two trails, something <b>dropped</b>, something <b>frosted</b>, the storehouse <b>ledger</b>, and a <b>lantern</b> that is not right. Amber rings mark what I have spotted.');
    } else await this.say([['T', 'The chain was lifted off its hook. No force. Two trails lead away: frozen, and muddy.']]);
  },

  async findSign(ctx, id, it) {
    const st = this.case, c = st.v.clues[id]; if (this.stage !== 'investigate') return;
    const sfx = { glove: 'k_rpg_cloth1', latch: 'k_rpg_metalLatch', ledger: 'k_rpg_bookFlip1', lantern: 'k_rpg_metalClick' }[id]; if (sfx) ctx.audio.play(SFX + sfx + '.m4a', { volume: 0.8 });
    await this.say(c.lines);
    if (!st.found[id]) { st.found[id] = true; this.jingle(7); ctx.toast(`Sign found \u00b7 <b>${c.title}</b>`); if (it && it._marker) { it._marker.material.color.set(0x5fe0d0); it._marker.material.opacity = 0.25; } this._objective(ctx); this._nudge(ctx); }
  },
  /** Gentle steering once enough is known (stronger on Easy). */
  _nudge(ctx) {
    const c = this.journal.counts();
    if (c.heard >= 6 && c.found >= 6 && !this._allSaid) { this._allSaid = true; ctx.tally.hint(ctx.difficulty.id === 'easy' ? `You have everything. Open the journal (<b>${ctx.input.glyph('dright')}</b>) and choose <b>Ask TALLY</b> if you would like me to walk you through it. Then ring the bell.` : 'You have every statement and every sign. Whose shoes, who is vouched for, whose story fails? Then ring the bell on the green.'); }
  },

  async readPost(ctx) {
    if (this.stage !== 'investigate') return; this.postRead = true;
    await this.say([
      ['C', 'CROATOAN. Cut deep, in good capitals. Somebody took their time over it.'],
      ['E', 'My father\u2019s own instruction. If we left the island, we were to carve where we had gone. And if we went in distress \u2014 a cross above the word.'],
      ['E', 'We carved no cross. It only ever meant: *we have gone to our friends*. Manteo\u2019s people, on Croatoan. They had fed us through one winter already.'],
      ['E', 'We had the boats half loaded. Then the fog came in off the sound \u2014 and when it lifted, this was the shore, and no star in the sky was one I knew.'],
      ['C', 'For what it\u2019s worth: where I come from, people have been standing and staring at that word for four hundred years.'],
      ['E', 'Four hundred. \u2026Then somebody did come to read it.']]);
  },

  async pump(ctx) {
    if (this.stage !== 'investigate') return;
    if (this.pumpDone) { ctx.dialogue.bark(this.pell, 'She runs sweet as a brook now. Winifred. Hm.', 3); return; }
    this.pumpDone = true;
    ctx.audio.sfx('hit', { pos: this.pell.pos, volume: 0.8 }); this.pell.emote('melee', 0.6);
    await this.say([
      [{ id: 'rk_goodman', name: 'Goodman Pell', title: 'Colonist' }, 'Contrary thing. *(He kicks the pump.)* It wants persuading of a morning.'],
      ['dottie', 'Did he just *kick* her? Commander. He kicked her.'],
      [{ id: 'rk_goodman', name: 'Goodman Pell', title: 'Colonist' }, 'It is a pump, mistress.'],
      ['dottie', 'She is a pump with a perished leather cup and nobody who *listens*. Commander \u2014 pull the pin under the handle. Lefty. Other lefty. Now give her a cup of water from the top to wet the seal, and pump gently, like you mean it.'],
    ]);
    ctx.audio.play(SFX + 'k_rpg_creak1.m4a', { volume: 0.7 }); ctx.p1.emote('interact', 1);
    await ctx.wait(0.7);
    ctx.fx.burst({ pos: { x: SPOT.pump.x, y: 0.9, z: SPOT.pump.z + 0.4 }, count: 26, color: 0xbfe8ff, color2: 0x6a9ab0, speed: 2.2, dir: { x: 0, y: -0.2, z: 1 }, spread: 0.5, life: 0.7, size: 0.2, gravity: 9 });
    await this.say([
      [{ id: 'rk_goodman', name: 'Goodman Pell', title: 'Colonist' }, 'Well, I\u2019ll be \u2014 she\u2019s never run like that. Not since we sank her.'],
      ['dottie', 'Her name is Winifred. I\u2019ve decided. You may tell the others.']]);
    ctx.tally.nearMiss('dottie', 'Dottie has adopted a sixteenth-century pump. That is {n}.');
    ctx.spawn.pickup('ration', { x: SPOT.pump.x + 0.8, z: SPOT.pump.z + 1.2 }); ctx.toast('Goodman Pell shares his bread');
  },

  // ───────────────────────────────────────────────────────────────── the bell
  async ringBell(ctx) {
    if (this.stage !== 'investigate' || this._ringing) return; this._ringing = true;
    try {
      const st = this.case, v = st.v, c = this.journal.counts(), easy = ctx.difficulty.id === 'easy';
      if (c.heard < 6 || c.found < 4) {
        await this.say([['E', c.heard < 6 ? `You have not heard everyone yet, Commander \u2014 ${6 - c.heard} still to speak. I\u2019ll not have a neighbour named by someone who has not listened to the others.` : 'You have listened. Now look. I\u2019ll not have a neighbour named on talk alone \u2014 find what the ground has to say first.']]);
        return;
      }
      const go = await ctx.dialogue.choice('dare', 'You mean to ring it? Then you are certain. The whole town will come.', [{ text: 'Ring the bell. I know who took it.', value: true }, { text: 'Not yet.', value: false }]);
      if (!go) return;
      const who = await this.journal.accuse(); if (!who) return;
      const opts = v.proof.slice(); const rot = (st.wrong + SUSPECTS.findIndex((s) => s.id === who)) % 3; for (let i = 0; i < rot; i++) opts.push(opts.shift());
      let proof = null;
      if (who === v.culprit) proof = await ctx.dialogue.choice('vonderau', `I name ${SUSPECT[who].name}. What gives them away is \u2014`, opts.map((o) => ({ text: o.text, value: o.value })));
      await this.reckoning(ctx, who, proof);
      void easy;
    } finally { this._ringing = false; }
  },

  /** Everyone gathers on the green. */
  async reckoning(ctx, who, proof) {
    const st = this.case, v = st.v, right = who === v.culprit; this.stage = 'reckoning';
    let confessed = false;
    await ctx.cutscene(async () => {
      this.toll(0.9); await ctx.wait(0.9); this.toll(0.8);
      // gather: the six in an arc under the lamp frame, the party facing them
      const ids = ['vale', 'ashby', 'crane', 'thorne', 'lark', 'fenn'];
      ids.forEach((id, i) => { const a = this.npcs[id], ang = (i - 2.5) * 0.36, x = Math.sin(ang) * 7.2, z = 1.2 + Math.cos(ang) * 7.2; halt(a); a.setPos(x, z, faceYaw({ x, z }, { x: 0, z: 1.5 })); a.root.visible = true; });
      if (this.eleanorNpc) { halt(this.eleanorNpc); this.eleanorNpc.setPos(4.4, 3.4, -1.9); }
      ctx.party.place(0, 1.2, 0);
      ctx.cam.cut({ x: -7.5, y: 3.4, z: -4.4 }, { x: 0.6, y: 1.5, z: 6 }, 46); ctx.cam.moveTo({ x: -5.8, y: 2.8, z: -3.2 }, { x: 0.6, y: 1.45, z: 6.4 }, 10, 42);
      await ctx.wait(0.8); this.toll(0.7);
      const acc = this.npcs[who]; const focus = (a) => ctx.cam.cut({ x: a.pos.x * 0.45 + 1.4, y: 2.0, z: a.pos.z - 4.6 }, { x: a.pos.x, y: 1.5, z: a.pos.z }, 34);
      await this.say([['E', 'Neighbours. The Commander has looked and listened, and means to name who took the lamp. Hear it out.']], { lock: false });
      if (right) {
        focus(acc);
        await this.say(v.reckoning, { lock: false });
        if (proof === v.proof[0].value) { await this.say([[v.culprit, '\u2026'], ['E', 'That is clearly reasoned, Commander. I can find no hole in it. I wish that I could.']], { lock: false }); st.trust = st.wrong === 0 ? 3 : 1; }
        else { await this.say([['E', v.proofWrong[proof] + ' That is not proof, Commander.'], [v.culprit, 'No. It isn\u2019t. But I\u2019ll not hide behind a poor argument when the rest of it is true.']], { lock: false }); st.trust = st.wrong === 0 ? 2 : 1; }
        confessed = true;
      } else {
        focus(acc); st.wrong++; st.trust = Math.max(0, 2 - st.wrong);
        const sh = SUSPECT[who].shoes;
        await this.say([['C', `I name ${SUSPECT[who].name}.`], sh !== v.frost ? [who, SHOE_DEFENCE[who]] : v.alibiLine,
          sh !== v.frost ? ['T', `Confirmed. The frost prints are ${SHOES[v.frost].name.toLowerCase()}. ${SUSPECT[who].name} wears ${SHOES[sh].name.toLowerCase()}. I did write that down.`] : [v.alibiBy, 'It is so. I said as much to the Commander this very morning.']], { lock: false });
        ctx.audio.sfx('fail', { volume: 0.5 }); ctx.input.rumbleAll({ weak: 0.4, strong: 0.5 }, 250);
        if (st.wrong >= 2) {
          focus(this.npcs[v.culprit]);
          await this.say([['E', 'That is two neighbours wronged before the whole town, Commander. I vouched for you, and I am sorry for it.'], [v.culprit, 'Enough. *Enough.* I\u2019ll not stand here and watch a third neighbour shamed for what I did.']], { lock: false });
          confessed = true;
        } else await this.say([['E', 'That is one neighbour wronged before the whole town. My vouching will not carry you through a second. Look again, Commander \u2014 and look *properly*.']], { lock: false });
      }
      if (confessed) {
        focus(this.npcs[v.culprit]); ctx.music('wonder');
        await this.say(v.confession, { lock: false });
        ctx.cam.cut({ x: -6, y: 2.6, z: -3.6 }, { x: 1.2, y: 1.5, z: 6 }, 44);
        await this.say([
          ['E', 'Then it is still out there, with every light in the wood gathered round it. They come for cold as moths come for flame. We call them *fetches*.'],
          ['E', st.trust >= 2 ? 'I am coming with you, Commander, and I am bringing a lantern. And the town will ring the bell for us \u2014 they do hate that bell.' : 'I am coming with you, Commander, and I am bringing a lantern. Do not look to the town for more. You have used up their patience.'],
          ['E', `${SUSPECT[v.culprit].name.split(' ').slice(-1)[0]} \u2014 you carried it out. You will help carry it home.`],
          ['T', st.trust >= 3 ? 'Town\u2019s trust: full. I have never seen that number before. I assumed the gauge was decorative.' : st.trust === 2 ? 'Town\u2019s trust: holding. Right name, shaky proof. I have filed it under \u201Cadequate\u201D.' : st.trust === 1 ? 'Town\u2019s trust: thin. One wrong name. They will not come out with us, but they have not barred the gate.' : 'Town\u2019s trust: none. Two wrong names. We do this without the town.']], { lock: false });
      }
    });
    if (!confessed) {
      for (const s of SUSPECTS) { const a = this.npcs[s.id]; halt(a); a.setPos(a.home.x, a.home.z, faceYaw(a.home, a.home.look)); }
      if (this.eleanorNpc) this.eleanorNpc.setPos(POSTS.eleanor.x, POSTS.eleanor.z, faceYaw(POSTS.eleanor, POSTS.eleanor.look));
      this.stage = 'investigate'; this.case.hintLevel = Math.max(this.case.hintLevel, 1);
      ctx.tally.nearMiss('vonderau', 'The Commander has accused an innocent colonist in front of the entire town. That is {n}.');
      ctx.after(6, () => ctx.tally.hint(ctx.difficulty.id === 'hard' ? 'The town\u2019s trust has dropped. A second wrong name and we go into the fog alone.' : tallyHint(v, st, 2, 2)));
      return;
    }
    this.toWoods(ctx);
  },

  // ───────────────────────────────────────────────────────────────── 3 · the woods
  toWoods(ctx) {
    const st = this.case, v = st.v; this.stage = 'woods';
    this.journal.showChip(false);
    for (const s of SUSPECTS) { const a = this.npcs[s.id]; a.interact.enabled = false; if (s.id !== v.culprit) { halt(a); a.setPos(a.home.x, a.home.z, faceYaw(a.home, a.home.look)); } }
    for (const it of this.signIts) it.remove(); this.itBell.remove(); this.itBracket.remove(); this.itPost.enabled = false; this.itPump.enabled = false;
    // the wicket opens
    this.wicketCollider.disabled = true; ctx.audio.play(SFX + 'k_rpg_doorOpen_1.m4a', { volume: 0.9 });
    ctx.tween(1.4, (k) => { this.wicketDoor.rotation.y = -k * 1.9; });
    ctx.world.setBounds({ minX: -44, maxX: 44, minZ: -62, maxZ: 121 });
    this.fogBase = 0.04; this.finale.fogTarget = this.fogBase;
    // Eleanor with her lantern, and the penitent, walk out with the party
    const el = this.eleanor(), worker = this.npcs[v.culprit];
    if (this.eleanorNpc) { el.interact.enabled = false; el.immovable = false; el.stats.speed = 5.5; el.controller = new Follow(() => ctx.p1, -1.8, 1.3); }
    worker.immovable = false; worker.stats.speed = 5.5; worker.controller = new Follow(() => ctx.p1, 1.9, 2.5);
    ctx.party.place(WICKET.x - 1.5, WICKET.z - 6, 0.25); ctx.cam.faceDirection(0.2, 1);
    if (el && this.eleanorNpc) el.setPos(WICKET.x - 3.6, WICKET.z - 7, 0.3); worker.setPos(WICKET.x + 1.2, WICKET.z - 8, 0.2);
    ctx.setCheckpoint(WICKET.x - 1.5, WICKET.z - 6, 0.25);
    ctx.music('mystery');
    this.onCroTree = () => { if (this._cro) return; this._cro = true; const e = this.eleanor(); if (e) ctx.dialogue.bark(e, 'C-R-O. Someone began the word out here, once, and did not finish. We never learned who.', 5); };
    this.finale.begin({ trust: st.trust, worker, eleanor: el, variant: v, onDone: () => this.resolution(ctx) });
    ctx.tally.hint('North wicket is open. The path runs to the Hollow. There are <b>lantern posts</b> along it \u2014 light them with <b>Y</b>. I recommend all of them.');
  },

  // ───────────────────────────────────────────────────────────────── 4 · resolution
  async resolution(ctx) {
    if (this.stage === 'resolution' || this.stage === 'done') return; this.stage = 'resolution';
    const st = this.case, v = st.v, culprit = this.npcs[v.culprit], el = this.eleanor(), g = ctx.game;
    ctx.objectives.done(2); ctx.hud.hideBoss(); ctx.world.peaceful = true;
    let seat = false;
    await ctx.cutscene(async () => {
      await ctx.wait(1.2);
      // a quiet thing at the wood's edge, never explained
      let deer = null;
      try {
        const dx = HOLLOW.x - 10.5, dz = HOLLOW.z - 12.5;
        deer = await ctx.spawn.actor('rk_deer', { pos: { x: dx, z: dz }, yaw: faceYaw({ x: dx, z: dz }, ctx.p1.pos), team: 'neutral', plate: false, stats: { speed: 1.6 } });
        deer.silent = true; deer.ghost = true;
        const y = height(dx, dz);
        ctx.cam.cut({ x: dx + 7.5, y: y + 2.2, z: dz + 7 }, { x: dx, y: y + 1.3, z: dz }, 30); ctx.cam.moveTo({ x: dx + 6, y: y + 1.9, z: dz + 5.6 }, { x: dx, y: y + 1.35, z: dz }, 7, 27);
        await ctx.wait(1.4);
        await this.say([
          ['T', 'One more light. No \u2014 not a light. Not a fetch. I have no category for it.'],
          ['E', 'She comes to the wood\u2019s edge some evenings. A white deer. She has never once run from me.'],
          ['E', 'I have never asked the fog what she is. Some questions a mother does not put.']], { lock: false });
        deer.controller = new PathAI([{ x: dx - 9, z: dz - 7 }], { run: false });
        await ctx.wait(2.6);
      } catch (e) { console.warn('[roanoke] deer scene skipped', e); }
      if (g.fade) await g.fade(true, 700);
      if (deer) deer.remove();
      // back on the green
      const ids = ['vale', 'ashby', 'crane', 'thorne', 'lark', 'fenn'];
      ids.forEach((id, i) => { const a = this.npcs[id], ang = (i - 2.5) * 0.36, x = Math.sin(ang) * 7.2, z = 1.2 + Math.cos(ang) * 7.2; halt(a); a.team = 'neutral'; a.down = false; a.working = false; a.clearEmote(); a.setPos(x, z, faceYaw({ x, z }, { x: 0, z: 1.5 })); a.root.visible = true; a.visual.play('idle', { force: true }); });
      if (this.eleanorNpc) { halt(el); el.setPos(2.6, 4.6, -2.4); }
      ctx.party.place(0, 1.2, 0); ctx.party.healAll();
      if (ctx.scene.fog && 'density' in ctx.scene.fog) { ctx.scene.fog.density = 0.024; this.finale.fogTarget = 0.024; }
      ctx.cam.cut({ x: -7.5, y: 3.2, z: -4.2 }, { x: 0.8, y: 1.5, z: 6 }, 46);
      ctx.music('wonder');
      if (g.fade) await g.fade(false, 900);
      ctx.cam.moveTo({ x: -5.6, y: 2.6, z: -3 }, { x: 0.8, y: 1.45, z: 6.4 }, 14, 42);
      const cname = SUSPECT[v.culprit].name;
      await this.say([
        ['vale', 'Commander. I said certain things at the gate. I should like the roll to show that I was \u2014 incorrect. In the particulars.'],
        ['T', 'I have it timestamped.'],
        ['E', `The lamp is yours; it always was. That leaves ${cname}, who took it down and lied about it, and came out into the fog to fetch it back.`]], { lock: false });
      const mercy = await ctx.dialogue.choice('vonderau', `What do I say about ${cname}?`, [{ text: 'Speak for them.', value: true, sub: 'They did it for the town, and they owned it.' }, { text: 'Leave it to the town.', value: false, sub: 'It is not my place to judge.' }]);
      ctx.flag('mercy', !!mercy);
      if (mercy) await this.say([['C', v.culprit === 'ashby' ? 'She moved it to keep you fed, and she walked back into the fog to make it right. I\u2019d keep her.' : v.culprit === 'thorne' ? 'He was afraid you were forgetting how to look after yourselves. He wasn\u2019t wrong to be afraid. I\u2019d keep him.' : 'He thought he was bringing your ships home. I\u2019ve met worse reasons. I\u2019d keep him on the wall.'], ...v.mercy], { lock: false });
      else await this.say([['C', 'It\u2019s your town and your neighbour. I only came for my lamp.'], ...v.stern, ['E', 'We will be gentler than the Commander fears. We have had a long time to practise.']], { lock: false });
      await this.say([
        ['thorne', 'And the green? Dark again, is it?'],
        ['E', 'We lit this town with tallow and patience before the sky dropped us a lamp, Goodman. We have not forgotten how. Some of us were only pretending to.']], { lock: false });
      // Eleanor's question
      ctx.cam.cut({ x: -1.8, y: 1.9, z: 0.2 }, { x: 2.5, y: 1.5, z: 4.6 }, 32); ctx.cam.moveTo({ x: -1.2, y: 1.8, z: 0.8 }, { x: 2.5, y: 1.5, z: 4.6 }, 16, 28);
      if (this.dareKnown) {
        await this.say([
          ['E', 'Go on, Commander. I have heard how my story is told now, and I am glad I came home to tell them the rest of it.'],
          ['E', 'They none of them needed me to say who could be trusted. They only needed someone to ask.']], { lock: false });
      } else {
        await this.say([
          ['E', this.postRead ? 'Commander. Before you go. You told me people have read that gate post for four hundred years. Then you know how our story is told.' : 'Commander. Before you go. The word on our gate post \u2014 where you come from, do they know it? Then you know how our story is told.'],
          ['E', 'My father sailed for England to fetch us supply. John White, the Governor. He was to be gone three months. I have never asked anyone this, because there has never been anyone to ask.'],
          ['E', 'Did he look for us?'],
          ['C', 'He never stopped. There was a war \u2014 Spain sent a great fleet against England, and every ship was held in port. It was three years before he could get passage back.'],
          ['C', 'He found the houses taken down and the word on the post. He saw there was no cross above it. And he wrote that he was *greatly joyed* \u2014 because it meant you were safe, among friends.'],
          ['C', 'A storm broke the anchor cables before they could reach Croatoan. The ships were driven off, and he could never raise another voyage. But he wrote of you for the rest of his life.'],
          ['E', '\u2026Joyed.'],
          ['E', 'He read it right. He always did read me right.'],
          ['E', 'Three months, he said. I have kept this town on a promise of three months for longer than I can reckon. I think \u2014 I think I may set it down now.'],
          ['E', 'That shore. Has it a name still?'],
          ['C', 'North Carolina. I live down that coast myself, near the Cape Fear. Every schoolchild there learns your name.'],
          ['E', 'Do they. Then somebody had better go and tell them how it came out.']], { lock: false });
        seat = await ctx.dialogue.choice('vonderau', 'There are two spare seats on my ship. One of them is yours, if you want it.', [{ text: 'Offer Eleanor the seat.', value: true }, { text: 'Not this time.', value: false, sub: 'She stays with her town.' }]);
        if (seat) await this.say([
          ['E', 'Leave this place, and the years I have not lived come due. We have always known that. The fog was honest about it, if about nothing else.'],
          ['E', st.trust >= 2 ? 'But you asked before you accused, Commander, and you went into the dark for people who had pointed a pike at you. I should like to see the world that raised such folk.' : 'I am not altogether sure of you, Commander. You named my neighbours wrongly. But you also walked into the fog for them, and that I *am* sure of.'],
          ['E', 'I will come as far as your ship, and decide there with my eyes open. Master Vale has the keys. Goodwife Ashby has the ledger. They never needed me to tell them whom to trust \u2014 only to ask.'],
          ['T', 'Recruit logged: Eleanor Dare. Skill: knowing who to trust. I note that she did not look at Slim when she said it.']], { lock: false });
        else await this.say([['E', 'Then I shall see to my town, and think on what you told me. Joyed. \u2026Go safely, Commander. The gate will know you.']], { lock: false });
      }
    }, { keepCamera: true });
    this.stage = 'done';
    ctx.completeRegion({ part: 'coolant_heart', recruited: seat ? ['dare'] : [], message: seat ? 'Eleanor Dare will come as far as the ship' : 'The lamp that never needed oil' });
  },

  // ───────────────────────────────────────────────────────────────── update
  update(dt, ctx) {
    if (!this.lamps || !this.finale) return;
    this.t += dt; const cam = ctx.cam.cam.position, p1 = ctx.p1; if (!p1) return;
    this.lamps.update(dt, p1.pos, cam);
    this.finale.update(dt);
    if (this.forgeLight) this.forgeLight.intensity = 28 * (0.8 + Math.sin(this.t * 7.3) * 0.1 + Math.sin(this.t * 17.1) * 0.08);
    if (this.fogSheets) { this.fogSheets.position.x = Math.sin(this.t * 0.05) * 6; this.fogSheets.position.z = Math.cos(this.t * 0.037) * 5; }
    // journal shortcut (d-pad right / key 2), when the player is free
    if (this.stage === 'investigate' && !ctx.game.locks.size && ctx.game.state === 'play') { const p = ctx.input.players; if (p[0].pressed('dright') || (p[1].connected && p[1].pressed('dright'))) this.journal.open(); }
    // throttled housekeeping: forest cells and far townsfolk drop out in the fog
    this._acc += dt;
    if (this._acc > 0.3) {
      this._acc = 0; const cull = 86 * (ctx.quality.drawDist || 1);
      for (const c of this.forest) { const dx = c.x - cam.x, dz = c.z - cam.z; c.mesh.visible = dx * dx + dz * dz < cull * cull; }
      const inWoods = this.stage === 'woods' && p1.pos.z > TOWN.z1 + 14;
      for (const id in this.npcs) { const a = this.npcs[id]; if (a.removed || a.controller instanceof Follow || a.working || a.team === 'crew') continue; const dx = a.pos.x - cam.x, dz = a.pos.z - cam.z; a.root.visible = !inWoods && dx * dx + dz * dz < 52 * 52; }
      for (const a of this.extras) { if (a.removed) continue; const dx = a.pos.x - cam.x, dz = a.pos.z - cam.z; a.root.visible = !inWoods && dx * dx + dz * dz < 46 * 46; }
      const far = 64 * (ctx.quality.drawDist || 1);
      for (const m of this.chunks) { const bs = m.geometry.boundingSphere, d = Math.hypot(bs.center.x - cam.x, bs.center.z - cam.z) - bs.radius; m.visible = d < (m.name.endsWith(':glow') ? far + 30 : far); }
    }
    // night noises
    this._owl -= dt; if (this._owl <= 0) { this._owl = 16 + Math.random() * 22; this._hoot(ctx); }
    this._creak -= dt; if (this._creak <= 0) { this._creak = 22 + Math.random() * 26; ctx.audio.play(SFX + (Math.random() < 0.5 ? 'k_rpg_creak1' : 'k_rpg_creak2') + '.m4a', { volume: 0.22, rate: 0.7 + Math.random() * 0.2 }); }
  },
  /** An owl, synthesised (two soft descending hoots). Guarded: silent if the audio graph is not available. */
  _hoot(ctx) {
    try {
      const au = ctx.audio, ac = au && au.ctx, bus = au && au.sfxBus; if (!ac || !bus || ac.state !== 'running') return;
      const t0 = ac.currentTime + 0.05, vol = 0.05 + Math.random() * 0.05, base = 330 + Math.random() * 60;
      [0, 0.42, 0.62].forEach((off, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), d = i === 0 ? 0.3 : 0.2; o.type = 'sine';
        o.frequency.setValueAtTime(base * (i ? 0.94 : 1), t0 + off); o.frequency.exponentialRampToValueAtTime(base * 0.8, t0 + off + d);
        g.gain.setValueAtTime(0.0001, t0 + off); g.gain.linearRampToValueAtTime(vol, t0 + off + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + d);
        o.connect(g); g.connect(bus); o.start(t0 + off); o.stop(t0 + off + d + 0.05);
      });
    } catch (_) { /* no owls tonight */ }
  },

  onRespawn(ctx) { ctx.tally.hint(this.stage === 'woods' ? 'Back at the last light you lit. Nothing was lost. Fight inside the glow.' : 'Back on your feet. Nothing was lost except dignity.'); },

  dispose() {
    if (this.night) this.night.stop(0.5); if (this.wind) this.wind.stop(0.5);
    if (this.hearthEm && this.hearthEm.stop) this.hearthEm.stop();
    if (this.finale) this.finale.dispose(); if (this.journal) this.journal.dispose();
    this.finale = this.journal = this.lamps = this.npcs = this.extras = this.forest = this.chunks = this.case = this.ctx = null;
    this.eleanorNpc = this.pell = this.wicketDoor = this.wicketCollider = this.wicketLamp = this.posts = this.braziers = this.pool = this.forgeLight = this.fogSheets = this.trailMeshes = this.signIts = null;
    this.itBracket = this.itBell = this.itPost = this.itPump = this.hearthEm = this.night = this.wind = this.croatoan = null;
  },
};
