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
async function open(o, ready = true, query = '') {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 810 }, ...o })).newPage();
  p.setDefaultTimeout(15000);
  if (ready) { p.on('console', (m) => m.type() === 'error' && errs.add(m.text().slice(0, 220))); p.on('pageerror', (e) => errs.add(String(e.stack || e).slice(0, 400))); }
  else await p.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await p.goto(SITE + '?test' + query);
  if (ready) { await p.waitForSelector('body[data-ready]', { timeout: 30000 }); await p.locator('#intro').click({ timeout: 4000 }).catch(() => {}); await p.waitForSelector('#intro', { state: 'detached' }); await p.waitForFunction(() => __t.frames() > 45 && __t.die.body.linvel().y ** 2 < 0.01); }
  return p;
}
const until = (p, f, arg) => p.waitForFunction(f, arg, { timeout: 6000, polling: 50 }).then(() => true, () => false);
/** Waits for the camera to stop, counting only from now. */
const rest = async (p) => { const n = await p.evaluate(() => __t.frames()); return until(p, (n) => __t.frames() > n + 5 && __t.settled(), n); };
const shot = (p, n) => p.screenshot({ path: `${out}/${n}.png` });
const pos = (p) => p.evaluate(() => { const t = __t.die.body.translation(); return [t.x, t.y, t.z].map((v) => +v.toFixed(2)); });

