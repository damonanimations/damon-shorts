// Touchscreens kit (Damon Animations, 30 Nov 2026): "How does your phone know where your finger is?"
//   snowStreet(E)  -> bright snowy street: bus stop (red roof, bench, poster), snowy pines, houses, a SAUSAGE PHONE PEN stall,
//                     falling snow (.snow(t)), boot prints in the snow (.prints.visible). Ground y 0, footpath z 0..2, road z -4..-1.6.
//   bigPhone()     -> giant phone (1.5 m tall, screen faces +z): .set({ mode: 'chat'|'call'|'connected', sent, missed, tap, secs }),
//                     .pts('screen'|'top') world points for framing / QA.
//   hand3D(kind)   -> 'mitten' (green knit, cuff) or 'ink' (dark cartoon hand, matches the toons' ink-dot hands). Palm centre at origin.
//   sausage3D()    -> glossy snack sausage along -y (tip at origin).
//   touchRig()     -> x-ray: phone lying flat (screen up, +y), LCD, two layers of see-through wires (rows cyan, columns pink),
//                     a glowing charge dot at every crossing, a lift-off glass sheet, scan bar, target ring and charge sparks.
//                     .set({ lift, wires, charge, drains: [{ x, z, r, k }], scan, ring: { x, z, k } }), .sparks(t, x, z, topY, k)
//   finger3D()     -> x-ray finger pointing down (tip at origin): see-through skin, salty water inside, salt grains, zaps (.zap(t, k)).
import * as THREE from 'three';
import { mat, canvasTex, sky, sunlight, clouds } from './world.js';
import { rbox } from './road.js';
import { rnd, clamp } from './lib.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const INK = '#1F1C33';
const glow = (col, i = 2, o = {}) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, ...o });
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const ball = (r, m, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); b.position.set(x, y, z); b.scale.set(sx, sy, sz); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const plane = (w, h, m, parent) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.receiveShadow = true; if (parent) parent.add(p); return p; };

// ---------------------------------------------------------------- the snowy street
function pine(s = 1) {
  const g = new THREE.Group(), gm = mat({ color: '#2F7A52' }), sm = mat({ color: '#F6FAFF', roughness: 0.9 });
  cyl(0.1 * s, 0.14 * s, 0.8 * s, mat({ color: '#6B4A33' }), 0, 0.4 * s, 0, g);
  [[1.1, 1.3, 0.9], [0.85, 1.1, 1.6], [0.6, 0.9, 2.25]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r * s, h * s, 9), gm); c.position.y = y * s; c.castShadow = true; g.add(c);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.62 * s, h * 0.45 * s, 9), sm); cap.position.y = (y + h * 0.3) * s; g.add(cap); });
  return g;
}
function house(w, h, col, seed) {
  const g = new THREE.Group(), front = canvasTex('house' + seed, 256, 256, (c) => {
    c.fillStyle = col; c.fillRect(0, 0, 256, 256);
    [[40, 70], [150, 70], [40, 160]].forEach(([x, y]) => { c.fillStyle = '#FFE7B0'; c.fillRect(x, y, 66, 58); c.strokeStyle = '#FFFFFF'; c.lineWidth = 7; c.strokeRect(x, y, 66, 58); c.beginPath(); c.moveTo(x + 33, y); c.lineTo(x + 33, y + 58); c.stroke(); });
    c.fillStyle = '#7A3B2E'; c.fillRect(160, 150, 52, 106); c.fillStyle = '#F2C230'; c.beginPath(); c.arc(200, 205, 4, 0, 7); c.fill(); });
  rbox(w, h, w * 0.8, mat({ color: col }), 0, h / 2, 0, g, 0.06);
  const f = plane(w * 0.96, h * 0.96, mat({ map: front }), g); f.position.set(0, h / 2, w * 0.4 + 0.004);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, h * 0.6, 4), mat({ color: '#F6FAFF', roughness: 0.9 })); roof.rotation.y = Math.PI / 4; roof.position.y = h + h * 0.3; roof.castShadow = true; g.add(roof);
  return g;
}
const snowTex = () => canvasTex('snowground', 512, 512, (c) => { c.fillStyle = '#EEF4FF'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { c.fillStyle = rnd(i) > 0.5 ? 'rgba(255,255,255,0.9)' : 'rgba(170,195,235,0.35)'; const r = 1 + rnd(i * 3) * 3; c.beginPath(); c.arc(rnd(i * 7) * 512, rnd(i * 11) * 512, r, 0, 7); c.fill(); } }, [60, 60]);
const roadTex = () => canvasTex('slushroad', 512, 128, (c) => { c.fillStyle = '#8FA3BE'; c.fillRect(0, 0, 512, 128);
  c.fillStyle = 'rgba(240,246,255,0.75)'; for (let i = 0; i < 160; i++) c.fillRect(rnd(i) * 512, rnd(i * 5) * 128, 6 + rnd(i * 2) * 20, 2 + rnd(i * 9) * 4);
  c.fillStyle = 'rgba(70,86,110,0.5)'; [30, 52, 76, 98].forEach((y) => c.fillRect(0, y, 512, 8)); }, [12, 1]);
