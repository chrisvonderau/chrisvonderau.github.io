// Reusable film-clip sequence player (opening cinematic, ending).
// Two stacked <video> elements: the next clip is preloaded behind the current one so cuts are seamless.
// Videos are muted + playsinline (iOS autoplay); sound comes from our own audio beds; rumble follows a cue plan.
// A clip that fails or stalls is skipped after a timeout — the sequence can never hang.
import { el, esc, sleep } from './util.js';

/**
 * @param game  Game (for input, audio)
 * @param o {
 *   clips: [{ id:'03', src:'assets/video/03.mp4', poster?, title?, duration? (s, used for stall watchdog), end? (cut early at this time),
 *             audio? (url or registered name), audioVolume?, loop? (loop until controller.next()/stop()) }],
 *   rumble: [{ clip:'03', from, to, weak, strong }],         // times in seconds from the start of that clip
 *   root: Element (default game.dom.cine),  letterbox: css height of the bars (default '9vh', 0 for none),
 *   skippable: true,  skipLabel: 'Skip',
 *   onClipStart(i, clip, api), onClipEnd(i, clip, api)       // may be async; the next clip waits for onClipEnd
 *   onTime(i, t, clip, api)                                   // every frame while a clip plays
 *   between(i, api)                                           // async hook after clip i, before clip i+1 (e.g. an in-engine shot); film layer is hidden while it runs
 *   keepOpen: false   // true = leave the last frame on screen and return; call api.close() yourself (credits backdrop)
 * }
 * @returns Promise<{skipped: boolean, api}>   api: {root, flash(opacity), close(), skip(), video (current element)}
 */
