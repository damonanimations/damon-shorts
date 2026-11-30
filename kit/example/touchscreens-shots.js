// HOW DOES YOUR PHONE KNOW WHERE YOUR FINGER IS? — the shot list (Tall Tale 3D, viral format + premium pass + QA gate).
// A shot: { id, at, note, trans, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
// Sets: a bright snowy street with a bus stop (Damon, Rex, a crowd, the SAUSAGE PHONE PEN stall), a macro copy of the same
// street for giant-phone close-ups, and the navy blueprint room for the x-ray touch grid.
// Story: Damon texts with a sausage; Rex ("Gross. Watch a pro.") can't work his phone in thick mittens.
// Running gag: Rex's phone keeps buzzing (Mum calling) and the missed-call count climbs: 1, 2 ... 7. Payoff: "the pro" answers it with a sausage.
// Bookend: S19b repeats S01's framing, now with Rex tapping his phone with the sausage.
import * as THREE from 'three';
import { clamp, lerp, eo, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as TC from './core/touch.js';
import { blueprint } from './core/sub.js';
import { Toon } from './core/toon.js';
import { QA, qa, fitCam, markToon } from './core/qa.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * eio(u); };
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  rex: { body: '#E07A2E', hat: 'beanie', hatCol: '#2E8B57', pattern: 'plain', extra: ['glasses'] },
  e1: { body: '#9A7FE8', hat: 'bowler', hatCol: '#2A2350', pattern: 'plain', neck: 'scarf', neckCol: '#F2C230', extra: ['mustache'] },
  e2: { body: '#E86A8A', hat: 'beanie', hatCol: '#3C6FB6', pattern: 'stripes', patCol: '#F4EFE4', neck: 'scarf', neckCol: '#3C6FB6', extra: ['blush'] },
  e3: { body: '#2E8A8A', hat: 'cap', hatCol: '#F2C230', pattern: 'plain', kid: true, extra: ['freckles'] },
  e4: { body: '#7A4A2E', hat: 'boater', hatCol: '#F4EFE4', pattern: 'check', patCol: '#A8693E', neck: 'scarf', neckCol: '#D8343F', extra: ['glasses'] },
};

// ── 2D hand props (canvas px; (x, y) = the hand). Phones sit just above the hand, in front of the chest. ──
const phone2D = (g, x, y, buzz = 0, j = 0) => { g.save(); g.translate(x + 22 + j, y - 52);
  g.fillStyle = INK; g.beginPath(); g.roundRect(-34, -60, 68, 120, 13); g.fill();
  const gr = g.createLinearGradient(0, -52, 0, 52); gr.addColorStop(0, '#CFEAFF'); gr.addColorStop(1, '#8FC4FF'); g.fillStyle = gr; g.beginPath(); g.roundRect(-27, -52, 54, 102, 7); g.fill();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-21, -40, 30, 13, 6); g.fill(); g.fillStyle = '#3C8BFF'; g.beginPath(); g.roundRect(-6, -20, 28, 13, 6); g.fill();
  if (buzz > 0) { g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; [-1, 1].forEach((s) => { for (let k = 0; k < Math.ceil(buzz * 3); k++) { const r = 46 + k * 14; g.beginPath(); g.arc(0, 0, r, s > 0 ? -0.45 : Math.PI - 0.45, s > 0 ? 0.45 : Math.PI + 0.45); g.stroke(); } }); }
  g.restore(); };
const mitten2D = (g, x, y) => { g.save(); g.translate(x, y); g.lineWidth = 6; g.strokeStyle = INK;
  g.fillStyle = '#F4EFE4'; g.beginPath(); g.roundRect(-22, 18, 44, 18, 6); g.fill(); g.stroke(); g.fillStyle = '#D8343F'; g.fillRect(-19, 23, 38, 7);
  g.fillStyle = '#2E8B57'; g.beginPath(); g.ellipse(0, -4, 28, 32, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(-24, 6, 11, 16, 0.6, 0, 7); g.fill(); g.stroke(); g.restore(); };
const sausage2D = (g, x, y, len = 92) => { g.save(); g.translate(x, y); g.rotate(-2.68); g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(-12, 0); g.lineTo(len, 0); g.stroke();
  g.strokeStyle = '#B8432A'; g.lineWidth = 20; g.beginPath(); g.moveTo(-12, 0); g.lineTo(len, 0); g.stroke();
  g.strokeStyle = 'rgba(255,214,196,0.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(8, -5); g.lineTo(len - 20, -5); g.stroke(); g.restore(); };
const balloon2D = (g, x, y) => { g.save(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 70, y - 120, x + 128, y - 228); g.stroke();
  g.translate(x + 128, y - 286); g.fillStyle = '#D8343F'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 50, 60, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-16, -22, 10, 16, -0.4, 0, 7); g.fill();
  g.strokeStyle = '#F2C230'; g.lineWidth = 6; [[-70, -30, -1], [-20, -86, -1], [-66, 34, -1], [24, -84, 1]].forEach(([dx, dy, s]) => { g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx + s * 12, dy + 10); g.lineTo(dx + s * 2, dy + 16); g.lineTo(dx + s * 16, dy + 28); g.stroke(); }); g.restore(); };
