#!/bin/bash
# pv.sh project "t,t" cols : low-res preview sheet in review/f/sheet.jpg (each run uses its own folder)
cd /root/faceless-shorts/$1; export SOFTWARE_GL=1 QS='&res=0.4&aa=0&shadow=1024'; d=review/p$(date +%s); node tools/capture.mjs check 2>&1 | grep -E "ERR|EXC|boot|CHECK|not " | head -8; node tools/capture.mjs frames $d "$2" 2>&1 | grep -iE "error"; python3 tools/minisheet.py $d ${3:-8}; mkdir -p review/f; cp $d/sheet.jpg review/f/sheet.jpg
