// Zipper kit for the Tall Tale world (added for "How does a zipper actually zip?", 29 Nov 2026).
// A macro world: a giant zipper lying on a jacket, Damon-sized people standing on the fabric tapes.
//   zipper({ xray })  -> the zipper along +x (zip "up" = +x). Teeth sit on the tapes (tape top y 0), teeth top y ZP.TH.
//        .set({ xs, far, xrayK })  xs = slider centre x (teeth behind it, x < xs - SL/2, are meshed; ahead they open into a Y)
//        Tooth anatomy: brass block, a BUMP on its +x face and a HOLLOW painted on its -x face (so meshed teeth nest
//        bump-into-hollow without any solid overlap: head width 0.2, pitch per row 0.6, rows staggered by 0.3).
//        Slider: trapezoid top plate (YKK painted on it), side cheeks, a centre wedge in its front half, hinged pull tab.
//        Everything inside the slider is built from the same gap() formula with margins, so nothing intersects.
//        .gap(x) the half-opening at x; .toothPts(i, side) world points of one tooth; .sliderPts(); .tabPts(); .lettersPts()
//        xray: slider plate/cheeks see-through, the Y channel glows, the wedge glows red-orange.
//   desk(E) -> the night set: jacket fabric, wooden desk, a giant desk lamp (real light) in the background, cool fill.
//   toothSolo() -> one big tooth for blueprint close-ups (.glowBump(k), .glowHollow(k))
//   ladybug() -> a small ladybird (origin at its feet), .walk(t)
import * as THREE from 'three';
import { mat, canvasTex } from './world.js';
import { rbox } from './road.js';

export const ZP = { P: 0.6, TW: 0.2, TH: 0.3, TL: 0.8, Z0: 0.15, SL: 1.6, G1: 0.45, GMAX: 1.5, X0: -14, X1: 14 };
const INK = '#1F1C33', BRASS = '#D9A441', NAVY = '#22305A';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i });

/** half-opening of the rows at x for a slider at xs (0 = meshed) */
export function gapAt(x, xs) {
  const r = xs - ZP.SL / 2, f = xs + ZP.SL / 2;
  if (x <= r) return 0;
  if (x <= f) return ZP.G1 * Math.pow((x - r) / ZP.SL, 1.3);
  return Math.min(ZP.GMAX, ZP.G1 + (x - f) * 0.2);
}
// slider top-plate half width at local u (0 = rear, 1 = front) and the wedge half width
const plateHW = (u) => 0.7 + 0.5 * u;
const wedgeHW = (u) => Math.max(0, ZP.G1 * Math.pow(u, 1.3) - (ZP.TL / 2 - ZP.Z0) - 0.09);   // teeth inner ends sit at gap - 0.25

function toothMats(xray, hu = 0.5) {
  const hol = canvasTex('zhollow' + xray + hu, 128, 128, (c) => { c.fillStyle = xray ? '#7FD8FF' : BRASS; c.fillRect(0, 0, 128, 128);
    c.fillStyle = xray ? '#FF8A3A' : '#5A3A12'; c.beginPath(); c.ellipse(128 * hu, 64, 13, 30, 0, 0, 7); c.fill(); c.strokeStyle = xray ? '#FFFFFF' : '#2A1A08'; c.lineWidth = 5; c.stroke(); });
  const base = xray ? new THREE.MeshStandardMaterial({ color: '#7FD8FF', emissive: '#2A7FD0', emissiveIntensity: 0.5, roughness: 0.3 }) : mat({ color: BRASS, metalness: 0.3, roughness: 0.58 });
  const hm = base.clone(); hm.map = hol; hm.color.set('#FFFFFF'); if (xray) { hm.emissive = new THREE.Color('#FF8A3A'); hm.emissiveMap = hol; hm.emissiveIntensity = 0.6; }
  return { base, hm };
}
/** one tooth: box centred at origin, x = along the zipper, z = across (inner end at +z for the local frame) */
function tooth(m, side, bumpM) {
  const g = new THREE.Group();
  // material order for BoxGeometry: +x, -x, +y, -y, +z, -z. The hollow is painted on the -x face (head end only is fine)
  const b = new THREE.Mesh(new THREE.BoxGeometry(ZP.TW, ZP.TH, ZP.TL), [m.base, m.hm, m.base, m.base, m.base, m.base]); b.position.y = ZP.TH / 2; b.castShadow = b.receiveShadow = true; b.name = 'tooth'; g.add(b);
  const bump = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10, 0, Math.PI), bumpM || m.base); bump.rotation.y = Math.PI / 2; bump.scale.set(1, 1, 1.24);
  bump.position.set(ZP.TW / 2, 0, side * 0.2); b.add(bump); bump.name = 'tooth bump'; g.bump = bump; g.body = b;   // 0.093 out of the face: the neighbour's face (with its hollow) is 0.1 away
  return g;
}

