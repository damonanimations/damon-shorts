// Boot: fonts → script + timing → 3D engine + sets → captions → shots. draw(t) renders film time t (pure function of t):
// the shot renders its 3D frame into the hidden WebGL canvas, which is copied onto the 2D canvas, then the 2D layer
// (labels, counters) and the captions go on top. window.OP is the API tools/capture.mjs drives.
import { W, H, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { makeEngine, RES, AA } from './core/engine.js';
import { buildShots } from './shots.js';
import { QA } from './core/qa.js';

const cv = document.getElementById('cv'), GL = document.getElementById('gl');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

// Shot transitions (premium pass, from the reference study): every shot change is a short DISSOLVE by default.
// A shot may set  trans: 'cut' (impacts, smash cuts) | 'dissolve' | 'push' (the old shot zooms toward the lens and fades,
// for "into the screen / into the hole" moves) | 'whip' (fast sideways smear), and transDur (s).
const TRANS = { dissolve: 0.22, push: 0.35, whip: 0.2 };
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
const QP = new URLSearchParams(location.search), MB = +(QP.get('mb') || 1), SHUT = +(QP.get('shutter') || 0.5), acc = document.createElement('canvas'); acc.width = W; acc.height = H; const actx = acc.getContext('2d');
function drawShot(S, i, t) {
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  const blit = () => ctx.drawImage(GL, 0, 0, W, H);
  const NB = sh.mb && MB > 1 ? Math.max(MB, sh.mb > 1 ? sh.mb : 0) : 1;   // film blur: sub-frames averaged over the shutter, never across a cut
  if (NB === 1) { ctx.save(); sh.draw(lt, d, t, blit); ctx.restore(); }
  else for (let n = 0; n < NB; n++) { const s = clamp(lt + ((n + 0.5) / NB - 0.5) * SHUT * (sh.sh ?? 1) / 30, 0, d - 1e-4); ctx.save(); sh.draw(s, d, sh.at + s, blit); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); actx.globalAlpha = 1 / (n + 1); actx.drawImage(cv, 0, 0); if (n === NB - 1) { ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0); } }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
}
function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], kind = sh.trans || 'dissolve', td = sh.transDur ?? TRANS[kind] ?? 0, k = td > 0 ? (t - sh.at) / td : 1;
  const mixIn = i > 0 && kind !== 'cut' && k < 1;
  if (mixIn) { drawShot(S, i - 1, t); bctx.clearRect(0, 0, W, H); bctx.drawImage(cv, 0, 0); }   // the outgoing shot, still moving
  drawShot(S, i, t);
  if (mixIn) {
    const e = k * k * (3 - 2 * k);
    ctx.save(); ctx.globalAlpha = 1 - e;
    if (kind === 'push') { const s = 1 + 0.35 * e; ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2); }
    if (kind === 'whip') { ctx.filter = `blur(${Math.round(18 * e)}px)`; ctx.translate(-W * 0.35 * e, 0); }
    ctx.drawImage(buf, 0, 0); ctx.restore(); ctx.globalAlpha = 1; ctx.filter = 'none';
  }
  const fade = 1;   // no fade: frame 1 must be fully bright (viral format, 30 Nov 2026); the film hard-cuts at the end                                   // fade in only: the film hard-cuts at the end
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (!window.NOCAP) drawCaption(t);
}

(async () => {
  try {
    await document.fonts.load('900 100px Inter'); await document.fonts.load('800 100px Inter');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);
    GL.width = Math.round(1080 * RES); GL.height = Math.round(1920 * RES);
    const E = makeEngine(GL, { w: GL.width, h: GL.height, samples: AA });
    const { shots, cues } = buildShots(E);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    // QA gate: window.QA(t) draws frame t with every shot's qa() checks armed and returns the failures
    OP.qa = window.QA = (t) => { QA.armed = true; QA.fails = []; QA.t = t; try { draw(t); } finally { QA.armed = false; } return QA.fails; };
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
