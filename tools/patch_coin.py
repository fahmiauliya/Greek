# A coin's ORIGINAL height (make_coin_height.py, the depth recipe: out/NAME/NAME-height.npy), patched only where fahmi
# marked a part half missing or an artefact (26 Nov: "I just need some missing part"). Everywhere else the height is
# kept bit for bit; the patches carry the recipe's own fine detail (the reference's high-pass, DET_R / DET_H as
# make_coin_height.py), so they bake with the same grain as the rest. Kinds of patch (grid px unless named ref):
#
#   field    an artefact on the field (the depth model's smear): its height taken back to the blank coin, the parts
#            named in `keep` (traced polygons, ref px) left as they are
#   level    a form whose edge faded into the field (a sheet): its outline (ref px) raised to the level the form has
#            where it is whole (the median over `probe`, per row), the reference's detail on it; higher parts kept
#   line     a stray groove: the height along it (half-width ref px) filled from its sides, the reference's detail on it
#
# Run: python3 -I patch_coin.py NAME SRC OUT_DIR  -> OUT_DIR/NAMEp-height.npy, -mask.npy, -patch.npy (where it changed,
#      0..1, feathered: the bake is taken from the new one only there), check.png (old | new, shaded)
import os, sys, numpy as np, scipy.ndimage as ndi, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from coin_solid import _poly_cov, catmull, sdf
NAME, SRC, OUT = sys.argv[1:4]; GH = 1500
src = Image.open(os.path.join(HERE, SRC)).convert('RGBA'); a0 = np.asarray(src).astype(np.float32) / 255
al = a0[..., 3] > 0.5; r0 = np.sqrt(al.sum() / np.pi); ys, xs = np.nonzero(al)
S = 715 / r0; img = src.resize((int(round(src.size[0] * S)), int(round(src.size[1] * S))), Image.LANCZOS)
y0, x0 = int(round(ys.mean() * S - GH / 2)), int(round(xs.mean() * S - GH / 2))
sx, sy = img.size[0] / src.size[0], img.size[1] / src.size[1]
g = lambda p: (p[0] * sx - x0, p[1] * sy - y0)
rgba = np.asarray(img).astype(np.float32) / 255
pad = max(0, -y0, -x0, y0 + GH - rgba.shape[0], x0 + GH - rgba.shape[1])
rgba = np.pad(rgba, ((pad, pad), (pad, pad), (0, 0)))[y0 + pad:y0 + pad + GH, x0 + pad:x0 + pad + GH]
L = rgba[..., :3] @ np.array([0.2126, 0.7152, 0.0722], np.float32)
H0 = np.load(os.path.join(HERE, 'out', NAME, NAME + '-height.npy')); Hb = np.load(os.path.join(HERE, 'out', NAME, 'blank-height.npy'))
F0 = H0 - Hb; F = F0.copy()
hp = L - ndi.gaussian_filter(L, 2.0 * S)                      # (make_coin_height.py's fine lines: DET_R 2, DET_H 2.2)
det = np.clip(hp / max(np.percentile(np.abs(hp[F0 > 2]), 98), 1e-6), -1.5, 1.5) * 2.2
poly = lambda pts, smooth=True: _poly_cov(np.asarray([g(p) for p in (catmull(np.asarray(pts, float), closed=True, n=12) if smooth else pts)]), (GH, GH))
changed = np.zeros((GH, GH), np.float32)

