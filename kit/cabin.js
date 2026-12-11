// Plane-door kit (Damon Animations, 11 Dec 2026): "Could someone really open a plane door mid-flight?"
//   cabin(E)       a bright airliner cabin along x: blue seats in rows (facing +x), aisle at z 0, windows, overhead bins,
//                  a front galley with the passenger door in the LEFT wall (z = -1.75) at x 3.15..4.05, a green EXIT sign.
//                  .door.set({ handle, inward, swing, strain, t })  handle 0..1 lever turned; inward = plug moves into the
//                  cabin; swing = then swings out (0..1); strain = shudder while being yanked (it never moves in flight).
//                  .ground(on) swaps the windows to the airport view and shows the airstairs + tarmac outside the door.
//                  .seat(row, side, slot) -> seat-top point (side -1 door side, slot 0 aisle / 1 window)
//                  .DOOR (door centre, cabin side), .HANDLE() world point of the lever grip, .STAIRS(k) point on the stairs
//   skyHigh(E)     cruising altitude: deep blue sky, a sea of clouds far below; add the jet from plane.js
//   doorXray()     blueprint cross-section through the fuselage wall at the door: the hole is narrower outside, the door
//                  (a plug) is wider than the hole; pressure arrows push it into the frame. .set({ press, try, inward, swing,
//                  seal, t }) try = the door jiggles outward but can't pass; .pts()
//   tubXray()      blueprint bathtub cross-section: water pushes a wedge-shaped plug down into the drain. .set({ press, t }) .pts()
//   driveway(E)    a sunny driveway: house front with a door, lawn, a red car. .pile(k) a mountain of grocery bags rising
//                  behind (k 0..1 = up to ~30 m). .CAR .HOUSE_DOOR
//   bags2D(g,x,y,o) / melon2D(g,x,y) 2D hand props for toons;  juice2D(g,x,y) a cup with a straw
import * as THREE from 'three';
import { mat, canvasTex, sky, sunlight, clouds } from './world.js';
import { rnd, clamp } from './lib.js';
import { INK } from './toon.js';
import { car as mkCar } from './mall.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: false });
const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const plane = (w, h, m, p) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.receiveShadow = true; if (p) p.add(q); return q; };
const rbox = (w, h, d, r, m) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: Math.min(0.02, d / 3), bevelThickness: Math.min(0.02, d / 3), bevelSegments: 3 }); g.translate(0, 0, -d / 2); const m2 = new THREE.Mesh(g, m); m2.castShadow = m2.receiveShadow = true; return m2; };
const textTex = (key, w, h, draw) => canvasTex(key, w, h, draw);

