// The table's room: its own light, its own physics, and put(), which places a piece on the table. The PC isn't in it; the falling dice hide the change.
import { THREE, small } from './stage.js';
import { RAPIER } from './physics.js';
import { coat } from './coat.js';

export const TABLE = -0.16; // height of the table top; the top of the mat is at 0
export const MAT = [15.5, 11]; // half its width and depth
export const room = new THREE.Scene(), tone = { toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.06 };
room.background = new THREE.Color('#2b211b'); room.fog = new THREE.Fog('#2b211b', 58, 120);

// Daylight from a window on the left. It follows the view, so the shadows stay sharp.
export const lamp = new THREE.DirectionalLight('#fff1de', 2.7);
lamp.castShadow = true;
lamp.shadow.mapSize.setScalar(small ? 2048 : 4096);
lamp.shadow.bias = -0.0004;
lamp.shadow.normalBias = 0.04;
Object.assign(lamp.shadow.camera, { left: -27, right: 27, top: 24, bottom: -24, near: 1, far: 90 });
lamp.shadow.radius = 2.4;
const fill = new THREE.DirectionalLight('#b9cdec', 0.55);
fill.position.set(22, 16, -10);
room.add(lamp, lamp.target, fill, new THREE.HemisphereLight('#f2f5ff', '#6a5644', 0.95));

export const world = new RAPIER.World({ x: 0, y: -24, z: 0 });
export const live = []; // every piece that can be knocked over

/** Puts a piece on the table. Its userData.box is its size for the physics, unless hull has its corners. kind: 'loose' can be knocked over, 'fixed' blocks the die. */
export function put(object, x, y, z, { s = 1, ry = 0, kind = 'fixed', hull, mass = 0.5 } = {}) {
  const holder = new THREE.Group(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0));
  object.scale.multiplyScalar(s); object.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = !m.userData.noShade; m.material = coat(m.material, kind === 'loose' ? [x, z] : null); } });
  holder.add(object); holder.position.set(x, y, z); holder.quaternion.copy(q); room.add(holder);
  const body = world.createRigidBody((kind === 'loose' ? RAPIER.RigidBodyDesc.dynamic().setLinearDamping(0.25).setAngularDamping(0.7) : RAPIER.RigidBodyDesc.fixed()).setTranslation(x, y, z).setRotation(q)), [a, b] = object.userData.box || [];
  const shape = hull ? RAPIER.ColliderDesc.convexHull(hull) : RAPIER.ColliderDesc.cuboid(...[0, 1, 2].map((i) => Math.max(0.03, ((b[i] - a[i]) / 2) * s))).setTranslation(...[0, 1, 2].map((i) => ((a[i] + b[i]) / 2) * s));
  world.createCollider(shape.setFriction(0.7).setRestitution(0.15).setMass(mass), body);
  const it = { o: holder, body, was: 0, home: { p: { x, y, z }, q: { x: q.x, y: q.y, z: q.z, w: q.w } } }; if (kind === 'loose') live.push(it); return it;
}

/** Back to where it belongs. */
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
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
