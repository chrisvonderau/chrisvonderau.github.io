// Renderer + image pipeline with three honest quality tiers and automatic step-down.
//
//   scene ──► HDR target (half float, MSAA on Medium/High, depth texture on High)
//         ──► ambient occlusion (High: half-res, depth-only, depth-aware blur)
//         ──► bloom (dual-filter down/up chain, soft-knee threshold, half-res start)
//         ──► one final pass: AO · bloom · light shafts · exposure · ACES/AgX tone map · filmic grade ·
//             vignette · film grain · sRGB           (Low adds a small FXAA pass because it has no MSAA)
//
// Everything public that existed before is unchanged: QUALITY, Renderer.suggest(), setQuality(), bind(),
// setBloom({strength, radius, threshold}), setExposure(), resize(), sample(), render(), .three, .q, .level.
import * as THREE from 'three';

export const QUALITY = {
  //            cap on devicePixelRatio │ sun shadow cascades (px each, reach in metres, PCF radius) │ post
  low:    { label: 'Low',    pixelRatio: 1.25, shadows: true, shadowSize: 768,  shadowFar: 44, shadowRadius: 1.6, bloom: true, bloomLevels: 4, ao: false, msaa: 0, fxaa: true,  shafts: false, grain: 0.022, skyDetail: 0, particles: 0.45, drawDist: 0.75, anisotropy: 2, envSize: 128, blob: true, charShadows: false, realTex: 512, realNormals: false },
  medium: { label: 'Medium', pixelRatio: 1.5,  shadows: true, shadowSize: 1280, shadowFar: 72, shadowRadius: 2.0, bloom: true, bloomLevels: 5, ao: false, msaa: 2, fxaa: false, shafts: true,  grain: 0.028, skyDetail: 1, particles: 0.75, drawDist: 1.0,  anisotropy: 4, envSize: 256, blob: true, charShadows: true },
  high:   { label: 'High',   pixelRatio: 2.0,  shadows: true, shadowSize: 2048, shadowFar: 96, shadowRadius: 2.4, bloom: true, bloomLevels: 6, ao: true,  msaa: 4, fxaa: false, shafts: true,  grain: 0.03,  skyDetail: 2, particles: 1.0,  drawDist: 1.0,  anisotropy: 8, envSize: 256, blob: false, charShadows: true },
};
const ORDER = ['low', 'medium', 'high'];
/** The quality block in force right now, for modules that build things between quality changes (characters, props). */
export const live = { q: QUALITY.medium };
const SCALES = [1, 0.85, 0.7];      // dynamic resolution steps used once we are already on Low

