# v7-reveal2: the reveal time of every pixel, with a smooth liquid front (only large, slow noise:
# a few flowing lobes per object and soft angular smears; no pixel-level noise, so the front is one
# continuous wavy line). Otherwise as v7-reveal.
# Each object blooms out of the wall from its own centre with a
# wavy, liquid front (domain-warped noise plus soft radial smears), in the olive story order, 0.12-0.18 s
# apart. Each pixel's height then eases from 0 to 1 over RAMP seconds after its time. Wall grain and cracks
# arrive with the front of the nearest object.
# Run: .venv/bin/python -I make_reveal_times.py WB HB     (the bake size with margin, e.g. 2730 1450)
# In:  work/hero_mask.npy, work/hero_words.npy (v7 maps at that size, from make_hero_v7_height.py)
# Out: work/reveal_T.npy (seconds), work/reveal_meta.json, work/reveal_ids.png (check)
import sys, os, json, numpy as np, cv2
from scipy import ndimage as ndi
WB, HB = int(sys.argv[1]), int(sys.argv[2])
env = lambda k, d: float(os.environ.get(k, d))
SPREAD = env('SPREAD', 0.5)      # s for a front to cross its object
RAMP = env('RAMP', 0.25)         # s for one pixel to rise fully
WARP = env('WARP', 0.22)         # liquid front: share of the spread
SMEAR = env('SMEAR', 0.10)       # radial streaks
M = int(round(128 * WB / 4096)); W, H = WB - 2 * M, HB - 2 * M   # the frame inside the margin
s = W / 3840                                                     # px scale vs the 3840 frame
mask = np.load('work/hero_mask.npy') > 0.5
words = np.load('work/hero_words.npy') > 0.3
yy, xx = np.mgrid[0:HB, 0:WB]
X = (xx - M) / s; Y = (yy - M) / s                               # 3840-frame px

# ---- who owns what (olive story order)
ORDER = ['Athena', 'olive tree', 'victor, amphora and Nike', 'bust', 'warriors', 'top key band', 'medallion',
         'pomegranate', 'owl and rock', 'bottom key band', 'free words']
BOX = {
    1: (X < 620),
    2: (X >= 620) & (X < 1480) & (Y >= 1000),
    3: (X >= 3260),
    4: (X >= 620) & (X < 1300) & (Y >= 600) & (Y < 1000),
    5: (X >= 620) & (X < 1560) & (Y < 600),
    6: (X >= 1560) & (X < 2440) & (Y < 330),
    7: ((X >= 2440) & (X < 3260) & (Y < 1000)) | ((X >= 2050) & (X < 2440) & (Y >= 600) & (Y < 760)),
    8: (X >= 3020) & (X < 3260) & (Y >= 640) & (Y < 1150),
    9: (X >= 2800) & (X < 3260) & (Y >= 1150),
    10: (X >= 1480) & (X < 2800) & (Y >= 1400),
}
boxid = np.zeros((HB, WB), np.int32)
for k in (8, 1, 2, 3, 4, 5, 6, 7, 9, 10):                         # pomegranate before the medallion
    boxid[(boxid == 0) & BOX[k]] = k
ids = np.zeros((HB, WB), np.int32)
# carvings: a whole connected piece goes to the object most of it lies in, so no front cuts a piece in two
lab, n = ndi.label(mask, structure=np.ones((3, 3)))
for i, sl in enumerate(ndi.find_objects(lab), 1):
    sub = lab[sl] == i
    b = boxid[sl][sub]; b = b[b > 0]
    ids[sl][sub] = np.bincount(b).argmax() if b.size else 0
# words: the free sayings are their own group; the rest go with their object
FREE = [(2130, 294), (2745, 1102), (3050, 1277), (2672, 1617), (2060, 1687), (2941, 1416)]   # ΗΘΟΣ, ΓΝΩΘΙ, ΠΑΝΤΑ ΡΕΙ, ΓΛΑΥΞ, ΜΗΔΕΝ ΑΓΑΝ, crescent
wl, wn = ndi.label(ndi.binary_dilation(words & ~mask, iterations=max(2, int(6 * s))))
word_centres = {}
for i, sl in enumerate(ndi.find_objects(wl), 1):
    sub = wl[sl] == i
    cy, cx = [c.mean() for c in np.nonzero(sub)]
    cx3, cy3 = (cx + sl[1].start - M) / s, (cy + sl[0].start - M) / s
    free = min(np.hypot(cx3 - fx, cy3 - fy) for fx, fy in FREE) < 260
    k = 11 if free else boxid[int(cy + sl[0].start), int(cx + sl[1].start)]
    sel = sub & (ids[sl] == 0)
    ids[sl][sel] = k
    if free: word_centres[i] = (cy + sl[0].start, cx + sl[1].start)
