// You: the die. It rolls, it can be thrown, and it jumps in an arc to one spot. The table and the island both use it.
import { THREE, V } from './stage.js';
import { RAPIER } from './physics.js';
import { makeDie } from './dice.js';
import { COLOURS } from './solids.js';

const spin = () => (Math.random() - 0.5) * 2, cv = document.querySelector('#c'), ZERO = { x: 0, y: 0, z: 0 };
const DIR = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
const PUSH = { 4: 40, 6: 34, 8: 28, 10: 24, 12: 20, 20: 18 }; // flat-sided dice need more of a shove

/** k: how big the dice are. ground(x, z): how high the table is there. push, twist and top: how hard it is rolled, and how fast it can go. whirl: how much a throw spins it. arc(far): how long a jump takes. */
export function player(world, { k = 1, ground = () => 0, push = 1, twist = 68, top = 14, whirl = 8, arc = (far) => Math.min(1.25, 0.5 + far * 0.016) } = {}) {
  const skin = new THREE.Group(), die = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setLinearDamping(0.35).setAngularDamping(0.9).setCcdEnabled(true)), held = new Set(), stick = new V();
  let colour = COLOURS[0], you = makeDie(20, colour), drag = null, leap = null, throwing = 0, quiet = 0, on = () => false; skin.scale.setScalar(k);
  const turned = new THREE.Quaternion(), side = new V(), best = new V();
  /** The side that is nearest to facing up. Its y is 1 when the die lies flat. */
  const topSide = () => { turned.copy(die.rotation()); best.set(0, -9, 0); for (const [n] of you.tops) if (side.copy(n).applyQuaternion(turned).y > best.y) best.copy(side); return best; };
  const me = {
    die, skin, held, stick, moved: 0, hushed: false, // moved: how much you have played. hushed: a jump isn't a throw, so its number isn't called out
    get you() { return you; }, get colour() { return colour; }, get size() { return you.size * k; }, get leap() { return leap; }, get throwing() { return throwing; },
    become(sides, next) {
      const same = sides === you.sides && die.numColliders(); colour = next; you = makeDie(sides, colour); skin.clear(); skin.add(...you.look.children); skin.traverse((m) => { if (m.isMesh) { m.castShadow = !m.userData.flat; m.receiveShadow = true; } });
      if (same) return;
      if (die.numColliders()) world.removeCollider(die.collider(0), true);
      world.createCollider(RAPIER.ColliderDesc.convexHull(you.hull.map((v) => v * k)).setFriction(0.75).setRestitution(0.12).setMass(1.6), die);
      const p = die.translation(); die.setTranslation({ x: p.x, y: p.y + 0.8 * k, z: p.z }, true); die.setLinvel({ x: 0, y: 5 * k, z: 0 }, true); die.setAngvel({ x: spin() * 6, y: spin() * 4, z: spin() * 6 }, true);
    },
    put(x, z, y = ground(x, z) + me.size + 0.1) { die.setTranslation({ x, y, z }, true); die.setLinvel(ZERO, true); die.setAngvel(ZERO, true); die.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); leap = null; throwing = 0; },
    rolled: () => you.read(new THREE.Quaternion().copy(die.rotation())),
    grounded: () => !!world.castRay(new RAPIER.Ray(die.translation(), { x: 0, y: -1, z: 0 }), me.size + 0.3, true, undefined, undefined, undefined, die),
    toss() {
      if (!on() || !me.grounded()) return;
      die.applyImpulse({ x: stick.x * 4 + spin() * 2, y: 17, z: stick.z * 4 + spin() * 2 }, true); die.applyTorqueImpulse({ x: spin() * whirl, y: spin() * whirl * 0.62, z: spin() * whirl }, true); me.hushed = false; throwing = 0.35; quiet = 0; me.moved += 1;
    },
    /** Jumps in an arc and lands on one spot. */
    jump(x, z) {
      if (!on()) return; const p = die.translation(), far = Math.hypot(x - p.x, z - p.z); if (far < 0.6) return me.toss(); if (!me.grounded() && leap) return;
      const T = arc(far), y = ground(x, z) + me.size * 0.85, drift = (0.35 * T) / (1 - Math.exp(-0.35 * T)); die.setLinvel({ x: ((x - p.x) / T) * drift, y: ((y - p.y) / T + 12 * T) * (1 + 0.16 * T), z: ((z - p.z) / T) * drift }, true); die.setAngvel({ x: ((z - p.z) / far) * 9, y: spin() * 3, z: (-(x - p.x) / far) * 9 }, true); leap = { x, z, t: 0, T }; me.hushed = true; throwing = 0.35; quiet = 0; me.moved += 1;
    },
    /** The pointer: grab() when it goes down, pull() when it moves, and drop() says whether it was only a tap. */
    grab(e) { drag = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0, dx: 0, dy: 0 }; cv.setPointerCapture(e.pointerId); },
    pull(e) { if (!drag) return false; drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(drag.dx, drag.dy)); return true; },
    drop() { const tap = drag && drag.far < 9 && performance.now() - drag.t < 400; drag = null; return tap; },
    halt() { held.clear(); drag = null; },
    /** The keys, while on() says this is the game being played. */
    listen(playing, { leave, again }) {
      on = playing;
      addEventListener('keydown', (e) => {
        if (!on() || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') { e.preventDefault(); leave(); return; } if (e.code === 'Space' && e.target.closest?.('a, button')) return;
        if (DIR[e.code]) { held.add(e.code); e.preventDefault(); } if (e.code === 'Space') { if (!e.repeat) me.toss(); e.preventDefault(); } if (e.code === 'KeyR') again();
      });
      addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear()); cv.addEventListener('pointercancel', () => { drag = null; });
    },
    /** Moves the world along. True when a throw has just come to rest. */
    step(dt) {
      stick.set(0, 0, 0); for (const c of held) { stick.x += DIR[c][0]; stick.z += DIR[c][1]; } if (drag && drag.far > 9) stick.set(drag.dx / 70, 0, drag.dy / 70); if (stick.length() > 1) stick.normalize();
      const v = die.linvel(), m = die.mass(), shove = PUSH[you.sides] * push;
      if (stick.lengthSq() > 0.01) { me.moved += dt; leap = null; const go = (Math.max(0, 1 - Math.hypot(v.x, v.z) / top) + 0.1) * dt * m; die.applyTorqueImpulse({ x: stick.z * twist * go, y: 0, z: -stick.x * twist * go }, true); die.applyImpulse({ x: stick.x * shove * go, y: 0, z: stick.z * shove * go }, true); }
      world.timestep = dt; world.step();
      if (leap) { leap.t += dt; const p = die.translation(), a = die.linvel(), near = Math.hypot(leap.x - p.x, leap.z - p.z);
        if (leap.t < leap.T * 0.7 || !me.grounded()) { const left = Math.max(0.1, leap.T - leap.t); die.setLinvel({ x: (leap.x - p.x) / left, y: a.y, z: (leap.z - p.z) / left }, true); } // steered all the way, or a long jump flies past its spot
        else { const w = die.angvel(), n = topSide(); die.setLinvel({ x: a.x * 0.3 + (leap.x - p.x) * 5, y: a.y, z: a.z * 0.3 + (leap.z - p.z) * 5 }, true); die.setAngvel({ x: w.x * 0.3 - n.z * 7, y: w.y * 0.3, z: w.z * 0.3 + n.x * 7 }, true); leap.held = (leap.held || 0) + dt; leap.calm = near < 0.25 && n.y > 0.985 ? (leap.calm || 0) + dt : 0; if (leap.calm > 0.12) leap = null; } if (leap?.t > leap?.T + 1.2) leap = null; } // held in place and turned onto its nearest side, or it would balance on an edge, then roll off
      else if (throwing <= 0 && stick.lengthSq() < 0.01) { const a = die.linvel(), w = die.angvel(); if (Math.hypot(a.x, a.y, a.z) < 0.6 && Math.hypot(w.x, w.y, w.z) < 0.8 && topSide().y > 0.985) { die.setLinvel({ x: a.x * 0.5, y: a.y, z: a.z * 0.5 }, false); die.setAngvel({ x: w.x * 0.5, y: w.y * 0.5, z: w.z * 0.5 }, false); } } // lying flat, it stays put instead of creeping downhill
      if (throwing > 0) throwing = Math.max(0, throwing - dt) || -1;
      else if (throwing < 0) { const w = die.angvel(); quiet = Math.hypot(v.x, v.y, v.z) + Math.hypot(w.x, w.y, w.z) < 0.4 && me.grounded() ? quiet + dt : 0; if (quiet > 0.18) { throwing = 0; return true; } }
      return false;
    },
    sync() { skin.position.copy(die.translation()); skin.quaternion.copy(die.rotation()); },
  };
  return me;
}
