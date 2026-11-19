# The contact section's mural web files from its bake (bake_mural.sh: a frame of tile + margin, wrapped): the margin is
# crossfaded back over the tile's start in both axes, so every map repeats with no seam, then:
#   mural-shape.avif      the polished surface the metal shows (x right, y up, z out), TILE px, AVIF 4:4:4 q SHAPE_Q
#   mural-aux.avif        R = height (8-bit), G = fold, B = mask, TILE px, AVIF 4:4:4 q AUX_Q
#                         (AVIF: the 6144 tile's dense carving costs 14 MB as webp; FMT=webp writes the old .webp)
#   mural.webp            the stone's colour, TILE/2 px, lossy q COL_Q (the open wall between the metal)
#   mural-fracture.webp   where the wall splits round the cursor, FR px, lossless (exact; read with nearest sampling):
#                         R = the crack lines, G, B = the piece's two random numbers, A = the distance to the nearest
#                         line (0 .. FR_DMAX px). Pieces: Voronoi cells seeded on the torus (so they tile), the bake's
#                         cracks as edges too, and a few long fracture lines wrapping round the tile
#   mural.json            sizes and the height range
# Run: python3 pack_mural.py   (reads out/mural/bake, work/col_mural.json; writes ../public/cta-wall)
import json, math, os
import numpy as np
from PIL import Image

env = lambda k, d: float(os.environ.get(k, d))
B = 'out/mural/bake'; OUT = os.environ.get('OUT', '../public/cta-wall'); os.makedirs(OUT, exist_ok=True)
wj = json.load(open('work/col_mural.json')); rj = json.load(open(f'{B}/relief.json'))
T, MG = wj['tile'], wj['margin']
rd = lambda p: np.asarray(Image.open(p)).astype(np.float32)

def seam(a):                                               # the frame's margin crossfaded over the tile's start
    w = np.linspace(0, 1, MG, dtype=np.float32); w = w * w * (3 - 2 * w)
    a = a[:T + MG, :T + MG]
    r = a[:T].copy(); wy = w.reshape((-1,) + (1,) * (a.ndim - 1))
    r[:MG] = a[T:T + MG] * (1 - wy) + a[:MG] * wy
    c = r[:, :T].copy(); wx = w.reshape((1, -1) + (1,) * (a.ndim - 2))
    c[:, :MG] = r[:, T:T + MG] * (1 - wx) + r[:, :MG] * wx
    return c

shape = seam(rd(f'{B}/shape.png'))
h16 = seam(rd(f'{B}/height.png') / 65535); fold = seam(rd(f'{B}/fold.png')); mask = seam(rd(f'{B}/mask.png'))
col = seam(rd(f'{B}/plaster.jpg'))
q = lambda k, d: int(env(k, d))
FMT = os.environ.get('FMT', 'avif')
def save(a, name, qk, qd_avif, qd_webp):
    im = Image.fromarray(a.round().clip(0, 255).astype(np.uint8), 'RGB')
    if FMT == 'avif': im.save(f'{OUT}/{name}.avif', 'AVIF', quality=q(qk, qd_avif), speed=4, subsampling='4:4:4')
    else: im.save(f'{OUT}/{name}.webp', quality=q(qk, qd_webp), method=6)
    return f'{name}.{FMT}'
