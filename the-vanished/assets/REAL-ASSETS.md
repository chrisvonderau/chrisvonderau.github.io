# REAL-ASSETS.md — hand-over note for Phase B (integration)

> **Phase B is done (19 Dec).** The game now uses the cast, five of the seven skies, eleven of the props and (behind an off-by-default
> setting) the voice samples. What is wired where: `MANIFEST.md` → "Realistic pass". How the engine does it: `../ENGINE.md` → "Realistic pass".
> The notes below are unchanged and still describe the files themselves.

Phase A added realistic, rigged replacements for the cast, real skies, photoreal props and voice samples. **Nothing in `src/`,
`index.html`, `MANIFEST.md` or the manifest JS was touched, so the game does not use any of this yet.** Everything below was loaded
with the game's own vendored three.js (`GLTFLoader` + `MeshoptDecoder`) in headless Chrome and looked at; every cast GLB was posed
with Idle, Walk, Run, SwordAttack, PistolShoot, Roll and Death from its shared clip file.

Added: `models/cast_real/` (17 characters + 4 clip libraries), `textures/sky_real/` (7 skies ×2 sizes), `models/props_real/` (16 props),
`audio/voice_samples/` (10 clips), `models/cast_real/build/` (the scripts and per-character configs that made them; not needed at run time).

## 1. Cast (`assets/models/cast_real/`)

All: glTF binary, +Y up, **facing +Z**, feet at y≈0 (within 2 cm), T/A-pose, **no clips inside**, opaque materials except hair
(see quirks), textures WebP ≤1024² (`EXT_texture_webp`), geometry `EXT_meshopt_compression` (the engine's loader already sets
`MeshoptDecoder`). Fully clothed; on the MakeHuman characters the body mesh under the clothing has been deleted (only head, neck
and hands remain), so nothing can show through.

