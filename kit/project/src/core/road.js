// Road-building kit for the Tall Tale world (added for "What's really under the road").
//   suburb(E)  -> a sunny suburban street being built: houses, lawns, footpaths, kerbs, and road layer strips
//   lab(E)     -> a park with giant display pieces: the layer cake block, a crowned road section, a flat section
//   bush(E)    -> a country road: red dirt shoulders, dry grass, gum trees, a road being chip-sealed
//   machines:  digger(), dumpTruck(), roller({ big }), paver(), sprayTruck()
//   effects:   puffs(scene, n, col) .update(t, src, on)  ·  rain(scene, area) .update(t)  ·  chips(scene, n) .update(...)
import * as THREE from 'three';
import { T, mat, canvasTex, sky, sunlight, clouds, hills, tree, fence } from './world.js';
import { house } from './props.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const YEL = '#F2B632', DARK = '#2B2B33';

// ---------- layer textures ----------
const stones = (key, bg, cols, n, rMin, rMax) => canvasTex(key, 512, 512, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const x = rnd(i * 1.7) * w, y = rnd(i * 3.1) * h, r = rMin + rnd(i * 5.9) * (rMax - rMin);
    g.fillStyle = cols[i % cols.length]; g.beginPath();
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + rnd(i + k) * 0.6, rr = r * (0.7 + rnd(i * 9 + k) * 0.4); k ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,25,40,0.35)'; g.lineWidth = 1.5; g.stroke();
  }
});
export const LT = {
  dirt: (rep) => T.dirt('#B06A3A', rep, false),
  rock: (rep) => { const t = stones('rockL', '#6E6A66', ['#9A958F', '#8A847D', '#B3AEA6', '#7C776F'], 900, 7, 16); t.repeat.set(...(rep || [1, 1])); return t; },
  gravel: (rep) => { const t = stones('gravelL', '#B7AA94', ['#D8CDB8', '#C8BCA6', '#E6DECF', '#A99C86'], 3200, 2.5, 5.5); t.repeat.set(...(rep || [1, 1])); return t; },
  asphalt: (rep) => { const t = canvasTex('asphaltL', 512, 512, (g, w, h) => { g.fillStyle = '#34353D'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { g.fillStyle = ['#2A2B31', '#45464F', '#3B3C44', '#55565E'][i % 4]; g.fillRect(rnd(i * 2.3) * w, rnd(i * 4.1) * h, 2 + rnd(i) * 2, 2 + rnd(i * 7) * 2); } }); t.repeat.set(...(rep || [1, 1])); return t; },
  hot: (rep) => { const t = canvasTex('hotL', 512, 512, (g, w, h) => { g.fillStyle = '#1E1D22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = ['#2A2930', '#18171B', '#38363F'][i % 3]; g.fillRect(rnd(i * 2.3) * w, rnd(i * 4.1) * h, 2 + rnd(i) * 3, 2); } }); t.repeat.set(...(rep || [1, 1])); return t; },
  chip: (rep) => { const t = stones('chipL', '#24232A', ['#9C948A', '#B5AA9C', '#857D74', '#C8BDAE'], 2600, 3, 6); t.repeat.set(...(rep || [1, 1])); return t; },
  lines: (rep) => { const t = canvasTex('linesL', 512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#F4F1E8'; g.fillRect(w / 2 - 6, 0, 12, h * 0.55); g.fillRect(14, 0, 10, h); g.fillRect(w - 24, 0, 10, h); }); t.repeat.set(...(rep || [1, 1])); return t; },
};
const LAYERS = [['dirt', '#B06A3A'], ['rock', '#7E7973'], ['gravel', '#C4B8A2'], ['asphalt', '#34353D']];

/** the layer cake: a block w × d with layers (bottom → top), top surface at y = 0 */
export function layerBlock(w, d, th = [0.7, 0.45, 0.3, 0.14]) {
  const g = new THREE.Group(); let y = -th.reduce((a, b) => a + b, 0);
  th.forEach((h, i) => { const [k] = LAYERS[i]; const m = mat({ map: LT[k]([w / 2, h / 2 + 0.2]) }); box(w, h, d, m, 0, y + h / 2, 0, g); y += h; });
  g.total = th.reduce((a, b) => a + b, 0); return g;
}

/** a road section with a curved (crowned) top: width w across x, length len along z, crown c metres; base at y = 0 */
export function roadSection({ w = 7, len = 4, c = 0.3, th = [0.9, 0.55, 0.35, 0.18], kerbs = true } = {}) {
  const g = new THREE.Group(); const total = th.reduce((a, b) => a + b, 0);
  const curve = (x, top) => top + c * (1 - (2 * x / w) ** 2) * (top / total);
  let base = 0;
  th.forEach((h, i) => {
    const top = base + h, sh = new THREE.Shape(), N = 24;
    for (let k = 0; k <= N; k++) { const x = -w / 2 + w * k / N; k ? sh.lineTo(x, curve(x, top)) : sh.moveTo(x, curve(x, top)); }
    for (let k = N; k >= 0; k--) { const x = -w / 2 + w * k / N; sh.lineTo(x, base ? curve(x, base) : 0); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false }); geo.translate(0, 0, -len / 2);
    const [k] = LAYERS[i]; const tex = LT[k]([0.5, 0.5]);
    const m = new THREE.Mesh(geo, mat({ map: tex })); m.castShadow = m.receiveShadow = true; g.add(m);
    base = top;
  });
  if (kerbs) [-1, 1].forEach((s) => { box(0.3, 0.32, len, mat({ color: '#CFCBC2' }), s * (w / 2 + 0.15), total + 0.16, 0, g); box(0.25, 0.05, len, mat({ color: '#6B6E78' }), s * (w / 2 - 0.12), total + 0.02, 0, g); });
  g.topAt = (x) => curve(x, total); g.total = total; g.w = w; g.len = len;
  return g;
}

// ---------- machines (cartoon toys: soft rounded panels, chunky wheels, a driver who fits under the roof) ----------
/** a box with softly rounded edges (cartoon toy look) */
export function rbox(w, h, d, m, x = 0, y = 0, z = 0, parent, r = 0.08) {
  r = Math.min(r, w / 4, h / 4, d / 4); const sh = new THREE.Shape(), iw = w / 2 - r, ih = h / 2 - r;
  sh.moveTo(-iw, -ih); sh.lineTo(iw, -ih); sh.lineTo(iw, ih); sh.lineTo(-iw, ih); sh.lineTo(-iw, -ih);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3, curveSegments: 4 });
  geo.translate(0, 0, -(d - 2 * r) / 2); const b = new THREE.Mesh(geo, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b;
}
/** a flat profile (points in (u = along +z, v = up)) extruded sideways by `thick` along x */
const profile = (pts, thick, m, parent, bevel = 0.03) => {
  const sh = new THREE.Shape(); pts.forEach(([u, v], i) => (i ? sh.lineTo(u, v) : sh.moveTo(u, v)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: thick - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
  geo.translate(0, 0, -(thick - 2 * bevel) / 2); geo.rotateY(-Math.PI / 2);   // shape x -> +z, extrude -> x
  const me = new THREE.Mesh(geo, m); me.castShadow = me.receiveShadow = true; if (parent) parent.add(me); return me;
};
const wheel = (r, wdt, x, y, z, parent) => { const w = cyl(r, r, wdt, mat({ color: '#26262C', roughness: 0.75 }), x, y, z, parent, 24); w.rotation.z = Math.PI / 2;
  const hub = cyl(r * 0.5, r * 0.5, wdt + 0.04, mat({ color: '#D9DDE2', metalness: 0.3, roughness: 0.4 }), x, y, z, parent, 16); hub.rotation.z = Math.PI / 2;
  const nut = cyl(r * 0.16, r * 0.16, wdt + 0.08, mat({ color: YEL }), x, y, z, parent, 10); nut.rotation.z = Math.PI / 2; return [w, hub]; };
const glass = () => mat({ color: '#A9D3EE', roughness: 0.08, metalness: 0.1 });
const beacon = (x, y, z, parent) => { cyl(0.09, 0.11, 0.08, mat({ color: DARK }), x, y, z, parent, 12); const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: '#FF9A2E', emissive: '#FF7A10', emissiveIntensity: 0.8 })); l.position.set(x, y + 0.1, z); parent.add(l); };
const light = (x, y, z, parent, r = 0.1) => { const l = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshStandardMaterial({ color: '#FFF6D0', emissive: '#FFE7A0', emissiveIntensity: 0.35 })); l.scale.z = 0.5; l.position.set(x, y, z); parent.add(l); };
/** a truck cab facing +z: rounded body, windscreen, side windows, roof, mirrors */
const truckCab = (x, y, z, parent, w = 2.0, h = 1.4, d = 1.4, col = YEL) => {
  const m = mat({ color: col, roughness: 0.45 }); rbox(w, h, d, m, x, y, z, parent, 0.14);
  rbox(w * 0.84, h * 0.42, 0.06, glass(), x, y + h * 0.14, z + d / 2 + 0.01, parent, 0.03);
  [-1, 1].forEach((s) => { rbox(0.06, h * 0.38, d * 0.6, glass(), x + s * (w / 2 + 0.005), y + h * 0.14, z + 0.05, parent, 0.02); rbox(0.08, 0.26, 0.05, mat({ color: DARK }), x + s * (w / 2 + 0.12), y + h * 0.1, z + d / 2 - 0.15, parent, 0.02); });
  rbox(w * 0.7, 0.12, d * 0.5, mat({ color: shade(col, 0.8) }), x, y + h / 2 + 0.05, z, parent, 0.04);
  [-1, 1].forEach((s) => light(x + s * w * 0.36, y - h * 0.32, z + d / 2 + 0.02, parent));
  rbox(w * 0.5, 0.22, 0.05, mat({ color: '#3A3A42' }), x, y - h * 0.3, z + d / 2 + 0.01, parent, 0.02);
};

/** excavator facing +z. Arm posed by inverse kinematics: .reach(u, v, curl, swing) puts the bucket pivot at (u ahead, v up)
 *  relative to the boom pivot. .load(on) shows dirt in the bucket. L1 = boom 2.7, L2 = stick 2.1. */
export function digger() {
  const g = new THREE.Group(), y = mat({ color: YEL, roughness: 0.45 }), dk = mat({ color: DARK, roughness: 0.8 }), y2 = mat({ color: shade(YEL, 0.82), roughness: 0.5 });
  // tracks: stadium-shaped rubber, idlers, top rollers
  [-1, 1].forEach((s) => {
    const sh = new THREE.Shape(); sh.absarc(-1.25, 0.34, 0.34, Math.PI / 2, Math.PI * 1.5, false); sh.absarc(1.25, 0.34, 0.34, -Math.PI / 2, Math.PI / 2, false);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.55, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, curveSegments: 12 }); geo.translate(0, 0, -0.275); geo.rotateY(-Math.PI / 2);
    const tr = new THREE.Mesh(geo, dk); tr.position.x = s * 0.95; tr.castShadow = tr.receiveShadow = true; g.add(tr);
    [-1.25, 1.25].forEach((z) => { const w = cyl(0.24, 0.24, 0.6, mat({ color: '#6A6A74', metalness: 0.3 }), s * 0.95, 0.34, z, g, 18); w.rotation.z = Math.PI / 2; });
    rbox(0.3, 0.14, 2.3, mat({ color: '#4A4A54' }), s * 0.95, 0.66, 0, g, 0.05);
  });
  rbox(1.3, 0.3, 1.6, dk, 0, 0.62, 0, g, 0.06);
  const turret = new THREE.Group(); turret.position.y = 0.78; g.add(turret);
  rbox(2.3, 0.9, 2.5, y, 0, 0.5, -0.25, turret, 0.14);                                  // upper body
  rbox(2.3, 0.75, 0.8, y2, 0, 0.45, -1.5, turret, 0.25);                                // rounded counterweight
  rbox(1.0, 0.5, 1.1, y, 0.6, 1.15, -0.8, turret, 0.12);                                // engine hood
  cyl(0.06, 0.07, 0.7, dk, 0.85, 1.55, -1.0, turret, 10);                               // exhaust
  // cab (front left), windows on 3 sides
  rbox(1.0, 1.25, 1.2, y, -0.6, 1.55, 0.35, turret, 0.12);
  rbox(0.82, 0.8, 0.05, glass(), -0.6, 1.65, 0.96, turret, 0.02); rbox(0.05, 0.75, 0.9, glass(), -1.11, 1.65, 0.35, turret, 0.02); rbox(0.05, 0.75, 0.9, glass(), -0.09, 1.65, 0.35, turret, 0.02);
  beacon(-0.6, 2.2, 0.2, turret); light(0.55, 1.05, 1.02, turret, 0.09);
  // boom pivot at the front right of the turret
  const P = new THREE.Vector3(0.35, 0.75, 0.95), L1 = 2.7, L2 = 2.1;
  const boom = new THREE.Group(); boom.position.copy(P); turret.add(boom);
  profile([[0, -0.2], [1.2, 0.18], [L1, -0.12], [L1 + 0.12, 0.05], [L1, 0.18], [1.25, 0.52], [0, 0.22], [-0.15, 0]], 0.36, y, boom);
  const stick = new THREE.Group(); stick.position.set(0, 0, L1); boom.add(stick);
  profile([[-0.15, 0.1], [0, 0.22], [L2, 0.1], [L2 + 0.05, 0], [L2, -0.1], [0, -0.16]], 0.3, y, stick);
  const bucket = new THREE.Group(); bucket.position.set(0, 0, L2); stick.add(bucket);
  profile([[0.08, 0.05], [-0.12, -0.35], [0.05, -0.68], [0.45, -0.78], [0.78, -0.58], [0.6, -0.5], [0.4, -0.55], [0.18, -0.42], [0.1, -0.1]], 0.9, dk, bucket, 0.03);
  for (let i = -0.35; i <= 0.36; i += 0.175) { const t = rbox(0.09, 0.08, 0.2, mat({ color: '#B8BEC6', metalness: 0.4 }), i, -0.58, 0.85, bucket, 0.02); t.rotation.x = -0.5; }
  const dirt = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), mat({ map: LT.dirt([0.3, 0.3]) })); dirt.scale.set(1.25, 0.75, 1); dirt.position.set(0, -0.42, 0.3); bucket.add(dirt); dirt.visible = false;
  [[0, 0.05, 0], [0, 0, 0]].forEach(() => {});
  // hydraulic rams: turret → boom belly, boom back → stick top (repositioned every pose)
  const ramM = mat({ color: '#C9CED4', metalness: 0.5, roughness: 0.3 });
  const rams = [cyl(0.09, 0.09, 1, ramM, 0, 0, 0, turret, 12), cyl(0.07, 0.07, 1, ramM, 0, 0, 0, turret, 12)];
  const placeRam = (mesh, A, B) => { const mid = A.clone().add(B).multiplyScalar(0.5), dir = B.clone().sub(A); mesh.position.copy(mid); mesh.scale.set(1, dir.length(), 1); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); };
  const inTurret = (obj, v) => { g.updateMatrixWorld(true); return turret.worldToLocal(obj.localToWorld(v.clone())); };
  /** u = forward, v = up, of the bucket pivot relative to the boom pivot (metres); curl rad (0 = bucket hanging, + = curled up); swing rad */
  g.reach = (u, v, curl = 0, swing = 0) => {
    turret.rotation.y = swing; const d = Math.min(Math.hypot(u, v), L1 + L2 - 0.05);
    const phi = Math.atan2(-v, u), alpha = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const t1 = phi - alpha; boom.rotation.x = t1;                                         // rotation.x > 0 tips +z downward
    const ex = L1 * Math.cos(t1), ey = -L1 * Math.sin(t1), psi = Math.atan2(-(v - ey), u - ex);
    stick.rotation.x = psi - t1; bucket.rotation.x = (g.bucketBase ?? 0.3) - curl - psi;
    placeRam(rams[0], new THREE.Vector3(0.35, 0.55, 0.45), inTurret(boom, new THREE.Vector3(0, -0.05, 1.25)));
    placeRam(rams[1], inTurret(boom, new THREE.Vector3(0, 0.45, 1.3)), inTurret(stick, new THREE.Vector3(0, 0.22, -0.1)));
  };
  g.load = (on) => (dirt.visible = on);
  g.pivotY = 0.78 + P.y; g.pivotZ = P.z;
  g.reach(2.4, -0.4); return g;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** tipper truck facing +z; the bed is hinged at the BACK, so tipping lifts the front and the load slides out the rear. */
