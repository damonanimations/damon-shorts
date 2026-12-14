// Tunnel kit for Tall Tale 3D: a tunnel boring machine (TBM), a river cutaway diorama, a riverbank surface set.
//   tbm({ gantries, name })  -> group facing +x (cutterhead front at local x 0, axis at y 0).
//        .set({ spin, xray, mud, erect: { alpha, ext, show }, jack, belt })  ·  .parts
//   ringGeo / segGeo: tunnel lining pieces (back half + a floor lip, as a cutaway)
//   diorama(E) -> { scene, sun, setDig(P), rings, AX }    river above, earth cut open at z = 0, tunnel along +x at y AX.y
//   riverbank(E) -> { scene, sun }                         the surface: near bank, river, far bank, skyline
//   boat(col) · statue() · confettiDraw(ctx, t, t0)
import * as THREE from 'three';
import { T, mat, canvasTex, sky, sunlight, clouds, hills, tree, signBoard, bunting } from './world.js';
import { rbox } from './road.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
const mesh = (geo, m, parent, cast = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = cast; o.receiveShadow = true; if (parent) parent.add(o); return o; };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, parent); b.position.set(x, y, z); return b; };
/** cylinder whose axis runs along x */
const xcyl = (r1, r2, len, m, x, y, z, parent, seg = 24) => { const g = new THREE.CylinderGeometry(r1, r2, len, seg); g.rotateZ(Math.PI / 2); const c = mesh(g, m, parent); c.position.set(x, y, z); return c; };

// Angle convention for anything round around the tunnel axis (x): y = r sin(phi), z = r cos(phi).
// phi = pi/2 top, pi back (z < 0), 3pi/2 bottom. The cutaway keeps phi in [pi/2, 3pi/2 + LIP].
export const LIP = 0.36;
/** an annular sector (ring piece) from phi0 to phi1, radii rIn..rOut, length w along +x (from x 0) */
export function segGeo(rIn, rOut, phi0, phi1, w, bev = 0.04) {
  const sh = new THREE.Shape(), n = Math.max(4, Math.ceil((phi1 - phi0) / 0.08));
  // shape coords: sx = -z, sy = y  (rotateY(+pi/2) then maps sx -> -z, extrude -> +x)
  const P = (r, p) => [-r * Math.cos(p), r * Math.sin(p)];
  for (let i = 0; i <= n; i++) { const [a, b] = P(rOut, phi0 + (phi1 - phi0) * i / n); i ? sh.lineTo(a, b) : sh.moveTo(a, b); }
  for (let i = n; i >= 0; i--) { const [a, b] = P(rIn, phi0 + (phi1 - phi0) * i / n); sh.lineTo(a, b); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.01, w - 2 * bev), bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 1, curveSegments: 4 });
  g.translate(0, 0, bev); g.rotateY(Math.PI / 2); return g;
}
/** a half-disc (or any sector) facing x, at x 0 */
function sectorGeo(r, phi0, phi1) { return segGeo(0.001, r, phi0, phi1, 0.12, 0); }

