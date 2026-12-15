// FARM / RODEO RING kit (quality pass): dirt ring with timber rail fence, grass outside, weathered barn, hay bales,
// water trough, trees, HDRI sky + IBL, low warm sun. Hero: a procedural 3D bull (PBR hide, horns, nose ring, eyes)
// with stand / walk / charge / paw gaits, head yaw/pitch, steam. Also: cloth cape (red or pink/gold capote) and dust.
import * as THREE from 'three';
import { cvs, tex, pbr, normalFrom, tree, box, cyl, noiseFill, R, INK } from './city.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, rough = 0.8, metal = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });

function dirt() {
  const c = cvs(512, 512, (x, w, h) => { x.fillStyle = '#B08A5E'; x.fillRect(0, 0, w, h);
    noiseFill(x, w, h, 9000, ['#9C7650', '#C29C6E', '#A88258', '#8E6A46', '#D0AE82'], 3, [1, 4]);
    for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(80,58,36,0.35)'; x.beginPath(); x.ellipse(R(i) * w, R(i + 500) * h, 4 + R(i + 9) * 10, 2 + R(i + 7) * 5, R(i + 3) * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(230,210,170,0.5)'; x.beginPath(); x.arc(R(i + 900) * w, R(i + 1300) * h, 1.5 + R(i + 77) * 3, 0, 7); x.fill(); } });
  return pbr(c, c, { rep: [10, 10], rough: 0.97, ns: 3 });
}
function grass() {
  const c = cvs(512, 512, (x, w, h) => { x.fillStyle = '#6E9A3E'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) { const g = 90 + Math.floor(R(i) * 70); x.strokeStyle = `rgb(${60 + Math.floor(R(i + 3) * 40)},${g + 40},${30 + Math.floor(R(i + 5) * 30)})`; x.lineWidth = 1.2; const px = R(i + 11) * w, py = R(i + 13) * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R(i + 17) - 0.5) * 4, py - 4 - R(i + 19) * 6); x.stroke(); } });
  return pbr(c, c, { rep: [24, 24], rough: 0.95, ns: 2 });
}
function wood(col = '#8A6440', seed = 1) {
  const c = cvs(256, 64, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(40,26,14,${0.15 + R(i + seed) * 0.25})`; x.lineWidth = 1 + R(i + seed + 3) * 2; x.beginPath(); const y = R(i + seed * 7) * h; x.moveTo(0, y); for (let s = 0; s <= 8; s++) x.lineTo(s * w / 8, y + Math.sin(s + i) * 2); x.stroke(); }
    for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(50,32,18,0.55)'; x.beginPath(); x.ellipse(R(i + seed + 40) * w, R(i + seed + 50) * h, 6, 3, 0, 0, 7); x.fill(); } });
  return pbr(c, c, { rep: [1, 1], rough: 0.86, ns: 2 });
}
function straw() {
  const c = cvs(256, 256, (x, w, h) => { x.fillStyle = '#D8B45A'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { x.strokeStyle = ['#E8CC7A', '#BF9640', '#F2DC94', '#A88232'][i % 4]; x.lineWidth = 1.3; const px = R(i) * w, py = R(i + 7) * h, a = (R(i + 9) - 0.5) * 0.8; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 14, py + Math.sin(a) * 14); x.stroke(); } });
  return pbr(c, c, { rep: [1, 1], rough: 0.95, ns: 3 });
}
function boards(col, trim) {
  const c = cvs(256, 256, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(0,0,0,${0.06 + R(i) * 0.08})`; x.fillRect(i * 32, 0, 32, h); x.fillStyle = 'rgba(30,20,10,0.45)'; x.fillRect(i * 32, 0, 2, h); }
    noiseFill(x, w, h, 1500, ['rgba(255,255,255,0.08)', 'rgba(0,0,0,0.1)'], 5, [1, 3]); if (trim) { x.fillStyle = trim; x.fillRect(0, 0, w, 10); x.fillRect(0, h - 10, w, 10); } });
  return pbr(c, c, { rep: [1, 1], rough: 0.85, ns: 2 });
}

