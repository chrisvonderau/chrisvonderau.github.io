// Crew abilities (RB) and recruit skills (LB / used automatically by their AI).
// Each is {name, cd, use(actor, world) → false if it could not be used, when(actor, world, target) → bool for AI}
import * as THREE from 'three';
import { pick, dist2D } from '../engine/util.js';
import { PICKUPS } from '../engine/world.js';

const crewNear = (a, w, r) => w.actors.filter((o) => o.team === 'crew' && !o.dead && dist2D(o.pos, a.pos) < r);
const foesNear = (a, w, r) => w.actors.filter((o) => a.hostileTo(o) && o.alive && !o.ghost && dist2D(o.pos, a.pos) < r);
const GADGET_NAMES = ['Gerald', 'Priscilla', 'Little Kevin', 'Beatrice', 'Sir Whirrs-a-Lot', 'Maureen', 'Tiny Gerald'];

function setBuff(o, key, value, secs) { o.buff[key] = value; o.buff.t = Math.max(o.buff.t, secs); }

export const ABILITIES = {
  // Commander — Rally: party damage up, small heal, knock-back ring.
  rally: {
    name: 'Rally', cd: 14,
    use(a, w) {
      w.fx.ring(a.pos, { color: 0xffb454, radius: 9, life: 0.7 }); w.fx.glow(a.chest, 0xffb454, 24); w.audio.sfx('ability', { pos: a.pos });
      for (const o of crewNear(a, w, 14)) { setBuff(o, 'dmg', 1.5, 8); o.heal(o.maxHp * 0.15); if (o.down) o.revive(0.5); w.fx.glow(o.chest, 0xffd9a0, 8); }
      for (const e of foesNear(a, w, 5)) e.damage(6, a, { knock: 9 });
      if (a.isPlayer) w.input.rumble(a.playerIndex, { weak: 0.5, strong: 0.8 }, 220);
    },
    when: (a, w, tg) => !!tg && foesNear(a, w, 12).length >= 2,
  },
  // Slim — Marksman shot: piercing, high damage, perfect aim.
  marksman: {
    name: 'Marksman Shot', cd: 9,
    use(a, w) {
      const tgt = a.findTarget(a.forward(new THREE.Vector3()), Math.PI, a.stats.range) || null;
      if (!tgt && !a.isPlayer) return false;
      if (tgt) a.faceTo(tgt.pos);
      a.fire({ dmg: a.stats.rangedDmg * 4.2, speed: 90, color: 0xffe27a, pierce: 4, size: 1.8, target: tgt, sfx: 'shoot_heavy' });
      w.camera && a.isPlayer && w.camera.shake(0.2, 0.15);
      if (a.isPlayer) w.input.rumble(a.playerIndex, { weak: 0.9, strong: 0.5 }, 160);
    },
    when: (a, w, tg) => !!tg && tg.hp > 30,
  },
  // Dottie — deploy a named sentry turret (or repair one that is already out).
  gadget: {
    name: 'Deploy Gadget', cd: 16,
    use(a, w) {
      const name = pick(GADGET_NAMES); const f = a.forward(new THREE.Vector3());
      const pos = new THREE.Vector3(a.pos.x + f.x * 1.4, 0, a.pos.z + f.z * 1.4); pos.y = w.heightAt(pos.x, pos.z, a.pos.y);
      const g = new THREE.Group(); const metal = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.3, metalness: 0.9 }), yel = new THREE.MeshStandardMaterial({ color: 0xffc928, roughness: 0.5, metalness: 0.2 }), eye = new THREE.MeshStandardMaterial({ color: 0x7ff0ff, emissive: 0x7ff0ff, emissiveIntensity: 3 });
      for (let i = 0; i < 3; i++) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), metal); const ang = i / 3 * Math.PI * 2; leg.position.set(Math.cos(ang) * 0.22, 0.3, Math.sin(ang) * 0.22); leg.rotation.z = Math.cos(ang) * 0.5; leg.rotation.x = -Math.sin(ang) * 0.5; leg.castShadow = true; g.add(leg); }
      const head = new THREE.Group(); head.position.y = 0.72; g.add(head);
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), yel); body.castShadow = true; head.add(body);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.42, 8), metal); barrel.rotation.x = Math.PI / 2; barrel.position.z = 0.3; head.add(barrel);
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), eye); e.position.set(0, 0.1, 0.16); head.add(e);
      g.position.copy(pos); w.scene.add(g);
      w.fx.dust(pos); w.audio.sfx('deploy', { pos }); a.say(`Go on, ${name}. Make me proud.`, 2.6);
      let life = 13, cd = 0.4; const shooter = { team: 'crew', pos, buff: a.buff, isPlayer: false };
      const off = w.onUpdate((dt) => {
        life -= dt; cd -= dt;
        let tg = null, bd = 18; for (const o of w.actors) { if (o.team !== 'enemy' || !o.alive || o.ghost) continue; const d = dist2D(o.pos, pos); if (d < bd) { bd = d; tg = o; } }
        if (tg) { head.rotation.y = Math.atan2(tg.pos.x - pos.x, tg.pos.z - pos.z); if (cd <= 0) { cd = 0.45; const m = new THREE.Vector3(pos.x, pos.y + 0.75, pos.z); const dir = tg.chest.sub(m).normalize(); w.spawnProjectile({ pos: m, dir, speed: 44, dmg: 9 * w.playerDamageMul, owner: a, team: 'crew', color: 0xffc928, life: 0.6 }); w.audio.sfx('shoot', { pos, volume: 0.5, rate: 1.5 }); } }
        else head.rotation.y += dt * 1.5;
        if (life <= 0) { off(); w.fx.smoke(new THREE.Vector3(pos.x, pos.y + 0.6, pos.z)); w.fx.spark(new THREE.Vector3(pos.x, pos.y + 0.6, pos.z)); w.scene.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
      });
      void shooter;
    },
    when: (a, w, tg) => !!tg && foesNear(a, w, 14).length >= 2,
  },
  // Doc — heal pulse.
  heal: {
    name: 'Heal Pulse', cd: 13,
    use(a, w) {
      w.fx.ring(a.pos, { color: 0x7dffb0, radius: 10, life: 0.8 }); w.audio.sfx('heal', { pos: a.pos });
      for (const o of crewNear(a, w, 14)) { if (o.down) o.revive(0.6); else o.heal(o.maxHp * 0.45); w.fx.heal(o.chest); }
      if (a.isPlayer) w.input.rumble(a.playerIndex, { weak: 0.4, strong: 0.2 }, 200);
    },
    when: (a, w) => crewNear(a, w, 14).some((o) => o.down || o.hp / o.maxHp < 0.55),
  },
};

