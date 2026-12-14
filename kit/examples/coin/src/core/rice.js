// Rice-room kit (Damon Animations, 10 Dec 2026): "Does putting a wet phone in rice actually work?"
//   bedroom(E)      Rex's bedroom filled with rice: wallpapered walls, an open window that rice pours in through, a poster,
//                   lamp + headboard + basketball poking out of the rice. .setLevel(h) moves the rice surface (default 1.55).
//                   .stream.set(k, t) the rice stream pouring from the window.  .spray.set(centre, k, t) rice flung up by digging.
//                   .level  .WIN (window sill point)
//   phoneProp()     a chunky 3D phone (0.42 x 0.84) with a charging port on its bottom edge; .set({ lit, grains, wet, t })
//                   grains = 0..1 rice grains jammed in the port; wet = drips; .port() world point of the port
//   plug()          a charging cable plug + cable trailing up/back; place it with .position / .lookAt
//   portXray()      blueprint close-up of the bottom of a phone: the port slot with gold pins; rice grains fly into it.
//                   .set({ k, dmg, t }) k = grains flown in (0..1), dmg = pins glow red; .pts()
//   fan()           a little desk fan with spinning blades + soft wind streaks: .set({ on, t })
//   drops(n)        water drops falling from a point: .set(origin, k, t)
import * as THREE from 'three';
import { mat, canvasTex, sunlight } from './world.js';
import { rnd, clamp } from './lib.js';
import { INK } from './toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: false });
const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const ball = (r, m, x, y, z, p) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); s.position.set(x, y, z); s.castShadow = true; if (p) p.add(s); return s; };
const plane = (w, h, m, p) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.receiveShadow = true; if (p) p.add(q); return q; };
const rbox = (w, h, d, r, m) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: Math.min(0.02, d / 3), bevelThickness: Math.min(0.02, d / 3), bevelSegments: 3 }); g.translate(0, 0, -d / 2); const m2 = new THREE.Mesh(g, m); m2.castShadow = m2.receiveShadow = true; return m2; };
const grainGeo = (s = 1) => { const g = new THREE.CapsuleGeometry(0.018 * s, 0.05 * s, 3, 6); return g; };
const riceM = () => new THREE.MeshStandardMaterial({ color: '#FBF6E8', roughness: 0.55 });