export async function playFilm(game, o) {
  const root = o.root || game.dom.cine; const clips = o.clips || []; const prevFrame = game.onFrame;
  const wrap = el('div', 'film'); wrap.style.setProperty('--lb', o.letterbox === undefined ? '9vh' : o.letterbox);
  wrap.innerHTML = `<video muted playsinline webkit-playsinline preload="auto" disablepictureinpicture></video><video muted playsinline webkit-playsinline preload="auto" disablepictureinpicture></video><div class="card"></div><div class="bar t"></div><div class="bar b"></div><div class="flash"></div>${o.skippable === false ? '' : `<div class="skip"><span></span><div class="ring"></div></div>`}`;
  root.classList.remove('hidden'); root.appendChild(wrap);
  const vids = Array.from(wrap.querySelectorAll('video')), flashEl = wrap.querySelector('.flash'), skipEl = wrap.querySelector('.skip');
  for (const v of vids) { v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('muted', ''); v.controls = false; }
  let skipped = false, closed = false, skipHold = 0, touchHold = false, current = null, sound = null, wake = null, lastRumble = 0, rumbling = false;
  const api = { root: wrap, flash(v) { flashEl.style.opacity = v; }, close() { if (closed) return; closed = true; game.onFrame = prevFrame; if (sound) sound.stop(0.3); game.input.stopRumble(); for (const v of vids) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (_) { /* ignore */ } } wrap.remove(); wrap.removeEventListener('pointerdown', pd); }, skip() { skipped = true; if (wake) wake(); }, video: null, next() { if (wake) wake(); } };
  const pd = () => { touchHold = true; }, pu = () => { touchHold = false; };
  wrap.addEventListener('pointerdown', pd); wrap.addEventListener('pointerup', pu); wrap.addEventListener('pointercancel', pu); wrap.addEventListener('pointerleave', pu);
  if (skipEl) skipEl.firstChild.innerHTML = game.input.lastDevice === 'touch' ? 'Hold to skip' : `Hold <span class="kbd b">${game.input.lastDevice === 'kb' ? 'Esc' : 'B'}</span> ${esc(o.skipLabel || 'skip')}`;

  const prep = (v, clip) => new Promise((res) => {
    if (!clip) return res(false);
    let done = false; const fin = (ok) => { if (done) return; done = true; v.removeEventListener('canplaythrough', okFn); v.removeEventListener('loadeddata', okFn2); v.removeEventListener('error', bad); clearTimeout(to); res(ok); };
    const okFn = () => fin(true), okFn2 = () => { if (v.readyState >= 3) fin(true); }, bad = () => fin(false);
    v.addEventListener('canplaythrough', okFn); v.addEventListener('loadeddata', okFn2); v.addEventListener('error', bad);
    const to = setTimeout(() => fin(v.readyState >= 2), o.loadTimeout ?? 7000);
    try { if (clip.poster) v.poster = clip.poster; v.src = clip.src; v.loop = !!clip.loop; v.load(); } catch (_) { fin(false); }
  });

  game.onFrame = (dt) => {
    if (prevFrame && o.keepFrameHook) prevFrame(dt);
    if (closed) return;
    // hold-to-skip
    if (o.skippable !== false) {
      const p = game.input.players; const held = p[0].down('b') || p[1].down('b') || game.input.keys.has('Escape') || touchHold;
      skipHold = held ? skipHold + dt : Math.max(0, skipHold - dt * 2);
      if (skipEl) skipEl.querySelector('.ring').style.setProperty('--p', Math.min(1, skipHold / 0.9));
      if (skipHold >= 0.9 && !skipped) api.skip();
    }
    if (current && current.v && !current.v.paused) {
      const t = current.v.currentTime;
      if (o.onTime) { try { o.onTime(current.i, t, current.clip, api); } catch (e) { console.error(e); } }
      // rumble plan
      let seg = null; for (const r of o.rumble || []) if (r.clip === current.clip.id && t >= r.from && t < r.to) seg = r;
      if (seg) { lastRumble -= dt; if (lastRumble <= 0) { lastRumble = 0.08; game.input.rumbleAll({ weak: seg.weak, strong: seg.strong }, 160); } rumbling = true; }
      else if (rumbling) { rumbling = false; lastRumble = 0; game.input.stopRumble(); }
      if (current.clip.end && t >= current.clip.end && wake) wake();
    }
  };

  let a = 0; let ready = prep(vids[0], clips[0]);
  for (let i = 0; i < clips.length && !skipped && !closed; i++) {
    const clip = clips[i], v = vids[a], other = vids[1 - a];
    const ok = await ready;
    if (skipped || closed) break;
    ready = prep(other, clips[i + 1]);                 // start buffering the next clip now
    if (!ok) { console.warn('[film] clip unavailable, skipping:', clip.src); continue; }
    current = { v, clip, i }; api.video = v;
    try { v.currentTime = 0; } catch (_) { /* ignore */ }
    let playing = true;
    try { const p = v.play(); if (p && p.catch) await p.catch(() => { playing = false; }); } catch (_) { playing = false; }
    if (!playing) { console.warn('[film] could not start clip, skipping:', clip.src); current = null; continue; }
    v.classList.add('on'); other.classList.remove('on');
    if (sound) { sound.stop(0.05); sound = null; }
    if (clip.audio) sound = game.audio.play(clip.audio, { volume: clip.audioVolume ?? 1 });
    if (o.onClipStart) { try { await o.onClipStart(i, clip, api); } catch (e) { console.error(e); } }
    // wait for the end: 'ended', an early cut, a skip, or the stall watchdog
    await new Promise((res) => {
      let fin = false; const done = () => { if (fin) return; fin = true; v.removeEventListener('ended', done); clearInterval(wd); wake = null; res(); };
      wake = done; if (!clip.loop) v.addEventListener('ended', done);
      let lastT = -1, stall = 0; const wd = setInterval(() => { if (clip.loop) return; if (v.currentTime === lastT) { stall += 0.5; if (stall >= 3.5) { console.warn('[film] clip stalled, moving on:', clip.src); done(); } } else { stall = 0; lastT = v.currentTime; } }, 500);
    });
    game.input.stopRumble(); rumbling = false;
    if (skipped || closed) break;
    if (o.onClipEnd) { try { await o.onClipEnd(i, clip, api); } catch (e) { console.error(e); } }
    if (o.between && i < clips.length - 1) { current = null; wrap.style.visibility = 'hidden'; try { await o.between(i, api); } catch (e) { console.error(e); } wrap.style.visibility = ''; }
    a = 1 - a;
  }
  current = null;
  if (!o.keepOpen || skipped) api.close();
  else game.onFrame = prevFrame && o.keepFrameHook ? prevFrame : null;
  return { skipped, api };
}

/** Build the clip list for ids from assets/video/timeline.json (or defaults when the file is missing). */
export function clipsFromTimeline(timeline, ids, base = 'assets/video/') {
  return ids.map((id) => {
    const c = (timeline && timeline.clips && timeline.clips[id]) || {};
    const audio = c.audio ? (base + c.audio).replace(/[^/]+\/\.\.\//g, '') : null;
    return { id, src: base + (c.file || id + '.mp4'), poster: base + (c.poster || id + '.jpg'), title: c.title || '', duration: c.duration || 8, audio, cues: c.cues || {} };
  });
}
