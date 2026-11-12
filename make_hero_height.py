# Hero height field for Option 1, v2: tight carving silhouettes, crisp edges, wall extended to 2:1.
# Run: .venv/bin/python -I make_hero_height.py [W H]      (default 3840 1920, the final bake size, 2:1)
# In:  work/no-words.png  the Option 1 panel without its words, 1920 x 1280 (make_clean.py)
#      work/depth.npy     Depth Anything V2 Small at its own size (big volumes)
#      work/depth_hi.npy  the same at 1274 px (fine shape and the silhouettes)
#      work/words.png     the word map, white = letter, 1920 x 1280
# Out (all H x W, float32, frame units: the frame is 2 wide and 1 tall, as in B2):
#      work/hero_relief.npy  the objects, 0 = open wall
#      work/hero_cut.npy     the carved letters (0 or below)
#      work/hero_mask.npy    the carving's silhouette, 1 px bevel: the metal mask
#      work/hero_edge.npy    signed distance to the silhouette, frame units (+ inside)
#      work/hero_height.npy  relief + cut;  work/hero_words.npy letter coverage
#      work/hero_height_preview.jpg, work/hero_mask_preview.png  quick checks
#
# v1 -> v2 (fahmi's outline note):
#   - the mask is the carving's own silhouette from the fine depth pass, with a 1 px bevel:
#     no dilation, no feather, the wall outside stays flat (v1 sat each object on a soft pad)
#   - thin parts (leaves, branches, small detail) get a rounded body plus the sketch's shading;
#     depth shapes only the big volumes (trunk, bodies, medallion, owl, rock)
#   - the 3:2 sketch sits in the middle of a 2:1 wall; the extra wall left and right is plain
import sys, os, numpy as np, cv2
from scipy import ndimage as ndi
from PIL import Image

W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (3840, 1920)
env = lambda k, d: float(os.environ.get(k, d))
G = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)

# ---- layout: the sketch (3:2) in the middle of the frame, plain wall on both sides
WC = int(round(H * 1.5))                  # sketch width at the bake size
PL = (W - WC) // 2; PR = W - WC - PL      # wall added left and right
SK = WC / W                               # the sketch's share of the frame width (0.75 at 2:1)

# ---- the knobs (frame units). v1 numbers times SK, so the carving keeps its look on the wider frame
OBJ_HEIGHT = env('OBJ_HEIGHT', 0.030 * SK)  # tallest relief above the wall
THIN = env('THIN', 0.0042 * SK)             # body of the thin parts (leaves, twigs): rounded, crisp edge
DETAIL = env('DETAIL', 0.0022 * SK)         # fine carving from the sketch's shading (hair, leaves, feathers)
WORD_DEPTH = env('WORD_DEPTH', 0.0026 * SK) # how deep the letters are cut
THRESH = env('THRESH', 0.032)               # relief detail that marks the region of an object (grey 0..1)
SILT = env('SILT', 0.015)                   # fine depth bump that counts as carving

g0 = cv2.cvtColor(cv2.imread('work/no-words.png'), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
h0, w0 = g0.shape                                             # 1280 x 1920 work size

# ---- 1. where the objects are (rough region, used to fit the wall and to bound the silhouette)
det = G(np.abs(g0 - G(g0, 8)), 2)
m = det > THRESH
m = ndi.binary_opening(m, iterations=1)
m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) > 0
filled = ndi.binary_fill_holes(m)
lab, n = ndi.label(m)
sizes = ndi.sum(m, lab, range(1, n + 1))
keep = np.zeros(n + 1, bool); keep[1:] = sizes > 1500
m = ndi.binary_dilation(keep[lab], iterations=6)

# the sketch's dark vignette fools the detail test at two corners, so these are named
# (1920 x 1280 sketch px): CLEAR = always open wall, ADD = always object
CLEAR = [(0, 0, 98, 300), (0, 0, 420, 40)]                    # top-left: mottled wall beside the warrior panel
# the owl's rock, one mound: its far side is lost in the sketch's dark corner, so it is drawn here,
# ending inside the sketch now that the wall carries on to the right
ROCK = [(1650, 1280), (1668, 1236), (1700, 1190), (1725, 1150), (1790, 1133), (1868, 1134), (1893, 1158),
        (1900, 1196), (1904, 1240), (1905, 1280)]
for (x0, y0, x1, y1) in CLEAR:
    m[y0:y1, x0:x1] = False
