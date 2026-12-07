// HOW DO TEXTS REACH YOU FROM ACROSS THE WORLD? — shot list (Tall Tale 3D, Akira's ElevenLabs voice).
// Damon flew across the world to escape Rex, and Rex is STILL texting him. Rex: "lol, it's satellites, genius." WRONG!
// Phone -> radio waves -> tower -> chopped into packets -> down a buried cable into the sea -> along the sea floor (giant
// shark!) -> light flashes in hair-thin glass -> across the planet in a tenth of a second -> a tower beams it to the
// phone -> the packets snap back together. Payoff: Damon texts back "lol, it's CABLES, genius." ... then blocks him.
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as TX from './core/texts.js';
import { jet } from './core/plane.js';
import { kitchen } from './core/microwave.js';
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
const REXMSGS = ['yo u up?', 'hellooooo', 'why u ignoring me', "u can't hide from me"];

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'dissolve', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const lineEnd = (i) => (i + 1 < 19 ? L(i + 1) : L(i) + 3);
  const cam = camera(50);
  let gt = 0;

  // ── sets ──
  const BE = TX.beach(E), bes = BE.scene;
  const J = jet(); J.scale.setScalar(0.5); bes.add(J); J.traverse((o) => (o.userData.noSolid = true)); if (J.set) J.set({ gear: 0, flame: 0.6 });
  const PH = TX.chatPhone(); bes.add(PH); PH.visible = false;
  const bYo = TX.bubbleSign('yo u up?', { w: 1.6 }); bes.add(bYo);
  const bCab = TX.bubbleSign("lol, it's CABLES, genius.", { from: 'DAMON', me: true, w: 1.7 }); bes.add(bCab);
  const K = kitchen(E), ks = K.scene; K.dish.visible = false;
  const bSat = TX.bubbleSign("lol, it's satellites, genius.", { w: 1.7 }); ks.add(bSat);
  const B = blueprint(E), bs = B.scene; B.waterline(false);
  const GL = TX.globe(); GL.scale.setScalar(1.6); bs.add(GL);
  const PA = TX.chatPhone(), PB = TX.chatPhone(); [PA, PB].forEach((p) => { p.scale.setScalar(0.9); bs.add(p); });
  const TW = TX.tower(); TW.scale.setScalar(0.42); bs.add(TW);
  const RG = TX.rings(7); bs.add(RG);
  const PK = TX.packets(12); bs.add(PK);
  const bBP = TX.bubbleSign('yo u up?', { w: 1.4 }); bs.add(bBP);
  const CC = TX.cableCut(); bs.add(CC);
  const UW = TX.underwater(E), uws = UW.scene, SH = UW.shark;
  const mk = (look, h, sc, name) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const dam = mk(LOOK.kid, 1.4, bes, 'Damon'), rex = mk(LOOK.rex, 1.6, ks, 'Rex');
  const bpAll = [GL, PA, PB, TW, RG, PK, bBP, CC];
  const bp = (...on) => bpAll.forEach((o) => (o.visible = on.includes(o)));

  const DAY = { tint: 0.12, tintCol: '#2A3A7A', bloom: 0.25, bloomThreshold: 0.92, exposure: 1.0, sat: 1.18, contrast: 0.4 };
  const XRAY = { tint: 0.3, tintCol: '#1D2A6B', bloom: 0.4, bloomThreshold: 0.82, exposure: 1.0, aperture: 0, ink: 0.6 };
  const IN = { tint: 0.1, tintCol: '#2A3A7A', bloom: 0.2, bloomThreshold: 0.92, exposure: 0.98, sat: 1.12, contrast: 0.38 };
  const SEA = { tint: 0.05, tintCol: '#1C4A7A', bloom: 0.35, bloomThreshold: 0.85, exposure: 1.05, sat: 1.15, contrast: 0.35 };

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
  const ph = (o = {}) => (g, x, y) => TX.phone2D(g, x, y, { s: 1.1, ...o });
  const hideBeach = () => { J.visible = false; dam.group.visible = false; PH.visible = false; bYo.visible = bCab.visible = false; };
  const DPOS = V3(0, 0, 0.6);
  const msgsTo = (n, t0, t, gap = 0.45) => REXMSGS.slice(0, n).map((text, i) => ({ me: false, text, k: pop(t, t0 + i * gap, 0.2) }));

  // ══ S01 · "I CAN'T get away from this guy!" ══ frame 1: Damon on a tropical beach, phone buzzing, screaming
  { const s0 = cut(0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1: bright tropical beach, suitcase still beside him, the plane flying off over the sea; Damon\'s phone buzzes with a big "REX: yo u up?" bubble and he SCREAMS', draw(lt, d, t, blit) {
      gt = t; hideBeach(); BE.t(t); dam.group.visible = true; dam.at(DPOS.x, 0, DPOS.z);
      const tk = Math.round(Math.abs(Math.sin(t * 15)) * 3), ln = Math.round(Math.sin(t * 18) * 2);
      dam.set({ mood: 'angry', look: [0, 0.4], blink: 0, talk: 0.5 + tk / 6, armL: [150, -20], armR: [60, -150], holdR: ph({ buzz: t + 0.1 }), lean: ln, v: 'd1' + tk + ln + Math.round(t * 20) % 4 });
      J.visible = true; J.position.set(40 + t * 4, 22 + t * 1.2, -70); J.rotation.set(0, 0.2, 0.18);
      const c = orbit([...person(DPOS, 1.4, 0.45)], [-0.28, -0.22], [-0.14, -0.1], 46, [140, 1200, 940, 1890]);
      const k = mv(lt, d); shoot('S01', bes, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46, pre: (cm) => { bYo.position.set(DPOS.x + 0.25, 1.85, DPOS.z + 0.1); bYo.show(pop(t, 0.0, 0.2)); bYo.face(cm); } }, [], [dam]); blit();
    } });
    cue(0.02, 'chug', { dur: 0.7, gain: 0.3 }); }

  // ══ S02 · "Damon flew across the WORLD to escape Rex..." ══ the globe: a plane flies from Rex's pin to the far side
  { const s0 = cut(1), ww = Wd('WORLD', 1);
    add({ id: 'S02', at: s0, trans: 'whip', note: 'a cartoon globe: a little plane flies a glowing route from the REX pin all the way round to the DAMON pin on the far side of the world', draw(lt, d, t, blit) {
      gt = t; bp(GL); const u = eio(clamp((t - s0 + 0.1) / (lineEnd(1) - s0 - 0.2)));
      const setG = (cm) => GL.set({ spin: 0.9 - u * 1.7, arc: u, plane: u, cam: cm }); setG(cam);
      const c = orbit(GL.pts(), [0.05, -0.05], [0.12, 0.08], 44, [140, 900, 940, 1820]);
      const k = mv(lt, d); shoot('S02', bs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 44, pre: setG }, () => [D('globe', GL.pts(), GL)]); blit();
    } });
    cue(ww, 'whoosh', { gain: 0.3 }); }

  // ══ S03 · "and Rex is STILL texting him." ══ Damon's phone: the messages keep piling in
  { const s0 = cut(2), ws = Wd('STILL', 2), gap = (lineEnd(2) - cut(2) - 0.6) / 4;
    add({ id: 'S03', at: s0, trans: 'cut', note: 'close on Damon\'s phone on the beach: Rex\'s messages pile in one after another, the phone buzzing', draw(lt, d, t, blit) {
      gt = t; hideBeach(); BE.t(t); PH.visible = true; PH.position.set(0.3, 1.5, 0.8); PH.rotation.set(-0.05, -0.15, 0);
      PH.set({ msgs: msgsTo(4, s0 + 0.05, t, gap), t });
      const bz = Math.sin(t * 60) * 0.004 * (t > ws ? 1 : 0.3);
      const c = orbit(PH.pts(), [-0.12, -0.04], [0.04, 0.02], 40, [170, 880, 910, 1880]);
      const k = mv(lt, d); shoot('S03', bes, c.from.clone().add(V3(bz, 0, 0)), c.to.clone().add(V3(bz, 0, 0)), c.at, c.at2, k, { ...DAY, fov: 40, aperture: 0.003, maxblur: 0.012 }, () => [D('phone', PH.pts(), PH)]); blit();
    } });
    [0, 1, 2, 3].forEach((i) => cue(cut(2) + 0.05 + i * gap, 'tock', { gain: 0.3 })); }

  // ══ S04 · "Rex even explains it: \"lol, it's satellites, genius.\"" ══ Rex at home, smugly typing
  { const s0 = cut(3), wl = Wd('lol', 4);
    add({ id: 'S04', at: s0, trans: 'cut', note: 'Rex back home in his sunny kitchen, smugly typing with one thumb; on "lol" his reply pops up: "lol, it\'s satellites, genius."', draw(lt, d, t, blit) {
      gt = t; rex.group.visible = true; const P = V3(-1.2, 0, 1.8); rex.at(P.x, 0, P.z);
      const typing = t < wl, tk = Math.round(Math.abs(Math.sin(t * 15)) * 3);
      rex.set({ mood: 'smug', look: [0.3, -0.3], blink: blink(t, 0.5), talk: t > wl ? tk / 3 : 0, armL: [30, -10], armR: [60, -150], holdR: ph({ tilt: typing ? (Math.round(t * 8) % 2) * 0.06 : 0 }), v: 'r4' + (typing ? Math.round(t * 8) % 2 : 'x' + tk) });
      const c = orbit([...person(P, 1.6, 0.45), V3(P.x + 1.0, 2.6, P.z)], [0.25, 0.15], [0.0, -0.02], 48, [100, 880, 980, 1890]);
      const k = mv(lt, d); shoot('S04', ks, c.from, c.to, c.at, c.at2, k, { ...IN, fov: 48, pre: (cm) => { bSat.position.set(P.x + 0.6, 2.15, P.z + 0.1); bSat.show(pop(t, wl - 0.05, 0.25)); bSat.face(cm); } }, [], [rex]); blit();
    } });
    cue(Wd('lol', 4) - 0.05, 'pop', { gain: 0.35 }); }

  // ══ S05 · "WRONG!" ══ Damon yells it down the lens
  { const s0 = cut(5), ww = Wd('WRONG', 5);
    add({ id: 'S05', at: s0, trans: 'cut', note: 'Damon on the beach yells "WRONG!" — the camera slams in and shakes', draw(lt, d, t, blit) {
      gt = t; hideBeach(); BE.t(t); dam.group.visible = true; const P = V3(DPOS.x, 0, DPOS.z + 0.6); dam.at(P.x, 0, P.z);
      dam.set({ mood: 'angry', look: [0, 0], blink: 0, talk: 1, armL: [150, -10], armR: [150, -10], v: 'd5' });
      const c = orbit([...person(P, 1.4, 0.55)], [0.05, 0.0], [-0.05, -0.03], 46, [140, 880, 940, 1880], [40, 800, 1040, 1890]);
      const dk = V3(shake(t, ww, 0.08), shake(t, ww + 0.03, 0.05), 0);
      const k = eio(clamp(lt / 0.3)); shoot('S05', bes, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 46 }, [], [dam]); blit();
    } });
    cue(Wd('WRONG', 5), 'slam', { gain: 0.5 }); }

  // ── blueprint layout: Rex's phone (left) -> tower (middle) ... tower -> Damon's phone (right) ──
  const PAP = V3(-2.6, -2.2, 0), TWP = V3(1.6, -5, -0.5), PBP = V3(5.8, -2.2, 0);
  PA.position.copy(PAP); PB.position.copy(PBP); TW.position.copy(TWP); PA.rotation.y = 0.35; PB.rotation.y = -0.35;

  // ══ S06 · "Your text leaves your phone as radio waves, to the nearest tower." ══ rings fly from the phone to the tower
  { const s0 = cut(6), wr = Wd('radio', 6), wt = Wd('tower', 7);
    add({ id: 'S06', at: s0, trans: 'push', note: 'x-ray grid: Rex\'s phone sends glowing radio-wave rings flying across to a phone tower; the tower\'s antennas light up on "tower"', draw(lt, d, t, blit) {
      gt = t; bp(PA, TW, RG); PA.set({ msgs: [{ me: true, text: 'yo u up?' }], title: 'Damon', t });
      RG.set(PAP.clone().add(V3(0.3, 0.5, 0.3)), TW.top(), t, pop(t, wr - 0.2, 0.3)); TW.lit(pop(t, wt - 0.1, 0.3));
      const c = orbit([...PA.pts(), ...TW.pts()], [0.15, 0.05], [0.04, 0.02], 46, [100, 900, 980, 1830]);
      const k = mv(lt, d); shoot('S06', bs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 46 }, () => [D('phone', PA.pts(), PA), D('tower', TW.pts(), TW)]); blit();
    } });
    cue(Wd('radio', 6), 'whoosh', { gain: 0.25 }); cue(Wd('tower', 7), 'pop', { gain: 0.3 }); }

  // ══ S07 · "It gets chopped into tiny packets..." ══ the message bubble breaks into glowing cubes
  { const s0 = cut(8), wc = Wd('chopped', 8);
    add({ id: 'S07', at: s0, note: 'x-ray: at the tower the "yo u up?" message hangs in the air; on "chopped" it shatters into a dozen glowing packet cubes that line up and zip away', draw(lt, d, t, blit) {
      gt = t; bp(TW, PK, bBP); TW.lit(1); const top = TW.top(), ctr = top.clone().add(V3(0.2, 0.9, 0.4));
      const ch = clamp((t - wc + 0.05) / 0.25); bBP.position.copy(ctr); bBP.show(ch < 0.5 ? 1 : 0);
      const go = clamp((t - wc - 0.5) / 1.0);
      const pts = PK.list.map((_, i) => { const gx = (i % 4) - 1.5, gy = Math.floor(i / 4) - 1; const grid = ctr.clone().add(V3(gx * 0.32, gy * 0.24, 0)); const line = top.clone().add(V3(1.0 + i * 0.32, -0.2 - i * 0.05, 0.2)); return grid.lerp(line, eio(go)); });
      PK.set(pts, 0.24, t, ch >= 0.5 ? 1 : 0);
      const c = orbit([ctr.clone().add(V3(-0.9, -0.7, 0)), ctr.clone().add(V3(2.0, -0.7, 0)), ctr.clone().add(V3(-0.9, 0.6, 0)), ctr.clone().add(V3(2.0, 0.6, 0))], [0.1, 0.0], [0.03, 0.02], 46, [140, 900, 940, 1820]);
      const k = mv(lt, d); shoot('S07', bs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 46, pre: (cm) => bBP.face(cm) }, []); blit();
    } });
    cue(Wd('chopped', 8), 'slam', { gain: 0.3 }); }

  // ══ S08 · "and then it dives UNDER the ocean!" ══ the beach: past the UNDERSEA CABLE sign, the camera dives at the sea
  { const s0 = cut(9), wu = Wd('UNDER', 9);
    add({ id: 'S08', at: s0, trans: 'cut', note: 'the beach at the waterline: a yellow UNDERSEA CABLE sign over the buried cable; on "UNDER" the camera dives at the waves', draw(lt, d, t, blit) {
      gt = t; hideBeach(); BE.t(t);
      const k = eio(clamp(lt / d)), from = V3(1.4, 1.5, 4.6), to = V3(5.0, 1.0, 2.6), at = V3(3.3, 1.2, 1.2), at2 = V3(12, 0.6, 1.4);
      shoot('S08', bes, from, to, at, at2, k, { ...DAY, fov: 50 }, []); blit();
    } });
    cue(Wd('UNDER', 9), 'plop', { gain: 0.5 }); cue(Wd('UNDER', 9) - 0.2, 'whoosh', { gain: 0.3 }); }

  // ══ S09 · "Almost every message between continents travels through cables..." ══ under the sea: a HUGE shark glides past
  { const s0 = cut(10);
    add({ id: 'S09', at: s0, trans: 'whip', note: 'underwater, bright blue: the cable lies along the sandy sea floor with light pulses racing along it, fish and coral; a GIANT shark glides right past the lens', draw(lt, d, t, blit) {
      gt = t; UW.set({ t }); SH.position.set(-7 + (t - s0) * 4.2, 1.4, 0.9); SH.rotation.set(0, 0, 0); SH.swim(t, 1); SH.bite(0);
      const c = { from: V3(-3.2, 1.6, 5.2), to: V3(-1.2, 1.3, 4.8), at: V3(0.5, 0.4, 0), at2: V3(2.5, 0.4, 0) };
      const k = mv(lt, d); shoot('S09', uws, c.from, c.to, c.at, c.at2, k, { ...SEA, fov: 52 }, []); blit();
    } });
    cue(cut(10) + 0.4, 'whoosh', { gain: 0.45 }); }

  // ══ S10 · "...on the sea floor," ══ the shark turns and chomps the cable
  { const s0 = Wd('on', 10) - 0.06, wf = Wd('floor', 10);
    add({ id: 'S10', at: s0, trans: 'cut', note: 'the shark swims down to the cable and gives it a curious CHOMP on "floor"; the light pulses keep racing through', draw(lt, d, t, blit) {
      gt = t; UW.set({ t }); const b = clamp((t - wf + 0.15) / 0.2) * (1 - clamp((t - wf - 0.35) / 0.25));
      const u = eio(clamp((t - s0) / Math.max(0.3, wf - s0 - 0.1))); SH.position.set(-2.2 + u * 2.4, 1.7 - u * 0.95, 0.0); SH.rotation.set(0, 0, -0.3 * u * (1 - clamp((t - wf - 0.3) / 0.4)) - 0.05); SH.swim(t, 0.8); SH.bite(b);
      const c = orbit([V3(-3.6, 0, 0), V3(4.4, 0, 0), V3(-3.6, 2.6, 0), V3(4.4, 2.6, 0)], [0.08, 0.0], [0.06, 0.04], 50, [60, 900, 1020, 1800]);
      const dk = V3(shake(t, wf + 0.05, 0.05), 0, 0);
      const k = mv(lt, d); shoot('S10', uws, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...SEA, fov: 50 }, []); blit();
    } });
    cue(Wd('floor', 10) + 0.05, 'thud', { gain: 0.45 }); }

  // ══ S11 · "as flashes of light inside glass threads about as thin as a hair." ══ inside the cable
  { const s0 = cut(11), wh = Wd('hair', 11);
    add({ id: 'S11', at: s0, trans: 'push', note: 'x-ray cut-away of the cable: black sheath, steel, copper, and glass threads with flashes of light racing through; on "hair" a human hair drops in beside them, the same thickness', draw(lt, d, t, blit) {
      gt = t; bp(CC); CC.position.set(0, -1.5, 0); const hk = eio(clamp((t - wh + 0.35) / 0.4)); CC.set({ t, hair: hk, cam });
      const cp = CC.pts(), cpts = [cp[1], cp[3], cp[1].clone().add(V3(-3.8, 0, 0)), cp[3].clone().add(V3(-3.8, 0.4, 0))]; const c = orbit(cpts, [0.45, 0.3], [0.12, 0.08], 46, [90, 900, 990, 1820]);
      const k = mv(lt, d); shoot('S11', bs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 46, pre: (cm) => CC.set({ t, hair: hk, cam: cm }) }, () => [D('cable', [cp[1], cp[3]].map((p) => p.clone().add(V3(-1.5, 0, 0))), CC)]); blit();
    } });
    cue(Wd('light', 11), 'zip', { gain: 0.3 }); }

  // ══ S12 · "Light is so fast, it crosses the planet in about a tenth of a second." ══ globe: a flash zips around, timer 0.10 s
  { const s0 = cut(12), wf = Wd('fast', 12), wt = Wd('tenth', 13);
    add({ id: 'S12', at: s0, trans: 'push', note: 'the globe: a white flash zips from REX to DAMON along the glowing route almost instantly; a stopwatch freezes at 0.10 s', draw(lt, d, t, blit) {
      gt = t; bp(GL); const u = clamp((t - wf) / 0.5); const tv = t < wf ? 0 : Math.min(0.1, ((t - wf) / 0.5) * 0.1);
      const setG = (cm) => GL.set({ spin: -0.8, arc: 1, pulse: t < wf ? -1 : u, timer: t > wt - 0.4 ? 0.1 : tv, cam: cm });
      setG(cam); const c = orbit(GL.pts(), [-0.1, 0.05], [0.08, 0.12], 44, [140, 900, 940, 1820]);
      const k = mv(lt, d); shoot('S12', bs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 44, pre: setG }, () => [D('globe', GL.pts(), GL)]); blit();
    } });
    cue(Wd('fast', 12), 'zip', { gain: 0.35 }); cue(Wd('tenth', 13), 'tock', { gain: 0.3 }); }

  // ══ S13 · "Then a tower on the other side beams it to your phone," ══ tower -> Damon's phone
  { const s0 = cut(14), wb = Wd('beams', 14);
    add({ id: 'S13', at: s0, trans: 'push', note: 'x-ray: a phone tower on the far side lights up and on "beams" fires radio rings across to Damon\'s phone', draw(lt, d, t, blit) {
      gt = t; bp(TW, PB, RG); TW.lit(1); PB.set({ msgs: [], t, title: 'Rex' });
      RG.set(TW.top(), PBP.clone().add(V3(-0.3, 0.5, 0.3)), t, pop(t, wb - 0.1, 0.3));
      const c = orbit([...TW.pts(), ...PB.pts()], [-0.15, -0.05], [0.04, 0.02], 46, [100, 900, 980, 1830]);
      const k = mv(lt, d); shoot('S13', bs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 46 }, () => [D('phone', PB.pts(), PB), D('tower', TW.pts(), TW)]); blit();
    } });
    cue(Wd('beams', 14), 'whoosh', { gain: 0.3 }); }

  // ══ S14 · "and the packets snap back together." ══ the cubes fly into Damon's phone and click into the message
  { const s0 = cut(15), ws = Wd('snap', 15);
    add({ id: 'S14', at: s0, note: 'x-ray close on Damon\'s phone: the glowing packet cubes swoop in, and on "snap" click together into the message "yo u up?" on the screen', draw(lt, d, t, blit) {
      gt = t; bp(PB, PK); const shown = t > ws + 0.05; PB.set({ msgs: shown ? [{ me: false, text: 'yo u up?', k: pop(t, ws + 0.05, 0.15) }] : [], t, title: 'Rex' });
      PB.updateWorldMatrix(true, true); const target = V3(-0.1, -0.55, 0.06).applyMatrix4(PB.matrixWorld);
      const pts = PK.list.map((_, i) => { const a = (i / 12) * Math.PI * 2, start = target.clone().add(V3(Math.cos(a) * 1.8 - 1.5, Math.sin(a) * 1.4 + 0.6, 0.6)); const gx = (i % 4) - 1.5, gy = Math.floor(i / 4) - 1; const grid = target.clone().add(V3(gx * 0.12, gy * 0.09, 0.05)); return start.lerp(grid, eio(clamp((t - s0) / Math.max(0.3, ws - s0)))); });
      PK.set(pts, 0.11, t, shown ? 0 : 1);
      const c = orbit([...PB.pts(), PBP.clone().add(V3(-2.0, 1.0, 0))], [-0.2, -0.1], [0.03, 0.02], 44, [120, 900, 960, 1840]);
      const k = mv(lt, d); shoot('S14', bs, c.from, c.to, c.at, c.at2, k, { ...XRAY, fov: 44 }, () => [D('phone', PB.pts(), PB)]); blit();
    } });
    cue(Wd('snap', 15), 'pop', { gain: 0.4 }); }

  // ══ S15 · "So Damon texted back: \"lol, it's CABLES, genius.\"" ══ smug Damon on the beach, the reply bubble pops up
  { const s0 = cut(16), wl = Wd('lol', 17);
    add({ id: 'S15', at: s0, trans: 'cut', note: 'beach: Damon, now smug, thumbs his reply; on "lol" his blue bubble pops up: "lol, it\'s CABLES, genius."', draw(lt, d, t, blit) {
      gt = t; hideBeach(); BE.t(t); dam.group.visible = true; dam.at(DPOS.x, 0, DPOS.z);
      const typing = t < wl;
      dam.set({ mood: 'smug', look: [0.3, -0.3], blink: blink(t, 0.3), armL: [30, -10], armR: [60, -150], holdR: ph({ tilt: typing ? (Math.round(t * 8) % 2) * 0.06 : 0 }), v: 'd15' + (typing ? Math.round(t * 8) % 2 : 'x') });
      J.visible = true; J.position.set(-80, 40, -150);
      const c = orbit([...person(DPOS, 1.4, 0.45)], [0.25, 0.15], [-0.1, -0.12], 46, [140, 1200, 940, 1890]);
      const k = mv(lt, d); shoot('S15', bes, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46, pre: (cm) => { bCab.position.set(DPOS.x + 0.3, 1.9, DPOS.z + 0.1); bCab.show(pop(t, wl - 0.05, 0.25)); bCab.face(cm); } }, [], [dam]); blit();
    } });
    cue(Wd('lol', 17) - 0.05, 'pop', { gain: 0.35 }); }

  // ══ S16 · "Then he blocked him." ══ the phone: BLOCKED — hard cut
  { const s0 = cut(18), wb = Wd('blocked', 18);
    add({ id: 'S16', at: s0, trans: 'cut', note: 'close on Damon\'s phone: the chat with Rex, and on "blocked" a big red BLOCKED stamp slams onto the screen. Hard cut.', draw(lt, d, t, blit) {
      gt = t; hideBeach(); BE.t(t); PH.visible = true; PH.position.set(0.3, 1.5, 0.8); PH.rotation.set(-0.05, 0.1, 0);
      PH.set({ msgs: [...REXMSGS.map((text) => ({ me: false, text })), { me: true, text: "lol, it's CABLES, genius." }], blocked: clamp((t - wb + 0.05) / 0.35), t });
      const c = orbit(PH.pts(), [0.08, 0.02], [0.03, 0.02], 40, [170, 880, 910, 1880]);
      const dk = V3(shake(t, wb, 0.02), 0, 0);
      const k = mv(lt, d); shoot('S16', bes, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 40, aperture: 0.003, maxblur: 0.012 }, () => [D('phone', PH.pts(), PH)]); blit();
    } });
    cue(Wd('blocked', 18), 'slam', { gain: 0.45 }); }

  window.CAMS = {};
  return { shots: S, cues: CUES };
}
