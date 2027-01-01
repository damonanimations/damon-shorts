// City kit, QUALITY PASS (Damon Animations, 14 Dec 2026) — built to close the gap with Ricks Clips (see the Youtube project's
// quality-gap-study.md): a real HDRI sky + image-based lighting, a low warm sun with long shadows, textured surfaces
// everywhere (bump/normal maps made from canvas height maps), dense set dressing (foreground / mid / background).
//   street(E, { hdri })  a sunny downtown street along z: asphalt road with markings, tiled sidewalks with curbs, brick /
//                        stone / concrete buildings with windows and shopfronts + awnings, a glass skyscraper on the right
//                        (face at x = 8, z -6..-26, 140 m tall), lamps, trees, benches, bins, hydrant, traffic lights, parked cars.
//                        returns { scene, sun, TOWER: {x, z0, z1, h}, TARGET (V3 on the sidewalk), target (decal), ped(x,z) }
//   coin() / pen() / leaf() / bullet()   hero props (coin & pen with real metal/plastic materials)
//   airStreaks(n)        .set(centre, k, t) wind lines streaming up past a falling object
//   confetti(n)          .set(centre, k, t)
//   impact()             .set(p, k, t) cracks decal + dust puff where something hits the pavement
//   draw helpers for 2D hand props: pan2D, iceCream2D, coffee2D
import * as THREE from 'three';
import { mat, canvasTex } from './world.js';
import { rnd, clamp } from './lib.js';
import { INK } from './toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const S = THREE.SRGBColorSpace;
// ── texture helpers ─────────────────────────────────────────────
const cvs = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const tex = (c, rep = [1, 1], srgb = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; if (srgb) t.colorSpace = S; return t; };
// normal map from a grey height canvas (Sobel)
function normalFrom(c, strength = 2) {
  const w = c.width, h = c.height, src = c.getContext('2d').getImageData(0, 0, w, h).data, out = cvs(w, h, () => {}), o = out.getContext('2d'), od = o.createImageData(w, h);
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    od.data[i] = ((-dx / l) * 0.5 + 0.5) * 255; od.data[i + 1] = ((dy / l) * 0.5 + 0.5) * 255; od.data[i + 2] = ((1 / l) * 0.5 + 0.5) * 255; od.data[i + 3] = 255; }
  o.putImageData(od, 0, 0); return out;
}
const R = (i) => rnd(i);
const noiseFill = (x, w, h, n, cols, seed = 1, sz = [1, 3]) => { for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; const s = sz[0] + R(seed + i * 3) * (sz[1] - sz[0]); x.fillRect(R(seed + i) * w, R(seed + i * 7 + 1) * h, s, s); } };
// PBR material from a colour canvas + height canvas
function pbr(color, height, { rep = [1, 1], rough = 0.85, metal = 0, ns = 2, nScale = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tex(color, rep), roughness: rough, metalness: metal });
  if (height) { m.normalMap = tex(normalFrom(height, ns), rep, false); m.normalScale.set(nScale, nScale); }
  return m;
}
// ── surfaces ────────────────────────────────────────────────────
function asphalt() {
  const col = cvs(512, 512, (x, w, h) => { x.fillStyle = '#4A4D55'; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 9000, ['#3E4048', '#585B63', '#2F3138', '#62656C'], 11, [1, 2.5]);
    x.strokeStyle = 'rgba(25,26,30,0.55)'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.beginPath(); let px = R(i * 9) * w, py = R(i * 5) * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (R(i * 30 + k) - 0.5) * 60; py += R(i * 40 + k) * 40; x.lineTo(px, py); } x.stroke(); }
    x.fillStyle = 'rgba(30,31,36,0.35)'; x.fillRect(60, 300, 180, 120); });
  const hgt = cvs(512, 512, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 9000, ['#6A6A6A', '#9A9A9A', '#555', '#B0B0B0'], 12, [1, 2.5]); });
  return pbr(col, hgt, { rep: [3, 40], rough: 0.92, ns: 3 });
}
function pavers() {
  const col = cvs(512, 512, (x, w, h) => { x.fillStyle = '#B9B2A6'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const v = R(r * 4 + c) * 18 - 9; x.fillStyle = `rgb(${190 + v},${183 + v},${170 + v})`; x.fillRect(c * 128 + 3, r * 128 + 3, 122, 122); }
    noiseFill(x, w, h, 5000, ['rgba(120,110,95,0.35)', 'rgba(230,225,215,0.35)'], 21, [1, 2]); x.fillStyle = 'rgba(80,70,60,0.15)'; x.beginPath(); x.ellipse(320, 200, 40, 26, 0.3, 0, 7); x.fill(); });
  const hgt = cvs(512, 512, (x, w, h) => { x.fillStyle = '#202020'; x.fillRect(0, 0, w, h); x.fillStyle = '#C8C8C8'; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) x.fillRect(c * 128 + 4, r * 128 + 4, 120, 120); });
  return pbr(col, hgt, { rep: [2, 30], rough: 0.88, ns: 4 });
}
function concrete(col0 = '#C9C4BA') {
  const col = cvs(256, 256, (x, w, h) => { x.fillStyle = col0; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 3000, ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.12)'], 31, [1, 3]); });
  const hgt = cvs(256, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 3000, ['#707070', '#909090'], 32, [1, 3]); });
  return pbr(col, hgt, { rep: [4, 4], rough: 0.9, ns: 1.5 });
}
// facade: one bay (3 m wide) x one floor (3.2 m) with a window, in brick / stone / concrete
function facade(style, seed) {
  const pal = { brick: ['#A4523A', '#8E4330', '#B4634A', '#7E3A2A'], stone: ['#D8C8A8', '#CDBB98', '#E2D4B6', '#C2AF8C'], concrete: ['#B8BCC2', '#AAB0B8', '#C6CAD0', '#9EA4AC'] }[style];
  const frameCol = { brick: '#F2EEE6', stone: '#5A6A7A', concrete: '#2E3A48' }[style];
  const drawWall = (x, w, h, hm) => {
    if (style === 'brick') { const bh = 22, bw = 60; for (let r = 0; r * bh < h; r++) for (let c = -1; c * bw < w; c++) { const ox = (r % 2) * bw / 2;
        x.fillStyle = hm ? '#C0C0C0' : pal[Math.floor(R(seed + r * 31 + c) * 4)]; x.fillRect(c * bw + ox + 2, r * bh + 2, bw - 4, bh - 4); } }
    else if (style === 'stone') { const bh = 48, bw = 128; for (let r = 0; r * bh < h; r++) for (let c = -1; c * bw < w; c++) { const ox = (r % 2) * bw / 2;
        x.fillStyle = hm ? '#C8C8C8' : pal[Math.floor(R(seed + r * 13 + c) * 4)]; x.fillRect(c * bw + ox + 2, r * bh + 2, bw - 4, bh - 4); } }
    else { x.fillStyle = hm ? '#C0C0C0' : pal[0]; x.fillRect(0, 0, w, h); if (!hm) noiseFill(x, w, h, 2500, ['rgba(0,0,0,0.07)', 'rgba(255,255,255,0.08)'], seed, [1, 3]);
      x.fillStyle = hm ? '#909090' : 'rgba(0,0,0,0.12)'; x.fillRect(0, h - 26, w, 6); }
  };
  const win = (x, hm, w, h) => { const wx = 120, wy = 120, ww = 272, wh = 300;
    x.fillStyle = hm ? '#E6E6E6' : frameCol; x.fillRect(wx - 14, wy - 14, ww + 28, wh + 28);           // frame
    if (hm) { x.fillStyle = '#505050'; x.fillRect(wx, wy, ww, wh); }
    else { const g = x.createLinearGradient(wx, wy, wx + ww, wy + wh); g.addColorStop(0, '#9CC8EC'); g.addColorStop(0.45, '#486C92'); g.addColorStop(0.55, '#2E4A6A'); g.addColorStop(1, '#5E86AE'); x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
      x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.moveTo(wx + 30, wy); x.lineTo(wx + 90, wy); x.lineTo(wx + 20, wy + wh); x.lineTo(wx - 40 + 40, wy + wh); x.fill();
      if (R(seed * 3) > 0.6) { x.fillStyle = 'rgba(255,214,150,0.55)'; x.fillRect(wx + 8, wy + wh * 0.55, ww - 16, wh * 0.45 - 8); } }
    x.fillStyle = hm ? '#E6E6E6' : frameCol; x.fillRect(wx + ww / 2 - 7, wy, 14, wh); x.fillRect(wx, wy + wh * 0.45, ww, 12);
    x.fillStyle = hm ? '#F0F0F0' : '#EDE6DA'; x.fillRect(wx - 26, wy + wh + 10, ww + 52, 20);            // sill
  };
  const col = cvs(512, 512, (x, w, h) => { drawWall(x, w, h, false); win(x, false, w, h); });
  const hgt = cvs(512, 512, (x, w, h) => { x.fillStyle = '#404040'; x.fillRect(0, 0, w, h); drawWall(x, w, h, true); win(x, true, w, h); });
  const m = pbr(col, hgt, { rough: 0.8, ns: 3 }); m.userData.bay = [3, 3.2]; return m;
}
function glassTower() {
  const col = cvs(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#9EC6E8'); g.addColorStop(0.5, '#3F6F9E'); g.addColorStop(1, '#6E9CC8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2A3442'; x.fillRect(0, 0, w, 40); x.fillRect(0, 0, 10, h); x.fillRect(w / 2 - 5, 40, 10, h - 40); x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(20, 60, 40, h - 80); });
  const hgt = cvs(256, 512, (x, w, h) => { x.fillStyle = '#707070'; x.fillRect(0, 0, w, h); x.fillStyle = '#E0E0E0'; x.fillRect(0, 0, w, 40); x.fillRect(0, 0, 10, h); x.fillRect(w / 2 - 5, 40, 10, h - 40); });
  const m = pbr(col, hgt, { rough: 0.12, metal: 0.55, ns: 3 }); m.envMapIntensity = 1.4; m.userData.bay = [2.4, 3.8]; return m;
}
const bayTex = (m, w, h) => { const c = m.clone(); ['map', 'normalMap'].forEach((k) => { if (m[k]) { c[k] = m[k].clone(); c[k].needsUpdate = true; c[k].repeat.set(Math.max(1, Math.round(w / m.userData.bay[0])), Math.max(1, Math.round(h / m.userData.bay[1]))); } }); return c; };
function shopTex(name, col, seed) {
  return tex(cvs(1024, 512, (x, w, h) => { x.fillStyle = '#2B2F36'; x.fillRect(0, 0, w, h);
    x.fillStyle = col; x.fillRect(0, 0, w, 120); x.fillStyle = '#FFFFFF'; x.font = '900 86px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, w / 2, 64);
    const g = x.createLinearGradient(0, 140, w, h); g.addColorStop(0, '#8FB8D8'); g.addColorStop(0.5, '#3B5672'); g.addColorStop(1, '#6E92B4'); x.fillStyle = g; x.fillRect(30, 150, w - 60, h - 170);
    x.fillStyle = 'rgba(255,220,170,0.5)'; x.fillRect(60, 300, w - 120, 180);
    for (let i = 0; i < 6; i++) { x.fillStyle = ['#E2463E', '#F2C230', '#3C9DD8', '#5BA87A'][i % 4]; x.fillRect(100 + i * 140, 360, 80, 110); }
    x.fillStyle = '#2B2F36'; x.fillRect(w / 2 - 6, 150, 12, h - 170); x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(80, 160, 60, h - 200); }));
}
// ── props ───────────────────────────────────────────────────────
const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 24) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const metal = (c, r = 0.4) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.7, roughness: r });
function lamp(p) { const g = new THREE.Group(); const m = metal('#2F4A3C', 0.5); cyl(0.12, 0.16, 0.5, m, 0, 0.25, 0, g); cyl(0.06, 0.08, 5.2, m, 0, 2.8, 0, g);
  const arm = box(1.3, 0.08, 0.08, m, -0.6, 5.3, 0, g); const hd = cyl(0.28, 0.18, 0.28, m, -1.2, 5.15, 0, g); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), new THREE.MeshStandardMaterial({ color: '#FFF1C8', emissive: '#FFE2A0', emissiveIntensity: 0.6 })); bulb.position.set(-1.2, 4.98, 0); g.add(bulb); g.name = 'lamp'; p.add(g); return g; }
