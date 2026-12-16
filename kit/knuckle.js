// KNUCKLE kit (quality pass): comic CRACK! burst, glowing x-ray finger joint (bones, capsule, fluid, bubble),
// a doctor's office set (teal plaster walls, wood floor, desk, wall calendar with changeable year, tally board,
// x-ray lightbox with two hand films, diploma, window, plant), gold trophy.
import * as THREE from 'three';
import { cvs, tex, pbr, box, cyl, noiseFill, R, tree } from './city.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, rough = 0.8, metal = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });
const FONT = (w, s) => `${w} ${s}px Inter, sans-serif`;

// ── comic burst: a starburst with CRACK! (sprite) ──
export function burst(word = 'CRACK!') {
  const c = cvs(512, 512, (x, w, h) => { x.translate(256, 256); const n = 14; x.beginPath();
    for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 150 : 245; x.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.82); }
    x.closePath(); x.fillStyle = '#FFD23A'; x.fill(); x.lineWidth = 14; x.strokeStyle = '#1A1A1A'; x.stroke();
    x.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + 0.1, r = i % 2 ? 105 : 175; x.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.82); } x.closePath(); x.fillStyle = '#FFFFFF'; x.fill();
    x.rotate(-0.12); x.font = FONT(900, 104); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 16; x.strokeStyle = '#1A1A1A'; x.strokeText(word, 0, 6); x.fillStyle = '#E8333F'; x.fillText(word, 0, 6); });
  const t = tex(c); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  s.renderOrder = 10; s.userData.noSolid = true; s.userData.noOcclude = true; s.visible = false;
  s.pop = (p, k, size = 0.5) => { s.visible = k > 0 && k < 1; if (!s.visible) return; const e = k < 0.25 ? k / 0.25 : 1; s.position.copy(p); s.scale.setScalar(size * (0.4 + 0.75 * e) * (k > 0.75 ? 1 - (k - 0.75) * 2 : 1)); s.material.rotation = Math.sin(k * 9) * 0.06; s.material.opacity = k > 0.8 ? (1 - k) * 5 : 1; };
  return s;
}

// ── x-ray finger joint scene ──
export function xray(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#06101F');
  scene.add(new THREE.AmbientLight('#9CC8FF', 0.6)); const kl = new THREE.DirectionalLight('#FFFFFF', 1.6); kl.position.set(2, 3, 4); scene.add(kl);
  // faint grid
  const gc = cvs(512, 512, (x, w, h) => { x.fillStyle = '#06101F'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,160,255,0.16)'; x.lineWidth = 2; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } });
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: tex(gc, [2, 2]) })); grid.position.z = -1.2; grid.userData.noSolid = true; scene.add(grid);
  const bone = new THREE.MeshPhysicalMaterial({ color: '#F2F7FF', emissive: '#6FB4FF', emissiveIntensity: 0.35, roughness: 0.35, clearcoat: 0.6 });
  const skin = new THREE.MeshBasicMaterial({ color: '#5FB8FF', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const capsM = new THREE.MeshPhysicalMaterial({ color: '#8FD3FF', transparent: true, opacity: 0.28, roughness: 0.1, transmission: 0.2, depthWrite: false });
  const fluidM = new THREE.MeshPhysicalMaterial({ color: '#2E8BFF', emissive: '#1E5FC0', emissiveIntensity: 0.4, transparent: true, opacity: 0.5, roughness: 0.05, depthWrite: false });
  const bubM = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', emissive: '#BFE6FF', emissiveIntensity: 0.6, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.92 });
  const g = new THREE.Group(); scene.add(g); g.rotation.z = -0.12;
  const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 2.4, 12, 32), skin); finger.userData.noSolid = true; g.add(finger);
  [-0.78, 0.78].forEach((dx, i) => { const f = new THREE.Group(); f.position.set(dx, -0.25 - i * 0.15, -0.25); g.add(f); const sh = new THREE.Mesh(new THREE.CapsuleGeometry(0.31, 2.2, 10, 24), skin); sh.userData.noSolid = true; f.add(sh);
    [0.55, -0.55].forEach((y) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.9, 16), bone); b.position.y = y; b.userData.noSolid = true; f.add(b); }); const j = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), bone); j.scale.y = 0.6; j.userData.noSolid = true; f.add(j); });
  const mkBone = (y, dir) => { const b = new THREE.Group(); const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.95, 24), bone); shaft.position.y = dir * 0.55; b.add(shaft);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), bone); head.scale.set(1.05, 0.7, 1.05); head.position.y = dir * 0.08; b.add(head); b.position.y = y; g.add(b); return b; };
  const top = mkBone(0.12, 1), bot = mkBone(-0.12, -1);
  const caps = new THREE.Mesh(new THREE.SphereGeometry(0.33, 32, 24), capsM); caps.scale.set(1, 0.85, 1); caps.userData.noSolid = true; g.add(caps);
  const fluid = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), fluidM); fluid.scale.set(1, 0.32, 1); fluid.userData.noSolid = true; g.add(fluid);
  const bub = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 18), bubM); bub.userData.noSolid = true; g.add(bub);
  // shock ring
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); ring.userData.noSolid = true; g.add(ring);
  // st: { sep 0..1, bubble 0..1, glow 0..1, ring 0..1 }
  const set = (st = {}) => { const sep = st.sep || 0; top.position.y = 0.12 + sep * 0.2; bot.position.y = -0.12 - sep * 0.2;
    caps.scale.set(1 - sep * 0.04, 0.85 + sep * 0.6, 1 - sep * 0.04); fluid.scale.set(1 - sep * 0.08, 0.32 + sep * 1.0, 1 - sep * 0.08);
    fluidM.emissiveIntensity = 0.4 + (st.glow || 0) * 1.2;
    const b = st.bubble || 0; bub.visible = b > 0; bub.scale.setScalar(Math.max(0.001, b * (1 + 0.15 * Math.sin(b * 12) * (1 - b))));
    const r = st.ring || 0; ring.visible = r > 0 && r < 1; ring.scale.setScalar(0.25 + r * 1.4); ring.material.opacity = (1 - r) * 0.8; };
  set();
  return { scene, set, joint: g, bubble: bub };
}

