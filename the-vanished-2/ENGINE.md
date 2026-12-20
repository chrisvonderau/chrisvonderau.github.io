# THE VANISHED — engine guide for region and ending authors

Plain ES modules, three.js r187 vendored in `vendor/`, no build step. Serve the repo root with any
static server and open `/the-vanished/`.

```
index.html              import map + UI layers
src/main.js             boot, dev URL switches
src/ui.css              all interface styling (no remote fonts)
src/assets.manifest.js  GENERATED list of files under assets/  (node src/tools/gen-manifest.mjs)
src/engine/             renderer, input, audio, assets, env (sky/light/fog), world, actor (+AI), camera,
                        characters, particles, props, hud, dialogue, nav (menus), film (clip player)
src/game/               game.js (loop, scene manager, ctx), data.js (cast, parts, tuning, TALLY lines),
                        models.js (asset → cast wiring, sound table), party, abilities, save, panels,
                        title, opening, hub, ship
src/regions/            index.js (table) · _template.js (worked example) · _stub.js · rome|flight19|roanoke|wreck.js
src/ending.js           playEnding(ctx, {seats})
```

**You own exactly one file.** Region authors: `src/regions/<id>.js`. Ending author: `src/ending.js`.
If you need something from the engine that is not here, add it to *your* file first.

## 0. Run it, and the dev switches

```
cd chrisvonderau.github.io && python3 -m http.server 8000      →  http://localhost:8000/the-vanished/
```

| URL switch | Effect |
|---|---|
| `?scene=rome` (any region id, `_template`, or `hub`) | boot straight into that scene (creates a save if none) |
| `&skipintro` | marks the hub intro/tutorial done and recruits Earhart |
| `&q=low\|medium\|high` | force a quality level (turns auto-downgrade off) |
| `&fast` | short loading/complete waits (for automated tests) |

`window.__VANISHED` is the `Game` (`.ctx`, `.world`, `.party`, `.save`, `.camera`, `.hud`). Handy in the console:
`__VANISHED.party.place(x, z, yaw)`, `__VANISHED.save.data`, `__VANISHED.startRegion('rome')`,
`__VANISHED.completeRegion('rome', {recruited:['marcus']})`.

After adding or removing files in `assets/`, run `node src/tools/gen-manifest.mjs` from `the-vanished/`.
`ctx.assets.has(path)` answers from that list, so the game never requests a file that is not there.

## 1. The region module

```js
// src/regions/rome.js
export default {
  id: 'rome',                    // must match the table in src/regions/index.js
  name: 'The Ninth Legion',      // loading screen + pause menu
  async load(ctx)  {},           // build the scene. No party yet. Call ctx.setSpawn(x, z, yaw).
  async start(ctx) {},           // party exists (ctx.p1, ctx.party). Music, title card, objectives, intro.
  update(dt, ctx)  {},           // every simulation step while playing (may run 1–5× per frame; keep it cheap)
  dispose(ctx)     {},           // stop your loops, null your references. The engine disposes the scene.
  onRespawn(ctx)   {},           // optional: players were sent back to the checkpoint (Normal/Hard)
  party: true,                   // optional: false = no party is spawned (pure cutscene scenes)
};
```

Order of events on entry: loading screen (TALLY tip) → old world disposed → new `World` → `load` →
party spawned at the spawn point → shaders compiled → loading screen fades → `start`.
Coordinates: metres, +Y up, yaw 0 faces +Z, yaw increases toward +X. Ground height comes from
`ctx.world.heightAt(x, z)`.

Finish with **`ctx.completeRegion({ part: 'flux_coil', recruited: ['marcus'] })`** — it saves the part
and recruits, shows the "part recovered" card and returns to the hub, which fits the part to the ship.
`part` defaults to the region's own part from `REGIONS`; pass `part: null` to award nothing.
`ctx.returnToHub()` leaves without finishing (loot is kept).

`src/regions/_template.js` is a complete, commented region using nearly everything below. Copy it.

## 2. `ctx` at a glance

