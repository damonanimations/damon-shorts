// HOW DO THEY GET CARS INTO SHOPPING MALLS? — shot list (Tall Tale 3D, Akira's ElevenLabs voice, s35 sim75).
// Frame 1: a car INSIDE a mall, bigger than every door; Rex already in it cranking the key: "Why won't it START?!"
// Damon: how did a CAR even get in here? Rex: "They built it in here, genius." WRONG! They drive it in at night through a
// giant back door; upstairs it rides a freight lift; then the safety rules: battery off, fuel a quarter or less, cap sealed.
// Payoff: Rex can turn that key all day... the car's not going anywhere. But security is. (hard cut)
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as ML from './core/mall.js';
import { bubbleSign } from './core/texts.js';
import { Toon } from './core/toon.js';
import { qa, fitCam, markToon } from './core/qa.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * eio(u); };
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  rex: { body: '#E07A2E', hat: 'beanie', hatCol: '#2E8B57', pattern: 'plain', extra: ['glasses'] },
  guard: { body: '#2A3A6A', hat: 'cap', hatCol: '#1C2440', pattern: 'plain', extra: ['mustache'] },
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'dissolve', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  // ── sets ──
  const M = ML.mall(E), ms = M.scene;
  const CAR = ML.car(); CAR.position.set(0, 0.16, 0); CAR.rotation.y = 0.35; ms.add(CAR); CAR.traverse((o) => { if (o.isMesh && o.name !== 'wheel') o.userData.noSolid = true; });
  const GHOST = ML.ghostOutline(); ms.add(GHOST);
  const CL = ML.checklist(); ms.add(CL);
  const bBuilt = bubbleSign('Easy. They built it in here, genius.', { w: 0.72 }); ms.add(bBuilt);
  const DK = ML.dock(E), ds = DK.scene;
  const CAR2 = ML.car(); ds.add(CAR2); CAR2.traverse((o) => { if (o.isMesh) o.userData.noSolid = true; });
  const mk = (look, h, sc, name, ground = 0) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const rex = mk(LOOK.rex, 1.6, ms, 'Rex', 0.32), dam = mk(LOOK.kid, 1.4, ms, 'Damon', 0.16), grd = mk(LOOK.guard, 1.75, ms, 'Guard', 0);

  const DAY = { tint: 0.08, tintCol: '#2A3A7A', bloom: 0.18, bloomThreshold: 0.95, exposure: 0.88, sat: 1.22, contrast: 0.5 };
  const NIGHT = { tint: 0.25, tintCol: '#1A2A6A', bloom: 0.3, bloomThreshold: 0.9, exposure: 0.95, sat: 1.12, contrast: 0.45 };

  // ── camera ──
  const shoot = (id, sc, from, to, at, at2, k, look = {}, details = [], ppl = []) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
    ppl.forEach((p) => p.face(cam)); if (look.pre) look.pre(cam);
    E.render(sc, cam, { bloom: 0.3, aperture: 0.0008, maxblur: 0.006, ...look, focus: look.focus ?? cam.position.distanceTo(tgt), t: gt });
    qa(id, sc, cam, { details: typeof details === 'function' ? details() : details });
  };
  const dirOf = (yaw, pitch) => V3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const pose = (pts, yaw, pitch, fov, box, roll = 0) => fitCam({ pts, dir: dirOf(yaw, pitch), fov, box, roll });
  const orbit = (pts, [y0, y1], [p0, p1], fov, box0, box1 = box0, roll = 0) => { const a = pose(pts, y0, p0, fov, box0, roll), b = pose(pts, y1, p1, fov, box1, roll); return { from: a.pos, to: b.pos, at: a.at, at2: b.at }; };
  const shake = (t, t0, amp = 0.05) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  const person = (p, h, w = 0.34, y = 0) => [V3(p.x, y + 0.02, p.z), V3(p.x, y + h + 0.06, p.z), V3(p.x - w, y + h * 0.55, p.z), V3(p.x + w, y + h * 0.55, p.z)];
  const D = (name, pts, obj, o = {}) => ({ name, pts, obj, ...o });
  const pop = (t, t0, d = 0.25) => clamp((t - t0) / d);
  const reset = () => { rex.group.visible = dam.group.visible = grd.group.visible = false; GHOST.set(0, 0); CL.set({ k: 0 }); bBuilt.visible = false; M.night(0); CAR.visible = true; CAR.set({}); };
  const SEAT = (() => { const p = CAR.seatPt(); return V3(p.x, p.y - 0.39, p.z); })();
  const rexSit = (o) => { rex.group.visible = true; rex.at(SEAT.x, SEAT.y, SEAT.z); rex.set({ legs: 'sit', ...o }); };
  const rexTop = () => [V3(SEAT.x, SEAT.y + 1.25, SEAT.z), V3(SEAT.x - 0.35, SEAT.y + 0.8, SEAT.z), V3(SEAT.x + 0.35, SEAT.y + 0.8, SEAT.z)];
  const DP = V3(1.2, 0.16, 2.2);
  const keyTurn = (t, on = 1) => (on ? Math.round(Math.sin(t * 16)) : 0);

  // ══ S01 · "This car is parked INSIDE a mall..." ══ frame 1
  { const s0 = cut(0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1: a gleaming red convertible on a display podium in a bright, busy mall, the ordinary glass MAIN ENTRANCE doors right behind it; Rex is already in the driver\'s seat cranking the key, panicking', draw(lt, d, t, blit) {
      gt = t; reset(); const kt = keyTurn(t);
      rexSit({ mood: 'shock', look: [0.3, 0], blink: 0, armL: [40, -40], armR: [70 + kt * 10, -130], lean: kt * 2, v: 'r1' + kt });
      const ax = new THREE.Vector3(Math.cos(0.35), 0, -Math.sin(0.35)); const pts = [...rexTop(), SEAT.clone().addScaledVector(ax, 1.4).setY(0.3), SEAT.clone().addScaledVector(ax, -1.2).setY(0.3)];
      const c = orbit(pts, [0.22, 0.17], [0.05, 0.04], 30, [40, 960, 1040, 1880], [30, 940, 1050, 1890]);
      const k = mv(lt, d); shoot('S01', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 30 }, [], [rex]); blit();
    } });
    cue(0.05, 'tock', { gain: 0.3 }); cue(0.6, 'tock', { gain: 0.3 }); }

  // ══ S02 · "and it's bigger than every door in the building." ══
  { const s0 = cut(1), wd = Wd('door', 1);
    add({ id: 'S02', at: s0, trans: 'cut', note: 'at the main entrance: a glowing dashed outline of the car slides up to the ordinary glass doors (way bigger than the doorway) and on "door" a big red X slams over it', draw(lt, d, t, blit) {
      gt = t; reset(); const u = eio(clamp((t - s0) / 1.2)); GHOST.position.set(0, 0.86, -9 + 3.0 - u * 2.6); GHOST.set(1, pop(t, wd - 0.05, 0.2));
      const pts = [V3(-2.4, 0, -9), V3(2.4, 0, -9), V3(-2.4, 3.2, -9), V3(2.4, 3.2, -9)];
      const c = orbit(pts, [0.05, -0.03], [0.04, 0.02], 46, [80, 880, 1000, 1840]);
      const k = mv(lt, d); shoot('S02', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46, pre: (cm) => GHOST.quaternion.copy(cm.quaternion) }, []); blit();
    } });
    cue(Wd('door', 1), 'thud', { gain: 0.4 }); }

  // ══ S03 · "Rex jumped in to take it for a spin..." ══
  { const s0 = cut(2);
    add({ id: 'S03', at: s0, trans: 'cut', note: 'side-on: Rex grinning in the driver\'s seat of the display car, hands up on the wheel, ready to drive off', draw(lt, d, t, blit) {
      gt = t; reset(); const bb = Math.round(Math.abs(Math.sin(t * 6)) * 6);
      rexSit({ mood: 'sly', look: [0.6, -0.2], blink: blink(t), armL: [60, -110], armR: [70, -120], bob: bb, v: 'r3' + bb });
      const cp = CAR.pts(); const pts = [cp[1], cp[3], V3(SEAT.x - 0.8, 0.2, SEAT.z), ...rexTop()];
      const c = orbit(pts, [0.75, 0.6], [0.06, 0.04], 46, [60, 900, 1020, 1840]);
      const k = mv(lt, d); shoot('S03', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, [], [rex]); blit();
    } });
    cue(cut(2) + 0.3, 'zip', { gain: 0.25 }); }

  // ══ S04 · "\"Why won't it START?!\"" ══
  { const s0 = cut(3), ws = Wd('START', 3);
    add({ id: 'S04', at: s0, trans: 'cut', note: 'close on Rex in the car, cranking the key again and again, shouting; nothing happens; the camera jolts on "START"', draw(lt, d, t, blit) {
      gt = t; reset(); const kt = keyTurn(t * 1.3), tk = Math.round(Math.abs(Math.sin(t * 15)) * 3);
      rexSit({ mood: 'angry', look: [0.2, 0.1], blink: 0, talk: tk / 3, armL: [150, -20], armR: [70 + kt * 12, -130], lean: kt * 3, v: 'r4' + kt + tk });
      const pts = [...rexTop(), V3(SEAT.x, SEAT.y, SEAT.z)];
      const c = orbit(pts, [0.55, 0.5], [0.0, -0.02], 40, [160, 1000, 920, 1880]);
      const dk = V3(shake(t, ws, 0.04), 0, 0);
      const k = mv(lt, d); shoot('S04', ms, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 40 }, [], [rex]); blit();
    } });
    cue(cut(3) + 0.1, 'tock', { gain: 0.3 }); cue(Wd('START', 3), 'tock', { gain: 0.35 }); }

  // ══ S05 · "But Damon's stuck on something else:" ══
  { const s0 = cut(4);
    add({ id: 'S05', at: s0, trans: 'cut', note: 'Damon beside the car looks from the huge car over to the small glass entrance doors, then back, puzzled', draw(lt, d, t, blit) {
      gt = t; reset(); rexSit({ mood: 'angry', look: [0.2, 0.1], blink: 0, armL: [20, 0], armR: [70, -130], v: 'r5' });
      dam.group.visible = true; dam.at(DP.x, DP.y, DP.z); const first = lt < d * 0.5;
      dam.set({ mood: 'worried', look: first ? [-0.9, -0.3] : [0.7, -0.1], blink: blink(t, 0.6), armL: [10, 0], armR: [150, -60], v: 'd5' + first });
      const pts = [...person(DP, 1.4, 0.35, DP.y), ...CAR.pts(), V3(-1.3, 0, -9), V3(1.3, 2.6, -9)];
      const c = orbit(pts, [-0.25, -0.15], [0.06, 0.05], 50, [70, 900, 1010, 1860]);
      const k = mv(lt, d); shoot('S05', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, [], [rex, dam]); blit();
    } }); }

  // ══ S06 · "\"How did a CAR even get in here?\"" ══
  { const s0 = cut(5), wc = Wd('CAR', 5);
    add({ id: 'S06', at: s0, trans: 'cut', note: 'Damon turns to the camera, arms flung wide at the car behind him: "How did a CAR even get in here?"', draw(lt, d, t, blit) {
      gt = t; reset(); dam.group.visible = true; dam.at(DP.x, DP.y, DP.z); const tk = Math.round(Math.abs(Math.sin(t * 14)) * 3);
      dam.set({ mood: 'shock', look: [0, 0], blink: 0, talk: tk / 3, armL: [100, -20], armR: [100, -20], v: 'd6' + tk });
      const pts = [...person(DP, 1.4, 0.55, DP.y), V3(DP.x - 1.5, 1.0, DP.z - 1.0)];
      const c = orbit(pts, [-0.05, 0.02], [0.02, 0.0], 46, [120, 900, 960, 1860]);
      const k = mv(lt, d); shoot('S06', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, [], [dam]); blit();
    } });
    cue(wc, 'pop', { gain: 0.3 }); }

  // ══ S07 · "Rex rolls his eyes: \"Easy. They built it in here, genius.\"" ══
  { const s0 = cut(6), we = Wd('Easy', 6);
    add({ id: 'S07', at: s0, trans: 'cut', note: 'Rex leans back in the driver\'s seat, rolls his eyes, and his speech bubble pops up: "Easy. They built it in here, genius."', draw(lt, d, t, blit) {
      gt = t; reset(); const tk = t > we ? Math.round(Math.abs(Math.sin(t * 15)) * 3) : 0;
      rexSit({ mood: 'smug', look: [0, t < we ? 1 : 0.2], blink: 0, talk: tk / 3, armL: [100, -150], armR: [100, -150], lean: -4, v: 'r7' + tk + (t < we) });
      const pts = [...rexTop(), V3(SEAT.x, SEAT.y, SEAT.z)];
      const c = orbit(pts, [0.5, 0.42], [0.0, -0.02], 42, [500, 1000, 1030, 1870]);
      const k = mv(lt, d); shoot('S07', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 42, pre: (cm) => { const rt = new THREE.Vector3().setFromMatrixColumn(cm.matrixWorld, 0); bBuilt.position.set(SEAT.x, SEAT.y + 1.0, SEAT.z).addScaledVector(rt, -0.58).addScaledVector(new THREE.Vector3().setFromMatrixColumn(cm.matrixWorld, 2), 0.25); bBuilt.show(pop(t, we - 0.05, 0.25)); bBuilt.face(cm); } }, [], [rex]); blit();
    } });
    cue(we - 0.05, 'pop', { gain: 0.3 }); }

  // ══ S08 · "WRONG!" ══
  { const s0 = cut(7), ww = Wd('WRONG', 7);
    add({ id: 'S08', at: s0, trans: 'cut', note: 'Damon yells "WRONG!" straight into the lens; the camera slams in and shakes', draw(lt, d, t, blit) {
      gt = t; reset(); dam.group.visible = true; const P = V3(DP.x, DP.y, DP.z + 0.5); dam.at(P.x, P.y, P.z);
      dam.set({ mood: 'angry', look: [0, 0], blink: 0, talk: 1, armL: [150, -10], armR: [150, -10], v: 'd8' });
      const c = orbit([...person(P, 1.4, 0.55, P.y)], [0.05, 0.0], [-0.05, -0.03], 46, [140, 900, 940, 1880], [40, 820, 1040, 1890]);
      const dk = V3(shake(t, ww, 0.08), shake(t, ww + 0.03, 0.05), 0);
      const k = eio(clamp(lt / 0.3)); shoot('S08', ms, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 46 }, [], [dam]); blit();
    } });
    cue(ww, 'slam', { gain: 0.5 }); }

  // ══ S09 · "They DRIVE it in." ══ night street: the car rolls up, headlights blazing
  { const s0 = cut(8);
    add({ id: 'S09', at: s0, trans: 'whip', note: 'night, out the back of the mall: the red car rolls up the street toward the building, headlights blazing', draw(lt, d, t, blit) {
      gt = t; DK.door(0); DK.lift(0); const u = (t - s0) * 2.2; CAR2.position.set(0, 0, -15.5 + u); CAR2.rotation.y = Math.PI / 2; CAR2.set({ lights: 1, roll: u });
      const c = { from: V3(3.5, 1.0, -9.0), to: V3(3.0, 0.9, -8.6), at: V3(0, 0.7, -15), at2: V3(0, 0.7, -13) };
      const k = mv(lt, d); shoot('S09', ds, c.from, c.to, c.at, c.at2, k, { ...NIGHT, fov: 50 }, []); blit();
    } });
    cue(s0 + 0.1, 'chug', { dur: 1.2, gain: 0.3 }); }

  // ══ S10 · "At night, after the mall closes," ══
  { const s0 = cut(9);
    add({ id: 'S10', at: s0, trans: 'cut', note: 'the mall at night: lights off, shop shutters down, blue moonlight, the display podium sitting empty', draw(lt, d, t, blit) {
      gt = t; reset(); M.night(1); CAR.visible = false;
      const pts = [V3(-6, 0, -9), V3(6, 0, -9), V3(-6, 5.5, -9), V3(6, 5.5, -9), V3(0, 0, 3)];
      const c = orbit(pts, [-0.1, 0.06], [0.12, 0.08], 50, [60, 880, 1020, 1840]);
      const k = mv(lt, d); shoot('S10', ms, c.from, c.to, c.at, c.at2, k, { ...NIGHT, fov: 50 }, []); blit();
    } });
    cue(s0 + 0.1, 'tock', { gain: 0.2 }); }

  // ══ S11 · "a giant back door, way bigger than the ones you use, rolls open," ══
  { const s0 = cut(10), wr = Wd('rolls', 10);
    add({ id: 'S11', at: s0, trans: 'cut', note: 'the service corridor at night: a giant roller door next to a normal-sized EXIT door; on "rolls open" it rolls up, headlights glowing outside', draw(lt, d, t, blit) {
      gt = t; DK.lift(0); DK.door(eio(clamp((t - wr + 0.1) / 1.2))); CAR2.position.set(0, 0, -9.5); CAR2.rotation.y = Math.PI / 2; CAR2.set({ lights: 1 });
      const pts = [V3(-5, 0, -6), V3(3, 0, -6), V3(-5, 5.8, -6), V3(3, 5.8, -6)];
      const c = orbit(pts, [0.1, 0.02], [0.03, 0.04], 50, [60, 900, 1020, 1840]);
      const k = mv(lt, d); shoot('S11', ds, c.from, c.to, c.at, c.at2, k, { ...NIGHT, fov: 50 }, []); blit();
    } });
    cue(wr, 'slide', { dur: 1.2, gain: 0.35 }); }

  // ══ S12 · "and the car drives straight in." ══
  { const s0 = cut(11);
    add({ id: 'S12', at: s0, trans: 'cut', note: 'the car drives straight in through the open door toward us, headlights sweeping the corridor', draw(lt, d, t, blit) {
      gt = t; DK.door(1); DK.lift(0); const u = eio(clamp((t - s0) / 1.5)); CAR2.position.set(0, 0, -9.5 + u * 7.5); CAR2.rotation.y = Math.PI / 2; CAR2.set({ lights: 1, roll: u * 7.5 });
      const c = { from: V3(2.6, 1.2, 4.5), to: V3(2.9, 1.1, 4.2), at: V3(0, 1.2, -5), at2: V3(0, 0.9, -2.5) };
      const k = mv(lt, d); shoot('S12', ds, c.from, c.to, c.at, c.at2, k, { ...NIGHT, fov: 52 }, []); blit();
    } });
    cue(s0 + 0.1, 'chug', { dur: 1.5, gain: 0.35 }); }

  // ══ S13 · "Need it upstairs? It rides up in a huge freight lift." ══
  { const s0 = cut(12), wr = Wd('rides', 13);
    add({ id: 'S13', at: s0, trans: 'cut', note: 'a cut-away of a huge FREIGHT LIFT: the car sits on the platform at LEVEL 1, and on "rides up" the whole platform carries it up to LEVEL 2', draw(lt, d, t, blit) {
      gt = t; DK.door(1); const lk = eio(clamp((t - wr + 0.1) / 1.6)); DK.lift(lk); CAR2.position.set(DK.LIFT.x, 0.2 + lk * 4.6, DK.LIFT.z); CAR2.rotation.y = 0; CAR2.set({ lights: 0.4 });
      const pts = [V3(DK.LIFT.x - 3, 0, DK.LIFT.z + 2), V3(DK.LIFT.x + 3.6, 0, DK.LIFT.z + 2), V3(DK.LIFT.x - 3, 9.8, DK.LIFT.z + 2), V3(DK.LIFT.x + 3.6, 9.8, DK.LIFT.z + 2)];
      const c = orbit(pts, [0.12, 0.02], [0.02, -0.02], 50, [60, 880, 1020, 1880]);
      const k = mv(lt, d); shoot('S13', ds, c.from, c.to, c.at, c.at2, k, { ...NIGHT, fov: 50, exposure: 1.2 }, []); blit();
    } });
    cue(wr, 'chug', { dur: 1.6, gain: 0.35 }); }

  // ══ S14 · "Then the safety rules kick in:" ══
  { const s0 = cut(14), wr = Wd('rules', 14);
    add({ id: 'S14', at: s0, trans: 'cut', note: 'back in the bright mall with the car on its podium: on "rules" a big SAFETY RULES checklist pops up beside it, three empty boxes', draw(lt, d, t, blit) {
      gt = t; reset();
      const c = orbit([...CAR.pts(), V3(0, 4.2, 0.8)], [0.2, 0.1], [0.12, 0.08], 50, [80, 860, 1000, 1860]);
      const k = mv(lt, d); shoot('S14', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50, pre: (cm) => { CL.scale.setScalar(1.5); CL.position.set(0, 2.9, 0.8); CL.set({ k: pop(t, wr - 0.1, 0.3), ticks: 0 }); CL.face(cm); } }, () => [D('car', CAR.pts(), CAR)]); blit();
    } });
    cue(wr - 0.1, 'pop', { gain: 0.35 }); }

  // ══ S15 · "the battery gets disconnected," ══
  { const s0 = cut(15), wd = Wd('disconnected', 15);
    add({ id: 'S15', at: s0, note: 'close in under the open hood: the black cable lifts off the battery terminal with a little spark on "disconnected", and gets taped up', draw(lt, d, t, blit) {
      gt = t; reset(); CAR.set({ hood: 1, battery: clamp((t - wd + 0.3) / 1.0), t });
      const b = CAR.batteryPt(); const pts = [b.clone().add(V3(-0.5, -0.25, -0.4)), b.clone().add(V3(0.5, -0.25, 0.4)), b.clone().add(V3(-0.4, 0.45, 0)), b.clone().add(V3(0.4, 0.45, 0))];
      const c = orbit(pts, [0.9, 0.8], [0.5, 0.45], 44, [120, 900, 960, 1800]);
      const k = mv(lt, d); shoot('S15', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44, aperture: 0.002, maxblur: 0.01 }, []); blit();
    } });
    cue(wd, 'zip', { gain: 0.35 }); }

  // ══ S16 · "the fuel tank stays a quarter full or less," ══
  { const s0 = cut(16), wq = Wd('quarter', 16);
    add({ id: 'S16', at: s0, note: 'close on the dashboard fuel gauge: the needle sweeps down from full and settles on the quarter mark on "quarter"', draw(lt, d, t, blit) {
      gt = t; reset(); CAR.set({ hood: 0, battery: 1, fuel: 1 - 0.75 * eio(clamp((t - s0) / (wq - s0 + 0.2))), t });
      const g = CAR.dashPt(); const pts = [g.clone().add(V3(0, -0.2, -0.22)), g.clone().add(V3(0, 0.2, 0.22)), g.clone().add(V3(0.02, -0.2, 0.22)), g.clone().add(V3(0.02, 0.2, -0.22))];
      const c = orbit(pts, [-1.28, -1.16], [0.22, 0.18], 40, [200, 920, 880, 1700]);
      const k = mv(lt, d); shoot('S16', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 40, aperture: 0.002, maxblur: 0.01 }, []); blit();
    } });
    cue(wq, 'tock', { gain: 0.35 }); }

  // ══ S17 · "and the fuel cap gets sealed shut." ══
  { const s0 = cut(17), ws = Wd('sealed', 17);
    add({ id: 'S17', at: s0, note: 'close on the car\'s fuel flap: a strip of yellow SEALED tape slaps across it on "sealed"', draw(lt, d, t, blit) {
      gt = t; reset(); CAR.set({ battery: 1, seal: eio(clamp((t - ws + 0.1) / 0.2)), t });
      const p = CAR.capPt(); const pts = [p.clone().add(V3(-0.35, -0.3, 0)), p.clone().add(V3(0.35, -0.3, 0)), p.clone().add(V3(-0.35, 0.3, 0)), p.clone().add(V3(0.35, 0.3, 0))];
      const c = orbit(pts, [-0.1, -0.2], [0.05, 0.03], 40, [140, 900, 940, 1760]);
      const dk = V3(0, shake(t, ws, 0.015), 0);
      const k = mv(lt, d); shoot('S17', ms, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 40, aperture: 0.002, maxblur: 0.01 }, []); blit();
    } });
    cue(ws, 'slam', { gain: 0.3 }); }

  // ══ S18 · "So Rex can turn that key all day..." ══
  { const s0 = cut(18);
    add({ id: 'S18', at: s0, trans: 'cut', note: 'Rex in the car, cranking the key over and over, getting angrier; Damon leans by the car, smug, arms folded', draw(lt, d, t, blit) {
      gt = t; reset(); CAR.set({ battery: 1, seal: 1 }); const kt = keyTurn(t * 1.4);
      rexSit({ mood: 'angry', look: [0.2, 0.1], blink: 0, armL: [40, -40], armR: [70 + kt * 12, -130], lean: kt * 3, v: 'r18' + kt });
      dam.group.visible = true; dam.at(DP.x, DP.y, DP.z); dam.set({ mood: 'smug', look: [-0.7, 0], blink: blink(t, 1), armL: [40, -150], armR: [40, -150], v: 'd18' });
      const pts = [...rexTop(), V3(SEAT.x, SEAT.y, SEAT.z), ...person(DP, 1.4, 0.35, DP.y)];
      const c = orbit(pts, [0.15, 0.25], [0.02, 0.0], 46, [100, 900, 980, 1860]);
      const k = mv(lt, d); shoot('S18', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, [], [rex, dam]); blit();
    } });
    [0, 0.5, 1.0, 1.5].forEach((o) => cue(cut(18) + 0.2 + o, 'tock', { gain: 0.22 })); }

  // ══ S19 · "the car's not going anywhere." ══
  { const s0 = cut(19);
    add({ id: 'S19', at: s0, trans: 'cut', note: 'wide: Rex bounces in his seat yanking the wheel, the car does not budge; far behind, a security guard spots him and starts to run', draw(lt, d, t, blit) {
      gt = t; reset(); CAR.set({ battery: 1, seal: 1 }); const bb = Math.round(Math.abs(Math.sin(t * 9)) * 10);
      rexSit({ mood: 'angry', look: [0.2, 0.1], blink: 0, armL: [70, -110], armR: [70, -120], bob: -bb, v: 'r19' + bb });
      grd.group.visible = true; grd.qaGround = 0; const gx = -7 + (t - s0) * 2.4; grd.at(gx, 0, -4.5); const ph = Math.round((t * 10) % 6.28 * 4);
      grd.set({ mood: 'angry', legs: 'run', phase: ph / 4, armL: [40, -60], armR: [40, -60], v: 'g19' + ph });
      const pts = [...CAR.pts(), ...rexTop(), ...person(V3(-7, 0, -4.5), 1.75), ...person(V3(-3, 0, -4.5), 1.75)];
      const c = orbit(pts, [0.35, 0.3], [0.1, 0.09], 50, [60, 900, 1020, 1860]);
      const k = mv(lt, d); shoot('S19', ms, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, () => [D('car', CAR.pts(), CAR)], [rex, grd]); blit();
    } });
    cue(s0 + 0.3, 'thud', { gain: 0.25 }); }

  // ══ S20 · "But security is." ══
  { const s0 = cut(20), ws = Wd('security', 20);
    add({ id: 'S20', at: s0, trans: 'cut', note: 'the burly guard is suddenly right beside the car, hand reaching for Rex\'s shoulder; Rex freezes, eyes huge. Hard cut.', draw(lt, d, t, blit) {
      gt = t; reset(); CAR.set({ battery: 1, seal: 1 });
      rexSit({ mood: t > ws ? 'shock' : 'angry', look: [-0.6, 0.1], blink: 0, armL: [100, -20], armR: [100, -20], v: 'r20' + (t > ws) });
      grd.group.visible = true; grd.qaGround = 0.16; const G = V3(SEAT.x - 0.75, 0.16, SEAT.z + 0.55); grd.at(G.x, G.y, G.z); grd.set({ mood: 'angry', look: [0.6, 0], blink: 0, armL: [20, 0], armR: [95, -10], v: 'g20' });
      const pts = [...rexTop(), V3(SEAT.x, SEAT.y, SEAT.z), ...person(G, 1.75, 0.4, G.y)];
      const c = orbit(pts, [0.35, 0.3], [0.0, -0.02], 44, [100, 900, 980, 1880]);
      const dk = V3(shake(t, ws, 0.03), 0, 0);
      const k = mv(lt, d); shoot('S20', ms, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 44 }, [], [rex, grd]); blit();
    } });
    cue(ws, 'thud', { gain: 0.4 }); }

  window.CAMS = {};
  return { shots: S, cues: CUES };
}
