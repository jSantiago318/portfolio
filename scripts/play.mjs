// Plays the built site in a real browser, checks it and takes pictures: npm run build && npm test
// Pictures go to shots/, or to the folder given. It uses the Edge or Chrome already on the computer.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
const out = process.argv[2] || 'shots';
mkdirSync(out, { recursive: true });
const server = await preview({ preview: { port: 4180 }, logLevel: 'error' }), SITE = server.resolvedUrls.local[0];
const args = ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])];
const b = await chromium.launch({ channel: 'msedge', args }).catch(() => chromium.launch({ channel: 'chrome', args }));
const errs = new Set();
let bad = 0;
const ok = (name, pass, more = '') => { if (!pass) bad++; console.log(pass ? 'ok  ' : 'FAIL', name, more); };
const until = (p, f, arg, timeout = 8000) => p.waitForFunction(f, arg, { timeout, polling: 50 }).then(() => true, () => false);
/** Opens the page. at: 'pc' stops in front of the PC, 'table' clicks through to the island. */
async function open(o = {}, { at = 'table', query = '' } = {}) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 810 }, ...o })).newPage(); p.setDefaultTimeout(15000);
  if (at === 'flat') await p.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  else { p.on('console', (m) => m.type() === 'error' && errs.add(m.text().slice(0, 220))); p.on('pageerror', (e) => errs.add(String(e.stack || e).slice(0, 400))); }
  await p.goto(SITE + '?test' + query); if (at !== 'flat') await p.waitForSelector('body[data-ready]', { timeout: 40000 }); if (at === 'table') await enter(p);
  return p;
}
async function enter(p) { await p.locator('#start').click(); await p.locator('#intro').click({ timeout: 2500 }).catch(() => {}); await p.waitForFunction(() => __t.view() === 'table' && !__t.landing(), null, { timeout: 20000 }); await p.waitForSelector('#intro:not([hidden])', { state: 'detached' }); await rest(p); }
/** Waits for the camera to stop, counting only from now. */
const rest = async (p) => { const n = await p.evaluate(() => __t.frames()); return until(p, (n) => __t.frames() > n + 5 && __t.settled(), n); };
const shot = (p, n) => p.screenshot({ path: `${out}/${n}.png` });
const pos = (p) => p.evaluate(() => { const t = __t.die.translation(); return [t.x, t.y, t.z].map((v) => +v.toFixed(2)); });
const screen = (p, x, y, z) => p.evaluate(([x, y, z]) => { const v = new __t.THREE.Vector3(x, y, z).project(__t.cam); return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; }, [x, y, z]);
const STOPS = [['projects', 'Personal projects'], ['research', 'Research'], ['education', 'Education'], ['isef', 'ISEF'], ['work', 'Where I work now'], ['skills', 'What I build with'], ['contact', 'Say hello'], ['hobbies', 'Hobbies']];

/** Picks from the dice tray, opening it first if it is folded away. */
async function choose(p, what) { if (!(await p.locator('#tray').isVisible())) await p.click('#dice-open'); await p.click('#tray ' + what); }

