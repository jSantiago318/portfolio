// The words and the plain list are ready before any 3D loads, and are the whole page if 3D can't run.
import { lang, onLang, setLang, t } from './lang.js';
import { items, reach } from './list.js';
import { COLOURS, saved } from './solids.js';

const $ = (s) => document.querySelector(s), list = $('#list'), testing = location.search.includes('test'); // ?test opens the page up to scripts/play.mjs
onLang(() => {
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  list.querySelector('ul').innerHTML = items(); list.querySelector('.reach').innerHTML = reach();
});
$('#open-list').onclick = () => list.showModal();
$('#lang').onclick = () => setLang(lang === 'en' ? 'es' : 'en');

/** The falling dice, ready to go at the first click. Any click or key while they fall skips them. */
function dice(told) {
  const canvas = $('#intro'), now = () => ({ w: innerWidth, h: innerHeight, dpr: Math.min(2, devicePixelRatio) });
  let worker, hear = () => {};
  if (canvas.transferControlToOffscreen) { worker = new Worker(new URL('./intro.worker.js', import.meta.url), { type: 'module' }); const off = canvas.transferControlToOffscreen(); worker.postMessage({ canvas: off }, [off]); }
  return () => {
    const you = saved(), first = { ...now(), you, others: COLOURS.filter((c) => c !== you[1] && c[0] !== 'black').sort((a, b) => 'gold blue purple ivory red'.indexOf(a[0]) - 'gold blue purple ivory red'.indexOf(b[0])) };
    const skip = (e) => { if (!e.repeat) hear({ skip: true }); }, size = () => hear({ size: now() }), end = () => { canvas.remove(); worker?.terminate(); removeEventListener('keydown', skip); removeEventListener('resize', size); };
    const tell = (what, more) => { if (what === 'done') { if (testing) window.__intro = more; end(); } else told(what, more); };
    canvas.hidden = false;
    if (worker) { hear = (m) => worker.postMessage(m); worker.onmessage = ({ data }) => tell(data.what, data.stats); worker.onerror = () => { told('cover'); end(); }; worker.postMessage({ go: first }); }
    else import('./intro.js').then(({ run }) => { hear = run(canvas, first, tell); hear({ ready: true }); });
    setTimeout(() => { canvas.addEventListener('pointerdown', skip); addEventListener('keydown', skip); }, 350); addEventListener('resize', size);
  };
}
// The PC's screen and the names on the keys are drawn with these, so they have to be here first.
Promise.all(['800 40px "National Park"', '700 40px "National Park"', '40px VT323'].map((f) => document.fonts.load(f))).catch(() => {}).then(() => import('./main.js'))
  .then(({ opening, told }) => opening(dice(told))).catch((e) => { console.warn('No 3D here, showing the list.', e); document.body.classList.add('flat'); list.show(); });
