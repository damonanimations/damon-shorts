#!/bin/bash
# queue.sh proj total proj total ... : renders each in turn, starting when the previous says ALLDONE; proj must have a file READY
cd /root/faceless-shorts; while [ $# -gt 0 ]; do p=$1; n=$2; shift 2; until [ -f $p/READY ]; do sleep 5; done; (cd $p && tools/render_chunks.sh $n > review/chunks.log 2>&1; tools/render_chunks.sh $n >> review/chunks.log 2>&1); done
