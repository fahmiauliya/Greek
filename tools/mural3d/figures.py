# The contact wall's figures, modelled in Blender in each reference panel's own px (x right, y down; z out of the wall)
# and scaled into the mural on placement. The faces stay as fahmi picked them: depth of his carvings
# (make_face_depth.py), as a displaced grid mesh cut to the head's own silhouette; around them everything is modelled:
#   athena1   pair-1 left (looks right): a Corinthian helmet (an ellipsoid bowl, a brim band with a raised edge, a visor
#             ridge), its horsehair crest as ~80 strands fanned on a holder, wavy hair locks down the nape, the peplos
#             over the shoulders (a displaced drape: deep radiating folds from the round brooch, catenary folds across)
#   apollo1   pair-1 right (looks left): individual spiral curls over his hair, a cloak from the shoulder knot with its
#             brooch, deep folds; a lyre with strings beside him
#   athena2   pair-2 left (looks left): the same helmet and crest the other way, locks, peplos, brooch
#   apollo2   pair-2 right (looks right): curls, the cloak pinned by a brooch at his shoulder, folds
#   foliage   foliage.png's face in profile (looks left): wavy locks over the crown, the neck into a drape
import math, os
import numpy as np
import bpy
import parts as P
from carve_lib import poly_inside, blur, waves, spline

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F32 = np.float32

def depth(name):
    return np.load(os.path.join(HERE, 'out', name, name + '-head-depth.npy')).astype(F32)

def sample(hd, box, X, Y):
    fy = np.clip((Y - box[1]) / (box[3] - box[1]) * (hd.shape[0] - 1), 0, hd.shape[0] - 1.001)
    fx = np.clip((X - box[0]) / (box[2] - box[0]) * (hd.shape[1] - 1), 0, hd.shape[1] - 1.001)
    yy, xx = fy.astype(int), fx.astype(int); ty, tx = fy - yy, fx - xx
    return (hd[yy, xx] * (1 - tx) + hd[yy, xx + 1] * tx) * (1 - ty) + (hd[yy + 1, xx] * (1 - tx) + hd[yy + 1, xx + 1] * tx) * ty

def field_mesh(name, x0, y0, x1, y1, fn, step=1.0, keep=None):
    """A displaced grid over the box (ref px): z = fn(X, Y); only the quads whose corners all have keep (or z > 0.4)."""
    xs = np.arange(x0, x1 + step, step); ys = np.arange(y0, y1 + step, step)
    X, Y = np.meshgrid(xs, ys)
    Z = fn(X, Y).astype(F32)
    K = (Z > 0.4) if keep is None else keep(X, Y, Z)
    ny, nx = X.shape
    idx = np.arange(nx * ny).reshape(ny, nx)
    ok = K[:-1, :-1] & K[1:, :-1] & K[1:, 1:] & K[:-1, 1:]
    a, b, c, d = idx[:-1, :-1][ok], idx[:-1, 1:][ok], idx[1:, 1:][ok], idx[1:, :-1][ok]
    F = np.stack([a, d, c, b], 1)
    V = np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)
    used = np.zeros(len(V), bool); used[F.ravel()] = True
    remap = -np.ones(len(V), np.int64); remap[used] = np.arange(used.sum())
    return P.to_obj(name, P.mesh_from(name, V[used], remap[F]))

