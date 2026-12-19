// The typing test: type a short text, see your words per minute. The keys of the PC, or of the small keyboard on the table, go down with yours.
import { lang, t } from './lang.js';

const TEXTS = {
  en: [
    'Roll a die across the table and see what number comes up. Each letter you type in here also goes down on the keyboard below.',
    'Painting a keycap takes patience. Sand it, prime it, brush on thin coats, let each one dry, and seal it before it goes back on the board.',
    'The bus is late, the coffee is hot, and two cats are asleep on the keyboard. There is still time to fix one more bug before lunch.',
  ],
  es: [
    'Rueda el dado por la mesa y mira qué número sale. Cada letra que escribes aquí baja también en el teclado de abajo.',
    'Pintar una tecla pide paciencia. Lija, prepara la base, pinta capas finas, deja secar cada una y séllala antes de ponerla en su sitio.',
    'La guagua viene tarde, el café está caliente y dos gatos duermen sobre el teclado. Queda tiempo para arreglar un error antes de almorzar.',
  ],
};
/** Letters compare without accents, so a US keyboard can type the Spanish ones. */
const bare = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'");
const $ = (s) => document.querySelector('#typing ' + s);

/** board: the keyboard whose keys go down, with tap() and wave(). ready() runs just before the first text shows. */
export function typingTest(board, ready) {
  const box = document.querySelector('#typing'), input = $('input'), copy = $('.copy p'), say = $('.say');
  let text = '', typed = '', turn = Math.floor(Math.random() * 3), start = 0, end = 0, hits = 0, misses = 0, ticking = 0, best = 0;
  try { best = +localStorage.getItem('wpm') || 0; } catch { /* private window */ }
  const right = () => [...typed].filter((c, i) => bare(c) === bare(text[i])).length;
  const wpm = () => { const ms = (end || performance.now()) - start; return start && (end || ms > 1500) ? Math.round(right() / 5 / (ms / 60000)) : 0; };
  const accuracy = () => (hits + misses ? Math.round((100 * hits) / (hits + misses)) : 100);
  const score = () => { $('.wpm').textContent = wpm(); $('.right').textContent = accuracy() + '%'; $('.best').textContent = best || '–'; };
  const draw = () => { [...copy.children].forEach((s, i) => { s.className = i < typed.length ? (bare(typed[i]) === bare(text[i]) ? 'ok' : 'no') : i === typed.length && !end ? 'at' : ''; }); score(); };
  const stop = () => { clearInterval(ticking); ticking = 0; };

  function fresh() {
    stop();
    text = TEXTS[lang][turn++ % TEXTS[lang].length];
    typed = input.value = ''; start = end = hits = misses = 0; input.readOnly = false;
    copy.replaceChildren(...[...text].map((c) => Object.assign(document.createElement('span'), { textContent: c })));
    input.setAttribute('aria-label', text);
    say.textContent = t('begin');
    draw();
    input.focus();
  }
  function finish() {
    end = performance.now(); stop(); input.readOnly = true;
    const n = wpm(), record = n > best;
    if (record) { best = n; try { localStorage.setItem('wpm', n); } catch { /* private window */ } }
    say.textContent = t('result', n, accuracy()) + (record ? ' ' + t('record') : '');
    board.wave();
    setTimeout(() => { if (end && document.activeElement === input) $('.more').focus(); }, 700); // late keys don't press the button
  }
  input.addEventListener('beforeinput', (e) => { if (/Paste|Drop/.test(e.inputType)) e.preventDefault(); });
  input.addEventListener('input', () => {
    const now = input.value.normalize('NFC').slice(0, text.length), last = now.at(-1);
    if (end || (last && '´`¨^~'.includes(last))) return; // half of an accented letter: wait for the rest
    if (!start && now) { start = performance.now(); ticking = setInterval(score, 250); say.textContent = ''; }
    if (now.length < typed.length) board.tap('Del');
    for (let i = typed.length; i < now.length; i++) {
      if (bare(now[i]) === bare(text[i])) hits++; else misses++;
      if (/\p{Lu}/u.test(now[i])) board.tap('Shift');
      board.tap(bare(now[i]).toUpperCase());
    }
    typed = now;
    if (typed.length === text.length) finish();
    draw();
  });
  input.addEventListener('keydown', (e) => { if (/^(Arrow|Home|End|Page)/.test(e.key)) e.preventDefault(); });
  const tail = () => input.setSelectionRange(input.value.length, input.value.length);
  input.addEventListener('focus', tail); input.addEventListener('click', tail);
  $('.more').onclick = fresh;
  box.addEventListener('close', () => { stop(); document.body.classList.remove('practice'); });
  return { get on() { return box.open; }, open() { if (box.open) return; document.body.classList.add('practice'); box.showModal(); ready(); fresh(); } };
}
