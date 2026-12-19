// A keycap painter's desk, and you are a die. Roll round it, paint it, and bump into the work.
import { RAPIER, THREE, cam, home, live, put, renderer, scene, world } from './stage.js';
import { makeDie } from './dice.js';
import { body, of, onLang, setLang, t } from './lang.js';
import { picker } from './picker.js';
import { typingTest } from './typing.js';
import { bloom, dab, flood, prime, spread, stroke, wet } from './paint.js';
import { board, forget, found, school, signs, tongues, typing, wait } from './desk.js';
import { places } from './places.js';
import { COLOURS, SIDES } from './solids.js';

const { Vector3: V } = THREE, $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* You: whichever die is picked */
const START = [8.9, 0.6];
const spin = () => (Math.random() - 0.5) * 2;
let colour = COLOURS[0], load, you = makeDie(20, colour);
const die = put('you', START[0], 1.4, START[1], { object: you.look, kind: 'loose', hull: you.hull, mass: 1.6, bare: true });
die.body.setLinearDamping(0.35);
die.body.setAngularDamping(0.9);
die.body.enableCcd(true);
const skin = die.o.children[0]; // holds whatever the die looks like
/** Turns you into another die on the spot, with a little hop. */
function become(sides, next) {
  const same = sides === you.sides;
  if (next !== colour) load = next[1];
  colour = next;
  you = makeDie(sides, colour);
  skin.clear();
  skin.add(...you.look.children);
  if (same) return;
  world.removeCollider(die.body.collider(0), true);
  world.createCollider(RAPIER.ColliderDesc.convexHull(you.hull).setFriction(0.7).setRestitution(0.15).setMass(1.6), die.body);
  const p = die.body.translation();
  die.body.setTranslation({ x: p.x, y: p.y + 0.8, z: p.z }, true);
  die.body.setLinvel({ x: 0, y: 5, z: 0 }, true);
  die.body.setAngvel({ x: spin() * 6, y: spin() * 4, z: spin() * 6 }, true);
}
const rolled = () => you.read(new THREE.Quaternion().copy(die.body.rotation()));

/* Controls */
const keys = new Set(), stick = new V();
let throwing = 0, quiet = 0, moved = 0, toastT, drag = null, loud = 0, line = '', lineT = 0;
const show = (text, ms) => { const e = $('#toast'); e.textContent = text; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); };
const toast = (text, ms = 1700) => { loud = performance.now() + ms; show(text, ms); };
const grounded = () => !!world.castRay(new RAPIER.Ray(die.body.translation(), { x: 0, y: -1, z: 0 }), you.size + 0.25, true, undefined, undefined, undefined, die.body);
function toss() {
  if (!grounded()) return;
  die.body.applyImpulse({ x: stick.x * 4 + spin() * 2, y: 17, z: stick.z * 4 + spin() * 2 }, true);
  die.body.applyTorqueImpulse({ x: spin() * 5, y: spin() * 3, z: spin() * 5 }, true);
  throwing = 0.35; quiet = 0; moved += 1;
}
const DIR = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', (e) => {
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Space' && e.target.closest?.('a, button')) return;
  if (DIR[e.code]) { keys.add(e.code); e.preventDefault(); }
  if (e.code === 'Space') { if (!e.repeat) toss(); e.preventDefault(); }
  if (e.code === 'KeyR') { live.forEach(home); forget(); showCard(null); typed.clear(); fresh(); }
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
const cv = $('#c');
cv.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0, dx: 0, dy: 0 }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', (e) => { if (!drag) { const on = onBoard(e); cv.style.cursor = on ? 'pointer' : ''; cv.title = on ? t('right') : ''; return; } drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(drag.dx, drag.dy)); });
cv.addEventListener('pointerup', () => { if (drag && drag.far < 9 && performance.now() - drag.t < 350) toss(); drag = null; });
cv.addEventListener('pointercancel', () => { drag = null; });

