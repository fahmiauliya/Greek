# The About page's plaque (fahmi's reference: tools/ref/about/plaque.png, his Figma "image 11"), as one height field
# for the hero pipeline (prep_panel_bake.py -> make_hero.py column mode -> pack_panel.py), in reference px on a grid
# 1500 px tall (the panel pipeline's unit), with the slab rising out of the wall.
#
# The shape comes from the reference itself:
#   outline   the reference's alpha (its broken, rugged edge exactly), a little smoothed
#   slab      THICK ref px proud of the wall, its edge rounded off over BEVEL px (a soft, worn arris)
#   carving   the pediment, the boss, the rosettes and acanthus, the frame mouldings, the recessed panel and its cracks:
#             shape from shading. The reference is lit from the top left, so its brightness (minus its local mean) is
#             the slope of the surface along that light; integrated (in Fourier space, with the lowest frequencies held
#             back so the slab stays flat) it gives the relief, scaled to DEPTH ref px.
#   recess    the inner panel sits RECESS px below the frame (the panel's box, read off the reference)
#
# Run: python3 -I make_plaque_height.py OUT_DIR   -> OUT_DIR/plaque-height.npy, plaque-mask.npy, plaque-check.png
#   (plaque-check.png: the reference | the height field lit from the top left, side by side, to compare)
import os, sys
import numpy as np
from PIL import Image, ImageFilter
import scipy.ndimage as ndi

OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'out/plaque'); os.makedirs(OUT, exist_ok=True)
env = lambda k, d: float(os.environ.get(k, d))
HERE = os.path.dirname(os.path.abspath(__file__))
THICK, BEVEL, DEPTH, RECESS = env('THICK', 30), env('BEVEL', 9), env('DEPTH', 16), env('RECESS', 5)
GH = 1500                                                    # the grid's height (the panel pipeline's reference px)

src = Image.open(os.path.join(HERE, 'ref/about/plaque.png')).convert('RGBA')
a = np.asarray(src)[..., 3]
ys, xs = np.nonzero(a > 8); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
pad = 12
src = src.crop((x0 - pad, y0 - pad, x1 + pad, y1 + pad))
S = GH / src.size[1]                                         # grid px per reference px
GW = int(round(src.size[0] * S)) // 2 * 2
img = src.resize((GW, GH), Image.LANCZOS)
rgba = np.asarray(img).astype(np.float32) / 255
A = rgba[..., 3]
L = rgba[..., :3] @ np.array([0.2126, 0.7152, 0.0722], np.float32)
M = ndi.gaussian_filter(A, 1.2 * S / 2.2)
inside = M > 0.5

def blur(x, r): return ndi.gaussian_filter(x.astype(np.float32), r)
def dist_inside(m): return ndi.distance_transform_edt(m).astype(np.float32)   # px to the nearest outside pixel

# the slab: flat top, its edge rounded off over BEVEL ref px
D = dist_inside(inside) / S                                  # ref px
t = np.clip(D / BEVEL, 0, 1)
slab = THICK * np.sqrt(1 - (1 - t) ** 2) * inside

# the carving from shading: brightness about its local mean is the slope toward the light (top left)
Lm = np.where(inside, L, 0)
mean = blur(Lm, 40 * S) / np.maximum(blur(inside.astype(np.float32), 40 * S), 1e-3)
s = np.where(D > 1.5, L - mean, 0) * np.clip(D / 3, 0, 1)
s = blur(s, 0.6 * S)
H, W = s.shape
ky = np.fft.fftfreq(H)[:, None] * 2 * np.pi; kx = np.fft.fftfreq(W)[None, :] * 2 * np.pi
lx, ly = 1 / np.sqrt(2), 1 / np.sqrt(2)                      # the slope's direction: away from the light (down right)
kd = kx * lx + ky * ly
k2 = kx ** 2 + ky ** 2
lowcut = (2 * np.pi / (90 * S)) ** 2                         # hold back the lowest frequencies (the slab stays flat)
Hf = np.fft.fft2(s) * (-1j * kd) / (kd ** 2 + 0.15 * k2 + lowcut)
car = np.real(np.fft.ifft2(Hf)).astype(np.float32)
car -= np.median(car[inside]); car *= env('SIGN', 1)            # (brighter toward the light: rising toward the light)
q = np.percentile(np.abs(car[inside]), 99.5)
car = np.clip(car / max(q, 1e-6), -1.2, 1.2) * DEPTH

