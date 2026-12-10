// DOES PUTTING A WET PHONE IN RICE ACTUALLY WORK? — myth-busting test #2 (Tall Tale 3D, Akira's voice, no music bed).
// Frame 1: Rex's whole bedroom is full of rice, rice still pouring in through the window; only his head and arms poke out,
// holding up a dripping phone. "Hang on, buddy!" WRONG! The phone maker itself says no rice: grains get stuck in the port.
// Damon taps his phone port-down, stands it by a fan, waits up to a day. Payoff: Rex digs his phone out, plugs it in...
// nothing: the port is packed with rice. Damon: "Should've just left it on the table." (hard cut)
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as RC from './core/rice.js';
import * as ST from './core/station.js';
import { kitchen } from './core/microwave.js';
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

  // ── sets
  const BR = RC.bedroom(E), bs = BR.scene;
  const KS = kitchen(E), ks = KS.scene; KS.dish.visible = false;
  const B = blueprint(E), xs = B.scene; B.waterline(false);
  const PX = RC.portXray(); PX.rotation.x = -Math.PI / 2; xs.add(PX);
  const PXP = (sx = 2.6, y0 = -1.4, y1 = 1.6) => [V3(-sx, y0, 0), V3(sx, y0, 0), V3(-sx, y1, 0), V3(sx, y1, 0)];
  const RP = RC.phoneProp('#1C1C22'); bs.add(RP); const PL = RC.plug(); bs.add(PL);
  const RDR = RC.drops(8); bs.add(RDR);
  const TOP = 0.78, DPH = RC.phoneProp(); ks.add(DPH); DPH.position.set(0.3, TOP + 0.43, 0.72); DPH.rotation.set(-0.12, -0.35, 0); DPH.set({ lit: 1 });
  const FAN = RC.fan(); ks.add(FAN); FAN.position.set(-0.32, TOP, 0.72); FAN.rotation.y = 0.2;
  const KDR = RC.drops(8); ks.add(KDR);
  const cNo = ST.card('PUT IT IN RICE?', 'NO!', { sub: 'says the phone maker', w: 1.0 }); bs.add(cNo);
  const cDay = ST.card('DRYING TIME', '1 DAY', { col: '#2F86E6', sub: 'up to, somewhere dry', w: 1.0 }); ks.add(cDay);
  const mk = (look, h, sc, name) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const rex = mk(LOOK.rex, 1.6, bs, 'Rex'), dam = mk(LOOK.kid, 1.4, ks, 'Damon');

  const DAY0 = { tint: 0.08, tintCol: '#2A3A7A', bloom: 0.22, bloomThreshold: 0.9, exposure: 0.95, sat: 1.15, contrast: 0.42 };
  const DAY = DAY0, BRL = { ...DAY0, exposure: 0.85, sat: 1.22, contrast: 0.5 };
  const XRAY = { tint: 0.35, tintCol: '#1D2A6B', bloom: 0.45, bloomThreshold: 0.8, exposure: 1.0, aperture: 0, ink: 0.6 };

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
  const handR = (t) => { const h = t.hands?.R || [300, 430]; return ST.toonPt(t, h[0], h[1]); };
  const reset = () => { rex.group.visible = dam.group.visible = false; rex.qaGround = 0; rex.qaBuryY = null; BR.stream.set(0); BR.spray.set(V3(), 0); RP.visible = PL.visible = false; RDR.set(V3(), 0); KDR.set(V3(), 0); cNo.visible = cDay.visible = false; FAN.set({ on: 1, t: gt }); };

  const RX = V3(0.15, 0, 0.9), HI = 1.55, LO = 0.95;
  const inRice = (lvl, depth = 0.95) => { BR.setLevel(lvl); const g = lvl - depth; rex.at(RX.x, g, RX.z); rex.qaGround = g; rex.qaBuryY = lvl + 0.02; return g; };
  const rexUpper = (g, w = 0.55) => [V3(RX.x, g + 1.72, RX.z), V3(RX.x - w, g + 1.0, RX.z), V3(RX.x + w, g + 1.0, RX.z), V3(RX.x, g + 0.9, RX.z)];
  const DP = V3(-1.05, 0, 0.75);

  // ══ S01 · "Rex filled his ENTIRE room with rice..." ══ frame 1
  { const s0 = cut(0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1: a bedroom filled with rice almost to the ceiling, more rice pouring in through the open window; only Rex\'s head and arms poke out, holding a dripping phone up high', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; const g = inRice(HI);
      const bb = Math.round(Math.sin(t * 6) * 4);
      rex.set({ mood: 'worried', look: [0.2, -0.5], blink: blink(t), talk: 0, armL: [160, -10], armR: [165, -15], holdR: ph({ tilt: 0.1 }), bob: bb, v: 'r1' + bb });
      BR.stream.set(1, t); RDR.set(handR(rex).add(V3(0, -0.05, 0.05)), 1, t);
      const pts = rexUpper(g, 0.32);
      const c = orbit(pts, [-0.2, -0.15], [0.04, 0.02], 46, [80, 940, 720, 1880], [60, 920, 740, 1890]);
      const k = mv(lt, d); shoot('S01', bs, c.from, c.to, c.at, c.at2, k, { ...BRL, fov: 46 }, [], [rex]); blit();
    } });
    cue(0.02, 'sizzle', { dur: 2.6, gain: 0.35 }); }

  // ══ S02 · "to save ONE phone." ══
  { const s0 = cut(1), wo = Wd('ONE', 1);
    add({ id: 'S02', at: s0, trans: 'cut', note: 'punch in on Rex holding the dripping phone up out of the rice like a trophy', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; const g = inRice(HI);
      rex.set({ mood: 'worried', look: [0.3, -0.7], blink: 0, armL: [10, 0], armR: [165, -15], holdR: ph({ tilt: 0.1 }), v: 'r2' });
      BR.stream.set(1, t); RDR.set(handR(rex).add(V3(0, -0.05, 0.05)), 1, t);
      const pts = rexUpper(g, 0.5);
      const c = orbit(pts, [-0.12, -0.08], [0.1, 0.06], 46, [140, 900, 940, 1860], [80, 860, 1000, 1880]);
      const k = t < wo ? 0.2 * mv(lt, d) : 0.2 + 0.8 * eio(clamp((t - wo) / 0.25)); shoot('S02', bs, c.from, c.to, c.at, c.at2, k, { ...BRL, fov: 46 }, [], [rex]); blit();
    } });
    cue(Wd('ONE', 1), 'thud', { gain: 0.35 }); }

  // ══ S03 · "Hang on, buddy! The rice will suck the water out!" ══
  { const s0 = cut(2), wo = Wd('out', 2);
    add({ id: 'S03', at: s0, trans: 'cut', note: 'Rex hugs the phone and shouts to it, then shoves it down deep into the rice', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; const g = inRice(HI); const tk = Math.round(Math.abs(Math.sin(t * 15)) * 3);
      const down = t > wo - 0.25;
      rex.set({ mood: down ? 'proud' : 'worried', look: [0.4, 0.5], blink: 0, talk: t < wo + 0.3 ? tk / 3 : 0, armL: down ? [20, 0] : [120, -90], armR: down ? [-10, 0] : [140, -70], holdR: down ? null : ph({ tilt: 0.3 }), v: 'r3' + tk + down });
      const pts = rexUpper(g, 0.5);
      const c = orbit(pts, [0.2, 0.14], [0.08, 0.05], 46, [120, 900, 960, 1860]);
      const k = mv(lt, d); shoot('S03', bs, c.from, c.to, c.at, c.at2, k, { ...BRL, fov: 46 }, [], [rex]); blit();
    } });
    cue(Wd('out', 2) - 0.2, 'slide', { dur: 0.4, gain: 0.3 }); }

  // ══ S04 · "WRONG!" ══
  { const s0 = cut(3), ww = Wd('WRONG', 3);
    add({ id: 'S04', at: s0, trans: 'cut', note: 'Damon, in his kitchen, yells "WRONG!" straight into the lens; the camera slams in', draw(lt, d, t, blit) {
      gt = t; reset(); dam.group.visible = true; dam.at(DP.x, 0, DP.z);
      dam.set({ mood: 'angry', look: [0, 0], blink: 0, talk: 1, armL: [150, -10], armR: [150, -10], v: 'd4' });
      const c = orbit([...person(DP, 1.4, 0.55)], [0.15, 0.1], [-0.05, -0.03], 46, [140, 900, 940, 1880], [40, 820, 1040, 1890]);
      const dk = V3(shake(t, ww, 0.06), shake(t, ww + 0.03, 0.04), 0);
      const k = eio(clamp(lt / 0.3)); shoot('S04', ks, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 46 }, [], [dam]); blit();
    } });
    cue(ww, 'slam', { gain: 0.5 }); }

  // ══ S05 · "Apple straight up tells you: DON'T put your phone in rice!" ══
  { const s0 = cut(4), wd = Wd('DON', 4);
    add({ id: 'S05', at: s0, trans: 'cut', note: 'back in the rice room: Rex, up to his neck, looks smug; on "DON\'T" a big card slams up beside him: PUT IT IN RICE? NO! (the phone maker\'s own advice)', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; const g = inRice(HI);
      const hit = t > wd - 0.1;
      rex.set({ mood: hit ? 'shock' : 'proud', look: [0.6, 0], blink: 0, armL: [30, 0], armR: [30, 0], v: 'r5' + hit });
      const CP = V3(RX.x + 0.72, HI + 0.62, RX.z + 0.05);
      const pts = [...rexUpper(g, 0.3), CP.clone().add(V3(0.5, 0.42, 0)), CP.clone().add(V3(0.5, -0.42, 0))];
      const c = orbit(pts, [0.05, 0.0], [0.04, 0.02], 46, [80, 920, 1000, 1880]);
      const dk = V3(shake(t, wd, 0.04), 0, 0);
      const k = mv(lt, d); shoot('S05', bs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...BRL, fov: 46, pre: (cm) => { cNo.position.copy(CP); cNo.show(pop(t, wd - 0.1, 0.25)); cNo.face(cm); } }, [], [rex]); blit();
    } });
    cue(Wd('DON', 4) - 0.1, 'pop', { gain: 0.4 }); }

  // ══ S06 · "Tiny bits of rice can get stuck inside the charging port..." ══
  { const s0 = cut(5);
    add({ id: 'S06', at: s0, trans: 'push', note: 'x-ray close-up of the bottom of a phone: the charging port with its gold pins; rice grains fly up and wedge themselves inside it', draw(lt, d, t, blit) {
      gt = t; PX.set({ k: clamp((t - s0 - 0.3) / 2.2), dmg: 0, t });
      const c = orbit(PXP(1.3, -0.55, 0.8), [0.12, 0.04], [0.18, 0.12], 44, [100, 940, 980, 1800]);
      const k = mv(lt, d); shoot('S06', xs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 44 }, []); blit();
    } });
    [0.5, 0.9, 1.3, 1.7].forEach((o) => cue(cut(5) + o, 'tock', { gain: 0.18 })); }

  // ══ S07 · "and actually damage it." ══
  { const s0 = cut(6);
    add({ id: 'S07', at: s0, trans: 'cut', note: 'closer on the jammed port: the pins flash red (damaged)', draw(lt, d, t, blit) {
      gt = t; PX.set({ k: 1, dmg: 1, t });
      const pts = PXP(0.95, -0.4, 0.6);
      const c = orbit(pts, [0.12, 0.05], [0.08, 0.05], 44, [100, 900, 980, 1800]);
      const dk = V3(shake(t, s0 + 0.1, 0.05), 0, 0);
      const k = mv(lt, d); shoot('S07', xs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...XRAY, fov: 44 }, []); blit();
    } });
    cue(cut(6) + 0.1, 'zip', { gain: 0.4 }); }

  // ══ S08 · "So what does Damon do with HIS wet phone?" ══
  { const s0 = cut(7);
    add({ id: 'S08', at: s0, trans: 'cut', note: 'Damon in his sunny kitchen holds up his own dripping wet phone, calm, eyebrows raised', draw(lt, d, t, blit) {
      gt = t; reset(); dam.group.visible = true; dam.at(DP.x, 0, DP.z); DPH.visible = false;
      dam.set({ mood: 'sly', look: [0.4, -0.3], blink: blink(t), armL: [10, 0], armR: [120, -60], holdR: ph({ tilt: 0.15 }), v: 'd8' });
      KDR.set(handR(dam).add(V3(0, -0.06, 0.05)), 1, t);
      const c = orbit([...person(DP, 1.4, 0.5), V3(0.0, 1.2, 0.7)], [0.35, 0.25], [0.02, 0.0], 44, [100, 900, 980, 1880]);
      const k = mv(lt, d); shoot('S08', ks, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, [], [dam]); blit();
      DPH.visible = true;
    } }); }

  // ══ S09 · "Taps it gently, port facing down, to shake the water out..." ══
  { const s0 = cut(8);
    add({ id: 'S09', at: s0, trans: 'cut', note: 'Damon holds the phone upside down (port facing down) and taps it gently; water drips out of the bottom', draw(lt, d, t, blit) {
      gt = t; reset(); dam.group.visible = true; dam.at(DP.x, 0, DP.z); DPH.visible = false; const tap = Math.round(Math.abs(Math.sin(t * 7)) * 2);
      dam.set({ mood: 'happy', look: [0.3, 0.4], blink: blink(t), armL: [70, -70], armR: [80 + tap * 8, -60], holdR: ph({ tilt: Math.PI }), v: 'd9' + tap });
      KDR.set(handR(dam).add(V3(0, -0.12, 0.05)), 1, t);
      const c = orbit([...person(DP, 1.4, 0.5)], [0.3, 0.2], [0.0, -0.02], 40, [140, 900, 940, 1880], [100, 880, 980, 1890]);
      const k = mv(lt, d); shoot('S09', ks, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 40 }, [], [dam]); blit();
      DPH.visible = true;
    } });
    [0.3, 0.75, 1.2].forEach((o) => cue(cut(8) + o, 'plop', { gain: 0.2 })); }

  // ══ S10 · "then just leaves it somewhere dry, with a bit of airflow." ══
  { const s0 = cut(9);
    add({ id: 'S10', at: s0, trans: 'cut', note: 'Damon\'s phone stands on the table next to a little desk fan blowing a gentle breeze across it', draw(lt, d, t, blit) {
      gt = t; reset(); DPH.set({ lit: 1, wet: 1, t });
      const pts = [...DPH.pts(), V3(-0.5, TOP, 0.72), V3(-0.5, TOP + 0.55, 0.72), V3(0.6, TOP, 0.72)];
      const c = orbit(pts, [0.45, 0.05], [0.16, 0.06], 44, [160, 960, 920, 1760], [60, 880, 1020, 1840]);
      const k = mv(lt, d); shoot('S10', ks, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, []); blit();
    } });
    cue(cut(9) + 0.1, 'whoosh', { gain: 0.25 }); }

  // ══ S11 · "That's it!" ══
  { const s0 = cut(10);
    add({ id: 'S11', at: s0, trans: 'cut', note: 'Damon shrugs with both palms up, grinning: that\'s it!', draw(lt, d, t, blit) {
      gt = t; reset(); dam.group.visible = true; dam.at(DP.x, 0, DP.z);
      dam.set({ mood: 'happy', look: [0, 0], blink: 0, talk: 1, armL: [100, -40], armR: [100, -40], v: 'd11' });
      const c = orbit([...person(DP, 1.4, 0.6)], [0.2, 0.2], [-0.02, -0.02], 42, [120, 900, 960, 1880], [80, 860, 1000, 1890]);
      const k = eio(clamp(lt / 0.3)); shoot('S11', ks, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 42 }, [], [dam]); blit();
    } }); }

  // ══ S12 · "It can take up to a day... but that's the whole trick." ══
  { const s0 = cut(11), wdy = Wd('day', 11);
    add({ id: 'S12', at: s0, trans: 'cut', note: 'the phone drying by the fan; a card pops up: DRYING TIME, 1 DAY (up to)', draw(lt, d, t, blit) {
      gt = t; reset(); DPH.set({ lit: 1, wet: 0, t });
      const CP = V3(1.05, TOP + 0.62, 0.95);
      const pts = [...DPH.pts(), V3(-0.5, TOP, 0.72), CP.clone().add(V3(0.62, 0.5, 0)), CP.clone().add(V3(0.62, -0.5, 0))];
      const c = orbit(pts, [0.05, -0.05], [0.1, 0.08], 44, [80, 900, 1000, 1800]);
      const k = mv(lt, d); shoot('S12', ks, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44, pre: (cm) => { cDay.position.copy(CP); cDay.show(pop(t, wdy - 0.15, 0.25)); cDay.face(cm); } }, []); blit();
    } });
    cue(Wd('day', 11) - 0.15, 'pop', { gain: 0.3 }); }

  // ══ S13 · "Meanwhile, Rex finally digs his phone out..." ══
  { const s0 = cut(12), wo = Wd('out', 12);
    add({ id: 'S13', at: s0, trans: 'cut', note: 'Rex (the rice now down to his waist) digs like a dog, rice flying everywhere, and pulls the phone out', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; const g = inRice(LO, 0.85); const dg = Math.round(Math.sin(t * 14)); const got = t > wo;
      rex.set({ mood: got ? 'proud' : 'angry', look: [0, got ? -0.4 : 0.6], blink: 0, armL: got ? [20, 0] : [60 + dg * 25, -40], armR: got ? [160, -10] : [60 - dg * 25, -40], holdR: got ? ph({ tilt: 0.1, lit: 0 }) : null, v: 'r13' + dg + got });
      BR.spray.set(V3(RX.x, LO, RX.z + 0.2), got ? 0 : 1, t);
      const pts = [V3(RX.x, g + 1.85, RX.z), V3(RX.x - 0.55, g + 0.9, RX.z), V3(RX.x + 0.55, g + 0.9, RX.z)];
      const c = orbit(pts, [-0.12, -0.06], [0.08, 0.05], 44, [100, 900, 980, 1860]);
      const k = mv(lt, d); shoot('S13', bs, c.from, c.to, c.at, c.at2, k, { ...BRL, fov: 46 }, [], [rex]); blit();
    } });
    [0.1, 0.5, 0.9, 1.3].forEach((o) => cue(cut(12) + o, 'slide', { dur: 0.3, gain: 0.2 })); cue(Wd('out', 12), 'pop', { gain: 0.3 }); }

  // ══ S14/S15 · "plugs it in... nothing." ══
  const plugShot = (id, s0, note, stuck) => add({ id, at: s0, trans: 'cut', note, draw(lt, d, t, blit) {
    gt = t; reset(); BR.setLevel(LO); RP.visible = PL.visible = true;
    RP.position.set(-0.5, LO + 0.27, 0.9); RP.rotation.set(0, 0.25, Math.PI / 2); RP.set({ lit: 0, grains: 1, stuckOn: 1, t });
    const port = RP.port(), dirOut = V3(Math.cos(0.25), 0, -Math.sin(0.25));
    let gap; if (!stuck) gap = 0.75 - 0.6 * eio(clamp(lt / Math.max(0.3, d * 0.9))); else { const b = (lt * 3) % 1; gap = 0.15 + 0.05 * Math.abs(Math.sin(b * Math.PI)); }
    PL.position.copy(port).addScaledVector(dirOut, gap); PL.rotation.set(0, 0.25, Math.PI / 2);
    const pts = [port.clone().add(V3(0, -0.15, 0)).addScaledVector(dirOut, -0.1), port.clone().add(V3(0, 0.15, 0)).addScaledVector(dirOut, -0.1), port.clone().addScaledVector(dirOut, 0.6).add(V3(0, 0.15, 0)), port.clone().addScaledVector(dirOut, 0.6).add(V3(0, -0.15, 0))];
    const c = orbit(pts, [0.85, 0.75], [0.25, 0.2], 40, [100, 950, 980, 1750]);
    const dk = stuck ? V3(shake(t, s0 + 0.05, 0.02), 0, 0) : V3();
    const k = mv(lt, d); shoot(id, bs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...BRL, fov: 40 }, []); blit();
  } });
  plugShot('S14', cut(13), 'close on Rex\'s phone half sunk in the rice: the charging plug slides toward the port...', false);
  plugShot('S15', cut(14), '...and bumps: the port is packed with rice grains, the screen stays black', true);
  cue(cut(14) + 0.05, 'tock', { gain: 0.35 }); cue(cut(14) + 0.38, 'tock', { gain: 0.3 });

  // ══ S16 · "The port is PACKED with rice." ══
  { const s0 = Wd('port', 14) - 0.08, wp = Wd('PACKED', 14);
    add({ id: 'S16', at: s0, trans: 'cut', note: 'Rex stares at his dead black phone, horrified; camera punches in on "PACKED"', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; const g = inRice(LO, 0.85);
      rex.set({ mood: 'shock', look: [0.4, 0.1], blink: 0, armL: [10, 0], armR: [150, -50], holdR: ph({ tilt: 0.2, lit: 0 }), v: 'r16' });
      const pts = [V3(RX.x, g + 1.72, RX.z), V3(RX.x - 0.5, g + 0.95, RX.z), V3(RX.x + 0.5, g + 0.95, RX.z)];
      const c = orbit(pts, [0.1, 0.06], [0.05, 0.03], 44, [140, 900, 940, 1860], [80, 860, 1000, 1880]);
      const k = t < wp ? 0.15 * clamp(lt / 0.6) : 0.15 + 0.85 * eio(clamp((t - wp) / 0.25)); shoot('S16', bs, c.from, c.to, c.at, c.at2, k, { ...BRL, fov: 44 }, [], [rex]); blit();
    } });
    cue(Wd('PACKED', 14), 'thud', { gain: 0.4 }); }

  // ══ S17 · "Should've just left it on the table." ══
  { const s0 = cut(15);
    add({ id: 'S17', at: s0, trans: 'cut', note: 'Damon leans on his table beside his phone (screen on, working) and the fan, smirking at us. Hard cut.', draw(lt, d, t, blit) {
      gt = t; reset(); DPH.set({ lit: 1, wet: 0, t }); const P = V3(1.0, 0, 1.05); dam.group.visible = true; dam.at(P.x, 0, P.z);
      const tk = Math.round(Math.abs(Math.sin(t * 14)));
      dam.set({ mood: 'smug', look: [0.1, -0.2], blink: 0, talk: t < 38.4 ? tk * 0.6 : 0, armL: [10, 0], armR: [40, -30], lean: 4, v: 'd17' + tk });
      const c = orbit([...person(P, 1.4, 0.4), ...DPH.pts()], [-0.1, -0.15], [0.02, 0.0], 42, [100, 900, 980, 1880]);
      const k = mv(lt, d); shoot('S17', ks, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 42 }, [], [dam]); blit();
    } }); }

  window.CAMS = {};
  return { shots: S, cues: CUES };
}