import patch_spots
for sp in patch_spots.SPOTS[NAME]:
    k = sp['kind']
    if k == 'field':
        zone = poly(sp['zone'])
        keep = np.zeros_like(zone)
        for q in sp.get('keep', []): keep = np.maximum(keep, poly(q))
        keep = ndi.gaussian_filter((ndi.binary_dilation(keep > 0.5, iterations=int(sp.get('keep_pad', 2) * S))).astype(np.float32), 1.0)
        art = (zone > 0.5) & (F > sp.get('lo', 0.3))
        art = ndi.binary_dilation(art, iterations=3) & (zone > 0.5)
        w = ndi.gaussian_filter(art.astype(np.float32), 1.5) * (1 - keep)
        F = F * (1 - w)
        changed = np.maximum(changed, w)
    elif k == 'level':
        out = poly(sp['outline'], sp.get('smooth', True)); d = sdf(out)
        # the level: the form's median height over the probe band, per row, smoothed down the form
        pb = poly(sp['probe'], False) > 0.5
        rows = np.full(GH, np.nan)
        for y in range(GH):
            v = F0[y][pb[y]]
            if v.size > 8: rows[y] = np.median(v)
        ok = ~np.isnan(rows); rows = np.interp(np.arange(GH), np.nonzero(ok)[0], rows[ok])
        lev = ndi.gaussian_filter1d(rows, 25)[:, None] * np.ones((1, GH))
        edge = 1 - np.exp(-np.clip(d, 0, None) / sp.get('bevel', 1.6))            # (a steep, crisp edge, as LIFT)
        # (the form's own surface: the reference's mid-band, scaled to the swell the form has where it is whole)
        mid = lambda X: ndi.gaussian_filter(X, 1.2 * S) - ndi.gaussian_filter(X, 9 * S)
        mL, mF = mid(L), mid(F0 - det)
        tex = mL * float(np.std(mF[pb]) / max(np.std(mL[pb]), 1e-6)) * sp.get('tex', 1.0)
        new = (lev + tex + det) * edge
        # where the new level takes over: inside the outline, fading out toward the probe (the whole part of the form)
        wx = poly(sp['take'], False); wx = ndi.gaussian_filter(wx, sp.get('take_soft', 12))
        w = np.clip(wx, 0, 1) * (d > -2)
        cand = F * (1 - w) + new * w
        hi = ndi.gaussian_filter(((F0 > lev + sp.get('over', 5)) & (out > 0.5)).astype(np.float32), 1.2)   # (parts lying over it: the feather)
        F = np.maximum(cand, F)                                   # (never below what was there: the parts over it and the whole sheet kept)
        changed = np.maximum(changed, np.clip(w * (1 - hi) * 1.5, 0, 1))
    elif k == 'mirror':
        # a corner of a symmetric form sunk by the depth model: its broad shape from the form's other side (mirrored
        # about the axis cx, grid px), the reference's surface and fine lines on it (they are drawn right there)
        zone = _poly_cov(np.asarray(sp['zone'], float), (GH, GH))
        cx = sp['cx']; xm = np.clip(np.round(2 * cx - np.arange(GH)).astype(int), 0, GH - 1)
        lowF = ndi.gaussian_filter(F0, sp.get('low', 3.0) * S)[:, xm]
        mid = lambda X: ndi.gaussian_filter(X, 1.2 * S) - ndi.gaussian_filter(X, 9 * S)
        pb = _poly_cov(np.asarray(sp['probe'], float), (GH, GH)) > 0.5
        mL, mF = mid(L), mid(F0 - det)
        tex = mL * float(np.std(mF[pb]) / max(np.std(mL[pb]), 1e-6))
        new = lowF + tex + det
        w = ndi.gaussian_filter(zone, sp.get('soft', 2.5))
        F = F * (1 - w) + new * w
        changed = np.maximum(changed, np.clip(w * 1.5, 0, 1))
    elif k == 'line':
        m = np.zeros((GH, GH), np.uint8)
        P = np.asarray([g(p) for p in sp['pts']], np.int32)
        cv2.polylines(m, [P], False, 1, thickness=int(round(2 * sp['hw'] * S)))
        if 'within' in sp: m = m * (poly(sp['within'], False) > 0.5)
        Fi = cv2.inpaint(F.astype(np.float32), m, 6, cv2.INPAINT_TELEA)
        w = ndi.gaussian_filter(m.astype(np.float32), 1.2)
        dt = det - ndi.gaussian_filter(det, 3)
        F = F * (1 - w) + (ndi.gaussian_filter(Fi, 1.0) + sp.get('det', 0.8) * dt) * w
        changed = np.maximum(changed, np.clip(w * 1.5, 0, 1))

yy_, xx_ = np.mgrid[0:GH, 0:GH].astype(np.float32)
inner = np.clip((715 - np.hypot(yy_ - (GH - 1) / 2, xx_ - (GH - 1) / 2) - 64) / 6, 0, 1)   # (nothing near the rim: it stays the shared one)
changed = changed * inner; F = F0 + (F - F0) * inner
H = Hb + F
H = np.where(changed > 0, H, H0)                               # (bit for bit everywhere else)
os.makedirs(OUT, exist_ok=True)
np.save(os.path.join(OUT, NAME + 'p-height.npy'), H.astype(np.float32))
np.save(os.path.join(OUT, NAME + 'p-mask.npy'), np.load(os.path.join(HERE, 'out', NAME, NAME + '-mask.npy')))
np.save(os.path.join(OUT, NAME + 'p-patch.npy'), np.clip(ndi.gaussian_filter((ndi.binary_dilation(changed > 0.01, iterations=6)).astype(np.float32), 3), 0, 1))
def shade(X):
    gy, gx = np.gradient(X); n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    l = np.array([-0.5, -0.6, 0.65]); l /= np.linalg.norm(l); return np.clip(n @ l, 0, 1) ** 1.3
o = np.concatenate([shade(H0), shade(H)], 1)
Image.fromarray((o * 255).astype(np.uint8)).save(os.path.join(OUT, 'check.png'))
print('changed px', int((np.abs(H - H0) > 1e-6).sum()), 'S %.4f' % S)