// ---------------------------------------------------------------- the cabin
export function cabin(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#DDEBF5');
  scene.environment = E.envMap; scene.environmentIntensity = 0.3;
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#B8C4D6', 1.6));
  const key = new THREE.DirectionalLight('#FFF6EA', 1.4); key.position.set(4, 6, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); key.target.position.set(1, 0, 0); scene.add(key, key.target);
  [[3.5, 2.1, 0], [0.8, 2.1, 0], [-1.9, 2.1, 0]].forEach(([x, y, z]) => { const l = new THREE.PointLight('#FFF4E0', 2.2, 6, 1.6); l.position.set(x, y, z); scene.add(l); });
  const ZW = 1.75, H = 2.3, XF = 4.7, XB = -3.6, DX0 = 3.15, DX1 = 4.05, DH = 1.9;
  const wallM = mat({ color: '#F4F2EC', roughness: 0.6 }), trimM = mat({ color: '#C9CED8' });
  const floorT = canvasTex('cabfloor', 256, 256, (c) => { c.fillStyle = '#5E6E8E'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#6A7A9A'; for (let i = 0; i < 40; i++) c.fillRect(rnd(i) * 256, rnd(i + 9) * 256, 18, 18); }, [8, 4]);
  const fl = plane(XF - XB, ZW * 2 + 0.4, mat({ map: floorT }), scene); fl.rotation.x = -Math.PI / 2; fl.position.set((XF + XB) / 2, 0, 0); fl.name = 'floor';
  const aisle = plane(XF - XB, 0.55, mat({ color: '#C8463E' }), scene); aisle.rotation.x = -Math.PI / 2; aisle.position.set((XF + XB) / 2, 0.003, 0); aisle.userData.noSolid = true;
  const ceil = plane(XF - XB, ZW * 2, mat({ color: '#FAFAF7' }), scene); ceil.rotation.x = Math.PI / 2; ceil.position.set((XF + XB) / 2, H, 0);
  // light strip
  const strip = box(XF - XB, 0.03, 0.18, glow('#FFF6DD', 0.9), (XF + XB) / 2, H - 0.02, 0, scene); strip.castShadow = false; strip.userData.noSolid = true;
  // window views (swap for the ground)
  const skyView = canvasTex('winsky', 128, 192, (c) => { const g = c.createLinearGradient(0, 0, 0, 192); g.addColorStop(0, '#2F7FE0'); g.addColorStop(1, '#BFE4FF'); c.fillStyle = g; c.fillRect(0, 0, 128, 192); c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(64, 160, 90, 30, 0, 0, 7); c.fill(); c.beginPath(); c.arc(30, 140, 22, 0, 7); c.arc(96, 138, 26, 0, 7); c.fill(); });
  const gndView = canvasTex('wingnd', 128, 192, (c) => { const g = c.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, '#5AA8F0'); g.addColorStop(1, '#CDEBFF'); c.fillStyle = g; c.fillRect(0, 0, 128, 192); c.fillStyle = '#7A7E8A'; c.fillRect(0, 110, 128, 82); c.fillStyle = '#79C25A'; c.fillRect(0, 100, 128, 14); c.fillStyle = '#F4EFE4'; c.fillRect(0, 150, 128, 6); });
  const winM = new THREE.MeshBasicMaterial({ map: skyView, toneMapped: false });
  const frameT = canvasTex('winframe', 128, 192, (c) => { c.clearRect(0, 0, 128, 192); c.strokeStyle = '#B9C0CC'; c.lineWidth = 16; c.beginPath(); c.roundRect(14, 14, 100, 164, 40); c.stroke(); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(6, 6, 116, 180, 48); c.stroke(); });
  const frameM = new THREE.MeshBasicMaterial({ map: frameT, transparent: true, toneMapped: false });
  const addWin = (x, side) => { const z = side * (ZW - 0.012); const w = plane(0.3, 0.45, winM, scene); w.position.set(x, 1.15, z); w.rotation.y = side < 0 ? 0 : Math.PI; w.userData.noSolid = true; const f = plane(0.34, 0.5, frameM, scene); f.position.set(x, 1.15, z - side * 0.004); f.rotation.y = w.rotation.y; f.userData.noSolid = true; };
  // side walls: right wall full; left wall with a door hole
  const rw = plane(XF - XB, H, wallM, scene); rw.position.set((XF + XB) / 2, H / 2, ZW); rw.rotation.y = Math.PI; rw.name = 'right wall';
  const lseg = (x0, x1, y0, y1) => { const p = plane(x1 - x0, y1 - y0, wallM, scene); p.position.set((x0 + x1) / 2, (y0 + y1) / 2, -ZW); p.name = 'left wall'; };
  lseg(XB, DX0, 0, H); lseg(DX1, XF, 0, H); lseg(DX0, DX1, DH, H);
  for (let x = -3.0; x < 2.9; x += 0.9) { addWin(x + 0.2, -1); addWin(x + 0.2, 1); }
  addWin(4.4, 1);
  // overhead bins
  const binM = mat({ color: '#FBFBF8', roughness: 0.5 });
  [-1, 1].forEach((s) => { const b = box(XF - XB - 1.6, 0.42, 0.55, binM, (XB + DX0 - 0.2) / 2 + 0.3, H - 0.32, s * (ZW - 0.28), scene); b.name = 'bins'; box(XF - XB - 1.6, 0.03, 0.02, trimM, b.position.x, H - 0.52, s * (ZW - 0.56), scene); });
  // bulkheads
  const fw = plane(ZW * 2, H, mat({ color: '#E9E6DE' }), scene); fw.position.set(XF, H / 2, 0); fw.rotation.y = -Math.PI / 2; fw.name = 'front wall';
  const bw = plane(ZW * 2, H, mat({ color: '#E9E6DE' }), scene); bw.position.set(XB, H / 2, 0); bw.rotation.y = Math.PI / 2; bw.name = 'back wall';
  // galley cabinets on the front wall
  // seats: rows facing +x
  const seatM = mat({ color: '#2F5FA8', roughness: 0.7 }), headM = mat({ color: '#F4F2EC' }), armM = mat({ color: '#8A93A6' });
  const ROWS = [2.35, 1.45, 0.55, -0.35, -1.25, -2.15, -3.05];
  const seat = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    box(0.5, 0.14, 0.5, seatM, 0, 0.42, 0, g).name = 'seat'; box(0.12, 0.82, 0.5, seatM, -0.27, 0.8, 0, g).name = 'seat back'; box(0.08, 0.16, 0.36, headM, -0.25, 1.12, 0, g).userData.noSolid = true;
    box(0.4, 0.36, 0.44, armM, 0, 0.18, 0, g).userData.noSolid = true; g.traverse((o) => { if (o.isMesh) o.userData.noSolid = true; }); return g; };
  ROWS.forEach((x) => [-1.15, -0.55, 0.55, 1.15].forEach((z) => seat(x, z)));
  // door (hinge on the forward edge, x = DX1)
  const hinge = new THREE.Group(); hinge.position.set(DX1, 0, -ZW); scene.add(hinge);
  const doorG = new THREE.Group(); hinge.add(doorG);
  const doorM = mat({ color: '#E3E6EC', roughness: 0.45 });
  const panel = rbox(DX1 - DX0 - 0.04, DH - 0.04, 0.12, 0.12, doorM); panel.position.set(-(DX1 - DX0) / 2, DH / 2, 0); panel.name = 'door'; doorG.add(panel);
  const dwin = plane(0.24, 0.3, winM, doorG); dwin.position.set(-(DX1 - DX0) / 2, 1.42, 0.07); dwin.userData.noSolid = true;
  const df = plane(0.28, 0.34, frameM, doorG); df.position.set(-(DX1 - DX0) / 2, 1.42, 0.072); df.userData.noSolid = true;
  box(0.05, DH - 0.1, 0.03, mat({ color: '#B9C0CC' }), -0.05, DH / 2, 0.07, doorG).userData.noSolid = true;
  const lever = new THREE.Group(); lever.position.set(-(DX1 - DX0) + 0.18, 1.05, 0.1); doorG.add(lever);
  const lv = box(0.42, 0.06, 0.06, mat({ color: '#C8463E', roughness: 0.4 }), 0.21, 0, 0, lever); lv.userData.noSolid = true;
  box(0.08, 0.08, 0.06, mat({ color: '#555B68' }), 0, 0, 0, lever).userData.noSolid = true;
  const strapT = textTex('doorlbl', 256, 64, (c) => { c.fillStyle = '#C8463E'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#FFFFFF'; c.font = '900 34px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PULL TO OPEN', 128, 34); });
  const strap = plane(0.5, 0.12, mat({ map: strapT }), doorG); strap.position.set(-(DX1 - DX0) / 2, 0.78, 0.075); strap.userData.noSolid = true;
  doorG.traverse((o) => { if (o.isMesh) o.userData.noSolid = true; });
  // frame + EXIT sign
  const fm = mat({ color: '#9AA3B4', roughness: 0.5 });
  box(0.06, DH, 0.16, fm, DX0 - 0.03, DH / 2, -ZW + 0.03, scene); box(0.06, DH, 0.16, fm, DX1 + 0.03, DH / 2, -ZW + 0.03, scene); box(DX1 - DX0 + 0.12, 0.06, 0.16, fm, (DX0 + DX1) / 2, DH + 0.03, -ZW + 0.03, scene);
  const exT = textTex('exit', 256, 96, (c) => { c.fillStyle = '#1FA85A'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#FFFFFF'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', 128, 52); });
  const ex = box(0.5, 0.18, 0.05, new THREE.MeshBasicMaterial({ map: exT, toneMapped: false }), (DX0 + DX1) / 2, DH + 0.2, -ZW + 0.04, scene); ex.userData.noSolid = true;
  // outside (only on the ground): airstairs + tarmac + sky
  const out = new THREE.Group(); scene.add(out);
  const outSky = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: '#8CC6F5', side: THREE.BackSide, toneMapped: false })); outSky.userData.noSolid = true; out.add(outSky);
  const tar = plane(60, 60, mat({ color: '#7A7E8A' }), out); tar.rotation.x = -Math.PI / 2; tar.position.set(3.6, -3.4, -20); tar.name = 'tarmac';
  const grass = plane(80, 30, mat({ color: '#79C25A' }), out); grass.rotation.x = -Math.PI / 2; grass.position.set(3.6, -3.42, -45);
  const stM = mat({ color: '#E8E8E4', roughness: 0.5 }), rail = mat({ color: '#F2C230' });
  const STEP = 0.24, RISE = 0.24, NST = 14, SZ0 = -ZW - 0.95;
  box(1.2, 0.12, 0.9, stM, (DX0 + DX1) / 2, -0.06, -ZW - 0.5, out).name = 'stairs';
  for (let i = 0; i < NST; i++) box(1.1, 0.1, STEP + 0.04, stM, (DX0 + DX1) / 2, -0.1 - (i + 1) * RISE, SZ0 - i * STEP, out).name = 'stairs';
  [-1, 1].forEach((s) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.4, 8), rail); r.position.set((DX0 + DX1) / 2 + s * 0.58, -1.2, SZ0 - 1.5); r.rotation.x = Math.atan2(NST * STEP, NST * RISE) - Math.PI / 2 + Math.PI; r.rotation.x = -(Math.PI / 2 - Math.atan2(NST * RISE, NST * STEP)); r.userData.noSolid = true; out.add(r); });
  const truck = box(2.2, 1.2, 3.6, mat({ color: '#F2C230' }), (DX0 + DX1) / 2, -2.8, SZ0 - 2.2, out); truck.name = 'stair truck';
  out.traverse((o) => { if (o.isMesh && (o.name === 'stairs' || o.name === 'stair truck')) o.userData.noSolid = true; });
  out.visible = false;
  const api = { scene, ZW, DX0, DX1, DH, ROWS, DOOR: V3((DX0 + DX1) / 2, 1.0, -ZW + 0.05) };
  let strainPh = 0;
  api.door = { set({ handle = 0, inward = 0, swing = 0, strain = 0, t = 0 } = {}) {
    lever.rotation.z = -handle * 0.9;
    const sh = strain ? Math.sin(t * 60) * 0.004 * strain : 0;
    doorG.position.set(sh, 0, inward * 0.16); hinge.rotation.y = swing * 1.75;   // swings out (toward -z) around the forward edge
  } };
  api.ground = (on) => { winM.map = on ? gndView : skyView; winM.needsUpdate = true; out.visible = !!on; };
  api.seat = (row, side, slot) => V3(ROWS[row], 0.49, side * (slot ? 1.15 : 0.55));
  api.HANDLE = () => { lever.updateWorldMatrix(true, true); return V3(0.36, 0, 0.04).applyMatrix4(lever.matrixWorld); };
  api.STAIRS = (k) => V3((DX0 + DX1) / 2, -0.05 - k * NST * RISE, -ZW - 0.5 - k * (NST * STEP + 0.4));
  api.door.set({});
  return api;
}

