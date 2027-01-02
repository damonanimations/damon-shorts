// DOES READING IN THE DARK RUIN YOUR EYES? Loop: last frame = first frame (Rex reading, eyes starting to pop). Hook: eyeballs balloon out inside 0.1 s.
import * as THREE from 'three';
import { clamp, eio, eo, eob, ctx } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as K from './core/dark.js';
import * as ST from './core/storm.js';
import { Toon } from './core/toon.js';
import { qa, markToon, fitCam } from './core/qa.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * (0.5 - 0.5 * Math.cos(Math.PI * u)); };   // sine ease: no jerk in the middle of a move
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const box8 = (a, b) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => V3(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z));
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  rex: { body: '#E07A2E', hat: 'none', pattern: 'plain', extra: ['glasses'] },
  mum: { body: '#C2477F', hat: 'bow', hatCol: '#F6C93C', hairCol: '#6B3F2A', pattern: 'apron', patCol: '#FFE9F2', extra: ['blush'] },
  nan: { body: '#8C6FC9', hat: 'bow', hatCol: '#F6C93C', hairCol: '#D9DEE8', pattern: 'apron', patCol: '#FFE9F2', extra: ['glasses', 'blush'] },
  baby: { body: '#FFD23F', hat: 'none', kid: true, pattern: 'plain', extra: ['blush', 'freckles'] },
  old: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', mustacheCol: '#F4F4F8', extra: ['glasses', 'mustache', 'freckles'] },
};
const mouth = (t, line, rate = 13) => { const w = T.words.find((w) => w.line === line && t >= w.s - 0.02 && t <= w.e); return w ? Math.round(Math.abs(Math.sin((t - w.s) * rate + 0.6))) : 0; };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'cut', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;
  const BD = K.bedroom(E), BE = K.bigEye(E), GY = K.gymEyes(E), DS = K.desert(E), BK = K.book(), BX = K.burst(), PB = K.proofBox(), MO = K.moth(), WV = K.waves(), EE = [K.eyeball({ T: 0.55 }), K.eyeball({ T: 0.55 })]; [BK, BX, PB, MO, WV, ...EE].forEach((o) => BD.scene.add(o));
  const SP = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.45, 1, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#FFB3BE', roughness: 0.6, side: THREE.DoubleSide })); m.userData.noSolid = m.userData.noOcclude = true; m.castShadow = true; BD.scene.add(m); return m; });
  const PI = Math.PI, cane = (g, x, y) => { g.save(); g.lineCap = 'round'; [[24, '#1F1C33'], [12, '#A5602F']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - 30, y - 4); g.quadraticCurveTo(x - 22, y - 30, x, y - 24); g.quadraticCurveTo(x + 10, y - 18, x + 8, y); g.lineTo(x + 8, 985); g.stroke(); }); g.restore(); };
  const W = (t, bg, fg, sz) => ST.word(t, bg, fg, sz), Y = '#F6E27A', R = '#D8233A', I = '#1F1C33', GR = '#7BD389', BL = '#8FC0FF', OR = '#FFB072';
  const PPL = []; const mk = (look, h, name, sc) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; PPL.push(t); return t; };
  const TAG = { blind: W('BLIND!!', R, '#FFFFFF', 0.14), huge: W('HUGE', Y, R, 0.15), grab: W('MORE LIGHT!', Y, I, 0.1), ok: W('NOT BROKEN', GR, I, 0.1), ot: W('OVERTIME', Y, R, 0.12), ouch: W('OUCH', R, '#FFFFFF', 0.145), bl: W('BLINKS: 0', Y, R, 0.115), dry: W('SO DRY', R, '#FFFFFF', 0.135), gn: W('GOOD AS NEW', GR, I, 0.094), a1: W('AGE 1', Y, I, 0.135), a2: W('AGE 10', Y, I, 0.135), a3: W('AGE 80', Y, I, 0.135), emp: W('EMPTY', R, '#FFFFFF', 0.14), send: W('SEND IT', Y, R, 0.12) };
  const rex = mk(LOOK.rex, 1.6, 'Rex', BD.scene), dam = mk(LOOK.kid, 1.4, 'Damon', BD.scene), mum = mk(LOOK.mum, 1.6, 'Mum', BD.scene), nan = mk(LOOK.nan, 1.5, 'Old mum', BD.scene), baby = mk(LOOK.baby, 0.98, 'Baby Damon', BD.scene), old = mk(LOOK.old, 1.36, 'Old Damon', BD.scene);
  const RIM = 0.85, RIMAT = V3(-2, 4, 0.5);
  const DAY = { bloom: 0.1, bloomThreshold: 0.95, exposure: 1.0, sat: 1.12, contrast: 0.5, tint: 0.3, ao: 1, shoulder: 1 };
  const M = (id, sc, from, to, at, at2, k, look = {}, ppl = [], det = []) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
    ppl.forEach((p) => { p.face(cam); p.setRim(cam, look.rimAt === null ? null : (look.rimAt || RIMAT), look.rimCol || '#FFD9A0', look.rim ?? RIM); }); if (look.pre) look.pre(cam);
    window.LASTCAM = cam; window.PROJ = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
    { const q = cam.quaternion, P = cam.position; window.CAMLOG = { id, shake: !!window.SHAKING, cam: [P.x, P.y, P.z, q.x, q.y, q.z, q.w], feet: ppl.filter((p) => p.group.visible && !p.qaRide && (!p.st || !p.st.legs || p.st.legs === 'stand')).map((p, j) => {
      const w = new THREE.Vector3(); p.group.getWorldPosition(w); const s2 = w.clone().project(cam); return { id: (p.look.body || 'p') + j, w: [w.x, w.y, w.z], s: [(s2.x + 1) * 540, (1 - s2.y) * 960] }; }) }; window.SHAKING = false; }
    E.render(sc, cam, { bloom: 0.25, aperture: 0.0006, maxblur: 0.005, ...look, focus: look.focus ?? cam.position.distanceTo(tgt), t: gt });
    qa(id, sc, cam, { capOK: look.capOK || [], details: det });
  };
  const FR = (pts, dir, fov, box, push = 0.12) => { const d = dir.clone().normalize(), f = fitCam({ pts, dir: d, fov, box }); return { from: f.pos.clone().addScaledVector(d, -push / 2), to: f.pos.clone().addScaledVector(d, push / 2), at: f.at, fov }; };
  const MF = (id, sc, fr, k, look, ppl, det) => M(id, sc, fr.from, fr.to, fr.at, null, k, { fov: fr.fov, ...look }, ppl, det);
  const shake = (t, t0, amp = 0.05) => { const f = Math.round((t - t0) * 30); if (f >= -1 && f < 10 && amp > 0) window.SHAKING = true; return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  const SK = (t, list, amp) => V3(list.reduce((s, t0) => s + shake(t, t0, amp), 0), list.reduce((s, t0) => s + shake(t, t0 + 0.034, amp * 0.7), 0), 0);
  // text tags on the 2D layer after the 3D frame (no ink lines across them)
  const OVL = []; const ov = (sp, nx, ny, k, sc = 1) => { if (k > 0) OVL.push([sp, nx, ny, k, sc]); };
  const drawOV = () => { OVL.forEach(([sp, nx, ny, k, sc]) => { const e = Math.min(1, k / 0.2), pop = 0.55 + 0.45 * e + 0.1 * Math.sin(k * 10) * (1 - e), h = sp.base * 2200 * sc * pop, w = h * sp.aspect, img = sp.material.map.image;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, (nx + 1) / 2 * 1080 - w / 2, (1 - ny) / 2 * 1920 - h / 2, w, h); ctx.restore(); }); OVL.length = 0; };
  const since = (t, t0, dur = 0.4) => (t > t0 ? (t - t0) / dur + 0.001 : 0);
  const reset = () => { OVL.length = 0; [BK, PB, MO, WV, ...EE, ...SP].forEach((o) => { o.visible = false; o.rotation.set(0, 0, 0); }); BX.set(0); EE.forEach((e) => { e.red(0); e.look(0, 0); e.pupil(0.25); }); BD.light(1); BE.hide(); BE.zzz(gt, 0); BE.Ey.red(0); BE.Ey.look(0, 0); BE.lids(1);
    PPL.forEach((p) => { p.group.visible = false; p.group.rotation.set(0, 0, 0); p.qaGround = 0; p.qaAir = false; p.qaCropY = null; p.qaMoveOK = true; p.qaBuryY = null; p.qaRide = false; p.blob.visible = true; p.mesh.rotation.z = 0; p.mat.emissive.set('#FFFFFF'); p.mat.emissiveIntensity = 0.5; }); };
  const stand = (tn, p, st = {}) => { tn.group.visible = true; tn.at(p.x, p.y, p.z); tn.set({ mood: 'neutral', armL: [10, 4], armR: [10, 4], ...st }); };
  const bb = (x, y0, y1, z, w = 0.3) => box8(V3(x - w, y0, z - 0.1), V3(x + w, y1, z + 0.1));
  const C = (v) => v.clone(), LK = { ...DAY, aperture: 0.0003 }, ex = (lt, r = 9) => 1 - Math.exp(-lt * r), pr = (lt, d) => ex(lt) * 0.9 + 0.1 * clamp(lt / d);
  const phone = (k) => (g, x, y) => { g.save(); g.translate(x, y - 66); g.fillStyle = I; g.beginPath(); g.roundRect(-50, -92, 100, 158, 16); g.fill(); g.fillStyle = '#F2F5F7'; g.beginPath(); g.roundRect(-41, -82, 82, 138, 9); g.fill(); g.fillStyle = '#F6C93C'; g.beginPath(); g.roundRect(-33, -70, 66, 72, 8); g.fill(); g.fillStyle = I; g.beginPath(); g.moveTo(-10, -52); g.lineTo(17, -34); g.lineTo(-10, -16); g.fill(); g.fillStyle = k ? '#3FBF6A' : '#5AA9F0'; g.beginPath(); g.roundRect(-33, 14, 66, 32, 14); g.fill(); g.fillStyle = '#FFF'; g.font = '900 20px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k ? 'SENT' : 'SEND', 0, 31); g.restore(); };
  const NL = 0.28, HL = { ...LK, rimAt: V3(-2.6, 4.5, 1), rimCol: '#FFF0D0' }, NT = { ...LK, exposure: 1.12, rimAt: V3(-2.0, 4.2, 0.6), rimCol: '#BFD0FF' }, MC = { ...LK, ao: 0.8 };
  const RX = V3(-0.14, 0, 0.1), DX = V3(0.43, 0.20, 0.1), DP = V3(0.30, 0, 1.15);
  const CL = (p, y0, y1, w, dx, fov, box, push) => FR(bb(p.x, p.y + y0, p.y + y1, p.z, w), V3(dx, -0.04, -1), fov, box, push);
  const CAM0 = V3(0.10, 1.50, 2.75), AT0 = V3(0.10, 1.50, 0), K0 = 0.10, RD = [8, 60];
  const bed = (p) => { p.qaAir = p.qaRide = p.qaCrowd = true; p.qaCropY = 0.75; p.qaBuryY = 0.9; p.blob.visible = false; };
  // eyes bulging out of a face: k 0.1 = popping, 1 = enormous
  const bulge = (tn, k, t, { red = 0, lx = 0, ly = 0, shrink = 1 } = {}) => EE.forEach((e, i) => { const s = i ? 1 : -1, r = (0.045 + 0.30 * k) * shrink, o = K.toonPt(tn, 256 + s * 46, tn === dam ? 370 : 182), w = 0.035 * k * Math.sin(t * 27 + i * 2), p = V3(o.x + s * (0.26 * k) + w, o.y + 0.10 * k - w, o.z + 0.05 + 0.48 * k); e.visible = true; e.position.copy(p); e.scale.setScalar(r); e.red(red); e.look(lx + 0.3 * k * Math.sin(t * 19 + i), ly); const m = SP[i], d = p.clone().sub(o), l = d.length(); m.visible = k > 0.16; m.position.copy(o).addScaledVector(d, 0.5); m.scale.set(r * 0.5, l, r * 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); });
  const bookAt = (p, sc = 1, rx = -0.25, rz = 0) => { BK.visible = true; BK.position.copy(p); BK.scale.setScalar(sc); BK.rotation.set(rx, 0, rz); };
  const BP = V3(RX.x, 0.86, 0.40), HOLD = { mood: 'shock', look: [0, 0.8], armL: RD, armR: RD, v: 'h' }, DH = { mood: 'tired', look: [-0.9, 0.1], armL: [6, 6], armR: [6, 6], v: 'dh' };

  // ══ S00 · "I read in the dark ONCE!" ══ Rex reading in bed; his eyeballs balloon out of his head
  const tO = Wd('ONCE', 0), B0 = 0.10, tBl = Wd('BLIND', 1);
  add({ id: 'S00', at: 0, mb: 1, note: 'frame 1: Rex in bed in the moonlight, book open, eyes already popping; 0.1 s later they balloon out at the camera on stalks', draw(lt, d, t, blit) { gt = t; reset(); BD.light(NL); const q = t - B0, b = q > 0, k = b ? K0 + 0.58 * (1 - Math.exp(-q * 7)) + 0.10 * Math.exp(-q * 5) * Math.sin(q * 30) + 0.14 * eob(clamp((t - tO + 0.05) / 0.3)) : K0; stand(rex, RX, b ? { mood: 'shock', look: [0, 0], talk: mouth(t, 0, 16) || mouth(t, 1, 16), armL: [34, 96 + 9 * Math.sin(t * 28)], armR: [34, 96 - 9 * Math.sin(t * 28)], squash: 0.06 * Math.exp(-q * 6) * Math.sin(q * 34), v: 'x' } : HOLD); bed(rex); const j = clamp((q - 0.05) / 0.2); stand(dam, V3(DX.x - 0.03 * j, DX.y + 0.10 * Math.sin(PI * clamp(q / 0.4)), DX.z - 0.05 * j), b ? { mood: 'shock', look: [-0.9, -0.3], armL: [15, 112], armR: [15, 112], v: 'ds' } : DH); bed(dam); const f = clamp(q / 0.7); bookAt(b ? V3(BP.x - 0.5 * f, BP.y + 1.0 * f - 1.9 * f * f, BP.z + 0.3 * f) : BP, 1, -0.25 - 4 * f, 3 * f); BK.visible = f < 0.98; window.SHAKING = true; const sk = SK(t, [B0, tO], 0.04);
    M('S00', BD.scene, C(CAM0).add(sk), V3(-0.03, 1.52, 3.35).add(sk), AT0, V3(-0.03, 1.52, 0), b ? eo(clamp(q / 1.1)) : 0, { ...NT, fov: 46, pre: () => bulge(rex, k, t) }, [rex, dam]); blit(); drawOV(); } });
  cue(0.0, 'tock', { gain: 0.4 }); cue(B0, 'boing', { gain: 0.8 }); cue(B0 + 0.02, 'whoosh', { dur: 0.5, gain: 0.7 }); cue(tO - 0.03, 'boing', { gain: 0.7 }); cue(tO, 'slam', { gain: 0.5 });

  // ══ S01 · "And now I'm BLIND!" ══ they burst like balloons
  add({ id: 'S01', at: cut(1), mb: 1, note: 'the eyes swell, quiver and POP into confetti on "BLIND"; Rex gropes around with spiral eyes, poking Damon in the face', draw(lt, d, t, blit) { gt = t; reset(); BD.light(NL); const q = t - tBl, b = q > 0; stand(rex, RX, { mood: b ? 'dizzy' : 'shock', talk: mouth(t, 1, 16), armL: b ? [13 + 8 * Math.sin(t * 9), 62] : [34, 100], armR: b ? [13 - 8 * Math.sin(t * 9), 62] : [34, 100], lean: b ? 2 * Math.sin(t * 8) : 0, v: 'y' + (b ? 1 : 0) }); bed(rex); stand(dam, DX, { mood: b && q > 0.35 ? 'angry' : 'shock', look: [-0.9, -0.2], armL: [20, 108], armR: [20, 108], v: 'p' }); bed(dam); BX.position.set(RX.x, 1.45, 0.55); BX.set(b ? q / 0.95 : 0); window.SHAKING = true; const sk = SK(t, [tBl], 0.05);
    M('S01', BD.scene, V3(-0.02, 1.54, 3.45).add(sk), V3(0.06, 1.53, 3.1).add(sk), V3(-0.02, 1.54, 0), V3(0.06, 1.53, 0), mv(lt, d), { ...NT, fov: 46, pre: () => { if (!b) bulge(rex, 0.82 + 0.14 * clamp(lt / 0.65), t * 1.5, { red: clamp(lt / 0.5) }); ov(TAG.blind, 0, 0.66, since(t, tBl)); } }, [rex, dam]); blit(); drawOV(); } });
  cue(cut(1), 'zip', { gain: 0.35 }); cue(tBl, 'pop', { gain: 1.0 }); cue(tBl, 'slam', { gain: 0.5 }); cue(tBl + 0.5, 'tock', { gain: 0.4 });

  // ══ S02 · "WRONG, you idiot!" ══
  const wW = Wd('WRONG', 2), FR02 = CL(DP, 0.62, 1.42, 0.42, -0.05, 40, [90, 890, 990, 1830], 0.8);
  add({ id: 'S02', at: wW - 0.10, mb: 7, note: 'lights on, slam zoom: Damon furious', draw(lt, d, t, blit) { gt = t; reset(); const k = eob(clamp(lt / 0.2)); window.SHAKING = lt < 0.5; stand(dam, DP, { mood: 'angry', talk: mouth(t, 2, 16), look: [-0.3, 0], armL: [24 + 22 * k, 60 + 34 * k], armR: [26, 44], squash: 0.05 * (1 - k), v: 'w' }); dam.qaCropY = 0.62; const sk = SK(t, [wW + 0.02], 0.04);
    M('S02', BD.scene, C(FR02.from).add(sk), C(FR02.to).add(sk), FR02.at, null, ex(lt), { ...HL, fov: 40 }, [dam]); blit(); drawOV(); } });
  cue(wW - 0.10, 'whoosh', { gain: 0.6 }); cue(wW, 'slam', { gain: 0.75 });

  // ══ S03 · "When you turn the lights off," ══
  const tOf = Wd('off', 3);
  add({ id: 'S03', at: cut(3), mb: 1, note: 'Damon in bed reaches for the lamp; on "off" it clicks and the room drops into moonlight', draw(lt, d, t, blit) { gt = t; reset(); const off = t >= tOf, r = eio(clamp((t - tOf + 0.6) / 0.45)); BD.light(off ? 0 : 1); stand(dam, V3(DX.x - 0.05, DX.y, DX.z), { mood: off ? 'sly' : 'neutral', look: off ? [0, 0] : [0.9, -0.5], armR: [6 + 96 * r, 6 + 34 * r], armL: [6, 6], v: 'l' }); bed(dam); stand(rex, RX, { mood: off ? 'worried' : 'tired', look: off ? [0.5, -0.4] : [0, 0.5], armL: [6, 6], armR: [6, 6], v: 'm' }); bed(rex);
    M('S03', BD.scene, V3(0.36, 1.62, 3.35), V3(0.34, 1.60, 3.1), V3(0.36, 1.62, 0), V3(0.34, 1.60, 0), mv(lt, d), { ...(off ? { ...NT, exposure: 0.74 } : HL), fov: 46 }, [rex, dam]); blit(); drawOV(); } });
  cue(cut(3), 'whoosh', { gain: 0.3 }); cue(tOf, 'tock', { gain: 0.9 });

  // ══ S04 · "your pupils open up huge," ══ S05 · "grabbing every bit of light they can." ══
  const tHu = Wd('huge', 4), tOp = Wd('open', 4);
  add({ id: 'S04', at: cut(4), mb: 1, note: 'one giant eye; the pupil swells from a dot to a black dinner plate; "HUGE"', draw(lt, d, t, blit) { gt = t; reset(); const a = eio(clamp((t - tOp) / 0.4)), b = eob(clamp((t - tHu + 0.05) / 0.3)); BE.Ey.pupil(0.13 + 0.12 * a + 0.20 * b); BE.lids(0.92 + 0.10 * b); BE.Ey.look(0.05 * Math.sin(t * 3), 0);
    M('S04', BE.scene, V3(0, 0.56, 5.3), V3(0, 0.48, 4.7), V3(0, 0.56, 0), V3(0, 0.48, 0), mv(lt, d), { ...MC, fov: 46, pre: () => ov(TAG.huge, 0, 0.68, since(t, tHu)) }, []); blit(); drawOV(); } });
  cue(cut(4), 'whoosh', { gain: 0.3 }); cue(tOp, 'slide', { gain: 0.4 }); cue(tHu, 'boing', { gain: 0.6 });
  const tEv = Wd('every', 5);
  add({ id: 'S05', at: cut(5), mb: 1, note: 'little gloved arms shoot out of the pupil and snatch floating stars of light; "MORE LIGHT!"', draw(lt, d, t, blit) { gt = t; reset(); BE.Ey.pupil(0.45 + 0.015 * Math.sin(t * 14)); BE.lids(1.02); BE.arms(t, clamp(lt / 0.2)); BE.stars(t, 1);
    M('S05', BE.scene, V3(0, 0.46, 4.7), V3(0, 0.42, 4.3), V3(0, 0.46, 0), V3(0, 0.42, 0), mv(lt, d), { ...MC, bloom: 0.2, fov: 46, pre: () => ov(TAG.grab, 0, 0.72, since(t, tEv)) }, []); blit(); drawOV(); } });
  [0.05, 0.35, 0.65, 0.95, 1.25].forEach((q, i) => cue(cut(5) + q, i % 2 ? 'pop' : 'zip', { gain: 0.4 }));

  // ══ S06 · "They're not breaking." ══ S07 · "They're just working overtime." ══
  const tNo = Wd('not', 6), tOt = Wd('overtime', 7);
  add({ id: 'S06', at: 9.98, mb: 1, note: 'the eye looks left, right, blinks, perfectly fine; "NOT BROKEN"', draw(lt, d, t, blit) { gt = t; reset(); BE.Ey.pupil(0.42); const bk = Math.abs((lt - 0.75) / 0.09); BE.lids(bk < 1 ? bk : 1); BE.Ey.look(0.8 * Math.sin(lt * 7), 0.1);
    M('S06', BE.scene, V3(0, 0.52, 5.1), V3(0, 0.50, 4.8), V3(0, 0.52, 0), V3(0, 0.50, 0), mv(lt, d), { ...MC, fov: 46, pre: () => ov(TAG.ok, 0, 0.70, since(t, tNo)) }, []); blit(); drawOV(); } });
  cue(tNo, 'stamp', { gain: 0.5 }); cue(9.98 + 0.75, 'tock', { gain: 0.4 });
  add({ id: 'S07', at: cut(7), mb: 1, note: 'two eyeballs in hard hats pump dumbbells, sweating, under a clock spinning like mad; "OVERTIME"', draw(lt, d, t, blit) { gt = t; reset(); GY.EYS.forEach((e) => { e.set(t); e.e.look(0.3 * Math.sin(t * 5), -0.2); e.e.pupil(0.3); }); GY.clock(t); const sk = V3(0, 0.006 * Math.sin(t * 18), 0);
    M('S07', GY.scene, V3(0, 1.42, 3.9).add(sk), V3(0, 1.38, 3.5).add(sk), V3(0, 1.38, 0), V3(0, 1.34, 0), mv(lt, d), { ...HL, fov: 46, pre: () => ov(TAG.ot, 0, 0.84, since(t, tOt)) }, []); blit(); drawOV(); } });
  [0.15, 0.85, 1.5].forEach((q) => cue(cut(7) + q, 'thud', { gain: 0.45 })); cue(tOt, 'stamp', { gain: 0.5 });

  // ══ S08 · "So why do your eyes hurt?" ══
  const tHr = Wd('hurt', 8);
  add({ id: 'S08', at: 12.72, mb: 1, note: 'Rex in bed, eyes red and throbbing; "OUCH"', draw(lt, d, t, blit) { gt = t; reset(); BD.light(NL); const h = t > tHr - 0.05, p = 0.10 + 0.03 * Math.max(0, Math.sin(t * 10)); stand(rex, RX, { mood: 'worried', look: [0, 0], armL: [26, 118 + 5 * Math.sin(t * 9)], armR: [26, 118 - 5 * Math.sin(t * 9)], lean: 1.5 * Math.sin(t * 5), v: 'o' }); bed(rex); stand(dam, DX, { ...DH, look: [-0.9, -0.2] }); bed(dam);
    M('S08', BD.scene, V3(0.10, 1.50, 2.95), V3(0.10, 1.49, 2.7), V3(0.10, 1.50, 0), V3(0.10, 1.49, 0), mv(lt, d), { ...NT, fov: 46, pre: () => { bulge(rex, p, 0, { red: 1, lx: 0.3 * Math.sin(t * 3) }); ov(TAG.ouch, 0, 0.62, since(t, tHr)); } }, [rex, dam]); blit(); drawOV(); } });
  cue(12.72, 'whoosh', { gain: 0.3 }); cue(tHr, 'stamp', { gain: 0.5 });

  // ══ S09 · "You're staring so hard, you forget to blink." ══
  const tFo = Wd('forget', 9), D9 = V3(0.20, 0.20, 0.1);
  add({ id: 'S09', at: cut(9), mb: 1, note: 'push in on Damon glued to the book, eyes wide and twitching, never blinking; "BLINKS: 0"', draw(lt, d, t, blit) { gt = t; reset(); BD.light(NL); const k = 0.11 + 0.09 * eio(clamp(lt / d)) + 0.008 * Math.sin(t * 40); stand(dam, D9, { mood: 'shock', look: [0, 0.6], armL: RD, armR: RD, v: 's' }); bed(dam); bookAt(V3(D9.x, 0.72, 0.42), 0.92, -0.3);
    M('S09', BD.scene, V3(0.20, 1.40, 2.35), V3(0.20, 1.34, 1.88), V3(0.20, 1.38, 0), V3(0.20, 1.31, 0), mv(lt, d), { ...NT, fov: 46, pre: () => { bulge(dam, k, t * 0.5, { ly: 0.5, lx: 0.5 * Math.sin(t * 2.6), red: clamp((lt - 1.2) / 1.2) * 0.8 }); ov(TAG.bl, 0, 0.66, since(t, tFo)); } }, [dam]); blit(); drawOV(); } });
  cue(cut(9), 'inhale', { dur: 1.2, gain: 0.3 }); cue(tFo, 'stamp', { gain: 0.5 });

  // ══ S10 · "They dry out." ══
  const tDr = Wd('dry', 10);
  add({ id: 'S10', at: cut(10), mb: 1, note: 'smash cut: an eyeball as a cracked desert, cactus on top, tumbleweed rolling past; "SO DRY"', draw(lt, d, t, blit) { gt = t; reset(); DS.Ey.look(0.5 * Math.sin(t * 2), 0.1); DS.Ey.pupil(0.18); const x = -1.5 + 2.5 * lt; DS.TW.position.set(x, 0.2 + 0.16 * Math.abs(Math.sin(t * 7)), 1.05); DS.TW.rotation.z = -x * 5;
    M('S10', DS.scene, V3(0, 1.35, 4.3), V3(0, 1.30, 3.9), V3(0, 1.12, 0), V3(0, 1.08, 0), mv(lt, d), { ...HL, exposure: 1.02, fov: 46, pre: () => ov(TAG.dry, 0, 0.66, since(t, tDr)) }, []); blit(); drawOV(); } });
  cue(cut(10), 'sizzle', { dur: 1.1, gain: 0.45 }); cue(tDr, 'stamp', { gain: 0.5 });

  // ══ S11 · "Sleep it off." ══ S12 · "Good as new." ══
  const tGo = Wd('Good', 12);
  add({ id: 'S11', at: cut(11), mb: 1, note: 'the sore red eye droops shut and snores; on "Good" it springs open, white and sparkling; "GOOD AS NEW"', draw(lt, d, t, blit) { gt = t; reset(); const g = t > tGo - 0.03, c = eio(clamp(lt / 0.28)), o = eob(clamp((t - tGo + 0.03) / 0.2)); BE.Ey.red(g ? 0 : 1); BE.Ey.pupil(0.22); BE.lids(g ? o * 1.02 : 0.75 * (1 - c)); BE.zzz(t, !g && c > 0.9 ? 1 : 0); if (g) BE.stars(-(t - tGo) * 0.9 + 0.25, 1);
    M('S11', BE.scene, V3(0, 0.54, 5.1), V3(0, 0.50, 4.7), V3(0, 0.54, 0), V3(0, 0.50, 0), mv(lt, d), { ...MC, fov: 46, pre: () => ov(TAG.gn, 0, 0.72, since(t, tGo)) }, []); blit(); drawOV(); } });
  cue(cut(11), 'slide', { gain: 0.35 }); cue(cut(11) + 0.35, 'inhale', { dur: 0.6, gain: 0.35 }); cue(tGo, 'ding', { gain: 0.5 }); cue(tGo, 'pop', { gain: 0.5 });

  // ══ S13 · "Here's the funny part." ══
  const FR13 = CL(DP, 0.66, 1.42, 0.38, -0.10, 38, [130, 890, 950, 1800], 0.5);
  add({ id: 'S13', at: 20.98, note: 'Damon laughs, then leans in, sly', draw(lt, d, t, blit) { gt = t; reset(); const l = lt < 0.5; stand(dam, DP, { mood: l ? 'laugh' : 'sly', talk: l ? 0 : mouth(t, 13), look: [0.1, 0], armL: [22, 126 + 4 * Math.sin(t * 6)], armR: [14, 20], lean: -3 * eio(clamp(lt / d)), squash: l ? 0.02 * Math.sin(t * 24) : 0, v: 's' + l }); dam.qaCropY = 0.62; MF('S13', BD.scene, FR13, mv(lt, d), HL, [dam]); blit(); drawOV(); } });
  cue(20.98, 'whoosh', { gain: 0.35 });

  // ══ S14 · "Your mum has been yelling about this your whole life..." ══ age 1, 10, 80: still yelling
  const A2 = Wd('yelling', 14) - 0.04, A3 = Wd('whole', 14) - 0.04, MP = V3(-0.34, 0, 1.0), KP = V3(0.35, 0, 1.05);
  [['a', cut(14), 0], ['b', A2, 1], ['c', A3, 2]].forEach(([n, at, i]) => { add({ id: 'S14' + n, at, mb: 1, note: ['age 1: mum yells at baby Damon', 'age 10: same mum, same yelling', 'age 80: white-moustached Damon with a cane; his tiny grey mum is STILL yelling'][i], draw(lt, d, t, blit) { gt = t; reset(); const m = i === 2 ? nan : mum, k = [baby, dam, old][i], y = Math.abs(Math.sin(t * 15)); stand(m, MP, { mood: 'angry', talk: 0.45 + 0.55 * y, look: [0.9, 0.3], armR: [44, 62 + 14 * Math.sin(t * 17)], armL: [30, -72], lean: 4 + 1.5 * y, v: 'm' }); m.qaCropY = 0.3; stand(k, KP, { mood: ['sad', 'worried', 'tired'][i], look: [-0.5, i === 2 ? 0.2 : -0.3], lean: 3 + Math.sin(t * 20), armL: [8, 8], armR: i === 2 ? [22, 24] : [8, 8], holdR: i === 2 ? cane : undefined, v: 'k' }); k.qaCropY = 0.3; WV.visible = true; WV.position.set(MP.x + 0.14, i === 2 ? 1.13 : 1.2, 1.12); WV.set(t, 1); window.SHAKING = true;
    M('S14' + n, BD.scene, V3(0.02, 1.48, 4.15), V3(0.02, 1.47, 3.95), V3(0.02, 1.48, 0), V3(0.02, 1.47, 0), mv(lt, d), { ...HL, fov: 46, pre: () => ov(TAG['a' + (i + 1)], 0, 0.62, since(t, at + 0.02)) }, [m, k]); blit(); drawOV(); } }); cue(at, 'stamp', { gain: 0.5 }); cue(at + 0.12, 'alarm', { dur: 0.4, gain: 0.25 }); });

  // ══ S15 · "and there's no proof it does any lasting damage." ══
  const tN2 = Wd('no', 15), XB = V3(-0.21, 0.80, 1.12);
  add({ id: 'S15', at: cut(15), mb: 1, note: 'Damon shakes a box marked PROOF upside down: one moth flutters out; "EMPTY"', draw(lt, d, t, blit) { gt = t; reset(); const f = eio(clamp((t - tN2 + 0.30) / 0.35)), s = f > 0.9 ? Math.sin(t * 26) * 0.5 * (1 - clamp((t - tN2 - 1.3) / 0.3)) : 0, u = clamp((t - tN2 - 0.45) / 1.6); stand(dam, V3(0.26, 0, 1.05), { mood: f > 0.9 ? 'proud' : 'neutral', look: [-0.8, f > 0.9 ? 0.3 : 0], armL: [25 + 2 * s, 78], armR: f > 0.9 ? [22, 88] : [8, 8], v: 'b' }); dam.qaCropY = 0.3; PB.visible = true; PB.position.set(XB.x, XB.y + 0.05 * f + 0.05 * s, XB.z); PB.rotation.z = -PI * 0.86 * f + 0.06 * s; PB.rotation.y = 0.1; PB.scale.setScalar(1.0); MO.visible = u > 0 && u < 1; MO.position.set(XB.x + 0.02 + 0.16 * Math.sin(u * 9), XB.y - 0.12 - 0.26 * Math.sin(u * 2.4) + 0.95 * u * u, XB.z + 0.25); MO.scale.setScalar(0.95); MO.flap(t); MO.rotation.z = 0.4 * Math.sin(u * 12);
    M('S15', BD.scene, V3(0.02, 1.42, 4.0), V3(0.02, 1.38, 3.6), V3(0.02, 1.42, 0), V3(0.02, 1.38, 0), mv(lt, d), { ...HL, fov: 46, pre: () => ov(TAG.emp, 0, 0.64, since(t, tN2 + 0.15)) }, [dam]); blit(); drawOV(); } });
  cue(cut(15), 'whoosh', { gain: 0.3 }); cue(tN2 - 0.15, 'slide', { gain: 0.4 }); [0.15, 0.4, 0.65, 0.9].forEach((q) => cue(tN2 + q, 'tock', { gain: 0.4 })); cue(tN2 + 0.17, 'stamp', { gain: 0.45 });

  // ══ S16 · "Send this to her." ══
  const FR16 = CL(DP, 0.58, 1.42, 0.46, -0.08, 40, [70, 890, 1010, 1800], 0.35);
  add({ id: 'S16', at: cut(16), note: 'Damon holds up his phone', draw(lt, d, t, blit) { gt = t; reset(); const s = lt > 0.62 ? 1 : 0; stand(dam, DP, { mood: s ? 'laugh' : 'smug', talk: s ? 0 : mouth(t, 16), look: [s ? 0 : 0.6, 0], armR: [26, 100], holdR: phone(s), armL: s ? [24, 128] : [14, 24], v: 'f' + s }); dam.qaCropY = 0.62; MF('S16', BD.scene, FR16, mv(lt, d), { ...HL, pre: () => ov(TAG.send, 0, 0.56, since(t, cut(16) + 0.1)) }, [dam]); blit(); drawOV(); } });
  cue(cut(16) + 0.1, 'stamp', { gain: 0.5 }); cue(cut(16) + 0.62, 'pop', { gain: 0.6 });

  // ══ S17 · "And Rex? He wasn't blind. The book was on his face. Okay... one more page..." ══ one take, lands on frame 1
  const t17 = 29.75, tBo = Wd('book', 19), tFc = Wd('face', 19), tOk = Wd('Okay', 20), t1 = Wd('one', 21), FP = V3(RX.x, 1.33, 0.20);
  add({ id: 'S17', at: t17, mb: 1, note: 'Rex flails in bed with the open book stuck on his face; it slides off; silence; he sheepishly opens it again and his eyes start to pop = frame 1', draw(lt, d, t, blit) { gt = t; reset(); BD.light(NL); const dn = eio(clamp((t - tBo - 0.35) / 0.45)), rd = eio(clamp((t - tOk + 0.1) / 0.6)), E1 = T.dur ?? 36.5, kb = K0 * eio(clamp((t - t1 - 0.25) / 0.45)), fl = 1 - clamp((t - tBo + 0.1) / 0.3), on = dn < 0.5; const wv = 12 * Math.sin(t * 9) * fl; stand(rex, RX, kb > 0.02 ? HOLD : { mood: on ? 'worried' : t < tOk ? 'shock' : 'worried', look: on ? [0, 0] : t < tOk - 0.1 ? [Math.sin((t - tFc) * 4) > 0 ? 0 : 0.9, 0] : rd < 0.6 ? [0.9, 0.1] : [0, 0.8], armL: [RD[0] + 8 * fl, RD[1] + 10 * fl + wv], armR: [RD[0] + 8 * fl, RD[1] + 10 * fl - wv], lean: 1.5 * Math.sin(t * 7) * fl, sweat: 0, v: 'z' + on }); bed(rex); stand(dam, DX, { ...DH, blink: blink(t, 0.9) }); bed(dam);
    M('S17', BD.scene, V3(0.10, 1.53, 3.2), CAM0, V3(0.10, 1.53, 0), AT0, mv(lt, d), { ...NT, fov: 46, pre: () => { const c = K.toonPt(rex, 256, 186), fp = V3(c.x, c.y, c.z + 0.10), p = mix(fp, BP, dn); p.z += 0.12 * Math.sin(PI * dn); bookAt(p, 1.18 - 0.18 * dn, -0.02 - 0.23 * dn, 0.10 * (1 - dn)); if (kb > 0.02) bulge(rex, kb, B0 + (t - E1)); } }, [rex, dam]); blit(); drawOV(); } });
  cue(t17, 'whoosh', { gain: 0.25 }); [0.5, 1.0, 1.5].forEach((q) => cue(t17 + q, 'thud', { gain: 0.25 })); cue(tBo + 0.38, 'slide', { gain: 0.45 }); cue(tBo + 0.78, 'thud', { gain: 0.5 }); cue(t1 + 0.35, 'heartbeat', { gain: 0.5 });

  return { shots: S, cues: CUES };
}
