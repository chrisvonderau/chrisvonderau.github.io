// ┌───────────────────────────────────────────────────────────────────────────┐
// │  PLACEHOLDER REGION — clearly marked, deliberately tiny.                   │
// │  Lets the game run end to end before the real regions land: walk up to     │
// │  the region's keeper, talk, receive the part (and the recruit), go home.   │
// │  Region engineers: do NOT extend this; replace src/regions/<id>.js.        │
// └───────────────────────────────────────────────────────────────────────────┘
import { REGIONS, PARTS, CHARACTERS } from '../game/data.js';

const KEEPER = { rome: 'marcus', flight19: 'taylor', roanoke: 'dare', wreck: 'fawcett' };
const EXTRA = { flight19: ['biscuit'] };
const SKY = { rome: 'dusk', flight19: 'day', roanoke: 'fog', wreck: 'alien' };
const GROUND = { rome: 'dry_ground_01', flight19: 'coast_sand_01', roanoke: 'forest_ground_04', wreck: 'alien_teal' };
const LINES = {
  marcus: ['Halt. You stand before the Ninth. State your business, and state it in Latin.', 'No Latin? Then state it loudly. That is nearly the same.', 'The glowing coil is our standard now. But a legion honours a fair bargain — and I should like to see what replaced Rome.'],
  taylor: ['Flight leader Taylor, Navy. You would not happen to know which way Fort Lauderdale is?', 'Thought not. I have been turning left since nineteen forty-five.', 'Take the gyro. It never worked for us anyway. And — if there is a seat going, I owe fourteen men an answer.'],
  dare: ['You are not of the colony. Nor of the fog. That is two points in your favour.', 'We keep the cold heart in the cellar; it keeps the butter. I suppose your need is greater.', 'I will come and see this ship of yours. I make no promise beyond that.'],
  fawcett: ['I say! Visitors! Do mind the floor — it is alive on Tuesdays.', 'Z, sir. The lost city of Z. I found it. It is a spacecraft, which the Royal Geographical Society will find most irritating.', 'The core is yours. I have been using it as a paperweight, which I now suspect was unwise.'],
};

export function makeStub(id) {
  const R = REGIONS[id];
  return {
    id, name: R.name, isStub: true,

    async load(ctx) {
      const { world, props, scene, THREE } = ctx;
      ctx.env.set(SKY[id]);
      const mat = await ctx.assets.pbr('assets/textures/ground/' + GROUND[id]);
      world.makeTerrain({ size: 160, segments: 60, height: (x, z) => Math.sin(x * 0.07) * Math.cos(z * 0.06) * 1.1 * Math.min(1, Math.hypot(x, z) / 18), material: mat, texRepeat: 30, color: () => 0xbdbdbd });
      world.setBounds({ r: 34 });
      const spots = []; props.scatter({ count: 26, radius: 44, inner: 12, seed: id.length * 7, make: (i, x, z, r) => spots.push({ x, z, y: world.heightAt(x, z), s: 0.6 + r() * 1.8 }) });
      scene.add(props.rockField(spots));
      for (let i = 0; i < 2; i++) { const f = props.fire('brazier', ctx); f.object.position.set(i ? 3 : -3, 0, 12); scene.add(f.object); world.addCircle(f.object.position.x, 12, 0.5, { top: 1.3, camera: false }); }
      // the sign that says what this is
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const g = cv.getContext('2d');
      g.fillStyle = '#0a141c'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#ffb454'; g.lineWidth = 8; g.strokeRect(8, 8, 1008, 240);
      g.fillStyle = '#ffb454'; g.textAlign = 'center'; g.font = '700 64px "Avenir Next","Segoe UI",sans-serif'; g.fillText('REGION STUB · ' + R.name.toUpperCase(), 512, 110, 960);
      g.fillStyle = '#e6f3f4'; g.font = '400 40px "Avenir Next","Segoe UI",sans-serif'; g.fillText('The real expedition is still being built', 512, 190, 960);
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: tex })); sign.position.set(0, 4.6, 16); sign.rotation.y = Math.PI; scene.add(sign);
      const keeper = KEEPER[id];
      this.keeper = await ctx.spawn.npc(keeper, { pos: { x: 0, z: 12 }, yaw: Math.PI, marker: true, talk: () => this.talk(ctx) });
      for (let i = 0; i < 4; i++) ctx.spawn.crate({ x: -8 + i * 5.3, z: 5 + (i % 2) * 2 });
      ctx.setSpawn(0, -4, 0); ctx.setCheckpoint(0, -4, 0);
    },

    start(ctx) {
      ctx.music(id === 'roanoke' ? 'mystery' : id === 'wreck' ? 'wonder' : 'explore');
      ctx.titleCard(R.era, R.name, 'Placeholder expedition');
      ctx.objectives.set(`Recover the ${PARTS[R.part].name}`, [`Speak with ${CHARACTERS[KEEPER[id]].name}`]);
      ctx.tally.hint('This region is a <b>stub</b>. The real one is under construction. I am told it will be very dangerous. This one is not.');
    },

    async talk(ctx) {
      const who = KEEPER[id];
      await ctx.dialogue.say(LINES[who].map((text) => ({ who, text })));
      const yes = await ctx.dialogue.choice('vonderau', 'We need that part to get home. There is a seat aboard if you want it.', [{ text: 'Take the part and offer the seat', value: true }, { text: 'Not yet', value: false }]);
      if (!yes) return;
      ctx.objectives.done(0);
      ctx.completeRegion({ part: R.part, recruited: [who, ...(EXTRA[id] || [])] });
    },

    update() {},
    dispose() { this.keeper = null; },
  };
}
