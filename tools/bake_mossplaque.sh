#!/bin/zsh
# The About page's plaque bake (make_hero.py column mode, the room panels' dark stone and light), twice: with the
# carving (RISE=1) and without it (RISE=0, for its soft shadow on the wall), at preview size (PANEL_H 2048).
# Run (after make_plaque_height.py and prep_panel_bake.py plaque): ./bake_plaque.sh
# (fork, Nov 26: the moss plaque: make_mossplaque.py, then ./bake_mossplaque.sh: make_hero_moss.py, set 'mossplaque')
N=${N:-mossplaque}
for R in ${=PASSES:-1 0}; do (source ./v7_env.sh; COLUMN=$N RISE=$R COL_FRAME_W=$(python3 -c "import json;print(json.load(open('work/col_$N.json'))['frame_w'])") COL_H=${COLH:-2048} \
  COL_GRID_W=${GRIDW:-1966} COL_GRID_H=${GRIDH:-1024} WHITE=0.7 ALBEDO=0.0131 FILL=0.2 KEY=2.15 SUN_Z=1.0 ROOM_FALLOFF=0.10 \
  ROOM_GRAIN=8.5 ROOM_FINE=1.5 ROOM_MID=${MID:-0.65} ROOM_BROAD=${BROAD:-2.9} CRACK_DIRT=0.5 COL_LIFT=${LIFT:-3.4} STONE_PORES=${PORES:-0.4} STONE_EROSION=${EROSION:-0.5} \
  PITS=${PITS:-1} N_WALL_CRACKS=0 WALL_CRACK_X=0.33 N_OBJ_CRACKS=${OBJ_CRACKS:-3} SAVE_CRACKS=1 \
  /Applications/Blender.app/Contents/MacOS/Blender -b -P make_hero_moss.py -- out/panel/$N-$([ $R = 1 ] && echo b || echo flat) column); done
