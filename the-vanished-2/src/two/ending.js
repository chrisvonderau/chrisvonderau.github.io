// The Vanished 2.0 — the four endings you can see.
//   export async function playEnding(g, {route, seats, spare, beacons})
// route: 'sacrifice' | 'history' | 'stranded' | 'rescue'   (anything else plays 'stranded')
// seats: recruit ids aboard · spare: recruit id who takes the Commander's chair (sacrifice) · beacons: {rome,flight19,roanoke,wreck}
// Resolves when the epilogue is over; everything this module made is gone by then. Captions only, never speech audio.
// Scenes: ending-shore.js (sacrifice, stranded) · ending-museum.js (history) · ending-rescue.js (playable) · ending-allies.js
import { Ticker, Token, Controls, Beds, SKIP } from '../ending/kit.js';
import { EndUI } from '../ending/ui.js';
import { Cam, makePuppet } from '../ending/stage.js';
import { sacrifice, stranded } from './ending-shore.js';
import { history } from './ending-museum.js';
import { rescue } from './ending-rescue.js';

const ROUTES = { sacrifice, history, stranded, rescue };
export const COMMUNITY = ['rome', 'flight19', 'roanoke', 'wreck'];

export async function playEnding(g, { route = 'stranded', seats = [], spare, beacons = {} } = {}) {
  if (!ROUTES[route]) route = 'stranded';
  const X = g._endingCtx(), CH = X.CHARACTERS;
  seats = [...new Set((seats || []).filter((id) => CH[id]))].slice(0, 2);
  if (!CH[spare] || seats.includes(spare)) spare = undefined;
  const b = {}; for (const id of COMMUNITY) b[id] = !!(beacons || {})[id];

  // ── stage: our overlay lives in the cine layer, above the loading screen, with the canvas showing through ──
  g.state = 'cine'; g.onFrame = null; g._loadingToken++; g.nav.clear(); g.panels.closeAll(); g.dom.screen.classList.add('hidden'); g.dom.screen.innerHTML = '';
  g.input.releasePointer(); g.input.touch.show(false); g.input.stopRumble();
  const host = g.dom.cine, hostWas = { bg: host.style.background, z: host.style.zIndex };
  host.innerHTML = ''; host.classList.remove('hidden'); host.style.background = 'transparent'; host.style.zIndex = '85';
  const ticker = new Ticker(); ticker.speed = Math.max(0.25, Number(g.debug.get('endspeed')) || 1); ticker.start();
  const controls = new Controls(X, host), ui = new EndUI(X, ticker, controls), beds = new Beds(X);
  ui.cover(1, 0, '#000'); g.dom.fade.style.opacity = 0;
  const E = { g, X, CH, ui, ticker, controls, beds, route, seats, spare, b, sc: null, cam: null, puppets: [], offs: [], cleanups: [] };
  const dbg = window.__VANISHED_ENDING = { E, section: 'boot', done: false };

  E.name = (id) => (CH[id] ? CH[id].short : id);
  E.list = (ids) => ids.map(E.name).join(' and ');
  E.onTick = (fn) => { const off = ticker.add(fn); E.offs.push(off); return off; };
  E.unstage = () => { for (const off of E.offs.splice(0)) off(); for (const f of E.cleanups.splice(0)) { try { f(); } catch (e) { console.error('[ending cleanup]', e); } } if (E.cam) E.cam.dispose(); E.cam = null; E.puppets.length = 0; E.sc = null; };
  E.puppet = async (id, parent, over) => { const p = await makePuppet(E.sc, id, parent || E.sc.scene, over); E.puppets.push(p); return p; };
  /** Fade to black, build a fresh in-engine set, leave it running (still covered). */
  E.stage = async (id, name, build) => {
    await ui.cover(1, 0.5, '#000'); ui.clearCaption(); ui.titleEl.className = 'end-title on'; ui.titleEl.innerHTML = `<small>${name.kicker}</small><b>${name.title}</b>`;
    const mod = {
      id: 'two_' + id, name: name.title, party: false,
      async load(sc) { E.sc = sc; E.cam = new Cam(sc, ticker); await build(sc); E.onTick((dt) => { for (const p of E.puppets) p.update(dt); }); },
      start(sc) { sc.lock('ending'); sc.hud.minimal(true); sc.hud.show(false); },
      dispose() { E.unstage(); },
    };
    await X.loadScene(mod, { kicker: 'The Vanished' });
    if (g.ctx) g.ctx.hud.show(false);
    await X.sleep(350); ui.hideTitle();
  };
  /** One skippable run of straight-line async code. Resolves true when it was skipped. */
  E.section = async (label, fn, { skip = 'skip scene', touchAnywhere = true } = {}) => {
    const tok = new Token(ticker); let skipped = false; dbg.section = label;
    if (skip) ui.armSkip(() => tok.skip(), { label: skip, touchAnywhere });
    try { await fn(tok); } catch (e) { if (e === SKIP) skipped = true; else console.error('[ending] ' + label, e); }
    finally { ui.disarmSkip(); tok.end(); ui.clearCaption(); }
    return skipped;
  };
  /** Lines that move on by themselves (A / Enter / tap hurries them). */
  E.say = async (tok, who, text, secs) => {
    const p = E.puppets.find((q) => q.id === who && q.root.visible && !/sit/i.test(q.state) && !q.walk);
    if (p) p.play('talk');
    try { await ui.say(tok, { who, text, secs: secs ?? Math.max(3.4, 1.6 + text.length / 16) }); } finally { if (p && p.state === 'talk') p.play('idle'); }
  };
  E.rumble = (weak, strong, ms) => controls.rumble(weak, strong, ms);
  // switching apps must not burn through a scene nobody is watching
  const speed = ticker.speed; const onVis = () => { ticker.speed = document.hidden ? 0 : speed; }; document.addEventListener('visibilitychange', onVis);

  try {
    await ui.preloadPortraits(['vonderau', 'slim', 'dottie', 'doc', ...seats, ...(spare ? [spare] : [])]);
    const ending = await ROUTES[route](E);       // plays the scenes, returns what the epilogue should say
    dbg.section = 'epilogue';
    await E.section('epilogue', async (tok) => {
      try { g.audio.music(ending.music || 'opening', { fade: 3, volume: 0.8 }); } catch (_) { /* optional */ }
      ui.cover(0, 0.8);
      for (const c of ending.cards) await ui.epilogue(tok, Object.assign({ secs: 26 }, c));
      ui.cover(1, 1.4, '#000'); await tok.wait(1.2);
      await ui.title(tok, { kicker: 'The Vanished 2.0', title: ending.title, sub: 'Vonderau Games', cls: 'sequel' }, 4.5);
    }, { skip: 'skip to title', touchAnywhere: false });
  } catch (e) {
    console.error('[ending]', e);
  } finally {
    dbg.section = 'cleanup';
    document.removeEventListener('visibilitychange', onVis);
    try { await ui.cover(1, 0.4, '#000'); } catch (_) { /* ignore */ }
    try { g.audio.music(null, { fade: 1.2 }); } catch (_) { /* ignore */ }
    beds.stopAll(0.6); controls.stopRumble(); ui.disarmSkip();
    const f = g.dom.fade; f.style.transitionDuration = '0ms'; f.style.background = '#000'; f.style.opacity = 1;
    g.state = 'cine'; g._teardown(); E.unstage();
    try { g.renderer.setExposure(1); } catch (_) { /* ignore */ }
    ui.dispose(); controls.dispose(); ticker.stop();
    host.classList.add('hidden'); host.innerHTML = ''; host.style.background = hostWas.bg; host.style.zIndex = hostWas.z;
    dbg.done = true; dbg.E = null;
  }
}
