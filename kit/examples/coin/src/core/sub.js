// Submarine kit for the Tall Tale world (added for "How does a submarine sink and float back up?", 29 Nov 2026).
//   submarine({ xray })  -> a chunky toy submarine, bow toward +x, origin at the hull's centre line (hull radius SUB.R).
//        Painted hull (yellow top, red bottom, flood-hole slots painted ON the hull), sail with sail planes, cruciform
//        stern with stern planes + propeller, hinged vent flaps on top of both ballast tanks.
//        .set({ vents 0..1, planes (rad, + = nose down), prop (rad) })
//        xray: true adds the inside: see-through outer hull, inner pressure hull, two annular ballast tanks whose water
//        fills from the bottom (.fill(fore, aft) 0..1), compressed-air flasks + pipes with flowing dots (.air(t, on)),
//        flood arrows (.flood(t, dir) +1 in / -1 out), escaping-air bubbles at the vents (.vent(t, on)).
//        Points for framing: .pts(name) in world space: 'hull', 'sail', 'vents', 'planes', 'tankF', 'tankA', 'flasks', 'bottom'
//   harbour(E)  -> dusk/night harbour: sea (y 0, also seen from below), pier along +z with lamp posts, headland,
//        underwater seabed with kelp + rocks + light shafts. .mode('dusk'|'night'|'under') switches sky/fog/lights.
//        .ripple(t) scrolls the water. Pier deck top = HB.deck, pier z HB.z0..HB.z1.
//   blueprint(E) -> navy grid x-ray room (escalator look) with a see-through waterline sheet: .waterline(on, y)
//   interior(E)  -> inside the sub: curved hull walls, pipes, warm bulbs, the oxygen maker (glass tank, two electrodes,
//        O2 / H2 bubbles, .o2.set(t, on, zap)), a DAYS UNDER flip board (.days.set(n)), a control panel. Floor y 0.
//   fish(col) -> a little cartoon fish facing +x (origin at its middle)
//   splash(scene, n) -> water burst particles: .update(t0, t, at, on)   bubbles(scene, n) -> rising bubble sprites
import * as THREE from 'three';
import { T, mat, canvasTex, sky, sunlight, clouds, hills } from './world.js';
import { rbox } from './road.js';
import { practical, flipBoard, shaft } from './fx.js';

export const SUB = { R: 1.3, L0: -6.2, L1: 6.0, TF: [2.3, 4.0], TA: [-3.8, -2.1], SAILX: 0.9 };
const INK = '#1F1C33', YEL = '#F2B632', RED = '#D8343F', NAVY = '#22305A';
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i });

/** hull radius at x (bow ellipse, parallel middle, stern cone) */
export function hullR(x) {
  const { R } = SUB;
  if (x > 4.2) return R * Math.sqrt(Math.max(0, 1 - ((x - 4.2) / 1.8) ** 2));
  if (x < -4.0) return Math.max(0.3, R - (R - 0.3) * ((-4.0 - x) / 2.2));
  return R;
}
const hullProfile = () => { const p = []; for (let i = 0; i <= 48; i++) { const x = SUB.L0 + (SUB.L1 - SUB.L0) * i / 48; p.push(new THREE.Vector2(Math.max(0.001, hullR(x)), x)); } p[0].x = 0.001; return p; };
// lathe uv: u = around (0.25 bottom, 0.75 top, 0/0.5 the sides), v = along (0 stern, 1 bow)
const U = (x) => (x - SUB.L0) / (SUB.L1 - SUB.L0);
function hullTex() {
  return canvasTex('subhull', 2048, 1024, (c, w, h) => {
    const X = (u) => u * w, Y = (v) => (1 - v) * h;
    c.fillStyle = YEL; c.fillRect(0, 0, w, h);
    c.fillStyle = RED; c.fillRect(0, 0, w * 0.47, h); c.fillRect(w * 0.97, 0, w * 0.03, h);         // red lower hull (u 0..0.47)
    c.fillStyle = '#F4EFE4'; c.fillRect(w * 0.47, 0, w * 0.012, h); c.fillRect(w * 0.958, 0, w * 0.012, h);   // white boot stripe both sides
    c.fillStyle = NAVY; c.fillRect(w * 0.715, Y(U(4.6)), w * 0.07, Y(U(-4.4)) - Y(U(4.6)));         // navy deck walkway on top
    c.strokeStyle = 'rgba(31,28,51,0.35)'; c.lineWidth = 3;                                              // panel seams
    for (let x = -4; x <= 4.5; x += 1.4) { c.beginPath(); c.moveTo(0, Y(U(x))); c.lineTo(w, Y(U(x))); c.stroke(); }
    // flood-hole slots painted ON the hull, under both ballast tanks (bottom, u 0.18..0.32)
    [SUB.TF, SUB.TA].forEach(([a, b]) => { for (let x = a + 0.15; x < b - 0.1; x += 0.32) for (const u of [0.19, 0.25, 0.31]) {
      c.fillStyle = '#2A1420'; c.beginPath(); c.roundRect(X(u) - 18, Y(U(x)) - 9, 36, 18, 9); c.fill(); } });
    // vent openings on top (seen when the flaps open)
    [SUB.TF, SUB.TA].forEach(([a, b]) => { const m = (a + b) / 2; [m - 0.45, m + 0.45].forEach((x) => { c.fillStyle = '#14122A'; c.fillRect(X(0.75) - 30, Y(U(x)) - 22, 60, 44); }); });
    // the hatch
    c.fillStyle = NAVY; c.beginPath(); c.ellipse(X(0.75), Y(U(-1.2)), 34, 22, 0, 0, 7); c.fill(); c.strokeStyle = '#F2B632'; c.lineWidth = 5; c.stroke();
  });
}

