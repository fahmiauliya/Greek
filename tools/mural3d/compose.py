# The contact wall's mural, composed in Blender from the parts library (parts.py, figures.py) on a torus of
# T x T texels (default 6144): one continuous carving that tiles in both axes, rendered straight down as a height
# field (Cycles, CPU) for the hero bake (prep_mural_bake.py -> bake_mural.sh -> pack_mural.py).
#
# Scale (the page shows 0.8 CSS px per texel; on an 1800 x 1003 window): a figure's head and shoulders ~470 texels
# (~37% of the height), a big flower ~280 (1/8 of the width), an acanthus frond ~225 (1/10). The tile repeats every
# 4915 CSS px (2.7 screens across at 1800, 1.9 at 2560).
#
# Order: the five figures (faces kept clear), architecture next to them (columns with Ionic capitals, broken drums,
# arches, cornices, medallions), flowers spread over the whole tile, then acanthus S-scrolls and spiral volutes grown
# into whatever is still open until the carving covers ~90% (leaves overlapping in layers, stems ending in curls,
# rosettes or buds). Anything near an edge is repeated across it, so the render tiles.
#
# Run: blender -b -P mural3d/compose.py -- OUT_DIR [preview_px]
#   OUT_DIR/mural-height.npy, mural-mask.npy (T x T float32: texels over the wall; carving 0..1), layout.json
import os, sys, math, time, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
import bpy, numpy as np
import parts as P, figures as FG

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else 'out/mural3d'); os.makedirs(OUT, exist_ok=True)
env = lambda k, d: float(os.environ.get(k, d))
T = int(env('TILE', 6144)); SEED = int(env('SEED', 7))
rng = np.random.default_rng(SEED)
t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene
ROOT = bpy.data.collections.new('Mural'); SC.collection.children.link(ROOT)
log = lambda *a: print('[%6.1fs]' % (time.time() - t0), *a, flush=True)

# ---------------------------------------------------------------- occupancy (coarse, toroidal)
CELL = 16; G = T // CELL
OCC = np.zeros((G, G), np.float32)          # how covered each cell is
KEEP = np.zeros((G, G), bool)               # faces and helmets: no leaves over them
gy, gx = np.mgrid[0:G, 0:G].astype(np.float32) * CELL + CELL / 2

def mark_disc(x, y, r, grid=OCC, val=1.0):
    dx = (gx - x + T / 2) % T - T / 2; dy = (gy - y + T / 2) % T - T / 2
    m = dx * dx + dy * dy < r * r
    if grid.dtype == bool: grid |= m
    else: np.maximum(grid, val * m, out=grid)

def mark_box(x0, y0, x1, y1, grid=OCC):
    dx = (gx - x0) % T; dy = (gy - y0) % T
    m = (dx < (x1 - x0)) & (dy < (y1 - y0))
    if grid.dtype == bool: grid |= m
    else: np.maximum(grid, 1.0 * m, out=grid)

