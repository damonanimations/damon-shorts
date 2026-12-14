// Microwave kit (Damon Animations, 2 Dec 2026): "Why is microwave food still frozen in the middle?"
//   kitchen(E)      -> bright sunny kitchen: back wall z -1.4 (window with a sky view, tiles), counter along the back
//                      (top y KT.top, front edge z KT.front), the microwave on it (.mw), a table in the room (top y KT.table,
//                      z 0.35..1.05, x -0.65..0.65) with a lasagne dish on it (.dish). Characters stand at z <= 0.05 behind
//                      the table, or in front of it (z >= 1.4).
//   microwave()     -> white toy microwave facing +z, origin = bottom centre: hollow cavity on the left, control panel on the
//                      right (.set({ door, on, spin, display })), see-through dotted-mesh door hinged on the left, glass turntable
//                      with a small dish on it (.plate). .pts('front'|'cavity'|'panel') world points for framing.
//   lasagne()       -> lasagne in a white dish with a blue rim (origin = bottom centre, 0.36 x 0.24): .set({ heat, frost, fork, t })
//                      heat = bubbling, browned edges + steam; frost = icy middle with crystals; fork = a fork stuck upright.
//   mwXray()        -> big see-through microwave (x4) for the navy blueprint room: magnetron + waveguide on the right, cavity
//                      on the left with a turntable and dish; glowing wave dots. .set({ on, waves, bounce, spots, spin, t })
//   molecules()     -> a field of cartoon water molecules (red O, white H) rocking with the field: .set({ k, rate, t })
//   sliceRig()      -> a giant lasagne block cut open: the cut face shows a hot band creeping in and a blue core.
//                      .set({ band, creep, waves, t }); .pts()
//   lcd(text)       -> a glowing LCD sign plane (canvas text), .set(text)
//   beach(E)        -> bright beach: sand, sea, umbrella, towel, beach ball.
//   playground(E)   -> bright park: grass, trees, a merry-go-round (.mgr, .spin(a)), a sprinkler (.water(t, on)).
//   radarLab(E)     -> 1940s radar lab: walls, a radar cabinet with dials, a glowing magnetron on a bench (.mag), cables.
import * as THREE from 'three';
import { mat, canvasTex, sky, sunlight, clouds, tree } from './world.js';
import { rbox } from './road.js';
import { rnd, clamp } from './lib.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const INK = '#1F1C33';
const glow = (col, i = 2, o = {}) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 24) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const ball = (r, m, x, y, z, parent) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); b.position.set(x, y, z); b.castShadow = true; if (parent) parent.add(b); return b; };
const plane = (w, h, m, parent) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.receiveShadow = true; if (parent) parent.add(p); return p; };
const live = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; };
const toWorld = (obj, pts) => { obj.updateWorldMatrix(true, true); return pts.map((p) => p.clone().applyMatrix4(obj.matrixWorld)); };

export const KT = { top: 0.94, front: -0.72, table: 0.78, tz0: 0.35, tz1: 1.05, MW: V3(0.55, 0.94, -1.02) };

