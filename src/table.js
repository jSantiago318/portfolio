// The table: you are a die on a desk mat, with his work set out round you. Roll to a section, or click it, and its card opens.
import { THREE, V, cam, fit, look, renderer, scene as front, shoot, small, still } from './stage.js';
import { MAT, home, lamp, live, room, tone, world } from './room.js';
import { bloom, dab, flood, prime, spread, wet } from './coat.js';
import { SPOTS, forget, found, grow, typing } from './things.js';
import { body, of, onLang, t } from './lang.js';
import { COLOURS, SIDES } from './solids.js';
import { picker } from './picker.js';
import { places } from './places.js';
import { player } from './player.js';
import { sound } from './sounds.js';

const $ = (s) => document.querySelector(s), mix = THREE.MathUtils.lerp, START = [0, 2.7]; // just under his name
const far2 = (p, [x, z]) => Math.hypot(p.x - x, p.z - z), pan = (x) => Math.max(-0.8, Math.min(0.8, (x - look.x) / 16));
let on = false, test, meow, leave; // the last three come from main.js

/* You. The dice are smaller here than on the island, and slower. */
const me = player(world, { k: 0.64, push: 0.9, twist: 38, top: 9.5, whirl: 5, arc: (far) => Math.min(1.15, 0.8 + far * 0.02) }), { die, skin } = me; room.add(skin);
const hint = () => { $('#how b').textContent = t('me', t('colours')[COLOURS.indexOf(me.colour)]); };
const become = (sides, colour) => { me.become(sides, colour); hint(); };
become(...picker(become)); onLang(hint);

let toastT, told = 0;
const toast = (text, ms = 1700, big = false) => { const now = performance.now(); if (!big && now < told) return; if (big) told = now + ms; const e = $('#toast'); e.textContent = text; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); };

/* Controls. A click on a section, on its card or on anything in it, jumps there. */
me.listen(() => on, { leave: () => leave(), again: () => { fresh(); fall(); } });
const cv = $('#c'), part = (o) => { while (o && !o.userData.part) o = o.parent; return o?.userData.part; };
const point = (e) => { const h = shoot(e).intersectObjects(room.children.filter((o) => o !== skin), true)[0]; return h && { x: h.point.x, z: h.point.z, id: part(h.object) }; };
cv.addEventListener('pointerdown', (e) => { if (on && !e.button) me.grab(e); });
cv.addEventListener('pointermove', (e) => { if (!on || me.pull(e)) return; cv.style.cursor = e.pointerType === 'mouse' && point(e)?.id ? 'pointer' : ''; });
cv.addEventListener('pointerup', (e) => { if (!on || !me.drop()) return; const p = point(e); if (!p) me.toss(); else if (p.id) me.jump(...SPOTS[p.id].land); else me.jump(p.x, p.z); });
cv.addEventListener('contextmenu', (e) => { if (on && point(e)?.id === 'hobbies') { e.preventDefault(); sound.start(); test.open(); } }); // the small keyboard is for typing on

/* Cards */
let here = null; const card = $('#card');
function showCard(p) {
  here = p; card.hidden = !p; if (!p) return; const { at, also, land } = SPOTS[p.id], first = found(p.id);
  if (first) { bloom(...at, 3.7, still); if (also) bloom(...also, still); [0, 2, 4].forEach((n, i) => sound.play('box', { v: 5 + n, pan: pan(at[0]), gain: 0.32, at: 0.05 + i * 0.08 })); }
  if (first === 'all') { bloom(...at, 30, still); toast(t('done'), 3200, true); }
  card.classList.toggle('right', land[0] < -3); write(); card.style.animation = 'none'; void card.offsetWidth; card.style.animation = ''; // on the right when its section is on the left
}
function write() {
  if (!here) return; const own = of(here, 'table'); card.querySelector('h2').textContent = of(here, 'title'); card.querySelector('.words').innerHTML = body(own ? { ...here, text: own, es: {} } : here); if (here.id !== 'hobbies') return;
  const go = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: t('test') }); go.onclick = (e) => { if (e.detail) go.blur(); test.open(); }; card.querySelector('.words').append(go);
}
onLang(write);
/** Which section the die is at, if any. */
function near(p) { let best = null, d0 = 1; if (p.y > me.size + 1.8) return here; for (const q of places) { const s = SPOTS[q.id], d = Math.min(far2(p, s.at) / 3.1, far2(p, s.sign) / 2.4, far2(p, s.land) / 1.3); if (d < d0) { d0 = d; best = q; } } return best; }

