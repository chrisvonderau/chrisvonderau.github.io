// ─────────────────────────────────────────────────────────────────────────────────────────────
//  REGION TEMPLATE — "The Shallows"  (playable from the map table as the practice run)
//
//  Copy this file to src/regions/<id>.js, change `id`/`name`, and build your region.
//  Everything a region needs is on `ctx` (see ENGINE.md). The engine calls, in order:
//
//     await load(ctx)     build the scene: sky, terrain, props, colliders, NPCs, enemies. Call ctx.setSpawn().
//     await start(ctx)    the party now exists (ctx.p1, ctx.party). Music, title card, first objective, intro talk.
//     update(dt, ctx)     every frame while playing (not while paused). Keep it cheap.
//     dispose(ctx)        drop your references and stop your loops. The engine disposes the scene itself.
//     onRespawn(ctx)      optional: called when the players are sent back to the checkpoint (Normal/Hard).
//
//  This sample has: terrain + props, an NPC with dialogue and a choice, patrol/chase/attack enemies in a
//  group, breakable crates and loot, an objective chain, a checkpoint, a short cutscene, a mini-boss with a
//  boss bar, TALLY hints + a near-miss gag, and the hand-back to the hub with ctx.completeRegion().
// ─────────────────────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';

// Height of the ground. Keep it a pure function: the engine samples it once into a grid.
const height = (x, z) => {
  const d = Math.hypot(x, z);
  const dunes = Math.sin(x * 0.05 + 1) * Math.cos(z * 0.045) * 2.2 + Math.sin(x * 0.13) * Math.sin(z * 0.11) * 0.6;
  const basin = -1.2 * Math.exp(-((x - 30) ** 2 + (z - 34) ** 2) / 500);          // the beacon sits in a shallow bowl
  return dunes * Math.min(1, d / 14) + basin;                                      // flat where the party lands
};

const BEACON = { x: 30, z: 34 };
const KEEPER = { x: 6, z: 14 };

