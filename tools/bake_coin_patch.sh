#!/bin/zsh
# A coin's ORIGINAL face with only its marked spots mended (fahmi 26 Nov), start to finish: ./bake_coin_patch.sh NAME SRC
#   e.g. ./bake_coin_patch.sh coinb3 ref/about/coin-b3.png
# 1. patch_coin.py (patch_spots.py's spots on out/NAME/NAME-height.npy) -> out/NAMEp/NAMEp-{height,mask,patch}.npy
# 2. prep_panel_bake.py at 3072 (RELIEF_K 0.8, as every coin), no clean map: the original recipe's pits, cracks and grain
# 3. make_hero.py column bake with the coins' 3072 settings -> out/panel/NAMEp-b
# 4. patch_merge.py: the new bake only on the patch, the original bake out/panel/NAME-b everywhere else -> out/panel/NAMEq-b
# 5. pack_relief.py 1536 (colour q84, maps q95, aux q92) -> ../public/about/NAME*; pack_coin_phone.py -> ../public/about/phone/NAME*
set -e
N=$1; SRC=$2; cd "${0:A:h}"
.venv/bin/python -I patch_coin.py $N $SRC out/${N}p
rm -f work/col_${N}p_clean.npy
PANEL_H=3072 PANEL_ASPECT=1 RELIEF_K=0.8 .venv/bin/python -I prep_panel_bake.py ${N}p out/${N}p
(source ./v7_env.sh; COLUMN=${N}p RISE=1 COL_FRAME_W=$(python3 -c "import json;print(json.load(open('work/col_${N}p.json'))['frame_w'])") COL_H=3072 \
  COL_GRID_W=2949 COL_GRID_H=1536 WHITE=0.7 ALBEDO=0.0131 FILL=0.2 KEY=2.15 SUN_Z=1.0 ROOM_FALLOFF=0.10 \
  ROOM_GRAIN=8.5 ROOM_FINE=1.5 ROOM_MID=0.65 ROOM_BROAD=2.9 CRACK_DIRT=0.5 COL_LIFT=7 STONE_PORES=0.4 STONE_EROSION=0.5 \
  N_WALL_CRACKS=0 WALL_CRACK_X=0.33 N_OBJ_CRACKS=3 SAVE_CRACKS=1 \
  /Applications/Blender.app/Contents/MacOS/Blender -b -P make_hero.py -- "$PWD/out/panel/${N}p-b" column > out/coin/bake-${N}p.log 2>&1)
.venv/bin/python -I patch_merge.py out/panel/$N-b out/panel/${N}p-b out/${N}p/${N}p-patch.npy out/panel/${N}q-b
cp work/col_$N.json work/col_${N}q.json
T=$(mktemp -d); OUT=$T OUT_W=1536 Q=84 MAPQ=95 AUXQ=92 .venv/bin/python -I pack_relief.py ${N}q > /dev/null
for m in .webp -normal.webp -shape.webp -aux.webp .json; do cp $T/${N}q$m ../public/about/$N$m; done; rm -rf $T
.venv/bin/python -I pack_coin_phone.py $N
ls -l ../public/about/$N.* ../public/about/$N-*