// ── doctor's office ──
function plaster(col) { const c = cvs(512, 512, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 6000, ['rgba(255,255,255,0.05)', 'rgba(0,0,0,0.06)'], 3, [1, 3]); }); return pbr(c, c, { rep: [3, 3], rough: 0.92, ns: 1 }); }
function planks() { const c = cvs(512, 512, (x, w, h) => { x.fillStyle = '#9A6B43'; x.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) { const y = r * 64, off = (r % 2) * 128; x.fillStyle = `rgba(${r % 3 ? 0 : 255},${r % 3 ? 0 : 255},0,0.05)`; x.fillRect(0, y, w, 64); x.fillStyle = 'rgba(40,24,12,0.6)'; x.fillRect(0, y, w, 3); for (let s = -1; s < 3; s++) x.fillRect(off + s * 256, y, 3, 64);
    for (let i = 0; i < 30; i++) { x.strokeStyle = 'rgba(60,36,18,0.25)'; x.lineWidth = 1.5; x.beginPath(); const yy = y + 6 + R(r * 40 + i) * 54; x.moveTo(0, yy); x.bezierCurveTo(w * 0.3, yy + 3, w * 0.6, yy - 3, w, yy + 1); x.stroke(); } } });
  return pbr(c, c, { rep: [3, 3], rough: 0.55, ns: 2 }); }
const yearCache = {};
function calTex(year) { if (yearCache[year]) return yearCache[year]; const c = cvs(512, 640, (x, w, h) => { x.fillStyle = '#FBF7EE'; x.fillRect(0, 0, w, h); x.fillStyle = '#D8343F'; x.fillRect(0, 0, w, 150);
  x.fillStyle = '#FFFFFF'; x.font = FONT(900, 92); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(year), w / 2, 80);
  x.fillStyle = '#333'; x.font = FONT(800, 30); for (let r = 0; r < 5; r++) for (let d = 0; d < 7; d++) x.fillText(String(r * 7 + d + 1 <= 31 ? r * 7 + d + 1 : ''), 46 + d * 70, 210 + r * 86);
  x.strokeStyle = '#999'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); }); yearCache[year] = tex(c); return yearCache[year]; }