export function submarine({ xray = false } = {}) {
  const g = new THREE.Group(), { R } = SUB;
  const geo = new THREE.LatheGeometry(hullProfile(), 64); geo.rotateZ(-Math.PI / 2);
  const hullM = xray ? new THREE.MeshStandardMaterial({ color: '#7FD0FF', emissive: '#1E64C0', emissiveIntensity: 0.25, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, roughness: 0.3 })
    : mat({ map: hullTex(), roughness: 0.42, metalness: 0.05 });
  const hull = new THREE.Mesh(geo, hullM); hull.castShadow = !xray; hull.receiveShadow = true; hull.name = 'hull'; g.add(hull);
  const finM = xray ? hullM : mat({ color: YEL, roughness: 0.42 }), planeM = xray ? hullM : mat({ color: RED, roughness: 0.4 }), darkM = xray ? hullM : mat({ color: NAVY, roughness: 0.5 });
  // sail (conning tower)
  const sail = rbox(2.3, 1.75, 0.72, finM, SUB.SAILX, R + 0.72, 0, g, 0.3); sail.name = 'sail';
  if (!xray) { rbox(1.0, 0.12, 0.6, darkM, SUB.SAILX + 0.3, R + 1.6, 0, g, 0.05); cyl(0.04, 0.04, 0.7, darkM, SUB.SAILX - 0.6, R + 1.85, 0, g, 8); cyl(0.05, 0.05, 0.45, mat({ color: '#F4EFE4' }), SUB.SAILX - 0.2, R + 1.8, 0, g, 8); }
  // sail planes (pivot on the sail sides, rotate about z)
  const planes = [];
  const mkPlane = (x, y, span, chord, parent) => { const p = new THREE.Group(); p.position.set(x, y, 0); parent.add(p);
    [-1, 1].forEach((s) => rbox(chord, 0.09, span, planeM, 0, 0, s * (span / 2 + 0.34), p, 0.04)); planes.push(p); return p; };
  mkPlane(SUB.SAILX + 0.35, R + 1.0, 0.95, 0.75, g);
  // stern: rudder (vertical fins) + stern planes + propeller
  const sx = -5.35;
  [-1, 1].forEach((s) => rbox(0.9, 0.9, 0.08, finM, sx, s * 0.75, 0, g, 0.03));
  mkPlane(sx, 0, 0.75, 0.8, g);
  const prop = new THREE.Group(); prop.position.set(SUB.L0 - 0.05, 0, 0); g.add(prop);
  cyl(0.12, 0.12, 0.25, darkM, 0, 0, 0, prop, 10).rotation.z = Math.PI / 2;
  for (let k = 0; k < 4; k++) { const b = rbox(0.06, 0.55, 0.2, mat({ color: '#E2B33C', metalness: 0.5, roughness: 0.35 }), -0.05, 0, 0, null, 0.02); const a = new THREE.Group(); a.rotation.x = k * Math.PI / 2; b.position.y = 0.32; b.rotation.y = 0.5; a.add(b); prop.add(a); }
  if (xray) prop.visible = false;
  // vent flaps: hinged at their stern edge on top of each tank
  const vents = [];
  [SUB.TF, SUB.TA].forEach(([a, b]) => { const m = (a + b) / 2; [m - 0.45, m + 0.45].forEach((x) => {
    const h = new THREE.Group(); h.position.set(x - 0.22, R - 0.005, 0); g.add(h);
    const f = rbox(0.48, 0.07, 0.42, xray ? glow('#FFD24A', 0.6) : mat({ color: '#E2A21C', roughness: 0.45 }), 0.24, 0.035, 0, h, 0.025); f.name = 'vent flap'; vents.push(h); }); });
  g.set = ({ vents: vk = 0, planes: pa = 0, prop: pr = 0 } = {}) => { vents.forEach((h) => (h.rotation.z = vk * 1.15)); planes.forEach((p) => (p.rotation.z = -pa)); prop.rotation.x = pr; return g; };
  g.parts = { hull, sail, planes, prop, vents };
  // ---- x-ray insides ----
  if (xray) {
    const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.88, 9.0, 8, 32), new THREE.MeshStandardMaterial({ color: '#3C6FB6', emissive: '#22408A', emissiveIntensity: 0.3, transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.4 }));
    inner.rotation.z = Math.PI / 2; inner.name = 'pressure hull'; g.add(inner);
    const tankGeo = (a, b, r0, r1) => { const pts = [new THREE.Vector2(r0, a), new THREE.Vector2(r1, a), new THREE.Vector2(r1, b), new THREE.Vector2(r0, b), new THREE.Vector2(r0, a)]; const t = new THREE.LatheGeometry(pts, 48); t.rotateZ(-Math.PI / 2); return t; };
    const tanks = [], waters = [], clip = [];
    [SUB.TF, SUB.TA].forEach(([a, b], i) => {
      const wall = new THREE.Mesh(tankGeo(a, b, 0.92, 1.24), new THREE.MeshStandardMaterial({ color: '#BFEFFF', emissive: '#F2B632', emissiveIntensity: 0.0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); wall.name = 'ballast tank'; g.add(wall); tanks.push(wall);
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(tankGeo(a, b, 0.92, 1.24), 40), new THREE.LineBasicMaterial({ color: '#FFE9A0' })); g.add(edge);
      const pl = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); clip.push(pl);
      const wm = new THREE.MeshStandardMaterial({ color: '#19C2FF', emissive: '#0E8AD8', emissiveIntensity: 0.6, roughness: 0.2, side: THREE.DoubleSide, clippingPlanes: [pl] });
      const w = new THREE.Mesh(tankGeo(a + 0.03, b - 0.03, 0.94, 1.22), wm); w.name = 'tank water'; g.add(w); waters.push(w);
    });
    // compressed-air flasks + pipes up to both tank tops
    const flaskM = mat({ color: '#3DBE6A', roughness: 0.35, map: canvasTex('flask', 256, 64, (c) => { c.fillStyle = '#3DBE6A'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#F4EFE4'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AIR', 128, 34); }) });
    const flasks = new THREE.Group(); g.add(flasks);
    [[-0.3, -0.42], [0.3, -0.42], [0, -0.1]].forEach(([z, y]) => { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.1, 6, 16), flaskM); f.rotation.z = Math.PI / 2; f.rotation.x = Math.PI / 2; f.position.set(-0.4, y, z); f.name = 'air flask'; flasks.add(f); });
    const pipeM = glow('#7CF0B0', 0.4), paths = [];
    [SUB.TF, SUB.TA].forEach(([a, b]) => { const m = (a + b) / 2, sgn = Math.sign(m);
      const curve = new THREE.CatmullRomCurve3([V3(-0.4 + sgn * 0.9, -0.1, 0), V3(sgn * 0.9, 0.55, 0), V3(m - sgn * 0.6, 0.78, 0), V3(m, 0.93, 0)]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.05, 8), pipeM); tube.name = 'air pipe'; g.add(tube); paths.push(curve);
      const fit = cyl(0.12, 0.12, 0.08, pipeM, m, 0.95, 0, g, 16); fit.name = 'air fitting'; });   // the pipe ends in a fitting on the inner hull (tank floor), never loose inside the tank
    const dots = []; for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), glow('#E8FFF0', 2.2)); d.userData.noSolid = true; g.add(d); dots.push(d); }
    // flood arrows (under the tanks) and escaping-air bubbles (above the vents)
    const arrowM = glow('#7FD8FF', 1.4), arrows = [];
    [SUB.TF, SUB.TA].forEach(([a, b]) => { for (let x = a + 0.3; x < b - 0.1; x += 0.55) { const ar = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 12), arrowM); c.position.y = 0.13; ar.add(c); const s = cyl(0.04, 0.04, 0.3, arrowM, 0, -0.13, 0, ar, 8); s.castShadow = false; ar.userData.x = x; ar.userData.noSolid = true; g.add(ar); arrows.push(ar); } });
    const bub = []; const bt = bubbleTex();
    for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bt, color: '#E8FBFF', transparent: true, depthWrite: false })); g.add(s); bub.push(s); }
    g.fill = (fF, fA) => { [fF, fA].forEach((f, i) => { const y = g.position.y - 1.24 + 2.48 * Math.min(1, Math.max(0, f)); clip[i].constant = y; waters[i].visible = f > 0.005; }); return g; };
    g.air = (t, on) => { dots.forEach((d, i) => { const p = paths[i % 2], u = ((t * 0.9 + i / 12) % 1); d.visible = on > 0.01; d.position.copy(p.getPoint(u)); d.scale.setScalar(Math.max(0.01, on)); }); return g; };
    g.flood = (t, dir) => { arrows.forEach((ar, i) => { ar.visible = dir !== 0; const u = ((t * 1.3 + rnd(i) * 0.5) % 1);
      ar.rotation.z = dir > 0 ? 0 : Math.PI; ar.position.set(ar.userData.x, dir > 0 ? -1.9 + u * 0.9 : -1.15 - u * 0.9, (rnd(i * 3) - 0.5) * 0.6); ar.scale.setScalar(0.6 + 0.6 * Math.sin(Math.PI * u)); }); return g; };
    g.vent = (t, on) => { bub.forEach((s, i) => { const src = [SUB.TF, SUB.TA][i % 2], m = (src[0] + src[1]) / 2 + (i % 4 < 2 ? -0.45 : 0.45); const age = (t * 0.8 + rnd(i * 2.1)) % 1;
      s.visible = on > 0.01; s.position.set(m + (rnd(i) - 0.5) * 0.4 + Math.sin(t * 3 + i) * 0.06, R + 0.15 + age * 2.4, (rnd(i * 5) - 0.5) * 0.4); const sc = 0.1 + rnd(i * 7) * 0.16 + age * 0.08; s.scale.set(sc, sc, 1); s.material.opacity = on * 0.9 * Math.sin(Math.PI * Math.min(1, age * 1.2)); }); return g; };
    g.inside = { inner, tanks, waters, flasks, dots, arrows, bub };
    g.fill(0, 0); g.air(0, 0); g.flood(0, 0); g.vent(0, 0);
  }
  // framing points (world space)
  g.pts = (name) => { g.updateWorldMatrix(true, true); const L = [];
    if (name === 'hull') for (const x of [SUB.L0 - 0.3, -3, 0, 3, SUB.L1]) for (const [y, z] of [[R, 0], [-R, 0], [0, R], [0, -R]]) L.push(V3(x, x === SUB.L0 - 0.3 || x === SUB.L1 ? 0 : y, x === SUB.L0 - 0.3 || x === SUB.L1 ? 0 : z));
    if (name === 'sail') for (const x of [SUB.SAILX - 1.1, SUB.SAILX + 1.1]) for (const y of [R + 0.1, R + 1.95]) L.push(V3(x, y, 0));
    if (name === 'vents') [SUB.TF, SUB.TA].forEach(([a, b]) => { const m = (a + b) / 2; L.push(V3(m - 0.7, R + 0.05, 0.25), V3(m + 0.75, R + 0.05, -0.25), V3(m, R + 0.4, 0)); });
    if (name === 'tankF' || name === 'tankA') { const [a, b] = name === 'tankF' ? SUB.TF : SUB.TA; for (const x of [a, b]) for (const y of [-1.24, 1.24]) L.push(V3(x, y, 0)); }
    if (name === 'planes') { L.push(V3(SUB.SAILX + 0.35, R + 1.0, 1.25), V3(SUB.SAILX + 0.35, R + 1.0, -1.25), V3(-5.35, 0, 1.2), V3(-5.35, 0, -1.2)); }
    if (name === 'flasks') for (const x of [-1.4, 0.6]) for (const y of [-0.62, 0.1]) L.push(V3(x, y, 0));
    if (name === 'bottom') [SUB.TF, SUB.TA].forEach(([a, b]) => L.push(V3(a, -R, 0), V3(b, -R, 0)));
    return L.map((p) => p.applyMatrix4(g.matrixWorld)); };
  return g;
}

