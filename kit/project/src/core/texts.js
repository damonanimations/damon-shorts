// Texts kit (Damon Animations, 7 Dec 2026): "How do texts reach you from across the world?"
//   beach(E)            sunny tropical beach: sand (y 0) running into a turquoise sea (x > 4), palms, suitcase, sun lounger,
//                       a CABLE warning post at the waterline, a phone tower on the headland. .t(t) ripples the sea.
//   underwater(E)       bright shallow-blue sea floor (y 0) with sand, rocks, coral, kelp, light shafts, fish, the cable lying
//                       along x on the bottom with racing light pulses, and a huge shark. .set({ t, pulses })
//   shark()             ~7 m cartoon great white facing +x (origin mid-body): .swim(t, k)  .bite(k 0..1)
//   chatPhone()         big phone (0.9 x 1.8 m prop for close-ups), chat with Rex: .set({ msgs:[{me, text, k}], typing, blocked, buzz, t })
//   phone2D(g,x,y,o)    2D toon prop for holdR: a phone with a lit screen
//   bubbleSign(text, o) floating chat bubble billboard (canvas plane): .show(k) .face(cam)
//   globe()             cartoon Earth (r 1) with two pins and a glowing arc between them: .set({ spin, arc, plane, pulse, pins })
//   tower()             phone mast with antenna panels: .lit(k)
//   rings(n)            expanding radio-wave rings travelling from a to b: .set(a, b, t, on)
//   packets(n)          glowing data cubes: .set(list of world points, k, t)
//   cableCut()          cut-away submarine cable (axis x): sheath, steel wires, copper, glass fibres with racing light pulses,
//                       plus a human hair that slides in beside one fibre: .set({ t, hair })
import * as THREE from 'three';
import { mat, canvasTex, sky, sunlight, clouds, tree } from './world.js';
import { rnd, clamp } from './lib.js';
import { INK } from './toon.js';
import { fish } from './sub.js';
import { shaft } from './fx.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: false });
const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const toWorld = (o, pts) => { o.updateWorldMatrix(true, true); return pts.map((p) => p.clone().applyMatrix4(o.matrixWorld)); };
const sTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const REXC = '#E07A2E', DAMC = '#3C6FB6';

function wrap(c, text, maxW) { const words = text.split(' '), lines = []; let l = ''; words.forEach((w) => { const tst = l ? l + ' ' + w : w; if (c.measureText(tst).width > maxW && l) { lines.push(l); l = w; } else l = tst; }); if (l) lines.push(l); return lines; }

