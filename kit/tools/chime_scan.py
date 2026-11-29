"""Listen-check the final mix for chimes (QA gate d, Damon Animations kit, 29 Nov 2026).
Scans data/mix.wav (or any wav/mp4 given) in the 1-5 kHz band for chime notes: a narrow spectral peak that holds a
steady pitch (+-1.5%) for at least 120 ms. A same-pitch stretch with no fresh onset is the previous note still ringing
(merged), so one ding briefly masked by the voice is not counted twice. Prints every chime note found, groups notes
less than 1 s apart into runs, and FAILS if any run of 2+ chime notes starts before the final shot (pass --final <s>,
the final shot's start time; default: no run of 2+ anywhere).
Usage: python3 chime_scan.py <project>/data/mix.wav [--final 41.82]
"""
import sys, subprocess, tempfile, os
import numpy as np
from scipy import signal
from scipy.io import wavfile

src = sys.argv[1]; final = float(sys.argv[sys.argv.index('--final') + 1]) if '--final' in sys.argv else 1e9
if not src.endswith('.wav'):
    tmp = tempfile.mktemp(suffix='.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '48000', tmp], check=True); src = tmp
sr, x = wavfile.read(src); x = x.astype(float); x = x.mean(1) if x.ndim > 1 else x; x /= np.abs(x).max() + 1e-9
f, t, Z = signal.stft(x, sr, nperseg=4096, noverlap=4096 - 512); A = np.abs(Z)
band = (f >= 1000) & (f <= 5000); Ab = A[band]; fb = f[band]
med = np.median(Ab, 0) + 1e-9
hop = t[1] - t[0]; need = int(np.ceil(0.12 / hop))
notes = []; i = 0; n = Ab.shape[1]
pk = Ab.argmax(0); prom = Ab.max(0) / med; level = Ab.max(0)
gate = level > np.percentile(level, 60) * 0.5
while i < n:
    if prom[i] > 40 and gate[i]:
        f0 = fb[pk[i]]; j = i
        while j + 1 < n and prom[j + 1] > 15 and abs(fb[pk[j + 1]] / f0 - 1) < 0.015: j += 1
        if j - i + 1 >= need:
            onset = i == 0 or level[i] > 2.0 * level[max(0, i - 3)]
            prev = notes[-1] if notes else None
            if prev and not onset and abs(f0 / prev[1] - 1) < 0.025 and t[i] - (prev[0] + prev[2]) < 1.0:
                notes[-1] = (prev[0], prev[1], t[j] - prev[0] + hop)        # the same note still ringing (masked for a moment)
            else: notes.append((t[i], f0, (j - i + 1) * hop))
            i = j + 1; continue
    i += 1
runs, cur = [], []
for nt in notes:
    if cur and nt[0] - cur[-1][0] > 1.0: runs.append(cur); cur = []
    cur.append(nt)
if cur: runs.append(cur)
print(f'chime notes found in {os.path.basename(sys.argv[1])}: {len(notes)}')
for nt in notes: print(f'  {nt[0]:6.2f} s  {nt[1]:6.0f} Hz  rings {nt[2]:.2f} s')
bad = [r for r in runs if len(r) >= 2 and r[0][0] < final - 0.05]
for r in runs: print(f'  run at {r[0][0]:.2f} s: {len(r)} note(s)' + ('  <-- RUN OF 2+ OUTSIDE THE FINAL SHOT' if r in bad else ''))
if bad: print('CHIME SCAN FAILED'); sys.exit(1)
print('CHIME SCAN PASSED: no run of 2+ chime notes outside the final shot')
