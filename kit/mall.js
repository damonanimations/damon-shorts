// Mall kit (Damon Animations, 8 Dec 2026): "How do they get cars into shopping malls?"
//   mall(E)        bright two-level mall atrium: glossy tiles, shopfronts with signs, glass balcony, skylight, a round display
//                  podium with rope posts at the origin, and the MAIN ENTRANCE (ordinary glass doors, 2.2 m wide) on the
//                  back wall at x 0, z -9. .night(k) dims it, lowers shutters, lights go blue.
//   car()          red cartoon convertible (length along x, front +x, 4.4 m x 1.9 m); driver seat at local (−0.2, 0.55, 0.42)
//                  .set({ hood, battery, fuel, seal, lights, t, drive })  .seatPt  .pts()  .dashPt  .capPt  .batteryPt
//   dock(E)        night service corridor: a huge roller door (5 m x 4.4 m, back wall z −6, x 0) beside a normal people door,
//                  the street outside, and a freight lift shaft (x 9) with a cut-away front: .door(k)  .lift(k)  .LIFT
//   checklist()    "SAFETY RULES" card billboard: .set({ k, ticks })  .face(cam)
//   ghostOutline(w,h) glowing red car-shaped outline billboard (for "bigger than every door")
import * as THREE from 'three';
import { mat, canvasTex } from './world.js';
import { rbox } from './road.js';
import { rnd, clamp } from './lib.js';
import { INK } from './toon.js';
import { sunlight } from './world.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: false });
const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const plane = (w, h, m, p) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.receiveShadow = true; if (p) p.add(q); return q; };
const toWorld = (o, pts) => { o.updateWorldMatrix(true, true); return pts.map((p) => p.clone().applyMatrix4(o.matrixWorld)); };
const sTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const label = (key, w, h, draw) => { const t = canvasTex(key, w, h, draw); t.colorSpace = THREE.SRGBColorSpace; return t; };
const SHOPS = [['SNEAKS', '#FF6F91'], ['TECHZONE', '#2F86E6'], ['BOBA BAR', '#3DBE6A'], ['TOY BOX', '#F2C230'], ['DENIM CO', '#3C6FB6'], ['BOOKS', '#B57BFF'], ['PIZZA', '#E05A2A'], ['GAMES', '#1FB5A8']];

