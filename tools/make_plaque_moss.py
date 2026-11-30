# The About plaque's moss (fahmi, Nov 26): where moss would really grow on the old stone, grown in layers as the Let's
# Talk button's moss (brown soil, dark mats, lighter star-shaped tufts on top, a few small ferns), on the packed maps'
# own grid (pack_relief.py plaque: 2048 x 1697, the same uv as public/about/plaque*.webp), for relief-mesh.js's moss
# option. Habitat, from the desktop bake itself (out/panel/plaque-b: its 16-bit height, mask, normals and crack map):
#   cavities     blur minus height at a few radii (the frame's grooves and mouldings, round the rosettes and ornaments,
#                under the cornice)
#   ledge tops   faces turned up, just above a drop
#   cracks       the bake's own crack map
#   bottom edge  a band along the broken lower edge of the slab
#   never        in or near the letters (0 within LET px of any letter), and low on the text panel's flat face but
#                for a thin creep along its inner edges
# Writes:
#   public/about/plaque-moss.webp    RGB the moss's albedo (sRGB), A its coverage
#   public/about/plaque-moss-h.webp  R the moss's height (its normal, a little self-shadow), G the growth order (0 first:
#                                    the deepest crevices), B the ferns
#   out/plaque/moss-check.png        the habitat | the coverage | the albedo over the stone, to look at
# Run: .venv/bin/python -I make_plaque_moss.py        (SEED, LET, and the knobs below as environment variables)
import json, os
import numpy as np
import scipy.ndimage as ndi
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
env = lambda k, d: float(os.environ.get(k, d))
OUT = os.environ.get('OUT', '../public/about')
NAME = os.environ.get('NAME', 'plaque-moss')               # (a second set: NAME=plaque-moss-rich)
rng = np.random.default_rng(int(env('SEED', 7)))
B = 'out/panel/plaque-b'
wj = json.load(open('work/col_plaque.json')); rj = json.load(open(f'{B}/relief.json'))
pj = json.load(open(f'{OUT}/plaque.json'))
OW, OH = pj['width'], pj['height']                         # the packed maps' size
bx0 = wj['x0'] - rj['box'][0]; PW, PH = wj['w'], wj['h']

def crop(a):                                               # as pack_relief.py: the panel's columns of the bake
    out = np.zeros((PH, PW) + a.shape[2:], np.float32)
    s0, s1 = max(0, bx0), min(a.shape[1], bx0 + PW)
    out[:, s0 - bx0:s1 - bx0] = a[:, s0:s1]; return out
def rs(a, m=Image.BILINEAR):                               # bake px -> packed px
    return np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((OW, OH), m))
