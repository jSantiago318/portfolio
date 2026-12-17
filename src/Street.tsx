// The street: three shops (one per project) drawn in pixel art, cats that live on it,
// and the cats you call by typing a word or tapping the sidewalk. Art is 360×92 "street pixels";
// CSS scales it by a whole number (--s: 2, 3 or 4) so every pixel stays square. Everything is on that grid.
// Cats: Pet Cats Pack (CC0). Rows of the atlas: 0 walk, 1 sit, 2 idle, 7 sleep, 10 meow.
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { MEDIA, shops, tapWords } from './content';

type Anim = 'walk' | 'sit' | 'idle' | 'sleep' | 'meow';
const ROWS: Record<Anim, readonly [row: number, frames: number, fps: number]> = {
  walk: [0, 8, 10], sit: [1, 1, 1], idle: [2, 10, 6], sleep: [7, 1, 1], meow: [10, 4, 6],
};
const SPEED = 36; // street pixels per second
// where each pose's pixels sit inside its 50×18 frame (measured from the Pet Cats Pack sheets)
const EXTENT: Record<Anim, readonly [left: number, right: number]> = { walk: [11, 35], sit: [18, 31], idle: [14, 35], sleep: [19, 34], meow: [16, 35] };
const SIDEWALK = 86; // where feet land
const LANE = 75; // top of a cat's word: the first street row below every window and sign
const MAX_CALLED = 5;
const DOORS = [5, 151, 275]; // a cat's x when it stands in the colmado door, the café front, the bus shelter
const coat = (n: number) => `url(${MEDIA}cats/cat-${n}.png)`;

// Power lines: sagging cables drawn as 1-pixel steps, pole to pole.
const cable = (y0: number, sag: number) => {
  const out: [number, number, number][] = [];
  let start = 3, prev = y0;
  for (let x = 3; x <= 357; x++) {
    const y = Math.round(y0 + sag * Math.sin((Math.PI * (x - 3)) / 354));
    if (y !== prev) { out.push([start, prev, x - start]); start = x; prev = y; }
  }
  out.push([start, prev, 358 - start]);
  return out;
};
const CABLES = [...cable(4, 7), ...cable(8, 6)];

// The d20, 10×10: outline, red faces, the cream-edged front triangle.
// an 11×11 d20 showing its 20: red body, lighter facet edges, cream digits
const D20 = ['...ooooo...', '.oolrrrloo.', 'orlrrrrrlro', 'orcccrcccro', 'orrrcrcrcro', 'orcccrcrcro', 'orcrrrcrcro', 'orcccrcccro', 'orlrrrrrlro', '.oolrrrloo.', '...ooooo...'];
const D20_FILL: Record<string, string> = { o: '#120C24', r: '#E8534F', c: '#FFF4E6', l: '#F27A6E' };
const D20_RECTS = D20.flatMap((row, y) => {
  const runs: { x: number; y: number; w: number; f: string }[] = [];
  for (let x = 0; x < row.length; x++) {
    const ch = row[x];
    if (ch === '.') continue;
    const last = runs[runs.length - 1];
    if (last && last.f === D20_FILL[ch] && last.x + last.w === x) last.w++;
    else runs.push({ x, y, w: 1, f: D20_FILL[ch] });
  }
  return runs;
});

type Cat = {
  el: HTMLDivElement; bubble: HTMLDivElement | null; bw: number; lo: number; hi: number;
  x: number; y: number; to: number; dir: 1 | -1;
  anim: Anim; since: number; then: Anim; leaving: boolean; resident: boolean;
};

const RESIDENTS: { coat: number; x: number; y: number; dir: 1 | -1; anim: Anim }[] = [
  { coat: 6, x: 150, y: 66, dir: 1, anim: 'idle' }, // in the café window
  { coat: 1, x: 266, y: 70, dir: -1, anim: 'sleep' }, // asleep on the bus stop bench
];

const catStyle = (c: { coat: number; x: number; y: number; dir: number; anim: Anim }) =>
  ({ '--coat': coat(c.coat), '--x': c.x, '--y': c.y, '--dir': c.dir, '--r': ROWS[c.anim][0], '--f': 0 }) as CSSProperties;