// ───────────────────────────────────────────────────────────── shaders
const FS_VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const PREFILTER_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; uniform sampler2D tMap; uniform vec2 uTexel; uniform float uThreshold, uKnee;
vec3 pre(vec3 c){
  c = clamp(c, vec3(0.0), vec3(24.0));
  float br = max(c.r, max(c.g, c.b));
  float soft = clamp(br - uThreshold + uKnee, 0.0, 2.0 * uKnee); soft = soft * soft / (4.0 * uKnee + 1e-4);
  return c * (max(soft, br - uThreshold) / max(br, 1e-4));
}
float karis(vec3 c){ return 1.0 / (1.0 + dot(c, vec3(0.2126, 0.7152, 0.0722))); }
void main(){
  vec3 a = pre(texture2D(tMap, vUv + uTexel * vec2(-1.0, -1.0)).rgb), b = pre(texture2D(tMap, vUv + uTexel * vec2(1.0, -1.0)).rgb);
  vec3 c = pre(texture2D(tMap, vUv + uTexel * vec2(-1.0, 1.0)).rgb), d = pre(texture2D(tMap, vUv + uTexel * vec2(1.0, 1.0)).rgb);
  float wa = karis(a), wb = karis(b), wc = karis(c), wd = karis(d);       // tames single hot pixels ("fireflies")
  gl_FragColor = vec4((a * wa + b * wb + c * wc + d * wd) / (wa + wb + wc + wd), 1.0);
}`;
const DOWN_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; uniform sampler2D tMap; uniform vec2 uTexel;
void main(){
  vec3 s = texture2D(tMap, vUv).rgb * 4.0;
  s += texture2D(tMap, vUv + uTexel * vec2(-1.0, -1.0)).rgb; s += texture2D(tMap, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  s += texture2D(tMap, vUv + uTexel * vec2(-1.0, 1.0)).rgb;  s += texture2D(tMap, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(s * 0.125, 1.0);
}`;
const UP_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; uniform sampler2D tMap; uniform vec2 uTexel; uniform float uScatter;
void main(){
  vec3 s = texture2D(tMap, vUv + uTexel * vec2(-2.0, 0.0)).rgb + texture2D(tMap, vUv + uTexel * vec2(2.0, 0.0)).rgb
         + texture2D(tMap, vUv + uTexel * vec2(0.0, -2.0)).rgb + texture2D(tMap, vUv + uTexel * vec2(0.0, 2.0)).rgb;
  s += (texture2D(tMap, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tMap, vUv + uTexel * vec2(1.0, 1.0)).rgb
      + texture2D(tMap, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tMap, vUv + uTexel * vec2(1.0, -1.0)).rgb) * 2.0;
  gl_FragColor = vec4(s / 12.0, uScatter);     // alpha-blended over the sharper level below it
}`;

// Depth-only ambient occlusion (scalable-AO estimator), rendered at half resolution.
const AO_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uProjInv; uniform vec2 uTexel; uniform float uRadius, uProjScale, uAspect, uIntensity;
// positions are rebuilt at exact depth-texel centres: a half-texel mismatch tilts every grazing plane and bands the result
vec3 vpos(vec2 uv){ uv = (floor(uv / uTexel) + 0.5) * uTexel; float d = texture2D(tDepth, uv).x; vec4 v = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main(){
  float d = texture2D(tDepth, (floor(vUv / uTexel) + 0.5) * uTexel).x;
  if (d >= 0.99999) { gl_FragColor = vec4(1.0, 1e4, 0.0, 1.0); return; }
  vec3 p = vpos(vUv);
  vec3 r = vpos(vUv + vec2(uTexel.x, 0.0)) - p, l = p - vpos(vUv - vec2(uTexel.x, 0.0));
  vec3 u = vpos(vUv + vec2(0.0, uTexel.y)) - p, dn = p - vpos(vUv - vec2(0.0, uTexel.y));
  vec3 dx = abs(r.z) < abs(l.z) ? r : l, dy = abs(u.z) < abs(dn.z) ? u : dn;
  vec3 n = normalize(cross(dx, dy));
  float rUv = min(uRadius * uProjScale / max(0.2, -p.z), 0.055);      // sample disc radius in vertical UV units
  float ang = ign(gl_FragCoord.xy) * 6.2831853, occ = 0.0, R2 = uRadius * uRadius;
  for (int i = 0; i < 12; i++) {
    float t = (float(i) + 0.5) / 12.0, a = ang + t * 6.2831853 * 3.7;
    vec2 o = vec2(cos(a) / uAspect, sin(a)) * rUv * (0.12 + 0.88 * sqrt(t));
    vec3 v = vpos(vUv + o) - p; float vv = dot(v, v), vn = dot(v, n) - 0.02 * (-p.z) - 0.015;
    float f = max(R2 - vv, 0.0); occ += f * f * f * max(vn / (vv + 0.012), 0.0);
  }
  float ao = max(0.0, 1.0 - occ * uIntensity * 5.0 / (R2 * R2 * R2 * 12.0));
  ao = mix(ao, 1.0, smoothstep(45.0, 90.0, -p.z));                     // fades with distance, where it would only add noise
  gl_FragColor = vec4(ao, -p.z, 0.0, 1.0);
}`;
const AO_BLUR_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; uniform sampler2D tMap; uniform vec2 uDir;
void main(){
  vec2 c = texture2D(tMap, vUv).rg; float sum = c.r * 0.3, w = 0.3;
  for (int i = -4; i <= 4; i++) { if (i == 0) continue; vec2 s = texture2D(tMap, vUv + uDir * float(i) * 1.5).rg;
    float k = (1.0 - abs(float(i)) * 0.17) * max(0.0, 1.0 - abs(s.g - c.g) / (0.08 * c.g + 0.05)); sum += s.r * k; w += k; }
  gl_FragColor = vec4(sum / w, c.g, 0.0, 1.0);
}`;

const FINAL_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene, tBloom, tAO, tShaft;
uniform float uBloom, uExposure, uTime, uGrain, uVignette, uContrast, uSaturation, uAO, uAspect, uFade;
uniform vec3 uShadowTint, uHighTint, uShaftColor; uniform vec3 uSun;   // xy = sun position in UV, z = strength (0 when behind the camera)
vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 aces(vec3 c){
  const mat3 I = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 O = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  return clamp(O * RRTAndODTFit(I * (c / 0.6)), 0.0, 1.0);
}
vec3 agx(vec3 c){
  const mat3 I = mat3(0.856627153315983, 0.137318972929847, 0.11189821299995, 0.0951212405381588, 0.761241990602591, 0.0767994186031903, 0.0482516061458583, 0.101439036467562, 0.811302368396859);
  const mat3 O = mat3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826, -0.11060664309660323, 1.157823702216272, -0.11060664309660294, -0.016493938717834573, -0.016493938717834257, 1.2519364065950405);
  c = I * c; c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0.0, 1.0);
  vec3 x2 = c * c, x4 = x2 * x2;
  c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + 0.4298 * x2 + 0.1191 * c - 0.00232;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = pow(max(c, 0.0), vec3(1.35)); c = l + 1.4 * (c - l);   // "punchy" look
  c = O * c; return pow(clamp(c, 0.0, 1.0), vec3(2.2));
}
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main(){
  vec3 col = max(texture2D(tScene, vUv).rgb, 0.0);
#ifdef USE_AO
  col *= mix(1.0, texture2D(tAO, vUv).r, uAO);
#endif
  col += texture2D(tBloom, vUv).rgb * uBloom;
#ifdef USE_SHAFTS
  if (uSun.z > 0.001) {                                  // a short radial smear of the bright-pass toward the sun
    vec2 d = (uSun.xy - vUv); vec3 acc = vec3(0.0); float j = hash(gl_FragCoord.xy + uTime) / 10.0;
    for (int i = 0; i < 10; i++) { float t = (float(i) / 10.0 + j) * 0.82; vec2 uv = vUv + d * t; acc += texture2D(tShaft, uv).rgb * (1.0 - t * 0.9); }
    float near = exp(-dot(d * vec2(uAspect, 1.0), d * vec2(uAspect, 1.0)) * 2.4);
    col += acc * 0.1 * uSun.z * near * uShaftColor;
  }
#endif
  col *= uExposure;
#ifdef TONE_AGX
  col = agx(col);
#else
  col = aces(col);
#endif
  // filmic grade: split-tone by luminance, S-curve around mid grey, saturation
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col *= mix(uShadowTint, uHighTint, smoothstep(0.0, 0.75, l));
  col = mix(vec3(l), col, uSaturation);
  col = clamp(col, 0.0, 1.0);
  col = mix(col, col * col * (3.0 - 2.0 * col), uContrast);
  vec2 q = (vUv - 0.5) * vec2(mix(1.0, uAspect, 0.35), 1.0);
  col *= 1.0 - uVignette * smoothstep(0.32, 1.05, length(q) * 1.25);
  col = mix(col * 12.92, 1.055 * pow(max(col, vec3(1e-5)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), col));
  float g = hash(gl_FragCoord.xy + fract(uTime * 7.31) * 173.0) - 0.5;
  col += g * uGrain * (1.0 - 0.6 * l);                   // grain doubles as dither against banding
  col *= uFade;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
const FXAA_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; uniform sampler2D tMap; uniform vec2 uTexel;
void main(){
  vec3 nw = texture2D(tMap, vUv + vec2(-1.0, -1.0) * uTexel).rgb, ne = texture2D(tMap, vUv + vec2(1.0, -1.0) * uTexel).rgb;
  vec3 sw = texture2D(tMap, vUv + vec2(-1.0, 1.0) * uTexel).rgb, se = texture2D(tMap, vUv + vec2(1.0, 1.0) * uTexel).rgb;
  vec3 m = texture2D(tMap, vUv).rgb; const vec3 L = vec3(0.299, 0.587, 0.114);
  float lnw = dot(nw, L), lne = dot(ne, L), lsw = dot(sw, L), lse = dot(se, L), lm = dot(m, L);
  float lmin = min(lm, min(min(lnw, lne), min(lsw, lse))), lmax = max(lm, max(max(lnw, lne), max(lsw, lse)));
  vec2 dir = vec2(-((lnw + lne) - (lsw + lse)), (lnw + lsw) - (lne + lse));
  float red = max((lnw + lne + lsw + lse) * 0.03125, 0.0078125);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + red), -8.0, 8.0) * uTexel;
  vec3 a = 0.5 * (texture2D(tMap, vUv + dir * (1.0 / 3.0 - 0.5)).rgb + texture2D(tMap, vUv + dir * (2.0 / 3.0 - 0.5)).rgb);
  vec3 b = a * 0.5 + 0.25 * (texture2D(tMap, vUv - dir * 0.5).rgb + texture2D(tMap, vUv + dir * 0.5).rgb);
  float lb = dot(b, L);
  gl_FragColor = vec4((lb < lmin || lb > lmax) ? a : b, 1.0);
}`;

