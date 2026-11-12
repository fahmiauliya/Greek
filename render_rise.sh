#!/bin/zsh
# v5-rise intro frames: the v5 relief scaled by f = i/23, same light, same seeds.
#   i = 0..19 (f < 0.85) at 2560x1280 (preview), i = 20..22 at 3840x1920 (final); i = 23 is v5's own plaster.
# Writes out/rise/fNN.jpg (2560 frames re-encoded as JPEG q85) and logs times to out/rise/times.txt.
set -e
cd "${0:A:h}"
B=/Applications/Blender.app/Contents/MacOS/Blender
mkdir -p out/rise
: > out/rise/times.txt
T0=$(date +%s)
.venv/bin/python -I make_hero_v5_height.py 2560 1280 > /dev/null
for i in $(seq 0 19); do
  f=$(python3 -c "print($i/23)")
  S=$(date +%s)
  RISE=$f $B -b -P make_hero.py -- out/rise/tmp preview > out/rise/log.txt 2>&1
  .venv/bin/python -I -c "from PIL import Image; Image.open('out/rise/tmp/plaster.jpg').save('out/rise/f%02d.jpg' % $i, quality=85)"
  echo "f$i $f 2560 $(( $(date +%s) - S )) s" >> out/rise/times.txt
done
.venv/bin/python -I make_hero_v5_height.py 3840 1920 > /dev/null
for i in 20 21 22; do
  f=$(python3 -c "print($i/23)")
  S=$(date +%s)
  RISE=$f $B -b -P make_hero.py -- out/rise/tmp final > out/rise/log.txt 2>&1
  cp out/rise/tmp/plaster.jpg out/rise/f$i.jpg
  echo "f$i $f 3840 $(( $(date +%s) - S )) s" >> out/rise/times.txt
done
cp out/v5/plaster.jpg out/rise/f23.jpg
rm -rf out/rise/tmp
echo "total $(( $(date +%s) - T0 )) s" >> out/rise/times.txt
echo DONE
