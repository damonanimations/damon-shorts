#!/bin/bash
# pv.sh project "t,t,t" cols : preview sheet (lid-style low res)
cd /root/faceless-shorts/$1; export SOFTWARE_GL=1 QS='&res=0.4&aa=0&shadow=1024'; rm -rf review/f; node tools/capture.mjs check 2>&1 | grep -iE "error|fail|OK" | head -5; node tools/capture.mjs frames review/f "$2" 2>&1 | grep -i error; python3 tools/minisheet.py review/f ${3:-8} >/dev/null
