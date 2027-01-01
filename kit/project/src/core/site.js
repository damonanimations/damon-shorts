// Construction-site kit for Tall Tale 3D: a self-climbing tower crane, a rising concrete building, a rooftop
// derrick, a construction hoist, a two-storey house and a city skyline. Soft toy shapes, saturated colours.
//   crane()  -> group with .set({ n, climb, slew, trolley, hookY, tilt }) and .parts
//   building() -> group with .set(floors, glazed, roof)
//   derrick() -> group with .set({ boom, cable, apart })
//   hoist(height) -> group with .set(y, gate)
import * as THREE from 'three';
import { T, mat, canvasTex, tree, hills, clouds, sky, sunlight } from './world.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
const mesh = (geo, m, parent) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; if (parent) parent.add(o); return o; };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m, parent); b.position.set(x, y, z); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const c = mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m, parent); c.position.set(x, y, z); return c; };

// ---------- geometry helpers: rods merged into one mesh ----------
function rodGeo(a, b, t) {
  const d = b.clone().sub(a), L = d.length(); const g = new THREE.BoxGeometry(t, L, t);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V(1, 1, 1))); return g.toNonIndexed();
}
function boxGeo(w, h, d, x, y, z) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g.toNonIndexed(); }
function merge(list) {
  const out = new THREE.BufferGeometry(); ['position', 'normal', 'uv'].forEach((k) => {
    const n = list.reduce((s, g) => s + g.attributes[k].array.length, 0), arr = new Float32Array(n); let o = 0;
    list.forEach((g) => { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; });
    out.setAttribute(k, new THREE.BufferAttribute(arr, g0(list, k)));
  }); return out;
}
const g0 = (list, k) => list[0].attributes[k].itemSize;
/** a square lattice tower piece w wide, h tall (base at y 0). open: faces to leave without braces ('+x' etc.) */
function latticeGeo(w, h, { post = 0.2, brace = 0.09, bays = 2, open = [], rings = true } = {}) {
  const s = w / 2 - post / 2, P = [];
  [[-s, -s], [s, -s], [s, s], [-s, s]].forEach(([x, z]) => P.push(boxGeo(post, h, post, x, h / 2, z)));
  const faces = { '-z': [V(-s, 0, -s), V(s, 0, -s)], '+x': [V(s, 0, -s), V(s, 0, s)], '+z': [V(s, 0, s), V(-s, 0, s)], '-x': [V(-s, 0, s), V(-s, 0, -s)] };
  Object.entries(faces).forEach(([k, [a, b]]) => {
    if (open.includes(k)) return;
    const bh = h / bays;
    for (let i = 0; i <= bays; i++) { if (!rings && i > 0 && i < bays) continue; const y = Math.min(h - brace / 2, Math.max(brace / 2, i * bh)); P.push(rodGeo(a.clone().setY(y), b.clone().setY(y), brace)); }
    for (let i = 0; i < bays; i++) { const y0 = i * bh, y1 = (i + 1) * bh; const [p, q] = i % 2 ? [a, b] : [b, a]; P.push(rodGeo(p.clone().setY(y0), q.clone().setY(y1), brace)); }
  });
  return merge(P);
}
/** a triangular jib truss along -x from x=0 to x=-len (bottom chords at y 0, z ±hw; top chord at y ht) */
function jibGeo(len, { hw = 0.6, ht = 1.2, step = 2, t = 0.14, dir = -1 } = {}) {
  const P = [], X = (x) => dir * x;
  P.push(rodGeo(V(0, 0, -hw), V(X(len), 0, -hw), t), rodGeo(V(0, 0, hw), V(X(len), 0, hw), t), rodGeo(V(0, ht, 0), V(X(len - 0.6), ht * 0.6, 0), t));
  for (let x = 0; x < len - 0.1; x += step) {
    const x1 = Math.min(len, x + step), yt = (xx) => ht - (ht * 0.4) * (xx / len);
    P.push(rodGeo(V(X(x), 0, -hw), V(X(x), 0, hw), t * 0.7));
    [-hw, hw].forEach((z) => { P.push(rodGeo(V(X(x), 0, z), V(X(x + step / 2), yt(x + step / 2), 0), t * 0.7), rodGeo(V(X(x + step / 2), yt(x + step / 2), 0), V(X(x1), 0, z), t * 0.7)); });
  }
  return merge(P);
}

