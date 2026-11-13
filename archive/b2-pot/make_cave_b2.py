# Greek pot, Variant B2: Variant B with a clean, honed stone surface. The stone recipe
# (stone.py) runs with finish 0.8, so the sandy grain, stains and flecks are only a faint
# trace, while the cracks, holes and chipped edges stay. The metal keeps B's look.
# The wall around the pot is clean and smooth: no pits, patches, grain or small bumps,
# and the cracks run only on the pot, fading out just past its edge. The stone is clean
# white with only light dirt in the hollows, so the pot reads smooth, and the wall has a
# faint honed finish (fine grain, no spots).
# Everything is one height field, so the stone render and the maps for the live
# torch light line up pixel for pixel, and the metal shows the same damage.
#
# Run:  blender -b -P make_cave_b2.py -- OUT_DIR [final|preview|quick]
#   final = 4096 x 2048, preview = 2048 x 1024, quick = 1024 x 512
#   ENGINE=CYCLES switches the stone render from Eevee to Cycles.
#   STONE_FINISH=0.8 sets how clean the pot's stone is (0 = as weathered as B, 1 = no grain at all).
#   WALL_FINISH=0.87 does the same for the open wall around the pot (1 = no grain at all).
#   STONE_GRIME=0.45 how much dirt sits in the hollows. WHITE=1 clean white stone (0 = B's warm cream).
#
# Writes into OUT_DIR:
#   plaster.jpg  the stone relief, straight on, soft light from the top left
#   normal.png   surface direction, RGB = n * 0.5 + 0.5 (x right, y up, z out of the wall)
#   shape.png    the same for the polished surface the metal shows (carving, damage and B's faint grain)
#   height.png   height, 16-bit grey, 0 = relief.json heightMin, 1 = heightMin + heightScale
#   fold.png     crease shade, white = open surface, darker in pits, cracks and folds
#   mask.png     the pot, white (chipped-off bits are left out)
#   relief.json  sizes the page needs

import bpy, math, sys, os, time, json, zlib, struct
import numpy as np
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.getcwd(), os.getcwd()]
import stone                      # the reusable stone recipe, stone.py next to this script

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0] if argv else 'cave')
MODE = argv[1] if len(argv) > 1 else 'final'
os.makedirs(OUT, exist_ok=True)

W, H = {'final': (4096, 2048), 'preview': (2048, 1024), 'quick': (1024, 512)}[MODE]
GW, GH = {'final': (2048, 1024), 'preview': (2048, 1024), 'quick': (1024, 512)}[MODE]  # mesh cells
ENGINE = os.environ.get('ENGINE', 'EEVEE').upper()
env = lambda k, d: float(os.environ.get(k, d))

# Frame: x from -1 to 1, y from -0.5 to 0.5 (y up). Heights in the same units.
POT_SCALE = 0.80      # pot units to frame units (pot is 0.89 tall -> 0.71 of the frame)
POT_BASE_Y = -0.355   # where the foot sits
K_BASE = env('K_BASE', 0.10)      # depth kept from the round body (v2: 0.20)
K_DETAIL = env('K_DETAIL', 0.50)  # depth kept from fluting and the key band (v2: 0.65)
BEVEL = env('BEVEL', 0.8)         # edge steepness where the pot meets the wall (v2: 2.5, v3: 1.2)
WEAR = env('WEAR', 1.0)           # how worn the carving is
PITS = env('PITS', 1.0)           # how many pits
CRACKS = env('CRACKS', 1.0)       # crack depth
CHIPS = env('CHIPS', 1.0)         # 0 turns the chipped edges off
SEED = int(env('SEED', 11))

t_start = time.time()
px = 2.0 / W                       # frame units per pixel
F32 = np.float32

# ---------------------------------------------------------------- pot outline (same as v2)