| File | Character id | Family → clips file | Height m | Tris | KB | Draw calls | Built from | Licence |
|---|---|---|---|---|---|---|---|---|
| `vonderau.glb` | Commander Vonderau | `rb_m` → `anim_rb_m.glb` | 1.81 | 7140 | 950 | 3 | Rocketbox Medical_Male_02 body + Male_Adult_03 head; suit recoloured white, orange stripes, navy trim; logos and "PARAMEDIC" text painted out | MIT |
| `slim.glb` | Buck "Slim" Dawson | `rb_m` → `anim_rb_m.glb` | 1.82 | 7156 | 923 | 3 | Rocketbox Medical_Male_02 body + Male_Adult_08 head; red stripes | MIT |
| `dottie.glb` | Dottie Okafor | `rb_f` → `anim_rb_f.glb` | 1.74 | 7680 | 867 | 3 | Rocketbox Medical_Female_03 body + Business_Female_01 head; yellow stripes | MIT |
| `doc.glb` | Dr. Lars Pembrook | `rb_m` → `anim_rb_m.glb` | 1.81 | 6896 | 383 | 2 | Rocketbox Medical_Male_02 body + Male_Adult_16 head (blond); teal stripes | MIT |
| `earhart.glb` | Amelia Earhart | `rb_f` → `anim_rb_f.glb` | 1.75 | 7888 | 369 | 2 | Rocketbox Female_Adult_04 body (leather jacket, khaki trousers, boots) + Female_Adult_13 head (short hair); hoop earrings and hair cards removed | MIT |
| `noonan.glb` | Fred Noonan | `rb_m` → `anim_rb_m.glb` | 1.82 | 7810 | 891 | 3 | Rocketbox Business_Male_03 (dark suit and tie), unmodified textures | MIT |
| `taylor.glb` | Lt. Charles Taylor | `rb_m` → `anim_rb_m.glb` | 1.83 | 7510 | 457 | 2 | Rocketbox Military_Male_05; camouflage flattened to plain khaki, flag/rank/name tapes painted out; soft cap is part of the head mesh | MIT |
| `airman_a.glb` | airman (variant A) | `rb_m` → `anim_rb_m.glb` | 1.81 | 8231 | 545 | 2 | Rocketbox Military_Male_02, same khaki treatment (has a webbing harness) | MIT |
| `airman_b.glb` | airman (variant B) | `rb_m` → `anim_rb_m.glb` | 1.82 | 7386 | 460 | 2 | Rocketbox Military_Male_06, same khaki treatment | MIT |
| `fawcett.glb` | Col. Percy Fawcett | `rb_m` → `anim_rb_m.glb` | 1.81 | 7836 | 991 | 3 | Rocketbox Male_Adult_05 (grey beard, khaki vest, olive shirt, brown trousers), unmodified textures | MIT |
| `marcus.glb` | Centurion Marcus | `mh_m` → `anim_mh_m.glb` | 1.85 | 13506 | 863 | 7 | MakeHuman male; viking mail tunic recoloured crimson + bracae + boots (Rehman Polanski, CC0) | CC0 |
| `legionary_a.glb` | legionary (variant A) | `mh_m` → `anim_mh_m.glb` | 1.79 | 13506 | 651 | 7 | as Marcus, younger face, darker red | CC0 |
| `legionary_b.glb` | legionary (variant B) | `mh_m` → `anim_mh_m.glb` | 1.82 | 13058 | 702 | 7 | as Marcus, bronze skin, different hair | CC0 |
| `dare.glb` | Eleanor Dare | `mh_f` → `anim_mh_f.glb` | 1.68 | 10962 | 796 | 6 | MakeHuman female; monk robe recoloured slate blue (Donitz, CC0), ankle boots (MRT, CC0), ponytail | CC0 |
| `colonist_f.glb` | colonist (female) | `mh_f` → `anim_mh_f.glb` | 1.65 | 10963 | 818 | 6 | as Dare, younger, russet robe | CC0 |
| `colonist_m_a.glb` | colonist (male A) | `mh_m` → `anim_mh_m.glb` | 1.77 | 13638 | 845 | 7 | MakeHuman male; knit jerkin + wool trousers recoloured dark (MRT, CC0), medieval boots (punkduck, CC BY 4.0) | CC0 + CC BY 4.0 (boots) |
| `colonist_m_b.glb` | colonist (male B, elder) | `mh_m` → `anim_mh_m.glb` | 1.74 | 9463 | 654 | 5 | MakeHuman old male; black robe (Donitz, CC0), medieval boots (punkduck, CC BY 4.0) | CC0 + CC BY 4.0 (boots) |

Suggested wiring (ids from `src/game/data.js`): `vonderau slim dottie doc earhart noonan taylor fawcett marcus dare` map one to one;
`airman` → `airman_a` / `airman_b` (and `taylor` as a third face); `legionary` → `legionary_a` / `legionary_b`;
`colonist` → `colonist_m_a`, `colonist_m_b`, `colonist_f`. **`biscuit` (the chimp), `tally`, `echo*` have no replacement** — keep the current ones.

### Clip libraries

| File | For | KB | Content |
|---|---|---|---|
| `anim_rb_m.glb` | family `rb_m` | 2537 | skeleton nodes + 54 clips, no mesh |
| `anim_rb_f.glb` | family `rb_f` | 2524 | skeleton nodes + 54 clips, no mesh |
| `anim_mh_m.glb` | family `mh_m` | 1781 | skeleton nodes + 54 clips, no mesh |
| `anim_mh_f.glb` | family `mh_f` | 1787 | skeleton nodes + 54 clips, no mesh |

- The 54 clip names are **exactly** the existing ones (`Idle Walk Run Sprint Roll Death PistolShoot SwordAttack SwordSlashA … ZombieWalk`),
  so `HUMAN_CLIPS`, `SWORD_CLIPS` and raw `visual.play('WakeUp')` keep working. They were re-retargeted from Quaternius Universal
  Animation Library 1+2 (CC0) onto these skeletons; durations match the current library.
- Tracks: one quaternion track per body bone (22 bones) and **one position track on the hips bone only**. Fingers and face are not animated.
- Bind by name exactly like today: `new THREE.AnimationMixer(char.scene).clipAction(THREE.AnimationClip.findByName(lib.animations,'Idle'))`.
  Load each library once and share it; clone characters with `SkeletonUtils.clone`.
