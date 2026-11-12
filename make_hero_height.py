# Hero height field for Option 1: the relief objects from depth, the carved words from the word map.
# Run: .venv/bin/python -I make_hero_height.py [W H]      (default 2880 1920, the final bake size)
# In:  work/no-words.png  the Option 1 panel without its words (make_clean.py)
#      work/depth.npy     Depth Anything V2 Small at its own size (global shape)
#      work/depth_hi.npy  the same at 1274 px (fine shape)
#      work/words.png     the word map, white = letter, 1920 x 1280
# Out: work/hero_height.npy  float32 H x W, frame units (frame is 2 wide, 4/3 tall), 0 = open wall
#      work/hero_mask.npy    float32 H x W, 1 on the objects, feathered, 0 on the open wall
#      work/hero_words.npy   float32 H x W, 0..1 letter coverage
#      work/hero_relief.npy, work/hero_cut.npy  the two parts of the height (objects, letters)
#      work/hero_edge.npy    signed distance to the outline, frame units (+ inside)
#      work/hero_height_preview.jpg  quick shaded check (light from the top left)
import sys, os, numpy as np, cv2
from scipy import ndimage as ndi
from PIL import Image

W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (2880, 1920)
env = lambda k, d: float(os.environ.get(k, d))

# ---- the knobs (frame units: the frame is 2.0 wide, as in B2)
OBJ_HEIGHT = env('OBJ_HEIGHT', 0.030)  # tallest relief above the wall (B2's pot body tops out near 0.031)
DETAIL = env('DETAIL', 0.0022)         # fine carving from the picture's own shading (hair, leaves, feathers)
WORD_DEPTH = env('WORD_DEPTH', 0.0026) # how deep the letters are cut (B2's key band is about 0.003)
THRESH = env('THRESH', 0.032)          # relief detail needed to count as an object (grey 0..1)

g0 = cv2.cvtColor(cv2.imread('work/no-words.png'), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
h0, w0 = g0.shape                                             # 1280 x 1920 work size
G = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)

# ---- 1. object mask: wherever the picture has relief detail
det = np.abs(g0 - G(g0, 8))
det = G(det, 2)                                               # one number per small area, not per pixel
m = det > THRESH
m = ndi.binary_opening(m, iterations=1)                       # drop single-pixel grain
m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) > 0
filled = ndi.binary_fill_holes(m)                             # fill only small holes, so open wall
hl, hn = ndi.label(filled & ~m)                               # between branches stays wall
hs = ndi.sum(np.ones_like(hl), hl, range(1, hn + 1))
small = np.zeros(hn + 1, bool); small[1:] = hs < env('HOLE', 2500)
m = m | small[hl]
lab, n = ndi.label(m)
sizes = ndi.sum(m, lab, range(1, n + 1))
keep = np.zeros(n + 1, bool); keep[1:] = sizes > 1500        # drop specks and short crack bits
m = keep[lab]
m = ndi.binary_dilation(m, iterations=3)                      # a little room so the edge is not cut
mask0 = np.clip(G(m.astype(np.float32), 3.0), 0, 1)           # feathered
mask0 = np.clip((mask0 - 0.15) / 0.7, 0, 1)
print('objects', int(keep.sum()), 'cover %.1f%%' % (100 * m.mean()))

# ---- 2. relief from depth, with the wall surface taken away
D = np.load('work/depth.npy')
Dh = np.load('work/depth_hi.npy')
D = D + (Dh - G(Dh, 10)) * (D.std() / max(Dh.std(), 1e-6))  # fine shape from the high-res pass
wall = (~ndi.binary_dilation(m, iterations=12)).astype(np.float32)
num, den = G(D * wall, 70), G(wall, 70)                       # smooth wall surface fitted to the wall pixels
for s in (140, 280):                                          # wide gaps (the tree) filled from further out
    num2, den2 = G(D * wall, s), G(wall, s)
    weak = den < 0.05
    num = np.where(weak, num2, num); den = np.where(weak, den2, den)
surf = num / np.maximum(den, 1e-6)
# holes that the depth shows as raised (the medallion's smooth ground) belong to the object
raw = D - surf
lift = raw > env('LIFT', 0.15) * float(np.percentile(raw[m], 99))
m = m | (filled & lift)
# the flat ground of a framed panel is part of the object, the gaps in the tree are not.
# They look alike in the picture, so the panel grounds are named here: (x, y) in the 1920 x 1280 panel.
FILL_AT = [(1594, 222), (1432, 167), (262, 222)]   # medallion ground (2), warrior panel ground
hl, hn = ndi.label(filled & ~m)
for (x, y) in FILL_AT:
    k = hl[y, x]
    if k: m = m | (hl == k)
# the sketch's dark vignette fools the detail test at two corners, so these are named too
# (1920 x 1280 panel px): CLEAR = always open wall, ADD = always object.
CLEAR = [(0, 0, 98, 300), (0, 0, 420, 40)]                    # top-left: mottled wall beside the warrior panel
ADD = [[(1690, 1150), (1730, 1138), (1800, 1132), (1868, 1134), (1898, 1160), (1920, 1172),
        (1920, 1280), (1640, 1280), (1662, 1236)]]           # the owl's rock, down to the frame edge