function tree(p, s = 1, seed = 1) { const g = new THREE.Group(); g.scale.setScalar(s);
  const barkC = cvs(128, 256, (x, w, h) => { x.fillStyle = '#5C4330'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = i % 2 ? '#4A3424' : '#6E5440'; x.fillRect(R(seed + i) * w, 0, 3 + R(i) * 5, h); } });
  const barkH = cvs(128, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = i % 2 ? '#404040' : '#C0C0C0'; x.fillRect(R(seed + i) * w, 0, 3 + R(i) * 5, h); } });
  cyl(0.16, 0.24, 3.2, pbr(barkC, barkH, { rep: [2, 2], ns: 4 }), 0, 1.6, 0, g).name = 'tree';
  const leafC = cvs(256, 256, (x, w, h) => { x.fillStyle = '#3F7A34'; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 4000, ['#2F6228', '#5A9A44', '#76B356', '#245020'], seed * 7, [2, 6]); });
  const leafH = cvs(256, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); noiseFill(x, w, h, 4000, ['#303030', '#E0E0E0'], seed * 7, [2, 6]); });
  const lm = pbr(leafC, leafH, { rep: [2, 2], ns: 5, rough: 0.8 });
  [[0, 3.9, 0, 1.4], [0.8, 3.5, 0.3, 1.0], [-0.7, 3.6, -0.2, 1.05], [0.2, 4.6, -0.3, 1.0]].forEach(([x, y, z, r], i) => { const ge = new THREE.IcosahedronGeometry(r, 3), pa = ge.attributes.position;
    for (let k = 0; k < pa.count; k++) { const v = V3(pa.getX(k), pa.getY(k), pa.getZ(k)), n = 1 + 0.16 * Math.sin(v.x * 5 + seed) * Math.cos(v.y * 4 + i) + 0.08 * Math.sin(v.z * 9); v.multiplyScalar(n); pa.setXYZ(k, v.x, v.y, v.z); }
    ge.computeVertexNormals(); const me = new THREE.Mesh(ge, lm); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; me.name = 'tree'; g.add(me); });
  p.add(g); return g; }
