// Junction kit for Tall Tale 3D (Damon Animations, "How do traffic lights know you're waiting?", 28 Nov 2026).
//   junction(E, { mode })  -> a city crossroads at dusk: approach road along -z (x -3.5..3.5), stop line at z 0.4, cross street
//                             z -0.2..-8, raised corner footpaths (top y 0.15), shops with glowing windows, street lamps.
//                             .mode('dusk' | 'night' | 'xray')  (xray: the road turns see-through, the loop wire and field show)
//                             .loop  = { decal, wire, dots, field }   .sig = { pole, head, over, cam, radar }   .cab = cabinet
//   loopDecal()            -> the saw-cut rectangle + feeder line painted onto the road; .set({ trace, glow })
//   loopWire(path)         -> the copper loop under the road with current dots; .update(t, speed, col)
//   fieldDome()            -> nested see-through shells for the magnetic field; .set({ on, squash, t, warm })
//   signalHead()           -> 3-lamp signal (navy housing, yellow backplate, visors); .set('red'|'amber'|'green', glow)
//   cabinet()              -> roadside controller box; .open(k) swings the door; .screen({ title, status, hot, t })
//   toyCar(col)            -> rounded toy car, windows PAINTED on the cabin faces (no separate panes); .roll(dist), .lights(on)
//   bike(col)              -> bicycle facing +z, wheels on the ground (y 0)
//   detectorCam(), radarUnit()
// Every window, marking and screen is a canvas texture on the surface it belongs to, so nothing can clip.
import * as THREE from 'three';
import { mat, canvasTex, sky, sunlight, clouds, T } from './world.js';
import { rbox, LT } from './road.js';
import { practical, windowGlow } from './fx.js';

const INK = '#1F1C33';
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 18) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const tube = (a, b, r, m, parent) => { const d = b.clone().sub(a), L = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.castShadow = true; if (parent) parent.add(c); return c; };
const glowM = (col, i = 1.5) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i });
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ── the loop geometry (world): rectangle with chamfered corners, centre (LX, LZ) ──
export const LOOP = { x: 0, z: 2.6, w: 1.5, l: 2.4, ch: 0.28, kerbX: 3.5, stopZ: 0.4, cab: V3(6.3, 0.15, 0.6) };
export function loopPath(y = -0.05) {
  const { x, z, w, l, ch } = LOOP, hx = w / 2, hz = l / 2;
  const P = [[x - hx + ch, z - hz], [x + hx - ch, z - hz], [x + hx, z - hz + ch], [x + hx, z + hz - ch], [x + hx - ch, z + hz], [x - hx + ch, z + hz], [x - hx, z + hz - ch], [x - hx, z - hz + ch]];
  return P.map(([a, b]) => V3(a, y, b));
}
const feederPts = (y = -0.05) => [V3(LOOP.x + LOOP.w / 2, y, LOOP.z + LOOP.l / 2 - 0.5), V3(LOOP.kerbX - 0.15, y, LOOP.z + LOOP.l / 2 - 0.5)];

/** the saw cuts painted on the road (and a glowing trace that runs around them) */
export function loopDecal() {
  const x0 = -1.3, x1 = 3.62, z0 = 1.0, z1 = 4.2, W = x1 - x0, D = z1 - z0, PX = 220;          // px per metre
  const cv = document.createElement('canvas'); cv.width = Math.round(W * PX); cv.height = Math.round(D * PX);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2); m.receiveShadow = true; m.userData.noSolid = true;
  const toPx = (p) => [(p.x - x0) * PX, (p.z - z0) * PX];
  const ring = loopPath(), feed = feederPts();
  const pathLen = (pts, closed) => { let L = 0; for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) L += pts[i].distanceTo(pts[(i + 1) % pts.length]); return L; };
  const strokePart = (g, pts, closed, k) => { const tot = pathLen(pts, closed) * k; let acc = 0; g.beginPath(); g.moveTo(...toPx(pts[0]));
    for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % pts.length], d = a.distanceTo(b); if (acc + d <= tot) { g.lineTo(...toPx(b)); acc += d; } else { const f = (tot - acc) / d; g.lineTo(...toPx(a.clone().lerp(b, f))); break; } } g.stroke(); };
  let key = '';
  m.set = ({ trace = 0, glow = 0 } = {}) => { const k = `${trace.toFixed(2)}|${glow.toFixed(2)}`; if (k === key) return m; key = k; const g = cv.getContext('2d');
    g.clearRect(0, 0, cv.width, cv.height); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#141219'; g.lineWidth = 0.05 * PX; strokePart(g, ring, true, 1); strokePart(g, feed, false, 1);    // tar-filled saw cuts
    g.strokeStyle = 'rgba(205,200,225,0.95)'; g.lineWidth = 0.075 * PX; strokePart(g, ring, true, 1); strokePart(g, feed, false, 1); g.strokeStyle = '#100E16'; g.lineWidth = 0.045 * PX; strokePart(g, ring, true, 1); strokePart(g, feed, false, 1);
    if (trace > 0) { g.shadowColor = '#7FF3FF'; g.shadowBlur = 0.08 * PX; g.strokeStyle = '#BFFBFF'; g.lineWidth = 0.05 * PX; strokePart(g, ring, true, Math.min(1, trace)); if (trace > 1) strokePart(g, feed, false, Math.min(1, trace - 1)); g.shadowBlur = 0; }
    m.material.emissiveIntensity = glow; tex.needsUpdate = true; return m; };
  m.set({}); return m;
}