export const SKILLS = {
  updraft: { name: 'Tailwind', cd: 22,
    use(a, w) { w.audio.sfx('whoosh', { pos: a.pos }); w.fx.ring(a.pos, { color: 0xbfe8ff, radius: 10 }); for (const o of crewNear(a, w, 30)) { setBuff(o, 'speed', 1.35, 9); o.t.dodgeCd = 0; w.fx.glow(o.chest, 0xbfe8ff, 8); } a.say('Throttle up. The air is with us.', 2.4); },
    when: (a, w, tg) => !!tg },
  shieldwall: { name: 'Shield Wall', cd: 20,
    use(a, w) { w.audio.sfx('ability', { pos: a.pos }); w.fx.ring(a.pos, { color: 0xffd27a, radius: 7 }); for (const e of foesNear(a, w, 6)) e.damage(10, a, { knock: 12 }); for (const o of crewNear(a, w, 16)) { setBuff(o, 'guard', 0.5, 7); w.fx.glow(o.chest, 0xffd27a, 8); } a.say('Scuta! Hold the line!', 2.2); },
    when: (a, w, tg) => !!tg && (foesNear(a, w, 7).length >= 2 || crewNear(a, w, 16).some((o) => o.hp / o.maxHp < 0.5)) },
  strafe: { name: 'Strafing Run', cd: 24,
    use(a, w) {
      const tg = a.nearestHostile(30); if (!tg) return false;
      const dir = new THREE.Vector3(tg.pos.x - a.pos.x, 0, tg.pos.z - a.pos.z).normalize(); a.say('Flight, this is lead. Guns, guns, guns.', 2.6); w.audio.sfx('whoosh', { pos: a.pos });
      for (let i = 0; i < 7; i++) w.after(0.5 + i * 0.12, () => { const p = new THREE.Vector3(tg.pos.x + dir.x * (i - 3) * 2.4, 0, tg.pos.z + dir.z * (i - 3) * 2.4); p.y = w.heightAt(p.x, p.z) + 0.3; w.fx.explosion(p, 0.6); w.audio.sfx('explode', { pos: p, volume: 0.6 }); for (const e of w.actors) if (e.team === 'enemy' && e.alive && dist2D(e.pos, p) < 3) e.damage(26, a, { knock: 6 }); });
    },
    when: (a, w, tg) => !!tg && foesNear(tg, w, 0).length >= 0 && w.actors.filter((o) => o.team === 'enemy' && o.alive).length >= 3 },
  insight: { name: 'Clear Sight', cd: 26,
    use(a, w) { w.audio.sfx('heal', { pos: a.pos }); a.say('Steady now. Breathe. We have weathered worse.', 2.6); let n = 0; const off = w.onUpdate((dt) => { n += dt; for (const o of crewNear(a, w, 20)) o.heal(o.maxHp * 0.035 * dt); if (n > 8) off(); }); for (const o of crewNear(a, w, 20)) w.fx.heal(o.chest); w.spawnPickup(pick(['ammo', 'ration', 'scrap']), a.pos); },
    when: (a, w) => crewNear(a, w, 20).some((o) => o.hp / o.maxHp < 0.7) },
  dynamite: { name: 'Dynamite', cd: 18,
    use(a, w) {
      const tg = a.nearestHostile(22); if (!tg) return false; a.faceTo(tg.pos); a.say(pick(['Fire in the hole! Probably!', 'Stand clear! Or don\u2019t!', 'For the Royal Geographical Society!']), 2.2);
      const from = a.chest, to = tg.pos.clone(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 6), new THREE.MeshStandardMaterial({ color: 0xb02a1a, emissive: 0xff5a20, emissiveIntensity: 1 })); w.scene.add(m);
      w.tween(0.7, (k, lin) => { m.position.lerpVectors(from, to, lin); m.position.y += Math.sin(lin * Math.PI) * 3.5; m.rotation.x += 0.3; }, 'linear').then(() => { w.scene.remove(m); m.geometry.dispose(); m.material.dispose(); const p = to.clone(); p.y = w.heightAt(p.x, p.z) + 0.4; w.fx.explosion(p, 1.1); w.audio.sfx('explode', { pos: p }); w.camera && w.camera.shake(0.4, 0.3); for (const e of w.actors) if (e.team === 'enemy' && e.alive && dist2D(e.pos, p) < 5) e.damage(48, a, { knock: 10 }); });
    },
    when: (a, w, tg) => !!tg && a.distTo(tg) > 5 },
  fetch: { name: 'Fetch', cd: 16,
    use(a, w) { const humans = w.game.party.humans(); const to = humans[0]; if (!to) return false; let n = 0; for (const p of w.pickups) { if (p.kind === 'part') continue; if (dist2D(p.obj.position, a.pos) < 34) { p.obj.position.x = to.pos.x + (Math.random() - 0.5); p.obj.position.z = to.pos.z + (Math.random() - 0.5); p.ground = w.heightAt(to.pos.x, to.pos.z, to.pos.y); p.vel = null; n++; } } w.spawnPickup('ammo', to.pos, { amount: PICKUPS.ammo.amount }); w.audio.sfx('pickup', { pos: a.pos }); a.emote('cheer', 1.5); a.say(n ? 'Ook. (Translation: you dropped these.)' : 'Ook!', 2.2); },
    when: (a, w) => w.pickups.length >= 3 || (w.inventory.ammo < 6) },
};
