# The contact column's bake, round 2 (story_bake.py reading work/story2/: the wall of story_helix2.py and the figures
# of story_compose2.py), in TWO sets that share every random field, so the shader can blend them per pixel:
#   raised  the wall with the figures standing out of it (the carving the cursor brings up)
#   buried  the wall alone: the same fluted shaft, bands, cracks and stone, no figures (the column at rest)
# The wall is broken once (story_fracture.fracture on the wall only: plates and cracks never cut the figures); under
# the figures the wall is softened (a 6-texel blur where the figure mask is) and its broken faces dropped, so a figure
# stands on clean stone. The stone pass (stone.py) runs on both sets with the same seeds: its random fields are made
# from the RNG alone, and the one place where the height steered the RNG (Stone.specks with a weight: the points kept,
# then the radii drawn for as many as were kept) is patched to draw every candidate's radius and strength first, so
# both sets consume the RNG identically and the stone far from the figures is the same texel for texel (verified).
#   public/cta-wall2/story-normal.avif, -aux, -tone (raised); story-normal-b.avif, -aux-b, -tone-b (buried);
#   the -s half sets of all six; story-micro.webp; story-open.webp; story.json (one height range for both sets,
#   "buried" / "buriedSmall" naming the buried maps). Previews: tmp/cta3d-2911/bake-raised-scene0.png, -buried-.
# Run: .venv/bin/python -I mural3d/story_bake2.py
import os, sys, json, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.dirname(HERE); sys.path[:0] = [HERE, TOOLS]
import numpy as np
from scipy.ndimage import gaussian_filter, uniform_filter, maximum_filter
from PIL import Image

env = lambda k, d: float(os.environ.get(k, d))
for k, v in (('STONE_SIZE', '0.27'), ('STONE_TOOL', '0.0'), ('STONE_GRIME', '0.32')):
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
def specks_fixed(self, count, r0, r1, weight=None, profile=1.5):
    """Stone.specks with an RNG use that does not depend on the weight (see the header)."""
    n = int(count * (self.W / 4096) * (self.H / 2048) * 4096 * 2048 / 1e6)
    x = self.rng.uniform(0, self.W, n * 2); y = self.rng.uniform(0, self.H, n * 2)
    if weight is not None:
        ok = self.rng.random(n * 2) < weight[y.astype(int).clip(0, self.H - 1), x.astype(int).clip(0, self.W - 1)]
    else:
        ok = np.arange(n * 2) < n
    rad = np.exp(self.rng.uniform(math.log(r0), math.log(r1), n * 2)) * self.sp
    strength = self.rng.uniform(0.5, 1.0, n * 2).astype(F32)
    x, y, rad, strength = x[ok], y[ok], rad[ok], strength[ok]
    out = np.zeros((self.H, self.W), F32)
    edges = [0.0, 1.2, 2.2, 3.5, 6.0, 1e9]
    for a, b in zip(edges[:-1], edges[1:]):
        sel = (rad >= a) & (rad < b)
        if not sel.any(): continue
        R = max(float(np.median(rad[sel])), 0.6)
        imp = np.zeros((self.H, self.W), F32)
        np.add.at(imp, (y[sel].astype(int) % self.H, x[sel].astype(int) % self.W), strength[sel])
        k = int(math.ceil(R + 1))
        yy, xx = np.mgrid[-k:k + 1, -k:k + 1].astype(F32)
        ker = np.clip(1 - (xx * xx + yy * yy) / (R * R), 0, 1) ** profile
        K = np.zeros((self.H, self.W), F32)
        K[yy.astype(int) % self.H, xx.astype(int) % self.W] = ker
        out += np.fft.irfft2(np.fft.rfft2(imp) * np.fft.rfft2(K), s=(self.H, self.W)).astype(F32)
    return np.clip(out, 0, 1)
stone.Stone.specks = specks_fixed

WORK = os.path.join(TOOLS, 'work', 'story2'); OUT = os.environ.get('OUT', os.path.join(os.path.dirname(TOOLS), 'public', 'cta-wall2'))
PREV = os.path.join(os.path.dirname(TOOLS), 'tmp', 'cta3d-2911')
os.makedirs(OUT, exist_ok=True); os.makedirs(PREV, exist_ok=True)
HTw = np.load(os.path.join(WORK, 'wall-height.npy')).astype(F32)
MKw = np.load(os.path.join(WORK, 'wall-mask.npy')).astype(F32)
FIG = np.load(os.path.join(WORK, 'fig-height.npy')).astype(F32)
FIGM = np.clip(np.load(os.path.join(WORK, 'fig-mask.npy')).astype(F32), 0, 1)
LAY = json.load(open(os.path.join(WORK, 'layout.json')))
H, W = HTw.shape
log('tile', W, 'x', H, 'wall max %.0f, figures max %.0f' % (HTw.max(), FIG.max()))
from story_fracture import fracture
HTw, MKw, BROKEN, FINFO = fracture(HTw, MKw, seed=int(env('FRACTURE_SEED', 3)), log=log)
OPENMAP = FINFO.pop('open')