/** the copper loop under the road + current dots running round it */
export function loopWire() {
  const g = new THREE.Group(), ring = loopPath(-0.012), feed = feederPts(-0.012);
  const cu = new THREE.MeshStandardMaterial({ color: '#E3843A', emissive: '#FF8A3A', emissiveIntensity: 0.8, roughness: 0.4, metalness: 0.3 });
  const curve = new THREE.CurvePath(); ring.forEach((p, i) => curve.add(new THREE.LineCurve3(p, ring[(i + 1) % ring.length])));
  const t1 = new THREE.Mesh(new THREE.TubeGeometry(curve, 240, 0.022, 8, true), cu); g.add(t1);
  const t2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(feed[0], feed[1]), 20, 0.022, 8), cu); g.add(t2);
  const N = 46, dm = new THREE.MeshBasicMaterial({ color: '#CFFBFF', toneMapped: false }), dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), dm, N); g.add(dots);
  const m4 = new THREE.Matrix4(); g.userData.noSolid = true;
  g.update = (t, speed = 1, col = '#CFFBFF') => { dm.color.set(col); for (let i = 0; i < N; i++) { const u = ((i / N) + t * 0.22 * speed) % 1; const p = curve.getPointAt(u); m4.makeTranslation(p.x, p.y + 0.0, p.z); dots.setMatrixAt(i, m4); } dots.instanceMatrix.needsUpdate = true; };
  g.update(0); g.cu = cu; g.dots = dots;
  g.hot = (k) => { cu.emissive.set(k > 0.5 ? '#FF4FA8' : '#FF8A3A'); cu.color.set(k > 0.5 ? '#FF7FC0' : '#E3843A'); return g; };
  return g;
}

/** magnetic field: nested see-through domes over the loop. .set({ on, squash, t, warm }) */
export function fieldDome() {
  const g = new THREE.Group(); g.position.set(LOOP.x, 0, LOOP.z); g.userData.noSolid = true;
  const tex = canvasTex('fieldRings', 64, 512, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const y = h * (i + 0.5) / 9; const gr = c.createLinearGradient(0, y - 18, 0, y + 18); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, y - 18, w, 36); } });
  tex.wrapT = THREE.RepeatWrapping;
  const shells = [0.55, 0.8, 1.05].map((s, i) => { const t = tex.clone(); t.needsUpdate = true; t.wrapT = THREE.RepeatWrapping;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, color: '#5FE8FF', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    m.base = s; g.add(m); return m; });
  const cool = new THREE.Color('#5FE8FF'), warm = new THREE.Color('#FF5FA8');
  g.set = ({ on = 1, squash = 0, t = 0, warmK = squash, alpha = 1 } = {}) => { g.visible = on > 0.01;
    shells.forEach((m, i) => { const s = m.base * (0.3 + 0.7 * on), wob = squash * 0.06 * Math.sin(t * 9 + i * 2);
      m.scale.set(s * 1.0 * (1 - 0.45 * squash) * (1 + wob), s * 1.3 * (1 - 0.82 * squash) * (1 + 0.03 * Math.sin(t * 3 + i)), s * 1.45 * (1 - 0.2 * squash) * (1 - wob));
      m.material.color.copy(cool).lerp(warm, warmK); m.material.opacity = (0.55 - i * 0.12) * on * (1 + 0.8 * squash) * alpha; m.material.map.offset.y = -t * 0.25 * (i + 1); }); return g; };
  g.set({ on: 0 }); return g;
}

