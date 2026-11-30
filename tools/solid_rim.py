# The solid coins' rim (26 Nov): a solid face is baked with work/col_NAME_clean.npy (no pits, cracks or grain inside
# the inner ring), and its rim then taken pixel for pixel from the coin's earlier bake, which shares its rim with the
# blank coin (coinb) and every other face, so the morph between faces sees one and the same rim. Inside the inner ring
# the new bake; across the flat band between the inner ring and the motif (grid px FROM..TO from the edge) a smooth blend.
#
# Run: python3 solid_rim.py OLD_DIR NEW_DIR OUT_DIR      (each a make_hero.py column bake: out/panel/NAME-b)
import json, os, shutil, sys
import numpy as np
from PIL import Image

old, new, out = sys.argv[1:4]
env = lambda k, d: float(os.environ.get(k, d))
os.makedirs(out, exist_ok=True)
rd = lambda d, f: np.asarray(Image.open(os.path.join(d, f)))
jo, jn = json.load(open(os.path.join(old, 'relief.json'))), json.load(open(os.path.join(new, 'relief.json')))
assert jo['box'] == jn['box'] and jo['width'] == jn['width'], 'the two bakes are not the same frame'
H = jo['height']; K = H / 1500.0                              # bake px per coin grid px (the panel is the grid, scaled)
X0 = int(env('PANEL_X0', 1413)) - jo['box'][0]                 # the panel's left edge in the cropped maps (work/col_NAME.json x0)
yy, xx = np.mgrid[0:H, 0:jo['box'][2] - jo['box'][0]].astype(np.float32)
c = (1500 - 1) / 2                                            # (make_coin_height: the rim about the grid's exact centre)
gx, gy = (xx - X0 + 0.5) / K - 0.5, (yy + 0.5) / K - 0.5
Dg = env('R_GRID', 715) - np.hypot(gx - c, gy - c)
t = np.clip((Dg - env('FROM', 55)) / (env('TO', 60) - env('FROM', 55)), 0, 1); w = (t * t * (3 - 2 * t))   # 0: old, 1: new

def mix(a, b, ww):
    ww = ww.reshape(ww.shape + (1,) * (a.ndim - 2))
    return a.astype(np.float32) * (1 - ww) + b.astype(np.float32) * ww

for f in ('normal.png', 'shape.png', 'fold.png', 'mask.png'):
    a, b = rd(old, f), rd(new, f)
    m = mix(a, b, w)
    if f in ('normal.png', 'shape.png') and a.ndim == 3:         # (directions: renormalised after the blend)
        v = m[..., :3] / 127.5 - 1; v /= np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-6); m[..., :3] = (v + 1) * 127.5
    Image.fromarray(np.clip(np.round(m), 0, 255 if a.dtype == np.uint8 else 65535).astype(a.dtype)).save(os.path.join(out, f))
pl = mix(rd(old, 'plaster.jpg'), rd(new, 'plaster.jpg'), w)
Image.fromarray(np.clip(np.round(pl), 0, 255).astype(np.uint8)).save(os.path.join(out, 'plaster.jpg'), quality=97)
# the height, in the frame's units, then one range for both
ho = jo['heightMin'] + rd(old, 'height.png').astype(np.float64) / 65535 * jo['heightScale']
hn = jn['heightMin'] + rd(new, 'height.png').astype(np.float64) / 65535 * jn['heightScale']
h = ho * (1 - w) + hn * w
hmin, hmax = float(min(h.min(), jo['heightMin'])), float(h.max())
Image.fromarray(np.round((h - hmin) / (hmax - hmin) * 65535).astype(np.uint16)).save(os.path.join(out, 'height.png'))
jr = dict(jn); jr['heightMin'] = hmin; jr['heightScale'] = hmax - hmin
json.dump(jr, open(os.path.join(out, 'relief.json'), 'w'), indent=2)
print('rim from', old, '| inside from', new, '| height %.6f + %.6f' % (hmin, hmax - hmin))
