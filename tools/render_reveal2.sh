#!/bin/zsh
# v7-reveal frames: real Blender height frames over time, each pixel rising with its object's front.
#   frame i at t = T_END * i / 47; frames 0..46 at the final zoom-margin size 4096x2176 (JPEG q82), so the grain matches v7,
#   frame 47 = v7's own plaster (4096x2176), so the last frame equals v7 exactly.
set -e
cd "${0:A:h}"
source v7_env.sh
B=/Applications/Blender.app/Contents/MacOS/Blender
N=48
mkdir -p out/reveal2
: > out/reveal2/times.txt
T0=$(date +%s)
.venv/bin/python -I make_hero_v7_height.py 3840 1920 > /dev/null
.venv/bin/python -I make_reveal_times2.py 4096 2176 >> out/reveal2/times.txt
CSC=$(python3 -c "print(3840/4096)")
for i in $(seq 0 $((N - 2))); do
  .venv/bin/python -I -c "
import numpy as np, json
T = np.load('work/reveal_T.npy'); m = json.load(open('work/reveal_meta.json'))
t = m['t_end'] * $i / ($N - 1)
u = np.clip((t - T) / m['ramp'], 0, 1)
np.save('work/rise_map.npy', (1 - (1 - u) ** 3).astype(np.float32))"
  S=$(date +%s)
  RISE_MAP=work/rise_map.npy CONTENT_SCALE=$CSC $B -b -P make_hero.py -- out/reveal2/tmp final_bleed > out/reveal2/log.txt 2>&1
  .venv/bin/python -I -c "from PIL import Image; Image.open('out/reveal2/tmp/plaster.jpg').save('out/reveal2/f%02d.jpg' % $i, quality=82)"
  echo "f$i $(( $(date +%s) - S )) s" >> out/reveal2/times.txt
done
cp out/v7/plaster.jpg out/reveal2/f$((N - 1)).jpg
rm -rf out/reveal2/tmp
echo "total $(( $(date +%s) - T0 )) s" >> out/reveal2/times.txt
echo DONE
