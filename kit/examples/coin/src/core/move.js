// House-moving kit for Tall Tale 3D (added for "How do you move a whole house without breaking it?", 27 Nov 2026).
//   foundation({ fresh })  -> concrete perimeter walls with beam notches in the end walls; .plug(k) fills the notches (k 1 = solid)
//   houseRig(look)         -> a twoStorey house on a lifting rig: steel beams, hydraulic jacks, timber cribbing, wheeled dollies.
//                             .set({ lift, beam, jack, crib, dolly, roll })  ·  .house  ·  .F (foundation height)
//   towTruck(col)          -> a truck facing +x with an OPEN side window so the seated driver shows; .seat (seat top, local)
//   oldOffice()            -> a brick office block on rollers; .front (removable front wall for the cutaway), .spots (worker spots),
//                             .roll(dist) spins the rollers. Base (roller bottom) at y 0, facing +z.
// Layout (rig local): house x ±2.8, z ±2.3; beams along x at z ±1.4 (ends ±5.7); dollies at x ±3.6; jacks ±4.35; cribbing ±5.0.
import * as THREE from 'three';
import { T, mat, canvasTex } from './world.js';
import { rbox } from './road.js';
import { twoStorey } from './site.js';

const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const DARK = '#2B2B33';
export const HM = { W: 5.6, D: 4.6, F: 0.8, BZ: 1.4, BH: 0.45, BL: 11.4, NW: 0.6, LIFT: 0.9, DOLLY_X: 3.6, JACK_X: 4.35, CRIB_X: 5.0 };

/** perimeter foundation walls, top at y F. End walls (x = ±W/2) have open notches at z = ±BZ for the beams. */
export function foundation({ fresh = false } = {}) {
  const { W, D, F, BZ, BH, NW } = HM, g = new THREE.Group(), t = 0.3;
  const cm = mat({ color: fresh ? '#E4E0D8' : '#B9B2A6', roughness: 0.95 });
  [-1, 1].forEach((s) => box(W, F, t, cm, 0, F / 2, s * (D / 2 - t / 2), g));                   // side walls (along x)
  const nb = F - BH - 0.05;                                                                  // notch bottom
  [-1, 1].forEach((sx) => {
    const x = sx * (W / 2 - t / 2), segs = [[-D / 2 + t, -BZ - NW / 2], [-BZ + NW / 2, BZ - NW / 2], [BZ + NW / 2, D / 2 - t]];
    segs.forEach(([a, b]) => box(t, F, b - a, cm, x, F / 2, (a + b) / 2, g));
    [-BZ, BZ].forEach((z) => box(t, nb, NW, cm, x, nb / 2, z, g));
  });
  // plugs (the wall before the crew digs through)
  const pm = mat({ color: '#B9B2A6', roughness: 0.95 }), plugs = [];
  [-1, 1].forEach((sx) => [-BZ, BZ].forEach((z) => plugs.push(box(t + 0.01, F - nb, NW + 0.01, pm, sx * (W / 2 - t / 2), nb + (F - nb) / 2, z, g))));
  // a dark crawl space so the notches read as holes
  box(W - 2 * t, 0.02, D - 2 * t, mat({ color: '#3A2A22' }), 0, 0.02, 0, g);
  g.plug = (k) => plugs.forEach((p) => { p.visible = k > 0.01; p.scale.y = Math.max(0.01, k); p.position.y = nb + (F - nb) * k / 2; });
  g.plug(fresh ? 0 : 1); g.notchBottom = nb;
  return g;
}

