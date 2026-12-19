// Everything on the desk: the cutting mat with the name on it, the eight stops, the painting things and the toys between them.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RAPIER, TABLE, THREE, piece, print, put, scene, world } from './stage.js';
import { makeDie } from './dice.js';
import { lang, of, onLang, t } from './lang.js';
import { coat, soak } from './paint.js';
import { places } from './places.js';
import { COLOURS } from './solids.js';

const NAME = '"Carter One"', TEXT = '"Alegreya Sans"', CREAM = '#fbf1d8', INK = '#22302e', RED = '#dd3a2c', URL = 'josanti.vercel.app';
await Promise.all([document.fonts.load(`100px ${NAME}`), document.fonts.load(`700 40px ${TEXT}`)]);
const { Vector3: V } = THREE, FLAT = -Math.PI / 2, small = matchMedia('(pointer: coarse)').matches;
const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const std = (color, more) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...more });
const block = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0) => { const m = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };
const turn = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 40), mat);
const sticker = (w, h, map, more) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#fff', { map, ...more })); m.userData.flat = true; return m; };
/** A group with its own collision box, ready for put(). */
const made = (box, ...parts) => { const g = new THREE.Group(); g.add(...parts); g.userData.box = box; return g; };
const solid = (x, y, z, px, py, pz, q) => { const c = RAPIER.ColliderDesc.cuboid(x, y, z).setTranslation(px, py, pz).setFriction(1); if (q) c.setRotation(q); world.createCollider(c); };

/* The desk, drawn once */
const wood = print(2048, 1390, (g) => {
  const r = dice(7);
  for (let p = 0; p < 5; p++) {
    const y = p * 278, l = 49 + r() * 6;
    g.fillStyle = `hsl(${27 + r() * 4} 40% ${l}%)`; g.fillRect(0, y, 2048, 278);
    g.save(); g.beginPath(); g.rect(0, y, 2048, 278); g.clip();
    const kx = r() * 2048, ky = y + 60 + r() * 160;
    for (let i = -8; i < 76; i++) {
      g.strokeStyle = `hsl(${26 + r() * 8} 44% ${r() > 0.4 ? l - 9 - r() * 9 : l + 5}% / ${0.12 + r() * 0.3})`;
      g.lineWidth = 0.8 + r() * 2.8;
      g.beginPath();
      const y0 = y + i * 4 + r() * 3;
      for (let x = 0; x <= 2048; x += 32) { const d = (x - kx) / 260; g.lineTo(x, y0 + Math.sign(y0 - ky) * 34 * Math.exp(-d * d) * Math.exp(-Math.abs(y0 - ky) / 70) + Math.sin(x / 400 + p * 2) * 5); }
      g.stroke();
    }
    g.restore();
    g.fillStyle = '#5a3d2466'; g.fillRect(0, y, 2048, 2);
  }
});
wood.wrapS = wood.wrapT = THREE.MirroredRepeatWrapping; wood.repeat.set(1.5, 2);
const top = block(92, 2.4, 82, std('#fff', { map: wood, roughness: 0.62 }), 0, TABLE - 1.2, -11, 0.5); // front edge at z = 30; it runs on past the back of the view
top.receiveShadow = true;
scene.add(top);
solid(45.8, 1.2, 40.8, 0, TABLE - 1.2, -11);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 260), std('#4a3728', { roughness: 0.95 }));
floor.rotation.x = FLAT; floor.position.y = -24;
scene.add(floor);

