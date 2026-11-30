# The "solid" coin motif (fahmi 26 Nov: "pada 12 coin, banyak coin yang tidak bagus penerapan 3d nya ... CAN YOU FIX IT
# TO MAKE IT SOLID RESULT"): instead of a height guessed from the small AI picture (its crumple, pits and noisy lines
# carved in as bumps), the motif is drawn as clean cast forms, traced from the reference by hand (reference px):
#
#   forms    the sheet (a plateau), the rolled ends (cylinders) and their curls (domed discs), the star (faceted rays),
#            all standing on the field with one soft, even bevel (no vertical step, no contour line)
#   lines    only the drawn lines (the picture frame, the mountains, the sun, the three wireframe boxes and their X's,
#            the text bars, the curls' spirals), as grooves of one even width and depth (bars: a wider flat groove)
#   depth    Depth Anything's depth only as a faint, heavily smoothed swell inside the sheet (DEPTH_UND px at most)
#
# Used by make_coin_height.py when SOLID=1 (its rim, disc and blank coin unchanged). All sizes in grid px unless named
# ref. Each coin's tracing is a dict in COINS; the other coins get theirs as fahmi approves this one.
import math
import numpy as np
import scipy.ndimage as ndi

COINS = {
    # Web App Design (tools/ref/about/coin-c2.png, 678 px): a scroll with the picture, three boxes and three text bars
    'coinc2': {
        'sheet': [(226, 212), (512, 200), (531, 228), (523, 262), (507, 318), (492, 365), (480, 420), (471, 470),
                  (467, 505), (440, 530), (165, 527), (153, 495), (163, 450), (178, 400), (196, 345), (211, 292), (223, 242)],
        'rolls': [((201, 208), (505, 190), 26.5), ((150, 526), (420, 538), 28.0)],      # (end, end, radius ref)
        'curls': [((520, 191), 31.0), ((428, 541), 37.0)],                          # (centre, radius ref)
        'star': {'c': (348, 108), 'long': [68, 58, 75, 72], 'diag': 55, 'w_long': 8.0, 'w_diag': 6.5},
        'lines': [
            [(260, 252.5), (465, 246.5), (443, 345), (232, 345), (260, 252.5)],               # the picture's frame
            [(238, 342), (300, 299), (327, 317), (371, 281), (396, 313), (412, 304), (440, 341)],   # the mountains
            ('circle', (416, 272.5), 12.0),                                                    # the sun
            [(223.5, 367.5), (284, 367.5), (275, 409.5), (212.5, 409), (223.5, 367.5)],        # box 1
            [(225, 372), (273, 405)], [(279, 372), (217, 405)],
            [(301, 369), (361, 369), (351.5, 411), (290.5, 411), (301, 369)],                  # box 2
            [(303, 373.5), (348, 406.5)], [(357, 373.5), (295, 406.5)],
            [(378.5, 369), (441.5, 370.5), (434, 414.5), (371.5, 413.5), (378.5, 369)],        # box 3
            [(381, 373.5), (430, 410)], [(437, 375), (376, 409)],
            ('spiral', (520, 191), 25.0, 4.0, 1.7, -0.5),                                      # the curls (centre, r0, r1, turns, start)
            ('spiral', (428, 541), 30.0, 5.0, 1.7, -0.5),
        ],
        'bars': [[(207, 435.5), (429, 438)], [(204, 459.5), (426, 464.5)], [(203, 482), (369, 484.5)]],
    },
}


def seg_dist(P, a, b, box_pad, out):
    """out = min(out, distance from the grid points to segment ab), only in its padded box (grid px)."""
    H, W = out.shape
    x0, x1 = int(max(0, min(a[0], b[0]) - box_pad)), int(min(W, max(a[0], b[0]) + box_pad + 1))
    y0, y1 = int(max(0, min(a[1], b[1]) - box_pad)), int(min(H, max(a[1], b[1]) + box_pad + 1))
    if x1 <= x0 or y1 <= y0: return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    ex, ey = b[0] - a[0], b[1] - a[1]
    t = np.clip(((xx - a[0]) * ex + (yy - a[1]) * ey) / max(ex * ex + ey * ey, 1e-9), 0, 1)
    d = np.hypot(xx - a[0] - ex * t, yy - a[1] - ey * t)
    out[y0:y1, x0:x1] = np.minimum(out[y0:y1, x0:x1], d)


def polyline_dist(shape, pts, pad):
    out = np.full(shape, 1e6, np.float32)
    for a, b in zip(pts[:-1], pts[1:]): seg_dist(None, a, b, pad, out)
    return out


def smooth_closed(pts, n=24):
    """A closed Catmull-Rom curve through pts (so the outline is smooth, with no corners of the tracing)."""
    P = np.asarray(pts, np.float64); out = []
    for i in range(len(P)):
        p0, p1, p2, p3 = P[i - 1], P[i], P[(i + 1) % len(P)], P[(i + 2) % len(P)]
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    return np.asarray(out)


def inside_poly(shape, poly, ss=4):
    """Antialiased coverage of a polygon (grid px), by supersampling."""
    from PIL import Image, ImageDraw
    H, W = shape
    im = Image.new('L', (W * ss, H * ss), 0)
    ImageDraw.Draw(im).polygon([(x * ss + ss / 2 - 0.5, y * ss + ss / 2 - 0.5) for x, y in poly], fill=255)
    return np.asarray(im.resize((W, H), Image.BOX), np.float32) / 255


