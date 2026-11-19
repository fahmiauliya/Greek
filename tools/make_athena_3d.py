# The room's left panel (Athena), as one height field in the hero's way (one surface, everything rising softly out of
# the wall: a smooth max of each element over it, no vertical steps), traced from fahmi's reference
# (tools/ref/athena/ref-athena.png, 503 x 1536) and rendered as plain clay to compare shape only.
#
# Run (headless, Eevee):  blender -b -P make_athena_3d.py -- OUT_DIR [W] [clay|height]
#   clay:   OUT_DIR/athena-clay.png (W x 3W, default 1200) and OUT_DIR/athena-clay-head.png (W x W on the head)
#   height: OUT_DIR/athena-height.png (16-bit grey: 0 .. ZMAX px over the wall) and athena-height.npy, for the bake
#
# Everything is placed in the reference's own pixels, cropped to 500 x 1500 (x right, y down): 100 px = 1 Blender unit,
# the wall is z = 0 and the camera looks straight at it. The relief is compressed into the panel: the head deepest
# (about 60 px), the flower next (about 48), the drapery and the column about 35, the acanthus about 24.
#
#   wall      a gently uneven face with branching hairline cracks
#   column    Ionic, at the top left and again at the bottom left: half-round fluted shaft, echinus, abacus, volute
#   head      in profile facing right (inward): a traced silhouette, its half-thickness rising softly from the profile
#             line, with the brow, eye and lid, straight nose, lips, chin, cheekbone and jaw sculpted on; wavy locks
#   helmet    a Corinthian helmet pushed up off the face, its tall crest fanned out behind
#   drapery   the peplos over the shoulders, its folds falling from a round brooch
#   acanthus  scrolling stems with leaves: lobed, serrated, a midrib and veins, tips curling out of the wall
#   flowers   a large layered peony/poppy in front of the chest, a small rosette low on the right
import math, os, sys, time
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else 'out/athena3d')
RW = int(argv[1]) if len(argv) > 1 else 1200
PASS = argv[2] if len(argv) > 2 else 'clay'
env = lambda k, d: float(os.environ.get(k, d))
os.makedirs(OUT, exist_ok=True)
REF_W, REF_H = 500, 1500
S = env('GRID', 1.5)                                  # grid samples per reference px
ZMAX = 80.0                                           # the height pass's full scale, reference px
rng = np.random.default_rng(int(env('SEED', 11)))
t0 = time.time()

NX, NY = int(REF_W * S), int(REF_H * S)
X, Y = np.meshgrid((np.arange(NX) + 0.5) / S, (np.arange(NY) + 0.5) / S)   # reference px of each sample
H = np.zeros((NY, NX), np.float32)

# ---------------------------------------------------------------- helpers
def smax(a, b, k):                                    # a smooth max: b rises out of a with a fillet of k px
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return a * (1 - h) + b * h + k * h * (1 - h)

def box(x0, y0, x1, y1, pad=0):                       # the grid slice covering a reference-px box
    i0, i1 = max(0, int((y0 - pad) * S)), min(NY, int((y1 + pad) * S) + 1)
    j0, j1 = max(0, int((x0 - pad) * S)), min(NX, int((x1 + pad) * S) + 1)
    return (slice(i0, i1), slice(j0, j1))

MASK = np.zeros((NY, NX), np.float32)                # the carving (1) against the open wall (0)
def put(sl, h, k=4.0):                                # an element's height into the field (smooth max)
    h = h.astype(np.float32)
    H[sl] = np.where(h > 0, smax(H[sl], h, k), H[sl])   # (only where the element stands: no plateau round it)
    MASK[sl] = np.maximum(MASK[sl], np.clip(h / 3.0, 0, 1))

def blur(a, r):                                       # box blur, radius r grid px, three passes (about a gaussian)
    r = max(1, int(round(r)))
    for _ in range(3):
        for ax in (0, 1):
            pad = [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)]
            c = np.cumsum(np.pad(a, pad, mode='edge'), axis=ax, dtype=np.float64)
            a = ((c[2 * r + 1:] - c[:-2 * r - 1]) if ax == 0 else (c[:, 2 * r + 1:] - c[:, :-2 * r - 1])) / (2 * r + 1)
    return a.astype(np.float32)

