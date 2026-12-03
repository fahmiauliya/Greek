#!/bin/zsh
# The About page's maps packed from their finished bakes (out/panel/*; nothing is carved or baked here), at the sizes the
# page shows them (Dec 2, speed): the plaque is at most 1272 device px wide (DPR 2); the coins stay as they were. Each line's settings were
# checked against the shipped files: at the old sizes (plaque and moss 2048, coins 1536) they give them byte for byte.
#   ./pack_about_maps.sh [OUT_DIR]          all of it (default ../public/about; try a folder in ../tmp first)
#   ./pack_about_maps.sh OUT_DIR plaque     one part: plaque | moss | coins | phone
# SHADOW=0 everywhere (the page draws its own shadows; with one the coins get a sliver at their side edges), but coinb3,
# which shipped with the default 0.33. Its bake is coinb3q (bake_coin_patch.sh), the moss's is finish_mossplaque.py's.
# Not packed: plaquen-aux (the page never loads it), mossplaque-aux, -ink and .json (only ?moss=baked: left at 2048).
# (bake_coin_patch.sh, bake_coin_solid.sh, finish_mossplaque.py and make_mossplaque_grow.py still write the old sizes
# into ../public/about: run this after them)
set -e
cd "${0:A:h}"
OUT_ABS=${${1:-../public/about}:A}; PART=${2:-all}; PY=(.venv/bin/python -I)
T=$(mktemp -d); trap 'rm -rf $T' EXIT; mkdir -p $OUT_ABS/phone
COINS=(coin coinm coinb coinc2 coina1 coinb3 coinc1 coinc3 coine2 coina2 coind3 coina3 coine3)
FILES=(.webp -normal.webp -shape.webp -aux.webp .json)
coin() { local n=$1 w=$2 d=$3 v=$1 sh=0; [ $n = coinb3 ] && v=coinb3q && sh=0.33
  mkdir -p $T/c $d; SHADOW=$sh OUT=$T/c OUT_W=$w Q=84 MAPQ=95 AUXQ=92 $PY pack_relief.py $v > /dev/null
  for m in $FILES; do mv $T/c/$v$m $d/$n$m; done }

if [[ $PART = (all|plaque) ]]; then
  SHADOW=0 Q=84 MAPQ=95 AUXQ=92 INK=out/plaque/plaque-ink.npy OUT=$OUT_ABS OUT_W=1400 $PY pack_relief.py plaque > /dev/null
  mkdir -p $T/n; SHADOW=0 Q=84 MAPQ=95 AUXQ=92 OUT=$T/n OUT_W=1400 $PY pack_relief.py plaquen > /dev/null
  for m in .webp -normal.webp -shape.webp .json; do cp $T/n/plaquen$m $OUT_ABS/plaquen$m; done
fi
if [[ $PART = (all|moss) ]]; then
  mkdir -p $T/m; SHADOW=0 Q=84 MAPQ=95 AUXQ=92 INK=out/plaque/plaque-ink.npy OUT=$T/m OUT_W=1400 $PY pack_relief.py mossplaque > /dev/null
  for m in .webp -normal.webp -shape.webp; do cp $T/m/mossplaque$m $OUT_ABS/mossplaque$m; done
  # the growth map: make_mossplaque_grow.py at 1400/2048 (its times nearest, never blended), its output path OUT's
  sed "s#'../public/about/mossplaque-grow.webp'#'$OUT_ABS/mossplaque-grow.webp'#; s#^HERE = .*#import os; os.chdir('$PWD')#" make_mossplaque_grow.py > $T/grow.py
  SCALE=0.68359375 $PY $T/grow.py
fi
# (the coins stay 1536: they load after the page appears, so their size costs no score (About desktop 84 with either, Dec 2), and at 896 they were softer up close)
if [[ $PART = (all|coins) ]]; then for n in $COINS; do coin $n 1536 $OUT_ABS; done; fi
# the phones' set: the taller plaque (1152, the packer's own qualities), the coins at 768 from the 1536 pack
if [[ $PART = (all|phone) ]]; then
  OUT=$OUT_ABS/phone OUT_W=1152 $PY pack_relief.py plaquep > /dev/null
  for n in $COINS; do coin $n 1536 $T/c1536; $PY pack_coin_phone.py $n $T/c1536 $OUT_ABS/phone > /dev/null; done
fi
ls -l $OUT_ABS | awk '{print $5, $9}'
