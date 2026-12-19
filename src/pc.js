// The PC: the terminal, its keyboard, the two cats, the things beside it and the disk that opens the island. "Click me" on its screen opens the table.
import { PCZ, THREE, V, fit, renderer, scene, small } from './stage.js';
import { terminal, keyboard, props, under } from './case.js';
import { CH, PAD, PHOSPHOR, makeScreen, wrap } from './crt.js';
import { loadCats } from './cats.js';
import { of, onLang, t } from './lang.js';
import { places } from './places.js';

export const desk = new THREE.Group(); desk.position.z = PCZ; scene.add(desk);
const cats = await loadCats(small ? 7 : 12), things = props(-12), disk = things.disk, pad = under(2.1, 2.1, 1, 0.7, 0.5), glow = new THREE.PointLight('#8dffa8', 8, 15, 1.6), aim = new V();
desk.add(things, disk, pad, cats.black, cats.orange);
let crt, box, board, tall, side, short, ink = 0, page = 'home', news = ['', ''], typed = '', clock = 0;

function build() {
  if (box) { desk.remove(box.o); crt.dispose(); box.o.traverse((m) => m.geometry?.dispose()); }
  crt = makeScreen(renderer, ...(tall ? [30, 23] : [48, 17]), small ? 1.45 : 1.17); crt.glass.uniforms.ink.value.setRGB(...PHOSPHOR[ink]);
  box = terminal(...(tall ? [11.4, 15.6] : [14.8, 10.5]), crt); board = keyboard(box.deck); desk.add(box.o); box.face.add(glow); glow.position.set(0, 3, 5); box.knob.rotation.z = -ink * 0.9;
}
function place() {
  const { black, orange } = cats, [cz, cy] = box.top, s = tall ? 1.95 : 2.15;
  black.scale.setScalar(s); black.position.set(tall ? 3.1 : 4.5, cy - 0.02, cz + 1.24 - 0.95 * s); black.hang = tall ? 1.7 : 1.55;
  orange.scale.setScalar(1.85); orange.seatTurn = side ? -0.42 : 0.12;
  if (side) orange.seat.set(box.BW / 2 + 3.1, 0.02, 2.6); else orange.seat.set(tall ? -4.5 : -5.9, cy - 0.02, cz - 1.5);
  things.visible = side; things.position.x = -box.BW / 2 - 3.2; pad.position.copy(orange.seat); pad.position.y += side ? 0.015 : 0.04; orange.sitDown();
  // The disk lies on the others, or under the orange cat where there is no room for those
  if (side) { home.p.set(things.position.x + 0.1, 0.4, 2.2); home.q.setFromEuler(new THREE.Euler(0, 0.3, 0)); } else { home.p.set(orange.seat.x + 1.1, cy + 0.07, cz - 1.5); home.q.setFromEuler(new THREE.Euler(0, -Math.PI / 2 - 0.2, 0)); }
}

/* The disk: from where it lies, through the air, into the drive */
const home = { p: new V(), q: new THREE.Quaternion() }, gate = { p: new V(), q: new THREE.Quaternion() }, deep = new V(), bend = [new V(), new V()], turn = new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), Math.PI), AIR = 0.66;
let go = 0, at = 0, lift = 0, lifted = false, there = null;
function fly() {
  const face = box.face, [x, y] = box.slot; disk.visible = at < 1; if (at >= 1) return;
  if (at > 0) { gate.p.set(x, y, 2.5).applyMatrix4(face.matrix); deep.set(x, y, -2.15).applyMatrix4(face.matrix); gate.q.copy(face.quaternion).multiply(turn); }
  if (at <= AIR) {
    const k = at / AIR, e = k * k * (3 - 2 * k), i = 1 - e; bend[0].copy(home.p).add(side ? aim.set(0, 4.5, 2.5) : aim.set(0.4, 0.1, 6)); bend[1].copy(gate.p).add(aim.set(0, 2.4, 4.5));
    disk.position.copy(home.p).multiplyScalar(i * i * i).addScaledVector(bend[0], 3 * i * i * e).addScaledVector(bend[1], 3 * i * e * e).addScaledVector(gate.p, e * e * e); disk.quaternion.slerpQuaternions(home.q, gate.q, e);
    if (lift && side) { disk.position.y += lift * 0.5 * i; disk.rotateX(lift * 0.14 * i); } else if (lift) disk.position.z += lift * 0.7 * i; // from under the cat it slides
  } else { const k = (at - AIR) / (1 - AIR); disk.position.lerpVectors(gate.p, deep, k * k * (3 - 2 * k)); disk.quaternion.copy(gate.q); }
}