# the recessed panel (its box from the reference, in ref px of the 1024 x 683 picture: x 162-858, y 193-618)
bx0, by0, bx1, by1 = [(v - o + pad) * S for v, o in ((162, x0), (193, y0), (858, x0), (618, y0))]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ins = np.minimum.reduce([xx - bx0, bx1 - xx, yy - by0, by1 - yy]) / S
rec = -RECESS * np.clip(ins / 2.5, 0, 1)

if env('GEO', 1) > 0:
    # (hero quality, fahmi 24 Nov: no shape-from-shading bumps on the faces) the plaque built as the hero's carvings
    # are: crisp profiles in code for the frame, the pediment and the boss (each a soft-shouldered bump, joined with a
    # smooth maximum, so nothing has a vertical step); the rosettes and acanthus from Depth Anything V2's depth of the
    # reference (run_depth.py -> plaque-depth.npy), high-passed and sharpened; the shading only along the broken
    # outer edge (its rugged rim, as the reference's); the panel flat (the bake's own stone and chips on it)
    R = lambda v, o: (v - o + pad) * S                               # reference px -> grid px
    X, Y = (xx_ := np.mgrid[0:H, 0:W].astype(np.float32))[1] / S + (x0 - pad), xx_[0] / S + (y0 - pad)   # (ref px)
    def bump(t, w):                                                  # a moulding across its width w: 0 at its feet, 1 on top
        u = np.clip(t / w, 0, 1); return np.sin(np.pi * u) ** 0.7
    def smax(a, b, k=1.5): h = np.clip(0.5 + 0.5 * (a - b) / k, 0, 1); return a * h + b * (1 - h) + k * h * (1 - h)
    def rect_d(x0_, y0_, x1_, y1_):                                   # signed distance inside a box (ref px, + inside)
        return np.minimum.reduce([X - x0_, x1_ - X, Y - y0_, y1_ - Y])
    # the frame: a rail round the panel (outer box 126,162 - 896,652, 38 px wide), a bead on it and a fillet down into the panel
    do = rect_d(126, 162, 896, 652); di = rect_d(164, 192, 858, 618)
    rail = np.where((do > 0) & (di < 0), 6.5 * bump(do, 36) + 2.0 * bump(do - 22, 10), 0)
    # the pediment: raking cornices from the apex (512, 12) to the cornice band's ends (246 / 778, 164), 20 px wide, two steps
    ax, ay, Lx, Rx, by_ = 512.0, 12.0, 246.0, 778.0, 164.0
    def line_d(px, py, qx, qy):                                       # distance to a segment and the side (+ inside the triangle)
        ex, ey = qx - px, qy - py; t = np.clip(((X - px) * ex + (Y - py) * ey) / (ex * ex + ey * ey), 0, 1)
        return np.hypot(X - px - t * ex, Y - py - t * ey), ((X - px) * ey - (Y - py) * ex)
    dl, sl = line_d(ax, ay, Lx, by_); dr, sr = line_d(ax, ay, Rx, by_)
    inner_l = sl < 0; inner_r = sr > 0
    rake = np.maximum(np.where((dl < 20) & (Y < by_ + 2), 6.0 * bump(20 - dl, 20) + 1.8 * bump(10 - dl, 8), 0),
                      np.where((dr < 20) & (Y < by_ + 2), 6.0 * bump(20 - dr, 20) + 1.8 * bump(10 - dr, 8), 0))
    tymp = np.where(inner_l & inner_r & (Y < by_), -1.2, 0.0)          # the tympanum a little sunk
    # the boss (512, 100): a domed centre, two rings, a raised outer rim
    rb = np.hypot(X - 512, Y - 100)
    boss = (7.5 * np.clip(1 - (rb / 13) ** 2, 0, 1) ** 0.6 + 5.0 * bump(rb - 18, 12) + 5.5 * bump(rb - 40, 13)) * (rb < 54)
    geo = smax(smax(rail, rake), boss) + tymp
    # the ornaments: the depth's own forms in the corners' band, outside the pediment and the boss
    dp = os.path.join(OUT, 'plaque-depth.npy')
    orn = np.zeros_like(geo)
    if os.path.exists(dp):
        d0 = np.load(dp).astype(np.float32); d0 = (d0 - d0.min()) / max(float(d0.max() - d0.min()), 1e-6)
        dd = np.asarray(Image.fromarray(d0).crop((x0 - pad, y0 - pad, x1 + pad, y1 + pad)).resize((W, H), Image.BICUBIC), np.float32)
        hp = dd - ndi.gaussian_filter(dd, 14 * S)
        hp = hp + 0.8 * (hp - ndi.gaussian_filter(hp, 1.2 * S))      # (sharpened)
        band = np.clip((165 - Y) / 6, 0, 1) * (~(inner_l & inner_r)) * (dl > 18) * (dr > 18) * (D > 10)
        orn = np.clip(hp, 0, None) * band
        orn = orn / max(np.percentile(orn[band > 0.5], 99.5), 1e-6) * env('ORN', 9.0)
    rim = car * np.clip((26 - D) / 14, 0, 1) * 0.8                    # the broken edge keeps the reference's ruggedness
    Hh = (slab + smax(geo, orn, 1.0) * np.clip(D / BEVEL, 0, 1) + rec + rim * np.clip(D / BEVEL, 0, 1)) * inside
