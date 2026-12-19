// Everything on the table: the desk, the mat with the name on it, and the seven sections.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE } from './stage.js';
import { RAPIER } from './physics.js';
import { MAT, TABLE, print, put, room, world } from './room.js';
import { lang, of, onLang, t } from './lang.js';
import { coat } from './coat.js';
import { places } from './places.js';
import CAT1 from './assets/cat-sit.png';
import CAT2 from './assets/cat-sit2.png';
import CAT3 from './assets/cat-a.png';

/** Where each section is: its things, its name card, and where the die lands when you click it. also: one more spot that gets its colour, and how wide. */
export const SPOTS = {
  work: { at: [0, -7.2], sign: [0, -4.8], land: [2.9, -4.5] }, research: { at: [-10, -7], sign: [-10, -4.7], land: [-7.1, -4.4] }, skills: { at: [10, -7.1], sign: [10, -4.8], land: [7.1, -4.5] },
  projects: { at: [-9.9, 4.1], sign: [-10.2, 5], land: [-12.8, 8.6] }, education: { at: [10.6, 3.7], sign: [11, 6], land: [11.6, 8.6] }, contact: { at: [5.4, 8.2], sign: [5.4, 6.1], land: [2.6, 6] }, hobbies: { at: [-1.7, 7.6], sign: [-1.7, 5.5], land: [-4.7, 6], also: [-7.4, 9.4, 2.6] },
};
/** Lets the page draw a frame, so the PC keeps moving while the table is set behind it. */
const breath = () => new Promise((done) => setTimeout(done));
await document.fonts.load('400 40px "National Park"');
const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* Walnut planks, drawn once */
const wood = () => print(2048, 1024, (g) => {
  const r = dice(7);
  for (let p = 0; p < 7; p++) {
    const y = p * 147, h = 147, l = 25 + r() * 7;
    g.fillStyle = `hsl(${20 + r() * 5} 36% ${l}%)`;
    g.fillRect(0, y, 2048, h);
    g.save(); g.beginPath(); g.rect(0, y, 2048, h); g.clip();
    const kx = r() * 2048, ky = y + h * (0.3 + r() * 0.4);
    for (let i = -6; i < 46; i++) {
      g.strokeStyle = `hsl(${17 + r() * 8} 40% ${r() > 0.5 ? l - 8 - r() * 6 : l + 4 + r() * 4}% / ${0.16 + r() * 0.34})`;
      g.lineWidth = 0.7 + r() * 2.6;
      g.beginPath();
      const y0 = y + i * 3.9 + r() * 2;
      for (let x = 0; x <= 2048; x += 32) {
        const d = (x - kx) / 120, bend = Math.sign(y0 - ky) * 16 * Math.exp(-d * d) * Math.exp(-Math.abs(y0 - ky) / 46);
        g.lineTo(x, y0 + bend + Math.sin(x / 310 + p) * 3);
      }
      g.stroke();
    }
    g.restore();
    g.fillStyle = '#0d0503'; g.fillRect(0, y, 2048, 3);
    g.fillStyle = '#ffffff10'; g.fillRect(0, y + 3, 2048, 2);
  }
});
const grainy = wood(); grainy.wrapS = grainy.wrapT = THREE.MirroredRepeatWrapping; grainy.repeat.set(2, 3);
const top = new THREE.Mesh(new RoundedBoxGeometry(120, 2.4, 90, 4, 0.6), new THREE.MeshStandardMaterial({ map: grainy, roughness: 0.6 })); // it runs on past the back of the view
top.position.set(0, TABLE - 1.2, -20);
top.receiveShadow = true;
room.add(top);
world.createCollider(RAPIER.ColliderDesc.cuboid(59.8, 1.2, 44.8).setTranslation(0, TABLE - 1.2, -20).setFriction(1));

