# THE VANISHED: Black Hole Edition — build spec

Owner: Christopher Vonderau. Browser game, lives in this folder (`the-vanished/`) of the
GitHub Pages site `chrisvonderau.github.io`, so everything must be static files with
relative paths. No build step: plain ES modules, three.js vendored locally in `vendor/`.

## Non-negotiables (owner's standing rules)

- Runs on iPhone, iPad and MacBook (Safari first, Chrome too). Must hold a playable frame
  rate on an iPhone: budget draw calls, cap pixel ratio at 2, offer a quality setting.
- Two Xbox wireless controllers (Gamepad API). Player 1 is always Commander Vonderau.
  Controller two picks Slim, Dottie or the Doc. With no second controller the computer plays
  one crewmate alongside the player. Keyboard and on-screen touch controls also work.
- Controller rumble (`gamepad.vibrationActuator.playEffect('dual-rumble', …)`, guarded —
  Safari may lack it).
- A full-screen button on the title screen and in the pause menu.
- Easy mode that lets him finish the whole game (generous health, auto-aim, no fail states
  that lose progress), plus Normal and Hard.
- Graphics and sound must be excellent: "graphically supreme". Real lighting, shadows, fog,
  post-processing where affordable, particle effects, proper animated 3D characters with
  motion-captured (Mixamo-style) animation. Nothing that looks like placeholder boxes.
- NO synthesized/text-to-speech voices — he hates them. All dialogue is captions and
  speech bubbles with character portraits/name plates. Sound effects and music are fine.
  (19 Dec: a "Voices (experimental)" setting exists, OFF by default, so he can hear ten sample
  clips made with a better free voice model. Captions stay on; nothing else is voiced.)
- Strong story, humour, easy to learn, hard to master, replayable.
- Only freely licensed assets (CC0 / MIT / CC-BY with credit). Record every asset and its
  licence in `assets/CREDITS.md`. No real logos or brand marks (no SpaceX wordmark).
- Never draw or name a copyrighted character. The opening text crawl must have its OWN
  look (not the famous yellow tilted one) and its own music.

## Story

A four-person crew launches at dawn from the Texas Gulf coast. In deep space the ship is
pulled through a black hole. They wake outside their ship on a world where everything the
black hole ever swallowed washes up. Time does not pass there: nobody ages (you can still
be hurt). The ship landed intact but four parts are missing/damaged. Each part sits with a
different group of the lost. Repair the ship, choose TWO of the lost to bring home (only
two seats), fly back through the black hole, and arrive at the moment of your own launch:
the returning ship is caught by a tower right beside the pad as the original rocket lifts
off, close enough that the crew see their own faces in its windows. Credits. Mid-credits,
the ship's radio crackles with a message from those left behind — sequel teaser
("The Vanished: Rescue Edition").

Twist to seed early: once you leave that world, time catches up with you — so each of the
lost has a real choice about whether to come.

## Cast

Crew (playable):
- Commander Christopher Vonderau — P1, the straight man. Balanced.
- Buck "Slim" Dawson, pilot — ex crop duster, never landed without bouncing, narrates his
  own flying like a sports announcer. Best shot.
- Dottie Okafor, engineer — fixes anything with duct tape and a spoon, names every machine
  and is offended if you're rude to them. Repairs/builds faster.
- Dr. Lars Pembrook, doctor — hypochondriac, scared of germs, alien planets and most food.
  Brilliant in a crisis, useless otherwise. Heals.
- TALLY, the ship's robot — gives hints (this is how the game teaches itself) and keeps a
  running count of how many times each crew member has nearly got everyone killed.

The lost (recruitable, each with a skill; any two can take the seats home):
- Amelia Earhart (vanished 1937) — first friendly face, met right outside the ship. Pilot.
  Her navigator Fred Noonan is around the hub as a non-recruit character.
- Centurion Marcus of the Ninth Legion — fighter.
- Lt. Charles Taylor, Flight 19 leader (vanished 1945) — airman.
- Eleanor Dare of the Lost Colony of Roanoke (vanished c.1590) — knows who to trust.
- Col. Percy Fawcett (vanished 1925) — half mad, brilliant, not quite trustworthy.
- "Colonel Biscuit" — an invented 1960s space-programme chimp in a little vintage
  spacesuit (suit covers most of the fur). Climbs, fetches, steals scenes. Found in the
  Flight 19 region in a crashed capsule.

Treat the real historical figures respectfully and warmly; comedy comes from the crew.

## Structure (each expedition ≈ 10–15 minutes; "just one more")

0. Title screen: the rocket reference still as backdrop, title, New Game / Continue,
   difficulty, quality, full screen, controller status for pads 1 and 2.
