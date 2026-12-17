// GOLDFISH kit (Damon Animations, 17 Dec 2026, quality pass):
//   goldfish(s)          a cartoon 3D goldfish (body length = s metres, nose along +x): glossy scaled body, big eyes with
//                        pupils + lids, flowing tail, fins.  .swim(t, amp, speed)  .eyes(dx, dy)  .lid(k)  .face(yaw)
//   bowl(r)              a glass fish bowl with water, gravel, plants (centre of the base at the group origin)
//   bedroom(E)           Rex's bedroom: lilac walls, plank floor, window, bed, rug, posters, tall chest of drawers with the
//                        bowl (BOWL), a tear-off calendar (CAL), the door on the front wall (DOOR)
//   lab(E)               a bright fish lab: tiled walls, bench, big tank with 3 goldfish, lever + feeder with a status light,
//                        wall clock with moving hands, speaker, tiny maze, MEMORY LAB sign
//   tag(text, bg, fg)    a camera-facing pill label sprite;  stamp(text) a red rubber-stamp sprite;  rings() sound rings
//   pellets(n)           .set(origin, k) food pellets falling and sinking;  bubbles(n, box) rising bubbles
import * as THREE from 'three';
import { cvs, tex, pbr, box, cyl, noiseFill, R } from './city.js';
import { calendar } from './fx.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, rough = 0.8, metal = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });
const FONT = (w, s) => `${w} ${s}px Inter, sans-serif`;
const ns = (o) => { o.userData.noSolid = true; return o; };

// ── goldfish ──
let _scaleTex = null;
function fishSkin() {
  if (_scaleTex) return _scaleTex;
  const c = cvs(512, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#E85A12'); g.addColorStop(0.45, '#FF8A1E'); g.addColorStop(0.75, '#FFB347'); g.addColorStop(1, '#FFE2A8');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 9; r++) for (let k = 0; k < 18; k++) { const cx = k * 30 + (r % 2) * 15, cy = 20 + r * 26; x.strokeStyle = 'rgba(255,236,190,0.22)'; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, 16, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
  });
  return (_scaleTex = tex(c));
}
function finShape(kind) {
  const s = new THREE.Shape();
  if (kind === 'tail') { s.moveTo(0, 0); s.bezierCurveTo(-0.18, 0.12, -0.42, 0.36, -0.52, 0.34); s.bezierCurveTo(-0.44, 0.16, -0.36, 0.04, -0.4, 0); s.bezierCurveTo(-0.36, -0.04, -0.44, -0.16, -0.52, -0.34); s.bezierCurveTo(-0.42, -0.36, -0.18, -0.12, 0, 0); }
  else if (kind === 'dorsal') { s.moveTo(0.18, 0); s.bezierCurveTo(0.1, 0.16, -0.05, 0.22, -0.2, 0.2); s.bezierCurveTo(-0.16, 0.1, -0.18, 0.02, -0.24, 0); s.lineTo(0.18, 0); }
  else { s.moveTo(0, 0); s.bezierCurveTo(-0.06, 0.06, -0.18, 0.07, -0.2, 0.02); s.bezierCurveTo(-0.18, -0.04, -0.08, -0.05, 0, 0); }
  return new THREE.ShapeGeometry(s, 16);
}
let _finTex = null;
function finTex() { if (_finTex) return _finTex; const c = cvs(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0.0)'); g.addColorStop(1, 'rgba(255,255,255,0.0)'); x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { x.strokeStyle = 'rgba(200,90,20,0.35)'; x.lineWidth = 6; x.beginPath(); x.moveTo(w, h / 2); x.lineTo(0, i * h / 13); x.stroke(); } }); return (_finTex = tex(c)); }

export function goldfish(s = 0.12, { col = '#FF8A1E' } = {}) {
  const root = new THREE.Group(); root.name = 'goldfish'; const g = new THREE.Group(); g.scale.setScalar(s); root.add(g);
  const skin = new THREE.MeshPhysicalMaterial({ map: fishSkin(), color: '#FFFFFF', roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.15, sheen: 0.4, sheenColor: new THREE.Color('#FFD080') });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 28), skin); body.scale.set(1, 0.66, 0.46); body.castShadow = true; g.add(body);
  // fix sphere UV orientation: we want the gradient top->belly; rotate a second time around the long axis
  const finM = new THREE.MeshPhysicalMaterial({ color: '#FF9A3A', map: finTex(), transparent: true, opacity: 0.88, roughness: 0.3, side: THREE.DoubleSide, sheen: 0.5, sheenColor: new THREE.Color('#FFE0A0') });
  const tailP = new THREE.Group(); tailP.position.set(-0.46, 0, 0); g.add(tailP); const tail = new THREE.Mesh(finShape('tail'), finM); tail.scale.set(1.3, 1.25, 1); tailP.add(tail);
  const dors = new THREE.Mesh(finShape('dorsal'), finM); dors.position.set(-0.02, 0.3, 0); g.add(dors);
  const anal = new THREE.Mesh(finShape('dorsal'), finM); anal.scale.set(0.6, -0.6, 1); anal.position.set(-0.22, -0.28, 0); g.add(anal);
  const pecs = [-1, 1].map((sd) => { const p = new THREE.Group(); p.position.set(0.12, -0.12, sd * 0.2); g.add(p); const f = new THREE.Mesh(finShape('pec'), finM); f.scale.setScalar(1.2); f.rotation.x = sd * 0.5; p.add(f); return p; });
  // eyes
  const white = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.15, clearcoat: 1 }), black = new THREE.MeshPhysicalMaterial({ color: '#111018', roughness: 0.1, clearcoat: 1 });
  const lidM = new THREE.MeshPhysicalMaterial({ color: '#F07A1A', roughness: 0.35, clearcoat: 0.6 });
  const eyes = [-1, 1].map((sd) => { const e = new THREE.Group(); e.position.set(0.29, 0.1, sd * 0.15); g.add(e);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.14, 28, 20), white); e.add(ball);
    const pupil = new THREE.Group(); e.add(pupil); const pm = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16), black); pm.position.set(0, 0, sd * 0.085); pupil.add(pm);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF' })); hl.position.set(0.03, 0.04, sd * 0.155); pupil.add(hl);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.148, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), lidM); e.add(lid); lid.rotation.x = sd * -1.4; lid.userData.sd = sd;
    return { e, pupil, lid, sd }; });
  // mouth: a little dark "o"
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.018, 10, 20), new THREE.MeshStandardMaterial({ color: '#7A2A10', roughness: 0.5 })); mouth.position.set(0.485, -0.05, 0); mouth.rotation.y = Math.PI / 2; mouth.scale.set(1, 0.75, 1); g.add(mouth);
  root.traverse((o) => { if (o.isMesh) { o.name = 'goldfish'; o.castShadow = true; } });
  let yaw = 0;
  root.swim = (t, amp = 1, speed = 1) => { const w = Math.sin(t * 9 * speed) * amp; tailP.rotation.y = w * 0.45; g.rotation.y = -w * 0.06; dors.rotation.x = w * 0.08;
    pecs.forEach((p, i) => (p.rotation.y = Math.sin(t * 6 + i * Math.PI) * 0.5 + 0.3)); g.position.y = Math.sin(t * 2.1) * 0.03; return root; };
  root.eyes = (fwd = 0, up = 0) => { eyes.forEach(({ pupil, sd }) => { pupil.rotation.set(-sd * up * 0.5, sd * (0.8 + fwd * 0.45), 0); }); return root; };   // fwd -1..1 (toward the nose), up -1..1
  root.lid = (k = 0) => { eyes.forEach(({ lid, sd }) => (lid.rotation.x = sd * (-1.4 + k * 0.95))); return root; };   // k 0 open .. 1 half-closed glare
  root.face = (a) => { yaw = a; root.rotation.y = a; return root; };   // a = 0: nose along +x
  root.aim = (from, to) => { root.rotation.y = Math.atan2(-(to.z - from.z), to.x - from.x); return root; };
  root.lid(0); root.eyes(0, 0); return root;
}

