import { memo, useEffect, useRef, type CSSProperties } from 'react';
import { MEDIA } from './content';

/*
 * Cats on the ledges. The page's ink rules are ledges; a few cats from the
 * Typing Kitties asset library (Pet Cats Pack, CC0) live on them.
 * One sprite pixel is 2 CSS px, the same size as the grain in the ground.
 * Decorative: hidden from assistive tech, still with reduced motion, paused off-screen.
 */

const S = 2;               // CSS px per sprite pixel
const FW = 50 * S;         // frame width
const ROW = 18 * S;        // each atlas row is the 18 px band the cats live in (rows 14–31 of the frame)
const SPEED = 26;          // walking speed, CSS px per second
const MIN_X = -11 * S;     // the cat's body starts 11 px into its frame
const RIGHT = 39 * S;      // and ends 39 px in

type Anim = 'walk' | 'sit' | 'idle' | 'lick' | 'groom' | 'itch' | 'liedown' | 'sleep' | 'sprawl' | 'stretch' | 'meow';
const ANIM: Record<Anim, { row: number; n: number; fps: number }> = {
  walk: { row: 0, n: 8, fps: 8 },
  sit: { row: 1, n: 1, fps: 1 },
  idle: { row: 2, n: 10, fps: 6 },
  lick: { row: 3, n: 5, fps: 5 },
  groom: { row: 4, n: 5, fps: 5 },
  itch: { row: 5, n: 2, fps: 8 },
  liedown: { row: 6, n: 8, fps: 8 },
  sleep: { row: 7, n: 1, fps: 1 },
  sprawl: { row: 8, n: 1, fps: 1 },
  stretch: { row: 9, n: 13, fps: 9 },
  meow: { row: 10, n: 4, fps: 6 },
};

type Pose = 'stand' | 'sit' | 'lie';
type Step = { a: Anim; ms: number; once?: boolean; rev?: boolean; to?: number };
export type Mood = 'walker' | 'sitter' | 'sleeper';

const once = (a: Anim, rev = false): Step => ({ a, ms: (ANIM[a].n / ANIM[a].fps) * 1000, once: true, rev });
const hold = (a: Anim, lo: number, hi: number): Step => ({ a, ms: lo + Math.random() * (hi - lo) });
const loops = (a: Anim, k: number): Step => ({ a, ms: (k * ANIM[a].n / ANIM[a].fps) * 1000 });

function poseAfter(s: Step): Pose {
  if (s.a === 'liedown') return s.rev ? 'stand' : 'lie';
  if (s.a === 'sit' || s.a === 'lick' || s.a === 'itch') return 'sit';
  if (s.a === 'sleep' || s.a === 'sprawl' || s.a === 'groom') return 'lie';
  return 'stand';
}

/** What a cat does next, by temperament. Short plans, re-planned when they run out. */
function plan(mood: Mood, pose: Pose, x: number, min: number, max: number): Step[] {
  const r = Math.random();
  const walk = (reach: number): Step[] => {
    let to = x + (Math.random() < 0.5 ? -1 : 1) * (60 + Math.random() * reach);
    if (to < min || to > max) to = x + (x - to);              // turn round at the end of its stretch
    to = Math.max(min, Math.min(max, to));
    return [{ a: 'walk', ms: 0, to: Math.round(to / S) * S }, loops('idle', 1)];
  };
  if (pose === 'lie') {
    if (mood === 'sleeper' && r < 0.55) return [hold('sleep', 18000, 40000)];
    if (mood === 'sleeper' && r < 0.75) return [hold('sprawl', 14000, 30000)];
    if (mood === 'sleeper' && r < 0.85) return [loops('groom', 2), hold('sleep', 8000, 16000)];
    return [once('liedown', true), once('stretch')];
  }
  if (pose === 'sit') {
    if (r < 0.3) return [loops('lick', 2), hold('sit', 3000, 6000)];
    if (r < 0.45) return [loops('itch', 6), hold('sit', 2000, 4000)];
    if (mood === 'sitter' && r < 0.8) return [hold('sit', 6000, 12000)];
    return [loops('idle', 1)];
  }
  // standing
  if (mood === 'walker') {
    if (r < 0.55) return walk(220);
    if (r < 0.78) return [hold('sit', 4000, 9000)];
    if (r < 0.88) return [once('stretch')];
    return [once('liedown'), hold('sleep', 10000, 22000)];
  }
  if (mood === 'sitter') {
    if (r < 0.4) return walk(120);
    if (r < 0.85) return [hold('sit', 8000, 14000)];
    return [once('liedown'), hold('sleep', 12000, 24000)];
  }
  if (r < 0.45) return [once('stretch'), ...walk(100)];
  return [once('liedown'), hold('sleep', 20000, 40000)];
}

const FIRST: Record<Mood, Anim> = { walker: 'sit', sitter: 'sit', sleeper: 'sleep' };

