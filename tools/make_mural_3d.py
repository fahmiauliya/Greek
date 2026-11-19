# The contact section's endless carved wall: ONE big mural that tiles in both axes (a torus), modelled in code and
# rendered in Blender as the hero's carvings are, then baked with the hero's stone (bake_mural.sh). fahmi's references
# (tools/ref/carvings: pair-1, pair-2, foliage, open-wall) set the cast: the figure panels (Athena now; Apollo and the
# foliage panel's face later) as distinct regions, and between them one carving that runs on: acanthus sprays curling
# over, flowers, rosette medallions, column pieces (a standing shaft with its Ionic capital, broken drums), broken
# cornice blocks, and calm stretches of open plaster with a big irregular crack network (open-wall.png), so the drift
# has quiet moments and the email reads when it passes behind.
#
# Run (Blender, headless):  blender -b -P make_mural_3d.py -- OUT_DIR [clay_px]
#   OUT_DIR/mural-height.npy, mural-mask.npy   the tile (T x T model px, float32, px over the wall; mask 0..1)
#   OUT_DIR/mural-clay.png                     a clay preview of the whole tile (clay_px square, default 1600)
# The tile is T = 4096 model px (= map px); the page shows it at about 1.15 CSS px per map px, so it repeats only
# every 2.6 screens across and 4.7 down on a 1800 x 1003 window.
import math, os, sys, time
import numpy as np
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from carve_lib import Canvas, spline, seg_dist, dome, render_clay

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else 'out/mural')
CLAY = int(argv[1]) if len(argv) > 1 else 1600
os.makedirs(OUT, exist_ok=True)
env = lambda k, d: float(os.environ.get(k, d))
T = int(env('TILE', 4096))
t0 = time.time()
C = Canvas(T, T, S=1.0, wrap=True, pad=460, seed=int(env('SEED', 21)))
X, Y, rng = C.X, C.Y, C.rng

# ---------------------------------------------------------------- the open plaster's big crack network (open-wall.png)
# irregular cells 260-480 px across (a jittered Voronoi on the torus), their edges wandering cracks of uneven depth;
# the bake adds its own hairlines and pits on top
def crack_network(n_cells, depth=2.6, width=1.6, seed=5):
    r = np.random.default_rng(seed)
    P = r.uniform(0, T, (n_cells, 2))
    P = np.vstack([P + np.array([dx, dy]) * T for dx in (-1, 0, 1) for dy in (-1, 0, 1)])
    # (at a quarter of the grid, each seed only near itself; then up to the grid)
    q = 4; Xq, Yq = X[::q, ::q], Y[::q, ::q]
    d1 = np.full(Xq.shape, 1e9, np.float32); d2 = d1.copy(); R = 700
    x0q, y0q = float(Xq[0, 0]), float(Yq[0, 0])
    for (px, py) in P:
        j0, j1 = max(0, int((px - R - x0q) / q)), min(Xq.shape[1], int((px + R - x0q) / q) + 1)
        i0, i1 = max(0, int((py - R - y0q) / q)), min(Xq.shape[0], int((py + R - y0q) / q) + 1)
        if j1 <= j0 or i1 <= i0: continue
        sl = (slice(i0, i1), slice(j0, j1))
        d = np.hypot(Xq[sl] - px, Yq[sl] - py)
        a, b = d1[sl], d2[sl]
        m = d < a; d2[sl] = np.where(m, a, np.minimum(b, d)); d1[sl] = np.minimum(a, d)
    eq = (d2 - d1) / 2
    yi = np.clip((np.arange(X.shape[0]) - (q - 1) / 2) / q, 0, eq.shape[0] - 1.001); xi = np.clip((np.arange(X.shape[1]) - (q - 1) / 2) / q, 0, eq.shape[1] - 1.001)
    iy, ix = yi.astype(int), xi.astype(int); fy, fx = (yi - iy)[:, None], (xi - ix)[None, :]
    e = (eq[iy][:, ix] * (1 - fx) + eq[iy][:, ix + 1] * fx) * (1 - fy) + (eq[iy + 1][:, ix] * (1 - fx) + eq[iy + 1][:, ix + 1] * fx) * fy
    e = e + 2.0 * np.sin(X / 37 + 1.3) * np.cos(Y / 41) + 1.2 * np.sin((X + Y) / 17)   # (the cracks wander)
    vary = 0.55 + 0.45 * np.sin(X / 151 + 2.1) * np.cos(Y / 133 + 0.7)
    return (depth * vary * np.exp(-(e / (width * (0.7 + 0.6 * vary))) ** 2)).astype(np.float32)