/** a 3-lamp traffic signal facing +z; origin = housing centre */
export function signalHead({ s = 1 } = {}) {
  const g = new THREE.Group(), navy = mat({ color: '#23233A', roughness: 0.5 });
  const plate = rbox(0.68 * s, 1.42 * s, 0.03 * s, mat({ color: '#F2C230', roughness: 0.6 }), 0, 0, -0.17 * s, g, 0.08 * s);
  const bord = rbox(0.74 * s, 1.48 * s, 0.03 * s, mat({ color: '#1F1C33' }), 0, 0, -0.19 * s, g, 0.08 * s);
  rbox(0.44 * s, 1.2 * s, 0.3 * s, navy, 0, 0, 0, g, 0.07 * s);
  const cols = { red: '#FF3B30', amber: '#FFB020', green: '#33F08A' }, keys = ['red', 'amber', 'green'], lenses = {};
  keys.forEach((k, i) => { const y = (0.37 - i * 0.37) * s;
    const lm = new THREE.MeshBasicMaterial({ color: '#1E1C26' });
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.135 * s, 28), lm); l.position.set(0, y, 0.152 * s); g.add(l); lenses[k] = l;
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.16 * s, 0.1 * s, 20, 1, true, -Math.PI / 2, Math.PI), navy); v.rotation.x = Math.PI / 2; v.position.set(0, y + 0.01 * s, 0.2 * s); v.castShadow = true; g.add(v);
    v.material = navy.clone(); v.material.side = THREE.DoubleSide; });
  const light = new THREE.PointLight('#FF3B30', 0, 7 * s, 1.8); light.position.set(0, 0, 1.6 * s); g.add(light);
  g.lenses = lenses; g.state = 'red';
  g.set = (state = 'red', glow = 1) => { g.state = state; keys.forEach((k) => { const on = k === state; const m = lenses[k].material; m.color.set(on ? cols[k] : '#1E1C26'); if (on) m.color.multiplyScalar(4.5 * glow); });
    light.color.set(cols[state] || '#000'); light.intensity = state ? (g.boost || 1.5) * glow * s : 0; light.position.y = (state === 'red' ? 0.37 : state === 'amber' ? 0 : -0.37) * s; return g; };
  g.set('red'); return g;
}

/** a small detector camera (points along +z, tilted down) and a radar unit */
export function detectorCam() {
  const g = new THREE.Group(); rbox(0.22, 0.2, 0.5, mat({ color: '#F4EFE4', roughness: 0.4 }), 0, 0, 0, g, 0.05);
  rbox(0.26, 0.03, 0.12, mat({ color: '#3C6FB6' }), 0, 0.115, 0.22, g, 0.012);
  const lens = cyl(0.08, 0.08, 0.06, mat({ color: '#1F1C33', roughness: 0.1 }), 0, 0, 0.27, g, 18); const glint = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), new THREE.MeshBasicMaterial({ color: '#7FD8FF' })); glint.position.set(0.02, 0.02, 0.301); g.add(glint); lens.rotation.x = Math.PI / 2;
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), glowM('#FF3B30', 3)); led.position.set(0.07, 0.07, 0.25); g.add(led); return g;
}
export function radarUnit() {
  const g = new THREE.Group(); rbox(0.36, 0.3, 0.14, mat({ color: '#F4EFE4', roughness: 0.4 }), 0, 0, 0, g, 0.05);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.22), mat({ map: canvasTex('radarFace', 128, 100, (c) => { c.fillStyle = '#2E8A8A'; c.fillRect(0, 0, 128, 100); c.strokeStyle = '#BFF3EE'; c.lineWidth = 3; for (let r = 14; r < 60; r += 14) { c.beginPath(); c.arc(64, 96, r, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); } }) }));
  face.position.z = 0.072; g.add(face); return g;
}

/** a radar / camera sensing cone (additive), apex at origin, opening along +z */
export function senseCone(len = 6, r = 1.6, col = '#7FF3FF') {
  const geo = new THREE.ConeGeometry(r, len, 32, 1, true); geo.translate(0, -len / 2, 0); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.userData.noSolid = true; return m;
}

