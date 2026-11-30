// HOW DOES A SUBMARINE SINK AND FLOAT BACK UP? — the shot list (Tall Tale 3D, premium pass + QA gate).
// A shot: { id, at, note, trans, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
// Sets: a dusk/night harbour with an underwater world, a navy blueprint room for x-ray cutaways (the escalator look),
// and the inside of the sub (warm bulbs, the oxygen maker, a DAYS UNDER flip board).
// Running gag: one curious fish finds the sinking sub ... and next time it dives a whole school follows it down.
// Bookend: S17 repeats S01's camera at night: the sub sits high and proud instead of sinking, Damon is smug.
// Every shot calls qa() (via shoot) right after it renders: see core/qa.js and `node tools/capture.mjs qa`.
import * as THREE from 'three';
import { clamp, lerp, eo, eio } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as SB from './core/sub.js';
import { Toon } from './core/toon.js';
import { QA, qa, fitCam, markToon } from './core/qa.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * eio(u); };   // steady glide: never parks
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  crew: { body: '#2E4A7A', pattern: 'plain', hat: 'beanie', hatCol: '#F4EFE4', neck: 'scarf', neckCol: '#D8343F', extra: ['mustache'] },
};
const INK = '#1F1C33';
// hand props: a red-and-white swim ring, a big thumbs-up
const RING = (g) => { g.save(); g.translate(256, 650); g.lineCap = 'butt';   // a red-and-white swim ring worn round the waist (kid proportions)
  g.lineWidth = 50; g.strokeStyle = INK; g.beginPath(); g.ellipse(0, 0, 132, 46, 0, 0, 7); g.stroke();
  for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(0, 0, 132, 46, 0, k * Math.PI / 4, (k + 1) * Math.PI / 4); g.lineWidth = 40; g.strokeStyle = k % 2 ? '#F4EFE4' : '#D8343F'; g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(-70, 38, 16, 6, -0.2, 0, 7); g.fill(); g.restore(); };
const RINGH = (g, x, y) => { g.save(); g.translate(x + 14, y + 44); g.lineCap = 'butt';   // a red-and-white swim ring held up in one hand, beside the body
  g.lineWidth = 32; g.strokeStyle = INK; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.stroke();
  for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(0, 0, 46, k * Math.PI / 4, (k + 1) * Math.PI / 4); g.lineWidth = 24; g.strokeStyle = k % 2 ? '#F4EFE4' : '#D8343F'; g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(-20, -26, 8, 3.5, -0.6, 0, 7); g.fill(); g.restore(); };
const THUMB = (g, x, y) => { g.save(); g.translate(x, y - 40); g.scale(1.5, 1.5); g.fillStyle = '#F7F7FA'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.roundRect(-30, -10, 60, 52, 16); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-30, -58, 24, 58, 12); g.fill(); g.stroke();
  g.lineWidth = 4; [6, 20].forEach((yy) => { g.beginPath(); g.moveTo(-4, yy); g.lineTo(26, yy); g.stroke(); }); g.restore(); };
