# Greek hero background, Option 1 (carved words), in the style of Variant B2.
# The relief objects come from depth of the Option 1 sketch (make_hero_height.py), the words are cut
# into the wall from the word map. The stone recipe, white finish, light and passes are B2's:
# honed white stone, faint honed wall, cracks, chips and pits only on and near the objects.
# Everything is one height field, so the stone render and the maps for the live torch light
# line up pixel for pixel, and the metal shows the same damage.
#
# Run:  blender -b -P make_hero.py -- OUT_DIR [final|preview|quick]
#   final = 3840 x 1920, preview = 2560 x 1280, quick = 2048 x 1024 (2:1, the sketch is the middle 3:2)
#   First: .venv/bin/python -I make_hero_height.py W H   (the same W H as the mode)
#   STONE_FINISH=0.8, WALL_FINISH=0.87, STONE_GRIME=0.45, WHITE=1, ALBEDO=0.84 as in B2.
#   KEY=1.32 SUN_ANGLE=30 FILL=0.59, no cast shadows, as in B2. ENGINE stays Eevee.
#
# Writes into OUT_DIR:
#   plaster.jpg  the stone relief, straight on, soft light from the top left
#   normal.png   surface direction, RGB = n * 0.5 + 0.5 (x right, y up, z out of the wall)
#   shape.png    the same for the polished surface the metal shows
#   height.png   height, 16-bit grey, 0 = relief.json heightMin, 1 = heightMin + heightScale
#   fold.png     crease shade, white = open surface, darker in pits, cracks and folds
#   mask.png     the relief objects, white (chipped-off bits are left out)
#   relief.json  sizes the page needs

import bpy, math, sys, os, time, json, zlib, struct
import numpy as np
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.getcwd(), os.getcwd()]
import stone                      # the reusable stone recipe, stone.py next to this script

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0] if argv else 'out')
MODE = argv[1] if len(argv) > 1 else 'final'
os.makedirs(OUT, exist_ok=True)

W, H = {'final': (3840, 1920), 'preview': (2560, 1280), 'quick': (2048, 1024), 'final_bleed': (4096, 2176), 'preview_bleed': (2730, 1450), 'room': (2880, 1620), 'column': (int(os.environ.get('COL_FRAME_W', 4608)), int(os.environ.get('COL_H', 2400)))}[MODE]
GW, GH = {'final': (2560, 1280), 'preview': (2560, 1280), 'quick': (2048, 1024), 'final_bleed': (2560, 1360), 'preview_bleed': (2048, 1088), 'room': (1440, 810), 'column': (int(os.environ.get('COL_GRID_W', 2304)), int(os.environ.get('COL_GRID_H', 1200)))}[MODE]  # mesh cells
HERE = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.getcwd()
ENGINE = os.environ.get('ENGINE', 'EEVEE').upper()
env = lambda k, d: float(os.environ.get(k, d))

# Frame: x from -1 to 1, y from -HY to HY (y up, HY = 1/2 for 2:1). Heights in the same units.
FH = 2.0 * H / W                  # frame height
HY = FH / 2
CS = env('CONTENT_SCALE', 1.0)    # v7: the carving's share of the frame (3840/4096 with the zoom margin); 1 = v5
WEAR = env('WEAR', 1.0)           # how worn the carving is
PITS = env('PITS', 1.0)           # how many pits
CRACKS = env('CRACKS', 1.0)       # crack depth
CHIPS = env('CHIPS', 0.0)         # v2: off, the chips traced each outline (1 turns them back on)
SEED = int(env('SEED', 11))

t_start = time.time()
px = 2.0 / W                       # frame units per pixel
F32 = np.float32

def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

def load_hero(name):
    if MODE == 'column':
        a = np.load(os.path.join(HERE, 'work', 'col_%s_%s.npy' % (os.environ['COLUMN'], name))).astype(F32)
        if a.shape != (H, W): raise SystemExit('work/col_*_%s.npy is %s, not %s: run make_sides.py --column' % (name, a.shape, (H, W)))
        return a
    if MODE == 'room':                # a plain wall: nothing carved, every pixel outside the (absent) outline
        return np.full((H, W), -1.0 if name == 'edge' else 0.0, F32)
    a = np.load(os.path.join(HERE, 'work', 'hero_%s.npy' % name)).astype(F32)
    if a.shape != (H, W):
        raise SystemExit('work/hero_%s.npy is %s, run: .venv/bin/python -I make_hero_height.py %d %d' % (name, a.shape, W, H))
    return a

# ---------------------------------------------------------------- helpers

rng = np.random.default_rng(SEED)

def blur(a, r):
    """Box blur, radius r px, three passes (close to a gaussian)."""
    r = max(1, int(round(r)))
    for _ in range(3):
        for axis in (0, 1):
            c = np.cumsum(np.pad(a, [(r + 1, r) if i == axis else (0, 0) for i in (0, 1)], mode='edge'), axis=axis, dtype=np.float64)
            if axis == 0: a = ((c[2 * r + 1:] - c[:-2 * r - 1]) / (2 * r + 1)).astype(F32)
            else: a = ((c[:, 2 * r + 1:] - c[:, :-2 * r - 1]) / (2 * r + 1)).astype(F32)
    return a

def vnoise(cell):
    """Smooth value noise in -1..1 with features about `cell` frame units across."""
    c = max(cell / px, 1.0)
    gw, gh = int(W / c) + 3, int(H / c) + 3
    G = rng.uniform(-1, 1, (gh, gw)).astype(F32)
    def axis(n):
        s = (np.arange(n) + 0.5) / c
        i = np.floor(s).astype(int); f = (s - i).astype(F32)
        return i, f * f * (3 - 2 * f)
    ix, fx = axis(W); iy, fy = axis(H)
    A = G[:, ix] * (1 - fx) + G[:, ix + 1] * fx
    return A[iy] * (1 - fy)[:, None] + A[iy + 1] * fy[:, None]