function bench(p) { const g = new THREE.Group(); const wd = pbr(cvs(128, 64, (x, w, h) => { x.fillStyle = '#9A6A3E'; x.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(60,35,15,0.4)'; x.fillRect(0, R(i) * h, w, 1.5); } }), null, { rep: [1, 1] });
  const m = metal('#2E3238'); [0, 0.18, 0.36].forEach((z) => box(1.8, 0.05, 0.14, wd, 0, 0.48, z - 0.18, g)); [0.62, 0.8].forEach((y) => box(1.8, 0.12, 0.04, wd, 0, y, -0.32, g)); [-0.8, 0.8].forEach((x) => { box(0.06, 0.48, 0.5, m, x, 0.24, -0.05, g); box(0.06, 0.5, 0.06, m, x, 0.7, -0.32, g); });
  g.traverse((o) => { if (o.isMesh) o.name = 'bench'; }); p.add(g); return g; }
function bin(p) { const g = new THREE.Group(); cyl(0.32, 0.28, 0.95, metal('#2F4A3C', 0.6), 0, 0.475, 0, g).name = 'bin'; cyl(0.34, 0.34, 0.06, metal('#1E2E26'), 0, 0.98, 0, g).name = 'bin'; p.add(g); return g; }
function hydrant(p) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#D8343F', roughness: 0.45, metalness: 0.2 }); cyl(0.16, 0.18, 0.55, m, 0, 0.28, 0, g); new THREE.Mesh(); const t = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 10, 0, 6.3, 0, 1.6), m); t.position.y = 0.55; g.add(t); cyl(0.06, 0.06, 0.44, m, 0, 0.4, 0, g).rotation.z = Math.PI / 2; g.traverse((o) => { if (o.isMesh) { o.name = 'hydrant'; o.castShadow = true; } }); p.add(g); return g; }
function trafficLight(p) { const g = new THREE.Group(), m = metal('#2A2E34', 0.5); cyl(0.07, 0.09, 4.2, m, 0, 2.1, 0, g); const hb = box(0.38, 1.0, 0.3, metal('#1E2226', 0.6), 0, 4.0, 0.2, g);
  [['#E2463E', 4.3, 1.2], ['#F2C230', 4.0, 0.2], ['#3FC86A', 3.7, 0.2]].forEach(([c, y, e]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e })); l.position.set(0, y, 0.36); g.add(l); });
  g.traverse((o) => { if (o.isMesh) o.name = 'traffic light'; }); p.add(g); return g; }
