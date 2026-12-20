// ┌──────────────────────────────────────────────────────────────────────────────┐
// │  THE ENDING.   export async function playEnding(ctx, { seats: [id, id] })     │
// │                                                                              │
// │  1 goodbyes at the ship (in-engine)          src/ending/shore.js             │
// │  2 launch + the dive into the scar           src/ending/shore.js             │
// │  3 film clips 08 09 10 11 (film player, our own sound beds, cue rumble)      │
// │  4 the faces in the windows (in-engine, in the film player's `between`)      │
// │    → clip 12 as the payoff                   src/ending/earth.js             │
// │  5 epilogue cards over the tail of 12 and the start of 13                    │
// │  6 credits over clip 13, kept open and looping                               │
// │  7 mid-credits radio sting → "Rescue Edition" → rest of the credits → title  │
// │                                                                              │
// │  Every section can be skipped by holding B / Esc / the screen, except the    │
// │  credits before the teaser has been seen once. Words: src/ending/script.js   │
// │                                                                              │
// │  Dev switches (query string, read here):                                     │
// │    endat=goodbye|launch|film|shot|pass|epilogue|credits|sting|end            │
// │    endspeed=4      run the ending's own clock faster                         │
// │  Jump straight in:  the-vanished/src/ending/dev.html?seats=earhart,biscuit   │
// │  or from the console:  __VANISHED.launchEnding(['earhart','biscuit'])        │
// └──────────────────────────────────────────────────────────────────────────────┘
import { Ticker, Token, Controls, Beds, SKIP, layout } from './ending/kit.js';
import { EndUI } from './ending/ui.js';
import { makeShore } from './ending/shore.js';
import { makeEarth } from './ending/earth.js';
import { LOST, EPILOGUE, PAIRS, pairKey, TOTAL_ENDINGS, FILM_CAPTIONS, GOODBYE, SOLO_NOTE, EMPTY_NOTE, transmission, word } from './ending/script.js';

const ORDER = ['goodbye', 'launch', 'film', 'shot', 'pass', 'epilogue', 'credits', 'sting', 'end'];
const V = 'assets/video/', SFX = 'assets/audio/sfx/', CINE = 'assets/audio/cinematic/';

