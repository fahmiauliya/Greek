# The showcase wall's web files from a panel's two bakes (bake_panel.sh: make_hero.py column mode with and without the
# carving), cropped to the panel (work/col_NAME.json) and sized OUT_W x 3 OUT_W:
#   NAME.webp           colour + alpha: the carving, and on the wall round it only the soft darkening it makes there
#                       (the wall's own grain is the room's, behind it), as the room columns' col-NAME.webp
#   NAME-normal.webp    surface direction (x right, y up, z out)
#   NAME-shape.webp     the polished surface the metal shows
#   NAME-aux.webp       R = height (8-bit), G = fold, B = mask
#   NAME-fracture.webp  where the panel splits on hover (lossless WebP, exact; read with nearest sampling):
#                       R = the crack lines (piece edges, the stone's own cracks and a few long fractures), 1 on a line
#                       G, B = the piece's two random numbers (its drift direction and tilt), constant over a piece
#                       A = the distance to the nearest line, 0 .. FR_DMAX px (for the light's glow)
#   NAME.json           sizes and the height range
# Pieces: Voronoi cells (angular, straight-edged), PIECE px across on average, their seeds pushed off the stone's
# cracks so the cracks become piece edges where they run; then a few long fracture lines through the panel.
# Run: python3 pack_panel.py NAME   (reads out/panel/NAME-b, out/panel/NAME-flat, work/col_NAME.json; writes ../public/showcase-wall)
import json, math, os, sys
import numpy as np
from PIL import Image

name = sys.argv[1]
env = lambda k, d: float(os.environ.get(k, d))
B, Fd = f'out/panel/{name}-b', f'out/panel/{name}-flat'
OUT = os.environ.get('OUT', '../public/showcase-wall'); os.makedirs(OUT, exist_ok=True)
wj = json.load(open(f'work/col_{name}.json')); rj = json.load(open(f'{B}/relief.json'))
bx0 = wj['x0'] - rj['box'][0]; PW, PH = wj['w'], wj['h']
OW = int(env('OUT_W', 1024)); OH = OW * PH // PW
rd = lambda p: np.asarray(Image.open(p)).astype(np.float32)
def crop(a):                                              # the panel's columns out of the bake's box, padded if short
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

A, Bf = crop(rd(f'{B}/plaster.jpg')), crop(rd(f'{Fd}/plaster.jpg'))
M = crop(rd(f'{B}/mask.png') / 255)
o = np.clip(blur((blur(M, 1) > 0.2).astype(np.float32), 1.5), 0, 1)                      # the carving, soft edge
near = blur((blur(M, 40) > 0.02).astype(np.float32), 20)
s = np.clip(1 - blur(A.mean(2), 3) / np.maximum(blur(Bf.mean(2), 3), 1), 0, 1) * near   # its darkening on the wall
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

# ---------------------------------------------------------------- the fracture map (at FR_W x 3 FR_W, the maps' size; read with nearest sampling)
rng = np.random.default_rng(int(env('FR_SEED', 3)))
crk = np.load(f'{B}/cracks.npy')[:, wj['x0']:wj['x0'] + PW].astype(np.float32) if os.path.exists(f'{B}/cracks.npy') else np.zeros((PH, PW), np.float32)
FW_, FH_ = int(env('FR_W', OW)), int(env('FR_W', OW)) * OH // OW
crk = np.asarray(Image.fromarray(crk).resize((FW_, FH_), Image.BILINEAR))
crack_line = np.clip(-crk / max(float(-crk.min()), 1e-9) * 3, 0, 1)                    # the stone's own cracks, 0..1
PIECE = env('PIECE', 120) * FW_ / 1024                                                   # mean piece size, px
n = int(FW_ * FH_ / PIECE ** 2)
seeds = np.c_[rng.uniform(0, FW_, n * 3), rng.uniform(0, FH_, n * 3)]
cl = crack_line[seeds[:, 1].astype(int).clip(0, FH_ - 1), seeds[:, 0].astype(int).clip(0, FW_ - 1)]
seeds = seeds[cl < 0.2][:n]                                                             # (none right on a crack)
yy, xx = np.mgrid[0:FH_, 0:FW_].astype(np.float32)
# nearest and second-nearest seed per px (in tiles, so it stays light): the cell id, and the distance to its edge
d1 = np.full((FH_, FW_), 1e9, np.float32); d2 = np.full((FH_, FW_), 1e9, np.float32); idn = np.zeros((FH_, FW_), np.int32)
T = int(PIECE * 4)
for ty in range(0, FH_, T):
    for tx in range(0, FW_, T):
        sl = (slice(ty, ty + T), slice(tx, tx + T))
        k = np.nonzero((np.abs(seeds[:, 0] - (tx + T / 2)) < T * 1.6) & (np.abs(seeds[:, 1] - (ty + T / 2)) < T * 1.6))[0]
        X, Y = xx[sl], yy[sl]; b1 = np.full(X.shape, 1e9, np.float32); b2 = b1.copy(); bi = np.zeros(X.shape, np.int32)
        for i in k:
            d = np.hypot(X - seeds[i, 0], Y - seeds[i, 1])
            m1 = d < b1; b2 = np.where(m1, b1, np.minimum(b2, d)); bi = np.where(m1, i, bi); b1 = np.minimum(b1, d)
        d1[sl], d2[sl], idn[sl] = b1, b2, bi