const riceTex = () => canvasTex('ricegrains', 512, 512, (c) => { c.fillStyle = '#D9C9A2'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const x = rnd(i) * 512, y = rnd(i + 7777) * 512, a = rnd(i + 333) * 3.14; c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = i % 5 ? '#F6F0DC' : '#BFAE86'; c.strokeStyle = 'rgba(120,100,60,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 0, 9, 3.6, 0, 0, 7); c.fill(); c.stroke(); c.restore(); } }, [5, 5]);

// ---------------------------------------------------------------- Rex's rice-filled bedroom
export function bedroom(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#BFE4F7');
  const rig = sunlight(scene, E, { col: '#FFF1D6', i: 1.7, pos: [3, 7, 6], target: [0, 1, -0.5], box: 7, sky: '#FFF6EA', ground: '#B89A70', hemi: 1.0, env: 0.22 });
  const fill = new THREE.PointLight('#FFE6C4', 2.2, 9, 1.5); fill.position.set(-1.2, 2.6, 1.6); scene.add(fill);
  const W = 7, D = 6, H = 3.0, BZ = -2.2, LX = -3.0;
  const wallT = canvasTex('rwall', 512, 512, (c) => { c.fillStyle = '#7FB8E6'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#A8D2F2';
    for (let i = 0; i < 14; i++) { const x = rnd(i * 5) * 512, y = rnd(i * 9 + 1) * 512; c.save(); c.translate(x, y); c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 10 : 24, a = (k / 10) * Math.PI * 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); } }, [4, 2]);
  const wallM = mat({ map: wallT, roughness: 0.8 });
  // back wall with a window opening (x 0.6 .. 2.2, y 1.7 .. 2.6)
  const wx0 = 0.6, wx1 = 2.2, wy0 = 1.95, wy1 = 2.75;
  const seg = (x0, x1, y0, y1) => { const p = plane(x1 - x0, y1 - y0, wallM, scene); p.position.set((x0 + x1) / 2, (y0 + y1) / 2, BZ); p.name = 'back wall'; };
  seg(-W / 2, wx0, 0, H); seg(wx1, W / 2, 0, H); seg(wx0, wx1, 0, wy0); seg(wx0, wx1, wy1, H);
  const viewT = canvasTex('rview', 512, 512, (c) => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#4AA3F0'); gr.addColorStop(1, '#CDEBFF'); c.fillStyle = gr; c.fillRect(0, 0, 512, 512);
    c.fillStyle = '#FFFFFF'; [[120, 120, 50], [180, 110, 60], [380, 200, 44]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    c.fillStyle = '#6CC25A'; c.beginPath(); c.ellipse(256, 600, 440, 220, 0, 0, 7); c.fill(); });
  const view = plane(2.6, 1.6, new THREE.MeshBasicMaterial({ map: viewT, toneMapped: false })); view.position.set((wx0 + wx1) / 2, (wy0 + wy1) / 2, BZ - 0.6); view.userData.noSolid = true; scene.add(view);
  const wf = mat({ color: '#FFFFFF', roughness: 0.4 });
  box(wx1 - wx0 + 0.16, 0.08, 0.22, wf, (wx0 + wx1) / 2, wy0, BZ + 0.04, scene); box(wx1 - wx0 + 0.16, 0.08, 0.12, wf, (wx0 + wx1) / 2, wy1, BZ + 0.02, scene);
  box(0.08, wy1 - wy0, 0.12, wf, wx0, (wy0 + wy1) / 2, BZ + 0.02, scene); box(0.08, wy1 - wy0, 0.12, wf, wx1, (wy0 + wy1) / 2, BZ + 0.02, scene);
  // open window pane swung inward
  const pane = plane(0.8, wy1 - wy0, new THREE.MeshStandardMaterial({ color: '#CFEFFF', transparent: true, opacity: 0.35, roughness: 0.1 })); pane.position.set(wx1 + 0.02, (wy0 + wy1) / 2, BZ + 0.4); pane.rotation.y = -1.2; pane.userData.noSolid = true; scene.add(pane);
  // left wall + ceiling + floor
  const lw = plane(D + 2, H, wallM, scene); lw.rotation.y = Math.PI / 2; lw.position.set(LX, H / 2, BZ + (D + 2) / 2); lw.name = 'left wall';
  const rw = plane(D + 2, H, wallM, scene); rw.rotation.y = -Math.PI / 2; rw.position.set(W / 2, H / 2, BZ + (D + 2) / 2); rw.name = 'right wall';
  const ceil = plane(W, D + 2, mat({ color: '#F4EFE4' }), scene); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, BZ + (D + 2) / 2);
  const fl = plane(W, D + 2, mat({ color: '#B98A5A' }), scene); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, BZ + (D + 2) / 2); fl.name = 'floor';
  box(W, 0.12, 0.06, wf, 0, H - 0.06, BZ + 0.03, scene);
  // poster
  const posT = canvasTex('rposter', 256, 360, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 256, 360); c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, 246, 350);
    c.fillStyle = '#E07A2E'; c.beginPath(); c.arc(128, 150, 70, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(128, 150, 70, 0, 7); c.stroke(); c.beginPath(); c.moveTo(58, 150); c.lineTo(198, 150); c.moveTo(128, 80); c.lineTo(128, 220); c.stroke();
    c.fillStyle = INK; c.font = '900 46px Inter'; c.textAlign = 'center'; c.fillText('REX', 128, 300); });
  const pos = plane(0.7, 0.98, mat({ map: posT }), scene); pos.position.set(-1.4, 2.25, BZ + 0.01);
  // rice surface (displaced plane), moved by setLevel
  const surf = new THREE.PlaneGeometry(W, D + 2, 90, 100); const pa = surf.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i); const zW = BZ + (D + 2) / 2 - y;
    const mound = 0.18 * Math.exp(-(((x - 1.4) ** 2) / 0.9 + ((zW - (BZ + 0.7)) ** 2) / 0.6));
    pa.setZ(i, mound + 0.05 * Math.sin(x * 3.1 + y * 1.7) + 0.035 * Math.sin(x * 7.3 - y * 5.1)); }
  surf.computeVertexNormals();
  const rice = new THREE.Mesh(surf, new THREE.MeshStandardMaterial({ map: riceTex(), roughness: 0.75 })); rice.rotation.x = -Math.PI / 2; rice.position.set(0, 0, BZ + (D + 2) / 2); rice.receiveShadow = true; rice.name = 'rice'; rice.userData.noSolid = true; scene.add(rice);
  // things poking out of the rice (moved with the level)
  const pokes = new THREE.Group(); scene.add(pokes);
  const lamp = new THREE.Group(); lamp.position.set(-2.3, 0, BZ + 0.6); pokes.add(lamp); cyl(0.02, 0.02, 1.9, mat({ color: '#3A3A44' }), 0, 0.95, 0, lamp); cyl(0.16, 0.3, 0.34, mat({ color: '#F2C230', roughness: 0.6, side: THREE.DoubleSide }), 0, 1.95, 0, lamp);
  const head = box(1.8, 1.4, 0.1, mat({ color: '#8A5A3A' }), 2.3, 0.7, BZ + 0.08, pokes); head.name = 'headboard';
  const bb = ball(0.13, mat({ color: '#E07A2E', roughness: 0.6 }), -2.3, 1.62, BZ + 1.3, pokes); bb.name = 'basketball';
  const api = { scene, rig, rice, level: 1.55, WIN: V3((wx0 + wx1) / 2, wy0 + 0.06, BZ + 0.12), BZ };
  api.setLevel = (h) => { api.level = h; rice.position.y = h; bb.position.y = h + 0.07; };
  api.setLevel(1.55);
  // the pouring stream: grains arcing from the window sill to the rice
  const N = 220, sGeo = grainGeo(1.2), sM = riceM(); const st = new THREE.InstancedMesh(sGeo, sM, N); st.userData.noSolid = true; st.frustumCulled = false; scene.add(st);
  const dm = new THREE.Object3D();
  api.stream = { set(k, t = 0) { st.visible = k > 0; if (!st.visible) return; const o = api.WIN.clone().add(V3(0, 0.3, 0)), land = api.level + 0.12;
    for (let i = 0; i < N; i++) { const ph = ((t * 0.9 + rnd(i) ) % 1), sx = (rnd(i + 11) - 0.5) * 1.1, sz = rnd(i + 29) * 0.25;
      const vy = 0.3, g = 9.8, T = 0.42, tt = ph * T; const y = o.y + vy * tt - 0.5 * g * tt * tt;
      dm.position.set(o.x + sx * (0.5 + ph * 0.5), Math.max(land - 0.05, y), o.z + 0.1 + sz + ph * 0.8);
      dm.rotation.set(rnd(i + 1) * 6 + t * 3, rnd(i + 2) * 6, rnd(i + 3) * 6); const s = k * (i / N < k ? 1 : 0); dm.scale.setScalar(s); dm.updateMatrix(); st.setMatrixAt(i, dm.matrix); }
    st.instanceMatrix.needsUpdate = true; } };
  // digging spray
  const M = 90, sp = new THREE.InstancedMesh(grainGeo(1.3), riceM(), M); sp.userData.noSolid = true; sp.frustumCulled = false; scene.add(sp);
  api.spray = { set(c, k, t = 0) { sp.visible = k > 0; if (!sp.visible) return;
    for (let i = 0; i < M; i++) { const ph = (t * 1.6 + rnd(i * 3)) % 1, a = rnd(i * 5) * Math.PI * 2, sp0 = 0.6 + rnd(i * 7) * 0.9;
      dm.position.set(c.x + Math.cos(a) * sp0 * ph * 0.7, c.y + 1.6 * ph - 2.2 * ph * ph, c.z + Math.sin(a) * sp0 * ph * 0.5 + 0.1);
      dm.rotation.set(t * 5 + i, i, 0); dm.scale.setScalar(k); dm.updateMatrix(); sp.setMatrixAt(i, dm.matrix); }
    sp.instanceMatrix.needsUpdate = true; } };
  api.stream.set(0); api.spray.set(V3(), 0);
  return api;
}