/** controller cabinet, door on its +z face, hinge at -x edge. origin on the ground */
export function cabinet() {
  const g = new THREE.Group(), body = mat({ color: '#3E8F86', roughness: 0.55 }), W = 0.9, H = 1.3, D = 0.55, y0 = 0.12;
  box(W + 0.1, y0, D + 0.1, mat({ color: '#B9A9C9' }), 0, y0 / 2, 0, g);                                 // plinth
  box(W, H, 0.04, body, 0, y0 + H / 2, -D / 2 + 0.02, g); [-1, 1].forEach((s) => box(0.04, H, D, body, s * (W / 2 - 0.02), y0 + H / 2, 0, g));
  box(W, 0.04, D, body, 0, y0 + 0.02, 0, g); rbox(W + 0.08, 0.06, D + 0.08, mat({ color: '#357A72' }), 0, y0 + H + 0.03, 0, g, 0.025);
  // inside panel: circuit boards + a small screen (canvas)
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 740; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.1), new THREE.MeshStandardMaterial({ map: tex, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.6 }));
  panel.position.set(0, y0 + H / 2, -D / 2 + 0.05); g.add(panel); panel.userData.noSolid = true;
  const inL = new THREE.PointLight('#8FF0FF', 0, 2.2, 1.5); inL.position.set(0, y0 + H * 0.65, 0.05); g.add(inL);
  // the door
  const hinge = new THREE.Group(); hinge.position.set(-W / 2, y0 + H / 2, D / 2); g.add(hinge);
  const door = rbox(W, H, 0.04, body, W / 2, 0, 0.01, hinge, 0.02);
  const sticker = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), mat({ map: canvasTex('cabSticker', 256, 180, (c) => { c.fillStyle = '#F4EFE4'; c.fillRect(0, 0, 256, 180); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(4, 4, 248, 172); c.fillStyle = '#D8343F'; c.font = '900 46px Inter'; c.textAlign = 'center'; c.fillText('SIGNAL', 128, 72); c.fillStyle = INK; c.font = '800 36px Inter'; c.fillText('CONTROL', 128, 128); }) }));
  sticker.position.set(W / 2, 0.25, 0.035); hinge.add(sticker); sticker.userData.noSolid = true;
  const handle = rbox(0.04, 0.18, 0.05, mat({ color: '#D9DDE2', metalness: 0.4, roughness: 0.3 }), W - 0.08, -0.05, 0.05, hinge, 0.015);
  g.door = hinge; g.W = W; g.H = H; g.D = D; g.y0 = y0; g.panel = panel;
  g.open = (k) => { hinge.rotation.y = -k * 1.9; inL.intensity = 1.2 * k; return g; };
  let key = '';
  g.screen = ({ status = 'EMPTY', hot = 0, t = 0, title = 'LOOP 1' } = {}) => { const k = `${status}|${hot.toFixed(2)}|${(t * 8 | 0)}`; if (k === key) return g; key = k; const c = cv.getContext('2d');
    c.fillStyle = '#20284A'; c.fillRect(0, 0, 512, 740);
    for (let i = 0; i < 3; i++) { c.fillStyle = '#2E8A5A'; c.fillRect(30, 380 + i * 112, 452, 92); c.strokeStyle = '#1B5A3A'; c.lineWidth = 4; c.strokeRect(30, 380 + i * 112, 452, 92);
      for (let j = 0; j < 9; j++) { c.fillStyle = j % 3 ? '#1F1C33' : '#E2B33C'; c.fillRect(48 + j * 48, 400 + i * 112, 30, 22); }
      c.fillStyle = (i === 0 && hot > 0.5) ? '#FF4A4A' : '#5AF08A'; c.beginPath(); c.arc(456, 450 + i * 112, 10, 0, 7); c.fill(); }
    c.fillStyle = '#0E1430'; c.fillRect(30, 30, 452, 320); c.strokeStyle = '#7FD8FF'; c.lineWidth = 6; c.strokeRect(30, 30, 452, 320);
    c.fillStyle = '#BFF3FF'; c.font = '800 44px Inter'; c.textAlign = 'left'; c.fillText(title, 56, 88);
    c.strokeStyle = hot > 0.5 ? '#FF7FB8' : '#7FF3FF'; c.lineWidth = 6; c.beginPath(); const f = hot > 0.5 ? 0.16 : 0.09;
    for (let x = 0; x <= 400; x += 3) { const y = 190 + Math.sin(x * f + t * 12) * 42; x ? c.lineTo(56 + x, y) : c.moveTo(56, y); } c.stroke();
    c.fillStyle = hot > 0.5 ? '#FF7FB8' : '#BFF3FF'; c.font = '900 62px Inter'; c.fillText(status, 56, 318);
    tex.needsUpdate = true; return g; };
  g.screen({}); g.open(0); return g;
}