// ---------- palette ----------
export const COL = { crane: '#F2C230', frame: '#E8734A', steel: '#3A3F4A', concrete: '#D9D4CC', column: '#BDB6AA', red: '#D8343F', glass: '#7FB3D8', chrome: '#DCE3EA' };
const M = {
  crane: () => mat({ color: COL.crane, roughness: 0.55 }), frame: mat({ color: COL.frame, roughness: 0.55 }), steel: mat({ color: COL.steel, roughness: 0.5, metalness: 0.3 }),
  chrome: mat({ color: COL.chrome, roughness: 0.2, metalness: 0.8 }), weight: mat({ color: '#A9A49A', roughness: 0.9 }), grate: mat({ color: '#6A6F78', roughness: 0.7 }),
  red: mat({ color: COL.red, roughness: 0.5 }), cable: new THREE.MeshStandardMaterial({ color: '#2A2A30', roughness: 0.6 }),
};

export const SEC = 6, MW = 2.0, SLEEVE = 8, SW = 2.8;
const SEC_GEO = latticeGeo(MW, SEC, { bays: 2 });

/** a loose mast section (base at y 0), own material so it can glow */
export function mastSection() { const m = M.crane(); const s = mesh(SEC_GEO, m); s.mat = m; return s; }

/** the hook block with a hook (top at y 0) */
function hookBlock() {
  const g = new THREE.Group();
  box(0.7, 0.8, 0.45, M.red, 0, -0.45, 0, g); [-0.2, 0.2].forEach((x) => { const w = cyl(0.22, 0.22, 0.5, M.steel, x, -0.3, 0, g, 14); w.rotation.x = Math.PI / 2; });
  const hk = mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16, Math.PI * 1.4), M.steel, g); hk.position.set(0, -1.12, 0); hk.rotation.z = -0.3;
  cyl(0.06, 0.06, 0.3, M.steel, 0, -0.9, 0, g, 8); return g;
}

