# Fall Line 1.1 • World Snowboarding

[Play Fall Line 1.1](https://chrisvonderau.github.io/fall-line/) · [Vonderau Games](https://chrisvonderau.github.io/) · [Arcade downloads](https://chrisvonderau.github.io/arcade/)

For offline play on your Mac, download the game from the Arcade and open the HTML file in a WebGL 2 browser. Everything needed to play is inside the file. Use the same copy and browser to retain your results.

Begin with **Alta → Free ride → Drop in**. The board accelerates under gravity. Aim between the red or blue gates and ride straight onto a turquoise ramp. Once airborne, hold a grab, then release your turn as the board lines up downhill. Try Cardrona for bigger air.

## Controls

| Action | Xbox | Keyboard |
| --- | --- | --- |
| Choose a mountain or change a setting | D-pad left and right | Left and right arrows |
| Move through choices | D-pad up and down | Up and down arrows |
| Select or return | A or B | Enter or Escape |
| Carve or spin in the air | Left stick | A and D or left and right arrows |
| Tuck or brake | RT or LT | W and S or up and down arrows |
| Jump or time a pop on a ramp | A | Space |
| Replay on the results screen | Y | C |
| Exit replay | B | Escape |
| Grab | LB or RB | Q or E |
| Front or back flip | Right stick up or down | I or K |
| Change camera | Y | C |
| Return to the course | X | R |
| Pause | Menu | Escape |

On Mac, use a WebGL 2 browser, pair the controller and press a button while the page has focus. Click or tap once to enable sound if needed. Controller vibration varies by device. For touch play, use landscape in a browser that has loaded the game. Steer and tuck with both thumbs. Touch steering also spins in the air. In Rider & settings, choose Eco graphics for lower power use.

## Ride all four mountains

- **Alta, Utah • Ghost Powder** has a wide opening bowl. This is a fictional snowboarding run in a region where the real Alta Ski Area is ski-only.
- **Whistler, Canada • Cedar Run** winds through snow and trees.
- **Chamonix, France • Glacier Express** has the steepest piste, with less grip.
- **Cardrona, New Zealand • Southern Air** has the closest-spaced ramps.

### Three runs worth trying

1. **Alta • Free ride**. Hold RT through the countdown. Use short movements of the left stick to center the first gate. When POP appears, press A near the lip of the first ramp. An ordinary pass over the ramp still launches you.
2. **Whistler • Gate rush**. Aim at the diamonds. Beat 2:27 for bronze, 2:02 for silver, and 1:46 for gold. Time includes three seconds for each missed gate and two for each fall or reset. Look for the split against your best at each quarter.
3. **Cardrona • Trick attack**. Try an Indy grab on one jump and a Melon on the next. Add a half turn, release the stick when the board lines up and let go of the grab before touching down. Press Y after the finish to watch the best landing in slow motion.

### How scoring works

- **Free ride** pays for gate streaks, center hits and tricks. Plain jumps on flat snow earn nothing. Leave at least 62 m (about 203 ft) between scoring flat tricks.
- **Gate rush** uses the shortest adjusted time. Trick points are disabled.
- **Trick attack** clears the gates. Vary tricks on successive ramps to build flow up to level four. Repetition cuts the payout. Landing sideways can scrub speed or cause a fall. A half turn leaves you riding switch.
- **World tour** starts at the selected mountain. Each stage adds a speed bonus to gates and style, then applies the gate factor. The factor ranges from 50% for zero hits to 100% for a perfect line. You can restart the current stage without losing the previous stages.
- **Records** are local. Each mountain has one medal slot per mode, including a separate World tour stage medal. An improved medal replaces the previous one. The ghost and splits follow the best result for that event. The replay is temporary. Version 1.1 uses separate scores because 1.0 used different scoring rules.

The routes are original designs using adapted regional elevation data for scenery. The game is for entertainment. No resort sponsorship or trail accuracy is implied.

## Offline and source

Open the downloaded HTML in a WebGL 2 desktop browser for offline play. To rebuild from source, run `python3 build.py` in the folder containing this file, then open the resulting index.html. The optional `python3 serve.py` serves just the game at http://127.0.0.1:8398/. No game service or API key is needed.

Tests in qa use Node, Playwright and Chromium. Set CHROME_PATH to a Chromium executable if necessary. With the local server running, run `node qa/screen.cjs`, `node qa/mobile.cjs`, `node qa/controller.cjs`, `node qa/runs.cjs`, `node qa/highlight.cjs`, `node qa/season.cjs` and `node qa/live.cjs`. These tests include simulated controller and touchscreen input. Physical hardware testing is separate. For repeatable physics runs without browser rendering or scenery collisions use `node qa/bench.cjs` and `node qa/tour.cjs`. The asset manifest is checked automatically during the build.

See Credits.md for source information. Third-party license texts are included with the assets and in the standalone HTML.
