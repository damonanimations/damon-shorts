#!/bin/bash
# re-render only the changed shots (data/patch.json), resumable -> renders/patch/ID_k.mp4 (40-frame pieces)
cd "$(dirname "$0")/.."; mkdir -p renders/patch
python3 -c "
import json
for i,a,b in json.load(open('data/patch.json')):
    for x in range(a,b,40): print(i,x,min(b,x+40))" | while read id a b; do f=renders/patch/$(printf %04d $a)_$b.mp4; [ -s $f ] && continue
  QS='&res=0.8&aa=0&shadow=2048&mb=5' SOFTWARE_GL=1 node tools/capture.mjs video /tmp/p_$a.mp4 $(python3 -c "print($a/30+1e-6, $b/30+1e-6)") >/dev/null 2>&1 </dev/null
  n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 /tmp/p_$a.mp4 </dev/null); [ "$n" = $((b-a)) ] && mv /tmp/p_$a.mp4 $f || echo "BAD $a-$b got $n"; done; echo ALLDONE
