// WHAT'S REALLY UNDER THE ROAD OUTSIDE YOUR HOUSE: the shot list (Tall Tale 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as RD from './core/road.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// the cast (original characters)
const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  boss: { body: '#F28C28', pattern: 'hivis', patCol: '#F2E33A', hat: 'hardhat', hatCol: '#F6F6F2', extra: ['mustache'] },
  crew: { body: '#3E5FA8', pattern: 'hivis', patCol: '#F28C28', hat: 'hardhat', hatCol: '#F2C230' },
  driver: { body: '#2E8A5A', pattern: 'hivis', patCol: '#F2E33A', hat: 'hardhat', hatCol: '#F28C28', extra: ['glasses'] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { street: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 }, field: { bloom: 0.22, aperture: 0.001, maxblur: 0.007 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at); cam.updateMatrixWorld();
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const proj = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const hideAll = (list) => list.forEach((p) => (p.group.visible = false));
  const show = (...list) => list.forEach((p) => (p.group.visible = true));

  // ── the suburban street ──────────────────────────────────────────────
  const SB = RD.suburb(E); const sb = SB.scene;
  SB.sun.key.target.position.set(0, 0, -10); SB.sun.key.position.set(9, 14, -2);
  Object.assign(SB.sun.key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22 }); SB.sun.key.shadow.camera.updateProjectionMatrix();
  const ZB = -6;                                                     // where the cake slice lifts out
  const slice = RD.layerBlock(7.0, 2.4); slice.position.set(0, 0, ZB); sb.add(slice);
  const pit = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.62, 2.4), WD.mat({ color: '#3A2418', side: THREE.BackSide })); pit.position.set(0, -0.8, ZB); sb.add(pit);
  const asphB = SB.strip('asphalt', 0.014, 1.6);                     // second asphalt piece (the far side of the slice)
  const dig = RD.digger(); sb.add(dig);
  const TR0 = -9.9, TR1 = -13.3, TRD = 1.5;                         // the trench the digger works in
  const trench = new THREE.Mesh(new THREE.BoxGeometry(7.0, TRD, TR0 - TR1), WD.mat({ map: RD.LT.dirt([3, 1]), side: THREE.BackSide })); trench.position.set(0, -TRD / 2, (TR0 + TR1) / 2); sb.add(trench);
  const dirt2 = SB.strip('dirt', 0.002, 1);
  const dirtPile = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), WD.mat({ map: RD.LT.dirt([1, 1]) })); dirtPile.scale.set(1.2, 0.7, 1.0); sb.add(dirtPile);
  const smallRoll = RD.roller(); sb.add(smallRoll);
  const truck = RD.dumpTruck('rock'); sb.add(truck);
  const rockPile = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), WD.mat({ map: RD.LT.rock([1, 1]) })); sb.add(rockPile);
  const pav = RD.paver(); sb.add(pav);
  const bigRoll = RD.roller({ big: true, col: '#F2C230' }); sb.add(bigRoll);
  const sbSteam = RD.puffs(sb, 36, '#FFFFFF'), sbSmoke = RD.puffs(sb, 10, '#6A6A74');
  const PH = V3(1.75, 0, -20);                                       // the pothole
  const holed = RD.holedAsphalt(7.0, SB.z0 - SB.zEnd, PH.x, PH.z - (SB.z0 + SB.zEnd) / 2, 0.62, 0.014); holed.position.z = (SB.z0 + SB.zEnd) / 2; sb.add(holed);
  const hole = RD.pothole(0.62); hole.position.copy(PH); sb.add(hole);
  const sbCar = WD.car('#7A2E2E'); sb.add(sbCar);
  const sbKid = person('kid', { height: 1.4 }), sbBoss = person('boss'), sbCrew = person('crew'), sbDrv = person('driver');
  [sbKid, sbBoss, sbCrew, sbDrv].forEach((p) => sb.add(p.group));
  const sbPeople = [sbKid, sbBoss, sbCrew, sbDrv];
  const machines = [dig, dirtPile, smallRoll, truck, rockPile, pav, bigRoll, sbCar, trench];
  // set the street up for a shot: road stage + which props are on
  const street = (stage, on = [], o = {}) => {
    machines.forEach((m) => (m.visible = on.includes(m)));
    SB.stage(stage); asphB.visible = false; dirt2.visible = false;
    slice.visible = !!o.slice; pit.visible = !!o.slice; holed.visible = !!o.hole; hole.visible = !!o.hole;
    sbSteam.update(0, [V3(0, -50, 0)], 0); sbSmoke.update(0, [V3(0, -50, 0)], 0);
    hideAll(sbPeople);
  };
  const seatOn = (p, m) => { m.updateMatrixWorld(true); const w = m.localToWorld(m.seat.clone()); p.at(w.x, w.y - 0.39, w.z); };   // sitting toon: hips 0.39 m above its feet

  // ── the park display (layer cake, crowned + flat sections) ──────────
  const LB = RD.lab(E); const lb = LB.scene;
  Object.assign(LB.sun.key.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22 }); LB.sun.key.shadow.camera.updateProjectionMatrix();
  const toy = WD.car('#3C6FB6'); toy.scale.setScalar(0.42); toy.rotation.y = Math.PI / 2; lb.add(toy);
  const cone = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#FF8A3D', transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  cone.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); lb.add(cone);
  const setCone = (cx, k) => { const top = LB.block.total, zf = -4 + 1.51, h = top * k, hw = 0.12 + k * 1.55; const a = cone.geometry.attributes.position.array;
    a.set([cx - 0.12, top, zf, cx + 0.12, top, zf, cx + hw, top - h, zf]); cone.geometry.attributes.position.needsUpdate = true; cone.geometry.computeBoundingSphere(); };
  const cone2 = cone.clone(); cone2.geometry = new THREE.BufferGeometry(); cone2.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); lb.add(cone2);
  const setCone2 = (cx, k) => { const top = LB.block.total, zf = -4 + 1.51, h = top * k, hw = 0.12 + k * 1.55; const a = cone2.geometry.attributes.position.array;
    a.set([cx - 0.12, top, zf, cx + hw, top - h, zf, cx - hw, top - h, zf]); cone2.geometry.attributes.position.needsUpdate = true; cone2.geometry.computeBoundingSphere(); };
  const lbRain = RD.rain(lb, [0, 22, -7, -1], 8, 900);
  const storm = WD.clouds(lb, [[4, 7.5, -5, 3.4], [8.5, 7.8, -4, 3.0], [14, 7.6, -5, 3.4], [18.5, 7.9, -4, 3.0]], '#8D97AA');
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: '#7CC6F2', roughness: 0.1, metalness: 0.1 }), 40); lb.add(drops);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: '#6FA8CF', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.8 })); puddle.rotation.x = -Math.PI / 2; lb.add(puddle);
  const cracks = new THREE.Group(); lb.add(cracks);
  [[0, 0, 1.6, 0.3], [0.7, 0.2, 1.0, -0.6], [-0.6, -0.3, 1.1, 0.9], [0.2, 0.7, 0.8, 1.5]].forEach(([x, z, l, a]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(l, 0.02, 0.05), new THREE.MeshBasicMaterial({ color: '#141318' })); c.position.set(x, 0, z); c.rotation.y = a; cracks.add(c); });
  const lbBoss = person('boss'), lbKid = person('kid', { height: 1.4 }); [lbBoss, lbKid].forEach((p) => lb.add(p.group));
  const lbPeople = [lbBoss, lbKid];
  const labSet = (o = {}) => { toy.visible = !!o.toy; cone.visible = cone2.visible = !!o.cone; lbRain.update(0, 0); storm.forEach((s) => (s.visible = !!o.storm)); drops.visible = false; puddle.visible = false; cracks.visible = false; hideAll(lbPeople); };

  // ── the country road ─────────────────────────────────────────────────
  const BU = RD.bush(E); const bu = BU.scene;
  Object.assign(BU.sun.key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22 }); BU.sun.key.shadow.camera.updateProjectionMatrix();
  const spray = RD.sprayTruck(); bu.add(spray);
  const chipper = RD.dumpTruck('gravel'); bu.add(chipper);
  const buSmoke = RD.puffs(bu, 30, '#3E3A44');
  const chipsIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.05, 0.06), WD.mat({ color: '#B5AA9C' }), 260); bu.add(chipsIM);
  const m4 = new THREE.Matrix4();
  const chipsFall = (t, zc, on) => { chipsIM.visible = on; if (!on) return; for (let i = 0; i < 260; i++) { const age = (t * 1.6 + rnd(i * 1.9)) % 1; m4.makeRotationY(rnd(i) * 6); m4.setPosition(-3.1 + rnd(i * 3.3) * 6.2, 1.05 * (1 - age * age), zc + (rnd(i * 5.1) - 0.5) * 0.5 - age * 0.25); chipsIM.setMatrixAt(i, m4); } chipsIM.instanceMatrix.needsUpdate = true; };
  const buKid = person('kid', { height: 1.4 }), buDrv = person('driver'); [buKid, buDrv].forEach((p) => bu.add(p.group));
  const buPeople = [buKid, buDrv];

  // ══ 1 · "The road outside your house" ══
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'kid on the footpath beside a shiny new road, houses behind; push in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); street({ dirt: true, rock: true, gravel: true, asphalt: true, lines: true });
      show(sbKid); sbKid.at(4.45, 0.12, -3.2); sbKid.set({ mood: 'happy', armR: [40, -20], look: [-0.5, 0.2], blink: blink(t) });
      shoot(sb, sbPeople, V3(-1.2, 2.6, 6.5), V3(0.8, 1.7, 2.6), V3(2.4, 1.0, -4.5), V3(3.4, 0.9, -3.6), k, { ...LOOKS.street, fov: 44 });
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(Wd('house', 0), 'ding', { gain: 0.6 }); }

  // ══ 2 · "isn't just a strip of black stuff." ══
  { const st = cut(1), wb = Wd('black', 1);
    add({ id: 'S02', at: st, note: 'kid taps the asphalt with a foot and shrugs (smug); low angle', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); street({ dirt: true, rock: true, gravel: true, asphalt: true, lines: true });
      show(sbKid); sbKid.at(2.9, 0.014, -3.6);
      const tap = Math.sin(t * 14) > 0.2 && t < wb + 0.2;
      sbKid.set({ mood: t > wb ? 'smug' : 'neutral', legs: tap ? 'walk' : 'stand', phase: 1.2, armL: t > wb ? [60, -60] : [10, 6], armR: t > wb ? [60, -60] : [10, 6], look: [0, 0.7], blink: blink(t) });
      shoot(sb, sbPeople, V3(1.0, 0.45, -0.9), V3(1.3, 0.55, -1.6), V3(2.9, 0.55, -3.6), null, k, LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 3; i++) cue(st + 0.25 + i * 0.45, 'tock', { gain: 0.7 }); cue(wb + 0.05, 'boing', { gain: 0.4 }); }

  // ══ 3 · "It's a stack of layers, and you only ever see the top one." ══
  { const st = cut(2), wl = Wd('layers', 2), wt = Wd('top', 2);
    add({ id: 'S03', at: st, note: 'a slice of road lifts out like cake: four coloured layers; kid shocked; ding on "top"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); street({ dirt: [SB.z0, ZB + 1.2], rock: [SB.z0, ZB + 1.2], gravel: [SB.z0, ZB + 1.2], asphalt: [SB.z0, ZB + 1.2] }, [], { slice: true });
      ['dirt', 'rock', 'gravel'].forEach((key) => { }); asphB.visible = true; asphB.span(ZB - 1.2, SB.zEnd);
      const up = eob(clamp((t - (wl - 0.7)) / 0.8)); slice.position.y = up * 1.85; slice.rotation.y = up * 0.12 + Math.sin(t * 2) * 0.02 * up;
      SB.lines.visible = up < 0.02;
      show(sbKid); sbKid.at(-4.5, 0.12, -2.6); sbKid.set({ mood: up > 0.3 ? 'shock' : 'neutral', armL: up > 0.3 ? [150, 10] : [10, 6], armR: up > 0.3 ? [150, 10] : [10, 6], look: [0.7, -0.2], blink: blink(t) });
      shoot(sb, sbPeople, V3(-8.5, 4.6, 7.5), V3(-7.6, 3.4, 4.2), V3(-1.5, 1.0, ZB), V3(-1.2, 1.3, ZB), k, { ...LOOKS.street, fov: 44 });
      blit();
      const sp = clamp((t - wt) / 0.5);
      if (sp > 0 && sp < 1) { const [x, y] = proj(V3(-2.2, slice.position.y + 0.05, ZB + 1.2)); ctx.save(); ctx.translate(x, y); ctx.globalAlpha = Math.sin(Math.PI * sp); ctx.fillStyle = '#FFF6C8';
        for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.ellipse(0, 0, 70 * eo(sp), 9, 0, 0, 7); ctx.fill(); } ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wl - 0.7, 'slide', { dur: 0.8, gain: 0.6 }); cue(wl + 0.1, 'boing', { gain: 0.5 }); cue(wt, 'sparkle', { gain: 0.6 }); }

  // ══ 4 · "See, first, a crew digs down to the dirt," ══
  { const st = cut(3), wdg = Wd('digs', 3), wd = Wd('dirt', 3);
    // bucket-pivot path relative to the boom pivot: [time, u ahead, v up, curl, swing, load]
    const KEYS = [[st, 3.0, -0.3, 0.0, 0, 0], [wdg - 0.15, 4.0, -2.05, -0.35, 0, 0], [wd - 0.2, 2.75, -1.95, 0.95, 0, 1], [wd + 0.55, 3.0, 0.5, 1.25, 0.1, 1], [L(4), 3.0, 0.7, 1.25, 0.75, 1]];
    const pose = (t) => { let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++; const A = KEYS[i], B = KEYS[i + 1], k = eio(clamp((t - A[0]) / (B[0] - A[0])));
      return { u: lerp(A[1], B[1], k), v: lerp(A[2], B[2], k), c: lerp(A[3], B[3], k), sw: lerp(A[4], B[4], k), load: (k > 0.4 ? B : A)[5] }; };
    add({ id: 'S04', at: st, note: 'rewind: dirt street; the digger reaches into a trench, scoops on "digs", lifts a full bucket out on "dirt"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); street({ dirt: [SB.z0, TR0] }, [dig, dirtPile, trench]); dirt2.visible = true; dirt2.span(TR1, SB.zEnd);
      dig.position.set(0.2, 0, -7.0); dig.rotation.y = Math.PI; const P = pose(t); dig.reach(P.u, P.v, P.c, P.sw); dig.load(!!P.load);
      dirtPile.position.set(-2.6, 0, -6.2); dirtPile.scale.set(1.1, 0.7, 1.0);
      show(sbBoss); sbBoss.at(-2.4, 0.002, -14.0); sbBoss.set({ mood: 'smug', armL: [60, -80], holdL: PROPS.clipboard, armR: [120, 20], look: [-0.5, 0], v: 'cb', blink: blink(t) });
      shoot(sb, sbPeople, V3(9.0, 5.6, -18.6), V3(8.0, 5.0, -17.2), V3(-0.3, 0.8, -9.5), V3(-0.2, 0.7, -9.9), k, { ...LOOKS.street, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st, 'chug', { dur: L(4) - st, gain: 0.5 }); cue(wdg - 0.15, 'thud', { gain: 0.6 }); cue(wd - 0.2, 'slide', { dur: 0.4, gain: 0.4 }); cue(wd, 'plop', { gain: 0.6 }); }

  // ══ 5 · "and squashes it flat so nothing sinks later." ══
  { const st = cut(4), wf = Wd('flat', 4);
    add({ id: 'S05', at: st, note: 'small roller packs the dirt flat, driver bobbing; thuds; punch-in on "flat"', draw(lt, d, t, blit) {
      street({ dirt: true }, [smallRoll]); const z = -6 - lt * 1.4; smallRoll.position.set(0.8, 0, z); smallRoll.rotation.y = Math.PI; smallRoll.roll(lt * 1.4);
      show(sbDrv); seatOn(sbDrv, smallRoll); sbDrv.set({ mood: t > wf ? 'proud' : 'happy', legs: 'sit', armL: [60, -70], armR: [60, -70], bob: Math.abs(Math.sin(t * 10)) * 8, blink: blink(t) });
      const punch = eo(clamp((t - wf) / 0.3));
      shoot(sb, sbPeople, mix(V3(8.0, 2.6, z + 5.0), V3(7.2, 2.4, z + 3.4), eio(clamp(lt / d))), mix(V3(7.2, 2.4, z + 3.4), V3(5.6, 2.1, z + 2.2), punch), V3(0.8, 1.1, z), null, punch, LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st, 'chug', { dur: L(5) - st, gain: 0.45 }); [0.3, 0.9, 1.5].forEach((o) => cue(st + o, 'thud', { gain: 0.5 })); cue(wf, 'thud', { gain: 0.9 }); }

  // ══ 6 · "Then trucks dump a thick bed of crushed rock," ══
  { const st = cut(5), wr = Wd('rock', 5);
    add({ id: 'S06', at: st, note: 'tipper truck tips, a pile of grey rock lands, the rock layer spreads; plop on "rock"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const tip = eo(clamp((t - (wr - 1.3)) / 1.0));
      street({ dirt: true, rock: [SB.z0, lerp(-9.5, -12.0, eo(clamp((t - wr) / 0.5)))] }, [truck, rockPile]);
      truck.position.set(0.4, 0, -14.2); truck.rotation.y = Math.PI; truck.tip(tip);
      const pl = eob(clamp((t - wr + 0.15) / 0.4)); rockPile.visible = pl > 0.01; rockPile.position.set(0.4, 0, -10.6); rockPile.scale.set(1.6 * pl + 0.001, 0.8 * pl + 0.001, 1.2 * pl + 0.001);
      show(sbBoss); sbBoss.at(-2.7, 0, -9.7); sbBoss.set({ mood: t > wr ? 'happy' : 'neutral', armR: [150, 30], armL: [20, 10], look: [0.6, 0], blink: blink(t) });
      shoot(sb, sbPeople, V3(-7.5, 3.4, -2.5), V3(-6.6, 2.8, -4.8), V3(-0.6, 1.3, -11.8), null, k, LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wr - 1.3, 'slide', { dur: 1.0, gain: 0.5 }); cue(wr, 'plop', { gain: 1 }); cue(wr + 0.12, 'thud', { gain: 0.6 }); }

  // ══ 7 · "which spreads out the weight of every car" ══
  { const st = cut(6), ww = Wd('weight', 6);
    add({ id: 'S07', at: st, note: 'park display: giant layer cake, a toy car on top; an orange load cone spreads down on "weight"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); labSet({ toy: true, cone: true });
      const cx = -6.9 + lt * 0.35; toy.position.set(cx, LB.block.total, -3.6);
      const g = eo(clamp((t - ww + 0.1) / 0.9)); setCone(cx, g); setCone2(cx, g);
      show(lbBoss); lbBoss.at(-3.6, 0, -2.1); lbBoss.set({ mood: 'smug', armR: [110, 40], armL: [20, 10], look: [-0.6, 0], blink: blink(t) });
      shoot(lb, lbPeople, V3(-5.4, 2.0, 6.2), V3(-5.7, 1.7, 4.6), V3(-6, 1.5, -3.5), null, k, LOOKS.field);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(ww, 'slide', { dur: 0.8, gain: 0.5 }); }

  // ══ 8 · "so the ground underneath doesn't crack." ══
  { const st = cut(7), wc = Wd('crack', 7);
    add({ id: 'S08', at: st, note: 'close on the bottom (dirt) layer: intact; foreman gives a thumbs-up on "crack"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); labSet({ toy: true, cone: true }); toy.position.set(-6.1, LB.block.total, -3.6); setCone(-6.1, 1); setCone2(-6.1, 1);
      show(lbBoss); lbBoss.at(-4.7, 0, -1.4);
      const up = eob(clamp((t - wc + 0.3) / 0.35));
      lbBoss.set({ mood: up > 0.5 ? 'proud' : 'neutral', armR: [lerp(20, 120, up), lerp(10, 40, up)], holdR: up > 0.5 ? PROPS.thumb : null, v: up > 0.5 ? 'th' : 'no', look: [-0.4, 0.3], blink: blink(t) });
      shoot(lb, lbPeople, V3(-3.0, 1.1, 2.4), V3(-3.4, 1.0, 1.4), V3(-5.6, 0.6, -2.4), V3(-4.9, 0.8, -2.2), k, LOOKS.field);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wc, 'ding', { gain: 0.8 }); }

  // ══ 9 · "Next comes a finer layer of rock," ══
  { const st = cut(8), wf = Wd('finer', 8);
    add({ id: 'S09', at: st, note: 'crew member rakes the finer gravel layer out over the rock', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const gz = lerp(-2.5, -7.5, clamp(lt / d));
      street({ dirt: true, rock: true, gravel: [SB.z0, gz] });
      show(sbCrew); sbCrew.at(0.6, 0.01, gz - 0.7); const sw = Math.sin(t * 6);
      sbCrew.set({ mood: t > wf ? 'happy' : 'neutral', armR: [60 + sw * 25, -40], armL: [70 + sw * 25, -50], holdR: PROPS.rake, v: 'rk', legs: 'walk', phase: t * 3, look: [0, 0.6], blink: blink(t) });
      shoot(sb, sbPeople, V3(-4.6, 1.9, gz + 3.0), V3(-4.0, 1.7, gz + 1.6), V3(0.3, 0.6, gz - 0.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); [0, 0.5, 1.0, 1.5].forEach((o) => cue(st + 0.2 + o, 'slide', { dur: 0.3, gain: 0.25 })); }

  // ══ 10 · "rolled until it's packed rock-hard." ══
  { const st = cut(9), wh = Wd('rock-hard', 9);
    add({ id: 'S10', at: st, note: 'roller drum rolls straight at the camera over the gravel; boing on "rock-hard"', draw(lt, d, t, blit) {
      street({ dirt: true, rock: true, gravel: true }, [smallRoll]); const z = -9 - lt * 1.5; smallRoll.position.set(0.2, 0, z); smallRoll.rotation.y = Math.PI; smallRoll.roll(lt * 1.5 + 3);
      show(sbDrv); seatOn(sbDrv, smallRoll);
      const hit = clamp((t - wh) / 0.3);
      sbDrv.set({ mood: t > wh ? 'laugh' : 'happy', legs: 'sit', armL: [60, -70], armR: t > wh ? [150, 20] : [60, -70], bob: Math.abs(Math.sin(t * 12)) * 8 + (hit > 0 && hit < 1 ? -20 * Math.sin(Math.PI * hit) : 0), blink: blink(t) });
      shoot(sb, sbPeople, V3(2.4, 1.4, -19.8), V3(2.0, 1.4, -18.8), V3(0.2, 1.3, z), null, eio(clamp(lt / d)), LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st, 'chug', { dur: L(10) - st, gain: 0.45 }); cue(wh, 'boing', { gain: 0.9 }); }

  // ══ 11 · "Only then does the asphalt show up," ══
  const P0 = -27;                                                    // paver z at the start of line 10
  const pavZ = (t) => P0 + (t - cut(10)) * 0.7;
  { const st = cut(10), wa = Wd('asphalt', 10);
    add({ id: 'S11', at: st, note: 'the orange paving machine trundles in, smoke puffing; "asphalt"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = pavZ(t);
      street({ dirt: true, rock: true, gravel: true, hot: [z - 1.75, SB.zEnd] }, [pav]); pav.position.set(0, 0, z);
      sbSmoke.update(t, [pav.localToWorld(pav.exhaust.clone())], 1, { rise: 1.8, spread: 0.2, size: 0.5, rate: 1.4 });
      show(sbDrv, sbBoss); seatOn(sbDrv, pav); sbDrv.set({ mood: 'happy', legs: 'sit', armL: [60, -70], armR: [60, -70], bob: Math.abs(Math.sin(t * 7)) * 4 });
      sbBoss.at(3.2, 0.014, -19.5); sbBoss.set({ mood: t > wa ? 'happy' : 'neutral', armL: [150, 20], armR: [150, 20], look: [-0.6, 0], legs: t > wa && Math.sin(t * 9) > 0.4 ? 'jump' : 'stand' });
      shoot(sb, sbPeople, V3(5.8, 2.4, -11.0), V3(5.0, 2.1, -13.5), V3(0, 1.3, z), null, k, LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st, 'chug', { dur: L(12) - st, gain: 0.6 }); cue(wa, 'ding', { gain: 0.6 }); }

  // ══ 12 · "poured out hot by a paving machine," ══
  { const st = cut(11), wh = Wd('hot', 11);
    add({ id: 'S12', at: st, note: 'low behind the screed: a black steaming mat comes out the back', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = pavZ(t);
      street({ dirt: true, rock: true, gravel: true, hot: [z - 1.75, SB.zEnd] }, [pav]); pav.position.set(0, 0, z);
      const srcs = []; for (let i = 0; i < 8; i++) srcs.push(V3(-2.8 + i * 0.8, 0.05, z - 2.1 - (i % 2) * 0.4));
      sbSteam.update(t, srcs, 0.5 + 0.5 * clamp((t - wh + 0.3) / 0.4), { rise: 1.2, spread: 0.5, size: 0.55, rate: 0.8 });
      show(sbDrv); seatOn(sbDrv, pav); sbDrv.set({ mood: 'happy', legs: 'sit', armL: [60, -70], armR: [60, -70] });
      shoot(sb, sbPeople, V3(5.6, 2.4, z - 8.0), V3(4.8, 2.1, z - 6.8), V3(0, 1.0, z - 1.4), null, k, { ...LOOKS.street, bloom: 0.25 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wh - 0.1, 'sizzle', { dur: 1.4, gain: 0.6 }); }

  // ══ 13 · "with a giant roller squashing it flat while it's still steaming." ══
  { const st = cut(12), ws = Wd('steaming', 12);
    add({ id: 'S13', at: st, note: 'the giant roller follows right behind the paver; steam everywhere; driver sweats', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = pavZ(t), rz = z - 6.5;
      street({ dirt: true, rock: true, gravel: true, hot: [z - 1.75, SB.zEnd] }, [pav, bigRoll]); pav.position.set(0, 0, z); bigRoll.position.set(-0.6, 0, rz); bigRoll.rotation.y = 0; bigRoll.roll(t * 0.7);
      const srcs = []; for (let i = 0; i < 9; i++) srcs.push(V3(-3 + i * 0.75, 0.05, rz + 1.5 + (i % 3) * 1.2));
      sbSteam.update(t, srcs, 1, { rise: 1.6, spread: 0.6, size: 0.7, rate: 0.8 });
      show(sbDrv); seatOn(sbDrv, bigRoll); sbDrv.set({ mood: t > ws ? 'tired' : 'worried', legs: 'sit', sweat: 1, armL: [60, -70], armR: [60, -70], bob: Math.abs(Math.sin(t * 9)) * 5, blink: blink(t) });
      shoot(sb, sbPeople, V3(7.6, 3.6, rz + 5.5), V3(6.6, 3.0, rz + 2.6), V3(-0.4, 1.4, rz + 0.5), null, k, LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st, 'chug', { dur: L(13) - st, gain: 0.55 }); cue(st + 0.3, 'sizzle', { dur: 2.6, gain: 0.45 }); }

  // ══ 14 · "And it's built curved on purpose, higher in the middle," ══
  { const st = cut(13), wm = Wd('middle', 13);
    add({ id: 'S14', at: st, note: 'end-on view of a crowned road section; foreman stands on the hump; arrows show the slope on "middle"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); labSet({});
      show(lbBoss); lbBoss.at(4, LB.crown.topAt(0) + 0.0, -3.2); lbBoss.set({ mood: t > wm ? 'proud' : 'smug', armL: [100, 30], armR: [100, 30], look: [0, 0], blink: blink(t) });
      shoot(lb, lbPeople, V3(4.4, 1.2, 8.5), V3(4.0, 1.7, 5.6), V3(4, 1.6, -3), null, k, LOOKS.field);
      blit();
      const a = eo(clamp((t - wm + 0.1) / 0.5));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#FFFFFF'; ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 22; ctx.lineCap = 'round';
        [-1, 1].forEach((s) => { const pts = []; for (let i = 0; i <= 10; i++) { const x = s * (0.5 + i * 0.29 * a); pts.push(proj(V3(4 + x, LB.crown.topAt(x) + 0.45, -2))); }
          ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
          const [x1, y1] = pts[pts.length - 1], [x0, y0] = pts[pts.length - 2]; const ang = Math.atan2(y1 - y0, x1 - x0);
          ctx.beginPath(); ctx.moveTo(x1 + Math.cos(ang) * 26, y1 + Math.sin(ang) * 26); ctx.lineTo(x1 + Math.cos(ang + 2.4) * 34, y1 + Math.sin(ang + 2.4) * 34); ctx.lineTo(x1 + Math.cos(ang - 2.4) * 34, y1 + Math.sin(ang - 2.4) * 34); ctx.closePath(); ctx.fill(); });
        ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wm, 'slide', { dur: 0.5, gain: 0.5 }); }

  // ══ 15 · "so rain runs off into the gutters," ══
  { const st = cut(14), wg = Wd('gutters', 14);
    add({ id: 'S15', at: st, note: 'rain on the crowned section: drops slide off both sides into the gutters', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); labSet({ storm: true }); lbRain.update(t, 1, 0);
      drops.visible = true; const w = LB.crown.w / 2;
      for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, age = (t * 0.6 + rnd(i * 1.3)) % 1, x = s * (0.2 + age * (w - 0.1)), z = -4 - 1.8 + rnd(i * 4.4) * 3.6;
        m4.makeTranslation(4 + x, LB.crown.topAt(x) + 0.06 - (age > 0.97 ? 0.2 : 0), z); drops.setMatrixAt(i, m4); }
      drops.instanceMatrix.needsUpdate = true;
      shoot(lb, lbPeople, V3(9.5, 3.6, 4.5), V3(8.2, 3.0, 2.6), V3(4, 1.7, -4), null, k, LOOKS.field);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st, 'sizzle', { dur: L(16) - st, gain: 0.3 }); cue(wg, 'plop', { gain: 0.6 }); }

  // ══ 16 · "because water is a road's biggest enemy." ══
  { const st = cut(15), we = Wd('enemy', 15);
    add({ id: 'S16', at: st, note: 'a FLAT road section: a puddle spreads, cracks appear on "enemy"; foreman worried', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); labSet({ storm: true }); lbRain.update(t, 1, 0);
      const top = LB.flat.total + 0.012; puddle.visible = true; const pr = 0.4 + 1.6 * eo(clamp(lt / 1.6)); puddle.scale.set(pr * 1.3, pr, 1); puddle.position.set(16, top + 0.004, -4);
      cracks.visible = t > we; cracks.position.set(16.2, top + 0.006, -3.6); cracks.scale.setScalar(eob(clamp((t - we) / 0.3)) + 0.001);
      show(lbBoss); lbBoss.at(18.4, 0, -0.8); lbBoss.set({ mood: t > we ? 'shock' : 'worried', sweat: 1, armL: t > we ? [150, 10] : [40, -60], armR: t > we ? [150, 10] : [40, -60], look: [-0.6, 0.4], blink: blink(t) });
      shoot(lb, lbPeople, V3(20.6, 3.0, 4.8), V3(19.6, 2.6, 3.2), V3(16.6, 1.6, -3.6), null, k, LOOKS.field);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(we, 'slam', { gain: 0.7 }); cue(we + 0.05, 'thud', { gain: 0.5 }); }

  // ══ 17 · "Here's the funny part, though." ══
  const sprZ = (t) => -4 - (t - cut(16)) * 1.2;                     // the sprayer drives along -z
  const buRoad = (t, chipOn = false) => { const z = sprZ(t); spray.position.set(0, 0, z); BU.strips.gravel.span(BU.z0, BU.zEnd); BU.strips.hot.span(BU.z0 - 4, z + 2.95); BU.strips.chip.visible = false; chipper.visible = false; chipsFall(t, 0, false); hideAll(buPeople); buSmoke.update(t, [V3(0, -50, 0)], 0); return z; };
  { const st = cut(16), wf = Wd('funny', 16);
    add({ id: 'S17', at: st, note: 'out in the country: kid on the red dirt roadside laughing', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); buRoad(t);
      show(buKid); buKid.at(4.6, 0, -1.0); buKid.set({ mood: t > wf ? 'laugh' : 'happy', armL: [40, -60], armR: [40, -60], bob: t > wf ? Math.abs(Math.sin(t * 14)) * 10 : 0, blink: blink(t) });
      shoot(bu, buPeople, V3(2.2, 1.2, 3.6), V3(2.8, 1.1, 2.3), V3(4.6, 0.9, -1.0), null, k, LOOKS.field);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wf, 'boing', { gain: 0.5 }); }

  // ══ 18 · "Most sealed roads in Australia aren't asphalt at all." ══
  { const st = cut(17), wa = Wd('asphalt', 17);
    add({ id: 'S18', at: st, note: 'crane up: the long country road through the bush, the sprayer working; kid shocked on "asphalt"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = buRoad(t);
      buSmoke.update(t, [V3(-0.8, 0.4, z + 2.95), V3(0.8, 0.4, z + 2.95)], 0.7, { rise: 0.8, spread: 1.2, size: 0.7, rate: 1.2 });
      show(buKid); buKid.at(4.4, 0, -1.6); buKid.set({ mood: t > wa ? 'shock' : 'neutral', armL: t > wa ? [150, 10] : [10, 6], armR: t > wa ? [150, 10] : [10, 6], look: [-0.5, -0.3], blink: blink(t) });
      shoot(bu, buPeople, V3(6.0, 1.6, 3.6), V3(5.0, 7.5, 7.5), V3(4.4, 1.0, -1.6), V3(0, 0, z - 6), k, { ...LOOKS.field, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'slide', { dur: 1.6, gain: 0.4 }); cue(wa, 'boing', { gain: 0.5 }); }

  // ══ 19a · "They're just hot bitumen sprayed down," ══
  { const st = cut(18), ws = Wd('sprayed', 18);
    add({ id: 'S19', at: st, note: 'behind the sprayer: hot black bitumen fans out of the spray bar onto the gravel', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = buRoad(t);
      const bar = []; for (let i = 0; i < 6; i++) bar.push(V3(-1.25 + i * 0.5, 0.25, z + 3.1));
      buSmoke.update(t, bar, 0.85, { rise: 0.6, spread: 0.4, size: 0.55, rate: 1.6 });
      shoot(bu, buPeople, V3(8.5, 2.6, z + 8.5), V3(7.4, 2.0, z + 7.0), V3(0, 0.4, z + 3.6), null, k, { ...LOOKS.field, bloom: 0.25 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'sizzle', { dur: 2.2, gain: 0.6 }); cue(st, 'chug', { dur: 2.2, gain: 0.4 }); }

  // ══ 19b · "with little stones thrown on top." ══
  { const st = Wd('with', 18) - 0.08, wst = Wd('stones', 18);
    add({ id: 'S20', at: st, note: 'the chip truck reverses over the hot bitumen dropping stones; chip seal appears behind', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = buRoad(t);
      const cz = z + 11 - lt * 0.4; chipper.visible = true; chipper.position.set(0, 0, cz); chipper.rotation.y = 0; chipper.tip(0.45);
      BU.strips.chip.visible = true; BU.strips.chip.span(BU.z0 - 4, cz - 2.7); chipsFall(t, cz - 2.75, true);
      show(buDrv); buDrv.at(4.2, 0, cz - 4.0); buDrv.set({ mood: t > wst ? 'proud' : 'happy', armR: [150, 20], armL: [20, 10], look: [-0.6, 0], blink: blink(t) });
      shoot(bu, buPeople, V3(5.6, 1.8, cz - 8.5), V3(4.8, 1.5, cz - 7.0), V3(0, 0.5, cz - 2.8), null, k, LOOKS.field);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 8; i++) cue(st + 0.15 + i * 0.2, 'pop', { gain: 0.25 }); cue(wst, 'plop', { gain: 0.7 }); }

  // ══ 20 · "So next time you hit a pothole," ══
  { const st = cut(19), wp = Wd('pothole', 19);
    add({ id: 'S21', at: st, note: 'back on the street: a car drives into the pothole, bounces on "pothole"; kid goes dizzy', draw(lt, d, t, blit) {
      street({ lines: true }, [sbCar], { hole: true });
      const reach = wp - st; const cz = lerp(PH.z - 9, PH.z + 1.6, clamp(lt / (reach + 0.6)));
      const bump = clamp((t - wp) / 0.45); sbCar.position.set(PH.x, bump > 0 && bump < 1 ? Math.sin(Math.PI * bump) * 0.45 : 0, cz); sbCar.rotation.set(bump > 0 && bump < 1 ? -Math.sin(Math.PI * bump * 2) * 0.12 : 0, 0, 0);
      show(sbKid); sbKid.at(3.3, 0.014, PH.z + 3.2); sbKid.set({ mood: t > wp + 0.2 ? 'dizzy' : 'neutral', armL: t > wp ? [60, -60] : [10, 6], armR: t > wp ? [60, -60] : [10, 6], lean: t > wp ? Math.sin(t * 6) * 6 : 0, look: [-0.6, 0], blink: blink(t) });
      shoot(sb, sbPeople, V3(4.0, 1.3, PH.z + 9.0), V3(3.6, 1.2, PH.z + 7.4), V3(1.8, 0.7, PH.z), null, eio(clamp(lt / d)), LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wp, 'boing', { gain: 1 }); cue(wp + 0.02, 'thud', { gain: 0.8 }); }

  // ══ 21 · "congrats, you're looking at the layers." ══
  { const st = cut(20), wl = Wd('layers', 20);
    add({ id: 'S22', at: st, note: 'punch into the pothole: the same four layers inside; kid points, smug', draw(lt, d, t, blit) {
      street({ lines: true }, [], { hole: true });
      show(sbKid); sbKid.at(PH.x + 1.1, 0.014, PH.z + 0.5); sbKid.set({ mood: t > wl ? 'smug' : 'happy', armR: [70, 40], armL: [20, 10], look: [-0.6, 0.6], blink: blink(t) });
      const k = eio(clamp(lt / (d - 0.1)));
      shoot(sb, sbPeople, V3(PH.x + 1.6, 2.4, PH.z + 3.0), V3(PH.x + 0.55, 1.4, PH.z + 1.25), V3(PH.x, -0.2, PH.z), V3(PH.x, -0.65, PH.z), k, { ...LOOKS.street, aperture: 0.0008 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wl, 'sparkle', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