/* What rolling does: it brings the colour back, and the four loose keys call the cats. ?painted starts with all the colour. */
const painted = new URLSearchParams(location.search).has('painted'), pressed = new Set(), dabbed = new V(99, 0, 0), over = (p, q, r) => p.y < 2.2 && p.y > -0.6 && Math.hypot(p.x - q.x, p.z - q.z) < r;
function touch(p) {
  if (p.y < me.size + 0.8 && p.y > -0.6 && dabbed.distanceTo(p) > 0.08) { dab(p.x, p.z, 1.15); dabbed.copy(p); }
  typing.keys.forEach((k, i) => { if (over(p, k.o.position, 1.25) && !pressed.has(i)) { pressed.add(i); sound.play('click', { v: i, gain: 0.4, pan: pan(p.x) }); } });
  if (pressed.size === typing.keys.length) { pressed.clear(); toast(t('miau')); meow('orange'); for (const c of typing.cats) c.body.applyImpulse({ x: 0, y: 7.5 * c.body.mass(), z: 0 }, true); }
}

/** A clean start: everything back in its place, and its colour gone. */
function fresh() { live.forEach(home); forget(); pressed.clear(); showCard(null); if (painted) flood(); else prime(); me.put(...START); me.moved = 0; document.body.classList.remove('rolling'); }
let landing = false, speed = 0;
/** Your die comes down on the mat. */
function fall() { die.setTranslation({ x: START[0], y: 13, z: START[1] }, true); die.setLinvel({ x: 0, y: -7, z: 0 }, true); die.setAngvel({ x: 0.4, y: 6, z: -0.3 }, true); landing = true; speed = 0; }
function step(dt) {
  const rest = me.step(dt), p = die.translation(), v = die.linvel(), n = Math.hypot(v.x, v.y, v.z), hit = speed - n; speed = n;
  if (hit > 2.5) sound.play('dice', { v: 2, gain: Math.min(0.8, hit / 14), pan: pan(p.x), gap: 0.09 }); if (landing && p.y < me.size + 0.4) landing = false;
  for (const it of live) { if (it.body.isSleeping()) continue; const s = it.body.linvel(), k = Math.hypot(s.x, s.y, s.z); if (k - it.was > 2.5) sound.play('click', { v: 2, gain: 0.35, pan: pan(it.home.p.x), gap: 0.07 }); it.was = k; if (it.body.translation().y < -14) home(it); }
  if (p.y < -12) { me.put(...START); fall(); toast(t('fell')); }
  if (rest && !me.hushed) { const k = me.rolled(); toast(t(k === me.you.sides ? 'most' : 'rolled', k), here ? 1100 : 1700); }
}
const sync = (all) => { me.sync(); for (const it of live) if (all || !it.body.isSleeping()) { it.o.position.copy(it.body.translation()); it.o.quaternion.copy(it.body.rotation()); } };

