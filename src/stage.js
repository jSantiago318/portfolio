// The stage: renderer, the sunny room with its table, the desk mat that is the sea, and the physics.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import RAPIER from '@dimforge/rapier3d-compat';
import { C, mesh, paint, round, std } from './case.js';
import SEA from './assets/sea.png';

await RAPIER.init();
const { Vector3: V } = THREE;
export const small = matchMedia('(pointer: coarse)').matches, TABLE = -0.16, BACK = -42, PCZ = -27; // the mat's top is at 0
export const EDGE = { x: 56, z: 29 }, MAT = { w: 90, h: 39.5, z: 2 };

export const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#c'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.92;
export const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 260);
scene.background = new THREE.Color('#8f4a40');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.28;
export const world = new RAPIER.World({ x: 0, y: -24, z: 0 });
export const solid = (hx, hy, hz, x, y, z, friction = 1) => world.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction(friction));

/* The room: a guava wall, a speckled table, and shutters you only see by their light */
const tile = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; }, R = Math.random;
const plaster = tile(paint(1024, 1024, (g) => {
  g.fillStyle = C.wall; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,205,190' : '150,70,64'},${R() * 0.035})`; g.beginPath(); g.ellipse(R() * 1024, R() * 1024, 10 + R() * 70, 3 + R() * 14, R() * 3, 0, 7); g.fill(); }
}), 4, 2);
const chips = tile(paint(1024, 1024, (g) => {
  g.fillStyle = '#efe0c8'; g.fillRect(0, 0, 1024, 1024);
  const c = ['#d99a88', '#b98a78', '#ecc88c', '#fbf1de', '#b0c2a8', '#d3b79c'];
  for (let i = 0; i < 900; i++) {
    const x = R() * 1024, y = R() * 1024, r = 3 + R() ** 3 * 20, n = 4 + (i % 3), a = R() * 6;
    g.fillStyle = c[i % 6];
    for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { if (x + ox < -30 || x + ox > 1054 || y + oy < -30 || y + oy > 1054) continue; g.beginPath(); for (let k = 0; k < n; k++) { const q = a + (k / n) * 6.283, s = r * (0.8 + 0.3 * Math.sin(i * 7 + k * 5)); g.lineTo(x + ox + Math.cos(q) * s, y + oy + Math.sin(q) * s); } g.fill(); }
  }
}), 1, 1);
{ const wall = mesh(new THREE.PlaneGeometry(240, 100), std('#ffffff', { map: plaster, roughness: 0.95 }), { at: [0, 20, BACK] }); wall.castShadow = false;
  const skirting = mesh(new THREE.BoxGeometry(240, 2.2, 0.5), std('#b9655b', { roughness: 0.9 }), { at: [0, 1.1, BACK + 0.25] });
  // The table top, with its stone cut to the size of the chips and a rounded front edge
  const d = EDGE.z - BACK, top = new THREE.ExtrudeGeometry(round(EDGE.x * 2, d, 1.6), { depth: 1.4, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 5, curveSegments: 12 }), uv = top.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 9.4, uv.getY(i) / 9.4);
  const table = mesh(top, std('#ffffff', { map: chips, roughness: 0.28 }), { at: [0, TABLE - 1.7, (EDGE.z + BACK) / 2], turn: [-Math.PI / 2, 0, 0] });
  const floor = mesh(new THREE.PlaneGeometry(340, 300), std('#8d4c3f', { roughness: 0.95 }), { at: [0, -30, 20], turn: [-Math.PI / 2, 0, 0] });
  scene.add(wall, skirting, table, floor);
  solid(EDGE.x, 1, d / 2, 0, TABLE - 1, (EDGE.z + BACK) / 2); solid(EDGE.x, 30, 1, 0, 30, BACK - 1); }