// ---------------------------------------------------------------- a chunky phone prop with a charging port
export function phoneProp(caseCol = '#2A2C36') {
  const g = new THREE.Group(), W = 0.42, H = 0.84, T = 0.07;
  const body = rbox(W, H, T, 0.07, mat({ color: caseCol, roughness: 0.45 })); body.name = 'phone'; g.add(body);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.05, H - 0.07), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = T / 2 + 0.022; scr.userData.noSolid = true; g.add(scr);
  // port: dark slot on the bottom edge
  const port = box(0.12, 0.012, 0.035, new THREE.MeshBasicMaterial({ color: '#0A0A0E' }), 0, -H / 2 - 0.018, 0, g); port.userData.noSolid = true;
  const gr = new THREE.Group(); g.add(gr); const gm = riceM();
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(grainGeo(0.75), gm); m.position.set(-0.05 + i * 0.0125, -H / 2 - 0.03 - rnd(i) * 0.015, (rnd(i + 4) - 0.5) * 0.02); m.rotation.set(1.4 + rnd(i + 9) * 0.5, rnd(i) * 3, 0.4 * (rnd(i + 1) - 0.5)); m.userData.noSolid = true; gr.add(m); }
  // stuck-on grains on the body
  const stuck = new THREE.Group(); g.add(stuck);
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(grainGeo(0.9), gm); const f = i % 2 ? 1 : -1; m.position.set((rnd(i * 3) - 0.5) * W * 0.9, (rnd(i * 5) - 0.5) * H * 0.9, f * (T / 2 + 0.03)); m.rotation.set(0, 0, rnd(i * 7) * 3); m.userData.noSolid = true; stuck.add(m); }
  const dripM = new THREE.MeshStandardMaterial({ color: '#7FD0FF', roughness: 0.05, transparent: true, opacity: 0.85 }); const dr = [];
  for (let i = 0; i < 4; i++) { const d = ball(0.022, dripM, -0.12 + i * 0.08, -H / 2, 0); d.userData.noSolid = true; d.scale.set(0.8, 1.2, 0.8); g.add(d); dr.push(d); }
  let key = '';
  g.set = ({ lit = 1, grains = 0, stuckOn = 0, wet = 0, t = 0 } = {}) => {
    const k = lit.toFixed(2); if (k !== key) { key = k; const c = cv.getContext('2d'); c.fillStyle = lit > 0 ? '#BFE8FF' : '#20232C'; c.fillRect(0, 0, 256, 512); if (!(lit > 0)) { c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(150, 0); c.lineTo(220, 0); c.lineTo(60, 512); c.lineTo(-10, 512); c.fill(); }
      if (lit > 0) { c.fillStyle = '#2F86E6'; c.beginPath(); c.arc(128, 200, 50, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.fillText('12:00', 128, 360); } tex.needsUpdate = true; }
    gr.visible = grains > 0; gr.children.forEach((m, i) => { m.visible = i / gr.children.length < grains; });
    stuck.visible = stuckOn > 0;
    dr.forEach((d, i) => { const ph = (t * 1.4 + i * 0.27) % 1; d.visible = wet > 0; d.position.y = -H / 2 - 0.02 - ph * 0.5; d.material.opacity = 0.85 * (1 - ph); });
  };
  g.port = () => { g.updateWorldMatrix(true, true); return V3(0, -H / 2 - 0.02, 0).applyMatrix4(g.matrixWorld); };
  g.pts = () => { g.updateWorldMatrix(true, true); return [V3(-W / 2, -H / 2, 0), V3(W / 2, -H / 2, 0), V3(-W / 2, H / 2, 0), V3(W / 2, H / 2, 0)].map((p) => p.applyMatrix4(g.matrixWorld)); };
  g.set({});
  return g;
}

