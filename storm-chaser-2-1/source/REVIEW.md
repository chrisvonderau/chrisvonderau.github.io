# Storm Chaser 2.1 · Play and design review

**Verdict** — Keep the short chases, the truck handling and the driver–spotter pairing. Make every sensor an invitation to challenge the storm. The most interesting choice on Banks Channel is whether to leave for the relay with a sure payout or stay for a better reading and a lightning photo.

## What changed after playing 2.0

| Finding | 2.1 change | Try it |
|---|---|---|
| On the first assignment, going straight to the relay made the other probes feel disposable. | A deployed probe continues measuring local wind. A strong reading earns $250 once per site. Forecasts flag promising sites. | On Banks Channel, compare the first probe with 02 and watch the peak reading on the report. |
| Camera lock made easy money, but there was no way to judge a shot until after pressing the shutter. | The storm camera estimates value, changes framing with distance, rewards well-timed lightning, and gives up to four seconds of slow motion. A $450 shot earns the photography star. | Click the right stick at 300 m, look for a clear view, then use Y. |
| A player could pass the finish while trying to take a required photograph. | The relay stays locked until the shot qualifies. The truck stops for a last chance if the readings are in. The timer keeps running. | On River District, arrive with one reading on Rookie and wait for the camera. |
| The early deployments and two sharp corners left little time for new drivers. | Probe arming starts at 145 m. Approach arrows and a single optional left-stick click guide both turns. Manual steering or braking takes over immediately. | On King Tide, arm the first probe and watch for the inland turn. |
| A restart could move the storm and erase what the previous attempt taught you. | Retry same track preserves storm movement. New storm track varies it. The report explains bonuses and tracks personal bests. | Repeat a route and change the timing of the crossing. |
| The speed display lost the hundreds digit under boost. | Three-digit speeds remain visible. Signs follow the shoulder through bends and distant buildings use simpler geometry. | The boosted Scout reached a displayed 134 mph during the check. |

## Engineering checks

- A scripted driver cleared all 12 missions on each of the three difficulties, using a stock Scout on Rookie and a fully upgraded Interceptor on Veteran and Extreme. The first pass cleared 35 of 36. On Black Current at Extreme difficulty, the truck went down after 59 seconds. A faster approach on the same storm track finished in 85 seconds with 43 truck health left. The check covers a sampled storm path for each combination.

- The standalone game ran in Chromium with WebGL 2. A scripted two-controller run earned all three stars, a $250 sensor bonus and $2,269 total. The test also checked disconnection pause and a controller vibration request.
- Tested early arming, shot-value preview, the last-chance photo, stored progress, same-track retry, crossing assist and manual override. The 2.1 save uses a separate storage key. The file can import 2.0 progress only if browser storage is shared.
- Keyboard and mouse checks covered starting, driving, cockpit view, pause, the guide and returning to the title. The menu layout check passed at five desktop window sizes from 820 × 540 to 1920 × 1080.
- In three matching opening views, the main render pass used 326, 307 and 223 draw calls, down from 471, 434 and 335. That measures rendering work. Frame rate depends on the computer.
- The separate full-throttle Scout stress test lost two Extreme runs to storm damage. Crossing assist steers through a junction and does not guarantee a safe route. The forecast, armor, speed and timing still matter.

## What to judge with a physical controller

On the first chase, look for the probe prompt before reaching the marker. Try steering out of an assisted turn and switching between steering and photo lock. The scripted checks cannot establish how comfortable those actions feel on your own Xbox controller or whether its vibration hardware responds.