rock = np.zeros(m.shape, np.uint8); cv2.fillPoly(rock, [np.array(ROCK, np.int32)], 1)
rng = np.random.default_rng(3)                                # a rough broken edge, not a clean polygon
rough = G(rng.standard_normal(m.shape).astype(np.float32), 4); rough /= rough.std()
rock = (G(rock.astype(np.float32), 5) + 0.12 * rough) > 0.5
m |= rock
yy, xx = np.mgrid[0:h0, 0:w0]
MEDALLION = (1585, 287, 226)                                  # centre x, y and radius just inside the ring (sketch px)
m |= (xx - MEDALLION[0]) ** 2 + (yy - MEDALLION[1]) ** 2 < MEDALLION[2] ** 2
hl, hn = ndi.label(ndi.binary_fill_holes(m) & ~m)             # small gaps inside an object close
hs = ndi.sum(np.ones_like(hl), hl, range(1, hn + 1)); sm = np.zeros(hn + 1, bool); sm[1:] = hs < 2500
m |= sm[hl]

# ---- 2. big volumes from depth, with the wall surface taken away
D = np.load('work/depth.npy')
Dh = np.load('work/depth_hi.npy')
wall = (~ndi.binary_dilation(m, iterations=12)).astype(np.float32)
num, den = G(D * wall, 70), G(wall, 70)
for s in (140, 280):
    num2, den2 = G(D * wall, s), G(wall, s)
    weak = den < 0.05
    num = np.where(weak, num2, num); den = np.where(weak, den2, den)
raw = D - num / np.maximum(den, 1e-6)
big = np.maximum(raw, 0) * m
big = big / max(float(np.percentile(big[m], 99.7)), 1e-6)
big = np.minimum(big, 1.0 + 0.2 * np.tanh(big - 1.0))
FLOOR = env('FLOOR', 0.10)                                    # the depth model's soft skirt is dropped
big = np.clip((big - FLOOR) / (1 - FLOOR), 0, None) ** 0.85

