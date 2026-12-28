// HUSTLER 2.0 interface: title, setup, map, story scenes, match HUD, pause, settings, help, credits, results.
//
// createUI(root, actions, options) ->
//   progress(p,text)  show(screen,data)  hide()  isOpen()  screen()  update(G,dt)  nav(dir)  hold(on)  toast(text,kind)
//   choice(title,sub,[labels],index=>{})  banner(title,sub)  say(who,text,seconds)  scene(steps,{hall},done,{onLine,onStop})  results(data)  live(on)  safe()  fullscreen()
//
// options (the live settings object, changed in place): level music sfx voices sensitivity quality rumble leftHanded swapPads calmCamera reduceMotion
// actions (all optional):
//   start({mode:'story'|'story2'|'quick'|'versus'|'practice'|'tricks', two, resume, level, nine, hall, rival, race, names, trick})
//   play({hall})  sideBet(hall)  cue(id)      map screen
//   resume() restart() quit()                  pause and results ('Menu')
//   next() rematch()                           results
//   coach() pause() replay() pushOut() replayCtl(cmd,arg)   match buttons
//   setting(name,value)  sound('move'|'ok'|'back'|'start'|'page')  trickList() -> [{id,name,note,done}]
// show() data:
//   title   {save:{hall,bankroll,two}|null}
//   map     {hall, bankroll, race, clues:[text], cues:[{id,name}|id], cue, bets:[{name,stake,done}|null x6], two, finished}
//   results {win, title, line, who, mood, score:[a,b], names:[a,b], money, bankroll, cue:{id,name}, clue, stats | players:[stats,stats], next, rematch}
//           stats {made, shots, run, best, fouls}   next / rematch: button label, or false to leave the button out
// G fields the HUD reads beyond the contract (all optional):
//   cfg {mode, race, stake, label}  score [a,b]  hint  canPush  push  canReplay  replayGreat  advice  coop  trick {name,text}  replayInfo {i,n,paused,speed}
//   players[i].members [who,who]  partner [0|1, 0|1]
import {cast, halls} from './story.js';

const ASSET = 'assets/', SAVE = 'hustler2-setup';
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const money = n => '$' + Math.round(Math.abs(n || 0)).toString().replace(/\B(?=(\d{3})+$)/g, ',');
const city = i => halls[i].place.split(',')[0];
const ink = {rae: '#eeb25c', roy: '#8dbcc0', voss: '#cfd8e2', tug: '#cd9467', loretta: '#e08a97', deacon: '#c8b27a', wade: '#9fb9d8', wyatt: '#b5cb9a', inez: '#7fc0c9'};
const short = {rae: 'Rae', roy: 'Captain Roy', voss: 'Voss', tug: 'Tug', loretta: 'Loretta', deacon: 'Deacon', wade: 'Wade', wyatt: 'Wyatt', inez: 'Inez'};
const nameOf = id => cast[id]?.[0] || id || '', roleOf = id => cast[id]?.[1] || '';
const initials = s => String(s || '?').replace(/^(Captain|Professor|Deacon) (?=\S+ )/, '').split(/\s+/).map(q => q[0]).join('').slice(0, 2).toUpperCase();
const homeOf = {rae: 0, roy: 0}; halls.forEach((h, i) => { homeOf[h.rival] = i; if (h.second) homeOf[h.second] = i; });
const rivals = ['tug', 'loretta', 'deacon', 'wade', 'inez', 'voss', 'roy', 'rae'];

const levels = [
  ['Easy', 'See the shot, see the ending', 'Shows where every ball will go, and helps you aim.'],
  ['Standard', 'Read it yourself', 'No lines. Sharper rivals. Your eye does the work.'],
  ['Expert', 'No help, no mercy', 'No lines, and rivals who rarely miss.']];
const modes = [
  {id: 'story', name: 'Story', note: 'Six halls, one crooked cue ball', icon: 'road'},
  {id: 'story2', name: 'Story for Two', note: 'Partners, side by side', icon: 'two'},
  {id: 'quick', name: 'Quick Match', note: 'Pick a rival and a room', icon: 'eight'},
  {id: 'versus', name: 'Two-Player Versus', note: 'Settle it', icon: 'versus'},
  {id: 'tricks', name: 'Trick Shots', note: 'Show off', icon: 'star'},
  {id: 'practice', name: 'Practice', note: 'Nobody watching', icon: 'target'}];