const skyTex = (col, seed) => canvasTex('skyl' + col + seed, 128, 256, (c) => { c.fillStyle = col; c.fillRect(0, 0, 128, 256); for (let y = 10; y < 256; y += 22) for (let x = 10; x < 128; x += 24) { c.fillStyle = rnd(x * 7 + y * 3 + seed) > 0.3 ? '#A9CDE6' : '#6E93B5'; c.fillRect(x, y, 14, 14); } });
const tower = (w, h, col, seed, x, z, parent) => { const m = mat({ map: skyTex(col, seed) }); m.map.repeat.set(w / 10, h / 20); const b = box(w, h, w, m, x, h / 2, z, parent); b.castShadow = false; return b; };
// ---------- materials ----------
const M = {
  yel: mat({ color: '#F2C230', roughness: 0.5 }), yelD: mat({ color: '#D99A1E', roughness: 0.5 }), steel: mat({ color: '#4A4E58', roughness: 0.5, metalness: 0.3 }),
  cutter: mat({ color: '#2E3038', roughness: 0.35, metalness: 0.6 }), shield: mat({ color: '#2E8A5B', roughness: 0.45, side: THREE.DoubleSide }),
  shieldIn: mat({ color: '#246B47', roughness: 0.6, side: THREE.DoubleSide }), concrete: mat({ color: '#CFC9BE', roughness: 0.9 }),
  chrome: mat({ color: '#DCE3EA', roughness: 0.2, metalness: 0.8 }), blue: mat({ color: '#2E5A9A', roughness: 0.35, metalness: 0.3 }),
  belt: mat({ color: '#26262C', roughness: 0.8 }), rail: mat({ color: '#8A8F99', roughness: 0.4, metalness: 0.5 }), frame: mat({ color: '#E8734A', roughness: 0.55 }),
  mud: mat({ color: '#7A5234', roughness: 1 }),
};
export const TBM = { R: 3.3, RING_OUT: 3.15, RING_IN: 2.8, RING_W: 1.5, SHIELD: 11, GANT: 10.5 };

/** the lining ring (cutaway: back half + floor lip), base at x 0, length RING_W */
export function ringGroup() {
  const g = new THREE.Group(), cuts = [Math.PI / 2, Math.PI / 2 + Math.PI / 3, Math.PI / 2 + 2 * Math.PI / 3, 1.5 * Math.PI + LIP];
  for (let i = 0; i < 3; i++) mesh(segGeo(TBM.RING_IN, TBM.RING_OUT, cuts[i] + 0.012, cuts[i + 1] - 0.012, TBM.RING_W - 0.03), M.concrete, g);
  return g;
}
export const SEG_CENTERS = [Math.PI / 2 + Math.PI / 6, Math.PI, Math.PI / 2 + 2 * Math.PI / 3 + (Math.PI / 3 + LIP) / 2];

