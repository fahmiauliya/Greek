# The About page's coin (fahmi's reference: tools/ref/about/coin.png, his Figma "Coin" fill: the hourglass, its two
# columns, the star, the crescents and the ribbon on a hammered field), as one height field for the hero pipeline
# (prep_panel_bake.py -> make_hero.py column mode -> pack_panel.py), on a grid 1500 px tall (the pipeline's unit).
#
#   disc      a circle fitted to the reference's alpha; its edge rounded off over EDGE px, standing THICK px off the wall
#   rim       a raised, worn rim RIM px wide and RIM_H px high, a little uneven (the reference's own shading on it)
#   relief    the hourglass, columns, star, crescents, ribbon and the field's hammered texture: shape from shading,
#             as make_plaque_height.py (the reference is lit from the top left), DEPTH px at most
#
# Run: python3 -I make_coin_height.py OUT_DIR   -> OUT_DIR/coin-height.npy, coin-mask.npy, coin-check.png
import os, sys
import numpy as np
from PIL import Image
import scipy.ndimage as ndi

OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'out/coin'); os.makedirs(OUT, exist_ok=True)
env = lambda k, d: float(os.environ.get(k, d))
HERE = os.path.dirname(os.path.abspath(__file__))
THICK, EDGE, RIM, RIM_H, DEPTH = env('THICK', 26), env('EDGE', 10), env('RIM', 34), env('RIM_H', 9), env('DEPTH', 30)
GH = 1500

NAME = os.environ.get('NAME', 'coin')
src = Image.open(os.path.join(HERE, os.environ.get('SRC', 'ref/about/coin.png'))).convert('RGBA')
a0 = np.asarray(src).astype(np.float32) / 255
al = a0[..., 3] > 0.5
r0 = np.sqrt(al.sum() / np.pi); ys, xs = np.nonzero(al); cy0, cx0 = ys.mean(), xs.mean()
S = env('R_GRID', 715) / r0                                 # grid px per reference px (every coin the same size on the grid: one blank disc fits all)
img = src.resize((int(round(src.size[0] * S)), int(round(src.size[1] * S))), Image.LANCZOS)
rgba = np.asarray(img).astype(np.float32) / 255
cy, cx, R = cy0 * S, cx0 * S, r0 * S
y0, x0 = int(round(cy - GH / 2)), int(round(cx - GH / 2))
pad = max(0, -y0, -x0, y0 + GH - rgba.shape[0], x0 + GH - rgba.shape[1])
rgba = np.pad(rgba, ((pad, pad), (pad, pad), (0, 0)))
rgba = rgba[y0 + pad:y0 + pad + GH, x0 + pad:x0 + pad + GH]
cy, cx = cy - y0, cx - x0
L = rgba[..., :3] @ np.array([0.2126, 0.7152, 0.0722], np.float32)
yy, xx = np.mgrid[0:GH, 0:GH].astype(np.float32)
r = np.hypot(yy - cy, xx - cx)
D = (R - r) / S                                              # ref px inside the edge
M = np.clip(D * S / 2 + 0.5, 0, 1)                           # (antialiased disc)
inside = D > 0

# the rim, all in code and in grid px (the same on every coin, perfectly round): the disc's rounded edge, an outer bead,
# a small fillet down, a thin inner ring; nothing of the reference out here
Dg = R - np.hypot(yy - (GH - 1) / 2, xx - (GH - 1) / 2)     # grid px inside the edge (about the grid's exact centre: the rim identical on every coin)
M = np.clip(Dg / 2 + 0.5, 0, 1); inside = Dg > 0                # (the disc's outline the same way)
disc = THICK * np.sqrt(1 - (1 - np.clip(Dg / env('EDGE_G', 14), 0, 1)) ** 2) * inside
bump = lambda a, w: np.sin(np.pi * np.clip((Dg - a) / w, 0, 1)) ** 0.85
rim = (RIM_H * bump(4, 34) + 1.2 * np.clip((40 - Dg) / 4, 0, 1) * (Dg > 30) + 3.0 * bump(46, 9)) * (Dg > 0)
FADE = np.clip((Dg - env('FADE_G', 60)) / 10, 0, 1)            # the motif's own height ends inside the inner ring