// ── fish bowl ──
export function bowl(r = 0.26) {
  const g = new THREE.Group(); g.name = 'bowl';
  const pts = []; for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + i / 24 * (Math.PI * 0.78); pts.push(new THREE.Vector2(Math.cos(a) * r, r + Math.sin(a) * r)); }
  const top = pts[pts.length - 1]; pts.push(new THREE.Vector2(top.x + 0.02, top.y + 0.01));
  pts[0] = new THREE.Vector2(r * 0.5, 0.0); pts.unshift(new THREE.Vector2(0, 0));
  const glass = new THREE.MeshPhysicalMaterial({ color: '#EAF7FF', roughness: 0.04, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.8 });
  const gl = ns(new THREE.Mesh(new THREE.LatheGeometry(pts, 64), glass)); gl.name = 'bowl glass'; gl.renderOrder = 5; g.add(gl);
  const rim = ns(new THREE.Mesh(new THREE.TorusGeometry(top.x + 0.012, 0.008, 8, 64), new THREE.MeshPhysicalMaterial({ color: '#DFF3FF', roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false }))); rim.rotation.x = Math.PI / 2; rim.position.y = top.y + 0.005; g.add(rim);
  const wl = r * 1.45, wpts = pts.filter((p) => p.y <= wl).map((p) => new THREE.Vector2(Math.max(0, p.x - 0.006), p.y)); const wa = Math.asin((wl - r) / r); wpts.push(new THREE.Vector2(Math.cos(wa) * r - 0.006, wl));
  const water = ns(new THREE.Mesh(new THREE.LatheGeometry(wpts, 64), new THREE.MeshPhysicalMaterial({ color: '#7CCBF0', roughness: 0.1, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.BackSide }))); water.renderOrder = 4; g.add(water);
  const surf = ns(new THREE.Mesh(new THREE.CircleGeometry(Math.cos(wa) * r - 0.006, 64), new THREE.MeshPhysicalMaterial({ color: '#BFEAFF', roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }))); surf.rotation.x = -Math.PI / 2; surf.position.y = wl; surf.renderOrder = 4; g.add(surf);
  // gravel
  const n = 260, gm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.014, 1), std('#FFFFFF', 0.6), n), m4 = new THREE.Matrix4(), cols = ['#F2A0B8', '#8FD3E8', '#F6E27A', '#B6E39A', '#FFFFFF', '#C9B0F0'];
  for (let i = 0; i < n; i++) { const a = R(i * 3.1) * Math.PI * 2, d = Math.sqrt(R(i * 7.7)) * r * 0.62, y = 0.012 + R(i * 1.3) * 0.02 + (0.62 * r - d) * 0.12; m4.compose(V3(Math.cos(a) * d, y, Math.sin(a) * d), new THREE.Quaternion().setFromEuler(new THREE.Euler(R(i), R(i * 2), 0)), V3(1, 0.8, 1).multiplyScalar(0.8 + R(i * 5) * 0.6)); gm.setMatrixAt(i, m4); gm.setColorAt(i, new THREE.Color(cols[i % cols.length])); }
  gm.userData.noSolid = true; g.add(gm);
  // plants: wavy green ribbons
  const plants = [];
  [[-0.15, -0.12, 0.13], [0.14, -0.13, 0.11], [-0.05, -0.17, 0.12]].forEach(([x, z, h], i) => { const curve = new THREE.CatmullRomCurve3([V3(x, 0.02, z), V3(x + 0.02, h * 0.4, z), V3(x - 0.02, h * 0.75, z), V3(x + 0.01, h, z)]);
    const m = ns(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.012, 6), std('#3FAE5A', 0.6))); g.add(m); plants.push(m);
    const m2 = ns(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(x, 0.02, z), V3(x - 0.03, h * 0.35, z + 0.01), V3(x - 0.05, h * 0.65, z)]), 12, 0.01, 6), std('#5CC46E', 0.6))); g.add(m2); });
  g.R = r; g.WL = wl; g.water = water; return g;
}