# ---------------------------------------------------------------- the figure panels, as regions
# (each made by its own script, its face from depth of fahmi's carving): name, top-left x, y, height on the tile
BASE = os.path.dirname(OUT)
PANELS = [('athena', 300, 150, 1740), ('foliage', 1560, 2230, 1760), ('apollo', 3160, 2260, 1740)]
for name, px_, py_, ph in PANELS:
    hp_ = os.path.join(BASE, name, name + '-height.npy')
    if not os.path.exists(hp_): print('(no', name, ')'); continue
    fh, fm = np.load(hp_), np.load(os.path.join(BASE, name, name + '-mask.npy'))
    C.stamp(fh, fm, px_, py_, ph / fh.shape[0], feather=130)
    print(name, fh.shape, 'x%.2f' % (ph / fh.shape[0]), round(time.time() - t0, 1), 's')

# ---------------------------------------------------------------- the carving between the figures
def spray(x0, y0, ang, length, leaves, L=(300, 480), W=(40, 62), scroll=40, zs=1.0, bend=0.6, side0=1):
    # an acanthus spray: a stem that wanders and curls (a smooth random walk), leaves along it, ending in a scroll
    a = ang; p = np.array([x0, y0], float); pts = [p.copy()]; n = 6
    for k in range(n):
        a += rng.normal(0, bend) * (0.5 if k < 2 else 1); p = p + (length / n) * np.array([math.cos(a), math.sin(a)]); pts.append(p.copy())
    C.stem(pts, 8, 4, max(3, int(leaves * 0.6)), side0=side0, L=L, W=W, scroll=scroll, zs=zs, lobes=(5, 9))

def medallion(cx, cy, R, seed=0):                      # a rosette in a raised ring (open-wall.png's, right edge)
    sl = C.box(cx - R - 6, cy - R - 6, cx + R + 6, cy + R + 6)
    r = np.hypot(X[sl] - cx, Y[sl] - cy)
    ring = 26 + 6 * dome(np.abs(r - R * 0.9), R * 0.1) - 3 * np.exp(-((r - R * 0.78) / 2.5) ** 2)
    C.put(sl, np.where(r < R, np.where(r > R * 0.78, ring, 18.0), 0), 3)
    C.flower(cx, cy, R * 0.72, rings=2, petals=12, zc=32, seed=seed)

def cornice(cx, cy, w, h, ang=0.0, seed=0):            # a broken entablature block: mouldings, a rosette, a ragged break
    r_ = np.random.default_rng(seed)
    c, s = math.cos(ang), math.sin(ang); ext = max(w, h)
    sl = C.box(cx - ext, cy - ext, cx + ext, cy + ext)
    u = (X[sl] - cx) * c + (Y[sl] - cy) * s; v = -(X[sl] - cx) * s + (Y[sl] - cy) * c
    brk = w / 2 - 40 * (0.5 + 0.5 * np.sin(v / 23 + r_.uniform(0, 6))) - 25 * (0.5 + 0.5 * np.sin(v / 9 + r_.uniform(0, 6)))
    inside = (np.abs(v) < h / 2) & (u > -w / 2) & (u < brk)
    vv = (v + h / 2) / h                                   # 0 top .. 1 bottom
    z = 30 + 8 * (vv < 0.18) + 4 * np.exp(-((vv - 0.22) / 0.02) ** 2) - 3 * np.exp(-((vv - 0.3) / 0.015) ** 2)
    z += 5 * (vv > 0.86) - 2 * np.exp(-((u - brk) / 6) ** 2)
    C.put(sl, np.where(inside, z, 0), 4)
    C.flower(cx + c * (w * 0.15) - s * (h * 0.1), cy + s * (w * 0.15) + c * (h * 0.1), h * 0.22, rings=1, petals=12, zc=40, seed=seed + 1)