| Member | What it is |
|---|---|
| `ctx.THREE` | three.js namespace (or `import * as THREE from 'three'`) |
| `ctx.scene` | the `THREE.Scene` — add your meshes here |
| `ctx.world` | terrain, colliders, pickups, interactables, triggers, breakables, timers (§4) |
| `ctx.env` | sky, sun, hemisphere light, fog, environment map (§3) |
| `ctx.assets` | `has(path)`, `gltf(path)`, `model(path, opts)`, `texture(path, opts)`, `pbr(base)`, `json(path)`, `list(prefix)`, `probe(url)` |
| `ctx.chars` | character factory: `create(id, overrides)`, `createProc(id)`, `preload([ids])`, `portrait(id)` |
| `ctx.spawn` | `npc`, `enemy`, `ally`, `actor`, `pickup`, `crate` (§5) |
| `ctx.party` / `ctx.p1` / `ctx.players()` | the party; Commander; human-controlled actors (1 or 2) |
| `ctx.dialogue` | `say(lines, opts)`, `choice(who, text, choices)`, `bark(actor, text, secs)` (§6) |
| `ctx.objectives` | `set(title, steps, kicker)`, `done(i\|text)`, `add(text)`, `isDone(i)`, `allDone()`, `clear()`, `current` |
| `ctx.tally` | `hint(html)`, `nearMiss(charId, text)`, `count(charId)` (§7) |
| `ctx.inventory` | `ammo`, `scrap`, `cell`, `ration`; `add(kind, n)`, `spend(kind, n)`, `has(kind, n)` |
| `ctx.fx` | particles (§8) |
| `ctx.audio` / `ctx.music(name)` | sound (§9) |
| `ctx.cam` | camera rig (§10) |
| `ctx.input` | raw input, rumble (§11) |
| `ctx.hud` | `titleCard`, `toast`, `bossBar(name, actor)`, `hideBoss()`, `letterbox(on)`, `minimal(on)` |
| `ctx.props` | procedural prop kit (§12) · `ctx.procTexture(opts)` · `ctx.makeProp(kind)` |
| `ctx.after(s, fn)`, `ctx.wait(s)`, `ctx.tween(s, fn, ease)`, `ctx.onUpdate(fn)` | game-time helpers; all pause with the game |
| `ctx.cutscene(async fn, {keepCamera})` | freeze players, letterbox, hide HUD, run `fn`, restore |
| `ctx.lock(name)` / `ctx.unlock(name)` | freeze player control yourself |
| `ctx.setSpawn(x, z, yaw)` / `ctx.setCheckpoint(x, z, yaw)` | where the party appears / respawns |
| `ctx.setControlMode(handler \| null)` | vehicles and other alternate controls (§11) |
| `ctx.flag(name, value?)` | persistent per-region flag in the save (`<id>.<name>`) |
| `ctx.save` | `data` (parts, recruits, flags, tally…), `hasPart(id)`, `hasRecruit(id)`, `commit()` |
| `ctx.difficulty` | tuning object for Easy/Normal/Hard (`id`, `playerDamageTaken`, `enemyHp`, `aimCone`, `reviveInPlace`…) |
| `ctx.quality` | current quality (`shadows`, `bloom`, `particles` 0..1, `drawDist`) — scale your own detail by it |
| `ctx.rng` | seeded RNG: `rng()`, `rng.range(a,b)`, `rng.int(a,b)`, `rng.pick(arr)` |
| `ctx.util` | `clamp`, `lerp`, `damp`, `fbm`, `noise2`, `dist2D`, `pick`, `rand`, `makeRng`… |
| `ctx.titleCard(k, t, s)`, `ctx.toast(html)` | shortcuts |
| `ctx.completeRegion(r)`, `ctx.returnToHub()` | leave |

## 3. Sky, light, fog — `ctx.env`

```js
ctx.env.set('dusk');                                             // presets: hub dusk day fog alien space
ctx.env.set('fog', { fog: { color: 0x44545a, density: 0.05 }, stars: 0.2 });   // preset + overrides
ctx.env.setShadowRange(30);                                      // half-size of the shadowed area (smaller = crisper)
ctx.renderer.setBloom({ strength: 0.7, radius: 0.6, threshold: 0.8 });
ctx.renderer.setExposure(1.1);
```
Override keys: `top horizon bottom haze` (sky gradient), `sunDir [x,y,z] sunColor sunIntensity sunSize`,
`hemiSky hemiGround hemiIntensity`, `stars nebula nebulaA nebulaB`, `moons:[{dir,size,color}]` (max 2),
`giant:{dir,size,colorA,colorB,ring,tilt}`, `scar:{dir,size,power}` (the black-hole scar),
`fog:{color,density}` or `{color,near,far}` or `null`, `exposure`, `envIntensity`.
`set()` also bakes the sky into a PMREM environment map so metals reflect it. The sun casts the only
shadow map; it follows the camera focus. Add `PointLight`s sparingly (≤ 6 near the player, no shadows).
Equirect sky photos exist in `assets/textures/sky/` if you prefer one: load with `ctx.assets.texture`,
set `mapping = THREE.EquirectangularReflectionMapping`, assign to `ctx.scene.background`, and hide
`ctx.env.dome`.

## 4. World: ground, collision, things to touch

```js
const mat = await ctx.assets.pbr('assets/textures/ground/dry_ground_01');   // {map, normalMap, roughnessMap} or {}
ctx.world.makeTerrain({ size: 240, segments: 110, height: (x, z) => …, material: mat, texRepeat: 40,
                        color: (x, z, y, slope) => 0xbfa98a });              // vertex tint (hex or THREE.Color)
ctx.world.setBounds({ r: 60, x: 0, z: 0 });        // or {minX,maxX,minZ,maxZ}
ctx.world.setHeightFn((x, z) => 0);                // flat floor you modelled yourself (no terrain mesh)
```
Static collision is 2-D shapes with a top height (actors above `top` pass over):
```js
world.addCircle(x, z, r, { top, camera:false });          // camera:false → the camera ignores it
world.addBox(x, z, w, d, { rot, top });
world.addPlatform({ x, z, w, d, rot, top, ramp:(lx,lz)=>y });   // walkable surface (stairs: ramp)
world.addBlock(x, z, w, d, top, rot);                      // solid box you can also stand on
world.removeCollider(c);  c.disabled = true;               // doors
world.lineOfSight(a, b);  world.heightAt(x, z, y?);
```
Interaction:
```js
const it = world.addInteractable({ pos:{x,y,z} | object3D, radius:2.4, label:'Pull the lever', marker:true,
                                   once:false, onUse:(actor, it) => {} });   // it.enabled=false / it.remove()
world.addTrigger({ pos:{x,z}, radius:6, once:true, who:'player'|'crew', onEnter:(actor)=>{}, onExit:()=>{} });
ctx.spawn.pickup('ammo'|'scrap'|'cell'|'ration'|'health'|'part', {x,y,z}, { amount, onCollect, object, label });
ctx.spawn.crate({x,z}, { hp, loot:[{kind,amount,chance}], onBreak });        // breakable; default loot table
world.addBreakable({ object, radius, hp, loot, onBreak });                   // any mesh you built
```
`world.peaceful = true` stops companions from attacking; `world.gravity`, `world.dusty`, `world.dustColor`,
`world.timeScale` are yours to set. Projectiles: `world.spawnProjectile({pos, dir, speed, dmg, owner, team, color, pierce, gravity, onHit})`.

