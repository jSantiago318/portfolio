// English and Spanish. The ISEF stop switches between them, because interpreting there was the job.
const words = {
  en: {
    role: 'Software developer in Puerto Rico. Open to work.', job: ['Software', 'developer,', 'Puerto Rico'], hire: 'Open to work', cv: 'Résumé', email: 'Email', list: 'Short version', roll: 'to roll,', space: 'Space', toss: 'to throw,', touch: 'Drag to roll, tap to throw', back: 'Back to the desk', pick: 'Pick a die', colours: ['Red', 'Gold', 'Ivory', 'Blue', 'Purple', 'Black'],
    about: 'Full-stack developer: TypeScript and React on the screen, Node.js and PostgreSQL behind it. Based in Puerto Rico (UTC−4), working in English and Spanish, and open to new roles.',
    rules: ['You’re the die.', 'Paint the desk.'], again: 'to start over',
    rolled: (n) => `You rolled ${n}`, most: (n) => `${n}! The most it can do`, natural: 'Natural 20!', worst: 'Critical miss', fell: 'Off the desk! Re-roll.', all: 'You painted it all!', name: 'English', other: 'Español', miau: 'Meow!', test: 'Test your typing speed', right: 'Right-click for a typing test', wpm: 'Words a minute', accuracy: 'Accuracy', best: 'Your best', more: 'New text', begin: 'Start typing. The clock starts with your first key.', result: (n, a) => `${n} words a minute, ${a}% accurate.`, record: 'Your best yet!', locked: 'Locked!', bus: (n) => `Next bus: ${n} min`,
  },
  es: {
    role: 'Desarrollo software en Puerto Rico. Disponible.', job: ['Desarrollo', 'software,', 'Puerto Rico'], hire: 'Disponible', cv: 'Résumé', email: 'Email', list: 'Versión corta', roll: 'para rodar,', space: 'Espacio', toss: 'para tirar,', touch: 'Arrastra para rodar, toca para tirar', back: 'Volver al escritorio', pick: 'Elige un dado', colours: ['Rojo', 'Dorado', 'Marfil', 'Azul', 'Morado', 'Negro'],
    about: 'Desarrollo full-stack: TypeScript y React en la pantalla, Node.js y PostgreSQL detrás. Desde Puerto Rico (UTC−4), en inglés y español, y con disponibilidad para nuevos puestos.',
    rules: ['Eres el dado.', 'Pinta el escritorio.'], again: 'para empezar de nuevo',
    rolled: (n) => `Sacaste ${n}`, most: (n) => `¡${n}! Lo más que da`, natural: '¡20 natural!', worst: 'Fallo crítico', fell: '¡Se cayó! Tira otra vez.', all: '¡Lo pintaste todo!', name: 'Español', other: 'English', miau: '¡Miau!', test: 'Mide tu velocidad al escribir', right: 'Clic derecho para medir tu velocidad', wpm: 'Palabras por minuto', accuracy: 'Precisión', best: 'Tu récord', more: 'Otro texto', begin: 'Empieza a escribir. El reloj arranca con tu primera tecla.', result: (n, a) => `${n} palabras por minuto, ${a}% de precisión.`, record: '¡Tu mejor marca!', locked: '¡Bloqueada!', bus: (n) => `Próxima guagua: ${n} min`,
  },
};
export let lang = 'en';
const subs = [];
export const t = (k, ...a) => { const w = words[lang][k]; return typeof w === 'function' ? w(...a) : w; };
/** A place's words in the current language. */
export const of = (p, k) => (lang === 'es' && p.es[k]) || p[k];
/** A place's words as page code: when and where, the text, short facts and links. short: the version for the plain list. */
export const body = (p, short) => {
  const when = of(p, 'when'), rows = of(p, 'rows'), links = of(p, 'links'), text = (short ? of(p, 'plain') : null) ?? of(p, 'text');
  return `${when ? `<p class="when">${when}</p>` : ''}${text ? `<p>${text}</p>` : ''}${rows ? `<dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}${links ? `<div class="links">${links.map(([text, href]) => `<a href="${href}">${text}</a>`).join('')}</div>` : ''}`;
};
/** Runs now and again on every switch. */
export const onLang = (f) => { subs.push(f); f(); };
export function setLang(l) {
  if (l === lang) return false;
  lang = l;
  document.documentElement.lang = l;
  subs.forEach((f) => f());
  return true;
}
