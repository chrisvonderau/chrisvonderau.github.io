# The Vanished: Black Hole Edition — asset manifest

Everything under `assets/` (plus `../cover.jpg`). All third-party material is CC0; see `CREDITS.md`. Sizes: video 16.0 MB · models 58.3 MB (450 GLB) · textures 9.5 MB · audio 25.9 MB · img 0.2 MB.

Every GLB was parsed with glTF-Transform (0 errors) and the characters/animations were rendered in headless Chrome with three.js r170 `GLTFLoader` to confirm they load and animate.

## Video (`video/`)

H.264 High, yuv420p, 1280×720, 24 fps, ~2.4 Mbps, `+faststart`, light unsharp, **no audio track**. `NN.jpg` = first-frame poster. Cues and rumble plan: `video/timeline.json`.

| File | Length | Size | Content | Sound to play |
|---|---|---|---|---|
| `video/01.mp4` + `.jpg` | 8.000 s | 2256 KB | Dawn Pad | `audio/cinematic/cine_01_pad.m4a` |
| `video/02.mp4` + `.jpg` | 7.000 s | 2045 KB | Beach Crowd | `audio/cinematic/cine_02_crowd.m4a` |
| `video/03.mp4` + `.jpg` | 8.000 s | 2662 KB | Ignition | `audio/cinematic/cine_03_ignition.m4a` |
| `video/04.mp4` + `.jpg` | 9.000 s | 2581 KB | Liftoff | `audio/cinematic/cine_04_liftoff.m4a` |
| `video/05.mp4` + `.jpg` | 8.000 s | 2422 KB | Upper Atmosphere | silence (by design) |
| `video/06.mp4` + `.jpg` | 8.000 s | 2410 KB | Deep Space | silence (by design) |
| `video/07.mp4` + `.jpg` | 4.375 s | 1294 KB | Black Hole | `audio/cinematic/cine_07_blackhole.m4a` |

- **Clip 07 is cut at 4.375 s** (source frame 105). Ship is fully intact in the last frame; sparks first appear at source 4.50 s, debris by 5.0 s. Start the page's fade-to-white around 3.6 s and hold white; `audio/cinematic/cine_white_flash.m4a` is the tail.
- Cues (s): **03** ignition 1.5, full fire 2.75. **04** first flame 0.75, main ignition 1.5, liftoff starts 2.9, clears pad 4.0, clears tower 6.0.
- `08.mp4`–`13.mp4` do not exist yet.

## Images

- `img/title.jpg` — 1920×1080 title backdrop (first frame of clip 01, lanczos upscale + sharpen).
- `../cover.jpg` — 1200×630 hub cover (same frame, centre crop).

## Models (`models/`)

Conventions: glTF binary, +Y up, metres. Quaternius humans, creatures and the robot **face +Z**. Quaternius and Kenney props are flat-shaded vertex/material colour (no textures or a tiny palette texture) so they are cheap on an iPhone — let lighting, fog and post-processing carry the look.

### How the human characters work (read this first)

- `characters/man_*.glb` and `characters/woman_*.glb` are **rigged but contain no clips**. All men share one skeleton (49 joints), all women another (51 joints). Height ≈ 1.85 m, T-pose, feet at y=0, facing +Z.
- Clips live in **`characters/anim_men.glb`** and **`characters/anim_women.glb`** (skeleton + 54 clips each, no mesh). They were retargeted offline from Quaternius' Universal Animation Library 1 & 2 (CC0 mocap-style set) onto these exact skeletons, so tracks bind by bone name:

```js
const char = await loader.loadAsync('assets/models/characters/man_spacesuit.glb');
const anim = await loader.loadAsync('assets/models/characters/anim_men.glb');   // load once, share
const mixer = new THREE.AnimationMixer(char.scene);
const idle  = mixer.clipAction(THREE.AnimationClip.findByName(anim.animations, 'Idle')).play();
```
  Use `SkeletonUtils.clone(char.scene)` for copies. Men must use `anim_men`, women `anim_women` (rest poses differ).
- Locomotion clips (`Walk`, `Run`, `Sprint`, `CrouchWalk`, `WalkFormal`, `WalkCarry`, `Push`, `Roll`, `ZombieWalk`) are **in place** (hips x/z locked); move the object yourself. Others keep their small hip motion.
- GLTFLoader strips dots from names: bone `Hand.R` becomes `HandR`, `UpperArm.L` → `UpperArmL`. Attach weapons to `HandR` / shields to `LowerArmL` (`char.scene.getObjectByName('HandR')`).
- Each character is 4 skinned parts (`*_Body`, `*_Legs`, `*_Feet`, `*_Head`) on the same skeleton, so **parts can be mixed between characters of the same sex** (e.g. Worker head on Spacesuit body) and **recoloured per material name** to make distinct crew members.
- `woman_adventurer.glb` shipped upstream with NaN skin weights on the legs; they were rebuilt here from the nearest valid vertices of the other women (checked visually in walk/run/crouch/sit).

Clip names (identical in both files), seconds:

`ClimbUp` 0.67, `Consume` 1.33, `CrouchIdle` 2.93, `CrouchWalk` 2.00, `Dance` 1.00, `Death` 2.40, `Drive` 1.67, `HitChest` 0.33, `HitHead` 0.43, `Hook` 0.47, `Idle` 2.50, `IdleFoldArms` 2.50, `IdleLantern` 2.50, `IdleTorch` 1.27, `Interact` 2.00, `JumpLand` 1.27, `JumpLoop` 2.50, `JumpStart` 1.33, `Knockback` 0.83, `No` 2.50, `OpenChest` 1.37, `OverhandThrow` 1.33, `PickUp` 0.83, `PistolIdle` 1.67, `PistolReload` 1.67, `PistolShoot` 0.63, `PunchCross` 1.00, `PunchJab` 0.87, `Push` 2.67, `RadioTalk` 2.93, `Repair` 5.20, `Roll` 1.47, `Run` 0.93, `ShieldBash` 0.83, `ShieldIdle` 2.50, `SitIdle` 1.67, `SitTalk` 2.93, `Sprint` 0.67, `SwordAttack` 1.53, `SwordBlock` 1.23, `SwordCombo` 3.00, `SwordIdle` 1.67, `SwordSlashA` 0.43, `SwordSlashB` 0.53, `Talk` 2.93, `Throw` 0.50, `WakeUp` 1.53, `Walk` 1.33, `WalkCarry` 2.00, `WalkFormal` 1.33, `Yes` 2.50, `ZombieAttack` 1.80, `ZombieIdle` 1.33, `ZombieWalk` 1.33

### Characters

| File | KB | Tris | Height m | Materials (recolour by name) | Suggested use |
|---|---|---|---|---|---|
| `characters/man_adventurer.glb` | 1242 | 10198 | 1.86 | Green, LightGreen, Skin, Black, Grey, Eyebrows, Eye, Hair, Brown2, Brown, Gold | **Col. Percy Fawcett** (explorer, beard, backpack); Fred Noonan with recolour |
| `characters/man_beach.glb` | 814 | 6574 | 1.89 | LightBrown, Skin, Red_Dark, Eyebrows, Eye, Hair, Earrings, White | beach-crowd extras; Roman arena brawlers (bare arms) |
| `characters/man_casual.glb` | 766 | 6206 | 1.87 | Purple, Skin, White, Eyebrows, Eye, Hair, LightBlue | crowd / spare |
| `characters/man_casual2.glb` | 741 | 5776 | 1.86 | LightBrown, Skin, White, Red_Dark, Skin_Darker, Eyebrows, Eye, Hair, LightBlue | Flight 19 airmen off-duty; Fred Noonan |
| `characters/man_farmer.glb` | 682 | 5476 | 1.86 | LightBlue, Brown, Skin, Beige, Brown2, Eyebrows, Red, Eye | Roanoke colonist men (hat); Flight 19 ground crew |
| `characters/man_king.glb` | 1303 | 11100 | 1.90 | Blue, Metal, Beige, Metal_Dark, Skin, Hair_White, Eye, Gold, DarkBrown | **Centurion Marcus / Roman legionaries** — armoured body; recolour `Blue`→crimson, hide crown by swapping `King_Head` for another head, add crest/shield/spear props |
| `characters/man_punk.glb` | 686 | 5500 | 1.97 | Black, White, Skin, Red_Dark, Earrings, Red, Eyebrows, Eye, LightBlue | spare (Roman barbarian auxiliaries with recolour) |
| `characters/man_spacesuit.glb` | 1244 | 10558 | 1.89 | SciFi_Light, SciFi_MainDark, SciFi_Light_Accent, SciFi_Main, Grey | **Crew in suits**: Cmdr Vonderau, Slim, Doc Pembrook — recolour `SciFi_Light_Accent`/`SciFi_Main` per crew member (helmet hides the face; swap `*_Head` from another man for helmet-off scenes) |
| `characters/man_suit.glb` | 837 | 6634 | 1.86 | Suit, White, Tie, Skin, Black, Hair, Eyebrows, Eye | Roanoke elder, 1930s civilians; credits gags |
| `characters/man_swat.glb` | 868 | 7753 | 1.85 | Swat_Black, Skin, Swat, Visor | hostile armoured construct / masked guard |
| `characters/man_worker.glb` | 657 | 5240 | 1.86 | Worker_Yellow, Worker_Vest, LightBrown, Skin, Black, Grey, Eyebrows, Eye, Moustache, Brown2, Brown | **Lt. Charles Taylor / Flight 19 airmen** (swap head, recolour to khaki/olive, add procedural cap) |
| `characters/woman_adventurer.glb` | 861 | 6796 | 1.83 | Green, LightGreen, Gold, Skin, White, Brown_02, Brown2, Hair_Brown, Brown | **Amelia Earhart** — recolour `Green`/`LightGreen` to leather brown, add a procedural flying cap + goggles |
| `characters/woman_casual.glb` | 786 | 6396 | 1.85 | White, Skin, Grey, Hair_Blond, Hair_Brown, Brown, Orange | spare |
| `characters/woman_formal.glb` | 753 | 6130 | 1.84 | LimeGreen, Skin, Gold, Red, Brown | Roanoke townswoman (dress) |
| `characters/woman_medieval.glb` | 792 | 6404 | 1.88 | Black, LightBrown, DarkBrown, Skin, Gold, Metal, Brown, White | **Eleanor Dare** and Roanoke women (hooded bodice) |
| `characters/woman_punk.glb` | 735 | 5956 | 1.96 | Skin, Pink, Black, Grey, Hair_Brown, Brown | spare |
| `characters/woman_scifi.glb` | 863 | 6997 | 1.85 | Black, LightBlue, Skin, Metal, Blue, Hair_Black, Brown | **Dottie Okafor** (engineer) in flight suit; also crew helmet-off look |
| `characters/woman_soldier.glb` | 957 | 7900 | 1.83 | Black, Swat, Skin, Grey, Hair_Brown, Brown | spare crew / armed colonist |
| `characters/woman_suit.glb` | 796 | 6494 | 1.84 | Black, White, Skin, Hair_Blond, Hair_Brown, Brown | spare |
| `characters/woman_witch.glb` | 850 | 6900 | 2.05 | Purple, Skin, Gold, Brown2, Hair_Black, Brown | Roanoke "who to trust" suspect / wise woman (remove hat by swapping head) |
| `characters/woman_worker.glb` | 754 | 6084 | 1.86 | Skin, Worker_Vest, Worker_Yellow, White, Black, DarkBrown, Brown, Brown_02, Brown2 | Dottie in workshop gear |
| `characters/robot_tally.glb` | 453 | 3237 | 4.46 (scale ×0.25 for ~1.1 m) | Grey, Main, Black; morph targets `Angry`, `Surprised`, `Sad` on the head | **TALLY** — own clips: `Dance` 3.3, `Death` 1.0, `Idle` 3.3, `Jump` 0.7, `No` 1.7, `Punch` 0.8, `Running` 1.0, `Sitting` 0.4, `Standing` 0.4, `ThumbsUp` 1.6, `Walking` 1.0, `WalkJump` 0.8, `Wave` 1.8, `Yes` 1.7 |
| `characters/mini_roman_soldier.glb` | 132 | 481 | 0.84 | colormap texture | Chibi Roman (Kenney Mini Arena): arena spectators, statues, map-table tokens. Node-animated (no skin): `static`, `idle`, `walk`, `sprint`, `jump`, `fall`, `crouch`, `sit`, `drive`, `die`, `pick-up`, `emote-yes`, `emote-no`, `holding-right`, `holding-left`, `holding-both`, `holding-right-shoot`, `holding-left-shoot`, `holding-both-shoot`, `attack-melee-right`, `attack-melee-left`, `attack-kick-right`, `attack-kick-left`, `interact-right`, `interact-left` |

