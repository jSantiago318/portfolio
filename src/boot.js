// The words and the plain list are ready before any 3D loads, and are the whole page if 3D can't run.
import { lang, onLang, setLang, t } from './lang.js';
import { items, reach } from './list.js';

const $ = (s) => document.querySelector(s), list = $('#list');
onLang(() => {
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  list.querySelector('ul').innerHTML = items(); list.querySelector('.reach').innerHTML = reach();
});
$('#open-list').onclick = () => list.showModal();
$('#lang').onclick = () => setLang(lang === 'en' ? 'es' : 'en');

// The PC's screen and its keys are drawn with these, so they have to be here first.
Promise.all(['800 40px "National Park"', '700 40px "National Park"', '40px VT323'].map((f) => document.fonts.load(f))).catch(() => {}).then(() => import('./main.js'))
  .catch((e) => { console.warn('No 3D here, showing the list.', e); document.body.classList.add('flat'); list.show(); });
