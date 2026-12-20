// Environment: procedural sky dome (gradient, sun, drifting cloud deck, stars, galactic band, nebula, aurora, moons,
// ringed giant, the lensing black-hole scar), a cascaded sun shadow + hemisphere fill, height fog, floating dust
// motes, and a PMREM environment map baked from the same sky so every PBR surface is lit by the world it stands in.
import * as THREE from 'three';
import { SunLight } from 'three/addons/lights/SunLight.js';
import { charLook } from './characters.js';
import { FILES } from '../assets.manifest.js';

// ───────────────────────────────────────────────────────────── height fog (global shader-chunk patch)
// three's linear Fog carries two floats to every fogged material. HeightFog (below) packs an exponential-squared
// density into `near` (as a negative number) and base height + falloff into `far`; real linear fog is untouched.
THREE.ShaderChunk.fog_pars_vertex = /* glsl */`#ifdef USE_FOG
	varying float vFogDepth;
	#ifndef FOG_EXP2
		varying float vFogY;
	#endif
#endif`;
THREE.ShaderChunk.fog_vertex = /* glsl */`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
	#ifndef FOG_EXP2
		vFogY = cameraPosition.y + dot( viewMatrix[ 1 ].xyz, mvPosition.xyz );
	#endif
#endif`;
THREE.ShaderChunk.fog_pars_fragment = /* glsl */`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
		varying float vFogY;
	#endif
#endif`;
THREE.ShaderChunk.fog_fragment = /* glsl */`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor;
		if ( fogNear < 0.0 ) {
			float hfFall = fract( fogFar ) * 0.5;
			float hfBase = floor( fogFar ) * 0.5 - 500.0;
			float hfT = hfFall * ( vFogY - cameraPosition.y );
			float hfK = exp( - hfFall * ( cameraPosition.y - hfBase ) ) * ( abs( hfT ) > 0.001 ? ( 1.0 - exp( - hfT ) ) / hfT : 1.0 - 0.5 * hfT );
			float hfD = - fogNear * vFogDepth * min( hfK, 3.0 );
			fogFactor = 1.0 - exp( - hfD * hfD );
		} else {
			fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
		}
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`;

/** Exponential-squared fog that thins with height. Same look as FogExp2 at eye level; `density`, `falloff`, `base` are live properties. */
export class HeightFog extends THREE.Fog {
  constructor(color, density = 0.01, falloff = 0.03, base = 0) { super(color, 1, 1000); this.isHeightFog = true; this._d = density; this._f = falloff; this._b = base; this._pack(); }
  get density() { return this._d; } set density(v) { this._d = v; this._pack(); }
  get falloff() { return this._f; } set falloff(v) { this._f = v; this._pack(); }
  get base() { return this._b; } set base(v) { this._b = v; this._pack(); }
  _pack() { this.near = -Math.max(1e-6, this._d); this.far = Math.floor((THREE.MathUtils.clamp(this._b, -400, 400) + 500) * 2) + Math.min(0.998, Math.max(0, this._f) * 2); }
  clone() { return new HeightFog(this.color, this._d, this._f, this._b); }
}

// ───────────────────────────────────────────────────────────── shared tiling noise (R,G,B = three fbm fields, A = white)
let _noise = null;
export function noiseTexture() {
  if (_noise) return _noise;
  const S = 256, data = new Uint8Array(S * S * 4);
  const lattice = (n, seed) => { const a = new Float32Array(n * n); let s = seed; for (let i = 0; i < n * n; i++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; a[i] = ((s >>> 8) & 0xffff) / 65535; } return a; };
  for (let c = 0; c < 3; c++) {
    const layers = [4, 8, 16, 32, 64].map((n, i) => ({ n, d: lattice(n, 7919 * (c + 1) + i * 131), amp: Math.pow(0.55, i) }));
    const norm = layers.reduce((a, l) => a + l.amp, 0);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let v = 0;
      for (const L of layers) { const fx = x / S * L.n, fy = y / S * L.n, xi = Math.floor(fx), yi = Math.floor(fy); let tx = fx - xi, ty = fy - yi; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
        const x0 = xi % L.n, x1 = (xi + 1) % L.n, y0 = yi % L.n, y1 = (yi + 1) % L.n, a = L.d[y0 * L.n + x0], b = L.d[y0 * L.n + x1], cc = L.d[y1 * L.n + x0], dd = L.d[y1 * L.n + x1];
        v += L.amp * (a + (b - a) * tx + (cc - a) * ty + (a - b - cc + dd) * tx * ty); }
      v = v / norm; v = Math.min(1, Math.max(0, (v - 0.5) * 1.9 + 0.5));
      data[(y * S + x) * 4 + c] = v * 255;
    }
  }
  let s = 12345; for (let i = 0; i < S * S; i++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; data[i * 4 + 3] = (s >>> 16) & 255; }
  const t = _noise = new THREE.DataTexture(data, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.colorSpace = THREE.NoColorSpace; t.userData.shared = true; t.needsUpdate = true;
  return t;
}