// ── texture helpers for sets ──
function plaster(col, rep = [3, 3]) { const c = cvs(512, 512, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 6000, ['rgba(255,255,255,0.05)', 'rgba(0,0,0,0.05)'], 3, [1, 3]); }); return pbr(c, c, { rep, rough: 0.92, ns: 1 }); }
function planks(col = '#A87449') { const c = cvs(512, 512, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) { const y = r * 64, off = (r % 2) * 128; x.fillStyle = `rgba(${r % 3 ? 0 : 255},${r % 3 ? 0 : 255},0,0.05)`; x.fillRect(0, y, w, 64); x.fillStyle = 'rgba(40,24,12,0.5)'; x.fillRect(0, y, w, 4); for (let s = -1; s < 3; s++) x.fillRect(off + s * 256, y, 4, 64);
    for (let i = 0; i < 26; i++) { x.strokeStyle = 'rgba(60,36,18,0.18)'; x.lineWidth = 2; x.beginPath(); const yy = y + 6 + R(r * 40 + i) * 54; x.moveTo(0, yy); x.bezierCurveTo(w * 0.3, yy + 3, w * 0.6, yy - 3, w, yy + 1); x.stroke(); } } });
  return pbr(c, c, { rep: [3, 3], rough: 0.55, ns: 2 }); }
function tiles(col = '#F4F7F8') { const c = cvs(512, 512, (x, w, h) => { x.fillStyle = '#C9D2D6'; x.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const v = R(r * 4 + k) * 8; x.fillStyle = `rgb(${244 - v},${247 - v},${248 - v})`; x.fillRect(k * 128 + 5, r * 128 + 5, 118, 118); } });
  const hgt = cvs(512, 512, (x, w, h) => { x.fillStyle = '#303030'; x.fillRect(0, 0, w, h); x.fillStyle = '#D0D0D0'; for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) x.fillRect(k * 128 + 6, r * 128 + 6, 116, 116); });
  return pbr(c, hgt, { rep: [4, 2], rough: 0.3, ns: 3 }); }
function poster(draw, w = 384, h = 512) { const c = cvs(w, h, draw); return new THREE.MeshStandardMaterial({ map: tex(c), roughness: 0.7 }); }

