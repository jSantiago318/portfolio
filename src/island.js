// Puerto Rico, made of keycaps. Every key goes down under the die, makes its own sound and gets its paint.
import { THREE } from './stage.js';
import { RAPIER, land, world } from './sea.js';
import { paint, std } from './case.js';
import { of, onLang } from './lang.js';
import { places } from './places.js';
import DATA from './island.json'; // made by scripts/island.py from the real coast and mountains

const P = 1.5, Q = P / 4, TRAVEL = 0.3, seed = { n: 11 }, rnd = () => (seed.n = (seed.n * 16807) % 2147483647) / 2147483647, pick = (l) => l[Math.floor(rnd() * l.length)];
/* What is on the keys. Letters play notes; pictures sound like what they show. */
const PICTURES = ['wave', 'shell', 'fish', 'sun', 'palm', 'coqui', 'coffee', 'rain', 'drum', 'guiro', 'maraca', 'bell', 'cat', 'star', 'flower'];
const COAST = ['wave', 'wave', 'shell', 'fish', 'sun', 'palm', 'palm'], HILLS = ['coqui', 'coqui', 'coqui', 'coffee', 'coffee', 'rain', 'flower'], PLAIN = ['drum', 'guiro', 'maraca', 'bell', 'cat', 'cat', 'star', 'flower', 'coqui'];
const SEASIDE = ['#f7d49a', '#f4b860', '#f39a78', '#fbe6bd', '#e9785f', '#62bdb4'], FIELDS = ['#c9dc7c', '#a5cd69', '#f3d05c', '#88c58d', '#b9d871'], SLOPES = ['#74bf67', '#52ab60', '#8fca5e', '#43a074'], PEAKS = ['#2f8f57', '#257a4e', '#3b9a62', '#1f6c54'], BLOOMS = ['#f07f98', '#f5a13c', '#e4553e', '#b79be6', '#fff0d0'];
const BLANK = new THREE.Color('#f3e8d2'), HIGH = new THREE.Color('#c9ab80'), FAINT = new THREE.Color('#a58468'), DARK = new THREE.Color('#6b4238'), INK = new THREE.Color('#4a2a24'), PALE = new THREE.Color('#fbeed2');