FILES = {'shape': save(shape, 'mural-shape', 'SHAPE_Q', 36, 72)}
aux = np.dstack([h16 * 255, fold, mask])
FILES['aux'] = save(aux, 'mural-aux', 'AUX_Q', 44, 78)
Image.fromarray(col.round().clip(0, 255).astype(np.uint8), 'RGB').resize((T // 2, T // 2), Image.LANCZOS).save(f'{OUT}/mural.webp', quality=q('COL_Q', 76), method=6)

# ---------------------------------------------------------------- the fracture map (tiles)
FR = int(env('FR', T // 2)); sc = FR / T
if env('SKIP_FR', 0):                                     # (keep the fracture maps already written for this tile)
    j = json.load(open(f'{OUT}/mural.json'))
    j.update({'tile': T, 'heightMin': rj['heightMin'], 'heightScale': rj['heightScale'], 'frameUnitsWide': 2.0 * T / wj['frame_w'], 'files': FILES})
    json.dump(j, open(f'{OUT}/mural.json', 'w')); print(j); raise SystemExit
rng = np.random.default_rng(int(env('FR_SEED', 3)))
crk = seam(np.load(f'{B}/cracks.npy').astype(np.float32))
crk = np.asarray(Image.fromarray(crk).resize((FR, FR), Image.BILINEAR))
crack_line = np.clip(-crk / max(float(-crk.min()), 1e-9) * 3, 0, 1)
PIECE = env('PIECE', 90) * sc                             # mean piece size (map px), in fracture px
n = int(FR * FR / PIECE ** 2)
seeds = np.c_[rng.uniform(0, FR, n * 3), rng.uniform(0, FR, n * 3)]
seeds = seeds[crack_line[seeds[:, 1].astype(int) % FR, seeds[:, 0].astype(int) % FR] < 0.2][:n]
allS = np.vstack([seeds + np.array([dx, dy]) * FR for dx in (-1, 0, 1) for dy in (-1, 0, 1)])
ids = np.tile(np.arange(len(seeds)), 9)
yy, xx = np.mgrid[0:FR, 0:FR].astype(np.float32)
d1 = np.full((FR, FR), 1e9, np.float32); d2 = d1.copy(); idn = np.zeros((FR, FR), np.int32)
Tt = int(PIECE * 4)
for ty in range(0, FR, Tt):
    for tx in range(0, FR, Tt):
        sl = (slice(ty, ty + Tt), slice(tx, tx + Tt))
        k = np.nonzero((np.abs(allS[:, 0] - (tx + Tt / 2)) < Tt * 1.6) & (np.abs(allS[:, 1] - (ty + Tt / 2)) < Tt * 1.6))[0]
        X, Y = xx[sl], yy[sl]; b1 = np.full(X.shape, 1e9, np.float32); b2 = b1.copy(); bi = np.zeros(X.shape, np.int32)
        for i in k:
            d = np.hypot(X - allS[i, 0], Y - allS[i, 1])
            m1 = d < b1; b2 = np.where(m1, b1, np.minimum(b2, d)); bi = np.where(m1, ids[i], bi); b1 = np.minimum(b1, d)
        d1[sl], d2[sl], idn[sl] = b1, b2, bi
seed_of = idn.copy()                                         # (each px's piece seed, before the long lines split ids)
edge_d = (d2 - d1) / 2
side = np.zeros((FR, FR), np.int32)
for f in range(int(env('FR_LONG', 8))):                     # long fracture lines, wrapping round the tile
    p = np.array([rng.uniform(0, FR), rng.uniform(0, FR)]); a = rng.uniform(0, 2 * math.pi); pts = [p.copy()]
    for _ in range(int(FR * 0.6 / 7)):
        a += rng.normal(0, 0.3); p = p + 7 * np.array([math.cos(a), math.sin(a)]); pts.append(p.copy())
    for i in range(len(pts) - 1):
        (ax, ay), (bx, by) = pts[i], pts[i + 1]
        for ox in (0, -FR, FR):
            for oy in (0, -FR, FR):
                ax_, ay_, bx_, by_ = ax + ox, ay + oy, bx + ox, by + oy
                x0_, x1_ = int(max(0, min(ax_, bx_) - 6)), int(min(FR, max(ax_, bx_) + 7)); y0_, y1_ = int(max(0, min(ay_, by_) - 6)), int(min(FR, max(ay_, by_) + 7))
                if x1_ <= x0_ or y1_ <= y0_: continue
                Xs, Ys = xx[y0_:y1_, x0_:x1_], yy[y0_:y1_, x0_:x1_]; ex, ey = bx_ - ax_, by_ - ay_
                t = np.clip(((Xs - ax_) * ex + (Ys - ay_) * ey) / (ex * ex + ey * ey + 1e-9), 0, 1)
                d = np.hypot(Xs - ax_ - t * ex, Ys - ay_ - t * ey)
                edge_d[y0_:y1_, x0_:x1_] = np.minimum(edge_d[y0_:y1_, x0_:x1_], d)
                cross = np.sign((Xs - ax_) * ey - (Ys - ay_) * ex) > 0
                side[y0_:y1_, x0_:x1_] |= np.where(d < 15, cross.astype(np.int32) << (f % 6), 0)
idn = idn * 64 + side % 64
edge_d = np.minimum(edge_d, np.where(crack_line > 0.25, (1 - crack_line) * 2, 1e9))
DMAX = env('FR_DMAX', 24)
line = np.clip(1.4 - edge_d, 0, 1)
h1 = (np.sin(idn * 12.9898 + 1.7) * 43758.5453) % 1; h2 = (np.sin(idn * 78.233 + 4.1) * 12345.678) % 1
fr = np.dstack([line * 255, h1 * 255, h2 * 255, np.round(np.clip(edge_d / DMAX, 0, 1) * 31) / 31 * 255]).round().clip(0, 255).astype(np.uint8)
Image.fromarray(fr, 'RGBA').save(f'{OUT}/mural-fracture.webp', lossless=True, quality=100, method=6, exact=True)
# each piece's centre (its seed, in tile uv x 255), so the shader can let whole pieces fall away near the cursor
pc = np.dstack([seeds[seed_of, 0] / FR * 255, seeds[seed_of, 1] / FR * 255, np.zeros((FR, FR))]).round().clip(0, 255).astype(np.uint8)
Image.fromarray(pc, 'RGB').save(f'{OUT}/mural-pieces.webp', lossless=True, quality=100, method=6, exact=True)
json.dump({'tile': T, 'heightMin': rj['heightMin'], 'heightScale': rj['heightScale'], 'frameUnitsWide': 2.0 * T / wj['frame_w'],
           'frWidth': FR, 'frDmax': DMAX, 'pieces': int(len(seeds)), 'files': FILES}, open(f'{OUT}/mural.json', 'w'))
tot = 0
for f in sorted(os.listdir(OUT)):
    if f.startswith('mural'): sz = os.path.getsize(f'{OUT}/{f}'); tot += sz; print(f, sz)
print('total', tot, 'bytes,', len(seeds), 'pieces')