/* Afternoon sun. The shutters only stripe the wall and the PC, so the island stays in clear light. */
const aim = new V(0, 5, PCZ - 2), from = new V(-24, 25, 28).normalize();
const sun = new THREE.DirectionalLight('#ffe2b8', 4.2); sun.target.position.set(0, 0, -6); sun.position.copy(sun.target.position).addScaledVector(from, 90);
sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); sun.shadow.radius = 1.6; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06;
Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 46, bottom: -40, near: 5, far: 170 });
scene.add(sun, sun.target, new THREE.HemisphereLight('#fff0e0', '#c98a76', 1.15));
{ const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), blind = new THREE.Group(); blind.position.copy(aim).addScaledVector(from, 31); blind.lookAt(sun.position.clone().sub(sun.target.position).add(blind.position)); scene.add(blind);
  for (let y = 6; y < 44; y += 2.1) { const s = new THREE.Mesh(new THREE.BoxGeometry(120, 0.62, 0.05), ghost); s.position.y = y; s.castShadow = true; blind.add(s); } }

/* The sea: a desk mat, printed with how deep the water really is round Puerto Rico */
{ const img = Object.assign(new Image(), { src: SEA }); await img.decode();
  const px = small ? 20 : 26, w = Math.round(MAT.w * px), h = Math.round(MAT.h * px), BANDS = ['#9fdccb', '#6cc5bb', '#43a9ab', '#2d8d9a', '#237688', '#1d6278', '#195168', '#164459'].map((c) => new THREE.Color(c)).map((c) => c.getRGB({}, THREE.SRGBColorSpace)).map((c) => [c.r * 255, c.g * 255, c.b * 255]);
  const map = paint(w, h, (g) => {
    g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h), a = d.data, band = new Uint8Array(w * h), edge = px > 24 ? 2 : 1;
    for (let i = 0; i < band.length; i++) band[i] = Math.round(a[i * 4] / 32);
    for (let i = 0; i < a.length; i += 4) {
      const n = i / 4, b = band[n], line = b !== band[n + edge] || b !== band[n + edge * w] ? 0.3 : 0, cloth = (((i / 4) % w) + ((i / 4 / w) | 0)) % 3 === 0 ? -4 : (R() - 0.5) * 5;
      for (let k = 0; k < 3; k++) a[i + k] = BANDS[b][k] + (235 - BANDS[b][k]) * line + cloth;
    }
    g.putImageData(d, 0, 0);
    g.strokeStyle = '#f7e6c4'; g.lineWidth = px * 0.16; g.setLineDash([px * 0.42, px * 0.24]); g.beginPath(); g.roundRect(px * 0.55, px * 0.55, w - px * 1.1, h - px * 1.1, px); g.stroke(); // stitching
  });
  const geo = new THREE.ExtrudeGeometry(round(MAT.w, MAT.h, 1.4), { depth: -TABLE - 0.04, bevelSize: 0.04, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 10 }), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, geo.attributes.position.getX(i) / MAT.w + 0.5, geo.attributes.position.getY(i) / MAT.h + 0.5);
  scene.add(mesh(geo, [std('#ffffff', { map, roughness: 0.86 }), std('#164459')], { at: [0, TABLE + 0.02, MAT.z], turn: [-Math.PI / 2, 0, 0] }));
  solid(MAT.w / 2, 0.5, MAT.h / 2, 0, -0.5, MAT.z); }

/** Finds where the camera must stand to just fit some points. The edges of the window to keep free are in pixels. */
export function fit(pts, up, { top = 20, low = 20, side = 20, fov = cam.fov, w = innerWidth, h = innerHeight } = {}) {
  const c = new THREE.PerspectiveCamera(fov, w / h, 1, 900), dir = new V(0, Math.sin(up), Math.cos(up)), look = pts.reduce((a, p) => a.add(p), new V()).divideScalar(pts.length), p = new V(), tan = Math.tan((fov * Math.PI) / 360); let d = 60;
  for (let i = 0; i < 60; i++) {
    c.position.copy(look).addScaledVector(dir, d); c.lookAt(look); c.updateMatrixWorld();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q of pts) { p.copy(q).project(c); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const k = Math.max((x1 - x0) / (2 - (4 * side) / w), (y1 - y0) / (2 - (2 * (top + low)) / h));
    look.addScaledVector(new V(0, 1, 0).applyQuaternion(c.quaternion), ((y0 + y1) / 2 - (low - top) / h) * tan * d * 0.8); look.x += ((x0 + x1) / 2) * tan * d * (w / h) * 0.8; d *= 1 + (k - 1) * 0.7;
  }
  return { look, d, up, fov };
}
export { THREE, RAPIER, V };
