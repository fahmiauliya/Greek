# v7 height field: v5's maps, B2's edge blend on the big objects only, and a margin of plain wall for the zoom.
# Run: .venv/bin/python -I make_hero_v7_height.py W H     (the CORE size: 2560 1280 test, 3840 1920 final)
#   1. v5's exact maps (make_hero_v5_height.py)
#   2. EDGES=1: B2's edge rule (height rises from the wall at 0.8 x the distance inside the outline, smooth
#      minimum) on Athena, the victor with Nike, the warrior panel, the medallion and the bust; no crumbs in an
#      8 px band at their outline. The tree, branches, amphora, owl and key bands stay exactly as v5.
#   3. a margin of MARGIN px (128 at 3840) on every side: plain wall, so the stone continues past the frame.
#      The page shows the centre at 100%; the margin is there for the zoom.
# Out: work/hero_*.npy at (W + 2M) x (H + 2M), for make_hero.py with CONTENT_SCALE = W / (W + 2M).
import sys, os, subprocess, numpy as np, cv2
from scipy import ndimage as ndi
W, H = int(sys.argv[1]), int(sys.argv[2])
env = lambda k, d: float(os.environ.get(k, d))
subprocess.run([sys.executable, '-I', 'make_hero_v5_height.py', str(W), str(H)], check=True, stdout=subprocess.DEVNULL)
L = lambda n: np.load('work/hero_%s.npy' % n).astype(np.float32)
RELIEF, CUT, MASK, WORDS, SIDE = L('relief'), L('cut'), L('mask'), L('words'), L('side')

if env('EDGES', 1) > 0:
    ids = cv2.imread('public/hero-v5-stagger/objects.png', 0)
    ids = cv2.resize(ids, (W, H), interpolation=cv2.INTER_NEAREST)
    ids = np.round(ids / 20.0).astype(int)
    BIG = np.isin(ids, [1, 2, 3, 4, 5])                           # Athena, victor+Nike, warrior panel, medallion, bust
    sel = np.clip(cv2.GaussianBlur(BIG.astype(np.float32), (0, 0), 6 * W / 3840), 0, 1)
    s_ = W / 3840
    din = ndi.distance_transform_edt(MASK > 0.5)                  # px inside the outline
    band = np.clip(1 - din / (8 * s_), 0, 1) * (MASK > 0.5)
    smooth = RELIEF * (1 - band) + cv2.GaussianBlur(RELIEF, (0, 0), 2.5 * s_) * band
    def smin(a, b, k):
        h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
        return b * (1 - h) + a * h - k * h * (1 - h)
    ramp = np.maximum(smin(smooth, env('BEVEL', 0.8) * din * (2.0 / W), env('BEVEL_K', 0.0012)), 0)
    RELIEF = (RELIEF * (1 - sel) + ramp * sel).astype(np.float32)

M = int(round(env('MARGIN', 128) * W / 3840))
pad = lambda a, v=0.0: np.pad(a, M, mode='constant', constant_values=v).astype(np.float32)
RELIEF, CUT, MASK, WORDS = pad(RELIEF), pad(CUT), pad(MASK), pad(WORDS)
SIDE = np.pad(SIDE, M, mode='edge').astype(np.float32)
Wb, Hb = W + 2 * M, H + 2 * M
inside_b = MASK > 0.5
EDGE = (ndi.distance_transform_edt(inside_b) - ndi.distance_transform_edt(~inside_b)) * (2.0 / Wb)
for n, a in (('relief', RELIEF), ('cut', CUT), ('mask', MASK), ('words', WORDS), ('edge', EDGE), ('height', RELIEF + CUT), ('side', SIDE)):
    np.save('work/hero_%s.npy' % n, a)
print('v7 maps %d x %d (core %d x %d, margin %d px), CONTENT_SCALE %.6f' % (Wb, Hb, W, H, M, W / Wb))