const posterTex = () => canvasTex('bus-poster', 256, 384, (c) => { const gr = c.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#3FA0FF'); gr.addColorStop(1, '#1D4FB8'); c.fillStyle = gr; c.fillRect(0, 0, 256, 384);
  c.fillStyle = '#FFFFFF'; c.font = '900 46px Inter'; c.textAlign = 'center'; c.fillText('HOT', 128, 90); c.fillText('COCOA', 128, 140);
  c.fillStyle = '#7A4A2E'; c.beginPath(); c.roundRect(78, 190, 100, 120, 14); c.fill(); c.fillStyle = '#F4EFE4'; c.beginPath(); c.ellipse(128, 196, 50, 14, 0, 0, 7); c.fill();
  c.strokeStyle = '#7A4A2E'; c.lineWidth = 12; c.beginPath(); c.arc(184, 250, 26, -1.2, 1.2); c.stroke(); });
export const pinTex = () => canvasTex('stall-sign', 1024, 320, (c) => { c.fillStyle = '#FFF6E2'; c.fillRect(0, 0, 1024, 320); c.strokeStyle = '#D8343F'; c.lineWidth = 22; c.strokeRect(11, 11, 1002, 298);
  c.fillStyle = '#D8343F'; c.font = '900 92px Inter'; c.textAlign = 'center'; c.fillText('SAUSAGE', 512, 128); c.fillStyle = INK; c.font = '900 84px Inter'; c.fillText('PHONE PEN', 512, 236);
  c.fillStyle = '#2E8B57'; c.font = '800 40px Inter'; c.fillText('NEW!', 900, 290); });
const boxTex = () => canvasTex('pen-box', 512, 768, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 512, 768); c.fillStyle = '#D8343F'; c.fillRect(0, 0, 512, 150);
  c.fillStyle = '#FFFFFF'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.fillText('SAUSAGE', 256, 70); c.fillText('PHONE PEN', 256, 134);
  c.save(); c.translate(256, 430); c.rotate(-0.5); c.fillStyle = INK; c.beginPath(); c.roundRect(-58, -200, 116, 400, 58); c.fill(); c.fillStyle = '#B8432A'; c.beginPath(); c.roundRect(-46, -188, 92, 376, 46); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.roundRect(-30, -160, 18, 260, 9); c.fill(); c.restore();
  c.fillStyle = INK; c.font = '800 44px Inter'; c.fillText('WORKS IN GLOVES!', 256, 720); });