# the two sets' inputs
SETS = {
    'buried': (HTw, MKw, BROKEN),
    'raised': (HTw * (1 - FIGM) + gaussian_filter(HTw, 6, mode='wrap') * FIGM + FIG, np.maximum(MKw, FIGM), BROKEN * (1 - FIGM)),
}
del FIG

# shared random fields made once: the fine white hairlines' noise (veins)
REF = env('STONE_REF', 6656)
k = 2.0 / REF
rng = np.random.default_rng(int(env('VEIN_SEED', 5)))
fy = np.fft.fftfreq(H).astype(F32)[:, None]; fx = np.fft.rfftfreq(W).astype(F32)[None, :]; fr = np.sqrt(fx * fx + fy * fy); fr[0, 0] = 1e-6
def noise(lam, width=0.5):
    f0 = 1.0 / lam; filt = np.exp(-0.5 * (np.log2(fr / f0) / width) ** 2); filt[0, 0] = 0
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
def dist(n):
    gy = (np.roll(n, -1, 0) - np.roll(n, 1, 0)) * 0.5; gx = (np.roll(n, -1, 1) - np.roll(n, 1, 1)) * 0.5
    return np.abs(n) / (np.sqrt(gx * gx + gy * gy) + 1e-6)
HAIR = (np.exp(-(dist(warp(noise(260, 0.6), 30, 160)) / 0.7) ** 2) + 0.7 * np.exp(-(dist(warp(noise(120, 0.6), 14, 80)) / 0.55) ** 2)) * np.clip(0.4 + 0.6 * noise(300), 0, 1)
HAIR = HAIR.astype(F32)
log('hairline noise')

def bake(HT, MK, BRK, name):
    """The stone pass of story_bake.py on one set: returns the surface, height, occlusion, veins, tone, fresh."""
    inside = np.clip(gaussian_filter(MK, 2.0, mode='wrap') * 1.4, 0, 1)
    OV = 256; hb = H // 2
    rows = [np.arange(-OV, hb + OV) % H, np.arange(hb - OV, H + OV) % H]
    st = {key: np.zeros((H, W), F32) for key in ('height', 'damage', 'surface', 'tone', 'fresh')}
    wsum = np.zeros((H, 1), F32)
    for bi, rr in enumerate(rows):
        S = stone.Stone(W, len(rr), k)                 # (a new Stone per band: the same seed, the same RNG stream)
        part = S.make(HT[rr] * k, breaks=BRK[rr], inside=inside[rr], finish=0.8 * inside[rr] + 0.62 * (1 - inside[rr]))
        del S
        t_ = np.arange(len(rr), dtype=F32)
        wv = np.clip(np.minimum(t_, len(rr) - 1 - t_) / (2 * OV), 0, 1)[:, None]; wv = wv * wv * (3 - 2 * wv)
        for key in st: st[key][rr] += part[key] * wv
        wsum[rr] += wv
        del part
        log(name, 'stone band', bi + 1)
    for key in st: st[key] /= np.maximum(wsum, 1e-6)
    carv = np.clip(gaussian_filter(MK, 1.5, mode='wrap') * 1.25, 0, 1)
    Hf = HT + (env('SURF', 0.4) * (1 - inside) + inside) * st['height'] / k
    MHF = HT + st['damage'] / k
    SHP = MHF + env('METAL_GRAIN', 0.25) * st['surface'] / k
    tone, fresh = st['tone'], np.maximum(st['fresh'], BRK)
    CRACKS = gaussian_filter(BRK, 1.0, mode='wrap')
    del st, inside
    sp = REF / 4096 * float(os.environ['STONE_SIZE'])
    cav = (gaussian_filter(MHF, 6 * sp, mode='wrap') - MHF) * 0.6 + (gaussian_filter(MHF, 30 * sp, mode='wrap') - MHF) * 0.4
    FOLD = np.clip(1 - cav / (7.2 * sp), 0.2, 1).astype(F32)
    del cav, MHF
    Hn = Hf * (1 - carv) + SHP * carv
    del SHP
    nearc = np.clip(gaussian_filter(CRACKS, 22, mode='wrap') * 9, 0, 1)
    veins = np.clip(HAIR * nearc, 0, 1).astype(F32)
    del nearc, CRACKS
    gy = (np.roll(Hn, -1, 0) - np.roll(Hn, 1, 0)) * 0.5; gx = (np.roll(Hn, -1, 1) - np.roll(Hn, 1, 1)) * 0.5
    del Hn
    n = np.sqrt(gx * gx + gy * gy + 1)
    NX, NY, NZ = (-gx / n).astype(F32), (gy / n).astype(F32), (1 / n).astype(F32)
    del gx, gy, n
    ao = np.ones_like(HT)
    for r, w, inner in ((3, 0.7, False), (10, 0.9, False), (30, 1.0, True), (80, 0.8, True)):
        b = gaussian_filter(Hf, r, mode='wrap')
        a_ = np.clip(1 - w * np.clip(b - Hf, 0, None) / (r * 2.2), 0.12, 1)
        ao *= (1 - carv * (1 - a_)) if inner else a_
    ao *= np.clip(1 - 0.25 * np.clip(gaussian_filter(Hf, 1.5, mode='wrap') - Hf, 0, None), 0.6, 1)
    ao = (ao * (1 - carv) + np.minimum(ao, FOLD) * carv).astype(F32)
    log(name, 'surface, occlusion')
    return dict(NX=NX, NY=NY, NZ=NZ, Hf=Hf.astype(F32), ao=ao, veins=veins, tone=tone.astype(F32), fresh=fresh.astype(F32), MK=MK)