const tallyCache = {};
function tallyTex(n) { const key = n; if (tallyCache[key]) return tallyCache[key]; const c = cvs(768, 512, (x, w, h) => { x.fillStyle = '#23352F'; x.fillRect(0, 0, w, h); x.strokeStyle = '#B08850'; x.lineWidth = 22; x.strokeRect(11, 11, w - 22, h - 22);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#EDEDE0'; x.font = FONT(900, 56); x.fillText('LEFT', w * 0.27, 110); x.fillText('RIGHT', w * 0.73, 110);
  x.fillRect(w / 2 - 3, 70, 6, h - 130); x.font = FONT(900, 96); x.fillStyle = '#FFD23A'; x.fillText(n.toLocaleString('en-US') + (n >= 36500 ? '+' : ''), w * 0.27, 300); x.fillStyle = '#7FE08A'; x.fillText('0', w * 0.73, 300);
  x.font = FONT(800, 40); x.fillStyle = '#C9C9BC'; x.fillText('cracks', w * 0.27, 400); x.fillText('cracks', w * 0.73, 400); }); tallyCache[key] = tex(c); return tallyCache[key]; }
function handFilm(tick) { const c = cvs(384, 512, (x, w, h) => { x.fillStyle = '#0B1A2C'; x.fillRect(0, 0, w, h); x.strokeStyle = '#EAF4FF'; x.fillStyle = '#EAF4FF'; x.lineCap = 'round';
  const bx = w / 2, by = 420; x.lineWidth = 26; x.beginPath(); x.moveTo(bx - 40, by + 60); x.lineTo(bx - 30, by); x.moveTo(bx + 40, by + 60); x.lineTo(bx + 30, by); x.stroke();
  const fingers = [[-110, -0.55, 3], [-55, -0.12, 3], [0, 0, 3], [55, 0.12, 3], [105, 0.5, 3]];
  fingers.forEach(([dx, a, n], i) => { let px = bx + dx * 0.55, py = by - 10; const len = i === 0 ? [70, 55, 45] : [95, 62, 48]; const ang = i === 0 ? -0.9 : a;
    for (let s = 0; s < n; s++) { const nx = px + Math.sin(ang) * len[s], ny = py - Math.cos(ang) * len[s]; x.lineWidth = 20 - s * 4; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); x.beginPath(); x.arc(nx, ny, 9 - s * 1.5, 0, 7); x.fill(); px = nx + Math.sin(ang) * 10; py = ny - Math.cos(ang) * 10; } });
  if (tick) { x.fillStyle = '#2FBF5A'; x.beginPath(); x.arc(w - 70, 70, 52, 0, 7); x.fill(); x.strokeStyle = '#FFFFFF'; x.lineWidth = 16; x.beginPath(); x.moveTo(w - 96, 70); x.lineTo(w - 76, 92); x.lineTo(w - 42, 48); x.stroke(); } });
  return tex(c); }
function diploma() { const c = cvs(512, 384, (x, w, h) => { x.fillStyle = '#FBF5E4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#B08850'; x.lineWidth = 10; x.strokeRect(20, 20, w - 40, h - 40); x.fillStyle = '#5A4A3A'; x.font = FONT(900, 46); x.textAlign = 'center'; x.fillText('DIPLOMA', w / 2, 110);
  x.fillStyle = 'rgba(90,74,58,0.35)'; x.fillRect(90, 170, w - 180, 90); x.fillStyle = '#D8343F'; x.beginPath(); x.arc(w - 110, h - 90, 34, 0, 7); x.fill(); }); return tex(c); }