// ---------------------------------------------------------------- beach
export function beach(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#1E7FE0', horizon: '#CFF2FF', ground: '#CFF2FF', r: 460 });
  const sun = sunlight(scene, E, { col: '#FFF1D6', i: 2.9, pos: [8, 14, 8], target: [0, 0, 0], box: 12, sky: '#CFE6FF', ground: '#F2D7A0', hemi: 1.35, env: 0.3 });
  clouds(scene, [[-90, 60, -300, 30], [60, 75, -340, 40], [190, 55, -280, 26]]);
  const sandT = canvasTex('bsand', 512, 512, (c) => { c.fillStyle = '#F2DAA0'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { c.fillStyle = rnd(i) > 0.5 ? 'rgba(255,250,230,0.35)' : 'rgba(190,150,90,0.25)'; c.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 512, 3, 3); } }, [80, 80]);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat({ map: sandT, roughness: 0.95 })); sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; sand.name = 'sand'; scene.add(sand);
  const seaT = canvasTex('bsea', 256, 256, (c) => { const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, '#5FE0D8'); g.addColorStop(1, '#2AA6E0'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 40; i++) { const x = rnd(i) * 256, y = rnd(i * 3) * 256, w = 10 + rnd(i * 5) * 22; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.stroke(); } }, [60, 60]);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat({ map: seaT, roughness: 0.3 })); sea.rotation.x = -Math.PI / 2; sea.position.set(204, 0.03, 0); sea.receiveShadow = true; sea.name = 'sea'; sea.userData.noSolid = true; scene.add(sea);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 400), mat({ color: '#FFFFFF' })); foam.rotation.x = -Math.PI / 2; foam.position.set(4.2, 0.04, 0); foam.userData.noSolid = true; scene.add(foam);
  // palms
  const palm = (x, z, h = 5, lean = 0.2) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = lean; scene.add(g); const trunkM = mat({ color: '#A8723E' });
    for (let i = 0; i < 7; i++) { const s = cyl(0.2 - i * 0.012, 0.22 - i * 0.012, h / 7 + 0.02, trunkM, Math.sin(i * 0.3) * 0.15 * i * 0.3, (i + 0.5) * h / 7, 0, g, 10); s.name = 'palm'; }
    const leafM = mat({ color: '#2FA24E', side: THREE.DoubleSide });
    for (let k = 0; k < 7; k++) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.2, 0.5, 2.6, -0.4); sh.quadraticCurveTo(1.2, -0.1, 0, 0); const lf = new THREE.Mesh(new THREE.ShapeGeometry(sh, 8), leafM); lf.position.set(0.3, h, 0); lf.rotation.set(Math.PI / 2 - 0.4, 0, (k / 7) * Math.PI * 2); lf.rotation.order = 'ZXY'; lf.castShadow = true; lf.userData.noSolid = true; const piv = new THREE.Group(); piv.position.set(0.3, h, 0); piv.rotation.y = (k / 7) * Math.PI * 2; lf.position.set(0, 0, 0); lf.rotation.set(-0.35, 0, 0); piv.add(lf); g.add(piv); }
    return g; };
  palm(-3.5, -4, 5.2, 0.15); palm(-6.5, -2, 4.6, -0.1); palm(1.5, -7, 5.6, 0.2); palm(-9, -7, 5, 0.05);
  // suitcase + lounger + towel
  const suit = new THREE.Group(); suit.position.set(-1.0, 0, 0.35); scene.add(suit);
  box(0.5, 0.66, 0.24, mat({ color: '#D8343F', roughness: 0.5 }), 0, 0.35, 0, suit).name = 'suitcase'; box(0.06, 0.2, 0.04, mat({ color: INK }), 0, 0.75, 0, suit); box(0.22, 0.05, 0.05, mat({ color: INK }), 0, 0.85, 0, suit);
  box(0.52, 0.06, 0.26, mat({ color: '#F2C230' }), 0, 0.45, 0, suit);
  const lounge = new THREE.Group(); lounge.position.set(1.6, 0, -1.4); lounge.rotation.y = -0.3; scene.add(lounge);
  box(0.7, 0.08, 1.9, mat({ color: '#FFFFFF' }), 0, 0.35, 0, lounge).name = 'lounger'; const back = box(0.7, 0.08, 0.8, mat({ color: '#FFFFFF' }), 0, 0.55, -0.95, lounge); back.rotation.x = 0.6; back.name = 'lounger';
  [[-0.3, -0.8], [0.3, -0.8], [-0.3, 0.8], [0.3, 0.8]].forEach(([x, z]) => box(0.05, 0.33, 0.05, mat({ color: '#9AA1AC' }), x, 0.16, z, lounge));
  const umb = new THREE.Group(); umb.position.set(2.6, 0, -2.4); scene.add(umb); cyl(0.04, 0.04, 2.4, mat({ color: '#FFFFFF' }), 0, 1.2, 0, umb, 8).name = 'umbrella';
  const ut = canvasTex('umb', 256, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#D8343F'; c.fillRect(i * 32, 0, 32, 64); } });
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.5, 16, 1, true), mat({ map: ut, side: THREE.DoubleSide })); canopy.position.y = 2.5; canopy.castShadow = true; umb.add(canopy); canopy.userData.noSolid = true;
  // cable warning post at the waterline
  const post = new THREE.Group(); post.position.set(3.3, 0, 1.2); scene.add(post); cyl(0.05, 0.05, 1.5, mat({ color: '#FFFFFF' }), 0, 0.75, 0, post, 8).name = 'sign post';
  const signT = canvasTex('cablesign', 512, 320, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 512, 320); c.strokeStyle = INK; c.lineWidth = 16; c.strokeRect(8, 8, 496, 304); c.fillStyle = INK; c.font = '900 66px Inter'; c.textAlign = 'center'; c.fillText('UNDERSEA', 256, 110); c.fillText('CABLE', 256, 190); c.font = '800 40px Inter'; c.fillText('NO ANCHORING', 256, 270); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), mat({ map: signT })); sign.position.set(0, 1.45, 0.03); post.add(sign); sign.name = 'cable sign';
  // a strip of disturbed sand marking the buried cable, running into the sea
  const trench = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.35), mat({ color: '#E3C383' })); trench.rotation.x = -Math.PI / 2; trench.position.set(-11, 0.012, 1.6); trench.userData.noSolid = true; scene.add(trench);
  // phone tower on the headland
  const T = tower(); T.position.set(-14, 0, -16); T.scale.setScalar(1.2); scene.add(T);
  const rip = (t) => { seaT.offset.set(t * 0.01, t * 0.006); foam.position.x = 4.2 + Math.sin(t * 1.4) * 0.15; };
  return { scene, sun, sea, suit, lounge, post, tower: T, t: rip };
}