async function desk(p) {
  ok('nothing sinks or drifts', ...(await p.evaluate(() => {
    for (let i = 0; i < 300; i++) __t.step(1 / 60);
    const off = __t.live.filter((it) => it !== __t.die).map((it, i) => [i, it.home.p, it.body.translation()]).filter(([, a, c]) => c.y < a.y - 0.9 || Math.hypot(a.x - c.x, a.z - c.z) > 0.8).map(([i, a, c]) => `#${i} ${a.x.toFixed(1)},${a.y.toFixed(1)},${a.z.toFixed(1)} to ${c.x.toFixed(1)},${c.y.toFixed(1)},${c.z.toFixed(1)}`);
    return [!off.length, off.join(' | ')];
  })));
  ok('every die: all numbers once, opposite sides add up, and it reads right', ...(await p.evaluate(() => {
    const wrong = [];
    for (const n of __t.SIDES) { const d = __t.makeDie(n), up = new __t.THREE.Vector3(0, 1, 0);
      if (d.tops.map(([, k]) => k).sort((a, b) => a - b).some((k, i) => k !== i + 1) || d.tops.length !== n) wrong.push(`d${n} numbers`);
      for (const [v, k] of d.tops) { if (d.read(new __t.THREE.Quaternion().setFromUnitVectors(v, up)) !== k) wrong.push(`d${n} reads ${k}`); if (n !== 4 && d.tops.find(([w]) => w.dot(v) < -0.99)[1] + k !== n + 1) wrong.push(`d${n} opposite ${k}`); } }
    return [!wrong.length, wrong.join(', ')];
  })));
  ok('the die lands at the end of its line', await p.evaluate(() => { const t = __t.die.body.translation(); return Math.hypot(t.x - __t.START[0], t.z - __t.START[1]) < 1.6; }), `at ${await pos(p)}`);

  ok('opens grey, with one red line under the name', await p.evaluate(() => __t.places.every((s) => __t.wet(...s.at) < 0.05 && __t.wet(...s.at, true) < 0.05) && __t.wet(-4, 0.4, true) > 0.9));
  const a = await pos(p);
  await p.keyboard.down('ArrowRight'); await p.keyboard.down('ArrowDown');
  const went = await until(p, ([x, z]) => { const t = __t.die.body.translation(); return t.x > x + 1.5 && t.z > z + 1.5; }, [a[0], a[2]]);
  await p.keyboard.up('ArrowRight'); await p.keyboard.up('ArrowDown');
  ok('arrow keys roll it', went, `${a} to ${await pos(p)}`); await shot(p, '2-roll');
  ok('it paints where it rolls', await until(p, () => { const t = __t.die.o.position; return __t.wet(t.x, t.z) > 0.9 && __t.wet(t.x, t.z, true) > 0.9; }));

  for (const [n, title] of [['projects', 'Personal projects'], ['research', 'Research'], ['education', 'Education'], ['isef', 'ISEF'], ['work', 'Where I work now'], ['skills', 'What I build with'], ['contact', 'Say hello'], ['hobbies', 'Hobbies']]) {
    const [x, z, r] = await p.evaluate((n) => { __t.live.forEach(__t.home); const { at: [x, z], r } = __t.places.find((q) => q.id === n); __t.goto(x, z + r + 0.9); for (let i = 0; i < 70; i++) __t.step(1 / 60); return [x, z, r]; }, n);
    const got = await until(p, (t) => !document.querySelector('#card').hidden && document.querySelector('#card h2').textContent === t, title);
    if (n === 'education') ok('the graduation cap flies up', await until(p, () => __t.school.cap.body.translation().y > __t.school.cap.home.p.y + 0.8));
    const spread = await until(p, ([x, z, r]) => __t.wet(x - 1.4, z) > 0.9 && __t.wet(x + 1.4, z) > 0.9 && __t.wet(x - (r + 0.9) * 0.8, z, true) > 0.5, [x, z, r]);
    await until(p, () => __t.settled()); ok('card and paint: ' + title, got && spread, `die at ${await pos(p)}`); await shot(p, '3-' + n);
    ok('the card leaves its stop in view: ' + title, ...(await p.evaluate((n) => { const q = __t.places.find((s) => s.id === n), v = new __t.THREE.Vector3(q.at[0], 0.5, q.at[1]).project(__t.cam), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, r = document.querySelector('#card').getBoundingClientRect(); return [!(x > r.left - 30 && x < r.right + 30 && y > r.top - 30) && x > 0 && x < innerWidth && y > 0 && y < innerHeight, `middle at ${x | 0},${y | 0}`]; }, n)));
    if (n === 'projects') ok('both projects have a link', (await p.locator('#card a').count()) === 2);
  }
  ok('finding all eight paints the whole mat', (await p.evaluate(() => /painted it all/.test(document.querySelector('#toast').textContent))) && (await until(p, () => [[0, -18], [-26, 17], [26, 17], [-26, -17]].every(([x, z]) => __t.wet(x, z) > 0.9)))); await shot(p, '4-all');
  for (const [l, role] of [['es', 'Desarrollo software en Puerto Rico. Disponible.'], ['en', 'Software developer in Puerto Rico. Open to work.']]) {
    await p.evaluate((l) => { const s = __t.tongues.find((s) => s.l === l); __t.live.forEach(__t.home); __t.goto(s.x, s.z); for (let i = 0; i < 40; i++) __t.step(1 / 60); }, l);
    ok('ISEF switches to ' + l, await until(p, ([l, role]) => document.documentElement.lang === l && document.querySelector('header p').textContent === role && document.querySelectorAll('#list li').length === 7, [l, role])); await until(p, () => __t.settled()); await shot(p, '4-' + l);
  }
  await p.evaluate(() => __t.live.forEach(__t.home));
  for (let i = 0; i < 4; i++) { await p.evaluate((i) => { const k = __t.typing.keys[i].home.p; __t.goto(k.x, k.z); for (let n = 0; n < 24; n++) __t.step(1 / 60); }, i); await p.waitForFunction((n) => __t.frames() > n + 2, await p.evaluate(() => __t.frames())); }
  ok('typing MIAU makes the cats jump', await until(p, () => /Meow/.test(document.querySelector('#toast').textContent))); await shot(p, '4-miau');
  await until(p, () => !document.querySelector('#toast').classList.contains('on'));
  await p.evaluate(() => { __t.live.forEach(__t.home); __t.goto(-12.6, 6.2); for (let i = 0; i < 40; i++) __t.step(1 / 60); });
  await p.keyboard.down('ArrowDown');
  ok('rolling over the keyboard types', await until(p, () => /^[A-Z,. ]{2,}$/.test(document.querySelector('#toast').textContent) && __t.board.keys.some((k) => k.down))); await shot(p, '4-keyboard');
  await p.keyboard.up('ArrowDown');
  await p.evaluate(() => { __t.live.forEach(__t.home); __t.goto(0, 1); });
  ok('the keys come back up', await until(p, () => __t.board.keys.every((k) => !k.down && k.y > 0.74)));
  await p.evaluate(() => { __t.live.forEach(__t.home); __t.goto(0, 1); const b = __t.wait.glass.body, at = b.translation(); b.applyImpulseAtPoint({ x: 9 * b.mass(), y: 0, z: 0 }, { x: at.x, y: at.y + 2, z: at.z }, true); });
  ok('tipping the hourglass shortens the wait', await until(p, () => document.querySelector('#toast').textContent === 'Next bus: 9 min'));

  ok('dominoes run to the end', ...(await p.evaluate(() => {
    __t.live.forEach(__t.home); __t.goto(...__t.START);
    const row = __t.live.filter((i) => Math.abs(i.home.p.y - 0.85) < 0.001);
    const up = (it) => { const q = it.body.rotation(); return Math.abs(2 * (q.y * q.z - q.w * q.x)) > 0.7; };
    for (let i = 0; i < 60; i++) __t.step(1 / 60);
    const stood = row.filter(up).length, m = row[0].body.mass(), d = row[1].home.p, s = row[0].home.p;
    row[0].body.applyImpulseAtPoint({ x: (d.x - s.x) * 5 * m, y: 0, z: (d.z - s.z) * 5 * m }, { x: s.x, y: s.y + 0.9, z: s.z }, true);
    for (let i = 0; i < 480; i++) __t.step(1 / 60);
    const left = row.filter(up).length;
    return [row.length === 21 && stood === 21 && left === 0, `${stood} of ${row.length} stood, ${left} still up after the push`];
  })));
  await p.evaluate(() => { __t.goto(0, 21.5); for (let i = 0; i < 90; i++) __t.step(1 / 60); }); await until(p, () => __t.settled()); await shot(p, '4-dominoes');

  await p.evaluate(() => __t.goto(0, 33)); ok('off the table is a re-roll', await until(p, () => /Re-roll/.test(document.querySelector('#toast').textContent)));
  await p.evaluate(() => { __t.goto(0, 1); for (let i = 0; i < 90; i++) __t.step(1 / 60); }); await p.keyboard.press('Space');
  const says = await p.waitForFunction(() => { const t = document.querySelector('#toast').textContent; return /rolled|Natural|Critical/.test(t) && t; }, null, { timeout: 12000, polling: 50 }).then((h) => h.jsonValue(), () => '');
  ok('Space throws it and the number is read', !!says && (await p.evaluate((t) => t.includes(String(__t.rolled())) || /Natural|Critical/.test(t), says)), says); await shot(p, '4-throw');
  await p.evaluate(() => { __t.rain(); for (let i = 0; i < 45; i++) __t.step(1 / 60); }); await p.waitForFunction((n) => __t.frames() > n + 3, await p.evaluate(() => __t.frames())); await shot(p, '4-natural20');

  await p.keyboard.press('r'); ok('R puts the grey back', await until(p, () => __t.places.every((s) => __t.wet(...s.at) < 0.05 && __t.wet(...s.at, true) < 0.05) && __t.wet(-4, 0.4, true) > 0.9));
  await p.click('#lang'); ok('the language link works without playing', await until(p, () => document.documentElement.lang === 'es' && document.querySelector('#open-list').textContent === 'Versión corta')); await p.click('#lang');
  // The picker: every die rolls, throws and reads.
  await p.keyboard.press('r');
  for (const n of [4, 6, 8, 10, 12, 20]) {
    await p.click(`#tray [data-n="${n}"]`);
    const x = await p.evaluate(() => { __t.home(__t.die); for (let i = 0; i < 60; i++) __t.step(1 / 60); return __t.die.body.translation().x; });
    await p.keyboard.down('ArrowLeft'); const went = await until(p, (x) => __t.die.body.translation().x < x - 4, x); await p.keyboard.up('ArrowLeft');
    if (n === 6) { await until(p, () => __t.settled()); await shot(p, '4-d6'); }
    const reads = [];
    for (let i = 0; i < 3; i++) reads.push(await p.evaluate(() => { const s = () => dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })), e = document.querySelector('#toast'); __t.home(__t.die); for (let i = 0; i < 90; i++) __t.step(1 / 60); e.textContent = ''; s(); for (let i = 0; i < 900 && !e.textContent; i++) __t.step(1 / 60); return [e.textContent, __t.rolled()]; }));
    ok(`picker: d${n} rolls, and three throws read right`, went && (await p.evaluate((n) => __t.you().sides === n && document.querySelector(`[data-n="${n}"]`).getAttribute('aria-pressed') === 'true', n)) && reads.every(([text, k]) => k >= 1 && k <= n && (text.includes(String(k)) || (n === 20 && k === 1 && /Critical/.test(text)))), reads.map((r) => r[0]).join(', '));
  }
  await p.click('#tray [data-n="12"]'); await p.click('#tray [data-c="blue"]');
  await p.evaluate(() => { __t.home(__t.die); __t.goto(0, 5); for (let i = 0; i < 60; i++) __t.step(1 / 60); }); await until(p, () => __t.settled()); await shot(p, '4-d12-blue');
  await p.reload(); await p.waitForSelector('body[data-ready]', { timeout: 30000 }); await p.keyboard.press('Enter'); await p.waitForSelector('#intro', { state: 'detached' });
  ok('picker: your die is remembered, and a key skips the opening', await p.evaluate(() => __t.you().sides === 12 && document.querySelector('[data-c="blue"]').getAttribute('aria-pressed') === 'true')); await p.waitForTimeout(700); await shot(p, '4-remembered');
  const dead = await p.evaluate(async () => { const out = []; for (const a of document.querySelectorAll('nav a, #list .links a')) { const u = new URL(a.href); if (u.origin === location.origin) { const r = await fetch(u, { method: 'HEAD' }); if (!r.ok || !/pdf/.test(r.headers.get('content-type'))) out.push(a.href); } } return out; });
  ok('the résumé link opens a PDF', !dead.length, dead.join(' '));
  await p.click('#open-list'); ok('the plain list opens with all seven', (await p.locator('#list li').count()) === 7 && (await p.locator('#list').isVisible())); await shot(p, '5-list');
  await p.keyboard.press('Escape'); ok('Escape closes it', !(await p.locator('#list').isVisible()));
}
/** The typing test on the desk's keyboard. */
async function typing() {
  const p = await open(), shown = () => p.locator('#typing').isVisible(), box = p.locator('#typing');
  const at = (x, z) => p.evaluate(([x, z]) => { const v = new __t.THREE.Vector3(x, 0.6, z).project(__t.cam); return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; }, [x, z]);
  const visit = async () => { await p.evaluate(() => { __t.roll(); __t.goto(__t.board.x, __t.board.z); for (let i = 0; i < 60; i++) __t.step(1 / 60); }); await rest(p); };
  await visit();
  await p.mouse.click(...(await at(-5, 5)), { button: 'right' }); await p.waitForTimeout(150);
  ok('right-click on the bare mat: no pop-up, and the die stays put', !(await shown()) && Math.abs(await p.evaluate(() => __t.die.body.linvel().y)) < 1);
  await p.mouse.move(...(await at(-16.5, 11))); ok('pointing at the keyboard says what right-click does', await p.evaluate(() => /Right-click/.test(document.querySelector('#c').title)));
  await p.mouse.click(...(await at(-16.5, 11)), { button: 'right' });
  ok('right-click on the keyboard opens the typing test', await until(p, () => document.querySelector('#typing').open)); await rest(p);
  ok('the die steps off the keys', await until(p, () => __t.board.keys.every((k) => !k.down)));
  ok('the keyboard shows under the pop-up', ...(await (async () => { const [x, y] = await at(-12.6, 9.5), [, y2] = await at(-12.6, 12.9), r = await box.boundingBox(); return [y > r.y + r.height - 12 && y2 < 810, `keys from ${y | 0} to ${y2 | 0}, pop-up ends at ${(r.y + r.height) | 0}`]; })()));
  const still = await pos(p), text = await p.locator('#typing .copy p').innerText();
  let t0 = Date.now(); await p.keyboard.type(text.slice(0, 40), { delay: 30 });
  const pressed = until(p, () => __t.board.keys.some((k) => k.down)); await p.keyboard.type('#'); await pressed; await shot(p, '9-typing');
  ok('typing test: a wrong letter is marked', (await p.locator('#typing .copy .no').count()) === 1); await p.keyboard.press('Backspace');
  const sunk = until(p, () => __t.board.keys.some((k) => k.down)); await p.keyboard.type(text.slice(40), { delay: 30 });
  const real = text.length / 5 / ((Date.now() - t0) / 60000), got = await p.evaluate(() => [+document.querySelector('#typing .wpm').textContent, document.querySelector('#typing .right').textContent, document.querySelector('#typing .say').textContent]);
  ok('typing test: the keys on the desk go down with yours', await sunk);
  ok('typing test: the speed matches a stopwatch', Math.abs(got[0] / real - 1) < 0.08, `shows ${got[0]}, stopwatch says ${real.toFixed(0)}`);
  ok('typing test: accuracy counts the mistake', got[1] === Math.round((100 * text.length) / (text.length + 1)) + '%' && got[2].includes(got[1].slice(0, -1)) && /best yet/.test(got[2]), got[2]);
  const now = await pos(p); ok('typing test: the die keeps still', Math.hypot(now[0] - still[0], now[2] - still[2]) < 0.3, `${still} to ${now}`); await shot(p, '9-result');
  await until(p, () => document.activeElement.matches('#typing .more')); await p.keyboard.press('Enter');
  ok('typing test: Enter gives a new text', (await p.locator('#typing .copy p').innerText()) !== text && (await p.evaluate(() => document.activeElement.matches('#typing input'))));
  await p.keyboard.press('Escape'); ok('typing test: Escape closes it, and the links come back', (await until(p, () => !document.querySelector('#typing').open && !document.body.classList.contains('practice'))) && (await p.locator('header').isVisible()));
  const from = await pos(p); await p.keyboard.down('ArrowUp'); ok('after closing, the arrows roll the die again', await until(p, (z) => __t.die.body.translation().z < z - 1.5, from[2])); await p.keyboard.up('ArrowUp');
  await p.click('#lang'); await p.evaluate(() => __t.test.open());
  const es = (await p.locator('#typing .copy p').innerText()).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); await p.keyboard.type(es, { delay: 8 });
  ok('typing test: Spanish works without accent keys', (await p.locator('#typing .right').innerText()) === '100%' && (await p.locator('#typing .copy .no').count()) === 0 && +(await p.locator('#typing .best').innerText()) >= got[0]); await shot(p, '9-es');
  await p.context().close();
}
async function phone() {
  const p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await shot(p, '6-phone');
  const a = await pos(p), cdp = await p.context().newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', 200, 500); await touch('touchMove', 240, 480); await touch('touchMove', 290, 470);
  ok('phone: dragging rolls it', await until(p, (x) => __t.die.body.translation().x > x + 1.5, a[0])); await touch('touchEnd');
  await p.evaluate(() => { __t.live.forEach(__t.home); __t.goto(-20.5, 5.6); for (let i = 0; i < 70; i++) __t.step(1 / 60); }); await until(p, () => __t.settled()); ok('phone: the card opens', await p.locator('#card').isVisible()); await shot(p, '6-phone-card');
  await p.evaluate(() => { __t.live.forEach(__t.home); __t.goto(-12.6, 15.5); for (let i = 0; i < 70; i++) __t.step(1 / 60); }); await p.waitForSelector('#card .go'); await rest(p); await shot(p, '6-phone-hobbies'); await p.tap('#card .go');
  ok('phone: the Hobbies card opens the typing test, and it fits', !/right-click/.test(await p.locator('#card .words').innerText().catch(() => '')) && (await p.locator('#typing').isVisible()) && (await p.evaluate(() => { const r = document.querySelector('#typing').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }))); await rest(p); await shot(p, '6-phone-typing'); await p.tap('#typing button:not(.more)');
  await p.tap('#dice-open'); ok('phone: the picker opens and picks', (await p.locator('#tray').isVisible())); await shot(p, '6-phone-dice'); await p.tap('#tray [data-n="8"]'); ok('phone: picking a die closes it', (await p.evaluate(() => __t.you().sides === 8)) && !(await p.locator('#tray').isVisible()));
  ok('phone: no sideways scroll', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}
async function variants() {
  const m = await open({ viewport: { width: 960, height: 900 } });
  ok('medium window: the die button has its own background', await m.evaluate(() => { const s = getComputedStyle(document.querySelector('#dice-open')); return s.display !== 'none' && s.backgroundColor === getComputedStyle(document.querySelector('nav')).backgroundColor; })); await shot(m, '6-medium'); await m.context().close();
  const a = await open({}, true, '&painted');
  ok('?painted opens in colour', await a.evaluate(() => __t.places.every((s) => __t.wet(...s.at) > 0.9 && __t.wet(...s.at, true) > 0.9))); await shot(a, '8-painted'); await a.context().close();
  const n = await open({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await n.click('#lang');
  ok('smallest phone, in Spanish: the links fit on one line', await n.evaluate(() => [...document.querySelectorAll('nav a, nav button')].every((e) => { const r = e.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(e); return r.left >= 0 && r.right <= innerWidth && t.getBoundingClientRect().height < 30; }))); await shot(n, '6-small'); await n.context().close();
  const s = await open({ reducedMotion: 'reduce' });
  ok('motion turned off: no falling dice', await s.evaluate(() => !window.__intro && !document.querySelector('#intro')));
  await s.evaluate(() => { __t.goto(17.5, -8); for (let i = 0; i < 70; i++) __t.step(1 / 60); });
  ok('motion turned off: paint appears at once', await until(s, () => __t.wet(17.5, -11.6) > 0.9 && __t.wet(14.5, -11.6, true) > 0.5)); await s.context().close();
}
async function plain() {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }), p = await c.newPage(); await p.goto(SITE);
  const text = await p.locator('#list').innerText();
  ok('no scripts at all: the words are still there', (await p.locator('#list').isVisible()) && ['Oxford Tutors', 'OneBusAway', 'Typing Kitties', 'PostgreSQL', 'Holberton', 'Interpreter'].every((w) => text.includes(w)) && (await p.locator('#list').evaluate((e) => getComputedStyle(e).overflowY)) === 'auto' && (await p.locator('h1').innerText()) === 'Joshua Santiago Ibarra'); await shot(p, '7-no-scripts');
  ok('hobbies: keycaps and mechanical keyboards, no miniatures', /Hobbies\s+Painting keycaps, and mechanical keyboards/.test(text) && !/miniatur/i.test(await p.content()));
  await p.setViewportSize({ width: 1440, height: 810 }); await p.goto(SITE + '404.html'); await shot(p, '7-404'); await c.close();
  for (const f of ['favicon.svg', 'apple-touch-icon.png', 'og.png', 'resume.pdf', 'robots.txt']) { const r = await fetch(SITE + f), t = r.headers.get('content-type') || ''; ok('file: ' + f, r.ok && !/html/.test(t), t); }
  const bare = await open({}, false, ''); ok('test hooks stay out of the normal page', await bare.evaluate(() => !window.__t)); await bare.context().close();
}
async function flat() {
  const p = await open({}, false);
  ok('no 3D: the list shows instead', await until(p, () => document.body.classList.contains('flat') && document.querySelectorAll('#list[open] li').length === 7)); await shot(p, '7-flat');
}
/** The opening, watched without touching anything. */
async function watch() {
  const c = await b.newContext({ viewport: { width: 1440, height: 810 } }), p = await c.newPage();
  await p.goto(SITE + '?test'); await p.waitForFunction(() => window.__intro, null, { timeout: 20000 }).catch(() => {});
  const i = await p.evaluate(() => window.__intro && { ...__intro, gone: !document.querySelector('#intro') });
  ok('the opening plays and clears away by itself', !!i?.gone && i.seconds < 5, i && `${i.seconds} s, ${i.frames} frames, pauses ${JSON.stringify(i.slow)}`);
  await c.close();
}
try {
  await watch();
  const p = await open(); await shot(p, '1-open');
  // Speed first, with nothing else running.
  const [fps, i] = await p.evaluate(() => new Promise((done) => { const f = __t.frames(), t = performance.now(); const look = () => (performance.now() - t < 2500 ? requestAnimationFrame(look) : done([((__t.frames() - f) / (performance.now() - t)) * 1000, __t.renderer.info.render])); look(); }));
  ok('speed', fps > 55 && i.calls < 300, `${fps.toFixed(0)} frames a second, ${i.calls} draw calls, ${i.triangles} triangles`);
  for (const x of await Promise.allSettled([desk(p), phone().then(variants), flat(), plain(), typing()])) if (x.status === 'rejected') ok('test stopped', false, String(x.reason).slice(0, 400));
} catch (e) { ok('test stopped', false, String(e).slice(0, 400)); }
ok('no errors in the console', !errs.size, [...errs].join('\n'));
await b.close();
server.httpServer.close();
console.log(bad ? `${bad} FAILED` : 'all passed');
process.exitCode = bad ? 1 : 0;