const dirOf = (yaw, pitch) => V3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'cut', ...o }), o),   // QA gate c: hard cuts everywhere (every shot holds a character or a key detail)
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  E.renderer.localClippingEnabled = true;
  let gt = 0;

  // ── the sets ──
  const H = SB.harbour(E), hs = H.scene, B = SB.blueprint(E), bs = B.scene, I = SB.interior(E), is = I.scene;
  const sub = SB.submarine(); sub.name = 'submarine'; hs.add(sub);
  const xs = SB.submarine({ xray: true }); xs.name = 'x-ray sub'; bs.add(xs);
  const kid = markToon(new Toon({ ...LOOK.kid, extra: [...LOOK.kid.extra] }, { height: 1.4 }), { ground: SB.HB.deck }); kid.qaName = 'Damon'; hs.add(kid.group);
  const kidI = markToon(new Toon({ ...LOOK.kid, extra: [...LOOK.kid.extra] }, { height: 1.4 }), { ground: 0 }); kidI.qaName = 'Damon'; is.add(kidI.group);
  const crew = markToon(new Toon({ ...LOOK.crew, extra: [...LOOK.crew.extra] }, { height: 1.75 }), { ground: 0 }); crew.qaName = 'sailor'; is.add(crew.group);
  const fishes = []; const FC = ['#F28C28', '#F2B632', '#E8473A', '#F28C28', '#FF9F43', '#F2B632', '#F28C28', '#E8734A', '#F2B632', '#F28C28', '#FF9F43', '#E8473A'];
  FC.forEach((c, i) => { const f = SB.fish(c); f.name = 'fish'; f.visible = false; hs.add(f); fishes.push(f); });
  const spray = SB.splash(hs, 90), bub = SB.bubbles(hs, 50);
  const warm = new THREE.PointLight('#FFC88A', 0, 7, 1.5); hs.add(warm);                       // warm key on Damon (lamp spill)
  const DUSK = { tint: 0.4, tintCol: '#2A2350', bloom: 0.45, bloomThreshold: 0.75 };
  const NIGHT = { tint: 0.55, tintCol: '#1D2A6B', bloom: 0.6, bloomThreshold: 0.7, exposure: 1.15 };
  const UNDER = { tint: 0.45, tintCol: '#0F2A5A', bloom: 0.5, bloomThreshold: 0.7, exposure: 1.1, aperture: 0 };
  const XRAY = { tint: 0.4, tintCol: '#1D2A6B', bloom: 0.35, bloomThreshold: 0.85, exposure: 1.0, aperture: 0, ink: 0.6 };
  const ROOM = { tint: 0.45, tintCol: '#2A2350', bloom: 0.35, bloomThreshold: 0.9, exposure: 1.1 };

  // ── harbour state (pure functions of film time) ──
  const SZ = -1.3;   // the sub lies 1.3 m further out from the pier: open water always shows between hull and pier
  const DAM = V3(3.4, SB.HB.deck, 4.15);
  const resetH = (t, mode) => { H.mode(mode); H.ripple(t); sub.visible = true; sub.position.set(0, 0.3, SZ); sub.rotation.set(0, 0, 0); sub.set({ prop: t * 6 });
    kid.group.visible = false; fishes.forEach((f) => { f.visible = false; f.scale.setScalar(1); }); spray.update(t, 1e9, []); bub.update(t, [], 0); warm.intensity = 0; H.kelps.forEach((k) => (k.visible = true)); };
  const subFrame = (y, pitch = 0, roll = 0) => { sub.position.y = y; sub.position.z = SZ; sub.rotation.set(roll, 0, -pitch); sub.updateWorldMatrix(true, true); };
  const inSub = (w, pad) => { sub.updateWorldMatrix(true, true); const q = sub.worldToLocal(w.clone()); return (q.x > SB.SUB.L0 - pad && q.x < SB.SUB.L1 + pad && Math.hypot(q.y, q.z) < SB.hullR(q.x) + pad) || (Math.abs(q.x - SB.SUB.SAILX) < 1.15 + pad && Math.abs(q.z) < 0.36 + pad && q.y > SB.SUB.R - 0.1 && q.y < SB.SUB.R + 1.95 + pad); };
  const cullSub = (p, sc) => inSub(p, sc * 0.35);
  const ventsK = () => clamp(Math.min(...ventPts().map((p) => p.y)) / 0.25);
  const ventPts = () => { sub.updateWorldMatrix(true, true); const L2 = []; [SB.SUB.TF, SB.SUB.TA].forEach(([a, b]) => { const m = (a + b) / 2; [m - 0.45, m + 0.45].forEach((x) => L2.push(V3(x, SB.SUB.R + 0.2, 0).applyMatrix4(sub.matrixWorld))); }); return L2; };
  const outerVents = () => { const v = ventPts(); return [v[1], v[2]]; };
  const placeFish = (t, n, fn) => { for (let i = 0; i < fishes.length; i++) { const f = fishes[i]; f.visible = i < n; if (i < n) { fn(f, i); f.swim(t, i); } } };

  // ── camera ──
  const shoot = (id, sc, from, to, at, at2, k, look = {}, details = [], people = []) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at;
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
    people.forEach((p) => p.face(cam));
    E.render(sc, cam, { bloom: 0.35, aperture: 0.0008, maxblur: 0.006, ...look, focus: look.focus ?? cam.position.distanceTo(tgt), t: gt });
    const own = typeof details === 'function' ? details() : details;
    qa(id, sc, cam, { details: own });
    if (QA.armed && sc === hs) {   // the camera must never straddle the sea surface
      if (H.isUnder && cam.position.y > -0.35) QA.fails.push(`${QA.t.toFixed(2)} ${id}: underwater camera too close to the surface (y ${cam.position.y.toFixed(2)})`);
      if (!H.isUnder && cam.position.y < 0.35) QA.fails.push(`${QA.t.toFixed(2)} ${id}: camera too close to the sea surface (y ${cam.position.y.toFixed(2)})`);
      fishes.forEach((f, i) => { if (!f.visible) return; if (f.position.distanceTo(cam.position) < 0.8) QA.fails.push(`${QA.t.toFixed(2)} ${id}: fish ${i} inside the lens`);
        const q = sub.worldToLocal(f.position.clone()); if (q.x > SB.SUB.L0 - 0.6 && q.x < SB.SUB.L1 + 0.4 && Math.hypot(q.y, q.z) < SB.hullR(q.x) + 0.4) QA.fails.push(`${QA.t.toFixed(2)} ${id}: fish ${i} inside / touching the submarine hull`);
        if (Math.abs(q.x - SB.SUB.SAILX) < 1.5 && Math.abs(q.z) < 0.75 && q.y > SB.SUB.R - 0.1 && q.y < SB.SUB.R + 2.2) QA.fails.push(`${QA.t.toFixed(2)} ${id}: fish ${i} inside the sail`);
        fishes.forEach((g, j) => { if (j > i && g.visible && g.position.distanceTo(f.position) < 0.5) QA.fails.push(`${QA.t.toFixed(2)} ${id}: fish ${i} and ${j} overlap`); }); });
      if (sub.visible) { spray.list.forEach((p, i) => { if (p.visible && inSub(p.position, p.scale.x * 0.3)) QA.fails.push(`${QA.t.toFixed(2)} ${id}: spray puff ${i} inside the submarine`); });
        bub.list.forEach((p, i) => { if (p.visible && p.material.opacity > 0.05 && inSub(p.position, p.scale.x * 0.4)) QA.fails.push(`${QA.t.toFixed(2)} ${id}: bubble ${i} inside the submarine / sail`); }); }
      if (sub.visible) { const p = sub.worldToLocal(cam.position.clone()); if (Math.hypot(p.y, p.z) < SB.hullR(p.x) + 0.3 && p.x > SB.SUB.L0 - 0.3 && p.x < SB.SUB.L1 + 0.3) QA.fails.push(`${QA.t.toFixed(2)} ${id}: camera inside the submarine`); }
    }
  };
  const pose = (pts, yaw, pitch, fov, box, roll = 0) => fitCam({ pts, dir: dirOf(yaw, pitch), fov, box, roll });
  const orbit = (pts, [y0, y1], [p0, p1], fov, box0, box1 = box0, roll = 0) => { const a = pose(pts, y0, p0, fov, box0, roll), b = pose(pts, y1, p1, fov, box1, roll); return { from: a.pos, to: b.pos, at: a.at, at2: b.at }; };
  const shake = (t, t0, amp = 0.05) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  const person = (p, h, w = 0.32) => [V3(p.x, p.y + 0.02, p.z), V3(p.x, p.y + h + 0.08, p.z), V3(p.x - w, p.y + h * 0.55, p.z), V3(p.x + w, p.y + h * 0.55, p.z)];
  const D = (name, pts, obj, o = {}) => ({ name, pts, obj, ...o });
  const subPts = (names) => names.flatMap((n) => sub.pts(n));
  const hc = (from, to, at, at2) => ({ from: V3(...from), to: V3(...to), at: V3(...at), at2: V3(...(at2 || at)) });

  // ══ 1 · "How does a giant steel submarine sink on purpose, then float back up?" ══
  // dusk harbour, low wide lens over the water behind Damon on the pier: the yellow sub is going down with spray geysers
  const s1y = (t) => lerp(0.15, -1.25, eio(clamp((t - 0.0) / 4.4)));
  subFrame(-0.6, 0.06); const S01P = [...person(DAM, 1.4, 0.45), ...subPts(['sail']), V3(-6.2, 0, 0), V3(6, 0, 0)];
  subFrame(0.42, 0); const S01 = orbit([...person(DAM, 1.4, 0.45), ...subPts(['sail']), V3(2.2, 0.2, SZ)], [0.45, 0.6], [0.32, 0.28], 60, [70, 930, 1010, 1850]);
  subFrame(0.35, 0); const S17C = orbit([...person(DAM, 1.4, 0.45), ...subPts(['sail']), V3(2.2, 0.2, SZ)], [0.55, 0.7], [0.6, 0.56], 60, [70, 30, 1010, 1890]);   // bookend: same orbit as S01, closer on Damon
  { const s0 = cut(0), ws = Wd('sink', 0), wf = Wd('float', 0);
    add({ id: 'S01', at: s0, note: 'dusk harbour, low wide lens: Damon on the pier gasps as the yellow sub beside him goes down nose-first in spray geysers', draw(lt, d, t, blit) {
      gt = t; resetH(t, 'dusk'); subFrame(s1y(t), 0.13 * eo(clamp(t / 1.5))); sub.set({ vents: ventsK(), prop: t * 6 });
      spray.update(t, -0.6, (ventsK() > 0.5 ? ventPts().filter((p) => p.y > 0.15) : []), { up: 5.5, out: 0.6, size: 0.5, life: 1.0, loop: true, floor: Math.max(0.05, sub.position.y + SB.SUB.R + 0.12), cull: cullSub });
      kid.group.visible = true; kid.at(DAM.x, DAM.y, DAM.z); warm.position.set(DAM.x + 1.4, 2.6, DAM.z + 1.6); warm.intensity = 3;
      const sh = t > ws - 0.05; kid.set({ mood: t > wf ? 'worried' : sh ? 'shock' : 'happy', look: [-0.9, -0.2], armL: sh ? [150, 10] : [30, 10], armR: sh ? [150, 10] : [30, 10], sweat: t > wf ? 1 : 0, blink: blink(t) });
      const k = mv(lt, d); shoot('S01', hs, S01.from, S01.to, S01.at, S01.at2, k, { ...DUSK, fov: 62 }, () => [D('sail', sub.pts('sail').filter((p) => p.y > 0.05), sub, { optional: true })], [kid]); blit();
    } });
    cue(s0 + 0.02, 'whoosh', { gain: 0.35 }); cue(0.25, 'slide', { dur: 3.6, gain: 0.3 }); cue(ws, 'boing', { gain: 0.5 }); cue(wf, 'pop', { gain: 0.35 }); }

  // ══ 1b · "...then float back up?" ══ close on Damon, worried and sweating, as the sail slips under behind him
  subFrame(-1.0, 0.06); const S01b = orbit([...person(DAM, 1.4, 0.4), ...sub.pts('sail').filter((p) => p.y > 1.0)], [0.2, 0.08], [0.42, 0.4], 54, [140, 930, 940, 1800]);
  { const s0 = Wd('then', 0) - 0.06;
    add({ id: 'S01b', at: s0, note: 'closer on Damon: worried and sweating, he looks back at the sail slipping under the water behind him', draw(lt, d, t, blit) {
      gt = t; resetH(t, 'dusk'); subFrame(s1y(t), 0.13); sub.set({ vents: ventsK(), prop: t * 6 });
      spray.update(t, -0.6, (ventsK() > 0.5 ? ventPts().filter((p) => p.y > 0.15) : []), { up: 4.5, out: 0.6, size: 0.5, life: 1.0, loop: true, floor: Math.max(0.05, sub.position.y + SB.SUB.R + 0.12), cull: cullSub });
      kid.group.visible = true; kid.at(DAM.x, DAM.y, DAM.z); warm.position.set(DAM.x + 1.2, 2.4, DAM.z + 1.4); warm.intensity = 3;
      kid.set({ mood: 'worried', sweat: 1, look: [-0.9, -0.15], armL: [25, 10], armR: [25, 10], blink: blink(t) });
      const k = mv(lt, d); shoot('S01b', hs, S01b.from, S01b.to, S01b.at, S01b.at2, k, { ...DUSK, fov: 54 }, () => [], [kid]); blit();
    } }); }

  // ══ 2 · "See, between its two hulls are huge ballast tanks." ══ x-ray: the sub turns see-through on the blueprint grid
  const xray = (fF, fA, wl = null) => { xs.position.set(0, 0, 0); xs.rotation.set(0, 0, 0); xs.set({ vents: 0 }); xs.fill(fF, fA); xs.air(0, 0); xs.flood(0, 0); xs.vent(0, 0); B.waterline(wl != null, wl ?? 0);
    xs.inside.tanks.forEach((tk) => { tk.material.emissiveIntensity = 0; tk.material.opacity = 0.16; tk.material.color.set('#BFEFFF'); }); };
  const xpts = (names) => names.flatMap((n) => xs.pts(n));
  xray(0, 0); const S02 = orbit(xpts(['hull', 'sail']), [0.55, 0.8], [0.3, 0.24], 50, [30, 900, 1050, 1860], undefined, 0.42);
  { const s0 = cut(1), wh = Wd('hulls', 1), wt = Wd('tanks', 1);
    add({ id: 'S02', at: s0, note: 'x-ray on the navy blueprint grid: the hull turns see-through, an inner hull inside an outer one; the two ballast tanks between them flash yellow on "tanks"', draw(lt, d, t, blit) {
      gt = t; xray(0, 0); const pk = clamp((t - wt) / 0.25) * (1 - clamp((t - wt - 0.9) / 0.6));
      xs.inside.tanks.forEach((tk) => { tk.material.emissiveIntensity = 1.4 * pk; tk.material.opacity = 0.16 + 0.6 * pk; tk.material.color.set(pk > 0.05 ? '#F2B632' : '#BFEFFF'); }); xs.inside.inner.material.emissiveIntensity = 0.35 + 0.6 * clamp((t - wh) / 0.2) * (1 - clamp((t - wh - 0.6) / 0.4));
      const k = mv(lt, d); shoot('S02', bs, S02.from, S02.to, S02.at, S02.at2, k, { ...XRAY, fov: 50, roll: 0.42 }, () => [D('fore tank', xs.pts('tankF'), xs), D('aft tank', xs.pts('tankA'), xs)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(wh, 'tock', { gain: 0.4 }); cue(wt, 'ding', { gain: 0.45 }); }

  // ══ 3 · "On the surface, they're full of air," ══ x-ray close on the fore tank: the sea line sits halfway up the hull, tanks empty
  xray(0, 0, 0.35); const S03 = orbit([...xs.pts('tankF'), ...xs.pts('vents').slice(0, 3), V3(1.6, -1.3, 0)], [0.25, 0.05], [0.12, 0.16], 52, [80, 940, 1000, 1760]);
  { const s0 = cut(2), wa = Wd('air', 2);
    add({ id: 'S03', at: s0, note: 'x-ray, close on the front tank at the waterline: the tank glows empty and pale, full of air; it pulses on "air"', draw(lt, d, t, blit) {
      gt = t; xray(0, 0, 0.35); const pk = clamp((t - wa) / 0.2) * (1 - clamp((t - wa - 0.6) / 0.5)); xs.inside.tanks.forEach((tk) => (tk.material.emissiveIntensity = 0.8 * pk));
      const k = mv(lt, d); shoot('S03', bs, S03.from, S03.to, S03.at, S03.at2, k, { ...XRAY, fov: 52 }, () => [D('fore tank', xs.pts('tankF'), xs)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wa, 'pop', { gain: 0.4 }); }

  // ══ 4 · "so the sub floats like a pool toy." ══ harbour: the sub bobs high; Damon holds up a swim ring
  const DAM4 = V3(-1.6, SB.HB.deck, 4.15);
  subFrame(0.35); const S04 = orbit([...person(DAM4, 1.4, 0.6), ...subPts(['sail'])], [-0.35, -0.5], [0.44, 0.4], 60, [70, 90, 1010, 1850]);
  { const s0 = cut(3), wt = Wd('toy', 3);
    add({ id: 'S04', at: s0, note: 'dusk harbour: the sub bobs high on the water like a bath toy; Damon on the pier holds up a red-and-white swim ring and grins on "toy"', draw(lt, d, t, blit) {
      gt = t; resetH(t, 'dusk'); subFrame(0.35 + 0.08 * Math.sin(t * 3.2), 0.025 * Math.sin(t * 2.1), 0.03 * Math.sin(t * 2.7));
      kid.group.visible = true; kid.at(DAM4.x, DAM4.y, DAM4.z); warm.position.set(DAM4.x - 1.2, 2.6, DAM4.z + 1.6); warm.intensity = 3;
      kid.set({ mood: t > wt - 0.1 ? 'laugh' : 'happy', armL: t > wt - 0.1 ? [150, 10] : [25, 10], armR: [22, 6], holdR: RINGH, v: 'ringh', look: [0.7, -0.3], blink: blink(t) });
      const k = mv(lt, d); shoot('S04', hs, S04.from, S04.to, S04.at, S04.at2, k, { ...DUSK, fov: 58 }, () => [D('sail', sub.pts('sail'), sub)], [kid]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wt, 'boing', { gain: 0.45 }); }

  // ══ 5 · "To dive, vents on top pop open." ══ close, high, on the deck: the vent flaps snap open and spray shoots up
  subFrame(0.3); const S05P = [...sub.pts('vents').slice(0, 3), V3(1.4, 1.62, 0.5), V3(4.3, 1.62, -0.5)];
  const S05 = orbit(S05P, [0.55, 0.3], [0.62, 0.52], 56, [90, 1000, 990, 1700]);
  { const s0 = cut(4), wp = Wd('pop', 4);
    add({ id: 'S05', at: s0, note: 'dusk, high over the front deck: two hinged vent flaps snap open on "pop" and white spray geysers shoot up', draw(lt, d, t, blit) {
      gt = t; resetH(t, 'dusk'); subFrame(0.3 - 0.15 * eo(clamp((t - wp) / 1.2)));
      const vk = eo(clamp((t - wp + 0.05) / 0.12)); sub.set({ vents: vk, prop: t * 6 });
      spray.update(t, wp, ventPts(), { up: 6, out: 0.5, size: 0.45, life: 1.0, loop: true, floor: sub.position.y + SB.SUB.R + 0.12, cull: cullSub }); if (t < wp) spray.update(t, 1e9, []);
      const sk = shake(t, wp, 0.04);
      const k = mv(lt, d); shoot('S05', hs, S05.from.clone().setY(S05.from.y + sk), S05.to.clone().setY(S05.to.y + sk), S05.at, S05.at2, k, { ...DUSK, fov: 56, aperture: 0 }, () => [D('vent flaps', sub.pts('vents').slice(0, 3), sub)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wp, 'pop', { gain: 0.55 }); cue(wp + 0.04, 'whoosh', { gain: 0.5 }); }

  // ══ 6 · "Air rushes out, and seawater floods in from below." ══ x-ray: bubbles leave the vents, water climbs up the tanks from the flood holes
  const fill6 = (t) => 0.92 * eio(clamp((t - Wd('seawater', 5) + 0.2) / 1.6));
  xray(0, 0, 0.35); const S06 = orbit(xpts(['hull', 'sail']), [0.28, 0.12], [0.12, 0.08], 50, [40, 900, 1040, 1840], undefined, -0.38);
  { const s0 = cut(5), wr = Wd('rushes', 5), wf = Wd('floods', 5);
    add({ id: 'S06', at: s0, note: 'x-ray side view: bubbles stream out of the open vents on "rushes", blue arrows push up through the flood holes and the tanks fill with glowing water from the bottom up', draw(lt, d, t, blit) {
      gt = t; xray(fill6(t), fill6(t), 0.35); xs.set({ vents: 1 }); xs.vent(t, clamp((t - wr + 0.2) / 0.3) * (1 - 0.6 * clamp((t - wf - 1.0) / 0.5))); xs.flood(t, t > Wd('seawater', 5) - 0.2 ? 1 : 0);
      const k = mv(lt, d); shoot('S06', bs, S06.from, S06.to, S06.at, S06.at2, k, { ...XRAY, fov: 50, roll: -0.38 }, () => [D('fore tank', xs.pts('tankF'), xs), D('aft tank', xs.pts('tankA'), xs)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wr, 'zip', { gain: 0.4 }); cue(wf, 'slide', { dur: 1.4, gain: 0.4 }); }

  // ══ 7 · "Now it's heavy enough to sink," ══ under water: the sub sinks past us; one curious fish appears
  const s7y = (t) => lerp(-2.7, -5.2, eio(clamp((t - L(6) + 0.1) / 2.2)));
  subFrame(-3.9, 0.05); const F07 = V3(8.8, -2.6, 0.6); const S07 = orbit([...subPts(['hull', 'sail']), V3(F07.x + 1.4, F07.y + 0.7, F07.z), V3(F07.x + 1.4, F07.y - 0.7, F07.z), V3(F07.x - 0.8, F07.y, F07.z)], [0.95, 1.1], [-0.1, -0.08], 58, [40, 930, 1040, 1820]);
  { const s0 = cut(6), ws = Wd('sink', 6);
    add({ id: 'S07', at: s0, note: 'under water, blue light shafts: the heavy sub sinks down past us, bubbles trailing; a single orange fish turns to watch', draw(lt, d, t, blit) {
      gt = t; resetH(t, 'under'); H.kelps.forEach((k) => (k.visible = false)); subFrame(s7y(t), 0.05); sub.set({ vents: 1, prop: t * 6 }); bub.update(t, outerVents(), 0.7, { rise: 2.5, spread: 0.2, size: 0.2 });
      placeFish(t, 1, (f) => { f.position.set(F07.x + 0.12 * Math.sin(t * 1.3), F07.y + 0.12 * Math.sin(t * 2), F07.z); f.rotation.y = 0.95 + Math.PI; f.scale.setScalar(1.6); });
      const k = mv(lt, d), sk = shake(t, ws, 0.03); shoot('S07', hs, S07.from.clone().setY(S07.from.y + sk), S07.to.clone().setY(S07.to.y + sk), S07.at, S07.at2, k, { ...UNDER, fov: 58 }, () => [D('fish', [fishes[0].position.clone()], fishes[0], { optional: true }), D('sail', sub.pts('sail'), sub)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(ws, 'thud', { gain: 0.45 }); cue(ws + 0.1, 'slide', { dur: 1.3, gain: 0.3 }); }

  // ══ 8 · "and little wings called diving planes tilt it down." ══ under water, close on the sail: the planes tilt and the nose dips; two fish follow
  const pl8 = (t) => 0.45 * eio(clamp((t - Wd('planes', 7) + 0.1) / 0.5));
  { subFrame(-6, 0); }
  subFrame(-6, 0); const S08 = orbit([...subPts(['planes']).slice(0, 2), ...subPts(['sail']), V3(3.2, -6 + 0.6, SZ)], [0.7, 0.5], [-0.16, -0.12], 58, [60, 940, 1020, 1800]);
  { const s0 = cut(7), wp = Wd('planes', 7), wt = Wd('tilt', 7);
    add({ id: 'S08', at: s0, note: 'under water, close three-quarter on the sail: the little red sail planes tilt on "planes" and the nose dips down on "tilt"', draw(lt, d, t, blit) {
      gt = t; resetH(t, 'under'); H.kelps.forEach((k) => (k.visible = false)); const pa = pl8(t); subFrame(-6 - 0.6 * clamp((t - wt) / 1.0), 0.16 * eio(clamp((t - wt + 0.1) / 0.8))); sub.set({ planes: pa, vents: 1, prop: t * 8 });
            const k = mv(lt, d), dy = sub.position.y + 6; shoot('S08', hs, S08.from.clone().setY(S08.from.y + dy), S08.to.clone().setY(S08.to.y + dy), S08.at.clone().setY(S08.at.y + dy), S08.at2.clone().setY(S08.at2.y + dy), k, { ...UNDER, fov: 58 }, () => [D('sail plane', sub.pts('planes').slice(0, 1), sub)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wp, 'tock', { gain: 0.45 }); cue(wt, 'slide', { dur: 0.8, gain: 0.35 }); }

  // ══ 9 · "To come back up, it blasts compressed air into the tanks," ══ x-ray deep: green AIR flasks blast glowing air up the pipes into the tanks
  xray(0.92, 0.92); const S09 = orbit([...xs.pts('flasks'), ...xs.pts('tankF'), ...xs.pts('tankA')], [0.35, 0.15], [0.3, 0.22], 50, [40, 900, 1040, 1840], undefined, 0.38);
  { const s0 = cut(8), wb = Wd('blasts', 8), wc = Wd('compressed', 8);
    add({ id: 'S09', at: s0, note: 'x-ray, deep down: green air flasks inside the hull glow on "blasts" and bright air dots race up the pipes into both full tanks', draw(lt, d, t, blit) {
      gt = t; xray(0.92, 0.92); xs.air(t, clamp((t - wb + 0.1) / 0.3)); xs.inside.flasks.children.forEach((f) => (f.material.emissive?.set('#2EE06A'), f.material.emissiveIntensity = 0.25 + 1.1 * clamp((t - wb) / 0.3)));
      const k = mv(lt, d); shoot('S09', bs, S09.from, S09.to, S09.at, S09.at2, k, { ...XRAY, fov: 50, roll: 0.38 }, () => [D('air flasks', xs.pts('flasks'), xs), D('fore tank', xs.pts('tankF'), xs)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wb, 'whoosh', { gain: 0.55 }); cue(wc, 'zip', { gain: 0.4 }); }

  // ══ 10 · "which shoves the water out the bottom," ══ x-ray low: the water level drops and blue arrows shoot out of the bottom
  const fill10 = (t) => 0.92 - 0.84 * eio(clamp((t - Wd('shoves', 9) + 0.1) / 1.5));
  xray(0.5, 0.5); const S10 = orbit([...xpts(['hull']), ...xs.pts('bottom').map((p) => p.clone().setY(p.y - 1.0))], [0.3, 0.42], [-0.16, -0.22], 50, [40, 900, 1040, 1840], undefined, -0.36);
  { const s0 = cut(9), ws = Wd('shoves', 9), wb = Wd('bottom', 9);
    add({ id: 'S10', at: s0, note: 'x-ray, low under the hull: the air shoves the water down, the tank levels drop and blue arrows blast out of the flood holes on "bottom"', draw(lt, d, t, blit) {
      gt = t; xray(fill10(t), fill10(t)); xs.air(t, 1 - clamp((t - wb - 0.3) / 0.4)); xs.flood(t, t > ws - 0.1 ? -1 : 0); xs.inside.flasks.children.forEach((f) => (f.material.emissive?.set('#2EE06A'), f.material.emissiveIntensity = 1.35 - 1.1 * clamp((t - wb - 0.3) / 0.4)));
      const k = mv(lt, d); shoot('S10', bs, S10.from, S10.to, S10.at, S10.at2, k, { ...XRAY, fov: 50, roll: -0.36 }, () => [D('fore tank', xs.pts('tankF'), xs), D('aft tank', xs.pts('tankA'), xs)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(ws, 'slide', { dur: 1.2, gain: 0.4 }); cue(wb, 'plop', { gain: 0.45 }); }

  // ══ 11 · "and up it pops." ══ harbour: the sub bursts up out of the sea in a splash, three fish leap out with it
  const wPop = Wd('pops', 10), s11y = (t) => (t < wPop ? lerp(-3.7, -1.4, clamp((t - L(10) + 0.06) / (wPop - L(10) + 0.06))) : -1.4 + 1.9 * eo(clamp((t - wPop + 0.1) / 0.45)) - 0.15 * Math.sin(clamp((t - wPop - 0.35) / 0.6) * Math.PI));
  subFrame(0.3, -0.08); const S11 = orbit([...subPts(['sail']), V3(-4, 0.3, SZ), V3(5, 0.5, SZ), V3(1, 3.5, SZ)], [Math.PI + 0.28, Math.PI + 0.14], [0.04, 0.03], 60, [70, 930, 1010, 1800]);
  { const s0 = cut(10);
    add({ id: 'S11', at: s0, note: 'dusk, camera low on the water: the sail breaks the surface in foam, then the sub bursts up on "pops" in a white splash; white spray boils up as it rises', draw(lt, d, t, blit) {
      gt = t; resetH(t, 'dusk'); const y = s11y(t); subFrame(y, -0.08 * clamp((t - wPop + 0.2) / 0.3)); sub.set({ prop: t * 8 });
      const rise = (t < wPop ? [[0.9, 0.9], [0.2, -0.9], [1.6, 0.9]] : [[4.2, 1.7], [1, 1.75], [-2.2, 1.75], [-6.9, 0], [6.7, 0], [-4.5, 1.6], [3, -1.7], [-1, -1.75]]).map(([x, z]) => V3(x, 0.08, SZ + z));   // foam at the waterline round the hull (vents stay shut when surfacing)
      if (t > L(10) + 0.1) spray.update(t, L(10) + 0.1, rise, { up: t < wPop ? 2.0 : 2.6, out: t < wPop ? 0.8 : 1.1, size: 0.5, life: 0.7, loop: true, floor: 0.02, cull: cullSub });
            const k = mv(lt, d), sk = shake(t, wPop, 0.07); shoot('S11', hs, S11.from.clone().setY(S11.from.y + sk), S11.to.clone().setY(S11.to.y + sk), S11.at, S11.at2, k, { ...DUSK, fov: 60, aperture: 0 }, () => (t > wPop + 0.25 ? [D('sail', sub.pts('sail'), sub)] : [])); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.35 }); cue(wPop, 'slam', { gain: 0.5 }); cue(wPop + 0.05, 'whoosh', { gain: 0.5 }); }

  // ── interior ──
  const KI = V3(2.05, 0, -0.55), CR = V3(-1.0, 0, -0.45);
  const resetI = (t) => { I.flick(t); I.days.visible = true; I.o2.set(t, 0, 0); I.days.set(89); kidI.group.visible = false; crew.group.visible = false; };

  // ══ 12 · "Here's the funny part." ══ inside the sub: Damon by the oxygen maker cracks up; the sailor behind him
  const S12 = orbit([...person(KI, 1.4, 0.5), ...I.o2.pts(), ...person(CR, 1.75, 0.45)], [-0.25, -0.08], [0.06, 0.08], 64, [70, 930, 1010, 1800]);
  { const s0 = cut(11), wf = Wd('funny', 11);
    add({ id: 'S12', at: s0, note: 'inside the sub under warm bulbs: Damon cracks up on "funny" beside the blue OXYGEN MAKER; the sailor behind shrugs', draw(lt, d, t, blit) {
      gt = t; resetI(t); I.days.visible = false; kidI.group.visible = crew.group.visible = true; kidI.at(KI.x, 0, KI.z); crew.at(CR.x, 0, CR.z);
      kidI.set({ mood: t > wf ? 'laugh' : 'sly', armL: [40, -60], armR: [40, -60], look: [-0.5, 0.2], bob: t > wf ? Math.abs(Math.sin(t * 14)) * 10 : 0, blink: blink(t) });
      crew.set({ mood: 'happy', armL: [25, 10], armR: [25, 10], look: [0.6, 0.1], blink: blink(t, 1.3) });
      const k = mv(lt, d); shoot('S12', is, S12.from, S12.to, S12.at, S12.at2, k, { ...ROOM, fov: 64 }, () => [D('oxygen maker', I.o2.pts(), I.o2)], [kidI, crew]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(wf, 'boing', { gain: 0.5 }); }

  // ══ 13 · "Down there for months, the crew still needs fresh air," ══ the sailor flips DAYS UNDER from 089 to 090, then takes a big breath
  const CR13 = V3(-0.95, 0, -0.75);
  const S13 = orbit([...person(CR13, 1.75, 0.5), ...I.days.pts()], [0.3, 0.12], [0.04, 0.06], 64, [70, 930, 1010, 1800]);
  { const s0 = cut(12), wm = Wd('months', 12), wa = Wd('air', 12);
    add({ id: 'S13', at: s0, note: 'inside: the sailor reaches up and the DAYS UNDER flip board ticks from 089 to 090 on "months"; on "fresh air" he takes a huge breath, chest out', draw(lt, d, t, blit) {
      gt = t; resetI(t); I.days.set(t > wm ? 90 : 89); crew.group.visible = true; crew.at(CR13.x, 0, CR13.z);
      const br = t > Wd('fresh', 12) - 0.1;
      crew.set({ mood: br ? 'proud' : t > wm ? 'tired' : 'neutral', armL: br ? [150, 20] : [20, 10], armR: br ? [150, 20] : [20, 10], look: br ? [0, -0.4] : [-0.6, -0.3], blink: br ? 1 : blink(t) });
      const k = mv(lt, d); shoot('S13', is, S13.from, S13.to, S13.at, S13.at2, k, { ...ROOM, fov: 64 }, () => [D('days board', I.days.pts(), I.days)], [crew]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wm, 'tock', { gain: 0.5 }); cue(wa - 0.25, 'whoosh', { gain: 0.3 }); }

  // ══ 14 · "so the sub makes its own oxygen," ══ the sailor slaps the big button; the oxygen maker starts bubbling; Damon gasps on "oxygen"
  const CR14 = V3(-1.0, 0, -0.45), KI14 = V3(1.85, 0, -0.5);
  const S14 = orbit([...I.o2.pts(), ...person(CR14, 1.75, 0.5), ...person(KI14, 1.4, 0.5)], [0.12, -0.1], [0.06, 0.08], 70, [60, 930, 1020, 1800]);
  { const s0 = cut(13), wm = Wd('makes', 13), wo = Wd('oxygen', 13);
    add({ id: 'S14', at: s0, note: 'inside: the sailor slaps the oxygen maker on "makes", the glass tank starts bubbling, Damon gasps on "oxygen"', draw(lt, d, t, blit) {
      gt = t; resetI(t); I.days.visible = false; I.days.set(90); I.o2.set(t, clamp((t - wm) / 0.4), 0); crew.group.visible = kidI.group.visible = true; crew.at(CR14.x, 0, CR14.z); kidI.at(KI14.x, 0, KI14.z);
      crew.set({ mood: 'smug', armR: t > wm - 0.15 ? [150, -20] : [20, 10], armL: [20, 10], look: [0.8, 0], blink: blink(t, 0.7) });
      kidI.set({ mood: t > wo ? 'shock' : 'happy', armL: t > wo ? [140, 20] : [20, 10], armR: t > wo ? [140, 20] : [20, 10], look: [-0.8, 0.1], blink: blink(t) });
      const k = mv(lt, d); shoot('S14', is, S14.from, S14.to, S14.at, S14.at2, k, { ...ROOM, fov: 70 }, () => [D('oxygen maker', I.o2.pts(), I.o2)], [kidI, crew]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wm, 'thud', { gain: 0.4 }); cue(wo, 'boing', { gain: 0.45 }); }

  // ══ 15 · "by zapping water from the sea with electricity." ══ push in on the glass tank: sparks on both rods, O2 and H2 bubbles stream up
  const S15 = orbit([...I.o2.tankPts(), ...I.o2.pts().slice(0, 1), ...I.o2.pts().slice(2, 3)], [0.2, -0.05], [0.06, 0.1], 54, [80, 950, 1000, 1760], [60, 930, 1020, 1790]);
  { const s0 = cut(14), wz = Wd('zapping', 14), we = Wd('electricity', 14);
    add({ id: 'S15', at: s0, note: 'close on the glass tank: sparks crackle on both rods on "zapping" and "electricity"; oxygen bubbles rise on the O2 side, twice as many hydrogen bubbles on the H2 side', draw(lt, d, t, blit) {
      gt = t; resetI(t); I.days.set(90); const z = Math.max(clamp((t - wz) / 0.1) * (1 - clamp((t - wz - 0.7) / 0.3)), clamp((t - we) / 0.1)); I.o2.set(t, 1, z);
      const k = mv(lt, d), sk = shake(t, wz, 0.025); shoot('S15', is, S15.from.clone().setX(S15.from.x + sk), S15.to.clone().setX(S15.to.x + sk), S15.at, S15.at2, k, { ...ROOM, fov: 54, aperture: 0 }, () => [D('glass tank', I.o2.tankPts(), I.o2)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wz, 'zip', { gain: 0.45 }); cue(we, 'zip', { gain: 0.45 }); }

  // ══ 16 · "So a submarine sinks by breathing out," ══ under water, wide: the sub sinks, breathing a stream of bubbles out of its vents; a whole school follows
  const s16y = (t) => lerp(-2.2, -4.6, eio(clamp((t - L(15) + 0.06) / 2.4)));
  subFrame(-3.2, 0.05); const S16 = orbit([...subPts(['hull', 'sail']), V3(-12.5, -3.4, 0.4), V3(-9.0, -1.4, 1.6)], [-0.75, -0.9], [-0.24, -0.2], 58, [40, 620, 1040, 1820]);
  { const s0 = cut(15), wo = Wd('out', 15);
    add({ id: 'S16', at: s0, note: 'under water, wide: the sub sinks, vents open, breathing a stream of bubbles out; a whole school of orange fish now swims along behind it', draw(lt, d, t, blit) {
      gt = t; resetH(t, 'under'); H.kelps.forEach((k) => (k.visible = false)); subFrame(s16y(t), 0.06); sub.set({ vents: 1, planes: 0.3, prop: t * 8 }); bub.update(t, outerVents(), 1, { rise: 3, spread: 0.2, size: 0.24, rate: 0.8 });
      placeFish(t, 10, (f, i) => { const row = i % 3, col = Math.floor(i / 3); f.position.set(-9.3 - col * 0.95 + 0.12 * Math.sin(t * 2 + i), s16y(t) - 0.2 + row * 0.75 + 0.08 * Math.sin(t * 3 + i), 0.4 + row * 0.55); f.rotation.y = 0; });
      const k = mv(lt, d); shoot('S16', hs, S16.from, S16.to, S16.at, S16.at2, k, { ...UNDER, fov: 58 }, () => [D('vents', ventPts(), sub, { optional: true })]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('sinks', 15), 'slide', { dur: 1.6, gain: 0.35 }); cue(wo, 'pop', { gain: 0.4 }); }

  // ══ 17 · "and floats by breathing in." ══ bookend: S01's camera at night; the sub floats high and proud, the school leaps over it, Damon smug
  { const s0 = cut(16), wf = Wd('floats', 16), wi = Wd('in', 16);
    add({ id: 'S17', at: s0, note: 'S01\'s camera again, now at night (lighthouse lit): the sub floats high and proud instead of sinking, Damon gives a smug thumbs-up; hard cut on "in"', draw(lt, d, t, blit) {
      gt = t; resetH(t, 'night'); subFrame(0.35 + 0.05 * Math.sin(t * 3)); sub.set({ vents: 0, prop: t * 4 });
      kid.group.visible = true; kid.at(DAM.x, DAM.y, DAM.z); warm.position.set(DAM.x + 1.4, 2.6, DAM.z + 1.6); warm.intensity = 3.5;
      const th = t > wf - 0.1; kid.set({ mood: th ? 'smug' : 'happy', armL: [20, 10], armR: th ? [120, 40] : [20, 10], holdR: th ? THUMB : null, v: th ? 'thumb' : '', look: [-0.8, -0.2], blink: blink(t) });
      const k = mv(lt, d); shoot('S17', hs, S17C.from, S17C.to, S17C.at, S17C.at2, k, { ...NIGHT, fov: 62 }, () => [D('sail', sub.pts('sail'), sub)], [kid]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.35 }); cue(wf, 'boing', { gain: 0.4 }); cue(wi - 0.05, 'ding', { gain: 0.45 }); }

  window.CAMS = { S01, S04, S07, S08, S11, S12, S13, S14, S15, S16 };
  return { shots: S, cues: CUES };
}
