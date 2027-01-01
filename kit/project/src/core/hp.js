// Headphones kit (Damon Animations, 3 Dec 2026): "How do noise-cancelling headphones delete sound?"
//   backyard(E)     -> bright backyard: grass, wooden fence (z -3), house wall with a window on the left, a tree, flowers.
//                      .leaves(t, from, to, power) streams leaves from a point (the blower nozzle) towards another.
//   cupRig()        -> giant earcup cut in half for the blueprint room: outside microphone (.mic glow), chip (.chip glow),
//                      speaker cone, a cartoon ear inside; wave ribbons: noise from outside (red), anti-wave from the speaker
//                      (cyan), the sum at the ear (white). .set({ noise, mic, chip, anti, sum, t }); .pts(which)
//   waveRig()       -> three stacked ribbons on the grid: red BUMP wave, cyan DIP wave, white SUM. .set({ a, b, merge, t })
//                      merge 0..1 slides the two waves together into the sum line, which flattens.
//   tugRig()        -> a tug-of-war rope (x -1.3..1.3, y 0.78) with a red flag at the middle over a chalk line.
//   sandRig()       -> a sand pile and a hole side by side on the beach; .set(k) shovels the pile into the hole (k 0..1).
//   street(E)       -> bright street: road, footpath (z 0..2), shopfronts, a bus (.bus, .busAt(x)), a plane overhead (.plane).
//   bubble(text)    -> a comic speech bubble plane (canvas), .set(text, k)
//   cabin(E)        -> 1978 airliner cabin: curved walls, window row (sky + a jet engine outside the window), seat rows
//                      (.seat(i) world seat-top point), overhead bins. Shoot it warm and slightly faded.
import * as THREE from 'three';
import { mat, canvasTex, sky, sunlight, clouds, tree } from './world.js';
import { rbox } from './road.js';
import { rnd } from './lib.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const INK = '#1F1C33';
const glow = (col, i = 2, o = {}) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, ...o });
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 24) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const ball = (r, m, x, y, z, parent) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); b.position.set(x, y, z); b.castShadow = true; if (parent) parent.add(b); return b; };
const plane = (w, h, m, parent) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.receiveShadow = true; if (parent) parent.add(p); return p; };
const toWorld = (obj, pts) => { obj.updateWorldMatrix(true, true); return pts.map((p) => p.clone().applyMatrix4(obj.matrixWorld)); };

// a glowing wave ribbon rebuilt each frame: y = amp * f(x)
function ribbon(col, r = 0.05) {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.6, toneMapped: false })); m.userData.noSolid = true; m.castShadow = false;
  m.draw = (fn, x0, x1, n = 120) => { const pts = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; pts.push(fn(x)); } m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 8, false); };
  return m;
}