/** the tunnel boring machine. Front (cutterhead face) at local x 0, pointing +x. */
export function tbm({ gantries = 7, name = 'DORIS' } = {}) {
  const g = new THREE.Group(), R = TBM.R - 0.05;
  // cutterhead (full disc, spins about x)
  const head = new THREE.Group(); head.position.x = -0.3; g.add(head);
  xcyl(R, R, 0.5, M.cutter, 0, 0, 0, head, 48);
  xcyl(R + 0.02, R + 0.02, 0.56, M.yel, 0, 0, 0, head, 48).scale.set(1, 1, 1);
  head.children[1].geometry = (() => { const gg = new THREE.TorusGeometry(R - 0.12, 0.16, 8, 48); gg.rotateY(Math.PI / 2); return gg; })(); head.children[1].position.x = 0.26;
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, s = new THREE.Group(); s.rotation.x = a; head.add(s); box(0.18, R - 0.3, 0.55, M.yel, 0.32, (R - 0.3) / 2 + 0.2, 0, s);
    for (let k = 0; k < 4; k++) { const c = xcyl(0.17, 0.17, 0.14, M.steel, 0.5, 0.75 + k * 0.62, 0.38 * (k % 2 ? 1 : -1), s, 14); c.rotation.set(0, 0, Math.PI / 2); } }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.8, 18), M.yelD); cone.rotation.z = -Math.PI / 2; cone.position.x = 0.65; cone.castShadow = true; head.add(cone);
  // shield: back half always, front half hidden in x-ray mode
  const front = new THREE.Group(); g.add(front);
  const shieldGeo = (p0, p1) => { const gg = new THREE.CylinderGeometry(R, R, TBM.SHIELD - 0.6, 48, 1, true, p0, p1); gg.rotateZ(Math.PI / 2); gg.translate(-0.6 - (TBM.SHIELD - 0.6) / 2, 0, 0); return gg; };
  // cylinder theta t: x = r sin t, z = r cos t (before rotateZ) -> after rotateZ(pi/2): y = r sin t, z = r cos t (same phi convention)
  mesh(shieldGeo(Math.PI / 2, Math.PI), M.shield, g);
  mesh(shieldGeo(-Math.PI / 2, Math.PI), M.shield, front);
  [-0.65, -TBM.SHIELD + 0.1].forEach((x) => { const tg = new THREE.TorusGeometry(R + 0.04, 0.12, 8, 48); tg.rotateY(Math.PI / 2); const t = mesh(tg, M.yelD, null); t.position.x = x; front.add(t); });
  // name plate on the outside (front half)
  const plate = canvasTex('plate' + name, 512, 160, (c) => { c.fillStyle = '#F4EFE4'; c.beginPath(); c.roundRect(6, 6, 500, 148, 24); c.fill(); c.lineWidth = 10; c.strokeStyle = '#1F1C33'; c.stroke();
    c.fillStyle = '#D8343F'; c.font = '900 108px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, 256, 86); });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), mat({ map: plate, roughness: 0.6 })); pl.position.set(-5.8, 1.0, 3.21); pl.rotation.x = -0.32; front.add(pl);
  // inside: bulkhead (pressure wall), chamber mud, screw conveyor
  const bulk = mesh(sectorGeo(R - 0.02, Math.PI / 2, 1.5 * Math.PI + 0.5), M.steel, g); bulk.position.x = -2.3;
  const mud = new THREE.Group(); mud.position.x = -0.56; g.add(mud);
  const mudM = mat({ map: T.dirt('#7A5234', [1, 1], false), roughness: 1 });
  const mudMesh = mesh(segGeo(0.05, R - 0.06, Math.PI / 2, 1.5 * Math.PI + 0.5, 1.7, 0.08), mudM, mud); mudMesh.position.x = -1.72;
  const screwA = V(-2.0, -2.3, -0.9), screwB = V(-7.2, 1.45, 0.85);
  { const d = screwB.clone().sub(screwA), c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, d.length(), 16), M.rail); c.position.copy(screwA.clone().add(screwB).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); c.castShadow = true; g.add(c); }
  // thrust jacks around the tail (back half), barrels fixed to the shield, rods reach back to the ring face
  const jacks = []; [0.62, 0.78, 0.92, 1.08, 1.22, 1.38].forEach((f) => {
    const phi = f * Math.PI, r = (TBM.RING_IN + TBM.RING_OUT) / 2, y = r * Math.sin(phi), z = r * Math.cos(phi);
    const barrel = xcyl(0.17, 0.17, 2.6, M.blue, -6.8, y, z, g, 14), rod = xcyl(0.08, 0.08, 1, M.chrome, 0, y, z, g, 10), pad = xcyl(0.24, 0.24, 0.12, M.steel, 0, y, z, g, 14);
    jacks.push({ barrel, rod, pad, y, z });
  });
  // erector: an arm that spins about x and pushes a segment out to the ring
  const erector = new THREE.Group(); erector.position.x = -TBM.SHIELD + 0.75; g.add(erector);
  xcyl(0.55, 0.55, 0.5, M.frame, 0, 0, 0, erector, 20);
  const arm = new THREE.Group(); erector.add(arm);
  box(0.36, 1.6, 0.36, M.frame, 0, 0.9, 0, arm); const slide = box(0.26, 1.0, 0.26, M.chrome, 0, 1.6, 0, arm);
  const grip = box(0.9, 0.16, 0.9, M.steel, 0, 2.1, 0, arm);
  const held = mesh(segGeo(TBM.RING_IN, TBM.RING_OUT, Math.PI / 2 - Math.PI / 6, Math.PI / 2 + Math.PI / 6, TBM.RING_W - 0.03), M.concrete, arm); held.position.x = -0.72;
  // back-up gantries (open frames on rails) + conveyor belt along the top
  const gants = new THREE.Group(); g.add(gants);
  const deckM = mat({ color: '#6A6F78', roughness: 0.7 }), equip = ['#2E5A9A', '#F28C28', '#F4EFE4', '#D8343F', '#5FA39A'];
  for (let i = 0; i < gantries; i++) {
    const x0 = -TBM.SHIELD - 0.5 - i * TBM.GANT, gx = x0 - TBM.GANT / 2;
    box(TBM.GANT - 0.4, 0.22, 2.9, deckM, gx, -1.2, 0, gants); box(TBM.GANT - 0.4, 0.16, 2.7, deckM, gx, 1.55, 0, gants);
    [-1, 1].forEach((s) => { for (let k = 0; k < 3; k++) { const px = x0 - 0.4 - k * (TBM.GANT - 0.8) / 2; box(0.18, 2.75, 0.18, M.frame, px, 0.18, s * 1.35, gants); box(0.16, 1.2, 0.16, M.frame, px, -1.85, s * 0.7, gants); } });
    [-1, 1].forEach((s) => box(TBM.GANT - 0.5, 0.12, 0.12, M.frame, gx, 0.6, s * 1.38, gants));
    for (let k = 0; k < 3; k++) { const ex = x0 - 1.8 - k * 3, eh = 0.9 + rnd(i * 3 + k) * 0.4; rbox(1.8, eh, 1.1, mat({ color: equip[(i + k) % 5], roughness: 0.5 }), ex, -1.09 + eh / 2, -0.75, gants, 0.12); }
    [x0 - 1.5, x0 - TBM.GANT + 1.5].forEach((wx) => [-0.7, 0.7].forEach((wz) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 16), M.steel); w.rotation.x = Math.PI / 2; w.position.set(wx, -2.28, wz); gants.add(w); }));
  }
  if (gantries) { rbox(3.0, 1.5, 1.1, mat({ color: '#F2C230', roughness: 0.45 }), -TBM.SHIELD - 3.4, -0.34, 0.75, gants, 0.15); }
  const beltLen = gantries * TBM.GANT + 1;
  if (gantries) box(beltLen, 0.12, 0.7, M.belt, -7.4 - beltLen / 2, 1.85, 0.9, g);
  const CLUMPS = 160, clumps = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22, 0), mat({ color: '#6E4A2E', roughness: 1 }), CLUMPS); clumps.castShadow = true; g.add(clumps); clumps.visible = !!gantries;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const st = { spin: 0, xray: false, mud: 1, erect: null, jack: 1.2, belt: 0, rings: true };
  g.set = (o = {}) => {
    Object.assign(st, o);
    head.rotation.x = st.spin; front.visible = !st.xray;
    mud.visible = st.mud > 0.01; mud.scale.x = Math.max(0.02, st.mud);
    jacks.forEach((j) => { j.barrel.position.x = -6.8; const a = -8.1, b = -8.1 - st.jack; j.rod.scale.x = Math.max(0.05, a - b); j.rod.position.x = (a + b) / 2; j.pad.position.x = b + 0.06; });
    const E = st.erect; erector.visible = true;
    if (E) { arm.rotation.x = Math.PI / 2 - (E.phi ?? Math.PI / 2); slide.position.y = 1.4 + 0.25 * (E.ext ?? 0); grip.position.y = 1.95 + 0.6 * (E.ext ?? 0); held.visible = E.show ?? true; held.position.y = -0.62 * (1 - (E.ext ?? 0)); }
    else { arm.rotation.x = Math.PI; held.visible = false; slide.position.y = 1.4; grip.position.y = 1.95; }
    if (clumps.visible) for (let i = 0; i < CLUMPS; i++) {
      const u = ((st.belt * 2.6 + i * (beltLen / CLUMPS)) % beltLen); e.set(i, i * 2, i * 3); q.setFromEuler(e);
      m4.compose(V(-7.6 - u, 2.05 + rnd(i) * 0.08, 0.9 + (rnd(i * 3) - 0.5) * 0.4), q, V(1, 0.8 + rnd(i * 5) * 0.5, 1)); clumps.setMatrixAt(i, m4);
    }
    clumps.instanceMatrix.needsUpdate = true; return g;
  };
  g.parts = { head, front, mud, jacks, erector, arm, held, gants, plate: pl, bulk };
  g.length = TBM.SHIELD + 0.5 + gantries * TBM.GANT; g.st = st; g.set({});
  return g;
}

