# Build the story wall's analytic part sprites (story_parts.py) into work/story/sprites/NAME.npz (h, m as float16,
# origin = the sprite's top-left in the part's frame) and a clay contact sheet.
# Run: .venv/bin/python -I mural3d/story_sprites.py [names...]
import os, sys, time, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE]
import numpy as np
from PIL import Image
import story_parts as SP
from shade import clay
OUT = os.path.join(os.path.dirname(HERE), 'work', 'story', 'sprites'); os.makedirs(OUT, exist_ok=True)
names = sys.argv[1:] or list(SP.ANALYTIC)
for n in names:
    t0 = time.time(); f = SP.ANALYTIC[n](); h, m = f.sprite()
    np.savez(os.path.join(OUT, n + '.npz'), h=h.astype(np.float16), m=m.astype(np.float16), origin=np.array([f.x0, f.y0]))
    clay(h, os.path.join(OUT, n + '_clay.png'))
    print(n, h.shape, 'zmax %.0f' % h.max(), '%.1fs' % (time.time() - t0), flush=True)
json.dump({k: v for k, v in SP.HEAD_SLOTS.items()}, open(os.path.join(OUT, 'head_slots.json'), 'w'))
