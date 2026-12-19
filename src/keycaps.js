// What is on the disk: you are a die on a Puerto Rico made of keycaps. Roll, jump, throw, and paint the keys.
import { EDGE, PCZ, THREE, V, cam, fit, look, renderer, scene, shoot, small, still } from './stage.js';
import { MAT, RAPIER, land, world } from './sea.js';
import { makeDie } from './dice.js';
import { player } from './player.js';
import { body, of, onLang, t } from './lang.js';
import { picker } from './picker.js';
import { pc } from './pc.js';
import { paint, std, under } from './case.js';
import { blank, cap, count, ground, keys, poke, colourIn, reach, stops, tick as tickKeys, wave } from './island.js';
import { COLOURS, SIDES } from './solids.js';
import { sound } from './sounds.js';

const $ = (s) => document.querySelector(s), spin = () => (Math.random() - 0.5) * 2, mix = THREE.MathUtils.lerp;
let on = false, tall = false, narrow = false, test, meow, leave; // the last three come from main.js

/* You: whichever die is picked */
const START = [-2.2, -1.5]; // between Work and Projects
const me = player(world, { ground }), { die, skin, put, jump, toss, rolled } = me; land.add(skin);
const contact = under(3, 3, 1.5, 0.62, 0.42); contact.renderOrder = 3; contact.material.transparent = true; land.add(contact); // the dark spot where it touches
const loose = [];

/* A few spare caps out at sea, to knock about */
for (const [x, z, c] of [[-41, 14.5, '#efe3ca'], [-38.6, 16.4, '#6b4238'], [-40.5, -8, '#efe3ca'], [27, -10.5, '#6b4238'], [29.4, -9.2, '#efe3ca'], [33.6, 16, '#efe3ca'], [36.2, 13.6, '#6b4238'], [-8, -14.6, '#efe3ca'], [-5.6, -13.8, '#efe3ca'], [41, 3, '#efe3ca']]) {
  const o = new THREE.Mesh(cap(1.5, 1.5, { skirt: 1.05 }), std(c, { roughness: 0.46 })); o.castShadow = o.receiveShadow = true; land.add(o);
  const a = o.geometry.attributes.position, b = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, 1.07, z).setRotation(new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), spin() * 3)).setLinearDamping(0.5).setAngularDamping(0.8)), half = []; for (let i = 0; i < a.count; i += 2) half.push(a.getX(i), a.getY(i), a.getZ(i));
  world.createCollider(RAPIER.ColliderDesc.convexHull(new Float32Array(half)).setFriction(0.6).setRestitution(0.25).setMass(0.35), b); loose.push({ o, b, home: [x, z], was: 0 });
}
const tidy = () => { for (const l of loose) { l.b.setTranslation({ x: l.home[0], y: 1.2, z: l.home[1] }, true); l.b.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); l.b.setLinvel({ x: 0, y: 0, z: 0 }, true); l.b.setAngvel({ x: 0, y: 0, z: 0 }, true); } };

/* The name, printed on the sea */
const label = (x, z, w, h, draw, px = small ? 40 : 64) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#ffffff', { transparent: true, depthWrite: false, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); m.receiveShadow = true; land.add(m);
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
let toastT, last10 = 0;
let hush = 0; // the big message isn't replaced by a roll that ends a moment later
const toast = (text, ms = 1700, big = false) => { const now = performance.now(); if (!big && now < hush) return; if (big) hush = now + ms; const e = $('#toast'); e.textContent = text; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); };
me.listen(() => on, { leave: () => leave(), again: () => again() });
const cv = $('#c'), level = new THREE.Plane(new V(0, 1, 0), 0), spot = new V();
/** Where on the table the pointer is, taking the height of the keys into account. */
const point = (e) => { const ray = shoot(e); level.constant = 0; let p = ray.ray.intersectPlane(level, spot); for (let i = 0; p && i < 3; i++) { level.constant = -(ground(p.x, p.z) + 0.25 * (ground(p.x, p.z) > 0)); p = ray.ray.intersectPlane(level, spot); } return p && Math.abs(p.x) < EDGE.x && p.z < EDGE.z && p.z > PCZ + 9 ? p : null; };
cv.addEventListener('pointerdown', (e) => { if (on && !e.button) me.grab(e); });
cv.addEventListener('pointermove', (e) => { if (!on || me.pull(e)) return; const p = e.pointerType === 'mouse' && point(e), s = p && stops.find((q) => reach(q, p.x, p.z) === 0); cv.style.cursor = s ? 'pointer' : ''; });
cv.addEventListener('pointerup', (e) => {
  if (!on || !me.drop()) return; const h = pc.under(shoot(e)), p = point(e); if (h.cat) meow(h.cat); else if (h.keys || h.glass || h.pc) { if (h.keys || h.glass) test.open(); } else if (p) { const s = stops.find((q) => reach(q, p.x, p.z) === 0); if (s) jump(...s.land); else jump(p.x, p.z); } else toss();
});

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
let wetWas = -1; function score(force) { const n = count.wet; if (!on || (n === wetWas && !force)) return; wetWas = n; if (pc.page === 'score' || force) pc.show('score', last10 ? String(last10) : '', (last10 ? t('rolled', last10) + '\n' : '') + t('painted', n, count.all)); if (n === count.all && !score.done) { score.done = true; toast(t('all'), 2800, true); } }
onLang(() => { if (pc.page === 'score') score(true); });