def sm(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def noise(sig, seed_off=0):                                # smooth noise, about -1..1, features about sig px
    r = np.random.default_rng(int(env('SEED', 7)) * 101 + seed_off)
    n = ndi.gaussian_filter(r.standard_normal((OH, OW)).astype(np.float32), sig, mode='wrap')
    return n / max(float(n.std()), 1e-6) * 0.5

H = rs(crop(np.asarray(Image.open(f'{B}/height.png')).astype(np.float32) / 65535))   # 0..1 of the height range
M = rs(crop(np.asarray(Image.open(f'{B}/mask.png')).astype(np.float32) / 255)) > 0.5
N = rs(crop(np.asarray(Image.open(f'{B}/normal.png')).astype(np.float32)[..., 1] / 255 * 2 - 1))   # its y: up
CR = rs(crop(-np.load(f'{B}/cracks.npy').astype(np.float32)))
CR = CR / max(float(np.percentile(CR[CR > 0], 99)) if (CR > 0).any() else 1, 1e-6)
INK = np.asarray(Image.open(f'{OUT}/plaque-ink.webp').convert('L')).astype(np.float32) / 255
hs = pj['heightScale']                                     # height units per 0..1
px = OW / 1004.0                                           # packed px per plaque frame px (the frame is 1004 wide)

# ---- the text panel's box, in packed px: the ink's box against the inscription's own render (frame px)
T = np.asarray(Image.open('out/plaque/plaque-text.png').convert('L')) > 40; TS = T.shape[1] / 1004
ty, tx = np.nonzero(T); iy, ix = np.nonzero(INK > 0.2)
ax = (ix.max() - ix.min()) / ((tx.max() - tx.min()) / TS); bx = ix.min() - tx.min() / TS * ax
ay = (iy.max() - iy.min()) / ((ty.max() - ty.min()) / TS); by = iy.min() - ty.min() / TS * ay
f2p = lambda xf, yf: (xf * ax + bx, yf * ay + by)
P0 = f2p(162 * 1004 / 1024, 193 * 670 / 683); P1 = f2p(858 * 1004 / 1024, 618 * 670 / 683)   # (the reference's panel box)
yy, xx = np.mgrid[0:OH, 0:OW].astype(np.float32)
dpan = np.minimum.reduce([xx - P0[0], P1[0] - xx, yy - P0[1], P1[1] - yy])          # + inside the panel, px to its edge
print('panel box packed px x %.0f-%.0f y %.0f-%.0f' % (P0[0], P1[0], P0[1], P1[1]))

# ---- the habitat
Hu = H * hs                                                # height in units
cav = sum(w * np.clip(ndi.gaussian_filter(Hu, r * px) - Hu, 0, None) for r, w in ((1.5, 1.0), (4, 0.8), (10, 0.6)))
cav = cav / max(float(np.percentile(cav[M], 98)), 1e-9)
drop = np.clip(ndi.gaussian_filter(Hu, 3 * px) - ndi.shift(ndi.gaussian_filter(Hu, 3 * px), (-4 * px, 0), order=1), 0, None)
ledge = sm(N, 0.25, 0.6) * sm(drop / max(float(np.percentile(drop[M], 97)), 1e-9), 0.1, 0.6)   # turned up, a drop just under
inside = ndi.distance_transform_edt(M)
ys_obj = np.nonzero(M.any(1))[0]; ybot = ys_obj.max()
bottom = sm(inside, 22 * px, 3 * px) * sm(yy, ybot - 140 * px, ybot - 40 * px)       # the broken lower edge's band
rim = sm(inside, 7 * px, 1.5 * px) * 0.35                                               # a little all round the outline
hab = np.clip(env('W_CAV', 1.35) * cav + 0.7 * ledge + 0.9 * np.clip(CR, 0, 1) + env('W_BOT', 0.7) * bottom * (0.6 + 0.8 * np.clip(0.5 + noise(30 * px, 9), 0, 1)) + env('W_RIM', 0.45) * rim, 0, 1.4)
# the text panel: its face kept clean, a thin creep along its inner edges only
creep = sm(dpan, 9 * px, 1.5 * px)
face = sm(dpan, -2 * px, 3 * px)                           # 1 on the panel's face
hab = hab * (1 - face) + hab * face * creep * 0.9
dlet = ndi.distance_transform_edt(INK < 0.08)
hab = hab * sm(dlet, float(env('LET', 8)) * px * 1.02, float(env('LET', 8)) * px * 1.6)   # never near a letter
hab = hab * M * sm(inside, 1.0, 3.0)

# ---- growth: patchy where the habitat allows, denser in the best spots
big = noise(70 * px, 1); mid = noise(14 * px, 2); fine = noise(3 * px, 3)
grow = hab * (0.75 + 0.55 * big + 0.35 * mid) + 0.18 * fine
cov = sm(grow, float(env('TH0', 0.32)), float(env('TH1', 0.62)))
cov = cov * M
mat = sm(grow, 0.45, 0.85) * M                             # the dark mats: the moss's thick middle
soil = np.clip(sm(grow, 0.22, 0.42) - mat, 0, 1) * M       # the brown soil showing at its edges

# ---- colours (linear), the button's palette, in a few large zones
C_SOIL = np.array([0.070, 0.038, 0.018]); C_DARK = np.array([0.018, 0.040, 0.010]); C_MID = np.array([0.060, 0.135, 0.022])
C_TIP = np.array([0.200, 0.330, 0.045]); C_FERN = np.array([0.070, 0.190, 0.035]); C_RIB = np.array([0.120, 0.230, 0.045])
C_OLIVE = np.array([0.095, 0.110, 0.030]); C_BLUE = np.array([0.030, 0.120, 0.060])
zo = sm(noise(160 * px, 4), 0.1, 0.45); zb = sm(noise(160 * px, 5), 0.15, 0.5) * (1 - zo)
mossc = C_MID[None, None] * (1 - 0.55 * zo - 0.45 * zb)[..., None] + C_OLIVE * (0.55 * zo)[..., None] + C_BLUE * (0.45 * zb)[..., None]
mossc = mossc * (0.8 + 0.4 * np.clip(0.5 + mid, 0, 1))[..., None]
col = C_SOIL[None, None] * np.ones((OH, OW, 1))
col = col * (1 - sm(grow, 0.3, 0.5))[..., None] + mossc * sm(grow, 0.3, 0.5)[..., None]
col = col * (1 - mat)[..., None] + (C_DARK * (1 - 0.4 * zo)[..., None] + mossc * 0.25) * mat[..., None]
hgt = 0.25 * cov + 0.45 * mat + 0.15 * fine * cov         # the moss's own height (0..1)

# ---- the tufts: small star shapes in the lighter tip colour, on the mats (drawn at 2x, then down)
S2 = 2
tip = Image.new('L', (OW * S2, OH * S2), 0); td = ImageDraw.Draw(tip)
cand = np.argwhere((mat > 0.35) & (rng.random((OH, OW)) < env('TUFTS', 0.022)))
for (y, x) in cand:
    r = rng.uniform(1.6, 3.6) * env('TUFT_R', 1) * px * S2 * 0.5; arms = int(rng.integers(5, 8)); a0 = rng.uniform(0, 6.283)
    v = int(rng.uniform(150, 255) * min(1.0, 0.4 + mat[y, x]))
    for k in range(arms):
        a = a0 + k * 6.283 / arms + rng.uniform(-0.25, 0.25); rr = r * rng.uniform(0.6, 1.1)
        td.line([(x * S2, y * S2), (x * S2 + np.cos(a) * rr, y * S2 + np.sin(a) * rr)], fill=v, width=max(1, int(round(0.5 * S2 * env('TUFT_R', 1)))))
tip = np.asarray(tip.filter(ImageFilter.GaussianBlur(0.6)).resize((OW, OH), Image.LANCZOS)).astype(np.float32) / 255
col = col * (1 - tip)[..., None] + (C_TIP * (0.85 + 0.3 * np.clip(0.5 + fine, 0, 1))[..., None]) * tip[..., None]
hgt = np.clip(hgt + 0.35 * tip, 0, 1)
print('tufts', len(cand))

# ---- the ferns: 4 to 6, at the bottom corners and under the cornice, where the moss is thick
fern = Image.new('L', (OW * S2, OH * S2), 0); rib = Image.new('L', (OW * S2, OH * S2), 0)
fd, rd = ImageDraw.Draw(fern), ImageDraw.Draw(rib)
xs_obj = np.nonzero(M.any(0))[0]; x0o, x1o = xs_obj.min(), xs_obj.max(); y0o = ys_obj.min()
spots = [(x0o + 0.08 * (x1o - x0o), ybot - 0.06 * (ybot - y0o), -0.6), (x1o - 0.08 * (x1o - x0o), ybot - 0.06 * (ybot - y0o), 0.6),
         (x0o + 0.30 * (x1o - x0o), y0o + 0.20 * (ybot - y0o), 0.3), (x1o - 0.30 * (x1o - x0o), y0o + 0.20 * (ybot - y0o), -0.3),
         (x0o + 0.5 * (x1o - x0o), ybot - 0.03 * (ybot - y0o), 0.1)]
placed = 0
for (sx, sy, lean) in spots:
    # the thickest moss near the spot
    r0 = int(40 * px * env('FERN', 1)); ya, yb, xa, xb = int(max(0, sy - r0)), int(min(OH, sy + r0)), int(max(0, sx - r0)), int(min(OW, sx + r0))
    w = (mat * cov)[ya:yb, xa:xb]
    if w.max() < 0.3: continue
    j, i = np.unravel_index(np.argmax(ndi.gaussian_filter(w, 3)), w.shape); cx, cy = xa + i, ya + j
    for f in range(int(rng.integers(2, 4))):                # a little clump of fronds
        L = rng.uniform(14, 22) * env('FERN', 1) * px * S2 * 0.5; ang = -1.5708 + lean + rng.uniform(-0.7, 0.7); bend = rng.uniform(-0.5, 0.5)
        pts = []
        for t in np.linspace(0, 1, 14):
            a = ang + bend * t; pts.append((cx * S2 + np.cos(a) * L * t, cy * S2 + np.sin(a) * L * t, a))
        rd.line([(p[0], p[1]) for p in pts], fill=255, width=max(1, int(0.8 * S2 * env('FERN', 1))))
        for t, (qx, qy, a) in zip(np.linspace(0, 1, 14), pts):
            if t < 0.08: continue
            pl = L * 0.22 * (1 - t) ** 0.7 + 1.0
            for sgn in (-1, 1):
                b = a + sgn * 1.15
                fd.line([(qx, qy), (qx + np.cos(b) * pl, qy + np.sin(b) * pl)], fill=255, width=max(1, int(0.9 * S2 * env('FERN', 1))))
    placed += 1
fern = np.asarray(fern.filter(ImageFilter.GaussianBlur(0.5)).resize((OW, OH), Image.LANCZOS)).astype(np.float32) / 255
rib = np.asarray(rib.filter(ImageFilter.GaussianBlur(0.4)).resize((OW, OH), Image.LANCZOS)).astype(np.float32) / 255
fall = np.clip(fern + rib, 0, 1) * M * sm(dlet, 6 * px, 9 * px)
col = col * (1 - fall)[..., None] + (C_FERN * (1 - rib)[..., None] + C_RIB * rib[..., None]) * fall[..., None]
cov = np.maximum(cov, fall); hgt = np.clip(np.maximum(hgt, 0.6 * fall + 0.2), 0, 1) * (cov > 0.01)
print('ferns', placed)

# ---- the letters kept clean of the tufts' and ferns' strokes too (the habitat's own exclusion, again at the end)
keep = sm(dlet, float(env('LET', 8)) * px * 1.02, float(env('LET', 8)) * px * 1.6)
cov = cov * keep; hgt = hgt * keep; fall = fall * keep

# ---- the growth order: the deepest crevices first (0), the thin edges last (1)
order = 1 - np.clip(ndi.gaussian_filter(hab * (0.6 + 0.4 * cov), 4 * px) / max(float(np.percentile(hab[cov > 0.05], 95)), 1e-6), 0, 1)
order = np.clip(order + 0.12 * fine, 0, 1)

# ---- write
srgb = lambda c: np.clip(np.power(np.clip(c, 0, 1), 1 / 2.2) * 255, 0, 255).round().astype(np.uint8)
A = (np.clip(cov, 0, 1) * 255).round().astype(np.uint8)
Image.fromarray(np.dstack([srgb(col), A]), 'RGBA').save(f'{OUT}/{NAME}.webp', quality=int(env('Q', 82)), method=6, alpha_quality=85)
Hm = np.dstack([hgt * 255, order * 255 * (cov > 0.01) + 255 * (cov <= 0.01), fall * 255]).round().clip(0, 255).astype(np.uint8)
Image.fromarray(Hm, 'RGB').save(f'{OUT}/{NAME}-h.webp', quality=int(env('HQ', 80)), method=6)
for f in (f'{NAME}.webp', f'{NAME}-h.webp'): print(f, os.path.getsize(f'{OUT}/{f}'))
print('coverage: %.1f%% of the plaque (> 0.5: %.1f%%), on the text panel face %.2f%%, within %d px of a letter %.4f%%' % (
    100 * (cov[M] > 0.05).mean(), 100 * (cov[M] > 0.5).mean(), 100 * (cov[(face > 0.5) & M] > 0.05).mean(), int(env('LET', 8)),
    100 * (cov[dlet < env('LET', 8) * px] > 0.01).mean()))
st = np.asarray(Image.open(f'{OUT}/plaque.webp').convert('RGB')).astype(np.float32) / 255
over = st * (1 - cov[..., None]) + np.power(np.clip(col * 6, 0, 1), 1 / 2.2) * cov[..., None]
pv = np.concatenate([np.dstack([np.clip(hab, 0, 1)] * 3), np.dstack([cov] * 3), over], 1)
Image.fromarray((np.clip(pv, 0, 1) * 255).astype(np.uint8)).resize((pv.shape[1] // 3, pv.shape[0] // 3)).save('out/plaque/%s-check.png' % NAME.replace('plaque-', ''))
