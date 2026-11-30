# The showcase wall's panels into the hero bake (make_hero.py column mode): a panel's height field and carving mask
# (make_athena_3d.py and its siblings, reference px) become work/col_NAME_{relief,cut,mask,words,edge,height,side}.npy,
# laid out as the room columns' were: the panel PANEL_H bake px tall (= 100vh), in the middle of a frame wide enough
# that one bake px is the same stone (grain, crack and relief scale) as the room wall's (the columns: 4608 x 2400).
#
# Run: python3 prep_panel_bake.py NAME IN_DIR      (IN_DIR/NAME-height.npy, NAME-mask.npy)
#   PANEL_H (3072), PANEL_ASPECT (1/3), RELIEF_K (0.6: the model's px compressed to the hero's relief depth)
# Also writes work/col_NAME.json (the frame and the panel's box) and work/col_NAME_preview.png.
import json, math, os, sys
import numpy as np
from PIL import Image

name, src = sys.argv[1], sys.argv[2]
env = lambda k, d: float(os.environ.get(k, d))
PH = int(env('PANEL_H', 3072)); PW = int(round(PH * env('PANEL_ASPECT', 1 / 3))) // 2 * 2
FW = int(round(4608 * PH / 2400)) // 2 * 2                 # the frame: the columns' 4608 px at 2400 tall, scaled
FW = int(env('FRAME_W', FW)) // 2 * 2                    # (plaquep, phones: a taller panel in the plaque's own frame width, so its px are the same stone)
H0 = np.load(os.path.join(src, f'{name}-height.npy')).astype(np.float32)
M0 = np.load(os.path.join(src, f'{name}-mask.npy')).astype(np.float32)
up = PH / H0.shape[0]                                      # bake px per model grid px
ref_px = H0.shape[0] / 1500.0                              # model grid px per reference px (the model is 1500 ref px tall)
rs = lambda a: np.asarray(Image.fromarray(a).resize((PW, PH), Image.BICUBIC), np.float32)
Hp, Mp = rs(H0), np.clip(rs(M0), 0, 1)
k_u = (PH / 1500.0) * (2.0 / FW)                           # reference px -> frame units
RELIEF = np.clip(Hp, 0, None) * k_u * env('RELIEF_K', 0.6)
CUT = np.minimum(Hp, 0) * k_u * env('RELIEF_K', 0.6)       # (the model's own hairlines below the wall: kept as carved)

def dist(inside):                                           # a chamfer distance (bake px) to the nearest 'inside' px
    d = np.where(inside, 0.0, 1e6).astype(np.float32); n, m = d.shape; idx = np.arange(m, dtype=np.float32)
    def from_row(i, p):                                     # row i from its neighbour row p: straight and diagonal steps
        c = np.minimum(p + 1.0, d[i])
        c[1:] = np.minimum(c[1:], p[:-1] + 1.4142); c[:-1] = np.minimum(c[:-1], p[1:] + 1.4142)
        d[i] = c
    for _ in range(2):
        for i in range(1, n): from_row(i, d[i - 1])          # down
        for i in range(n - 2, -1, -1): from_row(i, d[i + 1]) # up
        d = np.minimum(np.minimum.accumulate(d - idx, axis=1) + idx,                       # along each row, both ways
                       (np.minimum.accumulate((d + idx)[:, ::-1], axis=1)[:, ::-1] - idx))
    return d

inside = Mp > 0.5
EDGE_P = (dist(~inside) - dist(inside)) * (2.0 / FW)       # + inside the carving, - outside (frame units)
x0 = (FW - PW) // 2
def place(a, fill=0.0):
    out = np.full((PH, FW), fill, np.float32); out[:, x0:x0 + PW] = a; return out
EDGE = place(EDGE_P, -1.0)
# beyond the panel the frame is plain wall far from any carving (-1); at the panel's own left and right edges the
# distance keeps counting, so the stone's 'near the carving' rules fade out smoothly
SIDE = place(np.ones((PH, PW), np.float32))
Z = np.zeros((PH, FW), np.float32)
os.makedirs('work', exist_ok=True)
for n, a in (('relief', place(RELIEF)), ('cut', place(CUT)), ('mask', place(Mp)), ('words', Z), ('edge', EDGE),
             ('height', place(RELIEF)), ('side', SIDE)):
    np.save(f'work/col_{name}_{n}.npy', a.astype(np.float32))
cp = os.path.join(src, f'{name}-clean.npy')                # (the solid coins: where the bake leaves out its pits, cracks and grain)
if os.path.exists(cp): np.save(f'work/col_{name}_clean.npy', place(np.clip(rs(np.load(cp).astype(np.float32)), 0, 1)))
elif os.path.exists(f'work/col_{name}_clean.npy'): os.remove(f'work/col_{name}_clean.npy')
json.dump({'frame_w': FW, 'h': PH, 'x0': x0, 'w': PW, 'relief_k': env('RELIEF_K', 0.6)}, open(f'work/col_{name}.json', 'w'))
pv = np.concatenate([np.clip(RELIEF / max(float(RELIEF.max()), 1e-6), 0, 1), Mp], 1)
Image.fromarray((pv * 255).astype(np.uint8)).resize((PW, PH // 2)).save(f'work/col_{name}_preview.png')
print(name, 'frame %dx%d, panel %dx%d at x %d, relief max %.4f frame units (%.0f bake px), mask %.0f%%'
      % (FW, PH, PW, PH, x0, RELIEF.max(), RELIEF.max() * FW / 2, 100 * float(inside.mean())))