export function dumpTruck(kind = 'rock') {
  const g = new THREE.Group(), y = mat({ color: YEL, roughness: 0.45 }), dk = mat({ color: DARK });
  rbox(1.5, 0.35, 5.4, dk, 0, 0.78, -0.1, g, 0.06);                                      // chassis
  truckCab(0, 1.75, 2.0, g); rbox(2.0, 0.75, 0.75, y, 0, 1.05, 2.85, g, 0.16);          // cab + nose
  [-1, 1].forEach((s) => rbox(0.5, 0.12, 1.1, y, s * 0.95, 1.12, 2.0, g, 0.04));         // mudguards
  [[-1, 2.0], [1, 2.0], [-1, -1.25], [1, -1.25], [-1, -2.2], [1, -2.2]].forEach(([s, z]) => wheel(0.52, 0.42, s * 0.98, 0.52, z, g));
  const hinge = new THREE.Group(); hinge.position.set(0, 1.0, -2.75); g.add(hinge);
  const bm = mat({ color: shade(YEL, 0.92), roughness: 0.45 }); const bed = new THREE.Group(); hinge.add(bed);
  rbox(2.15, 0.14, 3.8, bm, 0, 0.1, 1.9, bed, 0.05); [-1, 1].forEach((s) => rbox(0.12, 1.0, 3.8, bm, s * 1.02, 0.6, 1.9, bed, 0.05));
  rbox(2.15, 1.15, 0.12, bm, 0, 0.65, 3.8, bed, 0.05); rbox(2.15, 0.1, 0.7, bm, 0, 1.2, 4.05, bed, 0.04);   // front wall + cab guard
  const gateH = new THREE.Group(); gateH.position.set(0, 1.05, 0.02); bed.add(gateH); rbox(2.1, 0.95, 0.1, bm, 0, -0.5, 0, gateH, 0.04);   // tailgate hangs from its top edge
  [0.6, 1.9, 3.2].forEach((z) => [-1, 1].forEach((s) => rbox(0.06, 0.9, 0.08, mat({ color: shade(YEL, 0.75) }), s * 1.09, 0.6, z, bed, 0.02)));
  const heap = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat({ map: LT[kind]([1, 1]) })); heap.scale.set(0.95, 0.55, 1.65); heap.position.set(0, 0.85, 2.0); bed.add(heap);
  const ram = cyl(0.08, 0.08, 1, mat({ color: '#C9CED4', metalness: 0.5 }), 0, 0, 0, g, 10);
  g.tip = (k) => { hinge.rotation.x = -k * 0.85; gateH.rotation.x = k * 0.9;             // negative = front of the bed goes UP
    heap.visible = k < 0.8; heap.position.z = 2.0 - k * 1.4; heap.scale.set(0.95, 0.55 * (1 - k * 0.7), 1.65 * (1 - k * 0.3));
    const A = new THREE.Vector3(0, 0.98, 0.6); g.updateMatrixWorld(true); const B = g.worldToLocal(bed.localToWorld(new THREE.Vector3(0, 0.1, 3.4)));
    const dir = B.clone().sub(A); ram.position.copy(A.clone().add(B).multiplyScalar(0.5)); ram.scale.set(1, Math.max(0.01, dir.length()), 1); ram.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); ram.visible = k > 0.02; };
  g.tip(0); return g;
}