def sdf(cover):
    """Signed distance (grid px, + inside) from an antialiased coverage map."""
    m = cover > 0.5
    return (ndi.distance_transform_edt(m) - ndi.distance_transform_edt(~m) + (cover - 0.5)).astype(np.float32)


def build(name, shape, to_grid, S, dd=None, field=None, env=lambda k, d: d):
    """The motif's height (grid px, 0 on the field) and its coverage, for coin `name`.
    to_grid(x, y): reference px -> grid px; S: grid px per reference px; dd: the depth on the grid (or None);
    field: True where the motif may stand (inside the inner ring)."""
    if name not in COINS:                                       # (the other eleven: coin_faces.py's parts)
        import coin_faces
        C = coin_faces.FACES[name]
        if C.get('gentle'): return gentle(name, C, field=field, env=env, to_grid=to_grid, S=S)
        return build_parts(C, shape, to_grid, S, field=field, env=env)
    C = COINS[name]; H, W = shape
    g = lambda p: to_grid(*p)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    BASE = env('SHEET_H', 15.0)            # the sheet's plateau
    ROLL = env('ROLL_H', 26.0)             # the rolls' rise above it
    CURL = env('CURL_H', 28.0)             # the curls' faces
    STAR = env('STAR_H', 30.0)             # the star's centre
    BW = env('BEVEL', 6.0)                 # the soft bevel off the field, grid px

    # the sheet: a plateau, its outline a smooth curve through the tracing
    sheet_poly = [g(p) for p in smooth_closed(C['sheet'])]
    sheet_cov = inside_poly(shape, sheet_poly)
    Hs = np.where(sheet_cov > 0, BASE, 0).astype(np.float32)
    # a faint swell from the depth (its big shapes only: smoothed hard, its overall bulge taken out)
    if dd is not None and env('DEPTH_UND', 3.0) > 0:
        m = (sheet_cov > 0.5).astype(np.float32)
        nb = lambda a, s: ndi.gaussian_filter(a * m, s) / np.maximum(ndi.gaussian_filter(m, s), 1e-3)
        und = nb(dd, 8 * S) - nb(dd, 45 * S)
        und = und / max(float(np.percentile(np.abs(und[m > 0]), 98)), 1e-6)
        Hs = Hs + np.clip(und, -1, 1) * env('DEPTH_UND', 3.0) * m

    # the rolls: cylinders (rounded ends), standing on the sheet's level; the curls: domed discs at the rolls' top
    Hr = np.zeros(shape, np.float32); cov = sheet_cov.copy(); dr = np.full(shape, 1e6, np.float32)
    for a, b, r in C['rolls']:
        A, B, R = g(a), g(b), r * S
        d = polyline_dist(shape, [A, B], R + 4 * env('CURVE_R', 14.0) * S)
        q = np.clip(1 - (d / R) ** 2, 0, 1)
        Hr = np.maximum(Hr, (BASE + ROLL) * np.sqrt(q))                 # (round right down to the field: no step at its edge)
        dr = np.minimum(dr, np.maximum(d - R, 0))
        cov = np.maximum(cov, np.clip(R - d + 0.5, 0, 1))
    for c, r in C['curls']:
        Cc, R = g(c), r * S
        d = np.hypot(xx - Cc[0], yy - Cc[1])
        t = np.clip((R - d) / (0.45 * R), 0, 1)
        Hr = np.maximum(Hr, (BASE + CURL) * np.sqrt(1 - (1 - t) ** 2) * (1 - 0.06 * (d / R) ** 2))
        cov = np.maximum(cov, np.clip(R - d + 0.5, 0, 1))

    # (the paper curving up into each roll: the sheet rises CURVE px over its last CURVE_R ref px before a roll)
    Hs = Hs + env('CURVE', 5.0) * np.exp(-dr / (env('CURVE_R', 14.0) * S)) * (sheet_cov > 0)

    # the star: eight faceted rays (a ridge down each, tapering to a point), its centre the highest
    st = C['star']; Cs = g(st['c']); Hst = np.zeros(shape, np.float32)
    for k in range(8):
        ang = k * math.pi / 4                                   # 0 right, then counter-clockwise (y down: minus sin)
        L = (st['long'][[3, 0, 2, 1][k // 2]] if k % 2 == 0 else st['diag']) * S
        w0 = (st['w_long'] if k % 2 == 0 else st['w_diag']) * S
        ux, uy = math.cos(ang), -math.sin(ang)
        px_, py_ = xx - Cs[0], yy - Cs[1]
        al = px_ * ux + py_ * uy; ac = np.abs(-px_ * uy + py_ * ux)
        t = np.clip(al / L, 0, 1); hw = w0 * (1 - t) + 0.4
        ridge = np.clip(1 - ac / hw, 0, 1) * (al > -w0) * (al < L)
        h = STAR * (0.30 + 0.70 * (1 - t) ** 1.2) * ridge
        Hst = np.maximum(Hst, h)
    star_cov = (Hst > 0.05).astype(np.float32)

    # one height, one coverage; the silhouette's soft even bevel: the height rises over BW px from the field
    Hm = np.maximum(np.maximum(Hs * (sheet_cov > 0.5), Hr), 0)
    cov = np.clip(cov, 0, 1)
    dt = sdf(cov)
    t = np.clip(dt / BW, 0, 1)
    ramp = ndi.gaussian_filter(1 - (1 - t) ** 2, env('RAMP_SOFT', 1.6))                                   # (slope 2/BW at the field, flat by BW: a soft, even bevel)
    Hm = Hm * ramp
    Hm = ndi.gaussian_filter(Hm, env('SOFT', 0.9))              # (the creases a hair rounded, nothing aliased)
    Hm = np.maximum(Hm, Hst)                                    # (the star: its facets are its own bevel)

    # the drawn lines: grooves of one width and depth; the text bars wider and flat-bottomed
    GW, GD = env('GROOVE_W', 1.9) * S, env('GROOVE_D', 5.5)    # half-width (ref px -> grid), depth (grid px)
    dl = np.full(shape, 1e6, np.float32)
    for ln in C['lines']:
        if ln[0] == 'circle':
            Cc, R = g(ln[1]), ln[2] * S
            dl = np.minimum(dl, np.abs(np.hypot(xx - Cc[0], yy - Cc[1]) - R))
        elif ln[0] == 'spiral':
            c, r0, r1, turns, a0 = ln[1:]
            th = np.linspace(0, 2 * math.pi * turns, int(200 * turns))
            rr = r0 - (r0 - r1) * th / th[-1]
            pts = [g((c[0] + r * math.cos(a0 + a), c[1] + r * math.sin(a0 + a))) for r, a in zip(rr, th)]
            dl = np.minimum(dl, polyline_dist(shape, pts, GW + 4))
        else:
            dl = np.minimum(dl, polyline_dist(shape, [g(p) for p in ln], GW + 4))
    groove = GD * 0.5 * (1 + np.cos(np.pi * np.clip(dl / GW, 0, 1)))          # a rounded U, GW each side
    BWID, BD = env('BAR_W', 5.0) * S, env('BAR_D', 6.0)
    db = np.full(shape, 1e6, np.float32)
    for ln in C['bars']: db = np.minimum(db, polyline_dist(shape, [g(p) for p in ln], BWID + 4))
    wall = env('BAR_WALL', 2.5)
    tb = np.clip((BWID - db) / wall, 0, 1); bar = BD * tb * tb * (3 - 2 * tb)      # flat bottom, soft even walls
    cut = np.maximum(groove, bar) * np.clip(dt / 3, 0, 1)
    Hm = Hm - cut
    cover = np.maximum(cov, star_cov)
    if field is not None: Hm = Hm * field; cover = cover * field
    return Hm.astype(np.float32), cover.astype(np.float32)


# ---------------------------------------------------------------------------------------------------------------------
# The general recipe (26 Nov, the other eleven faces): a face is a list of PARTS painted back to front (each a clean
# cast form with one soft, even bevel up from whatever lies under it, and a fine, even gap where it passes over another)
# and a list of GROOVES (the real drawn lines only, one even width and depth). Coordinates and sizes in reference px,
# heights in grid px (the field is 0; coinc2's sheet stands 15, its rolls 41). The faces' tracings are in coin_faces.py.
#
#   shape     an outline (smooth or with corners) standing z, optionally domed (dome px over round ref px) or tilted
#   tube      a round band along a smooth curve, its radius (and rise) per point: rods, strings, arms, shafts, ribbons
#   dome      an ellipse's spherical cap: knobs, the globe, bulbs
#   crescent  a disc less a disc, domed
#   blob      a union of discs, domed: clouds, curls
#   lathe     a turned form about a vertical axis, its half-width per height: pillars, stands, bases, ink pots
#   star      faceted rays from a centre (each its angle, length and width); 'ray': one tapered or diamond ray
#   rings     an armillary: tilted circles as round bands, depth-sorted so they pass cleanly over and under each other
#             and the globe, with an even gap at every crossing
# ---------------------------------------------------------------------------------------------------------------------

def catmull(pts, closed=False, n=12):
    """A Catmull-Rom curve through pts (any number of columns: x, y and per-point values ride along)."""
    P = np.asarray(pts, np.float64)
    if len(P) < 3: return P
    if not closed: P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []; m = len(P) if closed else len(P) - 3
    for i in range(m):
        if closed: p0, p1, p2, p3 = P[i - 1], P[i], P[(i + 1) % len(P)], P[(i + 2) % len(P)]
        else: p0, p1, p2, p3 = P[i], P[i + 1], P[i + 2], P[i + 3]
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    if not closed: out.append(P[-2])
    return np.asarray(out)


def resample(P, step):
    """P (n x k, first two columns x, y) resampled every `step` along its length."""
    P = np.asarray(P, np.float64)
    if len(P) < 2: return P
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))])
    m = max(2, int(np.ceil(s[-1] / step)) + 1); u = np.linspace(0, s[-1], m)
    return np.stack([np.interp(u, s, P[:, j]) for j in range(P.shape[1])], 1)


