// The things on the mat start out faded. The die gives full colour to whatever it reaches.
// One small picture (the mask) remembers where there is paint; every piece on the board reads it.
import * as THREE from 'three';

const N = 512, SPAN = 34; // the mask covers 34 x 34 units round the middle of the board
const c = document.createElement('canvas');
c.width = c.height = N;
const g = c.getContext('2d', { willReadFrequently: true });
const mask = new THREE.CanvasTexture(c);
mask.flipY = false;
mask.generateMipmaps = false;
mask.minFilter = THREE.LinearFilter;
const px = (v) => ((v + SPAN / 2) / SPAN) * N;
const fill = (col) => { g.fillStyle = col; g.fillRect(0, 0, N, N); mask.needsUpdate = true; };

const blooms = [];
/** Back to bare primer. */
export const prime = () => { blooms.length = 0; fill('#000'); };
/** Everything painted at once. */
export const flood = () => fill('#fff');
/** One touch of the brush. */
export function dab(x, z, r) {
  const X = px(x), Y = px(z), k = (r / SPAN) * N, f = g.createRadialGradient(X, Y, 0, X, Y, k);
  f.addColorStop(0, '#fff'); f.addColorStop(0.7, '#fff'); f.addColorStop(1, '#fff0');
  g.fillStyle = f;
  g.fillRect(X - k, Y - k, 2 * k, 2 * k);
  mask.needsUpdate = true;
}
/** Paint that spreads outward from a spot until it is max units wide each way. */
export const bloom = (x, z, max, now) => (now ? dab(x, z, max) : blooms.push({ x, z, r: 0.8, max }));
export function spread(dt) {
  for (let i = blooms.length - 1; i >= 0; i--) {
    const b = blooms[i];
    b.r = Math.min(b.max, b.r + dt * (5 + b.r));
    dab(b.x, b.z, b.r);
    if (b.r === b.max) blooms.splice(i, 1);
  }
}
/** How painted a spot is, 0 to 1. */
export const wet = (x, z) => g.getImageData(px(x) | 0, px(z) | 0, 1, 1).data[0] / 255;
prime();

const shared = new Map();
/** Returns the material with a coat of primer over it. home: where a loose piece belongs, so it keeps its paint when knocked away. */
export function coat(mat, home) {
  if (Array.isArray(mat)) return mat.map((m) => coat(m, home));
  if (!home && shared.has(mat)) return shared.get(mat);
  const m = mat.clone(), before = mat.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r);
    s.uniforms.uMask = { value: mask };
    s.uniforms.uHome = { value: new THREE.Vector2(...(home || [0, 0])) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCoat;\nuniform vec2 uHome;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  vCoat = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xz;
#else
  vCoat = (modelMatrix * vec4(transformed, 1.0)).xz;
#endif
${home ? 'vCoat = uHome + (vCoat - modelMatrix[3].xz) * 0.5;' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vCoat;
uniform sampler2D uMask;
float ph(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 26347.31); }
float pn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ph(i), ph(i + vec2(1, 0)), f.x), mix(ph(i + vec2(0, 1)), ph(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <alphamap_fragment>', `
float paint = texture2D(uMask, vCoat / ${SPAN.toFixed(1)} + 0.5).r + (pn(vCoat * 3.2) * 0.65 + pn(vCoat * 11.0) * 0.35 - 0.5) * 0.7;
paint = smoothstep(0.44, 0.56, paint);
float tone = sqrt(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)));
vec3 primer = mix(mix(vec3(tone * tone), diffuseColor.rgb, 0.46), vec3(0.40, 0.39, 0.37), 0.2);
diffuseColor.rgb = mix(primer, diffuseColor.rgb, paint);
#include <alphamap_fragment>`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.95, roughnessFactor, paint);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = mix(mix(vec3(dot(totalEmissiveRadiance, vec3(0.33))), totalEmissiveRadiance, 0.46) * 0.6, totalEmissiveRadiance, paint);');
  };
  m.customProgramCacheKey = () => `coat${home ? 1 : 0}${before}`;
  if (!home) shared.set(mat, m);
  return m;
}