def fbm(cell, octaves, gain=0.5):
    out = np.zeros((H, W), F32); amp = 1.0; tot = 0.0
    for k in range(octaves):
        if cell / 2 ** k < px * 0.7: break
        out += amp * vnoise(cell / 2 ** k); tot += amp; amp *= gain
    return out / max(tot, 1e-6)

def to_px(x, y):
    return (x + 1) / px - 0.5, (HY - y) / px - 0.5

def to_frame(i, j):
    return -1 + (i + 0.5) * px, HY - (j + 0.5) * px

# pixel centres, row 0 at the top
xs = (-1 + (np.arange(W) + 0.5) * px).astype(F32)
ys = (HY - (np.arange(H) + 0.5) * px).astype(F32)
X, Y = np.meshgrid(xs, ys)

# ---------------------------------------------------------------- 1. the relief, worn

REL = load_hero('relief')                                           # the objects (from depth)
CUT = load_hero('cut')                                              # the carved words (0 or below)
EDGE = load_hero('edge')                                            # signed distance to the outline, + inside
wear = np.clip(0.45 + 0.75 * fbm(0.16, 3), 0, 1) * WEAR             # some areas more worn than others
RISE = env('RISE', 1.0)                                             # v5-rise intro frames: 0 = plain wall, 1 = the finished carving
MAPPED = 'RISE_MAP' in os.environ                                    # v7-reveal: a per-pixel rise (each object's front)
if MAPPED:
    RISE = RISE * np.load(os.environ['RISE_MAP']).astype(F32)
    assert RISE.shape == (H, W), RISE.shape
REL = REL * RISE * CS; CUT = CUT * RISE * CS   # (CS keeps the slopes when the frame grows a margin)
HP = REL + 0.6 * wear * (blur(REL, 0.0016 / px) - REL)               # a little rounded; depth is soft already
HP = (HP + CUT).astype(F32)                                         # the letters stay crisp
del REL, CUT
print('relief', W, H, round(time.time() - t_start, 1), 's')

# ---------------------------------------------------------------- 2. chipped edges

CHIPMASK = np.zeros((H, W), F32)
def chip(hp, cx, cy, Rf, f, asp, rot, tilt):
    """Break a flake off an object at frame point (cx, cy): radius Rf (frame units) along `rot`
    degrees, asp = width across / along, f = share of the local height removed."""
    ci, cj = to_px(cx, cy)
    rpx = Rf * 1.6 / px + 3
    i0, i1 = int(max(0, ci - rpx)), int(min(W, ci + rpx + 1))
    j0, j1 = int(max(0, cj - rpx)), int(min(H, cj + rpx + 1))
    if i1 <= i0 or j1 <= j0: return
    sx, sy = X[j0:j1, i0:i1] - cx, Y[j0:j1, i0:i1] - cy
    cr, sr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    u = sx * cr + sy * sr; v = (-sx * sr + sy * cr) / asp
    ang = np.arctan2(v, u); d = np.hypot(u, v)
    shape = np.ones_like(d)
    for k in range(2, 8):                                            # irregular broken outline
        shape += rng.uniform(0.05, 0.16) / k ** 0.4 * np.cos(k * ang + rng.uniform(0, 2 * math.pi))
    inside = smoothstep(0.6 * px, -0.6 * px, d - Rf * shape)
    hc = float(hp[int(np.clip(cj, 0, H - 1)), int(np.clip(ci, 0, W - 1))])
    plane = hc * (1 - f) + tilt[0] * sx + tilt[1] * sy               # the fracture face
    plane = plane + 0.00035 * vn_local(sx.shape)                     # rough break
    seg = hp[j0:j1, i0:i1]
    cut = inside * np.maximum(seg - np.maximum(plane, 0), 0)
    hp[j0:j1, i0:i1] = seg - cut
    CHIPMASK[j0:j1, i0:i1] = np.maximum(CHIPMASK[j0:j1, i0:i1], inside * (cut > 1e-5))

