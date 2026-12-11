#!/usr/bin/env python3
"""Frame-by-frame review sheets of a FINISHED render (Damon Animations QA gate, 11 Dec 2026).
Pulls frames at 4 fps from the actual MP4 (never the preview), stamps the time on each, and tiles 24 per sheet
(8 x 3, 270 px wide) into <out>/sheetN.jpg. Every sheet must be opened and read before posting.
usage: python3 tools/review_sheets.py renders/<name>.mp4 review/final [fps]"""
import glob, os, subprocess, sys
from PIL import Image
mp4, out = sys.argv[1], sys.argv[2]; fps = sys.argv[3] if len(sys.argv) > 3 else '4'
os.makedirs(out, exist_ok=True)
for f in glob.glob(os.path.join(out, '*.jpg')): os.remove(f)
subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vf', f"fps={fps},scale=270:-1,drawtext=text='%{{pts\\:flt}}':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6", '-q:v', '3', os.path.join(out, 'f%04d.jpg')], check=True)
fs = sorted(glob.glob(os.path.join(out, 'f*.jpg')))
w, h = Image.open(fs[0]).size
for s in range(0, len(fs), 24):
    T = Image.new('RGB', (8 * w, 3 * h), 'white')
    for i, f in enumerate(fs[s:s + 24]): T.paste(Image.open(f), ((i % 8) * w, (i // 8) * h))
    T.save(os.path.join(out, f'sheet{s // 24}.jpg'), quality=88)
print(f'{len(fs)} frames -> {(len(fs) + 23) // 24} sheets in {out}')