// ---------------------------------------------------------------- lasagne in its dish
export function lasagne() {
  const g = new THREE.Group(), W = 0.36, D = 0.24, H = 0.075;
  const cer = mat({ color: '#FAFAF7', roughness: 0.25 }), blue = mat({ color: '#3C6FB6', roughness: 0.3 });
  rbox(W, H, D, cer, 0, H / 2, 0, g, 0.025);
  rbox(W + 0.006, 0.014, D + 0.006, blue, 0, H - 0.012, 0, g, 0.006);
  [-1, 1].forEach((s) => rbox(0.05, 0.02, 0.09, cer, s * (W / 2 + 0.02), H - 0.02, 0, g, 0.008));   // handles
  const top = live(512, 352), food = new THREE.Mesh(new THREE.BoxGeometry(W - 0.03, 0.02, D - 0.03), [mat({ color: '#C8462E' }), mat({ color: '#C8462E' }), mat({ map: top.t, roughness: 0.55 }), mat({ color: '#C8462E' }), mat({ color: '#C8462E' }), mat({ color: '#C8462E' })]);
  food.position.y = H + 0.002; food.receiveShadow = true; g.add(food);
  // bubbles around the edge, ice crystals in the middle
  const bm = mat({ color: '#E0562C', roughness: 0.2 }), bubbles = [];
  for (let i = 0; i < 26; i++) { const a = i / 26, onX = i % 2; const x = onX ? (rnd(i) - 0.5) * (W - 0.07) : (rnd(i) > 0.5 ? 1 : -1) * (W / 2 - 0.035), z = onX ? (rnd(i * 3) > 0.5 ? 1 : -1) * (D / 2 - 0.035) : (rnd(i * 5) - 0.5) * (D - 0.07);
    const b = ball(0.011 + rnd(i * 7) * 0.008, bm, x, H + 0.012, z, g); b.userData.ph = rnd(i * 9) * 6.28; b.userData.noSolid = true; bubbles.push(b); void a; }
  const ice = new THREE.Group(); g.add(ice); ice.userData.noSolid = true;
  const im = new THREE.MeshStandardMaterial({ color: '#DDF2FF', emissive: '#9FD8FF', emissiveIntensity: 0.25, roughness: 0.1, metalness: 0.05 });
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.016 + rnd(i * 4) * 0.012), im); c.position.set((rnd(i * 2) - 0.5) * 0.12, H + 0.018, (rnd(i * 6) - 0.5) * 0.07); c.scale.y = 1.6; c.rotation.set(rnd(i) * 3, rnd(i * 8) * 3, 0); c.castShadow = true; ice.add(c); }
  // a fork stuck upright in the frozen middle
  const fork = new THREE.Group(); g.add(fork); const steel = mat({ color: '#C9CED6', metalness: 0.6, roughness: 0.25 });
  rbox(0.022, 0.15, 0.008, steel, 0, H + 0.14, 0, fork, 0.003); rbox(0.03, 0.03, 0.008, steel, 0, H + 0.055, 0, fork, 0.004);
  [-0.011, -0.004, 0.004, 0.011].forEach((x) => box(0.0035, 0.045, 0.004, steel, x, H + 0.02, 0, fork));
  fork.rotation.z = 0.08; fork.position.x = -0.1;
  const steam = []; const sm = new THREE.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0 });
  for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(sm.clone()); s.userData.noSolid = true; g.add(s); steam.push(s); }
  let lastKey = '';
  const paint = (heat, frost) => { const key = Math.round(heat * 20) + '/' + Math.round(frost * 20); if (key === lastKey) return; lastKey = key; const c = top.g, w = 512, h = 352;
    c.fillStyle = '#F2C24A'; c.fillRect(0, 0, w, h);                                   // melted cheese
    for (let i = 0; i < 40; i++) { c.fillStyle = rnd(i) > 0.5 ? '#E8A83A' : '#F7D36A'; c.beginPath(); c.ellipse(rnd(i * 3) * w, rnd(i * 5) * h, 14 + rnd(i * 7) * 22, 9 + rnd(i * 2) * 14, rnd(i) * 3, 0, 7); c.fill(); }
    for (let i = 0; i < 18; i++) { c.fillStyle = '#C8462E'; c.beginPath(); c.ellipse(rnd(i * 11) * w, rnd(i * 13) * h, 10 + rnd(i) * 16, 7 + rnd(i * 4) * 10, 0, 0, 7); c.fill(); }   // sauce
    if (heat > 0) { const gr = c.createRadialGradient(w / 2, h / 2, h * 0.28, w / 2, h / 2, w * 0.62); gr.addColorStop(0, 'rgba(176,74,34,0)'); gr.addColorStop(1, `rgba(150,58,24,${0.75 * heat})`); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
    if (frost > 0) { c.save(); c.globalAlpha = frost; const fg = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h * 0.5); fg.addColorStop(0, '#F4FBFF'); fg.addColorStop(0.7, '#CFEAFF'); fg.addColorStop(1, 'rgba(207,234,255,0)'); c.fillStyle = fg; c.beginPath(); c.ellipse(w / 2, h / 2, w * 0.3, h * 0.36, 0, 0, 7); c.fill();
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; for (let i = 0; i < 7; i++) { const x = w / 2 + (rnd(i * 17) - 0.5) * w * 0.4, y = h / 2 + (rnd(i * 19) - 0.5) * h * 0.4, r = 12 + rnd(i) * 10; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } } c.restore(); }
    top.t.needsUpdate = true; };
  const white = new THREE.Color('#FAFAF7'), icy = new THREE.Color('#5FB4FF');
  g.set = ({ heat = 0, frost = 0, fork: f = false, cool = 0, t = 0 } = {}) => {
    paint(heat, frost); cer.color.copy(white).lerp(icy, cool); cer.emissive.set('#2F7FE0'); cer.emissiveIntensity = cool * 0.8; fork.visible = f; ice.visible = frost > 0.3;
    bubbles.forEach((b) => { b.visible = heat > 0.2; const p = (Math.sin(t * 7 + b.userData.ph) + 1) / 2; b.scale.setScalar(0.4 + p * heat); b.position.y = H + 0.008 + p * 0.01 * heat; });
    steam.forEach((s, i) => { const age = (t * 0.55 + rnd(i * 3.1)) % 1, side = i % 4; const x = side < 2 ? (side ? 1 : -1) * (W / 2 - 0.04) : (rnd(i) - 0.5) * W * 0.8, z = side >= 2 ? (side === 2 ? 1 : -1) * (D / 2 - 0.04) : (rnd(i * 5) - 0.5) * D * 0.6;
      s.position.set(x + age * 0.03, H + 0.03 + age * 0.32, z); const sc = 0.05 + age * 0.12; s.scale.set(sc, sc, 1); s.material.opacity = heat * 0.6 * Math.sin(Math.PI * age); });
    return g; };
  g.pts = (w = 'all') => toWorld(g, w === 'top' ? [V3(-W / 2, H, -D / 2), V3(W / 2, H, -D / 2), V3(-W / 2, H, D / 2), V3(W / 2, H, D / 2)]
    : [V3(-W / 2 - 0.05, 0, -D / 2), V3(W / 2 + 0.05, 0, D / 2), V3(-W / 2, H + (fork.visible ? 0.22 : 0.05), 0), V3(W / 2, H + 0.05, 0)]);
  g.H = H; g.W = W; g.D = D; g.set({});
  return g;
}
let PUFF = null;
function puffTex() { if (PUFF) return PUFF; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); PUFF = new THREE.CanvasTexture(c); return PUFF; }