blur = lambda x, s: ndi.gaussian_filter(x.astype(np.float32), s)
mean = blur(np.where(inside, L, 0), env('MEAN_R', 60) * S) / np.maximum(blur(inside.astype(np.float32), env('MEAN_R', 60) * S), 1e-3)
s = np.where(D > 2, L - mean, 0) * np.clip((D - 2) / 3, 0, 1)
s = blur(s, 0.5 * S)
ky = np.fft.fftfreq(GH)[:, None] * 2 * np.pi; kx = np.fft.fftfreq(GH)[None, :] * 2 * np.pi
kd = (kx + ky) / np.sqrt(2); k2 = kx ** 2 + ky ** 2
Hf = np.fft.fft2(s) * (-1j * kd) / (kd ** 2 + env('ISO', 0.06) * k2 + (2 * np.pi / (env('LOWCUT', 160) * S)) ** 2)
car = env('SIGN', -1) * np.real(np.fft.ifft2(Hf)).astype(np.float32)
car -= np.median(car[inside])
q = np.percentile(np.abs(car[inside]), 99.5)
car = np.clip(car / max(q, 1e-6), -1.2, 1.2) * DEPTH

# the motif's mass: the hourglass, columns, star, crescents and ribbon are smooth surfaces on a hammered field, so
# where the fine texture is quiet (inside the rim) is the motif; it rises FIG_H px with rounded edges (its distance
# to the field, square-rooted), so the columns read round and the ribbon as a band
tex = blur(np.abs(L - blur(L, 1.2 * S)), 5 * S)
quiet = np.clip((np.percentile(tex[D > RIM + 8], 55) - tex) / max(np.percentile(tex[D > RIM + 8], 55) - np.percentile(tex[D > RIM + 8], 8), 1e-6), 0, 1)
fig = blur((quiet > 0.5) & (D > RIM + 4), 1.5 * S) > 0.5
fig = ndi.binary_opening(fig, iterations=int(3 * S)); fig = ndi.binary_closing(fig, iterations=int(2 * S))
lab, n = ndi.label(fig); sizes = ndi.sum(fig, lab, range(1, n + 1))
fig = np.isin(lab, 1 + np.nonzero(sizes > (40 * S) ** 2)[0])        # (only the large shapes: not the field's pits)
dt = ndi.distance_transform_edt(fig) / S
FIG_H = env('FIG_H', 16)
vol = blur(FIG_H * np.sqrt(np.clip(dt / 9, 0, 1)), 1.2 * S) * env('USE_FIG', 0)
np.save(os.path.join(OUT, NAME + '-figure.npy'), fig.astype(np.uint8))
# the motif's form: Depth Anything V2's depth of the reference (run_depth.py -> OUT_DIR/coin-depth.npy, when there):
# its large-scale bulge taken out (the coin is flat), the rest is the motif's own relief, FORM px at most; the
# shading above then only adds the surface's detail (DETAIL of it)
dp = os.path.join(OUT, NAME + '-depth.npy')
# (fahmi 24 Nov, hero quality) the motif: its big forms from Depth Anything V2 Large's depth (run_depth.py), high-passed
# (the coin is flat); its silhouette segmented from the field and given a steep bevelled edge (crisp, nothing blobby);
# its fine lines (hair, leaves, the drawing, flutes, rays) from the reference's own detail at 1-3 ref px, inside the
# motif only. The field and the rim stay clean code (the bake's stone recipe gives them their grain).
form = np.zeros_like(disc); motif = np.zeros_like(disc)
if os.path.exists(dp):
    d0 = np.load(dp).astype(np.float32)
    dimg = Image.fromarray(d0).resize((int(round(src.size[0] * S)), int(round(src.size[1] * S))), Image.BICUBIC)
    dd = np.pad(np.asarray(dimg, np.float32), ((pad, pad), (pad, pad)), mode='edge')[y0 + pad:y0 + pad + GH, x0 + pad:x0 + pad + GH]
    # the field: a smooth quadratic fitted to the field's own pixels (the motif left out, iteratively), so the
    # depth model's overall tilt and bulge go and every motif part stands on the same flat ground
    sel = (D > RIM + 6); X_ = (xx - cx) / R; Y_ = (yy - cy) / R
    A_ = np.stack([np.ones_like(X_), X_, Y_, X_ * X_, X_ * Y_, Y_ * Y_], -1)
    for _ in range(4):
        cf, *_r = np.linalg.lstsq(A_[sel][::7], dd[sel][::7], rcond=None)
        fit = A_ @ cf; res = dd - fit
        sel = (D > RIM + 6) & (res < np.percentile(res[D > RIM + 6], 35))
    f = np.clip(dd - fit - np.percentile(res[sel], 60), 0, None) * (D > RIM + 3)
    f = blur(f, 0.5 * S)
    # (the outer band: the wreaths, the ribbon's ends) the depth model leaves a broad lump under one side's leaves, which
    # swallows them; there the relief is measured from the depth's own rolling floor (a grey opening OPEN ref px wide),
    # so each leaf stands off the field by its own height, the same on both sides
    band = np.clip((RIM + env('BAND_W', 95) - D) / 12, 0, 1) * (D > RIM + 3)
    if band.any():
        floor = blur(ndi.grey_opening(dd, size=int(env('OPEN', 28) * S)), 3 * S)
        fb = np.clip(dd - floor, 0, None) * (D > RIM + 3)
        fb = blur(fb, 0.5 * S) / max(np.percentile(fb[band > 0.5], 99.5), 1e-6) * np.percentile(f[inside], 99.7) * env('BAND_K', 0.55)
        f = f * (1 - band) + fb * band
    if env('PLANE', 0) > 0:                                     # (a tilt left in the motif by the depth model: taken out, its mean kept)
        mk0 = f > 0.05 * f.max(); X1 = (xx - cx) / R; Y1 = (yy - cy) / R
        A1 = np.stack([np.ones_like(X1), X1, Y1], -1)[mk0][::5]; cf = np.linalg.lstsq(A1, f[mk0][::5], rcond=None)[0]
        f = np.clip(f - (cf[1] * (xx - cx) / R + cf[2] * (yy - cy) / R) * mk0, 0, None)
    fn = f / max(np.percentile(f[inside], 99.7), 1e-6)
    # (the silhouette: wherever the depth stands off the field, softly; its edge made steep: a curve that lifts the
    # first few percent of the form fast, so outlines rise crisply instead of melting into the field)
    fn = np.clip(fn, 0, 1.3) * np.clip((D - RIM - 6) / 4, 0, 1)
    lift = 1 - np.exp(-np.clip(fn - env('LIFT_T', 0.04), 0, None) / env('LIFT_K', 0.03))
    form = env('FORM_MIN', 5) * lift + env('FORM', 30) * fn
    form = form + env('SHARP2', 0.7) * (form - blur(form, 1.2 * S))
    soft = np.clip(lift * 1.6, 0, 1); dt = ndi.distance_transform_edt(soft > 0.5) / S; mk = soft > 0.5
    hp = L - blur(L, env('DET_R', 2.0) * S)                     # the reference's fine lines (bright: raised)
    det = np.clip(hp / max(np.percentile(np.abs(hp[mk]), 98), 1e-6), -1.5, 1.5) * env('DET_H', 2.2)
    form = form + det * np.clip(dt / 1.5, 0, 1) * soft
    motif = soft