/* Right-click the keyboard (or hold a finger on it) for the typing test. The die steps aside if it is on the keys. */
const ray = new THREE.Raycaster(), level = new THREE.Plane(new V(0, 1, 0), -0.6), spot = new V();
const onBoard = (e) => { ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), cam); return !!ray.ray.intersectPlane(level, spot) && board.on(spot); };
const test = typingTest(board, () => {
  keys.clear(); drag = null;
  const p = die.body.translation();
  if (Math.hypot(Math.max(0, Math.abs(p.x - board.x) - 4.8), Math.max(0, Math.abs(p.z - board.z) - 1.8)) < you.size + 0.6) { die.body.setTranslation({ x: board.x - 0.6, y: 1.6, z: board.z - 3.8 }, true); die.body.setLinvel({ x: 0, y: 0, z: 0 }, true); die.body.setAngvel({ x: 0, y: 2, z: 0 }, true); }
});
cv.addEventListener('contextmenu', (e) => { drag = null; if (onBoard(e)) { e.preventDefault(); test.open(); } });

/* Cards */
let here = null;
const card = $('#card');
function showCard(p) {
  here = p;
  card.hidden = !p;
  if (!p) return;
  const first = found(p.id);
  if (first) bloom(...p.at, p.r + 0.9, { col: p.paint, now: still });
  if (first === 'all') { bloom(...p.at, 64, { now: still }); toast(t('all'), 2600); rain(); }
  load = p.paint; // the die picks up the colour of each place
  card.style.setProperty('--paint', p.paint);
  if (p.id === 'education') jump(school.cap, 8);
  if (first && p.id === 'hobbies') bloom(board.x, board.z, 6.6, { now: still }); // all the way to the corners
  if (first && p.id === 'projects') bloom(p.at[0], typing.keys[1].home.p.z, 4, { now: still });
  write();
  card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
}

function write() {
  if (!here) return;
  card.querySelector('h2').textContent = of(here, 'title');
  card.querySelector('.words').innerHTML = body(here);
  if (here.id !== 'hobbies') return;
  const go = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: t('test') });
  go.onclick = (e) => { if (e.detail) go.blur(); test.open(); }; // after a click, Space throws the die again
  card.querySelector('.words').append(go);
}
onLang(write);

/* What rolling does: it paints, types and changes the language. ?painted opens with everything already painted. */
const painted = new URLSearchParams(location.search).has('painted'), typed = new Set(), dabbed = new V(99, 0, 0);
const jump = (it, v) => it.body.applyImpulse({ x: 0, y: v * it.body.mass(), z: 0 }, true);
/** A clean start: one line of paint under the name, with the die at the end of it. */
function fresh() {
  if (painted) flood(); else prime();
  load = colour[1];
  const at = (i) => [-8.4 + (i / 18) * (START[0] + 8.4), START[1] - 0.25 + Math.sin(i * 0.33) * 0.16 + i * 0.014];
  for (let i = 0; i < 18; i++) stroke(...at(i), ...at(i + 1), load, 0.5 + 0.02 * i);
  dabbed.set(START[0], 1, START[1]);
  if (painted) for (const p of places) bloom(...p.at, p.r + 0.9, { col: p.paint, now: true });
}
{ const [sides, c] = picker((n, next) => { become(n, next); if (moved < 0.2) fresh(); }); colour = c; become(sides, c); home(die); }
fresh();
const over = (p, x, z, r) => p.y < 2.2 && p.y > -0.6 && Math.hypot(p.x - x, p.z - z) < r;
function touch(p, dt) {
  if (p.y < 2.2 && p.y > -0.6 && Math.hypot(dabbed.x - p.x, dabbed.z - p.z) > 0.1) {
    dab(p.x, p.z);
    if (p.y < you.size + 0.35 && Math.hypot(dabbed.x - p.x, dabbed.z - p.z) < 1.5) stroke(dabbed.x, dabbed.z, p.x, p.z, load);
    dabbed.copy(p);
  }
  spread(dt);
  for (const s of tongues) if (over(p, s.x, s.z, 1.25) && setLang(s.l)) toast(t('name'));
  typing.keys.forEach((k, i) => { if (over(p, k.o.position.x, k.o.position.z, 1.35)) typed.add(i); });
  const hit = board.press(p, you.size, dt); // the keyboard shows what you typed, unless something bigger is being said
  if ((lineT -= dt) < 0) line = '';
  if (hit) { line = (line + hit).slice(-10); lineT = 1.1; if (performance.now() > loud && line.trim()) show(line, 1100); }
  if (typed.size === typing.keys.length) {
    typed.clear(); toast(t('miau'));
    for (const c of typing.cats) jump(c, 7.5);
  }
}