export async function playEnding(ctx, { seats = [] } = {}) {
  const game = ctx.game, dom = ctx.dom, save = ctx.save, CH = ctx.CHARACTERS;
  const debug = (game && game.debug) || new URLSearchParams(location.search);
  seats = Array.from(new Set((seats || []).filter((id) => LOST.includes(id) && CH[id]))).slice(0, 2);
  const recruits = ((save && save.data && save.data.recruits) || []).filter((id) => LOST.includes(id) && CH[id]);
  const left = recruits.filter((id) => !seats.includes(id));
  const startAt = Math.max(0, ORDER.indexOf(debug.get('endat') || 'goodbye'));
  const from = (name) => startAt <= ORDER.indexOf(name);

  // ── stage: our overlay lives in the cine layer, above the loading screen, with the canvas showing through ──
  const host = dom.cine, hostWas = { bg: host.style.background, z: host.style.zIndex };
  host.innerHTML = ''; host.classList.remove('hidden'); host.style.background = 'transparent'; host.style.zIndex = '85';
  const ticker = new Ticker(); ticker.speed = Math.max(0.25, Number(debug.get('endspeed')) || 1); ticker.start();
  const controls = new Controls(ctx, host), ui = new EndUI(ctx, ticker, controls), beds = new Beds(ctx);
  const E = { ctx, game, ui, ticker, controls, beds, seats, left };
  /** Show or freeze the in-engine scene (the engine neither updates nor draws a world while its state is 'cine'). */
  const engine = (on) => { game.state = on ? 'play' : 'cine'; try { ctx.input.touch.show(false); ctx.input.releasePointer(); } catch (_) { /* ignore */ } };
  const sfxFile = (name, vol = 1, rate = 1) => beds.one(SFX + name + '.m4a', vol, rate);
  let filmApi = null, earth = null, earthOK = false, finished = false;
  let clipBed = null; const stopClipBed = (fade = 0.08) => { if (clipBed) { try { clipBed.stop(fade); } catch (_) { /* ignore */ } clipBed = null; } };
  const dbg = window.__VANISHED_ENDING = { E, get earth() { return earth; }, shore: null, section: 'boot', t: 0 };          // debugging / automated tests
  ticker.add((dt) => { dbg.t += dt; });

  /** Run one skippable section written as straight-line async code. Resolves true when it was skipped. */
  async function section(name, fn, { skippable = true, label = 'skip', touchAnywhere = true } = {}) {
    const tok = new Token(ticker); let skipped = false; dbg.section = name; dbg.t = 0; dbg.tok = tok;
    if (skippable) ui.armSkip(() => tok.skip(), { label, touchAnywhere });
    try { await fn(tok); } catch (e) { if (e === SKIP) skipped = true; else console.error('[ending] ' + name, e); }
    finally { ui.disarmSkip(); tok.end(); }
    return skipped;
  }
  /** Load an in-engine scene; never hangs (a scene that has not started after three minutes is treated as unavailable). */
  async function scene(mod) { try { return await Promise.race([ctx.loadScene(mod, { kicker: 'The Vanished' }).then(() => true), ctx.sleep(180000).then(() => false)]); } catch (e) { console.error('[ending] scene ' + mod.id, e); return false; } }

  // ── what has been seen (documented save flags, mirrored into the settings blob so a New Game does not forget) ──
  const seenSet = () => new Set([...(((save.data.flags || {}).endingsSeen) || []), ...((save.settings && save.settings.endingsSeen) || [])]);
  const creditsSeen = () => !!((save.data.flags || {}).endingCreditsSeen || (save.settings && save.settings.endingCreditsSeen));
  function recordEnding() {
    const key = pairKey(seats), set = seenSet(), isNew = !set.has(key); set.add(key);
    const list = Array.from(set); save.flag('endingsSeen', list); save.flag('lastEnding', key);
    try { if (save.settings) { save.settings.endingsSeen = list; save.saveSettings(); } save.commit(); } catch (_) { /* storage may be unavailable */ }
    return { key, isNew, n: list.filter((k) => PAIRS[k]).length, list };
  }
  function recordCredits() { save.flag('endingCreditsSeen', true); try { if (save.settings) { save.settings.endingCreditsSeen = true; save.saveSettings(); } save.commit(); } catch (_) { /* ignore */ } }

  try {
    ui.cover(1, 0, '#000');
    const everyone = ['vonderau', 'slim', 'dottie', 'doc', ...seats, ...left, 'noonan'];

    // ═════════════════════════════════════ 1 + 2: the shore ═════════════════════════════════════
    if (from('launch')) {
      ui.titleEl.className = 'end-title on'; ui.titleEl.innerHTML = `<small>${GOODBYE.card.kicker}</small><b>${GOODBYE.card.title}</b>`;
      const shore = makeShore(E); dbg.shore = shore;
      const ok = await scene(shore.mod);
      await ui.preloadPortraits(everyone);
      ui.hideTitle(); await ctx.sleep(500);
      if (ok) {
        ui.cover(0, 1.8);
        if (from('goodbye')) await section('goodbyes', shore.goodbyes);
        await section('launch', shore.launch);
        await shore.whiteOut();
      } else await ui.cover(1, 0.4, '#fff');
    } else { ui.cover(1, 0, '#fff'); }
    try { ctx.audio.music(null, { fade: 1.2 }); } catch (_) { /* ignore */ }

    // ═════════════════════════════════════ the dawn set (loaded under the white flash, then frozen) ═════════════════════════════════════
    earth = makeEarth(E);
    earthOK = await scene(earth.mod);
    engine(false);
    if (!from('launch')) await ui.preloadPortraits(everyone);
    const shotOnce = { done: !from('shot') }, arrival = { done: !from('film') }, pass = { done: !from('pass') };
    /** The owner's shot. Engine on, the shot, white, engine frozen again. */
    async function runShot() {
      if (shotOnce.done) return; shotOnce.done = true;
      if (!earthOK) return;
      beds.stopAll(0.4); ui.clearCaption(); engine(true);
      ui.cover(0, 0.45);
      await section('faces', earth.shot);
      await earth.shotOut();
      engine(false);
    }
    async function runArrivalFallback() { if (arrival.done) return; arrival.done = true; if (!earthOK) return; engine(true); ui.cover(0, 0.6); await section('arrival', earth.fallbackArrival); await ui.cover(1, 0.3, '#fff'); engine(false); }
    async function runPassFallback() { if (pass.done) return; pass.done = true; if (!earthOK) return; engine(true); ui.cover(0, 0.4); await section('pass', earth.fallbackPass); engine(false); }

    // ═════════════════════════════════════ 3, 4, 5: the film, with the shot in the middle ═════════════════════════════════════
    const tl = await Promise.race([Promise.resolve(ctx.timeline()).catch(() => null), ctx.sleep(6000).then(() => null)]);
    let ids = from('film') ? ['08', '09', '10', '11', '12', '13'] : from('pass') ? ['12', '13'] : ['13'];
    ids = ids.filter((id) => ctx.assets.has(V + id + '.mp4'));
    // Sound for the film: each clip has its own recorded bed (cine_08 … cine_13, cut to the clip and cued to the picture).
    // We play them here rather than through the film player so a skip can silence them at once; where a bed file is
    // missing, the older layered loops (roar / wind / rumble + thump one-shots) stand in. Never both.
    const clips = ctx.clipsFromTimeline(tl, ids); for (const c of clips) { c.bed = ctx.assets.has(CINE + 'cine_' + c.id + '.m4a') ? CINE + 'cine_' + c.id + '.m4a' : (c.audio && ctx.assets.has(c.audio) ? c.audio : null); c.audio = null; if (c.id === '13') c.loop = true; if (!ctx.assets.has(c.poster)) c.poster = ''; }
    for (const c of clips) if (c.bed) { try { ctx.audio.load(c.bed); } catch (_) { /* ignore */ } }      // decode now so each bed starts on its clip's first frame
    const played = new Set(); let phase = 'film', ff = false, capIdx = 0, cues = {}, epi = null, epiTok = null, cur = null;
    const cue = (key, fn) => { if (!cues[key]) { cues[key] = true; try { fn(); } catch (e) { console.error(e); } } };
    const armFilmSkip = () => ui.armSkip(() => { ff = true; stopClipBed(0.15); beds.stopAll(0.2); ui.clearCaption(); ui.cover(1, 0.15, '#000'); if (filmApi) filmApi.next(); }, { label: 'skip' });
    const armPassSkip = () => ui.armSkip(() => { if (epiTok) epiTok.skip(); else phase = 'credits'; ui.clearCaption(); if (cur === '12' && filmApi) { stopClipBed(0.3); filmApi.next(); } }, { label: 'skip' });

    /** Epilogue cards: one per rescued, then the pair's own card with the "Endings seen" counter. */
    async function epilogue(tok) {
      const rec = recordEnding(); const cards = [];
      for (const id of seats) { const e = EPILOGUE[id]; if (e) cards.push({ ids: [id], name: e.name, tag: e.tag, text: e.text }); }
      const dots = Object.keys(PAIRS).map((k) => (k === rec.key ? 'new' : rec.list.includes(k) ? 'on' : ''));
      const more = rec.n >= TOTAL_ENDINGS ? 'Every pair has been home now. The shore is quieter for it.' : `${word(TOTAL_ENDINGS - rec.n).replace(/^./, (c) => c.toUpperCase())} other pair${TOTAL_ENDINGS - rec.n === 1 ? ' is' : 's are'} still waiting on the shore. *Continue* your expedition to bring a different two home.`;
      const seen = { n: rec.n, total: TOTAL_ENDINGS, dots, more };
      if (seats.length === 2) cards.push({ ids: seats, name: `${CH[seats[0]].short} & ${CH[seats[1]].short}`, tag: 'Afterwards', text: PAIRS[rec.key] || '', seen, secs: 15 });
      else cards.push({ ids: seats, name: seats.length ? 'One empty seat' : 'Two empty seats', tag: 'Afterwards', text: seats.length ? SOLO_NOTE : EMPTY_NOTE, seen, secs: 13 });
      try { ctx.audio.music('opening', { fade: 3, volume: 0.8 }); } catch (_) { /* ignore */ }
      for (const c of cards) await ui.epilogue(tok, c);
    }
    const startEpilogue = () => { if (epi || phase === 'credits') return; epiTok = new Token(ticker); epi = epilogue(epiTok).catch((e) => { if (e !== SKIP) console.error('[ending] epilogue', e); }).then(() => { ui.hideEpilogue(); }); };

    const film = clips.length ? await ctx.playFilm({
      clips, rumble: tl && tl.endingRumble ? tl.endingRumble : [], skippable: false, keepOpen: true, letterbox: '9vh', root: host,
      async onClipStart(i, clip, api) {
        filmApi = api; cur = clip.id; capIdx = 0; cues = {}; stopClipBed(0.06);
        // safety nets: a clip that would not play must not cost us the story beat in front of it
        const needArrival = clip.id >= '12' && !arrival.done && !['08', '09', '10', '11'].some((id) => played.has(id));
        const needShot = clip.id >= '12' && !shotOnce.done, needPass = clip.id === '13' && !pass.done && !played.has('12');
        if (needArrival || needShot || needPass) {
          try { api.video.pause(); } catch (_) { /* ignore */ } api.root.style.visibility = 'hidden';
          if (needArrival) await runArrivalFallback(); if (needShot) await runShot(); if (needPass) await runPassFallback();
          api.root.style.visibility = ''; try { api.video.currentTime = 0; const p = api.video.play(); if (p && p.catch) p.catch(() => {}); } catch (_) { /* ignore */ }
        }
        played.add(clip.id);
        if (clip.id < '12') { arrival.done = true; if (ff) return; if (phase === 'film' && !ui._skip) armFilmSkip(); }
        else if (clip.id === '12') { pass.done = true; phase = 'pass'; ff = false; armPassSkip(); }
        if (ui.covered || parseFloat(ui.coverEl.style.opacity || '0') > 0.02) ui.cover(0, clip.id === '08' ? 1.1 : 0.5);
        // sound: the clip's own recorded bed …
        if (clip.bed && clip.id !== '13') { beds.stopAll(0.25); clipBed = beds.one(clip.bed, 1); return; }
        if (clip.id === '13') { setTimeout(() => { try { api.next(); } catch (_) { /* ignore */ } }, 2500); beds.stop('roar', 2.2); beds.stop('rumble', 2.6); if (clip.bed) { beds.stop('wind', 2); beds.loop('dawn', clip.bed, 0.9, 2); } else beds.loop('wind', 'amb:wind', 0.22, 2); if (!epi && phase !== 'credits' && from('epilogue')) startEpilogue(); if (!ui._skip && phase !== 'credits') armPassSkip(); return; }
        // … or, without one, the layered loops: rocket roar, wind, and silence where silence does the work
        if (clip.id === '08') { beds.stop('roar', 0.3); beds.stop('rumble', 0.3); }
        if (clip.id === '09') { beds.stop('hum', 0.2); beds.loop('roar', 'amb:rocket_roar', 0.8, 0.35); beds.loop('wind', 'amb:wind', 0.9, 0.3); beds.loop('rumble', 'amb:rocket_rumble', 0.6, 0.4); }
        if (clip.id === '10') { beds.loop('wind', 'amb:wind', 0.5, 0.5); beds.loop('roar', 'amb:rocket_roar', 0.22, 0.6); beds.loop('rumble', 'amb:rocket_rumble', 0.25, 0.6); }
        if (clip.id === '11') { beds.loop('roar', 'amb:rocket_roar', 0.7, 0.5); beds.loop('wind', 'amb:wind', 0.35, 0.5); beds.loop('rumble', 'amb:rocket_rumble', 0.45, 0.5); }
        if (clip.id === '12') { beds.loop('rumble', 'amb:rocket_rumble', 0.7, 0.2); beds.loop('roar', 'amb:rocket_roar', 0.3, 0.2); beds.loop('wind', 'amb:wind', 0.2, 0.5); }
      },
      onTime(i, t, clip, api) {
        if (ff && clip.id < '12') { api.next(); return; }
        if (clip.id === '13') { api.next(); return; }                     // clip 13 loops on as the backdrop; hand control back
        const caps = FILM_CAPTIONS[clip.id]; if (caps && capIdx < caps.length && t >= caps[capIdx].t) ui.caption(caps[capIdx++], { film: true });
        if (clip.id === '12' && t >= 6.3 && from('epilogue')) cue('epi', startEpilogue);
        if (clip.bed) return;                                             // the recorded bed already carries every cue below
        if (clip.id === '08') { if (t > 1.3) cue('hum', () => beds.loop('hum', 'amb:ship', 0.16, 2.5)); }
        if (clip.id === '11') {
          if (t >= 5.0) cue('cut', () => { beds.level('roar', 0, 0.12); beds.level('rumble', 0, 0.15); });
          if (t >= 5.9) cue('thump', () => { sfxFile('k_scifi_impactMetal_002', 1.0, 0.7); sfxFile('k_scifi_lowFrequency_explosion_000', 0.9); sfxFile('k_rpg_metalLatch', 0.9, 0.6); beds.level('wind', 0.1, 0.3); });
          if (t >= 9.0) cue('ignite', () => { sfxFile('k_scifi_lowFrequency_explosion_001', 0.6); beds.level('rumble', 0.75, 0.5); });
        }
        if (clip.id === '12') {
          if (t >= 1.5) cue('ign', () => { beds.level('roar', 0.6, 0.4); });
          if (t >= 3.5) cue('lift', () => { beds.level('roar', 1.0, 0.5); beds.level('rumble', 1.0, 0.5); });
          if (t >= 6.2) cue('gone', () => { beds.level('roar', 0.3, 1.2); beds.level('rumble', 0.3, 1.2); });
        }
      },
      async between(i) { if (clips[i].id === '11') { stopClipBed(0.3); await runShot(); } },
    }) : null;
    filmApi = film ? film.api : null;

    // whatever the film could not give us, the engine does
    const filmBackdrop = played.has('13');
    if (!filmBackdrop) {
      if (!arrival.done && !played.size) await runArrivalFallback();
      await runShot(); if (!played.has('12')) await runPassFallback();
      if (earthOK) { earth.backdrop(); engine(true); }
      ui.cover(0, 0.8);
    } else if (parseFloat(ui.coverEl.style.opacity || '0') > 0.02) ui.cover(0, 0.6);
    beds.stop('roar', 1.5); beds.stop('rumble', 1.5); if (!beds.h.dawn) beds.loop('wind', 'amb:wind', 0.2, 2);
    if (from('epilogue') && !epi && phase !== 'credits') { if (!ui._skip) armPassSkip(); startEpilogue(); }
    if (epi) await epi; else recordEnding();
    ui.disarmSkip(); ui.hideEpilogue(); phase = 'credits';

    // ═════════════════════════════════════ 6 + 7: credits, with the radio in the middle ═════════════════════════════════════
    const roll = ui.buildCredits(), view = ui.creditsEl.querySelector('.view');
    const stingNode = roll.querySelector('.cr-sting'), endNode = roll.querySelector('.cr-straight');
    const hint = () => { const d = controls.device; ui.creditsHint(d === 'touch' ? 'Hold the screen &mdash; faster' : `Hold <span class="kbd a">${d === 'kb' ? 'Space' : 'A'}</span> faster`); };
    ui.setCreditsY(startAt >= ORDER.indexOf('end') ? ui.creditsOffsetFor(endNode, 0.5) - 520 : startAt >= ORDER.indexOf('sting') ? ui.creditsOffsetFor(stingNode, 0.44) - 240 : -view.clientHeight * 0.9);
    ui.showCredits(true); hint();
    try { ctx.audio.music('credits', { fade: 2.5 }); } catch (_) { /* ignore */ }
    const seenBefore = creditsSeen(); let quit = false;
    const stingTarget = () => ui.creditsOffsetFor(stingNode, 0.44);

    if (startAt < ORDER.indexOf('end')) {
      quit = await section('credits-a', async (tok) => { await ui.scrollCredits(tok, stingTarget()); }, { skippable: seenBefore, label: 'skip credits', touchAnywhere: false });
      if (!quit) quit = await section('sting', (tok) => sting(tok), { skippable: seenBefore, label: 'skip', touchAnywhere: false });
      recordCredits();
    }
    if (!quit) {
      await section('credits-b', async (tok) => {
        ui.showCredits(true); hint();
        await ui.scrollCredits(tok, ui.creditsOffsetFor(endNode, 0.5));
        ui.creditsHint(''); await tok.wait(6.5);
      }, { skippable: true, label: 'skip credits', touchAnywhere: false });
    }
    finished = true;

    /** Mid-credits: the roll falters, static, the dark cockpit radio, the message, the title of what comes next. */
    async function sting(tok) {
      const msg = transmission(left, CH); let level = null;
      const restore = () => { ui.staticNoise(0); ui.radio(false); ui.hideTitle(); ui.creditsEl.classList.remove('glitch'); beds.stop('static', 0.3); if (earthOK) earth.radioOut(); if (filmBackdrop) { engine(false); if (filmApi) filmApi.root.style.visibility = ''; } else if (earthOK) { earth.backdrop(); engine(true); } };
      tok.onEnd(restore);
      // the roll hesitates
      ui.creditsHint(''); ui.creditsEl.classList.add('glitch');
      try { ctx.audio.music(null, { fade: 0.5 }); ctx.audio.sfx('radio', { volume: 0.9 }); } catch (_) { /* ignore */ }
      beds.loop('static', 'amb:radio_static', 0.0, 0.1); beds.level('static', 0.55, 0.5);
      const y0 = ui._rollY;
      await tok.tween(1.7, (k, raw) => { ui.setCreditsY(y0 + Math.sin(raw * 31) * 5 * (1 - raw) - raw * 14); ui.staticNoise(raw * raw * 0.5 * (0.6 + Math.random() * 0.4)); }, 'linear');
      sfxFile('k_ui_glitch_001', 0.8); controls.rumble(0.3, 0.1, 120);
      // cut to the cockpit
      ui.cover(1, 0, '#000'); ui.showCredits(false); ui.staticNoise(0);
      if (earthOK) { if (filmApi) filmApi.root.style.visibility = 'hidden'; level = earth.radioShot(); engine(true); }
      await tok.wait(0.7);
      ui.cover(earthOK ? 0 : 0.86, 0.06); beds.level('static', 0.3, 0.6);
      await tok.wait(1.6);
      ui.radio(true, msg.header);
      for (const l of msg.lines) {
        if (level) level(0.9); beds.level('static', 0.16, 0.25);
        await ui.radioLine(tok, l);
        if (level) level(0.25); beds.level('static', l.last ? 0.0 : 0.34, l.last ? 0.05 : 0.3);
        if (l.beat) { controls.rumble(0.25, 0.5, 220); await tok.wait(0.9); } else await tok.wait(0.35);
      }
      // cut to black
      ui.cover(1, 0, '#000'); ui.radio(false); beds.stop('static', 0.05); if (level) level(0);
      await tok.wait(1.5);
      beds.one(beds.pick('assets/audio/music/sting_radio.m4a', 'assets/audio/music/k_jingles_steel07.m4a', 'assets/audio/music/k_jingles_hit03.m4a', SFX + 'pickup_part.m4a'), 0.95); controls.rumble(0.6, 0.8, 500);
      await ui.title(tok, { title: msg.title, sub: msg.sub, cls: 'sequel' }, 6.2);
      await tok.wait(1.0);
      // and back to the people who made it (him)
      restore(); ui.showCredits(true);
      try { ctx.audio.music('credits', { fade: 1.5 }); } catch (_) { /* ignore */ }
      await ui.cover(0, 1.2);
    }
  } catch (e) {
    if (e !== SKIP) console.error('[ending]', e);
  } finally {
    // ── leave everything as the title screen expects it ──
    try { ctx.audio.music(null, { fade: 1.4 }); } catch (_) { /* ignore */ }
    stopClipBed(0.4);
    beds.stopAll(0.8); controls.stopRumble(); ui.disarmSkip();
    try { await ui.cover(1, finished ? 1.5 : 0.4, '#000'); } catch (_) { /* ignore */ }
    const f = dom.fade; f.style.transitionDuration = '0ms'; f.style.background = '#000'; f.style.opacity = 1; void f.offsetWidth; f.style.transitionDuration = '700ms';
    if (!finished) { try { if (save.data.flags && !(save.data.flags.endingsSeen || []).includes(pairKey(seats))) recordEnding(); } catch (_) { /* ignore */ } }
    try { if (filmApi) filmApi.close(); } catch (_) { /* ignore */ }
    game.onFrame = null; engine(false);
    try { const sc = ctx.ctx; if (sc) { sc.hud.minimal(false); sc.unlock('cutscene'); if (sc.world) sc.world.timeScale = 1; } ctx.renderer.setExposure(1.0); } catch (_) { /* ignore */ }
    ui.dispose(); controls.dispose(); ticker.stop(); window.__VANISHED_ENDING = null;
    host.classList.add('hidden'); host.innerHTML = ''; host.style.background = hostWas.bg; host.style.zIndex = hostWas.z;
    void layout;
  }
}