let bubT = null;
function bubbleTex() {
  if (bubT) return bubT; const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d');
  q.strokeStyle = 'rgba(255,255,255,0.95)'; q.lineWidth = 5; q.fillStyle = 'rgba(200,240,255,0.25)'; q.beginPath(); q.arc(32, 32, 26, 0, 7); q.fill(); q.stroke();
  q.fillStyle = 'rgba(255,255,255,0.95)'; q.beginPath(); q.ellipse(22, 22, 6, 9, 0.7, 0, 7); q.fill(); bubT = new THREE.CanvasTexture(c); return bubT;
}
let puffT = null;
function puffTex() {
  if (puffT) return puffT; const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d');
  const gr = q.createRadialGradient(32, 32, 4, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.7, 'rgba(235,248,255,0.85)'); gr.addColorStop(1, 'rgba(235,248,255,0)');
  q.fillStyle = gr; q.beginPath(); q.arc(32, 32, 30, 0, 7); q.fill(); puffT = new THREE.CanvasTexture(c); return puffT;
}
/** rising bubbles from a list of sources: .update(t, srcs, on, { rise, spread, size }) */
export function bubbles(scene, n = 40) {
  const list = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex(), color: '#E8FBFF', transparent: true, depthWrite: false })); s.userData.noSolid = true; scene.add(s); list.push(s); }
  return { list, update(t, srcs, on = 1, { rise = 3, spread = 0.5, size = 0.18, rate = 0.6 } = {}) {
    list.forEach((s, i) => { const src = srcs[i % srcs.length], age = (t * rate + rnd(i * 3.1)) % 1; s.visible = on > 0.01 && srcs.length > 0;
      if (!s.visible) return; s.position.set(src.x + (rnd(i) - 0.5) * spread + Math.sin(t * 3 + i) * 0.08, src.y + age * rise, src.z + (rnd(i * 7) - 0.5) * spread);
      const sc = size * (0.6 + rnd(i * 5) * 0.8); s.scale.set(sc, sc, 1); s.material.opacity = on * Math.min(1, Math.sin(Math.PI * age) * 1.6); }); } };
}
/** spray / splash: particles thrown up and out from points, then falling. .update(t, t0, srcs, { up, out, size, life }) */
export function splash(scene, n = 60) {
  const list = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: '#FFFFFF', transparent: true, alphaTest: 0.45, depthWrite: true })); s.userData.noSolid = true; scene.add(s); list.push(s); }   // solid cartoon puffs: in the depth buffer, so they get ink outlines and hide what is behind them
  return { list, update(t, t0, srcs, { up = 5, out = 1.5, size = 0.45, life = 1.1, loop = false, floor = -0.1, cull = null } = {}) {   // cull(pos, size) -> true hides a puff (e.g. inside a hull)
    list.forEach((s, i) => { const src = srcs[i % Math.max(1, srcs.length)]; let age = (t - t0 - rnd(i * 1.7) * 0.25) / life; if (loop) age = ((t - t0) / life + rnd(i * 2.3)) % 1;
      s.visible = !!src && age > 0 && age < 1; if (!s.visible) return;
      const a = rnd(i * 4.4) * Math.PI * 2, v = (0.5 + rnd(i * 9) * 0.6), T = age * life;
      const y = src.y + up * v * T - 9.8 * 0.5 * T * T; s.visible = y > floor;
      s.position.set(src.x + Math.cos(a) * out * v * T, y, src.z + Math.sin(a) * out * v * T);
      const sc = size * (0.6 + rnd(i * 3) * 0.8) * (0.7 + 0.6 * age) * Math.min(1, (1 - age) * 4); s.scale.set(sc, sc, 1); if (y - sc * 0.45 < floor + 0.02 || sc < 0.14 || (cull && cull(s.position, sc))) s.visible = false; }); } };
}

