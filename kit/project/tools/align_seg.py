# segment aligner: aligns line groups between known silences, so one bad stretch can't sink the whole file
import json, re, sys
import numpy as np
from pathlib import Path
from scipy.io import wavfile
from scipy.signal import resample_poly
from pocketsphinx import Decoder
P=Path(sys.argv[1]); S=json.load(open(P/'script.json')); G=json.loads(sys.argv[2])  # [[firstLine,lastLine,t0,t1],...]
src=(P/'tools/align_full.py').read_text(); A=eval(re.search(r'ALIASES = (\{.*?\})\n',src).group(1))
sr,x=wavfile.read(P/'data/narration.wav'); x=x.astype(np.float32); dur=len(x)/sr; x=resample_poly(x,2,3); x=x/np.abs(x).max()*.8; pcm=(x*32767).astype(np.int16)
norm=lambda w: re.sub(r"[^a-z']",'',w.lower()); W=[]
for a,b,t0,t1 in G:
    toks=[(w,li) for li in range(a,b+1) for w in S['lines'][li]['text'].split() if norm(w)]
    ok=None
    for pad in (0.3,0.15,0.5):
        d=Decoder(loglevel='FATAL',beam=1e-80,wbeam=1e-60,pbeam=1e-80)
        for w,_ in toks:
            n=norm(w)
            if d.lookup_word(n) is None:
                if n in A: d.add_word(n,A[n],True)
                else: print('NOT IN DICT',n)
        z=np.zeros(int(pad*16000),np.int16)+0; seg=np.concatenate([z,pcm[int(t0*16000):int(t1*16000)],z]); seg=seg+np.random.default_rng(1).integers(-12,12,len(seg)).astype(np.int16)
        d.set_align_text(' '.join(norm(w) for w,_ in toks)); d.start_utt(); d.process_raw(seg.tobytes(),full_utt=True); d.end_utt()
        sg=d.seg(); sg=[(s.word,s.start_frame/100-pad+t0,(s.end_frame+1)/100-pad+t0) for s in sg if s.word[0] not in '<['] if sg else []
        if len(sg)==len(toks): ok=sg; break
    print(a,b,'ok' if ok else f'FAIL {len(sg)}/{len(toks)}')
    if ok: W+=[{'w':w,'line':li,'s':round(max(0,s[1]),3),'e':round(min(dur,s[2]),3)} for (w,li),s in zip(toks,ok)]
L=[]
for li,ln in enumerate(S['lines']):
    ws=[w for w in W if w['line']==li]
    if ws: L.append({'i':li,'text':ln['text'],'start':ws[0]['s'],'end':ws[-1]['e']})
json.dump({'duration':round(dur,3),'voice':S['voice'],'speed':1,'lines':L},open(P/'data/lines.json','w'),indent=1)
for f in ('words','words.orig'): json.dump(W,open(P/f'data/{f}.json','w'),indent=1)
print(dur); [print(' '.join(f"{w['w']}@{w['s']}" for w in W if w['line']==l['i'])) for l in L]