// ── Rex's bedroom ──
export function bedroom(E) {
  const scene = new THREE.Scene(); const H = E.hdr?.['spruit_sunrise_1k'];
  scene.background = new THREE.Color('#CFE8F5'); if (H) { scene.environment = H.env; scene.environmentIntensity = 0.5; }
  const key = new THREE.DirectionalLight('#FFE6C2', 2.3); key.position.set(-2.5, 4.5, -1); key.target.position.set(0, 1, -1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; scene.add(key, key.target);
  const fill = new THREE.DirectionalLight('#DDE8FF', 0.9); fill.position.set(2, 2.5, 4); scene.add(fill);
  scene.add(new THREE.HemisphereLight('#FFF6EA', '#7A5E48', 0.75));
  const floor = ns(new THREE.Mesh(new THREE.PlaneGeometry(7, 7), planks())); floor.rotation.x = -Math.PI / 2; floor.position.z = 0.5; floor.receiveShadow = true; floor.name = 'ground'; scene.add(floor);
  const wallM = plaster('#B9A7DC'), wallM2 = plaster('#B9A7DC', [3, 3]);
  const back = box(7, 2.9, 0.2, wallM, 0, 1.45, -2.6, scene); back.name = 'wall'; back.receiveShadow = true;
  const front = box(7, 2.9, 0.2, wallM2, 0, 1.45, 3.6, scene); front.name = 'wall'; front.receiveShadow = true;
  box(0.2, 2.9, 6.4, wallM, -3.2, 1.45, 0.5, scene).name = 'wall'; box(0.2, 2.9, 6.4, wallM, 3.2, 1.45, 0.5, scene).name = 'wall';
  ns(box(7, 0.1, 7, std('#F4F0F8', 0.9, 0, { emissive: '#F4F0F8', emissiveIntensity: 0.55 }), 0, 2.95, 0.5, scene));
  const trim = std('#FBF6EC', 0.5); [[0, 0.06, -2.48, 6.4, 0.12, 0.05], [0, 0.06, 3.48, 6.4, 0.12, 0.05]].forEach(([x, y, z, w, h, d]) => ns(box(w, h, d, trim, x, y, z, scene)));
  // window on the back wall (left), bright day
  const win = ns(box(1.2, 1.15, 0.04, new THREE.MeshBasicMaterial({ color: '#D8F2FF' }), -1.7, 1.75, -2.48, scene));
  [[0, 0.6, 1.3, 0.08], [0, -0.6, 1.3, 0.08], [-0.63, 0, 0.08, 1.28], [0.63, 0, 0.08, 1.28], [0, 0, 0.05, 1.15], [0, 0, 1.2, 0.05]].forEach(([dx, dy, w, h]) => ns(box(w, h, 0.07, trim, -1.7 + dx, 1.75 + dy, -2.45, scene)));
  const curtain = std('#F2C230', 0.9); [-1, 1].forEach((s) => ns(box(0.32, 1.5, 0.05, curtain, -1.7 + s * 0.82, 1.68, -2.42, scene)));
  // posters (bright, chunky shapes, no thin lines)
  const rocket = poster((x, w, h) => { x.fillStyle = '#1E2B5C'; x.fillRect(0, 0, w, h); x.fillStyle = '#F6E27A'; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(R(i) * w, R(i * 3) * h, 5 + R(i * 7) * 5, 0, 7); x.fill(); }
    x.fillStyle = '#E8473A'; x.beginPath(); x.moveTo(w / 2, 80); x.lineTo(w / 2 + 60, 220); x.lineTo(w / 2 + 60, 360); x.lineTo(w / 2 - 60, 360); x.lineTo(w / 2 - 60, 220); x.closePath(); x.fill(); x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(w / 2, 250, 30, 0, 7); x.fill(); x.fillStyle = '#FFA33A'; x.beginPath(); x.moveTo(w / 2 - 40, 370); x.lineTo(w / 2, 460); x.lineTo(w / 2 + 40, 370); x.fill(); });
  const p1 = ns(new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), rocket)); p1.position.set(1.65, 1.75, -2.49); scene.add(p1);
  const ball = poster((x, w, h) => { x.fillStyle = '#2E8A6A'; x.fillRect(0, 0, w, h); x.fillStyle = '#FF8A1E'; x.beginPath(); x.arc(w / 2, h / 2, 130, 0, 7); x.fill(); x.strokeStyle = '#1A1A1A'; x.lineWidth = 12; x.beginPath(); x.arc(w / 2, h / 2, 130, 0, 7); x.moveTo(w / 2 - 130, h / 2); x.lineTo(w / 2 + 130, h / 2); x.moveTo(w / 2, h / 2 - 130); x.lineTo(w / 2, h / 2 + 130); x.stroke(); });
  const p2 = ns(new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), ball)); p2.position.set(-3.09, 1.7, 1.2); p2.rotation.y = Math.PI / 2; scene.add(p2);
  const p3 = ns(new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), poster((x, w, h) => { x.fillStyle = '#F2C230'; x.fillRect(0, 0, w, h); x.fillStyle = '#3C6FB6'; x.font = FONT(900, 90); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('REX', w / 2, h / 2 - 20); x.fillStyle = '#E8473A'; x.fillRect(60, h - 110, w - 120, 22); }, 512, 384))); p3.position.set(-0.6, 1.95, 3.49); p3.rotation.y = Math.PI; scene.add(p3);
  // tall chest of drawers with the bowl
  const wood = std('#C98A55', 0.55), dk = std('#8C5A32', 0.5), knob = std('#F2E6CF', 0.3, 0.2);
  const chest = new THREE.Group(); chest.position.set(0, 0, -2.18); chest.name = 'chest of drawers'; scene.add(chest);
  box(1.1, 1.12, 0.5, wood, 0, 0.56, 0, chest).name = 'chest of drawers'; box(1.16, 0.05, 0.56, dk, 0, 1.145, 0, chest).name = 'chest of drawers';
  [0.25, 0.6, 0.93].forEach((y) => { ns(box(1.0, 0.28, 0.02, std('#D99A64', 0.5), 0, y, 0.255, chest)); [-0.25, 0.25].forEach((x) => ns(cyl(0.03, 0.03, 0.04, knob, x, y, 0.27, chest)).rotation.x = Math.PI / 2); });
  const BOWLP = V3(0, 1.17, -2.15); const B = bowl(0.3); B.position.copy(BOWLP); scene.add(B);
  // little lamp + books on the chest
  // calendar on the back wall right of the chest
  const CAL = calendar(); CAL.position.set(0.0, 2.36, -2.48); CAL.scale.setScalar(0.72); CAL.traverse((o) => { if (o.isMesh) { o.userData.noSolid = true; o.name = 'calendar'; } }); scene.add(CAL);
  // bed along the left wall
  const bed = new THREE.Group(); bed.position.set(-2.25, 0, 0.9); bed.name = 'bed'; scene.add(bed);
  box(1.0, 0.32, 2.0, dk, 0, 0.2, 0, bed).name = 'bed'; box(1.0, 0.9, 0.08, dk, 0, 0.45, -1.0, bed).name = 'bed';
  const quilt = std('#3C8FD6', 0.9); box(0.98, 0.16, 1.45, quilt, 0, 0.44, 0.25, bed).name = 'bed'; box(0.98, 0.12, 0.5, std('#FFFFFF', 0.95), 0, 0.42, -0.7, bed).name = 'bed';
  ns(box(0.6, 0.12, 0.3, std('#F4EFE4', 0.95), 0, 0.55, -0.72, bed));
  // round rug
  const rug = ns(new THREE.Mesh(new THREE.CircleGeometry(0.95, 48), new THREE.MeshStandardMaterial({ map: tex(cvs(256, 256, (x, w, h) => { [['#F2C230', 128], ['#E8473A', 104], ['#F4EFE4', 80], ['#2E8A6A', 56]].forEach(([c, r]) => { x.fillStyle = c; x.beginPath(); x.arc(128, 128, r, 0, 7); x.fill(); }); })), roughness: 0.95 })));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.006, 0.6); rug.receiveShadow = true; scene.add(rug);
  // door on the front wall (right side), open: a dark hall behind
  const DOOR = V3(1.5, 0, 3.5);
  ns(box(0.95, 2.1, 0.02, std('#F1E2C6', 0.9, 0, { emissive: '#F1E2C6', emissiveIntensity: 0.45 }), DOOR.x, 1.05, 3.385, scene));   // the lit hallway seen through the doorway
  [[-0.52, 1.07, 0.1, 2.15], [0.52, 1.07, 0.1, 2.15], [0, 2.17, 1.14, 0.1]].forEach(([dx, y, w, h]) => ns(box(w, h, 0.06, trim, DOOR.x + dx, y, 3.37, scene)));
  const leaf = ns(box(0.9, 2.05, 0.05, std('#FBF6EC', 0.6), DOOR.x - 0.45 - 0.0, 1.03, 3.0, scene)); leaf.geometry.translate(0, 0, 0); leaf.position.set(DOOR.x - 0.9, 1.03, 3.05); leaf.rotation.y = 1.25;
  // toy box + ball on the floor (foreground dressing)
  box(0.6, 0.4, 0.4, std('#E8473A', 0.7), 2.5, 0.2, 1.8, scene).name = 'toy box';
  const bb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), std('#F2C230', 0.5)); bb.position.set(2.1, 0.12, 2.3); bb.name = 'ball'; scene.add(bb);
  return { scene, bowl: B, BOWLP, CAL, DOOR, chest };
}