def vn_local(shape):
    g = rng.uniform(-1, 1, (shape[0] // 3 + 3, shape[1] // 3 + 3)).astype(F32)
    g = np.repeat(np.repeat(g, 3, 0), 3, 1)[:shape[0], :shape[1]]
    return blur(g, 1)

HP_BEFORE_CHIPS = HP.copy()
if CHIPS > 0:
    # flakes broken off along the objects' outline, spread apart, on raised parts only
    gyE, gxE = np.gradient(EDGE)
    cand = np.argwhere((EDGE > 0) & (EDGE < 6 * px) & (HP > 0.002))   # just inside the outline
    rng.shuffle(cand)
    placed = []
    for (j, i) in cand:
        if len(placed) >= int(env('N_CHIPS', 22)): break
        if any((i - a) ** 2 + (j - b) ** 2 < (0.10 / px) ** 2 for a, b in placed): continue
        placed.append((i, j))
        cx, cy = to_frame(i, j)
        rot = math.degrees(math.atan2(-gyE[j, i], gxE[j, i])) + 90       # along the outline
        R = math.exp(rng.uniform(math.log(0.006), math.log(0.017))) * CHIPS
        f = 1.0 if rng.random() < 0.45 else rng.uniform(0.35, 0.6)       # some break right through
        chip(HP, cx, cy, R, f, rng.uniform(0.4, 0.6), rot, (rng.uniform(-0.12, 0.12), rng.uniform(-0.12, 0.12)))
    del gyE, gxE, cand
keep = np.where(HP_BEFORE_CHIPS > 2e-4, HP / np.maximum(HP_BEFORE_CHIPS, 1e-6), 1.0)
del HP_BEFORE_CHIPS
print('chips', round(time.time() - t_start, 1), 's')

# ---------------------------------------------------------------- 3. the cave wall: uneven stone

WALL_BIG = 0.0050 * fbm(0.30, 3)                                     # broad, gentle unevenness (everywhere)
WALL_SMALL = 0.0012 * fbm(0.045, 3) + 0.00010 * fbm(0.0025, 2)       # small bumps (only on and near the pot)

# ---------------------------------------------------------------- 4. pits (bopeng)

PIT = np.zeros((H, W), F32)
cluster = fbm(0.22, 2)
def pits(n, rmin, rmax, depth_ratio):
    made = 0
    for _ in range(int(n * 3)):
        if made >= n: break
        x, y = rng.uniform(-1, 1), rng.uniform(-HY, HY)
        ci, cj = to_px(x, y)
        if rng.random() > 0.35 + 0.65 * (0.5 + 0.5 * cluster[int(np.clip(cj, 0, H - 1)), int(np.clip(ci, 0, W - 1))]) ** 1.5:
            continue
        made += 1
        r = math.exp(rng.uniform(math.log(rmin), math.log(rmax)))
        if r < 0.5 * px: continue
        asp = rng.uniform(0.65, 1.0); rot = rng.uniform(0, math.pi)
        ext = r / px + 2
        i0, i1 = int(max(0, ci - ext)), int(min(W, ci + ext + 1))
        j0, j1 = int(max(0, cj - ext)), int(min(H, cj + ext + 1))
        if i1 <= i0 or j1 <= j0: continue
        sx, sy = X[j0:j1, i0:i1] - x, Y[j0:j1, i0:i1] - y
        u = (sx * math.cos(rot) + sy * math.sin(rot)) / r
        v = (-sx * math.sin(rot) + sy * math.cos(rot)) / (r * asp)
        ang = np.arctan2(v, u)
        wob = 1 + rng.uniform(0.05, 0.22) * np.cos(2 * ang + rng.uniform(0, 6.3)) + rng.uniform(0.0, 0.12) * np.cos(3 * ang + rng.uniform(0, 6.3))
        q = np.clip(1 - (u * u + v * v) / (wob * wob), 0, 1)
        bowl = -depth_ratio * rng.uniform(0.6, 1.3) * r * q ** 1.4
        PIT[j0:j1, i0:i1] = np.minimum(PIT[j0:j1, i0:i1], bowl)
pits(1900 * PITS, 0.0008, 0.0026, 0.42)
pits(650 * PITS, 0.0026, 0.0070, 0.30)
pits(140 * PITS, 0.0070, 0.0160, 0.17)
pits(24 * PITS, 0.0160, 0.0320, 0.08)
# eroded pockets: shallow, irregular hollows where the stone has weathered away
pocket = np.clip(fbm(0.03, 3) - 0.30, 0, None) * np.clip(0.4 + cluster, 0, 1)
PIT = PIT - 0.0035 * PITS * pocket ** 1.3
PIT = blur(PIT, 0.6) if W >= 4096 else PIT
print('pits', round(time.time() - t_start, 1), 's')

# ---------------------------------------------------------------- 5. hairline cracks
# v4 (fahmi: "more cracks, so it looks real"): a seeded generator, all in code.
CRACK_SEED = int(env('CRACK_SEED', 31))     # change for a different set
N_WALL_CRACKS = int(env('N_WALL_CRACKS', 8))  # long hairlines from the frame edges and corners
N_OBJ_CRACKS = int(env('N_OBJ_CRACKS', 7))    # shorter ones across the carved objects
WALL_CRACK_X = env('WALL_CRACK_X', 0.0)      # (> 0: the wall cracks stay inside |x| < this; a tiling wall's wrap stays clean)
CRACK_W = env('CRACK_W', 0.0006)            # half-width, frame units (1-2 px at 3840)
CRACK_D = env('CRACK_D', 0.00084)           # depth, frame units (v5: 0.6 x v4, clean hairlines)
CHIPS_PER = int(env('CRACK_CHIPS', 0))      # tiny chipped spots along each crack (v5: none)
# faces stay clean (frame units: x, y, radius): bust, warriors, medallion, Athena, victor, Nike, owl
FACES = [(-0.633, 0.148, 0.05), (-0.570, 0.36, 0.04), (-0.492, 0.367, 0.04), (0.422, 0.32, 0.05), (0.539, 0.289, 0.05),
         (-0.839, 0.073, 0.045), (0.755, -0.08, 0.04), (0.830, -0.005, 0.035), (0.531, -0.289, 0.04)]
def more_cracks():
    FACES_ = [(x * CS, y * CS, r * CS) for (x, y, r) in FACES]
    global CRK
    keep = CRK; CRK = np.zeros((H, W), F32)
    crng = np.random.default_rng(CRACK_SEED)
    for k in range(N_WALL_CRACKS):
        side = k % 4 if MODE != 'room' else 2 + k % 2
        if side == 0: x, y, a = crng.uniform(-0.95, 0.95), HY, -90
        elif side == 1: x, y, a = crng.uniform(-0.95, 0.95), -HY, 90
        elif side == 2: x, y, a = -1.0, crng.uniform(*((-0.45, 0.45) if MODE != 'room' else (-0.40, 0.25))), 0
        else: x, y, a = 1.0, crng.uniform(*((-0.45, 0.45) if MODE != 'room' else (-0.40, 0.25))), 180
        if MODE != 'room' and crng.random() < 0.3:                  # some start in a corner
            x, y = (crng.choice([-1, 1]) * 0.99, crng.choice([-1, 1]) * HY * 0.98)
            a = math.degrees(math.atan2(-y, -x))
        if WALL_CRACK_X > 0: x, y, a = crng.uniform(-0.8, 0.8) * WALL_CRACK_X, crng.uniform(-0.8, 0.8) * HY, crng.uniform(0, 360)
        crack(x, y, math.radians(a + crng.uniform(-35, 35)), crng.uniform(0.16, 0.42), CRACK_W, CRACK_D * 0.7, branches=2)
    if WALL_CRACK_X > 0: CRK = CRK * (1 - smoothstep(WALL_CRACK_X - 0.05, WALL_CRACK_X, np.abs(X))).astype(F32)   # (fade out before the wrap)
    wall_part = CRK.copy()                                         # the wall's own cracks (stay on the plain wall)
    obj = np.argwhere(EDGE > 0.012)
    for k in range(N_OBJ_CRACKS if len(obj) else 0):   # (room: no objects to crack)
        j, i = obj[crng.integers(len(obj))]
        x, y = to_frame(i, j)
        crack(x, y, math.radians(crng.uniform(0, 360)), crng.uniform(0.06, 0.16), CRACK_W * 1.2, CRACK_D, branches=1)
    new = CRK * RISE if MAPPED else wall_part + (CRK - wall_part) * RISE   # cracks on the objects rise with them (v7-reveal: all of them, with the front)
    CRK = keep
    # tiny chipped spots along the new cracks
    along = np.argwhere(new < -0.5 * CRACK_D * 0.7)
    for _ in range(min(len(along), CHIPS_PER * (N_WALL_CRACKS + N_OBJ_CRACKS))):
        j, i = along[crng.integers(len(along))]
        r = crng.uniform(1.2, 3.0); R = int(r) + 2
        j0, j1, i0, i1 = max(0, j - R), min(H, j + R + 1), max(0, i - R), min(W, i + R + 1)
        yy_, xx_ = np.mgrid[j0:j1, i0:i1]
        d = np.hypot(yy_ - j, xx_ - i) / r
        new[j0:j1, i0:i1] = np.minimum(new[j0:j1, i0:i1], -CRACK_D * 1.2 * np.clip(1 - d * d, 0, 1))
    # off the faces and off the carved words, so everything stays readable
    protect = np.zeros((H, W), F32)
    for (fx, fy, fr) in (FACES_ if MODE not in ('room', 'column') else []):   # (room: no faces to keep clear)
        protect = np.maximum(protect, 1 - smoothstep(fr * 0.8, fr * 1.2, np.hypot(X - fx, Y - fy)))
    words = load_hero('words')
    protect = np.maximum(protect, np.clip(blur(words, 6 * W / 3840) * 4, 0, 1))
    global CRACK_LINE                                                    # for the dirt that settles in the cracks
    CRACK_LINE = np.clip(-blur(new * (1 - protect), 0.6) / (CRACK_D * 0.6), 0, 1).astype(F32)
    return (new * (1 - protect)).astype(F32)

CRK = np.zeros((H, W), F32)
def crack(x, y, ang, length, w0, depth, branches=2, level=0):
    step = 0.004; a = ang; pts = [(x, y)]; L = 0.0
    while L < length:
        a += rng.normal(0, 0.30)
        a = a * 0.80 + ang * 0.20
        s = step * rng.uniform(0.6, 1.4)
        x += s * math.cos(a); y += s * math.sin(a); L += s
        pts.append((x, y))
    n = len(pts)
    for k in range(n - 1):
        t = k / max(n - 1, 1)
        w = w0 * (1 - 0.75 * t ** 0.8)
        dep = depth * (1 - 0.6 * t)
        (ax, ay), (bx, by) = pts[k], pts[k + 1]
        pad = w * 3 + 2 * px
        x0, x1 = min(ax, bx) - pad, max(ax, bx) + pad
        y0, y1 = min(ay, by) - pad, max(ay, by) + pad
        i0, j1 = to_px(x0, y0); i1, j0 = to_px(x1, y1)
        i0, i1 = int(max(0, i0)), int(min(W, i1 + 1)); j0, j1 = int(max(0, j0)), int(min(H, j1 + 1))
        if i1 <= i0 or j1 <= j0: continue
        qx, qy = X[j0:j1, i0:i1] - ax, Y[j0:j1, i0:i1] - ay
        ex, ey = bx - ax, by - ay
        hh = np.clip((qx * ex + qy * ey) / max(ex * ex + ey * ey, 1e-12), 0, 1)
        d = np.hypot(qx - ex * hh, qy - ey * hh)
        wd = max(w, 0.45 * px)
        g = -dep * (1 - smoothstep(0, wd, d)) - 0.15 * dep * (1 - smoothstep(wd, 3 * wd, d))
        CRK[j0:j1, i0:i1] = np.minimum(CRK[j0:j1, i0:i1], g)
    for _ in range(branches):
        k = int(rng.uniform(0.15, 0.7) * (n - 1))
        bx, by = pts[k]
        crack(bx, by, ang + rng.choice([-1, 1]) * rng.uniform(0.5, 1.0), length * rng.uniform(0.15, 0.35),
              w0 * 0.6, depth * 0.7, branches=1 if level == 0 else 0, level=level + 1)

D = 0.0013 * CRACKS
SK = 0.75 * CS                                                 # the sketch's share of the frame width
crack(0.625 * SK, 0.56 * SK, math.radians(-100), 0.38 * SK, 0.0009, D)   # down through the medallion
crack(-0.70 * SK, -0.66 * SK, math.radians(72), 0.34 * SK, 0.0009, D)   # up into the olive trunk
crack(0.93 * SK, -0.66 * SK, math.radians(115), 0.22 * SK, 0.0008, D)   # the owl's rock
crack(0.05 * SK, 0.60 * SK, math.radians(-78), 0.12 * SK, 0.0007, D * 0.8)   # top key band
crack(0.36 * SK, -0.62 * SK, math.radians(62), 0.12 * SK, 0.0007, D * 0.8)   # bottom key band
crack(-0.95 * SK, 0.10 * SK, math.radians(-25), 0.16 * SK, 0.0007, D * 0.8)  # the bust
crack(-0.82 * SK, 0.62 * SK, math.radians(-60), 0.18 * SK, 0.0007, D * 0.8)  # the warrior panel
if env('COLUMNS', 0) == 2:                                                  # only with the ruined columns
    crack(0.80, 0.30, math.radians(-75), 0.16, 0.0007, D * 0.8)               # down the right column
    crack(-0.86, -0.36, math.radians(80), 0.12, 0.0007, D * 0.8)              # up the left column's stump
print('cracks', round(time.time() - t_start, 1), 's')

# ---------------------------------------------------------------- the whole surface

# the open wall stays clean; the pot keeps all its texture and damage
NEAR = smoothstep(-0.006, -0.001, EDGE)                              # 1 on the pot and its soft edge, 0 on the open wall
NEAR = NEAR * RISE                                                   # v5-rise: the honed object finish and small bumps rise too
WALL = WALL_BIG + NEAR * WALL_SMALL
SIDEM = np.load(os.path.join(HERE, 'work', 'hero_side.npy')).astype(F32) if os.path.exists(os.path.join(HERE, 'work', 'hero_side.npy')) else np.zeros((H, W), F32)
SIDEM = SIDEM if SIDEM.shape == (H, W) else np.zeros((H, W), F32)    # v5: the side figures (edge clean-up applies only there)
if MODE == 'column': SIDEM = load_hero('side')                       # (column: the side figures' edge rules)
EB = env('EDGE_BAND', 6)                                            # px of clean band at the outline
PIT = PIT * (smoothstep(0.0, 0.004, EDGE) * (1 - SIDEM) + smoothstep(EB * px, EB * px + 0.004, EDGE) * SIDEM)   # v2 rule on the core, v4 edge band on the side figures
CRK = CRK * smoothstep(-0.050, -0.006, EDGE)                         # cracks fade out just past the pot
PIT = PIT * RISE; CRK = CRK * RISE                                   # v5-rise: the objects' pits and cracks rise with them
CRK = CRK + more_cracks()                                           # v4: an old wall's cracks (seeded, tunable)
# (the solid coins, 26 Nov: work/col_NAME_clean.npy, from make_coin_height.py SOLID=1) inside the coin's inner ring no
# pits, cracks, small bumps or grain: a clean, honed field and motif; the rim keeps all of today's stone (the same seeds)
CLEAN = load_hero('clean') if MODE == 'column' and os.path.exists(os.path.join(HERE, 'work', 'col_%s_clean.npy' % os.environ.get('COLUMN', ''))) else None
if CLEAN is not None:
    PIT = PIT * (1 - CLEAN); CRK = CRK * (1 - CLEAN); WALL = WALL_BIG + (WALL - WALL_BIG) * (1 - CLEAN)
if os.environ.get('SAVE_CRACKS'): np.save(os.path.join(OUT, 'cracks.npy'), CRK)   # (the showcase panels: their fracture map follows these)
SHAPE = (HP + WALL + PIT + CRK).astype(F32)                          # the carved shape
# ---- (fork, fahmi Nov 26: the About plaque's moss as relief, make_mossplaque.py -> work/NAME_moss.npz on the panel's
# grid, saved at the bake's size) its height added to the shape, so the bake lights real cushions, tufts and ferns; under it the stone's
# own small detail is calmed; its albedo laid over the stone's before the render (Moss.over, linear: a = stone*k + c)
_mz = np.load(os.path.join(HERE, 'work', '%s_moss.npz' % os.environ['COLUMN']))
_wj = json.load(open(os.path.join(HERE, 'work', 'col_%s.json' % os.environ['COLUMN'])))
def _place(a, fill=0.0):                                            # (the npz is at the bake's size: the panel's columns)
    a = np.asarray(a, F32)
    if a.shape != (H, _wj['w']): raise SystemExit('work/NAME_moss.npz is %s, not %s' % (a.shape, (H, _wj['w'])))
    out = np.full((H, W), fill, F32); out[:, _wj['x0']:_wj['x0'] + _wj['w']] = a; return out
_mh = _mz['h'].astype(F32); _cap = env('MOSS_CAP', 1.8); _mh = np.where(_mh > _cap, _cap + 0.25 * (_mh - _cap), _mh)   # (ferns stand, not tower)
MOSS_H = _place(_mh) * env('MOSS_K', 0.0045)
MOSS_COV = _place(_mz['cover'])
MOSS_KK = _place(_mz['k'], 1.0)
MOSS_C = np.dstack([_place(_mz['c'][..., i]) for i in range(3)])
del _mz, _mh
SHAPE = (SHAPE + MOSS_H).astype(F32)
print('moss: relief max %.4f frame units (shape max %.4f), cover %.1f%% of the frame' % (float(MOSS_H.max()), float(SHAPE.max()), 100 * float((MOSS_COV > 0.5).mean())))
stone.LOOK['grime'] = env('STONE_GRIME', 0.45)                       # light dirt in the hollows, so the pot reads smooth
stone.LOOK['tool'] = env('STONE_TOOL', 0.0)                          # no chisel lines on the honed wall
FINISH = NEAR * env('STONE_FINISH', 0.8) + (1 - NEAR) * ((1 - (1 - env('WALL_FINISH', 0.87)) * RISE) if MAPPED else env('WALL_FINISH', 0.87))   # honed pot, faint honed wall
METAL_GRAIN = env('METAL_GRAIN', 0.25)                                                   # share of B's weathered surface the metal shows (as in B)
STONE = stone.Stone(W, H, px).make(SHAPE, breaks=CHIPMASK, inside=np.clip(EDGE / (8 * px), 0, 1), finish=FINISH)   # the stone's own surface and colour
del FINISH, NEAR
calm = 1 - 0.85 * (1 - smoothstep(0.0, EB * px, np.abs(EDGE))) * SIDEM   # v5: edge band calmed on the side figures only (core as v2)
for _k in ('height', 'damage', 'surface'):
    STONE[_k] = STONE[_k] * calm * (1 - CLEAN if CLEAN is not None else 1) * (1 - env('MOSS_CALM', 0.85) * MOSS_COV)   # (fork: calmer under the moss)
HF = (SHAPE + STONE['height']).astype(F32)
MHF = (SHAPE + STONE['damage']).astype(F32)                         # the polished surface the metal shows
del SHAPE
print('stone', round(time.time() - t_start, 1), 's')
HMIN, HMAX = float(HF.min()), float(HF.max())
print('height field min %.4f max %.4f' % (HMIN, HMAX), round(time.time() - t_start, 1), 's')

gx = np.zeros_like(HF); gy = np.zeros_like(HF)
gx[:, 1:-1] = (HF[:, 2:] - HF[:, :-2]) / (2 * px)
gy[1:-1, :] = (HF[:-2, :] - HF[2:, :]) / (2 * px)
gx[:, 0] = gx[:, 1]; gx[:, -1] = gx[:, -2]; gy[0] = gy[1]; gy[-1] = gy[-2]
N = np.stack([-gx, -gy, np.ones_like(HF)], -1)
N /= np.linalg.norm(N, axis=-1, keepdims=True)
del gx, gy

# the same for the metal's polished surface, plus a quarter of B's weathered surface,
# so the metal looks just like B's while the stone around it is cleaner
MN = (MHF + METAL_GRAIN * STONE['surface']).astype(F32)
gx = np.zeros_like(MN); gy = np.zeros_like(MN)
gx[:, 1:-1] = (MN[:, 2:] - MN[:, :-2]) / (2 * px)
gy[1:-1, :] = (MN[:-2, :] - MN[2:, :]) / (2 * px)
gx[:, 0] = gx[:, 1]; gx[:, -1] = gx[:, -2]; gy[0] = gy[1]; gy[-1] = gy[-2]
NM = np.stack([-gx, -gy, np.ones_like(MN)], -1)
NM /= np.linalg.norm(NM, axis=-1, keepdims=True)
del gx, gy, MN

scale = W / 4096
cav = (blur(MHF, 6 * scale) - MHF) * 0.6 + (blur(MHF, 30 * scale) - MHF) * 0.4
fold = np.clip(1 - cav / 0.0035, 0.2, 1)
outline = smoothstep(-0.5 * px, 0.5 * px, EDGE)
mask = outline * smoothstep(0.15, 0.4, keep)

# stone colour: clean white stone from the stone recipe (WHITE=0 gives B's warm cream)
WHITE = env('WHITE', 1.0)
ALB = env('ALBEDO', 0.84)
tone = STONE['tone'] / float(np.median(STONE['tone']))
if MODE in ('room', 'column'):        # the grain at the dark level, per band: fine speckle, mid grain, broad mottle
    _r = W / 2880 if MODE == 'column' else 1                         # (column: the same bands on screen as the room)
    _d = tone - 1; _m = blur(_d, 4 * _r); _b = blur(_d, 24 * _r)
    if MODE == 'column' and env('COL_OBJ_BAND', 1) > 0:   # the room's strong gain is for the plain wall; on the column (and 16 px round it)
        _w = smoothstep(-16 * px, 0.0, EDGE)   # the stone keeps its own variation, only COL_OBJ_GRAIN times stronger
        _d = _d * (1 - _w) + _w * (env('COL_OBJ_GRAIN', 2.0) / env('ROOM_GRAIN', 1.0)) * _d / env('ROOM_FINE', 1.0); _m = _m * (1 - _w); _b = _b * (1 - _w)
    tone = np.clip(1 + env('ROOM_GRAIN', 1.0) * (env('ROOM_FINE', 1.0) * (_d - _m) + env('ROOM_MID', 1.0) * (_m - _b)
                                               + env('ROOM_BROAD', 1.0) * _b), 0.2, None)
if CLEAN is not None:                 # (the solid coins: the colour's grain calmed inside the inner ring too)
    tone = tone + CLEAN * env('CLEAN_TONE', 0.9) * (float(np.median(tone[CLEAN > 0.5])) - tone)
rim = 1 - smoothstep(env('RIM_W0', 0) * px, env('RIM_W', 5) * px, np.abs(EDGE))   # a few px either side of the outline (full to RIM_W0, gone at RIM_W px)
if env('RIM_LF', 0) > 0:              # (room columns) wash only the broad dirt at the foot, keep the grain: the clean
    rim = rim * smoothstep(0.0, 2 * px, -EDGE) + (1 - smoothstep(0.0, 5 * px, np.abs(EDGE)))   # band outside the outline, plus the hero's 5 px
    _lf = blur(tone, env('RIM_LF', 20) * W / 4096)
    tone = tone + np.clip(rim, 0, 1) * np.clip(np.median(tone) - _lf, 0, None) * env('RIM_CLEAN', 0.85)
else:
    tone = tone + rim * np.clip(1.0 - tone, 0, None) * env('RIM_CLEAN', 0.85)   # dirt there is mostly washed off
if 'CRACK_LINE' in globals(): tone = tone * (1 - env('CRACK_DIRT', 0.0) * CRACK_LINE)   # v4: a little dirt settles in the cracks
ALBEDO_RGB = stone.colour(tone, STONE['warm'], ALB, WHITE)
if MODE in ('room', 'column'):        # the soft top light: a smooth falloff from the top of the wall to the bottom
    ALBEDO_RGB = ALBEDO_RGB * (1 + env('ROOM_FALLOFF', 0.0) * (1 - 2 * smoothstep(-HY, HY, -Y)) - env('ROOM_FALLOFF_X', 0.0) * X)[..., None]   # (and left to right)
if MODE == 'column':                  # the carving a little lighter than the wall (COL_LIFT), so it reads at the dark level
    ALBEDO_RGB = ALBEDO_RGB * (1 + (env('COL_LIFT', 1.0) - 1) * smoothstep(-2 * px, 6 * px, EDGE))[..., None]
del STONE, tone

COLBOX = None
if MODE == 'column':                  # the column's box: its outline plus 64 px of wall, full height, even width
    _c = np.nonzero((EDGE > -64 * px).any(0))[0]
    _c = _c if len(_c) else np.array([0, W - 2])           # (nothing carved: the whole frame)
    _x0 = int(_c[0]) // 2 * 2; _x1 = min(W, (int(_c[-1]) + 2) // 2 * 2)
    COLBOX = (_x0, 0, _x1, H) if os.environ.get('COLUMN') != 'room' else (0, 0, W, H)   # (the room: the whole frame)
    if os.environ.get('COL_FULL'): COLBOX = (0, 0, W, H)   # (the contact section's tiling mural: the whole frame too)
def write_png(path, arr, bits=8):
    """arr: H x W (grey) or H x W x 3, values 0..1."""
    if COLBOX: arr = arr[COLBOX[1]:COLBOX[3], COLBOX[0]:COLBOX[2]]
    a = np.clip(arr, 0, 1)
    rng_ = np.random.default_rng(1)
    if bits == 8:
        a = np.floor(a * 255 + rng_.random(a.shape)).clip(0, 255).astype('>u1')
    else:
        a = np.round(a * 65535).astype('>u2')
    h, w = a.shape[:2]
    ch = 1 if a.ndim == 2 else a.shape[2]
    color = {1: 0, 3: 2}[ch]
    raw = b''.join(b'\x00' + a[i].tobytes() for i in range(h))
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n')
        f.write(chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, bits, color, 0, 0, 0)))
        f.write(chunk(b'IDAT', zlib.compress(raw, 6)))
        f.write(chunk(b'IEND', b''))

