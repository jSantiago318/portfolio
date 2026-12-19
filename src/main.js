// The PC is the front of the site: a menu on its screen, used with the mouse, a finger or the arrow keys. Click it, the dice fall, and you land on the table. The disk marked "keycaps" opens the island.
import { PCZ, THREE, V, cam, look, renderer, scene, shoot, small, still } from './stage.js';
import { body, lang, of, t } from './lang.js';
import { typingTest } from './typing.js';
import { ORDER, pc, typist } from './pc.js';
import { places } from './places.js';
import { KINDS, sound } from './sounds.js';
import { dice } from './fall.js';

const $ = (s) => document.querySelector(s), cv = $('#c'), glass = $('#screen'), said = $('#screen .said'), over = $('#screen .over'), disk = $('#disk'), mix = THREE.MathUtils.lerp, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (v = 2, gain = 0.6) => sound.play('click', { v, gain }), meow = (who) => { sound.play('cat', { gain: 1.6, rate: who === 'black' ? 0.86 : 1.12 }); pc.cats.black.wake(4); pc.cats.black.stir(); };
let view = 'pc', game = null, busy = false; // view: 'pc', 'table' or 'keycaps'. game: the one being played, or the last one. busy: on the way from one to the other

/* The screen. Every line and button drawn on the glass has a real one lying over it, for the mouse, the keyboard and screen readers. */
let els = [], loose = true;
function lay() {
  const p = places.find((q) => q.id === pc.page), had = over.contains(document.activeElement), open = view === 'pc' && !busy;
  said.innerHTML = !open ? '' : p ? `<h2>${of(p, 'sign')}</h2>` + body({ es: {}, when: of(p, 'when'), text: of(p, 'screen') ?? of(p, 'text'), rows: of(p, 'rows') }) : pc.page === 'home' ? `<h2>${t('hello')}</h2><p>${t('lead')}</p><p>${t('facts')}</p>` : '';
  els = !open ? [] : pc.links.map((l, i) => {
    const e = document.createElement(l.href ? 'a' : 'button'); e.textContent = l.what ? `${l.label}: ${l.what}` : l.label;
    if (l.href) { e.href = l.href; if (!l.href.startsWith('mailto:')) { e.target = '_blank'; e.rel = 'noopener'; } } else e.type = 'button';
    e.onclick = () => { sound.start(); pc.key('RETURN'); click(); if (l.to) go(l.to); else if (l.act === 'typing') test.open(); else if (l.act === 'disk') start('keycaps'); else if (l.act === 'table') start('table'); };
    e.onfocus = () => { pc.hot = i; }; e.onpointerenter = (v) => { if (l.act === 'table') warm(); if (v.pointerType === 'mouse') pc.hot = i; }; return e;
  });
  over.replaceChildren(...els); disk.hidden = !(open && pc.page === 'home' && pc.in === 0 && pc.reachable); disk.setAttribute('aria-label', t('disk')); loose = true; if (had) els[pc.hot]?.focus({ preventScroll: true });
}
/** Lays an element over some points of the room. For a finger, a button also takes the half row above and below it; the lines of the menu already touch. */
function cover(e, pts, finger = small) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { p.project(cam); const x = ((p.x + 1) / 2) * innerWidth, y = ((1 - p.y) / 2) * innerHeight; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const more = finger ? Math.min(Math.max(0, 44 - (y1 - y0)), y1 - y0) / 2 : 0; Object.assign(e.style, { transform: `translate(${x0.toFixed(1)}px, ${(y0 - more).toFixed(1)}px)`, width: (x1 - x0).toFixed(1) + 'px', height: (y1 - y0 + more * 2).toFixed(1) + 'px' });
}

/* Pages. Each has its own address, so the browser's Back button works too. */
const here = (id) => location.pathname + location.search + (id === 'home' ? '' : '#' + id);
function go(id, push = true) { const was = pc.page; if (push && id !== was) history.pushState(null, '', here(id)); pc.show(id); if (id === 'home') pc.hot = ORDER.indexOf(was) + 1; if (id === 'hobbies') load('keycaps').catch(() => {}); }
const place = () => location.hash.slice(1);
const asked = () => { const id = place(); return ORDER.includes(id) ? id : 'home'; };
addEventListener('popstate', () => { if (busy) return; if (view !== 'pc') leave(); else if (OPEN[place()]) return void start(place()); if (pc.page !== asked()) go(asked(), false); });

/* The typing test: right-click the PC's keyboard, or the button on the Hobbies page */
let from = 'home'; const keys = () => (view === 'table' ? game : typist), test = typingTest({ tap: (c) => keys().tap(c), wave: () => keys().wave() }, () => { game?.halt(); if (view === 'table') return; from = pc.page; pc.show('typing'); });
$('#typing').addEventListener('close', () => { if (view === 'pc') { pc.show(from); els.find((e, i) => pc.links[i].act === 'typing')?.focus({ preventScroll: true }); } else game.score(); });

