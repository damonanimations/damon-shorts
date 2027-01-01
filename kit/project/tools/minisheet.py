import sys,glob,subprocess
d,c=sys.argv[1],int(sys.argv[2]); f=sorted(glob.glob(d+'/t*.jpg'),key=lambda p:float(p.split('/t')[-1][:-4])); n=len(f); inp=[]; fl=''
for i,p in enumerate(f): inp+=['-i',p]; fl+=f"[{i}]scale=270:480,drawtext=text='{p.split('/t')[-1][:-4]}':x=6:y=6:fontsize=26:fontcolor=white:box=1:boxcolor=black[a{i}];"
lay='|'.join(f'{(i%c)*274}_{(i//c)*484}' for i in range(n)); fl+=''.join(f'[a{i}]' for i in range(n))+(f'xstack=inputs={n}:layout={lay}:fill=black' if n>1 else 'null')
subprocess.run(['ffmpeg','-y','-loglevel','error',*inp,'-filter_complex',fl,'-frames:v','1','-q:v','3',d+'/sheet.jpg'],check=True)
