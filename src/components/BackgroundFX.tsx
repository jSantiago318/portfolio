import { useEffect, useRef } from "react";

function readVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888888";
}

function pointInStar(px: number, py: number, pts: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** A filled 5-point star rasterized into a size×size bitmap (Puerto Rico's lone star). */
function starPattern(size: number): Uint8Array {
  const c = (size - 1) / 2;
  const outer = (size / 2) * 0.95;
  const inner = outer * 0.42;
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outer : inner;
    pts.push([c + r * Math.cos(ang), c + r * Math.sin(ang)]);
  }
  const out = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) out[y * size + x] = pointInStar(x, y, pts) ? 1 : 0;
  }
  return out;
}

/** Lightweight canvas background (no game-engine dep). Driven by the `design` prop. */
export function BackgroundFX({ design }: { design: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const c = cv.getContext("2d");
    if (!c) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;

    let accent = readVar("--accent");
    let muted = readVar("--muted");
    const mo = new MutationObserver(() => {
      accent = readVar("--accent");
      muted = readVar("--muted");
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let particles: { x: number; y: number }[] = [];
    let life: Uint8Array | null = null;
    let cols = 0;
    let rows = 0;
    let lifeTick = 0;
    let hold = 0;
    const cell = 22;

    function seedLife() {
      life = new Uint8Array(cols * rows);
      for (let i = 0; i < life.length; i++) life[i] = Math.random() < 0.28 ? 1 : 0;
    }

    function init() {
      if (design === "field") {
        const n = Math.min(130, Math.floor((w * h) / 14000));
        particles = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h }));
      } else if (design === "life") {
        cols = Math.ceil(w / cell);
        rows = Math.ceil(h / cell);
        seedLife();
      }
    }

    function resize() {
      if (!cv || !c) return;
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cv.style.width = w + "px";
      cv.style.height = h + "px";
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
    }

    function stepLife(grid: Uint8Array): Uint8Array {
      const next = new Uint8Array(cols * rows);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          let n = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              n += grid[((y + dy + rows) % rows) * cols + ((x + dx + cols) % cols)];
            }
          }
          const alive = grid[y * cols + x];
          next[y * cols + x] = (alive && (n === 2 || n === 3)) || (!alive && n === 3) ? 1 : 0;
        }
      }
      return next;
    }

    function draw(t: number) {
      if (!c) return;
      c.clearRect(0, 0, w, h);

      if (design === "field") {
        c.fillStyle = muted;
        c.globalAlpha = 0.4;
        for (const p of particles) {
          const a = (Math.sin(p.x * 0.0016 + t * 0.0003) + Math.cos(p.y * 0.0018 - t * 0.00025)) * Math.PI;
          p.x += Math.cos(a) * 0.55;
          p.y += Math.sin(a) * 0.55;
          if (p.x < 0) p.x += w;
          if (p.x > w) p.x -= w;
          if (p.y < 0) p.y += h;
          if (p.y > h) p.y -= h;
          c.beginPath();
          c.arc(p.x, p.y, 1, 0, Math.PI * 2);
          c.fill();
        }
        c.globalAlpha = 1;
      } else if (design === "grid") {
        const gap = 32;
        c.fillStyle = muted;
        for (let y = gap / 2; y < h; y += gap) {
          for (let x = gap / 2; x < w; x += gap) {
            const v = Math.sin(x * 0.012 + y * 0.012 - t * 0.0011) * 0.5 + 0.5;
            c.globalAlpha = 0.08 + v * 0.16;
            c.beginPath();
            c.arc(x, y, 0.6 + v * 1.7, 0, Math.PI * 2);
            c.fill();
          }
        }
        c.globalAlpha = 1;
      } else if (design === "life") {
        const g = life;
        if (!g) return;
        c.fillStyle = accent;
        c.globalAlpha = hold > 0 ? 0.34 : 0.13;
        const s = cell * 0.5;
        const o = cell * 0.25;
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            if (g[y * cols + x]) c.fillRect(x * cell + o, y * cell + o, s, s);
          }
        }
        c.globalAlpha = 1;
      }
    }

    function loop(t: number) {
      draw(t);
      if (design === "life" && life) {
        if (hold > 0) {
          hold -= 1;
        } else {
          lifeTick += 1;
          if (lifeTick > 9) {
            lifeTick = 0;
            life = stepLife(life);
            let sum = 0;
            for (let i = 0; i < life.length; i++) sum += life[i];
            if (sum < life.length * 0.03) seedLife();
          }
        }
      }
      raf = requestAnimationFrame(loop);
    }

    function stampStar() {
      const grid = life;
      if (design !== "life" || !grid) return;
      const size = Math.min(15, cols - 2, rows - 2);
      if (size < 5) return;
      const star = starPattern(size);
      grid.fill(0);
      const sx = Math.floor((cols - size) / 2);
      const sy = Math.floor((rows - size) / 2);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (star[y * size + x]) grid[(sy + y) * cols + (sx + x)] = 1;
        }
      }
      hold = 64;
    }

    let paused = false;
    try {
      paused = localStorage.getItem("bgPaused") === "1";
    } catch {
      /* ignore */
    }

    function toggleBg() {
      paused = !paused;
      try {
        localStorage.setItem("bgPaused", paused ? "1" : "0");
      } catch {
        /* ignore */
      }
      if (paused) {
        cancelAnimationFrame(raf);
        if (c) c.clearRect(0, 0, w, h);
      } else if (design === "off") {
        /* nothing to run */
      } else if (reduced) {
        draw(0);
      } else {
        raf = requestAnimationFrame(loop);
      }
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pr-star", stampStar);
    window.addEventListener("toggle-bg", toggleBg);

    if (design === "off" || paused) {
      c.clearRect(0, 0, w, h);
    } else if (reduced) {
      draw(0); // single static frame — no animation under reduced motion
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pr-star", stampStar);
      window.removeEventListener("toggle-bg", toggleBg);
      mo.disconnect();
    };
  }, [design]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