/** the tower crane. Base at origin, jib over -x (slew 0). */
export function crane({ maxN = 10, jibLen = 20, cjLen = 7 } = {}) {
  const g = new THREE.Group();
  box(4.2, 0.6, 4.2, mat({ color: '#B8B2A6', roughness: 0.95 }), 0, 0.3, 0, g);
  const secs = []; for (let i = 0; i < maxN; i++) { const s = mastSection(); s.position.y = 0.6 + i * SEC; g.add(s); secs.push(s); }
  // ties to the building (every 2nd section)
  const ties = []; for (let i = 1; i < maxN; i += 2) { const t = new THREE.Group(); [-0.7, 0.7].forEach((z) => t.add(mesh(rodGeo(V(-0.9, 0, z), V(-2.7, 0, z * 1.6), 0.16), M.steel))); t.position.y = 0.6 + i * SEC + 3; g.add(t); ties.push(t); }
  // climbing frame (sleeve): open on +x so a new section can slide in
  const sleeve = new THREE.Group(); g.add(sleeve);
  mesh(latticeGeo(SW, SLEEVE, { post: 0.26, brace: 0.12, bays: 4, open: ['+x', '+z'] }), M.frame, sleeve);
  { const s = SW / 2 - 0.13; [0.15, SLEEVE - 0.15].forEach((y) => sleeve.add(mesh(rodGeo(V(s, y, -s), V(s, y, s), 0.12), M.frame))); sleeve.add(mesh(rodGeo(V(-s, SLEEVE - 0.15, s), V(s, SLEEVE - 0.15, s), 0.12), M.frame)); }
  // walkway on the +z face, level with the gap's floor (sleeve y 1.0)
  const walkY = 0.92;
  const WZ = SW / 2 + 0.95;   // walkway centre z (outside the rams)
  box(SW + 1.4, 0.12, 0.9, M.grate, 0.3, walkY, WZ, sleeve);
  [-SW / 2 - 0.4, SW / 2 + 1.0].forEach((x) => { box(0.07, 1.1, 0.07, M.frame, x, walkY + 0.55, WZ + 0.42, sleeve); box(0.12, 0.12, 0.7, M.frame, x, walkY - 0.06, WZ - 0.6, sleeve); });
  box(SW + 1.4, 0.07, 0.07, M.frame, 0.3, walkY + 1.1, WZ + 0.42, sleeve); box(SW + 1.4, 0.05, 0.05, M.frame, 0.3, walkY + 0.6, WZ + 0.42, sleeve);
  // the rail that sticks out on +x for the new section
  [-0.75, 0.75].forEach((z) => box(4.4, 0.18, 0.18, M.steel, SW / 2 + 2.2, 0.91, z, sleeve));
  box(0.2, 1.4, 0.2, M.frame, SW / 2 + 4.3, 0.3, 0, sleeve).visible = false;
  // two hydraulic rams on the +z face (barrel on the sleeve, rod down to the mast)
  const rams = []; [-1, 1].forEach((sx) => {
    const barrel = cyl(0.2, 0.2, 4.6, mat({ color: '#2E5A9A', roughness: 0.35, metalness: 0.4 }), sx * 0.85, 0, 1.62, g, 16);
    const rod = cyl(0.09, 0.09, 1, M.chrome, sx * 0.85, 0, 1.62, g, 12);
    const foot = box(0.3, 0.18, 0.72, M.crane(), sx * 0.85, 0, 1.34, g);
    rams.push({ barrel, rod, foot });
  });
  // slewing unit on top of the sleeve
  const top = new THREE.Group(); g.add(top);
  cyl(1.5, 1.5, 0.5, M.steel, 0, 0.25, 0, top, 24);
  const slew = new THREE.Group(); slew.position.y = 0.5; top.add(slew);
  const yel = M.crane();
  box(3.0, 0.5, 2.4, yel, 0, 0.25, 0, slew);
  // operator cab (+z side), windows
  const cabTex = canvasTex('cabwin', 256, 256, (c) => { c.fillStyle = COL.crane; c.fillRect(0, 0, 256, 256); const gr = c.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#BFE4F7'); gr.addColorStop(1, '#3F6E9A'); c.fillStyle = gr; c.fillRect(20, 20, 216, 150); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(40, 170); c.lineTo(120, 20); c.lineTo(160, 20); c.lineTo(80, 170); c.fill(); });
  const cm = mat({ map: cabTex });
  box(1.6, 1.8, 1.6, [cm, cm, yel, yel, cm, cm], -0.9, 1.4, 1.5, slew);
  // tower head (apex)
  mesh(latticeGeo(1.5, 6.5, { post: 0.18, brace: 0.08, bays: 3 }), yel, slew).position.set(0, 0.5, 0);
  // jib (-x) and counter-jib (+x)
  const jib = mesh(jibGeo(jibLen), yel, slew); jib.position.set(-0.8, 0.5, 0);
  const cj = new THREE.Group(); slew.add(cj); cj.position.set(0.8, 0.5, 0);
  mesh(jibGeo(cjLen, { dir: 1, ht: 0.8 }), yel, cj);
  box(cjLen, 0.12, 1.3, M.grate, cjLen / 2, 0.1, 0, cj);
  const weights = []; for (let i = 0; i < 4; i++) weights.push(box(0.55, 1.8, 1.6, M.weight, cjLen - 2.4 + i * 0.6, -0.6, 0, cj));
  // pendant lines from the apex
  const apex = V(0, 7.0, 0);
  const pend = mesh(rodGeo(apex, V(-0.8 - jibLen * 0.65, 0.5 + 1.2 - 0.4 * 0.65 * 1.2, 0), 0.06), M.cable); slew.add(pend);
  slew.add(mesh(rodGeo(apex, V(0.8 + cjLen - 0.6, 0.5 + 0.8, 0), 0.06), M.cable));
  // trolley + hoist cable + hook
  const trolley = box(1.0, 0.3, 1.5, M.steel, -6, 0.3, 0, slew);
  const cable = cyl(0.03, 0.03, 1, M.cable, 0, 0, 0, slew, 6);
  const hook = hookBlock(); slew.add(hook);
  const st = { n: 4, climb: 0, slew: 0, trolley: 6, hookY: null, tilt: 0 };
  g.set = (o = {}) => {
    Object.assign(st, o);
    const n = st.n, mastTop = 0.6 + n * SEC;
    secs.forEach((s, i) => (s.visible = i < n)); ties.forEach((t, i) => (t.visible = t.position.y < mastTop - SEC - 1 && st.ties !== false));
    const sb = mastTop - (SLEEVE - 1) + st.climb; sleeve.position.y = sb;
    rams.forEach(({ barrel, rod, foot }) => {
      const footY = mastTop - SEC + 0.6, bBot = sb + 2.2; barrel.position.y = bBot + 2.3;
      const L = Math.max(0.05, bBot - footY); rod.scale.y = L; rod.position.y = footY + L / 2; foot.position.y = footY;
    });
    top.position.y = sb + SLEEVE; top.rotation.z = st.tilt;
    slew.rotation.y = st.slew;
    trolley.position.x = -0.8 - st.trolley;
    const hy = st.hookY == null ? -6 : st.hookY - top.position.y - 0.5;   // hookY in world (crane-local) height
    const ty = 0.15; hook.position.set(trolley.position.x, hy, 0);
    cable.scale.y = Math.max(0.05, ty - hy); cable.position.set(trolley.position.x, (ty + hy) / 2, 0);
    return g;
  };
  g.parts = { secs, sleeve, top, slew, jib, cj, weights, trolley, hook, rams, ties, cab: null };
  g.jibOn = (on) => { [jib, pend, trolley, cable, hook].forEach((o) => (o.visible = on)); };
  g.st = st; g.mastTop = () => 0.6 + st.n * SEC; g.set({});
  return g;
}

// ---------- the building ----------
const winTex = () => canvasTex('curtain', 256, 256, (c) => {
  const gr = c.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#A8D4EE'); gr.addColorStop(0.5, '#5E95C4'); gr.addColorStop(1, '#3B6A99'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
  c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.moveTo(20, 256); c.lineTo(110, 0); c.lineTo(150, 0); c.lineTo(60, 256); c.fill();
  c.fillStyle = '#E8ECEF'; for (let x = 0; x <= 256; x += 64) c.fillRect(x - 4, 0, 8, 256); c.fillRect(0, 0, 256, 10);
});
/** a concrete-frame building, x from x0 to x1, z ±d/2, floors 3.2 m. set(floors, glazed, roof) */
export const FH = 3.2;
export function building({ x0 = -15, x1 = -2.6, d = 12, max = 12 } = {}) {
  const g = new THREE.Group(), w = x1 - x0, cx = (x0 + x1) / 2;
  const slabM = mat({ color: COL.concrete, roughness: 0.9 }), colM = mat({ color: COL.column, roughness: 0.9 });
  const glass = mat({ map: winTex(), roughness: 0.25, metalness: 0.1 });
  box(w + 1, 0.4, d + 1, slabM, cx, 0.2, 0, g);
  const floors = [];
  for (let k = 0; k < max; k++) {
    const f = new THREE.Group(); f.position.y = k * FH; g.add(f);
    const cols = new THREE.Group(); f.add(cols);
    for (let i = 0; i <= 4; i++) for (const z of [-d / 2 + 0.4, 0, d / 2 - 0.4]) box(0.45, FH - 0.3, 0.45, colM, x0 + 0.4 + i * (w - 0.8) / 4, (FH - 0.3) / 2 + 0.3, z, cols);
    const slab = box(w, 0.32, d, slabM, cx, FH + 0.16, 0, f);
    const gl = new THREE.Group(); f.add(gl);
    const mk = (W, D, x, z) => { const m = box(W, FH - 0.3, D, glass, x, 0.3 + (FH - 0.3) / 2, z, gl); m.material = glass.clone(); m.material.map = glass.map.clone(); m.material.map.repeat.set(Math.max(W, D) / 2.2, 1); m.material.map.needsUpdate = true; };
    mk(w - 0.3, 0.12, cx, d / 2 - 0.25); mk(w - 0.3, 0.12, cx, -d / 2 + 0.25); mk(0.12, d - 0.3, x0 + 0.25, 0); mk(0.12, d - 0.3, x1 - 0.25, 0);
    floors.push({ f, cols, slab, gl });
  }
  // roof parapet + plant box
  const roof = new THREE.Group(); g.add(roof);
  [[w, 0.6, 0.25, cx, d / 2 - 0.12], [w, 0.6, 0.25, cx, -d / 2 + 0.12]].forEach(([W, H, D, x, z]) => box(W, H, D, slabM, x, H / 2, z, roof));
  [[0.25, 0.6, d, x0 + 0.12], [0.25, 0.6, d, x1 - 0.12]].forEach(([W, H, D, x]) => box(W, H, D, slabM, x, H / 2, 0, roof));
  box(2.4, 1.4, 2.0, mat({ color: '#9AA3AD' }), x0 + 2.4, 0.7, -3.2, roof);
  g.set = (n, glazed = n - 2, showRoof = false, grow = 1) => {
    floors.forEach((F, k) => { F.f.visible = k < n; F.gl.visible = k < glazed; F.f.scale.y = k === n - 1 ? Math.max(0.01, grow) : 1; });
    roof.visible = showRoof; roof.position.y = n * FH + 0.32; return g;
  };
  g.top = (n) => n * FH + 0.32; g.box = { x0, x1, d, cx };
  return g;
}

// ---------- the little rooftop crane (derrick) ----------
export function derrick() {
  const g = new THREE.Group(), red = M.red, parts = [];
  const base = box(1.6, 0.4, 1.6, M.steel, 0, 0.2, 0, g); parts.push(base);
  const mast = mesh(latticeGeo(0.8, 3.6, { post: 0.12, brace: 0.06, bays: 3 }), red, g); mast.position.y = 0.4; parts.push(mast);
  const pivot = new THREE.Group(); pivot.position.set(0, 4.0, 0); g.add(pivot);
  const boom = mesh(jibGeo(8, { hw: 0.3, ht: 0.55, step: 1.2, t: 0.09, dir: 1 }), red, pivot); parts.push(boom);
  const winch = box(0.7, 0.6, 0.7, mat({ color: '#2E5A9A' }), -0.9, 0.7, 0, g); parts.push(winch);
  const cable = cyl(0.025, 0.025, 1, M.cable, 0, 0, 0, g, 6); const hook = hookBlock(); hook.scale.setScalar(0.6); g.add(hook);
  const st = { boom: 1.0, cable: 3, apart: 0, show: 1 };
  g.set = (o = {}) => {
    Object.assign(st, o); pivot.rotation.z = st.boom;
    const tip = V(Math.cos(st.boom) * 8, 4.0 + Math.sin(st.boom) * 8, 0);
    hook.position.set(tip.x, tip.y - st.cable, 0); cable.scale.y = st.cable; cable.position.set(tip.x, tip.y - st.cable / 2, 0);
    // build-up: parts pop in by st.show (0..1 over base, mast, boom, winch)
    parts.forEach((p, i) => { const a = Math.min(1, Math.max(0, st.show * 4 - i)); p.visible = a > 0.01; p.scale.setScalar(Math.max(0.01, a)); });
    cable.visible = hook.visible = st.show >= 1 && st.apart < 0.5;
    return g;
  };
  g.tip = () => V(Math.cos(st.boom) * 8, 4.0 + Math.sin(st.boom) * 8, 0);
  g.parts = { base, mast, pivot, boom, winch, hook };
  g.set({}); return g;
}
/** a small pile of red crane bits (the derrick in pieces) */
export function derrickPieces() {
  const g = new THREE.Group();
  const a = mesh(latticeGeo(0.6, 1.6, { post: 0.1, brace: 0.05, bays: 2 }), M.red, g); a.rotation.z = Math.PI / 2; a.position.set(0.8, 0.32, 0.2);
  const b = mesh(latticeGeo(0.6, 1.4, { post: 0.1, brace: 0.05, bays: 2 }), M.red, g); b.position.set(-0.4, 0, -0.2);
  box(0.5, 0.45, 0.5, mat({ color: '#2E5A9A' }), -0.2, 0.22, 0.45, g);
  const h = hookBlock(); h.scale.setScalar(0.5); h.position.set(0.3, 0.75, 0.5); g.add(h);
  return g;
}

// ---------- construction hoist (the builders' elevator) ----------
export function hoist(height) {
  const g = new THREE.Group();
  mesh(latticeGeo(0.8, height + 2.5, { post: 0.12, brace: 0.06, bays: Math.round(height / 1.6) }), mat({ color: '#9AA3AD' }), g);
  const meshTex = canvasTex('wiremesh', 128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.strokeStyle = '#E8E2D6'; c.lineWidth = 6; for (let i = 0; i <= 128; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); } });
  const cage = new THREE.Group(); g.add(cage);
  const cw = 2.0, ch = 2.5, cd = 1.9, ox = 1.45;
  const meshM = new THREE.MeshStandardMaterial({ map: meshTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.6 });
  meshM.map.repeat.set(3, 3);
  const fr = mat({ color: '#2E8A5B', roughness: 0.5 });
  box(cw, 0.14, cd, M.grate, ox, 0.07, 0, cage); box(cw, 0.14, cd, fr, ox, ch, 0, cage);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => box(0.1, ch, 0.1, fr, ox + sx * (cw / 2 - 0.05), ch / 2, sz * (cd / 2 - 0.05), cage));
  const side = (W, H, x, z, ry) => { const p = mesh(new THREE.PlaneGeometry(W, H), meshM, cage); p.position.set(x, H / 2 + 0.1, z); p.rotation.y = ry; return p; };
  side(cw, ch - 0.1, ox, -cd / 2, 0); side(cd, ch - 0.1, ox + cw / 2, 0, Math.PI / 2); side(cd, ch - 0.1, ox - cw / 2, 0, Math.PI / 2);
  const gate = new THREE.Group(); cage.add(gate); const gp = mesh(new THREE.PlaneGeometry(cw - 0.2, ch - 0.2), meshM, gate); gp.position.set(ox, (ch - 0.2) / 2 + 0.1, cd / 2);
  box(cw - 0.2, 0.08, 0.08, fr, ox, ch - 0.12, cd / 2, gate); box(cw - 0.2, 0.08, 0.08, fr, ox, 0.18, cd / 2, gate);
  const roofSign = box(cw, 0.4, 0.06, mat({ color: '#F2C230' }), ox, ch + 0.3, cd / 2, cage);
  g.cage = cage; g.ox = ox; g.cw = cw; g.cd = cd;
  g.set = (y, gateUp = 0) => { cage.position.y = y; gate.position.y = gateUp * (ch - 0.3); return g; };
  return g;
}

