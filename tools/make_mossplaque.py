# The About plaque with moss as real relief (fahmi, Nov 26: "like the button on the home page"), for the Blender bake
# (make_hero_moss.py via bake_mossplaque.sh, set 'mossplaque'). The moss is the Let's Talk button's own generator
# (moss_lib.py), grown on the desktop plaque's own height field (work/col_plaque_height.npy, the panel's columns, at half
# the bake's resolution): out of seed pockets as cushions, in the cornice hollows and scroll eyes, at the feet of the
# ornaments, on the rails' ledge tops, in the corners, cracks and along the broken bottom edge; in colonies, not as an
# outline; never near the letters, and on the text panel's face only a creep at its inner edge.
# Writes:
#   work/col_mossplaque_*.npy + .json      the plaque's own column inputs (copies), the bake's set
#   work/mossplaque_moss.npz               the panel's columns at the bake's size: h (moss height, moss units), k and c (the
#                                          albedo over the stone: a = stone * k + c, linear), cover
#   out/mossplaque/mossplaque-T.npy, -cover.npy, -height.npy   (packed 2048 grid: the growth time, cover, height, for
#                                          the hover later) + mossplaque-check.png
# Run: .venv/bin/python -I make_mossplaque.py [COVER=0.16 U_CSS=1.75 SEED=5]
import json, os, shutil, sys, time
import numpy as np
import scipy.ndimage as ndi
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.path.insert(0, HERE)   # (python -I: this folder's moss_lib)
from moss_lib import Moss, smooth, F32
env = lambda k, d: float(os.environ.get(k, d))
t0 = time.time()
N = 'mossplaque'
wj = json.load(open('work/col_plaque.json')); x0, PW, PH = wj['x0'], wj['w'], wj['h']   # the panel's columns in the frame
OUTD = f'out/{N}'; os.makedirs(OUTD, exist_ok=True)

# the bake's set: the plaque's own inputs, copied under its name (the height field is the same; the moss is added in
# the bake, make_hero_moss.py)
for f in os.listdir('work'):
    if f.startswith('col_plaque_') and f.endswith('.npy'): shutil.copyfile(f'work/{f}', f'work/col_{N}_' + f[len('col_plaque_'):])
shutil.copyfile('work/col_plaque.json', f'work/col_{N}.json')

# the grid: the panel's columns at half the bake's resolution
G = 2
Hf = np.load('work/col_plaque_height.npy')[:, x0:x0 + PW].astype(F32)
Mf = np.load('work/col_plaque_mask.npy')[:, x0:x0 + PW].astype(F32)
H, W = PH // G, PW // G
rsz = lambda a, w, h, m=Image.BILINEAR: np.asarray(Image.fromarray(np.asarray(a, F32), 'F').resize((w, h), m))
h = rsz(Hf, W, H); M = rsz(Mf, W, H) > 0.5
hn = (h - h[M].min()) / max(float(h[M].max() - h[M].min()), 1e-9); h = np.where(M, hn, 0).astype(F32)
# 1 moss unit = U_CSS css px on screen at 1440 (the plaque's 3706 bake px are about 636 css px there)
cssPx = (PW / G) / 636.0
R = env('U_CSS', 1.75) * cssPx; U = R
m = Moss(H, W, R, seed=int(env('SEED', 5)))
k = W / 1000.0                                             # the habitat snippet's radii were px on a 1000 px test grid
print('grid %dx%d, R %.2f px per u (1 u = %.2f css px)' % (W, H, R, env('U_CSS', 1.75)))

# the letters (u to the nearest) and the text panel's face (its box, found from the ink: packed px 141-1900, 491-1567)
pj = json.load(open('../public/about/plaque.json')); OW, OH = pj['width'], pj['height']
INK = rsz(np.asarray(Image.open('../public/about/plaque-ink.webp').convert('L'), F32) / 255, W, H)
lab_dist = (ndi.distance_transform_edt(INK < 0.08) / U).astype(F32)
sx, sy = W / OW, H / OH
P0 = (141 * sx, 491 * sy); P1 = (1900 * sx, 1567 * sy)
yy, xx = np.mgrid[0:H, 0:W].astype(F32)
panel = ((xx > P0[0]) & (xx < P1[0]) & (yy > P0[1]) & (yy < P1[1])).astype(F32)
pin = ndi.distance_transform_edt(panel > 0.5).astype(F32)
# the cracks the bake carves (its own crack map, saved by the plaque's bake)
CRf = -np.load('out/panel/plaque-b/cracks.npy')[:, x0:x0 + PW].astype(F32)
CR = rsz(CRf, W, H); CR = np.clip(CR / max(float(np.percentile(CR[CR > 0], 99)) if (CR > 0).any() else 1, 1e-9), 0, 1)