class Head:
    """A face from depth over box (x0, y0, x1, y1 ref px): its silhouette above cut, z0 + zmax * rel, faded at the
    box's cut edges (fade: left, top, right, bottom px)."""
    def __init__(self, dname, box, cut=0.34, z0=10.0, zmax=70.0, fade=(30, 30, 0, 40)):
        self.hd, self.box, self.cut, self.z0, self.zmax, self.fade = depth(dname), box, cut, z0, zmax, fade
        # at half the old size the features (brow, eye, nose, lips) are a few px on screen: deepen them (unsharp
        # over ~6 and ~2 ref px), keeping the head's silhouette (cut on the original depth)
        up = self.hd.shape[1] / (box[2] - box[0])
        self.sil = self.hd.copy()
        self.hd = self.hd + 1.6 * (self.hd - blur(self.hd, 6 * up)) + 0.8 * (self.hd - blur(self.hd, 2 * up))
    def z(self, X, Y):
        b = self.box; dv = sample(self.hd, b, X, Y); sv = sample(self.sil, b, X, Y)
        inb = (X >= b[0]) & (X <= b[2]) & (Y >= b[1]) & (Y <= b[3])
        rel = np.clip((dv - self.cut) / (1 - self.cut), 0, 1)
        f = np.ones_like(X)
        for k, e in zip(range(4), ((X - b[0]), (Y - b[1]), (b[2] - X), (b[3] - Y))):
            if self.fade[k] > 0: f = f * np.clip(e / self.fade[k], 0, 1) ** 1.5
        edge = np.clip((sv - self.cut) / 0.04, 0, 1) ** 0.5             # a soft rise at the silhouette
        return np.where(inb & (sv > self.cut), (self.z0 + self.zmax * rel ** 0.9) * edge * f, 0.0)
    def mesh(self, name):
        b = self.box
        return field_mesh(name, b[0], b[1], b[2], b[3], self.z, step=0.8)

def pillow_field(poly, x0, y0, x1, y1, r, step=1.0):
    xs = np.arange(x0, x1 + step, step); ys = np.arange(y0, y1 + step, step)
    X, Y = np.meshgrid(xs, ys)
    m = poly_inside(X, Y, poly).astype(F32)
    b = blur(m, r / step)
    return X, Y, m, np.clip(2 * b - 1, 0, 1) ** 0.5 * (m > 0.5)

def interp_grid(xs0, ys0, G, X, Y):
    fx = np.clip((X - xs0[0]) / (xs0[1] - xs0[0]), 0, G.shape[1] - 1.001); fy = np.clip((Y - ys0[0]) / (ys0[1] - ys0[0]), 0, G.shape[0] - 1.001)
    i, j = fy.astype(int), fx.astype(int); ty, tx = fy - i, fx - j
    return (G[i, j] * (1 - tx) + G[i, j + 1] * tx) * (1 - ty) + (G[i + 1, j] * (1 - tx) + G[i + 1, j + 1] * tx) * ty

def drape(name, poly, brooch, z0=26.0, zp=30.0, folds=13, amp=9.0, across=None, seed=0, step=1.0, fall=None):
    """A garment as a displaced surface: a pillow over poly, deep radiating folds from the brooch (sharp creases,
    rounded ridges), wider apart and deeper further out, plus catenary folds hanging across (across: (cx, cy) of
    their centre), so it reads as heavy cloth."""
    xs_, ys_ = [p[0] for p in poly], [p[1] for p in poly]
    x0, x1, y0, y1 = min(xs_) - 2, max(xs_) + 2, min(ys_) - 2, max(ys_) + 2
    X, Y, m, pl = pillow_field(poly, x0, y0, x1, y1, 26, step)
    bx, by = brooch
    th = np.arctan2(Y - by, X - bx); r = np.hypot(X - bx, Y - by)
    wv = waves(5, 1 / 160, 1 / 60, seed)(X, Y)
    wv2 = waves(4, 1 / 90, 1 / 40, seed + 1)(X, Y)
    c = np.cos(th * folds + 2.6 * wv + 0.8 * wv2 + r * 0.02)
    fold = (0.5 + 0.5 * c) ** 0.6 - 0.9 * np.exp(-((c + 1) / 0.16) ** 2)
    grow = np.clip(r / 60, 0, 1) ** 0.8
    z = z0 + zp * pl + amp * (0.55 + 0.45 * np.tanh(wv2)) * fold * grow * pl ** 0.3
    if across is not None:
        ax_, ay_ = across
        d = np.hypot((X - ax_) * 0.8, (Y - ay_))
        c2 = np.cos(d / 15 + 0.6 * wv)
        z += 0.6 * amp * ((0.5 + 0.5 * c2) ** 0.5 - 0.7 * np.exp(-((c2 + 1) / 0.12) ** 2)) * pl ** 0.5 * np.clip(1 - grow * 0.6, 0, 1)
    yb = max(ys_)
    q = np.clip((yb - Y) / 110, 0, 1); z = z * (q * q * (3 - 2 * q))      # it sinks into the wall at its foot
    if fall is not None: z = z * fall(X, Y)
    xs, ys = X[0], Y[:, 0]
    Z = np.where(m > 0.5, z, 0).astype(F32)
    return field_mesh(name, x0, y0, x1, y1, lambda Xq, Yq: interp_grid(xs, ys, Z, Xq, Yq), step=step,
                      keep=lambda Xq, Yq, Zq: interp_grid(xs, ys, m, Xq, Yq) > 0.5)

