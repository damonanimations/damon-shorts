// Mood + in-world text kit for Tall Tale 3D (premium pass, 27 Nov 2026, from the reference study).
// Light you can SEE the source of, atmosphere, and numbers that live on props instead of floating tags.
//   practical(kind, { col, i, dist, shadow })  -> 'lantern' | 'candle' | 'bulb' | 'lamp' (table lamp) | 'screen' glowing prop
//                                                 with a real PointLight; .flicker(t) for flames. Base at y 0.
//   windowGlow(w, h, col)                       -> a glowing window pane (night interiors seen from outside, or a lit window)
//   shaft(w, h, col, a)                         -> a soft additive light beam plane (window light across a wall/floor)
//   dust(scene, n, [x0,x1,y0,y1,z0,z1], col)   -> floating motes; .update(t)
//   flipBoard(title, { digits, w, colA, colB }) -> a wooden sign with flip numbers; .set(n) (e.g. YEARS AT WAR 099 -> 100)
//   calendar()                                  -> a tear-off wall calendar; .set(month, weekday, day, tear 0..1)
//   phone()                                     -> a hand-sized phone; .set({ title, big, lines, icon }) draws its screen
//   night(scene, sun, { moon })                 -> retints a set's lights for night: deep ultramarine fill, moon key
import * as THREE from 'three';
import { mat, canvasTex } from './world.js';

const INK = '#1F1C33';
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const glow = (col, i = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, toneMapped: true });
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function practical(kind = 'lantern', { col = '#FFB04A', i = 6, dist = 7, shadow = false } = {}) {
  const g = new THREE.Group(), dk = mat({ color: '#2B2B33', roughness: 0.5, metalness: 0.3 });
  let flame, at;
  if (kind === 'lantern') { cyl(0.16, 0.18, 0.06, dk, 0, 0.03, 0, g); cyl(0.12, 0.12, 0.3, glow(col, 2.5), 0, 0.21, 0, g); cyl(0.15, 0.1, 0.08, dk, 0, 0.4, 0, g); const h = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 6, 16, Math.PI), dk); h.position.y = 0.45; g.add(h); at = 0.22; }
  if (kind === 'candle') { cyl(0.12, 0.14, 0.03, mat({ color: '#C9A13B', metalness: 0.6, roughness: 0.3 }), 0, 0.015, 0, g); cyl(0.045, 0.045, 0.22, mat({ color: '#F4EFE4' }), 0, 0.14, 0, g); flame = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), glow('#FFC15A', 4)); flame.scale.y = 1.8; flame.position.y = 0.3; g.add(flame); at = 0.3; }
  if (kind === 'bulb') { cyl(0.01, 0.01, 0.6, dk, 0, 0.3, 0, g, 6); const s = cyl(0.22, 0.05, 0.16, mat({ color: '#2E8A8A' }), 0, -0.05, 0, g); s.castShadow = false; const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), glow(col, 4)); b.position.y = -0.14; g.add(b); at = -0.2; }   // hangs DOWN from its origin (ceiling)
  if (kind === 'lamp') { cyl(0.12, 0.14, 0.05, dk, 0, 0.025, 0, g); cyl(0.025, 0.025, 0.4, dk, 0, 0.22, 0, g, 8); const sh = cyl(0.12, 0.2, 0.22, new THREE.MeshStandardMaterial({ color: '#F2E6CF', emissive: col, emissiveIntensity: 0.9, side: THREE.DoubleSide }), 0, 0.5, 0, g, 18); sh.material.side = THREE.DoubleSide; at = 0.45; }
  if (kind === 'screen') { box(0.5, 0.34, 0.03, dk, 0, 0.2, 0, g); box(0.46, 0.3, 0.005, glow(col, 1.6), 0, 0.2, 0.017, g); at = 0.2; }
  const light = new THREE.PointLight(col, i, dist, 1.6); light.position.y = at; light.castShadow = shadow; if (shadow) { light.shadow.mapSize.set(512, 512); light.shadow.bias = -0.002; } g.add(light);
  g.light = light; g.base = i;
  g.flicker = (t) => { const f = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7.3 + 1); light.intensity = g.base * f; if (flame) flame.scale.set(1 + 0.1 * Math.sin(t * 31), 1.8 + 0.25 * Math.sin(t * 17), 1); };
  return g;
}

