// HOW DO NOISE-CANCELLING HEADPHONES DELETE SOUND? — shot list (Tall Tale 3D, viral format, the user's ElevenLabs voice).
// A shot: { id, at, note, trans, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
// Sets: a sunny backyard (Rex's leaf blower vs Damon's headphones), the navy blueprint room (a giant earcup cut open, the
// bump + dip = flat wave rig), a yard (tug of war), the beach (sand pile into a hole), a street (bus + plane, a shout sneaks
// through), a 1978 airliner cabin (warm, faded). Running gag: the leaf blower. Payoff: Rex cranks it to max and only
// deafens himself; Damon lifts one earcup: "Quieter, huh?" Bookend: S18 repeats S01's framing.
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as HP from './core/hp.js';
import { beach } from './core/microwave.js';
import { blueprint } from './core/sub.js';
import { Toon } from './core/toon.js';
import { qa, fitCam, markToon } from './core/qa.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * eio(u); };
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  rex: { body: '#E07A2E', hat: 'beanie', hatCol: '#2E8B57', pattern: 'plain', extra: ['glasses'] },
  eng: { body: '#7A8AA8', hat: 'none', pattern: 'plain', neck: 'tie', neckCol: '#D8343F', extra: [] },
};
const PH = { cup: '#F2C230', col: '#2B2E3A' };