# ---- 3. the silhouette: where the carving really stands off the wall
dd = Dh - G(Dh, 25)                                           # fine depth bump: leaves, twigs, outlines
# thin leaves the depth pass misses still show in the sketch's fine shading
gn = g0 / np.maximum(G(g0, 30), 1e-3)                         # the vignette taken out
df = G(np.abs(gn - G(gn, 4)), 1.2)
leaf = cv2.morphologyEx((df > env('LEAF', 0.09)).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0
leaf = ndi.binary_fill_holes(leaf) & ndi.binary_dilation(dd > SILT * 0.5, iterations=4)   # only where the depth agrees a little
# big smooth volumes (a chest, a body) count when they are large; small soft ovals (depth noise in the canopy) do not
bigreg = big > 0.12
lb, nb = ndi.label(bigreg); zb = ndi.sum(bigreg, lb, range(1, nb + 1)); kb = np.zeros(nb + 1, bool); kb[1:] = zb > env('BIG_AREA', 6000)
sil = ((dd > SILT) | (big > env('BIG_SIL', 0.25)) | kb[lb] | leaf) & m
sil = ndi.binary_opening(sil, iterations=1)
# holes inside one carving (a face, a body) close; the wall between branches stays open
f2 = ndi.binary_fill_holes(sil); hl, hn = ndi.label(f2 & ~sil)
hs = ndi.sum(np.ones_like(hl), hl, range(1, hn + 1)); small = np.zeros(hn + 1, bool); small[1:] = hs < env('HOLE', 900)
sil |= small[hl]
# the flat grounds of the two framed panels are part of the object (they look like wall in the sketch)
sil |= (xx - MEDALLION[0]) ** 2 + (yy - MEDALLION[1]) ** 2 < MEDALLION[2] ** 2
FILL_AT = [(262, 222)]                                        # the warrior panel's ground
hl, hn = ndi.label(ndi.binary_fill_holes(sil) & ~sil)
for (x, y) in FILL_AT:
    if hl[y, x]: sil |= hl == hl[y, x]
sil = (sil & ~((yy > 1150) & (xx > 1640) & ~rock)) | rock   # the drawn mound is the rock's outline
l3, n3 = ndi.label(sil); s3 = ndi.sum(sil, l3, range(1, n3 + 1)); k3 = np.zeros(n3 + 1, bool); k3[1:] = s3 > 120
sil = k3[l3]
print('silhouette cover %.1f%%' % (100 * sil.mean()))

# ---- 4. the shape inside the silhouette
inside = ndi.distance_transform_edt(sil)                      # px to the outline
edge1 = np.clip(G(sil.astype(np.float32), 0.6), 0, 1)        # the 1 px bevel
body = THIN / OBJ_HEIGHT * (0.55 + 0.45 * np.clip(inside / 6.0, 0, 1) ** 0.6)   # thin parts: rounded body, crisp edge
fine = np.clip(dd / max(float(np.percentile(dd[sil], 99)), 1e-6), 0, 1) * 0.25    # the fine depth's own rounding
# the rock: one raised mass (the whole rock silhouette below the owl's feet, not only the named corner)
rockzone = rock
rockd = ndi.distance_transform_edt(rockzone)
rockb = env('ROCK', 0.5) * np.clip(rockd / 60.0, 0, 1) ** 0.7
rel = np.maximum(big, body + fine) * edge1
rel = np.where(rock, rockb, rel)                              # the rock rises from the wall, rough, no step (the depth there is the dark corner)
hp = g0 - G(g0, 3)                                            # the sketch's own shading: hair, leaves, feathers
hp = np.clip(hp / max(float(hp[sil].std()), 1e-6), -3, 3) / 3
hp = np.where(rock, np.clip(hp * 1.8, -1, 1), hp)
hp = hp * edge1

# ---- 5. onto the 2:1 frame: sketch in the middle, plain wall on both sides
def place(a, fade=True):
    """Resize a sketch-size map to the bake size and pad it to the full frame. Carving that runs
    off the sketch's side edge (the owl's rock) tapers out over a short stretch instead of stopping."""
    a = cv2.resize(a.astype(np.float32), (WC, H), interpolation=cv2.INTER_CUBIC)
    out = np.zeros((H, W), np.float32); out[:, PL:PL + WC] = a
    if fade:
        T = max(1, int(0.02 * W))
        ramp = (1 - np.linspace(0, 1, T, dtype=np.float32)) ** 2
        k = min(T, PR, PL, WC)
        if k:                                                 # mirrored, so the stone's texture carries on
            runs_r = G((np.abs(a[:, -1:]) > 1e-4).astype(np.float32), 3)   # only rows where carving reaches the edge
            runs_l = G((np.abs(a[:, :1]) > 1e-4).astype(np.float32), 3)
            out[:, PL + WC:PL + WC + k] = a[:, WC - 1:WC - 1 - k:-1] * ramp[:k] * runs_r
            out[:, PL - k:PL] = (a[:, 1:k + 1] * ramp[:k, None].T * runs_l)[:, ::-1]
    return out

REL, HP = place(rel), place(hp)
MASK = np.clip(place(edge1), 0, 1)
RELIEF = OBJ_HEIGHT * REL + DETAIL * HP

# ---- v3 (plan A): a fluted Doric pilaster at each outer edge of the wall, an olive branch winding
# up the left one, and ΑΘΗΝΑΙ ΠΑΡΘΕΝΩΙ ("to Athena the Maiden") cut into the right one's base.
# All from code. COLUMNS=0 leaves them out. COL_X = centre (frame units from the middle),
# COL_W = width scale (1 = the first test). Frame units: x -1..1, y -0.5..0.5 (up).
PXF = 2.0 / W                                                 # frame units per bake px
_xf = (np.arange(W, dtype=np.float32) + 0.5) * PXF - 1.0
_yf = 0.5 - (np.arange(H, dtype=np.float32) + 0.5) * PXF
XF, YF = np.meshgrid(_xf, _yf)
COL_CUT = np.zeros((H, W), np.float32)

def _ss(e0, e1, v):
    t = np.clip((v - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

PLINTH = (-0.500, -0.462)                                     # tall enough for two lines of letters
def pilaster(xc, k):
    dx = XF - xc
    out = np.zeros((H, W), np.float32); edge = np.full((H, W), -1.0, np.float32)
    def put(h, e):
        nonlocal out, edge
        out = np.maximum(out, h); edge = np.maximum(edge, e)
    def box(hw, y0, y1, depth, round_=0.004):
        e = np.minimum(hw - np.abs(dx), np.minimum(YF - y0, y1 - YF))
        return np.where(e > 0, depth * (0.75 + 0.25 * _ss(0, round_, e)), 0.0), e
    D = OBJ_HEIGHT
    put(*box(0.078 * k, PLINTH[0], PLINTH[1], 0.42 * D))                     # plinth
    ty0, ty1 = PLINTH[1], PLINTH[1] + 0.024                                   # torus
    t = np.clip((YF - ty0) / (ty1 - ty0), 0, 1)
    hw_t = (0.068 + 0.004 * np.sin(np.pi * t)) * k
    e = np.minimum(hw_t - np.abs(dx), np.minimum(YF - ty0, ty1 - YF))
    put(np.where(e > 0, D * (0.38 + 0.22 * np.sin(np.pi * t)) * np.sqrt(np.clip(1 - (dx / hw_t) ** 2, 0, 1)) ** 0.5, 0), e)
    sy0, sy1 = ty1, 0.392                                                     # shaft
    u = np.clip((YF - sy0) / (sy1 - sy0), 0, 1)
    hw_s = 0.056 * k * (1 - 0.10 * u) * (1 + 0.012 * np.sin(np.pi * u))
    th = np.arcsin(np.clip(dx / hw_s, -1, 1))
    fl = (0.5 + 0.5 * np.cos(20 * th)) ** 0.5                                 # 10 flutes across the visible half
    shaft = 0.30 * D + 0.55 * D * np.cos(th) - 0.09 * D * (1 - fl) * np.cos(th) ** 0.3
    e = np.minimum(hw_s - np.abs(dx), np.minimum(YF - sy0, sy1 - YF))
    put(np.where(e > 0, shaft, 0), e)
    put(*box(0.052 * k, 0.392, 0.402, 0.80 * D))                              # necking
    ey0, ey1 = 0.402, 0.436                                                   # echinus
    v = np.clip((YF - ey0) / (ey1 - ey0), 0, 1)
    hw_e = (0.051 + 0.024 * np.sqrt(v)) * k
    e = np.minimum(hw_e - np.abs(dx), np.minimum(YF - ey0, ey1 - YF))
    put(np.where(e > 0, D * (0.55 + 0.30 * np.sqrt(np.clip(1 - (dx / hw_e) ** 2, 0, 1))) * (0.85 + 0.15 * v), 0), e)
    put(*box(0.080 * k, 0.436, 0.468, 0.62 * D))                              # abacus
    shaft_info = dict(xc=xc, k=k, y0=sy0, y1=sy1)
    return out.astype(np.float32), edge, shaft_info

# ---- the olive branch on the left column: a thin stem from the tree's side, winding round the
# shaft; in front of the flutes where it faces us, hidden where it goes behind. Leaves in pairs,
# the size of the tree's leaves, and two olives.
def olive_vine(col, info):
    rng_v = np.random.default_rng(7)
    xc, k, y0, y1 = info['xc'], info['k'], info['y0'], info['y1']
    D = OBJ_HEIGHT
    TURNS = env('VINE_TURNS', 2.5)
    STEM_R = 0.0021                                          # stem half-width, frame units
    BUMP = 0.30 * D                                          # how far the stem stands proud of the shaft
    n = 1600
    t = np.linspace(0, 1, n)
    ys = y0 + 0.006 + (y1 - y0 - 0.03) * t
    hw = 0.056 * k * (1 - 0.10 * t)
    side = 1.0 if xc < 0 else -1.0                           # start on the side that faces the tree
    ph = 2 * np.pi * TURNS * t
    sx = xc + side * hw * np.cos(ph) * 0.98                  # starts at the tree-side edge, then winds round
    front = np.sin(ph)                                       # >0: in front of the shaft, facing us
    # the stem grows up from the ground beside the column, on the tree's side
    lead = np.linspace(0, 1, 60)
    lx = xc + side * (hw[0] + 0.020 * (1 - lead)); ly = PLINTH[0] + (ys[0] - PLINTH[0]) * lead
    path_x = np.concatenate([lx, sx]); path_y = np.concatenate([ly, ys])
    vis = np.concatenate([np.ones(60), np.clip(front * 3 + 0.2, 0, 1)])
    out = np.zeros((H, W), np.float32)
    def stamp(cx, cy, r_along, r_across, ang, height, profile=0.6, base=None):
        i = int((cx + 1) / PXF); j = int((0.5 - cy) / PXF)
        R = int(max(r_along, r_across) / PXF) + 3
        i0, i1, j0, j1 = max(0, i - R), min(W, i + R + 1), max(0, j - R), min(H, j + R + 1)
        if i1 <= i0 or j1 <= j0: return
        qx, qy = XF[j0:j1, i0:i1] - cx, YF[j0:j1, i0:i1] - cy
        ca, sa = np.cos(ang), np.sin(ang)
        a = (qx * ca + qy * sa) / r_along; b = (-qx * sa + qy * ca) / r_across
        # almond: narrow at both tips
        wid = np.sqrt(np.clip(1 - a * a, 0, 1))
        inside = np.clip(1 - (b / np.maximum(wid, 1e-3)) ** 2, 0, 1) * (np.abs(a) < 1)
        h = height * inside ** profile * (0.85 + 0.15 * wid)
        # a fine midrib
        h = h - 0.08 * height * np.exp(-(b / 0.12) ** 2) * (np.abs(a) < 0.9)
        h = h + (col[j0:j1, i0:i1] if base is None else base)
        out[j0:j1, i0:i1] = np.maximum(out[j0:j1, i0:i1], np.where(inside > 0, h, 0))
    # stem: a chain of small round stamps along the path, only where it faces us
    step = STEM_R * 0.6
    L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(path_x), np.diff(path_y)))])
    for s in np.arange(0, L[-1], step):
        q = np.searchsorted(L, s); q = min(q, len(path_x) - 1)
        if vis[q] < 0.5: continue
        r = STEM_R * (1.15 - 0.45 * s / L[-1])
        stamp(path_x[q], path_y[q], r, r, 0.0, BUMP * vis[q], profile=0.5)
    # leaves in pairs every so often, on the front part of the winding
    leaf_len = env('LEAF_LEN', 0.0125)                       # half length, matches the tree's leaves
    s = 0.03
    while s < L[-1] - 0.01:
        q = min(np.searchsorted(L, s), len(path_x) - 2)
        if vis[q] > 0.8:
            dxp, dyp = path_x[q + 1] - path_x[q], path_y[q + 1] - path_y[q]
            ang = np.arctan2(dyp, dxp)
            for sgn in (1, -1):
                a2 = ang + sgn * np.radians(rng_v.uniform(35, 55))
                ll = leaf_len * rng_v.uniform(0.85, 1.1)
                cx = path_x[q] + np.cos(a2) * ll * 0.95; cy = path_y[q] + np.sin(a2) * ll * 0.95
                stamp(cx, cy, ll, ll * 0.30, a2, 0.36 * D)
        s += rng_v.uniform(0.032, 0.045)
    # two olives near the top
    for frac in (0.62, 0.84):
        q = int(frac * (len(path_x) - 1))
        while q < len(path_x) - 1 and vis[q] < 0.8: q += 1
        stamp(path_x[q] + 0.006 * side * -1, path_y[q] - 0.004, 0.0055, 0.0042, 0.3, 0.42 * D, profile=0.5)
    return out

