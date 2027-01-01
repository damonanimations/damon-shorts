// Fridge kit (Damon Animations, 4 Dec 2026): "How does a fridge stay cold in a warm kitchen?"
// Everything is built in PROFILE: the fridge front faces -x (left of frame), its back faces +x (right of frame), so one camera
// looking along -z sees the open door + icy fog on the left and the hot coils on the right.
//   fridge()        -> kitchen fridge (0.7 deep x 1.8 tall x 0.75 wide), origin bottom centre, front at -x. .set({ door, fog, hot, t })
//                      door 0..1 swings the door open towards +z; fog pours out of the front; hot = glowing back coils + heat shimmer.
//                      .pts('front'|'back'|'all')
//   fridgeXray()    -> giant cut-away fridge in profile for the blueprint room (x -1.6..1.9, y 0..3.6): shelves with food, the
//                      evaporator pipe on the inside back wall, compressor (bottom back), condenser coils outside the back, and
//                      refrigerant dots looping (blue inside, red after the compressor). .set({ flow, absorb, squeeze, dump, food, t })
//   thermo()        -> wall thermometer (0.16 x 0.7), .set(k) mercury level 0..1
//   patentDesk(E)   -> a warm 1930 study: desk, lamp, chalkboard with equations, a pinned patent drawing of a fridge.
import * as THREE from 'three';
import { mat, canvasTex, sunlight } from './world.js';
import { rbox } from './road.js';
import { rnd } from './lib.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const INK = '#1F1C33';
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i });
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = true; if (parent) parent.add(c); return c; };
const ball = (r, m, x, y, z, parent) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); b.position.set(x, y, z); b.castShadow = true; if (parent) parent.add(b); return b; };
const plane = (w, h, m, parent) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.receiveShadow = true; if (parent) parent.add(p); return p; };
const toWorld = (obj, pts) => { obj.updateWorldMatrix(true, true); return pts.map((p) => p.clone().applyMatrix4(obj.matrixWorld)); };
let PUFF = null;
const puffTex = () => { if (PUFF) return PUFF; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); PUFF = new THREE.CanvasTexture(c); return PUFF; };
const zigzag = (x, y0, y1, z0, z1, n) => { const pts = []; for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; pts.push(V3(x, y, i % 2 ? z1 : z0)); } return pts; };