def column(cx, top, bottom, r=70, broken=True, seed=0):  # a standing shaft with its capital, broken off below
    C.drum(cx, (top + 60 + bottom) / 2, r, bottom - top - 60, ang=0.0, broken=(0.0, 30.0 if broken else 0.0), seed=seed)
    C.capital(cx, top, w=r * 2 + 120)

# between the figures (laid out by hand over the torus, px): Athena x 300-880 y 150-1890, the foliage panel x 1560-2750
# y 2230-3990, Apollo x 3160-3740 y 2260-4000. Calm stretches of open cracked plaster (open-wall.png) are left round
# x 1000-1500 y 300-1900, x 2900-4000 y 300-2000 and x 300-1400 y 2200-3900, framed only at their edges
spray(950, 150, 0.5, 700, 7); spray(1250, 2050, -0.4, 800, 8, side0=-1)
spray(2800, 2200, 1.7, 900, 8); spray(3900, 2150, 2.4, 700, 7, side0=-1)
spray(80, 2100, 0.9, 700, 7); spray(1450, 3950, -1.9, 700, 7)
spray(2350, 200, 1.2, 800, 8, side0=-1); spray(2850, 1500, -2.8, 700, 7)
# column pieces and the open-wall panel's framing: a standing shaft with its capital, broken drums, a rosette
# medallion half in the open stretch, broken cornice blocks
column(2950, 380, 1400, seed=3)
C.drum(1250, 1250, 62, 340, ang=1.1, broken=(24, 30), seed=4)
C.drum(1100, 3500, 60, 300, ang=-0.6, broken=(22, 0), seed=5)
medallion(3880, 1250, 104, seed=7); medallion(400, 2900, 96, seed=9)
cornice(3500, 1850, 520, 170, ang=-0.06, seed=10); cornice(1250, 2350, 460, 160, ang=0.1, seed=11)
for (fx, fy, R, s_) in ((1300, 700, 130, 12), (3400, 600, 112, 13), (900, 3900, 120, 15), (2200, 1500, 104, 17)):
    C.flower(fx, fy, R, rings=3, petals=9, zc=44, seed=s_)
print('carving', round(time.time() - t0, 1), 's')

# the cracks go in last, into the open wall only (they fade out under and round the carving)
CRK = crack_network(int(env('CELLS', 140)), depth=3.2, width=1.8)
from carve_lib import blur
C.Hf -= CRK * np.clip(1 - blur(np.clip(C.M * 2, 0, 1), 6), 0, 1)
print('cracks', round(time.time() - t0, 1), 's')
Ht, Mt = C.fold()
Ht = np.maximum(Ht, -6.0).astype(np.float32)
np.save(os.path.join(OUT, 'mural-height.npy'), Ht); np.save(os.path.join(OUT, 'mural-mask.npy'), np.clip(Mt, 0, 1).astype(np.float32))
print('MURAL %dx%d: min %.1f max %.1f px, carving %.0f%%, %.1f s' % (T, T, Ht.min(), Ht.max(), 100 * float((Mt > 0.5).mean()), time.time() - t0))
if CLAY:
    render_clay(Ht, os.path.join(OUT, 'mural-clay.png'), T, T, CLAY)
    # the seam check: the tile shifted by half a period (any seam would cross the middle)
    render_clay(np.roll(np.roll(Ht, T // 2, 0), T // 2, 1), os.path.join(OUT, 'mural-clay-shifted.png'), T, T, CLAY // 2)
print('done', round(time.time() - t0, 1), 's')