## 5. Characters

### Ids (`src/game/data.js` → `CHARACTERS`)
crew `vonderau slim dottie doc` · robot `tally` · the lost `earhart marcus taylor dare fawcett biscuit` ·
others `noonan legionary airman colonist echo echo_brute`. Add your own with
`ctx.chars.register({ gladiator: { id:'gladiator', name:'Gladiator', look:{kind:'roman', …}, model:'assets/models/characters/man_beach.glb', anims:['assets/models/characters/anim_men.glb'], clipMap: HUMAN_CLIPS } })`
(`import { HUMAN_CLIPS } from '../game/models.js'`).

Every definition has a procedural `look`, so a character **always** appears even if its GLB is missing.
When the GLB exists (`src/game/models.js` wires them) you get the rigged model: Quaternius rigs with the
shared clip libraries `anim_men.glb` / `anim_women.glb`, cloned with `SkeletonUtils`, recoloured per
material name (`tints`), heads swapped between same-sex rigs (`headFrom`), and small procedural
accessories parented to bones (`accessories`).

### Spawning
```js
const npc = await ctx.spawn.npc('marcus', { pos:{x,z}, yaw, name, talk: async (npc, ctx, by) => {}, label:'Talk',
                                           marker:true, path:[{x,z,wait}], emote:'sit', prop:'gladius', tint:0xffddcc, height:1.9 });
const foe = await ctx.spawn.enemy('legionary', { pos, name:'Optio', hp:90, boss:false, passive:false,
              stats:{ speed:4, meleeDmg:14, meleeRange:2.2, rangedDmg:9, fireCd:1, projSpeed:24, projColor:0xff6a4a },
              ai:{ attack:'melee'|'ranged'|'both', aggro:14, leash:34, noLeash:false, rangedRange:13, keepAway:7,
                   attackCd:1.5, windup:0.42, patrol:[{x,z},…] | wander:5, flee:0.25, group:'gate', strafes:true },
              loot:[{kind:'scrap',chance:1}] | false, onDeath:(actor, killer) => {} });
const ally = await ctx.spawn.ally('taylor', { pos, style:'ranged'|'melee', skill:'strafe', join:true });   // follows + fights this expedition
const extra = await ctx.spawn.actor('colonist', { pos, team:'neutral' });                                   // no brain; drive it yourself
```
`hp` is scaled by difficulty. Enemies telegraph melee (red flash for `windup` s) — keep that, it is what
makes dodging learnable. `group` members alert each other. `passive:true` enemies ignore the party until
hit or until you set `foe.controller.passive = false`. `boss:true` shows the top health bar and removes stagger.

### Driving an actor
`actor.pos` (Vector3), `actor.yaw`, `actor.hp/maxHp`, `actor.alive`, `actor.team` (`crew|enemy|neutral`),
`actor.setPos(x, z, yaw)`, `actor.faceTo(pos)`, `actor.damage(n, src, {knock})`, `actor.heal(n)`,
`actor.emote(state, secs)`, `actor.say(text, secs)`, `actor.remove()`, `actor.frozen`, `actor.ghost`
(no collision, untargetable), `actor.godMode`, `actor.hidePlate`, `actor.immovable`, `actor.onDamage`.
Scripted walking: `actor.controller = new PathAI([{x,z},…], { run, loop, face, onArrive })`
(`import { PathAI, EnemyAI, CompanionAI } from '../engine/actor.js'`). Companions:
`ally.controller.holdAt({x, z, face})` / `.release()`.

### Animation states and clip names
Engine states (what `actor.emote()` / `visual.play()` accept on every character):
`idle walk run jump fall dodge melee shoot aim hit death talk sit wave cheer interact`.

On the Quaternius humans those map to (`HUMAN_CLIPS`): Idle, Walk, Run, JumpLoop, JumpLoop, Roll,
PunchCross (SwordSlashA for sword carriers), PistolShoot, PistolIdle, HitChest, Death, Talk, SitIdle,
Yes, Dance, Interact. You may also play **any raw clip by name** on a rigged human
(`actor.emote('WakeUp', 1.5)`, `actor.visual.play('Repair', {force:true})`); the 54 names are:

`ClimbUp Consume CrouchIdle CrouchWalk Dance Death Drive HitChest HitHead Hook Idle IdleFoldArms
IdleLantern IdleTorch Interact JumpLand JumpLoop JumpStart Knockback No OpenChest OverhandThrow PickUp
PistolIdle PistolReload PistolShoot PunchCross PunchJab Push RadioTalk Repair Roll Run ShieldBash
ShieldIdle SitIdle SitTalk Sprint SwordAttack SwordBlock SwordCombo SwordIdle SwordSlashA SwordSlashB
Talk Throw WakeUp Walk WalkCarry WalkFormal Yes ZombieAttack ZombieIdle ZombieWalk`

Guard raw names with `actor.visual.has('WakeUp')` so the procedural fallback still works.
TALLY (`robot_tally.glb`): Dance Death Idle Jump No Punch Running Sitting Standing ThumbsUp Walking WalkJump Wave Yes.
Creatures in `assets/models/creatures/` carry their own clips (`CharacterArmature|Walk` …); the loader
matches them fuzzily (idle/walk/run/punch/attack/death/hit/jump), or give an explicit `clipMap`.