// ---------------------------------------------------------------- backyard
export function backyard(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#2F86E6', horizon: '#CFEFFF', ground: '#79C25A', r: 420 });
  const sun = sunlight(scene, E, { col: '#FFF1D6', i: 2.8, pos: [6, 12, 9], target: [0, 0, 0], box: 9, sky: '#CFE6FF', ground: '#79C25A', hemi: 1.3, env: 0.3 });
  clouds(scene, [[-70, 55, -250, 28], [80, 70, -300, 36]]);
  const grassT = canvasTex('bygrass', 512, 512, (c) => { c.fillStyle = '#6CC25A'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { c.fillStyle = rnd(i) > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(40,110,40,0.25)'; c.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 512, 2, 6); } }, [60, 60]);
  const grass = plane(400, 400, mat({ map: grassT, roughness: 0.95 }), scene); grass.rotation.x = -Math.PI / 2; grass.name = 'grass';
  const fenceT = canvasTex('fence', 512, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#C98B52' : '#D99A5E'; c.fillRect(i * 64, 0, 64, 256); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(i * 64 + 61, 0, 3, 256); } c.fillStyle = 'rgba(80,40,10,0.35)'; c.fillRect(0, 40, 512, 10); c.fillRect(0, 200, 512, 10); }, [12, 1]);
  const fence = plane(40, 1.8, mat({ map: fenceT, roughness: 0.8 }), scene); fence.position.set(0, 0.9, -3.0); fence.name = 'fence';
  // house wall on the left with a window and a back door
  const wallT = canvasTex('housewall', 256, 256, (c) => { c.fillStyle = '#F4EFE4'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(180,160,130,0.4)'; c.lineWidth = 3; for (let y = 0; y < 256; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); } }, [4, 2]);
  const house = new THREE.Group(); house.position.set(-4.2, 0, -1.0); house.rotation.y = Math.PI / 2; scene.add(house);
  box(8, 3.2, 0.2, mat({ map: wallT }), 0, 1.6, 0, house).name = 'house wall';
  const winT = canvasTex('bywin', 128, 128, (c) => { c.fillStyle = '#9FD8FF'; c.fillRect(0, 0, 128, 128); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(10, 10, 30, 108); });
  const win = plane(1.2, 1.0, mat({ map: winT, roughness: 0.1 }), house); win.position.set(1.2, 1.9, 0.11);
  box(1.36, 0.08, 0.1, mat({ color: '#FFFFFF' }), 1.2, 1.36, 0.14, house); box(1.0, 2.1, 0.06, mat({ color: '#3C6FB6' }), -1.4, 1.05, 0.12, house);
  const t1 = tree(1.6, '#3E9A4A'); t1.position.set(3.6, 0, -4.2); scene.add(t1);
  const t2 = tree(1.2, '#4E9A3C'); t2.position.set(-2.2, 0, -5.5); scene.add(t2);
  [[1.5, -2.7], [2.2, -2.8], [-1.0, -2.75], [0.3, -2.8]].forEach(([x, z], i) => { cyl(0.012, 0.012, 0.4, mat({ color: '#3E9A4A' }), x, 0.2, z, scene, 6); ball(0.07, mat({ color: ['#E2483A', '#F2C230', '#E86AB0', '#FFFFFF'][i] }), x, 0.42, z, scene); });
  // leaves
  const N = 160, lm = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.07), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: false, color: '#FFFFFF' }), N);
  const cols = ['#E2742E', '#D8343F', '#F2C230', '#B85A2A', '#8AAE3A']; for (let i = 0; i < N; i++) lm.setColorAt(i, new THREE.Color(cols[i % 5])); lm.userData.noSolid = true; lm.castShadow = true; scene.add(lm);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = V3(1, 1, 1);
  const leaves = (t, from, to, power = 1) => { const dir = to.clone().sub(from); for (let i = 0; i < N; i++) {
      const u = ((i / N) * 3 + t * (0.9 + power * 0.9)) % 1, spread = 0.25 + u * 0.9 * (0.6 + power * 0.4);
      const p = from.clone().addScaledVector(dir, u * (1.1 + power * 0.5)).add(V3((rnd(i * 3) - 0.5) * spread, (rnd(i * 5) - 0.5) * spread * 0.8 + Math.sin(t * 6 + i) * 0.05, (rnd(i * 7) - 0.5) * spread));
      e.set(t * 7 + i, t * 5 + i * 2, i); q.setFromEuler(e); sv.setScalar(power > 0 ? 1 : 0); m4.compose(p, q, sv); lm.setMatrixAt(i, m4); }
    lm.instanceMatrix.needsUpdate = true; };
  // leaves lying on the grass (a pile that grows at the payoff)
  const pile = new THREE.Group(); scene.add(pile);
  for (let i = 0; i < 60; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.06), mat({ color: cols[i % 5], side: THREE.DoubleSide })); l.rotation.set(-Math.PI / 2, 0, rnd(i) * 6); l.position.set((rnd(i * 3) - 0.5) * 6, 0.01 + i * 0.0002, (rnd(i * 5) - 0.5) * 4); l.userData.noSolid = true; pile.add(l); }
  leaves(0, V3(0, -9, 0), V3(0, -9, 1), 0);
  return { scene, sun, leaves };
}