export default {
  id: '_template',
  name: 'The Shallows',

  // ───────────────────────────────────────────────────────────────── load
  async load(ctx) {
    const { world, scene, props, assets } = ctx;

    // 1. Sky, light and fog. Start from a preset and override what you like.
    ctx.env.set('hub', { fog: { color: 0x2c4660, density: 0.011 }, sunDir: [0.5, 0.28, 0.6], sunColor: 0xffb48a, sunIntensity: 2.8 });
    ctx.renderer.setBloom({ strength: 0.65, threshold: 0.8 });

    // 2. Ground. A PBR texture set if the files exist ({} otherwise → procedural texture), tinted per vertex.
    const ground = await assets.pbr('assets/textures/ground/moon_dusted_03');
    const lo = new THREE.Color(0x4a5870), hi = new THREE.Color(0x9a93a4), c = new THREE.Color();
    world.makeTerrain({ size: 220, segments: 96, height, material: ground, texRepeat: 44, color: (x, z, y, slope) => c.copy(lo).lerp(hi, THREE.MathUtils.clamp(y * 0.25 + 0.5 - slope * 2, 0, 1)) });
    world.setBounds({ r: 62, x: 14, z: 18 });
    world.dustColor = 0x7a8090;

    // 3. Dressing. One instanced draw call for the rocks; big ones get colliders.
    const rocks = [];
    props.scatter({ count: 60, radius: 80, inner: 9, seed: 12, avoid: [{ x: BEACON.x, z: BEACON.z, r: 12 }, { x: KEEPER.x, z: KEEPER.z, r: 5 }],
      make: (i, x, z, r) => rocks.push({ x, z, y: height(x, z), s: 0.5 + r() * (i % 7 === 0 ? 3 : 1.2), ry: r() * 6 }) });
    scene.add(props.rockField(rocks, 0x5a6070, 5));
    for (const r of rocks) if (r.s > 1.4) world.addCircle(r.x, r.z, r.s * 0.8, { top: r.y + r.s });
    for (let i = 0; i < 7; i++) { const a = i * 0.9, x = 18 + Math.cos(a) * 26, z = 22 + Math.sin(a) * 26; const t = props.strangeTree(5 + (i % 3), i, 0x7fb4ff); t.position.set(x, height(x, z) - 0.1, z); scene.add(t); world.addCircle(x, z, 0.4, { camera: false }); }

    // 4. A model from assets/ with a procedural fallback (assets.model resolves null if the file is missing).
    const boat = await assets.model('assets/models/vehicles/k_craft_cargoA.glb', { scale: 3.2 });
    const wreck = boat || props.supplyCrate();
    wreck.position.set(KEEPER.x + 3.5, height(KEEPER.x + 3.5, KEEPER.z + 1) + 0.2, KEEPER.z + 1); wreck.rotation.set(0.1, 0.8, 0.25); scene.add(wreck);
    world.addCircle(KEEPER.x + 3.5, KEEPER.z + 1, 1.8, { top: 2 });
    const camp = props.fire('campfire', ctx); camp.object.position.set(KEEPER.x - 1.6, height(KEEPER.x - 1.6, KEEPER.z + 1.6), KEEPER.z + 1.6); scene.add(camp.object);

    // 5. The beacon: a dark lamp the player will relight. Kept on `this` so start/update can reach it.
    const lamp = new THREE.Group();
    const stone = new THREE.MeshStandardMaterial({ color: 0x6a6a78, roughness: 0.9 });
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 7, 10), stone); tower.position.y = 3.5; tower.castShadow = true; lamp.add(tower);
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.4, 10, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a2e36, metalness: 0.8, roughness: 0.4, wireframe: true })); cage.position.y = 7.7; lamp.add(cage);
    this.lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), new THREE.MeshBasicMaterial({ color: 0x1a2a3a })); this.lampGlow.position.y = 7.7; lamp.add(this.lampGlow);
    this.lampLight = new THREE.PointLight(0x9fd8ff, 0, 60, 1.6); this.lampLight.position.y = 7.7; lamp.add(this.lampLight);
    lamp.position.set(BEACON.x, height(BEACON.x, BEACON.z), BEACON.z); scene.add(lamp);
    world.addCircle(BEACON.x, BEACON.z, 1.5);
    this.lamp = lamp; this.lit = false;

    // 6. Loot: breakable crates (default loot table) and one guaranteed pickup.
    for (const [x, z] of [[-6, 6], [12, 26], [22, 20], [34, 44], [38, 28], [-4, 24]]) ctx.spawn.crate({ x, z });
    ctx.spawn.pickup('cell', { x: 20, z: 40 }, { toss: false });

    // 7. People. Any id from CHARACTERS works; `look`/`name`/`prop` override the definition.
    this.keeper = await ctx.spawn.npc('colonist', { name: 'The Lamplighter', pos: KEEPER, yaw: Math.PI, prop: 'lantern', marker: true, talk: (npc) => this.talkKeeper(ctx, npc) });

    // 8. Enemies. They start `passive` so they ignore the party until the objective begins.
    this.echoes = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      this.echoes.push(await ctx.spawn.enemy('echo', {
        pos: { x: BEACON.x + Math.cos(a) * 6, z: BEACON.z + Math.sin(a) * 6 }, passive: true,
        ai: { group: 'beacon', attack: i % 2 ? 'ranged' : 'melee', wander: 4, aggro: 15, flee: i === 4 ? 0.3 : 0 },   // one coward, for flavour
        onDeath: () => this.onEchoDown(ctx),
      }));
    }
    await ctx.chars.preload(['echo_brute']);          // so the boss appears without a hitch later

    // 9. Where the party appears (yaw 0 = facing +Z) and where they return to if they fall.
    ctx.setSpawn(0, 0, 0.3);
    ctx.setCheckpoint(0, 0, 0.3);
    this.stage = 'arrive'; this.killed = 0;
  },

  // ───────────────────────────────────────────────────────────────── start
  async start(ctx) {
    ctx.music('explore');
    this.wind = ctx.audio.play('amb:wind', { loop: true, volume: 0.3, fadeIn: 2 });
    ctx.titleCard('Practice run', 'The Shallows', 'Where the Echoes gather');
    ctx.objectives.set('Help the Lamplighter', ['Talk to the Lamplighter']);
    ctx.tally.hint('Someone is camped ahead by the fire. <b>Y</b> talks. I recommend it over the alternative, which is not talking.');
    // A trigger: fires once when a player walks into the circle.
    ctx.world.addTrigger({ pos: { x: BEACON.x, z: BEACON.z }, radius: 20, onEnter: () => { if (this.stage === 'clear') ctx.tally.hint('Echoes flash <b>red</b> before they strike. Roll <b>through</b> them with B.'); } });
  },

  // An NPC conversation with a choice. dialogue.say() resolves to the chosen `value`.
  async talkKeeper(ctx, npc) {
    if (this.stage === 'arrive') {
      const choice = await ctx.dialogue.say([
        { who: { name: 'The Lamplighter', title: 'Keeper · lost 1900', id: 'colonist' }, text: 'Mind the fire. It is the only thing out here that does what it is told.' },
        { who: 'vonderau', text: 'We are from the ship that came down this morning. You keep a light out here?' },
        { who: { name: 'The Lamplighter', id: 'colonist' }, text: 'Kept. The *Echoes* put it out. Things that fell through and did not quite arrive. They hate a light.' },
        { who: 'slim', text: 'Commander, I would like it on record that I have a bad feeling, and also that I am very brave.' },
        { who: { name: 'The Lamplighter', id: 'colonist' }, text: 'Clear them off my beacon and relight it, and you may take what washes up here. There is a good deal.',
          choices: [{ text: 'We will clear them out.', value: 'yes' }, { text: 'What is in it for us?', value: 'pay' }] },
      ]);
      if (choice === 'pay') await ctx.dialogue.say([{ who: { name: 'The Lamplighter', id: 'colonist' }, text: 'Scrap. Cells. A tin of peaches from nineteen-oh-two. I would not open the peaches.' }, { who: 'doc', text: 'Nobody open the peaches.' }]);
      this.stage = 'clear';
      ctx.objectives.set('Relight the beacon', ['Drive the Echoes off the beacon (0/5)', 'Relight the beacon', 'Return to the Lamplighter']);
      for (const e of this.echoes) e.controller.passive = false;      // they will now notice you
      ctx.music('battle');
      ctx.tally.hint('Five hostiles at the beacon, north-east. <b>RT</b> fires, <b>X</b> swings, <b>RB</b> is your ability.');
      ctx.cam.faceDirection(BEACON.x - ctx.p1.pos.x, BEACON.z - ctx.p1.pos.z);
    } else if (this.stage === 'return') {
      await ctx.dialogue.say([
        { who: { name: 'The Lamplighter', id: 'colonist' }, text: 'There she is. First light on this shore in a hundred years. Take what you like — you have earned it.' },
        { who: 'tally', text: 'Expedition complete. Near-disasters this outing: fewer than projected. I am almost disappointed.' },
      ]);
      ctx.objectives.done(2);
      for (let i = 0; i < 4; i++) ctx.spawn.pickup(['scrap', 'scrap', 'cell', 'ration'][i], npc.pos);
      await ctx.wait(1.6);
      // ► The hand-back. A real region awards its part and any recruits:
      //       ctx.completeRegion({ part: 'flux_coil', recruited: ['marcus'] });
      //   The practice run awards neither, so it can be replayed for loot:
      ctx.completeRegion({ part: null, recruited: [], message: 'The beacon burns again' });
    } else {
      ctx.dialogue.bark(npc, this.stage === 'clear' ? 'The beacon is north-east. Mind the tall ones.' : 'Go on, then. Light it.', 3.5);
    }
  },

  onEchoDown(ctx) {
    this.killed++;
    ctx.objectives.current.steps[0].text = `Drive the Echoes off the beacon (${Math.min(5, this.killed)}/5)`;
    ctx.hud.setObjective(ctx.objectives.current);
    if (this.killed === 5) {
      ctx.objectives.done(0); ctx.music('explore');
      ctx.setCheckpoint(BEACON.x - 6, BEACON.z - 6, 0.8);                           // progress is never lost past this point
      this.lightSwitch = ctx.world.addInteractable({ pos: { x: BEACON.x, y: 0, z: BEACON.z }, radius: 3.4, label: 'Relight the beacon', marker: true, once: true, onUse: () => this.relight(ctx) });
      ctx.tally.hint('Area clear. The beacon wants relighting. <b>Y</b> at its base.');
    }
  },

  // A short cutscene: players frozen, letterbox on, camera scripted. Then a mini-boss.
  async relight(ctx) {
    await ctx.cutscene(async () => {
      const y = ctx.world.heightAt(BEACON.x, BEACON.z);
      ctx.cam.cut({ x: BEACON.x - 9, y: y + 3, z: BEACON.z - 10 }, { x: BEACON.x, y: y + 6, z: BEACON.z }, 50);
      ctx.cam.moveTo({ x: BEACON.x - 6, y: y + 6, z: BEACON.z - 12 }, { x: BEACON.x, y: y + 7.5, z: BEACON.z }, 3);
      await ctx.wait(0.8);
      this.lit = true; this.lampGlow.material.color.set(0xbfe8ff).multiplyScalar(3); ctx.audio.sfx('power');
      await ctx.tween(1.6, (k) => { this.lampLight.intensity = k * 260; });
      ctx.fx.ring({ x: BEACON.x, y, z: BEACON.z }, { color: 0x9fd8ff, radius: 16, life: 1.2 });
      ctx.input.rumbleAll({ weak: 0.4, strong: 0.7 }, 500);
      await ctx.wait(1.0);
      await ctx.dialogue.say([{ who: 'dottie', text: 'Oh, she is *lovely*. I am calling her Henrietta.' }, { who: 'tally', text: 'Something large has noticed Henrietta.' }], { lock: false });
    });
    ctx.objectives.done(1);
    // The mini-boss. `boss:true` puts its health bar at the top of the screen.
    const boss = await ctx.spawn.enemy('echo_brute', { pos: { x: BEACON.x + 9, z: BEACON.z + 9 }, name: 'The Greater Echo', hp: 320, boss: true,
      stats: { meleeDmg: 24, meleeRange: 3.2, speed: 3.4, radius: 0.9 }, ai: { aggro: 60, noLeash: true, windup: 0.6, attackCd: 1.8 },
      loot: [{ kind: 'scrap', amount: 3 }, { kind: 'cell' }, { kind: 'health' }], onDeath: () => this.bossDown(ctx) });
    ctx.fx.explosion(boss.chest, 0.8); ctx.cam.shake(0.5, 0.5); ctx.audio.sfx('growl', { pos: boss.pos });
    ctx.music('battle');
    ctx.tally.nearMiss('slim', 'Slim has waved at it. That is {n}.');            // the running gag: one line, one tally
    this.stage = 'boss';
  },

  bossDown(ctx) {
    ctx.music('explore'); this.stage = 'return';
    ctx.tally.hint('It is gone. Report to the Lamplighter. He owes you peaches.');
    ctx.cam.shake(0.4, 0.4);
  },

  // ───────────────────────────────────────────────────────────────── update
  update(dt, ctx) {
    if (this.lit) this.lamp.rotation.y += dt * 0.4;          // cheap per-frame work only
  },

  onRespawn(ctx) { ctx.tally.hint('Back on your feet. Nothing was lost except dignity.'); },

  dispose() {
    if (this.wind) this.wind.stop(0.5);
    this.echoes = null; this.keeper = null; this.lamp = null; this.lampGlow = null; this.lampLight = null; this.lightSwitch = null;
  },
};