// ---------------------------------------------------------------- a charging plug on a cable (tip at the origin, pointing +y)
export function plug() {
  const g = new THREE.Group(), wm = mat({ color: '#F4F4F2', roughness: 0.4 });
  box(0.1, 0.008, 0.03, mat({ color: '#B8BCC6', metalness: 0.8, roughness: 0.25 }), 0, -0.025, 0, g);
  const hd = rbox(0.14, 0.16, 0.06, 0.03, wm); hd.position.y = -0.13; g.add(hd);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, -0.2, 0), V3(0, -0.6, 0.05), V3(0.25, -1.0, 0.2), V3(0.6, -1.4, 0.4)]), 30, 0.018, 8), wm); cable.castShadow = true; g.add(cable);
  g.traverse((o) => { if (o.isMesh) o.userData.noSolid = true; });
  return g;
}

// ---------------------------------------------------------------- blueprint close-up of a phone's charging port
export function portXray() {
  const g = new THREE.Group();
  const ghost = new THREE.MeshStandardMaterial({ color: '#6FB8FF', emissive: '#2A5FB8', emissiveIntensity: 0.35, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const edge = (geo, col = '#7FD8FF') => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: col })); e.userData.noSolid = true; return e; };
  // phone bottom: 6 wide, 2.4 tall, 0.9 thick; port slot centred on the bottom face
  const bodyG = new THREE.BoxGeometry(6, 2.4, 0.9); const body = new THREE.Mesh(bodyG, ghost); body.position.y = 1.2; body.userData.noSolid = true; g.add(body); const be = edge(bodyG); be.position.copy(body.position); g.add(be);
  const slotG = new THREE.BoxGeometry(1.8, 0.7, 0.45); const slot = new THREE.Mesh(slotG, new THREE.MeshBasicMaterial({ color: '#0B1238', transparent: true, opacity: 0.45, depthWrite: false })); slot.position.set(0, 0.35, 0); slot.userData.noSolid = true; g.add(slot); const se = edge(slotG, '#BFE8FF'); se.position.copy(slot.position); g.add(se);
  const pinM = glow('#F2C230', 0.8), pins = [];
  for (let i = 0; i < 8; i++) { const p = box(0.1, 0.5, 0.12, pinM.clone(), -0.7 + i * 0.2, 0.4, 0, g); p.userData.noSolid = true; p.castShadow = false; pins.push(p); }
  const gm = riceM(), grains = [];
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(grainGeo(7), gm); m.userData.noSolid = true; g.add(m);
    const end = V3(-0.7 + rnd(i * 3) * 1.4, 0.12 + rnd(i * 7) * 0.45, (rnd(i * 11) - 0.5) * 0.25), start = V3((rnd(i * 13) - 0.5) * 5, -2.6 - rnd(i * 17) * 1.5, 1.2 + rnd(i * 19) * 1.2);
    grains.push({ m, end, start, d: rnd(i * 23) * 0.5, rot: V3(rnd(i) * 6, rnd(i + 1) * 6, rnd(i + 2) * 6) }); }
  const label = (txt) => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#BFE8FF'; x.font = '900 52px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.33), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false })); m.userData.noSolid = true; return m; };
  const lab = label('CHARGING PORT'); lab.position.set(0, -0.3, 0.75); lab.rotation.x = Math.PI / 2; g.add(lab);
  g.set = ({ k = 0, dmg = 0, t = 0 } = {}) => {
    grains.forEach((q) => { const u = clamp((k - q.d) / 0.5); q.m.visible = u > 0; const e = 1 - (1 - u) ** 3; q.m.position.lerpVectors(q.start, q.end, e); q.m.rotation.set(q.rot.x * (1 - e) + 1.5, q.rot.y * (1 - e), q.rot.z * (1 - e)); });
    pins.forEach((p, i) => { const on = dmg > 0 && ((Math.floor(t * 12) + i) % 3 !== 0); p.material.color.set(dmg > 0 ? '#FF4A3A' : '#F2C230'); p.material.emissive.set(dmg > 0 ? '#FF2A1A' : '#F2C230'); p.material.emissiveIntensity = dmg > 0 ? (on ? 2.4 : 0.6) : 0.8; });
  };
  g.pts = () => { g.updateWorldMatrix(true, true); return [V3(-3, 0, 0), V3(3, 0, 0), V3(-3, 3.1, 0), V3(3, 3.1, 0), V3(0, -1.5, 1.6)].map((p) => p.applyMatrix4(g.matrixWorld)); };
  g.set({});
  return g;
}