// ---------------------------------------------------------------- giant earcup cutaway
export function cupRig() {
  const g = new THREE.Group();
  const shellM = new THREE.MeshStandardMaterial({ color: '#3C6FB6', roughness: 0.35, side: THREE.DoubleSide });
  // the cup: a half cylinder (cut open towards the camera), axis along x (outside at -x, ear side at +x)
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 1.0, 40, 1, true, Math.PI, Math.PI), shellM); cup.rotation.z = Math.PI / 2; cup.position.y = 1.6; cup.castShadow = true; g.add(cup); cup.name = 'earcup';
  const back = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40, Math.PI / 2, Math.PI), shellM); back.rotation.y = -Math.PI / 2; back.position.set(-0.5, 1.6, 0); g.add(back);
  const cushT = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.16, 12, 40, Math.PI), mat({ color: '#2B2E3A', roughness: 0.9 })); cushT.rotation.set(0, Math.PI / 2, Math.PI / 2); cushT.position.set(0.55, 1.6, 0); g.add(cushT);
  // microphone on the outside (left), chip, speaker
  const mic = new THREE.Group(); mic.position.set(-0.62, 2.3, 0.3); g.add(mic);
  cyl(0.11, 0.11, 0.2, mat({ color: '#2B2E3A' }), 0, 0, 0, mic, 16).rotation.z = Math.PI / 2; const micG = ball(0.09, glow('#FF5A5A', 0), -0.12, 0, 0, mic);
  const chip = new THREE.Group(); chip.position.set(-0.25, 1.05, 0.3); g.add(chip);
  rbox(0.5, 0.08, 0.36, mat({ color: '#2E8B57', roughness: 0.5 }), 0, 0, 0, chip, 0.02); const chipCore = rbox(0.22, 0.06, 0.18, glow('#7CFF9A', 0), 0, 0.06, 0, chip, 0.01);
  for (let i = 0; i < 5; i++) [-1, 1].forEach((s) => box(0.025, 0.02, 0.06, mat({ color: '#F2C230', metalness: 0.6 }), -0.18 + i * 0.09, 0.02, s * 0.2, chip));
  const spk = new THREE.Group(); spk.position.set(-0.1, 1.6, 0); g.add(spk);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.35, 32, 1, true), mat({ color: '#C9CED6', side: THREE.DoubleSide, roughness: 0.4 })); cone.rotation.z = Math.PI / 2; spk.add(cone);
  cyl(0.18, 0.18, 0.16, mat({ color: '#2B2E3A' }), -0.2, 0, 0, spk, 20).rotation.z = Math.PI / 2;
  // cartoon ear on the right (ear side)
  const ear = new THREE.Group(); ear.position.set(1.05, 1.6, 0); g.add(ear); const skin = mat({ color: '#F7C8A8', roughness: 0.6 });
  const lobe = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 12, 30, Math.PI * 1.6), skin); lobe.rotation.set(0, Math.PI / 2, 0.9); ear.add(lobe); ball(0.12, mat({ color: '#D9967A' }), 0.05, 0, 0, ear);
  // wires
  const wire = (a, b, col) => { const tm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, a.clone().lerp(b, 0.5).add(V3(-0.1, 0, 0.1)), b]), 20, 0.022, 6), glow(col, 0)); tm.userData.noSolid = true; g.add(tm); return tm; };
  const w1 = wire(V3(-0.62, 2.18, 0.3), V3(-0.3, 1.1, 0.3), '#FF8A5A'), w2 = wire(V3(-0.15, 1.1, 0.3), V3(-0.2, 1.45, 0.1), '#5AD8FF');
  // waves: noise (outside -> ear), anti (speaker -> ear), sum (in front of the ear)
  const noise = ribbon('#FF4A3A'), anti = ribbon('#3AD8FF'), sum = ribbon('#FFFFFF', 0.06); g.add(noise, anti, sum);
  g.set = ({ noise: n = 1, mic: mk = 0, chip: ck = 0, anti: ak = 0, sum: sk = 0, t = 0 } = {}) => {
    micG.material.emissiveIntensity = 3 * mk; w1.material.emissiveIntensity = 2.5 * mk; chipCore.material.emissiveIntensity = 3 * ck; w2.material.emissiveIntensity = 2.5 * ck;
    const ph = t * 9, A = 0.28;
    noise.visible = n > 0; if (n > 0) noise.draw((x) => V3(x, 1.95 + A * n * Math.sin(x * 6 - ph), 1.45), -2.6, -2.6 + 3.4 * Math.min(1, n));
    anti.visible = ak > 0; if (ak > 0) anti.draw((x) => V3(x, 1.25 - A * Math.sin(x * 6 - ph), 1.45), -0.2, -0.2 + 1.2 * ak);
    sum.visible = sk > 0; if (sk > 0) sum.draw((x) => V3(x, 1.6 + A * (1 - sk) * Math.sin(x * 6 - ph), 1.45), 0.75, 1.9);
    return g; };
  g.pts = (w = 'all') => toWorld(g, w === 'mic' ? [V3(-0.8, 2.1, 0.3), V3(-0.4, 2.5, 0.3)] : w === 'chip' ? [V3(-0.55, 0.95, 0.3), V3(0.05, 1.2, 0.3)]
    : [V3(-1.9, 0.3, 0), V3(1.6, 0.3, 0), V3(-1.9, 2.9, 0), V3(1.6, 2.9, 0)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- bump + dip = flat
export function waveRig() {
  const g = new THREE.Group(), red = ribbon('#FF4A3A', 0.07), blue = ribbon('#3AD8FF', 0.07), sum = ribbon('#FFFFFF', 0.08); g.add(red, blue, sum);
  const lab = (txt, col, y) => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.font = '900 84px Inter'; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const p = plane(1.6, 0.4, new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }), g); p.position.set(-3.3, y, 0); p.userData.noSolid = true; return p; };
  const lr = lab('NOISE', '#FF6A5A', 2.6), lb = lab('ANTI', '#5AD8FF', 0.9), ls = lab('= FLAT', '#FFFFFF', 0.9);
  g.set = ({ a = 1, b = 0, merge = 0, t = 0 } = {}) => {
    const ph = t * 4, A = 0.55, yR = 2.6 - merge * 0.85, yB = 0.9 + merge * 0.85, bump = (x) => Math.sin(x * 2.2 - ph);
    red.visible = a > 0; red.draw((x) => V3(x, yR + A * a * (1 - merge) * bump(x), 0), -2.4, 2.6);
    blue.visible = b > 0 && merge < 1; blue.draw((x) => V3(x, yB - A * b * (1 - merge) * bump(x), 0.05), -2.4, -2.4 + 5.0 * Math.min(1, b));
    sum.visible = merge > 0.95; sum.draw((x) => V3(x, 1.75, 0.08), -2.4, 2.6);
    red.material.opacity = 1; lr.visible = merge < 0.9; lb.visible = b > 0 && merge < 0.9; ls.visible = merge > 0.95; ls.position.set(-3.3, 1.75, 0);
    return g; };
  g.pts = () => toWorld(g, [V3(-4.1, 0.2, 0), V3(2.7, 3.3, 0)]);
  g.set({}); return g;
}

