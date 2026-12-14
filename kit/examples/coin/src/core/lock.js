// Canal-lock kit for the Tall Tale world (added for "How does a giant ship climb a hill?", 28 Nov 2026).
//   lockSet(E, { night, sunset })  -> a flight of N lock chambers climbing a green hill along -z, from a sea approach
//                                     (level 0, z > 0) up to a lake (level N*H, z < -N*LC). Returns {
//        scene, sun, ship, gates[g] (.set(open 0..1)), levels(arr) (chamber water levels, world y),
//        cutaway(on) (hide the near +x side, see-through water, show the culvert), flow(t, on, from, to) (culvert arrows
//        + floor jets), ducks[] (rubber ducks), surf(t) (scroll ripples), floods[] (night floodlights), house (control hut) }
//   LK = sizes: W chamber width, LC chamber length, H step height, N chambers. Chamber i spans z -i*LC .. -(i+1)*LC,
//        floor y i*H - 3, quay top (i+1)*H + 1.5. Gate g sits at z -g*LC.
//   ship()  -> a little container ship, bow toward -z, origin at the waterline centre (length 24, beam 6)
//   duck(s) -> a floating rubber duck (origin at waterline)   duckProp -> the Toon hand prop version
//   panel() -> a control-room monitor whose screen draws the lock diagram: .set({ lv, gates, flow, t })
//   valveWheel() -> a big red hand wheel; .rotation.z turns it
import * as THREE from 'three';
import { T, mat, canvasTex, sky, sunlight, clouds, hills, tree } from './world.js';
import { rbox } from './road.js';

export const LK = { W: 9, LC: 30, H: 5, N: 3, FLOOR: 3, WALL: 3, FB: 1.5 };
const INK = '#1F1C33';
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i });
const quay = (i) => (Math.min(i, LK.N - 1) + 1) * LK.H + LK.FB;          // quay top beside chamber i (-1 = approach, N = lake)
const floorY = (i) => i * LK.H - LK.FLOOR;

