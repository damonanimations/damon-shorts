#!/bin/bash
# finish.sh proj : join + review sheets
cd /root/faceless-shorts/$1; bash tools/join.sh; f=renders/$1.mp4; ffprobe -v error -show_entries stream=codec_type,nb_frames,duration -of csv=p=0 $f; ls -l $f | awk '{print $5}'
ffmpeg -loglevel error -y -i $f -vf "fps=2,scale=200:-1,tile=12x7" -frames:v 1 review/final_sheet.jpg; ffmpeg -hide_banner -i $f -af ebur128 -f null - 2>&1 | grep "I:" | tail -1; cp $f /mnt/user-data/outputs/$1-short.mp4