export function snowStreet(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#2F86E6', horizon: '#CFEAFF', ground: '#E8F2FF', r: 420 });
  const sun = sunlight(scene, E, { col: '#FFF1DA', i: 2.7, pos: [9, 14, 12], target: [0, 0, 0], box: 14, sky: '#CFE6FF', ground: '#DCE8F7', hemi: 1.25, env: 0.25 });
  clouds(scene, [[-90, 55, -260, 30], [40, 70, -300, 38], [150, 48, -250, 26]]);
  const ground = plane(600, 600, mat({ map: snowTex(), roughness: 0.92 }), scene); ground.rotation.x = -Math.PI / 2; ground.name = 'snow';
  const road = plane(200, 2.4, mat({ map: roadTex(), roughness: 0.55 }), scene); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.006, -2.8); road.name = 'road';
  const sm = mat({ color: '#F6FAFF', roughness: 0.9 });
  for (let i = 0; i < 46; i++) { const x = -40 + i * 1.8 + rnd(i) * 0.6; if (Math.abs(x + 0.2) < 3.2 || Math.abs(x + 8) < 2.6) continue; ball(0.5 + rnd(i * 3) * 0.3, sm, x, 0, -1.25 + rnd(i * 5) * 0.15, scene, 1.6, 0.55, 0.8); }
  // bus stop (back panel z -0.95, bench front edge z -0.38, roof y 2.55)
  const stop = new THREE.Group(); scene.add(stop); stop.position.set(-0.2, 0, 0);
  const red = mat({ color: '#D8343F', roughness: 0.4 }), steel = mat({ color: '#3A4660', roughness: 0.4 });
  [-2.45, 2.45].forEach((x) => cyl(0.06, 0.06, 2.5, steel, x, 1.25, -0.95, stop));
  rbox(5.2, 0.14, 1.5, red, 0, 2.55, -0.35, stop, 0.06);
  rbox(5.26, 0.16, 1.56, sm, 0, 2.68, -0.35, stop, 0.08);
  const back = rbox(4.8, 2.2, 0.06, mat({ color: '#CFE3F5', roughness: 0.2 }), 0, 1.25, -0.98, stop, 0.02); back.name = 'shelter panel';
  const signPole = new THREE.Group(); signPole.position.set(3.1, 0, -0.6); scene.add(signPole);
  cyl(0.05, 0.05, 2.9, steel, 0, 1.45, 0, signPole);
  const busT = canvasTex('bus-sign', 256, 256, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.fillStyle = '#2E8B57'; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BUS', 128, 134); });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 32), [mat({ color: '#FFFFFF' }), mat({ map: busT }), mat({ map: busT })]); disc.rotation.x = Math.PI / 2; disc.position.set(0, 2.85, 0); disc.castShadow = true; signPole.add(disc);
  // the sausage-pen stall (S16), down the street at x -8
  const stall = new THREE.Group(); stall.position.set(-8, 0, -0.2); scene.add(stall);
  rbox(2.6, 1.0, 0.8, mat({ color: '#2E8B57', roughness: 0.6 }), 0, 0.5, 0, stall, 0.05);
  rbox(2.7, 0.08, 0.9, mat({ color: '#F4EFE4' }), 0, 1.04, 0, stall, 0.03);
  [-1.25, 1.25].forEach((x) => cyl(0.05, 0.05, 1.6, mat({ color: '#F4EFE4' }), x, 1.85, -0.3, stall));
  const signB = rbox(2.8, 0.88, 0.08, mat({ color: '#FFF6E2' }), 0, 2.95, -0.3, stall, 0.03);
  const signF = plane(2.7, 0.84, new THREE.MeshBasicMaterial({ map: pinTex(), color: '#EDEDF0' }), stall); signF.position.set(0, 2.95, -0.255);
  rbox(2.9, 0.1, 0.5, mat({ color: '#F6FAFF', roughness: 0.9 }), 0, 3.44, -0.3, stall, 0.04);
  const banT = canvasTex('stall-banner', 1024, 256, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 1024, 256); c.fillStyle = INK; c.font = '900 104px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WORKS IN GLOVES!', 512, 132); });
  const ban = plane(2.4, 0.6, new THREE.MeshBasicMaterial({ map: banT, color: '#EDEDF0' }), stall); ban.position.set(0, 0.5, 0.405);
  const pens = []; [-0.75, 0, 0.75].forEach((x, i) => { const b = rbox(0.42, 0.62, 0.16, mat({ color: '#F2C230' }), x, 1.39, 0.1, stall, 0.02);
    const f = plane(0.4, 0.6, new THREE.MeshBasicMaterial({ map: boxTex(), color: '#E4E4EA' }), stall); f.position.set(x, 1.39, 0.185); pens.push({ b, f }); });
  stall.pts = () => { stall.updateWorldMatrix(true, true); const L = []; for (const x of [-1.35, 1.35]) for (const y of [2.53, 3.37]) L.push(V3(x, y, -0.25).applyMatrix4(stall.matrixWorld)); return L; };
  stall.banPts = () => { stall.updateWorldMatrix(true, true); const L = []; for (const x of [-1.2, 1.2]) for (const y of [0.2, 0.8]) L.push(V3(x, y, 0.41).applyMatrix4(stall.matrixWorld)); return L; };
  stall.boxPts = () => { stall.updateWorldMatrix(true, true); const L = []; for (const x of [-0.96, 0.96]) for (const y of [1.08, 1.7]) L.push(V3(x, y, 0.19).applyMatrix4(stall.matrixWorld)); return L; };
  // background: houses and snowy pines
  [['#E8734A', -18, -16], ['#7FB6E8', -9, -18], ['#F2C230', 2, -17], ['#B8D86A', 12, -16], ['#E86A8A', 22, -18], ['#9A7FE8', -28, -18]].forEach(([col, x, z], i) => { const h = house(5, 4 + rnd(i) * 1.5, col, i); h.position.set(x, 0, z); scene.add(h); });
  for (let i = 0; i < 26; i++) { const p = pine(1.2 + rnd(i * 3) * 1.2); p.position.set(-45 + i * 3.6 + rnd(i) * 2, 0, -9 - rnd(i * 7) * 7); scene.add(p); }
  [[-4.6, 3.5], [5.6, 2.8], [-11.5, 1.2], [9, -0.4]].forEach(([x, z], i) => { const p = pine(1.0 + rnd(i) * 0.3); p.position.set(x, 0, z - 6); scene.add(p); });
  // falling snow (points, no depth write: never solid)
  const N = 900, pos = new Float32Array(N * 3), base = [];
  for (let i = 0; i < N; i++) base.push([(rnd(i) - 0.5) * 30, rnd(i * 3) * 9, (rnd(i * 7) - 0.4) * 22]);
  const flakeTex = canvasTex('flake', 64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const flakes = new THREE.Points(geo, new THREE.PointsMaterial({ map: flakeTex, size: 0.09, transparent: true, depthWrite: false, color: '#FFFFFF' })); flakes.userData.noSolid = true; scene.add(flakes);
  // boot prints in the snow, from the road edge to Damon's spot (S10b)
  const printT = canvasTex('bootprint', 128, 256, (c) => { c.clearRect(0, 0, 128, 256); c.fillStyle = 'rgba(90,125,190,0.8)'; c.beginPath(); c.ellipse(64, 80, 40, 66, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(64, 200, 32, 40, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(60,90,150,0.75)'; for (let i = 0; i < 4; i++) c.fillRect(34, 40 + i * 26, 60, 9); });
  const prints = new THREE.Group(); scene.add(prints); prints.visible = false;
  for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.44), new THREE.MeshBasicMaterial({ map: printT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    p.rotation.x = -Math.PI / 2; p.rotation.z = 0.15; p.position.set(3.4 - i * 0.42, 0.008, 1.0 + (i % 2) * 0.22 + i * 0.03); p.userData.noSolid = true; prints.add(p); }
  return { scene, sun, stop, stall, pens, prints, ground, signPole, flakes,
    snow(t) { for (let i = 0; i < N; i++) { const [x, y, z] = base[i]; pos[i * 3] = x + Math.sin(t * 0.8 + i) * 0.25; pos[i * 3 + 1] = ((y - t * 0.7) % 9 + 9) % 9; pos[i * 3 + 2] = z; } geo.attributes.position.needsUpdate = true; } };
}

// ---------------------------------------------------------------- the giant phone (screen faces +z)
export function bigPhone() {
  const g = new THREE.Group(), W = 0.74, Hh = 1.5, SW = 0.66, SH = 1.36;
  const body = rbox(W, Hh, 0.09, mat({ color: '#23232B', roughness: 0.3 }), 0, 0, 0, g, 0.09); body.name = 'phone';
  const cv = document.createElement('canvas'); cv.width = 528; cv.height = 1088; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, color: '#D6D9E0' })); scr.position.z = 0.0465; g.add(scr); scr.userData.noSolid = true;
  let key = '';
  const handset = (c, x, y, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = '#FFFFFF'; c.lineCap = 'round'; c.lineWidth = 16; c.beginPath(); c.arc(0, 14, 34, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.fillStyle = '#FFFFFF'; [Math.PI * 1.15, Math.PI * 1.85].forEach((a) => { c.save(); c.translate(Math.cos(a) * 34, 14 + Math.sin(a) * 34); c.rotate(a + Math.PI / 2); c.beginPath(); c.roundRect(-15, -8, 30, 20, 7); c.fill(); c.restore(); }); c.restore(); };
  const bubble = (c, x, y, w, h, col, txt, tcol, right) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 34); c.fill(); c.fillStyle = tcol; c.font = '700 40px Inter'; c.textAlign = right ? 'right' : 'left'; c.fillText(txt, right ? x + w - 30 : x + 30, y + h / 2 + 14); c.textAlign = 'left'; };
  g.set = ({ mode = 'chat', sent = 0, missed = 0, tap = 0, secs = 1 } = {}) => {
    const k = [mode, Math.round(sent * 20), missed, Math.round(tap * 10), secs].join('|'); if (k === key) return g; key = k;
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = INK; c.font = '700 30px Inter';
    if (mode === 'chat') {
      c.fillStyle = '#F4F6FB'; c.fillRect(0, 0, 528, 1088); c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 528, 190); c.fillStyle = INK; c.font = '700 30px Inter'; c.fillText('9:41', 34, 52);
      c.fillStyle = '#F28C28'; c.beginPath(); c.arc(80, 126, 40, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 40px Inter'; c.fillText('M', 66, 140); c.fillStyle = INK; c.font = '800 46px Inter'; c.fillText('Mum', 140, 142);
      bubble(c, 34, 260, 380, 100, '#E3E6EE', 'Where are you?', INK, false);
      bubble(c, 34, 390, 300, 100, '#E3E6EE', 'Bus come?', INK, false);
      if (sent > 0) { c.save(); c.globalAlpha = Math.min(1, sent * 1.5); const s = 0.6 + 0.4 * Math.min(1, sent * 1.3); c.translate(494, 560); c.scale(s, s); bubble(c, -400, 0, 400, 100, '#3C8BFF', 'Bus stop! 🚌', '#FFFFFF', true); c.restore();
        c.fillStyle = '#2E8B57'; c.font = '800 34px Inter'; c.textAlign = 'right'; c.globalAlpha = Math.min(1, sent * 1.5); c.fillText('Sent ✓', 494, 710); c.textAlign = 'left'; c.globalAlpha = 1; }
      c.fillStyle = '#FFFFFF'; c.fillRect(0, 930, 528, 158); c.fillStyle = '#E3E6EE'; c.beginPath(); c.roundRect(30, 960, 360, 84, 42); c.fill();
      c.fillStyle = tap > 0.5 ? '#1D5FD8' : '#3C8BFF'; c.beginPath(); c.arc(452, 1002, 46, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(432, 980); c.lineTo(478, 1002); c.lineTo(432, 1024); c.closePath(); c.fill();
    } else {
      const gr = c.createLinearGradient(0, 0, 0, 1088); gr.addColorStop(0, mode === 'call' ? '#2A3A7A' : '#1E6A48'); gr.addColorStop(1, mode === 'call' ? '#11183A' : '#0E3A28'); c.fillStyle = gr; c.fillRect(0, 0, 528, 1088);
      c.fillStyle = '#FFFFFF'; c.font = '700 30px Inter'; c.fillText('9:41', 34, 52);
      if (missed > 0) { c.fillStyle = '#D8343F'; c.beginPath(); c.roundRect(104, 92, 320, 70, 35); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 38px Inter'; c.textAlign = 'center'; c.fillText(missed + ' MISSED', 264, 140); c.textAlign = 'left'; }
      c.fillStyle = '#F28C28'; c.beginPath(); c.arc(264, 330, 96, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 96px Inter'; c.textAlign = 'center'; c.fillText('M', 264, 364);
      c.font = '900 76px Inter'; c.fillText('Mum', 264, 530); c.font = '600 40px Inter'; c.fillStyle = 'rgba(255,255,255,0.8)';
      c.fillText(mode === 'call' ? 'calling…' : 'Connected  0:0' + secs, 264, 600); c.textAlign = 'left';
      if (mode === 'call') { [[134, '#D8343F'], [394, '#2EC26A']].forEach(([x, col], i) => { c.fillStyle = col; c.beginPath(); c.arc(x, 900, 74, 0, 7); c.fill();
          handset(c, x, 900, i ? -0.45 : Math.PI * 0.75); }); }
      else { c.fillStyle = '#D8343F'; c.beginPath(); c.arc(264, 900, 74, 0, 7); c.fill(); handset(c, 264, 900, Math.PI * 0.75); }
    }
    tex.needsUpdate = true; return g; };
  g.set({});
  g.screenUV = (u, v) => V3((u - 0.5) * SW, (0.5 - v) * SH, 0.05);   // canvas (0..1) -> local point on the screen
  g.pts = (name) => { g.updateWorldMatrix(true, true); const L = [];
    if (name === 'screen') for (const x of [-SW / 2, SW / 2]) for (const y of [-SH / 2, SH / 2]) L.push(V3(x, y, 0.05).applyMatrix4(g.matrixWorld));
    if (name === 'top') for (const x of [-SW / 2 + 0.06, SW / 2 - 0.06]) for (const y of [SH / 2 - 0.05, SH / 2 - 0.62]) L.push(V3(x, y, 0.05).applyMatrix4(g.matrixWorld));
    if (name === 'body') for (const x of [-W / 2, W / 2]) for (const y of [-Hh / 2, Hh / 2]) L.push(V3(x, y, 0).applyMatrix4(g.matrixWorld));
    return L; };
  return g;
}

// ---------------------------------------------------------------- hands and the sausage
const knitTex = () => canvasTex('knit', 256, 256, (c) => { c.fillStyle = '#2E8B57'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 4;
  for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y + 12); c.lineTo(x + 16, y); c.stroke(); } }, [3, 3]);
const cuffTex = () => canvasTex('cuff', 256, 64, (c) => { c.fillStyle = '#F4EFE4'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#D8343F'; c.fillRect(0, 20, 256, 24); }, [4, 1]);
/** palm centre at origin, fingers toward +y, thumb toward -x, back of the hand toward -z */
export function hand3D(kind = 'mitten', s = 1) {
  const g = new THREE.Group(), m = kind === 'mitten' ? mat({ map: knitTex(), roughness: 0.95 }) : mat({ color: INK, roughness: 0.5 });
  ball(0.3 * s, m, 0, 0.04 * s, 0, g, 1, 1.25, 0.62);
  const th = ball(0.12 * s, m, -0.27 * s, -0.02 * s, 0.03 * s, g, 0.9, 1.6, 0.85); th.rotation.z = 0.6;
  if (kind === 'mitten') { const cf = cyl(0.25 * s, 0.24 * s, 0.22 * s, mat({ map: cuffTex(), roughness: 0.95 }), 0, -0.38 * s, 0, g, 24); cf.scale.z = 0.66; }
  else { const wr = cyl(0.12 * s, 0.11 * s, 0.4 * s, m, 0, -0.45 * s, 0, g, 16); }
  g.traverse((o) => { if (o.isMesh) o.name = kind === 'mitten' ? 'mitten' : 'hand'; });
  return g;
}
/** glossy snack sausage along -y, tip at origin */
export function sausage3D(len = 1.0, r = 0.075) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#B8432A', roughness: 0.22, metalness: 0.05 });
  const s = new THREE.Mesh(new THREE.CapsuleGeometry(r, len - 2 * r, 8, 20), m); s.position.y = len / 2; s.castShadow = true; s.name = 'sausage'; g.add(s);
  const knot = ball(r * 0.45, mat({ color: '#8A2E1C' }), 0, len + r * 0.1, 0, g); knot.name = 'sausage';
  const hl = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.18, (len - 2 * r) * 0.6, 4, 8), new THREE.MeshBasicMaterial({ color: '#FFD6C4', transparent: true, opacity: 0.5 })); hl.position.set(-r * 0.55, len * 0.5, r * 0.62); hl.userData.noSolid = true; g.add(hl);
  return g;
}

