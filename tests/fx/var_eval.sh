#!/bin/bash
# 변형 json 들의 칼 겹침 최댓값 (앉아/기며): var_eval.sh DIR 파일들...
DIR=$1; shift
for f in "$@"; do
  for c in 0 1; do
    r=$(CRAWL=$c MOVES=$f DIR=$DIR node /home/claude/robot/fx/cr_clipf.mjs 2>&1 | grep -oE "칼>[a-zA-Z]+ [0-9.]+" | awk '{k=$1; v=$2+0; if(v>m[k]) m[k]=v} END{for(k in m) printf "%s %.1f  ", k, m[k]}')
    echo "$(basename $f) $([ $c = 1 ] && echo 기며 || echo 앉아): $r"
  done
done