// ---------------------------------------------------------------- cruising altitude
export function skyHigh(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#0F4FB8', horizon: '#9FD2FF', ground: '#FFFFFF', r: 600 });
  sunlight(scene, E, { col: '#FFF6E6', i: 2.6, pos: [20, 40, 30], target: [0, 0, 0], box: 40, sky: '#CFE6FF', ground: '#FFFFFF', hemi: 1.4, env: 0.3 });
  const cT = canvasTex('cloudsea', 512, 512, (c) => { c.fillStyle = '#EEF5FF'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 160; i++) { const x = rnd(i) * 512, y = rnd(i + 3) * 512, r = 20 + rnd(i + 7) * 60; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }, [6, 6]);
  const sea = plane(1200, 1200, new THREE.MeshBasicMaterial({ map: cT, toneMapped: false, fog: false }), scene); sea.rotation.x = -Math.PI / 2; sea.position.y = -60; sea.userData.noSolid = true;
  const cl = clouds(scene, Array.from({ length: 16 }, (_, i) => [-160 + rnd(i) * 320, -50 + rnd(i + 4) * 25, -200 + rnd(i + 8) * 260, 30 + rnd(i + 2) * 40]));
  return { scene, clouds: cl };
}

// ---------------------------------------------------------------- blueprint helpers
const ghostM = (col = '#6FB8FF', o = 0.22) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
const edges = (geo, col = '#BFE8FF') => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: col })); e.userData.noSolid = true; return e; };
const shapeMesh = (pts, m, col) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const geo = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }); geo.translate(0, 0, -0.15); const g = new THREE.Group(); const me = new THREE.Mesh(geo, m); me.userData.noSolid = true; g.add(me); g.add(edges(geo, col)); return g; };
const label = (txt, col = '#BFE8FF', w = 2.2, size = 60) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'); x.fillStyle = col; x.font = `900 ${Math.round(size * 1.4)}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 512, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, w / 4), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false })); m.userData.noSolid = true; return m; };
const arrow = (col) => { const g = new THREE.Group(), m = glow(col, 1.4); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 10), m); sh.position.y = 0.5; const hd = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 12), m); hd.position.y = 1.1; g.add(sh, hd); g.traverse((o) => { o.userData.noSolid = true; }); g.len = (L) => { sh.scale.y = Math.max(0.01, L); sh.position.y = L / 2; hd.position.y = L + 0.14; }; return g; };