# ---- the habitat (the tested snippet, its radii scaled to this grid)
g = lambda a, r: ndi.gaussian_filter(a, r * k)
pocket = np.clip(g(h, 6) - h, 0, None) + 0.5 * np.clip(g(h, 12) - h, 0, None)
thin = np.clip(g(h, 1.5) - h, 0, None)
foot = np.clip(ndi.maximum_filter(h, int(round(11 * k))) - h, 0, None) * (np.gradient(g(h, 3), axis=0) < 0)
up = np.clip(np.gradient(g(h, 2), axis=0) * 40 * k, 0, 1)
broad = np.clip(g(h, 40) - h, 0, None)
damp = yy / H
clump = smooth(-0.3, 0.6, m.fbm(env('CLUMP', 45), 3))                 # (tune 2: bigger colonies, 28 -> 45)
hab = (3.0 * pocket + 0.6 * foot + 0.25 * up + 0.4 * thin - 1.2 * broad + env('W_CRACK', 0.04) * CR) * (0.35 + 0.65 * clump) * (1 - 0.5 * env('DAMP_H', 0.3) + env('DAMP_H', 0.3) * damp)   # (tune 2: the damp bottom's weight, 0.6 -> about 0.3)
hab = hab * (1 - smooth(5 * k, 12 * k, pin) * panel)
hab = np.where(M, hab, 0)
inside = ndi.distance_transform_edt(M)
# the ferns' feet (bottom corners, the cornice's ends): seeds there too
ys_o, xs_o = np.nonzero(M); ox0, ox1, oy0, oy1 = xs_o.min(), xs_o.max(), ys_o.min(), ys_o.max(); ow, oh = ox1 - ox0, oy1 - oy0
FERNS = [(0.055, 0.955, -1.25, 36, 0.5), (0.945, 0.955, -1.9, 33, -0.5), (0.03, 0.62, -0.9, 28, 0.35), (0.97, 0.66, -2.25, 30, -0.35),
         (0.10, 0.12, -1.0, 27, 0.45), (0.90, 0.12, -2.15, 27, -0.45)]   # (tune 2: 1.5x longer)
fseed = np.zeros((H, W), bool)
fern_spots = []
for (fx, fy, ang, L, curl) in FERNS:
    cx, cy = ox0 + fx * ow, oy0 + fy * oh
    # the nearest point inside the object, a little in from its edge
    r0 = int(40 * k); ya, yb, xa, xb = int(max(0, cy - r0)), int(min(H, cy + r0)), int(max(0, cx - r0)), int(min(W, cx + r0))
    w_ = (inside[ya:yb, xa:xb] > 10 * k) * (lab_dist[ya:yb, xa:xb] > 8) * (1 - panel[ya:yb, xa:xb])
    if not w_.any(): continue
    d = (np.mgrid[ya:yb, xa:xb][0] - cy) ** 2 + (np.mgrid[ya:yb, xa:xb][1] - cx) ** 2 + 1e9 * (w_ == 0)
    j, i = np.unravel_index(np.argmin(d), d.shape); bx, by = xa + i, ya + j
    fseed[max(0, by - 6):by + 6, max(0, bx - 6):bx + 6] = True
    fern_spots.append((bx / U, by / U, ang, L, curl, 3.2 * 1.4))   # (tune 2: leaflets 1.4x)
