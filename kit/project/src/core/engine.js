// Renderer + cartoon-film look (Damon Animations kit, "premium" pass, 27 Nov 2026).
//   const E = makeEngine(canvas)   ·   E.render(scene, camera, { bloom, focus, aperture, maxblur, ink, grade... })
// What it adds over the stock engine (from the reference study):
//   - INK: every 3D object gets a drawn outline (silhouettes AND creases), found from the depth buffer, so sets and
//     machines match the inked 2D people. look.ink = 0 turns it off; look.inkWidth (px at 1080 wide), look.inkCol.
//   - GRADE: shadows tinted toward navy/plum (never neutral grey), gentle S-curve so whites stay clean and darks go
//     deep, light film grain and vignette. look.tint (0..1), look.tintCol, look.contrast, look.grain, look.vignette.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const W = 1080, H = 1920;
/** render quality from the URL: ?res=0.6 renders 3D at 60% size (upscaled), ?aa=0 turns MSAA off, ?shadow=1024 */
const Q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export const RES = +(Q.get('res') || 1), AA = +(Q.get('aa') ?? 4), SHADOW = +(Q.get('shadow') || 2048);

// Outline from depth: the Laplacian of INVERSE depth is zero on any flat surface (1/z is affine in screen space for a
// plane), so it lights up only at silhouettes and creases. Lines fade a little with distance, like a pen drawing.
const INK = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uNear: { value: 0.05 }, uFar: { value: 800 },
    uInk: { value: new THREE.Color('#1F1C33') }, uWidth: { value: 1.2 }, uStr: { value: 0.9 }, uLo: { value: 0.006 }, uHi: { value: 0.022 }, uAO: { value: 0 }, uDbg: { value: +(Q.get('inkdbg') || 0) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse, tDepth; uniform vec2 uRes; uniform float uNear, uFar, uWidth, uStr, uLo, uHi, uDbg, uAO; uniform vec3 uInk; varying vec2 vUv;
    float lin(vec2 p){ float d = texture2D(tDepth, p).r; float z = d * 2.0 - 1.0; return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear)); }
    float edge(vec2 px, float c){
      float l = lin(vUv - vec2(px.x, 0.0)), r = lin(vUv + vec2(px.x, 0.0)), u = lin(vUv + vec2(0.0, px.y)), d = lin(vUv - vec2(0.0, px.y));
      float ic = 1.0 / c; float lap = abs(1.0 / l + 1.0 / r + 1.0 / u + 1.0 / d - 4.0 * ic) / ic;
      float sil = max(max(abs(l - c), abs(r - c)), max(abs(u - c), abs(d - c))) / min(c, min(min(l, r), min(u, d)));
      return max(smoothstep(uLo, uHi, lap), smoothstep(0.2, 0.5, sil)); }
    void main(){ vec4 col = texture2D(tDiffuse, vUv); vec2 px = uWidth / uRes; float c = lin(vUv);
      float e = max(edge(px, c), edge(px * 0.5, c));
      e *= 1.0 - 0.55 * smoothstep(35.0, 220.0, c);
      e *= 1.0 - smoothstep(260.0, 420.0, c);   // no ink at the far clip (big sea / seabed planes would draw a stray horizon line)
      if (uAO > 0.01) { float o = 0.0; for (int i = 0; i < 12; i++) { float a = float(i) * 2.4, r = (4.0 + 2.6 * float(i)) * uRes.x / 1080.0 * clamp(4.0 / c, 0.4, 2.0); float dz = c - lin(vUv + vec2(cos(a), sin(a)) * r / uRes); o += smoothstep(0.01, 0.05, dz) * (1.0 - smoothstep(0.18, 0.5, dz)); } col.rgb *= 1.0 - 0.42 * uAO * smoothstep(0.1, 0.8, o / 12.0); }
      col.rgb = mix(col.rgb, uInk, e * uStr); gl_FragColor = col; if (uDbg > 0.5) gl_FragColor = vec4(vec3(c / 60.0), 1.0); if (uDbg > 1.5) gl_FragColor = vec4(texture2D(tDiffuse, vUv).rgb, 1.0); }`,
};
class InkPass extends ShaderPass {
  constructor() { super(INK); }
  render(renderer, writeBuffer, readBuffer, dt, mask) { this.uniforms.tDepth.value = readBuffer.depthTexture; super.render(renderer, writeBuffer, readBuffer, dt, mask); }
}

const GRADE = {
  uniforms: { tDiffuse: { value: null }, uVig: { value: 0.22 }, uGrain: { value: 0.018 }, uTime: { value: 0 }, uWarm: { value: 0.0 }, uSat: { value: 1.08 },
    uTint: { value: 0.35 }, uTintCol: { value: new THREE.Color('#2A2350') }, uCon: { value: 0.25 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uVig, uGrain, uTime, uWarm, uSat, uTint, uCon; uniform vec3 uTintCol; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime * 7.13) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = vUv - 0.5; d.x *= 0.5625;
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      c.rgb = mix(c.rgb, c.rgb * 0.6 + uTintCol * 0.55, uTint * pow(1.0 - clamp(l, 0.0, 1.0), 2.2));   // coloured shadows
      c.rgb = mix(c.rgb, c.rgb * c.rgb * (3.0 - 2.0 * c.rgb), uCon);                                      // S-curve
      c.rgb *= 1.0 - uVig * smoothstep(0.25, 0.75, length(d) * 1.4);
      c.rgb += (h(vUv * 1000.0) - 0.5) * uGrain; c.r += uWarm * 0.5; c.b -= uWarm * 0.5;
      l = dot(c.rgb, vec3(0.299, 0.587, 0.114)); c.rgb = mix(vec3(l), c.rgb, uSat); gl_FragColor = c; }`,
};

