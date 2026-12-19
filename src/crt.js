// The screen: letters on a grid, drawn to a canvas, then shown through glass that glows and fades like phosphor.
import * as THREE from 'three';
export const CW = 28, CH = 56, PAD = 40;
export const PHOSPHOR = [[0.42, 1, 0.55], [1, 0.62, 0.16], [0.80, 0.93, 1]];

/** Breaks text into lines no longer than n. */
export const wrap = (s, n) => s.split(' ').reduce((a, w) => { const l = a.at(-1); if ((l + ' ' + w).trim().length <= n) a[a.length - 1] = (l + ' ' + w).trim(); else a.push(w); return a; }, ['']);

export function makeScreen(renderer, cols, rows) {
  const W = cols * CW + PAD * 2, H = rows * CH + PAD * 2;
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.colorSpace = THREE.NoColorSpace;
  const rt = () => new THREE.WebGLRenderTarget(W, H, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8, depthBuffer: false });
  let now = rt(), old = rt();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fade = new THREE.ShaderMaterial({ uniforms: { text: { value: tex }, old: { value: null }, keep: { value: 0.8 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D text, old; uniform float keep; void main(){ vec2 n = texture2D(text, u).rb; float o = texture2D(old, u).r * keep - .012; gl_FragColor = vec4(max(n.x, o), 0., n.y, 1.); }', depthTest: false, depthWrite: false, toneMapped: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fade); quad.frustumCulled = false;
  const glass = new THREE.ShaderMaterial({
    uniforms: { tex: { value: now.texture }, ink: { value: new THREE.Color(...PHOSPHOR[0]) }, time: { value: 0 }, rows: { value: rows }, on: { value: 1 }, ratio: { value: W / H } },
    vertexShader: 'varying vec2 u; varying vec3 n, v; void main(){ u = uv; vec4 m = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -m.xyz; gl_Position = projectionMatrix * m; }',
    fragmentShader: /* glsl */`
      varying vec2 u; varying vec3 n, v; uniform sampler2D tex; uniform vec3 ink; uniform float time, rows, on, ratio;
      float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
      void main() {
        vec2 c = u - .5;
        vec4 here = texture2D(tex, u); float t = here.r;
        float halo = textureLod(tex, u, 3.).r * .17 + textureLod(tex, u, 4.6).r * .30 + textureLod(tex, u, 6.4).r * .28; halo *= 1. - .88 * here.b; // a button's own letters stay dark
        float line = .90 + .10 * sin(u.y * rows * 6.28318 * 8.);
        float roll = 1. + .035 * smoothstep(.12, 0., abs(fract(u.y + time * .07) - .5));
        float edge = smoothstep(.95, .2, length(c * vec2(1.15, 1.1)));
        vec3 hot = mix(ink, vec3(1.), .42);
        vec3 col = vec3(.004, .006, .005) + ink * .009 * edge;
        col += (hot * t * line + ink * halo) * roll * on * mix(.72, 1., edge);
        // the window behind you, in the glass
        vec3 N = normalize(n), V = normalize(v), R = reflect(-V, N);
        vec2 w = vec2(R.x + .30, R.y - .30) * vec2(1., 1.);
        float pane = smoothstep(.02, -.02, box(w, vec2(.085, .10), .01)) * smoothstep(-.2, .5, sin(w.y * 190.));
        float fres = pow(1. - max(dot(N, V), 0.), 3.);
        col += vec3(1., .80, .70) * (pane * .10 + fres * .35);
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
    toneMapped: false,
  });
  const font = (big) => `${big ? CH * 2.1 : CH * 1.08}px VT323, monospace`;

  const me = { cols, rows, W, H, glass, dirty: true, busy: 0,
    lines: [], shown: 0, total: 0, prompt: '', caret: true, links: [], hot: -1, extra: null,
    /** Lays blocks out on the grid from a row down. Returns the first free row. */
    set(blocks, from = 1) {
      me.lines = []; me.links = []; let y = from; const M = 1, n = cols - M * 2;
      const put = (text, o = {}) => { me.lines.push({ text, x: M, y, level: 0.86, ...o }); y += o.big ? 2 : 1; };
      const button = (label, act, x, o = {}) => { me.lines.push({ text: ` ${label} `, x, y, level: 0.86, link: me.links.length }); me.links.push({ label, act, x, y, w: label.length + 2, ...o }); };
      blocks.forEach((b, i) => {
        if (b.gap) { y += b.gap; return; }
        if (b.big) for (const l of wrap(b.big, Math.floor(n / 2))) put(l, { big: true, level: 1 });
        if (b.dim) { for (const l of wrap(b.dim, n)) put(l, { level: 0.66 }); }
        if (b.p) { if (i && !b.tight) y += b.tight ? 0 : me.roomy; for (const l of wrap(b.p, n)) put(l); }
        if (b.rows) { y += me.roomy; const w = Math.max(...b.rows.map((r) => r[0].length)) + 2; for (const [k, s] of b.rows) { me.lines.push({ text: k, x: M, y, level: 0.62 }); for (const l of wrap(s, n - w)) { me.lines.push({ text: l, x: M + w, y, level: 0.86 }); y++; } } }
        if (b.go) { y += me.roomy || 1; let x = M; for (const [label, act] of b.go) { if (x > M && x + label.length + 2 > cols - M) { x = M; y += me.roomy ? 2 : 1; } button(label, act, x, { out: true }); x += label.length + 4; } y++; }
        if (b.menu) { y += 1; const two = cols > 40, per = two ? Math.ceil(b.menu.length / 2) : b.menu.length, col = Math.floor(n / 2), top = y, wide = Math.max(...b.menu.map((m) => m[0].length)) + (two ? 3 : 4);
          b.menu.forEach(([label, what, act], k) => { const x = M + Math.floor(k / per) * col; y = top + (k % per); button(label, act, x); me.lines.push({ text: what, x: x + wide, y, level: 0.66 }); }); y = top + per; }
      });
      me.free = y; me.total = me.lines.reduce((a, l) => a + l.text.length, 0); me.shown = 0; me.dirty = true; return y;
    },
    roomy: 1,
    corner(label, act) { const w = label.length + 2, x = cols - 1 - w, y = rows - 1; me.lines.push({ text: ` ${label} `, x, y, level: 0.86, link: me.links.length }); me.links.push({ label, act, x, y, w }); me.total += w; },
    draw() {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
      let left = me.shown;
      for (const l of me.lines) {
        if (left <= 0) break;
        const s = l.text.slice(0, Math.ceil(left)); left -= l.text.length;
        const k = l.big ? 2 : 1, x = PAD + l.x * CW, y = PAD + l.y * CH, v = Math.round((l.level) * 255);
        g.font = font(l.big);
        if (l.link !== undefined) { const on = me.hot === l.link; g.fillStyle = on ? '#f0f' : `rgb(${v},0,255)`; g.fillRect(x, y + 4, s.length * CW, CH - 7); g.fillStyle = '#00f'; } else g.fillStyle = `rgb(${v},0,0)`;
        for (let i = 0; i < s.length; i++) if (s[i] !== ' ') { g.save(); g.translate(x + (i + 0.5) * CW * k, y + CH * k * 0.79); g.scale(1.16, 1); g.textAlign = 'center'; g.fillText(s[i], 0, 0); g.restore(); }
      }
      me.extra?.(g, { CW, CH, PAD, W, H, font });
      if (me.prompt !== null) {
        const y = PAD + (rows - 1) * CH, s = '> ' + me.prompt; g.font = font(); g.fillStyle = '#fff'; g.textAlign = 'center';
        [...s].forEach((c, i) => { if (c !== ' ') { g.save(); g.translate(PAD + (1 + i + 0.5) * CW, y + CH * 0.79); g.scale(1.16, 1); g.fillText(c, 0, 0); g.restore(); } });
        if (me.caret) g.fillRect(PAD + (1 + s.length) * CW + 2, y + 6, CW - 2, CH - 12);
      }
      tex.needsUpdate = true; me.dirty = false; me.busy = 1.2;
    },
    /** Moves the typing-out along and lets the old letters fade. */
    tick(dt, still) {
      if (me.shown < me.total) { me.shown = still ? me.total : Math.min(me.total, me.shown + dt * 1100); me.dirty = true; }
      if (me.dirty) me.draw();
      glass.uniforms.time.value += still ? 0 : dt;
      if (me.busy <= 0) return; me.busy -= dt;
      fade.uniforms.old.value = old.texture; fade.uniforms.keep.value = still ? 0 : Math.exp(-dt * 17);
      const was = renderer.getRenderTarget(); renderer.setRenderTarget(now); renderer.render(quad, cam); renderer.setRenderTarget(was);
      glass.uniforms.tex.value = now.texture; [now, old] = [old, now];
    },
    /** Where a piece of the grid is on the glass, 0 to 1. */
    uv: (x, y) => [(PAD + x * CW) / W, 1 - (PAD + y * CH) / H],
    dispose() { tex.dispose(); now.dispose(); old.dispose(); glass.dispose(); fade.dispose(); quad.geometry.dispose(); },
  };
  return me;
}
