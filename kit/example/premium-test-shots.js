// Kit test: the premium pass (ink, lit toons, night + practicals, in-world text, transitions).
import * as THREE from 'three';
import { ctx, clamp, eio } from './core/lib.js';
import { T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as RD from './core/road.js';
import * as FX from './core/fx.js';
import { Toon } from './core/toon.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const KID = { body: '#3C6FB6', hat: 'cap', hatCol: '#D8343F', kid: true, pattern: 'stripes', patCol: '#5A8FD6', extra: ['freckles'] };

export function buildShots(E) {
  const S = [], add = (o) => S.push(o), cam = camera(40);
  const shoot = (scene, people, from, at, look) => { cam.position.copy(from); cam.lookAt(at); cam.updateMatrixWorld(); people.forEach((p) => p.face(cam)); E.render(scene, cam, { focus: from.distanceTo(at), aperture: 0.0012, maxblur: 0.008, bloom: 0.5, ...look }); };
  // night room with practicals
  const IN = WD.interior(E, { wall: '#2E4E8E', motif: '#3A5EA0', counterOn: false, signText: null, litter: false, bulbs: false });
  const ins = IN.scene; IN.sun.key.intensity = 0.6; IN.sun.key.color.set('#8FA4FF');
  ins.traverse((o) => { if (o.isHemisphereLight) { o.color.set('#3A4FA8'); o.groundColor.set('#1D2A6B'); o.intensity = 0.5; } if (o.isPointLight) o.intensity = 0; });
  const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 0.8), WD.mat({ color: '#7A4A2E' })); tbl.position.set(-0.6, 0.4, -3); tbl.castShadow = tbl.receiveShadow = true; ins.add(tbl);
  const lan = FX.practical('lantern', { i: 8, dist: 8, shadow: true }); lan.position.set(-0.9, 0.8, -2.9); ins.add(lan);
  const cand = FX.practical('candle', { i: 3, dist: 4 }); cand.position.set(-0.2, 0.8, -3.1); ins.add(cand);
  const cal = FX.calendar(); cal.position.set(1.6, 2.2, -6.88); ins.add(cal);
  const board = FX.flipBoard('YEARS AT WAR', { digits: 3, w: 2.0 }); board.position.set(2.6, 0, -4.5); board.rotation.y = -0.4; ins.add(board);
  const ph = FX.phone(); ph.position.set(0.1, 0.83, -2.85); ph.rotation.x = -Math.PI / 2 + 0.25; ph.scale.setScalar(0.6); ins.add(ph);
  const motes = FX.dust(ins, 70, [-2, 2, 0.5, 3, -4.5, -1.5]);
  const kid = new Toon({ ...KID }, { height: 1.4 }); kid.at(0.4, 0, -2.3); ins.add(kid.group);
  add({ id: 'A', at: 0, note: 'night room: lantern, candle, flip board, calendar, phone, dust; Damon lit warm', draw(lt, d, t, blit) {
    lan.flicker(t); cand.flicker(t); motes.update(t); board.set(99 + (lt > 1.5 ? 1 : 0)); cal.set('NOV', 'FRI', 18, clamp((lt - 1) / 0.8)); ph.set({ title: 'Inbox (0)', big: '0', lines: ['No new mail'] });
    kid.set({ mood: lt > 1.5 ? 'shock' : 'smug', armL: [20, 10], armR: [20, 10] });
    shoot(ins, [kid], V3(1.2 - lt * 0.1, 1.5, 1.2 - lt * 0.2), V3(0.1, 1.2, -3.2), { tint: 0.45 });
    blit();
  } });
  // day street, Damon (push transition in)
  const SB = RD.suburb(E); SB.stage({ asphalt: true, lines: true });
  const k2 = new Toon({ ...KID }, { height: 1.4 }); k2.at(4.3, 0.12, -6); SB.scene.add(k2.group);
  add({ id: 'B', at: 3.0, trans: 'push', note: 'day street', draw(lt, d, t, blit) {
    k2.set({ mood: 'happy', armR: [120, 30] }); shoot(SB.scene, [k2], V3(3.2, 1.2, -1.5 - lt * 0.3), V3(3.6, 1.2, -8)); blit(); } });
  // the same street turned to night (dissolve in)
  const SN = RD.suburb(E); SN.stage({ asphalt: true, lines: true }); FX.night(SN.scene, SN.sun);
  const lamp = FX.practical('lamp', { i: 10, dist: 9 }); lamp.position.set(5.4, 0.12, -7.5); SN.scene.add(lamp);
  const k3 = new Toon({ ...KID }, { height: 1.4 }); k3.at(4.3, 0.12, -6); SN.scene.add(k3.group);
  add({ id: 'C', at: 6.0, note: 'night street with a lamp', draw(lt, d, t, blit) {
    k3.set({ mood: 'sly', armR: [20, 10] }); shoot(SN.scene, [k3], V3(3.2, 1.2, -1.8 - lt * 0.3), V3(3.6, 1.2, -8), { tint: 0.5 }); blit(); } });
  add({ id: 'D', at: 9.0, note: 'props close-up', draw(lt, d, t, blit) { lan.flicker(t); motes.update(t); board.set(100); cal.set('NOV', 'FRI', 18, 0.5); ph.set({ title: 'Inbox (0)', big: '0', lines: ['No new mail'] });
    shoot(ins, [kid], V3(1.0, 2.0, -0.8), V3(1.8, 1.4, -5.0), { tint: 0.45, aperture: 0 }); blit(); } });
  add({ id: 'E', at: 10.5, note: 'phone close-up', draw(lt, d, t, blit) { lan.flicker(t); ph.set({ title: 'Inbox (0)', big: '0', lines: ['No new mail'] });
    shoot(ins, [kid], V3(0.1, 1.6, -2.3), V3(0.1, 0.83, -2.85), { tint: 0.45, aperture: 0 }); blit(); } });
  return { shots: S, cues: [] };
}