/* One step of the game. Flat-sided dice need more of a shove. */
const PUSH = { 4: 40, 6: 34, 8: 28, 10: 24, 12: 20, 20: 18 };
let late = 0, minutes = 12;
const down = (it) => { const q = it.body.rotation(); return 1 - 2 * (q.x * q.x + q.z * q.z) < 0.35; };
function step(dt) {
  stick.set(0, 0, 0);
  for (const k of keys) { stick.x += DIR[k][0]; stick.z += DIR[k][1]; }
  if (drag && drag.far > 9) stick.set(drag.dx / 70, 0, drag.dy / 70);
  if (stick.length() > 1) stick.normalize();
  const v = die.body.linvel(), m = die.body.mass();
  if (stick.lengthSq() > 0.01) {
    moved += dt;
    const go = (Math.max(0, 1 - Math.hypot(v.x, v.z) / 13) + 0.1) * dt * m;
    die.body.applyTorqueImpulse({ x: stick.z * 42 * go, y: 0, z: -stick.x * 42 * go }, true);
    die.body.applyImpulse({ x: stick.x * PUSH[you.sides] * go, y: 0, z: stick.z * PUSH[you.sides] * go }, true);
  }
  world.timestep = dt;
  world.step();

  for (const it of live) if (it !== die && it.body.translation().y < -14) home(it);
  if (die.body.translation().y < -12) { home(die); throwing = 0; toast(t('fell')); }
  if (throwing > 0) throwing = Math.max(0, throwing - dt) || -1;
  else if (throwing < 0) {
    const w = die.body.angvel();
    quiet = Math.hypot(v.x, v.y, v.z) + Math.hypot(w.x, w.y, w.z) < 0.35 && grounded() ? quiet + dt : 0;
    if (quiet > 0.2) { throwing = 0; const n = rolled(); const top = n === you.sides; toast(top ? t(n === 20 ? 'natural' : 'most', n) : n === 1 && you.sides === 20 ? t('worst') : t('rolled', n)); if (top) rain(); }
  }
  // Tip the hourglass and the wait gets shorter.
  if (late > 0) { late -= dt; if (late <= 0) home(wait.glass); }
  else if (down(wait.glass)) { late = 3; minutes = minutes > 3 ? minutes - 3 : 12; toast(t('bus', minutes)); }
}
const coins = [];
const rain = () => {
  if (coins.length) return coins.forEach((c) => { Object.assign(c.home.p, { x: die.o.position.x + spin() * 4, z: die.o.position.z + spin() * 4 }); home(c); });
  for (let i = 0; i < 18; i++) coins.push(put('coin_gold', die.o.position.x + spin() * 4, 9 + Math.random() * 6, die.o.position.z + spin() * 4, { s: 0.8, kind: 'loose', mass: 0.08, rx: Math.random() * 3, bare: true }));
};
const sync = (all) => { for (const it of live) if (all || it === die || !it.body.isSleeping()) { it.o.position.copy(it.body.translation()); it.o.quaternion.copy(it.body.rotation()); } };