// ---------------------------------------------------------------- x-ray: the touch grid (phone lying flat, screen up)
export const GRID = { cols: 7, rows: 14, dx: 0.09, dz: 0.09, y: 0.06 };
export function touchRig() {
  const g = new THREE.Group(), W = 0.74, Lz = 1.5;
  const shell = rbox(W, 0.09, Lz, new THREE.MeshStandardMaterial({ color: '#3B5BC4', emissive: '#1B2E7A', emissiveIntensity: 0.5, transparent: true, opacity: 0.35, depthWrite: false }), 0, -0.02, 0, g, 0.06); shell.name = 'phone (x-ray)'; shell.userData.noSolid = true;
  const lcdT = canvasTex('lcd', 256, 512, (c) => { c.fillStyle = '#0E1840'; c.fillRect(0, 0, 256, 512);
    const cols = ['#F28C28', '#3C8BFF', '#2EC26A', '#D8343F', '#F2C230', '#9A7FE8'];
    for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { c.fillStyle = cols[(r * 4 + k) % 6]; c.globalAlpha = 0.45; c.beginPath(); c.roundRect(22 + k * 56, 40 + r * 70, 42, 42, 12); c.fill(); } c.globalAlpha = 1; });
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1.36), new THREE.MeshBasicMaterial({ map: lcdT })); lcd.rotation.x = -Math.PI / 2; lcd.position.y = 0.03; lcd.userData.noSolid = true; g.add(lcd);
  const C = GRID, x0 = -(C.cols - 1) * C.dx / 2, z0 = -(C.rows - 1) * C.dz / 2;
  const rowM = glow('#5FE6FF', 1.6), colM = glow('#FF6FD0', 1.6), wires = new THREE.Group(); g.add(wires);
  for (let r = 0; r < C.rows; r++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.008, 0.008), rowM); b.position.set(0, C.y - 0.006, z0 + r * C.dz); b.userData.noSolid = true; wires.add(b); }
  for (let k = 0; k < C.cols; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 1.3), colM); b.position.set(x0 + k * C.dx, C.y + 0.006, 0); b.userData.noSolid = true; wires.add(b); }
  const dots = [];
  for (let r = 0; r < C.rows; r++) for (let k = 0; k < C.cols; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), glow('#FFE14D', 2.2)); d.position.set(x0 + k * C.dx, C.y, z0 + r * C.dz); d.userData = { noSolid: true, r, k }; g.add(d); dots.push(d); }
  const glass = rbox(0.7, 0.025, 1.44, new THREE.MeshStandardMaterial({ color: '#BFEFFF', transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false }), 0, 0.09, 0, g, 0.012); glass.name = 'glass'; glass.userData.noSolid = true;
  const scan = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.004, 0.05), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6, depthWrite: false })); scan.position.y = C.y + 0.02; scan.userData.noSolid = true; g.add(scan);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 8, 40), glow('#FF4D6D', 2.5)); ring.rotation.x = Math.PI / 2; ring.position.y = C.y + 0.03; ring.userData.noSolid = true; g.add(ring);
  const sparks = []; for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.012, 0), glow('#FFF6A0', 4)); s.userData.noSolid = true; g.add(s); sparks.push(s); }
  g.dots = dots; g.glass = glass; g.wires = wires;
  g.set = ({ lift = 0, wires: w = 1, charge = 1, drains = [], scan: sc = null, ring: rg = null } = {}) => {
    glass.position.y = 0.09 + lift * 0.45; wires.visible = w > 0.02;
    rowM.emissiveIntensity = colM.emissiveIntensity = 1.6 * w;
    dots.forEach((d) => { let k = 1; drains.forEach((dr) => { const dd = Math.hypot(d.position.x - dr.x, d.position.z - dr.z); if (dd < dr.r) k = Math.min(k, 1 - dr.k * (1 - 0.35 * dd / dr.r)); });
      let flash = 0; if (sc) { const zr = z0 + sc * C.dz * (C.rows - 1); flash = Math.max(0, 1 - Math.abs(d.position.z - zr) / 0.07); }
      const c = charge * k, drained = k < 0.6, red = drained && flash > 0.2; d.visible = c > 0.04 || drained;
      d.scale.setScalar(drained ? (red ? 1.1 : 0.85) : 0.4 + 0.75 * c + 0.4 * flash); d.material.emissiveIntensity = drained ? (red ? 3 : 0.25) : 0.6 + 2.0 * c + 2 * flash;
      const col = red ? '#FF4D6D' : drained ? '#6B7AA8' : '#FFE14D'; d.material.color.set(col); d.material.emissive.set(red ? '#FF4D6D' : drained ? '#2A3770' : '#FFE14D'); });   // drained crossings go dark navy, flash red when scanned
    scan.visible = !!sc && sc >= 0 && sc <= 1; if (scan.visible) scan.position.z = z0 + sc * C.dz * (C.rows - 1);
    ring.visible = !!rg && rg.k > 0.02; if (ring.visible) { ring.position.x = rg.x; ring.position.z = rg.z; ring.scale.setScalar(0.9 + 0.9 * rg.k); ring.material.emissiveIntensity = 2.5 * rg.k; }
    return g; };
  /** charge sparks flowing from the crossings near (x, z) up to topY */
  g.sparks = (t, x = 0, z = 0, topY = 0.3, k = 0) => sparks.forEach((s, i) => { s.visible = k > 0.02; if (!s.visible) return;
    const a = rnd(i) * Math.PI * 2, rr = 0.03 + rnd(i * 3) * 0.08, ph = ((t * 1.6 + rnd(i * 7)) % 1);
    s.position.set(x + Math.cos(a) * rr * (1 - ph), C.y + 0.03 + ph * (topY - C.y), z + Math.sin(a) * rr * (1 - ph)); s.scale.setScalar(k * (1 - ph * 0.5)); s.rotation.y = t * 5 + i; });
  g.gridPt = (k, r) => V3(x0 + k * C.dx, C.y, z0 + r * C.dz);
  g.pts = (name) => { g.updateWorldMatrix(true, true); const L = [];
    if (name === 'grid') for (const x of [-0.31, 0.31]) for (const z of [-0.62, 0.62]) L.push(V3(x, C.y, z).applyMatrix4(g.matrixWorld));
    if (name === 'phone') for (const x of [-W / 2, W / 2]) for (const z of [-Lz / 2, Lz / 2]) L.push(V3(x, 0, z).applyMatrix4(g.matrixWorld));
    return L; };
  g.set({});
  return g;
}

