// CAN A COIN DROPPED FROM A SKYSCRAPER KILL YOU? — myth-busting #4, first video on the QUALITY PASS (HDRI sky + IBL, low sun,
// textured city, fabric clothes, macro DOF shots). Frame 1: Rex sprinting down a busy street in a knight's helmet with a
// frying pan over his head while one coin tumbles down a glass skyscraper toward a red target. WRONG! The air slows a flat,
// light coin; it flips and flutters like a leaf; it feels like a flick on the forehead (Damon flicks him). A pen drops like
// an arrow, way faster. Rex survives the coin ("tink"), celebrates... and a pen thunks into the pavement by his foot.
// Damon: "Wrong thing to be scared of." (hard cut)
import * as THREE from 'three';
import { clamp, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as CT from './core/city.js';
import * as ST from './core/station.js';
import { Toon } from './core/toon.js';
import { qa, fitCam, markToon } from './core/qa.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * eio(u); };
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  rex: { body: '#E07A2E', hat: 'knight', hatCol: '#D8343F', pattern: 'plain', extra: ['glasses'] },
  p1: { body: '#6B4A8E', hat: 'none', hatCol: '#2A2A30', pattern: 'vest', patCol: '#3A2A4E', extra: ['mustache'] },
  p2: { body: '#2E8B57', hat: 'none', hatCol: '#6B4A3A', pattern: 'plain', extra: ['blush'] },
  p3: { body: '#C8463E', hat: 'visor', hatCol: '#F2F2F2', pattern: 'stripes', patCol: '#F2F2F2', extra: [] },
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'cut', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  const C = CT.street(E), cs = C.scene, Y = C.Y;
  const COIN = CT.coin(); cs.add(COIN); const PEN = CT.pen(); cs.add(PEN); const LEAF = CT.leaf(); cs.add(LEAF); const BUL = CT.bullet(); cs.add(BUL);
  const AIR = CT.airStreaks(16); cs.add(AIR); const CONF = CT.confetti(160); cs.add(CONF); const IMP = CT.impact(); cs.add(IMP);
  const gc = document.createElement('canvas'); gc.width = gc.height = 128; { const x = gc.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(0.2, 'rgba(255,230,160,0.8)'); g.addColorStop(1, 'rgba(255,220,140,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(255,255,240,0.95)'; x.fillRect(60, 0, 8, 128); x.fillRect(0, 60, 128, 8); }
  const gtx = new THREE.CanvasTexture(gc); gtx.colorSpace = THREE.SRGBColorSpace;
  const GLINT = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtx, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); GLINT.userData.noSolid = true; GLINT.userData.noOcclude = true; cs.add(GLINT);
  const trailM = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
  const TRAIL = new THREE.Group(); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.005, 1.2), trailM.clone()); m.userData.noSolid = true; m.userData.noOcclude = true; TRAIL.add(m); } cs.add(TRAIL);
  const setTrail = (p, k, cm, len = 1.2) => { TRAIL.visible = k > 0; TRAIL.children.forEach((m, i) => { m.position.set(p.x + (i - 2.5) * 0.035, p.y + len * 0.5 + 0.12, p.z); m.scale.y = len / 1.2; m.quaternion.copy(cm.quaternion); m.material.opacity = 0.6 * k * (1 - Math.abs(i - 2.5) / 3); }); };

  const mk = (look, h, sc, name) => { const t = markToon(new Toon({ ...look, extra: [...(look.extra || [])] }, { height: h }), { ground: Y }); t.qaName = name; sc.add(t.group); t.group.visible = false; return t; };
  const rex = mk(LOOK.rex, 1.6, cs, 'Rex'), dam = mk(LOOK.kid, 1.4, cs, 'Damon');
  const peds = [mk(LOOK.p1, 1.6, cs, 'Pedestrian 1'), mk(LOOK.p2, 1.5, cs, 'Pedestrian 2'), mk(LOOK.p3, 1.55, cs, 'Pedestrian 3')];

  const SUN = { tint: 0.04, tintCol: '#2A3A7A', bloom: 0.28, bloomThreshold: 0.85, exposure: 1.0, sat: 1.12, contrast: 0.48 };
  const shoot = (id, sc, from, to, at, at2, k, look = {}, details = [], ppl = []) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
    ppl.forEach((p) => p.face(cam)); if (look.pre) look.pre(cam);
    E.render(sc, cam, { bloom: 0.3, aperture: 0.0008, maxblur: 0.006, ...look, focus: look.focus ?? cam.position.distanceTo(tgt), t: gt });
    qa(id, sc, cam, { details: typeof details === 'function' ? details() : details, capOK: look.capOK || [], grips: look.grips || [] });
  };
  const dirOf = (yaw, pitch) => V3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const pose = (pts, yaw, pitch, fov, box, roll = 0) => fitCam({ pts, dir: dirOf(yaw, pitch), fov, box, roll });
  const orbit = (pts, [y0, y1], [p0, p1], fov, box0, box1 = box0, roll = 0) => { const a = pose(pts, y0, p0, fov, box0, roll), b = pose(pts, y1, p1, fov, box1, roll); return { from: a.pos, to: b.pos, at: a.at, at2: b.at }; };
  const shake = (t, t0, amp = 0.05) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  const person = (p, h, w = 0.34, y = Y) => [V3(p.x, y + 0.02, p.z), V3(p.x, y + h + 0.06, p.z), V3(p.x - w, y + h * 0.55, p.z), V3(p.x + w, y + h * 0.55, p.z)];
  const pan = (g, x, y) => CT.pan2D(g, x, y, { s: 0.85 }), ice = (g, x, y) => CT.iceCream2D(g, x, y, { s: 0.95 }), cof = (g, x, y) => CT.coffee2D(g, x, y, { s: 0.9 });
  const hideProps = () => { [COIN, PEN, LEAF, BUL, GLINT].forEach((o) => { o.visible = false; }); AIR.set(V3(), 0); CONF.set(V3(), 0); IMP.set(V3(), 0); TRAIL.visible = false; };
  const reset = () => { [rex, dam, ...peds].forEach((p) => { p.group.visible = false; p.qaGround = Y; p.qaAir = false; p.qaCropY = null; p.qaMoveOK = false; }); hideProps(); };
  const spinCoin = (p, t, rate = 1) => { COIN.visible = true; COIN.position.copy(p); COIN.rotation.set(t * 9 * rate, t * 2.3 * rate, Math.sin(t * 5) * 0.6); };
  const glint = (p, s, t) => { GLINT.visible = true; GLINT.position.copy(p); const k = 0.75 + 0.25 * Math.abs(Math.sin(t * 9)); GLINT.scale.setScalar(s * k); };
  const DSEAT = V3(6.8, 0.665 - 0.39, 6.0);
  const M = (id, sc, from, to, at, at2, k, look, ppl) => shoot(id, sc, from, to, at, at2, k, look, [], ppl);
  const placePeds = (t, cheer = 0) => { const P = [[-5.6, 1.5], [-6.4, -3.5], [-5.4, -9]]; peds.forEach((p, i) => { p.group.visible = true; const z = P[i][1] + 5 - t * 0.3; p.qaCropY = Y + 0.6;
    p.at(P[i][0], Y, z); p.set({ mood: cheer ? 'happy' : 'neutral', look: [0.4, 0], blink: blink(t, i), legs: cheer ? 'stand' : 'walk', phase: t * 6 + i, armL: cheer ? [100, -110] : [10, 0], armR: cheer ? [100, -110] : (i === 0 ? [40, -100] : [10, 0]), holdR: !cheer && i === 0 ? cof : null, talk: cheer ? 1 : 0, v: 'p' + i + cheer + (cheer ? '' : Math.round(t * 12) % 16) }); }); };
  const seatDamon = (st = {}) => { dam.group.visible = true; dam.at(DSEAT.x, DSEAT.y, DSEAT.z); dam.qaGround = DSEAT.y; dam.qaCropY = DSEAT.y + 0.45; dam.set({ legs: 'sit', mood: 'happy', look: [0, 0], blink: 0, armL: [10, 0], armR: [80, -110], holdR: ice, v: 'dS', ...st }); return V3(DSEAT.x, DSEAT.y, DSEAT.z); };
  const T0 = C.TARGET.clone();

  // ══ S01 · "Rex thinks this ONE coin is about to kill him." ══ frame 1
  { const s0 = cut(0);
    add({ id: 'S01', at: s0, note: 'frame 1: sunny downtown street; Rex sprints toward us in a knight helmet holding a frying pan over his head, screaming; high above, one coin tumbles down the glass skyscraper; everyone else is calm', draw(lt, d, t, blit) {
      gt = t; reset(); placePeds(t); rex.group.visible = true; const P = mix(V3(5.4, Y, -6.6), V3(5.6, Y, -3.7), clamp(lt / 2.85)); rex.qaCropY = Y + 0.7;
      rex.at(P.x, Y, P.z); rex.set({ mood: 'shock', look: [0, 0], blink: 0, talk: 1, legs: 'run', phase: t * 13, armL: [100, -110], armR: [100, -110], holdR: pan, lean: Math.round(Math.sin(t * 13) * 4), v: 'r1' + Math.round(t * 13 * 3) % 19 });
      const from = V3(4.7, 1.0, P.z + 3.3 - lt * 0.25), at = V3(6.3, 3.4, P.z - 6);
      { const fw = at.clone().sub(from).normalize(), rt = fw.clone().cross(V3(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
        const cp = from.clone().addScaledVector(fw, 1.25).addScaledVector(up, 0.36 - lt * 0.05).addScaledVector(rt, -0.13); spinCoin(cp, t, 0.35); glint(cp.clone().addScaledVector(fw, -0.02), 0.12, t); }
      M('S01', cs, from, from, at, at, 0, { ...SUN, fov: 62, aperture: 0.0006 }, [rex, ...peds]); blit();
    } });
    cue(0.05, 'whoosh', { gain: 0.3 }); [0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4].forEach((o) => cue(o, 'tock', { gain: 0.12 })); }

  // ══ S02 · "It's falling from a SKYSCRAPER!" ══
  { const s0 = cut(1);
    add({ id: 'S02', at: s0, note: 'low angle: Rex in the foreground points straight up; the glass skyscraper soars into the sunrise sky with the coin glinting high up', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; const P = V3(5.6, Y, -3.6); rex.at(P.x, Y, P.z); rex.qaCropY = Y + 1.0; const tk = Math.round(Math.abs(Math.sin(t * 14)));
      rex.set({ mood: 'shock', look: [0.3, -0.9], blink: 0, talk: tk, armL: [10, 0], armR: [160, -10], lean: -4, v: 'r2' + tk });
      const cp = V3(7.0, 17 - lt * 1.5, -12); spinCoin(cp, t); glint(cp, 2.6, t);
      M('S02', cs, V3(4.95, 0.8, -2.0), V3(5.0, 0.75, -2.15), V3(6.5, 6.0, -8.1), V3(6.6, 6.8, -8.3), mv(lt, d), { ...SUN, fov: 70, focus: 1.7, aperture: 0.0005 }, [rex]); blit();
    } });
    cue(Wd('SKYSCRAPER', 1) - 0.1, 'whoosh', { gain: 0.3 }); }

  // ══ S03 · "It'll go straight through my head!" ══
  { const s0 = cut(2);
    add({ id: 'S03', at: s0, note: 'close on Rex crouching under his frying pan, eyes huge, yelling', draw(lt, d, t, blit) {
      gt = t; reset(); placePeds(t); rex.group.visible = true; const P = V3(5.6, Y, -3.6); rex.at(P.x, Y, P.z); rex.qaCropY = Y + 0.8; const tk = Math.round(Math.abs(Math.sin(t * 15)) * 3), sh = Math.round(Math.sin(t * 40) * 2);
      rex.set({ mood: 'shock', look: [0, -0.3], blink: 0, talk: tk / 3, armL: [100, -110], armR: [100, -110], holdR: pan, bob: 18, lean: sh, v: 'r3' + tk + sh });
      { const cp = V3(5.6, 2.75 - lt * 0.3, -3.55); spinCoin(cp, t, 0.6); glint(cp, 0.3, t); }
      M('S03', cs, V3(4.2, 1.35, -1.0), V3(4.6, 1.4, -1.6), V3(5.6, 1.7, -3.6), V3(5.6, 1.75, -3.6), mv(lt, d), { ...SUN, fov: 46, aperture: 0.0016 }, [rex, ...peds]); blit();
    } }); }

  // ══ S04 · "WRONG!" ══
  { const s0 = cut(3), ww = Wd('WRONG', 3);
    add({ id: 'S04', at: s0, note: 'Damon, sitting on a bench with an ice cream, yells "WRONG!" into the lens; camera slams in', draw(lt, d, t, blit) {
      gt = t; reset(); const P = seatDamon({ mood: 'angry', talk: 1, armL: [100, -110], armR: [100, -110], v: 'd4' });
      const dk = V3(0, shake(t, ww + 0.03, 0.03), shake(t, ww, 0.05));
      const k = eio(clamp(lt / 0.3)); M('S04', cs, V3(4.6, 1.1, 7.3).add(dk), V3(5.5, 1.05, 6.75).add(dk), V3(6.9, 1.12, 5.95), V3(6.9, 1.14, 5.95), k, { ...SUN, fov: 46, aperture: 0.0018 }, [dam]); blit();
    } });
    cue(ww, 'slam', { gain: 0.5 }); }

  // ══ S05 · "A coin is so flat and light that the air slows it right down." ══
  { const s0 = cut(4);
    add({ id: 'S05', at: s0, note: 'macro close-up: the gold coin tumbling slowly in front of the skyscraper glass (blurred), white air streaks rushing up past it', draw(lt, d, t, blit) {
      gt = t; reset(); const cp = V3(6.9, 20 - lt * 0.5, -11.8); spinCoin(cp, t, 0.45);
      const from = cp.clone().add(V3(-0.7, 0.05, 0.55)), to = cp.clone().add(V3(-0.5, 0.0, 0.4));
      shoot('S05', cs, from, to, cp.clone().add(V3(0, 0.08, 0)), cp.clone().add(V3(0, 0.08, 0)), mv(lt, d), { ...SUN, fov: 40, aperture: 0.004, maxblur: 0.014, pre: (cm) => AIR.set(cp, 1, t, cm) }, []); blit();
    } });
    cue(cut(4) + 0.1, 'whoosh', { gain: 0.25 }); }

  // ══ S06 · "Instead of shooting down like a bullet..." ══
  { const s0 = cut(5);
    add({ id: 'S06', at: s0, note: 'a brass bullet-shaped streak rockets straight down past the glass, nose first, with speed lines (what the myth imagines)', draw(lt, d, t, blit) {
      gt = t; reset(); const y0 = 21.5, cp = V3(6.9, y0 - lt * 2.2, -11.8); BUL.visible = true; BUL.position.copy(cp); BUL.rotation.set(Math.PI, 0, 0);
      const at = cp.clone().add(V3(0, 0.05, 0)), from = at.clone().add(V3(-1.2, 0.1, 0.9));
      shoot('S06', cs, from, from, at, at, 0, { ...SUN, fov: 44, aperture: 0.003, maxblur: 0.012, pre: (cm) => setTrail(cp, 1, cm, 1.4) }, []); blit();
    } });
    cue(cut(5) + 0.1, 'zip', { gain: 0.35 }); }

  // ══ S07 · "it flips and flutters... like a leaf." ══
  { const s0 = cut(6);
    add({ id: 'S07', at: s0, note: 'the coin flips and drifts side to side next to an autumn leaf doing exactly the same, both floating down slowly', draw(lt, d, t, blit) {
      gt = t; reset(); const base = V3(6.6, 18 - lt * 0.45, -11.4);
      const cp = base.clone().add(V3(-0.12 + Math.sin(t * 3.2) * 0.1, 0, 0)); spinCoin(cp, t, 0.6);
      LEAF.visible = true; LEAF.position.copy(base.clone().add(V3(0.2 + Math.sin(t * 3.2 + 1.2) * 0.08, 0.12, 0.1))); LEAF.rotation.set(Math.sin(t * 3) * 0.9, t * 1.5, Math.sin(t * 3.2) * 0.8);
      const at = base.clone().add(V3(0.04, 0.05, 0)), from = at.clone().add(V3(-0.5, 0.1, 1.7)), to = at.clone().add(V3(-0.4, 0.05, 1.6));
      shoot('S07', cs, from, to, at, at, mv(lt, d), { ...SUN, fov: 44, aperture: 0.003, maxblur: 0.012 }, []); blit();
    } });
    cue(cut(6) + 0.2, 'slide', { dur: 0.8, gain: 0.2 }); }

  // ══ S08 · "And here's the funny part..." ══
  { const s0 = cut(7);
    add({ id: 'S08', at: s0, note: 'Damon leans in on the bench with a sly grin, ice cream in hand', draw(lt, d, t, blit) {
      gt = t; reset(); const P = seatDamon({ mood: 'sly', lean: 5, v: 'd8' });
      M('S08', cs, V3(5.0, 1.0, 4.6), V3(5.35, 1.0, 4.95), V3(6.9, 1.12, 6.0), V3(6.9, 1.12, 6.0), mv(lt, d), { ...SUN, fov: 42, aperture: 0.0018 }, [dam]); blit();
    } }); }

  // ══ S09 · "getting hit by one feels like... a flick on the forehead." ══
  { const s0 = cut(8), wf = Wd('flick', 8);
    add({ id: 'S09', at: s0, note: 'Damon (standing now, ice cream in one hand) reaches up and flicks Rex on the forehead; Rex blinks', draw(lt, d, t, blit) {
      gt = t; reset(); const DP = V3(6.5, Y, 4.32), RP = V3(6.5, Y, 3.75); dam.group.visible = true; rex.group.visible = true; dam.at(DP.x, Y, DP.z); rex.at(RP.x, Y, RP.z); dam.qaMoveOK = lt < 0.3; /* Damon got up off the bench across the cut */ dam.qaCropY = rex.qaCropY = Y + 0.7;
      const hit = t > wf - 0.05, reach = clamp((t - wf + 0.5) / 0.4);
      dam.set({ mood: 'sly', look: [-0.6, -0.4], blink: 0, armR: [10, 0], armL: reach > 0.5 ? [150, -10] : [30, -90], holdR: ice, v: 'd9' + (reach > 0.5) });
      rex.set({ mood: hit ? 'shock' : 'worried', look: [0.5, 0.3], blink: hit && t < wf + 0.25 ? 1 : 0, armL: [10, 0], armR: [10, 0], holdR: pan, bob: 80, lean: hit ? -3 : 6, v: 'r9' + hit + (hit && t < wf + 0.25) });
      const dk = V3(0, 0, shake(t, wf, 0.02));
      M('S09', cs, V3(3.1, 1.2, 4.1).add(dk), V3(3.35, 1.2, 4.15).add(dk), V3(6.5, 1.95, 4.05), V3(6.5, 1.95, 4.05), mv(lt, d), { ...SUN, fov: 50, aperture: 0.0014 }, [dam, rex]); blit();
    } });
    cue(Wd('flick', 8), 'tock', { gain: 0.4 }); }

  // ══ S10 · "So what WOULD actually hurt?" ══
  { const s0 = cut(9);
    add({ id: 'S10', at: s0, note: 'Rex rubs his forehead and looks up at the tower, puzzled', draw(lt, d, t, blit) {
      gt = t; reset(); const RP = V3(6.5, Y, 3.75); rex.group.visible = true; rex.at(RP.x, Y, RP.z); rex.qaCropY = Y + 0.8;
      rex.set({ mood: 'worried', look: [0.2, -0.7], blink: blink(t), armL: [10, 0], armR: [125, -140], holdL: pan, v: 'r10' });
      M('S10', cs, V3(4.5, 0.7, 6.3), V3(4.6, 0.6, 6.0), V3(6.7, 2.7, 3.0), V3(6.75, 3.0, 2.7), mv(lt, d), { ...SUN, fov: 55, focus: 3.2 }, [rex]); blit();
    } }); }

  // ══ S11 · "Something heavy and pointy... like a pen." ══
  { const s0 = cut(10);
    add({ id: 'S11', at: s0, note: 'macro: a pen hangs tip-down in front of the glass, the camera slides along it from the cap to its sharp metal tip', draw(lt, d, t, blit) {
      gt = t; reset(); const pp = V3(6.9, 19.2 - lt * 0.15, -11.8); PEN.visible = true; PEN.position.copy(pp); PEN.rotation.set(0.12, t * 0.6, 0.08);
      const at0 = pp.clone().add(V3(0, 0.12, 0)), at1 = pp.clone().add(V3(0, -0.16, 0));
      shoot('S11', cs, at0.clone().add(V3(-0.45, 0.05, 0.35)), at1.clone().add(V3(-0.35, -0.02, 0.3)), at0, at1, mv(lt, d), { ...SUN, fov: 40, aperture: 0.004, maxblur: 0.014 }, []); blit();
    } }); }

  // ══ S12 · "It can drop like an arrow, WAY faster." ══
  { const s0 = cut(11), ww = Wd('WAY', 11);
    add({ id: 'S12', at: s0, note: 'side by side against the glass: the coin drifts down slowly while the pen shoots past it like an arrow, tip first, with speed lines', draw(lt, d, t, blit) {
      gt = t; reset(); const base = V3(6.8, 17.5, -11.6);
      const cp = base.clone().add(V3(-0.18 + Math.sin(t * 3) * 0.06, -lt * 0.3, 0)); spinCoin(cp, t, 0.6);
      const ta = Wd('arrow', 11) - 0.1, fall = Math.max(0, t - ta), pp = base.clone().add(V3(0.2, 0.42 - fall * fall * 4.5 - fall * 1.2, 0)); PEN.visible = pp.y > base.y - 1.6; PEN.position.copy(pp); PEN.rotation.set(0, 0, 0);
      const at = base.clone().add(V3(0.01, -0.25, 0)), from = at.clone().add(V3(-0.5, 0.1, 2.2));
      const dk = V3(shake(t, ww - 0.05, 0.03), 0, 0);
      shoot('S12', cs, from.clone().add(dk), from.clone().add(dk), at, at, 0, { ...SUN, fov: 46, aperture: 0.002, maxblur: 0.01, pre: (cm) => { if (fall > 0 && PEN.visible) setTrail(pp, 1, cm, 0.9); } }, []); blit();
    } });
    cue(Wd('arrow', 11) - 0.05, 'zip', { gain: 0.35 }); cue(Wd('WAY', 11) - 0.05, 'zip', { gain: 0.45 }); }

  // ══ S13 · "So Rex survives the coin..." ══
  { const s0 = cut(12), tk = Wd('tink', 13);
    add({ id: 'S13', at: s0, note: 'Rex stands on the red target, eyes squeezed shut, arm up; the coin flutters down right above his helmet', draw(lt, d, t, blit) {
      gt = t; reset(); placePeds(t); rex.group.visible = true; rex.at(T0.x, Y, T0.z); rex.qaCropY = Y + 0.8; const bb = Math.round(Math.sin(t * 30) * 3);
      rex.set({ mood: 'worried', look: [0, -0.4], blink: 1, armL: [120, -110], armR: [10, 0], holdR: pan, bob: bb, v: 'r13' + bb });
      const hy = Y + 1.82; const cp = V3(T0.x + Math.sin(t * 3) * 0.1, hy + Math.max(0, (tk - t)) * 1.6, T0.z); spinCoin(cp, t, 0.6); glint(cp, 0.6, t);
      M('S13', cs, V3(4.4, 1.3, -10.1), V3(4.55, 1.3, -10.3), V3(6.0, 2.05, -12), V3(6.0, 2.15, -12), mv(lt, d), { ...SUN, fov: 52, focus: 2.6 }, [rex, ...peds]); blit();
    } }); }

  // ══ S14 · "tink." ══
  { const s0 = cut(13), tk = Wd('tink', 13);
    add({ id: 'S14', at: s0, note: 'close: the coin bounces off Rex\'s steel helmet with a flash of light and spins away; Rex opens his eyes', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; rex.at(T0.x, Y, T0.z); rex.qaCropY = Y + 1.2; const after = t > tk;
      rex.set({ mood: after ? 'shock' : 'worried', look: [0, -0.5], blink: after ? 0 : 1, armL: [120, -110], armR: [10, 0], holdR: pan, v: 'r14' + after });
      const head = V3(T0.x, Y + 1.64, T0.z), u = clamp((t - tk) / 0.6); const cp = after ? head.clone().add(V3(u * 0.7, Math.sin(u * Math.PI) * 0.5 + 0.05, 0.1)) : head.clone().add(V3(0, (tk - t) * 2.0 + 0.04, 0.05));
      spinCoin(cp, t, 1.4); if (after && t < tk + 0.25) glint(head.clone().add(V3(0.02, 0.1, 0.12)), 0.5, t);
      const dk = V3(0, shake(t, tk, 0.015), 0);
      M('S14', cs, V3(4.6, 1.55, -10.6).add(dk), V3(4.7, 1.55, -10.75).add(dk), V3(6.0, 1.75, -12), V3(6.0, 1.75, -12), mv(lt, d), { ...SUN, fov: 40, aperture: 0.0016 }, [rex]); blit();
    } });
    cue(Wd('tink', 13), 'pop', { gain: 0.35 }); }

  // ══ S15 · "He celebrates like he just won the World Cup..." ══
  { const s0 = cut(14);
    add({ id: 'S15', at: s0, note: 'Rex leaps with both arms up, the frying pan held high like a trophy, confetti raining down; the pedestrians cheer', draw(lt, d, t, blit) {
      gt = t; reset(); placePeds(t, 1); rex.group.visible = true; const j = Math.abs(Math.sin(t * 5)); rex.at(T0.x, Y + Math.round(j * 6) * 0.04, T0.z); rex.qaAir = j > 0.15;
      rex.set({ mood: 'laugh', look: [0, -0.2], blink: 0, talk: 1, legs: 'stand', armL: [100, -110], armR: [100, -110], holdR: pan, v: 'r15' + Math.round(j * 6) });
      CONF.set(V3(T0.x, Y, T0.z + 0.6), 1, t);
      const c = orbit([...person(T0, 1.6, 0.5), V3(T0.x, Y + 2.3, T0.z)], [0.25, 0.15], [0.02, 0.0], 50, [100, 900, 980, 1880]);
      const k = mv(lt, d); shoot('S15', cs, c.from, c.to, c.at, c.at2, k, { ...SUN, fov: 50 }, [], [rex, ...peds]); blit();
    } });
    cue(cut(14) + 0.1, 'pop', { gain: 0.3 }); cue(cut(14) + 0.5, 'pop', { gain: 0.25 }); }

  // ══ S16 · "then a pen lands right next to his foot." ══
  { const s0 = cut(15), wf = Wd('lands', 15) + 0.12;
    add({ id: 'S16', at: s0, note: 'low close on Rex on the target: a pen shoots down and THUNKS into the paving right beside his foot, cracking it; he freezes mid-celebration', draw(lt, d, t, blit) {
      gt = t; reset(); rex.group.visible = true; rex.at(T0.x, Y, T0.z); const hit = t > wf;
      rex.set({ mood: hit ? 'shock' : 'laugh', look: [0.4, 0.6], blink: 0, armL: [100, -110], armR: [100, -110], holdR: pan, v: 'r16' + hit });
      const spot = V3(T0.x + 0.22, Y, T0.z + 0.18); PEN.visible = true;
      if (hit) { PEN.position.copy(spot).add(V3(0, 0.16, 0)); PEN.rotation.set(0.12 + Math.sin((t - wf) * 40) * 0.05 * Math.max(0, 1 - (t - wf) * 2), 0, 0.15); IMP.set(spot.clone().add(V3(0, 0.003, 0)), clamp((t - wf) / 0.8), t); }
      else { PEN.position.copy(spot).add(V3(0, 0.16 + (wf - t) * 9, 0)); PEN.rotation.set(0.12, 0, 0.15); }
      const dk = V3(0, shake(t, wf + 0.03, 0.03), shake(t, wf, 0.04));
      M('S16', cs, V3(4.3, 0.5, -9.9).add(dk), V3(4.45, 0.45, -10.1).add(dk), V3(6.2, 0.75, -11.9), V3(6.2, 0.75, -11.9), mv(lt, d), { ...SUN, fov: 52, aperture: 0.0014, pre: (cm) => { if (!hit) setTrail(PEN.position.clone().add(V3(0, -0.19, 0)), 1, cm, 1.2); } }, [rex]); blit();
    } });
    cue(Wd('lands', 15) + 0.12, 'thud', { gain: 0.5 }); cue(Wd('lands', 15) + 0.12, 'slam', { gain: 0.25 }); }

  // ══ S17 · "Wrong thing to be scared of." ══
  { const s0 = cut(16) - 0.5;
    add({ id: 'S17', at: s0, note: 'Damon on the bench, ice cream in hand, smirks at us. Hard cut.', draw(lt, d, t, blit) {
      gt = t; reset(); const tkk = Math.round(Math.abs(Math.sin(t * 14))); const P = seatDamon({ mood: 'smug', look: [0.1, -0.1], talk: t > 37.1 && t < 38.4 ? tkk * 0.6 : 0, v: 'd17' + tkk });
      M('S17', cs, V3(4.9, 1.0, 7.2), V3(5.3, 1.0, 6.95), V3(6.9, 1.12, 6.0), V3(6.9, 1.12, 6.0), mv(lt, d), { ...SUN, fov: 42, aperture: 0.002 }, [dam]); blit();
    } }); }

  window.CAMS = {};
  return { shots: S, cues: CUES };
}
