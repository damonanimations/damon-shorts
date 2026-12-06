// Fizz kit (Damon Animations, 6 Dec 2026): "How do they get the fizz into a soft drink?"
//   bottle2D(g, x, y, o)  2D toon prop for holdL/holdR: clear bottle of orange soda, red FIZZ label, green cap.
//                         o = { cap, bubbles, t, foam, straw: [x, y] (canvas point the straw reaches), tilt, s }
//   spray(N)              3D foam spray (InstancedMesh): .emit(origin, dir, t, { power, speed, spread, grav, life, size })
//                         deterministic in t (a continuous stream); power 0 hides it.
//   foamFace(n)           a cluster of foam blobs to stick on a face: .place(centre, towardCam, r, k)
//   bottle3D()            unit-height clear bottle (y 0..1): orange soda, label, cap, bubbles.
//                         .set({ bubbles, cap, capLift, capTwist, frost, t })  .topPt()  .pts()
//   xrayBottle()          blueprint ghost bottle (unit height, scale the group) with CO2 molecules (O=C=O):
//                         .set({ show, inject, nozzle, arrows, capOff, boom, bt, seeds, grow, t })
//   factory(E)            bright drinks factory: conveyor along x (belt top y BELT), chiller tunnel (x -6), carbonator with a
//                         CO2 tank, gauge and filler head (x 0), capper (x 5). .set({ t, gauge, stamp, frost })
//   teaMug()              mug of tea + a sugar cube that drops and dissolves: .set({ drop, melt, t })
//   gardenTable()         round white garden table (top y 0.74)
//   toonPt(toon, cx, cy)  world point of a canvas point (512 x 1024 box) on a Toon cut-out (after .face())
import * as THREE from 'three';
import { mat, canvasTex, sky, sunlight, clouds } from './world.js';
import { rbox } from './road.js';
import { rnd, clamp } from './lib.js';
import { INK } from './toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: false });
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 24) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const plane = (w, h, m, parent) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.receiveShadow = true; if (parent) parent.add(p); return p; };
const toWorld = (obj, pts) => { obj.updateWorldMatrix(true, true); return pts.map((p) => p.clone().applyMatrix4(obj.matrixWorld)); };
const textTex = (key, w, h, draw) => { const t = canvasTex(key, w, h, draw); t.colorSpace = THREE.SRGBColorSpace; return t; };

export const SODA = '#FF8A1E', LABEL = '#D8343F', CAP = '#2E9E5A';

// ---------------------------------------------------------------- 2D bottle for toon hands
export function bottle2D(g, x, y, { cap = 1, bubbles = 0, t = 0, foam = 0, straw = null, tilt = 0, s = 1 } = {}) {
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  const path = () => { g.beginPath(); g.moveTo(-30, 66); g.quadraticCurveTo(-34, 66, -34, 56); g.lineTo(-34, -36); g.quadraticCurveTo(-34, -62, -13, -86); g.lineTo(-13, -110); g.lineTo(13, -110); g.lineTo(13, -86); g.quadraticCurveTo(34, -62, 34, -36); g.lineTo(34, 56); g.quadraticCurveTo(34, 66, 30, 66); g.closePath(); };
  path(); g.fillStyle = 'rgba(225,244,255,0.85)'; g.fill();
  g.save(); path(); g.clip();
  g.fillStyle = SODA; g.fillRect(-40, -66, 80, 140); g.fillStyle = '#FFB25A'; g.fillRect(-40, -66, 80, 7);
  const n = Math.round(bubbles * 34); g.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < n; i++) { const by = 60 - ((rnd(i * 3) * 120 + t * 150 * (0.6 + rnd(i * 5))) % 124), bx = (rnd(i) - 0.5) * 54 + Math.sin(t * 9 + i) * 2; g.beginPath(); g.arc(bx, by, 2.5 + rnd(i * 7) * 4, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(-26, -40, 7, 92);
  g.restore();
  g.lineWidth = 6; g.strokeStyle = INK; path(); g.stroke();
  g.fillStyle = LABEL; g.fillRect(-34, -6, 68, 34); g.strokeRect(-34, -6, 68, 34);
  g.fillStyle = '#FFFFFF'; g.font = '900 21px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FIZZ', 0, 12);
  if (cap > 0) { g.fillStyle = CAP; g.beginPath(); g.roundRect(-16, -128 - (1 - cap) * 40, 32, 20, 5); g.fill(); g.stroke(); }
  if (foam > 0) { g.fillStyle = '#FFFFFF'; g.lineWidth = 5; [[0, -118, 16], [-12, -126, 11], [12, -128, 12], [0, -140, 13]].forEach(([fx, fy, fr], i) => { if (i / 4 < foam) { g.beginPath(); g.arc(fx, fy - foam * 10, fr * (0.6 + foam * 0.6), 0, 7); g.fill(); g.stroke(); } }); }
  g.restore();
  if (straw) {                                       // drawn in canvas space so it can reach the mouth
    const a = [x + 6 * s, y - 104 * s], b = straw; g.save(); g.lineCap = 'round';
    g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
    g.strokeStyle = LABEL; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.restore();
  }
}

