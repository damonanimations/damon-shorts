// HOW DO AUTOMATIC DOORS KNOW YOU'RE COMING? — shot list (Tall Tale 3D, Akira's ElevenLabs voice).
// Frame 1: Rex standing RIGHT in front of a supermarket's sliding doors, and they won't open. Damon walks up: whoosh.
// Rex: "It's broken. Obviously." WRONG! The box above the door fires radar waves; moving changes the echo -> open;
// standing still -> same echo -> Rex doesn't exist. An infrared curtain stops the door closing on you. Funny part: the
// sliding door was invented because Texas wind made normal doors too hard to open. Payoff: Rex dances his way in.
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as DR from './core/doors.js';
import { bubbleSign } from './core/texts.js';
import { Toon } from './core/toon.js';
import { qa, fitCam, markToon } from './core/qa.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * eio(u); };
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  rex: { body: '#E07A2E', hat: 'beanie', hatCol: '#2E8B57', pattern: 'plain', extra: ['glasses'] },
  old: { body: '#7A5A3A', hat: 'bowler', hatCol: '#3A2A1E', pattern: 'plain', extra: ['mustache'] },
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'dissolve', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  const SH = DR.shopfront(E), ss = SH.scene;
  const bCome = bubbleSign("SOMEONE'S COMING!", { from: 'DOOR', w: 2.0 }); ss.add(bCome);
  const bNobody = bubbleSign('...nobody here.', { from: 'DOOR', w: 1.5 }); ss.add(bNobody);
  const TW = DR.town(E), ts = TW.scene;
  const mk = (look, h, sc, name) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const rex = mk(LOOK.rex, 1.6, ss, 'Rex'), dam = mk(LOOK.kid, 1.4, ss, 'Damon'), old = mk(LOOK.old, 1.7, ts, 'Shopkeeper');

  const DAY = { tint: 0.1, tintCol: '#2A3A7A', bloom: 0.22, bloomThreshold: 0.92, exposure: 0.95, sat: 1.18, contrast: 0.45 };
  const SEPIA = { tint: 0.35, tintCol: '#8A5A2A', bloom: 0.2, bloomThreshold: 0.92, exposure: 1.0, sat: 0.7, contrast: 0.4 };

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
  const DOORPTS = [V3(-1.6, 0, 0), V3(1.6, 0, 0), V3(-1.6, 2.9, 0), V3(1.6, 2.9, 0)];
  const RP = V3(0.15, 0, 0.75);
  const reset = () => { rex.group.visible = dam.group.visible = false; rex.mat.opacity = 1; SH.open(0); SH.led('#FF3040'); SH.waves(0, 0); SH.echo(RP, 0, 0); SH.curtain(0); bCome.visible = bNobody.visible = false; };
  const stiff = (o = {}) => ({ mood: 'worried', look: [0, 0.5], blink: 0, armL: [8, 0], armR: [8, 0], ...o });
  const walkV = (t) => Math.round((t * 8) % 6.28 * 3);

  // ══ S01 · "This door can't see Rex..." ══ frame 1
  { const s0 = cut(0);
    add({ id: 'S01', at: s0, trans: 'cut', note: 'frame 1: bright supermarket entrance; Rex stands frozen RIGHT in front of the glass sliding doors and they stay shut; the red light on the sensor box glows above him', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; rex.at(RP.x, 0, RP.z); rex.set(stiff({ look: [0.1, 0.6], v: 'r1' }));
      const pts = [...person(RP, 1.6, 0.42), V3(0, 2.75, 0.25)];
      const c = orbit(pts, [0.3, 0.26], [0.02, 0.0], 40, [150, 880, 930, 1890]);
      const k = mv(lt, d); shoot('S01', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, [], [rex]); blit();
    } });
    cue(0.05, 'tock', { gain: 0.25 }); }

  // ══ S02 · "and he's standing RIGHT in front of it." ══
  { const s0 = cut(1), wr = Wd('RIGHT', 1);
    add({ id: 'S02', at: s0, trans: 'cut', note: 'low angle up at Rex in front of the shut doors, glaring up at the little sensor box; he waves... nothing', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; rex.at(RP.x, 0, RP.z); const wv = t > wr ? Math.round(Math.sin(t * 14)) : 0;
      rex.set(stiff({ mood: 'angry', look: [-0.2, 1], armR: t > wr ? [150 + wv * 15, -20] : [8, 0], v: 'r2' + wv + (t > wr) }));
      const pts = [...person(RP, 1.6, 0.4), V3(0, 2.9, 0.2), V3(-1, 2.9, 0), V3(1, 2.9, 0)];
      const c = orbit(pts, [0.15, 0.1], [-0.25, -0.3], 46, [110, 900, 970, 1880]);
      const k = mv(lt, d); shoot('S02', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, [], [rex]); blit();
    } });
    cue(wr, 'pop', { gain: 0.25 }); }

  // ══ S03 · "Then Damon walks up, and it flies open." ══
  { const s0 = cut(2), wf = Wd('flies', 2);
    add({ id: 'S03', at: s0, trans: 'cut', note: 'Damon strolls up beside Rex, and on "flies" the doors whoosh wide open for him; Rex\'s jaw drops', draw(lt, d, t, blit) {
      gt = t; reset(); const u = eio(clamp((t - s0) / (wf - s0))); const DP = V3(1.7 - u * 1.0, 0, 2.0 - u * 0.8);
      rex.group.visible = dam.group.visible = true; rex.at(RP.x - 0.3, 0, RP.z); dam.at(DP.x, 0, DP.z);
      SH.open(eio(clamp((t - wf + 0.15) / 0.35))); SH.led(t > wf - 0.2 ? '#3DFF6A' : '#FF3040');
      rex.set(stiff({ mood: t > wf ? 'shock' : 'worried', look: [0.8, 0], v: 'r3' + (t > wf) }));
      const walking = u < 1;
      dam.set({ mood: 'happy', look: [-0.3, 0], blink: blink(t), legs: walking ? 'walk' : 'stand', phase: t * 8, armL: [10, 0], armR: [10, 0], v: 'd3' + (walking ? walkV(t) : 'x') });
      const pts = [...person(V3(RP.x - 0.3, 0, RP.z), 1.6, 0.4), ...person(V3(0.7, 0, 1.2), 1.4), ...person(V3(1.7, 0, 2.0), 1.4), V3(0, 2.8, 0.2)];
      const c = orbit(pts, [0.2, 0.15], [0.03, 0.02], 46, [60, 900, 1020, 1880]);
      const k = mv(lt, d); shoot('S03', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, [], [rex, dam]); blit();
    } });
    cue(wf, 'whoosh', { gain: 0.4 }); }

  // ══ S04 · "Rex is fuming: \"It's broken. Obviously.\"" ══
  { const s0 = cut(3), wb = Wd('broken', 3);
    add({ id: 'S04', at: s0, trans: 'cut', note: 'Rex, fuming, arms folded in front of the shut doors: "It\'s broken. Obviously."', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; rex.at(RP.x, 0, RP.z); const tk = t > wb - 0.4 ? Math.round(Math.abs(Math.sin(t * 15)) * 3) : 0;
      rex.set({ mood: 'smug', look: [0.3, 0], blink: blink(t, 0.4), talk: tk / 3, armL: [40, -150], armR: [40, -150], v: 'r4' + tk });
      const c = orbit([...person(RP, 1.6, 0.45), V3(0, 2.9, 0.2)], [-0.2, -0.12], [0.0, -0.02], 44, [120, 900, 960, 1880]);
      const k = mv(lt, d); shoot('S04', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, [], [rex]); blit();
    } }); }

  // ══ S05 · "WRONG!" ══
  { const s0 = cut(4), ww = Wd('WRONG', 4);
    add({ id: 'S05', at: s0, trans: 'cut', note: 'Damon yells "WRONG!" into the lens; the camera slams in', draw(lt, d, t, blit) {
      gt = t; reset(); const P = V3(0.6, 0, 1.8); dam.group.visible = true; dam.at(P.x, 0, P.z);
      dam.set({ mood: 'angry', look: [0, 0], blink: 0, talk: 1, armL: [150, -10], armR: [150, -10], v: 'd5' });
      const c = orbit([...person(P, 1.4, 0.55)], [0.05, 0.0], [-0.05, -0.03], 46, [140, 900, 940, 1880], [40, 820, 1040, 1890]);
      const dk = V3(shake(t, ww, 0.08), shake(t, ww + 0.03, 0.05), 0);
      const k = eio(clamp(lt / 0.3)); shoot('S05', ss, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...DAY, fov: 46 }, [], [dam]); blit();
    } });
    cue(ww, 'slam', { gain: 0.5 }); }

  // ══ S06 · "See that little box above the door?" ══
  { const s0 = cut(5), wbx = Wd('box', 5);
    add({ id: 'S06', at: s0, trans: 'cut', note: 'close-up on the little black sensor box above the doors, its red light blinking; on "box" a glowing ring pings around it', draw(lt, d, t, blit) {
      gt = t; reset(); SH.led(Math.round(t * 3) % 2 ? '#FF3040' : '#7A1018'); SH.echo(SH.SENSOR.clone().add(V3(0, 0, 0.5)), t > wbx ? (t - wbx) * 0.6 : 0, t > wbx ? 1 : 0);
      const pts = [V3(-0.5, 2.3, 0.3), V3(0.5, 2.3, 0.3), V3(-0.5, 3.0, 0.3), V3(0.5, 3.0, 0.3)];
      const c = orbit(pts, [0.1, -0.05], [-0.25, -0.2], 40, [140, 900, 940, 1700]);
      const k = mv(lt, d); shoot('S06', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 40 }, []); blit();
    } });
    cue(wbx, 'pop', { gain: 0.3 }); }

  // ══ S07 · "It's firing invisible radar waves at you, like a bat's echo." ══
  { const s0 = cut(6), wr = Wd('radar', 6);
    add({ id: 'S07', at: s0, trans: 'cut', note: 'side-on view of the entrance: glowing radar waves pulse down and out from the sensor box across the pavement in front of the doors', draw(lt, d, t, blit) {
      gt = t; reset(); SH.waves(t, pop(t, wr - 0.3, 0.4));
      const pts = [V3(-1.2, 0, 0), V3(1.2, 0, 3.4), V3(0, 3.0, 0), V3(0, 0, 3.6)];
      const c = orbit(pts, [0.75, 0.65], [0.1, 0.08], 50, [60, 900, 1020, 1840]);
      const k = mv(lt, d); shoot('S07', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, []); blit();
    } });
    cue(wr, 'whoosh', { gain: 0.25 }); }

  // ══ S08 · "When you move, the echo changes," ══
  { const s0 = cut(7), wc = Wd('changes', 7);
    add({ id: 'S08', at: s0, trans: 'cut', note: 'Damon walks toward the door through the waves; yellow echo rings bounce off him back to the sensor, and on "changes" its light flips green', draw(lt, d, t, blit) {
      gt = t; reset(); SH.waves(t, 1); const u = clamp((t - s0) / 2.6); const P = V3(0.9 - u * 0.5, 0, 3.6 - u * 1.6);
      dam.group.visible = true; dam.at(P.x, 0, P.z); dam.set({ mood: 'happy', look: [0, 0.4], blink: blink(t), legs: 'walk', phase: t * 8, armL: [10, 0], armR: [10, 0], v: 'd8' + walkV(t) });
      SH.echo(P.clone().setY(1.2), t, pop(t, s0 + 0.3, 0.3)); SH.led(t > wc ? '#3DFF6A' : '#FF3040');
      const pts = [...person(V3(0.9, 0, 3.6), 1.4), ...person(V3(0.4, 0, 2.0), 1.4), V3(0, 2.9, 0.2), V3(-1.2, 0, 0)];
      const c = orbit(pts, [0.8, 0.7], [0.08, 0.06], 50, [60, 900, 1020, 1880]);
      const k = mv(lt, d); shoot('S08', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, [], [dam]); blit();
    } });
    cue(wc, 'pop', { gain: 0.3 }); }

  // ══ S09 · "and the door goes: someone's coming!" ══
  { const s0 = cut(8), ws = Wd("someone's", 8);
    add({ id: 'S09', at: s0, trans: 'cut', note: 'the doors slide open and a speech bubble pops from the sensor: "SOMEONE\'S COMING!"; Damon strolls in', draw(lt, d, t, blit) {
      gt = t; reset(); SH.led('#3DFF6A'); SH.open(eio(clamp((t - s0) / 0.5))); const P = V3(0.4, 0, 2.0 - clamp((t - s0) / 2) * 0.8);
      dam.group.visible = true; dam.at(P.x, 0, P.z); dam.set({ mood: 'happy', look: [0, 0], blink: blink(t), legs: 'walk', phase: t * 8, armL: [10, 0], armR: [10, 0], v: 'd9' + walkV(t) });
      const pts = [...person(V3(0.4, 0, 2.0), 1.4), ...DOORPTS];
      const c = orbit(pts, [0.15, 0.05], [0.0, 0.0], 48, [100, 1000, 980, 1880]);
      const k = mv(lt, d); shoot('S09', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 48, pre: (cm) => { bCome.position.set(0.9, 2.9, 0.9); bCome.show(pop(t, ws - 0.1, 0.25)); bCome.face(cm); } }, [], [dam]); blit();
    } });
    cue(ws - 0.1, 'pop', { gain: 0.35 }); }

  // ══ S10 · "But stand perfectly still..." ══
  { const s0 = cut(9);
    add({ id: 'S10', at: s0, trans: 'cut', note: 'Rex stands rock-still like a statue in front of the shut doors while the radar waves wash over him', draw(lt, d, t, blit) {
      gt = t; reset(); SH.waves(t, 1); const P = V3(RP.x, 0, RP.z + 0.4); rex.group.visible = true; rex.at(P.x, 0, P.z); rex.set(stiff({ mood: 'worried', look: [0, 0.2], v: 'r10' }));
      const pts = [...person(P, 1.6, 0.4), V3(0, 2.9, 0.2), V3(-1.4, 0, 0), V3(1.4, 0, 0)];
      const c = orbit(pts, [0.55, 0.45], [0.05, 0.03], 48, [90, 900, 990, 1880]);
      const k = mv(lt, d); shoot('S10', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 48 }, [], [rex]); blit();
    } }); }

  // ══ S11 · "and the echo stays exactly the same." ══
  { const s0 = cut(10), ws = Wd('same', 10);
    add({ id: 'S11', at: s0, trans: 'cut', note: 'echo rings bounce off still Rex back to the sensor, all identical; the light stays red', draw(lt, d, t, blit) {
      gt = t; reset(); SH.waves(t, 1); const P = V3(RP.x, 0, RP.z + 0.4); rex.group.visible = true; rex.at(P.x, 0, P.z); rex.set(stiff({ mood: 'worried', look: [0, 0.6], v: 'r11' }));
      SH.echo(P.clone().setY(1.3), t, 1);
      const pts = [...person(P, 1.6, 0.4), V3(0, 2.9, 0.2), V3(-1.4, 0, 0)];
      const c = orbit(pts, [0.85, 0.8], [0.05, 0.04], 48, [90, 900, 990, 1880]);
      const k = mv(lt, d); shoot('S11', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 48 }, [], [rex]); blit();
    } });
    cue(ws, 'tock', { gain: 0.25 }); }

  // ══ S12 · "To the door, Rex basically doesn't exist." ══
  { const s0 = cut(11), we = Wd('exist', 11);
    add({ id: 'S12', at: s0, trans: 'cut', note: 'Rex fades to a see-through ghost on "doesn\'t exist", and the door\'s bubble says "...nobody here."', draw(lt, d, t, blit) {
      gt = t; reset(); SH.waves(t, 0.6); const P = V3(RP.x, 0, RP.z + 0.4); rex.group.visible = true; rex.at(P.x, 0, P.z); rex.set(stiff({ mood: 'shock', look: [0, 0], v: 'r12' }));
      rex.mat.opacity = 1 - 0.8 * eio(clamp((t - we + 0.4) / 0.5));
      const pts = [...person(P, 1.6, 0.45), V3(0, 2.9, 0.2)];
      const c = orbit(pts, [0.0, 0.0], [-0.12, -0.16], 46, [140, 1000, 940, 1880]);
      const k = mv(lt, d); shoot('S12', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46, pre: (cm) => { bNobody.position.set(0.75, 2.95, 0.6); bNobody.show(pop(t, we - 0.1, 0.25)); bNobody.face(cm); } }, [], [rex]); blit();
    } });
    cue(we, 'slide', { dur: 0.6, gain: 0.25 }); }

  // ══ S13 · "Then a second sensor shines a curtain of infrared beams across the doorway," ══
  { const s0 = cut(12), wc = Wd('curtain', 12);
    add({ id: 'S13', at: s0, trans: 'cut', note: 'low and close at the open doorway: on "curtain" a row of red infrared beams flicks on across the whole doorway', draw(lt, d, t, blit) {
      gt = t; reset(); SH.open(1); SH.curtain(pop(t, wc - 0.1, 0.3), 99, t);
      const pts = [V3(-1.4, 0, 0.35), V3(1.4, 0, 0.35), V3(-1.4, 2.6, 0.35), V3(1.4, 2.6, 0.35)];
      const c = orbit(pts, [0.6, 0.5], [0.05, 0.03], 46, [80, 900, 1000, 1860]);
      const k = mv(lt, d); shoot('S13', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 46 }, []); blit();
    } });
    cue(wc, 'zip', { gain: 0.3 }); }

  // ══ S14 · "so if you stop halfway, the door won't close on you." ══
  { const s0 = cut(13), wh = Wd('halfway', 13), wc = Wd('close', 13);
    add({ id: 'S14', at: s0, trans: 'cut', note: 'Rex stops dead halfway through the doorway; the beams hitting him blaze; the doors start to close, then bounce back open on "close"', draw(lt, d, t, blit) {
      gt = t; reset(); const P = V3(0.05, 0, 0.35); rex.group.visible = true; rex.at(P.x, 0, P.z);
      rex.set(stiff({ mood: t > wc ? 'shock' : 'worried', look: [0.6, 0.3], v: 'r14' + (t > wc) }));
      const cl = clamp((t - wh) / 0.6) * (1 - clamp((t - wc) / 0.35)); SH.open(1 - 0.55 * eio(cl)); SH.curtain(1, P.x, t);
      const pts = [...person(P, 1.6, 0.45), ...DOORPTS];
      const c = orbit(pts, [0.35, 0.28], [0.03, 0.02], 48, [80, 900, 1000, 1880]);
      const k = mv(lt, d); shoot('S14', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 48 }, [], [rex]); blit();
    } });
    cue(wc, 'thud', { gain: 0.3 }); }

  // ══ S15 · "Here's the funny part: the automatic sliding door was invented" ══
  const wBecause = Wd('because', 15);
  { const s0 = cut(14);
    add({ id: 'S15', at: s0, trans: 'whip', note: 'sepia flashback: a dusty 1950s Texas main street, a "TEXAS 1954" sign, a wooden general store, tumbleweeds rolling past in the wind', draw(lt, d, t, blit) {
      gt = t; TW.t(t, 1); TW.swing(0.15 + Math.sin(t * 3) * 0.1); old.group.visible = false;
      const pts = [V3(-4.2, 0, 3.4), V3(1.8, 0, 3.4), V3(-4.2, 4.6, 0), V3(1.8, 4.6, 0)];
      const c = orbit(pts, [0.25, 0.15], [0.05, 0.03], 50, [60, 900, 1020, 1840]);
      const k = mv(lt, d); shoot('S15', ts, c.from, c.to, c.at, c.at2, k, { ...SEPIA, fov: 50 }, []); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.3 }); }

  // ══ S16 · "because the wind in one Texas town made normal doors too hard to open." ══
  { const s0 = wBecause - 0.06;
    add({ id: 'S16', at: s0, trans: 'cut', note: 'a shopkeeper leans into a howling wind, straining to push the store\'s swing door open; it keeps slamming back on him, dust streaking past', draw(lt, d, t, blit) {
      gt = t; TW.t(t, 1.6); const P = V3(0.4, 0.22, 1.3); old.group.visible = true; old.at(P.x, 0.22, P.z); old.qaGround = 0.22;
      const push = Math.max(0, Math.sin(t * 2.2)); TW.swing(0.05 + push * 0.5);
      old.set({ mood: 'angry', look: [-0.6, 0], blink: 0, armL: [80, -20], armR: [80, -20], lean: -10 - Math.round(push * 6), v: 'o16' + Math.round(push * 6) });
      const pts = [...person(P, 1.7, 0.5, 0.22), V3(-0.6, 0.2, 0), V3(0.6, 2.4, 0)];
      const c = orbit(pts, [0.45, 0.35], [0.03, 0.02], 46, [80, 900, 1000, 1880]);
      const dk = V3(Math.sin(t * 30) * 0.01, 0, 0);
      const k = mv(lt, d); shoot('S16', ts, c.from.clone().add(dk), c.to.clone().add(dk), c.at, c.at2, k, { ...SEPIA, fov: 46 }, [], [old]); blit();
    } });
    [0, 1.4, 2.8, 4.2].forEach((o) => cue(wBecause + o, 'whoosh', { gain: 0.28 })); cue(Wd('open', 15) - 0.3, 'slam', { gain: 0.3 }); }

  // ══ S17 · "So now Rex has a new trick..." ══
  { const s0 = cut(16);
    add({ id: 'S17', at: s0, trans: 'cut', note: 'back at the supermarket: Rex in front of the shut doors, cracking his knuckles with a sly grin', draw(lt, d, t, blit) {
      gt = t; reset(); const P = V3(RP.x, 0, RP.z + 0.3); rex.group.visible = true; rex.at(P.x, 0, P.z); const ck = Math.round(Math.abs(Math.sin(t * 7)));
      rex.set({ mood: 'sly', look: [0.4, -0.2], blink: blink(t), armL: [60 + ck * 10, -150], armR: [60 + ck * 10, -150], v: 'r17' + ck });
      const pts = [...person(P, 1.6, 0.45), V3(0, 2.9, 0.2)];
      const c = orbit(pts, [-0.25, -0.15], [0.02, 0.0], 44, [120, 900, 960, 1880]);
      const k = mv(lt, d); shoot('S17', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 44 }, [], [rex]); blit();
    } });
    cue(s0 + 0.4, 'tock', { gain: 0.2 }); }

  // ══ S18 · "he dances his way into every shop." ══ hard cut
  { const s0 = cut(17), wd = Wd('dances', 17);
    add({ id: 'S18', at: s0, trans: 'cut', note: 'Rex breaks into a ridiculous dance, arms flailing; the sensor light goes green and the doors slide open; Damon face-palms beside him. Hard cut.', draw(lt, d, t, blit) {
      gt = t; reset(); const P = V3(RP.x, 0, RP.z + 0.3); rex.group.visible = dam.group.visible = true; rex.at(P.x, 0, P.z); dam.at(1.5, 0, 1.4);
      const dn = t > wd - 0.1, ph = Math.round(t * 6) % 4;
      rex.set({ mood: 'laugh', look: [0, 0], blink: 0, armL: dn ? [[150, -40], [60, -120], [120, 20], [30, -90]][ph] : [8, 0], armR: dn ? [[60, -120], [150, -40], [30, -90], [120, 20]][ph] : [8, 0], lean: dn ? [-8, 8, -5, 5][ph] : 0, bob: dn ? [0, 14, 4, 14][ph] : 0, v: 'r18' + (dn ? ph : 'x') });
      dam.set({ mood: 'worried', look: [-0.8, -0.2], blink: 0, armL: [10, 0], armR: [150, -160], v: 'd18' });
      SH.led(dn ? '#3DFF6A' : '#FF3040'); SH.open(eio(clamp((t - wd) / 0.4)));
      const pts = [...person(P, 1.6, 0.45), ...person(V3(1.5, 0, 1.4), 1.4), ...DOORPTS];
      const c = orbit(pts, [0.1, 0.2], [0.02, 0.0], 50, [60, 900, 1020, 1880]);
      const k = mv(lt, d); shoot('S18', ss, c.from, c.to, c.at, c.at2, k, { ...DAY, fov: 50 }, [], [rex, dam]); blit();
    } });
    cue(wd, 'whoosh', { gain: 0.35 }); [0, 0.33, 0.66, 1.0, 1.33].forEach((o) => cue(wd + o, 'tock', { gain: 0.18 })); }

  window.CAMS = {};
  return { shots: S, cues: CUES };
}