- In place (hips x/z locked): `Walk Run Sprint CrouchWalk WalkFormal WalkCarry Push Roll ZombieWalk`. The rest keep their small hip motion.
- A character must use the library of its own family (rest poses differ). Men of one family share one library; so do women.

### Skeletons, attachment bones and offsets

Bone names as three.js exposes them (GLTFLoader replaces spaces with `_` and drops `:`):

| Use | Rocketbox family (`rb_*`) | MakeHuman family (`mh_*`) | Quaternius today |
|---|---|---|---|
| head (hats, glasses) | `Bip01_Head` | `mixamorigHead` | `Head` |
| right hand (weapons) | `Bip01_R_Hand` | `mixamorigRightHand` | `HandR` |
| left hand | `Bip01_L_Hand` | `mixamorigLeftHand` | `HandL` |
| left forearm (shields) | `Bip01_L_Forearm` | `mixamorigLeftForeArm` | `LowerArmL` |
| chest (patches, capes) | `Bip01_Spine2` | `mixamorigSpine2` | `Torso` |
| hips (belts) | `Bip01_Pelvis` | `mixamorigHips` | `Hips` |

**Two things will bite when attaching the existing procedural accessories (`flightCap`, `crest`, `brimHat`, `ballCap`, `glasses`, `toolBelt` …):**

1. **Rocketbox bones live in centimetres under a root node `rig` with scale 0.01** and a 90° turn. Anything parented to a Rocketbox
   bone is shrunk ×0.01 and rotated by the bone's rest orientation. Parent the accessory through a holder with `scale.setScalar(100)`
   and `quaternion = boneWorldQuaternion.invert()` taken once at rest (table below), or simply keep accessories in a group that
   copies the bone's world position and yaw each frame. MakeHuman head/hips bones are close to identity (scale 0.83–0.98).
2. **Do not move, rescale or reset the `rig` / armature node.** On Rocketbox the hips track is relative to `rig`, which sits at pelvis
   height; on MakeHuman the armature node carries the per-character stature scale. Position, rotate and scale the **loaded scene root**.
   Do not call `skeleton.pose()`: the Rocketbox eyelid bones are stored slightly lowered (relaxed eyes) and `pose()` snaps them wide open.

Rest-pose world data per character (metres, character at origin facing +Z). Hat offset above the head bone = `top − head.y`.

| id | head bone y | top of head y | right-hand bone (x, y, z) | hips y | bone world scale | head bone world quaternion (x,y,z,w) |
|---|---|---|---|---|---|---|
| vonderau | 1.587 | 1.806 | -0.59, 1.05, 0.08 | 0.895 | 0.01 | 0.536, 0.461, 0.536, 0.461 |
| slim | 1.587 | 1.825 | -0.59, 1.05, 0.08 | 0.895 | 0.01 | 0.536, 0.461, 0.536, 0.461 |
| dottie | 1.522 | 1.740 | -0.52, 1.06, 0.03 | 0.923 | 0.01 | 0.538, 0.459, 0.538, 0.459 |
| doc | 1.587 | 1.809 | -0.59, 1.05, 0.08 | 0.895 | 0.01 | 0.536, 0.461, 0.536, 0.461 |
| earhart | 1.522 | 1.742 | -0.52, 1.06, 0.03 | 0.923 | 0.01 | 0.538, 0.459, 0.538, 0.459 |
| noonan | 1.587 | 1.818 | -0.59, 1.05, 0.08 | 0.895 | 0.01 | 0.536, 0.461, 0.536, 0.461 |
| taylor | 1.587 | 1.825 | -0.59, 1.05, 0.08 | 0.895 | 0.01 | 0.536, 0.461, 0.536, 0.461 |
| airman_a | 1.587 | 1.808 | -0.59, 1.05, 0.08 | 0.895 | 0.01 | 0.536, 0.461, 0.536, 0.461 |
| airman_b | 1.587 | 1.815 | -0.59, 1.05, 0.08 | 0.895 | 0.01 | 0.536, 0.461, 0.536, 0.461 |
| fawcett | 1.587 | 1.812 | -0.59, 1.05, 0.08 | 0.895 | 0.01 | 0.536, 0.461, 0.536, 0.461 |
| marcus | 1.615 | 1.840 | -0.50, 1.14, 0.21 | 1.035 | 0.9752 | 0.012, 0.006, 0.006, 1 |
| legionary_a | 1.553 | 1.780 | -0.49, 1.09, 0.20 | 0.981 | 0.9241 | 0.013, 0.004, 0.004, 1 |
| legionary_b | 1.600 | 1.810 | -0.51, 1.12, 0.22 | 1.017 | 0.959 | 0.013, 0.006, 0.006, 1 |
| dare | 1.455 | 1.660 | -0.44, 1.00, 0.17 | 0.885 | 0.8341 | -0.017, 0.001, 0.001, 1 |
| colonist_f | 1.426 | 1.630 | -0.43, 0.99, 0.16 | 0.873 | 0.823 | -0.013, 0, 0, 1 |
| colonist_m_a | 1.542 | 1.760 | -0.48, 1.08, 0.20 | 0.981 | 0.9248 | 0.013, 0.006, 0.006, 1 |
| colonist_m_b | 1.528 | 1.730 | -0.47, 1.09, 0.19 | 0.978 | 0.9219 | 0.01, 0.006, 0.006, 1 |