// ── clock face ──
function clockTex() { const c = cvs(512, 512, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.lineWidth = 26; x.strokeStyle = '#2B2B33'; x.beginPath(); x.arc(256, 256, 236, 0, 7); x.stroke();
  x.fillStyle = '#2B2B33'; x.font = FONT(900, 64); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; x.fillText(String(i), 256 + Math.sin(a) * 170, 256 - Math.cos(a) * 170); } }); return tex(c); }

// ── lab ──
export function lab(E) {
  const scene = new THREE.Scene(); const H = E.hdr?.['venice_sunset_1k'];
  scene.background = new THREE.Color('#E6F2F6'); if (H) { scene.environment = H.env; scene.environmentIntensity = 0.55; }
  const key = new THREE.DirectionalLight('#FFF1DC', 2.2); key.position.set(2.5, 4.5, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; scene.add(key);
  const fill = new THREE.DirectionalLight('#D6E6FF', 0.8); fill.position.set(-3, 2.5, 2); scene.add(fill); scene.add(new THREE.HemisphereLight('#FFFFFF', '#8A8F96', 0.8));
  const floor = ns(new THREE.Mesh(new THREE.PlaneGeometry(9, 8), pbr(cvs(256, 256, (x, w, h) => { x.fillStyle = '#9FB3BC'; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 3000, ['rgba(255,255,255,0.08)', 'rgba(0,0,0,0.06)'], 5, [1, 3]); }), null, { rep: [4, 4], rough: 0.4 })));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.name = 'ground'; scene.add(floor);
  const tm = tiles(); const back = box(9, 3.2, 0.2, tm, 0, 1.6, -2.6, scene); back.name = 'wall'; back.receiveShadow = true; box(0.2, 3.2, 6, tm, -4.0, 1.6, 0.4, scene).name = 'wall';
  // bench
  const benchM = std('#2E4E5C', 0.45), topM = std('#EEF1F2', 0.35);
  const bench = new THREE.Group(); bench.position.set(0, 0, -1.9); bench.name = 'bench'; scene.add(bench);
  box(3.4, 0.06, 0.9, topM, 0, 0.9, 0, bench).name = 'bench'; box(3.3, 0.84, 0.8, benchM, 0, 0.43, -0.02, bench).name = 'bench';
  [-1.1, 0, 1.1].forEach((x) => ns(box(1.0, 0.7, 0.02, std('#3A6070', 0.4), x, 0.47, 0.39, bench)));
  // tank
  const TANK = V3(0, 0.93, -1.9), TW = 1.3, TH = 0.62, TD = 0.5;
  const glass = new THREE.MeshPhysicalMaterial({ color: '#EAF7FF', roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });
  const tank = new THREE.Group(); tank.position.copy(TANK); tank.name = 'tank'; scene.add(tank);
  const gb = ns(new THREE.Mesh(new THREE.BoxGeometry(TW, TH, TD), glass)); gb.position.y = TH / 2; gb.renderOrder = 5; tank.add(gb);
  const frameM = std('#2B2B33', 0.4, 0.3); [[0, 0.01, TW + 0.02, 0.025, TD + 0.02], [0, TH, TW + 0.02, 0.025, TD + 0.02]].forEach(([x, y, w, h, d]) => { const f = ns(box(w, h, d, frameM, x, y, 0, tank)); });
  [[-TW / 2, TD / 2], [TW / 2, TD / 2], [-TW / 2, -TD / 2], [TW / 2, -TD / 2]].forEach(([x, z]) => ns(box(0.025, TH, 0.025, frameM, x, TH / 2, z, tank)));
  const water = ns(new THREE.Mesh(new THREE.BoxGeometry(TW - 0.02, TH * 0.86, TD - 0.02), new THREE.MeshPhysicalMaterial({ color: '#8FD6F5', transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false, side: THREE.BackSide }))); water.position.y = TH * 0.43; water.renderOrder = 4; tank.add(water);
  const surf = ns(new THREE.Mesh(new THREE.PlaneGeometry(TW - 0.02, TD - 0.02), new THREE.MeshPhysicalMaterial({ color: '#BFEAFF', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }))); surf.rotation.x = -Math.PI / 2; surf.position.y = TH * 0.86; tank.add(surf);
  const n = 420, gm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.016, 1), std('#FFFFFF', 0.6), n), m4 = new THREE.Matrix4(), cols = ['#E8D9B8', '#CDBB98', '#F4EBD6', '#B9A57F'];
  for (let i = 0; i < n; i++) { m4.compose(V3((R(i * 2.3) - 0.5) * (TW - 0.06), 0.03 + R(i * 4.1) * 0.02, (R(i * 6.7) - 0.5) * (TD - 0.06)), new THREE.Quaternion(), V3(1, 0.8, 1)); gm.setMatrixAt(i, m4); gm.setColorAt(i, new THREE.Color(cols[i % 4])); } gm.userData.noSolid = true; tank.add(gm);
  [[-0.5, -0.15], [0.52, -0.14], [0.35, -0.17]].forEach(([x, z], i) => { const h = 0.3 + i * 0.05; const m = ns(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(x, 0.03, z), V3(x + 0.03, h * 0.4, z), V3(x - 0.03, h * 0.75, z), V3(x, h, z)]), 16, 0.014, 6), std('#3FAE5A', 0.6))); tank.add(m); });
  // lever (inside, left end): a red paddle on a white post; LEVER = paddle tip in world space
  const lever = new THREE.Group(); lever.position.set(-0.5, 0.05, 0.05); tank.add(lever); ns(cyl(0.012, 0.012, 0.2, std('#F4F4F4', 0.4), 0, 0.1, 0, lever));
  const paddle = new THREE.Group(); paddle.position.y = 0.2; lever.add(paddle); const pd = ns(box(0.1, 0.07, 0.015, std('#E8343F', 0.35), 0.04, 0, 0, paddle)); pd.name = 'lever';
  // feeder above the tank top-left with a status light
  const feeder = new THREE.Group(); feeder.position.set(-0.5, TH + 0.02, 0.0); tank.add(feeder); box(0.22, 0.2, 0.2, std('#F4F4F4', 0.35), 0, 0.1, 0, feeder).name = 'feeder';
  ns(cyl(0.03, 0.03, 0.06, std('#9AA3AD', 0.4, 0.5), 0, -0.02, 0, feeder));
  const lightM = new THREE.MeshStandardMaterial({ color: '#3A0E0E', emissive: '#FF3030', emissiveIntensity: 0.4 }); const light = ns(new THREE.Mesh(new THREE.SphereGeometry(0.04, 20, 14), lightM)); light.position.set(0, 0.24, 0); feeder.add(light);
  // speaker on the right end, outside the glass
  const spk = new THREE.Group(); spk.position.set(TW / 2 + 0.16, 0.0, 0.0); tank.add(spk); box(0.2, 0.3, 0.2, std('#2B2B33', 0.5), 0, 0.15, 0, spk).name = 'speaker';
  const cone = ns(new THREE.Mesh(new THREE.CircleGeometry(0.07, 32), std('#5A5A66', 0.6))); cone.position.set(0, 0.17, 0.101); spk.add(cone); const coneC = ns(new THREE.Mesh(new THREE.CircleGeometry(0.025, 20), std('#9AA3AD', 0.4))); coneC.position.set(0, 0.17, 0.102); spk.add(coneC);
  spk.rotation.y = -0.5;
  // maze (right half): low white walls
  const maze = new THREE.Group(); maze.position.set(0.2, 0.05, 0); tank.add(maze); const mm = std('#3C8FD6', 0.4);
  [[0.1, -0.08, 0.02, 0.24], [-0.1, 0.08, 0.02, 0.24], [0.3, 0.08, 0.02, 0.24], [0.05, -0.2, 0.7, 0.02], [0.05, 0.2, 0.7, 0.02]].forEach(([x, z, w, d]) => ns(box(w, 0.2, d, mm, x, 0.1, z, maze)));
  maze.visible = false;
  // wall clock (hands are meshes, no redraw)
  const clock = new THREE.Group(); clock.position.set(-0.5, 2.5, -2.48); clock.scale.setScalar(0.8); scene.add(clock); clock.name = 'clock';
  ns(cyl(0.33, 0.33, 0.05, std('#2B2B33', 0.4), 0, 0, 0, clock)).rotation.x = Math.PI / 2;
  const face = ns(new THREE.Mesh(new THREE.CircleGeometry(0.31, 48), new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.6 }))); face.position.z = 0.03; clock.add(face);
  const hM = std('#1A1A22', 0.4); const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = 0.04; mh.position.z = 0.045; clock.add(hh, mh);
  ns(box(0.035, 0.16, 0.01, hM, 0, 0.07, 0, hh)); ns(box(0.022, 0.25, 0.01, hM, 0, 0.11, 0, mh)); ns(cyl(0.025, 0.025, 0.02, std('#E8343F', 0.4), 0, 0, 0.055, clock)).rotation.x = Math.PI / 2;
  const setTime = (hours) => { hh.rotation.z = -(hours % 12) / 12 * Math.PI * 2; mh.rotation.z = -(hours % 1) * Math.PI * 2; };
  // sign
  const sign = ns(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.26), new THREE.MeshStandardMaterial({ map: tex(cvs(768, 184, (x, w, h) => { x.fillStyle = '#2E4E5C'; x.beginPath(); x.roundRect(0, 0, w, h, 30); x.fill(); x.fillStyle = '#F6E27A'; x.font = FONT(900, 92); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MEMORY LAB', w / 2, h / 2 + 4); })), transparent: true, roughness: 0.6 })));
  sign.position.set(0.95, 2.5, -2.48); scene.add(sign);
  // shelves with beakers (dressing)
  const shelf = new THREE.Group(); shelf.position.set(-2.6, 0, -2.3); scene.add(shelf); [0.9, 1.5].forEach((y) => box(1.2, 0.04, 0.35, std('#DDE3E6', 0.5), 0, y, 0, shelf).name = 'shelf');
  [['#7FD6A8', -0.4, 0.9], ['#F29BB5', -0.1, 0.9], ['#8FC8F5', 0.25, 0.9], ['#F6E27A', -0.3, 1.5], ['#B6E39A', 0.2, 1.5]].forEach(([c, x, y], i) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 20), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, transparent: true, opacity: 0.75 })); b.position.set(x, y + 0.13, 0); b.name = 'beaker'; shelf.add(b); });
  // a potted plant on the bench right
  cyl(0.11, 0.09, 0.2, std('#C46A3A', 0.7), -1.45, 1.03, -2.05, scene).name = 'plant';
  const leaves = std('#3E9A4E', 0.7); for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), leaves); l.position.set(-1.45 + (R(i) - 0.5) * 0.18, 1.2 + R(i * 3) * 0.16, -2.05 + (R(i * 5) - 0.5) * 0.15); l.name = 'plant'; scene.add(l); }
  const toW = (v) => tank.localToWorld(v.clone());
  return { scene, tank, TANK, TW, TH, TD, lever, paddle, light, lightM, speaker: spk, maze, setTime, clock, toW,
    setLight: (on) => { lightM.emissive.set(on ? '#30FF60' : '#FF3030'); lightM.color.set(on ? '#0E3A18' : '#3A0E0E'); lightM.emissiveIntensity = on ? 1.6 : 0.5; } };
}