// ── ring fence: posts + 3 rails, circle of radius r ──
function ringFence(scene, r = 12, gateAt = Math.PI * 0.5) {
  const g = new THREE.Group(); g.name = 'fence'; const n = 28, wm = wood('#8A6440', 3), pm = wood('#6E4E32', 9);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const p = cyl(0.1, 0.12, 1.75, pm, Math.cos(a) * r, 0.875, Math.sin(a) * r, g, 10); p.name = 'fence post'; p.castShadow = true; }
  for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; const p0 = V3(Math.cos(a0) * r, 0, Math.sin(a0) * r), p1 = V3(Math.cos(a1) * r, 0, Math.sin(a1) * r);
    const mid = p0.clone().add(p1).multiplyScalar(0.5), len = p0.distanceTo(p1);
    [0.45, 0.95, 1.45].forEach((y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(len + 0.1, 0.16, 0.07), wm); b.position.set(mid.x, y, mid.z); b.rotation.y = -Math.atan2(p1.z - p0.z, p1.x - p0.x); b.castShadow = b.receiveShadow = true; b.name = 'fence rail'; g.add(b); }); }
  scene.add(g); return g;
}
function roundBale(scene, x, z, ry = 0) { const m = straw(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.2, 28), [m, m, m]); b.rotation.set(0, ry, Math.PI / 2); b.position.set(x, 0.75, z); b.castShadow = b.receiveShadow = true; b.name = 'hay bale'; scene.add(b); return b; }
function squareBale(scene, x, y, z, ry = 0) { const b = box(1.1, 0.48, 0.55, straw(), x, y + 0.24, z, scene); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; b.name = 'hay bale';
  const tw = std('#6B4A2A', 0.9); [-0.3, 0.3].forEach((o) => { const s = box(0.03, 0.5, 0.57, tw, o, 0, 0, b); s.userData.noSolid = true; }); return b; }
function barn(scene, x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.name = 'barn'; scene.add(g);
  const wall = boards('#8A7B6A', '#5E5246'); box(10, 5, 8, wall, 0, 2.5, 0, g).name = 'barn';
  const roofM = std('#3F6B4A', 0.6, 0.3); const sh = new THREE.Shape(); sh.moveTo(-5.4, 0); sh.lineTo(0, 3.2); sh.lineTo(5.4, 0); sh.lineTo(-5.4, 0);
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 8.6, bevelEnabled: false }), [roofM, wall]); gable.position.set(0, 5, -4.3); gable.castShadow = true; gable.name = 'barn'; g.add(gable);
  const door = std('#5A3A26', 0.8); box(3.2, 3.6, 0.12, door, 0, 1.8, 4.02, g).name = 'barn';
  const xm = std('#EDE6D6', 0.7); [[0.7, 1], [-0.7, 1]].forEach(([r]) => { const b = box(4.6, 0.14, 0.05, xm, 0, 1.8, 4.1, g); b.rotation.z = r; b.userData.noSolid = true; });
  return g; }
function trough(scene, x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.name = 'water trough'; scene.add(g); const m = std('#8C959E', 0.35, 0.8);
  box(1.8, 0.55, 0.06, m, 0, 0.35, 0.3, g); box(1.8, 0.55, 0.06, m, 0, 0.35, -0.3, g); box(0.06, 0.55, 0.66, m, 0.9, 0.35, 0, g); box(0.06, 0.55, 0.66, m, -0.9, 0.35, 0, g); box(1.8, 0.05, 0.6, m, 0, 0.1, 0, g);
  const w = box(1.74, 0.02, 0.54, std('#4A7A8A', 0.05, 0.1, { transparent: true, opacity: 0.85 }), 0, 0.5, 0, g); w.userData.noSolid = true; return g; }