### Materials and quirks

- Rocketbox characters: materials `<id>_body`, `<id>_head`, and on some `<id>_hair` / `<id>_hair.001` (hair cards: `alphaMode BLEND`,
  double sided, one small transparent draw call; if they sort badly against fog or particles set `transparent=false; alphaTest=0.3`).
  `doc`, `earhart`, `taylor`, `airman_*` have no hair cards (2 draw calls).
- MakeHuman characters: one mesh per garment, materials `<id>_<asset>` (`…_body`, `…_low-poly` = eyes, `…_eyebrow001` and hair = `MASK` 0.4).
  6–7 draw calls each, 9–14k triangles: fine for named characters, heavy for crowds — prefer the Rocketbox airmen for big groups.
- The engine's `tints` match by material name; the old names (`Skin`, `Blue`, `SciFi_Main` …) do not exist here. Accent colours are
  already painted into the textures (crew stripes: orange / red / yellow / teal). `headFrom` head-swapping does not apply.
- Skinned meshes under a 0.01-scale root: keep `frustumCulled=false` (as the verification page did) or recompute bounds after load.
- `height` in `data.js`: scale the scene root by `wanted / table height`. Slim is not modelled lanky (1.83 m); the engine's `height: 1.92` will stretch him.

### What is and is not there

- Done as asked: Commander (late fifties, silver hair, receding), Slim, Dottie, Doc in matching flight suits with their accent colours;
  Earhart (short hair, leather jacket, trousers, boots); Noonan; Taylor + 2 airmen in plain khaki with soft caps; Fawcett (grey beard, khaki vest);
  Marcus + 2 legionaries (crimson tunic, mail shirt, bracae, boots — a mail-clad legionary, not segmented plate armour);
  Eleanor Dare + 1 woman + 2 men for Roanoke.
- **Not made:** separate accessory meshes (flying cap + goggles, crested helmet, slouch hat, glasses, ball cap, tool belt, life vest, white collar/coif).
  The game already builds all of these procedurally in `src/game/models.js`; attach those to the head/hips bones above. No Roman helmet,
  shield or cape is baked in, so Romans need the `crest` accessory to read as Roman at a glance.
- **Weakest of the set (say so to the owner):** the Roanoke colonists. No free period costume exists; the women wear a recoloured long
  robe with a rope belt and the men a dark knit jerkin and trousers or a black robe. With the procedural `bonnet` / `colonial` hats they pass
  at gameplay distance, not in close-up. MakeHuman faces are also plainer than the Rocketbox ones.