// fuselage wall cross-section (x along the wall, +y = OUTSIDE, -y = inside the cabin)
export function doorXray() {
  const g = new THREE.Group(), T = 0.6, HO = 1.4, HI = 1.8;   // wall thickness, hole half-width outside / inside
  const wallM = ghostM('#6FB8FF', 0.28);
  g.add(shapeMesh([[-5, -T / 2], [-HI, -T / 2], [-HO, T / 2], [-5, T / 2]], wallM, '#BFE8FF'));
  g.add(shapeMesh([[5, -T / 2], [HI, -T / 2], [HO, T / 2], [5, T / 2]], wallM, '#BFE8FF'));
  const door = new THREE.Group(); g.add(door);
  const dm = ghostM('#F2C230', 0.55); const dp = shapeMesh([[-HI + 0.02, -T / 2], [HI - 0.02, -T / 2], [HO - 0.02, T / 2], [-HO + 0.02, T / 2]], dm, '#FFE58A');
  const pivot = new THREE.Group(); pivot.position.set(HI, 0, 0); door.add(pivot); dp.position.x = -HI; pivot.add(dp);
  const seal = []; [-1, 1].forEach((s) => { const sm = glow('#5BE38A', 2); const sg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, Math.hypot(HI - HO, T), 8), sm); sg.position.set(s * (HI + HO) / 2, 0, 0.2); sg.rotation.z = s * Math.atan2(HI - HO, T); sg.userData.noSolid = true; g.add(sg); seal.push(sg); });
  const arrows = []; for (let i = 0; i < 9; i++) { const a = arrow('#FF7A5A'); a.position.set(-1.5 + i * 0.375, -T / 2 - 2.4, 0.2); g.add(a); arrows.push(a); }
  const lIn = label('INSIDE: SQUASHED AIR', '#FFB59E', 2.0, 50); lIn.position.set(0, -3.35, 0.3); g.add(lIn);
  const lOut = label('OUTSIDE: THIN AIR', '#BFE8FF', 1.6, 50); lOut.position.set(0, 1.5, 0.3); g.add(lOut);
  const lDoor = label('DOOR', '#FFE58A', 1.2, 70); lDoor.position.set(0, -0.02, 0.3); door.add(lDoor);
  const lHole = label('HOLE', '#BFE8FF', 1.1, 70); lHole.position.set(0, 0.85, 0.3); g.add(lHole);
  const bracket = new THREE.Group(); g.add(bracket);
  const bm = new THREE.LineBasicMaterial({ color: '#BFE8FF' }); const bl = (a, b) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), bm); l.userData.noSolid = true; bracket.add(l); };
  bl(V3(-HO, T / 2 + 0.25, 0.2), V3(HO, T / 2 + 0.25, 0.2)); bl(V3(-HO, T / 2 + 0.1, 0.2), V3(-HO, T / 2 + 0.4, 0.2)); bl(V3(HO, T / 2 + 0.1, 0.2), V3(HO, T / 2 + 0.4, 0.2));
  g.set = ({ press = 0, tryOut = 0, inward = 0, swing = 0, seal: sl = 0, labels = 1, t = 0 } = {}) => {
    arrows.forEach((a, i) => { a.visible = press > 0; const L = (0.6 + 1.2 * press) * (0.9 + 0.1 * Math.sin(t * 8 + i)); a.len(L); a.position.y = -T / 2 - 0.25 - L - 0.32; });
    const jig = tryOut > 0 ? Math.max(0, Math.sin(t * 18)) * 0.03 * tryOut : 0;
    door.position.y = jig - inward * 1.2; pivot.rotation.z = swing * 1.4;
    seal.forEach((s) => { s.visible = sl > 0; s.material.emissiveIntensity = 1 + 2.5 * sl; });
    [lIn, lOut, lDoor, lHole].forEach((l) => { l.visible = labels > 0; }); bracket.visible = labels > 0;
  };
  g.pts = () => { g.updateWorldMatrix(true, true); return [V3(-3.2, -4.0, 0), V3(3.2, -4.0, 0), V3(-3.2, 1.9, 0), V3(3.2, 1.9, 0)].map((p) => p.applyMatrix4(g.matrixWorld)); };
  g.set({});
  return g;
}