/** A clean start: blank keys, the die in the middle of the island. */
const painted = new URLSearchParams(location.search).has('painted');
function fresh() { blank(painted); found.clear(); score.done = false; last10 = 0; me.moved = 0; showCard(null); tidy(); put(...START); document.body.classList.remove('rolling'); score(true); }
const again = () => { fresh(); drop(); };
me.become(...picker(me.become));

/* One step of the game */
function step(dt) {
  landed(); const done = me.step(dt), p = die.translation();
  for (const l of loose) if (l.b.translation().y < -12) { l.b.setTranslation({ x: l.home[0], y: 3, z: l.home[1] }, true); l.b.setLinvel({ x: 0, y: 0, z: 0 }, true); }
  if (p.y < -10) { put(...START); drop(); toast(t('fell')); }
  if (done) { last10 = rolled(); const top = last10 === me.you.sides; if (!me.hushed) toast(top ? t('most', last10) : t('rolled', last10), here ? 1100 : 1700); if (top && !me.hushed) { wave(p.x, p.z, { speed: 30 }); sound.play('star', { gain: 0.9 }); } score(true); }
}
const sync = () => { me.sync(); { const p = skin.position, g = ground(p.x, p.z), up = p.y - g - me.size * 0.8; contact.visible = Math.abs(p.x) < EDGE.x && p.z < EDGE.z; contact.position.set(p.x, g + (g > 0.05 ? 0.33 : 0.03), p.z); contact.material.opacity = Math.max(0, 1 - Math.max(0, up) / 2.2); } for (const l of loose) if (!l.b.isSleeping()) { l.o.position.copy(l.b.translation()); l.o.quaternion.copy(l.b.rotation()); const s = l.b.linvel(), n = Math.hypot(s.x, s.y, s.z); if (n - l.was > 2.5) sound.play('click', { v: 2, gain: 0.5, pan: pan(l.o.position.x), gap: 0.05 }); l.was = n; } };

/* On a phone the island doesn't fit, so a small one shows where you are. Tap it to jump. */
const map = $('#map'), mg = map.getContext('2d'), MX = (x) => (x + 37) * 4, MZ = (z) => (z + 13) * 4; let mapAt = 0; map.width = 296; map.height = 98;
function little() { mg.clearRect(0, 0, 296, 98); for (const k of keys) { mg.fillStyle = k.stop ? stops.find((s) => s.k === k).p.paint : '#' + (k.aim ? k.colour : k.blank).getHexString(); mg.fillRect(MX(k.x - k.hw) + 0.5, MZ(k.z - k.hd) + 0.5, k.hw * 8 - 1, k.hd * 8 - 1); } const p = skin.position; mg.fillStyle = me.colour[1]; mg.strokeStyle = '#fff3dc'; mg.lineWidth = 3; mg.beginPath(); mg.arc(MX(p.x), MZ(p.z), 7, 0, 7); mg.fill(); mg.stroke(); }
map.onclick = (e) => { const r = map.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 74 - 37, z = ((e.clientY - r.top) / r.height) * 24.5 - 13, s = [...stops].sort((a, b) => reach(a, x, z) - reach(b, x, z))[0]; if (reach(s, x, z) < 3) jump(...s.land); else jump(x, z); };

const tip = new V(), badge = $('#you'); // a tag that says which thing is you, until you roll
function tag() { tip.copy(skin.position); tip.y += me.size; tip.project(cam); badge.style.transform = `translate(${((tip.x + 1) / 2) * innerWidth}px, ${((1 - tip.y) / 2) * innerHeight}px) translate(-50%, -100%)`; }