// ---------- a two-storey house (6 m tall to the ridge) ----------
export function twoStorey({ wall = '#F2C9D6', roof = '#3E5FA8', trim = '#FFFFFF', door = '#D8343F' } = {}) {
  const g = new THREE.Group(), W = 5.6, D = 4.6, H = 4.4;
  const wm = mat({ map: T.siding(wall, [3, 3]) }); box(W, H, D, wm, 0, H / 2, 0, g);
  const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.35, 0); sh.lineTo(0, 1.6); sh.lineTo(W / 2 + 0.35, 0); sh.lineTo(-W / 2 - 0.35, 0);
  const rf = mesh(new THREE.ExtrudeGeometry(sh, { depth: D + 0.4, bevelEnabled: false }), mat({ color: roof, map: T.planks(roof, [2, 2]) }), g); rf.position.set(0, H, -D / 2 - 0.2);
  const win = canvasTex('h2win', 128, 160, (c) => { c.fillStyle = trim; c.fillRect(0, 0, 128, 160); const gr = c.createLinearGradient(0, 0, 128, 160); gr.addColorStop(0, '#9CC7E4'); gr.addColorStop(1, '#3F6E9A'); c.fillStyle = gr; c.fillRect(12, 12, 104, 136); c.fillStyle = trim; c.fillRect(60, 12, 8, 136); c.fillRect(12, 76, 104, 8); });
  [[-1.6, 3.2], [1.6, 3.2], [1.6, 1.2]].forEach(([x, y]) => { const w = mesh(new THREE.PlaneGeometry(0.95, 1.2), mat({ map: win }), g); w.position.set(x, y, D / 2 + 0.01); });
  const dt = mesh(new THREE.PlaneGeometry(1.0, 2.0), mat({ color: door }), g); dt.position.set(-1.4, 1.0, D / 2 + 0.01);
  box(W + 0.1, 0.12, 0.12, mat({ color: trim }), 0, 2.2, D / 2 + 0.03, g);
  return g;
}