/** an operator station on a machine: seat, a dashboard in front that hides the legs, 4 posts and a roof that clears a seated driver.
 *  floor = height of the platform; returns the seat-top point. Driver: feet at seatTop - 0.39 (sitting toon), head top at seatTop + 1.02. */
const station = (g, x, floor, z, col, w = 1.3, d = 1.3) => {
  const m = mat({ color: col, roughness: 0.45 }), dk = mat({ color: DARK });
  rbox(w, 0.12, d, mat({ color: '#4A4A54' }), x, floor + 0.06, z, g, 0.03);
  const seatTop = floor + 0.55; rbox(0.6, 0.12, 0.55, dk, x, seatTop - 0.06, z - 0.15, g, 0.05); cyl(0.05, 0.05, seatTop - floor - 0.12, dk, x, floor + (seatTop - floor) / 2, z - 0.15, g, 8);
  rbox(w * 0.9, 0.5, 0.14, m, x, floor + 0.32, z + d / 2 - 0.1, g, 0.05);                  // dash panel (front)
  cyl(0.03, 0.03, 0.3, dk, x, floor + 0.6, z + d / 2 - 0.2, g, 8); const sw = cyl(0.15, 0.15, 0.035, dk, x, floor + 0.74, z + d / 2 - 0.22, g, 16); sw.rotation.x = 0.35;
  const roofY = seatTop + 1.28;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => cyl(0.04, 0.04, roofY - floor, dk, x + sx * (w / 2 - 0.05), floor + (roofY - floor) / 2, z + sz * (d / 2 - 0.05), g, 8));
  rbox(w + 0.25, 0.1, d + 0.3, m, x, roofY + 0.05, z, g, 0.04); beacon(x, roofY + 0.1, z, g);
  return new THREE.Vector3(x, seatTop, z - 0.1);
};

