#!/bin/zsh
# The contact section's mural bake: make_hero.py column mode over the whole (wrapped) frame, the room columns' dark
# stone and light, the stone's features scaled to the wall's size on screen. Run after prep_mural_bake.py.
FW=$(python3 -c "import json;print(json.load(open('work/col_mural.json'))['frame_w'])")
(source ./v7_env.sh; COLUMN=mural COL_FULL=1 RISE=1 COL_FRAME_W=$FW COL_H=$FW COL_GRID_W=$((FW/${GRID_DIV:-2})) COL_GRID_H=$((FW/${GRID_DIV:-2})) \
  WHITE=0.7 ALBEDO=0.0131 FILL=0.2 KEY=2.15 SUN_Z=1.0 ROOM_GRAIN=8.5 ROOM_FINE=1.5 ROOM_MID=0.65 ROOM_BROAD=2.9 \
  CRACK_DIRT=0.5 COL_LIFT=1.9 PITS=${PITS:-0.3} STONE_SIZE=${STONE_SIZE:-0.45} N_WALL_CRACKS=24 WALL_CRACK_X=0.85 N_OBJ_CRACKS=${N_OBJ_CRACKS:-14} SAVE_CRACKS=1 \
  /Applications/Blender.app/Contents/MacOS/Blender -b -P make_hero.py -- out/mural/bake column)
