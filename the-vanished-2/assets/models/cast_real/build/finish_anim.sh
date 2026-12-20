#!/bin/bash
# finish_anim.sh NAME HIPS
W=/tmp/claude-0/s/075360454985/scratchpad/sources-work; cd $W
python3 scripts/anim_strip.py cast/$1.glb cast/$1.s.glb "$2" && npmtools/node_modules/.bin/gltf-transform optimize cast/$1.s.glb cast/$1.o.glb --compress meshopt --flatten false --join false --simplify false 2>&1 | tail -1
