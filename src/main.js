// The PC says "Click me", the dice fall, and then you are a die on a Puerto Rico made of keycaps.
import { EDGE, MAT, PCZ, RAPIER, THREE, V, cam, fit, renderer, scene, small, world } from './stage.js';
import { makeDie } from './dice.js';
import { body, lang, of, onLang, t } from './lang.js';
import { picker } from './picker.js';
import { typingTest } from './typing.js';
import { pc, typist } from './pc.js';
import { paint, std, under } from './case.js';
import { blank, cap, count, ground, keys, poke, colourIn, reach, stops, tick as tickKeys, wave } from './island.js';
import { COLOURS, SIDES } from './solids.js';
import { KINDS, sound } from './sounds.js';

const $ = (s) => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)').matches, spin = () => (Math.random() - 0.5) * 2, mix = THREE.MathUtils.lerp;
let view = 'pc', moved = 0, tall = false, narrow = false;

/* You: whichever die is picked */
const START = [5.4, -0.3];
let colour = COLOURS[0], you = makeDie(20, colour);
const skin = new THREE.Group(), die = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setLinearDamping(0.35).setAngularDamping(0.9).setCcdEnabled(true)); scene.add(skin);
const contact = under(3, 3, 1.5, 0.62, 0.42); contact.renderOrder = 3; contact.material.transparent = true; scene.add(contact); // the dark spot where it touches
const loose = [];
function become(sides, next) {
  const same = sides === you.sides && die.numColliders(); colour = next; you = makeDie(sides, colour); skin.clear(); skin.add(...you.look.children); skin.traverse((m) => { if (m.isMesh) { m.castShadow = !m.userData.flat; m.receiveShadow = true; } });
  if (same) return;
  if (die.numColliders()) world.removeCollider(die.collider(0), true);
  world.createCollider(RAPIER.ColliderDesc.convexHull(you.hull).setFriction(0.75).setRestitution(0.12).setMass(1.6), die);
  const p = die.translation(); die.setTranslation({ x: p.x, y: p.y + 0.8, z: p.z }, true); die.setLinvel({ x: 0, y: 5, z: 0 }, true); die.setAngvel({ x: spin() * 6, y: spin() * 4, z: spin() * 6 }, true);
}
const put = (x, z, y = ground(x, z) + you.size + 0.1) => { die.setTranslation({ x, y, z }, true); die.setLinvel({ x: 0, y: 0, z: 0 }, true); die.setAngvel({ x: 0, y: 0, z: 0 }, true); die.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); leap = null; throwing = 0; };
/** The side that is nearest to facing up. Its y is 1 when the die lies flat. */
const turned = new THREE.Quaternion(), side = new V(), best = new V(), topSide = () => { turned.copy(die.rotation()); best.set(0, -9, 0); for (const [n] of you.tops) if (side.copy(n).applyQuaternion(turned).y > best.y) best.copy(side); return best; };
const rolled = () => you.read(new THREE.Quaternion().copy(die.rotation()));

/* A few spare caps out at sea, to knock about */
for (const [x, z, c] of [[-41, 14.5, '#efe3ca'], [-38.6, 16.4, '#6b4238'], [-40.5, -8, '#efe3ca'], [27, -10.5, '#6b4238'], [29.4, -9.2, '#efe3ca'], [33.6, 16, '#efe3ca'], [36.2, 13.6, '#6b4238'], [-8, -14.6, '#efe3ca'], [-5.6, -13.8, '#efe3ca'], [41, 3, '#efe3ca']]) {
  const o = new THREE.Mesh(cap(1.5, 1.5, { skirt: 1.05 }), std(c, { roughness: 0.46 })); o.castShadow = o.receiveShadow = true; scene.add(o);
  const a = o.geometry.attributes.position, b = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, 1.07, z).setRotation(new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), spin() * 3)).setLinearDamping(0.5).setAngularDamping(0.8)), half = []; for (let i = 0; i < a.count; i += 2) half.push(a.getX(i), a.getY(i), a.getZ(i));
  world.createCollider(RAPIER.ColliderDesc.convexHull(new Float32Array(half)).setFriction(0.6).setRestitution(0.25).setMass(0.35), b); loose.push({ o, b, home: [x, z], was: 0 });
}
const tidy = () => { for (const l of loose) { l.b.setTranslation({ x: l.home[0], y: 1.2, z: l.home[1] }, true); l.b.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); l.b.setLinvel({ x: 0, y: 0, z: 0 }, true); l.b.setAngvel({ x: 0, y: 0, z: 0 }, true); } };

