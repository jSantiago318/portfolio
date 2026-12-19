import { defineConfig } from 'vite';
import { items, reach } from './src/list.js';
import { t } from './src/lang.js';

/** Writes the words into the page, so they are there before any script runs (and for search engines and link previews). */
const words = {
  name: 'words',
  transformIndexHtml: (html) => html
    .replace(/(data-t="(\w+)"[^>]*>)(?=<\/)/g, (tag, _, key) => tag + t(key))
    .replace('<ul></ul>', () => `<ul>${items()}</ul>`)
    .replace('<div class="reach"></div>', () => `<div class="reach">${reach()}</div>`),
};

// The 3D libraries are one big file on purpose: nothing can start without all of it.
export default defineConfig({ plugins: [words], build: { chunkSizeWarningLimit: 6000 } });
