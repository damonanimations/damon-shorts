// QA gate for Tall Tale 3D shots (Damon Animations kit, 28 Nov 2026).
// Every shot calls qa(...) right after it renders. When QA is armed (window.QA(t) from tools/capture.mjs qa), each call checks
// the frame it just drew and records failures:
//   - a character (any visible Toon cut-out in the scene, found automatically) partly outside the frame
//   - a face (top ~30% of the drawn character) or a key detail under the caption band (x 180-900, y 700-862)
//   - a key detail partly outside the frame, or with something solid in front of any of its points (raycast)
//   - a character intersecting a solid mesh in 3D (opaque pixels inside any mesh's box), feet below or above its ground,
//     or two characters overlapping in depth
//   - (11 Dec 2026, after the plane-door misses) a character's head or upper body HIDDEN by something at almost the same depth:
//     the cut-out has gone into a wall, window, seat, car or stairs. Thin planes (walls) and decals (windows) count, noSolid or not.
//     Parts below toon.qaBuryY are skipped (buried in rice/water on purpose). Never silence this by marking props noSolid: move the character.
//   - a character's drawing touching its canvas edge (lean/arm/prop too big): that part is silently missing on screen
//   - continuity: a character in the same set may not jump > 0.5 m between samples or > 0.25 m across a cut (toon.qaMoveOK to allow)
//   - grips: [{ toon, hand: 'R'|'L', target: V3, tol: px }] - the hand must actually reach what it holds/pulls (lever, nozzle...)
// Usage in shots.js:
//   import { QA, qa, fitCam, markToon } from './core/qa.js';
//   markToon(toon, { ground: 0.15 })          // once per cut-out (ground = the height its feet stand on)
//   qa(id, scene, cam, { details: [{ name, pts: [V3...], obj, optional }], ignore: [mesh...] })
//     dressing: true (background props): may be cropped by the edge but never to a sliver (< half visible)
//     optional details (set props seen in passing): fully out of frame is fine; if any part is in frame, all of it must be, and not under the captions
//   fitCam({ pts, dir, fov, up, box }) -> { pos, at }   frames the points inside a safe box (pixels) below the captions
import * as THREE from 'three';

export const QA = { armed: false, fails: [], t: 0, last: new Map(), CAP: { x0: 180, x1: 900, y0: 700, y1: 862 }, W: 1080, H: 1920 };
const ray = new THREE.Raycaster(), tmp = new THREE.Vector3(), inv = new THREE.Matrix4();

export function markToon(toon, { ground = 0, airborne = false } = {}) { toon.mesh.userData.toon = toon; toon.qaGround = ground; toon.qaAir = airborne; return toon; }

const visibleChain = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const toPx = (p, cam) => { tmp.copy(p).project(cam); return { x: (tmp.x + 1) / 2 * QA.W, y: (1 - tmp.y) / 2 * QA.H, z: tmp.z, behind: tmp.z > 1 || tmp.z < -1 }; };

// opaque sample points of a toon's current drawing (canvas px), cached per drawing
function toonSamples(toon) {
  if (toon._qaKey === toon.key) return toon._qaS;
  const c = toon.canvas, g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data, st = Math.max(4, Math.round(w / 64));
  const pts = []; let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y += st) for (let x = 0; x < w; x += st) if (d[(y * w + x) * 4 + 3] > 140) { pts.push([x / w, y / h]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  toon._qaKey = toon.key; toon._qaS = { pts, bb: [x0 / w, y0 / h, x1 / w, y1 / h] }; return toon._qaS;
}
// canvas (u, v) of a toon -> world point
function toonWorld(toon, u, v, out = new THREE.Vector3()) {
  const H = toon.H, Wd = H / 2; out.set((u - 0.5) * Wd, H * (1 - v) - H * (24 / 1024), 0); toon.mesh.updateWorldMatrix(true, false); return out.applyMatrix4(toon.mesh.matrixWorld);
}
const alphaAt = (toon, uv) => { const c = toon.canvas, x = Math.min(c.width - 1, Math.max(0, Math.round(uv.x * c.width))), y = Math.min(c.height - 1, Math.max(0, Math.round((1 - uv.y) * c.height))); return c.getContext('2d').getImageData(x, y, 1, 1).data[3]; };

function solids(scene, ignore) {
  const out = []; scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.toon || o.userData.noSolid) return;
    for (let p = o; p; p = p.parent) if (p.userData && p.userData.noSolid) return;
    if (ignore && ignore.has(o)) return; const m = o.material; if (Array.isArray(m) ? false : (m.transparent && !m.depthWrite) || m.blending === THREE.AdditiveBlending) return;
    if (m.side === THREE.BackSide) return; if (!visibleChain(o)) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.getSize(new THREE.Vector3()).length() > 80) return; out.push(o); });
  return out;
}

