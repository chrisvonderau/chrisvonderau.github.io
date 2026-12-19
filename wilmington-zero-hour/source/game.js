//  Preferences
'use strict';
const options = {
  audio: ['Volume', [0.68, 0.32, 0, 1], ['70%', '30%', 'Off', '100%']],
  sens: ['Aim speed', [1, 1.3, 1.6, 0.6, 0.8], ['Normal', 'Fast', 'Very fast', 'Very slow', 'Slow']],
  motion: ['Camera shake', [0.52, 0, 1], ['Light', 'Off', 'Full']],
  quality: ['Graphics', [1, 0], ['Reflections', 'Performance']],
  rumble: ['Controller vibration', [1, 0], ['On', 'Off']],
};
let settings = {};
try {
  settings = JSON.parse(localStorage.getItem('wzh-settings') || '{}') || {};
} catch {}
for (let [key, [, choices]] of Object.entries(options))
  if (!choices.includes(settings[key])) settings[key] = choices[0];

//  World and architecture
('use strict');
const T = THREE,
  $ = (x) => document.getElementById(x),
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  PI = Math.PI,
  TAU = 2 * PI,
  clamp = (v, l, h) => Math.max(l, Math.min(v, h)),
  rnd = Math.random,
  pick = (a) => a[Math.floor(rnd() * a.length)],
  mix = (a, b, k) => a + (b - a) * k;
let seed = 219;
const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const R = new T.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  }),
  world = new T.Scene(),
  cam = new T.PerspectiveCamera(64, 1, 0.045, 750),
  clock = new T.Clock(),
  sun = new T.DirectionalLight(0xffdfb2, 2.2),
  ambient = new T.HemisphereLight(0xfff4e8, 0xb5adac, 1.45);
$('screen').append(R.domElement);
R.shadowMap.enabled = true;
R.shadowMap.type = T.PCFShadowMap;
R.shadowMap.autoUpdate = false;
R.autoClear = false;
R.shadowMap.needsUpdate = true;
world.fog = new T.FogExp2(0xecd5c3, 0.0048);
world.add(sun, ambient, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -109, right: 109, top: 109, bottom: -109, near: 1, far: 360 });
sun.shadow.normalBias = 0.045;
sun.shadow.bias = -0.00016;
sun.position.set(-125, 93, 62);
sun.target.position.x = 14;
let savedBest = 0;
try {
  savedBest = Number(localStorage.getItem('wzh-best-v11') || 0);
} catch {}
let W, H;
function fit() {
  W = innerWidth;
  H = innerHeight;
  cam.aspect = W / H;
  cam.updateProjectionMatrix();
  R.setPixelRatio(
    Math.min(devicePixelRatio, settings.quality ? 1.35 : 1, (settings.quality ? 1800 : 1200) / W),
  );
  R.setSize(W, H);
}
fit();
onresize = fit;
const loader = new T.TextureLoader(),
  textures = files.map((u) => {
    let t = loader.load(u);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }),
  [sky, brick, road] = textures;
road.repeat.set(5, 5);
sky.mapping = T.EquirectangularReflectionMapping;
world.background = sky;
world.backgroundRotation.y = 1.15;
const cube = new T.BoxGeometry(),
  cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  rock = new T.DodecahedronGeometry(0.53, 0),
  standard = (o = {}) => new T.MeshStandardMaterial(o),
  basic = (o) => new T.MeshBasicMaterial(o);
let mats = {
  plain: standard(),
  brick: standard({ map: brick }),
  road: standard({ map: road }),
  glass: standard({ metalness: 0.54, roughness: 0.17, envMap: sky, envMapIntensity: 1.4 }),
  glow: basic({ color: 0xffffff }),
  leaf: new T.MeshLambertMaterial(),
  metal: standard({ metalness: 0.42, roughness: 0.45 }),
};
const shapes = {
    plain: cube,
    brick: cube,
    glass: cube,
    road: cube,
    glow: cube,
    metal: cylinder,
    leaf: rock,
  },
  batches = {},
  dummy = new T.Object3D(),
  cells = [],
  buildings = [],
  active = [],
  signs = [],
  colliders = [],
  decals = [];

// Cutout clusters give the tree crowns a broken silhouette and dappled shadows.
function grove() {
  let c = document.createElement('canvas');
  c.width = c.height = 384;
  let a = c.getContext('2d');
  for (let i = 0; i < 270; i++) {
    let t = rnd() * TAU,
      r = 159 * Math.sqrt(rnd()),
      x = 192 + Math.cos(t) * r,
      y = 192 + Math.sin(t) * r;
    for (let j = 0; j < 19; j++) {
      let v = 85 + rnd() * 160;
      a.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      a.beginPath();
      a.ellipse(
        x + rnd() * 42 - 21,
        y + rnd() * 42 - 21,
        2 + rnd() * 4,
        2 + rnd() * 7,
        rnd() * PI,
        0,
        TAU,
      );
      a.fill();
    }
  }
  let m = new T.CanvasTexture(c);
  m.colorSpace = T.SRGBColorSpace;
  return m;
}
mats.crown = new T.MeshLambertMaterial({ map: grove(), side: T.DoubleSide, alphaTest: 0.36 });
shapes.crown = new T.PlaneGeometry();
let paved = document.createElement('canvas');
paved.width = paved.height = 512;
let ctxP = paved.getContext('2d');
ctxP.fillStyle = '#ddd8ce';
ctxP.fillRect(0, 0, 512, 512);
for (let j = 0; j < 65000; j++) {
  ctxP.fillStyle = 'rgba(43,31,26,' + rnd() * 0.23 + ')';
  ctxP.fillRect(rnd() * 512, rnd() * 512, rnd() * 3, 1.5);
}
ctxP.strokeStyle = '#726661';
ctxP.lineWidth = 3;
ctxP.strokeRect(0, 0, 512, 512);
let pav = new T.CanvasTexture(paved);
pav.wrapS = pav.wrapT = T.RepeatWrapping;
pav.repeat.set(12, 14);
pav.colorSpace = T.SRGBColorSpace;
mats.pave = standard({ map: pav });
shapes.pave = cube;
let current = null;
const lampPoints = [];
function details() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const c = canvas.getContext('2d'),
    gl = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gl.addColorStop(0, '#fff');
  gl.addColorStop(0.08, '#ffdb9dd9');
  gl.addColorStop(0.25, '#ffb05361');
  gl.addColorStop(0.65, '#ff8e331c');
  gl.addColorStop(1, '#ff942800');
  c.fillStyle = gl;
  c.fillRect(0, 0, 128, 128);
  const map = new T.CanvasTexture(canvas);
  const halos = new T.PointsMaterial({
    size: 4.2,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    map,
    opacity: 0.28,
  });
  const g = new T.BufferGeometry().setFromPoints(lampPoints.map((a) => a.p.clone().setY(4.8)));
  const lights = new T.Points(g, halos);
  lights.frustumCulled = false;
  world.add(lights);
  const mat = basic({
    map,
    transparent: true,
    opacity: 0.12,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const pools = new T.InstancedMesh(new T.PlaneGeometry(11, 11), mat, lampPoints.length);
  pools.frustumCulled = false;
  world.add(pools);
  let last = -1;
  refreshLights = () => {
    let alive = 0;
    for (let a of lampPoints) if (a.alive) alive++;
    if (last === alive) return;
    last = alive;
    lampPoints.forEach((a, i) => {
      let p = a.p;
      g.attributes.position.setXYZ(i, p.x, a.alive ? 4.8 : -999, p.z);
      pools.setMatrixAt(
        i,
        new T.Matrix4().makeRotationX(-Math.PI / 2).setPosition(p.x, a.alive ? 0.205 : -999, p.z),
      );
    });
    g.attributes.position.needsUpdate = true;
    pools.instanceMatrix.needsUpdate = true;
  };
  adjustLights = () => {
    halos.opacity = [0.39, 0.08, 0.95][light];
    mat.opacity = [0.09, 0, 0.46][light];
    mats.glow.color.setScalar([1, 0.8, 1.48][light]);
  };
  refreshLights();
  adjustLights();
}
let refreshLights = () => {},
  adjustLights = () => {};

function block(x, y, z, w, h, d, c, k = 'plain', rz = 0, ry = 0, rx = 0) {
  let batch = (batches[k] ??= { a: [] });
  dummy.position.set(x, y, z);
  dummy.scale.set(w, h, d);
  dummy.rotation.set(rx, ry, rz);
  dummy.updateMatrix();
  let m = dummy.matrix.clone(),
    o = { batch, id: batch.a.length, m, c };
  batch.a.push(o);
  if (current) current.parts.push(o);
  return o;
}
function beam(a, b, w, c) {
  let p = a.clone().lerp(b, 0.5),
    l = a.distanceTo(b),
    o = block(p.x, p.y, p.z, w, l, w, c);
  o.m.compose(
    p,
    new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()),
    V(w, l, w),
  );
  return o;
}
function bake() {
  for (let [k, b] of Object.entries(batches)) {
    let m = (b.mesh = new T.InstancedMesh(shapes[k], mats[k], b.a.length));
    m.frustumCulled = false;
    m.castShadow = !['road', 'glow', 'glass'].includes(k);
    m.receiveShadow = true;
    for (let o of b.a) {
      m.setMatrixAt(o.id, o.m);
      m.setColorAt(o.id, new T.Color(o.c));
    }
    world.add(m);
  }
  R.shadowMap.needsUpdate = true;
}
function cell(b, x, y, z, w, h, d, level, kind = 'wall', color = 0x995e43) {
  let a = (current = {
    b,
    p: V(x, y, z),
    w,
    h,
    d,
    level,
    kind,
    color,
    parts: [],
    alive: true,
    box: new T.Box3(V(x - w / 2, y - h / 2, z - d / 2), V(x + w / 2, y + h / 2, z + d / 2)),
  });
  cells.push(a);
  b.cells.push(a);
  return a;
}
function group(name, x, z, height) {
  let b = { name, x, z, height, cells: [], fall: 0, dead: false, id: buildings.length };
  buildings.push(b);
  return b;
}
function label(text, x, y, z, w, h, angle, col = '#18383c', ink = '#ffedc5') {
  let canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 160;
  let ctx = canvas.getContext('2d');
  ctx.fillStyle = col;
  ctx.fillRect(0, 0, 768, 160);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(9, 9, 750, 142);
  ctx.font = '108px Heavy';
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  ctx.fillText(text, 384, 116, 700);
  let map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  let a = new T.Mesh(new T.PlaneGeometry(w, h), basic({ map }));
  a.rotation.y = angle;
  a.position.set(x, y, z);
  world.add(a);
  signs.push([a, current]);
  return a;
}
const names = [
  'TIDE & TIMBER',
  'MASON HOUSE',
  'PORT MERCANTILE',
  'CAPE FEAR RECORDS',
  'THE HERON',
  'ANCHOR COFFEE',
  'WATER ST. HOTEL',
  'LANTERN BOOKS',
  'HARBOR SUPPLY',
  'THE MARINER',
  'RIVER CITY PRESS',
  'COTTON ROW',
  'FRONT STREET INN',
  'THE PILOT',
  'RIVER & RYE',
  'THE EXCHANGE',
  'DOCKSIDE',
  'BANKS & CO.',
  'BAY WINDOW',
  'SALT WORKS',
  'IRON HORSE',
  'THE FOUNDRY',
  'NORTH STAR',
  'ORANGE ST. DELI',
  'EASTBOUND',
  'SHIP & SHORE',
  'SUNSET SOCIAL',
  'BELL & SONS',
  'THE BOARDROOM',
  'BLUE WATER',
  'STEAMHOUSE',
  'THE QUAY',
  'HARBOR TAP',
  'WATERLINE',
  'NORTH PIER',
  'RIVERLIGHT',
];
const trim = 0xe2cfaa,
  iron = 0x243337;
