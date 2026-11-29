"""Sound check (QA gate a2, Damon Animations kit, 29 Nov 2026).

Classifies every cue by what its effect function in tools/mix.py ACTUALLY PLAYS (never by its name), then enforces the
channel's triple-ding rule:
  - a "multi-note chime" = any effect whose tonal notes sit in the chime/bell register (median pitch >= 600 Hz) and that plays two or more tonal notes in a row (e.g. 'sparkle' = six rising chime
    notes, 'chirp' = repeated chirps, 'bubbles' = many tonal blips, 'gulp' = two tonal swoops, 'alarm' = repeated beeps)
  - FAIL if a multi-note chime appears anywhere except the final shot, or more than one appears in total
  - FAIL if two single 'ding'-type cues (a single tonal chime note) are less than 1 s apart anywhere except the final shot

How it classifies: it loads the effect functions from tools/mix.py (only the code above the "# ---------- the music bed"
marker, so nothing is mixed), renders each effect type used, and measures it: tonality (spectral peak prominence) and
the number of separate tonal note onsets (a new note = a jump in loudness of the dominant tonal pitch, or a pitch jump
of more than ~1.5 semitones that is not a smooth sweep). Results are printed with the numbers so a human can audit.

Usage:  python3 sound_check.py <project>      (needs data/cues.json written by `node tools/capture.mjs cues`,
                                                  which also stores the shot list)
Exit code 0 = PASS, 1 = FAIL.
"""
import json, sys, ast
from pathlib import Path
import numpy as np
from scipy import signal

P = Path(sys.argv[1])
CJ = json.load(open(P / 'data/cues.json'))
cues, shots = CJ['cues'], CJ.get('shots')
if not shots: sys.exit('data/cues.json has no "shots": run the kit capture.mjs (cues mode stores the shot list)')
src = open(P / 'tools/mix.py').read()

# ---- load the effect functions without running the mixer ----
cut = src.find('# ---------- the music bed')
head = src[:cut] if cut > 0 else src
tree = ast.parse(head)
keep = []
for node in tree.body:   # keep imports, simple constants, function defs and the FX/LEVEL tables; drop file I/O
    if isinstance(node, (ast.Import, ast.ImportFrom, ast.FunctionDef)): keep.append(node)
    elif isinstance(node, ast.Assign):
        names = [t.id for t in node.targets if isinstance(t, ast.Name)]
        if any(n in ('SR', 'rng', 'FX', 'LEVEL') for n in names): keep.append(node)
mod = ast.Module(body=keep, type_ignores=[])
ns = {}
try: exec(compile(mod, 'mix_fx', 'exec'), ns)
except Exception as e: sys.exit(f'could not load effects from tools/mix.py: {e}')
SR = ns.get('SR', 48000); FX = ns['FX']
if 'rng' not in ns: ns['rng'] = np.random.default_rng(7)

def analyse(x):
    """-> (tonal 0..1, notes, peak Hz, detail)"""
    x = np.asarray(x, float); x = x / (np.abs(x).max() + 1e-12)
    f, t, Z = signal.stft(x, SR, nperseg=2048, noverlap=2048 - 256); A = np.abs(Z)
    band = (f > 120) & (f < 6000); A = A[band]; f = f[band]
    en = A.sum(0); act = en > en.max() * 0.08
    pk = A.argmax(0); prom = A.max(0) / (np.median(A, 0) + 1e-9)
    tonal_frames = act & (prom > 25)
    tonal = tonal_frames.sum() / max(1, act.sum())
    if tonal < 0.35: return tonal, 0, 0, 'non-tonal (noise-based)'
    # note onsets: per frame, the dominant tonal pitch's magnitude; an onset = a rise of > 6 dB over the last ~30 ms
    # at a pitch not continuously connected (smooth sweeps keep moving < 1.5 semitones per hop)
    notes, last_f, last_m, hz = 0, None, 0.0, []
    for i in range(A.shape[1]):
        if not tonal_frames[i]: last_f = None; last_m = 0.0; continue
        fi, m = f[pk[i]], A[pk[i], i]; hz.append(fi)
        jump = last_f is None or abs(12 * np.log2(fi / last_f)) > 1.5
        rise = m > 2.0 * max(last_m, 1e-9)
        if (jump and (last_f is None or rise or m > 0.5 * A.max())) : notes += 1
        elif rise and last_m < 0.25 * A.max(): notes += 1
        last_f, last_m = fi, m
    return tonal, max(1, notes), float(np.median(hz)) if hz else 0, ''

