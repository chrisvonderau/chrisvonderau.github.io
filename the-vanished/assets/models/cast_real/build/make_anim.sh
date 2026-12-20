#!/bin/bash
# make_anim.sh TARGET.glb OUT_PREFIX   -> OUT_PREFIX.glb (anim only, 54 clips)
W=/tmp/claude-0/s/075360454985/scratchpad/sources-work; export XDG_CONFIG_HOME=$W/blender-config
IP=Walk,Run,Sprint,CrouchWalk,WalkFormal,WalkCarry,Push,Roll,ZombieWalk
timeout 1500 $W/venv-bpy45/bin/python -u $W/scripts/retarget2.py "$1" $W/dl/ual/UAL1.glb "$2.p1.glb" ALL --map=$W/cast/map1.json --inplace-list=$IP < /dev/null 2>&1 | grep -E "^(target|hip|OK|Traceback|  File|\w+Error)" | cut -c1-300
$W/cast/make_anim2.sh "$2"