// ---------------------------------------------------------------- tug of war
export function tugRig() {
  const g = new THREE.Group();
  const rope = cyl(0.055, 0.055, 3.4, mat({ color: '#A8703A', roughness: 0.9 }), 0, 0.86, 0.25, g, 10); rope.rotation.z = Math.PI / 2; rope.userData.noSolid = true; rope.castShadow = true;
  const flag = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 3), mat({ color: '#D8343F' })); flag.rotation.z = Math.PI; flag.position.set(0, 0.7, 0.25); flag.scale.setScalar(1.6); flag.userData.noSolid = true; g.add(flag);
  const line = plane(0.08, 2.4, mat({ color: '#FFFFFF' }), g); line.rotation.x = -Math.PI / 2; line.position.set(0, 0.012, 0); line.userData.noSolid = true;
  g.set = ({ x = 0, t = 0 } = {}) => { const j = Math.sin(t * 40) * 0.006; rope.position.x = x + j; flag.position.x = x + j; return g; };
  return g;
}

// ---------------------------------------------------------------- a sand pile and a hole
export function sandRig() {
  const g = new THREE.Group(), sand = mat({ color: '#E8C98A', roughness: 0.95 });
  const pileG = new THREE.Group(); pileG.position.set(-0.55, 0, 0); g.add(pileG);
  const pile = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.42, 32), sand); pile.position.y = 0.21; pile.castShadow = pile.receiveShadow = true; pileG.add(pile); pile.name = 'sand pile';
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), mat({ color: '#6B4E2A', roughness: 1 })); hole.rotation.x = -Math.PI / 2; hole.position.set(0.55, 0.013, 0); hole.userData.noSolid = true; g.add(hole);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.05, 8, 32), sand); rim.rotation.x = Math.PI / 2; rim.position.set(0.55, 0.02, 0); rim.userData.noSolid = true; g.add(rim);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), mat({ color: '#EED7A0' })); fill.rotation.x = -Math.PI / 2; fill.position.set(0.55, 0.016, 0); fill.userData.noSolid = true; g.add(fill);
  const sparkle = new THREE.Group(); g.add(sparkle); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.04), glow('#FFF3B0', 2)); s.position.set(0.55 + Math.cos(i) * 0.5, 0.15 + (i % 2) * 0.1, Math.sin(i) * 0.3); sparkle.add(s); } sparkle.userData.noSolid = true;
  g.set = (k = 0) => { const s = Math.max(0.001, 1 - k); pile.scale.set(Math.max(0.3, s), s, Math.max(0.3, s)); pile.position.y = 0.21 * s; pileG.visible = k < 0.99;
    hole.material.color.set(k < 0.5 ? '#6B4E2A' : '#8A6A3A'); fill.scale.setScalar(Math.max(0.001, k)); rim.scale.setScalar(1 - 0.3 * k); sparkle.visible = k > 0.97; return g; };
  g.pts = () => toWorld(g, [V3(-1.0, 0, -0.45), V3(1.0, 0, 0.45), V3(-0.55, 0.45, 0)]);
  g.set(0); return g;
}