/** road roller facing +z: steel drum at the front. big = the asphalt roller. .roll(dist). .seat = seat top (local) */
export function roller({ big = false, col = YEL } = {}) {
  const g = new THREE.Group(), s = big ? 1.2 : 0.85, y = mat({ color: col, roughness: 0.45 }), steel = mat({ color: '#B8BEC6', metalness: 0.6, roughness: 0.3 });
  const R = 0.72 * s, dz = 1.35 * s;
  const drum = cyl(R, R, 1.9 * s, steel, 0, R, dz, g, 32); drum.rotation.z = Math.PI / 2;
  const stripe = cyl(R + 0.01, R + 0.01, 0.12, mat({ color: '#D8343F' }), 0.75 * s, R, dz, g, 32); stripe.rotation.z = Math.PI / 2;
  [-1, 1].forEach((sd) => { rbox(0.12, 0.28, R * 0.9, y, sd * (1.0 * s), R * 1.55, dz - R * 0.2, g, 0.05); const hub = cyl(R * 0.32, R * 0.32, 0.1, y, sd * (0.97 * s), R, dz, g, 20); hub.rotation.z = Math.PI / 2; });     // yoke arms + hub caps
  rbox(2.1 * s, 0.22, 0.5, y, 0, R * 1.7, dz - 0.1, g, 0.06);                                // yoke top
  rbox(1.8 * s, 0.9 * s, 2.0 * s, y, 0, 0.55 * s + 0.35, -0.55 * s, g, 0.14);               // body / engine
  rbox(1.5 * s, 0.3, 0.55 * s, mat({ color: shade(col, 0.8) }), 0, 1.05 * s + 0.35, -1.25 * s, g, 0.08);
  [-1, 1].forEach((sd) => { wheel(0.55 * s, 0.42 * s, sd * 0.88 * s, 0.55 * s, -1.0 * s, g); rbox(0.5 * s, 0.1, 0.9 * s, y, sd * 0.88 * s, 1.15 * s, -1.0 * s, g, 0.04); });
  cyl(0.06, 0.06, 0.6, mat({ color: DARK }), 0.6 * s, 1.15 * s + 0.6, -1.3 * s, g, 8);
  const floor = 0.55 * s + 0.35 + 0.45 * s; g.seat = station(g, 0, floor, -0.2 * s, col, 1.3, 1.2);
  g.exhaust = new THREE.Vector3(0.6 * s, 1.15 * s + 0.95, -1.3 * s);
  light(-0.6 * s, R * 1.75, dz + 0.25, g); light(0.6 * s, R * 1.75, dz + 0.25, g);
  g.roll = (d) => { drum.rotation.x = -d / R; stripe.rotation.x = drum.rotation.x; };
  return g;
}