// bathtub cross-section: water above, the plug sits in the drain (narrower at the bottom)
export function tubXray() {
  const g = new THREE.Group(), tm = ghostM('#6FB8FF', 0.28);
  // tub walls + bottom with a drain hole (x -0.45..0.45 at top, -0.3..0.3 at the bottom)
  g.add(shapeMesh([[-4, 3], [-3.6, 3], [-3.2, 0.4], [-0.45, 0.4], [-0.3, 0], [-3.4, 0], [-4, 3]], tm, '#BFE8FF'));
  g.add(shapeMesh([[4, 3], [3.6, 3], [3.2, 0.4], [0.45, 0.4], [0.3, 0], [3.4, 0], [4, 3]], tm, '#BFE8FF'));
  const water = shapeMesh([[-3.55, 2.5], [3.55, 2.5], [3.2, 0.42], [-3.2, 0.42]], ghostM('#2F86E6', 0.35), '#7FD8FF'); water.position.z = -0.05; g.add(water);
  const plug = shapeMesh([[-0.47, 0.42], [0.47, 0.42], [0.3, 0.0], [-0.3, 0.0]], ghostM('#F2C230', 0.6), '#FFE58A'); g.add(plug);
  const chain = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(0, 0.42, 0.2), V3(0.4, 1.4, 0.2), V3(1.0, 2.2, 0.2), V3(1.6, 2.9, 0.2)]), new THREE.LineBasicMaterial({ color: '#BFE8FF' })); chain.userData.noSolid = true; g.add(chain);
  const arrows = []; for (let i = 0; i < 5; i++) { const a = arrow('#FF7A5A'); a.rotation.z = Math.PI; a.position.set(-0.6 + i * 0.3, 2.2, 0.25); g.add(a); arrows.push(a); }
  const lw = label('WATER PUSHES DOWN', '#BFE8FF', 1.7, 52); lw.position.set(0, 3.5, 0.3); g.add(lw);
  const lp = label('PLUG', '#FFE58A', 0.7, 70); lp.position.set(1.5, -0.4, 0.3); g.add(lp);
  g.set = ({ press = 1, t = 0 } = {}) => { arrows.forEach((a, i) => { const L = (0.8 + 0.6 * press) * (0.9 + 0.1 * Math.sin(t * 7 + i)); a.len(L); a.position.y = 0.55 + L + 0.32; }); };
  g.pts = () => { g.updateWorldMatrix(true, true); return [V3(-4, -0.6, 0), V3(4, -0.6, 0), V3(-4, 3.9, 0), V3(4, 3.9, 0)].map((p) => p.applyMatrix4(g.matrixWorld)); };
  g.set({});
  return g;
}