/* Camera: opens looking down on the whole mat, then comes in to the die as it starts to roll */
const look = new V(0.3, 0, -0.6), want = new V();
let arrived = false, tall = 1, close = 0, acc = 0, last = 0, frames = 0;
function size() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  cam.aspect = w / h; cam.fov = w < h ? 46 : 34; tall = w < h ? 1.42 : 1;
  for (const k in signs) for (const m of signs[k]) m.visible = (k === 'tall') === w < h;
  cam.updateProjectionMatrix();
}
addEventListener('resize', size);
size();
function aim(dt) {
  const p = die.o.position, k = Math.min(1, moved / 2.2), e = k * k * (3 - 2 * k), mix = THREE.MathUtils.lerp;
  want.set(mix(0.3, p.x * 0.96, e), mix(0, 0.4, e), mix(tall > 1 ? 1.5 : -0.6, p.z * 0.95 - 0.4, e));
  if (test.on) want.set(board.x, 0.4, board.z - (tall > 1 ? 4 : 3.1)); // the keyboard, under the pop-up
  else if (here) { if (tall > 1) want.z += 4.5; else want.x -= 3.4; } // make room for the card
  arrived = look.distanceTo(want) < 0.05;
  look.lerp(want, still || !dt ? 1 : 1 - Math.exp(-dt * 4.5));
  close = mix(close, test.on ? 1 : 0, still ? 1 : 1 - Math.exp(-dt * 4.5));
  const far = mix(mix(36.5, 25, e) * tall, tall > 1 ? 29 : 18, close), up = mix(mix(1, 0.88, e), 1, close);
  cam.position.set(look.x, look.y + Math.sin(up) * far, look.z + Math.cos(up) * far);
  cam.lookAt(look);
  cam.updateMatrixWorld();
  want.set(-1, 0, -4.6).project(cam);
  document.body.classList.toggle('away', want.y > 1 - (2 * 60) / innerHeight || Math.abs(want.x) > 0.75);
}
function frame(ms) {
  const dt = Math.min(0.05, (ms - last) / 1000 || 0);
  last = ms; acc += dt;
  for (; acc >= 1 / 60; acc -= 1 / 60) step(1 / 60);
  sync();
  const p = die.o.position;
  let near = null, d0 = 9;
  for (const q of places) { const d = Math.hypot(p.x - q.at[0], p.z - q.at[1]) - q.r; if (d < Math.min(d0, 2.1) && p.y > -0.6) { d0 = d; near = q; } }
  if (near !== here && moved > 0.2) showCard(near);
  touch(p, dt);
  if (moved > 0.5) document.body.classList.add('rolling');
  aim(dt);
  renderer.render(scene, cam);
  frames++;
  requestAnimationFrame(frame);
}
/** The opening ends with your die dropping onto the desk. */
export function drop() {
  if (moved) return;
  die.body.setTranslation({ x: START[0], y: 11, z: START[1] }, true);
  die.body.setLinvel({ x: 0, y: -4, z: 0 }, true);
  die.body.setAngvel({ x: 0.3, y: 6, z: -0.3 }, true);
}
for (let i = 0; i < 90; i++) step(1 / 60);
sync(true);
// For scripts/play.mjs only.
if (location.search.includes('test')) window.__t = { roll: () => { moved = Math.max(moved, 9); }, wet, wait, school, places, START, typing, tongues, board, test, rolled, rain, become, SIDES, COLOURS, makeDie, you: () => you, settled: () => arrived, die, live, home, scene, cam, renderer, THREE, step, sync, frames: () => frames, throwing: () => throwing, goto: (x, z) => { home(die); die.body.setTranslation({ x, y: 2, z }, true); moved = 9; } };
// Get the graphics card ready a little at a time, so the opening keeps moving: materials first, then pictures, then one hidden frame.
const breath = () => new Promise((go) => setTimeout(go, 8));
await renderer.compileAsync(scene, cam);
{ const maps = new Set(); let sent = 0;
  scene.traverse((m) => { for (const x of [m.material].flat()) for (const k of ['map', 'emissiveMap']) if (x?.[k]) maps.add(x[k]); });
  for (const m of maps) { renderer.initTexture(m); sent += m.image.width * m.image.height; if (sent > 6e5) { sent = 0; await breath(); } } }
requestAnimationFrame(frame);
document.body.dataset.ready = '1';
