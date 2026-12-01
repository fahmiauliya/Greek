#!/usr/bin/env python3
"""The About wall's stone (fahmi, Dec 1: "soft, like a Greek wall"): the soft honed stone of the Home wall, made by
script and measured against it. Home's wall (1512 px window, 2x screen, a plain 300 px patch right of the intro text)
has a spread of 1.35 levels, shared evenly by every size of detail from 1 px to 32 px (0.36, 0.31, 0.36, 0.32, 0.26,
0.21 per doubling) and with no direction. The paper this replaces had 6.5 levels, nearly all of it fine and lit from
one side, which is what made it rough.

One seamless 384 px tile per tone: six sizes of soft noise in Home's proportions. The page draws it twice, at 193 and
229 px (about-wall.js), so nothing repeats on a grid and a 2x screen gets a pixel of tile per pixel. The tiles are
black or white with alpha, to lie over the page's own colour without changing it. No photo: seeded noise only
(numpy + Pillow).

    python3 tools/make_about_wall_stone.py            -> public/about/wall-stone.webp, wall-stone-dark.webp
"""
import os, sys
import numpy as np
from PIL import Image

SEED = 12
N = 384                                                   # tile, px
SIZES = [0.55, 1.2, 2.4, 4.8, 9.6, 19.2]                  # softness of each layer of noise, tile px
WEIGHTS = [0.15, 0.48, 0.52, 0.32, 0.20, 0.23]            # levels each adds on the light wall (fitted on the page)
DARK = 0.6                                                # the dark wall carries this much of the light wall's levels
BASE_L, BASE_D = 235.2, 27.0                              # #ECEBE9, #1D1B18
# alpha steps (smaller files, and no screen shows less than a level): on the light wall 13 of white's make one level,
# on the dark wall 9 of black's do
STEP_L, STEP_D = (1, 13), (5, 1)                          # (black, white)


def noise(rng, size):
    fy = np.fft.fftfreq(N)[:, None]; fx = np.fft.fftfreq(N)[None, :]
    s = np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N))) * np.exp(-2 * np.pi ** 2 * (fx ** 2 + fy ** 2) * size ** 2)).real
    return s / s.std()


def relief(weights=None):
    rng = np.random.default_rng(SEED)
    return sum(w * noise(rng, s) for w, s in zip(weights or WEIGHTS, SIZES))


def tile(L, base, step):
    """levels around the wall's colour -> black (darker) or white (lighter) with just enough alpha"""
    a = np.where(L < 0, -L / base, L / (255.0 - base)) * 255
    a = np.where(L > 0, np.round(a / step[1]) * step[1], np.round(a / step[0]) * step[0])
    rgba = np.zeros((N, N, 4), np.uint8)
    rgba[..., :3] = np.where(L > 0, 255, 0)[..., None]; rgba[..., 3] = np.clip(a, 0, 255)
    return rgba


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'about')
    L = relief()
    for name, lev, base, step in (('wall-stone.webp', L, BASE_L, STEP_L), ('wall-stone-dark.webp', L * DARK, BASE_D, STEP_D)):
        rgba = tile(lev, base, step); p = os.path.join(out, name)
        Image.fromarray(rgba).save(p, 'WEBP', lossless=True, quality=100, method=6, exact=True)
        print('%s  %d bytes  spread %.2f  alpha max %d' % (name, os.path.getsize(p), lev.std(), rgba[..., 3].max()))


if __name__ == '__main__':
    main()