// ---------- the river cutaway diorama ----------
export const AX = { y: -16 };            // tunnel axis height (water surface y 0)
export const RIVER = { x0: -26, x1: 26, bed: -5 };
export function diorama(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#3D8EE0', horizon: '#CBEAF8', ground: '#4A3426', r: 420 });
  const sun = sunlight(scene, E, { pos: [30, 60, 80], target: [0, -12, 0], box: 70, hemi: 1.35 });
  Object.assign(sun.key.shadow.camera, { near: 1, far: 260 }); sun.key.shadow.camera.updateProjectionMatrix(); sun.key.shadow.bias = -0.0008;
  clouds(scene, [[-60, 60, -220, 34], [40, 75, -240, 44], [120, 55, -200, 28], [-140, 58, -190, 30]]);
  hills(scene, { z: -230, list: [[-130, -240, 90, 30], [10, -250, 120, 40], [150, -235, 90, 28]] });
  const R = TBM.R, top = AX.y + R, bot = AX.y - R, X0 = -110, X1 = 110, D = 40;
  const layer = (col, w, h) => mat({ map: T.dirt(col, [w / 8, h / 8], false), roughness: 1 });
  const faceBox = (x0, x1, y0, y1, col) => { const w = x1 - x0, h = y1 - y0; const m = layer(col, w, h), side = mat({ color: shade(col, 0.8), roughness: 1 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, D), [side, side, side, side, m, side]); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, -D / 2); b.receiveShadow = true; scene.add(b); return b; };
  // banks (topsoil) and the riverbed mud, clay above the tunnel, rock below
  faceBox(X0, RIVER.x0, RIVER.bed, 0.6, '#9A6A43'); faceBox(RIVER.x1, X1, RIVER.bed, 0.6, '#9A6A43');
  faceBox(X0, X1, top, RIVER.bed, '#7D5A3E'); faceBox(X0, X1, -40, bot, '#6E6254');
  const grassTop = (x0, x1) => { const b = box(x1 - x0, 0.3, D, mat({ map: T.grass('#79C25A', [(x1 - x0) / 6, D / 6]) }), (x0 + x1) / 2, 0.75, -D / 2, scene); b.castShadow = false; };
  grassTop(X0, RIVER.x0); grassTop(RIVER.x1, X1);
  // the band the tunnel runs through: notched slab behind the machine, solid ahead of it
  const bandM = mat({ map: T.dirt('#86603E', [4, 1], false), roughness: 1 });
  const notch = (() => { const sh = new THREE.Shape(); sh.moveTo(0, top); sh.lineTo(D, top); sh.lineTo(D, bot); sh.lineTo(0, bot); sh.absarc(0, AX.y, R, -Math.PI / 2, Math.PI / 2, false);
    const gg = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 40 }); gg.rotateY(Math.PI / 2); return gg; })();
  const bore = new THREE.Mesh(notch, [mat({ color: '#6E4E34', roughness: 1 }), mat({ color: '#5E4430', roughness: 1, side: THREE.DoubleSide })]); bore.receiveShadow = true; scene.add(bore);
  const ahead = new THREE.Mesh(new THREE.BoxGeometry(1, top - bot, D), [bandM, bandM, bandM, bandM, layer('#86603E', 60, 7), bandM]); ahead.receiveShadow = true; scene.add(ahead);
  const setBore = (P, deep = 0) => { const a = Math.max(X0 + 0.1, P + 0.05); bore.scale.set(a - X0, 1, 1); bore.position.set(X0, 0, 0); ahead.scale.set(X1 - a, 1, (D - deep) / D); ahead.position.set((a + X1) / 2, (top + bot) / 2, -deep - (D - deep) / 2); };
  // the river: a translucent water block in the cutaway, a long surface going back
  const waterM = new THREE.MeshStandardMaterial({ color: '#3F8FD0', transparent: true, opacity: 0.62, roughness: 0.15, metalness: 0.1, depthWrite: false });
  const water = new THREE.Mesh(new THREE.BoxGeometry(RIVER.x1 - RIVER.x0, -RIVER.bed, D), waterM); water.position.set(0, RIVER.bed / 2, -D / 2); water.renderOrder = 2; scene.add(water);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(RIVER.x1 - RIVER.x0, 400), mat({ color: '#4C9AD6', roughness: 0.2 })); far.rotation.x = -Math.PI / 2; far.position.set(0, -0.02, -D - 200); scene.add(far);
  [[X0, RIVER.x0], [RIVER.x1, X1]].forEach(([a, b]) => { const g2 = new THREE.Mesh(new THREE.PlaneGeometry(b - a, 400), mat({ map: T.grass('#79C25A', [20, 60]) })); g2.rotation.x = -Math.PI / 2; g2.position.set((a + b) / 2, 0.6, -D - 200); scene.add(g2); });
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(RIVER.x1 - RIVER.x0, D), mat({ map: T.dirt('#5E4A3A', [6, 5], false) })); bed.rotation.x = -Math.PI / 2; bed.position.set(0, RIVER.bed + 0.01, -D / 2); scene.add(bed);
  // a few river stones and fish silhouettes in the water face, trees on the banks
  [[-40, -12], [-55, -26], [38, -10], [60, -24], [-70, -8], [80, -14], [-34, -30], [45, -34]].forEach(([x, z], i) => { const t = tree(1.5 + rnd(i) * 0.6); t.position.set(x, 0.9, z); scene.add(t); });
  const fishM = new THREE.MeshBasicMaterial({ color: '#2B6EA8', transparent: true, opacity: 0.7, depthWrite: false });
  const fish = []; for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12), fishM); f.scale.set(1.6, 0.7, 1); f.position.set(-18 + i * 8, -1.5 - rnd(i) * 2.5, -0.3); scene.add(f); fish.push(f); }
  // skyline far behind
  [[-90, -150, 16, 50, '#9DB0C8'], [-55, -170, 20, 72, '#A3B4CC'], [55, -160, 18, 60, '#97ABC6'], [95, -150, 14, 44, '#A9B9CF']].forEach(([x, z, w, h, c], i) => tower(w, h, c, i, x, z, scene));
  // lining rings: a pool reused per shot
  const ringPool = []; for (let i = 0; i < 90; i++) { const r = ringGroup(); r.visible = false; scene.add(r); ringPool.push(r); }
  const RX0 = X0 + 4;   // the first ring starts here
  const setRings = (front) => { const n = Math.max(0, Math.floor((front - RX0) / TBM.RING_W)); ringPool.forEach((r, i) => { r.visible = i < n; r.position.set(RX0 + i * TBM.RING_W, AX.y, 0); }); return RX0 + n * TBM.RING_W; };
  // rails on the lining floor (behind the newest ring)
  const rails = new THREE.Group(); scene.add(rails); [-0.7, 0.7].forEach((z) => box(1, 0.12, 0.14, M.rail, 0.5, 0, z, rails)); rails.position.y = AX.y - 2.62;
  const setRails = (x1) => { rails.scale.x = Math.max(0.01, x1 - RX0); rails.position.x = RX0; };
  return { scene, sun, setDig: setBore, setRings, setRails, water, fish, RX0 };
}