def pillow(m, r, p=0.5):                              # a smooth rounded volume over a mask: no creases (r: ref px)
    b = blur(m.astype(np.float32), r * S / 1.7)
    return np.clip((2 * b - 1), 0, 1) ** p * (m > 0.5)

def waves(n, k0, k1, seed):                           # a smooth random field (sum of sinusoids), in ref px
    r = np.random.default_rng(seed)
    a = r.uniform(0, 2 * math.pi, n); k = np.exp(r.uniform(math.log(k0), math.log(k1), n))
    ph = r.uniform(0, 2 * math.pi, n); w = 1 / np.sqrt(k); w /= np.sqrt((w * w).sum() / 2)
    return lambda x, y: sum(w[i] * np.sin(k[i] * (np.cos(a[i]) * x + np.sin(a[i]) * y) + ph[i]) for i in range(n))

def seg_dist(px, py, pts):                            # distance (ref px) to a polyline, and the share along it
    best = np.full(px.shape, 1e9); along = np.zeros(px.shape); L = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    for i in range(len(pts) - 1):
        ax, ay = pts[i]; bx, by = pts[i + 1]; dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy + 1e-9
        t = np.clip(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1)
        d = np.hypot(px - ax - t * dx, py - ay - t * dy)
        m = d < best; best = np.where(m, d, best); along = np.where(m, (L[i] + t * math.sqrt(l2)) / L[-1], along)
    return best, along

def poly_inside(px, py, poly):                        # point in polygon (even-odd)
    inside = np.zeros(px.shape, bool); n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        c = ((y1 > py) != (y2 > py)) & (px < (x2 - x1) * (py - y1) / (y2 - y1 + 1e-9) + x1)
        inside ^= c
    return inside