/* The cutting mat */
const MW = 56, MH = 38, PX = small ? 36 : 60;
const grid = print(MW * PX, MH * PX, (g) => {
  g.scale(PX, PX);
  const r = dice(5);
  g.fillStyle = '#17605d'; g.fillRect(0, 0, MW, MH);
  for (let i = 0; i < 7000; i++) { g.fillStyle = r() > 0.5 ? '#ffffff09' : '#00201f14'; g.fillRect(r() * MW, r() * MH, 0.02 + r() * 0.5, 0.03); }
  g.lineWidth = 0.035; // old knife marks
  for (let i = 0; i < 130; i++) { const x = r() * MW, y = r() * MH, a = (r() - 0.5) * 0.9 + (r() > 0.6 ? 1.57 : 0), l = 0.6 + r() * 3; g.strokeStyle = r() > 0.4 ? '#0c3f3d88' : '#4e979088'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 1; i < MW; i++) { g.fillStyle = (i - 3) % 5 ? '#8fd0c22e' : '#a9e0d266'; g.fillRect(i - 0.02, 1, (i - 3) % 5 ? 0.035 : 0.055, MH - 2); }
  for (let i = 1; i < MH; i++) { g.fillStyle = (i - 4) % 5 ? '#8fd0c22e' : '#a9e0d266'; g.fillRect(1, i - 0.02, MW - 2, (i - 4) % 5 ? 0.035 : 0.055); }
  g.strokeStyle = '#a9e0d2aa'; g.lineWidth = 0.07; g.strokeRect(1, 1, MW - 2, MH - 2);
  g.fillStyle = '#a9e0d2aa'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 0.5px ${TEXT}`;
  for (let i = 2; i < MW - 1; i++) { g.fillText(i - 1, i, 0.5); g.fillText(i - 1, i, MH - 0.5); }
  for (let i = 2; i < MH - 1; i++) { g.fillText(i - 1, 0.5, i); g.fillText(i - 1, MW - 0.5, i); }
});
{ const k = 0.7, x = MW / 2, y = MH / 2, q = Math.PI / 2;
  const s = new THREE.Shape().moveTo(k - x, -y).lineTo(x - k, -y).absarc(x - k, k - y, k, -q, 0).lineTo(x, y - k).absarc(x - k, y - k, k, 0, q).lineTo(k - x, y).absarc(k - x, y - k, k, q, 2 * q).lineTo(-x, k - y).absarc(k - x, k - y, k, 2 * q, 3 * q);
  const geo = new THREE.ExtrudeGeometry(s, { depth: -TABLE, bevelEnabled: false, curveSegments: 8 }), uv = geo.attributes.uv, p = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / MW + 0.5, p.getY(i) / MH + 0.5);
  const m = new THREE.Mesh(geo, [soak(std('#fff', { roughness: 0.74, map: grid })), std('#0e4341')]);
  m.rotation.x = FLAT; m.position.y = TABLE; m.receiveShadow = m.castShadow = true;
  scene.add(m);
  solid(x, 0.5, y, 0, -0.5, 0); }

/** Lettering printed on the mat. It sits just above the paint, so it always stays clean. draw(g) works in mat units. */
function lettering(x, z, w, h, draw, { ry = 0, px = small ? 64 : 100 } = {}) {
  const both = {}, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#fff', { transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.set(FLAT, 0, ry); m.position.set(x, 0.012, z); m.receiveShadow = true;
  scene.add(m);
  onLang(() => { m.material.map = both[lang] ||= print(Math.round(w * px), Math.round(h * px), (g) => { g.scale(px, px); g.fillStyle = CREAM; g.textBaseline = 'alphabetic'; draw(g); }); m.material.needsUpdate = true; });
  return m;
}
const say = (g, size, text, x, y, align = 'left') => { g.font = `${size}px ${NAME}`; g.textAlign = align; g.fillText(text, x, y); };
lettering(0.7, -3.7, 19.2, 7.2, (g) => {
  say(g, 3.9, 'Joshua', 0.2, 3.6);
  say(g, 2.1, 'Santiago Ibarra', 0.4, 5.9);
  t('job').forEach((l, i) => say(g, 0.8, l, 13.8, 1.45 + i));
});
lettering(-5.2, 3, 7, 2.2, (g) => t('rules').forEach((l, i) => say(g, 0.72, l, 0.2, 0.8 + i)));
lettering(21.2, 17.1, 11, 1.4, (g) => say(g, 1.05, URL, 10.8, 1, 'right'));
// Which way to roll for the stops that start out of view. An upright window sees less to the sides, so it has its own set.
export const signs = { wide: [], tall: [] };
for (const [set, id, x, z, dx, dz] of [['wide', 'work', 15, 2.4, 1, 0], ['wide', 'projects', -13.2, 1.2, -1, 0], ['wide', 'contact', -2, 6.4, 0, 1], ['wide', 'education', 4.6, 6.4, 0.7, 1], ['wide', 'hobbies', -6.3, 6.4, -0.9, 1],
  ['tall', 'isef', -5, -8.8, -1, -0.5], ['tall', 'research', 6.2, -8.8, 1, -0.5], ['tall', 'work', 6.2, 3.2, 1, 0], ['tall', 'projects', -4.6, 6.9, -1, 0], ['tall', 'education', 5.4, 6.9, 0.7, 1], ['tall', 'hobbies', 0.9, 6.9, -1, 0.7]]) {
  const p = places.find((q) => q.id === id);
  signs[set].push(lettering(x, z, 7.4, 1.9, (g) => {
    say(g, 0.66, of(p, 'sign'), 3.7, 1.75, 'center');
    const a = Math.atan2(dz, dx); g.translate(3.7, 0.55); g.rotate(a); g.strokeStyle = CREAM; g.lineWidth = 0.15; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-0.6, 0); g.lineTo(0.6, 0); g.moveTo(0.2, -0.32); g.lineTo(0.6, 0); g.lineTo(0.2, 0.32); g.stroke();
  }, { px: 64 }));
}

/* Masking tape with names on it */
const tape = (text, col) => {
  const pen = document.createElement('canvas').getContext('2d'); pen.font = `84px ${NAME}`;
  const w = Math.ceil(pen.measureText(text).width) + 100, h = 136;
  return { w, map: print(w, h, (g) => {
    const r = dice(text.length * 31);
    g.beginPath(); g.moveTo(0, 4); g.lineTo(w, 5);
    for (let y = 4; y < h - 4; y += 11) g.lineTo(w - r() * 13, y);
    g.lineTo(w, h - 4); g.lineTo(0, h - 5);
    for (let y = h - 5; y > 4; y -= 11) g.lineTo(r() * 13, y);
    g.closePath(); g.fillStyle = col || '#f1e2b8'; g.fill(); g.clip();
    for (let i = 0; i < 70; i++) { g.fillStyle = r() > 0.5 ? '#ffffff1c' : '#6b4d1a14'; g.fillRect(r() * w, 0, 1 + r() * 4, h); }
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `84px ${NAME}`; g.fillText(text, w / 2, h / 2 + 5);
  }) };
};
function strip(x, z, ry, high, text) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), std('#fff', { transparent: true, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -3 })), both = {};
  m.rotation.set(FLAT, 0, ry); m.position.set(x, 0.02, z); m.receiveShadow = true;
  scene.add(m);
  const show = () => { const [words, col] = text(), s = both[words + col] ||= tape(words, col); m.material.map = s.map; m.material.needsUpdate = true; m.scale.set((s.w / 136) * high, high, 1); };
  onLang(show);
  return show;
}
strip(14.1, -2.5, 0.05, 1.25, () => [t('hire'), '#9ad07c']);

/* The stops. Most stand on a round base. */
const BASE = 0.2, K = 1.3, NOBASE = ['skills', 'contact', 'hobbies'], marks = {}, black = std('#26292b', { roughness: 0.5 });
for (const [i, p] of places.entries()) {
  const [x, z] = p.at;
  if (!NOBASE.includes(p.id)) {
    const rim = turn([[0, 0], [p.r, 0], [p.r, 0.05], [p.r - 0.15, BASE], [0, BASE]], black), ground = new THREE.Mesh(new THREE.CircleGeometry(p.r - 0.2, 48), coat(std(p.paint, { roughness: 0.9 })));
    ground.rotation.x = FLAT; ground.position.y = BASE + 0.005;
    rim.add(ground); rim.position.set(x, 0, z); rim.castShadow = rim.receiveShadow = ground.receiveShadow = true;
    scene.add(rim);
    world.createCollider(RAPIER.ColliderDesc.cylinder(BASE / 2, p.r - 0.08).setTranslation(x, BASE / 2, z).setFriction(1));
  }
  const k = marks[p.id] = { found: false };
  k.show = strip(x, z + (p.tape || p.r + 0.95), [-0.03, 0.025, -0.02, 0.035, -0.03, 0.02, -0.02, 0.03][i], 1.5, () => [of(p, 'sign'), k.found ? p.paint : '']);
}
/** Marks a place as found: 'new' the first time, 'all' when it was the last one. */
export function found(id) {
  const m = marks[id];
  if (m.found) return '';
  m.found = true;
  m.show();
  return Object.values(marks).every((k) => k.found) ? 'all' : 'new';
}
export const forget = () => Object.values(marks).forEach((m) => { m.found = false; m.show(); });
/** Puts things on a stop, measured from its middle. */
const stand = (id) => { const [x, z] = places.find((p) => p.id === id).at; return (what, dx, dy, dz, o = {}) => put(what, x + dx * K, BASE + dy * K, z + dz * K, { ...o, s: (o.s || 1) * K }); };
const loose = (s, mass, more) => ({ s, mass, kind: 'loose', ...more });

/* Personal projects: the cats, the keys that call them, and the market */
export const typing = { keys: [], cats: [] };
{ const add = stand('projects');
  const standee = async (file, dx, dz, h, ry) => {
    const map = await new THREE.TextureLoader().loadAsync(`/kit/${file}.png`);
    map.colorSpace = THREE.SRGBColorSpace;
    const w = (h * map.image.width) / map.image.height, foot = piece.playerstand.clone(true), one = new THREE.PlaneGeometry(w, h);
    const m = std('#fff', { map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.12, alphaTest: 0.5, roughness: 0.85, side: THREE.DoubleSide });
    foot.scale.multiplyScalar(1.5);
    const card = new THREE.Mesh(mergeGeometries([-0.05, -0.025, 0, 0.025, 0.05].map((dz) => one.clone().translate(0, h / 2 + 0.12, dz))), m);
    card.userData.noShade = true;
    return add('cat', dx, 0.01, dz, { object: made([[-w * 0.42, 0, -0.3], [w * 0.42, h, 0.3]], foot, card), ry, kind: 'loose', mass: 0.35 });
  };
  typing.cats = await Promise.all([standee('cat-sit', -1.35, -0.1, 2.5, 0.25), standee('cat-sit2', -0.2, 1.35, 1.9, 0.1)]);
  add('building_market_yellow', 0.75, 0, -0.95, { s: 1.45, ry: -0.3 });
  add('food_burger', 1.55, 0.01, 0.95, loose(1.05, 0.4));
  const side = std('#f0dcb4', { roughness: 0.6 });
  [...'MIAU'].forEach((l, i) => {
    const map = print(256, 256, (g) => { g.fillStyle = '#f7ead0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c84a1c'; g.font = `190px ${NAME}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, 128, 140); });
    const face = sticker(0.86, 0.86, map, { roughness: 0.6 });
    face.rotation.x = FLAT; face.position.y = 0.256;
    typing.keys.push(add('key', -1.86 + i * 1.24, 0.11, 5 - Math.abs(i - 1.5) * 0.1, { object: made([[-0.52, -0.25, -0.52], [0.52, 0.25, 0.52]], block(1.05, 0.5, 1.05, side, 0, 0, 0, 0.12), face), ry: (i - 1.5) * -0.08, kind: 'loose', mass: 0.3 }));
  }); }