# ---- stroke letters for the base inscription (x right, y down, cap height 1)
def _arc(cx, cy, rx, ry, a0, a1, n=40):
    a = np.radians(np.linspace(a0, a1, n))
    return [(cx + rx * np.cos(x), cy + ry * np.sin(x)) for x in a]
GLYPHS = {
    'Α': (0.78, [[(0, 1), (0.39, 0), (0.78, 1)], [(0.14, 0.65), (0.64, 0.65)]]),
    'Θ': (0.86, [_arc(0.43, 0.5, 0.43, 0.5, 0, 360, 72), [(0.30, 0.5), (0.56, 0.5)]]),
    'Η': (0.64, [[(0, 0), (0, 1)], [(0.64, 0), (0.64, 1)], [(0, 0.5), (0.64, 0.5)]]),
    'Ν': (0.64, [[(0, 1), (0, 0), (0.64, 1), (0.64, 0)]]),
    'Ι': (0.0, [[(0, 0), (0, 1)]]),
    'Π': (0.64, [[(0, 1), (0, 0), (0.64, 0), (0.64, 1)]]),
    'Ρ': (0.52, [[(0, 1), (0, 0)], [(0, 0)] + _arc(0.27, 0.27, 0.25, 0.27, -90, 90) + [(0, 0.54)]]),
    'Ε': (0.56, [[(0.56, 0), (0, 0), (0, 1), (0.56, 1)], [(0, 0.5), (0.46, 0.5)]]),
    'Ω': (0.80, [[(0.02, 1), (0.24, 1)] + _arc(0.40, 0.46, 0.38, 0.44, 118, 422) + [(0.56, 1), (0.78, 1)]]),
}
def carve_text(lines, cx, cy_top, cap, line_gap, depth):
    """V-grooves cut by distance to each stroke's centre line. cx, cy_top in frame units (y up)."""
    sk_px = 1.5 / 1536                                       # one px of the 1536-wide sketch, in frame units
    sw = max(1.25, 0.15 * cap / sk_px) * sk_px                # stroke width
    SUB = 16                                                  # cv2 sub-pixel drawing
    img = np.zeros((H, W), np.uint8)
    for li, text in enumerate(lines):
        adv = [GLYPHS[ch][0] + 0.42 for ch in text]
        width = (sum(adv) - 0.42) * cap
        x = cx - width / 2
        ytop = cy_top - li * (cap + line_gap)
        for ch in text:
            wch, strokes = GLYPHS[ch]
            for st in strokes:
                pts = [((x + px_ * cap + 1) / PXF, (0.5 - (ytop - py * cap)) / PXF) for (px_, py) in st]
                cv2.polylines(img, [np.round(np.array(pts) * SUB).astype(np.int32)], False, 1, 1, cv2.LINE_8, shift=4)
            x += (wch + 0.42) * cap
    d = ndi.distance_transform_edt(img == 0) * PXF
    return -depth * np.clip(1 - d / (sw / 2 + 0.5 * PXF), 0, 1)

