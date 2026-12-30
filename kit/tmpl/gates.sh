#!/bin/bash
cd /root/faceless-shorts/$1; export SOFTWARE_GL=1; QS='&res=0.25&aa=0&shadow=256' node tools/capture.mjs qa ${2:-0.1} 2>&1 | grep -E "FAIL|QA:" | cut -c1-135 | awk '{k=$3 $4 $5 $6 $7; if(++c[k]<=3)print}'; QS='&res=0.2&aa=0&shadow=256' node tools/capture.mjs smooth 2>&1 | grep -E "FAIL|SMOOTH" | head -10
node tools/capture.mjs cues | tail -1; ~/.faceless-shorts/venv/bin/python tools/mix.py . | tail -1; python3 tools/sound_check.py . 2>&1 | tail -1
