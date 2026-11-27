# Measures the look of rendered Shorts: saturation, deep darks / highlights, warm-cool split, motion, palette.
# Usage: python3 look_stats.py renders/<name>.mp4 [other.mp4 ...]   (needs ffmpeg + numpy)
# Premium targets (from the reference study): near-still frames < 5%, deep darks (<15% luma) >= 6%, highlights (>85% luma) >= 6%.
import sys, subprocess, numpy as np, colorsys
def frames(v, fps=2, w=90, h=160):
    raw = subprocess.run(['ffmpeg','-loglevel','error','-i',v,'-vf',f'fps={fps},scale={w}:{h}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.uint8).reshape(-1,h,w,3).astype(np.float32)/255
def km(X,k=8,it=20):
    rng=np.random.default_rng(0); C=X[rng.choice(len(X),k,replace=False)]
    for _ in range(it):
        d=((X[:,None]-C[None])**2).sum(-1); l=d.argmin(1)
        C=np.array([X[l==i].mean(0) if (l==i).any() else C[i] for i in range(k)])
    return C, np.bincount(l,minlength=k)/len(l)
for v in sys.argv[1:]:
    F=frames(v); X=F.reshape(-1,3)
    mx=X.max(1); mn=X.min(1); sat=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-6),0); lum=X@[0.2126,0.7152,0.0722]
    # per-frame stats
    fl=F.reshape(len(F),-1,3)@[0.2126,0.7152,0.0722]
    contrast=fl.std(1).mean()
    # hue of saturated px: warm vs cool share
    s=X[sat>0.35]; h=np.array([colorsys.rgb_to_hsv(*p)[0] for p in s[::20]])
    warm=((h<0.17)|(h>0.92)).mean(); cool=((h>0.45)&(h<0.75)).mean()
    # darkness distribution
    dark=(lum<0.15).mean(); bright=(lum>0.85).mean()
    # motion: mean abs diff between consecutive frames at 10fps
    G=frames(v,10,45,80); mot=np.abs(np.diff(G,axis=0)).mean((1,2,3))
    still=(mot<0.004).mean()
    C,w=km(X[::7])
    o=np.argsort(-w)
    pal=' '.join('#%02X%02X%02X:%d%%'%(*(C[i]*255).astype(int),round(w[i]*100)) for i in o)
    print(f"== {v}\n sat mean {sat.mean():.2f} | sat>0.5 share {(sat>0.5).mean():.2f} | lum mean {lum.mean():.2f} | per-frame luma std {contrast:.3f} | <15% luma {dark:.2f} | >85% luma {bright:.2f}\n warm share {warm:.2f} cool share {cool:.2f} | motion mean {mot.mean():.4f}, near-still frames {still:.2f}\n palette {pal}")
