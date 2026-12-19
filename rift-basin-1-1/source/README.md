# The Rift Basin 1.1

[Play The Rift Basin 1.1](https://chrisvonderau.github.io/rift-basin-1-1/) · [Play the original](https://chrisvonderau.github.io/rift-basin/)

A compact first-person expedition for one explorer or two players on one computer. No upload, analytics, sign-in or remote assets are required.

## First launch

Download the game from [Vonderau Games Arcade](https://chrisvonderau.github.io/arcade/) and open the HTML file with a current desktop version of Chrome or Edge with hardware acceleration enabled. To play from source, run python3 build.py and then python3 serve.py from this folder and open http://127.0.0.1:8381/ on this computer. This local preview serves only the game. To make a fresh single-file build, run python3 build.py here. The resulting index.html includes all media.

Click once inside the game to unlock sound. Connect the Xbox controller by USB or Bluetooth and press A. The footer should change from Xbox ready to Controller connected. Select New expedition, then Begin. In a browser that restricts gamepad access from local files, use the loopback preview and keep the tab in focus. Vibration depends on the browser and controller. Radio speech uses a local English system voice when available. Subtitles and the field journal preserve the dialogue.

For two explorers select Players and choose Split screen. Two gamepads are supported. With just one pad in split screen, the keyboard controls the first explorer and the pad controls the second. Both players share resources, the story and menus. Stay close enough to revive each other.

| Action | Xbox | Keyboard and mouse |
|---|---|---|
| Move and look | Left and right sticks | WASD and mouse or arrow keys |
| Sprint | Hold LB | Hold Shift |
| Toggle sneak | B | C |
| Jump or skip a cinematic | A | Space to jump, Enter to skip |
| Interact, salvage, rotate a mirror or revive | X | E |
| Scan wildlife | Hold LT | Right mouse or Z |
| Launch a flare | RT | Left mouse or F |
| Throw a scent lure | Y | Q |
| Toggle lamp | RB | L |
| Face the next objective | Click right stick | R |
| Use a medical kit | D-pad up | H |
| Craft | D-pad down | Tab |
| Map and journal | View | M |
| Pause and save | Menu | P or Escape |
| Menu navigation and tuning | D-pad, A and B | Arrows, Enter and Escape |

## Field notes

Find the orange radio case in front of the aircraft. Striped cases provide salvage and supplies. If you hear a hunter, crouch, throw a lure away from your path or use a flare. Save some flares for the relay station. In a storm, rain masks sprinting and the river rises. The cave and a lit base camp offer protection. Build shelters on dry ground and rest to recover.

Use the map to locate the three black boxes. They unlock an extra choice at the end. Choose Track recorder on the map to mark the nearest remaining box. Center the scanner on an animal for 0.7 seconds to log its species. Each new entry earns one salvage. Find all three species for a medical kit and two bonus flares. 

Once you have the prism, open the map. Choose Track silent cell for a detour to the white dish on the west ridge. Throw a scent lure away from your travel line, then sneak or walk past the distracted animals. If you go straight to the tower, you can power the generator instead. Stay inside the amber posts until the charge completes. At least one explorer must be on their feet inside the ring. Leaving pauses the charge. Story takes 12 seconds, Normal 22, Hard 28 and Nightfall 32.

On either route, match the amber traces to the white traces and transmit. Use Test signal if you get stuck. The mirrors turn one step each time you interact. Use the gate to choose an ending. Return to checkpoint lets you explore from your latest save and try other choices.

Autosaves are kept on this device in this browser, separately from the original game. For a reliable return use the same browser and same address or local file path. Save and exit from Pause before closing. Opening another copy or switching between the file and the local server may show a different checkpoint. New expedition asks before replacing an existing checkpoint.

## Implementation and testing

The source contains an original Three.js game, integrated cover art and foliage, procedural 3D animals and scenery, and sounds and terrain maps reused from the original Rift Basin. The library and Barlow font license notices are in assets and in the packed HTML. The qa folder contains development tests for Chromium with Playwright. These use an isolated test page with simulated standard gamepads and controlled timing. A physical controller and rumble were not tested.

The original v0.8.1 and version 1.0 remain separate. This edition uses its own save slots. This build has no publishing step.

## Repeating the browser checks

Run python3 build.py, then python3 serve.py. With Playwright and its Chromium installed, open a second terminal in this folder and run node qa/verify.cjs, node qa/mechanics.cjs, node qa/walk.cjs, node qa/silent.cjs and node qa/coda.cjs. Set CHROME_PATH if using a separate Chrome executable. The route tests simulate movement on Normal with controlled timing. Focused mechanics tests place characters at test locations. The visual checks in finalcheck.cjs, field.cjs and layout.cjs write screenshots into qa. These tests run in fresh browser contexts.