/* Research: people waiting at a PARADA, and the hourglass */
export const wait = {};
piece.hourglass.traverse((m) => { if (m.isMesh && m.material.transparent) { m.material.opacity = 0.62; m.material.color.set('#cfeaf2'); m.userData.noShade = true; } });
{ const add = stand('research');
  wait.glass = add('hourglass', 0.95, 0.01, 0.15, loose(0.95, 0.5));
  const face = print(256, 320, (g) => {
    g.fillStyle = '#1f66ad'; g.fillRect(0, 0, 256, 320); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(14, 14, 228, 292);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `52px ${NAME}`; g.fillText('PARADA', 128, 84, 206);
    g.beginPath(); g.roundRect(58, 118, 140, 124, 18); g.fill(); g.fillRect(74, 236, 28, 30); g.fillRect(154, 236, 28, 30);
    g.fillStyle = '#1f66ad'; g.fillRect(74, 138, 108, 50); for (const a of [84, 172]) { g.beginPath(); g.arc(a, 216, 11, 0, 7); g.fill(); }
  });
  const sign = sticker(1.15, 1.44, face); sign.position.set(0, 2.25, 0.062);
  const pole = turn([[0, 0], [0.3, 0], [0.3, 0.1], [0.07, 0.14], [0.07, 2.9], [0, 2.9]], std('#8b9298', { roughness: 0.4, metalness: 0.4 }));
  add('parada', -1.05, 0, -0.75, { object: made([[-0.2, 0, -0.2], [0.2, 2.9, 0.2]], pole, block(1.25, 1.54, 0.1, std('#e8ebee'), 0, 2.25, 0), sign), ry: 0.18 });
  add('meeple_green', -0.95, 0.01, 0.75, loose(0.95, 0.2, { ry: -0.3 }));
  add('meeple_yellow', 0.05, 0.01, 1.15, loose(0.85, 0.2, { ry: 0.25 })); }

