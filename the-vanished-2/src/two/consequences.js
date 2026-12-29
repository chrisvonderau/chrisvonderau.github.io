// The choice, made visible: relay masts on the ridge behind the ship, and at camp either a visitor with a gift
// or what is left when a community stops coming. Wraps g.loadScene for the hub only; edits nothing else.
import * as THREE from 'three';
import { glow, GeoBatch } from '../engine/props.js';
import { makeNamePlate } from '../engine/characters.js';
import { CHARACTERS } from '../game/data.js';
import { buildRelay, RELAY, RELAY_IDS } from './relay-kit.js';
export { relayMoment } from './relay-moment.js';

/** One plain sentence each for the choice screen. They describe exactly what this module and the endings do. */
export const relayStakes = {
  rome: 'Power it: a Ninth Legion guard joins your camp with fresh ammunition after each expedition and the relay counts toward the endings (2 lit: return through time; 4 lit: rescue everyone); strip it and the mast falls for good.',
  flight19: 'Power it: a Flight 19 radio man joins your camp with a spare power cell after each expedition and the relay counts toward the endings; strip it and their radio stays dead.',
  roanoke: 'Power it: a colonist joins your camp with extra rations after each expedition and the relay counts toward the endings; strip it and the colony stops coming.',
  wreck: 'Power it: the City’s caretaker joins your camp with salvage scrap after each expedition and the relay counts toward the endings; strip it and the spire goes black.',
};

const CAMP = {
  rome: { pos: { x: -6.2, z: 3.4 }, who: 'legionary', title: 'Sentry of the Ninth', gift: ['ammo', 12, 'rounds'],
    hello: 'The Ninth stands watch, Commander. Speak to me — I carry iron for your weapons.', give: 'Fresh shot from the forge. The forge only burns because you let it.', idle: 'Nothing crosses the ridge tonight. Come back after your next march.',
    note: 'Scratched on a broken shield: WE KEPT WATCH FOR YOU ONCE IN OUR HEADS. NOT AGAIN.', cold: 'My cohort sits in the dark, Commander. I march with you. I have not forgotten.', warm: 'You lit our mast. The Ninth will speak of it for another two thousand years.' },
  flight19: { pos: { x: 6.3, z: 2.8 }, who: 'airman', title: 'Flight 19 radio man', gift: ['cell', 1, 'power cell'],
    hello: 'Signal is five by five, Commander. I brought you something for the ship.', give: 'One charged cell. Your relay feeds our radio, our radio feeds you.', idle: 'Still listening. Check with me after you have been out again.',
    note: 'A flight log page: Battery pulled. No further transmissions. Do not expect us.', cold: 'Those were my boys’ only ears, Commander. I will fly. I will not pretend.', warm: 'First time since ’45 someone has answered. Thank you.' },
  roanoke: { pos: { x: -3.7, z: 0.6 }, who: 'colonist', title: 'Colony provisioner', gift: ['ration', 2, 'rations'],
    hello: 'The cellar is cold again, God keep you. I have brought bread.', give: 'Two days’ provisions. There is more where your wire reaches.', idle: 'The loaves are still proving. After your next journey.',
    note: 'A cold lantern, and a card: The gate is barred. Please do not knock.', cold: 'My people are spoiling what they stored, Commander. I hope the ship was worth it.', warm: 'There are children asleep under your light tonight. I will remember it.' },
  wreck: { pos: { x: 3.5, z: 0.4 }, who: 'echo', title: 'Caretaker of the City', gift: ['scrap', 4, 'scrap'],
    hello: 'THE SPIRE IS AWAKE. THIS ONE BRINGS WHAT THE CITY NO LONGER NEEDS.', give: 'METAL FOR YOUR BENCH. ACCEPT.', idle: 'THE CITY IS SORTING. RETURN AFTER YOU RETURN.',
    note: 'A dead crystal. It is still faintly warm, and cooling.', cold: 'I spent my life finding that city, sir. You have switched off its heart.', warm: 'You woke it. Even the Royal Geographical Society would have applauded.' },
};
// where each mast stands: on the ridge behind the ship, all four in view from the foot of the ramp
const RIDGE = { rome: [-30, -34], wreck: [-15, -44], roanoke: [17, -43], flight19: [31, -33] };

const beacons = (g) => g.save.data.flags.beacons || {};
const lit = (g) => RELAY_IDS.filter((id) => beacons(g)[id] === true).length;

