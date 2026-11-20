# The story tile's bake (after story_compose.py): the hero's stone (stone.py: grain, pores, chips on the carved
# edges, worn tops, erosion, hairline cracks) over the carved height, dark marble veins, ambient occlusion, and the web
# maps, all seamless round the tile (every blur and noise wraps).
#   public/cta-wall/story-normal.avif  the surface (x right, y up, z out), W x H, AVIF 4:4:4
#   public/cta-wall/story-aux.avif     R height (0..1 over heightRange), G occlusion, B marble veins, W x H
#   public/cta-wall/story-tone.avif    R the stone's tone, G carving mask, B worn/fresh (broken faces), W/2 x H/2
#   public/cta-wall/story-*-s.*        the same at half size (phones and small windows)
#   public/cta-wall/story.json         sizes, the height range, the line the view runs along, the head slots
# Run: .venv/bin/python -I mural3d/story_bake.py
import os, sys, json, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.dirname(HERE); sys.path[:0] = [HERE, TOOLS]
import numpy as np
from scipy.ndimage import gaussian_filter, uniform_filter
from PIL import Image

env = lambda k, d: float(os.environ.get(k, d))
for k, v in (('STONE_SIZE', '0.3'), ('STONE_FINISH', '0.55'), ('STONE_STAINS', '0.6'), ('STONE_CHIPS', '0.3'), ('STONE_PORES', '0.25'), ('STONE_TOOL', '0.3'), ('STONE_EROSION', '0.35'), ('STONE_GRAIN', '0.6')):
    os.environ.setdefault(k, v)
import stone
F32 = np.float32
t0 = time.time(); log = lambda *a: print('[%6.1fs]' % (time.time() - t0), *a, flush=True)

# everything wraps: blurs and warps of stone.py made toroidal
def box_blur_wrap(a, r):
    r = int(round(r))
    if r < 1: return a.astype(F32)
    a = a.astype(F32)
    for _ in range(3): a = uniform_filter(a, 2 * r + 1, mode='wrap')
    return a
stone.box_blur = box_blur_wrap
def warp_wrap(self, a, amount, lam):
    dx = self.band(lam, 0.7) * amount * self.sp; dy = self.band(lam, 0.7) * amount * self.sp
    H_, W_ = a.shape
    x = (np.arange(W_, dtype=F32)[None, :] + dx) % W_; y = (np.arange(H_, dtype=F32)[:, None] + dy) % H_
    i = x.astype(np.int32); j = y.astype(np.int32); fx = x - i; fy = y - j; i %= W_; j %= H_; i1 = (i + 1) % W_; j1 = (j + 1) % H_
    return (a[j, i] * (1 - fx) + a[j, i1] * fx) * (1 - fy) + (a[j1, i] * (1 - fx) + a[j1, i1] * fx) * fy
stone.Stone.warp = warp_wrap

WORK = os.path.join(TOOLS, 'work', 'story'); OUT = os.environ.get('OUT', os.path.join(os.path.dirname(TOOLS), 'public', 'cta-wall'))
os.makedirs(OUT, exist_ok=True)
HT = np.load(os.path.join(WORK, 'story-height.npy')).astype(F32)       # texels over the wall
MK = np.load(os.path.join(WORK, 'story-mask.npy')).astype(F32)
LAY = json.load(open(os.path.join(WORK, 'layout.json')))
H, W = HT.shape
log('tile', W, 'x', H, 'relief max %.0f' % HT.max())
from story_fracture import fracture
KEEP = np.zeros((H, W), bool)                   # the head slots stay unbroken (the depth faces go there)
for hd in LAY.get('heads') or []:
    ys = np.arange(int(hd['cy'] - hd['h'] * 0.6), int(hd['cy'] + hd['h'] * 0.6)) % H
    xs = np.arange(int(hd['cx'] - hd['w'] * 0.6), int(hd['cx'] + hd['w'] * 0.6)) % W
    KEEP[np.ix_(ys, xs)] = True
HT, MK, BROKEN, FINFO = fracture(HT, MK, seed=int(env('FRACTURE_SEED', 3)), log=log, keep=KEEP)
del KEEP