def classify(typ):
    fn = FX.get(typ)
    if fn is None: return ('unknown', 0, 0, 0)
    res = []
    for seed in (1, 2, 3):
        ns['rng'] = np.random.default_rng(seed)
        try: x = fn()
        except TypeError: x = fn(d=1.0)
        res.append(analyse(x))
    tonal = float(np.mean([r[0] for r in res])); notes = max(r[1] for r in res); hz = float(np.median([r[2] for r in res]))
    if tonal < 0.35: kind = 'non-tonal'
    elif notes >= 2 and hz >= 600: kind = 'MULTI-NOTE CHIME'
    elif notes >= 2: kind = 'multi-note low'   # low thumps / swoops / wobble (boing vibrato, heartbeat): not a chime
    else: kind = 'single tone'
    return (kind, tonal, notes, hz)

shot_of = lambda t: next((s['id'] for s in reversed(shots) if s['at'] <= t + 1e-6), shots[0]['id'])
final = shots[-1]
types = sorted({c['type'] for c in cues})
CL = {ty: classify(ty) for ty in types}
# a 'ding'-type cue = a single tonal note above 900 Hz (a chime/bell), whatever it is called
is_ding = lambda ty: CL[ty][0] == 'single tone' and CL[ty][3] > 900

print('EFFECT TYPES (what each function in tools/mix.py plays):')
for ty in types:
    k, ton, n, hz = CL[ty]
    print(f'  {ty:9s} -> {k:16s} tonal {ton:.2f}  notes {n}  pitch ~{hz:.0f} Hz' + ('  (chime/ding)' if is_ding(ty) else ''))
print(f'\nCUES ({len(cues)}), final shot = {final["id"]} from {final["at"]:.2f} s:')
fails = []
for c in cues:
    k = CL[c['type']][0]; tag = 'MULTI-NOTE CHIME' if k == 'MULTI-NOTE CHIME' else ('ding (single chime)' if is_ding(c['type']) else k)
    print(f'  {c["t"]:6.2f}  {shot_of(c["t"]):5s} {c["type"]:9s} {tag}')
multi = [c for c in cues if CL[c['type']][0] == 'MULTI-NOTE CHIME']
for c in multi:
    if c['t'] < final['at']: fails.append(f'multi-note chime "{c["type"]}" at {c["t"]:.2f} s in {shot_of(c["t"])} (outside the final shot)')
if len(multi) > 1: fails.append(f'{len(multi)} multi-note chimes in total (max 1)')
if any(CL[ty][0] == 'unknown' for ty in types): fails.append('unknown cue type(s): ' + ', '.join(ty for ty in types if CL[ty][0] == 'unknown'))
dings = sorted([c for c in cues if is_ding(c['type'])], key=lambda c: c['t'])
for a, b in zip(dings, dings[1:]):
    if b['t'] - a['t'] < 1.0 and not (a['t'] >= final['at'] and b['t'] >= final['at']):
        fails.append(f'two dings {b["t"] - a["t"]:.2f} s apart at {a["t"]:.2f} / {b["t"]:.2f} s ({shot_of(a["t"])}/{shot_of(b["t"])})')
print(f'\nchime-type cues: {len(dings)} single dings, {len(multi)} multi-note chimes')
if fails:
    print('SOUND CHECK FAILED:'); [print('  - ' + f) for f in fails]; sys.exit(1)
print('SOUND CHECK PASSED' + (' (no triple-ding)' if not multi else f' (exactly one multi-note chime, in the final shot {final["id"]})'))