// ---------------------------------------------------------------- desk fan with wind streaks (blows toward +x)
export function fan() {
  const g = new THREE.Group(), body = mat({ color: '#3C9DD8', roughness: 0.4 }), wm = mat({ color: '#F4F4F2', roughness: 0.4 });
  cyl(0.13, 0.15, 0.04, body, 0, 0.02, 0, g); cyl(0.025, 0.025, 0.28, body, 0, 0.16, 0, g);
  const hd = new THREE.Group(); hd.position.set(0, 0.36, 0); hd.rotation.z = -Math.PI / 2; g.add(hd);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 32), wm); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; hd.add(ring);
  cyl(0.05, 0.05, 0.08, body, 0, -0.02, 0, hd);
  const blades = new THREE.Group(); blades.position.y = 0.04; hd.add(blades);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.01, 0.15), mat({ color: '#BFE8FF', roughness: 0.3 })); b.position.set(Math.sin(i * 2.09) * 0.08, 0, Math.cos(i * 2.09) * 0.08); b.rotation.y = i * 2.09; blades.add(b); }
  const sm = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6, toneMapped: false, depthWrite: false }), streaks = [];
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.022, 0.022), sm.clone()); s.userData.noSolid = true; s.castShadow = false; g.add(s); streaks.push(s); }
  g.traverse((o) => { if (o.isMesh) o.userData.noSolid = true; });
  g.set = ({ on = 1, t = 0 } = {}) => { blades.rotation.y = t * 22 * on; streaks.forEach((s, i) => { const ph = (t * 1.3 + i / 6) % 1; s.visible = on > 0; s.position.set(0.2 + ph * 0.9, 0.36 + Math.sin(i * 1.7) * 0.1, Math.cos(i * 2.3) * 0.1); s.material.opacity = 0.95 * Math.sin(ph * Math.PI); }); };
  g.set({});
  return g;
}

// ---------------------------------------------------------------- water drops falling from a point
export function drops(n = 8) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#7FD0FF', roughness: 0.05, transparent: true, opacity: 0.9 }), ds = [];
  for (let i = 0; i < n; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), m); d.scale.set(0.8, 1.25, 0.8); d.userData.noSolid = true; g.add(d); ds.push(d); }
  g.set = (o, k, t = 0) => { g.visible = k > 0; ds.forEach((d, i) => { const ph = (t * 1.8 + i / n) % 1; d.position.set(o.x + (rnd(i) - 0.5) * 0.08, o.y - ph * ph * 1.1, o.z + (rnd(i + 5) - 0.5) * 0.05); d.visible = k > 0 && d.position.y > 0.02; }); };
  return g;
}