/** occluded? cast from the camera to p; true if a solid (or an opaque toon pixel) sits in front */
function blocked(scene, cam, p, own, ignore) {
  const dir = p.clone().sub(cam.position), dist = dir.length(); ray.set(cam.position, dir.normalize()); ray.camera = cam; ray.near = 0.05; ray.far = dist - 0.06;
  const hits = ray.intersectObject(scene, true);
  for (const h of hits) { const o = h.object; if (!o.isMesh || !visibleChain(o)) continue; if (own && own.has(o)) continue; if (ignore && ignore.has(o)) continue;
    let skip = false; for (let q = o; q; q = q.parent) if (q.userData && (q.userData.noSolid || q.userData.noOcclude)) skip = true; if (skip) continue;
    const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < 0.6)) continue;
    if (o.userData.toon) { if (h.uv && alphaAt(o.userData.toon, h.uv) > 140) return o.userData.toon.qaName || 'a character'; continue; }
    return o.name || o.parent?.name || o.geometry.type; }
  return null;
}

/** check the frame just rendered. id = shot id; details = [{ name, pts, obj }] */
export function qa(id, scene, cam, { details = [], ignore = [], capOK = [], grips = [] } = {}) { ray.camera = arguments[2];
  if (!QA.armed) return;
  const F = (msg) => QA.fails.push(`${QA.t.toFixed(2)} ${id}: ${msg}`), C = QA.CAP, ign = new Set(ignore);
  cam.updateMatrixWorld(); scene.updateMatrixWorld(true);
  const S = solids(scene, ign), toons = [];
  scene.traverse((o) => { if (o.userData.toon && visibleChain(o)) toons.push(o.userData.toon); });
  // characters
  const inside = []; S.forEach((m) => { inv.copy(m.matrixWorld).invert(); inside.push([m, inv.clone()]); });
  // the camera itself must not sit inside (or within 5 cm of) any solid
  { const L = new THREE.Vector3(); for (const [m, iv] of inside) { L.copy(cam.position).applyMatrix4(iv); const b = m.geometry.boundingBox, e = -0.05;
    if (L.x > b.min.x + e && L.x < b.max.x - e && L.y > b.min.y + e && L.y < b.max.y - e && L.z > b.min.z + e && L.z < b.max.z - e) { F(`camera inside ${m.name || m.parent?.name || m.geometry.type} (cam ${cam.position.x.toFixed(2)}, ${cam.position.y.toFixed(2)}, ${cam.position.z.toFixed(2)}; mesh at ${m.getWorldPosition(new THREE.Vector3()).toArray().map((v) => v.toFixed(2)).join(', ')})`); break; } } }
  for (const tn of toons) {
    const nm = tn.qaName || 'character', s = toonSamples(tn); if (!s.pts.length) continue;
    { const wp = tn.group.getWorldPosition(new THREE.Vector3()), prev = QA.last.get(tn);   // continuity: no teleporting between QA samples / across a cut
      if (prev && QA.t > prev.t && QA.t - prev.t <= 0.3 && prev.scene === scene && !tn.qaMoveOK) { const dd = wp.distanceTo(prev.p), lim = prev.id === id ? 0.5 : 0.25;
        if (dd > lim) F(`${nm} jumps ${dd.toFixed(2)} m ${prev.id === id ? 'between frames' : `across the cut from ${prev.id}`} (continuity)`); }
      QA.last.set(tn, { t: QA.t, p: wp, id, scene }); }
    { const [a0, b0, a1] = s.bb; if (a0 < 0.015 || a1 > 0.985 || b0 < 0.01) F(`${nm}'s drawing is cut off by its own canvas edge (too much lean, or an arm/prop reaching past the cut-out): part of the body is missing [${s.bb.map((v) => v.toFixed(3)).join(",")}]`); }
    const [u0, v0, u1, v1] = s.bb, corners = [[u0, v0], [u1, v0], [u0, v1], [u1, v1], [(u0 + u1) / 2, v0], [(u0 + u1) / 2, v1], [u0, (v0 + v1) / 2], [u1, (v0 + v1) / 2]].map(([u, v]) => toonWorld(tn, u, v)).filter((w) => (tn.qaBuryY == null || w.y > tn.qaBuryY) && (tn.qaCropY == null || w.y > tn.qaCropY))   /* qaCropY: deliberate medium/close framing - parts below this height may leave the frame BOTTOM; the head must still be fully in frame */.map((w) => toPx(w, cam));   // qaBuryY: parts below this height are buried (rice, water) and may leave the frame
    const inF = corners.filter((p) => !p.behind && p.x >= 0 && p.x <= QA.W && p.y >= 0 && p.y <= QA.H).length;
    if (inF > 0 && inF < corners.length) F(`${nm} partly outside the frame (${corners.filter((p) => p.behind || p.x < 0 || p.x > QA.W || p.y < 0 || p.y > QA.H).map((p) => `${p.x | 0},${p.y | 0}`).join(' ')})`);
    if (inF > 0) { const head = [[u0, v0], [u1, v0], [u0, v0 + (v1 - v0) * 0.3], [u1, v0 + (v1 - v0) * 0.3]].map(([u, v]) => toPx(toonWorld(tn, u, v), cam));
      const hx0 = Math.min(...head.map((p) => p.x)), hx1 = Math.max(...head.map((p) => p.x)), hy0 = Math.min(...head.map((p) => p.y)), hy1 = Math.max(...head.map((p) => p.y));
      if (hx1 > C.x0 && hx0 < C.x1 && hy1 > C.y0 && hy0 < C.y1 && !capOK.includes(nm)) F(`${nm}'s face under the captions (px x ${hx0 | 0}-${hx1 | 0}, y ${hy0 | 0}-${hy1 | 0})`); }
    // feet / ground
    const g = tn.qaGround ?? 0; let lo = 1e9; const P = new THREE.Vector3(), L = new THREE.Vector3();
    let hit = false;
    for (const [u, v] of s.pts) { toonWorld(tn, u, v, P); lo = Math.min(lo, P.y); if (hit) continue;
      for (const [m, iv] of inside) { L.copy(P).applyMatrix4(iv); const b = m.geometry.boundingBox, e = 0.012;
        if (L.x > b.min.x + e && L.x < b.max.x - e && L.y > b.min.y + e && L.y < b.max.y - e && L.z > b.min.z + e && L.z < b.max.z - e) { F(`${nm} intersects ${m.name || m.parent?.name || m.geometry.type} at (${P.x.toFixed(2)}, ${P.y.toFixed(2)}, ${P.z.toFixed(2)})`); hit = true; break; } } }
    if (lo < g - 0.03) F(`${nm}'s feet below the ground (${lo.toFixed(2)} < ${g})`);
    if (!tn.qaAir && lo > g + 0.08) F(`${nm} floating (${lo.toFixed(2)} > ${g})`);
    // phasing: upper 60% of the drawing must not be hidden by anything within 0.6 m of it in depth (walls, windows, seats, cars...)
    { const vCut = v0 + (v1 - v0) * 0.6, up = s.pts.filter(([u, v]) => v <= vCut), stp = Math.max(1, Math.floor(up.length / 48)); let n = 0, hid = 0; const by = {};
      for (let i = 0; i < up.length; i += stp) { const w = toonWorld(tn, up[i][0], up[i][1]); if (tn.qaBuryY != null && w.y <= tn.qaBuryY) continue;
        const sp = toPx(w, cam); if (sp.behind || sp.x < 0 || sp.x > QA.W || sp.y < 0 || sp.y > QA.H) continue; n++;
        const dir = w.clone().sub(cam.position), dist = dir.length(); ray.set(cam.position, dir.normalize()); ray.near = 0.05; ray.far = dist - 0.01;
        for (const h of ray.intersectObject(scene, true)) { const o = h.object; if (!o.isMesh || o.isInstancedMesh || o === tn.mesh || o.userData.toon || !visibleChain(o)) continue;
          let skip = false; for (let q = o; q; q = q.parent) if (q.userData && q.userData.noOcclude) skip = true; if (skip) continue;
          const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < 0.6)) continue;
          if (dist - h.distance < 0.6) { hid++; const k = o.name || o.parent?.name || o.geometry.type; by[k] = (by[k] || 0) + 1; } break; } }
      if (n >= 6 && hid / n > 0.12) F(`${nm} phasing: ${Math.round(100 * hid / n)}% of head/upper body hidden inside ${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 2).join(' / ')}`); }
  }
  // grips: the hand must reach the thing it holds
  for (const gp of grips) { const tn = gp.toon; if (!tn || !visibleChain(tn.mesh)) continue; const hp = tn.hands?.[gp.hand || 'R']; if (!hp) continue;
    const hw = toPx(toonWorld(tn, hp[0] / 512, hp[1] / 1024), cam), tg = toPx(gp.target, cam), dd = Math.hypot(hw.x - tg.x, hw.y - tg.y);
    if (dd > (gp.tol || 45)) F(`${tn.qaName || 'character'}'s ${gp.hand || 'R'} hand misses its grip by ${dd | 0}px`); }
  for (let i = 0; i < toons.length; i++) for (let j = i + 1; j < toons.length; j++) { const a = toons[i].group.getWorldPosition(new THREE.Vector3()), b = toons[j].group.getWorldPosition(new THREE.Vector3());
    if (!(toons[i].qaCrowd && toons[j].qaCrowd) && Math.hypot(a.x - b.x, a.z - b.z) < 0.55) F(`${toons[i].qaName} and ${toons[j].qaName} overlap in depth`); }
  // key details
  for (const d of details) {
    const own = new Set(); if (d.obj) d.obj.traverse((o) => own.add(o));
    const px = d.pts.map((p) => toPx(p, cam)), inF = (p) => !p.behind && p.x >= 0 && p.x <= QA.W && p.y >= 0 && p.y <= QA.H;
    if (d.optional && !px.some(inF)) continue;                       // optional details (props in the set) may be fully out of frame
    if (!px.every(inF)) {
      if (d.exits && px.some(inF)) continue;                       // a vehicle driving out of shot may cross the frame edge
      if (d.dressing) {                                                // set dressing may be cropped by the frame edge, but never to a sliver
        const cx = (p) => Math.min(QA.W, Math.max(0, p.x)), cy = (p) => Math.min(QA.H, Math.max(0, p.y)), ok = px.filter((p) => !p.behind);
        const bw = Math.max(...ok.map((p) => p.x)) - Math.min(...ok.map((p) => p.x)), bh = Math.max(...ok.map((p) => p.y)) - Math.min(...ok.map((p) => p.y));
        const vw = Math.max(...ok.map(cx)) - Math.min(...ok.map(cx)), vh = Math.max(...ok.map(cy)) - Math.min(...ok.map(cy));
        if (ok.length === px.length && vw * vh >= 0.5 * bw * bh) continue;
        F(`detail "${d.name}" cut to a sliver at the frame edge`); continue; }
      F(`detail "${d.name}" partly outside the frame`); continue; }
    const x0 = Math.min(...px.map((p) => p.x)), x1 = Math.max(...px.map((p) => p.x)), y0 = Math.min(...px.map((p) => p.y)), y1 = Math.max(...px.map((p) => p.y));
    if (x1 > C.x0 && x0 < C.x1 && y1 > C.y0 && y0 < C.y1) F(`detail "${d.name}" under the captions (px x ${x0 | 0}-${x1 | 0}, y ${y0 | 0}-${y1 | 0})`);
    if (!d.optional) for (const p of d.pts) { const b = blocked(scene, cam, p, own, ign); if (b) { F(`detail "${d.name}" blocked by ${b}`); break; } }
  }
}

