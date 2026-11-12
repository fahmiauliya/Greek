# v6 height field: v5 (the middle carving as v2, the version B side figures) with B2's edge rule:
# every carving rises from the wall on a gentle slope inside its outline (B2: smin(body, BEVEL * edge, k)),
# so nothing has an edge band; it blends into the wall like the B2 pot. BEVEL=0.8 as in B2.
# Run: .venv/bin/python -I make_hero_v6_height.py W H        (2560 1280 test, 3840 1920 final)
# In:  work/core/v2_{relief,cut,mask,words}_W.npy   from the v2 script (git tag v2), unchanged
#      work/core/bust_{relief,mask}_W.npy           from commit e3928d2 (the bust's neck and chest, missing in v2)
#      work/side_{rel,hp,edge1}.npy                 from make_sides.py (v5 edge recipe)
# Out: work/hero_{relief,cut,mask,words,edge,height,side}.npy for make_hero.py
import sys, os, numpy as np, cv2
from scipy import ndimage as ndi
W, H = int(sys.argv[1]), int(sys.argv[2])
env = lambda k, d: float(os.environ.get(k, d))
L = lambda n: np.load('work/core/%s_%d.npy' % (n, W)).astype(np.float32)
RELIEF, CUT, MASK, WORDS = L('v2_relief'), L('v2_cut'), L('v2_mask'), L('v2_words')
SK = 0.75; OBJ_HEIGHT = 0.030 * SK; DETAIL = 0.0022 * SK
WC = int(round(H * 1.5)); PL = (W - WC) // 2
sx = lambda x: PL + x * WC / 1920; sy = lambda y: y * H / 1280

# the bust: v2 lost its neck and chest; take only the bust's box from the fixed version, feathered
x0, x1, y0, y1 = int(sx(0)), int(sx(270)), int(sy(330)), int(sy(660))
box = np.zeros((H, W), np.float32); box[y0:y1, x0:x1] = 1
box = cv2.GaussianBlur(box, (0, 0), 6 * W / 3840) * box                # feathered inside the box only
RELIEF = RELIEF * (1 - box) + L('bust_relief') * box
MASK = MASK * (1 - box) + L('bust_mask') * box

# the side figures (version B), in front of the wall, behind the middle carving where they meet it
rs = lambda a: cv2.resize(np.load(a).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
srel, shp, se1 = rs('work/side_rel.npy'), rs('work/side_hp.npy'), np.clip(rs('work/side_edge1.npy'), 0, 1)
side = OBJ_HEIGHT * np.clip(srel, 0, None) + DETAIL * shp
core = MASK > 0.5
SIDE = (se1 > 0.02) & ~core
RELIEF = np.where(SIDE, np.maximum(RELIEF, side), RELIEF)
MASK = np.maximum(MASK, se1 * (~core))                                   # the metal follows each figure's silhouette
# B2's edge: the height can rise no faster than BEVEL x the distance inside the outline (smooth minimum)
BEVEL = env('BEVEL', 0.8)                                               # B2: 0.8
K = env('BEVEL_K', 0.0012)                                              # smoothing of the minimum (frame units)
din = ndi.distance_transform_edt(MASK > 0.5) * (2.0 / W)                # frame units inside the outline
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)
s_ = W / 3840                                                            # px scale vs the final size
din_px = din / (2.0 / W)
# no crumbs or speckle in a band about 8 px inside each outline: the relief there is smoothed
# (the holes and crumble further inside stay as they are)
band = np.clip(1 - din_px / (8 * s_), 0, 1) * (MASK > 0.5)
RELIEF = RELIEF * (1 - band) + cv2.GaussianBlur(RELIEF, (0, 0), 2.5 * s_) * band
# thin parts (branches, leaves): a steeper ramp, still no step, so they stay readable
thick = ndi.maximum_filter(din_px, size=max(3, int(round(14 * s_))))   # about the local half-width
thin = 1 - np.clip((thick / s_ - 6) / 8, 0, 1)
slope = BEVEL * (1 + env('THIN_SLOPE', 1.0) * thin)
RELIEF = np.maximum(smin(RELIEF, slope * din, K), 0).astype(np.float32)
HEIGHT = RELIEF + CUT
inside_b = MASK > 0.5
EDGE = (ndi.distance_transform_edt(inside_b) - ndi.distance_transform_edt(~inside_b)) * (2.0 / W)
SIDEMAP = np.ones((H, W), np.float32) if env('EDGE_ALL', 1) > 0 else np.clip(cv2.GaussianBlur(ndi.binary_dilation(SIDE, iterations=int(8 * W / 3840)).astype(np.float32), (0, 0), 2), 0, 1)
for n, a in (('relief', RELIEF), ('cut', CUT), ('mask', MASK), ('words', WORDS), ('edge', EDGE), ('height', HEIGHT), ('side', SIDEMAP)):
    np.save('work/hero_%s.npy' % n, a.astype(np.float32))
# check: the middle carving equals v2 everywhere except the bust box and where the side figures reach in
v2 = L('v2_relief'); diff = np.abs(RELIEF - v2)   # (v6: differs by design near every edge)
inner = np.zeros((H, W), bool); inner[:, PL:PL + WC] = True
excl = (box > 0) | SIDE
print('v5 core vs v2, inside the core (excluding bust box and side overlap): max abs diff %.3g' % diff[inner & ~excl].max())
print('bust box: max abs diff %.4f (the restored neck and chest)' % diff[box > 0].max())
print('side overlap px inside the core: %d' % int((inner & SIDE).sum()))
