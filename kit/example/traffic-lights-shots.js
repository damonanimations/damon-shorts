// HOW DO TRAFFIC LIGHTS KNOW YOU'RE WAITING? — the shot list (Tall Tale 3D, premium pass + QA gate).
// A shot: { id, at, note, trans, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
// Running gag: a cyclist waits at the red light the loop can't feel; he gets bored, makes tea, grows a mustache, falls asleep
// (and sleeps right through the car's green).
// Bookend: S01's camera again at night, the light green and the cyclist (mustache and all) finally on his way.
// Every shot calls qa() (via shoot) right after it renders: see core/qa.js and `node tools/capture.mjs qa`.
import * as THREE from 'three';
import { clamp, lerp, eo, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as J from './core/junction.js';
import { Toon, PROPS } from './core/toon.js';
import { qa, fitCam, markToon, corners } from './core/qa.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * eio(u); };   // steady glide: never parks
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  rider: { body: '#E8734A', pattern: 'stripes', patCol: '#F2C230', hat: 'beanie', hatCol: '#2E8A5A', neck: 'scarf', neckCol: '#F2C230', extra: [] },
};
// a big, clear thumbs-up (fist + thumb) drawn in the hand
const THUMB = (g, x, y) => { g.save(); g.translate(x, y - 40); g.scale(1.5, 1.5); g.fillStyle = '#F7F7FA'; g.strokeStyle = '#1F1C33'; g.lineWidth = 6;
  g.beginPath(); g.roundRect(-30, -10, 60, 52, 16); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-30, -58, 24, 58, 12); g.fill(); g.stroke();
  g.lineWidth = 4; [6, 20].forEach((yy) => { g.beginPath(); g.moveTo(-4, yy); g.lineTo(26, yy); g.stroke(); }); g.restore(); };
