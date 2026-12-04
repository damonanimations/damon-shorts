// HOW DOES A FRIDGE STAY COLD IN A WARM KITCHEN? — shot list (Tall Tale 3D, viral format, the user's ElevenLabs voice "Carl").
// The fridge is shot in PROFILE: front + open door + icy fog on the left, hot back coils on the right.
// Story: Damon freezes in the fog at the front while Rex burns his hand on the red-hot back. Rex: "It's broken." Damon: it moves
// heat. X-ray: liquid loops, soaks up the food's heat, the pump squeezes it to the back, the coils dump it into the kitchen.
// Twist: a 1930 fridge patent (Einstein's). Payoff: Rex leaves the door open to cool the kitchen; the thermometer climbs.
// Bookend: S13 repeats S01's framing: "Now the kitchen's broken," says Damon.
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as FR from './core/fridge.js';
import { kitchen, beach } from './core/microwave.js';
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
const ICE = new THREE.Color('#BFE2FF'), WHITE = new THREE.Color('#FFFFFF'), HOT = new THREE.Color('#FF8A7A');

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'dissolve', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  // ── sets ──
  const K = kitchen(E), ks = K.scene; K.table.visible = false; K.dish.visible = false;
  const F = FR.fridge(); F.position.set(0.2, 0, 0.25); ks.add(F);
  const TH = FR.thermo(); TH.scale.setScalar(1.6); TH.position.set(1.4, 1.55, -1.37); ks.add(TH);
  const B = blueprint(E), bs = B.scene; B.waterline(false);
  const XR = FR.fridgeXray(); bs.add(XR);
  const BE = beach(E), bes = BE.scene;
  const PD = FR.patentDesk(E), pds = PD.scene;
  const mk = (look, h, sc, name) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const dam = mk(LOOK.kid, 1.4, ks, 'Damon'), rex = mk(LOOK.rex, 1.6, ks, 'Rex');
  const damB = mk(LOOK.kid, 1.4, bes, 'Damon');

  const DAY = { tint: 0.2, tintCol: '#2A3A7A', bloom: 0.25, bloomThreshold: 0.92, exposure: 0.92, sat: 1.18, contrast: 0.45 };
  const XRAY = { tint: 0.4, tintCol: '#1D2A6B', bloom: 0.35, bloomThreshold: 0.84, exposure: 1.0, aperture: 0, ink: 0.6 };
  const STUDY = { tint: 0.15, tintCol: '#5A3A1A', bloom: 0.2, bloomThreshold: 0.97, exposure: 0.9, sat: 0.9, contrast: 0.35 };

  // ── camera ──
  const shoot = (id, sc, from, to, at, at2, k, look = {}, details = [], ppl = []) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
    ppl.forEach((p) => p.face(cam));
    E.render(sc, cam, { bloom: 0.3, aperture: 0.0008, maxblur: 0.006, ...look, focus: look.focus ?? cam.position.distanceTo(tgt), t: gt });
    qa(id, sc, cam, { details: typeof details === 'function' ? details() : details });
  };
  const dirOf = (yaw, pitch) => V3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const pose = (pts, yaw, pitch, fov, box, roll = 0) => fitCam({ pts, dir: dirOf(yaw, pitch), fov, box, roll });
  const orbit = (pts, [y0, y1], [p0, p1], fov, box0, box1 = box0, roll = 0) => { const a = pose(pts, y0, p0, fov, box0, roll), b = pose(pts, y1, p1, fov, box1, roll); return { from: a.pos, to: b.pos, at: a.at, at2: b.at }; };
  const shake = (t, t0, amp = 0.05) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  const person = (p, h, w = 0.34, y = 0) => [V3(p.x, y + 0.02, p.z), V3(p.x, y + h + 0.06, p.z), V3(p.x - w, y + h * 0.55, p.z), V3(p.x + w, y + h * 0.55, p.z)];
  const D = (name, pts, obj, o = {}) => ({ name, pts, obj, ...o });

  // kitchen positions: Damon in front of the open fridge (fog), Rex at the back (coils)
  const DF = V3(-0.8, 0, 0.45), RF = V3(1.0, 0, 0.95);
  const both = () => { dam.group.visible = rex.group.visible = true; dam.at(DF.x, 0, DF.z); rex.at(RF.x, 0, RF.z); };
  const solo = (p, at) => { dam.group.visible = rex.group.visible = false; p.group.visible = true; p.at(at.x, 0, at.z); };
  const wide = () => [...person(DF, 1.4, 0.4), ...person(RF, 1.6, 0.45), ...F.pts()];

  // ══ S01 · "This fridge is freezing inside... and red-hot at the back." ══ frame 1: icy fog on Damon, Rex burns his hand on the back
  const S01 = orbit(wide(), [-0.42, -0.3], [0.08, 0.06], 52, [50, 900, 1030, 1840]);
  { const s0 = cut(0), wf = Wd('freezing', 0), wr = Wd('red-hot', 0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1, bright kitchen, the fridge side-on: its door is wide open and icy fog pours over Damon at the front (he shivers, blue-tinged); at the back the coils glow red-hot and Rex jerks his hand away on "red-hot"', draw(lt, d, t, blit) {
      gt = t; both(); F.set({ door: 1, fog: 1, hot: 1, t }); TH.set(0.35);
      const burn = t > wr - 0.05, j = Math.round(t * 30) % 2;
      dam.tint(WHITE.clone().lerp(ICE, 0.7)); dam.set({ mood: 'shock', look: [0.3, 0], blink: blink(t, 1.2), armL: [60, -150], armR: [60, -150], lean: j ? 0.8 : -0.8, v: 'd1' + j });
      rex.set({ mood: burn ? 'shock' : 'sly', look: [-0.6, 0], blink: blink(t, 0.7), armL: burn ? [160, -30] : [80, -40], armR: [20, 10], sweat: burn ? 1 : 0, v: 'r1' + burn });
      const dk = V3(shake(t, wr, 0.04), 0, 0);
      const k = mv(lt, d); shoot('S01', ks, S01.from.clone().add(dk), S01.to.clone().add(dk), S01.at, S01.at2, k, { ...DAY, fov: 52 }, () => [D('fridge', F.pts(), F)], [dam, rex]); blit();
      dam.tint('#FFFFFF');
    } });
    cue(0.25, 'sizzle', { dur: 0.9, gain: 0.2 }); cue(wf, 'zip', { gain: 0.3 }); cue(wr, 'boing', { gain: 0.4 }); }

  // ══ S02 · "\"It's broken,\" says Rex." ══ Rex shakes his burnt hand and scowls at the fridge
  const S02 = orbit([...person(RF, 1.6, 0.5), ...F.pts('back')], [-0.28, -0.15], [0.06, 0.05], 50, [130, 930, 950, 1840]);
  { const s0 = cut(1), wb = Wd('broken', 1);
    add({ id: 'S02', at: s0, note: 'kitchen, on Rex beside the glowing back coils: he shakes his burnt hand and jabs a finger at the fridge on "broken"', draw(lt, d, t, blit) {
      gt = t; solo(rex, RF); F.set({ door: 1, fog: 1, hot: 1, t });
      const j = Math.round(t * 20) % 2; rex.set({ mood: 'angry', look: [-0.8, 0], blink: blink(t, 0.4), armL: t > wb ? [150, -20] : [100 + (j ? 15 : -15), -60], armR: [20, 10], sweat: 1, v: 'r2' + (t > wb ? 'p' : j) });
      const k = mv(lt, d); shoot('S02', ks, S02.from, S02.to, S02.at, S02.at2, k, { ...DAY, fov: 50 }, () => [D('back coils', F.pts('back'), F)], [rex]); blit();
    } });
    cue(wb, 'thud', { gain: 0.35 }); }

  // ══ S03 · "Nope. A fridge doesn't make cold. It moves heat." ══ Damon, smug, wags a finger; door swings shut
  const S03 = orbit([...person(DF, 1.4, 0.45), ...F.pts('front')], [0.25, 0.1], [0.06, 0.05], 50, [110, 930, 970, 1840]);
  { const s0 = cut(2), wn = Wd('Nope', 2), wm = Wd('moves', 2);
    add({ id: 'S03', at: s0, note: 'kitchen, on Damon in front of the fridge: he wags a finger on "Nope", the door swings shut, and he grins knowingly on "moves heat"', draw(lt, d, t, blit) {
      gt = t; solo(dam, DF); F.set({ door: 1 - eio(clamp((t - wn - 0.6) / 0.8)), fog: 1 - clamp((t - wn - 0.6) / 1.2), hot: 1, t });
      dam.set({ mood: t > wm ? 'smug' : 'sly', look: [0.6, 0], blink: blink(t, 0.5), armL: [20, 10], armR: [160, -20], v: 'd3' + (t > wm) });
      const k = mv(lt, d); shoot('S03', ks, S03.from, S03.to, S03.at, S03.at2, k, { ...DAY, fov: 50 }, [], [dam]); blit();
    } });
    cue(wn, 'pop', { gain: 0.3 }); cue(wm, 'whoosh', { gain: 0.3 }); }

  // ══ S04 · "A special liquid flows through pipes inside and evaporates," ══ x-ray fridge: blue dots start looping
  const S04 = orbit(XR.pts(), [-0.15, 0.0], [0.08, 0.05], 46, [70, 930, 1010, 1820]);
  { const s0 = cut(3), wl = Wd('liquid', 3), we = Wd('evaporates', 3);
    add({ id: 'S04', at: s0, trans: 'push', note: 'push into the x-ray: a giant see-through fridge in profile on the navy grid (shelves with food, pipes up the back wall, a compressor at the bottom, coils outside the back); on "liquid" glowing blue dots start flowing round the pipe loop', draw(lt, d, t, blit) {
      gt = t; XR.set({ flow: t > wl - 0.1 ? 1 : 0, absorb: 0, squeeze: 0, dump: 0, food: 0.9, t: t - s0 });
      const k = mv(lt, d); shoot('S04', bs, S04.from, S04.to, S04.at, S04.at2, k, { ...XRAY, fov: 46 }, () => [D('fridge cutaway', XR.pts(), XR)]); blit();
    } });
    cue(wl, 'zip', { gain: 0.3 }); cue(we, 'sizzle', { dur: 0.8, gain: 0.18 }); }

  // ══ S05 · "soaking up the heat from your food," ══ orange heat streams from the glowing food into the cold pipes; the food cools
  const wLike = Wd('like', 4);
  const S05 = orbit(XR.pts('inside'), [0.15, 0.05], [0.06, 0.04], 46, [60, 940, 1020, 1800]);
  { const s0 = cut(4), ws = Wd('soaking', 4), wf = Wd('food', 4);
    add({ id: 'S05', at: s0, note: 'x-ray, inside the fridge: the food glows warm orange; on "soaking" orange heat specks stream off it into the blue pipe on the back wall; the food glow fades to cool by "food"', draw(lt, d, t, blit) {
      gt = t; XR.set({ flow: 1, absorb: clamp((t - ws + 0.1) / 0.3), squeeze: 0, dump: 0, food: 1 - eio(clamp((t - ws) / (wf - ws + 0.3))), t: t - s0 + 2 });
      const k = mv(lt, d); shoot('S05', bs, S05.from, S05.to, S05.at, S05.at2, k, { ...XRAY, fov: 46 }, () => [D('food', XR.pts('inside'), XR)]); blit();
    } });
    cue(ws, 'slide', { dur: 0.9, gain: 0.22 }); }

  // ══ S06 · "like sweat drying on your skin." ══ beach: Damon sweating in the sun; the drops dry off and he cools, relieved
  const DB = V3(-0.3, 0, 0.6);
  const S06 = orbit([...person(DB, 1.4, 0.45)], [0.25, 0.1], [0.06, 0.06], 50, [160, 930, 920, 1840]);
  { const s0 = wLike - 0.12, wd = Wd('drying', 4);
    add({ id: 'S06', at: s0, trans: 'cut', note: 'smash cut to a bright beach: Damon is red-hot and sweating in the sun on "sweat"; on "drying" the sweat dries off and he cools back to normal with a relieved, happy face', draw(lt, d, t, blit) {
      gt = t; damB.group.visible = true; damB.at(DB.x, 0, DB.z); const dry = clamp((t - wd) / 0.5);
      damB.tint(HOT.clone().lerp(WHITE, dry)); damB.set({ mood: dry > 0.5 ? 'happy' : 'tired', look: [0, 0.3], blink: blink(t), sweat: dry < 0.6 ? 1 : 0, armL: [20, 10], armR: [20, 10], v: 'db' + Math.round(dry * 4) });
      const k = mv(lt, d); shoot('S06', bes, S06.from, S06.to, S06.at, S06.at2, k, { ...DAY, fov: 50, exposure: 0.9, aperture: 0 }, [], [damB]); blit();
      damB.tint('#FFFFFF');
    } });
    cue(wd, 'whoosh', { gain: 0.25 }); }

  // ══ S07 · "A pump squeezes that warm gas to the back," ══ x-ray: the compressor pumps; the dots turn red and race to the back
  const S07 = orbit(XR.pts('back'), [-0.2, -0.05], [0.12, 0.08], 46, [80, 940, 1000, 1800]);
  { const s0 = cut(5), wp = Wd('pump', 5), wq = Wd('squeezes', 5);
    add({ id: 'S07', at: s0, trans: 'push', note: 'x-ray, at the back: the black compressor at the bottom throbs on "pump"; on "squeezes" the dots leaving it turn hot red and race up into the coils outside the back', draw(lt, d, t, blit) {
      gt = t; XR.set({ flow: 1, absorb: 0.3, squeeze: clamp((t - wq + 0.1) / 0.3), dump: 0, food: 0, t: t - s0 + 4 });
      const k = mv(lt, d); shoot('S07', bs, S07.from, S07.to, S07.at, S07.at2, k, { ...XRAY, fov: 46 }, () => [D('compressor', XR.pts('back'), XR)]); blit();
    } });
    cue(wp, 'thud', { gain: 0.3 }); cue(wq, 'chug', { dur: 1.6, gain: 0.3 }); }

  // ══ S08 · "and the coils dump the heat into your kitchen." ══ x-ray: the coils glow and heat specks blow out into the room
  const S08 = orbit(XR.pts(), [0.2, 0.08], [0.06, 0.04], 46, [50, 930, 1030, 1820]);
  { const s0 = cut(6), wd = Wd('dump', 6), wk = Wd('kitchen', 6);
    add({ id: 'S08', at: s0, note: 'x-ray, pulling back to the whole fridge: on "dump" orange heat specks pour off the red coils at the back, out into the kitchen', draw(lt, d, t, blit) {
      gt = t; XR.set({ flow: 1, absorb: 0.4, squeeze: 1, dump: clamp((t - wd + 0.1) / 0.3), food: 0, t: t - s0 + 6 });
      const k = mv(lt, d); shoot('S08', bs, S08.from, S08.to, S08.at, S08.at2, k, { ...XRAY, fov: 46 }, () => [D('fridge cutaway', XR.pts(), XR)]); blit();
    } });
    cue(wd, 'whoosh', { gain: 0.3 }); cue(wk, 'pop', { gain: 0.25 }); }

  // ══ S09 · "That hot back? That's the heat from your food!" ══ kitchen: Damon points at the back; Rex warms his hands at it
  const S09 = orbit(wide(), [-0.25, -0.15], [0.08, 0.06], 52, [50, 930, 1030, 1840]);
  { const s0 = cut(7), wh = Wd('hot', 7), wf = Wd('food', 7);
    add({ id: 'S09', at: s0, note: 'kitchen, the fridge side-on, door shut: Damon points across at the glowing back on "hot"; Rex, now curious, holds his palms up to the warm coils like a campfire on "food"', draw(lt, d, t, blit) {
      gt = t; both(); F.set({ door: 0, fog: 0, hot: 1, t });
      dam.set({ mood: 'smug', look: [0.8, 0], blink: blink(t), armL: [20, 10], armR: [100, -40], v: 'd9' });
      rex.set({ mood: t > wf ? 'happy' : 'worried', look: [-0.7, 0], blink: blink(t, 0.3), armL: t > wf - 0.3 ? [90, -60] : [20, 10], armR: t > wf - 0.3 ? [60, -70] : [20, 10], v: 'r9' + (t > wf - 0.3) });
      const k = mv(lt, d); shoot('S09', ks, S09.from, S09.to, S09.at, S09.at2, k, { ...DAY, fov: 52 }, () => [D('fridge', F.pts(), F)], [dam, rex]); blit();
    } });
    cue(wh, 'pop', { gain: 0.3 }); }

  // ══ S10 · "Here's the funny part: Albert Einstein once invented a fridge." ══ a 1930 study: chalkboard, then the pinned fridge patent
  const S10a = orbit([...PD.boardPts(), ...PD.patentPts()], [0.1, 0.02], [0.04, 0.02], 48, [60, 930, 1020, 1800]);
  const S10b = orbit(PD.patentPts(), [-0.1, 0.02], [0.03, 0.02], 46, [200, 940, 880, 1800]);
  { const s0 = cut(8), we = Wd('Einstein', 8), wf = Wd('fridge', 8);
    add({ id: 'S10', at: s0, trans: 'whip', note: 'warm 1930 study: a chalkboard of equations (E = mc²) beside a desk lamp; on "Einstein" the camera glides across to a pinned patent sheet, REFRIGERATION, Nov. 11, 1930, with a line drawing of a fridge, landing on "fridge"', draw(lt, d, t, blit) {
      gt = t; const u = eio(clamp((t - we + 0.2) / 0.9)), k = mv(lt, d);
      const from = mix(S10a.from, S10b.from, u), to = mix(S10a.to, S10b.to, u), at = mix(S10a.at, S10b.at, u), at2 = mix(S10a.at2, S10b.at2, u);
      shoot('S10', pds, from, to, at, at2, k, { ...STUDY, fov: 47 }); blit();
    } });
    cue(we, 'whoosh', { gain: 0.3 }); cue(wf, 'ding', { gain: 0.3 }); }

  // ══ S11 · "So Rex left the door open to cool down the kitchen..." ══ heatwave: Rex basks in front of the open fridge
  const RO = V3(-0.8, 0, 0.45), THP = [V3(1.25, 1.05, -1.37), V3(1.55, 2.02, -1.37)];
  const S11 = orbit([...person(RO, 1.6, 0.5), ...F.pts('front'), ...THP], [0.2, 0.08], [0.06, 0.05], 50, [90, 930, 990, 1840]);
  { const s0 = cut(9), wo = Wd('open', 9), wc = Wd('cool', 9);
    add({ id: 'S11', at: s0, note: 'kitchen: Rex, sweaty and smug, flings the fridge door open on "open" and stands in the icy fog with his arms spread wide; the wall thermometer behind him sits low', draw(lt, d, t, blit) {
      gt = t; solo(rex, RO); F.set({ door: eio(clamp((t - wo + 0.2) / 0.4)), fog: clamp((t - wo) / 0.5), hot: 1, t }); TH.set(0.35);
      rex.set({ mood: t > wc ? 'happy' : 'smug', look: [0.5, 0], blink: t > wc ? 1 : blink(t), armL: t > wo ? [150, -10] : [20, 10], armR: t > wo ? [150, -10] : [20, 10], sweat: 1, v: 'r11' + (t > wo) + (t > wc) });
      const k = mv(lt, d); shoot('S11', ks, S11.from, S11.to, S11.at, S11.at2, k, { ...DAY, fov: 50 }, () => [D('thermometer', THP, TH)], [rex]); blit();
    } });
    cue(wo, 'whoosh', { gain: 0.3 }); }

  // ══ S12 · "and made it hotter." ══ the thermometer shoots up; Rex turns red and wilts
  const S12 = orbit([...person(RO, 1.6, 0.5), ...THP], [0.05, -0.05], [0.05, 0.04], 50, [140, 930, 940, 1840]);
  { const s0 = cut(10), wh = Wd('hotter', 10);
    add({ id: 'S12', at: s0, trans: 'cut', note: 'kitchen, on Rex and the thermometer: on "hotter" the red line shoots to the top and Rex goes bright red and droopy, sweat flying', draw(lt, d, t, blit) {
      gt = t; solo(rex, RO); F.set({ door: 1, fog: 0.6, hot: 1, t }); const hk = eio(clamp((t - wh + 0.3) / 0.5)); TH.set(0.35 + 0.6 * hk);
      rex.tint(WHITE.clone().lerp(HOT, hk)); rex.set({ mood: hk > 0.5 ? 'tired' : 'worried', look: [0, 0], blink: 0, armL: [10, 6], armR: [10, 6], sweat: 1, v: 'r12' + Math.round(hk * 3) });
      const dk = V3(shake(t, wh, 0.04), 0, 0);
      const k = mv(lt, d); shoot('S12', ks, S12.from.clone().add(dk), S12.to.clone().add(dk), S12.at, S12.at2, k, { ...DAY, fov: 50 }, () => [D('thermometer', THP, TH)], [rex]); blit();
      rex.tint('#FFFFFF');
    } });
    cue(wh, 'boing', { gain: 0.4 }); }

  // ══ S13 · "\"Now the kitchen's broken,\" says Damon." ══ bookend: S01's framing; Rex wilted and red; Damon smug at the front
  const S13 = orbit(wide(), [-0.42, -0.3], [0.08, 0.06], 52, [50, 900, 1030, 1840]);
  { const s0 = cut(11), wb = Wd('broken', 11);
    add({ id: 'S13', at: s0, note: 'bookend: S01\'s framing; the door hangs open and the thermometer is maxed; Rex slumps red and sweaty by the hot back, Damon stands at the front with his arms folded and smirks on "broken"; hard cut on the last word', draw(lt, d, t, blit) {
      gt = t; both(); F.set({ door: 1, fog: 0.5, hot: 1, t }); TH.set(0.95);
      const tk = t < wb + 0.35 ? Math.round(Math.abs(Math.sin(t * 15)) * 3) : 0;
      dam.set({ mood: 'smug', look: [0.8, 0], blink: blink(t, 1), armL: [60, -150], armR: [60, -150], talk: tk / 3, v: 'd13' + tk });
      rex.tint(HOT); rex.set({ mood: 'tired', look: [-0.3, 0], blink: 0, armL: [10, 6], armR: [10, 6], sweat: 1, v: 'r13' });
      const k = mv(lt, d); shoot('S13', ks, S13.from, S13.to, S13.at, S13.at2, k, { ...DAY, fov: 52 }, () => [D('fridge', F.pts(), F)], [dam, rex]); blit();
      rex.tint('#FFFFFF');
    } });
    cue(wb, 'pop', { gain: 0.4 }); }

  window.CAMS = { S01, S13 };
  return { shots: S, cues: CUES };
}