export const keys = DATA.map(([x, z, n, rows, top, kind, high, stop], i) => {
  const k = { i, x, z, n, rows, top, kind, high, stop, hw: (n * Q) / 2, hd: (rows * P) / 2, y: 0, vy: 0, want: 0, down: false, hold: 0, wait: -1, wet: 0, aim: 0 };
  if (stop) return k;
  const art = kind === 'edge' ? rnd() < 0.8 : rnd() < 0.42, from = kind === 'edge' ? COAST : high > 330 ? HILLS : PLAIN;
  k.sign = art ? pick(from) : pick([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']);
  k.voice = art ? k.sign : pick(high > 330 ? ['marimba', 'box', 'marimba'] : ['cuatro', 'cuatro', 'marimba', 'bass']);
  k.note = Math.round((x + 36) / 5.2) + (Math.round(-z / P) % 2) * 2; // low in the west, high in the east
  k.colour = new THREE.Color(rnd() < 0.13 ? pick(BLOOMS) : pick(kind === 'edge' ? SEASIDE : high > 520 ? PEAKS : high > 210 ? SLOPES : FIELDS));
  k.blank = kind === 'edge' ? DARK : BLANK.clone().lerp(HIGH, Math.min(1, high / 620) ** 1.2); // unpainted, the mountains still show
  const c = k.colour; k.inkWet = c.r * 0.3 + c.g * 0.6 + c.b * 0.1 > 0.3 ? INK : PALE; k.inkDry = kind === 'edge' ? PALE : high > 330 ? new THREE.Color('#86644c') : FAINT;
  return k;
});

/** One cap, its dished top at height 0 and its skirt reaching down below the mat. */
export function cap(w, d, { skirt = 3.4, dish = 0.1, N = 24 } = {}) {
  const pos = [], idx = [], hw = w / 2, hd = d / 2; let rings = 0;
  const loop = (x0, z0, r, y) => { for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + Math.PI / N, c = Math.cos(a), s = Math.sin(a), q = Math.min(r, x0, z0), x = Math.sign(c) * (x0 - q) + c * q, z = Math.sign(s) * (z0 - q) + s * q; pos.push(x, y(x, z), z); } rings++; };
  for (const [i, y, r] of [[0.045, -skirt, 0.2], [0.045, -Math.min(0.95, skirt - 0.1), 0.2], [0.13, -0.34, 0.24], [0.17, -0.13, 0.26], [0.215, -0.035, 0.28], [0.28, 0, 0.3]]) loop(hw - i, hd - i, r, () => y);
  const a = hw - 0.28, b = hd - 0.28, low = (x, z) => -dish * (1 - Math.min(1, (w > d * 1.2 ? 0 : (x / a) ** 2) + (z / b) ** 2));
  for (const s of [0.86, 0.62, 0.34, 0.03]) loop(a - b * (1 - s), b * s, Math.min(0.3, b * s), low);
  for (let r = 0; r < rings - 1; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, p = r * N, q = p + N; idx.push(p + i, q + i, p + j, p + j, q + i, q + j); }
  const last = (rings - 1) * N; for (let i = 1; i < N - 1; i++) idx.push(last, last + i + 1, last + i);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const plastic = new THREE.MeshStandardMaterial({ roughness: 0.46 });

/* The keys, grouped by size so the graphics card draws them in a few goes */
const groups = new Map(), m4 = new THREE.Matrix4(), tint = new THREE.Color();
for (const k of keys) if (!k.stop) (groups.get(k.n) || groups.set(k.n, []).get(k.n)).push(k);
for (const [n, list] of groups) {
  const o = new THREE.InstancedMesh(cap(n * Q, P), plastic, list.length); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; land.add(o);
  list.forEach((k, i) => { k.o = o; k.at = i; });
}
/* The signs on them: one sheet of letters and pictures, 8 by 8 */
const CELL = 128, sheet = paint(CELL * 8, CELL * 8, (g) => {
  g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const dot = (x, y, r, ry = r, a = 0) => { g.beginPath(); g.ellipse(x, y, r, ry, a, 0, 7); g.fill(); }, line = (w, ...p) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }, cut = (f) => { g.globalCompositeOperation = 'destination-out'; f(); g.globalCompositeOperation = 'source-over'; };
  const DRAW = {
    wave() { for (const y of [-18, 4, 26]) { g.lineWidth = 9; g.beginPath(); for (let x = -40; x <= 40; x += 2) g.lineTo(x, y + Math.sin(x / 7.5) * 8); g.stroke(); } },
    shell() { g.beginPath(); g.moveTo(0, 36); for (let i = 0; i <= 6; i++) { const a = Math.PI + (i / 6) * Math.PI, b = Math.PI + ((i + 0.5) / 6) * Math.PI; g.lineTo(Math.cos(a) * 40, 6 + Math.sin(a) * 38); if (i < 6) g.quadraticCurveTo(Math.cos(b) * 50, 6 + Math.sin(b) * 48, Math.cos(a + Math.PI / 6) * 40, 6 + Math.sin(a + Math.PI / 6) * 38); } g.closePath(); g.fill(); cut(() => { for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) line(5, [Math.sin(a) * 8, 24], [Math.sin(a) * 34, 4 - Math.cos(a) * 24]); }); },
    fish() { dot(-6, 0, 30, 19); g.beginPath(); g.moveTo(18, 0); g.lineTo(42, -20); g.lineTo(42, 20); g.fill(); cut(() => dot(-20, -4, 4.5)); },
    sun() { dot(0, 0, 18); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; line(8, [Math.cos(a) * 28, Math.sin(a) * 28], [Math.cos(a) * 40, Math.sin(a) * 40]); } },
    palm() { g.lineWidth = 9; g.beginPath(); g.moveTo(-6, 42); g.quadraticCurveTo(-4, 8, 6, -12); g.stroke(); for (const [x, y, u, v] of [[-38, -2, -20, -34], [44, 2, 30, -32], [-20, -40, -6, -36], [34, -38, 18, -40], [-28, 18, -22, -10], [34, 20, 30, -6]]) { g.lineWidth = 8; g.beginPath(); g.moveTo(6, -14); g.quadraticCurveTo(u, v, x, y); g.stroke(); } },
    coqui() { dot(0, 10, 25, 22); dot(0, -10, 24, 17); dot(-17, -24, 11); dot(17, -24, 11); for (const s of [-1, 1]) { line(8, [s * 20, 14], [s * 40, 2], [s * 36, 32]); line(7, [s * 14, 26], [s * 24, 42]); dot(s * 38, 34, 6); dot(s * 26, 42, 5); } cut(() => { dot(-17, -25, 5); dot(17, -25, 5); g.lineWidth = 4; g.beginPath(); g.arc(0, -14, 16, 0.5, Math.PI - 0.5); g.stroke(); }); },
    coffee() { g.beginPath(); g.roundRect(-30, -6, 46, 40, [4, 4, 18, 18]); g.fill(); g.lineWidth = 7; g.beginPath(); g.arc(18, 10, 13, -1.4, 1.4); g.stroke(); for (const x of [-18, 2]) { g.lineWidth = 6; g.beginPath(); g.moveTo(x, -16); g.bezierCurveTo(x - 9, -24, x + 9, -30, x, -40); g.stroke(); } },
    rain() { for (const [x, y, s] of [[0, -12, 1.2], [-24, 20, 0.8], [24, 20, 0.8]]) { g.beginPath(); g.moveTo(x, y - 26 * s); g.bezierCurveTo(x + 4 * s, y - 10 * s, x + 18 * s, y, x + 16 * s, y + 10 * s); g.arc(x, y + 10 * s, 16 * s, 0, Math.PI); g.bezierCurveTo(x - 18 * s, y, x - 4 * s, y - 10 * s, x, y - 26 * s); g.fill(); } },
    drum() { g.beginPath(); g.moveTo(-28, -26); g.quadraticCurveTo(-40, 4, -22, 38); g.lineTo(22, 38); g.quadraticCurveTo(40, 4, 28, -26); g.fill(); dot(0, -28, 29, 10); cut(() => { g.lineWidth = 4; g.beginPath(); g.ellipse(0, -26, 29, 10, 0, 0, Math.PI); g.stroke(); for (const x of [-17, 0, 17]) line(4, [x * 0.9, -4], [x, 28]); }); },
    guiro() { g.save(); g.rotate(-0.7); dot(0, 0, 40, 17); cut(() => { for (let x = -24; x <= 18; x += 8) line(4, [x, -9], [x, 9]); }); g.restore(); line(6, [10, 38], [40, 12]); },
    maraca() { for (const [s, a] of [[-1, -0.5], [1, 0.5]]) { g.save(); g.translate(s * 14, 10); g.rotate(a); dot(0, -26, 15, 19); line(8, [0, -8], [0, 30]); g.restore(); } },
    bell() { g.beginPath(); g.moveTo(-14, -30); g.lineTo(14, -30); g.lineTo(30, 30); g.lineTo(-30, 30); g.closePath(); g.lineWidth = 8; g.stroke(); g.fill(); line(8, [0, -32], [0, -42]); dot(0, 40, 8); },
    cat() { dot(0, 8, 32, 27); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 31, 6); g.lineTo(s * 29, -36); g.lineTo(s * 4, -16); g.fill(); } cut(() => { for (const s of [-1, 1]) { dot(s * 13, 4, 4.5, 7); line(3.5, [s * 12, 18], [s * 26, 15]); } dot(0, 14, 4); }); },
    star() { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 17 : 40; g.lineTo(Math.cos(a) * r, 3 + Math.sin(a) * r); } g.closePath(); g.lineWidth = 6; g.stroke(); g.fill(); },
    flower() { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI * 2; dot(Math.cos(a) * 20, Math.sin(a) * 20, 21, 16, a); } cut(() => { dot(0, 0, 9); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + ((i + 0.5) / 5) * Math.PI * 2; line(4, [0, 0], [Math.cos(a) * 34, Math.sin(a) * 34]); } }); dot(0, 0, 5); },
  };
  const at = (i, f) => { g.save(); g.translate((i % 8) * CELL + CELL / 2, Math.floor(i / 8) * CELL + CELL / 2); g.beginPath(); f(); g.restore(); };
  g.font = '800 92px "National Park"'; [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach((c, i) => at(i, () => g.fillText(c, 0, 8)));
  PICTURES.forEach((n, i) => at(26 + i, () => { g.scale(1.22, 1.22); DRAW[n](); }));
});
const signs = keys.filter((k) => !k.stop), leaf = new THREE.PlaneGeometry(0.78, 0.78, 4, 4); leaf.rotateX(-Math.PI / 2);
{ const a = leaf.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, -0.1 * (1 - Math.min(1, (a.getX(i) ** 2 + a.getZ(i) ** 2) / 0.22)) + 0.016); }
const ink = new THREE.MeshStandardMaterial({ map: sheet, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
ink.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (uv + cell) / 8.;'); };
const marks = new THREE.InstancedMesh(leaf, ink, signs.length); marks.receiveShadow = true; marks.frustumCulled = false; marks.renderOrder = 2; land.add(marks);
{ const cell = new Float32Array(signs.length * 2); signs.forEach((k, i) => { const n = k.sign.length === 1 ? k.sign.charCodeAt(0) - 65 : 26 + PICTURES.indexOf(k.sign); cell.set([n % 8, 7 - Math.floor(n / 8)], i * 2); k.mark = i; }); leaf.setAttribute('cell', new THREE.InstancedBufferAttribute(cell, 2)); }

/* The seven stops: big keys with their name on them */
const face = (p, w, d) => paint(Math.round(w * 110), Math.round(d * 110), (g, W, H) => {
  const s = of(p, 'sign'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a1f1c'; let size = H * 0.6; g.font = `800 ${size}px "National Park"`; size *= Math.min(1, (W * 0.96) / g.measureText(s).width); g.font = `800 ${size}px "National Park"`; g.fillText(s, W / 2, H / 2 + size * 0.07);
});
export const stops = places.map((p) => {
  const k = keys.find((q) => q.stop === p.id), w = k.hw * 2, d = k.hd * 2, o = new THREE.Group(), body = new THREE.Mesh(cap(w, d, { dish: 0.05, N: 40 }), std(p.paint, { roughness: 0.42 }));
  const name = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.75, d - 0.75), std('#ffffff', { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); name.rotation.x = -Math.PI / 2; name.position.y = 0.012; name.receiveShadow = true; name.renderOrder = 2; body.castShadow = body.receiveShadow = true;
  o.add(body, name); o.position.set(k.x, k.top, k.z); land.add(o); k.o = o;
  onLang(() => { name.material.map?.dispose(); name.material.map = face(p, w - 0.75, d - 0.75); name.material.needsUpdate = true; });
  return { p, k, at: [k.x, k.z], land: [k.x, k.z - (k.rows > 2 ? 1.7 : 1.4)] }; // land: the back of the key, so the die doesn't hide its name
});

/* Drawing a key where it is, in the paint it has */
function pose(k) { if (k.stop) k.o.position.y = k.top - k.y; else { m4.makeTranslation(k.x, k.top - k.y, k.z); k.o.setMatrixAt(k.at, m4); k.o.instanceMatrix.needsUpdate = true; marks.setMatrixAt(k.mark, m4); marks.instanceMatrix.needsUpdate = true; } }
function dye(k) { if (k.stop) return; k.o.setColorAt(k.at, tint.lerpColors(k.blank, k.colour, k.wet)); k.o.instanceColor.needsUpdate = true; marks.setColorAt(k.mark, tint.lerpColors(k.inkDry, k.inkWet, k.wet)); marks.instanceColor.needsUpdate = true; }
for (const k of keys) { pose(k); dye(k); }

/* The ground the die feels: the tops of the pressed keys, with a short beach all round */
const gap = (k, x, z) => Math.hypot(Math.max(0, Math.abs(x - k.x) - k.hw), Math.max(0, Math.abs(z - k.z) - k.hd));
export function ground(x, z) { let s = 0, n = 0, near = 9; for (const k of keys) { const d = gap(k, x, z); if (d > 2.4) continue; near = Math.min(near, d); const w = Math.exp(-d * d * 1.6) * Math.min(1, k.rows + 0.2); s += (k.top - TRAVEL) * w; n += w; } if (near > 1.1) return 0; const f = 1 - near / 1.1; return Math.max(0, (s / n) * f * f * (3 - 2 * f)); }
{ const S = 0.5, X0 = -38, Z0 = -13, NX = 154, NZ = 50, verts = new Float32Array((NX + 1) * (NZ + 1) * 3), tri = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x = X0 + i * S, z = Z0 + j * S, n = j * (NX + 1) + i; verts.set([x, ground(x, z) - 0.004, z], n * 3); if (i < NX && j < NZ) tri.push(n, n + NX + 1, n + 1, n + 1, n + NX + 1, n + NX + 2); }
  const c = RAPIER.ColliderDesc.trimesh(verts, new Uint32Array(tri), RAPIER.TriMeshFlags?.FIX_INTERNAL_EDGES); world.createCollider(c.setFriction(1)); }

/* Moving. heard(key, how hard, 'die' or 'wave') runs each time a key goes down. */
export const count = { get wet() { let n = 0; for (const k of keys) if (!k.stop && k.aim) n++; return n; }, all: signs.length };
const busy = new Set();
export const colourIn = (k, v = 1) => { if (k.stop || k.aim === v) return; k.aim = v; busy.add(k); };
/** Presses a key by itself, after a while. */
export const poke = (k, wait = 0, coat = true) => { k.wait = wait; k.coat = coat; busy.add(k); };
/** A ring of keys going down, out from a point. */
export function wave(x, z, { far = 99, speed = 34, coat = false } = {}) { for (const k of keys) { const d = Math.hypot(k.x - x, k.z - z); if (d < far && d > 0.5) poke(k, d / speed, coat); } }
export function blank(all) { for (const k of keys) { k.wait = -1; colourIn(k, all ? 1 : 0); } }
export function tick(dt, p, size, speed, heard, still) {
  for (const k of keys) { const d = Math.abs(k.x - p.x) > k.hw + 2 || Math.abs(k.z - p.z) > k.hd + 2 ? 9 : gap(k, p.x, p.z), on = d < 0.42 && p.y - size * 0.8 < k.top + 0.16 && p.y > 0; k.under = on; if (on) busy.add(k); }
  for (const k of busy) {
    if (k.wait >= 0 && (k.wait -= dt) < 0) { k.hold = 0.11; heard(k, 5, 'wave'); if (k.coat) colourIn(k); }
    if (k.hold > 0) k.hold -= dt;
    if (k.under && !k.down) { heard(k, speed, 'die'); colourIn(k); }
    k.down = k.under; const want = k.under || k.hold > 0 ? TRAVEL : 0;
    if (want) { k.y += (want - k.y) * Math.min(1, dt * 45); k.vy = 0; } else { k.vy += (-k.y * 900 - k.vy * 34) * dt; k.y += k.vy * dt; }
    if (still && !want) k.y = 0;
    if (k.wet !== k.aim) { k.wet += Math.sign(k.aim - k.wet) * Math.min(Math.abs(k.aim - k.wet), dt * (still ? 99 : 5)); dye(k); }
    const rest = !want && Math.abs(k.y) < 0.002 && Math.abs(k.vy) < 0.02 && k.wait < 0; if (rest) k.y = k.vy = 0;
    pose(k); if (rest && k.wet === k.aim) busy.delete(k);
  }
}
/** How far a point is from a stop's key. */
export const reach = (s, x, z) => gap(s.k, x, z);