function house(x, z, levels, n, dir) {
  const w = 13.5,
    d = 11.85,
    sh = 3.65,
    ht = levels * sh,
    front = x + (dir * w) / 2,
    b = group(names[n % names.length], x, z, ht),
    tone = [0xf4b498, 0xffe5cd, 0xe2a083, 0xfff3da, 0xfbbca1][n % 5],
    stucco = n % 4 === 1,
    wall = stucco ? [0xe0cea9, 0xb6c3b9, 0xe9b36e, 0xd79976][(n % 4) + (n % 3) - 1] : tone,
    accent = [0x195056, 0xa43f28, 0x343735, 0x485b3e, 0x255169][n % 5],
    corn = n % 3 ? trim : iron;
  b.levels = levels;
  b.dir = dir;
  b.rect = [x - w / 2, x + w / 2, z - d / 2, z + d / 2];
  colliders.push(b);
  for (let l = 0; l < levels; l++) {
    let y = l * sh + sh / 2;
    for (let side = 0; side < 4; side++)
      for (let j = -1; j <= 1; j++) {
        let ax = side < 2,
          sg = side % 2 ? 1 : -1,
          t = (ax ? d : w) / 3,
          px = ax ? x + sg * (w / 2 - 0.23) : x + j * t,
          pz = ax ? z + j * t : z + sg * (d / 2 - 0.23),
          shop = l === 0 && ax && sg === dir;
        cell(b, px, y, pz, ax ? 0.48 : t, sh, ax ? t : 0.48, l, 'wall', stucco ? wall : 0x9f5d40);
        function tile(off, dy, along, width, height, depth, color, k = 'plain') {
          block(
            px + (ax ? sg * off : along),
            y + dy,
            pz + (ax ? along : sg * off),
            ax ? depth : width,
            height,
            ax ? width : depth,
            color,
            k,
          );
        }
        tile(0, 0, 0, t, sh, 0.46, wall, stucco ? 'plain' : 'brick');
        current.shop = shop;
        let ww = shop ? 3.32 : 1.76,
          wh = shop ? 2.7 : 2.01,
          dy = shop ? -0.46 : -0.03;
        tile(0.25, dy, 0, ww + 0.21, wh + 0.16, 0.08, 0x312926);
        tile(
          0.306,
          dy,
          0,
          ww,
          wh,
          0.05,
          rand() < 0.12 ? 0xffc175 : [0x446376, 0x617d88, 0x32485a][j + 1],
          rand() < 0.045 ? 'glow' : 'glass',
        );
        if (!shop && (n * 7 + side * 5 + j + l * 13) % 11 === 1) {
          tile(0.337, dy, 0, ww - 0.09, wh - 0.04, 0.008, 0xffc978, 'glow');
        }
        for (let item of current.parts.slice(1)) item.pane = true;
        if (!shop) {
          for (let h of [-0.51, 0.6]) tile(0.348, dy + h, 0, ww, 0.029, 0.039, 0x897d72);
          for (let v of [-0.435, 0.435]) tile(0.349, dy, v, 0.028, wh, 0.035, 0xa89680);
        }
        if (shop) {
          tile(0.34, -1.59, 0, ww, 0.29, 0.064, accent);
          for (let edge of [-1, 1]) tile(0.348, dy, edge * ww * 0.47, 0.048, wh, 0.075, trim);
          tile(0.366, 0.46, 0, ww, 0.048, 0.089, trim);
          for (let q of [-1, 1])
            tile(0.373, 0.62, q * 0.82, 1.37, 0.06, 0.041, (n + j) % 3 ? 0xfac87b : 0x94dfdc, 'glow');
          if (j !== 0) {
            tile(0.342, -0.79, 0, ww - 0.32, 0.093, 0.045, trim);
            for (let u = -2; u <= 2; u++) {
              let hh = 0.12 + ((n + u + 7) % 5) * 0.105;
              tile(
                0.344,
                -0.75 + hh / 2,
                u * 0.52,
                0.43,
                hh,
                0.061,
                [0x584235, 0x413226, 0x665341, 0x665341, 0x2b322f][u + 2],
              );
            }
          }
        }
        tile(0.36, dy, 0, 0.065, wh, 0.07, iron);
        tile(0.36, dy + 0.21, 0, ww, 0.068, 0.065, iron);
        tile(0.34, dy + wh / 2 + 0.12, 0, ww + 0.36, 0.22, 0.26, trim);
        if (!shop) tile(0.37, dy - wh / 2 - 0.1, 0, ww + 0.29, 0.19, 0.36, corn);
        if (l === 0 || l === levels - 1) tile(0.31, sh / 2 - 0.13, 0, t, 0.24, 0.39, corn);
        if (l === levels - 1) {
          tile(0.37, sh / 2 + 0.19, 0, t, 0.25, 0.54, corn);
          tile(0.19, sh / 2 + 0.48, 0, t, 0.41, 0.22, wall, stucco ? 'plain' : 'brick');
          for (let a = -1; a <= 1; a++) tile(0.49, sh / 2 - 0.39, (a * t) / 3, 0.21, 0.32, 0.22, corn);
        }
        if (ax && sg === dir) {
          tile(0.27, 0, t / 2 - 0.16, 0.29, sh, 0.22, stucco ? trim : tone, stucco ? 'plain' : 'brick');
          if (shop) {
            block(px + sg * 0.98, y + 0.99, pz, 1.59, 0.16, t - 0.14, accent, 'plain', -sg * 0.23);
            tile(1.73, 0.68, 0, t - 0.14, 0.33, 0.09, accent);
            for (let stripe = -3; stripe <= 3; stripe++) {
              tile(1.79, 0.68, stripe * 0.55, 0.125, 0.33, 0.032, trim);
            }
            if (j === 0) {
              tile(0.39, -0.39, 0, 0.12, 2.56, 0.088, trim);
              tile(0.445, -0.59, 0.18, 0.062, 0.41, 0.074, 0xe1b077);
            }
            if (j === 0)
              label(b.name, px + sg * 0.61, y + 1.46, pz, 6.7, 0.84, (sg * PI) / 2, '#172e30');
          }
          if (l === 1 && n % 3 !== 2) {
            tile(0.94, -1.48, 0, t, 0.18, 1.5, iron);
            tile(1.62, -0.47, 0, t, 0.09, 0.09, iron);
            for (let f = -4; f <= 4; f++) tile(1.62, -0.97, f * 0.44, 0.038, 1, 0.05, iron);
          }
        }
      }
    for (let j = -1; j <= 1; j++) {
      let z1 = z + (j * d) / 3;
      cell(b, x, y + sh / 2, z1, w, 0.29, d / 3, l, 'slab', 0x9b9486);
      block(x, y + sh / 2, z1, w, 0.27, d / 3, l === levels - 1 ? 0x514d49 : 0x948779);
      if (l === levels - 1 && j === 0) {
        block(x, ht + 0.8, z1, 3.6, 1.4, 2.1, 0x827c73);
        for (let u of [-1, 1]) block(x + u, ht + 1.54, z1, 1.35, 0.13, 1.35, iron, 'metal');
        block(x + 2, ht + 1, z1 + 2, 0.57, 2, 0.57, iron, 'metal');
      }
    }
  }
  if (n % 7 === 3) {
    cell(b, x, ht + 3, z, 4, 6, 4, levels, 'tower');
    for (let j of [-1, 1]) for (let i of [-1, 1]) block(x + j, ht + 1.5, z + i, 0.19, 3, 0.19, iron);
    block(x, ht + 4, z, 3.7, 3.2, 3.7, 0x987659, 'metal');
    for (let l of [2.6, 4, 5.55]) block(x, ht + l, z, 3.8, 0.12, 3.8, iron, 'metal');
    block(x, ht + 5.8, z, 4, 0.32, 4, iron, 'metal');
  }
  current = null;
  b.original = b.cells.length;
}
function prop(x, z, kind, ang = 0) {
  let b = group(kind, x, z, 4),
    car = kind === 'Sedan',
    tree = kind === 'Live oak',
    lamp = kind === 'Streetlight';
  cell(
    b,
    x,
    car ? 0.86 : 2.45,
    z,
    car ? (ang ? 4.6 : 2) : tree ? 2 : 0.6,
    car ? 1.7 : 5,
    car ? (ang ? 2 : 4.6) : tree ? 2 : 0.6,
    0,
    'prop',
    tree ? 0x654b32 : iron,
  );
  if (car) {
    let c = [0x8c3730, 0xeeeeea, 0x365c70, 0x88827a, 0x383838][Math.floor(rand() * 5)];
    function carpart(a, y, f, w, h, d, c, k = 'plain') {
      block(x + (ang ? f : a), y, z + (ang ? a : f), ang ? d : w, h, ang ? w : d, c, k);
    }
    carpart(0, 0.62, 0, 1.92, 0.69, 4.52, c);
    for (let s of [-1, 1]) {
      block(
        x + (ang ? 1.27 * s - 0.22 : 0),
        1.23,
        z + (ang ? 0 : 1.27 * s - 0.22),
        ang ? 0.045 : 1.685,
        0.78,
        ang ? 1.685 : 0.045,
        0x3d4e53,
        'glass',
        ang ? s * 0.53 : 0,
        0,
        ang ? 0 : -s * 0.53,
      );
      carpart(s * 0.96, 0.38, 0, 0.046, 0.148, 4.16, iron);
      for (let y of [0.51, 0.59, 0.67]) carpart(0, y, 2.35, 0.81, 0.02, 0.016, 0xa1aba1);
    }
    carpart(0, 0.69, -2.319, 0.338, 0.131, 0.026, 0xffecc1);
    carpart(0, 1.18, -0.21, 1.71, 0.65, 2.36, 0x323f4b, 'glass');
    carpart(0, 1.54, -0.2, 1.72, 0.12, 2.39, c);
    for (let side of [-1, 1]) {
      carpart(side * 0.878, 1.18, 0.85, 0.06, 0.62, 0.1, c);
      carpart(side * 0.878, 1.18, -1.33, 0.06, 0.62, 0.1, c);
      carpart(side * 1, 1.09, 0.89, 0.24, 0.11, 0.2, c);
      carpart(side * 0.97, 0.86, 0.19, 0.03, 0.045, 0.24, iron);
    }
    carpart(0, 0.59, 2.31, 0.86, 0.25, 0.052, iron);
    carpart(0, 0.61, -2.31, 0.5, 0.2, 0.052, trim);
    carpart(0, 1.19, -0.12, 1.77, 0.68, 0.15, c);
    for (let s of [-1, 1]) {
      carpart(0, 0.41, 2.25 * s, 1.95, 0.17, 0.17, iron);
      for (let i of [-1, 1]) {
        carpart(s * 0.69, 0.79, i * 2.26, 0.43, 0.23, 0.07, i === 1 ? 0xffeead : 0xe32f19, 'glow');
        for (let m of [0, 0.145])
          block(
            x + (ang ? i * 1.42 : s * (0.88 + m)),
            0.4,
            z + (ang ? s * (0.88 + m) : i * 1.42),
            m ? 0.41 : 0.78,
            m ? 0.08 : 0.31,
            m ? 0.41 : 0.78,
            m ? 0x969999 : 0x181a1c,
            'metal',
            ang ? 0 : PI / 2,
            0,
            ang ? PI / 2 : 0,
          );
      }
    }
  } else if (tree) {
    block(x, 1.95, z, 0.43, 3.9, 0.43, 0x564230, 'metal');
    for (let i = 0; i < 11; i++) {
      let a = rand() * TAU,
        r = rand() * 2.25,
        tx = x + Math.sin(a) * r,
        ty = 4.2 + rand() * 1.86,
        tz = z + Math.cos(a) * r;
      beam(V(x, 2.5, z), V(tx, ty, tz), 0.125, 0x584537);
      for (let f = 0; f < 4; f++)
        block(
          tx,
          ty,
          tz,
          3.3 + rand(),
          3.15 + rand(),
          1,
          [0x739443, 0xb0ad51, 0x86a049, 0x748432][i % 4],
          'crown',
          rand() * 0.68,
          a + f * 1.07,
          f * 0.34,
        );
    }
  } else if (lamp) {
    lampPoints.push(current);
    block(x, 2.31, z, 0.13, 4.62, 0.13, iron, 'metal');
    block(x, 0.52, z, 0.29, 1, 0.29, iron, 'metal');
    block(x, 4.8, z, 0.49, 0.72, 0.49, 0xffd991, 'glow');
    block(x, 5.23, z, 0.76, 0.16, 0.76, iron);
    block(x, 5.4, z, 0.33, 0.25, 0.33, iron);
    for (let i of [-1, 1])
      for (let j of [-1, 1]) block(x + 0.245 * i, 4.8, z + 0.245 * j, 0.042, 0.76, 0.04, iron);
  } else {
    block(x, 1.7, z, 0.11, 3.4, 0.11, iron, 'metal');
    block(x, 3.24, z, 0.12, 0.6, 2.65, 0x275449);
    label(kind, x - 0.07, 3.24, z, 2.64, 0.58, -PI / 2);
  }
  current = null;
}
function town() {
  block(57, -0.43, 0, 160, 0.76, 264, 0x7d7566);
  block(-23, -0.7, 0, 2, 1.41, 260, 0x786550);
  for (let i = -2; i <= 2; i++)
    for (let j = -3; j <= 3; j++) block(55 + 32 * i, -0.09, j * 36, 32, 0.17, 36, 0xc8c7c7, 'road');
  for (let x of [-12, 32, 76]) {
    for (let z = -112; z <= 112; z += 4) {
      if (Math.abs(z % 54) > 17 && Math.abs(z % 54) < 37) continue;
      for (let u of [-0.13, 0.13]) block(x + u, 0.015, z, 0.105, 0.025, 4, 0xe2ab46);
      block(x - 5, 0.017, z, 0.12, 0.026, 2.9, 0xeee7cc);
    }
    for (let z of [-27, 27])
      for (let s of [-1, 1])
        for (let i = -4; i <= 4; i++) block(x + i * 1.26, 0.02, z + s * 6, 0.63, 0.03, 2.9, 0xe5dfcc);
    for (let z of [-73, -53, -36, -13, 8, 39, 61, 74]) prop(x + (rand() < 0.5 ? -1 : 1) * 5, z, 'Sedan');
  }
  for (let x of [10, 54])
    for (let z of [-54, 0, 54]) {
      block(x, 0.07, z, 33, 0.2, 40, 0xd8cdbf, 'pave');
      for (let i = -8; i <= 8; i++)
        for (let s of [-1, 1]) block(x + s * 16.36, 0.16, z + i * 2.36, 0.35, 0.2, 2.32, 0xd8cebd);
      for (let i of [-1, 1]) {
        for (let j = -1; j <= 1; j++) {
          let n = buildings.filter((a) => a.levels).length;
          house(
            x + i * 6.86,
            z + j * 12.13,
            [
              3, 4, 3, 3, 2, 4, 5, 3, 4, 3, 5, 4, 2, 3, 4, 4, 3, 3, 3, 5, 3, 4, 6, 3, 5, 4, 7, 3, 4, 6,
              3, 5, 4, 5, 3, 3,
            ][n],
            n,
            i,
          );
        }
        for (let j of [-16, 0, 16]) prop(x + i * 15.87, z + j, 'Streetlight');
        prop(x + i * 15.3, z + 7, 'Live oak');
      }
      for (let j of [-1, 1]) prop(x + 4, z + j * 21.5, 'Sedan', 1);
    }
  for (let z of [-27, 27])
    for (let x of [-6, 26, 70]) prop(x, z + 6, z === 27 ? 'MARKET ST' : 'PRINCESS ST');
  for (let j = -58; j <= 58; j++) {
    let z = 2 * j;
    block(-20.4, 0.076, z, 6.6, 0.2, 2, 0xb2aa9b);
    block(-20.4, 0.181, z + 1, 6.6, 0.01, 0.026, 0x6e6157);
    for (let f = 0; f < 5; f++)
      block(-26, 0.08, z + f * 0.4, 5, 0.17, 0.386, [0x906747, 0x9b7855, 0xaa825f][(f + j + 60) % 3]);
    block(-28.3, 0.67, z, 0.105, 1.27, 0.12, iron);
    for (let y of [0.6, 1.18]) block(-28.3, y, z, 0.13, 0.09, 2, iron);
    if (j % 8 === 0) {
      prop(-23, z, 'Streetlight');
      prop(-19, z + 3, 'Live oak');
    }
  }
  for (let z of [-57, -5, 55]) {
    block(-37, -0.23, z, 19, 0.5, 3.2, 0x71523c);
    for (let i = 0; i < 5; i++)
      for (let s of [-1, 1]) block(-29 - i * 4, 0, z + s * 1.5, 0.41, 3, 0.41, 0x5c4d37, 'metal');
    block(-40, -0.08, z + 5, 4, 1.5, 8, 0xe5dbbf);
    for (let j of [-1, 1]) {
      block(-40, 0, z + 5 + j * 4.55, 3.34, 1.3, 1.1, 0xe5dbbf);
      block(-40, 0.11, z + 5 + j * 5.54, 2.12, 1.1, 1, 0xe5dbbf);
      block(-40 + j * 2, 0.22, z + 5, 0.08, 0.2, 8, 0x1b3957);
      block(-40 + j * 1.7, 1.07, z + 5, 0.08, 0.06, 8, 0xd3cdbc);
      for (let i = -3; i < 4; i += 2) block(-40 + j * 1.7, 0.82, z + 5 + i, 0.05, 0.57, 0.06, 0x878787);
    }
    block(-40, 1, z + 4, 3, 1.4, 4, 0x466177);
    block(-40, 1.8, z + 4, 3.6, 0.18, 4.6, 0xffffff);
    block(-40, 4, z + 4, 0.12, 8, 0.12, iron);
  }
  // Lift bridge and ships across the river
  block(-166, 12, -143, 464, 1.9, 12, 0x59636a);
  for (let x of [-214, -85]) {
    for (let z of [-149, -137]) {
      for (let s of [-1, 1]) block(x + s * 5, 26, z, 1.34, 55, 1.34, 0x465156);
      for (let i = 0; i < 6; i++)
        for (let s of [-1, 1])
          beam(V(x + s * 5, 13 + i * 6.5, z), V(x - s * 5, 19.5 + i * 6.5, z), 0.57, 0x48555a);
      block(x, 54, z, 13, 3, 3, iron);
    }
    block(x, 52, -143, 8, 2, 14, iron);
    block(x, 2, -143, 15, 8, 19, 0x888477);
  }
  for (let i = 0; i < 20; i++) {
    let x = -280 + i * 13;
    block(x, 21, -137, 13, 0.81, 0.81, iron);
    beam(V(x, 13, -137), V(x + 6.5, 21, -137), 0.68, iron);
    beam(V(x + 6.5, 21, -137), V(x + 13, 13, -137), 0.68, iron);
  }
  block(-219, -2, 0, 100, 4, 520, 0x42513d);
  for (let i = 0; i < 160; i++)
    block(-183 + rand() * 12, rand() * 5, rand() * 420 - 210, 17, 11, 12, 0x394b33, 'leaf');
  for (let i = 0; i < 25; i++) {
    let r = rand(),
      x = 92 + rand() * 11,
      z = -157 + i * 12.5;
    block(x, 0, z, 17, 34 + r * 66, 13, 0x978578);
    for (let j = 0; j < 5 + 10 * r; j++)
      block(x - 8.55, j * 3 + 0.8, z, 0.21, 1.7, 11, 0x354656, 'glass');
  }
  for (let i = -10; i <= 10; i++) {
    let z = 41 + i * 6;
    block(-139, 0.75, z, 21 - i * i * 0.17, 5, 6, 0x616c74);
    if (Math.abs(i) < 8) block(-139, 4, z, 13, 2.5, 6, 0x767f82);
  }
  for (let z of [30, 51]) {
    block(-139, 10, z, 9, 16, 12, 0x778080);
    block(-139, 20, z, 0.7, 22, 0.7, iron);
    for (let h of [14, 18, 24]) block(-139, h, z, 12, 0.84, 5, 0x656e74);
  }
  for (let z of [-106, 109])
    for (let x = -5; x < 96; x += 12) {
      let h = 12 + rand() * 17;
      block(x, 0, z, 11, h * 2, 15, 0x816a5a);
      block(x, h, z, 11.41, 0.41, 15.4, trim);
      for (let level = 1; level < h - 1; level += 3.1)
        for (let dx of [-3.5, 0, 3.5])
          block(x + dx, level, z - Math.sign(z) * 7.55, 2.4, 1.74, 0.13, 0x455452, 'glass');
    }
  details();
  bake();
}
let water = new T.Mesh(
  new T.PlaneGeometry(570, 610),
  new T.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      day: { value: 1 },
      mirrorTex: { value: null },
      mirrorVP: { value: new T.Matrix4() },
      reflectOn: { value: 0 },
    },
    vertexShader:
      'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `varying vec3 p;uniform float time,day,reflectOn;uniform sampler2D mirrorTex;uniform mat4 mirrorVP;