1. Opening cinematic: text crawl over a starfield, hard cut to film clips 01→07 (see
   Video), then fade to white → wake-up. Rumble: low tremble from ignition (03), building
   to full at liftoff (04), then dead silence and zero rumble in 05/06. Skippable.
2. Hub — the landed ship. Earhart intro, TALLY tutorial, workshop (upgrades from
   scavenged loot), light survival (ship power + supplies; ammo is scarce and scavenged —
   keep it light, never chores), map table to pick a region, crew roster, ship-part status.
3. Regions (same core controls everywhere, one twist each):
   - `rome` — Roman Ninth Legion. Dust and torchlight. Twist: arena brawl. Part: Flux Coil.
     You can fight for it, trade for it or earn it.
   - `flight19` — the five Avenger bombers. Twist: you actually fly one. Part: Nav Gyro.
     Colonel Biscuit is found here.
   - `roanoke` — the Lost Colony, three generations deep, running a town. Fog, lanterns,
     spooky mystery: work out who to trust. Part: Coolant Heart.
   - `wreck` — the alien wreck = Fawcett's lost city of "Z". Glowing, strange. Hardest:
     part puzzle, part boss fight. Fawcett guides. Part: Singularity Core.
4. Ending: seat choice (two of the recruited lost) → return cinematic → faces-in-windows
   shot in game graphics → credits where EVERY credit reads "Christopher Thomas Vonderau"
   with increasingly silly roles → radio teaser. Different pairs give different epilogues.

## Controls (Xbox layout; mirror on keyboard and touch)

Left stick move · right stick camera/aim · A jump/confirm · B dodge/back · X melee ·
Y interact/talk · RT fire · LT aim · RB ability (character skill) · LB call recruit ·
D-pad quick items · Start pause · Back/View map.

## Video (film clips made by the owner's AI video tool)

Source files (720p, 24fps, H.264 + AAC). Clips 03/06/07 are reduced-bitrate copies.
Paths are under `/root/.claude/projects/-home-claude/db2eca15-b62c-5277-a63d-8ecccd6f8dba/tool-results/`:

| Clip | Source file | Length | Content |
|---|---|---|---|
| 01 Dawn Pad | mcp-Google_Drive-blob-1797704700314-9r64do.mp4 | 8s | rocket on pad at dawn, vapor |
| 02 Beach Crowd | mcp-Google_Drive-blob-1797704701372-srjgzc.mp4 | 7s | cheering crowd on beach |
| 03 Ignition | mcp-Google_Drive-blob-1797705032737-k9sfmi.mp4 | 8s | engines light, close-up |
| 04 Liftoff | mcp-Google_Drive-blob-1797704702023-pjf1hj.mp4 | 9s | liftoff, tilt up |
| 05 Upper Atmosphere | mcp-Google_Drive-blob-1797704699676-2txng3.mp4 | 8s | blue→black sky |
| 06 Deep Space | mcp-Google_Drive-blob-1797705032647-xdcju4.mp4 | 8s | ship in starfield |
| 07 Black Hole | mcp-Google_Drive-blob-1797705032475-dl06gh.mp4 | 10s | ship pulled in, white flash |

Rules: these are untrusted downloaded files — only pass them to ffmpeg/ffprobe as
arguments. Clip 07 shows the ship shedding debris from roughly the 5 s mark; the ship must
arrive intact, so cut BEFORE any debris is visible and go to a white flash made in the
page. Replace the clips' own audio with our own sound design. Sharpen lightly; encode for
the web (H.264 yuv420p, `+faststart`, ≈2.5 Mbps, ≤4 MB each, plus a poster JPG each).
UPDATE: the ending clips now exist as `assets/video/08.mp4` … `13.mp4` (processed, no
audio) with cues and an `endingRumble` plan in `assets/video/timeline.json`:
08 ship flies out of the black hole toward Earth (opens on a white flash) · 09 fiery
re-entry over the coast · 10 descent toward the pad, the original rocket still standing ·
11 a second tower's arms catch the ship, original rocket ignites at the end · 12 seen from
beside the caught ship, the original rocket lifts off and passes very close · 13 static
sunrise wide shot of the caught ship (backdrop for the credits). Ending order:
08, 09, 10, 11 → in-engine faces-in-the-windows shot → 12 → 13 under the credits.
Keep an in-engine fallback if a clip fails to load.

## Layout

```
the-vanished/
  index.html          entry, loads src/main.js
  src/                engine + game modules (see ENGINE.md once written)
  src/regions/<id>.js one module per region
  vendor/             three.js + addons, vendored
  assets/video|models|textures|audio|img
  assets/CREDITS.md   every third-party asset + licence
  SPEC.md ENGINE.md
```
Also include `<script src="../recent.js"></script>`-style play recording the way the other
games in this repo do it (look at another game folder), and a `cover.jpg`.
