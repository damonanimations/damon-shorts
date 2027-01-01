import * as THREE from 'three';
import { clamp, eio, eo, eob, ctx } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as K from './core/KIT.js';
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
LOOKS
};
const mouth = (t, line, rate = 13) => { const w = T.words.find((w) => w.line === line && t >= w.s - 0.02 && t <= w.e); return w ? Math.round(Math.abs(Math.sin((t - w.s) * rate + 0.6))) : 0; };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push({ trans: 'cut', ...o }), o),
    cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(50);
  let gt = 0;
