// Opening cinematic: (a) text crawl over a procedural starfield, (b) hard cut to film clips 01→07 with
// our own sound beds and cue-driven rumble, (c) white flash that carries into the wake-up at the hub.
import { el, sleep, withTimeout } from '../engine/util.js';
import { playFilm, clipsFromTimeline } from '../engine/film.js';
import { CRAWL } from './data.js';

export async function playOpening(game) {
  const root = game.dom.cine; root.innerHTML = ''; root.classList.remove('hidden');
  game.dom.screen.classList.add('hidden'); game.dom.screen.innerHTML = '';
  const fast = game.debug.has('fast');
  const timelineP = withTimeout(game.assets.json('assets/video/timeline.json'), 5000, null);
  // warm the first clips while the crawl plays
  const warm = ['01', '02'].map((id) => { const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.playsInline = true; if (game.assets.has(`assets/video/${id}.mp4`)) v.src = `assets/video/${id}.mp4`; return v; });

  let skipped = await crawl(game, root, fast);
  let whiteOut = false;
  if (!skipped) {
    const timeline = await timelineP;
    const ids = ['01', '02', '03', '04', '05', '06', '07'].filter((id) => game.assets.has(`assets/video/${id}.mp4`));
    const clips = clipsFromTimeline(timeline, ids);
    for (const c of clips) if (c.audio && !game.assets.has(c.audio)) c.audio = null;
    const rumble = ((timeline && timeline.rumble) || DEFAULT_RUMBLE).filter((r) => r.clip !== '07' && r.clip !== '05' && r.clip !== '06');
    game.audio.music(null, { fade: 0.08 });                       // hard cut: the score stops with the picture
    const drones = {}; let flashStarted = false, pulseT = 0;
    const res = await playFilm(game, {
      root, clips, rumble, keepOpen: true,
      onClipStart(i, clip) {
        // procedural beds when the recorded ones are missing
        if (!clip.audio) {
          if (clip.id === '03' || clip.id === '04') { drones.r = drones.r || game.audio.drone('rumble'); }
          if (clip.id === '01') { drones.w = game.audio.drone('wind'); drones.w.set(0.25, 500, 1.5); }
        }
        if (clip.id === '05') { for (const k in drones) drones[k].stop(0.02); game.input.stopRumble(); }   // abrupt silence
        if (clip.id === '07' && !clip.audio) { drones.h = game.audio.drone('hum'); }
      },
      onTime(i, t, clip, api) {
        if (drones.r && !clip.audio) { if (clip.id === '03') drones.r.set(t < 1.5 ? 0.05 : t < 2.75 ? 0.3 : 0.7, 90 + t * 40, 0.2); else if (clip.id === '04') drones.r.set(t < 1.5 ? 0.8 : 1.2, 300 + t * 60, 0.2); }
        if (clip.id === '07') {
          // a rising, unsettling pulse: slow heartbeat that quickens and deepens
          const k = Math.min(1, t / 4.2); pulseT -= 1 / 60;
          if (drones.h) { drones.h.set(0.2 + k * 0.9, 200, 0.2); drones.h.tone(55 + k * 60); }
          if (pulseT <= 0) { pulseT = 0.62 - k * 0.42; game.input.rumbleAll({ weak: 0.15 + k * 0.55, strong: 0.1 + k * 0.9 }, 90 + k * 120); }
          if (t >= 3.6) { api.flash(Math.min(1, (t - 3.6) / 0.6)); if (!flashStarted) { flashStarted = true; if (game.assets.has('assets/audio/cinematic/cine_white_flash.m4a')) game.audio.play('assets/audio/cinematic/cine_white_flash.m4a', { volume: 0.9 }); else game.audio.sfx('part', { volume: 0.6 }); } }
        }
      },
    });
    skipped = res.skipped;
    for (const k in drones) drones[k].stop(0.3);
    game.input.stopRumble();
    if (!skipped) {
      // page-made white flash, then hold white: the hub fades up out of it
      const f = game.dom.fade; f.style.transitionDuration = '0ms'; f.style.background = '#fff'; f.style.opacity = 1; whiteOut = true;
      game.input.rumbleAll({ weak: 1, strong: 1 }, 250);
      await sleep(fast ? 50 : 900);
      res.api.close();
    }
  }
  warm.forEach((v) => { v.removeAttribute('src'); try { v.load(); } catch (_) { /* ignore */ } });
  if (skipped) { game.audio.music(null, { fade: 0.4 }); const f = game.dom.fade; f.style.background = '#000'; await game.fade(true, 250); }
  root.classList.add('hidden'); root.innerHTML = '';
  game.onFrame = null;
  game._whiteOut = whiteOut;
  if (skipped) setTimeout(() => { game.dom.fade.style.opacity = 0; }, 300);
  return { skipped };
}

const DEFAULT_RUMBLE = [
  { clip: '03', from: 1.5, to: 2.75, weak: 0.25, strong: 0.1 }, { clip: '03', from: 2.75, to: 8, weak: 0.6, strong: 0.45 },
  { clip: '04', from: 0, to: 1.5, weak: 0.6, strong: 0.5 }, { clip: '04', from: 1.5, to: 6, weak: 1, strong: 1 }, { clip: '04', from: 6, to: 9, weak: 0.8, strong: 0.7 },
];

