// A full set of dice, built in code so they match: d4, d6, d8, d10, d12 and d20, in six colours.
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { COLOURS, shape } from './solids.js';

const { Vector3: V } = THREE, vec = (a) => new V(...a), solids = {};
function solid(sides) {
  if (solids[sides]) return solids[sides];
  const { corners, faces, size } = shape(sides);
  // Sand the edges down a little: pull every side in, then wrap the result.
  const round = faces.flatMap((f) => f.ring.map((v) => vec(v).sub(vec(f.c)).multiplyScalar(0.9).add(vec(f.c))));
  const p = [], uv = [], norm = [], index = [];
  for (const { n, marks } of faces) for (const { k, c, up, s } of marks) {
    const u = vec(up), r = u.clone().cross(vec(n)), at = vec(c).addScaledVector(vec(n), 0.006), x = ((k - 1) % 5) / 5, y = 1 - (Math.floor((k - 1) / 5) + 1) / 4, i = p.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(...at.clone().addScaledVector(r, a * s).addScaledVector(u, b * s).toArray()); norm.push(...n); uv.push(x + (a + 1) / 10, y + (b + 1) / 8); }
    index.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const digits = new THREE.BufferGeometry();
  digits.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); digits.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3)); digits.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); digits.setIndex(index);
  return (solids[sides] = { sides, size, body: new ConvexGeometry(round), digits, hull: new Float32Array(round.flatMap((v) => v.toArray())), tops: sides === 4 ? corners.map((c, i) => [vec(c).normalize(), i + 1]) : faces.map((f) => [vec(f.n), f.k]) });
}

const inks = {}, resins = {};
const ink = (col) => (inks[col] ||= (() => {
  const c = document.createElement('canvas'); c.width = 800; c.height = 640;
  const g = c.getContext('2d'); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 112px "National Park"';
  for (let k = 1; k <= 20; k++) { const x = ((k - 1) % 5) * 160 + 80, y = Math.floor((k - 1) / 5) * 160 + 80; g.fillText(k, x, y + 8); if (k === 6 || k === 9) g.fillRect(x - 30, y + 52, 60, 9); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 0.6 });
})());
// Cast resin: two close shades swirled together.
const resin = (col) => (resins[col] ||= (() => {
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.28 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRaw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRaw = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRaw;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 q = vRaw * 2.1; q += 0.9 * sin(q.yzx * 1.7) + 0.4 * sin(q.zxy * 3.9);\nfloat swirl = sin(q.x + q.y * 1.3 - q.z * 0.7) * 0.5 + 0.5;\ndiffuseColor.rgb = mix(diffuseColor.rgb * 0.72, min(diffuseColor.rgb * 1.16 + 0.025, 1.0), smoothstep(0.1, 0.9, swirl));');
  };
  m.customProgramCacheKey = () => 'resin';
  return m;
})());

/** One die. look: what to draw. hull: its shape for the physics. read(q): the number it shows when turned by q. */
export function makeDie(sides, colour = COLOURS[0]) {
  const s = solid(sides), look = new THREE.Group(), numbers = new THREE.Mesh(s.digits, ink(colour[2]));
  numbers.userData.flat = true;
  look.add(new THREE.Mesh(s.body, resin(colour[1])), numbers);
  look.userData.box = [[-1, -1, -1], [1, 1, 1]];
  const v = new V(), read = (q) => { let best = -9, k = 0; for (const [n, i] of s.tops) { const y = v.copy(n).applyQuaternion(q).y; if (y > best) { best = y; k = i; } } return k; };
  return { ...s, look, read };
}

/** The same die as a flat drawing for the picker, showing the side you ask for. It takes its colours from --die and --pip. */
export function icon(sides, side = sides) {
  const s = shape(sides), f = sides === 4 ? s.faces[0] : s.faces.find((o) => o.k === side);
  const view = new THREE.Matrix4().makeBasis(vec(f.up).cross(vec(f.n)), vec(f.up), vec(f.n)).transpose();
  const tilt = new THREE.Matrix4().makeRotationFromEuler(sides === 6 ? new THREE.Euler(0.42, -0.5, 0) : sides === 4 ? new THREE.Euler(-0.3, 0.35, 0) : new THREE.Euler(0, 0, 0));
  view.premultiply(tilt);
  const k = 27 / s.size, at = (v) => { const p = vec(v).applyMatrix4(view); return [(p.x * k).toFixed(1), (-p.y * k).toFixed(1)]; };
  const shapes = s.faces.map((o) => [o, vec(o.n).applyMatrix4(view)]).filter(([, n]) => n.z > 0.02).map(([o, n]) => {
    const d = o.ring.map((v) => at(v).join(',')).join(' '), l = n.x * -0.35 + n.y * 0.6 + n.z * 0.55 - 0.45;
    return `<polygon points="${d}" fill="var(--die)"/><polygon points="${d}" fill="${l > 0 ? '#fff' : '#000'}" fill-opacity="${Math.min(0.42, Math.abs(l) * 0.55).toFixed(2)}" stroke="#0005" stroke-width="1" stroke-linejoin="round"/>`;
  }).join('');
  const [x, y] = at(f.c), size = { 4: 17, 6: 24, 8: 19, 10: 16, 12: 19, 20: 14 }[sides];
  return `<svg viewBox="-30 -30 60 60" aria-hidden="true">${shapes}<text x="${x}" y="${+y + size * 0.36}" text-anchor="middle" font-size="${size}" fill="var(--pip)">${side}</text></svg>`;
}