export function office(E) {
  const scene = new THREE.Scene(); const H = E.hdr?.['venice_sunset_1k'];
  scene.background = new THREE.Color('#BFE3F2'); if (H) { scene.environment = H.env; scene.environmentIntensity = 0.55; }
  const key = new THREE.DirectionalLight('#FFE2B8', 2.4); key.position.set(-3, 5, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 }); key.shadow.bias = -0.0004; scene.add(key);
  scene.add(new THREE.HemisphereLight('#FFF4E6', '#6E5A48', 0.55));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), planks()); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.name = 'ground'; scene.add(floor);
  const wallM = plaster('#5E9C8F'); const back = box(10, 3.4, 0.2, wallM, 0, 1.7, -2.5, scene); back.name = 'wall'; back.receiveShadow = true;
  const side = box(0.2, 3.4, 6, wallM, -4.0, 1.7, 0.4, scene); side.name = 'wall';
  box(10, 0.12, 0.06, std('#F2EEE4', 0.6), 0, 0.06, -2.37, scene).userData.noSolid = true;   // skirting
  // window (bright sky panel) on the back wall, left
  const win = box(1.4, 1.3, 0.05, new THREE.MeshBasicMaterial({ color: '#CFEFFF' }), -2.6, 1.85, -2.38, scene); win.userData.noSolid = true;
  const frameM = std('#F2EEE4', 0.5); [[0, 0.68, 1.5, 0.08], [0, -0.68, 1.5, 0.08], [-0.73, 0, 0.08, 1.44], [0.73, 0, 0.08, 1.44], [0, 0, 0.05, 1.3], [0, 0, 1.4, 0.05]].forEach(([dx, dy, w, h]) => box(w, h, 0.08, frameM, -2.6 + dx, 1.85 + dy, -2.34, scene).userData.noSolid = true);
  // desk + chair
  const wood = std('#6B4429', 0.55); const desk = new THREE.Group(); desk.position.set(0.9, 0, -1.4); desk.name = 'desk'; scene.add(desk);
  box(1.9, 0.07, 0.85, wood, 0, 0.76, 0, desk).name = 'desk'; box(0.06, 0.74, 0.8, wood, -0.9, 0.37, 0, desk).name = 'desk'; box(0.06, 0.74, 0.8, wood, 0.9, 0.37, 0, desk).name = 'desk'; box(1.8, 0.5, 0.04, wood, 0, 0.5, -0.38, desk).name = 'desk';
  box(0.32, 0.04, 0.24, std('#2A2A2A', 0.4), -0.5, 0.81, 0.1, desk); cyl(0.05, 0.05, 0.12, std('#D8D8D8', 0.3, 0.6), 0.6, 0.85, 0.05, desk);
  // wall calendar, tally board, lightbox, diploma
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshStandardMaterial({ map: calTex(1948), roughness: 0.8 })); cal.position.set(-1.1, 1.9, -2.38); cal.name = 'calendar'; cal.userData.noSolid = true; scene.add(cal);
  const tally = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshStandardMaterial({ map: tallyTex(0), roughness: 0.85 })); tally.position.set(0.85, 2.0, -2.38); tally.name = 'tally board'; tally.userData.noSolid = true; scene.add(tally);
  const lb = new THREE.Group(); lb.position.set(2.75, 1.85, -2.37); lb.name = 'lightbox'; scene.add(lb); box(1.6, 1.12, 0.08, std('#DADADA', 0.4, 0.3), 0, 0, 0, lb).userData.noSolid = true;
  const films = [-0.39, 0.39].map((x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.96), new THREE.MeshBasicMaterial({ map: handFilm(false), toneMapped: false })); m.position.set(x, 0, 0.05); m.userData.noSolid = true; lb.add(m); return m; });
  const filmTick = handFilm(true), filmPlain = films[0].material.map;
  const dip = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshStandardMaterial({ map: diploma(), roughness: 0.6 })); dip.position.set(-1.1, 1.0 + 0.2, -2.38); dip.userData.noSolid = true; scene.add(dip);
  box(0.68, 0.52, 0.03, std('#3A2A1A', 0.5), -1.1, 1.2, -2.395, scene).userData.noSolid = true;
  // plant in a pot (right corner)
  const pot = cyl(0.2, 0.15, 0.4, std('#C46A3A', 0.7), -3.5, 0.2, -1.9, scene); pot.name = 'plant';
  const pl = tree(scene, 0.42, 7); pl.position.set(-3.5, 0.3, -1.9); pl.traverse((o) => { if (o.isMesh) o.name = 'plant'; });
  return {
    scene, desk, cal, tally, films,
    setYear: (y) => { cal.material.map = calTex(y); cal.material.needsUpdate = true; },
    setTally: (n) => { tally.material.map = tallyTex(n); tally.material.needsUpdate = true; },
    setTicks: (a, b) => { films[0].material.map = a ? filmTick : filmPlain; films[1].material.map = b ? filmTick : filmPlain; films.forEach((f) => (f.material.needsUpdate = true)); },
  };
}

// ── gold trophy ──
export function trophy() { const pts = [[0, 0], [0.16, 0], [0.16, 0.04], [0.06, 0.07], [0.04, 0.2], [0.05, 0.24], [0.15, 0.3], [0.19, 0.46], [0.17, 0.5], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x, y));
  const m = new THREE.MeshPhysicalMaterial({ color: '#E8B83A', metalness: 1, roughness: 0.22, clearcoat: 0.6 }); const g = new THREE.Group(); g.name = 'trophy';
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), m); body.castShadow = true; g.add(body);
  [-1, 1].forEach((s) => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 10, 24, Math.PI * 1.2), m); h.position.set(s * 0.19, 0.38, 0); h.rotation.z = s > 0 ? -Math.PI * 0.6 : Math.PI * 0.4 + Math.PI; g.add(h); });
  g.traverse((o) => { if (o.isMesh) o.name = 'trophy'; }); return g; }
