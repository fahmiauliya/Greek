# After bake_mossplaque.sh: the moss plaque's stone kept exactly the bare plaque's off the moss, then packed for the page.
#   1. out/panel/mossplaque-b/{plaster.jpg, fold.png}: the bare plaque bake's (out/panel/plaque-b) outside a feathered
#      moss mask (the moss dilated 14 px, blurred 6), the new bake's inside (the raw ones kept in out/mossplaque/)
#   2. checks: normals, shape and height off the moss against the bare bake
#   3. pack_relief.py mossplaque (unchanged: SHADOW=0 Q=84 MAPQ=95 AUXQ=92, the plaque's ink), then its aux map again
#      with the moss out of the metal mask (B = mask x (1 - moss)): the page's shader shows the bake's own colour, the
#      green moss, there and the plaque's metal look everywhere else
# Run: .venv/bin/python -I finish_mossplaque.py
import json, os, shutil, subprocess, sys
import numpy as np, scipy.ndimage as ndi
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
O, B, D = 'out/panel/plaque-b/', 'out/panel/mossplaque-b/', 'out/mossplaque/'
mz = np.load('work/mossplaque_moss.npz'); cov = mz['cover'].astype(np.float32); h = mz['h'].astype(np.float32)
nom = mz['nometal'].astype(np.float32) if 'nometal' in mz else cov       # (moss, ferns and soil: all out of the metal)
m = ndi.gaussian_filter(ndi.binary_dilation((cov > 0.02) | (h > 0.02) | (nom > 0.02), iterations=14).astype(np.float32), 6)
for f in ('plaster.jpg', 'fold.png'):
    shutil.copyfile(B + f, D + f.replace('.', '-raw.'))
    a = np.asarray(Image.open(O + f)).astype(np.float32); b = np.asarray(Image.open(D + f.replace('.', '-raw.'))).astype(np.float32)
    w = m[..., None] if a.ndim == 3 else m
    c = Image.fromarray(np.clip(np.round(a + (b - a) * w), 0, 255).astype(np.uint8))
    c.save(B + f, quality=100, subsampling=0) if f.endswith('.jpg') else c.save(B + f)
off = m < 0.001
print('feather: %.1f%% of the panel' % (100 * (~off).mean()))
for f in ('normal.png', 'shape.png', 'height.png', 'fold.png', 'mask.png'):
    x = np.asarray(Image.open(O + f)).astype(np.float64); y = np.asarray(Image.open(B + f)).astype(np.float64)
    d = np.abs(x - y); d = d.max(2) if d.ndim == 3 else d
    print('  %-10s off the moss: mean %.4f p99.9 %.1f | on it: mean %.1f' % (f, d[off].mean(), np.percentile(d[off], 99.9), d[~off].mean()))
x = np.asarray(Image.open(O + 'plaster.jpg')).astype(np.float64); y = np.asarray(Image.open(B + 'plaster.jpg')).astype(np.float64)
print('  plaster.jpg off the moss: mean %.4f max %.0f' % (np.abs(x - y).max(2)[off].mean(), np.abs(x - y).max(2)[off].max()))
env = dict(os.environ, OUT='../public/about', SHADOW='0', Q='84', MAPQ='95', AUXQ='92', INK='out/plaque/plaque-ink.npy')
subprocess.run([sys.executable, '-I', 'pack_relief.py', 'mossplaque'], env=env, check=True, stdout=subprocess.DEVNULL)
wj = json.load(open('work/col_mossplaque.json')); PW, PH = wj['w'], wj['h']; OW = 2048; OH = OW * PH // PW
rd = lambda p: np.asarray(Image.open(p)).astype(np.float32)
M = rd(B + 'mask.png') / 255
aux = np.dstack([rd(B + 'height.png') / 65535 * 255, rd(B + 'fold.png'), M * 255 * (1 - np.clip(nom, 0, 1))]).round().clip(0, 255).astype(np.uint8)
Image.fromarray(aux, 'RGB').resize((OW, OH), Image.LANCZOS).save('../public/about/mossplaque-aux.webp', quality=92, method=6)
for f in sorted(os.listdir('../public/about')):
    if f.startswith('mossplaque'): print(' ', f, os.path.getsize('../public/about/' + f))