// ---------------------------------------------------------------- toon canvas point -> world
export function toonPt(toon, cx, cy) {
  toon.group.updateWorldMatrix(true, true); const p = new THREE.Vector3(); toon.group.getWorldPosition(p);
  const th = toon.pivot.rotation.y + toon.group.rotation.y, H = toon.H, Wd = H / 2;
  const right = V3(Math.cos(th), 0, -Math.sin(th));
  return p.addScaledVector(right, ((cx - 256) / 512) * Wd).add(V3(0, (H * (1000 - cy)) / 1024, 0)).addScaledVector(V3(Math.sin(th), 0, Math.cos(th)), 0.02);
}

// ---------------------------------------------------------------- foam spray
export function spray(N = 260) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.55, emissive: '#FFF0DC', emissiveIntensity: 0.3 }), N);
  for (let i = 0; i < N; i++) m.setColorAt(i, new THREE.Color(rnd(i * 13) > 0.72 ? '#FFC27A' : '#FFFFFF'));
  m.userData.noSolid = true; m.castShadow = true; m.frustumCulled = false;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1), p = V3(0, 0, 0);
  m.emit = (o, dir, t, { power = 1, speed = 4, spread = 0.22, grav = 7, life = 0.75, size = 0.045, floor = 0 } = {}) => {
    const d = dir.clone().normalize(), u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0)).normalize(), v = new THREE.Vector3().crossVectors(d, u);
    for (let i = 0; i < N; i++) {
      const age = ((t / life + rnd(i * 1.7)) % 1) * life, sp = speed * (0.55 + 0.7 * rnd(i * 3)) * Math.max(0.2, power);
      const vel = d.clone().addScaledVector(u, (rnd(i * 5) - 0.5) * spread * 2).addScaledVector(v, (rnd(i * 7) - 0.5) * spread * 2).normalize().multiplyScalar(sp);
      p.copy(o).addScaledVector(vel, age); p.y -= 0.5 * grav * age * age;
      const sc = power <= 0.01 || p.y < floor ? 0 : size * (0.55 + rnd(i * 11) * 0.9) * (0.6 + 0.6 * age / life) * clamp(power * 2);
      sv.setScalar(sc); m4.compose(p, q, sv); m.setMatrixAt(i, m4); }
    m.instanceMatrix.needsUpdate = true; };
  m.emit(V3(0, -50, 0), V3(0, 1, 0), 0, { power: 0 });
  return m;
}

export function foamFace(n = 14) {
  const g = new THREE.Group(), mm = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.5, emissive: '#FFF0DC', emissiveIntensity: 0.35 });
  const bs = []; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), mm); b.userData.noSolid = true; g.add(b); bs.push(b); }
  g.place = (c, toCam, r, k = 1, drip = 0) => { g.visible = k > 0.01; const right = new THREE.Vector3().crossVectors(V3(0, 1, 0), toCam).normalize();
    bs.forEach((b, i) => { const a = rnd(i * 3) * Math.PI * 2, rr = (0.74 + 0.34 * rnd(i * 5)) * r, dy = i % 4 === 0 ? -drip * (0.3 + rnd(i) * 0.6) * r : 0;
      b.position.copy(c).addScaledVector(right, Math.cos(a) * rr).add(V3(0, Math.sin(a) * rr * 1.05 + dy, 0)).addScaledVector(toCam, 0.05 + rnd(i * 9) * 0.04);
      b.scale.setScalar(r * (0.11 + rnd(i * 7) * 0.12) * k); }); };
  g.visible = false; return g;
}

