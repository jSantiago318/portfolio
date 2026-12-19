import font from './assets/national-park-latin-800-normal.woff2?url';
import { run } from './intro.js';

// The lettering loads with the page; the dice wait here until somebody clicks.
const face = new FontFace('National Park', `url(${font})`, { weight: '800' });
face.load().then((f) => self.fonts.add(f)).catch(() => {});
let canvas, hear;
onmessage = ({ data }) => {
  if (data.canvas) canvas = data.canvas;
  else if (data.go) { hear = run(canvas, data.go, (what, stats) => postMessage({ what, stats })); hear({ ready: true }); }
  else hear?.(data);
};