/* The name, printed on the sea */
const label = (x, z, w, h, draw, px = small ? 40 : 64) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#ffffff', { transparent: true, depthWrite: false, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); m.receiveShadow = true; scene.add(m);
  onLang(() => { m.material.map?.dispose(); m.material.map = paint(w * px, h * px, (g) => { g.scale(px, px); g.fillStyle = '#fbeed2'; g.textBaseline = 'alphabetic'; draw(g); }); m.material.needsUpdate = true; }); return m;
};
const say = (g, size, text, x, y, align = 'left', weight = 800) => { g.font = `${weight} ${size}px "National Park"`; g.textAlign = align; g.fillText(text, x, y); };
const wide = label(-6.4, 16.1, 60, 6.2, (g) => { say(g, 4.2, 'Joshua Santiago Ibarra', 30, 3.5, 'center'); say(g, 1.75, t('role'), 30, 5.7, 'center', 700); });
const slim = label(0.4, 17, 25, 6, (g) => { say(g, 2, 'Joshua Santiago Ibarra', 12.5, 2.1, 'center'); t('role').split('. ').forEach((l, i) => say(g, 1.25, l.replace(/\.?$/, '.'), 12.5, 3.85 + i * 1.55, 'center', 700)); });
label(33, 10.4, 18, 3, (g) => t('rules').forEach((l, i) => say(g, 1.15, l, 9, 1.1 + i * 1.4, 'center', 700)));

/* Sounds: every key clicks, then does its own thing */
const pan = (x) => Math.max(-0.8, Math.min(0.8, (x - look.x) / 26)), LOUD = { wave: 0.5, palm: 0.4, cat: 1.5, maraca: 0.5, drum: 0.9, guiro: 1.1, shell: 0.7, coqui: 0.8, rain: 1.3, bell: 0.7, sun: 1.1, coffee: 0.9, star: 0.8, flower: 0.9, fish: 0.8, marimba: 0.6, cuatro: 0.8, bass: 0.8, box: 0.75 };
let heardN = 0;
function heard(k, speed, how) {
  const p = pan(k.x); heardN++;
  if (k.stop) { sound.play('big', { pan: p, gain: 0.9 }); [0, 2, 4].forEach((n, i) => sound.play('box', { v: 8 + n, pan: p, gain: 0.5, at: 0.05 + i * 0.07 })); return; }
  const hard = Math.min(1, 0.35 + speed / 11); sound.play('click', { v: k.i % 4, pan: p, gain: (how === 'wave' ? 0.16 : 0.5) * hard, rate: 0.94 + (k.i % 7) * 0.02 }); if (how === 'die') sound.play('up', { v: k.i % 4, pan: p, gain: 0.35, at: 0.13 });
  if (k.sign.length === 1) sound.play(k.voice, { v: k.note, pan: p, gain: LOUD[k.voice] * (how === 'wave' ? 0.35 : 0.75), gap: 0.045 }); else if (how === 'die' || k.i % 5 === 0) sound.play(k.voice, { pan: p, gain: LOUD[k.voice] * (how === 'wave' ? 0.4 : 0.9), gap: 0.22, rate: 0.95 + (k.i % 5) * 0.03 });
}