// ---------------------------------------------------------------- kitchen fridge (profile: front -x, back +x)
export function fridge() {
  const g = new THREE.Group(), D = 0.7, H = 1.8, W = 0.75;
  const body = mat({ color: '#9ED9CF', roughness: 0.35 }), inner = mat({ color: '#F4F7FA', roughness: 0.5 });
  // hollow cabinet: back wall, two sides, top, bottom; the front is the door
  box(0.05, H, W, body, D / 2 - 0.025, H / 2, 0, g).name = 'fridge back'; box(D, H, 0.05, body, 0, H / 2, -W / 2 + 0.025, g).name = 'fridge side';
  box(D, H, 0.05, body, 0, H / 2, W / 2 - 0.025, g).name = 'fridge side'; box(D, 0.05, W, body, 0, H - 0.025, 0, g); box(D, 0.08, W, body, 0, 0.04, 0, g);
  [0.55, 0.95, 1.3].forEach((y) => box(D - 0.1, 0.02, W - 0.1, new THREE.MeshStandardMaterial({ color: '#CFE8F7', transparent: true, opacity: 0.6 }), 0, y, 0, g));
  box(D - 0.06, 0.03, W - 0.08, inner, 0, 1.42, 0, g);   // freezer floor
  // food on the shelves
  const food = new THREE.Group(); g.add(food);
  rbox(0.1, 0.24, 0.1, mat({ color: '#FFFFFF' }), -0.1, 0.68, -0.18, food, 0.015); rbox(0.1, 0.05, 0.1, mat({ color: '#3C6FB6' }), -0.1, 0.81, -0.18, food, 0.01);
  [-0.05, 0.05, 0.15].forEach((z, i) => ball(0.05, mat({ color: ['#E2483A', '#6CC25A', '#F2C230'][i] }), 0.05, 1.0, z, food));
  cyl(0.12, 0.12, 0.1, mat({ color: '#F7D6E0' }), -0.05, 1.36, 0.1, food, 20);
  const lamp = new THREE.PointLight('#E8F4FF', 0, 1.8, 1.4); lamp.position.set(-0.1, 1.2, 0); g.add(lamp);
  // door hinged at the front edge nearest +z, swings towards +z
  const hinge = new THREE.Group(); hinge.position.set(-D / 2 - 0.02, 0, -W / 2); g.add(hinge);   // hinge on the far side: the door swings away from the camera
  const door = new THREE.Group(); hinge.add(door);
  rbox(0.06, H - 0.02, W, body, 0, H / 2, W / 2, door, 0.02).name = 'fridge door';
  rbox(0.04, 0.5, 0.04, mat({ color: '#C9CED6', metalness: 0.5 }), -0.06, 1.15, W - 0.08, door, 0.015);
  box(0.005, 0.02, W - 0.02, mat({ color: '#6FB8AE' }), -0.031, 1.43, W / 2, door);
  // condenser coils on the back (stand off 6 cm) + compressor
  const coilM = new THREE.MeshStandardMaterial({ color: '#3A2A2A', emissive: '#FF5A1A', emissiveIntensity: 0, roughness: 0.6, toneMapped: false });
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zigzag(D / 2 + 0.07, 0.3, 1.6, -0.28, 0.28, 14), false, 'catmullrom', 0.02), 160, 0.024, 6), coilM); coil.castShadow = true; g.add(coil); coil.userData.noSolid = true;
  for (let i = 0; i < 6; i++) box(0.012, 1.3, 0.012, coilM, D / 2 + 0.07, 0.95, -0.28 + i * 0.112, g).userData.noSolid = true;
  const comp = ball(0.12, mat({ color: '#2B2E3A' }), D / 2 + 0.1, 0.16, 0.15, g); comp.scale.set(1, 0.8, 1); comp.userData.noSolid = true;
  const heatL = new THREE.PointLight('#FF6A2A', 0, 2.4, 1.2); heatL.position.set(D / 2 + 0.35, 1.0, 0.45); g.add(heatL);
  // fog (front) and heat shimmer (back)
  const fog = [], shim = [];
  for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: '#E6F6FF', transparent: true, depthWrite: false, opacity: 0 })); s.userData.noSolid = true; g.add(s); fog.push(s); }
  for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: '#FF9A50', transparent: true, depthWrite: false, opacity: 0 })); s.userData.noSolid = true; g.add(s); shim.push(s); }
  g.set = ({ door: dk = 0, fog: fk = 0, hot = 0, t = 0 } = {}) => {
    hinge.rotation.y = -dk * 1.75; lamp.intensity = dk > 0.1 ? 3.5 : 0; coilM.emissiveIntensity = 3.5 * hot; heatL.intensity = 7 * hot;
    fog.forEach((s, i) => { const a = (t * 0.45 + rnd(i * 3.3)) % 1; s.position.set(-D / 2 - 0.15 - a * 0.9, 1.3 - a * 1.1 + rnd(i) * 0.2, (rnd(i * 7) - 0.5) * 0.7 + a * 0.3); const sc = 0.45 + a * 0.9; s.scale.set(sc, sc * 0.8, 1); s.material.opacity = fk * 0.9 * Math.sin(Math.PI * a); });
    shim.forEach((s, i) => { const a = (t * 0.6 + rnd(i * 5.1)) % 1; s.position.set(D / 2 + 0.12 + a * 0.2, 0.6 + a * 1.7, (rnd(i * 3) - 0.5) * 0.6 + 0.1); const sc = 0.18 + a * 0.4; s.scale.set(sc, sc * 1.4, 1); s.material.opacity = hot * 0.6 * Math.sin(Math.PI * a); });
    return g; };
  g.pts = (w = 'all') => toWorld(g, w === 'back' ? [V3(D / 2, 0.2, -0.3), V3(D / 2 + 0.1, 1.7, 0.3)] : w === 'front' ? [V3(-D / 2 - 0.1, 0.1, -W / 2), V3(-D / 2 - 0.1, H, W / 2)]
    : [V3(-D / 2 - 0.1, 0, -W / 2), V3(D / 2 + 0.12, 0, W / 2), V3(-D / 2, H, 0), V3(D / 2, H, 0)]);
  g.D = D; g.H = H; g.W = W; g.set({}); return g;
}

