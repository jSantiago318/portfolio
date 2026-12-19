// Every sound is made here from numbers: key clicks, plucked strings, drums, a coquí. Nothing is downloaded.
const SR = 32000, TAU = Math.PI * 2, rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
const buf = (s) => new Float32Array(Math.ceil(s * SR));
/** Fills a sound from a function of time. */
const fill = (s, f) => { const a = buf(s); for (let i = 0; i < a.length; i++) a[i] = f(i / SR, i); return a; };
const mix = (...l) => { const n = Math.max(...l.map(([a, , at = 0]) => a.length + Math.round(at * SR))), o = new Float32Array(n); for (const [a, g = 1, at = 0] of l) { const s = Math.round(at * SR); for (let i = 0; i < a.length; i++) o[i + s] += a[i] * g; } return o; };
/** Noise through a ring that only lets one pitch through. */
const band = (s, hz, q, env) => { let y1 = 0, y2 = 0; const w = TAU / SR, r = Math.exp((-Math.PI * hz) / q / SR); return fill(s, (t) => { const f = typeof env.hz === 'function' ? env.hz(t) : hz, y = (1 - r) * (rnd(2) - 1) * 3 + 2 * r * Math.cos(f * w) * y1 - r * r * y2; y2 = y1; y1 = y; return y * env(t); }); };
const hit = (k, a = 0.002) => (t) => Math.min(1, t / a) * Math.exp(-t * k);
const tone = (s, hz, env, shape = Math.sin) => { let p = 0; return fill(s, (t) => { p += (TAU * (typeof hz === 'function' ? hz(t) : hz)) / SR; return shape(p) * env(t); }); };
/** A plucked string. */
const pluck = (hz, s = 1.1, bright = 0.6) => { const n = Math.max(2, Math.round(SR / hz)), d = new Float32Array(n), o = buf(s); let last = 0; for (let i = 0; i < n; i++) d[i] = last += (rnd(2) - 1 - last) * bright; for (let i = 0, k = 0; i < o.length; i++, k = (k + 1) % n) { o[i] = d[k]; d[k] = (d[k] + d[(k + 1) % n]) * 0.4985; } const end = o.length; for (let i = 0; i < 900; i++) o[end - 1 - i] *= i / 900; return o; };
const saw = (p) => { const x = (p / TAU) % 1; return x * 2 - 1; };

const D = 146.83, STEPS = [0, 2, 4, 7, 9]; // D major, five notes, so any run of keys sounds in tune
export const pitch = (n) => D * 2 ** (Math.floor(n / 5) + STEPS[((n % 5) + 5) % 5] / 12);