/* Controls */
const held = new Set(), stick = new V(), want = new V(), look = new V(0, 8, PCZ);
let throwing = 0, quiet = 0, toastT, drag = null, leap = null, last10 = 0;
let hushed = false; // a jump isn't a throw, so its number only shows on the PC
let hush = 0; // the big message isn't replaced by a roll that ends a moment later
const toast = (text, ms = 1700, big = false) => { const now = performance.now(); if (!big && now < hush) return; if (big) hush = now + ms; const e = $('#toast'); e.textContent = text; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); };
const grounded = () => !!world.castRay(new RAPIER.Ray(die.translation(), { x: 0, y: -1, z: 0 }), you.size + 0.3, true, undefined, undefined, undefined, die);
function toss() {
  if (view !== 'table' || !grounded()) return;
  die.applyImpulse({ x: stick.x * 4 + spin() * 2, y: 17, z: stick.z * 4 + spin() * 2 }, true); die.applyTorqueImpulse({ x: spin() * 8, y: spin() * 5, z: spin() * 8 }, true); hushed = false; throwing = 0.35; quiet = 0; moved += 1;
}
/** Jumps in an arc and lands on one spot. */
function jump(x, z) {
  if (view !== 'table') return; const p = die.translation(), far = Math.hypot(x - p.x, z - p.z); if (far < 0.6) return toss(); if (!grounded() && leap) return;
  const T = Math.min(1.25, 0.5 + far * 0.016), y = ground(x, z) + you.size * 0.85, drift = (0.35 * T) / (1 - Math.exp(-0.35 * T)); die.setLinvel({ x: ((x - p.x) / T) * drift, y: ((y - p.y) / T + 12 * T) * (1 + 0.16 * T), z: ((z - p.z) / T) * drift }, true); die.setAngvel({ x: ((z - p.z) / far) * 9, y: spin() * 3, z: (-(x - p.x) / far) * 9 }, true); leap = { x, z, t: 0, T }; hushed = true; throwing = 0.35; quiet = 0; moved += 1;
}
const DIR = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', (e) => {
  if (view === 'pc' && !$('dialog[open]') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat && !e.target.closest?.('a, button')) { const n = { Enter: 'RETURN', Space: ' ' }[e.code] || (e.key.length === 1 ? e.key.toUpperCase() : ''); if (n) { sound.start(); pc.key(n); sound.play('click', { v: n.charCodeAt(0) % 4, gain: 0.6 }); } if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); start(); } return; }
  if (view !== 'table' || $('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; if ((e.code === 'Space') && e.target.closest?.('a, button')) return;
  if (DIR[e.code]) { held.add(e.code); e.preventDefault(); } if (e.code === 'Space') { if (!e.repeat) toss(); e.preventDefault(); } if (e.code === 'KeyR') again();
});
addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear());
const cv = $('#c'), ray = new THREE.Raycaster(), level = new THREE.Plane(new V(0, 1, 0), 0), spot = new V(), mouse = new THREE.Vector2();
const shoot = (e) => { mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); ray.setFromCamera(mouse, cam); return ray; };
/** Where on the table the pointer is, taking the height of the keys into account. */
const point = (e) => { shoot(e); level.constant = 0; let p = ray.ray.intersectPlane(level, spot); for (let i = 0; p && i < 3; i++) { level.constant = -(ground(p.x, p.z) + 0.25 * (ground(p.x, p.z) > 0)); p = ray.ray.intersectPlane(level, spot); } return p && Math.abs(p.x) < EDGE.x && p.z < EDGE.z && p.z > PCZ + 9 ? p : null; };
cv.addEventListener('pointerdown', (e) => { if (e.button) return; sound.start(); if (view !== 'table') return; drag = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0, dx: 0, dy: 0 }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', (e) => {
  if (view === 'pc') { const h = e.pointerType === 'mouse' ? pc.under(shoot(e)) : {}; pc.hot = !!h.glass; cv.style.cursor = h.glass || h.key || h.knob || h.cat ? 'pointer' : 'default'; mouseAim.set((e.clientX / innerWidth - 0.5) * 32, 9 - (e.clientY / innerHeight - 0.5) * 16, PCZ + 22); return; }
  if (!drag) { const p = e.pointerType === 'mouse' && point(e), s = p && stops.find((q) => reach(q, p.x, p.z) === 0); cv.style.cursor = s ? 'pointer' : ''; return; } drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(drag.dx, drag.dy));
});
cv.addEventListener('pointerup', (e) => {
  if (view === 'pc') { if (e.button) return; const h = pc.under(shoot(e)); if (h.glass) start(); else if (h.key) { pc.key(h.key.name); sound.play('click', { v: h.key.name.charCodeAt(0) % 4, gain: 0.6 }); if (h.key.name === 'RETURN') start(); } else if (h.knob) { pc.tint(); sound.play('up', { gain: 0.8 }); } else if (h.cat) meow(h.cat); return; }
  if (drag && drag.far < 9 && performance.now() - drag.t < 400) { const h = pc.under(shoot(e)), p = point(e); if (h.cat) meow(h.cat); else if (h.keys || h.glass || h.pc) { if (h.keys || h.glass) test.open(); } else if (p) { const s = stops.find((q) => reach(q, p.x, p.z) === 0); if (s) jump(...s.land); else jump(p.x, p.z); } else toss(); } drag = null;
});
cv.addEventListener('pointercancel', () => { drag = null; });
const mouseAim = new V(0, 8, PCZ + 22), meow = (who) => { sound.play('cat', { gain: 1.6, rate: who === 'black' ? 0.86 : 1.12 }); pc.cats.black.wake(4); pc.cats.black.stir(); };