// ───────────────────────────────────────────────────────────── sky
const SKY_VERT = /* glsl */`
varying vec3 vDir;
void main(){
  vDir = normalize(position);
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * p;
  gl_Position.z = gl_Position.w; // always at the far plane; drawn after the opaque world so hidden sky costs nothing
}`;
const SKY_FRAG = /* glsl */`
precision highp float;
varying vec3 vDir;
uniform sampler2D uNoise;
uniform vec3 uTop, uHorizon, uBottom, uSunDir, uSunColor, uNebulaA, uNebulaB, uHorizonSun, uBounce;
uniform float uStars, uNebula, uTime, uSunSize, uHaze, uEnv, uSunGlow, uSkyGain;
uniform vec4 uMoon[2];      // xyz dir, w angular radius
uniform vec3 uMoonColor[2];
uniform vec4 uGiant;        // xyz dir, w radius
uniform vec3 uGiantColorA, uGiantColorB, uRingColor;
uniform float uRingTilt;
uniform vec4 uScar;         // xyz dir, w radius
uniform float uScarPower;
uniform vec4 uCloud;        // cover, scale, speed, softness
uniform vec3 uCloudColor, uCloudShade;
uniform vec4 uAurora;       // strength, band height, speed, -
uniform vec3 uAuroraA, uAuroraB;
uniform vec4 uBand;         // galactic band: xyz plane normal, w strength
uniform sampler2D uPhoto;   // photographed sky (equirectangular), optional
uniform vec4 uPhotoP;       // x mix (0 = procedural only), y turn (fraction of a circle), z gain, w how much it replaces the procedural clouds
uniform vec3 uPhotoTint; uniform vec2 uPhotoQ;   // tint · (how much it hides stars and nebula where it is bright, how much it replaces the procedural sun)
float hash(vec3 p){ p = fract(p*0.3183099+vec3(.1,.2,.3)); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
void basis(vec3 n, out vec3 t, out vec3 b){ vec3 up = abs(n.y)>0.95 ? vec3(1,0,0) : vec3(0,1,0); t = normalize(cross(up,n)); b = cross(n,t); }
void main(){
  vec3 d = normalize(vDir);
  float h = d.y, hh = clamp(h, 0.0, 1.0);
  vec3 sun = normalize(uSunDir);
  float sd = max(dot(d, sun), 0.0);
  // the scar bends the light that passes it: look up the deep sky along a deflected direction
  vec3 ld = d; vec2 sp = vec2(0.0); float sr = 99.0, sf = 0.0; vec3 st, sb;
  if (uScar.w > 0.0) {
    vec3 sdn = normalize(uScar.xyz); basis(sdn, st, sb);
    sp = vec2(dot(d, st), dot(d, sb)) / uScar.w; sr = length(sp); sf = step(0.0, dot(d, sdn));
#if SKY_DETAIL > 0
    ld = normalize(d - (st * sp.x + sb * sp.y) / max(sr, 0.05) * uScar.w * 1.6 / max(sr, 0.7) * smoothstep(8.0, 2.0, sr) * sf * min(uScarPower, 1.0));
#endif
  }
  // atmosphere
  vec3 col = mix(uHorizon, uTop, pow(hh, 0.42));
  vec2 dxz = d.xz / max(length(d.xz), 1e-4), sxz = sun.xz / max(length(sun.xz), 1e-4);
  float toward = pow(dot(dxz, sxz) * 0.5 + 0.5, 3.0);
  col = mix(col, uHorizonSun, toward * exp(-hh * 5.0) * uSunGlow);
  col += uHorizon * uHaze * exp(-abs(h) * 11.0) * 0.55;
  // photographed sky: replaces the gradient above the horizon; everything story-specific (scar, giant, moons, aurora) is drawn over it
  float pk = uPhotoP.x, night = 1.0;
  if (pk > 0.001) {
    vec2 puv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5 + uPhotoP.y, asin(clamp(max(h, 0.003), 0.0, 1.0)) * 0.31830989 + 0.5);
    vec3 ph = texture2D(uPhoto, puv).rgb * uPhotoTint * uPhotoP.z;
    col = mix(col, ph, pk);
    night = 1.0 - pk * uPhotoQ.x * smoothstep(0.02, 0.2, dot(ph, vec3(0.3, 0.5, 0.2)));
  }
  col = mix(col, mix(uBottom, uBounce, uEnv), smoothstep(0.0, -0.2, h));
  col *= uSkyGain;
  float above = smoothstep(-0.03, 0.1, h) * night;
  // galactic band + nebula
  float band = 0.0;
  if (uBand.w > 0.001) {
    float bd = dot(ld, normalize(uBand.xyz)); band = exp(-bd * bd * 22.0) * uBand.w;
    vec2 bu = ld.xz / (1.0 + abs(ld.y));
    float bn = texture2D(uNoise, bu * 1.7 + 0.13).r, bn2 = texture2D(uNoise, bu * 4.1 + 0.5).g;
    col += (mix(uNebulaA, uNebulaB, bn2) * 0.55 + vec3(0.16, 0.17, 0.2)) * band * (0.25 + bn * bn * 1.5) * smoothstep(0.75, 0.3, bn2 * band) * above;
  }
  if (uNebula > 0.001) {
    vec2 nu = ld.xz / (1.0 + abs(ld.y));
    float n = texture2D(uNoise, nu * 0.42 + vec2(uTime * 0.0004, 0.0)).r * 0.62 + texture2D(uNoise, nu * 1.1 + 0.37).g * 0.38;
    float n2 = texture2D(uNoise, nu * 0.8 + 0.71).b;
    float m = smoothstep(0.46, 0.86, n) * above;
    col += (mix(uNebulaA, uNebulaB, n2) * m + uNebulaB * m * m * m * 0.6) * uNebula;
  }
  // stars (sized to at least a pixel so they never shimmer away on small screens)
  if (uStars > 0.001 && uEnv < 0.5) {
    vec3 g = ld * 170.0; float fw = max(length(fwidth(g)), 1e-4); vec3 id = floor(g); vec3 f = fract(g) - 0.5;
    float r = hash(id);
#if SKY_DETAIL > 0
    f -= (vec3(hash(id + 1.7), hash(id + 5.3), hash(id + 9.1)) - 0.5) * 0.7;
#endif
    float mag = pow(fract(r * 61.7), 7.0), rad = max(0.07 + 0.09 * mag, fw * 0.75);
    float star = smoothstep(rad, 0.0, length(f)) * step(0.982 - band * 0.03, r) * min(1.0, 0.0064 / (rad * rad)) * (0.35 + 2.4 * mag);
    float tw = 0.78 + 0.22 * sin(uTime * (1.0 + r * 3.0) + r * 40.0);
    vec3 sc = mix(vec3(1.0, 0.8, 0.62), vec3(0.72, 0.86, 1.0), fract(r * 13.1));
    col += sc * star * tw * 3.4 * uStars * above;
#if SKY_DETAIL > 0
    vec3 g2 = ld * 420.0; vec3 id2 = floor(g2); vec3 f2 = fract(g2) - 0.5; float r2 = hash(id2 + 3.3), rad2 = max(0.2, fw * 2.4 * 0.75);
    col += vec3(0.8, 0.88, 1.0) * smoothstep(rad2, 0.0, length(f2)) * step(0.975 - band * 0.12, r2) * min(1.0, 0.04 / (rad2 * rad2)) * 0.8 * uStars * above;
#endif
  }
  // the scar: where the black hole let them through. A dark eye, a thin photon ring, one bright Doppler arc.
  if (uScar.w > 0.0 && sr < 9.0) {
    float ang = atan(sp.y, sp.x);
    float swirl = texture2D(uNoise, vec2(ang * 0.3183 + sr * 0.12 - uTime * 0.008, sr * 0.21 + 0.3)).r;
    float ring = exp(-pow((sr - 1.0) * 11.0, 2.0)) * (0.7 + 0.9 * swirl);
    float arc = exp(-pow((sr - 1.55) * 3.2, 2.0)) * pow(0.5 + 0.5 * cos(ang - 0.6), 3.0) * (0.4 + swirl);
    float disk = exp(-pow(sp.y * 6.0 + sp.x * 0.9, 2.0)) * smoothstep(4.6, 1.1, abs(sp.x)) * step(1.0, sr) * (0.35 + swirl);
    float glow = exp(-sr * 0.85) * 0.3;
    vec3 hot = mix(vec3(1.0, 0.58, 0.26), vec3(0.74, 0.9, 1.0), swirl);
    col = mix(col, col * 0.04, smoothstep(1.02, 0.8, sr) * sf * clamp(uScarPower, 0.0, 1.0));
    col += hot * (ring * 2.4 + arc * 1.3 + disk * 1.1 + glow) * sf * uScarPower * (1.0 - uEnv * 0.6);
  }
  // ringed giant, seen through the air: its night side takes the colour of the sky
  if (uGiant.w > 0.0) {
    vec3 gd = normalize(uGiant.xyz); vec3 t, b; basis(gd, t, b);
    vec2 p = vec2(dot(d, t), dot(d, b)) / uGiant.w;
    float rr = length(p);
    if (rr < 2.5 && dot(d, gd) > 0.0) {
      float c = cos(uRingTilt), s = sin(uRingTilt);
      vec2 q = vec2(c * p.x + s * p.y, (-s * p.x + c * p.y) / 0.26);
      float ql = length(q);
      vec3 L = vec3(dot(sun, t), dot(sun, b), -dot(sun, gd));                // sun in the planet's frame (z toward us)
      float rn = texture2D(uNoise, vec2(ql * 0.83, 0.37)).r, rn2 = texture2D(uNoise, vec2(ql * 3.1, 0.61)).g;
      float ring = smoothstep(1.28, 1.34, ql) * smoothstep(2.3, 2.22, ql) * (0.35 + 0.65 * rn) * (0.6 + 0.4 * rn2) * (1.0 - 0.85 * smoothstep(0.035, 0.0, abs(ql - 1.86)));
      vec3 P = vec3(c * q.x - s * q.y * 0.26, s * q.x + c * q.y * 0.26, q.y * 0.9656);  // point on the ring plane
      float along = dot(P, L); vec3 perp = P - L * along;
      ring *= 1.0 - 0.9 * step(along, 0.0) * smoothstep(1.02, 0.9, length(perp));       // the planet's shadow across the rings
      float ringFront = step(0.0, -q.y);
      vec3 ringCol = uRingColor * ring * (0.5 + 0.5 * clamp(L.z * 0.5 + 0.8, 0.0, 1.0));
      float air = mix(0.5, 0.12, smoothstep(0.0, 0.5, h));                              // more haze low on the horizon
      if (rr < 1.0) {
        float z = sqrt(1.0 - rr * rr);
        vec3 n = vec3(p.x, p.y, z);
        float lit = smoothstep(-0.12, 0.55, dot(n, L));
        float warp = texture2D(uNoise, p * 0.35 + 0.2).r;
        float lat = -s * p.x + c * p.y;
        float bands = texture2D(uNoise, vec2(0.21 + warp * 0.05, lat * 0.62 + 0.5 + (warp - 0.5) * 0.06)).g;
        float storms = smoothstep(0.7, 0.9, texture2D(uNoise, vec2(c * p.x + s * p.y, lat * 2.0) * 0.9 + 0.4).b);
        vec3 gc = mix(uGiantColorA, uGiantColorB, smoothstep(0.25, 0.75, bands)); gc = mix(gc, uGiantColorA * 1.25, storms * 0.5);
        gc *= (0.55 + 0.45 * z) * lit;                                                   // limb darkening × sunlight
        gc += uHorizon * 0.5 * pow(1.0 - z, 3.0) * lit;                                  // thin bright atmosphere on the lit limb
        float edge = smoothstep(1.0, 0.965, rr);
        col = mix(col, gc * (1.0 - air) + col * (air + 0.3 * (1.0 - lit)), edge * (0.2 + 0.8 * lit));
        col = mix(col, col * 0.55 + ringCol, ring * ringFront * 0.9 * (1.0 - air));
      } else col += ringCol * 0.85 * (1.0 - air);
      col += uGiantColorA * 0.05 * smoothstep(1.5, 1.0, rr) * step(1.0, rr);
    }
  }
  // moons
  for (int i = 0; i < 2; i++) {
    if (uMoon[i].w > 0.0) {
      vec3 md = normalize(uMoon[i].xyz); vec3 t, b; basis(md, t, b);
      vec2 p = vec2(dot(d, t), dot(d, b)) / uMoon[i].w;
      float rr = length(p);
      if (rr < 2.6 && dot(d, md) > 0.0) {
        if (rr < 1.0) {
          float z = sqrt(1.0 - rr * rr);
          vec3 n = vec3(p.x, p.y, z), L = vec3(dot(sun, t), dot(sun, b), -dot(sun, md));
          float lit = smoothstep(-0.05, 0.3, dot(n, L));
          float cr = texture2D(uNoise, p * 0.3 + float(i) * 0.37).r, cr2 = texture2D(uNoise, p * 0.9 + float(i) * 0.61).g;
          vec3 mc = uMoonColor[i] * (0.55 + 0.5 * cr) * (0.8 + 0.3 * smoothstep(0.4, 0.6, cr2)) * (0.7 + 0.3 * z);
          col = mix(col, mc * lit + col * (1.0 - lit) * 0.85, smoothstep(1.0, 0.94, rr) * (0.12 + 0.88 * lit));
        }
        col += uMoonColor[i] * 0.07 * smoothstep(2.6, 1.0, rr) * step(1.0, rr);
      }
    }
  }
  // sun: a hot core (left out of the environment bake so it cannot sparkle in reflections), corona and wide glow
  float core = pow(sd, 1500.0 / uSunSize) * 7.0 * (1.0 - uEnv);
  col += uSunColor * (core + pow(sd, 120.0 / uSunSize) * 0.5 + pow(sd, 10.0) * 0.1 * uSunGlow) * (1.0 - pk * uPhotoQ.y);
  // aurora: ribbons that follow the contour lines of a slow noise field
  if (uAurora.x > 0.001 && h > 0.02) {
    vec2 au = d.xz / (h + 0.25);
    float t = uTime * uAurora.z;
    float f1 = texture2D(uNoise, au * 0.07 + vec2(t, 0.0)).r, f2 = texture2D(uNoise, au * 0.11 - vec2(0.0, t * 1.3) + 0.4).g;
    float rays = 0.55 + 0.45 * texture2D(uNoise, vec2(au.x * 1.7 + au.y * 0.9, t * 6.0)).b;
    float rib = smoothstep(0.05, 0.0, abs(f1 - 0.5)) + 0.7 * smoothstep(0.035, 0.0, abs(f2 - 0.47));
    float prof = smoothstep(0.03, 0.2, h) * exp(-max(h - uAurora.y, 0.0) * 3.2);
    col += mix(uAuroraA, uAuroraB, smoothstep(0.1, 0.75, h)) * rib * rays * prof * uAurora.x;
  }
  // cloud deck: three octaves of scrolling noise on a plane overhead, lit from the sun's side
  if (uCloud.x > 0.001 && h > -0.03) {
    vec2 cu = d.xz / (hh + 0.11) * uCloud.y; vec2 w = vec2(uTime * uCloud.z, uTime * uCloud.z * 0.37);
    float n = texture2D(uNoise, cu * 0.09 + w).r * 0.56 + texture2D(uNoise, cu * 0.23 - w * 1.6 + 0.3).g * 0.3 + texture2D(uNoise, cu * 0.61 + w * 2.3).b * 0.14;
    float cov = 1.0 - uCloud.x, dens = smoothstep(cov, cov + uCloud.w, n);
    dens *= 1.0 - pk * uPhotoP.w;
#if SKY_DETAIL > 0
    vec2 so = sxz * 0.8;
    float n2 = texture2D(uNoise, (cu + so) * 0.09 + w).r * 0.56 + texture2D(uNoise, (cu + so) * 0.23 - w * 1.6 + 0.3).g * 0.3 + 0.07;
    float lit = clamp(0.55 + (n - n2) * 5.0, 0.0, 1.0);
#else
    float lit = clamp(1.4 - dens * 1.1, 0.0, 1.0);
#endif
    vec3 cc = mix(uCloudShade, uCloudColor, lit) * uSkyGain;
    cc += uSunColor * (pow(sd, 5.0) * 0.45 + pow(sd, 40.0) * 0.9) * (1.0 - dens * 0.55);         // silver lining toward the sun
    col = mix(col, cc, dens * smoothstep(-0.02, 0.14, h) * 0.92);
  }
  gl_FragColor = vec4(max(col, 0.0), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// floating dust / spores that drift around the camera and catch the light
const MOTE_VERT = /* glsl */`
attribute vec4 aSeed;
uniform float uTime, uBox, uSize, uScale; uniform vec3 uDrift, uSunView;
varying float vA;
void main(){
  vec3 p = position * uBox + uDrift * uTime * (0.5 + aSeed.x) + vec3(sin(uTime * 0.35 + aSeed.y * 6.283), cos(uTime * 0.27 + aSeed.z * 6.283), sin(uTime * 0.31 + aSeed.w * 6.283)) * 0.5;
  p = mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5 + cameraPosition;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float dist = -mv.z;
  float fw = max(dot(normalize(mv.xyz), uSunView), 0.0);                 // forward scattering: brightest looking toward the sun
  vA = smoothstep(0.6, 2.5, dist) * smoothstep(uBox * 0.5, uBox * 0.3, dist) * (0.35 + 0.65 * aSeed.x) * (0.45 + 2.2 * fw * fw * fw);
  gl_PointSize = max(1.0, uSize * (0.5 + aSeed.w) * uScale / max(0.3, dist));
}`;
const MOTE_FRAG = /* glsl */`
precision mediump float;
uniform vec3 uColor; uniform float uAlpha; varying float vA;
void main(){ vec2 c = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.0, length(c)); gl_FragColor = vec4(uColor, a * a * vA * uAlpha); }`;

// Photographed skies (assets/textures/sky_real, Poly Haven CC0 + NASA star map). A preset's `photo` names one; it becomes the
// visible sky and, through the same bake, the environment light. Keys: name, az (where the photo's sun is, radians), mix 0..1,
// gain, tint, stars (how much it hides the procedural stars where it is bright), clouds (how much it replaces the procedural
// cloud deck), sun (how much it replaces the procedural sun disc), turn (extra rotation, fraction of a circle). The photo's sun
// is turned to the preset's sunDir. Override per call: env.set('day', { photo: { gain: 0.4, tint: 0x8a9ab8 } }) or { photo: null }.
// A photo that is missing, still loading or fails to load simply leaves the procedural sky (mix 0).
const PHOTO_DIR = 'assets/textures/sky_real/', _photoSet = new Set(FILES);
let _photoCur = null;             // { url, tex | null, pending: Promise } — one sky photo is kept in memory at a time
function loadPhoto(url) {
  if (_photoCur && _photoCur.url === url) return _photoCur;
  if (_photoCur && _photoCur.tex) _photoCur.tex.dispose();
  const cur = _photoCur = { url, tex: null, pending: null };
  cur.pending = new Promise((res) => new THREE.TextureLoader().load(url, (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.userData.shared = true;
    if (_photoCur === cur) { cur.tex = t; res(t); } else { t.dispose(); res(null); }
  }, undefined, () => res(null)));
  return cur;
}

export const SKY_PRESETS = {
  // The hub: perpetual teal-violet twilight. A warm sun low on one side, a ringed giant on the horizon, two moons, the scar overhead.
  hub: {
    photo: { name: 'sky_hub_dusk', az: 0.63, mix: 0.8, gain: 0.6, tint: 0xb8bcf0, stars: 0.5 },
    top: 0x050a22, horizon: 0x2f6f86, bottom: 0x1a3648, horizonSun: 0xf0a878, haze: 0.5, sunGlow: 0.9,
    sunDir: [-0.74, 0.27, 0.42], sunColor: 0xffc08a, sunIntensity: 3.6, sunSize: 0.9,
    hemiSky: 0x7f9fe0, hemiGround: 0x4a3a4c, hemiIntensity: 1.0, envIntensity: 1.5, bounce: 0x3a3440,
    stars: 0.9, nebula: 0.5, nebulaA: 0x3a1c66, nebulaB: 0x0e5a6a, band: { normal: [0.55, 0.45, -0.7], strength: 0.55 },
    moons: [{ dir: [0.62, 0.52, -0.4], size: 0.045, color: 0xd9e4f2 }, { dir: [0.35, 0.72, 0.2], size: 0.022, color: 0xf0c8a0 }],
    giant: { dir: [-0.15, 0.2, -1], size: 0.2, colorA: 0xd0a47a, colorB: 0x7a5676, ring: 0xe8d6b8, tilt: 0.42 },
    scar: { dir: [0.5, 0.56, 0.62], size: 0.05, power: 0.85 },
    clouds: { cover: 0.34, scale: 1.0, speed: 0.0022, soft: 0.3, color: 0xd89a90, shade: 0x243c5a },
    fog: { color: 0x2c5068, density: 0.0068, falloff: 0.02 }, exposure: 1.12,
    motes: { color: 0xffe2c0, density: 0.55, size: 0.045, alpha: 0.5 }, shafts: 0.8,
    grade: { contrast: 0.26, saturation: 1.1, shadows: 0xeaf3ff, highlights: 0xfff6ea, vignette: 0.3 },
  },
  // Dusk: the sun on the horizon under a burning cloud deck (Rome).
  dusk: {
    // no photo: sky_rome_golden is a flat haze and loses to the procedural burning cloud deck (tried, compared, left out).
    // To try it again: photo: { name: 'sky_rome_golden', az: 0.62, mix: 0.8, gain: 0.95, tint: 0xffc896 }
    top: 0x1c1440, horizon: 0xc0643c, bottom: 0x2a1610, horizonSun: 0xffb060, haze: 0.75, sunGlow: 1.0,
    sunDir: [-0.7, 0.14, -0.3], sunColor: 0xff9450, sunIntensity: 3.4, sunSize: 1.6,
    hemiSky: 0x8a6a8a, hemiGround: 0x4a2c1c, hemiIntensity: 0.7, envIntensity: 1.4, bounce: 0x4a2c1c,
    stars: 0.45, nebula: 0.15, nebulaA: 0x4a1c36, nebulaB: 0x6a3a1a, band: { normal: [0.4, 0.5, 0.7], strength: 0.3 },
    clouds: { cover: 0.4, scale: 0.8, speed: 0.0016, soft: 0.3, color: 0xff8e52, shade: 0x4a2c50 },
    fog: { color: 0x84583e, density: 0.0095, falloff: 0.035 }, exposure: 1.05,
    scar: { dir: [0.4, 0.6, 0.6], size: 0.04, power: 0.6 },
    motes: { color: 0xffc890, density: 0.8, size: 0.05, alpha: 0.55 }, shafts: 1.0,
    grade: { contrast: 0.28, saturation: 1.12, shadows: 0xf0e8ff, highlights: 0xfff0dc, vignette: 0.32 },
  },
  // Day: a clean bright afternoon with high cirrus (Flight 19).
  day: {
    photo: { name: 'sky_flight19_highcloud', az: 0.62, mix: 0.9, gain: 0.7 },
    top: 0x1f5cb8, horizon: 0xa6cfe8, bottom: 0x7d97a8, horizonSun: 0xfff0d8, haze: 0.2, sunGlow: 0.55, skyGain: 1.25,
    sunDir: [0.42, 0.78, 0.34], sunColor: 0xfff1d6, sunIntensity: 4.2, sunSize: 1.0,
    hemiSky: 0xbfd8ff, hemiGround: 0x7a6c50, hemiIntensity: 0.75, envIntensity: 1.25, bounce: 0x8a7a5c,
    stars: 0.0, nebula: 0.0,
    clouds: { cover: 0.42, scale: 0.7, speed: 0.0028, soft: 0.42, color: 0xffffff, shade: 0x8fa6c4 },
    fog: { color: 0xb4d4e8, density: 0.0036, falloff: 0.012 }, exposure: 0.95,
    scar: { dir: [-0.4, 0.7, 0.5], size: 0.035, power: 0.3 },
    motes: { color: 0xffffff, density: 0.25, size: 0.035, alpha: 0.35 }, shafts: 0.5,
    grade: { contrast: 0.22, saturation: 1.08, shadows: 0xeef4ff, highlights: 0xfffbf0, vignette: 0.2 },
  },
  // Fog: a low grey ceiling with a pale disc of sun behind it (Roanoke).
  fog: {
    photo: { name: 'sky_roanoke_overcast_night', az: 0.66, mix: 0.85, gain: 0.7, tint: 0xd6e2e0 },
    top: 0x2c373c, horizon: 0x5c6c70, bottom: 0x1c2224, horizonSun: 0x9aa8a4, haze: 0.9, sunGlow: 0.8,
    sunDir: [0.3, 0.5, 0.5], sunColor: 0xc4d0d4, sunIntensity: 1.3, sunSize: 3.0,
    hemiSky: 0x8a9aa0, hemiGround: 0x2a3032, hemiIntensity: 0.85, envIntensity: 1.3, bounce: 0x2a3032,
    stars: 0.0, nebula: 0.0,
    clouds: { cover: 0.86, scale: 0.6, speed: 0.0012, soft: 0.6, color: 0x8c9a9c, shade: 0x39454a },
    fog: { color: 0x4c5c60, density: 0.045, falloff: 0.045 }, exposure: 1.0,
    motes: { color: 0xc8d4d4, density: 0.7, size: 0.06, alpha: 0.3 }, shafts: 0.35,
    grade: { contrast: 0.18, saturation: 0.86, shadows: 0xe6f2f2, highlights: 0xfaf6ea, vignette: 0.36 },
  },
  // Alien: night under a living sky. Aurora, a wide galactic band, the scar large and close (the city of Z).
  alien: {
    photo: { name: 'sky_wreck_bluehour', az: 0.62, mix: 0.7, gain: 0.7, tint: 0x9fe6dc, stars: 0.6, clouds: 0.5, sun: 0.4 },
    top: 0x01030c, horizon: 0x0c4848, bottom: 0x020608, horizonSun: 0x1c8a78, haze: 0.6, sunGlow: 0.7,
    sunDir: [0.2, 0.42, -0.8], sunColor: 0x66ffd8, sunIntensity: 1.7, sunSize: 2.0,
    hemiSky: 0x2a8a8a, hemiGround: 0x14103a, hemiIntensity: 0.7, envIntensity: 1.6, bounce: 0x10203a,
    stars: 1.0, nebula: 0.85, nebulaA: 0x0a5a4a, nebulaB: 0x5a1a7a, band: { normal: [-0.5, 0.4, 0.75], strength: 0.9 },
    aurora: { strength: 0.62, height: 0.42, speed: 0.004, colorA: 0x2cffb0, colorB: 0x9a4cff },
    clouds: { cover: 0.2, scale: 0.9, speed: 0.0014, soft: 0.3, color: 0x2a8a80, shade: 0x06141c },
    fog: { color: 0x06282c, density: 0.015, falloff: 0.035 }, exposure: 1.15,
    scar: { dir: [0.0, 0.8, -0.5], size: 0.09, power: 1.0 },
    motes: { color: 0x7fffe0, density: 0.9, size: 0.06, alpha: 0.7, drift: [0.05, 0.22, 0.03] }, shafts: 0.5,
    grade: { contrast: 0.3, saturation: 1.15, shadows: 0xe2f6ff, highlights: 0xf2fff8, vignette: 0.36 },
  },
  // Space: hard light, no air.
  space: {
    photo: { name: 'starmap', az: 0, mix: 1, gain: 1.5, stars: 0.0, sun: 0, turn: 0.18 },
    top: 0x000004, horizon: 0x010208, bottom: 0x000004, horizonSun: 0x010208, haze: 0.0, sunGlow: 0.35,
    sunDir: [0.5, 0.3, 0.6], sunColor: 0xffffff, sunIntensity: 3.4, sunSize: 0.8,
    hemiSky: 0x404860, hemiGround: 0x101018, hemiIntensity: 0.45, envIntensity: 1.0, bounce: 0x000004,
    stars: 1.0, nebula: 0.5, nebulaA: 0x20104a, nebulaB: 0x0a3a5a, band: { normal: [0.3, 0.8, -0.5], strength: 1.0 },
    fog: null, exposure: 1.0, shafts: 0.3,
    grade: { contrast: 0.3, saturation: 1.05, shadows: 0xeef2ff, highlights: 0xffffff, vignette: 0.34 },
  },
};

const col = (v) => new THREE.Color(v);
const dirv = (a) => (a && a.isVector3 ? a.clone() : new THREE.Vector3().fromArray(a || [0, 1, 0])).normalize();
const _v = new THREE.Vector3(), _f = new THREE.Vector3(), _rimSun = new THREE.Color();

export class Environment {
  /** @param scene THREE.Scene  @param renderer engine Renderer */
  constructor(scene, renderer) {
    this.scene = scene; this.renderer = renderer;
    const q = (renderer && renderer.q) || {};
    this.uniforms = {
      uNoise: { value: noiseTexture() },
      uTop: { value: col(0x070b24) }, uHorizon: { value: col(0x3b6f8a) }, uBottom: { value: col(0x0b1420) }, uHorizonSun: { value: col(0x3b6f8a) }, uBounce: { value: col(0x222222) },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: col(0xffffff) }, uSunSize: { value: 1 }, uHaze: { value: 0.4 }, uSunGlow: { value: 0.6 }, uSkyGain: { value: 1 }, uEnv: { value: 0 },
      uStars: { value: 0 }, uNebula: { value: 0 }, uNebulaA: { value: col(0x3a1c66) }, uNebulaB: { value: col(0x0e5a6a) }, uTime: { value: 0 },
      uMoon: { value: [new THREE.Vector4(0, 1, 0, 0), new THREE.Vector4(0, 1, 0, 0)] }, uMoonColor: { value: [col(0xffffff), col(0xffffff)] },
      uGiant: { value: new THREE.Vector4(0, 1, 0, 0) }, uGiantColorA: { value: col(0xc8a27a) }, uGiantColorB: { value: col(0x7a5a7c) }, uRingColor: { value: col(0xe8d6b8) }, uRingTilt: { value: 0.4 },
      uScar: { value: new THREE.Vector4(0, 1, 0, 0) }, uScarPower: { value: 0 },
      uCloud: { value: new THREE.Vector4(0, 1, 0.002, 0.3) }, uCloudColor: { value: col(0xffffff) }, uCloudShade: { value: col(0x8090a0) },
      uAurora: { value: new THREE.Vector4(0, 0.4, 0.004, 0) }, uAuroraA: { value: col(0x2cffb0) }, uAuroraB: { value: col(0x9a4cff) },
      uBand: { value: new THREE.Vector4(0, 1, 0, 0) },
      uPhoto: { value: noiseTexture() }, uPhotoP: { value: new THREE.Vector4(0, 0, 1, 1) }, uPhotoTint: { value: col(0xffffff) }, uPhotoQ: { value: new THREE.Vector2(1, 0.85) },
    };
    const mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, defines: { SKY_DETAIL: q.skyDetail ?? 1 }, side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, toneMapped: true });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), mat);
    this.dome.frustumCulled = false; this.dome.renderOrder = 1000; this.dome.name = 'sky';
    this.dome.userData.onQuality = (qq) => { mat.defines.SKY_DETAIL = qq.skyDetail ?? 1; mat.needsUpdate = true; this._applyQuality(qq); };
    scene.add(this.dome);

    // The sun: two fitted, texel-snapped shadow cascades that follow the view (three's SunLight). `target` is kept as a
    // harmless stand-in so code written for a DirectionalLight does not trip.
    this.sun = new SunLight(0xffffff, 3);
    this.sun.target = new THREE.Object3D();
    this.sun.castShadow = true; this.sun.userData.castsShadow = true;
    const s = this.sun.shadow; s.mapSize.set(q.shadowSize || 1024, q.shadowSize || 1024); s.bias = -0.00012; s.normalBias = 0.07; s.radius = q.shadowRadius || 2; s.camera.near = 0.5;
    this.shadowRange = 34;
    this._setShadowBox(this.shadowRange);
    scene.add(this.sun);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 0.7);
    scene.add(this.hemi);
    this.sunDir = new THREE.Vector3(0, 1, 0);
    this._pmrem = null; this._envRT = null; this._envKey = ''; this._envDirty = false;
    this.params = {};

    // dust motes
    const N = 700, pos = new Float32Array(N * 3), seed = new Float32Array(N * 4); let sd = 99991;
    const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) | 0; return ((sd >>> 8) & 0xffff) / 65535; };
    for (let i = 0; i < N; i++) { pos[i * 3] = rnd(); pos[i * 3 + 1] = rnd(); pos[i * 3 + 2] = rnd(); seed[i * 4] = rnd(); seed[i * 4 + 1] = rnd(); seed[i * 4 + 2] = rnd(); seed[i * 4 + 3] = rnd(); }
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); mg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    this.moteUniforms = { uTime: this.uniforms.uTime, uBox: { value: 26 }, uSize: { value: 0.05 }, uScale: { value: 600 }, uDrift: { value: new THREE.Vector3(0.12, 0.03, 0.06) }, uSunView: { value: new THREE.Vector3(0, 0, -1) }, uColor: { value: col(0xffffff) }, uAlpha: { value: 0.5 } };
    this.motes = new THREE.Points(mg, new THREE.ShaderMaterial({ uniforms: this.moteUniforms, vertexShader: MOTE_VERT, fragmentShader: MOTE_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.motes.frustumCulled = false; this.motes.renderOrder = 18; this.motes.name = 'motes'; this._moteMax = N; this._moteDensity = 0;
    scene.add(this.motes);
    this._applyQuality(q);
  }

  _applyQuality(q) {
    this._q = q;
    this._setShadowBox(this.shadowRange);
    if (this.sun) this.sun.shadow.radius = q.shadowRadius || 2;
    if (this.motes) { const n = Math.round(this._moteMax * (q.particles ?? 1) * this._moteDensity); this.motes.geometry.setDrawRange(0, n); this.motes.visible = n > 0; }
  }
  _setShadowBox(r) {
    if (!this.sun) return;
    const far = Math.min((this._q && this._q.shadowFar) || 72, Math.max(26, r * 2.5));
    this.sun.shadow.camera.far = far; this.sun.shadow.camera.updateProjectionMatrix();
  }
  /** Half-size of the shadowed area around the action (metres). Smaller = crisper. */
  setShadowRange(r) { this.shadowRange = r; this._setShadowBox(r); }

  /** Apply a preset name and/or overrides: env.set('dusk', { fog:{color:0x..., density:0.02}, stars:0.8 }) */
  set(preset, overrides) {
    const base = typeof preset === 'string' ? SKY_PRESETS[preset] || SKY_PRESETS.hub : preset || {};
    const p = Object.assign({}, base, overrides || {});
    if (overrides && overrides.photo && base.photo && typeof overrides.photo === 'object') p.photo = Object.assign({}, base.photo, overrides.photo);      // { gain, tint } on top of the preset's photo
    this.params = p; const u = this.uniforms;
    if (p.top !== undefined) u.uTop.value.set(p.top);
    if (p.horizon !== undefined) u.uHorizon.value.set(p.horizon);
    if (p.bottom !== undefined) u.uBottom.value.set(p.bottom);
    u.uHorizonSun.value.set(p.horizonSun ?? p.horizon ?? 0x3b6f8a); u.uSunGlow.value = p.sunGlow ?? 0.6; u.uSkyGain.value = p.skyGain ?? 1;
    u.uBounce.value.set(p.bounce ?? p.hemiGround ?? 0x222222);
    u.uHaze.value = p.haze ?? 0.4;
    this.sunDir.copy(dirv(p.sunDir)); u.uSunDir.value.copy(this.sunDir);
    u.uSunColor.value.set(p.sunColor ?? 0xffffff); u.uSunSize.value = p.sunSize ?? 1;
    this.sun.color.set(p.sunColor ?? 0xffffff); this.sun.intensity = p.sunIntensity ?? 3;
    this.sun.position.copy(this.sunDir).multiplyScalar(100); this.sun.updateMatrixWorld();
    // image-based light now carries most of the ambient; the hemisphere light is a gentle fill on top of it
    this.hemi.color.set(p.hemiSky ?? 0xffffff); this.hemi.groundColor.set(p.hemiGround ?? 0x222222); this.hemi.intensity = (p.hemiIntensity ?? 0.7) * 0.8;
    // characters pick up a thin rim of sky light so they separate from dark ground
    charLook.rim.value.set(p.hemiSky ?? 0xffffff).lerp(_rimSun.set(p.sunColor ?? 0xffffff), 0.25).multiplyScalar(p.rim ?? 0.55);
    u.uStars.value = p.stars ?? 0; u.uNebula.value = p.nebula ?? 0;
    if (p.nebulaA !== undefined) u.uNebulaA.value.set(p.nebulaA);
    if (p.nebulaB !== undefined) u.uNebulaB.value.set(p.nebulaB);
    if (p.band) { const d = dirv(p.band.normal); u.uBand.value.set(d.x, d.y, d.z, p.band.strength ?? 0.6); } else u.uBand.value.w = 0;
    for (let i = 0; i < 2; i++) {
      const m = p.moons && p.moons[i];
      if (m) { const d = dirv(m.dir); u.uMoon.value[i].set(d.x, d.y, d.z, m.size ?? 0.03); u.uMoonColor.value[i].set(m.color ?? 0xffffff); }
      else u.uMoon.value[i].w = 0;
    }
    if (p.giant) { const d = dirv(p.giant.dir); u.uGiant.value.set(d.x, d.y, d.z, p.giant.size ?? 0.2); u.uGiantColorA.value.set(p.giant.colorA ?? 0xc8a27a); u.uGiantColorB.value.set(p.giant.colorB ?? 0x7a5a7c); u.uRingColor.value.set(p.giant.ring ?? 0xe8d6b8); u.uRingTilt.value = p.giant.tilt ?? 0.4; }
    else u.uGiant.value.w = 0;
    if (p.scar) { const d = dirv(p.scar.dir); u.uScar.value.set(d.x, d.y, d.z, p.scar.size ?? 0.05); u.uScarPower.value = p.scar.power ?? 0.8; }
    else { u.uScar.value.w = 0; u.uScarPower.value = 0; }
    const c = p.clouds;
    if (c && (c.cover ?? 0) > 0) { u.uCloud.value.set(c.cover, c.scale ?? 1, c.speed ?? 0.002, c.soft ?? 0.3); u.uCloudColor.value.set(c.color ?? 0xffffff); u.uCloudShade.value.set(c.shade ?? 0x8090a0); } else u.uCloud.value.x = 0;
    this._setPhoto(p);
    const a = p.aurora;
    if (a && (a.strength ?? 0) > 0) { u.uAurora.value.set(a.strength, a.height ?? 0.4, a.speed ?? 0.004, 0); u.uAuroraA.value.set(a.colorA ?? 0x2cffb0); u.uAuroraB.value.set(a.colorB ?? 0x9a4cff); } else u.uAurora.value.x = 0;
    if (p.fog) {
      if (p.fog.density !== undefined) this.scene.fog = (p.fog.falloff ?? 0.025) > 0 ? new HeightFog(p.fog.color, p.fog.density, p.fog.falloff ?? 0.025, p.fog.base ?? 0) : new THREE.FogExp2(p.fog.color, p.fog.density);
      else this.scene.fog = new THREE.Fog(p.fog.color, Math.max(0, p.fog.near ?? 10), p.fog.far ?? 200);
    } else this.scene.fog = null;
    const m = p.motes, mu = this.moteUniforms;
    this._moteDensity = m ? (m.density ?? 0.5) : 0;
    if (m) { mu.uColor.value.set(m.color ?? 0xffffff); mu.uSize.value = m.size ?? 0.05; mu.uAlpha.value = m.alpha ?? 0.5; mu.uDrift.value.fromArray(m.drift || [0.12, 0.03, 0.06]); }
    this._applyQuality(this._q || {});
    if (this.renderer) { this.renderer.setExposure(p.exposure ?? 1); if (this.renderer.setGrade) this.renderer.setGrade(p.grade || {}); }
    this.scene.environmentIntensity = p.envIntensity ?? 1.2;
    // only re-bake the environment when something that changes the sky's light actually changed
    const key = JSON.stringify([this._photoKey, p.top, p.horizon, p.bottom, p.horizonSun, p.bounce, p.hemiGround, p.sunDir, p.sunColor, p.sunSize, p.sunGlow, p.skyGain, p.nebula, p.nebulaA, p.nebulaB, p.giant, p.moons, p.scar, p.clouds, p.aurora, p.band, p.haze]);
    if (key !== this._envKey) { this._envKey = key; if (this._envRT) this._envDirty = true; else this.bakeEnvMap(); }
    return this;
  }

  /** Photographed sky for these params (or none). Loads lazily; until the picture is there the procedural sky shows. */
  _setPhoto(p) {
    const u = this.uniforms, ph = p.photo && typeof p.photo === 'object' ? p.photo : (typeof p.photo === 'string' ? { name: p.photo } : null);
    const off = typeof location !== 'undefined' && /[?&]sky=old\b/.test(location.search);
    const max = this.renderer && this.renderer.three ? this.renderer.three.capabilities.maxTextureSize : 4096;
    const url = ph && !off ? [PHOTO_DIR + ph.name + (max >= 4096 ? '_4k.jpg' : '_1k.jpg'), PHOTO_DIR + ph.name + '_1k.jpg'].find((f) => _photoSet.has(f)) : null;
    if (!url) { u.uPhotoP.value.x = 0; this._photoKey = ''; this._photoWant = null; return; }
    const sunAz = Math.atan2(this.sunDir.z, this.sunDir.x);
    const apply = (tex) => {
      if (this._photoWant !== url) return;
      u.uPhoto.value = tex; u.uPhotoP.value.set(ph.mix ?? 0.85, ((ph.az ?? 0) - sunAz) / (Math.PI * 2) + (ph.turn ?? 0), ph.gain ?? 1, ph.clouds ?? 1);
      u.uPhotoTint.value.set(ph.tint ?? 0xffffff); u.uPhotoQ.value.set(ph.stars ?? 1, ph.sun ?? 0.85);
    };
    this._photoWant = url; this._photoKey = JSON.stringify([url, ph]);
    const cur = loadPhoto(url);
    if (cur.tex) apply(cur.tex);
    else { u.uPhotoP.value.x = 0; cur.pending.then((tex) => { if (tex && this._photoWant === url && !this._disposed) { apply(tex); this._envDirty = true; if (!this._envRT) this.bakeEnvMap(); } }); }
  }

  /** Re-render the sky into a PMREM env map (done for you after `set`; call again only if you changed sky uniforms by hand). */
  bakeEnvMap() {
    this._envDirty = false;
    if (!this.renderer) return;
    try {
      if (!this._pmrem) this._pmrem = new THREE.PMREMGenerator(this.renderer.three);
      const tmp = new THREE.Scene(); const dome = new THREE.Mesh(this.dome.geometry, this.dome.material);
      tmp.add(dome);
      const old = this._envRT, r = this.renderer.three, rt = r.getRenderTarget();
      this.uniforms.uEnv.value = 1;
      this._envRT = this._pmrem.fromScene(tmp, 0.03, 1, 2000, { size: (this._q && this._q.envSize) || 256 });
      this.uniforms.uEnv.value = 0;
      r.setRenderTarget(rt);
      this.scene.environment = this._envRT.texture;
      if (old) old.dispose();
    } catch (e) { this.uniforms.uEnv.value = 0; console.warn('[env] env map bake failed', e); }
  }

  update(dt, camera, focus) {
    this.uniforms.uTime.value += dt;
    if (this._envDirty) this.bakeEnvMap();
    if (!camera) return;
    this.dome.position.copy(camera.position);
    const r = this.renderer;
    if (r) {
      this.moteUniforms.uScale.value = r.height * r.three.getPixelRatio() * 0.9;
      this.moteUniforms.uSunView.value.copy(this.sunDir).transformDirection(camera.matrixWorldInverse);
      // where the sun sits on screen, for the light-shaft term of the final pass
      camera.getWorldDirection(_f); const facing = _f.dot(this.sunDir);
      let k = 0;
      if (facing > 0.05 && (this.params.shafts ?? 0.5) > 0 && this.sunDir.y > -0.05) {
        _v.copy(camera.position).addScaledVector(this.sunDir, 500).project(camera);
        k = (this.params.shafts ?? 0.5) * THREE.MathUtils.smoothstep(facing, 0.05, 0.45) * THREE.MathUtils.smoothstep(1.9 - Math.max(Math.abs(_v.x), Math.abs(_v.y)), 0, 0.6);
        if (r.setSun) r.setSun(_v.x * 0.5 + 0.5, _v.y * 0.5 + 0.5, k, this.sun.color);
      } else if (r.setSun) r.setSun(0.5, 0.5, 0);
    }
    void focus;
  }

  dispose() {
    this._disposed = true; this._photoWant = null;
    if (this._envRT) this._envRT.dispose();
    if (this._pmrem) this._pmrem.dispose();
    this.dome.geometry.dispose(); this.dome.material.dispose();
    this.motes.geometry.dispose(); this.motes.material.dispose();
    if (this.sun.dispose) this.sun.dispose();
  }
}
