#!/bin/bash
# 변형 json 들의 겹침 최댓값 (칼 + 몸, 기는 자세 기본 겹침 제외): var_eval2.sh DIR 파일들...
DIR=$1; shift
for f in "$@"; do for c in 0 1; do
  r=$(CRAWL=$c MOVES=$f DIR=$DIR node /home/claude/robot/fx/cr_clipf.mjs 2>&1 | grep -oE "(칼>[a-zA-Z]+|몸 [a-zA-Z]+>[a-zA-Z]+) [0-9.]+" | sed 's/^몸 /몸:/' | grep -vE "upperArmL>hips|hips>upperArmL|forearmL>hips|hips>forearmL" | awk '{v=$2+0; if(v>m[$1]) m[$1]=v} END{for(k in m) printf "%s %.1f  ", k, m[k]}')
  echo "$(basename $f) $([ $c = 1 ] && echo 기며 || echo 앉아): $r"; done; done
