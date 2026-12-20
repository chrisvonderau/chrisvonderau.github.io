#!/bin/bash
W=/tmp/claude-0/s/075360454985/scratchpad/sources-work; cd $W
venv-bpy45/bin/python scripts/rb_cast.py cast/$1.json cast/$1_raw.glb 2>&1 | grep -E "^(tris|Traceback|  File|\w+Error)"
python3 scripts/glb_alpha.py cast/$1_raw.glb cast/$1_a.glb 'hair' BLEND && python3 scripts/glb_webp.py cast/$1_a.glb cast/$1_w.glb 82 1024 2048 >/dev/null
npmtools/node_modules/.bin/gltf-transform optimize cast/$1_w.glb cast/$1.glb --texture-compress false --compress meshopt --simplify false --flatten false --join false 2>&1 | tail -1
