// HOW DO THEY GET THE FIZZ INTO A SOFT DRINK? — shot list (Tall Tale 3D, playbook rules, Akira's ElevenLabs voice).
// Story: frame 1 — Rex opens a soft drink in the backyard and it blasts foam into his face ("What the f—", bleeped late).
// A sealed bottle has almost no bubbles: where was the fizz hiding? Rex: "They just blow bubbles in." Damon: "NOT EVEN
// CLOSE!" Factory: chill the drink, blast CO2 in under pressure, it dissolves like sugar in tea, cap on fast — trapped and
// invisible. Open it: pressure drops, BOOM, bubbles. Shake it: tiny bubbles to grow on, it all bursts out at once.
// Payoff: Rex now opens every bottle slowly... but Damon already shook this one (hard cut as it starts to blow = loop).
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as FZ from './core/fizz.js';
import { backyard } from './core/hp.js';
import { kitchen, KT } from './core/microwave.js';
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

  // ── sets ──
  const BY = backyard(E), bys = BY.scene;
  const TB = FZ.gardenTable(); TB.position.set(1.25, 0, -0.5); bys.add(TB);
  const TBot = FZ.bottle3D(); TBot.scale.setScalar(0.42); TBot.position.set(1.25, TB.TOP, -0.5); bys.add(TBot);
  const SPR = FZ.spray(300); bys.add(SPR);
  const FF = FZ.foamFace(16); bys.add(FF);
  const STRAW = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4, map: (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#FFFFFF' : '#D8343F'; x.fillRect(0, i * 16, 16, 16); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })() })); STRAW.userData.noSolid = true; STRAW.visible = false; bys.add(STRAW);
  const strawTo = (a, b, r = 0.012) => { STRAW.visible = true; STRAW.position.copy(a).add(b).multiplyScalar(0.5); STRAW.scale.set(r, a.distanceTo(b), r); STRAW.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); };
  const B = blueprint(E), bs = B.scene; B.waterline(false);
  const XB = FZ.xrayBottle(); XB.scale.setScalar(3.2); XB.position.set(0, -1.6, 0); bs.add(XB);
  const F = FZ.factory(E), fs = F.scene;
  const K = kitchen(E), ks = K.scene; K.dish.visible = false;
  const MUG = FZ.teaMug(); MUG.scale.setScalar(1.6); MUG.position.set(0, KT.table, 0.66); ks.add(MUG);
  const mk = (look, h, sc, name) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const dam = mk(LOOK.kid, 1.4, bys, 'Damon'), rex = mk(LOOK.rex, 1.6, bys, 'Rex');

  const DAY = { tint: 0.15, tintCol: '#2A3A7A', bloom: 0.25, bloomThreshold: 0.92, exposure: 1.0, sat: 1.18, contrast: 0.4 };
  const XRAY = { tint: 0.4, tintCol: '#1D2A6B', bloom: 0.4, bloomThreshold: 0.82, exposure: 1.0, aperture: 0, ink: 0.6 };
  const IN = { tint: 0.1, tintCol: '#2A3A7A', bloom: 0.2, bloomThreshold: 0.92, exposure: 0.98, sat: 1.12, contrast: 0.38 };

  // ── camera ──
  const shoot = (id, sc, from, to, at, at2, k, look = {}, details = [], ppl = []) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
    ppl.forEach((p) => p.face(cam));
    if (look.pre) look.pre(cam);
    E.render(sc, cam, { bloom: 0.3, aperture: 0.0008, maxblur: 0.006, ...look, focus: look.focus ?? cam.position.distanceTo(tgt), t: gt });
    qa(id, sc, cam, { details: typeof details === 'function' ? details() : details });
  };
  const dirOf = (yaw, pitch) => V3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const pose = (pts, yaw, pitch, fov, box, roll = 0) => fitCam({ pts, dir: dirOf(yaw, pitch), fov, box, roll });
  const orbit = (pts, [y0, y1], [p0, p1], fov, box0, box1 = box0, roll = 0) => { const a = pose(pts, y0, p0, fov, box0, roll), b = pose(pts, y1, p1, fov, box1, roll); return { from: a.pos, to: b.pos, at: a.at, at2: b.at }; };
  const shake = (t, t0, amp = 0.05) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  const person = (p, h, w = 0.34, y = 0) => [V3(p.x, y + 0.02, p.z), V3(p.x, y + h + 0.06, p.z), V3(p.x - w, y + h * 0.55, p.z), V3(p.x + w, y + h * 0.55, p.z)];
  const D = (name, pts, obj, o = {}) => ({ name, pts, obj, ...o });
  const hide = () => { dam.group.visible = rex.group.visible = false; SPR.emit(V3(0, -50, 0), V3(0, 1, 0), 0, { power: 0 }); FF.visible = false; STRAW.visible = false; };

  // ── backyard blocking ──
  const RP = V3(0.2, 0, 0.3), DP = V3(-1.15, 0, -0.55);
  const bot = (o = {}) => (g, x, y) => FZ.bottle2D(g, x, y, { s: 0.9, ...o });
  const HOLD = [40, -130];                        // bottle held in front of the chest
  const rexFace = () => FZ.toonPt(rex, 256, 182 + (rex.st?.bob || 0));
  const rexR = () => (138 / 1024) * rex.H;
  const capPt = () => { const h = rex.hands?.R || [286, 436]; return FZ.toonPt(rex, h[0], h[1] - 104); };
  const foamOn = (c, k, drip = 0) => { const f = rexFace(), toC = c.position.clone().sub(f).setY(0).normalize(); FF.place(f, toC, rexR() * 1.05, k, drip); };

  // ══ S01 · "Rex opened one soft drink," ══ frame 1: foam already blasting out of the bottle into Rex's face
  { const s0 = cut(0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1: sunny backyard, close and low on Rex: the cap has just popped and orange foam is BLASTING up out of his bottle into his face, his eyes huge; Damon behind him flinches back', draw(lt, d, t, blit) {
      gt = t; hide(); rex.group.visible = dam.group.visible = true; rex.at(RP.x, 0, RP.z); dam.at(DP.x, 0, DP.z);
      rex.set({ mood: 'shock', look: [0, -0.6], blink: 0, armL: [70, -40], armR: HOLD, holdR: bot({ cap: 0, foam: 1, bubbles: 1, t }), lean: -4, v: 'r1' + Math.round(t * 12) % 4 });
      dam.set({ mood: 'shock', look: [0.6, 0], blink: 0, armL: [100, -160], armR: [100, -160], lean: -6, v: 'd1' });
      const c = orbit([...person(RP, 1.6, 0.42), ...person(DP, 1.4, 0.3)], [-0.3, -0.24], [-0.1, -0.07], 50, [60, 880, 1020, 1890]);
      const k = mv(lt, d); shoot('S01', bys, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50, pre: (cm) => { const o = capPt(); const rt = new THREE.Vector3().crossVectors(V3(0, 1, 0), cm.position.clone().sub(o).setY(0).normalize()); SPR.emit(o, V3(0, 1, 0).addScaledVector(rt, 0.45), t, { power: 1, speed: 3.4, spread: 0.18, life: 0.5, grav: 5, size: 0.034 }); foamOn(cm, clamp((lt - 0.6) / 1.2) * 0.5); } }, [], [rex, dam]); blit();
    } });
    cue(0.05, 'sizzle', { dur: 1.9, gain: 0.5 }); cue(0.05, 'pop', { gain: 0.45 }); }

  // ══ S02 · "and it EXPLODED in his face." ══ on "EXPLODED" a huge burst, the camera kicks back
  { const s0 = cut(1), we = Wd('EXPLODED', 1);
    add({ id: 'S02', at: s0, trans: 'cut', note: 'wider: on "EXPLODED" a huge geyser of foam bursts up over Rex and rains down; the camera shakes; Damon cracks up', draw(lt, d, t, blit) {
      gt = t; hide(); rex.group.visible = dam.group.visible = true; rex.at(RP.x, 0, RP.z); dam.at(DP.x, 0, DP.z);
      const big = t > we - 0.05;
      rex.set({ mood: 'shock', look: [0, -0.8], blink: 0, armL: [70, -40], armR: HOLD, holdR: bot({ cap: 0, foam: 1, bubbles: 1, t }), lean: big ? -8 : -4, squash: big ? 0.04 : 0, v: 'r2' + big + Math.round(t * 12) % 4 });
      dam.set({ mood: big ? 'laugh' : 'shock', look: [0.6, 0], blink: 0, armL: [100, -160], armR: [100, -160], lean: -8, bob: big ? Math.round(Math.abs(Math.sin(t * 14)) * 8) : 0, v: 'd2' + big + Math.round(t * 14) % 4 });
      const c = orbit([...person(RP, 1.6, 0.45), V3(RP.x, 2.5, RP.z), ...person(DP, 1.4, 0.3)], [-0.12, -0.06], [-0.06, -0.03], 52, [60, 760, 1020, 1890]);
      const dk = V3(shake(t, we, 0.1), shake(t, we + 0.03, 0.06), 0);
      const k = mv(lt, d); shoot('S02', bys, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 52, pre: (cm) => { const o = capPt(); SPR.emit(o, V3(0, 1, 0.15), t, { power: big ? 1.6 : 1, speed: big ? 4.6 : 3, spread: big ? 0.38 : 0.3, life: big ? 0.9 : 0.55, grav: 6, size: big ? 0.05 : 0.04 }); foamOn(cm, big ? 1 : 0.6); } }, [], [rex, dam]); blit();
    } });
    cue(we, 'slam', { gain: 0.45 }); cue(we, 'sizzle', { dur: 1.6, gain: 0.6 }); }

  // ══ S03 · "What the f—!" ══ close on Rex, foam all over his face, dripping
  { const s0 = cut(2), wf = Wd('fuck', 2);
    add({ id: 'S03', at: s0, trans: 'cut', note: 'close on Rex, foam all over his face and dripping; he shouts "What the..." — the camera jolts on the bleep', draw(lt, d, t, blit) {
      gt = t; hide(); rex.group.visible = true; rex.at(RP.x, 0, RP.z);
      const tk = Math.round(Math.abs(Math.sin(t * 16)) * 3);
      rex.set({ mood: t > wf ? 'angry' : 'shock', look: [0, 0], blink: 0, talk: tk / 3, armL: [150, -20], armR: HOLD, holdR: bot({ cap: 0, foam: 0.5, bubbles: 0.6, t }), lean: 0, v: 'r3' + tk + (t > wf) });
      const c = orbit([...person(RP, 1.6, 0.5)], [0.1, 0.04], [-0.04, -0.02], 40, [60, 880, 1020, 1890]);
      const dk = V3(shake(t, wf + 0.2, 0.06), 0, 0);
      const k = mv(lt, d); shoot('S03', bys, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 40, pre: (cm) => foamOn(cm, 1, clamp(lt / 1.2)) }, [], [rex]); blit();
    } });
    cue(wf + 0.22, 'thud', { gain: 0.35 }); }

  // ══ S04 · "Here's the weird part:" ══ Damon holds up a fresh sealed bottle
  { const s0 = cut(3), ww = Wd('weird', 3);
    add({ id: 'S04', at: s0, note: 'Damon steps in, holding up a fresh sealed bottle, eyebrows up on "weird"', draw(lt, d, t, blit) {
      gt = t; hide(); dam.group.visible = true; const P = V3(-0.4, 0, 0.6); dam.at(P.x, 0, P.z);
      dam.set({ mood: t > ww ? 'sly' : 'happy', look: [0.2, -0.4], blink: blink(t, 0.4), armL: [20, 10], armR: [150, -30], holdR: bot({ cap: 1, bubbles: 0, s: 1.1 }), v: 'd4' + (t > ww) });
      const c = orbit([...person(P, 1.4, 0.4), V3(P.x + 0.4, 1.75, P.z)], [0.3, 0.2], [0.02, 0.0], 44, [110, 880, 970, 1890]);
      const k = mv(lt, d); shoot('S04', bys, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, [], [dam]); blit();
    } });
    cue(ww, 'pop', { gain: 0.3 }); }

  // ══ S05 · "a sealed bottle has almost no bubbles in it!" ══ macro on a sealed bottle on the garden table: perfectly still
  { const s0 = cut(4), wn = Wd('no', 4);
    add({ id: 'S05', at: s0, note: 'macro on a sealed bottle on the garden table, sun glinting: the orange drink is perfectly still, not a bubble, as the camera circles it', draw(lt, d, t, blit) {
      gt = t; hide(); TBot.set({ cap: 1, bubbles: 0, t });
      const c = orbit(TBot.pts(), [-0.5, -0.1], [-0.02, 0.03], 38, [220, 910, 860, 1780]);
      const k = mv(lt, d); shoot('S05', bys, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 38, aperture: 0.002, maxblur: 0.01 }, () => [D('bottle', TBot.pts(), TBot)]); blit();
    } });
    cue(wn, 'tock', { gain: 0.3 }); }

  // ══ S06 · "So where was all that fizz hiding?" ══ push into the x-ray bottle; on "hiding" the gas flashes up, then hides
  const S06 = orbit(XB.pts(), [0.25, 0.1], [0.04, 0.02], 46, [160, 880, 920, 1820]);
  { const s0 = cut(5), wh = Wd('hiding', 5);
    add({ id: 'S06', at: s0, trans: 'push', note: 'x-ray: a giant see-through bottle on the navy grid, only orange liquid inside; on "hiding" the hidden gas molecules flicker into view for a beat', draw(lt, d, t, blit) {
      gt = t; const fl = clamp((t - wh + 0.1) / 0.2) * (1 - clamp((t - wh - 0.7) / 0.4)); XB.set({ show: 0.15 + 0.85 * fl, inject: 1, capOn: 1, t });
      const k = mv(lt, d); shoot('S06', bs, S06.from, S06.to, S06.at, S06.at2, k, { ...XRAY, fov: 46 }, () => [D('bottle', XB.pts(), XB)]); blit();
    } });
    cue(wh, 'whoosh', { gain: 0.25 }); }

  // ══ S07 · "\"Easy,\" says Rex. \"They just blow bubbles in.\"" ══ Rex, still foamy, blows through a straw into his bottle
  { const s0 = cut(6), wb = Wd('blow', 6);
    add({ id: 'S07', at: s0, trans: 'cut', note: 'backyard: Rex, still dripping foam, smugly sticks a straw in his bottle and on "blow" puffs bubbles into it', draw(lt, d, t, blit) {
      gt = t; hide(); rex.group.visible = true; rex.at(RP.x, 0, RP.z);
      const blowing = t > wb - 0.05, tk = blowing ? 0 : Math.round(Math.abs(Math.sin(t * 15)) * 3);
      rex.set({ mood: 'smug', look: [0, 0.3], blink: blink(t, 0.7), talk: tk / 3, armL: [20, 10], armR: HOLD, holdR: bot({ cap: 0, bubbles: blowing ? 1 : 0.1, t, s: 1.15 }), squash: blowing ? -0.03 : 0, v: 'r7' + tk + blowing + (blowing ? Math.round(t * 12) % 4 : '') });
      const c = orbit([...person(RP, 1.6, 0.42)], [-0.15, -0.05], [-0.02, 0.0], 40, [110, 880, 970, 1890]);
      const k = mv(lt, d); shoot('S07', bys, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 40, pre: (cm) => { foamOn(cm, 0.55, 0.6); const a = capPt(), m = FZ.toonPt(rex, 262, 252), toC = cm.position.clone().sub(m).normalize(); strawTo(a.clone().addScaledVector(toC, 0.03).add(V3(0, -0.05, 0)), m.clone().addScaledVector(toC, 0.09)); } }, [], [rex]); blit();
    } });
    cue(wb, 'sizzle', { dur: 1.2, gain: 0.3 }); }

  // ══ S08 · "\"NOT EVEN CLOSE!\"" ══ Damon shouts it straight down the lens
  { const s0 = cut(7), wn = Wd('NOT', 7);
    add({ id: 'S08', at: s0, trans: 'cut', note: 'Damon bursts into frame and SHOUTS "NOT EVEN CLOSE!" at the camera, arms flung up, the camera punches in and shakes', draw(lt, d, t, blit) {
      gt = t; hide(); dam.group.visible = true; const P = V3(-0.3, 0, 0.8); dam.at(P.x, 0, P.z);
      const tk = Math.round(Math.abs(Math.sin(t * 13)) * 3), ln = Math.round(Math.sin(t * 20) * 2);
      dam.set({ mood: 'angry', look: [0, 0], blink: 0, talk: 0.5 + tk / 6, armL: [150, -10], armR: [150, -10], lean: ln, v: 'd8' + tk + ln });
      const c = orbit([...person(P, 1.4, 0.55)], [0.05, 0.0], [-0.06, -0.03], 46, [140, 930, 940, 1840], [40, 760, 1040, 1880]);
      const dk = V3(shake(t, wn, 0.06) + Math.sin(t * 60) * 0.006, 0, 0);
      const k = eio(clamp(lt / 0.35)); shoot('S08', bys, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 46 }, [], [dam]); blit();
    } });
    cue(wn, 'slam', { gain: 0.4 }); }

  // ══ S09 · "At the factory, they chill the drink," ══ bottles glide into a frosty chiller tunnel
  { const s0 = cut(8), wc = Wd('chill', 8);
    add({ id: 'S09', at: s0, trans: 'whip', note: 'a bright drinks factory: uncapped orange bottles glide along a conveyor into a frosty blue CHILL tunnel and come out frosted; on "chill" a puff of cold mist', draw(lt, d, t, blit) {
      gt = t; F.set({ t: t - s0 + 3, gauge: 0.15, stamp: 0, mistOn: 1 + clamp((t - wc) / 0.3) * (1 - clamp((t - wc - 0.6) / 0.6)) });
      const pts = [V3(-7.5, 0.4, 0.5), V3(-4.3, 0.4, 0.5), V3(-7.5, 2.6, 0), V3(-4.3, 2.6, 0)];
      const c = orbit(pts, [0.45, 0.3], [0.08, 0.05], 50, [60, 900, 1020, 1800]);
      const k = mv(lt, d); shoot('S09', fs, c.from, c.to, c.at, c.at2, k, { ...IN, fov: 50 }, () => [D('chiller', pts, F.CH)]); blit();
    } });
    cue(s0 + 0.1, 'chug', { dur: 2.0, gain: 0.2 }); cue(wc, 'whoosh', { gain: 0.3 }); }

  // ══ S10 · "then blast carbon dioxide in under huge pressure," ══ the filler head blasts CO2; the gauge swings into the red
  { const s0 = cut(9), wb = Wd('blast', 9), wh = Wd('huge', 9);
    add({ id: 'S10', at: s0, note: 'the carbonator: a big steel tank with a PRESSURE gauge, a CO2 cylinder piped to a filler head over the belt; on "blast" gas hisses into a bottle and on "huge" the gauge needle swings into the red', draw(lt, d, t, blit) {
      gt = t; F.set({ t: 6.11, gauge: 0.15 + 0.8 * eio(clamp((t - wh + 0.15) / 0.5)), stamp: 0, mistOn: 0.5 });
      const pts = [V3(-1.8, 0.7, 0.3), V3(1.7, 0.7, 0.3), V3(-1.8, 3.0, -0.8), V3(1.7, 3.0, -0.8)];
      const c = orbit(pts, [0.12, 0.02], [0.05, 0.08], 48, [70, 880, 1010, 1820]);
      const dk = V3(t > wh ? Math.sin(t * 70) * 0.008 : 0, 0, 0);
      const k = mv(lt, d); shoot('S10', fs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...IN, fov: 48 }, () => [D('gauge', [V3(-1.3, 1.35, -0.88), V3(-0.5, 2.15, -0.88)], F.gauge)]); blit();
    } });
    cue(wb, 'sizzle', { dur: 1.8, gain: 0.45 }); cue(wh, 'zip', { gain: 0.3 }); }

  // ══ S11 · "so it dissolves right in," ══ x-ray: CO2 molecules shoot down the nozzle and spread through the drink
  const S11 = orbit(XB.pts(), [-0.15, 0.05], [0.06, 0.03], 46, [170, 880, 910, 1830]);
  { const s0 = cut(10), wl = Wd('like', 10), wd = Wd('dissolves', 10);
    add({ id: 'S11', at: s0, trans: 'push', note: 'x-ray bottle: glowing CO2 molecules (white carbon, red oxygens) stream down a nozzle and on "dissolves" spread out and mix right into the orange drink', draw(lt, d, t, blit) {
      gt = t; XB.set({ show: 1, inject: clamp((t - s0 + 0.2) / (wl - s0 - 0.1)), nozzle: 1, capOn: 0, t });
      const k = mv(lt, d); shoot('S11', bs, S11.from, S11.to, S11.at, S11.at2, k, { ...XRAY, fov: 46 }, () => [D('bottle', XB.pts(), XB)]); blit();
    } });
    cue(wd, 'sizzle', { dur: 1.0, gain: 0.3 }); }

  // ══ S12 · "like sugar in tea!" ══ a sugar cube plops into a mug of tea and melts away
  { const s0 = Wd('like', 10) - 0.06, ws = Wd('sugar', 10), wt = Wd('tea', 10);
    add({ id: 'S12', at: s0, trans: 'cut', note: 'sunny kitchen table: a sugar cube drops into a blue mug of tea on "sugar" and swirls away to nothing by "tea"', draw(lt, d, t, blit) {
      gt = t; hide(); MUG.set({ drop: clamp((t - ws + 0.25) / 0.3), melt: clamp((t - ws - 0.1) / (wt - ws + 0.3)), t });
      const c = orbit(MUG.pts(), [0.2, 0.1], [0.45, 0.55], 44, [180, 900, 900, 1760]);
      const k = mv(lt, d); shoot('S12', ks, c.from, c.to, c.at, c.at2, k, { ...IN, fov: 44 }, () => [D('mug', MUG.pts(), MUG)]); blit();
    } });
    cue(Wd('sugar', 10) + 0.05, 'plop', { gain: 0.4 }); }

  // ══ S13 · "Cap on fast," ══ the capper slams a cap on
  { const s0 = cut(11), wc = Wd('Cap', 11);
    add({ id: 'S13', at: s0, trans: 'cut', note: 'factory: the red capper slams down on a bottle on "Cap" and lifts away', draw(lt, d, t, blit) {
      gt = t; const st = clamp(1 - Math.abs(t - wc - 0.05) / 0.18); F.set({ t: 14.44 + (t - wc - 0.05) * 0.1, gauge: 0.9, stamp: st, stamped: t > wc + 0.05, mistOn: 0.3 });
      const pts = [V3(4.3, FZ.BELT, 0.3), V3(5.7, FZ.BELT, 0.3), V3(4.3, 3.0, -0.3), V3(5.7, 3.0, -0.3)];
      const c = orbit(pts, [-0.3, -0.2], [0.04, 0.06], 46, [130, 900, 950, 1800]);
      const dk = V3(0, shake(t, wc + 0.05, 0.03), 0);
      const k = mv(lt, d); shoot('S13', fs, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...IN, fov: 46 }, () => [D('capper', [V3(4.75, 1.7, 0), V3(5.25, 3.0, -0.3)], F.CP)]); blit();
    } });
    cue(Wd('Cap', 11) + 0.05, 'thud', { gain: 0.4 }); }

  // ══ S14 · "and the gas stays trapped, totally invisible." ══ x-ray: capped, pressure arrows press down, the gas fades from view
  const S14 = orbit(XB.pts(), [0.2, 0.05], [0.04, 0.02], 46, [170, 880, 910, 1830]);
  { const s0 = Wd('and', 11) - 0.06, wtr = Wd('trapped', 11), wi = Wd('invisible', 11);
    add({ id: 'S14', at: s0, trans: 'push', note: 'x-ray: the cap is on; yellow pressure arrows press down on the drink on "trapped"; on "invisible" the molecules fade out of sight', draw(lt, d, t, blit) {
      gt = t; XB.set({ show: 1 - 0.9 * clamp((t - wi + 0.1) / 0.4), inject: 1, capOn: 1, arrows: clamp((t - wtr + 0.1) / 0.3), t });
      const k = mv(lt, d); shoot('S14', bs, S14.from, S14.to, S14.at, S14.at2, k, { ...XRAY, fov: 46 }, () => [D('bottle', XB.pts(), XB)]); blit();
    } });
    cue(wtr, 'thud', { gain: 0.3 }); }

  // ══ S15 · "Crack it open, the pressure drops," ══ x-ray: the cap twists off, the arrows vanish
  const S15 = orbit(XB.pts(), [-0.1, 0.0], [0.03, 0.02], 46, [170, 880, 910, 1830]);
  { const s0 = cut(12), wc = Wd('Crack', 12), wd = Wd('drops', 12);
    add({ id: 'S15', at: s0, note: 'x-ray: on "Crack" the cap spins up and off; on "drops" the pressure arrows shrink away and the molecules start to jitter', draw(lt, d, t, blit) {
      gt = t; XB.set({ show: 0.6 + 0.4 * clamp((t - wd) / 0.3), inject: 1, capOn: 1, capOff: eio(clamp((t - wc) / 0.5)), arrows: 1 - clamp((t - wd + 0.1) / 0.3), t: t * (t > wd ? 3 : 1) });
      const k = mv(lt, d); shoot('S15', bs, S15.from, S15.to, S15.at, S15.at2, k, { ...XRAY, fov: 46 }, () => [D('bottle', XB.pts(), XB)]); blit();
    } });
    cue(wc, 'pop', { gain: 0.45 }); cue(wc + 0.05, 'sizzle', { dur: 0.6, gain: 0.3 }); cue(wd, 'slide', { dur: 0.5, gain: 0.2 }); }

  // ══ S16 · "and BOOM, the gas turns back into bubbles." ══ x-ray: molecules pop into bubbles that race up
  const S16 = orbit(XB.pts(), [0.15, 0.25], [0.02, 0.04], 46, [170, 880, 910, 1830]);
  { const s0 = cut(13), wb = Wd('BOOM', 13);
    add({ id: 'S16', at: s0, note: 'x-ray: on "BOOM" every molecule pops into a bubble and the bubbles race up and out of the open bottle; the camera shakes', draw(lt, d, t, blit) {
      gt = t; const bm = clamp((t - wb + 0.05) / 0.9); XB.set({ show: 1, inject: 1, capOn: 0, boom: bm, bt: Math.max(0, t - wb) * 1.6, t: t * 3 });
      const dk = V3(shake(t, wb, 0.12), 0, 0);
      const k = mv(lt, d); shoot('S16', bs, S16.from.clone().add(dk), S16.to.clone().add(dk), S16.at, S16.at2, k, { ...XRAY, fov: 46 }, () => [D('bottle', XB.pts(), XB)]); blit();
    } });
    cue(wb, 'slam', { gain: 0.4 }); cue(wb, 'sizzle', { dur: 2.4, gain: 0.3 }); }

  // ══ S17 · "Shake it first?" ══ Damon shakes a bottle like crazy, grinning
  { const s0 = cut(14), ws = Wd('Shake', 14);
    add({ id: 'S17', at: s0, trans: 'cut', note: 'backyard: Damon grins and shakes a sealed bottle like crazy, the drink inside churning with bubbles', draw(lt, d, t, blit) {
      gt = t; hide(); dam.group.visible = true; const P = V3(-0.4, 0, 0.6); dam.at(P.x, 0, P.z);
      const sh = t > ws - 0.1 ? Math.round(Math.sin(t * 30) * 2) : 0;
      dam.set({ mood: 'sly', look: [0.4, -0.3], blink: blink(t), armL: [20, 10], armR: [120 + sh * 12, -40 - sh * 10], holdR: bot({ cap: 1, bubbles: t > ws ? 1 : 0.2, t: t * 2, s: 1.0, tilt: sh * 0.15 }), bob: Math.abs(sh) * 4, v: 'd17' + sh + Math.round(t * 10) % 3 });
      const c = orbit([...person(P, 1.4, 0.4), V3(P.x + 0.4, 1.75, P.z)], [-0.2, -0.3], [0.02, 0.0], 44, [110, 880, 970, 1890]);
      const k = mv(lt, d); shoot('S17', bys, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, [], [dam]); blit();
    } });
    cue(ws, 'zip', { gain: 0.3 }); cue(ws + 0.1, 'sizzle', { dur: 0.9, gain: 0.3 }); }

  // ══ S18 · "Now the gas has tiny bubbles to grow on," ══ x-ray: tiny seed bubbles appear; the gas rushes into them
  const S18 = orbit(XB.pts(), [0.1, -0.05], [0.04, 0.02], 46, [170, 880, 910, 1830]);
  { const s0 = cut(15), wt = Wd('tiny', 15), wg = Wd('grow', 15);
    add({ id: 'S18', at: s0, trans: 'push', note: 'x-ray: on "tiny" a sprinkle of tiny bubbles appears all through the drink; on "grow" the gas molecules rush into them and they swell', draw(lt, d, t, blit) {
      gt = t; XB.set({ show: 1, inject: 1, capOn: 1, seeds: clamp((t - wt + 0.1) / 0.3), grow: clamp((t - wg + 0.1) / 0.9), t: t * 2 });
      const k = mv(lt, d); shoot('S18', bs, S18.from, S18.to, S18.at, S18.at2, k, { ...XRAY, fov: 46 }, () => [D('bottle', XB.pts(), XB)]); blit();
    } });
    cue(wt, 'pop', { gain: 0.3 }); cue(wg, 'sizzle', { dur: 1.2, gain: 0.3 }); }

  // ══ S19 · "so it all bursts out at once!" ══ the bottle on the garden table erupts in a huge foam geyser
  { const s0 = cut(16), wb = Wd('bursts', 16);
    add({ id: 'S19', at: s0, trans: 'cut', note: 'backyard: the shaken bottle on the garden table; its cap shoots off on "bursts" and a huge foam geyser blasts up into the sky as the camera tilts up', draw(lt, d, t, blit) {
      gt = t; hide(); const on = t > wb - 0.05; TBot.set({ cap: on ? 0 : 1, bubbles: on ? 1 : 0.6, t: t * 2 });
      const top = TBot.topPt(), pts = [...TBot.pts(), top.clone().add(V3(0, 1.5, 0)), top.clone().add(V3(-0.35, 0.9, 0)), top.clone().add(V3(0.35, 0.9, 0))];
      const c0 = pose(TBot.pts(), 0.2, 0.0, 48, [260, 900, 820, 1800]), c1 = pose(pts, 0.12, -0.12, 48, [180, 760, 900, 1820]), c = { from: c0.pos, to: c1.pos, at: c0.at, at2: c1.at };
      const dk = V3(shake(t, wb, 0.05), 0, 0);
      const k = eio(clamp((t - wb + 0.1) / 0.6)); shoot('S19', bys, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 48, pre: () => SPR.emit(top, V3(0, 1, 0), t, { power: on ? 1.5 : 0, speed: 5.2, spread: 0.16, life: 0.65, grav: 7, size: 0.045, floor: TB.TOP }) }, () => [D('bottle', TBot.pts(), TBot)]); blit();
    } });
    cue(wb, 'pop', { gain: 0.45 }); cue(wb, 'sizzle', { dur: 1.6, gain: 0.55 }); }

  // ══ S20 · "So now Rex opens every bottle slowly..." ══ Rex, nervously, a tiny twist at a time
  { const s0 = cut(17), wsl = Wd('slowly', 17);
    add({ id: 'S20', at: s0, trans: 'cut', note: 'backyard: Rex, a little foam still on his beanie, holds a new bottle out and inches the cap round, squinting, sweating', draw(lt, d, t, blit) {
      gt = t; hide(); rex.group.visible = true; rex.at(RP.x, 0, RP.z);
      const tw = Math.round(((t - s0) * 3) % 2);
      rex.set({ mood: 'worried', look: [0.5, 0.2], blink: t > wsl ? 1 : blink(t), sweat: 1, armL: [70, -60 + tw * 8], armR: [80, -40], holdR: bot({ cap: 1, bubbles: 0.15, t }), lean: -6, v: 'r20' + tw + (t > wsl) });
      const c = orbit([...person(RP, 1.6, 0.45)], [0.15, 0.25], [0.0, 0.02], 42, [110, 880, 970, 1890]);
      const k = mv(lt, d); shoot('S20', bys, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 42, pre: (cm) => foamOn(cm, 0.25, 0) }, [], [rex]); blit();
    } });
    cue(cut(17) + 0.4, 'tock', { gain: 0.2 }); cue(cut(17) + 1.1, 'tock', { gain: 0.2 }); cue(cut(17) + 1.8, 'tock', { gain: 0.2 }); }

  // ══ S21 · "but Damon already shook this one." ══ Damon behind him, grinning; the cap starts to hiss — hard cut
  { const s0 = cut(18), wd = Wd('Damon', 18), wsh = Wd('shook', 18), wo = Wd('one', 18);
    add({ id: 'S21', at: s0, trans: 'cut', note: 'wider: Damon pops up behind Rex with a huge sly grin and a thumbs-up to us; on "shook" the cap starts to hiss and foam creeps out; hard cut on "one" just as it blows (loops to frame 1)', draw(lt, d, t, blit) {
      gt = t; hide(); rex.group.visible = dam.group.visible = true; rex.at(RP.x, 0, RP.z); const P = V3(-0.75, 0, -0.25); dam.at(P.x, 0, P.z);
      const hiss = clamp((t - wsh) / (wo - wsh + 0.2));
      rex.set({ mood: hiss > 0.5 ? 'shock' : 'worried', look: [0.4, 0.2], blink: 0, sweat: 1, armL: [70, -55], armR: [80, -40], holdR: bot({ cap: 1 - hiss * 0.3, foam: hiss, bubbles: 0.3 + hiss * 0.7, t: t * 2 }), lean: -6, v: 'r21' + Math.round(hiss * 8) });
      dam.set({ mood: t > wd ? 'sly' : 'happy', look: [-0.8, 0], blink: blink(t, 1), armL: [20, 10], armR: [150, -40], bob: t > wd ? 6 : 0, v: 'd21' + (t > wd) });
      const c = orbit([...person(RP, 1.6, 0.45), ...person(P, 1.4, 0.35)], [0.25, 0.32], [0.0, -0.02], 48, [120, 930, 960, 1840]);
      const k = mv(lt, d); shoot('S21', bys, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 48, pre: (cm) => foamOn(cm, 0.25, 0) }, [], [rex, dam]); blit();
    } });
    cue(Wd('shook', 18), 'sizzle', { dur: 1.2, gain: 0.35 }); cue(Wd('one', 18) + 0.1, 'pop', { gain: 0.4 }); }

  window.CAMS = {};
  return { shots: S, cues: CUES };
}