async function island(p) {
  ok('every die: all numbers once, opposite sides add up, and it reads right', ...(await p.evaluate(() => {
    const wrong = [];
    for (const n of __t.SIDES) { const d = __t.makeDie(n), up = new __t.THREE.Vector3(0, 1, 0);
      if (d.tops.map(([, k]) => k).sort((a, b) => a - b).some((k, i) => k !== i + 1) || d.tops.length !== n) wrong.push(`d${n} numbers`);
      for (const [v, k] of d.tops) { if (d.read(new __t.THREE.Quaternion().setFromUnitVectors(v, up)) !== k) wrong.push(`d${n} reads ${k}`); if (n !== 4 && d.tops.find(([w]) => w.dot(v) < -0.99)[1] + k !== n + 1) wrong.push(`d${n} opposite ${k}`); } }
    return [!wrong.length, wrong.join(', ')];
  })));
  ok('every key has a sound and a sign', ...(await p.evaluate(() => { const l = __t.keys.filter((k) => !k.stop), none = l.filter((k) => !__t.KINDS.includes(k.voice) || !k.sign); return [l.length > 350 && !none.length, `${l.length} keys, ${new Set(l.map((k) => k.voice)).size} kinds of sound`]; })));
  ok('the die lands in the middle of the island', await p.evaluate(() => { const t = __t.die.translation(); return Math.hypot(t.x - __t.START[0], t.z - __t.START[1]) < 2.5; }), `at ${await pos(p)}`);
  ok('only the landing spot starts painted', await p.evaluate(() => __t.count.wet > 4 && __t.count.wet < 40), `${await p.evaluate(() => __t.count.wet)} painted`);
  ok('the click switched the sound on', await p.evaluate(() => __t.sound.state === 'running' && __t.sound.on));
  ok('a tag says which thing is you', ...(await p.evaluate(() => { const r = document.querySelector('#you').getBoundingClientRect(), v = new __t.THREE.Vector3().copy(__t.die.translation()).project(__t.cam), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; return [getComputedStyle(document.querySelector('#you')).opacity === '1' && Math.abs(r.left + r.width / 2 - x) < 12 && r.bottom < y && y - r.bottom < 90, `tag ends at ${r.bottom | 0}, die at ${x | 0},${y | 0}`]; })));
  const a = await pos(p), n0 = await p.evaluate(() => [__t.heard(), __t.count.wet]);
  await p.keyboard.down('ArrowRight'); await p.keyboard.down('ArrowDown');
  const deep = until(p, () => __t.keys.some((k) => k.under && k.y > 0.2)), went = await until(p, ([x, z]) => { const t = __t.die.translation(); return t.x > x + 3 && t.z > z + 2; }, [a[0], a[2]]);
  await p.keyboard.up('ArrowRight'); await p.keyboard.up('ArrowDown');
  ok('arrow keys roll it', went, `${a} to ${await pos(p)}`); ok('keys go down under the die', await deep);
  ok('each key it presses is heard and painted', ...(await p.evaluate(([h, w]) => { const on = __t.keys.filter((k) => k.under && !k.stop); return [__t.heard() >= h + 4 && __t.count.wet > w && on.length > 0 && on.every((k) => k.aim === 1), `${__t.heard() - h} sounds, ${__t.count.wet - w} newly painted, ${on.length} under it now`]; }, n0))); await shot(p, '2-roll');
  await p.evaluate(() => { __t.put(0, 19); for (let i = 0; i < 90; i++) __t.step(); }); ok('the keys come back up', await p.evaluate(() => __t.keys.every((k) => Math.abs(k.y) < 0.01)));

  for (const [id, title] of STOPS) {
    await p.evaluate((id) => { const s = __t.stops.find((q) => q.p.id === id); __t.roll(); __t.put(s.at[0] + 4, s.at[1] - 3); for (let i = 0; i < 20; i++) __t.step(); __t.jump(...s.land); }, id);
    const got = await until(p, (t) => !document.querySelector('#card').hidden && document.querySelector('#card h2').textContent === t, title), settled = await until(p, () => !__t.leaping() && Math.hypot(...Object.values(__t.die.linvel())) < 0.3); await rest(p);
    ok('jump and card: ' + title, got && settled && (await p.evaluate((id) => __t.here() === id, id)), `die at ${await pos(p)}`); await shot(p, '3-' + id);
    ok('the card leaves its key in view: ' + title, ...(await p.evaluate((id) => { const k = __t.stops.find((s) => s.p.id === id).k, v = new __t.THREE.Vector3(k.x, k.top, k.z).project(__t.cam), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, r = document.querySelector('#card').getBoundingClientRect(); return [!(x > r.left - 30 && x < r.right + 30 && y > r.top - 30) && x > 0 && x < innerWidth && y > 90 && y < innerHeight, `middle at ${x | 0},${y | 0}`]; }, id)));
    ok('the die leaves the name readable: ' + title, ...(await p.evaluate((id) => { const k = __t.stops.find((s) => s.p.id === id).k, at = (x, y, z) => (1 - new __t.THREE.Vector3(x, y, z).project(__t.cam).y) / 2 * innerHeight, q = __t.die.translation(), up = new __t.THREE.Vector3(0, 1, 0).applyQuaternion(__t.cam.quaternion).multiplyScalar(-__t.you().size * 0.9), low = at(q.x + up.x, q.y + up.y, q.z + up.z), mid = at(k.x, k.top, k.z); return [low < mid + 6, `die ends at ${low | 0}, the name is at ${mid | 0}`]; }, id)));
    if (id === 'projects') ok('both projects have a link', (await p.locator('#card a').count()) === 2);
  }
  ok('finding all eight paints the whole island', (await p.evaluate(() => /painted the whole island/.test(document.querySelector('#toast').textContent))) && (await until(p, () => __t.count.wet === __t.count.all))); await p.keyboard.press('r');
  ok('R takes the paint off', await until(p, () => __t.count.wet < 40 && !__t.here() && !__t.landing())); await rest(p);

  const [x, y] = await p.evaluate(() => { const k = __t.stops.find((s) => s.p.id === 'work').k; return [k.x, k.top, k.z]; }).then((v) => screen(p, ...v)); await p.mouse.click(x, y);
  ok('clicking a big key jumps to it', await until(p, () => __t.here() === 'work' && !__t.leaping()), `at ${await pos(p)}`);
  await p.evaluate(() => __t.put(0, 33)); ok('off the table is a new roll', await until(p, () => /Off the table/.test(document.querySelector('#toast').textContent)));
  await until(p, () => !__t.landing()); await p.evaluate(() => { document.querySelector('#toast').textContent = ''; __t.put(-8, 3); for (let i = 0; i < 60; i++) __t.step(); }); await p.keyboard.press('Space');
  const says = await p.waitForFunction(() => { const t = document.querySelector('#toast').textContent; return /rolled|The most/.test(t) && t; }, null, { timeout: 12000, polling: 50 }).then((h) => h.jsonValue(), () => '');
  ok('Space throws it and the number is read', !!says && (await p.evaluate((t) => t.includes(String(__t.rolled())), says)), says); ok('the PC shows the number', await p.evaluate(() => __t.pc.page === 'score')); await shot(p, '4-throw');
  await p.click('#lang'); ok('the language button switches everything', await until(p, () => document.documentElement.lang === 'es' && document.querySelector('#open-list').textContent === 'Versión corta' && document.querySelector('header p').textContent.startsWith('Desarrollo'))); await shot(p, '4-es'); await p.click('#lang');
  await p.click('#sound'); ok('the sound button makes it quiet', await p.evaluate(() => !__t.sound.on && __t.sound.play('click') === false && /off/.test(document.querySelector('#sound').textContent)));
  // The picker: every die rolls, throws and reads.
  for (const n of [4, 6, 8, 10, 12, 20]) {
    await choose(p, `[data-n="${n}"]`);
    const x = await p.evaluate(() => { __t.put(6, 0.5); for (let i = 0; i < 60; i++) __t.step(); return __t.die.translation().x; });
    await p.keyboard.down('ArrowLeft'); const went = await until(p, (x) => __t.die.translation().x < x - 4, x); await p.keyboard.up('ArrowLeft');
    if (n === 6) { await rest(p); await shot(p, '4-d6'); }
    const reads = [];
    for (let i = 0; i < 3; i++) reads.push(await p.evaluate(() => { const e = document.querySelector('#toast'); __t.put(6, 0.5); for (let i = 0; i < 90; i++) __t.step(); e.textContent = ''; dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); for (let i = 0; i < 900 && !e.textContent; i++) __t.step(); return [e.textContent, __t.rolled()]; }).catch((e) => [String(e).slice(0, 200), 0]));
    ok(`picker: d${n} rolls, and three throws read right`, went && (await p.evaluate((n) => __t.you().sides === n && document.querySelector(`[data-n="${n}"]`).getAttribute('aria-pressed') === 'true', n)) && reads.every(([text, k]) => k >= 1 && k <= n && text.includes(String(k))), reads.map((r) => r[0]).join(', '));
  }
  await choose(p, '[data-n="12"]'); await choose(p, '[data-c="blue"]');
  await p.reload(); await p.waitForSelector('body[data-ready]', { timeout: 40000 }); await p.keyboard.press('Enter'); await p.waitForSelector('#intro:not([hidden])'); await p.waitForTimeout(500); await p.keyboard.press('a'); await until(p, () => __t.view() === 'table'); await p.waitForSelector('#intro', { state: 'detached' });
  ok('Enter starts it, a key skips the dice, and your die and the quiet are remembered', await p.evaluate(() => __t.you().sides === 12 && document.querySelector('[data-c="blue"]').getAttribute('aria-pressed') === 'true' && !__t.sound.on)); await rest(p); await shot(p, '4-remembered');
  const dead = await p.evaluate(async () => { const out = []; for (const a of document.querySelectorAll('nav a, #list .links a')) { const u = new URL(a.href); if (u.origin === location.origin) { const r = await fetch(u, { method: 'HEAD' }); if (!r.ok || !/pdf/.test(r.headers.get('content-type'))) out.push(a.href); } } return out; });
  ok('the résumé link opens a PDF', !dead.length, dead.join(' '));
  await p.click('#open-list'); ok('the plain list opens with all seven', (await p.locator('#list li').count()) === 7 && (await p.locator('#list').isVisible())); await shot(p, '5-list');
  await p.keyboard.press('Escape'); ok('Escape closes it', !(await p.locator('#list').isVisible()));
}
/** In front of the PC, and the typing test on its keyboard. */
async function typing() {
  const p = await open({}, { at: 'pc' }), shown = () => p.locator('#typing').isVisible(), key = (n) => p.evaluate((n) => { const v = new __t.THREE.Vector3(); __t.pc.board.by[n][0].o.getWorldPosition(v); return v.toArray(); }, n).then((v) => screen(p, ...v));
  await rest(p); const box = await p.locator('#start').boundingBox(); ok('the real button lies on the one on the glass', box.width > 120 && box.height > 30 && box.y > 250, JSON.stringify(box));
  const pressed = p.evaluate(() => new Promise((done) => { const k = __t.pc.board.by.J[0], y = k.o.position.y, t = performance.now(), look = () => (Math.abs(k.o.position.y - y) > 0.02 ? done(true) : performance.now() - t > 5000 ? done(false) : requestAnimationFrame(look)); look(); })); await p.keyboard.press('j'); ok('your own keys press the PC’s keys', await pressed); ok('and typing a letter doesn’t start the dice', await p.evaluate(() => __t.view() === 'pc' && !document.body.classList.contains('started')));
  await p.mouse.click(...(await key('G')), { button: 'right' }); ok('right-click on the keyboard opens the typing test', await until(p, () => document.querySelector('#typing').open)); await rest(p);
  ok('the keyboard shows under the pop-up', ...(await (async () => { const [, y] = await key('1'), [, y2] = await key(' '), r = await p.locator('#typing').boundingBox(); return [y > r.y + r.height - 16 && y2 < 810, `keys from ${y | 0} to ${y2 | 0}, pop-up ends at ${(r.y + r.height) | 0}`]; })()));
  const text = await p.locator('#typing .copy p').innerText(); const t0 = Date.now(); await p.keyboard.type(text.slice(0, 40), { delay: 30 }); await p.keyboard.type('#'); await shot(p, '9-typing');
  ok('typing test: a wrong letter is marked', (await p.locator('#typing .copy .no').count()) === 1); await p.keyboard.press('Backspace'); await p.keyboard.type(text.slice(40), { delay: 30 });
  const real = text.length / 5 / ((Date.now() - t0) / 60000), got = await p.evaluate(() => [+document.querySelector('#typing .wpm').textContent, document.querySelector('#typing .right').textContent, document.querySelector('#typing .say').textContent]);
  ok('typing test: the speed matches a stopwatch', Math.abs(got[0] / real - 1) < 0.08, `shows ${got[0]}, stopwatch says ${real.toFixed(0)}`);
  ok('typing test: accuracy counts the mistake', got[1] === Math.round((100 * text.length) / (text.length + 1)) + '%' && /best yet/.test(got[2]), got[2]); await shot(p, '9-result');
  await until(p, () => document.activeElement.matches('#typing .more')); await p.keyboard.press('Enter');
  ok('typing test: Enter gives a new text', (await p.locator('#typing .copy p').innerText()) !== text && (await p.evaluate(() => document.activeElement.matches('#typing input'))));
  await p.keyboard.press('Escape'); ok('typing test: Escape goes back to Click me', (await until(p, () => !document.querySelector('#typing').open && __t.pc.page === 'hello')) && !(await shown())); await rest(p);
  await p.click('#lang'); await p.evaluate(() => __t.test.open()); const es = (await p.locator('#typing .copy p').innerText()).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); await p.keyboard.type(es, { delay: 8 });
  ok('typing test: Spanish works without accent keys', (await p.locator('#typing .right').innerText()) === '100%' && (await p.locator('#typing .copy .no').count()) === 0); await p.keyboard.press('Escape'); await rest(p); await shot(p, '1-es');
  await enter(p); const z = (await pos(p))[2]; await p.keyboard.down('ArrowUp'); ok('then the arrows roll the die', await until(p, (z) => __t.die.translation().z < z - 1.5, z)); await p.keyboard.up('ArrowUp'); await p.context().close();
}
async function phone() {
  const p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, { at: 'pc' }); await rest(p); await shot(p, '6-phone-pc');
  await p.locator('#start').tap(); await p.waitForFunction(() => __t.view() === 'table' && !__t.landing(), null, { timeout: 20000 }); await p.waitForSelector('#intro', { state: 'detached' }); await rest(p); await shot(p, '6-phone');
  const a = await pos(p), cdp = await p.context().newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', 200, 500); await touch('touchMove', 240, 480); await touch('touchMove', 290, 470);
  ok('phone: dragging rolls it', await until(p, (x) => __t.die.translation().x > x + 1.5, a[0])); await touch('touchEnd');
  const r = await p.locator('#map').boundingBox(), k = await p.evaluate(() => __t.stops.find((s) => s.p.id === 'research').at); await until(p, () => !__t.leaping()); await p.touchscreen.tap(r.x + ((k[0] + 37) / 74) * r.width, r.y + ((k[1] + 13) / 24.5) * r.height);
  ok('phone: tapping the small map jumps there, and the card opens', await until(p, () => __t.here() === 'research')); await until(p, () => !__t.leaping()); await rest(p); await shot(p, '6-phone-card');
  await p.evaluate(() => __t.jump(...__t.stops.find((s) => s.p.id === 'hobbies').land)); await p.waitForSelector('#card .go'); await until(p, () => !__t.leaping()); await rest(p); await shot(p, '6-phone-hobbies'); await p.tap('#card .go');
  ok('phone: the Hobbies card opens the typing test, and it fits', (await p.locator('#typing').isVisible()) && (await p.evaluate(() => { const r = document.querySelector('#typing').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }))); await rest(p); await shot(p, '6-phone-typing'); await p.tap('#typing button:not(.more)');
  await p.tap('#dice-open'); ok('phone: the picker opens', await p.locator('#tray').isVisible()); await shot(p, '6-phone-dice'); await p.tap('#tray [data-n="8"]'); ok('phone: picking a die closes it', (await p.evaluate(() => __t.you().sides === 8)) && !(await p.locator('#tray').isVisible()));
  ok('phone: no sideways scroll', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.context().close();
}
async function variants() {
  await Promise.all([
    (async () => { const m = await open({ viewport: { width: 960, height: 900 } }); ok('medium window: the die button has its own background', await m.evaluate(() => { const s = getComputedStyle(document.querySelector('#dice-open')); return s.display !== 'none' && s.backgroundColor === 'rgb(255, 243, 220)'; })); await shot(m, '6-medium'); await m.context().close(); })(),
    (async () => { const a = await open({}, { query: '&painted' }); ok('?painted opens in colour', await until(a, () => __t.count.wet === __t.count.all)); await rest(a); await shot(a, '8-painted'); await a.context().close(); })(),
    (async () => { const n = await open({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, { at: 'pc' }); await n.click('#lang'); ok('smallest phone, in Spanish: the links fit on one line', await n.evaluate(() => [...document.querySelectorAll('nav a, nav button')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && e.scrollWidth <= r.width + 1 && r.height < 60; }) && document.querySelector('nav').scrollWidth <= document.querySelector('nav').clientWidth)); await rest(n); await shot(n, '6-small'); await n.context().close(); })(),
    (async () => { const l = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, { at: 'pc' }); await rest(l); await shot(l, '6-sideways-pc'); await enter(l); await shot(l, '6-sideways'); ok('phone on its side: it opens and plays', await l.evaluate(() => __t.view() === 'table')); await l.context().close(); })(),
    (async () => { const s = await open({ reducedMotion: 'reduce' }, { at: 'pc' }); await s.locator('#start').click(); ok('motion turned off: no falling dice, straight to the table', (await until(s, () => __t.view() === 'table', null, 1500)) && (await s.evaluate(() => !window.__intro && document.querySelector('#intro').hidden))); await s.evaluate(() => { __t.put(-10, 2); for (let i = 0; i < 70; i++) __t.step(); }); ok('motion turned off: paint appears at once', await s.evaluate(() => __t.keys.some((k) => k.under && !k.stop && k.wet === 1))); await s.context().close(); })(),
  ]);
}
async function plain() {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }), p = await c.newPage(); await p.goto(SITE);
  const text = await p.locator('#list').innerText();
  ok('no scripts at all: the words are still there', (await p.locator('#list').isVisible()) && ['Oxford Tutors', 'OneBusAway', 'Typing Kitties', 'PostgreSQL', 'Holberton', 'Interpreter'].every((w) => text.includes(w)) && (await p.locator('#list').evaluate((e) => getComputedStyle(e).overflowY)) === 'auto' && (await p.locator('h1').innerText()) === 'Joshua Santiago Ibarra'); await shot(p, '7-no-scripts');
  const html = await p.content(); ok('nothing left over from the old desk', !/miniatur|natural 20|critical|paint(ing)? (the )?desk|cutting mat|hexagon/i.test(html + JSON.stringify(text)), (html.match(/miniatur|natural 20|critical|painting desk|cutting mat|hexagon/i) || [''])[0]);
  await p.setViewportSize({ width: 1440, height: 810 }); await p.goto(SITE + '404.html'); await shot(p, '7-404'); await c.close();
  for (const f of ['favicon.svg', 'apple-touch-icon.png', 'og.png', 'resume.pdf', 'robots.txt']) { const r = await fetch(SITE + f), t = r.headers.get('content-type') || ''; ok('file: ' + f, r.ok && !/html/.test(t), t); }
  const bare = await (await b.newContext()).newPage(); await bare.goto(SITE); await bare.waitForSelector('body[data-ready]', { timeout: 40000 }); ok('test hooks stay out of the normal page', await bare.evaluate(() => !window.__t)); await bare.context().close();
}
async function flat() {
  const p = await open({}, { at: 'flat' });
  ok('no 3D: the list shows instead', await until(p, () => document.body.classList.contains('flat') && document.querySelectorAll('#list[open] li').length === 7, null, 15000)); await shot(p, '7-flat'); await p.context().close();
}
try {
  // The opening and the speed first, with nothing else running.
  const p = await open({}, { at: 'pc' }); await rest(p); await shot(p, '1-pc'); await p.locator('#start').click();
  ok('the opening plays and clears away by itself', ...(await p.waitForFunction(() => window.__intro && !document.querySelector('#intro') && { ...__intro }, null, { timeout: 20000 }).then((h) => h.jsonValue()).then((i) => [i.seconds < 5, `${i.seconds} s, ${i.frames} frames, pauses ${JSON.stringify(i.slow)}`], () => [false]))); await until(p, () => !__t.landing()); await rest(p); await shot(p, '1-table');
  const speed = () => p.evaluate(() => new Promise((done) => { const f = __t.frames(), t = performance.now(), look = () => (performance.now() - t < 2500 ? requestAnimationFrame(look) : done([((__t.frames() - f) / (performance.now() - t)) * 1000, __t.renderer.info.render])); look(); }));
  const [fps, i] = await speed(); ok('speed, whole island', fps > 55, `${fps.toFixed(0)} frames a second, ${i.calls} draw calls, ${i.triangles} triangles`);
  await p.keyboard.down('ArrowLeft'); const [roll] = await speed(); await p.keyboard.up('ArrowLeft'); ok('speed, rolling', roll > 55, `${roll.toFixed(0)} frames a second`); await p.keyboard.press('r'); await until(p, () => !__t.landing()); await rest(p);
  for (const x of await Promise.allSettled([island(p), phone(), variants(), flat(), plain(), typing()])) if (x.status === 'rejected') ok('test stopped', false, String(x.reason).slice(0, 500));
} catch (e) { ok('test stopped', false, String(e).slice(0, 400)); }
ok('no errors in the console', !errs.size, [...errs].join('\n'));
await b.close(); server.httpServer.close();
console.log(bad ? `${bad} FAILED` : 'all passed');
process.exit(bad ? 1 : 0);
