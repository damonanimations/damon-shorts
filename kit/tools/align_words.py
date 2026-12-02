"""Forced-align the narration's words with PocketSphinx (Damon Animations kit, 29 Nov 2026).
Whisper's model download is blocked in the cloud workspace, so words.py falls back to spreading words by length. This
aligns each line's known text against its own slice of data/narration.wav with PocketSphinx (pip install pocketsphinx,
model ships inside the PyPI package: no other download), and rewrites data/words.json with real word times.
Usage: python3 align_words.py <project>    (keeps data/words.orig.json; words it can't align keep the spread time)
"""
import json, re, sys, shutil
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from pocketsphinx import Decoder

P = Path(sys.argv[1])
if not (P / 'data/words.orig.json').exists(): shutil.copy(P / 'data/words.json', P / 'data/words.orig.json')
W = json.load(open(P / 'data/words.orig.json')); L = json.load(open(P / 'data/lines.json'))['lines']
sr, x = wavfile.read(P / 'data/narration.wav'); x = x.astype(np.float32); x = x.mean(1) if x.ndim > 1 else x
x = resample_poly(x, 16000, sr) if sr != 16000 else x; x = x / (np.abs(x).max() + 1e-9) * 0.8
pcm = (x * 32767).astype(np.int16)
dec = Decoder(); D = dec.get_config()['dict'] if hasattr(dec, 'get_config') else None
norm = lambda w: re.sub(r"[^a-z']", '', w.lower())
ok = bad = 0
for li, ln in enumerate(L):
    ws = [w for w in W if w['line'] == li]
    groups = [[norm(t) for t in re.split(r'[-\u2010-\u2014]', w['w']) if norm(t)] or [norm(w['w'])] for w in ws]   # split hyphenated words for the dictionary
    words = [t for g in groups for t in g]
    a, b = max(0, int((ln['start'] - 0.12) * 16000)), int((ln['end'] + 0.12) * 16000)
    try:
        d = Decoder(); d.set_align_text(' '.join(words)); d.start_utt(); d.process_raw(pcm[a:b].tobytes(), full_utt=True); d.end_utt()
        segs = [(s.word, s.start_frame, s.end_frame) for s in d.seg() if s.word not in ('<s>', '</s>', '<sil>', '[NOISE]')]
    except Exception as e:
        print(f'line {li}: align failed ({e}); keeping spread times'); bad += len(ws); continue
    if len(segs) == len(words) and len(words) != len(ws):   # merge hyphen pieces back into one word
        out, k = [], 0
        for g in groups: out.append((segs[k][0], segs[k][1], segs[k + len(g) - 1][2])); k += len(g)
        segs = out
    if len(segs) != len(ws): print(f'line {li}: got {len(segs)} of {len(ws)} words; keeping spread times'); bad += len(ws); continue
    for w, (sw, f0, f1) in zip(ws, segs):
        w['s'] = round(ln['start'] - 0.12 + f0 / 100 if a > 0 else f0 / 100, 3); w['e'] = round(ln['start'] - 0.12 + (f1 + 1) / 100 if a > 0 else (f1 + 1) / 100, 3)
        w['s'] = max(w['s'], ln['start']); ok += 1
json.dump(W, open(P / 'data/words.json', 'w'), indent=1)
print(f'aligned {ok} words, {bad} kept spread times')