/* Education: two thick books and the cap on top */
export const school = {};
{ const add = stand('education'), pages = std('#f3e9d0', { roughness: 0.95 });
  const book = (col, spine, sub, w, h, d) => {
    const c = std(col, { roughness: 0.6 });
    const face = print(1024, 256, (g) => { g.fillStyle = col; g.fillRect(0, 0, 1024, 256); g.fillStyle = CREAM; g.fillRect(40, 0, 12, 256); g.fillRect(972, 0, 12, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `104px ${NAME}`; g.fillText(spine, 512, 98, 860); g.font = `700 68px ${TEXT}`; g.fillText(sub, 512, 196, 860); });
    const s = sticker(w, h, face, { roughness: 0.6 }); s.position.set(0, h / 2, d / 2 + 0.006);
    return made([[-w / 2, 0, -d / 2], [w / 2, h, d / 2]], block(w, 0.09, d, c, 0, 0.045), block(w, 0.09, d, c, 0, h - 0.045), block(w, h, 0.1, c, 0, h / 2, d / 2 - 0.05), block(w - 0.16, h - 0.14, d - 0.16, pages, 0, h / 2, -0.03), s);
  };
  add('book', 0, 0, 0, { object: book('#274b8f', 'UPR Mayagüez', '2019 – 2024', 2.9, 0.64, 1.9), ry: 0.1 });
  add('book', 0.08, 0.64, 0.04, { object: book('#b3293a', 'Holberton', '2026', 2.6, 0.6, 1.75), ry: -0.09 });
  const felt = std('#23272e', { roughness: 0.85 }), gold = std('#e6ac2f', { roughness: 0.5 });
  const tassel = turn([[0, -0.62], [0.11, -0.6], [0.07, -0.16], [0.03, 0], [0, 0]], gold);
  tassel.position.set(0.9, 0.56, 0);
  school.cap = add('cap', -0.05, 1.26, 0, { object: made([[-0.8, 0, -0.8], [0.8, 0.54, 0.8]], turn([[0, 0], [0.62, 0], [0.56, 0.48], [0, 0.48]], felt), block(1.75, 0.08, 1.75, felt, 0, 0.5, 0), block(0.9, 0.05, 0.05, gold, 0.45, 0.56, 0), tassel, turn([[0, 0.54], [0.08, 0.54], [0.06, 0.6], [0, 0.61]], gold)), ry: 0.5, kind: 'loose', mass: 0.3 }); }

/* ISEF: a science fair board, two visitors, and two round tokens that change the language */
export const tongues = [];
{ const add = stand('isef'), BLUE = '#1f4f8f';
  const paper = (w, draw) => print(w, 620, (g) => {
    g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, 620); g.fillStyle = BLUE; g.fillRect(0, 0, w, 40); g.textAlign = 'center';
    draw((size, text, y, col = BLUE) => { g.font = `${size}px ${NAME}`; g.fillStyle = col; g.fillText(text, w / 2, y, w - 40); },
      (y, n) => { g.fillStyle = '#b9c3d1'; for (let i = 0; i < n; i++) g.fillRect(44, y + i * 36, (w - 88) * (i === n - 1 ? 0.6 : 1), 13); });
  });
  const wing = (word) => paper(400, (line, lines) => { line(116, word, 190, '#c84a1c'); lines(260, 9); });
  const panels = [wing('Hello'), paper(720, (line, lines) => { line(142, 'Intel ISEF', 205); line(116, '2019', 340, '#c84a1c'); lines(420, 5); }), wing('Hola')];
  add('fair', 0, 0, -0.65, { object: made([[-2.1, 0, -0.1], [2.1, 2.2, 0.8]], ...[[-1, 1.35, 0.75], [0, 2.5, 0], [1, 1.35, -0.75]].map(([side, w, a], i) => {
    const m = block(w, 2.2, 0.07, std('#e9e3d2', { roughness: 0.9 })), f = sticker(w, 2.2, panels[i]);
    f.position.z = 0.037; m.add(f);
    m.position.set(side * (1.25 + (Math.cos(a) * w) / 2), 1.1, (Math.sin(Math.abs(a)) * w) / 2); m.rotation.y = a;
    return m;
  })) });
  // Two people with no language in common, until someone interprets.
  add('meeple_red', -0.75, 0.01, 1.25, loose(0.95, 0.2, { ry: 0.5 }));
  add('meeple_blue', 0.75, 0.01, 1.25, loose(0.95, 0.2, { ry: -0.5 }));
  for (const [l, tx, tz] of [['en', -12.4, -14.9], ['es', -12.4, -12.3]]) {
    const draw = (lit) => print(256, 256, (g) => { g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fillStyle = lit ? '#f4b531' : CREAM; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `118px ${NAME}`; g.fillText(l.toUpperCase(), 128, 138); });
    const lit = draw(true), off = draw(false), edge = std('#d8c9a0'), m = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.06, 44), [edge, std('#fff', { map: off }), edge]);
    m.rotation.y = Math.PI / 2; m.position.set(tx, 0.03, tz); m.receiveShadow = true;
    scene.add(m);
    onLang(() => { m.material[1].map = lang === l ? lit : off; });
    tongues.push({ l, x: tx, z: tz });
  } }

/* Work now: a laptop that stays locked, because that work stays general, and a coffee */
{ const add = stand('work'), shell = std('#c9ced4', { roughness: 0.35, metalness: 0.3 }), GREEN = '#9ad07c', DARK = '#20343f';
  const keys = print(512, 320, (g) => { g.fillStyle = '#b9bfc6'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#2b2f36'; for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) g.fillRect(26 + i * 42, 24 + j * 42, 35, 35); g.fillStyle = '#a3a9b1'; g.fillRect(166, 208, 180, 96); });
  const screen = print(640, 400, (g) => {
    g.fillStyle = DARK; g.fillRect(0, 0, 640, 400); g.strokeStyle = g.fillStyle = GREEN; g.lineWidth = 24;
    g.beginPath(); g.arc(320, 160, 56, Math.PI, 0); g.lineTo(376, 200); g.moveTo(264, 160); g.lineTo(264, 200); g.stroke();
    g.beginPath(); g.roundRect(232, 186, 176, 138, 20); g.fill();
    g.fillStyle = DARK; g.beginPath(); g.arc(320, 244, 19, 0, 7); g.fill(); g.fillRect(311, 248, 18, 42);
  });
  const lid = new THREE.Group(), k = sticker(2.4, 1.5, keys), s = sticker(2.44, 1.52, screen, { emissive: '#ffffff', emissiveMap: screen, emissiveIntensity: 0.35, roughness: 0.3 });
  k.rotation.x = FLAT; k.position.set(0, 0.146, 0.02);
  s.position.set(0, 0.88, 0.051);
  lid.add(block(2.64, 1.74, 0.09, shell, 0, 0.87, 0, 0.04), s);
  lid.position.set(0, 0.1, -0.84); lid.rotation.x = -0.3;
  add('laptop', -0.15, 0, -0.1, { object: made([[-1.32, 0, -1.3], [1.32, 1.5, 0.85]], block(2.64, 0.14, 1.74, shell, 0, 0.07, 0, 0.06), k, lid), ry: -0.12 });
  const mug = std('#e8593c', { roughness: 0.35 }), ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 10, 24), mug);
  ring.position.set(0.36, 0.34, 0);
  add('mug', 1.1, 0.01, 1.25, { ry: -0.5, kind: 'loose', mass: 0.3, object: made([[-0.34, 0, -0.34], [0.34, 0.66, 0.34]], turn([[0, 0], [0.31, 0], [0.34, 0.06], [0.34, 0.66], [0.29, 0.66], [0.28, 0.5], [0, 0.5]], mug), turn([[0.285, 0.53], [0, 0.53]], std('#3b2114', { roughness: 0.2 })), ring) }); }

