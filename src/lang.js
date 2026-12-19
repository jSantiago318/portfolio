// English and Spanish.
const words = {
  en: {
    role: 'Software developer in Puerto Rico. Open to work.', hello: 'Hi, I’m Joshua.', lead: 'Full-stack developer: TypeScript, React, Node.js', facts: 'Puerto Rico. English and Spanish. Open to work now.', start: 'Click me', dice: 'Roll the dice', rolling: 'Rolling…', lost: 'The table didn’t load. Check your connection and reload the page.', me: (c) => `You’re the ${c.toLowerCase()} die. Roll to a section.`, toss2: 'to throw, or click a section', drag: 'Drag to roll, or tap a section', done: 'That’s everything. Thanks for looking.', miau: 'Meow', next: 'Next', disk: 'The disk marked keycaps', hint: 'There’s a disk on the desk.', peek: 'There’s a disk under the orange cat.', open: 'Open the disk', reading: 'Reading the disk…', broke: 'The disk didn’t load. Check your connection and reload the page.', eject: 'Eject', you: 'You', soundOn: 'Sound on', soundOff: 'Sound off', painted: (n, all) => `${n} of ${all} keys painted`, cv: 'Résumé', email: 'Email', list: 'Short version', roll: 'to roll,', space: 'Space', toss: 'to throw,', point: 'Click a key to jump there', touch: 'Drag to roll, tap a key to jump there', back: 'Back', pick: 'Pick a die', colours: ['Red', 'Gold', 'Ivory', 'Blue', 'Purple', 'Black'],
    about: 'Full-stack developer: TypeScript and React on the screen, Node.js and PostgreSQL behind it. Based in Puerto Rico (UTC−4), working in English and Spanish, and open to new roles.',
    rules: ['You’re the die.', 'Every key has a sound.'], again: 'to start over',
    rolled: (n) => `You rolled ${n}`, most: (n) => `${n}! The most it can do`, fell: 'Off the table! Roll again.', all: 'You painted the whole island!', other: 'Español', code: 'ES', test: 'Test your typing speed', wpm: 'Words a minute', accuracy: 'Accuracy', best: 'Your best', more: 'New text', begin: 'Start typing. The clock starts with your first key.', result: (n, a) => `${n} words a minute, ${a}% accurate.`, record: 'Your best yet!',
  },
  es: {
    role: 'Desarrollo software en Puerto Rico. Disponible.', hello: 'Hola, soy Joshua.', lead: 'Desarrollo full-stack: TypeScript, React, Node.js', facts: 'Puerto Rico. Español e inglés. Disponible ahora.', start: 'Haz clic', dice: 'Tira los dados', rolling: 'Rodando…', lost: 'La mesa no cargó. Revisa tu conexión y vuelve a cargar la página.', me: (c) => `Eres el dado ${c.toLowerCase()}. Rueda a una sección.`, toss2: 'para tirar, o haz clic en una sección', drag: 'Arrastra para rodar, o toca una sección', done: 'Eso es todo. Gracias por mirar.', miau: 'Miau', next: 'Siguiente', disk: 'El disco que dice keycaps', hint: 'Hay un disco en la mesa.', peek: 'Hay un disco debajo del gato anaranjado.', open: 'Abrir el disco', reading: 'Leyendo el disco…', broke: 'El disco no cargó. Revisa tu conexión y vuelve a cargar la página.', eject: 'Expulsar', you: 'Tú', soundOn: 'Con sonido', soundOff: 'Sin sonido', painted: (n, all) => `${n} de ${all} teclas pintadas`, cv: 'Résumé', email: 'Email', list: 'Versión corta', roll: 'para rodar,', space: 'Espacio', toss: 'para tirar,', point: 'Haz clic en una tecla para saltar', touch: 'Arrastra para rodar, toca una tecla para saltar', back: 'Volver', pick: 'Elige un dado', colours: ['Rojo', 'Dorado', 'Marfil', 'Azul', 'Morado', 'Negro'],
    about: 'Desarrollo full-stack: TypeScript y React en la pantalla, Node.js y PostgreSQL detrás. Desde Puerto Rico (UTC−4), en inglés y español, y con disponibilidad para nuevos puestos.',
    rules: ['Eres el dado.', 'Cada tecla suena distinto.'], again: 'para empezar de nuevo',
    rolled: (n) => `Sacaste ${n}`, most: (n) => `¡${n}! Lo más que da`, fell: '¡Se cayó! Tira otra vez.', all: '¡Pintaste toda la isla!', other: 'English', code: 'EN', test: 'Mide tu velocidad al escribir', wpm: 'Palabras por minuto', accuracy: 'Precisión', best: 'Tu récord', more: 'Otro texto', begin: 'Empieza a escribir. El reloj arranca con tu primera tecla.', result: (n, a) => `${n} palabras por minuto, ${a}% de precisión.`, record: '¡Tu mejor marca!',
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
