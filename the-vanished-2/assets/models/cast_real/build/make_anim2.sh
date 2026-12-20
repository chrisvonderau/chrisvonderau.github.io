#!/bin/bash
W=/tmp/claude-0/s/075360454985/scratchpad/sources-work; export XDG_CONFIG_HOME=$W/blender-config
IP=Walk,Run,Sprint,CrouchWalk,WalkFormal,WalkCarry,Push,Roll,ZombieWalk
timeout 1500 $W/venv-bpy45/bin/python -u $W/scripts/retarget2.py "$1.p1.glb" $W/dl/ual/UAL2.glb "$1.glb" ALL --map=$W/cast/map2.json --inplace-list=$IP --keep-existing --anim-only < /dev/null 2>&1 | grep -E "^(target|hip|OK|Traceback|  File|\w+Error)" | cut -c1-1200
