# A patched coin's bake (patch_coin.py) laid into the coin's ORIGINAL bake: the new bake only where the height was
# patched (OUT_DIR/NAMEp-patch.npy, 0..1 on the 1500 grid, feathered), the original bake pixel for pixel everywhere
# else (its rim, field, grain and every untouched part of the motif, so the morph and the rest of the coin are as
# they were). As solid_rim.py, with the patch map in place of the ring.
#
# Run: python3 patch_merge.py OLD_DIR NEW_DIR PATCH.npy OUT_DIR    (bakes: out/panel/NAME-b, out/panel/NAMEp-b)
import json, os, sys
import numpy as np, scipy.ndimage as ndi
from PIL import Image

old, new, patch, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
rd = lambda d, f: np.asarray(Image.open(os.path.join(d, f)))
jo, jn = json.load(open(os.path.join(old, 'relief.json'))), json.load(open(os.path.join(new, 'relief.json')))
assert jo['box'] == jn['box'] and jo['width'] == jn['width'], 'the two bakes are not the same frame'
H = jo['height']; K = H / 1500.0
X0 = int(os.environ.get('PANEL_X0', 1413)) - jo['box'][0]
P = np.load(patch).astype(np.float32)
Wd = jo['box'][2] - jo['box'][0]
yy, xx = np.mgrid[0:H, 0:Wd].astype(np.float32)
gx, gy = (xx - X0 + 0.5) / K - 0.5, (yy + 0.5) / K - 0.5
w = ndi.map_coordinates(P, [gy, gx], order=1, mode='constant', cval=0.0).astype(np.float32)

def mix(a, b, ww):
    ww = ww.reshape(ww.shape + (1,) * (a.ndim - 2))
    return a.astype(np.float32) * (1 - ww) + b.astype(np.float32) * ww

for f in ('normal.png', 'shape.png', 'fold.png', 'mask.png'):
    a, b = rd(old, f), rd(new, f)
    m = mix(a, b, w)
    if f in ('normal.png', 'shape.png') and a.ndim == 3:
        v = m[..., :3] / 127.5 - 1; v /= np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-6); m[..., :3] = (v + 1) * 127.5
    m = np.where((w == 0).reshape(w.shape + (1,) * (a.ndim - 2)), a, np.clip(np.round(m), 0, 255 if a.dtype == np.uint8 else 65535))
    Image.fromarray(m.astype(a.dtype)).save(os.path.join(out, f))
pa, pb = rd(old, 'plaster.jpg'), rd(new, 'plaster.jpg')
pl = np.where((w == 0)[..., None], pa, np.clip(np.round(mix(pa, pb, w)), 0, 255)).astype(np.uint8)
Image.fromarray(pl).save(os.path.join(out, 'plaster.jpg'), quality=97)
ho = jo['heightMin'] + rd(old, 'height.png').astype(np.float64) / 65535 * jo['heightScale']
hn = jn['heightMin'] + rd(new, 'height.png').astype(np.float64) / 65535 * jn['heightScale']
h = ho * (1 - w) + hn * w
hmin, hmax = float(min(h.min(), jo['heightMin'])), float(max(h.max(), jo['heightMin'] + jo['heightScale']))
Image.fromarray(np.round((h - hmin) / (hmax - hmin) * 65535).astype(np.uint16)).save(os.path.join(out, 'height.png'))
jr = dict(jo); jr['heightMin'] = hmin; jr['heightScale'] = hmax - hmin
json.dump(jr, open(os.path.join(out, 'relief.json'), 'w'), indent=2)
print('patched %.2f%% of the bake | height %.6f + %.6f (old %.6f + %.6f)' % (100 * (w > 0).mean(), hmin, hmax - hmin, jo['heightMin'], jo['heightScale']))