const dirOf = (yaw, pitch) => V3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'cut', ...o }), o),   // QA gate c: hard cuts (every change here involves a character or key detail)
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  // ── the set ──
  const X = J.junction(E), sc = X.scene, LP = J.LOOP;
  const car = J.toyCar('#D8343F'); car.rotation.y = Math.PI; sc.add(car); car.name = 'car';
  const bk = J.bike('#F2C230'); sc.add(bk); bk.name = 'bike';
  const kid = markToon(new Toon({ ...LOOK.kid, extra: [...LOOK.kid.extra] }, { height: 1.4 }), { ground: 0.15 }); kid.qaName = 'Damon'; sc.add(kid.group);
  const rider = markToon(new Toon({ ...LOOK.rider, extra: [] }, { height: 1.75 }), { ground: 0 }); rider.qaName = 'cyclist'; sc.add(rider.group);
  const carMats = []; car.traverse((o) => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => carMats.push(m)); } });
  X.loop.decal.renderOrder = 2;   // fix: draw the saw-cut decal after the (transparent-capable) road from every side
  const ghostCar = (k) => carMats.forEach((m) => { const tr = k < 0.999; if (m.transparent !== tr) m.needsUpdate = true; m.transparent = tr; m.opacity = k; m.depthWrite = !tr; });   // x-ray see-through car
  const fill = new THREE.PointLight('#FFC88A', 0, 6, 1.5); sc.add(fill);                       // warm key on Damon (a shop-window spill)
  const DUSK = { tint: 0.4, tintCol: '#2A2350', bloom: 0.45, bloomThreshold: 0.75 };
  const NIGHT = { tint: 0.55, tintCol: '#1D2A6B', bloom: 0.6, bloomThreshold: 0.7, exposure: 1.15 };
  const XRAY = { tint: 0.45, tintCol: '#1D2A6B', bloom: 0.7, bloomThreshold: 0.6, exposure: 1.2, aperture: 0, ink: 0.5 };

  // ── timelines (pure functions of film time) ──
  const tGreen1 = Wd('waiting', 10) + 0.05, tRed2 = L(13) - 0.04, tGreen2 = Wd('it', 17) - 0.1;   // fix (review 6): stays red through "can't see you at all", green from the payoff shot
  const lightAt = (t) => (t < tGreen1 ? 'red' : t < tRed2 ? 'green' : t < tGreen2 ? 'red' : 'green');
  const tArrive0 = L(6) - 0.05, tArrive1 = Wd('top', 6) + 0.35, tGo = tGreen1 + 0.5, CARZ = 2.75;
  const carZ = (t) => (t < tArrive0 ? 60 : t < tArrive1 ? lerp(8.2, CARZ, eo(clamp((t - tArrive0) / (tArrive1 - tArrive0)))) : t < tGo ? CARZ : CARZ - 5.0 * (t - tGo) ** 2 - 2.0 * (t - tGo));
  const carOn = (t) => t >= tArrive0 && t < tRed2;
  const squashAt = (t, z = carZ(t)) => (carOn(t) ? clamp(1 - Math.abs(z - LP.z) / 3.2) : 0);
  // the cyclist: where he and his bike are, and how fed up he is (the running gag)
  const RID = { x: 2.95, z: 1.15 }, BIKE = { x: 2.3, z: 2.0 };   // fix (review 5): bike parked clear of the lead-in cut (z 3.3) so no glow crosses its tyres
  const gag = (t) => (t < L(3) ? 0 : t < L(6) ? 1 : t < L(9) ? 2 : t < tGreen1 ? 3 : t < tRed2 ? 4 : 5);
  // fix (review 7): the mustache is first seen in S14, after the long wait
  const riderSet = (t, over = {}) => {
    const g = gag(t), m = g >= 5; if (rider.look.extra.includes('mustache') !== m) rider.restyle({ extra: m ? ['mustache'] : [] });
    const st = [
      { mood: 'worried', look: [-0.3, -0.8], armL: [15, 10], armR: [15, 10] },
      { mood: 'tired', armR: [20, 10], armL: [15, 10], look: [-0.4, -0.6] },
      { mood: 'sad', armL: [20, 10], armR: [20, 10], look: [-0.3, -0.8], sweat: 1 },
      { mood: 'tired', blink: 1, armL: [12, 8], armR: [12, 8], lean: -4 },
      { mood: 'tired', blink: 1, armL: [12, 8], armR: [12, 8], lean: -4 },                       // sleeps right through the car's green
      { mood: 'sad', armL: [20, 10], armR: [20, 10], look: [-0.3, -0.8] },
    ][g];
    rider.set({ blink: blink(t, 1.1), ...st, ...over }); return g;
  };
  const place = (t, { riderAt, bikeAt, bikeRot = Math.PI } = {}) => {
    const z = carZ(t); car.visible = carOn(t) && z > -30 && z < 30; car.position.set(0, 0, z); car.rotation.y = Math.PI; car.roll(-z); car.lights(1);
    if (t > tGo) { const sd = CARZ - z, R = 3, s1 = CARZ + 4;                       // straight to mid-junction, then a right turn into the cross street
      if (sd > s1) { const a = Math.min(Math.PI / 2, (sd - s1) / R), ex = Math.max(0, sd - s1 - R * Math.PI / 2);
        car.position.set(R - R * Math.cos(a) + ex, 0, -4 - R * Math.sin(a)); car.rotation.y = Math.PI - a; car.visible = car.position.x < 40; } }
    const st = lightAt(t); X.over.set(st);
    let rx = RID.x, rz = RID.z, bx = BIKE.x, bz = BIKE.z;
    if (riderAt) [rx, rz] = riderAt; if (bikeAt) [bx, bz] = bikeAt;
    rider.at(rx, 0, rz); bk.position.set(bx, 0, bz); bk.rotation.y = bikeRot;
    const lv = rz > -20; rider.group.visible = lv; bk.visible = lv;
    X.loop.wire.update(t, 1 + squashAt(t) * 1.5, squashAt(t) > 0.3 ? '#FFB3D8' : '#CFFBFF');
    X.loop.field.set({ on: X.isX ? 1 : 0, squash: squashAt(t), t }); X.loop.wire.hot(squashAt(t)); X.loop.wire.cu.emissiveIntensity = 1.4;
    X.camCone.visible = X.radCone.visible = false; X.cab.open(0); X.cab.screen({ status: squashAt(t) > 0.4 ? 'CAR!' : 'EMPTY', hot: squashAt(t), t });
    X.loop.decal.set({ trace: 0, glow: 0 }); fill.intensity = 0; X.loop.wire.dots.visible = true;
  };

  // ── camera ──
  const shoot = (id, from, to, at, at2, k, look = {}, focus, details = []) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
    [kid, rider].forEach((p) => p.face(cam));
    E.render(sc, cam, { bloom: 0.35, aperture: 0.0008, maxblur: 0.006, ...look, focus: focus ?? cam.position.distanceTo(tgt), t: gt });
    const own = typeof details === 'function' ? details() : details;
    const opt = [D('signal head', headPts(X.over), X.over), { ...D('cabinet', cabBody(), X.cab), dressing: true }];
    if (bk.visible) opt.push(D('bike', bikePts(), bk)); if (car.visible) opt.push({ ...D('car', carPts(), car), dressing: t => true, exits: true });
    qa(id, sc, cam, { details: [...own, ...opt.filter((o) => !own.some((d) => d.name === o.name)).map((o) => ({ ...o, optional: true }))] });
  };
  // a solved pair of camera poses (start/end) that keep the subject points in the safe box below the captions
  const pose = (pts, yaw, pitch, fov, box) => fitCam({ pts, dir: dirOf(yaw, pitch), fov, box });
  const orbit = (pts, [y0, y1], [p0, p1], fov, box0, box1 = box0) => { const a = pose(pts, y0, p0, fov, box0), b = pose(pts, y1, p1, fov, box1); return { from: a.pos, to: b.pos, at: a.at, at2: b.at }; };
  const shake = (t, t0, amp = 0.05) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };

  // points for framing and detail checks
  const DAM = V3(4.7, 0.15, 3.4), DAM14 = V3(5.2, 0.15, 3.4);   // DAM14: S14 only, clear of the signal pole behind him
  const person = (p, h, w = 0.32) => [V3(p.x, p.y + 0.02, p.z), V3(p.x, p.y + h + 0.08, p.z), V3(p.x - w, p.y + h * 0.55, p.z), V3(p.x + w, p.y + h * 0.55, p.z)];
  const loopPts = () => J.loopPath(0.01).filter((_, i) => i % 2 === 0);
  const headPts = (h) => { h.updateWorldMatrix(true, true); return [[-0.2, 0.6], [0.2, 0.6], [-0.2, -0.6], [0.2, -0.6]].map(([x, y]) => V3(x, y, 0.16).applyMatrix4(h.matrixWorld)); };
  const bikePts = () => { bk.updateWorldMatrix(true, true); return [V3(0, 0.05, -0.75), V3(0, 0.05, 0.8), V3(0, 1.0, 0.33), V3(0, 0.95, -0.22)].map((p) => p.applyMatrix4(bk.matrixWorld)); };
  const carPts = () => corners(car, 0.15);
  const D = (name, pts, obj) => ({ name, pts, obj });
  const cabBody = () => { X.cab.updateWorldMatrix(true, true); const o = []; for (const x of [-0.45, 0.45]) for (const y of [0.02, 1.45]) for (const z of [-0.28, 0.28]) o.push(V3(x, y, z).applyMatrix4(X.cab.matrixWorld)); return o; };
  const bikeAt = (x, z, rot) => { const m = new THREE.Matrix4().makeRotationY(rot).setPosition(x, 0, z); return [V3(0, 0.05, -0.75), V3(0, 0.05, 0.8), V3(0, 1.0, 0.33), V3(0, 0.95, -0.22)].map((p) => p.applyMatrix4(m)); };

  // ══ 1 · "How does a traffic light know you're waiting at it?" ══
  const S01 = orbit([...person(DAM, 1.4, 0.4), ...headPts(X.over), ...bikeAt(BIKE.x, BIKE.z, Math.PI)], [0.36, 0.47], [-0.2, -0.2], 62, [90, 150, 990, 1860]);
  { const s0 = cut(0), ww = Wd('waiting', 0);
    add({ id: 'S01', at: s0, note: 'dusk crossroads, low wide lens: Damon on the corner under the red light; a cyclist waits at the line, nothing happens', draw(lt, d, t, blit) {
      gt = t; X.mode('dusk'); place(t); kid.group.visible = true; kid.at(DAM.x, DAM.y, DAM.z); riderSet(t);
      fill.position.set(DAM.x + 1.2, 1.8, DAM.z + 1.5); fill.intensity = 2.5;
      kid.set({ mood: t > ww ? 'shock' : 'worried', look: t > ww ? [-0.9, 0.2] : [-0.4, -0.9], armL: t > ww ? [95, 70] : [20, 10], armR: t > ww ? [95, 70] : [20, 10], blink: blink(t) });
      const k = mv(lt, d); shoot('S01', S01.from, S01.to, S01.at, S01.at2, k, { ...DUSK, fov: 62 }, undefined, () => [D('signal head', headPts(X.head), X.head)]); blit();
    } });
    cue(s0 + 0.05, 'whoosh', { gain: 0.35 }); cue(Wd('light', 0), 'tock', { gain: 0.4 }); cue(ww, 'boing', { gain: 0.5 }); }

  // ══ 2 · "See, look down at the road," ══
  const S02 = orbit([...person(DAM, 1.4), ...person(V3(RID.x, 0, RID.z), 1.75, 0.45), V3(1.0, 0, 1.3), V3(1.0, 0, 3.9)], [0.55, 0.75], [0.18, 0.3], 58, [80, 930, 1000, 1770]);
  { const s0 = cut(1), wd = Wd('down', 1);
    add({ id: 'S02', at: s0, note: 'Damon points down at the road; the camera cranes up and tilts down to the road surface', draw(lt, d, t, blit) {
      gt = t; X.mode('dusk'); place(t); kid.group.visible = true; kid.at(DAM.x, DAM.y, DAM.z); riderSet(t);
      fill.position.set(DAM.x + 1.2, 1.8, DAM.z + 1.5); fill.intensity = 2.5;
      kid.set({ mood: 'smug', look: [-0.6, 0.9], armL: [38, -25], armR: [20, 10], blink: blink(t) });
      const k = mv(lt, d); shoot('S02', S02.from, S02.to, S02.at, S02.at2, k, { ...DUSK, fov: 58 }); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wd, 'pop', { gain: 0.4 }); }

  // ══ 3 · "at that thin rectangle cut into it." ══
  const S03 = orbit([...loopPts(), V3(LP.x - 1.2, 0, LP.z), V3(LP.x + 1.2, 0, LP.z)], [0.0, 0.3], [1.25, 1.32], 50, [80, 940, 1000, 1760], [130, 1000, 950, 1720]);
  { const s0 = cut(2), wr = Wd('rectangle', 2);
    add({ id: 'S03', at: s0, trans: 'cut', note: 'looking straight down on the road: the thin saw-cut rectangle; a glow races round it on "rectangle"', draw(lt, d, t, blit) {
      gt = t; X.mode('dusk'); place(t); kid.group.visible = false;
      X.loop.decal.set({ trace: 1.0 * eio(clamp((t - wr) / 0.9)), glow: 0.6 * clamp((t - wr) / 0.3) });
      const k = mv(lt, d); shoot('S03', S03.from, S03.to, S03.at, S03.at2, k, { ...DUSK, fov: 50, aperture: 0 }, undefined, () => [D('loop cuts', loopPts(), X.loop.decal)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wr, 'sparkle', { gain: 0.5 }); }

  // ══ 4 · "Hidden inside is a loop of wire." ══
  const S04 = orbit([...J.loopPath(-0.06)], [0.5, 0.75], [0.62, 0.52], 54, [90, 960, 990, 1740]);
  { const s0 = cut(3), wl = Wd('loop', 3);
    add({ id: 'S04', at: s0, note: 'x-ray: the road turns see-through and the copper loop glows in its slot just under the surface', draw(lt, d, t, blit) {
      gt = t; X.mode('xray'); place(t); kid.group.visible = false; X.loop.field.set({ on: 0 });
      X.loop.wire.cu.emissiveIntensity = 0.5 + 1.2 * eo(clamp((t - wl) / 0.4)); X.loop.wire.dots.visible = false;
      const k = mv(lt, d); shoot('S04', S04.from, S04.to, S04.at, S04.at2, k, { ...XRAY, fov: 54 }, undefined, () => [D('wire loop', J.loopPath(-0.06).filter((_, i) => i % 2), X.loop.wire)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wl, 'ding', { gain: 0.4 }); }

  // ══ 5 · "Electricity runs round and round it," ══
  const S05 = orbit([...J.loopPath(-0.06)], [0.4, 0.1], [0.5, 0.42], 54, [90, 980, 990, 1740]);
  { const s0 = cut(4), we = Wd('electricity', 4);
    add({ id: 'S05', at: s0, note: 'x-ray: bright dots of current chase each other round the loop; the camera orbits with them', draw(lt, d, t, blit) {
      gt = t; X.mode('xray'); place(t); kid.group.visible = false; X.loop.field.set({ on: 0 });
      X.loop.wire.cu.emissiveIntensity = 1.4; X.loop.wire.update(t, 1.6 * clamp((t - we + 0.2) / 0.4));
      const k = mv(lt, d); shoot('S05', S05.from, S05.to, S05.at, S05.at2, k, { ...XRAY, fov: 54 }); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(we, 'zip', { gain: 0.4 }); cue(Wd('round', 4), 'tock', { gain: 0.3 }); cue(Wd('and', 4) + 0.24, 'tock', { gain: 0.3 }); }

  // ══ 6 · "making an invisible magnetic field." ══
  const DOME = [V3(LP.x - 1.1, 0, LP.z), V3(LP.x + 1.1, 0, LP.z), V3(LP.x, 0, LP.z - 1.55), V3(LP.x, 0, LP.z + 1.55), V3(LP.x, 1.4, LP.z)];
  const S06 = orbit([...person(DAM, 1.4), ...DOME], [0.72, 0.56], [0.12, 0.08], 56, [70, 950, 1010, 1780]);
  { const s0 = cut(5), wi = Wd('invisible', 5), wm = Wd('magnetic', 5);
    add({ id: 'S06', at: s0, note: 'x-ray, low: glowing see-through domes swell up out of the road over the loop; Damon gasps on "magnetic"', draw(lt, d, t, blit) {
      gt = t; X.mode('xray'); place(t); X.loop.wire.cu.emissiveIntensity = 1.4;
      X.loop.field.set({ on: eo(clamp((t - wi + 0.1) / 1.0)), squash: 0, t });
      kid.group.visible = true; kid.at(DAM.x, DAM.y, DAM.z); fill.position.set(DAM.x - 1.0, 1.6, DAM.z + 1.2); fill.color.set('#9FF3FF'); fill.intensity = 2.0;
      kid.set({ mood: t > wm ? 'shock' : 'happy', look: [-0.9, -0.1], armL: t > wm ? [150, 10] : [20, 10], armR: t > wm ? [150, 10] : [20, 10], blink: blink(t) });
      const k = mv(lt, d); shoot('S06', S06.from, S06.to, S06.at, S06.at2, k, { ...XRAY, fov: 56 }); fill.color.set('#FFC88A'); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wi, 'sparkle', { gain: 0.5 }); cue(wm, 'boing', { gain: 0.45 }); }

  // ══ 7 · "Then a car rolls on top," ══
  const S07 = orbit([V3(-0.95, 0, CARZ - 1.85), V3(0.95, 0, CARZ - 1.85), V3(-0.95, 1.6, CARZ + 1.0), V3(0.95, 1.6, CARZ + 1.0), V3(0, 0, LP.z - 1.3)], [Math.PI - 0.32, Math.PI - 0.12], [0.12, 0.1], 58, [90, 1000, 990, 1760], [80, 970, 1000, 1770]);
  { const s0 = cut(6);
    add({ id: 'S07', at: s0, note: 'dusk, camera low on the road past the stop line: a red toy car rolls toward us, headlights on, and stops right over the cut rectangle', draw(lt, d, t, blit) {
      gt = t; X.mode('night'); place(t); kid.group.visible = false; riderSet(t); X.loop.decal.set({ trace: 2, glow: 0.35 });
      fill.color.set('#FFD9A8'); fill.position.set(-1.6, 3.2, CARZ - 1.0); fill.intensity = 6;
      const k = mv(lt, d), sk = shake(t, tArrive1 - 0.1, 0.03);
      shoot('S07', S07.from.clone().setY(S07.from.y + sk), S07.to.clone().setY(S07.to.y + sk), S07.at, S07.at2, k, { ...NIGHT, fov: 60, aperture: 0.001 }, undefined, () => [D('car', carPts(), car)]); fill.color.set('#FFC88A'); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.35 }); cue(tArrive0 + 0.1, 'slide', { dur: tArrive1 - tArrive0 - 0.1, gain: 0.35 }); cue(tArrive1 - 0.1, 'thud', { gain: 0.4 }); }

  // ══ 8 · "and all that metal disturbs the field," ══
  car.position.set(0, 0, CARZ); const CARP = carPts();
  const S08 = orbit([...CARP, V3(0, 0, LP.z - 1.6), V3(0, 0, LP.z + 1.6)], [-1.6, -1.75], [0.04, 0.03], 54, [60, 1000, 1020, 1800]);
  { const s0 = cut(7), wd = Wd('disturbs', 7);
    add({ id: 'S08', at: s0, note: 'x-ray, camera low at road level beside the car: under it the field is pressed into a flat glowing pancake between the wheels, flaring hot pink and wobbling on "disturbs"', draw(lt, d, t, blit) {
      gt = t; X.mode('xray'); place(t); kid.group.visible = false; X.loop.wire.cu.emissiveIntensity = 1.4; riderSet(t);
      rider.group.visible = false; bk.visible = false;   // fix (review 4): his feet lined up with the bonnet edge from this low angle
      const wk = eo(clamp((t - Wd('metal', 7) + 0.1) / 0.9)); X.loop.field.set({ on: 1, squash: 1, t: t * (1 + 2 * wk), warmK: 0.25 + 0.75 * wk, alpha: 1.6 }); X.loop.wire.hot(wk);
      const k = mv(lt, d), sk = shake(t, wd, 0.04); shoot('S08', S08.from.clone().setY(S08.from.y + sk), S08.to.clone().setY(S08.to.y + sk), S08.at, S08.at2, k, { ...XRAY, fov: 54 }, undefined, () => [D('car', carPts(), car)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wd, 'boing', { gain: 0.4 }); cue(wd + 0.05, 'zip', { gain: 0.3 }); }

  // ══ 9 · "so the signal in the wire changes." ══
  const cabFront = () => { X.cab.updateWorldMatrix(true, true); return [[-0.38, 1.3], [0.38, 1.3], [-0.38, 0.2], [0.38, 0.2]].map(([x, y]) => V3(x, y, -0.2).applyMatrix4(X.cab.matrixWorld)); };
  const S09 = orbit([...CARP, V3(LP.x + LP.w / 2 + 0.1, 0, LP.z + LP.l / 2 - 0.5), V3(3.3, 0, LP.z + LP.l / 2 - 0.5), ...cabFront(), ...person(V3(RID.x, 0, RID.z), 1.75, 0.45), ...headPts(X.over)], [0.42, 0.54], [0.7, 0.66], 60, [70, 120, 1010, 1800]);
  { const s0 = cut(8), wc = Wd('changes', 8);
    add({ id: 'S09', at: s0, note: 'x-ray from above the corner: the loop under the car and its lead-in wire glow pink, current racing to the kerb toward the corner box', draw(lt, d, t, blit) {
      gt = t; X.mode('xray'); place(t); kid.group.visible = false; X.loop.wire.cu.emissiveIntensity = 1.6; riderSet(t); ghostCar(0.3);   // fix (review 5): x-ray car so the loop under it shows
      X.loop.field.set({ on: 1, squash: 1, t: t * 3, warmK: 1 }); X.loop.wire.hot(1); X.loop.wire.update(t, 3, '#FFB3D8');
      const k = mv(lt, d); shoot('S09', S09.from, S09.to, S09.at, S09.at2, k, { ...XRAY, fov: 58, roll: 0.04 }, undefined, () => [D('car', carPts(), car), D('lead-in wire', [V3(LP.x + LP.w / 2 + 0.1, 0, LP.z + LP.l / 2 - 0.5), V3(3.3, 0, LP.z + LP.l / 2 - 0.5)], X.loop.wire), D('corner box', cabFront(), X.cab)]); ghostCar(1); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(Wd('signal', 8), 'zip', { gain: 0.35 }); cue(wc, 'pop', { gain: 0.5 }); }

  // ══ 10 · "A box on the corner feels the change," ══
  const CAB = LP.cab, DAMC = V3(LP.cab.x + 0.95, 0.15, LP.cab.z + 0.5);
  const doorPts = () => { X.cab.updateWorldMatrix(true, true); return [[-0.45, 1.4, 1.15], [-0.45, 0.15, 1.15]].map(([x, y, z]) => V3(x, y, z).applyMatrix4(X.cab.matrixWorld)); };
  const S10 = orbit([...cabFront(), ...doorPts(), ...person(DAMC, 1.4)], [-0.6, -0.35], [0.1, 0.16], 58, [80, 940, 1000, 1770]);
  { const s0 = cut(9), wb = Wd('box', 9), wf = Wd('feels', 9);
    add({ id: 'S10', at: s0, trans: 'cut', note: 'dusk: the teal SIGNAL CONTROL cabinet on the corner swings open; its screen flips from EMPTY to CAR! on "feels"; Damon peeks in', draw(lt, d, t, blit) {
      gt = t; X.mode('night'); place(t); riderSet(t);
      X.cab.open(eo(clamp((t - wb + 0.15) / 0.6))); X.cab.screen({ status: t > wf ? 'CAR!' : 'EMPTY', hot: t > wf ? 1 : 0, t });
      kid.group.visible = true; kid.at(DAMC.x, DAMC.y, DAMC.z); fill.position.set(CAB.x - 0.2, 1.2, CAB.z + 0.9); fill.color.set('#8FF0FF'); fill.intensity = 0.7;
      kid.set({ mood: t > wf ? 'shock' : 'happy', look: [-0.9, 0.1], lean: -6, armL: t > wf ? [70, 30] : [30, 10], armR: t > wf ? [140, 20] : [20, 10], blink: blink(t) });
      const scr = () => { const f = cabFront(); return [f[0], f[1], f[0].clone().setY(f[0].y - 0.5), f[1].clone().setY(f[1].y - 0.5)]; };
      const k = mv(lt, d); shoot('S10', S10.from, S10.to, S10.at, S10.at2, k, { ...NIGHT, fov: 58, aperture: 0 }, undefined, () => (t > wb + 0.6 ? [D('cabinet screen', scr(), X.cab)] : [])); fill.color.set('#FFC88A'); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wb, 'slide', { dur: 0.5, gain: 0.35 }); cue(wf, 'ding', { gain: 0.45 }); }

  // ══ 11 · "and tells the lights a car is waiting." ══
  const S11 = orbit(headPts(X.head), [-0.25, -0.05], [-0.62, -0.52], 52, [260, 980, 820, 1600], [220, 940, 860, 1640]);
  { const s0 = cut(10);
    add({ id: 'S11', at: s0, trans: 'cut', note: 'worm\'s-eye up at the signal against the dusk sky: red ... then GREEN on "waiting"', draw(lt, d, t, blit) {
      gt = t; X.mode('night'); place(t); kid.group.visible = false; riderSet(t);
      const k = mv(lt, d), sk = shake(t, tGreen1, 0.03); shoot('S11', S11.from.clone().setX(S11.from.x + sk), S11.to.clone().setX(S11.to.x + sk), S11.at, S11.at2, k, { ...NIGHT, fov: 52, aperture: 0 }, undefined, () => [D('signal lenses', headPts(X.head), X.head)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('lights', 10), 'tock', { gain: 0.4 }); cue(tGreen1, 'ding', { gain: 0.6 }); }

  // ══ 12 · "Some crossings use cameras or radar instead," ══
  const armPts = () => { X.dcam.updateWorldMatrix(true, true); X.radar.updateWorldMatrix(true, true); return [...corners(X.dcam, 0.02), ...corners(X.radar, 0.02)]; };
  const S12 = orbit([...armPts(), ...CARP, ...cabBody()], [0.15, 0.32], [0.66, 0.6], 54, [120, 960, 960, 1760]);
  { const s0 = cut(11), wc = Wd('cameras', 11), wr = Wd('radar', 11);
    add({ id: 'S12', at: s0, note: 'over the mast arm: a little camera and a radar box light up, each sweeping a cone over the approach lane while the red car drives off up the road', draw(lt, d, t, blit) {
      gt = t; X.mode('night'); place(t); kid.group.visible = false; riderSet(t); rider.group.visible = bk.visible = false;   // fix (review 5): no cyclist ignoring a green
      X.camCone.visible = t > wc; X.camCone.material.opacity = 0.07 * clamp((t - wc) / 0.3); X.camCone.rotation.y = -0.22 + 0.06 * Math.sin(t * 2.2);
      X.radCone.visible = t > wr; X.radCone.material.opacity = 0.07 * clamp((t - wr) / 0.3); X.radCone.rotation.y = -0.4 + 0.06 * Math.sin(t * 2.6 + 1);
      const k = mv(lt, d); shoot('S12', S12.from, S12.to, S12.at, S12.at2, k, { ...NIGHT, fov: 54, aperture: 0 }, undefined, () => [D('camera + radar', armPts(), X.sig)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wc, 'pop', { gain: 0.45 }); cue(wr, 'pop', { gain: 0.45 }); cue(s0 + 0.3, 'slide', { dur: 1.6, gain: 0.25 }); }

  // ══ 13 · "but the loop is the classic." ══
  const S13 = orbit([...person(DAM, 1.4, 0.55), ...loopPts()], [0.5, 0.64], [0.42, 0.38], 66, [90, 900, 990, 1800]);
  { const s0 = cut(12), wc = Wd('classic', 12);
    add({ id: 'S13', at: s0, note: 'the empty loop glows in the road; Damon gives it a proud thumbs-up from the corner on "classic"', draw(lt, d, t, blit) {
      gt = t; X.mode('night'); place(t); X.loop.decal.set({ trace: 2, glow: 0.8 }); rider.group.visible = bk.visible = false;
      kid.group.visible = true; kid.at(DAM.x, DAM.y, DAM.z); fill.position.set(DAM.x + 1.2, 1.8, DAM.z + 1.5); fill.intensity = 2.5;
      const th = t > wc - 0.2; kid.set({ mood: th ? 'proud' : 'happy', look: [-0.8, 0.4], armR: th ? [120, 40] : [20, 10], holdR: th ? THUMB : null, v: th ? 'thumb2' : '', armL: [20, 10], blink: blink(t) });
      const k = mv(lt, d); shoot('S13', S13.from, S13.to, S13.at, S13.at2, k, { ...NIGHT, fov: 66 }); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wc, 'ding', { gain: 0.4 }); }

  // ══ 14 · "Here's the funny part." ══
  const S14 = orbit([...person(DAM14, 1.4, 0.4), ...person(V3(RID.x, 0, RID.z), 1.75, 0.45), ...bikeAt(BIKE.x, BIKE.z, Math.PI), ...headPts(X.over), ...cabBody()], [0.12, 0.26], [-0.1, -0.08], 60, [110, 120, 970, 1800]);
  { const s0 = cut(13), wf = Wd('funny', 13);
    add({ id: 'S14', at: s0, note: 'night: Damon on the corner cracking up on "funny"; behind him the mustached cyclist is STILL stuck at the red', draw(lt, d, t, blit) {
      gt = t; X.mode('night'); place(t); riderSet(t);
      kid.group.visible = true; kid.at(DAM14.x, DAM14.y, DAM14.z); fill.position.set(DAM14.x + 0.8, 2.2, DAM14.z + 1.4); fill.intensity = 2.2;
      kid.set({ mood: t > wf ? 'laugh' : 'sly', armL: [40, -60], armR: [40, -60], bob: t > wf ? Math.abs(Math.sin(t * 14)) * 10 : 0, blink: blink(t) });
      const k = mv(lt, d); shoot('S14', S14.from, S14.to, S14.at, S14.at2, k, { ...NIGHT, fov: 62, aperture: 0.0005 }); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wf, 'boing', { gain: 0.55 }); }

  // ══ 15 · "A bicycle has so little metal," ══
  const BC = { bx: 0.0, bz: LP.z + 0.3, rx: 1.25, rz: LP.z - 1.25 };
  const S15 = orbit([V3(0, 0, BC.bz - 0.9), V3(0, 0, BC.bz + 0.9), V3(0, 1.05, BC.bz), ...person(V3(BC.rx, 0, BC.rz), 1.75, 0.5), ...DOME], [1.15, 1.4], [0.42, 0.38], 54, [110, 960, 970, 1760]);
  { const s0 = cut(14), wm = Wd('metal', 14);
    add({ id: 'S15', at: s0, trans: 'cut', note: 'x-ray: the mustached cyclist parks his bike over the middle of the loop; the field barely dimples', draw(lt, d, t, blit) {
      gt = t; X.mode('xray'); place(t, { riderAt: [BC.rx, BC.rz], bikeAt: [BC.bx, BC.bz], bikeRot: Math.PI - 0.9 }); kid.group.visible = false; X.loop.wire.cu.emissiveIntensity = 1.4;
      const dk = clamp((t - wm) / 0.3); X.loop.field.set({ on: 1, squash: 0.28 * dk + 0.04 * dk * Math.sin(t * 20), t, warmK: 0.15 * dk, alpha: 0.45 });
      riderSet(t, { mood: t > wm ? 'worried' : 'happy', look: [-0.6, 0.6], armL: [20, 10], armR: [20, 10] });
      const k = mv(lt, d); shoot('S15', S15.from, S15.to, S15.at, S15.at2, k, { ...XRAY, fov: 54 }, undefined, () => [D('bike', bikePts(), bk)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(wm, 'tock', { gain: 0.4 }); }

  // ══ 16 · "the loop often can't feel it at all." ══
  const RW = { x: 1.65, z: LP.z - 0.2 };
  const S16 = orbit([...person(V3(RW.x, 0, RW.z), 1.75, 0.45), ...headPts(X.over), ...bikeAt(BC.bx, BC.bz, Math.PI - 0.9)], [0.3, 0.16], [-0.24, -0.2], 58, [110, 120, 970, 1800]);
  { const s0 = cut(15), wa = Wd('all', 15);
    add({ id: 'S16', at: s0, note: 'night: the mustached cyclist waits and waits under the red overhead light; he sags on "all"', draw(lt, d, t, blit) {
      gt = t; X.mode('night'); place(t, { riderAt: [RW.x, RW.z], bikeAt: [BC.bx, BC.bz], bikeRot: Math.PI - 0.9 }); kid.group.visible = false;
      riderSet(t, { mood: t > wa - 0.1 ? 'sad' : 'worried', sweat: 1, look: [-0.2, -0.9], armL: [20, 10], armR: [20, 10] });
      fill.color.set('#FF5A4A'); fill.position.set(RW.x - 0.4, 3.2, RW.z + 0.6); fill.intensity = 4;
      const k = mv(lt, d); shoot('S16', S16.from, S16.to, S16.at, S16.at2, k, { ...NIGHT, fov: 58, aperture: 0 }, undefined, () => [D('red light', headPts(X.over), X.over)]); fill.color.set('#FFC88A'); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(wa, 'plop', { gain: 0.4 }); }

  // ══ 17 · "So clever riders stop right on top of the cut line." ══
  const BX1 = LP.x + LP.w / 2, RX1 = BX1 + 0.85, ROFF = [0.45, -1.65], BZ1 = LP.z;   // fix (reviews 4-6): normal night road, bike parked lengthwise ON the right-hand saw cut
  const S17 = orbit([...loopPts(), ...bikeAt(BX1, BZ1, Math.PI), ...person(V3(BX1 + ROFF[0], 0, BZ1 + ROFF[1]), 1.75, 0.45)], [-1.42, -1.22], [0.74, 0.78], 52, [80, 960, 1000, 1760]);
  { const s0 = cut(16), ws = Wd('stop', 16), wl = Wd('line', 16);
    add({ id: 'S17', at: s0, note: 'night, high three-quarter view from across the loop: the cyclist has parked his bike lengthwise on the loop\'s far saw cut (the edge nearest the kerb, where the lead-in joins), both tyres on the cut line; the loop glows brighter on "line"; he stands just ahead of the bike looking smug', draw(lt, d, t, blit) {
      gt = t; X.mode('night');
      place(t, { riderAt: [BX1 + ROFF[0], BZ1 + ROFF[1]], bikeAt: [BX1, BZ1], bikeRot: Math.PI }); kid.group.visible = false;
      X.loop.decal.set({ trace: 2, glow: 0.3 + 0.6 * clamp((t - wl + 0.2) / 0.25) });
      riderSet(t, { mood: t > ws + 0.3 ? 'smug' : 'proud', armL: [60, 0], armR: [20, 10], look: [-0.7, 0.3] });
      fill.color.set('#FFD9A8'); fill.position.set(BX1 - 0.6, 1.6, BZ1); fill.intensity = 2.0;
      const k = mv(lt, d); shoot('S17', S17.from, S17.to, S17.at, S17.at2, k, { ...NIGHT, fov: 52, bloom: 0.25, bloomThreshold: 0.9 }, undefined, () => [D('bike', bikePts(), bk)]); fill.color.set('#FFC88A'); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(ws, 'pop', { gain: 0.4 }); cue(wl, 'sparkle', { gain: 0.5 }); }

  // ══ 18 · "So the light can't see you at all." ══
  const S18 = orbit(headPts(X.head), [-0.05, -0.28], [-0.52, -0.62], 52, [260, 980, 820, 1600], [220, 950, 860, 1640]);
  { const s0 = cut(17);
    add({ id: 'S18', at: s0, trans: 'cut', note: 'night, worm\'s-eye again (echo of S11): still red ... it flips to GREEN for the bike at the end of the line', draw(lt, d, t, blit) {
      gt = t; X.mode('night'); place(t, { riderAt: [BX1 + ROFF[0], BZ1 + ROFF[1]], bikeAt: [BX1, BZ1], bikeRot: Math.PI }); kid.group.visible = false; riderSet(t, { mood: 'happy' });
      const k = mv(lt, d), sk = shake(t, tGreen2, 0.03); shoot('S18', S18.from.clone().setX(S18.from.x + sk), S18.to.clone().setX(S18.to.x + sk), S18.at, S18.at2, k, { ...NIGHT, fov: 52, aperture: 0 }, undefined, () => [D('signal lenses', headPts(X.head), X.head)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(Math.max(tGreen2, s0 + 0.05), 'ding', { gain: 0.6 }); }

  const S19 = orbit([...person(DAM, 1.4, 0.4), ...headPts(X.over), ...bikeAt(BX1, BZ1, Math.PI), ...person(V3(BX1 + ROFF[0], 0, BZ1 + ROFF[1]), 1.75, 0.5)], [0.36, 0.47], [0.12, 0.12], 60, [90, 150, 990, 1860]);   // fix (review 6): S01's angle, bike still parked on the loop's cut line
  // ══ 19 · "It feels your metal." — bookend of S01 at night, the light green, the cyclist finally on his way ══
  { const s0 = Wd('it', 17) - 0.1, wc = Wd('metal', 17);
    add({ id: 'S19', at: s0, note: 'S01\'s camera again, now at night: green light; holding the bars, the mustached cyclist finally wheels his bike off toward the green while Damon stands smug, hands on hips; hard cut on "metal"', draw(lt, d, t, blit) {
      gt = t; X.mode('night'); place(t, { riderAt: [BX1 + ROFF[0], BZ1 + ROFF[1]], bikeAt: [BX1, BZ1], bikeRot: Math.PI }); X.loop.decal.set({ trace: 2, glow: 0.35 }); riderSet(t, { mood: 'laugh', armL: [150, 15], armR: [150, 15], look: [-0.3, 0.6], bob: Math.abs(Math.sin(t * 12)) * 8 });   // fix (review 5): he cheers the green beside his parked bike
      kid.group.visible = true; kid.at(DAM.x, DAM.y, DAM.z); fill.position.set(DAM.x + 1.2, 1.8, DAM.z + 1.5); fill.intensity = 2.5;
      const th = t > Wd('feels', 17); kid.set({ mood: th ? 'smug' : 'happy', armL: [20, 10], armR: th ? [120, 40] : [20, 10], holdR: th ? THUMB : null, v: th ? 'thumb2' : '', look: [-0.6, -0.2], blink: blink(t) });
      const k = mv(lt, d); shoot('S19', S19.from, S19.to, S19.at, S19.at2, k, { ...NIGHT, fov: 62 }, undefined, () => [D('signal head', headPts(X.head), X.head)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.35 }); cue(wc, 'boing', { gain: 0.45 }); }

  return { shots: S, cues: CUES };
}