/** Where a cat lives on its ledge, as fractions of the ledge: wide (≥1024px, two columns) and narrow layouts. */
export type Place = { wide: { at: number; lo: number; hi: number }; narrow: { at: number; lo: number; hi: number } };

/**
 * A cat standing on the rule its parent draws as border-top. `face` 1 looks right, -1 left.
 * Pass `place` as a module-level constant so its identity is stable across renders.
 */
export const LedgeCat = memo(function LedgeCat({ coat, darkCoat, mood, place, face = -1 }: { coat: number; darkCoat?: number; mood: Mood; place: Place; face?: 1 | -1 }) {
  const ref = useRef<HTMLDivElement>(null);
  const poke = useRef<() => void>(() => {});
  const first = ANIM[FIRST[mood]];

  useEffect(() => {
    const el = ref.current;
    const ledge = el?.parentElement;
    if (!el || !ledge) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const wide = matchMedia('(min-width: 1024px)');
    let w = ledge.clientWidth;
    const zone = () => {
      const z = wide.matches ? place.wide : place.narrow;
      const lo = Math.max(MIN_X, z.lo * w - FW / 2);
      return [lo, Math.max(lo, Math.min(w - RIGHT, z.hi * w - FW / 2))] as const;
    };
    let xf = Math.round(el.offsetLeft / S) * S;                // where the CSS put it before any script
    let dir: number = face;
    let step: Step = hold(FIRST[mood], 2500, 5000);
    let pose: Pose = poseAfter(step);
    let queue: Step[] = [];
    let t0 = performance.now();
    let last = t0;
    let raf = 0;
    let visible = false;
    let drawn = '';

    const draw = (frame: number) => {
      const x = Math.round(xf / S) * S;
      const key = `${x}|${dir}|${step.a}|${frame}`;
      if (key === drawn) return;
      drawn = key;
      el.style.left = '0px';
      el.style.transform = `translateX(${x}px) scaleX(${dir})`;
      el.style.backgroundPosition = `${-frame * FW}px ${-ANIM[step.a].row * ROW}px`;
    };
    const next = (now: number) => {
      pose = poseAfter(step);
      if (!queue.length) { const [lo, hi] = zone(); queue = plan(mood, pose, xf, lo, hi); }
      step = queue.shift()!;
      if (step.to !== undefined && step.to !== xf) dir = step.to < xf ? -1 : 1;
      t0 = now;
    };
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      const s = ANIM[step.a];
      const k = Math.floor(((now - t0) * s.fps) / 1000);
      let done = false;
      let frame = step.once ? Math.min(k, s.n - 1) : k % s.n;
      if (step.rev) frame = s.n - 1 - frame;
      if (step.a === 'walk' && step.to !== undefined) {
        xf += dir * SPEED * (dt / 1000);
        if ((dir > 0 && xf >= step.to) || (dir < 0 && xf <= step.to)) { xf = step.to; done = true; }
      } else done = now - t0 >= step.ms;
      draw(frame);
      if (done) next(now);
      raf = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (!visible || reduce.matches) return;
      last = performance.now();
      t0 = last;
      raf = requestAnimationFrame(tick);
    };

    poke.current = () => {
      if (reduce.matches || pose === 'lie' || step.a === 'liedown' || step.a === 'meow') return; // let sleeping cats lie
      if (step.a === 'walk') queue.unshift({ ...step });
      else queue.unshift(pose === 'sit' ? hold('sit', 1500, 3000) : loops('idle', 1));
      step = once('meow');
      t0 = performance.now();
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { rootMargin: '80px' });
    const ro = new ResizeObserver(() => {
      w = ledge.clientWidth;
      const [lo, hi] = zone();
      xf = Math.round(Math.max(lo, Math.min(hi, xf)) / S) * S;
      if (step.to !== undefined) step.to = Math.max(lo, Math.min(hi, step.to));
      drawn = '';
    });
    io.observe(ledge);
    ro.observe(ledge);
    reduce.addEventListener('change', run);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); reduce.removeEventListener('change', run); };
  }, [place, face, mood]);

  const style = {
    '--coat': `url(${MEDIA}cats/cat-${coat}.png)`,
    ...(darkCoat ? { '--coat-dark': `url(${MEDIA}cats/cat-${darkCoat}.png)` } : {}),
    '--at-w': `${place.wide.at * 100}%`,
    '--at-n': `${place.narrow.at * 100}%`,
    transform: `scaleX(${face})`,
    backgroundPosition: `0px ${-first.row * ROW}px`,
  } as CSSProperties;

  return (
    <div className="ledge no-print" aria-hidden="true">
      <div ref={ref} className="cat" data-dark={darkCoat ? '' : undefined} style={style}>
        <span
          className="cat-hit"
          onPointerEnter={(e) => { if (e.pointerType === 'mouse') poke.current(); }}
          onPointerDown={(e) => { if (e.pointerType !== 'mouse') poke.current(); }}
        />
      </div>
    </div>
  );
});