else:
    Hh = (slab + (car + rec) * np.clip(D / BEVEL, 0, 1)) * inside
# (phones, 26 Nov: plaquep) EXTEND ref px: the no-letters plaque made portrait, only its plain middle field longer,
# here in the height field, before the bake (so its grain, pits and cracks are made at the new size, not stretched).
# The rows above SPLIT (ref y, in the field) are followed by a ping-pong of the BAND rows above it (back up, then
# down again: seamless at both joins, the rugged sides' own profile), then the rest. Written as plaquep-height.npy /
# plaquep-mask.npy (+ plaquep-check.png); the plaque's own files are left alone.
#   EXTEND=340 .venv/bin/python -I make_plaque_height.py out/plaque
#   PANEL_H=4624 PANEL_ASPECT=0.80147 FRAME_W=5898 RELIEF_K=0.66436 .venv/bin/python prep_panel_bake.py plaquep out/plaque
#   N=plaquep PASSES=1 COLH=4624 GRIDW=2949 GRIDH=2312 PITS=0.4 COL_OBJ_GRAIN=5.3 ./bake_plaque.sh
#     (PITS, COL_OBJ_GRAIN: matched to plaquen-b's field, its grain and pits; the frame as plaquen's, 5898 wide)
#   OUT=../public/about/phone OUT_W=1152 .venv/bin/python pack_relief.py plaquep
if env('EXTEND', 0) > 0:
    E = int(round(env('EXTEND', 0) * S / 2)) * 2; B = E // 2
    sp = int(round((env('SPLIT', 405) - y0 + pad) * S))
    if (sp - B) < by0 + 20 * S or sp > by1 - 20 * S: raise SystemExit('the band leaves the field: lower EXTEND or move SPLIT')
    idx = np.concatenate([np.arange(sp), np.arange(sp - 1, sp - 1 - B, -1), np.arange(sp - B, sp), np.arange(sp, H)])
    pn = os.path.join(OUT, 'plaquen-height.npy')                 # (today's no-letters plaque exactly, as it was baked)
    H0_, M0_ = (np.load(pn), np.load(os.path.join(OUT, 'plaquen-mask.npy'))) if os.path.exists(pn) else (Hh, M)
    Hp_, Mp_ = H0_[idx], M0_[idx]
    np.save(os.path.join(OUT, 'plaquep-height.npy'), Hp_.astype(np.float32))
    np.save(os.path.join(OUT, 'plaquep-mask.npy'), Mp_.astype(np.float32))
    gy, gx = np.gradient(Hp_)
    n = np.dstack([-gx, -gy, np.full_like(gx, 1.0)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    l = np.array([-0.5, -0.5, 0.7]); l /= np.linalg.norm(l)
    sh = np.clip(n @ l, 0, 1) * 0.55 * (Mp_ > 0.5) + (Mp_ <= 0.5) * 0.92
    Image.fromarray((np.clip(sh, 0, 1) * 255).astype(np.uint8)).resize((W // 3, len(idx) // 3)).save(os.path.join(OUT, 'plaquep-check.png'))
    print('plaquep: grid %dx%d (+%d rows at %d), height %.1f..%.1f' % (W, len(idx), E, sp, Hp_.min(), Hp_.max()))
    sys.exit(0)
# the inscription (fahmi: the text carved in the stone, as the Figma's): render_plaque_text.mjs's mask (the three
# paragraphs at 2.3 px per frame px of the 1004 x 670 plaque frame), mapped onto the grid (frame px = reference px x
# 1004 / 1024), cut in as V-cut letters TXT_D ref px deep at the middle of a stroke, their edges a little chipped.
# Written twice: plaque-height.npy with the letters, plaquen-height.npy without (the page blends the two as the text
# comes in), and plaque-ink.npy (the letters' fill, the grid's size)
tp = os.path.join(OUT, 'plaque-text.png')
ink = np.zeros_like(Hh)
if os.path.exists(tp):
    T = Image.open(tp).convert('L'); TS = T.size[0] / 1004.0
    kx, ky = 1004 / 1024 * TS, 670 / 683 * TS
    T = T.transform((W, H), Image.AFFINE, (kx / S, 0, (x0 - pad) * kx, 0, ky / S, (y0 - pad) * ky), resample=Image.BICUBIC)
    ink = np.clip(np.asarray(T, np.float32) / 255, 0, 1)
    rng = np.random.default_rng(5)
    chip = ndi.gaussian_filter(rng.standard_normal(ink.shape).astype(np.float32), 0.7 * S)
    chip = chip / max(chip.std(), 1e-6)
    v = np.clip(ndi.gaussian_filter(ink, 0.35 * S) * 1.25 + 0.12 * chip * (ink > 0.05), 0, 1)
    cutT = -env('TXT_D', 1.5) * v ** 0.8
    np.save(os.path.join(OUT, 'plaquen-height.npy'), Hh.astype(np.float32))
    np.save(os.path.join(OUT, 'plaquen-mask.npy'), M.astype(np.float32))
    Hh = Hh + cutT * inside
np.save(os.path.join(OUT, 'plaque-ink.npy'), ink.astype(np.float32))
np.save(os.path.join(OUT, 'plaque-height.npy'), Hh.astype(np.float32))
np.save(os.path.join(OUT, 'plaque-mask.npy'), M.astype(np.float32))

# the check: the height field lit from the top left beside the reference
gy, gx = np.gradient(Hh)
n = np.dstack([-gx, -gy, np.full_like(gx, 1.0)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
l = np.array([-0.5, -0.5, 0.7]); l /= np.linalg.norm(l)
sh = np.clip(n @ l, 0, 1) * 0.55 * inside + (1 - inside) * 0.92
ref = L * A + (1 - A) * 0.92
pv = np.concatenate([ref, sh], 1)
Image.fromarray((np.clip(pv, 0, 1) * 255).astype(np.uint8)).resize((pv.shape[1] // 3, pv.shape[0] // 3)).save(os.path.join(OUT, 'plaque-check.png'))
print('grid %dx%d, height %.1f..%.1f ref px, mask %.0f%%' % (W, H, Hh.min(), Hh.max(), 100 * inside.mean()))