// ---------- the surface: riverbank park ----------
export function riverbank(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#3D8EE0', horizon: '#CBEAF8', r: 420 });
  const sun = sunlight(scene, E, { pos: [20, 30, 26], target: [-10, 0, 8], box: 30 });
  Object.assign(sun.key.shadow.camera, { near: 1, far: 160 }); sun.key.shadow.camera.updateProjectionMatrix();
  clouds(scene, [[-60, 50, -200, 30], [40, 64, -220, 40], [120, 46, -180, 24]]);
  hills(scene, { z: -200 });
  const near = new THREE.Mesh(new THREE.PlaneGeometry(400, 120), mat({ map: T.grass('#79C25A', [80, 24]) })); near.rotation.x = -Math.PI / 2; near.position.set(0, 0, 62); near.receiveShadow = true; scene.add(near);
  const farB = new THREE.Mesh(new THREE.PlaneGeometry(400, 160), mat({ map: T.grass('#79C25A', [80, 30]) })); farB.rotation.x = -Math.PI / 2; farB.position.set(0, 0, -116); farB.receiveShadow = true; scene.add(farB);
  const riverM = mat({ map: canvasTex('ripples', 256, 256, (c) => { c.fillStyle = '#4C9AD6'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = rnd(i) * 256, y = rnd(i * 3) * 256; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 4, x + 22, y); c.stroke(); } }, [60, 8]), roughness: 0.15, metalness: 0.1 });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(400, 34), riverM); river.rotation.x = -Math.PI / 2; river.position.set(0, -0.5, -15); river.receiveShadow = true; scene.add(river);
  const wallM = mat({ map: T.brick('#B8A58A', [60, 1]) });
  box(400, 1.0, 0.6, wallM, 0, -0.3, 2.2, scene); box(400, 1.0, 0.6, wallM, 0, -0.3, -32.2, scene);
  // railing along the near bank
  const railM = mat({ color: '#2E4E3F', roughness: 0.5 });
  box(400, 0.08, 0.08, railM, 0, 1.0, 3.0, scene); box(400, 0.06, 0.06, railM, 0, 0.55, 3.0, scene); for (let x = -200; x < 200; x += 2.2) box(0.08, 1.0, 0.08, railM, x, 0.5, 3.0, scene);
  // trees, benches, skyline on the far side
  [[-14, 12], [16, 14], [30, 9], [-58, 10], [-4, -40], [22, -44], [-30, -42], [48, -38]].forEach(([x, z], i) => { const t = tree(1.4 + rnd(i) * 0.6); t.position.set(x, 0, z); scene.add(t); });
  [[-80, -170, 14, 40, '#9DB0C8'], [-40, -190, 18, 56, '#A3B4CC'], [-5, -180, 12, 32, '#97ABC6'], [30, -200, 16, 60, '#A9B9CF'], [70, -175, 14, 42, '#9DB0C8'], [110, -190, 16, 50, '#A3B4CC']].forEach(([x, z, w, h, c], i) => tower(w, h, c, i + 7, x, z, scene));
  // a footbridge far upstream for scale
  { const bm = mat({ color: '#D8343F', roughness: 0.5 }); box(6, 0.5, 36, bm, 70, 3.2, -15, scene); [-30, 0].forEach((z) => box(1.2, 4, 1.2, mat({ color: '#B8A58A' }), 70, 1.2, z - 0.5, scene)); }
  return { scene, sun };
}