write_png(os.path.join(OUT, 'normal.png'), N * 0.5 + 0.5)
write_png(os.path.join(OUT, 'shape.png'), NM * 0.5 + 0.5)
del NM
write_png(os.path.join(OUT, 'height.png'), (np.clip(MHF, HMIN, HMAX) - HMIN) / max(HMAX - HMIN, 1e-6), bits=16)   # the polished shape, so the metal edge follows the carving
del MHF
write_png(os.path.join(OUT, 'fold.png'), fold)
write_png(os.path.join(OUT, 'mask.png'), np.round(mask * 255) / 255)
with open(os.path.join(OUT, 'relief.json'), 'w') as f:
    json.dump({'width': W, 'height': H, 'frame': [2.0, FH], 'aspect': W / H, 'heightMin': HMIN, 'heightScale': HMAX - HMIN, **({'box': COLBOX} if COLBOX else {})}, f, indent=2)
print('maps written', round(time.time() - t_start, 1), 's')

# ---------------------------------------------------------------- Blender scene

if not bpy.app.background:
    raise SystemExit('Run headless: blender -b -P make_hero.py -- OUT_DIR')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# mesh: the same height field at mesh resolution (fine detail comes from the normal map)
gxs = -1 + np.arange(GW + 1) * 2 / GW
gys = -HY + np.arange(GH + 1) * FH / GH
pi_, pj_ = (gxs + 1) / px - 0.5, (HY - gys) / px - 0.5
def lerp_idx(p, n):
    p = np.clip(p, 0, n - 1); i = np.minimum(np.floor(p).astype(int), n - 2); return i, (p - i).astype(F32)