/* Skills: a row of rulebooks, one for each tool. Roll into them. */
{ const [x0, z0] = places.find((p) => p.id === 'skills').at, r = dice(21);
  const shelf = [['TypeScript', '#2f6db5', 1.2, 4.6], ['React', '#1d8fa8', 1, 4.1], ['Next.js', '#2b2f36', 1.05, 4.4], ['Node.js', '#3c7d3a', 1.15, 4], ['Python', '#e0a92e', 1, 4.5], ['PostgreSQL', '#33618f', 1.25, 4.7], ['Supabase', '#2c8f67', 0.95, 4.2], ['React Native', '#7a52b8', 1.1, 4.4], ['Cloudflare', '#d9742a', 1.05, 4.1]];
  let x = x0 - shelf.reduce((s, b) => s + b[2] + 0.03, 0) / 2;
  for (const [title, col, w, h] of shelf) {
    const d = 3.1, light = new THREE.Color(col).getHSL({}).l > 0.5;
    // One picture wraps the whole book: spine, then cover, then paper.
    const skin = print(768, 1024, (g) => {
      g.fillStyle = col; g.fillRect(0, 0, 768, 1024); g.fillStyle = '#f3e9d0'; g.fillRect(512, 0, 256, 1024);
      for (let i = 0; i < 90; i++) { g.fillStyle = `rgb(120 96 60 / ${0.06 + r() * 0.12})`; g.fillRect(512 + r() * 256, 0, 1 + r() * 2, 1024); }
      g.fillStyle = light ? INK : CREAM; g.fillRect(0, 44, 256, 14); g.fillRect(0, 966, 256, 14);
      g.save(); g.translate(128, 512); g.rotate(-Math.PI / 2); g.scale(1, (256 / w) / (1024 / h)); g.font = `118px ${NAME}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 0, 8, 830); g.restore();
    });
    const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv; // sides in order: +x -x +y -y +z -z
    [1, 1, 2, 2, 0, 2].forEach((part, f) => { for (let i = f * 4; i < f * 4 + 4; i++) uv.setX(i, (part + 0.02 + uv.getX(i) * 0.96) / 3); });
    const m = new THREE.Mesh(geo, std('#fff', { map: skin, roughness: 0.62 })); m.position.y = h / 2;
    put('rulebook', x + w / 2, 0.01, z0 - 0.6 + r() * 0.2, { object: made([[-w / 2, 0, -d / 2], [w / 2, h, d / 2]], m), kind: 'loose', mass: 0.7 });
    x += w + 0.03;
  }
  for (const k of [-1, 1]) put('bookend', x0 + k * (x - x0 + 0.1), 0, z0 - 0.5, { object: made([[-0.07, 0, -1.2], [0.07, 2.6, 1.2]], block(0.14, 2.6, 2.4, std('#3d4a55', { roughness: 0.5 }), 0, 1.3, 0, 0.06), block(1.5, 0.08, 2.4, std('#3d4a55', { roughness: 0.5 }), k * 0.75, 0.04, 0)) }); }

/* Say hello: a business card, big enough to park on */
{ const [x, z] = places.find((p) => p.id === 'contact').at;
  const face = print(1400, 800, (g) => {
    g.fillStyle = '#fbf6e9'; g.fillRect(0, 0, 1400, 800); g.fillStyle = RED; g.fillRect(0, 0, 1400, 46);
    g.fillStyle = INK; g.textBaseline = 'alphabetic'; say(g, 128, 'Joshua', 84, 236); say(g, 128, 'Santiago Ibarra', 84, 372);
    g.font = `700 62px ${TEXT}`; g.fillText('Software developer, Puerto Rico', 88, 462);
    g.fillStyle = RED; g.fillRect(88, 520, 150, 12); g.fillStyle = INK; say(g, 98, URL, 84, 686);
  });
  const c = sticker(7, 4, face); c.rotation.x = FLAT; c.position.y = 0.145;
  put('card', x, 0, z, { object: made([[-3.5, 0, -2], [3.5, 0.14, 2]], block(7, 0.14, 4, std('#e7dcc2'), 0, 0.07, 0), c), ry: 0.05 }); }

/* Hobbies: painting keycaps and mechanical keyboards. Every key goes down under the die and types its letter. */
const FADE = ['#f2705b', '#f79a4b', '#f7c64a', '#cbd65a', '#8fd67f', '#6fd3c0', '#6fc0ee', '#8aa3f0', '#b08ee8', '#e58ac8'], CELLS = 8, legends = [];
const legend = (text, col, w = 1) => legends.push([text, col, w]) - 1; // each one is a square in a single picture shared by all the caps
/** A keycap: narrower at the top, with its picture on the top face. */
const keycap = (w, d, h, cell, n = CELLS) => {
  const g = new RoundedBoxGeometry(w, h, d, 1, 0.07), p = g.attributes.position, uv = g.attributes.uv, side = p.count / 6, c = cell % n, r = Math.floor(cell / n);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), k = (p.getY(i) / h + 0.5) * 0.2, top = i >= side * 2 && i < side * 3;
    uv.setXY(i, (c + (top ? 0.5 + (x / w) * 0.96 : 0.06)) / n, 1 - (r + (top ? 0.5 + (z / d) * 0.96 : 0.06)) / n);
    p.setX(i, x - (x / w) * k); p.setZ(i, z - (z / d) * k);
  }
  g.clearGroups();
  return g;
};
export const board = { keys: [], on: () => false };
{ const [x0, z0] = places.find((p) => p.id === 'hobbies').at, U = 0.76, H = 0.38, UP = 0.75, LOW = 0.47, W = 12 * U + 0.56, D = 4 * U + 0.56, OLD = '#fbf1d8';
  const rows = [['Tab', ...'QWERTYUIOP', 'Del'], ['Ctrl:1.25', ...'ASDFGHJKL', 'Enter:1.75'], ['Shift:1.75', ...'ZXCVBNM,.', 'Fn:1.25'], ['Esc:1.5', 'Alt:1.5', ' :6', 'Alt:1.5', 'Fn:1.5']];
  rows.forEach((row, j) => { let at = -6;
    for (const key of row) { const [name, size] = key.length > 1 ? key.split(':') : [key], w = +(size || 1), mid = at + w / 2, letter = name.length === 1;
      at += w;
      board.keys.push({ name: letter ? name : '', label: name, tap: 0, x: mid * U, z: (j - 1.5) * U, w: w * U - 0.06, y: UP, cell: legend(name, letter && name !== ' ' ? FADE[Math.min(9, Math.max(0, Math.round(mid + 4.5)))] : name === 'Enter' ? '#f4b531' : name === 'Esc' ? RED : OLD, w) }); } });
  const blank = [...FADE, '#a9aeb2'].map((c) => legend('', c)), r = dice(31);
  const skin = std('#fff', { roughness: 0.5, map: print(1024, 1024, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = 'round';
    legends.forEach(([text, col, w], i) => { const x = (i % CELLS) * 128, y = Math.floor(i / CELLS) * 128;
      g.save(); g.beginPath(); g.rect(x, y, 128, 128); g.clip(); g.fillStyle = col; g.fillRect(x, y, 128, 128);
      for (let k = 0; k < 9; k++) { g.strokeStyle = k % 2 ? '#ffffff2e' : '#0000000f'; g.lineWidth = 4 + r() * 7; const a = y + 18 + r() * 92; g.beginPath(); g.moveTo(x + 22 + r() * 26, a); g.lineTo(x + 80 + r() * 28, a + (r() - 0.5) * 12); g.stroke(); } // brush marks
      g.translate(x + 64, y + 66); g.scale(1 / w, 1); g.fillStyle = col === RED ? CREAM : INK; g.font = `${text.length > 1 ? 44 : 78}px ${NAME}`; g.fillText(text, 0, 4, 104 * w); g.restore(); });
  }) });
  const caps = new THREE.BatchedMesh(board.keys.length, board.keys.length * 400, 0, skin), m4 = new THREE.Matrix4();
  caps.perObjectFrustumCulled = caps.sortObjects = false;
  const place = (k) => caps.setMatrixAt(k.id, m4.makeTranslation(k.x, k.y - H / 2, k.z));
  for (const k of board.keys) { k.id = caps.addInstance(caps.addGeometry(keycap(k.w, U - 0.06, H, k.cell))); place(k); }
  const slate = std('#33415c', { roughness: 0.45 }), ramp = []; // the edges slope, so every die can climb on
  for (const [y, more] of [[0, 0.6], [LOW, 0]]) for (const a of [-1, 1]) for (const b of [-1, 1]) ramp.push(a * (W / 2 + more), y, b * (D / 2 + more));
  const zc = z0 - 1.1;
  put('keyboard', x0, 0, zc, { hull: new Float32Array(ramp), object: made([[0, 0, 0], [1, 1, 1]], block(W, 0.42, D, slate, 0, 0.21, 0, 0.13), block(W - 0.42, 0.02, D - 0.42, std('#1d2536'), 0, 0.415, 0), caps) });
  Object.assign(board, { x: x0, z: zc, on: (p) => Math.abs(p.x - x0) < W / 2 + 0.2 && Math.abs(p.z - zc) < D / 2 + 0.2 });
  /** Presses one key for a moment, for the typing test. */
  board.tap = (label) => { for (const k of board.keys) if (k.label === label) k.tap = 0.1; };
  /** Every key in turn, left to right. */
  board.wave = () => { for (const k of board.keys) k.tap = 0.1 + (k.x + W / 2) * 0.06; };
  /** Pushes down whatever is under a die at p. Returns the letters that were just typed. */
  board.press = (p, size, dt) => {
    const R = size * 0.94; let typed = '';
    for (const k of board.keys) {
      const far = Math.hypot(Math.max(0, Math.abs(p.x - x0 - k.x) - k.w * 0.4), Math.max(0, Math.abs(p.z - zc - k.z) - 0.28));
      if (k.tap > 0) k.tap -= dt;
      const own = k.tap > 0 && k.tap <= 0.1, to = own ? LOW : far < R ? Math.min(UP, Math.max(LOW, p.y - Math.sqrt(R * R - far * far))) : UP, y = to < k.y ? to : k.y + (to - k.y) * (1 - Math.exp(-dt * 16));
      if (Math.abs(y - k.y) > 0.0004) { k.y = y; place(k); }
      if (!k.down && y < LOW + 0.1) { k.down = true; if (!own) typed += k.name; } else if (k.down && y > UP - 0.08) k.down = false;
    }
    return typed;
  };
  // Its coiled cable, off over the edge of the mat.
  const path = [[-15.8, 0.2, zc - D / 2 + 0.1], [-15.9, 0.16, zc - D / 2 - 0.5], [-17, 0.12, zc - D / 2 - 0.75], [-18.2, 0.16, zc - D / 2 + 0.1]].map((p) => new V(...p));
  for (let i = 0; i <= 150; i++) { const a = (i / 150) * Math.PI * 26; path.push(new V(-18.6 - (i / 150) * 4.6, 0.36 - Math.cos(a) * 0.29, zc - 1.2 + (i / 150) * 1.1 + Math.sin(a) * 0.29)); }
  path.push(new V(-24.2, 0.1, zc + 0.2), new V(-26.5, 0.09, zc + 1), new V(-28.4, 0.06, zc + 0.8), new V(-30.5, TABLE + 0.08, zc + 0.2), new V(-40, TABLE + 0.08, zc - 1.5));
  put('cable', 0, 0, 0, { object: made([[0, 0, 0], [1, 1, 1]], new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 620, 0.075, 5), std('#f2705b', { roughness: 0.55 }))), kind: 'ghost' });
  // Four loose caps, each with its own little painting: a cat, a sunset, a leaf and a d20.
  const art = std('#fff', { roughness: 0.4, map: print(512, 512, (g) => {
    const at = (i, bg, draw) => { g.save(); g.translate((i % 2) * 256, (i >> 1) * 256); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.lineCap = g.lineJoin = 'round'; draw(); g.restore(); };
    const shape = (fill, ...pts) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); }, dot = (fill, x, y, rx, ry = rx) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    at(0, '#8fe3d6', () => { shape('#f08a3c', [58, 130], [62, 42], [118, 84]); shape('#f08a3c', [198, 130], [194, 42], [138, 84]); dot('#f08a3c', 128, 142, 78, 68); dot('#fff3df', 128, 176, 38, 27); g.strokeStyle = '#b9561c'; g.lineWidth = 10; for (const x of [104, 128, 152]) { g.beginPath(); g.moveTo(x, 84); g.lineTo(x, 106); g.stroke(); } dot(INK, 96, 138, 10, 13); dot(INK, 160, 138, 10, 13); shape('#d9486b', [116, 162], [140, 162], [128, 175]); });
    at(1, '#f79a4b', () => { g.fillStyle = '#f2705b'; g.fillRect(0, 0, 256, 66); dot('#fff0b8', 128, 136, 52); for (const [y, c] of [[140, '#2f7f9f'], [176, '#25637f'], [212, '#1b4a63']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x / 20 + y) * 8); g.lineTo(256, 256); g.fill(); } });
    at(2, '#f8d7e4', () => { g.translate(128, 132); g.rotate(0.5); g.fillStyle = '#3f9b5f'; g.beginPath(); g.moveTo(0, -92); g.bezierCurveTo(96, -60, 84, 56, 0, 82); g.bezierCurveTo(-84, 56, -96, -60, 0, -92); g.fill(); g.strokeStyle = '#f8d7e4'; g.lineWidth = 9; for (const s of [-1, 1]) for (const y of [-34, 4, 40]) { g.beginPath(); g.moveTo(s * 20, y); g.lineTo(s * 84, y - 24); g.stroke(); } g.strokeStyle = '#2b6f43'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, -70); g.lineTo(0, 108); g.stroke(); });
    at(3, '#b79be6', () => { const hex = [0, 1, 2, 3, 4, 5].map((i) => [128 + Math.sin((i * Math.PI) / 3) * 92, 128 - Math.cos((i * Math.PI) / 3) * 92]), tri = [[128, 76], [174, 154], [82, 154]]; shape(RED, ...hex); g.strokeStyle = '#7d1c13'; g.lineWidth = 6; const join = (a, b) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }; hex.forEach((p, i) => join(p, hex[(i + 1) % 6])); tri.forEach((p, i) => { join(p, tri[(i + 1) % 3]); for (const o of [-1, 0, 1]) join(p, hex[(i * 2 + o + 6) % 6]); }); g.fillStyle = CREAM; g.font = `44px ${NAME}`; g.textAlign = 'center'; g.fillText('20', 127, 145); });
  }) });
  [[-16, 14.6, 0.16], [-13.8, 14.9, -0.12], [-11.6, 14.6, 0.08], [-9.4, 14.9, -0.2]].forEach(([x, z, ry], i) => put('cap', x, 0.32, z, { object: made([[-0.62, -0.31, -0.62], [0.62, 0.31, 0.62]], new THREE.Mesh(keycap(1.24, 1.24, 0.62, i, 2), art)), ry, kind: 'loose', mass: 0.25 }));
  // Off the mat: a rack of caps half way through being painted.
  const rack = []; for (let i = 0; i < 20; i++) rack.push(keycap(1.16, 1.16, 0.6, blank[i < 9 ? i : 10]).translate(((i % 4) - 1.5) * 1.5, 0.66, (Math.floor(i / 4) - 2) * 1.5));
  put('rack', -34, TABLE, -8, { s: 1.15, ry: -0.14, object: made([[-3.2, 0, -3.9], [3.2, 0.9, 3.9]], block(6.4, 0.36, 7.8, std('#b8763c', { roughness: 0.8 }), 0, 0.18, 0, 0.08), new THREE.Mesh(mergeGeometries(rack), skin)) }); }

/* A steel ruler propped up as a ramp, and the dice it points at */
{ const L = 10, rise = 0.215, q = new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), rise), cx = 20.6, cz = 12.4;
  const face = print(2000, 480, (g) => {
    g.fillStyle = '#c3c9ce'; g.fillRect(0, 0, 2000, 480); const r = dice(4);
    for (let i = 0; i < 500; i++) { g.fillStyle = r() > 0.5 ? '#ffffff22' : '#00000010'; g.fillRect(0, r() * 480, 2000, 1); }
    g.fillStyle = '#2b3338'; g.textAlign = 'center'; g.font = `700 74px ${TEXT}`;
    for (let i = 1; i < 100; i++) g.fillRect(i * 20 - 2, 0, 4, i % 10 ? (i % 5 ? 46 : 68) : 98);
    for (let i = 1; i < 10; i++) g.fillText(i, i * 200, 176);
  });
  const s = sticker(L, 2.4, face, { roughness: 0.35, metalness: 0.4 }); s.rotation.x = FLAT; s.position.y = 0.065;
  put('ruler', cx, 0.05 + (Math.sin(rise) * L) / 2, cz, { object: made([[-L / 2, -0.06, -1.2], [L / 2, 0.06, 1.2]], block(L, 0.12, 2.4, std('#aab1b7', { roughness: 0.4, metalness: 0.4 })), s), q, bare: true });
  put('prop', cx + 4.1, 0, cz, { object: made([[-0.5, 0, -1], [0.5, 1.75, 1]], block(1, 1.75, 2, std('#b8763c', { roughness: 0.8 }), 0, 0.875, 0, 0.08)), bare: true });
  for (let row = 0, n = 0; row < 4; row++) for (let i = 0; i < 4 - row; i++, n++) put(n % 2 ? 'D6_B_yellow' : 'D6_A_blue', 34.5, TABLE + 0.72 + row * 1.43, cz + (i - (3 - row) / 2) * 1.5, { s: 1.9, kind: 'loose', mass: 0.3 }); }

/* Paint pots, one for each colour, the red one open. Three stand on the mat by the name, so the first view is already a painter's desk. */
[[RED, 11.4, 4.7], ...[[13.6, 6], [11, 7.1], [36.2, -4.6], [35.4, 2], [38.4, -2.6], [38.2, 0.8], [32.4, 4], [35.2, 5.4]].map((at, i) => [places[i].paint, ...at])].forEach(([col, x, z], i) => {
  const band = print(1024, 160, (c) => { c.fillStyle = '#f7ead0'; c.fillRect(0, 0, 1024, 160); c.fillStyle = col; for (let n = 0; n < 4; n++) { c.beginPath(); c.ellipse(128 + n * 256, 80, 84, 36, -0.12, 0, 7); c.fill(); } });
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.665, 0.665, 0.56, 36, 1, true), std('#fff', { map: band })), lid = turn([[0.7, 0], [0.71, 0.05], [0.71, 0.3], [0.63, 0.38], [0, 0.38]], std(col, { roughness: 0.4 }));
  wrap.position.y = 0.45; lid.position.y = 0.92; wrap.userData.flat = true;
  const body = turn([[0, 0], [0.6, 0], [0.655, 0.05], [0.655, 0.86], [0.6, 0.94], [0.55, 0.94], [0.54, 0.85]], std(i ? col : '#f1ede4', { roughness: 0.3 })), wet = turn([[0.55, 0.87], [0, 0.87]], std(col, { roughness: 0.12 }));
  put('pot', x, x < 28 ? 0.01 : TABLE, z, { bare: true, object: made([[-0.64, 0, -0.64], [0.64, i ? 1.3 : 1, 0.64]], body, wrap, i ? lid : wet), s: 1.6, ry: i * 0.7, kind: 'loose', mass: 0.7 });
});
// The palette, with a smear of each colour.
{ const face = print(900, 640, (g) => {
    const r = dice(9); g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, 900, 640);
    [RED, ...places.map((p) => p.paint)].forEach((c, i) => { for (let k = 0; k < 9; k++) { g.globalAlpha = 0.55 + r() * 0.45; g.fillStyle = `#${new THREE.Color(c).offsetHSL(0, 0, (r() - 0.5) * 0.14).getHexString()}`; g.beginPath(); g.ellipse(120 + (i % 5) * 165 + (r() - 0.5) * 60, 170 + Math.floor(i / 5) * 270 + (r() - 0.5) * 70, 24 + r() * 46, 18 + r() * 34, r() * 3, 0, 7); g.fill(); } });
  });
  const p = sticker(5.2, 3.7, face, { roughness: 0.25 }), tray = std('#3d4a55', { roughness: 0.5 }); p.rotation.x = FLAT; p.position.y = 0.3;
  put('palette', -35.5, TABLE, 6, { s: 1.5, ry: 0.16, object: made([[-2.85, 0, -2.1], [2.85, 0.45, 2.1]], p, block(5.6, 0.24, 4.1, tray, 0, 0.12, 0, 0.1), ...[[5.7, 0.2, 0, 2], [5.7, 0.2, 0, -2], [0.2, 4.2, 2.75, 0], [0.2, 4.2, -2.75, 0]].map(([w, d, a, b]) => block(w, 0.5, d, tray, a, 0.25, b, 0.08))) }); }
// A jar of cloudy water with two brushes in it, and one brush left out.
const brush = (col, tip) => { const b = new THREE.Group(); b.add(turn([[0, -3.6], [0.06, -3.55], [0.17, -1.2], [0.2, 0], [0.13, 0.9], [0, 0.9]], std(col, { roughness: 0.35 })), turn([[0.14, 0.85], [0.15, 1.5], [0.12, 1.75], [0, 1.75]], std('#d5d1c8', { roughness: 0.3, metalness: 0.5 })), turn([[0.12, 1.7], [0.17, 2], [0.1, 2.4], [0, 2.75]], std(tip, { roughness: 0.4 }))); return b; };
{ const a = brush('#2f6f8f', '#6b4a2c'), b = brush('#b3402c', '#6b4a2c'), c = brush('#e2a93a', RED), d = brush('#2f7fd6', '#f4b531');
  a.rotation.set(0.1, 0, 2.86); a.position.set(0.5, 2.9, 0); b.rotation.set(-0.16, 0, 3.4); b.position.set(-0.4, 3, 0.2); c.rotation.z = d.rotation.z = Math.PI / 2;
  put('brush', -11.7, 0.24, 5.3, { s: 1.15, object: made([[-2.7, -0.18, -0.18], [3.5, 0.18, 0.18]], d), ry: 2.75, kind: 'loose', mass: 0.3, bare: true });
  const glass = turn([[0, 0], [1.15, 0], [1.2, 0.1], [1.2, 2.4], [1.1, 2.6], [1.04, 2.6], [1.08, 2.3], [1.08, 0.14], [0, 0.14]], std('#dff1f5', { transparent: true, opacity: 0.38, roughness: 0.08, depthWrite: false }));
  put('jar', 33.5, TABLE, -12.5, { s: 1.5, object: made([[-1.2, 0, -1.2], [1.2, 2.6, 1.2]], glass, turn([[0, 0.16], [1.06, 0.16], [1.06, 1.75], [0, 1.75]], std('#a9929c', { transparent: true, opacity: 0.8, roughness: 0.1 })), a, b) });
  put('brush', 14, TABLE + 0.3, -22.6, { s: 1.5, object: made([[-2.7, -0.18, -0.18], [3.5, 0.18, 0.18]], c), ry: 0.12, kind: 'loose', mass: 0.3 }); }
// The roll of masking tape the labels came from. It rolls.
{ const ring = turn([[0.95, -0.55], [1.7, -0.55], [1.74, -0.5], [1.74, 0.5], [1.7, 0.55], [0.95, 0.55], [0.95, -0.55]], std('#ead9a6', { roughness: 0.85 })), core = turn([[0.96, -0.56], [0.84, -0.56], [0.84, 0.56], [0.96, 0.56]], std('#8a6238', { roughness: 0.95, side: THREE.DoubleSide }));
  const hull = []; for (let i = 0; i < 20; i++) for (const y of [-0.55, 0.55]) hull.push(Math.cos((i * Math.PI) / 10) * 1.74, y, Math.sin((i * Math.PI) / 10) * 1.74);
  put('tape', -32.5, TABLE + 1.76, 15.5, { object: made([[0, 0, 0], [1, 1, 1]], ring, core), hull: new Float32Array(hull), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0.6)), kind: 'loose', mass: 0.6 }); }