/** a little rowing boat, hull along x, floor top at y 0.32 */
export function boat(col = '#E8734A') {
  const g = new THREE.Group(), m = mat({ color: col, roughness: 0.5 }), w = mat({ color: '#F4EFE4', roughness: 0.5 });
  const sh = new THREE.Shape(); sh.moveTo(-1.7, 0.75); sh.lineTo(1.9, 0.75); sh.quadraticCurveTo(1.6, 0.0, 1.0, -0.05); sh.lineTo(-1.5, -0.05); sh.quadraticCurveTo(-1.8, 0.2, -1.7, 0.75);
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }), m); hull.geometry.translate(0, -0.2, -0.7); hull.castShadow = true; g.add(hull);
  box(3.2, 0.06, 1.25, mat({ color: '#9A6A43' }), 0.1, 0.3, 0, g); box(3.5, 0.1, 1.5, w, 0.1, 0.62, 0, g).scale.set(1, 1, 1);
  g.children[2].visible = false;   // keep the inside open
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.15), mat({ color: '#7A4A2E', roughness: 0.9 })); inner.rotation.x = -Math.PI / 2; inner.position.set(0.05, 0.565, 0); g.add(inner);
  box(0.3, 0.1, 1.25, mat({ color: '#9A6A43' }), 0.7, 0.6, 0, g);
  const stripe = box(3.55, 0.12, 1.62, w, 0.1, 0.42, 0, g); stripe.scale.set(1, 1, 1);
  return g;
}