// ---------------------------------------------------------------- phone tower
export function tower() {
  const g = new THREE.Group(), steel = mat({ color: '#C9D1DC', roughness: 0.4, metalness: 0.4 }), red = mat({ color: '#D8343F' });
  const H = 9; [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => { const l = cyl(0.06, 0.08, H, steel, x * 0.6, H / 2, z * 0.6, g, 8); l.rotation.set(-z * 0.08, 0, x * 0.08); l.name = 'tower'; });
  for (let y = 1; y < H; y += 1.2) { const w = 1.2 - y * 0.07; [0, 1].forEach((k) => { const b = box(w, 0.05, 0.05, y % 2.4 < 1.2 ? red : steel, 0, y, 0, g); b.rotation.y = k * Math.PI / 2; b.userData.noSolid = true; }); }
  const panelM = mat({ color: '#FFFFFF', roughness: 0.4 }); const panels = [];
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2, p = box(0.22, 1.1, 0.08, panelM, Math.sin(a) * 0.45, H - 0.4, Math.cos(a) * 0.45, g); p.rotation.y = a; panels.push(p); }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), glow('#FF4A4A', 0.6)); beacon.position.y = H + 0.3; g.add(beacon);
  const lamps = panels.map((p) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glow('#7FF0FF', 0.2)); l.position.copy(p.position).multiplyScalar(1.25); l.position.y = H - 0.4; g.add(l); return l; });
  g.lit = (k) => { lamps.forEach((l) => { l.material.emissiveIntensity = 0.2 + 3 * k; l.scale.setScalar(1 + k * 0.8); }); beacon.material.emissiveIntensity = 0.6 + 2 * k; };
  g.top = () => toWorld(g, [V3(0, H - 0.4, 0)])[0];
  g.pts = () => toWorld(g, [V3(-0.8, 0, 0), V3(0.8, 0, 0), V3(0, H + 0.4, 0), V3(-0.8, H, 0), V3(0.8, H, 0)]);
  g.lit(0); return g;
}

// ---------------------------------------------------------------- shark
export function shark() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = canvasTex('sharkskin', 64, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5E7488'); gr.addColorStop(0.52, '#7F96AA'); gr.addColorStop(0.58, '#F4F4F2'); gr.addColorStop(1, '#FFFFFF'); c.fillStyle = gr; c.fillRect(0, 0, 64, 256); });
  const skinM = mat({ map: skin, roughness: 0.55 }), finM = mat({ color: '#5E7488', roughness: 0.55, side: THREE.DoubleSide });
  // spindle body along x: lathe around y, then rotate so y -> x
  const prof = []; for (let i = 0; i <= 30; i++) { const u = i / 30, r = 0.95 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.8) * (u < 0.7 ? 1 : 1 - (u - 0.7) * 1.4); prof.push(new THREE.Vector2(Math.max(0.02, r), -3.4 + u * 6.8)); }
  const lg = new THREE.LatheGeometry(prof, 32), pa = lg.attributes.position, cols = []; for (let i = 0; i < pa.count; i++) { const up = -pa.getX(i), r = Math.hypot(pa.getX(i), pa.getZ(i)) + 1e-6, k = up / r; const c = new THREE.Color(k > -0.2 ? '#6A8094' : '#F6F6F2'); cols.push(c.r, c.g, c.b); } lg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const bodyM = new THREE.Mesh(lg, mat({ vertexColors: true, roughness: 0.55 })); bodyM.rotation.z = -Math.PI / 2; bodyM.scale.set(1, 1, 0.82); bodyM.castShadow = true; bodyM.name = 'shark'; body.add(bodyM);
  // lathe UVs: u around, v along → texture gradient must go around: rotate so the dark side is up
  bodyM.rotation.x = Math.PI / 2 * 0; skin.rotation = Math.PI / 2; skin.center.set(0.5, 0.5);
  const fin = (pts, x, y, z, rx = 0, ry = 0, rz = 0, sc = 1) => { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([a, b]) => sh.lineTo(a, b)); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), finM); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.setScalar(sc); m.castShadow = true; body.add(m); return m; };
  fin([[0, 0], [-0.9, 1.5], [-1.4, 1.45], [-1.2, 0]], 0.6, 0.7, -0.04);                      // dorsal
  const tailG = new THREE.Group(); tailG.position.set(-3.35, 0, 0); body.add(tailG);
  const tsh = new THREE.Shape(); tsh.moveTo(0.3, 0); tsh.lineTo(-1.2, 1.8); tsh.lineTo(-1.5, 1.6); tsh.lineTo(-0.6, 0); tsh.lineTo(-1.2, -1.2); tsh.lineTo(-0.9, -1.3); tsh.lineTo(0.3, 0);
  const tail = new THREE.Mesh(new THREE.ExtrudeGeometry(tsh, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), finM); tail.position.z = -0.05; tail.castShadow = true; tailG.add(tail);
  [-1, 1].forEach((s) => { const p = fin([[0, 0], [-0.7, -0.1], [-1.4, -0.9], [-0.2, -0.25]], 1.2, -0.45, s * 0.55, s * 0.5, 0, 0); });
  // eyes, gills, mouth with teeth
  [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mat({ color: '#0E0E14', roughness: 0.2 })); e.position.set(2.45, 0.22, s * 0.56); body.add(e);
    for (let k = 0; k < 4; k++) { const gl = box(0.03, 0.5, 0.02, mat({ color: '#3E5468' }), 1.5 - k * 0.18, -0.02, s * 0.74, body); gl.rotation.z = 0.15; } });
  const jaw = new THREE.Group(); jaw.position.set(2.55, -0.3, 0); body.add(jaw);
  const mouthM = mat({ color: '#7A2A3A' }), toothM = mat({ color: '#FFFFFF' });
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mouthM); mouth.rotation.z = Math.PI; mouth.scale.set(1, 0.25, 1.1); jaw.add(mouth);
  for (let k = 0; k < 10; k++) { const a = (k / 9 - 0.5) * 2.4, t = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 5), toothM); t.position.set(Math.cos(a) * 0.36, -0.02, Math.sin(a) * 0.4); t.rotation.z = Math.PI; jaw.add(t); }
  g.swim = (t, k = 1) => { tailG.rotation.y = Math.sin(t * 5) * 0.45 * k; body.rotation.y = Math.sin(t * 5 + 1) * 0.06 * k; };
  g.bite = (k) => { jaw.scale.y = 1 + k * 3; jaw.position.y = -0.3 - k * 0.15; };
  g.pts = () => toWorld(g, [V3(-4.8, 0, 0), V3(3.4, 0, 0), V3(0, 1.4, 0), V3(0, -0.9, 0)]);
  g.bite(0); return g;
}

