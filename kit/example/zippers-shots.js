// HOW DOES A ZIPPER ACTUALLY ZIP? — the shot list (Tall Tale 3D, premium pass + QA gate).
// A shot: { id, at, note, trans, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
// Sets: a macro night world (Damon-sized on a red jacket, a giant brass zipper, a huge desk lamp glowing behind),
// a navy blueprint room for x-ray views of the slider (the escalator look), and a spoon close-up for the analogy.
// Running gag: a ladybird who wants to cross the zipper. It waits on the far side ... rides the slider ... brings a friend
// ... and in the bookend three ladybirds ride the pull tab like a little train.
// Bookend: S16 repeats S01's camera: the zipper shut, the slider parked, Damon smug, the ladybird train on the tab.
// Every shot calls qa() (via shoot) right after it renders: see core/qa.js and `node tools/capture.mjs qa`.
import * as THREE from 'three';
import { clamp, lerp, eo, eio } from './core/lib.js';
import { L, Wd, lineWords } from './core/timing.js';
import { camera } from './core/engine.js';
import * as Z from './core/zip.js';
import { blueprint } from './core/sub.js';
import { Toon, PROPS } from './core/toon.js';
import { QA, qa, fitCam, markToon } from './core/qa.js';
import { mat, canvasTex } from './core/world.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mv = (lt, d) => { const u = clamp(lt / d); return 0.45 * u + 0.55 * eio(u); };
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';
const LOOK = { kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] } };
const THUMB = (g, x, y) => { g.save(); g.translate(x, y - 40); g.scale(1.5, 1.5); g.fillStyle = '#F7F7FA'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.roundRect(-30, -10, 60, 52, 16); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-30, -58, 24, 58, 12); g.fill(); g.stroke();
  g.lineWidth = 4; [6, 20].forEach((yy) => { g.beginPath(); g.moveTo(-4, yy); g.lineTo(26, yy); g.stroke(); }); g.restore(); };
