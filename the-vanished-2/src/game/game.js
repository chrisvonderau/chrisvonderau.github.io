// Game: owns every engine service, the main loop, the scene manager and the region context (`ctx`).
import * as THREE from 'three';
import { Renderer, QUALITY } from '../engine/renderer.js';
import { Input } from '../engine/input.js';
import { AudioManager } from '../engine/audio.js';
import { Assets, procTexture, prepModel } from '../engine/assets.js';
import { CharacterFactory, makeProp, makeNamePlate } from '../engine/characters.js';
import { World } from '../engine/world.js';
import { CameraRig } from '../engine/camera.js';
import { Actor, EnemyAI, CompanionAI, PathAI, PlayerController } from '../engine/actor.js';
import { HUD } from '../engine/hud.js';
import { Dialogue } from '../engine/dialogue.js';
import { Nav } from '../engine/nav.js';
import * as props from '../engine/props.js';
import * as util from '../engine/util.js';
import { el, esc, makeRng, pick, sleep, isTouchDevice } from '../engine/util.js';
import { Save, Inventory } from './save.js';
import { Party } from './party.js';
import { CHARACTERS, DIFFICULTY, PARTS, REGIONS, TIPS, TALLY_NEARMISS, CREW } from './data.js';
import { applyModelMap, registerAudio } from './models.js';
import { Panels } from './panels.js';
import { SKILLS } from './abilities.js';
import { playFilm, clipsFromTimeline } from '../engine/film.js';
import { buildShip } from './ship.js';
import { Voices } from './voices.js';

