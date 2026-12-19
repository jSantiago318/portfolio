import font from '@fontsource/carter-one/files/carter-one-latin-400-normal.woff2?url';
import { run } from './intro.js';

// Wait a moment for the lettering, but never hold the dice up for it.
const face = new FontFace('Carter One', `url(${font})`);
const lettering = Promise.race([face.load().then((f) => self.fonts.add(f)).catch(() => {}), new Promise((go) => setTimeout(go, 500))]);
let hear, early = {};
onmessage = async ({ data }) => {
  if (!data.canvas) return hear ? hear(data) : Object.assign(early, data);
  await lettering;
  hear = run(data.canvas, data, (what, stats) => postMessage({ what, stats }));
  hear(early);
};
