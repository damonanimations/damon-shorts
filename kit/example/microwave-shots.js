// WHY IS MICROWAVE FOOD STILL FROZEN IN THE MIDDLE? — the shot list (Tall Tale 3D, viral format + premium pass + QA gate).
// A shot: { id, at, note, trans, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
// Sets: a bright kitchen (table with the lasagne, microwave on the counter), the navy blueprint room (x-ray microwave,
// water molecules, the giant cut-open lasagne), a beach, a playground (merry-go-round + sprinkler), a 1940s radar lab (sepia).
// Story: Damon's lasagne is lava at the edges and ice in the middle (a fork stands stuck upright in it). Rex: "Microwaves cook
// from the inside, genius." Damon shows how it really works. Running gag: Rex's chocolate bar, which he never gets to eat;
// it gets a nervous look after the twist (a melting chocolate bar started it all). Payoff: Rex bites the frozen middle and
// freezes; Damon eats Rex's chocolate: "Inside first, huh?" Bookend: S19 repeats S01's framing.
import * as THREE from 'three';
import { ctx, clamp, eo, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as MW from './core/microwave.js';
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
  eng: { body: '#F4EFE4', hat: 'none', pattern: 'plain', neck: 'tie', neckCol: '#3C4A6A', extra: ['mustache'] },
};

// ── 2D hand props (canvas px; (x, y) = the hand) ──
const choc2D = (g, x, y, { bite = 0, melt = 0 } = {}) => { g.save(); g.translate(x + 4, y - 50); g.scale(1.35, 1.35); g.rotate(-0.15); g.lineWidth = 5; g.strokeStyle = INK;
  const top = -46 + bite * 30;
  g.fillStyle = '#6B3A22'; g.beginPath(); g.roundRect(-20, top, 40, -top + 6, 6); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.25)'; for (let yy = top + 8; yy < 0; yy += 16) g.fillRect(-14, yy, 28, 4);
  if (bite > 0) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-8, top, 9, 0, Math.PI); g.arc(8, top, 9, 0, Math.PI); g.fill(); }
  g.fillStyle = '#D8343F'; g.beginPath(); g.roundRect(-23, 0, 46, 54, 6); g.fill(); g.stroke(); g.fillStyle = '#F2C230'; g.font = '900 16px Inter'; g.textAlign = 'center'; g.fillText('CHOC', 0, 32);
  if (melt > 0) { g.fillStyle = '#6B3A22'; [[-12, 1], [4, 1.6], [14, 0.8]].forEach(([dx, k]) => { const l = melt * 40 * k; g.beginPath(); g.roundRect(dx - 5, 50, 10, l, 5); g.fill(); g.beginPath(); g.arc(dx, 50 + l, 7, 0, 7); g.fill(); }); }
  g.restore(); };