function iBeam(len, m) {
  const g = new THREE.Group(), { BH } = HM;
  box(len, 0.06, 0.34, m, 0, BH - 0.03, 0, g); box(len, 0.06, 0.34, m, 0, 0.03, 0, g); box(len, BH - 0.1, 0.07, m, 0, BH / 2, 0, g);
  return g;
}
function jack() {
  const g = new THREE.Group();
  box(0.7, 0.12, 0.7, mat({ map: T.planks('#B07A48', [0.5, 0.5]) }), 0, 0.06, 0, g);
  cyl(0.2, 0.22, 0.42, mat({ color: '#2E5A9A', roughness: 0.35, metalness: 0.4 }), 0, 0.33, 0, g, 20);
  const rod = cyl(0.11, 0.11, 1, mat({ color: '#DCE3EA', roughness: 0.2, metalness: 0.8 }), 0, 0, 0, g, 16);
  const cap = box(0.42, 0.08, 0.42, mat({ color: '#3A3F4A', metalness: 0.4 }), 0, 0, 0, g);
  g.reach = (top) => { const b = 0.54, L = Math.max(0.02, top - 0.08 - b); rod.scale.y = L; rod.position.y = b + L / 2; cap.position.y = top - 0.04; };
  return g;
}
function cribStack(n = 9) {
  const g = new THREE.Group(), tm = mat({ map: T.planks('#C08A55', [0.6, 0.3]) }), layers = [];
  for (let i = 0; i < n; i++) {
    const L = new THREE.Group(); L.position.y = i * 0.18; g.add(L);
    [-0.3, 0.3].forEach((o) => (i % 2 ? box(0.9, 0.17, 0.22, tm, 0, 0.085, o, L) : box(0.22, 0.17, 0.9, tm, o, 0.085, 0, L)));
    layers.push(L);
  }
  g.show = (top) => layers.forEach((L, i) => (L.visible = (i + 1) * 0.18 <= top + 0.001)); return g;
}
function wheelX(r, w, x, y, z, parent) {      // a tyre whose axle runs along x
  const t = cyl(r, r, w, mat({ color: '#26262C', roughness: 0.75 }), x, y, z, parent, 22); t.rotation.z = Math.PI / 2;
  const h = cyl(r * 0.5, r * 0.5, w + 0.03, mat({ color: '#F2C230', roughness: 0.4 }), x, y, z, parent, 14); h.rotation.z = Math.PI / 2;
  return [t, h];
}
/** a hydraulic moving dolly: a deck along z (top at y 1.25) on four axles */
function dolly() {
  const g = new THREE.Group(), y = mat({ color: '#F2C230', roughness: 0.45 }), dk = mat({ color: DARK });
  rbox(0.8, 0.22, 4.2, y, 0, 1.14, 0, g, 0.06);
  const wheels = [];
  [-1.5, -0.5, 0.5, 1.5].forEach((z) => { box(0.18, 0.4, 0.18, dk, 0, 0.84, z, g); box(0.9, 0.1, 0.12, dk, 0, 0.42, z, g); [-0.32, 0.32].forEach((x) => wheels.push(...wheelX(0.36, 0.26, x, 0.36, z, g))); });
  g.spin = (d) => wheels.forEach((w) => (w.rotation.x = d / 0.36)); return g;
}

