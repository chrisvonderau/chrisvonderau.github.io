// ─────────────────────────────────────────────────────────────────────────────────────────────
//  THE NINTH LEGION  (region id 'rome' · ship part: Flux Coil · recruit: Centurion Marcus)
//
//  Legio IX Hispana marched into a Caledonian mist and out onto this world. Their eagle was lost in the
//  crossing; our Flux Coil fell from the sky still warm, so they mounted it on the pole as their standard.
//  Three honest ways to get it back — the player picks one and may switch until it is done:
//     FIGHT  rome/arena.js   three rounds in the arena under a locked camera (the region's twist)
//     TRADE  rome/trade.js   bring home the real eagle from the wolves' ravine
//     EARN   rome/trial.js   pass Optio Varro's timed drill
//  rome/build.js builds the camp, arena, field and ravine; rome/looks.js defines every Roman;
//  rome/layout.js holds the shared map.   Nobody dies here: Romans yield, wolves run.
// ─────────────────────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { registerLooks, ROME_IDS } from './rome/looks.js';
import { buildScene, updateFires, updateCrowd } from './rome/build.js';
import { SPAWN, GATES, PLAZA, ARENA } from './rome/layout.js';
import { Arena } from './rome/arena.js';
import { Trade } from './rome/trade.js';
import { Trial } from './rome/trial.js';

const S = 'assets/audio/sfx/', J = 'assets/audio/music/k_jingles_';
const GALLUS = { name: 'Legionary Gallus', title: 'Sentry · porta praetoria', id: 'rome_sentry' };
const NASO = { name: 'Legionary Naso', title: 'Sentry · porta praetoria', id: 'rome_sentry' };
const FELIX = { name: 'Tiro Felix', title: 'Recruit · off duty', id: 'rome_tiro' };
const CASSIUS = 'rome_aquilifer';
const HOST_AT = { x: PLAZA.x, z: PLAZA.z + 0.6 };