# ---- (tune 3) seeds: few separate colonies, in round hollows rather than along straight grooves
# bowls: the blurred height curves up in both directions (both Hessian eigenvalues > 0; a straight groove has one ~0),
# at two sizes, the larger weighted more; plus the feet of the ornaments; the pockets only a weak extra
def bowl_at(sig):
    b = g(h, sig); gy_, gx_ = np.gradient(b); hyy, hyx = np.gradient(gy_); hxy, hxx = np.gradient(gx_)
    tr, det = hxx + hyy, hxx * hyy - 0.25 * (hxy + hyx) ** 2
    lmin = tr / 2 - np.sqrt(np.clip(tr * tr / 4 - det, 0, None))
    return np.clip(lmin, 0, None) * (sig * k) ** 2               # (scale-normalised)
nz = lambda a: a / max(float(np.percentile(a[M & (a > 0)], 97)) if (M & (a > 0)).any() else 1, 1e-12)
dfo = ndi.distance_transform_edt(M)                        # px in from the outline
inner = smooth(14 * k, 28 * k, dfo)                         # (the slab's own drop at its outline is no hollow: off there)
bowl = (0.45 * nz(bowl_at(6) * inner) + 1.0 * nz(bowl_at(12) * inner)) * inner
# the bottom edge: mounds at the corners and where the broken edge dips in, almost bare stretches between
notch = np.clip(ndi.uniform_filter(dfo, int(30 * k)) - dfo, 0, None) * (dfo < 30 * k)   # (the edge's inward breaks)
bot = smooth(0.80, 0.97, (yy - oy0) / max(oh, 1)) * smooth(18 * k, 3 * k, dfo)
corner = np.exp(-((xx - ox0) / (0.08 * ow)) ** 2) + np.exp(-((xx - ox1) / (0.08 * ow)) ** 2)
botscore = bot * (0.25 * smooth(-0.2, 0.9, m.fbm(60, 2)) + 0.6 * corner + 0.5 * nz(notch))
pbd = np.minimum.reduce([np.abs(xx - P0[0]), np.abs(xx - P1[0]), np.abs(yy - P0[1]), np.abs(yy - P1[1])])   # px to the panel's border lines
onrim = smooth(16 * k, 4 * k, pbd) * ((xx > P0[0] - 20 * k) & (xx < P1[0] + 20 * k) & (yy > P0[1] - 20 * k) & (yy < P1[1] + 20 * k))
pcorner = sum(np.exp(-((xx - cx_) ** 2 + (yy - cy_) ** 2) / (2 * (45 * k) ** 2)) for cx_ in (P0[0], P1[0]) for cy_ in (P0[1], P1[1]))
foot = foot * (1 - onrim * (1 - np.clip(pcorner, 0, 1)))   # (the panel's long rim: no row of seeds; its inside corners keep theirs)
score = (bowl + (0.6 * nz(foot * inner) + 0.3 * nz(pocket * inner) + 0.5 * nz(CR)) * inner) * (1 - 0.5 * env('DAMP_S', 0.5) + env('DAMP_S', 0.5) * damp) + env('BOT_W', 1.0) * botscore
score = score * M * (1 - smooth(5 * k, 12 * k, pin) * panel) * smooth(5.0, 8.0, lab_dist)
spacing = int(env('SPACING', 40) * U)                      # (u between colonies' seeds: one or two per groove, never a row)
peak = (score == ndi.maximum_filter(score, size=spacing)) & (score > np.percentile(score[M], env('SEED_P', 80)))
seed = peak | fseed
lab, nseed = ndi.label(ndi.binary_dilation(seed, iterations=2))
dist, (iy, ix) = ndi.distance_transform_edt(lab == 0, return_indices=True)
rs_ = np.random.default_rng(int(env('SEED', 5)) + 17).uniform(0.6, 1.6, nseed + 1).astype(F32)
rseed = rs_[lab[iy, ix]]                                   # each colony its own size
dist = dist / U
# (the damp bias only low down, smooth(0.55, 1, damp): no long strips up the sides)
# ragged edges: the lib's holes and a second, lower-frequency patch mask
rag = env('HOLES', 0.12) * smooth(0.3, 1.1, m.band(2.4, 0.6, seed=35))   # (tune 4: the holes 0.35 -> 0.12)
rag = rag + 0.45 * smooth(0.1, 0.9, m.band(9, 0.6, seed=77))
T = dist / (env('SPREAD', 22.0) * rseed) - env('DAMP_T', 0.10) * smooth(0.55, 1.0, damp) + 0.14 * m.fbm(18, 3) + 0.05 * m.band(4, 0.6) \
    - 0.3 * smooth(0.05, 0.3, hab) + rag