/* The camera: over the whole mat, then down with the die as it starts to roll */
const view = { look: new V() }, rig = {}, at = (x, y, z) => new V(x, y, z);
function size() {
  const w = innerWidth, h = innerHeight, tall = w / h < 0.8, fov = w < h ? 46 : 34, [W, D] = MAT, { at: [x, z] } = SPOTS.hobbies;
  rig.all = fit([at(-W, 0, D), at(W, 0, D), at(-W, 0, -D), at(W, 0, -D), at(7, 3.1, -8), at(13.2, 3.1, -8)], tall ? 1.14 : 0.86, { fov, top: h < 480 ? 76 : w < 761 ? 132 : 72, low: h < 480 ? 46 : w < 1260 ? 92 : 28, side: 6 }); grow(tall ? 1.5 : 1); rig.drop = tall ? 4 : 0; // on an upright phone the card takes the lower half, so the die stays in the upper one
  rig.near = tall ? 34 : w / h < 1.25 ? 28 : 24; rig.keys = fit([at(x - 3.3, 0.6, z - 1.2), at(x + 3.3, 0.6, z - 1.2), at(x - 3.3, 0.4, z + 1.3), at(x + 3.3, 0.4, z + 1.3)], 0.95, { fov, top: Math.min(h * 0.62, w < 761 ? 400 : 440), low: 30, side: 20 });
  room.fog.near = Math.max(58, rig.all.d * 1.55); room.fog.far = Math.max(120, rig.all.d * 3.2);
}
/** Where the camera should be now. */
function shot() {
  if (test.on) return rig.keys; const p = skin.position, k = Math.min(1, me.moved / 2.2), e = k * k * (3 - 2 * k), a = rig.all;
  view.d = mix(a.d, rig.near, e); view.up = mix(a.up, 0.76, e); view.fov = a.fov; view.look.set(mix(a.look.x, p.x * 0.82, e), mix(a.look.y, 0.4, e), mix(a.look.z, p.z * 0.86 - 0.8 + rig.drop, e)); return view;
}
let acc = 0; const tip = new V(), low = {};
function move(dt) {
  acc += dt; for (; acc >= 1 / 60; acc -= 1 / 60) step(1 / 60); sync(); const p = skin.position, leap = me.leap;
  if (leap ? leap.held > 0.1 : me.moved > 0.2) { const q = near(leap ? { x: leap.x, y: 0, z: leap.z } : p); if (q !== here) showCard(q); }
  touch(p); spread(dt); if (me.moved > 0.5) document.body.classList.add('rolling');
  for (const c in typing.caps) { const down = low[c] || 0, y = 0.5 - 0.13 * Math.min(1, down * 5); typing.caps[c].position.y += (y - typing.caps[c].position.y) * Math.min(1, dt * 30); if (down) low[c] = Math.max(0, down - dt); }
}

const game = {
  room, tone, size, shot, move, get eye() { return skin.position; },
  /** The first time, the colour is gone. After that it stays until R. */
  enter() { on = true; size(); live.forEach(home); showCard(null); me.put(...START); me.moved = 0; fall(); sync(true); },
  leave() { on = false; me.halt(); showCard(null); $('#toast').classList.remove('on'); document.body.classList.remove('rolling', 'away'); },
  /** After the camera has moved: the light follows the view, and the name in the corner takes over when the one on the mat is out of view. */
  after() { lamp.target.position.copy(look); lamp.position.set(look.x - 17, 30, look.z + 9); tip.set(0, 0, -1.6).project(cam); document.body.classList.toggle('away', !test.on && (Math.abs(tip.x) > 0.6 || tip.y > 0.72 || tip.y < -0.95)); },
  halt: me.halt, score() {},
  /** The typing test, on the small keyboard. */
  tap(c) { const k = c.toUpperCase(); low[k] = 0.16; sound.play('click', { v: k.charCodeAt(0) % 4, gain: 0.4 }); },
  wave() { Object.keys(typing.caps).forEach((c, i) => setTimeout(() => { low[c] = 0.2; }, 26 * (i % 9) + 40 * ((i / 9) | 0))); },
};
/** Runs once, behind the falling dice. Draws the table one time out of sight, so the first real picture isn't slow. */
export async function ready(from) {
  ({ test, meow, leave } = from); size(); fresh(); for (let i = 0; i < 150; i++) step(1 / 60); for (const it of live) it.home = { p: { ...it.body.translation() }, q: { ...it.body.rotation() } }; // each thing belongs where it came to rest
  sync(true); const eye = cam.clone(), { look: l, d, up } = rig.all; eye.position.set(l.x, l.y + Math.sin(up) * d, l.z + Math.cos(up) * d); eye.lookAt(l); eye.updateMatrixWorld(); lamp.target.position.copy(l); lamp.position.set(l.x - 17, 30, l.z + 9);
  const was = { toneMapping: renderer.toneMapping, toneMappingExposure: renderer.toneMappingExposure }; Object.assign(renderer, tone); const built = renderer.compileAsync(room, eye); Object.assign(renderer, was); await built;
  Object.assign(renderer, tone); renderer.render(room, eye); Object.assign(renderer, was); renderer.render(front, cam);
  if (window.__t) window.__t.table = { SPOTS, SIDES, COLOURS, put: home, places, me, die, live, home, room, wet, typing, START, fresh, near: () => here?.id, landing: () => landing, roll: () => { me.moved = Math.max(me.moved, 9); }, step: (n = 1) => { for (let i = 0; i < n; i++) step(1 / 60); sync(); } };
  return game;
}
