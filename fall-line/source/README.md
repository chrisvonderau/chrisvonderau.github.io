# Fall Line 1.0 • World Snowboarding

[Play Fall Line](https://chrisvonderau.github.io/fall-line/) · [Vonderau Games](https://chrisvonderau.github.io/) · [Download from the Arcade](https://chrisvonderau.github.io/arcade/)

Begin with **Alta → Free ride → Drop in**. The board accelerates under gravity. Aim between the red or blue gates and ride straight onto a turquoise ramp. Once airborne, hold a grab, then release your turn as the board lines up downhill. Try Cardrona for bigger air.

## Controls

| Action | Xbox | Keyboard |
| --- | --- | --- |
| Choose a mountain or change a setting | D-pad left and right | Left and right arrows |
| Move through choices | D-pad up and down | Up and down arrows |
| Select or return | A or B | Enter or Escape |
| Carve or spin in the air | Left stick | A and D or left and right arrows |
| Tuck or brake | RT or LT | W and S or up and down arrows |
| Jump | A | Space |
| Grab | LB or RB | Q or E |
| Front or back flip | Right stick up or down | I or K |
| Change camera | Y | C |
| Return to the course | X | R |
| Pause | Menu | Escape |

On Mac, use a WebGL 2 browser, pair the controller and press a button while the page has focus. Click or tap once to enable sound if needed. Controller vibration varies by device. On iPhone and iPad, use the play link in landscape. Steer and tuck with both thumbs. Touch steering also spins in the air. In Rider & settings, choose Eco graphics for lower power use.

## Ride all four mountains

- **Alta, Utah • Ghost Powder** has a wide opening bowl. This is a fictional snowboarding run in a region where the real Alta Ski Area is ski-only.
- **Whistler, Canada • Cedar Run** winds through snow and trees.
- **Chamonix, France • Glacier Express** has the steepest piste, with less grip.
- **Cardrona, New Zealand • Southern Air** has the closest-spaced ramps.

Free ride scores gates and tricks. Gate rush rewards the fastest adjusted time. A miss adds three seconds. Trick attack scores airtime, grabs and rotations. World tour starts on the selected mountain and adds scores across four stages. A fall or reset adds two seconds to timed events. Landing sideways can break a combo. The best-run ghost and records use browser storage when available. An offline copy has its own save history.

The routes are original designs using adapted regional elevation data for scenery. The game is for entertainment. No resort sponsorship or trail accuracy is implied.

## Offline and source

Open the downloaded HTML in a WebGL 2 desktop browser for offline play. To rebuild from source, run `python3 build.py` in the folder containing this file, then open the resulting index.html. The optional `python3 serve.py` serves just the game at http://127.0.0.1:8397/. No game service or API key is needed.

Tests in qa use Node, Playwright and Chromium. Set CHROME_PATH to a Chromium executable if necessary. With the local server running, run `node qa/screen.cjs`, `node qa/mobile.cjs`, `node qa/controller.cjs`, `node qa/runs.cjs` and `node qa/live.cjs`. These tests include simulated controller and touchscreen input. Physical hardware testing is separate.

See Credits.md for source information. Third-party license texts are included with the assets and in the standalone HTML.