async function dress(g, ctx, state) {
  const { world, scene } = ctx, map = beacons(g);
  if (!RELAY_IDS.some((id) => typeof map[id] === 'boolean')) return;
  const d = g.save.data, gifts = d.flags.relayGifts ??= {};
  for (const id of RELAY_IDS) {
    const on = map[id], [x, z] = RIDGE[id], y = world.heightAt(x, z);
    const relay = buildRelay(id); relay.object.position.set(x, y - 0.3, z); relay.object.rotation.y = Math.atan2(-x, 9 - z); scene.add(relay.object);
    relay.setLevel(on === true ? 1 : 0); if (on === false) relay.setBreak(0.93);
    state.relays.push({ relay, id, on });
    const plate = makeNamePlate(RELAY[id].name, { color: on === true ? '#' + new THREE.Color(RELAY[id].color).getHexString() : on === false ? '#ff7a6a' : '#8c98a8', sub: on === true ? 'relay lit' : on === false ? 'relay stripped' : 'no relay yet' });
    plate.position.set(x, y + (on === false ? 12.5 : 18.6), z); plate.scale.multiplyScalar(8); if (plate.material) plate.material.fog = false; scene.add(plate);
    if (on === true) {
      const l = new THREE.PointLight(RELAY[id].color, 260, 42, 1.6); l.position.set(x, y + 7, z + 3); scene.add(l);
    } else if (on === false) {
      ctx.fx.emitter({ pos: new THREE.Vector3(x, y + 9, z), rate: 7, color: 0x14100e, speed: 0.3, up: 1.6, life: 5, size: 1.6, size2: 6, alpha: 0.5, additive: false, radius: 0.5, drag: 0.3 });
    }
  }
  for (const id of RELAY_IDS) {
    const on = map[id]; if (typeof on !== 'boolean') continue;
    const C = CAMP[id], color = RELAY[id].color, { x, z } = C.pos, y = world.heightAt(x, z);
    const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
    const b = new GeoBatch(), wood = std(0x4a3626), cloth = std(on ? new THREE.Color(color).multiplyScalar(0.55).getHex() : 0x2a2624, { side: THREE.DoubleSide });
    // pennant post behind the spot: upright and lit, or leaning and dead
    const post = new THREE.Group(); post.position.set(x + Math.sign(x) * 0.9, y, z - 0.7); if (!on) post.rotation.z = -Math.sign(x) * 0.5;
    b.add(wood, new THREE.CylinderGeometry(0.05, 0.07, 3, 8), { pos: [0, 1.5, 0] });
    const flag = new THREE.PlaneGeometry(0.85, on ? 1.1 : 0.7, 4, 4), fp = flag.attributes.position; for (let i = 0; i < fp.count; i++) { fp.setZ(i, Math.sin(fp.getX(i) * 7) * 0.05); if (!on && fp.getY(i) < 0) fp.setY(i, fp.getY(i) * (0.4 + Math.abs(Math.sin(fp.getX(i) * 11)))); }
    flag.computeVertexNormals(); b.add(cloth, flag, { pos: [-Math.sign(x) * 0.46, on ? 2.35 : 2.6, 0] });
    post.add(b.build()); scene.add(post);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: on ? new THREE.Color(color).multiplyScalar(2.6) : 0x141210, toneMapped: false })); bulb.position.y = 3.06; post.add(bulb);
    if (on) {
      const l = new THREE.PointLight(color, 12, 7, 1.7); l.position.set(x, y + 2.4, z + 0.6); scene.add(l);
      const npc = await ctx.spawn.npc(C.who, { id: 'relay_' + id, pos: C.pos, yaw: Math.atan2(-x, 9 - z), name: C.title, label: C.title, ...(C.who === 'echo' ? { tint: 0xbfffee } : {}), talk: (a) => {
        if (gifts[id] === d.stats.expeditions) { ctx.dialogue.bark(a, C.idle, 4.5); return; }
        const [kind, n, label] = C.gift, got = ctx.inventory.add(kind, n);
        if (got <= 0) { ctx.dialogue.bark(a, 'Your pouch is full. I will hold it for you.', 4); return; }
        gifts[id] = d.stats.expeditions; g.save.commit(); g.audio.sfx('pickup'); ctx.toast(`<b>+${got}</b> ${label} from ${RELAY[id].name}`); ctx.dialogue.bark(a, C.give, 5); a.emote('wave', 1.6);
      } });
      // a gold diamond over their head while a gift is waiting, and the prompt says so
      const ready = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc24a).multiplyScalar(2.4), toneMapped: false, fog: false }));
      ready.scale.y = 1.5; ready.add(glow(0xffc24a, 0.8, 1.2)); scene.add(ready);
      if (npc.interact) npc.interact.label = () => (gifts[id] === d.stats.expeditions ? `Talk: ${C.title}` : `${C.title}: collect ${C.gift[2]}`); state.gifts.push({ sprite: ready, npc, id });
      if (npc.visual.has('IdleLantern') && C.who === 'colonist') npc.emote('IdleLantern', 1e6);
      if (id === 'rome') await ctx.spawn.npc('legionary', { id: 'relay_guard', pos: { x: -6.6, z: -3.6 }, yaw: 0.5, name: 'Sentry of the Ninth', talk: (a) => ctx.dialogue.bark(a, 'Eyes on the dunes, Commander. Always.', 3.5) });
    } else {
      const crate = new GeoBatch(); crate.add(wood, new THREE.BoxGeometry(0.7, 0.45, 0.5), { pos: [x, y + 0.2, z], rot: [0.12, 0.6, 0.2] }); crate.add(std(0xe4dcc8), new THREE.BoxGeometry(0.34, 0.02, 0.24), { pos: [x, y + 0.47, z], rot: [0.12, 0.4, 0.2] }); scene.add(crate.build());
      world.addInteractable({ pos: { x, y, z }, radius: 2.2, label: `What ${RELAY[id].name} left behind`, onUse: () => ctx.dialogue.say({ who: { name: 'Left at the edge of camp', title: RELAY[id].name }, text: C.note }) });
    }
  }
}

