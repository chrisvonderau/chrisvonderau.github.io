# Sound credits: Fall Line 2.0

All files were edited for this game: trimmed, filtered, levelled and re-encoded as AAC. Nothing here is under a non-commercial licence.
Entries marked CC BY need their credit line shown to players (credits screen).

## Credit lines that must appear in the game
- "Fr, Ski lift, chairlift arriving at the top" by Dan_AudioFile, freesound.org/s/631820, CC BY 4.0 (edited)
- "Landslide.wav" by bikesnbassboi, freesound.org/s/543837, CC BY 4.0 (edited)
- "Crowd Cheering - Ambience and Cheering.wav" by GregorQuendel, freesound.org/s/481775, CC BY 4.0 (edited)
- "Ice Block - Sliding, Crunching, Scraping.wav" by Percy Duke, freesound.org/s/420634, CC BY 3.0 (edited)

## Music (assets/music), 128 kbit/s stereo, -16 LUFS, loops cut on whole bars
| File | Title | Author | Licence | Source | Edit |
|---|---|---|---|---|---|
| race.m4a | Black Diamond | Joth | CC0 1.0 | https://opengameart.org/content/black-diamond | bars 65 to 112 at 143 BPM, starts on the drop, 80.6 s |
| race2.m4a | ld47 drum and bass | bertsz | CC0 1.0 | opengameart.org (exact page link not recorded) | 32 bars at 160 BPM, 48.0 s |
| race3.m4a | 50 Over The Speed Limit | HoliznaCC0 | CC0 1.0 | https://freemusicarchive.org/music/holiznacc0/ | 44 bars at 140 BPM, 75.4 s |
| tricks.m4a | Funky Pop | HoliznaCC0 | CC0 1.0 | https://freemusicarchive.org/music/holiznacc0/ | 36 bars at 121 BPM, 71.4 s |
| free.m4a | Retro Synths | HoliznaCC0 | CC0 1.0 | https://freemusicarchive.org/music/holiznacc0/ | 40 bars at 120 BPM, 80.0 s |
| story.m4a | Unwind | HoliznaCC0 | CC0 1.0 | https://freemusicarchive.org/music/holiznacc0/ | 28 bars at 95 BPM, 70.7 s |
| menu.m4a | Space Ranger (loop) | Nostromo | CC0 1.0 | https://opengameart.org/content/space-ranger | whole 24 bar loop, codec padding removed, 72.0 s |

## Recordings used in assets/sfx (https://freesound.org/s/ID/)
| ID | Recording | Author | Licence | Used in |
|---|---|---|---|---|
| 592379 | Ski passby | cribbler | CC0 | carve, crust, brake, pass |
| 261615 | snow | mannhawks | CC0 | powder, crust |
| 394003 | Skiing (cross country) | DigPro120 | CC0 | groom, brake |
| 593623 | Skates on Ice | Rehanjo | CC0 | ice |
| 420634 | Ice Block - Sliding, Crunching, Scraping | Percy Duke | CC BY 3.0 | ice |
| 655371 | skateboard grinding on metal rail | 21100495 | CC0 | grind, lock |
| 530075 | Metal Scrape | magnuswaker | CC0 | grind, lock, railoff, gate, land_ice |
| 505999 | Howling winter storm ambient sounds | DBlover | CC0 | wind, boost |
| 118259 | Jacket Rustling | pwausc1 | CC0 | jacket, grab, crash |
| 163164 | heavy cloth rustle | jacobzeier | CC0 | grab |
| 346695, 346692 | Body fall 01, 04 | deleted_user_2104797 | CC0 | pop, landings, crash, lock, gate, slab |
| 52143, 52144, 52146 | imp_01, imp_02, imp_12 | blaukreuz | CC0 | pop, landings |
| 162669, 162670 | avl03, avl02 | blaukreuz | CC0 | slab, stones |
| 543837 | Landslide | bikesnbassboi | CC BY 4.0 | rumble |
| 171539 | Handling Snowboard Strap-In Boots Foley | qubodup | CC0 | gate, strap |
| 331719 | Belt Buckle | IndigoRay | CC0 | grab, gate, crash, ui_ok |
| 365132 | Crowd Cheering | SoundsExciting | CC0 | crowd |
| 481775 | Crowd Cheering - Ambience and Cheering | GregorQuendel | CC BY 4.0 | crowd, cheer |
| 673973 | cowbell | WillTaylor | CC0 | bells |
| 631820 | Fr, Ski lift, chairlift arriving at the top | Dan_AudioFile | CC BY 4.0 | lift |

From OpenGameArt (CC0, via the zuujis-cc0 mirror on GitHub): "Race start countdown" by kheetor (beep, go) and "Rumble FX" by cinameng (rumble).

Made for this game with code (sound/build_sfx.py): slam, whoosh, boost_on, boost_empty, check, trick, drum, ui_move, ui_back, radio.

## Rebuild
`python3 -I sound/build_music.py && python3 -I sound/build_sfx.py && python3 sound/manifest.py`, then `python3 tests/sound/run.py`.
Every loop file carries a short wrapped lead-in and tail, and the player loops inside them, so codec padding cannot open a gap.