/** asphalt paver: hopper at the front (+z), screed at the back (-z); it drives toward +z laying the mat behind it */
export function paver() {
  const g = new THREE.Group(), o = mat({ color: '#F28C28', roughness: 0.45 }), dk = mat({ color: DARK });
  [-1, 1].forEach((s) => { const sh = new THREE.Shape(); sh.absarc(-1.0, 0.3, 0.3, Math.PI / 2, Math.PI * 1.5, false); sh.absarc(1.0, 0.3, 0.3, -Math.PI / 2, Math.PI / 2, false);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false, curveSegments: 10 }); geo.translate(0, 0, -0.25); geo.rotateY(-Math.PI / 2); const tr = new THREE.Mesh(geo, dk); tr.position.set(s * 1.05, 0, 0.3); tr.castShadow = true; g.add(tr); });
  rbox(2.5, 0.95, 2.2, o, 0, 1.05, 0.0, g, 0.16);                                          // body
  // hopper: floor + two flared wings + front lip, full of hot mix
  rbox(2.4, 0.12, 1.4, o, 0, 0.95, 1.85, g, 0.04);
  [-1, 1].forEach((s) => { const w = rbox(0.1, 0.75, 1.4, o, s * 1.35, 1.25, 1.85, g, 0.03); w.rotation.z = s * -0.35; });
  rbox(2.5, 0.4, 0.1, o, 0, 1.1, 2.55, g, 0.03);
  const mixM = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat({ map: LT.hot([0.6, 0.6]) })); mixM.scale.set(1.15, 0.35, 0.65); mixM.position.set(0, 1.0, 1.85); g.add(mixM);
  rbox(3.4, 0.42, 0.65, mat({ color: shade('#F28C28', 0.72) }), 0, 0.3, -1.45, g, 0.08);   // screed
  [-1, 1].forEach((s) => rbox(0.1, 0.5, 0.8, mat({ color: '#D9DDE2' }), s * 1.72, 0.32, -1.45, g, 0.03));
  cyl(0.08, 0.08, 1.0, dk, 0.9, 2.0, 0.6, g, 10);
  const floor = 1.55; g.seat = station(g, -0.3, floor, -0.3, '#F28C28', 1.6, 1.2);
  g.exhaust = new THREE.Vector3(0.9, 2.55, 0.6); g.screed = new THREE.Vector3(0, 0.15, -1.8);
  return g;
}