export function ring(E, { hdri = 'spruit_sunrise_1k', envI = 0.75, sunDir = [-0.6, 0.38, 0.5], R0 = 12 } = {}) {
  const scene = new THREE.Scene(); const H = E.hdr?.[hdri];
  if (H) { scene.background = H.bg; scene.backgroundBlurriness = 0.04; scene.environment = H.env; scene.environmentIntensity = envI; scene.backgroundRotation = new THREE.Euler(0, 2.2 + Math.PI, 0); scene.environmentRotation = new THREE.Euler(0, 2.2 + Math.PI, 0); }
  else scene.background = new THREE.Color('#9FD2FF');
  const sun = new THREE.DirectionalLight('#FFD39A', 3.3); const sd = V3(...sunDir).normalize(); sun.position.copy(sd.multiplyScalar(50)); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 140 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target); scene.add(new THREE.HemisphereLight('#D6E8FF', '#7A6446', 0.35));
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), grass()); gr.rotation.x = -Math.PI / 2; gr.position.y = -0.01; gr.receiveShadow = true; gr.name = 'ground'; scene.add(gr);
  const dm = new THREE.Mesh(new THREE.CircleGeometry(R0 + 0.6, 64), dirt()); dm.rotation.x = -Math.PI / 2; dm.position.y = 0.002; dm.receiveShadow = true; dm.name = 'ground'; scene.add(dm);
  ringFence(scene, R0);
  // outside: barn, hay stack (Rex's escape), round bales, trough, trees
  barn(scene, -6, -26, 0.25);
  const HAY = V3(-2.7, 0, -14.5); [[0, 0, 0], [1.12, 0, 0], [0.56, 0.48, 0], [0, 0, 0.58], [1.12, 0, 0.58], [0.56, 0.48, 0.58]].forEach(([dx, dy, dz], i) => squareBale(scene, HAY.x + dx, dy, HAY.z + dz, 0));
  roundBale(scene, -15, 6, 0.4); roundBale(scene, -16.4, 8.2, 1.1); roundBale(scene, 15.5, -7, 0.2); trough(scene, -9.2, -9.6, 0.9);
  [[-20, -16, 1.6], [22, -14, 1.8], [-24, 12, 1.5], [18, 18, 1.4], [8, -30, 2.0], [-28, -4, 1.7], [28, 4, 1.6]].forEach(([x, z, s], i) => tree(scene, s, i + 21).position.set(x, 0, z));
  // the waving flag on a fence post (movement test) — returned for animation
  const flag = clothPlane(1.6, 1.0, '#2E8B57'); const post = Math.PI; flag.position.set(Math.cos(post) * R0, 2.9, Math.sin(post) * R0); flag.rotation.y = -post + Math.PI / 2; scene.add(flag);
  cyl(0.03, 0.03, 1.5, std('#5A5048', 0.6, 0.4), Math.cos(post) * R0, 2.15, Math.sin(post) * R0, scene).userData.noSolid = true;
  return { scene, sun, R0, HAY, flag, flagPost: V3(Math.cos(post) * R0, 2.6, Math.sin(post) * R0), Y: 0 };
}

