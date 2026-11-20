# The story wall's fractures, cut into the HEIGHT (story_bake.py runs this before the stone): the wall is a slab broken
# into plates and the carvings break with it.
#   plates     a Voronoi network on the torus with mixed cell sizes (~150-600 texels), its lines jagged by a warp
#   cracks     some plate edges open into main cracks (6-20 texels wide, deep, rough faceted walls, scalloped chipped
#              lips), others into thin branches that still have depth; the rest stay closed (invisible)
#   breaks     where a crack crosses a carving, the plates on either side sit at slightly different heights and some
#              are shifted a few texels: the carving is broken across, not drawn over
#   floating   ~12% of the plates, mostly near the clusters, come loose: lifted forward and tilted, all round them
#              an open gap (the fixed light gives each a dark undercut and a lit rim)
#   chips      conchoidal scoops ("compeng") along the cracks and on the carvings' edges: a crisp rim, a rippled,
#              faceted floor
#   corners    some carvings lose a corner: a leaf tip, a petal, a crest, a coin's rim broken off to a rough stump
# Returns the new height and mask, and `broken` (0..1: the fresh broken faces, rougher and duller than the carved ones).
import math, os
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, zoom

F32 = np.float32

def periodic_noise(shape, lam, rng, width=0.6):
    """Smooth random field (std 1) with features ~lam texels across, tiling on the torus."""
    H, W = shape
    fy = np.fft.fftfreq(H).astype(F32)[:, None]; fx = np.fft.rfftfreq(W).astype(F32)[None, :]
    fr = np.sqrt(fx * fx + fy * fy); fr[0, 0] = 1e-6
    filt = np.exp(-0.5 * (np.log2(fr * lam) / width) ** 2); filt[0, 0] = 0
    o = np.fft.irfft2(np.fft.rfft2(rng.standard_normal((H, W), dtype=F32)) * filt, s=(H, W)).astype(F32)
    return o / (o.std() + 1e-12)

def hash2(a, b, k=0):
    return (np.sin(a * 12.9898 + b * 78.233 + k * 37.719) * 43758.5453) % 1.0