def brooch(name, cx, cy, R, z):
    rr = np.linspace(0, R, 14)[:, None]; aa = np.linspace(0, 2 * math.pi, 60)[None, :]
    u = rr / R
    zz = z + 4 + 5 * np.sqrt(np.clip(1 - u * u, 0, 1)) + 2.5 * np.exp(-((u - 0.8) / 0.08) ** 2) - 2 * np.exp(-((u - 0.62) / 0.05) ** 2)
    disc = P.join_parts(name + '_b', [np.stack([cx + rr * np.cos(aa), cy + rr * np.sin(aa), zz * np.ones_like(aa)], -1)])
    d = P.daisy(name + '_d', R=R * 0.55, petals=12, zc=4, seed=7, rows=1); d.location = (cx, cy, z + 6)
    return [disc, d]

def crest(name, cx, cy, r0, r1, a0, a1, z, n=80, flip=False, seed=0):
    """A horsehair crest: n strands fanned from r0 to r1 between angles a0..a1 (radians, y down) round (cx, cy) on a
    curved holder; each strand waves a little and tapers."""
    rg = np.random.default_rng(seed)
    objs = []
    th = np.linspace(a0, a1, 90)
    objs.append(P.tube(name + '_h', np.c_[cx + r0 * np.cos(th), cy + r0 * np.sin(th), np.full_like(th, z + 4)], 7.0))
    objs.append(P.tube(name + '_h2', np.c_[cx + (r0 + 9) * np.cos(th), cy + (r0 + 9) * np.sin(th), np.full_like(th, z + 3)], 3.5))
    for k in range(n):
        a = a0 + (a1 - a0) * (k + rg.uniform(0.2, 0.8)) / n
        L = (r1 - r0) * rg.uniform(0.82, 1.0) * (0.75 + 0.25 * math.sin(math.pi * (k + 0.5) / n))
        s = np.linspace(0, 1, 24)
        rr = r0 + 6 + L * s
        wob = 2.5 * np.sin(s * 7 + k * 1.7) * s + (8 if flip else -8) * s ** 2
        x = cx + rr * np.cos(a) - wob * np.sin(a); y = cy + rr * np.sin(a) + wob * np.cos(a)
        zz = z + 2 + 7 * np.sin(math.pi * np.clip(s * 0.9 + 0.1, 0, 1)) - 6 * s ** 2
        objs.append(P.tube(name + '_s%d' % k, np.c_[x, y, zz], 4.4 * (1 - 0.6 * s) + 0.8))
    return objs