- Not attempted: Colonel Biscuit (no free realistic rigged chimp reachable without an account), TALLY, the Echoes, period life vests.
- Slim has no moustache, Doc no glasses, Fawcett's beard is a short grey one: add the procedural `glasses` etc. if wanted.

## 2. Skies (`assets/textures/sky_real/`)

Equirectangular, tone-mapped for display (sRGB JPG). `*_4k.jpg` = 4096×2048 for `scene.background`; `*_1k.jpg` = 1024×512 for
`scene.environment` (PMREM) or as a cheap fallback. All from Poly Haven "pure sky" HDRIs (CC0) except the star map.

| File prefix | Region | Source (Poly Haven id) | Look |
|---|---|---|---|
| `sky_hub_dusk` | hub | `kloppenheim_06_puresky` | low golden sun under broken cloud, darkened and warmed |
| `sky_rome_golden` | rome | `hilly_terrain_01_puresky` | hazy, dusty late afternoon, warm tint |
| `sky_flight19_highcloud` | flight19 | `kloofendal_38d_partly_cloudy_puresky` | bright blue with high broken cloud |
| `sky_roanoke_overcast_night` | roanoke | `kloppenheim_07_puresky` | heavy overcast pulled down to a cold night |
| `sky_wreck_bluehour` | wreck | `qwantani_moonrise_puresky` | dark blue hour with a low moon |
| `sky_dawn_launch` | ending / title | `qwantani_sunrise_puresky` | clear dawn, sun on the horizon |
| `starmap` | crawl / space | NASA SVS Deep Star Maps 2020 (`starmap_2020_4k.exr`, exposure +1.9 stops) | real stars and Milky Way |

Use: `tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.SRGBColorSpace; scene.background = tex;`
These are LDR: keep the scene's own sun and hemisphere lights, and point the `DirectionalLight` at the bright spot of the image
(turn the sky with `scene.backgroundRotation.y` to suit the level). The lower half is a soft mirror of the sky, not ground, so fog still needs a colour.

## 3. Props (`assets/models/props_real/`)

Real-world metres unless noted, +Y up, WebP 1024² PBR (colour, normal, ARM), meshopt.

| File | Size m (x×y×z) | Tris | KB | Use | Source / licence |
|---|---|---|---|---|---|
| `nasa_mercury_capsule.glb` | 1.90×2.96×1.90 | 17997 | 92 | Colonel Biscuit's crash site. Untextured in the original; three plain metal materials assigned here, no markings | NASA 3D Resources "Redstone 3 (Freedom 7)", public domain; joined and decimated from 132k tris |
| `nasa_mobile_launcher.glb` | 1.02×2.46×0.87 (model units: scale ×45 for a ~110 m tower) | 19296 | 322 | launch tower for the ending | NASA 3D Resources "Mobile Launcher (assembled)", public domain; no markings in its textures |
| `marble_bust_01.glb` | 0.27×0.51×0.30 | 14000 | 331 | Roman camp / praetorium dressing | Poly Haven, Rico Cilliers, CC0 |
| `antique_ceramic_vase_01.glb` | 0.26×0.44×0.26 | 9408 | 175 | colony / camp dressing (blue-and-white glaze) | Poly Haven, James Ray Cock, CC0 |
| `wine_barrel_01.glb` | 0.74×0.87×0.76 | 10820 | 341 | Roman stores, colony cellar | Poly Haven, James Ray Cock, CC0 |
| `wooden_crate_02.glb` | 0.53×0.46×1.17 | 5176 | 313 | chest/crate (carries a carved period monogram on one side) | Poly Haven, James Ray Cock & Jurita Burger, CC0 |
| `wooden_bucket_01.glb` | 0.37×0.55×0.34 | 5116 | 313 | well / camp | Poly Haven, James Ray Cock, CC0 |
| `wooden_lantern_01.glb` | 0.22×0.53×0.23 | 8321 | 469 | Roanoke lantern (add a point light inside) | Poly Haven, James Ray Cock, CC0 |
| `lantern_01.glb` | 0.12×0.29×0.10 | 13998 | 387 | hurricane lamp for Flight 19 / hub | Poly Haven, Rajil Jose Macatangay, CC0 |
| `stone_fire_pit.glb` | 1.45×0.39×1.43 (origin 0.19 m above its base) | 3887 | 468 | camp fire ring | Poly Haven, Sebastian Platen, CC0 |
| `tree_stump_01.glb` | 1.43×0.57×1.59 (origin 0.19 m above its base) | 14000 | 742 | Roanoke woods | Poly Haven, Rob Tuytel, CC0 |
| `dead_tree_trunk.glb` | 3.05×0.29×0.28 (lying) | 14000 | 531 | fallen log | Poly Haven, Rob Tuytel, CC0 |
| `rock_07.glb` | 0.17×0.14×0.32 (scale up ×5–20) | 7466 | 325 | boulders | Poly Haven, Jenelle van Heerden, CC0 |
| `rock_09.glb` | 0.07×0.03×0.14 (scale up ×10–40) | 7466 | 296 | flat slabs / rubble | Poly Haven, Jenelle van Heerden, CC0 |
| `moon_rock_02.glb` | 0.25×0.20×0.25 (scale up) | 3304 | 160 | alien region rocks | Poly Haven, Rico Cilliers, Greg Zaal, Jenelle van Heerden, CC0 |
| `vintage_spacecraft_instrument.glb` | 0.41×0.27×0.20 | 13279 | 403 | ship workshop / capsule wreck dressing | Poly Haven, Michał Wiśniewski, CC0 |

