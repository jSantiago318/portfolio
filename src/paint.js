// Two kinds of paint. The things on the desk start as grey primer and get their real colours where the die goes.
// The mat underneath takes brush strokes in whatever colour the die is carrying.
import * as THREE from 'three';

const W = 60, H = 42, small = matchMedia('(pointer: coarse)').matches, N = small ? 512 : 1024, T = small ? 1024 : 2048; // both pictures cover W x H units; N and T are their widths
const canvas = (n) => { const c = document.createElement('canvas'); c.width = n; c.height = Math.round((n * H) / W); return c.getContext('2d', { willReadFrequently: n === N }); };
const texture = (g) => { const t = new THREE.CanvasTexture(g.canvas); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };
const g = canvas(N), ink = canvas(T), mask = texture(g), tint = texture(ink); // mask: red = painted thing, blue = wet mat. tint: the colour there
tint.colorSpace = THREE.SRGBColorSpace;
ink.lineCap = 'round';
const X = (x, n) => ((x + W / 2) / W) * n, Z = (z, n) => ((z + H / 2) / W) * n;
const THING = '#f00', MAT = '#00f';

function spot(x, z, r, channel) {
  const a = X(x, N), b = Z(z, N), k = (r / W) * N, f = g.createRadialGradient(a, b, 0, a, b, k);
  f.addColorStop(0, channel); f.addColorStop(0.68, channel); f.addColorStop(1, '#000');
  g.globalCompositeOperation = 'lighten'; // keeps the other channel
  g.fillStyle = f;
  g.fillRect(a - k, b - k, 2 * k, 2 * k);
  mask.needsUpdate = true;
}
const shade = (col, l) => `#${new THREE.Color(col).offsetHSL(0, 0, l).getHexString()}`;
const line = (ax, az, bx, bz, w, col) => { ink.strokeStyle = col; ink.lineWidth = (w / W) * T; ink.beginPath(); ink.moveTo(X(ax, T), Z(az, T)); ink.lineTo(X(bx, T), Z(bz, T)); ink.stroke(); tint.needsUpdate = true; };

/** The die colours in the things on the desk it passes. */
export const dab = (x, z, r = 1.25) => spot(x, z, r, THING);
/** One pull of the brush along the mat, with bristle marks. */
const HAIRS = [-0.9, -0.7, -0.52, -0.3, -0.12, 0.08, 0.27, 0.45, 0.66, 0.86].map((o, i) => [o, [0.07, -0.09, 0.03, 0.1, -0.07, 0, 0.08, -0.1, 0.05, -0.07][i]]);
export function stroke(ax, az, bx, bz, col, w = 0.86) {
  const d = Math.hypot(bx - ax, bz - az);
  if (d < 0.01) return;
  const nx = (-(bz - az) / d) * w, nz = ((bx - ax) / d) * w;
  line(ax, az, bx, bz, w * 2.3, col);
  for (const [o, l] of HAIRS) line(ax + nx * o, az + nz * o, bx + nx * o, bz + nz * o, w * 0.2, shade(col, l));
  for (let i = 0, n = Math.ceil(d / 0.22); i <= n; i++) spot(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n, w, MAT);
}
const puddle = (x, z, r, col) => { line(x, z, x + 0.001, z, r * 2 + 0.3, col); spot(x, z, r, MAT); };

const blooms = [];
/** Colour bursting out from a spot. col: also splashes the mat. now: no animation. */
export function bloom(x, z, max, { col, now } = {}) { blooms.push({ x, z, r: 0.8, max, col }); if (now) spread(99); }
export function spread(dt) {
  for (let i = blooms.length - 1; i >= 0; i--) {
    const b = blooms[i];
    b.r = Math.min(b.max, b.r + dt * (5 + b.r));
    dab(b.x, b.z, b.r * 1.15);
    if (b.col) puddle(b.x, b.z, b.r, b.col);
    if (b.r < b.max) continue;
    blooms.splice(i, 1);
    if (b.col) for (let k = 0; k < 11; k++) { const a = k * 2.4 + b.x, d = b.max + 0.2 + ((k * 7) % 5) * 0.27; puddle(b.x + Math.cos(a) * d, b.z + Math.sin(a) * d, 0.16 + ((k * 3) % 4) * 0.09, shade(b.col, ((k % 3) - 1) * 0.05)); }
  }
}
const wipe = (col) => { blooms.length = 0; g.globalCompositeOperation = 'source-over'; g.fillStyle = col; g.fillRect(0, 0, N, N); mask.needsUpdate = true; };
/** Back to grey primer and a clean mat. */
export const prime = () => wipe('#000');
/** Everything painted at once. */
export const flood = () => wipe(THING);
/** How painted a spot is, 0 to 1: the things on the desk there, or the mat. */
export const wet = (x, z, mat) => g.getImageData(X(x, N) | 0, Z(z, N) | 0, 1, 1).data[mat ? 2 : 0] / 255;
prime();

