// Title screen: the rocket at dawn (slow Ken Burns push, drifting vapor), logo, menu, live controller status.
import { el } from '../engine/util.js';
import { button } from '../engine/nav.js';
import { QUALITY } from '../engine/renderer.js';
import { DIFFICULTY } from './data.js';

export function showTitle(game) {
  const root = game.dom.screen; root.innerHTML = ''; root.classList.remove('hidden');
  game.dom.fade.style.background = '#000'; game.dom.fade.style.opacity = 0;
  const st = game.save.settings, hasImg = game.assets.has('assets/img/title.jpg');
  const t = el('div', 'title');
  t.innerHTML = `<div class="bg${hasImg ? '' : ' proc'}"${hasImg ? ' style="background-image:url(assets/img/title.jpg)"' : ''}></div><canvas class="vapor"></canvas><div class="shade"></div>
  <div class="col">
    <div class="logo"><div class="pre">Vonderau Games presents</div><h1><span class="the">The</span>Vanished</h1><div class="sub"><i></i>Black Hole Edition</div></div>
    <div class="menu"></div>
    <div class="pads"><div class="pad" data-pad="0"><i class="dot"></i><div><b>Player 1</b><span></span></div></div><div class="pad" data-pad="1"><i class="dot"></i><div><b>Player 2</b><span></span></div></div></div>
  </div>
  <div class="foot"><a href="../" data-hub>‹ All games</a> · v1.0</div>
  <div class="tap">${game.input.lastDevice === 'touch' ? 'Tap to begin' : 'Press any button'}</div>`;
  root.appendChild(t); t.classList.add('gate');          // menu stays hidden until the first press ("press any button")
  const menu = t.querySelector('.menu'), tap = t.querySelector('.tap');
  const diffIds = ['easy', 'normal', 'hard'], qIds = ['auto', 'low', 'medium', 'high'];
  const qLabel = () => (st.quality === 'auto' ? `Auto · ${game.renderer.q.label}` : QUALITY[st.quality].label);

  const bNew = button({ label: 'New game', cls: 'primary', onClick: async () => {
    if (game.save.exists && !(await game.panels.confirm('Start over?', 'This replaces your saved expedition (' + game.save.summary() + ').', 'New game'))) return;
    leave(); game.newGame(st.difficulty);
  } });
  const bCont = button({ label: 'Continue', sub: game.save.exists ? game.save.summary() : 'No expedition saved yet', disabled: !game.save.exists, onClick: () => { leave(); game.continueGame(); } });
  const bDiff = button({ label: 'Difficulty', sub: DIFFICULTY[st.difficulty].blurb, value: DIFFICULTY[st.difficulty].label, cycle: (d, b) => { st.difficulty = diffIds[(diffIds.indexOf(st.difficulty) + d + 3) % 3]; b.setLabel('Difficulty', DIFFICULTY[st.difficulty].blurb); b.setValue(DIFFICULTY[st.difficulty].label); game.save.saveSettings(); } });
  const bQual = button({ label: 'Graphics', value: qLabel(), cycle: (d, b) => { st.quality = qIds[(qIds.indexOf(st.quality) + d + 4) % 4]; game.applySettings(); b.setValue(qLabel()); game.save.saveSettings(); } });
  const bFull = button({ label: 'Full screen', value: game.isFullscreen ? 'On' : 'Off', onClick: () => { game.toggleFullscreen(); } });
  const bSet = button({ label: 'Settings & controls', onClick: () => game.panels.settings() });
  menu.append(...(game.save.exists ? [bCont, bNew] : [bNew, bCont]), bDiff, bQual, bFull, bSet);
  const onFs = () => bFull.setValue(game.isFullscreen ? 'On' : 'Off');
  document.addEventListener('fullscreenchange', onFs); document.addEventListener('webkitfullscreenchange', onFs);

  // vapor: soft drifting blobs + a few bright motes, drawn at low resolution
  const cv = t.querySelector('canvas.vapor'), c2 = cv.getContext('2d'); let W = 0, H = 0;
  const size = () => { W = cv.width = Math.max(160, Math.round(window.innerWidth / 4)); H = cv.height = Math.max(90, Math.round(window.innerHeight / 4)); };
  size(); window.addEventListener('resize', size);
  const puffs = Array.from({ length: 26 }, () => ({ x: Math.random(), y: 0.45 + Math.random() * 0.6, r: 0.08 + Math.random() * 0.16, s: 0.004 + Math.random() * 0.012, a: 0.04 + Math.random() * 0.07, p: Math.random() * 6 }));
  const motes = Array.from({ length: 50 }, () => ({ x: Math.random(), y: Math.random(), s: 0.005 + Math.random() * 0.02, a: Math.random() * 6 }));
  let started = false, time = 0, alive = true;

  const begin = () => {
    if (started) return; started = true; game.audio.unlock(); tap.remove(); t.classList.remove('gate');
    game.audio.music('opening', { fade: 2.5 });
    game.nav.push(t, { initial: game.save.exists ? bCont : bNew });
  };
  tap.addEventListener('pointerup', begin);

  const padEls = Array.from(t.querySelectorAll('.pad'));
  game.onFrame = (dt) => {
    if (!alive) return; time += dt;
    if (!started && (game.input.menu.any || game.input.menu.confirm)) begin();
    // controller lights
    padEls.forEach((e, i) => { const s = game.input.padStatus(i); const txt = s.connected ? s.name + (s.rumble ? ' · rumble' : '') : (i === 0 ? 'Keyboard / touch ready' : 'Press a button to connect'); if (e._t !== txt) { e._t = txt; e.classList.toggle('on', s.connected); e.querySelector('span').textContent = txt; } });
    c2.clearRect(0, 0, W, H);
    for (const p of puffs) { p.x += p.s * dt; if (p.x - p.r > 1.1) p.x = -p.r - 0.1; const x = p.x * W, y = (p.y + Math.sin(time * 0.2 + p.p) * 0.02) * H, r = p.r * W; const g = c2.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,214,170,${p.a})`); g.addColorStop(1, 'rgba(255,214,170,0)'); c2.fillStyle = g; c2.fillRect(x - r, y - r, r * 2, r * 2); }
    c2.fillStyle = '#ffe9c8';
    for (const m of motes) { m.y -= m.s * dt; m.x += Math.sin(time * 0.6 + m.a) * 0.0006; if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); } c2.globalAlpha = 0.25 + 0.25 * Math.sin(time * 2 + m.a); c2.fillRect(m.x * W, m.y * H, 1, 1); }
    c2.globalAlpha = 1;
  };
  function leave() { alive = false; game.onFrame = null; game.nav.clear(); window.removeEventListener('resize', size); document.removeEventListener('fullscreenchange', onFs); document.removeEventListener('webkitfullscreenchange', onFs); }
}
