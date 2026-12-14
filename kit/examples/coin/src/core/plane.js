// Plane kit (Damon Animations, 5 Dec 2026): "How does a plane that heavy stay in the air?"
//   airport(E)    -> sunny airport: runway along x (y 0, z -6..6) with markings, grass, a control tower, terminal, windsock,
//                    distant trees. .lines(t, on) draws speed streaks along the runway.
//   jet()         -> chunky toy-style jumbo jet, nose +x, origin = ground under the main gear when the wheels are down.
//                    .set({ gear, pitch, flame, t }) gear 1 down .. 0 folded away (doors close); pitch = nose-up angle.
//                    .gearPt(side) world point at the bottom of a main-gear wheel (side -1/+1 = -z/+z).
//                    .pts('all'|'gear'|'wing')
//   wingXray()    -> blueprint: a giant wing cross-section tilted up at the front, air dots streaming past and getting
//                    pushed DOWN behind it, a big glowing LIFT arrow. .set({ air, tilt, lift, speed, t })
//   carHand(E)    -> bright street with a red car side-on and a cartoon arm out of the window; .set({ tilt, air, t })
//   wingTest(E)   -> test hangar: a long wing clamped to a block, bending upward in segments, yellow pull cables,
//                    a tall ruler marked in metres. .set({ bend, t })  (bend 1 = tip up ~8 m)
import * as THREE from 'three';
import { mat, canvasTex, sky, sunlight, clouds, tree } from './world.js';
import { rbox } from './road.js';
import { rnd } from './lib.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: false });
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 24) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const ball = (r, m, x, y, z, parent) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); b.position.set(x, y, z); b.castShadow = true; if (parent) parent.add(b); return b; };
const plane = (w, h, m, parent) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.receiveShadow = true; if (parent) parent.add(p); return p; };
const toWorld = (obj, pts) => { obj.updateWorldMatrix(true, true); return pts.map((p) => p.clone().applyMatrix4(obj.matrixWorld)); };