### Creatures, robots, hostile constructs (all carry their own clips)

| File | KB | Tris | Size m (x×y×z) | Clips (exact names, seconds) | Suggested use |
|---|---|---|---|---|---|
| `creatures/alien_flying.glb` | 200 | 3820 | 1.26 × 3.71 × 1.24 | `CharacterArmature|Death` 0.7, `CharacterArmature|Fast_Flying` 0.8, `CharacterArmature|Flying_Idle` 1.2, `CharacterArmature|Headbutt` 1.2, `CharacterArmature|HitReact` 0.5, `CharacterArmature|No` 1.2, `CharacterArmature|Punch` 1.2, `CharacterArmature|Yes` 1.2 | wreck: floating sentinel |
| `creatures/alien_large.glb` | 429 | 4724 | 4.64 × 3.80 × 1.34 | `CharacterArmature|Death` 0.8, `CharacterArmature|Duck` 1.7, `CharacterArmature|HitReact` 0.6, `CharacterArmature|Idle` 1.0, `CharacterArmature|Jump` 0.3, `CharacterArmature|Jump_Idle` 0.5, `CharacterArmature|Jump_Land` 0.3, `CharacterArmature|No` 1.7, `CharacterArmature|Punch` 0.8, `CharacterArmature|Run` 0.5, `CharacterArmature|Walk` 1.0, `CharacterArmature|Wave` 1.7, `CharacterArmature|Weapon` 0.8, `CharacterArmature|Yes` 1.7 | wreck: native guardian |
| `creatures/alien_small.glb` | 100 | 1572 | 0.92 × 1.68 × 0.91 | `CharacterArmature|Death` 0.7, `CharacterArmature|Fast_Flying` 0.8, `CharacterArmature|Flying_Idle` 1.2, `CharacterArmature|Headbutt` 1.2, `CharacterArmature|HitReact` 0.5, `CharacterArmature|No` 1.2, `CharacterArmature|Punch` 1.2, `CharacterArmature|Yes` 1.2 | wreck: swarm drone |
| `creatures/astronaut_bug.glb` | 737 | 8562 | 4.64 × 3.15 × 1.16 | `CharacterArmature|Death` 0.8, `CharacterArmature|Duck` 1.7, `CharacterArmature|HitReact` 0.6, `CharacterArmature|Idle` 1.0, `CharacterArmature|Idle_Gun` 1.0, `CharacterArmature|Jump` 0.3, `CharacterArmature|Jump_Idle` 0.5, `CharacterArmature|Jump_Land` 0.3, `CharacterArmature|No` 1.7, `CharacterArmature|Punch` 0.8, `CharacterArmature|Run` 0.5, `CharacterArmature|Run_Gun` 0.5, `CharacterArmature|Run_Gun_Shoot` 0.5, `CharacterArmature|Walk` 1.0, `CharacterArmature|Walk_Gun` 1.0, `CharacterArmature|Wave` 1.7, `CharacterArmature|Weapon` 0.8, `CharacterArmature|Yes` 1.7 | same |
| `creatures/astronaut_flamingo.glb` | 684 | 7938 | 4.64 × 3.19 × 1.22 | `CharacterArmature|Death` 0.8, `CharacterArmature|Duck` 1.7, `CharacterArmature|HitReact` 0.6, `CharacterArmature|Idle` 1.0, `CharacterArmature|Idle_Gun` 1.0, `CharacterArmature|Jump` 0.3, `CharacterArmature|Jump_Idle` 0.5, `CharacterArmature|Jump_Land` 0.3, `CharacterArmature|No` 1.7, `CharacterArmature|Punch` 0.8, `CharacterArmature|Run` 0.5, `CharacterArmature|Run_Gun` 0.5, `CharacterArmature|Run_Gun_Shoot` 0.5, `CharacterArmature|Walk` 1.0, `CharacterArmature|Walk_Gun` 1.0, `CharacterArmature|Wave` 1.7, `CharacterArmature|Weapon` 0.8, `CharacterArmature|Yes` 1.7 | comic lost-animal astronauts (earlier test flights); **closest thing to a suited animal — no chimp exists** |
| `creatures/astronaut_frog.glb` | 716 | 8606 | 4.64 × 3.06 × 1.44 | `CharacterArmature|Death` 0.8, `CharacterArmature|Duck` 1.7, `CharacterArmature|HitReact` 0.6, `CharacterArmature|Idle` 1.0, `CharacterArmature|Idle_Gun` 1.0, `CharacterArmature|Jump` 0.3, `CharacterArmature|Jump_Idle` 0.5, `CharacterArmature|Jump_Land` 0.3, `CharacterArmature|No` 1.7, `CharacterArmature|Punch` 0.8, `CharacterArmature|Run` 0.5, `CharacterArmature|Run_Gun` 0.5, `CharacterArmature|Run_Gun_Shoot` 0.5, `CharacterArmature|Walk` 1.0, `CharacterArmature|Walk_Gun` 1.0, `CharacterArmature|Wave` 1.7, `CharacterArmature|Weapon` 0.8, `CharacterArmature|Yes` 1.7 | same |
| `creatures/crab.glb` | 214 | 3624 | 2.54 × 1.51 × 1.38 | `MonsterArmature|Bite_Front` 0.5, `MonsterArmature|Bite_InPlace` 0.7, `MonsterArmature|Dance` 0.8, `MonsterArmature|Death` 0.5, `MonsterArmature|HitRecieve` 0.4, `MonsterArmature|Idle` 2.5, `MonsterArmature|Jump` 0.5, `MonsterArmature|No` 0.5, `MonsterArmature|Walk` 0.5, `MonsterArmature|Yes` 0.5 | beach critter |
| `creatures/frog.glb` | 573 | 4920 | 3.50 × 1.50 × 3.21 | `FrogArmature|Frog_Attack` 0.8, `FrogArmature|Frog_Death` 0.8, `FrogArmature|Frog_Idle` 2.5, `FrogArmature|Frog_Jump` 0.9 | swamp critter |
| `creatures/horse.glb` | 666 | 2182 | 1.40 × 4.82 × 5.67 | `AnimalArmature|Attack_Headbutt` 1.0, `AnimalArmature|Attack_Kick` 1.0, `AnimalArmature|Death` 1.0, `AnimalArmature|Eating` 6.0, `AnimalArmature|Gallop` 0.6, `AnimalArmature|Gallop_Jump` 1.5, `AnimalArmature|Idle` 3.3, `AnimalArmature|Idle_2` 3.3, `AnimalArmature|Idle_Headlow` 3.3, `AnimalArmature|Idle_HitReact_Left` 0.7, `AnimalArmature|Idle_HitReact_Right` 0.7, `AnimalArmature|Jump_toIdle` 1.7, `AnimalArmature|Walk` 1.2 | Roman cavalry mount / ambient |
| `creatures/mech_george.glb` | 2354 | 7864 | 7.26 × 6.53 × 2.45 | `Dance` 0.8, `Death` 1.4, `Hello` 1.5, `HitRecieve_1` 0.5, `HitRecieve_2` 0.5, `Idle` 3.3, `Jump` 0.9, `Kick` 0.6, `No` 1.4, `Pickup` 1.4, `Punch` 0.6, `Run` 0.8, `Run_Holding` 0.8, `Run_Tall` 0.8, `Shoot` 0.5, `SwordSlash` 0.6, `Walk` 0.8, `Walk_Holding` 0.8, `Walk_Tall` 0.8, `Yes` 1.4 | **wreck boss** / ancient construct |
| `creatures/mech_walker.glb` | 416 | 4086 | 2.70 × 3.55 × 2.06 | `RobotArmature|Dance` 0.8, `RobotArmature|Death` 0.5, `RobotArmature|Hello` 1.5, `RobotArmature|HitRecieve_1` 0.5, `RobotArmature|HitRecieve_2` 0.7, `RobotArmature|Idle` 3.3, `RobotArmature|Jump` 0.8, `RobotArmature|Jump_Landing` 0.8, `RobotArmature|Jump_NoHeight` 0.6, `RobotArmature|Kick` 0.8, `RobotArmature|No` 1.4, `RobotArmature|Pickup` 1.4, `RobotArmature|Run` 0.8, `RobotArmature|Shoot_Big` 0.4, `RobotArmature|Shoot_Small` 0.2, `RobotArmature|Walk` 0.8, `RobotArmature|Yes` 1.4 | wreck boss add / rideable (pink flamingo-pilot walker — recolour) |
| `creatures/rat.glb` | 537 | 4004 | 1.48 × 2.29 × 6.98 | `RatArmature|Rat_Attack` 0.7, `RatArmature|Rat_Death` 1.1, `RatArmature|Rat_Idle` 2.4, `RatArmature|Rat_Jump` 0.8, `RatArmature|Rat_Run` 0.5, `RatArmature|Rat_Walk` 1.3 | rome camp vermin |
| `creatures/robot_enemy_2legs_gun.glb` | 316 | 4702 | 1.30 × 0.95 × 0.89 | `CharacterArmature|Attack` 1.7, `CharacterArmature|Death` 0.8, `CharacterArmature|Idle` 1.9, `CharacterArmature|Jump` 0.6, `CharacterArmature|Run` 0.6, `CharacterArmature|Shoot` 0.3, `CharacterArmature|Walk` 1.7 | wreck: walking gun construct |
| `creatures/robot_enemy_flying_gun.glb` | 316 | 4582 | 2.28 × 0.69 × 1.23 | `CharacterArmature|Attack` 0.8, `CharacterArmature|Dead` 0.3, `CharacterArmature|Idle` 1.5, `CharacterArmature|Run` 0.7, `CharacterArmature|Shoot` 0.2, `CharacterArmature|Walk` 1.2 | wreck / roaming: flying gun drone |
| `creatures/robot_enemy_large_gun.glb` | 694 | 6902 | 1.44 × 1.27 × 1.00 | `CharacterArmature|Attack` 1.3, `CharacterArmature|Attack.001` 1.3, `CharacterArmature|Death` 0.6, `CharacterArmature|Idle` 1.5, `CharacterArmature|Jump` 0.5, `CharacterArmature|Run` 0.7, `CharacterArmature|Shoot` 0.2, `CharacterArmature|Walk` 1.3 | mini-boss construct |
| `creatures/skull.glb` | 118 | 1804 | 1.40 × 1.50 × 1.43 | `MonsterArmature|Bite_Front` 0.5, `MonsterArmature|Bite_InPlace` 0.7, `MonsterArmature|Dance` 0.8, `MonsterArmature|Death` 0.5, `MonsterArmature|HitRecieve` 0.4, `MonsterArmature|Idle` 2.5, `MonsterArmature|Jump` 0.5, `MonsterArmature|No` 0.5, `MonsterArmature|Walk` 0.5, `MonsterArmature|Yes` 0.5 | biting skull trap |
| `creatures/snake_angry.glb` | 221 | 1714 | 1.06 × 3.06 × 2.88 | `SnakeArmature|Snake_Attack` 0.7, `SnakeArmature|Snake_Idle` 2.1, `SnakeArmature|Snake_Jump` 1.0, `SnakeArmature|Snake_Walk` 0.8 | desert hostile |
| `creatures/spider.glb` | 438 | 2712 | 5.94 × 1.95 × 5.27 | `SpiderArmature|Spider_Attack` 0.8, `SpiderArmature|Spider_Death` 1.0, `SpiderArmature|Spider_Idle` 4.2, `SpiderArmature|Spider_Jump` 0.7, `SpiderArmature|Spider_Walk` 0.8 | rome catacombs / roanoke woods hostile |
| `creatures/stag.glb` | 669 | 3667 | 2.56 × 5.37 × 4.84 | `AnimalArmature|Attack_Headbutt` 0.8, `AnimalArmature|Attack_Kick` 0.8, `AnimalArmature|Death` 1.1, `AnimalArmature|Eating` 12.1, `AnimalArmature|Gallop` 0.5, `AnimalArmature|Gallop_Jump` 1.4, `AnimalArmature|Idle` 3.3, `AnimalArmature|Idle_2` 3.3, `AnimalArmature|Idle_Headlow` 3.3, `AnimalArmature|Idle_HitReact_Left` 0.5, `AnimalArmature|Idle_HitReact_Right` 0.5, `AnimalArmature|Jump_toIdle` 1.5, `AnimalArmature|Walk` 1.2 | roanoke forest ambient |
| `creatures/trex.glb` | 328 | 1820 | 7.96 × 15.22 × 31.03 | `Armature|TRex_Attack` 1.2, `Armature|TRex_Death` 1.6, `Armature|TRex_Idle` 2.5, `Armature|TRex_Jump` 1.5, `Armature|TRex_Run` 0.9, `Armature|TRex_Walk` 1.4 | optional set-piece |
| `creatures/velociraptor.glb` | 279 | 1248 | 2.64 × 5.51 × 13.27 | `Armature|Velociraptor_Attack` 0.8, `Armature|Velociraptor_Death` 1.3, `Armature|Velociraptor_Idle` 2.5, `Armature|Velociraptor_Jump` 1.1, `Armature|Velociraptor_Run` 0.5, `Armature|Velociraptor_Walk` 2.4 | "everything the black hole swallowed" surprise hostile |
| `creatures/wasp.glb` | 430 | 3734 | 3.62 × 3.78 × 2.38 | `WaspArmature|Wasp_Attack` 0.8, `WaspArmature|Wasp_Death` 0.8, `WaspArmature|Wasp_Flying` 1.5 | flying hostile (flight19 jungle) |
| `creatures/wolf.glb` | 594 | 1962 | 1.06 × 2.68 × 5.55 | `AnimalArmature|Attack` 1.3, `AnimalArmature|Death` 1.0, `AnimalArmature|Eating` 2.5, `AnimalArmature|Gallop` 0.5, `AnimalArmature|Gallop_Jump` 0.9, `AnimalArmature|Idle` 3.3, `AnimalArmature|Idle_2` 3.3, `AnimalArmature|Idle_2_HeadLow` 4.0, `AnimalArmature|Idle_HitReact_Left` 0.7, `AnimalArmature|Idle_HitReact_Right` 0.7, `AnimalArmature|Jump_ToIdle` 1.3, `AnimalArmature|Walk` 1.0 | roanoke fog wolves |

