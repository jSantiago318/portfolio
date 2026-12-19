// Two furry cats. The black one sleeps on the terminal; the orange one types.
import * as THREE from 'three';
import META from './assets/cats.json';
import BIN from './assets/cats.bin?url';

const V = (...a) => new THREE.Vector3(...a), clamp = THREE.MathUtils.clamp, UP = V(0, 1, 0);

/** Fur: the same skin drawn many times, each a little further out, with the gaps between hairs cut away. */
function fur(shells, length, rim) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { shells: { value: shells }, len: { value: length }, rim: { value: new THREE.Color(rim) } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float shells, len; varying float vH; varying vec3 vP;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vH = float(gl_InstanceID) / max(1., shells - 1.); vP = position;
        transformed += normal * len * vH + vec3(0., -.55, -.25) * len * vH * vH;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec3 rim; varying float vH; varying vec3 vP;
        float hair(vec3 p) { p = fract(p * .3183099 + vec3(.71, .113, .419)); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q = vP * 37. + 2.1 * sin(vP.yzx * 6.1 + 1.7) + 1.1 * sin(vP.zxy * 13.7) + vec3(0., vH * 1.2, 0.), f = fract(q) - .5; float r = hair(floor(q));
        if (vH > .01 && (vH > .35 + r * .65 || dot(f, f) > .42 * (1.15 - vH) * (1.15 - vH))) discard;
        diffuseColor.rgb *= diffuseColor.rgb * mix(.48, 1.18, vH) * (.82 + .36 * r);`)
      .replace('#include <opaque_fragment>', `float e = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.6);
        outgoingLight += rim * e * (.35 + vH);
        #include <opaque_fragment>`);
  };
  return m;
}