def profile_outer():
    pts = []
    def seg(z0, z1, f, n):
        for i in range(n):
            t = i / n
            pts.append((z0 + (z1 - z0) * t, f(t)))
    seg(0.000, 0.012, lambda t: 0.205 + 0.005 * t, 4)
    seg(0.012, 0.075, lambda t: 0.21 + 0.028 * math.sin(math.pi * t), 26)
    seg(0.075, 0.095, lambda t: 0.205 - 0.03 * t, 8)
    seg(0.095, 0.150, lambda t: 0.175 - 0.055 * math.sin(math.pi * t * 0.5), 18)
    seg(0.150, 0.170, lambda t: 0.12 + 0.018 * math.sin(math.pi * t), 10)
    seg(0.170, 0.560, lambda t: 0.125 + 0.245 * (1 - (1 - t) ** 2.2), 140)
    seg(0.560, 0.585, lambda t: 0.370 + 0.012 * math.sin(math.pi * t), 12)
    seg(0.585, 0.745, lambda t: 0.370 + 0.012 * t, 90)
    seg(0.745, 0.770, lambda t: 0.382 + 0.012 * math.sin(math.pi * t), 12)
    seg(0.770, 0.860, lambda t: 0.382 + 0.075 * t ** 1.6, 40)
    for i in range(48):
        a = -math.pi / 2 + math.pi * i / 47
        pts.append((0.875 + 0.016 * math.sin(a), 0.457 + 0.016 * math.cos(a)))
    return pts

def envelope(n=6000):
    p = np.array(profile_outer())
    zs = np.linspace(0, p[:, 0].max(), n)
    r = np.zeros(n)
    for (z0, r0), (z1, r1) in zip(p[:-1], p[1:]):
        lo, hi = sorted((z0, z1))
        sel = (zs >= lo) & (zs <= hi)
        if hi - lo < 1e-9:
            r[sel] = np.maximum(r[sel], max(r0, r1)); continue
        t = (zs[sel] - z0) / (z1 - z0)
        r[sel] = np.maximum(r[sel], r0 + (r1 - r0) * t)
    return zs, r

ZS, RS = envelope()
Z_TOP = ZS[-1]

def greek_key(width_units, height_units, px_=24):
    Wk, Hk = width_units * px_, height_units * px_
    m = np.zeros((Hk, Wk), np.float32)
    def bar(x0, y0, x1, y1):
        xa, xb = sorted((x0, x1)); ya, yb = sorted((y0, y1))
        c0, c1 = int(xa * px_), int((xb + 1) * px_)
        r0, r1 = int(ya * px_), int((yb + 1) * px_)
        cols = np.arange(c0, c1) % Wk
        m[Hk - min(r1, Hk):Hk - r0, cols] = 1.0
    for o in range(0, width_units, 8):
        bar(o + 0, 1, o + 8, 1); bar(o + 0, 1, o + 0, 7); bar(o + 0, 7, o + 6, 7)
        bar(o + 6, 7, o + 6, 3); bar(o + 2, 3, o + 6, 3); bar(o + 2, 3, o + 2, 5)
        bar(o + 2, 5, o + 4, 5)
    k = max(1, px_ // 4)                     # softer than v2: worn edges
    for axis in (0, 1):
        acc = np.zeros_like(m)
        for d in range(-k, k + 1):
            acc += np.roll(m, d, axis=axis)
        m = acc / (2 * k + 1)
    return m

KEY_REPEATS = 14
KEY = greek_key(8 * KEY_REPEATS, 9)

def sample_key(u, v):
    Hk, Wk = KEY.shape
    x = (u % 1.0) * Wk
    y = np.clip((1 - v) * (Hk - 1), 0, Hk - 1)
    x0 = np.floor(x).astype(int) % Wk; x1 = (x0 + 1) % Wk; fx = x - np.floor(x)
    y0 = np.floor(y).astype(int); y1 = np.minimum(y0 + 1, Hk - 1); fy = y - y0
    a = KEY[y0, x0] * (1 - fx) + KEY[y0, x1] * fx
    b = KEY[y1, x0] * (1 - fx) + KEY[y1, x1] * fx
    return a * (1 - fy) + b * fy

def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)