/** the house on its moving rig. Origin = ground under the house centre. */
export function houseRig(look = {}) {
  const { F, BZ, BH, BL, LIFT, DOLLY_X, JACK_X, CRIB_X } = HM, g = new THREE.Group();
  const house = twoStorey(look); g.add(house);
  const beams = new THREE.Group(); g.add(beams); const bm = mat({ color: '#B6452F', roughness: 0.5, metalness: 0.2 });
  [-BZ, BZ].forEach((z) => { const b = iBeam(BL, bm); b.position.z = z; beams.add(b); });
  const jacks = [], cribs = [], dollies = [];
  [-1, 1].forEach((sx) => [-BZ, BZ].forEach((z) => { const j = jack(); j.position.set(sx * JACK_X, 0, z); g.add(j); jacks.push(j); const c = cribStack(); c.position.set(sx * CRIB_X, 0, z); g.add(c); cribs.push(c); }));
  [-1, 1].forEach((sx) => { const d = dolly(); d.position.x = sx * DOLLY_X; g.add(d); dollies.push(d); });
  const st = { lift: 0, beam: 1, jack: false, crib: 0, dolly: 0, roll: 0 };
  g.set = (o = {}) => {
    Object.assign(st, o);
    const bot = F - BH + st.lift;                                     // beam bottom
    house.position.y = F + st.lift;
    beams.visible = st.beam > 0.001; beams.position.set((1 - st.beam) * 14, bot, 0);
    jacks.forEach((j) => { j.visible = !!st.jack; j.reach(bot); });
    cribs.forEach((c) => { c.visible = st.crib > 0; c.show(Math.min(bot, st.crib * 2)); });
    dollies.forEach((d) => { d.visible = st.dolly > 0.001; d.position.z = (1 - st.dolly) * 9; d.position.y = bot - 1.25; d.spin(st.roll + (1 - st.dolly) * 9); });
    return g;
  };
  g.house = house; g.F = F; g.LIFT = LIFT; g.st = st; g.set({});
  return g;
}