export function windowGlow(w = 1, h = 1.2, col = '#FFC46A') {
  const t = canvasTex('wg' + col, 128, 160, (c) => { const gr = c.createRadialGradient(64, 80, 10, 64, 80, 110); gr.addColorStop(0, '#FFF3C8'); gr.addColorStop(1, col); c.fillStyle = gr; c.fillRect(0, 0, 128, 160); c.fillStyle = '#3A2A3A'; c.fillRect(60, 0, 8, 160); c.fillRect(0, 76, 128, 8); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: '#FFFFFF', emissiveMap: t, emissiveIntensity: 1.4 }));
}

export function shaft(w = 2, h = 4, col = '#FFE7A8', a = 0.35) {
  const t = canvasTex('shaft', 64, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 256); const g2 = c.createLinearGradient(0, 0, 64, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.2, 'rgba(0,0,0,0)'); g2.addColorStop(0.8, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g2; c.fillRect(0, 0, 64, 256); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: col, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  m.geometry.translate(0, -h / 2, 0); return m;   // hangs from its top edge (the window); rotate to aim it
}

let moteTex = null;
export function dust(scene, n = 60, [x0, x1, y0, y1, z0, z1] = [-2, 2, 0.3, 2.5, -2, 2], col = '#FFE9B8') {
  if (!moteTex) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); moteTex = new THREE.CanvasTexture(c); }
  const list = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: moteTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); list.push(s); }
  return { list, update(t, on = 1) { list.forEach((s, i) => { const ph = rnd(i) * 6.28; s.visible = on > 0;
    s.position.set(x0 + rnd(i * 1.3) * (x1 - x0) + Math.sin(t * 0.3 + ph) * 0.15, y0 + ((rnd(i * 2.7) + t * 0.02) % 1) * (y1 - y0), z0 + rnd(i * 4.1) * (z1 - z0) + Math.cos(t * 0.25 + ph) * 0.15);
    const sc = 0.03 + rnd(i * 5) * 0.04; s.scale.set(sc, sc, 1); s.material.opacity = on * (0.35 + 0.35 * Math.sin(t * 1.5 + ph)); }); } };
}

/** a wooden sign with a coloured title strip and flip-number cards. .set(n) */
export function flipBoard(title = 'DAYS', { digits = 3, w = 2.4, colA = '#D8343F', colB = '#2E8A8A' } = {}) {
  const g = new THREE.Group(), wood = mat({ color: '#8A5A36', roughness: 0.8 });
  [-w / 2 + 0.15, w / 2 - 0.15].forEach((x) => box(0.14, 2.6, 0.14, wood, x, 1.3, -0.08, g));
  box(w, 1.3, 0.1, wood, 0, 1.9, 0, g);
  const tt = canvasTex('fbt' + title, 512, 96, (c) => { c.fillStyle = colA; c.fillRect(0, 0, 256, 96); c.fillStyle = colB; c.fillRect(256, 0, 256, 96); c.fillStyle = '#FFFFFF'; c.font = '700 64px Caladea, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, 256, 52); });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 96 / 512), mat({ map: tt })); strip.position.set(0, 2.4, 0.06); g.add(strip);
  const cv = document.createElement('canvas'); cv.width = 128 * digits; cv.height = 160; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const cards = new THREE.Mesh(new THREE.PlaneGeometry(0.42 * digits, 0.52), mat({ map: tex })); cards.position.set(0, 1.75, 0.06); g.add(cards);
  let last = null;
  g.set = (n) => { const s = String(Math.max(0, Math.round(n))).padStart(digits, '0').slice(-digits); if (s === last) return g; last = s; const c = cv.getContext('2d');
    c.fillStyle = '#2B2B33'; c.fillRect(0, 0, cv.width, 160);
    [...s].forEach((ch, i) => { const x = i * 128; c.fillStyle = '#F4EFE4'; c.fillRect(x + 8, 8, 112, 144); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(x + 8, 8, 112, 144); c.fillStyle = '#C9C2B5'; c.fillRect(x + 8, 78, 112, 4); c.fillStyle = INK; c.font = '700 120px Caladea, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x + 64, 86); });
    tex.needsUpdate = true; return g; };
  g.set(0); return g;
}

/** tear-off wall calendar. .set(month, weekday, day, tear 0..1 = the old page peeling away) */
export function calendar() {
  const g = new THREE.Group();
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 300; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const draw = (c, m, wd, d) => { c.fillStyle = '#FAF6EE'; c.fillRect(0, 0, 256, 300); c.fillStyle = '#E8473A'; c.fillRect(0, 0, 256, 70); c.fillStyle = '#FFFFFF'; c.font = '800 48px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(m, 128, 38);
    c.fillStyle = '#E8473A'; c.font = '800 44px Inter'; c.fillText(wd, 128, 110); c.fillStyle = INK; c.font = '900 120px Inter'; c.fillText(String(d), 128, 210); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(3, 3, 250, 294); };
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.7), mat({ map: tex })); g.add(page);
  const cv2 = document.createElement('canvas'); cv2.width = 256; cv2.height = 300; const tex2 = new THREE.CanvasTexture(cv2); tex2.colorSpace = THREE.SRGBColorSpace;
  const hinge = new THREE.Group(); hinge.position.y = 0.35; g.add(hinge); const old = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.7), mat({ map: tex2, side: THREE.DoubleSide })); old.position.set(0, -0.35, 0.004); hinge.add(old);
  let key = '';
  g.set = (m, wd, d, tear = 1, prev = null) => { const k = [m, wd, d].join('|'); if (k !== key) { key = k; draw(cv.getContext('2d'), m, wd, d); tex.needsUpdate = true; const p = prev || [m, wd, d - 1]; draw(cv2.getContext('2d'), ...p); tex2.needsUpdate = true; }
    old.visible = tear < 1; hinge.rotation.x = -tear * 1.4; hinge.position.z = tear * 0.05; old.position.x = tear * 0.2; return g; };
  g.set('NOV', 'FRI', 18, 1); return g;
}

