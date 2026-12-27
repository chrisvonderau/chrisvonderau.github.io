import { FINISH, clamp, smooth } from './terrain.js';
import { features, lineX } from './course.js';
import { finishZone } from './judge.js';

// A takeoff target just before the crest, allowing for reaction time
// and the 20 Hz HUD. Only prompt if the projected path hits the lip.
export function lipPrompt(s, f) {
  if (!s.grounded || !f || (f.kind !== 'lip' && f.kind !== 'pillow') ||
      s.vd < 6 || s.brake > .4 || s.wobble > .26 || s.sluffDanger > .47) return '';
  const eta = (f.d - s.d - 1.6) / s.vd;
  if (eta > 1.18 || Math.abs(f.x - s.x - s.vx * eta) > f.width * .44) return '';
  if (eta > .53 && !s._jump) return 'hold';
  if (eta <= .33 && s._jump) return 'release';
  return '';
}

// Shared by the HUD and the keyboard study. With guidance off, report
// only nearby terrain in the rider's path. Arrows are -1 left, +1 right.
export function guideHint(s, line = null) {
  const remaining = FINISH - s.d;
  const projected = s.x + Math.tan(s.heading) * remaining;
  // Both technical routes approach from outside the apron. Keep the arch
  // in view during that traverse rather than directing riders off course.
  const open = finishZone(s.x, s.d) === 'open' &&
    (s.d > 1000 || Math.abs(s.x) > 99 || s.x * projected > 60 * Math.abs(s.x));
  const end = s.d > 905;
  const hint = { open, end, next: undefined, arrow: 0 };
  if (!line) {
    for (const f of features) {
      if (f.d <= s.d || f.d >= s.d + 135 || Math.abs(f.x - s.x) >= f.width * .8) continue;
      if (!hint.next || f.d < hint.next.d) hint.next = f;
    }
    return hint;
  }
  const custom = line.id === 3;
  hint.next = line.features.find(f => f.d > s.d + 1 &&
    (custom || !open || Math.abs(s.x - f.x) < f.width * .8));
  let angle, threshold;
  if (hint.next) {
    let reach = clamp(Math.abs(lineX(line, s.d) - s.x), 24, 68);
    // A low custom pin can be far from the centre of the face. Looking
    // beyond it toward the arch would point away from the chosen mark.
    if (custom) reach = Math.min(reach, hint.next.d - s.d);
    angle = Math.atan2(lineX(line, s.d + reach) - s.x, Math.max(8, reach));
    threshold = line.id === 1 ? .22 : .29;
  } else {
    if (!end || open || Math.abs(projected) < 9) return hint;
    angle = Math.atan2(-s.x, Math.max(10, remaining));
    threshold = .095;
  }
  const delta = angle - s.heading;
  if (Math.abs(delta) > threshold) hint.arrow = Math.sign(delta);
  return hint;
}

// Optional line guide on the corral apron. Apply this to live controls
// before recording them, so a replay only needs the resulting inputs.
export function guideFinish(s, input, line = null) {
  const left = FINISH - s.d;
  const across = Math.abs(s.x);
  if (left <= 0 || left >= 126 || across >= 60 || !s.grounded || s.crashed ||
      input.steer || input.brake || input.jump || Math.abs(s.edge) >= .13 ||
      s.brake > .1 || s.crouch > .1 || s.wobble > .3 || s.sluffDanger > .47 || s.speed <= 2)
    return input;
  if (line?.id === 3 && line.features.at(-1)?.d >= s.d) return input;

  // Leave a clean approach and a deliberate traverse to the outer gullies
  // alone. Steep cross-slope angles can point far outside the corral even
  // while a turn is carrying the rider through the centre.
  const projected = s.x + Math.tan(s.heading) * left;
  if (Math.abs(projected) < 9 || (across > 40 && s.x * projected > 60 * across))
    return input;
  const drift = Math.abs(s.x + Math.sin(s.heading) * Math.min(left, 20));
  if (drift <= 7 || drift >= 60) return input;
  const weight = smooth(126, 94, left) * smooth(60, 44, across) *
    smooth(2, 8, s.speed) * smooth(7, 14, drift) * smooth(1.3, .86, Math.abs(s.heading));
  const heading = Math.atan2(-s.x, Math.max(22, .75 * left));
  // Stay below the threshold for judged edge work, including on a board.
  // Small increments keep long coasts compact in the input log.
  const steer = Math.round(250 * weight * clamp(.4 * (heading - s.heading), -.12, .12)) / 250;
  return steer ? { ...input, steer } : input;
}
