# ASSET-SOURCES.md — free assets and pipelines for every game build

Field guide for whoever (human or agent) builds the next game in this repo. Everything in **Tier A** was downloaded or run from the cloud sandbox on **2026-12-19** and looked at (rendered in Blender and in three.js via headless Chrome), unless a line says "not tested". **Tier B** needs a person, a browser or an account. Impact is rated 1–5 (5 = changes how the game looks or sounds at a glance).

Conventions used below: `W=/path/to/scratch/work` (never inside the repo), `BPY=$W/venv-bpy/bin/python`. The helper scripts named in recipes (`retarget.py`, `rocketbox_to_glb.py`, …) are printed in full in the [Appendix](#appendix--helper-scripts-copy-into-w-scripts); copy them into `$W/scripts/` first.

---

## Start here (one page)

The ten highest-impact moves at the start of any new build, in order:

1. **Make the asset list before writing game code.** From the spec, list every character, creature, vehicle, set piece, sky, surface, sound, music cue and font. Map each line to a source in this file. Anything that maps to nothing gets flagged to the owner on day one (see Tier B: one Sketchfab token solves most gaps).
2. **Install the toolchain once per session (≈3 min, §8).** Headless Blender (`pip install bpy`), MakeHuman for Blender (MPFB2 + CC0 asset packs), glTF-Transform. These three turn "free files" into "game-ready GLB".
3. **Use realistic rigged humans, not flat-shaded figures (§2).** Modern-dress people: Microsoft Rocketbox (115 avatars, MIT). Custom body/face/age/ethnicity or period-ish dress: MakeHuman via MPFB2 (CC0 output). Both verified end to end to animated GLB of 0.6–2.5 MB.
4. **Give every human the same motion set (§3).** Retarget Quaternius Universal Animation Library 1+2 (CC0, 87 clips: walk/run/roll/sword/pistol/sit/talk/zombie…) onto any rig with `retarget.py`; add Rocketbox's 471 civilian clips (idle, talk, sit, cheer, walk variants) and CMU mocap (2,548 BVH) for anything missing.
5. **Light every scene with a real HDRI (§5).** One Poly Haven sky per region as `scene.background` *and* `scene.environment` (PMREM). This is the single cheapest jump in realism; metals, skin and water only look right with it. Space scenes: NASA Deep Star Maps 2020.
6. **Use scanned PBR surfaces (§6).** Poly Haven / ambientCG 1K sets (colour + normal + roughness/ARM) for ground, walls, metal, wood. Tile them; never ship flat colours for large surfaces.
7. **Pick hero props from realistic libraries first (§4).** Poly Haven models (522), NASA 3D (257 GLB), Smithsonian CC0 scans, the zuujis-cc0 OpenGameArt mirror (2,837 3D packs — grep its catalogue). Fall back to Kenney/Quaternius/KayKit kits only for filler, and do not mix low-poly kits with realistic humans in the same shot.
8. **Sound from real recordings (§7).** SFX: Kenney, OpenGameArt CC0, SoundKit. Music: FreePD (CC0), OpenGameArt CC0 (4,271 tracks mirrored), incompetech (CC-BY). Normalise to −16 LUFS with ffmpeg and encode `.m4a` (Safari-safe).
9. **Optimise and look at everything before it ships (§8).** `gltf-transform optimize --texture-compress webp --texture-size 1024 --compress meshopt`, then load each GLB in headless Chrome with the game's own vendored three.js and screenshot it. Two real defects were only visible this way (see MakeHuman gotchas).
10. **Record licences as you go.** Add each asset to the game's `assets/CREDITS.md` the moment it is copied in, and copy the licence text into `assets/licenses/`.

Standing checklist for every build:

- [ ] Before building: read `ASSET-SOURCES.md`, pick real assets for every line of the asset list.
- [ ] Only CC0 / public domain / MIT / Apache / OFL / CC-BY (with the exact credit line). No CC-BY-NC, no "editorial", no "personal use", no GPL *assets*. GPL *tools* (Blender, MPFB, Piper) are fine: they are not shipped.
- [ ] Every third-party file listed in the game's `assets/CREDITS.md` (file → pack → author → source URL → licence), licence texts in `assets/licenses/`.
- [ ] The game stays self-contained static files: assets and vendored libraries inside the game folder, relative paths, nothing fetched from a CDN, API or account at run time.
- [ ] No brand logos or real insignia (NASA meatball/worm, SpaceX, airline marks): strip or repaint them.
- [ ] Every character and prop rendered and checked by eye (front + head close-up + one animated pose) in three.js before release.
- [ ] iPhone budget kept: ≤1024² textures (2048² for one hero), ≤15k triangles per human on screen, meshopt + WebP, one shared animation file per rig.

---

## 1. How downloads work from the sandbox

**What was reachable on 2026-12-19.** The standing assumption was "the shell reaches only GitHub, npm and PyPI". In this session far more answered: one real request each to the hosts below succeeded from `curl`. Network policy is set per session, so treat this as "try once": if a host answers 403/407 from the proxy, do not retry, use the GitHub fallback given in the entry, or move the item to Tier B.

| Host | Result | Used for |
|---|---|---|
| `raw.githubusercontent.com`, `git clone https://github.com/…`, GitHub **release** downloads (`github.com/OWNER/REPO/releases/download/…`) | OK | everything on GitHub |
| `api.github.com/search/repositories?q=…` | OK (30 requests/min) | finding repos |
| `api.github.com/repos/…` (trees, contents), `codeload.github.com` | **403 in this session** unless the repo is attached to the session | use the partial-clone listing trick below |
| `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org` | OK | toolchain |
| `api.polyhaven.com`, `dl.polyhaven.org` | OK | Poly Haven direct, any resolution |
| `files.makehumancommunity.org` | OK | MakeHuman asset packs |
| `huggingface.co` | OK | TTS voices and models |
| `ambientcg.com` (API + `get?file=`) | OK | PBR materials |
| `3d-api.si.edu` | OK | Smithsonian CC0 scans |
| `svs.gsfc.nasa.gov`, `assets.science.nasa.gov`, `images-api.nasa.gov`, `images-assets.nasa.gov` | OK | star maps, NASA imagery |
| `archive.org` | OK | LibriVox and other public-domain audio |
| `incompetech.com`, `opengameart.org` (direct files), `quaternius.com` (pages), `download.blender.org`, `api.sketchfab.com` (search/metadata only) | OK | see entries |
| `kenney.nl`, `poly.pizza` | 403 from the site itself (bot block) | use GitHub mirrors |
| `freepd.com` | page OK, guessed file URL 404 | use the GitHub mirror |

**List a GitHub repo without downloading it** (works even for 40 GB repos; replaces the tree API):

```bash
git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/OWNER/REPO $W/gh/REPO
git -C $W/gh/REPO ls-tree -r --name-only HEAD | grep -i 'what-you-want'     # never add -l: it downloads every blob
curl -fsSL -o out.bin "https://raw.githubusercontent.com/OWNER/REPO/BRANCH/url%20encoded/path"
$W/scripts/ghdir.sh OWNER/REPO "folder/prefix/" $W/dl BRANCH                  # whole folder (Appendix)
```

Downloaded files are untrusted data: keep them in their own folder, only pass them to tools as arguments.

---

## 2. Rigged humans (the biggest gap) — Tier A

### 2.1 Microsoft Rocketbox avatar library — impact 5

- **What:** 115 fully rigged realistic people (40 adults, 4 children, 71 "professions": pilots ×5, military ×8, medical ×8, fire ×10, police ×8, construction ×9, business ×11, sports, chef, gardener, delivery…), 25 farm animals (horses with saddle, dogs, cows, camels, birds), **471 animation FBX** (idle ×9, walk/run variants, turns, sit/stand, talk and listen gestures, cheer, clap, dance, crouch, phone, drink, wave…), facial bones, optional ARKit/viseme blendshape versions (`*_facial.fbx`).
- **Licence:** MIT, "Copyright (c) 2020 Microsoft" (read from `LICENSE.md` in the repo). Ship the MIT text in `assets/licenses/`.
- **Quality:** realistic, photo-textured, 2010s-game level: ~7.5k triangles for the hi-poly mesh, 2048² colour/normal/specular per body and head. Looks like a real person at gameplay distance and holds up in a head close-up.
- **Best for:** any modern-dress human: crew out of suits, pilots, soldiers, crowds, medics, workers, NPCs. Also the quickest realistic *heads and hands* for characters you re-dress.
- **Size:** ~76 MB raw per avatar (six 12.6 MB TGAs + FBX). **Do not clone the repo** (thousands of TGAs). Converted result: **578 KB GLB with 6 clips** (WebP 1024 + meshopt).
- **Recipe (verified):**

```bash
A="Assets/Avatars/Professions/Pilot_Male_01"            # see every avatar: each folder has a preview PNG
$W/scripts/ghdir.sh microsoft/Microsoft-Rocketbox "$A/" $W/dl/rocketbox master
$BPY $W/scripts/rocketbox_to_glb.py "$W/dl/rocketbox/$A" $W/out/pilot.glb 1024          # T-pose, textured, no clips
# native Rocketbox clips (always go through retarget.py: applying their actions directly leaves the arms in T-pose)
curl -fsSL -o $W/dl/m_walk.fbx "https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets/Animations/all_animations_max_motextr_xy/m_walk_neutral_01.max.fbx"
$BPY $W/scripts/retarget.py $W/out/pilot.glb $W/dl/m_walk.fbx $W/out/pilot_walk.glb ALL
# CC0 action clips from the Universal Animation Library (§3)
$BPY $W/scripts/retarget.py $W/out/pilot.glb $W/dl/ual/UAL1.glb $W/out/pilot_anim.glb Idle_Loop,Walk_Loop,Sword_Attack,Pistol_Shoot,Roll
npx gltf-transform optimize $W/out/pilot_anim.glb $W/out/pilot_final.glb --texture-compress webp --texture-size 1024 --compress meshopt
```

- **Gotchas:** clothing is modern only (no historical dress); recolour the body texture (it is separate from the head texture) to change a uniform. Skeleton is 3ds Max Biped (`Bip01 Pelvis`, `Bip01 L UpperArm`…, 80 bones incl. face and fingers); armature is in centimetres at scale 0.01, exported GLB is metres, +Y up, facing +Z, ~1.84 m tall. Avatars with hair cards ship a `*_opacity_color.tga` that the converter does **not** wire up (add it as alpha, `MASK`, if hair looks like a solid block). Military avatars wear current-era camouflage. Animation folders `…_static`, `…_xy`, `…_xyz` differ in how much root motion is kept (by folder name; not documented). Fingers are not retargeted by `retarget.py` (hands stay open).

### 2.2 MakeHuman via MPFB2 (headless) — impact 5

- **What:** parametric human generator running inside headless Blender. Any gender/age/weight/muscle/height/ethnicity mix, photo skin textures, eyes/teeth/brows/lashes/hair, clothing fitted automatically to the body, built-in rigs: `mixamo`, `mixamo_unity`, `game_engine`, `cmu_mb` (CMU mocap naming), `default`, `rigify`, `openpose`.
- **Licence:** MPFB2 code is GPL-3 (a tool; nothing of it is shipped). Base mesh, targets and the system asset pack are **CC0** (`LICENSE.ASSETS.md`); exported characters are yours with no conditions. Extra packs are **CC0 or CC-BY** per pack: the `_cc0.zip` ones need nothing; for `_ccby.zip` assets credit "‹asset name› by ‹author›, MakeHuman Community, CC BY 4.0"; the exact `# author` and `# license` lines are at the top of each asset's `.mhclo` file (e.g. `punkduck_medieval_boots`: punkduck, CC BY 4.0).
- **Quality:** realistic body and face; clothes range from good to amateur. In a head close-up it is comparable to Rocketbox.
- **Best for:** characters Rocketbox cannot give you: specific build/age/ethnicity, unusual outfits, uniforms assembled from parts, and any character that should work with Mixamo clips directly (use `"rig":"mixamo"`).
- **Size:** MPFB source 80 MB, system assets 281 MB, each extra pack 3–230 MB. A character takes **~27 s** to generate; raw GLB 8–15 MB, **2.3–2.5 MB after optimise**.
- **Recipe (verified; Blender 4.5 LTS):**

```bash
export XDG_CONFIG_HOME=$W/blender-config                     # keeps Blender's config out of ~
git clone -q --depth 1 https://github.com/makehumancommunity/mpfb2 $W/gh/mpfb2
mkdir -p $XDG_CONFIG_HOME/blender/4.5/extensions/user_default && cp -r $W/gh/mpfb2/src/mpfb $XDG_CONFIG_HOME/blender/4.5/extensions/user_default/mpfb
UD=$XDG_CONFIG_HOME/blender/4.5/extensions/.user/user_default/mpfb/data && mkdir -p $UD      # MPFB's user-data dir (note the ".user")
B=https://files.makehumancommunity.org/asset_packs
curl -fsSL -o $W/dl/sys.zip $B/makehuman_system_assets/makehuman_system_assets_cc0.zip && unzip -qo $W/dl/sys.zip -d $UD
for p in skins01 skins02 hats01 hats02 suits02 dress01 pants01 shirts01 shoes01 gloves01 masks01 bodyparts05 equipment01; do
  curl -fsSL -o $W/dl/$p.zip $B/$p/${p}_cc0.zip && unzip -qo $W/dl/$p.zip -d $UD; done
# CC-BY packs that exist under this URL pattern: shirts02 shirts03 pants02 shoes03 hair03  ->  $B/$p/${p}_ccby.zip
cat > $W/spec.json <<'J'
{"macro":{"gender":1.0,"age":0.55,"muscle":0.65,"weight":0.45,"height":0.6,"race":{"asian":0,"caucasian":1,"african":0}},
 "skin":"young_caucasian_male.mhmat","rig":"mixamo","hair":"short02.mhclo",
 "clothes":["male_worksuit01.mhclo","shoes04.mhclo"],"tex":1024}
J
$BPY -u $W/scripts/mpfb_make_human.py $W/spec.json $W/out/man.glb < /dev/null
python3 $W/scripts/glb_fix_alpha.py $W/out/man.glb $W/out/man_fixed.glb          # REQUIRED for three.js, see gotchas
$BPY -u $W/scripts/retarget.py $W/out/man_fixed.glb $W/dl/ual/UAL1.glb $W/out/man_anim.glb Walk_Loop,Idle_Loop < /dev/null
npx gltf-transform optimize $W/out/man_anim.glb $W/out/man_final.glb --texture-compress webp --texture-size 1024 --compress meshopt --simplify false
```

- **What is in the packs (read from the zips).** *System (CC0):* male casual suits ×6, male elegant suit, male worksuit (dungarees), female casual ×2/elegant/sport suits, shoes ×6, fedora ×2, hair ×10 (short ×4, long, bob ×2, braid, ponytail, afro), 30+ skins (young/middle-age/old × caucasian/african/asian × m/f). *Useful CC0 extras:* `mrgreaterthan_m1_helmet` (US WWII helmet), `grinsegold_corinthian_helmet`, templar helmet, `rehmanpolanski_viking_tunic/pants/boots/beard` (mail shirt + tunic), `donitz_monk_robe` (+hood variants), `matcreator_mc-bodysuit-2021`, `mc-skinsuit_2022`, three sci-fi armours, `cortu_cargo_pants`, `toigo_wool_pants`, `toigo_fisherman_sweater`, `jujube_newsboy_cap`, cloche hat, flapper dress, kimono, Mycenaean tunic, gloves ×9, beards ×5, `joepal_crude_sword`, dagger, bow, war hammer. *CC-BY extras:* `punkduck_medieval_boots`, `punkduck_riding_boots`, `maciekg_leather_boots`, `elvs_ruffle_sleeve_peasant_blouse_1`, `punkduck_lace_up_blouse`, shirts with tie, trousers, jeans.
- **Gotchas (all seen in testing):**
  - **Every exported material is `alphaMode: BLEND`, which in three.js draws teeth and eyeballs through the face.** Always run `glb_fix_alpha.py` (sets everything opaque, hair/brows/lashes to `MASK`).
  - **The base body is nude and anatomically detailed.** Partial outfits (e.g. the sci-fi armours, tunics, dresses) leave it exposed. Use full-coverage clothing or a `*_special_suit` skin, and look at every character before shipping.
  - `gltf-transform --simplify true` wrecks eyes, teeth and lashes: pass `--simplify false`, and decimate heavy accessories in Blender instead (the M1 helmet alone is 72k triangles; a clothed character is 40–180k triangles raw — far too many for crowds; budget ≤15k by dropping hidden parts and decimating).
  - Hair pokes through hats: leave `hair` out when a helmet or hat is worn.
  - Some community shirts/trousers exported near-black in testing (diffuse texture not picked up in `GAMEENGINE` mode): check, then recolour or relink.
  - The script must end with `os._exit()` (it does): MPFB keeps Blender from exiting in background mode.
  - Period costume is thin: the "bodice dress" is a modern cocktail dress. There is **no** ready Roman lorica, Tudor/colonial dress, flight jacket, pith helmet or space suit in the CC0 packs. Thousands of single user-made assets exist at makehumancommunity.org (clothes section, per-asset licence): browse there by hand (Tier B).
  - Other packs named on the site (`suits03`, `hats03`, `hats04`, `equipment02/03`, `dress02/03`, `bodyparts06`) returned 404 under the URL pattern above; get the links from their pack pages.

### 2.3 Other human sources

| Source | Licence | Status | Notes | Impact |
|---|---|---|---|---|
| Quaternius modular men/women (current games) | CC0 | Tier A (`trebeljahr/quaternius-showcase`, zuujis mirror) | flat-shaded low-poly; keep for stylised games only | 2 |
| three.js examples `Soldier.glb`, `Xbot.glb`, `Ybot.glb` (`raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/…`) | Mixamo characters (Adobe terms) | Tier A, downloaded (2.2 MB) | fine inside a game; do not redistribute as an asset pack; faceless mannequins except Soldier | 2 |
| Sketchfab CC-BY / CC0 humans (e.g. "Roman legionary realistic" by 3dUVpro, 30k faces, unrigged) | per model | **Tier B+**: search works from the shell, download needs the owner's free API token | usually unrigged: skin them in Blender, or re-dress a Rocketbox/MakeHuman body | 4 |
| Mixamo (characters + ~2,500 mocap clips, auto-rigger) | free; use in games allowed, no credit needed, raw files may not be redistributed as assets (Adobe FAQ) | Tier B (Adobe login, browser) | MakeHuman `mixamo` rig and `retarget.py` accept Mixamo FBX directly, including files the owner already has | 4 |
| VRM / VRoid sample avatars, `@pixiv/three-vrm` (MIT) | per avatar | not tested | anime style; only for stylised games | 1 |
| Ready Player Me | — | reported shut down in early 2026 (not verified from here) | do not plan on it | 0 |
| Renderpeople / similar "free sample" scans | no redistribution | **do not use** in a public repo | | 0 |

---

## 3. Animation — Tier A

| Source | What | Licence | Recipe | Impact |
|---|---|---|---|---|
| **Quaternius Universal Animation Library 1 + 2** | 46 + 43 actions (87 clips plus a T-pose each) on a Rigify-style skeleton (`DEF-hips`, `DEF-upper_arm.L`…): idle, walk, jog, sprint, crouch, jump, roll, swim, sit, talk, drive, push, pick up, punch, sword set, shield, pistol set, spell, death, hits, zombie, farm, climb, slide, ninja jump, carry | CC0 (`License.txt` in pack) | `raw.githubusercontent.com/zuujis-cc0/opengameart-quaternius-3d-art-2/main/universal-animation-library/universal_animation_librarystandard/Animation%20Library%5BStandard%5D/Godot/AnimationLibrary_Godot_Standard.glb` (6.7 MB) and `…/universal-animation-library-2/universal_animation_library_2standard/Universal%20Animation%20Library%202%20%5BStandard%5D/Unreal-Godot/UAL2_Standard.glb` (8.1 MB) | 5 |
| **Rocketbox animations** | 471 FBX, male (`m_`) and female (`f_`) sets, civilian everyday motion | MIT | `…/Microsoft-Rocketbox/master/Assets/Animations/all_animations_max_motextr_{static,xy,xyz}/NAME.max.fbx` (1–6 MB each) | 4 |
| **CMU Graphics Lab mocap, BVH conversion** | 2,548 BVH takes (walks, runs, climbs, sports, dances, fights, everyday actions), index in `cmu-mocap-index-text.txt` | free for any use incl. commercial products; may not be resold as data. Requested credit: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." | `raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/035/35_01.bvh` (repo ≈1 GB, list it with the partial-clone trick) | 3 |
| Mixamo clips | see §2.3 | | Tier B | 4 |

```bash
mkdir -p $W/dl/ual; Z=https://raw.githubusercontent.com/zuujis-cc0/opengameart-quaternius-3d-art-2/main
curl -fsSL -o $W/dl/ual/UAL1.glb "$Z/universal-animation-library/universal_animation_librarystandard/Animation%20Library%5BStandard%5D/Godot/AnimationLibrary_Godot_Standard.glb"
curl -fsSL -o $W/dl/ual/UAL2.glb "$Z/universal-animation-library-2/universal_animation_library_2standard/Universal%20Animation%20Library%202%20%5BStandard%5D/Unreal-Godot/UAL2_Standard.glb"
$BPY -u $W/scripts/retarget.py TARGET.glb $W/dl/ual/UAL1.glb OUT.glb Walk_Loop,Idle_Loop,Roll [--inplace] < /dev/null      # "ALL" = every clip
```

UAL1 clip names: `Idle_Loop`, `Idle_Talking_Loop`, `Idle_Torch_Loop`, `Walk_Loop`, `Walk_Formal_Loop`, `Jog_Fwd_Loop`, `Sprint_Loop`, `Crouch_Idle_Loop`, `Crouch_Fwd_Loop`, `Jump_Start`, `Jump_Loop`, `Jump_Land`, `Roll`, `Swim_Fwd_Loop`, `Swim_Idle_Loop`, `Sitting_Enter`, `Sitting_Idle_Loop`, `Sitting_Talking_Loop`, `Sitting_Exit`, `Driving_Loop`, `Push_Loop`, `PickUp_Table`, `Interact`, `Fixing_Kneeling`, `Dance_Loop`, `Punch_Jab`, `Punch_Cross`, `Punch_Enter`, `Sword_Idle`, `Sword_Attack`, `Pistol_Idle_Loop`, `Pistol_Shoot`, `Pistol_Reload`, `Pistol_Aim_Up/Neutral/Down`, `Spell_Simple_*`, `Hit_Chest`, `Hit_Head`, `Death01` (+ `_RM` root-motion variants). UAL2 adds: `Sword_Regular_A/B/C`, `Sword_Regular_Combo`, `Sword_Block`, `Sword_Dash_RM`, `Idle_Shield_Loop`, `Shield_OneShot`, `Shield_Dash_RM`, `Melee_Hook`, `OverhandThrow`, `Hit_Knockback`, `ClimbUp_1m_RM`, `Slide_*`, `NinjaJump_*`, `Walk_Carry_Loop`, `Chest_Open`, `Consume`, `Idle_FoldArms_Loop`, `Idle_Lantern_Loop`, `Idle_No_Loop`, `Yes`, `Idle_TalkingPhone_Loop`, `Idle_Rail_*`, `LayToIdle`, `TreeChopping_Loop`, `Farm_*`, `Zombie_Idle_Loop`, `Zombie_Walk_Fwd_Loop`, `Zombie_Scratch`.

**Retargeting (verified):** `retarget.py` moves clips between any two humanoid rigs by copying world-space bone rotations with automatic limb-direction alignment and scaled hip motion, then bakes and exports a GLB with one clip per source action. Proven combinations: UAL → Rocketbox, UAL → MakeHuman (`mixamo` rig), Rocketbox FBX → Rocketbox avatar, CMU BVH → MakeHuman. Rigs known to it: `ual/rigify`, `rocketbox`, `mixamo`, `cmu-bvh`, `quaternius-modular` (add a row to `RIGS` for a new skeleton). Speed: about 5 clips in 15 s; a 359-frame BVH in ~70 s. Limits: fingers and face are not transferred; foot sliding is not corrected; add `--inplace` for locomotion loops you move in code. Raw BVH takes are noisy and start in a T-pose frame: trim with ffmpeg-style frame ranges in Blender or pick clean takes.

In three.js one shared clip file per rig keeps downloads small: export clips once on one character, then reuse `gltf.animations` on every character with the same skeleton (`SkeletonUtils.clone` for copies). `SkeletonUtils.retargetClip` exists for run-time retargeting but is fragile; bake offline with `retarget.py` instead.

---

## 4. 3D models and environments — Tier A

| Source | What / quality | Licence | Recipe (verified) | Gotchas | Impact |
|---|---|---|---|---|---|
| **Poly Haven models** | 522 scanned/modelled props: nature (110), industrial (98), furniture, tools, containers, ships (Dutch ships, pinnace), cannon, shields, swords, lanterns, barrels, moon rocks ×7, military crates, vintage radio. **Photoreal.** | CC0 | `python3 $W/scripts/polyhaven_get.py kite_shield $W/dl/kite 1k && npx gltf-transform copy $W/dl/kite/kite_shield_1k.gltf $W/out/kite.glb` → 3.8 MB; list with `curl -s 'https://api.polyhaven.com/assets?t=models'` | 2–180k triangles: decimate; 1k textures are enough | 5 |
| **zuujis-cc0 GitHub org** | CC0-only mirror, 390 repos, 22,933 assets (see map below) | CC0 | `git clone --depth 1 https://github.com/zuujis-cc0/cc0-catalog` (12 MB) then `grep -o -i -h -E 'zuujis-cc0/[a-z0-9-]+/tree/main/[A-Za-z0-9_.-]*KEYWORD[A-Za-z0-9_.-]*' topics/*.md \| sort -u` | OpenGameArt quality varies wildly: always render first | 4 |
| **NASA 3D Resources** (`nasa/NASA-3D-Resources`) | 257 GLB: `Astronaut`, `Mercury Spacesuit`, `Gemini Spacesuit`, `Advanced Crew Escape Suit`, `Z2 Spacesuit`, `Mark III Spacesuit`, `EVA suit`, `Saturn V`, `Mobile Launcher (assembled)` (launch tower + platform, 198 KB), `Crawler`, Mercury/Gemini/Apollo capsules (`Redstone 3 (Freedom 7)`, `Atlas 6 (Friendship 7)`), `Apollo Lunar Module`, Space Shuttle + parts, probes, telescopes; plus 342 STL and textures. Realistic, mostly untextured or lightly textured. | "free and without copyright" (repo README); follow NASA media guidelines: no NASA insignia or implied endorsement | `curl -fsSL -o tower.glb "https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/3D%20Models/Mobile%20Launcher/Mobile%20Launcher%20(assembled).glb"` | **suits and astronaut are static, unrigged meshes**; units differ per model (Astronaut is ~70 units tall, tower ~13): scale by bounding box; some carry flag/USA decals | 4 |
| **Smithsonian Open Access 3D** | museum scans: Apollo 11 hatch and command module, Wright Flyer, Bell X-1, fossils, statues, artefacts. Photoreal scans. | CC0 for Open Access items (confirm on the item's 3d.si.edu page) | `curl -s 'https://3d-api.si.edu/api/v1.0/content/file/search?q=apollo&file_type=glb&limit=20'` → each row's `content.uri` is a direct GLB (qualities Thumb/Low/Medium/Full; "Low" = 150k tris, 1.2 MB, Draco) | Draco-compressed: needs `DRACOLoader`, or re-encode with glTF-Transform | 3 |
| **Kenney** (3D kits, 2D, UI, audio) | consistent low-poly kits | CC0 | mirrors: `zuujis-cc0/opengameart-kenney-3d-art` (165 MB), `-2d-art` (257 MB), `-sound-effect`, `-texture` | kenney.nl itself blocks curl; mirror holds the packs Kenney posted to OpenGameArt | 3 |
| **Quaternius** | low-poly packs, animated animals/monsters, kits | CC0 | `trebeljahr/quaternius-showcase` (GLB, used by current games), `zuujis-cc0/opengameart-quaternius-3d-art` (+`-2`: Stylized Nature MegaKit, UAL) | flat-shaded; arbitrary scales | 3 |
| **KayKit** (`KayKit-Game-Assets/*` on GitHub) | stylised characters with animations, dungeon, city, hexagon, prototype kits | CC0 (README) | `git clone --depth 1 https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0` | chunky cartoon style | 2 |
| zuujis `free-game-assets-aircraft` | 24 aircraft GLB incl. Spitfire, F-86, MiG-15, airliners, F-14…F-35 (5 MB total) | CC0 | `git clone --depth 1 https://github.com/zuujis-cc0/free-game-assets-aircraft` | simple models; no WWII bombers | 2 |
| Khronos glTF Sample Assets | reference PBR models (DamagedHelmet, etc.) | differs per model (read the `README.md` in each model folder; some are not cleared for commercial use) | `raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/NAME/glTF-Binary/NAME.glb` | check each licence | 1 |
| three.js `examples/` | env maps, water normals, lens flares, LUTs, test models | per file | `raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/waternormals.jpg` | match the vendored three.js revision for code | 2 |
| Sketchfab | ~1M models, many CC-BY/CC0, photogrammetry | per model | **Tier B+** (§9) | | 5 |

**zuujis-cc0 map (sizes are repo sizes):** Poly Haven **HDRIs** by theme, 12 groups (`polyhaven-hdris-pure-skies` 195 MB … `-streets-and-town`), **models** in 15 groups (`polyhaven-models-nature` ×5, `-weapons`, `-vehicles-and-transport`, `-industrial-and-infrastructure`…), **textures** in 12 groups (`-ground-and-terrain` ×5, `-metal`, `-wood` ×4, `-stone` ×5, `-concrete` ×4…); ambientCG **materials** in ~40 groups (`ambientcg-materials-metal` ×3, `-rust`, `-ground` ×6, `-rock` ×3, `-wood` ×4…), `ambientcg-hdris` ×6 (4 GB), `-decals` ×2, `-atlases` ×2, `-terrains`, `-models`, `-hdri-elements`; **OpenGameArt CC0**: `opengameart-3d-art` ×29 (17 GB), `-2d-art` ×32, `-texture` ×30, `-music` ×81 (59 GB, 4,271 tracks), `-sound-effect` ×12 (7.9 GB, 907 packs), `-concept-art` ×4, Kenney and Quaternius subsets; plus Zuujis' own small packs (aircraft, buildings, icons, parallax backgrounds, space). Numbered repos are named `NAME`, `NAME-2`, `NAME-3`… Every repo has `MANIFEST.tsv` (path, bytes, hash, original URL) and a `previews/` folder. Since Poly Haven and ambientCG are reachable directly, prefer their own APIs (any resolution) and use the mirror as fallback.

Useful finds already located in the mirror: `opengameart-3d-art-24/monkey-3d-model-rigged-fbx` (cartoon monkey with tail, rigged, one 190-frame animation, textured), `-15/rigged-lowpoly-ww2-soldier`, `-14/gladiator-pack` (chibi, OBJ), `-14/ww2-airplane-rigged` (Li-2 transport, `.blend`), `-20/low-polymobile-astronaut-rigged-and-blend`, `-23/astronaut-1`, `-17/cat-pilot-rigged-animated`, `-21/stealth-bomber`, sound packs `rocket-launch`, `rocket-engine`, `starship-take-off`, `gorilla-sounds`.

**Procedural instead of downloaded** (often the best answer for hero vehicles and buildings): build in Blender Python (lathe/array/bevel modifiers, PBR material from a Poly Haven/ambientCG metal set, export GLB), or in three.js (`LatheGeometry`, `ExtrudeGeometry`, instancing). Trees: `@dgreenheck/ez-tree` (MIT, npm). Terrain: `simplex-noise` (MIT) or an ambientCG terrain heightmap. A smooth stainless-steel rocket is a 40-line lathe profile plus a brushed-metal normal map; it only reads as steel when an HDRI environment is set.

---

## 5. Skies and backgrounds — Tier A

| Source | What | Licence | Recipe (verified) | Impact |
|---|---|---|---|---|
| **Poly Haven HDRIs** | 1,004 HDRIs, 301 tagged skies incl. `*_puresky` (no ground), dawn/dusk (`qwantani_dusk_2_puresky`, `kiara_1_dawn`), night (`rogland_clear_night`, `moonless_golf`, `satara_night`, `qwantani_night_puresky`), overcast, storm | CC0 | `python3 $W/scripts/polyhaven_get.py qwantani_dusk_2_puresky $W/dl/sky 2k` (1k = 1.4 MB, 2k = 5.5 MB `.hdr`) | 5 |
| **NASA SVS Deep Star Maps 2020** | real all-sky star field + Milky Way, 4k–64k EXR, celestial or galactic orientation, also `milkyway_2020_*` and `starmap_2020_*` (stars only) | public domain; credit requested: "NASA/Goddard Space Flight Center Scientific Visualization Studio. Gaia DR2: ESA/Gaia/DPAC" | `curl -fsSL -o star.exr https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004800/a004851/starmap_2020_4k.exr` (36 MB) then `$BPY $W/scripts/exr_to_jpg.py star.exr star.jpg 4096 3` → 3.5 MB JPG (last number = exposure stops; lower it for a darker sky) | 4 |
| ambientCG HDRIs | hundreds of skies incl. 131 sunset/night ones (count from the zuujis catalogue) | CC0 | zuujis `ambientcg-hdris`…`-6` (browse `cc0-catalog/topics/sky-night.md`, `sky-day.md`); the ambientCG API (§6) also lists them (HDRI query not tested) | 4 |
| NASA imagery (planets, nebulae, Earth) | `images-api.nasa.gov/search?q=…&media_type=image` → `images-assets.nasa.gov/image/ID/ID~orig.jpg` | generally public domain; check each record's credit; ESA/Hubble and ESO images are CC-BY 4.0 | reachable | 3 |
| Kenney / zuujis skyboxes and parallax backgrounds | stylised | CC0 | `opengameart-kenney-2d-art/skyboxes-1`, `skyboxes-space`; `free-game-assets-backgrounds` | 2 |
| Procedural | three.js `Sky` + `Water` addons (in `examples/jsm/objects`), `@takram/three-atmosphere` + `@takram/three-clouds` (MIT, physically based sky and volumetric clouds; heavy, WebGL2, **not tested on iPhone**) | MIT | npm | 3 |

Use in three.js (r170+):

```js
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
const hdr = await new RGBELoader().loadAsync('assets/sky/dusk_1k.hdr');     // lighting + reflections (1k is enough)
hdr.mapping = THREE.EquirectangularReflectionMapping; scene.environment = hdr;
const bg = await new THREE.TextureLoader().loadAsync('assets/sky/dusk_4k.jpg'); // sharp visible sky from the tonemapped JPG
bg.mapping = THREE.EquirectangularReflectionMapping; bg.colorSpace = THREE.SRGBColorSpace; scene.background = bg;
```

Gotchas: `.hdr` cannot be shown sharp at 1k, so pair a 1k HDR (lighting) with a 4k JPG (background). Poly Haven's ready tonemapped JPG is the full-resolution 22 MB file; make your own with `exr_to_jpg.py`. The star map is very dark by design: raise the exposure argument (1–3 stops) and keep tone mapping off for the background. Match the sun direction of your `DirectionalLight` to the sun in the HDRI.

---

## 6. Textures, decals, particles, fonts, icons — Tier A

| Source | What | Licence | Recipe (verified unless noted) | Impact |
|---|---|---|---|---|
| **Poly Haven textures** | 877 PBR sets (ground, rock, brick, wood, metal, concrete, fabric, leather…), 1k–8k | CC0 | `python3 $W/scripts/polyhaven_get.py rusty_metal_02 $W/dl/tex 1k` → `_diff`, `_nor_gl`, `_rough`, `_arm`, `_ao`, `_disp` JPGs (0.2–0.8 MB each) | 5 |
| **ambientCG** | ~2,000 PBR materials, decals, atlases (leaves, graffiti), terrains, imperfections | CC0 | `curl -s 'https://ambientcg.com/api/v2/full_json?type=Material&q=brushed%20steel&limit=5&include=downloadData'` then `curl -fsSL -o m.zip 'https://ambientcg.com/get?file=Metal009_1K-JPG.zip'` (4.8 MB: Color, NormalGL, Roughness, Metalness, Displacement) | 5 |
| Kenney particle pack (80 sprites: flame, smoke, spark, star, muzzle, magic) and `smoke-particle-assets` | CC0 | `zuujis-cc0/opengameart-kenney-2d-art/particle-pack-80-sprites/kenney_particlePack/PNG/…` | 3 |
| **Kenney Input Prompts** (Xbox Series, PlayStation, Switch, keyboard, touch glyphs) | CC0 | `…/opengameart-kenney-2d-art/main/input-prompts/kenney_input-prompts_1/Xbox%20Series/Default/xbox_button_color_a.png` — use for every controller hint | 4 |
| Kenney UI packs, crosshairs, cursors, board-game icons, `game-icons` | CC0 | same mirror: `ui-pack`, `ui-pack-sci-fi`, `ui-pack-adventure`, `crosshair-pack-200×`, `game-icons` | 3 |
| **Google Fonts** | 1,500+ families | SIL OFL (ship `OFL.txt` next to the font) or Apache | `curl -fsSL -o Cinzel.ttf 'https://raw.githubusercontent.com/google/fonts/main/ofl/cinzel/Cinzel%5Bwght%5D.ttf'` (folders `ofl/`, `apache/`); load with `@font-face`, never from the Google CDN | 3 |
| game-icons.net (4,000+ SVG icons, GitHub `game-icons/icons`) | CC-BY 3.0, credit per icon author | not tested | 2 |
| three.js example textures (water normals, lens flares, noise, LUTs) | per file | `raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/…` | 2 |

Gotchas: use the `nor_gl` / `NormalGL` map (three.js is OpenGL convention). Poly Haven `arm` packs AO/roughness/metalness in R/G/B: assign the same texture to `aoMap`, `roughnessMap`, `metalnessMap`. Set `colorSpace = SRGBColorSpace` on colour maps only. Convert to WebP (`sharp`, `cwebp`, or let glTF-Transform do it) and set `wrapS/T = RepeatWrapping`.

---

## 7. Sound effects, music — Tier A

| Source | What | Licence | Recipe (verified unless noted) | Impact |
|---|---|---|---|---|
| **Kenney audio** | interface/UI, sci-fi (doors, computer noise, engines…), digital (lasers, phasers, space), RPG, casino, 85 short jingles, two recorded voice-over packs (40 announcer lines, 40 fighter taunts) | CC0 | `zuujis-cc0/opengameart-kenney-sound-effect/<pack>/…/Audio/*.ogg` (e.g. `sci-fi-sounds/sci-fi_sounds/Audio/doorClose_000.ogg`) | 4 |
| **OpenGameArt CC0 sound effects** | 907 packs: weapons, combat (`150-combat-sound-effects`), ambience loops, animals, rockets/thrusters, footsteps, voices (36 voice packs: shop owner, RPG, steampunk, announcers, zombies) | CC0 | grep `cc0-catalog/topics/sounds*.md`, then fetch from `zuujis-cc0/opengameart-sound-effect[-N]` | 4 |
| **SoundKit** (`soundza/soundkit`) | 225 polished non-AI effects (whooshes, risers, hits, braams, stings, UI) + 25 music beds, each embedded as a small MP3 in a `.ts` file | CC0 audio (`LICENSE-AUDIO`), MIT code | `raw.githubusercontent.com/soundza/soundkit/main/registry/soundza/sounds/air-whoosh.ts`; extract the base64 MP3 with a few lines of Python | 3 |
| **FreePD** (via `SoundSafari/CC0-1.0-Music`) | 302 full music tracks by Kevin MacLeod and others (adventure, action, horror, comedy, ambient) | CC0 | `curl -fsSL -o adventure.mp3 'https://raw.githubusercontent.com/SoundSafari/CC0-1.0-Music/main/freepd.com/Adventure.mp3'` (3.7 MB) | 4 |
| `SoundSafari/CC0-1.0-Music`, other folders | `freemusicarchive.org` (4,750), `freesound.org` (2,998), `chosic.com` (795), `pixbay.com` (11) | *claimed* CC0 by the collector, unverified per track | usable only after checking the track at its origin; skip the `pixbay.com` folder (Pixabay's own licence, not CC0) | 2 |
| **OpenGameArt CC0 music** | 4,271 tracks, every style | CC0 | grep `cc0-catalog/topics/music*.md`; `zuujis-cc0/opengameart-music[-N]` | 4 |
| **incompetech (Kevin MacLeod)** | ~2,000 tracks, searchable by mood | CC-BY 4.0. Credit exactly: `"Title" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/` | `curl -fsSL -o t.mp3 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Sneaky%20Snitch.mp3'` (URL = title with `%20`) | 4 |
| LibriVox and other public-domain recordings on archive.org | human-read public-domain books, old speeches, NASA mission audio collections | LibriVox: public domain; other archive.org items vary per item (`licenseurl` in metadata) | `curl -s 'https://archive.org/advancedsearch.php?q=collection%3Alibrivoxaudio+AND+subject%3A%22science+fiction%22&fl%5B%5D=identifier&rows=20&output=json'`, then `https://archive.org/metadata/ID` → `https://archive.org/download/ID/FILE.mp3` | 2 |
| Synthesised layers | engines, wind, rumble, UI blips generated with Web Audio or ffmpeg filters | own work | combine with real recordings rather than replacing them | 2 |

Processing recipe (ffmpeg is installed): `ffmpeg -i in.wav -af "loudnorm=I=-16:TP=-1.5:LRA=11" -c:a aac -b:a 128k out.m4a` (music 128k stereo, effects 96k mono). Seamless loops: crossfade the tail into the head with `acrossfade`. Safari does not play Ogg Vorbis in `<audio>` reliably: ship `.m4a` (or `.mp3`).

---

### Pool table recordings used in Hustler 1.0

For a consistent set of billiard sounds, start with AmberdeMeillon’s [break](https://freesound.org/people/AmberdeMeillon/sounds/443052/), [ball hit](https://freesound.org/people/AmberdeMeillon/sounds/443067/) and [pocket](https://freesound.org/people/AmberdeMeillon/sounds/443066/). The public HQ MP3 previews were usable after trimming and leveling. Each of these recordings was marked CC0 when checked on 2026-12-26. Check each item again before reuse. [Full recording credits](hustler-1-0-the-breakwater/assets/CREDITS.md).

## 7b. Voices — Tier A (tested), with an honest verdict

The owner dislikes robotic text-to-speech. Default stays: **no synthetic voices unless he asks.** What exists if he does:

| Option | Runs offline here? | Licence of audio | Result of the test | Impact |
|---|---|---|---|---|
| **Kokoro-82M** via `kokoro-onnx` | Yes. `pip install kokoro-onnx soundfile` (Python 3.12 venv, 209 MB) + model files from GitHub releases (325 MB + 28 MB) | model Apache-2.0, wrapper MIT: generated audio is free to use | Synthesised two lines of game dialogue (US male `am_michael`, British female `bf_emma`); an independent speech recogniser transcribed both back almost word-perfect. 24 kHz. Speed on 2 CPUs: ~2.5× slower than real time (8 s of speech in 21 s). 54 voices (28 English). **I cannot listen**, so naturalness is unjudged here; its reputation is "pleasant narrator, clearly better than classic TTS, flat on emotion, no shouting/whispering/acting". | 3 |
| **Piper** (`pip install piper-tts`) | Yes; voices from `huggingface.co/rhasspy/piper-voices` (60–120 MB each) | **per voice**: `en_GB-cori`, `en_US-john`, `en_US-norman`, `en_US-kristin`, `en_US-bryce` = public domain; `en_US-joe` = CC0; `en_US-libritts_r` = CC-BY 4.0; **not usable**: `ryan`, `hfc_male/female` (CC-BY-NC-SA), `alan` (no commercial use), `lessac` (research licence) — read each `MODEL_CARD` | Synthesised a line with `ryan-high` (test only), transcribed back perfectly. Faster than real time. More robotic than Kokoro by reputation. | 2 |
| Recorded voice packs (Kenney voice-over packs, 36 OpenGameArt CC0 voice packs) | n/a | CC0 | real people, short generic lines ("game over", taunts, shopkeeper); cannot say custom dialogue | 2 |
| LibriVox readers | n/a | public domain | natural human voices, but only text that already exists in books | 1 |
| Larger neural models (XTTS/Coqui, F5-TTS, Chatterbox, Bark) | installable from PyPI on paper (dependency resolution only; **not run**); need a GPU for sensible speed; several have non-commercial weights (XTTS: CPML) | check each | not tested | ? |

```bash
uv venv --python 3.12 $W/venv-tts && uv pip install --python $W/venv-tts/bin/python kokoro-onnx soundfile
curl -fsSL -o $W/dl/tts/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -fsSL -o $W/dl/tts/voices-v1.0.bin  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
$W/venv-tts/bin/python $W/scripts/kokoro_say.py $W/dl/tts out.wav am_michael "Commander, the flux coil is holding."
```

Honest verdict: good enough for a robot character, a ship computer, a radio voice with static and band-pass filtering, or narration, where slight flatness reads as intended. Not good enough to act out comic dialogue between human characters. Before using any of it, make three sample lines and let the owner listen.

---

## 8. Toolchain — install once per session

```bash
W=/path/to/scratch/work; mkdir -p $W/{scripts,dl,out,gh}
uv venv --python /usr/bin/python3.11 $W/venv-bpy && uv pip install --python $W/venv-bpy/bin/python bpy==4.5.18 pillow   # seconds to a few minutes, 887 MB on disk
BPY=$W/venv-bpy/bin/python
(cd $W && npm init -y >/dev/null && npm i @gltf-transform/cli sharp)                                                    # 67 MB; binary: $W/node_modules/.bin/gltf-transform
```

| Tool | Where | Licence | What it gives | Verified |
|---|---|---|---|---|
| **`bpy` (Blender as a Python module)** | PyPI. Wheels: `4.2`–`5.0.x` need **Python 3.11**; `5.1`–`5.3.1` need **Python 3.13** (the sandbox default). 373–428 MB wheel | GPL-3 (tool only) | import FBX/OBJ/BVH/glTF/STL, modelling, modifiers, decimate, rigging, automatic weights, retargeting, texture baking, Draco, GLB export, Cycles CPU renders for checking assets (EEVEE needs a GPU: use Cycles) | 4.5.18 on 3.11 and 5.3.1 on 3.13 both import and export GLB headless; Cycles 640×800 preview in ~6 s. MPFB was tested on 4.5 only |
| **MPFB2** | GitHub + asset packs | GPL-3 tool, CC0 output | §2.2 | yes |
| **glTF-Transform CLI** (`@gltf-transform/cli` 4.5) + `sharp` | npm | MIT / Apache | `optimize` (dedup, prune, weld, resample animation, WebP/AVIF textures, resize, meshopt or Draco), `inspect`, `copy` (gltf→glb) | 15.6 MB → 2.3 MB and 1.1 MB → 578 KB, loaded in three.js after `import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; loader.setMeshoptDecoder(MeshoptDecoder);` |
| `gltfpack`, `meshoptimizer`, `draco3d`, `ktx2-encoder` | npm | MIT / Apache | alternative compressors; KTX2/Basis textures save GPU memory on iPhone (needs `KTX2Loader` + transcoder files vendored) | exist on npm; not run |
| **ffmpeg / ffprobe** | preinstalled | — | audio normalise/convert/loop, video encode, image sequences | yes |
| `sox` | not installed | — | use ffmpeg filters or `pedalboard` (PyPI, reverb/EQ/compressor) | — |
| Python: `trimesh`, `pymeshlab`, `fast-simplification`, `xatlas`, `manifold3d`, `open3d`, `OpenEXR`, `opencv-python-headless`, `scikit-image`, `librosa`, `soundfile`, `pyloudnorm`, `pydub`, `opensimplex`, `noise` | PyPI | permissive (pymeshlab GPL tool) | mesh repair/decimate/UV unwrap/boolean, image and audio analysis, noise for terrain | dependency resolution on Python 3.13 only |
| **Playwright + Chrome** | preinstalled (`/usr/bin/google-chrome`, `/opt/npm-tools/node_modules/playwright`) | — | load the game or a test page with the vendored three.js and screenshot (`--use-angle=swiftshader --enable-unsafe-swiftshader`) | yes: this is how the three.js checks were done |
| `faster-whisper` | PyPI + Hugging Face model | MIT | transcribe audio to check speech lines or find dialogue timings | yes |

three.js add-ons worth vendoring (all MIT unless noted; versions seen on npm 2026-12-19; **check each against the game's vendored three.js revision** and copy the built files into `vendor/`, never load from a CDN):

| Package | Use | Note |
|---|---|---|
| three `examples/jsm`: `Sky`, `Water`, `GTAOPass`, `UnrealBloomPass`, `OutputPass`, `SSRPass`, `CSM`, `Lensflare`, `RGBELoader`, `KTX2Loader`, `MeshoptDecoder`, `SkeletonUtils` | sky, ocean, ambient occlusion, bloom, shadows, loaders | already the right revision when taken from the same three.js release |
| `postprocessing` 6.39 (zlib) | faster merged effect passes: bloom, SMAA, DoF, god rays, LUT, vignette | best iPhone performance per effect |
| `n8ao` 2.1 (CC0) | high-quality SSAO | |
| `three-mesh-bvh` 0.10 | fast raycasts/collision against level meshes | |
| `three-custom-shader-material` 6.4 | extend standard materials (wind in grass, triplanar terrain, dissolve) | |
| `@takram/three-atmosphere` 0.19, `@takram/three-clouds` 0.7 | physically based sky, sunsets, volumetric clouds | heavy; desktop/iPad first; not tested here |
| `three.quarks` 0.18 | particle systems (fire, smoke, sparks, trails) | |
| `@dimforge/rapier3d-compat` 0.21 (Apache), `cannon-es` | physics | Rapier is WASM, embedded in the JS |
| `troika-three-text` 0.54 | crisp SDF text in 3D (name plates, signs) | |
| `@dgreenheck/ez-tree` 1.1 | procedural trees with leaves and bark textures | |
| `yuka` 0.7, `three-pathfinding`, `@recast-navigation/three` | steering, navmesh, AI | |
| `@sparkjsdev/spark` 2.4, `@mkkellogg/gaussian-splats-3d` | Gaussian-splat scenes (photoreal captured places) | large files, heavy on phones; backdrop use only; not tested |
| `detect-gpu` 5 | pick a quality tier automatically | |
| `howler` 2.2, `tone` 15 | audio playback / procedural music | |

Check an asset in the real engine (verified pattern): serve a scratch folder with `python3 -m http.server`, symlink the game's `vendor/three` into it, load the GLB with `GLTFLoader` + `MeshoptDecoder`, play a clip with `AnimationMixer.setTime`, render once, set `document.title='done'`, and screenshot with Playwright.

---

## 9. Tier B — excellent, but needs a person, a browser or an account

Ordered by how much one small action from the owner would unlock.

| Source | What it is best for | Licence | What is needed | Impact |
|---|---|---|---|---|
| **Sketchfab** | the missing specific models. Found by API search from the shell on 2026-12-19: "Avenger Torpedo Bomber 40k" by daahs_91 (37k faces, uid `a0994a5b9aef423a838b33bb73e48b5a`), "Grumman Tbm Avenger" by helijah (150k faces, `4db814ed356a498cabe4badafd06ff6c`), "Male Chimpanzee Hairless: Rigged, Animated" by Animal Animator (48k faces, 5 animations, `c53e8ca04bb54d5e8649d95b437e2ca3`), "Chimpanzee" by Player 1 The SFM Animator (36k, rigged), "Roman legionary realistic" by 3dUVpro (30k, unrigged, `7f373c4b5b35414dacd7e999063c238b`), "Low-Poly Roman Soldier" by Tharusha Thimod (6.5k, rigged) — all marked CC Attribution | per model (filter `license=cc0` or `by`); credit "‹Title› by ‹author› (sketchfab.com), CC-BY 4.0" | **one free API token** from the owner's Sketchfab account (Settings → Password & API). Then: `curl -s -H "Authorization: Token $T" https://api.sketchfab.com/v3/models/UID/download` returns temporary glTF/GLB links (documented API; without a token it answers 401; the link host was not tested). Or he downloads on the iPad and drops the zip into Google Drive. Licences are uploader-asserted: avoid anything that looks ripped from a game or carries brand marks | 5 |
| **Mixamo** | 2,500 mocap clips + auto-rigging for any humanoid mesh (e.g. NASA suits, Sketchfab soldiers) | free with Adobe ID; use in games yes, no credit; raw files not redistributable as assets | browser + Adobe login; download FBX "without skin" for clips | 4 |
| **MakeHuman community asset repository** (makehumancommunity.org → Assets) | single period garments, uniforms, armour, hair made by users | per asset (CC0 / CC-BY) | browse and download by hand; unzip into the MPFB `data/clothes` folder | 3 |
| **Sonniss GameAudioGDC bundles** (2015–2026, tens of GB each) | professional film-grade sound effects: engines, explosions, ambiences, foley | royalty-free, commercial use, no attribution, as widely summarised; the bundle's `License.pdf` governs (their licence page could not be opened from here); sounds may be used inside a game but the library may not be redistributed as such | huge downloads from sonniss.com in a browser; pick individual files | 4 |
| **Freesound** | any specific sound | per sound: CC0, CC-BY or CC-BY-NC (filter to CC0) | login to download originals | 3 |
| **Kenney.nl, Quaternius.com, itch.io CC0 packs, Poly Pizza** | newest packs not yet mirrored | CC0 (Poly Pizza: per model, many CC-BY) | browser download | 2 |
| **Suno / other music generators the owner has** | bespoke themed music | per his plan's terms | he generates on his own account and drops files in Drive; Chrome automation only works on a Mac/Windows Chrome, not the iPad | 4 |
| **Meshy and similar AI 3D generators** | one-off props with no free equivalent | per his plan's terms | same as above | 3 |
| Musopen | public-domain classical recordings | PD / CC per recording | login for downloads | 2 |
| ESA/Hubble, ESO, JWST galleries | nebula and galaxy imagery | CC-BY 4.0 (credit "ESA/Hubble" or "ESO/…") | direct downloads probably work; not tested | 2 |

---

## 10. Do not use / traps

- **BBC Sound Effects archive:** RemArc licence = personal, educational and research use only. Not for these games.
- **Anything CC-BY-NC / CC-BY-NC-SA / "editorial" / "personal use":** includes several Piper voices, many Sketchfab models, some Khronos samples.
- **Pixabay, Mixkit, Zapsplat, Uppbeat "free" libraries:** custom licences that forbid redistribution of the files; a public GitHub Pages repo redistributes them. Skip.
- **Renderpeople / 3DScanStore free people, TurboSquid/CGTrader "free" models:** no redistribution.
- **FlightGear / other GPL game assets:** copyleft on assets; keep out.
- **NASA logos, mission patches, real airline or military insignia, SpaceX marks:** not covered by "public domain"; remove.
- **`SoundSafari/CC0-1.0-Music` outside the `freepd.com` folder:** licence unverified per track.
- **Uploader-asserted licences** (OpenGameArt, Sketchfab): if it looks like it came from a commercial game or film, it probably did.

---

## 11. Quick picks by need

| Need | First choice | Fallback |
|---|---|---|
| Modern realistic person | Rocketbox avatar → `rocketbox_to_glb.py` | MakeHuman |
| Specific body, age, ethnicity, or semi-period outfit | MakeHuman (MPFB2) spec | Rocketbox body with recoloured texture + procedural hat/props |
| Exact historical costume, animal, named vehicle | Sketchfab CC-BY (token) | assemble from MakeHuman parts / build procedurally |
| Action animations | UAL 1+2 via `retarget.py` | CMU BVH, Mixamo |
| Everyday/idle/talk animations | Rocketbox clips via `retarget.py` | UAL |
| Outdoor lighting and sky | Poly Haven HDRI (1k HDR + 4k JPG) | ambientCG HDRI, three.js `Sky` |
| Space background | NASA Deep Star Map 2020 → JPG | Kenney space skybox |
| Ground, rock, walls, metal | Poly Haven / ambientCG 1K PBR | Kenney prototype textures |
| Realistic props | Poly Haven models | Smithsonian, zuujis OGA catalogue |
| Spacecraft, launch pad, suits | NASA 3D Resources | procedural |
| Low-poly filler kits | Kenney, Quaternius, KayKit | — |
| Controller glyphs, UI | Kenney Input Prompts + UI packs | — |
| Fonts | Google Fonts (OFL) | Kenney fonts |
| Sound effects | Kenney audio, OGA CC0 packs, SoundKit | Sonniss (Tier B) |
| Music | FreePD, OGA CC0 music, incompetech (CC-BY) | Suno by the owner (Tier B) |
| Voices | none by default; Kokoro for robot/radio/narrator after the owner hears samples | CC0 voice packs |

---

## Appendix — helper scripts (copy into `$W/scripts/`)

All were run on 2026-12-19 with `bpy` 4.5.18. Blender scripts run as `$BPY script.py args…`; always add `< /dev/null` and a `timeout`.

### `ghdir.sh` — download one folder of a GitHub repo

```bash
#!/bin/bash
# ghdir.sh OWNER/REPO PATH_PREFIX DEST [BRANCH] [grep-regex]  -- download one folder of a GitHub repo without cloning its blobs
set -e; repo=$1; prefix=$2; dest=$3; br=${4:-main}; re=${5:-.}
cache=${GH_TREE_CACHE:-${W:-/tmp}/gh}/$(basename $repo)
[ -d "$cache" ] || git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/$repo "$cache"
git -C "$cache" ls-tree -r --name-only HEAD | grep -F "$prefix" | grep -E "$re" | while IFS= read -r p; do
  mkdir -p "$dest/$(dirname "$p")"
  u=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1]))' "$p")
  curl -sS -m 300 --retry 2 -o "$dest/$p" "https://raw.githubusercontent.com/$repo/$br/$u" -w "%{http_code} %{size_download} $p\n"
done
```

### `polyhaven_get.py` — Poly Haven model / texture / HDRI by id

```python
"""Poly Haven downloader. usage: python3 polyhaven_get.py ASSET_ID DEST [res=1k]   (models -> glTF folder, textures -> jpg maps, hdris -> .hdr)"""
import sys, os, json, urllib.request
aid,dest=sys.argv[1],sys.argv[2]; res=sys.argv[3] if len(sys.argv)>3 else '1k'
get=lambda u: urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'asset-fetch'}),timeout=120).read()
info=json.loads(get(f'https://api.polyhaven.com/info/{aid}')); files=json.loads(get(f'https://api.polyhaven.com/files/{aid}'))
os.makedirs(dest,exist_ok=True); todo={}
if info['type']==0: todo[f'{aid}_{res}.hdr']=files['hdri'][res]['hdr']['url']
elif info['type']==2:
    g=files['gltf'][res]['gltf']; todo[os.path.basename(g['url'])]=g['url']
    for rel,inc in g.get('include',{}).items(): todo[rel]=inc['url']
else:
    for m in ('Diffuse','nor_gl','Rough','arm','AO','Displacement'):
        if m in files and res in files[m]: u=files[m][res]['jpg']['url']; todo[os.path.basename(u)]=u
for rel,u in todo.items():
    p=os.path.join(dest,rel); os.makedirs(os.path.dirname(p) or '.',exist_ok=True); open(p,'wb').write(get(u)); print(os.path.getsize(p),rel)
print('authors',list(info.get('authors',{}).keys()),'| CC0 |',info['name'])
```

### `rocketbox_to_glb.py` — Rocketbox avatar folder → textured GLB

```python
"""Rocketbox avatar FBX -> web-ready textured GLB in T-pose (add clips afterwards with retarget.py).
usage: python rocketbox_to_glb.py AVATAR_DIR OUT.glb [TEX_SIZE=1024]
AVATAR_DIR = .../Assets/Avatars/<Group>/<Name>  (contains Export/<Name>.fbx and Textures/*.tga)"""
import bpy, sys, os, glob, re
args=sys.argv[1:]
avdir, out = args[0], args[1]
tex = int(args[2]) if len(args)>2 and args[2].isdigit() else 1024
name=os.path.basename(avdir.rstrip('/'))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=os.path.join(avdir,'Export',name+'.fbx'))
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
# keep only the hipoly mesh; drop the footsteps helper
for o in list(bpy.data.objects):
    if o.type=='EMPTY' or (o.type=='MESH' and 'hipoly' not in o.name.lower() and len([m for m in bpy.data.objects if m.type=='MESH'])>1):
        bpy.data.objects.remove(o)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
texdir=os.path.join(avdir,'Textures')
def find(mat,kind):
    key=mat.name.split('_',1)[1] if '_' in mat.name else mat.name   # m150_body -> body
    c=[f for f in glob.glob(os.path.join(texdir,'*.tga')) if re.search(rf'_{key}_{kind}', os.path.basename(f))]
    return c[0] if c else None
def load(path,colorspace):
    img=bpy.data.images.load(path); img.colorspace_settings.name=colorspace
    if max(img.size)>tex: img.scale(tex,tex)
    img.pack(); return img
for mat in bpy.data.materials:
    mat.use_nodes=True; nt=mat.node_tree; nt.nodes.clear()
    outn=nt.nodes.new('ShaderNodeOutputMaterial'); b=nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(b.outputs[0],outn.inputs[0]); b.inputs['Roughness'].default_value=0.75
    c=find(mat,'color'); n=find(mat,'normal')
    if c:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=load(c,'sRGB'); nt.links.new(t.outputs[0],b.inputs['Base Color'])
    if n:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=load(n,'Non-Color'); nm=nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(t.outputs[0],nm.inputs['Color']); nt.links.new(nm.outputs[0],b.inputs['Normal'])
    print('material',mat.name,'color',c,'normal',n)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=85,
    export_animations=False, export_yup=True, export_skins=True)
print('OK',out,os.path.getsize(out))
```

### `mpfb_make_human.py` — MakeHuman character from a JSON spec → rigged, clothed GLB

```python
"""Headless MakeHuman (MPFB2) character -> rigged, clothed GLB.
usage: python mpfb_make_human.py SPEC.json OUT.glb
SPEC: {"macro":{"gender":1,"age":0.6,"muscle":0.6,"weight":0.5,"height":0.6,"proportions":0.5,"cupsize":0.5,"firmness":0.5,
        "race":{"asian":0,"caucasian":1,"african":0}},
       "skin":"middleage_caucasian_male.mhmat", "rig":"mixamo", "hair":"short02.mhclo",
       "clothes":["male_worksuit01.mhclo","shoes04.mhclo","mrgreaterthan_m1_helmet.mhclo"], "tex":1024}
Needs XDG_CONFIG_HOME set to the folder holding the MPFB extension and asset packs. Run glb_fix_alpha.py on the result."""
import bpy, sys, os, json, importlib, traceback
def dyn(p,k):
    for m in list(sys.modules):
        if m.endswith(p): return getattr(importlib.import_module(m),k)
    raise ValueError(p)
code=1
try:
    spec=json.load(open(sys.argv[1])); out=sys.argv[2]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
    HS=dyn('mpfb.services.humanservice','HumanService'); AS=dyn('mpfb.services.assetservice','AssetService')
    ES=dyn('mpfb.services.exportservice','ExportService'); OS=dyn('mpfb.services.objectservice','ObjectService')
    TS=dyn('mpfb.services.targetservice','TargetService')
    macro=TS.get_default_macro_info_dict(); m=spec.get('macro',{})
    for k,v in m.items():
        if k=='race': macro['race'].update(v)
        else: macro[k]=v
    base=HS.create_human(scale=0.1, macro_detail_dict=macro)
    def find(name,sub):
        p=AS.find_asset_absolute_path(name, asset_subdir=sub)
        if p is None: raise RuntimeError(f'asset not found: {sub}/{name}')
        return p
    HS.set_character_skin(find(spec['skin'],'skins'), base, skin_type='GAMEENGINE')
    HS.add_builtin_rig(base, spec.get('rig','mixamo'))
    std=[('eyes','low-poly.mhclo','Eyes'),('eyebrows','eyebrow001.mhclo','Eyebrows'),('eyelashes','eyelashes01.mhclo','Eyelashes'),('teeth','teeth_base.mhclo','Teeth')]
    if spec.get('hair'): std.append(('hair',spec['hair'],'Hair'))
    for c in spec.get('clothes',[]): std.append(('clothes',c,'Clothes'))
    for sub,fname,typ in std:
        HS.add_mhclo_asset(find(fname,sub), base, asset_type=typ, material_type='GAMEENGINE')
        print('added',sub,fname)
    root=ES.create_character_copy(base, name_suffix='_export')
    eb=OS.find_object_of_type_amongst_nearest_relatives(root,'Basemesh')
    ES.bake_modifiers_remove_helpers(eb, bake_masks=True, bake_subdiv=False, remove_helpers=True, also_proxy=True)
    tex=spec.get('tex',1024)
    for img in bpy.data.images:
        if img.size[0]>tex and img.source=='FILE':
            img.scale(tex, int(img.size[1]*tex/img.size[0]))
    bpy.ops.object.select_all(action='DESELECT'); root.select_set(True)
    kids=OS.get_list_of_children(root)
    for c in kids: c.select_set(True)
    bpy.context.view_layer.objects.active=root
    tris=0
    for c in [root]+list(kids):
        if c.type=='MESH':
            c.data.calc_loop_triangles(); tris+=len(c.data.loop_triangles); print('mesh',c.name,len(c.data.loop_triangles),[round(x,2) for x in c.dimensions])
        if c.type=='ARMATURE': print('rig',c.name,len(c.data.bones),[b.name for b in c.data.bones][:8])
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_image_format='JPEG', export_jpeg_quality=85, export_animations=False, export_yup=True)
    print('OK',out,os.path.getsize(out),'tris',tris); code=0
except Exception:
    traceback.print_exc()
finally:
    sys.stdout.flush(); os._exit(code)
```

### `glb_fix_alpha.py` — make MakeHuman GLBs render correctly in three.js

```python
"""Fix MakeHuman/MPFB GLB materials for three.js: everything OPAQUE except hair/brows/lashes -> MASK.
usage: python3 glb_fix_alpha.py IN.glb OUT.glb   (pure Python, no dependencies)"""
import sys, json, struct, re
src,out=sys.argv[1],sys.argv[2]; b=open(src,'rb').read()
magic,ver,total=struct.unpack('<III',b[:12]); jl,jt=struct.unpack('<II',b[12:20]); j=json.loads(b[20:20+jl]); rest=b[20+jl:]
for m in j.get('materials',[]):
    n=m.get('name','').lower()
    if re.search(r'hair|brow|lash|beard|moustache|afro|braid|bob|ponytail|long0|short0',n):
        m['alphaMode']='MASK'; m['alphaCutoff']=0.35; m['doubleSided']=True
    else:
        m.pop('alphaMode',None); m.pop('alphaCutoff',None)
    print(m.get('name'),m.get('alphaMode','OPAQUE'))
js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
open(out,'wb').write(struct.pack('<III',magic,ver,12+8+len(js)+len(rest))+struct.pack('<II',len(js),jt)+js+rest)
```

### `retarget.py` — move animation clips between humanoid rigs

```python
"""Headless animation retargeting with bpy (world-space rotation transfer + scaled hip motion).
usage: python retarget.py TARGET.(glb|fbx) SOURCE.(glb|fbx|bvh) OUT.glb [Clip1,Clip2,...|ALL] [--inplace] [--keep-existing]
Works between any two humanoid rigs whose bones are named like one of the RIGS below (add a row for a new rig).
The source file's REST pose and the target's rest pose should both be roughly T/A-pose; limb directions are aligned automatically."""
import bpy, sys, os, traceback
from mathutils import Matrix, Vector, Quaternion
KEYS=['hips','spine','chest','upperchest','neck','head']+[k+s for s in 'LR' for k in ('shoulder','upperarm','forearm','hand','thigh','shin','foot','toe')]
def lr(fmt): return lambda s: fmt.format(s=s, side={'L':'Left','R':'Right'}[s])
RIGS={
 'ual/rigify':  dict(hips='DEF-hips',spine='DEF-spine.001',chest='DEF-spine.002',upperchest='DEF-spine.003',neck='DEF-neck',head='DEF-head',
                shoulder='DEF-shoulder.{s}',upperarm='DEF-upper_arm.{s}',forearm='DEF-forearm.{s}',hand='DEF-hand.{s}',thigh='DEF-thigh.{s}',shin='DEF-shin.{s}',foot='DEF-foot.{s}',toe='DEF-toe.{s}'),
 'rocketbox':   dict(hips='Bip01 Pelvis',spine='Bip01 Spine',chest='Bip01 Spine1',upperchest='Bip01 Spine2',neck='Bip01 Neck',head='Bip01 Head',
                shoulder='Bip01 {s} Clavicle',upperarm='Bip01 {s} UpperArm',forearm='Bip01 {s} Forearm',hand='Bip01 {s} Hand',thigh='Bip01 {s} Thigh',shin='Bip01 {s} Calf',foot='Bip01 {s} Foot',toe='Bip01 {s} Toe0'),
 'mixamo':      dict(hips='mixamorig:Hips',spine='mixamorig:Spine',chest='mixamorig:Spine1',upperchest='mixamorig:Spine2',neck='mixamorig:Neck',head='mixamorig:Head',
                shoulder='mixamorig:{side}Shoulder',upperarm='mixamorig:{side}Arm',forearm='mixamorig:{side}ForeArm',hand='mixamorig:{side}Hand',thigh='mixamorig:{side}UpLeg',shin='mixamorig:{side}Leg',foot='mixamorig:{side}Foot',toe='mixamorig:{side}ToeBase'),
 'cmu-bvh':     dict(hips='Hips',spine='LowerBack',chest='Spine',upperchest='Spine1',neck='Neck',head='Head',
                shoulder='{side}Shoulder',upperarm='{side}Arm',forearm='{side}ForeArm',hand='{side}Hand',thigh='{side}UpLeg',shin='{side}Leg',foot='{side}Foot',toe='{side}ToeBase'),
 'quaternius-modular': dict(hips='Hips',spine='Abdomen',chest='Torso',neck='Neck',head='Head',
                shoulder='Shoulder.{s}',upperarm='UpperArm.{s}',forearm='LowerArm.{s}',hand='Hand.{s}',thigh='UpperLeg.{s}',shin='LowerLeg.{s}',foot='Foot.{s}',toe='Toes.{s}'),
}
CHILD={'shoulder':'upperarm','upperarm':'forearm','forearm':'hand','thigh':'shin','shin':'foot','foot':'toe'}
def expand(rig):
    m={}
    for k,v in rig.items():
        if '{' in v:
            for s in 'LR': m[k+s]=v.format(s=s,side={'L':'Left','R':'Right'}[s])
        else: m[k]=v
    return m
def detect(arm):
    names={b.name for b in arm.data.bones}; best=None
    for rn,r in RIGS.items():
        m={k:v for k,v in expand(r).items() if v in names}
        if best is None or len(m)>len(best[1]): best=(rn,m)
    return best
def load(path):
    before=set(bpy.data.objects); ext=path.lower().rsplit('.',1)[-1]
    if ext in('glb','gltf'): bpy.ops.import_scene.gltf(filepath=path)
    elif ext=='fbx': bpy.ops.import_scene.fbx(filepath=path)
    elif ext=='bvh': bpy.ops.import_anim.bvh(filepath=path, rotate_mode='NATIVE', global_scale=0.01*2.54*2.2)  # CMU units -> ~metres
    new=[o for o in bpy.data.objects if o not in before]
    arms=[o for o in new if o.type=='ARMATURE']
    return max(arms,key=lambda a:len(a.data.bones)), new
def set_action(obj,act):
    if not obj.animation_data: obj.animation_data_create()
    obj.animation_data.action=act
    if act is not None and hasattr(obj.animation_data,'action_slot') and getattr(act,'slots',None):
        try: obj.animation_data.action_slot=act.slots[0]
        except Exception: pass
code=1
try:
    a=[x for x in sys.argv[1:] if not x.startswith('--')]; flags=[x for x in sys.argv[1:] if x.startswith('--')]
    tpath,spath,out=a[0],a[1],a[2]; want=a[3] if len(a)>3 else 'ALL'
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
    tgt,_=load(tpath)
    if '--keep-existing' not in flags:
        for act in list(bpy.data.actions): bpy.data.actions.remove(act)
        if tgt.animation_data:
            for t in list(tgt.animation_data.nla_tracks): tgt.animation_data.nla_tracks.remove(t)
    pre=set(bpy.data.actions)
    src,srcobjs=load(spath)
    def bone_curves(a):
        try: fc=list(a.fcurves)
        except Exception: fc=[c for l in a.layers for st in l.strips for cb in st.channelbags for c in cb.fcurves]
        return sum(1 for c in fc if c.data_path.startswith('pose.bones'))
    clips=[x for x in bpy.data.actions if x not in pre and bone_curves(x)>10]
    stem=os.path.splitext(os.path.basename(spath))[0]
    if len(clips)==1 and ('Take 001' in clips[0].name or clips[0].name.startswith('Armature')): clips[0].name=stem.replace('.max','')
    if want!='ALL': clips=[c for c in clips if c.name in want.split(',')]
    tr,tm=detect(tgt); sr,sm=detect(src); keys=[k for k in KEYS if k in tm and k in sm]
    print('target rig',tr,len(tm),'| source rig',sr,len(sm),'| mapped',len(keys),'| clips',len(clips))
    set_action(src,None); set_action(tgt,None)
    for arm in (src,tgt):
        arm.data.pose_position='REST'
    bpy.context.view_layer.update()
    wq=lambda arm,n:(arm.matrix_world@arm.data.bones[n].matrix_local).to_quaternion()
    wh=lambda arm,n: arm.matrix_world@arm.data.bones[n].head_local
    empties={}; AL={}
    for k in keys:
        A=Quaternion()
        base=k[:-1] if k[-1] in 'LR' and k[:-1] in CHILD else None
        if base:
            ck=CHILD[base]+k[-1]
            if ck in tm and ck in sm:
                ds=(wh(src,sm[ck])-wh(src,sm[k])); dt=(wh(tgt,tm[ck])-wh(tgt,tm[k]))
                if ds.length>1e-6 and dt.length>1e-6: A=dt.normalized().rotation_difference(ds.normalized())
        AL[k]=A
        if k[:-1] in ('hand','toe'):                       # leaf bones follow their parent's limb alignment
            A=AL.get({'hand':'forearm','toe':'foot'}[k[:-1]]+k[-1],A)
        tal=A@wq(tgt,tm[k])
        e=bpy.data.objects.new('rt_'+k,None); sc.collection.objects.link(e)
        e.parent=src; e.parent_type='BONE'; e.parent_bone=sm[k]
        bpy.context.view_layer.update()
        e.matrix_world=Matrix.Translation(wh(src,sm[k]))@tal.to_matrix().to_4x4()
        empties[k]=e
    bpy.context.view_layer.update()
    s_hip0=wh(src,sm['hips']).copy(); t_hip0=wh(tgt,tm['hips']).copy()
    up=2
    leg=lambda arm,m: sum((wh(arm,m[a+s])-wh(arm,m[b+s])).length for s in 'LR' for a,b in (('thigh','shin'),('shin','foot')))
    scale=leg(tgt,tm)/leg(src,sm) if all(k+s in tm and k+s in sm for s in 'LR' for k in ('thigh','shin','foot')) else 1.0
    floor=lambda arm,m: min(wh(arm,m[k+s])[up] for s in 'LR' for k in ('foot','toe') if k+s in m)
    s_h=s_hip0[up]-floor(src,sm); bvh_like=abs(s_hip0[up])<0.2*abs(s_h)
    print('hip scale',round(scale,4),'source hip height',round(s_h,3),'bvh_like',bvh_like)
    H=bpy.data.objects.new('rt_hiploc',None); sc.collection.objects.link(H)
    for arm in (src,tgt): arm.data.pose_position='POSE'
    for k in keys:
        c=tgt.pose.bones[tm[k]].constraints.new('COPY_ROTATION'); c.name='rt'; c.target=empties[k]; c.owner_space='WORLD'; c.target_space='WORLD'
    c=tgt.pose.bones[tm['hips']].constraints.new('COPY_LOCATION'); c.name='rt'; c.target=H; c.owner_space='WORLD'; c.target_space='WORLD'
    bpy.context.view_layer.objects.active=tgt
    for o in bpy.data.objects: o.select_set(o is tgt)
    done=[]
    for clip in clips:
        set_action(src,clip); f0,f1=int(round(clip.frame_range[0])),int(round(clip.frame_range[1]))
        set_action(H,None); H.animation_data_clear()
        origin=None
        for f in range(f0,f1+1):
            sc.frame_set(f)
            p=src.matrix_world@src.pose.bones[sm['hips']].head
            if origin is None: origin=p.copy()
            # sources whose rest hips sit at the origin (BVH) animate in absolute floor coordinates
            d=Vector((p[0]-origin[0],p[1]-origin[1],p[2]-s_h))*scale if bvh_like else (p-s_hip0)*scale
            if '--inplace' in flags: d[0]=0; d[1]=0
            H.location=t_hip0+d; H.keyframe_insert('location',frame=f)
        set_action(tgt,None)
        bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.select_all(action='DESELECT')
        for k in keys:
            b=tgt.data.bones[tm[k]]; b.select=True
        bpy.ops.nla.bake(frame_start=f0,frame_end=f1,step=1,only_selected=True,visual_keying=True,clear_constraints=False,use_current_action=False,bake_types={'POSE'})
        bpy.ops.object.mode_set(mode='OBJECT')
        new=tgt.animation_data.action; nm=clip.name; clip.name='src_'+nm; new.name=nm; new.use_fake_user=True; done.append(new)
        set_action(tgt,None)
    for pb in tgt.pose.bones:
        for c in [c for c in pb.constraints if c.name=='rt']: pb.constraints.remove(c)
    for o in srcobjs+list(empties.values())+[H]:
        try: bpy.data.objects.remove(o)
        except Exception: pass
    for act in list(bpy.data.actions):
        if act.name.startswith('src_') or act not in done and '--keep-existing' not in flags: bpy.data.actions.remove(act)
    for act in done:
        t=tgt.animation_data.nla_tracks.new(); t.name=act.name; t.strips.new(act.name,int(act.frame_range[0]),act)
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=85,export_animations=True,
        export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_optimize_animation_size=True,export_yup=True)
    print('OK',out,os.path.getsize(out),'clips',[x.name for x in done]); code=0
except Exception: traceback.print_exc()
finally:
    sys.stdout.flush(); os._exit(code)
```

### `render_glb.py` — Cycles preview of any model (env `CLIP=name`, `HEAD=1`, `W`, `H`)

```python
"""Cycles CPU turntable-ish preview of any GLB/FBX/OBJ. usage: render_glb.py IN OUT.png [frame] [azimuth_deg]"""
import bpy, sys, math, mathutils
src,out=sys.argv[1],sys.argv[2]; frame=int(sys.argv[3]) if len(sys.argv)>3 else None; az=float(sys.argv[4]) if len(sys.argv)>4 else 25
bpy.ops.wm.read_factory_settings(use_empty=True)
ext=src.lower().rsplit('.',1)[-1]
if ext in('glb','gltf'): bpy.ops.import_scene.gltf(filepath=src)
elif ext=='fbx': bpy.ops.import_scene.fbx(filepath=src)
elif ext=='obj': bpy.ops.wm.obj_import(filepath=src)
elif ext=='blend': bpy.ops.wm.open_mainfile(filepath=src)
sc=bpy.context.scene
import os
if os.environ.get('CLIP'):
    for o in bpy.data.objects:
        if o.type=='ARMATURE':
            if not o.animation_data: o.animation_data_create()
            for t in o.animation_data.nla_tracks: t.mute=True
            act=bpy.data.actions[os.environ['CLIP']]; o.animation_data.action=act
            if getattr(act,'slots',None):
                try: o.animation_data.action_slot=act.slots[0]
                except Exception as e: print(e)
if frame is not None: sc.frame_set(frame)
bpy.context.view_layer.update()
mn=mathutils.Vector((1e9,)*3); mx=mathutils.Vector((-1e9,)*3)
for o in sc.objects:
    if o.type=='MESH' and o.visible_get() and o.name.lower().find('icosphere')<0:
        for c in o.bound_box:
            w=o.matrix_world@mathutils.Vector(c)
            for i in range(3): mn[i]=min(mn[i],w[i]); mx[i]=max(mx[i],w[i])
ctr=(mn+mx)/2; size=max((mx-mn)); print('bbox',[round(x,2) for x in mn],[round(x,2) for x in mx])
import os
if os.environ.get('HEAD'):
    ctr[2]=mx[2]-0.085*size; size=size*0.2
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
a=math.radians(az); d=size*1.35
cam.location=ctr+mathutils.Vector((math.sin(a)*d,-math.cos(a)*d,size*0.25))
cam.rotation_euler=(ctr-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.clip_end=d*10; cam.data.clip_start=d/1000
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); sun.data.energy=3; sun.rotation_euler=(math.radians(50),0,math.radians(30)+a); sc.collection.objects.link(sun)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0.55,0.6,0.7,1); w.node_tree.nodes['Background'].inputs[1].default_value=0.9
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=False; sc.cycles.device='CPU'
sc.render.resolution_x=int(os.environ.get('W',640)); sc.render.resolution_y=int(os.environ.get('H',800)); sc.render.filepath=out
bpy.ops.render.render(write_still=True)
```

### `exr_to_jpg.py` — HDR/EXR sky → tone-mapped JPG background

```python
"""HDR/EXR equirect -> tone-mapped JPG (for scene.background) usage: exr_to_jpg.py IN OUT.jpg [width] [exposure_stops]"""
import bpy, sys, numpy as np
src,out=sys.argv[1],sys.argv[2]; w=int(sys.argv[3]) if len(sys.argv)>3 else 4096; ev=float(sys.argv[4]) if len(sys.argv)>4 else 0
img=bpy.data.images.load(src); W,H=img.size; a=np.empty(W*H*4,dtype=np.float32); img.pixels.foreach_get(a); a=a.reshape(H,W,4)
rgb=a[...,:3]*(2.0**ev); print('range',float(rgb.min()),float(rgb.max()),'mean',float(rgb.mean()))
rgb=rgb/(1.0+rgb)                       # Reinhard
rgb=np.clip(rgb,0,1)**(1/2.2)
from PIL import Image
im=Image.fromarray((rgb[::-1]*255).astype('uint8')); im=im.resize((w,w//2),Image.LANCZOS); im.save(out,quality=90); print('saved',out,im.size)
```

### `kokoro_say.py` — offline neural speech (only if the owner asks for voices)

```python
"""usage: kokoro_say.py MODEL_DIR OUT.wav VOICE "text" [speed]"""
import sys, time, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
d,out,voice,text=sys.argv[1:5]; speed=float(sys.argv[5]) if len(sys.argv)>5 else 1.0
k=Kokoro(d+'/kokoro-v1.0.onnx', d+'/voices-v1.0.bin')
if voice=='LIST': print(sorted(k.get_voices())); sys.exit()
t=time.time(); s,sr=k.create(text, voice=voice, speed=speed, lang='en-us' if voice[0]=='a' else 'en-gb')
sf.write(out,s,sr); print(out, round(len(s)/sr,2),'s audio', sr,'Hz, synth', round(time.time()-t,1),'s', 'peak',round(float(np.abs(s).max()),2))
```

---

## Corrections from first real use (The Vanished, Dec 2026)

Found while actually shipping the sources above in a game. Read these before repeating the pipelines.

- **Animation retarget:** Universal Animation Library 2 uses different bone names from library 1. The fixed script is
  `the-vanished/assets/models/cast_real/build/retarget2.py`; use that one, not the first recipe.
- **Rigged models and `gltf-transform optimize`:** always pass `--flatten false --join false` on anything with a skeleton.
  The defaults re-parent and merge skinned meshes and break the rig.
- **MakeHuman / MPFB clothes:** MPFB does not remove the body under the clothing. Hide or delete the covered body faces
  yourself or skin pokes through when the character moves.
- **Hair cards:** convert hair textures to WebP with an exact-alpha step. A normal lossy convert leaves a dark fringe.
- **MakeHuman rigs cost draw calls:** 5–7 meshes each and skeletons cannot be shared. Fine for a handful on screen, heavy
  for a crowd (the Rome arena went from 300 to 386 draw calls on Low). Fix is one texture atlas per character at build time.
- **Photographed skies:** judge each one in the scene against the procedural sky. A flat-haze golden-hour photo lost to
  the procedural cloud deck for Rome and was left out. Keep the procedural sky as the automatic fallback.
- **Sound:** ESC-50 has usable CC0 clips (check the per-clip licence column; only some are CC0). Alexander Nakarada music
  is CC BY, so it needs a credit line, not CC0. Encode loops with a loop-aware AAC step, or the encoder padding makes an
  audible gap at the seam.
- **Voices:** Kokoro lines are wired behind a setting that is off by default. The owner dislikes synthesized voices;
  do not turn them on without him hearing samples first.

## Voices that work: ElevenLabs through the owner's Chrome (Drawbridge Dilemma 2.0, 23 Dec 2026)

- He asked for ElevenLabs voices and is on the Starter plan (40,000 credits a month, about 1 credit per character; music 900 credits a minute per version; sound effects 68 credits for four takes).
- Record one voice per generation: put every line for that character in one text box, each ending in `[long pause]`, with v4 delivery tags such as `[deadpan]`. Download one MP3 per character.
- Split it with faster-whisper word timings plus ffmpeg `silencedetect`, then compare the transcript with the script. 123 of 123 lines split correctly.
- Kenney kits plus the three.js `Water` example and `NeutralToneMapping` give a bright, animated-film look at about 300k triangles a pass.

## Dragon Aces 2.1 · Emberhold Reborn

- [Super Dialogue Audio Pack V1](https://dillonbecker.itch.io/sdap) by Dillon Becker, CC BY 4.0. Human actors, WAV files and a reference sheet. Verified 25 selections across four performers, converted to mono MP3, with matching subtitles. Give the pack and performer credits and document changes.
- [Animated Dragon Three Motion Loops](https://sketchfab.com/3d-models/animated-dragon-three-motion-loops-eca98cf6cd084c1596cecf716e110c29) by LasquetiSpice, CC BY 4.0. The SceneView GLB records author, source and license in asset.extras. Sampled a 49-frame cycle into a 220-joint palette.
- [Coastal Cliff 01](https://polyhaven.com/a/coastal_cliff_01) and [Mountainside](https://polyhaven.com/a/mountainside) by Poly Haven, CC0. Cluster vertices with UVs before instancing these scans. See the [full source credits](dragon-aces-2-1-emberhold-reborn/assets/CREDITS.md).

## The Midnight Reset • coastal ambience and human voices

The waterfront layers [_lynks’ soft rain](https://freesound.org/people/_lynks/sounds/595717/) over [salilnair’s water against rocks](https://freesound.org/people/salilnair/sounds/524688/). Both clips are CC0. Trim and fade the loops, then blend them by distance from the water and reduce their volume inside buildings. For close-up conversations, [Cici Fyre’s mature female clips](https://cicifyre.itch.io/free-voice-clips-pack-mature-female) (CC0) pair well with [Dillon Becker’s Super Dialogue Audio Pack](https://dillonbecker.itch.io/sdap) (CC BY 4.0). Keep the selected performers, the source link, the license and the edits in the game credits. See [the complete credits](the-midnight-reset/assets/CREDITS.md).

## Gridiron Havoc 5.0 • American football

The [American Football Stadium Kit](https://3dassets.dev/packs/american-football-stadium-kit) and [Kayque Rotondo’s rigged characters](https://kkyqr.itch.io/low-poly-characters-rigged-animated) are CC0. Bake the two crowd spectators into four cheer poses and instance them over the front rows. Mix short clips from [practice](https://freesound.org/people/phillyfan972/sounds/322927/), [game night](https://freesound.org/people/cpark12/sounds/648448/) and [a touchdown call](https://freesound.org/people/Sadiquecat/sounds/810902/) under the live action. All three recordings are CC0. Reset trim timestamps before applying fades and check final output levels. See [full credits and licenses](gridiron-havoc-5-rivalry-night/assets/CREDITS.md).

## The Last Will of Magnus Volt • story portraits, rebuilt open-source racer (Dec 2026)

- [Volt 4WD](https://github.com/Xzhisan/volt-4wd) by Wang Sir · Sean (MIT) is a complete neon racer in plain WebGL 2: 40 cars, 9 circuits, replays, touch controls. Its two Suno recordings are licensed separately, so replace the music. Readable source for our edition is in `last-will-of-magnus-volt/source/`.
- **Rocketbox portraits for dialogue scenes:** the `*_facial.fbx` avatars carry the full ARKit face-shape set. Pose the face and body, light with a warm key plus cyan and magenta rims, and render in Cycles at 32 samples with denoising (1–2 minutes each on 2 CPUs). Heads share one UV layout, so wrinkles and heads can be swapped between bodies. Rocketbox clips, fingers included, copy across with no retargeting.
- **Music loops:** encode exactly one loop plus 0.02 s of wrapped audio at each end, and set `loopStart` to .02. See `last-will-of-magnus-volt/assets/CREDITS.md`.

## Snow mountains and riders (proved in Fall Line 2.0, Dec 2026)
- **Rimefall** (github.com/ammosu/rimefall, MIT, copyright 2026 ammosu): plain three.js snow mountain with carved trenches that stay, powder spray, cliffs, forest, crowd, start and finish areas, carving physics and an autopilot. Adapted source is in `fall-line-2/source/src/engine`.
- **Immortalpowder** (MIT, park and grabs) and **apex-overdrive** (MIT, split screen and catch-up AI): good code to read. Skip Immortalpowder's resort map data (ODbL) and apex-overdrive's models.
- Skinned riders: Rocketbox bodies padded, repainted and solved onto the board, `fall-line-2/source/src/racer3d.js`.
- Snow, carve, rail and avalanche recordings: Freesound ids are listed in `fall-line-2/licenses/credits-sound.md`.
- OpenGameArt asks automated agents not to crawl it. Use the CC0 GitHub mirror (zuujis-cc0) or have a person download from the site.

## Pin Havoc 4.0 • bowling (Dec 2026)

- **People without mocap:** Rocketbox adults cut to 23 joints and driven by a small pose table (approach, slide, release, cheer, slump) hold up well; no free bowling motion capture was found. Converter and shirt repaint mask: `pin-havoc/assets/CREDITS.md` lists the avatars.
- **Whole-room baked light:** one mesh, Blender Cycles DIFFUSE bake at 1024 px and 64 samples takes about 45 s a theme on 2 CPUs; 2048 px did not finish in 20 minutes. Store sqrt(light/8) in WebP. Keep close-up surfaces (kickbacks, pit) off the lightmap.
- **Bowling sounds:** CC0 Freesound recordings by CHallSmith (870831, 870832), Rehanjo (593593), ZusIsKing (766871), felix.blume (684422), Santi171 (655945). No clean gutter-ball recording exists; build one from a ball drop plus a roll.
- **freepd.com has closed.** The `SoundSafari/CC0-1.0-Music` mirror is now the only route to that music.
- three.js r128 `PMREMGenerator.fromScene` on a scene of custom shaders gave blown-out reflections; a stand-in room of plain coloured boxes works.
- The League Night bowling kit on itch.io is no longer free (paid download as of 27 Dec 2026).


## Reverse Bowling 2.0 • cartoon game show (Dec 2026)

- **Cartoon people without downloads:** vinyl-toy figures modelled in code (merged vertex-coloured body + two shared arm meshes, 3 draw calls and under 1,800 triangles each, face states swapped as pre-built geometry). 20 on screen in two viewports ran fine. Source: `reverse-bowling` build, actors.js.
- **Instant replay for free:** record each frame's object transforms during the shot, then play them back slowed down with a second camera. No physics re-run needed.
- **Split screen:** one scene, two cameras, `setViewport` + `setScissor`; render the shadow map once per frame (`shadowMap.autoUpdate=false`).
- **Comic sound (all CC0, Freesound HQ previews):** screams (man, woman, old lady, cartoon), swanee whistle, spring boing, crowd gasp/aww/laugh/cheer, game-show stings, bell, buzzer, drumroll, cymbal. IDs in `reverse-bowling/assets/CREDITS.md`.
- **Music:** "Funshine" (Kevin MacLeod, CC0 via the FreePD mirror). The mirror's folder listing cannot be read from the sandbox; fetch raw files by exact title. Titles confirmed present: Funshine, Wakka Wakka, Silly Intro, Stereotype News, Happy Whistling Ukulele, Circus of Freaks, Comic Game Loop - Mischief, Ukulele Song.
- **Loops:** pad 0.06 s of wrapped audio at each end and play with `loopStart`/`loopEnd`; plain MP3 looping clicks.

## APEX THUNDER • Himalayan jet combat (Dec 2026)

- **Safed Sagar** (`2600th/oss-web-3d`, MIT, copyright 2026 Pranshul Chandhok) is a complete WebGPU/WebGL2 MiG-21 combat game over real Kargil elevation. Clone it for the optimized GLBs, terrain packs, Poly Haven ground layers, VFX sprites, star catalogue and audio. APEX THUNDER serves those files from `__cursor/assets/` with relative URLs so the game can sit in a GitHub Pages subdirectory.
- **Aircraft:** "MiG-21 Bison Indian (War Thunder)" by KojfDiscord, CC BY 4.0. Keep the Sketchfab credit, licence link and a note of the web optimizations. Hostile livery is a derivative with markings removed.
- **Ground:** NASA SRTM elevation (public domain) packed as `.stp`; Poly Haven CC0 layers `rock_ground_02`, `rock_face_03`, `cliff_side`, `snow_02`, `grass_ground`, `ganges_river_pebbles`, `gray_rocks`.
- **Audio:** music from VSCO 2 CE and VCSL (CC0); original SFX. Ship both `.webm` and `.m4a`.
- Keep `LICENSE` and `THIRD_PARTY_NOTICES.txt` with the published build. See `apex-thunder/assets/CREDITS.md`.

## Hustler 2.0 • realistic pool halls and 3D rivals (Dec 2026)

- **Rooms:** Poly Haven models and textures lit and baked in Blender (Cycles) to two light textures per room. Each room is 1.2 to 1.6 MB and 35,000 to 71,000 triangles, and draws in 20 to 29 calls with the table. Period photos: Library of Congress, public domain.
- **People:** Microsoft Rocketbox (MIT), re-dressed. Walks and gestures are motion clips; the pool stance is solved live so hands stay on the cue for any aim.
- **Sound:** 61 CC0 Freesound recordings and ten jazz, blues and roots tunes by Kevin MacLeod and Jason Shaw (CC BY 4.0). List in `hustler-2-0/assets/CREDITS.md`.
- **Voices:** ElevenLabs Eleven v4, one take per character with `[long pause]` between lines, then cut and checked against the script.
- **Pool physics, rules and shot controls:** reuse the Byrnes Pool Hall modules in `hustler-2-0/source/src/engine`.