ii, fx = lerp_idx(pi_, W); jj, fy = lerp_idx(pj_, H)
Arow = HF[:, ii] * (1 - fx) + HF[:, ii + 1] * fx
GZ = Arow[jj] * (1 - fy)[:, None] + Arow[jj + 1] * fy[:, None]
del Arow
GX, GY = np.meshgrid(gxs, gys)
nv = (GW + 1) * (GH + 1)
co = np.stack([GX, GY, GZ], -1).reshape(-1).astype(np.float32)
qi, qj = np.meshgrid(np.arange(GW), np.arange(GH))
a0 = (qj * (GW + 1) + qi).reshape(-1)
quads = np.stack([a0, a0 + 1, a0 + GW + 2, a0 + GW + 1], -1).reshape(-1).astype(np.int32)
nf = GW * GH
me = bpy.data.meshes.new('hero')
me.vertices.add(nv)
me.vertices.foreach_set('co', co)
me.loops.add(nf * 4)
me.loops.foreach_set('vertex_index', quads)
me.polygons.add(nf)
me.polygons.foreach_set('loop_start', np.arange(0, nf * 4, 4, dtype=np.int32))
if 'loop_total' in me.polygons.bl_rna.properties and not me.polygons.bl_rna.properties['loop_total'].is_readonly:
    me.polygons.foreach_set('loop_total', np.full(nf, 4, np.int32))