def occ_at(x, y, grid=OCC):
    return grid[int(y % T) // CELL, int(x % T) // CELL]

# ---------------------------------------------------------------- placing, with the copies across the edges
INST = []
def put(proto, x, y, ang=0.0, s=1.0, z=0.0, mirror=False, reach=None):
    """Instance a prototype at (x, y) on the torus; if it reaches within `reach` texels of an edge, its copies on the
    other sides too."""
    x %= T; y %= T
    r = reach if reach is not None else 400 * s
    xs = [0] + ([T] if x < r else []) + ([-T] if x > T - r else [])
    ys = [0] + ([T] if y < r else []) + ([-T] if y > T - r else [])
    for ox in xs:
        for oy in ys:
            INST.append(P.place(proto, x + ox, y + oy, ang=ang, scale=s, z=z, mirror=mirror, coll=ROOT))

# ---------------------------------------------------------------- the wall
wall = P.mesh_from('Wall', [(-T, T, 0), (2 * T, T, 0), (2 * T, -2 * T, 0), (-T, -2 * T, 0)], [(0, 1, 2, 3)])
wall.materials.append(P.mat('WallM', 0.0)); wo = bpy.data.objects.new('Wall', wall); ROOT.objects.link(wo)

# ---------------------------------------------------------------- the prototypes
LEAVES = []
for i in range(20):
    LEAVES.append(P.acanthus_leaf('leaf%d' % i, L=225, aspect=rng.uniform(2.6, 3.2), lobes=int(rng.integers(5, 7)), teeth=int(rng.integers(3, 5)),
                                  H=rng.uniform(15, 20), curl=rng.uniform(0.25, 0.75), bend=rng.uniform(0.15, 0.6), seed=100 + i, rise=rng.uniform(0.15, 0.3)))
PEONY = [P.peony('peony%d' % i, R=140, rings=int(rng.integers(3, 5)), petals=int(rng.integers(6, 9)), zc=46, seed=200 + i) for i in range(5)]
DAISY = [P.daisy('daisy%d' % i, R=55, petals=int(rng.integers(14, 22)), zc=28, seed=300 + i) for i in range(4)]
BUD = [P.bud('bud%d' % i, L=70, seed=400 + i) for i in range(3)]
CAP = P.capital('capital', w=170)
SHAFTS = [P.shaft('shaft%d' % i, r=60, length=L, broken=(rng.uniform(0, 26) if i % 2 else 0, rng.uniform(16, 30)), seed=500 + i)
          for i, L in enumerate((520, 760, 640, 900))]
DRUMS = [P.shaft('drum%d' % i, r=rng.uniform(48, 62), length=rng.uniform(170, 300), broken=(rng.uniform(14, 28), rng.uniform(14, 28)), seed=600 + i) for i in range(4)]
ARCH = [P.arch('arch%d' % i, R=R, band=58) for i, R in enumerate((240, 300))]
CORN = [P.cornice('cornice%d' % i, L=L, h=140, seed=700 + i) for i, L in enumerate((460, 600))]
MED = [P.medallion('medal%d' % i, R=R, seed=800 + i) for i, R in enumerate((90, 110))]
log('prototypes')

# ---------------------------------------------------------------- figures (ref px -> texels), faces kept clear
FIGS = [  # name, scale, top-left (texels) of the figure's ref box, extra: where a big flower sits in front of the bust
    ('athena1', 0.88, (420, 260)), ('apollo1', 0.84, (3560, 760)), ('foliage', 0.6, (2050, 2650)),
    ('athena2', 0.64, (4650, 3300)), ('apollo2', 0.87, (650, 4300))]
LAYOUT = {'tile': T, 'figures': []}
for name, s, (fx, fy) in FIGS:
    ob, box = FG.ALL[name]()
    # the figure prototype is in ref px: its box's top-left goes to (fx, fy)
    w, h = (box['right'] - box['left']) * s, (box['bottom'] - box['top']) * s
    put(ob, fx - box['left'] * s, fy - box['top'] * s, s=s, reach=max(w, h) + box['bottom'] * s)
    mark_box(fx, fy, fx + w, fy + h * 0.62)            # (the bust's foot is left open: scrolls and flowers grow over it)
    # keep the head (top 58% of the box) free of leaves
    hb = {'athena1': (0.25, 0.0, 1.0, 0.55), 'apollo1': (0.2, 0.0, 0.95, 0.6), 'foliage': (0.2, 0.05, 1.0, 0.85),
          'athena2': (-0.05, 0.05, 0.85, 0.65), 'apollo2': (0.15, 0.0, 0.95, 0.55)}[name]     # the head (and helmet), share of the box
    mark_box(fx + w * hb[0], fy + h * hb[1], fx + w * hb[2], fy + h * hb[3], KEEP)
    LAYOUT['figures'].append({'name': name, 'x': fx, 'y': fy, 'w': w, 'h': h})
    log('figure', name, 'at', fx, fy, 'size %.0f x %.0f' % (w, h))

# ---------------------------------------------------------------- architecture beside the figures, and loose pieces
def column(x, y_top, k, broken_cap=False):
    sh = SHAFTS[k % len(SHAFTS)]; L = [520, 760, 640, 900][k % 4]
    put(sh, x, y_top + 40 + L / 2, s=1.0, z=0)
    if not broken_cap: put(CAP, x, y_top, s=1.0, z=4)
    mark_box(x - 90, y_top - 30, x + 90, y_top + 40 + L)

column(330, 140, 1)                      # beside Athena (pair-1: the column at her left)
column(4280, 640, 2)                     # beside Apollo (pair-1: the pillar at his right)
put(ARCH[1], 3980, 1080, s=1.0, z=0); mark_disc(3980, 900, 200)      # the arch behind Apollo's head
column(1300, 4700, 3)                    # beside apollo2 (pair-2: the column at his right)
put(ARCH[0], 1050, 4600, s=1.0); mark_disc(1050, 4450, 160)
column(5170, 3100, 0)                    # beside athena2 (pair-2: column at her left... mirrored side)
column(2950, 2500, 2, broken_cap=True)   # a broken shaft by the foliage face
for (x, y, a, k) in ((2600, 600, 1.15, 0), (5500, 1900, -0.5, 1), (1500, 3500, 0.4, 2), (3400, 5200, 2.0, 3), (4700, 5600, 1.4, 1)):
    put(DRUMS[k], x, y, ang=a); mark_disc(x, y, 150)
for (x, y, a, k) in ((1700, 1500, -0.05, 0), (4300, 2500, 0.08, 1), (2300, 5300, -0.1, 0)):
    put(CORN[k], x, y, ang=a); mark_box(x, y, x + [460, 600][k], y + 140)
for (x, y, k) in ((2900, 1800, 0), (5700, 900, 1), (300, 2400, 0), (3900, 4300, 1), (5600, 5200, 0)):
    put(MED[k], x, y, z=2); mark_disc(x, y, [90, 110][k] + 10)
log('architecture')

# ---------------------------------------------------------------- flowers: big peonies spread (one in front of each bust)
FLOWERS = []
front = [(560, 900, 1.05), (3600, 1500, 1.0), (2250, 3350, 0.95), (4800, 4000, 0.9), (800, 4980, 1.1)]
def flower_ok(x, y, r):
    for (a, b, rr) in FLOWERS:
        dx = (x - a + T / 2) % T - T / 2; dy = (y - b + T / 2) % T - T / 2
        if dx * dx + dy * dy < (r + rr + 200) ** 2: return False
    return not KEEP[int(y % T) // CELL, int(x % T) // CELL]
for (x, y, s) in front:
    put(PEONY[len(FLOWERS) % 5], x, y, ang=rng.uniform(0, 6.28), s=s, z=10); FLOWERS.append((x, y, 140 * s)); mark_disc(x, y, 140 * s)
tries = 0
while len(FLOWERS) < int(env('N_PEONY', 34)) and tries < 5000:
    tries += 1
    x, y = rng.uniform(0, T), rng.uniform(0, T); s = rng.uniform(0.62, 1.05)
    if occ_at(x, y) > 0.5 or not flower_ok(x, y, 140 * s): continue
    put(PEONY[int(rng.integers(5))], x, y, ang=rng.uniform(0, 6.28), s=s, z=6); FLOWERS.append((x, y, 140 * s)); mark_disc(x, y, 140 * s)
log('peonies', len(FLOWERS))

# ---------------------------------------------------------------- acanthus scrolls
NSC = 0; NLEAF = 0
def scroll(x, y, a, length, sgn, Lmax, z0):
    """An S-scroll: the stem curves one way, turns through an inflection and winds into a tightening spiral volute;
    fronds along it alternate sides, sweeping forward, smaller toward the end; it ends in a curl, rosette or bud."""
    global NLEAF
    ds = 6.0; n = int(length / ds)
    R1, R2 = rng.uniform(260, 520), rng.uniform(160, 300)
    pts = [(x, y)]; hd = [a]
    for i in range(n):
        s = i / n
        if s < 0.42: k = sgn / R1
        else:
            q = (s - 0.42) / 0.58
            k = -sgn / R2 * (0.4 + 4.5 * q ** 2)
        a += k * ds; x += math.cos(a) * ds; y += math.sin(a) * ds
        pts.append((x, y)); hd.append(a)
    pts = np.array(pts); hd = np.array(hd)
    # the stem: a bevelled curve, tapering
    sz = np.linspace(z0 + 7, z0 + 9, len(pts))
    stem = P.tube('stem%d' % NSC, np.c_[pts, sz], np.linspace(6.5, 2.5, len(pts)), coll=None)
    put_curve(stem, pts)
    # fronds
    side = 1 if rng.uniform() < 0.5 else -1
    s_ = rng.uniform(10, 40)
    while s_ < length * 0.86:
        i = min(int(s_ / ds), len(pts) - 1); q = s_ / length
        Lk = Lmax * (1 - 0.55 * q) * rng.uniform(0.85, 1.1)
        px, py = pts[i]
        if not KEEP[int(py % T) // CELL, int(px % T) // CELL]:
            ang = hd[i] + side * rng.uniform(0.35, 0.65)
            clear = all(not KEEP[int((py + math.sin(ang) * Lk * f) % T) // CELL, int((px + math.cos(ang) * Lk * f) % T) // CELL]
                        for f in (0.3, 0.6, 0.85, 1.05))
            if clear:
                lf = LEAVES[int(rng.integers(len(LEAVES)))]
                # the frond's own bend sweeps it back toward the stem's direction: mirror the prototype on one side
                put(lf, px, py, ang=ang, s=Lk / 225, z=z0 + rng.uniform(-1, 3), mirror=(side > 0))
                NLEAF += 1
                for f in (0.25, 0.5, 0.75):
                    mark_disc(px + math.cos(ang) * Lk * f, py + math.sin(ang) * Lk * f, Lk * 0.16)
        side = -side
        s_ += Lk * rng.uniform(0.24, 0.32)
    # the end: a small curl of leaves round the volute, then a rosette or a bud (or just the curl)
    ex, ey = pts[-1]
    r = rng.uniform()
    if r < 0.3: put(DAISY[int(rng.integers(4))], ex, ey, ang=rng.uniform(0, 6.28), s=rng.uniform(0.6, 1.0), z=z0 + 4); mark_disc(ex, ey, 50)
    elif r < 0.5: put(BUD[int(rng.integers(3))], ex, ey, ang=hd[-1], s=rng.uniform(0.8, 1.2), z=z0 + 4); mark_disc(ex, ey, 40)
    for f in np.linspace(0, 1, 12): mark_disc(*pts[int(f * (len(pts) - 1))], 14)

CURVES = []
def put_curve(ob, pts):
    """A stem curve (in wall coords, y down): it lives in ROOT, mirrored to world, with copies across the edges."""
    ob.users_collection[0].objects.unlink(ob)
    ob.scale = (1, -1, 1); ROOT.objects.link(ob); CURVES.append(ob)
    x0, y0 = pts.min(0); x1, y1 = pts.max(0)
    offs = [(ox, oy) for ox in (-T, 0, T) for oy in (-T, 0, T)
            if x1 + ox > -300 and x0 + ox < T + 300 and y1 + oy > -300 and y0 + oy < T + 300 and (ox, oy) != (0, 0)]
    for ox, oy in offs:
        c = bpy.data.objects.new(ob.name + '_w', ob.data); ROOT.objects.link(c); c.scale = (1, -1, 1); c.location = (ox, -oy, 0)
    # (the stem's own points wrap: shift the main copy into the tile if it starts outside)

def coverage():
    return float((OCC > 0.5).mean())

def emptiest():
    # the empty cell farthest from anything (dilations on the torus), a little random among the best
    occ = OCC > 0.5
    d = np.zeros((G, G), np.int32); cur = occ.copy(); k = 0
    while not cur.all() and k < 60:
        k += 1
        nb = cur | np.roll(cur, 1, 0) | np.roll(cur, -1, 0) | np.roll(cur, 1, 1) | np.roll(cur, -1, 1)
        d[~cur & nb] = k; cur = nb
    d[~cur] = k + 1
    cand = np.argwhere(d >= max(1, d.max() - 2))
    j, i = cand[int(rng.integers(len(cand)))]
    return i * CELL + CELL / 2, j * CELL + CELL / 2, d.max()

TARGET = env('COVER', 0.9)
while coverage() < TARGET and NSC < int(env('MAX_SCROLLS', 900)):
    x, y, dmax = emptiest()
    if dmax <= 1 and coverage() > TARGET - 0.04: break
    a = rng.uniform(0, 2 * math.pi)
    big = dmax * CELL
    L = float(np.clip(big * rng.uniform(2.6, 4.0), 500, 1600))
    # start back along the heading so the scroll runs through the open patch
    sx, sy = x - math.cos(a) * L * 0.3, y - math.sin(a) * L * 0.3
    scroll(sx, sy, a, L, 1 if rng.uniform() < 0.5 else -1, Lmax=float(np.clip(L * 0.26, 210, 300)), z0=rng.uniform(0, 5))
    NSC += 1
    if NSC % 50 == 0: log('scrolls', NSC, 'leaves', NLEAF, 'cover %.3f' % coverage())
# small daisies and buds tucked into what is left
for k in range(int(env('N_DAISY', 40))):
    x, y = rng.uniform(0, T), rng.uniform(0, T)
    if KEEP[int(y) // CELL, int(x) // CELL]: continue
    put(DAISY[k % 4], x, y, ang=rng.uniform(0, 6.28), s=rng.uniform(0.55, 0.95), z=12)
log('scrolls', NSC, 'leaves', NLEAF, 'cover %.3f' % coverage(), 'instances', len(INST), 'curves', len(CURVES))

# ---------------------------------------------------------------- the height pass, in tiles
RT = int(env('RTILE', 2048)); nt = T // RT
H = np.zeros((T, T), np.float32); M = np.zeros((T, T), np.float32)
for j in range(nt):
    for i in range(nt):
        h, m = P.render_heights(i * RT, j * RT, RT, RT, samples=int(env('SPP', 6)), path=os.path.join(OUT, 'tile.exr'))
        H[j * RT:(j + 1) * RT, i * RT:(i + 1) * RT] = h; M[j * RT:(j + 1) * RT, i * RT:(i + 1) * RT] = m
        log('rendered tile', i, j)
os.remove(os.path.join(OUT, 'tile.exr'))
np.save(os.path.join(OUT, 'mural-height.npy'), H); np.save(os.path.join(OUT, 'mural-mask.npy'), M)
LAYOUT.update({'scrolls': NSC, 'leaves': NLEAF, 'peonies': len(FLOWERS), 'carving': float((M > 0.5).mean()), 'hmax': float(H.max())})
json.dump(LAYOUT, open(os.path.join(OUT, 'layout.json'), 'w'), indent=1)
log('MURAL %d: height %.1f..%.1f, carving %.1f%%' % (T, H.min(), H.max(), 100 * LAYOUT['carving']))