Not found free and realistic: Roman stone columns or ruins (Poly Haven has none; build them procedurally and dress with the bust, barrels and rocks).
Rejected: Poly Haven `modular_fort_01` (2.4 MB), `old_military_crate` (20.9k triangles, stencilled lettering).

## 4. Voice samples (`assets/audio/voice_samples/`) — for the owner to judge, not wired in

Kokoro-82M (Apache-2.0 model, MIT wrapper; generated audio is free to use), synthesised offline, normalised to −16 LUFS, AAC 96 kb/s mono `.m4a`.
The spec says no synthetic voices; these exist only so he can hear what "better" free voices sound like. Nobody has listened to them:
they were only checked by transcribing them back.

| File | Voice | Text |
|---|---|---|
| `narrator_crawl_1.m4a`, `_2`, `_3` | `bm_george` (British male), slightly slowed | the three crawl paragraphs from `CRAWL` in `src/game/data.js` |
| `earhart.m4a` | `af_sarah` | "Everything the dark ever swallowed ends up on this shore…" |
| `vonderau.m4a` | `am_onyx` (deeper, older) | "Understood. Nobody gets on that ship who has not chosen to." |
| `slim.m4a` | `am_puck`, faster | "And that, folks, is a textbook landing…" |
| `dottie.m4a` | `af_nova` | "Nobody talk to Marguerite for a minute. She has had a day." |
| `doc.m4a` | `bm_lewis`, faster | "Nobody breathe! I have not tested the air." |
| `tally.m4a` / `tally_plain.m4a` | `am_echo` with a light chorus + short echo / without | "Good morning. You have been unconscious for either nine minutes, or four hundred years…" |

## 5. Rebuilding

`models/cast_real/build/` holds `rb_cast.py` (Rocketbox body + optional head swap + texture recolour), `mh_cast.py` (MakeHuman via MPFB2:
outfit, removal of covered body, decimation, recolour, skeleton normalisation), `retarget2.py` + `map1.json`/`map2.json` + `anim_strip.py`
(clip libraries), `glb_alpha.py`, `glb_webp.py`, `sky_make.py`, `nasa_prop.py`, `voice_batch.py` and `configs/<id>.json`.
Paths inside them point at a scratch folder; set-up of Blender (`bpy` 4.5), MPFB2 and the downloads is described in `/ASSET-SOURCES.md`.
One correction to that guide: Universal Animation Library **2** uses Unreal-style bone names (`pelvis`, `thigh_l` …); `retarget2.py` has the extra rig row.