/* The screen. Words sit on the letter grid; a link is { label, to } for a page, { label, href } for the web, or { label, act } to open something. */
export const ORDER = ['work', 'projects', 'research', 'skills', 'education', 'hobbies', 'contact'];
const find = (id) => places.find((p) => p.id === id), tab = (id) => ({ label: of(find(id), 'sign'), what: of(find(id), 'what'), to: id });
function write() {
  const p = find(page), W = crt.W; crt.extra = null;
  if (page === 'home') { crt.set([{ big: t('hello'), one: true }, { p: t('lead'), tight: true, k: tall ? 1 : 0.935, level: 1 }, { p: t('facts'), tight: true, k: tall ? 1 : 0.9, level: 0.95 }, { call: { label: t('start'), what: t('dice'), act: 'table' } }, { list: ORDER.map(tab) }]); crt.hot = 0; }
  else if (p) {
    const next = ORDER[ORDER.indexOf(page) + 1], when = of(p, 'brief') ?? of(p, 'when'), text = of(p, 'screen') ?? of(p, 'text'), rows = of(p, 'rows'), links = (of(p, 'links') || []).map(([label, href]) => ({ label, href }));
    if (page === 'hobbies') { links.push({ label: t('test'), act: 'typing' }); if (short) links.push({ label: t('open'), act: 'disk' }); }
    crt.set([{ big: of(p, 'sign') }, ...(when ? [{ p: when, tight: true, dim: true }] : []), ...(text ? [{ p: text }] : []), ...(rows ? [{ rows }] : []), { go: links }, ...(page === 'hobbies' && !short ? [{ p: t(side ? 'hint' : 'peek'), dim: true }] : [])], [{ label: t('back'), to: 'home' }, ...(next ? [{ label: `${t('next')}: ${tab(next).label}`, short: t('next'), to: next }] : [])]);
    crt.hot = crt.links.length - 1;
  } else {
    const wait = { disk: ['keycaps', 'reading'], dice: [t('dice'), 'rolling'] }[page]; crt.set(wait ? [{ big: wait[0] }, { p: t(news[0] || wait[1]) }] : [], wait && news[0] ? [{ label: t('back'), to: 'home' }] : []); crt.hot = 0;
    if (page === 'typing') { const l = wrap(typed || ' ', crt.cols - 2).slice(-(crt.rows - 4)); l.forEach((s, i) => crt.lines.push({ text: s, x: 1, y: 2 + i, level: 0.95 })); crt.total = crt.shown = 1e6; }
    if (page === 'score') crt.extra = (g, { font }) => { g.textAlign = 'center'; g.fillStyle = '#f00'; g.font = `${CH * 5.4}px VT323, monospace`; g.fillText(news[0], W / 2, PAD + CH * (tall ? 14 : 9.6)); g.font = font(); g.fillStyle = 'rgb(215,0,0)'; news[1].split('\n').forEach((l, i) => g.fillText(l, W / 2, PAD + CH * ((tall ? 17 : 12.4) + i * 1.3))); };
  }
  pc.wrote?.();
}
const TAPS = { del: 'DEL', shift: 'SHIFT', return: 'RETURN' }, corner = new V();
export const pc = {
  cats, disk, get box() { return box; }, get board() { return board; }, get crt() { return crt; }, get page() { return page; }, get side() { return side; }, get in() { return at; },
  /** Whether the disk is in the picture. On a phone on its side, only the screen is. */
  get reachable() { return !short; },
  /** Runs after every change of the screen. */
  wrote: null,
  /** Fits the PC to the window. Returns the places the camera can stand: in front of it all, close to the screen, and close to the keys. */
  fit() {
    const w = innerWidth, h = innerHeight, r = w / h, was = tall, wasSide = side, wasShort = short; tall = r < 0.8; side = r > 1.42; short = h < 480 && !tall;
    if (was !== tall) build(); if (was !== tall || wasSide !== side) place(); if (was !== tall || wasSide !== side || wasShort !== short) write();
    desk.updateMatrixWorld(true); const [cz, cy] = box.top, hw = box.BW / 2, pt = (x, y, z) => new V(x, y, z + PCZ), glass = [[0, 0], [1, 0], [0, 1], [1, 1]].map((c) => box.spot(...c).clone()), nav = w < 761 ? 72 : 84;
    const all = [pt(-hw, tall ? 0.9 : 1.5, box.front), pt(hw, tall ? 0.9 : 1.5, box.front), pt(-hw, cy, cz), pt(hw, cy, cz), pt(cats.black.position.x, cy + 1.45 * cats.black.scale.x, cz), ...(side ? [pt(-hw - 4.9, 2, 0), pt(hw + 4.9, 2, 2)] : [pt(cats.orange.seat.x, cy + 5, cz - 1.2)])];
    const near = fit(glass, 0.27, { fov: 26, top: short ? 64 : nav + 6, low: short ? 12 : tall ? 40 : 56, side: tall ? 14 : 24 });
    return { front: short ? near : fit(all, 0.37, { fov: 26, top: tall || w < 1100 ? 104 : 44, low: 14, side: tall ? 6 : 14 }), page: near, keys: fit([pt(-hw, 1, 6.6), pt(hw, 1, 6.6), pt(-hw, 5, 0), pt(hw, 5, 0)], 0.6, { fov: 26, top: Math.min(h * 0.62, tall ? 400 : 440), low: 24, side: 14 }) };
  },
  show(p, ...more) { page = p; news = more; if (p === 'typing') typed = ''; write(); },
  /** Where a link is on the glass: its corners, in the world. */
  corners: ({ x, y, w, h }) => [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map((c) => box.spot(...crt.uv(...c)).clone()),
  /** The corners of the disk where it lies. */
  rim: () => [[-2, -2], [2, -2], [-2, 2], [2, 2]].map(([x, z]) => desk.localToWorld(corner.set(x, 0, z).applyQuaternion(home.q).add(home.p)).clone()),
  set hot(i) { if (i !== crt.hot) { crt.hot = i; crt.dirty = true; } }, get hot() { return crt.hot; }, get links() { return crt.links; },
  set lift(v) { lifted = v; },
  /** Puts the disk in the drive, or takes it out. The promise ends when it is there. */
  insert(v, now) { go = v ? 1 : 0; lifted = false; there?.(); if (now) at = go; fly(); return at === go ? Promise.resolve() : new Promise((done) => { there = done; }); },
  key(name) { board.press(name); },
  tint() { ink = (ink + 1) % PHOSPHOR.length; crt.glass.uniforms.ink.value.setRGB(...PHOSPHOR[ink]); glow.color.setRGB(...PHOSPHOR[ink]); crt.dirty = true; },
  under(ray) { const h = ray.intersectObjects([box.o, cats.black, cats.orange], true)[0]; if (!h) return {}; let o = h.object; while (o && o !== desk) { if (o === box.deck) return { keys: true, key: h.object.userData.key }; if (o === box.knob) return { knob: true }; if (o === box.glass) return { glass: true }; if (o === cats.black) return { cat: 'black' }; if (o === cats.orange) return { cat: 'orange' }; o = o.parent; } return { pc: true }; },
  /** Fewer hairs when the cats are far away. */
  far(v) { const n = v ? 4 : small ? 7 : 12; for (const c of [cats.black, cats.orange]) c.traverse((m) => { if (m.isInstancedMesh) m.count = n; }); },
  tick(dt, look, still) {
    clock += dt; board.tick(dt); box.knob.rotation.z += (-ink * 0.9 - box.knob.rotation.z) * Math.min(1, dt * 14);
    if (at !== go) { at = still ? go : Math.max(0, Math.min(1, at + Math.sign(go - at) * dt / 1.05)); fly(); if (at === go) { there?.(); there = null; } }
    else if (at === 0 && Math.abs(lift - lifted) > 0.004) { lift += (lifted - lift) * (still ? 1 : Math.min(1, dt * 12)); fly(); }
    box.lamp.emissiveIntensity = page === 'disk' && !still && clock % 0.24 < 0.1 ? 0.05 : 0.7;
    aim.copy(look); aim.z -= PCZ; cats.black.tick(still ? 0 : dt, aim); cats.orange.tick(still ? 0 : dt, aim); crt.tick(dt, still);
  },
};
/** What the typing test needs: its keys go down on the PC, and the words show on its screen. */
export const typist = {
  tap(c) { const n = TAPS[c.toLowerCase()] || c; board.press(n); if (n === 'DEL') typed = typed.slice(0, -1); else if (n.length === 1) typed += c.toLowerCase(); if (page === 'typing') write(); },
  wave() { board.keys.forEach((k) => setTimeout(() => board.press(k.name), 26 * (k.u + k.row))); cats.black.wake(4); },
};
pc.fit(); pc.far(false); fly(); onLang(write);
