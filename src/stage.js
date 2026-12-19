// The stage: the renderer, the sunny room with its table, and the camera.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { C, mesh, paint, round, std } from './case.js';

const { Vector3: V } = THREE;
export const small = matchMedia('(pointer: coarse)').matches, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TABLE = -0.16, BACK = -42, PCZ = -27, EDGE = { x: 56, z: 29 }; // the island's desk mat has its top at 0

export const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#c'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.92;
export const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 260);
scene.background = new THREE.Color('#8f4a40');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.28;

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
  scene.add(wall, skirting, table, floor); }

/* Afternoon sun. The shutters only stripe the wall and the PC, so the rest of the table stays in clear light. */
const aim = new V(0, 5, PCZ - 2), from = new V(-24, 25, 28).normalize();
const sun = new THREE.DirectionalLight('#ffe2b8', 4.2); sun.target.position.set(0, 0, -6); sun.position.copy(sun.target.position).addScaledVector(from, 90);
sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); sun.shadow.radius = 1.6; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06;
Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 46, bottom: -40, near: 5, far: 170 });
scene.add(sun, sun.target, new THREE.HemisphereLight('#fff0e0', '#c98a76', 1.15));
{ const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), blind = new THREE.Group(); blind.position.copy(aim).addScaledVector(from, 31); blind.lookAt(sun.position.clone().sub(sun.target.position).add(blind.position)); scene.add(blind);
  for (let y = 6; y < 44; y += 2.1) { const s = new THREE.Mesh(new THREE.BoxGeometry(120, 0.62, 0.05), ghost); s.position.y = y; s.castShadow = true; blind.add(s); } }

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
/** What the camera looks at. */
export const look = new V(0, 8, PCZ);
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
/** The line from the eye through the pointer. */
export const shoot = (e) => { mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); ray.setFromCamera(mouse, cam); return ray; };
export { THREE, V };