// ---------------------------------------------------------------- underwater
export function underwater(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2FA6D8'); scene.fog = new THREE.FogExp2('#2FA6D8', 0.035);
  const sun = sunlight(scene, E, { col: '#DFF8FF', i: 2.6, pos: [4, 14, 6], target: [0, 0, 0], box: 14, sky: '#9FE8FF', ground: '#1C6A9A', hemi: 1.7, env: 0.35 });
  const sandM = mat({ map: canvasTex('usand', 256, 256, (c) => { c.fillStyle = '#E8CF94'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,245,210' : '150,110,70'},0.25)`; c.fillRect(rnd(i * 3) * 256, rnd(i * 7) * 256, 3, 3); } c.strokeStyle = 'rgba(180,140,90,0.35)'; c.lineWidth = 3; for (let y = 10; y < 256; y += 28) { c.beginPath(); for (let x = 0; x <= 256; x += 8) c.lineTo(x, y + Math.sin(x / 20) * 4); c.stroke(); } }, [60, 60]) });
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), sandM); bed.rotation.x = -Math.PI / 2; bed.receiveShadow = true; bed.name = 'seabed'; scene.add(bed);
  const rockM = mat({ color: '#6A6AA8', roughness: 0.9 }), kelpM = mat({ color: '#2EA25A', roughness: 0.7 });
  const kelps = [];
  for (let i = 0; i < 40; i++) { const x = -30 + rnd(i) * 60, z = -2.5 - rnd(i * 3) * 18; if (Math.abs(z + 0.0) < 1.5) continue; const h = 2 + rnd(i * 5) * 4, k = new THREE.Group(); k.position.set(x, 0, z); scene.add(k);
    for (let j = 0; j < 5; j++) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, h / 5, 4, 8), kelpM); s.position.y = (j + 0.5) * h / 5; s.userData.noSolid = true; k.add(s); } kelps.push(k); }
  for (let i = 0; i < 30; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + rnd(i * 2) * 1.2, 0), rockM); r.position.set(-30 + rnd(i * 9) * 60, 0.2, -2 - rnd(i * 4) * 16); r.scale.y = 0.6; r.castShadow = true; r.name = 'rock'; scene.add(r); }
  const coralCols = ['#FF6F91', '#FFB23A', '#B57BFF', '#FF5A5A'];
  for (let i = 0; i < 22; i++) { const c = new THREE.Group(); c.position.set(-25 + rnd(i * 11) * 50, 0, -1.6 - rnd(i) * 5); scene.add(c); const m = mat({ color: coralCols[i % 4], roughness: 0.6 });
    for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.4 + rnd(i * 3 + j) * 0.4, 4, 8), m); b.position.set((rnd(j * 5 + i) - 0.5) * 0.3, 0.3, (rnd(j * 7 + i) - 0.5) * 0.3); b.rotation.set((rnd(j + i) - 0.5) * 0.8, 0, (rnd(j * 2 + i) - 0.5) * 0.8); b.userData.noSolid = true; c.add(b); } }
  for (let i = 0; i < 8; i++) { const s = shaft(2 + rnd(i) * 2, 16, '#E6FCFF', 0.2); s.position.set(-16 + i * 4.5, 8, -5 - rnd(i * 3) * 6); s.rotation.z = 0.2; s.userData.noSolid = true; scene.add(s); }
  // the cable: lying in a gentle snake along x at z 0
  const curve = new THREE.CatmullRomCurve3([...Array(13)].map((_, i) => V3(-36 + i * 6, 0.13, Math.sin(i * 0.9) * 0.35)));
  const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 300, 0.13, 12), mat({ color: '#2B2E3A', roughness: 0.5 })); cable.castShadow = true; cable.name = 'cable'; scene.add(cable);
  const NP = 30, pulses = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.05, 0.5, 4, 8), glow('#9FF4FF', 3), NP); pulses.userData.noSolid = true; pulses.frustumCulled = false; scene.add(pulses);
  const fishes = []; for (let i = 0; i < 14; i++) { const f = fish(['#F28C28', '#F2C230', '#FF6F91', '#5FE0D8'][i % 4]); f.scale.setScalar(0.8 + rnd(i) * 0.6); scene.add(f); fishes.push(f); }
  const SH = shark(); scene.add(SH);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1), up = V3(0, 1, 0);
  const set = ({ t = 0, pulses: pon = 1 } = {}) => {
    for (let i = 0; i < NP; i++) { const u = ((i / NP) + t * 0.12) % 1, p = curve.getPointAt(u), tg = curve.getTangentAt(u); q.setFromUnitVectors(up, tg); sv.set(pon, pon * (1.4 + Math.sin(i) * 0.4), pon); m4.compose(p.clone().add(V3(0, 0.12, 0)), q, sv); pulses.setMatrixAt(i, m4); }
    pulses.instanceMatrix.needsUpdate = true;
    fishes.forEach((f, i) => { const sp = 0.6 + rnd(i * 3) * 0.6, x = ((rnd(i) * 40 + t * sp * 1.5) % 40) - 20; f.position.set(x, 1 + rnd(i * 5) * 3, -2 - rnd(i * 7) * 5 + (i % 3 === 0 ? 4 : 0)); f.swim(t, i); });
    kelps.forEach((k, i) => k.children.forEach((s, j) => { s.position.x = Math.sin(t * 1.2 + i + j * 0.6) * 0.05 * j; })); };
  set({});
  return { scene, sun, set, shark: SH, curve, cable };
}