const P = {
  choc: (g, x, y) => choc2D(g, x, y),
  chocBite: (g, x, y) => choc2D(g, x, y, { bite: 1 }),
  melt: (k) => (g, x, y) => choc2D(g, x, y, { melt: k }),
  spoon: (g, x, y) => { g.save(); g.translate(x, y); g.rotate(0.35); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#C9CED6'; g.beginPath(); g.roundRect(-5, -10, 10, 100, 5); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, 100, 16, 22, 0, 0, 7); g.fill(); g.stroke(); g.restore(); },
  frozenFork: (g, x, y) => { g.save(); g.translate(x + 6, y - 20); g.rotate(-0.5); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#C9CED6'; g.beginPath(); g.roundRect(-5, -10, 10, 90, 4); g.fill(); g.stroke();
    [-9, -3, 3, 9].forEach((dx) => { g.fillRect(dx - 2, -44, 4, 36); }); g.strokeRect(-11, -44, 22, 36);
    g.fillStyle = '#F2C24A'; g.beginPath(); g.roundRect(-30, -96, 60, 54, 8); g.fill(); g.stroke(); g.fillStyle = '#C8462E'; g.fillRect(-26, -78, 52, 10);
    g.fillStyle = 'rgba(214,240,255,0.92)'; g.beginPath(); g.roundRect(-30, -96, 60, 30, 8); g.fill(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.moveTo(-18, -90); g.lineTo(-8, -76); g.moveTo(8, -92); g.lineTo(18, -78); g.stroke(); g.restore(); },
  warm: (k) => (g, x, y) => { g.save(); g.translate(x, y); g.scale(1.7, 1.7); g.strokeStyle = '#FF8A2E'; g.lineWidth = 6; g.lineCap = 'round'; g.globalAlpha = k;
    [-30, 0, 30].forEach((dx, i) => { g.beginPath(); for (let s = 0; s < 6; s++) { const yy = -60 - s * 12, xx = dx + Math.sin(s * 1.6 + i) * 8; s ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); });
    g.restore(); },
};
const RUB = (t) => [60 + 8 * Math.sin(t * 22), -150];

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'dissolve', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  // ── sets ──
  const K = MW.kitchen(E), ks = K.scene;
  const B = blueprint(E), bs = B.scene; B.waterline(false);
  const XR = MW.mwXray(); bs.add(XR);
  const MOL = MW.molecules(); MOL.position.set(0, 1.6, 6); bs.add(MOL);
  const SIGN = MW.lcd('2.45 BILLION', { w: 3.2, h: 0.9 }); SIGN.position.set(0, 3.55, 5.6); bs.add(SIGN);
  const SL = MW.sliceRig(); SL.position.set(0, 0, -6); bs.add(SL);
  const BE = MW.beach(E), bes = BE.scene;
  const PG = MW.playground(E), pgs = PG.scene;
  const LB = MW.radarLab(E), lbs = LB.scene;
  const mk = (look, h, sc, name, ground = 0) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const dam = mk(LOOK.kid, 1.4, ks, 'Damon'), rex = mk(LOOK.rex, 1.6, ks, 'Rex');
  const rexB = mk(LOOK.rex, 1.6, bes, 'Rex');
  const damP = mk(LOOK.kid, 1.4, pgs, 'Damon', 0.26);
  const eng = mk(LOOK.eng, 1.75, lbs, 'engineer');
  
  const DAY = { tint: 0.2, tintCol: '#2A3A7A', bloom: 0.25, bloomThreshold: 0.92, exposure: 1.02, sat: 1.12, contrast: 0.3 };
  const MACRO = { ...DAY, aperture: 0.003, maxblur: 0.01 };
  const XRAY = { tint: 0.4, tintCol: '#1D2A6B', bloom: 0.35, bloomThreshold: 0.84, exposure: 1.0, aperture: 0, ink: 0.6 };
  const LAB = { tint: 0.25, tintCol: '#3A2A1A', bloom: 0.3, bloomThreshold: 0.85, exposure: 1.0, sat: 0.9 };

  const resetK = (t) => { [dam, rex].forEach((p) => { p.group.visible = false; p.tint('#FFFFFF'); }); K.dish.set({ heat: 1, frost: 1, fork: true, t }); K.mw.set({ display: '12:00', t }); };
  const resetX = (t) => { XR.visible = MOL.visible = SIGN.visible = SL.visible = false; XR.set({ t }); };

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
  const face = (p, h, y = 0) => [V3(p.x - 0.2, y + h - 0.45, p.z), V3(p.x + 0.2, y + h + 0.06, p.z)];
  const D = (name, pts, obj, o = {}) => ({ name, pts, obj, ...o });
  const sepia = (a = 0.6) => { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = a; ctx.fillStyle = '#B58A55'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
    ctx.save(); const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(40,25,10,0)'); g.addColorStop(1, 'rgba(40,25,10,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); };

  // kitchen positions: Damon behind the table, Rex by the microwave
  const DM = V3(-0.05, 0, 0.02), DM2 = V3(-0.55, 0, 0.02), RX = V3(1.25, 0, -0.15);
  const rexChoc = (extra = {}) => ({ armL: [20, 10], armR: [40, -40], holdR: P.choc, ...extra });

  // ══ S01 · "Boiling lava on the edges. Solid ice in the middle." ══ low over the lasagne: bubbling edges, frozen middle, a fork stuck upright; Damon behind
  const S01 = orbit([...K.dish.pts('top'), ...person(DM, 1.4, 0.36)], [0.2, 0.08], [0.36, 0.3], 56, [110, 880, 970, 1850]);
  { const s0 = cut(0), wl = Wd('lava', 0), wi = Wd('ice', 0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1, bright kitchen: low and close over the lasagne, edges bubbling and steaming, the middle frozen white with a fork stuck straight up in it; Damon behind the table stares at it, shocked on "ice"', draw(lt, d, t, blit) {
      gt = t; resetK(t); dam.group.visible = true; dam.at(DM.x, 0, DM.z);
      dam.set({ mood: t > wi ? 'shock' : 'worried', look: [0.1, 0.8], blink: blink(t, 1.2), armL: [20, 10], armR: [20, 10], v: 's1' });
      const k = mv(lt, d); shoot('S01', ks, S01.from, S01.to, S01.at, S01.at2, k, { ...DAY, fov: 56, aperture: 0.0015, maxblur: 0.008, focus: S01.from.distanceTo(K.dish.position) }, () => [D('lasagne', K.dish.pts('top'), K.dish)], [dam]); blit();
    } });
    cue(0.32, 'sizzle', { dur: 1.6, gain: 0.22 }); cue(wl, 'plop', { gain: 0.35 }); cue(wi, 'tock', { gain: 0.5 }); }

  // ══ S02 · "\"Microwaves cook from the inside, genius,\" says Rex." ══ two-shot in the kitchen: Rex by the microwave, smug, chocolate bar in hand
  const S02 = orbit([...person(DM2, 1.4, 0.4), ...person(RX, 1.6, 0.42), ...K.mw.pts('front')], [-0.22, -0.08], [0.06, 0.05], 54, [90, 930, 990, 1830]);
  { const s0 = cut(1), wi = Wd('inside', 1), wg = Wd('genius', 1);
    add({ id: 'S02', at: s0, note: 'kitchen two-shot: Rex (orange coat, green beanie, glasses, chocolate bar in hand) by the microwave sneers and points; Damon behind the table glares on "genius"', draw(lt, d, t, blit) {
      gt = t; resetK(t); dam.group.visible = rex.group.visible = true; dam.at(DM2.x, 0, DM2.z); rex.at(RX.x, 0, RX.z);
      dam.set({ mood: t > wg ? 'angry' : 'worried', look: [0.8, 0], blink: blink(t), armL: [20, 10], armR: [20, 10], v: 'd2' });
      rex.set({ mood: t > wi ? 'smug' : 'sly', look: [-0.8, 0], blink: blink(t, 0.9), ...rexChoc({ armL: t > wg ? [150, -20] : [20, 10] }), v: 'r2' });
      const k = mv(lt, d); shoot('S02', ks, S02.from, S02.to, S02.at, S02.at2, k, { ...DAY, fov: 54 }, () => [D('microwave', K.mw.pts('front'), K.mw, { optional: true })], [dam, rex]); blit();
    } });
    cue(wg, 'boing', { gain: 0.35 }); }

  // ══ S03 · "Nope. A tube in the back fires invisible waves," ══ x-ray microwave: the magnetron glows on "tube", waves pour out on "fires"
  const S03 = orbit([...XR.pts('mag'), ...XR.pts('cavity')], [-0.45, -0.2], [0.32, 0.26], 48, [60, 930, 1020, 1800], undefined, 0.06);
  { const s0 = cut(2), wt = Wd('tube', 2), wf = Wd('fires', 2);
    add({ id: 'S03', at: s0, trans: 'push', note: 'push into the x-ray: a see-through microwave on the navy blueprint grid; the copper magnetron glows orange on "tube"; on "fires" yellow wave dots stream through the waveguide into the cavity', draw(lt, d, t, blit) {
      gt = t; resetX(t); XR.visible = true; XR.set({ on: clamp((t - wt + 0.1) / 0.25), waves: clamp((t - wf + 0.1) / 0.6), frost: 1, heat: 0.3, t });
      const k = mv(lt, d); shoot('S03', bs, S03.from, S03.to, S03.at, S03.at2, k, { ...XRAY, fov: 48, roll: 0.06 }, () => [D('magnetron', XR.pts('mag'), XR)]); blit();
    } });
    cue(wt, 'zip', { gain: 0.35 }); cue(wf, 'whoosh', { gain: 0.35 }); }

  // ══ S04 · "that flip the water in your food back and forth," ══ water molecules rock with the flipping field arrow
  const S04 = orbit(MOL.pts(), [0.25, 0.08], [0.08, 0.04], 48, [80, 930, 1000, 1800]);
  { const s0 = cut(3), wf = Wd('flip', 3), wb = Wd('back', 3);
    add({ id: 'S04', at: s0, note: 'x-ray room: a field of cartoon water molecules (red O, white H ears); on "flip" a glowing arrow flips direction and every molecule rocks with it, back and forth', draw(lt, d, t, blit) {
      gt = t; resetX(t); MOL.visible = true; MOL.arrow.visible = true; MOL.set({ k: clamp((t - wf + 0.1) / 0.25), rate: 1.4, t: t - s0 });
      const k = mv(lt, d); shoot('S04', bs, S04.from, S04.to, S04.at, S04.at2, k, { ...XRAY, fov: 48 }, () => [D('molecules', MOL.pts(), MOL)]); blit();
    } });
    cue(wf, 'pop', { gain: 0.3 }); cue(wb, 'pop', { gain: 0.3 }); }

  // ══ S05 · "two point four five billion times a second." ══ the molecules blur into a frenzy; the LCD reads 2.45 BILLION / FLIPS EVERY SECOND
  const S05 = orbit([...MOL.pts(), ...SIGN.pts()], [-0.15, 0.05], [0.04, 0.02], 50, [80, 930, 1000, 1830]);
  { const s0 = cut(4), wb = Wd('billion', 4), ws = Wd('second', 4);
    add({ id: 'S05', at: s0, note: 'x-ray room: the molecules shake into a blur, a camera shake on "billion"; an LCD sign above them reads 2.45 BILLION, then FLIPS EVERY SECOND under it on "second"', draw(lt, d, t, blit) {
      gt = t; resetX(t); MOL.visible = SIGN.visible = true; MOL.arrow.visible = false; MOL.set({ k: 1, rate: 1.4 + 9 * clamp((t - s0) / 0.8), t: t - s0 }); SIGN.set('2.45 BILLION', t > ws - 0.1 ? 'FLIPS EVERY SECOND' : '');
      const dk = V3(shake(t, wb, 0.05), 0, 0);
      const k = mv(lt, d); shoot('S05', bs, S05.from.clone().add(dk), S05.to.clone().add(dk), S05.at, S05.at2, k, { ...XRAY, fov: 50 }, () => [D('LCD sign', SIGN.pts(), SIGN)]); blit();
    } });
    cue(wb, 'thud', { gain: 0.4 }); cue(s0 + 0.1, 'slide', { dur: 1.6, gain: 0.25 }); }

  // ══ S06 · "That wiggling turns into heat, like rubbing your hands together." ══ kitchen: Damon rubs his hands, warm glow
  const DW = V3(-1.35, 0, -0.2);
  const S06 = orbit([...person(DW, 1.4, 0.45)], [0.3, 0.12], [0.06, 0.1], 52, [150, 930, 930, 1840]);
  { const s0 = cut(5), wh = Wd('heat', 5), wr = Wd('rubbing', 5);
    add({ id: 'S06', at: s0, note: 'kitchen: Damon rubs his hands together fast; on "rubbing" an orange warm glow and heat squiggles rise off his hands; he grins', draw(lt, d, t, blit) {
      gt = t; resetK(t); dam.group.visible = true; dam.at(DW.x, 0, DW.z); const w = clamp(clamp((t - wr + 0.1) / 0.3) * 0.6 + clamp((t - wh) / 0.3) * 0.4);
      dam.set({ mood: t > wr ? 'happy' : 'sly', look: [0, 0.4], blink: blink(t), armL: RUB(t + 0.07), armR: RUB(t), holdR: P.warm(w), v: 'd6' + Math.round(t * 22) + '/' + Math.round(w * 10) });
      const k = mv(lt, d); shoot('S06', ks, S06.from, S06.to, S06.at, S06.at2, k, { ...DAY, fov: 52 }, [], [dam]); blit();
    } });
    cue(wr, 'slide', { dur: 0.8, gain: 0.25 }); }

  // ══ S07 · "Your plate has almost no water, so it stays cool." ══ x-ray close on the dish: the food glows hot, the dish turns cool blue
  const DP = () => XR.dish.pts('top');
  const S07 = orbit(DP(), [-0.35, -0.15], [0.55, 0.45], 46, [90, 960, 990, 1780]);
  { const s0 = cut(6), wp = Wd('plate', 6), wc = Wd('cool', 6);
    add({ id: 'S07', at: s0, note: 'x-ray, close on the dish inside the microwave: the food bubbles and steams; on "plate" the dish itself turns icy blue (cool), on "cool" it glows a little bluer', draw(lt, d, t, blit) {
      gt = t; resetX(t); XR.visible = true; XR.set({ on: 1, heat: 0.65, frost: 0, cool: clamp((t - wp + 0.1) / 0.4) * 0.8 + clamp((t - wc) / 0.3) * 0.2, spin: (t - s0) * 0.3, t });
      const k = mv(lt, d); shoot('S07', bs, S07.from, S07.to, S07.at, S07.at2, k, { ...XRAY, fov: 46 }, () => [D('dish', DP(), XR.dish)]); blit();
    } });
    cue(wp, 'pop', { gain: 0.3 }); cue(wc, 'zip', { gain: 0.25 }); }

  // ══ S08 · "But the waves only reach a centimetre or two in," ══ giant cut-open lasagne: wave dots fly in and stop just under the surface; a thin hot band
  const S08 = orbit(SL.pts(), [0.15, -0.05], [0.12, 0.08], 46, [60, 930, 1020, 1800]);
  { const s0 = cut(7), wo = Wd('only', 7), wc = Wd('centimetre', 7);
    add({ id: 'S08', at: s0, note: 'x-ray room: a giant lasagne block cut open, its middle icy blue; wave dots fly in from both sides and fade a little way in; on "centimetre" a thin orange-hot band lights up along every edge', draw(lt, d, t, blit) {
      gt = t; resetX(t); SL.visible = true; SL.set({ band: clamp((t - wc + 0.1) / 0.4), creep: 0, waves: clamp((t - s0) / 0.4), t });
      const k = mv(lt, d); shoot('S08', bs, S08.from, S08.to, S08.at, S08.at2, k, { ...XRAY, fov: 46 }, () => [D('cut face', SL.pts(), SL)]); blit();
    } });
    cue(wo, 'zip', { gain: 0.3 }); cue(wc, 'pop', { gain: 0.35 }); }

  // ══ S09 · "like a sunburn that only gets your skin." ══ beach: Rex, bright red from the sun, chocolate bar in hand
  const RB = V3(0.1, 0, 0.2);
  const S09 = orbit([...person(RB, 1.6, 0.45)], [-0.3, -0.12], [0.1, 0.06], 50, [150, 930, 930, 1830]);
  { const s0 = cut(8), ws = Wd('sunburn', 8), wk = Wd('skin', 8);
    add({ id: 'S09', at: s0, trans: 'cut', note: 'smash cut to a bright beach (umbrella, towel, beach ball, sea): Rex turns lobster red on "sunburn", sweating, wincing on "skin"', draw(lt, d, t, blit) {
      gt = t; rexB.group.visible = true; rexB.at(RB.x, 0, RB.z); const red = clamp((t - ws + 0.1) / 0.3);
      rexB.tint(new THREE.Color('#FFFFFF').lerp(new THREE.Color('#FF7A6A'), red)); rexB.set({ mood: t > wk ? 'worried' : 'tired', look: [0, 0.2], blink: blink(t, 0.3), sweat: red > 0.5 ? 1 : 0, ...rexChoc(), v: 'r9' });
      const k = mv(lt, d); shoot('S09', bes, S09.from, S09.to, S09.at, S09.at2, k, { ...DAY, fov: 50 }, [], [rexB]); blit();
    } });
    cue(ws, 'boing', { gain: 0.35 }); }

  // ══ S10 · "So the middle has to wait for heat to creep inward." ══ the cut face again: the hot band creeps inward slowly, the blue core shrinks
  const S10 = orbit(SL.pts(), [-0.1, 0.08], [0.2, 0.14], 44, [60, 930, 1020, 1800]);
  { const s0 = cut(9), wm = Wd('middle', 9), wc = Wd('creep', 9);
    add({ id: 'S10', at: s0, note: 'x-ray room: the cut face; the orange band slowly creeps inward from every edge, the icy blue middle shrinking ("creep")', draw(lt, d, t, blit) {
      gt = t; resetX(t); SL.visible = true; SL.set({ band: 1, creep: 0.55 * eio(clamp((t - wc + 0.4) / (L(10) - wc + 0.4))), waves: 0, t });
      const k = mv(lt, d); shoot('S10', bs, S10.from, S10.to, S10.at, S10.at2, k, { ...XRAY, fov: 44 }, () => [D('cut face', SL.pts(), SL)]); blit();
    } });
    cue(wm, 'tock', { gain: 0.3 }); cue(wc, 'slide', { dur: 1.2, gain: 0.22 }); }

  // ══ S11 · "And the waves bounce off the walls, leaving hot spots and cold spots." ══ x-ray, high angle: dots bounce around; hot/cold blobs appear on the floor
  const S11 = orbit(XR.pts('cavity'), [0.2, 0.45], [0.95, 0.85], 46, [60, 930, 1020, 1800]);
  { const s0 = cut(10), wb = Wd('bounce', 10), wh = Wd('hot', 10), wc = Wd('cold', 10);
    add({ id: 'S11', at: s0, note: 'x-ray microwave seen from high above: the wave dots ricochet off the walls on "bounce"; red-orange hot blobs appear on the cavity floor on "hot", blue cold blobs between them on "cold"', draw(lt, d, t, blit) {
      gt = t; resetX(t); XR.visible = true; XR.set({ on: 1, waves: 1, bounce: clamp((t - wb + 0.1) / 0.5), spots: clamp((t - wh + 0.1) / 0.3) * 0.6 + clamp((t - wc + 0.1) / 0.3) * 0.4, frost: 0.6, heat: 0.4, t });
      const k = mv(lt, d); shoot('S11', bs, S11.from, S11.to, S11.at, S11.at2, k, { ...XRAY, fov: 46 }, () => [D('cavity floor', XR.pts('cavity').slice(0, 2), XR)]); blit();
    } });
    cue(wb, 'boing', { gain: 0.3 }); cue(wh, 'pop', { gain: 0.35 }); cue(wc, 'pop', { gain: 0.3 }); }

  // ══ S12 · "That's why the plate spins," ══ kitchen: close on the running microwave, the lit turntable turning behind the dotted door
  const S12 = orbit([...K.mw.pts('cavity'), ...K.mw.pts('panel')], [-0.2, -0.04], [0.1, 0.06], 44, [60, 940, 1020, 1760]);
  { const s0 = cut(11), wsp = Wd('spins', 11);
    add({ id: 'S12', at: s0, note: 'kitchen, close on the running microwave (display counting down, light on); behind the dotted door the plate turns; punch-in on "spins"', draw(lt, d, t, blit) {
      gt = t; resetK(t); const tm = Math.max(0, 30 - Math.floor((t - s0) * 2)); K.mw.set({ on: true, spin: (t - s0) * 1.6, display: '0:' + String(tm).padStart(2, '0'), t });
      const k = mv(lt, d) * 0.7 + 0.3 * eo(clamp((t - wsp + 0.05) / 0.3)); shoot('S12', ks, S12.from, S12.to, S12.at, S12.at2, k, { ...MACRO, fov: 44 }, () => [D('microwave window', K.mw.pts('cavity'), K.mw)]); blit();
    } });
    cue(s0 + 0.1, 'chug', { dur: 1.4, gain: 0.18 }); cue(wsp, 'whoosh', { gain: 0.3 }); }

  // ══ S13 · "dragging your food through the hot spots, like a merry-go-round past a sprinkler." ══ playground: Damon rides through the spray
  const MR = 0.8;
  const RING = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; RING.push(V3(Math.cos(a) * 1.3, 0.2, Math.sin(a) * 1.3), V3(Math.cos(a) * 1.2, 1.95, Math.sin(a) * 1.2)); }
  const S13 = orbit([...RING, V3(2.5, 0.4, 0.3), V3(1.6, 1.4, 0.3)], [0.15, 0.3], [0.32, 0.26], 54, [60, 930, 1020, 1840]);
  { const s0 = cut(12), wm = Wd('merry', 12), wsp = Wd('sprinkler', 12);
    add({ id: 'S13', at: s0, note: 'bright playground: a colourful merry-go-round turns; Damon rides it, and each lap carries him through the arc of a sprinkler: he gets splashed and laughs on "sprinkler"', draw(lt, d, t, blit) {
      gt = t; const a = (t - s0) * 1.3 + 0.2; PG.spinTo(a); PG.water(t, 1); damP.group.visible = true;
      damP.at(Math.cos(-a) * MR, 0.26, Math.sin(-a) * MR); const wet = Math.cos(-a) > 0.4;
      damP.set({ mood: t > wsp ? 'laugh' : wet ? 'shock' : 'happy', look: [0, 0], blink: blink(t), armL: [150, -10], armR: [40, 10], sweat: wet ? 1 : 0, v: 'p' + (wet ? 1 : 0) });
      const k = mv(lt, d); shoot('S13', pgs, S13.from, S13.to, S13.at, S13.at2, k, { ...DAY, fov: 54 }, [], [damP]); blit();
    } });
    cue(wm, 'whoosh', { gain: 0.25 }); cue(wsp, 'plop', { gain: 0.4 }); }

  // ══ S14 · "Here's the funny part." ══ kitchen: Damon laughs; Rex raises his chocolate bar to his mouth
  const S14 = orbit([...person(DM2, 1.4, 0.4), ...person(RX, 1.6, 0.45)], [0.22, 0.08], [0.06, 0.04], 54, [80, 930, 1000, 1830]);
  { const s0 = cut(13), wf = Wd('funny', 13);
    add({ id: 'S14', at: s0, note: 'kitchen two-shot: Damon cracks up on "funny"; Rex, by the microwave, finally lifts his chocolate bar to take a bite', draw(lt, d, t, blit) {
      gt = t; resetK(t); dam.group.visible = rex.group.visible = true; dam.at(DM2.x, 0, DM2.z); rex.at(RX.x, 0, RX.z);
      dam.set({ mood: t > wf ? 'laugh' : 'sly', look: [0.6, 0], blink: blink(t), armL: [20, 10], armR: [20, 10], bob: t > wf ? Math.abs(Math.sin(t * 14)) * 8 : 0, v: 'd14' });
      rex.set({ mood: 'happy', look: [-0.3, 0.3], blink: blink(t, 0.4), ...rexChoc({ armR: [60, -150] }), v: 'r14' });
      const k = mv(lt, d); shoot('S14', ks, S14.from, S14.to, S14.at, S14.at2, k, { ...DAY, fov: 54 }, [], [dam, rex]); blit();
    } });
    cue(wf, 'boing', { gain: 0.4 }); }

  // ══ S15 · "It was discovered when a chocolate bar melted in an engineer's pocket," ══ sepia radar lab: an engineer's chocolate melts
  const EP = V3(0.2, 0, -0.1);
  const S15 = orbit([...person(EP, 1.75, 0.45)], [-0.2, -0.05], [0.06, 0.08], 50, [150, 930, 930, 1840]);
  { const s0 = cut(14), wc = Wd('chocolate', 14), wm = Wd('melted', 14);
    add({ id: 'S15', at: s0, trans: 'whip', note: 'sepia 1940s radar lab (dials, radar dish, a glowing copper magnetron on the bench): an engineer in a white coat looks down at the chocolate bar in his hand at hip height; it melts and drips on "melted"', draw(lt, d, t, blit) {
      gt = t; eng.group.visible = true; eng.at(EP.x, 0, EP.z); const mk2 = clamp((t - wm + 0.1) / 0.6);
      eng.set({ mood: t > wm ? 'shock' : 'neutral', look: t > wc ? [0.3, 1] : [0.6, 0], blink: blink(t, 0.6), armL: [20, 10], armR: [60, -150], holdR: P.melt(mk2), v: 'e' + Math.round(mk2 * 10) });
      const k = mv(lt, d); shoot('S15', lbs, S15.from, S15.to, S15.at, S15.at2, k, { ...LAB, fov: 50 }, [], [eng]); blit(); sepia();
    } });
    cue(wc, 'whoosh', { gain: 0.3 }); cue(wm, 'plop', { gain: 0.4 }); }

  // ══ S16 · "right next to a radar part." ══ sepia: push past the engineer onto the glowing magnetron
  const S16 = orbit([...person(EP, 1.75, 0.4), ...LB.magPts()], [0.35, 0.2], [0.14, 0.1], 48, [110, 930, 970, 1840]);
  { const s0 = cut(15), wr = Wd('radar', 15);
    add({ id: 'S16', at: s0, note: 'sepia: close push-in on the copper magnetron glowing on the bench, cable running to the radar cabinet; it pulses on "radar"', draw(lt, d, t, blit) {
      gt = t; eng.group.visible = true; eng.at(EP.x, 0, EP.z); eng.set({ mood: 'shock', look: [1, 0], blink: blink(t, 0.6), armL: [20, 10], armR: [150, -20], v: 'e16' }); LB.core.material.emissiveIntensity = 3 + 2 * Math.max(0, Math.sin(clamp((t - wr) / 0.4) * Math.PI));
      const k = mv(lt, d); shoot('S16', lbs, S16.from, S16.to, S16.at, S16.at2, k, { ...LAB, fov: 50 }, () => [D('magnetron', LB.magPts(), LB.bench)], [eng]); blit(); sepia(0.4);
    } });
    cue(wr, 'zip', { gain: 0.35 }); }

  // ══ S17 · "So: short bursts, stir, then wait." ══ kitchen: Damon stirs; the microwave beeps; Rex is out of shot
  const S17 = orbit([...person(DM, 1.4, 0.45), ...K.dish.pts('top')], [-0.12, 0.02], [0.26, 0.22], 52, [110, 930, 970, 1840]);
  { const s0 = cut(16), wb = Wd('bursts', 16), ws = Wd('stir', 16), ww = Wd('wait', 16);
    add({ id: 'S17', at: s0, note: 'kitchen: the microwave display reads 0:30 on "bursts"; Damon stirs the lasagne with a big spoon on "stir", then folds his arms on "wait"', draw(lt, d, t, blit) {
      gt = t; resetK(t); K.dish.set({ heat: 0.7, frost: 0, fork: false, t }); K.mw.set({ display: t > wb ? '0:30' : '12:00', t }); dam.group.visible = true; dam.at(DM.x, 0, DM.z);
      const stir = t > ws - 0.1 && t < ww - 0.1, folded = t > ww - 0.1;
      dam.set({ mood: folded ? 'smug' : 'happy', look: [0, folded ? 0 : 0.8], blink: blink(t), armL: folded ? [60, -150] : [20, 10], armR: stir ? [55 + 10 * Math.sin(t * 14), -140 + 10 * Math.cos(t * 14)] : folded ? [60, -150] : [20, 10], holdR: stir ? P.spoon : undefined, v: 'd17' + (stir ? Math.round(t * 14) : folded ? 'f' : '') });
      const k = mv(lt, d); shoot('S17', ks, S17.from, S17.to, S17.at, S17.at2, k, { ...DAY, fov: 54 }, () => [D('lasagne', K.dish.pts('top'), K.dish)], [dam]); blit();
    } });
    cue(wb, 'ding', { gain: 0.35 }); cue(ws, 'slide', { dur: 0.6, gain: 0.2 }); cue(ww, 'tock', { gain: 0.3 }); }

  // ══ S18 · "Rex didn't wait." ══ Rex, behind the table, bites a frozen forkful from the middle and freezes solid
  const RT = V3(0.0, 0, 0.0);
  const S18 = orbit([...person(RT, 1.6, 0.42), ...K.dish.pts('top')], [0.2, 0.06], [0.18, 0.14], 52, [130, 930, 950, 1840]);
  { const s0 = cut(17), ww = Wd('wait', 17);
    add({ id: 'S18', at: s0, trans: 'cut', note: 'kitchen: Rex has grabbed a forkful from the frozen middle and chomps; on "wait" CRUNCH, his whole body goes icy blue, he shivers (shake)', draw(lt, d, t, blit) {
      gt = t; resetK(t); rex.group.visible = true; rex.at(RT.x, 0, RT.z); const fr = clamp((t - ww + 0.05) / 0.2);
      rex.tint(new THREE.Color('#FFFFFF').lerp(new THREE.Color('#9FD4FF'), fr)); rex.set({ mood: fr > 0.5 ? 'shock' : 'happy', look: [0, 0], blink: 0, talk: fr > 0 ? 0 : Math.abs(Math.sin(t * 16)), armR: [60, -150], holdR: P.frozenFork, armL: [20, 10], v: 'r18' + (fr > 0.5 ? 'f' : Math.round(t * 16)) });
      const dk = V3(shake(t, ww, 0.04) + (fr > 0.5 ? Math.sin(t * 90) * 0.006 : 0), 0, 0);
      const k = mv(lt, d); shoot('S18', ks, S18.from.clone().add(dk), S18.to.clone().add(dk), S18.at, S18.at2, k, { ...DAY, fov: 50 }, [], [rex]); blit();
    } });
    cue(ww, 'thud', { gain: 0.5 }); cue(ww + 0.05, 'tock', { gain: 0.4 }); }

  // ══ S19 · "\"Inside first, huh?\" says Damon." ══ bookend: S01's low framing over the lasagne; Damon munches Rex's chocolate, frozen Rex beside him
  const RZ = V3(0.62, 0, -0.1);
  const S19 = orbit([...K.dish.pts('top'), ...person(DM, 1.4, 0.36), ...person(RZ, 1.6, 0.4)], [0.16, 0.06], [0.34, 0.29], 56, [90, 880, 990, 1850]);
  { const s0 = cut(18), wi = Wd('inside', 18), wh = Wd('huh', 18);
    add({ id: 'S19', at: s0, note: 'bookend: S01\'s framing, now the lasagne steaming evenly with no ice; Damon smugly bites Rex\'s chocolate bar; Rex beside him still frozen blue; hard cut on the last word', draw(lt, d, t, blit) {
      gt = t; resetK(t); K.dish.set({ heat: 0.6, frost: 0, fork: false, t }); dam.group.visible = rex.group.visible = true; dam.at(DM.x, 0, DM.z); rex.at(RZ.x, 0, RZ.z);
      dam.set({ mood: 'smug', look: [0.6, 0], blink: blink(t), armL: [20, 10], armR: [100, -160], holdR: t > wh ? P.chocBite : P.choc, talk: t > wi && t < wh + 0.2 ? Math.abs(Math.sin(t * 15)) : 0, v: 'd19' + (t > wh ? 'b' : '') });
      rex.tint('#9FD4FF'); rex.set({ mood: 'dizzy', look: [0, 0], blink: 0, armL: [20, 10], armR: [20, 10], v: 'r19' });
      const k = mv(lt, d); shoot('S19', ks, S19.from, S19.to, S19.at, S19.at2, k, { ...DAY, fov: 56, aperture: 0.0012, maxblur: 0.006 }, () => [D('lasagne', K.dish.pts('top'), K.dish)], [dam, rex]); blit();
    } });
    cue(wh, 'pop', { gain: 0.4 }); }

  window.CAMS = { S01, S19 };
  return { shots: S, cues: CUES };
}