// ---------------------------------------------------------------- the microwave (kitchen size)
export function microwave() {
  const g = new THREE.Group(), W = 0.74, H = 0.42, D = 0.48, CW = 0.5, CH = 0.32, CD = 0.42, cx = -W / 2 + 0.04 + CW / 2;
  const wh = mat({ color: '#F6F6F9', roughness: 0.35 }), inside = mat({ color: '#E4E7EC', roughness: 0.5 }), dark = mat({ color: '#2B2E3A', roughness: 0.4 });
  // hollow body: top, bottom, left, partition, right block, back
  box(W, 0.05, D, wh, 0, H - 0.025, 0, g); box(W, 0.05, D, wh, 0, 0.025, 0, g);
  box(0.04, H, D, wh, -W / 2 + 0.02, H / 2, 0, g); box(W - CW - 0.08, H, D, wh, W / 2 - (W - CW - 0.08) / 2, H / 2, 0, g);
  box(W, H, 0.03, wh, 0, H / 2, -D / 2 + 0.015, g);
  [[CW, 0.005, CD, cx, 0.052, 0], [CW, 0.005, CD, cx, H - 0.052, 0], [0.005, CH, CD, cx - CW / 2, H / 2, 0], [0.005, CH, CD, cx + CW / 2, H / 2, 0], [CW, CH, 0.005, cx, H / 2, -D / 2 + 0.034]].forEach(([w, h, d, x, y, z]) => { const p = box(w, h, d, inside, x, y, z, g); p.castShadow = false; });
  [-1, 1].forEach((s) => cyl(0.025, 0.025, 0.02, dark, s * 0.28, -0.0, D / 2 - 0.06, g, 10));   // feet
  const lamp = new THREE.PointLight('#FFE6B0', 0, 1.2, 1.5); lamp.position.set(cx, H - 0.09, 0.02); g.add(lamp);
  const lampBulb = box(0.08, 0.01, 0.06, glow('#FFF2C8', 0), cx, H - 0.056, -0.05, g);
  // turntable + plate
  const spinG = new THREE.Group(); spinG.position.set(cx, 0.06, 0); g.add(spinG);
  const tt = cyl(0.19, 0.19, 0.008, new THREE.MeshStandardMaterial({ color: '#CFE8F7', roughness: 0.05, transparent: true, opacity: 0.55 }), 0, 0.006, 0, spinG, 40); tt.castShadow = false;
  const plate = lasagne(); plate.scale.setScalar(0.72); plate.position.y = 0.012; spinG.add(plate);
  // control panel
  const pan = live(256, 512); const panel = plane(W - CW - 0.1, H - 0.07, mat({ map: pan.t, roughness: 0.4 }), g); panel.position.set(W / 2 - (W - CW - 0.08) / 2, H / 2, D / 2 + 0.002);
  let lastD = null; const paintPanel = (txt, on) => { const k = txt + on; if (k === lastD) return; lastD = k; const c = pan.g; c.fillStyle = '#2B2E3A'; c.fillRect(0, 0, 256, 512);
    c.fillStyle = '#0E1A12'; c.beginPath(); c.roundRect(24, 30, 208, 92, 12); c.fill(); c.fillStyle = on ? '#7CFF9A' : '#3BB863'; c.font = '700 64px "DejaVu Sans Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 128, 80);
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { c.fillStyle = '#4A4E5E'; c.beginPath(); c.roundRect(28 + q * 70, 156 + r * 62, 56, 44, 10); c.fill(); c.fillStyle = '#D8DCE6'; c.font = '700 26px Inter'; c.fillText(String(r * 3 + q + 1).replace('10', '0').replace('11', '+').replace('12', 'C'), 56 + q * 70, 179 + r * 62); }
    c.fillStyle = '#2E8B57'; c.beginPath(); c.roundRect(28, 420, 200, 58, 14); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 30px Inter'; c.fillText('START', 128, 450); pan.t.needsUpdate = true; };
  // door (hinged on the left edge of the front), dotted mesh window
  const hinge = new THREE.Group(); hinge.position.set(-W / 2 + 0.005, H / 2, D / 2 + 0.012); g.add(hinge);
  const doorT = canvasTex('mwdoor', 512, 320, (c) => { c.clearRect(0, 0, 512, 320); c.fillStyle = '#2B2E3A'; c.fillRect(0, 0, 512, 320); c.clearRect(46, 40, 420, 240);
    c.fillStyle = 'rgba(30,32,44,0.62)'; for (let y = 44; y < 280; y += 9) for (let x = 50 + ((y / 9) % 2) * 4; x < 466; x += 9) { c.beginPath(); c.arc(x, y, 2.7, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(190,220,255,0.10)'; c.fillRect(46, 40, 420, 240); });
  const DW = CW + 0.06;
  const door = plane(DW, H - 0.03, new THREE.MeshStandardMaterial({ map: doorT, transparent: true, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false }), hinge); door.position.set(DW / 2, 0, 0); door.name = 'microwave door'; door.userData.noSolid = true;
  const frame = new THREE.Group(); hinge.add(frame);
  [[DW, 0.035, DW / 2, (H - 0.03) / 2 - 0.0175], [DW, 0.035, DW / 2, -(H - 0.03) / 2 + 0.0175], [0.035, H - 0.03, 0.0175, 0], [0.035, H - 0.03, DW - 0.0175, 0]].forEach(([w, h, x, y]) => box(w, h, 0.018, dark, x, y, -0.004, frame));
  const handle = rbox(0.03, H * 0.7, 0.04, mat({ color: '#C9CED6', metalness: 0.5, roughness: 0.3 }), DW - 0.03, 0, 0.03, hinge, 0.012); handle.name = 'door handle';
  g.set = ({ door: d = 0, on = false, spin = 0, display = '12:00', t = 0 } = {}) => {
    hinge.rotation.y = -d * 1.7; lamp.intensity = on ? 1.6 : 0; lampBulb.material.emissiveIntensity = on ? 2.4 : 0; spinG.rotation.y = spin;
    inside.emissive = new THREE.Color(on ? '#5A4420' : '#000000'); paintPanel(display, on); plate.set({ heat: on ? 0.6 : 0, t }); return g; };
  g.plate = plate; g.spinG = spinG; g.dims = { W, H, D, CW, CH, cx };
  g.pts = (w = 'front') => toWorld(g, w === 'cavity' ? [V3(cx - CW / 2, 0.06, D / 2), V3(cx + CW / 2, 0.06, D / 2), V3(cx - CW / 2, H - 0.06, D / 2), V3(cx + CW / 2, H - 0.06, D / 2)]
    : w === 'panel' ? [V3(W / 2 - 0.2, 0.06, D / 2), V3(W / 2 - 0.02, H - 0.06, D / 2)]
    : [V3(-W / 2, 0, D / 2), V3(W / 2, 0, D / 2), V3(-W / 2, H, D / 2), V3(W / 2, H, D / 2)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- the bright kitchen
export function kitchen(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#BFE8F7');
  const sun = sunlight(scene, E, { col: '#FFF1D6', i: 2.4, pos: [3, 7, 6], target: [0, 0.8, -0.3], box: 6, sky: '#FFF6EA', ground: '#E8C9A0', hemi: 1.45, env: 0.35 });
  const fill = new THREE.PointLight('#FFE2B8', 4, 8, 1.6); fill.position.set(-1.5, 2.6, 1.2); scene.add(fill);
  const floorT = canvasTex('kfloor', 256, 256, (c) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#F7EEDC' : '#7FC7B9'; c.fillRect(x * 64, y * 64, 64, 64); } }, [16, 16]);
  const floor = plane(16, 16, mat({ map: floorT, roughness: 0.6 }), scene); floor.rotation.x = -Math.PI / 2; floor.name = 'floor';
  const wallT = canvasTex('kwall', 512, 512, (c) => { c.fillStyle = '#FFE3A6'; c.fillRect(0, 0, 512, 512); c.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 512; i += 64) c.fillRect(i, 0, 22, 512); }, [6, 2]);
  const wall = plane(16, 4, mat({ map: wallT }), scene); wall.position.set(0, 2, -1.4); wall.name = 'back wall';
  const tileT = canvasTex('ktile', 256, 128, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#BFD9E6'; c.lineWidth = 4; for (let y = 0; y < 128; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); for (let x = (y / 32) % 2 ? 32 : 0; x < 256; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } } }, [10, 2]);
  const tiles = plane(6.4, 0.75, mat({ map: tileT, roughness: 0.3 }), scene); tiles.position.set(0, KT.top + 0.38, -1.395);
  // window with a sunny view (left)
  const viewT = canvasTex('kview', 512, 512, (c) => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#4AA3F0'); gr.addColorStop(1, '#CDEBFF'); c.fillStyle = gr; c.fillRect(0, 0, 512, 512);
    c.fillStyle = '#FFFFFF'; [[120, 120, 50], [180, 110, 60], [360, 170, 40], [410, 160, 50]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    c.fillStyle = '#6CC25A'; c.beginPath(); c.ellipse(256, 560, 420, 200, 0, 0, 7); c.fill(); c.fillStyle = '#3E9A4A'; [[90, 380], [420, 360]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 60, 0, 7); c.fill(); }); });
  const win = plane(1.3, 1.1, new THREE.MeshBasicMaterial({ map: viewT, toneMapped: false }), scene); win.position.set(-1.6, 2.15, -1.39); win.userData.noSolid = true;
  const wf = mat({ color: '#FFFFFF', roughness: 0.4 });
  [[1.42, 0.07, 0, 0.58], [1.42, 0.07, 0, -0.58], [0.07, 1.2, -0.68, 0], [0.07, 1.2, 0.68, 0], [0.05, 1.1, 0, 0], [1.3, 0.05, 0, 0]].forEach(([w, h, x, y]) => box(w, h, 0.05, wf, -1.6 + x, 2.15 + y, -1.37, scene));
  const sill = box(1.5, 0.05, 0.16, wf, -1.6, 1.56, -1.3, scene); void sill;
  // counter + cabinets
  const cab = mat({ color: '#E86A5A', roughness: 0.5 }), wood = mat({ color: '#E7C08A', roughness: 0.55 }), knob = mat({ color: '#F4EFE4', roughness: 0.3 });
  box(6.4, KT.top - 0.05, 0.66, cab, 0, (KT.top - 0.05) / 2, -1.07, scene).name = 'counter';
  rbox(6.5, 0.05, 0.72, wood, 0, KT.top - 0.025, -1.06, scene, 0.02);
  for (let i = -3; i <= 3; i++) { box(0.004, KT.top - 0.15, 0.01, mat({ color: '#B8463A' }), i * 0.9 + 0.45, (KT.top - 0.05) / 2, -0.735, scene); ball(0.025, knob, i * 0.9 + 0.3, KT.top - 0.18, -0.72, scene); }
  // upper cabinets
  box(2.6, 0.7, 0.36, mat({ color: '#7FC7B9', roughness: 0.5 }), 1.6, 2.45, -1.22, scene);
  // props on the counter: kettle, fruit bowl, plant
  const kettle = new THREE.Group(); kettle.position.set(-0.6, KT.top, -1.05); scene.add(kettle); cyl(0.11, 0.13, 0.2, mat({ color: '#3C6FB6', roughness: 0.3 }), 0, 0.1, 0, kettle); cyl(0.03, 0.03, 0.05, mat({ color: INK }), 0, 0.22, 0, kettle);
  const bowl = new THREE.Group(); bowl.position.set(-2.4, KT.top, -1.0); scene.add(bowl); cyl(0.18, 0.1, 0.09, mat({ color: '#F4EFE4' }), 0, 0.045, 0, bowl); [['#F2C230', 0], ['#D8343F', 1], ['#6CC25A', 2]].forEach(([c, i]) => ball(0.06, mat({ color: c, roughness: 0.4 }), -0.06 + i * 0.06, 0.12, (i % 2) * 0.03, bowl));
  const pot = new THREE.Group(); pot.position.set(2.0, KT.top, -1.1); scene.add(pot); cyl(0.1, 0.08, 0.16, mat({ color: '#E86A5A' }), 0, 0.08, 0, pot); [0, 1, 2, 3, 4].forEach((i) => { const l = ball(0.07, mat({ color: '#3E9A4A' }), Math.cos(i * 1.3) * 0.07, 0.22 + (i % 2) * 0.06, Math.sin(i * 1.3) * 0.05, pot); l.scale.set(0.7, 1.4, 0.7); });
  // microwave on the counter
  const mw = microwave(); mw.position.copy(KT.MW); scene.add(mw);
  // table in the room with the lasagne
  const tbl = new THREE.Group(); scene.add(tbl); const tw = mat({ color: '#F4EFE4', roughness: 0.5 }), cloth = canvasTex('kcloth', 256, 256, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#FFFFFF' : '#F28C8C'; c.fillRect(x * 32, y * 32, 32, 32); } }, [3, 2]);
  rbox(1.3, 0.05, 0.7, mat({ map: cloth, roughness: 0.8 }), 0, KT.table - 0.025, (KT.tz0 + KT.tz1) / 2, tbl, 0.015).name = 'table top';
  [[-0.58, KT.tz0 + 0.06], [0.58, KT.tz0 + 0.06], [-0.58, KT.tz1 - 0.06], [0.58, KT.tz1 - 0.06]].forEach(([x, z]) => cyl(0.03, 0.03, KT.table - 0.05, tw, x, (KT.table - 0.05) / 2, z, tbl, 10));
  const dish = lasagne(); dish.scale.setScalar(1.3); dish.position.set(0, KT.table, 0.66); scene.add(dish);
  return { scene, sun, mw, dish, table: tbl, kettle };
}

// ---------------------------------------------------------------- x-ray microwave (blueprint room, x4)
export function mwXray() {
  const g = new THREE.Group(), S = 4, W = 0.74 * S, H = 0.42 * S, D = 0.48 * S, CW = 0.5 * S, cx = -W / 2 + 0.16 + CW / 2;
  const edge = (w, h, d, x, y, z, col = '#7FD8FF') => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.9 })); e.position.set(x, y, z); g.add(e); return e; };
  const ghost = new THREE.MeshStandardMaterial({ color: '#6FB8FF', emissive: '#2A5FB8', emissiveIntensity: 0.35, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
  const shell = box(W, H, D, ghost, 0, H / 2, 0, g); shell.castShadow = false; shell.userData.noSolid = true; edge(W, H, D, 0, H / 2, 0);
  edge(CW, H - 0.3, D - 0.2, cx, H / 2, 0, '#BFE8FF');
  // cavity floor: hot / cold spot map
  const spot = live(512, 512); const floor = plane(CW - 0.04, D - 0.24, new THREE.MeshBasicMaterial({ map: spot.t, transparent: true, toneMapped: false }), g); floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0.17, 0); floor.userData.noSolid = true;
  let lastS = -1; const paintSpots = (k) => { const q = Math.round(k * 20); if (q === lastS) return; lastS = q; const c = spot.g; c.clearRect(0, 0, 512, 512); if (k <= 0) { spot.t.needsUpdate = true; return; }
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const hot = (x + y) % 2 === 0, px = 64 + x * 128, py = 64 + y * 128; const gr = c.createRadialGradient(px, py, 4, px, py, 70);
      gr.addColorStop(0, hot ? `rgba(255,96,40,${0.95 * k})` : `rgba(80,170,255,${0.85 * k})`); gr.addColorStop(1, hot ? 'rgba(255,96,40,0)' : 'rgba(80,170,255,0)'); c.fillStyle = gr; c.fillRect(px - 70, py - 70, 140, 140); }
    spot.t.needsUpdate = true; };
  // magnetron (copper, fins, orange core) + waveguide on the right
  const mx = W / 2 - 0.42, mag = new THREE.Group(); mag.position.set(mx, H * 0.62, -0.15); g.add(mag);
  const copper = mat({ color: '#D9844A', metalness: 0.6, roughness: 0.3 });
  cyl(0.2, 0.2, 0.34, copper, 0, 0, 0, mag, 28); for (let i = 0; i < 6; i++) { const f = box(0.5, 0.025, 0.5, mat({ color: '#C9CED6', metalness: 0.5, roughness: 0.3 }), 0, -0.14 + i * 0.056, 0, mag); f.castShadow = false; }
  const core = cyl(0.07, 0.07, 0.36, glow('#FF8A2E', 0), 0, 0.0, 0, mag, 16); const ant = cyl(0.03, 0.03, 0.22, mat({ color: '#C9CED6', metalness: 0.6 }), 0, 0.27, 0, mag, 10); void ant;
  const wg = box(0.62, 0.22, 0.5, new THREE.MeshStandardMaterial({ color: '#9FB4D8', transparent: true, opacity: 0.35, depthWrite: false }), mx - 0.32, H * 0.62 + 0.45, -0.15, g); wg.userData.noSolid = true; wg.castShadow = false; edge(0.62, 0.22, 0.5, mx - 0.32, H * 0.62 + 0.45, -0.15);
  const magLight = new THREE.PointLight('#FF9A4A', 0, 3, 1.6); magLight.position.set(mx, H * 0.62, 0.3); g.add(magLight);
  // turntable + dish
  const spinG = new THREE.Group(); spinG.position.set(cx, 0.18, 0); g.add(spinG);
  const tt = cyl(0.78, 0.78, 0.03, new THREE.MeshStandardMaterial({ color: '#CFE8F7', roughness: 0.05, transparent: true, opacity: 0.4, depthWrite: false }), 0, 0, 0, spinG, 48); tt.castShadow = false; tt.userData.noSolid = true;
  const dish = lasagne(); dish.scale.setScalar(2.9); dish.position.y = 0.02; spinG.add(dish);
  // wave dots: path 1 = magnetron -> waveguide -> into the cavity; paths 2+ = bounces inside the cavity
  const N = 240, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFD45A', toneMapped: false }), N); dots.userData.noSolid = true; g.add(dots);
  const inP = [V3(mx, H * 0.62 + 0.2, -0.15), V3(mx, H * 0.62 + 0.45, -0.15), V3(cx + CW / 2 - 0.05, H * 0.62 + 0.45, -0.15), V3(cx + 0.2, H * 0.45, 0.1)];
  const x0 = cx - CW / 2 + 0.08, x1 = cx + CW / 2 - 0.08, y0 = 0.3, y1 = H - 0.18, z0 = -D / 2 + 0.16, z1 = D / 2 - 0.16;
  const bounce = [[V3(x1, y1 - 0.1, -0.2), V3(x0, y0 + 0.3, 0.3), V3(x1 - 0.5, y1, z1), V3(x0 + 0.3, y0, z0), V3(x1, y0 + 0.6, 0.2)],
    [V3(x1, y1 - 0.2, 0.3), V3(x0 + 0.5, y1, z0), V3(x0, y0 + 0.2, 0.1), V3(x1 - 0.3, y0, z1), V3(x1, y1 - 0.3, -0.3)],
    [V3(x1 - 0.2, y1, 0), V3(x0, y1 - 0.4, z1), V3(x0 + 0.6, y0, z0 + 0.1), V3(x1, y0 + 0.4, z1 - 0.1), V3(x0 + 0.2, y1, -0.1)]];
  const along = (pts, u) => { const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); segs.push(l); L += l; } let d = u * L; for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) return pts[i].clone().lerp(pts[i + 1], d / segs[i]); d -= segs[i]; } return pts[pts.length - 1].clone(); };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V3(1, 1, 1);
  g.set = ({ on = 0, waves = 0, bounce: bk = 0, spots = 0, spin = 0, heat = 0, frost = 0, cool = 0, t = 0 } = {}) => {
    core.material.emissiveIntensity = 3.5 * on; magLight.intensity = 6 * on; spinG.rotation.y = spin; paintSpots(spots); dish.set({ heat, frost, cool, t });
    let n = 0; const put = (p, s) => { if (n >= N) return; sc.setScalar(s); m4.compose(p, q, sc); dots.setMatrixAt(n++, m4); };
    if (waves > 0) for (let i = 0; i < 60; i++) { const u = ((i / 60) + t * 0.55) % 1; if (u > waves) continue; const p = along(inP, u); p.x += Math.sin(u * 60 + t * 9) * 0.04; p.y += Math.cos(u * 60 + t * 9) * 0.04; put(p, 1); }
    if (bk > 0) bounce.forEach((path, j) => { for (let i = 0; i < 55; i++) { const u = ((i / 55) + t * 0.32 + j * 0.31) % 1; if (u > bk) continue; put(along(path, u), 0.9); } });
    for (let i = n; i < N; i++) { sc.setScalar(0); m4.compose(V3(0, -50, 0), q, sc); dots.setMatrixAt(i, m4); } dots.count = N; dots.instanceMatrix.needsUpdate = true; return g; };
  g.pts = (w = 'all') => toWorld(g, w === 'mag' ? [V3(mx - 0.3, H * 0.62 - 0.25, 0), V3(mx + 0.3, H * 0.62 + 0.6, 0)]
    : w === 'cavity' ? [V3(cx - CW / 2, 0.15, -D / 2 + 0.2), V3(cx + CW / 2, 0.15, D / 2 - 0.2), V3(cx, 0.9, 0)]
    : [V3(-W / 2, 0, -D / 2), V3(W / 2, 0, D / 2), V3(-W / 2, H, D / 2), V3(W / 2, H, -D / 2)]);
  g.dish = dish; g.shell = shell; g.dims = { W, H, D, CW, cx }; g.set({}); return g;
}