class Face:
    def __init__(self, shape, to_grid, S, env):
        self.shape, self.S, self.env = shape, S, env
        self.tg = lambda p: np.asarray(to_grid(p[0], p[1]), np.float64)
        self.H = np.zeros(shape, np.float32); self.cov = np.zeros(shape, np.float32)
        self.BW = env('BEVEL', 6.0); self.GAP = env('GAP', 2.2); self.GAPD = env('GAP_D', 5.0)

    def gpts(self, pts):
        """reference points (x, y, extra...) -> grid (sizes in the extra columns scaled to grid px)."""
        P = np.asarray(pts, np.float64).copy()
        for i in range(len(P)): P[i, :2] = self.tg(P[i, :2])
        return P

    def win(self, P, pad):
        H, W = self.shape
        x0, x1 = int(max(0, np.floor(P[:, 0].min() - pad))), int(min(W, np.ceil(P[:, 0].max() + pad) + 1))
        y0, y1 = int(max(0, np.floor(P[:, 1].min() - pad))), int(min(H, np.ceil(P[:, 1].max() + pad) + 1))
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        return (slice(y0, y1), slice(x0, x1)), yy, xx

    def place(self, sl, Hp, cp, mode='over', gap=None, bw=None, depth=None):
        """Paint a part: Hp its height (absolute), cp its antialiased coverage, both on the window sl."""
        if cp.max() <= 0.5: return
        Ho = self.H[sl]; d = sdf(cp)
        gap = self.GAP * self.S if gap is None else gap * self.S
        if gap > 0 and mode != 'sub':            # (where it passes over another part: an even gap, the field untouched)
            u = np.clip(-d / gap, 0, 1) * (d < 0)
            Ho = Ho - self.GAPD * np.sin(np.pi * np.clip(1 - u, 0, 1) * 0.5) ** 2 * (u < 1) * (d < 0) * np.clip(Ho / 4, 0, 1)
        bwp = min(self.BW if bw is None else bw * self.S, max(0.7 * float(d.max()), 1.0))
        t = np.clip(d / bwp, 0, 1); w = 1 - (1 - t) ** 2
        if mode == 'over': Hn = Ho + (Hp - Ho) * w
        elif mode == 'max': Hn = np.maximum(Ho, Ho + (Hp - Ho) * w)
        elif mode == 'sub': Hn = Ho - (depth if depth is not None else Hp) * w
        self.H[sl] = Hn
        if mode != 'sub': self.cov[sl] = np.maximum(self.cov[sl], cp)

    # -- the parts --------------------------------------------------------------------------------------------------
    def shape_part(self, p):
        pts = np.asarray(p['pts'], np.float64)
        poly = catmull(pts, closed=True, n=16) if p.get('smooth', True) else pts
        P = self.gpts(poly); sl, yy, xx = self.win(P, 12)
        y0, x0 = sl[0].start, sl[1].start
        cp = _poly_cov(P[:, :2] - [x0, y0], yy.shape)
        if 'minus' in p:                                     # (holes or bites: other outlines taken out)
            for q in p['minus']:
                Q = self.gpts(catmull(q, closed=True, n=16) if p.get('smooth', True) else q)
                cp = cp * (1 - _poly_cov(Q[:, :2] - [x0, y0], yy.shape))
        Hp = self._level(p, yy, xx)
        if p.get('dome', 0):
            dt = np.maximum(sdf(cp), 0) / (p.get('round', 20) * self.S)
            Hp = Hp + p['dome'] * np.sqrt(np.clip(dt, 0, 1) * (2 - np.clip(dt, 0, 1)))
        if p.get('hem'):                                     # (a banner's hem: an even groove hem ref px in from its edge)
            dh = sdf(cp) - p['hem'] * self.S; hw = p.get('hem_w', 1.5) * self.S
            Hp = Hp - p.get('hem_d', 3.5) * 0.5 * (1 + np.cos(np.pi * np.clip(np.abs(dh) / hw, 0, 1)))
        self.place(sl, Hp, cp, p.get('mode', 'over'), p.get('gap'), p.get('bw'), p.get('depth'))

    def _level(self, p, yy, xx):
        if 'grad' in p:                                       # (a tilted face: z0 at a, z1 at b)
            (a, z0), (b, z1) = p['grad']; A, B = self.tg(a), self.tg(b); e = B - A
            t = np.clip(((xx - A[0]) * e[0] + (yy - A[1]) * e[1]) / max(e @ e, 1e-9), 0, 1)
            return (z0 + (z1 - z0) * t).astype(np.float32)
        return np.full(yy.shape, float(p.get('z', 12)), np.float32)

    def tube(self, p):
        """pts: (x, y, r[, h]) ref px; height z + h * a round profile (h default: k * r grid px)."""
        P = np.asarray(p['pts'], np.float64)
        if P.shape[1] == 2: P = np.hstack([P, np.full((len(P), 1), p.get('r', 6.0))])
        if P.shape[1] == 3: P = np.hstack([P, np.full((len(P), 1), -1.0)])
        if p.get('smooth', True) and len(P) > 2: P = catmull(P, closed=p.get('closed', False), n=16)
        G = self.gpts(P); G[:, 2] *= self.S
        G[:, 3] = np.where(G[:, 3] < 0, np.minimum(G[:, 2] * p.get('k', 0.9), p.get('hmax', 14)), G[:, 3])
        G = resample(G, max(0.5, 0.06 * float(G[:, 2].min())))
        sl, yy, xx = self.win(G, G[:, 2].max() + 14)
        Hq = np.zeros(yy.shape, np.float32); cp = np.zeros(yy.shape, np.float32)
        y0, x0 = sl[0].start, sl[1].start
        for x, y, r, h in G:
            a0, a1 = int(max(0, y - y0 - r - 2)), int(min(yy.shape[0], y - y0 + r + 3))
            b0, b1 = int(max(0, x - x0 - r - 2)), int(min(yy.shape[1], x - x0 + r + 3))
            if a1 <= a0 or b1 <= b0: continue
            d = np.hypot(xx[a0:a1, b0:b1] - x, yy[a0:a1, b0:b1] - y)
            prof = h * np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1))
            Hq[a0:a1, b0:b1] = np.maximum(Hq[a0:a1, b0:b1], prof)
            cp[a0:a1, b0:b1] = np.maximum(cp[a0:a1, b0:b1], np.clip(r - d + 0.5, 0, 1))
        Hp = (self.H[sl] if p.get('rel') else self._level(p, yy, xx)) + Hq     # (rel: a cord lying on what is under it)
        self.place(sl, Hp, cp, p.get('mode', 'over'), p.get('gap'), p.get('bw', 2.0), p.get('depth'))

    def cyl(self, p):
        """a: b: the axis' ends (ref px), r: its radius (ref px), h: its rise (grid px): a cylinder lying in the coin with
        its ends cut square (a roll's open end), each end softened by the bevel only."""
        A, B = self.tg(p['a']), self.tg(p['b']); r = p['r'] * self.S; e = B - A; Lg = float(np.hypot(*e)); u = e / Lg
        sl, yy, xx = self.win(np.array([A, B]), r + 14)
        al = (xx - A[0]) * u[0] + (yy - A[1]) * u[1]; ac = np.abs(-(xx - A[0]) * u[1] + (yy - A[1]) * u[0])
        cp = np.clip(r - ac + 0.5, 0, 1) * np.clip(al + 0.5, 0, 1) * np.clip(Lg - al + 0.5, 0, 1)
        Hp = self._level(p, yy, xx) + p.get('h', 40.0) * np.sqrt(np.clip(1 - (ac / r) ** 2, 0, 1)) ** p.get('pw', 1.0)
        self.place(sl, Hp, cp, p.get('mode', 'over'), p.get('gap'), p.get('bw', 3.0), p.get('depth'))

    def dome(self, p):
        c = self.tg(p['c']); rx, ry = p['rx'] * self.S, p.get('ry', p['rx']) * self.S; a = math.radians(p.get('ang', 0))
        sl, yy, xx = self.win(np.array([c]), max(rx, ry) + 14)
        u = ((xx - c[0]) * math.cos(a) + (yy - c[1]) * math.sin(a)) / rx
        v = (-(xx - c[0]) * math.sin(a) + (yy - c[1]) * math.cos(a)) / ry
        q = np.hypot(u, v); cp = np.clip((1 - q) * min(rx, ry) + 0.5, 0, 1)
        Hp = self._level(p, yy, xx) + p.get('h', 10) * np.sqrt(np.clip(1 - q * q, 0, 1)) ** p.get('pw', 1.0)
        self.place(sl, Hp, cp, p.get('mode', 'over'), p.get('gap'), p.get('bw', 2.5), p.get('depth'))

    def crescent(self, p):
        c1, c2 = self.tg(p['c1']), self.tg(p['c2']); r1, r2 = p['r1'] * self.S, p['r2'] * self.S
        sl, yy, xx = self.win(np.array([c1]), r1 + 14)
        cp = np.clip(r1 - np.hypot(xx - c1[0], yy - c1[1]) + 0.5, 0, 1) * np.clip(np.hypot(xx - c2[0], yy - c2[1]) - r2 + 0.5, 0, 1)
        dt = np.maximum(sdf(cp), 0) / (p.get('round', 10) * self.S)
        Hp = self._level(p, yy, xx) + p.get('dome', 8) * np.sqrt(np.clip(dt, 0, 1) * (2 - np.clip(dt, 0, 1)))
        self.place(sl, Hp, cp, p.get('mode', 'over'), p.get('gap'), p.get('bw', 3.0))

    def blob(self, p):
        C = np.array([[*self.tg(c[:2]), c[2] * self.S] for c in p['circles']])
        sl, yy, xx = self.win(C, C[:, 2].max() + 14)
        cp = np.zeros(yy.shape, np.float32)
        for x, y, r in C: cp = np.maximum(cp, np.clip(r - np.hypot(xx - x, yy - y) + 0.5, 0, 1))
        cp = ndi.gaussian_filter(cp, 1.5 * self.S); cp = np.clip((cp - 0.5) * 3 + 0.5, 0, 1)   # (the unions' notches rounded)
        dt = np.maximum(sdf(cp), 0) / (p.get('round', 14) * self.S)
        Hp = self._level(p, yy, xx) + p.get('dome', 10) * np.sqrt(np.clip(dt, 0, 1) * (2 - np.clip(dt, 0, 1)))
        self.place(sl, Hp, cp, p.get('mode', 'over'), p.get('gap'), p.get('bw'))

    def lathe(self, p):
        """x: the axis (ref px); prof: (y, half-width) ref px down the form; height z + hcap * (1 - exp(-w / w0)),
        across it a rounded slab (edge radius rc ref px), so wider mouldings stand further out, as a turned form."""
        Pr = np.asarray(p['prof'], np.float64)
        xa = p['x']; ys = np.arange(Pr[0, 0], Pr[-1, 0] + 0.25, 0.25)
        w = np.interp(ys, Pr[:, 0], Pr[:, 1])
        w = ndi.gaussian_filter1d(w, p.get('soft', 2.0) * 4)      # (soft ref px: each moulding's corner a little rounded)
        pts = np.stack([np.full_like(ys, xa), ys], 1); G = self.gpts(pts)
        Wg = w * self.S; sl, yy, xx = self.win(np.vstack([G[:, :2] - [Wg.max(), 0], G[:, :2] + [Wg.max(), 0]]), 14)
        Ax = self.tg((xa, Pr[0, 0]))[0]
        wr = np.interp(yy[:, 0], G[:, 1], Wg, left=0, right=0)[:, None] * np.ones_like(xx)
        dx = np.abs(xx - Ax); rc = np.minimum(wr, p.get('rc', 18) * self.S)
        e = np.clip((dx - (wr - rc)) / np.maximum(rc, 1e-3), 0, 1)
        hc = p.get('hcap', 16) * (1 - np.exp(-wr / (p.get('w0', 25) * self.S)))
        Hp = self._level(p, yy, xx) + hc * np.sqrt(np.clip(1 - e * e, 0, 1))
        cp = np.clip(wr - dx + 0.5, 0, 1) * (wr > 0)
        self.place(sl, Hp, cp, p.get('mode', 'over'), p.get('gap'), p.get('bw', 2.5))

    def star(self, p):
        """rays: (angle deg clockwise from up, length, half-width) ref px; a ridge down each ray, tapering to its tip
        ('taper') or to both ends ('diamond': the ray's widest at 'mid' of its length, it starts at 'r0')."""
        c = self.tg(p['c']); rays = p['rays']; S = self.S
        L = max(r[1] for r in rays) * S + max(r[2] for r in rays) * S
        sl, yy, xx = self.win(np.array([c]), L + 10)
        Hst = np.zeros(yy.shape, np.float32); top = p.get('h', 30.0); z = p.get('z', 0.0)
        for ray in rays:
            ang, Lr, w0 = math.radians(ray[0]), ray[1] * S, ray[2] * S
            r0 = (ray[3] if len(ray) > 3 else p.get('r0', 0)) * S
            ux, uy = math.sin(ang), -math.cos(ang)
            px_, py_ = xx - c[0], yy - c[1]
            al = px_ * ux + py_ * uy - r0; ac = np.abs(-px_ * uy + py_ * ux)
            Ln = Lr - r0; t = np.clip(al / Ln, 0, 1)
            if p.get('kind', 'taper') == 'diamond':
                m = p.get('mid', 0.35); prof = np.where(t < m, t / m, (1 - t) / (1 - m)); hw = w0 * prof + 0.3
                hgt = (z + top * (0.35 + 0.65 * prof)) 
                ridge = np.clip(1 - ac / hw, 0, 1) * (al > 0) * (al < Ln)
            else:
                hw = w0 * (1 - t) + 0.4
                hgt = z + top * (0.30 + 0.70 * (1 - t) ** 1.2)
                ridge = np.clip(1 - ac / hw, 0, 1) * (al > -w0) * (al < Ln)
            Hst = np.maximum(Hst, hgt * ridge ** p.get('pw', 1.0))
        cp = (Hst > 0.05).astype(np.float32)
        Ho = self.H[sl]; self.H[sl] = np.where(Hst > Ho, Hst, Ho)
        self.cov[sl] = np.maximum(self.cov[sl], cp)
        self.late.append((sl, Hst))                                # (the star's facets are their own bevel: re-laid after the soften)

    def rings(self, p):
        """rings: (centre, a, b, angle deg, s, half-width[, zoff]) ref px: a circle tilted out of the coin, seen as an
        ellipse (major a at angle, minor b); s = +1: the arc on the minor axis' +side (down for angle 0) is in front.
        globe: (centre, R). Heights: z + zlift * depth + h * a round profile; the globe z + gh."""
        S = self.S; rings = p['rings']; zl = p.get('zlift', 8.0); z = p.get('z', 14.0); hb = p.get('h', 9.0)
        allp = []
        for rg in rings:
            c, a, b, ang = rg[0], rg[1], rg[2], math.radians(rg[3])
            allp += [(c[0] - a, c[1] - a), (c[0] + a, c[1] + a)]
        G = self.gpts(allp); sl, yy, xx = self.win(G, 30)
        y0, x0 = sl[0].start, sl[1].start
        Kc = np.full(yy.shape, -1e9, np.float32); Hc = np.zeros(yy.shape, np.float32); Ic = np.full(yy.shape, -1, np.int32)
        Km = np.full(yy.shape, -1e9, np.float32); Im = np.full(yy.shape, -1, np.int32)
        cp = np.zeros(yy.shape, np.float32)
        Rmax = max(r[1] for r in rings) * S
        gap = p.get('gap', 2.4) * S
        def merge(k, Zk, Hk, core, marg, cov):
            nonlocal Kc, Hc, Ic, Km, Im, cp
            m = core & (Zk > Kc); Kc = np.where(m, Zk, Kc); Hc = np.where(m, Hk, Hc); Ic = np.where(m, k, Ic)
            m2 = marg & (Zk > Km); Km = np.where(m2, Zk, Km); Im = np.where(m2, k, Im)
            cp = np.maximum(cp, cov)
        for k, rg in enumerate(rings):
            c, a, b, ang, s, r = rg[:6]; zoff = rg[6] if len(rg) > 6 else 0.0
            hk = rg[7] if len(rg) > 7 else hb
            ang = math.radians(ang); C = self.tg(c); a, b, r = a * S, b * S, r * S
            n = int(2 * math.pi * a / 0.7) + 8; t = np.linspace(0, 2 * math.pi, n, endpoint=False)
            e1 = np.array([math.cos(ang), math.sin(ang)]); e2 = np.array([-math.sin(ang), math.cos(ang)])
            pts = C + np.outer(a * np.cos(t), e1) + np.outer(b * np.sin(t), e2)
            zz = s * math.sqrt(max(a * a - b * b, 0)) * np.sin(t) + zoff * S
            Hk = np.zeros(yy.shape, np.float32); Zk = np.full(yy.shape, -1e9, np.float32); dmin = np.full(yy.shape, 1e9, np.float32)
            for (x, y), zv in zip(pts, zz):
                a0, a1 = int(max(0, y - y0 - r - gap - 2)), int(min(yy.shape[0], y - y0 + r + gap + 3))
                b0, b1 = int(max(0, x - x0 - r - gap - 2)), int(min(yy.shape[1], x - x0 + r + gap + 3))
                if a1 <= a0 or b1 <= b0: continue
                d = np.hypot(xx[a0:a1, b0:b1] - x, yy[a0:a1, b0:b1] - y)
                nb = d < dmin[a0:a1, b0:b1]
                dmin[a0:a1, b0:b1] = np.where(nb, d, dmin[a0:a1, b0:b1]); Zk[a0:a1, b0:b1] = np.where(nb, zv, Zk[a0:a1, b0:b1])
            prof = np.sqrt(np.clip(1 - (dmin / r) ** 2, 0, 1)) ** p.get('pw', 0.7)
            Hk = z + zl * Zk / Rmax + hk * prof
            merge(k, Zk, Hk, dmin < r, dmin < r + gap, np.clip(r - dmin + 0.5, 0, 1))
        if 'globe' in p:
            gc, gR = p['globe'][:2]; Cg = self.tg(gc); gR *= S
            d = np.hypot(xx - Cg[0], yy - Cg[1]); q = np.clip(1 - (d / gR) ** 2, 0, 1)
            Zg = (p['globe'][2] * S if len(p['globe']) > 2 else 0) + gR * np.sqrt(q) * p.get('gz', 0.5)
            Hg = z + p.get('gh', 22.0) * np.sqrt(q)
            merge(len(rings), Zg.astype(np.float32), Hg, d < gR, d < gR + gap, np.clip(gR - d + 0.5, 0, 1))
        groove = (Im >= 0) & (Ic >= 0) & (Im != Ic) & (Km > Kc)
        Hp = np.where(Ic >= 0, Hc, 0).astype(np.float32)
        Hp = Hp - np.where(groove, p.get('gapd', 7.0), 0)
        Hp = np.maximum(Hp, 0)
        cpx = np.clip(cp, 0, 1)
        self.place(sl, Hp, cpx, 'over', 0.0, p.get('bw', 2.0))
        if p.get('front_late', True):                             # (the crossings' gaps crisp: re-laid after the soften)
            self.late_gap.append((sl, groove.astype(np.float32) * p.get('gapd', 7.0) * 0.5))

    # -- the grooves -------------------------------------------------------------------------------------------------
    def groove_field(self, grooves):
        S = self.S; H, W = self.shape
        cut = np.zeros(self.shape, np.float32); cutf = np.zeros(self.shape, np.float32)
        self.cutb = np.zeros(self.shape, np.float32)
        for gv in grooves:
            if isinstance(gv, dict): kind = gv.get('t', 'line'); opt = gv
            else: kind, opt = 'line', {'pts': gv}
            gw, gd = opt.get('w', self.env('GROOVE_W', 1.9)) * S, opt.get('d', self.env('GROOVE_D', 5.5))
            lines = []
            if kind == 'line':
                P = np.asarray(opt['pts'], np.float64)
                if opt.get('smooth', False) and len(P) > 2: P = catmull(P, closed=opt.get('closed', False), n=16)
                elif opt.get('closed', False): P = np.vstack([P, P[:1]])
                lines.append(P)
            elif kind in ('circle', 'arc', 'ellipse'):
                c = opt['c']; a = opt.get('r', opt.get('a')); b = opt.get('b', a); ang = math.radians(opt.get('ang', 0))
                t0, t1 = math.radians(opt.get('a0', 0)), math.radians(opt.get('a1', 360))
                t = np.linspace(t0, t1, int(abs(t1 - t0) * a / 1.0) + 8)
                lines.append(np.stack([c[0] + a * np.cos(t) * math.cos(ang) - b * np.sin(t) * math.sin(ang),
                                       c[1] + a * np.cos(t) * math.sin(ang) + b * np.sin(t) * math.cos(ang)], 1))
            elif kind == 'spiral':
                c = opt['c']; r0, r1, turns, a0 = opt['r0'], opt['r1'], opt['turns'], opt.get('a0', 0.0)
                th = np.linspace(0, 2 * math.pi * turns, int(200 * turns)); sg = opt.get('dir', 1)
                rr = r0 - (r0 - r1) * th / th[-1]
                lines.append(np.stack([c[0] + rr * np.cos(a0 + sg * th), c[1] + rr * np.sin(a0 + sg * th)], 1))
            elif kind == 'barbs':                 # (a feather's barbs: lines off the shaft, toward the tip, every step)
                R = catmull(opt['rachis'], n=16); R = resample(R, 1.0)
                tang = np.gradient(R, axis=0); tang /= np.linalg.norm(tang, axis=1, keepdims=True)
                s0, s1 = opt.get('from', 0.0), opt.get('to', 1.0)
                L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(R, axis=0).T))])
                for side in opt.get('sides', (1, -1)):
                    for u in np.arange(s0 * L[-1], s1 * L[-1], opt['step']):
                        i = int(np.searchsorted(L, u)); i = min(i, len(R) - 1)
                        a = math.radians(opt['ang']) * side
                        tx, ty = tang[i]; dx, dy = tx * math.cos(a) - ty * math.sin(a), tx * math.sin(a) + ty * math.cos(a)
                        ln = opt['len']; cv = opt.get('curve', 0.0) * side
                        pts = [R[i] + [dx * ln * k / 6 + (-dy) * cv * ln * (k / 6) ** 2, dy * ln * k / 6 + dx * cv * ln * (k / 6) ** 2] for k in range(0, 7)]
                        pts[0] = R[i] + [dx * opt.get('skip', 3), dy * opt.get('skip', 3)]
                        lines.append(np.asarray(pts))
            for P in lines:
                G = self.gpts(P)
                d = polyline_dist(self.shape, [tuple(q) for q in G[:, :2]], gw + 4)
                if opt.get('flat', False):
                    wall = opt.get('wall', 2.0); tb = np.clip((gw - d) / wall, 0, 1); c_ = gd * tb * tb * (3 - 2 * tb)
                else: c_ = gd * 0.5 * (1 + np.cos(np.pi * np.clip(d / gw, 0, 1)))
                if opt.get('field', False): cutf = np.maximum(cutf, c_)
                elif opt.get('bg', False): self.cutb = np.maximum(self.cutb, c_)     # (on the field only: off where a part stands)
                else: cut = np.maximum(cut, c_)
        return cut, cutf


