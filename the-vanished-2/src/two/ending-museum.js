// The Altered Timeline: a cabin caught between two ticks, then the museum that was built because of it.
import * as THREE from 'three';
import { V } from '../ending/stage.js';
import { buildAvenger } from '../regions/flight19/avenger.js';
import { glow } from '../engine/props.js';
import { makeNinth } from './ending-allies.js';

const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6, metalness: 0.15 }, o));
function paint(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { cv, g, t }; }
const panel = (w, h, t, lit = 0.45) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: lit, roughness: 0.8 }));
const label = (text, sub, w = 1.3) => { const p = paint(512, 160, (g) => { g.fillStyle = '#f2ead6'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#241a10'; g.textAlign = 'center'; g.font = 'bold 40px Georgia'; g.fillText(text, 256, 68, 490); g.font = 'italic 30px Georgia'; g.fillText(sub, 256, 122, 490); }); return panel(w, w * 160 / 512, p.t, 0.35); };
const load = (url) => new Promise((res) => { if (!url) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = url; setTimeout(() => res(null), 4000); });

export async function history(E) {
  const { ui, beds, controls, seats } = E; const S = {};
  const names = E.list(seats) || 'two passengers';

  // ── between two ticks ──
  await E.stage('tick', { kicker: 'Ending', title: 'The Altered Timeline' }, async (sc) => {
    const { scene } = sc; sc.env.set('space', { hemiIntensity: 1.1, hemiSky: 0x7f90c0, sunIntensity: 2.2 }); sc.renderer.setBloom({ strength: 0.7, radius: 0.6, threshold: 0.8 }); sc.world.dusty = false;
    const hullM = M(0x3c4652, { metalness: 0.7, roughness: 0.45 }), seatM = M(0x1b1f26, { roughness: 0.8 });
    const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); scene.add(o); return o; };
    box(9, 0.3, 6, hullM, 0, -0.16, 0);
    for (const x of [-4.4, -2.6, 2.6, 4.4]) box(0.3, 3.8, 0.3, hullM, x, 1.9, -2.8);
    box(9, 0.35, 0.3, hullM, 0, 3.8, -2.8); box(9, 0.7, 0.3, hullM, 0, 0.35, -2.8);
    for (const x of [-1.2, 1.2]) { box(0.8, 0.14, 0.7, seatM, x, 0.45, -0.3); box(0.8, 1.2, 0.14, seatM, x, 1.0, -0.72); }
    const lamp = new THREE.PointLight(0xffc890, 14, 12, 1.5); lamp.position.set(0, 2.8, 1.4); scene.add(lamp);
    // the clock outside the window, and rings of time round it
    const face = paint(512, 512, (g) => { g.translate(256, 256); g.strokeStyle = '#bfeee6'; g.fillStyle = '#bfeee6'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 236, 0, 7); g.stroke(); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); g.fillRect(-2, -228, 4, i % 5 ? 14 : 40); g.restore(); } });
    const clock = S.clock = new THREE.Group(); clock.position.set(0, 2.3, -9); scene.add(clock);
    clock.add(new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: face.t, transparent: true, depthWrite: false })));
    const hand = S.hand = new THREE.Group(); const hm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.8, 0.08), new THREE.MeshBasicMaterial({ color: 0xffb454 })); hm.position.y = 1.9; hand.add(hm); clock.add(hand);
    S.rings = []; for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(6 + i * 2.2, 0.04, 6, 90), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffb454 : 0x5fe0d0, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })); r.position.copy(clock.position); scene.add(r); S.rings.push(r); }
    S.pax = [];
    for (let i = 0; i < seats.length; i++) { const p = await E.puppet(seats[i]); p.place(i ? 1.2 : -1.2, 0, -0.1, i ? -0.25 : 0.25); p.play('SitIdle', {}, 'sit'); S.pax.push(p); }
    const tl = await E.puppet('tally'); tl.place(3.0, 0, 0.6, -0.7);
    E.cam.move({ p: [0.4, 2.1, 7.2], l: [0, 1.7, -2], f: 48 }, { p: [-0.3, 1.9, 5.6], l: [0, 1.6, -2], f: 44 }, 16, 'out');
  });
  let sc = E.sc;
  ui.cover(0, 1.2); sc.music('wonder', { fade: 1.5 }); beds.loop('hum', 'amb:ship', 0.25, 1.5);
  const speed = { v: 1 }; let t = 0, tickT = 0, ticks = 0;
  E.onTick((dt) => { t += dt; tickT += dt; if (tickT >= 1 && speed.v > 0) { tickT = 0; ticks++; S.hand.rotation.z = -ticks * Math.PI / 30; sc.audio.sfx('ui_move', { volume: 0.5, rate: 0.6 }); } S.rings.forEach((r, i) => { r.rotation.x = Math.sin(t * 0.5 * speed.v + i) * 0.5; r.rotation.y = t * 0.25 * (i % 2 ? 1 : -1) * (0.3 + speed.v); }); });
  const vanish = (p) => { if (!p.root.visible) return; const at = p.root.position.clone(); at.y += 1; sc.fx.burst({ pos: at, count: 70, color: 0xbffff0, color2: 0xffb454, speed: 3.5, spread: 1, life: 1.6, size: 0.22, size2: 0.02, drag: 1.5, radius: 0.5, gravity: -1.5 }); sc.audio.sfx('ability', { volume: 0.7 }); controls.rumble(0.7, 0.3, 260); p.root.visible = false; };
  await E.section('tick', async (tok) => {
    await E.say(tok, 'tally', seats.length ? `The corridor runs through ${seats.length === 1 ? 'a year' : 'two years'} I recognise. If anyone would like to get off early, the next stop is between this tick and the next one.` : 'The corridor runs through years I recognise. Nobody is aboard to get off early. I will wave at them anyway.', 6);
    if (seats[0]) await E.say(tok, seats[0], 'Then this is my stop. Do not wait up. Actually, you cannot wait up. I will already have been and gone.', 6);
    if (seats[1]) await E.say(tok, seats[1], 'Mine is just after. Somebody has to tell them to build you a way out.');
    speed.v = 0;
    for (const p of S.pax) { await tok.wait(0.9); vanish(p); }
    await tok.wait(1.6);
    await E.say(tok, 'tally', seats.length ? 'Tick. …Total aboard has changed without anyone using the door. I am filing a complaint with the clock.' : 'Tick. Nothing happens. I find that very restful.', 5);
  });
  speed.v = 1; S.pax.forEach((p) => { p.root.visible = false; });

  // ── the museum ──
  const faces = []; for (const id of seats) faces.push(await load(await Promise.race([E.X.chars.portrait(id, E.X.renderer).catch(() => null), E.X.sleep(5000).then(() => null)])));
  await E.stage('museum', { kicker: 'At home', title: 'Where the launch tower used to be' }, async (sc2) => {
    const { scene, props } = sc2; sc2.world.dusty = false;
    sc2.env.set('dusk', { sunIntensity: 1.2, hemiSky: 0xfff0dc, hemiGround: 0x6a5a48, hemiIntensity: 1.25, fog: null, envIntensity: 0.8, motes: { color: 0xfff0d0, density: 0.3, size: 0.03, alpha: 0.4 }, exposure: 1.0 });
    sc2.renderer.setBloom({ strength: 0.35, radius: 0.5, threshold: 0.92 });
    const floor = paint(512, 512, (g) => { for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) { g.fillStyle = (x + y) % 2 ? '#4a423c' : '#b8ac98'; g.fillRect(x * 64, y * 64, 64, 64); } }); floor.t.wrapS = floor.t.wrapT = THREE.RepeatWrapping; floor.t.repeat.set(3, 2);
    const fm = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), M(0xffffff, { map: floor.t, roughness: 0.28, metalness: 0.2 })); fm.rotation.x = -Math.PI / 2; fm.receiveShadow = true; scene.add(fm);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(36, 12), M(0x7a2c28, { roughness: 0.9 })); wall.position.set(0, 6, -6); scene.add(wall);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(36, 1, 0.3), M(0xd8ccb4)); trim.position.set(0, 0.5, -5.85); scene.add(trim);
    for (const x of [-13, -8, 8, 13]) { const c = props.column(9, 0.5, 0xe6dcc8); c.position.set(x, 0, -5.2); scene.add(c); }
    const banner = paint(1024, 128, (g) => { g.fillStyle = '#efe4c8'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#2a1c10'; g.textAlign = 'center'; g.font = 'bold 54px Georgia'; g.fillText('MUSEUM OF THE FIRST RESCUE', 512, 84, 990); });
    const bn = panel(9, 1.12, banner.t, 0.3); bn.position.set(0, 5.6, -5.9); scene.add(bn);
    // the photograph
    const photo = paint(640, 480, (g) => {
      g.fillStyle = '#c9b48c'; g.fillRect(0, 0, 640, 480);
      const n = Math.max(1, faces.length);
      faces.forEach((img, i) => { const w = 640 / n; if (img) { const s = Math.max(w / img.width, 480 / img.height); g.save(); g.beginPath(); g.rect(i * w, 0, w, 480); g.clip(); g.filter = 'sepia(1) contrast(1.1)'; g.drawImage(img, i * w + (w - img.width * s) / 2, (480 - img.height * s) / 2, img.width * s, img.height * s); g.restore(); } });
      if (!faces.length) { g.fillStyle = '#5a4630'; g.textAlign = 'center'; g.font = 'italic 34px Georgia'; g.fillText('Two empty chairs.', 320, 250); }
      const v = g.createRadialGradient(320, 240, 180, 320, 240, 420); v.addColorStop(0, 'rgba(60,40,20,0)'); v.addColorStop(1, 'rgba(60,40,20,.75)'); g.fillStyle = v; g.fillRect(0, 0, 640, 480);
    });
    const sketch = paint(640, 480, (g) => {
      g.fillStyle = '#173a66'; g.fillRect(0, 0, 640, 480); g.strokeStyle = 'rgba(200,225,255,.18)'; g.lineWidth = 1; for (let x = 0; x < 640; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 480); g.stroke(); } for (let y = 0; y < 480; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
      g.strokeStyle = '#e6f2ff'; g.lineWidth = 4; g.beginPath(); g.moveTo(320, 30); g.bezierCurveTo(372, 70, 374, 130, 374, 180); g.lineTo(374, 380); g.lineTo(266, 380); g.lineTo(266, 180); g.bezierCurveTo(266, 130, 268, 70, 320, 30); g.stroke();
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(320 + s * 54, 300); g.lineTo(320 + s * 104, 390); g.lineTo(320 + s * 54, 380); g.stroke(); g.strokeRect(320 + s * 76 - 22, 130, 44, 46); }
      for (let i = -2; i <= 2; i++) g.strokeRect(314 + i * 20, 110, 12, 18);
      g.fillStyle = '#e6f2ff'; g.textAlign = 'center'; g.font = '28px "Bradley Hand","Segoe Print",cursive'; g.fillText('Design for the first rescue mission', 320, 424); g.font = '22px "Bradley Hand","Segoe Print",cursive'; g.fillText('(build two spare seats. trust me.)', 320, 458);
    });
    for (const [tex, x] of [[photo.t, -2.1], [sketch.t, 2.1]]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(3.45, 2.65, 0.16), M(0xc9a040, { metalness: 0.85, roughness: 0.32 })); fr.position.set(x, 3, -5.9); scene.add(fr); const p = panel(3.1, 2.3, tex, 0.55); p.position.set(x, 3, -5.8); scene.add(p); }
    const l1 = label('The passengers', names, 2.2); l1.position.set(-2.1, 1.35, -5.8); scene.add(l1);
    const l2 = label('Unknown engineer', 'Please do not touch. This means you, Slim.', 2.2); l2.position.set(2.1, 1.35, -5.8); scene.add(l2);
    for (const x of [-2.1, 2.1]) { const sp = new THREE.PointLight(0xffe0b0, 9, 8, 1.4); sp.position.set(x, 4.6, -3.6); scene.add(sp); }
    // one case for each relay: what was powered is on show, what was stripped is an empty plinth
    const glass = new THREE.MeshStandardMaterial({ color: 0xbfe0ff, metalness: 0.6, roughness: 0.05, transparent: true, opacity: 0.13, depthWrite: false });
    const exhibits = { rome: ['The Ninth’s antenna', () => { const a = makeNinth({ h: 1.45 }); a.set(1); return a.object; }, 0], flight19: ['Fox Tare 3', () => { const a = buildAvenger({}); a.setGear(false, true); a.object.scale.setScalar(0.09); a.object.rotation.y = 0.8; return a.object; }, 0.65], roanoke: ['The coast lantern', () => { const a = sc2.makeProp('lantern'); a.scale.setScalar(2.2); const g = new THREE.Group(); g.add(a); const gl = glow(0xffb060, 0.9, 2); gl.position.y = -0.2; g.add(gl); return g; }, 0.8], wreck: ['Heart of the City of Z', () => props.crystal(0.55, 0x35ffd0, 4), 0.25] };
    let i = 0;
    for (const id in exhibits) {
      const x = [-6.4, -4.4, 4.4, 6.4][i++], z = -2.6 + (Math.abs(x) > 5 ? 0.7 : -0.3), [name, make, dy] = exhibits[id];
      const pl = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1, 1.3), M(0xd8ccb4)); pl.position.set(x, 0.5, z); pl.castShadow = true; scene.add(pl);
      const gb = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.55, 1.25), glass); gb.position.set(x, 1.78, z); gb.renderOrder = 4; scene.add(gb);
      if (E.b[id]) { const o = make(); o.position.set(x, 1.02 + dy, z); scene.add(o); const gl = glow(0xffd090, 2.2, 0.55); gl.position.set(x, 1.8, z - 0.55); scene.add(gl); }
      const lb = label(E.b[id] ? name : 'Not recovered', E.b[id] ? 'Gift of its owners' : 'Relay stripped for parts', 1.25); lb.position.set(x, 0.62, z + 0.66); scene.add(lb);
    }
    const add = async (id, x, z, yaw) => { const p = await E.puppet(id); p.place(x, 0, z, yaw); return p; };
    S.visit = [await add('vonderau', -9, 1.4, Math.PI / 2), await add('slim', -10.5, 2.2, Math.PI / 2), await add('dottie', 9.4, 1.6, -Math.PI / 2), await add('doc', 10.8, 2.4, -Math.PI / 2), await add('tally', -8.6, 3.0, Math.PI / 2)];
    E.cam.move({ p: [-7, 3.2, 9], l: [-1, 2.2, -4], f: 52 }, { p: [0, 2.7, 7.6], l: [0, 2.3, -5], f: 50 }, 9, 'inout');
  });
  sc = E.sc; const cam = E.cam;
  ui.cover(0, 1.4); sc.music('triumph', { fade: 2 }); beds.stop('hum', 0.5);
  const spots = [[-1.5, -0.4], [-3.3, 0.4], [1.5, -0.3], [3.2, 0.5], [-0.1, 0.8]];
  const arrive = () => S.visit.forEach((p, i) => p.walkTo(spots[i][0], spots[i][1], { speed: 2.3 }).then(() => p.face(spots[i][0] * 0.5, -6)));
  await E.section('museum', async (tok) => {
    arrive();
    await tok.wait(4.6);
    await E.say(tok, 'dottie', 'Those are my welds. In a museum. Somebody has drawn my welds from memory and got them *right*.');
    cam.move({ p: [-1.2, 2.9, 0.6], l: [-2.1, 2.7, -5.8], f: 44 }, { p: [-1.7, 2.9, -0.4], l: [-2.1, 2.8, -5.8], f: 42 }, 8, 'out');
    await E.say(tok, 'vonderau', seats.length ? `${names}. They went first, and they told somebody where to look.` : 'Two empty chairs. Somebody still thought they were worth framing.');
    cam.move({ p: [1.2, 2.9, 0.6], l: [2.1, 2.7, -5.8], f: 44 }, { p: [1.7, 2.9, -0.4], l: [2.1, 2.8, -5.8], f: 42 }, 8, 'out');
    await E.say(tok, 'slim', 'Why does the plaque say my name? I have been here forty seconds. I have touched *nothing*.');
    cam.move({ p: [5.4, 2.6, 4], l: [5.4, 1.4, -2.4], f: 44 }, { p: [-5.4, 2.6, 4], l: [-5.4, 1.4, -2.4], f: 44 }, 8, 'inout');
    const n = Object.values(E.b).filter(Boolean).length;
    await E.say(tok, 'tally', `${n} of four exhibits present. ${n === 4 ? 'A complete collection. I have checked it twice for pleasure.' : 'The empty cases are labelled very politely. That is worse.'}`, 6);
    cam.move({ p: [0, 2.9, 9], l: [0, 2.4, -5], f: 52 }, { p: [0, 2.6, 7], l: [0, 2.4, -5], f: 48 }, 6, 'out');
    for (const p of S.visit.slice(0, 4)) p.play('wave'); await tok.wait(2.5);
  });
  S.visit.forEach((p, i) => { p.walk = null; p.place(spots[i][0], 0, spots[i][1], Math.PI); p.play('idle'); });
  cam.move({ p: [3, 2.7, 8.4], l: [0, 2.4, -5], f: 50 }, { p: [-3, 2.7, 8.4], l: [0, 2.4, -5], f: 50 }, 60, 'inout');
  return { title: 'The Altered Timeline', music: 'wonder', cards: [
    { ids: seats, name: 'The Altered Timeline', tag: 'Final transmission', text: `${seats.length ? names + ' slip out of the cabin between two ticks of the clock.' : 'The cabin passes between two ticks of the clock.'} At home, a museum stands where the launch tower used to be.` },
    { ids: ['vonderau'], name: 'The Photograph', tag: 'Six months later', text: `Inside is a photograph of ${seats.length ? names : 'two empty chairs'} beside a sketch of your ship. The caption reads *Design for the first rescue mission*. Dottie has started charging admission.` },
  ] };
}
