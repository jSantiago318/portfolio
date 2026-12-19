// The dice picker: six shapes, six colours. On a small screen it folds into one button.
import { icon } from './dice.js';
import { onLang, t } from './lang.js';
import { COLOURS, SIDES, saved } from './solids.js';

const told = [];
let sides, colour;
/** pick(sides, colour) runs on every change. Returns the choice to start with, which this device remembers. The table and the island share one picker. */
export function picker(pick) {
  if (told.push(pick) > 1) return [sides, colour];
  const box = document.querySelector('#dice'), open = box.querySelector('#dice-open'), tray = box.querySelector('#tray');
  [sides, colour] = saved();
  tray.querySelector('.shapes').innerHTML = SIDES.map((n) => `<button type="button" data-n="${n}" aria-label="d${n}">${icon(n)}</button>`).join('');
  tray.querySelector('.paints').innerHTML = COLOURS.map((c) => `<button type="button" data-c="${c[0]}" style="--c:${c[1]}"></button>`).join('');
  const show = () => {
    box.style.setProperty('--die', colour[1]); box.style.setProperty('--pip', colour[2]);
    open.querySelector('span').innerHTML = icon(sides);
    for (const b of tray.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.n ? +b.dataset.n === sides : b.dataset.c === colour[0]);
  };
  const fold = (shut) => { box.classList.toggle('open', !shut); open.setAttribute('aria-expanded', !shut); };
  open.onclick = () => fold(box.classList.contains('open'));
  tray.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.n) sides = +b.dataset.n; else colour = COLOURS.find((c) => c[0] === b.dataset.c);
    show();
    try { localStorage.setItem('die', `${sides} ${colour[0]}`); } catch { /* private window */ }
    for (const f of told) f(sides, colour);
    if (e.detail) b.blur(); // after a click, Space throws the die again instead of pressing this button
    if (b.dataset.n) fold(true);
  };
  onLang(() => { for (const b of tray.querySelectorAll('[data-c]')) b.setAttribute('aria-label', t('colours')[COLOURS.findIndex((c) => c[0] === b.dataset.c)]); });
  show();
  box.hidden = false;
  return [sides, colour];
}
