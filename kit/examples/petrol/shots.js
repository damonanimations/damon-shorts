// CAN YOUR PHONE REALLY BLOW UP A PETROL STATION? — myth-busting test #1 (Tall Tale 3D, Akira's voice, no music bed).
// Frame 1: Damon texting at the pump while Rex dives behind a bin, sure it'll explode. "Put it AWAY!" WRONG! No documented
// phone fires; MythBusters couldn't do it. The real danger is YOU: sliding in and out of the seat builds static; touch the
// nozzle, SNAP, a spark can light the fumes. Payoff: Rex hops back in to stay "safe", climbs out, grabs the nozzle... SNAP!
// Damon's smirk: "Still think it's the phone?" (hard cut)
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as ST from './core/station.js';
import { car as mkCar } from './core/mall.js';
import { phone2D } from './core/texts.js';
import { blueprint } from './core/sub.js';
import { Toon } from './core/toon.js';
import { qa, fitCam, markToon } from './core/qa.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * eio(u); };
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  rex: { body: '#E07A2E', hat: 'beanie', hatCol: '#2E8B57', pattern: 'plain', extra: ['glasses'] },
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'dissolve', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  const FC = ST.forecourt(E), fs = FC.scene;
  const CAR = mkCar(); fs.add(CAR); CAR.traverse((o) => { if (o.isMesh && o.name !== 'wheel') o.userData.noSolid = true; });
  FC.pumps[1].visible = false; fs.traverse((o) => { if (o.name === "canopy column" && o.position.x > 5 && o.position.z > 5) o.visible = false; }); FC.bin.position.set(3.75, 0, 0.85);
  const FLAP = CAR.capPt();
  const NZ = ST.nozzle(); fs.add(NZ); NZ.position.copy(FLAP).add(V3(0, 0, 0.02)); NZ.rotation.set(-Math.PI / 2 + 0.35, 0, 0); NZ.updateMatrixWorld(true); FC.setHose(NZ.top());
  const SPK = ST.spark(); fs.add(SPK); const CRK = ST.crackles(16); fs.add(CRK); const FUM = ST.fumes(16); fs.add(FUM);
  const cZero = ST.card('PHONE FIRES FOUND', '0', { sub: 'by fuel-pump experts', w: 1.9 }); fs.add(cZero);
  const cVolt = ST.card('STATIC BUILD-UP', '1000s', { col: '#2F86E6', sub: 'thousands of volts', w: 1.6 }); fs.add(cVolt);
  const B = blueprint(E), bs = B.scene; B.waterline(false);
  const CH = ST.chamber(); CH.scale.setScalar(2.2); CH.position.set(0, -2.0, 0); bs.add(CH);
  const mk = (look, h, sc, name) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const rex = mk(LOOK.rex, 1.6, fs, 'Rex'), dam = mk(LOOK.kid, 1.4, fs, 'Damon');

  const DAY = { tint: 0.1, tintCol: '#2A3A7A', bloom: 0.25, bloomThreshold: 0.9, exposure: 0.95, sat: 1.18, contrast: 0.45 };
  const XRAY = { tint: 0.35, tintCol: '#1D2A6B', bloom: 0.4, bloomThreshold: 0.82, exposure: 1.0, aperture: 0, ink: 0.6 };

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
  const pop = (t, t0, d = 0.25) => clamp((t - t0) / d);
  const ph = (o = {}) => (g, x, y) => phone2D(g, x, y, { s: 1.1, ...o });
  const reset = () => { rex.group.visible = dam.group.visible = false; rex.qaGround = 0; rex.qaAir = false; SPK.set(V3(), V3(0, 1, 0), 0); CRK.set(V3(), 0, 0); FUM.set(FLAP, 0); cZero.visible = cVolt.visible = false; };
  const DP = V3(-0.9, 0, 1.25), BINR = V3(3.1, 0, 1.55), NP = V3(FLAP.x + 0.55, 0, 1.3);
  const SEAT = (() => { const p = CAR.seatPt(); return V3(p.x, p.y - 0.39, p.z); })();
  const handR = (t) => { const h = t.hands?.R || [300, 430]; return ST.toonPt(t, h[0], h[1]); };

  // ══ S01 · "Rex thinks this phone is about to blow up the whole petrol station." ══ frame 1
  { const s0 = cut(0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1: sunny petrol station; Damon calmly texting right beside the pump while the car fills up; Rex mid-dive behind a bin, screaming, sure it is about to explode', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = dam.group.visible = true; dam.at(0.1, 0, 1.25);
      dam.set({ mood: 'happy', look: [0.3, 0.4], blink: blink(t), armL: [10, 0], armR: [60, -150], holdR: ph({}), v: 'd1' });
      const dv = eio(clamp(lt / 0.9)), RP = V3(2.3, 0, 3.0); rex.at(RP.x - 0.15 * dv, 0, RP.z); rex.set({ mood: 'shock', look: [-0.8, 0], blink: 0, talk: 1, legs: 'jump', armL: [150, -20], armR: [150, -20], lean: -6, bob: 14 + Math.round(Math.sin(t * 9) * 6), v: 'r1' + Math.round(dv * 4) });
      const pts = [...person(V3(0.1, 0, 1.25), 1.4, 0.4), ...person(RP, 1.6, 0.55)];
      const c = orbit(pts, [0.42, 0.5], [0.02, 0.01], 46, [60, 940, 1020, 1900], [40, 920, 1040, 1905]);
      const k = mv(lt, d); shoot('S01', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, [], [rex, dam]); blit();
    } });
    cue(0.05, 'whoosh', { gain: 0.35 }); cue(0.6, 'thud', { gain: 0.3 }); }

  // ══ S02 · "But Damon just keeps texting." ══
  { const s0 = cut(1);
    add({ id: 'S02', at: s0, trans: 'cut', note: 'Damon, totally relaxed, keeps thumbing his phone right next to the pump and the NO MOBILE PHONES sign', draw(lt, d, t, blit) {
      gt = t; reset(); dam.group.visible = true; dam.at(DP.x, 0, DP.z); const tp = Math.round(t * 8) % 2;
      dam.set({ mood: 'smug', look: [0.3, 0.5], blink: blink(t, 0.5), armL: [10, 0], armR: [60, -150], holdR: ph({ tilt: tp * 0.05 }), v: 'd2' + tp });
      const pts = [...person(DP, 1.4, 0.45), V3(-1.75, 1.9, 2.1)];
      const c = orbit(pts, [1.15, 1.25], [0.02, 0.0], 44, [100, 900, 980, 1880]);
      const k = mv(lt, d); shoot('S02', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, [], [dam]); blit();
    } });
    cue(cut(1) + 0.2, 'tock', { gain: 0.2 }); cue(cut(1) + 0.6, 'tock', { gain: 0.2 }); }

  // ══ S03 · "Put it AWAY! You'll kill us ALL!" ══
  { const s0 = cut(2);
    add({ id: 'S03', at: s0, trans: 'cut', note: 'Rex pops up from behind the bin, flapping his arms and shouting at Damon to put the phone away', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; rex.at(BINR.x, 0, BINR.z); const tk = Math.round(Math.abs(Math.sin(t * 15)) * 3), fl = Math.round(Math.sin(t * 12));
      rex.set({ mood: 'angry', look: [-0.8, 0], blink: 0, talk: tk / 3, armL: [140 + fl * 15, -30], armR: [140 - fl * 15, -30], lean: -6, v: 'r3' + tk + fl });
      const pts = [...person(BINR, 1.6, 0.5), V3(3.75, 1.05, 0.85)];
      const c = orbit(pts, [1.45, 1.35], [0.02, 0.0], 44, [100, 900, 980, 1880]);
      const k = mv(lt, d); shoot('S03', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, [], [rex]); blit();
    } }); }

  // ══ S04 · "WRONG!" ══
  { const s0 = cut(3), ww = Wd('WRONG', 3);
    add({ id: 'S04', at: s0, trans: 'cut', note: 'Damon yells "WRONG!" into the lens; the camera slams in', draw(lt, d, t, blit) {
      gt = t; reset(); const P = DP; dam.group.visible = true; dam.at(P.x, 0, P.z);
      dam.set({ mood: 'angry', look: [0, 0], blink: 0, talk: 1, armL: [150, -10], armR: [150, -10], v: 'd4' });
      const c = orbit([...person(P, 1.4, 0.55)], [1.3, 1.25], [-0.05, -0.03], 46, [140, 900, 940, 1880], [40, 820, 1040, 1890]);
      const dk = V3(shake(t, ww, 0.08), shake(t, ww + 0.03, 0.05), 0);
      const k = eio(clamp(lt / 0.3)); shoot('S04', fs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 46 }, [], [dam]); blit();
    } });
    cue(ww, 'slam', { gain: 0.5 }); }

  // ══ S05 · "The fuel-pump experts have never found a single fire started by a phone..." ══
  { const s0 = cut(4), wn = Wd('never', 4);
    add({ id: 'S05', at: s0, trans: 'cut', note: 'close on the pump and its NO MOBILE PHONES sign; on "never" a card pops up: PHONE FIRES FOUND: 0', draw(lt, d, t, blit) {
      gt = t; reset();
      const pts = [V3(-2.3, 0.2, 2.4), V3(-1.2, 0.2, 2.4), V3(-2.3, 3.3, 2.4), V3(-1.2, 3.3, 2.4)];
      const c = orbit(pts, [Math.PI + 0.25, Math.PI + 0.15], [0.02, 0.0], 46, [140, 900, 940, 1860]);
      const k = mv(lt, d); shoot('S05', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46, pre: (cm) => { cZero.position.set(-1.75, 2.55, 1.55); cZero.show(pop(t, wn - 0.1, 0.3)); cZero.face(cm); } }, []); blit();
    } });
    cue(wn - 0.1, 'pop', { gain: 0.35 }); }

  // ══ S06 · "MythBusters even tried to blow one up in a box full of petrol fumes... nothing." ══
  { const s0 = cut(5), wno = Wd('nothing', 6);
    add({ id: 'S06', at: s0, trans: 'push', note: 'a test lab: a phone ringing away inside a glass box full of drifting petrol fumes... and on "nothing", nothing happens', draw(lt, d, t, blit) {
      gt = t; CH.set({ ring: 1, t });
      const c = orbit(CH.pts(), [0.3, 0.15], [0.12, 0.1], 46, [120, 900, 960, 1840]);
      const k = mv(lt, d); shoot('S06', bs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 46 }, []); blit();
    } });
    cue(cut(5) + 0.2, 'tock', { gain: 0.25 }); cue(cut(5) + 0.7, 'tock', { gain: 0.25 }); cue(wno, 'slide', { dur: 0.6, gain: 0.25 }); }

  // ══ S07 · "So what's the real danger?" ══
  { const s0 = cut(7);
    add({ id: 'S07', at: s0, trans: 'cut', note: 'Rex edges out from behind the bin, confused, scratching his head', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; const P = V3(BINR.x + 0.15, 0, BINR.z - 0.3); rex.at(P.x, 0, P.z); rex.set({ mood: 'worried', look: [-0.4, 0.3], blink: blink(t), armL: [10, 0], armR: [150, -150], v: 'r7' });
      const c = orbit([...person(P, 1.6, 0.45), V3(3.75, 1.05, 0.85)], [1.6, 1.5], [0.02, 0.0], 44, [100, 900, 980, 1880]);
      const k = mv(lt, d); shoot('S07', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, [], [rex]); blit();
    } }); }

  // ══ S08 · "YOU." ══
  { const s0 = cut(8);
    add({ id: 'S08', at: s0, trans: 'cut', note: 'Damon jabs a finger straight at the viewer on "YOU" — the camera punches in', draw(lt, d, t, blit) {
      gt = t; reset(); const P = DP; dam.group.visible = true; dam.at(P.x, 0, P.z);
      dam.set({ mood: 'sly', look: [0, 0], blink: 0, armL: [10, 0], armR: [115, 20], v: 'd8' });
      const c = orbit([...person(P, 1.4, 0.55)], [1.25, 1.25], [-0.03, -0.02], 46, [140, 900, 940, 1880], [60, 840, 1020, 1890]);
      const k = eio(clamp(lt / 0.25)); shoot('S08', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, [], [dam]); blit();
    } });
    cue(Wd('YOU', 8), 'thud', { gain: 0.4 }); }

  // ══ S09 · "Every time you slide in and out of your car seat," ══
  { const s0 = cut(9);
    add({ id: 'S09', at: s0, trans: 'cut', note: 'Rex slides into the car seat and out again, in and out; little blue static crackles start popping around him', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; const inSeat = Math.floor((t - s0) * 2.2) % 2 === 0;
      if (inSeat) { rex.at(SEAT.x, SEAT.y, SEAT.z); rex.qaGround = SEAT.y; rex.set({ legs: 'sit', mood: 'happy', look: [0.4, 0], blink: 0, armL: [20, 0], armR: [20, 0], v: 'r9s' }); }
      else { rex.at(SEAT.x, 0, SEAT.z + 0.75); rex.set({ legs: 'stand', mood: 'happy', look: [0.4, 0], blink: 0, armL: [20, 0], armR: [20, 0], v: 'r9o' }); }
      const ctr = inSeat ? V3(SEAT.x, SEAT.y + 0.8, SEAT.z) : V3(SEAT.x, 0.9, SEAT.z + 0.75); CRK.set(ctr, 0.45, clamp((t - s0) / 2.4), t);
      const pts = [V3(SEAT.x, 0, SEAT.z + 0.75), V3(SEAT.x, 1.7, SEAT.z + 0.75), V3(SEAT.x - 1.2, 0.3, 0.9), V3(SEAT.x + 1.2, 0.3, 0.9), V3(SEAT.x, SEAT.y, SEAT.z)];
      const c = orbit(pts, [0.55, 0.45], [0.08, 0.06], 46, [80, 900, 1000, 1880]);
      const k = mv(lt, d); shoot('S09', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, [], [rex]); blit();
    } });
    [0, 0.45, 0.9, 1.35, 1.8].forEach((o) => cue(cut(9) + o, 'zip', { gain: 0.15 })); }

  // ══ S10 · "your body can build up thousands of volts of static." ══
  { const s0 = cut(10), wt = Wd('thousands', 10);
    add({ id: 'S10', at: s0, trans: 'cut', note: 'Rex stands by the car fizzing with blue static crackles all over; a card pops up: STATIC BUILD-UP, thousands of volts', draw(lt, d, t, blit) {
      gt = t; reset(); const P = V3(SEAT.x, 0, SEAT.z + 0.75); rex.group.visible = true; rex.at(P.x, 0, P.z); const jt = Math.round(Math.sin(t * 25));
      rex.set({ mood: 'shock', look: [0, 0.2], blink: 0, armL: [40 + jt * 6, -20], armR: [40 - jt * 6, -20], v: 'r10' + jt });
      CRK.set(V3(P.x, 0.9, P.z), 0.55, 1, t);
      const pts = [...person(P, 1.6, 0.5), P.clone().addScaledVector(V3(Math.cos(0.4), 0, -Math.sin(0.4)), 1.9).setY(2.5), P.clone().addScaledVector(V3(Math.cos(0.4), 0, -Math.sin(0.4)), 1.9).setY(1.1)];
      const c = orbit(pts, [0.42, 0.38], [0.02, 0.0], 46, [100, 1000, 980, 1880]);
      const k = mv(lt, d); shoot('S10', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46, pre: (cm) => { cVolt.position.copy(P).addScaledVector(V3(Math.cos(0.4), 0, -Math.sin(0.4)), 1.0).setY(1.8); cVolt.show(pop(t, wt - 0.1, 0.3)); cVolt.face(cm); } }, [], [rex]); blit();
    } });
    cue(wt - 0.1, 'pop', { gain: 0.3 }); }

  // ══ S11 · "Touch the metal nozzle, and SNAP!" ══
  { const s0 = cut(11), ws = Wd('SNAP', 11);
    add({ id: 'S11', at: s0, trans: 'cut', note: 'close on the nozzle in the car: Rex\'s hand reaches in, and on "SNAP" a bright blue spark cracks between his fingers and the metal', draw(lt, d, t, blit) {
      gt = t; reset(); const P = NP; rex.group.visible = true; rex.at(P.x, 0, P.z);
      const reach = eio(clamp((t - s0) / Math.max(0.2, ws - s0)));
      rex.set({ mood: 'happy', look: [-0.6, -0.3], blink: 0, armL: [10, 0], armR: [60 + reach * 30, -40 + reach * 30], v: 'r11' + Math.round(reach * 6) });
      CRK.set(V3(P.x, 0.9, P.z), 0.5, 0.6, t);
      const T = NZ.top(), pts = [T.clone().add(V3(-0.4, -0.35, 0)), T.clone().add(V3(0.6, -0.35, 0)), T.clone().add(V3(-0.4, 0.55, 0)), T.clone().add(V3(0.6, 0.55, 0)), ...person(NP, 1.6, 0.95).slice(1)];
      const c = orbit(pts, [-1.25, -1.15], [0.08, 0.05], 44, [100, 900, 800, 1760]);
      const dk = V3(shake(t, ws, 0.03), 0, 0);
      const k = mv(lt, d); shoot('S11', fs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 44, pre: () => SPK.set(handR(rex), NZ.grip(), t > ws - 0.05 && t < ws + 0.35 ? 1 : 0, t) }, [], [rex]); blit();
    } });
    cue(ws, 'zip', { gain: 0.5 }); cue(ws, 'pop', { gain: 0.4 }); }

  // ══ S12 · "One tiny spark can light the fumes." ══
  { const s0 = cut(12), wl = Wd('light', 12);
    add({ id: 'S12', at: s0, trans: 'cut', note: 'close on the car\'s fuel filler: pale petrol vapour drifts up around the nozzle, a tiny spark jumps, and on "light" the fumes catch in a small orange flash', draw(lt, d, t, blit) {
      gt = t; reset(); FUM.set(FLAP.clone().add(V3(0, 0.05, 0.12)), 1, t, clamp((t - wl + 0.05) / 0.5));
      SPK.set(NZ.grip().add(V3(0.15, 0.05, 0.05)), NZ.grip(), t > wl - 0.3 && t < wl ? 0.7 : 0, t);
      const pts = [FLAP.clone().add(V3(-0.45, -0.3, 0.1)), FLAP.clone().add(V3(0.45, -0.3, 0.1)), FLAP.clone().add(V3(-0.45, 0.75, 0.1)), FLAP.clone().add(V3(0.45, 0.75, 0.1))];
      const c = orbit(pts, [-1.25, -1.15], [0.1, 0.06], 44, [140, 900, 940, 1760]);
      const k = mv(lt, d); shoot('S12', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, []); blit();
    } });
    cue(wl, 'whoosh', { gain: 0.4 }); }

  // ══ S13 · "So Rex hops back in his car to stay "safe"..." ══
  { const s0 = cut(13), wsf = Wd('safe', 13);
    add({ id: 'S13', at: s0, trans: 'cut', note: 'Rex smugly hops back into the driver\'s seat while the car fills, doing air-quotes on "safe"', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; rex.at(SEAT.x, SEAT.y, SEAT.z); rex.qaGround = SEAT.y; const on = t > wsf - 0.2, q = on ? Math.round(Math.abs(Math.sin(t * 10))) : 0;
      rex.set({ legs: 'sit', mood: 'smug', look: [0.3, 0], blink: blink(t), armL: on ? [150, -20 - q * 30] : [30, -40], armR: on ? [150, -20 - q * 30] : [30, -40], v: 'r13' + q + on });
      CRK.set(V3(SEAT.x, SEAT.y + 0.8, SEAT.z), 0.4, 0.5, t);
      const pts = [V3(SEAT.x, SEAT.y, SEAT.z), V3(SEAT.x, SEAT.y + 1.3, SEAT.z), V3(SEAT.x - 1.3, 0.3, 0.9), V3(SEAT.x + 1.2, 0.3, 0.9)];
      const c = orbit(pts, [0.6, 0.5], [0.05, 0.04], 46, [80, 900, 1000, 1880]);
      const k = mv(lt, d); shoot('S13', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, [], [rex]); blit();
    } }); }

  // ══ S14 · "climbs out, grabs the nozzle..." ══
  { const s0 = cut(14);
    add({ id: 'S14', at: s0, trans: 'cut', note: 'Rex climbs out, fizzing with static, and reaches for the nozzle with a grin', draw(lt, d, t, blit) {
      gt = t; reset(); const u = eio(clamp((t - s0) / 1.3)); const A = V3(SEAT.x, 0, SEAT.z + 0.75), Bp = NP, P = mix(A, Bp, u);
      rex.group.visible = true; rex.at(P.x, 0, P.z); rex.set({ mood: 'smug', look: [-0.6, -0.2], blink: blink(t), legs: u < 1 ? 'walk' : 'stand', phase: t * 8, armL: [10, 0], armR: [70 + u * 20, -40 + u * 30], v: 'r14' + (u < 1 ? Math.round(t * 24) : 'x') });
      CRK.set(V3(P.x, 0.9, P.z), 0.5, 0.9, t);
      const pts = [...person(A, 1.6, 0.4), ...person(Bp, 1.6, 0.4), NZ.top()];
      const c = orbit(pts, [-1.3, -1.22], [0.05, 0.04], 46, [80, 900, 1000, 1880]);
      const k = mv(lt, d); shoot('S14', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, [], [rex]); blit();
    } }); }

  // ══ S15 · "SNAP!" ══
  { const s0 = cut(15), ws = Wd('SNAP', 15);
    add({ id: 'S15', at: s0, trans: 'cut', note: 'SNAP: a big blue spark cracks from Rex\'s hand to the nozzle; he jolts into the air, eyes huge; the camera shakes', draw(lt, d, t, blit) {
      gt = t; reset(); const P = NP; rex.group.visible = true; rex.at(P.x, 0, P.z); const hit = t > ws - 0.05; rex.qaAir = hit;
      const st = { mood: hit ? 'shock' : 'smug', look: [-0.4, 0], blink: 0, legs: hit ? 'jump' : 'stand', bob: hit ? 24 : 0, armL: hit ? [150, -20] : [10, 0], armR: hit ? [150, -20] : [90, -10], v: 'r15' + hit };
      rex.set(st);
      const pts = [...person(P, 1.95, 0.75), NZ.top()];
      const c = orbit(pts, [-1.3, -1.22], [0.03, 0.0], 44, [100, 900, 980, 1880]);
      const dk = V3(shake(t, ws, 0.08), shake(t, ws + 0.03, 0.05), 0);
      const k = mv(lt, d); shoot('S15', fs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 44, pre: () => { const h = hit ? ST.toonPt(rex, 300, 300) : handR(rex); SPK.set(h, NZ.grip(), hit && t < ws + 0.3 ? 1.4 : 0, t); CRK.set(V3(P.x, 0.95, P.z), 0.6, hit ? 1 : 0.8, t); } }, [], [rex]); blit();
    } });
    cue(ws, 'zip', { gain: 0.55 }); cue(ws, 'slam', { gain: 0.35 }); }

  // ══ S16 · "Still think it's the phone?" ══ Damon's smirk. Hard cut.
  { const s0 = cut(16);
    add({ id: 'S16', at: s0, trans: 'cut', note: 'cut to Damon by the pump with his phone, giving us a slow smirk. Hard cut.', draw(lt, d, t, blit) {
      gt = t; reset(); dam.group.visible = true; dam.at(DP.x, 0, DP.z);
      dam.set({ mood: 'smug', look: [0.1, -0.2], blink: 0, armL: [10, 0], armR: [60, -150], holdR: ph({}), lean: 4, v: 'd16' });
      const c = orbit([...person(DP, 1.4, 0.45)], [1.2, 1.15], [0.0, -0.02], 40, [140, 900, 940, 1880], [100, 860, 980, 1890]);
      const k = mv(lt, d); shoot('S16', fs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 40 }, [], [dam]); blit();
    } }); }

  window.CAMS = {};
  return { shots: S, cues: CUES };
}
