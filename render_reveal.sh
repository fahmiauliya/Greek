#!/bin/zsh
# v7-reveal frames: real Blender height frames over time, each pixel rising with its object's front.
#   frame i at t = T_END * i / 47; frames 0..46 at the zoom-margin preview size 2730x1450 (JPEG q85),
#   frame 47 = v7's own plaster (4096x2176), so the last frame equals v7 exactly.
set -e
cd "${0:A:h}"
source v7_env.sh
B=/Applications/Blender.app/Contents/MacOS/Blender
N=48
mkdir -p out/reveal
: > out/reveal/times.txt
T0=$(date +%s)
.venv/bin/python -I make_hero_v7_height.py 2560 1280 > /dev/null
.venv/bin/python -I make_reveal_times.py 2730 1450 >> out/reveal/times.txt
CSC=$(python3 -c "print(2560/2730)")
for i in $(seq 0 $((N - 2))); do
  .venv/bin/python -I -c "
import numpy as np, json
T = np.load('work/reveal_T.npy'); m = json.load(open('work/reveal_meta.json'))
t = m['t_end'] * $i / ($N - 1)
u = np.clip((t - T) / m['ramp'], 0, 1)
np.save('work/rise_map.npy', (1 - (1 - u) ** 3).astype(np.float32))"
  S=$(date +%s)
  RISE_MAP=work/rise_map.npy CONTENT_SCALE=$CSC $B -b -P make_hero.py -- out/reveal/tmp preview_bleed > out/reveal/log.txt 2>&1
  .venv/bin/python -I -c "from PIL import Image; Image.open('out/reveal/tmp/plaster.jpg').save('out/reveal/f%02d.jpg' % $i, quality=85)"
  echo "f$i $(( $(date +%s) - S )) s" >> out/reveal/times.txt
done
cp out/v7/plaster.jpg out/reveal/f$((N - 1)).jpg
rm -rf out/reveal/tmp
echo "total $(( $(date +%s) - T0 )) s" >> out/reveal/times.txt
echo DONE