// ---------------------------------------------------------------- giant cut-away fridge (profile) for the blueprint room
export function fridgeXray() {
  const g = new THREE.Group(), x0 = -1.4, x1 = 1.2, H = 3.6;   // inside: x0..x1; back wall at x1; outside-back zone x1..1.9
  const edgeBox = (w, h, d, x, y, z, col = '#7FD8FF') => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: col })); e.position.set(x, y, z); g.add(e); };
  const ghost = new THREE.MeshStandardMaterial({ color: '#6FB8FF', emissive: '#2A5FB8', emissiveIntensity: 0.3, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const shell = box(x1 - x0 + 0.2, H, 1.2, ghost, (x0 + x1) / 2, H / 2, -0.4, g); shell.castShadow = false; shell.userData.noSolid = true; edgeBox(x1 - x0 + 0.2, H, 1.2, (x0 + x1) / 2, H / 2, -0.4);
  const shelfM = new THREE.MeshStandardMaterial({ color: '#BFE8FF', transparent: true, opacity: 0.5, depthWrite: false });
  [1.05, 1.95].forEach((y) => { const s = box(x1 - x0 - 0.3, 0.04, 0.9, shelfM, (x0 + x1) / 2 - 0.1, y, -0.4, g); s.userData.noSolid = true; s.castShadow = false; });
  // food that glows hot then cools
  const foodM = [];
  const item = (mk) => { const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FF6A2A', emissiveIntensity: 0, roughness: 0.4 }); foodM.push(m); return mk(m); };
  item((m) => { m.color.set('#E2483A'); ball(0.22, m, -0.8, 1.29, -0.2, g); });
  item((m) => { m.color.set('#FFFFFF'); rbox(0.36, 0.7, 0.36, m, -0.1, 1.42, -0.3, g, 0.04); });
  item((m) => { m.color.set('#F7D6E0'); cyl(0.38, 0.38, 0.32, m, -0.5, 2.13, -0.3, g, 28); });
  item((m) => { m.color.set('#6CC25A'); ball(0.2, m, 0.35, 2.17, -0.2, g); });
  // the loop: evaporator zigzag on the inside back wall -> down to the compressor -> condenser zigzag outside the back -> valve -> back up
  const ev = []; for (let i = 0; i <= 8; i++) ev.push(V3(x1 - 0.15 - (i % 2) * 0.22, 3.25 - i * 0.12, 0.2));
  const compP = V3(1.55, 0.35, 0.2);
  const cd = []; for (let i = 0; i <= 10; i++) cd.push(V3(1.55 + (i % 2) * 0.26, 0.75 + i * 0.22, 0.2));
  const loop = [...ev, V3(x1 - 0.2, 2.1, 0.2), V3(x1 - 0.1, 0.6, 0.2), V3(1.3, 0.35, 0.2), compP, ...cd, V3(1.7, 3.3, 0.2), V3(1.3, 3.45, 0.2), V3(x1 - 0.15, 3.35, 0.2)];
  const curve = new THREE.CatmullRomCurve3(loop, true, 'catmullrom', 0.05);
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 400, 0.045, 8, true), new THREE.MeshStandardMaterial({ color: '#9AA1AC', metalness: 0.4, roughness: 0.4 })); pipe.userData.noSolid = true; g.add(pipe);
  const comp = new THREE.Group(); comp.position.copy(compP).add(V3(0, -0.05, -0.1)); g.add(comp);
  const cb = ball(0.32, mat({ color: '#2B2E3A', roughness: 0.4 }), 0, 0, 0, comp); cb.scale.set(1, 0.85, 1);
  const cGlow = ball(0.1, glow('#FF6A2A', 0), 0.0, 0.18, 0.28, comp);
  // the flowing dots
  const N = 180, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }), N); dots.userData.noSolid = true; g.add(dots);
  const heatN = 50, hd = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 8, 6), new THREE.MeshBasicMaterial({ color: '#FF8A3A', toneMapped: false }), heatN); hd.userData.noSolid = true; g.add(hd);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1), cBlue = new THREE.Color('#5AD8FF'), cRed = new THREE.Color('#FF5A3A'), cMid = new THREE.Color();
  const uComp = 0.36, uCondEnd = 0.86;   // where along the loop the compressor and the end of the condenser are (approx.)
  const foodPos = [V3(-0.8, 1.29, 0), V3(-0.1, 1.5, 0), V3(-0.5, 2.15, 0), V3(0.35, 2.17, 0)];
  g.set = ({ flow = 0, absorb = 0, squeeze = 0, dump = 0, food = 1, t = 0 } = {}) => {
    foodM.forEach((m) => (m.emissiveIntensity = 1.4 * food));
    const pulse = squeeze * (0.5 + 0.5 * Math.sin(t * 16)); comp.scale.setScalar(1 + 0.12 * pulse); cGlow.material.emissiveIntensity = 3 * squeeze;
    for (let i = 0; i < N; i++) { const u = ((i / N) + t * 0.09) % 1; const p = curve.getPointAt(u); p.z += 0.03;
      const hot = u > uComp && u < uCondEnd ? 1 - Math.max(0, (u - (uCondEnd - 0.2)) / 0.2) : 0; cMid.copy(cBlue).lerp(cRed, hot * Math.max(squeeze, dump));
      sv.setScalar(flow > 0 ? 1 : 0); m4.compose(p, q, sv); dots.setMatrixAt(i, m4); dots.setColorAt(i, cMid); }
    dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
    for (let i = 0; i < heatN; i++) { const a = ((i / heatN) * 3 + t * 0.7) % 1; let p, s = 0;
      if (i < 30 && absorb > 0) { const f = foodPos[i % 4], tgt = V3(x1 - 0.25, 2.6 + (i % 4) * 0.15, 0.25); p = f.clone().lerp(tgt, a); p.z = 0.35; s = absorb * Math.sin(Math.PI * a); }
      else if (i >= 30 && dump > 0) { const y = 0.9 + ((i - 30) % 10) * 0.22; p = V3(1.95 + a * 0.9, y + a * 0.3, 0.25); s = dump * Math.sin(Math.PI * a); }
      else { p = V3(0, -50, 0); }
      sv.setScalar(s); m4.compose(p, q, sv); hd.setMatrixAt(i, m4); }
    hd.instanceMatrix.needsUpdate = true; return g; };
  g.pts = (w = 'all') => toWorld(g, w === 'back' ? [V3(0.9, 0.0, 0), V3(2.4, 3.6, 0)] : w === 'inside' ? [V3(x0, 0.6, 0), V3(x1, 3.4, 0)] : [V3(x0 - 0.15, 0, 0), V3(2.3, 0, 0), V3(x0 - 0.15, H, 0), V3(2.3, H, 0)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- wall thermometer
export function thermo() {
  const g = new THREE.Group();
  const face = canvasTex('thermo', 128, 512, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(4, 4, 120, 504, 40); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke();
    c.fillStyle = INK; for (let i = 0; i < 9; i++) c.fillRect(84, 60 + i * 44, 24, 5); c.fillStyle = '#3C6FB6'; c.fillRect(84, 412, 24, 6); c.fillStyle = '#D8343F'; c.fillRect(84, 60, 24, 6); });
  const p = plane(0.18, 0.72, mat({ map: face }), g); p.userData.noSolid = true;
  const tube = plane(0.03, 0.52, mat({ color: '#EDEDED' }), g); tube.position.set(-0.02, 0.04, 0.002); tube.userData.noSolid = true;
  const merc = plane(0.026, 1, glow('#E2483A', 0.6), g); merc.userData.noSolid = true;
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.035, 20), glow('#E2483A', 0.6)); bulb.position.set(-0.02, -0.26, 0.003); g.add(bulb);
  g.set = (k) => { const h = 0.06 + 0.44 * Math.max(0, Math.min(1, k)); merc.scale.y = h; merc.position.set(-0.02, -0.24 + h / 2, 0.003); return g; };
  g.set(0.3); return g;
}