// ── sprites ──
function spriteFrom(c, size) { const t = tex(c); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); s.renderOrder = 12; s.userData.noSolid = true; s.userData.noOcclude = true; s.visible = false; s.aspect = c.width / c.height; s.base = size; return s; }
export function tag(text, bg = '#FFFFFF', fg = '#1F1C33', { size = 0.07 } = {}) {
  const mw = (() => { const m = document.createElement('canvas').getContext('2d'); m.font = FONT(900, 112); return Math.ceil(m.measureText(text).width); })();
  const c = cvs(Math.max(320, mw + 130), 220, (x, w, h) => { x.fillStyle = bg; x.strokeStyle = '#1F1C33'; x.lineWidth = 14; x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 90); x.fill(); x.stroke(); x.fillStyle = fg; x.font = FONT(900, 112); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 6); });
  const s = spriteFrom(c, size);
  s.show = (p, k, rot = 0) => { s.visible = k > 0; if (!s.visible) return; const e = k < 0.2 ? k / 0.2 : 1, pop = e < 1 ? 0.6 + 0.55 * e : 1 + 0.06 * Math.max(0, 1 - (k - 0.2) * 5); s.position.copy(p); s.scale.set(s.base * s.aspect * pop, s.base * pop, 1); s.material.rotation = rot; s.material.opacity = 1; };
  return s;
}
export function stamp(text = 'NO SCIENCE') {
  const mw = (() => { const m = document.createElement('canvas').getContext('2d'); m.font = FONT(900, 150); return Math.ceil(m.measureText(text).width); })();
  const c = cvs(mw + 140, 300, (x, w, h) => { x.strokeStyle = '#D8233A'; x.lineWidth = 26; x.beginPath(); x.roundRect(16, 16, w - 32, h - 32, 24); x.stroke(); x.fillStyle = 'rgba(255,255,255,0.85)'; x.fill(); x.fillStyle = '#D8233A'; x.font = FONT(900, 150); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 8); });
  const s = spriteFrom(c, 0.11);
  s.show = (p, k, rot = -0.18) => { s.visible = k > 0; if (!s.visible) return; const e = Math.min(1, k / 0.12), sc = 2.2 - 1.2 * e; s.position.copy(p); s.scale.set(s.base * s.aspect * sc, s.base * sc, 1); s.material.rotation = rot; s.material.opacity = Math.min(1, e * 1.5); };
  return s;
}
export function rings(n = 3, col = '#FFFFFF') { const g = new THREE.Group(); const ms = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.78, 1.0, 48, 1, -0.9, 1.8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.userData.noSolid = true; m.userData.noOcclude = true; g.add(m); ms.push(m); }
  g.userData.noSolid = true; g.visible = false;
  g.set = (p, k, yaw = 0) => { g.visible = k > 0 && k < 1; if (!g.visible) return; g.position.copy(p); g.rotation.y = yaw; ms.forEach((m, i) => { const q = (k * 1.6 - i * 0.25); const v = q > 0 && q < 1; m.visible = v; if (!v) return; m.scale.setScalar(0.06 + q * 0.3); m.material.opacity = Math.min(1, (1 - q) * 1.6); }); };
  return g; }
