import { autopilot, predictLanding } from './autopilot.js';
import { lines } from './course.js';
import { stream } from './noise.js';
import { clamp } from './terrain.js';

// Routines describe preferred moves. The time available on each actual
// flight determines how many turns the rider attempts.
const combo = { pop: true, turns: 4, roll: .48, combine: 1.40, grabs: ['japan', 'tail', 'mute', 'safety'] };
const air = { pop: true, turns: 3, roll: .14, grabs: ['tail', 'shifty', 'safety'] };
const classic = { pop: true, turns: 2, roll: 0, grabs: ['spread', 'daffy', '', 'shifty'] };
const speed = { pop: false, turns: 3, roll: .18, spinAfter: 1.38, grabs: ['mute', '', '', ''] };
const high = { ...speed, grabs: ['safety', 'mute', '', ''] };
const flow = { pop: false, turns: 1, roll: 0, spinAfter: 1.38, grabs: ['', 'shifty', '', 'tail'] };
const straight = { pop: false, turns: 0, roll: 0, grabs: ['', '', 'spread'] };
const cautious = { pop: true, turns: 0, roll: 0, grabs: ['safety', '', ''] };

// Pace is the desired speed. Cadence is how often (in ticks) the rider
// changes pressure. Check is the length of a slash in seconds. Push is
// the chance of taking a more ambitious option on one inspected feature.
const roster = [
  { name: 'Ari Velan', kit: 2, lines: [1, 2], routine: [air, high], pace: 21,
    cadence: 10, noise: .23, check: .18, back: .06, push: [.23, .85] },
  { name: 'Sia Kohren', kit: 1, lines: [2, 1], routine: [speed, combo], pace: 23,
    cadence: 8, noise: .35, check: .21, back: .04, push: [.24, .84] },
  { name: 'Noa Irven', kit: 3, lines: [0, 1], routine: [combo, combo], pace: 18,
    cadence: 11, noise: .27, check: .26, back: .09, push: [.32, .70] },
  { name: 'Jori Anik', kit: 0, lines: [1, 0], routine: [classic, air], pace: 19,
    cadence: 16, noise: .42, check: .44, back: .12, push: [.19, .52] },
  { name: 'Lio Vossin', kit: 3, lines: [2, 2], routine: [straight, flow], pace: 16,
    cadence: 17, noise: .56, check: .53, back: .18, push: [.30, .67] },
  { name: 'Tala Mehn', kit: 2, lines: [0, 2], routine: [classic, flow], pace: 19,
    cadence: 12, noise: .46, check: .43, back: .20, push: [.26, .70] },
  { name: 'Xin Morai', kit: 1, lines: [0, 0], routine: [straight, cautious], pace: 17,
    cadence: 20, noise: .54, check: .66, back: .25, push: [.10, .30] },
  { name: 'Kaya Remi', kit: 0, lines: [1, 1], routine: [straight, classic], pace: 17,
    cadence: 18, noise: .50, check: .58, back: .17, push: [.27, .42] },
  { name: 'Etta Sova', kit: 1, lines: [0, 1], routine: [flow, air], pace: 22,
    cadence: 15, noise: .58, check: .54, back: .23, push: [.34, .60] }
];

export function entrants() {
  return roster.map(({name, kit, lines}, i) => ({ name, kit, number: 21 + i, lines: [...lines], runs: [] }));
}