// ---------- the whole site ----------
function skylineTex(col, seed) {
  return canvasTex('sky' + col + seed, 128, 256, (c) => { c.fillStyle = col; c.fillRect(0, 0, 128, 256); for (let y = 10; y < 256; y += 22) for (let x = 10; x < 128; x += 24) { c.fillStyle = rnd(x * 7 + y * 3 + seed) > 0.3 ? '#A9CDE6' : '#6E93B5'; c.fillRect(x, y, 14, 14); } });
}
export function site(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#3D8EE0', horizon: '#CBEAF8', r: 420 });
  const sun = sunlight(scene, E, { pos: [30, 70, 40], target: [-4, 0, 0], box: 40 });
  Object.assign(sun.key.shadow.camera, { near: 1, far: 220 }); sun.key.shadow.camera.updateProjectionMatrix(); sun.key.shadow.bias = -0.0008;
  clouds(scene, [[-60, 70, -200, 30], [30, 85, -220, 40], [110, 60, -180, 26], [-130, 65, -170, 28], [60, 110, -150, 22]]);
  hills(scene, { z: -220, list: [[-120, -230, 90, 30], [20, -240, 120, 40], [150, -225, 90, 28]] });
  const ground = mesh(new THREE.PlaneGeometry(600, 600), mat({ map: T.grass('#79C25A', [120, 120]) })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
  const dirt = mesh(new THREE.PlaneGeometry(44, 34), mat({ map: T.dirt('#C98A52', [5, 4], false) })); dirt.rotation.x = -Math.PI / 2; dirt.position.set(-2, 0.0, 2); scene.add(dirt);
  // road in front
  const road = mesh(new THREE.PlaneGeometry(300, 10), mat({ color: '#4A4E57', roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 26); scene.add(road);
  for (let x = -140; x < 140; x += 6) { const l = mesh(new THREE.PlaneGeometry(3, 0.25), mat({ color: '#F2E6CF' })); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.02, 26); scene.add(l); }
  const pave = mesh(new THREE.PlaneGeometry(300, 3), mat({ color: '#CFC8BC' })); pave.rotation.x = -Math.PI / 2; pave.position.set(0, 0.015, 20); scene.add(pave);
  // skyline far behind
  const sk = new THREE.Group(); scene.add(sk);
  [[-90, -120, 14, 46, '#8FA6C4'], [-62, -140, 18, 70, '#A3B4CC'], [-30, -130, 12, 38, '#9DB0C8'], [30, -135, 16, 58, '#8FA6C4'], [58, -120, 12, 34, '#A9B9CF'], [85, -140, 20, 80, '#97ABC6'], [120, -125, 14, 44, '#A3B4CC'], [-125, -130, 16, 52, '#97ABC6'], [5, -160, 14, 64, '#A9B9CF']].forEach(([x, z, w, h, c], i) => {
    const b = box(w, h, w, mat({ map: skylineTex(c, i) }), x, h / 2, z, sk); b.material.map.repeat.set(w / 10, h / 20); b.castShadow = false;
  });
  // trees and cones around the site
  [[26, 2], [-24, 16], [-28, 6], [26, -12], [-30, -14], [12, -18], [-36, -2]].forEach(([x, z], i) => { const t = tree(1.4 + rnd(i) * 0.5); t.position.set(x, 0, z); scene.add(t); });
  const cone = () => { const c = new THREE.Group(); cyl(0.04, 0.28, 0.7, mat({ color: '#F28C28' }), 0, 0.35, 0, c, 12); cyl(0.17, 0.2, 0.12, mat({ color: '#FFFFFF' }), 0, 0.4, 0, c, 12); box(0.6, 0.06, 0.6, mat({ color: '#F28C28' }), 0, 0.03, 0, c); return c; };
  [[4, 14], [7, 15], [-4, 15], [-16, 13]].forEach(([x, z]) => { const c = cone(); c.position.set(x, 0, z); scene.add(c); });
  // a pile of spare sections and pallets
  return { scene, sun };
}