export function zipper({ xray = false } = {}) {
  const g = new THREE.Group(), mL = toothMats(xray, 0.625), mR = toothMats(xray, 0.375);
  const n0 = Math.ceil(ZP.X0 / ZP.P), n1 = Math.floor(ZP.X1 / ZP.P);
  const rows = { L: [], R: [] };
  const bumpGlowM = xray ? glow('#FFD24A', 1.2) : null;
  for (let i = n0; i <= n1; i++) {
    const tl = tooth(mL, 1, bumpGlowM); tl.userData.x = i * ZP.P; g.add(tl); rows.L.push(tl);                 // left row (z < 0): inner end toward +z
    const tr = tooth(mR, -1, bumpGlowM); tr.userData.x = i * ZP.P + ZP.P / 2; g.add(tr); rows.R.push(tr);  // right row, staggered half a pitch
  }
  // tapes: ribbons whose inner edge follows the teeth; rebuilt each frame
  const fab = (col, key) => canvasTex(key, 256, 256, (c) => { c.fillStyle = col; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(0,0,0,0.14)'; c.lineWidth = 2;
    for (let y = 0; y < 256; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y + 4); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,0.08)'; for (let x = 0; x < 256; x += 8) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 4, 256); c.stroke(); } }, [12, 2]);
  const tapeM = xray ? new THREE.MeshStandardMaterial({ color: '#2A4FA0', transparent: true, opacity: 0.55, depthWrite: false }) : mat({ map: fab('#B83226', 'ztape'), color: '#FFFFFF', roughness: 0.92 });
  const NS = 120, mkTape = () => { const geo = new THREE.BufferGeometry(); const pos = new Float32Array((NS + 1) * 4 * 3), uv = new Float32Array((NS + 1) * 4 * 2), idx = [];
    for (let i = 0; i < NS; i++) { const a = i * 4, b = (i + 1) * 4; idx.push(a, b, a + 1, a + 1, b, b + 1, a + 2, b + 2, a + 3, a + 3, b + 2, b + 3, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2); }
    geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const me = new THREE.Mesh(geo, tapeM); me.receiveShadow = true; me.name = 'tape'; g.add(me); return me; };
  const tapes = { L: mkTape(), R: mkTape() };
  const TAPEW = 9, TAPEH = 0.06;
  // slider
  const S = new THREE.Group(); S.name = 'slider'; g.add(S);
  const metal = xray ? new THREE.MeshStandardMaterial({ color: '#BFEFFF', emissive: '#3B7FD9', emissiveIntensity: 0.25, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })
    : mat({ color: '#C9CED8', metalness: 0.7, roughness: 0.28 });
  const shape = new THREE.Shape(); const L2 = ZP.SL / 2;
  shape.moveTo(-L2, -plateHW(0)); shape.lineTo(L2, -plateHW(1)); shape.lineTo(L2, plateHW(1)); shape.lineTo(-L2, plateHW(0)); shape.closePath();
  const plateGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
  plateGeo.rotateX(Math.PI / 2); plateGeo.translate(0, ZP.TH + 0.06 + 0.16, 0);   // plate spans y TH+0.06 .. TH+0.22 (shape y -> world -z, flip ok: symmetric)
  // letters painted on the plate top (UVs of the extrude cap = shape coords) -> a canvas mapped to the shape's box
  const letT = canvasTex('zykk' + xray, 512, 512, (c) => { c.fillStyle = '#8E95A3'; c.fillRect(0, 0, 512, 512); c.save(); c.translate(300, 256); c.scale(1, -1);
    c.fillStyle = '#3A3F4C'; c.font = '900 128px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('YKK', 3, 7); c.fillStyle = '#FFFFFF'; c.fillText('YKK', -3, 0); c.restore(); });
  letT.wrapS = letT.wrapT = THREE.ClampToEdgeWrapping; letT.repeat.set(1 / ZP.SL, 1 / (2 * plateHW(1))); letT.offset.set(0.5, 0.5); letT.needsUpdate = true;
  const plateTop = xray ? metal : mat({ color: '#A8AEBA', map: letT, metalness: 0.3, roughness: 0.55 });
  const letters = new THREE.MeshStandardMaterial({ color: '#9EA5B2', metalness: 0.5, roughness: 0.35 });
  const plate = new THREE.Mesh(plateGeo, xray ? metal : [plateTop, xray ? metal : letters]); plate.castShadow = true; plate.name = 'slider plate'; S.add(plate);
  S.letterGlow = (k) => { if (!xray) { plateTop.emissive.set('#FFFFFF'); plateTop.emissiveMap = letT; plateTop.emissiveIntensity = 0.18 * k; plateTop.needsUpdate = true; } };
  // side cheeks: thin walls just outside the teeth's outer ends, following the trapezoid
  [-1, 1].forEach((s) => { const sh = new THREE.Shape(); const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push([-L2 + u * ZP.SL, s * (plateHW(u) - 0.04)]); }
    const geo = new THREE.BufferGeometry(); const P = [], I = []; const y0 = 0.015, y1 = ZP.TH + 0.08, th = 0.07;
    pts.forEach(([x, z]) => { P.push(x, y0, z, x, y1, z, x, y0, z - s * th, x, y1, z - s * th); });
    for (let k = 0; k < 8; k++) { const a = k * 4, b = (k + 1) * 4; I.push(a, b, a + 1, a + 1, b, b + 1, a + 2, a + 3, b + 2, a + 3, b + 3, b + 2, a + 1, b + 1, a + 3, a + 3, b + 1, b + 3); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
    const ch = new THREE.Mesh(geo, xray ? metal : mat({ color: '#B8BEC9', metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide })); ch.name = 'slider cheek'; ch.castShadow = true; S.add(ch); });
  // centre wedge (front half), a vertical diamond between the opening rows
  const wsh = new THREE.Shape(); const wp = []; for (let k = 0; k <= 10; k++) { const u = 0.86 + 0.14 * k / 10; wp.push([-L2 + u * ZP.SL, Math.max(0.004, wedgeHW(u))]); }
  wsh.moveTo(wp[0][0], 0); wp.forEach(([x, z]) => wsh.lineTo(x, z)); for (let k = wp.length - 1; k >= 0; k--) wsh.lineTo(wp[k][0], -wp[k][1]); wsh.closePath();
  const wgeo = new THREE.ExtrudeGeometry(wsh, { depth: ZP.TH + 0.04, bevelEnabled: false }); wgeo.rotateX(-Math.PI / 2); wgeo.translate(0, 0.02, 0);
  const wedgeM = xray ? glow('#FF7A3A', 0.6) : mat({ color: '#B8BEC9', metalness: 0.7, roughness: 0.3 });
  const wedge = new THREE.Mesh(wgeo, wedgeM); wedge.name = 'slider wedge'; S.add(wedge);
  // pull tab, hinged at the plate's rear top
  const hinge = new THREE.Group(); hinge.position.set(-L2 + 0.35, ZP.TH + 0.26, 0); S.add(hinge);
  const tabSh = new THREE.Shape(); tabSh.moveTo(0, -0.22); tabSh.lineTo(-1.6, -0.3); tabSh.quadraticCurveTo(-1.8, 0, -1.6, 0.3); tabSh.lineTo(0, 0.22); tabSh.closePath();
  const hole = new THREE.Path(); hole.absellipse(-1.42, 0, 0.14, 0.09, 0, Math.PI * 2, true); tabSh.holes.push(hole);
  const tgeo = new THREE.ExtrudeGeometry(tabSh, { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }); tgeo.rotateX(Math.PI / 2); tgeo.translate(0, 0.08, 0);
  const tab = new THREE.Mesh(tgeo, xray ? metal : mat({ color: '#B8BEC9', metalness: 0.4, roughness: 0.5 })); tab.name = 'pull tab'; tab.castShadow = true; hinge.add(tab);
  // x-ray Y channel: glowing ribbon along the teeth path inside the slider (top view Y)
  let ychan = null;
  if (xray) { ychan = new THREE.Group(); S.add(ychan); const cm = glow('#FFD24A', 1.4);
    // a flat glowing Y painted ON the plate's top face (a diagram of the channel below): two arms in at the front, one stem out the back
    const yTop = ZP.TH + 0.265, strip = (a, b, w) => { const d = new THREE.Vector3(b[0] - a[0], 0, b[1] - a[1]), L = d.length(); const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.012, w), cm);
      m.position.set((a[0] + b[0]) / 2, yTop, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(d.z, d.x); ychan.add(m); };
    const J = [-0.05, 0]; strip([L2 - 0.08, -0.62], J, 0.1); strip([L2 - 0.08, 0.62], J, 0.1); strip(J, [-L2 + 0.08, 0], 0.1);
    ychan.userData.noSolid = true; }
  let XS = 0;
  const placeTooth = (tt, side) => { const x = tt.userData.x, gp = gapAt(x, XS); tt.position.set(x, 0, side * (ZP.Z0 + gp)); tt.rotation.y = side < 0 ? 0 : Math.PI;   // right row is the mirror (rotate 180: bump faces -x... fix below)
  };
  g.set = ({ xs = 0, tab: ta = 0.25 } = {}) => {
    XS = xs; S.position.set(xs, 0, 0); hinge.rotation.z = -ta;
    rows.L.forEach((tt) => { const x = tt.userData.x; tt.position.set(x, 0, -(ZP.Z0 + gapAt(x, xs))); tt.rotation.y = 0; tt.bump.position.z = 0.2; });
    rows.R.forEach((tt) => { const x = tt.userData.x; tt.position.set(x, 0, ZP.Z0 + gapAt(x, xs)); tt.rotation.y = 0; tt.bump.position.z = -0.2; });
    // tapes
    [['L', -1], ['R', 1]].forEach(([k, s]) => { const pos = tapes[k].geometry.attributes.position.array, uv = tapes[k].geometry.attributes.uv.array;
      for (let i = 0; i <= NS; i++) { const x = ZP.X0 - 1 + (ZP.X1 - ZP.X0 + 2) * i / NS, zin = s * (ZP.Z0 + gapAt(x, xs) + ZP.TL / 2 - 0.55), zout = zin + s * TAPEW;
        const q = [[x, 0, zin], [x, 0, zout], [x, -TAPEH, zout], [x, -TAPEH, zin]]; q.forEach((p, j) => { pos.set(p, (i * 4 + j) * 3); uv.set([x / 2, j === 1 || j === 2 ? TAPEW / 1.5 : 0], (i * 4 + j) * 2); }); }
      tapes[k].geometry.attributes.position.needsUpdate = true; tapes[k].geometry.attributes.uv.needsUpdate = true; tapes[k].geometry.computeVertexNormals(); tapes[k].geometry.computeBoundingBox(); tapes[k].geometry.computeBoundingSphere(); });
    return g;
  };
  g.gap = (x) => gapAt(x, XS);
  g.rows = rows; g.slider = S; g.tab = tab; g.hinge = hinge; g.wedge = wedge; g.ychan = ychan; g.tapes = tapes; g.plate = plate;
  const W = (p) => { g.updateWorldMatrix(true, true); return p.applyMatrix4(g.matrixWorld); };
  g.sliderPts = (full) => [[-L2, -plateHW(0)], [-L2, plateHW(0)], [L2, -plateHW(1)], [L2, plateHW(1)]].flatMap(([x, z]) => full ? [W(V3(XS + x, 0.02, z)), W(V3(XS + x, ZP.TH + 0.26, z))] : [W(V3(XS + x * 0.92, ZP.TH + 0.27, z * 0.92))]);
  g.tabPts = () => { tab.updateWorldMatrix(true, true); return [V3(0, 0.1, 0), V3(-1.8, 0.1, 0), V3(-1.6, 0.1, 0.3), V3(-1.6, 0.1, -0.3)].map((p) => p.applyMatrix4(hinge.matrixWorld)); };
  g.lettersPts = () => [[-0.2, -0.4], [0.7, -0.4], [-0.2, 0.4], [0.7, 0.4]].map(([x, z]) => W(V3(XS + x, ZP.TH + 0.23, z)));
  g.rowPts = (x0, x1) => [W(V3(x0, 0, -0.6 - gapAt(x0, XS))), W(V3(x0, ZP.TH, 0.6 + gapAt(x0, XS))), W(V3(x1, 0, -0.6 - gapAt(x1, XS))), W(V3(x1, ZP.TH, 0.6 + gapAt(x1, XS)))];
  g.set({ xs: 0 });
  return g;
}

/** one big tooth for blueprint close-ups: bump on +x face, hollow on -x face */
export function toothSolo() {
  const g = new THREE.Group(), m = toothMats(true, 0.5);
  const bm = glow('#FFD24A', 0.3); const t = tooth(m, 0, bm); t.body.position.y = 0; g.add(t);
  const holM = t.body.material[1]; holM.emissive = new THREE.Color('#FF7A3A'); holM.emissiveMap = holM.map;
  g.glowBump = (k) => { bm.emissiveIntensity = 0.3 + 2.0 * k; t.bump.scale.setScalar(1 + 0.25 * k); };
  g.glowHollow = (k) => { holM.emissiveIntensity = 0.0 + 1.2 * k; };
  g.glowHollow(0); g.tooth = t; return g;
}

/** a small ladybird, origin under its feet, facing +x */
export function ladybug() {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat({ color: '#E8302A', roughness: 0.35 })); shell.scale.set(1.2, 0.9, 1); shell.position.y = 0.04; shell.castShadow = true; g.add(shell);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mat({ color: INK })); head.position.set(0.2, 0.08, 0); g.add(head);
  [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mat({ color: '#FFFFFF' })); e.position.set(0.26, 0.11, s * 0.035); g.add(e); });
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat({ color: INK })); const a = (i / 6) * Math.PI * 2; d.position.set(Math.cos(a) * 0.1, 0.165, Math.sin(a) * 0.1); d.scale.y = 0.4; g.add(d); }
  const legs = []; [-1, 1].forEach((s) => [-0.08, 0, 0.08].forEach((x) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 5), mat({ color: INK })); l.position.set(x, 0.035, s * 0.16); l.rotation.x = s * 0.5; g.add(l); legs.push(l); }));
  g.walk = (t) => legs.forEach((l, i) => (l.rotation.z = Math.sin(t * 18 + i * 2) * 0.4));
  return g;
}

