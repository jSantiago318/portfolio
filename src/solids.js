// The dice as plain numbers: corners, flat sides and what is printed on each.
// No 3D library here, so the falling dice can run in a small worker of their own. dice.js turns the same numbers into 3D.
const G = (1 + Math.sqrt(5)) / 2, PM = [-1, 1];
export const SIDES = [4, 6, 8, 10, 12, 20];
/** name, resin, number colour */
export const COLOURS = [['red', '#dd3a2c', '#fff3d6'], ['gold', '#eaa621', '#22302e'], ['ivory', '#f4ead2', '#22302e'], ['blue', '#2f7fd6', '#fff3d6'], ['purple', '#8257c8', '#fff3d6'], ['black', '#2c3036', '#fff3d6']];
/** The die this visitor picked last time: how many sides, and its colour. */
export function saved() {
  let sides = 20, colour = COLOURS[0];
  try { const [n, name] = (localStorage.getItem('die') || '').split(' '); if (SIDES.includes(+n)) sides = +n; colour = COLOURS.find((c) => c[0] === name) || colour; } catch { /* private window */ }
  return [sides, colour];
}

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const sub = (a, b) => add(a, mul(b, -1));
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(...a);
export const unit = (a) => mul(a, 1 / len(a));

const spin = (a, b, c) => [[a, b, c], [b, c, a], [c, a, b]];
const pairs = (f) => PM.flatMap((a) => PM.flatMap((b) => f(a, b)));
const CORNERS = {
  4: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
  6: PM.flatMap((x) => pairs((y, z) => [[x, y, z]])),
  8: PM.flatMap((a) => spin(a, 0, 0)),
  10: [[0, 1, 0], [0, -1, 0], ...Array.from({ length: 10 }, (_, k) => { const a = (k * Math.PI) / 5, c = Math.cos(Math.PI / 5); return [Math.cos(a), ((k % 2 ? 1 : -1) * (1 - c)) / (1 + c), Math.sin(a)]; })],
  12: [...PM.flatMap((x) => pairs((y, z) => [[x, y, z]])), ...pairs((a, b) => spin(0, a / G, b * G))],
  20: pairs((a, b) => spin(0, a, b * G)),
};
const SIZE = { 4: 2.15, 6: 1.85, 8: 1.8, 10: 1.7, 12: 1.6, 20: 1.6 }; // centre to corner

/** The flat sides of a solid: outward direction, middle and corners in order. */
function flats(corners) {
  const out = [];
  for (let i = 0; i < corners.length; i++) for (let j = i + 1; j < corners.length; j++) for (let k = j + 1; k < corners.length; k++) {
    let n = unit(cross(sub(corners[j], corners[i]), sub(corners[k], corners[i]))), d = dot(n, corners[i]);
    if (Math.abs(d) < 1e-5) continue;
    if (d < 0) { n = mul(n, -1); d = -d; }
    if (corners.some((v) => dot(n, v) > d + 1e-4) || out.some((f) => dot(f.n, n) > 0.999)) continue;
    const ring = corners.filter((v) => Math.abs(dot(n, v) - d) < 1e-3), c = mul(ring.reduce(add), 1 / ring.length);
    const u = unit(sub(ring[0], c)), w = cross(n, u), turn = (v) => Math.atan2(dot(sub(v, c), w), dot(sub(v, c), u));
    out.push({ n, c, ring: ring.sort((a, b) => turn(a) - turn(b)) });
  }
  return out;
}
/** Opposite sides add up to one more than the number of sides, and neighbours are far apart in value. */
const STEP = { 6: 2, 8: 3, 10: 2, 12: 5, 20: 3 };
function number(faces, sides) {
  const skew = [0.31, 0.83, -0.47], half = sides / 2;
  [...faces].sort((a, b) => dot(b.n, skew) - dot(a.n, skew)).slice(0, half).forEach((f, i) => {
    const low = ((i * STEP[sides]) % half) + 1;
    f.k = i % 2 ? sides + 1 - low : low;
    faces.find((o) => dot(o.n, f.n) < -0.999).k = sides + 1 - f.k;
  });
}

const made = {};
/** One solid. Each face has n (which way it looks), c (its middle), ring (its corners), k (its number) and marks: every number printed on it, as { k, c, up, s }. */
export function shape(sides) {
  if (made[sides]) return made[sides];
  const raw = CORNERS[sides], far = Math.max(...raw.map(len)), corners = raw.map((c) => mul(c, SIZE[sides] / far)), faces = flats(corners);
  if (sides !== 4) number(faces, sides);
  for (const f of faces) {
    const inner = Math.min(...f.ring.map((v, i) => len(sub(mul(add(v, f.ring[(i + 1) % f.ring.length]), 0.5), f.c))));
    // A d4 reads from its top corner, so each side carries the numbers of its three corners.
    if (sides === 4) { f.marks = f.ring.map((v) => ({ k: corners.indexOf(v) + 1, c: add(f.c, mul(sub(v, f.c), 0.44)), up: unit(sub(v, f.c)), s: inner * 0.62 })); f.k = f.marks[0].k; f.up = f.marks[0].up; continue; }
    const tip = sides === 6 ? mul(add(f.ring[0], f.ring[1]), 0.5) : sides === 10 ? f.ring.reduce((a, v) => (Math.abs(v[1]) > Math.abs(a[1]) + 1e-4 ? v : a)) : f.ring[0];
    f.up = unit(sub(tip, f.c));
    f.marks = [{ k: f.k, c: f.c, up: f.up, s: inner * (sides === 6 ? 1 : 1.22) }];
  }
  return (made[sides] = { sides, corners, faces, size: SIZE[sides] });
}