// The other dice in the set, left lying about.
[[12, 1, -22, 23.4], [8, 3, -19, 25.6], [4, 4, -25, 25.2], [10, 5, 22, 23.6], [20, 2, 26, 25.4], [6, 1, -30.5, -17]].forEach(([n, c, x, z]) => { const d = makeDie(n, COLOURS[c]), q = new THREE.Quaternion().setFromUnitVectors(d.tops[0][0], new V(0, 1, 0)), p = new V(); let low = 0; for (let i = 0; i < d.hull.length; i += 3) low = Math.max(low, -p.fromArray(d.hull, i).applyQuaternion(q).y); put('die', x, TABLE + low + 0.02, z, { q, object: d.look, hull: d.hull, kind: 'loose', mass: 0.7 }); });
for (const [id, x, z, a] of [['playercard_rogue_green', -16, 25.5, 0.2], ['playercard_mage_blue', 17.5, 26, 0.35]]) put(id, x, TABLE + 0.16, z, { s: 2.6, rx: FLAT, rz: a, kind: 'loose', mass: 0.2 });

// A run of dominoes along the near side. Hit either end.
const tiles = ['0-1', '2-3', '4-6', '5-5', '6-6', '1-4'];
for (let i = 0; i < 21; i++) {
  const u = (i - 10) / 10, p = piece['domino_tile_' + tiles[i % 6]].clone(true);
  p.position.y -= 0.14;
  const q = new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), Math.PI / 2 - Math.atan(u * 0.36)).multiply(new THREE.Quaternion().setFromAxisAngle(new V(1, 0, 0), FLAT));
  put('domino', u * 13, TABLE + 1.01, 24.4 - u * u * 2.3, { object: made([[-0.5, -0.14, -1], [0.5, 0.14, 1]], p), q, kind: 'loose', mass: 0.16 });
}