/** truck facing +x; open side windows show the seated driver. Rear hitch at local x = -3.0, y 0.8. */
export function towTruck(col = '#D8343F') {
  const g = new THREE.Group(), inner = new THREE.Group(); inner.rotation.y = Math.PI / 2; g.add(inner);   // built facing +z
  const m = mat({ color: col, roughness: 0.45 }), dk = mat({ color: DARK }), glass = mat({ color: '#A9D3EE', roughness: 0.08, metalness: 0.1 });
  rbox(1.5, 0.35, 5.8, dk, 0, 0.75, -0.3, inner, 0.06);                                       // chassis
  const floor = 1.1, seatTop = floor + 0.5, roof = seatTop + 1.3, cz = 0.9, cd = 1.6, cw = 2.1;
  rbox(cw, 0.12, cd, mat({ color: '#4A4A54' }), 0, floor, cz, inner, 0.03);                    // cab floor
  rbox(cw, roof - floor, 0.12, m, 0, (floor + roof) / 2, cz - cd / 2, inner, 0.04);            // back wall
  rbox(cw + 0.1, 0.14, cd + 0.12, m, 0, roof + 0.07, cz, inner, 0.05);                          // roof
  rbox(cw, 0.75, 0.12, m, 0, floor + 0.38, cz + cd / 2, inner, 0.04);                           // front lower wall
  rbox(cw * 0.92, roof - floor - 0.85, 0.05, glass, 0, (floor + 0.8 + roof) / 2, cz + cd / 2, inner, 0.02);   // windscreen
  [-1, 1].forEach((s) => {
    rbox(0.1, 0.75, cd, m, s * cw / 2, floor + 0.38, cz, inner, 0.03);                         // door, lower half
    [cz - cd / 2 + 0.06, cz + cd / 2 - 0.06].forEach((z) => rbox(0.1, roof - floor, 0.12, m, s * cw / 2, (floor + roof) / 2, z, inner, 0.03));   // pillars
    rbox(0.08, 0.26, 0.06, dk, s * (cw / 2 + 0.14), floor + 1.0, cz + cd / 2 - 0.1, inner, 0.02);   // mirrors
  });
  rbox(0.6, 0.12, 0.5, dk, 0, seatTop - 0.06, cz - 0.3, inner, 0.05); rbox(0.6, 0.6, 0.1, dk, 0, seatTop + 0.3, cz - 0.62, inner, 0.04);  // seat (back sits behind the driver)
  const sw = cyl(0.17, 0.17, 0.04, dk, 0, floor + 0.85, cz + cd / 2 - 0.3, inner, 16); sw.rotation.x = 1.1;   // wheel low in front of the driver
  rbox(cw, 0.85, 1.5, m, 0, 1.45, cz + cd / 2 + 0.75, inner, 0.18);                             // hood
  rbox(cw * 0.6, 0.3, 0.06, mat({ color: '#3A3A42' }), 0, 1.3, cz + cd / 2 + 1.51, inner, 0.02);   // grille
  [-1, 1].forEach((s) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#FFF6D0', emissive: '#FFE7A0', emissiveIntensity: 0.35 })); l.scale.z = 0.5; l.position.set(s * 0.72, 1.55, cz + cd / 2 + 1.52); inner.add(l); });
  rbox(cw, 0.14, 2.6, mat({ color: '#4A4A54' }), 0, 1.0, -1.5, inner, 0.04);                    // rear deck
  const bea = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#FF9A2E', emissive: '#FF7A10', emissiveIntensity: 0.8 })); bea.position.set(0, roof + 0.22, cz); inner.add(bea);
  const wheels = [];
  [[1, 2.2], [-1, 2.2], [1, -1.3], [-1, -1.3], [1, -2.3], [-1, -2.3]].forEach(([s, z]) => wheels.push(...wheelX(0.52, 0.4, s * 0.98, 0.52, z, inner)));
  rbox(0.4, 0.3, 0.5, dk, 0, 0.75, -3.0, inner, 0.05);                                         // hitch
  g.spin = (d) => wheels.forEach((w) => (w.rotation.x = d / 0.52));
  g.seat = new THREE.Vector3(cz - 0.3, seatTop, 0);   // local (facing +x: inner z -> x)
  g.hitch = new THREE.Vector3(-3.0, 0.8, 0);
  return g;
}

/** a towing frame: a bar from the dolly (x0) to the truck hitch (x1), at height y */
export function towBar(x0, x1, y = 0.8) { const g = new THREE.Group(); box(x1 - x0, 0.16, 0.16, mat({ color: DARK, metalness: 0.3 }), (x0 + x1) / 2, y, 0, g); [-0.9, 0.9].forEach((z) => { const b = box(Math.hypot(1.3, 0.9), 0.12, 0.12, mat({ color: DARK }), x0 + 0.65, y, z / 2, g); b.rotation.y = -Math.atan2(z, 1.3); }); return g; }

// ---------- the 1930 brick office block ----------
const officeTex = (cols, rows) => canvasTex('office' + cols + 'x' + rows, 1024, Math.round(1024 * rows / cols * 0.9), (g, w, h) => {
  const b = T.brick('#A8553C').image; for (let y = 0; y < h; y += 256) for (let x = 0; x < w; x += 256) g.drawImage(b, x, y, 256, 256);
  const cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = c * cw + cw * 0.2, y = r * rh + rh * 0.22, ww = cw * 0.6, hh = rh * 0.56;
    g.fillStyle = '#EDE3CC'; g.fillRect(x - 6, y - 6, ww + 12, hh + 18);
    const gr = g.createLinearGradient(x, y, x + ww, y + hh); gr.addColorStop(0, '#BFE0F2'); gr.addColorStop(1, '#4F7FA8'); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
    g.fillStyle = '#EDE3CC'; g.fillRect(x + ww / 2 - 3, y, 6, hh); g.fillRect(x, y + hh / 2 - 3, ww, 6);
  }
});
export function oldOffice({ floors = 5, W = 12, D = 9, FH = 3.2 } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); body.position.y = 0.6; g.add(body);
  const H = floors * FH, wallM = (cols) => mat({ map: officeTex(cols, floors) }), side = mat({ map: officeTex(4, floors) }), trim = mat({ color: '#EDE3CC', roughness: 0.8 });
  const front = new THREE.Group(); body.add(front);
  box(W, H, 0.3, wallM(6), 0, H / 2, D / 2 - 0.15, front);
  box(W, H, 0.3, wallM(6), 0, H / 2, -D / 2 + 0.15, body);
  [-1, 1].forEach((s) => box(0.3, H, D, side, s * (W / 2 - 0.15), H / 2, 0, body));
  box(W + 0.6, 0.5, D + 0.6, trim, 0, H + 0.25, 0, body); box(W + 0.3, 0.6, D + 0.3, mat({ color: '#7A3A2A' }), 0, 0.3, 0, body);
  // sign over the door
  const sg = canvasTex('telsign', 1024, 160, (c, w, h) => { c.fillStyle = '#2E4E3F'; c.fillRect(0, 0, w, h); c.strokeStyle = '#E2C26A'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#F2D37A'; c.font = '700 92px Caladea, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TELEPHONE BUILDING', w / 2, h / 2 + 4); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.1), mat({ map: sg })); sign.position.set(0, 2.6, D / 2 + 0.02); front.add(sign);
  // interior floors (seen in the cutaway): slab, wallpaper back wall, two desks, a bulb
  const spots = [];
  const wp = ['#2E6E8E', '#8E3A4A', '#3E7A4A', '#7A5A2E', '#5A4A8E'];
  for (let k = 0; k < floors; k++) {
    const y = k * FH;
    box(W - 0.6, 0.25, D - 0.6, mat({ map: T.planks('#A8693E', [3, 2]) }), 0, y + 0.12, 0, body);
    const bw = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.6, FH - 0.25), mat({ map: T.wallpaper(wp[k % wp.length], '#FFFFFF33', [4, 1.2]) })); bw.position.set(0, y + 0.25 + (FH - 0.25) / 2, -D / 2 + 0.31); body.add(bw);
    [-3.0, 0.6, 3.6].forEach((x, i) => { const dsk = deskSimple(); dsk.position.set(x, y + 0.25, -0.6); body.add(dsk); spots.push({ x: x + (i === 1 ? 0.2 : -0.2), y: y + 0.25, z: -1.35, floor: k }); });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshStandardMaterial({ color: '#FFF3C4', emissive: '#FFE29A', emissiveIntensity: 1.2 })); bulb.position.set(0, y + FH - 0.35, 0); body.add(bulb);
  }
  // rollers under the building
  const rollers = []; const rm = mat({ color: '#8A9098', metalness: 0.5, roughness: 0.35 });
  for (let x = -W / 2 + 0.3; x <= W / 2 - 0.3; x += 0.75) { const r = cyl(0.2, 0.2, D + 0.2, rm, x, 0.4, 0, g, 16); r.rotation.x = Math.PI / 2; rollers.push(r); }
  g.roll = (d) => rollers.forEach((r) => (r.rotation.y = d / 0.2));
  g.front = front; g.body = body; g.spots = spots; g.H = H + 0.6; g.W = W; g.D = D; g.FH = FH;
  return g;
}
function deskSimple() {
  const g = new THREE.Group(), wood = mat({ map: T.planks('#6B3E26', [1, 1]) });
  box(1.8, 0.07, 0.9, wood, 0, 0.78, 0, g); box(0.4, 0.75, 0.85, wood, -0.65, 0.375, 0, g); box(0.4, 0.75, 0.85, wood, 0.65, 0.375, 0, g);
  box(0.9, 0.55, 0.05, wood, 0, 0.5, 0.42, g);                                                // modesty panel (hides the legs)
  // a typewriter and a candlestick phone
  box(0.45, 0.14, 0.32, mat({ color: '#2A2A30', roughness: 0.5 }), -0.3, 0.88, -0.05, g);
  cyl(0.09, 0.11, 0.04, mat({ color: '#1C1C22' }), 0.55, 0.83, -0.15, g, 14); cyl(0.025, 0.025, 0.3, mat({ color: '#1C1C22' }), 0.55, 0.98, -0.15, g, 8); cyl(0.06, 0.04, 0.07, mat({ color: '#1C1C22' }), 0.55, 1.15, -0.13, g, 12);
  box(0.4, 0.02, 0.3, mat({ color: '#F4EFE4' }), 0.15, 0.82, 0.15, g);
  return g;
}
