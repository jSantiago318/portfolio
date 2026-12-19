// The screen: letters on a grid, drawn to a canvas, then shown through glass that glows and fades like phosphor.
import * as THREE from 'three';
export const CW = 28, CH = 56, PAD = 40;
export const PHOSPHOR = [[0.42, 1, 0.55], [1, 0.62, 0.16], [0.80, 0.93, 1]];

/** Breaks text into lines: the first no longer than a, the others no longer than b. */
const hang = (s, a, b) => s.split(' ').reduce((l, w) => { const i = l.length - 1; if (!l[i]) l[i] = w; else if ((l[i] + ' ' + w).length <= (i ? b : a)) l[i] += ' ' + w; else l.push(w); return l; }, ['']);
export const wrap = (s, n) => hang(s, n, n);

/** Where the dots are on each side of a die. */
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/** tall: how many rows a menu line takes. */
export function makeScreen(renderer, cols, rows, tall = 1) {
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
        float halo = textureLod(tex, u, 3.).r * .11 + textureLod(tex, u, 4.6).r * .20 + textureLod(tex, u, 6.4).r * .24; halo *= 1. - .88 * here.b; // a button's own letters stay dark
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
  const font = (big, k = big ? 2 : 1) => `${CH * (big ? 1.05 : 1.08) * k}px VT323, monospace`;

  const button = (b, x, y) => { me.lines.push({ text: ` ${b.label} `, x, y, link: me.links.length }); me.links.push({ ...b, x, y, w: b.label.length + 2, h: 1 }); };
  const lay = (blocks, room, from) => {
    me.lines = []; me.links = []; let y = from; const M = 1, n = cols - M * 2, thin = cols < 40;
    const put = (text, o = {}) => { me.lines.push({ text, x: M, y, level: 0.86, ...o }); y += o.big ? o.k || 2 : 1; };
    for (const b of blocks) {
      if (b.big && b.one) put(b.big, { big: true, level: 1, k: Math.min(2, n / b.big.length) }); // on one line, as big as fits
      else if (b.big) for (const l of wrap(b.big, Math.floor(n / 2))) put(l, { big: true, level: 1 });
      if (b.p) { if (!b.tight) y += room; for (const l of wrap(b.p, n / (b.k || 1))) put(l, { level: b.level ?? (b.dim ? 0.62 : 0.86), k: b.k }); }
      if (b.rows) { y += room; const w = Math.max(...b.rows.map((r) => r[0].length)) + 2; for (const [k, s] of b.rows) { const own = thin ? k.length + 1 : w; me.lines.push({ text: k, x: M, y, level: 0.62 }); hang(s, n - own, thin ? n - 2 : n - w).forEach((l, i) => { me.lines.push({ text: l, x: M + (i && thin ? 2 : own), y, level: 0.9 }); y++; }); } }
      if (b.go?.length) { y += 1; let x = M; const gap = b.go.reduce((a, l) => a + l.label.length + 4, -2) > n ? 1 : 2; for (const l of b.go) { if (x > M && x + l.label.length + 2 > cols - M) { x = M; y += 2; } button(l, x, y); x += l.label.length + 2 + gap; } y += 1; }
      if (b.call) { // the one big button, with a pair of dice on it. On a narrow screen the dice stand in for the small words.
        const [over, h, below] = thin ? [0.4, 2.1, 0.2] : tall > 1.3 ? [0.4, 2.1, 0.3] : [0.7, 2.3, 0.5], l = b.call; y += over; const i = me.links.length, end = M + 1 + l.label.length * 2, w = thin ? n : end + l.what.length + 11 - M;
        me.links.push({ ...l, x: M, y, w, h, bar: true, call: true }); me.lines.push({ text: l.label, x: M + 1, y: y + (h - 2) / 2, big: true, level: 1, bar: i }, ...(thin ? [] : [{ text: l.what, x: end + 1, y: y + (h - 1) / 2, level: 1, bar: i }])); y += h + below;
      }
      if (b.list) { if (!blocks.some((o) => o.call)) y += 1; const w = Math.max(...b.list.map((l) => l.label.length)) + 3, k = thin ? 1 : Math.min(1.15, (n - 1) / (w + Math.max(...b.list.map((l) => l.what.length)))); for (const l of b.list) { const i = me.links.length, h = thin ? 2 : tall, at = y + (thin ? 0 : (h - 1) / 2); me.links.push({ ...l, x: M, y, w: n, h, bar: true }); me.lines.push({ text: l.label, x: M + 1, y: at, level: 1, bar: i, k }, { text: l.what, x: M + 1 + (thin ? 0 : w * k), y: thin ? y + 1 : at, level: thin ? 0.7 : 0.84, bar: i, k }); y += h; } }
    }
    return (me.free = y);
  };
  const me = { cols, rows, W, H, glass, dirty: true, busy: 0,
    lines: [], shown: 0, total: 0, links: [], hot: -1, extra: null, faces: [5, 3], roll: 0, // faces: what the two dice on the big button show
    /** Lays blocks out on the grid, and buttons along the bottom. Gives up the empty lines first if it doesn't fit. */
    set(blocks, foot = []) {
      for (const [room, from] of [[1, 1], [1, 0.4], [1, 0], [0, 1], [0, 0]]) if (lay(blocks, room, from) <= rows - (foot.length ? 2 : 0)) break;
      if (foot[1] && foot[0].label.length + foot[1].label.length + 6 > cols) foot[1].label = foot[1].short;
      foot.forEach((b, i) => button(b, i ? cols - 3 - b.label.length : 1, rows - 1));
      me.total = me.lines.reduce((n, l) => n + l.text.length, 0); me.shown = 0; me.hot = -1; me.dirty = true;
    },
    draw() {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
      let left = me.shown; const bar = me.links[me.hot]?.bar && left > 0 ? me.links[me.hot] : null;
      if (bar) { g.fillStyle = '#f0f'; g.fillRect(PAD + bar.x * CW, PAD + bar.y * CH + 3, bar.w * CW, bar.h * CH - 5); }
      const call = left > 0 && me.links.find((l) => l.call), dark = (l) => l.link !== undefined || (bar && l.bar === me.hot) || (call && me.links[l.bar] === call);
      if (call) {
        const lit = call === bar ? '#f0f' : '#8c00ff', d = CH * 1.5, top = PAD + (call.y + call.h / 2) * CH; g.fillStyle = lit; if (call !== bar) g.fillRect(PAD + call.x * CW, PAD + call.y * CH + 3, call.w * CW, call.h * CH - 5);
        me.faces.forEach((n, i) => { g.save(); g.translate(PAD + (call.x + call.w) * CW - d * (i ? 0.85 : 2.1), top + (i ? 2 : -2)); g.rotate(i ? 0.16 : -0.12); g.fillStyle = '#00f'; g.beginPath(); g.roundRect(-d / 2, -d / 2, d, d, d * 0.2); g.fill(); g.fillStyle = lit; for (const [x, y] of PIPS[n]) { g.beginPath(); g.arc(x * d * 0.27, y * d * 0.27, d * 0.1, 0, 7); g.fill(); } g.restore(); });
      }
      for (const l of me.lines) {
        if (left <= 0) break;
        const s = l.text.slice(0, Math.ceil(left)); left -= l.text.length;
        const k = l.k || (l.big ? 2 : 1), x = PAD + l.x * CW, y = PAD + (l.y - (l.big ? 0 : (k - 1) / 2)) * CH; g.font = font(l.big, k);
        if (l.link !== undefined) { g.fillStyle = me.hot === l.link ? '#f0f' : '#8c00ff'; g.fillRect(x, y + 4, s.length * CW, CH - 7); }
        g.fillStyle = dark(l) ? '#00f' : `rgb(${Math.round(l.level * 255)},0,0)`;
        for (let i = 0; i < s.length; i++) if (s[i] !== ' ') { g.save(); g.translate(x + (i + 0.5) * CW * k, y + CH * k * 0.79); g.scale(1.16, 1); g.textAlign = 'center'; g.fillText(s[i], 0, 0); g.restore(); }
      }
      me.extra?.(g, { font });
      tex.needsUpdate = true; me.dirty = false; me.busy = 1.2;
    },
    /** Moves the typing-out along and lets the old letters fade. */
    tick(dt, still) {
      if (me.shown < me.total) { me.shown = still ? me.total : Math.min(me.total, me.shown + dt * 1100); me.dirty = true; }
      if (me.dirty) me.draw();
      else if (!still && me.links.some((l) => l.call) && (me.roll += dt) > 1.8) { me.roll = 0; me.faces = me.faces.map((n) => 1 + ((n + (Math.random() * 5 | 0)) % 6)); me.draw(); me.busy = 0.4; } // another number each time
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
