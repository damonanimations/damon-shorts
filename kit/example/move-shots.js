// HOW DO YOU MOVE A WHOLE HOUSE WITHOUT BREAKING IT? — the shot list (Tall Tale 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as RD from './core/road.js';
import * as SITE from './core/site.js';
import * as MV from './core/move.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const LOOK = {
  kid: { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] },
  boss: { body: '#F28C28', pattern: 'hivis', patCol: '#F2E33A', hat: 'hardhat', hatCol: '#F6F6F2', extra: ['mustache'] },
  crew: { body: '#3E5FA8', pattern: 'hivis', patCol: '#F28C28', hat: 'hardhat', hatCol: '#F2C230' },
  driver: { body: '#2E8A5A', pattern: 'hivis', patCol: '#F2E33A', hat: 'hardhat', hatCol: '#F28C28', extra: ['glasses'] },
  clerk1: { body: '#4E5F7A', neck: 'tie', neckCol: '#D8343F', extra: ['mustache'] },
  clerk2: { body: '#8A4A6A', hat: 'bun', hatCol: '#5A3A2A', neck: 'collar', neckCol: '#FFFFFF' },
  clerk3: { body: '#3E6A4A', hat: 'visor', hatCol: '#2E8A5A', neck: 'bowtie', neckCol: '#F2C230', extra: ['glasses'] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);
const HOUSE = { wall: '#F2C9D6', roof: '#3E5FA8', door: '#D8343F' };

