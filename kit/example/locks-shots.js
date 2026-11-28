// HOW DOES A GIANT SHIP CLIMB A HILL? — the shot list (Tall Tale 3D, premium pass).
// A shot: { id, at, note, trans, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
// Running gag: rubber ducks ride up the locks with the ship (1 -> 3 -> 5 -> a whole flotilla). Bookend: S01's camera again
// at night, with the ship now at the top of the hill.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as FX from './core/fx.js';
import * as LKK from './core/lock.js';
import { Toon, PROPS } from './core/toon.js';

const { LK } = LKK;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * eio(u); };   // steady glide: never parks
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  crew: { body: '#2E8A5A', pattern: 'hivis', patCol: '#F2E33A', hat: 'hardhat', hatCol: '#F6F6F2', extra: ['mustache'] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);
const H = LK.H, LC = LK.LC;

// ── the lock timeline: water levels, gates, ship position (pure functions of film time) ──
const Z0 = -16.5, Z1 = Z0 - LC, Z2 = Z0 - 2 * LC, ZL = -118, ZA = 20;
function lockState(t) {
  const s = { lv: [0, 2 * H, 3 * H], gates: [1, 0, 0, 0], z: ZA };
  s.z = lerp(ZA, Z0, eio(clamp((t - L(1) - 0.2) / (Le(1) - L(1) + 0.2))));                       // line 1: sail into chamber 1
  s.gates[0] = 1 - eio(clamp((t - Wd('swing', 2) + 0.1) / (Wd('shut', 2) - Wd('swing', 2) + 0.35)));   // line 2: gates shut
  const f = eio(clamp((t - Wd('valve', 3) - 0.3) / (Le(5) - Wd('valve', 3) - 0.1)));                 // valve: chamber 1 up, chamber 2 down
  s.lv[0] = lerp(0, H, f); s.lv[1] = lerp(2 * H, H, f);
  s.gates[1] = eio(clamp((t - Wd('open', 6) + 0.9) / 1.2));                                        // line 6: front gates open
  s.z = t < L(7) ? s.z : lerp(Z0, Z1, eio(clamp((t - L(7)) / (Wd('step', 7) + 0.5 - L(7)))));        // line 7: sail on
  const u = clamp((t - (Wd('step', 7) + 0.5)) / (Le(7) + 0.2 - Wd('step', 7) - 0.5));               // ...then the time-lapse
  if (u > 0) {
    s.gates[1] = 1 - eio(clamp(u / 0.12));
    const a = eio(clamp((u - 0.12) / 0.2)); s.lv[1] = lerp(H, 2 * H, a); s.lv[2] = lerp(3 * H, 2 * H, a);
    s.gates[2] = eio(clamp((u - 0.33) / 0.1)) * (1 - eio(clamp((u - 0.6) / 0.06)));
    s.z = lerp(Z1, Z2, eio(clamp((u - 0.43) / 0.17)));
    const b = eio(clamp((u - 0.66) / 0.14)); s.lv[2] = lerp(s.lv[2], 3 * H, b);
    s.gates[3] = eio(clamp((u - 0.8) / 0.07));
    s.z = u > 0.86 ? lerp(Z2, ZL, eio(clamp((u - 0.86) / 0.14))) : s.z;
  }
  return s;
}
const levelAt = (s, z) => (z > -0.5 ? 0 : z > -LC ? s.lv[0] : z > -2 * LC ? s.lv[1] : z > -3 * LC ? s.lv[2] : 3 * H);
// ducks ride behind / beside the stern; how many have joined by time t (the running gag)
const DUCK_OFF = [[3.8, 10], [-3.8, 9.2], [3.8, 6.4], [-3.8, 5.4], [0, 13.6], [3.8, 2.5], [-3.8, 1.6], [2.0, 13.9], [-2.0, 13.9]];
const duckCount = (t) => (t < L(1) + 0.4 ? 0 : t < Wd('duck', 5) ? 1 : t < L(7) ? 3 : t < L(10) ? 5 : 9);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  const shoot = (scene, people, from, to, at, at2, k, look = {}, focus) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { bloom: 0.35, aperture: 0.0008, maxblur: 0.006, ...look, focus: focus ?? cam.position.distanceTo(tgt), t: gt });
  };
  const shake = (t, t0, amp = 0.06) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  let gt = 0;

  // ── sets: the flight of locks at sunset, and again at night ──
  const LS = LKK.lockSet(E, { sunset: true }), LN = LKK.lockSet(E, { night: true });
  FX.night(LN.scene, LN.sun, { keyI: 0.7 });
  [LS, LN].forEach((set) => set.scene.traverse((o) => { if (o.isMesh && o.geometry.type === 'CylinderGeometry' && o.position.x < -5 && o.position.x > -6 && o.position.z > 34) o.visible = false; }));   // no bollard in the hook lens
  const moonM = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFF4D6', toneMapped: false, fog: false })); moonM.position.set(-70, 60, 380); LN.scene.add(moonM);
  const moon2 = moonM.clone(); moon2.position.set(-150, 110, -430); LN.scene.add(moon2);
  const apply = (set, t, s = lockState(t), { ducks = duckCount(t) } = {}) => {
    set.levels(s.lv); s.gates.forEach((g, i) => set.gates[i].set(g));
    set.ship.position.set(0, levelAt(s, s.z) + Math.sin(t * 1.3) * 0.04, s.z); set.ship.rotation.z = Math.sin(t * 0.9) * 0.006;
    set.ducks.forEach((d, i) => { d.visible = i < ducks; const [dx, dz] = DUCK_OFF[i], z = s.z + dz;
      d.position.set(dx, levelAt(s, z) + Math.sin(t * 2 + i) * 0.05, z); d.rotation.y = 0.3 * Math.sin(i * 2.1); d.bob(t, i); });
    set.surf(t); set.cutaway(false); set.flow(t, 0); if (set === LN) litres.visible = pools.visible = true;
    return s;
  };
  const sunAt = (sun, x, z, box = 40) => { sun.key.target.position.set(x, 0, z); sun.key.position.set(x - 40, 26, z + 40); sun.key.target.updateMatrixWorld();
    Object.assign(sun.key.shadow.camera, { left: -box, right: box, top: box, bottom: -box }); sun.key.shadow.camera.updateProjectionMatrix(); };
  const moonAt = (sun, x, z, box = 40) => { sun.key.target.position.set(x, 0, z); sun.key.position.set(x + 30, 40, z + 20); sun.key.target.updateMatrixWorld();
    Object.assign(sun.key.shadow.camera, { left: -box, right: box, top: box, bottom: -box }); sun.key.shadow.camera.updateProjectionMatrix(); };
  const SUNSET = { tint: 0.4, tintCol: '#2A2350', warm: 0.03, bloom: 0.35 };
  const NIGHT = { tint: 0.55, tintCol: '#1D2A6B', bloom: 0.6, bloomThreshold: 0.7, exposure: 1.12 };

  const kidS = person('kid', { height: 1.4 }); LS.scene.add(kidS.group);
  const kidN = person('kid', { height: 1.4 }); LN.scene.add(kidN.group);
  // flip boards on the night set (numbers live on props)
  const litres = FX.flipBoard('MILLION LITRES', { digits: 3, w: 3.0, colA: '#2E8A8A', colB: '#3C6FB6' }); litres.position.set(-6.6, 1.5, 4.5); litres.rotation.y = 0.9; LN.scene.add(litres);
  const pools = FX.flipBoard('POOLS PER SHIP', { digits: 2, w: 3.0, colA: '#D8343F', colB: '#E8734A' }); pools.position.set(-9.8, 1.5, 10.5); pools.rotation.y = 0.75; LN.scene.add(pools);
  const boardLamp = FX.practical('lamp', { i: 1.5, dist: 5 }); boardLamp.position.set(-8.4, 1.5, 12.4); LN.scene.add(boardLamp);

  // ── the control room (night, screens glowing) ──
  const CR = WD.interior(E, { wall: '#2E4E8E', motif: '#3A5EA0', floor: '#5A4A6A', ceiling: '#1D2A6B', counterOn: false, signText: null, litter: false, bulbs: false, picture: false });
  const cr = CR.scene; CR.sun.key.intensity = 0.5; CR.sun.key.color.set('#8FA4FF');
  cr.traverse((o) => { if (o.isHemisphereLight) { o.color.set('#3A4FA8'); o.groundColor.set('#1D2A6B'); o.intensity = 0.55; } if (o.isPointLight) o.intensity = 0.8; });
  CR.window.material.color.set('#26306A');
  const desk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 1.1), WD.mat({ color: '#7A4A2E' })); desk.position.set(0, 0.45, -5.9); desk.castShadow = desk.receiveShadow = true; cr.add(desk);
  const mon = LKK.panel(2.4, 1.5); mon.position.set(0, 1.95, -6.25); mon.rotation.x = -0.08; cr.add(mon);
  const monL = new THREE.PointLight('#7FD8FF', 3, 7, 1.4); monL.position.set(0, 1.9, -5.4); cr.add(monL);
  const lampC = FX.practical('lamp', { i: 5, dist: 6 }); lampC.position.set(-1.7, 0.9, -5.8); cr.add(lampC);
  const wheel = LKK.valveWheel(0.5); wheel.position.set(2.1, 1.45, -6.75); cr.add(wheel);
  const vp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 4.2, 12), WD.mat({ color: '#3A3F4A', metalness: 0.3, roughness: 0.5 })); vp.position.set(2.1, 2.1, -6.86); vp.castShadow = true; cr.add(vp);
  const pumpsB = FX.flipBoard('PUMPS', { digits: 1, w: 1.6, colA: '#D8343F', colB: '#2E8A8A' }); pumpsB.position.set(-2.6, 0, -5.2); pumpsB.rotation.y = 0.35; pumpsB.scale.setScalar(0.85); cr.add(pumpsB);
  const motes = FX.dust(cr, 60, [-3, 3, 0.5, 3.5, -6.5, -2]);
  const crCrew = person('crew'); cr.add(crCrew.group); const crKid = person('kid', { height: 1.4 }); cr.add(crKid.group);
  const crState = (t) => { const s = lockState(t); return { lv: s.lv.map((y) => y / H), gates: s.gates, flow: t > Wd('valve', 3) && t < Le(5) ? 1 : 0, t, ship: s.z > -0.5 ? 0 : s.z > -LC ? 0.5 : s.z > -2 * LC ? 1.5 : 2.5 }; };

  // ══ 1 · "How does a giant ship climb up a hill, with no crane at all?" ══
  const S01cam = { from: V3(-4.75, 2.5, 39.0), to: V3(-4.9, 2.75, 36.9), at: V3(-4.1, 3.0, 10), at2: V3(-3.4, 9.5, -40) };
  { const s0 = cut(0), wh = Wd('hill', 0), wc = Wd('crane', 0);
    add({ id: 'S01', at: s0, note: 'sunset: Damon on the low quay with his rubber duck, the giant ship beside him, the locks stepping up the hill behind; shock on "hill" as the camera tilts up', draw(lt, d, t, blit) {
      gt = t; apply(LS, t); sunAt(LS.sun, -2, 0);
      kidS.group.visible = true; kidS.at(-5.15, 1.5, 34.2);
      const up = t > wh; kidS.set({ mood: up ? 'shock' : t > wc ? 'worried' : 'happy', armR: up ? [140, 20] : [60, 60], holdR: LKK.duckProp, v: 'duck', armL: up ? [150, 10] : [20, 10], look: [0.5, -0.8], blink: blink(t) });
      const k = mv(lt, d), p = eio(clamp((t - wh + 0.2) / 0.8));
      shoot(LS.scene, [kidS], S01cam.from, S01cam.to, mix(S01cam.at, S01cam.at2, p), null, k, { ...SUNSET, fov: 62 }, 4.5);
      blit();
    } });
    cue(s0 + 0.05, 'whoosh', { gain: 0.4 }); cue(wh, 'boing', { gain: 0.6 }); cue(wc, 'pop', { gain: 0.4 }); }

  // ══ 2 · "See, first it sails into a huge concrete box, called a lock." ══
  { const s0 = cut(1), wl = Wd('lock', 1);
    add({ id: 'S02', at: s0, note: 'high over chamber 1 at sunset: the ship glides in from the sea, Damon\'s duck bobbing behind it; push in on "lock"', draw(lt, d, t, blit) {
      gt = t; apply(LS, t); sunAt(LS.sun, 0, -10); kidS.group.visible = false;
      const k = mv(lt, d), p = eo(clamp((t - wl) / 0.5));
      shoot(LS.scene, [], V3(-17, 17, -30), mix(V3(-15, 15.5, -26), V3(-13.5, 13.5, -23), p), V3(0, 1, 2), V3(0, 1, -10), k, { ...SUNSET, fov: 55 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0, 'chug', { dur: Le(1) - s0, gain: 0.35 }); cue(L(1) + 0.5, 'plop', { gain: 0.5 }); cue(wl, 'ding', { gain: 0.5 }); }

  // ══ 3 · "Big gates swing shut behind it," ══
  { const s0 = cut(2), ws = Wd('shut', 2);
    add({ id: 'S03', at: s0, note: 'on the quay by the stern: the two red mitre gates swing together behind the ship and slam shut on "shut"', draw(lt, d, t, blit) {
      gt = t; apply(LS, t); sunAt(LS.sun, 0, 0); kidS.group.visible = false;
      const k = mv(lt, d), sk = shake(t, ws + 0.25, 0.08);
      shoot(LS.scene, [], V3(2.8, 3.4 + sk, 15.0), V3(2.2, 3.6 + sk, 12.0), V3(0, 3.2, 0), V3(0, 3.6, -1), k, { ...SUNSET, fov: 60, roll: 0.03 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(Wd('swing', 2), 'slide', { dur: ws - Wd('swing', 2) + 0.3, gain: 0.5 }); cue(ws + 0.25, 'slam', { gain: 0.8 }); cue(ws + 0.28, 'thud', { gain: 0.6 }); }

  // ══ 4 · "and then, someone opens a valve." ══
  { const s0 = cut(3), wsm = Wd('someone', 3), wv = Wd('valve', 3);
    add({ id: 'S04', at: s0, note: 'the control room at night: screens glow; a lock keeper spins the big red valve wheel on "valve"; Damon peeks in, shocked; the screen shows VALVE OPEN', draw(lt, d, t, blit) {
      gt = t; motes.update(t); lampC.flicker(t); mon.set(crState(t)); pumpsB.visible = false;
      const spin = eio(clamp((t - wv + 0.25) / 1.0)); wheel.rotation.z = -spin * Math.PI * 2.2;
      crCrew.group.visible = true; crCrew.at(1.2, 0, -5.95);
      crCrew.set({ mood: t > wv ? 'proud' : 'neutral', armR: [100 + Math.sin(spin * 9) * 18, 60], armL: [95 - Math.sin(spin * 9) * 18, 60], look: [0.7, -0.2], blink: blink(t) });
      crKid.group.visible = true; crKid.at(0.2, 0, -3.5);
      crKid.set({ mood: t > wv + 0.1 ? 'shock' : 'happy', armL: [20, 10], armR: t > wv + 0.1 ? [150, 10] : [20, 10], look: [0.8, -0.3], blink: blink(t) });
      const k = mv(lt, d);
      shoot(cr, [crCrew, crKid], V3(0.15, 1.5, -0.4), V3(0.3, 1.45, -1.0), V3(0.6, 1.3, -5.8), V3(0.75, 1.35, -6.2), k, { tint: 0.5, tintCol: '#1D2A6B', fov: 58, bloom: 0.3, aperture: 0.001 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wsm, 'tock', { gain: 0.4 }); cue(wv, 'zip', { gain: 0.4 }); cue(wv + 0.1, 'ding', { gain: 0.6 }); }

  // ══ 5 · "Water from the next step up rushes in, through tunnels under the floor," ══
  { const s0 = cut(4), wr = Wd('rushes', 4), wt = Wd('tunnels', 4);
    add({ id: 'S05', at: s0, trans: 'push', note: 'x-ray cutaway (the screen\'s diagram comes alive): water drains out of chamber 2 through a tunnel under the floor and boils up into chamber 1 under the ship', draw(lt, d, t, blit) {
      gt = t; apply(LN, t); LN.cutaway(true); LN.flow(t, clamp((t - s0) / 0.3)); moonAt(LN.sun, 0, -30); kidN.group.visible = false;
      const k = mv(lt, d);
      shoot(LN.scene, [], V3(40, 7, -18), V3(28, 3.0, -30), V3(0, 0.5, -26), V3(0, 0, -28), k, { ...NIGHT, fov: 52, aperture: 0, tint: 0.35, exposure: 1.25 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.6 }); cue(wr, 'bubbles', { dur: Le(5) - wr, gain: 0.5 }); cue(wt, 'pop', { gain: 0.4 }); }

  // ══ 6a · "and the ship just floats up with it," ══
  { const s0 = cut(5), wf = Wd('floats', 5);
    add({ id: 'S06', at: s0, note: 'worm\'s-eye from the quay edge at night: the huge red hull rises up past the wall toward the lens, floodlights glowing', draw(lt, d, t, blit) {
      gt = t; apply(LN, t); moonAt(LN.sun, 0, -16); kidN.group.visible = false;
      const k = mv(lt, d);
      shoot(LN.scene, [], V3(-5.4, 7.0, -6.2), V3(-5.3, 7.4, -7.4), V3(-1.5, 3.5, -16), V3(-1.2, 5.2, -17), k, { ...NIGHT, fov: 64, roll: -0.05 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wf, 'slide', { dur: Wd('like', 5) - wf, gain: 0.3 }); }

  // ══ 6b · "like a duck in a bath." ══
  { const s0 = Wd('like', 5) - 0.08, wd = Wd('duck', 5);
    add({ id: 'S07', at: s0, note: 'down at the water by the stern: Damon\'s rubber duck rises with the water; two more ducks pop up beside it on "duck"', draw(lt, d, t, blit) {
      gt = t; const s = apply(LN, t); moonAt(LN.sun, 0, -6); kidN.group.visible = false;
      const y = s.lv[0], k = eio(clamp(lt / d));
      shoot(LN.scene, [], V3(3.6, y + 1.3, -1.6), V3(3.3, y + 1.0, -2.2), V3(3.2, y + 0.4, -7.0), null, k, { ...NIGHT, fov: 52, aperture: 0.0014, maxblur: 0.008 }, 4.6);
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.3 }); cue(wd, 'plop', { gain: 0.6 }); cue(wd + 0.15, 'plop', { gain: 0.5 }); cue(wd + 0.3, 'chirp', { gain: 0.4 }); }

  // ══ 7 · "When the water is level with the next step, the front gates open," ══
  { const s0 = cut(6), wl = Wd('level', 6), wo = Wd('open', 6);
    add({ id: 'S08', at: s0, note: 'from above the bow at night: the water now matches the next chamber; the front gates swing open ahead', draw(lt, d, t, blit) {
      gt = t; const s = apply(LN, t); moonAt(LN.sun, 0, -30); kidN.group.visible = false;
      const k = mv(lt, d), y = s.lv[0];
      shoot(LN.scene, [], V3(-3.0, y + 11.5, -14), V3(-2.0, y + 10.5, -18.5), V3(0, y + 0.5, -36), V3(0, y + 0.5, -42), k, { ...NIGHT, fov: 60 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wl, 'ding', { gain: 0.5 }); cue(wo - 0.3, 'slide', { dur: 1.3, gain: 0.5 }); cue(wo + 0.9, 'thud', { gain: 0.4 }); }

  // ══ 8a · "and off it sails." ══
  { const s0 = cut(7);
    add({ id: 'S09', at: s0, note: 'on the quay of chamber 2: the ship glides forward through the open gates toward the lens', draw(lt, d, t, blit) {
      gt = t; apply(LN, t); moonAt(LN.sun, 0, -40); kidN.group.visible = false;
      const k = mv(lt, d);
      shoot(LN.scene, [], V3(-9.5, 14.5, -54), V3(-9.0, 14.0, -51), V3(0, 6, -30), V3(0, 6.5, -36), k, { ...NIGHT, fov: 55 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0, 'chug', { dur: 1.6, gain: 0.45 }); }

  // ══ 8b · "Step after step, all the way up." ══
  { const s0 = Wd('step', 7) - 0.06;
    add({ id: 'S10', at: s0, note: 'high crane shot over the whole flight at night: time-lapse, the water steps up, gates open and shut, the ship and its ducks climb to the lake', draw(lt, d, t, blit) {
      gt = t; apply(LN, t); moonAt(LN.sun, 0, -60, 70); kidN.group.visible = false;
      const k = mv(lt, d);
      shoot(LN.scene, [], V3(52, 44, 6), V3(44, 58, -24), V3(0, 6, -50), V3(0, 10, -80), k, { ...NIGHT, fov: 50, aperture: 0 });
      blit();
    } });
    const u0 = Wd('step', 7) + 0.5, du = Le(7) + 0.2 - u0;
    [0.06, 0.38, 0.62, 0.83].forEach((u) => cue(u0 + u * du, 'tock', { gain: 0.5 })); cue(Wd('up', 7), 'ding', { gain: 0.6 }); }

  // ══ 9 · "Here's the funny part." ══
  { const s0 = cut(8), wf = Wd('funny', 8);
    add({ id: 'S11', at: s0, note: 'Damon on the top quay under a floodlight, the lit ship behind him in the lake, cracking up', draw(lt, d, t, blit) {
      gt = t; apply(LN, t); moonAt(LN.sun, 0, -96); kidN.group.visible = true; kidN.at(-6.2, 16.5, -96.5);
      kidN.set({ mood: t > wf ? 'laugh' : 'sly', armL: [40, -60], armR: [40, -60], bob: t > wf ? Math.abs(Math.sin(t * 14)) * 10 : 0, blink: blink(t) });
      const k = mv(lt, d);
      shoot(LN.scene, [kidN], V3(-8.6, 17.9, -91.6), V3(-8.2, 17.8, -92.9), V3(-5.6, 18.25, -97.5), null, k, { ...NIGHT, fov: 56, aperture: 0.0016 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wf, 'boing', { gain: 0.6 }); }

  // ══ 10a · "There are no pumps." ══
  { const s0 = cut(9), wp = Wd('pumps', 9);
    add({ id: 'S12', at: s0, note: 'back in the control room: the PUMPS flip board flips to 0; Damon shrugs, the keeper sips his tea', draw(lt, d, t, blit) {
      gt = t; motes.update(t); lampC.flicker(t); mon.set(crState(t)); pumpsB.visible = true; pumpsB.set(t > wp ? 0 : 1);
      wheel.rotation.z = -Math.PI * 2.2;
      crCrew.group.visible = true; crCrew.at(1.9, 0, -5.5); crCrew.set({ mood: 'smug', armR: [110, 60], holdR: PROPS.cup, v: 'cup', armL: [20, 10], look: [-0.6, 0], blink: blink(t) });
      crKid.group.visible = true; crKid.at(-1.3, 0, -4.5); const sh = t > wp; crKid.set({ mood: sh ? 'shock' : 'neutral', armL: sh ? [100, 60] : [20, 10], armR: sh ? [100, 60] : [20, 10], look: [-0.6, 0], blink: blink(t) });
      const k = mv(lt, d);
      shoot(cr, [crCrew, crKid], V3(0.8, 1.5, -1.5), V3(0.2, 1.45, -2.0), V3(-1.6, 1.1, -5.0), V3(-1.4, 1.05, -5.0), k, { tint: 0.5, tintCol: '#1D2A6B', fov: 56, bloom: 0.55, aperture: 0.0012 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wp, 'tock', { gain: 0.7 }); cue(wp + 0.1, 'boing', { gain: 0.4 }); }

  // ══ 10b · "It's all gravity." ══
  { const s0 = Wd('all', 9) - 0.25, wg = Wd('gravity', 9);
    add({ id: 'S13', at: s0, note: 'x-ray cutaway again, wider: the water simply runs downhill from the higher chamber into the lower one', draw(lt, d, t, blit) {
      gt = t; const s = lockState(Wd('valve', 3) + 2.5); apply(LN, t, s, { ducks: 5 }); LN.ship.position.z = Z0; LN.cutaway(true); LN.flow(t, 1); moonAt(LN.sun, 0, -30); kidN.group.visible = false;
      const k = mv(lt, d), sk = shake(t, wg, 0.15);
      shoot(LN.scene, [], V3(52, 10 + sk, -22), V3(42, 6 + sk, -30), V3(0, 1, -30), null, k, { ...NIGHT, fov: 52, aperture: 0, tint: 0.35, exposure: 1.25 });
      blit();
    } });
    cue(wg, 'thud', { gain: 0.7 }); cue(s0, 'bubbles', { dur: Le(9) - s0, gain: 0.4 }); }

  // ══ 11a · "On one famous canal, every ship's trip" ══
  const drain = (t, a, b) => eio(clamp((t - a) / (b - a)));
  { const s0 = cut(10);
    add({ id: 'S14', at: s0, note: 'from the lake at night: the ship sits on top with its duck flotilla; the floodlit steps fall away down the hill to the moonlit sea', draw(lt, d, t, blit) {
      gt = t; apply(LN, t); moonAt(LN.sun, 0, -80, 70); kidN.group.visible = false;
      const k = mv(lt, d);
      shoot(LN.scene, [], V3(20, 42, -156), V3(8, 31, -132), V3(0, 4, -50), V3(0, 2, -30), k, { ...NIGHT, fov: 52, aperture: 0 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); }

  // ══ 11b · "sends about 200 million litres of fresh water" ══
  { const s0 = Wd('sends', 10) - 0.08, w2 = Wd('two', 10), wl = Wd('litres', 10);
    add({ id: 'S15', at: s0, note: 'down at the bottom: chamber 1 empties for the next ship, its water heading for the sea; the MILLION LITRES flip board counts up to 200', draw(lt, d, t, blit) {
      gt = t; const s = lockState(t); s.lv[0] = lerp(H, 0, drain(t, s0, Le(11))); s.gates[0] = 0; s.gates[1] = 0; apply(LN, t, s, { ducks: 0 }); LN.ship.position.z = ZL; moonAt(LN.sun, -4, 4);
      litres.set(Math.round(200 * eo(clamp((t - w2) / (wl - w2 + 0.2)))));
      kidN.group.visible = false;
      const k = mv(lt, d);
      shoot(LN.scene, [], V3(1.0, 5.2, 18.5), V3(-1.0, 4.0, 13.5), V3(-4.2, 2.6, 2.5), V3(-4.6, 2.6, 3.5), k, { ...NIGHT, fov: 58 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0, 'bubbles', { dur: Le(11) - s0, gain: 0.55 }); for (let i = 0; i < 6; i++) cue(w2 + i * (wl - w2 + 0.2) / 6, 'tock', { gain: 0.4 }); }

  // ══ 12 · "rolling downhill, into the sea." ══
  { const s0 = cut(11), ws = Wd('sea', 11);
    add({ id: 'S16', at: s0, note: 'low over the channel mouth: the current rushes out to the moonlit sea, carrying one cheeky rubber duck with it', draw(lt, d, t, blit) {
      gt = t; const s = lockState(t); s.lv[0] = lerp(H, 0, drain(t, Wd('sends', 10), Le(11))); s.gates[0] = 0; apply(LN, t, s, { ducks: 0 }); LN.ship.position.z = ZL; moonAt(LN.sun, 0, 30);
      LN.surf(t * 3);
      const dk = LN.ducks[0]; dk.visible = true; dk.position.set(1.2, 0.02, 22 + lt * 6.5); dk.rotation.y = Math.PI + 0.4; dk.bob(t * 2);
      const k = mv(lt, d);
      shoot(LN.scene, [], V3(-1.5, 1.6, 18), V3(-0.5, 1.3, 26), V3(1.0, 0.6, 30), V3(1.2, 0.5, 40), k, { ...NIGHT, fov: 58, aperture: 0.0012 }, 9);
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.6 }); cue(s0, 'slide', { dur: Le(11) - s0, gain: 0.35 }); cue(ws, 'plop', { gain: 0.5 }); }

  // ══ 13 · "That's eighty Olympic pools, per ship." ══
  { const s0 = cut(12), w8 = Wd('eighty', 12), wp = Wd('per', 12);
    add({ id: 'S17', at: s0, note: 'by a lamp on the low quay: the POOLS PER SHIP flip board rattles up to 80; Damon sweats, shocked', draw(lt, d, t, blit) {
      gt = t; const s = lockState(t); s.lv[0] = 0; s.gates[0] = 0; apply(LN, t, s, { ducks: 0 }); LN.ship.position.z = ZL; moonAt(LN.sun, -8, 10); boardLamp.flicker(t);
      pools.set(Math.round(80 * eo(clamp((t - w8 + 0.1) / 0.8))));
      kidN.group.visible = true; kidN.at(-7.2, 1.5, 12.0);
      const sh = t > w8 + 0.4; kidN.set({ mood: sh ? 'shock' : 'worried', sweat: sh ? 1 : 0, armL: sh ? [150, 10] : [30, 10], armR: sh ? [150, 10] : [30, 10], look: [-0.7, -0.3], blink: blink(t) });
      const k = mv(lt, d), sk = shake(t, wp, 0.05);
      shoot(LN.scene, [kidN], V3(-6.4, 3.2 + sk, 18.4), V3(-7.0, 2.6 + sk, 16.2), V3(-9.0, 2.1, 10.5), null, k, { ...NIGHT, fov: 58, aperture: 0.0012 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 8; i++) cue(w8 - 0.1 + i * 0.1, 'tock', { gain: 0.4 }); cue(wp, 'ding', { gain: 0.6 }); }

  // ══ 14 · "So ships don't climb hills. The water carries them up." (bookend of S01) ══
  { const s0 = cut(13), wh = Wd('hills', 13), wu = Wd('up', 13);
    add({ id: 'S18', at: s0, note: 'S01\'s camera again, now at night: the ship is way up at the top of the lit staircase with its ducks; Damon, arms crossed, smug; hard cut on "up"', draw(lt, d, t, blit) {
      gt = t; const s = lockState(t); s.lv = [0, H, 2 * H]; s.gates = [1, 1, 1, 1]; s.z = -116; apply(LN, t, s, { ducks: 9 });
      moonAt(LN.sun, -2, 20); litres.visible = pools.visible = false; kidN.group.visible = true; kidN.at(-5.15, 1.5, 34.2);
      kidN.set({ mood: t > wh ? 'smug' : 'happy', armL: [70, -110], armR: [70, -110], look: [0.5, -0.6], blink: blink(t) });
      const k = mv(lt, d);
      shoot(LN.scene, [kidN], S01cam.from, S01cam.to, S01cam.at2, mix(S01cam.at2, V3(-3.0, 11.5, -60), 1), k, { ...NIGHT, fov: 62 }, 4.5);
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wh, 'ding', { gain: 0.5 }); cue(wu, 'boing', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