/** a stone saint figure on a pedestal with a gold halo, candles and flowers (a tunnellers' shrine) */
export function shrine(Toon) {
  const g = new THREE.Group(), stone = mat({ color: '#C9C2B5', roughness: 0.9 });
  rbox(1.6, 1.2, 1.2, stone, 0, 0.6, 0, g, 0.1); rbox(2.4, 3.6, 0.5, mat({ color: '#8A7A66', roughness: 0.9 }), 0, 1.8, -0.55, g, 0.15);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.18, 8, 24, Math.PI), stone); arch.position.set(0, 3.6, -0.3); g.add(arch);
  const fig = new Toon({ body: '#D9D2C2', pattern: 'apron', patCol: '#E8E2D6', hat: 'bun', hatCol: '#CFC8BC' }, { height: 1.55, res: 1 });
  fig.tint('#E2DCD0'); fig.set({ mood: 'happy', blink: 1, armL: [70, -110], armR: [70, -110] }); fig.at(0, 1.2, 0); g.add(fig.group);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 32), new THREE.MeshStandardMaterial({ color: '#F2C230', emissive: '#E8B020', emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.3 })); halo.position.set(0, 2.82, -0.12); g.add(halo);
  const flame = new THREE.MeshStandardMaterial({ color: '#FFE08A', emissive: '#FFB020', emissiveIntensity: 1.4 });
  const candles = []; [-0.55, -0.25, 0.3, 0.6].forEach((x, i) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.28 + i * 0.05, 10), mat({ color: '#F7F2E6' })); c.position.set(x, 1.34 + i * 0.025, 0.4); g.add(c);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), flame); f.scale.y = 1.6; f.position.set(x, 1.55 + i * 0.05, 0.4); g.add(f); candles.push(f); });
  [[-0.8, '#F29BB5'], [0.85, '#F2D23A']].forEach(([x, c]) => { for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), mat({ color: c })); b.position.set(x + (rnd(k) - 0.5) * 0.3, 1.3 + rnd(k * 2) * 0.2, 0.3 + rnd(k * 3) * 0.2); g.add(b); } });
  g.fig = fig; g.candles = candles; return g;
}

/** 2D confetti burst drawn on the canvas from time t0 */
export function confetti(ctx, t, t0, n = 90) {
  const a = t - t0; if (a < 0) return;
  for (let i = 0; i < n; i++) {
    const x = 540 + (rnd(i) - 0.5) * 300 + (rnd(i * 2) - 0.5) * 1400 * Math.min(1, a * 1.6), y = 300 + (rnd(i * 5) * -500) * Math.min(1, a * 2) + 900 * a * a * (0.5 + rnd(i * 7));
    if (y > 2000) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a * 6 * (rnd(i * 3) - 0.5) + i); ctx.fillStyle = ['#D8343F', '#F2C230', '#3C6FB6', '#2E8A5B', '#F29BB5'][i % 5]; ctx.fillRect(-10, -5, 20, 10); ctx.restore();
  }
}
