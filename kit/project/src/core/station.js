// Petrol station kit (Damon Animations, 9 Dec 2026): "Can your phone really blow up a petrol station?"
//   forecourt(E)  sunny petrol station: concrete, a big canopy on columns, a pump island along x at z 2.1 with two pumps
//                 (pump A at x -1.75 next to the car's fuel flap), NO MOBILE PHONES signs, a 24/7 shop (z -9), a price pylon,
//                 a bin. .hose(from, to) draws the pump hose to wherever the nozzle is.  .NOZ (pump A holster point)
//   nozzle()      fuel nozzle (handle + spout), origin at the spout tip; .grip() world point of the handle
//   spark()       zig-zag electric spark between two points + a flash: .set(a, b, k, t)
//   crackles(n)   little blue static zig-zags dancing around a centre: .set(centre, radius, k, t)
//   fumes(n)      soft translucent petrol-vapour puffs rising from a point: .set(origin, k, t, ignite)
//   card(lines, o) white rounded card billboard (title band + big text): .show(k) .face(cam)
//   chamber()     glass test box with a ringing phone and fumes inside (for the "box full of petrol fumes" test): .set({ ring, t })
//   toonPt(toon, cx, cy) world point of a canvas point on a Toon (after .face())
import * as THREE from 'three';
import { mat, canvasTex, sky, sunlight, clouds } from './world.js';
import { rnd, clamp } from './lib.js';
import { INK } from './toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: false });
const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const plane = (w, h, m, p) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.receiveShadow = true; if (p) p.add(q); return q; };
const label = (key, w, h, draw) => { const t = canvasTex(key, w, h, draw); t.colorSpace = THREE.SRGBColorSpace; return t; };
const toWorld = (o, pts) => { o.updateWorldMatrix(true, true); return pts.map((p) => p.clone().applyMatrix4(o.matrixWorld)); };

export function toonPt(toon, cx, cy) {
  toon.group.updateWorldMatrix(true, true); const p = new THREE.Vector3(); toon.group.getWorldPosition(p);
  const th = toon.pivot.rotation.y + toon.group.rotation.y, H = toon.H, Wd = H / 2;
  return p.addScaledVector(V3(Math.cos(th), 0, -Math.sin(th)), ((cx - 256) / 512) * Wd).add(V3(0, (H * (1000 - cy)) / 1024, 0)).addScaledVector(V3(Math.sin(th), 0, Math.cos(th)), 0.03);
}

const noPhones = (key) => label(key, 256, 320, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 256, 320); c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, 246, 310);
  c.fillStyle = INK; c.beginPath(); c.roundRect(98, 40, 60, 110, 12); c.fill(); c.fillStyle = '#BFE8FF'; c.fillRect(106, 52, 44, 80);
  c.strokeStyle = '#D8343F'; c.lineWidth = 18; c.beginPath(); c.arc(128, 95, 72, 0, 7); c.stroke(); c.beginPath(); c.moveTo(77, 44); c.lineTo(179, 146); c.stroke();
  c.fillStyle = INK; c.font = '900 40px Inter'; c.textAlign = 'center'; c.fillText('NO MOBILE', 128, 226); c.fillText('PHONES', 128, 276); });