// "a little at a time": n small pushes from a to b between t0 and t1
const stepped = (a, b, t0, t1, t, n = 4) => { const k = clamp((t - t0) / (t1 - t0)), s = k * n, i = Math.min(n - 1, Math.floor(s)), f = s - i; return lerp(a, b, k >= 1 ? 1 : (i + eio(clamp(f * 1.7))) / n); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { street: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 }, field: { bloom: 0.2, aperture: 0.001, maxblur: 0.007 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at); cam.updateMatrixWorld();
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const proj = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const hideAll = (list) => list.forEach((p) => (p.group.visible = false));
  const show = (...list) => list.forEach((p) => (p.group.visible = true));
  const sunAt = (sun, x, z, box = 22) => { sun.key.target.position.set(x, 0, z); sun.key.position.set(x + 9, 14, z + 7); sun.key.target.updateMatrixWorld();
    Object.assign(sun.key.shadow.camera, { left: -box, right: box, top: box, bottom: -box }); sun.key.shadow.camera.updateProjectionMatrix(); };
  const shake = (t, t0, amp = 0.06) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
  const sepia = (a = 0.6) => { ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = a; ctx.fillStyle = '#B58A55'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
    ctx.save(); const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(40,25,10,0)'); g.addColorStop(1, 'rgba(40,25,10,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); };
  const tag = (text, x, y, a, rot = -0.06, bg = '#F2D37A') => { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = eob(clamp(a)); ctx.scale(s, s);
    ctx.font = '900 92px Inter'; const w = ctx.measureText(text).width + 70; ctx.fillStyle = bg; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-w / 2, -70, w, 140, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1F1C33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore(); };

  // ── the building sites (old lot + new lot) ───────────────────────────
  const ST = SITE.site(E); const st = ST.scene;
  const OL = V3(-6, 0, 2), NL = V3(14, 0, -4);                           // old lot, new lot
  const oldF = MV.foundation(); oldF.position.copy(OL); st.add(oldF);
  const newF = MV.foundation({ fresh: true }); newF.position.copy(NL); st.add(newF);
  const rig = MV.houseRig(HOUSE); st.add(rig);
  const dust = RD.puffs(st, 24, '#C9A27A');
  const stBoss = person('boss'), stCrew = person('crew'), stCrew2 = person('crew'), stKid = person('kid', { height: 1.4 });
  const stPeople = [stBoss, stCrew, stCrew2, stKid]; stPeople.forEach((p) => st.add(p.group));
  const siteSet = (lot) => { rig.position.copy(lot); rig.rotation.z = 0; hideAll(stPeople); dust.update(0, [V3(0, -50, 0)], 0); };
  const W = (lot, x, y, z) => V3(lot.x + x, lot.y + y, lot.z + z);   // lot-local -> world

  // ── the street (the house goes for a drive along +z) ─────────────────
  const SB = RD.suburb(E, { len: 120 }); const sb = SB.scene; SB.stage({ asphalt: true, lines: true });
  const convoy = new THREE.Group(); convoy.rotation.y = -Math.PI / 2; sb.add(convoy);    // convoy local +x -> world +z
  const rig2 = MV.houseRig(HOUSE); convoy.add(rig2);
  const truck = MV.towTruck('#D8343F'); truck.position.x = 9.0; convoy.add(truck);
  convoy.add(MV.towBar(MV.HM.DOLLY_X + 0.4, 6.0, 0.8));
  const sbKid = person('kid', { height: 1.4 }), sbDrv = person('driver'); [sbKid, sbDrv].forEach((p) => sb.add(p.group));
  const sbPeople = [sbKid, sbDrv];
  const sbSmoke = RD.puffs(sb, 12, '#6A6A74');
  const drive = (z) => { convoy.position.set(0, 0, z); rig2.set({ lift: MV.HM.LIFT, beam: 1, jack: false, crib: 0, dolly: 1, roll: z }); truck.spin(z); convoy.updateMatrixWorld(true);
    hideAll(sbPeople); const ex = truck.localToWorld(V3(-0.8, 3.0, 0.9)); sbSmoke.update(z * 2, [ex], 0.7, { rise: 1.4, spread: 0.2, size: 0.45, rate: 1.2 }); };
  const seatDriver = () => { truck.updateMatrixWorld(true); const w = truck.localToWorld(truck.seat.clone()); sbDrv.at(w.x, w.y - 0.39, w.z); show(sbDrv); };

  // ── 1930: the telephone building ─────────────────────────────────────
  const OS = SITE.site(E); const os = OS.scene; sunAt(OS.sun, 0, 0, 24);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(40, 0.2, 18), new THREE.MeshStandardMaterial({ color: '#BDB6AA', roughness: 0.95 })); slab.position.set(4, 0.1, 0); slab.receiveShadow = true; os.add(slab);
  const office = MV.oldOffice(); os.add(office);
  const clerks = []; const ck = ['clerk1', 'clerk2', 'clerk3'];
  office.spots.forEach((sp, i) => { if (sp.floor > 2) return; const p = person(ck[i % 3], { res: 1 }); p.at(sp.x, sp.y, sp.z); office.body.add(p.group); clerks.push(p); });
  const officeAt = (x, rotY = 0, front = true) => { office.position.set(x, 0.2, 0); office.rotation.y = rotY; office.roll(x); office.front.visible = front; };
  const clerkWork = (t) => clerks.forEach((p, i) => p.set({ mood: i % 4 === 1 ? 'smug' : 'happy', armL: [55 + Math.sin(t * 16 + i) * 8, -70], armR: [55 + Math.cos(t * 15 + i) * 8, -70], look: [0, 0.5], blink: blink(t, i * 0.7) }));

  // ══ 1 · "How do you move a whole house down the street without breaking it?" ══
  { const s0 = cut(0), wh = Wd('house', 0), wb = Wd('breaking', 0);
    add({ id: 'S01', at: s0, note: 'a whole pink house rolls up the street behind a red truck; Damon on the footpath, shocked on "house"; punch-in on "breaking"', draw(lt, d, t, blit) {
      const z = -40 + t * 1.3; drive(z); sunAt(SB.sun, 0, -24);
      show(sbKid); sbKid.at(3.9, 0.12, -16.5);
      const sh = t > wh; sbKid.set({ mood: sh ? 'shock' : 'happy', armL: sh ? [150, 10] : [10, 6], armR: sh ? [150, 10] : [40, -20], look: [-0.6, -0.2], blink: blink(t) });
      const k = eio(clamp(lt / d)), p = eo(clamp((t - wb) / 0.35));
      const from = V3(3.4, 1.0, -11.6), to = mix(V3(3.4, 1.05, -12.0), V3(3.3, 1.15, -12.5), p);
      shoot(sb, sbPeople, from, to, V3(2.8, 2.4, -32), V3(2.8, 2.3, -30), k, { ...LOOKS.street, fov: 46 }, 12);
      blit();
    } });
    cue(s0 + 0.05, 'whoosh', { gain: 0.5 }); cue(s0, 'chug', { dur: L(1) - s0, gain: 0.45 }); cue(wh, 'boing', { gain: 0.6 }); cue(wb, 'thud', { gain: 0.5 }); }

  // ══ 2 · "See, first, the crew digs holes under the walls," ══
  { const s0 = cut(1), wd = Wd('digs', 1), wh = Wd('holes', 1);
    add({ id: 'S02', at: s0, note: 'rewind: the house on its old foundation; two builders dig at the end wall, the wall chunks fall out on "holes"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); siteSet(OL); sunAt(ST.sun, OL.x, OL.z); rig.set({ lift: 0, beam: 0, jack: false, crib: 0, dolly: 0 });
      const out = clamp((t - wh + 0.1) / 0.35); oldF.plug(1 - out);
      if (out > 0 && out < 1) dust.update(t, [W(OL, 2.85, 0.6, 1.4), W(OL, 2.85, 0.6, -1.4)], Math.sin(Math.PI * out), { rise: 0.8, spread: 0.5, size: 0.6, rate: 2.2 });
      show(stCrew, stCrew2);
      const sw = Math.sin(t * 9), dig = t > wd - 0.3 && t < wh + 0.4;
      stCrew.at(OL.x + 3.5, 0.002, OL.z + 2.25); stCrew.set({ mood: t > wh ? 'happy' : 'neutral', armR: [dig ? 70 + sw * 30 : 40, -40], armL: [dig ? 80 + sw * 30 : 40, -50], holdR: PROPS.shovel, v: 'sh', look: [-0.6, 0.6], blink: blink(t) });
      stCrew2.at(OL.x + 3.5, 0.002, OL.z - 0.5); stCrew2.set({ mood: t > wh ? 'proud' : 'neutral', armR: [dig ? 70 - sw * 30 : 40, -40], armL: [dig ? 80 - sw * 30 : 40, -50], holdR: PROPS.shovel, v: 'sh', look: [-0.6, 0.6], blink: blink(t, 1) });
      stBoss.group.visible = false;
      shoot(st, stPeople, V3(OL.x + 13.5, 2.4, OL.z + 6.5), V3(OL.x + 12.0, 2.0, OL.z + 5.6), V3(OL.x + 2.6, 1.5, OL.z + 0.9), null, k, { ...LOOKS.field, fov: 44 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.6 }); [0, 0.35, 0.7, 1.05].forEach((o) => cue(wd - 0.2 + o, 'tock', { gain: 0.5 })); cue(wh, 'thud', { gain: 0.8 }); cue(wh + 0.08, 'plop', { gain: 0.5 }); }

  // ══ 3 · "and slides huge steel beams right through, under the floor." ══
  { const s0 = cut(2), wb = Wd('beams', 2), wf = Wd('floor', 2);
    add({ id: 'S03', at: s0, note: 'low at the end wall: two long red steel beams slide in through the holes and out the far side', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); siteSet(OL); sunAt(ST.sun, OL.x, OL.z); oldF.plug(0);
      const bk = eio(clamp((t - (wb - 0.5)) / (wf - wb + 0.6)));
      rig.set({ lift: 0, beam: Math.max(0.001, bk), jack: false, crib: 0, dolly: 0 });
      show(stCrew); stCrew.at(OL.x + 9.6, 0.002, OL.z + 3.2); stCrew.set({ mood: bk > 0.95 ? 'proud' : 'happy', armR: [150, 20], armL: [100, -20], look: [-0.6, 0], blink: blink(t) });
      shoot(st, stPeople, V3(OL.x + 12.5, 1.2, OL.z + 9.0), V3(OL.x + 11.2, 1.0, OL.z + 7.6), V3(OL.x + 4.0, 0.9, OL.z + 1.0), V3(OL.x + 2.8, 0.9, OL.z + 1.0), k, { ...LOOKS.field, fov: 46 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wb - 0.5, 'slide', { dur: wf - wb + 0.6, gain: 0.6 }); cue(wf + 0.1, 'thud', { gain: 0.7 }); }

  // ══ 4 · "Then hydraulic jacks push the beams up, a little at a time," ══
  const liftAt = (t) => (t < L(3) ? 0 : t < L(4) ? stepped(0, 0.5, L(3) + 0.3, Le(3), t, 4) : t < cut(5) ? stepped(0.5, MV.HM.LIFT, L(4) + 0.1, Le(4) - 0.4, t, 3) : MV.HM.LIFT);
  { const s0 = cut(3), wj = Wd('jacks', 3), wu = Wd('up', 3);
    add({ id: 'S04', at: s0, note: 'close on a blue jack: its chrome rod pushes up in small steps and the whole house rises with it; Damon gasps', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); siteSet(OL); sunAt(ST.sun, OL.x, OL.z); oldF.plug(0);
      rig.set({ lift: liftAt(t), beam: 1, jack: true, crib: 0, dolly: 0 });
      show(stKid); stKid.at(OL.x + 6.2, 0.002, OL.z + 4.4); const up = t > wu;
      stKid.set({ mood: up ? 'shock' : 'neutral', armL: up ? [150, 10] : [10, 6], armR: up ? [150, 10] : [10, 6], look: [-0.6, -0.3], blink: blink(t) });
      shoot(st, stPeople, V3(OL.x + 8.4, 0.9, OL.z + 8.6), V3(OL.x + 7.6, 1.3, OL.z + 7.2), V3(OL.x + 4.0, 0.9, OL.z + 1.4), V3(OL.x + 3.2, 2.0, OL.z + 1.0), k, { ...LOOKS.field, fov: 44 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wj, 'pop', { gain: 0.5 }); for (let i = 0; i < 4; i++) cue(L(3) + 0.3 + (Le(3) - L(3) - 0.3) * i / 4, 'chug', { dur: 0.4, gain: 0.5 }); cue(wu, 'boing', { gain: 0.4 }); }

  // ══ 5 · "with wooden blocks stacked below, in case anything slips." ══
  { const s0 = cut(4), wbk = Wd('blocks', 4), ws = Wd('slips', 4);
    add({ id: 'S05', at: s0, note: 'timber cribbing stacks grow under the beam ends, one crossed layer at a time; a little wobble on "slips", the builder sweats', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); siteSet(OL); sunAt(ST.sun, OL.x, OL.z); oldF.plug(0);
      const crib = 0.2 + 0.85 * clamp((t - wbk + 0.3) / (ws - wbk));
      rig.set({ lift: liftAt(t), beam: 1, jack: true, crib, dolly: 0 });
      const wob = t > ws && t < ws + 0.6 ? Math.sin((t - ws) * 30) * 0.012 * (1 - (t - ws) / 0.6) : 0; rig.rotation.z = wob;
      show(stCrew); stCrew.at(OL.x + 6.7, 0.002, OL.z + 0.3);
      const sl = t > ws; stCrew.set({ mood: sl ? 'worried' : 'happy', sweat: sl ? 1 : 0, armL: [lerp(60, 90, Math.abs(Math.sin(t * 4))), -30], armR: [lerp(60, 90, Math.abs(Math.sin(t * 4 + 1))), -30], look: [-0.6, 0.4], blink: blink(t) });
      shoot(st, stPeople, V3(OL.x + 9.6, 1.4, OL.z + 7.4), V3(OL.x + 8.8, 1.2, OL.z + 6.2), V3(OL.x + 5.8, 1.0, OL.z + 0.6), null, k, { ...LOOKS.field, fov: 46 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(Wd('blocks', 4) - 0.3 + i * (Wd('slips', 4) - Wd('blocks', 4)) / 6, 'tock', { gain: 0.55 }); cue(ws, 'boing', { gain: 0.5 }); }

  // ══ 6 · "Next, sets of wheels roll in under the beams," ══
  { const s0 = cut(5), ww = Wd('wheels', 5), wb = Wd('beams', 5);
    add({ id: 'S06', at: s0, note: 'yellow wheeled dollies roll in from the front under both beam ends and stop right under them', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); siteSet(OL); sunAt(ST.sun, OL.x, OL.z); oldF.plug(0);
      const dk = eio(clamp((t - (ww - 0.4)) / (wb - ww + 0.6)));
      rig.rotation.z = 0; rig.set({ lift: MV.HM.LIFT, beam: 1, jack: true, crib: 1, dolly: Math.max(0.001, dk), roll: 0 });
      show(stBoss); stBoss.at(OL.x + 7.4, 0.002, OL.z + 5.6); stBoss.set({ mood: dk > 0.95 ? 'proud' : 'happy', armR: [110, 40], armL: [20, 10], look: [-0.6, 0], blink: blink(t) });
      shoot(st, stPeople, V3(OL.x + 9.8, 1.6, OL.z + 12.5), V3(OL.x + 8.6, 1.4, OL.z + 10.8), V3(OL.x + 2.8, 1.0, OL.z + 3.0), null, k, { ...LOOKS.field, fov: 42 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(ww - 0.4, 'slide', { dur: wb - ww + 0.6, gain: 0.5 }); cue(wb + 0.2, 'thud', { gain: 0.6 }); }

  // ══ 7 · "and a truck tows the whole house, really slowly." ══
  { const s0 = cut(6), wsl = Wd('slowly', 6);
    add({ id: 'S07', at: s0, note: 'side-on down the street: the truck crawls along towing the house, and Damon simply strolls past it', draw(lt, d, t, blit) {
      const z = -6 + lt * 0.35; drive(z); seatDriver(); sunAt(SB.sun, 0, z);
      sbDrv.set({ mood: 'happy', legs: 'sit', armL: [60, -70], armR: [60, -70], blink: blink(t) });
      show(sbKid); const kz = z + 11 + lt * 1.4; sbKid.at(3.95, 0.12, kz);
      sbKid.set({ mood: t > wsl ? 'smug' : 'happy', legs: 'walk', phase: t * 5, armL: [20, 10], armR: [20, 10], look: [-0.6, 0], blink: blink(t) });
      const k = eio(clamp(lt / d));
      shoot(sb, sbPeople, V3(4.2, 1.6, z + 20.5), V3(4.2, 1.7, z + 21.0), V3(1.5, 1.9, z + 5), V3(1.5, 1.9, z + 6), k, { ...LOOKS.street, fov: 50 }, 9);
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0, 'chug', { dur: L(7) - s0, gain: 0.5 }); cue(wsl, 'boing', { gain: 0.5 }); }

  // ══ 8 · "At the new spot, it's lowered onto a brand new foundation." ══
  { const s0 = cut(7), wl = Wd('lowered', 7), wf = Wd('foundation', 7);
    add({ id: 'S08', at: s0, note: 'the new lot: the jacks lower the house down onto a fresh white foundation; the boss gives a thumbs-up on "foundation"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); siteSet(NL); sunAt(ST.sun, NL.x, NL.z); rig.rotation.z = 0;
      const down = eio(clamp((t - (wl - 0.2)) / (wf - wl + 0.3)));
      rig.set({ lift: MV.HM.LIFT * (1 - down), beam: 1, jack: true, crib: 0, dolly: 0 });
      show(stBoss); stBoss.at(NL.x + 5.0, 0.002, NL.z + 4.0);
      const up = eob(clamp((t - wf) / 0.35));
      stBoss.set({ mood: up > 0.5 ? 'proud' : 'neutral', armR: [lerp(20, 120, up), lerp(10, 40, up)], holdR: up > 0.5 ? PROPS.thumb : null, v: up > 0.5 ? 'th' : 'no', look: [-0.6, 0], blink: blink(t) });
      shoot(st, stPeople, V3(NL.x + 10.5, 2.4, NL.z + 11.0), V3(NL.x + 9.2, 2.0, NL.z + 9.4), V3(NL.x + 1.0, 2.2, NL.z + 0.5), null, k, { ...LOOKS.field, fov: 46 });
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wl - 0.2, 'slide', { dur: wf - wl + 0.3, gain: 0.45 }); cue(wf + 0.1, 'thud', { gain: 0.8 }); cue(wf + 0.25, 'ding', { gain: 0.6 }); }

  // ══ 9 · "Here's the funny part." ══
  { const s0 = cut(8), wf = Wd('funny', 8);
    add({ id: 'S09', at: s0, note: 'Damon on the footpath, cracking up', draw(lt, d, t, blit) {
      drive(-70); sunAt(SB.sun, 0, -20);
      show(sbKid); sbKid.at(4.5, 0.12, -20);
      sbKid.set({ mood: t > wf ? 'laugh' : 'happy', armL: [40, -60], armR: [40, -60], bob: t > wf ? Math.abs(Math.sin(t * 14)) * 10 : 0, blink: blink(t) });
      shoot(sb, sbPeople, V3(2.6, 1.1, -16.6), V3(3.1, 1.0, -17.6), V3(4.5, 0.85, -20), null, eio(clamp(lt / d)), LOOKS.street);
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(wf, 'boing', { gain: 0.6 }); }

  // ══ 10a · "In 1930, engineers moved" ══
  const offX = (t) => -3 + (t - cut(9)) * 0.22;
  { const s0 = cut(9), we = Wd('eleven', 9);
    add({ id: 'S10', at: s0, note: '1930 (sepia): a tall brick telephone building creeps sideways on steel rollers; "1930" tag', draw(lt, d, t, blit) {
      officeAt(offX(t)); clerks.forEach((p) => (p.group.visible = false));
      const k = eio(clamp(lt / d));
      shoot(os, [], V3(-12, 1.2, 26), V3(-10.5, 2.0, 23), V3(-1, 8.5, 0), V3(-0.5, 8.0, 0), k, { ...LOOKS.field, fov: 50 });
      blit(); sepia(); tag('1930', 540, 330, clamp((t - s0 - 0.15) / 0.35));
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0 + 0.15, 'stamp', { gain: 0.5 }); cue(s0, 'slide', { dur: we - s0, gain: 0.3 }); }

  // ══ 10b · "an eleven thousand ton office building," ══
  { const s0 = Wd('eleven', 9) - 0.08, wt = Wd('ton', 9);
    add({ id: 'S11', at: s0, note: 'low at the rollers: the whole block grinds along; an 11,000 TONS tag slams on "ton"', draw(lt, d, t, blit) {
      officeAt(offX(t)); clerks.forEach((p) => (p.group.visible = false));
      const k = eio(clamp(lt / d)), sk = shake(t, wt, 0.08);
      shoot(os, [], V3(8.5, 0.9 + sk, 12.5), V3(7.6, 1.0 + sk, 11.0), V3(0, 2.6, 4.5), V3(0.5, 3.2, 4.5), k, { ...LOOKS.field, fov: 46 });
      blit(); sepia(); tag('11,000 TONS', 540, 360, clamp((t - wt) / 0.3), 0.05, '#F28C28');
    } });
    cue(s0, 'whoosh', { gain: 0.4 }); cue(s0, 'chug', { dur: Le(9) - s0, gain: 0.4 }); cue(wt, 'slam', { gain: 0.8 }); cue(wt + 0.03, 'thud', { gain: 0.6 }); }

  // ══ 11 · "and turned it ninety degrees," ══
  { const s0 = cut(10), wn = Wd('ninety', 10), x0 = offX(cut(10));
    add({ id: 'S12', at: s0, note: 'high above: the building turns a quarter turn on the spot; a white arc arrow and 90° on "ninety"', draw(lt, d, t, blit) {
      const r = eio(clamp((t - s0 - 0.1) / (Le(10) - s0 + 0.1))); officeAt(x0, r * Math.PI / 2); clerks.forEach((p) => (p.group.visible = false));
      const k = eio(clamp(lt / d));
      shoot(os, [], V3(x0 + 6, 34, 20), V3(x0 + 4, 31, 16), V3(x0, 8, 0), null, k, { ...LOOKS.field, fov: 46 });
      blit(); sepia();
      const a = eo(clamp((t - wn + 0.2) / 0.5));
      if (a > 0) { const c = proj(V3(x0, office.H + 1, 0)); ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 12;
        const R = 330, a0 = -Math.PI * 0.95, a1 = a0 + Math.PI / 2 * a; ctx.beginPath(); ctx.arc(c[0], c[1], R, a0, a1); ctx.stroke();
        const hx = c[0] + Math.cos(a1) * R, hy = c[1] + Math.sin(a1) * R, ang = a1 + Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(hx + Math.cos(ang) * 34, hy + Math.sin(ang) * 34); ctx.lineTo(hx + Math.cos(ang + 2.3) * 40, hy + Math.sin(ang + 2.3) * 40); ctx.lineTo(hx + Math.cos(ang - 2.3) * 40, hy + Math.sin(ang - 2.3) * 40); ctx.closePath(); ctx.fill(); ctx.restore(); }
      tag('90°', 540, 330, clamp((t - wn) / 0.3), -0.05, '#7CC6F2');
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0 + 0.1, 'slide', { dur: Le(10) - s0, gain: 0.5 }); cue(wn, 'ding', { gain: 0.6 }); }

  // ══ 12 · "while about six hundred people kept working inside." ══
  { const s0 = cut(11), ws = Wd('six', 11), wk = Wd('working', 11);
    add({ id: 'S13', at: s0, note: 'cutaway: the front wall is gone; floors full of clerks typing away while the whole building slides along', draw(lt, d, t, blit) {
      const x = offX(cut(9)) + 1.2 + lt * 0.25; officeAt(x, 0, false); clerks.forEach((p) => (p.group.visible = true)); clerkWork(t);
      const k = eio(clamp(lt / d));
      shoot(os, clerks, V3(x + 1.0, 4.4, 14.0), V3(x + 0.4, 4.2, 11.5), V3(x, 4.4, -1.0), null, k, { ...LOOKS.field, fov: 50, aperture: 0.0006 });
      blit(); sepia(0.5);
      tag('600 PEOPLE', 540, 330, clamp((t - ws) / 0.3), -0.05, '#F2D37A');
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 14; i++) cue(s0 + 0.2 + i * 0.2, 'tock', { gain: 0.22 }); cue(ws, 'pop', { gain: 0.6 }); cue(wk, 'ding', { gain: 0.4 }); }

  // ══ 13 · "Their phones never even went down." ══
  { const s0 = cut(12), wp = Wd('phones', 12), wd = Wd('down', 12);
    add({ id: 'S14', at: s0, note: 'close on one clerk at her desk chatting on the phone, totally relaxed, as the building slides', draw(lt, d, t, blit) {
      const x = offX(cut(9)) + 1.2 + (cut(12) - cut(11)) * 0.25 + lt * 0.25; officeAt(x, 0, false); clerks.forEach((p) => (p.group.visible = true)); clerkWork(t);
      const her = clerks[1]; her.set({ mood: t > wd ? 'laugh' : 'happy', armR: [110, 60], holdR: PROPS.phone, v: 'ph', armL: [40, -40], talk: talk(t), look: [0, 0], blink: blink(t) });
      const sp = office.spots[1]; office.updateMatrixWorld(true); const w = office.body.localToWorld(V3(sp.x, sp.y + 1.3, sp.z));
      const k = eio(clamp(lt / d));
      shoot(os, clerks, V3(w.x + 0.6, w.y + 0.3, w.z + 5.2), V3(w.x + 0.3, w.y + 0.1, w.z + 4.0), w, null, k, { ...LOOKS.field, fov: 40, aperture: 0.0016 });
      blit(); sepia(0.5);
    } });
    cue(s0 - 0.02, 'whoosh', { gain: 0.4 }); [0, 0.25].forEach((o) => cue(s0 + 0.05 + o, 'ding', { gain: 0.7 })); cue(wp, 'chirp', { gain: 0.4 }); cue(wd, 'boing', { gain: 0.4 }); }

  // ══ 14 · "So yes, a house can go for a drive." ══
  { const s0 = cut(13), wd = Wd('drive', 13);
    add({ id: 'S15', at: s0, note: 'back on the street: the house rolls past behind the truck; Damon, arms crossed, smug', draw(lt, d, t, blit) {
      const z = -32 + lt * 1.0; drive(z); seatDriver(); sunAt(SB.sun, 0, -22);
      sbDrv.set({ mood: 'happy', legs: 'sit', armL: [60, -70], armR: [60, -70], blink: blink(t) });
      show(sbKid); sbKid.at(4.5, 0.12, -19.5);
      sbKid.set({ mood: 'smug', armL: [70, -110], armR: [70, -110], look: [-0.6, 0], blink: blink(t) });
      const k = eio(clamp(lt / d));
      shoot(sb, sbPeople, V3(6.6, 1.3, -13.5), V3(6.2, 1.35, -15.0), V3(2.0, 1.8, -24), V3(2.5, 1.6, -22), k, { ...LOOKS.street, fov: 48 }, 6.5);
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0, 'chug', { dur: L(14) - s0, gain: 0.45 }); cue(wd, 'ding', { gain: 0.5 }); }

  // ══ 15 · "It just needs a very patient driver." ══
  { const s0 = cut(14), wp = Wd('patient', 14), wd = Wd('driver', 14);
    add({ id: 'S16', at: s0, note: 'Damon walks beside the truck cab and thumbs at the driver, who waves back, all smiles; hard cut on "driver"', draw(lt, d, t, blit) {
      const z = -20 + lt * 0.35; drive(z); seatDriver(); sunAt(SB.sun, 0, z);
      const wave = t > wp; sbDrv.set({ mood: 'happy', legs: 'sit', armL: [60, -70], armR: wave ? [140 + Math.sin(t * 12) * 12, 30] : [60, -70], blink: blink(t) });
      show(sbKid); const tw = truck.localToWorld(V3(0.6, 2.2, 0)); sbKid.at(4.3, 0.12, tw.z + 0.3);
      sbKid.set({ mood: 'smug', armR: wave ? [110, 60] : [20, 10], holdR: wave ? PROPS.thumb : null, v: wave ? 'th' : 'no', armL: [20, 10], look: [-0.7, 0], blink: blink(t) });
      const k = eio(clamp(lt / d));
      shoot(sb, sbPeople, V3(9.6, 1.0, tw.z + 1.0), V3(9.0, 1.0, tw.z + 0.8), V3(1.5, 1.75, tw.z + 0.6), null, k, { ...LOOKS.street, fov: 44 }, 8.5);
      blit();
    } });
    cue(s0, 'whoosh', { gain: 0.5 }); cue(s0, 'chug', { dur: T.dur - s0, gain: 0.4 }); cue(wd, 'ding', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