def spline(ctrl, per=14):                             # Catmull-Rom through the control points
    c = np.asarray(ctrl, float); c = np.vstack([2 * c[0] - c[1], c, 2 * c[-1] - c[-2]]); out = []
    for i in range(1, len(c) - 2):
        p0, p1, p2, p3 = c[i - 1], c[i], c[i + 1], c[i + 2]
        for t in np.linspace(0, 1, per, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(c[-2]); return np.array(out)

def dome(d, r):                                       # 1 at the middle, 0 at the edge, a soft round rise
    u = np.clip(d / r, 0, 1); return np.sqrt(np.clip(1 - u * u, 0, 1))

# ---------------------------------------------------------------- the wall: uneven, with hairline cracks
H += 1.2 * waves(14, 1 / 90, 1 / 18, 3)(X, Y).astype(np.float32)
CRACK = np.zeros_like(H)
for c in range(int(env('CRACKS', 16))):
    p = np.array([rng.uniform(0, REF_W), rng.uniform(0, REF_H)]); ang = rng.uniform(0, 2 * math.pi); pts = [p.copy()]
    for _ in range(int(rng.integers(10, 26))):
        ang += rng.normal(0, 0.45); p = p + 9 * np.array([math.cos(ang), math.sin(ang)]); pts.append(p.copy())
    pts = np.array(pts); sl = box(pts[:, 0].min(), pts[:, 1].min(), pts[:, 0].max(), pts[:, 1].max(), 4)
    d, a = seg_dist(X[sl], Y[sl], pts)
    w = 0.7 + 0.6 * np.sin(a * math.pi)               # (thinner at its ends)
    CRACK[sl] = np.maximum(CRACK[sl], np.exp(-(d / w) ** 2))
H -= 2.6 * CRACK                                      # (carved over below where the carving stands)

# ---------------------------------------------------------------- the columns (Ionic): top left and bottom left
def volute(cx, cy, R, turns=2.6, sgn=1):
    th = np.linspace(0, turns * 2 * math.pi, 220); r = R * np.exp(-th / (turns * 2 * math.pi) * 1.6)
    pts = np.c_[cx + sgn * r * np.cos(th + math.pi / 2), cy - r * np.sin(th + math.pi / 2)]
    sl = box(cx - R, cy - R, cx + R, cy + R, 6)
    d, a = seg_dist(X[sl], Y[sl], pts)
    disc = 30 * dome(np.hypot(X[sl] - cx, Y[sl] - cy), R * 1.05)
    put(sl, disc + 7 * np.exp(-(d / (2.2 + 2.0 * (1 - a))) ** 2) - 3 * np.exp(-((d - 4) / 2.2) ** 2), 3)

def column(cx, r, y0, y1, cap_top=None, cap_bot=None):
    sl = box(cx - r, y0, cx + r, y1)
    dx = (X[sl] - cx) / r; inside = np.abs(dx) < 1
    th = np.arcsin(np.clip(dx, -1, 1))
    z = 0.55 * r * np.sqrt(np.clip(1 - dx * dx, 0, 1))
    fl = (th / math.pi * 18 + 0.5) % 1; z -= 4.0 * np.clip(np.sin(np.clip((fl - 0.12) / 0.76, 0, 1) * math.pi), 0, 1) ** 0.7 * np.sqrt(np.clip(1 - dx * dx, 0, 1))
    put(sl, np.where(inside, z, 0), 5)
    for cy, flip in ((cap_top, 1), (cap_bot, -1)):
        if cy is None: continue
        # abacus (a thin slab), echinus (an egg-and-dart band), the volute on the inner side
        sl = box(cx - r - 30, cy - 18, cx + r + 70, cy + 4)
        put(sl, np.where((X[sl] < cx + r + 60), 30.0, 0), 4)
        sl = box(cx - r - 10, cy + 4, cx + r + 40, cy + 40)
        eg = 26 + 4 * np.cos((X[sl] - cx) / 14 * math.pi) * np.clip(1 - np.abs(Y[sl] - cy - 22) / 18, 0, 1)
        put(sl, np.where(np.abs(Y[sl] - cy - 22) < 18, eg, 0), 4)
        volute(cx + r + 34, cy + 34, 40, sgn=1)

column(55, 72, 150, 1060, cap_top=55)
column(55, 72, 1290, 1500, cap_top=1215)

# ---------------------------------------------------------------- acanthus: stems and leaves
def leaf(bx, by, ang, L, W, curl, lobes=4, lift=0.0, layer=0.0):
    # an acanthus leaf, deeply carved: a broad blade on a spine that curls into a C, cut deep into 3-5 lobes; each
    # lobe cups up like a spoon and ends in 3 big pointed teeth; deep channels run from the spine to the cuts; the
    # tip rolls over and forward out of the wall, its underside a dark undercut
    ax = np.array([math.cos(ang), math.sin(ang)]); nx_ = np.array([-ax[1], ax[0]])
    b0 = np.array([bx, by])
    ctrl = [b0, b0 + ax * L * 0.45 + nx_ * curl * L * 0.10, b0 + ax * L * 0.85 + nx_ * curl * L * 0.40,
            b0 + ax * L * 0.90 + nx_ * curl * L * 0.80, b0 + ax * L * 0.62 + nx_ * curl * L * 1.0]
    pts = spline(ctrl, 26)
    sl = box(pts[:, 0].min(), pts[:, 1].min(), pts[:, 0].max(), pts[:, 1].max(), W + 6)
    d, s = seg_dist(X[sl], Y[sl], pts)
    env_ = np.sin(np.clip(s * 0.9 + 0.08, 0, 1) * math.pi) ** 0.35
    ph = (s * lobes + 0.15) % 1
    lobe = 0.22 + 0.78 * np.sin(ph * math.pi) ** 0.45                 # deep cuts between lobes
    tooth = (ph * 3) % 1
    teeth = 1 - 0.3 * tooth ** 1.3                                     # 3 big pointed teeth per lobe
    hw = W * env_ * lobe * teeth
    inside = d < hw
    u = np.clip(d / np.maximum(hw, 1e-3), 0, 1)
    z = (20 + lift) * (1 - u ** 2.4) ** 0.55 * (0.6 + 0.4 * env_)
    z += 9 * np.sin(ph * math.pi) * (u * (1 - u) * 4) ** 1.2 * 0.6      # each lobe cupped up toward its rim
    z += 18 * np.clip(s - 0.55, 0, 1) ** 1.2 * (1 - 0.5 * u)            # the tip rolling over, forward
    z -= 5 * np.exp(-(d / 2.2) ** 2) * (1 - 0.7 * s)                   # the spine's groove
    cutg = np.exp(-(ph / 0.08) ** 2) + np.exp(-((ph - 1.0) / 0.08) ** 2)
    z -= 12 * cutg * np.clip(u * 1.5, 0, 1)                              # deep channels to the cuts
    z -= 3 * np.exp(-(tooth / 0.14) ** 2) * (u > 0.5)                    # the notches between teeth
    z = z + layer * np.clip(u * 0 + 1, 0, 1) * (1 - 0.6 * u ** 4)       # (its own height in the stack: its rim stands over the leaf below)
    put(sl, np.where(inside, z, 0), 1.2)

def scroll_end(cx, cy, R, turns=1.6, sgn=1):                          # a stem's end rolled into a spiral volute
    th = np.linspace(0, turns * 2 * math.pi, 120); r = R * np.exp(-th / (turns * 2 * math.pi) * 1.4)
    pts = np.c_[cx + sgn * r * np.cos(th), cy + r * np.sin(th)]
    sl = box(cx - R - 8, cy - R - 8, cx + R + 8, cy + R + 8)
    d, a = seg_dist(X[sl], Y[sl], pts)
    rr = 7 * (1 - 0.5 * a)
    put(sl, np.where(d < rr, 16 + 6 * dome(d, rr) + 6 * a, 0), 2.5)

def stem(ctrl, r0, r1, leaves, side0=1, L=(60, 110), W=(20, 34), lift=0.0, scroll=0.0):
    pts = spline(ctrl, 16)
    sl = box(pts[:, 0].min(), pts[:, 1].min(), pts[:, 0].max(), pts[:, 1].max(), max(r0, r1) + 3)
    d, s = seg_dist(X[sl], Y[sl], pts)
    r = r0 + (r1 - r0) * s
    put(sl, np.where(d < r, 10 * dome(d, r) + 4, 0), 3)
    T = np.gradient(pts, axis=0); n = len(pts); side = side0
    leaves = max(2, int(round(leaves * 0.65)))
    for k in range(leaves):
        i = int((k + 0.5) / leaves * (n - 2)); p = pts[i]; t = T[i] / (np.linalg.norm(T[i]) + 1e-9)
        a = math.atan2(t[1], t[0]) + side * rng.uniform(0.3, 0.75)
        leaf(p[0], p[1], a, rng.uniform(*L), rng.uniform(*W) * 1.25, side * rng.uniform(0.8, 1.3), int(rng.integers(3, 6)), lift, layer=rng.uniform(0, 10))
        side = -side
    if scroll:
        e = pts[-1]; t = T[-1] / (np.linalg.norm(T[-1]) + 1e-9)
        scroll_end(e[0] + t[0] * scroll * 0.6, e[1] + t[1] * scroll * 0.6, scroll, sgn=side0)

# upper right: climbing past her face and the crest, ending in scrolls
stem([(480, 660), (445, 500), (460, 360), (425, 220), (370, 110), (340, 20)], 6, 4, 8, L=(130, 200), W=(46, 70), scroll=26)
stem([(510, 250), (470, 150), (445, 60)], 5, 3, 3, L=(110, 160), W=(40, 58))
stem([(500, 470), (470, 420), (430, 360)], 4, 3, 2, L=(100, 140), W=(36, 52))
# lower half: big scrolls filling round the flower and down to the foot
stem([(10, 1500), (110, 1380), (230, 1300), (360, 1180), (470, 1010), (485, 880)], 7, 4, 10, L=(160, 250), W=(56, 84), lift=4, scroll=34)
stem([(300, 1500), (260, 1420), (170, 1330), (120, 1200), (150, 1060), (250, 1000), (300, 1060), (255, 1110)], 6, 4, 9, L=(130, 200), W=(46, 70), lift=2, scroll=30)
stem([(500, 1440), (430, 1380), (420, 1300)], 5, 3, 3, L=(110, 170), W=(42, 62), scroll=22)
stem([(330, 980), (400, 900), (480, 760)], 5, 3, 4, L=(120, 170), W=(44, 64))
stem([(140, 1000), (60, 960), (20, 880)], 5, 3, 3, L=(110, 160), W=(40, 60))
stem([(200, 1480), (120, 1440), (40, 1460)], 5, 3, 3, L=(100, 150), W=(40, 56))

# ---------------------------------------------------------------- the drapery (peplos) and the brooch
BUST = [(60, 560), (130, 520), (215, 540), (300, 520), (380, 560), (430, 640), (440, 760), (410, 900), (330, 960), (170, 960), (90, 900), (60, 760)]
sl = box(40, 500, 460, 980)
inb = poly_inside(X[sl], Y[sl], BUST)
bx, by = 195, 574
# the peplos: heavy cloth gathered at the brooch, falling in deep folds that swing down and across the chest. Each
# fold is a rounded crest with a narrow, deep valley beside it (cloth tucked under), and smaller crumples ride on the
# big ones; toward the shoulders the folds fan out from the brooch
ang = np.arctan2(Y[sl] - by, X[sl] - bx); rr = np.hypot(X[sl] - bx, Y[sl] - by)
wv = waves(6, 1 / 140, 1 / 45, 8)(X[sl], Y[sl]); wv2 = waves(6, 1 / 40, 1 / 14, 9)(X[sl], Y[sl])
grav = np.clip((Y[sl] - by) / 300, 0, 1)                             # lower down, the folds hang straighter
phase = (ang * 24 + 0.035 * rr) * (1 - 0.55 * grav) + (X[sl] / 11) * 0.55 * grav + 2.2 * wv
c = np.cos(phase)
fold = (0.5 + 0.5 * c) ** 0.45 - 0.75 * np.exp(-((c + 1) / 0.12) ** 2)   # rounded crests, deep narrow valleys
crumple = 0.5 * np.abs(wv2) ** 0.7 * np.sign(wv2)
pl = pillow(inb, 38, 0.5)
z = 24 * pl + (13 * fold + 3.5 * crumple) * pillow(inb, 10, 0.7) * np.clip(rr / 30, 0, 1)
put(sl, np.where(inb, z, 0), 5)
sl = box(bx - 26, by - 26, bx + 26, by + 26)
rb = np.hypot(X[sl] - bx, Y[sl] - by); ab = np.arctan2(Y[sl] - by, X[sl] - bx)
br = 36 + 5 * dome(rb, 24) - 2.5 * np.exp(-((rb - 15) / 1.8) ** 2) + 2.0 * np.cos(ab * 10) * np.clip((15 - rb) / 15, 0, 1)
put(sl, np.where(rb < 24, br, 0), 2)

# ---------------------------------------------------------------- the head (profile, facing right) and the helmet
# The head: a traced silhouette (FACE, ref px) whose height rises softly from its edge (a pillow: steep at the
# profile line, full over the cheek), with the features sculpted on: the brow ridge, an almond eye with its heavy
# upper lid under the brow, the straight Greek nose in line with the forehead and its nostril wing, the cheekbone,
# full lips with their corners pressed in, a rounded chin and the jaw line. (HEAD_DEPTH: a depth map of the head,
# when there is one, takes its place: see make_athena_face.py.)
def g2(cx, cy, sx, sy, rot=0.0, sl=None):                # an oriented gaussian bump (ref px)
    Xa, Ya = (X, Y) if sl is None else (X[sl], Y[sl])
    c, s_ = math.cos(rot), math.sin(rot); u = (Xa - cx) * c + (Ya - cy) * s_; v = -(Xa - cx) * s_ + (Ya - cy) * c
    return np.exp(-((u / sx) ** 2 + (v / sy) ** 2))
FACE = [(397, 381), (385, 388), (389, 401), (388, 410), (389, 428), (391, 446), (389, 452), (380, 459), (372, 462), (371, 467),
        (375, 472), (368, 477), (372, 483), (366, 490), (367, 500), (360, 509), (346, 513), (334, 516), (322, 524), (318, 545),
        (322, 575), (335, 610), (240, 615), (252, 560), (252, 520), (240, 485), (222, 450), (212, 402), (300, 392)]
HEAD_BOX = (170, 365, 410, 630) if os.environ.get('HEAD_DEPTH') else (200, 375, 400, 620)   # (the depth head: as make_athena_face.py)
sl = box(*HEAD_BOX)
inh = poly_inside(X[sl], Y[sl], FACE)
HD = os.environ.get('HEAD_DEPTH', '')
if HD and os.path.exists(HD):                             # the head's depth from fahmi's carving (make_athena_face.py)
    hd = np.load(HD).astype(np.float32)
    fy = np.clip((Y[sl] - HEAD_BOX[1]) / (HEAD_BOX[3] - HEAD_BOX[1]) * (hd.shape[0] - 1), 0, hd.shape[0] - 1.001)
    fx = np.clip((X[sl] - HEAD_BOX[0]) / (HEAD_BOX[2] - HEAD_BOX[0]) * (hd.shape[1] - 1), 0, hd.shape[1] - 1.001)
    yy, xx = fy.astype(int), fx.astype(int); ty, tx = fy - yy, fx - xx
    bil = lambda a: (a[yy, xx] * (1 - tx) + a[yy, xx + 1] * tx) * (1 - ty) + (a[yy + 1, xx] * (1 - tx) + a[yy + 1, xx + 1] * tx) * ty
    dv = bil(hd)                                           # (bilinear: no banding)
    head = dv > env('HEAD_CUT', 0.36)                       # the head against its background (the depth's own silhouette)
    rel = np.clip((dv - env('HEAD_CUT', 0.36)) / (1 - env('HEAD_CUT', 0.36)), 0, 1)
    # fade where the box cuts the hair (left, top) and the shoulder (below the neck: the modelled drapery takes over)
    fade = np.clip((X[sl] - HEAD_BOX[0]) / 45, 0, 1) ** 1.5 * np.clip((HEAD_BOX[3] - 40 - Y[sl]) / 40, 0, 1)
    z = 10 + env('HEAD_Z', 72) * rel ** 0.9
    LUM = os.path.join(os.path.dirname(HD), 'athena-head-lum.npy')
    if os.path.exists(LUM) and env('HEAD_LUM', 0.0) > 0:   # a little of the carving's own fine detail, into the height only
        lum = np.load(LUM).astype(np.float32); lv = bil(lum)
        z = z + env('HEAD_LUM', 2.5) * (lv - blur(lv, 3 * S)) / max(float(np.std(lv)), 1e-3)
    z = z * pillow(head, 5, 0.5) * fade
    put(sl, np.where(head, z, 0), 4)
else:
    G = lambda *a, **k: g2(*a, sl=sl, **k)
    z = 56 * pillow(inh, 30, 0.45) + 6 * pillow(inh, 70, 1.0)
    z += 5 * G(386, 401, 9, 3.2, 0.25) - 9 * G(362, 412, 13, 8)
    z += 4.5 * G(364, 413, 8, 3.6, -0.15) * (G(362, 412, 13, 8) > 0.2) + 3 * G(366, 408, 9, 1.6, -0.2) - 2 * G(375, 413, 3, 1.4, 0.4)
    z += 4 * G(352, 436, 18, 10, 0.5) + 3.5 * G(377, 456, 7, 5) - 3 * G(383, 454, 2.5, 2)
    z += 3 * G(370, 472, 6, 3) + 3 * G(368, 484, 6, 3.4) - 2.5 * G(363, 478, 3, 2.2) + 3 * G(360, 500, 9, 7)
    z -= 3 * G(325, 505, 30, 3, -0.35) + 4 * G(338, 560, 10, 30)
    put(sl, np.where(inh, z, 0), 5)
# hair: wavy locks from under the helmet's back, over where the ear is, down the nape (each lock a twisted strand);
# not with the depth head (its own hair is in the depth)
for k in range(0 if (HD and os.path.exists(HD)) else 14):
    q = k / 13
    p0 = (318 - 95 * q, 392 + 6 * q); p1 = (300 - 95 * q, 425 + 30 * q); p2 = (285 - 85 * q, 462 + 45 * q); p3 = (265 - 65 * q, 505 + 45 * q)
    wob = 7 * math.sin(k * 1.9)
    pts = spline([p0, (p1[0] + wob, p1[1]), (p2[0] - wob, p2[1]), (p3[0] + 0.5 * wob, p3[1])], 16)
    sl = box(pts[:, 0].min(), pts[:, 1].min(), pts[:, 0].max(), pts[:, 1].max(), 12)
    d, s2 = seg_dist(X[sl], Y[sl], pts)
    r = 8.5 * (1 - 0.45 * s2)
    lock = 50 + 7 * dome(d, r) - 9 * s2 + 2.4 * np.sin(s2 * 26 + k * 1.3 + d * 0.4)
    put(sl, np.where(d < r, lock, 0), 2.0)

# the helmet: a dome over the skull pushed up off the face, a raised brim band with its visor at the front
hx, hy = 298, 343
sl = box(195, 280, 405, 405)
eh = np.hypot((X[sl] - hx) / 100, (Y[sl] - hy) / 60)
below = Y[sl] - (400 - (X[sl] - 210) * 20 / 187)                           # the brim's lower line, (210, 400) to (397, 380)
cap = (eh < 1) & (below < 0)
z = 50 + 16 * np.sqrt(np.clip(1 - eh * eh, 0, 1))
band = np.clip(1 - np.abs(below + 9) / 9, 0, 1)
z += 5 * band ** 0.5 - 2 * np.exp(-((below + 18) / 1.5) ** 2)             # the brim band and a groove above it
z += 2.5 * np.exp(-(((X[sl] - 300) / 22) ** 2 + ((Y[sl] - 322) / 18) ** 2))   # an embossed boss
put(sl, np.where(cap, z, 0), 5)
# the crest: flowing horsehair from a holder on the crown: bundles of fine strands fanning up and back, their tips
# ragged, the tail falling down the back of the head
cx_, cy_ = 268, 300
sl = box(110, 140, 430, 470)
rc = np.hypot(X[sl] - cx_, Y[sl] - cy_); ac = np.arctan2(-(Y[sl] - cy_), X[sl] - cx_)      # (up = +, radians)
a0, a1 = math.radians(14), math.radians(222)
tt = np.clip((ac - a0) / (a1 - a0), 0, 1)
bend = 0.05 * np.sin(rc / 30)                                              # the strands sway as they go out
tb = tt + bend * (rc - 50) / 100
strand = np.abs(np.sin(tb * 90 * math.pi)) ** 0.5                          # fine strands
bundle = np.abs(np.sin(tb * 14 * math.pi)) ** 0.8                          # in bundles
tips = 140 + 22 * np.sin(tt * math.pi) - 40 * tt ** 3 - 14 * np.abs(np.sin(tb * 31 * math.pi)) ** 3   # ragged ends
fan = (ac > a0) & (ac < a1) & (rc > 50) & (rc < tips)
u_ = np.clip((rc - 50) / np.maximum(tips - 50, 1), 0, 1)
pl = pillow(fan, 22, 0.6)
z = 30 + 16 * pl * (1 - 0.4 * u_) + 4 * bundle * pl + 2.2 * strand * pl - 4 * tt
put(sl, np.where(fan, z, 0), 3)
sl = box(240, 270, 300, 310)                                                 # the holder
put(sl, np.where(np.hypot((X[sl] - 268) / 26, (Y[sl] - 292) / 12) < 1, 62.0, 0), 4)

# ---------------------------------------------------------------- the flowers
def flower(fx, fy, R, rings=3, petals=9, zc=48, seed=0):
    r_ = np.random.default_rng(seed)
    sl = box(fx - R * 1.05, fy - R * 1.05, fx + R * 1.05, fy + R * 1.05)
    rr = np.hypot(X[sl] - fx, Y[sl] - fy); aa = np.arctan2(Y[sl] - fy, X[sl] - fx)
    for k in range(rings):
        Rk = R * (1 - 0.27 * k); n = petals + 2 * k; ph = r_.uniform(0, 2 * math.pi)
        edge = Rk * (0.78 + 0.22 * np.abs(np.cos((aa * n + ph) / 2)) ** 0.6) * (1 + 0.04 * np.sin(aa * n * 4 + ph))   # ruffled rims
        inside = rr < edge
        u = np.clip(rr / edge, 0, 1)
        z = zc * (0.45 + 0.18 * k) + 7 * u ** 3 - 3 * u                                # each petal cups up at its rim
        z += 1.6 * np.sin(aa * n * 3 + rr * 0.25 + ph)                                 # the ruffles' fine folds
        z -= 4 * np.exp(-((((aa * n + ph) / (2 * math.pi)) % 1 - 0.5) / 0.04) ** 2) * (u > 0.3)   # gaps between petals
        put(sl, np.where(inside, z, 0), 3)
    c = R * 0.24; inc = rr < c
    seeds = 0.5 + 0.5 * np.cos(X[sl] * 1.1) * np.cos(Y[sl] * 1.1)
    put(sl, np.where(inc, zc * 1.05 + 4 * dome(rr, c) + 2.2 * seeds, 0), 2)

flower(170, 830, 122, rings=3, petals=9, zc=46, seed=2)
flower(372, 1185, 56, rings=2, petals=12, zc=34, seed=5)

H = np.maximum(H, -4.0)
print('ATHENA field %dx%d: min %.1f max %.1f px, %.1f s' % (NX, NY, H.min(), H.max(), time.time() - t0))

# ---------------------------------------------------------------- Blender: the field as a mesh, clay, the hero light
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
U = 0.01
xs = (np.arange(NX) + 0.5) / S; ys = (np.arange(NY) + 0.5) / S
gx, gy = np.meshgrid((xs - REF_W / 2) * U, (REF_H / 2 - ys) * U)
V = np.stack([gx, gy, H * U], -1).reshape(-1, 3).astype(np.float32)
r_, c_ = np.meshgrid(np.arange(NY - 1), np.arange(NX - 1), indexing='ij')
a = r_ * NX + c_; F = np.stack([a, a + NX, a + NX + 1, a + 1], -1).reshape(-1, 4).astype(np.int32)
me = bpy.data.meshes.new('Panel'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel())
me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32))
me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
ob = bpy.data.objects.new('Panel', me); scene.collection.objects.link(ob)
CLAY = bpy.data.materials.new('Clay'); CLAY.use_nodes = True
bsdf = CLAY.node_tree.nodes['Principled BSDF']
bsdf.inputs['Base Color'].default_value = (0.62, 0.6, 0.57, 1); bsdf.inputs['Roughness'].default_value = 0.85
if 'Specular IOR Level' in bsdf.inputs: bsdf.inputs['Specular IOR Level'].default_value = 0.2
me.materials.append(CLAY)