/** a rounded toy car facing +z; windows painted on the cabin faces */
const carWin = (key, w, h, kind) => canvasTex('cw' + key + kind, 256, 160, (c) => {
  c.fillStyle = key; c.fillRect(0, 0, 256, 160);
  const gl = (x, y, ww, hh) => { const gr = c.createLinearGradient(x, y, x + ww, y + hh); gr.addColorStop(0, '#3A4A7A'); gr.addColorStop(0.5, '#1E2448'); gr.addColorStop(1, '#2A3560'); c.fillStyle = gr; c.beginPath(); c.roundRect(x, y, ww, hh, 14); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
    c.strokeStyle = 'rgba(220,235,255,0.55)'; c.lineWidth = 10; c.beginPath(); c.moveTo(x + ww * 0.15, y + hh * 0.85); c.lineTo(x + ww * 0.4, y + hh * 0.15); c.stroke(); };
  if (kind === 'side') { gl(14, 18, 108, 110); gl(134, 18, 108, 110); }
  else if (kind === 'front' || kind === 'back') gl(18, 16, 220, 112);
});
export function toyCar(col = '#D8343F') {
  const g = new THREE.Group(), paint = mat({ color: col, roughness: 0.35, metalness: 0.15 });
  rbox(1.7, 0.6, 3.6, paint, 0, 0.62, 0, g, 0.24);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.62, 1.9), [mat({ map: carWin(col, 1, 1, 'side'), roughness: 0.35 }), mat({ map: carWin(col, 1, 1, 'side'), roughness: 0.35 }), paint, paint, mat({ map: carWin(col, 1, 1, 'front'), roughness: 0.35 }), mat({ map: carWin(col, 1, 1, 'back'), roughness: 0.35 })]);
  cab.position.set(0, 1.22, -0.25); cab.castShadow = cab.receiveShadow = true; g.add(cab);
  rbox(1.5, 0.08, 1.98, paint, 0, 1.55, -0.25, g, 0.04);
  const wheels = [];
  [[-0.8, 1.15], [0.8, 1.15], [-0.8, -1.15], [0.8, -1.15]].forEach(([x, z]) => { const w = new THREE.Group(); w.position.set(x, 0.36, z); g.add(w);
    const t = cyl(0.36, 0.36, 0.26, mat({ color: '#23222A', roughness: 0.8 }), 0, 0, 0, w, 24); t.rotation.z = Math.PI / 2;
    const hub = cyl(0.17, 0.17, 0.28, mat({ color: '#F4EFE4', roughness: 0.4 }), 0, 0, 0, w, 12); hub.rotation.z = Math.PI / 2;
    const sp = box(0.29, 0.26, 0.05, mat({ color: col }), 0, 0, 0, w); wheels.push(w); });
  const head = glowM('#FFF3C8', 0.4), tail = glowM('#FF3B30', 0.4);
  [-0.55, 0.55].forEach((x) => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), head); h.scale.z = 0.45; h.position.set(x, 0.72, 1.79); g.add(h);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.04), tail); r.position.set(x, 0.75, -1.8); g.add(r); });
  rbox(1.76, 0.16, 0.14, mat({ color: '#F4EFE4' }), 0, 0.42, 1.78, g, 0.05); rbox(1.76, 0.16, 0.14, mat({ color: '#F4EFE4' }), 0, 0.42, -1.78, g, 0.05);
  const beam = new THREE.SpotLight('#FFE9B8', 0, 14, 0.5, 0.6, 1.2); beam.position.set(0, 0.8, 1.7); beam.target.position.set(0, 0, 8); g.add(beam, beam.target);
  g.roll = (dist) => { wheels.forEach((w) => (w.rotation.x = dist / 0.36)); return g; };
  g.lights = (on = 1) => { head.emissiveIntensity = 0.4 + 2.2 * on; tail.emissiveIntensity = 0.4 + 1.6 * on; beam.intensity = 6 * on; return g; };
  g.len = 3.6; g.wid = 1.7; return g;
}