def helmet(name, cx, cy, rx, ry, brim, z, looks=1):
    """A Corinthian helmet bowl pushed up over the brow: an ellipsoid cap cut by the brim line (brim: two points),
    a raised brim band with an edge bead, a ridge over the bowl and a scroll at the temple. looks: +1 right, -1 left."""
    (bx0, by0), (bx1, by1) = brim
    def zf(X, Y):
        e = np.hypot((X - cx) / rx, (Y - cy) / ry)
        below = Y - (by0 + (X - bx0) * (by1 - by0) / (bx1 - bx0))
        cap = (e < 1) & (below < 0)
        zz = z + 30 * np.sqrt(np.clip(1 - e * e, 0, 1)) ** 0.6
        band = np.clip(1 - np.abs(below + 10) / 10, 0, 1)
        zz = zz + 6 * band ** 0.5 - 2.5 * np.exp(-((below + 21) / 1.6) ** 2) + 3 * np.exp(-((below + 2) / 2.0) ** 2)
        # a raised ornamental ridge round the bowl, and a scroll boss over the temple
        sx, sy = cx - looks * rx * 0.2, cy + ry * 0.25
        zz = zz + 5 * np.exp(-(((X - sx) / 16) ** 2 + ((Y - sy) / 12) ** 2))
        edge = np.clip((1 - e) / 0.05, 0, 1) ** 0.5
        return np.where(cap, zz * edge, 0)
    ob = field_mesh(name, cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, zf, step=0.8)
    # the visor's front lip: a tube along the brim
    s = np.linspace(0, 1, 40)
    lip = np.c_[bx0 + (bx1 - bx0) * s, by0 + (by1 - by0) * s - 2 - 5 * np.sin(math.pi * s), np.full_like(s, z + 9)]
    return [ob, P.tube(name + '_lip', lip, 3.0)]

def locks(name, roots, length, z, n=9, dirn=(0.2, 1.0), seed=0, r=6.0):
    """Wavy hair locks: twisted strands falling from roots (a list of points) in direction dirn."""
    rg = np.random.default_rng(seed)
    objs = []
    d = np.array(dirn, float); d /= np.linalg.norm(d); nrm = np.array([-d[1], d[0]])
    for k in range(n):
        p0 = np.array(roots[k % len(roots)], float) + rg.normal(0, 3, 2)
        s = np.linspace(0, 1, 40)
        L = length * rg.uniform(0.8, 1.1)
        wave = 7 * np.sin(s * 9 + k * 1.3) * (0.3 + s)
        pts = p0 + np.outer(s * L, d) + np.outer(wave, nrm)
        zz = z + 6 * np.sin(math.pi * s) - 8 * s
        objs.append(P.tube(name + '_l%d' % k, np.c_[pts, zz], r * (1 - 0.5 * s) + 1))
        # a second thinner twisted strand round it
        tw = 0.6 * r * np.sin(s * 22 + k)
        objs.append(P.tube(name + '_t%d' % k, np.c_[pts + np.outer(tw, nrm), zz + 2 * np.cos(s * 22 + k)], r * 0.45 * (1 - 0.4 * s)))
    return objs

def curls(name, head, zone, spacing=23.0, R=(10.0, 15.0), seed=0):
    """Individual spiral curls over the hair (zone(X, Y) True where the hair is), each a 1.6-turn tapered spiral
    sitting on the head's surface."""
    rg = np.random.default_rng(seed)
    b = head.box
    objs = []
    ys = np.arange(b[1] + 6, b[3], spacing * 0.87)
    k = 0
    for j, y in enumerate(ys):
        for x in np.arange(b[0] + 6 + (spacing / 2) * (j % 2), b[2], spacing):
            x_, y_ = x + rg.normal(0, 2.5), y + rg.normal(0, 2.5)
            Xa, Ya = np.array([[x_]]), np.array([[y_]])
            zb = float(head.z(Xa, Ya)[0, 0])
            if zb < head.z0 + 4 or not zone(x_, y_): continue
            Rk = rg.uniform(*R); turns = rg.uniform(1.3, 1.9); sg = 1 if rg.uniform() < 0.5 else -1
            pts, s = P.spiral_pts(Rk, turns, n=50, decay=1.6, sgn=sg, a0=rg.uniform(0, 6.28))
            zz = zb + 2 + 4 * s
            objs.append(P.tube(name + '_c%d' % k, np.c_[pts[:, 0] + x_, pts[:, 1] + y_, zz], 4.6 * (1 - 0.5 * s) + 1.0))
            k += 1
    return objs