### Looks, tints, props
```js
ctx.spawn.npc('colonist', { name:'Goodwife Harvie', tint: 0xffe8d8,                       // multiply every material
  look: { kind:'townsfolk', suit:0x6a4a3a, hat:'bonnet', skirt:true } });                 // procedural look overrides
ctx.chars.register({ … tints:[{ match:/^Blue$/, color:0x8c1c1c, emissive:0x400000, emissiveIntensity:1 }],
                       headFrom:'assets/models/characters/man_beach.glb',
                       accessories:[{ bone:'Head', make:() => mesh, pos:[0, 0.14, 0] }] });   // pos in metres, Y up, Z forward
actor.visual.attach(ctx.makeProp('gladius'));   // blaster rifle gladius pilum wrench medkit lantern shield
actor.visual.attachToBone('LowerArmL', shieldMesh, { pos:[0,0,0.1] });
```
Material names per model are listed in `assets/MANIFEST.md`. Procedural `look.kind`:
`crew roman airman pilot37 colonist townsfolk explorer chimp guardian`; `hat`: `none cap crest pith fedora
flight colonial bonnet bubble`.

### The party
`ctx.party.p1` (Commander, always player one), `ctx.party.buddy` (Slim/Dottie/Doc — computer, or player
two), `ctx.party.recruits` (≤ 2 chosen at the roster). `ctx.party.all()`, `.humans()`, `.place(x, z, yaw)`,
`.lock(bool)`, `.healAll()`. Crew never die: at 0 HP they go down and get back up (Easy: in place, full
health; Normal/Hard: at the checkpoint), and TALLY adds one to their tally. **You cannot lose progress;
do not add fail states that do.** Set `ctx.game.noCoop = true` only if your scene truly cannot host P2.

## 6. Dialogue (captions only — never any speech audio)

```js
const answer = await ctx.dialogue.say([
  { who: 'marcus', text: 'Halt. You stand before the *Ninth*.' },              // *…* highlights
  { who: 'slim', text: 'Commander, he has a sword.' },
  { who: { name: 'Optio', title: 'Second in command', id: 'legionary' }, text: 'State your business.' },
  { who: 'vonderau', text: 'We need the coil.', choices: [
      { text: 'Fight for it', value: 'fight', sub: 'The arena' }, { text: 'Trade for it', value: 'trade' }, { text: 'Earn it', value: 'earn' } ] },
]);                                             // → 'fight' | 'trade' | 'earn'
await ctx.dialogue.choice('tally', 'Proceed?', [{ text: 'Yes', value: true }, { text: 'No', value: false }]);
ctx.dialogue.bark(actor, 'Over here!', 3);      // speech bubble, game keeps running
```
`who` is a character id (name, title and portrait come from the cast; portraits are rendered from the
model automatically, or taken from `assets/img/portraits/<id>.jpg` if you add one) or `{name, title, id?, portrait?}`.
`say()` freezes the players and letterboxes; pass `{ lock:false }` inside `ctx.cutscene`. A/Enter/tap
advances; text typewrites; choices use stick/d-pad/arrows + A. If the speaker is in the scene they play
`talk` (override per line with `emote`). Lines may carry `onShow(actorOrNull)`.
Tone: the historical figures are treated warmly; the comedy comes from the crew; the Commander is the
straight man; TALLY is dry and statistical.

## 7. Objectives and TALLY

```js
ctx.objectives.set('Win the Flux Coil', ['Reach the Legion camp', 'Speak to the Centurion', 'Survive the arena']);
ctx.objectives.done(0);                         // ticks it off with a chime
ctx.objectives.current.steps[2].text = 'Survive the arena (2/3)'; ctx.hud.setObjective(ctx.objectives.current);
ctx.tally.hint('Legionaries raise their shields before a bash. <b>B</b> rolls through it.');   // how the game teaches
ctx.tally.nearMiss('slim', 'Slim has insulted a centurion. That is {n}.');                     // the running gag ({n} = new count)
```
Hints queue and show bottom-left for a few seconds; d-pad down repeats the last one. Use `nearMiss`
for scripted comedy beats — the count per crew member persists in the save and shows on the roster.

## 8. Particles — `ctx.fx`

```js
ctx.fx.burst({ pos, count:20, color:0xffc070, color2:0xff3010, speed:4, spread:1, dir:{x,y,z}, up:1, life:0.8,
               size:0.3, size2:0.05, gravity:9, drag:1, alpha:1, additive:true, radius:0.2, floor:y });
const em = ctx.fx.emitter({ pos: vec3 /* may be a live vector */, rate:12, …burst options… });  em.stop();
ctx.fx.ring(pos, { color, radius:8, life:0.6 });
ctx.fx.hit(pos) .spark(pos) .dust(pos) .smoke(pos) .heal(pos) .glow(pos, color) .explosion(pos, scale) .pickup(pos)
```
Two draw calls in total, pooled (≈ 4000 particles); counts scale with quality automatically.

## 9. Audio — `ctx.audio`

```js
ctx.music('battle');                 // crossfades. Names: opening hub explore mystery battle wonder flight triumph credits (null = silence)
ctx.audio.sfx('sword', { pos: actor.pos, volume: 1, rate: 1 });   // positional one-shot
const wind = ctx.audio.play('amb:wind_dust', { loop:true, volume:0.4, fadeIn:2 });  wind.stop(0.5);  wind.setVolume(0.2);
const eng = ctx.audio.drone('rumble'|'wind'|'hum');  eng.set(level, cutoffHz);  eng.stop();
```
Sound names with recordings: `ui_move ui_ok ui_back ui_open deny talk tally hint step step_metal swing hit shoot
shoot_heavy enemy_shoot pickup part objective explode door whoosh radio deploy ability power sword growl gun
rifle musket shield fail prop_start`; more with synth only: `jump land dodge hurt death heal empty`.
Ambience loops (`amb:<name>`): `alien camp night ship crowd_cheer fire heartbeat propeller propeller_idle
radio_static rocket_roar rocket_rumble wind wind_dust`. Any file works by path too:
`ctx.audio.play('assets/audio/sfx/k_rpg_doorOpen_1.m4a')`; register your own names with
`ctx.audio.register({ gate: 'assets/audio/sfx/k_rpg_creak1.m4a' })`. Unknown names are silent, never an error.
Stop your loops in `dispose`. No speech, no TTS — ever.

