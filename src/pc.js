// The PC at the back of the table: the terminal, its keyboard, the two cats and the things beside it.
import { PCZ, THREE, V, fit, renderer, scene, small, solid } from './stage.js';
import { terminal, keyboard, props, under } from './case.js';
import { CH, CW, PAD, PHOSPHOR, makeScreen, wrap } from './crt.js';
import { loadCats } from './cats.js';
import { onLang, t } from './lang.js';

export const desk = new THREE.Group(); desk.position.z = PCZ; scene.add(desk);
const cats = await loadCats(small ? 7 : 12), things = props(-12), pad = under(2.1, 2.1, 1, 0.7, 0.5), glow = new THREE.PointLight('#8dffa8', 8, 15, 1.6), aim = new V();
desk.add(things, pad, cats.black, cats.orange);
let crt, box, board, tall, side, ink = 0, caret = 0, page = 'hello', btn = null, hot = false, pulse = 0, news = ['', ''], typed = '';

function build() {
  if (box) { desk.remove(box.o); crt.dispose(); box.o.traverse((m) => m.geometry?.dispose()); }
  crt = makeScreen(renderer, ...(tall ? [30, 23] : [48, 17])); crt.glass.uniforms.ink.value.setRGB(...PHOSPHOR[ink]);
  box = terminal(...(tall ? [11.4, 15.6] : [14.8, 10.5]), crt); board = keyboard(box.deck); desk.add(box.o); box.face.add(glow); glow.position.set(0, 3, 5); box.knob.rotation.z = -ink * 0.9;
}
function place() {
  const { black, orange } = cats, [cz, cy] = box.top, s = tall ? 1.95 : 2.15;
  black.scale.setScalar(s); black.position.set(tall ? 3.1 : 4.15, cy - 0.02, cz + 1.24 - 0.95 * s); black.hang = tall ? 1.7 : 1.55;
  orange.scale.setScalar(1.85); orange.seatTurn = side ? -0.42 : 0.12;
  if (side) orange.seat.set(box.BW / 2 + 3.1, 0.02, 2.6); else orange.seat.set(tall ? -4.5 : -5.9, cy - 0.02, cz - 1.5);
  things.visible = side; things.position.x = -box.BW / 2 - 3.2; pad.position.copy(orange.seat); pad.position.y += side ? 0.015 : 0.04; orange.sitDown();
}
solid(9.3, 9, 9.4, 0, 9, PCZ - 3); solid(1.9, 1.5, 1.9, -13.4, 1.5, PCZ - 5.4);