// ---------------------------------------------------------------- bright street with a bus and a plane
export function street(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#2F86E6', horizon: '#CFEFFF', ground: '#B8B8C0', r: 420 });
  const sun = sunlight(scene, E, { col: '#FFF1D6', i: 2.7, pos: [6, 12, 9], target: [0, 0, 0], box: 12, sky: '#CFE6FF', ground: '#B8B8C0', hemi: 1.3, env: 0.3 });
  clouds(scene, [[-70, 55, -250, 28], [80, 70, -300, 36]]);
  const roadT = canvasTex('hproad', 512, 256, (c) => { c.fillStyle = '#4A4E5E'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#F4EFE4'; for (let x = 0; x < 512; x += 128) c.fillRect(x, 122, 70, 12); }, [20, 1]);
  const road = plane(160, 6, mat({ map: roadT, roughness: 0.9 }), scene); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.002, -3.2); road.name = 'road';
  const path = plane(160, 3, mat({ color: '#C9C2B4', roughness: 0.9 }), scene); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.02, 1.0); path.name = 'footpath';
  box(160, 0.15, 0.2, mat({ color: '#A8A194' }), 0, 0.075, -0.25, scene);
  const shopsT = canvasTex('shops', 1024, 256, (c) => { ['#E86A5A', '#7FC7B9', '#F2C230', '#9DB2E0'].forEach((col, i) => { c.fillStyle = col; c.fillRect(i * 256, 0, 256, 256); c.fillStyle = '#CFEFFF'; c.fillRect(i * 256 + 30, 90, 196, 120); c.fillStyle = '#FFFFFF'; c.fillRect(i * 256 + 30, 30, 196, 40); }); }, [8, 1]);
  const shops = plane(160, 5, mat({ map: shopsT }), scene); shops.position.set(0, 2.5, -7.5);
  const bus = new THREE.Group(); scene.add(bus); bus.position.set(-30, 0, -3.6);
  rbox(10, 2.6, 2.4, mat({ color: '#F2C230', roughness: 0.45 }), 0, 1.65, 0, bus, 0.25).name = 'bus';
  const busWin = canvasTex('buswin', 512, 64, (c) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, 512, 64); for (let i = 0; i < 8; i++) { c.fillStyle = '#2B4A6A'; c.fillRect(8 + i * 63, 6, 54, 52); } });
  const bw = plane(9.4, 1.0, mat({ map: busWin, roughness: 0.2 }), bus); bw.position.set(0, 2.2, 1.205);
  box(10.05, 0.25, 2.45, mat({ color: '#D8343F' }), 0, 1.0, 0, bus);
  const wheels = []; [-3.4, 3.4].forEach((x) => [-1.1, 1.1].forEach((z) => { const w = cyl(0.5, 0.5, 0.3, mat({ color: '#1F1C33' }), x, 0.5, z, bus, 20); w.rotation.x = Math.PI / 2; wheels.push(w); }));
  const pl = new THREE.Group(); scene.add(pl); pl.position.set(-60, 40, -120);
  const pw = mat({ color: '#F4F4F7' }); const body = cyl(1.6, 1.6, 22, pw, 0, 0, 0, pl, 20); body.rotation.z = Math.PI / 2; box(6, 0.4, 26, pw, 0, -0.4, 0, pl); box(3, 4, 0.4, mat({ color: '#D8343F' }), -10, 2.4, 0, pl);
  const busAt = (x) => { bus.position.x = x; wheels.forEach((w) => (w.rotation.y = -x / 0.5)); };
  return { scene, sun, bus, busAt, plane: pl };
}

// ---------------------------------------------------------------- speech bubble
export function bubble(text = 'HEY!') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); p.userData.noSolid = true;
  let last = ''; p.set = (txt) => { if (txt === last) return p; last = txt; x.clearRect(0, 0, 512, 320);
    x.fillStyle = '#FFFFFF'; x.strokeStyle = INK; x.lineWidth = 12; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 150 : 120; x.lineTo(256 + Math.cos(a) * r * 1.5, 150 + Math.sin(a) * r * 0.85); } x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#D8343F'; x.font = '900 120px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 256, 152); t.needsUpdate = true; return p; };
  p.set(text); return p;
}

