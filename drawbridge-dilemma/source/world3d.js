/* ===== 3D world ===== */
const PAL = {
  morning: { top: '#1f6fd6', hor: '#ffd9a6', mid: '#8cc4f2', sun: '#ffdfae', si: 3.1, hi: 1.5, sky: '#cfe6ff', gnd: '#8c8468', fog: '#e9d9c0', fn: 260, ff: 1000, water: '#0f6f8c', sd: [-0.55, 0.3, -0.75], night: 0, cloud: 0.5, sunSize: 1, exp: 1.05 },
  midday: { top: '#0d63d0', hor: '#bfe6ff', mid: '#5fb2f5', sun: '#fff6e0', si: 3.5, hi: 1.6, sky: '#d6ecff', gnd: '#8d8a6c', fog: '#c4e4f8', fn: 320, ff: 1200, water: '#0a7d9c', sd: [0.45, 0.85, 0.35], night: 0, cloud: 0.55, sunSize: 0.8, exp: 1.02 },
  evening: { top: '#3b2f9a', hor: '#ff8a3d', mid: '#d9628a', sun: '#ffa566', si: 3.0, hi: 1.25, sky: '#e0b8e0', gnd: '#6d5550', fog: '#f59a6e', fn: 260, ff: 950, water: '#3b3f86', sd: [-0.62, 0.17, -0.76], night: 0.35, cloud: 0.62, sunSize: 1.5, exp: 1.08 },
  fog: { top: '#1a2b44', hor: '#6e8f9c', mid: '#46667c', sun: '#b9d6e6', si: 1.1, hi: 1.25, sky: '#8fb0c4', gnd: '#2e3f48', fog: '#58747f', fn: 60, ff: 340, water: '#1c4552', sd: [-0.4, 0.5, -0.6], night: 0.8, cloud: 0.7, sunSize: 1.2, exp: 1.12 },
  festival: { top: '#0f68de', hor: '#ffe2a0', mid: '#74bdf5', sun: '#fff0c4', si: 3.5, hi: 1.55, sky: '#d8ebff', gnd: '#928a62', fog: '#f0e4c6', fn: 300, ff: 1100, water: '#0c83a0', sd: [0.6, 0.55, 0.45], night: 0, cloud: 0.42, sunSize: 1, exp: 1.04 },
  night: { top: '#040a26', hor: '#3a3f86', mid: '#1c2560', sun: '#a9c0ff', si: 1.9, hi: 1.75, sky: '#7d93e6', gnd: '#3a3f6c', fog: '#222a58', fn: 200, ff: 900, water: '#0c2152', sd: [-0.45, 0.42, -0.7], night: 1, cloud: 0.35, sunSize: 0.9, exp: 1.2 },
  storm: { top: '#16212e', hor: '#66787f', mid: '#36454f', sun: '#a9bfcb', si: 1.0, hi: 1.35, sky: '#839aa8', gnd: '#30393f', fog: '#53646c', fn: 90, ff: 500, water: '#1f424a', sd: [0.3, 0.7, 0.4], night: 0.65, cloud: 0.95, sunSize: 0, exp: 1.08 },
  dawn: { top: '#2f6fd8', hor: '#ffb98a', mid: '#f0a8b8', sun: '#ffd8a8', si: 3.3, hi: 1.5, sky: '#e6d8ff', gnd: '#8a8270', fog: '#ffcfae', fn: 280, ff: 1050, water: '#1f7c96', sd: [-0.5, 0.22, -0.8], night: 0, cloud: 0.42, sunSize: 1.5, exp: 1.06 }
};
const C3 = h => new THREE.Color(h);
const V3 = (x, e, d) => new THREE.Vector3(x, e, -d);
const night = () => W3.p ? W3.p.night : 0;

class Batch {
  constructor() { this.g = new Map(); }
  add(mat, geo) { if (!this.g.has(mat)) this.g.set(mat, []); const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); this.g.get(mat).push(g); }
  box(mat, x0, x1, e0, e1, d0, d1) { const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(e1 - e0), Math.abs(d1 - d0)); g.translate((x0 + x1) / 2, (e0 + e1) / 2, -(d0 + d1) / 2); this.add(mat, g); }
  beam(mat, a, b, t, t2 = t) { const v = b.clone().sub(a), L = v.length(), g = new THREE.BoxGeometry(t, t2, L); const m = new THREE.Matrix4().lookAt(new THREE.Vector3(), v, Math.abs(v.y) > L * 0.99 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)); m.setPosition(a.clone().add(b).multiplyScalar(0.5)); g.applyMatrix4(m); this.add(mat, g); }
  cyl(mat, x, e0, e1, d, r0, r1 = r0, seg = 14) { const g = new THREE.CylinderGeometry(r1, r0, e1 - e0, seg); g.translate(x, (e0 + e1) / 2, -d); this.add(mat, g); }
  build(cast = true, recv = true) { const G3 = new THREE.Group(); for (const [m, l] of this.g) { const k = new THREE.Mesh(mergeGeometries(l), m); k.castShadow = cast; k.receiveShadow = recv; G3.add(k); } return G3; }
}
const M3 = {};
function mat(k, o) { return M3[k] || (M3[k] = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.75, metalness: 0 }, o))); }

function makeGlowTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,.75)'); r.addColorStop(0.5, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
class Pts { // dynamic point sprites
  constructor(n, additive) {
    this.n = n; this.i = 0; const g = this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); this.siz = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('aSize', new THREE.BufferAttribute(this.siz, 1));
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { map: { value: W3.glow }, sc: { value: 800 } },
      vertexShader: 'attribute vec4 aCol;attribute float aSize;varying vec4 vC;uniform float sc;void main(){vC=aCol;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(aSize*sc/-p.z,0.,420.);gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform sampler2D map;varying vec4 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC.rgb,vC.a*t.a);}' });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 5;
  }
  reset() { this.i = 0; }
  put(x, e, d, size, r, g, b, a) { const i = this.i; if (i >= this.n) return; this.pos[i * 3] = x; this.pos[i * 3 + 1] = e; this.pos[i * 3 + 2] = -d; this.col[i * 4] = r; this.col[i * 4 + 1] = g; this.col[i * 4 + 2] = b; this.col[i * 4 + 3] = a; this.siz[i] = size; this.i++; }
  flush() { this.geo.setDrawRange(0, this.i); for (const k in this.geo.attributes) this.geo.attributes[k].needsUpdate = true; this.m.uniforms.sc.value = W3.ptScale; }
}
const LC = { white: [1, .95, .85], warm: [1, .72, .36], red: [1, .16, .1], green: [.2, 1, .4], blue: [.4, .6, 1], amber: [1, .62, .15], ghost: [.3, 1, .6] };
function lit(x, e, d, size, c, a = 1) { const k = LC[c] || c; W3.lights.put(x, e, d, size, k[0], k[1], k[2], a); }