float hash(vec2 v){return fract(sin(dot(mod(v,1000.),vec2(12.98,78.23)))*43758.5453);}
float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec3 v=normalize(cameraPosition-p);vec2 u=p.xz*vec2(1.1,3.8);float w=.5*n(u+time*.48)+.32*n(u*2.5-time*.7)+.18*n(u*6.+time);float edge=pow(1.-abs(v.y),4.);vec3 col=mix(vec3(.055,.185,.23),vec3(.44,.55,.61),clamp(edge+w-.48,0.,1.));col+=vec3(1.,.74,.47)*pow(w,8.)*1.45;if(reflectOn>0.){vec4 q=mirrorVP*vec4(p,1.);vec2 uv=q.xy/q.w*.5+.5;uv.y+=.044*(w-.5);uv.x+=.013*(n(u*.4+time*.6)-.5);if(q.w>0.&&uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec3 refl=texture2D(mirrorTex,uv).rgb;col=mix(col,refl*.72,.41);}}gl_FragColor=vec4(mix(col,vec3(.69,.66,.60),smoothstep(50.,265.,distance(p,cameraPosition))*.82)*day,1.);}`,
  }),
);
water.rotation.x = -PI / 2;
water.position.set(-310, -0.72, 0);
world.add(water);
let pieces = [],
  dust = [],
  fx = [],
  gravity = 22,
  sim = 0,
  score = 0,
  shots = [],
  status = 'menu',
  mode = 0,
  light = 0,
  elapsed = 0,
  slow = false,
  noticeTime = 0,
  targets = [],
  penalty = 0,
  split = false,
  playing = [],
  tourTime = 0;
// Distort the eight corners coherently to give rubble uneven broken edges.
const shardGeo = cube.clone(),
  verts = shardGeo.attributes.position;
for (let i = 0; i < verts.count; i++) {
  let x = verts.getX(i),
    y = verts.getY(i),
    z = verts.getZ(i);
  verts.setXYZ(i, x + 0.49 * y * z, y + 0.32 * x * z, z - 0.19 * x * y);
}
shardGeo.computeVertexNormals();
let grit = document.createElement('canvas');
grit.width = grit.height = 96;
let gritCtx = grit.getContext('2d');
gritCtx.fillStyle = '#f8f8f4';
gritCtx.fillRect(0, 0, 96, 96);
for (let j = 0; j < 5500; j++) {
  gritCtx.fillStyle = 'rgba(64,54,49,' + rnd() * 0.62 + ')';
  gritCtx.fillRect(96 * rnd(), 96 * rnd(), 1.6, 1.3);
}
const grain = new T.CanvasTexture(grit);
const empty = new T.Matrix4().makeScale(0, 0, 0),
  chunks = new T.InstancedMesh(shardGeo, standard({ roughness: 0.89, map: grain }), 4400);
chunks.frustumCulled = false;
chunks.receiveShadow = true;
chunks.count = 0;
world.add(chunks);
const smokeTex = (() => {
  let c = document.createElement('canvas');
  c.width = c.height = 128;
  let a = c.getContext('2d');
  for (let j = 0; j < 55; j++) {
    let x = 36 + rnd() * 56,
      y = 36 + rnd() * 56,
      r = 14 + rnd() * 24,
      g = a.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, '#ffff');
    g.addColorStop(1, '#fff0');
    a.globalAlpha = 0.14;
    a.fillStyle = g;
    a.fillRect(0, 0, 128, 128);
  }
  return new T.CanvasTexture(c);
})();
function puff(p, size = 2, fire = false) {
  if (dust.length >= 115) return;
  let s = new T.Sprite(
    new T.SpriteMaterial({
      map: smokeTex,
      transparent: true,
      depthWrite: false,
      color: fire ? 0xff9624 : 0xb2a18e,
      blending: fire ? T.AdditiveBlending : T.NormalBlending,
    }),
  );
  s.position.copy(p);
  s.material.rotation = rnd() * 6;
  world.add(s);
  dust.push({ s, t: 0, d: fire ? 0.37 : 2 + rnd() * 2, size, fire });
}
const pile = new Float32Array(170 * 200);
function debris(p, v, c, sz, glass = false) {
  if (pieces.length >= 4300) {
    pieces.splice(0, 240);
    dirtyPile = true;
  }
  let a = {
    p: p.clone(),
    v: v.clone(),
    sc: V(sz, glass ? 0.035 : sz * (0.4 + rnd() * 0.5), sz * (0.34 + rnd() * 0.65)),
    r: V(rnd(), rnd(), rnd()),
    spin: (rnd() - 0.5) * 12,
    c: new T.Color(c),
    sleep: false,
  };
  pieces.push(a);
  return a;
}
function movePart(a, y, tilt = 0, hide = false) {
  for (let o of a.parts) {
    let mesh = o.batch.mesh;
    if (hide) mesh.setMatrixAt(o.id, empty);
    else {
      let m = o.m.clone();
      m.elements[13] += y;
      m.elements[12] += tilt;
      mesh.setMatrixAt(o.id, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
}

//  Debris simulation
const qa = new T.Quaternion(),
  trans = new T.Matrix4(),
  tmpM = new T.Matrix4();
function update(dt) {
  sim += dt;
  advanceDamage(dt);
  for (let i = active.length - 1; i >= 0; i--) {
    let a = active[i];
    a.age += dt;
    a.v.y -= gravity * dt;
    a.pos.addScaledVector(a.v, dt);
    if (a.age >= a.crumble) {
      fracture(a);
      movePart(a, 0, 0, true);
      active.splice(i, 1);
      if (rnd() < 0.13) puff(a.pos, 3.8);
      R.shadowMap.needsUpdate = true;
      continue;
    }
    if (a.pos.y < 0.7 || a.age > 4.4) {
      movePart(a, 0, 0, true);
      active.splice(i, 1);
      let j = a.kind === 'slab' ? 11 : 4;
      while (j--)
        debris(
          a.pos.clone().add(V((rnd() - 0.5) * a.w, 0.1, (rnd() - 0.5) * a.d)),
          V(rnd() * 6 - 3, rnd() * 4, rnd() * 6 - 3),
          a.color,
          0.44 + rnd() * 0.94,
        );
      if (rnd() < 0.25) puff(a.pos, 5);
      if (rnd() < 0.12 && sim - lastRattle > 0.09) {
        boom(0.18, 0.35);
        lastRattle = sim;
      }
      R.shadowMap.needsUpdate = true;
      continue;
    }
    qa.setFromEuler(dummy.rotation.set(a.rot.x * a.age * 2, a.rot.y * a.age, a.rot.z * a.age * 2));
    trans.makeRotationFromQuaternion(qa);
    trans.setPosition(a.pos).multiply(tmpM.makeTranslation(-a.p.x, -a.p.y, -a.p.z));
    for (let o of a.parts) {
      if (o.pane) {
        o.batch.mesh.instanceMatrix.needsUpdate = true;
        continue;
      }
      o.batch.mesh.setMatrixAt(o.id, tmpM.multiplyMatrices(trans, o.m));
      o.batch.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  let i = 0,
    changed = dirtyPile;
  for (let a of pieces) {
    if (a.sleep && !dirtyPile) {
      i++;
      continue;
    }
    changed = true;
    if (!a.sleep) {
      a.v.y -= dt * gravity;
      a.p.addScaledVector(a.v, dt);
      a.r.x += a.spin * dt;
      a.r.y += a.spin * 0.4 * dt;
      a.life = (a.life || 0) + dt;
      let idx = Math.floor(a.p.x + 40) + Math.floor(a.p.z + 100) * 170,
        base = pile[idx] || 0;
      let floor = a.p.x < -28 ? -2 : a.sc.y * 0.49 + 0.09 + base;
      if (a.p.y < floor) {
        a.p.y = floor;
        a.v.y *= -0.26;
        a.v.x *= 0.61;
        a.v.z *= 0.61;
        a.spin *= 0.48;
        if (a.v.lengthSq() < 1.6 || a.life > 6) {
          a.sleep = true;
          a.r.x = Math.round(a.r.x / PI) * PI + base * 0.12;
          if (a.sc.x > 0.47 && idx >= 0 && idx < pile.length)
            pile[idx] = Math.min(1.87, base + a.sc.y * 0.62);
        }
      }
    }
    dummy.position.copy(a.p);
    dummy.rotation.set(a.r.x, a.r.y, 0);
    dummy.scale.copy(a.sc);
    dummy.updateMatrix();
    chunks.setMatrixAt(i, dummy.matrix);
    chunks.setColorAt(i++, a.c);
  }
  chunks.count = i;
  if (changed) {
    chunks.instanceMatrix.needsUpdate = true;
    if (chunks.instanceColor) chunks.instanceColor.needsUpdate = true;
  }
  dirtyPile = false;
  for (let i = dust.length - 1; i >= 0; i--) {
    let a = dust[i],
      s = a.s;
    a.t += dt;
    let f = a.t / a.d;
    s.position.y += dt * 1.35;
    s.position.x += dt * 0.75;
    s.scale.setScalar(a.size * (0.55 + f * 2.3));
    s.material.opacity = (1 - f) * (a.fire ? 1 : 0.47);
    if (f >= 1) {
      world.remove(s);
      s.material.dispose();
      dust.splice(i, 1);
    }
  }
  refreshLights();
  for (let [s, a] of signs) if (a) s.visible = a.alive;
  for (let i = fx.length - 1; i >= 0; i--) {
    let a = fx[i];
    a.age += dt;
    a.tick(Math.min(1, a.age / a.life), dt);
    if (a.age >= a.life) {
      world.remove(a.obj);
      a.obj.material?.dispose();
      fx.splice(i, 1);
    }
  }
}
const scorch = new T.PlaneGeometry(1, 1);
function scar(pos, size) {
  if (pos.x < -28 || pos.y > size * 1.2) return;
  let mark = new T.Mesh(
    scorch,
    basic({ map: smokeTex, transparent: true, color: 0x221811, opacity: 0.82, depthWrite: false }),
  );
  mark.rotation.set(-PI / 2, 0, rnd() * TAU);
  mark.position.copy(pos);
  mark.position.y = 0.21;
  mark.scale.setScalar(size * 1.7);
  world.add(mark);
  decals.push(mark);
  if (decals.length > 30) {
    let a = decals.shift();
    world.remove(a);
    a.material.dispose();
  }
}
function fracture(a) {
  const flat = a.kind === 'slab',
    alongX = a.w > a.d;
  function shard(u, h, w, t, c, kick = 1) {
    let pos = a.pos.clone();
    if (alongX) pos.x += u;
    else pos.z += u;
    if (flat) pos.z += h;
    else pos.y += h;
    let vel = a.v.clone().multiplyScalar(0.63 + rnd() * 0.42);
    vel.add(V((rnd() - 0.5) * kick * 6, rnd() * kick * 4, (rnd() - 0.5) * kick * 6));
    let frag = debris(pos, vel, c, w);
    if (flat) frag.sc.set(w, 0.28, t);
    else frag.sc.set(alongX ? w : 0.42, t, alongX ? 0.42 : w);
    frag.r.set(a.rot.x * a.age, 0, a.rot.z * a.age);
    frag.spin *= flat ? 0.11 : 0.28;
  }
  if (flat) {
    for (let j = -2; j <= 2; j++)
      for (let k of [-1, 1])
        shard(
          j * 2.66,
          k * 0.96,
          1.77 + rnd() * 0.85,
          1.36 + rnd() * 0.58,
          k > 0 ? 0x989181 : 0x847d71,
          0.9,
        );
  } else {
    for (let j of [-1, 1]) {
      shard(j * 1.57, 0.15, 0.43 + rnd() * 0.47, 1.58 + rnd() * 0.83, a.color);
      shard(j * 0.93, 1.44, 1.77, 0.56, 0xc0aa8b, 1.32);
      shard(j * 0.89, -1.37, 1.58, 0.63, a.color, 1.26);
    }
    if (a.shop) shard(0, 0.92, 2.53, 0.33, 0x2f544c);
    for (let j = 0; j < 3; j++) shard((rnd() - 0.5) * 2.5, rnd() * 2 - 1, 0.52, 0.36, a.color, 1.5);
  }
}

//  Audio and arsenal
let ac, noise, master;
function soundOn() {
  try {
    if (!ac) {
      ac = new AudioContext();
      master = ac.createGain();
      master.gain.value = settings.audio;
      let limiter = ac.createDynamicsCompressor();
      master.connect(limiter);
      limiter.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      let a = noise.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = rnd() * 2 - 1;
    }
    ac.resume();
  } catch {}
}
function boom(volume = 1, d = 0.58) {
  if (!ac || !settings.audio || status === 'menu' || ac.state !== 'running') return;
  let t = ac.currentTime;
  for (let i = 0; i < 2; i++) {
    let gain = ac.createGain(),
      s = ac.createBufferSource(),
      f = ac.createBiquadFilter();
    s.buffer = noise;
    f.frequency.value = i ? 2600 : 185;
    f.frequency.exponentialRampToValueAtTime(i ? 180 : 48, t + d);
    gain.gain.value = volume * (i ? 0.09 : 0.56);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d * (i ? 0.58 : 1.4));
    s.connect(f).connect(gain).connect(master);
    s.start(t);
    s.stop(t + d * 1.5);
  }
  let osc = ac.createOscillator(),
    g = ac.createGain();
  osc.frequency.value = 104;
  osc.frequency.exponentialRampToValueAtTime(28, t + d);
  g.gain.value = volume * 0.34;
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  osc.connect(g).connect(master);
  osc.start();
  osc.stop(t + d);
}
const weapons = [
  ['Kinetic cannon', 3.55, 0.28, 0xffb13c],
  ['Wrecking ball', 6, 0.87, 0xffd792],
  ['Sonic pulse', 8.6, 1.3, 0x57e8ff],
  ['Gravity well', 10, 1.85, 0xc8aaff],
  ['Plasma lance', 2.35, 0.115, 0x57ffba],
  ['Quake driver', 12.5, 2.1, 0xff8642],
  ['Meteor strike', 15, 2.55, 0xff6226],
  ['Vortex', 11, 2.85, 0xc6dded],
  ['Singularity', 17, 3.35, 0x9b7af2],
];
const orb = new T.SphereGeometry(1, 18, 12),
  ring = new T.TorusGeometry(1, 0.022, 6, 48);
function effect(geo, color, p, life, tick, opacity = 1) {
  let obj = new T.Mesh(geo, basic({ color, transparent: true, opacity, depthWrite: false }));
  obj.position.copy(p);
  world.add(obj);
  fx.push({ obj, life, age: 0, tick: (t, dt) => tick(obj, t, dt) });
  return obj;
}
function cue(pitch, duration, level, ratio) {
  if (!ac || !settings.audio || ac.state !== 'running' || status === 'menu') return;
  const t = ac.currentTime,
    source = ac.createOscillator(),
    volume = ac.createGain();
  source.type = 'triangle';
  source.frequency.setValueAtTime(pitch, t);
  source.frequency.exponentialRampToValueAtTime(pitch * ratio, t + duration);
  volume.gain.setValueAtTime(0.0001, t);
  volume.gain.linearRampToValueAtTime(level, t + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  source.connect(volume);
  volume.connect(master);
  source.start();
  source.stop(t + duration + 0.01);
}

//  Scoring, collapse and effects
// Staged arcade destruction. Every hit belongs to one operator and one chain.
let lastGlass = -1,
  dirtyPile = true,
  lastRattle = -1,
  chainLimit = 4.2,
  impacts = [],
  pending = 0,
  finalTime = 0,
  ending = false;
const pulseLight = new T.PointLight(0xffc582, 0, 30);
world.add(pulseLight);
const playable = () => status === 'play' && !ending;
function award(a, hit) {
  let b = a.b,
    pl = hit.pl,
    base = a.kind === 'prop' ? 200 : a.kind === 'slab' ? 550 : 400;
  let cost = mode === 2 && !targets.includes(b);
  let points = cost ? -base : Math.round(base * hit.mult);
  if (cost) penalty += base;
  pl.score += points;
  score += points;
  hit.points += points;
  if (pl.latest === hit) {
    pl.feedback = 0.98;
    pl.confirm = 0.13;
  }
}
function sever(a, center, power, hit, fall = false) {
  if (!a.alive) return;
  a.alive = false;
  let b = a.b;
  b.left--;
  let prop = a.kind === 'prop';
  award(a, hit);
  if (prop) b.dead = true;
  let vel = a.p.clone().sub(center).normalize().multiplyScalar(power);
  if (fall) vel.set(b.sign * 1.4, -2, 0);
  a.v = vel.add(V(rnd() * 4 - 2, fall ? -rnd() * 2 : 2 + rnd() * 4, rnd() * 4 - 2));
  a.rot = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5);
  a.pos = a.p.clone();
  a.age = 0;
  // Fracture whole panels after their initial kick. Window panes detach first.
  a.crumble = a.kind === 'wall' ? 0.06 + rnd() * 0.19 : a.kind === 'slab' ? 0.12 + rnd() * 0.35 : 9;
  if (a.kind === 'wall') {
    for (let o of a.parts) if (o.pane) o.batch.mesh.setMatrixAt(o.id, empty);
    if (!fall && rnd() < 0.28 && sim - lastGlass > 0.09) {
      lastGlass = sim;
      cue(1300 + rnd() * 410, 0.19, 0.027, 0.51);
    }
  }
  active.push(a);
  let count = fall ? 1 : prop ? 12 : 6;
  for (let j = 0; j < count; j++) {
    let g = j % 3 === 0;
    debris(
      a.p.clone().add(V((rnd() - 0.5) * a.w, (rnd() - 0.5) * a.h, (rnd() - 0.5) * a.d)),
      a.v
        .clone()
        .multiplyScalar(0.6)
        .add(V(rnd() * 11 - 5, 7 * rnd(), rnd() * 11 - 5)),
      g ? 0x86abbd : a.color,
      0.11 + rnd() * 0.4,
      g,
    );
  }
  if (fall ? rnd() < 0.08 : rnd() < 0.22) puff(a.p, 2 + rnd() * 2);
  R.shadowMap.needsUpdate = true;
}
function destabilize(b, hit) {
  if (!b.levels || b.dead) return;
  // A missing storey can take out just the remaining crown of the building.
  let first = b.levels;
  for (let level = 0; level < b.levels; level++) {
    let n = 0;
    for (let a of b.cells) if (a.level === level && a.alive) n++;
    if (n <= 6 + (b.id % 3)) {
      first = level;
      break;
    }
  }
  if (first === b.levels) return;
  if (first === 0 && !b.fall) {
    b.owner = hit.pl;
    b.fall = sim + 0.001;
    boom(0.65, 0.83);
  }
  b.sign = hit.pl.pos.x < b.x ? 1 : -1;
  for (let a of b.cells)
    if (a.alive && a.level >= first) {
      let when = sim + 0.11 + (a.level - first) * 0.16 + Math.abs(a.p.z - b.z) * 0.026;
      if (!a.due || a.due > when) {
        a.due = when;
        a.credit = hit;
      }
    }
}
function advanceDamage(dt) {
  pulseLight.intensity *= Math.exp(-14 * dt);
  for (let b of colliders)
    if (!b.dead) {
      if (b.shedding)
        for (let a of b.cells) if (a.alive && a.due && sim >= a.due) sever(a, a.p, 0, a.credit, true);
      if (!b.left) {
        b.dead = true;
        if (b.owner) b.owner.down++;
        boom(0.58, 0.95);
        if (!split && status === 'play') notice(b.name + '  /  DOWN', 1.3);
      }
    }
}
function beginHit(owner, positive) {
  let pl = owner,
    hit = { pl, mult: 1, points: 0 };
  if (positive) {
    pl.chain = sim - pl.last < chainLimit ? pl.chain + 1 : 1;
    pl.best = Math.max(pl.best, pl.chain);
    pl.last = sim;
    hit.mult = mode === 2 ? 1 : 1 + Math.min(5, pl.chain - 1) * 0.2;
  } else {
    pl.chain = 0;
    pl.last = -20;
  }
  pl.latest = hit;
  return hit;
}
// One shared footprint drives both the warning and the actual impact.
function insideBlast(a, p, id, rad) {
  if (id !== 5) return a.box.distanceToPoint(p) <= rad;
  let q = a.box.clampPoint(p, V()).sub(p);
  return Math.hypot(q.x, q.y * 3.5, q.z) <= rad;
}
function risk(pl) {
  if (mode !== 2 || !pl.sight) return 0;
  let good = false,
    spill = false,
    rad = weapons[pl.weapon][1];
  for (let a of cells) {
    if (!a.alive || !insideBlast(a, pl.sight.p, pl.weapon, rad)) continue;
    if (targets.includes(a.b)) good = true;
    else spill = true;
    if (good && spill) return 2;
  }
  return good ? 1 : spill ? -1 : 0;
}
function blast(p, id, owner) {
  let [, rad, , color] = weapons[id];
  if (mode === 4) rad *= 1.35;
  if (status !== 'replay') {
    impacts.push({ id, p: p.clone(), index: owner.i, time: elapsed });
    if (impacts.length > 5000) impacts.shift();
  }
  scar(p, rad);
  let force = id === 3 || id === 8 ? -12 : 8;
  let broken = [],
    changed = new Set();
  for (let a of cells) {
    if (!a.alive) continue;
    if (insideBlast(a, p, id, rad)) broken.push(a);
  }
  let hit = beginHit(
    owner,
    broken.some((a) => mode !== 2 || targets.includes(a.b)),
  );
  if (!broken.length) owner.feedback = 0;
  if (hit.mult > 1 && owner.chain <= 6) cue(345 + 48 * owner.chain, 0.085, 0.041, 1.3);
  for (let a of broken) {
    sever(a, p, force, hit);
    changed.add(a.b);
    if (id === 7) {
      a.v.set((p.z - a.p.z) * 1.9, 10 + rnd() * 8, (a.p.x - p.x) * 1.9);
    }
    if (id === 3) a.v.y += 12;
    if (id === 5) a.v.y += 6;
  }
  for (let b of changed) {
    b.shedding = true;
    destabilize(b, hit);
  }
  for (let a of pieces) {
    let d = a.p.distanceTo(p);
    if (d > rad * 1.7) continue;
    a.sleep = false;
    a.v.addScaledVector(a.p.clone().sub(p).normalize(), force);
    a.v.y += id === 7 ? 17 : 5;
  }
  if (id === 3 || id === 8 || id === 7) {
    let life = id === 7 ? 1.45 : 0.77;
    effect(orb, color, p, life, (o, t, dt) => {
      o.scale.setScalar(0.23 + t * 0.33);
      o.material.opacity = 1 - t;
      let off = V();
      for (let a of pieces) {
        off.copy(p).sub(a.p);
        let r = off.length();
        if (r > rad * 1.4) continue;
        a.sleep = false;
        off.normalize();
        if (id === 7) a.v.addScaledVector(V(off.z + 0.7 * off.x, 1.3, -off.x + 0.7 * off.z), dt * 28);
        else if (t < 0.8) a.v.multiplyScalar(Math.exp(-dt * 5)).addScaledVector(off, dt * 103);
        else a.v.addScaledVector(off, -dt * 155);
      }
    });
  }

  for (let k = 0; k < 24; k++) {
    let vel = V(rnd() - 0.5, rnd() * 0.88, rnd() - 0.5).multiplyScalar(rad * 1.9);
    let obj = effect(cube, 0xffcf65, p, 0.32 + rnd() * 0.46, (o, t, dt) => {
      vel.y -= 18 * dt;
      o.position.addScaledVector(vel, dt);
      o.material.opacity = 1 - t;
    });
    obj.scale.set(0.036, 0.035, 0.27);
    obj.lookAt(p.clone().add(vel));
  }
  puff(p, Math.min(6, rad * 0.64), true);
  puff(p, rad * 0.7);
  boom(id === 4 ? 0.36 : 0.8, id === 4 ? 0.22 : 0.76);
  pulseLight.color.set(color);
  pulseLight.position.copy(p);
  pulseLight.distance = rad * 3;
  pulseLight.intensity = 260;
  effect(orb, id === 8 ? 0x120c24 : color, p, id === 8 ? 0.74 : 0.26, (o, t) => {
    o.scale.setScalar(rad * (id === 8 ? 1 - t : 0.13 + 0.5 * t));
    o.material.opacity = (1 - t) * 0.64;
  });
  for (let i = 0; i < (id === 7 ? 9 : 2); i++) {
    let q = effect(ring, color, p, id === 7 ? 1.9 : 0.48, (o, t) => {
      o.scale.setScalar(id === 7 ? (i + 1) * 0.83 : rad * t);
      o.material.opacity = 1 - t;
      if (id === 7) {
        o.position.y = p.y + i * 1.85 + t * 4;
        o.position.x = p.x + 0.36 * Math.sin(t * 20 + i);
      }
    });
    q.rotation.x = i === 0 || id === 7 ? PI / 2 : 0;
  }
  for (let a of playing) a.shake = Math.min(0.105, (rad * 0.55) / (10 + p.distanceTo(a.pos)));
}
const ray = new T.Ray(),
  hitPoint = V();
function aim(pl) {
  ray.origin.copy(pl.pos);
  ray.direction.set(
    -Math.sin(pl.yaw) * Math.cos(pl.pitch),
    Math.sin(pl.pitch),
    -Math.cos(pl.yaw) * Math.cos(pl.pitch),
  );
  let dist = 135,
    found = null;
  if (ray.direction.y < -0.001) dist = Math.min(dist, -pl.pos.y / ray.direction.y);
  for (let a of cells)
    if (a.alive && ray.intersectBox(a.box, hitPoint)) {
      let q = hitPoint.distanceTo(pl.pos);
      if (q < dist) {
        found = a;
        dist = q;
      }
    }
  return { p: ray.at(dist, V()), a: found, dist };
}
function shoot(pl, to = null) {
  let id = pl.weapon,
    w = weapons[id],
    end = to || aim(pl).p,
    start = pl.pos.clone();
  if (!to) {
    shots.push({ time: elapsed, id, end: end.clone(), start: start.clone(), index: pl.i });
    if (shots.length > 5000) shots.shift();
  }
  if (id === 4 || id === 2) cue(id === 4 ? 940 : 255, 0.13, 0.045, 0.4);
  if (id === 6) cue(635, 0.8, 0.08, 0.18);
  if (id === 8 || id === 3) cue(160, 0.56, 0.092, 2.1);
  pl.cool = pl.cycleTime = w[2] * (mode === 4 ? 0.45 : 1);
  pl.recoil = 1;
  if (id === 6) start = end.clone().add(V(-9, 65, 4));
  else {
    start.y -= 0.19;
    start.x += 0.23 * Math.cos(pl.yaw);
    start.z -= 0.23 * Math.sin(pl.yaw);
  }
  let d = end.clone().sub(start),
    len = d.length(),
    delay = id === 6 ? 0.82 : id === 1 ? Math.min(1.1, len / 53) : 0.065;
  if (id === 1 || id === 6) {
    pending++;
    if (id === 6)
      effect(ring, w[3], end, delay, (o, t) => {
        o.rotation.x = PI / 2;
        o.scale.setScalar(1.5 + 10 * (1 - t));
        o.material.opacity = 0.78;
      }).rotation.x = PI / 2;
    effect(orb, id === 6 ? w[3] : 0x302921, start, delay, (o, t) => {
      o.position.copy(start).lerp(end, Math.min(t, 1));
      o.position.y += Math.sin(t * PI) * 2;
      if (id === 6 && rnd() < 0.55) puff(o.position, 4, true);
      if (t >= 1) {
        pending--;
        blast(end, id, pl);
      }
    }).scale.setScalar(id === 6 ? 2.8 : 1);
    boom(0.55, 0.28);
  } else {
    let o = effect(
      cube,
      w[3],
      start.clone().lerp(end, 0.5),
      0.12,
      (o, t) => (o.material.opacity = 1 - t),
    );
    o.scale.set(0.052, 0.052, len);
    o.lookAt(end);
    blast(end, id, pl);
  }
  if (!to && settings.rumble) {
    let pad =
      split && padList().length === 1 && !pl.i
        ? null
        : padList()[split && padList().length === 1 ? 0 : pl.i];
    try {
      pad?.vibrationActuator
        ?.playEffect('dual-rumble', { duration: 125, weakMagnitude: 0.4, strongMagnitude: 0.55 })
        ?.catch(() => {});
    } catch {}
  }
}

//  Operator and equipment models
const capsule = new T.CapsuleGeometry(0.5, 0.64, 4, 10).scale(1, 1 / 1.64, 1);
function gear(i) {
  let suit = new T.Group(),
    gun = new T.Group(),
    orange = i ? 0x35bcca : 0xf98528;
  const carbon = 0x17232b,
    rubber = 0x1d2122,
    vest = 0x36434b,
    silver = 0xa2b2ad,
    brass = 0xd79d55;
  function add(parent, x, y, z, w, h, d, c, g = cube) {
    let m = new T.Mesh(g, standard({ color: c, roughness: 0.56, metalness: 0.23 }));
    parent.add(m);
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.castShadow = parent !== gun;
    m.receiveShadow = parent !== gun;
    return m;
  }
  function limb(parent, a, b, r, c) {
    let p = a.clone().lerp(b, 0.5),
      shape = add(parent, p.x, p.y, p.z, r, a.distanceTo(b) + r * 0.72, r, c, capsule);
    shape.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    return shape;
  }
  let legs = [],
    knees = [];
  for (let s of [-1, 1]) {
    let hip = new T.Group(),
      knee = new T.Group();
    suit.add(hip);
    hip.position.set(0.113 * s, 0.93, 0.018);
    hip.add(knee);
    knee.position.y = -0.425;
    legs.push(hip);
    knees.push(knee);
    limb(hip, V(0, 0, 0), V(0, -0.4, -0.02), 0.199, vest);
    add(hip, s * 0.081, -0.235, 0.008, 0.076, 0.2, 0.153, carbon);
    add(hip, 0, -0.3, 0, 0.212, 0.035, 0.203, rubber, cylinder);
    limb(knee, V(0, 0, -0.012), V(0, -0.375, 0), 0.158, vest);
    add(knee, 0, -0.018, -0.082, 0.088, 0.116, 0.064, rubber, orb);
    add(knee, 0, -0.213, 0, 0.165, 0.047, 0.164, orange, cylinder);
    add(knee, 0, -0.348, 0, 0.178, 0.174, 0.18, rubber, cylinder);
    add(knee, 0, -0.412, -0.053, 0.184, 0.135, 0.31, carbon, capsule).rotation.x = -0.08;
    add(knee, 0, -0.48, -0.05, 0.183, 0.05, 0.309, rubber);
  }
  add(suit, 0, 0.96, 0, 0.23, 0.15, 0.156, carbon, orb);
  add(suit, 0, 1.23, 0, 0.483, 0.621, 0.334, orange, capsule);
  add(suit, 0, 1.005, 0, 0.517, 0.083, 0.367, rubber, cylinder);
  add(suit, 0, 1.5, -0.022, 0.235, 0.169, 0.235, carbon, cylinder);
  let head = new T.Group();
  suit.add(head);
  head.position.set(0.018, 1.683, -0.046);
  add(head, 0, 0, 0, 0.169, 0.198, 0.176, carbon, orb);
  add(head, 0, 0.006, -0.069, 0.161, 0.127, 0.157, 0x334956, orb).material.metalness = 0.66;
  add(head, 0, 0.072, 0.016, 0.182, 0.157, 0.193, orange, orb);
  add(head, 0, 0.086, -0.028, 0.382, 0.029, 0.456, rubber, cylinder);
  add(head, 0, 0.095, -0.028, 0.39, 0.017, 0.459, orange, cylinder);
  add(head, 0, 0.192, 0.016, 0.085, 0.044, 0.215, orange, capsule);
  add(head, 0, 0.127, 0.181, 0.167, 0.036, 0.02, silver);
  for (let s of [-1, 1]) {
    add(head, s * 0.16, -0.012, 0, 0.046, 0.094, 0.074, rubber, orb);
    add(head, s * 0.19, -0.012, 0, 0.015, 0.059, 0.047, vest, orb);
    limb(suit, V(s * 0.162, 1.436, -0.115), V(s * 0.169, 1.093, 0.13), 0.084, carbon);
    limb(suit, V(s * 0.162, 1.443, 0.007), V(s * 0.119, 1.096, 0.15), 0.081, rubber);
    add(suit, s * 0.28, 1.37, -0.025, 0.128, 0.144, 0.148, orange, orb);
    add(suit, s * 0.28, 1.33, -0.029, 0.238, 0.059, 0.255, silver, cylinder).rotation.z = s * 0.13;
    add(suit, s * 0.229, 0.99, 0.081, 0.086, 0.158, 0.133, carbon);
    let elbow = V(s * 0.295, 1.142, -0.165),
      hand = s < 0 ? V(0.088, 1.352, -0.59) : V(0.211, 1.265, -0.389);
    limb(suit, V(s * 0.279, 1.337, 0), elbow, 0.165, vest);
    limb(suit, elbow, hand, 0.147, orange);
    add(suit, hand.x, hand.y, hand.z, 0.089, 0.099, 0.09, rubber, orb);
  }
  add(suit, 0, 1.248, 0.198, 0.361, 0.453, 0.197, carbon, capsule);
  add(suit, 0, 1.234, 0.286, 0.324, 0.332, 0.112, 0x47555a);
  add(suit, 0, 1.234, 0.347, 0.269, 0.28, 0.028, rubber);
  for (let y of [1.14, 1.174, 1.208]) add(suit, 0, y, 0.371, 0.219, 0.015, 0.014, vest);
  add(suit, 0, 1.32, 0.374, 0.219, 0.039, 0.017, orange);
  add(suit, 0, 1.32, 0.385, 0.149, 0.012, 0.01, 0xfff9d1).material.emissive.setHex(0xffddad);
  add(suit, -0.147, 1.486, 0.23, 0.017, 0.236, 0.017, carbon, cylinder);
  add(suit, 0.178, 1.4, -0.524, 0.192, 0.197, 0.763, carbon);
  add(suit, 0.178, 1.4, -0.909, 0.188, 0.035, 0.188, orange, cylinder).rotation.x = PI / 2;
  for (let j = 0; j < 7; j++) {
    let m = add(
      gun,
      0,
      0,
      -0.47 - j * 0.089,
      0.155 + (j % 2) * 0.036,
      0.102,
      0.155 + (j % 2) * 0.036,
      j === 6 ? orange : 0x253139,
      cylinder,
    );
    m.rotation.x = PI / 2;
  }
  add(gun, 0, -0.032, -0.38, 0.23, 0.205, 0.38, iron);
  add(gun, 0, 0.078, -0.41, 0.14, 0.04, 0.35, orange);
  for (let j = 0; j < 7; j++) add(gun, 0, 0.105, -0.27 - j * 0.036, 0.119, 0.018, 0.018, 0x202228);
  for (let s of [-1, 1]) {
    add(gun, s * 0.1, 0.008, -0.44, 0.034, 0.115, 0.31, orange);
    add(gun, s * 0.059, 0.115, -0.56, 0.017, 0.064, 0.025, 0xbcc7c6);
  }
  add(gun, 0, 0.026, -0.181, 0.174, 0.09, 0.021, 0x10171b);
  for (let j = 0; j < 5; j++) add(gun, -0.055 + j * 0.027, 0.03, -0.167, 0.017, 0.04, 0.009, 0x50ffd3);
  add(gun, -0.098, -0.14, -0.66, 0.12, 0.128, 0.32, 0x34302a);
  add(gun, -0.18, -0.216, -0.48, 0.16, 0.18, 0.37, orange).rotation.y = -0.41;
  for (let j = 0; j < 6; j++) {
    add(gun, -0.111, -0.025, -0.32 - j * 0.04, 0.013, 0.058, 0.015, 0x242d31).rotation.x = 0.35;
  }
  for (let s of [-1, 1]) {
    add(gun, s * 0.061, 0.158, -0.553, 0.02, 0.018, 0.017, 0x5cfff1);
    add(gun, s * 0.093, 0.081, -0.292, 0.016, 0.016, 0.017, 0xc1cccc, orb);
  }
  add(gun, 0, 0.1, -0.87, 0.014, 0.026, 0.012, 0xff7139);
  // Instrumented receiver and interchangeable barrel assemblies.
  let mounts = [],
    lamps = [],
    spinners = [],
    fins = [];
  for (let side of [-1, 1]) {
    add(gun, side * 0.079, 0.077, -0.391, 0.018, 0.051, 0.316, 0x414951);
    for (let j = 0; j < 5; j++) {
      let stud = add(gun, side * 0.079, 0.105, -0.27 - j * 0.056, 0.008, 0.005, 0.008, silver, cylinder);
      stud.rotation.y = j * 0.73;
    }
    add(gun, side * 0.079, 0.053, -0.704, 0.047, 0.048, 0.25, vest, cylinder).rotation.x = PI / 2;
  }
  add(gun, 0, 0.087, -0.32, 0.122, 0.045, 0.202, carbon);
  for (let j = 0; j < 6; j++) {
    let a = add(gun, 0, 0.111, -0.237 - j * 0.022, 0.081, 0.0025, 0.01, silver);
    lamps.push(a);
  }
  for (let j = 0; j < weapons.length; j++) {
    let g = new T.Group(),
      color = weapons[j][3];
    mounts.push(g);
    gun.add(g);
    g.position.set(0, 0, -0.79);
    function detail(x, y, z, w, h, d, c, geo = cube) {
      let a = add(g, x, y, z, w, h, d, c, geo);
      a.castShadow = a.receiveShadow = false;
      return a;
    }
    function coil(z, r, t, c) {
      let a = detail(0, 0, z, r, r, 1, c, ring);
      a.material.emissive.setHex(c);
      a.material.emissiveIntensity = 0.65;
      if (t) detail(0, 0, z - 0.02, r * 2 - 0.006, t, r * 2 - 0.006, vest, cylinder).rotation.x = PI / 2;
    }
    let scale = [0.113, 0.151, 0.127, 0.14, 0.097, 0.133, 0.152, 0.127, 0.146][j];
    let rotor = new T.Group();
    g.add(rotor);
    spinners.push(rotor);
    let count = [0, 4, 5, 3, 2, 6, 3, 4, 5][j];
    fins.push([]);
    for (let k = 0; k < count; k++) {
      let fin = new T.Group();
      rotor.add(fin);
      fin.rotation.z = (TAU * k) / count + (j === 4 ? PI / 2 : 0);
      let z = j === 4 ? -0.21 : -0.08,
        len = j === 4 ? 0.79 : j === 6 ? 0.51 : 0.37;
      for (let [y, h, w, l, c] of [
        [scale, 0.042, 0.048, len, carbon],
        [scale + 0.022, 0.012, 0.025, len * 0.7, color],
      ]) {
        let rail = add(fin, 0, y, z, w, h, l, c);
        rail.castShadow = rail.receiveShadow = false;
        if (c === color) {
          rail.material.emissive.setHex(c);
          rail.material.emissiveIntensity = 0.64;
          fins[j].push(rail);
        }
      }
    }
    if (j !== 4) coil(-0.07, scale, 0.08, color);
    if ([2, 3, 7, 8].includes(j)) {
      for (let k = 1; k <= 3; k++) coil(-0.07 - k * 0.09, scale + k * 0.014, 0, color);
    }
    if ([1, 5, 6].includes(j)) detail(0, 0.02, -0.19, 0.221, 0.194, 0.229, vest);
    if (j === 0 || j === 4)
      for (let side of [-1, 1]) detail(side * 0.089, 0.07, -0.01, 0.029, 0.061, 0.316, brass);
  }
  gun.traverse((obj) => {
    if (obj.material) {
      obj.material.envMap = sky;
      obj.material.envMapIntensity = 0.49;
      obj.material.roughness = 0.4;
      obj.material.metalness = 0.47;
    }
  });
  function kit(pl) {
    let id = pl.weapon,
      c = weapons[id][3],
      q = 1 - Math.max(0, pl.cool) / (pl.cycleTime || 1);
    mounts.forEach((g, k) => (g.visible = k === id));
    if ([3, 7, 8].includes(id)) spinners[id].rotation.z = sim * (1.8 + pl.recoil);
    for (let a of fins[id]) a.material.emissiveIntensity = 0.21 + 1.3 * q;
    lamps.forEach((l, k) => {
      let on = k + 0.9 <= q * 6;
      l.material.color.setHex(on ? c : carbon);
      l.material.emissive.setHex(on ? c : 0);
    });
    head.rotation.x = 0.38 * pl.pitch;
    for (let j = 0; j < 2; j++) {
      let stride = Math.sin(pl.step) * (j ? 1 : -1);
      knees[j].rotation.x = pl.flight ? -0.53 : -Math.max(0, stride) * pl.stride * 0.69;
    }
  }
  world.add(suit);
  gun.scale.setScalar(0.88);
  cam.add(gun);
  return {
    i,
    pos: V(-12 + i * 1.7, 1.88, 23 + i),
    yaw: -0.65,
    pitch: 0.19,
    cool: 0,
    weapon: i,
    score: 0,
    gun,
    suit,
    legs,
    kit,
    stride: 0,
    shake: 0,
    recoil: 0,
    third: false,
    flight: false,
    zoom: false,
  };
}
world.add(cam);
playing = [gear(0), gear(1)];

//  Rounds and menus
const contracts = [
  ['Water Street', [8, 13, 2], 'Spare the cars and streetlights.'],
  ['Front Street', [9, 22, 27], 'Keep the neighboring blocks standing.'],
  ['Second Street', [26, 35, 19], 'Clear the skyline without a penalty.'],
];
let job = 0;
let keys = new Set(),
  fire = false,
  zoom = false,
  mouseX = 0,
  mouseY = 0,
  lastButtons = [[], []],
  panelItems = [],
  selected = 0;
const modes = [
    'Free destruction',
    'Million dollar minute',
    'Precision demolition',
    'Two-player duel',
    'God mode',
  ],
  descs = [
    'Explore 36 buildings with nine weapons. No timer.',
    'Chain hits for up to 2×. Earn $1M in 60 seconds.',
    'Three contracts. Drop marked buildings and spare the rest.',
    '90 seconds • Two pads or mouse + one pad.',
    'Fly freely with amplified weapons and no limits.',
  ];
function padList() {
  try {
    return Array.from(navigator.getGamepads?.() || []).filter((p) => p && p.connected !== false);
  } catch {
    return [];
  }
}
const axis = (v) =>
  Math.abs(v || 0) < 0.155 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - 0.155) / 0.845, 1.46);
function menuMode(n) {
  if (n !== 0) job = 0;
  mode = (mode + n + 5) % 5;
  $('mode').textContent = modes[mode];
  $('desc').textContent = descs[mode];
  $('num').textContent = '0' + (mode + 1) + ' / 05';
  $('record').textContent = mode === 1 && savedBest ? 'Best ' + money(savedBest) : '';
}
function changeLight() {
  light = (light + 1) % 3;
  let k = [1, 1.3, 0.17][light];
  world.backgroundIntensity = k;
  world.fog.color.set([0xecd5c3, 0xc8e5fd, 0x23304b][light]);
  sun.color.set([0xffdfb2, 0xfff8eb, 0x7e9afa][light]);
  sun.intensity = [2.2, 2.5, 0.66][light];
  ambient.intensity = [1.45, 1.68, 0.47][light];
  water.material.uniforms.day.value = k;
  sun.position.y = [93, 174, 80][light];
  adjustLights();
  R.shadowMap.needsUpdate = true;
  $('light').textContent = ['Sunset ◇', 'Day ◇', 'Night ◇'][light];
}
function notice(text, d = 1.7) {
  $('msg').textContent = text;
  noticeTime = d;
}
function reset() {
  for (let a of cells) {
    a.alive = true;
    a.due = 0;
    a.credit = null;
    movePart(a, 0);
  }
  for (let b of buildings) {
    b.owner = null;
    b.dead = false;
    b.shedding = false;
    b.fall = 0;
    b.left = b.cells.length;
  }
  for (let a of decals) {
    world.remove(a);
    a.material.dispose();
  }
  decals.length = 0;
  for (let a of dust) {
    world.remove(a.s);
    a.s.material.dispose();
  }
  for (let f of fx) {
    world.remove(f.obj);
    f.obj.material?.dispose();
  }
  for (let [s] of signs) s.visible = true;
  refreshLights();
  dirtyPile = true;
  lastRattle = lastGlass = -1;
  pending = 0;
  ending = false;
  finalTime = 0;
  pulseLight.intensity = 0;
  pile.fill(0);
  active.length = 0;
  pieces = [];
  dust = [];
  fx = [];
  chunks.count = 0;
  slow = false;
  score = penalty = sim = elapsed = 0;
  R.shadowMap.needsUpdate = true;
  for (let pl of playing) {
    pl.pos.set(-12, 1.88, pl.i ? -23 : 23);
    Object.assign(pl, {
      step: 0,
      stride: 0,
      down: 0,
      chain: 0,
      confirm: 0,
      last: -20,
      best: 0,
      feedback: 0,
      latest: null,
      cycleTime: 0,
      zoom: false,
      sight: null,
      weapon: 0,
      yaw: pl.i ? -PI + 0.65 : -0.65,
      pitch: 0.19,
      third: false,
      flight: mode === 4,
      score: 0,
      cool: 0,
      recoil: 0,
      shake: 0,
    });
    if (pl.flight) pl.pos.y = 12;
  }
}
function clearInput() {
  keys.clear();
  fire = zoom = false;
  mouseX = mouseY = 0;
}
function view(s) {
  for (let id of ['score', 'topright', 'weapon']) $(id).hidden = false;
  document.activeElement?.blur?.();
  status = s;
  if (s === 'play') for (let pl of playing) pl.blockTrigger = true;
  $('menu').hidden = s !== 'menu';
  $('hud').hidden = !['play', 'replay'].includes(s);
  $('dialog').hidden = !['pause', 'results', 'help', 'armory', 'settings'].includes(s);
  clearInput();
  if (s !== 'play' && document.pointerLockElement) document.exitPointerLock();
  if (s === 'play' && needsLock && navigator.userActivation?.isActive) capture();
}

function launch() {
  soundOn();
  reset();
  shots = [];
  impacts = [];
  split = mode === 3;
  targets = mode === 2 ? contracts[job][1].map((i) => colliders[i]) : [];
  if (mode === 2) {
    let p = playing[0];
    if (job === 1) {
      p.pos.set(32, 1.88, -23);
      p.yaw = PI - 0.65;
    }
    if (job === 2) p.pos.set(32, 1.88, 23);
    p.weapon = 4;
  }
  view('play');
  notice(
    [
      padList().length
        ? 'RT FIRE  ·  LT AIM  ·  VIEW ARSENAL'
        : 'CLICK TO FIRE  ·  RIGHT CLICK AIM  ·  TAB ARSENAL',
      '60 S   /   HIT FRESH SECTIONS TO BUILD A CHAIN',
      '0' + (job + 1) + '  /  ' + contracts[job][2].toUpperCase() + '  GREEN = CLEAN',
      '90 S   /   HIGHEST DAMAGE WINS',
      'FLIGHT ACTIVE  ·  ' + (padList().length ? 'A / B' : 'SPACE / C') + ' FOR HEIGHT',
    ][mode],
    3.6,
  );
}
function panel(title, content, items) {
  selected = 0;
  $('panel').innerHTML =
    '<h2>' +
    title +
    '</h2>' +
    content +
    items.map(([name], i) => '<button class="' + (i ? '' : 'on') + '">' + name + '</button>').join('');
  panelItems = items;
  $('panel').scrollTop = 0;
  [...$('panel').querySelectorAll('button')].forEach((b, i) => (b.onclick = items[i][1]));
}
function resume() {
  view('play');
}
function home() {
  job = 0;
  view('menu');
  reset();
  split = false;
  targets = [];
  exterior();
  menuMode(0);
}
function pause() {
  if (status !== 'play') return;
  view('pause');
  panel(
    'Paused',
    '<p>' +
      modes[mode] +
      ' • ' +
      money(score) +
      ' &nbsp; / &nbsp; ' +
      (padList().length
        ? padList().length + ' controller' + (padList().length > 1 ? 's' : '')
        : 'Keyboard + mouse') +
      '</p>',
    [
      ['Resume', resume],
      ...(split ? [] : [['Arsenal', () => armory(playing[0], true)]]),
      ['Controls', help],
      ['Settings', preferences],
      [
        'Time of day',
        () => {
          changeLight();
          notice($('light').textContent);
          resume();
        },
      ],
      ['Restart district', launch],
      [
        'Finish & review',
        () => {
          resume();
          beginEnd();
        },
      ],
      ['Main menu', home],
    ],
  );
}
let backHelp;
function help() {
  backHelp =
    status === 'menu'
      ? home
      : () => {
          resume();
          pause();
        };
  view('help');
  panel(
    'Field manual',
    '<table><tr><td>Action</td><td>Xbox</td><td>Keyboard</td></tr>' +
      [
        'Move / aim|LS / RS|WASD / mouse',
        'Sprint|LS click|Shift',
        'Arsenal (solo)|View|Tab',
        'Settings in menu|View|O',
        'Fire / zoom|RT / LT|Left / right click',
        'Cycle weapons|LB / RB|Q / E or 1–9',
        'Third person|Y|V',
        'Flight on / off|X|F',
        'Ascend / descend|A / B|Space / C',
        'Slow motion (solo)|D-pad ↓|T',
        'Day / night|D-pad ↑|L',
        'Screenshot|RS click|P',
        'Pause|Menu|Esc',
      ]
        .map((s) => '<tr><td>' + s.split('|').join('</td><td>') + '</td></tr>')
        .join('') +
      '</table><p>In a duel, one pad controls the right side. With two pads, the first controls the left. Hit new sections within 4.2 seconds for up to double points. A miss resets the chain. In Precision, red warns of stray damage. Green means a clean shot. Pause and choose Finish & review for a replay.</p><small>Fictional district • Three.js • Poly Haven CC0 • Barlow Condensed</small>',
    [['Back', backHelp]],
  );
}
const money = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
let results = '',
  replayIndex = 0,
  film = 0;
let backPanel;
function preferences() {
  backPanel =
    status === 'menu'
      ? home
      : () => {
          resume();
          pause();
        };
  view('settings');
  function draw(idx) {
    let choices = Object.entries(options).map(([key, [name, values, labels]], i) => {
      let k = values.indexOf(settings[key]);
      return [
        name + '<i>' + labels[k] + '  ›</i>',
        () => {
          settings[key] = values[(k + 1) % values.length];
          try {
            localStorage.setItem('wzh-settings', JSON.stringify(settings));
          } catch {}
          if (master) master.gain.value = settings.audio;
          if (key === 'quality') fit();
          draw(i);
        },
      ];
    });
    panel('Settings', '<p>Choose a setting to cycle through its values.</p>', [
      ...choices,
      ['Back', backPanel],
    ]);
    nav(idx);
  }
  draw(0);
}
const weaponNotes = [
  'Quick bursts for trimming a facade',
  'Heavy arcing impact with a short delay',
  'Wide shockwave for grouped targets',
  'Lifts and pulls debris, then throws it',
  'Tight beam for precise cuts',
  'A broad, shallow wave across one floor',
  'Delayed strike from above',
  'Lifts rubble into a spinning column',
  'Maximum reach with a long recharge',
];
function armory(pl, fromPause = false) {
  if (split || ending) return;
  backPanel = fromPause
    ? () => {
        resume();
        pause();
      }
    : resume;
  view('armory');
  let items = weapons.map(([name, r, c, color], i) => [
    '<span style="color:#' +
      color.toString(16).padStart(6, '0') +
      '">0' +
      (i + 1) +
      '</span> ' +
      name +
      '<em>' +
      weaponNotes[i] +
      '</em><i>' +
      c.toFixed(2) +
      's</i>',
    () => {
      pl.weapon = i;
      resume();
      notice(weaponNotes[i].toUpperCase(), 1.6);
    },
  ]);
  panel('Arsenal', '<small>Choose weapon &nbsp; / &nbsp; recharge time</small>', [
    ...items,
    ['Back', backPanel],
  ]);
  nav(pl.weapon);
}
let heading = '',
  droneAt = V(),
  finalMedal = '',
  nextJob = false;
function beginEnd() {
  ending = true;
  finalTime = 0;
  slow = false;
  clearInput();
  notice('FINAL IMPACTS', 2);
}
function finish() {
  let count = colliders.filter((b) => b.dead).length,
    pl = playing[0],
    pb = mode === 1 && score > savedBest;
  if (pb) {
    savedBest = score;
    try {
      localStorage.setItem('wzh-best-v11', String(savedBest));
    } catch {}
  }
  finalMedal = score >= 1000000 ? 'Gold' : score >= 600000 ? 'Silver' : score >= 250000 ? 'Bronze' : '';
  let marked = targets.filter((b) => b.dead).length;
  nextJob = mode === 2 && marked === 3 && job < 2;
  heading =
    mode === 1
      ? finalMedal
        ? finalMedal + '  /  ' + (score >= 1e6 ? 'Million cleared' : 'Time up')
        : 'Time up'
      : mode === 2
        ? marked === 3
          ? penalty
            ? job === 2
              ? 'All jobs complete'
              : 'Contract complete'
            : 'Flawless contract'
          : 'Contract unfinished'
        : split
          ? pl.score === playing[1].score
            ? 'Draw'
            : 'Player ' + (pl.score > playing[1].score ? '1' : '2') + ' wins'
          : 'District report';
  let row = split
    ? 'Player 1 &nbsp; ' +
      money(pl.score) +
      ' &nbsp; / &nbsp; Player 2 &nbsp; ' +
      money(playing[1].score)
    : mode === 1
      ? (pb ? 'New personal best &nbsp; ' : 'Best &nbsp; ') +
        money(savedBest) +
        ' &nbsp; · &nbsp; Longest chain ' +
        pl.best
      : mode === 2
        ? marked + ' / 3 targets &nbsp; · &nbsp; ' + money(penalty) + ' collateral penalty'
        : 'Longest chain &nbsp; ' + pl.best;
  results =
    '<small>' +
    (mode === 2 ? contracts[job][0] + ' / 0' + (job + 1) : modes[mode]) +
    '</small><h2>' +
    money(score) +
    '</h2><p>' +
    count +
    ' buildings down &nbsp; · &nbsp; ' +
    shots.length +
    ' shots</p><p><i>' +
    row +
    '</i></p>';
  showResults();
}
function showResults() {
  view('results');
  panel(heading, results, [
    ...(nextJob
      ? [
          [
            'Next job  /  ' + contracts[job + 1][0],
            () => {
              job++;
              launch();
            },
          ],
        ]
      : []),
    ['Play again', launch],
    ...(impacts.length ? [['Drone replay', replay]] : []),
    ['Main menu', home],
  ]);
}
let filmDuration = 0;
function replay() {
  if (!impacts.length) return;
  reset();
  film = replayIndex = 0;
  droneAt.copy(impacts[0].p);
  // Cut long pauses between impacts so the action fills the reel.
  let t = 0;
  impacts.forEach((a, i) => {
    if (i) t += Math.min(1.8, a.time - impacts[i - 1].time);
    a.at = t;
  });
  let scale = Math.min(1, 23 / Math.max(1, t));
  impacts.forEach((a) => (a.at = 1.3 + a.at * scale));
  filmDuration = t * scale + 5.3;
  view('replay');
}

//  Inputs and movement
function snap() {
  let a = document.createElement('a');
  a.download = 'Wilmington-Zero-Hour.jpg';
  a.href = R.domElement.toDataURL('image/jpeg', 0.93);
  a.click();
}
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}
$('settings').onclick = preferences;
$('full').onclick = fullscreen;
$('prev').onclick = () => menuMode(-1);
$('next').onclick = $('mode').onclick = () => menuMode(1);
$('help').onclick = help;
$('start').onclick = launch;
$('light').onclick = changeLight;
$('pauseBtn').onclick = () => (status === 'replay' ? showResults() : pause());
function cycle(pl, d) {
  pl.weapon = (pl.weapon + d + 9) % 9;
  if (!split) notice(weaponNotes[pl.weapon].toUpperCase(), 1.35);
}
function nav(n) {
  selected = (selected + n + panelItems.length) % panelItems.length;
  [...$('panel').querySelectorAll('button')].forEach((b, i) => {
    b.classList.toggle('on', i === selected);
    if (i === selected) b.scrollIntoView({ block: 'nearest' });
  });
}
function action(k, pl = playing[0]) {
  if (status === 'menu') {
    if (k === 'Enter') launch();
    if (k === 'KeyO') preferences();
    if (k === 'ArrowLeft') menuMode(-1);
    if (k === 'ArrowRight') menuMode(1);
    if (k === 'KeyH') help();
    if (k === 'KeyL') changeLight();
    return;
  }
  if (status === 'replay') {
    if (k === 'KeyP') snap();
    if (k === 'Escape' || k === 'Enter') showResults();
    return;
  }
  if (status === 'armory' && /^Digit[1-9]$/.test(k)) {
    panelItems[+k[5] - 1][1]();
    return;
  }
  if (status !== 'play') {
    if (k === 'Enter') {
      panelItems[selected]?.[1]();
      return;
    }
    if (k === 'ArrowUp') nav(-1);
    if (k === 'ArrowDown') nav(1);
    if (k === 'Escape' || (k === 'Tab' && status === 'armory'))
      ['armory', 'settings'].includes(status)
        ? backPanel()
        : status === 'help'
          ? backHelp()
          : status === 'results'
            ? home()
            : resume();
    return;
  }
  if (k === 'Escape') return pause();
  if (ending) return;
  if (k === 'Tab') return armory(pl);
  if (k === 'KeyH') help();
  if (k === 'KeyV') pl.third = !pl.third;
  if (k === 'KeyT' && !split) slow = !slow;
  if (k === 'KeyP') snap();
  if (k === 'KeyL') changeLight();
  if (k === 'KeyF') pl.flight = !pl.flight;
  if (k === 'KeyQ' || k === 'KeyE') cycle(pl, k === 'KeyQ' ? -1 : 1);
  if (/^Digit[1-9]$/.test(k)) pl.weapon = +k[5] - 1;
}
onkeydown = (e) => {
  if (['Space', 'Tab', 'Enter', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  keys.add(e.code);
  if (!e.repeat) action(e.code);
};
onkeyup = (e) => keys.delete(e.code);
oncontextmenu = (e) => e.preventDefault();
let needsLock = false;
function wakeSound() {
  if (ac?.state === 'suspended' && settings.audio) ac.resume().catch(() => {});
}
window.addEventListener('pointerdown', wakeSound);
window.addEventListener('keydown', wakeSound);
function capture() {
  try {
    if (!document.pointerLockElement) R.domElement.requestPointerLock?.()?.catch(() => {});
  } catch {}
}
R.domElement.onmousedown = (e) => {
  if (!playable()) return;
  needsLock = true;
  capture();
  if (e.button === 0) fire = true;
  if (e.button === 2) zoom = true;
};
onmouseup = (e) => {
  if (!e.button) fire = false;
  if (e.button === 2) zoom = false;
};
onmousemove = (e) => {
  if (status === 'play' && (document.pointerLockElement || e.buttons)) {
    mouseX += e.movementX;
    mouseY += e.movementY;
  }
};
onwheel = (e) => {
  if (playable()) cycle(playing[0], Math.sign(e.deltaY));
};
window.addEventListener('gamepaddisconnected', () => {
  lastButtons = [[], []];
  pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
onblur = () => {
  clearInput();
  pause();
};
document.onpointerlockchange = () => {
  if (!document.pointerLockElement && status === 'play') pause();
};
let lastPadCount = -1;
function poll(pads) {
  if (!pads.length && lastButtons[0]?.length) lastButtons = [[], []];
  else if (pads.length === 1 && lastButtons[1]?.length) lastButtons[1] = [];
  if (lastPadCount !== pads.length) {
    lastPadCount = pads.length;
    $('pad').textContent = pads.length ? '● XBOX  /  ' + pads.length + ' CONNECTED' : 'KEYBOARD + MOUSE';
    $('hint').textContent = pads.length
      ? 'A PLAY   ·   ← → MODE   ·   Y CONTROLS   ·   VIEW SETTINGS'
      : 'ENTER  PLAY  ·  ← →  MODE  ·  H CONTROLS';
  }
  pads.slice(0, 2).forEach((g, i) => {
    let a = g.buttons.map((b) => b.pressed),
      previous = lastButtons[i],
      edge = (j) => a[j] && !previous[j],
      pl = playing[split && pads.length === 1 ? 1 : i];
    lastButtons[i] = a;
    if (status === 'play' && i && !split) return;
    if (status !== 'play') {
      if (edge(8) && status === 'armory') action('Escape');
      else if (edge(0) || edge(9)) {
        soundOn();
        action('Enter');
      } else if (edge(1)) action('Escape');
      else if (edge(8) && status === 'menu') preferences();
      else if (edge(3) && status === 'menu') help();
      else if (edge(2) && status === 'menu') changeLight();
      else if (edge(12)) action('ArrowUp');
      else if (edge(13)) action('ArrowDown');
      else if (edge(14) || edge(4)) action('ArrowLeft');
      else if (edge(15) || edge(5)) action('ArrowRight');
    } else
      for (let [n, k] of [
        [9, 'Escape'],
        [8, 'Tab'],
        [4, 'KeyQ'],
        [5, 'KeyE'],
        [3, 'KeyV'],
        [2, 'KeyF'],
        [13, 'KeyT'],
        [12, 'KeyL'],
        [11, 'KeyP'],
      ])
        if (edge(n)) {
          action(k, pl);
          break;
        }
  });
}
function control(pl, pad, dt) {
  let k = (x) => (!pl.i && keys.has(x) ? 1 : 0),
    btn = (x) => pad?.buttons[x]?.value || 0,
    ax = (x) => axis(pad?.axes[x]);
  pl.zoom = btn(6) > 0.25 || (!pl.i && zoom);
  let sens = settings.sens * (pl.zoom ? 0.44 : 1);
  pl.yaw -=
    sens * (dt * (ax(2) * 2.74 + k('ArrowRight') - k('ArrowLeft')) + (pl.i ? 0 : mouseX * 0.0022));
  pl.pitch = clamp(
    pl.pitch -
      sens * (dt * (ax(3) * 2.05 + k('ArrowDown') - k('ArrowUp')) + (pl.i ? 0 : mouseY * 0.0022)),
    -1.48,
    1.4,
  );
  if (pad && pl.zoom && !aim(pl).a) {
    let best = 0.995,
      delta = null;
    for (let c of cells) {
      if (!c.alive) continue;
      let v = c.p.clone().sub(pl.pos);
      if (v.lengthSq() > 5900) continue;
      let n = v.normalize().dot(ray.direction);
      if (n > best) {
        delta = v;
        best = n;
      }
    }
    if (delta) {
      let y = Math.atan2(-delta.x, -delta.z) - pl.yaw;
      pl.yaw += Math.atan2(Math.sin(y), Math.cos(y)) * dt * 2.8;
      pl.pitch = mix(pl.pitch, Math.asin(delta.y), dt * 2.8);
    }
  }
  let f = k('KeyW') - k('KeyS') - ax(1),
    s = k('KeyD') - k('KeyA') + ax(0),
    speed = dt * (pl.flight ? 17 : btn(10) || k('ShiftLeft') ? 12 : 7),
    sin = Math.sin(pl.yaw),
    cos = Math.cos(pl.yaw);
  let norm = Math.max(1, Math.hypot(f, s));
  f /= norm;
  s /= norm;
  let p = pl.pos,
    old = p.clone();
  p.x = clamp(p.x + speed * (cos * s - sin * f), pl.flight ? -100 : -27.4, 82);
  p.z = clamp(p.z - speed * (cos * f + sin * s), -88, 88);
  if (pl.flight) p.y = clamp(p.y + dt * 12 * (btn(0) - btn(1) + k('Space') - k('KeyC')), 1.88, 66);
  else {
    p.y = Math.max(1.88, p.y - 17 * dt);
    p.x = Math.max(p.x, -27.4);
  }
  for (let b of colliders)
    if (!b.dead) {
      let [l, r, n, m] = b.rect;
      if (p.x < l - 2 || p.x > r + 2 || p.z < n - 2 || p.z > m + 2) continue;
      // A hole through a facade becomes a real route through the block.
      for (let a of b.cells) {
        if (!a.alive) continue;
        let lo = a.box.min,
          hi = a.box.max;
        if (
          p.x <= lo.x - 0.31 ||
          p.x >= hi.x + 0.31 ||
          p.z <= lo.z - 0.31 ||
          p.z >= hi.z + 0.31 ||
          p.y - 1.7 >= hi.y ||
          p.y + 0.18 <= lo.y
        )
          continue;
        if (old.y - 1.7 >= hi.y - 0.001) p.y = hi.y + 1.701;
        else if (old.y + 0.18 <= lo.y + 0.001) p.y = lo.y - 0.181;
        else if (old.x <= lo.x - 0.31 || old.x >= hi.x + 0.31) p.x = old.x;
        else p.z = old.z;
      }
    }
  pl.step += p.distanceTo(old) * (pl.flight ? 0.3 : 1.53);
  pl.suit.position.copy(p);
  pl.suit.position.y -= 1.85;
  pl.suit.rotation.y = pl.yaw;
  pl.stride = Math.min(1, Math.hypot(f, s));
  pl.legs[0].rotation.x = pl.flight ? 0.14 : Math.sin(pl.step) * 0.52 * pl.stride;
  pl.legs[1].rotation.x = -pl.legs[0].rotation.x;
  pl.cool -= dt;
  pl.shake *= Math.exp(-dt * 9);
  pl.recoil *= Math.exp(-dt * 12);
  if (btn(7) < 0.12) pl.blockTrigger = false;
  if (((!pl.blockTrigger && btn(7) > 0.15) || (!pl.i && (fire || k('KeyZ')))) && pl.cool <= 0) shoot(pl);
}
const cross = document.createElement('style');
cross.textContent =
  '.ret{position:absolute;top:50%;left:50%;width:6px;height:6px;border-radius:50%;transform:translate(-50%,-50%);background:white;box-shadow:0 0 4px black,0 0 0 9px #0002,0 0 0 11px #fff9}.ret.ready{background:#ff8723;box-shadow:0 0 0 10px #0003,0 0 0 12px #ff912d}';
document.head.append(cross);
const ret = playing.map(() => {
  let c = document.createElement('div');
  $('hud').append(c);
  return c;
});

//  HUD and map
const uiCache = {};
function setUI(id, s) {
  if (uiCache[id] !== s) {
    $(id).innerHTML = s;
    uiCache[id] = s;
  }
}
const minimap = $('map').getContext('2d');
const badge = (n) => {
  let o = document.createElement('div');
  o.className = n;
  $('inGame').append(o);
  return o;
};
const marks = [badge('pin'), badge('pin'), badge('pin')];
const detailsHUD = playing.map(() => badge('focus'));
const bar = (value, color = '#ff9637') =>
  '<b class="bar"><b style="width:' +
  Math.round(clamp(value, 0, 1) * 100) +
  '%;background:' +
  color +
  '"></b></b>';
function updateMarkers(pl) {
  if (pl.i) return;
  if (mode === 2) cam.updateMatrixWorld();
  let sides = [0, 0];
  marks.forEach((m, i) => {
    let b = targets[i];
    m.hidden = !b || b.dead;
    if (m.hidden) return;
    let v = V(b.x, b.height + 1.6, b.z),
      dist = Math.round(v.distanceTo(pl.pos));
    let right = (v.x - pl.pos.x) * Math.cos(pl.yaw) - (v.z - pl.pos.z) * Math.sin(pl.yaw) > 0;
    v.project(cam);
    let rear = v.z > 1,
      x = rear ? (right ? 0.94 : -0.94) : v.x;
    let edge = rear || Math.abs(x) > 0.77;
    let y = edge ? 0.26 - sides[Number(right)]++ * 0.164 : clamp(v.y, 0.16, 0.62);
    m.style.left = 50 + clamp(x, -0.77, 0.77) * 50 + '%';
    m.style.top = 50 - y * 50 + '%';
    let label =
      (edge && !right ? '◀ ' : '') + '0' + (i + 1) + ' · ' + dist + 'm' + (edge && right ? ' ▶' : '');
    if (label !== m.textContent) m.textContent = label;
  });
}
function ui() {
  $('inGame').hidden = false;
  $('msg').classList.toggle('raised', playing[0].third && !split);
  let a = playing[0],
    count = colliders.filter((b) => b.dead).length;
  $('hud').className = split ? 'dual' : '';
  let goal = score >= 1e6 ? 'GOLD' : score >= 6e5 ? 'SILVER' : score >= 25e4 ? 'BRONZE' : 'GOAL';
  let scoreLine = split
    ? a.down + ' DOWN'
    : mode === 1
      ? goal + ' / $1M' + bar(score / 1e6)
      : mode === 2
        ? money(penalty) + ' PENALTY'
        : count + ' / 36 BUILDINGS';
  setUI(
    'score',
    '<small>' +
      (mode === 2 ? 'Net score' : split ? 'P1 · Damage' : 'Damage &nbsp;/&nbsp; USD') +
      '</small><h3>' +
      money(split ? a.score : score) +
      '</h3><small>' +
      scoreLine +
      '</small>',
  );
  let place = slow
    ? '◀◀ SLOW MOTION'
    : a.flight
      ? '▲ FREE FLIGHT'
      : a.pos.x < -17
        ? 'RIVERWALK'
        : Math.abs(a.pos.z - 27) < 6
          ? 'MARKET STREET'
          : Math.abs(a.pos.z + 27) < 6
            ? 'PRINCESS STREET'
            : a.pos.x < 10
              ? 'WATER STREET'
              : a.pos.x < 55
                ? 'FRONT STREET'
                : 'SECOND STREET';
  let remaining = Math.max(0, Math.ceil((split ? 90 : 60) - elapsed)),
    timer = (remaining <= 10 ? '<i>' : '') + remaining + ' S' + (remaining <= 10 ? '</i>' : '');
  setUI('compass', split ? 'DUEL &nbsp; ' + timer : place);
  setUI(
    'topright',
    split
      ? '<small>P2 · Damage</small><h3>' +
          money(playing[1].score) +
          '</h3><small>' +
          playing[1].down +
          ' DOWN' +
          '</small>'
      : '<small>' +
          (mode === 2 ? contracts[job][0] + ' · 0' + (job + 1) : modes[mode]) +
          '</small><h3>' +
          (mode === 1
            ? timer
            : mode === 2
              ? targets.filter((b) => b.dead).length + ' / 3'
              : shots.length + (shots.length === 1 ? ' SHOT' : ' SHOTS')) +
          '</h3>',
  );
  $('p2').hidden = !split;
  $('map').hidden = split;
  $('msg').hidden = noticeTime <= 0;
  detailsHUD[1].hidden = !split;
  for (let i = 0; i < (split ? 2 : 1); i++) {
    let pl = playing[i],
      id = split && !i ? 'p2' : 'weapon',
      w = weapons[pl.weapon],
      armed = pl.cool <= 0,
      cool = armed ? 1 : 1 - pl.cool / pl.cycleTime;
    let color = '#' + w[3].toString(16).padStart(6, '0');
    let boost = sim - pl.last < chainLimit && pl.chain && mode !== 2;
    let line = boost
      ? '<div class="combo">' +
        pl.chain +
        (pl.chain === 1 ? ' HIT' : ' HITS') +
        ' &nbsp; ' +
        (1 + Math.min(5, pl.chain - 1) * 0.2).toFixed(1) +
        '×' +
        bar(1 - (sim - pl.last) / chainLimit, '#77f6d4') +
        '</div>'
      : '';
    setUI(
      id,
      line +
        '<small><i>0' +
        (pl.weapon + 1) +
        ' / 09</i> &nbsp; ' +
        (armed ? 'READY' : pl.cool.toFixed(1) + ' S') +
        '</small><h3>' +
        w[0] +
        '</h3>' +
        bar(cool, color),
    );
    let f = detailsHUD[i],
      target = pl.sight?.a?.b;
    f.style.left = (split ? 25 + i * 50 : 50) + '%';
    let alert = risk(pl),
      text = '';
    ret[i].classList.toggle('spill', alert === -1 || alert === 2);
    ret[i].classList.toggle('clear', alert === 1);
    if (pl.feedback > 0 && pl.latest?.points && (!alert || pl.confirm > 0)) {
      text =
        '<strong style="color:' +
        (pl.latest.points > 0 ? '#94ffde' : '#ff8542') +
        '">' +
        (pl.latest.points > 0 ? '+' : '') +
        money(pl.latest.points) +
        '</strong>';
    } else if (target || alert) {
      if (alert) {
        let label = alert === 1 ? 'CLEAN SHOT' : alert === 2 ? 'COLLATERAL RISK' : 'SPARE';
        let name = target && target.levels ? target.name : '';
        text =
          '<span style="color:' +
          (alert === 1 ? '#84ffdb' : '#ff9883') +
          '">' +
          label +
          (name ? ' · ' + name : '') +
          (name ? bar(target.left / target.original, alert === 1 ? '#86ffdf' : '#ff8164') : '') +
          '</span>';
      } else {
        let named = targets.includes(target),
          safe = mode === 2 && !named;
        text =
          '<span>' +
          (safe ? 'SPARE · ' : named ? 'TARGET · ' : '') +
          target.name.toUpperCase() +
          (target.levels
            ? bar(target.left / target.original, safe ? '#ff705a' : named ? '#ff9d36' : '#fff1d1')
            : '') +
          '</span>';
      }
    }
    if (f.label !== text) {
      f.label = text;
      f.innerHTML = text;
    }
  }
  if (!split) drawMap(a);
}
function drawMap(a) {
  const ctx = minimap,
    x = (v) => 66 + v * 1.38,
    z = (v) => 73 + v * 0.8;
  ctx.fillStyle = '#09161efa';
  ctx.fillRect(0, 0, 186, 146);
  ctx.fillStyle = '#224457';
  ctx.fillRect(0, 0, 28, 146);
  for (let b of colliders) {
    let index = targets.indexOf(b);
    ctx.fillStyle = b.dead
      ? '#354042'
      : index >= 0
        ? '#ff922d'
        : b.left < b.original
          ? '#bc8968'
          : '#b9b2a7';
    ctx.fillRect(x(b.x) - 8.5, z(b.z) - 4.4, 17, 8.8);
    if (index >= 0 && !b.dead) {
      ctx.fillStyle = '#111';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(index + 1, x(b.x) - 3, z(b.z) + 3.4);
    }
  }
  ctx.save();
  ctx.translate(clamp(x(a.pos.x), 6, 180), clamp(z(a.pos.z), 6, 140));
  ctx.rotate(-a.yaw);
  ctx.fillStyle = '#69f6df44';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 28, -2.24, -0.9);
  ctx.fill();
  ctx.fillStyle = '#7bffdf';
  ctx.strokeStyle = '#050e13';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(5, 5);
  ctx.lineTo(0, 3);
  ctx.lineTo(-5, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

//  Camera and reflections
function render(pl, i) {
  let w = split ? W / 2 : W;
  cam.aspect = w / H;
  cam.fov = pl.zoom ? 39 : 71;
  cam.updateProjectionMatrix();
  cam.position.copy(pl.pos);
  cam.rotation.order = 'YXZ';
  cam.rotation.set(
    pl.pitch + pl.shake * settings.motion * (rnd() - 0.5) + pl.recoil * 0.007 * settings.motion,
    pl.yaw + pl.shake * settings.motion * (rnd() - 0.5),
    0,
    'YXZ',
  );
  for (let q of playing) {
    q.gun.visible = q === pl && !pl.third && !pl.zoom;
    q.suit.visible = q === pl ? pl.third : split;
  }
  if (pl.third) {
    let goal = aim(pl).p;
    cam.translateZ(pl.zoom ? 6.2 : 5.12);
    cam.translateX(Math.min(0.97, cam.aspect * 0.9));
    cam.position.y = Math.max(1.4, cam.position.y + 0.84);
    let dir = cam.position.clone().sub(pl.pos),
      len = dir.length();
    ray.origin.copy(pl.pos);
    ray.direction.copy(dir.normalize());
    for (let a of cells)
      if (a.alive && ray.intersectBox(a.box, hitPoint))
        len = Math.min(len, pl.pos.distanceTo(hitPoint) - 0.18);
    cam.position.copy(pl.pos).addScaledVector(dir, Math.max(0.02, len));
    if (len < 1.1) pl.suit.visible = false;
    cam.lookAt(goal);
  }
  pl.kit(pl);
  pl.gun.position.set(
    Math.min(0.244, 0.25 * cam.aspect),
    -0.258 + pl.recoil * 0.017,
    -0.15 + 0.07 * pl.recoil,
  );
  pl.gun.rotation.x = pl.recoil * 0.07;
  pl.gun.position.y += Math.sin(pl.step) * 0.009 * settings.motion;
  for (let id of [6, 8, 16, 19]) pl.gun.children[id].material.color.set(weapons[pl.weapon][3]);
  pl.sight = aim(pl);
  ret[i].hidden = false;
  ret[i].style.left = (split ? 25 + 50 * i : 50) + '%';
  ret[i].className = 'ret' + (pl.sight.a ? ' ready' : '') + (pl.confirm > 0 ? ' hit' : '');
  updateMarkers(pl);
  riverReflection();
  R.setViewport(i * w, 0, w, H);
  R.setScissor(i * w, 0, w, H);
  R.setScissorTest(true);
  R.clear();
  R.render(world, cam);
  R.setScissorTest(false);
}
const mirrorCam = new T.PerspectiveCamera(),
  mirrorTarget = new T.WebGLRenderTarget(640, 360);
mirrorTarget.texture.colorSpace = T.SRGBColorSpace;
function riverReflection() {
  let u = water.material.uniforms;
  u.reflectOn.value = 0;
  if (
    settings.quality === 0 ||
    (split && status === 'play') ||
    cam.position.x > 2 ||
    (cam.position.x > -18 && cam.getWorldDirection(V()).x > 0)
  )
    return;
  let d = cam.getWorldDirection(V());
  d.y *= -1;
  mirrorCam.position.copy(cam.position);
  mirrorCam.position.y = -1.44 - cam.position.y;
  mirrorCam.up.copy(cam.up);
  mirrorCam.up.y *= -1;
  mirrorCam.lookAt(mirrorCam.position.clone().add(d));
  mirrorCam.projectionMatrix.copy(cam.projectionMatrix);
  mirrorCam.updateMatrixWorld();
  u.mirrorVP.value.multiplyMatrices(mirrorCam.projectionMatrix, mirrorCam.matrixWorldInverse);
  water.visible = false;
  let gv = playing.map((p) => p.gun.visible);
  playing.forEach((p) => (p.gun.visible = false));
  R.setRenderTarget(mirrorTarget);
  R.clear();
  R.render(world, mirrorCam);
  R.setRenderTarget(null);
  water.visible = true;
  playing.forEach((p, i) => (p.gun.visible = gv[i]));
  u.mirrorTex.value = mirrorTarget.texture;
  u.reflectOn.value = 1;
}

//  Main loop and drone replay
function exterior() {
  for (let p of playing) {
    p.suit.visible = p.gun.visible = false;
  }
  for (let x of ret) x.hidden = true;
  cam.aspect = W / H;
  cam.fov = 57;
  cam.updateProjectionMatrix();
  if (status === 'replay') {
    let t = Math.sin(film * 0.32) * 0.63,
      x = clamp(droneAt.x, -26, 80),
      z = clamp(droneAt.z, -82, 82);
    cam.position.set(x - 28 * Math.cos(t), 28 + Math.max(0, droneAt.y * 0.62), z + 28 * Math.sin(t));
    cam.lookAt(x, clamp(droneAt.y, 4, 25), z);
  } else {
    cam.position.set(
      -36 + Math.sin(tourTime * 0.083) * 2,
      12 + Math.sin(tourTime * 0.11),
      49 + Math.cos(tourTime * 0.06) * 3,
    );
    cam.lookAt(-10, 6, -9);
  }
  riverReflection();
  R.setViewport(0, 0, W, H);
  R.clear();
  R.render(world, cam);
}
function step(dt, real, pads) {
  noticeTime -= dt;
  if (!ending) {
    elapsed += real;
    if ((mode === 1 && elapsed >= 60) || (split && elapsed >= 90)) beginEnd();
    else {
      control(playing[0], split && pads.length === 1 ? null : pads[0], dt);
      if (split) control(playing[1], pads.length === 1 ? pads[0] : pads[1], dt);
    }
  }
  mouseX = mouseY = 0;
  for (let p of playing) {
    p.confirm -= dt;
    p.feedback -= dt;
  }
  update(dt * (slow ? 0.27 : 1));
  if (!ending && mode === 2 && targets.every((b) => b.dead)) beginEnd();
  if (ending) {
    finalTime += dt;
    if (
      finalTime > 0.65 &&
      !pending &&
      !colliders.some((b) => !b.dead && b.shedding && b.cells.some((a) => a.alive && a.due))
    )
      finish();
  }
}
function drone(dt) {
  film += dt;
  let batchLimit = 8;
  while (batchLimit-- > 0 && replayIndex < impacts.length && impacts[replayIndex].at <= film) {
    let s = impacts[replayIndex++];
    blast(s.p, s.id, playing[s.index]);
  }
  let next = impacts[Math.min(replayIndex, impacts.length - 1)],
    last = impacts[Math.max(0, replayIndex - 1)];
  let target = next.at - film < 0.34 ? next.p : last.p;
  if (target.distanceTo(droneAt) > 43) droneAt.copy(target);
  else droneAt.lerp(target, 1 - Math.exp(-dt * 6));
  update(dt);
  exterior();
  for (let i of ['map', 'score', 'topright', 'p2', 'weapon', 'msg', 'inGame']) $(i).hidden = true;
  $('hud').className = 'film';
  setUI(
    'compass',
    film < 1.3
      ? 'BEFORE / RIVER DISTRICT'
      : film > filmDuration - 2
        ? 'AFTER / RIVER DISTRICT'
        : 'DRONE REPLAY  ·  ESC / B TO EXIT',
  );
  if (film > filmDuration) showResults();
}
function frame(){
  let realtime = clock.getDelta(),
    dt = Math.min(0.071, realtime),
    pads = padList();
  poll(pads);
  water.material.uniforms.time.value += dt;
  if (status === 'menu') {
    tourTime += dt;
    exterior();
  } else if (status === 'play') {
    step(dt, Math.min(realtime, 0.5), pads);
    ret[1].hidden = true;
    render(playing[0], 0);
    if (split) render(playing[1], 1);
    ui();
  } else if (status === 'replay') drone(dt);
  requestAnimationFrame(frame);
}
Promise.all([
  document.fonts.load('108px Heavy'),
  ...textures.map(
    (t) =>
      new Promise((r) => {
        function loaded() {
          if (t.image) r();
          else setTimeout(loaded, 30);
        }
        loaded();
        setTimeout(r, 4500);
      }),
  ),
])
  .then(() => {
    town();
    reset();
    menuMode(0);
    exterior();
    $('load').hidden = true;
    frame();
  })
  .catch((e) => {
    $('load').textContent = e.message;
    console.error(e);
  });