export async function loadCats(shells) {
  const buf = await (await fetch(BIN)).arrayBuffer(), geo = {};
  for (const [name, m] of Object.entries(META)) {
    const g = geo[name] = new THREE.BufferGeometry(), raw = new Uint16Array(buf, m.position, m.verts * 3), p = new Float32Array(raw.length);
    for (let i = 0; i < raw.length; i++) p[i] = (raw[i] / 65535) * m.size + m.lo[i % 3];
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, m.normal, m.verts * 3), 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(buf, m.color, m.verts * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, m.index, m.tris * 3), 1));
  }
  const skins = { orange: fur(shells, 0.078, '#5a2a10'), black: fur(shells, 0.082, '#4a2f2c') };
  const unseen = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), same = new THREE.Matrix4();
  const coat = (g, kind) => {
    const o = new THREE.InstancedMesh(g, skins[kind], shells), shade = new THREE.Mesh(g, unseen);
    for (let i = 0; i < shells; i++) o.setMatrixAt(i, same);
    o.frustumCulled = shade.frustumCulled = false; o.receiveShadow = shade.castShadow = true; o.add(shade);
    return o;
  };

  function head(kind) {
    const o = new THREE.Group(), black = kind === 'black'; o.add(coat(geo[kind + '-head'], kind));
    const iris = new THREE.MeshStandardMaterial({ color: black ? '#d8c23a' : '#8fb53c', roughness: 0.08, emissive: black ? '#6a5a08' : '#2c3f08', emissiveIntensity: 0.6 });
    const ink = new THREE.MeshStandardMaterial({ color: '#0a0706', roughness: 0.1 }), glint = new THREE.MeshBasicMaterial({ color: '#ffffff' }), lash = new THREE.MeshStandardMaterial({ color: black ? '#8a6a5e' : '#4a1c0a', roughness: 0.7 });
    const eyes = [-1, 1].map((s) => {
      const e = new THREE.Group(), open = new THREE.Group(), pupil = new THREE.Group(); e.position.set(s * 0.215, 0.05, 0.375); e.rotation.set(-0.08, s * 0.3, s * 0.1);
      const rim = new THREE.Mesh(new THREE.SphereGeometry(0.148, 24, 16), ink); rim.scale.set(1.04, 0.98, 0.92); rim.position.z = -0.012;
      const slit = new THREE.Mesh(new THREE.SphereGeometry(0.143, 28, 20, 0, 6.3, 0, 0.62), ink); slit.rotation.x = Math.PI / 2; slit.scale.set(0.62, 1, 1.15); pupil.add(slit);
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), glint); g.position.set(-0.045, 0.06, 0.125);
      open.add(rim, new THREE.Mesh(new THREE.SphereGeometry(0.14, 28, 20), iris), pupil, g);
      const shut = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.014, 8, 20, Math.PI * 0.86), lash); shut.rotation.z = Math.PI * 1.07; shut.position.set(0, 0.045, 0.135);
      e.add(open, shut); o.add(e);
      return { open, shut, pupil };
    });
    const hair = new THREE.MeshStandardMaterial({ color: '#fff6e8', roughness: 0.5 });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) o.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(s * 0.2, -0.16 - i * 0.035, 0.5), V(s * 0.5, -0.1 - i * 0.075, 0.56), V(s * 0.86, -0.06 - i * 0.17, 0.4)), 10, 0.0065, 4), hair));
    /** v: how open, 0 to 1. x, y: where the pupils point. */
    o.eyes = (v, x = 0, y = 0) => eyes.forEach((e) => { e.open.visible = v > 0.12; e.shut.visible = v <= 0.12; e.open.scale.y = Math.max(0.1, v); e.pupil.rotation.set(clamp(-y, -0.35, 0.35), clamp(x, -0.4, 0.4), 0); });
    return o;
  }

  /** A tail that follows moving points. */
  function tail(kind, thick, stripes) {
    const N = 26, R = 10, n = (N + 1) * R * 3, g = new THREE.BufferGeometry(), pos = new Float32Array(n), nor = new Float32Array(n), col = new Uint8Array(n), idx = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j < R; j++) {
      col.set(!stripes ? [44, 42, 46] : Math.sin(i * 1.35) > 0.2 || i > N - 4 ? [180, 105, 48] : [228, 153, 77], (i * R + j) * 3);
      if (i < N) { const a = i * R + j, b = i * R + (j + 1) % R; idx.push(a, b, a + R, b, b + R, a + R); }
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3, true)); g.setIndex(idx);
    const o = coat(g, kind), curve = new THREE.CatmullRomCurve3([], false, 'centripetal'), T = V(), P = V(), A = V(), B = V(), last = V();
    o.bend = (pts) => {
      curve.points = pts; last.set(1, 0.02, 0.01);
      for (let i = 0; i <= N; i++) {
        const s = i / N, r = thick * (1 - 0.18 * s) * (s > 0.9 ? Math.sqrt(Math.max(0, 1 - ((s - 0.9) / 0.1) ** 2)) : 1) + 0.004;
        curve.getPoint(s, P); curve.getTangent(s, T); A.copy(last).addScaledVector(T, -last.dot(T)).normalize(); last.copy(A); B.crossVectors(T, A);
        for (let j = 0; j < R; j++) {
          const a = (j / R) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), k = (i * R + j) * 3;
          nor[k] = A.x * c + B.x * d; nor[k + 1] = A.y * c + B.y * d; nor[k + 2] = A.z * c + B.z * d;
          pos[k] = P.x + nor[k] * r; pos[k + 1] = P.y + nor[k + 1] * r; pos[k + 2] = P.z + nor[k + 2] * r;
        }
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    };
    return o;
  }

  /* The black one */
  const black = new THREE.Group();
  {
    const body = coat(geo['black-sleep'], 'black'), hd = head('black'), tl = tail('black', 0.15); black.add(body, hd, tl);
    let awake = 0, want = 0, t = 0, twitch = 0; const look = V();
    Object.assign(black, {
      hang: 1.9, wake(s = 3) { want = s; }, stir() { twitch = 1; }, awake: () => awake,
      tick(dt, aim) {
        t += dt; want -= dt; twitch *= Math.exp(-dt * 7); awake += ((want > 0 ? 1 : 0) - awake) * Math.min(1, dt * 5);
        const br = Math.sin(t * 1.5) * 0.014, nap = 1 - awake; body.scale.set(1, 1 + br, 1 + br * 0.6);
        hd.position.set(-1, 0.66 + awake * 0.26 + br * 0.5, 0.62 - awake * 0.06);
        look.copy(aim).sub(black.position).divideScalar(black.scale.x).sub(hd.position);
        hd.rotation.set(0.2 * nap - Math.atan2(look.y, Math.hypot(look.x, look.z)) * awake * 0.8 + twitch * Math.sin(t * 60) * 0.03, 0.24 * nap + Math.atan2(look.x, look.z) * awake, 0.16 * nap + twitch * 0.05);
        hd.eyes(awake > 0.5 ? (Math.sin(t * 0.9) > 0.985 ? 0.1 : awake * 0.9) : 0);
        const w = Math.sin(t * 1.15) * 0.2 + twitch * 0.3 * Math.sin(t * 22), h = black.hang;
        tl.bend([V(1.28, 0.5, -0.1), V(1.62, 0.26, 0.3), V(1.5, 0.2, 0.86), V(1.42 + w * 0.15, -0.1, 1.08), V(1.4 + w * 0.5, -h * 0.5, 1.12 + h * 0.13), V(1.42 + w, -h * 0.86, 1.12 + h * 0.22), V(1.62 + w * 1.6, -h, 1.14 + h * 0.25), V(1.86 + w * 1.7, -h * 0.9, 1.16 + h * 0.23)]);
      },
    });
  }

  /* The orange one */
  const orange = new THREE.Group();
  {
    const inner = new THREE.Group(), pose = { sit: coat(geo['orange-sit'], 'orange'), land: coat(geo['orange-land'], 'orange'), leap: coat(geo['orange-leap'], 'orange') }, hd = head('orange'), tl = tail('orange', 0.13, true);
    inner.add(...Object.values(pose), hd, tl); orange.add(inner);
    const NECK = { sit: [0, 1.88, 0.3], land: [0, 1.16, 0.86], leap: [0, 1.5, 0.92] }, from = V(), look = V(), hops = [];
    let now = 'sit', t = 0, squash = 0, blink = 2, hop = null, u = 0, yaw = 0, goal = 0, tip = 0;
    const be = (n) => { now = n; for (const k in pose) pose[k].visible = k === n; }; be('sit');
    Object.assign(orange, {
      seat: V(), seatTurn: 0, pose: () => now, busy: () => !!hop || hops.length > 0,
      /** Jumps to make: { to, turn, time, high, tip, pose, done }. */
      go(list) { hops.push(...list); },
      drop() { hops.length = 0; },
      sitDown() { hops.length = 0; hop = null; orange.position.copy(orange.seat); yaw = goal = orange.seatTurn; tip = 0; be('sit'); },
      tick(dt, aim) {
        t += dt; blink -= dt; if (blink < -0.13) blink = 2 + Math.random() * 4; squash *= Math.exp(-dt * 13);
        if (!hop && hops.length) { hop = hops.shift(); u = 0; from.copy(orange.position); goal = hop.turn; }
        if (hop) {
          u = Math.min(1, u + dt / hop.time); orange.position.lerpVectors(from, hop.to, u * u * (3 - 2 * u)); orange.position.y += Math.sin(Math.PI * u) * hop.high;
          tip += ((hop.tip || 0) - tip) * Math.min(1, dt * 14); be(u < 0.1 ? 'land' : u < 0.82 ? 'leap' : hop.pose || 'land');
          if (u === 1) { const { done } = hop; be(hop.pose || 'land'); hop = null; squash = 1; done?.(); }
        }
        yaw += (goal - yaw) * Math.min(1, dt * 16); orange.rotation.set(tip, yaw, 0);
        const sat = now === 'sit', sq = squash * 0.16, k = Math.min(1, dt * 7); inner.scale.set(1 + sq * 0.5, 1 - sq + (sat ? Math.sin(t * 2.1) * 0.01 : 0), 1 + sq * 0.5);
        hd.position.set(...NECK[now]); look.copy(aim).sub(orange.position).divideScalar(orange.scale.x).sub(hd.position).applyAxisAngle(UP, -yaw);
        const ry = clamp(Math.atan2(look.x, look.z), -1, 1), rx = clamp(-Math.atan2(look.y, Math.hypot(look.x, look.z)), -0.6, 0.75);
        hd.rotation.x += (rx * (sat ? 0.75 : 0.35) + (now === 'land' ? 0.28 : 0) - hd.rotation.x) * k; hd.rotation.y += (ry * (sat ? 0.8 : 0.3) - hd.rotation.y) * k; hd.rotation.z = Math.sin(t * 0.5) * 0.05;
        hd.eyes(blink < 0 ? 0.1 : 1, ry * 0.4, -rx * 0.3);
        const w = Math.sin(t * 1.7), up = Math.max(0, w);
        tl.bend(sat ? [V(0, 0.28, -0.75), V(0.45, 0.14, -0.95), V(0.95, 0.12, -0.6), V(1.08, 0.12, 0), V(0.92, 0.13, 0.5), V(0.66, 0.14 + up * 0.08, 0.86), V(0.38, 0.16 + up * 0.22, 0.98)]
          : [V(0, 1.06, -1), V(0, 1.3, -1.35), V(w * 0.08, 1.75, -1.5), V(w * 0.18, 2.15, -1.42), V(w * 0.3, 2.42, -1.2), V(w * 0.36, 2.5, -1)]);
      },
    });
  }
  return { black, orange };
}