Note the Quaternius creature sizes are arbitrary (a spider is 1.9 m tall, the dinosaurs 5–15 m): scale to taste. Clip names include the armature prefix exactly as shown (e.g. `CharacterArmature|Walk`).

### Vehicles

| File | KB | Tris | Size m (x×y×z) | Notes |
|---|---|---|---|---|
| `vehicles/biplane.glb` | 388 | 668 | 11.18 × 4.24 × 13.00 | textured low-poly biplane, nose toward +Z, origin at its centre (not the wheels); stand-in prop plane |
| `vehicles/k_craft_cargoA.glb` | 17 | 264 | 1.60 × 0.80 × 2.46 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_craft_cargoB.glb` | 24 | 380 | 1.50 × 0.90 × 2.50 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_craft_miner.glb` | 25 | 384 | 1.80 × 0.70 × 2.60 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_craft_racer.glb` | 17 | 280 | 1.20 × 0.75 × 2.02 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_craft_speederA.glb` | 19 | 280 | 2.00 × 0.80 × 2.10 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_craft_speederB.glb` | 17 | 270 | 2.00 × 0.60 × 2.02 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_craft_speederC.glb` | 19 | 292 | 2.80 × 0.60 × 1.92 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_craft_speederD.glb` | 21 | 322 | 2.80 × 0.90 × 2.22 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_rocket_baseA.glb` | 20 | 300 | 1.80 × 1.60 × 1.80 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_rocket_baseB.glb` | 19 | 284 | 1.80 × 1.30 × 1.80 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_rocket_finsA.glb` | 12 | 192 | 1.20 × 0.70 × 1.20 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_rocket_finsB.glb` | 14 | 249 | 1.20 × 0.70 × 1.20 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_rocket_fuelA.glb` | 6 | 94 | 1.00 × 0.50 × 1.00 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_rocket_fuelB.glb` | 7 | 130 | 1.00 × 1.00 × 1.00 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_rocket_sidesA.glb` | 12 | 222 | 1.00 × 1.00 × 1.00 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_rocket_sidesB.glb` | 12 | 206 | 1.30 × 1.00 × 1.30 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_rocket_topA.glb` | 5 | 50 | 1.00 × 0.80 × 1.00 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/k_rocket_topB.glb` | 7 | 82 | 1.00 × 1.10 × 1.00 | Kenney Space Kit modular piece (stack `rocket_base*`/`rocket_fuel*`/`rocket_sides*`/`rocket_fins*`/`rocket_top*` for capsule/booster wreckage; `craft_*` small craft) |
| `vehicles/mini_rocket.glb` | 941 | 920 | 2.18 × 1.90 × 5.70 | small PBR toy rocket (1024 textures) — pickups/props, not the hero ship |
| `vehicles/rover.glb` | 323 | 7346 | 4.58 × 4.88 × 5.16 | crew rover (hub) |
| `vehicles/rover_2.glb` | 353 | 8032 | 4.58 × 4.88 × 6.56 | rover variant |
| `vehicles/rover_round.glb` | 299 | 7052 | 5.78 × 5.17 × 3.70 | round rover |
| `vehicles/spaceship.glb` | 157 | 2814 | 11.14 × 2.53 × 8.65 | Quaternius stylised spaceship, nose +Z (wreckage dressing for the alien region) |
| `vehicles/spaceship_2.glb` | 184 | 3376 | 11.62 × 3.06 × 4.11 | Quaternius stylised spaceship, nose +Z (wreckage dressing for the alien region) |
| `vehicles/spaceship_3.glb` | 258 | 6208 | 7.34 × 5.70 × 4.95 | Quaternius stylised spaceship, nose +Z (wreckage dressing for the alien region) |
| `vehicles/spaceship_4.glb` | 104 | 1614 | 9.94 × 2.35 × 11.16 | Quaternius stylised spaceship, nose +Z (wreckage dressing for the alien region) |
| `vehicles/ww1_plane.glb` | 142 | 5520 | 16.70 × 4.77 × 13.06 | WW1 biplane (olive, material colours), nose toward +Z, wheels at y=0; closest to a warbird — **no WWII Avenger exists, build that procedurally for the flying twist** |

### Props

**`props/alien/`** — 89 files, 3.6 MB. Quaternius Ultimate Space Kit (alien trees, rocks, plants, planets, base modules, geodesic dome, solar panels, stairs/ramp) + `k_*` Kenney Space Kit (craters, meteors, rocks, machines, satellite dish…).

<details><summary>files (KB · tris · x×y×z m)</summary>

`base_large.glb` 121·2790·8.52×4.98×8.52 · `building_l.glb` 106·2940·7.80×4.32×7.80 · `bush.glb` 27·640·1.86×1.58×0.63 · `connector.glb` 27·508·3.36×2.21×2.18 · `geodesic_dome.glb` 79·1432·8.52×5.28×8.52 · `house_cylinder.glb` 51·1166·5.60×4.33×5.60 · `house_pod.glb` 187·4938·27.40×4.33×8.78 · `k_alien.glb` 24·292·0.48×0.84×0.33 · `k_astronautA.glb` 24·296·0.48×0.79×0.33 · `k_astronautB.glb` 24·314·0.48×0.79×0.33 · `k_barrel.glb` 4·56·0.20×0.25×0.18 · `k_barrels.glb` 18·268·0.56×0.35×0.50 · `k_barrels_rail.glb` 27·428·0.56×0.35×0.50 · `k_crater.glb` 5·60·0.72×0.12×0.82 · `k_craterLarge.glb` 5·60·0.88×0.12×0.88 · `k_machine_barrel.glb` 22·338·0.64×0.60×0.52 · `k_machine_barrelLarge.glb` 12·192·0.76×0.60×0.76 · `k_machine_generator.glb` 26·406·0.70×0.40×0.53 · `k_machine_generatorLarge.glb` 9·126·1.00×0.68×1.30 · `k_machine_wireless.glb` 12·174·0.75×0.60×0.50 · `k_machine_wirelessCable.glb` 19·282·0.75×0.80×0.60 · `k_meteor.glb` 6·68·0.86×0.74×0.75 · `k_meteor_detailed.glb` 13·196·0.86×0.74×0.82 · `k_meteor_half.glb` 4·44·0.86×0.37×0.75 · `k_monorail_trackCornerLarge.glb` 13·204·1.60×0.13×1.60 · `k_monorail_trackCornerSmall.glb` 25·408·0.60×0.13×0.60 · `k_monorail_trackSlope.glb` 3·28·0.20×0.63×1.00 · `k_monorail_trackStraight.glb` 3·28·0.20×0.13×1.00 · `k_monorail_trackSupport.glb` 11·176·0.20×0.50×0.20 · `k_monorail_trackSupportCorner.glb` 10·164·0.20×0.50×0.20 · `k_monorail_trainBox.glb` 7·100·0.50×0.80×1.00 · `k_monorail_trainCargo.glb` 48·816·0.50×0.64×1.00 · `k_monorail_trainEnd.glb` 12·190·0.50×0.80×1.00 · `k_monorail_trainFlat.glb` 6·84·0.50×0.25×1.00 · `k_monorail_trainFront.glb` 16·242·0.60×0.80×1.05 · `k_monorail_trainPassenger.glb` 11·164·0.50×0.80×1.00 · `k_rail.glb` 5·76·0.80×0.25×0.05 · `k_rail_corner.glb` 9·130·0.90×0.25×0.90 · `k_rail_end.glb` 4·46·0.90×0.25×0.05 · `k_rail_middle.glb` 4·46·1.00×0.25×0.05 · `k_rock.glb` 12·172·0.80×0.30×0.85 · `k_rock_crystals.glb` 23·364·0.85×0.34×0.80 · `k_rock_crystalsLargeA.glb` 24·384·0.83×0.54×0.92 · `k_rock_crystalsLargeB.glb` 24·380·0.94×0.55×0.93 · `k_rock_largeA.glb` 12·176·0.92×0.50×0.83 · `k_rock_largeB.glb` 12·172·0.93×0.50×0.94 · `k_rocks_smallA.glb` 5·60·0.94×0.11×0.87 · `k_rocks_smallB.glb` 4·48·0.73×0.19×0.70 · `k_rover.glb` 12·172·0.30×0.38×0.34 · `k_satelliteDish.glb` 18·274·0.68×0.62×0.57 · `k_satelliteDish_detailed.glb` 24·390·0.70×0.62×0.70 · `k_satelliteDish_large.glb` 12·186·0.84×0.81×0.74 · `k_turret_double.glb` 48·876·0.90×0.70×0.60 · `k_turret_single.glb` 36·576·0.60×0.90×0.72 · `planet.glb` 275·10688·3.79×3.93×3.81 · `planet_2.glb` 261·10488·4.49×4.09×3.97 · `planet_3.glb` 49·1320·4.23×4.51×4.03 · `plant.glb` 16·196·1.05×1.97×1.01 · `ramp.glb` 18·192·1.88×1.39×3.11 · `rock.glb` 17·224·3.31×3.83×3.01 · `rock_2.glb` 28·456·2.16×3.46×1.70 · `rock_3.glb` 17·224·3.10×3.61×2.83 · `rock_4.glb` 17·210·2.75×2.71×2.52 · `rock_large.glb` 28·448·5.31×7.42×5.19 · `rock_large_2.glb` 28·432·8.54×8.20×7.62 · `rock_large_3.glb` 18·222·7.67×3.29×7.34 · `roof_radar.glb` 42·972·1.63×2.71×1.65 · `solar_panel.glb` 42·812·2.72×1.70×1.74 · `solar_panel_ground.glb` 23·372·1.28×1.10×1.67 · `solar_panel_structure.glb` 64·1432·4.00×3.06×4.00 · `stairs.glb` 21·256·1.88×1.39×3.11 · `tree_blob.glb` 170·6112·3.86×5.88×3.86 · `tree_blob_2.glb` 160·5776·3.69×4.60×3.87 · `tree_blob_3.glb` 65·1892·2.81×3.42×2.77 · `tree_floating.glb` 138·4032·2.62×5.87×0.85 · `tree_floating_2.glb` 137·4064·3.88×5.21×0.85 · `tree_floating_3.glb` 84·2428·2.09×4.62×0.83 · `tree_lava.glb` 47·1281·1.20×3.24×1.19 · `tree_lava_2.glb` 44·1174·1.22×3.08×1.15 · `tree_lava_3.glb` 42·1088·1.12×2.08×1.12 · `tree_light.glb` 75·2280·2.63×3.77×1.95 · `tree_light_2.glb` 40·1080·1.45×2.51×1.51 · `tree_spikes.glb` 80·2548·4.06×5.15×4.06 · `tree_spikes_2.glb` 60·1698·2.42×4.49×2.12 · `tree_spiral.glb` 54·1278·4.22×4.06×2.54 · `tree_spiral_2.glb` 61·1490·3.80×6.19×2.21 · `tree_spiral_3.glb` 35·748·2.36×4.50×2.23 · `tree_swirl.glb` 72·2010·4.61×7.35×1.68 · `tree_swirl_2.glb` 42·1112·3.07×5.15×1.15

</details>

**`props/camp/`** — 80 files, 1.8 MB. Kenney Survival Kit (tents, bedrolls, campfire, boxes, barrels, chest (animated open/close), workbenches, tools, fences, metal panels, rocks, trees) — hub camp, Flight 19 camp, Roman tents.

<details><summary>files (KB · tris · x×y×z m)</summary>

`barrel-open.glb` 37·380·0.24×0.34×0.24 · `barrel.glb` 40·412·0.24×0.34×0.24 · `bedroll-frame.glb` 16·100·0.28×0.15×0.60 · `bedroll-packed.glb` 20·124·0.26×0.09×0.08 · `bedroll.glb` 20·144·0.32×0.12×0.60 · `bottle-large.glb` 17·96·0.08×0.14×0.08 · `bottle.glb` 17·96·0.06×0.15×0.06 · `box-large-open.glb` 23·156·0.26×0.31×0.50 · `box-large.glb` 20·124·0.26×0.25×0.50 · `box-open.glb` 23·156·0.26×0.31×0.26 · `box.glb` 20·124·0.26×0.25×0.26 · `bucket.glb` 14·68·0.14×0.19×0.14 · `campfire-fishing-stand.glb` 16·100·0.40×0.28×0.26 · `campfire-pit.glb` 32·305·0.28×0.11×0.26 · `campfire-stand.glb` 15·76·0.42×0.28×0.12 · `chest.glb` 40·322·0.26×0.26×0.27 · `fence-doorway.glb` 19·108·0.50×0.52×0.05 · `fence-fortified.glb` 20·120·0.50×0.52×0.05 · `fence.glb` 13·48·0.50×0.52×0.04 · `fish-large.glb` 37·233·0.30×0.16×0.10 · `fish.glb` 37·233·0.20×0.11×0.06 · `floor-hole.glb` 23·144·0.50×0.07×0.50 · `floor-old.glb` 16·84·0.50×0.05×0.50 · `floor.glb` 16·84·0.50×0.05×0.50 · `grass-large.glb` 25·144·0.48×0.14×0.48 · `grass.glb` 12·36·0.24×0.14×0.26 · `metal-panel-narrow.glb` 20·152·0.26×0.50×0.06 · `metal-panel-screws-half.glb` 34·320·0.50×0.25×0.07 · `metal-panel-screws-narrow.glb` 24·192·0.26×0.50×0.07 · `metal-panel-screws.glb` 34·320·0.50×0.50×0.07 · `metal-panel.glb` 30·280·0.50×0.50×0.06 · `patch-grass-large.glb` 10·33·1.40×0.00×1.20 · `patch-grass.glb` 10·33·1.20×0.00×1.20 · `resource-planks.glb` 15·72·0.38×0.09×0.62 · `resource-stone-large.glb` 19·132·0.38×0.16×0.34 · `resource-stone.glb` 12·44·0.16×0.11×0.14 · `resource-wood.glb` 14·64·0.20×0.06×0.08 · `rock-a.glb` 17·104·0.56×0.39×0.62 · `rock-b.glb` 21·156·0.84×0.42×0.72 · `rock-c.glb` 18·120·0.78×0.51×0.57 · `rock-flat-grass.glb` 70·758·1.79×0.23×1.45 · `rock-flat.glb` 31·274·1.79×0.19×1.45 · `rock-sand-a.glb` 16·92·0.56×0.39×0.48 · `rock-sand-b.glb` 24·180·0.80×0.45×0.79 · `rock-sand-c.glb` 20·144·0.78×0.51×0.57 · `signpost-single.glb` 11·28·0.21×0.46×0.04 · `signpost.glb` 12·44·0.21×0.46×0.04 · `structure-canvas.glb` 18·96·0.50×0.50×0.50 · `structure-floor.glb` 25·164·0.50×0.55×0.50 · `structure-metal-doorway.glb` 24·160·0.54×0.52×0.09 · `structure-metal-floor.glb` 39·352·0.50×0.51×0.50 · `structure-metal-roof.glb` 46·456·0.54×0.50×0.56 · `structure-metal-wall.glb` 16·92·0.54×0.50×0.09 · `structure-metal.glb` 25·184·0.54×0.50×0.54 · `structure-roof.glb` 27·188·0.53×0.66×0.56 · `structure.glb` 16·80·0.50×0.50×0.50 · `tent-canvas-half.glb` 22·136·0.56×0.49×0.57 · `tent-canvas.glb` 23·148·0.56×0.49×0.57 · `tent.glb` 20·124·0.56×0.49×0.57 · `tool-axe-upgraded.glb` 19·140·0.14×0.26×0.04 · `tool-axe.glb` 15·84·0.11×0.26×0.04 · `tool-hammer-upgraded.glb` 15·80·0.12×0.18×0.06 · `tool-hammer.glb` 13·52·0.08×0.15×0.04 · `tool-hoe-upgraded.glb` 17·106·0.09×0.24×0.10 · `tool-hoe.glb` 13·58·0.09×0.24×0.08 · `tool-pickaxe-upgraded.glb` 17·110·0.18×0.24×0.04 · `tool-pickaxe.glb` 14·74·0.18×0.24×0.04 · `tool-shovel-upgraded.glb` 23·176·0.10×0.29×0.05 · `tool-shovel.glb` 18·124·0.08×0.29×0.04 · `tree-autumn-tall.glb` 26·198·0.55×1.71×0.52 · `tree-autumn-trunk.glb` 13·52·0.20×0.26×0.20 · `tree-autumn.glb` 26·198·0.55×1.41×0.52 · `tree-log-small.glb` 15·88·0.24×0.28×0.64 · `tree-log.glb` 15·88·0.25×0.28×1.00 · `tree-tall.glb` 31·254·0.55×1.71×0.52 · `tree-trunk.glb` 13·52·0.20×0.26×0.20 · `tree.glb` 28·226·0.55×1.41×0.52 · `workbench-anvil.glb` 35·298·0.32×0.34×0.30 · `workbench-grind.glb` 30·232·0.26×0.28×0.32 · `workbench.glb` 31·236·0.33×0.29×0.30

</details>

**`props/fort/`** — 12 files, 0.2 MB. Quaternius modular medieval walls/towers/banner/target dummy — Roman palisade, Roanoke stockade.

<details><summary>files (KB · tris · x×y×z m)</summary>

`banner.glb` 5·56·0.70×0.65×0.06 · `bridge.glb` 26·486·0.88×1.19×0.92 · `dummy.glb` 7·104·0.44×1.15×0.32 · `tallwall.glb` 6·108·1.52×2.35×0.42 · `target.glb` 11·156·0.52×0.72×0.15 · `targetwitharrows.glb` 20·352·0.52×0.72×0.42 · `tower.glb` 38·716·1.12×4.21×1.12 · `tunnel.glb` 5·84·0.90×0.99×0.97 · `wall.glb` 6·108·1.54×1.54×0.56 · `wallentrance.glb` 8·156·1.54×1.55×0.56 · `watchtower.glb` 19·348·1.50×3.08×1.50 · `watchtowerwroof.glb` 23·416·1.50×3.83×1.50

</details>

**`props/nature/`** — 38 files, 1.9 MB. Quaternius Ultimate Nature (common/pine/palm/willow/birch trees incl. dead ones, bushes, cacti, grass, plants, rocks, stump, log).

<details><summary>files (KB · tris · x×y×z m)</summary>

`birchtree_1.glb` 95·1704·1.70×3.58×2.48 · `birchtree_dead_2.glb` 72·1311·0.68×2.63×0.88 · `bush_1.glb` 20·364·1.32×1.25×1.70 · `bush_2.glb` 15·266·1.34×1.11×1.32 · `bushberries_1.glb` 49·891·1.39×1.27×1.72 · `cactus_1.glb` 29·434·0.55×1.01×0.56 · `cactus_2.glb` 39·720·0.70×1.70×1.05 · `cactus_4.glb` 62·1152·0.11×1.37×0.92 · `commontree_1.glb` 154·2888·1.89×2.48×2.77 · `commontree_2.glb` 158·2950·1.66×3.12×2.54 · `commontree_3.glb` 87·1584·1.27×3.45×1.56 · `commontree_dead_1.glb` 126·2360·1.05×2.22×2.12 · `commontree_dead_3.glb` 51·944·0.64×3.00×0.81 · `flowers.glb` 25·408·0.49×0.83×0.61 · `grass.glb` 12·192·0.38×1.02×0.32 · `grass_2.glb` 12·192·0.32×1.21×0.44 · `palmtree_1.glb` 98·1772·2.88×4.47×2.60 · `palmtree_2.glb` 69·1232·2.32×2.91×3.18 · `palmtree_3.glb` 86·1496·2.88×3.92×2.51 · `pinetree_1.glb` 103·1911·1.96×2.70×1.81 · `pinetree_3.glb` 128·2383·2.17×3.31×1.95 · `plant_1.glb` 17·295·1.20×0.51×0.94 · `plant_3.glb` 34·600·1.09×0.94×0.97 · `plant_5.glb` 36·620·1.74×1.38×1.72 · `rock_1.glb` 5·70·0.48×0.88×0.47 · `rock_2.glb` 5·80·0.56×0.64×0.57 · `rock_3.glb` 5·72·0.74×0.67×0.80 · `rock_4.glb` 8·128·0.74×0.78×1.26 · `rock_5.glb` 6·90·0.66×0.65×0.91 · `rock_6.glb` 7·116·0.91×0.70×1.15 · `rock_7.glb` 6·94·0.87×0.85×1.10 · `rock_moss_1.glb` 6·70·0.48×0.95×0.46 · `rock_moss_4.glb` 9·128·0.74×0.78×1.26 · `treestump.glb` 16·232·1.36×0.63×1.03 · `willow_1.glb` 106·1946·1.45×2.84×2.55 · `willow_dead_1.glb` 62·1128·0.50×2.69×1.81 · `willow_dead_2.glb` 99·1860·1.17×2.83×2.40 · `woodlog.glb` 28·464·0.63×0.75×2.67

</details>

**`props/pickups/`** — 25 files, 1.7 MB. loot and interactables: coin, key, heart, star, bomb, lever, ladder, chest (animated `Chest_Open`/`Chest_Close`), gems, cannon, space-kit pickups (crate, health, jar, key card, sphere, thunder, bullets), `med_*` barrel/chests/crates/coin stack.

<details><summary>files (KB · tris · x×y×z m)</summary>

`bomb.glb` 13·166·0.83×0.74×0.66 · `bullets_pickup.glb` 31·624·0.82×0.84×0.28 · `cannon.glb` 56·1708·3.38×3.68×3.32 · `chest.glb` 389·7942·2.14×1.81×1.88 · `coin.glb` 13·206·0.74×0.78×0.24 · `gem_blue.glb` 4·44·0.98×2.10×0.70 · `gem_green.glb` 4·62·1.50×1.51×1.50 · `heart_full.glb` 13·160·0.98×0.81×0.58 · `key.glb` 34·672·1.02×0.46×0.06 · `ladder_medium.glb` 20·356·0.64×4.49×0.18 · `lever.glb` 8·108·0.84×1.19×0.26 · `med_barrel.glb` 52·404·1.00×1.00×1.00 · `med_chest.glb` 74·828·1.47×0.85×0.94 · `med_chest_open.glb` 116·1588·1.46×1.37×1.49 · `med_coin_stack.glb` 448·6344·0.24×0.30×0.23 · `med_crate_long.glb` 98·960·1.53×0.81×0.74 · `med_crate_open.glb` 56·468·1.64×1.25×1.62 · `med_crate_small.glb` 96·932·1.05×0.63×0.74 · `pickup_crate.glb` 73·1348·0.88×0.86×0.90 · `pickup_health.glb` 41·684·0.96×1.01×0.44 · `pickup_jar.glb` 20·308·0.70×1.02×0.70 · `pickup_key_card.glb` 18·256·1.04×0.67×0.09 · `pickup_sphere.glb` 72·1824·0.88×0.88×0.88 · `pickup_thunder.glb` 15·228·0.98×0.86×0.88 · `star.glb` 6·90·0.86×0.81×0.34

</details>

**`props/rome/`** — 45 files, 4.2 MB. Roman camp/arena: `arena_*` = Kenney Mini Arena kit (1 m grid: columns, damaged column, walls, gate, stairs, banner, statue, trophy, weapon rack, spear, sword, floor); others = Quaternius Fantasy RTS buildings (temples with columns, barracks, storage, market, town centre, tower house, mine, mountains, rocks, crates, logs).

<details><summary>files (KB · tris · x×y×z m)</summary>

`archery_firstage_level2.glb` 313·4496·1.65×1.50×1.00 · `arena_banner.glb` 30·228·0.60×1.02×0.23 · `arena_block.glb` 11·12·1.00×0.50×1.00 · `arena_border-corner.glb` 19·122·0.80×0.40×0.80 · `arena_border-straight.glb` 15·60·1.00×0.40×0.60 · `arena_bricks.glb` 21·120·0.78×0.41×0.84 · `arena_column-damaged.glb` 22·148·0.60×0.72×0.60 · `arena_column.glb` 25·168·0.60×1.00×0.60 · `arena_floor-detail.glb` 14·50·1.00×0.07×1.00 · `arena_floor.glb` 10·2·1.00×0.00×1.00 · `arena_stairs-corner-inner.glb` 16·72·1.00×0.50×1.00 · `arena_stairs-corner.glb` 17·84·1.00×0.50×1.00 · `arena_stairs.glb` 13·44·1.00×0.50×1.00 · `arena_statue.glb` 58·549·0.70×1.34×0.70 · `arena_tree.glb` 41·330·0.66×1.92×0.66 · `arena_trophy.glb` 31·244·0.56×0.48×0.46 · `arena_wall-corner.glb` 30·226·0.80×1.00×0.80 · `arena_wall-gate.glb` 38·322·1.00×1.00×0.60 · `arena_wall.glb` 24·174·1.00×1.00×0.60 · `arena_weapon-rack.glb` 27·212·0.72×0.47×0.30 · `arena_weapon-spear.glb` 15·58·0.14×0.70×0.12 · `arena_weapon-sword.glb` 17·80·0.20×0.50×0.06 · `barracks_firstage_level1.glb` 77·1466·1.00×0.72×1.08 · `barracks_firstage_level2.glb` 134·2632·1.78×0.90×1.56 · `barracks_firstage_level3.glb` 267·3976·2.34×1.47×1.56 · `barracks_secondage_level1.glb` 221·3104·1.00×0.90×1.41 · `crate_stack1.glb` 27·504·0.12×0.16×0.12 · `houses_firstage_1_level1.glb` 23·404·0.86×0.77×0.76 · `houses_firstage_2_level2.glb` 57·1048·1.46×0.77×1.18 · `houses_firstage_3_level3.glb` 90·1734·1.33×0.57×1.43 · `logs.glb` 27·940·1.16×0.25×0.84 · `market_firstage_level1.glb` 139·3896·1.62×0.56×1.21 · `mine.glb` 138·2294·1.29×1.17×1.36 · `mountain_group_1.glb` 150·2008·4.59×2.49×3.85 · `mountain_single.glb` 16·194·1.50×1.37×1.12 · `mountainlarge_single.glb` 46·628·1.08×1.91×1.10 · `resource_gold_1.glb` 48·988·0.74×0.42×0.76 · `rock_group.glb` 39·868·1.31×0.12×1.55 · `storage_firstage_level1.glb` 195·4088·1.42×0.76×1.47 · `temple_firstage_level1.glb` 271·4828·1.82×1.81×1.82 · `temple_firstage_level2.glb` 332·5908·1.82×3.08×1.82 · `temple_firstage_level3.glb` 619·11076·1.82×3.08×1.82 · `temple_secondage_level3.glb` 285·5412·2.20×4.33×2.20 · `towerhouse_firstage.glb` 117·1848·1.38×1.47×1.18 · `towncenter_firstage_level2.glb` 155·3334·1.26×1.08×1.24

</details>

**`props/scifi/`** — 39 files, 2.4 MB. Quaternius Modular Sci-Fi (walls, columns, doors, floor tiles, pods, teleporters, statue, computers, crates, vessels, pipes) + `cy_*` Cyberpunk kit (turrets, lootbox, pickups, antenna) — alien wreck / ship interior.

<details><summary>files (KB · tris · x×y×z m)</summary>

`column_1.glb` 5·60·0.68×4.46×0.68 · `column_2.glb` 11·188·0.68×4.46×0.68 · `column_3.glb` 41·758·0.68×4.46×0.68 · `column_slim.glb` 15·396·0.63×4.46×0.70 · `cy_antenna_1.glb` 6·88·0.40×1.65×0.06 · `cy_collectible_gear.glb` 15·440·0.36×0.40×0.32 · `cy_lootbox.glb` 47·940·0.60×0.51×0.61 · `cy_pickup_health.glb` 36·752·0.24×0.24×0.24 · `cy_pickup_tank.glb` 27·654·0.20×0.26×0.20 · `cy_turret_cannon.glb` 72·1318·1.16×0.65×1.12 · `cy_turret_gun.glb` 67·1182·1.16×0.59×1.17 · `details_pipes_long.glb` 26·498·0.52×1.58×0.09 · `details_vent_4.glb` 34·630·0.24×0.38×0.09 · `door_double.glb` 99·1992·2.66×2.79×0.45 · `door_single.glb` 66·1399·1.68×2.79×0.45 · `floortile_basic.glb` 20·388·2.00×0.09×2.00 · `floortile_basic2.glb` 32·570·2.00×0.10×2.00 · `pipes.glb` 14·356·3.51×0.37×0.13 · `props_base.glb` 31·556·2.40×0.32×2.40 · `props_capsule.glb` 71·1260·0.86×1.62×0.86 · `props_chest.glb` 259·5024·1.28×0.92×0.81 · `props_computer.glb` 41·624·0.58×2.08×0.64 · `props_computersmall.glb` 41·624·0.76×1.53×0.45 · `props_containerfull.glb` 252·4930·1.20×0.58×0.76 · `props_crate.glb` 143·2688·0.80×0.80×0.80 · `props_cratelong.glb` 157·3120·1.23×0.77×0.77 · `props_laser.glb` 85·1568·3.84×1.29×1.47 · `props_pod.glb` 121·2246·1.80×3.61×1.81 · `props_statue.glb` 62·1128·1.18×2.61×1.47 · `props_teleporter_1.glb` 39·688·1.20×0.90×1.20 · `props_teleporter_2.glb` 52·960·1.20×1.34×1.20 · `props_vessel.glb` 21·332·0.28×0.77×0.28 · `props_vessel_tall.glb` 20·316·0.28×1.02×0.28 · `staircase.glb` 20·312·3.78×1.45×3.11 · `wall_1.glb` 63·1088·4.00×4.43×0.55 · `wall_2.glb` 99·2106·4.00×4.43×0.54 · `wall_3.glb` 63·1148·4.00×4.43×0.53 · `wall_4.glb` 73·1356·4.00×4.43×0.58 · `wall_5.glb` 71·1414·4.00×4.43×0.53

</details>

**`props/village/`** — 27 files, 5.1 MB. Quaternius Medieval Village (houses, inn, mill, blacksmith, stable, well, market stands, cart, barrels, bonfire lit/unlit, fences) — Roanoke town.

<details><summary>files (KB · tris · x×y×z m)</summary>

`bag.glb` 7·304·0.16×0.06×0.11 · `bags.glb` 20·912·0.27×0.11×0.24 · `barrel.glb` 51·1312·0.16×0.21×0.16 · `bell_tower.glb` 711·11799·1.94×4.76×2.23 · `bench_1.glb` 21·376·0.66×0.31×0.24 · `blacksmith.glb` 655·7659·3.89×3.00×3.29 · `bonfire.glb` 29·602·0.40×0.11×0.36 · `bonfire_lit.glb` 48·1162·0.40×0.35×0.36 · `cart.glb` 106·2659·0.46×0.80×0.92 · `cauldron.glb` 45·1238·0.36×0.25×0.30 · `crate.glb` 34·784·0.16×0.16×0.16 · `fence.glb` 12·208·0.79×0.32×0.02 · `gazebo.glb` 50·698·1.03×1.35×1.26 · `hay.glb` 26·488·0.12×0.18×0.12 · `house_1.glb` 400·5758·2.14×3.39×2.66 · `house_2.glb` 497·7162·2.22×3.25×3.42 · `house_3.glb` 252·4668·1.94×2.09×2.13 · `house_4.glb` 200·3024·1.94×1.07×2.13 · `inn.glb` 457·7756·4.03×3.50×4.02 · `marketstand_1.glb` 83·1548·0.96×1.04×1.19 · `marketstand_2.glb` 62·1132·0.52×1.04×1.16 · `mill.glb` 562·8126·3.39×4.80×2.73 · `package_1.glb` 14·420·0.28×0.13×0.18 · `sawmill.glb` 302·4335·4.40×2.86×3.28 · `smoke.glb` 23·1216·0.44×1.07×0.27 · `stable.glb` 434·6246·4.70×2.49×3.33 · `well.glb` 107·1870·0.67×1.25×1.01

</details>

**`props/weapons/`** — 19 files, 1.2 MB. Quaternius medieval weapons (swords, spear, shields, bow, arrow, axe, dagger, hammer) and `gun_*` sci-fi guns (pistol, AR, SMG, sniper, grenade).

<details><summary>files (KB · tris · x×y×z m)</summary>

`arrow.glb` 16·224·0.28×0.24×2.73 · `axe.glb` 62·1130·1.17×5.26×0.24 · `bow_wooden.glb` 41·728·1.46×5.44×0.24 · `dagger.glb` 42·726·0.55×2.61×0.20 · `gun_ar_1.glb` 96·3004·1.90×0.56×0.14 · `gun_grenade.glb` 31·884·0.18×0.31×0.14 · `gun_pistol_1.glb` 69·2348·0.94×0.56×0.18 · `gun_smg_1.glb` 81·2702·1.41×0.79×0.16 · `gun_sniper_1.glb` 122·4257·2.22×0.52×0.10 · `hammer_small.glb` 80·1474·1.49×4.33×0.80 · `shield_celtic_golden.glb` 46·832·2.10×4.28×1.42 · `shield_heater.glb` 95·1948·2.00×2.56×0.59 · `shield_round.glb` 59·1056·2.00×2.00×0.60 · `shield_round_2.glb` 67·1204·2.00×2.00×0.60 · `spear.glb` 68·1202·0.53×9.72×0.32 · `sword.glb` 47·872·1.14×5.45×0.26 · `sword_2.glb` 52·942·1.22×5.36×0.32 · `sword_big.glb` 49·830·1.02×6.44×0.24 · `sword_golden.glb` 56·1006·1.22×5.97×0.24

</details>

Kenney kit pieces are built on a 1-unit grid and are small (a tent is ~0.5 m): scale ×3–4 against the 1.85 m humans. Their shared `colormap` palette texture is embedded in each GLB.

## Textures (`textures/`)

`ground/<name>_diff.jpg` (1024², sRGB), `_nor.jpg` (1024², OpenGL normal), `_rough.jpg` (512², linear). All tile seamlessly (Poly Haven).

| Set | Use |
|---|---|
| `ground/sand_01_*` | hub landing site / Gulf beach |
| `ground/coast_sand_01_*` | beach, crash sites |
| `ground/dry_ground_01_*` | Rome: cracked dust |
| `ground/cracked_red_ground_*` | Rome arena floor / red desert |
| `ground/leafy_grass_*` | Roanoke town green |
| `ground/forest_ground_04_*` | Roanoke woods (fog) |
| `ground/rock_ground_*` | rocky paths |
| `ground/gray_rocks_*` | cliffs, boulders |
| `ground/rocky_terrain_02_*` | mountain terrain |
| `ground/moon_01_*` | alien plain (grey regolith) |
| `ground/moon_dusted_03_*` | alien dust |
| `ground/metal_plate_*` | ship hull / floor |
| `ground/metal_plate_02_*` | ship interior, workshop |
| `ground/rusty_metal_02_*` | wreck hull, Avenger wreckage |
| `ground/green_metal_rust_*` | WWII painted metal |
| `ground/alien_teal_*` | alien ground (hue-shifted `rock_ground`; `_diff` + `_nor` only — pair with emissive tint) |
| `ground/alien_violet_*` | alien ground variant (hue-shifted `rocky_terrain_02`; `_diff` + `_nor`) |

`sky/sky_*.jpg` — 2048×1024 equirectangular skies, tone-mapped to LDR from Poly Haven "pure sky" HDRIs (lower hemisphere is a soft blur; use as `scene.background` with `EquirectangularReflectionMapping`, hide the horizon with fog). `belfast_sunset` and `qwantani_dusk_2` (dawn launch / hub), `syferfontein_0d_clear` (low sun, Rome), `kloofendal_48d_partly_cloudy` and `sunflowers` (day, Flight 19), `kloofendal_overcast`, `overcast_soil`, `mud_road` (Roanoke fog), `autumn_field`, `kloppenheim_02`. **No night/alien/starfield sky is included — generate starfields, the alien sky and the black hole procedurally.**

## Audio (`audio/`)

All `.m4a` (AAC-LC; everything made in this pass is 44.1 kHz stereo, the Kenney and gunshot files are as they were) — plays in Safari, Chrome and Firefox. **No speech anywhere.** 25.9 MB in 260 files.

**What changed in the audio pass (Dec 2026).** The music, the film beds, the ambience loops and the key effects are no longer synthesised: they are composed music and recorded / designed sound from CC0 sources (FreePD.com music via the SoundSafari CC0 mirror; OpenGameArt CC0 effects via the zuujis-cc0 mirrors; individually-CC0 field recordings from Freesound, taken as 5-second clips from the ESC-50 dataset repository; Soundza SoundKit CC0 design elements). Every file kept its old name and path, so no code changed. Sources and licences per file: `CREDITS.md`. The synthesised originals are gone from the folder (a backup sits in the build scratch directory only).

- **Levels:** music −16 LUFS integrated; foreground effects and the loud film beds about −14 LUFS; background ambiences −19 to −24 LUFS (matching the levels the old files were mixed at, so the in-game balance holds); one-shots are peak-normalised. True peak ≤ −1 dBTP everywhere.
- **Loops are seamless:** each loop is a whole number of AAC frames (no decoder padding). The encoder was fed the loop several times end to end, and the file keeps one pass of packets with the last packet repeated as the hidden first ("priming") packet, so the decoded audio is exactly what a decoder produces going round the loop for ever: the wrap is an ordinary overlap-add, not an edge. Checked in headless Chromium with `decodeAudioData`: every loop decodes to its exact length and the wrap point is no rougher than the rest of the file. Music loops are cut where the piece repeats itself (found by self-similarity search, cut on a beat); where a piece never repeats, the wrap is a 4–5 s crossfade at a quiet phrase gap.
- **Chosen without ears.** Tracks were picked from titles, tags and objective measurements (tempo, onset density, pulse strength, key estimate, loudness range, spectrum), not by listening. Runners-up are listed so a human can swap after a listen: put the replacement at the same file name.

### Film beds — `audio/cinematic/`

One bed per clip, cut to the clip length in `video/timeline.json` (the `audio` field of clips 01–04, 07 and now 08–13 points here). All built from recordings.

| File | Length | LUFS | What |
|---|---|---|---|
| `cine_01_pad.m4a` | 8.000 s | -23.0 | clip 01 bed (8.0 s): quiet dawn wind + venting hiss |
| `cine_02_crowd.m4a` | 7.000 s | -15.0 | clip 02 bed (7.0 s): beach crowd cheering, swelling |
| `cine_03_ignition.m4a` | 8.000 s | -16.4 | clip 03 (8.0 s): quiet pad air and tremble → thump at 1.5 s → full roar by 2.75 s |
| `cine_04_liftoff.m4a` | 9.000 s | -13.0 | clip 04 (9.0 s): roar from frame 0, main-ignition thump at 1.5 s, enormous sustained roar, HARD CUT to silence at exactly 9.0 s |
| `cine_07_blackhole.m4a` | 4.375 s | -15.2 | clip 07 (4.375 s): rising drone and rumble, risers peaking into the flash, cut at the clip end |
| `cine_08.m4a` | 8.000 s | -17.2 | clip 08 (8.0 s): flash impact decaying (flash ends 1.2 s) into a quiet ship-engine hum |
| `cine_09.m4a` | 8.000 s | -13.6 | clip 09 (8.0 s): re-entry roar with irregular buffeting and thuds, wind tearing past |
| `cine_10.m4a` | 8.000 s | -17.0 | clip 10 (8.0 s): descent burn, engine roar a little way off and building, high wind |
| `cine_11.m4a` | 10.000 s | -16.3 | clip 11 (10.0 s): engine burn → heavy metallic catch thud at 5.6 s as the burn dies → quiet settling → the other rocket ignites at 9.0 s |
| `cine_12.m4a` | 8.000 s | -15.4 | clip 12 (8.0 s): ignition thump at 1.5 s, liftoff at 3.5 s, a huge roar peaking as it passes close at 5.5 s, gone by 7.5 s |
| `cine_13.m4a` | 9.985 s | -24.1 | clip 13 (10.0 s, seamless): quiet dawn wind with the last far-off rumble |
| `cine_white_flash.m4a` | 5.500 s | -15.1 | white-out tail (5.5 s): impact, sub drop and shimmer decaying to silence |

- `cine_03_ignition` and `cine_04_liftoff` are one continuous 17-second roar split at the cut and levelled together, so the sound carries straight across; 04 ends at full level and the file stops dead at 9.000 s.
- The rocket roar is a layered design, because **no CC0 recording of a real rocket launch was reachable**: two designed engine rumbles ("Rocket Engine", "Starship Take Off"), rolling-thunder recordings (the crackle), a jet fly-by recording, a wind roar and a broadband noise roar, with ignition thumps from explosion and sub-boom sounds. **No owl recording was found either**: the Roanoke night loop is crickets and wind only.
- `src/ending.js` currently clears `clip.audio` for 08–13 and plays its own beds; delete that line (or use these files as its beds) to hear them. `cine_13` is seamless and can loop under the credits.

### Music (seamless loops) — `audio/music/`

Composed, performed tracks from FreePD.com (all CC0), taken from the mirror `SoundSafari/CC0-1.0-Music` (`freepd.com/<Title>.mp3`). 128 kbps, −16 LUFS.

| File | Engine name | Length | Track — composer | Why it fits (measured) | Loop | Runners-up |
|---|---|---|---|---|---|---|
| `music_opening.m4a` | `opening` `title` `crawl` | 96.0 s | **Emotional Blockbuster 2** — Rafael Krux (CinematicWaves.com) | slow (≈72 bpm), wide dynamics (LRA 12 LU in the source), moderate onset density 2.4/s, major key (G) — a cinematic orchestral swell with room to grow under the crawl | source 3.1–99.1 s, 2.0 s crossfade | Novus Initium — Alexander Nakarada (slowest build measured: LRA 13, 1.7 onsets/s; **but his files are tagged CC BY 4.0**, so credit him if used) · Shining Stars (FreePD, untagged; quiet, gradual F-major build) |
| `music_hub.m4a` | `hub` | 87.1 s | **Wisdom in the Sun** — Kevin MacLeod | calm and sparse (1.4 onsets/s, almost no pulse), minor key (D), soft level — melancholy exploration bed | source 17.9–105.0 s, 0.5 s crossfade | Travelers Notebook (FreePD, untagged; C major, 1.5 onsets/s) · Cold Journey — Alexander Nakarada (60 bpm, melodic; tagged CC BY 4.0) |
| `music_mysterious.m4a` | `explore` `wonder` | 88.9 s | **Infinite Wonder** — Kevin MacLeod | no pulse (0.06), major key (A), gentle level — awe rather than threat | source 45.2–134.1 s, 2.0 s crossfade | Mysterious Lights — Bryan Teoh (very dark, 94 % of energy below 150 Hz: weak on small speakers) · Night Vigil — Kevin MacLeod |
| `music_fog.m4a` | `mystery` | 71.1 s | **Forest Night** — Phase Shift | sparse and unpulsed (pulse 0.13), minor key (D), LRA 8 — dark-ambient night piece for Roanoke | source 18.9–90.0 s, 2.0 s crossfade | Horror Suspense (FreePD, untagged; 1.4 onsets/s) · Hidden Truth — Rafael Krux (D minor underscore) |
| `music_tense.m4a` | `battle` | 64.0 s | **Rush** — FreePD.com (no artist tag in the file) | fastest and most percussive candidate: ≈152 bpm, 4.0 onsets/s, strong pulse (0.81), minor key (D) | source 22.2–86.2 s, 0.5 s crossfade | Dawn of the Apocalypse — Rafael Krux (144 bpm, A minor) · Beginning of Conflict — Rafael Krux (3.8 onsets/s, very steady) |
| `music_flight.m4a` | `flight` | 92.0 s | **Heroic Adventure** — FreePD.com (no artist tag in the file) | bright (spectral centroid 890 Hz, the brassiest of the set), major key (C), ≈117 bpm, LRA 10 — soaring and heroic | source 11.4–103.4 s, 2.0 s crossfade | Inventing Flight — Bryan Teoh (explicitly public-domain tagged; C major, slower 72 bpm) · Adventure — Rafael Krux |
| `music_triumphant.m4a` | `triumph` `ending` | 61.9 s | **Finally See The Light** — Bryan Teoh | major key (C), steady and full (LRA 1.4 in the source, pulse 0.72, ≈93 bpm) — an uplifting arrival | source 37.7–99.7 s, 0.5 s crossfade | Honor Bound — Bryan Teoh (louder, more martial) · Strength of the Titans — Kevin MacLeod (62 s brass piece; its tag says only "Royalty Free") |
| `music_credits.m4a` | `credits` | 67.2 s | **Hopeful** — Rafael Krux | major key (G), bouncy steady pulse (0.80) at ≈100 bpm, tagged Comedy — warm and a little playful | source 31.9–99.1 s, 0.5 s crossfade | Silly Boy — Rafael Krux · Slice of Life — Bryan Teoh |
| `music_rome.m4a` | NEW — suggest `rome` | 64.0 s | **Rulers of Our Lands** — Rafael Krux (CinematicWaves.com) | minor key (G), brass-bright centroid (570 Hz), firm pulse at ≈81 bpm (120 bpm bar grid), wide dynamics — martial and ancient | source 3.2–67.2 s, 2.0 s crossfade | The Britons — Kevin MacLeod (drums and pipes, G minor) · Ancient Rite — Kevin MacLeod (ritual drums; mostly low end) |
| `music_rome_arena.m4a` | NEW — suggest `arena` | 60.0 s | **Desert Conflict** — FreePD.com (no artist tag in the file) | minor key (A), ≈117–120 bpm, 3.0 onsets/s, bright percussion/brass — a dusty arena fight | source 49.6–109.6 s, 2.0 s crossfade | Battle Ready (FreePD; drum-heavy, 78 s) · Black Knight — Rafael Krux |
| `music_flight_dogfight.m4a` | NEW — suggest `dogfight` | 64.0 s | **Action Strike** — FreePD.com (no artist tag in the file) | minor key (G), ≈117–120 bpm, 3.7 onsets/s — driving action; it has a clean 64 s repeat (Behind Enemy Lines, the first choice by title, has no repeat to loop on) | source 58.2–122.2 s, 2.0 s crossfade | Behind Enemy Lines (FreePD, untagged) · Spec Ops (FreePD, untagged) |
| `music_roanoke_chase.m4a` | NEW — suggest `chase` | 56.0 s | **The Drama** — Rafael Krux | minor key (B), ≈117 bpm, 3.7 onsets/s, very steady — tense pursuit | source 24.3–80.3 s, 2.0 s crossfade | Beginning of Conflict — Rafael Krux · Cornfield Chase (FreePD, untagged) |
| `music_wreck.m4a` | NEW — suggest `wreck` | 68.1 s | **Alien Spaceship Atmosphere** — Kevin MacLeod | no pulse at all (0.04), minor key (F♯), very wide dynamics (LRA 16) — otherworldly | source 30.2–98.3 s, 0.5 s crossfade | Space Ambience — Alexander Nakarada (tagged CC BY 4.0) · Mysterious Lights — Bryan Teoh |
| `music_wreck_boss.m4a` | NEW — suggest `boss` | 56.0 s | **Epic Boss Battle** — FreePD.com (no artist tag in the file) | the densest master of the set (−9 LUFS in the source), relentless (LRA 3.8) — a boss fight | source 103.2–159.2 s, 2.0 s crossfade | Dawn of the Apocalypse — Rafael Krux · Release the Hybrids (FreePD, untagged) |
| `music_goodbye.m4a` | NEW — suggest `goodbye` | 65.8 s | **Go On Without Me** — Bryan Teoh | quiet (−19 LUFS in the source), minor key (C♯), barely pulsed (0.22) — bittersweet | source 0.0–65.8 s, 4.0 s crossfade | Eye of Forgiveness — Rafael Krux · Lovely Piano Song (FreePD, untagged; D major piano) |
| `music_suspense.m4a` | NEW — suggest `suspense` | 64.0 s | **Asking Questions** — Rafael Krux | the sparsest cue (1.1 onsets/s), minor key (C), slow — quiet tension without combat | source 27.1–91.0 s, 2.0 s crossfade | Hidden Truth — Rafael Krux · Horror Suspense (FreePD, untagged) |

**New files the engine does not map yet.** `src/game/models.js` maps only the eight original names. To use the per-region cues, either add them to that map, or register them from a region: `ctx.audio.register({ 'music:rome': 'assets/audio/music/music_rome.m4a' })` then `ctx.music('rome')`. Suggested names: `rome` → `music_rome`, `arena` → `music_rome_arena`, `dogfight` → `music_flight_dogfight`, `chase` → `music_roanoke_chase`, `wreck` → `music_wreck`, `boss` → `music_wreck_boss`, `goodbye` → `music_goodbye` (seat choice / leaving the lost behind), `suspense` → `music_suspense`.

One-shot stingers (not loops): `sting_triumph.m4a` (5.9 s brass fanfare, for a ship part recovered — play with `ctx.audio.play('assets/audio/music/sting_triumph.m4a', { bus: 'music' })`) and `sting_radio.m4a` (6.5 s chilling sting: a string riser into a low brass hit, a sub drop and an eerie air tail, for the mid-credits radio teaser). Runners-up for the fanfare: SoundKit "Success Fanfare", "Victory Fanfare Sting"; for the radio sting: SoundKit "Cinematic Braam" on its own.

Kenney jingles (1–3 s stingers, CC0): `k_jingles_hit00.m4a`, `k_jingles_hit01.m4a`, `k_jingles_hit02.m4a`, `k_jingles_hit03.m4a`, `k_jingles_hit04.m4a`, `k_jingles_hit05.m4a`, `k_jingles_hit06.m4a`, `k_jingles_hit07.m4a`, `k_jingles_hit08.m4a`, `k_jingles_hit09.m4a`, `k_jingles_hit10.m4a`, `k_jingles_hit11.m4a`, `k_jingles_hit12.m4a`, `k_jingles_hit13.m4a`, `k_jingles_hit14.m4a`, `k_jingles_hit15.m4a`, `k_jingles_hit16.m4a`, `k_jingles_steel00.m4a`, `k_jingles_steel01.m4a`, `k_jingles_steel02.m4a`, `k_jingles_steel03.m4a`, `k_jingles_steel04.m4a`, `k_jingles_steel05.m4a`, `k_jingles_steel06.m4a`, `k_jingles_steel07.m4a`, `k_jingles_steel08.m4a`, `k_jingles_steel09.m4a`, `k_jingles_steel10.m4a`, `k_jingles_steel11.m4a`, `k_jingles_steel12.m4a`, `k_jingles_steel13.m4a`, `k_jingles_steel14.m4a`, `k_jingles_steel15.m4a`, `k_jingles_steel16.m4a` — `k_jingles_steel*` suit discoveries, `k_jingles_hit*` suit hits/fails.

### Loops & ambience — `audio/ambient/`

Registered automatically as `amb:<name>` (file name without `_loop`). All seamless.

| File | Length | LUFS | What |
|---|---|---|---|
| `amb_alien_loop.m4a` | 17.51 s | -19.1 | alien wreck: two layered eerie atmosphere loops (tonal air + low drone), seamless |
| `amb_camp_loop.m4a` | 17.00 s | -21.1 | hub camp: light wind (two takes L/R) + low campfire crackle, seamless |
| `amb_night_loop.m4a` | 17.00 s | -21.1 | Roanoke night: field crickets + soft night wind, seamless (no owl recording found — see notes) |
| `amb_ship_loop.m4a` | 11.98 s | -19.0 | ship interior: computer-room hum and soft electronics, seamless |
| `crowd_cheer_loop.m4a` | 11.98 s | -14.9 | large cheering crowd: crowd roar + stadium applause + hall applause, seamless |
| `fire_loop.m4a` | 11.98 s | -24.1 | torch / campfire crackle (recording), seamless |
| `heartbeat_loop.m4a` | 1.11 s | -17.9 | low-health heartbeat (two beats, 1.13 s loop) |
| `propeller_idle_loop.m4a` | 7.69 s | -16.0 | radial aircraft engine idling (engine recording pitched down + faint prop), seamless |
| `propeller_loop.m4a` | 7.99 s | -14.1 | radial aircraft engine at cruise: propeller-plane recording + engine rumble, seamless |
| `radio_static_loop.m4a` | 7.99 s | -17.5 | radio static with crackle (recorded radio noise + static texture), seamless |
| `rocket_roar_loop.m4a` | 8.50 s | -13.1 | sustained full-band rocket roar with crackle, seamless |
| `rocket_rumble_loop.m4a` | 8.50 s | -15.9 | low engine rumble (the same roar, low-passed), seamless |
| `wind_dust_loop.m4a` | 17.00 s | -19.1 | gritty dry wind (steady wind in two takes L/R + bright airy hiss + low gusts from a storm recording), seamless |
| `wind_loop.m4a` | 18.99 s | -19.1 | strong storm wind (field recording, window at 92 s), seamless |

### Sound effects — `audio/sfx/`

Replaced with recordings (same names) or new:

| File | Length | What |
|---|---|---|
| `church_bell.m4a` | 3.39 s | NEW: one church-clock bell strike with its ring-out (recording) |
| `creature_growl.m4a` | 2.00 s | creature growl (deep monster roar + growl) |
| `explosion.m4a` | 3.20 s | explosion (three layered explosion sounds) |
| `footstep_metal.m4a` | 0.14 s | footstep on metal deck |
| `footstep_metal_2.m4a` | 0.17 s | footstep on metal deck (NEW variant) |
| `footstep_metal_3.m4a` | 0.14 s | footstep on metal deck (NEW variant) |
| `footstep_metal_4.m4a` | 0.23 s | footstep on metal deck (NEW variant) |
| `footstep_sand.m4a` | 0.44 s | footstep on sand |
| `footstep_sand_2.m4a` | 0.41 s | footstep on sand (NEW variant) |
| `footstep_sand_3.m4a` | 0.32 s | footstep on sand (NEW variant) |
| `footstep_sand_4.m4a` | 0.34 s | footstep on sand (NEW variant) |
| `footstep_sand_5.m4a` | 0.30 s | footstep on sand (NEW variant) |
| `footstep_sand_6.m4a` | 0.33 s | footstep on sand (NEW variant) |
| `footstep_wood_1.m4a` | 0.24 s | NEW: footstep on wooden boards |
| `footstep_wood_2.m4a` | 0.24 s | NEW: footstep on wooden boards |
| `footstep_wood_3.m4a` | 0.32 s | NEW: footstep on wooden boards |
| `hit_thud.m4a` | 0.45 s | body hit |
| `metal_clamp.m4a` | 3.20 s | NEW: heavy metallic clamp / catch thud (layered metal slam + hammer + low boom) |
| `propeller_start.m4a` | 3.50 s | aircraft engine start-up (the cruise recording run up from low revs) |
| `radio_blip.m4a` | 0.90 s | radio squelch burst |
| `shield_block.m4a` | 0.67 s | shield block impact |
| `swoosh.m4a` | 0.37 s | melee swing |
| `sword_clash_1.m4a` | 1.10 s | recorded blade-on-blade clash (sliced from a multi-hit recording) |
| `sword_clash_2.m4a` | 1.10 s | recorded blade-on-blade clash (sliced from a multi-hit recording) |
| `sword_clash_3.m4a` | 1.10 s | recorded blade-on-blade clash (sliced from a multi-hit recording) |
| `sword_clash_4.m4a` | 1.10 s | recorded blade-on-blade clash (sliced from a multi-hit recording) |
| `thunder_1.m4a` | 4.40 s | NEW: thunder clap (field recording) |
| `thunder_2.m4a` | 4.75 s | NEW: thunder clap (field recording) |
| `thunder_3.m4a` | 4.30 s | NEW: thunder clap (field recording) |
| `thunder_4.m4a` | 4.40 s | NEW: thunder clap (field recording) |

New variants are not mapped yet. Suggested additions to the sound map in `src/game/models.js`: `step: ['footstep_sand', 'footstep_sand_2', … 'footstep_sand_6']`, `step_metal: ['footstep_metal', 'footstep_metal_2', 'footstep_metal_3', 'footstep_metal_4']`, a new `step_wood: ['footstep_wood_1', 'footstep_wood_2', 'footstep_wood_3']` for the Roanoke boardwalks, `thunder: ['thunder_1' … 'thunder_4']`, `bell: ['church_bell']`, `clamp: ['metal_clamp']`.

Still synthesised (interface and robot sounds, deliberately left alone): `alien_zap`, `blip_low/mid/high/robot`, `error_buzz`, `fail_sting`, `hint_chirp`, `objective_complete`, `pickup`, `pickup_part`, `robot_beep_1–4`.

Kenney CC0 effects (prefix `k_rpg_` = RPG Audio, `k_ui_` = Interface Sounds, `k_scifi_` = Sci-Fi Sounds), grouped base name ×variants: `k_rpg_beltHandle`×1, `k_rpg_bookFlip`×1, `k_rpg_chop.m4a`×1, `k_rpg_cloth`×2, `k_rpg_creak`×2, `k_rpg_doorClose`×2, `k_rpg_doorOpen`×2, `k_rpg_drawKnife`×3, `k_rpg_dropLeather.m4a`×1, `k_rpg_footstep`×10, `k_rpg_handleCoins`×1, `k_rpg_handleCoins.m4a`×1, `k_rpg_knifeSlice`×1, `k_rpg_knifeSlice.m4a`×1, `k_rpg_metalClick.m4a`×1, `k_rpg_metalLatch.m4a`×1, `k_rpg_metalPot`×3, `k_scifi_computerNoise`×4, `k_scifi_doorClose`×3, `k_scifi_doorOpen`×3, `k_scifi_engineCircular`×5, `k_scifi_explosionCrunch`×5, `k_scifi_forceField`×5, `k_scifi_impactMetal`×5, `k_scifi_laserLarge`×5, `k_scifi_laserRetro`×5, `k_scifi_laserSmall`×5, `k_scifi_lowFrequency_explosion`×2, `k_scifi_slime`×2, `k_scifi_spaceEngine`×4, `k_scifi_spaceEngineLarge`×5, `k_scifi_spaceEngineLow`×5, `k_scifi_spaceEngineSmall`×5, `k_scifi_thrusterFire`×5, `k_ui_back`×1, `k_ui_bong`×1, `k_ui_click`×3, `k_ui_close`×1, `k_ui_confirmation`×2, `k_ui_drop`×1, `k_ui_error`×2, `k_ui_glitch`×2, `k_ui_maximize`×1, `k_ui_minimize`×1, `k_ui_open`×1, `k_ui_pluck`×1, `k_ui_question`×1, `k_ui_scroll`×1, `k_ui_select`×3, `k_ui_switch`×2, `k_ui_tick`×1, `k_ui_toggle`×1.

Suggested: footsteps `k_rpg_footstep00–09`; sword draw `k_rpg_drawKnife*`, slice `k_rpg_knifeSlice*`; doors `k_rpg_door*`/`k_scifi_door*`; UI `k_ui_click_*`, `k_ui_select_*`, `k_ui_confirmation_*`, `k_ui_back_001`, `k_ui_error_*`; lasers `k_scifi_laser*`; ship engines `k_scifi_spaceEngine*`, `k_scifi_thrusterFire_*`; force field `k_scifi_forceField_*`; impacts `k_scifi_impactMetal_*`, `k_scifi_explosionCrunch_*`.

Gunshots (CC0 recordings): `gunshot_blackpowder.m4a`, `gunshot_magnum.m4a`, `gunshot_pistol.m4a`, `gunshot_rifle.m4a` — pistol/rifle for the crew and Flight 19 sidearms, black powder for Roanoke muskets.

## Not found — build procedurally

- **Colonel Biscuit (chimp/monkey)**: no CC0 rigged primate exists on the reachable hosts. Suggest a short man/woman rig scaled ~0.6 with a procedural suit helmet, or build from primitives.
- **The hero ship** (steel rocket matching the film clips) and the launch tower: nothing comparable; model procedurally (lathe + fins) with `metal_plate` textures.
- **WWII TBM Avenger**: only WW1 biplanes found.
- **Period costumes**: no Roman legionary, 1590s colonist, WWII airman or 1930s aviator models as such — use the recolour/part-swap notes above plus small procedural accessories (crest, cap, goggles, ruff).
- **Night/alien skyboxes, starfield, black hole**: procedural.
- **Music**: all sixteen cues are now real composed tracks (FreePD, CC0), chosen by measurement, not by ear — see the Audio section for the runners-up. Nobody has listened yet: swap any that feel wrong.
- **A recording of a real rocket launch** and **owl calls**: no CC0 source reachable. The roar is layered from engine rumbles, thunder, a jet fly-by and wind; the Roanoke night loop has crickets and wind but no owls. Crowd, wind, thunder, fire, propeller, bell and footsteps are recordings now.


## Realistic pass (19 Dec) — what the game now uses

Full hand-over notes, measurements and rebuild scripts: `REAL-ASSETS.md`. Licences: `CREDITS.md` → "Realistic asset pass".
Every item below is optional at run time: if a file is missing or fails to load the game shows what it showed before.

**Cast — `models/cast_real/` (17 rigs + 4 clip libraries, meshopt + WebP, 14.6 MB).** Wired in `src/game/models.js` (`REAL_RIGS`, `real(...)`)
and by `real:` keys in `src/regions/rome/looks.js`, `src/regions/roanoke/cast.js`, `src/regions/flight19.js`.

| Rig | Family / clips | Used for |
|---|---|---|
| `vonderau` `slim` `dottie` `doc` | Rocketbox · `anim_rb_m` / `anim_rb_f` | the crew, everywhere (hub, regions, ending, portraits, player-two pick) |
| `earhart` `noonan` `fawcett` | Rocketbox | Amelia Earhart, Fred Noonan, Col. Fawcett · `noonan` also Master Vale, `fawcett` also Goodman Thorne (Roanoke) |
| `taylor` `airman_a` `airman_b` | Rocketbox | Lt. Taylor and the Flight 19 airmen (soft caps built in; yellow life vests added in code) |
| `marcus` `legionary_a` `legionary_b` | MakeHuman · `anim_mh_m` | Centurion Marcus, Drusus, Varro, Cassius, legionaries, sentries, shield-bearers, recruits, Ferox (dark tint) |
| `dare` `colonist_f` `colonist_m_a` `colonist_m_b` | MakeHuman · `anim_mh_f` / `anim_mh_m` | Eleanor Dare, Widow Lark · Goodwife Ashby, Goodwife Marsh · Fenn, Goodman Pell · the Reverend |

Not replaced (no realistic model exists): Colonel Biscuit, TALLY, the Echoes, wolves, deer, robots, wasps and every other creature.
Helmets, crests, shields, cloaks, hats, coifs, collars, glasses, caps, belts, bags and hand props are still built in code and hung
on the new skeletons (same bone names as before; see `ENGINE.md` → "Realistic pass").
Low quality loads the same rigs with 512² colour maps and no normal maps. `?cast=old` in the URL shows the low-poly cast.

**Skies — `textures/sky_real/` (equirectangular JPG, 4k for display, 1k fallback).** `src/engine/env.js` → `SKY_PRESETS[...].photo`.

| File | Preset | Where |
|---|---|---|
| `sky_hub_dusk` | `hub` | the hub and the ending's shore; ringed giant, moons, scar, stars and nebula are still drawn over it |
| `sky_flight19_highcloud` | `day` | Flight 19 (darkened for the storm look) |
| `sky_roanoke_overcast_night` | `fog` | Roanoke |
| `sky_wreck_bluehour` | `alien` | the City of Z, under the aurora |
| `sky_dawn_launch` | (override) | the ending's launch-day shot (`src/ending/earth.js`) |
| `starmap` | `space` | the `space` preset, and the picture behind the opening crawl (`src/game/opening.js`) |
| `sky_rome_golden` | — | **not used**: a flat haze; the procedural dusk with its burning cloud deck looks better in Rome |

`?sky=old` shows the procedural skies.

**Props — `models/props_real/`.** Placed where the party stands close: `stone_fire_pit`, `wine_barrel_01` ×2, `wooden_crate_02`,
`lantern_01` ×2 and `vintage_spacecraft_instrument` in the hub camp (the last three not on Low); `nasa_mercury_capsule` and the instrument
at Colonel Biscuit's crash site (Flight 19); `marble_bust_01` ×2 on plinths, `antique_ceramic_vase_01` and `wine_barrel_01` ×2 in the
Roman plaza (Low: busts only); `wooden_bucket_01`, `wine_barrel_01` ×2 and `wooden_lantern_01` at the Roanoke well (Low: no lantern).
The small, dense pieces do not cast shadows.
Not used yet: `nasa_mobile_launcher`, `tree_stump_01`, `dead_tree_trunk`, `rock_07`, `rock_09`, `moon_rock_02`.

**Voices — `audio/voice_samples/` (10 clips).** Settings → "Voices (experimental)", **off by default** (`src/game/voices.js`).
On: `narrator_crawl_1..3` with the three crawl paragraphs; `earhart`, `vonderau`, `slim`, `dottie`, `doc`, `tally` each on their one
matching line in the hub intro. Captions are always shown. `tally_plain.m4a` is an unused alternative take.