print('seeds: %d colonies (spacing %d px), bowl/foot/pocket' % (nseed, spacing))
if os.environ.get('DEBUG'):
    dbg = np.concatenate([np.clip(bowl / 1.5, 0, 1), np.clip(score / max(float(np.percentile(score[M], 99)), 1e-9), 0, 1)], 1)
    dbg = np.dstack([dbg] * 3); sy_, sx_ = np.nonzero(peak)
    for y_, x_ in zip(sy_, sx_): dbg[max(0, y_ - 6):y_ + 6, W + max(0, x_ - 6):W + x_ + 6] = (1, 0, 0)
    Image.fromarray((dbg * 255).astype(np.uint8)).resize((dbg.shape[1] // 2, dbg.shape[0] // 2)).save(f'{OUTD}/{N}-seeds.png')
T = T + 4.0 * smooth(5.0, 2.2, lab_dist) + 9.0 * smooth(5 * k, 12 * k, pin) * panel
T = np.where(M & (inside > 1.5), T, 9.0)
sel = (T < 3); v = np.sort(T[sel]); q = np.searchsorted(v, T) / len(v)
T = np.where(T > 3, 9.0, q / env('COVER', 0.16)).astype(F32)
# (tune 4) a colony is closed inside: stone shows only at its ragged outer edge, never as pin-holes in it
grown = T < 1.0
closed = ndi.binary_closing(grown, structure=np.ones((3, 3), bool), iterations=max(1, int(round(1.5 * U / 2))))
closed = ndi.binary_fill_holes(closed) & M & (lab_dist > 3.5)
T = np.where(closed & ~grown, np.minimum(T, 0.96), T).astype(F32)
grown = T < 1.0
print('habitat %.1f s' % (time.time() - t0))

mo = m.build(T, 1.0, lab_dist=lab_dist, fern_spots=fern_spots, fern_rgb=(0.080, 0.230, 0.040), rib_rgb=(0.140, 0.280, 0.050),   # (tune 2: greener ferns)
             fern_kw=dict(rib_w=0.48, leaf_w=0.42))   # (tune 4: the rachis 1.5x, the leaflets fuller)
print('moss %.1f s, ferns %d' % (time.time() - t0, len(fern_spots)))
# the albedo over any stone, as a = stone * kk + cc (Moss.over is linear in the stone)
z = np.zeros((H, W, 3), F32); one = np.ones((H, W, 3), F32)
cc = Moss.over(z, mo); kk = (Moss.over(one, mo) - cc)[..., 0]
hgt, cov = mo['height'], mo['cover']
# (tune 4) each colony a dome: rising toward its middle (u in from its edge), so it catches the light on top
din = ndi.distance_transform_edt(grown) / U
hgt = hgt + env('DOME', 0.6) * np.sqrt(np.clip(din / env('DOME_U', 5.0), 0, 1)) * (cov > 0.05)
# (tune 4) a thin rim of dark soil just outside each colony (0.6-1 u), so it sits in the stone, not on it
ring = (ndi.distance_transform_edt(~grown) / U)
soilr = (smooth(1.0, 0.6, ring) * (ring > 0) * M * (lab_dist > 3.5) * (1 - cov)).astype(F32)
soil_rgb = np.array([0.070, 0.038, 0.018], F32) * 1.1
cc = cc * (1 - soilr[..., None]) + soil_rgb * soilr[..., None]; kk = kk * (1 - soilr)   # (the soil rim over the stone)
hgt = hgt + 0.05 * soilr
hgt = np.where((yy - oy0) / max(oh, 1) > 0.85, np.minimum(hgt, env('BOT_CAP', 1.5)), hgt)   # (tune 3: the bottom band's mounds capped)
up = lambda a: rsz(a, PW, PH).astype(np.float16)            # (to the bake's size: Blender's python has no resampler)
nometal = np.maximum.reduce([mo['mcov'], mo['fern'], mo['soil'] * 0.92, soilr])   # (what is not the plaque's metal: moss, ferns, soil)
np.savez(f'work/{N}_moss.npz', h=up(hgt), k=up(kk), c=np.dstack([up(cc[..., i]) for i in range(3)]), cover=up(cov), nometal=up(nometal), G=G)
# for the hover (later): the growth time, cover and height on the packed maps' grid
# (the hover) each fern pixel's place along its frond (0 at its foot, 1 at its tip) and the moss's time at its foot
fernm = mo['fern']; ftime = np.full((H, W), 9.0, F32)
if fern_spots:
    bxy = np.array([(b_[0] * U, b_[1] * U) for b_ in fern_spots], F32); Ls = np.array([b_[3] * U for b_ in fern_spots], F32)
    fy_, fx_ = np.nonzero(fernm > 0.02)
    d2 = (fx_[:, None] - bxy[None, :, 0]) ** 2 + (fy_[:, None] - bxy[None, :, 1]) ** 2; nb = np.argmin(d2, 1)
    tf = np.clip(np.sqrt(d2[np.arange(len(nb)), nb]) / Ls[nb], 0, 1)
    tb = np.array([T[int(min(H - 1, max(0, b_[1]))), int(min(W - 1, max(0, b_[0])))] for b_ in bxy], F32)
    ftime[fy_, fx_] = np.minimum(np.minimum(tb[nb], 1.0) + 0.25 + 0.45 * tf, 1.28)
for nm, a in (('T', np.where(T > 3, 9.0, T)), ('cover', cov), ('height', hgt), ('fern', fernm), ('ftime', ftime), ('nometal', nometal)):
    np.save(f'{OUTD}/{N}-{nm}.npy', rsz(a, OW, OH).astype(F32))
on = M & (panel < 0.5) | M
print('coverage: %.1f%% of the plaque (cover > 0.5), %.1f%% > 0.1; within 8 ref px of a letter: %.4f%%; on the panel face (> 12 px in): %.3f%%' % (
    100 * (cov[M] > 0.5).mean(), 100 * (cov[M] > 0.1).mean(), 100 * (cov[lab_dist < 8 * (W / 1024) / U] > 0.05).mean(),
    100 * (cov[(pin > 12 * k)] > 0.05).mean()))
th = (yy - oy0) / max(oh, 1); thirds = [100 * (cov[M & (th >= a) & (th < b)] > 0.5).mean() for a, b in ((0, 1 / 3), (1 / 3, 2 / 3), (2 / 3, 1.01))]
print('thirds (top / middle / bottom): %.1f%% / %.1f%% / %.1f%%, bottom:top %.2f' % (*thirds, thirds[2] / max(thirds[0], 1e-6)))
print('moss height: p50 %.2f p90 %.2f max %.2f (moss units, where covered)' % tuple(np.percentile(hgt[cov > 0.5], [50, 90, 100])))
# a look: the habitat | T (grown < 1) | the moss albedo over a grey stone, lit from the top left by its height
st = np.full((H, W, 3), 0.02, F32) * M[..., None]
alb = st * kk[..., None] + cc
gy, gx = np.gradient(ndi.gaussian_filter(h * 40 + hgt * env('LOOK_K', 1.2), 1.0))
nz = 1 / np.sqrt(gx * gx + gy * gy + 1); ndl = np.clip((gx * 0.55 - gy * 0.6 + 0.8) * nz, 0, 1)
lit = np.clip(np.power(alb * (0.5 + 2.5 * ndl[..., None]) * 6, 1 / 2.2), 0, 1)
pv = np.concatenate([np.dstack([np.clip(hab / max(float(np.percentile(hab[hab > 0], 99)), 1e-9), 0, 1)] * 3), np.dstack([(T < 1).astype(F32)] * 3), lit], 1)
Image.fromarray((pv * 255).astype(np.uint8)).resize((pv.shape[1] // 2, pv.shape[0] // 2), Image.LANCZOS).save(f'{OUTD}/{N}-check.png')
print('done %.1f s' % (time.time() - t0))
