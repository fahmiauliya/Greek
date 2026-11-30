# Clay previews of the relief sprites (relief_motifs.py runs this with the tools venv: PIL is not in Blender).
# Writes work/story2/sprites/NAME_clay.png (1:1) and, for the review set, tmp/cta3d-2911/NAME.png (2x).
# clay(): shade.clay's look (raking light from the upper left, cavity shade), but its cast shadow marches toward the
# SAME light as the diffuse term (shade.clay's shadow looks to the upper right, which paints dark crescents on the
# lit side of round forms), and the shadow is soft (penumbra by height margin) instead of a hard 0.45 step.
# Run: .venv/bin/python -I mural3d/relief_clay.py [NAME ...]   (no names: all sprites)
import os, sys, glob
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE]
import numpy as np
from PIL import Image
from shade import blur

TOOLS = os.path.dirname(HERE)
SP = os.path.join(TOOLS, 'work', 'story2', 'sprites')
PREV = os.path.join(os.path.dirname(TOOLS), 'tmp', 'cta3d-2911')

def clay(H, out=None, scale=1.0, light=(-0.5, -0.6, 0.62), wrap=False):
    H = H.astype(np.float32)
    gy, gx = np.gradient(H)
    n = np.dstack([-gx, gy, np.ones_like(H)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array([light[0], -light[1], light[2]], np.float32); L /= np.linalg.norm(L)
    d = np.clip((n * L).sum(2), 0, 1)
    cav = np.clip(1 - (blur(H, 6) - H) / 10, 0.35, 1)
    # the light comes from the upper left (-x, -row): march that way
    hyp = np.hypot(L[0], L[1]); dx, dy = L[0] / hyp, -L[1] / hyp      # (dx < 0: left, dy < 0: up the rows)
    slope = L[2] / hyp
    occ = np.zeros_like(H)
    for k in range(1, 48, 2):
        sx, sy = int(round(dx * k)), int(round(dy * k))
        if wrap: G = np.roll(np.roll(H, -sy, 0), -sx, 1)
        else:
            G = np.zeros_like(H)
            ys = slice(max(sy, 0), H.shape[0] + min(sy, 0)); yd = slice(max(-sy, 0), H.shape[0] + min(-sy, 0))
            xs = slice(max(sx, 0), H.shape[1] + min(sx, 0)); xd = slice(max(-sx, 0), H.shape[1] + min(-sx, 0))
            G[yd, xd] = H[ys, xs]
        occ = np.maximum(occ, (G - H - k * slope) / 6.0)
    sh = 1 - 0.55 * np.clip(occ, 0, 1)
    v = (0.16 + 0.84 * d * sh) * cav
    im = Image.fromarray((np.clip(v, 0, 1) * 255).astype(np.uint8))
    if scale != 1.0: im = im.resize((int(H.shape[1] * scale), int(H.shape[0] * scale)), Image.LANCZOS)
    if out: im.save(out)
    return im

if __name__ == '__main__':
    os.makedirs(PREV, exist_ok=True)
    names = sys.argv[1:] or sorted(os.path.basename(p)[:-4] for p in glob.glob(os.path.join(SP, '*.npz')))
    for n in names:
        d = np.load(os.path.join(SP, n + '.npz'))
        h = d['h'].astype(np.float32)
        clay(h, os.path.join(SP, n + '_clay.png'))
        clay(h, os.path.join(PREV, n + '.png'), scale=min(2.0, 2400 / h.shape[1]))
        print('clay %-15s %dx%d  zmax %.1f  cover %.0f%%' % (n, h.shape[1], h.shape[0], h.max(), 100 * (d['m'] > 0.5).mean()))