// ---------------------------------------------------------------- chat phone (close-up prop)
export function chatPhone() {
  const g = new THREE.Group();
  const shape = new THREE.Shape(); const W = 0.9, H = 1.8, R = 0.14; shape.moveTo(-W / 2 + R, -H / 2); shape.lineTo(W / 2 - R, -H / 2); shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R); shape.lineTo(W / 2, H / 2 - R); shape.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2); shape.lineTo(-W / 2 + R, H / 2); shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R); shape.lineTo(-W / 2, -H / 2 + R); shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2);
  const bodyM = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), mat({ color: '#1C1C22', roughness: 0.3 })); bodyM.position.z = -0.08; bodyM.name = 'phone'; bodyM.castShadow = true; g.add(bodyM);
  const cv = document.createElement('canvas'); cv.width = 540; cv.height = 1080; const tex = sTex(cv);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#D4D8E0' })); scr.position.z = 0.021; g.add(scr); scr.userData.noSolid = true;
  let key = '';
  g.set = ({ msgs = [], typing = 0, blocked = 0, t = 0, title = 'Rex' } = {}) => {
    const k = JSON.stringify([msgs, typing ? Math.round(t * 6) % 3 : -1, Math.round(blocked * 20), title]); if (k === key) return g; key = k; const c = cv.getContext('2d');
    c.fillStyle = '#F2F4F8'; c.fillRect(0, 0, 540, 1080);
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 540, 170); c.fillStyle = '#DADDE5'; c.fillRect(0, 168, 540, 2);
    c.fillStyle = INK; c.font = '700 28px Inter'; c.fillText('9:41', 30, 46);
    c.fillStyle = REXC; c.beginPath(); c.arc(80, 112, 38, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 42px Inter'; c.textAlign = 'center'; c.fillText('R', 80, 127); c.textAlign = 'left';
    c.fillStyle = INK; c.font = '800 44px Inter'; c.fillText(title, 136, 128);
    let y = 1040; c.font = '700 66px Inter';
    const drawB = (m, alpha) => { const lines = wrap(c, m.text, 420), h = 40 + lines.length * 78, w = Math.max(...lines.map((l) => c.measureText(l).width)) + 56, x = m.me ? 540 - 24 - w : 24; y -= h + 22;
      c.globalAlpha = alpha; c.fillStyle = m.me ? '#2F86E6' : '#FFFFFF'; c.beginPath(); c.roundRect(x, y, w, h, 30); c.fill(); if (!m.me) { c.strokeStyle = '#DADDE5'; c.lineWidth = 2; c.stroke(); }
      c.fillStyle = m.me ? '#FFFFFF' : INK; lines.forEach((l, i) => c.fillText(l, x + 28, y + 84 + i * 78)); c.globalAlpha = 1; };
    if (typing) { y -= 100; c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(28, y, 140, 80, 30); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = (Math.round(t * 6) % 3) === i ? '#6A6A74' : '#BFC3CC'; c.beginPath(); c.arc(62 + i * 36, y + 40, 12, 0, 7); c.fill(); } }
    [...msgs].reverse().forEach((m) => { if ((m.k ?? 1) > 0.01) drawB(m, Math.min(1, (m.k ?? 1) * 2)); });
    if (blocked > 0) { c.save(); c.globalAlpha = Math.min(1, blocked * 2); c.fillStyle = 'rgba(20,20,30,0.45)'; c.fillRect(0, 0, 540, 1080); c.translate(270, 560); c.rotate(-0.2); const s = 1 + Math.max(0, 1 - blocked * 3) * 1.5; c.scale(s, s);
      c.strokeStyle = '#E02A3A'; c.lineWidth = 16; c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.roundRect(-230, -80, 460, 160, 20); c.fill(); c.stroke(); c.fillStyle = '#E02A3A'; c.font = '900 104px Inter'; c.textAlign = 'center'; c.fillText('BLOCKED', 0, 36); c.restore(); }
    tex.needsUpdate = true; return g; };
  g.pts = () => toWorld(g, [V3(-0.47, -0.92, 0), V3(0.47, -0.92, 0), V3(-0.47, 0.92, 0), V3(0.47, 0.92, 0)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- 2D phone for toon hands
export function phone2D(g, x, y, { s = 1, tilt = 0, lit = 1, buzz = 0 } = {}) {
  g.save(); g.translate(x + (buzz ? Math.sin(buzz * 40) * 4 : 0), y); g.rotate(tilt); g.scale(s, s); g.lineJoin = 'round';
  g.fillStyle = '#1C1C22'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-30, -96, 60, 116, 12); g.fill(); g.stroke();
  g.fillStyle = lit ? '#BFE8FF' : '#2A2E3A'; g.beginPath(); g.roundRect(-23, -88, 46, 98, 6); g.fill();
  if (lit) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-19, -70, 32, 14, 6); g.fill(); g.fillStyle = '#2F86E6'; g.beginPath(); g.roundRect(-12, -48, 30, 14, 6); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-19, -26, 26, 14, 6); g.fill(); }
  if (buzz) { g.strokeStyle = '#F2C230'; g.lineWidth = 5; g.lineCap = 'round'; [-1, 1].forEach((sd) => { [0, 1].forEach((k) => { g.beginPath(); g.arc(sd * 12, -40, 52 + k * 16, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); }); }); }
  g.restore();
}

