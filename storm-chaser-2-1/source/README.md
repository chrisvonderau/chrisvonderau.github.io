# Storm Chaser 2.1 • Cape Fear Intercept

[Play Storm Chaser 2.1](https://chrisvonderau.github.io/storm-chaser-2-1/) · [Play the original](https://chrisvonderau.github.io/storm-chaser/) · [Arcade downloads](https://chrisvonderau.github.io/arcade/)

A Vonderau Games release for desktop. The standalone HTML includes the game, artwork, font, textures, sound and rendering engine. No installation or sign-in is required. Nothing in the build uploads your game, saves or photographs.

## Take your first chase

1. Connect your Xbox controller by Bluetooth or USB. Open the game or your downloaded HTML file in a desktop browser with WebGL 2 and hardware acceleration. Chrome or Edge is recommended. Click the page once for audio if needed, then press a controller button.
2. Select **Career** and **Start chase**. Banks Channel begins outside Wrightsville Beach. Try Rookie with steering assist on. Hold RT and steer with the left stick. Release the stick on gentle bends to let the assist help.
3. Follow the amber marker. Press **A** when the prompt appears within 145 metres. You can arm the probe before reaching the circle. Drive through to drop it. Each probe adds nine seconds of forecast and restores up to 24 points of boost.
4. On this first chase, one probe opens the green relay. Drive through the relay to bank your earnings. Press **B** to target another probe first. A full set earns an extra star. If you pass another site on the same road, A works even with the relay selected.
5. Click the **right stick**, then press **Y** to photograph the storm. The camera returns to driving automatically. A shot worth $450 or more earns an extra star on a successful chase. The news report uses your highest-scoring photo. Save the image locally or replay the storm and truck tracks.
6. Try **Free chase** to experiment with every truck, location, storm and lighting option. Open Pause and choose End free chase for the field report. Career earns money and stars. Free chase is untimed and lets you keep driving after damage.

## Try this on Banks Channel

Arm probe 01, then follow the storm. Check for a pulsing diamond at probe 02. That means the forecast suggests strong winds will pass over the site. Click the right stick when the funnel is about 300 metres away and press Y to shoot. After the camera closes, press A on the approach to 02. Leave the instrument there to capture the peak while you continue to 03 or head for the relay.

## What's new in 2.1

- **Live probes.** Each deployed station keeps sampling until you finish. The bars show current readings. A probe that records at least 67% of the storm's rated wind, rounded to the nearest mph, earns one $250 intercept bonus. The forecast diamond estimates a future opportunity. The actual reading earns the bonus. Career rewards are paid after a successful return.
- **Storm camera.** The focus meter gives you up to four seconds of slow motion and refills out of camera lock. The chase clock still advances. Frame the storm from 240–390 metres for the best base value. A building across the shot reduces the payout. A lightning strike in frame can add $200 before the Mobile Lab multiplier. Required photos need $100. If you reach a photo-locked relay carrying all required data, the truck stops and the camera locks for a final chance before time runs out.
- **Crossing assist.** Within 255 metres of a marked crossing, click the left stick once or press G. Keep accelerating and let the truck brake and steer through the two corners. A steering or brake input cancels the assist. A red countdown warns of a possible core encounter on your current heading. The navigator can suggest a later crossing if it expects strong winds across the next one. A confirmed turn takes priority. The driver chooses when to go.
- **Retries.** Retry same track repeats the storm's path for practicing timing. Lightning and loose debris may change. New storm track varies the path. The results screen shows the payout breakdown and whether you beat your previous mission earnings.

## Driving controls

| Action | Xbox | Keyboard |
|---|---|---|
| Navigate, change setting | D-pad or left stick | Arrow keys |
| Select, back | A, B | Enter, Esc |
| Accelerate, brake and reverse | RT, LT | W, S or up, down |
| Steer | Left stick | A, D |
| Queue or cancel a crossing | Left stick click | G |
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

- 2.1 imports existing 2.0 progress when the browser exposes it at the same origin, then saves under a separate key. Your 2.0 save is left alone. Return with the same browser and address. The local preview and a downloaded HTML file can have separate saves. Private browsing and some file settings can prevent saves.
- For smoother performance select Performance under Settings to reduce resolution and disable live reflections. Reduced lightning is available. The game contains lightning, sudden sounds and fast motion.
- Radio captions are built in. Speech uses a local US English browser voice where available. Vibration depends on the controller, operating system and browser. For input trouble, reconnect the controller, focus the game and press a button. Disconnecting a controller during a drive pauses play.
- The four districts are fictional interpretations of Wrightsville Beach, Wilmington, Carolina Beach and Pender County. The roads, chase conditions, storm tracks, damage and forecasts are designed for play. This is an arcade game. Never use it as real storm guidance.

## Source, local build and checks

From the source folder run `python3 build.py` to create index.html. Open the file directly. Optionally run `python3 serve.py` to host it only on this computer at http://127.0.0.1:8385/. No deployment is required.

The optional checks use Node, Playwright and Chromium. Set CHROME_PATH if you use a separate Chromium executable. The checks use disposable browser contexts.

| Run from source | Coverage |
|---|---|
| `node qa/play.cjs` | Two simulated controllers, 3-star opening run, rumble request, disconnection and Free chase |
| `node qa/features.cjs` | Save import, speed, intercept payout, camera, track retry, assisted crossing, last-chance photo |
| `node qa/profile.cjs` | Purchases, storage and menu layout |
| `node qa/keyboard.cjs` | Keyboard and mouse with live frame timing |
| `node qa/campaign.cjs` | 12 scripted Rookie missions |
| `node qa/levels.cjs` | Three difficulty levels with an upgraded Interceptor on Veteran and Extreme |
| `node qa/cross.cjs` | Isolated crossing simulation without scenery, using a full-throttle Scout and synthetic photo credit |
| `node qa/gallery.cjs` | Gameplay screenshots |

The simulation checks use controlled timing. They do not measure performance on your computer. Physical pairing, controller feel and actual vibration need hands-on testing.

## Credits

- Original game code, storm effects, vehicle models, environments and procedural audio for Vonderau Games. Generated title artwork, cloud panorama and pine foliage were created for this edition.
- Three.js under the MIT license and Barlow Condensed under the SIL Open Font License. See assets/license.txt and assets/ofl.txt. The standalone build embeds both notices.
- [Asphalt 02](https://polyhaven.com/a/asphalt_02) from Poly Haven, CC0. Terrain surface reused from The Rift Basin collection.
- [Rain and thunder](https://commons.wikimedia.org/wiki/File:Rain_and_thunder.ogg) recorded by Caesar in Sundbyberg, Sweden, released into the public domain. Embedded as an ambient layer alongside synthesized effects.