sun = bpy.data.lights.new('Sun', 'SUN'); sun.energy = 2.4 * env('KEY', 1.32); sun.angle = math.radians(env('SUN_ANGLE', 10))
so = bpy.data.objects.new('Sun', sun); scene.collection.objects.link(so)
d = np.array([-0.55, 0.62, env('SUN_Z', 1.6)]); d /= np.linalg.norm(d); d = -d
so.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(-d[0], d[1]))
world = bpy.data.worlds.new('W'); scene.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.5 * env('FILL', 0.62),) * 3 + (1,)
cd = bpy.data.cameras.new('Cam'); cd.type = 'ORTHO'; cd.ortho_scale = REF_H * U; cd.sensor_fit = 'VERTICAL'
cd.clip_start = 0.01; cd.clip_end = 20
cam = bpy.data.objects.new('Cam', cd); scene.collection.objects.link(cam); cam.location = (0, 0, 8); scene.camera = cam
r = scene.render
r.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in r.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
ee = scene.eevee
for k, v in (('taa_render_samples', 48), ('use_shadows', True), ('use_raytracing', True), ('use_fast_gi', True),
             ('fast_gi_distance', 0.3), ('shadow_ray_count', 2), ('shadow_step_count', 8)):
    if hasattr(ee, k):
        try: setattr(ee, k, v)
        except Exception: pass
scene.view_settings.view_transform = 'Standard'
r.image_settings.file_format = 'PNG'

if PASS == 'height':
    from PIL import Image  # noqa (Blender may lack PIL: the .npy is the one the bake reads)
else:
    r.resolution_x, r.resolution_y, r.resolution_percentage = RW, RW * 3, 100
    r.filepath = os.path.join(OUT, 'athena-clay.png'); tb = time.time(); bpy.ops.render.render(write_still=True)
    print('render %.1f s' % (time.time() - tb))
    # the head, square: centred on the face and helmet
    hcx, hcy, hs = 255, 380, 400
    cd.sensor_fit = 'AUTO'; cd.ortho_scale = hs * U
    cam.location = ((hcx - REF_W / 2) * U, (REF_H / 2 - hcy) * U, 8)
    r.resolution_x = r.resolution_y = RW
    r.filepath = os.path.join(OUT, 'athena-clay-head.png'); bpy.ops.render.render(write_still=True)
np.save(os.path.join(OUT, 'athena-height.npy'), H); np.save(os.path.join(OUT, 'athena-mask.npy'), MASK)
print('ATHENA done, %.1f s' % (time.time() - t0))
