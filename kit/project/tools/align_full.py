# Own-recording timing without Whisper: force-align the WHOLE narration.wav against script.json in one PocketSphinx pass,
# then derive data/lines.json + data/words.json (+ words.orig.json). Unknown words get a pronunciation from ALIASES.
import json, re, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from pocketsphinx import Decoder
P = Path(sys.argv[1]); S = json.load(open(P / 'script.json'))
norm = lambda w: re.sub(r"[^a-z']", '', w.lower())
toks = []  # (display word, line, [dict tokens])
for li, ln in enumerate(S['lines']):
    for w in ln['text'].split():
        parts = [norm(t) for t in re.split(r'[-‐-—]', w) if norm(t)]
        if parts: toks.append((w, li, parts))
sr, x = wavfile.read(P / 'data/narration.wav'); x = x.astype(np.float32); x = x.mean(1) if x.ndim > 1 else x
dur = len(x) / sr; x = resample_poly(x, 16000, sr) if sr != 16000 else x; x = x / (np.abs(x).max() + 1e-9) * 0.8
pcm = (x * 32767).astype(np.int16)
ALIASES = {'spikier': 'S P AY K IY ER', 'tink': 'T IH NG K', 'matador': 'M AE T AH D AO R', "matador's": 'M AE T AH D AO R Z', 'matadors': 'M AE T AH D AO R Z', 'mythbusters': 'M IH TH B AH S T ER Z', "bat's": 'B AE T S', "damon's": 'D EY M AH N Z', 'damons': 'D EY M AH N Z', 'deafened': 'D EH F AH N D'}
d = Decoder()
for t in {p for _, _, ps in toks for p in ps}:
    if d.lookup_word(t) is None:
        if t in ALIASES: d.add_word(t, ALIASES[t], True); print('added', t)
        else: print('NOT IN DICT:', t)
flat = [p for _, _, ps in toks for p in ps]
d.set_align_text(' '.join(flat)); d.start_utt(); d.process_raw(pcm.tobytes(), full_utt=True); d.end_utt()
segs = [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if s.word not in ('<s>', '</s>', '<sil>', '[NOISE]')]
print(len(segs), 'of', len(flat))
assert len(segs) == len(flat), 'alignment count mismatch'
words, k = [], 0
for w, li, ps in toks:
    words.append({'w': w, 'line': li, 's': round(segs[k][1], 3), 'e': round(segs[k + len(ps) - 1][2], 3)}); k += len(ps)
lines = []
for li, ln in enumerate(S['lines']):
    ws = [w for w in words if w['line'] == li]
    o = {'i': li, 'text': ln['text'], 'start': ws[0]['s'], 'end': ws[-1]['e']}
    if 'caps' in ln: o['caps'] = ln['caps']
    lines.append(o)
json.dump({'duration': round(dur, 3), 'voice': S['voice'], 'speed': 1, 'lines': lines}, open(P / 'data/lines.json', 'w'), indent=1)
json.dump(words, open(P / 'data/words.json', 'w'), indent=1); json.dump(words, open(P / 'data/words.orig.json', 'w'), indent=1)
for l in lines: print(l['i'], l['start'], l['end'], l['text'])