def lyre(name, x0, y0, sc=1.0, ang=-0.3, z=30.0):
    """A lyre: a rounded sound box, two horn arms curving out and in, a crossbar, six strings."""
    def T(p):
        c, s = math.cos(ang), math.sin(ang); p = np.asarray(p, float) * sc
        return np.c_[x0 + p[:, 0] * c - p[:, 1] * s, y0 + p[:, 0] * s + p[:, 1] * c]
    objs = []
    for sgn in (-1, 1):
        arm = P.catmull([(sgn * 40, 230), (sgn * 62, 170), (sgn * 52, 90), (sgn * 66, 30), (sgn * 52, 0)], 12)
        objs.append(P.tube(name + '_a%d' % sgn, np.c_[T(arm), z + 6 + 3 * np.sin(np.linspace(0, math.pi, len(arm)))], 9.0 * sc))
    bar = np.array([(-60, 12), (60, 12)])
    objs.append(P.tube(name + '_bar', np.c_[T(P.catmull([bar[0], (0, 6), bar[1]], 10)), np.full(21, z + 12)], 6.0 * sc))
    for k in range(6):
        xk = -25 + 10 * k
        st = np.array([(xk, 14), (xk * 0.9, 205)])
        objs.append(P.tube(name + '_s%d' % k, np.c_[T(st), [z + 8, z + 6]], 1.1 * sc))
    # the sound box: a rounded slab
    poly = [tuple(q) for q in T(np.array([(-52, 200), (52, 200), (60, 250), (40, 280), (-40, 280), (-60, 250)]))]
    xs_, ys_ = [p[0] for p in poly], [p[1] for p in poly]
    X0, X1, Y0, Y1 = min(xs_) - 2, max(xs_) + 2, min(ys_) - 2, max(ys_) + 2
    Xg, Yg, m, pl = pillow_field(poly, X0, Y0, X1, Y1, 10)
    Z = np.where(m > 0.5, z + 4 + 10 * pl, 0).astype(F32)
    xs, ys = Xg[0], Yg[:, 0]
    objs.append(field_mesh(name + '_box', X0, Y0, X1, Y1, lambda Xq, Yq: interp_grid(xs, ys, Z, Xq, Yq)))
    return objs

def body(name, poly, z0=18.0, zp=26.0, r=40):
    xs_, ys_ = [p[0] for p in poly], [p[1] for p in poly]
    X0, X1, Y0, Y1 = min(xs_) - 2, max(xs_) + 2, min(ys_) - 2, max(ys_) + 2
    Xg, Yg, m, pl = pillow_field(poly, X0, Y0, X1, Y1, r)
    Z = np.where(m > 0.5, z0 + zp * pl, 0).astype(F32)
    xs, ys = Xg[0], Yg[:, 0]
    return field_mesh(name, X0, Y0, X1, Y1, lambda Xq, Yq: interp_grid(xs, ys, Z, Xq, Yq))

# ------------------------------------------------------------------------------------------------ the five figures
def athena1():
    objs = []
    head = Head('athena', (170, 365, 410, 630), cut=0.36, zmax=70, fade=(40, 0, 0, 40))
    objs.append(head.mesh('ath1_face'))
    objs += crest('ath1_cr', 282, 345, 70, 182, math.radians(188), math.radians(322), 54, n=86)
    objs += helmet('ath1_hm', 300, 342, 100, 62, ((205, 402), (398, 372)), 52, looks=1)
    objs += locks('ath1_hl', [(230, 405), (215, 415), (245, 410)], 120, 56, n=9, dirn=(-0.35, 1.0))
    objs.append(drape('ath1_pep', [(40, 620), (110, 570), (200, 556), (290, 590), (360, 615), (430, 640), (475, 720), (470, 930), (30, 930), (20, 760)],
                      (185, 582), z0=26, zp=26, folds=34, amp=12, across=(300, 600), seed=3))
    objs += brooch('ath1_br', 185, 582, 22, 52)
    return P.join_objs('fig_athena1', objs), dict(top=165, bottom=930, left=25, right=480, looks=1)