def _poly_cov(P, shape, ss=4):
    from PIL import Image, ImageDraw
    H, W = shape
    im = Image.new('L', (W * ss, H * ss), 0)
    ImageDraw.Draw(im).polygon([(x * ss + ss / 2 - 0.5, y * ss + ss / 2 - 0.5) for x, y in P], fill=255)
    return np.asarray(im.resize((W, H), Image.BOX), np.float32) / 255


def build_parts(C, shape, to_grid, S, field=None, env=lambda k, d: d):
    F = Face(shape, to_grid, S, env); F.late = []; F.late_gap = []
    for p in C['parts']:
        getattr(F, {'shape': 'shape_part'}.get(p['t'], p['t']))(p)
    Hm = ndi.gaussian_filter(F.H, env('SOFT', 0.9))
    for sl, g in F.late_gap: Hm[sl] = Hm[sl] - g
    for sl, Hst in F.late: Hm[sl] = np.maximum(Hm[sl], Hst)
    cov = np.clip(F.cov, 0, 1); dt = sdf(cov)
    cut, cutf = F.groove_field(C.get('grooves', []))
    Hm = Hm - cut * np.clip(dt / 3, 0, 1) - cutf - F.cutb * np.clip(-(dt + 1.5) / 3, 0, 1)
    if field is not None: Hm = Hm * field; cov = cov * field
    return Hm.astype(np.float32), cov.astype(np.float32)