me.update(calc_edges=True)
me.validate()
try: me.shade_smooth()
except AttributeError: me.polygons.foreach_set('use_smooth', np.ones(nf, bool))
ob = bpy.data.objects.new('Hero', me); scene.collection.objects.link(ob)
del co, quads, GX, GY, GZ
print('mesh', nv, 'verts', round(time.time() - t_start, 1), 's')

def make_image(name, rgb, non_color):
    img = bpy.data.images.new(name, W, H, alpha=True, float_buffer=True)
    if non_color:
        img.colorspace_settings.name = 'Non-Color'
    pix = np.ones((H, W, 4), np.float32)
    pix[..., :3] = rgb[::-1]                       # Blender rows start at the bottom
    img.pixels.foreach_set(pix.reshape(-1))
    return img

_med = float(np.median(ALBEDO_RGB[MOSS_COV > 0.5].mean(-1))) if (MOSS_COV > 0.5).any() else 0
ALBEDO_RGB = ALBEDO_RGB * MOSS_KK[..., None] + env('MOSS_ALB', 0.35) * MOSS_C    # (fork: the moss's albedo over the stone's)
print('moss albedo: stone under it %.4f, moss median %.4f (x%.1f)' % (_med, float(np.median(ALBEDO_RGB[MOSS_COV > 0.5].mean(-1))), float(np.median(ALBEDO_RGB[MOSS_COV > 0.5].mean(-1))) / max(_med, 1e-6)))
del MOSS_KK, MOSS_C
img_albedo = make_image('Albedo', ALBEDO_RGB.astype(np.float32), False)
img_normal = make_image('Normal', (N * 0.5 + 0.5).astype(np.float32), True)
del ALBEDO_RGB, N