for (x0, y0, x1, y1) in CLEAR:
    m[y0:y1, x0:x1] = False
add = np.zeros(m.shape, np.uint8)
for poly in ADD:
    cv2.fillPoly(add, [np.array(poly, np.int32)], 1)
m = m | (add > 0)
mask0 = np.clip((np.clip(G(m.astype(np.float32), 3.0), 0, 1) - 0.15) / 0.7, 0, 1)
rel = np.maximum(raw, 0) * mask0
rel = rel / max(float(np.percentile(rel[m], 99.7)), 1e-6)    # 0..1, a few peaks above
rel = np.minimum(rel, 1.0 + 0.2 * np.tanh(rel - 1.0))
# the named rock: a raised base (depth there is flattened by the dark corner), the picture gives its texture
rockd = ndi.distance_transform_edt(add > 0)
rel = np.where(add > 0, np.maximum(rel, env('ROCK', 0.5) * np.clip(rockd / 60.0, 0, 1) ** 0.7 * mask0), rel)
# soft top: compress the tallest parts a little, so it stays a shallow relief, not a statue
rel = rel ** 0.85

# fine carving: the picture's own shading, high-passed, inside the objects only
hp = g0 - G(g0, 3)
hp = np.clip(hp / max(float(hp[m].std()), 1e-6), -3, 3) / 3
hp = np.where(add > 0, np.clip(hp * 1.8, -1, 1), hp)              # the rock sits in the dark corner: lift its contrast
tight = np.clip(G((det > THRESH).astype(np.float32), 2.5) * 1.6, 0, 1) * mask0   # carved detail, not the wall between
tight = np.maximum(tight, G((add > 0).astype(np.float32), 3) * mask0)          # the rock keeps all its texture

# ---- 3. up to the bake size, smoothly
up = lambda a: cv2.resize(a.astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
REL, HP, MASK, TIGHT = up(rel), up(hp), np.clip(up(mask0), 0, 1), np.clip(up(tight), 0, 1)
HEIGHT = OBJ_HEIGHT * REL + DETAIL * HP * TIGHT

# ---- 4. the carved words: crisp letters cut into the wall
wd = np.asarray(Image.open('work/words.png').convert('L').resize((W, H), Image.LANCZOS), np.float32) / 255
wd = np.clip((wd - 0.08) / 0.84, 0, 1)                        # clean black and a full white
# V-cut: deepest along the middle of each stroke, sloping out to the edge
core = ndi.distance_transform_edt(wd > 0.5)
stroke = max(float(np.percentile(core[wd > 0.5], 90)), 1.0)
vcut = np.clip(0.55 * wd + 0.45 * np.minimum(core / stroke, 1.0), 0, 1)
vcut = cv2.GaussianBlur(vcut, (0, 0), 0.6 * W / 1920)         # crisp, but no stair steps
RELIEF = HEIGHT.copy()
CUT = -WORD_DEPTH * vcut
HEIGHT = RELIEF + CUT
WORDS = np.clip(cv2.GaussianBlur(wd, (0, 0), 1.0), 0, 1)

os.makedirs('work', exist_ok=True)
np.save('work/hero_height.npy', HEIGHT.astype(np.float32))
np.save('work/hero_mask.npy', MASK.astype(np.float32))
np.save('work/hero_words.npy', WORDS.astype(np.float32))
# signed distance to the objects' outline, frame units: + inside, - on the open wall (the bake's NEAR rule)
inside_b = MASK > 0.5
EDGE = (ndi.distance_transform_edt(inside_b) - ndi.distance_transform_edt(~inside_b)) * (2.0 / W)
np.save('work/hero_edge.npy', EDGE.astype(np.float32))
np.save('work/hero_relief.npy', RELIEF.astype(np.float32))   # objects only
np.save('work/hero_cut.npy', CUT.astype(np.float32))         # the letters only (0 or below)
print('height', W, H, 'min %.4f max %.4f' % (HEIGHT.min(), HEIGHT.max()))

# ---- quick shaded preview (half size)
s = cv2.resize(HEIGHT, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
px = 2.0 / (W // 2)
gy, gx = np.gradient(s, px)
N = np.dstack([-gx, gy, np.ones_like(s)]); N /= np.linalg.norm(N, axis=2, keepdims=True)
L = np.array([-0.55, 0.62, 1.6]); L /= np.linalg.norm(L)
sh = np.clip(0.35 + 0.65 * (N @ L), 0, 1)
Image.fromarray((sh * 235).astype(np.uint8)).save('work/hero_height_preview.jpg', quality=90)
Image.fromarray((cv2.resize(MASK, (W // 2, H // 2)) * 255).astype(np.uint8)).save('work/hero_mask_preview.png')