def pot(x, y):
    """Pot height above the wall at frame points (x, y), and the signed outline distance."""
    xp = x / POT_SCALE
    z = (y - POT_BASE_Y) / POT_SCALE
    r0 = np.interp(np.clip(z, 0, Z_TOP), ZS, RS)
    edge = np.minimum(np.minimum(r0 - np.abs(xp), z), Z_TOP - z)
    inside = edge > 0
    s = np.clip(xp / np.maximum(r0, 1e-6), -1, 1)
    th = np.arcsin(s)
    c = np.sqrt(np.maximum(0, 1 - s * s))
    zz = np.clip(z, 0, Z_TOP)
    a = np.minimum(1.0, np.minimum((zz - 0.20) / 0.06, (0.545 - zz) / 0.06))
    w = np.where((zz > 0.20) & (zz < 0.545), np.clip(a, 0, 1) ** 2 * (3 - 2 * np.clip(a, 0, 1)), 0)
    lobe = np.abs(np.cos(12 * th)) ** 0.7
    detail = 0.016 * w * lobe * (0.35 + 0.65 * (zz - 0.2) / 0.345)
    band = (zz >= 0.597) & (zz <= 0.733)
    v = np.clip((zz - 0.597) / 0.136, 0, 1)
    detail = detail + np.where(band, 0.0075 * sample_key(th / (2 * math.pi) + 0.5 / KEY_REPEATS, v), 0)
    body = K_BASE * r0 * c
    body = smin(body, BEVEL * np.maximum(edge, 0), 0.012)
    fine = K_DETAIL * detail * c * smoothstep(0.0, 0.02, edge)
    h = np.where(inside, np.maximum(body + fine, 0), 0.0) * POT_SCALE
    return h.astype(F32), (edge * POT_SCALE).astype(F32)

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
    return (x + 1) / px - 0.5, (0.5 - y) / px - 0.5

def to_frame(i, j):
    return -1 + (i + 0.5) * px, 0.5 - (j + 0.5) * px

# pixel centres, row 0 at the top
xs = (-1 + (np.arange(W) + 0.5) * px).astype(F32)
ys = (0.5 - (np.arange(H) + 0.5) * px).astype(F32)
X, Y = np.meshgrid(xs, ys)

# ---------------------------------------------------------------- 1. the pot, worn

HP0, EDGE = pot(X, Y)
wear = np.clip(0.45 + 0.75 * fbm(0.16, 3), 0, 1) * WEAR             # some areas more worn than others
HP = HP0 + wear * (blur(HP0, 0.0045 / px) - HP0)                     # rounded, eroded carving
HP = HP + 0.5 * WEAR * (blur(HP, 0.0012 / px) - HP)                  # no crisp edges left
print('pot', W, H, round(time.time() - t_start, 1), 's')

# ---------------------------------------------------------------- 2. chipped edges

CHIPMASK = np.zeros((H, W), F32)
def chip(hp, xp, zp, R, f, asp, rot, tilt):
    """Break a flake off the pot at pot coords (xp, zp): radius R (pot units) along `rot` degrees,
    asp = width across / along, f = share of the local height removed."""
    cx, cy = xp * POT_SCALE, POT_BASE_Y + zp * POT_SCALE
    Rf = R * POT_SCALE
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
    # (x, z, radius, depth share, across/along, direction in degrees) in pot units;
    # f = 1 breaks right through to the wall
    for (xp, zp, R, f, asp, rot) in [
        (0.465, 0.874, 0.050, 1.0, 0.55, 0),     # lip, right end broken off
        (0.20, 0.884, 0.034, 0.45, 0.45, 0),     # lip, flake
        (-0.10, 0.887, 0.020, 0.40, 0.50, 0),    # lip, small flake
        (-0.445, 0.872, 0.034, 1.0, 0.60, 0),    # lip, left end notch
        (0.17, 0.574, 0.026, 0.45, 0.40, 0),     # lower ridge of the band
        (-0.27, 0.760, 0.024, 0.45, 0.40, 0),    # upper ridge of the band
        (0.335, 0.400, 0.034, 1.0, 0.45, -62),   # bowl outline, right
        (-0.262, 0.290, 0.022, 1.0, 0.50, 55),   # bowl outline, left
        (-0.20, 0.045, 0.034, 0.55, 0.50, 0),    # foot, front
        (0.16, 0.008, 0.030, 1.0, 0.45, 0),      # foot, bottom edge
    ]:
        chip(HP, xp, zp, R * CHIPS, f, asp, rot, (rng.uniform(-0.12, 0.12), rng.uniform(-0.12, 0.12)))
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
        x, y = rng.uniform(-1, 1), rng.uniform(-0.5, 0.5)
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
crack(0.30, 0.52, math.radians(-98), 0.78, 0.0010, D)          # from the top, down through the right of the pot
crack(-0.52, -0.52, math.radians(68), 0.50, 0.0009, D)         # from the bottom left, up into the foot
crack(-0.62, 0.28, math.radians(-18), 0.36, 0.0007, D * 0.8)   # wall, upper left
crack(0.62, -0.30, math.radians(158), 0.30, 0.0007, D * 0.8)   # wall, lower right
print('cracks', round(time.time() - t_start, 1), 's')