// ---------------------------------------------------------------- the forecourt
export function forecourt(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#2F8FE6', horizon: '#CFEFFF', ground: '#CFEFFF', r: 400 });
  const rig = sunlight(scene, E, { col: '#FFF1D6', i: 2.6, pos: [8, 14, 10], target: [0, 0, 1], box: 12, sky: '#CFE6FF', ground: '#C8C2B6', hemi: 1.25, env: 0.3 });
  clouds(scene, [[-80, 60, -300, 30], [90, 70, -320, 36]]);
  const concT = canvasTex('fconc', 256, 256, (c) => { c.fillStyle = '#C9C6BE'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#ADA99F'; c.lineWidth = 4; c.strokeRect(0, 0, 256, 256); for (let i = 0; i < 200; i++) { c.fillStyle = 'rgba(90,90,90,0.12)'; c.fillRect(rnd(i * 3) * 256, rnd(i * 7) * 256, 4, 4); } }, [20, 20]);
  const ground = plane(80, 80, mat({ map: concT, roughness: 0.85 }), scene); ground.rotation.x = -Math.PI / 2; ground.name = 'forecourt';
  // canopy
  const white = mat({ color: '#FFFFFF' }), red = mat({ color: '#D8343F' }), steel = mat({ color: '#C9D1DC', metalness: 0.5, roughness: 0.3 });
  const can = box(16, 0.7, 10, white, 0, 5.6, 1.5, scene); can.name = 'canopy'; box(16.1, 0.25, 10.1, red, 0, 5.3, 1.5, scene).userData.noSolid = true;
  [[-6, -2.5], [6, -2.5], [-6, 5.5], [6, 5.5]].forEach(([x, z]) => cyl(0.25, 0.25, 5.3, steel, x, 2.65, z, scene, 16).name = 'canopy column');
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), glow('#FFF6D8', 1.2)); l.rotation.x = Math.PI / 2; l.position.set(-5 + i * 2, 5.24, 1.5); l.userData.noSolid = true; scene.add(l); }
  // island + pumps
  box(6.5, 0.18, 1.1, mat({ color: '#E6E2D8' }), -0.5, 0.09, 2.1, scene).name = 'pump island';
  const pumps = [];
  const pump = (x) => { const g = new THREE.Group(); g.position.set(x, 0.18, 2.1); scene.add(g);
    box(0.8, 1.75, 0.55, white, 0, 0.875, 0, g).name = 'pump'; box(0.84, 0.32, 0.59, red, 0, 1.6, 0, g).userData.noSolid = true;
    const scr = plane(0.5, 0.32, mat({ color: '#1C2A3A', emissive: '#7FF0A0', emissiveIntensity: 0.3 }), g); scr.position.set(0, 1.15, -0.28); scr.rotation.y = Math.PI; scr.userData.noSolid = true;
    const ns = plane(0.36, 0.45, mat({ map: noPhones('np' + x) }), g); ns.position.set(0, 0.62, -0.28); ns.rotation.y = Math.PI; ns.userData.noSolid = true;
    const holster = box(0.16, 0.24, 0.12, mat({ color: '#2A2E3A' }), 0.28, 1.0, -0.33, g); holster.userData.noSolid = true;
    pumps.push(g); return g; };
  pump(-1.75); pump(1.75);
  // hose (tube rebuilt on demand)
  const hoseM = mat({ color: '#1C1C22', roughness: 0.6 }); let hose = null;
  const hoseFrom = V3(-1.75 + 0.28, 0.18 + 1.45, 2.1 - 0.3);
  const setHose = (to) => { if (hose) { scene.remove(hose); hose.geometry.dispose(); }
    const mid = hoseFrom.clone().lerp(to, 0.5); mid.y = Math.min(hoseFrom.y, to.y) - 0.45;
    hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([hoseFrom, hoseFrom.clone().add(V3(0, -0.2, -0.05)), mid, to]), 40, 0.025, 8), hoseM); hose.userData.noSolid = true; hose.castShadow = true; scene.add(hose); };
  // shop, pylon, bin
  const shop = box(14, 4, 4, mat({ color: '#F4EFE4' }), 0, 2, -10.5, scene); shop.name = 'shop';
  const sh = label('shop247', 1024, 200, (c) => { c.fillStyle = '#2F86E6'; c.beginPath(); c.roundRect(0, 0, 1024, 200, 40); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('24/7 SHOP', 512, 106); });
  const shp = plane(5, 0.98, mat({ map: sh }), scene); shp.position.set(0, 3.4, -8.48); shp.userData.noSolid = true;
  [-4.5, 4.5].forEach((x) => { const w = plane(3.6, 1.8, new THREE.MeshStandardMaterial({ color: '#BFE6FF', emissive: '#FFF6E0', emissiveIntensity: 0.45 }), scene); w.position.set(x, 1.4, -8.48); });
  const py = new THREE.Group(); py.position.set(8.5, 0, -2); scene.add(py); box(1.4, 6, 0.4, red, 0, 3, 0, py).name = 'price sign';
  const pt = label('prices', 256, 512, (c) => { c.fillStyle = '#1C1C22'; c.fillRect(0, 0, 256, 512); c.fillStyle = '#FFFFFF'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.fillText('FUEL', 128, 80); c.fillStyle = '#F2C230'; c.font = '900 72px Inter'; ['1.89', '1.97', '2.05'].forEach((s, i) => c.fillText(s, 128, 200 + i * 110)); });
  const ptp = plane(1.2, 2.4, mat({ map: pt }), py); ptp.position.set(0, 3.8, 0.21); ptp.userData.noSolid = true;
  const bin = new THREE.Group(); bin.position.set(3.2, 0, 3.4); scene.add(bin); cyl(0.38, 0.32, 1.0, mat({ color: '#2EA24E' }), 0, 0.5, 0, bin, 20).name = 'bin'; cyl(0.42, 0.42, 0.08, mat({ color: '#1E7A3A' }), 0, 1.04, 0, bin, 20);
  const big = plane(1.0, 1.25, mat({ map: noPhones('npbig') }), scene); big.position.set(-6, 2.8, -2.24); big.name = 'no phones sign';
  return { scene, rig, pumps, setHose, hoseFrom, bin, BIG: big, NOZ: V3(-1.75 + 0.28, 1.18, 2.1 - 0.42) };
}

