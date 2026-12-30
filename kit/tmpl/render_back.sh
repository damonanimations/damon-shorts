#!/bin/bash
# second worker: renders chunks from the END backwards (each capture uses ~1 core, so two workers halve the time)
cd "$(dirname "$0")/.."; N=$1; C=60; L=$(( (N-1)/C*C ))
for ((a=L;a>0;a-=C)); do b=$((a+C<N?a+C:N)); f=renders/seg/$(printf %04d $a).mp4; [ -s $f ] && continue; [ -e /tmp/seg_$a.mp4 ] && break
  QS='&res=0.8&aa=0&shadow=2048&mb=5' SOFTWARE_GL=1 node tools/capture.mjs video /tmp/segb_$a.mp4 $(python3 -c "print($a/30+1e-6, $b/30+1e-6)") >/dev/null 2>&1
  n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 /tmp/segb_$a.mp4); [ "$n" = $((b-a)) ] && mv /tmp/segb_$a.mp4 $f || echo "BAD $a got $n"; done; echo BACKDONE
