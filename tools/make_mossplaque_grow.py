# The moss plaque's growth map for the hover (relief-mesh.js, the baked moss mode), lossless, on the packed maps' grid
# (or SCALE of it), from make_mossplaque.py's out/mossplaque/mossplaque-{T,ftime,nometal}.npy:
#   R  the moss's growth time T (the deepest crevices first): 0..254 = T 0..END (1.34, the hover's full growth); 255 never
#   G  the ferns' time, from their foot to their tip, after the moss under them: same scale; 255 no fern
#   B  where the baked set is not the plaque's metal (moss, ferns, their soil): 0..255
# Run: .venv/bin/python -I make_mossplaque_grow.py   (SCALE=0.5 for half size)
import os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
D = 'out/mossplaque/mossplaque-'; END = 1.34
T, FT, NM = (np.load(D + n + '.npy').astype(np.float32) for n in ('T', 'ftime', 'nometal'))
enc = lambda t: np.where(t < END, np.clip(np.round(t / END * 254), 0, 254), 255).astype(np.uint8)
img = np.dstack([enc(T), enc(FT), np.clip(np.round(NM * 255), 0, 255).astype(np.uint8)])
s = float(os.environ.get('SCALE', 1)); im = Image.fromarray(img, 'RGB')
if s != 1:   # (nearest for the times: no blend of 'never' into a time)
    im = Image.fromarray(np.dstack([np.asarray(im.resize((int(im.width * s), int(im.height * s)), Image.NEAREST))[..., :2],
                                    np.asarray(Image.fromarray(img[..., 2]).resize((int(im.width * s), int(im.height * s)), Image.BILINEAR))]), 'RGB')
out = '../public/about/mossplaque-grow.webp'
im.save(out, lossless=True, method=6, quality=100)
print(out, im.size, os.path.getsize(out), 'bytes; moss px %.1f%%, fern px %.2f%%' % (100 * (img[..., 0] < 255).mean(), 100 * (img[..., 1] < 255).mean()))