/** a little cartoon fish facing +x */
export function fish(col = '#F28C28') {
  const g = new THREE.Group(), m = mat({ color: col, roughness: 0.4 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12), m); body.scale.set(1.35, 1, 0.6); body.castShadow = true; g.add(body);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.26, 3), m); tail.rotation.z = Math.PI / 2; tail.position.x = -0.36; tail.scale.z = 0.35; g.add(tail);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 3), mat({ color: '#FFFFFF' })); fin.position.set(0.02, 0.22, 0); fin.scale.z = 0.3; g.add(fin);
  [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat({ color: '#FFFFFF' })); e.position.set(0.17, 0.06, s * 0.1); g.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), mat({ color: INK })); p.position.set(0.21, 0.06, s * 0.125); g.add(p); });
  // white stripe painted on (a ring just over the body)
  const st = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 20), mat({ color: '#FFFFFF' })); st.rotation.y = Math.PI / 2; st.scale.set(1, 1, 0.6); st.position.x = -0.06; st.scale.y = 1; g.add(st);
  g.swim = (t, i = 0) => { tail.rotation.y = Math.sin(t * 14 + i) * 0.5; };
  return g;
}

/** dusk / night harbour with an underwater world below y 0 */
export const HB = { deck: 1.0, z0: 2.4, z1: 4.6 };
export function harbour(E) {
  const scene = new THREE.Scene();
  const skyM = sky(scene, { top: '#2B3488', horizon: '#F79A6E', ground: '#F79A6E', r: 520 });
  const sun = sunlight(scene, E, { col: '#FFB27A', i: 2.4, pos: [-30, 14, 30], target: [0, 0, 2], box: 16, sky: '#9FB0FF', ground: '#6A4A6A', hemi: 0.9, env: 0.2 });
  const cl = clouds(scene, [[-120, 60, -330, 40], [70, 80, -360, 50], [190, 50, -300, 30]], '#FFC4B0');
  const hl = hills(scene, { z: -260, col: '#3E6A5A', list: [[-140, -270, 90, 34], [30, -290, 120, 46], [190, -260, 90, 30]] });
  // the sea: one big plane, seen from above (ripples) and from below (bright surface)
  const rip = canvasTex('subsea', 256, 256, (c) => { c.fillStyle = '#1F6F8C'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,214,170,0.45)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const x = rnd(i) * 256, y = rnd(i * 3) * 256, w = 10 + rnd(i * 5) * 20; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.stroke(); } }, [270, 270]);
  const seaM = mat({ map: rip, color: '#FFFFFF', roughness: 0.4, metalness: 0.05 });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), seaM); sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; sea.name = 'sea'; scene.add(sea);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshBasicMaterial({ color: '#4FB8E0', side: THREE.BackSide, fog: true })); under.rotation.x = -Math.PI / 2; under.position.y = -0.01; under.userData.noSolid = true; scene.add(under);
  // pier along x on +z side of the sub
  const posts = [];
  const plank = mat({ map: T.planks('#9A6A43', [6, 1]), color: '#FFFFFF' }), post = mat({ color: '#5A3A2A', roughness: 0.9 });
  const deck = box(26, 0.22, HB.z1 - HB.z0, plank, 0, HB.deck - 0.11, (HB.z0 + HB.z1) / 2, scene); deck.name = 'pier deck';
  for (let x = -12; x <= 12; x += 3) for (const z of [HB.z0 + 0.2, HB.z1 - 0.2]) { const p = cyl(0.16, 0.16, 19, post, x, (HB.deck - 0.2 - 18) / 2, z, scene, 10); p.name = 'pier post'; posts.push(p); }
  // tyres hung on the pier edge (fenders) and bollards
  // lamp posts with practical bulbs
  const lamps = [];
  [-4.5, 7].forEach((x) => { const pg = new THREE.Group(); pg.position.set(x, HB.deck, HB.z1 - 0.35); scene.add(pg);
    cyl(0.07, 0.09, 3.2, mat({ color: NAVY }), 0, 1.6, 0, pg, 10).name = 'lamp post'; const arm = box(0.5, 0.06, 0.06, mat({ color: NAVY }), -0.22, 3.15, 0, pg); arm.name = 'lamp post';
    const b = practical('bulb', { col: '#FFC46A', i: 0, dist: 10 }); b.position.set(-0.45, 3.15, 0); pg.add(b); lamps.push(b); });
  // a lighthouse on the headland (practical light far away)
  const lh = new THREE.Group(); lh.position.set(-60, 0, -120); scene.add(lh);
  cyl(2.2, 3, 16, mat({ color: '#F4EFE4', map: canvasTex('lh', 64, 256, (c) => { c.fillStyle = '#F4EFE4'; c.fillRect(0, 0, 64, 256); c.fillStyle = RED; for (let y = 0; y < 256; y += 64) c.fillRect(0, y, 64, 32); }) }), 0, 8, 0, lh, 18);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 12), glow('#FFE7A0', 3)); lamp.position.y = 17; lh.add(lamp);
  box(40, 3, 30, mat({ color: '#3E6A5A' }), 0, -0.5, 0, lh);
  // ---- under water ----
  const sandM = mat({ map: canvasTex('subsand', 256, 256, (c) => { c.fillStyle = '#D9B77A'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,240,200' : '140,100,60'},0.25)`; c.fillRect(rnd(i * 3) * 256, rnd(i * 7) * 256, 3, 3); } }, [300, 300]) });
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), sandM); bed.rotation.x = -Math.PI / 2; bed.position.y = -18; bed.receiveShadow = true; bed.name = 'seabed'; scene.add(bed);
  const deep = new THREE.Group(); scene.add(deep);
  const kelpM = mat({ color: '#2E9A5A', roughness: 0.7 }), rockM = mat({ color: '#5A5A9A', roughness: 0.9 });
  const kelps = [];
  for (let i = 0; i < 40; i++) { const x = (rnd(i) - 0.5) * 60, z = -6 - rnd(i * 3) * 30; const h = 3 + rnd(i * 5) * 6; const k = new THREE.Group(); k.position.set(x, -18, z); deep.add(k);
    for (let j = 0; j < 5; j++) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, h / 5, 4, 8), kelpM); s.position.y = (j + 0.5) * h / 5; k.add(s); } kelps.push(k); }
  for (let i = 0; i < 26; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 + rnd(i * 2) * 1.6, 0), rockM); r.position.set((rnd(i * 9) - 0.5) * 60, -18 + 0.3, -4 - rnd(i * 4) * 34); r.scale.y = 0.6; deep.add(r); }
  const shafts = []; for (let i = 0; i < 7; i++) { const s = shaft(2.5 + rnd(i) * 2, 22, '#BFF4FF', 0.22); s.position.set(-14 + i * 5, -0.05, -6 - rnd(i * 3) * 10); s.rotation.z = 0.25; s.userData.noSolid = true; deep.add(s); shafts.push(s); }
  // fog for the under-water look (only on in 'under' mode)
  const fogU = new THREE.FogExp2('#1C7AAE', 0.022);
  const api = { scene, sun, sea, under, deep, lamps, lighthouse: lamp, kelps, isUnder: false };
  api.mode = (m) => { api.isUnder = m === 'under';
    scene.fog = api.isUnder ? fogU : null; scene.background = api.isUnder ? new THREE.Color('#1C7AAE') : null; skyM.visible = !api.isUnder; cl.forEach((c) => (c.visible = !api.isUnder));
    posts.forEach((p) => (p.visible = !api.isUnder)); deck.visible = !api.isUnder; hl.visible = lh.visible = !api.isUnder;
    deep.visible = api.isUnder; bed.visible = api.isUnder; under.visible = api.isUnder;
    const night = m === 'night';
    skyM.material.uniforms.top.value.set(night ? '#0E1446' : '#2B3488'); skyM.material.uniforms.hor.value.set(night ? '#4A4FA8' : '#F79A6E'); skyM.material.uniforms.gnd.value.set(night ? '#4A4FA8' : '#F79A6E');
    sun.key.color.set(api.isUnder ? '#BFEFFF' : night ? '#9FB4FF' : '#FFB27A'); sun.key.intensity = api.isUnder ? 2.6 : night ? 1.0 : 2.4;
    scene.traverse((o) => { if (o.isHemisphereLight) { o.color.set(api.isUnder ? '#7FD8FF' : night ? '#3A4FA8' : '#9FB0FF'); o.groundColor.set(api.isUnder ? '#1C4A7A' : night ? '#1D2A6B' : '#6A4A6A'); o.intensity = api.isUnder ? 1.6 : night ? 0.6 : 0.9; } });
    cl.forEach((c) => c.material.color.set(night ? '#7E86B8' : '#FFC4B0'));
    lamps.forEach((b) => (b.light.intensity = night ? 9 : 5)); lamp.material.emissiveIntensity = night ? 4 : 2.5;
    return api; };
  api.ripple = (t) => { seaM.map.offset.set(t * 0.004, t * 0.002); kelps.forEach((k, i) => k.children.forEach((s, j) => { s.position.x = Math.sin(t * 1.2 + i + j * 0.6) * 0.06 * j; })); };
  api.mode('dusk');
  return api;
}