if env('SOLID', 0) > 0:
    # (fahmi 26 Nov, "make it solid") the solid recipe (coin_solid.py): the motif drawn as clean cast forms with one
    # soft bevel and even grooves, traced from the reference; the depth only a faint swell in the sheet. The rim, the
    # disc and the blank coin are untouched. Also writes NAME-clean.npy: where the bake leaves out its pits, cracks and
    # grain (the field and motif inside the inner ring; the rim keeps today's stone).
    sys.path.insert(0, HERE); import coin_solid
    sx, sy = img.size[0] / src.size[0], img.size[1] / src.size[1]
    to_grid = lambda x, y: (x * sx - x0, y * sy - y0)
    ddg = None
    if os.path.exists(dp):
        d0 = np.load(dp).astype(np.float32)
        dimg = Image.fromarray(d0).resize(img.size, Image.BICUBIC)
        ddg = np.pad(np.asarray(dimg, np.float32), ((pad, pad), (pad, pad)), mode='edge')[y0 + pad:y0 + pad + GH, x0 + pad:x0 + pad + GH]
        ddg = ddg / max(float(ddg.max() - ddg.min()), 1e-6)
    form, motif = coin_solid.build(NAME, (GH, GH), to_grid, S, ddg, field=np.clip((Dg - env('FADE_G', 60)) / 10, 0, 1), env=env)
    CLEAN = np.clip((Dg - env('CLEAN_G', 57)) / 6, 0, 1) * inside
    np.save(os.path.join(OUT, NAME + '-clean.npy'), CLEAN.astype(np.float32))
Hb = (disc + rim) * inside
np.save(os.path.join(OUT, 'blank-height.npy'), Hb.astype(np.float32))
np.save(os.path.join(OUT, 'blank-mask.npy'), M.astype(np.float32))
Hh = (disc + rim + form * FADE) * inside
np.save(os.path.join(OUT, NAME + '-height.npy'), Hh.astype(np.float32))
np.save(os.path.join(OUT, NAME + '-mask.npy'), M.astype(np.float32))
gy, gx = np.gradient(Hh)
n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
l = np.array([-0.5, -0.5, 0.7]); l /= np.linalg.norm(l)
sh = np.clip(n @ l, 0, 1) * 0.6 * M + (1 - M) * 0.1
ref = L * M + (1 - M) * 0.1
pv = np.concatenate([ref, sh], 1)
Image.fromarray((np.clip(pv, 0, 1) * 255).astype(np.uint8)).resize((pv.shape[1] // 3, pv.shape[0] // 3)).save(os.path.join(OUT, NAME + '-check.png'))
print('grid %dx%d, R %.0f, height %.1f..%.1f ref px' % (GH, GH, R, Hh.min(), Hh.max()))