const NOISE = `
varying vec2 vCoat;
uniform sampler2D uMask;
float ph(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 26347.31); }
float pn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ph(i), ph(i + vec2(1, 0)), f.x), mix(ph(i + vec2(0, 1)), ph(i + vec2(1, 1)), f.x), f.y); }
const vec2 SHEET = vec2(${W}.0, ${H}.0);
vec4 maskAt(vec2 p) { return texture2D(uMask, p / SHEET + 0.5); }`;

const shared = new Map();
/** Puts a coat of primer over a material. home: where a loose piece belongs, so it keeps its paint when knocked away. */
export function coat(mat, home) {
  if (Array.isArray(mat)) return mat.map((m) => coat(m, home));
  if (!home && shared.has(mat)) return shared.get(mat);
  const m = mat.clone();
  m.onBeforeCompile = (s) => {
    s.uniforms.uMask = { value: mask };
    s.uniforms.uHome = { value: new THREE.Vector2(...(home || [0, 0])) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCoat;\nuniform vec2 uHome;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_BATCHING
vCoat = (modelMatrix * batchingMatrix * vec4(transformed, 1.0)).xz;
#else
vCoat = (modelMatrix * vec4(transformed, 1.0)).xz;
#endif
${home ? 'vCoat = uHome + (vCoat - modelMatrix[3].xz) * 0.5;' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + NOISE)
      .replace('#include <alphamap_fragment>', `
float paint = smoothstep(0.44, 0.56, maskAt(vCoat).r + (pn(vCoat * 3.2) * 0.65 + pn(vCoat * 11.0) * 0.35 - 0.5) * 0.7);
float tone = sqrt(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)));
diffuseColor.rgb = mix(vec3(0.52, 0.53, 0.55) * (0.42 + 0.85 * tone), diffuseColor.rgb, paint);
#include <alphamap_fragment>`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.92, roughnessFactor, paint);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = mix(vec3(dot(totalEmissiveRadiance, vec3(0.33))) * 0.6, totalEmissiveRadiance, paint);');
  };
  m.customProgramCacheKey = () => `coat${home ? 1 : 0}`;
  if (!home) shared.set(mat, m);
  return m;
}

/** A flat surface that takes brush strokes. Its brightest print (the lettering) stays clean, like masking fluid. */
export function soak(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uMask = { value: mask };
    s.uniforms.uTint = { value: tint };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCoat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCoat = (modelMatrix * vec4(transformed, 1.0)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>${NOISE}
uniform sampler2D uTint;
vec3 inkAt(vec2 p) { return texture2D(uTint, (p + (vec2(pn(p * 4.0), pn(p * 4.0 + 9.0)) - 0.5) * 0.16) / SHEET + 0.5).rgb; }
float wetAt(vec2 p) { return smoothstep(0.42, 0.56, maskAt(p).b + (pn(p * 2.4) * 0.55 + pn(p * 9.0) * 0.45 - 0.5) * 0.6); }
float thick(vec2 p) { return wetAt(p) * (0.6 + dot(inkAt(p), vec3(0.4))); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float clean = smoothstep(0.42, 0.62, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)));
float wetness = wetAt(vCoat) * (1.0 - clean);
diffuseColor.rgb = mix(diffuseColor.rgb, inkAt(vCoat) * (0.9 + 0.2 * pn(vCoat * 6.0)), wetness);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.42, wetness);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float t0 = thick(vCoat);
vec2 dh = vec2(thick(vCoat + vec2(0.05, 0.0)) - t0, thick(vCoat + vec2(0.0, 0.05)) - t0) * 0.75 * (1.0 - clean);
normal = normalize((viewMatrix * vec4(normalize(vec3(-dh.x, 1.0, -dh.y)), 0.0)).xyz);`);
  };
  return m;
}