/** a phone (hand prop or close-up). .set({ title, big, lines, icon }) */
export function phone() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8, 0.04), mat({ color: '#1C1C22', roughness: 0.3 })); g.add(body);
  const cv = document.createElement('canvas'); cv.width = 360; cv.height = 740; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.74), new THREE.MeshBasicMaterial({ map: tex, color: '#C4C8D0' })); scr.position.z = 0.021; g.add(scr);   // self-lit screen, true colours (no bloom blow-out)
  let key = '';
  g.set = ({ title = 'Inbox (0)', big = '', lines = [], icon = null } = {}) => { const k = JSON.stringify([title, big, lines, !!icon]); if (k === key) return g; key = k; const c = cv.getContext('2d');
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 360, 740); c.fillStyle = INK; c.font = '600 22px Inter'; c.fillText('9:41', 24, 40);
    c.font = '800 40px Inter'; c.fillText(title, 24, 120);
    if (big) { c.font = '900 110px Inter'; c.textAlign = 'center'; c.fillText(big, 180, 380); c.textAlign = 'left'; }
    if (icon) { c.save(); c.translate(180, 330); icon(c); c.restore(); }
    c.fillStyle = '#6A6A74'; c.font = '600 26px Inter'; lines.forEach((l, i) => c.fillText(l, 24, 520 + i * 40));
    tex.needsUpdate = true; return g; };
  g.set({}); return g;
}

/** turn a day set into night: deep ultramarine ambient, a cool moon key, darker sky colour (pair with practical lights) */
export function night(scene, sun, { moon = '#9FB4FF', ambient = '#1D2A6B', keyI = 0.9 } = {}) {
  sun.key.color.set(moon); sun.key.intensity = keyI; if (sun.rim) sun.rim.intensity = 0.6;
  scene.traverse((o) => { if (o.isHemisphereLight) { o.color.set('#3A4FA8'); o.groundColor.set(ambient); o.intensity = 0.55; } });
  scene.environmentIntensity = 0.08;
  scene.traverse((o) => { const u = o.material && o.material.uniforms;
    if (u && u.top && u.hor) { u.top.value.set('#0E1446'); u.hor.value.set('#3B3F8F'); if (u.gnd) u.gnd.value.set('#20255A'); }   // the sky dome
    if (o.isSprite && o.material.toneMapped === false) o.material.color.set('#7E86B8'); });                                  // clouds
  return scene;
}