edge_d = (d2 - d1) / 2                                                                  # px to the cell's edge (straight edges)
# a few long fracture lines: jagged polylines across the panel, splitting the cells they cross
long_ = np.zeros((FH_, FW_), np.float32); side = np.zeros((FH_, FW_), np.int32)
for f in range(int(env('FR_LONG', 5))):
    p = np.array([rng.uniform(0, FW_), rng.uniform(0, FH_)]); a = rng.uniform(0, 2 * math.pi); pts = [p.copy()]
    while 0 <= p[0] < FW_ and 0 <= p[1] < FH_ and len(pts) < 200:
        a += rng.normal(0, 0.35); p = p + 7 * np.array([math.cos(a), math.sin(a)]); pts.append(p.copy())
    for i in range(len(pts) - 1):
        (ax, ay), (bx, by) = pts[i], pts[i + 1]
        x0_, x1_ = int(max(0, min(ax, bx) - 6)), int(min(FW_, max(ax, bx) + 7)); y0_, y1_ = int(max(0, min(ay, by) - 6)), int(min(FH_, max(ay, by) + 7))
        if x1_ <= x0_ or y1_ <= y0_: continue
        X, Y = xx[y0_:y1_, x0_:x1_], yy[y0_:y1_, x0_:x1_]; ex, ey = bx - ax, by - ay
        t = np.clip(((X - ax) * ex + (Y - ay) * ey) / (ex * ex + ey * ey + 1e-9), 0, 1)
        d = np.hypot(X - ax - t * ex, Y - ay - t * ey)
        edge_d[y0_:y1_, x0_:x1_] = np.minimum(edge_d[y0_:y1_, x0_:x1_], d)
        cross = np.sign((X - ax) * ey - (Y - ay) * ex) > 0
        side[y0_:y1_, x0_:x1_] |= np.where(d < 15, cross.astype(np.int32) << f, 0)
idn = idn * 64 + side % 64                                                              # (a long fracture splits a cell in two)
# the cracks: the stone's own become edges too (their distance joins the cells')
cd_ = np.where(crack_line > 0.5, 0, 1e9).astype(np.float32)
edge_d = np.minimum(edge_d, np.where(crack_line > 0.25, (1 - crack_line) * 2, 1e9))
DMAX = env('FR_DMAX', 24)
line = np.clip(1.4 - edge_d / 1.0, 0, 1)                                                # 1 on a line, about 2 px wide
h1 = (np.sin(idn * 12.9898 + 1.7) * 43758.5453) % 1; h2 = (np.sin(idn * 78.233 + 4.1) * 12345.678) % 1
fr = np.dstack([line * 255, h1 * 255, h2 * 255, np.round(np.clip(edge_d / DMAX, 0, 1) * 31) / 31 * 255]).round().clip(0, 255).astype(np.uint8)
Image.fromarray(fr, 'RGBA').save(f'{OUT}/{name}-fracture.webp', lossless=True, quality=100, method=6, exact=True)
json.dump({'width': OW, 'height': OH, 'heightMin': rj['heightMin'], 'heightScale': rj['heightScale'],
           'frameUnitsWide': 2.0 * PW / wj['frame_w'], 'pieces': int(len(seeds)), 'frDmax': DMAX, 'frWidth': FW_}, open(f'{OUT}/{name}.json', 'w'))
tot = 0
for f in sorted(os.listdir(OUT)):
    if f.startswith(name): sz = os.path.getsize(f'{OUT}/{f}'); tot += sz; print(f, sz)
print('total', tot, 'bytes,', len(seeds), 'pieces')