// ---------------------------------------------------------------- airport
export function airport(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#2F86E6', horizon: '#CFEFFF', ground: '#79C25A', r: 600 });
  const sun = sunlight(scene, E, { col: '#FFF1D6', i: 2.8, pos: [10, 22, 16], target: [0, 0, 0], box: 30, sky: '#CFE6FF', ground: '#79C25A', hemi: 1.3, env: 0.3 });
  clouds(scene, [[-90, 60, -300, 30], [70, 80, -340, 40], [180, 70, -320, 32]]);
  const grassT = canvasTex('apgrass', 512, 512, (c) => { c.fillStyle = '#6CC25A'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { c.fillStyle = rnd(i) > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(40,110,40,0.25)'; c.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 512, 2, 6); } }, [80, 80]);
  const grass = plane(800, 800, mat({ map: grassT, roughness: 0.95 }), scene); grass.rotation.x = -Math.PI / 2; grass.name = 'grass';
  const rwT = canvasTex('runway', 1024, 256, (c) => { c.fillStyle = '#4A4E5E'; c.fillRect(0, 0, 1024, 256); c.fillStyle = '#F4EFE4'; for (let x = 0; x < 1024; x += 160) c.fillRect(x, 120, 90, 14); c.fillRect(0, 10, 1024, 8); c.fillRect(0, 238, 1024, 8); }, [16, 1]);
  const rw = plane(400, 12, mat({ map: rwT, roughness: 0.9 }), scene); rw.rotation.x = -Math.PI / 2; rw.position.y = 0.01; rw.name = 'runway';
  // control tower + terminal (far side, z -40)
  const tw = new THREE.Group(); tw.position.set(30, 0, -45); scene.add(tw);
  cyl(2.2, 2.6, 22, mat({ color: '#F4EFE4' }), 0, 11, 0, tw, 20); cyl(4.6, 3.6, 4, mat({ color: '#3C6FB6' }), 0, 24, 0, tw, 12); cyl(4.8, 4.8, 0.8, mat({ color: '#F4EFE4' }), 0, 26.4, 0, tw, 12);
  const term = box(80, 10, 14, mat({ color: '#E8E2D4' }), -30, 5, -60, scene); void term;
  const glassT = canvasTex('termglass', 512, 64, (c) => { c.fillStyle = '#7FB8E0'; c.fillRect(0, 0, 512, 64); c.fillStyle = 'rgba(255,255,255,0.5)'; for (let x = 0; x < 512; x += 32) c.fillRect(x, 0, 3, 64); });
  const tg = plane(78, 5, mat({ map: glassT, roughness: 0.2 }), scene); tg.position.set(-30, 6, -52.9);
  const ws = new THREE.Group(); ws.position.set(-14, 0, 9); scene.add(ws); cyl(0.08, 0.08, 6, mat({ color: '#C9CED6' }), 0, 3, 0, ws, 8);
  const sock = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.4, 12, 1, true), mat({ color: '#FF7A2E', side: THREE.DoubleSide })); sock.rotation.z = Math.PI / 2; sock.position.set(1.2, 5.8, 0); ws.add(sock);
  [[-60, -30, 2.2], [-20, -35, 1.8], [60, -30, 2.4], [90, -40, 2.0], [-90, 30, 2.2], [40, 40, 2.6]].forEach(([x, z, s], i) => { const t = tree(s, i % 2 ? '#3E9A4A' : '#4E9A3C'); t.position.set(x, 0, z); scene.add(t); });
  // speed streaks
  const N = 40, sm = new THREE.InstancedMesh(new THREE.BoxGeometry(3, 0.04, 0.12), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.7 }), N); sm.userData.noSolid = true; scene.add(sm);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1);
  const lines = (t, on = 1, x0 = 0) => { for (let i = 0; i < N; i++) { const u = ((i / N) * 7 + t * 2.2) % 1; sv.setScalar(on ? 1 : 0); m4.compose(V3(x0 + 30 - u * 60, 0.05 + (i % 4) * 0.6, (rnd(i * 3) - 0.5) * 14), q, sv); sm.setMatrixAt(i, m4); } sm.instanceMatrix.needsUpdate = true; };
  lines(0, 0);
  return { scene, sun, lines };
}

