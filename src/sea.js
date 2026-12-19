// The sea round the island, and the physics. The island's files load when its disk is opened.
import { RAPIER } from './physics.js';
import { BACK, EDGE, TABLE, THREE, scene, small } from './stage.js';
import { mesh, paint, round, std } from './case.js';
import SEA from './assets/sea.png';

export const MAT = { w: 90, h: 39.5, z: 2 }, land = new THREE.Group(); land.visible = false; scene.add(land); // everything that comes with the disk
export const world = new RAPIER.World({ x: 0, y: -24, z: 0 });
const solid = (hx, hy, hz, x, y, z, friction = 1) => world.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction(friction));
solid(EDGE.x, 1, (EDGE.z - BACK) / 2, 0, TABLE - 1, (EDGE.z + BACK) / 2); solid(EDGE.x, 30, 1, 0, 30, BACK - 1); // the table and the wall

/* A desk mat, printed with how deep the water really is round Puerto Rico */
{ const img = Object.assign(new Image(), { src: SEA }); await img.decode();
  const px = small ? 20 : 26, w = Math.round(MAT.w * px), h = Math.round(MAT.h * px), BANDS = ['#9fdccb', '#6cc5bb', '#43a9ab', '#2d8d9a', '#237688', '#1d6278', '#195168', '#164459'].map((c) => new THREE.Color(c)).map((c) => c.getRGB({}, THREE.SRGBColorSpace)).map((c) => [c.r * 255, c.g * 255, c.b * 255]);
  const map = paint(w, h, (g) => {
    g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h), a = d.data, band = new Uint8Array(w * h), edge = px > 24 ? 2 : 1;
    for (let i = 0; i < band.length; i++) band[i] = Math.round(a[i * 4] / 32);
    for (let i = 0; i < a.length; i += 4) {
      const n = i / 4, b = band[n], line = b !== band[n + edge] || b !== band[n + edge * w] ? 0.3 : 0, cloth = (((i / 4) % w) + ((i / 4 / w) | 0)) % 3 === 0 ? -4 : (Math.random() - 0.5) * 5;
      for (let k = 0; k < 3; k++) a[i + k] = BANDS[b][k] + (235 - BANDS[b][k]) * line + cloth;
    }
    g.putImageData(d, 0, 0);
    g.strokeStyle = '#f7e6c4'; g.lineWidth = px * 0.16; g.setLineDash([px * 0.42, px * 0.24]); g.beginPath(); g.roundRect(px * 0.55, px * 0.55, w - px * 1.1, h - px * 1.1, px); g.stroke(); // stitching
  });
  const geo = new THREE.ExtrudeGeometry(round(MAT.w, MAT.h, 1.4), { depth: -TABLE - 0.04, bevelSize: 0.04, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 10 }), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, geo.attributes.position.getX(i) / MAT.w + 0.5, geo.attributes.position.getY(i) / MAT.h + 0.5);
  land.add(mesh(geo, [std('#ffffff', { map, roughness: 0.86 }), std('#164459')], { at: [0, TABLE + 0.02, MAT.z], turn: [-Math.PI / 2, 0, 0] }));
  solid(MAT.w / 2, 0.5, MAT.h / 2, 0, -0.5, MAT.z); }
export { RAPIER };