/** x-ray finger pointing down -y, tip at origin: see-through skin, salty water inside, salt grains, nail on +z */
export function finger3D(R = 0.085, len = 0.75) {
  const g = new THREE.Group();
  const skin = new THREE.Mesh(new THREE.CapsuleGeometry(R, len, 8, 24), new THREE.MeshStandardMaterial({ color: '#F2A57C', roughness: 0.5, transparent: true, opacity: 0.55, depthWrite: false })); skin.position.y = R + len / 2; skin.renderOrder = 3; skin.name = 'finger'; skin.userData.noSolid = true; g.add(skin);
  const water = new THREE.Mesh(new THREE.CapsuleGeometry(R * 0.72, len, 6, 20), new THREE.MeshStandardMaterial({ color: '#4FC3FF', emissive: '#1E8CE0', emissiveIntensity: 0.7, transparent: true, opacity: 0.55, depthWrite: false })); water.position.y = R + len / 2; water.renderOrder = 2; water.userData.noSolid = true; g.add(water);
  [0.42, 0.68].forEach((f) => { const cr = new THREE.Mesh(new THREE.TorusGeometry(R * 1.0, R * 0.07, 6, 28), mat({ color: '#C9725A' })); cr.rotation.x = Math.PI / 2; cr.position.y = R + len * f; cr.userData.noSolid = true; g.add(cr); });   // knuckle creases
  const nail = new THREE.Mesh(new THREE.SphereGeometry(R * 0.7, 16, 10), mat({ color: '#FFE3E8', roughness: 0.3 })); nail.scale.set(0.95, 1.3, 0.35); nail.position.set(0, R * 1.5, R * 0.86); nail.userData.noSolid = true; g.add(nail);
  const salts = []; for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.016), mat({ color: '#FFFFFF', emissive: '#FFFFFF', emissiveIntensity: 0.4 })); s.userData.noSolid = true; s.renderOrder = 2; g.add(s); salts.push(s); }
  const zaps = []; for (let i = 0; i < 10; i++) { const z = new THREE.Mesh(new THREE.OctahedronGeometry(0.014, 0), glow('#FFF6A0', 5)); z.scale.set(1, 2.6, 1); z.userData.noSolid = true; g.add(z); zaps.push(z); }
  g.update = (t, zapK = 0) => { if (g.isSolid) { salts.forEach((s) => (s.visible = false)); zaps.forEach((z) => (z.visible = false)); return; } salts.forEach((s) => (s.visible = true)); salts.forEach((s, i) => { const a = rnd(i) * 6.28 + t * 0.6, rr = R * 0.45 * rnd(i * 3); s.position.set(Math.cos(a) * rr, R + 0.05 + rnd(i * 5) * (len - 0.05) + Math.sin(t * 1.3 + i) * 0.02, Math.sin(a) * rr); s.rotation.set(t + i, t * 0.7 + i, 0); });
    zaps.forEach((z, i) => { z.visible = zapK > 0.02; if (!z.visible) return; const ph = (t * 2.2 + rnd(i * 9)) % 1; z.position.set((rnd(i) - 0.5) * R * 0.9, R * 0.3 + (1 - ph) * len, (rnd(i * 4) - 0.5) * R * 0.9); z.rotation.y = t * 9 + i; z.scale.setScalar(zapK); }); };
  const xr = [water, ...salts, ...zaps];
  /** solid(true): an ordinary opaque finger (touch shots); solid(false): the x-ray look */
  g.solid = (on) => { skin.material.opacity = on ? 1 : 0.55; skin.material.transparent = !on; skin.material.depthWrite = on; skin.material.needsUpdate = true; skin.renderOrder = on ? 0 : 3; xr.forEach((o) => (o.visible = !on && o.visible)); water.visible = !on; g.isSolid = on; };
  g.update(0, 0);
  g.pts = () => { g.updateWorldMatrix(true, true); return [V3(-R, 0.02, 0), V3(R, 0.02, 0), V3(-R, len * 0.7, 0), V3(R, len * 0.7, 0)].map((p) => p.applyMatrix4(g.matrixWorld)); };
  return g;
}