/** Text crawl. Cool white/teal type that fades up and recedes; its own look. Resolves true if skipped. */
function crawl(game, root, fast) {
  return new Promise((resolve) => {
    const cv = el('canvas', 'stars'), layer = el('div', 'crawl'), skip = el('div', 'skip');
    layer.innerHTML = '<div class="stamp">Prologue</div>';
    skip.innerHTML = `<span>${game.input.lastDevice === 'touch' ? 'Hold to skip' : `Hold <span class="kbd b">${game.input.lastDevice === 'kb' ? 'Esc' : 'B'}</span> skip`}</span><div class="ring"></div>`;
    root.append(cv, layer, skip);
    const g = cv.getContext('2d'); let W, H;
    const size = () => { const pr = Math.min(1.5, window.devicePixelRatio || 1); W = cv.width = Math.round(window.innerWidth * pr); H = cv.height = Math.round(window.innerHeight * pr); };
    size(); window.addEventListener('resize', size);
    // the real sky behind the drifting stars: NASA's Deep Star Map (the same picture the `space` sky preset uses), if it is there
    const mapFile = game.assets.first('assets/textures/sky_real/starmap_4k.jpg', 'assets/textures/sky_real/starmap_1k.jpg'); let map = null;
    if (mapFile) { const im = new Image(); im.onload = () => { map = im; }; im.src = mapFile; }
    const stars = Array.from({ length: 420 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), s: Math.random(), c: Math.random() }));
    // with "Voices (experimental)" on, each paragraph waits for its narrator clip (11 s, 10.8 s, 7.2 s) instead of the reading pace
    const voiced = !fast && game.voices && game.voices.on; if (voiced) game.voices.preload();
    const per = fast ? 0.5 : voiced ? 12.6 : 9.6, gap = fast ? 0.35 : voiced ? 11.8 : 8.2; let t = 0, idx = 0, hold = 0, touch = false, done = false;
    const pd = () => { touch = true; }, pu = () => { touch = false; };
    root.addEventListener('pointerdown', pd); root.addEventListener('pointerup', pu); root.addEventListener('pointercancel', pu);
    game.audio.music('opening', { fade: 2 });
    const finish = (skipped) => { if (done) return; done = true; window.removeEventListener('resize', size); root.removeEventListener('pointerdown', pd); root.removeEventListener('pointerup', pu); root.removeEventListener('pointercancel', pu); game.onFrame = null; if (game.voices) game.voices.stop(); cv.remove(); layer.remove(); skip.remove(); resolve(skipped); };
    game.onFrame = (dt) => {
      t += dt;
      // starfield: slow drift toward the viewer, a teal dust lane, and one bright wandering star
      g.fillStyle = '#02040a'; g.fillRect(0, 0, W, H);
      if (map) {      // a slow pan along the Milky Way, dimmed so the type stays readable
        const sw = map.width * 0.42, sh = sw * H / W, sx = map.width * (0.3 + 0.05 * Math.min(1, t / 40)), sy = Math.min(map.height - sh, map.height * 0.16);
        g.globalAlpha = 0.62 * Math.min(1, t / 2.5); try { g.drawImage(map, sx, sy, sw, sh, 0, 0, W, H); } catch (_) { map = null; } g.globalAlpha = 1;
      }
      const gr = g.createRadialGradient(W * 0.68, H * 0.38, 0, W * 0.68, H * 0.38, Math.max(W, H) * 0.7); gr.addColorStop(0, 'rgba(30,90,100,0.28)'); gr.addColorStop(0.5, 'rgba(40,24,80,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (const s of stars) {
        s.z -= dt * 0.012 * (0.4 + s.s); if (s.z <= 0.02) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; }
        const k = 0.55 / s.z, x = W / 2 + s.x * k * W * 0.5, y = H / 2 + s.y * k * H * 0.5; if (x < 0 || x > W || y < 0 || y > H) { s.z = 1; continue; }
        const a = Math.min(1, (1 - s.z) * 1.6) * (0.55 + 0.45 * Math.sin(t * (1 + s.s * 3) + s.c * 30)), r = (0.5 + s.s * 1.4) * (1.2 - s.z) * (W / 1400 + 0.5);
        g.fillStyle = s.c > 0.85 ? `rgba(255,220,180,${a})` : s.c > 0.6 ? `rgba(160,240,235,${a})` : `rgba(235,245,255,${a})`; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
      }
      // paragraphs
      if (idx < CRAWL.length && t >= idx * gap + 0.8) { const p = el('p', 'go', CRAWL[idx]); p.style.setProperty('--dur', per + 's'); layer.appendChild(p); if (voiced) game.voices.crawl(idx); idx++; }
      if (t > (CRAWL.length - 1) * gap + per + 0.6) finish(false);
      const p = game.input.players; const held = p[0].down('b') || p[1].down('b') || game.input.keys.has('Escape') || touch;
      hold = held ? hold + dt : Math.max(0, hold - dt * 2); skip.querySelector('.ring').style.setProperty('--p', Math.min(1, hold / 0.9));
      if (hold >= 0.9) finish(true);
    };
  });
}