// ---------------------------------------------------------------- driveway + mountain of grocery bags
export function driveway(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#3D8EE0', horizon: '#CFEFFF', ground: '#79C25A', r: 400 });
  sunlight(scene, E, { col: '#FFF1D6', i: 2.4, pos: [8, 14, 10], target: [0, 0, 0], box: 14, sky: '#CFE6FF', ground: '#79C25A', hemi: 1.2, env: 0.3 });
  const lawn = plane(200, 200, mat({ color: '#79C25A' }), scene); lawn.rotation.x = -Math.PI / 2; lawn.name = 'ground';
  const drive = plane(4, 14, mat({ color: '#B9B4AA' }), scene); drive.rotation.x = -Math.PI / 2; drive.position.set(0, 0.01, 2); drive.userData.noSolid = true;
  const path = plane(1.4, 4, mat({ color: '#D8CDB8' }), scene); path.rotation.x = -Math.PI / 2; path.position.set(-3.2, 0.012, -2.5); path.userData.noSolid = true;
  // house front
  const house = new THREE.Group(); house.position.set(-2.5, 0, -5); scene.add(house);
  box(9, 3.2, 0.3, mat({ color: '#F2E2C4' }), 0, 1.6, 0, house).name = 'house';
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 2.4, 4), mat({ color: '#C8463E' })); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.35); roof.position.set(0, 4.4, -0.6); roof.castShadow = true; house.add(roof);
  box(1.0, 2.1, 0.08, mat({ color: '#3C6FB6' }), -0.7, 1.05, 0.18, house).name = 'house door';
  [[2.2, 1.8], [-3.0, 1.8]].forEach(([x, y]) => { box(1.3, 1.0, 0.06, new THREE.MeshBasicMaterial({ color: '#BFE4F7', toneMapped: false }), x, y, 0.18, house).userData.noSolid = true; box(1.45, 0.1, 0.12, mat({ color: '#FFFFFF' }), x, y - 0.55, 0.2, house); });
  const car = mkCar(); car.position.set(1.2, 0, 2.6); car.rotation.y = Math.PI / 2; scene.add(car); car.traverse((o) => { if (o.isMesh) o.userData.noSolid = true; });
  // bag mountain: instanced paper / plastic bags stacked in a cone behind the house
  const N = 900, bg = new THREE.BoxGeometry(0.5, 0.62, 0.32);
  const pm = new THREE.MeshStandardMaterial({ roughness: 0.8 }); const bags = new THREE.InstancedMesh(bg, pm, N); bags.castShadow = false; bags.userData.noSolid = true; bags.frustumCulled = false; scene.add(bags);
  const cols = ['#C8955A', '#B9844E', '#F4F2EC', '#E8E3D6', '#D9A766']; const dm = new THREE.Object3D(), P = [];
  for (let i = 0; i < N; i++) { const u = rnd(i * 3), h = Math.pow(u, 0.7) * 34, r = (1 - h / 34) * 16 + 1.2, a = rnd(i * 5) * Math.PI * 2, rr = Math.sqrt(rnd(i * 7)) * r;
    P.push([Math.cos(a) * rr - 1, h, Math.sin(a) * rr * 0.6 - 14, rnd(i) * 6, rnd(i + 1) * 0.5]); bags.setColorAt(i, new THREE.Color(cols[i % cols.length])); }
  bags.instanceColor.needsUpdate = true;
  const api = { scene, CAR: car, HOUSE_DOOR: V3(-3.2, 0, -4.8) };
  api.pile = (k) => { bags.visible = k > 0; if (!bags.visible) return; P.forEach(([x, y, z, ry, rz], i) => { const s = y / 34 < k ? 2.2 : 0; dm.position.set(x, y + 0.3, z); dm.rotation.set(0, ry, rz); dm.scale.setScalar(s); dm.updateMatrix(); bags.setMatrixAt(i, dm.matrix); }); bags.instanceMatrix.needsUpdate = true; };
  api.pile(0);
  return api;
}