/* The typing test opens from the PC's keyboard (right click, or a click from the table) and from the Hobbies card */
const test = typingTest(typist, () => { held.clear(); drag = null; pc.show('typing'); });
$('#typing').addEventListener('close', () => { if (view === 'pc') pc.show('hello'); else score(); });
cv.addEventListener('contextmenu', (e) => { drag = null; const h = pc.under(shoot(e)); if (h.keys || h.glass) { e.preventDefault(); sound.start(); test.open(); } });

/* Cards */
let here = null; const card = $('#card'), found = new Set();
function showCard(s) {
  here = s; card.hidden = !s; if (!s) return; const first = !found.has(s.p.id); found.add(s.p.id);
  if (first) { for (const k of keys) { const d = reach(s, k.x, k.z); if (d < 4.6 && !k.stop) poke(k, 0.12 + d / 16); } if (found.size === stops.length) { wave(...s.at, { coat: true, speed: 26 }); toast(t('all'), 2800, true); } }
  card.style.setProperty('--paint', s.p.paint); write(); card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
}
function write() {
  if (!here) return; card.querySelector('h2').textContent = of(here.p, 'title'); card.querySelector('.words').innerHTML = body(here.p); if (here.p.id !== 'hobbies') return;
  const go = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: t('test') }); go.onclick = (e) => { if (e.detail) go.blur(); test.open(); }; card.querySelector('.words').append(go);
}
onLang(write);
let wetWas = -1; function score(force) { const n = count.wet; if (n === wetWas && !force) return; wetWas = n; if (pc.page === 'score' || force) pc.show('score', last10 ? String(last10) : '', (last10 ? t('rolled', last10) + '\n' : '') + t('painted', n, count.all)); if (n === count.all && !score.done) { score.done = true; toast(t('all'), 2800, true); } }
onLang(() => { if (pc.page === 'score') score(true); });

/** A clean start: blank keys, the die in the middle of the island. */
const painted = new URLSearchParams(location.search).has('painted');
function fresh() { blank(painted); found.clear(); score.done = false; last10 = 0; moved = 0; showCard(null); tidy(); put(...START); document.body.classList.remove('rolling'); score(true); }
const again = () => { fresh(); drop(); };
{ const [sides, c] = picker((n, next) => become(n, next)); colour = c; become(sides, c); }