if env('COLUMNS', 1) > 0:
    XC = env('COL_X', 0.905)
    KW = env('COL_W', 1.0)
    for xc in (-XC, XC):
        ph, pe, info = pilaster(xc, KW)
        if xc < 0 and env('VINE', 1) > 0:
            vine = olive_vine(ph, info)
            ph = np.maximum(ph, vine)
            pe = np.maximum(pe, np.where(vine > 0, 1.0, -1.0))
        RELIEF = np.maximum(RELIEF, ph)
        MASK = np.maximum(MASK, np.clip(pe / PXF + 0.5, 0, 1))      # the metal follows the column too
        if xc > 0 and env('INSCRIPTION', 1) > 0:
            cap = 10 * 1.5 / 1536                                   # 10 px at the sketch scale
            gap = 0.35 * cap
            mid = 0.5 * (PLINTH[0] + PLINTH[1])
            COL_CUT += carve_text(['ΑΘΗΝΑΙ', 'ΠΑΡΘΕΝΩΙ'], xc, mid + cap + gap / 2, cap, gap, WORD_DEPTH)

wd = np.asarray(Image.open('work/words.png').convert('L').resize((WC, H), Image.LANCZOS), np.float32) / 255
wd = np.clip((wd - 0.08) / 0.84, 0, 1)
core = ndi.distance_transform_edt(wd > 0.5)
stroke = max(float(np.percentile(core[wd > 0.5], 90)), 1.0)
vcut = np.clip(0.55 * wd + 0.45 * np.minimum(core / stroke, 1.0), 0, 1)
vcut = cv2.GaussianBlur(vcut, (0, 0), 0.6 * WC / 1920)        # crisp, but no stair steps
CUT = np.zeros((H, W), np.float32); CUT[:, PL:PL + WC] = -WORD_DEPTH * vcut
WORDS = np.zeros((H, W), np.float32); WORDS[:, PL:PL + WC] = np.clip(cv2.GaussianBlur(wd, (0, 0), 1.0), 0, 1)
CUT = CUT + COL_CUT                                           # the inscription on the right column's base
HEIGHT = RELIEF + CUT