const MAKE = {
  // Four kinds of switch
  click: (v) => { const body = [190, 240, 150, 300][v % 4] * rnd(1.08, 0.94), snap = [2600, 3600, 1500, 4400][v % 4]; return mix([band(0.05, snap, 3, hit(130)), 1.1], [tone(0.09, body, hit(60)), 0.55], [band(0.03, snap * 1.4, 4, hit(200)), 0.5, 0.018]); },
  up: (v) => mix([band(0.03, [3800, 4600, 2300, 5200][v % 4], 4, hit(210)), 0.5], [tone(0.04, 330, hit(120)), 0.12]),
  big: () => mix([band(0.07, 900, 2, hit(70)), 1], [tone(0.16, (t) => 120 - 160 * t, hit(26)), 0.9]),
  // Notes. v is the step of the scale
  cuatro: (v) => { const f = pitch(v); return mix([pluck(f * 2, 1.1, 0.7), 0.6], [pluck(f * 2.006, 1.1, 0.7), 0.5, 0.004], [pluck(f, 1.1, 0.5), 0.35]); },
  marimba: (v) => { const f = pitch(v) * 2; return mix([tone(0.7, f, hit(7)), 0.6], [tone(0.2, f * 3.98, hit(34)), 0.22], [band(0.02, 1800, 2, hit(220)), 0.3]); },
  box: (v) => { const f = pitch(v) * 4; return mix([tone(0.9, f, hit(5)), 0.34], [tone(0.5, f * 2.76, hit(11)), 0.12], [tone(0.2, f * 5.4, hit(30)), 0.07]); },
  bass: (v) => { const f = pitch(v) * 0.5; return mix([pluck(f, 0.9, 0.25), 1.1], [tone(0.5, f, hit(6)), 0.4]); },
  // Things
  coqui: () => { const k = rnd(1.06, 0.95), e = (s) => (t) => Math.sin(Math.PI * Math.min(1, t / s)) ** 0.6; return mix([tone(0.1, 1180 * k, e(0.1)), 0.34], [tone(0.2, (t) => (1950 + 3000 * Math.min(0.13, t)) * k, e(0.2)), 0.42, 0.17]); },
  wave: () => { let l = 0; return fill(1.7, (t) => { const a = 0.03 + 0.2 * Math.sin(Math.PI * Math.min(1, t / 1.7)) ** 2; l += (rnd(2) - 1 - l) * a; return l * Math.sin(Math.PI * Math.min(1, t / 1.7)) ** 1.5 * 1.5; }); },
  shell: () => tone(0.9, (t) => 196 + 6 * Math.sin(t * 30) - 40 * Math.exp(-t * 18), (t) => Math.min(1, t / 0.09) * Math.min(1, Math.max(0, 0.9 - t) / 0.25) * 0.3, (p) => Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.22 * Math.sin(3 * p)),
  fish: () => mix(...[0, 0.1, 0.17].map((at, i) => [tone(0.09, (t) => 320 + i * 130 + 5200 * t, hit(28, 0.006)), 0.5, at])),
  sun: () => mix(...[0, 2, 4, 5, 7].map((n, i) => [pluck(pitch(n + 5), 1.2, 0.75), 0.34, i * 0.028])),
  palm: () => mix(...[0, 0.13, 0.24].map((at) => [band(0.4, rnd(5200, 3800), 1.2, (t) => Math.sin(Math.PI * Math.min(1, t / 0.4)) ** 2), 0.5, at])),
  coffee: () => mix(...Array.from({ length: 6 }, (_, i) => [tone(0.08, (t) => 260 + i * 45 + 1700 * t, hit(34, 0.008)), 0.42, i * 0.075 + rnd(0.02)])),
  rain: () => mix(...Array.from({ length: 9 }, () => [tone(0.05, rnd(2600, 1300), hit(90)), rnd(0.3, 0.1), rnd(0.5)])),
  drum: () => mix([tone(0.42, (t) => 88 + 90 * Math.exp(-t * 34), hit(9)), 1], [band(0.05, 1200, 1.5, hit(95)), 0.6]),
  guiro: () => fill(0.42, (t) => { const s = t < 0.26 ? t : t - 0.28, k = (s * 74) % 1; return s < 0 || t > 0.4 ? 0 : (rnd(2) - 1) * Math.exp(-k * 7) * 0.34 * (t < 0.26 ? 0.5 + t * 2 : 1); }),
  maraca: () => mix(...[0, 0.12, 0.24].map((at, i) => [band(0.07, 6800, 1.3, hit(48, 0.012)), i === 2 ? 1.2 : 0.8, at])),
  bell: () => mix([tone(0.5, 562, hit(13), (p) => Math.sign(Math.sin(p)) * 0.3 + Math.sin(p) * 0.5), 0.34], [tone(0.4, 845, hit(16), (p) => Math.sign(Math.sin(p)) * 0.3 + Math.sin(p) * 0.5), 0.3]),
  cat: () => { const k = rnd(1.25, 0.9), L = 0.52, env = (t) => Math.sin(Math.PI * Math.min(1, t / L)) ** 0.7; let a1 = 0, a2 = 0, p = 0; return fill(L, (t) => { p += (TAU * (430 + 250 * Math.sin(Math.PI * Math.min(1, t / 0.4)) ** 1.4) * k) / SR; const x = saw(p) * 0.4 + Math.sin(p) * 0.3, f = 900 + 1500 * Math.sin(Math.PI * (t / L)), w = 2 * Math.sin((Math.PI * f) / SR); a1 += w * (x - a1 * 0.28 - a2); a2 += w * a1; return (a1 * 0.5 + x * 0.12) * env(t) * 0.6; }); },
  star: () => mix(...[10, 12, 14, 17].map((n, i) => [MAKE.box(n), 0.7, i * 0.06])),
  flower: () => mix([MAKE.box(10), 0.8], [MAKE.box(12), 0.7, 0.09], [MAKE.box(14), 0.7, 0.18]),
  // The dice
  dice: (v) => mix([band(0.06, 1500 + v * 130, 3, hit(90)), 1.1], [tone(0.16, (t) => 210 - v * 8 - 300 * t, hit(24)), 0.9]),
  boom: () => mix([tone(0.7, (t) => 46 + 110 * Math.exp(-t * 20), hit(6)), 1.1], [band(0.12, 800, 1, hit(38)), 0.9]),
};
export const KINDS = Object.keys(MAKE);
export const render = (kind, v = 0) => { const a = MAKE[kind](v); let top = 0; for (const x of a) top = Math.max(top, Math.abs(x)); const k = top > 0.95 ? 0.95 / top : 1; for (let i = 0; i < a.length; i++) a[i] *= k * Math.min(1, (a.length - 1 - i) / 160); return a; };

let ctx, out, on = true, live = 0; const made = {}, last = {};
try { on = localStorage.getItem('sound') !== 'off'; } catch { /* private window */ }
export const sound = {
  get on() { return on; }, get count() { return live; }, get state() { return ctx?.state; },
  /** Needs a click or a key first: browsers keep a page silent until then. */
  start() { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.gain.value = on ? 0.5 : 0; const c = ctx.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; out.connect(c); c.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); },
  flip() { on = !on; sound.start(); if (out) out.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.02); try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch { /* private window */ } return on; },
  /** Plays a sound. gap: the least time between two of the same kind. */
  play(kind, { v = 0, gain = 1, pan = 0, rate = 1, gap = 0, at = 0 } = {}) {
    if (!ctx || !on || document.hidden || live > 26) return false;
    const now = ctx.currentTime; if (gap && now - (last[kind] ?? -9) < gap) return false; last[kind] = now;
    const id = kind + v, list = (made[id] ||= []); if (!list.length || (list.length < 2 && Math.random() < 0.3)) { const a = render(kind, v), b = ctx.createBuffer(1, a.length, SR); b.copyToChannel(a, 0); list.push(b); }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = list[(Math.random() * list.length) | 0]; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, pan)); g.connect(p); p.connect(out); } else g.connect(out);
    live++; s.onended = () => live--; s.start(now + at); return true;
  },
};