// ---------------------------------------------------------------- water molecules
export function molecules({ rows = 3, cols = 4, gap = 0.95 } = {}) {
  const g = new THREE.Group(), O = mat({ color: '#E2483A', roughness: 0.3 }), Hm = mat({ color: '#F7F7FA', roughness: 0.3 }), list = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const m = new THREE.Group(); m.position.set((c - (cols - 1) / 2) * gap, (r - (rows - 1) / 2) * gap, (rnd(r * 9 + c) - 0.5) * 0.4); g.add(m);
    ball(0.22, O, 0, 0, 0, m); const a = 104.5 / 2 * Math.PI / 180; [-1, 1].forEach((s) => ball(0.13, Hm, Math.sin(a) * s * 0.27, -Math.cos(a) * 0.27, 0.05, m));
    m.userData.ph = rnd(r * 5 + c) * 0.5; list.push(m); }
  // the field arrow that flips
  const arrow = new THREE.Group(); g.add(arrow); arrow.position.set(0, (rows / 2 + 0.3) * gap, -0.3);
  const am = glow('#FFD45A', 1.6); box(2.0, 0.08, 0.08, am, 0, 0, 0, arrow); const head = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 16), am); head.rotation.z = -Math.PI / 2; head.position.x = 1.1; arrow.add(head);
  arrow.userData.noSolid = true; g.arrow = arrow;
  g.set = ({ k = 1, rate = 1.2, t = 0 } = {}) => { const s = Math.sin(t * rate * Math.PI * 2); const sg = Math.sign(s) || 1; list.forEach((m) => { m.rotation.z = (Math.PI / 2) * Math.tanh(3 * Math.sin((t * rate + m.userData.ph * 0.15) * Math.PI * 2)) * k; m.position.x += 0; });
    arrow.scale.x = sg; return g; };
  g.pts = () => toWorld(g, [V3(-(cols / 2) * gap, -(rows / 2) * gap, 0), V3((cols / 2) * gap, (rows / 2) * gap + 0.5, 0)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- giant lasagne cut open (heat creeping in)
export function sliceRig() {
  const g = new THREE.Group(), W = 3.0, H = 0.9, D = 1.6;
  const face = live(1024, 308), side = mat({ color: '#C8462E' });
  const top = canvasTex('slicetop', 512, 256, (c) => { c.fillStyle = '#F2C24A'; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 30; i++) { c.fillStyle = rnd(i) > 0.5 ? '#E8A83A' : '#C8462E'; c.beginPath(); c.ellipse(rnd(i * 3) * 512, rnd(i * 5) * 256, 20, 12, 0, 0, 7); c.fill(); } });
  const blk = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), [side, side, mat({ map: top }), side, mat({ map: face.t, roughness: 0.6 }), side]); blk.position.y = H / 2; blk.castShadow = blk.receiveShadow = true; g.add(blk); blk.name = 'lasagne block';
  // ruler bracket for "a centimetre or two" (on the cut face, left edge)
  const N = 160, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFD45A', toneMapped: false, transparent: true }), N); dots.userData.noSolid = true; g.add(dots);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1);
  let last = '';
  const paint = (band, creep) => { const key = Math.round(band * 40) + '/' + Math.round(creep * 40); if (key === last) return; last = key; const c = face.g, w = 1024, h = 308;
    // layers: pasta / sauce / cheese stripes
    const L = [['#F2D37A', 40], ['#C8462E', 36], ['#F4EBD0', 30], ['#F2D37A', 36], ['#B53A26', 40], ['#F4EBD0', 30], ['#F2D37A', 36], ['#C8462E', 60]]; let y = 0; L.forEach(([col, hh]) => { c.fillStyle = col; c.fillRect(0, y, w, hh); y += hh; });
    // cold core (blue tint, frost) and the hot band (orange-red glow) creeping inward
    const inset = (band * 0.1 + creep * 0.42) * h;   // px from each edge
    c.save(); c.globalAlpha = 0.62; c.fillStyle = '#7FC4FF'; c.beginPath(); c.roundRect(inset, inset, w - inset * 2, h - inset * 2, 30); c.fill(); c.restore();
    c.save(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const x = inset + 30 + rnd(i * 7) * (w - inset * 2 - 60), yy = inset + 20 + rnd(i * 3) * Math.max(10, h - inset * 2 - 40); if (h - inset * 2 < 60) break; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * 9, yy - Math.sin(a) * 9); c.lineTo(x + Math.cos(a) * 9, yy + Math.sin(a) * 9); c.stroke(); } } c.restore();
    if (band > 0) { c.save(); c.globalAlpha = 0.78 * Math.min(1, band * 1.5); c.fillStyle = '#FF5A24'; c.beginPath(); c.rect(0, 0, w, h); c.roundRect(inset, inset, w - inset * 2, h - inset * 2, 30); c.fill('evenodd'); c.restore(); }
    c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    face.t.needsUpdate = true; };
  g.set = ({ band = 0, creep = 0, waves = 0, t = 0 } = {}) => { paint(band, creep); let n = 0;
    if (waves > 0) for (let i = 0; i < N; i++) { const side = i % 2 ? 1 : -1, lane = Math.floor(i / 2) % 8, u = ((i / N) * 6 + t * 0.7) % 1, depth = 0.06 + band * 0.1 * 0;
      const yy = 0.12 + lane * (H - 0.2) / 7, xStart = side * (W / 2 + 1.0), xEnd = side * (W / 2 - 0.12 - depth);
      const p = V3(xStart + (xEnd - xStart) * u, yy + Math.sin(u * 20 + t * 8) * 0.03, D / 2 + 0.06); const fade = u > 0.85 ? (1 - u) / 0.15 : 1; sv.setScalar(waves * fade); m4.compose(p, q, sv); dots.setMatrixAt(n++, m4); }
    for (; n < N; n++) { sv.setScalar(0); m4.compose(V3(0, -50, 0), q, sv); dots.setMatrixAt(n, m4); } dots.instanceMatrix.needsUpdate = true; return g; };
  g.pts = () => toWorld(g, [V3(-W / 2, 0, D / 2), V3(W / 2, 0, D / 2), V3(-W / 2, H, D / 2), V3(W / 2, H, D / 2)]);
  g.dims = { W, H, D }; g.set({}); return g;
}