/** a bicycle facing +z, wheels touching y 0, centred on its bottom bracket */
export function bike(col = '#F2C230') {
  const g = new THREE.Group(), fm = mat({ color: col, roughness: 0.35, metalness: 0.2 }), dk = mat({ color: '#23222A', roughness: 0.6 });
  const R = 0.34, zr = -0.52, zf = 0.54;
  [zr, zf].forEach((z) => { const w = new THREE.Mesh(new THREE.TorusGeometry(R, 0.035, 10, 36), dk); w.rotation.y = Math.PI / 2; w.position.set(0, R, z); w.castShadow = true; g.add(w);
    const hub = cyl(0.05, 0.05, 0.1, mat({ color: '#D9DDE2' }), 0, R, z, g, 10); hub.rotation.z = Math.PI / 2;
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; tube(V3(0, R, z), V3(0, R + Math.sin(a) * (R - 0.03), z + Math.cos(a) * (R - 0.03)), 0.006, mat({ color: '#C9C2B5' }), g); } });
  const BB = V3(0, 0.3, -0.04), SEAT = V3(0, 0.82, -0.2), HEAD = V3(0, 0.82, 0.38), RH = V3(0, R, zr), FH = V3(0, R, zf);
  [[BB, SEAT], [SEAT, HEAD], [BB, HEAD], [BB, RH], [SEAT, RH], [HEAD, FH]].forEach(([a, b]) => tube(a, b, 0.026, fm, g));
  tube(HEAD, V3(0, 1.0, 0.36), 0.022, dk, g); tube(V3(-0.26, 1.0, 0.33), V3(0.26, 1.0, 0.33), 0.02, dk, g);
  [-0.26, 0.26].forEach((x) => cyl(0.03, 0.03, 0.1, mat({ color: '#D8343F' }), x, 1.0, 0.33, g, 8).rotation.z = Math.PI / 2);
  tube(V3(0.03, 0.3, -0.1), V3(0.2, 0.01, -0.3), 0.014, dk, g);                       // kickstand
  tube(SEAT, V3(0, 0.92, -0.22), 0.018, dk, g); rbox(0.14, 0.05, 0.26, mat({ color: '#1F1C33' }), 0, 0.95, -0.22, g, 0.02);
  return g;
}

/** a shop block: box with painted shop front + glowing windows (night) */
function shopBlock(w, h, d, wall, sign, seed) {
  const g = new THREE.Group();
  const front = canvasTex('shopF' + seed, 512, Math.round(512 * h / w), (c, W, H) => {
    c.fillStyle = wall; c.fillRect(0, 0, W, H); const fl = H / h;                            // px per metre
    for (let y = 1; y < Math.floor(h / 3); y++) for (let k = 0; k < Math.floor(w / 1.6); k++) { const x = (k + 0.5) * W / Math.floor(w / 1.6) - 0.35 * W / w, yy = H - (y * 3 + 1.0) * fl;
      const lit = rnd(seed * 10 + y * 7 + k) > 0.3; c.fillStyle = lit ? '#FFC46A' : '#2A2F5A'; c.fillRect(x, yy, 0.7 * W / w, 1.1 * fl); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x, yy, 0.7 * W / w, 1.1 * fl); }
    c.fillStyle = '#FFE2A0'; c.fillRect(0.06 * W, H - 2.4 * fl, 0.88 * W, 1.9 * fl); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(0.06 * W, H - 2.4 * fl, 0.88 * W, 1.9 * fl);
    c.fillStyle = sign; c.fillRect(0.04 * W, H - 3.1 * fl, 0.92 * W, 0.55 * fl); });
  const fm = new THREE.MeshStandardMaterial({ map: front, emissive: '#FFFFFF', emissiveMap: front, emissiveIntensity: 0.0, roughness: 0.8 });
  const side = mat({ color: wall });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, mat({ color: '#3A2E5A' }), side, fm, side]); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  g.front = fm; return g;
}

