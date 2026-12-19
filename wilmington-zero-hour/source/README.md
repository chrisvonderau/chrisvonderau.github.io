# Wilmington — Zero Hour 1.1

## Play

Open the standalone HTML file in a WebGL 2 desktop browser. All art, audio synthesis, fonts and game code are bundled. This is an evacuated, fictional arcade district inspired by Wilmington. Buildings and physics are stylized.

For an Xbox controller, connect it before starting, focus the game and press a button. A starts the selected mode. Use left or right on the D-pad to change modes. Y opens controls. View opens settings. For mouse aiming, click inside the game. If the browser disallows pointer lock, use the arrow keys to aim and Z to fire.

| Action | Xbox | Keyboard / mouse |
|---|---|---|
| Move and look | Left and right sticks | WASD and mouse or arrows |
| Sprint | Left stick click | Left Shift |
| Shoot and zoom | RT and LT | Left and right click |
| Change weapon | LB / RB | Q / E, scroll or 1–9 |
| Pause to pick a weapon in solo | View | Tab |
| Toggle third person | Y | V |
| Toggle flight | X | F |
| Go up or down in flight | A / B | Space / C |
| Change lighting | D-pad up | L |
| Slow motion in solo | D-pad down | T |
| Save a clean screenshot | Right stick click | P |
| Pause | Menu | Esc |
| Menus | Up / down, A, B | Up / down, Enter, Esc |

In a duel with a single gamepad, the keyboard controls the left player and the pad controls the right. Two gamepads control the two sides in browser order. Select Finish & review from Pause for the drone replay. The replay follows recorded impacts. Particle positions can vary. Settings and the timed best score use browser-local storage when available. The new scoring system has a separate record.

## Suggested first session

1. Try Free destruction. Take a shot with the kinetic cannon, switch to Sonic pulse and see how a larger opening changes your route through a block.
2. Play Precision demolition. Water Street, Front Street and Second Street each have three marked buildings. The sight forecasts a clean shot or stray damage at the current aim point. Clear a job to unlock the next one in this run.
3. Try Million dollar minute. Land successive hits on fresh sections within 4.2 seconds. The sixth hit reaches 2×. A miss breaks the streak. Bronze starts at $250,000, silver at $600,000 and gold at $1 million. Shots already in flight at the buzzer still count.

## Rebuild and verify

From this folder, run Python 3 with the command below. The build uses the standard library.

    python3 build.py

Open the resulting index.html. For the optional scripted checks, run the following command and open checks.html in a foreground tab.

    python3 build.py --test

The test page uses simulated controller states, launches scripted scenes and reports its checks on screen. Use a desktop browser with hardware acceleration. Check physical controller pairing and rumble separately. For a local web server, run the following command in this folder and visit http://127.0.0.1:8080/.

    python3 -m http.server 8080 --bind 127.0.0.1

## Credits

Three.js is included under the MIT license in license.txt. Barlow Condensed is included under the SIL Open Font License in ofl.txt. The sky and surface textures use Poly Haven CC0 assets [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky), [Brick Wall 001](https://polyhaven.com/a/brick_wall_001) and [Asphalt 02](https://polyhaven.com/a/asphalt_02).