// ---------------------------------------------------------------- floating chat bubble
export function bubbleSign(text, { from = 'REX', me = false, w = 1.3 } = {}) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 420; const c = cv.getContext('2d');
  c.font = '800 96px Inter'; const lines = wrap(c, text, 900), h = 140 + lines.length * 110;
  c.fillStyle = me ? '#2F86E6' : '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.roundRect(12, 12, 1000, h, 60); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(me ? 860 : 120, h + 6); c.lineTo(me ? 900 : 90, h + 70); c.lineTo(me ? 800 : 200, h + 6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = me ? '#2F86E6' : '#FFFFFF'; c.fillRect(me ? 790 : 110, h - 4, 100, 16);
  c.fillStyle = me ? '#CFE6FF' : REXC; c.font = '900 56px Inter'; c.fillText(from, 60, 80);
  c.fillStyle = me ? '#FFFFFF' : INK; c.font = '800 96px Inter'; lines.forEach((l, i) => c.fillText(l, 60, 175 + i * 110));
  const tex = sTex(cv), hh = w * (420 / 1024);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, toneMapped: false })); m.userData.noSolid = true; m.renderOrder = 5;
  const g = new THREE.Group(); g.add(m); g.visible = false;
  g.show = (k) => { g.visible = k > 0.01; const s = k < 1 ? 0.3 + 0.7 * k + Math.sin(k * Math.PI) * 0.25 : 1; m.scale.setScalar(s); };
  g.face = (cam) => g.quaternion.copy(cam.quaternion);
  return g;
}

