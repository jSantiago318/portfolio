// The words and the plain list are ready before any 3D loads, and are the whole page if 3D can't run.
import '@fontsource/carter-one/latin-400.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import { lang, onLang, setLang, t } from './lang.js';
import { items, reach } from './list.js';
import { COLOURS, saved } from './solids.js';

const list = document.querySelector('#list'), testing = location.search.includes('test'); // ?test opens the page up to scripts/play.mjs
onLang(() => {
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  list.querySelector('ul').innerHTML = items();
  list.querySelector('.reach').innerHTML = reach();
});
document.querySelector('#open-list').onclick = () => list.showModal();
document.querySelector('#lang').onclick = () => setLang(lang === 'en' ? 'es' : 'en');

/** The falling dice. Any click or key skips them. Not shown with motion turned off, or when coming back to the page. */
function opening() {
  const canvas = document.querySelector('#intro'), end = () => { canvas.remove(); worker?.terminate(); removeEventListener('keydown', skip); removeEventListener('resize', size); };
  let worker, drop, hear = () => {};
  const skip = () => hear({ skip: true }), now = () => ({ w: innerWidth, h: innerHeight, dpr: Math.min(2, devicePixelRatio) }), size = () => hear({ size: now() });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') { document.body.classList.add('plain'); end(); return { ready() {}, end }; }
  const you = saved(), first = { ...now(), you, others: COLOURS.filter((c) => c !== you[1] && c[0] !== 'black').sort((a, b) => 'gold blue purple ivory red'.indexOf(a[0]) - 'gold blue purple ivory red'.indexOf(b[0])) };
  const tell = (what, stats) => { if (what === 'open') drop?.(); else { if (testing) window.__intro = stats; end(); } };
  if (canvas.transferControlToOffscreen) {
    worker = new Worker(new URL('./intro.worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => tell(data.what, data.stats);
    worker.onerror = end;
    const off = canvas.transferControlToOffscreen();
    worker.postMessage({ canvas: off, ...first }, [off]);
    hear = (m) => worker.postMessage(m);
  } else import('./intro.js').then(({ run }) => { hear = run(canvas, first, tell); if (drop) hear({ ready: true }); });
  canvas.addEventListener('pointerdown', skip);
  addEventListener('keydown', skip);
  addEventListener('resize', size);
  return { ready(f) { drop = f; hear({ ready: true }); }, end };
}
const dice = opening();
import('./main.js').then(({ drop }) => dice.ready(drop)).catch((e) => { console.warn('No 3D here, showing the list.', e); dice.end(); document.body.classList.add('flat'); list.show(); });