/* The mat: one piece of dark green felt with a stitched edge. It keeps its colour; only the things on it start out faded. */
await breath();
{ const [W, D] = MAT, R = 1.5, shape = new THREE.Shape();
  shape.moveTo(-W + R, -D); shape.lineTo(W - R, -D); shape.quadraticCurveTo(W, -D, W, -D + R); shape.lineTo(W, D - R); shape.quadraticCurveTo(W, D, W - R, D); shape.lineTo(-W + R, D); shape.quadraticCurveTo(-W, D, -W, D - R); shape.lineTo(-W, -D + R); shape.quadraticCurveTo(-W, -D, -W + R, -D);
  const felt = print(2048, Math.round((2048 * D) / W), (g, w, h) => {
    const r = dice(5); g.fillStyle = '#28514a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, q = 120 + r() * 320, f = g.createRadialGradient(x, y, 0, x, y, q); f.addColorStop(0, r() > 0.5 ? '#3f6f6218' : '#17383422'); f.addColorStop(1, '#0000'); g.fillStyle = f; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
  });
  { const r = dice(9), { width: w, height: h } = felt.image, g = felt.image.getContext('2d'), k = w / (2 * W);
    for (let n = 0; n < 6; n++) { await breath(); for (let i = 0; i < 15000; i++) { const x = r() * w, y = r() * h, a = r() * 6.3, l = 3 + r() * 8; g.strokeStyle = r() > 0.5 ? '#ffffff12' : '#00201018'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
    g.strokeStyle = '#8fb0a3'; g.lineWidth = 3; g.setLineDash([16, 12]); g.beginPath(); g.roundRect(0.55 * k, 0.55 * k, w - 1.1 * k, h - 1.1 * k, 1.1 * k); g.stroke(); }
  felt.wrapS = felt.wrapT = THREE.RepeatWrapping; felt.repeat.set(1 / (2 * W), 1 / (2 * D)); felt.offset.set(0.5, 0.5);
  const side = new THREE.MeshStandardMaterial({ color: '#1a3833', roughness: 1 }), m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: -TABLE - 0.04, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 10 }), [new THREE.MeshStandardMaterial({ map: felt, roughness: 1 }), side]);
  m.rotation.x = -Math.PI / 2; m.position.y = TABLE; m.receiveShadow = m.castShadow = true; room.add(m);
  world.createCollider(RAPIER.ColliderDesc.cuboid(W, -TABLE / 2, D).setTranslation(0, TABLE / 2, 0).setFriction(1)); }

const CREAM = '#f3ead7', TITLE = '"National Park"', TEXT = TITLE, FLAT = -Math.PI / 2, INK = '#1d2624', NAME = TITLE;
/* The name, printed on the mat */
{ const both = {}, W = 18, H = 4.2, k = 110, m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = FLAT; m.position.set(0, 0.012, -1.1); m.receiveShadow = true; room.add(m);
  onLang(() => { m.material.map = both[lang] ||= print(W * k, H * k, (g, w) => { g.fillStyle = CREAM; g.textAlign = 'center'; g.font = `800 ${1.92 * k}px ${TITLE}`; g.fillText('Joshua Santiago Ibarra', w / 2, 2.1 * k, w - 20); g.font = `400 ${0.92 * k}px ${TITLE}`; g.globalAlpha = 0.86; g.fillText(t('role'), w / 2, 3.45 * k, w - 20); }); m.material.needsUpdate = true; }); }

/* The seven places */
const at = Object.fromEntries(Object.entries(SPOTS).map(([id, s]) => [id, s.at]));
let part = ''; // the section being laid out: whatever is put down belongs to it
const lay = (object, ...where) => { const it = put(object, ...where); it.o.userData.part = part; return it; };
const std = (color, more) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...more });
const block = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0) => { const m = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };
const lathe = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 36), mat);
const sticker = (w, h, map, more) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#fff', { map, ...more }));
/** A group with its own collision box, ready for put(). */
const made = (box, ...parts) => { const g = new THREE.Group(); g.add(...parts); g.userData.box = box; return g; };

