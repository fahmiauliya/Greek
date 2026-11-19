# The contact section's mural into the hero bake (make_hero.py column mode, COL_FULL): the tile (make_mural_3d.py,
# T x T model px = map px) laid into a square frame of T + MARGIN px, wrapped (the frame's last MARGIN px repeat its
# first), so pack_mural.py can crossfade that margin back over the start and every map tiles with no seam.
# Out: work/col_mural_{relief,cut,mask,words,edge,height,side}.npy and work/col_mural.json.
# Run: python3 prep_mural_bake.py IN_DIR    (IN_DIR/mural-height.npy, mural-mask.npy)
#   MARGIN (512), RELIEF_K (0.6: the model's px compressed to the hero's relief depth)
import json, os, sys
import numpy as np

src = sys.argv[1]
env = lambda k, d: float(os.environ.get(k, d))
Ht = np.load(os.path.join(src, 'mural-height.npy')).astype(np.float32)
Mt = np.load(os.path.join(src, 'mural-mask.npy')).astype(np.float32)
T = Ht.shape[0]; MG = int(env('MARGIN', 512)); FW = T + MG
wrap = lambda a: np.pad(a, ((0, MG), (0, MG)), mode='wrap')
Hf, Mf = wrap(Ht), wrap(Mt)
k_u = 2.0 / FW                                              # map px -> frame units (the frame is 2 units wide)
RELIEF = np.clip(Hf, 0, None) * k_u * env('RELIEF_K', 0.6)
CUT = np.minimum(Hf, 0) * k_u * env('RELIEF_K', 0.6)        # (the model's own crack network, kept as carved)

def dist(inside):                                           # a chamfer distance (px) to the nearest 'inside' px
    d = np.where(inside, 0.0, 1e6).astype(np.float32); n, m = d.shape; idx = np.arange(m, dtype=np.float32)
    def from_row(i, p):
        c = np.minimum(p + 1.0, d[i]); c[1:] = np.minimum(c[1:], p[:-1] + 1.4142); c[:-1] = np.minimum(c[:-1], p[1:] + 1.4142); d[i] = c
    for _ in range(2):
        for i in range(1, n): from_row(i, d[i - 1])
        for i in range(n - 2, -1, -1): from_row(i, d[i + 1])
        d = np.minimum(np.minimum.accumulate(d - idx, axis=1) + idx, np.minimum.accumulate((d + idx)[:, ::-1], axis=1)[:, ::-1] - idx)
    return d
inside = Mf > 0.5
EDGE = ((dist(~inside) - dist(inside)) * k_u).astype(np.float32)
Z = np.zeros_like(RELIEF); ONE = np.ones_like(RELIEF)
os.makedirs('work', exist_ok=True)
for n, a in (('relief', RELIEF), ('cut', CUT), ('mask', Mf), ('words', Z), ('edge', EDGE), ('height', RELIEF), ('side', ONE)):
    np.save(f'work/col_mural_{n}.npy', a.astype(np.float32))
json.dump({'tile': T, 'margin': MG, 'frame_w': FW, 'relief_k': env('RELIEF_K', 0.6)}, open('work/col_mural.json', 'w'))
print('mural frame %dx%d (tile %d + margin %d), relief max %.4f frame units, carving %.0f%%' % (FW, FW, T, MG, RELIEF.max(), 100 * float(inside.mean())))
