// DOES SHAVING MAKE HAIR GROW BACK THICKER? Loop: last frame = first frame (razor on cheek), then BOOM. Hook test: explosion inside 0.1 s, 33 s long.
import * as THREE from 'three';
import { clamp, eio, eo, eob, ctx } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as K from './core/shave.js';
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
  sci: { body: '#F4F7FC', hat: 'bun', hatCol: '#5A3420', kid: true, pattern: 'plain', neck: 'bowtie', neckCol: '#3F8F8A', extra: ['glasses'] },
  m1: { body: '#7A5C8F', hat: 'none', pattern: 'vest', patCol: '#4A3A5F', neck: 'bowtie', neckCol: '#D8343F' }, m2: { body: '#4F7F9F', hat: 'none', pattern: 'stripes', patCol: '#6C9DBD' }, m3: { body: '#B5683A', hat: 'none', pattern: 'check', patCol: '#8A4A26' }, m4: { body: '#5F8A4F', hat: 'none', pattern: 'plain', neck: 'tie', neckCol: '#F6C93C' },
  unc: { body: '#F6F1E4', hat: 'none', pattern: 'apron', patCol: '#D8343F', extra: ['mustache', 'blush'] },
};
const mouth = (t, line, rate = 13) => { const w = T.words.find((w) => w.line === line && t >= w.s - 0.02 && t <= w.e); return w ? Math.round(Math.abs(Math.sin((t - w.s) * rate + 0.6))) : 0; };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'cut', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;
  const BA = K.bathroom(E), SK3 = K.skin(E), MA = K.macro(E), LB = K.lab28(E), YD = K.yard(E), M1 = BA.M, M2 = BA.M2, RT = SK3.roots;
  const W = (t, bg, fg, sz) => ST.word(t, bg, fg, sz), Y = '#F6E27A', R = '#D8233A', I = '#1F1C33', GR = '#7BD389', BL = '#8FC0FF', OR = '#FFB072';
  const PPL = []; const mk = (look, h, name, sc) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: 0 }); t.qaName = name; sc.add(t.group); t.group.visible = false; PPL.push(t); return t; };
  const TAG = { thick: W('THICKER?!', R, '#FFFFFF', 0.115), root: W('THE ROOT', Y, I, 0.12), noi: W('NO IDEA', Y, R, 0.13), scr: W('SCRATCHY!', Y, R, 0.108), soft: W('SOFT', GR, I, 0.145), flat: W('FLAT', R, '#FFFFFF', 0.145), same: W('SAME WIDTH', GR, I, 0.108), ow: W('OW!!', R, '#FFFFFF', 0.15), y28: W('1928', Y, I, 0.16), nope: W('NOPE', R, '#FFFFFF', 0.145), send: W('SEND IT', Y, R, 0.12) };
  const rex = mk(LOOK.rex, 1.6, 'Rex', BA.scene), dam = mk(LOOK.kid, 1.4, 'Damon', BA.scene), sci = mk(LOOK.sci, 1.45, 'Scientist', LB.scene), men = ['m1', 'm2', 'm3', 'm4'].map((k, i) => mk(LOOK[k], 1.6, 'Man ' + (i + 1), LB.scene)), unc = mk(LOOK.unc, 1.68, 'Uncle', YD.scene), dM = mk(LOOK.kid, 1.4, 'Damon (on skin)', MA.scene);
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
  const reset = () => { OVL.length = 0; BA.M.set(0); BA.M2.set(0); BA.F.visible = BA.B.visible = BA.st.visible = false; SK3.zzz(gt, 0); SK3.R.visible = false; RT.forEach((r) => { r.top.visible = true; r.top.position.set(0, 0.03, 0.08); r.top.rotation.set(0, 0, 0); r.cap.visible = false; r.eye(1); r.mo.scale.set(1.2, 0.8, 0.4); r.B.scale.setScalar(1); r.B.rotation.z = 0; }); MA.R.visible = MA.FG.visible = MA.top.visible = MA.B.visible = false; MA.A.position.x = 0; MA.rings.forEach((r) => { r.visible = false; }); MA.burst(V3(0, 0, 0), 0); LB.fs.forEach((f) => { f.visible = false; });
    PPL.forEach((p) => { p.group.visible = false; p.group.rotation.set(0, 0, 0); p.qaGround = 0; p.qaAir = false; p.qaCropY = null; p.qaMoveOK = true; p.qaBuryY = null; p.qaRide = false; p.blob.visible = true; p.mesh.rotation.z = 0; p.mat.emissive.set('#FFFFFF'); p.mat.emissiveIntensity = 0.5; }); };
  const stand = (tn, p, st = {}) => { tn.group.visible = true; tn.at(p.x, p.y, p.z); tn.set({ mood: 'neutral', armL: [10, 4], armR: [10, 4], ...st }); };
  const bb = (x, y0, y1, z, w = 0.3) => box8(V3(x - w, y0, z - 0.1), V3(x + w, y1, z + 0.1));
  const C = (v) => v.clone(), LK = { ...DAY, aperture: 0.0003 }, ex = (lt, r = 9) => 1 - Math.exp(-lt * r), pr = (lt, d) => ex(lt) * 0.9 + 0.1 * clamp(lt / d);
  const phone = (k) => (g, x, y) => { g.save(); g.translate(x, y - 66); g.fillStyle = I; g.beginPath(); g.roundRect(-50, -92, 100, 158, 16); g.fill(); g.fillStyle = '#F2F5F7'; g.beginPath(); g.roundRect(-41, -82, 82, 138, 9); g.fill(); g.fillStyle = '#F6C93C'; g.beginPath(); g.roundRect(-33, -70, 66, 72, 8); g.fill(); g.fillStyle = I; g.beginPath(); g.moveTo(-10, -52); g.lineTo(17, -34); g.lineTo(-10, -16); g.fill(); g.fillStyle = k ? '#3FBF6A' : '#5AA9F0'; g.beginPath(); g.roundRect(-33, 14, 66, 32, 14); g.fill(); g.fillStyle = '#FFF'; g.font = '900 20px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k ? 'SENT' : 'SEND', 0, 31); g.restore(); };
  const HL = { ...LK, rimAt: V3(-2.6, 4.5, 1), rimCol: '#FFF0D0' }, MC = { ...LK, ao: 0.8 };
  const RX = V3(-0.12, 0, 0.1), DX = V3(0.42, 0, -0.15), DP = V3(0.30, 0, 0.25);
  const headR = (p = RX) => V3(p.x, p.y + 1.338, p.z), CL = (p, y0, y1, w, dx, fov, box, push) => FR(bb(p.x, p.y + y0, p.y + y1, p.z, w), V3(dx, -0.04, -1), fov, box, push);
  const atHead = (o, p = RX, y = 1.338) => { o.visible = true; o.position.set(p.x, p.y + y, p.z); o.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); };
  // the loop pose: first frame = last frame
  const CHEEK = [71, 114], CAM0 = V3(0.06, 1.49, 2.55), AT0 = V3(0.06, 1.49, 0), HOLD = { mood: 'worried', look: [0.55, 0.3], armL: [12, 20], armR: CHEEK, holdR: K.razor2D, v: 'h' }, DH = { mood: 'shock', look: [-0.8, -0.3], armL: [18, 116], armR: [18, 116], v: 'dh' };

  // ══ S00 · "I shaved ONCE!" ══ razor touches the cheek; hair detonates, Damon is blasted into the wall
  const tO = Wd('ONCE', 0), B0 = 0.10;
  add({ id: 'S00', at: 0, mb: 1, note: 'frame 1: Rex, foam beard, razor on his cheek; 0.1 s later his face explodes into hair and flings Damon into the tiles', draw(lt, d, t, blit) { gt = t; reset(); const q = t - B0, b = q > 0, k = b ? 0.72 * (1 - Math.exp(-q * 5.5)) + 0.28 * eio(clamp((t - tO + 0.12) / 0.35)) : 0; stand(rex, RX, b ? { mood: 'shock', look: [0, t < tO ? -0.5 : 0], talk: mouth(t, 0, 16), armL: [30, 96 + 8 * Math.sin(t * 30)], armR: [30, 96 - 8 * Math.sin(t * 30)], squash: 0.07 * Math.exp(-q * 6) * Math.sin(q * 34), v: 'x' } : HOLD); rex.qaCropY = 0.6; const f = eo(clamp((q - 0.06) / 0.35)); stand(dam, V3(DX.x - 0.07 * f, 0.26 * f - 0.05 * clamp((q - 0.5) / 0.6), DX.z + 0.35 * f), DH); dam.group.rotation.z = -0.13 * f; dam.qaCropY = 0.5; dam.qaAir = dam.qaRide = b; window.SHAKING = true; const sk = SK(t, [B0, tO], 0.045);
    M('S00', BA.scene, C(CAM0).add(sk), V3(0.06, 1.52, 3.35).add(sk), AT0, V3(0.06, 1.52, 0), b ? eo(clamp(q / 1.2)) : 0, { ...HL, fov: 46, pre: () => { atHead(M1); M1.set(k, t, { keep: [[0.55 + 0.03 * f, -0.42 + 0.23 * f, 0.33]], size: 1.0 }); atHead(BA.F); BA.F.set(b ? Math.min(0.99, q / 0.7) : 0, 1); } }, [rex, dam]); blit(); drawOV(); } });
  cue(0.0, 'tock', { gain: 0.5 }); cue(B0, 'slam', { gain: 0.8 }); cue(B0 + 0.02, 'whoosh', { dur: 0.5, gain: 0.7 }); cue(B0 + 0.36, 'thud', { gain: 0.6 }); cue(tO, 'boing', { gain: 0.5 });

  // ══ S01 · "And it grew back THICKER!" ══ hair floods the whole room
  const tT = Wd('THICKER', 1);
  add({ id: 'S01', at: cut(1), mb: 1, note: 'wide: the hair floods the room, Damon\'s head pops out of it; on "THICKER" it bursts again', draw(lt, d, t, blit) { gt = t; reset(); const k2 = eob(clamp((t - tT + 0.05) / 0.3)), pop = eob(clamp((lt - 0.25) / 0.25)); stand(rex, RX, { mood: 'shock', look: [0.3 * Math.sin(t * 13), 0], talk: mouth(t, 1, 16), armL: [34, 100 + 9 * Math.sin(t * 26)], armR: [34, 100 - 9 * Math.sin(t * 26)], v: 'y' }); rex.qaCropY = 0.6; stand(dam, V3(0.42, 0.16 + 0.12 * pop, 0.2), { mood: t > tT ? 'shock' : 'angry', look: [-0.6, 0], armL: [20, 110], armR: [20, 110], v: 'p' }); dam.group.rotation.z = -0.10; dam.qaCropY = 0.9; dam.qaAir = dam.qaRide = true; window.SHAKING = true; const sk = SK(t, [tT], 0.05), D0 = [0.65, 0.16 + 0.12 * pop + 0.903 - 1.338, 0.36];
    M('S01', BA.scene, V3(0.10, 1.54, 3.3).add(sk), V3(0.10, 1.56, 3.55).add(sk), V3(0.10, 1.54, 0), V3(0.10, 1.56, 0), mv(lt, d), { ...HL, fov: 46, pre: () => { atHead(M1); M1.set(1, t, { keep: [D0], size: 1.05 + 0.25 * k2 }); M2.position.set(RX.x, 1.338, RX.z - 0.5); M2.visible = true; M2.set(1, t, { keep: [D0], size: 1.25 + 0.5 * k2, R: 0.35 }); ov(TAG.thick, 0, 0.72, since(t, tT)); } }, [rex, dam]); blit(); drawOV(); } });
  cue(cut(1), 'whoosh', { gain: 0.35 }); cue(cut(1) + 0.28, 'pop', { gain: 0.6 }); cue(tT - 0.02, 'slam', { gain: 0.6 }); cue(tT, 'stamp', { gain: 0.5 });

  // ══ S02 · "WRONG, you idiot!" ══
  const wW = Wd('WRONG', 2), FR02 = CL(DP, 0.62, 1.42, 0.42, -0.05, 40, [90, 890, 990, 1830], 0.8);
  add({ id: 'S02', at: wW - 0.10, mb: 7, note: 'slam zoom: Damon furious, a wall of hair behind him', draw(lt, d, t, blit) { gt = t; reset(); const k = eob(clamp(lt / 0.2)); window.SHAKING = lt < 0.5; stand(dam, DP, { mood: 'angry', talk: mouth(t, 2, 16), look: [-0.3, 0], armL: [24 + 22 * k, 60 + 34 * k], armR: [26, 44], squash: 0.05 * (1 - k), v: 'w' }); dam.qaCropY = 0.62; const sk = SK(t, [wW + 0.02], 0.04);
    M('S02', BA.scene, C(FR02.from).add(sk), C(FR02.to).add(sk), FR02.at, null, ex(lt), { ...HL, fov: 40, pre: () => { M1.visible = true; M1.position.set(-0.55, 1.0, -0.75); M1.set(1, t, { size: 1.35 }); } }, [dam]); blit(); drawOV(); } });
  cue(wW - 0.10, 'whoosh', { gain: 0.6 }); cue(wW, 'slam', { gain: 0.75 });

  // ══ S03 · "Your razor only cuts the hair you can see." ══ giant razor mows the surface
  const tCu = Wd('cuts', 3), xs = [-0.72, 0, 0.72];
  add({ id: 'S03', at: cut(3), mb: 1, note: 'cutaway of skin with three big hairs; a giant razor mows along the surface and the tops topple', draw(lt, d, t, blit) { gt = t; reset(); const x = -1.75 + 1.75 * clamp(t - tCu + 0.45, 0, 9) * 1.25; SK3.R.visible = true; SK3.R.position.set(x, 0.04, 0.0); SK3.R.scale.setScalar(1.45); SK3.R.rotation.z = 0.02 * Math.sin(t * 40); RT.forEach((r, i) => { const e = x + 0.38 - xs[i]; r.eye(1, 0, 0.9); if (e > 0) { const u = Math.min(1.4, e / 1.1); r.top.position.set(0.55 * u, 0.03 + 1.25 * u - 1.35 * u * u, 0.08 + 0.5 * u); r.top.rotation.z = -3.4 * u; r.top.visible = u < 1.35; } else r.top.rotation.z = 0.05 * Math.sin(t * 4 + i); });
    M('S03', SK3.scene, V3(-0.10, 0.34, 4.1), V3(0.06, 0.30, 3.75), V3(-0.06, 0.24, 0), V3(0.04, 0.20, 0), mv(lt, d), { ...MC, fov: 46 }, []); blit(); drawOV(); } });
  cue(cut(3), 'slide', { dur: 1.5, gain: 0.45 }); [0, 0.22, 0.44].forEach((q) => cue(tCu - 0.02 + q, 'zip', { gain: 0.35 }));

  // ══ S04 · "The part that grows it is hiding under your skin," ══ dive down the hair to the root
  const tHi = Wd('hiding', 4);
  add({ id: 'S04', at: cut(4), mb: 1, note: 'the camera dives down through the skin and finds the hair roots: little pink bulbs peeking out, caught hiding', draw(lt, d, t, blit) { gt = t; reset(); const k = eio(clamp((t - cut(4) - 0.15) / 1.25)), a = t > tHi; RT.forEach((r, i) => { r.top.visible = false; r.eye(a ? 1.15 : 1, a ? Math.sin(t * 7 + i * 2) : 0, a ? 0 : 0.9); r.B.position.y = K.ROOT + 0.015 * Math.sin(t * 8 + i); r.mo.scale.set(a ? 0.9 : 1.2, a ? 1.2 : 0.6, 0.4); }); window.SHAKING = false;
    M('S04', SK3.scene, V3(0.04, 0.10, 3.7), V3(0.02, -1.36, 3.05), V3(0.04, 0.0, 0), V3(0.02, -1.40, 0), k, { ...MC, fov: 46, pre: () => ov(TAG.root, 0, 0.58, since(t, tHi)) }, []); blit(); drawOV(); } });
  cue(cut(4) + 0.15, 'whoosh', { dur: 0.9, gain: 0.45 }); cue(tHi, 'pop', { gain: 0.6 });

  // ══ S05 · "and it has no idea you even shaved." ══ sound asleep
  const tNo = Wd('no', 5), tEv = Wd('even', 5);
  add({ id: 'S05', at: cut(5), note: 'close: the root is fast asleep in a nightcap, snoring; it opens one eye, shrugs, goes back to sleep; "NO IDEA"', draw(lt, d, t, blit) { gt = t; reset(); const pk = clamp((t - tEv) / 0.12) * (1 - clamp((t - tEv - 0.8) / 0.12)), br = 1 + 0.035 * Math.sin(t * 3.4); RT.forEach((r, i) => { r.top.visible = false; r.cap.visible = true; r.eye(i === 1 ? [0, pk] : 0, -0.3, 0.9); r.B.scale.set(br, 2 - br, 1); r.B.rotation.z = (i - 1) * 0.06 + 0.04 * Math.sin(t * 1.7 + i); const o = 0.7 + 0.5 * Math.max(0, Math.sin(t * 3.4)); r.mo.scale.set(o, o, 0.4); }); SK3.zzz(t, 1, 0.30);
    M('S05', SK3.scene, V3(0.03, -1.40, 2.35), V3(0.03, -1.42, 2.0), V3(0.03, -1.42, 0), V3(0.03, -1.44, 0), mv(lt, d), { ...MC, fov: 46, pre: () => ov(TAG.noi, 0, 0.58, since(t, tNo)) }, []); blit(); drawOV(); } });
  cue(cut(5) + 0.2, 'inhale', { dur: 0.8, gain: 0.35 }); cue(tNo, 'stamp', { gain: 0.5 }); cue(tEv, 'tock', { gain: 0.6 });

  // ══ S06 · "So why does it feel thicker?" ══
  const tFe = Wd('feel', 6), D6 = V3(0.40, 0.57, 0.02), R6 = V3(-0.10, 0, 0.1);
  add({ id: 'S06', at: cut(6), mb: 1, note: 'Damon on a stool pokes Rex\'s stubbly chin and snatches his hand back; "SCRATCHY!"', draw(lt, d, t, blit) { gt = t; reset(); BA.st.visible = true; BA.st.position.set(D6.x, 0, D6.z); BA.st.scale.y = 1.213; const r = eio(clamp((t - tFe + 0.45) / 0.3)), o = eob(clamp((t - tFe - 0.10) / 0.18)); stand(rex, R6, { mood: o > 0.5 ? 'smug' : 'worried', look: [0.8, 0.3], armL: [12, 20], armR: [8, 6], sweat: 0, v: 'r' }); stand(dam, D6, { mood: o > 0.5 ? 'shock' : 'neutral', look: o > 0.5 ? [-0.5, 0.6] : [-0.9, 0], armL: o > 0 ? [30 - 4 * o, 80 + 6 * o] : [10 + 20 * r, 20 + 60 * r], armR: [10 + 14 * o, 12 + 80 * o], lean: -1.5 * o, v: 'k' }); dam.qaGround = 0.57; [rex, dam].forEach((p) => { p.qaCropY = 0.7; p.qaCrowd = true; });
    M('S06', BA.scene, V3(0.13, 1.62, 2.95), V3(0.13, 1.63, 2.75), V3(0.13, 1.62, 0), V3(0.13, 1.63, 0), mv(lt, d), { ...HL, fov: 46, pre: () => { atHead(BA.B, R6); ov(TAG.scr, 0, 0.62, since(t, tFe + 0.12)); } }, [rex, dam]); blit(); drawOV(); } });
  cue(cut(6), 'whoosh', { gain: 0.3 }); cue(tFe + 0.1, 'zip', { gain: 0.5 }); cue(tFe + 0.14, 'pop', { gain: 0.5 });

  // ══ S07 · "A hair you've never cut has a soft, pointy tip." ══ Damon, tiny, on the skin; the soft tip tickles him
  const tSo = Wd('soft', 7), D7 = V3(0.64, 0, 0.05), HH = 1.42, HC = 0.62;
  add({ id: 'S07', at: cut(7), mb: 1, note: 'tiny Damon on a patch of skin beside one giant uncut hair; it droops over and its fine tip tickles his cheek; "SOFT"', draw(lt, d, t, blit) { gt = t; reset(); const p = eio(clamp((t - tSo + 0.45) / 0.5)), w = Math.sin((t - tSo) * 16) * clamp((t - tSo) / 0.15), g = t > tSo - 0.02; MA.A.set(HH, { bend: 0.05 * Math.sin(t * 2.2) * (1 - p) + p * (0.57 + 0.04 * w) }); stand(dM, D7, { mood: g ? 'laugh' : 'neutral', look: g ? [0, 0] : [-0.8, -0.9], blink: g ? 1 : blink(t), armL: g ? [22, 80 + 9 * Math.sin(t * 15)] : [10, 8], armR: g ? [22, 80 - 9 * Math.sin(t * 15)] : [10, 8], lean: g ? 3 + 1.2 * Math.sin(t * 17) : 0, v: 't' + g }); dM.qaCropY = 0.2;
    M('S07', MA.scene, V3(0.34, 1.35, 3.3), V3(0.38, 1.32, 2.85), V3(0.34, 1.22, 0), V3(0.38, 1.18, 0), mv(lt, d), { ...MC, fov: 46, pre: () => ov(TAG.soft, 0, 0.62, since(t, tSo)) }, [dM]); blit(); drawOV(); } });
  cue(cut(7), 'whoosh', { gain: 0.3 }); cue(tSo, 'pop', { gain: 0.5 }); [0.25, 0.5, 0.75].forEach((q) => cue(tSo + q, 'tock', { gain: 0.3 }));

  // ══ S08 · "Your razor chops it flat." ══
  const tCh = Wd('chops', 8), tFl = Wd('flat', 8);
  add({ id: 'S08', at: cut(8), mb: 1, note: 'the giant razor shears through the hair; the tip spins away, leaving a flat, blunt stump; "FLAT"', draw(lt, d, t, blit) { gt = t; reset(); const x = -2.6 + 2.5 * clamp((t - tCh + 0.42) / 0.5) + 3.4 * clamp((t - tCh - 0.08) / 0.5), c = x > -0.30, q = Math.max(0, (x + 0.30) / 3.4); MA.R.visible = x < 2.6; MA.R.position.set(x, HC, 0); MA.A.set(c ? HC : HH, { cut: c, bend: c ? 0 : 0.04 * Math.sin(t * 2.2) }); MA.top.visible = c && q < 1.1; MA.top.position.set(0.9 * q, HC + 1.9 * q - 1.9 * q * q, 0.5 * q); MA.top.rotation.z = -5 * q; const sk = SK(t, [tCh + 0.05], 0.03);
    M('S08', MA.scene, V3(0.0, 1.45, 2.9).add(sk), V3(0.0, 1.50, 1.85).add(sk), V3(0.0, 0.98, 0), V3(0.0, 0.76, 0), mv(lt, d), { ...MC, fov: 46, pre: () => ov(TAG.flat, 0, 0.62, since(t, tFl)) }, []); blit(); drawOV(); } });
  cue(tCh - 0.35, 'slide', { gain: 0.5 }); cue(tCh + 0.05, 'zip', { gain: 0.7 }); cue(tFl, 'stamp', { gain: 0.6 });

  // ══ S09 · "Same hair." ══ S09b · "Spikier end." ══
  const tSa = Wd('Same', 9), tSp = Wd('Spikier', 9);
  add({ id: 'S09', at: cut(9), note: 'uncut and cut hair side by side; two identical green rings drop over them: exactly as wide', draw(lt, d, t, blit) { gt = t; reset(); MA.A.position.x = -0.25; MA.A.set(HH, { bend: 0.04 * Math.sin(t * 2) }); MA.B.visible = true; MA.B.position.x = 0.25; MA.B.set(0.72, { cut: true }); const k = eo(clamp((lt - 0.02) / 0.3)); MA.rings.forEach((r, i) => { r.visible = true; r.position.set(i ? 0.25 : -0.25, 1.5 - 1.2 * k, 0); r.rotation.set(Math.PI / 2, 0, 0); });
    M('S09', MA.scene, V3(0, 1.05, 2.45), V3(0, 1.0, 2.2), V3(0, 0.80, 0), null, mv(lt, d), { ...MC, fov: 46, pre: () => ov(TAG.same, 0, 0.78, since(t, tSa + 0.15)) }, []); blit(); drawOV(); } });
  cue(cut(9) + 0.25, 'ding', { gain: 0.5 });
  add({ id: 'S09b', at: tSp - 0.06, mb: 1, note: 'Damon plonks down on the blunt stump like a stool: OW, he rockets off it', draw(lt, d, t, blit) { gt = t; reset(); MA.A.set(HC, { cut: true }); const h = tSp + 0.20, q = t - h, hit = q > 0, y = hit ? 0.56 + 0.15 * Math.abs(Math.sin(q * 9)) * Math.exp(-q * 1.2) + 0.03 : 0.56 + 0.45 * (1 - clamp((lt) / 0.26) ** 2); stand(dM, V3(0, y, 0.12), { legs: hit ? 'run' : 'sit', phase: t * 20, mood: hit ? 'shock' : 'proud', look: [0, hit ? 0.6 : 0], armL: hit ? [36, 92 + 14 * Math.sin(t * 24)] : [12, 20], armR: hit ? [36, 92 - 14 * Math.sin(t * 24)] : [12, 20], bob: 0, v: 'o' + hit }); if (hit) dM.at(0, y - 0.20, 0.12); dM.blob.visible = false; dM.qaAir = dM.qaRide = true; dM.qaCropY = 0.2; dM.qaBuryY = 0.75; MA.burst(V3(0, 0.66, 0.25), hit ? q / 0.35 : 0); const sk = SK(t, [h], 0.04);
    M('S09b', MA.scene, V3(0, 1.60, 3.4).add(sk), V3(0, 1.60, 3.2).add(sk), V3(0, 1.60, 0), null, mv(lt, d), { ...MC, fov: 46, capOK: ['Damon (on skin)'], pre: () => ov(TAG.ow, 0, 0.76, since(t, h)) }, [dM]); blit(); drawOV(); } });
  cue(tSp + 0.20, 'pop', { gain: 0.7 }); cue(tSp + 0.22, 'boing', { gain: 0.6 });

  // ══ S10 · "Here's the funny part." ══
  const FR10 = CL(DP, 0.66, 1.42, 0.38, -0.10, 38, [130, 890, 950, 1800], 0.5);
  add({ id: 'S10', at: 20.88, note: 'Damon leans in, sly, laughing', draw(lt, d, t, blit) { gt = t; reset(); const l = lt < 0.6; stand(dam, DP, { mood: l ? 'laugh' : 'sly', talk: l ? 0 : mouth(t, 10), look: [0.1, 0], armL: [22, 126 + 4 * Math.sin(t * 6)], armR: [14, 20], lean: -3 * eio(clamp(lt / d)), squash: l ? 0.02 * Math.sin(t * 24) : 0, v: 's' + l }); dam.qaCropY = 0.62; MF('S10', BA.scene, FR10, mv(lt, d), HL, [dam]); blit(); drawOV(); } });
  cue(20.88, 'whoosh', { gain: 0.35 });

  // ══ S11 · "Scientists tested this in 1928..." ══
  const tYr = Wd('nineteen', 11), TR = V3(-0.05, 1.338, 0);
  add({ id: 'S11', at: cut(11), note: 'sepia lab: four half-shaved men on a bench; a scientist walks the line with a magnifying glass; "1928"', draw(lt, d, t, blit) { gt = t; reset(); const sx = -0.56 + 1.06 * clamp(lt / d); men.forEach((p, i) => { const x = (i - 1.5) * 0.52; stand(p, V3(x, 0.68, -0.58), { mood: ['neutral', 'worried', 'tired', 'proud'][i], look: [clamp((sx - x) * 1.6, -1, 1), 0.7], blink: blink(t, i * 0.8), armL: [6, 4], armR: [6, 4], sweat: 0, v: 'm' }); p.qaGround = 0.68; p.qaCrowd = true; p.qaCropY = 0.3; LB.fs[i].set(0, 1); }); stand(sci, V3(sx, 0.02 * Math.abs(Math.sin(t * 9)), 0.42), { legs: 'walk', phase: t * 9, mood: 'happy', look: [0.3, -0.9], armR: [60, 112], armL: [14, 40], holdR: K.lens2D, v: 'c' }); sci.qaAir = sci.qaRide = sci.qaCrowd = true; sci.qaCropY = 0.3;
    M('S11', LB.scene, V3(0, 1.17, 4.4), V3(0, 1.17, 4.2), V3(0, 1.17, 0), null, mv(lt, d), { ...HL, fov: 46, sat: 0.42, warm: 0.10, vignette: 0.45, tintCol: '#4A2F18', rimCol: '#FFE2B0', capOK: [], pre: () => { men.forEach((p, i) => atHead(LB.fs[i], p.group.position)); ov(TAG.y28, 0, 0.82, since(t, tYr)); } }, [...men, sci]); blit(); drawOV(); } });
  cue(cut(11), 'whoosh', { gain: 0.3 }); cue(tYr, 'stamp', { gain: 0.6 });

  // ══ S12 · "and your uncle still doesn't believe it." ══
  const tDo = Wd("doesn't", 12), UP = V3(-0.08, 0, 0.0);
  add({ id: 'S12', at: cut(12), mb: 1, note: 'your uncle at the barbecue, tongs in hand, shakes his head; "NOPE"', draw(lt, d, t, blit) { gt = t; reset(); YD.smoke(t); const n = t > tDo - 0.05, s = n ? Math.sin((t - tDo) * 15) : 0; stand(unc, UP, { mood: n ? 'proud' : 'smug', look: n ? [s, 0] : [0.2, 0], blink: n ? 1 : 0, lean: 1.6 * s, armR: [30, 96], holdR: K.tongs2D, armL: n ? [34, 92] : [14, 20], v: 'u' }); unc.qaCropY = 0.5; unc.qaCrowd = true;
    M('S12', YD.scene, V3(0.10, 1.55, 3.15), V3(0.10, 1.54, 2.85), V3(0.10, 1.55, 0), V3(0.10, 1.54, 0), mv(lt, d), { ...HL, fov: 46, pre: () => ov(TAG.nope, 0, 0.56, since(t, tDo)) }, [unc]); blit(); drawOV(); } });
  cue(cut(12), 'sizzle', { dur: 1.2, gain: 0.35 }); cue(tDo, 'stamp', { gain: 0.6 });

  // ══ S13 · "Send this to him." ══
  const FR13 = CL(DP, 0.58, 1.42, 0.46, -0.08, 40, [70, 890, 1010, 1800], 0.35);
  add({ id: 'S13', at: cut(13), note: 'Damon holds up his phone', draw(lt, d, t, blit) { gt = t; reset(); const s = lt > 0.62 ? 1 : 0; stand(dam, DP, { mood: s ? 'laugh' : 'smug', talk: s ? 0 : mouth(t, 13), look: [s ? 0 : 0.6, 0], armR: [26, 100], holdR: phone(s), armL: s ? [24, 128] : [14, 24], v: 'f' + s }); dam.qaCropY = 0.62; MF('S13', BA.scene, FR13, mv(lt, d), { ...HL, pre: () => ov(TAG.send, 0, 0.56, since(t, cut(13) + 0.1)) }, [dam]); blit(); drawOV(); } });
  cue(cut(13) + 0.1, 'stamp', { gain: 0.5 }); cue(cut(13) + 0.62, 'pop', { gain: 0.6 });

  // ══ S14 · "And Rex? He picked the razor back up. Just one more time..." ══ one take that lands on frame 1
  const t14 = 28.55, tPi = Wd('picked', 15), tJu = Wd('Just', 16);
  add({ id: 'S14', at: t14, mb: 1, note: 'Rex, foam beard back on, checks both ways, lifts the razor; Damon notices, horrified; razor meets cheek = frame 1', draw(lt, d, t, blit) { gt = t; reset(); const up = eio(clamp((t - tPi) / 0.55)), on = eio(clamp((t - tJu + 0.05) / 0.95)), end = on >= 1, A = [10 + 24 * up, 8 + 80 * up], sh = t < tPi - 0.15 ? (Math.floor((t - t14) / 0.42) % 2 ? 0.9 : -0.9) : 0.55; stand(rex, RX, end ? HOLD : { ...HOLD, mood: up > 0.5 && on < 0.3 ? 'sly' : 'worried', look: [sh, t < tPi - 0.15 ? 0 : 0.3], armR: [A[0] + (CHEEK[0] - A[0]) * on, A[1] + (CHEEK[1] - A[1]) * on], holdR: up > 0.02 ? K.razor2D : undefined, v: 'e' + (up > 0.02) }); rex.qaCropY = 0.6; const nt = t > tPi + 0.35; stand(dam, DX, nt ? DH : { mood: 'happy', look: [0.3, 0], armL: [10, 8], armR: [10, 8], blink: blink(t, 0.4), v: 'd0' }); dam.qaCropY = 0.5;
    M('S14', BA.scene, V3(0.10, 1.52, 3.25), CAM0, V3(0.10, 1.52, 0), AT0, mv(lt, d), { ...HL, fov: 46, pre: () => { atHead(BA.F); BA.F.set(0, 1); } }, [rex, dam]); blit(); drawOV(); } });
  cue(t14, 'whoosh', { gain: 0.25 }); cue(tPi + 0.1, 'zip', { gain: 0.4 }); cue(tPi + 0.35, 'pop', { gain: 0.5 }); cue(tJu + 0.1, 'heartbeat', { gain: 0.6 });

  return { shots: S, cues: CUES };
}
