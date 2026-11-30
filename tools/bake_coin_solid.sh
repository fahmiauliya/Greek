#!/bin/zsh
# A coin face with the solid recipe (26 Nov), start to finish: ./bake_coin_solid.sh NAME SRC
#   e.g. ./bake_coin_solid.sh coinc2 ref/about/coin-c2.png
# 1. make_coin_height.py SOLID=1 (coin_solid.py's traced forms and grooves; out/NAME/NAME-depth.npy as the faint swell)
#    -> out/NAMEs/NAMEs-{height,mask,clean}.npy
# 2. prep_panel_bake.py at 3072 (RELIEF_K 0.8, as every coin) -> work/col_NAMEs_*.npy, its clean map with them
# 3. make_hero.py column bake (the coins' 3072 settings) -> out/panel/NAMEs-b: no pits, cracks or grain inside the ring
# 4. solid_rim.py: the rim pixel for pixel from the face's earlier bake out/panel/NAME-b (the rim every face and the
#    blank coinb share) -> out/panel/NAMEx-b
# 5. pack_relief.py 1536 (colour q84, maps q95, aux q92) -> ../public/about/NAME*; pack_coin_phone.py -> ../public/about/phone/NAME*
# The old recipe stays as it was (make_coin_height.py without SOLID, bake_coin.sh); its bakes are left in place.
set -e
N=$1; SRC=$2; cd "${0:A:h}"
mkdir -p out/${N}s; cp out/$N/$N-depth.npy out/${N}s/$N-depth.npy
SOLID=1 NAME=$N SRC=$SRC .venv/bin/python -I make_coin_height.py out/${N}s
for f in height mask clean; do mv out/${N}s/$N-$f.npy out/${N}s/${N}s-$f.npy; done
PANEL_H=3072 PANEL_ASPECT=1 RELIEF_K=0.8 .venv/bin/python -I prep_panel_bake.py ${N}s out/${N}s
(source ./v7_env.sh; COLUMN=${N}s RISE=1 COL_FRAME_W=$(python3 -c "import json;print(json.load(open('work/col_${N}s.json'))['frame_w'])") COL_H=3072 \
  COL_GRID_W=2949 COL_GRID_H=1536 WHITE=0.7 ALBEDO=0.0131 FILL=0.2 KEY=2.15 SUN_Z=1.0 ROOM_FALLOFF=0.10 \
  ROOM_GRAIN=8.5 ROOM_FINE=1.5 ROOM_MID=0.65 ROOM_BROAD=2.9 CRACK_DIRT=0.5 COL_LIFT=7 STONE_PORES=0.4 STONE_EROSION=0.5 \
  N_WALL_CRACKS=0 WALL_CRACK_X=0.33 N_OBJ_CRACKS=3 SAVE_CRACKS=1 \
  /Applications/Blender.app/Contents/MacOS/Blender -b -P make_hero.py -- "$PWD/out/panel/${N}s-b" column > out/coin/bake-${N}s.log 2>&1)
.venv/bin/python -I solid_rim.py out/panel/$N-b out/panel/${N}s-b out/panel/${N}x-b
cp work/col_$N.json work/col_${N}x.json
T=$(mktemp -d); OUT=$T OUT_W=1536 Q=84 MAPQ=95 AUXQ=92 .venv/bin/python -I pack_relief.py ${N}x > /dev/null
for m in .webp -normal.webp -shape.webp -aux.webp .json; do cp $T/${N}x$m ../public/about/$N$m; done; rm -rf $T
.venv/bin/python -I pack_coin_phone.py $N
ls -l ../public/about/$N.* ../public/about/$N-*
