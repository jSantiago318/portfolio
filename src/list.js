// The short version: everything on the island as plain text. The page and the build both use it.
import { body, of } from './lang.js';
import { places } from './places.js';

const find = (id) => places.find((p) => p.id === id);
export const items = () => ['work', 'research', 'projects', 'skills', 'education', 'isef', 'hobbies'].map(find).map((p) => `<li><h3>${of(p, 'title')}</h3>${body(p, true)}</li>`).join('');
export const reach = () => body({ es: {}, links: of(find('contact'), 'links') });