// ---------------------------------------------------------------- LCD sign
export function lcd(text = '', { w = 3.2, h = 0.9, col = '#FFD45A' } = {}) {
  const L = live(1024, 288), g = new THREE.Group();
  const p = plane(w, h, new THREE.MeshBasicMaterial({ map: L.t, toneMapped: false }), g); p.userData.noSolid = true;
  rbox(w + 0.14, h + 0.14, 0.08, mat({ color: '#2B2E3A' }), 0, 0, -0.06, g, 0.04);
  let last = null; g.set = (txt, sub = '') => { const k = txt + '|' + sub; if (k === last) return g; last = k; const c = L.g; c.fillStyle = '#0E1A12'; c.fillRect(0, 0, 1024, 288);
    c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 120px Inter'; c.fillText(txt, 512, sub ? 112 : 150); if (sub) { c.font = '800 56px Inter'; c.fillStyle = '#FFFFFF'; c.fillText(sub, 512, 226); } L.t.needsUpdate = true; return g; };
  g.pts = () => toWorld(g, [V3(-w / 2, -h / 2, 0), V3(w / 2, h / 2, 0)]); g.set(text); return g;
}

// ---------------------------------------------------------------- beach
export function beach(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#2F86E6', horizon: '#BFE8FF', ground: '#F4DDA8', r: 420 });
  const sun = sunlight(scene, E, { col: '#FFF1D6', i: 2.9, pos: [6, 12, 9], target: [0, 0, 0], box: 10, sky: '#CFE6FF', ground: '#F4DDA8', hemi: 1.35, env: 0.3 });
  clouds(scene, [[-80, 50, -260, 28], [60, 66, -300, 34]]);
  const sandT = canvasTex('sand', 512, 512, (c) => { c.fillStyle = '#F4DDA8'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 1200; i++) { c.fillStyle = rnd(i) > 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(200,160,100,0.35)'; c.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 512, 2, 2); } }, [60, 60]);
  const sand = plane(400, 400, mat({ map: sandT, roughness: 0.95 }), scene); sand.rotation.x = -Math.PI / 2; sand.name = 'sand';
  const sea = plane(400, 200, mat({ color: '#2FA3D8', roughness: 0.15, metalness: 0.1 }), scene); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.02, -104); sea.userData.noSolid = true;
  const foam = plane(400, 0.5, mat({ color: '#FFFFFF' }), scene); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.025, -4.2); foam.userData.noSolid = true;
  // umbrella, towel, ball, bucket
  const um = new THREE.Group(); um.position.set(-1.6, 0, -1.2); scene.add(um);
  cyl(0.03, 0.03, 2.3, mat({ color: '#F4EFE4' }), 0, 1.15, 0, um, 10);
  const canT = canvasTex('umb', 512, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#E2483A'; c.fillRect(i * 64, 0, 64, 64); } });
  const can = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.5, 16, 1, true), mat({ map: canT, side: THREE.DoubleSide })); can.position.y = 2.35; can.castShadow = true; um.add(can);
  const towelT = canvasTex('towel', 128, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#3C6FB6', '#F2C230', '#FFFFFF', '#E2483A'][i % 4]; c.fillRect(0, i * 32, 128, 32); } });
  const towel = plane(0.9, 1.8, mat({ map: towelT }), scene); towel.rotation.x = -Math.PI / 2; towel.position.set(0.1, 0.012, -0.4);
  const bb = new THREE.Group(); bb.position.set(1.4, 0.2, -0.9); scene.add(bb);
  const bbT = canvasTex('bball', 256, 128, (c) => { ['#E2483A', '#FFFFFF', '#3C6FB6', '#FFFFFF', '#F2C230', '#FFFFFF'].forEach((col, i) => { c.fillStyle = col; c.fillRect(i * 43, 0, 43, 128); }); });
  ball(0.2, mat({ map: bbT, roughness: 0.3 }), 0, 0, 0, bb);
  const bucket = new THREE.Group(); bucket.position.set(-0.9, 0, 0.3); scene.add(bucket); cyl(0.13, 0.1, 0.2, mat({ color: '#F2C230' }), 0, 0.1, 0, bucket);
  const sunBall = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFF3B0', toneMapped: false })); sunBall.position.set(40, 60, -200); sunBall.userData.noSolid = true; scene.add(sunBall);
  return { scene, sun };
}

// ---------------------------------------------------------------- playground: merry-go-round + sprinkler
export function playground(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#2F86E6', horizon: '#CFEFFF', ground: '#79C25A', r: 420 });
  const sun = sunlight(scene, E, { col: '#FFF1D6', i: 2.8, pos: [7, 12, 8], target: [0, 0, 0], box: 10, sky: '#CFE6FF', ground: '#79C25A', hemi: 1.3, env: 0.3 });
  clouds(scene, [[-70, 55, -250, 28], [80, 70, -300, 36]]);
  const grassT = canvasTex('pgrass', 512, 512, (c) => { c.fillStyle = '#6CC25A'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { c.fillStyle = rnd(i) > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(40,110,40,0.25)'; c.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 512, 2, 6); } }, [60, 60]);
  const grass = plane(400, 400, mat({ map: grassT, roughness: 0.95 }), scene); grass.rotation.x = -Math.PI / 2; grass.name = 'grass';
  [[-6, -7, 1.3], [5, -9, 1.6], [-10, -12, 1.4], [9, -6, 1.1], [0, -14, 1.7]].forEach(([x, z, s], i) => { const t = tree(s, i % 2 ? '#3E9A4A' : '#4E9A3C'); t.position.set(x, 0, z); scene.add(t); });
  // merry-go-round (r 1.25, deck y 0.22), spinning group
  const mgr = new THREE.Group(); scene.add(mgr);
  cyl(0.12, 0.18, 0.2, mat({ color: '#3A4660' }), 0, 0.1, 0, mgr, 16);
  const spin = new THREE.Group(); spin.position.y = 0.2; mgr.add(spin);
  const deckT = canvasTex('mgr', 512, 512, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#E2483A', '#F2C230', '#3C6FB6', '#2E8B57'][i % 4]; c.beginPath(); c.moveTo(256, 256); c.arc(256, 256, 256, i * Math.PI / 4, (i + 1) * Math.PI / 4); c.fill(); } });
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.06, 48), [mat({ color: '#B8463A' }), mat({ map: deckT, roughness: 0.6 }), mat({ color: '#B8463A' })]); deck.castShadow = deck.receiveShadow = true; deck.position.y = 0.03; spin.add(deck); deck.name = 'merry-go-round deck';
  const rail = mat({ color: '#F4EFE4', metalness: 0.3, roughness: 0.3 });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; const arm = new THREE.Group(); arm.rotation.y = a; spin.add(arm);
    cyl(0.025, 0.025, 0.75, rail, 1.0, 0.43, 0, arm, 8); const bar = cyl(0.025, 0.025, 0.95, rail, 0.55, 0.8, 0, arm, 8); bar.rotation.z = Math.PI / 2; cyl(0.025, 0.025, 0.6, rail, 0.1, 0.5, 0, arm, 8); }
  // sprinkler at x 2.4, sweeping arc of water towards -x
  const spr = new THREE.Group(); spr.position.set(2.5, 0, 0.3); scene.add(spr);
  rbox(0.4, 0.08, 0.16, mat({ color: '#F2C230' }), 0, 0.04, 0, spr, 0.02); const head = cyl(0.03, 0.03, 0.3, mat({ color: '#2E8B57' }), 0, 0.2, 0, spr, 10); head.rotation.z = 0.3;
  const N = 220, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: '#8FD3FF', emissive: '#4FA8E8', emissiveIntensity: 0.4, roughness: 0.1 }), N); drops.userData.noSolid = true; scene.add(drops);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1);
  const water = (t, on = 1) => { for (let i = 0; i < N; i++) { const u = ((i / N) * 7 + t * 1.2) % 1, lane = i % 11, sweep = Math.sin(t * 1.4) * 0.6 + (lane - 5) * 0.03;
      const v = 4.2, T = u * 0.95, dir = V3(-Math.cos(sweep), 0, Math.sin(sweep)); const p = V3(2.5, 0.32, 0.3).add(dir.multiplyScalar(v * 0.72 * T)); p.y += v * 0.72 * T - 4.9 * T * T;
      sv.setScalar(on && p.y > 0.02 ? 1 : 0); m4.compose(p, q, sv); drops.setMatrixAt(i, m4); } drops.instanceMatrix.needsUpdate = true; };
  water(0, 1);
  return { scene, sun, mgr, spin, spr, water, spinTo: (a) => (spin.rotation.y = a) };
}