// ── 2D hand props ──
const P = {
  blower: (g, x, y) => { g.save(); g.translate(x, y); g.scale(1.45, 1.45); g.lineWidth = 5; g.strokeStyle = INK;
    g.fillStyle = '#E2483A'; g.beginPath(); g.roundRect(-10, -40, 74, 62, 14); g.fill(); g.stroke();
    g.fillStyle = '#2B2E3A'; g.beginPath(); g.arc(28, -10, 14, 0, 7); g.fill();
    g.fillStyle = '#F2C230'; g.beginPath(); g.moveTo(-6, -6); g.lineTo(-110, -20); g.lineTo(-110, 6); g.lineTo(-6, 14); g.closePath(); g.fill(); g.stroke();
    g.restore(); },
  shovel: (g, x, y) => { g.save(); g.translate(x, y); g.rotate(0.5); g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#B85A2A'; g.beginPath(); g.roundRect(-6, -20, 12, 110, 5); g.fill(); g.stroke();
    g.fillStyle = '#3C6FB6'; g.beginPath(); g.moveTo(-26, 90); g.lineTo(26, 90); g.lineTo(18, 140); g.lineTo(0, 150); g.lineTo(-18, 140); g.closePath(); g.fill(); g.stroke(); g.restore(); },
  notepad: (g, x, y) => { g.save(); g.translate(x - 10, y - 40); g.rotate(-0.2); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#FFF8DC'; g.beginPath(); g.roundRect(-34, -44, 68, 88, 6); g.fill(); g.stroke();
    g.strokeStyle = '#3C6FB6'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(-24, -26 + i * 16); g.bezierCurveTo(-10, -34 + i * 16, 4, -18 + i * 16, 24, -26 + i * 16); } g.stroke(); g.restore(); },
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'dissolve', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  // ── sets ──
  const BY = HP.backyard(E), bys = BY.scene;
  const B = blueprint(E), bs = B.scene; B.waterline(false);
  const CUP = HP.cupRig(); bs.add(CUP);
  const WR = HP.waveRig(); WR.position.set(0, 0, 9); bs.add(WR);
  const PK = HP.backyard(E), pks = PK.scene;
  const TUG = HP.tugRig(); pks.add(TUG);
  const BE = beach(E), bes = BE.scene; const SAND = HP.sandRig(); SAND.scale.setScalar(1.5); SAND.position.set(0.5, 0, 0.9); bes.add(SAND);
  const ST = HP.street(E), sts = ST.scene; const BUB = HP.bubble('HEY!'); sts.add(BUB);
  const CB = HP.cabin(E), cbs = CB.scene;
  const SY = CB.seatTop - 0.39;
  const mk = (look, h, sc, name, ground = 0) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const dam = mk(LOOK.kid, 1.4, bys, 'Damon'), rex = mk(LOOK.rex, 1.6, bys, 'Rex');
  const damT = mk(LOOK.kid, 1.4, pks, 'Damon'), rexT = mk(LOOK.rex, 1.6, pks, 'Rex');
  const damB = mk(LOOK.kid, 1.4, bes, 'Damon');
  const damS = mk(LOOK.kid, 1.4, sts, 'Damon'), rexS = mk(LOOK.rex, 1.6, sts, 'Rex');
  const eng = mk(LOOK.eng, 1.75, cbs, 'engineer', SY);

  const DAY = { tint: 0.2, tintCol: '#2A3A7A', bloom: 0.25, bloomThreshold: 0.92, exposure: 1.02, sat: 1.12, contrast: 0.3 };
  const XRAY = { tint: 0.4, tintCol: '#1D2A6B', bloom: 0.35, bloomThreshold: 0.84, exposure: 1.0, aperture: 0, ink: 0.6 };
  const RETRO = { tint: 0.2, tintCol: '#5A3A1A', bloom: 0.3, bloomThreshold: 0.88, exposure: 1.0, sat: 0.8 };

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

  // backyard positions: Damon on the left, Rex on the right aiming the blower at Damon's head
  const DY = V3(-0.35, 0, 0.25), RY = V3(0.62, 0, 0.0);
  const NOZ = () => V3(RY.x - 0.6, 1.12, RY.z + 0.05), HEAD = () => V3(DY.x, 1.2, DY.z);
  const blowR = (extra = {}) => ({ armL: [80, -90], armR: [50, -80], holdL: P.blower, ...extra });
  const yard = (t, power) => { BY.leaves(t, NOZ(), HEAD().add(V3(-0.9, 0.1, 0.2)), power); };
  const twoYard = () => [...person(DY, 1.4, 0.42), ...person(RY, 1.6, 0.5)];

  // ══ S01 · "Rex is blasting a leaf blower at Damon's head." ══ frame 1: leaves blast past a perfectly calm Damon (headphones)
  const S01 = orbit(twoYard(), [0.18, 0.06], [0.08, 0.06], 50, [70, 900, 1010, 1840]);
  { const s0 = cut(0), wb = Wd('blasting', 0), wh = Wd("Damon's", 0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1, sunny backyard: Rex aims a roaring leaf blower straight at Damon\'s head; a storm of red-orange leaves blasts past Damon, who stands calm, eyes shut, smiling, wearing big yellow headphones', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = rex.group.visible = true; dam.at(DY.x, 0, DY.z); rex.at(RY.x, 0, RY.z); yard(t, 1);
      dam.set({ mood: 'happy', blink: 1, look: [0, 0], phones: PH, armL: [20, 10], armR: [20, 10], lean: Math.round(t * 30) % 2 ? 0.6 : -0.6, v: 'd1' });
      rex.set({ mood: t > wh ? 'sly' : 'smug', look: [-0.8, 0], blink: blink(t, 1.4), ...blowR(), v: 'r1' });
      const k = mv(lt, d); shoot('S01', bys, S01.from, S01.to, S01.at, S01.at2, k, { ...DAY, fov: 50 }, [], [dam, rex]); blit();
    } });
    cue(0.25, 'chug', { dur: 3.6, gain: 0.3 }); cue(wb, 'whoosh', { gain: 0.35 }); cue(wh, 'pop', { gain: 0.3 }); }

  // ══ S02 · "He can't hear it." ══ closer on Damon: leaves whip past, he bobs his head to his music
  const S02 = orbit([...person(DY, 1.4, 0.45)], [0.3, 0.15], [0.06, 0.08], 50, [170, 930, 910, 1840]);
  { const s0 = cut(1), wh = Wd('hear', 1);
    add({ id: 'S02', at: s0, note: 'backyard, closer on Damon: leaves whip past his head; he bobs along to his music with his eyes shut, totally unbothered; he grins on "hear"', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = true; rex.group.visible = false; dam.at(DY.x, 0, DY.z); yard(t, 1);
      const b = Math.round(Math.abs(Math.sin(t * 7)) * 10);
      dam.set({ mood: t > wh ? 'laugh' : 'happy', blink: 1, look: [0, 0], phones: PH, armL: [20, 10], armR: [20, 10], bob: b, v: 'd2' + b });
      const k = mv(lt, d); shoot('S02', bys, S02.from, S02.to, S02.at, S02.at2, k, { ...DAY, fov: 50 }, [], [dam]); blit();
    } });
    cue(wh, 'pop', { gain: 0.3 }); }

  // ══ S03 · "\"Headphones can't delete sound,\" says Rex." ══ Rex lowers the blower and sneers
  const S03 = orbit(twoYard(), [-0.22, -0.1], [0.06, 0.05], 50, [70, 930, 1010, 1840]);
  { const s0 = cut(2), wd = Wd('delete', 2);
    add({ id: 'S03', at: s0, note: 'backyard two-shot from Rex\'s side: Rex lowers the blower and sneers at Damon; on "delete" he raises a dismissive hand', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = rex.group.visible = true; dam.at(DY.x, 0, DY.z); rex.at(RY.x, 0, RY.z); yard(t, 0);
      dam.set({ mood: 'happy', blink: 1, phones: PH, armL: [20, 10], armR: [20, 10], v: 'd3' });
      const tk = Math.round(Math.abs(Math.sin(t * 14)) * 3);
      rex.set({ mood: 'smug', look: [-0.8, 0], blink: blink(t, 0.4), armL: [20, 10], holdL: P.blower, armR: t > wd ? [150, -20] : [20, 10], talk: tk / 3, v: 'r3' + (t > wd ? 'w' : '') + tk });
      const k = mv(lt, d); shoot('S03', bys, S03.from, S03.to, S03.at, S03.at2, k, { ...DAY, fov: 50 }, [], [dam, rex]); blit();
    } });
    cue(wd, 'boing', { gain: 0.3 }); }

  // ══ S04 · "\"Adding sound never makes things quieter.\"" ══ Rex folds his arms, smug
  const S04 = orbit([...person(RY, 1.6, 0.5)], [-0.3, -0.18], [0.04, 0.06], 50, [170, 930, 910, 1840]);
  { const s0 = cut(3), wq = Wd('quieter', 3);
    add({ id: 'S04', at: s0, note: 'backyard, closer on Rex: arms folded, chin up, totally sure of himself; on "quieter" he smirks', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = false; rex.group.visible = true; rex.at(RY.x, 0, RY.z); yard(t, 0);
      const tk = t < L(4) - 0.3 ? Math.round(Math.abs(Math.sin(t * 14)) * 3) : 0;
      rex.set({ mood: t > wq ? 'smug' : 'proud', look: [-0.5, 0], blink: blink(t, 0.7), armL: [60, -150], armR: [60, -150], talk: tk / 3, v: 'r4' + tk + (t > wq ? 'q' : '') });
      const k = mv(lt, d); shoot('S04', bys, S04.from, S04.to, S04.at, S04.at2, k, { ...DAY, fov: 50 }, [], [rex]); blit();
    } });
    cue(wq, 'tock', { gain: 0.3 }); }

  // ══ S05 · "Wrong! Tiny microphones on the outside listen to the noise," ══ x-ray earcup: the red noise wave arrives; the mic lights up
  const S05 = orbit(CUP.pts(), [-0.25, -0.1], [0.12, 0.08], 46, [40, 930, 1040, 1820]);
  { const s0 = cut(4), ww = Wd('Wrong', 4), wm = Wd('microphones', 4), wl = Wd('listen', 4);
    add({ id: 'S05', at: s0, trans: 'push', note: 'push into the x-ray: a giant headphone earcup cut in half on the navy grid (speaker, chip, a cartoon ear inside); a red noise wave rolls in from outside; the little microphone on the outside glows red on "microphones" and its wire lights on "listen"', draw(lt, d, t, blit) {
      gt = t; CUP.visible = true; WR.visible = false; CUP.set({ noise: clamp((t - s0) / 1.2), mic: clamp((t - wm + 0.1) / 0.3), chip: 0, anti: 0, sum: 0, t });
      const dk = V3(shake(t, ww, 0.05), 0, 0);
      const k = mv(lt, d); shoot('S05', bs, S05.from.clone().add(dk), S05.to.clone().add(dk), S05.at, S05.at2, k, { ...XRAY, fov: 46 }, () => [D('microphone', CUP.pts('mic'), CUP)]); blit();
    } });
    cue(ww, 'thud', { gain: 0.4 }); cue(wm, 'pop', { gain: 0.3 }); cue(wl, 'zip', { gain: 0.25 }); }

  // ══ S06 · "and a chip plays the exact opposite sound wave:" ══ the chip glows; the speaker pushes out a cyan upside-down wave
  const S06 = orbit(CUP.pts(), [0.2, 0.05], [0.1, 0.06], 46, [40, 930, 1040, 1820]);
  { const s0 = cut(5), wc = Wd('chip', 5), wo = Wd('opposite', 5);
    add({ id: 'S06', at: s0, note: 'x-ray earcup: the green chip lights up on "chip"; on "opposite" the speaker pushes out a cyan wave that is the red wave upside down', draw(lt, d, t, blit) {
      gt = t; CUP.visible = true; WR.visible = false; CUP.set({ noise: 1, mic: 1, chip: clamp((t - wc + 0.1) / 0.3), anti: clamp((t - wo + 0.1) / 0.6), sum: 0, t });
      const k = mv(lt, d); shoot('S06', bs, S06.from, S06.to, S06.at, S06.at2, k, { ...XRAY, fov: 46 }, () => [D('chip', CUP.pts('chip'), CUP)]); blit();
    } });
    cue(wc, 'pop', { gain: 0.3 }); cue(wo, 'whoosh', { gain: 0.3 }); }

  // ══ S07 · "a dip for every bump." ══ wave rig: red NOISE wave on top, cyan ANTI wave draws in below, dips under bumps
  const S07 = orbit(WR.pts(), [0.12, -0.05], [0.05, 0.03], 46, [60, 930, 1020, 1800]);
  { const s0 = cut(6), wd = Wd('dip', 6), wb = Wd('bump', 6);
    add({ id: 'S07', at: s0, note: 'wave rig on the grid: a big red NOISE wave on top; on "dip" a cyan ANTI wave draws in underneath, every dip lined up under a bump', draw(lt, d, t, blit) {
      gt = t; CUP.visible = false; WR.visible = true; WR.set({ a: 1, b: clamp((t - wd + 0.1) / 0.7), merge: 0, t });
      const k = mv(lt, d); shoot('S07', bs, S07.from, S07.to, S07.at, S07.at2, k, { ...XRAY, fov: 46 }, () => [D('waves', WR.pts(), WR)]); blit();
    } });
    cue(wd, 'pop', { gain: 0.3 }); cue(wb, 'pop', { gain: 0.3 }); }

  // ══ S08 · "Bump plus dip equals flat. Silence!" ══ the two waves slide together and cancel into one flat white line
  const S08 = orbit(WR.pts(), [-0.08, 0.05], [0.04, 0.02], 46, [60, 930, 1020, 1800]);
  { const s0 = cut(7), wp = Wd('plus', 7), wf = Wd('flat', 7);
    add({ id: 'S08', at: s0, note: 'wave rig: on "plus" the two waves slide towards each other, shrinking as they meet; on "flat" they become one dead-flat white line labelled = FLAT, then everything holds calm for "Silence"', draw(lt, d, t, blit) {
      gt = t; CUP.visible = false; WR.visible = true; WR.set({ a: 1, b: 1, merge: eio(clamp((t - wp) / (wf - wp + 0.1))), t: t < wf ? t : wf });
      const dk = V3(shake(t, wf, 0.04), 0, 0);
      const k = mv(lt, d); shoot('S08', bs, S08.from.clone().add(dk), S08.to.clone().add(dk), S08.at, S08.at2, k, { ...XRAY, fov: 46 }, () => [D('waves', WR.pts(), WR)]); blit();
    } });
    cue(wp, 'slide', { dur: 0.7, gain: 0.25 }); cue(wf, 'thud', { gain: 0.4 }); }

  // ══ S09 · "Like two equal teams in a tug of war: the rope doesn't move." ══ Damon vs Rex, straining; the flag stays dead centre
  const DT = V3(-1.15, 0, 0.1), RT = V3(1.15, 0, 0.1);
  const S09 = orbit([...person(DT, 1.4, 0.45), ...person(RT, 1.6, 0.5)], [0.08, 0.0], [0.1, 0.08], 50, [50, 930, 1030, 1840]);
  { const s0 = cut(8), wt = Wd('tug', 8), wm = Wd('move', 8);
    add({ id: 'S09', at: s0, note: 'sunny yard: tug of war, Damon on the left, Rex on the right, both leaning back and straining on the rope; the red flag on the rope stays perfectly still over the chalk line; on "move" both grit their teeth', draw(lt, d, t, blit) {
      gt = t; PK.leaves(0, V3(0, -9, 0), V3(0, -9, 1), 0); TUG.set({ x: 0, t }); damT.group.visible = rexT.group.visible = true; damT.at(DT.x, 0, DT.z); rexT.at(RT.x, 0, RT.z);
      const strain = t > wm - 0.2, j = Math.round(t * 30) % 2;
      damT.set({ mood: strain ? 'angry' : 'worried', look: [0.6, 0], blink: blink(t), armL: [70, -40], armR: [80, -60], lean: -10 + (j ? 0.8 : -0.8), sweat: 1, v: 'dt' + j + strain });
      rexT.set({ mood: strain ? 'angry' : 'worried', look: [-0.6, 0], blink: blink(t, 0.9), armL: [80, -60], armR: [70, -40], lean: 10 - (j ? 0.8 : -0.8), sweat: 1, v: 'rt' + j + strain });
      const k = mv(lt, d); shoot('S09', pks, S09.from, S09.to, S09.at, S09.at2, k, { ...DAY, fov: 50 }, [], [damT, rexT]); blit();
    } });
    cue(wt, 'slide', { dur: 1.2, gain: 0.25 }); cue(wm, 'tock', { gain: 0.3 }); }

  // ══ S10 · "Or filling a hole with a pile of sand: nothing left over." ══ beach: Damon shovels the pile into the hole: flat sand
  const DB = V3(-1.15, 0, 1.75);
  const S10 = orbit([...person(DB, 1.4, 0.45), ...SAND.pts()], [-0.1, 0.02], [0.18, 0.14], 50, [60, 930, 1020, 1840]);
  { const s0 = cut(9), wh = Wd('hole', 9), wp = Wd('pile', 9), wn = Wd('nothing', 9);
    add({ id: 'S10', at: s0, note: 'bright beach: a sand pile next to a hole the same size; Damon (headphones on) shovels; the pile shrinks as the hole fills; on "nothing" the sand is perfectly flat and sparkles', draw(lt, d, t, blit) {
      gt = t; damB.group.visible = true; damB.at(DB.x, 0, DB.z); SAND.set(eio(clamp((t - wp) / (wn - wp))));
      const dig = t > wh - 0.1 && t < wn, s9 = Math.round(Math.sin(t * 9) * 3);
      damB.set({ mood: t > wn ? 'proud' : 'happy', look: [0.6, 0.6], blink: blink(t), phones: PH, armL: [20, 10], armR: dig ? [60 + 7 * s9, -80 + 7 * s9] : [40, -40], holdR: P.shovel, v: 'db' + (dig ? s9 : t > wn ? 'p' : '') });
      const k = mv(lt, d); shoot('S10', bes, S10.from, S10.to, S10.at, S10.at2, k, { ...DAY, fov: 50, exposure: 0.86, aperture: 0 }, () => [D('sand', SAND.pts(), SAND, { optional: true })], [damB]); blit();
    } });
    cue(wh, 'plop', { gain: 0.3 }); cue(wn, 'ding', { gain: 0.3 }); }

  // ══ S11 · "It works best on steady rumbles, like engines and buses." ══ street: a bus rumbles past, a plane overhead; Damon chills
  const DS = V3(0.0, 0, 1.0), RS = V3(1.4, 0, 1.15);
  const S11 = orbit([...person(DS, 1.4, 0.45)], [0.05, -0.05], [0.04, 0.03], 56, [210, 930, 870, 1780]);
  { const s0 = cut(10), wb = Wd('buses', 10);
    add({ id: 'S11', at: s0, note: 'bright street: a big yellow bus rumbles past behind Damon on the footpath and a jet crosses the sky; Damon, headphones on, nods along with his eyes shut; the bus is right behind him on "buses"', draw(lt, d, t, blit) {
      gt = t; damS.group.visible = true; rexS.group.visible = false; BUB.visible = false; damS.at(DS.x, 0, DS.z); ST.busAt(-16 + (t - s0) * 9); ST.plane.position.set(-60 + (t - s0) * 18, 40, -120);
      const b = Math.round(Math.abs(Math.sin(t * 7)) * 8);
      damS.set({ mood: 'happy', blink: 1, phones: PH, armL: [20, 10], armR: [20, 10], bob: b, v: 'ds' + b });
      const dk = V3(0, Math.sin(t * 40) * 0.004, 0);
      const k = mv(lt, d); shoot('S11', sts, S11.from.clone().add(dk), S11.to.clone().add(dk), S11.at, S11.at2, k, { ...DAY, fov: 52 }, [], [damS]); blit();
    } });
    cue(s0 + 0.1, 'chug', { dur: 3.2, gain: 0.28 }); cue(wb, 'whoosh', { gain: 0.3 }); }

  // ══ S12 · "Voices change too fast, so some still sneak through." ══ Rex shouts HEY!; the shout slips past the cups; Damon winces
  const S12 = orbit([...person(DS, 1.4, 0.45), ...person(RS, 1.6, 0.5)], [0.15, 0.05], [0.06, 0.05], 50, [80, 930, 1000, 1840]);
  { const s0 = cut(11), wv = Wd('Voices', 11), wsn = Wd('sneak', 11);
    add({ id: 'S12', at: s0, note: 'street: Rex leans in and shouts; a comic HEY! bubble zips from his mouth and squeezes past Damon\'s earcup on "sneak"; Damon\'s eyes pop open and he winces', draw(lt, d, t, blit) {
      gt = t; damS.group.visible = rexS.group.visible = true; damS.at(DS.x, 0, DS.z); rexS.at(RS.x, 0, RS.z); ST.busAt(60);
      const u = eio(clamp((t - wv) / (wsn - wv + 0.2))); BUB.visible = t > wv - 0.1; BUB.position.copy(V3(RS.x - 0.25, 1.5, RS.z + 0.15).lerp(V3(DS.x + 0.32, 1.15, DS.z + 0.15), u)); BUB.scale.setScalar(1 - 0.55 * u); BUB.quaternion.copy(cam.quaternion);
      const hit = t > wsn - 0.05, yell = t > wv && t < wsn;
      damS.set({ mood: hit ? 'shock' : 'happy', blink: hit ? 0 : 1, look: [0.8, 0], phones: PH, armL: [20, 10], armR: [20, 10], v: 'ds2' + hit });
      rexS.set({ mood: 'angry', look: [-0.8, 0], blink: blink(t, 0.6), talk: yell ? 1 : 0, armL: [30, -20], armR: [20, 10], lean: -8, v: 'rs' + yell });
      const k = mv(lt, d); shoot('S12', sts, S12.from, S12.to, S12.at, S12.at2, k, { ...DAY, fov: 50 }, [], [damS, rexS]); blit();
    } });
    cue(wv, 'boing', { gain: 0.3 }); cue(wsn, 'zip', { gain: 0.3 }); }

  // ══ S13 · "Here's the funny part:" ══ backyard: Damon laughs; Rex, blower in hand, frowns
  const S13 = orbit(twoYard(), [0.25, 0.12], [0.06, 0.05], 50, [70, 930, 1010, 1840]);
  { const s0 = cut(12), wf = Wd('funny', 12);
    add({ id: 'S13', at: s0, note: 'backyard two-shot: Damon lifts one earcup and cracks up on "funny"; Rex frowns, blower in hand', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = rex.group.visible = true; dam.at(DY.x, 0, DY.z); rex.at(RY.x, 0, RY.z); yard(t, 0);
      const b = t > wf ? Math.round(Math.abs(Math.sin(t * 14)) * 8) : 0;
      dam.set({ mood: t > wf ? 'laugh' : 'sly', look: [0.6, 0], blink: blink(t), phones: { ...PH, lift: 1 }, armL: [20, 10], armR: [20, 10], bob: b, v: 'd13' + b });
      rex.set({ mood: 'worried', look: [-0.6, 0], blink: blink(t, 0.4), armL: [20, 10], holdL: P.blower, armR: [20, 10], v: 'r13' });
      const k = mv(lt, d); shoot('S13', bys, S13.from, S13.to, S13.at, S13.at2, k, { ...DAY, fov: 50 }, [], [dam, rex]); blit();
    } });
    cue(wf, 'boing', { gain: 0.35 }); }

  // ══ S14 · "the inventor came up with it on a flight in nineteen seventy-eight," ══ a 1978 airliner: an engineer in a window seat
  const ES = CB.seat(3, -0.95); const EP = V3(ES.x, 0, ES.z + 0.3); CB.seat(3, -0.45).g.visible = false;   // empty aisle seat beside him
  const S14 = orbit([...person(EP, 1.75, 0.45, SY), V3(-1.45, 1.75, EP.z - 0.6)], [0.3, 0.15], [0.12, 0.1], 50, [100, 930, 990, 1840]);
  { const s0 = cut(13), wf = Wd('flight', 13), wn = Wd('nineteen', 13);
    add({ id: 'S14', at: s0, trans: 'whip', note: 'warm, faded 1978 airliner cabin (orange seats, round windows): an engineer in a window seat with flimsy foam airline headphones tries to enjoy his music; on "flight" the cabin starts to rumble and he frowns', draw(lt, d, t, blit) {
      gt = t; eng.group.visible = true; eng.at(EP.x, SY, EP.z);
      eng.set({ legs: 'sit', mood: t > wf ? 'worried' : 'happy', look: [-0.6, 0], blink: blink(t, 0.5), phones: { foam: '#E8A83A', col: '#9AA1AC' }, armL: [20, 10], armR: [20, 10], v: 'e14' + (t > wf) });
      const dk = V3(t > wf ? Math.sin(t * 50) * 0.006 : 0, 0, 0);
      const k = mv(lt, d); shoot('S14', cbs, S14.from.clone().add(dk), S14.to.clone().add(dk), S14.at, S14.at2, k, { ...RETRO, fov: 50 }, [], [eng]); blit();
    } });
    cue(wf, 'chug', { dur: 3.0, gain: 0.32 }); cue(wn, 'tock', { gain: 0.3 }); }

  // ══ S15 · "when the engines drowned out his free airline headphones." ══ the engine roars; he starts sketching a fix
  const S15 = orbit([...person(EP, 1.75, 0.45, SY)], [0.18, 0.06], [0.08, 0.06], 50, [150, 930, 930, 1840]);
  { const s0 = cut(14), wd = Wd('drowned', 14), wh = Wd('headphones', 14);
    add({ id: 'S15', at: s0, note: 'cabin, closer: the engine roar shakes everything on "drowned"; the engineer scowls; on "headphones" he pulls out a notepad and starts scribbling a design', draw(lt, d, t, blit) {
      gt = t; eng.group.visible = true; eng.at(EP.x, SY, EP.z);
      const sk = t > wh - 0.1; eng.set({ legs: 'sit', mood: sk ? 'sly' : 'angry', look: sk ? [0.3, 0.8] : [-0.6, 0], blink: blink(t, 0.5), phones: { foam: '#E8A83A', col: '#9AA1AC' }, armL: [20, 10], armR: sk ? [60, -150] : [20, 10], holdR: sk ? P.notepad : undefined, v: 'e15' + sk });
      const dk = V3(t > wd ? Math.sin(t * 55) * 0.008 : 0, 0, 0);
      const k = mv(lt, d); shoot('S15', cbs, S15.from.clone().add(dk), S15.to.clone().add(dk), S15.at, S15.at2, k, { ...RETRO, fov: 50 }, [], [eng]); blit();
    } });
    cue(wd, 'thud', { gain: 0.35 }); cue(wh, 'slide', { dur: 0.6, gain: 0.2 }); }

  // ══ S16 · "So Rex cranked his leaf blower to max..." ══ back in the yard: Rex revs it; a leaf hurricane; the camera shakes
  const S16 = orbit(twoYard(), [-0.18, -0.05], [0.06, 0.05], 50, [70, 930, 1010, 1840]);
  { const s0 = cut(15), wc = Wd('cranked', 15), wm = Wd('max', 15);
    add({ id: 'S16', at: s0, trans: 'cut', note: 'backyard: Rex grins evilly and cranks the blower on "cranked"; on "max" a leaf hurricane erupts and the camera shakes; Damon in his headphones does not even blink', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = rex.group.visible = true; dam.at(DY.x, 0, DY.z); rex.at(RY.x, 0, RY.z); const pw = 1 + clamp((t - wm + 0.1) / 0.3) * 1.2; yard(t, t > wc ? pw : 0.6);
      const j = Math.round(t * 30) % 2;
      dam.set({ mood: 'happy', blink: 1, phones: PH, armL: [20, 10], armR: [20, 10], lean: (j ? 1 : -1) * (t > wm ? 1.5 : 0.5), v: 'd16' + j + (t > wm) });
      rex.set({ mood: 'sly', look: [-0.8, 0], blink: 0, ...blowR(), lean: t > wm ? 4 + (j ? 1.5 : -1.5) : 0, v: 'r16' + (t > wm ? j : '') });
      const dk = V3((t > wm ? (j ? 0.02 : -0.02) : 0) + shake(t, wm, 0.06), 0, 0);
      const k = mv(lt, d); shoot('S16', bys, S16.from.clone().add(dk), S16.to.clone().add(dk), S16.at, S16.at2, k, { ...DAY, fov: 50 }, [], [dam, rex]); blit();
    } });
    cue(wc, 'chug', { dur: 2.6, gain: 0.4 }); cue(wm, 'whoosh', { gain: 0.4 }); }

  // ══ S17 · "and only deafened himself." ══ Rex, ears ringing, dizzy
  const S17 = orbit([...person(RY, 1.6, 0.5)], [-0.25, -0.12], [0.06, 0.06], 50, [170, 930, 910, 1840]);
  { const s0 = cut(16), wd = Wd('deafened', 16);
    add({ id: 'S17', at: s0, note: 'backyard, on Rex: the blower sputters off; on "deafened" Rex goes cross-eyed and dizzy, ears ringing (wobble), blower hanging at his side', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = false; rex.group.visible = true; rex.at(RY.x, 0, RY.z); yard(t, 0);
      const dz = t > wd - 0.1, w = dz ? Math.round(Math.sin(t * 6) * 6) : 0;
      rex.set({ mood: dz ? 'dizzy' : 'shock', look: [0, 0], blink: 0, armL: [10, 6], holdL: P.blower, armR: [10, 6], lean: w, v: 'r17' + dz + w });
      const dk = V3(shake(t, wd, 0.05), 0, 0);
      const k = mv(lt, d); shoot('S17', bys, S17.from.clone().add(dk), S17.to.clone().add(dk), S17.at, S17.at2, k, { ...DAY, fov: 50 }, [], [rex]); blit();
    } });
    cue(wd, 'boing', { gain: 0.4 }); }

  // ══ S18 · "\"Quieter, huh?\" says Damon." ══ bookend: S01's framing; Damon lifts one earcup, smug; Rex wobbles
  const S18 = orbit(twoYard(), [0.18, 0.06], [0.08, 0.06], 50, [70, 900, 1010, 1840]);
  { const s0 = cut(17), wq = Wd('Quieter', 17), wh = Wd('huh', 17);
    add({ id: 'S18', at: s0, note: 'bookend: S01\'s framing, the yard now still; Damon lifts one earcup and smirks at Rex on "Quieter"; Rex sways, still dizzy; hard cut on the last word', draw(lt, d, t, blit) {
      gt = t; dam.group.visible = rex.group.visible = true; dam.at(DY.x, 0, DY.z); rex.at(RY.x, 0, RY.z); yard(t, 0);
      const lf = Math.round(clamp((t - wq + 0.2) / 0.25) * 4) / 4, tk = t > wq && t < wh + 0.3 ? Math.round(Math.abs(Math.sin(t * 15)) * 3) : 0, w = Math.round(Math.sin(t * 6) * 6);
      dam.set({ mood: 'smug', look: [0.8, 0], blink: blink(t, 1), phones: { ...PH, lift: lf }, armL: [20, 10], armR: [20, 10], talk: tk / 3, v: 'd18' + lf + tk });
      rex.set({ mood: 'dizzy', look: [0, 0], blink: 0, armL: [10, 6], holdL: P.blower, armR: [10, 6], lean: w, v: 'r18' + w });
      const k = mv(lt, d); shoot('S18', bys, S18.from, S18.to, S18.at, S18.at2, k, { ...DAY, fov: 50 }, [], [dam, rex]); blit();
    } });
    cue(wh, 'pop', { gain: 0.4 }); }

  window.CAMS = { S01, S18 };
  return { shots: S, cues: CUES };
}