// ---------------------------------------------------------------- the jet
export function jet() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const white = mat({ color: '#F6F6F9', roughness: 0.35 }), blue = mat({ color: '#3C6FB6', roughness: 0.35 }), red = mat({ color: '#D8343F', roughness: 0.4 }), grey = mat({ color: '#9AA1AC', roughness: 0.4, metalness: 0.3 }), dark = mat({ color: '#2B2E3A', roughness: 0.6 });
  const FY = 4.2;                               // fuselage centre height with the gear down
  const fus = cyl(1.7, 1.7, 22, white, 0, FY, 0, body, 32); fus.rotation.z = Math.PI / 2; fus.name = 'fuselage';
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.7, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), white); nose.rotation.z = -Math.PI / 2; nose.scale.set(1, 1.7, 1); nose.position.set(11, FY, 0); nose.castShadow = true; body.add(nose); nose.name = 'nose';
  const tail = new THREE.Mesh(new THREE.ConeGeometry(1.7, 6, 32), white); tail.rotation.z = Math.PI / 2; tail.position.set(-14, FY + 0.3, 0); tail.scale.set(1, 1, 0.9); tail.castShadow = true; body.add(tail); tail.name = 'tail cone';
  // cheat line + windows
  const winT = canvasTex('jetwin', 1024, 64, (c) => { c.fillStyle = '#F6F6F9'; c.fillRect(0, 0, 1024, 64); c.fillStyle = '#3C6FB6'; c.fillRect(0, 44, 1024, 14); c.fillStyle = '#2B4A6A'; for (let x = 20; x < 1000; x += 34) { c.beginPath(); c.roundRect(x, 12, 16, 22, 6); c.fill(); } });
  [-1, 1].forEach((s) => { const wp = plane(20, 1.2, mat({ map: winT, roughness: 0.3 }), body); wp.position.set(0, FY + 0.45, s * 1.705); if (s < 0) wp.rotation.y = Math.PI; wp.userData.noSolid = true; });
  const ck = canvasTex('cockpit', 128, 64, (c) => { c.fillStyle = '#F6F6F9'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#2B4A6A'; c.beginPath(); c.roundRect(10, 16, 108, 30, 10); c.fill(); });
  [-1, 1].forEach((s) => { const cp = plane(1.6, 0.8, mat({ map: ck }), body); cp.position.set(11.9, FY + 0.75, s * 1.25); cp.rotation.y = s * 0.9 + (s < 0 ? Math.PI : 0); cp.userData.noSolid = true; });
  // wings (swept boxes), tilted a little nose-up, with engines underneath
  const wingShape = new THREE.Shape(); wingShape.moveTo(0, 0); wingShape.lineTo(3.4, 0); wingShape.lineTo(-2.6, 15); wingShape.lineTo(-4.4, 15); wingShape.lineTo(-3.6, 0);
  [-1, 1].forEach((s) => { const geo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.36, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); const w = new THREE.Mesh(geo, white); w.rotation.x = s > 0 ? -Math.PI / 2 : Math.PI / 2; w.position.set(1.2, FY - 0.9 + (s > 0 ? 0 : 0.36), s * 1.2); w.castShadow = true; body.add(w); w.name = 'wing';
    const tipFlag = box(0.6, 0.06, 0.4, red, -3.2, FY - 0.7, s * 16.1, body); void tipFlag;
    [5.5, 10].forEach((d, k) => { const ex = 0.5 - d * 0.4; const eng = new THREE.Group(); eng.position.set(ex + 1.2, FY - 1.9, s * (1.2 + d)); body.add(eng);
      const nac = cyl(0.95, 0.8, 4.0, grey, 0, 0, 0, eng, 24); nac.rotation.z = Math.PI / 2; nac.name = 'engine';
      const fan = cyl(0.8, 0.8, 0.05, dark, 2.03, 0, 0, eng, 24); fan.rotation.z = Math.PI / 2; const ex2 = cyl(0.5, 0.5, 0.05, glow('#FF8A2E', 0), -2.03, 0, 0, eng, 20); ex2.rotation.z = Math.PI / 2; ex2.name = 'exhaust'; eng.userData.ex = ex2;
      box(0.3, 1.0, 0.25, grey, 0.4, 0.8, 0, eng); void k; }); });
  // tail fin + stabilisers
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(3.4, 0); fin.lineTo(0.6, 5.2); fin.lineTo(-1.0, 5.2);
  const finM = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.3, bevelEnabled: false }), blue); finM.position.set(-15.6, FY + 1.2, -0.15); finM.castShadow = true; body.add(finM); finM.name = 'tail fin';
  [-1, 1].forEach((s) => { const st = box(2.6, 0.2, 5.2, white, -14.6, FY + 0.6, s * 2.8, body); st.rotation.y = s * 0.3; });
  // landing gear: nose gear + two main gears (side -1/+1), each folds up into the belly; belly doors
  const gears = [];
  const mkGear = (x, z, main) => { const pivot = new THREE.Group(); pivot.position.set(x, FY - 1.55, z); body.add(pivot);
    const L = FY - 1.55 - 0.55; const strut = cyl(0.14, 0.14, L, grey, 0, -L / 2, 0, pivot, 12); strut.name = 'gear strut';
    const ws = main ? [-0.45, 0.45] : [0]; ws.forEach((dz) => { const wh = cyl(0.55, 0.55, 0.4, dark, 0, -L, dz, pivot, 24); wh.rotation.x = Math.PI / 2; wh.name = 'wheel'; const hub = cyl(0.25, 0.25, 0.42, grey, 0, -L, dz, pivot, 16); hub.rotation.x = Math.PI / 2; });
    gears.push({ pivot, L, main }); return pivot; };
  const gn = mkGear(9.0, 0, false); const gl = mkGear(-0.8, -1.25, true), gr = mkGear(-0.8, 1.25, true);
  const doors = [-1, 1].map((s) => { const d = box(2.2, 0.08, 1.0, white, -0.8, FY - 1.55, s * 1.25, body); d.visible = false; return d; });
  g.set = ({ gear = 1, pitch = 0, flame = 0, t = 0 } = {}) => {
    gears.forEach((gg) => { gg.pivot.rotation.z = (1 - gear) * (Math.PI / 2) * (gg.main ? -1 : 1); gg.pivot.visible = gear > 0.02; });
    doors.forEach((d) => (d.visible = gear < 0.05));
    body.rotation.z = pitch; body.traverse((o) => { if (o.userData.ex) o.userData.ex.material.emissiveIntensity = flame * (2.5 + Math.sin(t * 40) * 0.5); });
    return g; };
  g.gearPt = (side = 1) => { const p = side > 0 ? gr : gl; const gg = gears.find((x) => x.pivot === p); return toWorld(p, [V3(0, -gg.L - 0.55, 0)])[0]; };
  g.strutPt = (side = 1, f = 0.5) => { const p = side > 0 ? gr : gl; const gg = gears.find((x) => x.pivot === p); return toWorld(p, [V3(0, -gg.L * f, 0)])[0]; };
  g.nosePt = (f = 0.5) => { const gg = gears[0]; return toWorld(gn, [V3(0, -gg.L * f, 0)])[0]; };
  g.pts = (w = 'all') => toWorld(body, w === 'nose' ? [V3(13.2, FY + 1.7, 0), V3(6.5, FY - 1.7, 1.7), V3(6.5, FY + 1.7, -1.7)] : w === 'gear' ? [V3(-2.5, 0, 2.2), V3(1.2, FY - 1.4, 2.2), V3(-2.5, FY - 1.4, 0), V3(1.2, 0, -2.2)]
    : w === 'wing' ? [V3(1.2, FY - 1, 1.2), V3(-4.4, FY - 1, 16.2), V3(-2.6, FY - 1, 16.2), V3(4.6, FY - 1, 1.2)]
    : [V3(13.5, FY, 0), V3(-17, FY + 6, 0), V3(-2.5, FY - 1, 16.5), V3(-2.5, FY - 1, -16.5), V3(0, 0, 0)]);
  g.FY = FY; g.set({}); return g;
}