// ---------------------------------------------------------------- 3D bottle (unit height)
const RAD = (y) => (y < 0.04 ? 0.14 + y : y < 0.56 ? 0.16 : y < 0.8 ? 0.06 + 0.1 * Math.cos(((y - 0.56) / 0.24) * Math.PI / 2) : 0.06);
const LEVEL = 0.7;
export function bottle3D() {
  const g = new THREE.Group();
  const prof = []; prof.push(new THREE.Vector2(0, 0)); for (let i = 0; i <= 44; i++) { const y = (i / 44) * 0.9; prof.push(new THREE.Vector2(RAD(y), y)); }
  const glassM = new THREE.MeshStandardMaterial({ color: '#E6F6FF', transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), glassM); glass.name = 'bottle'; g.add(glass);
  const lp = [new THREE.Vector2(0, 0.012)]; for (let i = 0; i <= 30; i++) { const y = 0.012 + (i / 30) * (LEVEL - 0.012); lp.push(new THREE.Vector2(RAD(y) - 0.012, y)); } lp.push(new THREE.Vector2(0, LEVEL));
  const liqM = new THREE.MeshStandardMaterial({ color: SODA, transparent: true, opacity: 0.93, roughness: 0.2, emissive: '#E2650C', emissiveIntensity: 0.4 });
  const liq = new THREE.Mesh(new THREE.LatheGeometry(lp, 40), liqM); liq.renderOrder = -1; g.add(liq);
  const lab = textTex('fizzlabel', 512, 128, (c) => { c.fillStyle = LABEL; c.fillRect(0, 0, 512, 128); c.fillStyle = '#FFFFFF'; c.font = '900 70px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FIZZ', 128, 66); c.fillText('FIZZ', 384, 66); c.fillStyle = '#F2C230'; c.fillRect(0, 8, 512, 8); c.fillRect(0, 112, 512, 8); });
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.163, 0.163, 0.17, 40, 1, true), mat({ map: lab, roughness: 0.5 })); label.position.y = 0.3; g.add(label);
  const capG = new THREE.Group(); capG.position.y = 0.88; g.add(capG);
  const cap = cyl(0.072, 0.072, 0.09, mat({ color: CAP, roughness: 0.4 }), 0, 0.045, 0, capG, 20); cap.name = 'cap';
  cyl(0.074, 0.074, 0.018, mat({ color: '#25804A' }), 0, 0.01, 0, capG, 20);
  const NB = 140, bm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFF2E0', emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }), NB); bm.userData.noSolid = true; bm.frustumCulled = false; g.add(bm);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1);
  g.set = ({ bubbles = 0, cap: capOn = 1, capLift = 0, capTwist = 0, frost = 0, t = 0 } = {}) => {
    capG.visible = capOn > 0.01; capG.position.y = 0.88 + capLift; capG.rotation.y = capTwist;
    glassM.color.set(frost > 0 ? new THREE.Color('#E6F6FF').lerp(new THREE.Color('#FFFFFF'), frost) : '#E6F6FF'); glassM.opacity = 0.3 + frost * 0.35;
    const n = Math.round(bubbles * NB);
    for (let i = 0; i < NB; i++) { const y = 0.03 + ((rnd(i * 3) * LEVEL + t * 0.3 * (0.5 + rnd(i * 5))) % (LEVEL - 0.05)), r = RAD(y) - 0.03, a = rnd(i) * 6.28, rr = Math.sqrt(rnd(i * 7)) * r;
      sv.setScalar(i < n ? 0.008 + rnd(i * 11) * 0.012 : 0); m4.compose(V3(Math.cos(a) * rr, y, Math.sin(a) * rr), q, sv); bm.setMatrixAt(i, m4); }
    bm.instanceMatrix.needsUpdate = true; return g; };
  g.topPt = () => toWorld(g, [V3(0, 0.9, 0)])[0];
  g.pts = () => toWorld(g, [V3(-0.17, 0, 0), V3(0.17, 0, 0), V3(-0.17, 0.98, 0), V3(0.17, 0.98, 0), V3(0, 0, 0.17), V3(0, 0.98, -0.17)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- x-ray bottle with CO2 molecules
export function xrayBottle() {
  const g = new THREE.Group();
  const ghost = new THREE.MeshStandardMaterial({ color: '#6FB8FF', emissive: '#2A5FB8', emissiveIntensity: 0.35, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const prof = []; for (let i = 0; i <= 44; i++) { const y = (i / 44) * 0.9; prof.push(new THREE.Vector2(RAD(y), y)); }
  const shell = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), ghost); shell.name = 'x-ray bottle'; g.add(shell);
  const lineM = new THREE.LineBasicMaterial({ color: '#9FE4FF' });
  [0, Math.PI].forEach((a) => { const pts = prof.map((v) => V3(Math.cos(a) * v.x, v.y, Math.sin(a) * v.x + 0.001)); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineM); g.add(l); });
  [0.0, 0.3, 0.56, 0.9].forEach((y) => { const r = RAD(y), pts = []; for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; pts.push(V3(Math.cos(a) * r, y, Math.sin(a) * r)); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineM)); });
  const lp = [new THREE.Vector2(0, 0.01)]; for (let i = 0; i <= 30; i++) { const y = 0.01 + (i / 30) * (LEVEL - 0.01); lp.push(new THREE.Vector2(RAD(y) - 0.01, y)); } lp.push(new THREE.Vector2(0, LEVEL));
  const liqM = new THREE.MeshStandardMaterial({ color: '#FF8A1E', emissive: '#FF7A10', emissiveIntensity: 0.9, transparent: true, opacity: 0.42, depthWrite: false });
  const liq = new THREE.Mesh(new THREE.LatheGeometry(lp, 40), liqM); g.add(liq);
  const surf = []; for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, r = RAD(LEVEL) - 0.01; surf.push(V3(Math.cos(a) * r, LEVEL, Math.sin(a) * r)); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(surf), new THREE.LineBasicMaterial({ color: '#FFC27A' })));
  // cap
  const capG = new THREE.Group(); capG.position.y = 0.88; g.add(capG);
  const capM = new THREE.MeshStandardMaterial({ color: '#5BE08A', emissive: '#2E9E5A', emissiveIntensity: 0.8, transparent: true, opacity: 0.75 });
  cyl(0.074, 0.074, 0.09, capM, 0, 0.045, 0, capG, 24).name = 'cap';
  // filler nozzle
  const noz = new THREE.Group(); g.add(noz); cyl(0.03, 0.03, 0.5, new THREE.MeshStandardMaterial({ color: '#C9D6E8', emissive: '#7FA8D8', emissiveIntensity: 0.5 }), 0, 1.18, 0, noz, 16); cyl(0.05, 0.035, 0.06, new THREE.MeshStandardMaterial({ color: '#C9D6E8', emissive: '#7FA8D8', emissiveIntensity: 0.5 }), 0, 0.93, 0, noz, 16);
  noz.userData.noSolid = true;
  // molecules: white C between two red O
  const M = 36, cM = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), glow('#FFFFFF', 1.4), M), oM = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), glow('#FF4A4A', 1.3), M * 2);
  [cM, oM].forEach((m) => { m.userData.noSolid = true; m.frustumCulled = false; g.add(m); });
  const home = []; for (let i = 0; i < M; i++) { const y = 0.06 + rnd(i * 3.1) * (LEVEL - 0.12), r = (RAD(y) - 0.04) * Math.sqrt(rnd(i * 5.3)), a = rnd(i * 7.7) * 6.28; home.push(V3(Math.cos(a) * r, y, Math.sin(a) * r)); }
  // bubbles (one per molecule) + seed bubbles
  const bM = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: '#DFF6FF', emissive: '#9FE4FF', emissiveIntensity: 0.9, transparent: true, opacity: 0.55, depthWrite: false }), M);
  const NS = 12, sM = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshStandardMaterial({ color: '#DFF6FF', emissive: '#9FE4FF', emissiveIntensity: 1.0, transparent: true, opacity: 0.6, depthWrite: false }), NS);
  [bM, sM].forEach((m) => { m.userData.noSolid = true; m.frustumCulled = false; g.add(m); });
  const seedP = []; for (let i = 0; i < NS; i++) { const y = 0.1 + rnd(i * 2.3 + 40) * (LEVEL - 0.2), r = (RAD(y) - 0.05) * Math.sqrt(rnd(i * 4.1 + 40)), a = rnd(i * 6.7 + 40) * 6.28; seedP.push(V3(Math.cos(a) * r, y, Math.sin(a) * r)); }
  const nearest = home.map((h) => { let k = 0, bd = 9; seedP.forEach((s, j) => { const d = s.distanceTo(h); if (d < bd) { bd = d; k = j; } }); return k; });
  // pressure arrows in the headspace
  const arrows = new THREE.Group(); g.add(arrows); const am = glow('#FFD45A', 1.6);
  [-0.035, 0.035].forEach((x) => { const a = new THREE.Group(); a.position.set(x, 0.8, 0.02); arrows.add(a); cyl(0.008, 0.008, 0.06, am, 0, 0.03, 0, a, 8); const h = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.035, 12), am); h.rotation.z = Math.PI; h.position.y = -0.012; a.add(h); });
  arrows.userData.noSolid = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = V3(1, 1, 1), p = V3(0, 0, 0), ax = V3(1, 0, 0);
  g.set = ({ show = 1, inject = 1, nozzle = 0, arrows: ar = 0, capOn = 1, capOff = 0, boom = 0, bt = 0, seeds = 0, grow = 0, t = 0 } = {}) => {
    noz.visible = nozzle > 0.01; noz.position.y = (1 - nozzle) * 0.6;
    capG.visible = capOn > 0.01; capG.position.y = 0.88 + capOff * 0.35; capG.rotation.y = capOff * 4; capG.position.x = capOff * 0.18;
    arrows.visible = ar > 0.01; arrows.scale.setScalar(Math.max(0.01, ar)); arrows.position.y = Math.sin(t * 10) * 0.006 * ar;
    for (let i = 0; i < M; i++) {
      const pi = clamp(inject * 1.7 - (i / M) * 0.7), h = home[i];
      if (pi < 0.5) { const k = pi / 0.5; p.set(0, 1.35 - k * 0.45 - (i % 6) * 0.03 * (1 - k), 0); } else { const k = (pi - 0.5) / 0.5, s = k * k * (3 - 2 * k); p.set(0, 0.9, 0).lerp(h, s); }
      if (pi > 0.95) p.add(V3(Math.sin(t * 3 + i) * 0.012, Math.sin(t * 2.3 + i * 2) * 0.012, Math.cos(t * 2.7 + i) * 0.012));
      const gone = boom > (i / M) * 0.9 + 0.02, absorbed = grow * 1.3 - rnd(i * 17) * 0.3;
      if (grow > 0 && absorbed > 0) p.lerp(seedP[nearest[i]], clamp(absorbed));
      let sc = (pi > 0 ? 1 : 0) * show * (gone ? 0 : 1) * (absorbed > 0.85 ? 0 : 1);
      if (pi <= 0.02 && inject < 1) sc = 0;
      e.set(t * 0.7 + i, i * 1.3, t * 0.5 + i * 0.7); q.setFromEuler(e); ax.set(1, 0, 0).applyQuaternion(q);
      sv.setScalar(0.036 * sc); m4.compose(p, q, sv); cM.setMatrixAt(i, m4);
      sv.setScalar(0.031 * sc); m4.compose(p.clone().addScaledVector(ax, 0.056), q, sv); oM.setMatrixAt(i * 2, m4); m4.compose(p.clone().addScaledVector(ax, -0.056), q, sv); oM.setMatrixAt(i * 2 + 1, m4);
      // the bubble this molecule turns into
      let bs = 0; if (gone) { const age = bt - ((i / M) * 0.9 + 0.02) * 0.5, rise = (age * (0.35 + rnd(i * 13) * 0.3)) % (LEVEL - 0.02); const y = (h.y + rise) % (LEVEL - 0.02) + 0.02; p.set(h.x * 0.9, y, h.z * 0.9); bs = 0.02 + Math.min(0.025, age * 0.04); }
      sv.setScalar(bs); m4.compose(p, q, sv); bM.setMatrixAt(i, m4); }
    for (let j = 0; j < NS; j++) { sv.setScalar(seeds > 0.01 ? (0.01 + grow * 0.05) * seeds : 0); m4.compose(seedP[j], q, sv); sM.setMatrixAt(j, m4); }
    [cM, oM, bM, sM].forEach((m) => (m.instanceMatrix.needsUpdate = true)); return g; };
  g.pts = () => toWorld(g, [V3(-0.17, 0, 0), V3(0.17, 0, 0), V3(-0.17, 0.98, 0), V3(0.17, 0.98, 0)]);
  g.set({ inject: 1, show: 0 }); return g;
}