/* The screen. Words sit on the letter grid; the big button is drawn over it. */
const BIG = 2.3;
function write() {
  const W = crt.cols * CW + PAD * 2, H = crt.rows * CH + PAD * 2, s = t('start'), w = (s.length + 3) * CW * BIG * 0.86, h = CH * 2.7, x = tall ? (W - w) / 2 : PAD + CW, y = PAD + CH * (tall ? 12 : 8.4);
  btn = page === 'hello' ? [x / W, 1 - y / H, (x + w) / W, 1 - (y + h) / H] : null;
  const big = (g, { font }) => {
    g.textAlign = 'center';
    if (page === 'hello') {
      const v = Math.round(255 * (hot ? 1 : 0.8 + 0.2 * Math.sin(pulse * 4.4)));
      if (crt.shown < crt.total) return;
      g.fillStyle = `rgb(${v},0,255)`; g.beginPath(); g.roundRect(x, y, w, h, 12); g.fill(); g.fillStyle = '#00f'; g.font = `${CH * BIG}px VT323, monospace`; g.fillText(s, x + w / 2, y + h * 0.76);
    } else if (page === 'score') { g.fillStyle = '#f00'; g.font = `${CH * 5.4}px VT323, monospace`; g.fillText(news[0], W / 2, PAD + CH * (tall ? 14 : 9.6)); g.font = font(); g.fillStyle = 'rgb(215,0,0)'; news[1].split('\n').forEach((l, i) => g.fillText(l, W / 2, PAD + CH * ((tall ? 17 : 12.4) + i * 1.3))); }
  };
  if (page === 'hello') crt.set([{ big: t('hello') }, { p: t('lead'), tight: true }], tall ? 3 : 2); else crt.set([]);
  if (page === 'hello') for (const [i, l] of wrap(t('then'), crt.cols - 2).entries()) crt.lines.push({ text: l, x: 1, y: (tall ? 17 : 13) + i, level: 0.7 }), (crt.total += l.length);
  if (page === 'typing') { const l = wrap(typed || ' ', crt.cols - 2).slice(-(crt.rows - 4)); l.forEach((s, i) => crt.lines.push({ text: s, x: 1, y: 2 + i, level: 0.95 })); crt.total = crt.shown = 1e6; }
  crt.extra = big; crt.prompt = null; crt.dirty = true;
}
const corners = () => btn && [[btn[0], btn[1]], [btn[2], btn[1]], [btn[0], btn[3]], [btn[2], btn[3]]].map(([x, y]) => box.spot(x, y).clone());
const TAPS = { del: 'DEL', shift: 'SHIFT', return: 'RETURN' };
export const pc = {
  cats, get box() { return box; }, get board() { return board; }, get crt() { return crt; }, get page() { return page; }, get tall() { return tall; },
  /** Fits the PC to the window. Returns the two places the camera can stand: in front of it all, and close to the keys. */
  fit() {
    const w = innerWidth, h = innerHeight, r = w / h, was = tall, wasSide = side; tall = r < 0.8; side = r > 1.42;
    if (was !== tall) build(); if (was !== tall || wasSide !== side) place(); if (was !== tall) write();
    desk.updateMatrixWorld(true); const [cz, cy] = box.top, hw = box.BW / 2, at = (x, y, z) => new V(x, y, z + PCZ), short = h < 480 && !tall;
    const all = short ? [[0, 0], [1, 0], [0, 1], [1, 1]].map((c) => box.spot(...c).clone()) : [at(-hw, tall ? 0.9 : 1.5, box.front), at(hw, tall ? 0.9 : 1.5, box.front), at(-hw, cy, cz), at(hw, cy, cz), at(cats.black.position.x, cy + 1.45 * cats.black.scale.x, cz), ...(side ? [at(-hw - 4.9, 2, 0), at(hw + 4.9, 2, 2)] : [at(cats.orange.seat.x, cy + 5, cz - 1.2)])];
    return { front: fit(all, 0.37, { fov: 26, top: tall || w < 1100 ? 104 : 44, low: 14, side: tall ? 6 : 14 }), keys: fit([at(-hw, 1, 6.6), at(hw, 1, 6.6), at(-hw, 5, 0), at(hw, 5, 0)], 0.6, { fov: 26, top: Math.min(h * 0.62, tall ? 400 : 440), low: 24, side: 14 }) };
  },
  show(p, ...more) { page = p; if (p === 'score') news = more; if (p === 'typing') typed = ''; write(); },
  /** The corners of the Click me button, in the world. */
  button: corners, set hot(v) { if (v !== hot) { hot = v; crt.dirty = true; } }, get hot() { return hot; },
  key(name) { board.press(name); },
  tint() { ink = (ink + 1) % PHOSPHOR.length; crt.glass.uniforms.ink.value.setRGB(...PHOSPHOR[ink]); glow.color.setRGB(...PHOSPHOR[ink]); crt.dirty = true; },
  under(ray) { const h = ray.intersectObjects([box.o, cats.black, cats.orange], true)[0]; if (!h) return {}; let o = h.object; while (o && o !== desk) { if (o === box.deck) return { keys: true, key: h.object.userData.key }; if (o === box.knob) return { knob: true }; if (o === box.glass) return { glass: true }; if (o === cats.black) return { cat: 'black' }; if (o === cats.orange) return { cat: 'orange' }; o = o.parent; } return { pc: true }; },
  /** Fewer hairs when the cats are far away. */
  far(v) { const n = v ? 4 : small ? 7 : 12; for (const c of [cats.black, cats.orange]) c.traverse((m) => { if (m.isInstancedMesh) m.count = n; }); },
  tick(dt, look, still) {
    caret += dt; if (page === 'hello' && !still) { pulse += dt; if (Math.floor(pulse * 20) !== Math.floor((pulse - dt) * 20)) crt.dirty = true; }
    board.tick(dt); box.knob.rotation.z += (-ink * 0.9 - box.knob.rotation.z) * Math.min(1, dt * 14);
    aim.copy(look); aim.z -= PCZ; cats.black.tick(still ? 0 : dt, aim); cats.orange.tick(still ? 0 : dt, aim); crt.tick(dt, still);
  },
};
/** What the typing test needs: its keys go down on the PC, and the words show on its screen. */
export const typist = {
  tap(c) { const n = TAPS[c.toLowerCase()] || c; board.press(n); if (n === 'DEL') typed = typed.slice(0, -1); else if (n.length === 1) typed += c.toLowerCase(); if (page === 'typing') write(); },
  wave() { board.keys.forEach((k) => setTimeout(() => board.press(k.name), 26 * (k.u + k.row))); cats.black.wake(4); },
};
pc.fit(); pc.far(false); onLang(write);