// ---------------------------------------------------------------- the mall atrium
export function mall(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#E6DCCB');
  const rig = sunlight(scene, E, { col: '#FFF1DC', i: 2.4, pos: [4, 14, 6], target: [0, 0, 0], box: 14, sky: '#DCE8FF', ground: '#C8B89C', hemi: 1.15, env: 0.3 });
  const tileT = canvasTex('mtile', 256, 256, (c) => { c.fillStyle = '#F4EFE6'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#E6DCCB'; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); c.strokeStyle = '#D8CCB8'; c.lineWidth = 3; c.strokeRect(0, 0, 256, 256); }, [24, 24]);
  const floor = plane(60, 60, mat({ map: tileT, roughness: 0.18, metalness: 0.05 }), scene); floor.rotation.x = -Math.PI / 2; floor.name = 'floor';
  const shopfront = (x, y, z, ry, i, w = 5) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); const [name, col] = SHOPS[i % SHOPS.length];
    box(w, 3.4, 0.3, mat({ color: '#FFFFFF' }), 0, 1.7, -0.2, g).name = 'shop';
    const win = box(w - 0.6, 2.4, 0.06, new THREE.MeshStandardMaterial({ color: '#BFE6FF', emissive: '#FFF6D6', emissiveIntensity: 0.55, roughness: 0.1 }), 0, 1.4, 0, g); win.name = 'shop window';
    const st = label('shop' + i, 512, 128, (c) => { c.fillStyle = col; c.fillRect(0, 0, 512, 128); c.fillStyle = '#FFFFFF'; c.font = '900 76px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, 256, 68); });
    const sg = plane(w - 0.8, (w - 0.8) / 4, mat({ map: st, emissive: '#FFFFFF', emissiveMap: st, emissiveIntensity: 0.35 }), g); sg.position.set(0, 3.05, 0.02); sg.userData.noSolid = true;
    const shut = plane(w - 0.6, 2.4, mat({ map: canvasTex('shutter', 64, 256, (c) => { c.fillStyle = '#9AA1AC'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#7E8591'; for (let y = 0; y < 256; y += 16) c.fillRect(0, y, 64, 4); }) }), g); shut.position.set(0, 1.4, 0.08); shut.userData.noSolid = true; shut.visible = false;
    return { g, win, shut }; };
  const shops = [];
  // back wall (z -9): entrance in the middle, shops either side; upper level shops at y 4.6
  [-12, -6.5, 6.5, 12].forEach((x, i) => shops.push(shopfront(x, 0, -9, 0, i)));
  [-12, -6, 0, 6, 12].forEach((x, i) => shops.push(shopfront(x, 4.6, -9, 0, i + 3)));
  [-6, 0, 6].forEach((z, i) => { shops.push(shopfront(-15, 0, z, Math.PI / 2, i + 4)); shops.push(shopfront(15, 0, z, -Math.PI / 2, i + 1)); });
  // main entrance: an ordinary pair of glass doors
  const ent = new THREE.Group(); ent.position.set(0, 0, -9); scene.add(ent);
  box(4.0, 4.6, 0.3, mat({ color: '#7FC7B9' }), 0, 2.3, -0.3, ent).name = 'entrance wall';
  const frameM = mat({ color: '#9AA1AC', metalness: 0.5, roughness: 0.3 });
  box(2.4, 0.12, 0.12, frameM, 0, 2.45, 0, ent); [-1.2, 0, 1.2].forEach((x) => box(0.1, 2.45, 0.12, frameM, x, 1.22, 0, ent));
  [-0.6, 0.6].forEach((x) => { const d = plane(1.1, 2.35, new THREE.MeshStandardMaterial({ color: '#CFF0FF', transparent: true, opacity: 0.45, roughness: 0.05 }), ent); d.position.set(x, 1.2, 0.02); d.name = 'glass door'; const h = box(0.04, 0.5, 0.06, frameM, x > 0 ? 0.12 : -0.12, 1.1, 0.06, ent); h.userData.noSolid = true; });
  const outside = plane(2.3, 2.3, mat({ color: '#BFE9FF', emissive: '#DFF6FF', emissiveIntensity: 0.6 }), ent); outside.position.set(0, 1.2, -0.12);
  const entS = label('entsign', 512, 96, (c) => { c.fillStyle = INK; c.fillRect(0, 0, 512, 96); c.fillStyle = '#FFFFFF'; c.font = '900 56px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MAIN ENTRANCE', 256, 52); });
  const es = plane(2.4, 0.45, mat({ map: entS }), ent); es.position.set(0, 2.95, 0.02); es.userData.noSolid = true;
  // upper balcony
  const bal = box(32, 0.35, 3.0, mat({ color: '#FFFFFF' }), 0, 4.45, -7.5, scene); bal.name = 'balcony';
  const rail = plane(32, 1.0, new THREE.MeshStandardMaterial({ color: '#CFF0FF', transparent: true, opacity: 0.35 }), scene); rail.position.set(0, 5.1, -6.0); rail.userData.noSolid = true;
  box(32, 0.08, 0.08, frameM, 0, 5.6, -6.0, scene).userData.noSolid = true;
  // skylight glow + hanging banners + plants
  const sky = plane(18, 10, new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), scene); sky.rotation.x = Math.PI / 2; sky.position.set(0, 9.5, -2); sky.userData.noSolid = true;
  [[-4, '#FF6F91', 'SALE'], [4, '#2F86E6', 'NEW']].forEach(([x, col, txt]) => { const t = label('ban' + txt, 128, 256, (c) => { c.fillStyle = col; c.fillRect(0, 0, 128, 256); c.fillStyle = '#FFFFFF'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.fillText(txt, 64, 140); }); const b = plane(1.0, 2.0, mat({ map: t, side: THREE.DoubleSide }), scene); b.position.set(x, 7.2, -4); b.userData.noSolid = true; });
  for (let i = 0; i < 6; i++) { const p = new THREE.Group(); p.position.set(i < 3 ? -9 + i * 0.0 - 0 : 9, 0, -5 + (i % 3) * 4); scene.add(p); cyl(0.35, 0.28, 0.6, mat({ color: '#FFFFFF' }), 0, 0.3, 0, p, 16).name = 'planter'; const l = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 10), mat({ color: '#3DBE6A' })); l.position.y = 1.05; l.castShadow = true; p.add(l); }
  // display podium + rope posts + sign
  const pod = cyl(3.0, 3.0, 0.16, mat({ color: '#2A2E3A', roughness: 0.4 }), 0, 0.08, 0, scene, 48); pod.name = 'podium';
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.04, 8, 64), glow('#FFD45A', 1.2)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.17; ring.userData.noSolid = true; scene.add(ring);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + 0.2; if (Math.abs(a - 1.3) < 0.5) continue; const x = Math.cos(a) * 3.5, z = Math.sin(a) * 3.5; cyl(0.05, 0.05, 0.9, mat({ color: '#C9A13B', metalness: 0.6, roughness: 0.3 }), x, 0.45, z, scene, 10).name = 'rope post'; cyl(0.2, 0.2, 0.04, mat({ color: '#C9A13B' }), x, 0.02, z, scene, 16).userData.noSolid = true; }
  const signT = label('newmodel', 512, 256, (c) => { c.fillStyle = '#D8343F'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#FFFFFF'; c.font = '900 96px Inter'; c.textAlign = 'center'; c.fillText('NEW', 256, 110); c.font = '800 56px Inter'; c.fillText('MODEL!', 256, 196); });
  const sgn = new THREE.Group(); sgn.position.set(-3.2, 0, 2.4); scene.add(sgn); cyl(0.04, 0.04, 1.3, mat({ color: '#9AA1AC' }), 0, 0.65, 0, sgn, 8); const sb = plane(0.9, 0.45, mat({ map: signT }), sgn); sb.position.y = 1.4; sb.rotation.y = 0.6; sb.name = 'sign';
  // lights for night
  const lamps = []; for (let i = 0; i < 6; i++) { const l = new THREE.PointLight('#9FC8FF', 0, 12, 1.5); l.position.set(-10 + i * 4, 6, -3); scene.add(l); lamps.push(l); }
  const hemiL = []; rig.group.traverse((o) => { if (o.isHemisphereLight || o.isAmbientLight) hemiL.push(o); }); const day = { bg: new THREE.Color('#E6DCCB'), key: rig.key.intensity, hemi: hemiL.map((h) => h.intensity) };
  const night = (k) => { scene.background.copy(day.bg).lerp(new THREE.Color('#0E1530'), k); rig.key.intensity = day.key * (1 - 0.85 * k); hemiL.forEach((h, i) => (h.intensity = day.hemi[i] * (1 - 0.75 * k))); scene.environmentIntensity = 0.3 * (1 - 0.7 * k);
    shops.forEach((s) => { s.win.material.emissiveIntensity = 0.55 * (1 - k); s.shut.visible = k > 0.5; }); sky.material.color.set(k > 0.5 ? '#1A2550' : '#FFFFFF'); lamps.forEach((l) => (l.intensity = k * 6)); outside.material.emissiveIntensity = 0.6 * (1 - k); };
  return { scene, rig, night, ent, pod };
}

// ---------------------------------------------------------------- the car
export function car() {
  const g = new THREE.Group(), red = mat({ color: '#E0283A', roughness: 0.25, metalness: 0.3 }), dark = mat({ color: '#22242C', roughness: 0.6 }), chrome = mat({ color: '#DDE3EA', metalness: 0.8, roughness: 0.2 });
  const tan = mat({ color: '#C98A54', roughness: 0.6 });
  rbox(1.7, 0.42, 1.86, red, 1.35, 0.62, 0, g, 0.16).name = 'car';                     // front (under the hood)
  rbox(1.5, 0.5, 1.86, red, -1.45, 0.66, 0, g, 0.18).name = 'car';                     // rear deck
  rbox(4.4, 0.32, 1.86, red, 0, 0.42, 0, g, 0.14).name = 'car';                        // sill / floor
  [-1, 1].forEach((s) => { const d = rbox(1.3, 0.5, 0.1, red, -0.1, 0.72, s * 0.88, g, 0.04); d.name = 'car door'; });
  box(0.4, 0.06, 1.7, dark, 0.45, 0.95, 0, g).name = 'dash';
  const ws = plane(1.7, 0.55, new THREE.MeshStandardMaterial({ color: '#CFF0FF', transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide }), g); ws.position.set(0.55, 1.2, 0); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-0.45); ws.userData.noSolid = true;
  box(0.05, 0.05, 1.75, chrome, 0.43, 1.45, 0, g).userData.noSolid = true;
  [-1, 1].forEach((s) => { const seat = new THREE.Group(); seat.position.set(-0.3, 0, s * 0.42); g.add(seat); box(0.55, 0.14, 0.55, tan, 0, 0.55, 0, seat).name = 'seat'; const b = box(0.12, 0.6, 0.55, tan, -0.3, 0.85, 0, seat); b.rotation.z = 0.12; b.name = 'seat'; });
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 24), dark); wheel.position.set(0.28, 1.08, 0.42); wheel.rotation.y = Math.PI / 2; wheel.rotation.x = 0; wheel.rotateX(0.5); g.add(wheel); wheel.userData.noSolid = true;
  const wheels = []; [[1.35, 0.92], [-1.35, 0.92], [1.35, -0.92], [-1.35, -0.92]].forEach(([x, z]) => { const w = new THREE.Group(); w.position.set(x, 0.36, z); g.add(w); const tyre = cyl(0.36, 0.36, 0.26, dark, 0, 0, 0, w, 24); tyre.rotation.x = Math.PI / 2; tyre.name = 'wheel'; const hub = cyl(0.2, 0.2, 0.28, chrome, 0, 0, 0, w, 16); hub.rotation.x = Math.PI / 2; wheels.push(w); });
  const lightsM = glow('#FFF6D0', 0.4), tailM = glow('#FF3040', 0.4);
  [-0.6, 0.6].forEach((z) => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), lightsM); h.position.set(2.2, 0.66, z); h.scale.x = 0.4; g.add(h); const tl = box(0.05, 0.12, 0.3, tailM, -2.2, 0.72, z, g); tl.userData.noSolid = true; });
  box(0.06, 0.18, 1.0, chrome, 2.21, 0.52, 0, g).userData.noSolid = true;
  // hood, hinged at the windshield end, with the engine bay + battery under it
  const hoodG = new THREE.Group(); hoodG.position.set(0.5, 0.84, 0); g.add(hoodG); const hood = rbox(1.7, 0.08, 1.8, red, 0.85, 0.0, 0, hoodG, 0.04); hood.name = 'hood';
  const bay = box(1.4, 0.05, 1.6, mat({ color: '#3A3E4C' }), 1.35, 0.82, 0, g); bay.userData.noSolid = true;
  const batt = new THREE.Group(); batt.position.set(1.65, 0.85, 0.45); g.add(batt); box(0.4, 0.26, 0.28, mat({ color: '#1C1C22' }), 0, 0.13, 0, batt).name = 'battery';
  const bl = label('battlab', 256, 128, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 256, 128); c.fillStyle = INK; c.font = '900 54px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('12V', 128, 66); });
  const bp = plane(0.3, 0.15, mat({ map: bl }), batt); bp.position.set(0, 0.14, 0.141); bp.userData.noSolid = true;
  const termP = cyl(0.035, 0.035, 0.06, mat({ color: '#D8343F' }), 0.12, 0.29, 0.06, batt, 10), termN = cyl(0.035, 0.035, 0.06, mat({ color: '#2A2A33' }), -0.12, 0.29, 0.06, batt, 10);
  const cableN = new THREE.Group(); cableN.position.set(-0.12, 0.33, 0.06); batt.add(cableN); const cn = cyl(0.025, 0.025, 0.5, mat({ color: '#2A2A33' }), 0, 0.0, -0.25, cableN, 8); cn.rotation.x = Math.PI / 2; const clamp1 = box(0.09, 0.06, 0.09, chrome, 0, 0, 0, cableN);
  const tape = box(0.1, 0.07, 0.11, mat({ color: '#F2C230' }), 0, 0, 0, cableN); tape.visible = false;
  cyl(0.025, 0.025, 0.5, mat({ color: '#D8343F' }), 0.12, 0.33, -0.19, batt, 8).rotation.x = Math.PI / 2;
  const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.08), glow('#FFE680', 4)); spark.position.set(-0.12, 0.36, 0.06); batt.add(spark); spark.userData.noSolid = true;
  [termP, termN, cableN, spark].forEach((o) => o.traverse((m) => (m.userData.noSolid = true)));
  // dash gauge (faces the driver, -x)
  const gc = document.createElement('canvas'); gc.width = 256; gc.height = 256; const gt = sTex(gc);
  const gauge = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), new THREE.MeshBasicMaterial({ map: gt, toneMapped: false })); gauge.position.set(0.33, 1.02, 0.05); gauge.rotation.y = -Math.PI / 2; gauge.rotateX(-0.35); g.add(gauge); gauge.userData.noSolid = true; gauge.name = 'fuel gauge';
  let gk = -1;
  const drawGauge = (v) => { const k = Math.round(v * 100); if (k === gk) return; gk = k; const c = gc.getContext('2d'); c.fillStyle = '#14161C'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.beginPath(); c.arc(128, 150, 100, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.strokeStyle = '#D8343F'; c.beginPath(); c.arc(128, 150, 100, Math.PI * 1.1, Math.PI * 1.25); c.stroke();
    c.fillStyle = '#FFFFFF'; c.font = '900 34px Inter'; c.textAlign = 'center'; c.fillText('E', 44, 150); c.fillText('F', 212, 150); c.fillText('¼', 74, 88); c.font = '800 26px Inter'; c.fillText('FUEL', 128, 220);
    const a = Math.PI * 1.1 + v * Math.PI * 0.8; c.strokeStyle = '#FF8A1E'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 150); c.lineTo(128 + Math.cos(a) * 88, 150 + Math.sin(a) * 88); c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(128, 150, 12, 0, 7); c.fill(); gt.needsUpdate = true; };
  // fuel flap (rear, +z side) + SEALED tape
  const flap = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), mat({ color: '#B81E2E', roughness: 0.3 })); flap.position.set(-1.75, 0.78, 0.936); g.add(flap); flap.name = 'fuel cap'; flap.userData.noSolid = true;
  const sealT = label('sealtape', 512, 128, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 512, 128); c.fillStyle = INK; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SEALED', 256, 68); c.fillRect(0, 0, 512, 10); c.fillRect(0, 118, 512, 10); });
  const seal = plane(0.5, 0.13, mat({ map: sealT }), g); seal.position.set(-1.75, 0.78, 0.95); seal.rotation.z = -0.25; seal.userData.noSolid = true;
  g.set = ({ hood: hk = 0, battery = 0, fuel = 0.25, seal: sk = 0, lights = 0, t = 0, roll = 0 } = {}) => {
    hoodG.rotation.z = hk * 1.1; batt.visible = hk > 0.05;
    cableN.position.y = 0.33 + clamp(battery * 1.5) * 0.18; cableN.position.x = -0.12 - clamp(battery * 1.5) * 0.12; tape.visible = battery > 0.85;
    spark.visible = battery > 0.15 && battery < 0.55; spark.scale.setScalar(0.6 + Math.sin(t * 60) * 0.4);
    drawGauge(fuel); seal.visible = sk > 0.01; seal.scale.set(0.3 + 0.7 * sk, 1, 1);
    lightsM.emissiveIntensity = 0.4 + lights * 4; wheels.forEach((w) => (w.rotation.z = -roll / 0.36)); return g; };
  g.seatPt = () => toWorld(g, [V3(-0.25, 0.55, 0.42)])[0];
  g.dashPt = () => toWorld(g, [V3(0.33, 1.02, 0.05)])[0];
  g.capPt = () => toWorld(g, [V3(-1.75, 0.78, 0.95)])[0];
  g.batteryPt = () => toWorld(g, [V3(1.65, 1.0, 0.45)])[0];
  g.pts = () => toWorld(g, [V3(-2.25, 0, -0.95), V3(2.25, 0, -0.95), V3(-2.25, 0, 0.95), V3(2.25, 0, 0.95), V3(0.4, 1.5, 0)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- night service corridor + freight lift
export function dock(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0E1530');
  const rig = sunlight(scene, E, { col: '#DCE8FF', i: 1.3, pos: [2, 10, 6], target: [0, 0, -2], box: 14, sky: '#9FB8E6', ground: '#4A5468', hemi: 0.9, env: 0.15 });
  const concrete = canvasTex('conc', 256, 256, (c) => { c.fillStyle = '#B8BEC8'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '60,70,90'},0.12)`; c.fillRect(rnd(i * 3) * 256, rnd(i * 7) * 256, 4, 4); } c.strokeStyle = '#F2C230'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 128); c.lineTo(256, 128); c.stroke(); }, [10, 10]);
  const floor = plane(40, 40, mat({ map: concrete, roughness: 0.7 }), scene); floor.rotation.x = -Math.PI / 2; floor.name = 'floor';
  const wallM = mat({ color: '#D6DCE4' });
  // back wall with an opening for the roller door (x -2.5..2.5, height 4.4)
  box(10, 6, 0.4, wallM, -7.5, 3, -6, scene).name = 'wall'; box(10, 6, 0.4, wallM, 7.5, 3, -6, scene).name = 'wall'; box(5, 1.6, 0.4, wallM, 0, 5.2, -6, scene).name = 'wall';
  box(0.4, 6, 14, wallM, -6, 3, 1, scene).name = 'wall';
  const hz = label('hazard', 256, 32, (c) => { for (let i = -2; i < 18; i++) { c.fillStyle = i % 2 ? '#F2C230' : INK; c.beginPath(); c.moveTo(i * 16, 32); c.lineTo(i * 16 + 16, 0); c.lineTo(i * 16 + 32, 0); c.lineTo(i * 16 + 16, 32); c.fill(); } });
  [-2.65, 2.65].forEach((x) => { const p = box(0.3, 4.4, 0.45, mat({ map: hz }), x, 2.2, -5.95, scene); p.name = 'door frame'; });
  const slatT = canvasTex('slats', 64, 256, (c) => { c.fillStyle = '#C9D1DC'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#9AA1AC'; for (let y = 0; y < 256; y += 20) c.fillRect(0, y, 64, 5); }, [1, 3]);
  const roller = plane(5, 4.4, mat({ map: slatT, metalness: 0.3, roughness: 0.5 }), scene); roller.position.set(0, 2.2, -5.85); roller.name = 'roller door';
  const drum = cyl(0.3, 0.3, 5.2, mat({ color: '#6A7080' }), 0, 4.55, -5.75, scene, 16); drum.rotation.z = Math.PI / 2; drum.name = 'door drum';
  const ds = label('dsign', 768, 128, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 768, 128); c.fillStyle = INK; c.font = '900 70px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SERVICE  ENTRANCE', 384, 68); });
  const dsp = plane(3.6, 0.6, mat({ map: ds }), scene); dsp.position.set(0, 5.35, -5.78); dsp.userData.noSolid = true;
  // a normal people door beside it for scale
  const pd = new THREE.Group(); pd.position.set(-4.4, 0, -5.78); scene.add(pd); box(1.0, 2.1, 0.06, mat({ color: '#3C6FB6' }), 0, 1.05, 0, pd).name = 'people door'; box(0.06, 0.06, 0.12, mat({ color: '#DDE3EA' }), 0.35, 1.05, 0.05, pd).userData.noSolid = true;
  const exitT = label('exit', 256, 96, (c) => { c.fillStyle = '#2EA24E'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#FFFFFF'; c.font = '900 56px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', 128, 52); });
  const ex = plane(0.6, 0.22, mat({ map: exitT, emissive: '#FFFFFF', emissiveMap: exitT, emissiveIntensity: 0.8 }), pd); ex.position.set(0, 2.35, 0.04); ex.userData.noSolid = true;
  // outside: night street
  const street = plane(40, 20, mat({ color: '#2A2E3A' }), scene); street.rotation.x = -Math.PI / 2; street.position.set(0, 0.01, -16); street.userData.noSolid = true;
  const lampG = new THREE.Group(); lampG.position.set(3.5, 0, -11); scene.add(lampG); cyl(0.07, 0.07, 5, mat({ color: '#3A3E4C' }), 0, 2.5, 0, lampG, 8).userData.noSolid = true; const lb = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), glow('#FFE6A8', 3)); lb.position.y = 5; lampG.add(lb);
  const sl = new THREE.PointLight('#FFD89A', 8, 14, 1.6); sl.position.set(3.5, 4.6, -11); scene.add(sl);
  const inL = new THREE.PointLight('#E6F0FF', 5, 18, 1.4); inL.position.set(0, 5, 0); scene.add(inL);
  // freight lift at x 9 (shaft 5.4 wide x 3.6 deep), upper floor slab at y 4.6 with a cut-away front
  const LIFT = V3(10, 0, -2.5);
  const shaftM = mat({ color: '#8A92A0', metalness: 0.3 });
  box(0.3, 10, 3.8, shaftM, LIFT.x - 2.85, 5, LIFT.z, scene).name = 'lift shaft'; box(0.3, 10, 3.8, shaftM, LIFT.x + 2.85, 5, LIFT.z, scene).name = 'lift shaft'; box(6, 10, 0.3, shaftM, LIFT.x, 5, LIFT.z - 2.0, scene).name = 'lift shaft';
  const upper = box(10, 0.4, 8, mat({ color: '#D6DCE4' }), LIFT.x + 8, 4.4, LIFT.z, scene); upper.name = 'upper floor';
  const lab2 = label('lvl', 256, 128, (c) => { c.fillStyle = '#2F86E6'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#FFFFFF'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LEVEL 2', 128, 68); });
  const lv = plane(1.4, 0.7, mat({ map: lab2 }), scene); lv.position.set(LIFT.x + 3.4, 5.6, LIFT.z + 1.9); lv.userData.noSolid = true;
  const lab1 = label('lvl1', 256, 128, (c) => { c.fillStyle = '#9AA1AC'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#FFFFFF'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LEVEL 1', 128, 68); });
  const lv1 = plane(1.4, 0.7, mat({ map: lab1 }), scene); lv1.position.set(LIFT.x + 3.4, 1.0, LIFT.z + 1.9); lv1.userData.noSolid = true;
  const fl = label('freight', 768, 160, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 768, 160); c.fillStyle = INK; c.font = '900 70px Inter'; c.textAlign = 'center'; c.fillText('FREIGHT LIFT', 384, 78); c.font = '800 46px Inter'; c.fillText('MAX 5000 KG', 384, 136); });
  const flp = plane(3, 0.62, mat({ map: fl }), scene); flp.position.set(LIFT.x, 9.4, LIFT.z + 1.9); flp.userData.noSolid = true;
  const plat = new THREE.Group(); plat.position.copy(LIFT); scene.add(plat);
  box(5.4, 0.2, 3.6, mat({ color: '#5A6272', metalness: 0.4 }), 0, 0.1, 0, plat).name = 'lift platform';
  [-1, 1].forEach((s) => { const r = box(5.4, 0.06, 0.06, mat({ color: '#F2C230' }), 0, 1.1, s * 1.75, plat); r.userData.noSolid = true; });
  [[-2.65, -1.75], [2.65, -1.75], [-2.65, 1.75], [2.65, 1.75]].forEach(([x, z]) => box(0.08, 1.1, 0.08, mat({ color: '#F2C230' }), x, 0.6, z, plat).userData.noSolid = true);
  const cables = []; [-1.8, 1.8].forEach((x) => { const c = cyl(0.03, 0.03, 1, mat({ color: '#2A2A33' }), x, 0, 0, plat, 6); c.userData.noSolid = true; cables.push(c); });
  return { scene, rig, LIFT, plat,
    door: (k) => { const h = 4.4 * (1 - k); roller.scale.y = Math.max(0.001, 1 - k); roller.position.y = 4.4 - h / 2; },
    lift: (k) => { plat.position.y = LIFT.y + k * 4.6; cables.forEach((c) => { const len = 9.8 - plat.position.y; c.scale.y = len; c.position.y = len / 2; }); } };
}

// ---------------------------------------------------------------- checklist card
export function checklist() {
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 700; const tex = sTex(cv);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.73), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, toneMapped: false })); m.userData.noSolid = true; m.renderOrder = 5;
  const g = new THREE.Group(); g.add(m); g.visible = false; let key = '';
  const rows = ['BATTERY OFF', 'FUEL ¼ OR LESS', 'CAP SEALED'];
  g.set = ({ k = 1, ticks = 0 } = {}) => { g.visible = k > 0.01; m.scale.setScalar(k < 1 ? 0.3 + 0.7 * k + Math.sin(k * Math.PI) * 0.2 : 1);
    const kk = String(ticks); if (kk === key) return; key = kk; const c = cv.getContext('2d'); c.clearRect(0, 0, 768, 700);
    c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 14; c.beginPath(); c.roundRect(10, 10, 748, 680, 50); c.fill(); c.stroke();
    c.fillStyle = '#D8343F'; c.beginPath(); c.roundRect(10, 10, 748, 150, [50, 50, 0, 0]); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 76px Inter'; c.textAlign = 'center'; c.fillText('SAFETY RULES', 384, 112);
    c.textAlign = 'left'; rows.forEach((r, i) => { const y = 250 + i * 150; c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(60, y - 50, 80, 80); if (i < ticks) { c.strokeStyle = '#2EA24E'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(72, y - 8); c.lineTo(96, y + 18); c.lineTo(150, y - 60); c.stroke(); } c.fillStyle = INK; c.font = '900 62px Inter'; c.fillText(r, 175, y + 12); });
    tex.needsUpdate = true; };
  g.face = (cam) => g.quaternion.copy(cam.quaternion);
  g.set({ k: 0 }); return g;
}

// ---------------------------------------------------------------- glowing car outline (doesn't fit the door)
export function ghostOutline() {
  const t = label('ghostcar', 512, 400, (c) => { c.clearRect(0, 0, 512, 400); c.strokeStyle = '#FF3B4E'; c.lineWidth = 16; c.lineJoin = 'round'; c.setLineDash([34, 20]);
    c.beginPath(); c.moveTo(30, 330); c.lineTo(30, 210); c.lineTo(70, 160); c.lineTo(130, 70); c.lineTo(382, 70); c.lineTo(442, 160); c.lineTo(482, 210); c.lineTo(482, 330); c.closePath(); c.stroke();
    c.setLineDash([]); c.strokeRect(40, 330, 70, 50); c.strokeRect(402, 330, 70, 50); [[110, 245], [402, 245]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 34, 0, 7); c.stroke(); }); });
const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.72), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false })); m.userData.noSolid = true; m.renderOrder = 10;
  const xT = label('bigx', 256, 256, (c) => { c.strokeStyle = '#FF3B4E'; c.lineWidth = 40; c.lineCap = 'round'; c.beginPath(); c.moveTo(40, 40); c.lineTo(216, 216); c.moveTo(216, 40); c.lineTo(40, 216); c.stroke(); });
  const x = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: xT, transparent: true, toneMapped: false, depthTest: false })); x.userData.noSolid = true; x.renderOrder = 11; x.position.set(0, 0.2, 0.05);
  const g = new THREE.Group(); g.add(m, x); g.visible = false;
  g.set = (k, xk) => { g.visible = k > 0.01; m.material.opacity = k; x.visible = xk > 0.01; x.scale.setScalar(0.5 + 0.5 * xk); };
  return g;
}