// ---------------------------------------------------------------- nozzle
export function nozzle() {
  const g = new THREE.Group(), blk = mat({ color: '#1C1C22', roughness: 0.5 }), grn = mat({ color: '#2EA24E' }), steel = mat({ color: '#C9D1DC', metalness: 0.7, roughness: 0.25 });
  const spout = cyl(0.022, 0.022, 0.26, steel, 0, 0.13, 0, g, 12); spout.name = 'nozzle';
  const body = box(0.09, 0.22, 0.09, grn, 0, 0.32, 0, g); body.name = 'nozzle';
  const handle = box(0.06, 0.2, 0.06, blk, 0, 0.42, -0.08, g); handle.rotation.x = 0.6;
  g.traverse((o) => (o.userData.noSolid = true));
  g.grip = () => toWorld(g, [V3(0, 0.38, -0.1)])[0];
  g.top = () => toWorld(g, [V3(0, 0.5, 0)])[0];
  return g;
}

// ---------------------------------------------------------------- spark
export function spark() {
  const g = new THREE.Group(), segs = [], m = glow('#9FE8FF', 5), core = glow('#FFFFFF', 6);
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 6), i % 2 ? m : core); s.userData.noSolid = true; g.add(s); segs.push(s); }
  const flash = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: '#DFF8FF', transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false })); flash.userData.noSolid = true; g.add(flash);
  const pts = []; const up = V3(0, 1, 0);
  g.set = (a, b, k, t = 0) => { g.visible = k > 0.01; if (!g.visible) return; pts.length = 0; const n = segs.length, d = b.clone().sub(a), side = new THREE.Vector3().crossVectors(d, V3(0.3, 1, 0.2)).normalize(), side2 = new THREE.Vector3().crossVectors(d, side).normalize();
    for (let i = 0; i <= n; i++) { const u = i / n, j = i === 0 || i === n ? 0 : (rnd(i * 7 + Math.floor(t * 30)) - 0.5) * d.length() * 0.35; pts.push(a.clone().addScaledVector(d, u).addScaledVector(side, j).addScaledVector(side2, (rnd(i * 13 + Math.floor(t * 30)) - 0.5) * d.length() * 0.2)); }
    segs.forEach((s, i) => { const p = pts[i], q = pts[i + 1], dd = q.clone().sub(p); s.position.copy(p).add(q).multiplyScalar(0.5); s.quaternion.setFromUnitVectors(up, dd.clone().normalize()); s.scale.set(0.012 * k, dd.length(), 0.012 * k); });
    flash.position.copy(b); flash.scale.setScalar(0.12 * k); };
  g.visible = false; return g;
}

// ---------------------------------------------------------------- static crackles
export function crackles(n = 14) {
  const g = new THREE.Group(), list = []; const m = glow('#7FE4FF', 4);
  for (let i = 0; i < n; i++) { const c = new THREE.Group(); for (let j = 0; j < 3; j++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 5), m); s.userData.noSolid = true; c.add(s); } g.add(c); list.push(c); }
  g.set = (ctr, r, k, t = 0) => { g.visible = k > 0.01; if (!g.visible) return; const f = Math.floor(t * 18);
    list.forEach((c, i) => { const on = rnd(i * 3 + f) < 0.65 * k + 0.2; c.visible = on; const a = rnd(i * 5 + f) * 6.28, b = (rnd(i * 9 + f) - 0.5) * 2.4; c.position.copy(ctr).add(V3(Math.cos(a) * r * Math.cos(b * 0.5), Math.sin(b) * r * 1.3, Math.sin(a) * r * Math.cos(b * 0.5)));
      c.children.forEach((s, j) => { s.scale.y = 0.06 + rnd(i * 11 + j + f) * 0.06; s.position.set(0, (j - 1) * 0.05, 0); s.rotation.z = (j % 2 ? 1 : -1) * (0.6 + rnd(i + j + f) * 0.5); }); c.rotation.y = rnd(i * 17 + f) * 6.28; }); };
  g.visible = false; return g;
}