// composites (v in the toon state carries the animated values so the cut-out redraws)
const P = {
  phone: (g, x, y) => phone2D(g, x, y),
  tapSausage: (g, x, y) => sausage2D(g, x, y),
  balloon: (g, x, y) => { g.save(); g.translate(x - 56, y - 52); g.fillStyle = '#D8343F'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 58, 66, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-8, 66); g.lineTo(0, 58); g.lineTo(8, 66); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-20, -26, 11, 18, -0.4, 0, 7); g.fill();
    g.strokeStyle = '#F2C230'; g.lineWidth = 6; [[-78, -34, -1], [78, -30, 1], [-74, 30, -1], [74, 34, 1]].forEach(([dx, dy, sd]) => { g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx + sd * 12, dy + 10); g.lineTo(dx + sd * 2, dy + 16); g.lineTo(dx + sd * 16, dy + 28); g.stroke(); }); g.restore(); },
  rexPhone: (buzz, j) => { const f = (g, x, y) => { phone2D(g, x, y, buzz, j); mitten2D(g, x, y); }; f.cover = true; return f; },
  mitten: (() => { const f = (g, x, y) => mitten2D(g, x, y); f.cover = true; return f; })(),
  offer: (g, x, y) => { g.save(); g.translate(x, y); g.rotate(-Math.PI / 2); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 40; g.beginPath(); g.moveTo(-10, 0); g.lineTo(130, 0); g.stroke();
    g.strokeStyle = '#B8432A'; g.lineWidth = 28; g.beginPath(); g.moveTo(-10, 0); g.lineTo(130, 0); g.stroke(); g.strokeStyle = 'rgba(255,214,196,0.7)'; g.lineWidth = 6; g.beginPath(); g.moveTo(14, -7); g.lineTo(104, -7); g.stroke(); g.restore(); },
  rexSausage: (() => { const f = (g, x, y) => { sausage2D(g, x, y, 100); mitten2D(g, x, y); }; f.cover = true; return f; })(),
};
const HOLD = [60, -150];   // arm pose that brings the hand in front of the chest

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'cut', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  // ── sets ──
  const ST = TC.snowStreet(E), ss = ST.scene;            // characters
  const MC = TC.snowStreet(E), ms = MC.scene;            // macro copy for the giant phone
  const B = blueprint(E), bs = B.scene; B.waterline(false);
  const mk = (look, h, sc, name) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const dam = mk(LOOK.kid, 1.4, ss, 'Damon'), rex = mk(LOOK.rex, 1.6, ss, 'Rex');
  const ex = [mk(LOOK.e1, 1.75, ss, 'man in bowler'), mk(LOOK.e2, 1.65, ss, 'woman in beanie'), mk(LOOK.e3, 1.35, ss, 'kid in yellow cap'), mk(LOOK.e4, 1.72, ss, 'man in boater')];
  const people = [dam, rex, ...ex];
  // macro rig: giant phone held from behind by a hand, a tapper coming in from the right
  const PH = TC.bigPhone(); PH.position.set(0.4, 3.2, 3.2); ms.add(PH);
  const holdM = TC.hand3D('mitten', 1.25), holdI = TC.hand3D('ink', 1.15); [holdM, holdI].forEach((h) => { h.position.set(PH.position.x + 0.02, PH.position.y - 0.86, PH.position.z - 0.24); ms.add(h); });
  const tapS = TC.sausage3D(1.4, 0.075), tapM = TC.hand3D('mitten', 1.25); ms.add(tapS, tapM);
  // x-ray rig
  const RG = TC.touchRig(); bs.add(RG);
  const FG = TC.finger3D(); bs.add(FG);
  const XM = TC.hand3D('mitten', 0.5); XM.rotation.x = Math.PI / 2; bs.add(XM);
  const XS = TC.sausage3D(0.8, 0.05); bs.add(XS);
  const GLASS_TOP = 0.1025;

  const DAY = { tint: 0.22, tintCol: '#2A3A7A', bloom: 0.25, bloomThreshold: 0.92, exposure: 1.0, sat: 1.12, contrast: 0.3 };
  const MACRO = { ...DAY, aperture: 0.004, maxblur: 0.012 };
  const XRAY = { tint: 0.4, tintCol: '#1D2A6B', bloom: 0.32, bloomThreshold: 0.86, exposure: 1.0, aperture: 0, ink: 0.6 };

  const resetS = (t) => { ST.snow(t); ST.signPole.visible = true; people.forEach((p) => (p.group.visible = false)); ST.prints.visible = false; };
  const resetM = (t) => { MC.snow(t); MC.flakes.visible = false; holdM.visible = holdI.visible = tapS.visible = tapM.visible = false; PH.position.set(0.4, 3.2, 3.2); PH.rotation.set(0, 0, 0); PH.updateWorldMatrix(true, true); };
  const resetX = (t) => { RG.set({}); RG.sparks(t, 0, 0, 0.3, 0); FG.visible = XM.visible = XS.visible = false; FG.update(t, 0); };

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
  const person = (p, h, w = 0.34) => [V3(p.x, p.y + 0.02, p.z), V3(p.x, p.y + h + 0.06, p.z), V3(p.x - w, p.y + h * 0.55, p.z), V3(p.x + w, p.y + h * 0.55, p.z)];
  const D = (name, pts, obj, o = {}) => ({ name, pts, obj, ...o });

  // positions on the footpath (bus stop behind at x -0.2; bench front edge z -0.38)
  const DM = V3(-0.95, 0, 0.45), RX = V3(0.3, 0, 0.6);
  const damTap = (t, extra = {}) => ({ armL: HOLD, armR: [60 + 7 * Math.sin(t * 12), -150], holdL: P.phone, holdR: P.tapSausage, ...extra });
  const buzzOf = (t, k) => ({ v: 'b' + Math.round(k * 3) + (Math.round(t * 30) % 2), j: k > 0 ? ((Math.round(t * 30) % 2) ? 4 : -4) * k : 0 });
  const rexHold = (t, k, armR = [20, 10], holdR = P.mitten) => { const b = buzzOf(t, k); return { armL: HOLD, holdL: P.rexPhone(k, b.j), v: b.v + (holdR === P.rexSausage ? 's' : 'm'), armR, holdR }; };

  // ══ S01 · "He's texting with a sausage." ══ bright snowy bus stop, close on Damon tapping his phone with a sausage
  const S01 = orbit([...person(DM, 1.4, 0.36)], [0.18, 0.04], [-0.03, -0.05], 52, [170, 930, 910, 1830]);
  { const s0 = cut(0), ws = Wd('sausage', 0);
    add({ id: 'S01', at: s0, note: 'bright snowy bus stop, snow falling: close on Damon happily tapping his phone with a sausage (frame 1)', draw(lt, d, t, blit) {
      gt = t; resetS(t); dam.group.visible = true; dam.at(DM.x, 0, DM.z);
      dam.set({ mood: t > ws ? 'smug' : 'happy', look: [-0.3, 0.5], blink: blink(t), ...damTap(t), v: 'tap' + Math.round(t * 12) });
      const k = mv(lt, d); shoot('S01', ss, S01.from, S01.to, S01.at, S01.at2, k, { ...DAY, fov: 52 }, [], [dam]); blit();
    } });
    cue(0.3, 'tock', { gain: 0.3 }); cue(0.9, 'tock', { gain: 0.3 }); cue(ws, 'pop', { gain: 0.4 }); }

  // ══ S02 · "And it works." ══ macro: the sausage taps SEND, the message pops up "Sent ✓"
  const phoneShot = (yaw0, yaw1, p0, p1, fov = 44, names = ['screen']) => { resetM(0); return orbit(names.flatMap((n) => PH.pts(n)), [yaw0, yaw1], [p0, p1], fov, [90, 940, 990, 1790]); };
  const tapAt = (obj, u, v, press, dir = V3(0.35, 0.28, 0.89)) => { PH.updateWorldMatrix(true, true); const p = PH.screenUV(u, v).applyMatrix4(PH.matrixWorld); const n = dir.clone().normalize();
    obj.quaternion.setFromUnitVectors(V3(0, 1, 0), n); obj.position.copy(p).addScaledVector(n, 0.01 + (1 - press) * 0.35); };
  const S02 = phoneShot(0.12, -0.04, 0.08, 0.04);
  { const s0 = cut(1), ww = Wd('works', 1);
    add({ id: 'S02', at: s0, note: 'macro, snowy street blurred behind: Damon\'s ink hand holds the giant phone; the sausage taps SEND on "works" and "Bus stop! Sent" pops up', draw(lt, d, t, blit) {
      gt = t; resetM(t); holdI.visible = true; tapS.visible = true;
      const press = t < ww ? clamp((t - s0) / (ww - s0)) : 1 - clamp((t - ww) / 0.25) * 0.8;
      PH.set({ mode: 'chat', sent: clamp((t - ww) / 0.3), tap: t > ww - 0.05 && t < ww + 0.2 ? 1 : 0 }); tapAt(tapS, 0.856, 0.921, eo(press));
      const k = mv(lt, d); shoot('S02', ms, S02.from, S02.to, S02.at, S02.at2, k, { ...MACRO, fov: 44 }, () => [D('phone screen', PH.pts('top'), PH)]); blit();
    } });
    cue(ww, 'ding', { gain: 0.4 }); }

  // ══ S03 · "\"Gross,\" says Rex. \"Watch a pro.\"" ══ two-shot: Rex in mittens sneers, holds up his (buzzing) phone
  const S03 = orbit([...person(DM, 1.4, 0.4), ...person(RX, 1.6, 0.42)], [-0.12, 0.06], [0.08, 0.05], 54, [80, 930, 1000, 1830]);
  { const s0 = cut(2), wg = Wd('gross', 2), ww = Wd('watch', 2);
    add({ id: 'S03', at: s0, note: 'two-shot at the bus stop: Rex (orange coat, green beanie, glasses, green mittens) sneers "Gross" at Damon\'s sausage, then lifts his phone on "Watch a pro"; his phone is buzzing', draw(lt, d, t, blit) {
      gt = t; resetS(t); dam.group.visible = rex.group.visible = true; dam.at(DM.x, 0, DM.z); rex.at(RX.x, 0, RX.z);
      dam.set({ mood: t > wg ? 'sly' : 'happy', look: [0.8, 0], blink: blink(t), ...damTap(t, { armR: HOLD }), v: 'd3' });
      rex.set({ mood: t > ww ? 'smug' : t > wg - 0.1 ? 'angry' : 'neutral', look: [-0.8, 0], blink: blink(t, 0.9), ...rexHold(t, 0.34, t > ww ? [40, 20] : [20, 10]) });
      const k = mv(lt, d); shoot('S03', ss, S03.from, S03.to, S03.at, S03.at2, k, { ...DAY, fov: 54 }, [], [dam, rex]); blit();
    } });
    cue(wg, 'boing', { gain: 0.35 }); cue(s0 + 0.3, 'alarm', { dur: 1.2, gain: 0.25 }); }

  // ══ S04 · "But his thick gloves do nothing." ══ macro: Rex's mitten jabs the green answer button; nothing; missed calls 1 -> 2
  const S04 = phoneShot(-0.1, 0.06, 0.06, 0.1);
  { const s0 = cut(3), wt = Wd('thick', 3), wn = Wd('nothing', 3);
    add({ id: 'S04', at: s0, note: 'macro: Rex\'s phone (Mum calling, 1 MISSED) in his left mitten; his right mitten mashes the green button on "thick" and "nothing": nothing happens, the badge ticks to 2 MISSED', draw(lt, d, t, blit) {
      gt = t; resetM(t); holdM.visible = tapM.visible = true;
      const jab = Math.max(0, Math.sin(clamp((t - wt + 0.15) / 0.3) * Math.PI), Math.sin(clamp((t - wn + 0.15) / 0.3) * Math.PI));
      PH.set({ mode: 'call', missed: t > wn + 0.1 ? 2 : 1 }); PH.position.x = 0.4 + (Math.round(t * 30) % 2 ? 0.006 : -0.006);
      { PH.updateWorldMatrix(true, true); const n = V3(0.45, 0.2, 0.87).normalize(), p = PH.screenUV(0.746, 0.827).applyMatrix4(PH.matrixWorld); tapM.quaternion.setFromUnitVectors(V3(0, 1, 0), n.clone().negate()); tapM.position.copy(p).addScaledVector(n, 0.52 + (1 - jab) * 0.32); }
      const k = mv(lt, d); shoot('S04', ms, S04.from, S04.to, S04.at, S04.at2, k, { ...MACRO, fov: 44 }, () => [D('missed-call badge', PH.pts('top'), PH)]); blit();
    } });
    cue(wt, 'thud', { gain: 0.4 }); cue(wn, 'thud', { gain: 0.4 }); }

  // ══ S05 · "See, under the glass is a grid of see-through wires," ══ x-ray: the glass lifts off, the wire grid lights up
  const XP = (names) => names.flatMap((n) => RG.pts(n));
  const S05 = orbit(XP(['phone']), [0.5, 0.25], [0.95, 0.75], 46, [60, 930, 1020, 1800], undefined, 0.2);
  { const s0 = cut(4), wg = Wd('glass', 4), wr = Wd('grid', 4), ww = Wd('wires', 4);
    add({ id: 'S05', at: s0, note: 'x-ray on the navy blueprint grid: the phone lies flat; the glass sheet lifts off on "glass" and a grid of glowing cyan and pink wires lights up on "grid"', draw(lt, d, t, blit) {
      gt = t; resetX(t); const w = clamp((t - wr + 0.1) / 0.3);
      RG.set({ lift: eo(clamp((t - wg + 0.1) / 0.6)), wires: w, charge: 0.25 * w + 0.3 * clamp((t - ww) / 0.3) });
      const k = mv(lt, d); shoot('S05', bs, S05.from, S05.to, S05.at, S05.at2, k, { ...XRAY, fov: 46, roll: 0.2 }, () => [D('wire grid', RG.pts('grid'), RG)]); blit();
    } });
    cue(wg, 'whoosh', { gain: 0.35 }); cue(wr, 'zip', { gain: 0.4 }); }

  // ══ S06a · "each crossing holding a tiny charge," ══ close: every crossing glows with charge
  const S06 = orbit(RG.pts('grid'), [0.3, 0.05], [0.75, 0.65], 50, [60, 930, 1020, 1800]);
  { const s0 = cut(5), wc = Wd('charge', 5), wl = Wd('like', 5);
    add({ id: 'S06a', at: s0, note: 'x-ray close on the grid: the yellow charge dots at every crossing swell and glow on "charge"', draw(lt, d, t, blit) {
      gt = t; resetX(t); RG.set({ lift: 0, charge: 0.55 + 0.45 * clamp((t - wc + 0.1) / 0.3) + 0.08 * Math.sin(t * 8) });
      const k = mv(lt, d); shoot('S06a', bs, S06.from, S06.to, S06.at, S06.at2, k, { ...XRAY, fov: 50 }, () => [D('charged crossings', [RG.gridPt(1, 3), RG.gridPt(5, 3), RG.gridPt(1, 8), RG.gridPt(5, 8)], RG)]); blit();
    } });
    cue(wc, 'zip', { gain: 0.35 });

    // ══ S06b · "like static on a balloon." ══ street: Damon holds up a crackling balloon; Rex unimpressed, phone buzzing
    const S06b = orbit([...person(DM, 1.4, 0.45), V3(DM.x + 0.3, 2.05, DM.z), ...person(RX, 1.6, 0.4)], [0.22, 0.32], [0.05, 0.07], 54, [80, 930, 1000, 1830]);
    add({ id: 'S06b', at: wl - 0.06, note: 'bus stop: Damon holds up a red balloon crackling with static; Rex rolls his eyes, his phone still buzzing', draw(lt, d, t, blit) {
      gt = t; resetS(t); dam.group.visible = rex.group.visible = true; dam.at(DM.x, 0, DM.z); rex.at(RX.x, 0, RX.z);
      dam.set({ mood: 'happy', look: [0.2, -0.6], blink: blink(t), armL: HOLD, armR: HOLD, holdR: P.balloon, v: 'bal3' });
      rex.set({ mood: 'tired', look: [-0.6, -0.4], blink: blink(t, 1.1), ...rexHold(t, 0.5) });
      const k = mv(lt, d); shoot('S06b', ss, S06b.from, S06b.to, S06b.at, S06b.at2, k, { ...DAY, fov: 54 }, [], [dam, rex]); blit();
    } });
    cue(wl, 'zip', { gain: 0.3 }); cue(wl + 0.4, 'alarm', { dur: 1.0, gain: 0.22 }); }

  // ══ S07 · "Your finger is salty water, so it conducts electricity." ══ x-ray finger: salty water inside, zaps run down it
  const F0 = V3(0, 0.62, 0);
  const S07 = orbit([V3(-0.12, 0.62, 0), V3(0.12, 0.62, 0), V3(-0.12, 1.5, 0), V3(0.12, 1.5, 0), RG.gridPt(2, 5), RG.gridPt(4, 8)], [0.2, -0.05], [0.18, 0.12], 48, [60, 930, 1020, 1800]);
  { const s0 = cut(6), ws = Wd('salty', 6), we = Wd('electricity', 6);
    add({ id: 'S07', at: s0, note: 'x-ray: a giant see-through finger hovers over the grid; inside it, blue salty water with salt grains; on "electricity" yellow zaps run down to the tip', draw(lt, d, t, blit) {
      gt = t; resetX(t); RG.set({ lift: 0, charge: 1 }); FG.solid(false); FG.visible = true; FG.position.copy(F0); FG.update(t, clamp((t - we + 0.1) / 0.2));
      const k = mv(lt, d); shoot('S07', bs, S07.from, S07.to, S07.at, S07.at2, k, { ...XRAY, fov: 48 }, () => [D('finger', FG.pts(), FG, { optional: true })]); blit();
    } });
    cue(ws, 'plop', { gain: 0.35 }); cue(we, 'zip', { gain: 0.45 }); }

  // ══ S08 · "Touch the glass, and it steals a little charge underneath." ══ the finger lands; sparks flow up from the crossings under it
  const TP = RG.gridPt(3, 6), DR = { x: TP.x, z: TP.z, r: 0.2 };
  const S08 = orbit([V3(TP.x - 0.25, 0.06, TP.z - 0.25), V3(TP.x + 0.25, 0.06, TP.z + 0.25), V3(TP.x, 0.9, TP.z)], [0.6, 0.35], [0.4, 0.32], 48, [60, 930, 1020, 1800]);
  { const s0 = cut(7), wt = Wd('touch', 7), wst = Wd('steals', 7);
    add({ id: 'S08', at: s0, note: 'x-ray: the finger presses onto the glass on "touch"; on "steals" sparks of charge stream up into the fingertip and the crossings under it go dim', draw(lt, d, t, blit) {
      gt = t; const down = eio(clamp((t - wt + 0.25) / 0.35)); resetX(t); FG.solid(true); FG.visible = true; FG.position.set(TP.x, lerp(0.42, GLASS_TOP, down), TP.z); FG.update(t, 0);
      const st = clamp((t - wst + 0.15) / 0.3); RG.set({ lift: 0, charge: 1, drains: [{ ...DR, k: 0.85 * st }] }); RG.sparks(t, TP.x, TP.z, GLASS_TOP + 0.3, st * (1 - clamp((t - wst - 1.6) / 0.4)));
      const k = mv(lt, d); shoot('S08', bs, S08.from, S08.to, S08.at, S08.at2, k, { ...XRAY, fov: 48 }, () => [D('fingertip', FG.pts().slice(0, 2), FG, { optional: true })]); blit();
    } });
    cue(wt, 'tock', { gain: 0.4 }); cue(wst, 'zip', { gain: 0.4 }); }

  // ══ S09 · "The phone checks every crossing, many times a second," ══ a scan bar sweeps the rows, faster and faster
  const S09 = orbit(XP(['grid']), [-0.3, -0.08], [1.05, 0.95], 46, [60, 930, 1020, 1800]);
  { const s0 = cut(8), wm = Wd('many', 8);
    const scanAt = (t) => { const sp = t < wm ? 0.9 : 0.9 + 4 * clamp((t - wm) / 0.8); return ((t - s0) * sp + (t > wm ? (t - wm) * 2 : 0)) % 1; };
    add({ id: 'S09', at: s0, note: 'x-ray, top-down: a white scan bar sweeps row by row; every crossing flashes as it is checked, the dim ones under the finger flash red; on "many" it speeds into a blur', draw(lt, d, t, blit) {
      gt = t; resetX(t); FG.solid(true); FG.visible = true; FG.position.set(TP.x, GLASS_TOP, TP.z); FG.update(t, 0);
      RG.set({ lift: 0, charge: 1, drains: [{ ...DR, k: 0.85 }], scan: scanAt(t) });
      const k = mv(lt, d); shoot('S09', bs, S09.from, S09.to, S09.at, S09.at2, k, { ...XRAY, fov: 46 }, () => [D('wire grid', RG.pts('grid'), RG)]); blit();
    } });
    cue(s0 + 0.1, 'slide', { dur: 1.4, gain: 0.3 }); cue(wm, 'zip', { gain: 0.35 }); }

  // ══ S10a · "and the spot that lost charge is you," ══ the finger lifts; a red ring marks the dim patch
  { const s0 = cut(9), wy = Wd('you', 9), wl = Wd('like', 9);
    const S10 = orbit(RG.pts('grid'), [0.15, 0.0], [1.0, 0.9], 46, [60, 930, 1020, 1800]);
    add({ id: 'S10a', at: s0, note: 'x-ray, top-down: the finger lifts away, leaving a patch of dim crossings; a red target ring snaps around it on "you"', draw(lt, d, t, blit) {
      gt = t; resetX(t); FG.visible = false;
      RG.set({ lift: 0, charge: 1, drains: [{ ...DR, k: 0.85 }], ring: { x: TP.x, z: TP.z, k: eo(clamp((t - wy + 0.05) / 0.2)) } });
      const k = mv(lt, d); shoot('S10a', bs, S10.from, S10.to, S10.at, S10.at2, k, { ...XRAY, fov: 46 }, () => [D('dim patch', [V3(TP.x - 0.15, 0.06, TP.z - 0.15), V3(TP.x + 0.15, 0.06, TP.z + 0.15)], RG)]); blit();
    } });
    cue(wy, 'pop', { gain: 0.45 });

    // ══ S10b · "like a footprint in snow." ══ street: low over a line of boot prints leading to Damon
    const DF = V3(0.45, 0, 1.2);
    const S10b = orbit([...person(DF, 1.4, 0.4), V3(3.4, 0, 1.0), V3(2.2, 0, 1.3)], [-1.0, -0.85], [0.25, 0.2], 54, [80, 930, 1000, 1830]);
    add({ id: 'S10b', at: wl - 0.06, note: 'snowy footpath, low: a trail of boot prints in fresh snow leads to Damon, who points up proudly', draw(lt, d, t, blit) {
      gt = t; resetS(t); ST.prints.visible = true; ST.signPole.visible = false; dam.group.visible = true; dam.at(DF.x, 0, DF.z);
      dam.set({ mood: 'smug', look: [0.7, 0.6], blink: blink(t), armL: [20, 10], armR: [150, -20], v: 'pt' });
      const k = mv(lt, d); shoot('S10b', ss, S10b.from, S10b.to, S10b.at, S10b.at2, k, { ...DAY, fov: 54 }, () => [D('boot prints', [V3(3.4, 0.01, 1.0), V3(2.2, 0.01, 1.3)], ST.prints, { optional: true })], [dam]); blit();
    } });
    cue(Wd('snow', 9), 'plop', { gain: 0.35 }); }

  // ══ S11 · "Gloves don't conduct, so they leave no footprint." ══ x-ray: a mitten presses the glass; the crossings stay lit
  const MP = RG.gridPt(3, 7);
  const S11 = orbit([V3(MP.x - 0.3, 0.06, MP.z - 0.35), V3(MP.x + 0.3, 0.06, MP.z + 0.35), V3(MP.x, 0.6, MP.z)], [-0.5, -0.25], [0.95, 0.85], 48, [60, 930, 1020, 1800]);
  { const s0 = cut(10), wg = Wd('gloves', 10), wn = Wd('footprint', 10);
    add({ id: 'S11', at: s0, note: 'x-ray: a big green mitten squashes down on the glass on "gloves"; the scan bar passes and every crossing under it stays bright: no footprint', draw(lt, d, t, blit) {
      gt = t; resetX(t); XM.visible = true; const wv = Wd('leave', 10), dn = eio(clamp((t - wg + 0.2) / 0.35)) * (1 - eio(clamp((t - wv + 0.1) / 0.35))); const off = eio(clamp((t - wv + 0.1) / 0.45)); XM.position.set(MP.x + 0.9 * off, lerp(0.6, GLASS_TOP + 0.093, dn), MP.z - 0.5 * off); XM.visible = off < 0.98;
      RG.set({ lift: 0, charge: 1, scan: t > wn - 0.9 ? clamp((t - wn + 0.9) / 1.1) : -1 });
      const k = mv(lt, d); shoot('S11', bs, S11.from, S11.to, S11.at, S11.at2, k, { ...XRAY, fov: 48 }, () => (t > wv + 0.3 ? [D('wire grid', [RG.gridPt(1, 4), RG.gridPt(5, 4), RG.gridPt(1, 10), RG.gridPt(5, 10)], RG)] : [])); blit();
    } });
    cue(wg + 0.1, 'thud', { gain: 0.45 }); }

  // ══ S12 · "But anything salty and wet does..." ══ x-ray: a glossy sausage lowers toward the glass
  const SP = RG.gridPt(3, 6);
  const S12 = orbit([V3(SP.x - 0.25, 0.06, SP.z - 0.25), V3(SP.x + 0.25, 0.06, SP.z + 0.25), V3(SP.x - 0.3, 1.42, SP.z), V3(SP.x + 0.2, 1.42, SP.z)], [0.45, 0.65], [0.3, 0.26], 48, [60, 930, 1020, 1800]);
  { const s0 = cut(11), ws = Wd('salty', 11);
    add({ id: 'S12', at: s0, note: 'x-ray: a shiny wet sausage slowly lowers toward the glass, glinting on "salty"', draw(lt, d, t, blit) {
      gt = t; resetX(t); RG.set({ lift: 0, charge: 1 }); XS.visible = true; XS.rotation.set(0, 0, 0.3); XS.position.set(SP.x, lerp(0.62, 0.46, eio(clamp((t - s0) / (L(12) - s0)))), SP.z);
      const k = mv(lt, d); shoot('S12', bs, S12.from, S12.to, S12.at, S12.at2, k, { ...XRAY, fov: 48 }, () => [D('sausage tip', [XS.position.clone(), XS.position.clone().add(V3(0, 0.1, 0))], XS, { optional: true })]); blit();
    } });
    cue(ws, 'plop', { gain: 0.35 }); }

  // ══ S13 · "like a sausage." ══ impact: the sausage touches; the crossings drain and the red ring snaps on
  { const s0 = cut(12), ws = Wd('sausage', 12);
    add({ id: 'S13', at: s0, note: 'x-ray: the sausage taps the glass on "sausage": sparks fly up into it, the crossings under it go dim and the red ring snaps on (hard cut, small shake)', draw(lt, d, t, blit) {
      gt = t; resetX(t); XS.visible = true; XS.rotation.set(0, 0, 0.3); const dn = eio(clamp((t - s0) / (ws - s0 + 0.05)));
      XS.position.set(SP.x, lerp(0.46, GLASS_TOP + 0.003, dn), SP.z); const hit = clamp((t - ws) / 0.25);
      RG.set({ lift: 0, charge: 1, drains: [{ x: SP.x, z: SP.z, r: 0.17, k: 0.85 * hit }], ring: { x: SP.x, z: SP.z, k: hit } }); RG.sparks(t, SP.x, SP.z, GLASS_TOP + 0.25, hit);
      const sk = shake(t, ws, 0.02), dk = V3(sk, 0, 0);
      const k = mv(lt, d); shoot('S13', bs, S12.to.clone().add(dk), S12.to.clone().add(dk).multiplyScalar(0.97).add(S12.at2.clone().multiplyScalar(0.03)), S12.at2, S12.at2, k, { ...XRAY, fov: 46 }, () => [D('sausage tip', [XS.position.clone()], XS, { optional: true })]); blit();
    } });
    cue(ws, 'pop', { gain: 0.55 }); }

  // ══ S14 · "Here's the funny part." ══ bus stop: Damon cracks up; Rex glares, his phone buzzing harder
  const S14 = orbit([...person(DM, 1.4, 0.4), ...person(RX, 1.6, 0.45)], [0.25, 0.1], [0.06, 0.04], 56, [80, 930, 1000, 1830]);
  { const s0 = cut(13), wf = Wd('funny', 13);
    add({ id: 'S14', at: s0, note: 'bus stop: Damon laughs on "funny"; Rex glares, his phone buzzing harder (gag grows)', draw(lt, d, t, blit) {
      gt = t; resetS(t); dam.group.visible = rex.group.visible = true; dam.at(DM.x, 0, DM.z); rex.at(RX.x, 0, RX.z);
      dam.set({ mood: t > wf ? 'laugh' : 'sly', look: [0.6, 0], blink: blink(t), ...damTap(t, { armR: HOLD }), bob: t > wf ? Math.abs(Math.sin(t * 14)) * 8 : 0, v: 'd14' });
      rex.set({ mood: 'angry', look: [-0.7, 0], blink: blink(t, 0.4), sweat: 1, ...rexHold(t, 0.75) });
      const k = mv(lt, d); shoot('S14', ss, S14.from, S14.to, S14.at, S14.at2, k, { ...DAY, fov: 56 }, [], [dam, rex]); blit();
    } });
    cue(wf, 'boing', { gain: 0.4 }); cue(s0 + 0.2, 'alarm', { dur: 1.0, gain: 0.28 }); }

  // ══ S15 · "So many people tapped phones with sausages," ══ the whole queue at the bus stop texting with sausages
  const CR = [V3(3.3, 0, 0.7), V3(4.35, 0, 0.5), V3(5.4, 0, 0.75), V3(6.45, 0, 0.5), V3(7.5, 0, 0.7)];
  const S15 = orbit([...person(CR[0], 1.75), ...person(CR[4], 1.72), ...person(CR[2], 1.4)], [0.35, 0.15], [0.36, 0.3], 56, [60, 930, 1020, 1830]);
  { const s0 = cut(14), ws = Wd('sausages', 14);
    add({ id: 'S15', at: s0, note: 'wide, bright: the whole bus-stop queue (four strangers and Damon) all tap their phones with sausages', draw(lt, d, t, blit) {
      gt = t; resetS(t); ST.signPole.visible = false; const who = [ex[0], ex[1], dam, ex[2], ex[3]];
      who.forEach((p, i) => { p.group.visible = true; p.at(CR[i].x, 0, CR[i].z); p.set({ mood: ['happy', 'happy', 'smug', 'laugh', 'happy'][i], look: [0, 0.5], blink: blink(t, i * 0.7), ...damTap(t + i * 0.37), v: 'c' + i + Math.round((t + i * 0.37) * 12) }); });
      const k = mv(lt, d); shoot('S15', ss, S15.from, S15.to, S15.at, S15.at2, k, { ...DAY, fov: 56 }, [], who); blit();
    } });
    cue(ws, 'pop', { gain: 0.35 }); }

  // ══ S16 · "a company started selling sausage phone pens." ══ the SAUSAGE PHONE PEN stall; Damon gawps
  const DS = V3(-6.0, 0, 1.35);
  const S16 = orbit([...ST.stall.pts(), ...ST.stall.banPts(), ...person(DS, 1.4, 0.4)], [-0.15, 0.05], [0.3, 0.26], 50, [60, 930, 1020, 1840]);
  { const s0 = cut(15), wc = Wd('company', 15), wp = Wd('pens', 15);
    add({ id: 'S16', at: s0, note: 'snowy street stall with a big SAUSAGE PHONE PEN sign and three boxes ("WORKS IN GLOVES!"); Damon gasps on "pens"', draw(lt, d, t, blit) {
      gt = t; resetS(t); dam.group.visible = true; dam.at(DS.x, 0, DS.z);
      dam.set({ mood: t > wp ? 'shock' : 'happy', look: [-0.7, -0.4], blink: blink(t), armL: t > wp ? [150, 10] : [20, 10], armR: t > wp ? [150, 10] : [20, 10], v: 'd16' });
      const k = mv(lt, d); shoot('S16', ss, S16.from, S16.to, S16.at, S16.at2, k, { ...DAY, fov: 50 }, () => [D('stall sign', ST.stall.pts(), ST.stall), D('WORKS IN GLOVES banner', ST.stall.banPts(), ST.stall)], [dam]); blit();
    } });
    cue(wc, 'whoosh', { gain: 0.3 }); cue(wp, 'boing', { gain: 0.4 }); }

  // ══ S17 · "And Rex's phone won't stop buzzing." ══ macro: 7 MISSED, the phone rattling in his mitten
  const S17 = phoneShot(0.08, -0.1, 0.1, 0.05);
  { const s0 = cut(16), wb = Wd('buzzing', 16);
    add({ id: 'S17', at: s0, note: 'macro: Rex\'s phone in his mitten, Mum calling, the badge jumps to 7 MISSED; the phone rattles on "buzzing"', draw(lt, d, t, blit) {
      gt = t; resetM(t); holdM.visible = true; const j = (Math.round(t * 30) % 2 ? 1 : -1) * (0.008 + 0.012 * clamp((t - wb) / 0.2));
      PH.set({ mode: 'call', missed: t > s0 + 0.3 ? 7 : 6 }); PH.position.x = 0.4 + j; PH.rotation.z = j * 1.5;
      const k = mv(lt, d); shoot('S17', ms, S17.from, S17.to, S17.at, S17.at2, k, { ...MACRO, fov: 44 }, () => [D('missed-call badge', PH.pts('top'), PH)]); blit();
    } });
    cue(s0 + 0.1, 'alarm', { dur: 1.8, gain: 0.32 }); cue(s0 + 0.3, 'pop', { gain: 0.3 }); }

  // ══ S18 · "\"Need a hand?\" says Damon." ══ two-shot: Damon offers the sausage; Rex sweats
  const S18 = orbit([...person(DM, 1.4, 0.45), ...person(RX, 1.6, 0.45)], [-0.25, -0.1], [0.06, 0.05], 54, [80, 930, 1000, 1830]);
  { const s0 = cut(17), wh = Wd('hand', 17);
    add({ id: 'S18', at: s0, note: 'bus stop two-shot: Damon smugly holds out his sausage on "hand"; Rex, sweating, phone buzzing, stares at it', draw(lt, d, t, blit) {
      gt = t; resetS(t); dam.group.visible = rex.group.visible = true; dam.at(DM.x, 0, DM.z); rex.at(RX.x, 0, RX.z);
      dam.set({ mood: 'smug', look: [0.8, 0], blink: blink(t), armL: HOLD, holdL: P.phone, armR: t > wh - 0.1 ? [150, -20] : HOLD, holdR: t > wh - 0.1 ? P.offer : P.tapSausage, v: 'd18' + (t > wh - 0.1 ? 'o' : '') });
      rex.set({ mood: 'worried', look: [-0.8, 0.2], blink: blink(t, 0.5), sweat: 1, ...rexHold(t, 1) });
      const k = mv(lt, d); shoot('S18', ss, S18.from, S18.to, S18.at, S18.at2, k, { ...DAY, fov: 54 }, [], [dam, rex]); blit();
    } });
    cue(s0 + 0.1, 'alarm', { dur: 1.2, gain: 0.3 }); cue(wh, 'tock', { gain: 0.35 }); }

  // ══ S19a · "So the pro answers it..." ══ macro: the sausage taps the green button in Rex's mitten; "Connected"
  const S19 = phoneShot(-0.06, 0.08, 0.06, 0.08);
  { const s0 = cut(18), wa = Wd('answers', 18), ww = Wd('with', 18);
    add({ id: 'S19a', at: s0, note: 'macro: in Rex\'s mitten, the sausage presses the green button on "answers": the screen turns green, Connected, the buzzing stops', draw(lt, d, t, blit) {
      gt = t; resetM(t); holdM.visible = tapS.visible = true;
      const press = t < wa ? clamp((t - s0) / (wa - s0)) : 1 - clamp((t - wa - 0.05) / 0.2); const on = t > wa + 0.05;
      PH.set({ mode: on ? 'connected' : 'call', missed: on ? 0 : 7, secs: on ? 1 : 0 }); if (!on) PH.position.x = 0.4 + (Math.round(t * 30) % 2 ? 0.008 : -0.008);
      tapAt(tapS, 0.746, 0.827, eo(press)); if (t > wa + 0.05) tapS.position.add(V3(1.4, -0.4, 0.3).multiplyScalar(eo(clamp((t - wa - 0.05) / 0.2))));
      const k = mv(lt, d); shoot('S19a', ms, S19.from, S19.to, S19.at, S19.at2, k, { ...MACRO, fov: 44 }, () => [D('call screen', PH.pts('top'), PH)]); blit();
    } });
    cue(s0 + 0.05, 'alarm', { dur: 0.45, gain: 0.3 }); cue(wa, 'ding', { gain: 0.4 });

    // ══ S19b · "...with a sausage." ══ bookend: S01's framing, now Rex taps his phone with the sausage; Damon smug beside
    const RB = V3(-0.95, 0, 0.45), DB = V3(0.45, 0, 0.75);
    const S19b = orbit([...person(RB, 1.6, 0.45), ...person(DB, 1.4, 0.35), V3(RB.x, 2.2, RB.z - 1.2)], [0.18, 0.06], [0.06, 0.04], 52, [100, 930, 980, 1830]);
    add({ id: 'S19b', at: ww - 0.06, note: 'bookend: S01\'s framing at the bus stop, but now it is Rex, sweaty and sheepish, tapping his phone with the sausage; Damon smug beside him; hard cut on "sausage"', draw(lt, d, t, blit) {
      gt = t; resetS(t); rex.group.visible = dam.group.visible = true; rex.at(RB.x, 0, RB.z); dam.at(DB.x, 0, DB.z);
      rex.set({ mood: 'tired', look: [-0.2, 0.5], blink: blink(t, 0.3), sweat: 1, ...rexHold(t, 0, [60 + 6 * Math.sin(t * 10), -150], P.rexSausage), v: 'rb' + Math.round(t * 10) });
      dam.set({ mood: 'smug', look: [-0.8, 0], blink: blink(t), armL: [20, 10], armR: [20, 10], v: 'db' });
      const k = mv(lt, d); shoot('S19b', ss, S19b.from, S19b.to, S19b.at, S19b.at2, k, { ...DAY, fov: 52 }, [], [rex, dam]); blit();
    } }); }

  window.CAMS = { S01, S03, S05, S09, S15, S16 };
  return { shots: S, cues: CUES };
}
