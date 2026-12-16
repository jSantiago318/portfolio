// Writes the rendered page into dist/index.html, so every word is in the HTML before JavaScript runs.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const { render } = await import(pathToFileURL(resolve(root, 'dist-ssr/entry-server.js')).href);
const file = resolve(root, 'dist/index.html');
const html = readFileSync(file, 'utf8');
if (!html.includes('<!--app-->')) throw new Error('dist/index.html has no <!--app--> marker');
writeFileSync(file, html.replace('<!--app-->', render()));
rmSync(resolve(root, 'dist-ssr'), { recursive: true, force: true });
console.log('prerendered dist/index.html');
