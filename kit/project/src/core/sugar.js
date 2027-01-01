// shared 3D primitives (recovered)
import * as THREE from 'three';
import { SHADOW } from './engine.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const std = (color, roughness = 0.75, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
export const add = (geo, m, x, y, z, p, name) => { const b = new THREE.Mesh(geo, m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (name) b.name = name; p.add(b); return b; };
export const ns = (o) => { o.traverse((c) => { c.userData.noSolid = true; c.userData.noOcclude = true; }); return o; };
export const box = (w, h, d, m, x, y, z, p, name) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, p, name);
export const cyl = (a, b, h, m, x, y, z, p, name, s = 20) => add(new THREE.CylinderGeometry(a, b, h, s), m, x, y, z, p, name);
export function rbox(w, h, d, r, m, x, y, z, p, name) {   // soft box: rounded in the w-h face, bevelled in depth
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r, R = Math.min(r, d / 2 - 0.001);
  const W = w / 2 - R, H = h / 2 - R, q = Math.max(0.001, r * 0.8); s.moveTo(-W + q, -H); s.lineTo(W - q, -H); s.quadraticCurveTo(W, -H, W, -H + q); s.lineTo(W, H - q); s.quadraticCurveTo(W, H, W - q, H); s.lineTo(-W + q, H); s.quadraticCurveTo(-W, H, -W, H - q); s.lineTo(-W, -H + q); s.quadraticCurveTo(-W, -H, -W + q, -H);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * R, bevelEnabled: true, bevelSize: R, bevelThickness: R, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * R) / 2); return add(g, m, x, y, z, p, name);
}
export const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.ctx = x; t.redraw = (f) => { f(x, w, h); t.needsUpdate = true; }; return t; };
export const lights = (g, { key = '#FFDDA8', ki = 2.0, sky = '#CFE6FF', gr = '#A87858', hi = 0.5, x = 0, pos = [-2.6, 5.2, 4.2] } = {}) => { const k = new THREE.DirectionalLight(key, ki); k.position.set(x + pos[0], pos[1], pos[2]); k.target.position.set(x, 0.8, -1.4); k.castShadow = true; k.shadow.mapSize.set(SHADOW, SHADOW); Object.assign(k.shadow.camera, { left: -3.6, right: 3.6, top: 4, bottom: -4, near: 0.5, far: 16 }); k.shadow.bias = -0.0004; k.shadow.normalBias = 0.02; k.shadow.radius = 5; g.add(k, k.target, new THREE.HemisphereLight(sky, gr, hi)); return k; };
export const plane = (w, h, m, x, y, z, p, n) => add(new THREE.PlaneGeometry(w, h), m, x, y, z, p, n);