def fracture(HT, MK, seed=3, log=print, keep=None):
    H, W = HT.shape
    KEEP = keep
    rng = np.random.default_rng(seed)
    near = gaussian_filter(MK, 120, mode='wrap'); near = near / (near.max() + 1e-9)    # how close to a cluster

    # ---------------------------------------------------------------- the plates (half resolution, warped)
    h2, w2 = H // 2, W // 2
    size = 150 + 450 * np.clip(0.5 + 0.35 * periodic_noise((h2 // 8, w2 // 8), 120, rng), 0, 1)   # cell size field (texels)
    cand = rng.uniform(0, 1, (6000, 2)) * [W, H]
    sz = size[(cand[:, 1] / 16).astype(int) % size.shape[0], (cand[:, 0] / 16).astype(int) % size.shape[1]]
    keep = rng.uniform(0, 1, len(cand)) < (150.0 / sz) ** 2
    seeds = cand[keep]
    # (thin out seeds closer than ~0.55 of the local size)
    tr = cKDTree(seeds, boxsize=[W, H]); ok = np.ones(len(seeds), bool)
    for i, s_ in enumerate(seeds):
        if not ok[i]: continue
        for j in tr.query_ball_point(s_, 0.55 * sz[keep][i]):
            if j > i: ok[j] = False
    seeds = seeds[ok]; n = len(seeds)
    log('fracture: %d plates' % n)
    yy, xx = np.mgrid[0:h2, 0:w2].astype(F32) * 2 + 1
    wx = periodic_noise((h2, w2), 90, rng) * 22 + periodic_noise((h2, w2), 14, rng) * 3.5
    wy = periodic_noise((h2, w2), 90, rng) * 22 + periodic_noise((h2, w2), 14, rng) * 3.5
    P = np.c_[((xx + wx) % W).ravel(), ((yy + wy) % H).ravel()]
    del wx, wy
    tree = cKDTree(seeds, boxsize=[W, H])
    d, idx = tree.query(P, k=2, workers=-1)
    s1, s2 = seeds[idx[:, 0]], seeds[idx[:, 1]]
    dv = s2 - s1; dv = dv - np.round(dv / [W, H]) * [W, H]                       # (wrapped)
    q = P - s1; q = q - np.round(q / [W, H]) * [W, H]
    L = np.hypot(dv[:, 0], dv[:, 1]) + 1e-6
    edge = (0.5 * L - (q * dv).sum(1) / L)                                       # texels to the bisector
    i1 = idx[:, 0].reshape(h2, w2).astype(np.int32); i2 = idx[:, 1].reshape(h2, w2).astype(np.int32)
    edge = edge.reshape(h2, w2).astype(F32)
    del d, idx, s1, s2, dv, q, L, P
    # back to full resolution
    edge = zoom(edge, 2, order=1, mode='grid-wrap')[:H, :W].astype(F32)
    i1 = np.repeat(np.repeat(i1, 2, 0), 2, 1)[:H, :W]; i2 = np.repeat(np.repeat(i2, 2, 0), 2, 1)[:H, :W]

    # ---------------------------------------------------------------- what each plate does
    cy = np.clip((seeds[:, 1]).astype(int), 0, H - 1); cx = np.clip((seeds[:, 0]).astype(int), 0, W - 1)
    nearc = near[cy, cx]
    carved = gaussian_filter(MK, 40, mode='wrap')[cy, cx]
    loose = rng.uniform(0, 1, n) < 0.05 + 0.1 * nearc                # (~10-15% come loose, more near the scenes)                         # floating plates (~12%)
    lift = np.where(loose, rng.uniform(7, 16, n), 0).astype(F32)
    gx_, gy_ = rng.normal(0, 0.025, n).astype(F32), rng.normal(0, 0.025, n).astype(F32)
    gx_ *= loose; gy_ *= loose
    step = np.where(carved > 0.05, rng.uniform(-3.5, 2.0, n), rng.uniform(-1.0, 1.0, n)).astype(F32)   # sunk/raised a little
    shift = (rng.uniform(0, 1, n) < 0.35) & (carved > 0.05)
    ox = np.where(shift, rng.integers(-4, 5, n), 0); oy = np.where(shift, rng.integers(-4, 5, n), 0)
    log('fracture: %d loose, %d shifted' % (loose.sum(), shift.sum()))

    # each px's plate: shift its carving, raise / tilt it
    Y = np.arange(H)[:, None]; X = np.arange(W)[None, :]
    sy = (Y - oy[i1]) % H; sx = (X - ox[i1]) % W
    Hn = HT[sy, sx]; Mn = MK[sy, sx]
    del sy, sx
    rx = X - seeds[i1, 0]; rx = rx - np.round(rx / W) * W
    ry = Y - seeds[i1, 1]; ry = ry - np.round(ry / H) * H
    Hn = Hn + step[i1] + lift[i1] + gx_[i1] * rx + gy_[i1] * ry
    del rx, ry

    # ---------------------------------------------------------------- the cracks along the plate edges
    a, b = np.minimum(i1, i2), np.maximum(i1, i2)
    hh = hash2(a.astype(F32), b.astype(F32))
    width = np.where(hh < float(os.environ.get("CRACK_MAIN", 0.13)), 6 + 14 * hash2(a.astype(F32), b.astype(F32), 1), np.where(hh < 0.42, 2.2 + 2.5 * hash2(a.astype(F32), b.astype(F32), 2), 0.0)).astype(F32)
    lo = loose[a] | loose[b]
    width = np.where(lo, np.maximum(width, 9 + 6 * hash2(a.astype(F32), b.astype(F32), 3)), width)
    # where the neighbours differ in height (a break across a carving) the crack always opens a little
    width = np.where((np.abs(step[a] - step[b]) > 2.5) & (np.maximum(carved[a], carved[b]) > 0.05), np.maximum(width, 3.5), width)
    del a, b, hh
    chipn = periodic_noise((H, W), 48, rng)
    hw = 0.5 * width * (1 + 0.7 * np.clip(chipn - 0.3, 0, None) ** 1.3)             # scalloped, chipped lips
    t = np.clip(1 - edge / (hw + 1e-6), 0, 1)                                 # 1 on the line .. 0 at the lip
    inside = (edge < hw) & (width > 0)
    facet = np.floor(periodic_noise((H, W), 11, rng) * 2.0) / 2.0              # faceted, flat-ish broken walls
    rough = periodic_noise((H, W), 2.5, rng)
    depth = (0.9 * width + 6) * (np.sqrt(t) * 0.85 + 0.15) + 1.8 * facet + 0.3 * rough
    # a crack's floor is the slab's broken core: cut down from the plate's surface, never below -depth on the wall
    Hc = np.where(inside, np.minimum(Hn, np.minimum(Hn, 0) - depth + 0.3 * np.clip(Hn, 0, None) * (1 - t)), Hn)
    broken = np.where(inside, np.clip(0.4 + 0.6 * t, 0, 1), 0).astype(F32)
    # the lip of a gap round a loose plate: a little lit chamfer
    del t
    Hn = Hc; del Hc
    log('fracture: cracks')

    # ---------------------------------------------------------------- chips along the cracks and on the carvings' edges
    def scoop(x, y, a_, ang, depth_, onto):
        r_ = int(a_ + 3); ys = np.arange(int(y) - r_, int(y) + r_ + 1) % H; xs = np.arange(int(x) - r_, int(x) + r_ + 1) % W
        Yy, Xx = np.meshgrid(np.arange(-r_, r_ + 1) + (int(y) - y), np.arange(-r_, r_ + 1) + (int(x) - x), indexing='ij')
        c, s_ = math.cos(ang), math.sin(ang)
        u = (Xx * c + Yy * s_) / a_; v = (-Xx * s_ + Yy * c) / (a_ * 0.62)
        rr = np.sqrt(u * u + v * v)
        jag = 1 + 0.12 * np.sin(np.arctan2(v, u) * 7 + a_)                     # an irregular, crisp outline
        m = rr < jag
        prof = depth_ * (1 - (rr / jag) ** 2) ** 0.8 * (1 + 0.12 * np.cos(rr * 14))   # rippled conchoidal floor
        blk = onto[np.ix_(ys, xs)]
        onto[np.ix_(ys, xs)] = np.where(m, blk - prof * (blk > -40), blk)
        bb = broken[np.ix_(ys, xs)]; broken[np.ix_(ys, xs)] = np.where(m, np.maximum(bb, 0.8), bb)
    # (sample spots: along main cracks, and on the carvings' silhouettes)
    gm = np.hypot(*np.gradient(gaussian_filter(MK, 1.5, mode='wrap')))
    cand_c = np.argwhere((width[::4, ::4] > 5) & (edge[::4, ::4] < 8)) * 4
    cand_e = np.argwhere(gm[::4, ::4] > 0.12) * 4
    del gm
    pick = lambda c, k: c[rng.choice(len(c), min(k, len(c)), replace=False)] if len(c) else c
    ok_ = (lambda y, x: True) if KEEP is None else (lambda y, x: not KEEP[int(y) % H, int(x) % W])
    for (y, x) in pick(cand_c, 520):
        a_ = rng.uniform(9, 28); scoop(x + rng.normal(0, 3), y + rng.normal(0, 3), a_, rng.uniform(0, 6.28), a_ * rng.uniform(0.2, 0.38), Hn)
    for (y, x) in pick(cand_e, 500):
        if not ok_(y, x): continue
        a_ = rng.uniform(6, 16); scoop(x, y, a_, rng.uniform(0, 6.28), a_ * rng.uniform(0.3, 0.6), Hn)
    log('fracture: chips')

    # ---------------------------------------------------------------- missing corners: a piece of a carving broken off
    facet2 = np.floor(periodic_noise((H, W), 28, rng) * 1.5) / 1.5
    tall = np.argwhere((MK[::8, ::8] > 0.5) & (HT[::8, ::8] > 25)) * 8
    for (y, x) in pick(tall, 36):
        if not ok_(y, x): continue
        R = rng.uniform(18, 42); r_ = int(R + 2)
        ys = np.arange(y - r_, y + r_ + 1) % H; xs = np.arange(x - r_, x + r_ + 1) % W
        Yy, Xx = np.meshgrid(np.arange(-r_, r_ + 1), np.arange(-r_, r_ + 1), indexing='ij')
        ang = rng.uniform(0, 6.28); nx_, ny_ = math.cos(ang), math.sin(ang)
        dd = np.hypot(Xx, Yy) * (1 + 0.15 * np.sin(np.arctan2(Yy, Xx) * 5 + ang))
        side = (Xx * nx_ + Yy * ny_) > -0.15 * R + 4 * np.sin(Yy * 0.4 + Xx * 0.3)
        m = (dd < R) & side
        blk = Hn[np.ix_(ys, xs)]
        stump = 0.45 * np.maximum(blk, 0) + 1.2 * facet2[np.ix_(ys, xs)] + 4 + 0.1 * (Xx * nx_ + Yy * ny_)
        Hn[np.ix_(ys, xs)] = np.where(m & (blk > stump), stump, blk)
        bb = broken[np.ix_(ys, xs)]; broken[np.ix_(ys, xs)] = np.where(m & (blk > stump), 1.0, bb)
    log('fracture: corners')
    # the broken faces: rougher
    Hn = Hn + broken * (0.3 * rough + 0.2 * periodic_noise((H, W), 1.6, rng))
    return Hn.astype(F32), Mn.astype(F32), broken.astype(F32), {'plates': int(n), 'loose': int(loose.sum())}
