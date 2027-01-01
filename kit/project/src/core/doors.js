// Doors kit (Damon Animations, 8 Dec 2026): "How do automatic doors know you're coming?"
//   shopfront(E)   sunny supermarket entrance: pavement (y 0), facade on z = 0 with automatic glass sliding doors (opening
//                  2.4 m wide x 2.4 m high at x 0), the overhead sensor box at (0, 2.75, 0.18) with an LED, a SUPER MART sign,
//                  a bright shop interior behind, trolleys and planters.
//                  .open(k 0..1)  .led(col)  .SENSOR (world point)  .waves(t, on, reach)  .echo(from, t, on)
//                  .curtain(on, breakX, t)  (infrared beams across the threshold; beams at |x - breakX| < 0.3 light up)
//   town(E)        windy 1950s Texas main street (sepia): dusty road, wooden storefront with a swinging door that the wind keeps
//                  slamming, tumbleweeds, blowing dust, a "TEXAS 1954" sign. .t(t, wind)  .swing(a)  .DOOR (world point)
import * as THREE from 'three';
import { mat, canvasTex, sky, sunlight, clouds } from './world.js';
import { rnd, clamp } from './lib.js';
import { INK } from './toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: false });
const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, p, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const plane = (w, h, m, p) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.receiveShadow = true; if (p) p.add(q); return q; };
const label = (key, w, h, draw) => { const t = canvasTex(key, w, h, draw); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---------------------------------------------------------------- the supermarket entrance
export function shopfront(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#2F8FE6', horizon: '#CFEFFF', ground: '#CFEFFF', r: 400 });
  const rig = sunlight(scene, E, { col: '#FFF1D6', i: 2.6, pos: [6, 12, 10], target: [0, 1, 0], box: 12, sky: '#CFE6FF', ground: '#D8CCB8', hemi: 1.25, env: 0.3 });
  clouds(scene, [[-80, 60, -300, 30], [70, 70, -320, 36]]);
  const paveT = canvasTex('pave', 256, 256, (c) => { c.fillStyle = '#D9D4CA'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#BDB6AA'; c.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }, [30, 30]);
  const pave = plane(60, 60, mat({ map: paveT, roughness: 0.8 }), scene); pave.rotation.x = -Math.PI / 2; pave.name = 'pavement';
  const mat2 = mat({ color: '#2F86E6', roughness: 0.8 }); const md = plane(3.2, 1.8, mat2, scene); md.rotation.x = -Math.PI / 2; md.position.set(0, 0.01, 1.0); md.userData.noSolid = true;
  const welT = label('welcome', 512, 256, (c) => { c.fillStyle = '#2F86E6'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#FFFFFF'; c.font = '900 80px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WELCOME', 256, 132); });
  md.material = mat({ map: welT });
  // facade (wall on z = 0, with the doorway at x -1.4..1.4, y 0..2.5)
  const wallM = mat({ color: '#F4EFE4' }), trimM = mat({ color: '#3DBE6A' });
  box(9, 5, 0.4, wallM, -5.9, 2.5, -0.2, scene).name = 'shop wall'; box(9, 5, 0.4, wallM, 5.9, 2.5, -0.2, scene).name = 'shop wall'; box(2.8, 2.5, 0.4, wallM, 0, 3.75, -0.2, scene).name = 'shop wall';
  box(20.6, 0.3, 0.5, trimM, 0, 5.1, -0.2, scene).userData.noSolid = true;
  const signT = label('supermart', 1024, 200, (c) => { c.fillStyle = '#D8343F'; c.beginPath(); c.roundRect(0, 0, 1024, 200, 40); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 130px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SUPER MART', 512, 106); });
  const sg = plane(5.2, 1.0, mat({ map: signT }), scene); sg.position.set(0, 4.2, 0.02); sg.userData.noSolid = true;
  // big shop windows either side + bright interior
  [-4.6, 4.6].forEach((x) => { const w = plane(5.6, 2.8, new THREE.MeshStandardMaterial({ color: '#BFE6FF', emissive: '#FFF6E0', emissiveIntensity: 0.45, roughness: 0.1 }), scene); w.position.set(x, 1.7, 0.01); w.name = 'shop window'; });
  const inT = canvasTex('aisles', 512, 256, (c) => { c.fillStyle = '#FFF8EC'; c.fillRect(0, 0, 512, 256); const cols = ['#FF6F91', '#F2C230', '#3DBE6A', '#2F86E6', '#FF8A1E']; for (let s = 0; s < 4; s++) for (let i = 0; i < 26; i++) { c.fillStyle = cols[(i + s) % 5]; c.fillRect(i * 20 + 4, 60 + s * 44, 14, 30); } c.fillStyle = '#E6DCCB'; c.fillRect(0, 230, 512, 26); });
  const inside = plane(2.8, 2.5, mat({ map: inT, emissive: '#FFFFFF', emissiveMap: inT, emissiveIntensity: 0.5 }), scene); inside.position.set(0, 1.25, -1.6); inside.userData.noSolid = true;
  [-1, 1].forEach((s) => { const side = box(0.1, 2.5, 1.6, wallM, s * 1.4, 1.25, -0.8, scene); side.userData.noSolid = true; });
  box(2.8, 0.1, 1.6, wallM, 0, 2.5, -0.8, scene).userData.noSolid = true;
  // header + doors
  const frameM = mat({ color: '#9AA1AC', metalness: 0.5, roughness: 0.3 });
  box(3.0, 0.32, 0.36, frameM, 0, 2.62, 0.02, scene).name = 'door header';
  const glassM = new THREE.MeshStandardMaterial({ color: '#CFF0FF', transparent: true, opacity: 0.42, roughness: 0.05 });
  const leaves = [-1, 1].map((s) => { const g = new THREE.Group(); scene.add(g); const gl = box(1.22, 2.42, 0.04, glassM, 0, 1.21, 0, g); gl.name = 'glass door'; gl.castShadow = false;
    box(1.22, 0.08, 0.07, frameM, 0, 2.38, 0, g); box(1.22, 0.1, 0.07, frameM, 0, 0.05, 0, g); box(0.06, 2.42, 0.07, frameM, s * -0.58, 1.21, 0, g); box(0.06, 2.42, 0.07, frameM, s * 0.58, 1.21, 0, g); g.userData.s = s; return g; });
  // the sensor box
  const sensor = new THREE.Group(); sensor.position.set(0, 2.62, 0.25); scene.add(sensor);
  box(0.42, 0.12, 0.18, mat({ color: '#1C1C22', roughness: 0.4 }), 0, 0, 0, sensor).name = 'sensor';
  const lens = box(0.3, 0.04, 0.12, mat({ color: '#3A3E4C', roughness: 0.1, metalness: 0.4 }), 0, -0.07, 0.01, sensor); lens.userData.noSolid = true;
  const ledM = glow('#FF3040', 3); const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), ledM); led.position.set(0.16, -0.02, 0.095); sensor.add(led);
  const SENSOR = V3(0, 2.52, 0.3);
  // props
  const trolley = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const wm = mat({ color: '#C9D1DC', metalness: 0.6, roughness: 0.3 });
    box(0.55, 0.42, 0.8, new THREE.MeshStandardMaterial({ color: '#C9D1DC', metalness: 0.6, roughness: 0.3, wireframe: true }), 0, 0.75, 0, g).name = 'trolley'; box(0.6, 0.04, 0.04, mat({ color: '#D8343F' }), 0, 1.05, 0.45, g);
    [[-0.22, -0.32], [0.22, -0.32], [-0.22, 0.32], [0.22, 0.32]].forEach(([a, b]) => { const w = cyl(0.06, 0.06, 0.04, mat({ color: INK }), a, 0.06, b, g, 10); w.rotation.z = Math.PI / 2; }); void wm; return g; };
  trolley(-4.2, 1.4, 0.3); trolley(-3.5, 1.5, 0.25); trolley(-2.8, 1.6, 0.2);
  [[-2.1, 0.6], [2.1, 0.6]].forEach(([x, z]) => { cyl(0.38, 0.3, 0.6, mat({ color: '#FFFFFF' }), x, 0.3, z, scene, 16).name = 'planter'; const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), mat({ color: '#3DBE6A' })); b.position.set(x, 1.0, z); b.castShadow = true; scene.add(b); b.name = 'bush'; });
  // radar shells (from the sensor), echo rings (back to it), IR curtain
  const NS = 5, shells = []; for (let i = 0; i < NS; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.42), new THREE.MeshBasicMaterial({ color: '#00B8E6', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); s.position.copy(SENSOR); s.userData.noSolid = true; s.visible = false; scene.add(s); shells.push(s);
    const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 64, Math.PI), glow('#00E0FF', 2.5)); r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI; s.add(r); }
  const NE = 4, echoes = []; for (let i = 0; i < NE; i++) { const e = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 48), glow('#FFD45A', 2.5)); e.userData.noSolid = true; e.visible = false; scene.add(e); echoes.push(e); }
  const NB = 9, beams = []; for (let i = 0; i < NB; i++) { const x = -1.2 + (i / (NB - 1)) * 2.4; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.45, 6), glow('#FF2A3A', 1.5)); b.position.set(x, 1.24, 0.35); b.userData.noSolid = true; b.visible = false; scene.add(b); const sp = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), glow('#FF2A3A', 2)); sp.rotation.x = -Math.PI / 2; sp.position.set(x, 0.015, 0.35); sp.userData.noSolid = true; sp.visible = false; scene.add(sp); beams.push([b, sp, x]); }
  const ev = new THREE.Vector3();
  return { scene, rig, SENSOR, sensor, leaves,
    open: (k) => leaves.forEach((g) => (g.position.x = g.userData.s * (0.61 + k * 1.15))),
    led: (col) => { ledM.color.set(col); ledM.emissive.set(col); },
    waves: (t, on = 1, reach = 4.5) => shells.forEach((s, i) => { const u = (t * 0.9 + i / NS) % 1; s.visible = on > 0.01; s.scale.setScalar(0.2 + u * reach); s.material.opacity = 0.32 * (1 - u * 0.8) * on; }),
    echo: (from, t, on = 1) => echoes.forEach((e, i) => { const u = (t * 1.4 + i / NE) % 1; e.visible = on > 0.01; ev.copy(from).lerp(SENSOR, u); e.position.copy(ev); e.lookAt(SENSOR); e.scale.setScalar((0.35 - u * 0.25) * on + 0.001); }),
    curtain: (on, breakX = 99, t = 0) => beams.forEach(([b, sp, x]) => { b.visible = sp.visible = on > 0.01; const hit = Math.abs(x - breakX) < 0.3; b.material.emissiveIntensity = (hit ? 5 : 1.2 + Math.sin(t * 8 + x * 3) * 0.3) * on; b.scale.x = b.scale.z = hit ? 2.2 : 1; sp.scale.setScalar(hit ? 2 : 1); }) };
}