# stone: one material for wall and pot, colour and fine shape from the maps
mat = bpy.data.materials.new('Stone'); mat.use_nodes = True
nt = mat.node_tree; b = nt.nodes['Principled BSDF']
b.inputs['Roughness'].default_value = 0.95
b.inputs['Specular IOR Level'].default_value = 0.10
tc = nt.nodes.new('ShaderNodeTexCoord')
mp = nt.nodes.new('ShaderNodeMapping'); mp.vector_type = 'POINT'
mp.inputs['Scale'].default_value = (0.5, 1.0 / FH, 1.0)
mp.inputs['Location'].default_value = (0.5, 0.5, 0.0)
nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
ta = nt.nodes.new('ShaderNodeTexImage'); ta.image = img_albedo; ta.extension = 'EXTEND'; ta.interpolation = 'Linear'
tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = img_normal; tn.extension = 'EXTEND'; tn.interpolation = 'Linear'
nt.links.new(mp.outputs['Vector'], ta.inputs['Vector'])
nt.links.new(mp.outputs['Vector'], tn.inputs['Vector'])
nm = nt.nodes.new('ShaderNodeNormalMap'); nm.space = 'OBJECT'
nt.links.new(tn.outputs['Color'], nm.inputs['Color'])
nt.links.new(ta.outputs['Color'], b.inputs['Base Color'])
nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
me.materials.append(mat)