/* One step of the game. Flat-sided dice need more of a shove. */
const PUSH = { 4: 40, 6: 34, 8: 28, 10: 24, 12: 20, 20: 18 };
function step(dt) { landed();
  stick.set(0, 0, 0); for (const k of held) { stick.x += DIR[k][0]; stick.z += DIR[k][1]; } if (drag && drag.far > 9) stick.set(drag.dx / 70, 0, drag.dy / 70); if (stick.length() > 1) stick.normalize();
  const v = die.linvel(), m = die.mass();
  if (stick.lengthSq() > 0.01) { moved += dt; leap = null; const go = (Math.max(0, 1 - Math.hypot(v.x, v.z) / 14) + 0.1) * dt * m; die.applyTorqueImpulse({ x: stick.z * 68 * go, y: 0, z: -stick.x * 68 * go }, true); die.applyImpulse({ x: stick.x * PUSH[you.sides] * go, y: 0, z: stick.z * PUSH[you.sides] * go }, true); }
  world.timestep = dt; world.step();
  if (leap && (leap.t += dt) > leap.T * 0.7) { const p = die.translation(), near = Math.hypot(leap.x - p.x, leap.z - p.z); if (grounded()) { const a = die.linvel(), w = die.angvel(); const n = topSide(); die.setLinvel({ x: a.x * 0.3 + (leap.x - p.x) * 5, y: a.y, z: a.z * 0.3 + (leap.z - p.z) * 5 }, true); die.setAngvel({ x: w.x * 0.3 - n.z * 7, y: w.y * 0.3, z: w.z * 0.3 + n.x * 7 }, true); leap.held = (leap.held || 0) + dt; leap.calm = near < 0.25 && n.y > 0.985 ? (leap.calm || 0) + dt : 0; if (leap.calm > 0.12) leap = null; } if (leap?.t > leap?.T + 1.2) leap = null; } // held in place and turned onto its nearest side, or it would balance on an edge, then roll off
  const p = die.translation(); for (const l of loose) if (l.b.translation().y < -12) { l.b.setTranslation({ x: l.home[0], y: 3, z: l.home[1] }, true); l.b.setLinvel({ x: 0, y: 0, z: 0 }, true); }
  if (p.y < -10) { put(...START); drop(); toast(t('fell')); }
  if (throwing > 0) throwing = Math.max(0, throwing - dt) || -1;
  else if (throwing < 0) {
    const w = die.angvel(); quiet = Math.hypot(v.x, v.y, v.z) + Math.hypot(w.x, w.y, w.z) < 0.4 && grounded() ? quiet + dt : 0;
    if (quiet > 0.18) { throwing = 0; last10 = rolled(); const top = last10 === you.sides; if (!hushed) toast(top ? t('most', last10) : t('rolled', last10), here ? 1100 : 1700); if (top && !hushed) { wave(p.x, p.z, { speed: 30 }); sound.play('star', { gain: 0.9 }); } score(true); }
  }
}
const sync = () => { skin.position.copy(die.translation()); { const p = skin.position, g = ground(p.x, p.z), up = p.y - g - you.size * 0.8; contact.visible = Math.abs(p.x) < EDGE.x && p.z < EDGE.z; contact.position.set(p.x, g + (g > 0.05 ? 0.33 : 0.03), p.z); contact.material.opacity = Math.max(0, 1 - Math.max(0, up) / 2.2); } skin.quaternion.copy(die.rotation()); for (const l of loose) if (!l.b.isSleeping()) { l.o.position.copy(l.b.translation()); l.o.quaternion.copy(l.b.rotation()); const s = l.b.linvel(), n = Math.hypot(s.x, s.y, s.z); if (n - l.was > 2.5) sound.play('click', { v: 2, gain: 0.5, pan: pan(l.o.position.x), gap: 0.05 }); l.was = n; } };