# ---------------------------------------------------------------------------------------------------------------------
# The gentle path (coinm, Product Design: the sculpted figure kept, not redrawn): its earlier height (the depth recipe,
# out/NAME/NAME-height.npy less the blank coin) made calm. Pits filled and specks taken off (a small grey closing and
# opening), the bubbly crumple flattened by an edge-preserving (bilateral) filter, so folds, the profile and the hair
# keep their steps; the forms' middle band (2-7 grid px: curls, eye, lips, folds) given back at half strength; the
# depth model's low skirt round the figure (a broad lift of up to 5 px) taken off; specks under 300 px dropped; one soft
# even bevel up from a clean field.
# ---------------------------------------------------------------------------------------------------------------------
def gentle(name, C, field=None, env=lambda k, d: d, to_grid=None, S=1.0):
    import os, cv2
    here = os.path.dirname(os.path.abspath(__file__))
    F = (np.load(os.path.join(here, 'out', name, name + '-height.npy')) -
         np.load(os.path.join(here, 'out', name, 'blank-height.npy'))).astype(np.float32)
    m = F > C.get('lo', 2.0)
    m = ndi.binary_opening(m, iterations=2); m = ndi.binary_closing(m, iterations=2)
    G = np.where(m, F, 0).astype(np.float32)
    G = ndi.grey_closing(G, size=(5, 5)); G = ndi.grey_opening(G, size=(3, 3))
    base = G.copy()
    for _ in range(int(C.get('iters', 3))): G = cv2.bilateralFilter(G, 9, C.get('sigma_h', 2.2), C.get('sigma_s', 3.0))
    band = lambda X: ndi.gaussian_filter(X, 2.2) - ndi.gaussian_filter(X, 7.0)
    G = G + C.get('band', 0.5) * (band(base) - band(G))
    floor = ndi.gaussian_filter(np.minimum(ndi.grey_opening(G, size=(31, 31)), C.get('skirt', 5.0)), 5.0)
    G = np.where(m, np.maximum(G - floor, 0), 0)
    m = ndi.binary_opening(G > 0.3, iterations=2)
    lab, n = ndi.label(m); sz = ndi.sum(m, lab, range(1, n + 1)); m = np.isin(lab, 1 + np.nonzero(sz >= C.get('min_px', 800))[0])
    G = np.where(m, G, 0)
    t = np.clip(ndi.distance_transform_edt(m) / C.get('bevel', 5.0), 0, 1); G = G * (1 - (1 - t) ** 2)
    G = ndi.gaussian_filter(G, 0.8).astype(np.float32)
    cov = np.clip(ndi.gaussian_filter(m.astype(np.float32), 0.8), 0, 1)
    if C.get('grooves') and to_grid is not None:              # (the drawn lines lost in the calm: re-cut as even grooves)
        Fc = Face(G.shape, to_grid, S, env); cut, _ = Fc.groove_field(C['grooves'])
        G = G - cut * np.clip(sdf(cov) / 3, 0, 1)
    if field is not None: G = G * field; cov = cov * field
    return G, cov.astype(np.float32)