// ── cloth: subdivided plane, hung from its left edge, waves with .wave(t, amp, speed) ──
function clothTex(col, back) { return cvs(256, 192, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${R(i) > 0.5 ? '255,255,255' : '0,0,0'},0.05)`; x.fillRect(R(i + 3) * w, R(i + 5) * h, 2, 2); }
  x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); }); }
export function clothPlane(w, h, col, col2) {
  const geo = new THREE.PlaneGeometry(w, h, 18, 12); geo.translate(w / 2, -h / 2, 0); const base = geo.attributes.position.array.slice();
  const front = new THREE.MeshStandardMaterial({ map: tex(clothTex(col), [1, 1]), roughness: 0.75, side: col2 ? THREE.FrontSide : THREE.DoubleSide });
  const m = new THREE.Mesh(geo, front); m.castShadow = true; m.userData.noSolid = true; m.name = 'cape';
  if (col2) { const back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex(clothTex(col2), [1, 1]), roughness: 0.6, metalness: 0.25, side: THREE.BackSide })); back.userData.noSolid = true; m.add(back); }
  const g = new THREE.Group(); g.add(m); g.cloth = m;
  g.wave = (t, amp = 0.12, sp = 6, swing = 0) => { const p = geo.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const u = base[i] / w, v = -base[i + 1] / h; p[i] = base[i]; p[i + 1] = base[i + 1]; p[i + 2] = Math.sin(t * sp - u * 5 + v * 1.5) * amp * u + swing * u * u; } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); return g; };
  g.wave(0); return g;
}

// ── dust puffs (soft billboards) ──
export function dust(n = 18) { const c = cvs(128, 128, (x, w, h) => { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(214,186,140,0.9)'); gr.addColorStop(1, 'rgba(214,186,140,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  const t = tex(c); const g = new THREE.Group(); g.userData.noSolid = true; g.userData.noOcclude = true;
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 })); s.userData.noOcclude = true; g.add(s); }
  g.set = (p, k, t2, spread = 1) => { g.visible = k > 0; g.children.forEach((s, i) => { const a = R(i + 3) * 6.28, r = (0.2 + R(i + 7) * 0.9) * spread * (0.4 + k); s.position.set(p.x + Math.cos(a) * r, p.y + 0.15 + R(i + 9) * 0.5 * spread * k, p.z + Math.sin(a) * r); s.scale.setScalar((0.5 + R(i + 11) * 0.6) * spread * (0.6 + k)); s.material.opacity = 0.75 * Math.max(0, 1 - k) * (0.5 + 0.5 * R(i + 13)); }); };
  return g; }
export function steam(n = 8) { const c = cvs(64, 64, (x, w, h) => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  const t = tex(c); const g = new THREE.Group(); g.userData.noSolid = true; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.userData.noOcclude = true; g.add(s); }
  g.set = (p, dir, k, t2) => { g.visible = k > 0; g.children.forEach((s, i) => { const ph = ((t2 * 1.6 + i / n) % 1); s.position.copy(p).addScaledVector(dir, ph * 0.5).add(V3((R(i) - 0.5) * 0.08, ph * 0.12, 0)); s.scale.setScalar(0.06 + ph * 0.22); s.material.opacity = 0.7 * k * (1 - ph); }); };
  return g; }

// ── THE BULL ── local +z forward, feet at y 0. Body length ~2.6 m, shoulder ~1.5 m.
function hideTex() { const c = cvs(256, 256, (x, w, h) => { x.fillStyle = '#2A1810'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { x.strokeStyle = ['#20120A', '#3A2418', '#28160E', '#43291A'][i % 4]; x.lineWidth = 1; const px = R(i) * w, py = R(i + 3) * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 1.5, py + 4); x.stroke(); } }); return c; }
export function bull() {
  const g = new THREE.Group(); g.name = 'bull'; const hc = hideTex();
  const hide = new THREE.MeshPhysicalMaterial({ map: tex(hc, [2, 2]), normalMap: tex(normalFrom(hc, 2.5), [2, 2], false), roughness: 0.6, sheen: 0.35, sheenColor: new THREE.Color('#7A5638'), sheenRoughness: 0.45 });
  const dark = std('#1E120C', 0.7), muzzleM = std('#3E2C26', 0.5), horn = new THREE.MeshPhysicalMaterial({ color: '#EDE3C8', roughness: 0.35, clearcoat: 0.5 }), hornTip = std('#2A2018', 0.4);
  const S = (r, sx, sy, sz, m, x, y, z, p = g) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), m); s.scale.set(sx, sy, sz); s.position.set(x, y, z); s.castShadow = s.receiveShadow = true; s.name = 'bull'; p.add(s); return s; };
  const body = new THREE.Group(); g.add(body);
  S(0.62, 0.95, 0.92, 1.85, hide, 0, 1.12, -0.05, body);          // barrel
  S(0.6, 1.0, 1.02, 1.05, hide, 0, 1.28, 0.42, body);               // shoulders / hump
  S(0.55, 0.95, 0.9, 0.95, hide, 0, 1.12, -0.6, body);           // hindquarters
  S(0.42, 0.9, 1.0, 0.7, hide, 0, 0.82, 0.75, body);              // dewlap / chest
  // head group (pivot at neck)
  const head = new THREE.Group(); head.position.set(0, 1.28, 0.95); body.add(head); g.head = head;
  S(0.36, 0.95, 0.95, 1.1, hide, 0, 0.0, 0.18, head);              // neck/poll
  S(0.3, 0.9, 1.0, 1.35, hide, 0, -0.12, 0.48, head);             // face
  S(0.22, 1.05, 0.78, 0.95, muzzleM, 0, -0.29, 0.78, head);           // muzzle
  [-0.08, 0.08].forEach((x) => S(0.035, 1, 0.8, 0.6, dark, x, -0.3, 0.99, head));    // nostrils
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 10, 28), new THREE.MeshStandardMaterial({ color: '#E0B84A', metalness: 1, roughness: 0.25 })); ring.position.set(0, -0.4, 0.97); ring.name = 'bull'; head.add(ring);
  g.eyes = [];
  [-1, 1].forEach((sd) => {
    const eye = S(0.075, 1, 1, 0.9, new THREE.MeshPhysicalMaterial({ color: '#F4EEE6', roughness: 0.08, clearcoat: 1 }), sd * 0.24, 0.02, 0.48, head);
    const iris = S(0.05, 1, 1, 0.5, new THREE.MeshPhysicalMaterial({ color: '#120A06', roughness: 0.05, clearcoat: 1 }), sd * 0.29, 0.02, 0.52, head); g.eyes.push(eye);
    const brow = S(0.065, 1.4, 0.4, 0.8, hide, sd * 0.25, 0.085, 0.47, head); brow.rotation.z = sd * -0.4;
    S(0.12, 1.4, 0.4, 0.8, hide, sd * 0.38, 0.12, 0.2, head).rotation.z = sd * 0.3;                         // ear
    const curve = new THREE.CatmullRomCurve3([V3(sd * 0.22, 0.2, 0.18), V3(sd * 0.5, 0.26, 0.2), V3(sd * 0.68, 0.46, 0.3), V3(sd * 0.7, 0.66, 0.42)]);
    const hn = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.055, 12), horn); hn.castShadow = true; hn.name = 'bull'; head.add(hn);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 12), hornTip); tip.position.set(sd * 0.705, 0.72, 0.45); tip.rotation.x = 0.5; tip.rotation.z = -sd * 0.08; tip.name = 'bull'; head.add(tip);
  });
  // legs: pivot at top, upper + lower + hoof
  g.legs = [];
  [[-0.32, 0.62, 0.7], [0.32, 0.62, 0.7], [-0.32, -0.72, 0.72], [0.32, -0.72, 0.72]].forEach(([x, z, top], i) => {
    const L = new THREE.Group(); L.position.set(x, top, z); body.add(L);
    const up = cyl(0.2, 0.13, 0.46, hide, 0, -0.18, 0, L, 16); up.name = 'bull'; S(0.2, 1, 1.1, 1, hide, 0, 0.02, 0, L);
    const knee = new THREE.Group(); knee.position.set(0, -0.38, 0); L.add(knee);
    cyl(0.11, 0.09, 0.28, hide, 0, -0.14, 0, knee, 14).name = 'bull'; S(0.11, 1, 0.9, 1, hide, 0, 0, 0, knee);
    cyl(0.11, 0.13, 0.09, dark, 0, -0.3, 0.01, knee, 14).name = 'bull';
    L.knee = knee; L.front = z > 0; L.idx = i; g.legs.push(L);
  });
  // tail
  const tailP = new THREE.Group(); tailP.position.set(0, 1.42, -1.2); body.add(tailP); g.tail = tailP;
  const tc = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0, -0.2, -0.12), V3(0, -0.6, -0.14), V3(0, -0.95, -0.1)]);
  const tl = new THREE.Mesh(new THREE.TubeGeometry(tc, 16, 0.03, 8), hide); tl.name = 'bull'; tailP.add(tl); S(0.08, 0.8, 1.6, 0.8, dark, 0, -1.02, -0.1, tailP);
  g.body = body;
  // st: { gait: 'stand'|'walk'|'charge'|'paw', phase, yaw (head), pitch (head, + = down), tail }
  g.set = (st = {}) => { const ph = st.phase || 0, gait = st.gait || 'stand';
    let bob = 0, pitchB = 0;
    g.legs.forEach((L) => { let a = 0, k = 0; const off = (L.front ? 0 : Math.PI) + (L.idx % 2 ? Math.PI : 0);
      if (gait === 'walk') { a = Math.sin(ph + off) * 0.38; k = Math.max(0, -Math.cos(ph + off)) * 0.6; }
      else if (gait === 'charge') { const o2 = (L.front ? 0 : 2.4) + (L.idx % 2 ? 0.5 : 0); a = Math.sin(ph + o2) * 0.75; k = Math.max(0, -Math.cos(ph + o2)) * 1.0; }
      else if (gait === 'paw' && L.idx === 0) { const c = Math.max(0, Math.sin(ph)); a = -c * 0.6; k = c * 1.1; }
      L.rotation.x = a; L.knee.rotation.x = L.front ? k : -k * 0.6; });
    if (gait === 'walk') bob = Math.abs(Math.sin(ph)) * 0.03;
    if (gait === 'charge') { bob = Math.abs(Math.sin(ph)) * 0.09; pitchB = Math.sin(ph) * 0.05; }
    body.position.y = bob; body.rotation.x = pitchB;
    head.rotation.set(st.pitch ?? (gait === 'charge' ? 0.42 : 0.15), st.yaw || 0, 0);
    g.tail.rotation.x = 0.15 + Math.sin((st.t || 0) * 3) * 0.12 + (gait === 'charge' ? -0.9 : 0); g.tail.rotation.z = Math.sin((st.t || 0) * 2.3) * 0.25;
    return g; };
  // nostril world position + forward (for steam)
  g.nose = (out = V3()) => { out.set(0, -0.3, 1.0); head.updateWorldMatrix(true, false); return out.applyMatrix4(head.matrixWorld); };
  g.fwd = () => { const d = V3(0, -0.4, 1).normalize(); return d.transformDirection(head.matrixWorld); };
  g.set();
  return g;
}

// 2D hand props
export function apple2D(g, x, y, { s = 1, bite = 0 } = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#D8343F';
  g.beginPath(); g.moveTo(0, -18); g.bezierCurveTo(30, -36, 44, 6, 22, 30); g.bezierCurveTo(12, 40, -12, 40, -22, 30); g.bezierCurveTo(-44, 6, -30, -36, 0, -18); g.closePath(); g.fill(); g.stroke();
  if (bite) { g.fillStyle = '#F4EBD0'; g.beginPath(); g.arc(30, 2, 14, Math.PI * 0.55, Math.PI * 1.45); g.fill(); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-14, -6, 5, 10, -0.4, 0, 7); g.fill();
  g.strokeStyle = '#5A3A22'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -18); g.lineTo(3, -32); g.stroke();
  g.fillStyle = '#4E9A3E'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(14, -30, 11, 5, -0.4, 0, 7); g.fill(); g.stroke(); g.restore(); }
