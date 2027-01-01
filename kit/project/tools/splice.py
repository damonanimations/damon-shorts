# final = base chunks (renders/seg) with re-rendered shots (renders/patch) dropped in. usage: splice.py TOTAL OUT
import glob,subprocess,re,sys
N,out=int(sys.argv[1]),sys.argv[2]; P=sorted((*map(int,re.findall(r'\d+',p.split('/')[-1])[:2]),p) for p in glob.glob('renders/patch/*.mp4')); src=[]
def base(a,b):
    while a<b: k=a//60*60; e=min(b,k+60); src.append((f'renders/seg/{k:04d}.mp4',a-k,e-k)); a=e
cur=0
for a,b,p in P: base(cur,a); src.append((p,0,b-a)); cur=b
base(cur,N); assert sum(b-a for _,a,b in src)==N
cmd=['ffmpeg','-loglevel','error','-y']; f=''
for i,(p,a,b) in enumerate(src): cmd+=['-i',p]; f+=f'[{i}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}];'
f+=''.join(f'[v{i}]' for i in range(len(src)))+f'concat=n={len(src)}:v=1[v]'
subprocess.run(cmd+['-i','data/mix.wav','-filter_complex',f,'-map','[v]','-map',f'{len(src)}:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out],check=True)