/** the night desk set: a red jacket front with the giant zipper, wooden desk, a huge desk lamp (real light) behind */
export function desk(E, zip) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#141A3A');
  scene.environment = E.envMap; scene.environmentIntensity = 0.25;
  scene.add(new THREE.HemisphereLight('#7F96FF', '#3A2240', 0.9));
  const key = new THREE.DirectionalLight('#FFC88A', 2.2); key.position.set(-10, 12, -14); key.target.position.set(0, 0, 0); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 }); key.shadow.bias = -0.0006; key.shadow.camera.updateProjectionMatrix(); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#8FA8FF', 0.8); rim.position.set(8, 6, 10); scene.add(rim);
  // the jacket lining seen in the gap (dark plaid) and the jacket fronts beyond the tapes
  const plaid = canvasTex('zplaid', 256, 256, (c) => { c.fillStyle = '#2A3A7A'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(242,182,50,0.35)'; for (let i = 0; i < 256; i += 64) { c.fillRect(i, 0, 10, 256); c.fillRect(0, i, 256, 10); } c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 32; i < 256; i += 64) { c.fillRect(i, 0, 22, 256); c.fillRect(0, i, 256, 22); } }, [10, 10]);
  const lining = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), mat({ map: plaid, color: '#FFFFFF' })); lining.rotation.x = -Math.PI / 2; lining.position.y = -0.18; lining.receiveShadow = true; lining.name = 'lining'; scene.add(lining);
  const jacket = canvasTex('zjacket', 256, 256, (c) => { c.fillStyle = '#B83226'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 3; for (let y = 0; y < 256; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y + 6); c.stroke(); } }, [16, 6]);
  // wooden desk far below/around, a wall, and a huge desk lamp behind (practical light)
  const wood = canvasTex('zwood', 256, 256, (c) => { c.fillStyle = '#8A5A36'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(60,30,15,0.35)'; c.lineWidth = 3; for (let y = 0; y < 256; y += 18) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(80, y + 6, 160, y - 6, 256, y + 3); c.stroke(); } }, [8, 8]);
  const deskTop = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat({ map: wood, color: '#FFFFFF' })); deskTop.rotation.x = -Math.PI / 2; deskTop.position.y = -0.25; deskTop.receiveShadow = true; scene.add(deskTop);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), mat({ color: '#2A3466', map: canvasTex('zwall', 128, 128, (c) => { c.fillStyle = '#2A3466'; c.fillRect(0, 0, 128, 128); c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 128; i += 32) c.fillRect(i, 0, 14, 128); }, [30, 15]) })); wall.position.set(0, 40, -70); wall.userData.noSolid = true; scene.add(wall);
  const lamp = new THREE.Group(); lamp.position.set(-14, -0.25, -34); scene.add(lamp); lamp.userData.noSolid = true;
  const lm = mat({ color: '#2E8A8A', roughness: 0.4, metalness: 0.2 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.5, 1.2, 32), lm); base.position.y = 0.6; lamp.add(base);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 18, 12), lm); arm.position.set(2, 9, 0); arm.rotation.z = -0.25; lamp.add(arm);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(5, 5, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#2E8A8A', side: THREE.DoubleSide, roughness: 0.4 })); shade.position.set(6, 17, 6); shade.rotation.x = 0.6; lamp.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(1.8, 16, 12), glow('#FFE2A8', 2.4)); bulb.position.set(6, 15.4, 7.2); lamp.add(bulb);
  const pl = new THREE.PointLight('#FFC88A', 150, 70, 1.5); pl.position.set(6, 14, 9); lamp.add(pl);
  // a pencil and a button lying on the desk for scale
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 40, 6), mat({ color: '#F2B632' })); pencil.rotation.z = Math.PI / 2; pencil.rotation.y = 0.3; pencil.position.set(4, 0.35, -22); scene.add(pencil);
  scene.add(zip);
  return { scene, key, lamp: pl, bulb };
}