/** navy blueprint room for x-ray cutaways */
export function blueprint(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#16245A');
  const grid = canvasTex('bpgrid', 512, 512, (c) => { c.fillStyle = '#1A2B6A'; c.fillRect(0, 0, 512, 512); c.strokeStyle = 'rgba(120,170,255,0.35)'; c.lineWidth = 2; for (let i = 0; i <= 512; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); }
    c.strokeStyle = 'rgba(120,170,255,0.14)'; c.lineWidth = 1; for (let i = 0; i <= 512; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); } }, [20, 20]);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), new THREE.MeshBasicMaterial({ map: grid })); back.position.set(0, 0, -14); back.userData.noSolid = true; scene.add(back);
  const floorT = grid.clone(); floorT.repeat.set(20, 20); floorT.needsUpdate = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ map: floorT })); floor.rotation.x = -Math.PI / 2; floor.position.y = -5; floor.userData.noSolid = true; scene.add(floor);
  scene.environment = E.envMap; scene.environmentIntensity = 0.3;
  scene.add(new THREE.HemisphereLight('#BFD8FF', '#1A2B6A', 1.4));
  const key = new THREE.DirectionalLight('#FFE2C2', 1.6); key.position.set(4, 8, 6); scene.add(key);
  // see-through sea sheet at the waterline
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ color: '#3FA8FF', emissive: '#1E64E0', emissiveIntensity: 0.4, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
  wl.rotation.x = -Math.PI / 2; wl.userData.noSolid = true; scene.add(wl);
  const wlEdge = new THREE.Group();
  return { scene, waterline(on, y = 0) { wl.visible = wlEdge.visible = on; wl.position.y = y; wlEdge.position.y = y; } };
}