export function pellets(n = 8) { const g = new THREE.Group(); const ms = []; const m = std('#8A4E22', 0.7); for (let i = 0; i < n; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), m); p.userData.noSolid = true; g.add(p); ms.push(p); } g.visible = false;
  g.set = (o, k, floorY = 0.06, spread = 0.06) => { g.visible = k > 0; if (!g.visible) return; ms.forEach((p, i) => { const d = Math.max(0, k * 1.0 - i * 0.04); const y = o.y - Math.min(o.y - floorY, d * d * 1.6 + d * 0.15); p.position.set(o.x + (R(i * 3) - 0.5) * spread * Math.min(1, d * 4), y, o.z + (R(i * 7) - 0.5) * spread * Math.min(1, d * 4)); p.visible = d > 0; }); };
  return g; }
export function bubbles(n, [x0, x1, y0, y1, z0, z1]) { const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false, clearcoat: 1 }); const bs = [];
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.006 + R(i * 9) * 0.008, 10, 8), m); b.userData.noSolid = true; g.add(b); bs.push(b); }
  g.set = (t) => { bs.forEach((b, i) => { const sp = 0.06 + R(i * 4) * 0.06, ph = ((t * sp + R(i)) % 1); b.position.set(x0 + R(i * 2) * (x1 - x0) + Math.sin(t * 3 + i) * 0.006, y0 + ph * (y1 - y0), z0 + R(i * 5) * (z1 - z0)); }); }; return g; }