# every other pixel (the wall) belongs to the nearest owned pixel
_, (iy, ix) = ndi.distance_transform_edt(ids == 0, return_indices=True)
own = ids[iy, ix]

# ---- start times: olive story order, 0.12-0.18 s apart (fixed seed)
rng = np.random.default_rng(int(env('REVEAL_SEED', 4)))
starts = {}; t = 0.0
for k in range(1, 12):
    starts[k] = t; t += rng.uniform(0.12, 0.18)

# ---- noise for the liquid front
def fbm(scale_px, seed, oct_=4):
    r = np.random.default_rng(seed); out = np.zeros((HB, WB), np.float32); a = 1.0; tot = 0
    for o in range(oct_):
        f = cv2.GaussianBlur(r.standard_normal((HB, WB)).astype(np.float32), (0, 0), max(scale_px / 2 ** o, 0.8))
        out += a * f / (f.std() + 1e-9); tot += a; a *= 0.5
    return out / tot
def warp_sample(a, dx, dy):
    mx = (xx + dx).astype(np.float32); my = (yy + dy).astype(np.float32)
    return cv2.remap(a, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
def smooth_field(scale_px, seed):
    r = np.random.default_rng(seed)
    f = cv2.GaussianBlur(r.standard_normal((HB, WB)).astype(np.float32), (0, 0), scale_px)
    return f / (f.std() + 1e-9)
base = smooth_field(150 * s, 11)                                   # a few big lobes per object
q1, q2 = smooth_field(220 * s, 12), smooth_field(220 * s, 13)
liquid = warp_sample(base, 110 * s * q1, 110 * s * q2)             # domain-warped: flowing, ink-like
liquid /= liquid.std() + 1e-9

T = np.zeros((HB, WB), np.float32)
meta = {'order': ORDER, 'starts': {}, 'spread': SPREAD, 'ramp': RAMP}
for k in range(1, 12):
    sel = own == k
    if not sel.any(): continue
    car = (ids == k)
    if k == 11:                                                   # each free word blooms from its own centre
        cy, cx = np.array(list(word_centres.values())).T if word_centres else (np.nonzero(car)[0], np.nonzero(car)[1])
        pts = np.stack([cy, cx], 1)
        dmin = np.full((HB, WB), np.inf, np.float32)
        for (py, px) in pts:
            dmin = np.minimum(dmin, np.hypot(yy - py, xx - px))
        d = dmin; R = max(np.percentile(d[car], 95), 20 * s) if car.any() else 60 * s
        ang = np.zeros_like(d)
    else:
        cy, cx = [c.mean() for c in np.nonzero(car)]
        d = np.hypot(yy - cy, xx - cx).astype(np.float32)
        R = max(float(np.percentile(d[car], 95)), 30 * s)
        ang = np.arctan2(yy - cy, xx - cx).astype(np.float32)
    # soft radial smears: a few smooth lobes around the centre (no pixel noise)
    rr = np.random.default_rng(30 + k)
    polar = np.zeros_like(d)
    for lobe in range(3, 8):
        polar += rr.uniform(0.4, 1.0) / lobe ** 0.5 * np.cos(lobe * ang + rr.uniform(0, 2 * np.pi))
    polar = (polar / (polar.std() + 1e-9)).astype(np.float32) if k != 11 else np.zeros_like(d)
    r = np.clip(d / R, 0, 1.35)
    Tk = starts[k] + SPREAD * (r + WARP * liquid * np.clip(r * 3, 0, 1) + SMEAR * polar * np.clip(r * 2, 0, 1))
    T[sel] = np.maximum(Tk[sel], starts[k])
    meta['starts'][ORDER[k - 1]] = round(starts[k], 3)
carv = ndi.binary_dilation(mask | words, iterations=max(2, int(4 * s)))
Tw = cv2.GaussianBlur(T, (0, 0), 40 * s)                            # the wall: no seams between neighbouring objects
T = np.where(carv, T, np.maximum(Tw, 0)).astype(np.float32)
T = np.minimum(T, float(T[mask | words].max()))                 # the wall's grain and cracks never arrive after the last carving
T_END = float(T.max() + RAMP)
meta['t_end'] = T_END
T = cv2.GaussianBlur(T, (0, 0), 1.5 * s)                            # no single-pixel steps along the front
np.save('work/reveal_T.npy', T.astype(np.float32))
json.dump(meta, open('work/reveal_meta.json', 'w'), indent=1)
vis = (own * 23 % 255).astype(np.uint8); vis[mask] = 255
cv2.imwrite('work/reveal_ids.png', cv2.resize(vis, (WB // 3, HB // 3), interpolation=cv2.INTER_NEAREST))
cv2.imwrite('work/reveal_T.png', cv2.resize((T / T.max() * 255).astype(np.uint8), (WB // 3, HB // 3)))
print('reveal times: end %.2f s;' % T_END, meta['starts'])