/* Camera. In front of the PC; over the whole island; then down with the die as it starts to roll. */
const rig = {}; let arrived = false, close = 0, acc = 0, last = 0, frames = 0, d = 60, up = 0.37;
function size() {
  const w = innerWidth, h = innerHeight; tall = w / h < 0.8; narrow = w / h < 1.25; renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75)); renderer.setSize(w, h, false); cam.aspect = w / h; Object.assign(rig, pc.fit());
  const at = (x, z) => new V(x, 0, z), nav = w < 760 ? 70 : 78;
  rig.all = tall ? fit([at(-14, -11), at(13, -11), at(-14, 12), at(13, 12)], 1.02, { fov: 46, top: nav + 100, low: 70, side: 4 }) : narrow ? fit([at(-38, -12), at(25, -12), at(-38, 19.5), at(25, 19.5)], 1.0, { fov: 34, top: nav, low: 70, side: 6 }) : fit([at(-43, -12), at(43, -12), at(-43, 20), at(43, 20)], 0.96, { fov: 34, top: nav + 40, low: 34, side: 8 });
  rig.roll = { d: tall ? 37 : narrow ? 41 : 43, up: tall ? 1.02 : 0.9 }; document.body.classList.toggle('tall', tall); wide.visible = !tall; slim.visible = tall; place(); if (view === 'pc') aim(0);
}
addEventListener('resize', size); onLang(() => view === 'pc' && rig.front && place());
/** Lays the real button over the one on the glass, so the keyboard and screen readers can press it. */
function place() { const c = pc.button(), b = $('#start'); if (!c || view !== 'pc') return; cam.fov = rig.front.fov; cam.position.copy(rig.front.look).add(want.set(0, Math.sin(rig.front.up), Math.cos(rig.front.up)).multiplyScalar(rig.front.d)); cam.lookAt(rig.front.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const p = c.map((v) => { v.project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }), x = p.map((q) => q[0]), y = p.map((q) => q[1]); Object.assign(b.style, { left: Math.min(...x) + 'px', top: Math.min(...y) + 'px', width: Math.max(...x) - Math.min(...x) + 'px', height: Math.max(...y) - Math.min(...y) + 'px' }); }
function aim(dt) {
  const ease = (k) => (still || !dt ? 1 : 1 - Math.exp(-dt * k)), p = skin.position; let to;
  if (view === 'pc' && !test.on) { to = rig.front; want.copy(to.look); if (!still && !small && dt) want.x += mouseAim.x * 0.012; }
  else if (test.on) { to = rig.keys; want.copy(to.look); }
  else { const k = Math.min(1, moved / 1.6), e = k * k * (3 - 2 * k), a = rig.all, r = rig.roll; to = { d: mix(a.d, r.d, e), up: mix(a.up, r.up, e), fov: a.fov }; want.set(mix(a.look.x, p.x, e), mix(a.look.y, 0.8, e), mix(a.look.z, p.z - (tall ? 1 : 0.5), e)); if (here) { if (tall) want.z += 5.5; else want.x -= narrow ? 5 : 5.5; } }
  arrived = look.distanceTo(want) < 0.06 && Math.abs(d - to.d) < 0.1; look.lerp(want, ease(4.5)); d = mix(d, to.d, ease(3.6)); up = mix(up, to.up, ease(3.6)); if (cam.fov !== to.fov) { cam.fov = Math.abs(cam.fov - to.fov) < 0.05 ? to.fov : mix(cam.fov, to.fov, ease(3.6)); } cam.updateProjectionMatrix();
  cam.position.set(look.x, look.y + Math.sin(up) * d, look.z + Math.cos(up) * d); cam.lookAt(look); cam.updateMatrixWorld();
  if (view === 'table') { want.set(-6.4, 0, 14).project(cam); document.body.classList.toggle('away', test.on ? false : Math.abs(want.x) > 0.45 || Math.abs(want.y) > 0.86); }
}

/* On a phone the island doesn't fit, so a small one shows where you are. Tap it to jump. */
const map = $('#map'), mg = map.getContext('2d'), MX = (x) => (x + 37) * 4, MZ = (z) => (z + 13) * 4; let mapAt = 0; map.width = 296; map.height = 98;
function little() { mg.clearRect(0, 0, 296, 98); for (const k of keys) { mg.fillStyle = k.stop ? stops.find((s) => s.k === k).p.paint : '#' + (k.aim ? k.colour : k.blank).getHexString(); mg.fillRect(MX(k.x - k.hw) + 0.5, MZ(k.z - k.hd) + 0.5, k.hw * 8 - 1, k.hd * 8 - 1); } const p = skin.position; mg.fillStyle = colour[1]; mg.strokeStyle = '#fff3dc'; mg.lineWidth = 3; mg.beginPath(); mg.arc(MX(p.x), MZ(p.z), 7, 0, 7); mg.fill(); mg.stroke(); }
map.onclick = (e) => { const r = map.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 74 - 37, z = ((e.clientY - r.top) / r.height) * 24.5 - 13, s = [...stops].sort((a, b) => reach(a, x, z) - reach(b, x, z))[0]; if (reach(s, x, z) < 3) jump(...s.land); else jump(x, z); };

const eye = new V(), badge = $('#you'); // a tag that says which thing is you, until you roll
function tag() { eye.copy(skin.position); eye.y += you.size; eye.project(cam); badge.style.transform = `translate(${((eye.x + 1) / 2) * innerWidth}px, ${((1 - eye.y) / 2) * innerHeight}px) translate(-50%, -100%)`; }
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; move(dt); renderer.render(scene, cam); frames++;
}
function move(dt) {
  if (view === 'table') {
    acc += dt; for (; acc >= 1 / 60; acc -= 1 / 60) step(1 / 60); sync(); const p = skin.position, v = die.linvel();
    let near = null, d0 = 9; for (const s of stops) { const g = reach(s, p.x, p.z) - (s === here ? 1.1 : 0); if (g < Math.min(d0, 0.35)) { d0 = g; near = s; } } if (p.y > ground(p.x, p.z) + you.size + 1.6) near = here && reach(here, p.x, p.z) < 1.4 ? here : null; if (near !== here && moved > 0.2 && (!leap || leap.held > 0.1)) showCard(near);
    tickKeys(dt, p, you.size, Math.hypot(v.x, v.y, v.z), heard, still); if (moved > 0.5) document.body.classList.add('rolling'); if (frames % 10 === 0) score(); if (tall && (mapAt -= dt) < 0) { mapAt = 0.12; little(); } eye.copy(p);
  } else eye.copy(mouseAim);
  pc.tick(dt, eye, still); aim(dt); if (view === 'table' && moved < 0.5) tag();
}