/** the crossroads set */
export function junction(E) {
  const scene = new THREE.Scene();
  const skyM = sky(scene, { top: '#2B2F7A', horizon: '#F59C6B', ground: '#F59C6B' });
  const sun = sunlight(scene, E, { col: '#FFB27A', i: 1.6, pos: [-14, 6, -30], target: [0, 0, 0], box: 18, sky: '#9A8AD8', ground: '#5A3A5A', hemi: 0.75, env: 0.12 });
  const cl = clouds(scene, [[-40, 30, -140, 18], [30, 38, -150, 22], [70, 26, -120, 14]], '#FFB9A0');
  // ground + road (asphalt everywhere; corners are raised footpath blocks)
  const roadMat = mat({ map: LT.asphalt([40, 40]), roughness: 0.9, transparent: true, opacity: 1 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), roadMat); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; road.userData.noSolid = true; scene.add(road);
  const under = box(12, 0.5, 14, mat({ map: canvasTex('xgrid', 256, 256, (g) => { g.fillStyle = '#16204E'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2E4A9A'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, [6, 7]), roughness: 1 }), 0, -0.6, 2, scene); under.userData.noSolid = true; under.visible = false;
  const slotM = mat({ color: '#0E1028' });
  // lane markings: stop line + edge lines + a zebra crossing on the cross street (all painted planes)
  const paint = new THREE.MeshStandardMaterial({ color: '#F4F1E8', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -1 });
  const stripe = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), paint); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.008, z); m.receiveShadow = true; m.userData.noSolid = true; scene.add(m); return m; };
  stripe(7.0, 0.42, 0, LOOP.stopZ + 0.21);
  for (let x = -3; x <= 3.1; x += 1.0) stripe(0.5, 2.2, x, -1.4);                                   // zebra
  // footpath corners (top 0.15) with kerbs
  const fpM = mat({ map: canvasTex('fpTiles', 256, 256, (g) => { g.fillStyle = '#C9B9D9'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#9A88B4'; g.lineWidth = 4; for (let y = 0; y <= 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); g.beginPath(); g.moveTo(y, 0); g.lineTo(y, 256); g.stroke(); } }, [8, 30]), roughness: 0.85 });
  const kerbM = mat({ color: '#E8E2F0', roughness: 0.7 });
  const corner = (x0, x1, z0, z1) => { const b = box(x1 - x0, 0.15, z1 - z0, fpM, (x0 + x1) / 2, 0.075, (z0 + z1) / 2, scene); b.material = fpM.clone(); b.material.map = fpM.map.clone(); b.material.map.needsUpdate = true; b.material.map.repeat.set((x1 - x0) / 1.4, (z1 - z0) / 1.4); return b; };
  corner(3.62, 40, 0, 70); corner(-40, -3.62, 0, 70); corner(3.62, 40, -60, -8.2); corner(-40, -3.62, -60, -8.2);
  [[3.56, 0, 70], [-3.56, 0, 70], [3.56, -60, -8.2], [-3.56, -60, -8.2]].forEach(([x, z0, z1]) => box(0.14, 0.16, z1 - z0, kerbM, x, 0.08, (z0 + z1) / 2, scene));
  // shops
  const shopCols = [['#6A4A9E', '#D8343F'], ['#3E5FA8', '#F2C230'], ['#8A3E6A', '#2E8A8A'], ['#4E4A9A', '#E8734A'], ['#7A4AA0', '#3C6FB6']];
  const fronts = [];
  [[1, 0], [-1, 0], [1, -1], [-1, -1]].forEach(([s, far], bi) => { for (let k = 0; k < 6; k++) { const w = 6 + rnd(bi * 9 + k) * 3, h = 7 + rnd(bi * 5 + k) * 6, [wall, sg] = shopCols[(bi + k) % 5];
    const sb = shopBlock(w, h, 6, wall, sg, bi * 10 + k); const zc = far ? -11 - k * 9.5 : 3.5 + k * 9.5; sb.position.set(s * 11, 0.15, zc); sb.rotation.y = -s * Math.PI / 2; scene.add(sb); fronts.push(sb.front); } });
  // cross-street buildings across the junction
  for (let k = -3; k <= 3; k++) { if (k === 0) continue; const [wall, sg] = shopCols[(k + 9) % 5]; const sb = shopBlock(9, 8 + rnd(k + 20) * 7, 6, wall, sg, 60 + k); sb.position.set(k * 10 + (k > 0 ? 3 : -3), 0.15, -14); scene.add(sb); fronts.push(sb.front); }
  // street lamps (practical)
  const lamps = [];
  [[4.3, 21], [-4.3, 16], [4.3, 34], [-4.3, -12], [4.3, -16]].forEach(([x, z]) => { const g = new THREE.Group(), pm = mat({ color: '#2E2A4A', metalness: 0.3, roughness: 0.5 });
    cyl(0.07, 0.09, 5.2, pm, 0, 2.6, 0, g, 10); tube(V3(0, 5.15, 0), V3(-Math.sign(x) * 1.1, 5.4, 0), 0.05, pm, g);
    const head = rbox(0.5, 0.14, 0.3, pm, -Math.sign(x) * 1.2, 5.38, 0, g, 0.04); const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.22), glowM('#FFB04A', 3)); bulb.rotation.x = Math.PI / 2; bulb.position.set(-Math.sign(x) * 1.2, 5.3, 0); g.add(bulb);
    const L = new THREE.PointLight('#FFB04A', 0, 14, 1.4); L.position.set(-Math.sign(x) * 1.2, 5.0, 0); g.add(L); g.L = L; g.bulb = bulb; g.position.set(x, 0.15, z); scene.add(g); lamps.push(g); });
  // the signal: pole on the near-right corner, a head on the pole and one on the mast arm over the lane
  const sig = new THREE.Group(); sig.position.set(4.25, 0.15, -0.3); scene.add(sig);
  const pm = mat({ color: '#3A3A5E', metalness: 0.35, roughness: 0.45 });
  cyl(0.11, 0.13, 6.2, pm, 0, 3.1, 0, sig, 14); cyl(0.2, 0.24, 0.3, pm, 0, 0.15, 0, sig, 14);
  tube(V3(0, 5.8, 0), V3(-4.6, 5.95, 0), 0.08, pm, sig); tube(V3(0, 4.9, 0), V3(-1.8, 5.85, 0), 0.04, pm, sig);
  const over = signalHead(); over.position.set(-4.0, 5.1, 0.16); sig.add(over); over.boost = 1.0; const head = over;   // one mast-arm head over the lane tube(V3(-4.0, 5.95, 0.16), V3(-4.0, 5.8, 0.16), 0.03, pm, sig);
  const button = rbox(0.18, 0.28, 0.14, mat({ color: '#F2C230' }), 0.0, 1.15, 0.17, sig, 0.04);
  const dcam = detectorCam(); dcam.position.set(-2.3, 5.72, 0.06); dcam.rotation.x = 0.55; sig.add(dcam);
  const radar = radarUnit(); radar.position.set(-1.2, 5.6, 0.2); radar.rotation.x = 0.35; sig.add(radar);
  const camCone = senseCone(6.5, 1.2, '#FFD27F'); camCone.position.set(-2.3, 5.62, 0.25); camCone.rotation.order = 'YXZ'; camCone.rotation.x = 0.6; sig.add(camCone); camCone.visible = false;
  const radCone = senseCone(6.5, 1.5, '#7FF3FF'); radCone.position.set(-1.2, 5.6, 0.3); radCone.rotation.order = 'YXZ'; radCone.rotation.x = 0.45; sig.add(radCone); radCone.visible = false;
  // the cabinet on the corner
  const cab = cabinet(); cab.position.copy(LOOP.cab); cab.rotation.y = -0.35; scene.add(cab);
  // (the lead-in runs under the kerb to the cabinet: no cut drawn on the footpath)
  // the loop: decal on the road, wire below it, field above it
  const decal = loopDecal(); scene.add(decal);
  const wire = loopWire(); wire.visible = false; scene.add(wire);
  const field = fieldDome(); scene.add(field);
  const slot = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loopPath(-0.03), true, 'catmullrom', 0.05), 120, 0.045, 4, true), slotM); slot.visible = false; slot.userData.noSolid = true; scene.add(slot);
  // modes
  const DUSK = { sunI: 1.6, hemi: 0.75 };
  const set = { scene, sun, road, roadMat, lamps, sig, head, over, dcam, radar, camCone, radCone, cab, button, loop: { decal, wire, field }, fronts, under, skyM };
  set.mode = (m = 'dusk') => {
    const night = m !== 'dusk';
    sun.key.intensity = night ? 0.55 : DUSK.sunI; sun.key.color.set(night ? '#9FB4FF' : '#FFB27A');
    scene.traverse((o) => { if (o.isHemisphereLight) { o.intensity = night ? 0.45 : DUSK.hemi; o.color.set(night ? '#3A4FA8' : '#9A8AD8'); o.groundColor.set(night ? '#1D2A6B' : '#5A3A5A'); } });
    scene.environmentIntensity = night ? 0.06 : 0.12;
    scene.traverse((o) => { const u = o.material && o.material.uniforms; if (u && u.top && u.hor) { u.top.value.set(night ? '#0E1446' : '#2B2F7A'); u.hor.value.set(night ? '#3B3F8F' : '#F59C6B'); if (u.gnd) u.gnd.value.set(night ? '#20255A' : '#F59C6B'); } });
    lamps.forEach((l) => { l.L.intensity = night ? 9 : 5; }); cl.forEach((c) => c.material.color.set(night ? '#6E76B0' : '#FFB9A0'));
    fronts.forEach((f) => (f.emissiveIntensity = night ? 0.55 : 0.3));
    const xr = m === 'xray'; roadMat.opacity = xr ? 0.22 : 1; roadMat.color.set(xr ? '#6A7AD0' : '#FFFFFF'); roadMat.depthWrite = !xr;
    under.visible = xr; wire.visible = xr; slot.visible = false; decal.visible = !xr; field.visible = xr && field.visible;
    set.isX = xr; return set;
  };
  set.mode('dusk');
  return set;
}
