# The About page's carved objects (the plaque, the coin) as web files, from their two bakes (make_hero.py column mode
# with and without the carving: bake_plaque.sh / bake_coin.sh), cropped to the object (work/col_NAME.json), OUT_W wide:
#   NAME.webp         colour + alpha: the object, and on the wall round it only its soft shadow (SHADOW)
#   NAME-normal.webp  surface direction (x right, y up, z out)
#   NAME-shape.webp   the polished surface the metal shows
#   NAME-aux.webp     R = height (8-bit), G = fold, B = mask
#   NAME.json         sizes, the height range and the object's mask (MASK_W wide, packed bits) for the hover's hit test
# pack_panel.py's colour and maps, without its fracture map. Run: python3 pack_relief.py NAME
import base64, json, os, sys
import numpy as np
from PIL import Image

name = sys.argv[1]
env = lambda k, d: float(os.environ.get(k, d))
B, Fd = f'out/panel/{name}-b', f'out/panel/{name}-flat'
OUT = os.environ.get('OUT', '../public/about'); os.makedirs(OUT, exist_ok=True)
wj = json.load(open(f'work/col_{name}.json')); rj = json.load(open(f'{B}/relief.json'))
bx0 = wj['x0'] - rj['box'][0]; PW, PH = wj['w'], wj['h']
OW = int(env('OUT_W', 2048)); OH = OW * PH // PW
rd = lambda p: np.asarray(Image.open(p)).astype(np.float32)
def crop(a):
    out = np.zeros((PH, PW) + a.shape[2:], np.float32)
    s0, s1 = max(0, bx0), min(a.shape[1], bx0 + PW)
    out[:, s0 - bx0:s1 - bx0] = a[:, s0:s1]; return out
def blur(a, r):
    r = max(1, int(round(r)))
    for _ in range(3):
        for ax in (0, 1):
            pad = [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)]
            c = np.cumsum(np.pad(a, pad, mode='edge'), axis=ax, dtype=np.float64)
            a = ((c[2 * r + 1:] - c[:-2 * r - 1]) if ax == 0 else (c[:, 2 * r + 1:] - c[:, :-2 * r - 1])) / (2 * r + 1)
    return a.astype(np.float32)

A = crop(rd(f'{B}/plaster.jpg')); Bf = crop(rd(f'{Fd}/plaster.jpg')) if os.path.exists(f'{Fd}/plaster.jpg') else A
M = crop(rd(f'{B}/mask.png') / 255)
o = np.clip(blur((blur(M, 1) > 0.2).astype(np.float32), 1.5), 0, 1)                      # the object, soft edge
near = blur((blur(M, 40) > 0.02).astype(np.float32), 20)
s = np.clip(1 - blur(A.mean(2), 3) / np.maximum(blur(Bf.mean(2), 3), 1), 0, 1) * near   # its shadow on the wall
s = np.clip((s - 0.02) / 0.98, 0, 1) * env('SHADOW', 0.33)
al = o + (1 - o) * s
C = np.where(al[..., None] > 1e-4, A * o[..., None] / np.maximum(al, 1e-4)[..., None], 0)
rs = lambda a, m=Image.LANCZOS: a.resize((OW, OH), m)
q = lambda k, d: int(env(k, d))
rs(Image.fromarray(np.dstack([np.clip(C, 0, 255), np.clip(al * 255, 0, 255)]).round().astype(np.uint8), 'RGBA')).save(
    f'{OUT}/{name}.webp', quality=q('Q', 84), method=6, alpha_quality=90)
for m in ('normal', 'shape'):
    rs(Image.fromarray(crop(rd(f'{B}/{m}.png')).round().clip(0, 255).astype(np.uint8), 'RGB')).save(f'{OUT}/{name}-{m}.webp', quality=q('MAPQ', 72), method=6)
h16 = crop(rd(f'{B}/height.png') / 65535)
aux = np.dstack([h16 * 255, crop(rd(f'{B}/fold.png')), M * 255]).round().clip(0, 255).astype(np.uint8)
rs(Image.fromarray(aux, 'RGB')).save(f'{OUT}/{name}-aux.webp', quality=q('AUXQ', 82), method=6)
ip = os.environ.get('INK')                                 # (the plaque: its inscription's fill, on the height grid)
if ip:
    ik = np.load(ip).astype(np.float32)
    Image.fromarray((np.clip(ik, 0, 1) * 255).astype(np.uint8)).resize((OW, OH), Image.LANCZOS).save(f'{OUT}/{name}-ink.webp', quality=q('MAPQ', 80), method=6)
MW = int(env('MASK_W', 160)); MH = MW * PH // PW
mk = np.asarray(Image.fromarray((M * 255).astype(np.uint8)).resize((MW, MH), Image.BILINEAR)) > 127
json.dump({'width': OW, 'height': OH, 'heightMin': rj['heightMin'], 'heightScale': rj['heightScale'],
           'frameW': wj['frame_w'], 'panelW': PW, 'maskW': MW, 'maskH': MH,
           'mask': base64.b64encode(np.packbits(mk.ravel())).decode()}, open(f'{OUT}/{name}.json', 'w'))
for f in sorted(os.listdir(OUT)):
    if f.startswith(name): print(f, os.path.getsize(f'{OUT}/{f}'))