/* Start: the click wakes the sound, the dice fall in front of the PC, and their splash opens onto the table */
let started = false, falling = null;
export const opening = (f) => { falling = f; };
function start() {
  if (started) return; started = true; sound.start(); pc.hot = false; pc.key('RETURN'); sound.play('click', { gain: 0.8 }); pc.cats.black.wake(6); pc.cats.black.stir(); document.body.classList.add('started');
  setTimeout(() => { for (const k of ['cuatro', 'marimba', 'bass', 'box']) sound.play(k, { v: 4, gain: 0.0001 }); }, 60); // makes the first notes ready
  if (still || !falling) { cut(); return; } falling();
}
/** What the falling dice tell us. */
export function told(what, n) { if (what === 'hit') { const boss = n === 4; sound.play(boss ? 'boom' : 'dice', { v: n, gain: boss ? 1 : 0.7, pan: [-0.7, 0.7, -0.3, 0.4, 0][n] }); sound.play(boss ? 'sun' : 'marimba', { v: 5 + n * 2, gain: boss ? 0.9 : 0.6, at: 0.07 }); pc.cats.black.stir(); } if (what === 'cover') cut(); }
function cut() { if (view === 'table') return; view = 'table'; document.body.classList.add('table'); pc.far(true); pc.show('score', '', ''); fresh(); drop(); cam.fov = rig.all.fov; look.copy(rig.all.look); d = rig.all.d; up = rig.all.up; aim(0); cv.style.cursor = ''; $('#start').hidden = true; }
/** Your die comes down on the island and sends a ring through the keys. */
function drop() { die.setTranslation({ x: START[0], y: 15, z: START[1] }, true); die.setLinvel({ x: 0, y: -7, z: 0 }, true); die.setAngvel({ x: 0.4, y: 6, z: -0.3 }, true); landing = 1; }
let landing = 0; const landed = () => { if (landing && die.translation().y < ground(...START) + you.size + 0.35) { landing = 0; wave(...START, { far: 11, speed: 26 }); wave(...START, { far: 3.6, speed: 16, coat: true }); sound.play('dice', { v: 2, gain: 0.8 }); } };
$('#start').onclick = start; $('#start').onfocus = () => { pc.hot = true; }; $('#start').onblur = () => { pc.hot = false; };
{ const b = $('#sound'), show = () => { b.lastChild.textContent = t(sound.on ? 'soundOn' : 'soundOff'); b.classList.toggle('mute', !sound.on); }; b.onclick = (e) => { sound.flip(); show(); sound.play('cuatro', { v: 7 }); if (e.detail) b.blur(); }; onLang(show); }


size(); fresh(); for (let i = 0; i < 60; i++) step(1 / 60); sync(); pc.show('hello'); place(); moved = 0; d = rig.front.d; look.copy(rig.front.look); up = rig.front.up; cam.fov = rig.front.fov; aim(0);
await renderer.compileAsync(scene, cam);
if (location.search.includes('test')) window.__t = { THREE, cam, renderer, scene, pc, keys, stops, places: stops.map((s) => s.p), die, loose, START, SIDES, COLOURS, makeDie, become, rolled, start, jump, toss, put, ground, reach, sound, KINDS, wave, test, count, fresh, colourIn, lang: () => lang, you: () => you, view: () => view, heard: () => heardN, here: () => here?.p.id, frames: () => frames, settled: () => arrived, throwing: () => throwing, leaping: () => !!leap, landing: () => landing, roll: () => { moved = Math.max(moved, 9); }, step: (n = 1) => { for (let i = 0; i < n; i++) move(1 / 60); }, MAT };
requestAnimationFrame(frame); document.body.dataset.ready = '1';