/** bitumen sprayer: a tanker truck facing -z with a spray bar at the back (+z) */
export function sprayTruck() {
  const g = new THREE.Group(), dk = mat({ color: DARK });
  const inner = new THREE.Group(); inner.rotation.y = Math.PI; g.add(inner);              // build facing +z, then turn round
  rbox(1.5, 0.35, 5.8, dk, 0, 0.78, 0, inner, 0.06); truckCab(0, 1.75, 2.2, inner, 2.0, 1.4, 1.4, '#E8ECEF'); rbox(2.0, 0.7, 0.7, mat({ color: '#E8ECEF', roughness: 0.45 }), 0, 1.05, 3.05, inner, 0.16);
  const tank = cyl(0.95, 0.95, 3.8, mat({ color: '#E8ECEF', metalness: 0.35, roughness: 0.3 }), 0, 1.95, -0.75, inner, 32); tank.rotation.x = Math.PI / 2;
  [-0.95, 0.95].forEach((dz) => { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 12), tank.material); cap.scale.z = 0.25; cap.position.set(0, 1.95, -0.75 + dz * 2); inner.add(cap); });
  [-2.0, -0.75, 0.5].forEach((z) => { const r = cyl(0.97, 0.97, 0.12, mat({ color: '#D8343F' }), 0, 1.95, z, inner, 32); r.rotation.x = Math.PI / 2; });
  [[-1, 2.2], [1, 2.2], [-1, -1.4], [1, -1.4], [-1, -2.35], [1, -2.35]].forEach(([s, z]) => wheel(0.52, 0.42, s * 0.98, 0.52, z, inner));
  rbox(3.0, 0.14, 0.14, dk, 0, 0.45, -3.05, inner, 0.04); for (let x = -1.4; x <= 1.4; x += 0.2) cyl(0.03, 0.02, 0.12, mat({ color: '#C9CED4' }), x, 0.33, -3.05, inner, 6);
  g.bar = new THREE.Vector3(0, 0.33, 3.05);
  return g;
}