export function sedan(col = '#D8343F') {
  const g = new THREE.Group(); const paint = new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.4, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
  const prof = new THREE.Shape(); prof.moveTo(-2.1, 0.32); prof.lineTo(2.1, 0.32); prof.quadraticCurveTo(2.25, 0.34, 2.25, 0.62); prof.lineTo(2.1, 0.9); prof.lineTo(1.0, 0.98); prof.lineTo(0.45, 1.42); prof.lineTo(-1.0, 1.45); prof.lineTo(-1.6, 1.0); prof.lineTo(-2.15, 0.95); prof.quadraticCurveTo(-2.25, 0.6, -2.1, 0.32);
  const bg = new THREE.ExtrudeGeometry(prof, { depth: 1.7, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4 }); bg.translate(0, 0, -0.85); const body = new THREE.Mesh(bg, paint); body.castShadow = body.receiveShadow = true; g.add(body);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#1C2A38', metalness: 0.2, roughness: 0.05, clearcoat: 1 });
  const wp = new THREE.Shape(); wp.moveTo(0.92, 1.0); wp.lineTo(0.42, 1.38); wp.lineTo(-0.95, 1.4); wp.lineTo(-1.5, 1.02); const wg = new THREE.ExtrudeGeometry(wp, { depth: 1.74, bevelEnabled: false }); wg.translate(0, 0, -0.87); const wi = new THREE.Mesh(wg, glass); g.add(wi);
  const tyre = new THREE.MeshStandardMaterial({ color: '#1A1A1C', roughness: 0.85 }), rim = metal('#C8CCD2', 0.25);
  [[1.35, 0.9], [1.35, -0.9], [-1.35, 0.9], [-1.35, -0.9]].forEach(([x, z]) => { const w = cyl(0.36, 0.36, 0.26, tyre, x, 0.36, z, g, 28); w.rotation.x = Math.PI / 2; const r = cyl(0.22, 0.22, 0.27, rim, x, 0.36, z, g, 20); r.rotation.x = Math.PI / 2; });
  [[2.24, 0.7, 0.55], [2.24, 0.7, -0.55]].forEach(([x, y, z]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshStandardMaterial({ color: '#FFF6E0', emissive: '#FFF0C8', emissiveIntensity: 0.4 })); l.position.set(x, y, z); l.scale.set(0.4, 0.8, 1.2); g.add(l); });
  g.traverse((o) => { if (o.isMesh) o.name = 'car'; }); return g;
}
function building(p, { x0, x1, z0, z1, h, style, seed, shop }) {
  const w = x1 - x0, d = z1 - z0, fm = facade(style, seed), roof = concrete('#8C8F94');
  const mx = bayTex(fm, d, h), mz = bayTex(fm, w, h);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mx, mx, roof, roof, mz, mz]); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; b.name = 'building'; p.add(b);
  box(w + 0.3, 0.4, d + 0.3, concrete('#E6E0D4'), b.position.x, h + 0.2, b.position.z, p).name = 'building';   // cornice
  if (shop) { const face = x0 > 0 ? x0 : x1, sgn = x0 > 0 ? -1 : 1; const st = new THREE.Mesh(new THREE.PlaneGeometry(d * 0.92, 3.6), new THREE.MeshStandardMaterial({ map: shopTex(shop[0], shop[1], seed), roughness: 0.3, metalness: 0.1 }));
    st.position.set(face + sgn * 0.02, 1.8, (z0 + z1) / 2); st.rotation.y = sgn * Math.PI / 2; st.receiveShadow = true; st.name = 'shopfront'; p.add(st);
    const aw = cvs(256, 64, (x, W2, H2) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#FFFFFF' : shop[1]; x.fillRect(i * 32, 0, 32, H2); } });
    const awn = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, d * 0.92), new THREE.MeshStandardMaterial({ map: tex(aw, [Math.round(d / 2), 1]), roughness: 0.7 })); awn.position.set(face + sgn * 0.65, 3.75, (z0 + z1) / 2); awn.rotation.z = sgn * -0.32; awn.castShadow = true; awn.name = 'awning'; p.add(awn); }
  return b;
}
// ── the street ──────────────────────────────────────────────────
export function street(E, { hdri = 'blouberg_sunrise_2_1k', bgBlur = 0.05, envI = 0.7, sunDir = [-0.55, 0.42, 0.55] } = {}) {
  const scene = new THREE.Scene(); const H = E.hdr?.[hdri];
  if (H) { scene.background = H.bg; scene.backgroundBlurriness = bgBlur; scene.backgroundIntensity = 1.0; scene.environment = H.env; scene.environmentIntensity = envI; scene.backgroundRotation = new THREE.Euler(0, 1.2, 0); scene.environmentRotation = new THREE.Euler(0, 1.2, 0); }
  else scene.background = new THREE.Color('#9FD2FF');
  const sun = new THREE.DirectionalLight('#FFD9A8', 3.4); const sd = V3(...sunDir).normalize(); sun.position.copy(sd.clone().multiplyScalar(60)).add(V3(0, 0, -12)); sun.target.position.set(0, 0, -12);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#CFE4FF', '#6E5A48', 0.35));
  const Z0 = 30, Z1 = -140, L = Z0 - Z1, zc = (Z0 + Z1) / 2;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(8, L), asphalt()); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, zc); road.receiveShadow = true; road.name = 'road'; scene.add(road);
  const mk = new THREE.MeshStandardMaterial({ color: '#F2EEE2', roughness: 0.7 }), yl = new THREE.MeshStandardMaterial({ color: '#F2C230', roughness: 0.7 });
  for (let z = Z0; z > Z1; z -= 6) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 3), mk); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.006, z); m.userData.noSolid = true; scene.add(m); }
  [-3.75, 3.75].forEach((x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.12, L), yl); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.006, zc); m.userData.noSolid = true; scene.add(m); });
  // crosswalk
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 3.0), mk); m.rotation.x = -Math.PI / 2; m.position.set(-3.3 + i * 0.95, 0.007, 14); m.userData.noSolid = true; scene.add(m); }
  const pv = pavers();
  [[4, 8], [-8, -4]].forEach(([a, b]) => { const s = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.16, L), pv); s.position.set((a + b) / 2, 0.08, zc); s.receiveShadow = true; s.name = 'sidewalk'; scene.add(s);
    const curb = box(0.22, 0.18, L, concrete('#D4CEC2'), a > 0 ? a + 0.11 : b - 0.11, 0.09, zc, scene); curb.name = 'curb'; });
  // right side: shops, then the glass tower (face at x=8, z -6..-26), then more buildings
  const TOWER = { x: 8, z0: -6, z1: -26, h: 140 };
  const tm = glassTower(); const tw = new THREE.Mesh(new THREE.BoxGeometry(20, TOWER.h, 20), [bayTex(tm, 20, TOWER.h), bayTex(tm, 20, TOWER.h), concrete('#5A6068'), concrete('#5A6068'), bayTex(tm, 20, TOWER.h), bayTex(tm, 20, TOWER.h)]);
  tw.position.set(TOWER.x + 10, TOWER.h / 2, (TOWER.z0 + TOWER.z1) / 2); tw.castShadow = tw.receiveShadow = true; tw.name = 'skyscraper'; scene.add(tw);
  box(20.6, 6, 20.6, concrete('#3A4048'), TOWER.x + 10, 3, (TOWER.z0 + TOWER.z1) / 2, scene).name = 'skyscraper';   // lobby band
  const lob = new THREE.Mesh(new THREE.PlaneGeometry(18, 5), new THREE.MeshStandardMaterial({ map: shopTex('TOWER ONE', '#2A3442', 3), roughness: 0.2, metalness: 0.2 })); lob.position.set(TOWER.x - 0.31, 2.6, (TOWER.z0 + TOWER.z1) / 2); lob.rotation.y = -Math.PI / 2; lob.name = 'shopfront'; scene.add(lob);
  box(1.2, 1.2, 20, concrete('#5A6068'), TOWER.x + 10, TOWER.h + 0.6, (TOWER.z0 + TOWER.z1) / 2, scene).name = 'skyscraper';
  const R1 = [[22, 4, 16, 'brick', ['CAFE', '#2E8B57']], [4, -6, 14, 'stone', ['BAKERY', '#C8463E']], [-26, -40, 22, 'concrete', ['PHONES', '#2F86E6']], [-40, -56, 18, 'brick', ['BOOKS', '#8E5BB5']], [-56, -80, 26, 'stone', null], [-80, -110, 34, 'concrete', null]];
  R1.forEach(([za, zb, h, st, shop], i) => building(scene, { x0: 8, x1: 22, z0: zb, z1: za, h, style: st, seed: 10 + i, shop }));
  const L1 = [[24, 8, 18, 'stone', ['PIZZA', '#E2463E']], [8, -10, 24, 'brick', ['FLOWERS', '#E07A2E']], [-10, -24, 14, 'concrete', ['GYM', '#1F3A6B']], [-24, -44, 30, 'brick', ['DINER', '#2F86E6']], [-44, -60, 20, 'stone', null], [-60, -90, 40, 'concrete', null], [-90, -120, 28, 'brick', null]];
  L1.forEach(([za, zb, h, st, shop], i) => building(scene, { x0: -22, x1: -8, z0: zb, z1: za, h, style: st, seed: 40 + i, shop }));
  // street furniture
  for (let z = 13; z > -100; z -= 14) { lamp(scene).position.set(7.2, 0.16, z); const l2 = lamp(scene); l2.position.set(-7.2, 0.16, z - 7); l2.rotation.y = Math.PI; }
  [[6.3, 10], [6.3, -32], [-6.3, 2], [-6.3, -20], [-6.3, -46], [6.3, -50]].forEach(([x, z], i) => tree(scene, 1.15, i + 3).position.set(x, 0.16, z));
  const b1 = bench(scene); b1.position.set(7.1, 0.16, 6); b1.rotation.y = -Math.PI / 2; const b2 = bench(scene); b2.position.set(-7.1, 0.16, -4); b2.rotation.y = Math.PI / 2;
  bin(scene).position.set(7.4, 0.16, 2.5); bin(scene).position.set(-7.4, 0.16, 9); hydrant(scene).position.set(4.6, 0.16, 10);
  trafficLight(scene).position.set(4.5, 0.16, 16); const t2 = trafficLight(scene); t2.position.set(-4.5, 0.16, 16); t2.rotation.y = Math.PI;
  const cars = [['#2F86E6', 2.2, -18, 0], ['#F2F2F2', -2.2, -36, Math.PI], ['#2E8B57', -2.2, 4, Math.PI], ['#F2C230', 2.2, -60, 0], ['#3A3A44', 2.9, 24, 0]].map(([c, x, z, ry]) => { const s = sedan(c); s.position.set(x, 0, z); s.rotation.y = ry + Math.PI / 2; scene.add(s); return s; });
  // the target on the sidewalk under the tower
  const TARGET = V3(6.0, 0.165, -12);
  const tc = cvs(512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#E2463E'; x.lineWidth = 34; x.beginPath(); x.arc(256, 256, 210, 0, 7); x.stroke(); x.beginPath(); x.arc(256, 256, 110, 0, 7); x.stroke(); x.fillStyle = '#E2463E'; x.beginPath(); x.arc(256, 256, 36, 0, 7); x.fill(); x.lineWidth = 14; x.beginPath(); x.moveTo(256, 10); x.lineTo(256, 502); x.moveTo(10, 256); x.lineTo(502, 256); x.stroke(); });
  const target = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshStandardMaterial({ map: tex(tc), transparent: true, alphaTest: 0.1, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); target.rotation.x = -Math.PI / 2; target.position.copy(TARGET).add(V3(0, 0.003, 0)); target.userData.noSolid = true; target.name = 'target'; scene.add(target);
  return { scene, sun, TOWER, TARGET, target, cars, Y: 0.16 };
}
// ── hero props ──────────────────────────────────────────────────
export function coin() {
  const face = cvs(512, 512, (x, w, h) => { const g = x.createRadialGradient(200, 180, 20, 256, 256, 260); g.addColorStop(0, '#FFE9A8'); g.addColorStop(0.6, '#E0B45A'); g.addColorStop(1, '#A87A2A'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#8A6420'; x.lineWidth = 10; x.beginPath(); x.arc(256, 256, 230, 0, 7); x.stroke(); x.beginPath(); x.arc(256, 256, 196, 0, 7); x.stroke();
    x.fillStyle = '#B88A34'; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 55 : 130, a = -Math.PI / 2 + (k / 10) * Math.PI * 2; x.lineTo(256 + Math.cos(a) * r, 230 + Math.sin(a) * r); } x.closePath(); x.fill();
    x.font = '900 84px Inter'; x.textAlign = 'center'; x.fillText('1', 256, 420); });
  const fh = cvs(256, 256, (x, w, h) => { x.fillStyle = '#606060'; x.fillRect(0, 0, w, h); x.strokeStyle = '#E0E0E0'; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 115, 0, 7); x.stroke(); x.beginPath(); x.arc(128, 128, 98, 0, 7); x.stroke();
    x.fillStyle = '#F0F0F0'; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 28 : 65, a = -Math.PI / 2 + (k / 10) * Math.PI * 2; x.lineTo(128 + Math.cos(a) * r, 115 + Math.sin(a) * r); } x.closePath(); x.fill(); x.font = '900 42px Inter'; x.textAlign = 'center'; x.fillText('1', 128, 210); });
  const fm = new THREE.MeshStandardMaterial({ map: tex(face), normalMap: tex(normalFrom(fh, 3), [1, 1], false), metalness: 1, roughness: 0.22 }); fm.envMapIntensity = 1.6;
  const edge = cvs(512, 16, (x, w, h) => { x.fillStyle = '#C8963E'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 6) { x.fillStyle = '#8A6420'; x.fillRect(i, 0, 3, h); } });
  const em = new THREE.MeshStandardMaterial({ map: tex(edge, [1, 1]), metalness: 1, roughness: 0.3 });
  const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.014, 64), [em, fm, fm]); c.castShadow = true; c.name = 'coin'; c.userData.noSolid = true; g.add(c); g.coin = c; return g;
}
export function pen() {
  const g = new THREE.Group(), body = new THREE.MeshPhysicalMaterial({ color: '#2F5FB8', roughness: 0.25, clearcoat: 1 }), chrome = metal('#E6E8EC', 0.12);
  const b = cyl(0.022, 0.022, 0.26, body, 0, 0, 0, g, 6); const tip = cyl(0.022, 0.003, 0.06, chrome, 0, -0.16, 0, g, 16); const cap = cyl(0.024, 0.024, 0.07, chrome, 0, 0.165, 0, g, 16);
  box(0.008, 0.08, 0.012, chrome, 0.028, 0.14, 0, g); g.traverse((o) => { if (o.isMesh) { o.name = 'pen'; o.userData.noSolid = true; } }); return g;   // tip at y -0.19
}
export function leaf() {
  const c = cvs(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#E8942A'; x.strokeStyle = '#8A4A12'; x.lineWidth = 5; x.beginPath(); x.moveTo(128, 10); x.bezierCurveTo(240, 80, 220, 200, 128, 246); x.bezierCurveTo(36, 200, 16, 80, 128, 10); x.fill(); x.stroke(); x.beginPath(); x.moveTo(128, 20); x.lineTo(128, 240); x.stroke();
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(128, 60 + i * 34); x.lineTo(70, 40 + i * 34); x.moveTo(128, 60 + i * 34); x.lineTo(186, 40 + i * 34); x.stroke(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshStandardMaterial({ map: tex(c), alphaTest: 0.2, side: THREE.DoubleSide, roughness: 0.7 })); m.castShadow = true; m.name = 'leaf'; m.userData.noSolid = true; return m;
}
export function bullet() {
  const pts = [V3(0, -0.2, 0), V3(0.045, -0.2, 0), V3(0.045, 0.05, 0), V3(0.04, 0.12, 0), V3(0.022, 0.19, 0), V3(0, 0.22, 0)].map((v) => new THREE.Vector2(v.x, v.y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), metal('#C8963E', 0.25)); m.name = 'bullet'; m.userData.noSolid = true; m.castShadow = true; return m;
}
export function airStreaks(n = 14) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }), ls = [];
  for (let i = 0; i < n; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.004, 0.22), m.clone()); l.userData.noSolid = true; l.userData.noOcclude = true; g.add(l); ls.push(l); }
  g.set = (c, k, t = 0, cam) => { g.visible = k > 0; ls.forEach((l, i) => { const ph = (t * 1.4 + i / n) % 1, a = (i / n) * Math.PI * 2; l.position.set(c.x + Math.cos(a) * 0.16, c.y - 0.4 + ph * 0.9, c.z + Math.sin(a) * 0.16); if (cam) l.quaternion.copy(cam.quaternion); l.material.opacity = 0.5 * k * Math.sin(ph * Math.PI); }); };
  return g;
}
export function confetti(n = 120) {
  const g = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.1), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), n); g.userData.noSolid = true; g.userData.noOcclude = true; g.frustumCulled = false;
  const cols = ['#E2463E', '#F2C230', '#3C9DD8', '#5BA87A', '#E07A2E', '#FFFFFF']; for (let i = 0; i < n; i++) g.setColorAt(i, new THREE.Color(cols[i % cols.length])); const dm = new THREE.Object3D();
  g.set = (c, k, t = 0) => { g.visible = k > 0; if (!g.visible) return; for (let i = 0; i < n; i++) { const ph = (t * 0.5 + rnd(i)) % 1; dm.position.set(c.x + (rnd(i * 3) - 0.5) * 4, c.y + 3.2 - ph * 3.4, c.z + (rnd(i * 7) - 0.5) * 2.5); dm.rotation.set(t * 4 + i, t * 3 + i * 2, i); dm.scale.setScalar(k); dm.updateMatrix(); g.setMatrixAt(i, dm.matrix); } g.instanceMatrix.needsUpdate = true; };
  return g;
}
export function impact() {
  const g = new THREE.Group(); const cc = cvs(256, 256, (x) => { x.clearRect(0, 0, 256, 256); x.strokeStyle = 'rgba(40,36,32,0.85)'; x.lineWidth = 4; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(128, 128); let px = 128, py = 128; const a = (i / 9) * Math.PI * 2 + rnd(i); for (let k = 0; k < 4; k++) { px += Math.cos(a + (rnd(i * 5 + k) - 0.5)) * 26; py += Math.sin(a + (rnd(i * 9 + k) - 0.5)) * 26; x.lineTo(px, py); } x.stroke(); } });
  const cr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: tex(cc), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); cr.rotation.x = -Math.PI / 2; cr.userData.noSolid = true; g.add(cr);
  const dm = new THREE.MeshStandardMaterial({ color: '#CFC6B6', transparent: true, opacity: 0.7, roughness: 1, depthWrite: false }), puffs = [];
  for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), dm.clone()); p.userData.noSolid = true; p.userData.noOcclude = true; g.add(p); puffs.push(p); }
  g.set = (p, k, t = 0) => { g.visible = k > 0; g.position.copy(p); cr.scale.setScalar(Math.min(1, k * 4)); puffs.forEach((q, i) => { const a = (i / 8) * Math.PI * 2; q.position.set(Math.cos(a) * 0.35 * k, 0.05 + 0.25 * k, Math.sin(a) * 0.35 * k); q.scale.setScalar(0.6 + k * 2); q.material.opacity = 0.7 * (1 - k); }); };
  return g;
}
// ── 2D hand props ───────────────────────────────────────────────
export function pan2D(g, x, y, { s = 1 } = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#5A4632'; g.beginPath(); g.roundRect(-8, -10, 16, 90, 6); g.fill(); g.stroke();
  g.fillStyle = '#3A3E46'; g.beginPath(); g.ellipse(0, -80, 86, 70, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#5A606C'; g.beginPath(); g.ellipse(-6, -86, 64, 50, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-30, -100, 16, 26, 0.5, 0, 7); g.fill(); g.restore(); }
export function iceCream2D(g, x, y, { s = 1, bite = 0 } = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#E0A85A'; g.beginPath(); g.moveTo(-26, -20); g.lineTo(26, -20); g.lineTo(0, 50); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(120,70,20,0.6)'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 10 - 10, -18); g.lineTo(i * 6 + 10, 30); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 5;
  g.fillStyle = '#F7C6D6'; g.beginPath(); g.arc(0, -40, 30, Math.PI * (bite ? 1.15 : 0.9), Math.PI * 2.1); g.fill(); g.stroke(); g.fillStyle = '#FFF4E2'; g.beginPath(); g.arc(-6, -76, 24, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#D8343F'; g.beginPath(); g.arc(4, -102, 8, 0, 7); g.fill(); g.restore(); }
export function coffee2D(g, x, y, { s = 1 } = {}) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#F4EFE4'; g.beginPath(); g.moveTo(-22, -56); g.lineTo(22, -56); g.lineTo(16, 10); g.lineTo(-16, 10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#8A5A3A'; g.fillRect(-20, -34, 40, 18); g.fillStyle = '#3A3E46'; g.beginPath(); g.roundRect(-25, -66, 50, 12, 4); g.fill(); g.stroke(); g.restore(); }
