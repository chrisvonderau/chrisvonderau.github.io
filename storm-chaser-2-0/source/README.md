# Storm Chaser 2.0 • Cape Fear Intercept

A Vonderau Games desktop review build. The standalone HTML includes the game, artwork, font, textures, sound and rendering engine. No installation or sign-in is required. Nothing in the build uploads your game, saves or photographs.

## Take your first chase

1. Connect your Xbox controller by Bluetooth or USB. Open the local preview in a desktop browser with WebGL 2 and hardware acceleration. Chrome or Edge is recommended. Click the page once for audio if needed, then press a controller button.
2. Select **Career** and **Start chase**. Banks Channel begins outside Wrightsville Beach. Try Rookie with steering assist on. Hold RT and steer with the left stick. Release the stick on gentle bends to let the assist help.
3. Follow the amber marker. Press **A** when the prompt appears within about 75 metres. You can arm the probe before reaching the circle. Drive through to drop it. Each successful probe adds nine seconds to your radar forecast.
4. On this first chase, one probe opens the green relay. Drive through the relay to bank your earnings. Press **B** to target another probe first. A full set earns an extra star.
5. Click the **right stick**, then press **Y** to photograph the storm. The camera returns to driving automatically. A shot worth more than $140 earns an extra star on a successful chase. The news report uses your highest-scoring photo. Save the image locally or replay the storm and truck tracks.
6. Try **Free chase** to experiment with every truck, location, storm and lighting option. Open Pause and choose End free chase for the field report. Career earns money and stars. Free chase is untimed and lets you keep driving after damage.

## Driving controls

| Action | Xbox | Keyboard |
|---|---|---|
| Navigate, change setting | D-pad or left stick | Arrow keys |
| Select, back | A, B | Enter, Esc |
| Accelerate, brake and reverse | RT, LT | W, S or up, down |
| Steer | Left stick | A, D |
| Look around | Right stick | Left, right and I, K in solo |
| Arm or drop a probe | A | Space |
| Toggle relay and bonus probes | B | E |
| Cycle available destinations | D-pad up | R |
| Recover truck | D-pad down | T |
| Change chase, cockpit or high camera | X | C |
| Lock camera on the storm | Right stick click | V |
| Take photo | Y | P |
| Boost, handbrake | RB, LB | Shift, Q |
| Radar, pause | View, Menu | Tab, Esc |
| Fullscreen, sound | Header buttons | F, M |

## Career and field notes

Complete each chase to unlock the next. Later assignments require extra readings, an inland finish or a photo worth at least $100. Higher difficulty increases the minimum probe count and shortens the time available. Earnings buy the Mobile Lab and Interceptor plus shared armor, engine and tire upgrades. Your garage choice applies to the career. Select a truck separately for Free Chase.

On the map the amber numbers mark probe sites and the green R marks the relay. The white trail records the truck. Blue sections indicate floodwater. Open the map to change your destination. Slow down well before a junction and turn where the chevrons point. On the coast, the inland lane is west of the main road. If stuck, recover to the nearest road for a three-second career penalty.

## Driver and spotter

Change Crew to **Driver + spotter**. Both players share one truck and screen. Use two standard gamepads or a controller for the driver and the keyboard for the spotter. The spotter controls the blue cursor on the full-route radar using the second left stick or I/J/K/L. X or H marks a pin. A or U deploys a probe. Y or O takes a photo. D-pad up or N changes target. The second controller can also aim with its right stick and click to lock onto the storm.

## Local settings and limits

- Progress is stored under a separate 2.0 save key in browser storage. Return with the same browser and address. The local preview and a downloaded HTML file can have separate saves. Private browsing and some file settings can prevent saves.
- For smoother performance select Performance under Settings to reduce resolution and disable live reflections. Reduced lightning is available. The game contains lightning, sudden sounds and fast motion.
- Radio captions are built in. Speech uses a local US English browser voice where available. Vibration depends on the controller, operating system and browser. For input trouble, reconnect the controller, focus the game and press a button. Disconnecting a controller during a drive pauses play.
- The four districts are fictional interpretations of Wrightsville Beach, Wilmington, Carolina Beach and Pender County. The roads, chase conditions, storm tracks, damage and forecasts are designed for play. This is an arcade game. Never use it as real storm guidance.

## Source, local build and checks

From the source folder run `python3 build.py` to create index.html. Open it directly or run `python3 serve.py` to host that file on this computer at http://127.0.0.1:8384/. Use the existing preview if the port is already in use. Neither script publishes anything.

Optional checks use Node, Playwright and a Chromium browser. Install Playwright and Chromium separately for development. Set CHROME_PATH to a Chromium executable if needed. Run `node qa/play.cjs`, `node qa/campaign.cjs`, `node qa/profile.cjs`, and, while the local preview is running, `node qa/keyboard.cjs`. The gallery script captures gameplay for visual review.

A scripted driver completed the 12 Rookie missions with controlled timing. Simulated standard Xbox inputs completed a three-star two-player opening mission, including steering, triggers, boost, radar, pause, probes and storm photography. The game requested vibration and paused when a simulated controller disconnected. Keyboard and mouse interactions were checked on the preview. Physical gamepad pairing, actual vibration and frame rates on individual computers require hands-on testing.

## Credits

- Original game code, storm effects, vehicle models, environments and procedural audio for Vonderau Games. Generated title artwork, cloud panorama and pine foliage were created for this edition.
- Three.js under the MIT license and Barlow Condensed under the SIL Open Font License. See assets/license.txt and assets/ofl.txt. The standalone build embeds both notices.
- [Asphalt 02](https://polyhaven.com/a/asphalt_02) from Poly Haven, CC0. Terrain surface reused from The Rift Basin collection.
- [Rain and thunder](https://commons.wikimedia.org/wiki/File:Rain_and_thunder.ogg) recorded by Caesar in Sundbyberg, Sweden, released into the public domain. Embedded as an ambient layer alongside synthesized effects.