// ---------- effects (pure functions of t) ----------
let puffTex = null;
const getPuff = () => { if (puffTex) return puffTex; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); puffTex = new THREE.CanvasTexture(c); return puffTex; };
/** steam / smoke puffs rising from sources. update(t, srcs[], on 0..1, { rise, spread, size }) */
export function puffs(scene, n = 24, col = '#FFFFFF') {
  const list = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: getPuff(), color: col, transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); list.push(s); }
  return { list, update(t, srcs, on = 1, { rise = 1.6, spread = 0.6, size = 0.7, rate = 0.9 } = {}) {
    list.forEach((s, i) => { const src = srcs[i % srcs.length]; const age = (t * rate + rnd(i * 3.3)) % 1;
      s.position.set(src.x + (rnd(i) - 0.5) * spread + age * 0.4, src.y + age * rise, src.z + (rnd(i * 7) - 0.5) * spread);
      const sc = size * (0.5 + age * 1.3); s.scale.set(sc, sc, 1); s.material.opacity = on * 0.75 * Math.sin(Math.PI * age); });
  } };
}
/** rain streaks inside a box [x0,x1]×[z0,z1], from height top. update(t, on) */
export function rain(scene, [x0, x1, z0, z1], top = 9, n = 700) {
  const geo = new THREE.BoxGeometry(0.02, 0.35, 0.02), m = new THREE.MeshBasicMaterial({ color: '#BFE0F5', transparent: true, opacity: 0.75 });
  const im = new THREE.InstancedMesh(geo, m, n); scene.add(im); const m4 = new THREE.Matrix4();
  return { mesh: im, update(t, on = 1, floor = 0) { im.visible = on > 0.01; for (let i = 0; i < n; i++) { const H = top - floor, y = top - ((t * 9 + rnd(i * 2.2) * H) % H); m4.makeTranslation(x0 + rnd(i) * (x1 - x0), y, z0 + rnd(i * 5.5) * (z1 - z0)); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; } };
}

// ---------- SETS ----------
/** suburban street along -z: road x -3.5..3.5, kerbs, footpaths to x ±5.4, lawns and houses beyond. */
export function suburb(E, { len = 80 } = {}) {
  const scene = new THREE.Scene();
  sky(scene, {});
  const sun = sunlight(scene, E, { pos: [9, 13, 6], box: 16 });
  clouds(scene, [[-30, 26, -100, 16], [20, 34, -110, 20], [55, 22, -90, 12], [-60, 30, -80, 14]]);
  hills(scene, { z: -len - 30 });
  const z0 = 12, zEnd = -len;
  [-1, 1].forEach((s) => {
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(120, 260), mat({ map: T.grass('#79C25A', [30, 60]) })); gr.rotation.x = -Math.PI / 2; gr.position.set(s * (5.4 + 60), -0.01, -60); gr.receiveShadow = true; scene.add(gr);
    box(0.25, 0.22, z0 - zEnd, mat({ color: '#D6D2C8' }), s * 3.62, 0.11, (z0 + zEnd) / 2, scene);                     // kerb
    const fp = box(1.65, 0.12, z0 - zEnd, mat({ color: '#C9C5BC', map: canvasTex('pavers', 256, 256, (g) => { g.fillStyle = '#CFCBC2'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#A9A59C'; g.lineWidth = 3; for (let y = 0; y <= 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } }, [1, (z0 - zEnd) / 1.6]) }), s * 4.58, 0.06, (z0 + zEnd) / 2, scene);
    const verge = box(0.5, 0.05, z0 - zEnd, mat({ map: T.grass('#79C25A', [0.3, 30]) }), s * 5.65, 0.025, (z0 + zEnd) / 2, scene);
  });
  // a dark bed under the road (only seen inside holes)
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(7.2, z0 - zEnd), mat({ color: '#4A2E1E' })); bed.rotation.x = -Math.PI / 2; bed.position.set(0, -1.6, (z0 + zEnd) / 2); scene.add(bed);
  // houses with letterboxes and trees
  const cols = [['#F2E6CF', '#B5553C', '#3C6FB6'], ['#BFE0D0', '#3E5FA8', '#D8343F'], ['#F2C9D6', '#7A4A3A', '#2E8A5A'], ['#F6E3A1', '#9E4A3A', '#3C6FB6'], ['#D6CCF0', '#2E4E3F', '#E2B33C']];
  const homes = [];
  [-1, 1].forEach((s) => { for (let z = 2, k = s > 0 ? 0 : 2; z > -len + 10; z -= 11, k++) {
    const [w, r, d] = cols[k % cols.length]; const h = house({ wall: w, roof: r, door: d }); h.position.set(s * 13.5, 0, z); h.rotation.y = -s * Math.PI / 2; scene.add(h); homes.push(h);
    const t = tree(1.0 + rnd(k) * 0.3); t.position.set(s * 8.5, 0, z - 4); scene.add(t);
    const lb = new THREE.Group(); cyl(0.05, 0.05, 1.0, mat({ color: '#6E4E36' }), 0, 0.5, 0, lb, 8); box(0.35, 0.3, 0.5, mat({ color: ['#D8343F', '#3C6FB6', '#2E8A5A'][k % 3] }), 0, 1.1, 0, lb); lb.position.set(s * 5.8, 0, z + 2.2); scene.add(lb);
    const f = fence(9, '#F4EFE4'); f.rotation.y = Math.PI / 2; f.position.set(s * 6.2, 0, z + 5.5); f.visible = false; scene.add(f);
  } });
  // road layer strips: each spans x -3.5..3.5 and a z range set per shot
  const strip = (key, y, texRep) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 1), mat({ map: LT[key]([2, 1]), roughness: key === 'hot' ? 0.35 : 0.9 })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene.add(m);
    m.span = (za, zb) => { const L = Math.max(0.001, Math.abs(za - zb)); m.visible = L > 0.01; m.scale.y = L; m.position.z = (za + zb) / 2; m.material.map.repeat.set(2, L / 3.5 * texRep); }; m.span(z0, zEnd); return m; };
  const S = { dirt: strip('dirt', 0.002, 1), rock: strip('rock', 0.006, 1.6), gravel: strip('gravel', 0.010, 1.6), hot: strip('hot', 0.016, 1.6), asphalt: strip('asphalt', 0.014, 1.6) };
  const lines = new THREE.Mesh(new THREE.PlaneGeometry(7.0, z0 - zEnd), new THREE.MeshStandardMaterial({ map: LT.lines([1, (z0 - zEnd) / 6]), transparent: true, roughness: 0.8 })); lines.rotation.x = -Math.PI / 2; lines.position.set(0, 0.02, (z0 + zEnd) / 2); scene.add(lines);
  /** stage: which layers show, and how far along each is (z where it stops) */
  const stage = (o = {}) => { Object.entries(S).forEach(([k, m]) => { const v = o[k]; if (v === undefined || v === false) { m.visible = false; return; } if (v === true) m.span(z0, zEnd); else m.span(v[0], v[1]); }); lines.visible = !!o.lines; };
  return { scene, sun, strips: S, stage, lines, homes, z0, zEnd, strip };
}

/** the park display: layer-cake block, crowned section, flat section */
export function lab(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#3D8EE0', horizon: '#CBEAF8' });
  const sun = sunlight(scene, E, { pos: [7, 12, 9], box: 18, target: [2, 0, -4] });
  clouds(scene, [[-30, 22, -90, 14], [25, 30, -100, 18], [60, 18, -80, 11]]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat({ map: T.grass('#6DBB4A', [60, 60]) })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  hills(scene, { z: -70 });
  [[-14, -14], [-20, -8], [20, -16], [26, -9], [6, -22]].forEach(([x, z], i) => { const t = tree(1.1 + rnd(i) * 0.4); t.position.set(x, 0, z); scene.add(t); });
  const block = layerBlock(3.4, 3.0, [1.1, 0.75, 0.5, 0.22]); block.position.set(-6, block.total, -4); scene.add(block);
  const crown = roadSection({ c: 0.45 }); crown.position.set(4, 0, -4); scene.add(crown);
  const flat = roadSection({ c: 0.0 }); flat.position.set(16, 0, -4); scene.add(flat);
  return { scene, sun, block, crown, flat };
}

/** a country road along -z through dry grass with red dirt shoulders; chip-seal strips grow behind the sprayer */
export function bush(E, { len = 120 } = {}) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#3A86DA', horizon: '#D8EEF8' });
  const sun = sunlight(scene, E, { pos: [10, 14, 8], box: 18, ground: '#B5703F' });
  clouds(scene, [[-40, 26, -110, 15], [30, 32, -120, 18], [70, 20, -100, 10]]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat({ map: T.grass('#B9B35C', [80, 80]) })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
  hills(scene, { z: -110, col: '#9FB35A' });
  const red = new THREE.Mesh(new THREE.PlaneGeometry(11, len + 40), mat({ map: T.dirt('#C4602E', [2.5, (len + 40) / 8], false) })); red.rotation.x = -Math.PI / 2; red.position.set(0, -0.005, -len / 2 + 10); red.receiveShadow = true; scene.add(red);
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; const t = tree(0.9 + rnd(i) * 0.6, ['#7A9A5A', '#6E8F54', '#8AA866'][i % 3]); t.position.set(s * (9 + rnd(i * 3) * 18), 0, 8 - i * 5.5 - rnd(i) * 3); scene.add(t); }
  const z0 = 14, zEnd = -len;
  const strip = (key, y, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1), mat({ map: LT[key]([2, 1]), roughness: key === 'hot' ? 0.25 : 0.9, metalness: key === 'hot' ? 0.1 : 0 })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene.add(m);
    m.span = (za, zb) => { const L = Math.max(0.001, Math.abs(za - zb)); m.visible = L > 0.01; m.scale.y = L; m.position.z = (za + zb) / 2; m.material.map.repeat.set(2, L / 3.5 * 1.6); }; m.span(z0, zEnd); return m; };
  const S = { gravel: strip('gravel', 0.004, 7.0), hot: strip('hot', 0.008, 6.6), chip: strip('chip', 0.012, 6.6) };
  return { scene, sun, strips: S, z0, zEnd };
}

/** a pothole: a round hole showing the layers, centred at (0,0,0) with radius r. Put it in a scene with no road strip over it. */
export function pothole(r = 0.6) {
  const g = new THREE.Group(); let y = 0; const th = [0.16, 0.34, 0.45, 0.4];
  ['asphalt', 'gravel', 'rock', 'dirt'].forEach((k, i) => { const h = th[i], rr = r * (1 - i * 0.07); const c = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, h, 36, 1, true), mat({ map: LT[k]([3, h * 2]), side: THREE.BackSide })); c.position.y = y - h / 2; c.receiveShadow = true; g.add(c); y -= h; });
  const bot = new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 36), mat({ map: LT.dirt([0.5, 0.5]) })); bot.rotation.x = -Math.PI / 2; bot.position.y = y; g.add(bot);
  const water = new THREE.Mesh(new THREE.CircleGeometry(r * 0.78, 36), new THREE.MeshStandardMaterial({ color: '#5E7F94', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.6 })); water.rotation.x = -Math.PI / 2; water.position.y = y + 0.08; g.add(water);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + rnd(i) * 0.4; const ch = box(0.12 + rnd(i) * 0.1, 0.05, 0.1 + rnd(i * 3) * 0.08, mat({ map: LT.asphalt([0.2, 0.2]) }), Math.cos(a) * (r + 0.12 + rnd(i * 2) * 0.15), 0.025, Math.sin(a) * (r + 0.12 + rnd(i * 2) * 0.15), g); ch.rotation.y = a * 2; }
  return g;
}

/** a flat asphalt slab with a round hole (for the pothole shots): w × len, hole at (hx, hz) radius r, top at y */
export function holedAsphalt(w, len, hx, hz, r, y = 0.03) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, -len / 2); sh.lineTo(w / 2, -len / 2); sh.lineTo(w / 2, len / 2); sh.lineTo(-w / 2, len / 2); sh.lineTo(-w / 2, -len / 2);
  const hole = new THREE.Path(); hole.absarc(hx, -hz, r, 0, Math.PI * 2, true); sh.holes.push(hole);
  const geo = new THREE.ShapeGeometry(sh, 48); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.5, uv.getY(i) / 3.5);
  const m = new THREE.Mesh(geo, mat({ map: LT.asphalt([1, 1]) })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; return m;
}