/** framing solver: camera looking along `dir` (from camera toward subject) that fits pts into box [x0, y0, x1, y1] px */
export function fitCam({ pts, dir, fov = 50, up = new THREE.Vector3(0, 1, 0), box = [80, 930, 1000, 1770], roll = 0 }) {
  const cam = new THREE.PerspectiveCamera(fov, QA.W / QA.H, 0.05, 800), D = dir.clone().normalize();
  const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length); let at = c.clone(), dist = 8;
  const bw = box[2] - box[0], bh = box[3] - box[1], bcx = (box[0] + box[2]) / 2, bcy = (box[1] + box[3]) / 2;
  for (let it = 0; it < 60; it++) {
    cam.position.copy(at).addScaledVector(D, -dist); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(at); cam.updateMatrixWorld();
    const px = pts.map((p) => toPx(p, cam)); const x0 = Math.min(...px.map((p) => p.x)), x1 = Math.max(...px.map((p) => p.x)), y0 = Math.min(...px.map((p) => p.y)), y1 = Math.max(...px.map((p) => p.y));
    const s = Math.max((x1 - x0) / bw, (y1 - y0) / bh), wpp = 2 * dist * Math.tan(THREE.MathUtils.degToRad(fov / 2)) / QA.H;
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), upv = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    at.addScaledVector(right, ((x0 + x1) / 2 - bcx) * wpp * 0.7).addScaledVector(upv, -((y0 + y1) / 2 - bcy) * wpp * 0.7);
    dist *= 1 + (s - 1) * 0.6;
  }
  return { pos: cam.position.clone(), at: at.clone() };
}

/** box corners of an object in world space (for details) */
export function corners(obj, shrink = 0) {
  const b = new THREE.Box3().setFromObject(obj); b.expandByScalar(-shrink); const { min: a, max: c } = b;
  return [[a.x, a.y, a.z], [c.x, a.y, a.z], [a.x, c.y, a.z], [c.x, c.y, a.z], [a.x, a.y, c.z], [c.x, a.y, c.z], [a.x, c.y, c.z], [c.x, c.y, c.z]].map(([x, y, z]) => new THREE.Vector3(x, y, z));
}
