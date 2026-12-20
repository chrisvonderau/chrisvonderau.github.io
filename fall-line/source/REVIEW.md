# Fall Line 1.1 | Playtest report

**Verdict.** Keep the four mountains, the downhill camera and immediate access to the slopes. Fall Line 1.0 was easy to pick up, but its two main challenges rewarded the wrong habits. The largest change in 1.1 is what the player has to do to score well.

## How the ride changed

| Test | 1.0 | 1.1 |
|---|---:|---:|
| Whistler Free ride, no steering or throttle | 26 of 26 gates | 12 of 23 gates |
| Whistler Gate rush, following the flags | 24 of 26 gates | 22 of 23 gates |
| Alta Trick attack, repeated jump input | 63,811 pts | 426 pts |
| Alta Trick attack, ramp spins with alternating grabs | 17,510 pts | 6,863 pts |
| Alta opening frame, renderer draw calls | 319 | 164 |
| Alta opening frame, triangles | 562,326 | 438,998 |

The first four comparisons use repeatable 120 Hz physics runs with the same input strategies and course boundaries. Those fixtures omit scenery collisions. The point scales and courses changed between versions. The meaningful comparison is which strategy wins within each build. A timed jump on a ramp can still score during the repeated-input test.

The last two measurements use the same desktop opening view at 1200 × 700, High graphics, in Chromium with software WebGL. Batching the lift and the rider’s rigid gear and skipping off-camera mountain tiles reduces drawing work. These counts do not measure frame rate on an Apple device.

## What to look for

**Choosing a line.** Whistler now rewards deliberate edge changes. The distance diamond follows the actual target. It can be disabled from Rider & settings. Carve assist still helps new riders. Try the same course with assist off after learning the flags.

**Committing to a trick.** The board launches automatically from ramps. Time the jump near the lip for more height. Watch the landing meter as you release the stick. A poorly aligned landing costs speed and a sideways impact causes a fall. Landing a 180 changes the leading foot. Repeating the same trick reduces its value. A switch of grab or rotation builds flow.

**A reason for a second run.** The results show the next medal target, personal best comparison, and a short replay. Three sector splits compare with the best previous run. Gate rush uses time only. Trick attack removes the slalom flags. World tour scores speed and tricks across four stages and applies a gate accuracy factor. The 16 mountain and mode records are separate from 1.0.

## Verification and limits

- The built game completed all 16 mountain and mode combinations with course obstacles enabled. The season suite checked 71 conditions, including separate records, penalties, switch landings, braking, replay integrity and time rounding.
- A separate 25-check simulated Xbox test covered menu input, analog steering and triggers, jumps, grabs, camera, reset, pause, disconnect, recovery and ghost loading. Keyboard and emulated touch were also tested in Chromium.
- The Cardrona replay test checked a timed takeoff, a medal-winning run, exit controls, unchanged score and a comparison against the next run.
- The game remains an arcade interpretation. Mountain backdrops use adapted terrain data and the routes are fictional. The remaining hardware checks are physical Xbox feel, Safari on Apple devices and sustained performance under battery power.

**Recommended first run.** Try Cardrona in Trick attack. After the finish, press Y to watch the replay. Then try Whistler in Gate rush and compare the steering with 1.0.