type Props = { lit: boolean; asleep: boolean; onLights: () => void; onSleep: () => void };

export function Street({ lit, asleep, onLights, onSleep }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null); // residents (React)
  const calledLayer = useRef<HTMLDivElement>(null); // called cats (the engine's; React renders it empty)
  const asleepRef = useRef(asleep);
  const handlers = useRef({ onLights, onSleep, roll: () => {} });
  const engine = useRef<{ call: (w: string, at?: number) => void; refresh: () => void } | null>(null);
  const [die, setDie] = useState<{ n: number; key: number } | null>(null);
  const [rolling, setRolling] = useState(false);

  const roll = () => {
    if (rolling) return;
    const n = 1 + Math.floor(Math.random() * 20);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setRolling(!reduce);
    setTimeout(() => { setRolling(false); setDie({ n, key: Date.now() }); }, reduce ? 0 : 500);
  };
  handlers.current = { onLights, onSleep, roll };

  // Where on the street a click landed, in street pixels.
  const streetX = (e: MouseEvent) => {
    const r = box.current!.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * 360;
  };

  useEffect(() => {
    const street = box.current!, root = layer.current!, callLayer = calledLayer.current!;
    const scroller = street.closest<HTMLElement>('.strip') ?? street;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const cats: Cat[] = [];
    root.querySelectorAll<HTMLDivElement>('[data-resident]').forEach((el) => {
      const r = RESIDENTS[Number(el.dataset.resident)];
      cats.push({ el, bubble: null, bw: 0, lo: 0, hi: 360, x: r.x, y: r.y, to: r.x, dir: r.dir, anim: r.anim, since: performance.now(), then: r.anim, leaving: false, resident: true });
    });
    let raf = 0, last = 0, visible = true;
    const still = () => reduce.matches || asleepRef.current;
    // The part of the street a visitor can see right now (the strip scrolls on phones).
    const seen = () => {
      const s = street.getBoundingClientRect(), v = scroller.getBoundingClientRect(), k = s.width / 360;
      return { lo: Math.max(0, (v.left - s.left) / k), hi: Math.min(360, (v.right - s.left) / k), k };
    };
    const pose = (c: Cat, anim: Anim, frame: number) => { c.el.style.setProperty('--r', String(ROWS[anim][0])); c.el.style.setProperty('--f', String(frame)); };
    const place = (c: Cat) => {
      const x = Math.round(c.x);
      c.el.style.setProperty('--x', String(x)); c.el.style.setProperty('--y', String(c.y)); c.el.style.setProperty('--dir', String(c.dir));
      if (c.bubble) {
        // The word sits in front of the cat's face, in the lane under every window and sign (street y 75 down),
        // so it never covers a sign, a window or a resident cat. It flips behind the cat at the edge of what is visible.
        const [l, r] = EXTENT[c.anim], gap = 3; // the pose's drawn pixels inside its 50-px frame (mirrored when facing left)
        const ahead = c.dir === 1 ? x + r + gap : x + 50 - r - gap - c.bw, behind = c.dir === 1 ? x + l - gap - c.bw : x + 50 - l + gap;
        const front = ahead, back = behind;
        const fits = (l: number) => l >= c.lo && l + c.bw <= c.hi;
        const left = fits(front) ? front : fits(back) ? back : Math.min(Math.max(front, c.lo), c.hi - c.bw);
        c.bubble.style.setProperty('--x', String(left)); c.bubble.style.setProperty('--y', String(LANE));
      }
    };
    const remove = (c: Cat) => { c.el.remove(); c.bubble?.remove(); cats.splice(cats.indexOf(c), 1); };

    const tick = (t: number) => {
      raf = 0;
      const dt = Math.min(0.1, (t - last) / 1000); last = t;
      for (const c of [...cats]) {
        if (c.anim === 'walk') {
          c.x += c.dir * SPEED * dt;
          if (c.dir > 0 ? c.x >= c.to : c.x <= c.to) {
            c.x = c.to;
            if (c.leaving) { remove(c); continue; }
            c.anim = c.then; c.since = t;
          }
          place(c);
        } else if (!c.resident && (c.anim === 'sit' || c.anim === 'meow') && t - c.since > 2200) { c.anim = 'idle'; c.since = t; }
        const [, n, fps] = ROWS[c.anim];
        const k = Math.floor(((t - c.since) * fps) / 1000);
        pose(c, c.anim, n === 1 ? 0 : c.anim === 'meow' ? Math.min(n - 1, k) : k % n);
      }
      if (!still() && visible && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const settle = () => {
      for (const c of [...cats]) {
        if (c.leaving) { remove(c); continue; }
        if (c.anim === 'walk') { c.x = c.to; c.anim = c.then; }
        place(c);
        pose(c, asleepRef.current ? 'sleep' : c.anim, 0);
      }
    };
    const refresh = () => {
      if (still()) { cancelAnimationFrame(raf); raf = 0; settle(); }
      else if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };

    // A cat comes out of the nearest visible door and walks to the spot (a tap) or somewhere in view (a typed word).
    const call = (raw: string, at?: number) => {
      const w = raw.toLowerCase().slice(0, 14);
      if (w === 'sleep' || w === 'dormir' || w === 'shh') return handlers.current.onSleep();
      if (w === 'lights' || w === 'luces' || w === 'luz') return handlers.current.onLights();
      if (w === 'roll' || w === 'dado' || w === 'dice' || w === 'd20') return handlers.current.roll();
      const called = cats.filter((c) => !c.resident && !c.leaving);
      if (called.length >= MAX_CALLED) {
        const old = called[0];
        old.bubble?.remove(); old.bubble = null;
        if (still()) remove(old);
        else {
          // the oldest cat goes back inside through the nearest door
          const door = DOORS.reduce((p, d) => (Math.abs(d - old.x) < Math.abs(p - old.x) ? d : p));
          Object.assign(old, { leaving: true, anim: 'walk', dir: door >= old.x ? 1 : -1, to: door, since: performance.now() });
        }
      }
      const { lo, hi, k } = seen();
      const minX = Math.max(0, lo - 10), maxX = Math.min(310, hi - 40);
      const to = Math.round(Math.min(maxX, Math.max(minX, at !== undefined ? at - 25 : minX + Math.random() * (maxX - minX))));
      const doors = DOORS.filter((d) => d + 25 > lo + 8 && d + 25 < hi - 8);
      const from = doors.length ? doors.reduce((a, b) => (Math.abs(b - to) < Math.abs(a - to) ? b : a)) : to;
      const el = document.createElement('div');
      el.className = 'cat called';
      el.style.setProperty('--coat', coat([2, 4, 5][[...w].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3]));
      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.textContent = w;
      const pad = 8 / k; // 8 CSS px, in street pixels
      const then: Anim = /^(meow|miau|miaw|miao|purr|prrr)$/.test(w) ? 'meow' : 'sit';
      const c: Cat = {
        el, bubble, bw: 0, lo: lo + pad, hi: hi - pad, x: from, y: SIDEWALK, to, dir: to >= from ? 1 : -1,
        anim: to === from ? then : 'walk', since: performance.now(), then, leaving: false, resident: false,
      };
      if (still()) { c.x = to; c.anim = then; }
      callLayer.append(el, bubble);
      c.bw = bubble.offsetWidth / k;
      cats.push(c);
      place(c);
      pose(c, asleepRef.current ? 'sleep' : c.anim, 0);
      setTimeout(() => { bubble.classList.add('gone'); setTimeout(() => { bubble.remove(); if (c.bubble === bubble) c.bubble = null; }, 450); }, 4200);
      refresh();
    };
    engine.current = { call, refresh };

    // Type a word anywhere (not in a field): the cat comes when you pause, or press Enter.
    let buf = '', timer = 0;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.ctrlKey || e.metaKey || e.altKey || (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))) return;
      if (e.key === 'Enter' && buf.length >= 2 && !(t && /^(A|BUTTON)$/.test(t.tagName))) { clearTimeout(timer); call(buf); buf = ''; return; }
      if (!/^[a-záéíóúñü0-9]$/i.test(e.key)) return;
      buf = (buf + e.key).slice(-14);
      clearTimeout(timer);
      timer = window.setTimeout(() => { if (buf.length >= 2) call(buf); buf = ''; }, 700);
    };
    addEventListener('keydown', onKey);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; refresh(); }, { rootMargin: '80px' });
    io.observe(street);
    const onVis = () => refresh();
    document.addEventListener('visibilitychange', onVis);
    reduce.addEventListener('change', refresh);
    refresh();
    return () => {
      cancelAnimationFrame(raf); clearTimeout(timer); io.disconnect();
      removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis); reduce.removeEventListener('change', refresh);
      engine.current = null;
    };
  }, []);

  useEffect(() => { asleepRef.current = asleep; engine.current?.refresh(); }, [asleep]);

  const dieText = die ? (die.n === 20 ? 'Nat 20!' : die.n === 1 ? 'Nat 1. A cat ate it.' : String(die.n)) : '';

  return (
    <div className="street" ref={box} data-lit={lit || undefined} data-asleep={asleep || undefined}>
      <svg viewBox="0 0 360 92" aria-hidden="true" focusable="false">
        <g fill="#120C24">
          <rect x="2" y="3" width="2" height="77" /><rect x="0" y="3" width="6" height="1" /><rect x="0" y="7" width="6" height="1" />
          <rect x="356" y="3" width="2" height="77" /><rect x="354" y="3" width="6" height="1" /><rect x="354" y="7" width="6" height="1" />
          {CABLES.map(([x, y, w]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height="1" />)}
        </g>
        <g fill="#1F5A45"><rect x="232" y="8" width="16" height="3" /><rect x="226" y="11" width="10" height="3" /><rect x="244" y="11" width="10" height="3" /><rect x="222" y="14" width="6" height="3" /><rect x="252" y="14" width="6" height="3" /><rect x="236" y="5" width="8" height="3" /></g>
        <g fill="#6B4A3A"><rect x="238" y="11" width="3" height="20" /><rect x="237" y="31" width="3" height="25" /><rect x="238" y="56" width="3" height="24" /></g>

        <a href={shops[0].href} tabIndex={-1} className="g-rebajon">
          <rect x="10" y="16" width="108" height="64" fill="#8FD3BE" />
          <rect x="10" y="12" width="108" height="5" fill="#6FBBA4" />
          <rect x="18" y="21" width="92" height="13" fill="#FFD23F" /><rect x="18" y="33" width="92" height="1" fill="#C9A21E" />
          <text x="64" y="31" textAnchor="middle" className="sign-type" fontSize="9" fill="#221840">EL REBAJÓN</text>
          <g><rect x="14" y="37" width="100" height="6" fill="#FFF4E6" />{[14, 34, 54, 74, 94].map((x) => <rect key={x} x={x} y="37" width="10" height="6" fill="#E8534F" />)}</g>
          <rect x="22" y="48" width="16" height="32" fill="#4A3350" /><rect x="35" y="64" width="2" height="2" fill="#FFD23F" />
          <rect x="46" y="48" width="64" height="25" fill="#1E1830" />
          <rect x="90" y="51" width="16" height="19" fill="#FFF4E6" />
          {[54, 57, 60, 63].map((y, i) => <rect key={y} x="92" y={y} width={[12, 9, 11, 8][i]} height="1" fill="#9C8E9E" />)}
          <text x="67" y="64" textAnchor="middle" className="sign-type neon" fontSize="8">ABIERTO</text>
          <rect className="glow" x="10" y="78" width="108" height="2" fill="#FFD23F" />
        </a>

        <polygon className="cone" points="119,26 125,26 137,80 107,80" fill="#FFE9A8" />
        <rect x="121" y="24" width="2" height="56" fill="#120C24" /><rect x="118" y="20" width="8" height="4" fill="#120C24" /><rect className="bulb" x="119" y="24" width="6" height="2" fill="#B9A67A" />

        <a href={shops[1].href} tabIndex={-1} className="g-kitties">
          <rect x="128" y="10" width="96" height="70" fill="#F2A39C" />
          <rect x="128" y="6" width="96" height="5" fill="#DE857F" />
          <rect x="134" y="16" width="84" height="13" fill="#221840" />
          <text x="176" y="26" textAnchor="middle" className="sign-type" fontSize="8.5" fill="#F97316">TYPING KITTIES</text>
          <rect x="132" y="33" width="88" height="4" fill="#2E8C86" />
          <rect x="136" y="40" width="80" height="34" fill="#FFF4E6" /><rect className="win" x="138" y="42" width="76" height="30" fill="#2A2140" />
          <rect x="176" y="42" width="1" height="30" fill="#FFF4E6" />
          <rect x="140" y="66" width="72" height="2" fill="#6B4A3A" />
          <rect className="glow" x="128" y="78" width="96" height="2" fill="#FFD23F" />
        </a>

        <a href={shops[2].href} tabIndex={-1} className="g-transit">
          <rect x="258" y="20" width="96" height="60" fill="#B9C7E8" />
          <rect x="258" y="16" width="96" height="5" fill="#9DADD6" />
          {[266, 288, 332].map((x) => <rect key={x} className="win" x={x} y="26" width="14" height="14" fill="#2A2140" />)}
          <rect x="310" y="26" width="14" height="14" fill="#FFE9A8" />
          <rect x="262" y="46" width="74" height="4" fill="#221840" />
          <rect x="265" y="50" width="2" height="30" fill="#221840" /><rect x="331" y="50" width="2" height="30" fill="#221840" />
          <rect x="270" y="70" width="44" height="3" fill="#8B5E3C" /><rect x="272" y="73" width="2" height="7" fill="#8B5E3C" /><rect x="310" y="73" width="2" height="7" fill="#8B5E3C" />
          <rect x="316" y="52" width="12" height="16" fill="#FFF4E6" /><rect x="318" y="55" width="8" height="1" fill="#4A6FB5" /><rect x="318" y="58" width="6" height="1" fill="#9C8E9E" /><rect x="318" y="61" width="8" height="1" fill="#9C8E9E" />
          <rect x="344" y="42" width="2" height="38" fill="#221840" /><rect x="338" y="34" width="14" height="10" fill="#4A6FB5" />
          <text x="345" y="41.5" textAnchor="middle" className="sign-type" fontSize="6" fill="#FFF4E6">BUS</text>
          <rect className="glow" x="258" y="78" width="96" height="2" fill="#FFD23F" />
        </a>

        <rect x="0" y="80" width="360" height="1" fill="#8E847C" /><rect x="0" y="81" width="360" height="7" fill="#B5AAA2" />
        <rect x="0" y="88" width="360" height="2" fill="#6F6862" /><rect x="0" y="90" width="360" height="2" fill="#2F2A38" />
      </svg>

      <button className="call" type="button" onClick={(e) => engine.current?.call(tapWords[Math.floor(Math.random() * tapWords.length)], e.detail ? streetX(e) : undefined)}>
        <span>Call a cat</span>
      </button>
      <button className="die" type="button" aria-label="Roll a d20" data-rolling={rolling || undefined} onClick={roll}>
        <svg viewBox="0 0 11 11" aria-hidden="true" focusable="false">
          {D20_RECTS.map((r) => <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height="1" fill={r.f} />)}
        </svg>
      </button>
      <div className="cats" ref={layer} aria-hidden="true">
        {RESIDENTS.map((r, i) => <div key={i} className="cat" data-resident={i} style={catStyle(r)} />)}
        {die && <div key={die.key} className="bubble die-says" style={{ '--x': 205, '--y': 94 } as CSSProperties}>{dieText}</div>}
        <div ref={calledLayer} />
      </div>
      <p className="sr-only" aria-live="polite">{die ? (die.n === 20 ? 'Natural 20!' : die.n === 1 ? 'Natural 1. A cat ate the die.' : `You rolled ${die.n}.`) : ''}</p>
    </div>
  );
}