# light: soft sun from the top left but close to the front, no cast shadows, plus an even fill
sun_d = np.array([-0.55, 0.62, env('SUN_Z', 1.6)]); sun_d /= np.linalg.norm(sun_d)
ld = bpy.data.lights.new('Key', 'SUN'); ld.energy = env('KEY', 1.32); ld.angle = math.radians(env('SUN_ANGLE', 30))
if hasattr(ld, 'use_shadow'): ld.use_shadow = env('SHADOW', 0) > 0
if hasattr(ld, 'cycles') and hasattr(ld.cycles, 'cast_shadow'): ld.cycles.cast_shadow = env('SHADOW', 0) > 0
for k, v in (('use_shadow_jitter', True), ('shadow_jitter_overblur', 10.0)):
    if hasattr(ld, k): setattr(ld, k, v)
lo = bpy.data.objects.new('Key', ld); scene.collection.objects.link(lo)
d = -sun_d
lo.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(-d[0], d[1]))

world = bpy.data.worlds.new('World'); scene.world = world; world.use_nodes = True
bg = world.node_tree.nodes['Background']
FILL = env('FILL', 0.59)
bg.inputs['Color'].default_value = (FILL, FILL * (0.99 + 0.01 * WHITE), FILL * (0.97 + 0.03 * WHITE), 1); bg.inputs['Strength'].default_value = 1.0

cd = bpy.data.cameras.new('Cam'); cd.type = 'ORTHO'; cd.ortho_scale = 2.0; cd.sensor_fit = 'HORIZONTAL'
cd.clip_start = 0.01; cd.clip_end = 10
cam = bpy.data.objects.new('Cam', cd); scene.collection.objects.link(cam)
cam.location = (0, 0, 3); cam.rotation_euler = (0, 0, 0)
scene.camera = cam

r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
scene.view_settings.view_transform = 'Standard'
scene.view_settings.look = 'None'
scene.view_settings.exposure = env('EXPO', 0.0)
if ENGINE == 'CYCLES':
    r.engine = 'CYCLES'; scene.cycles.device = 'CPU'
    scene.cycles.samples = int(env('SAMPLES', 64)); scene.cycles.use_denoising = True
else:
    r.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in r.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
    ee = scene.eevee
    for k, v in (('taa_render_samples', int(env('SAMPLES', 128))), ('use_shadows', True), ('use_raytracing', True),
                 ('shadow_ray_count', 4), ('shadow_step_count', 16), ('use_fast_gi', True), ('fast_gi_distance', env('FAST_GI_DIST', 0.3)),
                 ('shadow_resolution_scale', 1.0)):
        if hasattr(ee, k):
            try: setattr(ee, k, v)
            except Exception as e: print('skip', k, e)
if COLBOX:                            # (column: only its box is rendered)
    r.use_border = True; r.use_crop_to_border = True
    r.border_min_x, r.border_max_x = COLBOX[0] / W, COLBOX[2] / W
    r.border_min_y, r.border_max_y = 1 - COLBOX[3] / H, 1 - COLBOX[1] / H
r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 94
r.filepath = os.path.join(OUT, 'plaster.jpg')
t = time.time(); bpy.ops.render.render(write_still=True)
print('rendered plaster.jpg with', r.engine, round(time.time() - t, 1), 's')
print('done', OUT, round(time.time() - t_start, 1), 's')