// ---------------------------------------------------------------- 1978 airliner cabin
export function cabin(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#E8DCC4');
  const sun = sunlight(scene, E, { col: '#FFE7C2', i: 1.8, pos: [-4, 6, 3], target: [0, 1, 0], box: 6, sky: '#F7EBD2', ground: '#8A6A4A', hemi: 1.45, env: 0.3 });
  const fill = new THREE.PointLight('#FFE2B8', 5, 8, 1.4); fill.position.set(0.5, 2.0, 1.5); scene.add(fill);
  const wallM = mat({ color: '#EFE6D2', roughness: 0.7 });
  const lw = plane(16, 2.6, wallM, scene); lw.rotation.y = Math.PI / 2; lw.position.set(-1.5, 1.3, 0); lw.name = 'cabin wall';
  const rw = plane(16, 2.6, wallM, scene); rw.rotation.y = -Math.PI / 2; rw.position.set(1.6, 1.3, 0);
  const ceil = plane(3.2, 16, mat({ color: '#F7F0DE' }), scene); ceil.rotation.x = Math.PI / 2; ceil.position.set(0.05, 2.55, 0); ceil.userData.noSolid = true;
  const bw = plane(3.2, 2.6, wallM, scene); bw.position.set(0.05, 1.3, -4.5);
  const floor = plane(4, 16, mat({ color: '#B5553A', roughness: 0.95 }), scene); floor.rotation.x = -Math.PI / 2; floor.name = 'cabin floor';
  // windows on the -x wall (y ~1.45): bright sky + an engine in the middle one
  const winT = canvasTex('cabwin', 256, 320, (c) => { c.fillStyle = '#8A7A64'; c.fillRect(0, 0, 256, 320); const gr = c.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#5AA8F0'); gr.addColorStop(1, '#D8EEFF'); c.fillStyle = gr; c.beginPath(); c.roundRect(40, 40, 176, 240, 70); c.fill(); });
  const engT = canvasTex('cabeng', 256, 320, (c) => { c.fillStyle = '#8A7A64'; c.fillRect(0, 0, 256, 320); const gr = c.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#5AA8F0'); gr.addColorStop(1, '#D8EEFF'); c.fillStyle = gr; c.beginPath(); c.roundRect(40, 40, 176, 240, 70); c.fill();
    c.save(); c.beginPath(); c.roundRect(40, 40, 176, 240, 70); c.clip(); c.fillStyle = '#C9CED6'; c.fillRect(40, 200, 220, 30); c.fillStyle = '#9AA1AC'; c.beginPath(); c.ellipse(150, 238, 70, 44, 0, 0, 7); c.fill(); c.fillStyle = '#2B2E3A'; c.beginPath(); c.ellipse(118, 238, 26, 34, 0, 0, 7); c.fill(); c.restore(); });
  const wins = []; for (let i = -3; i <= 3; i++) { const w = plane(0.42, 0.52, mat({ map: i === 0 ? engT : winT, roughness: 0.3 }), scene); w.position.set(-1.49, 1.45, i * 0.95); w.rotation.y = Math.PI / 2; w.userData.noSolid = true; wins.push(w); }
  // overhead bins
  box(0.7, 0.4, 16, mat({ color: '#D9CDB2' }), -1.05, 2.25, 0, scene).userData.noSolid = true;
  // seat rows (two seats per row on the window side), facing -z... rows face +z (towards the front at +z)
  const seatM = mat({ color: '#C8642E', roughness: 0.8 }), legM = mat({ color: '#6E7681' }), seats = [];
  for (let r = -3; r <= 3; r++) { const z = r * 0.95; [-0.95, -0.45].forEach((x) => { const s = new THREE.Group(); s.position.set(x, 0, z); scene.add(s);
      box(0.46, 0.12, 0.46, seatM, 0, 0.45, 0, s); const back = box(0.46, 0.7, 0.1, seatM, 0, 0.85, -0.22, s); back.rotation.x = -0.1; box(0.05, 0.4, 0.4, legM, -0.2, 0.2, 0, s); box(0.05, 0.4, 0.4, legM, 0.2, 0.2, 0, s);
      seats.push({ r, x, z, g: s }); }); }
  return { scene, sun, seats, seatTop: 0.51, seat: (r, x) => seats.find((s) => s.r === r && s.x === x) };
}