/* Two places to go. "Click me" drops the dice and you land on the table; the disk goes into the drive, the dice fall, and the island opens. Esc, Back or Eject returns here. */
const OPEN = { table: () => import('./table.js'), keycaps: () => import('./keycaps.js') }, got = {};
const load = (id) => (got[id] ||= OPEN[id]().then((m) => m.ready({ test, meow, leave: back })).catch((e) => { got[id] = null; throw e; }));
let set = null; const warm = () => { if (!still) set ||= dice(heard); }; // the dice for the next time, waiting above the window
let covered = () => {};
function heard(what, n) {
  if (what === 'cover') return covered(); const boss = n === 4; sound.play(boss ? 'boom' : 'dice', { v: n, gain: boss ? 1 : 0.7, pan: [-0.7, 0.7, -0.3, 0.4, 0][n] }); sound.play(boss ? 'sun' : 'marimba', { v: 5 + n * 2, gain: boss ? 0.9 : 0.6, at: 0.07 }); pc.cats.black.stir();
}
async function start(id) {
  if (busy || view !== 'pc') return; busy = true; sound.start(); sound.play('up', { gain: 0.8 }); warm(); const own = set, next = load(id), hidden = new Promise((done) => { covered = done; }); set = null; next.catch(() => {});
  for (const k of ['cuatro', 'marimba', 'bass', 'box']) sound.play(k, { v: 4, gain: 0.0001 }); // silent, so the first real notes are ready
  pc.cats.black.wake(6); pc.cats.black.stir(); const page = id === 'table' ? 'dice' : 'disk';
  if (id === 'table') { pc.show(page); own?.go(); } else { if (pc.page !== 'home') pc.show('home'); lay(); await pc.insert(true, still || !pc.reachable); click(1, 0.9); sound.play('box', { v: 2, gain: 0.5, at: 0.05 }); pc.show(page); if (!still) await wait(500); }
  try { game = await next; } catch (e) { console.warn('It did not load.', e); own?.stop(); busy = false; pc.show(page, id === 'table' ? 'lost' : 'broke'); pc.insert(false, still); return; }
  if (own) { if (id !== 'table') own.go(); own.ready(); await hidden; } arrive(id);
}
function arrive(id) { view = id; busy = false; if (place() !== id) history.pushState(null, '', here(id)); document.body.classList.add('play', id); pc.far(true); game.enter(); aim(0); cv.style.cursor = ''; }
async function leave() {
  const id = view; busy = true; if (game.room && !still) { document.body.classList.add('swap'); await wait(190); } // the table is another room, so the picture fades between the two
  view = 'pc'; busy = false; document.body.classList.remove('play', id, 'swap'); game.leave(); pc.far(false); pc.show('home'); sound.play('up', { gain: 0.8 }); if (game.room) aim(0); if (pc.in) pc.insert(false, still).then(lay);
}
function back() { if (view === 'pc' || busy) return; history.pushState(null, '', here('home')); leave(); }
$('#eject').onclick = $('#leave').onclick = back; disk.onclick = () => start('keycaps'); disk.onpointerenter = disk.onfocus = () => { pc.lift = true; warm(); load('keycaps').catch(() => {}); }; disk.onpointerleave = disk.onblur = () => { pc.lift = false; };

/* Keys and mouse in front of the PC */
const ARROWS = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }, mouse = new V(0, 8, PCZ + 22);
addEventListener('keydown', (e) => {
  if (view !== 'pc' || busy || $('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; const by = ARROWS[e.code], mine = over.contains(e.target);
  if (by) { e.preventDefault(); if (!els.length) return; sound.start(); click(e.code.length % 4, 0.35); els[(pc.hot + by + els.length) % els.length].focus({ preventScroll: true }); return; }
  if (e.code === 'Escape' || (e.code === 'Backspace' && !e.repeat)) { sound.start(); pc.key(e.code === 'Escape' ? 'ESC' : 'DEL'); click(); if (pc.page !== 'home') go('home'); return; }
  if (e.repeat || e.target.closest?.('a, button')) return; const n = { Enter: 'RETURN', Space: ' ' }[e.code] || (e.key.length === 1 ? e.key.toUpperCase() : ''); if (!n || mine) return;
  sound.start(); if (n === 'RETURN' || n === ' ') { e.preventDefault(); els[pc.hot]?.click(); } else { pc.key(n); click(n.charCodeAt(0) % 4); }
});
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mouse.set((e.clientX / innerWidth - 0.5) * 32, 9 - (e.clientY / innerHeight - 0.5) * 16, PCZ + 22); });
/** On the menu, the whole PC is the button, apart from its keys, its knob and the cats. */
const inviting = (h) => (h.glass || h.pc) && pc.page === 'home' && !busy;
cv.addEventListener('pointermove', (e) => { if (view !== 'pc') return; const h = e.pointerType === 'mouse' ? pc.under(shoot(e)) : {}; cv.style.cursor = h.key || h.knob || h.cat || inviting(h) ? 'pointer' : 'default'; if (inviting(h)) warm(); });
cv.addEventListener('pointerup', (e) => {
  sound.start(); if (view !== 'pc' || busy || e.button) return; const h = pc.under(shoot(e));
  if (h.key) { const n = h.key.name; pc.key(n); click(n.charCodeAt(0) % 4); if (n === 'RETURN') els[pc.hot]?.click(); if (n === 'ESC' && pc.page !== 'home') go('home'); } else if (h.knob) { pc.tint(); sound.play('up', { gain: 0.8 }); } else if (h.cat) meow(h.cat); else if (inviting(h)) start('table');
});
cv.addEventListener('contextmenu', (e) => { if (view === 'table') return; const h = pc.under(shoot(e)); if (busy || !(h.keys || h.glass)) return; e.preventDefault(); sound.start(); test.open(); });
{ const b = $('#sound'), show = () => { b.lastChild.textContent = t(sound.on ? 'soundOn' : 'soundOff'); b.classList.toggle('mute', !sound.on); }; b.onclick = (e) => { sound.flip(); show(); sound.play('cuatro', { v: 7 }); if (e.detail) b.blur(); }; pc.wrote = () => { show(); lay(); }; }

