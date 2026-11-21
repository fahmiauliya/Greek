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
    width = np.where(hh < float(os.environ.get("CRACK_MAIN", 0.08)), 6 + 14 * hash2(a.astype(F32), b.astype(F32), 1), np.where(hh < 0.42, 2.2 + 2.5 * hash2(a.astype(F32), b.astype(F32), 2), 0.0)).astype(F32)
    lo = loose[a] | loose[b]
    width = np.where(lo, np.maximum(width, 9 + 6 * hash2(a.astype(F32), b.astype(F32), 3)), width)
    # where the neighbours differ in height (a break across a carving) the crack always opens a little
    width = np.where((np.abs(step[a] - step[b]) > 2.5) & (np.maximum(carved[a], carved[b]) > 0.05), np.maximum(width, 3.5), width)
    # the units that can open on hover: plates merged across the closed edges and thin branches, so only the big
    # cracks separate them (fahmi: only at the big cracks)
    closed = (width < 6) & (edge < 3)              # (closed and thin branch edges: only the BIG cracks separate units)
    pairs = np.unique((a[closed].astype(np.int64) * n + b[closed]))
    par = np.arange(n)
    def find(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for pr in pairs:
        ra, rb = find(int(pr // n)), find(int(pr % n))
        if ra != rb: par[rb] = ra
    root = np.array([find(i) for i in range(n)])
    unit = root[i1]
    del a, b, hh, closed, pairs
    # no code cracks on the planned fracture sites (Blender breaks them for real) nor ~48 texels round them
    try:
        import json as _j
        _sites = _j.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sites.json')))['sites']
    except Exception: _sites = []
    if _sites:
        _quiet = np.zeros((H, W), F32)
        for _s in _sites:
            ys_ = np.arange(_s['v0'] - 48, _s['v0'] + _s['h'] + 48) % H; xs_ = np.arange(_s['u0'] - 48, _s['u0'] + _s['w'] + 48) % W
            _quiet[np.ix_(ys_, xs_)] = 1
        width = np.where(_quiet > 0, 0.0, width).astype(F32)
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

    # ---------------------------------------------------------------- the structural fractures (these open on hover)
    # long, continuous cracks running down and across the pillar (on the shaft and the band alike), wandering and
    # zig-zagging, with a branch or two each; ~3-5 cross a screen. Carved like the big cracks; each keeps its own id
    # and the side of it every px is on, for the page to cut its 3D mesh along them.
    NL = int(os.environ.get('LONG_CRACKS', 0))
    LD = np.full((H, W), 1e9, F32); LID = np.zeros((H, W), np.uint8); LSD = np.zeros((H, W), np.int8); LWD = np.zeros((H, W), F32)
    def walk(p, a, L, step=6.0):
        pts = [p.copy()]
        for _ in range(int(L / step)):
            a += rng.normal(0, 0.09); p = p + step * np.array([math.cos(a), math.sin(a)]) + rng.normal(0, 1.2, 2); pts.append(p.copy())
        return np.array(pts)
    lines = []
    for c in range(NL):
        p0 = np.array([(c + rng.uniform(0.2, 0.8)) * W / NL, rng.uniform(0, H)])
        a0 = math.pi / 2 + rng.normal(0, 0.45)                       # mostly down the pillar, leaning
        P = walk(p0, a0, rng.uniform(1100, 1900)); lines.append((P, rng.uniform(9, 15)))
        for _ in range(int(rng.integers(1, 3))):                       # branches off it
            k = int(rng.integers(len(P) // 5, 4 * len(P) // 5)); d_ = P[min(k + 1, len(P) - 1)] - P[k]
            lines.append((walk(P[k].copy(), math.atan2(d_[1], d_[0]) + rng.choice([-1, 1]) * rng.uniform(0.5, 0.9), rng.uniform(250, 650)), rng.uniform(6, 10)))
    for lid, (P, wmax) in enumerate(lines, start=1):
        n_ = len(P)
        for i in range(n_ - 1):
            a, b = P[i], P[i + 1]; taper = min(1.0, i / 12.0, (n_ - 1 - i) / 12.0)
            wl = wmax * (0.35 + 0.65 * taper); R = wl / 2 + 34
            x0, x1 = int(min(a[0], b[0]) - R), int(max(a[0], b[0]) + R) + 1; y0, y1 = int(min(a[1], b[1]) - R), int(max(a[1], b[1]) + R) + 1
            xs, ys = np.arange(x0, x1), np.arange(y0, y1)
            X, Y = np.meshgrid(xs.astype(F32), ys.astype(F32)); e = b - a; L2 = float(e @ e) + 1e-9
            tt = np.clip(((X - a[0]) * e[0] + (Y - a[1]) * e[1]) / L2, 0, 1)
            dd = np.hypot(X - a[0] - tt * e[0], Y - a[1] - tt * e[1])
            sd = np.where((X - a[0]) * e[1] - (Y - a[1]) * e[0] > 0, 1, -1).astype(np.int8)
            iy, ix = np.ix_(ys % H, xs % W)
            cur = LD[iy, ix]; better = dd < cur
            LD[iy, ix] = np.where(better, dd, cur); LID[iy, ix] = np.where(better, lid, LID[iy, ix])
            LSD[iy, ix] = np.where(better, sd, LSD[iy, ix]); LWD[iy, ix] = np.where(better, wl, LWD[iy, ix])
    hwl = 0.5 * LWD * (1 + 0.6 * np.clip(chipn - 0.3, 0, None))
    tl = np.clip(1 - LD / (hwl + 1e-6), 0, 1); inl = (LD < hwl) & (LID > 0)
    dl = (0.9 * LWD + 8) * (np.sqrt(tl) * 0.85 + 0.15) + 1.8 * facet + 0.3 * rough
    Hn = np.where(inl, np.minimum(Hn, np.minimum(Hn, 0) - dl + 0.3 * np.clip(Hn, 0, None) * (1 - tl)), Hn)
    broken = np.maximum(broken, np.where(inl, np.clip(0.4 + 0.6 * tl, 0, 1), 0)).astype(F32)
    del tl, inl, dl, hwl
    log('fracture: %d structural fractures' % len(lines))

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
    # the opening map (half size): R the structural fracture's id (0: none near), G the side of it this px is on,
    # B texels to its centre line / 32. The page cuts its mesh where two cells are on opposite sides of the same
    # fracture, right at it: each opens as a real slit and closes at its tips; nothing else moves apart
    near_ = LD < 32
    OPEN = np.dstack([np.where(near_, LID, 0)[::2, ::2] / 255.0, np.where(near_ & (LSD > 0), 1.0, 0.0)[::2, ::2],
                      np.clip(np.where(near_, LD, 32.0) / 32.0, 0, 1)[::2, ::2]]).astype(F32)
    del LD, LID, LSD, LWD
    log('fracture: %d opening units' % len(np.unique(root)))
    return Hn.astype(F32), Mn.astype(F32), broken.astype(F32), {'plates': int(n), 'loose': int(loose.sum()), 'units': int(len(np.unique(root))), 'open': OPEN}