const dirOf = (yaw, pitch) => V3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'cut', ...o }), o),   // QA gate c: hard cuts (every shot holds a character or a key detail)
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;

  // ── sets ──
  const zip = Z.zipper(); const D0 = Z.desk(E, zip), ds = D0.scene;
  const B = blueprint(E), bs = B.scene; B.waterline(false); const zx = Z.zipper({ xray: true }); bs.add(zx);
  const solo = Z.toothSolo(); solo.visible = false; bs.add(solo);
  const kid = markToon(new Toon({ ...LOOK.kid, extra: [...LOOK.kid.extra] }, { height: 1.4 }), { ground: 0 }); kid.qaName = 'Damon'; ds.add(kid.group);
  const bugs = [0, 1, 2].map(() => { const b = Z.ladybug(); b.name = 'ladybird'; b.visible = false; ds.add(b); return b; });
  const warm = new THREE.PointLight('#FFC88A', 0, 7, 1.5); ds.add(warm);
  // a little signboard planted in the jacket for the "half" beat (numbers live on props)
  const board = new THREE.Group(); board.name = 'sign'; ds.add(board); board.visible = false;
  const postM = mat({ color: '#9A6A43' }); [-0.5, 0.5].forEach((x) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.0, 0.1), postM); p.position.set(x, 1.0, 0); p.castShadow = true; board.add(p); });
  const signT = canvasTex('zsign', 512, 320, (c) => { c.fillStyle = '#F2B632'; c.fillRect(0, 0, 512, 320); c.strokeStyle = INK; c.lineWidth = 16; c.strokeRect(8, 8, 496, 304);
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 150px Inter'; c.fillText('1 IN 2', 256, 130); c.font = '800 62px Inter'; c.fillText('ZIPPERS', 256, 248); });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.88, 0.08), [postM, postM, postM, postM, mat({ map: signT }), postM]); panel.position.set(0, 1.62, 0.06); panel.castShadow = true; board.add(panel);
  const boardPts = () => { board.updateWorldMatrix(true, true); return [[-0.7, 1.18], [0.7, 1.18], [-0.7, 2.06], [0.7, 2.06]].map(([x, y]) => V3(x, y, 0.11).applyMatrix4(board.matrixWorld)); };
  // spoons for the analogy (a separate little set on the desk)
  const sp = new THREE.Scene(); sp.background = new THREE.Color('#141A3A'); sp.environment = E.envMap; sp.environmentIntensity = 0.5;
  sp.add(new THREE.HemisphereLight('#9FB4FF', '#3A2240', 1.0)); const spk = new THREE.DirectionalLight('#FFC88A', 2.4); spk.position.set(-3, 6, 4); sp.add(spk);
  const spTable = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat({ color: '#8A5A36' })); spTable.rotation.x = -Math.PI / 2; spTable.receiveShadow = true; sp.add(spTable);
  const spoonM = mat({ color: '#D9DEE8', metalness: 0.85, roughness: 0.22, side: THREE.DoubleSide });
  const spoon = () => { const g = new THREE.Group(); const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), spoonM); bowl.scale.set(1.2, 0.45, 1.2); g.add(bowl);   /* round bowl: stacked copies never cut each other */
    const h = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.22), spoonM); h.position.set(-1.72, 0.0, 0); g.add(h);   /* handle starts outside the bowl's radius (0.6) */ g.traverse((o) => { o.castShadow = true; }); return g; };
  const spoons = [0, 1, 2].map(() => { const s = spoon(); sp.add(s); return s; });

  const NIGHT = { tint: 0.5, tintCol: '#1D2A6B', bloom: 0.45, bloomThreshold: 0.9, exposure: 1.4 };
  const XRAY = { tint: 0.35, tintCol: '#1D2A6B', bloom: 0.4, bloomThreshold: 0.9, exposure: 1.2, aperture: 0, ink: 0.6 };

  // ── the slider's journey (pure function of film time) ──
  const T1 = Wd('zip', 0) - 0.15, T2 = Wd('shut', 0) + 0.35, T3 = Wd('apart', 0) - 0.1, T4 = Wd('again', 0) + 0.3;
  const xsAt = (t) => (t < T1 ? -3 : t < T2 ? lerp(-3, 3.5, eio((t - T1) / (T2 - T1))) : t < T3 ? 3.5 : t < T4 ? lerp(3.5, -3, eio((t - T3) / (T4 - T3))) : -3);
  const DAM = V3(1.2, 0, 3.6);
  const resetD = (t, xs, ta = 0.25) => { zip.set({ xs, tab: ta }); board.visible = false; bugs.forEach((b) => (b.userData.onTab = false)); kid.group.visible = false; bugs.forEach((b) => (b.visible = false)); warm.intensity = 0; D0.slider = xs; };
  const bugOnTape = (b, x, z, yaw, t) => { b.visible = true; b.position.set(x, 0, z); b.rotation.set(0, yaw, 0); b.walk(t); };
  const plateTopY = Z.ZP.TH + 0.26;   // top of the slider plate
  const bugOnPlate = (b, xs, dx, dz, yaw, t) => { b.visible = true; b.userData.onTab = false; b.position.set(xs + dx, plateTopY, dz); b.rotation.set(0, yaw, 0); b.walk(t * 0.3); };
  const bugOnTab = (b, k, t) => { zip.hinge.updateWorldMatrix(true, true); const p = V3([-0.2, -0.64, -1.08][k], 0.1, 0).applyMatrix4(zip.hinge.matrixWorld); b.visible = true; b.userData.onTab = true; b.position.copy(p); b.rotation.set(0, -Math.PI / 2 + 0.25 * (k - 1), 0); b.walk(t * 0.2); };

  // ── camera ──
  const shoot = (id, sc, from, to, at, at2, k, look = {}, details = [], people = []) => {
    const fov = look.fov || 50; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const tgt = at2 ? mix(at, at2, k) : at; cam.position.copy(mix(from, to, k)).lerp(tgt, (look.push ?? 0.08) * k);   /* premium pass: every shot also dollies in (no near-still frames) */
    cam.up.set(Math.sin(look.roll || 0), Math.cos(look.roll || 0), 0); if (look.upZ) cam.up.set(0, 0, -1); cam.lookAt(tgt); cam.updateMatrixWorld();
    people.forEach((p) => p.face(cam));
    if (QA.armed) people.forEach((p) => { if (!p.group.visible || !p.hands) return; Object.entries(p.hands).forEach(([k, [hx, hy]]) => { if (hx < 28 || hx > 484 || hy < 28) QA.fails.push(`${QA.t.toFixed(2)} ${id}: ${p.qaName}'s ${k} hand is cut off at the cut-out's edge (${hx | 0}, ${hy | 0})`); }); });
    E.render(sc, cam, { bloom: 0.35, aperture: 0.0008, maxblur: 0.006, ...look, focus: look.focus ?? cam.position.distanceTo(tgt), t: gt });
    qa(id, sc, cam, { details: typeof details === 'function' ? details() : details });
    if (QA.armed && sc === ds) {   // ladybirds: on a surface, never inside the slider, a tooth or each other
      bugs.forEach((b, i) => { if (!b.visible) return; const p = b.position, xs = D0.slider;
        if (p.y < -0.01) QA.fails.push(`${QA.t.toFixed(2)} ${id}: ladybird ${i} below the fabric`);
        if (p.y < 0.1 && Math.abs(p.z) < Z.ZP.Z0 + zip.gap(p.x) + Z.ZP.TL / 2 + 0.25) QA.fails.push(`${QA.t.toFixed(2)} ${id}: ladybird ${i} on top of / inside the teeth`);
        if (p.y < 0.1 && Math.abs(p.x - xs) < Z.ZP.SL / 2 + 0.3 && Math.abs(p.z) < 1.5) QA.fails.push(`${QA.t.toFixed(2)} ${id}: ladybird ${i} inside the slider`);
        bugs.forEach((c, j) => { if (j > i && c.visible && c.position.distanceTo(p) < 0.42) QA.fails.push(`${QA.t.toFixed(2)} ${id}: ladybirds ${i} and ${j} overlap`); });
        if (cam.position.distanceTo(p) < 0.6) QA.fails.push(`${QA.t.toFixed(2)} ${id}: ladybird ${i} inside the lens`);
        if (!b.userData.onTab) { zip.hinge.updateWorldMatrix(true, true); const a0 = V3(0, 0.05, 0).applyMatrix4(zip.hinge.matrixWorld), a1 = V3(-1.8, 0.05, 0).applyMatrix4(zip.hinge.matrixWorld);
          const seg = new THREE.Line3(a0, a1), q = new THREE.Vector3(); seg.closestPointToPoint(p.clone().setY(p.y + 0.1), true, q); if (q.distanceTo(p.clone().setY(p.y + 0.1)) < 0.4) QA.fails.push(`${QA.t.toFixed(2)} ${id}: ladybird ${i} touching the pull tab`); }
        if (p.y > 0.3 && Math.abs(p.x - xs) < Z.ZP.SL / 2 + 0.05 && !b.userData.onTab) { const u = (p.x - xs + Z.ZP.SL / 2) / Z.ZP.SL; if (Math.abs(p.z) > 0.7 + 0.5 * u - 0.15 || Math.abs(p.x - xs) > Z.ZP.SL / 2 - 0.15) QA.fails.push(`${QA.t.toFixed(2)} ${id}: ladybird ${i} hanging off the slider edge`); }
      });
      if (kid.group.visible) { const p = kid.group.position; if (Math.abs(p.z) < Z.ZP.Z0 + zip.gap(p.x) + Z.ZP.TL / 2 + 0.4) QA.fails.push(`${QA.t.toFixed(2)} ${id}: Damon standing on the teeth`);
        if (Math.abs(p.x - D0.slider) < Z.ZP.SL / 2 + 1.6 && Math.abs(p.z) < 1.6) QA.fails.push(`${QA.t.toFixed(2)} ${id}: Damon inside the slider / tab`); }
    }
  };
  const pose = (pts, yaw, pitch, fov, box, roll = 0) => fitCam({ pts, dir: dirOf(yaw, pitch), fov, box, roll });
  const orbit = (pts, [y0, y1], [p0, p1], fov, box0, box1 = box0, roll = 0) => { const a = pose(pts, y0, p0, fov, box0, roll), b = pose(pts, y1, p1, fov, box1, roll); return { from: a.pos, to: b.pos, at: a.at, at2: b.at }; };
  const shake = (t, t0, amp = 0.05) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  const person = (p, h, w = 0.32) => [V3(p.x, p.y + 0.02, p.z), V3(p.x, p.y + h + 0.08, p.z), V3(p.x - w, p.y + h * 0.55, p.z), V3(p.x + w, p.y + h * 0.55, p.z)];
  const D = (name, pts, obj, o = {}) => ({ name, pts, obj, ...o });
  const BOX = [70, 930, 1010, 1820];

  // ══ 1 · "How does a zipper actually zip shut, and then come apart again?" ══ the giant slider races up past Damon, then back
  zip.set({ xs: 3.5 }); const S01 = orbit([...person(DAM, 1.4, 0.5), ...zip.sliderPts(true), ...zip.tabPts()], [0.3, 0.45], [0.2, 0.17], 60, [60, 930, 1020, 1840]);
  { const s0 = cut(0), wz = Wd('zip', 0), wa = Wd('apart', 0);
    add({ id: 'S01', at: s0, note: 'night, macro: Damon stands on a red jacket beside a GIANT brass zipper; the huge slider races up past him zipping it shut, then rattles back down and it springs open; a ladybird waits on the far side', draw(lt, d, t, blit) {
      gt = t; const xs = xsAt(t); resetD(t, xs, 0.3 + 0.15 * Math.sin(t * 6)); bugOnTape(bugs[0], 0.4, -3.3, Math.PI / 2, t);
      kid.group.visible = true; kid.at(DAM.x, 0, DAM.z); warm.position.set(DAM.x + 1.2, 2.4, DAM.z + 1.6); warm.intensity = 3;
      const sh = t > wz - 0.05 && t < wa; kid.set({ mood: t > wa ? 'worried' : sh ? 'shock' : 'happy', armL: sh ? [150, 10] : [30, 10], armR: sh ? [150, 10] : [30, 10], look: [-0.8, 0.2], sweat: t > wa ? 1 : 0, blink: blink(t) });
      const k = mv(lt, d), sk = shake(t, T2 - 0.05, 0.04); shoot('S01', ds, S01.from.clone().setY(S01.from.y + sk), S01.to.clone().setY(S01.to.y + sk), S01.at, S01.at2, k, { ...NIGHT, fov: 60 }, () => [D('slider', zip.sliderPts(), zip.slider, { exits: true, optional: true })], [kid]); blit();
    } });
    cue(s0 + 0.02, 'whoosh', { gain: 0.35 }); cue(T1, 'zip', { gain: 0.55 }); cue(T2 - 0.05, 'thud', { gain: 0.45 }); cue(T3, 'zip', { gain: 0.5 }); cue(wz, 'boing', { gain: 0.35 }); }

  // ══ 2 · "See, look closely at the teeth." ══ low and close along the open rows; Damon crouches to look
  zip.set({ xs: -3 }); const DAM2 = V3(-0.6, 0, 3.4);
  const S02 = orbit([...zip.rowPts(-1.4, 0.4), ...person(DAM2, 1.4, 0.45)], [0.95, 1.15], [0.24, 0.18], 54, BOX);
  { const s0 = cut(1), wt = Wd('teeth', 1);
    add({ id: 'S02', at: s0, note: 'low along the open rows of brass teeth, the desk lamp glowing behind; Damon leans in and points at the teeth on "closely"', draw(lt, d, t, blit) {
      gt = t; resetD(t, -3); kid.group.visible = true; kid.at(DAM2.x, 0, DAM2.z); warm.position.set(DAM2.x + 1, 2.2, DAM2.z + 1.4); warm.intensity = 2.5;
      kid.set({ mood: t > wt - 0.1 ? 'smug' : 'happy', lean: -8, armR: t > Wd('closely', 1) - 0.1 ? [160, -20] : [20, 10], armL: [20, 10], look: [-0.9, 0.6], blink: blink(t) });
      const k = mv(lt, d); shoot('S02', ds, S02.from, S02.to, S02.at, S02.at2, k, { ...NIGHT, fov: 54, push: 0 }, () => [D('teeth', zip.rowPts(-1.5, 0.2), zip)], [kid]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wt, 'pop', { gain: 0.45 }); }

  // ══ 3 · "Each one has a little bump on top," ══ blueprint: one big tooth turns; the bump on its top face glows
  const soloPts = () => { solo.updateWorldMatrix(true, true); const L2 = []; for (const x of [-0.12, 0.2]) for (const y of [-0.17, 0.17]) for (const z of [-0.42, 0.42]) L2.push(V3(x, y, z).applyMatrix4(solo.tooth.matrixWorld)); return L2; };
  const soloSet = (rotY, b, h) => { zx.visible = false; solo.visible = true; solo.position.set(0, 0, 0); solo.scale.setScalar(3); solo.rotation.set(0, rotY, 0); solo.tooth.rotation.z = Math.PI / 2; solo.glowBump(b); solo.glowHollow(h); };
  soloSet(-0.9, 0, 0); const S03 = orbit(soloPts(), [0.2, 0.05], [0.2, 0.15], 46, [120, 950, 960, 1720]);
  { const s0 = cut(2), wb = Wd('bump', 2);
    add({ id: 'S03', at: s0, note: 'x-ray blueprint: one giant tooth turns slowly; the little bump on top of it glows yellow and swells on "bump"', draw(lt, d, t, blit) {
      gt = t; soloSet(-0.9 + 0.5 * (t - s0), clamp((t - wb + 0.1) / 0.3), 0);
      const k = mv(lt, d); shoot('S03', bs, S03.from, S03.to, S03.at, S03.at2, k, { ...XRAY, fov: 46 }, () => [D('tooth', soloPts(), solo)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(wb, 'pop', { gain: 0.5 }); }

  // ══ 4 · "and a matching hollow underneath." ══ the tooth turns the other way: the hollow glows orange
  soloSet(2.2, 0, 0); const S04 = orbit(soloPts(), [-0.15, 0.05], [-0.62, -0.52], 46, [120, 950, 960, 1720]);
  { const s0 = cut(3), wh = Wd('hollow', 3);
    add({ id: 'S04', at: s0, note: 'x-ray, looking up from below: the matching hollow underneath the tooth glows orange on "hollow"', draw(lt, d, t, blit) {
      gt = t; soloSet(2.2 + 0.35 * (t - s0), 0.2, clamp((t - wh + 0.1) / 0.3));
      const k = mv(lt, d); shoot('S04', bs, S04.from, S04.to, S04.at, S04.at2, k, { ...XRAY, fov: 46 }, () => [D('tooth', soloPts(), solo)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(wh, 'tock', { gain: 0.5 }); }

  // ══ 5 · "The two rows are staggered," ══ top-down on the open rows: the offset is clear
  zip.set({ xs: -3 }); const S05 = orbit(zip.rowPts(-1.6, 1.0), [0, 0], [1.45, 1.38], 50, [60, 900, 1020, 1860]);
  { const s0 = cut(4), ws = Wd('staggered', 4);
    add({ id: 'S05', at: s0, note: 'straight down on the two open rows of teeth: each row is offset half a tooth from the other; a little shake on "staggered"', draw(lt, d, t, blit) {
      gt = t; resetD(t, -3);
      const k = mv(lt, d), sk = shake(t, ws, 0.05); shoot('S05', ds, S05.from.clone().setX(S05.from.x + sk), S05.to.clone().setX(S05.to.x + sk), S05.at, S05.at2, k, { ...NIGHT, fov: 50, aperture: 0 }, () => [D('teeth', zip.rowPts(-1.4, 0.4), zip)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(ws, 'tock', { gain: 0.45 }); }

  // ══ 6 · "so every tooth sits between two teeth on the other side." ══ top-down: the slider glides through and the rows interleave
  const xs6 = (t) => lerp(-3, 2.6, eio(clamp((t - L(5) + 0.1) / 2.8)));
  { const s0 = cut(5), wb = Wd('between', 5);
    add({ id: 'S06', at: s0, note: 'same top-down view: the slider glides in from the left and the two rows close up behind it, every tooth slotting between two teeth on the other side', draw(lt, d, t, blit) {
      gt = t; const xs = xs6(t); resetD(t, xs, 0.1);
      const k = mv(lt, d); shoot('S06', ds, S05.to, S05.to.clone().setX(S05.to.x + 0.4), S05.at2, S05.at2.clone().setX(S05.at2.x + 0.4), k, { ...NIGHT, fov: 50, aperture: 0 }, () => [D('meshed teeth', zip.rowPts(-1.6, -0.6), zip, { optional: true })]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.35 }); cue(L(5) + 0.1, 'zip', { gain: 0.45 }); cue(wb, 'pop', { gain: 0.4 }); }

  // ══ 7 · "The slider is the trick." ══ hero low angle: the chrome slider, Damon beside it, the ladybird riding on top
  const XS7 = 0.5, DAM7 = V3(0.2, 0, 2.6);
  zip.set({ xs: XS7 }); const S07 = orbit([...zip.sliderPts(true), ...person(DAM7, 1.4, 0.45)], [0.55, 0.3], [0.06, 0.1], 58, BOX);
  { const s0 = cut(6), wt = Wd('trick', 6);
    add({ id: 'S07', at: s0, note: 'hero low angle on the shiny slider parked on the zipper, the lamp glowing behind; Damon stands beside it, arms relaxed, sly on "trick"; the ladybird has climbed on top for a ride', draw(lt, d, t, blit) {
      gt = t; resetD(t, XS7, 0.35); bugOnPlate(bugs[0], XS7, 0.5, 0.78, 0.3, t);
      kid.group.visible = true; kid.at(DAM7.x, 0, DAM7.z); warm.position.set(DAM7.x + 1, 2.2, DAM7.z + 1.4); warm.intensity = 2.5;
      kid.set({ mood: t > wt - 0.1 ? 'sly' : 'happy', armL: [40, -60], armR: [40, -60], look: [-0.8, 0.3], blink: blink(t) });
      const k = mv(lt, d); shoot('S07', ds, S07.from, S07.to, S07.at, S07.at2, k, { ...NIGHT, fov: 58 }, () => [D('slider', zip.sliderPts(), zip.slider)], [kid]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wt, 'tock', { gain: 0.45 }); }

  // ══ 8 · "Inside, it's shaped like a Y." ══ blueprint from above: the slider goes see-through and a glowing Y appears
  const xray = (xs, ta = 0.2) => { solo.visible = false; zx.visible = true; zx.ychan.visible = true; zx.set({ xs, tab: ta }); zx.wedge.material.emissiveIntensity = 0.15; zx.wedge.material.color.set('#8A4A3A'); };
  xray(0); const S08 = orbit([...zx.sliderPts(true), V3(-1.2, 0, 0), V3(2.2, 0, -1.2), V3(2.2, 0, 1.2)], [0, 0], [1.5, 1.42], 46, [100, 960, 980, 1760]);
  { const s0 = cut(7), wy = Wd('Y', 7);
    add({ id: 'S08', at: s0, note: 'x-ray blueprint, straight down on the see-through slider: a glowing yellow Y lights up on "Y", two arms where the rows go in, one stem where they come out meshed', draw(lt, d, t, blit) {
      gt = t; xray(0); zx.ychan.visible = t > wy - 0.12; zx.ychan.children.forEach((c) => (c.material.emissiveIntensity = 0.4 + 1.6 * clamp((t - wy + 0.12) / 0.2)));
      const k = mv(lt, d); shoot('S08', bs, S08.from, S08.to, S08.at, S08.at2, k, { ...XRAY, fov: 46, upZ: true }, () => [D('Y channel', zx.sliderPts(), zx.slider)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(wy, 'ding', { gain: 0.45 }); }

  // ══ 9 · "Pull it up, and the Y squeezes both rows together at an angle," ══ x-ray 3/4: the slider moves up and the rows meet
  const xs9 = (t) => lerp(-2.0, 1.6, eio(clamp((t - Wd('Pull', 8)) / 3.6)));
  xray(-2); const S09a = zx.sliderPts(true); xray(1.6); const S09 = orbit([...zx.rowPts(-2.2, 3.0), ...S09a, ...zx.sliderPts(true)], [0.6, 0.45], [0.62, 0.55], 50, [60, 930, 1020, 1800], undefined, 0.3);
  { const s0 = cut(8), wq = Wd('squeezes', 8);
    add({ id: 'S09', at: s0, note: 'x-ray, high three-quarter: the see-through slider slides up the rows; inside the glowing Y the two rows are squeezed together at an angle and come out meshed', draw(lt, d, t, blit) {
      gt = t; xray(xs9(t), 0.9); zx.ychan.children.forEach((c) => (c.material.emissiveIntensity = 0.9 + 0.5 * clamp((t - wq) / 0.3)));
      const k = mv(lt, d); shoot('S09', bs, S09.from, S09.to, S09.at, S09.at2, k, { ...XRAY, fov: 50, roll: 0.3 }, () => [D('slider', zx.sliderPts(), zx.slider)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Pull', 8), 'zip', { gain: 0.45 }); cue(wq, 'slide', { dur: 1.6, gain: 0.35 }); }

  // ══ 10 · "so each bump snaps into the next hollow," ══ x-ray close behind the slider: glowing bumps tuck into the hollows
  const xs10 = (t) => lerp(0.2, 1.4, clamp((t - L(9)) / 2.4));
  xray(0.8); const S10 = orbit(zx.rowPts(-0.9, 0.3), [-0.45, -0.25], [0.55, 0.5], 46, [120, 960, 960, 1740]);
  { const s0 = cut(9), ws = Wd('snaps', 9);
    add({ id: 'S10', at: s0, note: 'x-ray close on the teeth just behind the slider: each tooth\'s glowing bump tucks into the next tooth\'s hollow as the rows mesh; a pop on "snaps"', draw(lt, d, t, blit) {
      gt = t; xray(xs10(t), 0.9); zx.ychan.visible = false;
      const k = mv(lt, d), sk = shake(t, ws, 0.03); shoot('S10', bs, S10.from.clone().setY(S10.from.y + sk), S10.to.clone().setY(S10.to.y + sk), S10.at, S10.at2, k, { ...XRAY, fov: 46 }, () => [D('meshed teeth', zx.rowPts(-0.6, 0.0), zx)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(ws, 'pop', { gain: 0.55 }); }

  // ══ 10b · "like spoons stacking." ══ three spoons nest one into another on the desk
  const spoonsAt = (t, t0) => spoons.forEach((s, i) => { const a = i === 0 ? 1 : eo(clamp((t - t0 - (i - 1) * 0.35) / 0.3)); s.position.set(0, 0.23 + i * 0.075 + (1 - a) * 1.2, 0); s.rotation.set(0, i * 0.42, 0); s.visible = i === 0 || t > t0 + (i - 1) * 0.35 - 0.05; });
  const spoonPts = [V3(-2.6, 0.05, 0), V3(0.7, 0.05, 0), V3(-2.0, 0.3, -1.3), V3(-0.3, 0.5, 0.6), V3(-0.3, 0.5, -0.6)];
  const S10b = orbit(spoonPts, [0.3, 0.5], [0.45, 0.38], 48, [100, 960, 980, 1760]);
  { const s0 = Wd('like', 9) - 0.06;
    add({ id: 'S10b', at: s0, note: 'a spoon on the desk under warm lamp light; a second and a third drop in and nest snugly into each other, like the teeth', draw(lt, d, t, blit) {
      gt = t; spoonsAt(t, s0 + 0.15);
      const k = mv(lt, d); shoot('S10b', sp, S10b.from, S10b.to, S10b.at, S10b.at2, k, { ...NIGHT, fov: 48, aperture: 0 }, () => []); blit();
    } });
    cue(s0 + 0.45, 'tock', { gain: 0.45 }); }

  // ══ 11 · "Pull it down, and a little wedge in the middle pries them apart again." ══ x-ray: the slider slides back, the wedge glows
  const xs11 = (t) => lerp(1.6, -1.8, eio(clamp((t - Wd('Pull', 10)) / 3.2)));
  xray(1.6); const S11a = zx.sliderPts(true); xray(-1.8); const S11 = orbit([...zx.rowPts(-2.4, 2.6), ...S11a, ...zx.sliderPts(true)], [-0.45, -0.3], [0.7, 0.62], 50, [60, 930, 1020, 1800], undefined, -0.3);
  { const s0 = cut(10), ww = Wd('wedge', 10), wp = Wd('pries', 10);
    add({ id: 'S11', at: s0, note: 'x-ray, high three-quarter: the slider slides back down; on "wedge" the little wedge in the middle of the Y glows red-orange and splits the meshed rows apart ahead of it', draw(lt, d, t, blit) {
      gt = t; xray(xs11(t), 0.9); const wk = clamp((t - ww + 0.1) / 0.3); zx.wedge.material.emissiveIntensity = 0.15 + 2.4 * wk; zx.wedge.material.color.set(wk > 0.05 ? '#FF7A3A' : '#8A4A3A');
      const k = mv(lt, d), sk = shake(t, wp, 0.03); shoot('S11', bs, S11.from.clone().setY(S11.from.y + sk), S11.to.clone().setY(S11.to.y + sk), S11.at, S11.at2, k, { ...XRAY, fov: 50, roll: -0.3 }, () => [D('slider', zx.sliderPts(), zx.slider)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(Wd('Pull', 10), 'zip', { gain: 0.45 }); cue(ww, 'tock', { gain: 0.5 }); cue(wp, 'pop', { gain: 0.45 }); }

  // ══ 12 · "Here's the funny part." ══ Damon cracks up beside the slider; the ladybird has brought a friend
  const XS12 = 0.5, DAM12 = V3(-1.9, 0, 2.9);
  zip.set({ xs: XS12 }); const S12 = orbit([...person(DAM12, 1.4, 0.5), ...zip.sliderPts(true)], [-0.4, -0.2], [0.08, 0.1], 58, BOX);
  { const s0 = cut(11), wf = Wd('funny', 11);
    add({ id: 'S12', at: s0, note: 'Damon cracks up on "funny" beside the parked slider; a second ladybird has joined the first on top of it', draw(lt, d, t, blit) {
      gt = t; resetD(t, XS12, 0.35); bugOnPlate(bugs[0], XS12, 0.5, 0.78, 0.3, t); bugOnPlate(bugs[1], XS12, 0.5, -0.78, -0.3, t + 1);
      kid.group.visible = true; kid.at(DAM12.x, 0, DAM12.z); warm.position.set(DAM12.x + 1, 2.2, DAM12.z + 1.4); warm.intensity = 2.5;
      kid.set({ mood: t > wf ? 'laugh' : 'sly', armL: [40, -60], armR: [40, -60], look: [0.6, 0.2], bob: t > wf ? Math.abs(Math.sin(t * 14)) * 10 : 0, blink: blink(t) });
      const k = mv(lt, d); shoot('S12', ds, S12.from, S12.to, S12.at, S12.at2, k, { ...NIGHT, fov: 58 }, () => [D('slider', zip.sliderPts().slice(0, 2), zip.slider)], [kid]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.45 }); cue(wf, 'boing', { gain: 0.5 }); }

  // ══ 13 · "Check the slider on almost any zip." ══ push in over Damon's shoulder onto the slider's top
  const XS13 = 0.5, DAM13 = V3(1.6, 0, 2.7);
  zip.set({ xs: XS13 }); const S13 = orbit([...zip.sliderPts(true), ...person(DAM13, 1.4, 0.45)], [0.25, 0.12], [0.42, 0.52], 54, BOX, [40, 900, 1040, 1860]);
  { const s0 = cut(12), wc = Wd('Check', 12);
    add({ id: 'S13', at: s0, note: 'the camera pushes in over Damon onto the top of the slider; he points down at it on "Check"', draw(lt, d, t, blit) {
      gt = t; resetD(t, XS13, 0.35); bugOnPlate(bugs[0], XS13, 0.5, 0.78, 0.3, t); bugOnPlate(bugs[1], XS13, 0.5, -0.78, -0.3, t + 1); kid.group.visible = true; kid.at(DAM13.x, 0, DAM13.z); warm.position.set(DAM13.x + 1, 2.2, DAM13.z + 1.4); warm.intensity = 2.5;
      kid.set({ mood: 'smug', armL: t > wc - 0.1 ? [160, -20] : [20, 10], armR: [20, 10], look: [-0.7, 0.8], blink: blink(t) });
      const k = mv(lt, d); shoot('S13', ds, S13.from, S13.to, S13.at, S13.at2, k, { ...NIGHT, fov: 54, push: 0 }, () => [D('slider', zip.sliderPts(), zip.slider)], [kid]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wc, 'pop', { gain: 0.4 }); }

  // ══ 14 · "See those three letters? Y, K, K." ══ straight down on the slider top: the letters shine one by one
  zip.set({ xs: XS13, tab: 0 }); const S14 = orbit([...zip.lettersPts(), V3(XS13 + 0.75, 0.6, 1.0), V3(XS13 + 0.75, 0.6, -1.0), V3(XS13 + 0.25, 0.6, 1.0), V3(XS13 + 0.25, 0.6, -1.0)], [0, 0], [1.42, 1.5], 40, [120, 980, 960, 1720]);
  { const s0 = cut(13), wy = Wd('Y', 13), ks = lineWords(13).filter((w) => /^k/i.test(w.w)), wk1 = ks[0].s, wk2 = ks[1].s;
    add({ id: 'S14', at: s0, note: 'straight down on the slider top: the stamped letters Y K K catch the lamp light and gleam, with a little bump of the camera on each letter', draw(lt, d, t, blit) {
      gt = t; resetD(t, XS13, 0); bugOnPlate(bugs[0], XS13, 0.5, 0.78, 0.3, t); bugOnPlate(bugs[1], XS13, 0.5, -0.78, -0.3, t + 1); zip.slider.letterGlow(clamp((t - wy + 0.05) / 0.2));
      const sk = shake(t, wy, 0.02) + shake(t, wk1, 0.02) + shake(t, wk2, 0.02);
      const k = mv(lt, d); shoot('S14', ds, S14.from.clone().setX(S14.from.x + sk), S14.to.clone().setX(S14.to.x + sk), S14.at, S14.at2, k, { ...NIGHT, fov: 40, aperture: 0, upZ: true }, () => [D('YKK letters', zip.lettersPts(), zip.slider)]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wy, 'stamp', { gain: 0.4 }); cue(wk1, 'stamp', { gain: 0.4 }); cue(wk2, 'stamp', { gain: 0.4 }); }

  // ══ 15 · "That one company makes about half the zippers in the world." ══ Damon holds up a 1 IN 2 sign, jaw dropped
  const DAM15 = V3(-1.0, 0, 3.0);
  zip.set({ xs: XS13 }); board.position.set(DAM15.x + 1.25, 0, DAM15.z - 0.3); board.rotation.y = -0.25; const S15 = orbit([...person(DAM15, 1.4, 0.5), ...boardPts()], [0.3, 0.12], [0.02, 0.05], 56, [100, 930, 980, 1800]);
  { const s0 = cut(14), wh = Wd('half', 14);
    add({ id: 'S15', at: s0, note: 'Damon points at a yellow signboard planted in the jacket reading 1 IN 2 ZIPPERS and gasps on "half", the giant zipper and lamp behind him', draw(lt, d, t, blit) {
      gt = t; resetD(t, XS13, 0.35); bugOnPlate(bugs[0], XS13, 0.5, 0.78, 0.3, t); bugOnPlate(bugs[1], XS13, 0.5, -0.78, -0.3, t + 1); kid.group.visible = true; kid.at(DAM15.x, 0, DAM15.z); warm.position.set(DAM15.x + 1, 2.4, DAM15.z + 1.6); warm.intensity = 3;
      board.visible = true; kid.set({ mood: t > wh ? 'shock' : 'proud', armR: [150, -10], armL: t > wh ? [150, 10] : [20, 10], look: [0.8, -0.3], blink: blink(t) });
      const k = mv(lt, d); shoot('S15', ds, S15.from, S15.to, S15.at, S15.at2, k, { ...NIGHT, fov: 56 }, () => [D('1 IN 2 sign', boardPts(), board)], [kid]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(wh, 'boing', { gain: 0.45 }); }

  // ══ 16 · "So every zip is a tiny Y, stacking spoons, all day long." ══ bookend: S01's camera, zipper shut, ladybird train on the tab
  const XS16 = 3.5;
  { const s0 = cut(15), wy = Wd('Y', 15);
    add({ id: 'S16', at: s0, note: 'S01\'s camera again: the zipper is zipped shut with the slider parked where it stopped; three ladybirds ride the pull tab like a little train; Damon gives a smug thumbs-up; hard cut on "long"', draw(lt, d, t, blit) {
      gt = t; resetD(t, XS16, 0.0); [0, 1, 2].forEach((i) => bugOnTab(bugs[i], i, t + i));
      kid.group.visible = true; kid.at(DAM.x, 0, DAM.z); warm.position.set(DAM.x + 1.2, 2.4, DAM.z + 1.6); warm.intensity = 3;
      const th = t > wy - 0.1; kid.set({ mood: th ? 'smug' : 'happy', armL: [20, 10], armR: th ? [120, 40] : [20, 10], holdR: th ? THUMB : null, v: th ? 'thumb' : '', look: [-0.8, 0.1], blink: blink(t) });
      const k = mv(lt, d), tc = zip.tabPts()[0].lerp(V3(DAM.x, 0.8, DAM.z), 0.5); shoot('S16', ds, S01.from, S01.from.clone().lerp(tc, 0.16), S01.at, S01.at.clone().lerp(tc, 0.35), k, { ...NIGHT, fov: 60, push: 0 }, () => [D('slider front', zip.sliderPts().slice(2), zip.slider)], [kid]); blit();
    } });
    cue(s0, 'whoosh', { gain: 0.35 }); cue(wy, 'pop', { gain: 0.4 }); cue(Wd('long', 15) - 0.05, 'ding', { gain: 0.45 }); }

  return { shots: S, cues: CUES };
}
