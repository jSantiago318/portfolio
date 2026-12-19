// The falling dice, drawn on their own thread. Any click or key while they fall skips them.
import { COLOURS, saved } from './solids.js';

const TEST = location.search.includes('test'), ORDER = 'gold blue purple ivory red';
/** Gets the dice ready. go() drops them, and they keep bouncing until ready() says there is something to open onto. told() hears 'hit' for each one, and 'cover' when the screen is full. */
export function dice(told) {
  const canvas = Object.assign(document.createElement('canvas'), { id: 'intro', hidden: true }), now = () => ({ w: innerWidth, h: innerHeight, dpr: Math.min(2, devicePixelRatio) });
  let worker, hear = () => {}, set = false, broke = false; canvas.setAttribute('aria-hidden', 'true'); document.body.append(canvas);
  if (canvas.transferControlToOffscreen) { worker = new Worker(new URL('./intro.worker.js', import.meta.url), { type: 'module' }); const off = canvas.transferControlToOffscreen(); worker.postMessage({ canvas: off }, [off]); }
  const skip = (e) => { if (!e.repeat) hear({ skip: true }); }, size = () => hear({ size: now() }), stop = () => { canvas.remove(); worker?.terminate(); removeEventListener('keydown', skip); removeEventListener('resize', size); };
  const tell = (what, more) => { if (what === 'done') { if (TEST) window.__intro = more; stop(); } else told(what, more); }, fail = () => { broke = true; stop(); if (set) told('cover'); };
  return {
    stop,
    go() {
      const you = saved(), first = { ...now(), you, others: COLOURS.filter((c) => c !== you[1] && c[0] !== 'black').sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0])) };
      canvas.hidden = false;
      if (worker) { hear = (m) => worker.postMessage(m); worker.onmessage = ({ data }) => tell(data.what, data.stats); worker.onerror = fail; worker.postMessage({ go: first }); }
      else import('./intro.js').then(({ run }) => { hear = run(canvas, first, tell); if (set) hear({ ready: true }); }).catch(fail);
      setTimeout(() => { if (!canvas.isConnected) return; canvas.addEventListener('pointerdown', skip); addEventListener('keydown', skip); }, 350); addEventListener('resize', size);
    },
    ready() { set = true; if (broke) told('cover'); else hear({ ready: true }); },
  };
}
