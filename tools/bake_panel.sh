#!/bin/zsh
# The showcase wall's panel bake (make_hero.py column mode, the room columns' stone and light), twice: with the
# carving (RISE=1) and without it (RISE=0, for its soft darkening on the wall). Run: ./bake_panel.sh NAME
N=$1
for R in 1 0; do (source ./v7_env.sh; COLUMN=$N RISE=$R COL_FRAME_W=$(python3 -c "import json;print(json.load(open('work/col_$N.json'))['frame_w'])") COL_H=3072 \
  COL_GRID_W=2949 COL_GRID_H=1536 WHITE=0.7 ALBEDO=0.0131 FILL=0.2 KEY=2.15 SUN_Z=1.0 ROOM_FALLOFF=0.10 \
  ROOM_GRAIN=8.5 ROOM_FINE=1.5 ROOM_MID=0.65 ROOM_BROAD=2.9 CRACK_DIRT=0.5 COL_LIFT=1.9 \
  N_WALL_CRACKS=6 WALL_CRACK_X=0.33 N_OBJ_CRACKS=14 SAVE_CRACKS=1 \
  /Applications/Blender.app/Contents/MacOS/Blender -b -P make_hero.py -- out/panel/$N-$([ $R = 1 ] && echo b || echo flat) column); done
