// COULD SOMEONE REALLY OPEN A PLANE DOOR MID-FLIGHT? — myth-busting test #3 (Tall Tale 3D, Akira's voice, no music bed).
// Frame 1: Rex yanking the plane door at 35,000 ft while passengers scream and Damon sips juice. "Relax, it's just a door!"
// WRONG! Cabin air pushes on it with 10,000+ kg (groceries in one trip... a MILLION times over). The door is bigger than
// the hole, like a bathtub plug: it has to move inward first, and the harder the air pushes the tighter it seals.
// Rex pulls x3... nothing. The plane lands, a flight attendant opens it with one finger, Rex falls out onto the stairs.
// Damon: "Should've waited for the ground." (hard cut)
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd, lineWords } from './core/timing.js';
const Wn = (word, line, n) => { const ws = lineWords(line).filter((w) => w.w.toLowerCase().replace(/[^a-z]/g, '').startsWith(word)); return (ws[n - 1] || ws[ws.length - 1]).s; };
import { camera } from './core/engine.js';
import * as CB from './core/cabin.js';
import * as PL from './core/plane.js';
import * as ST from './core/station.js';
import * as RC from './core/rice.js';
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
  att: { body: '#1F3A6B', hat: 'bun', hatCol: '#6B4A3A', pattern: 'plain', extra: ['blush'] },
  p1: { body: '#8E5BB5', hat: 'bowler', hatCol: '#3A3A44', pattern: 'plain', extra: ['mustache'] },
  p2: { body: '#E8C547', hat: 'flower', hatCol: '#E2463E', pattern: 'plain', extra: [] },
  p3: { body: '#5BA87A', hat: 'visor', hatCol: '#2F86E6', pattern: 'plain', extra: ['glasses'] },
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'dissolve', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  const C = CB.cabin(E), cs = C.scene;
  const SKY = CB.skyHigh(E), ss = SKY.scene; const JET = PL.jet(); ss.add(JET); JET.set({ gear: 0 });
  const AP = PL.airport(E), as = AP.scene; const JET2 = PL.jet(); as.add(JET2);
  const DW = CB.driveway(E), ds = DW.scene;
  const B = blueprint(E), xs = B.scene; B.waterline(false);
  const DXR = CB.doorXray(); xs.add(DXR); const TUB = CB.tubXray(); TUB.position.set(40, 0, 0); xs.add(TUB);
  const cAlt = ST.card('ALTITUDE IN FEET', '35,000', { col: '#2F86E6', sub: 'about 10 km up', w: 13 }); ss.add(cAlt);
  const cKg = ST.card('KILOS OF FORCE', '10,000', { sub: 'pushing on the door', w: 2.8 }); xs.add(cKg);
  const SWEAT = RC.drops(6); cs.add(SWEAT);
  const mk = (look, h, sc, name) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const rex = mk(LOOK.rex, 1.6, cs, 'Rex'), dam = mk(LOOK.kid, 1.4, cs, 'Damon'), att = mk(LOOK.att, 1.55, cs, 'Attendant');
  const pas = [mk(LOOK.p1, 1.5, cs, 'Passenger 1'), mk(LOOK.p2, 1.45, cs, 'Passenger 2'), mk(LOOK.p3, 1.5, cs, 'Passenger 3')];
  const rexD = mk(LOOK.rex, 1.6, ds, 'Rex');

  const DAY = { tint: 0.08, tintCol: '#2A3A7A', bloom: 0.22, bloomThreshold: 0.9, exposure: 0.95, sat: 1.15, contrast: 0.42 };
  const XRAY = { tint: 0.35, tintCol: '#1D2A6B', bloom: 0.45, bloomThreshold: 0.8, exposure: 1.0, aperture: 0, ink: 0.6 };

  const shoot = (id, sc, from, to, at, at2, k, look = {}, details = [], ppl = []) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
    ppl.forEach((p) => p.face(cam)); if (look.pre) look.pre(cam);
    E.render(sc, cam, { bloom: 0.3, aperture: 0.0008, maxblur: 0.006, ...look, focus: look.focus ?? cam.position.distanceTo(tgt), t: gt });
    qa(id, sc, cam, { details: typeof details === 'function' ? details() : details, capOK: look.capOK || [] });   // capOK: only for a character tumbling quickly through the caption band
  };
  const dirOf = (yaw, pitch) => V3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const pose = (pts, yaw, pitch, fov, box, roll = 0) => fitCam({ pts, dir: dirOf(yaw, pitch), fov, box, roll });
  const orbit = (pts, [y0, y1], [p0, p1], fov, box0, box1 = box0, roll = 0) => { const a = pose(pts, y0, p0, fov, box0, roll), b = pose(pts, y1, p1, fov, box1, roll); return { from: a.pos, to: b.pos, at: a.at, at2: b.at }; };
  const shake = (t, t0, amp = 0.05) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  const person = (p, h, w = 0.34, y = 0) => [V3(p.x, y + 0.02, p.z), V3(p.x, y + h + 0.06, p.z), V3(p.x - w, y + h * 0.55, p.z), V3(p.x + w, y + h * 0.55, p.z)];
  const pop = (t, t0, d = 0.25) => clamp((t - t0) / d);
  const M = (f0, f1, a0, a1) => ({ from: V3(...f0), to: V3(...f1), at: V3(...a0), at2: V3(...(a1 || a0)) });
  const juice = (g, x, y) => CB.juice2D(g, x, y, { s: 1.0 });

  const seatAt = (tn, row, side, slot) => { const p = C.seat(row, side, slot); const y = p.y - 0.39; tn.at(p.x, y, p.z); tn.qaGround = y; return V3(p.x, y, p.z); };
  const DSEAT = () => seatAt(dam, 0, -1, 0);
  const placePas = (mood, t, scream = 0) => { const spots = [[4, 1, 0], [5, 1, 0], [6, 1, 1]]; pas.forEach((p, i) => { p.group.visible = true; seatAt(p, ...spots[i]);
    const tk = scream ? Math.round(Math.abs(Math.sin(t * 13 + i))) : 0;
    p.set({ legs: 'sit', mood, look: [-0.6, 0], blink: 0, talk: tk, armL: scream ? [150 - i * 10, -20] : [20, 0], armR: scream ? [150, -20 - i * 10] : [20, 0], v: 'p' + i + mood + tk }); }); };
  const RP = V3(3.05, 0, -1.5);
  const reset = () => { [rex, dam, att, rexD, ...pas].forEach((p) => { p.group.visible = false; p.qaGround = 0; p.qaAir = false; }); C.ground(false); C.door.set({}); SWEAT.set(V3(), 0); cAlt.visible = cKg.visible = false; DW.pile(0); DXR.set({}); };
  const rexPull = (t, strain = 1, extra = {}) => { rex.group.visible = true; rex.at(RP.x, 0, RP.z); const j = Math.round(Math.sin(t * 30) * 2 * strain);
    rex.set({ mood: 'angry', look: [0.6, 0], blink: 0, legs: 'stand', armL: [92, 0], armR: [88, -10], lean: -16 - j, talk: 0, v: 'rp' + j, ...extra }); };

  // ══ S01 · "Rex is trying to open the plane door..." ══ frame 1
  { const s0 = cut(0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1: inside a bright airliner, Rex yanks on the emergency door lever with all his weight; passengers scream with their hands up; Damon sips juice in the front row', draw(lt, d, t, blit) {
      gt = t; reset(); rexPull(t, 1.5, { mood: 'angry' }); C.door.set({ handle: 0.1, strain: 1, t });
      placePas('shock', t, 1); dam.group.visible = true; DSEAT(); dam.set({ legs: 'sit', mood: 'happy', look: [0.5, 0], blink: blink(t), armL: [20, 0], armR: [80, -110], holdR: juice, v: 'd1' });
      SWEAT.set(ST.toonPt(rex, 512, 120), 1, t);
      const pts = [...person(RP, 1.6, 0.45), V3(C.DX0, 1.95, -1.7), V3(C.DX1, 0.1, -1.7), ...person(V3(2.35, 0, -0.55), 1.0, 0.3, 0.1), V3(2.35, 1.2, 1.2)];
      const c = M([2.6, 1.95, 0.95], [2.65, 1.92, 0.8], [2.85, 0.05, -1.5], [2.9, 0.05, -1.5]);
      const k = mv(lt, d); shoot('S01', cs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 76 }, [], [rex, dam, ...pas]); blit();
    } });
    cue(0.05, 'thud', { gain: 0.3 }); cue(0.6, 'tock', { gain: 0.25 }); cue(1.2, 'tock', { gain: 0.25 }); }

  // ══ S02 · "at thirty-five thousand feet." ══
  { const s0 = cut(1);
    add({ id: 'S02', at: s0, trans: 'cut', note: 'outside: the jet cruising high above a sea of clouds; an ALTITUDE 35,000 FT card pops up', draw(lt, d, t, blit) {
      gt = t; reset(); JET.position.set(lt * 8, 0, 0); JET.set({ gear: 0, t });
      const CP = V3(JET.position.x + 1, -8, 6);
      const pts = JET.pts('all');
      const c = orbit(pts, [0.55, 0.3], [-0.1, -0.06], 40, [60, 950, 1020, 1700]);
      const k = mv(lt, d); shoot('S02', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 40 }, []); blit();
    } });
    cue(cut(1) + 0.05, 'whoosh', { gain: 0.35 }); }

  // ══ S03 · "Relax, it's just a door! I'll have it open in two seconds!" ══
  { const s0 = cut(2), wt = Wd('two', 2);
    add({ id: 'S03', at: s0, trans: 'cut', note: 'Rex grins over his shoulder at us, one hand on the lever, cocky; on "two seconds" he grabs it with both hands', draw(lt, d, t, blit) {
      gt = t; reset(); const grab = t > wt - 0.1; rex.group.visible = true; rex.at(RP.x, 0, RP.z); const tk = Math.round(Math.abs(Math.sin(t * 14)) * 3);
      rex.set({ mood: grab ? 'angry' : 'proud', look: [-0.2, 0], blink: 0, talk: tk / 3, armL: grab ? [92, 0] : [20, 0], armR: [88, -10], lean: grab ? -12 : 0, v: 'r3' + tk + grab });
      C.door.set({ handle: grab ? 0.1 : 0, strain: grab ? 1 : 0, t });
      const pts = [...person(RP, 1.6, 0.45), V3(C.DX0 + 0.2, 1.3, -1.7)];
      const c = M([3.45, 2.15, 1.1], [3.4, 2.1, 0.9], [3.25, 0.45, -1.6]);
      const k = mv(lt, d); shoot('S03', cs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 58 }, [], [rex]); blit();
    } }); }

  // ══ S04 · "WRONG!" ══
  { const s0 = cut(3), ww = Wd('WRONG', 3);
    add({ id: 'S04', at: s0, trans: 'cut', note: 'Damon, still in his seat with his juice, yells "WRONG!" into the lens; the camera slams in', draw(lt, d, t, blit) {
      gt = t; reset(); dam.group.visible = true; const P = DSEAT();
      dam.set({ legs: 'sit', mood: 'angry', look: [0, 0], blink: 0, talk: 1, armL: [150, -10], armR: [150, -10], holdR: juice, v: 'd4' });
      const c = M([4.45, 1.85, -0.35], [3.75, 1.65, -0.5], [2.35, 0.05, -0.55]);
      const dk = V3(shake(t, ww, 0.05), shake(t, ww + 0.03, 0.03), 0);
      const k = eio(clamp(lt / 0.3)); shoot('S04', cs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 50 }, [], [dam]); blit();
    } });
    cue(ww, 'slam', { gain: 0.5 }); }

  // ══ S05 · "Up here, the air inside the plane is pushing on that door" ══
  { const s0 = cut(4);
    add({ id: 'S05', at: s0, trans: 'push', note: 'x-ray slice through the plane wall at the door: squashed cabin air (red arrows) pushes the door outward into its frame', draw(lt, d, t, blit) {
      gt = t; reset(); DXR.set({ press: 0.3 + 0.7 * clamp(lt / 2.2), labels: 1, t });
      const c = orbit(DXR.pts(), [0.15, 0.05], [0.05, 0.02], 44, [60, 900, 1020, 1880]);
      const k = mv(lt, d); shoot('S05', xs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 44 }, []); blit();
    } }); }
  // ══ S06 · "with over ten thousand kilos of force." ══
  { const s0 = cut(5), wk = Wd('kilos', 5);
    add({ id: 'S06', at: s0, trans: 'cut', note: 'the arrows grow huge; a card slams up: AIR PUSHING ON THE DOOR 10,000 (kilos of force, and more)', draw(lt, d, t, blit) {
      gt = t; reset(); DXR.set({ press: 1, labels: 0, t });
      const CP = V3(0, 2.3, 1.2);
      const c = orbit([...DXR.pts(), CP.clone().add(V3(-2.1, 1.6, 0)), CP.clone().add(V3(2.1, 1.6, 0))], [-0.05, 0.0], [0.03, 0.02], 44, [80, 900, 1000, 1860]);
      const dk = V3(shake(t, wk - 0.1, 0.06), 0, 0);
      const k = mv(lt, d); shoot('S06', xs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...XRAY, fov: 44, pre: (cm) => { cKg.position.copy(CP); cKg.show(pop(t, wk - 0.15, 0.25)); cKg.face(cm); } }, []); blit();
    } });
    cue(Wd('kilos', 5) - 0.15, 'slam', { gain: 0.35 }); }

  // ══ S07 · "That's like trying to carry ALL the groceries in from the car in one trip..." ══
  { const s0 = cut(6);
    add({ id: 'S07', at: s0, trans: 'cut', note: 'Rex staggers up the driveway from the car to the house: a bag on every finger and a watermelon on his head, refusing to make a second trip', draw(lt, d, t, blit) {
      gt = t; reset(); rexD.group.visible = true; const u = clamp(lt / (d + 0.5)); const P = mix(V3(0.2, 0, 2.2), V3(-2.4, 0, -2.6), u * 0.55);
      rexD.at(P.x, 0, P.z); const wob = Math.round(Math.sin(t * 6) * 6);
      rexD.set({ mood: 'worried', look: [0, 0], blink: 0, legs: 'walk', phase: t * 5, lean: wob, armL: [35, 0], armR: [35, 0], holdL: (g, x, y) => CB.bags2D(g, x, y, { n: 4, s: 1.9 }), holdR: (g, x, y) => CB.bags2D(g, x, y, { n: 4, s: 1.9 }), v: 'rd' + Math.round(t * 10) % 40 });
      const pts = [...person(P, 1.6, 0.55), V3(P.x, 2.3, P.z)];
      const c = orbit(pts, [0.35, 0.25], [0.03, 0.02], 46, [80, 900, 1000, 1880]);
      const k = mv(lt, d); shoot('S07', ds, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, [], [rexD]); blit();
    } }); }

  // ══ S08 · "a MILLION times over." ══
  { const s0 = cut(7), wm = Wd('MILLION', 7);
    add({ id: 'S08', at: s0, trans: 'cut', note: 'the camera rockets back and up: behind the house a mountain of grocery bags towers into the clouds; tiny Rex below', draw(lt, d, t, blit) {
      gt = t; reset(); rexD.group.visible = true; const P = V3(-1.2, 0, -0.6); rexD.at(P.x, 0, P.z);
      rexD.set({ mood: 'shock', look: [0, -0.8], blink: 0, armL: [35, 0], armR: [35, 0], holdL: (g, x, y) => CB.bags2D(g, x, y, { n: 4, s: 1.9 }), holdR: (g, x, y) => CB.bags2D(g, x, y, { n: 4, s: 1.9 }), v: 'rd8' });
      DW.pile(clamp((t - wm + 0.3) / 0.8));
      const near = orbit([...person(P, 1.6, 0.5), V3(P.x, 2.3, P.z)], [0.2, 0.2], [0.05, 0.05], 46, [100, 900, 980, 1880]);
      const far = orbit([...person(P, 1.6, 0.5), V3(-1, 36, -14), V3(-16, 0, -14), V3(14, 0, -14)], [0.25, 0.25], [-0.05, -0.05], 46, [60, 360, 1020, 1880]);
      const k = eio(clamp((t - wm + 0.2) / 1.0)); shoot('S08', ds, near.from, far.from, near.at, far.at, k, { ...DAY, fov: 46 }, [], [rexD]); blit();
    } });
    cue(Wd('MILLION', 7) - 0.2, 'whoosh', { gain: 0.45 }); }

  // ══ S09 · "And here's the funny part..." ══
  { const s0 = cut(8);
    add({ id: 'S09', at: s0, trans: 'cut', note: 'Damon leans in from his seat with a sly grin, sipping his juice', draw(lt, d, t, blit) {
      gt = t; reset(); dam.group.visible = true; const P = DSEAT();
      dam.set({ legs: 'sit', mood: 'sly', look: [0, 0], blink: 0, lean: 6, armL: [20, 0], armR: [80, -110], holdR: juice, v: 'd9' });
      const c = M([4.3, 1.85, -0.3], [4.05, 1.8, -0.45], [2.35, 0.05, -0.55]);
      const k = mv(lt, d); shoot('S09', cs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, [], [dam]); blit();
    } }); }

  // ══ S10 · "the door is actually BIGGER than the hole." ══
  { const s0 = cut(9);
    add({ id: 'S10', at: s0, trans: 'cut', note: 'x-ray: the door (yellow) is wider than the hole in the wall; it jiggles outward but can\'t fit through', draw(lt, d, t, blit) {
      gt = t; reset(); DXR.set({ press: 0.5, tryOut: 1, labels: 1, t });
      const c = orbit(DXR.pts().map((p) => p.clone().multiplyScalar(0.85)), [0.1, 0.0], [0.04, 0.02], 44, [80, 900, 1000, 1860]);
      const k = mv(lt, d); shoot('S10', xs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 44 }, []); blit();
    } });
    [0.4, 0.9, 1.4].forEach((o) => cue(cut(9) + o, 'tock', { gain: 0.25 })); }

  // ══ S11 · "It works like the plug in a bathtub." ══
  { const s0 = cut(10);
    add({ id: 'S11', at: s0, trans: 'cut', note: 'x-ray bathtub: water pushes the wedge-shaped plug down into the drain', draw(lt, d, t, blit) {
      gt = t; reset(); TUB.set({ press: 1, t });
      const c = orbit(TUB.pts().map((p) => p.clone().sub(V3(40, 0, 0)).multiplyScalar(0.5).add(V3(40, 0.6, 0))), [0.12, 0.02], [0.05, 0.03], 44, [80, 900, 1000, 1860]);
      const k = mv(lt, d); shoot('S11', xs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 44 }, []); blit();
    } });
    cue(cut(10) + 0.2, 'plop', { gain: 0.3 }); }

  // ══ S12 · "It has to move INWARD before it can open..." ══
  { const s0 = cut(11), wi = Wd('INWARD', 11);
    add({ id: 'S12', at: s0, trans: 'cut', note: 'x-ray: with no pressure (on the ground) the door first moves INWARD into the cabin, then swings out', draw(lt, d, t, blit) {
      gt = t; reset(); const u = clamp((t - wi + 0.2) / 0.8), v = clamp((t - wi - 0.8) / 1.0);
      DXR.set({ press: 0, inward: eio(u), swing: eio(v), labels: 0, t });
      const c = orbit(DXR.pts().map((p) => p.clone().multiplyScalar(0.72)), [0.1, 0.0], [0.03, 0.02], 44, [80, 900, 1000, 1860]);
      const k = mv(lt, d); shoot('S12', xs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 44 }, []); blit();
    } });
    cue(Wd('INWARD', 11) - 0.2, 'slide', { dur: 0.5, gain: 0.3 }); }

  // ══ S13 · "and the harder the air pushes, the tighter it seals." ══
  { const s0 = cut(12), ws = Wd('seals', 12);
    add({ id: 'S13', at: s0, trans: 'cut', note: 'x-ray: the pressure arrows grow, the door is crushed into the frame, and the seal glows bright green', draw(lt, d, t, blit) {
      gt = t; reset(); const u = clamp(lt / (d * 0.9));
      DXR.set({ press: 0.3 + 0.7 * u, seal: clamp((t - ws + 0.4) / 0.4), labels: 0, t });
      const c = orbit(DXR.pts().map((p) => p.clone().multiplyScalar(0.75)), [-0.1, 0.0], [0.04, 0.02], 44, [80, 900, 1000, 1860]);
      const k = mv(lt, d); shoot('S13', xs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 44 }, []); blit();
    } });
    cue(Wd('seals', 12) - 0.2, 'pop', { gain: 0.3 }); }

  // ══ S14 · "So Rex pulls... and pulls... and PULLS..." ══
  { const s0 = cut(13), b1 = Wn('pulls', 13, 1), b2 = Wn('pulls', 13, 2), b3 = Wn('pulls', 13, 3);
    add({ id: 'S14', at: s0, trans: 'cut', note: 'Rex heaves on the lever, harder each time; the camera punches in on every "pulls"; sweat flies; the door does not move at all', draw(lt, d, t, blit) {
      gt = t; reset(); const beat = t >= b3 - 0.1 ? 3 : t >= b2 - 0.1 ? 2 : 1; rexPull(t, beat, { mood: beat === 3 ? 'shock' : 'angry', lean: -14 - beat * 6 });
      C.door.set({ handle: 0.1, strain: beat, t }); SWEAT.set(ST.toonPt(rex, 512, 120), 1, t);
      const pts = [...person(RP, 1.6, 0.45), V3(C.DX0 + 0.25, 1.2, -1.7)];
      const z = [0, 0.35, 0.65, 1][beat];
      const c = M([3.1, 2.15, 1.1], [3.15, 2.05, 0.75], [3.1, 0.0, -1.6], [3.1, 0.0, -1.6]);
      const tb = [b1, b1, b2, b3][beat], pk = z - 0.3 + 0.3 * eio(clamp((t - tb + 0.1) / 0.2));
      const dk = V3(shake(t, tb - 0.05, 0.03 * beat), 0, 0);
      shoot('S14', cs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, clamp(pk), { ...DAY, fov: 58 }, [], [rex]); blit();
    } });
    [Wn('pulls', 13, 1), Wn('pulls', 13, 2), Wn('pulls', 13, 3)].forEach((w, i) => cue(w - 0.05, 'thud', { gain: 0.25 + i * 0.1 })); }

  // ══ S15 · "nothing." ══
  { const s0 = cut(14);
    add({ id: 'S15', at: s0, trans: 'cut', note: 'wide: Rex hangs off the lever, limp and exhausted; the door has not moved; passengers stare blankly', draw(lt, d, t, blit) {
      gt = t; reset(); rexPull(t, 0, { mood: 'sad', lean: -22, armR: [100, -10], armL: [100, 0] });
      placePas('sad', t, 0); dam.group.visible = true; DSEAT(); dam.set({ legs: 'sit', mood: 'happy', look: [0.5, 0], blink: 0, armL: [20, 0], armR: [80, -110], holdR: juice, v: 'd15' });
      const pts = [...person(RP, 1.6, 0.45), V3(C.DX0, 1.95, -1.7), V3(C.DX1, 0.1, -1.7), V3(2.35, 1.2, 1.2), V3(2.35, 0.1, -0.55)];
      const c = M([2.6, 1.95, 0.95], [2.6, 1.95, 0.92], [2.85, 0.05, -1.5]);
      shoot('S15', cs, c.from, c.to, c.at, c.at2, mv(lt, d), { ...DAY, fov: 76 }, [], [rex, dam, ...pas]); blit();
    } });
    cue(cut(14) + 0.05, 'slide', { dur: 0.7, gain: 0.2 }); }

  // ══ S16 · "Then the plane lands..." ══
  { const s0 = cut(15);
    add({ id: 'S16', at: s0, trans: 'cut', note: 'outside: the jet touches down on a sunny runway', draw(lt, d, t, blit) {
      gt = t; reset(); JET2.position.set(-10 + lt * 14, Math.max(0, 1.4 - lt * 2.2), 0); JET2.set({ gear: 1, pitch: Math.max(0, 0.08 - lt * 0.08), t });
      const pts = JET2.pts('all');
      const c = orbit(pts, [0.6, 0.45], [0.05, 0.03], 44, [60, 900, 1020, 1760]);
      const k = mv(lt, d); shoot('S16', as, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, []); blit();
    } });
    cue(cut(15) + 0.6, 'thud', { gain: 0.35 }); cue(cut(15) + 0.65, 'sizzle', { dur: 0.6, gain: 0.25 }); }

  // ══ S17 · "a flight attendant pops the door open with one finger..." ══
  { const s0 = cut(16), wo = Wd('open', 16), wf = Wd('finger', 16);
    add({ id: 'S17', at: s0, trans: 'cut', note: 'on the ground: Rex is still slumped on the lever; a flight attendant strolls over and flicks the lever with ONE finger; the door slides in, then swings open to daylight and the airstairs', draw(lt, d, t, blit) {
      gt = t; reset(); C.ground(true);
      const u = clamp((t - wo + 0.3) / 0.6), v = clamp((t - wo + 0.1) / 1.0);
      C.door.set({ handle: u, inward: eio(clamp(u * 2)) * (1 - eio(v)), swing: eio(v) * 0.25, t });
      rexPull(t, 0, { mood: v > 0.2 ? 'shock' : 'sad', lean: -22, armR: [100, -10], armL: [100, 0] });
      att.group.visible = true; const AP0 = V3(3.8, 0, -0.75), AP1 = V3(3.6, 0, -1.1); const w = clamp(lt / 1.2); const P = mix(AP0, AP1, eio(w)); att.at(P.x, 0, P.z);
      att.set({ mood: 'happy', look: [-0.6, 0], blink: blink(t), legs: w < 1 ? 'walk' : 'stand', phase: t * 7, armL: [10, 0], armR: t > wf - 0.6 ? [70, -10] : [15, 0], v: 'a' + (w < 1 ? Math.round(t * 14) % 20 : 'x') + (t > wf - 0.6) });
      const pts = [...person(RP, 1.6, 0.45), ...person(AP1, 1.55, 0.4), V3(C.DX0, 1.95, -1.7), V3(C.DX1, 0.1, -1.7)];
      const c = M([3.4, 2.15, 1.1], [3.4, 2.1, 0.95], [3.35, -0.3, -1.6]);
      const k = mv(lt, d); shoot('S17', cs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 74 }, [], [rex, att]); blit();
    } });
    cue(Wd('open', 16) - 0.3, 'tock', { gain: 0.3 }); cue(Wd('open', 16), 'whoosh', { gain: 0.35 }); }

  // ══ S18 · "and Rex falls straight out onto the stairs." ══
  { const s0 = cut(17), wf = Wd('falls', 17);
    add({ id: 'S18', at: s0, trans: 'cut', note: 'the door swings all the way out and Rex flies out of the doorway and tumbles head over heels down the airstairs', draw(lt, d, t, blit) {
      gt = t; reset(); C.ground(true); C.door.set({ handle: 1, swing: 0.25 + 0.75 * eio(clamp(lt / 0.5)), t });
      rex.group.visible = true; const f = clamp((t - wf + 0.1) / 1.3); let P;
      if (f <= 0) P = V3(3.35, 0, -1.55); else { const a = C.STAIRS(0), b = C.STAIRS(0.45 * eio(f)); P = f < 0.12 ? mix(V3(3.35, 0, -1.55), a, f / 0.12) : b; }
      const air = f > 0 && f < 1; rex.at(P.x, P.y + (air ? 0.15 : 0), P.z); rex.qaGround = P.y; rex.qaAir = air;
      rex.set({ mood: f >= 1 ? 'dizzy' : 'shock', look: [0, 0], blink: 0, legs: air ? 'jump' : f >= 1 ? 'sit' : 'stand', armL: [150, -20], armR: [150, -20], lean: air ? Math.round(Math.sin(f * 30) * 25) : 0, bob: air ? Math.round(Math.abs(Math.sin(f * 15)) * 30) : 0, v: 'r18' + Math.round(f * 40) });
      const pts = [V3(C.DX0 - 0.2, 0.0, -1.5), V3(C.DX1 + 0.2, 2.0, -1.5), C.STAIRS(1), C.STAIRS(0.5).add(V3(0, 1.8, 0))];
      const c = M([3.6, 1.8, 0.9], [3.6, 2.1, -0.7], [3.6, 0.2, -2.6], [3.6, -1.6, -3.9]);
      const k = mv(lt, d); shoot('S18', cs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 62, capOK: ['Rex'] }, [], [rex]); blit();
    } });
    [0.25, 0.5, 0.75, 1.0, 1.25, 1.5].forEach((o, i) => cue(Wd('falls', 17) + o, 'thud', { gain: 0.15 + 0.03 * i })); }

  // ══ S19 · "Should've waited for the ground." ══
  { const s0 = cut(18);
    add({ id: 'S19', at: s0, trans: 'cut', note: 'Damon, still in his seat, sips his juice and smirks at us. Hard cut.', draw(lt, d, t, blit) {
      gt = t; reset(); C.ground(true); dam.group.visible = true; const P = DSEAT(); const tk = Math.round(Math.abs(Math.sin(t * 14)));
      dam.set({ legs: 'sit', mood: 'smug', look: [0.1, -0.1], blink: 0, talk: t < 47.2 ? tk * 0.6 : 0, armL: [20, 0], armR: [80, -110], holdR: juice, v: 'd19' + tk });
      const c = M([4.3, 1.85, -0.3], [4.0, 1.78, -0.45], [2.35, 0.05, -0.55]);
      const k = mv(lt, d); shoot('S19', cs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, [], [dam]); blit();
    } }); }

  window.CAMS = {};
  return { shots: S, cues: CUES };
}