/* The camera: over the whole island, then down with the die as it starts to roll */
const view = { look: new V() }, rig = {};
function size() {
  const w = innerWidth, h = innerHeight, at = (x, z) => new V(x, 0, z), nav = w < 760 ? 70 : 78; tall = w / h < 0.8; narrow = w / h < 1.25;
  rig.all = tall ? fit([at(-14, -11), at(13, -11), at(-14, 12), at(13, 12)], 1.02, { fov: 46, top: nav + 100, low: 70, side: 4 }) : narrow ? fit([at(-38, -12), at(25, -12), at(-38, 19.5), at(25, 19.5)], 1.0, { fov: 34, top: nav, low: 70, side: 6 }) : fit([at(-43, -12), at(43, -12), at(-43, 20), at(43, 20)], 0.96, { fov: 34, top: nav + 40, low: 34, side: 8 });
  rig.roll = { d: tall ? 37 : narrow ? 41 : 43, up: tall ? 1.02 : 0.9 }; document.body.classList.toggle('tall', tall); wide.visible = !tall; slim.visible = tall;
}
/** Where the camera should be now. */
function shot() {
  const p = skin.position, k = Math.min(1, me.moved / 1.6), e = k * k * (3 - 2 * k), a = rig.all, r = rig.roll;
  view.d = mix(a.d, r.d, e); view.up = mix(a.up, r.up, e); view.fov = a.fov; view.look.set(mix(a.look.x, p.x, e), mix(a.look.y, 0.8, e), mix(a.look.z, p.z - (tall ? 1 : 0.5), e));
  if (here) { if (tall) view.look.z += 5.5; else view.look.x -= narrow ? 5 : 5.5; } return view;
}
let acc = 0, ticks = 0;
function move(dt) {
  acc += dt; for (; acc >= 1 / 60; acc -= 1 / 60) step(1 / 60); sync(); const p = skin.position, v = die.linvel();
  const q = me.leap ?? p; // a jump opens the card it was aimed at, even when the key next door is a hair away
  let near = null, d0 = 9; for (const s of stops) { const g = reach(s, q.x, q.z) - (s === here && !me.leap ? 1.1 : 0); if (g < Math.min(d0, 0.35)) { d0 = g; near = s; } } if (p.y > ground(p.x, p.z) + me.size + 1.6) near = here && reach(here, p.x, p.z) < 1.4 ? here : null; if (near !== here && me.moved > 0.2 && (!me.leap || me.leap.held > 0.1)) showCard(near);
  tickKeys(dt, p, me.size, Math.hypot(v.x, v.y, v.z), heard, still); if (me.moved > 0.5) document.body.classList.add('rolling'); if (ticks++ % 10 === 0) score(); if (tall && (mapAt -= dt) < 0) { mapAt = 0.12; little(); }
}

/* Opening and closing */
let known = false, landing = 0;
/** Your die comes down on the island and sends a ring through the keys. */
function drop() { die.setTranslation({ x: START[0], y: 15, z: START[1] }, true); die.setLinvel({ x: 0, y: -7, z: 0 }, true); die.setAngvel({ x: 0.4, y: 6, z: -0.3 }, true); landing = 1; }
function landed() { if (landing && die.translation().y < ground(...START) + me.size + 0.35) { landing = 0; wave(...START, { far: 11, speed: 26 }); wave(...START, { far: 3.6, speed: 16, coat: true }); sound.play('dice', { v: 2, gain: 0.8 }); } }
const game = {
  land, size, shot, move, get eye() { return skin.position; },
  /** The first time, every key is blank. After that, the paint stays until R. */
  enter() { on = true; land.visible = true; size(); pc.show('score', '', ''); if (known) { showCard(null); me.moved = 0; put(...START); document.body.classList.remove('rolling'); score(true); } else fresh(); known = true; drop(); sync(); },
  leave() { on = false; me.halt(); showCard(null); $('#toast').classList.remove('on'); document.body.classList.remove('rolling', 'away'); },
  /** After the camera has moved: the tag on the die, and the name in the corner when the one on the sea is out of view. */
  after() { if (me.moved < 0.5) tag(); tip.set(-6.4, 0, 14).project(cam); document.body.classList.toggle('away', !test.on && (Math.abs(tip.x) > 0.45 || Math.abs(tip.y) > 0.86)); },
  halt: me.halt, score: () => score(true),
};
/** Runs once, when the disk is first read. */
export async function ready(from) {
  ({ test, meow, leave } = from); write(); size(); fresh(); for (let i = 0; i < 60; i++) step(1 / 60); sync(); me.moved = 0; await renderer.compileAsync(land, cam, scene);
  if (window.__t) Object.assign(window.__t, { keys, stops, places: stops.map((s) => s.p), die, loose, START, SIDES, COLOURS, makeDie, become: me.become, rolled, jump, toss, put, ground, reach, wave, count, fresh, colourIn, MAT, you: () => me.you, heard: () => heardN, here: () => here?.p.id, throwing: () => me.throwing, leaping: () => !!me.leap, landing: () => landing, roll: () => { me.moved = Math.max(me.moved, 9); } });
  return game;
}