# ---------------------------------------------------------------- the whole surface

# the open wall stays clean; the pot keeps all its texture and damage
NEAR = smoothstep(-0.006, -0.001, EDGE)                              # 1 on the pot and its soft edge, 0 on the open wall
WALL = WALL_BIG + NEAR * WALL_SMALL
PIT = PIT * NEAR                                                     # no pits or patches on the open wall
CRK = CRK * smoothstep(-0.050, -0.006, EDGE)                         # cracks fade out just past the pot
SHAPE = (HP + WALL + PIT + CRK).astype(F32)                          # the carved shape
stone.LOOK['grime'] = env('STONE_GRIME', 0.45)                       # light dirt in the hollows, so the pot reads smooth
stone.LOOK['tool'] = env('STONE_TOOL', 0.0)                          # no chisel lines on the honed wall
FINISH = NEAR * env('STONE_FINISH', 0.8) + (1 - NEAR) * env('WALL_FINISH', 0.87)   # honed pot, faint honed wall
METAL_GRAIN = 0.25                                                   # share of B's weathered surface the metal shows (as in B)
STONE = stone.Stone(W, H, px).make(SHAPE, breaks=CHIPMASK, inside=np.clip(EDGE / (8 * px), 0, 1), finish=FINISH)   # the stone's own surface and colour
del FINISH, NEAR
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
ALBEDO_RGB = stone.colour(tone, STONE['warm'], ALB, WHITE)
del STONE, tone

def write_png(path, arr, bits=8):
    """arr: H x W (grey) or H x W x 3, values 0..1."""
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
    json.dump({'width': W, 'height': H, 'frame': [2.0, 1.0], 'heightMin': HMIN, 'heightScale': HMAX - HMIN,
               'potHeight': float(Z_TOP * POT_SCALE), 'potCenter': [0.0, POT_BASE_Y + Z_TOP * POT_SCALE / 2]}, f, indent=2)
print('maps written', round(time.time() - t_start, 1), 's')

# ---------------------------------------------------------------- Blender scene

if not bpy.app.background:
    raise SystemExit('Run headless: blender -b -P make_cave_b2.py -- OUT_DIR')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# mesh: the same height field at mesh resolution (fine detail comes from the normal map)
gxs = -1 + np.arange(GW + 1) * 2 / GW
gys = -0.5 + np.arange(GH + 1) / GH
pi_, pj_ = (gxs + 1) / px - 0.5, (0.5 - gys) / px - 0.5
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
me = bpy.data.meshes.new('cave')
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
ob = bpy.data.objects.new('Cave', me); scene.collection.objects.link(ob)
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
mp.inputs['Scale'].default_value = (0.5, 1.0, 1.0)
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
                 ('shadow_ray_count', 4), ('shadow_step_count', 16), ('use_fast_gi', True), ('fast_gi_distance', 0.3),
                 ('shadow_resolution_scale', 1.0)):
        if hasattr(ee, k):
            try: setattr(ee, k, v)
            except Exception as e: print('skip', k, e)
r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 94
r.filepath = os.path.join(OUT, 'plaster.jpg')
t = time.time(); bpy.ops.render.render(write_still=True)
print('rendered plaster.jpg with', r.engine, round(time.time() - t, 1), 's')
print('done', OUT, round(time.time() - t_start, 1), 's')