const settings = [
  ['music', 'Music', null], ['sfx', 'Sound effects', null], ['voices', 'Voices', null],
  ['sensitivity', 'Aim speed', [[.5, 'Very slow'], [.75, 'Slow'], [1, 'Normal'], [1.35, 'Quick'], [1.8, 'Very quick']]],
  ['quality', 'Picture quality', [['auto', 'Automatic'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']]],
  ['rumble', 'Controller rumble', [[true, 'On'], [false, 'Off']]],
  ['swapPads', 'Two controllers', [[false, 'First pad is player 1'], [true, 'First pad is player 2']]],
  ['leftHanded', 'Left-handed layout', [[false, 'Off'], [true, 'On']]],
  ['calmCamera', 'Calm camera', [[false, 'Off'], [true, 'On']]]];
const defaults = {level: 0, music: .6, sfx: .9, voices: 1, sensitivity: 1, quality: 'auto', rumble: true, swapPads: false, leftHanded: false, calmCamera: false};

const P = {
  road: '<path d="M8 21 10.6 3M16 21 13.4 3M12 4v2.5M12 10v3M12 16.5V20"/>', two: '<circle cx="8.5" cy="8" r="3.2"/><path d="M2.5 20c0-4 2.500-6.500 6-6.500s6 2.500 6 6.500M15.500 5.200a3.200 3.200 0 0 1 0 5.700M17.500 14c2.500.8 4 3 4 6"/>',
  eight: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="9.500" r="2.100"/><circle cx="12" cy="14.200" r="2.600"/>', versus: '<path d="M4 20 18.500 4.500M20 20 5.500 4.500M3 17l4 4M21 17l-4 4"/>',
  star: '<path d="m12 3 2.700 5.700 6.200.8-4.600 4.300 1.200 6.200L12 17l-5.500 3 1.200-6.200L3.100 9.500l6.200-.8z"/>', target: '<circle cx="12" cy="12" r="7.500"/><circle cx="12" cy="12" r="1.600"/><path d="M12 1.500v5M12 17.500v5M1.500 12h5M17.500 12h5"/>',
  go: '<path d="m9 5 7 7-7 7"/>', back: '<path d="m15 5-7 7 7 7"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', pause: '<path d="M8.500 5v14M15.500 5v14"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', lock: '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V7.700a4 4 0 0 1 8 0v2.800"/>',
  coach: '<path d="M4 17 15 6M13 4l7 7M18.500 15.500l.01 0"/><circle cx="18" cy="18" r="2.500"/>', replay: '<path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500M4 4v4.500h4.500"/>', play: '<path d="M8 5.500v13l10.500-6.500z"/>', step: '<path d="M7 6v12l8-6zM17.500 6v12"/>', stepb: '<path d="M17 6v12L9 12zM6.500 6v12"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
  phone: '<rect x="2.500" y="6.500" width="19" height="11" rx="2.500"/><path d="M18.500 10.500v3"/>', push: '<path d="M4 12h11M11 7l5 5-5 5M20 5v14"/>'};
const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

// Prompts: <kbd> for keys, round caps for the controller.
const cap = (t, c = '') => `<i class="cap ${c}">${t}</i>`, key = t => `<kbd>${t}</kbd>`, pill = t => cap(t, 'pill');
const X = {A: cap('A', 'a'), B: cap('B', 'b'), X: cap('X', 'x'), Y: cap('Y', 'y'), LB: cap('LB', 'bar'), RB: cap('RB', 'bar'), LT: cap('LT', 'bar'), RT: cap('RT', 'bar'), LS: cap('L', 'stick'), RS: cap('R', 'stick'), DP: cap('&#10010;', 'dpad'), MENU: cap('&#9776;', 'small'), VIEW: cap('&#10697;', 'small')};
const help = {
  pad: ['Controller', [['Turn the cue', X.RS], ['Fine aim, a hair at a time', X.LB + X.RB], ['Draw back and shoot: squeeze, then let go', X.RT], ['Or hold and let go', X.A], ['Where the tip hits the cue ball', X.LS], ['Center the tip again', X.RS + ' <em>press in</em>'], ['Call another pocket', X.X], ['Ask the coach, on Easy', X.X], ['Put the cue back', X.B], ['Push out, when it is offered', X.B], ['View from above', X.VIEW], ['Replay', X.LS + ' <em>press in</em>'], ['Pause', X.MENU]]],
  mouse: ['Mouse and keys', [['Turn the cue', 'Move left or right <em>or</em> ' + key('&larr;') + key('&rarr;')], ['Fine aim', 'Two-finger swipe, wheel <em>or</em> ' + key('Shift') + '<em>+</em>' + key('&larr;') + key('&rarr;')], ['Shoot', 'Press, pull back, let go'], ['Or hold and let go', key('Space')], ['Set the power first', key('&uarr;') + key('&darr;')], ['Where the tip hits the cue ball', 'Click the white ball <em>or</em> ' + key('W') + key('A') + key('S') + key('D')], ['Center the tip again', key('Q') + ' <em>or double click it</em>'], ['Call another pocket', 'Click it <em>or</em> ' + key('P')], ['Ask the coach, on Easy', key('C')], ['Push out, when it is offered', key('O')], ['View, replay, full screen', key('V') + key('R') + key('F')], ['Pause', key('Esc')]]],
  touch: ['Touch', [['Turn the cue', 'Slide one finger on the table'], ['Fine aim', 'Drag the brass wheel'], ['Shoot', 'Pull the power slider down, let go'], ['Or hold and let go', pill('Shoot')], ['Where the tip hits the cue ball', 'Drag the blue dot'], ['Center the tip again', 'Double tap the white ball'], ['Call another pocket', 'Tap the pocket'], ['Ball in hand', 'Drag the cue ball, let go'], ['View from above', pill('Top')], ['Ask the coach, on Easy', pill('Coach')]]]};
const rules = [
  ['8-ball', 8, ['One of you is solids, the other is stripes. The first ball down after the break decides.', 'Clear yours, then sink the 8 in the pocket you call.', 'Sink the 8 early, or scratch on it, and you lose the rack.']],
  ['9-ball', 9, ['Always hit the lowest number first. Anything that drops after that counts.', 'Whoever sinks the 9 wins the rack, even on a lucky combination.', 'Right after the break you may push out: roll the cue ball anywhere, and let the other player choose who shoots.']],
  ['Fouls', 0, ['Scratch, hit the wrong ball first, or reach no rail, and the other player puts the cue ball anywhere.', 'In 9-ball on Standard and Expert, three fouls in a row lose the rack.']],
  ['Going steady', 0, ['Soft shots stop where you mean them to. Hit hard only when you must.', 'Tip low draws the cue ball back. Tip high sends it on.']]];

// Little shots for the level cards: what each level lets you see.
const lesson = n => `<svg class="lesson" viewBox="0 0 220 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="lg${n}" cx=".45" cy=".1" r="1"><stop offset="0" stop-color="${['#1c8a80', '#156a63', '#0f433f'][n]}"/><stop offset="1" stop-color="${['#0b3f3b', '#082d2a', '#041412'][n]}"/></radialGradient></defs><rect width="220" height="110" fill="url(#lg${n})"/><path d="M0 0h196a24 24 0 0 0 24 22V0z" fill="#2b170c"/><circle cx="207" cy="10" r="15" fill="#050302"/>
 ${n ? '' : '<g fill="none" stroke-linecap="round"><path d="M45 84 126 58" stroke="#fff" stroke-width="1.600" opacity=".9"/><circle cx="131" cy="56.500" r="9" stroke="#fff" stroke-width="1.300" opacity=".85"/><path d="m147 47 52-31" stroke="#ffd27a" stroke-width="2"/><path d="m131 57 22 34" stroke="#fff" stroke-width="1.300" stroke-dasharray="3 4" opacity=".7"/><circle cx="155" cy="94" r="7" stroke="#7ff0cf" stroke-width="2"/></g>'}
 <circle cx="38" cy="89" r="10" fill="#000" opacity=".35"/><circle cx="37" cy="86" r="9.500" fill="#f5eeda"/><circle cx="34" cy="82.500" r="3" fill="#fff"/><circle cx="148" cy="49" r="10" fill="#000" opacity=".35"/><circle cx="147" cy="46" r="9.500" fill="${n === 2 ? '#141414' : '#e9b10c'}"/><circle cx="144" cy="42.500" r="2.600" fill="#fff" opacity=".85"/></svg>`;
const cueArt = id => { const c = {tug: ['#3d5a63', '#c98a4a'], loretta: ['#a5203f', '#f2d7df'], deacon: ['#17452f', '#d8b25a'], cobb: ['#8c4a1f', '#e7c08a'], inez: ['#1c4f7a', '#58c9c4'], voss: ['#aeb7c1', '#f3f6f9']}[id] || ['#5b3218', '#caa15a']; return `<svg class="cueart" viewBox="0 0 300 14" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M4 4.800h7v4.400H4z" fill="#3f7fae"/><path d="M11 4.600h8v4.800h-8z" fill="#f3ead0"/><path d="M19 4.600 168 3v8L19 9.400z" fill="#d9b377"/><path d="M168 3h6v8h-6z" fill="#c9a24b"/><path d="M174 2.900 230 2.400v9.200l-56-.5z" fill="${c[0]}"/><path d="m174 7 40-3.600v7.200z" fill="${c[1]}"/><path d="M230 2.400h38v9.200h-38z" fill="#15110e"/><path d="M233 2.400v9.200M238 2.400v9.200M243 2.400v9.200M248 2.400v9.200M253 2.400v9.200M258 2.400v9.200M263 2.400v9.200" stroke="#3a322a"/><path d="M268 2.300h26v9.400h-26z" fill="${c[0]}"/><path d="M271 2.300h2v9.400h-2zM288 2.300h2v9.400h-2z" fill="${c[1]}"/><path d="M294 2.500h3v9h-3z" fill="#0b0908"/><path d="M19 5.200 294 3.600" stroke="#fff" stroke-width=".9" opacity=".35"/></svg>`; };
const bust = '<svg class="bust" viewBox="0 0 300 420" aria-hidden="true"><path d="M150 38c44 0 68 34 66 82-2 44-20 78-34 92v26c44 14 98 24 112 74 8 30 6 72 6 108H0c0-36-2-78 6-108 14-50 68-60 112-74v-26c-14-14-32-48-34-92-2-48 22-82 66-82z"/></svg>';

// ------------------------------------------------------------------ ball pictures, lit like the ones on the table
const COLORS = ['#f4f1e6', '#f2c200', '#1446b8', '#d0261c', '#5a2a8c', '#f06a12', '#0f7a3e', '#7a1c22', '#121212'];
function ballPicture(id, size, disc) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'), im = x.createImageData(size, size), d = im.data, r = size / 2 - 1;
  const hex = COLORS[id > 8 ? id - 8 : id], base = [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2), ivory = [.9, .84, .7];
  const L = [-.42, -.72, .55], ll = Math.hypot(...L), hot = (a, b, w) => clamp((w - Math.abs(a - b)) / .035);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const X = (i + .5 - size / 2) / r, Y = (j + .5 - size / 2) / r, q = Math.hypot(X, Y); if (q > 1.03) continue;
    const Z = Math.sqrt(Math.max(0, 1 - q * q)), ty = Y * .97 + Z * .24 * 0, aa = clamp((1 - q) * r + .5);
    let col = id === 0 ? ivory : id > 8 ? (Math.abs(ty) < .56 ? base : ivory) : base;
    if (id) { const m = clamp((disc - q) * r * 1 + .5); col = col.map((v, k) => v + (ivory[k] - v) * m); }
    const nl = Math.max(0, (X * L[0] + Y * L[1] + Z * L[2]) / ll), rim = (1 - Z) ** 3;
    const lamp = hot(X, -.36, .2) * hot(Y + X * .2, -.62, .11) * .95, glow = Math.max(0, 1 - Math.hypot(X + .36, Y + .55) / .62) ** 2 * .2;
    const bounce = Math.max(0, Y) * rim * .5;
    for (let k = 0; k < 3; k++) { let v = col[k] * (.13 + 1.02 * nl) + (lamp + glow) * [1, .93, .78][k] + bounce * [.16, .55, .5][k] + rim * [.09, .07, .04][k]; d[(j * size + i) * 4 + k] = 255 * clamp(v) ** (1 / 2.2); }
    d[(j * size + i) * 4 + 3] = 255 * aa;
  }
  x.putImageData(im, 0, 0);
  if (id) { x.fillStyle = '#17120c'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `700 ${disc * size * (id > 9 ? .72 : .84)}px "Barlow Condensed",sans-serif`; const m = x.measureText(id); x.fillText(id, size / 2, size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); if (id === 9 || id === 6) x.fillRect(size / 2 - disc * size * .15, size / 2 + m.actualBoundingBoxAscent / 2 + disc * size * .05, disc * size * .3, Math.max(1, disc * size * .045)); }
  return c.toDataURL();
}

// ------------------------------------------------------------------ faces cut from the portraits
const faces = new Map();
function face(id, mood = 'calm') {
  const k = id + '-' + mood; if (faces.has(k)) return faces.get(k);
  const p = new Promise(done => {
    const m = new Image();
    m.onload = () => { try {
      const h = 180, w = Math.max(1, Math.round(m.width * h / m.height)), c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(m, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data;
      let top = -1, sx = 0, n = 0;
      for (let y = 0; y < h && (top < 0 || y < top + h * .2); y++) { let row = 0, rs = 0; for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 128) { row++; rs += i; } if (top < 0 && row > w * .04) top = y; if (top >= 0) { sx += rs; n += row; } }
      const S = m.height / h, side = m.height * .345, cx = (n ? sx / n : w / 2) * S, y0 = Math.max(0, top) * S - side * .07;
      const o = document.createElement('canvas'); o.width = o.height = 168; o.getContext('2d').drawImage(m, cx - side / 2, y0, side, side, 0, 0, 168, 168); done(o.toDataURL('image/webp', .9));
    } catch (_) { done(m.src); } };
    m.onerror = () => { faces.delete(k); done(''); };
    m.src = ASSET + 'cast/' + k + '.webp';
  });
  faces.set(k, p); return p;
}

export function createUI(root, actions = {}, options = {}) {
  const doc = document.documentElement;
  for (const k in defaults) if (options[k] === undefined) options[k] = defaults[k];
  root.classList.add('h2'); root.id = root.id || 'ui';
  root.innerHTML = `<div class="hud" hidden>
    <div class="who p0"></div><div class="mid"><div class="tally"></div><div class="nine"></div><div class="hint" role="status"></div></div><div class="who p1"></div>
    <button type="button" class="round pauseBtn" data-hud="pause" aria-label="Pause">${icon('pause')}</button>
    <div class="tools"><button type="button" class="tool" data-hud="coach">${icon('coach')}<span>Coach</span></button><button type="button" class="tool" data-hud="push">${icon('push')}<span>Push out</span></button><button type="button" class="tool" data-hud="replay">${icon('replay')}<span>Replay</span></button></div>
    <div class="bark" hidden></div>
    <div class="reel"><b>Replay</b><div class="track"><i></i></div><button type="button" data-reel="restart" aria-label="From the start">${icon('replay')}</button><button type="button" data-reel="stepb" aria-label="Back one step">${icon('stepb')}</button><button type="button" data-reel="toggle" aria-label="Play or pause">${icon('play')}</button><button type="button" data-reel="step" aria-label="On one step">${icon('step')}</button><button type="button" data-reel="speed" class="spd">1x</button><button type="button" data-reel="exit" class="fin">Done</button></div>
   </div>
   <div class="banner" hidden><b></b><span></span></div>
   <div class="menu" hidden><div class="back"><i class="a"></i><i class="b"></i></div><div class="veil"></div><main class="page"></main><div class="scene" hidden></div></div>
   <div class="toasts" role="status"></div>
   <div class="rotate">${icon('phone')}<b>Turn your phone sideways</b><span>A pool table is twice as long as it is wide. If nothing happens, switch off the rotation lock in Control Center.</span></div>`;
  const $ = q => root.querySelector(q), hud = $('.hud'), menu = $('.menu'), page = $('.page'), scn = $('.scene'), bannerEl = $('.banner'), toasts = $('.toasts');
  let screen = null, story = null, stack = [], node = null, base = 'title', liveOn = false, data = {}, save = null, device = '', credits = null, mapInfo = null, holding = false, hallPick = 0, lastMode = 'story', helpTab = null, G = null;
  const act_ = (n, ...a) => { try { return actions[n]?.(...a); } catch (e) { console.error('ui action', n, e); } };
  const snd = n => act_('sound', n);

  let pick = {nine: false, rival: 'tug', hall: 0, race: 2, names: ['Player 1', 'Player 2']};
  try { pick = {...pick, ...JSON.parse(localStorage.getItem(SAVE) || '{}')}; } catch (_) {}
  const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(pick)); } catch (_) {} };

  // ---------------------------------------------------------------- pictures
  const paint = async () => {
    try { await Promise.all(['700 20px "Barlow Condensed"', 'italic 900 20px "Barlow Condensed"', '500 16px "Barlow"'].map(f => document.fonts.load(f, 'Hustler 8'))); } catch (_) {}
    for (let i = 0; i < 16; i++) { root.style.setProperty('--b' + i, `url(${ballPicture(i, 72, .57)})`); if (i % 4 === 3) await new Promise(r => setTimeout(r)); }
    for (const i of [8, 9]) root.style.setProperty('--big' + i, `url(${ballPicture(i, 260, .43)})`);
  };
  paint();
  const seen = new Map();   // picture address -> promise of true or false, so a missing file is asked for once
  const picture = src => { if (!seen.has(src)) seen.set(src, new Promise(ok => { const m = new Image(); m.onload = () => ok(true); m.onerror = () => ok(false); m.src = src; })); return seen.get(src); };
  const photo = (el, src) => picture(src).then(ok => { if (ok && el) { el.style.backgroundImage = `url("${src}")`; el.classList.add('in'); } return ok; });
  $('.back .a').style.backgroundImage = `url("${ASSET}ui/title.webp")`;
  photo($('.back .b'), ASSET + 'title/title.webp').then(ok => root.classList.toggle('art2', ok));
  const faceTag = (id, name) => `<i class="face" data-face="${id || ''}" style="--ink:${ink[id] || '#e5b15a'}"><em>${esc(initials(name || nameOf(id)))}</em></i>`;
  function dress(el) {
    for (const f of el.querySelectorAll('.face[data-face]:not([data-ok])')) { f.dataset.ok = 1; if (f.dataset.face) face(f.dataset.face).then(u => { if (u) { f.style.backgroundImage = `url(${u})`; f.classList.add('in'); } }); }
    for (const f of el.querySelectorAll('[data-photo]')) { photo(f, f.dataset.photo); f.removeAttribute('data-photo'); }
  }

  // ---------------------------------------------------------------- small helpers
  let guess = matchMedia('(pointer:coarse)').matches ? 'touch' : 'mouse';
  addEventListener('pointerdown', e => { guess = e.pointerType === 'touch' ? 'touch' : 'mouse'; relabel(); }, true);
  addEventListener('keydown', () => { guess = 'mouse'; relabel(); }, true);
  const dev = () => guess;
  const okCap = () => dev() === 'pad' ? X.A : key('Enter'), backCap = () => dev() === 'pad' ? X.B : key('Esc');
  const hint = (ok = 'Choose', back = 'Back', extra = '') => `<footer class="keys" data-ok="${ok}" data-back="${back}" data-extra="${esc(extra)}">${hintBody(ok, back, extra)}</footer>`;
  const hintBody = (ok, back, extra) => dev() === 'touch' ? '' : (extra === 'change' ? `<span>${dev() === 'pad' ? X.LS : key('&larr;') + key('&rarr;')} Change</span>` : extra === 'scroll' ? `<span>${dev() === 'pad' ? X.LS : key('&uarr;') + key('&darr;')} Scroll</span>` : ok ? `<span>${okCap()} ${ok}</span>` : '') + (back ? `<span>${backCap()} ${back}</span>` : '');
  function relabel() { if (device === dev()) return; device = dev(); root.dataset.device = device; for (const k of root.querySelectorAll('.keys')) k.innerHTML = hintBody(k.dataset.ok, k.dataset.back, k.dataset.extra); if (story) prompts(); if (screen === 'help' && !helpTab) draw('help', true); }
  const button = (act, label, cls = '', extra = '') => `<button type="button" data-nav data-act="${act}" class="btn ${cls}" ${extra}><span>${label}</span></button>`;
  const head = (over, title, note = '') => `<header class="head"><button type="button" data-nav data-act="back" class="round backBtn" aria-label="Back">${icon('back')}</button><div><small>${over}</small><h2>${title}</h2></div>${note ? `<p>${note}</p>` : ''}</header>`;
  const canFull = () => !!(doc.requestFullscreen || doc.webkitRequestFullscreen), isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const standalone = () => navigator.standalone || matchMedia('(display-mode:standalone)').matches;
  const fullLabel = () => isFull() ? 'Leave Full Screen' : 'Full Screen';
  function fullscreen() {
    if (!canFull()) return toast('On iPhone: tap Share, then Add to Home Screen. It opens full size from there.', 'info', 7);
    const no = () => toast(dev() === 'pad' ? 'The browser wants a click or a key for this. Press F on the keyboard.' : 'Press F for full screen.', 'info', 5);
    try { const p = isFull() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (doc.requestFullscreen || doc.webkitRequestFullscreen).call(doc, {navigationUI: 'hide'}); p?.catch?.(no); } catch (_) { no(); }
  }
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { for (const n of root.querySelectorAll('[data-act=full] span')) n.textContent = fullLabel(); });
  function toast(text, kind = 'info', seconds = 3.4) {
    if (typeof kind === 'number') { seconds = kind; kind = 'info'; }
    for (const o of toasts.children) if (o.textContent === text) o.remove();
    while (toasts.children.length > 1) toasts.firstChild.remove();
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = text; toasts.append(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, seconds * 1000);
  }
  let bannerT = 0;
  function banner(title, sub = '', seconds = 2.4) {
    clearTimeout(bannerT); bannerEl.hidden = true; void bannerEl.offsetWidth; bannerEl.hidden = !title; bannerEl.classList.remove('out');
    bannerEl.querySelector('b').textContent = title || ''; bannerEl.querySelector('span').textContent = sub; bannerEl.classList.toggle('plain', !sub);
    bannerT = setTimeout(() => { bannerEl.classList.add('out'); bannerT = setTimeout(() => { bannerEl.hidden = true; }, 350); }, seconds * 1000);
  }
  function sync() {
    const open = !!screen || !!story; menu.hidden = !open; doc.classList.toggle('menu-open', open);
    menu.dataset.base = story ? 'scene' : base; root.dataset.screen = story ? 'scene' : screen || '';
    root.classList.toggle('live', liveOn && base === 'title' && !story); root.classList.toggle('still', !!options.reduceMotion);
  }
  function set(name, value) { options[name] = value; act_('setting', name, value); }

  // ---------------------------------------------------------------- screens
  const mark = () => `<header class="logo"><h1><span>Hustler</span><sup>2.0</sup></h1><p>Win back The Breakwater</p></header>`;
  const brand = `<div class="brand"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 1.500 26.500 14 14 26.500 1.500 14z"/><path d="m9.500 9.500 4.500 9 4.500-9"/></svg><b>Vonderau Games</b></div>`;
  const choice = (k, v, on, body, cls = '') => `<button type="button" data-nav data-act="set" data-key="${k}" data-val="${v}" class="opt ${cls} ${on ? 'on' : ''}" aria-pressed="${on}">${body}</button>`;
  const group = (label, cls, body) => `<section class="group ${cls}"><h3>${label}</h3><div>${body}</div></section>`;
  const gameTiles = () => group('The game', 'games', [[false, 8, '8-ball', 'Solids, stripes, then the 8'], [true, 9, '9-ball', 'Lowest first. The 9 wins.']].map(g => choice('nine', g[0], pick.nine === g[0], `<i class="big" style="background-image:var(--big${g[1]})"></i><b>${g[2]}</b><small>${g[3]}</small>`)).join(''));
  const levelChips = label => group(label, 'chips lv', levels.map((l, i) => choice('level', i, options.level === i, `<b>${l[0]}</b>`)).join('') + `<p class="lvnote">${levels[options.level][1]}</p>`);
  const raceChips = () => group('Race to', 'chips race', [1, 2, 3, 5].map(n => choice('race', n, pick.race === n, `<b>${n}</b>`)).join('') + `<p class="racenote">${raceNote()}</p>`);
  const raceNote = () => pick.race === 1 ? 'One rack. No excuses.' : `First to win ${pick.race} racks.`;
  const rivalTiles = () => group('Your rival', 'rivals', rivals.map(r => choice('rival', r, pick.rival === r, `${faceTag(r)}<b>${short[r]}</b>`)).join('') + `<p class="rnote">${esc(rivalNote())}</p>`);
  const rivalNote = () => roleOf(pick.rival);
  const hallTiles = () => group('The room', 'rooms', halls.map((h, i) => choice('hall', i, pick.hall === i, `<i class="shot" style="--cloth:${h.cloth}" data-photo="${ASSET}scene/${h.id}.webp"></i><b>${esc(h.name)}</b><small>${esc(city(i))}</small>`)).join(''));
  const names = () => group('Who is playing', 'names', [0, 1].map(i => `<label><i class="dot d${i}"></i><input type="text" data-nav data-act="type" data-i="${i}" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Name of player ${i + 1}" value="${esc(pick.names[i])}"></label>`).join('') + `<p>Two controllers: one each. One controller: pass it over.</p>`);
  const sheet = (over, title, left, right, go) => `<div class="sheet setup">${head(over, title)}<div class="cols scroll"><div class="col">${left}</div><div class="col wide">${right}</div></div><footer class="foot">${hint()}${button('begin', go, 'main')}</footer></div>`;

  const pages = {
    loading: () => `<div class="loading">${mark()}<div class="load"><div class="lane"><i></i><b></b></div><small>Chalking up</small></div></div>`,
    title: () => {
      const s = save, list = modes.map(m => `<button type="button" data-nav data-act="mode" data-id="${m.id}" class="mode ${!s && m.id === 'story' ? 'main' : ''}">${icon(m.icon)}<b>${m.name}</b><small>${m.note}</small>${icon('go', 'chev')}</button>`).join('');
      return `<div class="title">${brand}${mark()}<nav class="modes ${s ? 'has' : ''}" aria-label="Main menu">${s ? `<button type="button" data-nav data-act="continue" class="mode main">${icon('play')}<b>Continue: ${esc(city(clamp(s.hall | 0, 0, 5)))} &middot; ${money(s.bankroll)}</b>${icon('go', 'chev')}</button>` : ''}${list}</nav>
       <div class="extras">${button('go:settings', 'Settings', 'link')}${button('go:help', 'How to Play', 'link')}${button('go:credits', 'Credits', 'link')}${standalone() ? '' : button('full', fullLabel(), 'link')}</div></div>`; },
    level: () => { const m = modes.find(q => q.id === data.mode) || modes[0];
      return `<div class="sheet">${head(m.id === 'story2' ? 'Two players, one team' : 'The road to Vegas', 'How do you want it?', save ? `This starts a new story. Your ${esc(city(clamp(save.hall | 0, 0, 5)))} game will be replaced.` : m.id === 'story2' ? 'You play Rae and Roy, and take the shots in turn. Two controllers, or pass one.' : '')}
       <div class="levels scroll">${levels.map((l, i) => `<button type="button" data-nav data-act="level" data-id="${i}" class="level l${i} ${options.level === i ? 'last' : ''}">${lesson(i)}<strong>${l[0]}</strong><b>${l[1]}</b><small>${l[2]}</small></button>`).join('')}</div>${hint('Start')}</div>`; },
    quick: () => sheet('Quick match', 'Pick your trouble', gameTiles() + raceChips() + levelChips('Level'), rivalTiles() + hallTiles(), 'Rack them'),
    versus: () => sheet('Two players', 'Settle it', names() + raceChips() + levelChips('Aim help'), gameTiles() + hallTiles(), 'Rack them'),
    practice: () => sheet('Practice', 'Nobody watching', gameTiles() + levelChips('Aim help'), hallTiles(), 'Open the table'),
    tricks: () => { const l = data.list || []; return `<div class="sheet">${head('Trick shots', 'Show off', `${l.filter(t => t.done).length} of ${l.length} made`)}<div class="tricks scroll">${l.map((t, i) => `<button type="button" data-nav data-act="trick" data-id="${esc(t.id ?? i)}" class="trick ${t.done ? 'done' : ''}"><em>${i + 1}</em><b>${esc(t.name)}</b><small>${esc(t.note || t.text || '')}</small>${t.done ? icon('check') : icon('go')}</button>`).join('')}</div>${hint('Try it')}</div>`; },
    map: () => mapPage(),
    settings: () => `<div class="sheet narrow">${head(base === 'game' ? 'Paused' : 'Hustler 2.0', 'Settings')}<div class="rows scroll">${settings.map(row).join('')}</div>${hint('', 'Back', 'change')}</div>`,
    help: () => { const t = helpTab || (dev() === 'pad' ? 'pad' : dev() === 'touch' ? 'touch' : 'mouse');
      return `<div class="sheet">${head('How to play', t === 'rules' ? 'The house rules' : 'Your hands')}<div class="tabs" role="tablist">${[['pad', 'Controller'], ['mouse', 'Mouse and keys'], ['touch', 'Touch'], ['rules', 'Rules']].map(([k, n]) => `<button type="button" role="tab" aria-selected="${t === k}" data-nav data-act="tab" data-id="${k}" class="chip ${t === k ? 'on' : ''}">${n}</button>`).join('')}</div>
       ${t === 'rules' ? `<div class="rules scroll">${rules.map(r => `<section>${r[1] ? `<i class="big" style="background-image:var(--big${r[1]})"></i>` : ''}<h3>${r[0]}</h3>${r[2].map(q => `<p>${q}</p>`).join('')}</section>`).join('')}</div>` : `<dl class="controls scroll">${help[t][1].map(c => `<div><dt>${c[0]}</dt><dd>${c[1]}</dd></div>`).join('')}</dl>`}${hint('Change page')}</div>`; },
    credits: () => `<div class="sheet narrow">${head('Hustler 2.0', 'Credits')}<div class="scroll text" tabindex="-1">${credits || '<p>Loading the list.</p>'}</div>${hint('', 'Back', 'scroll')}</div>`,
    pause: () => `<div class="pause"><header class="head"><div><small>${esc(data.place || (G && halls[G.hall]?.name) || 'Time out')}</small><h2>Paused</h2></div></header><nav class="list">${button('resume', 'Resume', 'main')}${button('restart', esc(data.restart || 'Restart the match'))}${button('go:settings', 'Settings')}${button('go:help', 'How to Play')}${standalone() ? '' : button('full', fullLabel())}${button('quit', esc(data.quit || 'Leave the table'))}</nav>${hint('Choose', 'Resume')}</div>`,
    results: () => resultPage(),
    choice: () => `<div class="choice"><h2>${esc(data.title)}</h2>${data.sub ? `<p>${esc(data.sub)}</p>` : ''}<nav>${data.labels.map((l, i) => button('answer', esc(l), i ? '' : 'main', `data-id="${i}"`)).join('')}</nav></div>`
  };

  function row([name, label, list]) {
    const v = options[name], at = list ? Math.max(0, list.findIndex(q => q[0] === v)) : 0;
    const body = list ? `<output>${list[at][1]}</output>` : `<output class="bar" aria-label="${Math.round(v * 10)} of 10">${Array.from({length: 10}, (_, i) => `<i class="${i < Math.round(v * 10) ? 'on' : ''}"></i>`).join('')}</output>`;
    return `<div class="row" data-nav data-opt="${name}" tabindex="-1" role="group" aria-label="${label}"><span>${label}</span><button type="button" tabindex="-1" data-step="-1" aria-label="${label}, less">${icon('back')}</button>${body}<button type="button" tabindex="-1" data-step="1" aria-label="${label}, more">${icon('go')}</button></div>`;
  }
  function step(name, d, wrap = false) {
    const s = settings.find(q => q[0] === name), v = options[name]; let to;
    if (!s[2]) { to = Math.round((v + d * .1) * 10) / 10; if (wrap && to > 1) to = 0; to = clamp(to); }
    else { const i = Math.max(0, s[2].findIndex(q => q[0] === v)); to = s[2][(i + d + s[2].length) % s[2].length][0]; }
    if (to === v) return; set(name, to); snd('move');
    const old = page.querySelector(`[data-opt="${name}"]`), on = old === node; old.outerHTML = row(s); if (on) { node = null; select(page.querySelector(`[data-opt="${name}"]`)); }
  }

  // ---------------------------------------------------------------- the road map
  const lonlat = [[-77.9, 34.2], [-86.8, 36.2], [-90, 35.1], [-101.8, 35.2], [-108.7, 35.5], [-115.1, 36.2]];
  const drawnStops = lonlat.map(([a, b]) => [(a + 119) / 46, .5 - (b - 35.4) / 21]);
  const drawnMap = () => { const p = drawnStops.map(q => [q[0] * 1600, q[1] * 900]); let n = 7; const r = () => (n = n * 16807 % 2147483647) / 2147483647;
    return `<svg viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="mp" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#8a6a3f"/><stop offset=".45" stop-color="#4d3a22"/><stop offset="1" stop-color="#0d0a07"/></radialGradient></defs><rect width="1600" height="900" fill="url(#mp)"/><g fill="none" stroke="#d9b57a" opacity=".16">${Array.from({length: 9}, (_, i) => `<path d="M${i * 200} 0V900M0 ${i * 112}H1600"/>`).join('')}</g><g fill="none" stroke="#e9cf9c" stroke-width="1.500" opacity=".2">${Array.from({length: 26}, () => { let x = r() * 1600, y = r() * 900, d = `M${x | 0} ${y | 0}`; for (let i = 0; i < 6; i++) { x += (r() - .4) * 190; y += (r() - .5) * 120; d += `L${x | 0} ${y | 0}`; } return `<path d="${d}"/>`; }).join('')}</g></svg>`; };
  const loadMap = (() => { let p; return () => p ||= Promise.all([picture(ASSET + 'map.webp'), fetch(ASSET + 'map.json').then(r => r.ok ? r.json() : null).catch(() => null)]).then(([ok, j]) => {
    if (!ok || !j) return null; const list = j.stops || j.pins || j, W = j.width || j.w || 1, H = j.height || j.h || 1;
    const at = halls.map((h, i) => { const q = Array.isArray(list) ? list.find(s => s && (s.id === h.id)) || list[i] : list[h.id] || list[i]; const x = Array.isArray(q) ? q[0] : q?.x, y = Array.isArray(q) ? q[1] : q?.y; return [x > 1 ? x / W : x, y > 1 ? y / H : y]; });
    return at.every(q => q[0] >= 0 && q[0] <= 1 && q[1] >= 0 && q[1] <= 1) ? {at, ratio: W / H > .2 && W > 1 ? W / H : 16 / 9} : null; }); })();
  loadMap().then(m => { mapInfo = m; });
  function mapPage() {
    const d = data, now = clamp(d.hall | 0, 0, 5), done = i => d.finished || i < now; hallPick = clamp(hallPick, 0, 5);
    const cues = (d.cues || []).map(c => typeof c === 'string' ? {id: c, name: halls.find(h => h.prize === c)?.prizeName || 'House Cue'} : c);
    return `<div class="map"><div class="land"><i class="far" ${mapInfo ? `style="background-image:url(${ASSET}map.webp)"` : ''}></i><div class="sheetmap ${mapInfo ? 'art' : ''}">${mapInfo ? `<img src="${ASSET}map.webp" alt="">` : drawnMap()}<svg class="route" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"></svg>
      ${halls.map((h, i) => `<button type="button" data-nav data-act="pin" data-id="${i}" class="pin ${done(i) ? 'done' : i === now ? 'next' : 'locked'} ${i === hallPick ? 'on' : ''}" aria-label="${esc(h.place)}, ${done(i) ? 'won' : i === now ? 'next' : 'locked'}"><i>${done(i) ? icon('check') : i === now ? i + 1 : icon('lock')}</i><b>${esc(city(i))}</b></button>`).join('')}</div></div>
     <header class="maphead"><button type="button" data-nav data-act="back" class="round backBtn" aria-label="Main menu">${icon('back')}</button><div><small>Win back The Breakwater</small><h2>The road to Vegas</h2></div></header>
     <aside class="ledger"><div class="roll"><small>Bankroll</small><b>${money(d.bankroll)}</b></div><div class="stop"></div>
      <div class="kit scroll"><section class="clues"><h3>What we know</h3>${(d.clues || []).length ? `<ul>${d.clues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : '<p>Nothing yet. Somebody saw something.</p>'}</section>
      ${cues.length ? `<section class="cues"><h3>Your cue</h3>${cues.map(c => `<button type="button" data-nav data-act="cue" data-id="${esc(c.id)}" class="cue ${d.cue === c.id ? 'on' : ''}" aria-pressed="${d.cue === c.id}"><b>${esc(c.name)}</b>${c.note ? `<small>${esc(c.note)}</small>` : ''}${cueArt(c.id)}</button>`).join('')}</section>` : ''}</div>${hint('Choose', 'Main menu')}</aside></div>`;
  }
  function stopCard() {
    const el = page.querySelector('.stop'); if (!el) return; const i = hallPick, h = halls[i], d = data, now = clamp(d.hall | 0, 0, 5), won = d.finished || i < now, open = i === now && !d.finished, bet = d.bets?.[i];
    const race = Array.isArray(d.race) ? d.race[i] : d.race;
    el.innerHTML = `<div class="pic" style="--cloth:${h.cloth}"><i class="shot" data-photo="${ASSET}scene/${h.id}.webp"></i><div class="faces">${h.second ? faceTag(h.second) : ''}${faceTag(h.rival)}</div><div class="cap2"><small>${esc(h.place)}</small><b>${esc(h.name)}</b></div></div>
     <p class="vs">${h.second ? 'Wade and Wyatt Cobb' : esc(nameOf(h.rival))}<span>${h.second ? 'Eighteen wheels, two cues.' : esc(roleOf(h.rival))}</span></p>
     <dl><div><dt>Game</dt><dd><i class="ball b${h.nine ? 9 : 8}"></i>${h.id === 'velvet' ? '9-ball, then 8-ball' : h.nine ? '9-ball' : '8-ball'}${h.doubles ? ', partners' : ''}</dd></div>${race ? `<div><dt>Race to</dt><dd>${race}</dd></div>` : ''}<div class="stake"><dt>${won ? 'Won' : 'Stake'}</dt><dd>${money(open && d.stake || h.stake)}</dd></div></dl>
     <div class="deal">${open ? button('play', d.playLabel ? esc(d.playLabel) : `Play for ${money(d.stake || h.stake)}`, 'main') : `<p class="state">${icon(won ? 'check' : 'lock')}${won ? `Beaten. ${esc(h.prizeName)} is yours.` : `First, ${esc(city(now))}.`}</p>`}${bet && (won || open) ? button('bet', bet.done ? `Side bet won: ${esc(bet.name)}` : `Side bet: ${esc(bet.name)}, ${money(bet.stake || bet.bet)}`, 'small', bet.done ? 'disabled' : '') : ''}</div>`;
    dress(el); for (const p of page.querySelectorAll('.pin')) p.classList.toggle('on', +p.dataset.id === i);
  }
  function layMap() { // keep all six stops in the clear part of the screen, whatever its shape
    const box = page.querySelector('.sheetmap'); if (!box) return; const W = page.clientWidth, H = page.clientHeight, at = mapInfo?.at || drawnStops, ratio = mapInfo?.ratio || 16 / 9, side = page.querySelector('.ledger').getBoundingClientRect(), top = page.querySelector('.maphead').getBoundingClientRect();
    const x0 = Math.min(...at.map(q => q[0])), x1 = Math.max(...at.map(q => q[0])), y0 = Math.min(...at.map(q => q[1])), y1 = Math.max(...at.map(q => q[1]));
    const L = Math.max(46, top.left + 24), R = side.left - 56, T = top.bottom + 26, B = H - 62, cover = Math.max(W, H * ratio);
    const w = clamp((R - L) / (x1 - x0), cover * .8, cover * 1.7), fit = Math.min(w, (R - L) / (x1 - x0)), h = fit / ratio;
    box.style.width = fit + 'px'; box.style.height = h + 'px'; box.style.left = (L + R) / 2 - (x0 + x1) / 2 * fit + 'px'; box.style.top = clamp((T + B) / 2 - (y0 + y1) / 2 * h, Math.min(0, H - h), Math.max(0, H - h)) + 'px';
    page.querySelectorAll('.pin').forEach((p, i) => { p.style.left = at[i][0] * 100 + '%'; p.style.top = at[i][1] * 100 + '%'; });
    const now = data.finished ? 5 : clamp(data.hall | 0, 0, 5), seg = (i, c) => { const a = at[i], b = at[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - .035 * (i % 2 ? -1 : 1); return `<path class="${c}" d="M${a[0] * 1000} ${a[1] * 1000}Q${mx * 1000} ${my * 1000} ${b[0] * 1000} ${b[1] * 1000}"/>`; };
    page.querySelector('.route').innerHTML = [0, 1, 2, 3, 4].map(i => seg(i, i < now ? 'gone' : 'ahead')).join('');
  }
  addEventListener('resize', () => { if (screen === 'map') layMap(); });

  // ---------------------------------------------------------------- results
  function resultPage() {
    const d = data, two = Array.isArray(d.players) && d.players.length > 1, win = d.win !== false;
    const lines = s => [['Balls made', s.made], ['Longest run', s.run], ['Accuracy', s.shots ? Math.round(100 * Math.min(1, (s.hits ?? s.made ?? 0) / s.shots)) + '%' : null], ['Best shot', s.best], ['Fouls', s.fouls]].filter(q => q[1] != null && q[1] !== '');
    const table = s => `<dl>${lines(s || {}).map(q => `<div class="${q[0] === 'Best shot' ? 'long' : ''}"><dt>${q[0]}</dt><dd>${esc(q[1])}</dd></div>`).join('')}</dl>`;
    const nm = d.names || ['You', 'Rival'];
    return `<div class="results ${win ? 'win' : 'loss'}">${d.who ? `<figure class="hero" data-who="${esc(d.who)}">${bust}<img alt=""></figure>` : ''}
     <section class="tell"><small>${esc(d.over || (G && halls[G.hall]?.name) || 'Match over')}</small><h2>${esc(d.title || (win ? 'You win' : 'You lose'))}</h2>${d.line ? `<p class="line">${esc(d.line)}</p>` : ''}
     ${d.score ? `<div class="final"><span>${esc(nm[0])}</span><b>${d.score[0]}<i>:</i>${d.score[1]}</b><span>${esc(nm[1])}</span></div>` : ''}
     ${d.money || d.cue || d.clue ? `<div class="prizes">${d.money ? `<div class="cash ${d.money < 0 ? 'down' : ''}"><small>${d.money < 0 ? 'Lost' : 'Won'}</small><b data-count="${d.money}">${money(d.money)}</b>${d.bankroll != null ? `<em>Bankroll ${money(d.bankroll)}</em>` : ''}</div>` : ''}${d.cue ? `<div class="newcue"><small>New cue</small><b>${esc(d.cue.name)}</b>${cueArt(d.cue.id)}</div>` : ''}${d.clue ? `<div class="newclue"><small>Now we know</small><b>${esc(d.clue)}</b></div>` : ''}</div>` : ''}
     ${two ? `<div class="pair">${d.players.map((p, i) => `<div><h3>${esc(nm[i])}</h3>${table(p)}</div>`).join('')}</div>` : d.stats ? table(d.stats) : ''}
     <nav class="ends">${d.next === false ? '' : button('next', esc(d.next || 'Next'), 'main')}${d.rematch === false ? '' : button('rematch', esc(d.rematch || 'Rematch'), d.next === false ? 'main' : '')}${button('quit', 'Menu')}</nav></section></div>`;
  }
  function countUp() { const b = page.querySelector('[data-count]'); if (!b || options.reduceMotion) return; const n = +b.dataset.count, t0 = performance.now(); (function go(t) { if (!b.isConnected) return; const k = clamp((t - t0 - 250) / 900); b.textContent = money(n * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(go); })(t0); }

  // ---------------------------------------------------------------- moving about
  const pool = () => [...page.querySelectorAll('[data-nav]')].filter(n => !n.disabled && n.getClientRects().length);
  function select(n, quiet = true, scroll = true) {
    if (node === n) return; node?.classList.remove('nav'); node = n || null; if (!n) return;
    n.classList.add('nav'); if (n.tagName !== 'INPUT') n.focus?.({preventScroll: true}); else document.activeElement?.blur?.();
    if (scroll) n.scrollIntoView?.({block: 'nearest'});
    if (screen === 'map' && n.dataset.act === 'pin' && +n.dataset.id !== hallPick) { hallPick = +n.dataset.id; stopCard(); }
    if (!quiet) snd('move');
  }
  function first() { const p = pool(), f = q => p.find(n => n.matches(q)); return (screen === 'title' && !save && f(`[data-id="${lastMode}"]`)) || (screen === 'map' && (f('[data-act=play]') || f('.pin.on'))) || f('.last') || f('.main') || f('.chip.on') || f(':not(.backBtn)') || p[0]; }
  function move(dx, dy) {
    const p = pool(); if (!node || !p.includes(node)) { select(first(), false); return; }
    if (screen === 'credits' && dy) { page.querySelector('.scroll').scrollBy({top: dy * 120, behavior: 'smooth'}); return; }
    if (node.dataset.opt && dx) { step(node.dataset.opt, dx); return; }
    const a = node.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, cost = 1e9;
    for (const n of p) {
      if (n === node) continue; const b = n.getBoundingClientRect(), Xx = b.left + b.width / 2 - ax, Y = b.top + b.height / 2 - ay, along = dx ? Xx * dx : Y * dy; if (along < 4) continue;
      const gap = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right), q = along + gap * 3.2 + Math.abs(dx ? Y : Xx) * .35; if (q < cost) { cost = q; best = n; }
    }
    if (best) select(best, false);
    else if (dy && (screen === 'title' || screen === 'pause')) { const e = p.filter(n => Math.abs(n.getBoundingClientRect().left - a.left) < a.width); select(e[dy > 0 ? 0 : e.length - 1], false); }
    if (dy < 0 && !best) page.querySelector('.scroll')?.scrollTo?.({top: 0, behavior: 'smooth'});
  }
  function press() { if (!node || !node.isConnected) return select(first()); if (node.tagName === 'INPUT') { node.focus(); node.select(); return; } if (node.dataset.opt) step(node.dataset.opt, 1, true); else act(node.dataset.act, node.dataset.id, node); }
  function back() {
    if (screen === 'pause') return act('resume');
    if (screen === 'map') return act('quit');
    if (!screen || screen === 'title' || screen === 'results' || screen === 'loading' || screen === 'choice') return;
    snd('back'); const to = stack.pop() || [base === 'game' ? 'pause' : 'title', {}]; data = to[1]; draw(to[0]);
  }
  const push = () => stack.push([screen, data]);
  function start(cfg) { snd('start'); lastMode = cfg.mode; hide(); act_('start', {level: options.level, two: cfg.mode === 'story2' || cfg.mode === 'versus', ...cfg}); }
  function act(name, id, el) {
    if (!name) return;
    if (name === 'back') return back();
    if (name === 'full') return fullscreen();
    if (name === 'type') return el?.focus();
    if (name === 'set') return choose(el);
    if (name === 'pin') { snd('move'); hallPick = +id; stopCard(); return; }
    if (name === 'tab') { snd('move'); helpTab = id; draw('help', true, `[data-act=tab][data-id=${id}]`); return; }
    if (name.startsWith('go:')) { snd('ok'); push(); if (name === 'go:help') helpTab = null; draw(name.slice(3)); return; }
    if (name === 'mode') {
      snd('ok'); lastMode = id; push();
      if (id === 'tricks') { const list = act_('trickList'); if (!list?.length) { stack.pop(); return start({mode: 'tricks'}); } data = {list}; return draw('tricks'); }
      data = {mode: id}; return draw(id === 'story' || id === 'story2' ? 'level' : id);
    }
    if (name === 'level') { set('level', +id); return start({mode: data.mode || 'story', level: +id}); }
    if (name === 'continue') return start({mode: save?.two ? 'story2' : 'story', resume: true, level: save?.level ?? options.level});
    if (name === 'trick') return start({mode: 'tricks', trick: data.list.find((t, i) => String(t.id ?? i) === id)?.id ?? +id});
    if (name === 'begin') { const c = {mode: screen, nine: pick.nine, hall: pick.hall, race: pick.race}; if (screen === 'quick') c.rival = pick.rival; if (screen === 'versus') c.names = pick.names.map((n, i) => n.trim() || 'Player ' + (i + 1)); keep(); return start(c); }
    snd(name === 'play' ? 'start' : 'ok');
    if (name === 'cue') { data.cue = id; for (const c of page.querySelectorAll('.cue')) { c.classList.toggle('on', c.dataset.id === id); c.setAttribute('aria-pressed', c.dataset.id === id); } act_('cue', id); return; }
    if (name === 'play') { const h = hallPick; hide(); act_('play', {hall: h}); return; }
    if (name === 'bet') { const h = hallPick; hide(); act_('sideBet', h); return; }
    if (name === 'answer') { const f = data.done; hide(); f?.(+id); return; }
    hide(); act_(name);   // resume restart quit next rematch
  }
  function choose(el) {
    const k = el.dataset.key, raw = el.dataset.val, v = raw === 'true' ? true : raw === 'false' ? false : raw !== '' && !isNaN(raw) ? +raw : raw; snd('move');
    if (k === 'level') set('level', v); else pick[k] = v;
    const mark = (key, val) => { for (const n of page.querySelectorAll(`[data-key="${key}"]`)) { const on = n.dataset.val === String(val); n.classList.toggle('on', on); n.setAttribute('aria-pressed', on); } };
    mark(k, v);
    if (k === 'rival') { pick.hall = homeOf[v]; mark('hall', pick.hall); page.querySelector('.rnote').textContent = rivalNote(); } // they play best at home; the room can still be changed
    if (k === 'race') page.querySelector('.racenote').textContent = raceNote();
    if (k === 'level') page.querySelector('.lvnote').textContent = levels[v][1];
    keep();
  }
  root.addEventListener('click', e => {
    const h = e.target.closest('[data-hud]'); if (h) { h.blur(); act_({push: 'pushOut'}[h.dataset.hud] || h.dataset.hud); return; }
    const r = e.target.closest('[data-reel]'); if (r) { r.blur(); const c = r.dataset.reel; act_('replayCtl', c === 'stepb' ? 'step' : c, c === 'step' ? 1 : c === 'stepb' ? -1 : undefined); return; }
    if (story) { if (!e.target.closest('.skip') && e.target.closest('.scene')) nextLine(); return; }
    const s = e.target.closest('[data-step]'); if (s) { const q = s.closest('.row'); select(q); step(q.dataset.opt, +s.dataset.step); return; }
    const n = e.target.closest('[data-nav]'); if (!n || n.disabled) return; select(n, true, false); if (n.dataset.opt) { if (dev() !== 'touch') step(n.dataset.opt, 1, true); } else act(n.dataset.act, n.dataset.id, n);
  });
  root.addEventListener('input', e => { if (e.target.dataset.i != null) { pick.names[+e.target.dataset.i] = e.target.value; keep(); } });
  root.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || story || (!e.movementX && !e.movementY)) return; const n = e.target.closest('[data-nav]'); if (n && n !== node && n.dataset.act !== 'pin') select(n, true, false); }, {passive: true});
  root.addEventListener('focusin', e => { const n = e.target.closest?.('[data-nav]'); if (n && n !== node) { node?.classList.remove('nav'); node = n; n.classList.add('nav'); } });
  root.addEventListener('contextmenu', e => e.preventDefault());

  function draw(name, quiet, keepSel) {
    screen = name; page.innerHTML = pages[name](); page.dataset.name = name; node = null; sync(); dress(page);
    if (!quiet) { page.classList.remove('enter'); void page.offsetWidth; page.classList.add('enter'); }
    if (name === 'map') { layMap(); stopCard(); if (!mapInfo) loadMap().then(m => { if (m && !mapInfo) { mapInfo = m; if (screen === 'map') draw('map', true); } }); }
    if (name === 'results') { countUp(); const f = page.querySelector('.hero'); if (f) portrait(f, data.who, data.mood || (data.win === false ? 'calm' : 'win')); }
    if (name === 'credits') loadCredits();
    select(keepSel ? page.querySelector(keepSel) : first(), true, false);
  }
  async function loadCredits() {
    if (credits) return; let t = '';
    try { const r = await fetch(ASSET + 'CREDITS.md'); if (r.ok) t = await r.text(); } catch (_) {}
    if (t) credits = markdown(t); if (screen === 'credits') page.querySelector('.scroll').innerHTML = credits || '<p>The credits list did not load. Please try again in a moment.</p>';
  }
  function markdown(t) {
    const inline = s => esc(s).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '$1 <u>$2</u>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '$1').replace(/\s*[\u2013\u2014]\s*/g, ', ');
    return t.split(/\r?\n/).map(l => { const h = l.match(/^(#{1,6})\s+(.*)/); if (h) return h[1].length === 1 ? '' : `<h3>${inline(h[2])}</h3>`; if (!l.trim() || /^\s*\|?[\s:|-]+\|?\s*$/.test(l)) return ''; if (/^\s*\|/.test(l)) return `<p>${inline(l.replace(/^\s*\||\|\s*$/g, '').split('|').map(s => s.trim()).filter(Boolean).join('. '))}</p>`; const b = l.match(/^\s*[-*]\s+(.*)/); return `<p>${inline(b ? b[1] : l)}</p>`; }).join('');
  }

  // ---------------------------------------------------------------- story scenes
  function portrait(fig, who, mood) {
    const img = fig.querySelector('img'), want = who + '-' + mood; fig.dataset.want = want; fig.style.setProperty('--ink', ink[who] || '#e5b15a');
    const tries = [...new Set([mood, 'calm'])].map(m => `${ASSET}cast/${who}-${m}.webp`);
    (async () => { for (const src of tries) if (await picture(src)) { if (fig.dataset.want === want) { img.src = src; fig.classList.add('photo'); } return; } if (fig.dataset.want === want) { fig.classList.remove('photo'); img.removeAttribute('src'); } })();
  }
  // steps: [who, mood, text, {back}]; done(skipped). onLine(who, text, index) -> seconds of voice (or a promise of it, or 0). onStop() when a line is cut short.
  function scene(steps, {hall} = {}, done, {onLine, onStop} = {}) {
    if (story) endScene(true, true);
    const id = typeof hall === 'number' ? halls[hall]?.id : hall;
    screen = null; page.innerHTML = ''; node = null; stack = [];
    story = {steps: (steps || []).map(s => Array.isArray(s) ? {who: s[0], mood: s[1] || 'calm', text: s[2], back: s[3]?.back} : s), i: -1, done, onLine, onStop, full: '', shown: 0, cps: 44, hold: 0, place: '', side: {}, used: {}, t: performance.now(), voice: 0};
    scn.innerHTML = `<div class="set"><i class="old"></i><i class="now"></i></div><div class="shade"></div><figure class="actor left">${bust}<img alt=""></figure><figure class="actor right">${bust}<img alt=""></figure>
     <section class="say"><header><b></b><small></small></header><p aria-hidden="true"></p><div class="sr" aria-live="polite"></div><footer></footer></section><button type="button" class="skip" aria-label="Hold to skip the scene"><i></i><span>Hold to skip</span></button>`;
    scn.hidden = false; sync();
    for (const s of story.steps) { picture(`${ASSET}cast/${s.who}-${s.mood}.webp`); if (s.back) picture(`${ASSET}scene/${s.back}.webp`); }
    const sk = scn.querySelector('.skip'), off = () => { if (story) story.press = false; };
    sk.addEventListener('pointerdown', e => { e.preventDefault(); if (story) story.press = true; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) sk.addEventListener(n, off);
    sk.addEventListener('keydown', e => e.preventDefault());
    prompts(); backdrop(story.steps[0]?.back || id || 'breakwater'); nextLine(); requestAnimationFrame(tick);
  }
  function backdrop(p) {
    if (!p || p === story.place) return; const now = scn.querySelector('.now'), old = scn.querySelector('.old'), first = !story.place; story.place = p;
    if (!first) { old.style.cssText = now.style.cssText; old.className = now.className.replace('now', 'old').replace('fade', ''); }
    now.className = 'now'; const h = halls.find(q => q.id === p) || halls[0]; now.style.cssText = `--cloth:${h.cloth}`;
    const src = `${ASSET}scene/${p}.webp`, mine = p;
    picture(src).then(ok => { if (!story || story.place !== mine) return; now.style.backgroundImage = `url("${ok ? src : ASSET + 'ui/room.webp'}")`; now.classList.add('fade'); now.classList.toggle('stand', !ok && !p.startsWith('breakwater')); });
  }
  function prompts() { const f = scn.querySelector('footer'); if (f) f.innerHTML = dev() === 'touch' ? '<span>Tap for next</span>' : `<span>${dev() === 'pad' ? X.A : key('Space')} Next</span>`; const s = scn.querySelector('.skip span'); if (s) s.innerHTML = dev() === 'touch' ? 'Hold to skip' : `${dev() === 'pad' ? X.B : key('Esc')} Hold to skip`; }
  function nextLine() {
    const s = story; if (!s) return; const p = scn.querySelector('.say p');
    if (s.i >= 0 && s.shown < s.full.length) { s.shown = s.full.length; p.textContent = s.full; scn.querySelector('.say').classList.add('full'); return; }
    if (s.i >= 0) { try { s.onStop?.(); } catch (_) {} }
    if (++s.i >= s.steps.length) return endScene(false);
    const l = s.steps[s.i], who = l.who; if (l.back) backdrop(l.back);
    // Rae holds the left, everyone else the right; a third voice takes the place of whoever spoke longest ago.
    let side = Object.keys(s.side).find(k => s.side[k] === who);
    if (!side) { const like = who === 'rae' ? 'left' : 'right', other = like === 'left' ? 'right' : 'left', prev = s.steps[s.i - 1]?.who; const raeLater = who !== 'rae' && s.steps.some(q => q.who === 'rae');
      side = !s.side[like] ? like : !s.side[other] && !raeLater ? other : s.side[like] === prev && s.side[other] ? other : like; }
    const fig = scn.querySelector('.' + side), other = scn.querySelector(side === 'left' ? '.right' : '.left'), fresh = s.side[side] !== who; s.side[side] = who;
    if (fresh) { fig.classList.remove('in', 'photo'); void fig.offsetWidth; } portrait(fig, who, l.mood); fig.classList.add('in', 'talk'); other.classList.remove('talk');
    fig.classList.remove('jolt'); if (l.mood === 'shock' && !options.reduceMotion) { void fig.offsetWidth; fig.classList.add('jolt'); }
    const say = scn.querySelector('.say'); say.classList.remove('full'); say.dataset.side = side; say.style.setProperty('--ink', ink[who] || '#e5b15a'); say.querySelector('b').textContent = nameOf(who); say.querySelector('small').textContent = roleOf(who);
    s.full = String(l.text || ''); s.shown = options.reduceMotion ? s.full.length : 0; s.cps = 44; p.textContent = options.reduceMotion ? s.full : ''; scn.querySelector('.sr').textContent = nameOf(who) + ': ' + s.full; if (s.i) snd('page');
    let v = 0; try { v = s.onLine?.(who, s.full, s.i); } catch (e) { console.warn(e); }
    const at = s.i, pace = n => { if (story === s && s.i === at && n > .2) s.cps = clamp((s.full.length - s.shown) / (n * .9), 9, 60); }; v?.then ? v.then(pace, () => {}) : pace(v);
  }
  function tick(t) {
    const s = story; if (!s) return; const dt = clamp((t - s.t) / 1000, 0, .1); s.t = t;
    if (s.shown < s.full.length) { s.shown = Math.min(s.full.length, s.shown + dt * s.cps); scn.querySelector('.say p').textContent = s.full.slice(0, Math.floor(s.shown)); if (s.shown >= s.full.length) scn.querySelector('.say').classList.add('full'); }
    s.hold = s.press || holding ? s.hold + dt : Math.max(0, s.hold - dt * 3); scn.querySelector('.skip').style.setProperty('--h', clamp(s.hold / .8)); if (s.hold >= .8) return endScene(true);
    requestAnimationFrame(tick);
  }
  function endScene(skipped, silent) { const s = story; if (!s) return; story = null; holding = false; try { if (skipped || silent) s.onStop?.(); } catch (_) {} scn.hidden = true; scn.innerHTML = ''; sync(); if (!silent) s.done?.(!!skipped); }

  // ---------------------------------------------------------------- the match, on the glass
  const last = {}, put = (k, v, f) => { if (last[k] !== v) { last[k] = v; f(v); } };
  const el = {who: [$('.p0'), $('.p1')], tally: $('.tally'), nine: $('.nine'), hint: $('.hint'), bark: $('.bark'), coach: $('[data-hud=coach]'), push: $('[data-hud=push]'), replay: $('[data-hud=replay]'), reel: $('.reel')};
  const on = (b, i) => !!(b && b[i] && b[i].onTable && !b[i].pocketed);
  function team(g, i) { const p = g.players[i]; return p.members?.length > 1 ? p.members : null; }
  const tag = (p, k) => p.names?.[k] || short[p.members[k]] || p.members[k];
  function chip(g, i) {
    const p = g.players[i], st = g.state || {}, m = team(g, i), who = m || [p.who], cur = m ? (g.partner?.[i] || 0) % m.length : 0, nine = !!st.nine;
    const nm = m ? m.map((w, k) => `<span class="${k === cur ? 'cur' : ''}">${esc(tag(p, k))}</span>`).join('<s>&amp;</s>') : `<span class="cur">${esc(p.name || short[p.who] || 'Player ' + (i + 1))}</span>`;
    const grp = p.group || st.groups?.[i]; let balls = '';
    if (!nine && !g.trick) { if (!grp) balls = '<em>Open table</em>'; else { const from = grp === 'solids' ? 1 : 9; for (let b = from; b < from + 7; b++) balls += `<i class="ball b${b} ${on(g.balls, b) ? '' : 'gone'}"></i>`; balls += `<i class="ball b8 last ${on(g.balls, 8) ? '' : 'gone'}"></i>`; } }
    else if (nine) balls = `<em>${p.isCPU ? esc((roleOf(p.who).split('.')[0]) || '') : i === g.activePlayer ? 'At the table' : 'Waiting'}</em>`;
    return `<div class="heads ${m ? 'duo' : ''}">${who.map((w, k) => faceTag(w, m ? short[w] : p.name).replace('class="face"', `class="face ${k === cur ? 'cur' : ''}"`)).join('')}</div><div class="info"><b>${nm}</b><div class="rack">${balls}</div></div>`;
  }
  function hintText(g) {
    if (g.hint) return esc(g.hint); const p = g.players?.[g.activePlayer] || {}, st = g.state || {}, d = dev(), pad = d === 'pad', touch = d === 'touch';
    const m = esc(p.members?.length > 1 ? tag(p, (g.partner?.[g.activePlayer] || 0) % p.members.length) : p.name);
    if (g.mode === 'cpu' || g.mode === 'cpu-shoot') return st.isBreak ? `${m} breaks` : g.mode === 'cpu' ? `${m} is looking it over` : '';
    if (g.mode === 'place') return (g.place?.kitchen ? 'Set the cue ball behind the line' : 'Ball in hand, anywhere') + (pad ? `. ${X.LS} moves, ${X.A} sets it down` : touch ? '. Drag it, then let go' : '. Move it, then click');
    if (g.mode !== 'aim') return '';
    if (g.readout?.scratch && g.level === 0) return '<u class="bad">Careful: the cue ball may drop</u>';
    if (g.advice) return `<u class="mint">${esc(g.advice)}</u>`;
    if (g.push) return 'Push out: roll the cue ball anywhere';
    if (g.trick) return esc(g.trick.text || g.trick.name || '');
    if (g.callPocket?.needed) return `Call a pocket for the 8. ${pad ? X.X + ' changes it' : touch ? 'Tap the one you want' : key('P') + ' changes it'}`;
    if (st.isBreak) return m === 'You' ? 'Your break' : `${m} breaks`;
    if (st.nine) { let t = 1; while (t < 9 && !on(g.balls, t)) t++; return t === 9 ? 'Sink the 9 for the rack' : `Hit the ${t} first`; }
    if (!p.group && !st.groups?.[g.activePlayer]) return 'Open table. Anything but the 8.';
    return '';
  }
  function update(g, dt) {
    G = g || G; g = G;
    const inGame = !!g && g.players?.length > 1 && !['title', 'scene', undefined].includes(g.mode) && !story && !(screen && base === 'title');
    put('hud', inGame, v => { hud.hidden = !v; }); if (!inGame) return;
    const reel = g.mode === 'replay', st = g.state || {}, solo = !!g.trick || !!g.solo || g.cfg?.mode === 'practice';
    put('mode', (reel ? 'replaying' : '') + (screen ? ' under' : '') + (g.view === 'top' ? ' top' : '') + (st.nine ? ' isnine' : '') + (solo ? ' solo' : '') + (g.mode === 'over' ? ' over' : '') + (options.leftHanded ? ' lefty' : ''), v => { hud.className = 'hud ' + v; });
    if (reel) { const r = g.replayInfo || {}; el.reel.style.setProperty('--p', clamp((r.i || 0) / Math.max(1, (r.n || 1) - 1))); put('rplay', !r.paused && !r.ended, v => { el.reel.querySelector('[data-reel=toggle]').innerHTML = icon(v ? 'pause' : 'play'); }); put('rspd', r.speed ?? 1, v => { el.reel.querySelector('.spd').textContent = String(v).replace(/^0/, '') + 'x'; }); return; }
    for (const i of [0, 1]) {
      const p = g.players[i], sig = [p.name, p.who, p.members, g.partner?.[i], p.group, st.groups?.[i], st.nine, !!g.trick, st.nine && g.activePlayer, st.nine ? '' : g.balls?.map(b => on([b], 0) ? 1 : 0).join('')].join('|');
      put('chip' + i, sig, () => { el.who[i].innerHTML = chip(g, i); dress(el.who[i]); }); put('turn' + i, g.activePlayer === i && g.mode !== 'over', v => el.who[i].classList.toggle('turn', v));
    }
    const mt = g.match || g.cfg || {}, sc = mt.score || g.score || [0, 0];
    put('tally', [mt.race, sc, mt.stake, g.trick?.name, mt.label].join('|'), () => { el.tally.innerHTML = g.trick ? `<small>Trick shot</small><b class="tn">${esc(g.trick.name || '')}</b>` : solo ? '<small>Practice</small>' : `<small>${esc(mt.label || (mt.race > 1 ? `Race to ${mt.race}` : 'Single rack'))}</small><b>${sc[0]}<i>:</i>${sc[1]}</b>${mt.stake ? `<small class="stk">${money(mt.stake)}</small>` : ''}`; });
    put('nine', st.nine ? [1, 2, 3, 4, 5, 6, 7, 8, 9].map(b => on(g.balls, b) ? 1 : 0).join('') : '', v => { const t = v.indexOf('1'); el.nine.innerHTML = [...v].map((q, i) => `<i class="ball b${i + 1} ${q === '1' ? '' : 'gone'} ${i === t ? 'target' : ''}"></i>`).join(''); });
    put('hint', hintText(g), v => { el.hint.innerHTML = v; el.hint.classList.toggle('off', !v); });
    const human = g.mode === 'aim' && !g.players[g.activePlayer]?.isCPU;
    put('coach', human && g.level === 0 && !g.trick, v => el.coach.classList.toggle('on', v));
    put('push', human && !!g.canPush, v => el.push.classList.toggle('on', v)); put('pushed', !!g.push, v => { el.push.classList.toggle('lit', v); el.push.querySelector('span').textContent = v ? 'Pushing out' : 'Push out'; });
    put('replay', !!g.canReplay && !!g.replayGreat && g.mode !== 'rolling', v => el.replay.classList.toggle('on', v));
  }
  let barkT = 0;
  function say(who, text, seconds = 2.6) { // one line from somebody at the table, under their own name
    clearTimeout(barkT); if (!text) { el.bark.hidden = true; return; }
    const ps = G?.players || [], has = i => ps[i] && (ps[i].who === who || ps[i].members?.includes(who)), side = has(1) ? 1 : has(0) ? 0 : who === 'rae' || who === 'roy' ? 0 : 1;
    el.bark.hidden = true; void el.bark.offsetWidth; el.bark.className = 'bark s' + side; el.bark.style.setProperty('--ink', ink[who] || '#e5b15a'); el.bark.innerHTML = `${has(side) ? '' : faceTag(who)}<div><b>${esc(short[who] || who)}</b><p>${esc(text)}</p></div>`; el.bark.hidden = false; dress(el.bark);
    barkT = setTimeout(() => { el.bark.classList.add('out'); barkT = setTimeout(() => { el.bark.hidden = true; }, 300); }, Math.max(1.6, seconds + .5) * 1000);
  }

  // ---------------------------------------------------------------- public
  function show(name, d) {
    if (story) endScene(true, true);
    if (name === 'title') { base = 'title'; if (d && 'save' in d) save = d.save; } else if (name === 'loading') base = 'title'; else if (name === 'pause') base = 'game'; else if (name === 'map') { base = 'map'; hallPick = clamp((d?.pick ?? d?.hall) | 0, 0, 5); } else if (name === 'results') base = 'game';
    stack = []; data = d || {}; if (name === 'title' || name === 'map' || name === 'results') { bannerEl.hidden = true; el.bark.hidden = true; } draw(name);
  }
  function hide() { screen = null; page.innerHTML = ''; node = null; stack = []; sync(); document.activeElement?.blur?.(); }
  function progress(p, text) { if (screen !== 'loading') show('loading'); const l = page.querySelector('.load'); l.style.setProperty('--p', clamp(p)); if (text) l.querySelector('small').textContent = text; }
  function nav(dir) {
    if (story) { if (dir === 'ok' || dir === 'right') nextLine(); return; }
    if (!screen || screen === 'loading') return;
    if (dir === 'up') move(0, -1); else if (dir === 'down') move(0, 1); else if (dir === 'left') move(-1, 0); else if (dir === 'right') move(1, 0); else if (dir === 'ok') press(); else if (dir === 'back') back();
  }
  // Pixels to keep clear of the glass, for framing the table from above.
  function safe() { const W = innerWidth, H = innerHeight, small = H < 500; const side = small ? 74 : 92; return {top: Math.round(hud.hidden ? 0 : (last.mode || '').includes('isnine') ? (small ? 84 : 118) : (small ? 70 : 96)), bottom: small ? 10 : 24, left: side, right: small ? 78 : 96, width: W, height: H}; }
  const api = {device: () => dev(), progress, show, hide, isOpen: () => !!screen || !!story, screen: () => story ? 'scene' : screen, update, nav, hold: v => { holding = !!v; }, toast, banner, choice: (title, sub, labels, done) => { base = 'game'; stack = []; data = {title, sub, labels: labels || ['OK'], done}; draw('choice'); }, say, scene, results: d => show('results', d), live: (v = true) => { liveOn = !!v; sync(); }, safe, fullscreen, setDevice: d => { if (d && d !== guess) { guess = d; relabel(); } }};
  relabel(); sync(); return api;
}