// ---------------------------------------------------------------- a 1930 study: chalkboard + patent drawing of a fridge
export function patentDesk(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#6B5440');
  const sun = sunlight(scene, E, { col: '#FFE2B0', i: 1.9, pos: [2, 5, 5], target: [0, 1.2, 0], box: 5, sky: '#F7E6C8', ground: '#5A4030', hemi: 1.3, env: 0.25 });
  const lampL = new THREE.PointLight('#FFD27A', 2, 3, 1.8); lampL.position.set(0.6, 1.4, 0.6); scene.add(lampL);
  const wall = plane(10, 5, mat({ color: '#B89A72', roughness: 0.9 }), scene); wall.position.set(0, 2.5, -0.6); wall.name = 'wall';
  const floor = plane(10, 10, mat({ color: '#6B4A33', roughness: 0.9 }), scene); floor.rotation.x = -Math.PI / 2; floor.name = 'floor';
  const board = canvasTex('chalk', 1024, 640, (c) => { c.fillStyle = '#2E4A3A'; c.fillRect(0, 0, 1024, 640); c.strokeStyle = '#8A6A44'; c.lineWidth = 30; c.strokeRect(0, 0, 1024, 640);
    c.fillStyle = 'rgba(255,255,255,0.88)'; c.font = '700 110px "DejaVu Serif", serif'; c.fillText('E = mc²', 90, 200); c.font = '600 54px "DejaVu Serif", serif';
    c.fillText('Q = m · L', 560, 330); c.fillText('P₁V₁ = P₂V₂', 110, 420); c.fillText('ΔT  →  0', 600, 520);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(120, 520); c.bezierCurveTo(250, 460, 360, 600, 480, 500); c.stroke(); });
  const bp = plane(2.4, 1.5, mat({ map: board, roughness: 0.9 }), scene); bp.position.set(-0.5, 1.9, -0.58);
  const pat = canvasTex('patent', 512, 680, (c) => { c.fillStyle = '#F4EBD0'; c.fillRect(0, 0, 512, 680); c.fillStyle = INK; c.textAlign = 'center'; c.font = '800 40px "DejaVu Serif", serif'; c.fillText('PATENT', 256, 70); c.font = '600 26px "DejaVu Serif", serif'; c.fillText('REFRIGERATION', 256, 112); c.fillText('Nov. 11, 1930', 256, 150);
    c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(150, 190, 210, 380); c.beginPath(); c.moveTo(150, 330); c.lineTo(360, 330); c.stroke(); for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(380, 210 + i * 44); c.lineTo(420, 232 + i * 44); c.lineTo(380, 254 + i * 44); c.stroke(); }
    c.beginPath(); c.arc(395, 600, 28, 0, 7); c.stroke(); c.font = '500 20px "DejaVu Serif", serif'; c.fillText('Fig. 1', 256, 640); });
  const pp = plane(0.62, 0.82, mat({ map: pat, roughness: 0.8 }), scene); pp.position.set(1.25, 1.75, -0.57); pp.rotation.z = -0.04;
  box(0.04, 0.04, 0.02, glow('#D8343F', 0.5), 1.25, 2.12, -0.555, scene);
  const desk = new THREE.Group(); desk.position.set(0.3, 0, 0.2); scene.add(desk);
  rbox(2.0, 0.06, 0.8, mat({ color: '#7A4E2E', roughness: 0.6 }), 0, 0.78, 0, desk, 0.02).name = 'desk';
  [[-0.9, -0.32], [0.9, -0.32], [-0.9, 0.32], [0.9, 0.32]].forEach(([x, z]) => box(0.06, 0.75, 0.06, mat({ color: '#5A3820' }), x, 0.375, z, desk));
  cyl(0.08, 0.1, 0.03, mat({ color: '#2B2E3A' }), 0.6, 0.83, -0.1, desk); cyl(0.012, 0.012, 0.45, mat({ color: '#2B2E3A' }), 0.6, 1.05, -0.1, desk); const shade = cyl(0.03, 0.14, 0.14, mat({ color: '#2E8B57' }), 0.6, 1.3, -0.05, desk); shade.rotation.x = 0.4;
  const paper = plane(0.4, 0.3, mat({ color: '#F4EBD0' }), desk); paper.rotation.x = -Math.PI / 2; paper.position.set(-0.2, 0.815, 0.05); paper.rotation.z = 0.2;
  cyl(0.008, 0.008, 0.18, mat({ color: '#2B2E3A' }), 0.05, 0.82, 0.12, desk).rotation.z = Math.PI / 2.3;
  return { scene, sun, patentPts: () => [V3(0.9, 1.3, -0.57), V3(1.6, 2.2, -0.57)], boardPts: () => [V3(-1.7, 1.15, -0.58), V3(0.7, 2.65, -0.58)] };
}