// ---------------------------------------------------------------- windy 1950s Texas street (sepia)
export function town(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#E8C98E'); scene.fog = new THREE.Fog('#E8C98E', 14, 60);
  const rig = sunlight(scene, E, { col: '#FFE6B8', i: 2.6, pos: [8, 12, 8], target: [0, 1, 0], box: 12, sky: '#FFE6B8', ground: '#C9A66A', hemi: 1.3, env: 0.25 });
  const dirtT = canvasTex('dirt', 256, 256, (c) => { c.fillStyle = '#D9B47A'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { c.fillStyle = rnd(i) > 0.5 ? 'rgba(255,240,200,0.3)' : 'rgba(140,100,50,0.25)'; c.fillRect(rnd(i * 3) * 256, rnd(i * 7) * 256, 4, 3); } }, [30, 30]);
  const road = plane(80, 80, mat({ map: dirtT, roughness: 0.95 }), scene); road.rotation.x = -Math.PI / 2; road.name = 'road';
  const woodT = canvasTex('wood', 256, 256, (c) => { c.fillStyle = '#A8723E'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#8A5A2E'; c.lineWidth = 4; for (let y = 0; y < 256; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); } }, [3, 2]);
  const wood = mat({ map: woodT, roughness: 0.9 });
  // storefront on z = 0 with a door opening at x 0 (1.1 wide)
  box(5, 4.4, 0.3, wood, -2.85, 2.2, -0.15, scene).name = 'store wall'; box(5, 4.4, 0.3, wood, 2.85, 2.2, -0.15, scene).name = 'store wall'; box(1.2, 2.1, 0.3, wood, 0, 3.35, -0.15, scene).name = 'store wall';
  const porch = box(11, 0.2, 2.2, wood, 0, 0.1, 1.0, scene); porch.name = 'porch';
  [-5, -2, 2, 5].forEach((x) => cyl(0.08, 0.08, 3.4, wood, x, 1.8, 2.0, scene, 8).name = 'porch post'); box(11, 0.15, 2.4, wood, 0, 3.55, 1.0, scene).name = 'porch roof';
  const st = label('general', 1024, 200, (c) => { c.fillStyle = '#F4E4C0'; c.fillRect(0, 0, 1024, 200); c.strokeStyle = '#5A3A1E'; c.lineWidth = 16; c.strokeRect(8, 8, 1008, 184); c.fillStyle = '#5A3A1E'; c.font = '900 110px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GENERAL STORE', 512, 106); });
  const sgn = plane(5, 0.98, mat({ map: st }), scene); sgn.position.set(0, 4.1, 0.02); sgn.userData.noSolid = true;
  const tx = label('texas', 512, 256, (c) => { c.fillStyle = '#F4E4C0'; c.fillRect(0, 0, 512, 256); c.strokeStyle = '#5A3A1E'; c.lineWidth = 14; c.strokeRect(7, 7, 498, 242); c.fillStyle = '#5A3A1E'; c.font = '900 96px Georgia'; c.textAlign = 'center'; c.fillText('TEXAS', 256, 120); c.font = '800 66px Georgia'; c.fillText('1954', 256, 205); });
  const post = new THREE.Group(); post.position.set(-3.6, 0, 3.4); scene.add(post); cyl(0.06, 0.06, 2.2, wood, 0, 1.1, 0, post, 8).name = 'sign post'; const tp = plane(1.2, 0.6, mat({ map: tx, side: THREE.DoubleSide }), post); tp.position.y = 2.0; tp.rotation.y = 0.35; tp.name = 'texas sign';
  // swing door hinged at x -0.55
  const hinge = new THREE.Group(); hinge.position.set(-0.55, 0.2, 0.02); scene.add(hinge);
  const door = box(1.08, 2.0, 0.06, mat({ color: '#6A3A1E', roughness: 0.8 }), 0.54, 1.0, 0, hinge); door.name = 'swing door';
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat({ color: '#C9A13B', metalness: 0.7 })); knob.position.set(0.95, 1.0, 0.06); hinge.add(knob); knob.userData.noSolid = true;
  const pane = plane(0.6, 0.7, new THREE.MeshStandardMaterial({ color: '#F4E4C0', emissive: '#F4E4C0', emissiveIntensity: 0.3 }), hinge); pane.position.set(0.54, 1.45, 0.035); pane.userData.noSolid = true;
  // dust + tumbleweeds
  const ND = 160, dust = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#FFF1D0', transparent: true, opacity: 0.6, depthWrite: false }), ND); dust.userData.noSolid = true; dust.frustumCulled = false; scene.add(dust);
  const tws = []; for (let i = 0; i < 3; i++) { const tw = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), new THREE.MeshStandardMaterial({ color: '#9A7A4A', wireframe: true })); tw.userData.noSolid = true; scene.add(tw); tws.push(tw); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sv = V3(1, 1, 1);
  return { scene, rig, DOOR: V3(0, 1.1, 0.3),
    swing: (a) => { hinge.rotation.y = -a; },
    t: (t, wind = 1) => { for (let i = 0; i < ND; i++) { const u = (t * (0.5 + rnd(i) * 0.6) * wind + rnd(i * 3)) % 1; m4.compose(V3(-10 + u * 20, 0.2 + rnd(i * 5) * 3.2, -1 + rnd(i * 7) * 6), q, sv.set(0.35 + rnd(i) * 0.4, 0.02, 0.02)); dust.setMatrixAt(i, m4); } dust.instanceMatrix.needsUpdate = true;
      tws.forEach((tw, i) => { const u = (t * 0.25 * wind + i / 3) % 1; tw.position.set(-9 + u * 18, 0.35 + Math.abs(Math.sin(t * 5 + i)) * 0.4, 2.4 + i * 1.3); tw.rotation.z = -t * 6; }); } };
}