// ---------------------------------------------------------------- fumes
export function fumes(n = 16) {
  const g = new THREE.Group(), puffs = [];
  for (let i = 0; i < n; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: '#D8F07A', transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false })); p.userData.noSolid = true; g.add(p); puffs.push(p); }
  const fire = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: '#FF9A2A', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false })); fire.userData.noSolid = true; g.add(fire);
  g.set = (o, k, t = 0, ignite = 0) => { g.visible = k > 0.01; puffs.forEach((p, i) => { const u = (t * 0.35 + i / n) % 1; p.position.copy(o).add(V3(Math.sin(t + i) * 0.08 + (rnd(i) - 0.5) * 0.15, u * 0.55, Math.cos(t * 1.3 + i) * 0.08)); p.scale.setScalar((0.05 + u * 0.12) * k); p.material.opacity = 0.28 * (1 - u) * k; p.material.color.set(ignite > 0.05 ? '#FFB84A' : '#D8F07A'); });
    fire.visible = ignite > 0.01; fire.position.copy(o).add(V3(0, 0.18, 0)); fire.scale.setScalar(0.06 + ignite * 0.22); fire.material.opacity = 0.9 * (1 - Math.max(0, ignite - 0.7) / 0.3); };
  g.visible = false; return g;
}

// ---------------------------------------------------------------- billboard card
export function card(title, big, { col = '#D8343F', w = 1.8, sub = '' } = {}) {
  const t = label('card' + title + big, 768, 640, (c) => { c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 14; c.beginPath(); c.roundRect(10, 10, 748, 620, 50); c.fill(); c.stroke();
    c.fillStyle = col; c.beginPath(); c.roundRect(10, 10, 748, 150, [50, 50, 0, 0]); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 62px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, 384, 88);
    c.fillStyle = INK; c.font = '900 210px Inter'; c.fillText(big, 384, 360); if (sub) { c.font = '800 54px Inter'; c.fillStyle = '#5A6070'; c.fillText(sub, 384, 545); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 640 / 768), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, toneMapped: false })); m.userData.noSolid = true;
  const g = new THREE.Group(); g.add(m); g.visible = false;
  g.show = (k) => { g.visible = k > 0.01; m.scale.setScalar(k < 1 ? 0.3 + 0.7 * k + Math.sin(k * Math.PI) * 0.2 : 1); };
  g.face = (cam) => g.quaternion.copy(cam.quaternion);
  return g;
}

// ---------------------------------------------------------------- test chamber
export function chamber() {
  const g = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({ color: '#CFF0FF', transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const gb = box(1.6, 1.2, 1.0, glass, 0, 0.6, 0, g); gb.castShadow = false; gb.name = 'test chamber';
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.6, 1.2, 1.0)), new THREE.LineBasicMaterial({ color: '#9FE4FF' })); edges.position.y = 0.6; g.add(edges);
  box(1.8, 0.1, 1.2, mat({ color: '#5A6272', metalness: 0.4 }), 0, -0.05, 0, g).name = 'chamber base';
  const ph = new THREE.Group(); ph.position.set(0, 0.06, 0.05); g.add(ph); box(0.22, 0.02, 0.42, mat({ color: '#1C1C22' }), 0, 0.01, 0, ph).name = 'phone';
  const scr = plane(0.18, 0.36, glow('#7FD8FF', 1.2), ph); scr.rotation.x = -Math.PI / 2; scr.position.y = 0.022; scr.userData.noSolid = true;
  const rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 40), glow('#FFD45A', 2.5)); r.rotation.x = Math.PI / 2; r.position.y = 0.05; r.userData.noSolid = true; ph.add(r); rings.push(r); }
  const F = fumes(22); g.add(F);
  g.set = ({ ring = 1, t = 0 } = {}) => { ph.rotation.y = ring > 0 ? Math.sin(t * 50) * 0.05 * ring : 0; rings.forEach((r, i) => { const u = (t * 1.5 + i / 3) % 1; r.visible = ring > 0.01; r.scale.setScalar(0.1 + u * 0.45); }); F.set(V3(0, 0.15, 0), 1, t, 0); return g; };
  g.pts = () => toWorld(g, [V3(-0.9, 0, 0.6), V3(0.9, 0, 0.6), V3(-0.9, 1.25, 0), V3(0.9, 1.25, 0)]);
  g.set({}); return g;
}