export function makeEngine(canvas, { w = W, h = H, samples = 4, shadowSize = 2048 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h, false); renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer), envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples });
  rt.depthTexture = new THREE.DepthTexture(w, h); rt.depthTexture.type = THREE.UnsignedIntType;
  renderer.userData = { shadowSize };
  const composer = new EffectComposer(renderer, rt); composer.setSize(w, h);
  [composer.renderTarget1, composer.renderTarget2].forEach((t) => { t.depthTexture = new THREE.DepthTexture(w, h); t.depthTexture.type = THREE.UnsignedIntType; });   // each target its OWN depth texture (a shared one is a feedback loop)
  const rp = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera()); composer.addPass(rp);
  const ink = new InkPass(); ink.uniforms.uRes.value.set(w, h); composer.addPass(ink);
  const bokeh = new BokehPass(rp.scene, rp.camera, { focus: 3, aperture: 0.002, maxblur: 0.008 }); composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.35, 0.6, 0.85); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GRADE); composer.addPass(grade);
  const sc = w / 1080;                                                   // keep line width constant across ?res
  return {
    renderer, envMap, composer,
    render(scene, camera, look = {}) {
      rp.scene = scene; rp.camera = camera; bokeh.scene = scene; bokeh.camera = camera;
      ink.enabled = (look.ink ?? 1) > 0 && !Q.has('noink'); ink.uniforms.uStr.value = look.ink ?? 0.9; ink.uniforms.uWidth.value = Math.max(1.2, (look.inkWidth ?? 3.0) * sc);
      ink.uniforms.uAO.value = look.ao ?? 0; ink.uniforms.uNear.value = camera.near; ink.uniforms.uFar.value = camera.far; ink.uniforms.uInk.value.set(look.inkCol || '#1F1C33');
      bokeh.enabled = (look.aperture ?? 0.0015) > 0;
      bokeh.uniforms.focus.value = look.focus ?? 3; bokeh.uniforms.aperture.value = look.aperture ?? 0.0015; bokeh.uniforms.maxblur.value = look.maxblur ?? 0.006;
      bloom.strength = look.bloom ?? 0.3; bloom.threshold = look.bloomThreshold ?? 0.85; bloom.radius = 0.6;
      renderer.toneMappingExposure = look.exposure ?? 1.0;
      const G = grade.uniforms;
      G.uVig.value = look.vignette ?? 0.22; G.uGrain.value = look.grain ?? 0.018; G.uSat.value = look.sat ?? 1.08; G.uWarm.value = look.warm ?? 0.0; G.uTime.value = look.t ?? 0;
      G.uTint.value = look.tint ?? 0.35; G.uCon.value = look.contrast ?? 0.25; G.uTintCol.value.set(look.tintCol || '#2A2350');
      composer.render();
    },
  };
}
/** the default light rig: warm key with soft shadow, cool fill, rim, sky/ground bounce. Returns { key, rim, group } */
export function lightRig(scene, { key = '#FFE2C2', keyI = 3.2, keyPos = [2.5, 4, 3], rimCol = '#BFD8FF', rimI = 2.2, sky = '#FFF4E6', ground = '#8C6E55', hemiI = 0.9, shadowBox = 3, target = [0, 1, 0] } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const k = new THREE.DirectionalLight(key, keyI); k.position.set(...keyPos); k.target.position.set(...target); k.castShadow = true;
  k.shadow.mapSize.set(SHADOW, SHADOW); k.shadow.bias = -0.0004; k.shadow.normalBias = 0.02; k.shadow.radius = 6;
  Object.assign(k.shadow.camera, { left: -shadowBox, right: shadowBox, top: shadowBox, bottom: -shadowBox, near: 0.1, far: 20 }); k.shadow.camera.updateProjectionMatrix();
  g.add(k, k.target);
  const r = new THREE.DirectionalLight(rimCol, rimI); r.position.set(-3, 3, -3); g.add(r);
  g.add(new THREE.HemisphereLight(sky, ground, hemiI));
  return { key: k, rim: r, group: g };
}
export function camera(fov = 30) { return new THREE.PerspectiveCamera(fov, W / H, 0.05, 800); }
