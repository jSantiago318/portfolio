// The stage: renderer, light, the 3D kit, physics, and put(), which places a piece on the table.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import RAPIER from '@dimforge/rapier3d-compat';
import { coat } from './paint.js';
import sizes from './sizes.json';

await RAPIER.init();
const { Vector3: V } = THREE;
export const TABLE = -0.16; // height of the desk; the cutting mat's top is at 0

export const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#c'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; // keeps paint colours true
export const scene = new THREE.Scene();
scene.background = new THREE.Color('#3a2c22');
export const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 200);

// Morning sun through a window to the left. The wall round the window keeps the edges of the desk in shade.
const FROM = new V(-42, 60, 12), sun = new THREE.DirectionalLight('#fff1d6', 3.4), sky = new THREE.DirectionalLight('#cfe0ff', 0.55);
sun.position.copy(FROM);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 2.2;
Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 40, bottom: -40, near: 5, far: 140 });
sky.position.set(6, 24, 22);
scene.add(sun, sky, new THREE.HemisphereLight('#e9f1ff', '#b98f66', 1.25));
{ // The wall round the window, seen only as shade on the desk.
  const wall = new THREE.Group(), m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
  for (const [w, h, x, y] of [[40, 120, -56, 0], [40, 120, 56, 0], [120, 40, 0, 41], [120, 40, 0, -41]]) {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    bar.position.set(x, y, 0);
    bar.castShadow = true;
    wall.add(bar);
  }
  wall.position.copy(FROM).multiplyScalar(0.72);
  wall.lookAt(FROM);
  scene.add(wall);
}

export const world = new RAPIER.World({ x: 0, y: -24, z: 0 });
export const live = []; // every piece that can be knocked over
const kit = (await new GLTFLoader().loadAsync('/kit/kit.glb')).scene;
export const piece = {};
for (const n of kit.children) piece[n.name] = n;
const find = (id) => piece[THREE.PropertyBinding.sanitizeNodeName(id)];

export function points(o, s) {
  const out = [], v = new V();
  o.updateMatrixWorld(true);
  const inv = o.matrixWorld.clone().invert();
  o.traverse((m) => {
    if (!m.isMesh) return;
    const p = m.geometry.attributes.position, k = inv.clone().multiply(m.matrixWorld);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(k).multiplyScalar(s); out.push(v.x, v.y, v.z); }
  });
  return new Float32Array(out);
}

/** Puts a piece on the table. kind: 'loose' can be knocked over, 'fixed' blocks the die, 'ghost' is only for looks. bare: never grey (anything off the mat). */
export function put(id, x, y, z, { s = 1, ry = 0, rx = 0, rz = 0, q, kind = 'fixed', hull = false, mass = 0.5, object, bare = Math.abs(x) > 28 || Math.abs(z) > 19 } = {}) {
  const src = object || find(id);
  if (!src) throw new Error('no piece ' + id);
  const o = object || src.clone(true), holder = new THREE.Group();
  o.scale.multiplyScalar(s);
  o.traverse((m) => { if (m.isMesh) { m.castShadow = !m.userData.flat; m.receiveShadow = !m.userData.noShade; if (!bare) m.material = coat(m.material, kind === 'loose' ? [x, z] : null); } });
  holder.add(o);
  scene.add(holder);
  q = q || new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  holder.position.set(x, y, z);
  holder.quaternion.copy(q);
  if (kind === 'ghost') return { o: holder };

  const d = kind === 'loose' ? RAPIER.RigidBodyDesc.dynamic().setLinearDamping(0.25).setAngularDamping(0.7) : RAPIER.RigidBodyDesc.fixed();
  const body = world.createRigidBody(d.setTranslation(x, y, z).setRotation(q));
  let c;
  if (hull) c = RAPIER.ColliderDesc.convexHull(hull === true ? points(src, s) : hull);
  else {
    const [a, b] = object ? object.userData.box : sizes[id];
    const half = [0, 1, 2].map((i) => Math.max(0.03, ((b[i] - a[i]) / 2) * s)), mid = [0, 1, 2].map((i) => ((a[i] + b[i]) / 2) * s);
    c = RAPIER.ColliderDesc.cuboid(...half).setTranslation(...mid);
  }
  world.createCollider(c.setFriction(0.7).setRestitution(0.15).setMass(mass), body);
  const it = { o: holder, body, home: { p: { x, y, z }, q: { x: q.x, y: q.y, z: q.z, w: q.w } } };
  if (kind === 'loose') live.push(it);
  return it;
}

export function home(it) {
  const zero = { x: 0, y: 0, z: 0 };
  it.body.setTranslation(it.home.p, true);
  it.body.setRotation(it.home.q, true);
  it.body.setLinvel(zero, true);
  it.body.setAngvel(zero, true);
}

export function print(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d', { willReadFrequently: true }), w, h); // drawn on the processor, so the graphics card stays free for the opening
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export { THREE, RAPIER };