inside_b = MASK > 0.5
EDGE = (ndi.distance_transform_edt(inside_b) - ndi.distance_transform_edt(~inside_b)) * (2.0 / W)

os.makedirs('work', exist_ok=True)
for name, a in (('height', HEIGHT), ('mask', MASK), ('words', WORDS), ('edge', EDGE), ('relief', RELIEF), ('cut', CUT)):
    np.save('work/hero_%s.npy' % name, a.astype(np.float32))
print('height', W, H, 'sketch %d px + wall %d / %d' % (WC, PL, PR), 'min %.4f max %.4f' % (HEIGHT.min(), HEIGHT.max()))

# ---- quick shaded preview (half size)
s = cv2.resize(HEIGHT, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
px = 2.0 / (W // 2)
gy, gx = np.gradient(s, px)
N = np.dstack([-gx, gy, np.ones_like(s)]); N /= np.linalg.norm(N, axis=2, keepdims=True)
L = np.array([-0.55, 0.62, 1.6]); L /= np.linalg.norm(L)
sh = np.clip(0.35 + 0.65 * (N @ L), 0, 1)
Image.fromarray((sh * 235).astype(np.uint8)).save('work/hero_height_preview.jpg', quality=90)
Image.fromarray((cv2.resize(MASK, (W // 2, H // 2)) * 255).astype(np.uint8)).save('work/hero_mask_preview.png')