// thought bubble: the fish remembering Rex's secret (a bed with a wet patch)
export function memoryBubble() {
  const c = cvs(512, 460, (x, w, h) => { x.fillStyle = '#FFFFFF'; x.strokeStyle = '#1F1C33'; x.lineWidth = 12;
    const puffs = [[256, 170, 150], [140, 190, 95], [372, 190, 95], [190, 110, 90], [322, 110, 90], [256, 250, 110]];
    x.beginPath(); puffs.forEach(([px, py, r]) => { x.moveTo(px + r, py); x.arc(px, py, r, 0, 7); }); x.stroke(); x.fill();
    [[150, 370, 30], [95, 425, 18]].forEach(([px, py, r]) => { x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.stroke(); });
    // bed
    x.fillStyle = '#8C5A32'; x.fillRect(130, 120, 22, 150); x.fillRect(360, 170, 22, 100); x.strokeRect(130, 120, 22, 150);
    x.fillStyle = '#3C8FD6'; x.beginPath(); x.roundRect(150, 175, 215, 60, 14); x.fill(); x.stroke();
    x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(158, 150, 70, 34, 12); x.fill(); x.stroke();
    x.fillStyle = '#F6E27A'; x.beginPath(); x.ellipse(290, 205, 55, 22, 0, 0, 7); x.fill();
    x.fillStyle = '#4FB0FF'; x.beginPath(); x.moveTo(300, 80); x.bezierCurveTo(330, 120, 330, 140, 300, 145); x.bezierCurveTo(270, 140, 270, 120, 300, 80); x.fill(); x.stroke(); });
  const t = tex(c); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  sp.renderOrder = 12; sp.userData.noSolid = true; sp.userData.noOcclude = true; sp.visible = false;
  sp.show = (p, k, size = 0.3) => { sp.visible = k > 0; if (!sp.visible) return; const e = Math.min(1, k / 0.2), pop = 0.5 + 0.5 * e + 0.08 * Math.sin(k * 9) * (1 - e); sp.position.copy(p); sp.scale.set(size * pop * 512 / 460, size * pop, 1); };
  return sp;
}