// ---------------------------------------------------------------- wing x-ray: air pushed down, wing pushed up
export function wingXray() {
  const g = new THREE.Group(), wing = new THREE.Group(); wing.position.set(0, 2.2, 0); wing.scale.setScalar(1.5); g.add(wing);
  const af = new THREE.Shape(); const pts = [];
  for (let i = 0; i <= 40; i++) { const x = i / 40; const yt = 0.6 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4); pts.push([x, yt + 0.06 * Math.sin(Math.PI * x)]); }
  af.moveTo(0, 0); pts.forEach(([x, y]) => af.lineTo(x * 4, y * 4)); for (let i = 40; i >= 0; i--) { const [x, y] = pts[i]; af.lineTo(x * 4, (-y * 0.5 + 0.06 * Math.sin(Math.PI * x)) * 4); }
  const wm = new THREE.Mesh(new THREE.ExtrudeGeometry(af, { depth: 1.2, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#BFE8FF', emissive: '#3A7FC8', emissiveIntensity: 0.5, roughness: 0.3 })); wm.position.set(-2, 0, -0.6); wing.add(wm); wm.name = 'wing section';
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(wm.geometry, 30), new THREE.LineBasicMaterial({ color: '#FFFFFF' })); edges.position.copy(wm.position); wing.add(edges);
  // air dots: streamlines that bend round the wing and leave angled DOWN
  const N = 220, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 8, 6), new THREE.MeshBasicMaterial({ color: '#9FEAFF', toneMapped: false }), N); dots.userData.noSolid = true; g.add(dots);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1);
  // lift arrow
  const arrow = new THREE.Group(); arrow.position.set(0.2, 2.6, 0.9); g.add(arrow); const am = glow('#FFD45A', 1.8);
  cyl(0.11, 0.11, 1.6, am, 0, 0.8, 0, arrow, 12); const head = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 16), am); head.position.y = 1.9; arrow.add(head); arrow.userData.noSolid = true;
  const lab = document.createElement('canvas'); lab.width = 512; lab.height = 160; const lx = lab.getContext('2d'); lx.font = '900 110px Inter'; lx.fillStyle = '#FFD45A'; lx.textAlign = 'center'; lx.textBaseline = 'middle'; lx.fillText('LIFT', 256, 82);
  const lt = new THREE.CanvasTexture(lab); lt.colorSpace = THREE.SRGBColorSpace; const lp = plane(1.6, 0.5, new THREE.MeshBasicMaterial({ map: lt, transparent: true, toneMapped: false }), arrow); lp.position.set(1.3, 1.4, 0); lp.userData.noSolid = true;
  g.set = ({ air = 1, tilt = 0.2, lift = 0, speed = 1, t = 0 } = {}) => {
    wing.rotation.z = tilt; wing.position.y = 2.2 + lift * 0.35; arrow.visible = lift > 0.02; arrow.scale.setScalar(Math.max(0.01, lift)); arrow.position.y = 2.6 + lift * 0.35;
    for (let i = 0; i < N; i++) { const lane = (i % 11) - 5, y0 = 2.2 + lane * 0.36, u = ((i / N) * 6 + t * 0.35 * speed) % 1, x = -4.5 + u * 9;
      const near = Math.exp(-((y0 - 2.2) ** 2) / 3.0), bend = x > -2 ? -Math.min(1, (x + 2) / 6) * 1.6 * tilt * 4 * near : 0, bump = Math.exp(-(x * x) / 3) * 0.5 * Math.sign(lane || 1) * near;
      sv.setScalar(air * (u < 0.05 ? u / 0.05 : u > 0.95 ? (1 - u) / 0.05 : 1)); m4.compose(V3(x, y0 + bend + bump, 0.9), q, sv); dots.setMatrixAt(i, m4); }
    dots.instanceMatrix.needsUpdate = true; return g; };
  g.pts = () => toWorld(g, [V3(-3.8, 0.6, 0), V3(3.8, 0.6, 0), V3(-3.8, 4.6, 0), V3(3.8, 4.6, 0)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- arm out of a car window
export function carHand(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#2F86E6', horizon: '#CFEFFF', ground: '#79C25A', r: 420 });
  const sun = sunlight(scene, E, { col: '#FFF1D6', i: 2.7, pos: [6, 12, 9], target: [0, 1, 0], box: 8, sky: '#CFE6FF', ground: '#79C25A', hemi: 1.3, env: 0.3 });
  clouds(scene, [[-70, 55, -250, 28], [80, 70, -300, 36]]);
  const roadT = canvasTex('chroad', 512, 128, (c) => { c.fillStyle = '#4A4E5E'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#F4EFE4'; for (let x = 0; x < 512; x += 128) c.fillRect(x, 60, 70, 8); }, [30, 1]);
  const road = plane(400, 8, mat({ map: roadT, roughness: 0.9 }), scene); road.rotation.x = -Math.PI / 2; road.position.z = -1; road.name = 'road';
  const grassT = canvasTex('chgrass', 256, 256, (c) => { c.fillStyle = '#6CC25A'; c.fillRect(0, 0, 256, 256); }, [1, 1]);
  const gr = plane(400, 200, mat({ map: grassT }), scene); gr.rotation.x = -Math.PI / 2; gr.position.set(0, -0.01, -60);
  const trees = []; for (let i = 0; i < 14; i++) { const t = tree(1.4 + rnd(i) * 0.6, i % 2 ? '#3E9A4A' : '#4E9A3C'); t.position.set(-60 + i * 9, 0, -9 - rnd(i * 3) * 4); scene.add(t); trees.push(t); }
  // car: red, side-on, nose towards +x, passenger window on the camera side (+z)
  const car = new THREE.Group(); car.position.set(0, 0, -0.4); scene.add(car); const redM = mat({ color: '#D8343F', roughness: 0.35 });
  rbox(4.4, 0.9, 1.9, redM, 0, 0.85, 0, car, 0.25).name = 'car body'; rbox(2.4, 0.8, 1.7, redM, -0.3, 1.65, 0, car, 0.25).name = 'car roof';
  const winM = mat({ color: '#2B4A6A', roughness: 0.15 }); [[-0.9, 0.9], [0.45, 1.0]].forEach(([x, w]) => { const wp = plane(w, 0.55, winM, car); wp.position.set(x, 1.68, 0.86); });
  const wheels = []; [-1.4, 1.4].forEach((x) => { const w = cyl(0.42, 0.42, 0.3, mat({ color: '#1F1C33' }), x, 0.42, 0.95, car, 20); w.rotation.x = Math.PI / 2; wheels.push(w); });
  // the arm: sleeve (blue stripes) out of the front window, a cartoon hand on the end
  const arm = new THREE.Group(); arm.position.set(0.45, 1.55, 0.95); car.add(arm);
  const sleeveT = canvasTex('sleeve', 128, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#5A8FD6' : '#3C6FB6'; c.fillRect(0, i * 8, 128, 8); } });
  const sl = cyl(0.12, 0.12, 0.7, mat({ map: sleeveT }), 0, 0, 0.35, arm, 16); sl.rotation.x = Math.PI / 2;
  const handG = new THREE.Group(); handG.position.set(0, 0, 0.8); handG.scale.setScalar(1.8); arm.add(handG); const skin = mat({ color: '#F7C8A8', roughness: 0.6 });
  const palm = ball(0.2, skin, 0, 0, 0.12, handG); palm.scale.set(1.3, 0.35, 1.0); palm.name = 'hand';
  [-0.16, -0.06, 0.04, 0.14].forEach((x) => { const f = cyl(0.04, 0.04, 0.2, skin, 0.24, 0, x + 0.12, handG, 8); f.rotation.z = Math.PI / 2; });
  const th = cyl(0.045, 0.045, 0.14, skin, 0.05, 0, -0.08, handG, 8); th.rotation.x = Math.PI / 2 - 0.5;
  // air dots streaming backwards past the hand
  const N = 120, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.9 }), N); dots.userData.noSolid = true; scene.add(dots);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1);
  const set = ({ tilt = 0, air = 1, t = 0 } = {}) => {
    handG.rotation.z = tilt * 0.5; arm.rotation.z = tilt * 0.35; const hp = toWorld(handG, [V3(0, 0, 0.1)])[0];
    trees.forEach((tr, i) => (tr.position.x = ((-60 + i * 9 - t * 14) % 126 + 126) % 126 - 63));
    wheels.forEach((w) => (w.rotation.y = -t * 12));
    for (let i = 0; i < N; i++) { const lane = (i % 9) - 4, u = ((i / N) * 5 + t * 1.6) % 1, x = hp.x + 1.6 - u * 3.2, yy = hp.y + lane * 0.07 + (x < hp.x ? -(hp.x - x) * tilt * 0.9 * Math.exp(-lane * lane / 8) : 0);
      sv.setScalar(air); m4.compose(V3(x, yy, hp.z + 0.05 + (i % 3) * 0.05), q, sv); dots.setMatrixAt(i, m4); }
    dots.instanceMatrix.needsUpdate = true; };
  set({});
  return { scene, sun, car, set, handPts: () => toWorld(handG, [V3(-0.4, -0.3, -0.5), V3(0.5, 0.4, 0.4)]), carPts: () => toWorld(car, [V3(-2.3, 0, 0.95), V3(2.3, 0, 0.95), V3(-2.3, 2.1, 0.95), V3(2.3, 2.1, 0.95)]) };
}

// ---------------------------------------------------------------- wing bend test in a hangar
export function wingTest(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#9FB4C8');
  const sun = sunlight(scene, E, { col: '#FFFFFF', i: 2.0, pos: [4, 14, 10], target: [6, 2, 0], box: 16, sky: '#EAF2FA', ground: '#8A8F98', hemi: 1.5, env: 0.35 });
  const floor = plane(80, 60, mat({ color: '#B8BEC8', roughness: 0.7 }), scene); floor.rotation.x = -Math.PI / 2; floor.name = 'floor';
  const lines = plane(80, 0.3, mat({ color: '#F2C230' }), scene); lines.rotation.x = -Math.PI / 2; lines.position.set(0, 0.01, 4); lines.userData.noSolid = true;
  const wall = plane(80, 24, mat({ color: '#D9DEE6', roughness: 0.8 }), scene); wall.position.set(0, 12, -8); wall.name = 'hangar wall';
  for (let i = -6; i <= 6; i++) box(0.5, 24, 0.5, mat({ color: '#8A8F98' }), i * 6, 12, -7.7, scene);
  const truss = box(80, 1.2, 1.2, mat({ color: '#6E7681' }), 0, 16, -2, scene); truss.userData.noSolid = true;
  // root block + wing segments (span along +x from x 0 to 18)
  const blockM = mat({ color: '#3C4A6A', roughness: 0.5 }); box(2.4, 4.4, 3.4, blockM, -1.2, 2.2, 0, scene).name = 'test rig';
  const segs = [], SEG = 8, LEN = 18 / SEG, wingM = mat({ color: '#F6F6F9', roughness: 0.35 });
  let parent = new THREE.Group(); parent.position.set(0, 3.2, 0); scene.add(parent); const root = parent;
  for (let i = 0; i < SEG; i++) { const s = new THREE.Group(); s.position.x = i === 0 ? 0 : LEN; parent.add(s); const ch = 3.0 - i * 0.22;
    const m = rbox(LEN + 0.02, 0.32 - i * 0.02, ch, wingM, LEN / 2, 0, 0, s, 0.06); m.name = 'test wing'; segs.push(s); parent = s; }
  const tipMark = box(0.3, 0.3, 0.3, mat({ color: '#D8343F' }), LEN, 0, 0, parent); tipMark.name = 'tip marker';
  // cables from the truss to the wing (re-aimed every frame)
  const cables = [2, 4, 6].map(() => { const c = cyl(0.04, 0.04, 1, mat({ color: '#F2C230' }), 0, 0, 0, scene, 6); c.userData.noSolid = true; c.castShadow = false; return c; });
  // ruler at the tip: 0..9 m
  const rT = canvasTex('ruler', 128, 1024, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 128, 1024); c.fillStyle = '#1F1C33'; c.font = '800 44px Inter'; c.textAlign = 'left';
    for (let m = 0; m <= 9; m++) { const y = 1024 - m * (1024 / 9.4) - 10; c.fillRect(0, y, 60, 6); if (m) c.fillText(m + ' m', 64, y + 16); for (let k = 1; k < 4 && m < 9; k++) c.fillRect(0, y - k * 27, 30, 3); } });
  const ruler = plane(0.9, 9.4, mat({ map: rT }), scene); ruler.position.set(19.6, 3.2 + 4.7 - 0.2, 1.7); ruler.name = 'ruler';
  box(0.2, 0.2, 0.2, mat({ color: '#6E7681' }), 19.6, 3.0, 1.7, scene);
  const set = ({ bend = 0, t = 0 } = {}) => { const a = bend * 0.11; segs.forEach((s, i) => (s.rotation.z = i === 0 ? a * 0.2 : a));
    const tw = [2, 4, 6].map((i) => toWorld(segs[i], [V3(LEN / 2, 0.15, 0)])[0]);
    cables.forEach((c, k) => { const a1 = tw[k], a0 = V3(a1.x, 15.4, a1.z); const mid = a0.clone().add(a1).multiplyScalar(0.5); c.position.copy(mid); c.scale.y = a0.distanceTo(a1); c.lookAt(a1); c.rotateX(Math.PI / 2); }); void t; };
  set({});
  return { scene, sun, set, tipPt: () => toWorld(segs[SEG - 1], [V3(LEN, 0, 0)])[0], pts: () => [V3(-2.4, 0, 0), V3(20.5, 0, 0), V3(-2.4, 12.6, 0), V3(20.5, 12.6, 0)], root };
}