// ---------------------------------------------------------------- the factory
export const BELT = 0.92;
export function factory(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#BFE6F5');
  const sun = sunlight(scene, E, { col: '#FFF6EA', i: 2.3, pos: [3, 9, 8], target: [0, 1, 0], box: 12, sky: '#FFFFFF', ground: '#B8C4D0', hemi: 1.6, env: 0.4 });
  const floorT = canvasTex('ffloor', 256, 256, (c) => { c.fillStyle = '#D6DEE8'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#B8C4D0'; c.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, [30, 20]);
  const floor = plane(60, 40, mat({ map: floorT, roughness: 0.6 }), scene); floor.rotation.x = -Math.PI / 2; floor.name = 'floor';
  const wallT = canvasTex('fwall', 512, 256, (c) => { c.fillStyle = '#F4EFE4'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#7FC7B9'; c.fillRect(0, 196, 512, 60); c.fillStyle = '#9FD8FF'; for (let x = 24; x < 512; x += 128) c.fillRect(x, 30, 80, 90); c.fillStyle = '#FFFFFF'; for (let x = 24; x < 512; x += 128) { c.fillRect(x + 38, 30, 4, 90); c.fillRect(x, 73, 80, 4); } }, [6, 1]);
  const wall = plane(60, 7, mat({ map: wallT }), scene); wall.position.set(0, 3.5, -3.2); wall.name = 'back wall';
  const sign = textTex('fsign', 1024, 160, (c) => { c.fillStyle = LABEL; c.beginPath(); c.roundRect(0, 0, 1024, 160, 30); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 100px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FIZZ FACTORY', 512, 84); });
  const sp = plane(5, 0.78, mat({ map: sign }), scene); sp.position.set(0, 5.2, -3.15); sp.userData.noSolid = true;
  // conveyor
  const beltT = canvasTex('belt', 256, 64, (c) => { c.fillStyle = '#3A3E4C'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#4C5162'; for (let x = 0; x < 256; x += 32) c.fillRect(x, 0, 14, 64); }, [24, 1]);
  const belt = plane(30, 0.6, mat({ map: beltT, roughness: 0.8 }), scene); belt.rotation.x = -Math.PI / 2; belt.position.set(0, BELT, 0); belt.userData.noSolid = true;
  const frameM = mat({ color: '#9AA1AC', roughness: 0.4, metalness: 0.4 });
  [-0.34, 0.34].forEach((z) => box(30, 0.14, 0.06, frameM, 0, BELT - 0.04, z, scene).name = 'conveyor');
  for (let x = -14; x <= 14; x += 2) [-0.3, 0.3].forEach((z) => box(0.08, BELT - 0.1, 0.08, frameM, x, (BELT - 0.1) / 2, z, scene));
  // chiller tunnel (x -6): back + roof + low front skirt so the bottles stay visible
  const CH = new THREE.Group(); CH.position.set(-6, 0, 0); scene.add(CH);
  const iceM = mat({ color: '#7FC8F0', roughness: 0.35 });
  box(2.6, 1.7, 0.12, iceM, 0, BELT + 0.6, -0.55, CH).name = 'chiller'; box(2.6, 0.14, 1.2, iceM, 0, BELT + 1.4, 0, CH).name = 'chiller roof';
  box(2.6, 0.24, 0.1, iceM, 0, BELT + 0.12, 0.5, CH);
  const chs = textTex('chsign', 512, 160, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(0, 0, 512, 160, 24); c.fill(); c.fillStyle = '#2F86E6'; c.font = '900 92px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('❄ CHILL', 256, 86); });
  const chp = plane(1.5, 0.47, mat({ map: chs }), CH); chp.position.set(0, BELT + 1.56, 0.62); chp.rotation.x = -0.2; chp.userData.noSolid = true;
  const NM = 90, mist = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.5, depthWrite: false, emissive: '#DFF6FF', emissiveIntensity: 0.5 }), NM); mist.userData.noSolid = true; mist.frustumCulled = false; scene.add(mist);
  // carbonator (x 0): big tank, CO2 cylinder, pipe, filler head over the belt, gauge
  const steel = mat({ color: '#C9D1DC', roughness: 0.25, metalness: 0.6 });
  const tank = cyl(0.8, 0.8, 2.6, steel, -0.9, 1.3, -1.7, scene, 32); tank.name = 'carbonator tank'; cyl(0.8, 0.5, 0.4, steel, -0.9, 2.8, -1.7, scene, 32);
  const co2 = new THREE.Group(); co2.position.set(1.3, 0, -1.9); scene.add(co2); cyl(0.32, 0.32, 2.0, mat({ color: '#5A6272', roughness: 0.4, metalness: 0.3 }), 0, 1.0, 0, co2, 24).name = 'CO2 cylinder'; cyl(0.32, 0.12, 0.3, mat({ color: '#5A6272' }), 0, 2.15, 0, co2, 24);
  const co2T = textTex('co2', 256, 128, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 256, 128); c.fillStyle = INK; c.font = '900 76px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CO₂', 128, 68); });
  const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.4, 24, 1, true, -0.9, 1.8), mat({ map: co2T })); cl.position.y = 1.25; co2.add(cl); cl.userData.noSolid = true;
  const pipeM = mat({ color: '#D8343F', roughness: 0.4 });
  const pipe1 = cyl(0.06, 0.06, 1.9, pipeM, 1.3, 2.4, -1.15, scene, 12); pipe1.rotation.x = Math.PI / 2; pipe1.userData.noSolid = true;
  box(0.12, 0.12, 0.12, pipeM, 1.3, 2.4, -0.2, scene).userData.noSolid = true;
  const pipe2 = cyl(0.06, 0.06, 1.3, pipeM, 0.65, 2.4, -0.2, scene, 12); pipe2.rotation.z = Math.PI / 2; pipe2.userData.noSolid = true;
  const head = new THREE.Group(); head.position.set(0, 0, 0); scene.add(head);
  box(0.5, 0.36, 0.5, mat({ color: '#3C6FB6', roughness: 0.4 }), 0, 2.4, -0.1, head).name = 'filler head';
  cyl(0.05, 0.03, 0.5, steel, 0, 2.0, 0, head, 12).name = 'nozzle';
  const gaugeT = canvasTex('gauge', 256, 256, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
    const arc = (a0, a1, col) => { c.strokeStyle = col; c.lineWidth = 26; c.beginPath(); c.arc(128, 128, 92, a0, a1); c.stroke(); };
    arc(Math.PI * 0.75, Math.PI * 1.35, '#3DBE6A'); arc(Math.PI * 1.35, Math.PI * 1.85, '#F2C230'); arc(Math.PI * 1.85, Math.PI * 2.25, '#D8343F');
    c.fillStyle = INK; c.font = '900 34px Inter'; c.textAlign = 'center'; c.fillText('PRESSURE', 128, 200); });
  const gauge = new THREE.Group(); gauge.position.set(-0.9, 1.75, -0.88); scene.add(gauge);
  const gface = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), mat({ map: gaugeT, roughness: 0.4 })); gauge.add(gface); gface.name = 'gauge';
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.04, 10, 40), steel); gauge.add(rim);
  const needle = new THREE.Group(); needle.position.z = 0.02; gauge.add(needle); box(0.025, 0.34, 0.02, mat({ color: INK }), 0, 0.15, 0, needle).userData.noSolid = true;
  // capper (x 5)
  const CP = new THREE.Group(); CP.position.set(5, 0, 0); scene.add(CP); const red = mat({ color: '#D8343F', roughness: 0.4 });
  box(0.6, 2.9, 0.6, red, 0, 1.45, -0.75, CP).name = 'capper'; box(0.6, 0.3, 0.9, red, 0, 2.75, -0.3, CP);
  const stampG = new THREE.Group(); CP.add(stampG); cyl(0.05, 0.05, 0.6, steel, 0, 2.3, 0, stampG, 12); cyl(0.12, 0.12, 0.16, mat({ color: '#F2C230' }), 0, 1.95, 0, stampG, 20).name = 'capper head';
  const cs = textTex('capsign', 256, 96, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(0, 0, 256, 96, 18); c.fill(); c.fillStyle = LABEL; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAP', 128, 52); });
  const csp = plane(0.56, 0.21, mat({ map: cs }), CP); csp.position.set(0, 2.75, 0.16); csp.userData.noSolid = true;
  // bottles on the belt
  const NBT = 22, SP = 1.25, BS = 0.8, bottles = []; for (let i = 0; i < NBT; i++) { const b = bottle3D(); b.scale.setScalar(BS); scene.add(b); bottles.push(b); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1);
  const set = ({ t = 0, speed = 0.9, gauge: gv = 0.2, stamp = 0, stamped = false, fizz = 0, mistOn = 1 } = {}) => {
    beltT.offset.x = -(t * speed) / 1.25;
    needle.rotation.z = 2.356 - clamp(gv) * 4.712 + (gv > 0.85 ? Math.sin(t * 40) * 0.05 : 0);
    stampG.position.y = -stamp * 0.17;
    bottles.forEach((b, i) => { const x = ((i * SP + t * speed) % (NBT * SP)) - 13; b.position.set(x, BELT, 0);
      const fr = clamp((x + 4.9) / 0.4), capped = x > 5.3 || (Math.abs(x - 5) <= 0.3 && (stamped || stamp > 0.6));
      b.set({ cap: capped ? 1 : 0, frost: fr * 0.6, bubbles: 0, t }); });
    for (let i = 0; i < NM; i++) { const side = i % 2 ? 1 : -1, u = ((i / NM) * 3 + t * 0.4) % 1; const p = V3(-6 + side * (1.3 + u * 0.6), BELT + 0.2 + u * 0.7 + rnd(i) * 0.3, (rnd(i * 3) - 0.5) * 0.8); sv.setScalar(mistOn * (0.08 + u * 0.18) * (1 - u)); m4.compose(p, q, sv); mist.setMatrixAt(i, m4); }
    mist.instanceMatrix.needsUpdate = true; void fizz; };
  set({});
  return { scene, sun, set, bottles, gauge, head, CP, CH, co2, SP, NBT, bottleAt: (x0, t, speed = 0.9) => bottles.find((b) => Math.abs(b.position.x - x0) < SP / 2) };
}