/** inside the submarine: floor y 0, hull wall along x, the oxygen maker against the back wall (z -1.6) */
export function interior(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#141A3A');
  scene.environment = E.envMap; scene.environmentIntensity = 0.35;
  scene.add(new THREE.HemisphereLight('#B8C8FF', '#5A3A5A', 1.35)); const fillI = new THREE.PointLight('#FFD2A0', 7, 10, 1.4); fillI.position.set(1.0, 2.8, 2.4); scene.add(fillI);
  const wallM = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.7, side: THREE.BackSide, map: canvasTex('subwall', 512, 256, (c) => { c.fillStyle = '#4A98BC'; c.fillRect(0, 0, 512, 256); c.strokeStyle = 'rgba(15,30,60,0.45)'; c.lineWidth = 6; for (let x = 0; x <= 512; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke(); } c.fillStyle = 'rgba(15,30,60,0.6)'; for (let x = 20; x < 512; x += 128) for (let y = 20; y < 256; y += 60) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.beginPath(); c.arc(x + 88, y, 5, 0, 7); c.fill(); } }, [6, 3]) });
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 14, 48, 1, true), wallM); shell.rotation.z = Math.PI / 2; shell.position.set(0, 1.0, 1.6); scene.add(shell);
  const floor = box(14, 0.2, 9.4, mat({ color: '#FFFFFF', map: canvasTex('grate', 128, 128, (c) => { c.fillStyle = '#4E4A86'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#25254A'; c.lineWidth = 6; for (let i = 0; i <= 128; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); } }, [14, 9]) }), 0, -0.1, 1.6, scene); floor.name = 'floor';
  // pipes along the ceiling
  [['#D8343F', 0.9], ['#F2B632', 0.6], ['#3DBE6A', 0.3]].forEach(([col, z], i) => { const p = cyl(0.07, 0.07, 14, mat({ color: col, roughness: 0.4 }), 0, 3.3 - i * 0.05, z - 0.3, scene, 10); p.rotation.z = Math.PI / 2; p.name = 'pipe'; });
  // warm hanging bulbs
  const bulbs = []; [-3, 0.2, 3.2].forEach((x) => { const b = practical('bulb', { col: '#FFB45A', i: 8, dist: 7 }); b.position.set(x, 3.6, -0.75); scene.add(b); bulbs.push(b); });   // hung clear of the ceiling pipes (z 0..0.6)
  // back-wall panel with dials (painted)
  const pan = canvasTex('subpanel', 512, 256, (c) => { c.fillStyle = '#E8E2D0'; c.fillRect(0, 0, 512, 256); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(4, 4, 504, 248);
    for (let i = 0; i < 4; i++) { const x = 70 + i * 124; c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, 100, 46, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); c.strokeStyle = RED; c.beginPath(); c.moveTo(x, 100); c.lineTo(x + 30 * Math.cos(-0.8 + i), 100 + 30 * Math.sin(-0.8 + i)); c.stroke(); c.strokeStyle = INK; }
    [RED, '#3DBE6A', '#F2B632', '#3C6FB6'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(70 + i * 124, 200, 18, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); }); });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), mat({ map: pan })); panel.position.set(-5.0, 1.7, -2.08); panel.rotation.x = 0.08; scene.add(panel);
  box(2.4, 1.3, 0.25, mat({ color: NAVY }), -5.0, 1.7, -2.24, scene).name = 'panel box';
  // round bulkheads closing both ends, each with a painted round door
  const bh = canvasTex('bulkhead', 512, 512, (c) => { c.fillStyle = '#2A5E7E'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#F2B632'; c.beginPath(); c.ellipse(256, 300, 110, 150, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 12; c.stroke();
    c.fillStyle = '#3C6FB6'; c.beginPath(); c.ellipse(256, 300, 84, 124, 0, 0, 7); c.fill(); c.strokeStyle = '#D8343F'; c.lineWidth = 14; c.beginPath(); c.arc(256, 300, 40, 0, 7); c.stroke(); });
  [-7, 7].forEach((x) => { const d = new THREE.Mesh(new THREE.CircleGeometry(4.8, 48), mat({ map: bh })); d.position.set(x, 1.0, 1.6); d.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; d.name = 'bulkhead'; scene.add(d); });
  // ---- the oxygen maker: a cabinet with a glass tank, two electrodes, bubbles, painted labels ----
  const o2 = new THREE.Group(); o2.position.set(0.6, 0, -1.55); scene.add(o2);
  rbox(1.9, 0.85, 0.75, mat({ color: '#3C6FB6', roughness: 0.5 }), 0, 0.425, 0, o2, 0.06).name = 'o2 cabinet';
  const tank = rbox(1.6, 1.05, 0.55, new THREE.MeshStandardMaterial({ color: '#CFF4FF', transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false }), 0, 0.85 + 0.525, 0, o2, 0.05); tank.name = 'glass tank'; tank.userData.noSolid = true;
  const water = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.82, 0.46), new THREE.MeshStandardMaterial({ color: '#4FB4FF', emissive: '#2A7FD0', emissiveIntensity: 0.5, transparent: true, opacity: 0.55, depthWrite: false })); water.position.y = 0.85 + 0.44; water.userData.noSolid = true; o2.add(water);
  const elec = []; [-0.4, 0.4].forEach((x, i) => { const e = cyl(0.045, 0.045, 0.95, mat({ color: i ? '#C9C2B5' : '#E2B33C', metalness: 0.6, roughness: 0.3 }), x, 0.85 + 0.6, 0, o2, 10); e.name = 'electrode'; elec.push(e); });
  rbox(1.9, 0.22, 0.75, mat({ color: NAVY, roughness: 0.5 }), 0, 1.98, 0, o2, 0.05).name = 'o2 lid';
  // label strip painted on the lid front + the cabinet front
  const lab = canvasTex('o2lab', 1024, 128, (c) => { c.fillStyle = '#F2B632'; c.fillRect(0, 0, 1024, 128); c.fillStyle = NAVY; c.font = '900 76px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OXYGEN  MAKER', 512, 68); });
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.2), mat({ map: lab })); lp.position.set(0, 1.98, 0.38); o2.add(lp);
  const front = canvasTex('o2front', 1024, 448, (c) => { c.fillStyle = '#3C6FB6'; c.fillRect(0, 0, 1024, 448); c.font = '900 150px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#7FE8FF'; c.fillText('O₂', 296, 230); c.fillStyle = '#FFD24A'; c.fillText('H₂', 728, 230); c.strokeStyle = '#F4EFE4'; c.lineWidth = 10; c.beginPath(); c.moveTo(512, 60); c.lineTo(512, 390); c.stroke(); });
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.79), mat({ map: front })); fp.position.set(0, 0.425, 0.38); o2.add(fp);
  // lightning bolt glints on the electrodes (zap) and the bubbles
  const zaps = []; elec.forEach((e) => { for (let k = 0; k < 4; k++) { const z = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), glow('#FFF6A0', 5)); z.scale.set(1, 2.6, 1); z.position.set(e.position.x + (k % 2 ? 0.07 : -0.07), 1.12 + k * 0.09, 0.06); z.userData.noSolid = true; z.userData.k = k; z.userData.x = e.position.x; o2.add(z); zaps.push(z); } });
  const bub = []; for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex(), color: '#FFFFFF', transparent: true, depthWrite: false })); s.userData.noSolid = true; o2.add(s); bub.push(s); }
  o2.set = (t, on = 1, zap = 0) => { bub.forEach((s, i) => { const side = i % 3 === 0 ? 0 : 1, x = elec[side].position.x + (rnd(i) - 0.5) * 0.12, age = (t * 0.9 + rnd(i * 2.3)) % 1;   // H2 side makes twice the gas
      s.visible = on > 0.01; s.position.set(x + Math.sin(t * 4 + i) * 0.03, 1.0 + age * 0.68, 0.05 + (rnd(i * 4) - 0.5) * 0.12); const sc = (side ? 0.06 : 0.085) * (0.7 + rnd(i * 6) * 0.6); s.scale.set(sc, sc, 1); s.material.opacity = on * Math.min(1, Math.sin(Math.PI * age) * 1.8); });
    zaps.forEach((z, i) => { const fl = Math.sin(t * 53 + i * 2.3) > -0.2; z.visible = zap > 0.01 && fl; const s = zap * (0.7 + 0.5 * Math.abs(Math.sin(t * 37 + i))); z.scale.set(s, s * 2.6, s); z.rotation.z = Math.sin(t * 29 + i) * 0.9; z.position.x = z.userData.x + Math.sin(t * 41 + i * 1.7) * 0.08; }); return o2; };
  o2.pts = () => { o2.updateWorldMatrix(true, true); const L = []; for (const x of [-0.95, 0.95]) for (const y of [0.05, 2.1]) L.push(V3(x, y, 0.38).applyMatrix4(o2.matrixWorld)); return L; };
  o2.tankPts = () => { o2.updateWorldMatrix(true, true); const L = []; for (const x of [-0.8, 0.8]) for (const y of [0.85, 1.9]) L.push(V3(x, y, 0.28).applyMatrix4(o2.matrixWorld)); return L; };
  o2.set(0, 0, 0);
  // DAYS UNDER flip board on the left wall area
  const days = flipBoard('DAYS UNDER', { digits: 3, w: 1.6, colA: NAVY, colB: NAVY }); days.position.set(-2.6, -0.95, -1.45); days.scale.setScalar(1.0); scene.add(days);
  days.pts = () => { days.updateWorldMatrix(true, true); const L = []; for (const x of [-0.75, 0.75]) for (const y of [1.45, 2.55]) L.push(V3(x, y, 0.07).applyMatrix4(days.matrixWorld)); return L; };
  return { scene, o2, days, bulbs, flick(t) { bulbs.forEach((b, i) => { b.light.intensity = 8 * (0.92 + 0.08 * Math.sin(t * 9 + i)); }); } };
}