// ---------------------------------------------------------------- 1940s radar lab (shot in sepia)
export function radarLab(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#5E6B5A');
  const sun = sunlight(scene, E, { col: '#FFE7C2', i: 2.0, pos: [3, 6, 5], target: [0, 1, 0], box: 6, sky: '#F2E6CF', ground: '#7A6A55', hemi: 1.3, env: 0.25 });
  const floor = plane(14, 14, mat({ color: '#8A7A64', roughness: 0.9 }), scene); floor.rotation.x = -Math.PI / 2; floor.name = 'floor';
  const wall = plane(14, 5, mat({ color: '#9DB29A', roughness: 0.9 }), scene); wall.position.set(0, 2.5, -1.6); wall.name = 'wall';
  box(14, 1.0, 0.05, mat({ color: '#6E8A6A' }), 0, 0.5, -1.57, scene);
  // radar cabinet with dials
  const dialT = canvasTex('dials', 512, 768, (c) => { c.fillStyle = '#4A5A48'; c.fillRect(0, 0, 512, 768); [[130, 140], [380, 140], [130, 340], [380, 340]].forEach(([x, y], i) => { c.fillStyle = '#F4EFE4'; c.beginPath(); c.arc(x, y, 80, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(-0.6 - i) * 60, y + Math.sin(-0.6 - i) * 60); c.stroke(); });
    c.fillStyle = '#1C2A1C'; c.beginPath(); c.arc(256, 560, 120, 0, 7); c.fill(); c.strokeStyle = '#7CFF9A'; c.lineWidth = 4; c.beginPath(); c.arc(256, 560, 90, 0, 7); c.stroke(); c.beginPath(); c.moveTo(256, 560); c.lineTo(330, 500); c.stroke();
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#D8343F' : '#F2C230'; c.beginPath(); c.arc(70 + i * 75, 720, 16, 0, 7); c.fill(); } });
  const cab = new THREE.Group(); cab.position.set(-1.7, 0, -1.2); scene.add(cab);
  box(1.3, 2.0, 0.6, mat({ color: '#4A5A48', roughness: 0.6 }), 0, 1.0, 0, cab).name = 'radar cabinet';
  const fp = plane(1.1, 1.65, mat({ map: dialT }), cab); fp.position.set(0, 1.05, 0.305);
  // bench with the glowing magnetron
  const bench = new THREE.Group(); bench.position.set(0.9, 0, -1.0); scene.add(bench);
  box(1.6, 0.06, 0.7, mat({ color: '#8A5A36' }), 0, 0.9, 0, bench).name = 'bench';
  [[-0.72, -0.28], [0.72, -0.28], [-0.72, 0.28], [0.72, 0.28]].forEach(([x, z]) => box(0.06, 0.88, 0.06, mat({ color: '#6B4A33' }), x, 0.44, z, bench));
  const mag = new THREE.Group(); mag.position.set(0.1, 0.93, 0); bench.add(mag);
  const steel = mat({ color: '#6E7A6A', roughness: 0.45, metalness: 0.3 });
  rbox(0.44, 0.34, 0.32, steel, 0, 0.17, 0, mag, 0.03);
  const port = cyl(0.1, 0.1, 0.02, glow('#FF8A2E', 3), 0, 0.18, 0.165, mag, 24); port.rotation.x = Math.PI / 2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 8, 24), mat({ color: '#D9844A', metalness: 0.6, roughness: 0.3 })); ring.position.set(0, 0.18, 0.17); mag.add(ring);
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.04, 0.16, 4), mat({ color: '#8A8F98', metalness: 0.5 })); horn.position.set(0, 0.42, 0); horn.rotation.y = Math.PI / 4; mag.add(horn);
  [-0.15, 0.15].forEach((x) => cyl(0.02, 0.02, 0.04, mat({ color: '#D8343F' }), x, 0.3, 0.165, mag, 10).rotation.x = Math.PI / 2);
  const core = port; const gl = new THREE.PointLight('#FF9A4A', 3, 2.5, 1.6); gl.position.set(0, 0.2, 0.4); mag.add(gl);
  // radar dish on a stand behind
  const dish = new THREE.Group(); dish.position.set(2.6, 0, -1.2); scene.add(dish); cyl(0.04, 0.06, 1.8, mat({ color: '#6E7681' }), 0, 0.9, 0, dish, 10);
  const pd = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 12, 0, Math.PI * 2, 0, 0.9), mat({ color: '#C9CED6', side: THREE.DoubleSide, metalness: 0.3 })); pd.rotation.x = -1.2; pd.position.y = 2.0; pd.castShadow = true; dish.add(pd);
  return { scene, sun, mag, core, bench, magPts: () => toWorld(mag, [V3(-0.22, 0, -0.16), V3(0.22, 0.5, 0.16)]) };
}