def apollo1():
    objs = []
    head = Head('apollo', (180, 430, 503, 880), cut=0.32, zmax=72, fade=(30, 30, 0, 50))
    objs.append(head.mesh('apo1_face'))
    objs += curls('apo1_cu', head, lambda x, y: (y < 545 + 0.25 * (x - 180)) or (x > 395 and y < 760), seed=4)
    objs.append(drape('apo1_cl', [(150, 840), (260, 805), (380, 830), (503, 870), (503, 1100), (430, 1095), (330, 1040), (220, 990), (150, 950)],
                      (215, 855), z0=30, zp=28, folds=32, amp=12, across=(390, 900), seed=5))
    objs.append(body('apo1_chest', [(120, 880), (230, 850), (503, 860), (503, 1060), (140, 1040)], 18, 22, 40))
    objs += brooch('apo1_br', 215, 855, 20, 58)
    objs += lyre('apo1_ly', 85, 960, sc=0.75, ang=0.25, z=26)
    return P.join_objs('fig_apollo1', objs), dict(top=430, bottom=1100, left=30, right=503, looks=-1)

def athena2():
    objs = []
    head = Head('athena2', (180, 480, 505, 800), cut=0.34, zmax=70, fade=(0, 30, 30, 40))
    objs.append(head.mesh('ath2_face'))
    objs += crest('ath2_cr', 360, 440, 95, 230, math.radians(215), math.radians(345), 60, n=100, flip=True, seed=2)
    objs += helmet('ath2_hm', 338, 455, 152, 98, ((176, 505), (500, 552)), 50, looks=-1)
    objs += locks('ath2_hl', [(420, 600), (450, 620), (400, 640)], 170, 56, n=10, dirn=(0.25, 1.0), seed=2)
    objs.append(drape('ath2_pep', [(250, 820), (360, 790), (505, 770), (505, 1010), (240, 1010)], (478, 805),
                      z0=26, zp=24, folds=32, amp=12, across=(380, 860), seed=6))
    objs += brooch('ath2_br', 478, 805, 24, 52)
    return P.join_objs('fig_athena2', objs), dict(top=200, bottom=1010, left=176, right=505, looks=-1)

def apollo2():
    objs = []
    head = Head('apollo2', (130, 355, 450, 760), cut=0.33, zmax=72, fade=(25, 20, 30, 40))
    objs.append(head.mesh('apo2_face'))
    objs += curls('apo2_cu', head, lambda x, y: (y < 470 - 0.2 * (x - 130)) or (x < 255 and y < 690), seed=8)
    objs.append(drape('apo2_cl', [(80, 800), (200, 770), (330, 730), (470, 700), (506, 720), (506, 1000), (60, 1000)], (392, 725),
                      z0=28, zp=28, folds=34, amp=12, across=(250, 820), seed=9))
    objs += brooch('apo2_br', 392, 725, 26, 58)
    objs += lyre('apo2_ly', 70, 960, sc=0.85, ang=-0.15, z=28)
    return P.join_objs('fig_apollo2', objs), dict(top=355, bottom=1240, left=0, right=506, looks=1)

def foliage():
    objs = []
    head = Head('foliage', (620, 80, 1024, 720), cut=0.4, zmax=76, fade=(40, 40, 50, 50))
    objs.append(head.mesh('fol_face'))
    objs += locks('fol_hl', [(760, 130), (820, 110), (880, 120), (930, 150), (960, 200)], 110, 70, n=12, dirn=(0.6, 0.8), seed=11, r=7)
    objs.append(drape('fol_dr', [(760, 640), (900, 600), (1024, 620), (1024, 860), (760, 800)], (980, 640),
                      z0=24, zp=22, folds=30, amp=11, across=(900, 700), seed=12))
    return P.join_objs('fig_foliage', objs), dict(top=80, bottom=860, left=620, right=1024, looks=-1)

ALL = {'athena1': athena1, 'apollo1': apollo1, 'athena2': athena2, 'apollo2': apollo2, 'foliage': foliage}
