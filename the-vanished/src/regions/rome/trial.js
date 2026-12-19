// The Ninth Legion — EARN. Optio Varro's sandglass: a timed lap of the drill field using nothing but the core controls.
//   out along the near lane   → jump the three beams (A)
//   at the far end            → break the five practice posts (X, or RT if you can spare it)
//   back along the bolt lane  → three bolt-throwers fire across it on a rhythm; roll through with B (a hit costs seconds)
// Failing never costs anything but pride: the sand is simply turned again, with a little more in it.
import * as THREE from 'three';
import { FIELD } from './layout.js';

const VARRO = 'rome_optio';
const POSTS = [[-75, -6], [-78.6, -3.6], [-80.2, 0.2], [-78.8, 4], [-75.4, 6.2]];
const JEERS = ['My grandmother vaults higher, and she is a mosaic!', 'Knees! KNEES! You have two, use both!', 'Faster! The sand does not wait and neither do I!', 'You run like a tax collector!', 'Breathe later! Run now!'];

export class Trial {
  constructor(R, ctx) {
    this.R = R; this.ctx = ctx; this.state = 'idle'; this.fails = 0; this.t = 0; this.limit = 60; this.stage = 0; this.posts = []; this.left = 0; this.dead = false; this.sec = -1; this.penalty = 0; this.jeerT = 0;
    this.best = ctx.flag('bestTrial') || 0;
    // bolt-lane warning strips (one per thrower), shown just before a volley
    const g = new THREE.PlaneGeometry(1.5, 11.5); g.rotateX(-Math.PI / 2);
    this.strips = R.built.throwers.map((tx, i) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xff3a20, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(tx, 0.07, -4.6); m.visible = false; ctx.scene.add(m); return { m, tx, t: 0.5 + i * 0.55, armed: false }; });
  }
  get period() { return ({ easy: 2.3, normal: 1.8, hard: 1.45 })[this.ctx.difficulty.id]; }

  async talk(npc) {
    const { ctx, R } = this;
    if (this.state === 'run' || this.state === 'count') return;
    if (R.stage !== 'choose') { ctx.dialogue.bark(npc, R.stage === 'won' ? 'Go and collect it, legionary. You earned it. Do not make me say that twice.' : 'You want something from the Ninth, you see the Centurion. Then you see ME.', 3.6); return; }
    const first = !this.met; this.met = true;
    const lines = first ? [
      { who: VARRO, text: 'Optio Varro. I turn farm boys into legionaries. It takes six weeks and most of my patience.' },
      { who: VARRO, text: 'You want to be *issued* the shining thing? Then you are a recruit, and a recruit runs my field before the sand runs out. Out over the beams. Break my five posts. Back down the bolt lane without getting skewered.' },
      { who: 'doc', text: 'Skewered. He said skewered. Is there a version of this with a written exam?' },
      { who: VARRO, text: 'The bolts are blunted. Mostly. A hit costs you three seconds and my respect, and you had little enough of either.' },
      { who: 'tally', text: 'I will keep time. Officially it is his sandglass. Unofficially his sandglass is nine seconds fast.' },
    ] : [{ who: VARRO, text: this.fails ? 'Back for more? Good. Rome was not built by people who went home after the first sandglass.' : 'Ready to run, recruit?' }];
    lines.push({ who: VARRO, text: `The glass holds *${this.limitFor()} seconds*.${this.best ? ' Your best stands at ' + this.best.toFixed(1) + '.' : ''} Toe the line when you are ready.`,
      choices: [{ text: 'Turn the sandglass.', value: true, sub: 'Earn: the Centurion\u2019s trial' }, { text: 'Not yet.', value: false }] });
    if (await ctx.dialogue.say(lines)) this.begin();
  }
  limitFor() { return ({ easy: 95, normal: 58, hard: 45 })[this.ctx.difficulty.id] + Math.min(3, this.fails) * 10; }

  async makePosts() {
    const { ctx } = this, w = ctx.world;
    for (const b of this.posts) if (!b.broken) { b.broken = true; w.removeCollider(b.collider); ctx.scene.remove(b.object); }
    this.posts = []; this.left = POSTS.length;
    for (const [x, z] of POSTS) {
      let obj = await ctx.assets.model('assets/models/props/fort/dummy.glb', { height: 1.95 });
      if (!obj) { obj = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.9, 8), new THREE.MeshStandardMaterial({ color: 0x7a5632, roughness: 0.9 })); obj.geometry.translate(0, 0.95, 0); obj.castShadow = true; }
      if (this.dead) return;
      obj.position.set(x, 0, z); obj.rotation.y = Math.atan2(FIELD.posts.x + 8 - x, FIELD.posts.z - z); ctx.scene.add(obj);
      this.posts.push(w.addBreakable({ object: obj, radius: 0.6, hp: 30, loot: [], color: 0x8a6a42, onBreak: () => { this.left--; ctx.audio.sfx('rome_chop', { pos: obj.position }); if (this.state === 'run' && this.left <= 0 && this.stage === 1) this.advance(2); } }));
    }
  }

  async begin() {
    const { ctx, R } = this; if (this.state !== 'idle') return; this.state = 'count'; R.setPath('earn'); R.clearBeacons();
    await this.makePosts(); if (this.dead) return;
    ctx.lock('trial'); ctx.party.place(FIELD.start.x - 1, FIELD.start.z, -Math.PI / 2); ctx.cam.faceDirection(-1, 0);
    this.limit = this.limitFor(); this.t = 0; this.penalty = 0; this.stage = 0; this.sec = -1;
    ctx.objectives.set(`The trial — ${this.limit}s`, ['Out: jump the three beams', 'Break the five practice posts', 'Back: roll through the bolt lane to the flags'], 'Earn');
    for (const [k, s] of [['III', 0.75], ['II', 0.75], ['I', 0.75]]) { ctx.titleCard('The Centurion\u2019s trial', k, ''); ctx.audio.sfx('ui_move'); await ctx.wait(s); if (this.dead) return; }
    ctx.titleCard('Optio Varro', 'RUN!', ''); ctx.audio.sfx('rome_fanfare'); ctx.unlock('trial'); ctx.music('battle');
    this.state = 'run'; this.jeerT = 6;
    if (!this.hinted) { this.hinted = true; ctx.tally.hint('<b>A</b> clears a beam. <b>X</b> breaks a post in two blows. On the way back, the red stripes show where the next bolt flies — <b>B</b> rolls you through.'); }
  }
  advance(n) {
    const { ctx } = this; this.stage = n; ctx.objectives.done(n - 1);
    if (n === 1 && this.left <= 0) { this.advance(2); return; }
    if (n === 1) this.buddyLine(['And he is OVER the last beam, folks, with what I can only call adequate grace!', 'Lovely joinery on those beams. Mortise and tenon. Sorry — posts! Hit the posts!', 'Is it too late for the written exam?']);
    if (n === 2) { this.R.varro && this.R.varro.say('Posts down! Now the lane! Do not make friends with the bolts!', 3); }
  }
  buddyLine(lines) { const b = this.ctx.party.buddy; if (!b || !b.alive) return; const i = ['slim', 'dottie', 'doc'].indexOf(b.charId); b.say(lines[Math.max(0, i)], 3.4); }

  fire(s) {
    const { ctx } = this, w = ctx.world;
    for (const off of [-0.38, 0.38]) w.spawnProjectile({ pos: new THREE.Vector3(s.tx + off, 1.05, 0.1), dir: new THREE.Vector3(0, -0.02, -1).normalize(), speed: 24, dmg: this.ctx.difficulty.id === 'easy' ? 3 : 6, owner: null, team: 'enemy', color: 0xffd9a0, size: 1.5, life: 0.46,
      onHit: (a) => { if (this.state !== 'run' || !a.isPlayer) return; this.penalty += 3; ctx.toast('<b>+3s</b> — struck by a bolt'); if (this.R.varro) this.R.varro.say('Three seconds for bleeding on my field!', 2.4); } });
    w.audio.sfx('whoosh', { pos: { x: s.tx, y: 1, z: 0 }, rate: 1.3 });
  }

  update(dt) {
    if (this.state !== 'run') { for (const s of this.strips) s.m.visible = false; return; }
    const { ctx, R } = this, humans = ctx.players();
    this.t += dt; const used = this.t + this.penalty, left = this.limit - used;
    const sec = Math.ceil(left); if (sec !== this.sec) { this.sec = sec; const o = ctx.objectives.current; o.title = `The trial — ${Math.max(0, sec)}s`; ctx.hud.setObjective(o); if (sec <= 5 && sec > 0) ctx.audio.sfx('ui_move'); }
    // bolt lane rhythm
    for (const s of this.strips) { s.t -= dt; const warn = 0.62 * ctx.difficulty.enemyWindup; s.m.visible = this.stage >= 1 && s.t < warn; if (s.m.visible) s.m.material.opacity = 0.25 + (1 - s.t / warn) * 0.45; if (s.t <= 0) { s.t += this.period; if (this.stage >= 1) this.fire(s); } }
    // progress (any human player counts)
    for (const p of humans) {
      if (this.stage === 0 && p.pos.x < -67.4 && p.pos.z > 2) this.advance(1);
      else if (this.stage === 2 && p.pos.x > FIELD.finish.x - 0.5 && p.pos.z < 1.5 && p.pos.z > -10) { this.finish(true); return; }
    }
    this.jeerT -= dt; if (this.jeerT <= 0 && R.varro) { this.jeerT = 7 + Math.random() * 4; R.varro.say(JEERS[Math.floor(Math.random() * JEERS.length)], 2.8); }
    if (left <= 0) this.finish(false);
  }

  async finish(ok) {
    const { ctx, R } = this; if (this.state !== 'run') return; this.state = 'talk'; ctx.music('explore'); for (const s of this.strips) s.m.visible = false;
    const time = this.t + this.penalty;
    if (!ok) {
      this.fails++; ctx.audio.sfx('fail', { volume: 0.6 });
      const again = await ctx.dialogue.say([
        { who: VARRO, text: ['The sand is out. So are you. Again.', 'Out of sand. I have seen oxen finish faster, and one of them was dead.', 'No. But closer. I will find a bigger glass. Do not tell the Centurion.'][Math.min(2, this.fails - 1)] },
        { who: 'tally', text: `Elapsed: more than ${this.limit} seconds. The next glass holds ${this.limitFor()}. I did not suggest that. I merely stood near him and hummed.`,
          choices: [{ text: 'Again.', value: true }, { text: 'Step away for now.', value: false, sub: 'The other two ways stay open' }] },
      ]);
      this.state = 'idle'; if (again) this.begin(); else R.showChoices();
      return;
    }
    const best = !this.best || time < this.best; if (best) { this.best = time; ctx.flag('bestTrial', Math.round(time * 10) / 10); }
    ctx.objectives.done(2); ctx.audio.sfx('rome_win'); ctx.input.rumbleAll({ weak: 0.4, strong: 0.3 }, 300);
    const fast = time < this.limit * 0.6;
    await ctx.dialogue.say([
      { who: 'tally', text: `Time: ${time.toFixed(1)} seconds${this.penalty ? ', including ' + this.penalty + ' of bolt' : ''}.${best ? ' A new best.' : ''}` },
      { who: VARRO, text: fast ? 'Hm. HM. …Mercury himself would have asked for a rest by the posts. Do not let it go to your head, recruit.' : 'It was ugly. It was slow. It was *inside the glass*. That is a pass.' },
      { who: VARRO, text: 'You are on the rolls of the Ninth, as of now, and may the gods help the Ninth. A legionary may be issued equipment. Go and be issued.' },
      { who: 'slim', text: 'Legionary Dawson. Has a ring to it. Do we get the skirt?' },
    ]);
    this.state = 'idle'; this.fast = fast;
    R.pathDone('earn');
  }
  dispose() { this.dead = true; this.posts.length = 0; }
}
