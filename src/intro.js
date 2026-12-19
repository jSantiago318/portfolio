// The opening. Dice fall, squash against the bottom of the window and their number pops out. The last one is yours:
// it is bigger, it makes the others jump, and its paint splashes a hole through to the desk.
// Until the desk has loaded, the small dice keep re-rolling. Runs in a worker, so loading can't make it stutter.
import { add, cross, dot, mul, shape } from './solids.js';

const MAT = '#17605d', INK = '#22302e', CREAM = '#fbf6e9', FALL = 0.45, TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v) => Math.min(1, Math.max(0, v));
const rot = (axis, a) => { const [x, y, z] = axis, c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; };
const turn = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
const tint = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k))).join(' ')})`; };
/** Jumps out, overshoots, settles at 1. */
const pop = (t) => (t <= 0 ? 0 : 1 - Math.exp(-7.5 * t) * Math.cos(17 * t));

/** first: { w, h, dpr, you: [sides, colour], others: colours }. tell('open') when the hole opens, tell('done', stats) at the end. Returns hear({ size, ready, skip }). */
export function run(canvas, first, tell) {
  const g = canvas.getContext('2d');
  if (!g) { tell('open'); tell('done'); return () => {}; }
  let W, H, ready = false, skip = false, now = 0, last = 0, hole = 0, big = null, frames = 0; const slow = [];
  const size = ({ w, h, dpr }) => { W = w; H = h; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(first);

  const dice = [];
  /** Adds a die that starts falling at time t. x: 0 to 1 across the window. */
  function fall(t, sides, colour, x, boss) {
    const d = { s: shape(sides), col: colour[1], pip: colour[2], x, boss, drops: [], hit: t + FALL };
    roll(d);
    d.path = [{ t, d: FALL, kind: 'fall' }];
    land(d, d.hit, 0.46, [1.15, 0.3]);
    dice.push(d);
    return d;
  }
  /** Picks the side it will show, and how it tumbles on the way there. */
  function roll(d) {
    const f = d.s.faces[Math.floor(Math.random() * d.s.faces.length)], a = rnd(0, TAU);
    d.k = f.k;
    d.face = [cross(f.up, f.n), f.up, f.n];
    const tip = d.s.sides === 6 ? [0.42, -0.5] : [0.16, -0.2];
    d.tip = [rot([1, 0, 0], tip[0]), rot([0, 1, 0], tip[1])];
    d.axis = [Math.cos(a) * 0.9, Math.sin(a) * 0.9, Math.sqrt(1 - 0.81)];
    d.way = Math.random() < 0.5 ? -1 : 1;
    d.bits = Array.from({ length: d.boss ? 30 : 13 }, () => [rnd(-0.7, 0.7), rnd(-5, 5), rnd(6, 15), rnd(0.05, 0.16)]);
    d.lumps = Array.from({ length: 5 }, (_, i) => [(i - 2) * 0.55 + rnd(-0.15, 0.15), rnd(0.35, 0.8), rnd(0.1, 0.24)]);
  }
  /** Squash, hop, squash, hop, rest. hops are in die sizes. */
  function land(d, t, amp, hops) {
    for (const h of hops) {
      d.path.push({ t, d: 0.12, kind: 'squash', amp }); t += 0.12;
      const len = 0.4 * Math.sqrt(h); d.path.push({ t, d: len, kind: 'hop', h }); t += len; amp *= 0.5;
    }
    d.path.push({ t, d: 1e9, kind: 'rest', amp });
  }
  const radius = (d) => (d.boss ? Math.min(W * 0.18, H * 0.2) : Math.min(W * 0.085, H * 0.115, 92));

  const { you, others } = first;
  [[0, 6, 0.13], [0.15, 12, 0.87], [0.33, 8, 0.3], [0.5, 10, 0.7]].forEach(([t, sides, x], i) => fall(t, sides, others[i], x));

  function plan() {
    if (hole || big) return;
    if (ready && skip) { hole = now; tell('open'); return; }
    const rest = dice.every((d) => now > d.hit + 0.2);
    if (ready && rest) {
      big = fall(now, you[0], you[1], 0.5, true);
      for (const d of dice) if (d !== big) { const at = big.hit + 0.02; d.path = d.path.filter((p) => p.t < at); d.path.at(-1).d = at - d.path.at(-1).t; land(d, at, 0.3, [0.9, 0.2]); }
    } else if (rest) {
      // Still loading: throw one of them again.
      const idle = dice.filter((d) => d.path.at(-1).kind === 'rest' && now > d.path.at(-1).t + 0.2), d = idle[Math.floor(Math.random() * idle.length)];
      if (!d || now < (plan.next || 0)) return;
      plan.next = now + 0.5;
      const len = 0.62;
      roll(d);
      d.path = [{ t: now, d: 0.1, kind: 'squash', amp: 0.3 }, { t: now + 0.1, d: len, kind: 'hop', h: 3.4, flip: true }];
      d.hit = now + 0.1 + len;
      land(d, d.hit, 0.4, [0.8, 0.2]);
    }
  }

  function place(d) {
    const p = d.path.findLast((q) => now >= q.t), R = radius(d);
    if (!p) return null;
    const u = clamp((now - p.t) / p.d), s = now - d.hit;
    // The spin runs down to nothing at the moment it lands, then it rocks a little.
    const angle = s < 0 ? s * 10 * d.way : 0.42 * Math.exp(-5 * s) * Math.sin(13 * s) * d.way, m = rot(d.axis, angle);
    const at = (v) => turn(m, turn(d.tip[1], turn(d.tip[0], turn(d.face, v))));
    const low = Math.max(...d.s.corners.map((v) => -at(v)[1])) * (R / d.s.size);
    let up = 0, sy = 1;
    if (p.kind === 'fall') { up = (H + R * 2.4) * (1 - (0.2 * u + 0.8 * u * u)); sy = 1 + 0.2 * u; }
    if (p.kind === 'squash') sy = 1 - p.amp * Math.sin(Math.PI * u);
    if (p.kind === 'hop') { up = p.h * R * 4 * u * (1 - u); sy = 1 + 0.12 * Math.abs(1 - 2 * u) * Math.min(1, p.h); }
    if (p.kind === 'rest') { const t = now - p.t; sy = 1 - p.amp * Math.exp(-9 * t) * Math.sin(26 * t); }
    return { R, at, low, up, sy, sx: sy ** -0.8, px: R / d.s.size };
  }
  function draw(d, q) {
    g.save();
    g.translate(d.x * W, H - q.up); g.scale(q.sx, q.sy); g.translate(0, -q.low);
    g.lineJoin = 'round';
    for (const f of d.s.faces) {
      const n = q.at(f.n);
      if (n[2] < 0.01) continue;
      const light = n[0] * -0.35 + n[1] * 0.62 + n[2] * 0.5, shade = light > 0.5 ? (light - 0.5) * 0.5 : (light - 0.5) * 0.62;
      const path = (k) => { g.beginPath(); for (const v of f.ring) { const p = q.at(add(f.c, mul(add(v, mul(f.c, -1)), k))); g.lineTo(p[0] * q.px, -p[1] * q.px); } g.closePath(); };
      // A worn, lighter edge round each side, as on a cast die.
      g.fillStyle = g.strokeStyle = tint(d.col, Math.min(0.5, shade + 0.16)); g.lineWidth = q.R * 0.05; path(0.98); g.fill(); g.stroke();
      g.fillStyle = tint(d.col, Math.max(-0.6, shade)); path(0.88); g.fill();
      for (const mark of f.marks) {
        const c = q.at(mark.c), u = q.at(mark.up), r = q.at(cross(mark.up, f.n));
        g.save();
        g.transform(r[0], -r[1], -u[0], u[1], c[0] * q.px, -c[1] * q.px);
        const px = mark.s * 1.4 * q.px;
        g.fillStyle = d.pip; g.font = `${px}px "Carter One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(mark.k, 0, px * 0.07);
        if (mark.k === 6 || mark.k === 9) g.fillRect(-px * 0.27, px * 0.46, px * 0.54, px * 0.08);
        g.restore();
      }
    }
    g.restore();
  }
  /** Paint on the bottom edge, and the drops it throws up. */
  function splash(d, R) {
    const s = now - d.hit;
    if (s < 0) return;
    g.fillStyle = d.col;
    g.beginPath();
    for (const [x, w, h] of d.lumps) { const k = pop(s * 1.2); g.ellipse(d.x * W + x * R * k, H + 1, w * R * k, h * R * k, 0, 0, TAU); g.closePath(); }
    g.fill();
    for (const [x, vx, vy, r] of d.bits) {
      const y = (-vy * s + 19 * s * s) * R, go = Math.atan2(-vy + 38 * s, vx);
      if (y > R * 0.3) continue;
      g.beginPath(); g.ellipse(d.x * W + (x + vx * s) * R, H + y, r * R * 1.5, r * R, go, 0, TAU); g.fill();
    }
  }
  function shout(d, q) {
    const s = now - d.hit - 0.05;
    if (s <= 0) return;
    const k = pop(s), px = d.boss ? Math.min(W * 0.46, H * 0.44) : q.R * 1.35, rise = 1 - Math.exp(-10 * s);
    const from = H - q.low, to = d.boss ? H * 0.36 : H - q.R * 2.55 - q.up * 0.35;
    g.save();
    g.translate(d.x * W, from + (to - from) * rise); g.rotate(0.3 * Math.exp(-6 * s) * Math.sin(19 * s) * d.way); g.scale(k, k);
    g.font = `${px}px "Carter One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = px * 0.2; g.strokeStyle = INK; g.strokeText(d.k, 0, px * 0.05);
    g.fillStyle = CREAM; g.fillText(d.k, 0, px * 0.05);
    g.restore();
  }
  const blob = (r) => { g.beginPath(); for (let i = 0; i <= 90; i++) { const a = (i / 90) * TAU, k = r * (1 + 0.07 * Math.sin(5 * a + 1) + 0.05 * Math.sin(9 * a + 2) + 0.03 * Math.sin(14 * a)); g.lineTo(W / 2 + Math.cos(a) * k, H * 0.42 + Math.sin(a) * k); } g.fill(); };

  function paint() {
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = MAT; g.fillRect(0, 0, W, H);
    g.save();
    if (big && now > big.hit) { const s = now - big.hit, k = Math.exp(-9 * s) * Math.min(14, H * 0.018); g.translate(0, Math.sin(s * 46) * k); }
    const cell = Math.max(38, W / 28);
    for (let i = 1; i < W / cell; i++) { g.fillStyle = i % 5 ? '#8fd0c21c' : '#a9e0d24a'; g.fillRect(i * cell, 0, i % 5 ? 1 : 2, H); }
    for (let i = 1; i < H / cell; i++) { g.fillStyle = i % 5 ? '#8fd0c21c' : '#a9e0d24a'; g.fillRect(0, i * cell, W, i % 5 ? 1 : 2); }
    const seen = dice.map((d) => [d, place(d)]).filter(([, q]) => q);
    for (const [d, q] of seen) splash(d, q.R);
    for (const [d, q] of seen) draw(d, q);
    for (const [d, q] of seen) shout(d, q);
    g.restore();
    if (!hole) return;
    const far = Math.hypot(W, H) * 0.62, s = now - hole;
    g.fillStyle = you[1][1]; blob(far * Math.min(1.3, 5 * s * s + 0.6 * s));
    const u = Math.max(0, s - 0.13);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; blob(far * (4.6 * u * u + 0.3 * u));
  }
  const next = globalThis.requestAnimationFrame ? (f) => requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
  function frame(ms) {
    const dt = last ? (ms - last) / 1000 : 0;
    last = ms; now += Math.min(0.05, dt); frames++;
    if (frames > 3 && dt > 0.045) slow.push([+now.toFixed(2), Math.round(dt * 1000)]);
    plan();
    if (big && !hole && (now > big.hit + 0.8 || skip)) { hole = now; tell('open'); }
    paint();
    if (hole && now > hole + 0.64) return tell('done', { frames, slow, seconds: +now.toFixed(2) });
    next(frame);
  }
  next(frame);
  return (m) => { if (m.size) size(m.size); if (m.ready) ready = true; if (m.skip) skip = true; };
}