const concreteTex = (col = '#E6D8C2') => canvasTex('lkconc' + col, 256, 256, (g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '90,70,60'},${0.04 + rnd(i * 3) * 0.05})`; g.fillRect(rnd(i * 7) * 256, rnd(i * 11) * 256, 3 + rnd(i) * 8, 3 + rnd(i * 2) * 8); }
  g.strokeStyle = 'rgba(80,60,50,0.28)'; g.lineWidth = 2; for (let x = 0; x <= 256; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); });

let rippleMat = null;
const waterMat = () => {
  if (rippleMat) return rippleMat;
  const t = canvasTex('lkripple', 256, 256, (c) => { c.fillStyle = '#1F7F8C'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(190,245,240,0.42)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const x = rnd(i) * 256, y = rnd(i * 3) * 256, w = 10 + rnd(i * 5) * 20; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.stroke(); } }, [3, 10]);
  rippleMat = mat({ map: t, color: '#FFFFFF', roughness: 0.12, metalness: 0.05 });
  return rippleMat;
};
const sideWaterMat = () => mat({ color: '#17606E', roughness: 0.2, transparent: true, opacity: 1 });

/** a little container ship, bow toward -z, origin at the waterline centre. */
export function ship({ hull = '#C8402E', top = '#22305A', cabin = '#F4EFE4' } = {}) {
  const g = new THREE.Group(), L = 24, B = 6;
  const sh = new THREE.Shape(); sh.moveTo(-B / 2, L / 2); sh.lineTo(B / 2, L / 2); sh.lineTo(B / 2, -L / 2 + 5); sh.quadraticCurveTo(B / 2, -L / 2 + 1, 0, -L / 2); sh.quadraticCurveTo(-B / 2, -L / 2 + 1, -B / 2, -L / 2 + 5); sh.closePath();
  const ext = (h, m, y) => { const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }); geo.rotateX(Math.PI / 2); geo.translate(0, y + h, 0);
    const me = new THREE.Mesh(geo, m); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
  ext(1.7, mat({ color: '#2A2A3A', roughness: 0.6 }), -1.7);                     // below the waterline
  ext(1.6, mat({ color: hull, roughness: 0.45 }), -0.05);                         // red topsides
  ext(0.35, mat({ color: top, roughness: 0.5 }), 1.55);                           // navy deck band
  const deck = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat({ color: '#7A8F5A', roughness: 0.9 })); deck.rotation.x = -Math.PI / 2; deck.position.y = 1.92; deck.receiveShadow = true; g.add(deck);
  // white stripe + name plate
  ext(0.18, mat({ color: '#F4EFE4' }), 1.2).scale.set(1.004, 1, 1.002);
  // containers
  const cc = ['#2E8A8A', '#F2B632', '#3C6FB6', '#D8343F', '#E8734A', '#7A4A9A'];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) for (let s = 0; s < 2 + (r % 2); s++) {
    const col = cc[(r * 3 + c * 2 + s) % cc.length];
    const cm = mat({ map: canvasTex('cont' + col, 128, 64, (q) => { q.fillStyle = col; q.fillRect(0, 0, 128, 64); q.fillStyle = 'rgba(0,0,0,0.18)'; for (let x = 4; x < 128; x += 9) q.fillRect(x, 3, 3, 58); q.strokeStyle = 'rgba(30,20,40,0.5)'; q.lineWidth = 4; q.strokeRect(2, 2, 124, 60); }), roughness: 0.6 });
    rbox(2.4, 1.25, 3.4, cm, (c - 0.5) * 2.5, 2.55 + s * 1.28, -6.5 + r * 3.6, g, 0.06);
  }
  // bridge house at the stern
  const cab = mat({ color: cabin, roughness: 0.5 });
  rbox(5.2, 2.2, 3.2, cab, 0, 3.0, 8.8, g, 0.12); rbox(4.4, 1.9, 2.8, cab, 0, 5.05, 8.6, g, 0.12);
  rbox(6.6, 0.25, 2.2, cab, 0, 6.05, 8.2, g, 0.06);                               // bridge wings
  const winM = new THREE.MeshStandardMaterial({ color: '#2B3A66', emissive: '#FFC46A', emissiveIntensity: 0, roughness: 0.2 });
  rbox(4.0, 0.6, 0.08, winM, 0, 5.3, 7.18, g, 0.03); [-1, 1].forEach((s) => rbox(0.08, 0.6, 2.0, winM, s * 2.21, 5.3, 8.6, g, 0.03));
  for (let k = 0; k < 4; k++) rbox(0.55, 0.45, 0.08, winM, -1.65 + k * 1.1, 3.2, 7.18, g, 0.03);
  const fun = rbox(1.2, 2.2, 1.6, mat({ color: '#D8343F', roughness: 0.45 }), 0, 6.9, 9.6, g, 0.2); rbox(1.24, 0.4, 1.64, mat({ color: '#22305A' }), 0, 7.85, 9.6, g, 0.1);
  cyl(0.05, 0.05, 2.4, mat({ color: '#2B2B33' }), 0, 7.4, 7.8, g, 6);           // mast
  const mast = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), glow('#FFF2C0', 1.5)); mast.position.set(0, 8.65, 7.8); g.add(mast);
  [[-1, '#FF3B30'], [1, '#3BE36A']].forEach(([s, c]) => { const n = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), glow(c, 2)); n.position.set(s * 3.35, 6.25, 7.3); g.add(n); });
  g.windows = winM; g.L = L; g.B = B;
  g.nightOn = (k) => { winM.emissiveIntensity = 1.4 * k; };
  return g;
}

/** a floating rubber duck, origin at the waterline; s = body length */
export function duck(s = 0.7) {
  const g = new THREE.Group(), y = mat({ color: '#FFD23A', roughness: 0.35 }), o = mat({ color: '#F28C28', roughness: 0.4 }), k = mat({ color: INK, roughness: 0.3 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(s * 0.5, 18, 14), y); body.scale.set(0.8, 0.62, 1); body.position.y = s * 0.12; body.castShadow = true; g.add(body);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(s * 0.16, s * 0.3, 10), y); tail.rotation.x = -2.1; tail.position.set(0, s * 0.33, s * 0.46); g.add(tail);
  const head = new THREE.Mesh(new THREE.SphereGeometry(s * 0.27, 16, 12), y); head.position.set(0, s * 0.56, -s * 0.24); head.castShadow = true; g.add(head);
  const bk = new THREE.Mesh(new THREE.SphereGeometry(s * 0.13, 12, 8), o); bk.scale.set(1.1, 0.45, 1.4); bk.position.set(0, s * 0.52, -s * 0.5); g.add(bk);
  [-1, 1].forEach((q) => { const e = new THREE.Mesh(new THREE.SphereGeometry(s * 0.045, 8, 6), k); e.position.set(q * s * 0.15, s * 0.64, -s * 0.44); g.add(e); });
  g.bob = (t, ph = 0) => { g.rotation.z = Math.sin(t * 2.1 + ph) * 0.08; g.rotation.x = Math.sin(t * 1.7 + ph) * 0.06; };
  return g;
}
export const duckProp = (g, x, y) => { g.save(); g.translate(x, y - 30); g.strokeStyle = INK; g.lineWidth = 5;
  g.fillStyle = '#FFD23A'; g.beginPath(); g.ellipse(0, 0, 46, 30, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.arc(-26, -36, 22, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#F28C28'; g.beginPath(); g.ellipse(-52, -32, 14, 7, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(-30, -42, 4, 0, 7); g.fill(); g.restore(); };

/** a big red hand wheel (valve), facing +z; spin with .rotation.z */
export function valveWheel(r = 0.45) {
  const g = new THREE.Group(), m = mat({ color: '#D8343F', roughness: 0.35, metalness: 0.2 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.09, 10, 32), m); rim.castShadow = true; g.add(rim);
  for (let k = 0; k < 3; k++) { const sp = box(r * 2, r * 0.1, r * 0.1, m, 0, 0, 0, g); sp.rotation.z = k * Math.PI / 3; }
  cyl(r * 0.18, r * 0.18, r * 0.3, mat({ color: '#2B2B33', metalness: 0.4, roughness: 0.4 }), 0, 0, -0.05, g).rotation.x = Math.PI / 2;
  return g;
}

/** a control-room monitor; its screen draws the stepped lock diagram. .set({ lv: [3 levels 0..1 of H steps], gates: [0..1 x4], flow, t }) */
export function panel(w = 1.6, h = 1.0) {
  const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = 640; c.height = 400; const q = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  rbox(w + 0.12, h + 0.12, 0.1, mat({ color: '#2B2B33', roughness: 0.5 }), 0, 0, -0.05, g, 0.04);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 0.6, roughness: 0.3 })); scr.position.z = 0.006; g.add(scr);
  g.screen = scr;
  g.set = ({ lv = [0, 2, 3], gates = [0, 0, 0, 0], flow = 0, t = 0, ship = 0 } = {}) => {
    q.fillStyle = '#0E2440'; q.fillRect(0, 0, 640, 400);
    q.strokeStyle = 'rgba(120,200,255,0.12)'; q.lineWidth = 1; for (let x = 0; x < 640; x += 32) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 400); q.stroke(); } for (let y = 0; y < 400; y += 32) { q.beginPath(); q.moveTo(0, y); q.lineTo(640, y); q.stroke(); }
    // side elevation: sea on the left, lake on the right, three chambers stepping up
    const X = (i) => 40 + (i + 1) * 115, Y = (lev) => 330 - lev * 52;
    q.fillStyle = '#1F6E8E';
    q.fillRect(0, Y(0), X(0), 330 - Y(0) + 40);
    for (let i = 0; i < 3; i++) q.fillRect(X(i), Y(lv[i]), 115, 330 - Y(lv[i]) + 40 - (i) * 0);
    q.fillRect(X(3), Y(3), 640 - X(3), 400 - Y(3));
    q.fillStyle = '#E6D8C2'; for (let i = 0; i < 3; i++) q.fillRect(X(i), Y(i) + 52 * 0 + 52 * 0, 115, 0);
    q.fillStyle = '#5A6A80'; q.fillRect(0, 372, 640, 28); for (let i = 0; i < 4; i++) q.fillRect(X(i) - 2, 0 + 372 - (i + 0) * 0, 0, 0);
    // floors (steps)
    q.fillStyle = '#C9B89C'; q.fillRect(0, 372, X(0), 28); for (let i = 0; i < 3; i++) q.fillRect(X(i), 372 - (i + 1) * 30, 115, 28 + (i + 1) * 30); q.fillRect(X(3), 372 - 120, 640 - X(3), 148);
    // gates
    for (let gi = 0; gi < 4; gi++) { const o = gates[gi]; q.fillStyle = o > 0.5 ? '#3BE36A' : '#FF5A3A'; const top = Y(Math.min(gi + 1, 3)) - 14; q.fillRect(X(gi) - 5, top, 10, (372 - gi * 30) - top - (o > 0.5 ? (372 - gi * 30 - top) * 0.7 : 0)); }
    // ship
    if (ship >= 0) { const sx = 40 + ship * 115 + 40, sy = Y(ship < 0.5 ? lv[0] : ship < 1.5 ? lv[1] : lv[2]); q.fillStyle = '#FF7A4A'; q.beginPath(); q.moveTo(sx - 34, sy - 16); q.lineTo(sx + 40, sy - 16); q.lineTo(sx + 28, sy + 4); q.lineTo(sx - 30, sy + 4); q.closePath(); q.fill(); q.fillStyle = '#F4EFE4'; q.fillRect(sx - 30, sy - 34, 18, 18); }
    // flow arrows through the culvert (from chamber 1 down to chamber 0)
    if (flow > 0) { q.strokeStyle = `rgba(140,255,240,${flow})`; q.lineWidth = 6; q.setLineDash([16, 12]); q.lineDashOffset = t * 60; q.beginPath(); q.moveTo(X(2) - 20, 360); q.lineTo(X(1) - 10, 385); q.lineTo(X(0) + 20, 385); q.lineTo(X(0) + 30, 350); q.stroke(); q.setLineDash([]); }
    q.fillStyle = '#9FE8FF'; q.font = '700 26px Inter'; q.fillText('LOCK CONTROL', 18, 34); q.fillStyle = flow > 0 ? '#3BE36A' : '#FF8A5A'; q.fillText(flow > 0 ? 'VALVE OPEN' : 'VALVE SHUT', 420, 34);
    tex.needsUpdate = true;
  };
  g.set({}); return g;
}

/** one mitre gate (two leaves) at z, from y0 up to y1. .set(open 0..1) */
function gate(z, y0, y1, col = '#C8462E') {
  const g = new THREE.Group(), W = LK.W, a = Math.atan(1.4 / (W / 2)), Lf = (W / 2) / Math.cos(a) + 0.15, h = y1 - y0;
  const m = mat({ color: col, roughness: 0.5, metalness: 0.15 }), band = mat({ color: '#7A2A22', roughness: 0.6 }), rail = mat({ color: '#F2C230', roughness: 0.4 });
  const leaves = [-1, 1].map((s) => {
    const hinge = new THREE.Group(); hinge.position.set(s * W / 2, y0, z); g.add(hinge);
    const leaf = new THREE.Group(); leaf.scale.x = -s; hinge.add(leaf);            // leaf extends toward the centre
    box(Lf, h, 0.7, m, Lf / 2, h / 2, 0, leaf);
    for (let y = 1.5; y < h - 0.5; y += 1.6) box(Lf, 0.22, 0.76, band, Lf / 2, y, 0, leaf);
    box(Lf, 0.12, 0.12, rail, Lf / 2, h + 1.0, 0.25, leaf); box(Lf, 0.1, 0.1, rail, Lf / 2, h + 0.5, 0.25, leaf);
    for (let x = 0.3; x < Lf; x += 1.1) box(0.08, 1.0, 0.08, rail, x, h + 0.5, 0.25, leaf);
    box(Lf, 0.15, 1.1, mat({ color: '#5A5A66' }), Lf / 2, h + 0.07, 0, leaf);       // walkway
    hinge.s = s; return hinge;
  });
  g.set = (open) => { const ang = a + (Math.PI / 2 - a) * open; leaves.forEach((hg) => { hg.rotation.y = hg.s < 0 ? ang : -ang; }); };
  g.set(0); g.leaves = leaves; return g;
}

/** a floodlight mast for night sets: pole + 2 lamp heads + one PointLight. Base at y 0. */
export function floodlight(h = 9, col = '#FFC77A', i = 28, dist = 36) {
  const g = new THREE.Group(), dk = mat({ color: '#2B2B33', roughness: 0.5, metalness: 0.3 });
  cyl(0.12, 0.18, h, dk, 0, h / 2, 0, g, 8); box(1.6, 0.12, 0.12, dk, 0, h, 0, g);
  [-0.6, 0.6].forEach((x) => { box(0.5, 0.35, 0.3, dk, x, h + 0.15, 0, g); const l = box(0.42, 0.28, 0.05, glow('#FFF1C8', 1.6), x, h + 0.12, 0.16, g); l.castShadow = false; });
  const L = new THREE.PointLight(col, i, dist, 1.5); L.position.set(0, h - 0.4, 0.6); g.add(L); g.light = L; return g;
}

/** the whole flight of locks on a hillside. */
export function lockSet(E, { night = false, sunset = true } = {}) {
  const { W, LC, H, N, WALL } = LK, scene = new THREE.Scene();
  sky(scene, sunset ? { top: '#4A5FB8', horizon: '#FFD2A0', ground: '#FFD2A0', r: 520 } : {});
  const sun = sunlight(scene, E, sunset ? { col: '#FFB27A', i: 2.4, pos: [-40, 26, 40], target: [0, 0, -20], box: 40, sky: '#B8C4FF', ground: '#C9805A', hemi: 1.0 } : { pos: [30, 40, 30], target: [0, 0, -30], box: 40 });
  Object.assign(sun.key.shadow.camera, { near: 1, far: 200 }); sun.key.shadow.camera.updateProjectionMatrix();
  clouds(scene, [[-120, 70, -330, 40], [60, 90, -360, 52], [180, 60, -300, 30], [-30, 55, -280, 24]], sunset ? '#FFD2B8' : '#FFFFFF');
  hills(scene, { z: -320, col: '#5FAE4E', list: [[-120, -330, 90, 45], [40, -350, 120, 60], [180, -320, 90, 40], [-260, -300, 90, 30]] });
  const near = new THREE.Group(); scene.add(near);                              // the +x side (hidden in cutaways)
  const conc = (len) => mat({ map: concreteTex('#E6D8C2'), color: '#FFFFFF' });
  const grassM = mat({ map: T.grass('#6DB24E', [40, 40]) });
  const flM = mat({ color: '#9C8E7A' }), cutM = mat({ color: '#B98A5A', map: canvasTex('lkcut', 128, 128, (c) => { c.fillStyle = '#B98A5A'; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(60,30,20,0.35)'; c.lineWidth = 4; for (let k = -128; k < 128; k += 18) { c.beginPath(); c.moveTo(k, 128); c.lineTo(k + 128, 0); c.stroke(); } }, [6, 3]) });
  // banks beside each chamber, the approach and the lake entrance
  const segs = [{ i: -1, z0: 40, z1: 0 }]; for (let i = 0; i < N; i++) segs.push({ i, z0: -i * LC, z1: -(i + 1) * LC }); segs.push({ i: N, z0: -N * LC, z1: -N * LC - 14 });
  segs.forEach(({ i, z0, z1 }) => { const q = quay(i), len = z0 - z1, zc = (z0 + z1) / 2, bot = -14;
    [-1, 1].forEach((s) => { const par = s > 0 ? near : scene;
      const wall = box(WALL, q - bot, len, mat({ map: concreteTex(), color: '#FFFFFF' }), s * (W / 2 + WALL / 2), (q + bot) / 2, zc, par); wall.material.map.repeat.set(len / 8, (q - bot) / 8);
      const gr = box(120, q - bot - 0.02, len, grassM, s * (W / 2 + WALL + 60), (q + bot) / 2 - 0.01, zc, par);
      box(0.2, 0.25, len, mat({ color: '#F2C230' }), s * (W / 2 + 0.35), q + 0.12, zc, par);            // yellow edge kerb
      for (let z = z0 - 3; z > z1 + 1; z -= 7) { const b = cyl(0.25, 0.3, 0.6, mat({ color: '#2B2B33' }), s * (W / 2 + 1.0), q + 0.3, z, par, 10); }   // bollards
    });
    // chamber floor block
    if (i >= 0 && i < N) { box(W / 2, floorY(i) - bot, len, [cutM, cutM, flM, flM, flM, flM], -W / 4, (floorY(i) + bot) / 2, zc, scene); box(W / 2, floorY(i) - bot, len, flM, W / 4, (floorY(i) + bot) / 2, zc, near); }
  });
  // approach floor + open sea beyond z 40
  box(W, floorY(0) + 14, 40, mat({ color: '#9C8E7A' }), 0, (floorY(0) - 14) / 2, 20, scene);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), waterMat().clone()); sea.material.map = waterMat().map.clone(); sea.material.map.repeat.set(60, 34); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.02, 290); sea.receiveShadow = true; scene.add(sea);
  [-1, 1].forEach((s) => { const sh = box(200, 3, 24, mat({ color: '#E9D3A0' }), s * (W / 2 + WALL + 100), 0.2, 50, s > 0 ? near : scene); });       // sandy shore
  // the lake on top
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(900, 400), waterMat().clone()); lake.material.map = waterMat().map.clone(); lake.material.map.repeat.set(60, 28); lake.rotation.x = -Math.PI / 2; lake.position.set(0, N * H, -N * LC - 14 - 200 + 14); lake.receiveShadow = true; scene.add(lake);
  const lakeBed = box(W, 14 + floorY(N), 14, mat({ color: '#9C8E7A' }), 0, (floorY(N) - 14) / 2, -N * LC - 7, scene);
  // trees on the banks
  for (let k = 0; k < 40; k++) { const s = k % 2 ? 1 : -1, z = 30 - rnd(k * 3) * 120, i = Math.max(-1, Math.min(N, Math.floor(-z / LC))), t = tree(1.4 + rnd(k) * 0.8, '#3E8E3C');
    t.position.set(s * (W / 2 + WALL + 8 + rnd(k * 7) * 40), quay(z > 0 ? -1 : i), z); (s > 0 ? near : scene).add(t); }
  // water: one box per chamber (top surface + see-through sides for cutaways) + the approach channel
  const surfM = waterMat(), sideM = sideWaterMat();
  const mkWater = (z0, z1) => { const len = z0 - z1, m = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, 1, len), [sideM, sideM, surfM, sideM, sideM, sideM]); m.position.z = (z0 + z1) / 2; m.receiveShadow = true; scene.add(m); m.len = len; return m; };
  const waters = []; for (let i = 0; i < N; i++) waters.push(mkWater(-i * LC - 0.4, -(i + 1) * LC + 0.4));
  const appr = mkWater(40, 0.4); appr.scale.y = LK.FLOOR; appr.position.y = -LK.FLOOR / 2;
  const lv = [0, 2 * H, 3 * H];
  const levels = (arr) => { arr.forEach((y, i) => { lv[i] = y; const f = floorY(i), w = waters[i]; w.scale.y = Math.max(0.01, y - f); w.position.y = (y + f) / 2; }); };
  levels([0, 2 * H, 3 * H]);
  // gates
  const gates = []; for (let gI = 0; gI <= N; gI++) { const y0 = floorY(Math.max(0, gI - 1)), y1 = Math.min(gI + 1, N) * H + 1.0; const gt = gate(-gI * LC, y0, y1); scene.add(gt); gates.push(gt); }
  // control hut beside gate 1 (far side)
  const hut = new THREE.Group(); hut.position.set(-(W / 2 + WALL + 3.2), quay(1), -LC - 4); scene.add(hut);
  rbox(4.4, 3.0, 3.6, mat({ color: '#F4EFE4', roughness: 0.6 }), 0, 1.5, 0, hut, 0.12); rbox(5.0, 0.4, 4.2, mat({ color: '#2E8A8A' }), 0, 3.15, 0, hut, 0.1);
  const hutWin = new THREE.MeshStandardMaterial({ color: '#2B3A66', emissive: '#FFC46A', emissiveIntensity: night ? 1.6 : 0.15, roughness: 0.2 });
  rbox(2.8, 1.0, 0.1, hutWin, 0, 1.9, 1.82, hut, 0.04); rbox(0.1, 1.0, 2.0, hutWin, 2.22, 1.9, 0, hut, 0.04);
  rbox(0.9, 1.9, 0.1, mat({ color: '#D8343F' }), -1.4, 0.95, 1.82, hut, 0.03);
  // number boards on the walls (painted chamber numbers)
  for (let i = 0; i < N; i++) { const t = canvasTex('lkno' + i, 128, 128, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 128, 128); c.fillStyle = INK; c.font = '900 96px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), 64, 70); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), mat({ map: t })); p.position.set(-W / 2 + 0.02, quay(i) - 2.2, -i * LC - 6); p.rotation.y = Math.PI / 2; scene.add(p); }
  // culvert under the floors (shown in cutaways): from chamber 1 down into chamber 0
  const culv = new THREE.Group(); culv.visible = false; scene.add(culv);
  const cM = mat({ color: '#1E3A6A', emissive: '#10306A', emissiveIntensity: 0.6, roughness: 0.8 });
  const cy0 = floorY(0) - 1.6, cy1 = floorY(1) - 1.6;
  const pipe = (a, b, r = 1.0) => { const d = b.clone().sub(a), len = d.length(); const c = cyl(r, r, len, cM, 0, 0, 0, culv, 18); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.castShadow = false; return c; };
  const P = [new THREE.Vector3(0, cy1, -LC - 18), new THREE.Vector3(0, cy1, -LC - 3), new THREE.Vector3(0, cy0, -LC + 3), new THREE.Vector3(0, cy0, -6)];
  for (let k = 0; k < 3; k++) pipe(P[k], P[k + 1]);
  [-LC - 18, -LC - 12].forEach((z) => pipe(new THREE.Vector3(0, cy1, z), new THREE.Vector3(0, floorY(1) + 0.05, z), 0.55));
  const cl = new THREE.PointLight('#7FE8FF', 40, 40, 1.2); cl.position.set(8, floorY(0) + 2, -LC + 2); culv.add(cl);
  const ports = []; for (let z = -LC + 5; z <= -5; z += 4) { pipe(new THREE.Vector3(0, cy0, z), new THREE.Vector3(0, floorY(0) + 0.05, z), 0.45); ports.push(z); }
  // flow streaks along the path
  const streakM = new THREE.MeshBasicMaterial({ color: '#8CFFF0', transparent: true, opacity: 0.9 });
  const streaks = []; for (let k = 0; k < 26; k++) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.1, 4, 8), streakM); culv.add(s); streaks.push(s); }
  const jetM = new THREE.MeshBasicMaterial({ color: '#CFFFF8', transparent: true, opacity: 0.7, depthWrite: false });
  const jets = ports.map((z) => { const j = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1, 12, 1, true), jetM); j.position.set(0.6, 0, z); j.rotation.x = Math.PI; culv.add(j); return j; });
  const pathPt = (u) => { const segL = [], tot = [0]; for (let k = 0; k < 3; k++) { segL.push(P[k].distanceTo(P[k + 1])); tot.push(tot[k] + segL[k]); } let d = u * tot[3], k = 0; while (k < 2 && d > tot[k + 1]) k++; return P[k].clone().lerp(P[k + 1], (d - tot[k]) / segL[k]); };
  const flow = (t, on = 1) => { streaks.forEach((s, k) => { const u = ((k / streaks.length) + t * 0.35) % 1, p = pathPt(u), p2 = pathPt(Math.min(1, u + 0.01)); s.position.copy(p); s.position.x = 1.1; s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.sub(p).normalize()); s.visible = on > 0; });
    jets.forEach((j, k) => { const h = Math.max(0.01, (lv[0] - floorY(0)) * 0.9 * on * (0.8 + 0.2 * Math.sin(t * 9 + k))); j.scale.set(1 + 0.2 * Math.sin(t * 7 + k), h, 1); j.position.y = floorY(0) + h / 2; j.visible = on > 0.01; }); };
  const cutaway = (on) => { near.visible = !on; culv.visible = on; sideM.opacity = on ? 0.55 : 1; sideM.transparent = true; sideM.depthWrite = !on; };
  // ship + ducks
  const sh = ship(); scene.add(sh);
  const ducks = []; for (let k = 0; k < 9; k++) { const d = duck(0.8); d.visible = false; scene.add(d); ducks.push(d); }
  // night: floodlights along the walls, ship windows on
  const floods = [];
  if (night) {
    [[-1, -1, 10], [1, -1, 4], [-1, 0, -14], [1, 1, -46], [-1, 2, -76], [1, 3, -96]].forEach(([s, i, z]) => { const f = floodlight(9); f.position.set(s * (W / 2 + 1.8), quay(i), z); f.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; (s > 0 ? near : scene).add(f); floods.push(f); });
    sh.nightOn(1);
  }
  const surf = (t) => { surfM.map.offset.set(t * 0.01, t * 0.03); sea.material.map.offset.set(t * 0.004, -t * 0.02); lake.material.map.offset.set(t * 0.003, t * 0.006); };
  return { scene, sun, ship: sh, gates, levels, lv, cutaway, flow, ducks, surf, floods, hut, near, waters, appr, sea, lake, quay, floorY };
}