// A printed card names each section. It gets a bar in the section's colour once you've been there.
const label = (text, paint) => print(640, 190, (g, w, h) => {
  g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h); g.fillStyle = paint || '#c9c2b2'; g.fillRect(0, h - 22, w, 22);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 104px ${TITLE}`; g.fillText(text, w / 2, (h - 22) / 2 + 6, w - 56);
});
const marks = {}, cards = [], edge = std('#d9c393', { roughness: 0.9 });
for (const p of places) {
  const face = std('#fff', { roughness: 0.85 }), both = {}, m = block(3.3, 0.06, 0.98, edge), top = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.98), face);
  top.rotation.x = FLAT; top.position.y = 0.032; top.receiveShadow = m.castShadow = true; m.add(top);
  m.rotation.x = 0.5; m.position.set(SPOTS[p.id].sign[0], 0.28, SPOTS[p.id].sign[1]); m.userData.part = p.id; room.add(m); cards.push(m); // propped up at the back, like a place card
  const k = marks[p.id] = { found: false, show() { face.map = both[lang + k.found] ||= label(of(p, 'sign'), k.found && p.paint); face.needsUpdate = true; } };
  onLang(k.show);
}
/** How big the name cards are. On an upright phone the table is far away, so they grow. */
export const grow = (k) => cards.forEach((m) => { m.scale.setScalar(k); m.position.y = 0.28 * k; });
/** Marks a place as found: 'new' the first time, 'all' when it was the last one. */
export function found(id) {
  const m = marks[id]; if (m.found) return '';
  m.found = true; m.show(); return Object.values(marks).every((k) => k.found) ? 'all' : 'new';
}
export const forget = () => Object.values(marks).forEach((m) => { m.found = false; m.show(); });

/* Projects: the cats, the keys that call them, and the market */
export const typing = { keys: [], cats: [], caps: {} }; // caps: the small keyboard's, by letter
const FOOT = std('#39424c', { roughness: 0.5 });
async function standee(file, x, z, h, ry) {
  const t = await new THREE.TextureLoader().loadAsync(file); t.colorSpace = THREE.SRGBColorSpace;
  const w = (h * t.image.width) / t.image.height, g = new THREE.Group(), m = std('#fff', { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.28, alphaTest: 0.35, alphaToCoverage: true, roughness: 0.85, side: THREE.DoubleSide });
  for (const dz of [-0.05, -0.025, 0, 0.025, 0.05]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(0, h / 2 + 0.12, dz); p.userData.noShade = true; g.add(p); }
  g.add(block(1.1, 0.16, 0.72, FOOT, 0, 0.08, 0, 0.05), block(0.8, 0.4, 0.22, FOOT, 0, 0.26, 0, 0.05)); g.userData.box = [[-w * 0.42, 0, -0.3], [w * 0.42, h, 0.3]];
  return lay(g, x, 0.02, z, { ry, kind: 'loose', mass: 0.35 });
}
part = 'projects';
{ const [x, z] = at.projects;
  typing.cats = await Promise.all([standee(CAT1, x - 1.9, z - 1.1, 2.7, 0.3), standee(CAT2, x + 0.7, z - 1.3, 2.5, -0.1), standee(CAT3, x - 3.1, z + 0.7, 2.1, 0.35)]);
  // El Rebajón is a flyer of supermarket specials. No prices on it: they change every week.
  const page = print(700, 900, (g) => {
    const dot = (c, x, y, a, b = a, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
    g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, 700, 900); g.fillStyle = '#c9342b'; g.fillRect(0, 0, 700, 230); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 122px ${NAME}`; g.fillText('El Rebajón', 350, 132, 640); g.font = `800 50px ${NAME}`; g.fillText('Especiales de Puerto Rico', 350, 196, 640);
    for (const [i, c] of ['#fde9d9', '#e6f0dc', '#fdf1cf', '#f6e3ea'].entries()) { g.fillStyle = c; g.fillRect(36 + (i % 2) * 324, 266 + (i >> 1) * 308, 304, 288); }
    dot('#d8412f', 188, 420, 92, 84); dot('#4f8a3f', 188, 342, 34, 12); dot('#3f6b34', 512, 412, 74, 104, 0.5); dot('#dfe59a', 512, 412, 58, 86, 0.5); dot('#8a5a35', 506, 432, 32, 34); dot('#f0932f', 188, 722, 92); dot('#4f8a3f', 214, 634, 34, 14, -0.4);
    g.strokeStyle = '#e8c234'; g.lineWidth = 46; g.lineCap = 'round'; for (const a of [0, 46]) { g.beginPath(); g.arc(512, 650 - a * 0.3, 96 + a * 0.6, 0.5, 2.5); g.stroke(); }
  });
  const sheet = new THREE.Group(), front = sticker(2.2, 2.83, page, { roughness: 0.55 }); front.position.set(0, 1.42, 0.032); sheet.add(block(2.2, 2.83, 0.05, std('#e9e2d0'), 0, 1.415, 0), front); sheet.rotation.x = -0.24; sheet.position.y = 0.04;
  lay(made([[-1.15, 0, -0.75], [1.15, 2.7, 0.3]], sheet, block(2.3, 0.12, 0.9, std('#3d4a55', { roughness: 0.5 }), 0, 0.06, -0.28, 0.05)), x + 3.5, 0, z + 0.7, { ry: -0.16 });
  const side = std('#f0dcb4', { roughness: 0.6 });
  [...'MIAU'].forEach((l, i) => {
    const map = print(256, 256, (g) => { g.fillStyle = '#f7ead0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c84a1c'; g.font = `800 180px ${NAME}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, 128, 140); }), f = sticker(0.86, 0.86, map, { roughness: 0.6 });
    f.rotation.x = FLAT; f.position.y = 0.256;
    typing.keys.push(lay(made([[-0.52, -0.25, -0.52], [0.52, 0.25, 0.52]], block(1.05, 0.5, 1.05, side, 0, 0, 0, 0.12), f), x - 2.5 + i * 1.18, 0.27, z + 2.3 - Math.abs(i - 1.5) * 0.12, { ry: (i - 1.5) * -0.1, kind: 'loose', mass: 0.3 }));
  }); }

/* Research: a bus stop, and an hourglass for the wait */
await breath(); part = 'research';
{ const [x, z] = at.research;
  const face = print(256, 320, (g) => {
    g.fillStyle = '#1f66ad'; g.fillRect(0, 0, 256, 320); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(14, 14, 228, 292);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 52px ${NAME}`; g.fillText('PARADA', 128, 84, 206);
    g.beginPath(); g.roundRect(58, 118, 140, 124, 18); g.fill(); g.fillRect(74, 236, 28, 30); g.fillRect(154, 236, 28, 30);
    g.fillStyle = '#1f66ad'; g.fillRect(74, 138, 108, 50); for (const a of [84, 172]) { g.beginPath(); g.arc(a, 216, 11, 0, 7); g.fill(); }
  });
  const sign = sticker(1.15, 1.44, face); sign.position.set(0, 2.25, 0.062);
  lay(made([[-0.2, 0, -0.2], [0.2, 2.9, 0.2]], lathe([[0, 0], [0.3, 0], [0.3, 0.1], [0.07, 0.14], [0.07, 2.9], [0, 2.9]], std('#8b9298', { roughness: 0.4, metalness: 0.4 })), block(1.25, 1.54, 0.1, std('#e8ebee'), 0, 2.25, 0), sign), x - 1.1, 0, z - 0.6, { s: 1.15, ry: 0.18 });
  const oak = std('#8a5a35', { roughness: 0.55 }), sand = std('#e2b76a', { roughness: 0.95 }), glass = lathe([[0.36, 0.22], [0.38, 0.5], [0.32, 0.86], [0.1, 1.17], [0.06, 1.25], [0.1, 1.33], [0.32, 1.64], [0.38, 2], [0.36, 2.28]], std('#cfeaf2', { transparent: true, opacity: 0.34, roughness: 0.12, side: THREE.DoubleSide })); glass.userData.noShade = true;
  const posts = [0.5, 2.6, 4.7].map((a) => { const p = lathe([[0.05, 0.2], [0.05, 2.3]], oak); p.position.set(Math.cos(a) * 0.44, 0, Math.sin(a) * 0.44); return p; });
  lay(made([[-0.52, 0, -0.52], [0.52, 2.5, 0.52]], lathe([[0, 0], [0.5, 0], [0.53, 0.05], [0.53, 0.15], [0.46, 0.22], [0, 0.22]], oak), lathe([[0, 2.28], [0.46, 2.28], [0.53, 2.35], [0.53, 2.45], [0.5, 2.5], [0, 2.5]], oak), ...posts, lathe([[0, 0.23], [0.34, 0.23], [0.35, 0.44], [0.16, 0.66], [0, 0.76]], sand), lathe([[0.04, 1.28], [0.1, 1.36], [0.27, 1.6], [0.31, 1.76], [0, 1.7]], sand), glass), x + 0.9, 0.02, z - 0.3, { s: 1.15, ry: 0.4, kind: 'loose', mass: 0.6 }); }

/* Work: a laptop that stays locked, because that work stays general, and a coffee */
await breath(); part = 'work';
{ const [x, z] = at.work, shell = std('#c9ced4', { roughness: 0.35, metalness: 0.3 }), GREEN = '#9ad07c', DARK = '#20343f';
  const keys = print(512, 320, (g) => { g.fillStyle = '#b9bfc6'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#2b2f36'; for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) g.fillRect(26 + i * 42, 24 + j * 42, 35, 35); g.fillStyle = '#a3a9b1'; g.fillRect(166, 208, 180, 96); });
  const screen = print(640, 400, (g) => {
    g.fillStyle = DARK; g.fillRect(0, 0, 640, 400); g.strokeStyle = g.fillStyle = GREEN; g.lineWidth = 24;
    g.beginPath(); g.arc(320, 160, 56, Math.PI, 0); g.lineTo(376, 200); g.moveTo(264, 160); g.lineTo(264, 200); g.stroke();
    g.beginPath(); g.roundRect(232, 186, 176, 138, 20); g.fill(); g.fillStyle = DARK; g.beginPath(); g.arc(320, 244, 19, 0, 7); g.fill(); g.fillRect(311, 248, 18, 42);
  });
  const lid = new THREE.Group(), k = sticker(2.4, 1.5, keys), s = sticker(2.44, 1.52, screen, { emissive: '#ffffff', emissiveMap: screen, emissiveIntensity: 0.35, roughness: 0.3 });
  k.rotation.x = FLAT; k.position.set(0, 0.146, 0.02); s.position.set(0, 0.88, 0.051); lid.add(block(2.64, 1.74, 0.09, shell, 0, 0.87, 0, 0.04), s); lid.position.set(0, 0.1, -0.84); lid.rotation.x = -0.3;
  lay(made([[-1.32, 0, -1.3], [1.32, 1.5, 0.85]], block(2.64, 0.14, 1.74, shell, 0, 0.07, 0, 0.06), k, lid), x, 0, z - 0.6, { s: 1.45, ry: -0.08 });
  const mug = std('#e8593c', { roughness: 0.35 }), ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 10, 24), mug); ring.position.set(0.36, 0.34, 0);
  lay(made([[-0.34, 0, -0.34], [0.34, 0.66, 0.34]], lathe([[0, 0], [0.31, 0], [0.34, 0.06], [0.34, 0.66], [0.29, 0.66], [0.28, 0.5], [0, 0.5]], mug), lathe([[0.285, 0.53], [0, 0.53]], std('#3b2114', { roughness: 0.2 })), ring), x + 2.7, 0.02, z + 0.3, { s: 1.4, ry: -0.5, kind: 'loose', mass: 0.3 }); }

/* Skills: a row of manuals, one for each tool. Roll into them. */
await breath(); part = 'skills';
{ const [x0, z0] = at.skills, r = dice(21), F = 0.66;
  const shelf = [['TypeScript', '#2f6db5', 1.2, 4.6], ['React', '#1d8fa8', 1, 4.1], ['Next.js', '#2b2f36', 1.05, 4.4], ['Node.js', '#3c7d3a', 1.15, 4], ['Python', '#e0a92e', 1, 4.5], ['PostgreSQL', '#33618f', 1.25, 4.7], ['Supabase', '#2c8f67', 0.95, 4.2], ['React Native', '#7a52b8', 1.1, 4.4], ['Cloudflare', '#d9742a', 1.05, 4.1]];
  const wide = shelf.reduce((s, b) => s + (b[2] + 0.04) * F, 0); let x = x0 - wide / 2;
  for (const [title, col, w, h] of shelf) {
    const d = 3.1, light = new THREE.Color(col).getHSL({}).l > 0.5;
    const skin = print(768, 1024, (g) => { // one picture wraps the whole book: spine, then cover, then paper
      g.fillStyle = col; g.fillRect(0, 0, 768, 1024); g.fillStyle = '#f3e9d0'; g.fillRect(512, 0, 256, 1024);
      for (let i = 0; i < 90; i++) { g.fillStyle = `rgb(120 96 60 / ${0.06 + r() * 0.12})`; g.fillRect(512 + r() * 256, 0, 1 + r() * 2, 1024); }
      g.fillStyle = light ? INK : CREAM; g.fillRect(0, 44, 256, 14); g.fillRect(0, 966, 256, 14);
      g.save(); g.translate(128, 512); g.rotate(-Math.PI / 2); g.scale(1, (256 / w) / (1024 / h)); g.font = `800 118px ${NAME}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 0, 8, 830); g.restore();
    });
    const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv; // sides in order: +x -x +y -y +z -z
    [1, 1, 2, 2, 0, 2].forEach((part, f) => { for (let i = f * 4; i < f * 4 + 4; i++) uv.setX(i, (part + 0.02 + uv.getX(i) * 0.96) / 3); });
    const m = new THREE.Mesh(geo, std('#fff', { map: skin, roughness: 0.62 })); m.position.y = h / 2;
    lay(made([[-w / 2, 0, -d / 2], [w / 2, h, d / 2]], m), x + (w * F) / 2, 0.01, z0 - 0.8 + r() * 0.15, { s: F, kind: 'loose', mass: 0.6 }); x += (w + 0.04) * F;
  }
  for (const k of [-1, 1]) lay(made([[-0.07, 0, -0.8], [0.07, 1.7, 0.8]], block(0.14, 1.7, 1.6, std('#3d4a55', { roughness: 0.5 }), 0, 0.85, 0, 0.06)), x0 + k * (wide / 2 + 0.1), 0, z0 - 0.7); }

/* Education: two thick books and the cap on top */
await breath(); part = 'education';
{ const [x, z] = at.education, pages = std('#f3e9d0', { roughness: 0.95 }), K = 1.2;
  const book = (col, spine, sub, w, h, d) => {
    const c = std(col, { roughness: 0.6 }), face = print(1024, 256, (g) => { g.fillStyle = col; g.fillRect(0, 0, 1024, 256); g.fillStyle = CREAM; g.fillRect(40, 0, 12, 256); g.fillRect(972, 0, 12, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 104px ${NAME}`; g.fillText(spine, 512, 98, 860); g.font = `700 68px ${TEXT}`; g.fillText(sub, 512, 196, 860); });
    const s = sticker(w, h, face, { roughness: 0.6 }); s.position.set(0, h / 2, d / 2 + 0.006);
    return made([[-w / 2, 0, -d / 2], [w / 2, h, d / 2]], block(w, 0.09, d, c, 0, 0.045), block(w, 0.09, d, c, 0, h - 0.045), block(w, h, 0.1, c, 0, h / 2, d / 2 - 0.05), block(w - 0.16, h - 0.14, d - 0.16, pages, 0, h / 2, -0.03), s);
  };
  lay(book('#274b8f', 'UPR Mayagüez', '2019 – 2024', 2.9, 0.64, 1.9), x, 0, z, { s: K, ry: 0.1 });
  lay(book('#b3293a', 'Holberton', '2026', 2.6, 0.6, 1.75), x + 0.1, 0.64 * K, z + 0.05, { s: K, ry: -0.09 });
  const felt = std('#23272e', { roughness: 0.85 }), gold = std('#e6ac2f', { roughness: 0.5 }), tassel = lathe([[0, -0.62], [0.11, -0.6], [0.07, -0.16], [0.03, 0], [0, 0]], gold); tassel.position.set(0.9, 0.56, 0);
  lay(made([[-0.8, 0, -0.8], [0.8, 0.54, 0.8]], lathe([[0, 0], [0.62, 0], [0.56, 0.48], [0, 0.48]], felt), block(1.75, 0.08, 1.75, felt, 0, 0.5, 0), block(0.9, 0.05, 0.05, gold, 0.45, 0.56, 0), tassel), x - 0.05, 1.26 * K, z, { s: K, ry: 0.5, kind: 'loose', mass: 0.3 }); }

/* Say hello: a business card, big enough to park on */
await breath(); part = 'contact';
{ const [x, z] = at.contact;
  const face = print(1400, 800, (g) => {
    g.fillStyle = '#fbf6e9'; g.fillRect(0, 0, 1400, 800); g.fillStyle = '#dd3a2c'; g.fillRect(0, 0, 1400, 46);
    g.fillStyle = INK; g.font = `800 128px ${NAME}`; g.fillText('Joshua', 84, 236); g.fillText('Santiago Ibarra', 84, 372); g.font = `700 62px ${TEXT}`; g.fillText('Software developer, Puerto Rico', 88, 462);
    g.fillStyle = '#dd3a2c'; g.fillRect(88, 520, 150, 12); g.fillStyle = INK; g.font = `800 98px ${NAME}`; g.fillText('josanti.vercel.app', 84, 686);
  }), c = sticker(7, 4, face); c.rotation.x = FLAT; c.position.y = 0.145;
  lay(made([[-3.5, 0, -2], [3.5, 0.14, 2]], block(7, 0.14, 4, std('#e7dcc2'), 0, 0.07, 0), c), x, 0, z, { s: 0.72, ry: 0.05 }); }

/* Hobbies: a small mechanical keyboard with caps he could have painted */
await breath(); part = 'hobbies';
{ const [x, z] = at.hobbies, U = 0.62, W = 9 * U + 0.4, D = 3 * U + 0.4, FADE = ['#f2705b', '#f79a4b', '#f7c64a', '#cbd65a', '#8fd67f', '#6fd3c0', '#6fc0ee', '#8aa3f0', '#b08ee8'], parts = [];
  ['QWERTYUIO', 'ASDFGHJKL', 'ZXCVBNM,.'].forEach((row, j) => [...row].forEach((l, i) => {
    const map = print(96, 96, (g) => { g.fillStyle = FADE[i]; g.fillRect(0, 0, 96, 96); g.fillStyle = INK; g.font = `800 58px ${NAME}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, 48, 52); }), f = sticker(0.44, 0.44, map, { roughness: 0.5 });
    const cap = block(U - 0.05, 0.3, U - 0.05, std(FADE[i], { roughness: 0.5 }), (i - 4) * U, 0.5, (j - 1) * U, 0.07); f.rotation.x = FLAT; f.position.y = 0.152; cap.add(f); parts.push(cap); typing.caps[l] = cap;
  }));
  const ramp = []; for (const [y, more] of [[0, 0.7], [0.62, 0]]) for (const a of [-1, 1]) for (const b of [-1, 1]) ramp.push(a * (W / 2 + more), y, b * (D / 2 + more)); // sloped, so every die can climb on
  lay(made([[0, 0, 0], [1, 1, 1]], block(W, 0.4, D, std('#33415c', { roughness: 0.45 }), 0, 0.2, 0, 0.12), ...parts), x, 0, z, { hull: new Float32Array(ramp) }); }

// With the hobbies: two pots of paint for the keycaps, and a brush still loaded with red.
const turn = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 36), mat);
const lid = new THREE.MeshStandardMaterial({ color: '#22201f', roughness: 0.45 });
for (const [col, x, z, ry] of [['#b3221c', -8, 8.9, 0.2], ['#e0a21e', -6.5, 9, -0.5]]) {
  const g = new THREE.Group(), band = print(1024, 160, (c) => { c.fillStyle = '#f7ead0'; c.fillRect(0, 0, 1024, 160); c.fillStyle = col; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(128 + i * 256, 80, 84, 36, -0.12, 0, 7); c.fill(); } });
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.665, 0.665, 0.56, 36, 1, true), new THREE.MeshStandardMaterial({ map: band, roughness: 0.7 })), cap = turn([[0, 0], [0.7, 0], [0.71, 0.05], [0.71, 0.3], [0.63, 0.38], [0, 0.38]], lid);
  wrap.position.y = 0.45; cap.position.y = 0.92;
  g.add(turn([[0, 0], [0.6, 0], [0.655, 0.05], [0.655, 0.86], [0.6, 0.94], [0, 0.94]], new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })), wrap, cap);
  g.userData.box = [[-0.64, 0, -0.64], [0.64, 1.3, 0.64]];
  lay(g, x, 0.01, z, { s: 0.98, ry, kind: 'loose', mass: 0.5 });
}
{ const g = new THREE.Group(), b = new THREE.Group();
  b.add(turn([[0, -3.6], [0.06, -3.55], [0.17, -1.2], [0.2, 0], [0.13, 0.9], [0, 0.9]], new THREE.MeshStandardMaterial({ color: '#7a2f1a', roughness: 0.35 })), turn([[0.14, 0.85], [0.15, 1.5], [0.12, 1.75], [0, 1.75]], new THREE.MeshStandardMaterial({ color: '#c9c4ba', roughness: 0.3, metalness: 0.6 })), turn([[0.12, 1.7], [0.17, 2], [0.1, 2.4], [0, 2.75]], new THREE.MeshStandardMaterial({ color: '#b3221c', roughness: 0.3 })));
  b.rotation.z = Math.PI / 2; g.add(b);
  g.userData.box = [[-2.7, -0.18, -0.18], [3.5, 0.18, 0.18]];
  lay(g, -8.2, 0.15, 10, { s: 0.72, ry: 0.04, kind: 'loose', mass: 0.3 }); }