## 10. Camera — `ctx.cam`

| Mode | Call | Use |
|---|---|---|
| follow (default) | `ctx.cam.follow({ yaw, pitch, dist, fov, snap })` | third person, collision, frames both players in co-op, LT = over-the-shoulder |
| **arena** | `ctx.cam.setArena({ center:{x,y,z}, radius:16, height:11, yaw:0, fov:50, track:0.3 })` | locked, elevated view of a fixed area. Movement stays camera-relative. (Rome's brawl.) |
| **chase** | `ctx.cam.setChase({ object, offset:new THREE.Vector3(0,3.2,-10), look:new THREE.Vector3(0,1,12), damping:5, fov:62, roll:0.5 })` | rigid chase behind a vehicle (object's local +Z is forward) |
| script | `ctx.cam.cut(pos, look, fov)` · `await ctx.cam.moveTo(pos, look, secs, fov)` · `ctx.cam.orbit({center, radius, height, speed})` | cutscenes |

`ctx.cam.shake(amount, secs)`, `ctx.cam.faceDirection(dx, dz)` (point the follow camera somewhere),
`ctx.cam.cam` is the `PerspectiveCamera`. After a scripted shot call `ctx.cam.follow()` (or let
`ctx.cutscene` do it).

```js
// Rome: lock the camera for the arena, release it afterwards
ctx.cam.setArena({ center: { x: 0, y: 0, z: 40 }, radius: 19, height: 13, yaw: Math.PI });
ctx.world.setBounds({ r: 14, x: 0, z: 40 });
…fight…
ctx.cam.follow(); ctx.world.setBounds({ r: 70 });
```

## 11. Input, rumble, and alternate control modes (vehicles)

Normal play needs nothing from you: the engine handles on-foot control, Y-interact, pause, P2 join.
Raw input when you need it: `ctx.input.players[0|1]` → `.move {x,y}` (y = forward), `.look {x,y}`,
`.down('rt')`, `.pressed('a')`, `.value('lt')`. Buttons: `a b x y lb rb lt rt back start dup ddown dleft dright`.
Keyboard, mouse and the touch overlay feed player 0 with the same names.
Rumble: `ctx.input.rumble(playerIndex, 0.6, 200)` or `({weak, strong}, ms)`; `ctx.input.rumbleAll(…)`;
safe on every browser, honours the user's rumble setting.

**Putting the player in a plane (Flight 19):**
```js
const plane = buildAvenger();            // your Object3D; local +Z = nose
ctx.scene.add(plane);
const state = { speed: 45, pitch: 0, roll: 0, yaw: 0 };
ctx.setControlMode({
  name: 'avenger',
  prompt: '<span class="kbd">RT</span> guns &nbsp; <span class="kbd b">B</span> bail out',   // shown where the interact prompt goes
  hideParty: true,                       // party is frozen, hidden and untargetable while flying
  update(dt, players, ctx) {             // called every simulation step instead of on-foot control
    const p = players[0];                // players[1] is P2: give them the turret
    state.roll  = ctx.util.damp(state.roll, -p.move.x * 0.9, 4, dt);
    state.pitch = ctx.util.damp(state.pitch, p.move.y * 0.5, 3, dt);
    state.yaw  -= state.roll * dt * 0.9;
    plane.rotation.set(-state.pitch, state.yaw, state.roll, 'YXZ');
    plane.translateZ(state.speed * dt);
    plane.position.y = Math.max(ctx.world.heightAt(plane.position.x, plane.position.z) + 3, plane.position.y);
    if (p.down('rt')) fireGuns();        // ctx.world.spawnProjectile({ … team:'crew', owner: ctx.p1 })
    if (p.pressed('b')) land();
  },
  exit(ctx) { /* called when the mode is replaced or cleared */ },
});
ctx.cam.setChase({ object: plane });
function land() { ctx.party.place(plane.position.x, plane.position.z, state.yaw); ctx.setControlMode(null); }  // back on foot, follow camera restored
```
Pause, the status panel and P2 join/leave keep working in a control mode. The engine does not move the
party while a mode is active — place them before you clear it.

## 12. Props, models and textures

`ctx.props`: `rock(size, seed, color)`, `rockField(spots, color)` (one draw call), `crate()`, `supplyCrate()`,
`barrel()`, `fire('torch'|'brazier'|'campfire'|'lantern', ctx, {color, intensity, distance})` (flickers and
emits by itself when given `ctx`), `crystal(size, color, seed)`, `column(h, r, color, broken)`,
`strangeTree(h, seed, glow)`, `consoleStand(color, label)`, `beacon(color, height)`, `tallyBot()`,
`scatter({count, radius, inner, seed, avoid:[{x,z,r}], make:(i, x, z, rng) => {}})`.

Real models (see `assets/MANIFEST.md` for the catalogue and sizes — Kenney kit pieces need ×3–4):
```js
const gate = await ctx.assets.model('assets/models/props/rome/arena_gate.glb', { scale: 3.5 });   // null if missing
if (gate) { gate.position.set(0, ctx.world.heightAt(0, 30), 30); ctx.scene.add(gate); ctx.world.addBox(0, 30, 6, 1.2, { top: 6 }); }
```
`model()` returns a clone sharing geometry and materials with the cache. For many copies of one mesh
use `THREE.InstancedMesh`. The hero ship is procedural: `import { buildShip } from '../game/ship.js'`.

## 13. Performance rules (the iPhone is the target)

- Budget per scene: ≤ 150 draw calls, ≤ 250k triangles on screen, ≤ 12 animated characters in view, ≤ 6 point lights.
- One shadow-casting light (the sun). `castShadow` only on things near the play area; never on horizon dressing.
- Instance repeated props; merge static dressing; reuse materials. Do not create geometry or materials in `update`.
- Textures ≤ 1024²; prefer the vertex-coloured kit models. Check `ctx.quality.shadows / .bloom / .particles` and thin out extras on Low.
- `update(dt)` may run several times per frame on slow devices — no allocations, no DOM work, no `await`.
- Everything loaded through `ctx.assets` is cached and survives scene changes; everything you add to
  `ctx.scene` is disposed for you. Stop your own audio loops and timers in `dispose`.
- A missing asset must degrade, not crash: every `ctx.assets.*` call resolves `null`/`{}` on failure.
- Auto quality steps down by itself if the frame time stays bad; never fight it by forcing settings.

## 14. The ending (`src/ending.js`)

`export async function playEnding(ctx, { seats })` — `seats` is an array of 0–2 character ids from the
lost. Resolve when the credits and teaser are over; the game then shows the title screen. The hub world
is already torn down when you are called. The ending context:

| Member | Use |
|---|---|
| `ctx.playFilm(opts)` | the clip-sequence player used by the opening (below) |
| `ctx.clipsFromTimeline(timeline, ['08','09',…])`, `await ctx.timeline()` | clip list + cue/rumble data from `assets/video/timeline.json` |
| `ctx.loadScene(module, params)` | run an in-engine shot: any scene module (same shape as a region; use `party:false`). Its `ctx` is then `ctx.ctx` |
| `ctx.buildShip(opts)` | the procedural ship (`.windows`, `.setInterior(on)`, `.engineGlow`) for the faces-in-the-windows shot |
| `ctx.chars`, `ctx.assets`, `ctx.audio`, `ctx.input`, `ctx.renderer`, `ctx.dialogue`, `ctx.hud`, `ctx.nav`, `ctx.save`, `ctx.dom` (`cine`, `screen`, `fade` layers), `ctx.fade(on, ms)`, `ctx.CHARACTERS`, `ctx.PARTS`, `ctx.sleep(ms)`, `ctx.game` | services |

```js
const tl = await ctx.timeline();
const { skipped, api } = await ctx.playFilm({
  clips: ctx.clipsFromTimeline(tl, ['08', '09', '10', '11', '12', '13']),   // each {id, src, poster, title, duration, audio, cues}; add loop:true to hold one
  rumble: tl ? tl.endingRumble : [],                                          // [{clip, from, to, weak, strong}] seconds within that clip
  onClipStart(i, clip, api) {},  onClipEnd(i, clip, api) {},  onTime(i, t, clip, api) {},
  async between(i, api) { if (clips[i].id === '11') await facesInWindowsShot(); },   // film layer hidden while this runs
  skippable: true, letterbox: '9vh', keepOpen: true,                           // keepOpen: last frame stays; call api.close()
});
```
Clips play muted and inline (iOS); set `clip.audio` to a file or registered name for the bed. A clip that
fails to load or stalls is skipped after a timeout, so always keep an in-engine fallback for story beats.
Hold B / Esc / touch-hold skips (`skipped === true`). `api.flash(0..1)` drives a white overlay;
`api.next()` ends a looping clip.

## 15. Checklist before you hand a region back

- [ ] `id` matches the table; `name` reads well on the loading screen.
- [ ] `load` calls `ctx.setSpawn` and `ctx.setCheckpoint`; a later checkpoint is set after each big beat.
- [ ] Bounds set; nothing lets the player walk off the terrain or get stuck behind a collider.
- [ ] A TALLY hint introduces the region's twist; at least one `nearMiss` gag.
- [ ] Objectives always say what to do next; every step can be completed on Easy by mashing X.
- [ ] Works with one player + computer crewmate, and with P2 joining/leaving mid-fight.
- [ ] Works on keyboard and on touch (no input that only exists on a controller).
- [ ] Runs with `assets/` models missing (procedural fallbacks) and prints no console errors.
- [ ] Ends in `ctx.completeRegion({ part, recruited })`; replaying it after completion does not break the save.
- [ ] `dispose` stops loops and drops references; entering and leaving three times leaks nothing obvious.
- [ ] Draw calls and frame time checked on Low at an iPhone-sized viewport.

## Graphics additions

Everything above still holds — nothing was renamed or removed. These are the additive pieces that came with the graphics pass.

**Image pipeline (`ctx.renderer`).** Every tier now renders to an HDR target and finishes with one pass that does bloom, exposure, tone
mapping, a filmic grade, vignette, grain and sRGB. `renderer.composer` is still truthy while that pipeline is live; `renderer.bloom` is gone
(use `setBloom`).

| Tier | Pixel-ratio cap | Sun shadow | AO | AA | Bloom | Extras |
|---|---|---|---|---|---|---|
| Low | 1.25 (then 0.85×, 0.7× if still slow) | 2 cascades × 768², 44 m, **static world only**; characters get blob shadows | – | FXAA | 4 levels from half-res | simpler sky, fewer motes |
| Medium | 1.5 | 2 × 1280², 72 m, everything | blob contact shadows | MSAA ×2 | 5 levels | light shafts |
| High | 2.0 | 2 × 2048², 96 m | half-res depth AO | MSAA ×4 | 6 levels | light shafts, full sky |

- `ctx.renderer.setGrade({ contrast, saturation, shadows, highlights, vignette, tone })` — the final grade. `shadows` / `highlights` are tint
  colours (split-tone), `tone` is `'aces'` (default) or `'agx'`. Missing keys fall back to the defaults; each sky preset sets its own.
- `ctx.renderer.stats()` → `{ calls, triangles, points, … }` for one frame of the current scene with post-processing bypassed. Use it for the
  §15 draw-call check.
- `ctx.renderer.fadeLevel` (0..1) multiplies the final image (cheap in-engine fades). `?post=0` in the URL renders without the pipeline.
- New `ctx.quality` fields you may branch on: `ao`, `msaa`, `fxaa`, `shafts`, `charShadows`, `blob`, `shadowFar`, `skyDetail`. `shadows` and
  `bloom` are now `true` on every tier.
- Auto-downgrade acts after about two slow seconds (one if under 20 fps) and, once on Low, lowers the render resolution instead.

**Sky and light (`ctx.env.set`).** Same presets, same keys. Extra override keys:
`horizonSun` (colour of the horizon on the sun's side), `sunGlow`, `skyGain`, `bounce` (ground colour used for image-based light from below),
`clouds:{cover 0..1, scale, speed, soft, color, shade}`, `aurora:{strength, height, speed, colorA, colorB}`, `band:{normal:[x,y,z], strength}`
(galactic band), `motes:{color, density 0..1, size, alpha, drift:[x,y,z]}` (floating dust/spores around the camera), `shafts` (0..1 light
shafts toward the sun), `rim` (0..1 sky-coloured rim light on characters), `grade:{…setGrade keys…}`, and `fog.falloff` / `fog.base`.
- Fog given as `{color, density}` is now **height fog**: identical to before at eye level, thinning with height (`falloff`, default 0.025 per
  metre; `falloff: 0` gives the old uniform fog). `ctx.scene.fog.density` / `.falloff` / `.base` are live properties.
- `ctx.env.sun` is three's cascaded `SunLight` (direction = its position; it has a dummy `.target`). `intensity`, `color` and
  `castShadow` behave as before. `setShadowRange(r)` now sets how far from the camera shadows reach (about `2.5 r`, capped per tier).
- The hemisphere light is scaled to 0.8 of `hemiIntensity`; the baked sky environment (`envIntensity`) carries the rest of the ambient.
- `set()` re-bakes the environment map only when a sky-affecting value changed, so animating fog or exposure every frame is cheap.

**Ground (`world.makeTerrain`).** Same call. The ground material now mixes two rotated tilings and a far tiling by noise, adds large-scale tone
variation, and takes normals from the height function. Optional extras: `layer2: await ctx.assets.pbr('assets/textures/ground/rock_ground')`
(second texture set blended in on slopes and in patches), `layer2Tint`, `slope` (where it starts, default 0.16), `patches` (0..1 on flat
ground), `macro` (0..1 tone variation), `normalScale`.

**Props (`ctx.props`).** `rock`, `rockField`, `column`, `strangeTree`, `fire`, `consoleStand` look better and cost fewer draw calls; signatures
unchanged. New: `pebbleField(spots, color)` (grit, one draw call, casts nothing), `glow(color, size, intensity)` (additive halo sprite),
`groundSet(name, repeat)` (sync PBR maps from `assets/textures/ground/`), and **`new ctx.props.GeoBatch()`** — bake static dressing into one
mesh per material:
```js
const b = new ctx.props.GeoBatch();
b.add(material, geometry, { pos:[x,y,z], rot:[x,y,z], scale:1 }, 0xffe0c0);   // tint is optional; the geometry is consumed
b.addObject(await ctx.assets.model('assets/models/props/rome/arch.glb', { scale: 3 }));   // position/rotate the object first
ctx.scene.add(b.build({ castShadow: true }));
```

**Characters.** Every rigged character is rebuilt at load as one skinned mesh with one material (1 draw call instead of 13–19; accessories are
baked in, hand props are one mesh): smooth normals with creases kept on hard gear, per-surface roughness/metalness chosen by material name,
painted eye whites and catch-lights, a rim light, blob shadows on Low/Medium. `visual._mats` is now a one-element array — setting
`emissive` / `emissiveIntensity` on it still tints the whole figure, and `flash()` / `setTint()` work as before. Definition extras:
`hideMats: /Head.*\|Worker_Yellow$/` (drop source parts, matched against `"<mesh>|<parent>|<material>"`), `eyes: false`, `merge: false`
(keep the original meshes), and `rough` / `metal` on `tints` entries. Textured creature models are left as they are.

**Particles (`ctx.fx`).** Burst option `streak: 0..1` stretches additive particles along their motion (sparks, tracers). New
`ctx.fx.flash(pos, color, size, life)`. A short aimed additive burst (`dir` + `life ≤ 0.2`) gets a muzzle-flash core automatically.

**Ship (`buildShip`).** Same return shape; adds `update(dt, t)` (blinks the running lights — call it from your `update`) and a `name` option
(the hand-painted name by the hatch, default `MARGUERITE`; pass `''` for none). `maps` is accepted and ignored.

## Release-review additions (Dec 19)

Nothing above was renamed or removed.

- **Fight length lives in one place:** `src/game/data.js` → `DIFFICULTY`. `meleeDamage` / `rangedDamage` scale the human players' swings and
  shots, `allyDamage` scales computer-played crew and recruits, `enemyHp` scales every enemy's hit points. Abilities (RB), recruit skills (LB)
  and scripted damage (`actor.damage(n, null)`) are not scaled. Tune there before touching a region's numbers.
- **Music names added:** `rome arena dogfight chase wreck boss goodbye suspense` (each falls back to a generic mood if its file is missing).
  One-shot stingers: `ctx.audio.play('sting_triumph', { bus: 'music' })` (played automatically when a part is recovered) and `'sting_radio'`.
- **Sound names added:** `step_metal step_wood thunder bell clamp`; `step`, `step_metal`, `step_wood` and `thunder` pick among several recordings.
  Footsteps follow the surface: set `ctx.world.stepSound = 'step_metal'` for a whole scene, or
  `ctx.world.stepSoundAt = (x, z, y) => 'step_wood' | null` for mixed ground (`null` = the scene default).
- **Ambience keys:** both `amb:alien` and `amb:amb_alien` work (likewise `camp`, `night`, `ship`); the other loops are `amb:<file name without _loop>`.
- **Conversations can be skipped:** holding B / Esc / the screen for 0.7 s skips to the end of a `dialogue.say()` (or to its next choice).
  Skipped lines still run their `onShow` hooks. Do not hang anything essential on a line being *read*.
- **A press a menu acts on is consumed** (`input.consume()`), so closing a panel with Esc / A / B never also pauses, jumps or dodges. ☰ (or P)
  closes the pause menu from any of its sub-panels.
- **Portraits** are rendered in a fixed studio set-up, independent of the scene's sky, rim light and fog.
- **Posture:** the shared human clips are straightened at load (`straighten()` in `characters.js`); pass `posture: false` in a character
  definition to keep a clip library exactly as authored.

## Realistic pass (Dec 19)

Nothing above was renamed or removed. Files and measurements: `assets/REAL-ASSETS.md`; what is wired where: `assets/MANIFEST.md`.

**Realistic cast.** A character definition may carry `real:` next to its low-poly `model:`; the low-poly rig (and behind it the
procedural figure) stays as the automatic fallback when a file is missing, fails to load, `?cast=old` is in the URL, or the quality
tier sets `realCast: false` (no tier does today).
```js
real: 'marcus'                                   // one rig from REAL_RIGS (src/game/models.js)
real: ['legionary_a', 'legionary_b']             // alternate between spawns
real: { rig: 'fawcett', tint: 0x8c7a68,          // tint multiplies the clothing (never skin or hair)
        accessories: [ … ],                      // replace the definition's accessories on this rig ([] = none; may be (rigId) => [ … ])
        pick: (def, n) => 'colonist_f', fit: { Head: { s: [x, y, z], off: [x, y, z] } }, height: 1.9 }
```
- Two skeleton families: Rocketbox (`rb_*`) and MakeHuman (`mh_*`), each with its own 54-clip library under the **same clip names**, so
  `clipMap`, `actor.emote('WakeUp')` and `visual.has()` are unchanged. Clips are prepared once per family and shared.
- **Bone names are aliased**: keep writing `Head Neck Chest Torso Hips ShoulderL/R UpperArmL/R LowerArmL/R HandL/R UpperLegL/R LowerLegL/R FootL/R`.
- **Accessories are authored exactly as before** (character space, T-pose arms, the big low-poly head) and are re-fitted: scaled and
  moved onto the real head / chest / hips, turned from the T-pose arm onto the rig's A-pose arm, and anything that hung below the old
  chin (collars, bands) drops to the real neck. An accessory entry may add `real: { pos, rot, scale, fit }` for these rigs only;
  `fit: false` places it in true metres at the bone. Rocketbox bones are centimetres under a 0.01-scaled root: the holder cancels that.
- Posture: every clip's slouch is measured on the posed skeleton and removed when the library is prepared (Idle 13.8° → 4°, Walk 13.4° → 4°,
  Run 20.7° → 4°, Talk 14.6° → 4°); crouches, rolls, deaths and hits are left alone.
- `visual._mats` holds the rig's own textured materials (2–3 on Rocketbox, 5–7 on MakeHuman): `setTint(colour)`, `flash()`, `emissive`
  work; name-matched `tints` do nothing here (the old material names do not exist) — use `real.tint`. `visual.real` is truthy on these rigs.
- Cost: 2–3 draw calls and ≈ 7–8k triangles (Rocketbox), 5–7 and 9–14k (MakeHuman), plus one per accessory. Low loads 512² colour maps
  and no normal maps (`quality.realTex`, `quality.realNormals`).

**Skies.** A sky preset may name a photographed sky: `photo: { name, az, mix, gain, tint, stars, clouds, sun, turn }` (see the comment
above `SKY_PRESETS` in `src/engine/env.js`). It becomes the visible sky and, through the usual bake, the environment light; the scar,
giant, moons, aurora, stars and nebula are drawn over it. The photo's sun is turned to the preset's `sunDir`. Override per call with
`ctx.env.set('day', { photo: { gain: 0.3, tint: 0x9aa8c4 } })` or switch it off with `{ photo: null }`. Presets with a photo:
`hub day fog alien space`; `dusk` stays procedural. `?sky=old` shows the procedural skies. One sky photo is in memory at a time.

**Props.** Photographed props live in `assets/models/props_real/` (metres, PBR, 4–18k triangles each: use a handful per scene, where the
party stands close). `await ctx.assets.model('assets/models/props_real/wine_barrel_01.glb', { scale: 1.15 })` → `null` if missing.

**Voices (experimental).** `src/game/voices.js`; Settings → "Voices (experimental)", off by default. `game.voices.line(who, text)` is called
by the dialogue box and plays a clip only for the six lines listed in `VOICE_LINES`; `game.voices.crawl(i)` plays the narrator with the
crawl. Captions are never affected. §6 and §9 still hold for everything else: no speech.