// Every entry owns its stream. Requesting a replay partway through a
// simulation neither advances nor reseeds the rest of the field.
export function prepare(seed, index, attempt) {
  const spec = roster[index], line = lines[spec.lines[attempt]];
  const id = 8 + index + attempt * roster.length + 19 * seed;
  const random = stream(Math.imul(id, 0x9e3779b1) ^ 0x17ba45e3);
  const hard = random() < spec.push[attempt];
  const targets = line.features.filter(f => f.drop && f.d > 200 && f.d < 900);
  const target = hard ? targets[Math.floor(random() * targets.length)] : null;
  const challenge = hard ? (random() < .23 ? 'shoulder' : random() < .55 ? 'spin' : 'reach') : '';
  const side = random() < .5 ? -1 : 1;

  // The personal route only changes the pilot's aim. The physical terrain
  // and the boundaries the judges see always stay in their original places.
  const knots = line.knots.map(f => {
    if (!f.kind) return f;
    const room = f.drop ? 2.4 : Math.min(6.6, f.width * .16);
    const offset = f === target && challenge === 'shoulder'
      ? side * f.width * (.18 + .16 * random()) : (2 * random() - 1) * room;
    return { ...f, x: f.x + offset };
  });
  const options = { seed: id, noise: spec.noise, tricks: false,
    speed: spec.pace + attempt * .85 + (random() - .5) * 1.35 };
  return { spec, route: { ...line, knots }, options, random, routine: spec.routine[attempt],
    period: 6 + .73 * index, phase: random() * 6, target, challenge, side,
    held: 0, keys: null, flight: null, move: null };
}

function aim(s, plan) {
  const { spec, routine, route, options, phase, period, target, challenge, random } = plan;
  const keys = autopilot(s, route, options);
  const push = target && challenge !== 'shoulder' && Math.abs(s.d - target.d) < 26;
  if (push) {
    // A longer approach to a trick. Release off the last metre or two,
    // allowing for the time before the next pressure adjustment.
    const lead = (target.d - s.d) / Math.max(1, s.vd);
    keys.jump = lead > .16 && lead < .71;
    keys.brake *= .35;
  } else if (!routine.pop) keys.jump = false;
  if (!push && !keys.jump && s.d > 90 && s.d < 925 && (s.t + phase) % period < spec.check) {
    keys.brake = .85;
    keys.steer = clamp(keys.steer + .18 * (s.edge < 0 ? -1 : 1), -1, 1);
  }
  plan.held = Math.max(1, Math.round(spec.cadence * (.8 + .4 * random())));
  plan.keys = keys;
}

function chooseMove(s, plan) {
  const { routine, spec, random, target, challenge } = plan;
  const duration = s.airTime + predictLanding(s).time;
  const pushing = target && Math.abs(s._airFrom.d - target.d) < 8;
  const half = Math.PI / 8.1;
  const start = .04 + random() * .09;
  let turns = Math.max(0, Math.min(routine.turns, Math.floor((duration - start - .22) / half)));
  const flip = duration > 1.39 && random() < routine.roll;
  if (duration < (routine.spinAfter || 0) || (flip && duration < (routine.combine || 1.85))) turns = 0;
  let grab = routine.grabs[Math.floor(random() * routine.grabs.length)];
  let open = .24 + .16 * random();
  let delay = start;
  if (pushing && challenge === 'spin') {
    // Try to squeeze another half-turn into the flight. A slow wind-up
    // can put the rider across the fall line at touchdown.
    turns = Math.min(6, Math.round(duration / half));
    delay = .05 + .18 * random();
  } else if (pushing && challenge === 'reach') {
    grab ||= 'mute';
    open = .026 + .17 * random();
  }
  const direction = random() < .6 ? plan.side : -plan.side;
  // After a deep landing the next takeoff gets a centred stance.
  const back = random() < spec.back && s.lastLanding?.grade !== 'back-seat'
    && (routine !== speed || duration > 1.4);
  return { delay, direction, spin: turns * half, flip: flip ? 1 : 0, grab,
    grabFrom: delay + .08, release: duration - open, backFrom: back ? duration - .27 : Infinity };
}

export function rivalInput(s, plan) {
  if (s.grounded) {
    if (plan.held <= 0) aim(s, plan);
    plan.held--;
    return plan.keys;
  }
  if (plan.flight !== s._airFrom) {
    plan.held = 0;
    plan.flight = s._airFrom;
    plan.move = chooseMove(s, plan);
  }
  const m = plan.move, t = s.airTime, elapsed = t - m.delay;
  return {
    jump: s._jump > 0 && t <= .16,
    spin: elapsed >= 0 && elapsed < m.spin ? m.direction : 0,
    flip: elapsed >= 0 && elapsed < m.flip ? m.direction : 0,
    grab: t > m.grabFrom && t < m.release ? m.grab : '',
    lean: t > m.backFrom ? -.92 : 0
  };
}