/** A recruit from a stripped community says so when you talk to them at camp. */
function chill(ctx, hubMod, g) {
  for (const id of RELAY_IDS) {
    const npc = hubMod.npcs?.[RELAY[id].recruit];
    if (beacons(g)[id] === false && npc?.interact) npc.interact.onUse = (by) => { npc.faceTo(by.pos); ctx.dialogue.bark(npc, CAMP[id].cold, 5); };
  }
}

/** The first time back after a choice: a short look up at each mast that changed, and the person it cost or saved. */
async function reveal(g, ctx, hubMod) {
  const seen = g.save.data.flags.relaySeen ??= {}, map = beacons(g);
  const fresh = RELAY_IDS.filter((id) => typeof map[id] === 'boolean' && !seen[id]);
  if (!fresh.length || g.ctx !== ctx) return;
  await ctx.cutscene(async () => {
    let skip = false;
    const offSkip = ctx.onUpdate(() => { const p = g.input.players[0]; if (p.pressed('b') || p.pressed('start') || g.input.menu.back) skip = true; });
    for (const id of fresh) {
      if (skip || g.ctx !== ctx) break;
      const [x, z] = RIDGE[id], y = ctx.world.heightAt(x, z);
      ctx.cam.cut({ x: x * 0.34, y: y + 6, z: z * 0.34 + 8 }, { x, y: y + 9, z }, 56);
      ctx.cam.moveTo({ x: x * 0.44, y: y + 8, z: z * 0.44 + 6 }, { x, y: y + 10.5, z }, 2.8);
      ctx.titleCard(map[id] ? 'Relay lit' : 'Relay stripped', RELAY[id].name, `${lit(g)} of 4 relays live`);
      g.audio.sfx(map[id] ? 'objective' : 'deny');
      for (let t = 0; t < 2.8 && !skip && g.ctx === ctx; t += 0.1) await ctx.wait(0.1);
    }
    offSkip();
  });
  if (g.ctx !== ctx) return;
  for (const id of fresh) {
    seen[id] = true;
    const who = RELAY[id].recruit, actor = hubMod.npcs?.[who] || g.party.all().find((a) => a.charId === who);
    if (actor && CHARACTERS[who]) ctx.after(0.5 + fresh.indexOf(id) * 5.2, () => ctx.dialogue.bark(actor, map[id] ? CAMP[id].warm : CAMP[id].cold, 5));
  }
  g.save.commit();
  const n = lit(g), dark = fresh.filter((id) => !map[id]).length;
  const next = n === 4 ? 'All four relays are live. That is enough to bring <b>everyone</b> home.' : n >= 2 ? `${n} relays are live: enough to steer back through time. Four would bring everyone.` : `${n} of 4 relays live. <b>Two</b> let us steer through time; <b>four</b> rescue everyone.`;
  ctx.tally.hint((dark < fresh.length ? 'A visitor is waiting at camp with something for you. ' : 'Someone left something at the edge of camp. ') + next, { secs: 8 });
}

export function installConsequences(g) {
  if (g.__consequences) return; g.__consequences = true;
  const load = g.loadScene.bind(g);
  g.loadScene = (mod, params) => {
    if (mod?.id !== 'hub') return load(mod, params);
    const state = { relays: [], gifts: [], time: 0 };
    const hub = Object.create(mod);        // inherits everything; only these three hooks are added
    hub.load = async function (ctx) { await mod.load.call(this, ctx); try { await dress(g, ctx, state); } catch (e) { console.warn('[consequences] dressing failed', e); } };
    hub.start = async function (ctx) {
      try { chill(ctx, this, g); } catch (e) { console.warn('[consequences]', e); }
      await mod.start.call(this, ctx);
      if (g.ctx !== ctx) return;
      try { await reveal(g, ctx, this); } catch (e) { console.warn('[consequences] reveal failed', e); }
    };
    hub.update = function (dt, ctx) {
      mod.update.call(this, dt, ctx);
      state.time += dt; const t = state.time;
      for (const r of state.relays) r.relay.update(t);
      const n = g.save.data.stats.expeditions, got = g.save.data.flags.relayGifts || {};
      for (const f of state.gifts) { f.sprite.visible = got[f.id] !== n; f.sprite.rotation.y = t * 2; f.sprite.position.set(f.npc.pos.x, f.npc.pos.y + f.npc.height + 0.75 + Math.sin(t * 3) * 0.08, f.npc.pos.z); }
    };
    return load(hub, params);
  };
}