const W3 = {
  ready: false, p: null, q: store.get('q', 'auto'), cam: null, camT: { p: new THREE.Vector3(62, 42, -30), l: new THREE.Vector3(-4, 14, -120), fov: 42 }, cp: new THREE.Vector3(80, 30, -20), cl: new THREE.Vector3(0, 16, -120), cf: 42,
  flash: 0, wave: 0,
  async init(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.DD_TEST });
    r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.glow = makeGlowTex();
    this.s = new THREE.Scene(); this.s.fog = new THREE.Fog(0xffffff, 200, 900);
    this.cam = new THREE.PerspectiveCamera(42, 1, 1, 2600);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); this.s.add(this.hemi);
    const L = this.sun = new THREE.DirectionalLight(0xffffff, 2); L.castShadow = true; const sz = mobile ? 1024 : 2048; L.shadow.mapSize.set(sz, sz); const c = L.shadow.camera; c.left = -115; c.right = 95; c.top = 75; c.bottom = -75; c.near = 20; c.far = 520; L.shadow.bias = -0.0006; L.shadow.normalBias = 0.6; this.s.add(L, L.target); L.target.position.set(-6, 6, -120);
    this.lights = new Pts(2400, true); this.smoke = new Pts(700, false); this.s.add(this.lights.o, this.smoke.o);
    this.makeSky(); await this.makeWater();
    const gl = await new GLTFLoader().parseAsync(await getBuf('models.glb'), '');
    this.models = {}; for (const n of [...gl.scene.children]) { this.models[n.name] = n; n.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.metalness = 0; o.material.roughness = 0.7; if (o.material.map) { o.material.map.anisotropy = 4; } } }); if (/^(tree|grass)/.test(n.name)) n.traverse(o => { if (o.isMesh && !o.material.userData.t) { const h = {}; o.material.color.getHSL(h); o.material.userData.t = 1; if (h.h > 0.3 && h.h < 0.6) o.material.color.setHSL(0.27 + (h.h - 0.45) * 0.5, 0.52, h.l * 0.78); } }); n.updateMatrixWorld(true); n.userData.bb = new THREE.Box3().setFromObject(n); }
    this.makeLand(); this.spans3 = [this.makeBridge(DB, 0), this.makeBridge(DB2, 1)]; this.makeRain(); this.makeGulls(); this.makeDebris();
    this.carPool = {}; this.live = new Map(); this.shipLive = new Map();
    this.resize(); this.ready = true;
  },
  /* ---- sky ---- */
  makeSky() {
    const m = this.skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: C3('#48f') }, hor: { value: C3('#fff') }, mid: { value: C3('#fff') }, sc: { value: C3('#fff') }, sd: { value: new THREE.Vector3(0, 1, 0) }, night: { value: 0 }, cloud: { value: 0.5 }, t: { value: 0 }, ss: { value: 1 }, fl: { value: 0 } },
      vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `varying vec3 vD;uniform vec3 top,hor,mid,sc,sd;uniform float night,cloud,t,ss,fl;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
      void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(mix(hor,mid,smoothstep(0.,.17,y)),top,smoothstep(.12,.75,y));
      float s=max(dot(d,normalize(sd)),0.);c+=sc*(pow(s,9.)*.28*ss+pow(s,60.)*.35*ss)*(1.-night*.55);
      float disc=smoothstep(.99925-.0008*ss,.9995-.0006*ss,s)*step(.01,ss);
      c=mix(c,sc*1.7,disc*(1.-.15*night));
      if(night>.5){vec2 q=d.xz/(d.y+.25)*60.;float st=step(.986,h(floor(q)))*smoothstep(.35,.0,length(fract(q)-.5));c+=st*(night-.5)*1.7*smoothstep(.05,.3,d.y)*(.6+.4*sin(t*2.+h(floor(q))*40.));}
      vec2 u=d.xz/(d.y+.16)*1.25+vec2(t*.006,t*.002);float f=fb(u);float m=smoothstep(1.-cloud-.08,1.-cloud+.34,f+.12)*smoothstep(.015,.2,d.y);
      float li=clamp(.55+.75*(f-fb(u+normalize(sd.xz+.001)*.14))*2.4,0.,1.25);
      vec3 cc=mix(mix(top,mid,.65)*.8,mix(mid,vec3(1.),.8)*1.05+sc*.1,li);cc=mix(cc,cc*vec3(.22,.26,.42),night*.86);if(ss<.05)cc=mix(vec3(.10,.13,.16),vec3(.42,.48,.52),li);
      c=mix(c,cc,m*.93);c+=fl*vec3(.65,.72,.95)*(.4+m);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    const s = this.sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), m); s.renderOrder = -10; s.frustumCulled = false; this.s.add(s);
  },
  async makeWater() {
    const blob = new Blob([await getBuf('waternormals.jpg')], { type: 'image/jpeg' }), url = URL.createObjectURL(blob);
    const tx = await new THREE.TextureLoader().loadAsync(url); tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    const sz = mobile ? 384 : 768;
    const w = this.water = new Water(new THREE.PlaneGeometry(1800, 1800), { textureWidth: sz, textureHeight: sz, waterNormals: tx, sunDirection: new THREE.Vector3(0, 1, 0), sunColor: 0xffffff, waterColor: 0x1c5a70, distortionScale: 2.6, fog: true, clipBias: 0.02 });
    w.material.uniforms.size.value = 1.7; w.rotation.x = -Math.PI / 2; w.position.set(0, 0, -300); w.receiveShadow = false;
    const real = w.onBeforeRender; let k = 0; w.onBeforeRender = (...a) => { k++; if (this.lowq ? k % 3 : mobile && k % 2) return; const h = [this.rain, this.lights.o, this.smoke.o].map(o => { if (!o) return null; const v = o.visible; o.visible = o === this.lights.o ? v : false; return [o, v]; }); real.apply(w, a); h.forEach(x => { if (x) x[0].visible = x[1]; }); };
    this.s.add(w);
  },
  /* ---- models ---- */
  get(name) { return this.models[name].clone(true); },
  fit(name, o) { // o: len(z), beam(x), top(y) or uniform s
    const g = new THREE.Group(), m = this.get(name), bb = this.models[name].userData.bb, sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const s = o.s || (o.top ? o.top / sz.y : o.len / sz.z); m.position.set(-c.x, -bb.min.y, -c.z); const k = new THREE.Group(); k.add(m); k.scale.set(o.beam ? o.beam / sz.x : s, o.h ? o.h / sz.y : s, o.len ? o.len / sz.z : s); g.add(k); return g;
  },
  inst(name, list) { const cast = /^(tree|building-type)/.test(name) && !mobile || /palm/.test(name); // list of [x,e,d,scale,rot]
    const src = this.models[name]; src.traverse(o => { if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, o.material, list.length); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
      list.forEach((l, i) => { m.compose(V3(l[0], l[1], l[2]), q.setFromAxisAngle(up, l[4] || 0), new THREE.Vector3(l[3], l[3] * (l[5] || 1), l[3])); m.multiply(o.matrixWorld); im.setMatrixAt(i, m); });
      im.castShadow = cast; im.receiveShadow = !mobile; im.frustumCulled = false; this.s.add(im); });
  },
  makeLand() {
    const rnd = mulberry(7), R = (a, b) => a + rnd() * (b - a), b = new Batch();
    const grass = mat('grass', { color: '#7fb04a', roughness: 1 }), dirt = mat('dirt', { color: '#8d7a58', roughness: 1 }), stone = mat('stone', { color: '#a39a8a', roughness: 0.95 }), wood = mat('wood', { color: '#9b7048', roughness: 0.9 }), pave = mat('pave', { color: '#b9b2a4', roughness: 0.95 });
    b.box(grass, -900, -78, -4, 1.9, -160, 900); b.box(dirt, -79.5, -77, -4, 1.1, -160, 900);
    b.box(pave, 82, 900, -4, 2.2, -160, 900); b.box(stone, 80, 82.2, -4, 2.5, -160, 900);
    b.box(grass, -900, 900, -4, 2.4, 640, 1000); // far bend
    for (let d = 20; d < 520; d += 3) b.box(wood, 74, 81, 2.35, 2.6, d, d + 2.75);
    for (let d = 20; d < 520; d += 12) { b.cyl(wood, 74.6, -3, 3.9, d, 0.35); b.cyl(wood, 80.4, -3, 2.5, d, 0.35); }
    b.beam(wood, V3(74.6, 3.7, 20), V3(74.6, 3.7, 512), 0.18); b.beam(wood, V3(74.6, 3.1, 20), V3(74.6, 3.1, 512), 0.1);
    this.s.add(b.build(false, true));
    const T = { tree_oak: [], tree_oak_dark: [], tree_default: [], tree_detailed: [], tree_fat: [], tree_pineRoundA: [], tree_pineTallA_detailed: [] }, tk = Object.keys(T);
    const free = (x, d) => Math.abs(d - 127) > 17;
    for (let i = 0; i < (mobile ? 190 : 330); i++) { const x = -R(84, 260), d = R(20, 560); if (!free(x, d)) continue; if (x > -118 && d > 70 && d < 112) continue; T[tk[(rnd() * tk.length) | 0]].push([x, 1.8, d, R(6, 11), R(0, 6.28), R(0.9, 1.25)]); }
    for (let i = 0; i < (mobile ? 60 : 120); i++) { const x = R(-420, 420), d = R(655, 740); T[tk[(rnd() * tk.length) | 0]].push([x, 2, d, R(12, 20), R(0, 6.28)]); }
    for (let d = 30; d < 520; d += 17) if (free(0, d)) T[tk[(d * 7) % 4]].push([86, 2.2, d, R(4.5, 6), R(0, 6)]);
    for (const k in T) this.inst(k, T[k]);
    const palm = []; for (let i = 0; i < 9; i++) palm.push([-R(82, 100), 1.8, 60 + i * 5.5, R(6, 9), R(0, 6)]); for (let d = 60; d < 330; d += 34) if (free(0, d)) palm.push([90, 2.2, d, 8, d]); this.inst('tree_palmDetailedTall', palm);
    const reeds = [], reeds2 = [], rocks = []; for (let i = 0; i < 260; i++) { const d = R(-10, 420); (i % 2 ? reeds : reeds2).push([-R(74.5, 79.5), R(-0.4, 0.8), d, R(6, 11), R(0, 6), R(1, 1.9)]); } for (let i = 0; i < 90; i++) rocks.push([R(0, 1) < 0.5 ? -R(75, 78.5) : R(80, 82), -0.3, R(20, 430), R(2.5, 5), R(0, 6)]);
    this.inst('grass_large', reeds); this.inst('grass_leafsLarge', reeds2); this.inst('rock_smallA', rocks);
    // houses on the west bank
    ['building-type-a', 'building-type-c', 'building-type-e', 'building-type-h', 'building-type-j'].forEach((n, i) => this.inst(n, [[-98 - (i % 2) * 14, 1.9, 74 + i * 8, 7.5, Math.PI / 2 + R(-.2, .2)], [-112 - R(0, 60), 1.9, 150 + i * 42, 8, R(0, 6)]]));
    // downtown on the east bank
    this.win = []; const cs = Object.keys(this.models).filter(n => n.startsWith('c-')), put = {}; const addB = (x, d, s, rot) => { const n = cs[(rnd() * cs.length) | 0]; (put[n] = put[n] || []).push([x, 2.2, d, s, rot]); const z = this.models[n].userData.bb.max; const far = rot === 0, q = Math.max(z.x, z.z) * s; for (let k = 0; k < (far ? 12 : 13); k++) if (rnd() < 0.8) this.win.push(far ? [x + q * R(-0.8, 0.8), 5 + rnd() * z.y * s * 0.88, d - q - 1.5, R(6, 9)] : rnd() < 0.55 ? [x - q - 0.7, 5 + rnd() * z.y * s * 0.86, d + q * R(-0.8, 0.8), R(2.6, 4)] : [x + q * R(-0.8, 0.8), 5 + rnd() * z.y * s * 0.86, d - q - 0.7, R(2.6, 4)]); };
    for (let d = 40; d < 560; d += 15.5) { if (Math.abs(d - 127) < 20) continue; addB(104 + R(-1, 1), d, R(8.5, 11), -Math.PI / 2); addB(130 + R(-3, 3), d + 5, R(10, 14), -Math.PI / 2); if (!mobile) addB(162 + R(-4, 4), d, R(12, 17), -Math.PI / 2); }
    for (let x = -330; x < 330; x += 25) addB(x + R(-6, 6), 760 + R(0, 50), R(18, 30), 0);
    for (const n in put) this.inst(n, put[n]); this.inst('water-tower', [[-150, 1.9, 250, 14, 0]]); this.inst('chimney-large', [[-205, 1.9, 360, 18, 0], [-225, 1.9, 372, 18, 0]]);
    const wt = this.models['boat-fishing-small']; this.inst('boat-fishing-small', [[69, 0, 210, 2.6, 0.1], [69, 0, 252, 2.4, 3.2]]); this.inst('boat-house-c', [[68, 0, 170, 2.3, 0]]); this.inst('boat-sail-b', [[70, 0, 290, 2.6, 0]]); this.inst('boat-speed-c', [[70, 0, 190, 2.2, 3.1]]);
    this.buoys = [[-23, 58, 'buoy'], [23, 78, 'buoy-flag'], [-23, 172, 'buoy'], [23, 200, 'buoy-flag']].map(([x, d, n]) => { const o = this.fit(n, { s: 2 }); o.position.copy(V3(x, -0.4, d)); this.s.add(o); return { o, x, d }; });
    this.makeBattleship();
    // riverwalk lamps
    this.lamps = []; const lb = new Batch(), dk = mat('dark', { color: '#26303a', roughness: 0.6, metalness: 0.3 }); for (let d = 34; d < 420; d += 22) { lb.cyl(dk, 75.4, 2.5, 8.2, d, 0.14); lb.box(dk, 74.9, 75.9, 8.1, 8.9, d - 0.5, d + 0.5); this.lamps.push([75.4, 8.3, d]); } this.s.add(lb.build(false, false));
    // billboard
    const bb = new THREE.Group(), fb = new Batch(); fb.cyl(dk, -7, -16, 0, 0, 0.45); fb.cyl(dk, 7, -16, 0, 0, 0.45); fb.box(dk, -12.6, 12.6, -0.5, 11.5, -0.4, 0.2); bb.add(fb.build());
    const face = new THREE.Mesh(new THREE.PlaneGeometry(24.4, 11), new THREE.MeshStandardMaterial({ map: this.billboardTex(), roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.12 })); face.material.emissiveMap = face.material.map; this.bbm = face.material; face.position.set(0, 5.5, 0.5); bb.add(face); bb.position.copy(V3(-92, 19, 146)); bb.rotation.y = 0.7; this.s.add(bb); this.bb = bb;
  },
  billboardTex() { const c = document.createElement('canvas'); c.width = 1024; c.height = 460; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 460); l.addColorStop(0, '#12305a'); l.addColorStop(1, '#071a36'); g.fillStyle = l; g.fillRect(0, 0, 1024, 460); g.strokeStyle = '#d9b25e'; g.lineWidth = 10; g.strokeRect(18, 18, 988, 424); g.textAlign = 'center'; g.fillStyle = '#f3dca0'; g.font = '700 118px Georgia, serif'; g.fillText('VONDERAU LAW', 512, 178, 930); g.fillStyle = '#fff'; g.font = '900 66px Nunito, Arial, sans-serif'; g.fillText('DEBT RELIEF · FRESH START', 512, 276, 900); g.fillStyle = '#ffce6b'; g.font = '700 48px Nunito, Arial, sans-serif'; g.fillText('Stuck in traffic? We get people moving again.', 512, 366, 920); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; },
  makeBattleship() {
    const b = new Batch(), g1 = mat('navy', { color: '#7f8d99', roughness: 0.7 }), g2 = mat('navy2', { color: '#5f6d7a', roughness: 0.7 }), dk = mat('deck', { color: '#8a7a62' });
    const hull = new THREE.Shape(); hull.moveTo(-6, -52); hull.lineTo(6, -52); hull.quadraticCurveTo(9.5, -10, 8.5, 20); hull.quadraticCurveTo(6, 46, 0, 62); hull.quadraticCurveTo(-6, 46, -8.5, 20); hull.quadraticCurveTo(-9.5, -10, -6, -52);
    const hg = new THREE.ExtrudeGeometry(hull, { depth: 7.5, bevelEnabled: false, curveSegments: 10 }); hg.rotateX(-Math.PI / 2); hg.translate(0, -1, 0); b.add(g1, hg);
    b.box(dk, -6.5, 6.5, 6.45, 6.7, -40, 38); b.box(g1, -5, 5, 6.6, 12, -14, 12); b.box(g2, -4, 4, 12, 17, -8, 8); b.box(g1, -3, 3, 17, 25, 0, 6); b.box(g2, -3.6, 3.6, 25, 27, -0.6, 6.6); b.cyl(g1, 0, 12, 24, -5, 2.4, 2); b.cyl(g2, 0, 27, 38, 3, 0.35, 0.15);
    for (const [d, e] of [[24, 7], [33, 7], [-24, 7]]) { const up = d === 24 ? 2.6 : 0, s = d > 0 ? 1 : -1; b.box(g2, -3.8, 3.8, e + up, e + up + 3, d - 3.4, d + 3.4); b.cyl(g1, 0, 6.5, e + up, d, 3); for (const x of [-2, 0, 2]) b.beam(g2, V3(x, e + up + 1.8, d + s * 3), V3(x, e + up + 3.4, d + s * 14), 0.6); }
    const g = b.build(); g.position.copy(V3(-62, 0, 262)); this.s.add(g); this.bship = g;
  },
  /* ---- the bridge ---- */
  makeBridge(d, i) {
    const o = new THREE.Group(), sg = [-1, 1], dn = d - ROAD_HW, df = d + ROAD_HW;
    const steel = mat('steel', { color: '#5fb3a4', roughness: 0.55, metalness: 0.25 }), steel2 = mat('steel2', { color: '#3f8a80', roughness: 0.6, metalness: 0.25 }), road = mat('road', { color: '#3f4348', roughness: 0.95 }), line = mat('line', { color: '#f3c94b', roughness: 0.8 }), white = mat('wline', { color: '#eef0ee', roughness: 0.8 }), conc = mat('conc', { color: '#b8b1a2', roughness: 0.95 }), rail = mat('rail', { color: '#d5dad8', roughness: 0.6, metalness: 0.2 }), dk = mat('dark', {}), cw = mat('cw', { color: '#8c8c86', roughness: 0.95 });
    const b = new Batch(), inner = SPAN_HALF, outer = SPAN_HALF + TOWER_W;
    for (const s of sg) {
      const X = x => s * x;
      b.box(road, X(inner + 0.15), X(420), DECK - 0.9, DECK, dn + 0.5, df - 0.5); b.box(steel2, X(inner + 0.15), X(420), DECK - 1.8, DECK - 0.9, dn + 0.2, df - 0.2);
      b.box(conc, X(inner + 0.15), X(420), DECK - 0.6, DECK + 0.35, dn, dn + 0.6); b.box(conc, X(inner + 0.15), X(420), DECK - 0.6, DECK + 0.35, df - 0.6, df);
      for (let x = outer + 1; x < 240; x += 5) { b.box(line, X(x), X(x + 2.6), DECK, DECK + 0.03, d - 0.12, d + 0.12); for (const dd of [dn + 0.3, df - 0.3]) b.cyl(rail, X(x), DECK + 0.3, DECK + 1.35, dd, 0.09, 0.09, 6); }
      for (const dd of [dn + 0.3, df - 0.3]) for (const e of [DECK + 0.85, DECK + 1.35]) b.box(rail, X(outer), X(240), e - 0.05, e + 0.05, dd - 0.06, dd + 0.06);
      b.box(white, X(GATE_X + 2.2), X(GATE_X + 2.9), DECK, DECK + 0.03, s < 0 ? d + 0.2 : dn + 0.7, s < 0 ? df - 0.7 : d - 0.2);
      for (const x of [44, 66, 92, 120, 150, 185, 220]) { b.cyl(conc, X(x), -4, DECK - 2.6, dn + 2, 1.05); b.cyl(conc, X(x), -4, DECK - 2.6, df - 2, 1.05); b.box(conc, X(x - 1.3), X(x + 1.3), DECK - 2.9, DECK - 1.8, dn + 0.4, df - 0.4); if (x < 80) b.box(conc, X(x - 2), X(x + 2), -4, 1, dn - 0.5, df + 0.5); }
      // approach truss on the water side
      const x0 = outer + 1, x1 = 74, h = 6.2, n = 8, st = (x1 - x0) / n; for (const dd of [df - 0.05]) { b.beam(steel, V3(X(x0 + st), DECK + h, dd), V3(X(x1 - st), DECK + h, dd), 0.5); for (let k = 0; k < n; k++) { const a = x0 + k * st; if (k > 0) b.beam(steel, V3(X(a), DECK, dd), V3(X(a), DECK + h, dd), 0.32); b.beam(steel, V3(X(a), k % 2 ? DECK + h : DECK, dd), V3(X(a + st), k % 2 ? DECK : DECK + h, dd), 0.4); } b.beam(steel, V3(X(x0), DECK + 0.1, dd), V3(X(x1), DECK + 0.1, dd), 0.5); }
      // tower: 4 legs, bracing, machinery house
      b.box(conc, X(inner - 1.4), X(outer + 1.4), -4, 3.4, dn - 2.2, df + 2.2); b.box(conc, X(inner - 0.6), X(outer + 0.6), 3.4, 5.4, dn - 1.4, df + 1.4);
      for (const x of [inner + 0.5, outer - 0.5]) for (const dd of [dn - 0.5, df + 0.5]) b.box(steel, X(x - 0.55), X(x + 0.55), 5.4, TOWER_TOP, dd - 0.55, dd + 0.55);
      for (let e = DECK + 8; e < TOWER_TOP - 1; e += 7.6) { const e1 = Math.min(TOWER_TOP, e + 7.6);
        for (const dd of [dn - 0.5, df + 0.5]) { b.beam(steel2, V3(X(inner + 0.5), e, dd), V3(X(outer - 0.5), e1, dd), 0.3); b.beam(steel2, V3(X(outer - 0.5), e, dd), V3(X(inner + 0.5), e1, dd), 0.3); b.beam(steel, V3(X(inner + 0.5), e, dd), V3(X(outer - 0.5), e, dd), 0.45); }
        b.beam(steel2, V3(X(outer - 0.5), e, dn - 0.5), V3(X(outer - 0.5), e1, df + 0.5), 0.3); b.beam(steel2, V3(X(outer - 0.5), e, df + 0.5), V3(X(outer - 0.5), e1, dn - 0.5), 0.3); b.beam(steel, V3(X(outer - 0.5), e, dn - 0.5), V3(X(outer - 0.5), e, df + 0.5), 0.45); }
      b.box(steel, X(inner - 0.8), X(outer + 0.8), TOWER_TOP, TOWER_TOP + 0.9, dn - 1.3, df + 1.3); b.box(steel2, X(inner + 0.2), X(outer - 0.2), TOWER_TOP + 0.9, TOWER_TOP + 4, dn + 1.6, df - 1.6); b.box(conc, X(inner - 0.1), X(outer + 0.1), TOWER_TOP + 4, TOWER_TOP + 4.5, dn + 1.2, df - 1.2);
      for (const dd of [dn + 0.6, df - 0.6]) { const g = new THREE.CylinderGeometry(1.9, 1.9, 0.6, 22); g.rotateX(Math.PI / 2); g.translate(X((inner + outer) / 2), TOWER_TOP + 2.2, -dd); b.add(dk, g); }
      // signal mast
      b.cyl(dk, X(GATE_X + 1), DECK, DECK + 6.2, s < 0 ? df + 0.2 : dn - 0.2, 0.14); b.box(dk, X(GATE_X + 0.55), X(GATE_X + 1.45), DECK + 4, DECK + 6.4, (s < 0 ? df + 0.2 : dn - 0.2) - 0.35, (s < 0 ? df + 0.2 : dn - 0.2) + 0.35);
    }
    o.add(b.build());
    // lift span
    const S = new Batch(), h = 7.4, n = 6, st = (inner * 2 - 0.6) / n, L = -inner + 0.3; S.box(road, L, -L, -0.7, 0, dn + 0.7, df - 0.7); S.box(steel2, L, -L, -1.75, -0.7, dn + 0.3, df - 0.3); for (let x = L + 1; x < -L - 2; x += 5) S.box(line, x, x + 2.6, 0, 0.03, d - 0.12, d + 0.12);
    for (const dd of [dn + 0.15, df - 0.15]) { S.beam(steel, V3(L, 0, dd), V3(-L, 0, dd), 0.6); S.beam(steel, V3(L + st, h, dd), V3(-L - st, h, dd), 0.6); for (let k = 0; k < n; k++) { const a = L + k * st; if (k) S.beam(steel, V3(a, 0, dd), V3(a, h, dd), 0.34); S.beam(steel, V3(a, k % 2 ? h : 0, dd), V3(a + st, k % 2 ? 0 : h, dd), 0.44); } }
    for (let k = 1; k < n; k++) { const a = L + k * st; S.beam(steel2, V3(a, h, dn + 0.15), V3(a, h, df - 0.15), 0.32); }
    for (let k = 1; k < n - 1; k++) { const a = L + k * st; S.beam(steel2, V3(a, h, dn + 0.15), V3(a + st, h, df - 0.15), 0.2); }
    for (const dd of [dn + 0.15]) S.box(mat('red', { color: '#d5402f', roughness: 0.6 }), L, -L, -1.95, -1.7, dd - 0.45, dd);
    const span = S.build(); o.add(span);
    const cws = sg.map(s => { const k = new Batch(); k.box(cw, s * (inner + 1.2), s * (outer - 1.2), 0, 6, dn + 0.7, df - 0.7); k.box(line, s * (inner + 1.15), s * (outer - 1.15), 2.4, 3.2, dn + 0.65, dn + 0.7); const m = k.build(); o.add(m); return m; });
    const cg = new THREE.CylinderGeometry(0.12, 0.12, 1, 6); cg.translate(0, -0.5, 0); const cables = []; for (const s of sg) for (const dd of [dn + 0.6, df - 0.6]) { const a = new THREE.Mesh(cg, dk), c = new THREE.Mesh(cg, dk); a.position.copy(V3(s * (inner - 0.1), TOWER_TOP + 2, dd)); c.position.copy(V3(s * (inner + TOWER_W / 2), TOWER_TOP + 2, dd)); o.add(a, c); cables.push([a, c]); }
    // gates
    const gates = sg.map(s => { const g = new THREE.Group(), stripes = document.createElement('canvas'); stripes.width = 128; stripes.height = 8; const x = stripes.getContext('2d'); for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#fff' : '#e23b2c'; x.fillRect(k * 16, 0, 16, 8); } const t = new THREE.CanvasTexture(stripes); t.colorSpace = THREE.SRGBColorSpace; const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 9.4), new THREE.MeshStandardMaterial({ map: t })); t.rotation = Math.PI / 2; arm.position.z = 4.7 * (s < 0 ? 1 : -1); arm.castShadow = true; g.add(arm); g.position.copy(V3(s * GATE_X, DECK + 1.5, s < 0 ? df + 0.2 : dn - 0.2)); o.add(g); const p = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), dk); p.position.copy(V3(s * GATE_X, DECK + 0.9, s < 0 ? df + 0.2 : dn - 0.2)); o.add(p); return { g, s }; });
    // height gauges on the near legs
    const gs = []; for (const s of sg) { const x = s * (inner + 0.5), z = dn - 1.12, bg = new THREE.Mesh(new THREE.BoxGeometry(0.9, LIFT + 1.4, 0.12), new THREE.MeshBasicMaterial({ color: '#0b1016', fog: false })); bg.position.copy(V3(x, SPAN_BOT + LIFT / 2, z)); const fill = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1, 0.16), new THREE.MeshBasicMaterial({ color: '#ffb347', fog: false })); const mark = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 0.3), new THREE.MeshBasicMaterial({ color: '#fff', fog: false })); fill.position.copy(V3(x, 0, z - 0.06)); mark.position.copy(V3(x, 0, z - 0.12)); o.add(bg, fill, mark); gs.push({ fill, mark }); }
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(inner * 2, 0.55), new THREE.MeshBasicMaterial({ color: '#ffcc55', transparent: true, opacity: 0.6, depthWrite: false, fog: false, side: THREE.DoubleSide })); o.add(bar); bar.renderOrder = 4;
    // control cabin + operator
    const cab = new Batch(), wall = mat('wall', { color: '#f0e6cf', roughness: 0.8 }), roof = mat('roof', { color: '#b8452f', roughness: 0.7 }), glass = mat('glass', { color: '#8fc6dd', roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.35 }); const cx0 = outer + 0.2, cx1 = outer + 10, ce = DECK + 7, cd0 = dn - 6.5, cd1 = dn + 0.4;
    cab.box(steel2, cx0 - 4, cx1 + 1.4, ce - 0.7, ce, cd0 - 2, cd1); cab.box(wall, cx0 + 4.2, cx1, ce, ce + 6, cd0 + 2.4, cd1); cab.box(roof, cx0 + 3.4, cx1 + 0.8, ce + 6, ce + 6.8, cd0 + 1.5, cd1 + 0.6); cab.box(roof, cx0 + 4.4, cx1 - 0.4, ce + 6.8, ce + 7.4, cd0 + 2.6, cd1 - 0.5); cab.box(mat('winlit', { color: '#ffe2a0', emissive: '#ffb84d', emissiveIntensity: 0.25 }), cx0 + 5, cx1 - 0.8, ce + 2.3, ce + 5, cd0 + 2.32, cd0 + 2.45); cab.box(M3.winlit, cx1 - 0.05, cx1 + 0.08, ce + 2.3, ce + 5, cd0 + 3.2, cd1 - 1);
    for (const x of [cx0 - 3.8, cx0 + 0.2, cx0 + 4.4, cx1 + 1.2]) cab.cyl(rail, x, ce, ce + 1.7, cd0 - 1.8, 0.08, 0.08, 6); cab.box(rail, cx0 - 3.8, cx1 + 1.2, ce + 1.6, ce + 1.75, cd0 - 1.88, cd0 - 1.72); cab.box(rail, cx0 - 3.8, cx1 + 1.2, ce + 0.8, ce + 0.92, cd0 - 1.85, cd0 - 1.75); cab.beam(steel, V3(cx0 + 6, ce - 0.7, cd0), V3(cx0 + 2, DECK, dn), 0.5); cab.beam(steel, V3(cx1, ce - 0.7, cd0), V3(cx0 + 5, DECK, dn), 0.5);
    o.add(cab.build()); const opPos = V3(cx0 + 0.8, ce, cd0 - 0.4);
    // flag
    const fc = document.createElement('canvas'); fc.width = 190; fc.height = 100; const f = fc.getContext('2d'); for (let k = 0; k < 13; k++) { f.fillStyle = k % 2 ? '#fff' : '#b22234'; f.fillRect(0, k * 100 / 13, 190, 8); } f.fillStyle = '#3c3b6e'; f.fillRect(0, 0, 76, 54); f.fillStyle = '#fff'; for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) f.fillRect(6 + k * 12, 6 + r * 10, 3, 3); const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; const flag = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.7, 14, 1), new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: 0.9 })); flag.geometry.translate(3.5, 0, 0); flag.position.copy(V3((inner + outer) / 2, TOWER_TOP + 11.2, d)); if (i === 0) { o.add(flag); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 9), rail); pole.position.copy(V3((inner + outer) / 2, TOWER_TOP + 8.8, d)); o.add(pole); }
    this.s.add(o); return { o, span, cws, cables, gates, gs, bar, opPos, flag, d, op: null, opId: null };
  },
  /* ---- operator figure ---- */
  makeOp(id) {
    const c = CHARS[id].fig, g = new THREE.Group(), std = col => new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }), add = (geo, col, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, std(col)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; }, S = new THREE.SphereGeometry(1, 18, 14), Cy = new THREE.CapsuleGeometry(1, 1, 5, 12);
    if (id === 'patches') { add(S, '#f1efe9', 0, 1.5, 0, 0.95, 1.05, 1.1); add(S, '#f1efe9', 0, 3, 0.45, 0.9, 0.85, 0.9); add(S, '#6b5a4c', 0.42, 3.25, 0.75, 0.5, 0.5, 0.5); add(S, '#f7f4ee', 0, 2.75, 1.25, 0.42, 0.36, 0.5); add(S, '#1b1b1b', 0, 2.9, 1.72, 0.16, 0.13, 0.12); for (const s of [-1, 1]) { add(S, '#6b5a4c', s * 0.85, 3.2, 0.3, 0.26, 0.62, 0.4); add(S, '#151515', s * 0.34, 3.2, 1.22, 0.11, 0.14, 0.1); add(Cy, '#f1efe9', s * 0.5, 0.6, 0.7, 0.26, 0.42, 0.26); } add(new THREE.CylinderGeometry(0.9, 0.8, 0.35, 18), '#fff', 0, 3.95, 0.35); add(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 18), '#16325c', 0, 3.74, 0.42); add(new THREE.TorusGeometry(0.72, 0.13, 8, 18), '#d8352b', 0, 2.3, 0.3).rotation.x = 1.3; g.arm = new THREE.Group(); const a = new THREE.Mesh(Cy, std('#f1efe9')); a.scale.set(0.24, 0.42, 0.24); a.position.y = 0.5; g.arm.add(a); g.arm.position.set(-0.75, 1.7, 0.6); g.add(g.arm); }
    else { const w = c.wide || 1; for (const s of [-1, 1]) { add(Cy, c.pants, s * 0.38 * w, 0.8, 0, 0.36, 0.55, 0.36); add(S, '#2b2b2b', s * 0.38 * w, 0.15, 0.15, 0.36, 0.2, 0.52); } add(Cy, c.shirt, 0, 2.15, 0, 0.82 * w, 0.62, 0.6 * w); if (c.apron) add(S, '#fff', 0, 2.0, 0.42 * w, 0.62 * w, 0.85, 0.35); add(S, c.skin, 0, 3.95, 0, 0.82, 0.92, 0.8); for (const s of [-1, 1]) { add(S, '#1a1a1a', s * 0.28, 4.02, 0.72, 0.09, 0.13, 0.08); add(S, c.skin, s * 0.82, 3.92, 0, 0.14, 0.2, 0.14); } add(S, c.skin, 0, 3.82, 0.82, 0.13, 0.13, 0.14);
      if (c.hair === 'short') { add(S, c.hc, 0, 4.3, -0.12, 0.88, 0.7, 0.84); } else if (c.hair === 'long') { add(S, c.hc, 0, 4.3, -0.14, 0.94, 0.78, 0.86); add(S, c.hc, 0, 3.55, -0.42, 0.98, 0.98, 0.52); } else if (c.hair === 'curl') { for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; add(S, c.hc, Math.cos(a) * 0.72, 4.35 + Math.sin(k * 2) * 0.12, Math.sin(a) * 0.6 - 0.2, 0.36, 0.36, 0.36); } add(S, c.hc, 0, 4.62, -0.1, 0.72, 0.42, 0.7); add(new THREE.TorusGeometry(0.24, 0.09, 8, 14), '#333', -0.28, 4.5, 0.66); add(new THREE.TorusGeometry(0.24, 0.09, 8, 14), '#333', 0.28, 4.5, 0.66); } else if (c.hair === 'chef') { add(new THREE.CylinderGeometry(0.74, 0.7, 0.7, 18), '#fff', 0, 4.85, 0); add(S, '#fff', 0, 5.35, 0, 0.98, 0.5, 0.98); } if (c.beard) add(S, c.hc, 0, 3.55, 0.3, 0.68, 0.46, 0.6);
      const mk = s => { const a = new THREE.Group(), m = new THREE.Mesh(Cy, std(c.shirt)), h = new THREE.Mesh(S, std(c.skin)); m.scale.set(0.24, 0.5, 0.24); m.position.y = -0.55; h.scale.setScalar(0.26); h.position.y = -1.35; a.add(m, h); a.position.set(s * 0.95 * w, 2.85, 0); g.add(a); return a; }; g.arm2 = mk(1); g.arm2.rotation.z = 0.22; g.arm = mk(-1); }
    g.scale.setScalar(id === 'patches' ? 1.15 : 1.12); g.rotation.y = 0.55; return g;
  },
  /* ---- ships ---- */
  makeShip(s) {
    const g = new THREE.Group(), top = shipTop(s.req), b = new Batch(), dk = mat('dark', {}), rd = mat('red', {}), wh = mat('white', { color: '#f6f4ee', roughness: 0.6 }); g.userData.mast = null;
    const mast = (z, e0, e1, m = wh, r = 0.16) => { b.cyl(m, 0, e0, e1, -z, r * 1.6, r); g.userData.mast = [z, e1]; };
    if (s.type === 'kayak') g.add(this.fit('boat-row-small', { len: 4.6 }));
    else if (s.type === 'runabout') g.add(this.fit(['boat-speed-a', 'boat-speed-c', 'boat-speed-e', 'boat-speed-h', 'boat-fan'][s.id % 5], { len: 8.5 }));
    else if (s.type === 'sail') { g.add(this.fit(s.id % 2 ? 'boat-sail-a' : 'boat-sail-b', { top })); g.userData.mast = [0.6, top]; }
    else if (s.type === 'tug') { const t = this.fit(s.id % 2 ? 'boat-tow-a' : 'boat-tow-b', { len: 16, beam: 7.2, h: 10 }); t.position.z = -10; g.add(t); const br = mat('barge', { color: '#a5552e', roughness: 0.9 }), ye = mat('crane', { color: '#f2b52a', roughness: 0.6 }); b.box(br, -4.4, 4.4, -0.5, 2.4, 2, -18); b.box(dk, -4.6, 4.6, 1.7, 2.1, 2.2, -18.2); b.box(ye, -2, 2, 2.4, 6.2, -5, -10); b.box(mat('glass2', { color: '#9fd4ea', roughness: 0.2 }), -1.5, 1.5, 4.4, 5.9, -9.98, -10.06); const A = new THREE.Vector3(0, 5, 9.5), T = new THREE.Vector3(0, top - 0.2, 14.5); for (const [x, y] of [[-.6, 0], [.6, 0], [0, .9]]) b.beam(ye, A.clone().add(new THREE.Vector3(x, y, 0)), T.clone().add(new THREE.Vector3(x * .4, y * .2 - .2, 0)), 0.24); for (let k = 0; k < 9; k++) { const p = A.clone().lerp(T, k / 9), q = A.clone().lerp(T, (k + 1) / 9); b.beam(ye, p.clone().add(new THREE.Vector3(-.5, 0, 0)), q.clone().add(new THREE.Vector3(.5, 0, 0)), 0.14); } b.beam(dk, T, T.clone().add(new THREE.Vector3(0, -12, 0.2)), 0.08); b.box(rd, -.6, .6, top - 13.6, top - 12.2, -14, -15.4); const pile = this.fit('cargo-pile-a', { len: 7, beam: 7 }); pile.position.set(0, 2.3, -3); g.add(pile); g.userData.mast = [14.5, top]; }
    else if (s.type === 'cargo' || s.type === 'runaway') { g.add(this.fit(s.type === 'runaway' || s.id % 2 ? 'ship-cargo-b' : 'ship-cargo-a', { len: s.len, beam: s.beam + 1, h: 17 })); mast(9, 12, top, wh, 0.35); b.box(wh, -2.4, 2.4, top - 6, top - 5.5, -8.6, -9.4); b.box(wh, -1.5, 1.5, top - 9, top - 8.5, -8.6, -9.4); const cs = ['cargo-container-a', 'cargo-container-b', 'cargo-container-c']; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) for (let l = 0; l < (r === 0 ? 1 : 2); l++) { const k = this.fit(cs[(s.id + r + c * 2 + l) % 3], { len: 7, beam: 4.2, h: 3 }); k.position.set(c ? 2.4 : -2.4, 12 + l * 3, -5 - r * 6.2); g.add(k); } if (s.type === 'runaway') g.userData.alarm = true; }
    else if (s.type === 'cruise') { const l = this.fit('ship-ocean-liner-small', { len: s.len, beam: s.beam + 1.4, h: top }); l.rotation.y = Math.PI; g.add(l); g.userData.mast = [18, top]; }
    else if (s.type === 'pirate') { g.add(this.fit('ship-large', { len: s.len, top, h: top, beam: 13 })); g.userData.mast = [0, top]; }
    else if (s.type === 'ghost') { const o = this.fit('ship-small-ghost', { len: s.len, h: top, beam: 14 }); const gm = new THREE.MeshStandardMaterial({ color: '#7dffc0', emissive: '#1fae74', emissiveIntensity: 1.1, transparent: true, opacity: 0.62, roughness: 1, depthWrite: true }); o.traverse(k => { if (k.isMesh) { k.material = gm; k.castShadow = false; } }); g.userData.ghost = gm; g.add(o); }
    else if (s.type === 'duck') { const Y = mat('duck', { color: '#ffd21f', roughness: 0.35 }), O = mat('beak', { color: '#ff8a1f', roughness: 0.4 }), S = new THREE.SphereGeometry(1, 28, 20), hd = new THREE.Group(), a = (m, x, y, z, sx, sy, sz, rx = 0) => { const k = new THREE.Mesh(S, m), top = y > 11; k.position.set(x, y, top ? z - 2.6 : z); k.scale.set(sx, sy, sz); k.rotation.x = rx; k.castShadow = true; (top ? hd : g).add(k); }; hd.position.z = 2.6; hd.rotation.y = s.dir > 0 ? -2.35 : 0.5; g.add(hd); g.userData.head = hd; g.userData.hr = hd.rotation.y; const hy = top - 5.2; a(Y, 0, 4.6, -1, 6.4, 6, 7.6); a(Y, 0, 9.4, 1.8, 4, 3.4, 4); a(Y, 0, 7.6, -6.6, 3, 2.6, 3.2, 0.7); a(Y, 0, hy, 2.6, 5, 5.2, 5); a(O, 0, hy - 0.9, 7.7, 2.6, 0.75, 1.9); a(O, 0, hy - 1.7, 7.3, 2.1, 0.6, 1.5); for (const q of [-1, 1]) { a(mat('eyew', { color: '#fff', roughness: 0.2 }), q * 2.1, hy + 1.2, 6.5, 1, 1.2, 0.7); a(mat('eyeb', { color: '#111', roughness: 0.1 }), q * 2.1, hy + 1.2, 7.08, 0.5, 0.65, 0.35); a(Y, q * 5.6, 5.4, -1.6, 1.4, 2.8, 4.2, 0.25); } const sp = this.fit('boat-speed-c', { len: 7 }); sp.position.z = 17; g.add(sp); b.beam(dk, new THREE.Vector3(0, 1.6, 13.6), new THREE.Vector3(0, 3, 6), 0.09); g.userData.mast = [2.6, top]; }
    if (b.g.size) g.add(b.build());
    if (!s.req) g.userData.mast = null;
    // wake
    const wk = new THREE.Mesh(this.wakeGeo || (this.wakeGeo = (() => { const q = new THREE.PlaneGeometry(1, 1, 1, 1); q.rotateX(-Math.PI / 2); return q; })()), new THREE.MeshBasicMaterial({ map: this.wakeTex(), transparent: true, depthWrite: false, opacity: 0.6 })); const wl = s.len * 1.5 + 14, ww = s.beam * 2.4 + 5; wk.scale.set(ww, 1, wl); wk.position.set(0, 0.16, s.len / 2 - wl / 2 + 2); wk.renderOrder = 2; g.add(wk); g.userData.wake = wk;
    this.s.add(g); return g;
  },
  wakeTex() { if (this._wt) return this._wt; const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); for (let i = 0; i < 900; i++) { const t = Math.random(), y = t * 256, w = 12 + t * 50, s = Math.random() < 0.5 ? -1 : 1, x = 64 + s * w * (0.8 + Math.random() * 0.25); g.fillStyle = `rgba(255,255,255,${(1 - t) * 0.5 * Math.random()})`; g.beginPath(); g.ellipse(x, y, 2 + Math.random() * 4, 1.5 + Math.random() * 3, 0, 0, 7); g.fill(); } for (let i = 0; i < 500; i++) { const t = 0.25 + Math.random() * 0.6; g.fillStyle = `rgba(255,255,255,${(1 - t) * 0.3 * Math.random()})`; g.beginPath(); g.ellipse(64 + (Math.random() - .5) * 40, t * 256, 3 + Math.random() * 5, 2, 0, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); return this._wt = t; },
  /* ---- weather bits ---- */
  makeRain() { const n = mobile ? 900 : 1800, p = new Float32Array(n * 6); this.rp = []; for (let i = 0; i < n; i++) this.rp.push([rand(-70, 70), rand(-10, 60), rand(5, 110), rand(0.8, 1.2)]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#bcd3e4', transparent: true, opacity: 0.32, fog: false })); this.rain.frustumCulled = false; this.s.add(this.rain); },
  makeGulls() { const m = new THREE.MeshStandardMaterial({ color: '#fdfdfa', side: THREE.DoubleSide, roughness: 0.8 }), bm = new THREE.MeshStandardMaterial({ color: '#e9ebea' }); const wing = s => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, .45, s * 1.5, .1, .2, 0, 0, -.45, s * 1.5, .1, .2, s * 2.8, 0, -.45, 0, 0, -.45]), 3)); g.computeVertexNormals(); return new THREE.Mesh(g, m); }; this.gulls = Array.from({ length: 9 }, (_, i) => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), bm); b.scale.set(0.7, 0.7, 2); const l = wing(-1), r = wing(1); g.add(b, l, r); g.scale.setScalar(1.15); this.s.add(g); return { g, l, r, a: i * 0.9, R: 22 + i * 7, e: 24 + (i * 7) % 26, v: 0.16 + 0.05 * (i % 3), cx: rand(-40, 20), cd: rand(95, 170), ph: i }; }); },
  makeDebris() { this.debris = ['box', 'cone', 'grass_leafsLarge', 'box', 'grass_large', 'buoy-flag'].map((n, i) => { const o = this.fit(n, { s: n[0] === 'g' ? 5 : 2.4 }); o.visible = false; this.s.add(o); return { o, x: rand(-140, 140), e: rand(12, 40), d: rand(80, 150), v: rand(38, 60), r: rand(2, 5) }; }); },
  /* ---- palette ---- */
  setPal(k) { if (this.pk === k) return; const first = !this.pk; this.pk = k; const p = PAL[k]; this.p = p; const u = this.skyM.uniforms; u.top.value.set(p.top); u.hor.value.set(p.hor); u.mid.value.set(p.mid); u.sc.value.set(p.sun); u.sd.value.set(...p.sd).normalize(); u.night.value = p.night; u.cloud.value = p.cloud; u.ss.value = p.sunSize;
    this.s.fog.color.set(p.fog); this.s.fog.near = p.fn; this.s.fog.far = p.ff; this.sun.color.set(p.sun); this.hemi.color.set(p.sky); this.hemi.groundColor.set(p.gnd); this.r.toneMappingExposure = p.exp;
    const sd = new THREE.Vector3(...p.sd).normalize(); const ld = new THREE.Vector3(sd.x < 0 ? -0.35 : 0.62, 0.62 + sd.y * 0.25, 0.72).normalize(); this.sun.position.copy(this.sun.target.position).addScaledVector(ld, 260);
    const w = this.water.material.uniforms; w.sunDirection.value.copy(sd); w.sunColor.value.set(p.sun).multiplyScalar(p.sunSize ? 0.8 : 0.1); w.waterColor.value.set(p.water).multiplyScalar(1.5); w.distortionScale.value = k === 'storm' ? 7 : 2.2;
    if (M3.winlit) M3.winlit.emissiveIntensity = 0.2 + p.night * 1.6; if (this.bbm) this.bbm.emissiveIntensity = 0.1 + p.night * 0.55; },
  /* ---- frame ---- */
  resize() { if (!this.r) return; const w = innerWidth, h = innerHeight; this.lowq = this.q === 'low' || (this.q === 'auto' && this.slow); const dpr = Math.min(devicePixelRatio || 1, this.lowq ? 1 : mobile ? 1.6 : 1.75); this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.ptScale = h * dpr * 1.25; this.r.shadowMap.enabled = true; },
  project(x, e, d) { const v = this._v || (this._v = new THREE.Vector3()); v.set(x, e, -d).project(this.cam); return { X: (v.x * 0.5 + 0.5) * innerWidth, Y: (-v.y * 0.5 + 0.5) * innerHeight, ok: v.z < 1 && v.z > -1 }; },
  frame(dt) {
    const t = G.time; this.setPal(G.pal); this.skyM.uniforms.t.value = t; const st = G.pal === 'storm' ? 1 : 0; this.wave += (st - this.wave) * Math.min(1, dt * 0.7);
    this.flash = Math.max(0, this.flash - dt * 3.2); const fl = this.flash * (0.6 + 0.4 * Math.sin(t * 70)); this.skyM.uniforms.fl.value = fl; this.hemi.intensity = this.p.hi + fl * 3.2; this.sun.intensity = this.p.si;
    this.water.material.uniforms.time.value += dt * (0.55 + this.wave * 1.1);
    this.lights.reset(); this.smoke.reset(); const nl = this.p.night, blink = Math.sin(t * 9) > 0;
    // bridges
    this.spans3.forEach((B, i) => { const sp = G.spans[i]; B.o.visible = !!sp; if (!sp) return; const dn = B.d - ROAD_HW, jolt = sp.jolt ? Math.sin(t * 60) * 0.12 : 0, up = sp.h * LIFT; B.span.position.y = DECK + up + jolt; B.span.rotation.z = sp.stuck > 0 ? 0.008 * Math.sin(t * 30) : 0;
      B.cws.forEach(c => c.position.y = TOWER_TOP - 9.5 - up); B.cables.forEach(([a, c]) => { a.scale.y = TOWER_TOP + 2 - (DECK + up + 7); c.scale.y = Math.max(0.1, 2 + 9.5 + up - 6); });
      B.gates.forEach(k => { k.g.rotation.x = (k.s < 0 ? -1 : 1) * (1 - easeIO(sp.gateA)) * 1.35; });
      const need = sp.nextReq || 0, ok = need > 0 && sp.h >= need - 0.004; B.gs.forEach(k => { const h = Math.max(0.01, up); k.fill.scale.y = h; k.fill.position.y = SPAN_BOT + h / 2; k.fill.material.color.set(ok ? '#4dff88' : '#ffb347'); k.mark.visible = need > 0; k.mark.position.y = SPAN_BOT + need * LIFT; k.mark.material.color.set(ok ? '#4dff88' : blink ? '#ffffff' : '#ff6a4a'); });
      B.bar.visible = need > 0 && G.state === 'play' && !G.intro; if (B.bar.visible) { B.bar.position.copy(V3(0, SPAN_BOT + need * LIFT, dn - 0.7)); B.bar.material.color.set(ok ? '#5dffa0' : '#ffcf5a'); B.bar.material.opacity = ok ? 0.5 : 0.42 + 0.25 * Math.sin(t * 5); }
      const id = twoSpan() ? (i ? G.char2 : G.char) : G.char; if (B.opId !== id) { if (B.op) B.o.remove(B.op); B.op = this.makeOp(id); B.op.position.copy(B.opPos); B.o.add(B.op); B.opId = id; } const wv = G.waveCd[i] > (G.upg.mega ? 2.8 : 6.2); if (B.op.arm) { B.op.arm.rotation.z = wv ? -2.7 + Math.sin(t * 13) * 0.35 : -0.2 - Math.max(0, sp.vel) * 1.2; } B.op.position.y = B.opPos.y + (wv ? Math.abs(Math.sin(t * 9)) * 0.35 : 0) + Math.sin(t * 2) * 0.03;
      if (i === 0) { const f = B.flag.geometry.attributes.position; for (let k = 0; k < f.count; k++) { const x = f.getX(k); f.setZ(k, Math.sin(x * 1.1 - t * (5 + st * 7)) * x * 0.09); } f.needsUpdate = true; B.flag.rotation.y = 0.4 + st * 0.3; }
      // lights on the structure
      const mv = sp.raiseReq || sp.h > 0; for (const s of [-1, 1]) { lit(s * (SPAN_HALF + 2.2), TOWER_TOP + 5.2, B.d, 7, 'red', (0.25 + nl * 0.6) * (Math.sin(t * 2.5) > 0 ? 1 : 0.25)); const gd = s < 0 ? B.d + ROAD_HW + 0.2 : dn - 0.2, gx = s * (GATE_X + 1); if (mv) { lit(gx, DECK + 5.9, gd - 0.5, 4.2, 'red', blink ? 1 : 0.1); lit(gx, DECK + 4.6, gd - 0.5, 4.2, 'red', blink ? 0.1 : 1); if (sp.gateA > 0.5) for (let k = 0; k < 3; k++) lit(s * GATE_X, DECK + 1.9, gd + (s < 0 ? -1 : 1) * (2 + k * 3), 1.8, 'red', blink === (k % 2 > 0) ? 1 : 0.25); } else lit(gx, DECK + 4.4, gd - 0.5, 4, 'green', 0.9); lit(s * 13, DECK + up - 2.2, dn, 3.6, ok || sp.h >= 0.99 ? 'green' : 'red', 0.55 + nl * 0.4); }
      if (nl > 0.25) { for (let x = -12; x <= 12; x += 6) lit(x, DECK + up + 7.8, dn, 3.2, 'warm', nl * 0.8); for (let e = 0; e < 5; e++) for (const s of [-1, 1]) lit(s * (SPAN_HALF + TOWER_W / 2), DECK + 10 + e * 7.6, dn - 1, 4.5, 'warm', nl * 0.32); for (let x = 32; x < 130; x += 16) for (const s of [-1, 1]) lit(s * x, DECK + 7, B.d + ROAD_HW, 5, 'warm', nl * 0.55); lit(B.opPos.x + 7, B.opPos.y + 3.6, dn - 5, 12, 'warm', nl * 0.45); } });
    this.syncCars(t, nl, blink); this.syncShips(dt, t, nl, blink); this.syncFx(dt, t, nl, st); this.camera(dt, t);
    this.sky.position.copy(this.cam.position); this.lights.flush(); this.smoke.flush(); this.r.render(this.s, this.cam);
  },
  syncCars(t, nl, blink) {
    const seen = new Set(); for (const L of G.lanes) { const sp = G.spans[L.span]; for (const c of L.cars) { seen.add(c); let m = this.live.get(c); if (!m) { const nm = c.model || (c.model = carModel(c)); const pool = this.carPool[nm] = this.carPool[nm] || []; m = pool.pop() || this.fit(nm, { s: c.type === 'truck' || c.type === 'ambulance' ? 2.3 : 1.98 }); m.userData.n = nm; m.visible = true; this.s.add(m); this.live.set(c, m); }
      const on = Math.abs(c.p) < SPAN_HALF, e = DECK + (on ? sp.h * LIFT : 0), x = c.p * L.dir, d = sp.d + L.dOff, as = c.aside > 0 ? Math.min(1, (4 - c.aside) * 2, c.aside * 2) : 0; const idle = c.v < 0.5 ? Math.sin(t * 22 + c.wob) * 0.02 : Math.sin(t * 14 + c.wob) * 0.03; const an = c.state === 'angry';
      m.position.set(x, e + idle + (an ? 0 : 0), -(d + L.dir * as * -1.3)); m.rotation.y = (L.dir > 0 ? Math.PI / 2 : -Math.PI / 2) + (an ? (1 - c.a) * Math.PI * (L.dir > 0 ? 1 : 1) : as * 0.12 * L.dir); m.rotation.x = c.brake && c.v > 2 ? 0.03 : 0; const k = an ? clamp(c.a * 1.6, 0.01, 1) : 1; m.scale.setScalar(k); if (c.bubble && c.v < 1) m.position.y += Math.abs(Math.sin(t * 8)) * 0.12;
      const hl = c.len * 0.5 + 0.4; if (nl > 0.2 || G.rain) { for (const s of [-0.75, 0.75]) { lit(x + L.dir * hl, e + 0.95, d + s, 2.6, 'white', 0.25 + nl * 0.75); lit(x - L.dir * hl, e + 1, d + s, c.brake ? 2.6 : 1.5, 'red', 0.35 + nl * 0.5); } if (nl > 0.4) lit(x + L.dir * (hl + 3.5), e + 0.4, d, 7, 'white', nl * 0.16); } else if (c.brake) for (const s of [-0.75, 0.75]) lit(x - L.dir * hl, e + 1, d + s, 1.7, 'red', 0.8);
      if (c.type === 'ambulance') { lit(x + 0.5, e + 4, d, 7, blink ? 'red' : 'blue', 1); lit(x - 1, e + 4, d, 7, blink ? 'blue' : 'red', 0.8); } } }
    for (const [c, m] of this.live) if (!seen.has(c)) { this.s.remove(m); m.scale.setScalar(1); m.rotation.set(0, 0, 0); this.carPool[m.userData.n].push(m); this.live.delete(c); }
  },
  syncShips(dt, t, nl, blink) {
    const seen = new Set(); for (const s of G.ships) { seen.add(s); let g = this.shipLive.get(s); if (!g) { g = this.makeShip(s); this.shipLive.set(s, g); }
      const big = clamp(s.len / 50, 0.15, 1), am = (0.22 + this.wave * 1.5) * (1 - big * 0.55), bob = Math.sin(s.bob * 1.3) * am; s.bobY = bob; g.position.set(s.x, bob - 0.15 + (s.type === 'ghost' ? 0.8 + Math.sin(t) * 0.5 : 0), -s.d); g.rotation.set(Math.sin(s.bob * 1.1 + 1) * 0.018 * (1 + this.wave * 2.6) * (1.3 - big), s.dir > 0 ? Math.PI : 0, Math.sin(s.bob * 0.9) * 0.03 * (1 + this.wave * 2) * (1.25 - big));
      const u = g.userData; u.wake.material.opacity = clamp(s.v / 4, 0, 1) * (0.55 + this.wave * 0.2) * (1 - nl * 0.45); u.wake.position.y = 0.16 - bob; const gone = s.dir > 0 ? clamp((s.d - 20 - s.len / 2) / 14, 0, 1) : clamp((s.d - 24) / 16, 0, 1); g.visible = s.d + s.len / 2 > 14;
      const R = s.dir > 0 ? 1 : -1, F = z => s.d + z * R; if (u.mast && !shipDone(s)) { const ok = G.spans.every(sp => s.passed[sp.i] || sp.h >= s.req - 0.004); lit(s.x, u.mast[1] + bob, F(u.mast[0]), 5 + (blink ? 1.5 : 0), ok ? 'green' : 'amber', 0.95); }
      if (nl > 0.25 && s.type !== 'ghost') { lit(s.x + s.beam / 2 * R, 2.5, F(s.len / 2 - 2), 4, 'green', nl); lit(s.x - s.beam / 2 * R, 2.5, F(s.len / 2 - 2), 4, 'red', nl); lit(s.x, 3, F(-s.len / 2), 4, 'white', nl); if (s.type === 'cruise') for (let k = 0; k < 26; k++) { const z = -s.len / 2 + 6 + (k % 13) * 4.2, q = k < 13 ? 7 : 11.5; lit(s.x + s.beam / 2 + 0.4, q, F(z), 2.4, 'warm', nl * 0.9); lit(s.x - s.beam / 2 - 0.4, q, F(z), 2.4, 'warm', nl * 0.9); } else if (s.len > 20) lit(s.x, 10, F(-s.len / 3), 16, 'warm', nl * 0.3); }
      if (s.type === 'ghost') { u.ghost.opacity = 0.5 + Math.sin(t * 2.2) * 0.14 - (s.fade || 0) * 0.5; lit(s.x, 14, s.d, 46, 'ghost', 0.32 * (1 - (s.fade || 0))); for (let k = 0; k < 4; k++) lit(s.x + Math.sin(t * 0.8 + k * 2) * 8, 6 + ((t * 2 + k * 6) % 24), s.d + Math.cos(t + k) * 10, 3, 'ghost', 0.5 * (1 - (s.fade || 0))); }
      if (u.head) u.head.rotation.y = u.hr + Math.sin(t * 0.9) * 0.3; if (u.alarm) { lit(s.x, 20, s.d, 26, 'red', blink ? 0.7 : 0.1); if (Math.random() < 0.5) G.fx.push({ k: 'smoke', x: s.x + rand(-2, 2), e: 17, d: F(9) + rand(-2, 2), vx: rand(-3, 0), ve: rand(3, 6), vd: 0, t: 0, life: rand(1.2, 2.4), r: rand(3, 6) }); }
      if ((s.type === 'tug' || s.type === 'cargo') && s.v > 0.5 && Math.random() < 0.12) G.fx.push({ k: 'smoke', x: s.x, e: s.type === 'tug' ? 10 : 17, d: F(s.type === 'tug' ? -12 : 12), vx: rand(-1, 1), ve: rand(2, 3.5), vd: 0, t: 0, life: rand(1.4, 2.6), r: rand(1.4, 2.6), pale: 1 }); }
    for (const [s, g] of this.shipLive) if (!seen.has(s)) { this.s.remove(g); g.userData.wake.material.dispose(); this.shipLive.delete(s); }
  },
  syncFx(dt, t, nl, st) {
    for (const f of G.fx) { const k = 1 - f.t / f.life; if (f.k === 'spark') lit(f.x, f.e, f.d, 1.8, [1, .7, .25], k); else if (f.k === 'fw') { const c = f.rgb || (f.rgb = hexToRgb(f.col).map(v => v / 255)); { const q = 0.35 + k * 0.65; lit(f.x, f.e, f.d, 7.5 * (0.45 + k * 0.7), [c[0] * q, c[1] * q, c[2] * q], k * 0.9); } } else if (f.k === 'smoke') { const q = f.pale ? 0.82 : 0.22; this.smoke.put(f.x, f.e, f.d, (f.r || 3) * (1.6 + 2.4 * (1 - k)), q, q, q, k * 0.42); } else if (f.k === 'splash') this.smoke.put(f.x, f.e, f.d, 1.8, .92, .97, 1, k * 0.8); else if (f.k === 'conf') { const c = f.rgb; this.smoke.put(f.x, f.e, f.d, 3.4, c[0], c[1], c[2], Math.min(1, k * 3)); } }
    if (nl > 0.3) { for (const w of this.win) lit(w[0], w[1], w[2], w[3], 'warm', nl * 0.95); for (const l of this.lamps) lit(l[0], l[1], l[2], 6, 'warm', nl * 0.8); }
    for (const b of this.buoys) { b.o.position.y = -0.5 + Math.sin(t * 1.4 + b.x) * (0.2 + this.wave); b.o.rotation.z = Math.sin(t * 1.1 + b.d) * (0.07 + this.wave * 0.2); if (nl > 0.2 && Math.sin(t * 2 + b.d) > 0.3) lit(b.x, 4, b.d, 6, b.x < 0 ? 'green' : 'red', nl); }
    this.rain.visible = !!G.rain; if (G.rain) { const p = this.rain.geometry.attributes.position, a = p.array, c = this.cam.position, w = st ? 26 : 5; this.rp.forEach((r, i) => { r[1] -= dt * 70 * r[3]; r[0] -= dt * w; if (r[1] < -30) { r[1] += 80; r[0] = rand(-70, 90); } const j = i * 6, x = c.x + r[0], y = c.y + r[1], z = c.z - r[2]; a[j] = x; a[j + 1] = y; a[j + 2] = z; a[j + 3] = x + w * 0.028; a[j + 4] = y + 2.2 * r[3]; a[j + 5] = z; }); p.needsUpdate = true; }
    for (const g of this.gulls) { g.a += g.v * dt; const vis = !st; g.g.visible = vis; let x = g.cx + Math.cos(g.a) * g.R, e = g.e + Math.sin(g.a * 2.3) * 3, d = g.cd + Math.sin(g.a) * g.R * 0.7, ry = Math.atan2(-Math.sin(g.a), -Math.cos(g.a) * 0.7) ; if (g === this.gulls[0] && G.gull) { const c = G.gull.c, L = c.lane, tx = c.p * L.dir, td = G.spans[L.span].d + L.dOff, k = G.gull.t, q = k < 0.9 ? k / 0.9 : Math.max(0, 1 - (k - 0.9) / 2.5); x = lerp(x, tx, q); e = lerp(e, DECK + 4, q); d = lerp(d, td, q); } g.g.position.set(x, e, -d); g.g.rotation.y = ry; const f = Math.sin(t * 7 + g.ph) * (Math.sin(t * 0.7 + g.ph) > -0.2 ? 0.55 : 0.1); g.l.rotation.z = -f; g.r.rotation.z = f; }
    for (const b of this.debris) { b.o.visible = !!st && G.state !== 'title'; if (!st) continue; b.x -= b.v * dt; if (b.x < -150) { b.x = 150; b.e = rand(12, 42); b.d = rand(75, 150); } b.o.position.set(b.x, b.e + Math.sin(t * 3 + b.r) * 4, -b.d); b.o.rotation.set(t * b.r, t * 1.7, t * b.r * 0.6); }
    if (st) for (let i = 0; i < 2; i++) if (Math.random() < 0.6) G.fx.push({ k: 'splash', x: rand(-60, 60), e: 0.4, d: rand(50, 180), vx: -9, ve: rand(4, 9), vd: 0, t: 0, life: rand(.4, .9) });
  },
  camera(dt, t) {
    const asp = innerWidth / innerHeight, T = this.camT, two = twoSpan(); let p, l, f = 42;
    if (G.state === 'title') { const a = t * 0.05; p = [Math.cos(a) * 74 + 6, 26 + Math.sin(a * 1.7) * 9, 120 - 82 + Math.sin(a) * 26]; l = [asp > 1.1 ? -20 : 0, 21, 120]; f = 46; }
    else if (G.intro) { const k = easeIO(clamp(G.introT / 14, 0, 1)), v = SH().fly || 0, A = [[-95, 12, 60], [40, 70, 20], [-30, 8, 40], [10, 14, 26], [-110, 40, 90], [70, 60, 200], [-60, 16, 50]][v % 7], Q = [[0, 20, 125], [0, 10, 130], [16, 22, 120], [-6, 16, 130], [-20, 10, 122], [-10, 18, 122], [4, 24, 124]][v % 7]; p = [lerp(A[0], 40, k), lerp(A[1], 30, k), lerp(A[2], 40, k)]; l = Q; f = 46; }
    else { p = [62, two ? 48 : 41, 30]; l = [-3, 13, 121]; const sp = G.spans[0]; if (sp) l[1] += sp.h * 3.5; }
    if (asp < 1.5) { const k = clamp((1.5 - asp) / 0.9, 0, 1); f = lerp(f, 66, k); if (G.state !== 'title' && !G.intro) { p[0] -= k * 14; p[2] -= k * 8; } }
    if (G.crashCam) { const s = G.crashCam.s; p = [s.x + 34, 24, s.d - 34]; l = [s.x, 16, s.d + 6]; f = 40; }
    if (G.finale) { const a = t * 0.12; p = [Math.cos(a) * 88, 34, 120 + Math.sin(a) * 88]; l = [0, 20, 120]; f = 44; }
    T.p.set(p[0], p[1], -p[2]); T.l.set(l[0], l[1], -l[2]); const s = this.snap ? 1 : 1 - Math.exp(-dt * (G.crashCam ? 4 : G.intro || G.state === 'title' ? 1.6 : 1.9)); this.snap = false; this.cp.lerp(T.p, s); this.cl.lerp(T.l, s); this.cf += (f - this.cf) * s;
    const c = this.cam; c.position.copy(this.cp); c.position.x += Math.sin(t * 0.4) * 0.35; c.position.y += Math.sin(t * 0.53) * 0.25; if (G.shake > 0) { c.position.x += (Math.random() - .5) * G.shake * 1.7; c.position.y += (Math.random() - .5) * G.shake * 1.7; } c.fov = this.cf; c.lookAt(this.cl); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
};
const easeIO = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function carModel(c) { if (c.type === 'ambulance') return 'ambulance'; if (c.type === 'truck') return pick(['delivery', 'garbage-truck', 'delivery']); if (c.type === 'pickup') return pick(['truck', 'truck-flat']); if (c.type === 'van') return pick(['van', 'suv-luxury']); return pick(['sedan', 'sedan-sports', 'hatchback-sports', 'suv', 'taxi', 'sedan', 'hatchback-sports', 'police']); }
