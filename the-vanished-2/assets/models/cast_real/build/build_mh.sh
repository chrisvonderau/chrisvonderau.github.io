#!/bin/bash
W=/tmp/claude-0/s/075360454985/scratchpad/sources-work; cd $W; export XDG_CONFIG_HOME=$W/blender-config
timeout 400 venv-bpy45/bin/python -u scripts/mh_cast.py cast/$1.json cast/$1_raw.glb < /dev/null 2>&1 | grep -E "^(body verts|normalised|piece|recoloured|OK|Traceback|  File|\w+Error)" | cut -c1-160
[ -s cast/$1_raw.glb ] || exit 1
python3 scripts/glb_alpha.py cast/$1_raw.glb cast/$1_a.glb 'hair|brow|lash|beard|moustache|short0|long0|bob0|braid|afro|ponytail' MASK && python3 scripts/glb_webp.py cast/$1_a.glb cast/$1_w.glb 82 1024 1024 >/dev/null
npmtools/node_modules/.bin/gltf-transform optimize cast/$1_w.glb cast/$1.glb --texture-compress false --compress meshopt --simplify false --flatten false --join false 2>&1 | tail -1