/* The camera: in front of the PC, close to its screen while a page is open, close to its keys in the typing test */
const rig = {}, want = new V(), was = new V(); let arrived = false, last = 0, frames = 0, d = 60, up = 0.37;
function size() { renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75)); renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; Object.assign(rig, pc.fit()); game?.size(); lay(); if (view === 'pc') aim(0); }
addEventListener('resize', size);
function aim(dt) {
  const ease = (k) => (still || !dt ? 1 : 1 - Math.exp(-dt * k)), page = ORDER.includes(pc.page), to = view === 'table' ? game.shot() : test.on ? rig.keys : view === 'keycaps' ? game.shot() : page ? rig.page : rig.front;
  want.copy(to.look); if (view === 'pc' && !page && !test.on && !still && !small && dt) want.x += mouse.x * 0.012;
  arrived = look.distanceTo(want) < 0.06 && Math.abs(d - to.d) < 0.1; look.lerp(want, ease(4.5)); d = mix(d, to.d, ease(3.6)); up = mix(up, to.up, ease(3.6)); if (cam.fov !== to.fov) cam.fov = Math.abs(cam.fov - to.fov) < 0.05 ? to.fov : mix(cam.fov, to.fov, ease(3.6)); cam.updateProjectionMatrix();
  cam.position.set(look.x, look.y + Math.sin(up) * d, look.z + Math.cos(up) * d); cam.lookAt(look); cam.updateMatrixWorld();
  if (els.length && (loose || was.distanceTo(cam.position) > 0.002)) { loose = false; was.copy(cam.position); els.forEach((e, i) => cover(e, pc.corners(pc.links[i]), small && !pc.links[i].bar)); if (!disk.hidden) cover(disk, pc.rim()); }
}
const PLAIN = { toneMapping: renderer.toneMapping, toneMappingExposure: renderer.toneMappingExposure };
function frame(ms) { requestAnimationFrame(frame); const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; move(dt); const own = view !== 'pc' && game.room; Object.assign(renderer, own ? game.tone : PLAIN); renderer.render(own || scene, cam); frames++; }
function move(dt) {
  const play = view !== 'pc'; if (play) game.move(dt); if (!(play && game.room)) pc.tick(dt, play ? game.eye : mouse, still); aim(dt); // the PC stands still while you are in the other room
  if (play) game.after(); else if (arrived && game?.land?.visible) game.land.visible = false; // the island is put away once the camera is back
}

if (location.search.includes('test')) window.__t = { THREE, cam, renderer, scene, pc, sound, KINDS, test, start, lang: () => lang, view: () => view, busy: () => busy, page: () => pc.page, frames: () => frames, settled: () => arrived, step: (n = 1) => { for (let i = 0; i < n; i++) move(1 / 60); } }; // ?test opens the page up to scripts/play.mjs
glass.hidden = false; size(); if (asked() === 'home') pc.wrote(); else go(asked(), false); aim(0);
await renderer.compileAsync(scene, cam);
requestAnimationFrame(frame); document.body.dataset.ready = '1'; if (OPEN[place()]) start(place()); // a link straight to the table
// The table is most of what people come for, so it is made ready while they read the menu. Phones wait for the tap.
if (!small && !navigator.connection?.saveData) setTimeout(() => (window.requestIdleCallback || setTimeout)(() => load('table').then(() => { document.body.dataset.table = '1'; }, () => {})), 1200);
