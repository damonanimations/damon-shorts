// HOW DOES A PLANE THAT HEAVY STAY IN THE AIR? — shot list (Tall Tale 3D, playbook rules, Akira's ElevenLabs voice).
// Story: frame 1 — Rex is dangling off a jumbo jet's main wheel as it lifts off. He sneers "Metal that heavy can't fly" while
// literally flying. X-ray: tilted wing shoves air down, air shoves wing up (LIFT); same as a hand out a car window; faster =
// harder push, so engines blast down the runway. Twist: the wing-bend test (~8 m up, no snap). Payoff: the wheels fold up
// into the plane with Rex still on them; Damon on the grass: "I don't wanna say I told you so... but I told you so."
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as PL from './core/plane.js';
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
  const lineEnd = (i) => (i + 1 < 15 ? L(i + 1) : L(i) + 4);
  const cam = camera(50);
  let gt = 0;

  // ── sets ──
  const AP = PL.airport(E), aps = AP.scene;
  const J = PL.jet(); aps.add(J);
  const B = blueprint(E), bs = B.scene; B.waterline(false);
  const WX = PL.wingXray(); bs.add(WX);
  const CH = PL.carHand(E), chs = CH.scene;
  const WT = PL.wingTest(E), wts = WT.scene;
  const mk = (look, h, sc, name, ground = 0) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const dam = mk(LOOK.kid, 1.4, aps, 'Damon'), rex = markToon(new Toon({ ...LOOK.rex, extra: ['glasses'] }, { height: 1.6 }), { airborne: true }); rex.qaName = 'Rex'; aps.add(rex.group); rex.group.visible = false;

  const DAY = { tint: 0.2, tintCol: '#2A3A7A', bloom: 0.25, bloomThreshold: 0.92, exposure: 0.98, sat: 1.15, contrast: 0.4 };
  const XRAY = { tint: 0.4, tintCol: '#1D2A6B', bloom: 0.35, bloomThreshold: 0.84, exposure: 1.0, aperture: 0, ink: 0.6 };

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

  // the jet's take-off: x along the runway, height and nose-up pitch by phase u (0 rolling .. 1+ climbing)
  const fly = (u, gear = 1, flame = 1, t = 0) => { const lift = Math.max(0, u - 0.2) / 0.8; J.position.set(-6 + u * 14, lift * lift * 7, 0); J.set({ gear, pitch: 0.06 + 0.16 * Math.min(1, lift * 1.5), flame, t }); J.updateWorldMatrix(true, true); };
  // Rex hangs from the +z main gear strut: hands at the strut, body hanging below, just outboard (towards the camera)
  const RZ = 0.75, RDROP = 1.6;
  const rexAt = () => { const p = J.nosePt(0.3); return V3(p.x, p.y - RDROP, p.z + RZ); };
  const hangRex = () => { const r = rexAt(); rex.group.visible = true; rex.at(r.x, r.y, r.z); return r; };
  const rexHang = (t, extra = {}) => ({ armL: [172, -6], armR: [172, -6], legs: 'run', phase: t * 14, ...extra });
  const DG = V3(-18, 0, 10.5);   // Damon on the grass by the runway

  // ══ S01 · "Rex is hanging off a jumbo jet's wheel..." ══ frame 1: low and close under the jet's belly, Rex dangling from the wheel
  { const s0 = cut(0), ww = Wd('wheel', 0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1: bright runway, low and close under a giant jet as it lifts off; Rex dangles from the main wheel strut by both hands, legs kicking wildly, face terrified; speed streaks rush past', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = false; fly(0.55 + (t - s0) * 0.05, 1, 1, t); AP.lines(t, 1, J.position.x); const r = hangRex();
      rex.set({ mood: 'shock', look: [0.2, -0.3], blink: 0, sweat: 1, ...rexHang(t), v: 'r1' + Math.round(t * 14) % 6 });
      const pts = [...person(r, 1.6, 0.45, r.y), J.nosePt(-0.15), J.nosePt(-0.15).add(V3(2.5, 0.3, 0)), V3(r.x, 0, r.z)];
      const c = orbit(pts, [0.8, 0.65], [-0.1, -0.06], 56, [110, 930, 970, 1840]);
      const k = mv(lt, d); shoot('S01', aps, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 56 }, [], [rex]); blit();
    } });
    cue(0.2, 'chug', { dur: 2.6, gain: 0.35 }); cue(ww, 'whoosh', { gain: 0.35 }); }

  // ══ S02 · "and it's still taking off!" ══ wide: the jet climbs off the runway with Rex swinging under it; Damon gapes on the grass
  { const s0 = cut(1), wo = Wd('off', 1), DP = V3(DG.x + 10, 0, DG.z);
    add({ id: 'S02', at: s0, note: 'wide from the grass beside the runway: the whole jumbo jet climbs away nose-up, engines glowing, Rex swinging under the main wheels; Damon in the foreground drops his jaw on "off"', draw(lt, d, t, blit) {
      gt = t; fly(0.75 + (t - s0) * 0.06, 1, 1, t); AP.lines(t, 0); hangRex(); dam.group.visible = true; dam.at(DP.x, 0, DP.z);
      rex.set({ mood: 'shock', look: [0, 0], blink: 0, ...rexHang(t), v: 'r2' + Math.round(t * 14) % 6 });
      dam.set({ mood: t > wo ? 'shock' : 'worried', look: [0.6, 0.8], blink: blink(t, 1.1), armL: [60, -150], armR: [60, -150], v: 'd2' + (t > wo) });
      const c = orbit([...J.pts(), ...person(DP, 1.4, 0.4)], [0.35, 0.28], [-0.05, -0.08], 56, [40, 900, 1040, 1840]);
      const k = mv(lt, d); shoot('S02', aps, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 56 }, () => [D('jet', J.pts(), J)], [dam, rex]); blit();
    } });
    cue(wo, 'whoosh', { gain: 0.3 }); }

  // ══ S03 · "\"Metal that heavy can't fly,\" says Rex." ══ close on Rex, airborne, still sneering at the very idea
  { const s0 = cut(2), wh = Wd('heavy', 2), wf = Wd('fly', 2);
    add({ id: 'S03', at: s0, note: 'close on Rex hanging under the belly high above the runway, arms up on the strut: he sneers and shakes his head on "fly", even though he is clearly flying', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = false; fly(0.95 + (t - s0) * 0.03, 1, 1, t); const r = hangRex();
      const tk = t < wf + 0.3 ? Math.round(Math.abs(Math.sin(t * 15)) * 3) : 0, sw = Math.round(Math.sin(t * 3) * 3);
      rex.set({ mood: t > wh ? 'smug' : 'sly', look: [0.6, 0], blink: blink(t, 0.5), talk: tk / 3, ...rexHang(t), lean: sw, v: 'r3' + tk + sw + Math.round(t * 14) % 6 });
      const c = orbit([...person(r, 1.6, 0.45, r.y), J.nosePt(0)], [0.12, 0.04], [-0.5, -0.44], 50, [150, 930, 930, 1820]);
      const k = mv(lt, d); shoot('S03', aps, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, [], [rex]); blit();
    } });
    cue(wf, 'boing', { gain: 0.35 }); }

  // ══ S04 · "Wrong! The wings are tilted," ══ x-ray: a giant wing section; on "tilted" it tips its front up
  const S04 = orbit(WX.pts(), [0.15, 0.05], [0.05, 0.03], 46, [60, 930, 1020, 1800]);
  { const s0 = cut(3), ww = Wd('Wrong', 3), wt = Wd('tilted', 3);
    add({ id: 'S04', at: s0, trans: 'push', note: 'push into the x-ray: a giant glowing wing cross-section on the navy grid, air dots streaming past; on "tilted" the wing tips its front edge up', draw(lt, d, t, blit) {
      gt = t; WX.set({ air: 1, tilt: 0.02 + 0.2 * eio(clamp((t - wt + 0.1) / 0.4)), lift: 0, speed: 1, t: t - s0 });
      const dk = V3(shake(t, ww, 0.05), 0, 0);
      const k = mv(lt, d); shoot('S04', bs, S04.from.clone().add(dk), S04.to.clone().add(dk), S04.at, S04.at2, k, { ...XRAY, fov: 46 }, () => [D('wing', WX.pts(), WX)]); blit();
    } });
    cue(ww, 'thud', { gain: 0.4 }); cue(wt, 'slide', { dur: 0.5, gain: 0.22 }); }

  // ══ S05 · "so they shove tonnes of air down," ══ the air dots bend and pour downward behind the wing
  const S05 = orbit(WX.pts(), [-0.1, 0.02], [0.08, 0.04], 46, [60, 930, 1020, 1800]);
  { const s0 = cut(4), wd = Wd('down', 4);
    add({ id: 'S05', at: s0, note: 'x-ray: the streams of air dots bend round the tilted wing and pour DOWN behind it', draw(lt, d, t, blit) {
      gt = t; WX.set({ air: 1, tilt: 0.22, lift: 0, speed: 1.2, t: t - s0 + 2 });
      const k = mv(lt, d); shoot('S05', bs, S05.from, S05.to, S05.at, S05.at2, k, { ...XRAY, fov: 46 }, () => [D('wing', WX.pts(), WX)]); blit();
    } });
    cue(wd, 'whoosh', { gain: 0.3 }); }

  // ══ S06 · "and the air shoves the plane back up." ══ a big glowing LIFT arrow shoots up; the wing rises
  const S06 = orbit(WX.pts(), [0.12, 0.02], [0.02, 0.0], 46, [60, 930, 1020, 1800]);
  { const s0 = cut(5), wu = Wd('up', 5);
    add({ id: 'S06', at: s0, note: 'x-ray: on "up" a big glowing yellow LIFT arrow punches up out of the wing and the wing lifts with it', draw(lt, d, t, blit) {
      gt = t; WX.set({ air: 1, tilt: 0.22, lift: eio(clamp((t - wu + 0.25) / 0.35)), speed: 1.2, t: t - s0 + 4 });
      const k = mv(lt, d); shoot('S06', bs, S06.from, S06.to, S06.at, S06.at2, k, { ...XRAY, fov: 46 }, () => [D('wing', WX.pts(), WX)]); blit();
    } });
    cue(wu, 'pop', { gain: 0.4 }); }

  // ══ S07 · "Stick your hand out a car window and tilt it. Same thing!" ══ a red car on a sunny road, an arm out the window tilts and rises
  { const s0 = cut(6), wt = Wd('tilt', 6), ws = Wd('Same', 6);
    add({ id: 'S07', at: s0, trans: 'cut', note: 'bright road, a red car zooming (trees whipping past): a striped-sleeved arm sticks out of the window; on "tilt" the hand tips its front up and the whole arm swoops upward, air streaming past', draw(lt, d, t, blit) {
      gt = t; CH.set({ tilt: eio(clamp((t - wt + 0.1) / 0.5)), air: 1, t: t - s0 });
      const pts = [...CH.handPts(), ...CH.carPts().slice(2, 4)];
      const c = orbit(pts, [-0.3, -0.15], [0.1, 0.06], 48, [100, 930, 980, 1760]);
      const k = mv(lt, d); shoot('S07', chs, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 48 }, () => [D('hand', CH.handPts(), CH.car)]); blit();
    } });
    cue(s0 + 0.1, 'chug', { dur: 2.4, gain: 0.18 }); cue(wt, 'whoosh', { gain: 0.3 }); cue(ws, 'pop', { gain: 0.3 }); }

  // ══ S08 · "The faster you go, the harder the push." ══ x-ray again: the air speeds up, the LIFT arrow grows
  const S08 = orbit(WX.pts(), [-0.15, 0.0], [0.04, 0.02], 46, [60, 930, 1020, 1800]);
  { const s0 = cut(7), wf = Wd('faster', 7), wh = Wd('harder', 7);
    add({ id: 'S08', at: s0, trans: 'push', note: 'x-ray wing: on "faster" the air dots race by much faster; on "harder" the LIFT arrow swells', draw(lt, d, t, blit) {
      gt = t; const sp = 1 + 2.5 * clamp((t - wf + 0.1) / 0.6); WX.set({ air: 1, tilt: 0.22, lift: 0.7 + 0.6 * eio(clamp((t - wh + 0.1) / 0.4)), speed: sp, t: (t - s0) * sp });
      const k = mv(lt, d); shoot('S08', bs, S08.from, S08.to, S08.at, S08.at2, k, { ...XRAY, fov: 46 }, () => [D('wing', WX.pts(), WX)]); blit();
    } });
    cue(wf, 'zip', { gain: 0.3 }); cue(wh, 'thud', { gain: 0.35 }); }

  // ══ S09 · "That's why the engines blast it down the runway first." ══ low side shot: engines blazing, the jet roaring down the runway
  { const s0 = cut(8), wb = Wd('blast', 8);
    add({ id: 'S09', at: s0, trans: 'cut', note: 'back on the runway, low from the side: the jet (Rex already clinging under it) roars along, engines glowing orange on "blast", speed streaks flying, the camera shaking', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = false; fly(0.08 + (t - s0) * 0.05, 1, 1.4, t); AP.lines(t, 1, J.position.x); hangRex();
      rex.set({ mood: 'worried', look: [0.4, 0], blink: 0, ...rexHang(t), v: 'r9' + Math.round(t * 14) % 6 });
      const c = orbit([...J.pts()], [0.5, 0.42], [-0.04, -0.05], 54, [30, 960, 1050, 1800]);
      const dk = V3(Math.sin(t * 50) * 0.04 + shake(t, wb, 0.12), 0, 0);
      const k = mv(lt, d); shoot('S09', aps, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 54 }, () => [D('jet', J.pts(), J)], [rex]); blit();
    } });
    cue(wb, 'chug', { dur: 2.2, gain: 0.4 }); }

  // ══ S10 · "Here's the funny part:" ══ Damon on the grass, shading his eyes and laughing at the plane
  { const s0 = cut(9), wf = Wd('funny', 9);
    add({ id: 'S10', at: s0, note: 'grass by the runway: Damon shades his eyes, watching the plane climb away, and cracks up on "funny"', draw(lt, d, t, blit) {
      gt = t; fly(1.3, 1, 1, t); rex.group.visible = false; dam.group.visible = true; dam.at(DG.x, 0, DG.z);
      const b = t > wf ? Math.round(Math.abs(Math.sin(t * 14)) * 8) : 0;
      dam.set({ mood: t > wf ? 'laugh' : 'happy', look: [0.6, 0.8], blink: blink(t), armL: [20, 10], armR: [150, -40], bob: b, v: 'd10' + b });
      const c = orbit([...person(DG, 1.4, 0.45)], [0.35, 0.2], [0.06, 0.04], 50, [150, 930, 930, 1840]);
      const k = mv(lt, d); shoot('S10', aps, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, [], [dam]); blit();
    } });
    cue(wf, 'boing', { gain: 0.35 }); }

  // ══ S11 · "in one test, a jet's wings were bent up almost eight metres..." ══ hangar: a wing bends higher and higher beside a ruler
  const S11 = orbit(WT.pts(), [0.3, 0.2], [0.32, 0.26], 50, [40, 930, 1040, 1840]);
  { const s0 = cut(10), wb = Wd('bent', 10), we = Wd('eight', 10);
    add({ id: 'S11', at: s0, trans: 'whip', note: 'a bright test hangar: a long white wing clamped into a test rig; yellow cables pull it up on "bent" and it curves higher and higher beside a tall yellow ruler, the red tip reaching the 8 m mark on "eight"', draw(lt, d, t, blit) {
      gt = t; WT.set({ bend: eio(clamp((t - wb + 0.2) / (we - wb + 0.4))), t });
      const k = mv(lt, d); shoot('S11', wts, S11.from, S11.to, S11.at, S11.at2, k, { ...DAY, fov: 50 }, () => [D('wing tip', [WT.tipPt(), WT.tipPt().add(V3(0, 0.4, 0))], WT.root)]); blit();
    } });
    cue(wb, 'slide', { dur: 1.4, gain: 0.25 }); cue(we, 'tock', { gain: 0.3 }); }

  // ══ S12 · "and they didn't snap." ══ close on the bent tip at the 8 m mark: it wobbles, holds
  { const s0 = cut(11), ws = Wd('snap', 11);
    add({ id: 'S12', at: s0, note: 'close on the wing tip next to the ruler at about 8 m: it wobbles on "snap"... and holds', draw(lt, d, t, blit) {
      gt = t; const wob = t > ws - 0.1 ? Math.sin((t - ws) * 30) * 0.04 * Math.max(0, 1 - (t - ws) / 0.6) : 0; WT.set({ bend: 1 + wob, t });
      const tp = WT.tipPt(); const c = orbit([tp.clone().add(V3(-3, -1.5, 0)), tp.clone().add(V3(1.5, 1.5, 1.7)), V3(19.6, 6, 1.7), V3(19.6, 11.5, 1.7)], [0.25, 0.15], [0.02, 0.02], 46, [150, 930, 930, 1800]);
      const k = mv(lt, d); shoot('S12', wts, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, () => [D('ruler', [V3(19.6, 6.5, 1.7), V3(19.6, 11.6, 1.7)], WT.root)]); blit();
    } });
    cue(ws, 'boing', { gain: 0.35 }); }

  // ══ S13 · "Meanwhile, the wheels folded up into the plane." ══ the climbing jet folds its gear away
  { const s0 = cut(12), wf = Wd('folded', 12);
    add({ id: 'S13', at: s0, trans: 'cut', note: 'back at the airport, the jet climbing overhead seen from below: on "folded" all the landing gear swings up into the belly and the doors shut', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = false; rex.group.visible = false; fly(1.15, 1 - eio(clamp((t - wf + 0.1) / 0.8)), 1, t);
      const c = orbit([...J.pts()], [0.4, 0.32], [-0.35, -0.38], 54, [40, 930, 1040, 1800]);
      const k = mv(lt, d); shoot('S13', aps, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 54 }, () => [D('jet', J.pts(), J)]); blit();
    } });
    cue(wf, 'slide', { dur: 0.8, gain: 0.3 }); }

  // ══ S14 · "With Rex still on them." ══ close under the belly: Rex rides the wheel up; the doors snap shut; thud
  { const s0 = cut(13), wr = Wd('Rex', 13), wo = Wd('them', 13);
    add({ id: 'S14', at: s0, note: 'close under the belly: Rex, still clinging on, is carried up with the folding wheel, eyes wide; on "them" the gear doors slam shut and he is gone; the plane wobbles', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = false; const gear = 0.55 * (1 - eio(clamp((t - wr) / (wo - wr)))); fly(1.15, gear, 1, t);
      const inn = gear > 0.25; rex.group.visible = inn; if (inn) { hangRex(); rex.set({ mood: 'shock', look: [0, 0], blink: 0, ...rexHang(t, { legs: 'stand' }), v: 'r14' }); }
      const r0 = rexAt(); const c = orbit([...J.pts('nose'), ...person(r0, 1.6, 0.45, r0.y)], [0.8, 0.7], [-0.3, -0.34], 52, [120, 940, 960, 1800]);
      const dk = V3(shake(t, wo, 0.08), 0, 0);
      const k = mv(lt, d); shoot('S14', aps, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 52 }, [], inn ? [rex] : []); blit();
    } });
    cue(wo, 'thud', { gain: 0.5 }); }

  // ══ S15 · "\"I don't wanna say I told you so... but I told you so,\" says Damon." ══ Damon on the grass, the jet flying away
  { const s0 = cut(14), wl = lineEnd(14);
    add({ id: 'S15', at: s0, note: 'grass by the runway: the jet (gear up) shrinks into the sky; Damon folds his arms and smirks up at it, then gives the plane a cheeky wave for the second "told you so"; hard cut on the last word', draw(lt, d, t, blit) {
      gt = t; fly(1.5 + (t - s0) * 0.05, 0, 1, t); rex.group.visible = false; dam.group.visible = true; dam.at(DG.x, 0, DG.z);
      const late = t > s0 + (wl - s0) * 0.55, tk = Math.round(Math.abs(Math.sin(t * 15)) * 3);
      dam.set({ mood: 'smug', look: [0.5, 0.8], blink: blink(t, 1), armL: late ? [20, 10] : [60, -150], armR: late ? [160, -20] : [60, -150], talk: tk / 3, v: 'd15' + late + tk });
      const c = orbit([...person(DG, 1.4, 0.45)], [0.45, 0.4], [-0.08, -0.12], 54, [180, 930, 900, 1840]);
      const k = mv(lt, d); shoot('S15', aps, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 54 }, [], [dam]); blit();
    } });
    cue(wl - 0.4, 'pop', { gain: 0.4 }); }

  window.CAMS = {};
  return { shots: S, cues: CUES };
}
