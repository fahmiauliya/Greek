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

# ---- v3 (plan A): a fluted Doric pilaster carved at each outer edge of the wall, all from code.
# COLUMNS=0 leaves them out. Frame units: x -1..1, y -0.5..0.5 (up). Heights in the relief's units.
def pilaster(xc):
    px_ = 2.0 / W
    x = (np.arange(W, dtype=np.float32) + 0.5) * px_ - 1.0
    y = 0.5 - (np.arange(H, dtype=np.float32) + 0.5) * px_
    X, Y = np.meshgrid(x, y)
    dx = X - xc
    ss = lambda e0, e1, v: np.clip((v - e0) / (e1 - e0), 0, 1) ** 2 * (3 - 2 * np.clip((v - e0) / (e1 - e0), 0, 1))
    def box(hw, y0, y1, depth, round_=0.004):
        """A flat block with softly rounded edges (1-2 px bevel at the outline)."""
        ex = hw - np.abs(dx); ey = np.minimum(Y - y0, y1 - Y)
        e = np.minimum(ex, ey)
        return np.where(e > 0, depth * (0.75 + 0.25 * ss(0, round_, e)), 0.0), e
    out = np.zeros((H, W), np.float32); edge = np.full((H, W), -1.0, np.float32)
    def put(h, e):
        nonlocal out, edge
        out = np.maximum(out, h); edge = np.maximum(edge, e)
    D = OBJ_HEIGHT                                          # same depth scale as the carving
    # base: plinth and torus
    put(*box(0.078, -0.500, -0.468, 0.42 * D))
    ty0, ty1 = -0.468, -0.444
    t = np.clip((Y - ty0) / (ty1 - ty0), 0, 1)
    hw_t = 0.068 + 0.004 * np.sin(np.pi * t)
    ex = hw_t - np.abs(dx); ey = np.minimum(Y - ty0, ty1 - Y)
    put(np.where((ex > 0) & (ey > 0), D * (0.38 + 0.22 * np.sin(np.pi * t)) * np.sqrt(np.clip(1 - (dx / hw_t) ** 2, 0, 1)) ** 0.5, 0), np.minimum(ex, ey))
    # shaft: half round, slight taper, flutes with sharp ridges between them
    sy0, sy1 = -0.444, 0.392
    u = np.clip((Y - sy0) / (sy1 - sy0), 0, 1)
    hw_s = 0.056 * (1 - 0.10 * u) * (1 + 0.012 * np.sin(np.pi * u))   # taper + a touch of entasis
    q = np.clip(dx / hw_s, -1, 1)
    th = np.arcsin(q)
    N = 20                                                   # 10 flutes across the visible half (a Doric shaft has 20)
    fl = (0.5 + 0.5 * np.cos(N * th)) ** 0.5                 # 1 on the ridges, 0 in the flute
    body = 0.30 * D + 0.55 * D * np.cos(th)
    shaft = body - 0.09 * D * (1 - fl) * np.cos(th) ** 0.3
    ex = hw_s - np.abs(dx); ey = np.minimum(Y - sy0, sy1 - Y)
    put(np.where((ex > 0) & (ey > 0), shaft, 0), np.minimum(ex, ey))
    # capital: necking ring, echinus, abacus
    put(*box(0.052, 0.392, 0.402, 0.80 * D))
    ey0, ey1 = 0.402, 0.436
    v = np.clip((Y - ey0) / (ey1 - ey0), 0, 1)
    hw_e = 0.051 + 0.024 * np.sqrt(v)                        # the echinus swells out under the abacus
    ex = hw_e - np.abs(dx); ey = np.minimum(Y - ey0, ey1 - Y)
    put(np.where((ex > 0) & (ey > 0), D * (0.55 + 0.30 * np.sqrt(np.clip(1 - (dx / hw_e) ** 2, 0, 1))) * (0.85 + 0.15 * v), 0), np.minimum(ex, ey))
    put(*box(0.080, 0.436, 0.468, 0.62 * D))
    return out.astype(np.float32), edge
if env('COLUMNS', 1) > 0:
    XC = env('COL_X', 0.905)                                 # column centre, frame units from the middle
    for xc in (-XC, XC):
        ph, pe = pilaster(xc)
        RELIEF = np.maximum(RELIEF, ph)
        MASK = np.maximum(MASK, np.clip(pe / (2.0 / W) + 0.5, 0, 1))   # the metal follows the column too

wd = np.asarray(Image.open('work/words.png').convert('L').resize((WC, H), Image.LANCZOS), np.float32) / 255
wd = np.clip((wd - 0.08) / 0.84, 0, 1)
core = ndi.distance_transform_edt(wd > 0.5)
stroke = max(float(np.percentile(core[wd > 0.5], 90)), 1.0)
vcut = np.clip(0.55 * wd + 0.45 * np.minimum(core / stroke, 1.0), 0, 1)
vcut = cv2.GaussianBlur(vcut, (0, 0), 0.6 * WC / 1920)        # crisp, but no stair steps
CUT = np.zeros((H, W), np.float32); CUT[:, PL:PL + WC] = -WORD_DEPTH * vcut
WORDS = np.zeros((H, W), np.float32); WORDS[:, PL:PL + WC] = np.clip(cv2.GaussianBlur(wd, (0, 0), 1.0), 0, 1)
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
