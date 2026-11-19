# A quick numpy clay preview of a height field (texels): raking light from the upper left, soft cavity shade.
import numpy as np
from PIL import Image

def blur(a, r):
    r = max(1, int(round(r)))
    for _ in range(2):
        for ax in (0, 1):
            pad = [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)]
            c = np.cumsum(np.pad(a, pad, mode='edge'), axis=ax, dtype=np.float64)
            a = ((c[2 * r + 1:] - c[:-2 * r - 1]) if ax == 0 else (c[:, 2 * r + 1:] - c[:, :-2 * r - 1])) / (2 * r + 1)
    return a.astype(np.float32)

def clay(H, out, scale=1.0, light=(-0.5, -0.6, 0.62), dark=False):
    gy, gx = np.gradient(H.astype(np.float32))
    n = np.dstack([-gx, gy, np.ones_like(H)])          # (y down in the array: the wall's up is -row)
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array([light[0], -light[1], light[2]], np.float32); L /= np.linalg.norm(L)
    d = np.clip((n * L).sum(2), 0, 1)
    cav = np.clip(1 - (blur(H, 6) - H) / 10, 0.35, 1)
    # cast shadow, cheap: march toward the light
    sh = np.ones_like(H); hl = H.copy()
    dx, dy = -L[0] / np.hypot(L[0], L[1]), L[1] / np.hypot(L[0], L[1])
    slope = L[2] / np.hypot(L[0], L[1])
    for k in range(1, 40, 2):
        sx, sy = int(round(dx * k)), int(round(-dy * k))
        sh = np.minimum(sh, np.where(np.roll(np.roll(H, -sy, 0), -sx, 1) > H + k * slope * 1.0, 0.45, 1.0))
    v = (0.16 + 0.84 * d * sh) * cav
    if dark: v = v ** 1.4 * 0.75
    im = Image.fromarray((np.clip(v, 0, 1) * 255).astype(np.uint8))
    if scale != 1.0: im = im.resize((int(H.shape[1] * scale), int(H.shape[0] * scale)), Image.LANCZOS)
    im.save(out)