// ---------------------------------------------------------------- tea mug + sugar cube
export function teaMug() {
  const g = new THREE.Group(), white = mat({ color: '#FFFFFF', roughness: 0.3 });
  const prof = [new THREE.Vector2(0, 0), new THREE.Vector2(0.15, 0), new THREE.Vector2(0.16, 0.02), new THREE.Vector2(0.17, 0.3), new THREE.Vector2(0.155, 0.3), new THREE.Vector2(0.145, 0.03), new THREE.Vector2(0, 0.03)];
  const mug = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), mat({ color: '#3C6FB6', roughness: 0.35, side: THREE.DoubleSide })); mug.castShadow = true; mug.name = 'mug'; g.add(mug);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 10, 24, Math.PI * 1.2), mat({ color: '#3C6FB6' })); handle.rotation.z = -Math.PI * 0.6; handle.position.set(0.17, 0.16, 0); g.add(handle);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.15, 40), mat({ color: '#9A5A2A', roughness: 0.15 })); tea.rotation.x = -Math.PI / 2; tea.position.y = 0.26; g.add(tea); tea.userData.noSolid = true;
  const swirl = canvasTex('swirl', 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,240,220,0.8)'; c.lineWidth = 8; c.beginPath(); for (let a = 0; a < 14; a += 0.1) c.lineTo(128 + Math.cos(a) * a * 8, 128 + Math.sin(a) * a * 8); c.stroke(); });
  const sw = new THREE.Mesh(new THREE.CircleGeometry(0.14, 40), new THREE.MeshBasicMaterial({ map: swirl, transparent: true, opacity: 0 })); sw.rotation.x = -Math.PI / 2; sw.position.y = 0.262; g.add(sw); sw.userData.noSolid = true;
  const cube = box(0.07, 0.07, 0.07, white, 0, 0.6, 0, g); cube.name = 'sugar cube'; cube.userData.noSolid = true;
  const NG = 40, gr = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), white, NG); gr.userData.noSolid = true; gr.frustumCulled = false; g.add(gr);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1), e = new THREE.Euler();
  g.set = ({ drop = 0, melt = 0, t = 0 } = {}) => {
    const y = 0.75 - drop * drop * 0.5; cube.position.y = Math.max(0.25, y); cube.rotation.set(drop * 2, drop * 3, 0);
    cube.scale.setScalar(Math.max(0.001, 1 - melt)); cube.visible = drop > 0 && melt < 0.98;
    sw.rotation.z = t * 3; sw.material.opacity = clamp(melt * 3) * (1 - clamp((melt - 0.7) / 0.3));
    for (let i = 0; i < NG; i++) { const a = t * 3 + rnd(i) * 6.28, r = 0.02 + melt * 0.11 * rnd(i * 3); e.set(t * 4 + i, i, t * 3); q.setFromEuler(e);
      sv.setScalar(melt > 0.02 ? 0.012 * (1 - melt) : 0); m4.compose(V3(Math.cos(a) * r, 0.262, Math.sin(a) * r), q, sv); gr.setMatrixAt(i, m4); }
    gr.instanceMatrix.needsUpdate = true; return g; };
  g.pts = () => toWorld(g, [V3(-0.25, 0, 0), V3(0.25, 0, 0), V3(-0.25, 0.75, 0), V3(0.25, 0.75, 0)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- garden table
export function gardenTable() {
  const g = new THREE.Group(), white = mat({ color: '#FFFFFF', roughness: 0.4 });
  cyl(0.45, 0.45, 0.04, white, 0, 0.72, 0, g, 32).name = 'table top'; cyl(0.04, 0.04, 0.7, white, 0, 0.35, 0, g, 12); cyl(0.25, 0.25, 0.03, white, 0, 0.015, 0, g, 24);
  g.TOP = 0.74; return g;
}