export class Game {
  constructor() {
    const $ = (id) => document.getElementById(id);
    this.dom = { ui: $('ui'), hud: $('hud'), touch: $('touch'), dialogue: $('dialogue'), panel: $('panel'), screen: $('screen'), cine: $('cine'), loading: $('loading'), fade: $('fade') };
    this.save = new Save(); this.inventory = new Inventory(this.save);
    this.renderer = new Renderer($('gl'));
    this.input = new Input($('gl'), this.dom.touch);
    this.audio = new AudioManager();
    this.assets = new Assets(this.renderer);
    this.chars = new CharacterFactory(this.assets); this.chars.register(CHARACTERS); applyModelMap(this.chars, this.assets); registerAudio(this.audio, this.assets);
    this.nav = new Nav(this.input, this.audio);
    this.hud = new HUD(this, this.dom.hud);
    this.voices = new Voices(this);          // experimental voice samples; silent unless switched on in Settings
    this.dialogue = new Dialogue(this, this.dom.dialogue);
    this.camera = new CameraRig(this);
    this.panels = new Panels(this);
    this.world = null; this.party = null; this.scene = null; this.ctx = null; this.mod = null;
    this.state = 'boot'; this.locks = new Set(); this.controlMode = null; this.checkpoint = null;
    this.time = 0; this._last = 0; this._loadingToken = 0; this.debug = new URLSearchParams(location.search);
    this.applySettings();
    this.input.onFirstGesture = () => this.audio.unlock();
    this.renderer.onQualityChange = (lvl, q) => { if (this.world) { this.world.fx.quality = q.particles; this.world.fx.setViewport(this.renderer.height, this.renderer.three.getPixelRatio()); } if (this.renderer.autoDowngraded && this.state === 'play') { this.renderer.autoDowngraded = false; this.hud.tally(`I have lowered the graphics to <b>${q.label}</b> to keep things smooth. You can change it in the pause menu.`, { secs: 5 }); } };
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.state === 'play' && !this.locks.size) this.pause(); this.input.stopRumble(); });
    window.addEventListener('resize', () => { if (this.world) this.world.fx.setViewport(this.renderer.height, this.renderer.three.getPixelRatio()); });
    window.__VANISHED = this;   // debugging / automated tests
  }

  get difficulty() { return DIFFICULTY[this.save.data.difficulty] || DIFFICULTY.easy; }
  get inputLocked() { return this.locks.size > 0 || this.state !== 'play'; }

  applySettings() {
    const s = this.save.settings;
    const lvl = s.quality === 'auto' ? Renderer.suggest() : s.quality;
    const q = this.debug.get('q');
    this.renderer.setQuality(QUALITY[q] ? q : lvl, { auto: q ? false : s.quality === 'auto' });
    this.audio.setVolume('music', s.music); this.audio.setVolume('sfx', s.sfx);
    this.input.rumbleEnabled = s.rumble; this.input.invertY = s.invertY; this.input.sensitivity = s.sensitivity; this.camera.autoFollow = s.autoFollow;
  }

  // ------------------------------------------------------------------ main loop
  start() { this._last = performance.now(); const tick = (t) => { requestAnimationFrame(tick); this._frame(t); }; requestAnimationFrame(tick); }
  _frame(now) {
    const raw = Math.min(0.25, (now - this._last) / 1000); this._last = now;
    const dt = Math.min(raw, 1 / 20);   // clamp simulation step
    this.time += raw;
    this.input.update(raw);
    this.nav.update(raw);
    if (this.onFrame) this.onFrame(raw);          // title / cinematic hooks
    const playing = this.state === 'play';
    if (playing && this.world) {
      this.renderer.sample(raw);
      this._gameInput();
      this.dialogue.update(raw);
      // simulate in sub-steps so a slow frame never slows the game down or lets things tunnel
      const steps = Math.min(5, Math.max(1, Math.ceil(raw / (1 / 30)))), sdt = Math.min(raw, 0.2) / steps;
      for (let i = 0; i < steps && this.world && this.state === 'play'; i++) {
        if (i > 0) this.input.clearEdges();
        if (this.controlMode && this.controlMode.update && !this.locks.size) { try { this.controlMode.update(sdt, this.input.players, this.ctx); } catch (e) { console.error(e); } }
        this.world.update(sdt);
        if (this.mod && this.mod.update && this._started) { try { this.mod.update(sdt, this.ctx); } catch (e) { console.error('[region update]', e); } }
      }
      if (!this.world || this.state !== 'play') return;
      this.camera.update(Math.min(raw, 0.2), raw);
      this.hud.update(raw);
      this._prompt();
    } else if (this.world && (this.state === 'pause' || this.state === 'panel')) {
      this.camera.update(0, 0); this.dialogue.update(raw);
    }
    if (this.world && this.state !== 'title' && this.state !== 'cine') this.renderer.render();
    else if (this.renderHook) this.renderHook(raw);
  }

  _gameInput() {
    const p = this.input.players, party = this.party; if (!party || !party.p1) return;
    if (this.locks.size) return;
    if (p[0].pressed('start')) { this.pause(); return; }
    if (p[0].pressed('back')) { this.panels.status(); return; }
    if (p[1].connected && p[1].pressed('start') && !this.noCoop) { if (party.p2Human) this.dropP2(); else this.panels.pickP2(); return; }
    if (this.controlMode) return;      // vehicle / custom mode: region handles everything else
    const humans = party.humans();
    humans.forEach((a, i) => {
      const pin = p[a.playerIndex]; if (!pin || !a.alive || a.removed) return;
      if (pin.pressed('y')) { const it = this.world.interactableFor(a); if (it) this.world.useInteractable(it, a); }
      if (pin.pressed('lb')) { const r = party.callRecruit(); if (r === false) this.hud.toast('No recruits with you'); else if (r === null) { this.audio.sfx('deny'); } }
      if (pin.pressed('dup')) this.eatRation(a);
      if (pin.pressed('ddown')) { this.hud._renderObjective(); if (this._lastHint) this.hud.tally(this._lastHint, { secs: 5 }); }
    });
    // keep player two near player one (shared camera)
    if (party.p2Human && party.buddy) { const a = party.buddy, b = party.p1, d = util.dist2D(a.pos, b.pos); if (d > 26) { const k = 26 / d; a.pos.x = b.pos.x + (a.pos.x - b.pos.x) * k; a.pos.z = b.pos.z + (a.pos.z - b.pos.z) * k; } }
    const join = p[1].connected && !party.p2Human && !this.noCoop;
    if (this._join !== join) { this._join = join; this.hud.join.classList.toggle('hidden', !join); this.hud.join.innerHTML = 'Player 2 — press <span class="kbd">☰</span> to join'; }
  }
  _prompt() {
    const party = this.party; if (!party || !party.p1) return;
    if (this.locks.size || this.controlMode) { this.hud.prompt(this.controlMode && this.controlMode.prompt ? this.controlMode.prompt : ''); return; }
    const it = this.world.interactableFor(party.p1) || (party.p2Human && party.buddy ? this.world.interactableFor(party.buddy) : null);
    this.hud.prompt(it ? `<span class="kbd y">${this.input.glyph('y')}</span> ${esc(typeof it.label === 'function' ? it.label() : it.label)}` : '');
  }
  eatRation(a) {
    if (a.hp >= a.maxHp) { this.audio.sfx('deny'); return; }
    if (!this.inventory.spend('ration', 1)) { this.audio.sfx('deny'); this.hud.toast('No rations left'); return; }
    a.heal(a.maxHp * 0.35); this.world.fx.heal(a.chest); this.audio.sfx('heal', { pos: a.pos }); this.hud.toast('Ration eaten  +health');
  }

  // ------------------------------------------------------------------ locks / pause
  /** Freeze player control (dialogue, cutscenes, panels). Balanced with popLock(name). */
  pushLock(name) { this.locks.add(name); if (this.party) this.party.lock(true); if (name === 'dialogue' || name === 'cutscene') this.hud.letterbox(true); this.hud.prompt(''); this.input.touch.show(false); }
  popLock(name) { this.locks.delete(name); if (!this.locks.size) { if (this.party) this.party.lock(false); this._touch(); } if (!this.locks.has('dialogue') && !this.locks.has('cutscene')) this.hud.letterbox(false); }
  _touch() { this.input.touch.show(this.state === 'play' && !this.locks.size && (isTouchDevice() || this.input.lastDevice === 'touch')); this.input.wantPointerLock = this.state === 'play' && !isTouchDevice(); }
  pause() { if (this.state !== 'play') return; this.state = 'pause'; this.input.stopRumble(); this.input.releasePointer(); this.input.touch.show(false); this.panels.pause(); }
  resume() { if (this.state !== 'pause' && this.state !== 'panel') return; this.state = 'play'; this._touch(); }
  toggleFullscreen() {
    const d = document, e = d.documentElement;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else { const p = (e.requestFullscreen || e.webkitRequestFullscreen || e.webkitEnterFullscreen); if (p) { const r = p.call(e, { navigationUI: 'hide' }); if (r && r.catch) r.catch(() => {}); } else this.hud.toast('Add to Home Screen for full screen on iPhone'); }
    } catch (_) { /* ignore */ }
  }
  get isFullscreen() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }

  fade(on, ms = 600) { const f = this.dom.fade; f.style.transitionDuration = ms + 'ms'; f.style.opacity = on ? 1 : 0; return sleep(ms); }

  // ------------------------------------------------------------------ scene manager
  showLoading(title, kicker = 'Travelling') {
    const L = this.dom.loading; L.classList.remove('hidden', 'out');
    L.innerHTML = `<div class="where"><small>${esc(kicker)}</small>${esc(title)}</div><div class="bar"><i></i></div><div class="tallytip"><div class="bot"></div><div><b class="lbl">TALLY</b><span>${pick(TIPS)}</span></div></div>`;
  }
  async hideLoading() { const L = this.dom.loading; L.classList.add('out'); await sleep(450); L.classList.add('hidden'); }

  /**
   * Load a scene module ({id, name, load, start, update, dispose}). Shows the loading screen, tears down the
   * previous world, builds a fresh one, spawns the party and calls start().
   */
  async loadScene(mod, params = {}) {
    const token = ++this._loadingToken; const t0 = performance.now();
    this.state = 'loading'; this._started = false; this.input.releasePointer(); this.input.touch.show(false); this.input.stopRumble();
    this.nav.clear(); this.panels.closeAll(); this.dom.screen.classList.add('hidden'); this.dom.screen.innerHTML = ''; this.onFrame = null; this.renderHook = null;
    this.showLoading(mod.name || 'Unknown', params.kicker || (mod.id === 'hub' ? 'Returning to' : 'Expedition to'));
    await sleep(60);
    this._teardown();
    const world = this.world = new World(this); world.camera = this.camera;
    world.fx.setViewport(this.renderer.height, this.renderer.three.getPixelRatio());
    this.scene = world.scene; this.mod = mod; this.locks.clear(); this.controlMode = null; this.checkpoint = null; this.noCoop = false;
    this.camera.follow({ yaw: 0, pitch: 0.32, snap: true });
    world.env.set('hub');
    this.renderer.setBloom({ strength: 0.55, radius: 0.6, threshold: 0.82 });
    this.party = new Party(this);
    const ctx = this.ctx = this._buildCtx(mod, params);
    world.onCrewDown = (a) => this._crewDown(a); world.onCrewRevive = (a) => this._crewRevive(a);
    world.onEnemyKilled = () => { this.save.data.stats.kills++; };
    world.onOutOfAmmo = () => { if (!this._ammoHint || this.time - this._ammoHint > 40) { this._ammoHint = this.time; this.tallyHint(`You are out of ammunition. <b>${this.input.glyph('x')}</b> still works. It always works.`); } };
    try { if (mod.load) await mod.load(ctx); } catch (e) { console.error('[scene load] ' + mod.id, e); }
    if (token !== this._loadingToken) return;
    const sp = ctx._spawn;
    if (mod.party !== false) { this.party.hpBonus = params.hpBonus || 1; await this.party.spawn(world, sp); }
    this.camera.yaw = (sp.yaw || 0) + Math.PI; this.camera._first = true;
    this.renderer.bind(world.scene, this.camera.cam);
    await this.hud.rebuildPlayers(); this.hud.setObjective({ title: '' }); this.hud.hideBoss(); this.hud.clearBarks(); this.hud.minimal(false);
    // warm up: step once and compile shaders while the loading screen is still up
    this.camera.update(0.016, 0.016); world.update(0.016);
    try { this.renderer.three.compile(world.scene, this.camera.cam); } catch (_) { /* optional */ }
    this.renderer.render();
    const minShow = this.debug.has('fast') ? 0 : 1400; const spent = performance.now() - t0; if (spent < minShow) await sleep(minShow - spent);
    if (token !== this._loadingToken) return;
    this.hud.show(true); this.state = 'play'; this._touch();
    await this.hideLoading();
    this._started = true;
    try { if (mod.start) await mod.start(ctx); } catch (e) { console.error('[scene start] ' + mod.id, e); }
  }
  _teardown() {
    if (this.mod && this.mod.dispose && this.ctx) { try { this.mod.dispose(this.ctx); } catch (e) { console.error(e); } }
    if (this._music) { /* keep music running across scenes; scenes set their own */ }
    if (this.world) { this.renderer.bind(null, null); this.world.dispose(); }
    this.world = null; this.party = null; this.ctx = null; this.mod = null; this.hud.show(false);
  }

  // ------------------------------------------------------------------ crew down / revive / tally
  _crewDown(a) {
    if (CREW.includes(a.charId)) this.tallyNearMiss(a.charId);
    if (a.isPlayer) { this.input.rumble(a.playerIndex, { weak: 1, strong: 1 }, 400); }
  }
  _crewRevive(a) {
    const d = this.difficulty;
    if (a.isPlayer && !d.reviveInPlace && this.checkpoint) {
      const everyoneDown = this.party.humans().every((h) => h.down);
      if (everyoneDown || this.party.humans().length === 1) { this.party.place(this.checkpoint.x, this.checkpoint.z, this.checkpoint.yaw); for (const m of this.party.all()) { if (m.down) m.revive(0.7); } this.hud.toast('Back at the last checkpoint'); if (this.mod && this.mod.onRespawn) this.mod.onRespawn(this.ctx); return; }
    }
    a.revive(d.reviveInPlace ? 1 : 0.6);
  }
  tallyHint(html, opts) { this._lastHint = html; this.hud.tally(html, opts); }
  /** Add one to a crew member's near-disaster count and let TALLY comment. */
  tallyNearMiss(charId, text) {
    const t = this.save.data.tally; if (!(charId in t)) t[charId] = 0; t[charId]++;
    const line = (text || pick(TALLY_NEARMISS[charId] || ['Noted. That is {n}.'])).replace('{n}', t[charId]);
    const counts = {}; for (const id of CREW) counts[CHARACTERS[id].short] = t[id] || 0;
    this.hud.tally(line, { secs: 5.5, counts });
  }

  collect(p, actor) {
    const inv = this.inventory;
    if (p.kind === 'health') { const tgt = actor.hp < actor.maxHp ? actor : this.party.all().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; tgt.heal(p.amount); this.world.fx.heal(tgt.chest); this.hud.toast(`<b>+${p.amount}</b> health`); return; }
    if (p.kind === 'part') { this.hud.toast(`<b>${esc(p.label)}</b> recovered`); return; }
    const got = inv.add(p.kind, p.amount);
    this.hud.toast(got > 0 ? `<b>+${got}</b> ${esc(p.label)}` : `${esc(p.label)} — pouch full`);
  }

  // ------------------------------------------------------------------ player two
  async dropP2() { await this.party.setBuddy(this.save.data.buddy, false); this.hud.toast('Player 2 dropped out — the computer takes over'); }
  async joinP2(charId) { await this.party.setBuddy(charId, true); this.hud.toast(`Player 2 joined as <b>${esc(CHARACTERS[charId].short)}</b>`); this.input.rumble(1, 0.6, 200); }

  // ------------------------------------------------------------------ region context
  _buildCtx(mod, params) {
    const g = this, world = this.world, save = this.save;
    const objective = { title: '', kicker: 'Objective', steps: [] };
    const ctx = {
      THREE, game: g, id: mod.id, params, util, props, procTexture, prepModel, makeProp, makeNamePlate,
      scene: world.scene, world, env: world.env, fx: world.fx, audio: this.audio, input: this.input, hud: this.hud, cam: this.camera,
      assets: this.assets, chars: this.chars, renderer: this.renderer, save, inventory: this.inventory, party: this.party,
      get quality() { return g.renderer.q; }, get difficulty() { return g.difficulty; }, get p1() { return g.party.p1; },
      rng: makeRng((mod.id || 'x').split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7)),
      _spawn: { x: 0, z: 0, yaw: 0 },
      /** Where the party appears. Call in load(). yaw 0 faces +Z. */
      setSpawn(x, z, yaw = 0) { ctx._spawn = { x, z, yaw }; },
      setCheckpoint(x, z, yaw = 0) { g.checkpoint = { x, z, yaw }; },
      players() { return g.party.humans(); },
      // region-scoped persistent flags
      flag(name, v) { return save.flag(mod.id + '.' + name, v); },

      spawn: {
        /** Friendly/neutral character you can talk to. o: {pos:{x,z}, yaw, name, talk: async (actor, ctx)=>{}, label='Talk', radius, path:[{x,z}], emote, prop, look, height, tint, marker} */
        async npc(charId, o = {}) {
          const def = g.chars.get(charId) || {}; const visual = await g.chars.create(charId, pickVisual(o));
          const a = new Actor(world, visual, { id: o.id || charId, charId: def.id || charId, name: o.name ?? def.short ?? def.name ?? '', team: 'neutral', pos: o.pos, yaw: o.yaw, stats: Object.assign({ speed: 2.2 }, o.stats), plateColor: '#ffe2a8' });
          a.immovable = true; if (o.path) a.controller = new PathAI(o.path, { loop: o.loop !== false }); if (o.emote) a.emote(o.emote);
          if (o.talk) a.interact = world.addInteractable({ actor: a, pos: a.pos, radius: o.radius ?? 2.6, label: o.label || 'Talk', marker: o.marker, onUse: (by) => { a.faceTo(by.pos); return o.talk(a, ctx, by); } });
          return a;
        },
        /** Hostile. o: {pos, yaw, name, hp, stats, ai:{…EnemyAI opts}, loot, onDeath, boss:bool, height, tint, look, prop, passive} */
        async enemy(charId, o = {}) {
          const def = g.chars.get(charId) || {}; const visual = await g.chars.create(charId, pickVisual(o));
          const d = g.difficulty; const stats = Object.assign({ maxHp: 70, speed: 3.9, meleeDmg: 12, rangedDmg: 9, fireCd: 1, projSpeed: 24, projColor: 0xff6a4a, range: 30 }, def.stats, o.stats);
          stats.maxHp = Math.round((o.hp ?? stats.maxHp) * d.enemyHp);
          const a = new Actor(world, visual, { id: o.id, charId: def.id || charId, name: o.name ?? def.name ?? 'Enemy', team: 'enemy', pos: o.pos, yaw: o.yaw, stats, loot: o.loot, onDeath: o.onDeath });
          a.controller = new EnemyAI(Object.assign({ passive: o.passive }, o.ai));
          if (o.boss) { a.stats.noStagger = true; g.hud.bossBar(a.name, a); }
          return a;
        },
        /** Temporary ally that follows the Commander and fights (not a permanent recruit). o: {pos, name, style:'ranged'|'melee', stats, skill:'updraft'|…} */
        async ally(charId, o = {}) {
          const def = g.chars.get(charId) || {}; const visual = await g.chars.create(charId, pickVisual(o));
          const a = new Actor(world, visual, { id: o.id || charId, charId: def.id || charId, name: o.name ?? def.short ?? def.name, team: 'crew', pos: o.pos, yaw: o.yaw, stats: Object.assign({}, def.stats, o.stats) });
          const sk = SKILLS[o.skill || def.skill] || null; a.skill = a.ability = sk; a.recruit = true;
          a.controller = new CompanionAI({ leader: () => g.party.p1, slot: 2 + g.party.recruits.length, style: o.style || def.style || 'ranged', abilityWhen: sk ? sk.when : null });
          if (o.join !== false) { g.party.recruits.push(a); g.hud.rebuildPlayers(); }
          return a;
        },
        /** Bare actor with a visual and no brain: drive it yourself (set actor.controller or actor.intent). */
        async actor(charId, o = {}) { const def = g.chars.get(charId) || {}; const visual = await g.chars.create(charId, pickVisual(o)); return new Actor(world, visual, Object.assign({ charId: def.id || charId, name: def.short || def.name || '', team: 'neutral' }, o)); },
        pickup: (kind, pos, o) => world.spawnPickup(kind, pos, o),
        /** Breakable supply crate with loot. */
        crate(pos, o = {}) { const c = props.crate(o.size ?? 0.9); c.position.set(pos.x, world.heightAt(pos.x, pos.z), pos.z); c.rotation.y = o.rot ?? Math.random() * 3; world.scene.add(c); return world.addBreakable(Object.assign({ object: c, radius: 0.7, hp: 18 }, o)); },
      },

      dialogue: { say: (l, o) => g.dialogue.say(l, o), choice: (w, t, c) => g.dialogue.choice(w, t, c), bark: (a, t, s) => g.dialogue.bark(a, t, s) },

      objectives: {
        /** set('Recover the Flux Coil', ['Find the Legion camp', 'Speak to the Centurion']) */
        set(title, steps = [], kicker = 'Objective') { objective.title = title; objective.kicker = kicker; objective.steps = steps.map((s) => (typeof s === 'string' ? { text: s, done: false } : s)); g.hud.setObjective(objective); g.audio.sfx('ui_open', { volume: 0.6 }); },
        add(text) { objective.steps.push({ text, done: false }); g.hud.setObjective(objective); return objective.steps.length - 1; },
        /** Mark a step done by index or exact text. */
        done(i) { const s = typeof i === 'number' ? objective.steps[i] : objective.steps.find((x) => x.text === i); if (s && !s.done) { s.done = true; g.hud.setObjective(objective); g.audio.sfx('objective'); } },
        isDone(i) { const s = objective.steps[i]; return !!(s && s.done); },
        allDone() { return objective.steps.length > 0 && objective.steps.every((s) => s.done); },
        clear() { objective.title = ''; objective.steps = []; g.hud.setObjective(objective); },
        get current() { return objective; },
      },

      tally: {
        /** TALLY gives a hint (bottom-left). HTML allowed: <b>X</b>. */
        hint: (html, o) => g.tallyHint(html, o),
        /** Count a near-disaster against a crew member: nearMiss('slim', 'Slim has walked into the arena. That is {n}.') */
        nearMiss: (charId, text) => g.tallyNearMiss(charId, text),
        count: (charId) => save.data.tally[charId] || 0,
      },

      // time (all pause with the game)
      after: (s, fn) => world.after(s, fn), wait: (s) => world.wait(s), tween: (s, fn, e) => world.tween(s, fn, e), onUpdate: (fn) => world.onUpdate(fn),

      /** Run an async cutscene with players frozen, letterbox on and the HUD pared back. Camera returns to follow afterwards unless keepCamera. */
      async cutscene(fn, { keepCamera = false } = {}) {
        g.pushLock('cutscene'); g.hud.minimal(true);
        try { await fn(ctx); } catch (e) { console.error('[cutscene]', e); }
        finally { g.hud.minimal(false); g.popLock('cutscene'); if (!keepCamera) g.camera.follow({ snap: false }); }
      },
      lock: (name = 'region') => g.pushLock(name), unlock: (name = 'region') => g.popLock(name),

      /**
       * Alternate control mode (vehicles, turrets, minigames). While set, on-foot input is ignored and
       * handler.update(dt, players, ctx) — players is PlayerInput[2] — is called every frame. Pass null to return to on-foot.
       * handler: {name, update(dt, players, ctx), exit?(ctx), prompt?: html, hideParty=true}
       */
      setControlMode(handler) {
        if (g.controlMode && g.controlMode.exit) { try { g.controlMode.exit(ctx); } catch (e) { console.error(e); } }
        g.controlMode = handler || null;
        const hide = !!handler && handler.hideParty !== false;
        for (const a of g.party.all()) { a.frozen = !!handler; a.ghost = hide; a.root.visible = !hide; a.visible = !hide; if (!handler) a.vel.set(0, 0, 0); }
        if (!handler) g.camera.follow({ snap: true });
      },

      /** Music by mood or registered track: 'hub' | 'explore' | 'mystery' | 'battle' | 'wonder' | … | null */
      music: (name, o) => g.audio.music(name, o),
      titleCard: (k, t, s) => g.hud.titleCard(k, t, s),
      toast: (html) => g.hud.toast(html),

      /** Finish the expedition: award a ship part and/or recruits, save, and return to the hub. */
      completeRegion: (r) => g.completeRegion(mod.id, r || {}),
      /** Leave without finishing (keeps loot). */
      returnToHub: () => g.goHub({ from: mod.id }),
    };
    function pickVisual(o) { const v = {}; for (const k of ['look', 'height', 'tint', 'tints', 'prop', 'model', 'scale']) if (o[k] !== undefined) v[k] = o[k]; return v; }
    return ctx;
  }

  // ------------------------------------------------------------------ flow
  async goTitle() { const { showTitle } = await import('./title.js'); this._teardown(); this.state = 'title'; showTitle(this); }
  async newGame(difficulty) {
    this.save.newGame(difficulty); this.save.settings.difficulty = difficulty; this.save.saveSettings();
    const { playOpening } = await import('./opening.js');
    this.state = 'cine';
    await playOpening(this);
    await this.goHub({ intro: true });
  }
  async continueGame() { await this.goHub({}); }
  async goHub(params = {}) { const { default: hub } = await import('./hub.js'); this.save.commit(); await this.loadScene(hub, params); }
  async startRegion(id) {
    const { REGION_MODULES } = await import('../regions/index.js');
    const load = REGION_MODULES[id]; if (!load) { this.hud.toast('That region is not charted yet'); return; }
    const save = this.save, d = save.data, diff = this.difficulty;
    // light survival: the ship spends power and the crew eats. Never a fail state.
    const drain = Math.round(12 * diff.drain * (1 - save.upgrade('power') * 0.25));
    d.power = Math.max(0, d.power - drain);
    const eaten = Math.min(d.inv.ration, diff.id === 'easy' ? 1 : 2); d.inv.ration -= eaten;
    const fed = eaten > 0; const powered = d.power >= 25;
    const floor = diff.id === 'easy' ? 24 : powered ? 16 : 8; if (d.inv.ammo < floor) d.inv.ammo = floor;
    d.stats.expeditions++; save.commit();
    let mod; try { mod = (await load()).default; } catch (e) { console.error('[region import] ' + id, e); this.hud.toast('That region failed to load'); return; }
    await this.loadScene(mod, { hpBonus: fed ? 1.1 : (diff.id === 'easy' ? 1 : 0.9), fed, powered });
  }
  async completeRegion(id, { part, recruited = [], message } = {}) {
    if (this._completing) return; this._completing = true;
    try {
      const save = this.save; const partId = part || (REGIONS[id] && REGIONS[id].part);
      if (partId && PARTS[partId]) save.addPart(partId);
      for (const r of recruited) save.addRecruit(r);
      if (REGIONS[id] && !save.data.regionsDone.includes(id)) save.data.regionsDone.push(id);
      save.commit(); this.pushLock('complete');
      this.audio.sfx('part'); this.input.rumbleAll({ weak: 0.5, strong: 0.3 }, 500);
      if (partId && this.audio.has('sting_triumph')) { this.audio.music(null, { fade: 0.5 }); this.audio.play('sting_triumph', { bus: 'music', volume: 0.9 }); }   // brass fanfare for a recovered part
      this.hud.titleCard(partId ? 'Ship part recovered' : 'Expedition complete', partId && PARTS[partId] ? PARTS[partId].name : (REGIONS[id] ? REGIONS[id].name : (this.mod && this.mod.name) || 'Done'), message || (recruited.length ? recruited.map((r) => CHARACTERS[r] ? CHARACTERS[r].name : r).join(' & ') + ' will follow you' : ''));
      await sleep(this.debug.has('fast') ? 300 : 3600);
      await this.goHub({ from: id, part: partId, recruited });
    } finally { this._completing = false; }
  }
  async launchEnding(seats) {
    const { playEnding } = await import('../ending.js');
    this.save.data.flags.endingSeats = seats; this.save.commit();
    await this.fade(true, 800);
    this.state = 'cine'; this._loadingToken++; this.nav.clear(); this.panels.closeAll(); this._teardown(); this.input.releasePointer(); this.input.touch.show(false);
    this.dom.fade.style.opacity = 0;
    try { await playEnding(this._endingCtx(), { seats }); } catch (e) { console.error('[ending]', e); }
    this.save.data.flags.finished = true; this.save.commit();
    await this.goTitle();
  }
  /** Context handed to the ending module: engine services without a region world (the ending may call ctx.loadScene for in-engine shots). */
  _endingCtx() {
    const g = this;
    return { THREE, game: g, util, props, assets: g.assets, audio: g.audio, input: g.input, chars: g.chars, renderer: g.renderer, save: g.save, dom: g.dom, hud: g.hud, dialogue: { say: (l, o) => g.dialogue.say(l, o) },
      CHARACTERS, PARTS, fade: (on, ms) => g.fade(on, ms), nav: g.nav, panels: g.panels, camera: g.camera,
      /** Film-clip sequence player (see engine/film.js): await ctx.playFilm({clips, rumble, onClipStart, between, …}) */
      playFilm: (o) => playFilm(g, o), clipsFromTimeline, timeline: () => g.assets.json('assets/video/timeline.json'), buildShip,
      /** Load an in-engine scene module (same interface as a region) and resolve once it has started; its ctx gains the usual services. */
      loadScene: (mod, params) => g.loadScene(mod, params), get ctx() { return g.ctx; }, sleep };
  }
}