# ---------------------------------------------------------------- the stone (frame units: a 2-unit frame of REF texels)
REF = env('STONE_REF', 6656)
# (the stone and the veins run at half size and are brought back up: the fine damage is already in the fracture
#  pass, and the half size keeps the bake's memory, and the Mac's swap, small)
from scipy.ndimage import zoom
half = lambda a: a.reshape(H // 2, 2, W // 2, 2).mean((1, 3)).astype(F32)
up = lambda a: zoom(a, 2, order=1, mode='grid-wrap')[:H, :W].astype(F32)
k = 2.0 / (REF / 2)                             # half-size texels -> frame units
S = stone.Stone(W // 2, H // 2, k)
MKh = half(MK); inside = np.clip(gaussian_filter(MKh, 1.0, mode='wrap') * 1.4, 0, 1)
st = S.make(half(HT) * k, inside=inside, finish=np.clip(0.62 + 0.3 * inside, 0, 1))
log('stone')
surf = up(st['height'] / k) * 2                 # back to full-size texels
Hf = HT + env('SURF', 0.4) * surf
tone, fresh = up(st['tone']), np.maximum(up(st['fresh']), BROKEN)
del st, S, surf, MKh, inside

# ---------------------------------------------------------------- marble veins: zero lines of smooth noise, warped
rng = np.random.default_rng(int(env('VEIN_SEED', 5)))
Hs, Ws = H, W; H, W = H // 2, W // 2           # (the veins at half size)
fy = np.fft.fftfreq(H).astype(F32)[:, None]; fx = np.fft.rfftfreq(W).astype(F32)[None, :]; fr = np.sqrt(fx * fx + fy * fy); fr[0, 0] = 1e-6
def noise(lam, width=0.5, angle=None, narrow=0.0):
    f0 = 1.0 / lam; filt = np.exp(-0.5 * (np.log2(fr / f0) / width) ** 2)
    if angle is not None:
        a = math.radians(angle); c = np.abs(fx * -math.sin(a) + fy * math.cos(a)) / fr; filt = filt * c ** narrow
    filt[0, 0] = 0
    out = np.fft.irfft2(np.fft.rfft2(rng.standard_normal((H, W), dtype=F32)) * filt, s=(H, W)).astype(F32)
    return out / (out.std() + 1e-12)
def fbm(lam, octs=4, gain=0.5):
    o = 0; a = 1; t = 0
    for _ in range(octs): o = o + a * noise(lam / 2 ** _); t += a * a; a *= gain
    return o / math.sqrt(t)
def warp(n, amt, lam):
    dx, dy = fbm(lam) * amt, fbm(lam) * amt
    x = (np.arange(W, dtype=F32)[None, :] + dx) % W; y = (np.arange(H, dtype=F32)[:, None] + dy) % H
    return n[y.astype(np.int32) % H, x.astype(np.int32) % W]
def dist(n):                                    # texels to the field's zero line: veins of even width
    gy = (np.roll(n, -1, 0) - np.roll(n, 1, 0)) * 0.5; gx = (np.roll(n, -1, 1) - np.roll(n, 1, 1)) * 0.5
    return np.abs(n) / (np.sqrt(gx * gx + gy * gy) + 1e-6)
db = dist(warp(noise(1200, 0.5, angle=28, narrow=6), 30, 450))           # the long main veins, crinkled
# (only a faint, soft tone now: a broad band along each vein, no bright lines)
veins = (0.6 * np.exp(-(db / 14) ** 2) + 0.4 * np.exp(-(db / 4) ** 2)) * np.clip(0.5 + 0.6 * noise(750), 0.12, 1)
veins += 0.35 * np.exp(-(dist(warp(noise(550, 0.5, angle=-40, narrow=5), 20, 250)) / 6) ** 2) * np.clip(0.1 + 0.5 * noise(400), 0, 1)
veins = up(np.clip(veins, 0, 1)) if False else np.clip(veins, 0, 1).astype(F32)
H, W = Hs, Ws
veins = zoom(veins, 2, order=1, mode='grid-wrap')[:H, :W].astype(F32)
del db
log('veins')

# ---------------------------------------------------------------- normals, occlusion
gy = (np.roll(Hf, -1, 0) - np.roll(Hf, 1, 0)) * 0.5; gx = (np.roll(Hf, -1, 1) - np.roll(Hf, 1, 1)) * 0.5
nz = np.ones_like(Hf); n = np.sqrt(gx * gx + gy * gy + 1)
NX, NY, NZ = -gx / n, gy / n, nz / n                                     # (y up: the array's rows run down)
del gx, gy, n, nz
# occlusion: the small scales everywhere (cracks, chips, the carving's own detail); the larger ones only inside the
# carvings (their hollows and undercuts), so no dirt or shadow pools along their outlines on the wall (the hero's rule)
ao = np.ones_like(HT); carv = np.clip(gaussian_filter(MK, 3.0, mode='wrap') * 1.3, 0, 1)
for r, w, inner in ((3, 0.7, False), (10, 0.9, False), (30, 1.0, True), (80, 0.8, True)):
    b = gaussian_filter(Hf, r, mode='wrap')
    a_ = np.clip(1 - w * np.clip(b - Hf, 0, None) / (r * 2.2), 0.12, 1)
    ao *= (1 - carv * (1 - a_)) if inner else a_
ao *= np.clip(1 - 0.25 * np.clip(gaussian_filter(Hf, 1.5, mode='wrap') - Hf, 0, None), 0.6, 1)   # the stone's pits
ao = ao.astype(F32)
log('occlusion')

# ---------------------------------------------------------------- pack
hmin, hmax = float(np.percentile(Hf, 0.01)), float(Hf.max())
hn = np.clip((Hf - hmin) / (hmax - hmin), 0, 1)
u8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8)
NQ, AQ = int(env('NORMAL_Q', 19)), int(env('AUX_Q', 20))
def save_set(sfx, step):
    sl = (slice(None, None, step), slice(None, None, step)) if step == 1 else None
    def down(a):
        if step == 1: return a
        return a.reshape(H // step, step, W // step, step).mean((1, 3))
    nx, ny, nz = down(NX), down(NY), down(NZ); l = np.sqrt(nx * nx + ny * ny + nz * nz)
    Image.fromarray(np.dstack([u8(nx / l * 0.5 + 0.5), u8(ny / l * 0.5 + 0.5), u8(nz / l * 0.5 + 0.5)]), 'RGB').save(
        os.path.join(OUT, f'story-normal{sfx}.avif'), 'AVIF', quality=NQ, speed=4, subsampling='4:4:4')
    Image.fromarray(np.dstack([u8(down(hn)), u8(down(ao)), u8(down(veins))]), 'RGB').save(
        os.path.join(OUT, f'story-aux{sfx}.avif'), 'AVIF', quality=AQ, speed=4, subsampling='4:4:4')
    t2 = down(gaussian_filter(np.clip((tone - 0.75) / 0.5, 0, 1), 3, mode='wrap')); s2 = 2   # (the tone is a soft mottle: blurred, it costs little)
    tn = t2.reshape(t2.shape[0] // s2, s2, t2.shape[1] // s2, s2).mean((1, 3))
    mk = down(MK); mk = mk.reshape(tn.shape[0], s2, tn.shape[1], s2).mean((1, 3))
    fr_ = down(gaussian_filter(fresh, 1.0, mode='wrap')); fr_ = fr_.reshape(tn.shape[0], s2, tn.shape[1], s2).mean((1, 3))
    Image.fromarray(np.dstack([u8(tn), u8(mk), u8(fr_)]), 'RGB').save(os.path.join(OUT, f'story-tone{sfx}.avif'), 'AVIF', quality=int(env('TONE_Q', 34)), speed=4, subsampling='4:4:4')
    log('saved set', sfx or 'full')
save_set('', 1)
save_set('-s', 2)
meta = {'tile': [W, H], 'heightMin': hmin, 'heightMax': hmax, 'vslope': LAY['vslope'], 'scenes': LAY.get('scenes'),
        'heads': LAY.get('heads'), 'relief': LAY.get('relief'), 'fracture': FINFO,
        'files': {'normal': 'story-normal.avif', 'aux': 'story-aux.avif', 'tone': 'story-tone.avif'},
        'small': {'normal': 'story-normal-s.avif', 'aux': 'story-aux-s.avif', 'tone': 'story-tone-s.avif'}}
json.dump(meta, open(os.path.join(OUT, 'story.json'), 'w'), indent=1)
tot = 0
for f in sorted(os.listdir(OUT)):
    if f.startswith('story'):
        sz = os.path.getsize(os.path.join(OUT, f)); tot += sz if '-s.' not in f else 0; print(f, sz)
log('full set total %.2f MB' % (tot / 1e6))
# a quick look: the lit wall (fixed light upper left), a quarter size
if env('PREVIEW', 1):
    L = np.array([-0.5, 0.55, 0.67]); L /= np.linalg.norm(L)
    sh = np.clip(NX * L[0] + NY * L[1] + NZ * L[2], 0, 1)
    lum = (0.08 + 0.6 * sh ** 1.3) * ao * (0.85 + 0.3 * (tone - 1)) + 0.25 * veins * (0.4 + 0.6 * sh)
    lum = lum[::4, ::4] * 0.55
    Image.fromarray(u8(np.clip(lum, 0, 1) ** (1 / 2.2))).save(os.path.join(WORK, 'story-lit.png'))
log('done')