// ---------------------------------------------------------------- globe
const lonlat = (lon, lat, r = 1) => { const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180; return V3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo)); };
export function globe() {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  // cartoon continents from blobs at real-ish places (lon, lat, size)
  const blobs = [[-100, 45, 30], [-75, 25, 14], [-60, -15, 22], [-65, -35, 12], [15, 50, 18], [25, 5, 24], [20, -20, 16], [80, 50, 32], [100, 30, 22], [78, 20, 12], [105, 5, 10], [135, -25, 18], [117, -27, 10], [-40, 72, 12]];
  const tex = canvasTex('globe', 1024, 512, (c) => { c.fillStyle = '#2F86E6'; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#5BC26A';
    blobs.forEach(([lo, la, s], i) => { for (let k = 0; k < 9; k++) { const x = ((lo + 180) / 360) * 1024 + (rnd(i * 9 + k) - 0.5) * s * 3, y = ((90 - la) / 180) * 512 + (rnd(i * 13 + k) - 0.5) * s * 2; c.beginPath(); c.ellipse(x, y, s * 1.6 * (0.6 + rnd(k + i)), s * 1.2 * (0.6 + rnd(k * 3 + i)), 0, 0, 7); c.fill(); } });
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 1024, 18); c.fillRect(0, 494, 1024, 18); });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), mat({ map: tex, roughness: 0.6 })); earth.name = 'globe'; spin.add(earth);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.06, 48, 32), new THREE.MeshBasicMaterial({ color: '#9FE4FF', transparent: true, opacity: 0.18, side: THREE.BackSide, depthWrite: false })); atmo.userData.noSolid = true; g.add(atmo);
  const A = lonlat(-75, 40, 1.0), B = lonlat(115, -32, 1.0);   // Rex (north-east America) / Damon (the far side of the world)
  const mid = A.clone().add(B).multiplyScalar(0.5); const n = new THREE.Vector3().crossVectors(A, B); if (n.length() < 0.01) n.set(0, 1, 0);
  const arcPts = []; for (let i = 0; i <= 80; i++) { const u = i / 80; const p = new THREE.Vector3().copy(A).applyAxisAngle(V3(0, 1, 0), 0); p.lerpVectors(A, B, u); if (p.length() < 0.2) p.add(V3(0, 0.3 * Math.sin(Math.PI * u), 0)); p.normalize().multiplyScalar(1.0 + 0.22 * Math.sin(Math.PI * u)); arcPts.push(p); }
  // go the long way round over the top so the arc stays on the visible side
  const arcPts2 = []; for (let i = 0; i <= 80; i++) { const u = i / 80, lo = -75 + u * 190, la = 40 + Math.sin(Math.PI * u) * 25 - u * 72; arcPts2.push(lonlat(lo, la, 1.0 + 0.2 * Math.sin(Math.PI * u))); }
  const arcC = new THREE.CatmullRomCurve3(arcPts2); void arcPts; void mid;
  const arc = new THREE.Mesh(new THREE.TubeGeometry(arcC, 120, 0.012, 8), glow('#FFD45A', 2)); arc.userData.noSolid = true; spin.add(arc);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), glow('#FFFFFF', 3)); dot.userData.noSolid = true; spin.add(dot);
  const planeIc = new THREE.Group(); const pm = mat({ color: '#FFFFFF' }); box(0.32, 0.07, 0.07, pm, 0, 0, 0, planeIc); box(0.07, 0.024, 0.32, pm, 0.02, 0, 0, planeIc); box(0.06, 0.1, 0.024, pm, -0.14, 0.05, 0, planeIc); planeIc.userData.noSolid = true; spin.add(planeIc);
  const pin = (p, col, label) => { const gp = new THREE.Group(); spin.add(gp); gp.position.copy(p); gp.quaternion.setFromUnitVectors(V3(0, 1, 0), p.clone().normalize());
    cyl(0.008, 0.008, 0.16, mat({ color: INK }), 0, 0.08, 0, gp, 6); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), mat({ color: col })); hd.position.y = 0.17; gp.add(hd);
    const lt = canvasTex('pin' + label, 256, 96, (c) => { c.fillStyle = col; c.beginPath(); c.roundRect(0, 0, 256, 96, 30); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 60px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 128, 52); });
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.22), new THREE.MeshBasicMaterial({ map: lt, transparent: true, toneMapped: false })); lab.position.y = 0.38; lab.userData.noSolid = true; gp.add(lab); gp.userData.lab = lab; return gp; };
  const pinA = pin(arcPts2[0].clone().normalize(), REXC, 'REX'), pinB = pin(arcPts2[80].clone().normalize(), DAMC, 'DAMON');
  const timerC = document.createElement('canvas'); timerC.width = 512; timerC.height = 200; const timerT = sTex(timerC);
  const timer = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.35), new THREE.MeshBasicMaterial({ map: timerT, transparent: true, toneMapped: false })); timer.userData.noSolid = true; g.add(timer); timer.position.set(0, -1.35, 0.3);
  let tk = '';
  g.set = ({ spin: sp = 0, arc: ak = 1, plane = -1, pulse = -1, timer: tv = -1, cam = null } = {}) => {
    spin.rotation.y = sp; arc.visible = ak > 0.01; arc.geometry.setDrawRange(0, Math.floor(arc.geometry.index.count * clamp(ak) / 6) * 6);
    planeIc.visible = plane >= 0; if (plane >= 0) { const p = arcC.getPointAt(clamp(plane)), tg = arcC.getTangentAt(clamp(plane)); planeIc.position.copy(p); planeIc.lookAt(p.clone().add(p.clone().normalize())); planeIc.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(V3(0, 0, 0), tg, p.clone().normalize())); planeIc.rotateY(-Math.PI / 2); }
    dot.visible = pulse >= 0; if (pulse >= 0) dot.position.copy(arcC.getPointAt(clamp(pulse)));
    timer.visible = tv >= 0; if (tv >= 0) { const s = tv.toFixed(2) + ' s'; if (s !== tk) { tk = s; const c = timerC.getContext('2d'); c.clearRect(0, 0, 512, 200); c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(10, 10, 492, 180, 50); c.fill(); c.strokeStyle = INK; c.lineWidth = 12; c.stroke(); c.fillStyle = INK; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 256, 108); timerT.needsUpdate = true; } }
    if (cam) { [pinA, pinB].forEach((p) => p.userData.lab.quaternion.copy(p.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(cam.quaternion))); timer.quaternion.copy(cam.quaternion); }
    return g; };
  g.pts = () => toWorld(g, [V3(-1.1, 0, 0), V3(1.1, 0, 0), V3(0, 1.3, 0), V3(0, -1.55, 0)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- radio rings + packets
export function rings(n = 6) {
  const g = new THREE.Group(), list = [];
  for (let i = 0; i < n; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 64), glow('#7FF0FF', 2)); r.userData.noSolid = true; g.add(r); list.push(r); }
  g.set = (a, b, t, on = 1, { size = 0.6, rate = 1.6 } = {}) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), d.clone().normalize());
    list.forEach((r, i) => { const u = ((t * rate) / 1 + i / n) % 1; r.visible = on > 0.01; r.position.copy(a).addScaledVector(d, u); r.quaternion.copy(q); r.scale.setScalar(size * (0.4 + u * 0.8) * on); r.material.opacity = 1; }); };
  return g;
}
export function packets(n = 12) {
  const g = new THREE.Group(), list = [];
  const cols = ['#FFD45A', '#7FF0FF', '#FF7FB0', '#9BFF7F'];
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), glow(cols[i % 4], 1.4)); b.userData.noSolid = true; b.castShadow = false; g.add(b); list.push(b); }
  g.list = list;
  g.set = (pts, size = 0.12, t = 0, on = 1) => { list.forEach((b, i) => { const p = pts[i % pts.length]; b.visible = on > 0.01 && !!p; if (!b.visible) return; b.position.copy(p); b.rotation.set(t * 2 + i, t * 1.5 + i * 2, 0); b.scale.setScalar(size * on); }); };
  return g;
}

