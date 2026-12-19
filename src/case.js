// The terminal's case, its keyboard and the room around it.
import * as THREE from 'three';

export const C = { cream: '#e6d5b3', cocoa: '#4a2a24', mango: '#f2a52e', key: '#efe3ca', ink: '#3a1f1c', wall: '#d98a80' };
export const TILT = 0.24, SLOPE = 0.21, DECK = 6.5;
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, ...o });
export const paint = (w, h, f) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};
export const mesh = (g, m, { at, turn } = {}) => {
  const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true;
  if (at) x.position.set(...at);
  if (turn) x.rotation.set(...turn);
  return x;
};
export const round = (w, h, r, s = new THREE.Shape()) => {
  const x = -w / 2, y = -h / 2, q = Math.PI / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -q, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, q);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, q, q * 2);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, q * 2, q * 3);
  return s;
};
/** A shape through points [x, y, radius] with rounded corners. */
const soft = (pts) => {
  const s = new THREE.Shape();
  pts.forEach(([x, y, r], i) => {
    const toward = (p) => { const l = Math.hypot(p[0] - x, p[1] - y), k = Math.min(r, l / 2) / l; return [x + (p[0] - x) * k, y + (p[1] - y) * k]; };
    const p = toward(pts.at(i - 1)), q = toward(pts[(i + 1) % pts.length]);
    if (i) s.lineTo(...p); else s.moveTo(...p);
    s.quadraticCurveTo(x, y, ...q);
  });
  s.closePath();
  return s;
};
/** A little unevenness, so plastic catches the light like real plastic. */
const grain = () => {
  const t = paint(256, 256, (g) => {
    const d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = 118 + Math.random() * 20; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.repeat.set(0.35, 0.35);
  return t;
};

/** Soft darkness where things meet: w by d, dark towards the middle. */
const shade = (w, d, r, strength = 0.5, blur = 0.9) => {
  const k = 40, W = Math.round((w + blur * 4) * k), H = Math.round((d + blur * 4) * k);
  const t = paint(W, H, (g) => { g.shadowColor = `rgba(44,16,12,${strength})`; g.shadowBlur = blur * k * 1.5; g.shadowOffsetX = W * 2; g.fillStyle = '#000'; g.beginPath(); g.roundRect(blur * 2 * k - W * 2, blur * 2 * k, w * k, d * k, r * k); g.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w + blur * 4, d + blur * 4), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false })); m.renderOrder = 1; return m;
};
export const under = (w, d, r, strength, blur) => { const m = shade(w, d, r, strength, blur); m.rotation.x = -Math.PI / 2; m.position.y = 0.015; return m; };
/** Old plastic: a little yellowed, a little scuffed. */
const aged = () => {
  const t = paint(1024, 1024, (g) => {
    g.fillStyle = C.cream; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 260; i++) { const x = Math.random() * 1024, y = Math.random() * 1024, r = 60 + Math.random() * 190, c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, i % 2 ? 'rgba(222,176,120,.05)' : 'rgba(255,240,214,.06)'); c.addColorStop(1, i % 2 ? 'rgba(222,176,120,0)' : 'rgba(255,240,214,0)'); g.fillStyle = c; for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { g.setTransform(1, 0, 0, 1, ox, oy); g.fillRect(x - r, y - r, r * 2, r * 2); } } g.resetTransform();
    for (let i = 0; i < 16000; i++) { g.fillStyle = i % 3 ? 'rgba(140,96,60,.10)' : 'rgba(255,250,236,.20)'; g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
    g.lineWidth = 1.2; for (let i = 0; i < 46; i++) { const x = Math.random() * 1024, y = Math.random() * 1024, a = Math.random() * 6.3, l = 8 + Math.random() * 40; g.strokeStyle = `rgba(112,80,48,${0.06 + Math.random() * 0.12})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.085, 0.085); return t;
};

export function terminal(SW, SH, screen) {
  const o = new THREE.Group(), BW = Math.max(SW + 3.2, 14.6), FH = SH + 4.15, bump = grain();
  const plastic = std('#ffffff', { map: aged(), bumpMap: bump, bumpScale: 1.1, roughness: 0.46 }), dark = std(C.cocoa, { bumpMap: bump, bumpScale: 0.6, roughness: 0.55 });
  const Y = 2.7, cz = -Math.sin(TILT) * FH, cy = Y + Math.cos(TILT) * FH, fz = Math.cos(SLOPE) * DECK, fy = Y - Math.sin(SLOPE) * DECK;
  const out = { o, BW, SW, SH, top: [cz, cy], front: fz };

  // Seen from the side: the back, the flat top where the cat sleeps, the face, the keyboard's slope
  const side = soft([[-cz + 8.6, 0.4, 0.8], [-cz + 7.4, cy - 2.4, 2.2], [-cz + 4.6, cy, 1.2], [-cz, cy, 0.55], [0, Y, 0.5], [-fz, fy, 0.5], [-fz - 0.15, 0.4, 0.4]]);
  const B = 0.45, hull = new THREE.ExtrudeGeometry(side, { depth: BW - B * 2, bevelSize: B, bevelThickness: B, bevelSegments: 6, curveSegments: 10 });
  hull.translate(0, 0, -(BW - B * 2) / 2); hull.rotateY(Math.PI / 2);
  o.add(mesh(hull, plastic), mesh(new THREE.BoxGeometry(BW - 1.6, 0.6, fz + 6), dark, { at: [0, 0.3, -2.4] }));
  for (let i = 0; i < 9; i++) o.add(mesh(new THREE.BoxGeometry(0.16, 0.05, 2.6), dark, { at: [BW / 2 - 1.5 - i * 0.42, cy + B, cz - 2.6] }));
  out.top[1] += B;

  // The face: a dark frame with the glass in it. The case's bevel stands 0.45 proud, so everything starts there.
  const face = new THREE.Group(); face.position.set(0, Y, 0); face.rotation.x = -TILT; face.translateZ(B); o.add(face); out.face = face;
  const my = 3.05 + SH / 2, ring = round(SW + 1.35, SH + 1.35, 1.05); ring.holes.push(round(SW + 0.1, SH + 0.1, 0.75, new THREE.Path()));
  face.add(mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.62, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 5, curveSegments: 14 }), dark, { at: [0, my, 0] }));
  const round_ = shade(SW + 1.5, SH + 1.5, 1.1, 0.8, 0.4); round_.position.set(0, my - 0.12, 0.012); face.add(round_);
  o.add(under(BW - 0.2, fz + 8, 0.8, 0.85, 1.1)); o.children.at(-1).position.z = (fz - 8) / 2;
  const g = new THREE.PlaneGeometry(SW + 0.5, SH + 0.5, 48, 36), a = g.attributes.position;
  const bulge = (x, y) => 0.62 * (1 - 0.5 * (x / (SW / 2)) ** 2 - 0.5 * (y / (SH / 2)) ** 2);
  for (let i = 0; i < a.count; i++) a.setZ(i, bulge(a.getX(i), a.getY(i)));
  g.computeVertexNormals();
  out.glass = new THREE.Mesh(g, screen.glass); out.glass.position.set(0, my, 0.17); face.add(out.glass);
  /** A point of the glass (0 to 1) in the world. */
  out.spot = (u, v, to = new THREE.Vector3()) => { const x = (u - 0.5) * (SW + 0.5), y = (v - 0.5) * (SH + 0.5); return out.glass.localToWorld(to.set(x, y, bulge(x, y))); };

  // The maker's plate, a lamp and the colour knob
  const pw = Math.min(7.4, SW - 3.6);
  const plate = paint(Math.round(pw * 200), 220, (c, w, h) => {
    const m = c.createLinearGradient(0, 0, 0, h); m.addColorStop(0, '#5a342c'); m.addColorStop(1, '#43241f');
    c.fillStyle = m; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(247,230,196,.55)'; c.lineWidth = 5; c.beginPath(); c.roundRect(16, 16, w - 32, h - 32, 26); c.stroke(); c.fillStyle = '#f7e6c4'; c.textBaseline = 'middle'; c.textAlign = 'center';
    c.font = '800 110px "National Park"'; const k = Math.min(1, (w - 260) / c.measureText('Joshua Santiago Ibarra').width);
    c.font = `800 ${110 * k}px "National Park"`; c.fillText('Joshua Santiago Ibarra', w / 2, h / 2 + 8);
  });
  const foot = shade(pw, 1.05, 0.2, 0.5, 0.16); foot.position.set(-SW / 2 - 0.55 + pw / 2 + 0.05, 0.87, 0.014); face.add(foot);
  const px = -SW / 2 - 0.55 + pw / 2, tag = new THREE.ExtrudeGeometry(round(pw - 0.08, 1.02, 0.16), { depth: 0.1, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 8 }), uv = tag.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, tag.attributes.position.getX(i) / pw + 0.5, tag.attributes.position.getY(i) / 1.1 + 0.5);
  face.add(mesh(tag, std('#ffffff', { map: plate, roughness: 0.4 }), { at: [px, 0.94, 0.02] }));
  const brass = std('#d9b36a', { metalness: 0.85, roughness: 0.32 }); for (const s of [-1, 1]) face.add(mesh(new THREE.SphereGeometry(0.1, 16, 10), brass, { at: [px + s * (pw / 2 - 0.34), 0.94, 0.15] }));
  // Where the two halves of the case meet
  const seam = std('#a58c63', { roughness: 0.9 }); o.add(mesh(new THREE.BoxGeometry(BW - 1.1, 0.05, 0.05), seam, { at: [0, cy + B - 0.005, cz - 3.6] }));
  const flat = [Math.PI / 2, 0, 0], lx = SW / 2 - 1.45;
  face.add(mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.14, 28), dark, { turn: flat, at: [lx, 0.94, 0.06] }), mesh(new THREE.SphereGeometry(0.16, 20, 12), out.lamp = std('#e8341c', { emissive: '#ff2a0c', emissiveIntensity: 0.7, roughness: 0.15 }), { at: [lx, 0.94, 0.12] }));
  // The bell's grille, and the joint between the screen half and the keyboard half
  const hole = std('#2c1815', { roughness: 1 }), from = px + pw / 2 + 0.75, slots = Math.floor((lx - 0.75 - from) / 0.3) + 1;
  for (let i = 0; i < slots; i++) { const s = new THREE.ExtrudeGeometry(round(0.11, 0.72, 0.05), { depth: 0.012, bevelEnabled: false }); face.add(mesh(s, hole, { at: [from + i * 0.3, 0.94, 0.004] })); }
  face.add(mesh(new THREE.BoxGeometry(BW - 0.75, 0.075, 0.03), hole, { at: [0, 0.2, 0] }), mesh(new THREE.BoxGeometry(BW - 0.75, 0.04, 0.05), std('#fff3da', { roughness: 0.4 }), { at: [0, 0.14, 0] }));
  // The disk drive: a slot just under the screen
  out.slot = [SW / 2 - 2.45, 1.85]; const lips = new THREE.ExtrudeGeometry(round(4.75, 0.44, 0.12), { depth: 0.03, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 8 });
  face.add(mesh(lips, dark, { at: [...out.slot, 0] }), mesh(new THREE.BoxGeometry(4.24, 0.17, 0.02), hole, { at: [...out.slot, 0.066] }));
  const knob = new THREE.Group(); knob.scale.setScalar(0.86); knob.position.set(SW / 2 - 0.1, 0.94, 0.02);
  knob.add(mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.22, 40), dark, { turn: flat, at: [0, 0, 0.1] }), mesh(new THREE.CylinderGeometry(0.4, 0.46, 0.5, 14), std(C.cream), { turn: flat, at: [0, 0, 0.4] }), mesh(new THREE.BoxGeometry(0.1, 0.36, 0.06), std(C.cocoa), { at: [0, 0.2, 0.65] }));
  face.add(knob); out.knob = knob;

  const deck = new THREE.Group(); deck.position.set(0, Y - Math.sin(SLOPE) * DECK / 2, fz / 2); deck.rotation.x = SLOPE; deck.translateY(B); deck.translateZ(0.22); o.add(deck); out.deck = deck;
  const tray = new THREE.ExtrudeGeometry(round(13.5, 5.5, 0.4), { depth: 0.1, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); tray.rotateX(-Math.PI / 2);
  deck.add(mesh(tray, std('#2c1815', { roughness: 0.8 }), { at: [0, -0.06, 0] }));
  const well = shade(13.6, 5.6, 0.4, 0.7, 0.3); well.rotation.x = -Math.PI / 2; well.position.y = 0.012; deck.add(well);
  if (BW > 16) { const lip = round(14.35, 6.35, 0.65); lip.holes.push(round(13.75, 5.75, 0.46, new THREE.Path())); const l = new THREE.ExtrudeGeometry(lip, { depth: 0.1, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 10 }); l.rotateX(-Math.PI / 2); deck.add(mesh(l, plastic)); }
  return out;
}

/* Keys: tall, round-topped caps like the ones on a 1970s terminal */
const letters = (s) => s.split('').map((c) => [c]);
const ROWS = [
  [['ESC'], ...letters('1234567890-'), ['DEL']],
  [['TAB', null, 1.5], ...letters('QWERTYUIOP'), ['LINE', null, 1.5]],
  [['CTRL', null, 1.75], ...letters('ASDFGHJKL'), ['RETURN', null, 2.25]],
  [['SHIFT', null, 2.25], ...letters('ZXCVBNM'), [','], ['.'], ['SHIFT', null, 1.75]],
  [['CTRL', null, 2.5], [' ', null, 8], ['ALT', null, 2.5]],
];
const PX = 144, LEAN = [0.16, 0.07, 0, -0.08, -0.06], TRAVEL = 0.26;

export function keyboard(deck) {
  const keys = [], by = {}, art = Object.assign(document.createElement('canvas'), { width: 13 * PX, height: 5 * PX });
  const g = art.getContext('2d'), tex = new THREE.CanvasTexture(art); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const skin = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 });
  const draw = (k) => {
    const x = k.u * PX, y = k.row * PX, w = k.w * PX, hot = k.name === 'RETURN', dark = k.name.length > 1 && !hot, cx = x + w / 2, cy = y + PX / 2;
    const write = (s, size, dx = 0, dy = 4) => { g.font = `800 ${size}px "National Park"`; g.fillText(s, cx + dx, cy + dy); };
    g.fillStyle = hot ? C.mango : dark ? '#6b4238' : C.key; g.fillRect(x, y, w, PX);
    g.fillStyle = dark ? '#f7e6c4' : C.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (k.name.length > 1) write(k.name, k.w === 1 ? 31 : 35, 0, 3);
    else write(k.name, ',.'.includes(k.name) ? 80 : 58, 0, ',.'.includes(k.name) ? -14 : 4);
  };
  ROWS.forEach((r, row) => {
    let u = 0;
    for (const [name, , w = 1] of r) {
      const k = { name, w, u, row, down: 0, to: 0, held: false, wait: 0, home: new THREE.Vector3(u + w / 2 - 6.5, 0.12, row - 2) };
      draw(k);
      k.o = mesh(cap(k), skin); k.o.position.copy(k.home); k.o.rotation.x = LEAN[row]; k.o.userData.key = k;
      deck.add(k.o); keys.push(k); (by[name] ??= []).push(k); u += w;
    }
  });
  return {
    keys, by,
    press(name, hold) { const k = by[name]?.[0]; if (k) { k.down = 1; k.held = !!hold; k.wait = 0.07; } return k; },
    lift(name) { for (const k of by[name] || []) k.held = false; },
    tick(dt) {
      for (const k of keys) {
        if (k.wait > 0) k.wait -= dt; else if (!k.held) k.down = 0;
        if (Math.abs(k.down - k.to) < 1e-3) continue;
        k.to += (k.down - k.to) * Math.min(1, dt * (k.down ? 60 : 22)); k.o.position.y = k.home.y - k.to * TRAVEL;
      }
    },
  };
}
/** One cap: rounded rings from the skirt up to the shoulder, then a dished top that carries the legend. */
function cap({ u, row, w }) {
  const N = 40, H = 0.74, pos = [], uv = [], idx = [], rings = [];
  const loop = (hw, hd, r, height, top) => {
    rings.push(pos.length / 3);
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + Math.PI / N, c = Math.cos(a), s = Math.sin(a);
      const x = Math.sign(c) * Math.max(0, hw - r) + c * r, z = Math.sign(s) * Math.max(0, hd - r) + s * r;
      pos.push(x, height(x, z), z);
      uv.push(top ? (u + w / 2 + x) / 13 : (u + 0.05) / 13, 1 - (top ? row + 0.5 + z : row + 0.06) / 5);
    }
  };
  [[0.03, 0], [0.035, 0.12], [0.1, 0.46], [0.125, 0.6], [0.15, 0.68], [0.185, 0.725], [0.235, H]].forEach(([i, y], k) => loop(w / 2 - i, 0.5 - i, 0.14 + k * 0.012, () => y));
  const skirt = rings.length, hw = w / 2 - 0.235, hd = 0.265;
  const dish = (x, z) => H - 0.085 * (1 - Math.min(1, (w > 1.3 ? 0 : (x / hw) ** 2) + (z / hd) ** 2));
  for (const s of [1, 0.8, 0.55, 0.28, 0.02]) loop(hw - hd * (1 - s), hd * s, Math.min(0.212, hd * s), dish, true);
  for (let r = 0; r < rings.length - 1; r++) {
    if (r === skirt - 1) continue;
    for (let i = 0; i < N; i++) { const a = rings[r] + i, b = rings[r] + (i + 1) % N, c = rings[r + 1] + i, d = rings[r + 1] + (i + 1) % N; idx.push(a, c, b, b, c, d); }
  }
  const last = rings.at(-1); for (let i = 1; i < N - 1; i++) idx.push(last, last + i + 1, last + i);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Small things beside the terminal: a snake plant and a stack of floppy disks. The one marked "keycaps" comes loose, as o.disk. */
export function props(x) {
  const o = new THREE.Group(), plant = new THREE.Group(); o.position.x = x; plant.position.set(-1.1, 0, -5.4); o.add(plant);
  const pot = new THREE.LatheGeometry([[0, 0], [1.25, 0], [1.4, 0.12], [1.75, 2.5], [1.86, 2.62], [1.86, 3], [1.62, 3], [1.55, 2.5], [0, 2.4]].map((p) => new THREE.Vector2(...p)), 48);
  plant.add(mesh(pot, std('#fbeed6', { roughness: 0.35, side: THREE.DoubleSide })));
  plant.add(mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.1, 40), std('#4b2f24', { roughness: 1 }), { at: [0, 2.72, 0] }));
  const leaf = std('#ffffff', { side: THREE.DoubleSide, roughness: 0.45, map: paint(64, 512, (g, w, h) => {
    g.fillStyle = '#2f6b48'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const y = Math.random() * h; g.fillStyle = i % 2 ? 'rgba(150,196,140,.5)' : 'rgba(20,60,42,.5)'; g.beginPath(); for (let q = 0; q <= w; q += 8) g.lineTo(q, y + Math.sin(q * 0.4 + i) * 5); for (let q = w; q >= 0; q -= 8) g.lineTo(q, y + 5 + Math.sin(q * 0.3 + i) * 5); g.fill(); }
    g.fillStyle = '#e8d27c'; g.fillRect(0, 0, 6, h); g.fillRect(w - 6, 0, 6, h);
  }) });
  for (const [px, pz, h, ry, lean] of [[0, 0, 9.6, 0.1, 0], [0.5, 0.2, 8.1, 0.9, 0.14], [-0.5, 0.1, 8.7, -0.6, -0.12], [0.2, 0.5, 6.4, 0.4, 0.2], [-0.3, 0.5, 5.6, -1.1, -0.24], [0.7, -0.3, 6.9, 1.5, 0.24], [-0.8, -0.3, 7.2, -1.4, -0.2]]) {
    const g = new THREE.PlaneGeometry(1, 1, 6, 24), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const v = a.getY(i) + 0.5, q = a.getX(i) * 2, w = 0.62 * Math.sin(Math.min(1, 0.32 + v * 0.75) * Math.PI) ** 0.7 * (1 - v ** 6) || 0, tw = v * 0.7;
      a.setXYZ(i, q * w * Math.cos(tw) + lean * h * v * v * 0.6, v * h, Math.abs(q) * 0.22 * w + q * w * Math.sin(tw) * 0.5);
    }
    g.computeVertexNormals(); plant.add(mesh(g, leaf, { at: [px, 2.3, pz], turn: [0, ry, 0] }));
  }
  const spot = under(2.2, 2.2, 1.1, 0.8, 0.55); spot.position.set(-1, 0.015, -5.3); o.add(spot); const pile = under(4.1, 4.1, 0.2, 0.75, 0.5); pile.position.set(0.15, 0.02, 2.3); o.add(pile);
  const sleeve = std('#51403a', { roughness: 0.42 });
  [['cats', '#f2a52e', 0.1], ['sounds', '#f3e3c3', -0.22], ['keycaps', '#e98f86', 0.3]].forEach(([label, colour, ry], i) => {
    const art = std('#ffffff', { roughness: 0.5, map: paint(512, 512, (g) => {
      const m = g.createLinearGradient(0, 0, 512, 512); m.addColorStop(0, '#5c4942'); m.addColorStop(1, '#3b2d29'); g.fillStyle = m; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(255,226,200,.28)'; g.lineWidth = 4; g.strokeRect(9, 9, 494, 494); g.fillStyle = colour; g.fillRect(36, 30, 330, 128); g.fillStyle = C.wall; g.fillRect(490, 96, 22, 40);
      g.fillStyle = C.ink; g.font = '800 66px "National Park"'; g.textBaseline = 'middle'; g.fillText(label, 56, 98);
      g.fillStyle = '#120d0c'; g.strokeStyle = '#8b6f63'; g.lineWidth = 10; g.beginPath(); g.arc(256, 276, 62, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.roundRect(230, 370, 52, 118, 26); g.fill();
    }) });
    const one = mesh(new THREE.BoxGeometry(4, 0.13, 4), [sleeve, sleeve, art, sleeve, sleeve, sleeve], { at: [0.1, 0.08 + i * 0.16, 2.2], turn: [0, ry, 0] }); if (i === 2) o.disk = one; else o.add(one);
  });
  return o;
}