// ---------------------------------------------------------------- 2D hand props
export function bags2D(g, x, y, { n = 3, s = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) * 34, dy = 12 + (i % 2) * 10; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.moveTo(dx - 14, dy); g.quadraticCurveTo(dx, dy - 30, dx + 14, dy); g.stroke();
    g.fillStyle = i % 2 ? '#F4F2EC' : '#C8955A'; g.beginPath(); g.roundRect(dx - 30, dy, 60, 74, 8); g.fill(); g.stroke();
    g.fillStyle = '#4E9A3C'; g.beginPath(); g.arc(dx - 8, dy + 2, 10, 0, 7); g.arc(dx + 10, dy - 2, 9, 0, 7); g.fill(); }
  g.restore();
}
export function melon2D(g, x, y, { s = 1 } = {}) {
  g.save(); g.translate(x, y - 20 * s); g.scale(s, s); g.fillStyle = '#3E8E3A'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 78, 58, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#2A6A2A'; g.lineWidth = 8; [-40, -14, 14, 40].forEach((dx) => { g.beginPath(); g.moveTo(dx, -52); g.quadraticCurveTo(dx * 1.3, 0, dx, 52); g.stroke(); });
  g.restore();
}
export function juice2D(g, x, y, { s = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 5;
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(-24, -70); g.lineTo(24, -70); g.lineTo(18, 10); g.lineTo(-18, 10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#F29A30'; g.beginPath(); g.moveTo(-21, -50); g.lineTo(21, -50); g.lineTo(18, 6); g.lineTo(-18, 6); g.closePath(); g.fill();
  g.strokeStyle = '#E2463E'; g.lineWidth = 7; g.beginPath(); g.moveTo(6, -60); g.lineTo(18, -104); g.stroke();
  g.restore();
}