// ---------------------------------------------------------------- cable cut-away
export function cableCut() {
  const g = new THREE.Group(); const L = 6;
  const layer = (r, col, len, x0, opts = {}) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 48, 1, false, 0.6, Math.PI * 2 - 1.2), mat({ color: col, roughness: 0.5, side: THREE.DoubleSide, ...opts })); m.rotation.z = Math.PI / 2; m.position.x = x0 + len / 2; m.castShadow = true; g.add(m); return m; };
  layer(0.9, '#2B2E3A', L * 0.55, -L / 2).name = 'cable sheath';
  layer(0.78, '#C9D1DC', L * 0.68, -L / 2, { metalness: 0.6, roughness: 0.3 }).name = 'steel wires';
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2; if (Math.abs(((a + Math.PI) % (Math.PI * 2)) - Math.PI) < 0.0) continue; }
  layer(0.6, '#D9822B', L * 0.8, -L / 2, { metalness: 0.5, roughness: 0.3 }).name = 'copper';
  layer(0.48, '#F2F4F8', L * 0.9, -L / 2).name = 'insulation';
  const fibres = [], FN = 8; for (let k = 0; k < FN; k++) { const a = (k / FN) * Math.PI * 2, r = k === 0 ? 0 : 0.24; const f = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, L * 1.05, 16), new THREE.MeshStandardMaterial({ color: '#BFF4FF', emissive: '#5FD8FF', emissiveIntensity: 0.6, transparent: true, opacity: 0.85 })); f.rotation.z = Math.PI / 2; f.position.set(0.15, Math.cos(a) * r, Math.sin(a) * r); f.name = 'glass fibre'; g.add(f); fibres.push(f); }
  const NP = 40, pulses = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.045, 0.4, 4, 8), glow('#FFFFFF', 4), NP); pulses.userData.noSolid = true; pulses.frustumCulled = false; g.add(pulses);
  const hairM = mat({ color: '#6A3A1E', roughness: 0.6 }); const hairC = new THREE.CatmullRomCurve3([V3(-3.6, 0, 0), V3(-1.5, 0.08, 0), V3(0.5, -0.06, 0), V3(2.5, 0.1, 0), V3(3.6, 0, 0)]);
  const hair = new THREE.Mesh(new THREE.TubeGeometry(hairC, 80, 0.045, 10), hairM); hair.name = 'hair'; hair.userData.noSolid = true; g.add(hair);
  const hairLab = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex('hairlab', 512, 170, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(0, 0, 512, 170, 40); c.fill(); c.fillStyle = INK; c.font = '900 90px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HAIR', 256, 92); }), transparent: true, toneMapped: false })); hairLab.userData.noSolid = true; g.add(hairLab);
  const fibLab = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex('fiblab', 600, 170, (c) => { c.fillStyle = '#7FF0FF'; c.beginPath(); c.roundRect(0, 0, 600, 170, 40); c.fill(); c.fillStyle = INK; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GLASS', 300, 92); }), transparent: true, toneMapped: false })); fibLab.userData.noSolid = true; g.add(fibLab);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), Math.PI / 2), sv = V3(1, 1, 1);
  g.set = ({ t = 0, hair: hk = 0, cam = null } = {}) => {
    for (let i = 0; i < NP; i++) { const f = fibres[i % FN], u = ((t * 1.6 + rnd(i * 3)) % 1); m4.compose(V3(-L * 0.52 + u * L * 1.05, f.position.y, f.position.z), q, sv); pulses.setMatrixAt(i, m4); }
    pulses.instanceMatrix.needsUpdate = true;
    hair.visible = hk > 0.01; hair.position.set(0, 1.25 - (1 - hk) * 0.0, 0.0); hair.position.y = 1.15 + (1 - hk) * 2.5; hair.position.z = 0.3;
    hairLab.visible = hk > 0.5; hairLab.position.set(2.2, hair.position.y + 0.3, 0.8); fibLab.visible = hk > 0.5; fibLab.position.set(2.0, -0.35, 0.95);
    if (cam) { hairLab.quaternion.copy(cam.quaternion); fibLab.quaternion.copy(cam.quaternion); }
    return g; };
  g.pts = () => toWorld(g, [V3(-3.2, -0.9, 0), V3(3.2, -0.9, 0), V3(-3.2, 0.95, 0), V3(3.2, 0.95, 0)]);
  g.set({}); return g;
}