const pass = (frag, uniforms, extra = {}) => new THREE.ShaderMaterial(Object.assign({ vertexShader: FS_VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false, fog: false }, extra));

export const GRADE_DEFAULT = { contrast: 0.22, saturation: 1.06, shadows: 0xf2f6ff, highlights: 0xfffaf2, vignette: 0.26, tone: 'aces' };

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.three = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;      // only used by the no-post fallback; the final pass tone-maps otherwise
    r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.setClearColor(0x04070d, 1);
    this.level = 'medium';
    this.q = QUALITY.medium;
    this.auto = true;
    this.onQualityChange = null;     // (levelName, q) => void
    this.scale = 0;                  // index into SCALES (dynamic resolution, Low only)
    this._acc = 0; this._n = 0; this._grace = 6; this._slow = 0;
    this.composer = null;            // kept for compatibility: truthy while the post pipeline is live
    this._post = null; this._scene = null; this._camera = null;
    this.postEnabled = !/[?&]post=0/.test(location.search);
    this.bloomParams = { strength: 0.55, radius: 0.6, threshold: 0.82 };
    this.exposure = 1; this.grade = Object.assign({}, GRADE_DEFAULT);
    this.sun = new THREE.Vector3(0.5, 0.5, 0); this.shaftColor = new THREE.Color(0xffffff); this.fadeLevel = 1;
    this.time = 0; this.width = 1; this.height = 1;
    this._quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)), null);
    this._quad.frustumCulled = false; this._quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 250));
    this.resize();
  }

  /** Guess a sensible starting level for the device. */
  static suggest() {
    const ua = navigator.userAgent || '';
    const mobile = /iPhone|iPad|iPod|Android/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua));
    const small = Math.min(window.innerWidth, window.innerHeight) < 500;
    if (mobile && small) return 'low';
    if (mobile) return 'medium';
    return (navigator.hardwareConcurrency || 4) >= 8 ? 'high' : 'medium';
  }

  setQuality(level, { auto } = {}) {
    if (!QUALITY[level]) level = 'medium';
    if (auto !== undefined) this.auto = auto;
    this.level = level; this.q = live.q = QUALITY[level]; this.scale = 0;
    const r = this.three;
    r.shadowMap.enabled = this.q.shadows;
    r.shadowMap.needsUpdate = true;
    this._disposePost();
    this.resize();
    this._acc = 0; this._n = 0; this._slow = 0; this._grace = 5;
    if (this._scene) this._applyToScene(this._scene);
    if (this.onQualityChange) this.onQualityChange(level, this.q);
  }

  /** Called by the scene manager whenever the active scene/camera changes. */
  bind(scene, camera) {
    this._scene = scene; this._camera = camera;
    if (scene) this._applyToScene(scene);
    this._grace = 6; this._acc = 0; this._n = 0; this._slow = 0;
  }

  _applyToScene(scene) {
    const q = this.q;
    scene.traverse((o) => {
      if (o.isSunLight || o.isDirectionalLight || o.isSpotLight) {
        if (o.userData.castsShadow === undefined) o.userData.castsShadow = o.castShadow;
        o.castShadow = o.userData.castsShadow && q.shadows;
        if (o.castShadow && o.shadow.mapSize.x !== q.shadowSize) {
          o.shadow.mapSize.set(q.shadowSize, q.shadowSize);
          if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; }
        }
        if (o.isSunLight) { o.shadow.radius = q.shadowRadius; if (o.userData.onQuality) o.userData.onQuality(q); }
      }
      if (o.userData.onQuality && !o.isLight) o.userData.onQuality(q);
      if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) m.needsUpdate = true; }
    });
  }

  // ───────────────────────────────────────────────────────── post pipeline
  _disposePost() {
    const p = this._post; if (!p) { this.composer = null; return; }
    for (const rt of p.targets) rt.dispose();
    if (p.depth) p.depth.dispose();
    for (const k in p.mats) p.mats[k].dispose();
    this._post = null; this.composer = null;
  }

  _ensurePost() {
    if (this._post || !this.postEnabled || this._postFailed) return this._post;
    try {
      const r = this.three, q = this.q, pr = r.getPixelRatio();
      const W = Math.max(8, Math.round(this.width * pr)), H = Math.max(8, Math.round(this.height * pr));
      const gl = r.getContext();
      if (!r.capabilities.isWebGL2 && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float targets');
      if (r.capabilities.isWebGL2 && !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float targets');
      const targets = [], mk = (w, h, o = {}) => { const rt = new THREE.WebGLRenderTarget(Math.max(2, w), Math.max(2, h), Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }, o)); targets.push(rt); return rt; };
      const samples = Math.min(q.msaa, r.capabilities.maxSamples || 0);
      const scene = mk(W, H, { depthBuffer: true, samples });
      let depth = null;
      if (q.ao) { depth = new THREE.DepthTexture(W, H); depth.type = THREE.UnsignedIntType; depth.minFilter = depth.magFilter = THREE.NearestFilter; scene.depthTexture = depth; }
      const mips = []; let w = W >> 1, h = H >> 1;
      for (let i = 0; i < q.bloomLevels && w >= 4 && h >= 4; i++) { mips.push(mk(w, h)); w >>= 1; h >>= 1; }
      const p = this._post = { W, H, targets, depth, scene, mips, mats: {} };
      if (q.ao) { p.aoA = mk(W >> 1, H >> 1, { minFilter: THREE.LinearFilter }); p.aoB = mk(W >> 1, H >> 1); }
      if (q.fxaa) p.ldr = mk(W, H, { type: THREE.UnsignedByteType });
      const u = (v) => ({ value: v });
      p.mats.pre = pass(PREFILTER_FRAG, { tMap: u(null), uTexel: u(new THREE.Vector2()), uThreshold: u(0.82), uKnee: u(0.4) });
      p.mats.down = pass(DOWN_FRAG, { tMap: u(null), uTexel: u(new THREE.Vector2()) });
      p.mats.up = pass(UP_FRAG, { tMap: u(null), uTexel: u(new THREE.Vector2()), uScatter: u(0.7) }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
      if (q.ao) {
        p.mats.ao = pass(AO_FRAG, { tDepth: u(depth), uProjInv: u(new THREE.Matrix4()), uTexel: u(new THREE.Vector2(1 / W, 1 / H)), uRadius: u(0.6), uProjScale: u(1), uAspect: u(W / H), uIntensity: u(1.25) });
        p.mats.aoBlur = pass(AO_BLUR_FRAG, { tMap: u(null), uDir: u(new THREE.Vector2()) });
      }
      const defines = {}; if (q.ao) defines.USE_AO = ''; if (q.shafts && mips.length > 2) defines.USE_SHAFTS = ''; if (this.grade.tone === 'agx') defines.TONE_AGX = '';
      p.tone = this.grade.tone;
      p.mats.final = pass(FINAL_FRAG, { tScene: u(scene.texture), tBloom: u(mips[0].texture), tAO: u(p.aoA ? p.aoA.texture : null), tShaft: u(mips[Math.min(2, mips.length - 1)].texture),
        uBloom: u(0.5), uExposure: u(1), uTime: u(0), uGrain: u(q.grain), uVignette: u(0.25), uContrast: u(0.2), uSaturation: u(1), uAO: u(1), uAspect: u(W / H), uFade: u(1),
        uShadowTint: u(new THREE.Color(1, 1, 1)), uHighTint: u(new THREE.Color(1, 1, 1)), uShaftColor: u(new THREE.Color(1, 1, 1)), uSun: u(new THREE.Vector3()) }, { defines });
      if (q.fxaa) p.mats.fxaa = pass(FXAA_FRAG, { tMap: u(p.ldr.texture), uTexel: u(new THREE.Vector2(1 / W, 1 / H)) });
      this.composer = p;
    } catch (e) { console.warn('[renderer] post pipeline unavailable, rendering directly:', e && e.message); this._postFailed = true; this._disposePost(); }
    return this._post;
  }

  _blit(mat, target) { const r = this.three; this._quad.material = mat; r.setRenderTarget(target); r.render(this._quad, this._quadCam); }

  /** Regions may tune bloom per scene: renderer.setBloom({strength, radius, threshold}). */
  setBloom(p = {}) { Object.assign(this.bloomParams, p); }
  setExposure(v) { this.exposure = v; this.three.toneMappingExposure = v; }
  /** Filmic grade for the final pass. p: {contrast 0..1, saturation, shadows (tint hex), highlights (tint hex), vignette 0..1, tone:'aces'|'agx'} — missing keys reset to the defaults. */
  setGrade(p = {}) { const tone = this.grade.tone; this.grade = Object.assign({}, GRADE_DEFAULT, p); if (this._post && this.grade.tone !== tone) this._disposePost(); }
  /** Sun position on screen for the light-shaft term (set by the environment each frame). uv in 0..1, strength 0 disables. */
  setSun(u, v, strength, color) { this.sun.set(u, v, strength); if (color) this.shaftColor.copy(color); }

  resize() {
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
    this.width = w; this.height = h;
    const pr = Math.min(window.devicePixelRatio || 1, 2, this.q.pixelRatio) * SCALES[this.scale];
    this.three.setPixelRatio(pr);
    this.three.setSize(w, h, false);
    this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
    this._disposePost();
    if (this._camera && this._camera.isPerspectiveCamera) { this._camera.aspect = w / h; this._camera.updateProjectionMatrix(); }
  }

  /**
   * Feed real frame delta (seconds). Steps quality down when the frame rate stays under ~30 fps
   * (two seconds of it, or one if it is under 20), and on Low trims the render resolution instead.
   */
  sample(dt) {
    if (!this.auto) return;
    if (this._grace > 0) { this._grace -= dt; return; }
    if (dt > 0.5) return; // tab switch / hitch
    this._acc += dt; this._n++;
    if (this._acc < 1) return;
    const avg = this._acc / this._n; this._acc = 0; this._n = 0;
    if (avg > 1 / 30) this._slow += avg > 1 / 20 ? 2 : 1; else this._slow = Math.max(0, this._slow - 1);
    if (this._slow < 2) return;
    this._slow = 0;
    const i = ORDER.indexOf(this.level);
    if (i > 0) { this.setQuality(ORDER[i - 1]); this.autoDowngraded = true; }
    else if (this.scale < SCALES.length - 1) { this.scale++; this.resize(); this._grace = 4; if (this.onQualityChange) this.onQualityChange(this.level, this.q); }
  }

  /** Draw calls and triangles of one frame of the bound scene, rendered straight to the canvas with post-processing bypassed. */
  stats() {
    if (!this._scene || !this._camera) return null;
    const r = this.three, info = r.info, auto = info.autoReset; info.autoReset = false; info.reset();
    r.setRenderTarget(null); r.render(this._scene, this._camera);
    const out = { calls: info.render.calls, triangles: info.render.triangles, points: info.render.points, geometries: info.memory.geometries, textures: info.memory.textures, programs: info.programs ? info.programs.length : 0 };
    info.autoReset = auto; return out;
  }

  render(dt = 1 / 60) {
    if (!this._scene || !this._camera) return;
    const r = this.three; this.time += dt;
    const p = this._ensurePost();
    if (!p) { r.setRenderTarget(null); r.render(this._scene, this._camera); return; }
    const cam = this._camera, m = p.mats, b = this.bloomParams, g = this.grade;
    r.setRenderTarget(p.scene); r.render(this._scene, cam);
    // ambient occlusion
    if (p.aoA) {
      m.ao.uniforms.uProjInv.value.copy(cam.projectionMatrixInverse); m.ao.uniforms.uProjScale.value = cam.projectionMatrix.elements[5] * 0.5; m.ao.uniforms.uAspect.value = p.W / p.H;
      this._blit(m.ao, p.aoA);
      m.aoBlur.uniforms.tMap.value = p.aoA.texture; m.aoBlur.uniforms.uDir.value.set(1 / p.aoA.width, 0); this._blit(m.aoBlur, p.aoB);
      m.aoBlur.uniforms.tMap.value = p.aoB.texture; m.aoBlur.uniforms.uDir.value.set(0, 1 / p.aoA.height); this._blit(m.aoBlur, p.aoA);
    }
    // bloom: threshold + downsample chain, then blend back up
    const mips = p.mips;
    m.pre.uniforms.tMap.value = p.scene.texture; m.pre.uniforms.uTexel.value.set(1 / p.W, 1 / p.H); m.pre.uniforms.uThreshold.value = b.threshold; m.pre.uniforms.uKnee.value = Math.max(0.05, b.threshold * 0.5);
    this._blit(m.pre, mips[0]);
    for (let i = 1; i < mips.length; i++) { m.down.uniforms.tMap.value = mips[i - 1].texture; m.down.uniforms.uTexel.value.set(1 / mips[i - 1].width, 1 / mips[i - 1].height); this._blit(m.down, mips[i]); }
    const ac = r.autoClear; r.autoClear = false;
    m.up.uniforms.uScatter.value = 0.5 + 0.38 * Math.min(1, Math.max(0, b.radius));
    for (let i = mips.length - 2; i >= 0; i--) { m.up.uniforms.tMap.value = mips[i + 1].texture; m.up.uniforms.uTexel.value.set(0.5 / mips[i + 1].width, 0.5 / mips[i + 1].height); this._blit(m.up, mips[i]); }
    r.autoClear = ac;
    // final
    const f = m.final.uniforms;
    f.uBloom.value = b.strength * 1.15; f.uExposure.value = this.exposure; f.uTime.value = this.time % 1000; f.uGrain.value = this.q.grain; f.uAspect.value = p.W / p.H; f.uFade.value = this.fadeLevel;
    f.uContrast.value = g.contrast; f.uSaturation.value = g.saturation; f.uVignette.value = g.vignette; f.uShadowTint.value.set(g.shadows); f.uHighTint.value.set(g.highlights);
    f.uSun.value.copy(this.sun); f.uShaftColor.value.copy(this.shaftColor);
    if (p.ldr) { this._blit(m.final, p.ldr); this._blit(m.fxaa, null); } else this._blit(m.final, null);
  }
}