R = {}
for name in ('buried', 'raised'):
    R[name] = bake(*SETS[name], name)
del SETS, HTw, MKw, BROKEN

# ---------------------------------------------------------------- the check: the stone far from the figures is the same
far = ~maximum_filter(FIGM > 0.02, size=61, mode='wrap')
enc = lambda d: np.stack([d['NX'], d['NY'], d['NZ']]) * 0.5 + 0.5
dN = np.abs(enc(R['buried']) - enc(R['raised']))[:, far]
dH = np.abs(R['buried']['Hf'] - R['raised']['Hf'])[far]
VER = {'farShare': float(far.mean()), 'normalMeanAbs': float(dN.mean()), 'normalMeanAbs255': float(dN.mean() * 255),
       'normalMaxAbs255': float(dN.max() * 255), 'heightMeanAbs': float(dH.mean())}
log('verify (texels > 30 px from any figure, %.0f%% of the tile): mean |n_b - n_r| = %.6f (%.4f / 255), max %.2f / 255, mean |h_b - h_r| %.5f' % (
    100 * VER['farShare'], VER['normalMeanAbs'], VER['normalMeanAbs255'], VER['normalMaxAbs255'], VER['heightMeanAbs']))
del dN, dH, far

# ---------------------------------------------------------------- pack (one height range over both sets)
hmin = float(min(np.percentile(R[s]['Hf'], 0.01) for s in R)); hmax = float(max(R[s]['Hf'].max() for s in R))
u8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8)
NQ, AQ = int(env('NORMAL_Q', 19)), int(env('AUX_Q', 20))
def save_set(d, sfx, step):
    def down(a):
        if step == 1: return a
        return a.reshape(H // step, step, W // step, step).mean((1, 3))
    nx, ny, nz = down(d['NX']), down(d['NY']), down(d['NZ']); l = np.sqrt(nx * nx + ny * ny + nz * nz)
    Image.fromarray(np.dstack([u8(nx / l * 0.5 + 0.5), u8(ny / l * 0.5 + 0.5), u8(nz / l * 0.5 + 0.5)]), 'RGB').save(
        os.path.join(OUT, f'story-normal{sfx}.avif'), 'AVIF', quality=NQ, speed=4, subsampling='4:4:4')
    hn = np.clip((d['Hf'] - hmin) / (hmax - hmin), 0, 1)
    Image.fromarray(np.dstack([u8(down(hn)), u8(down(d['ao'])), u8(down(d['veins']))]), 'RGB').save(
        os.path.join(OUT, f'story-aux{sfx}.avif'), 'AVIF', quality=AQ, speed=4, subsampling='4:4:4')
    t2 = down(gaussian_filter(np.clip((d['tone'] - 0.75) / 0.5, 0, 1), 3, mode='wrap')); s2 = 2
    tn = t2.reshape(t2.shape[0] // s2, s2, t2.shape[1] // s2, s2).mean((1, 3))
    mk = down(d['MK']); mk = mk.reshape(tn.shape[0], s2, tn.shape[1], s2).mean((1, 3))
    fr_ = down(gaussian_filter(d['fresh'], 1.0, mode='wrap')); fr_ = fr_.reshape(tn.shape[0], s2, tn.shape[1], s2).mean((1, 3))
    Image.fromarray(np.dstack([u8(tn), u8(mk), u8(fr_)]), 'RGB').save(os.path.join(OUT, f'story-tone{sfx}.avif'), 'AVIF', quality=int(env('TONE_Q', 34)), speed=4, subsampling='4:4:4')
    log('saved set', sfx or 'full')
for step, s0 in ((1, ''), (2, '-s')):
    save_set(R['raised'], s0, step); save_set(R['buried'], '-b' + s0, step)
Image.fromarray(np.round(OPENMAP * 255).clip(0, 255).astype(np.uint8), 'RGB').save(os.path.join(OUT, 'story-open.webp'), lossless=True, quality=100, method=6, exact=True)
del OPENMAP
stone.LOOK['size'] = 1.0
SM = stone.Stone(1024, 1024, 2.0 / 4096)
sm = SM.make(np.zeros((1024, 1024), F32), inside=np.ones((1024, 1024), F32), finish=0.8)['surface'] * env('METAL_GRAIN', 0.25) * env('MICRO_GAIN', 6.0)
gy_ = (np.roll(sm, -1, 0) - np.roll(sm, 1, 0)) * 0.5 / (2.0 / 4096); gx_ = (np.roll(sm, -1, 1) - np.roll(sm, 1, 1)) * 0.5 / (2.0 / 4096)
nl = np.sqrt(gx_ * gx_ + gy_ * gy_ + 1)
Image.fromarray(np.dstack([u8(-gx_ / nl * 0.5 + 0.5), u8(gy_ / nl * 0.5 + 0.5), u8(1 / nl * 0.5 + 0.5)]), 'RGB').save(os.path.join(OUT, 'story-micro.webp'), quality=88, method=6)
del SM, sm, gx_, gy_, nl
meta = {'tile': [W, H], 'heightMin': hmin, 'heightMax': hmax, 'vslope': LAY['vslope'], 'scenes': LAY.get('scenes'),
        'heads': LAY.get('heads'), 'relief': LAY.get('relief'), 'fracture': FINFO, 'verify': VER,
        'files': {'normal': 'story-normal.avif', 'aux': 'story-aux.avif', 'tone': 'story-tone.avif'},
        'buried': {'normal': 'story-normal-b.avif', 'aux': 'story-aux-b.avif', 'tone': 'story-tone-b.avif'},
        'open': 'story-open.webp', 'micro': 'story-micro.webp', 'microGain': env('MICRO_GAIN', 6.0), 'microStonePx': float(REF / 4096 * float(os.environ['STONE_SIZE'])),
        'small': {'normal': 'story-normal-s.avif', 'aux': 'story-aux-s.avif', 'tone': 'story-tone-s.avif'},
        'buriedSmall': {'normal': 'story-normal-b-s.avif', 'aux': 'story-aux-b-s.avif', 'tone': 'story-tone-b-s.avif'}}
json.dump(meta, open(os.path.join(OUT, 'story.json'), 'w'), indent=1)
for f in sorted(os.listdir(OUT)):
    print('  %-24s %8.0f kB' % (f, os.path.getsize(os.path.join(OUT, f)) / 1e3))

# ---------------------------------------------------------------- previews: the baked surface lit (fixed light upper left), scene 0
SW = W / 5; sh = 1024 - int(0.5 * SW)
L = np.array([-0.5, 0.55, 0.67]); L /= np.linalg.norm(L)
for name in ('raised', 'buried'):
    d = R[name]
    lit = np.clip(d['NX'] * L[0] + d['NY'] * L[1] + d['NZ'] * L[2], 0, 1)
    lum = (0.12 + 0.75 * lit ** 1.2) * (0.55 + 0.45 * d['ao'])
    crop = np.roll(lum, sh, axis=1)[:, :2048]
    Image.fromarray(u8(np.clip(crop, 0, 1) ** (1 / 2.2))).save(os.path.join(PREV, f'bake-{name}-scene0.png'))
log('done')
