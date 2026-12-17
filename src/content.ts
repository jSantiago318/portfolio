// Every word on the site lives here. Source: Joshua's résumé PDF of 8 Dec 2026, plus what his briefs confirm.
// v6 (2026-12-16): short, about 130 visible words. Experience and education live in the résumé PDF.
// Joshua still works at Oxford Tutors: keep it general. No internal systems, vendors, team size or reporting lines.

export const EMAIL = 'joshuasantiago111@gmail.com';
const BASE = import.meta.env.BASE_URL;
export const RESUME = `${BASE}resume.pdf`;
export const MEDIA = `${BASE}media/`;

export const links = {
  github: 'https://github.com/jSantiago318',
  linkedin: 'https://www.linkedin.com/in/josantiagoiba',
  orcid: 'https://orcid.org/0000-0001-9472-8104',
  stackoverflow: 'https://stackoverflow.com/users/7696261/joshua-santiago',
  typingKitties: 'https://www.typingkitties.com',
  // TODO(v6): swap for the new Worker URL once the El Rebajón session reports it live.
  rebajon: 'https://elrebajon-9nd.pages.dev',
  transitCode: 'https://github.com/jSantiago318/mayaguez-OneBusAway-implementation',
};

export const hero = {
  byline: 'Software developer in Puerto Rico',
  name: 'Joshua Santiago Ibarra',
  line: 'I build web software end to end, from the database to the screen. I work at Oxford Tutors, and I’m open to new roles.',
};

export type ShopId = 'rebajon' | 'kitties' | 'transit';

// TODO(v6): check the El Rebajón line against the blurb its session reports.
export const shops: { id: ShopId; title: string; line: string; cta: string; href: string }[] = [
  { id: 'rebajon', title: 'El Rebajón', line: 'Free menus for Puerto Rico’s food places, town by town.', cta: 'Open it', href: links.rebajon },
  { id: 'kitties', title: 'Typing Kitties', line: 'A browser typing game on my own engine. Type a word, a cat comes.', cta: 'Play it', href: links.typingKitties },
  { id: 'transit', title: 'Mayagüez bus tracking', line: 'Real-time buses, 2020⁠–⁠24: OneBusAway, a rider app and three U.S. DOT reports.', cta: 'See the code', href: links.transitCode },
];

export const timeline = 'Before Oxford Tutors: Holberton School (2026) and four years of research at UPR Mayagüez.';
export const offClock = 'Off the clock: judo and wrestling, with Pan American and Central American titles. Tabletop games and painted miniatures.';
export const weather = 'Weather in Mayagüez: hot, with a chance of cats.';
export const hint = { keys: 'psst… type any word, and a cat walks out.', touch: 'psst… tap the sidewalk, and a cat walks out.' };

// Words a passer-by cat may carry when someone taps instead of types.
export const tapWords = ['hola', 'miau', 'wepa', 'coquí', 'café', 'deploy', 'buenas', 'pa’lante'];