export default {
  id: 'rome',
  name: 'The Ninth Legion',

  // ───────────────────────────────────────────────────────────────── load
  async load(ctx) {
    registerLooks(ctx);
    ctx.audio.register({ rome_gate: [S + 'k_rpg_creak1.m4a', S + 'k_rpg_creak2.m4a'], rome_latch: S + 'k_rpg_metalLatch.m4a', rome_coins: [S + 'k_rpg_handleCoins.m4a', S + 'k_rpg_handleCoins2.m4a'], rome_draw: [S + 'k_rpg_drawKnife1.m4a', S + 'k_rpg_drawKnife2.m4a'], rome_chop: S + 'k_rpg_chop.m4a',
      rome_fanfare: [J + 'hit00.m4a', J + 'hit04.m4a', J + 'hit08.m4a'], rome_win: [J + 'hit10.m4a', J + 'hit13.m4a', J + 'hit16.m4a'] });
    ctx.audio.preload(['rome_gate', 'rome_latch', 'rome_coins', 'rome_draw', 'rome_chop', 'rome_fanfare', 'rome_win']);
    await ctx.chars.preload(ROME_IDS);

    this.revisit = ctx.save.hasPart('flux_coil');                       // came back after winning the coil
    this.marcusHome = !ctx.save.hasRecruit('marcus');                   // false once he has taken a seat on the ship
    this.hostWho = this.marcusHome ? 'marcus' : 'rome_host';
    this.hostName = this.marcusHome ? 'Marcus' : 'Drusus';
    this.stage = this.revisit ? 'choose' : 'approach'; this.path = null; this.t = 0; this.tick = 0; this.beacons = []; this.npcs = []; this.hideCamp = false; this.seen = {};
    this.c = ctx;

    const B = await buildScene(this, ctx);
    if (this.revisit) { B.coil.visible = false; B.coilLight.intensity = 0; (ctx.flag('standard') === 'eagle' ? B.eagle : B.pigeon).visible = true; if (ctx.flag('standard') === 'eagle') B.lostEagle.visible = false; for (const k in B.gates) { const g = B.gates[k]; g.set(1); g.open = true; g.collider.disabled = true; } }

    // ── people ──
    const npc = async (id, o) => { const a = await ctx.spawn.npc(id, o); this.npcs.push(a); return a; };
    this.host = await ctx.spawn.npc(this.marcusHome ? 'rome_marcus' : 'rome_host', { pos: HOST_AT, yaw: Math.PI, marker: true, label: 'Speak with the Centurion', radius: 3, talk: () => this.talkHost(ctx) });
    this.sentries = [await npc('rome_sentry', { pos: { x: -5.3, z: GATES.S.z - 3.4 }, yaw: Math.PI, name: 'Gallus', label: 'Hail the sentry', talk: () => this.talkSentry(ctx, 0) }), await npc('rome_sentry', { pos: { x: 5.3, z: GATES.S.z - 3.4 }, yaw: Math.PI, name: 'Naso', label: 'Hail the sentry', talk: () => this.talkSentry(ctx, 1) })];
    this.varro = await npc('rome_optio', { pos: { x: -36.4, z: 7.0 }, yaw: Math.PI / 2, name: 'Optio Varro', label: 'Speak with Optio Varro', talk: (a) => this.trial.talk(a) });
    this.cassius = await npc('rome_aquilifer', { pos: { x: 26.4, z: 4.6 }, yaw: -Math.PI / 2, name: 'Aquilifer Cassius', label: 'Speak with the Aquilifer', talk: (a) => this.trade.talk(a) });
    await npc('rome_legionary', { pos: { x: -18, z: 0.4 }, name: 'Legionary', path: [{ x: 19, z: 0.4, wait: 2 }, { x: 19, z: 3.8 }, { x: -19, z: 3.8, wait: 2 }, { x: -19, z: 0.4 }] });
    this.dicers = [await npc('rome_tiro', { pos: { x: B.dice.x - 1.3, z: B.dice.z }, yaw: Math.PI / 2, name: 'Tiro Felix', emote: 'sit', label: 'Watch the dice game', talk: () => this.diceGag(ctx) }), await npc('rome_tiro', { pos: { x: B.dice.x + 1.3, z: B.dice.z }, yaw: -Math.PI / 2, name: 'Tiro Pullo', emote: 'sit', label: 'Watch the dice game', talk: () => this.diceGag(ctx) })];

    // ── the three ways ──
    this.arena = new Arena(this, ctx); this.trade = new Trade(this, ctx); this.trial = new Trial(this, ctx);
    this.arenaDoor = ctx.world.addInteractable({ pos: { x: ARENA.x, y: 0, z: ARENA.z - ARENA.r - 2.2 }, radius: 3.2, enabled: this.revisit, label: () => (this.revisit ? 'Enter the arena (exhibition bout)' : 'Enter the arena (fight for the coil)'), onUse: () => this.enterArena(ctx) });

    // ── things to look at (the crew cannot help themselves) ──
    ctx.world.addInteractable({ pos: { x: B.latrine.x, y: 0, z: B.latrine.z }, radius: 2.6, label: 'Inspect the latrine', onUse: () => this.latrineGag(ctx) });
    ctx.world.addInteractable({ pos: { x: -6.4, y: 0, z: GATES.S.z + 3.4 }, radius: 2.6, label: 'Admire the rampart', onUse: () => this.rampartGag(ctx) });
    this.lookStd = ctx.world.addInteractable({ pos: { x: B.daisPos.x - 2.6, y: 0, z: B.daisPos.z - 3.2 }, radius: 2.2, label: 'Look at the standard', enabled: !this.revisit, onUse: () => this.standardGag(ctx) });

    // ── three curiosities for people who poke into corners ──
    const gold = new THREE.MeshStandardMaterial({ color: 0xf2c050, metalness: 1, roughness: 0.25, emissive: 0x6a4a10, emissiveIntensity: 0.6 }), bone = new THREE.MeshStandardMaterial({ color: 0xf0ead8, roughness: 0.6, emissive: 0x3a3428, emissiveIntensity: 0.5 });
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 18), gold); coin.rotation.x = Math.PI / 2; const coinG = new THREE.Group(); coinG.add(coin);
    const dice = new THREE.Group(); for (const [x, y, r] of [[-0.11, 0, 0.3], [0.12, 0.03, 1.1]]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.17, 0.17), bone); d.position.set(x, y, 0); d.rotation.set(r, r * 2, 0); dice.add(d); }
    const wreath = new THREE.Group(); { const w = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 6, 18, 5.4), gold); w.rotation.x = Math.PI / 2; wreath.add(w); }
    const yR = ctx.world.heightAt(79, 27);
    this.curios = [['coin', coinG, { x: -21.6, z: 25.7 }, 'A denarius of Trajan'], ['dice', dice, { x: -82.8, z: -8.8 }, 'A legionary\u2019s lucky dice'], ['wreath', wreath, { x: 79, y: yR, z: 27 }, 'A gold victor\u2019s wreath']];
    for (const [key, obj, pos, label] of this.curios) { if (ctx.flag('c_' + key)) continue; ctx.spawn.pickup('part', pos, { object: obj, label, toss: false, magnet: false, onCollect: () => this.foundCurio(ctx, key) }); }
  },

  // ───────────────────────────────────────────────────────────────── start
  async start(ctx) {
    const B = this.built;
    ctx.music('explore');
    this.wind = ctx.audio.play('amb:wind_dust', { loop: true, volume: 0.32, fadeIn: 2 });
    this.campAmb = ctx.audio.play('amb:camp', { loop: true, volume: 0.001, fadeIn: 1 });
    this.fireAmb = ctx.audio.play('amb:fire', { loop: true, volume: 0.001, fadeIn: 1 });
    // dust in the low sun: a slow haze and a few bright motes that follow the action
    this.dustPos = new THREE.Vector3(SPAWN.x, 2, SPAWN.z);
    this.haze = ctx.fx.emitter({ pos: this.dustPos, rate: 4, color: 0xe8c490, speed: 0.22, up: 0.04, life: 5.5, size: 1.1, size2: 2.0, alpha: 0.055, additive: false, radius: 15, drag: 0.1 });
    this.motes = ctx.fx.emitter({ pos: this.dustPos, rate: 9, color: 0xffdca8, color2: 0xffb060, speed: 0.18, up: 0.06, life: 3.6, size: 0.07, size2: 0.03, alpha: 0.75, radius: 11, drag: 0.1 });
    ctx.titleCard('Lost AD 117', 'The Ninth Legion', this.revisit ? 'The camp remembers you' : 'Fight for it, trade for it, or earn it');
    if (this.revisit) { this.showChoices(); ctx.tally.hint('The Ninth has kept the gates open for you. The arena, the drill field and the centurion are all where you left them.'); return; }
    ctx.objectives.set('Recover the Flux Coil', ['Follow the road to the camp of the Ninth'], 'The Ninth Legion');
    ctx.tally.hint('Our Flux Coil is somewhere inside that palisade. So are roughly five thousand Romans. I recommend the road, and manners.');
    ctx.world.addTrigger({ pos: { x: 0, z: GATES.S.z - 9.5 }, radius: 6.5, onEnter: () => this.gateScene(ctx) });
    ctx.world.addTrigger({ pos: { x: 0, z: GATES.S.z + 6 }, radius: 5, onEnter: () => this.insideCamp(ctx) });
    ctx.world.addTrigger({ pos: { x: 0, z: PLAZA.z - 7 }, radius: 5, onEnter: () => this.buddy(ctx, ['Commander. Top of that pole. That is OUR coil, wearing a little red skirt.', 'There she is! On a stick! They have made her a bracket — that is actually lovely work.', 'That is the Flux Coil. They are *saluting* it. Nobody sneeze on anything.']) });
    void B;
  },

  // ───────────────────────────────────────────────────────────────── small helpers
  has(ctx, id) { return ctx.party.all().some((a) => a.charId === id); },
  /** A speech bubble from whichever crewmate is actually here. lines: [slim, dottie, doc] */
  buddy(ctx, lines, secs = 4) { const b = ctx.party.buddy; if (!b || !b.alive) return; const i = ['slim', 'dottie', 'doc'].indexOf(b.charId); b.say(lines[Math.max(0, i)], secs); },
  setBeacon(x, z, color = 0xffb454) { const ctx = this.c; const b = ctx.props.beacon(color, 16); b.position.set(x, ctx.world.heightAt(x, z), z); ctx.scene.add(b); this.beacons.push(b); return b; },
  clearBeacons() { for (const b of this.beacons) { this.c.scene.remove(b); b.geometry.dispose(); b.material.dispose(); } this.beacons.length = 0; },
  setPath(p) { this.path = p; this.c.flag('path', p); },
  openGates(ctx) { for (const k of ['N', 'E', 'W']) this.built.gates[k].swing(true, 1.8); },

  /** The objective panel + beacons while the player is free to pick (or re-pick) a way. */
  showChoices() {
    const ctx = this.c; this.clearBeacons(); this.stage = 'choose'; this.arenaDoor.enabled = true;
    if (this.revisit) {
      const steps = ['Optional · an exhibition bout in the arena', 'Optional · beat your time on Varro\u2019s field'];
      if (this.trade.state !== 'done') steps.push('Optional · the lost eagle — ask Cassius at the sunset gate');
      steps.push(`Speak with ${this.hostName} to take your leave`);
      ctx.objectives.set('Visit the Ninth', steps, 'Return visit');
    } else ctx.objectives.set('Win back the Flux Coil', ['FIGHT · the arena, beyond the far gate', 'TRADE · the lost eagle — ask Cassius at the sunset gate', 'EARN · the trial — ask Optio Varro on the drill field'], 'Choose one way');
    this.setBeacon(ARENA.x, ARENA.z - ARENA.r - 2.2, 0xff7a4a);
    if (this.trade.state !== 'done') this.setBeacon(this.cassius.pos.x, this.cassius.pos.z, 0xffd27a);
    this.setBeacon(this.varro.pos.x, this.varro.pos.z, 0x8fe0a0);
  },

  // ───────────────────────────────────────────────────────────────── (1) the approach
  talkSentry(ctx, i) {
    if (this.stage === 'approach') return this.gateScene(ctx);
    ctx.dialogue.bark(this.sentries[i], i ? 'Mind the ditch. I dug that ditch.' : ['Via Praetoria, straight ahead. Touch nothing.', 'Still here. Still standing. It is what we do.'][this.stage === 'camp' ? 0 : 1], 3.4);
  },
  async gateScene(ctx) {
    if (this.stage !== 'approach') return; this.stage = 'gate';
    const z = GATES.S.z, amelia = this.has(ctx, 'earhart');
    await ctx.cutscene(async () => {
      ctx.party.place(0, z - 8.4, 0);
      ctx.cam.cut({ x: 6.2, y: 1.9, z: z - 12.5 }, { x: 0, y: 2.3, z: z - 2 }, 50); ctx.cam.moveTo({ x: 4.6, y: 2.4, z: z - 11 }, { x: 0, y: 2.5, z: z - 2 }, 9);
      ctx.audio.sfx('rome_draw', { pos: this.sentries[0].pos });
      await ctx.dialogue.say([
        { who: GALLUS, text: '*Consiste!* Halt! Who approaches the camp of the Ninth Hispana?' },
        { who: 'slim', text: 'Commander, that fella said "consist" and I heard "halt". Either I speak Latin now or it is the heat.' },
        amelia ? { who: 'earhart', text: 'Everyone here understands everyone. Don\u2019t pull at that thread, Slim. I spent 1938 on it and all I got was a headache and a very dear friend from Phoenicia.' }
               : { who: 'tally', text: 'Everyone on this world understands everyone. I have forty-one theories. The leading one is "do not ask".' },
        { who: 'vonderau', text: 'Commander Vonderau. Our ship came down beyond the ridge. We have business with your commanding officer.' },
        { who: NASO, text: 'They fell from the sky, Gallus. Same as the standard did.' },
        { who: GALLUS, text: '…Open the gate. The Centurion will want to look at these himself. You — soft-boots — you walk in, you touch nothing, and you *do not* stare at the standard.' },
      ], { lock: false });
      ctx.cam.moveTo({ x: 0, y: 2.6, z: z - 13 }, { x: 0, y: 2.6, z: z + 4 }, 2.4);
      await this.built.gates.S.swing(true, 2.2);
      await ctx.wait(0.4);
    });
    ctx.cam.faceDirection(0, 1);
    this.stage = 'camp'; ctx.objectives.done(0); ctx.objectives.add('Present yourself to the Centurion at the standard');
    ctx.tally.nearMiss('slim', 'Slim has saluted a Roman sentry with the wrong hand. That is {n}.');
    this.setBeacon(HOST_AT.x, HOST_AT.z, 0x8ff0ff);
  },
  insideCamp(ctx) {
    ctx.setCheckpoint(0, GATES.S.z + 5, 0);
    ctx.tally.hint('Legionaries counted: five thousand, two hundred and forty. Legionaries who look pleased to see us: recounting. Have a look around — <b>Y</b> inspects things.');
    this.buddy(ctx, ['Nobody has aged a day in here. Some of these boys have been nineteen for nineteen hundred years.', 'Ditch, bank, palisade, four gates dead square. Whoever laid this out owned a very good piece of string.', 'Five thousand men, one water supply. I am not touching ANYTHING.']);
  },

  // optional comedy at points of interest — each plays once in full, then leaves a one-liner
  async rampartGag(ctx) {
    if (this.seen.rampart) { this.buddy(ctx, ['Still square.', 'Hello, Gerald.', 'It is a wall. I am fine with walls.'], 2.5); return; }
    this.seen.rampart = true;
    await ctx.dialogue.say([
      { who: 'dottie', text: 'Look at this. Ditch, bank, sharpened palisade, a gate on every side. No power tools. I asked one of them how long it took.' },
      { who: 'dottie', text: '*One afternoon.* They build one of these every single evening on the march and knock it down in the morning. I have waited six weeks for a plumber.' },
      { who: 'dottie', text: 'I am calling the big gate Gerald.' },
      { who: NASO, text: 'It is called the Porta Praetoria.' },
      { who: 'dottie', text: 'Gerald Praetoria. Even better.' },
    ]);
  },
  async latrineGag(ctx) {
    if (this.seen.latrine) { this.buddy(ctx, ['Nope.', 'It really is good drainage.', 'I can still see the sponge when I close my eyes.'], 2.5); return; }
    this.seen.latrine = true;
    await ctx.dialogue.say([
      { who: 'doc', text: 'Commander. *Commander.* It is one bench. Five holes. No partitions. They sit there *together*, and — is that a sponge? On a stick? In a shared bucket?' },
      { who: 'dottie', text: 'Graded trench, downhill of the tents, downwind of the kitchens. Honestly, Doc, that is very sound sanitary engineering.' },
      { who: 'doc', text: 'IT IS A COMMUNAL SPONGE, DOTTIE.' },
      { who: 'slim', text: 'I will say this for it: a man would never be short of conversation.' },
    ]);
    ctx.tally.nearMiss('doc', 'The Doc has seen the communal sponge. He will not be the same. That is {n}.');
  },
  async standardGag(ctx) {
    if (this.seen.standard) { this.buddy(ctx, ['Still ours. Still up there.', 'They dusted her. Somebody DUSTED her.', 'Do not touch the pole. Do not touch anything near the pole.'], 2.6); return; }
    this.seen.standard = true;
    await ctx.dialogue.say([
      { who: 'dottie', text: 'That is her all right. Serial plate and everything. And listen — hear that hum? That is a harmonic leak in the secondary winding.' },
      { who: 'slim', text: 'They think it is singing to them.' },
      { who: 'dottie', text: 'I know. Look at their faces. …I am not going to be the one to tell them.' },
    ]);
  },
  async diceGag(ctx) {
    if (this.seen.dice) { ctx.dialogue.bark(this.dicers[0], 'Remember: he always charges twice. The second one, he is tired.', 3.6); return; }
    this.seen.dice = true;
    await ctx.dialogue.say([
      { who: FELIX, text: 'Dice, stranger? Three sixes is a Venus. Loser buys the wine. There is no wine. It is mostly the principle of the thing.' },
      { who: 'slim', text: 'Boys, where I come from this game has a name, and I am very, *very* good at it.' },
      { who: 'tally', text: 'He is not. Records are available on request.' },
      { who: FELIX, text: '…Venus. Again. I will take the strange bracelet with the little moving sticks, thank you.' },
      { who: FELIX, text: 'Do not look so sad, sky-man. Here is something worth more than a bracelet: if you ever face *Ferox* in the arena — he always charges twice. The second time, he is tired.' },
    ]);
    ctx.tally.nearMiss('slim', 'Slim has lost his wristwatch to a recruit born in the year 99. That is {n}.');
  },
  foundCurio(ctx, key) {
    ctx.flag('c_' + key, true); ctx.inventory.add('scrap', 3);
    const n = ['coin', 'dice', 'wreath'].filter((k) => ctx.flag('c_' + k)).length;
    ctx.tally.hint(`Curiosity logged (${n}/3), and three scrap\u2019s worth of gratitude from me. ${n === 3 ? 'That is all of them. You have out-poked every corner of a Roman camp.' : 'There are more. The Ninth has been losing things for nineteen centuries.'}`);
  },

  // ───────────────────────────────────────────────────────────────── (2) the Centurion
  async talkHost(ctx) {
    const H = this.hostWho;
    if (this.stage === 'approach' || this.stage === 'gate') return;
    if (this.stage === 'camp') return this.firstAudience(ctx);
    if (this.stage === 'won') return this.ceremony(ctx);
    if (this.stage !== 'choose') return;
    if (this.revisit) {
      const opts = []; if (this.marcusHome) opts.push({ text: 'Ask Marcus about the seat', value: 'seat', sub: 'Two seats on the ship. One could be his.' });
      opts.push({ text: 'Take our leave', value: 'leave', sub: 'Return to the ship' }, { text: 'Stay a while', value: 'stay' });
      const v = await ctx.dialogue.say([{ who: H, text: this.marcusHome ? 'Commander. The coil serves you well, I trust? The men still argue about which of you hit hardest. I let them.' : 'Commander. Marcus left me the vine staff and a list of things not to let Varro do. The Ninth stands. What do you need?', choices: opts }]);
      if (v === 'seat') return this.farewell(ctx, true);
      if (v === 'leave') { await ctx.dialogue.say([{ who: H, text: 'Then go well. The gate knows you now.' }]); ctx.completeRegion({ part: 'flux_coil', recruited: [], message: 'The Ninth holds its ground' }); }
      return;
    }
    const v = await ctx.dialogue.say([{ who: H, text: 'Still deciding? Rome also invented the appeal. Arms, exchange or merit — the standard does not mind which.',
      choices: [{ text: 'Fight for it', value: 'fight', sub: 'The arena, beyond the far gate' }, { text: 'Trade for it', value: 'trade', sub: 'Cassius, at the sunset gate' }, { text: 'Earn it', value: 'earn', sub: 'Optio Varro, on the drill field' }, { text: 'Still thinking', value: null }] }]);
    if (v) this.pointTo(ctx, v);
  },
  pointTo(ctx, v) {
    const H = this.host; this.setPath(v);
    if (v === 'fight') { H.say('The far gate, then, and the Ninth in the stands. I will be in my box.', 4); ctx.cam.faceDirection(0, 1); }
    if (v === 'trade') { H.say('Cassius keeps his vigil at the sunset gate. Go gently with him.', 4); ctx.cam.faceDirection(1, 0); }
    if (v === 'earn') { H.say('Varro is on the drill field, out the dawn gate. Bring your lungs.', 4); ctx.cam.faceDirection(-1, 0); }
  },
  async firstAudience(ctx) {
    const H = this.hostWho; this.stage = 'talk'; this.clearBeacons();
    const v = await ctx.dialogue.say([
      { who: H, text: 'So. The sky drops a second gift on the Ninth. Stand straight when a centurion inspects you.' },
      { who: H, text: 'Soft boots. No calluses. Armour like a boiled egg. And yet you walked up to my gate without a tremor. *Interesting.*' },
      { who: 'slim', text: 'Boiled egg. Commander, I think he likes us.' },
      { who: 'vonderau', text: 'Centurion. The coil on your standard came off my ship. Without it we cannot fly home.' },
      { who: H, text: 'We marched into a mist in Caledonia and out onto this plain. In the crossing our *eagle* was lost. A legion without its eagle is struck from the rolls. Five thousand men, and not one of us exists.' },
      { who: H, text: 'Then this fell out of the sky. Still warm. Singing. The men took it for a sign. So did I. It is the standard of the Ninth, and they have kept perfect discipline under it ever since.' },
      { who: 'tally', text: 'For my tally: asking the Roman army for its sacred object back. I have opened a new column. It is called "all of you".' },
      { who: H, text: 'I will not have my men watch their standard carried off like a stolen goat. But Rome is *law*, Commander, and by our law a thing may leave a legion three ways.' },
      { who: H, text: '*Won by arms* — in the arena, before the Ninth. *Exchanged* for a thing of greater worth — and only our true eagle is that. Or *awarded for merit* — pass the trial of the Ninth, and I will issue it to you as I would issue a man his boots.',
        choices: [{ text: 'We will fight for it.', value: 'fight', sub: 'Three rounds in the arena' }, { text: 'We will find your eagle.', value: 'trade', sub: 'A ravine beyond the walls. Wolves.' }, { text: 'We will earn it.', value: 'earn', sub: 'Optio Varro and his sandglass' }] },
    ]);
    await ctx.dialogue.say([
      { who: H, text: v === 'fight' ? 'Ha! The boiled egg has a yolk. The arena is beyond the far gate.' : v === 'trade' ? '…You would go into the Gullet for strangers. Speak to Cassius at the sunset gate. He carried her. He has not forgiven himself.' : 'Then you are Varro\u2019s problem. The drill field, out the dawn gate. He is expecting to be disappointed.' },
      { who: H, text: 'The gates of the camp are open to you. Change your mind as often as you like until the thing is done — I am a centurion, not a magistrate.' },
    ]);
    this.openGates(ctx); ctx.setCheckpoint(0, PLAZA.z - 5, 0);
    this.lookStd.enabled = true;
    this.showChoices(); this.pointTo(ctx, v);
    ctx.tally.hint('Three ways to the coil, and you may switch. <b>Fight</b> is loud, <b>Trade</b> is a long walk with teeth in it, <b>Earn</b> is a stopwatch. The beacons mark where each begins.');
  },

  // ───────────────────────────────────────────────────────────────── FIGHT entry / exit
  async enterArena(ctx) {
    if (this.stage !== 'choose' || this.arena.active || this.trial.state !== 'idle') return;
    const ok = await ctx.dialogue.choice('tally', this.revisit ? 'An exhibition bout. Nothing is at stake except Slim\u2019s remaining dignity. Proceed?' : 'Beyond this gate: three rounds, one fixed camera, five thousand critics. You may yield at the gate at any time. Proceed?', [{ text: 'Enter the arena', value: true }, { text: 'Not yet', value: false }]);
    if (!ok) return;
    if (!this.revisit) this.setPath('fight');
    this.arenaDoor.enabled = false;
    this.arena.begin(this.revisit);
  },
  arenaEnded(won) {
    this.host.setPos(HOST_AT.x, HOST_AT.z, Math.PI);
    if (won) { this.pathDone('fight'); return; }
    this.c.party.place(ARENA.x, ARENA.z - ARENA.r - 5, Math.PI);
    this.showChoices();
  },

  // ───────────────────────────────────────────────────────────────── (3) resolution
  /** A way has been completed. First visit → go and be given the coil. Return visit → a small prize. */
  pathDone(path) {
    const ctx = this.c; this.setPath(path); this.clearBeacons();
    this.host.setPos(HOST_AT.x, HOST_AT.z, Math.PI);
    if (this.revisit) { this.reward(ctx, path); this.showChoices(); return; }
    this.stage = 'won'; this.arenaDoor.enabled = false; ctx.setCheckpoint(0, PLAZA.z - 6, 0); ctx.music('explore');
    ctx.objectives.set('Claim the Flux Coil', [`Return to ${this.hostName} at the standard`], path === 'fight' ? 'Won by arms' : path === 'trade' ? 'A fair exchange' : 'Awarded for merit');
    this.setBeacon(HOST_AT.x, HOST_AT.z, 0x8ff0ff);
    ctx.tally.hint('That is the hard part done. The Centurion is waiting at the standard with our coil and, I suspect, a speech.');
  },
  reward(ctx, path) {
    const p = ctx.p1.pos, drop = (kind, n, amount) => { for (let i = 0; i < n; i++) ctx.spawn.pickup(kind, { x: p.x + Math.cos(i * 1.9) * 1.6, z: p.z + Math.sin(i * 1.9) * 1.6 }, { amount }); };
    if (path === 'fight') { drop('scrap', 4, 2); drop('health', 1); ctx.toast('<b>Victor\u2019s purse</b> — the Ninth pays its wagers'); ctx.flag('laurel', true); }
    else if (path === 'trade') { drop('cell', 3, 1); drop('ration', 3, 1); ctx.toast('<b>The legion\u2019s gratitude</b> — cells and field rations'); }
    else { drop('ammo', 3, 6); drop('scrap', 2, 2); if (this.trial.fast) drop('cell', 1, 1); ctx.toast('<b>Legionary\u2019s issue</b> — you are on the rolls of the Ninth'); ctx.flag('honorary', true); }
    ctx.audio.sfx('rome_coins');
  },
  async ceremony(ctx) {
    if (this.stage !== 'won') return; this.stage = 'ceremony'; this.clearBeacons();
    const B = this.built, H = this.hostWho, d = B.daisPos, path = this.path, coil = B.coil;
    await ctx.cutscene(async () => {
      ctx.party.place(d.x, d.z - 6.4, 0); this.host.setPos(d.x + 2.2, d.z - 3.9, Math.PI - 0.5);
      if (path === 'trade') { this.cassius.setPos(d.x - 2.2, d.z - 3.9, Math.PI + 0.5); this.cassius.root.visible = true; }
      ctx.cam.cut({ x: d.x - 6, y: 1.9, z: d.z - 10.5 }, { x: d.x + 0.5, y: 3.2, z: d.z }, 52); ctx.cam.moveTo({ x: d.x - 4.4, y: 2.3, z: d.z - 9.5 }, { x: d.x + 0.4, y: 3.5, z: d.z }, 12);
      ctx.audio.sfx('rome_fanfare'); ctx.music('triumph');
      await ctx.dialogue.say(path === 'fight' ? [
        { who: H, text: 'Legion! You saw it. Three rounds, fairly fought, and Ferox on the sand asking who moved the wall. The thing was *won by arms*. Let no man say the Ninth does not pay its wagers.' },
        { who: H, text: 'Lower the standard.' },
      ] : path === 'trade' ? [
        { who: H, text: '…You walked into the Gullet. And you walked out carrying her.' },
        { who: CASSIUS, text: 'Centurion. Permission never to put her down again.' },
        { who: H, text: 'Denied. Put her on the pole, man, where five thousand of us can see her. …And lower the sky-thing. Gently. It has served.' },
      ] : [
        { who: H, text: 'Varro tells me there is a new legionary on the rolls. He told me through his teeth, which is how I know it is true.' },
        { who: H, text: 'Legionary Vonderau. Step forward and be *issued*. One coil, flux, sky-fallen. Sign for it.' },
        { who: 'vonderau', text: 'Sign with what?' },
        { who: H, text: 'You make a mark. Half the Ninth makes a mark. Do not embarrass me in front of the men. …Lower the standard.' },
      ], { lock: false });
      // the coil comes down the pole and into the Commander's hands
      ctx.cam.moveTo({ x: d.x - 3.2, y: 2.6, z: d.z - 8 }, { x: d.x, y: 3.6, z: d.z - 1 }, 2.6);
      const y0 = coil.position.y, li = B.coilLight.intensity; ctx.audio.sfx('power');
      await ctx.tween(3.0, (k) => { coil.position.y = y0 + (1.25 - y0) * k; coil.position.z = -5.5 * k * k; coil.rotation.y += 0.12; B.coilLight.position.copy(coil.position); B.coilLight.intensity = li * (1 + k); });
      ctx.fx.glow({ x: d.x, y: 1.9, z: d.z - 5.5 }, 0x8ff0ff, 40); ctx.fx.ring({ x: d.x, y: 0.1, z: d.z - 5.5 }, { color: 0x8ff0ff, radius: 5, life: 0.8 }); ctx.audio.sfx('part'); ctx.input.rumbleAll({ weak: 0.5, strong: 0.4 }, 500);
      coil.visible = false; ctx.tween(1.2, (k) => { B.coilLight.intensity = li * 2 * (1 - k); });
      ctx.toast('<b>Flux Coil</b> recovered'); ctx.objectives.done(0);
      await ctx.wait(0.9);
      // and something goes up in its place
      const up = path === 'trade' ? B.eagle : B.pigeon; up.visible = true; up.position.y = 1.2;
      this.trade.dropCarry();
      ctx.cam.moveTo({ x: d.x - 3.5, y: 2.2, z: d.z - 8.5 }, { x: d.x, y: 4.6, z: d.z }, 2.4);
      await ctx.tween(2.4, (k) => { up.position.y = 1.2 + 4.0 * k; });
      ctx.audio.sfx('rome_win'); this.arena.cheer(1.2);
      await ctx.dialogue.say(path === 'trade' ? [
        { who: H, text: 'A legion that has its eagle *is* a legion. You have given the Ninth back its name, Commander. No gate of ours is closed to you — not on this world.' },
        { who: 'dottie', text: 'Hello, gorgeous. Did they POLISH you? They polished her. Commander, these people can stay.' },
      ] : [
        { who: 'dottie', text: 'Hello, gorgeous. Did they POLISH you? They polished her. Commander, these people can stay.' },
        { who: H, text: 'The pole will not stand bare. Tiro Felix has… carved a replacement.' },
        { who: 'slim', text: 'That is a pigeon.' },
        { who: H, text: 'It is an *eagle*. Felix is new.' },
      ], { lock: false });
    });
    ctx.flag('standard', path === 'trade' ? 'eagle' : 'pigeon');
    this.reward(ctx, path);
    if (path === 'earn') ctx.tally.hint('Note: the Commander now holds rank in two services, nineteen centuries apart. Back pay will be complicated.');
    await ctx.wait(1.4);
    await this.farewell(ctx, false);
  },

  /** Marcus asks about Rome, and decides whether to leave a place where nobody ages for one where the years will find him. */
  async farewell(ctx, later) {
    const H = this.hostWho;
    if (!this.marcusHome) {
      await ctx.dialogue.say([{ who: H, text: 'Marcus would have had a better speech. I have this: you kept your word to the Ninth. Go well.' }, { who: 'vonderau', text: 'Hold your ground, Centurion.' }]);
      return ctx.completeRegion({ part: 'flux_coil', recruited: [] });
    }
    const about = await ctx.dialogue.say([
      { who: 'marcus', text: later ? 'The seat. I have thought about little else. Before I answer — tell me honestly, as you did not have time to before.' : 'Before you go, Commander. You are from *after*. So tell a soldier one thing, honestly.' },
      { who: 'marcus', text: 'Rome. Does she still stand?',
        choices: [{ text: 'The empire fell. The city never did.', value: 'a' }, { text: 'People still throw coins in her fountains and make a wish.', value: 'b' }, { text: 'You would hate the traffic. You would love the roads.', value: 'c' }] },
    ]);
    await ctx.dialogue.say([
      { who: 'marcus', text: about === 'a' ? 'Fell. …Yes. We always knew, the way a man knows about winter. But the city stands?' : about === 'b' ? 'Coins. In the fountains. For luck? …We did that. My mother did that.' : 'Traffic. Carts, then. There were always too many carts. Some things the gods do not fix.' },
      { who: 'vonderau', text: 'Your roads are still under ours. Your laws, your calendar, your months. Half of what I just said was Latin. And children still learn the name of the Ninth — because nobody ever found out what became of you.' },
      { who: 'marcus', text: '…So we are remembered for being *lost*. Ha. The men will like that a good deal less than I do.' },
      { who: 'marcus', text: 'The flying woman told me how it is. Here, no one ages. Leave, and the years come to collect. Nineteen centuries is a long debt for one man.' },
      { who: 'doc', text: 'Medically speaking, I have no idea what happens. I would like that written down, and then I would like to sit.' },
      { who: 'marcus', text: 'I have stood the same watch since before your grandfathers\u2019 grandfathers. The men have Varro, and Varro has the drill. I find I should like to walk one road of ours that is *still there*, and pay whatever it costs.' },
    ]);
    const yes = await ctx.dialogue.say([{ who: 'marcus', text: 'Two seats, you said. Is there a place on your ship for an old soldier? Say no and I will think no less of you. The Ninth is not a bad place to stand forever.',
      choices: [{ text: 'There is a seat for you, Centurion.', value: true, sub: 'Marcus joins the lost who may come home' }, { text: 'Your men need you. We will carry word of the Ninth home.', value: false, sub: 'He stays with the legion' }] }]);
    if (yes) {
      await ctx.dialogue.say([
        { who: 'marcus', text: 'Then I will hand Varro the vine staff, and take my leave of the Ninth as a centurion should: on my feet, and before I can change my mind.' },
        { who: 'marcus', text: 'If the years do find me on your road, Commander — let them. A soldier should not be owed anything.' },
        { who: 'tally', text: 'Recruit logged: Marcus, Centurion. Skills: shield wall, discipline, disapproval. Estimated age: do not ask.' },
      ]);
      return ctx.completeRegion({ part: 'flux_coil', recruited: ['marcus'] });
    }
    await ctx.dialogue.say([
      { who: 'marcus', text: 'A hard word, kindly given. You are right. A centurion does not walk off his wall because the view is better elsewhere.' },
      { who: 'marcus', text: 'Then tell them the Ninth still holds its ground. *Ave atque vale*, Commander. Hail, and farewell.' },
    ]);
    if (later) return;
    return ctx.completeRegion({ part: 'flux_coil', recruited: [], message: 'The Ninth holds its ground' });
  },

  // ───────────────────────────────────────────────────────────────── update
  update(dt, ctx) {
    const B = this.built; if (!B) return;
    this.t += dt;
    const f = ctx.world.focus;
    updateFires(B, dt, f, this.t);
    this.arena.update(dt); this.trade.update(dt); this.trial.update(dt);
    updateCrowd(B, this.t, this.arena.excite);
    if (B.coil.visible) B.coil.rotation.y += dt * 0.7;
    this.dustPos.set(f.x, f.y + 2.2, f.z);
    this.tick -= dt;
    if (this.tick <= 0) {                                    // twice a second: cull far Romans, breathe the ambience
      this.tick = 0.5; const cam = ctx.cam.cam.position;
      for (const a of this.npcs) if (!a.removed) a.root.visible = !this.hideCamp && Math.hypot(a.pos.x - cam.x, a.pos.z - cam.z) < 64;
      if (!this.host.removed) this.host.root.visible = Math.hypot(this.host.pos.x - cam.x, this.host.pos.z - cam.z) < 80;
      const inCamp = Math.max(0, 1 - Math.hypot(f.x, f.z - 2) / 46); if (this.campAmb) this.campAmb.setVolume(0.001 + inCamp * 0.3, 0.6);
      let near = 99; for (const fi of B.fires) if (fi.d < near) near = fi.d; if (this.fireAmb) this.fireAmb.setVolume(0.001 + Math.max(0, 1 - near / 9) * 0.4, 0.5);
      for (const b of this.beacons) b.material.opacity = 0.13 + Math.sin(this.t * 2.4) * 0.04;
    }
  },

  onRespawn(ctx) {
    if (this.arena.active) this.arena.restartRound(); else if (this.trade.state === 'hunt') this.trade.onRespawn(); else ctx.tally.hint('Back on your feet. Nothing was lost except dignity.');
  },

  dispose() {
    for (const h of [this.wind, this.campAmb, this.fireAmb]) if (h) h.stop(0.5);
    if (this.arena) this.arena.dispose(); if (this.trade) this.trade.dispose(); if (this.trial) this.trial.dispose();
    this.built = null; this.host = null; this.sentries = null; this.varro = null; this.cassius = null; this.dicers = null; this.npcs = null; this.beacons = []; this.arena = this.trade = this.trial = null; this.c = null; this.haze = this.motes = null; this.arenaDoor = this.lookStd = null; this.curios = null;
  },
};
