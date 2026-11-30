# Moss as relief, ported from the Let's Talk button generator (moss-tablet/src/gen.py) so it works on any grid.
# Units: "u" = one moss unit; R = grid px per u. The button used u = 1 CSS px at R = 8.
# T: per-pixel growth time 0..1 (>= 3 = never). p: how far the growth has got (1 = fully grown).
import math, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
F32 = np.float32

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

class Moss:
    def __init__(s, H, W, R, seed=5):
        s.H, s.W, s.R = H, W, float(R); s.rng = np.random.default_rng(seed)

    def gblur(s, a, u): return ndi.gaussian_filter(a, u * s.R, mode='nearest')

    def band(s, lam, width=0.55, seed=None):
        g = np.random.default_rng(seed if seed is not None else s.rng.integers(1 << 30))
        fy = np.fft.fftfreq(s.H).astype(F32)[:, None]; fx = np.fft.rfftfreq(s.W).astype(F32)[None, :]
        fr = np.sqrt(fx * fx + fy * fy); fr[0, 0] = 1e-6
        f0 = 1.0 / (lam * s.R)
        filt = np.exp(-0.5 * (np.log2(fr / f0) / width) ** 2); filt[0, 0] = 0
        w = g.standard_normal((s.H, s.W)).astype(F32)
        o = np.fft.irfft2(np.fft.rfft2(w) * filt, s=(s.H, s.W)).astype(F32)
        return o / (o.std() + 1e-9)

    def fbm(s, lam, octs, gain=0.55):
        o = 0; a = 1; t = 0
        for k in range(octs):
            o = o + a * s.band(lam / 2 ** k, 0.5); t += a * a; a *= gain
        return o / math.sqrt(t)

    def sample(s, a, px, py):   # px, py in u
        i = np.clip((px * s.R).astype(int), 0, s.W - 1); j = np.clip((py * s.R).astype(int), 0, s.H - 1)
        return a[j, i]

    # tufts: star-shaped clumps on a jittered grid, each growing at its own time (cell, radii in u)
    def tufts(s, T, p, cell, rmin, rmax, hmin, hmax, prob, star=0.0, prof=0.5, lead=0.16, jit=0.10, seed=1):
        g = np.random.default_rng(seed); R = s.R; W, H = s.W, s.H
        c = cell * R
        gw, gh = int(W / c) + 3, int(H / c) + 3
        jx = g.random((gh, gw)).astype(F32); jy = g.random((gh, gw)).astype(F32)
        rr = g.uniform(rmin, rmax, (gh, gw)).astype(F32) * R
        hh = g.uniform(hmin, hmax, (gh, gw)).astype(F32)
        on = g.random((gh, gw)) < prob
        kk = g.integers(5, 8, (gh, gw)); ph = g.uniform(0, 6.28, (gh, gw)).astype(F32)
        tj = g.normal(0, jit, (gh, gw)).astype(F32)
        ccx = (np.arange(gw)[None, :] + jx) * c / R; ccy = (np.arange(gh)[:, None] + jy) * c / R
        Tc = s.sample(T, ccx, ccy) + tj
        pc = s.sample(p, ccx, ccy) if isinstance(p, np.ndarray) else p
        grow = smooth(0, lead, pc - Tc) * on
        xs_ = (np.arange(W, dtype=F32) + 0.5) / c; ys_ = (np.arange(H, dtype=F32) + 0.5) / c
        ix = xs_.astype(np.int32); iy = ys_.astype(np.int32); fx = xs_ - ix; fy = ys_ - iy
        out = np.zeros((H, W), F32)
        for dj in (-1, 0, 1):
            cyy = np.clip(iy + dj, 0, gh - 1)[:, None]
            for di in (-1, 0, 1):
                cxx = np.clip(ix + di, 0, gw - 1)[None, :]
                gr = grow[cyy, cxx]
                if not gr.any(): continue
                dx = ((di + jx[cyy, cxx]) - fx[None, :]) * c; dy = ((dj + jy[cyy, cxx]) - fy[:, None]) * c
                r = rr[cyy, cxx] * (0.35 + 0.65 * gr)
                d2 = dx * dx + dy * dy
                if star > 0:
                    th = np.arctan2(dy, dx); r = r * (1 + star * np.cos(kk[cyy, cxx] * th + ph[cyy, cxx]))
                q = np.clip(1 - d2 / (r * r + 1e-6), 0, 1)
                out = np.maximum(out, hh[cyy, cxx] * gr * q ** prof)
        return out

    # ferns: list of (x_u, y_u, angle, length_u, curl, leaflet_u); returns mask, height 0..1, rib
    def ferns(s, spots, k=1.0, rib_w=0.32, leaf_w=0.32):   # (rib_w: the rachis in u; leaf_w: a leaflet's width over its length)
        R = s.R
        m = Image.new('L', (s.W, s.H), 0); hgt = Image.new('L', (s.W, s.H), 0); rib = Image.new('L', (s.W, s.H), 0)
        dm, dh, drb = ImageDraw.Draw(m), ImageDraw.Draw(hgt), ImageDraw.Draw(rib)
        for (bx, by, ang, length, curl, lw) in spots:
            n = 26; pts = []; a = ang; x, y = bx, by; L = length * (0.55 + 0.45 * k)
            for i in range(n + 1):
                pts.append((x, y)); a += curl / n; x += math.cos(a) * L / n; y += math.sin(a) * L / n
            for i in range(2, n):
                t = i / n; px_, py_ = pts[i]
                ax = math.atan2(pts[i + 1][1] - py_, pts[i + 1][0] - px_)
                ll = lw * (1 - t) ** 0.8 * (0.7 + 0.3 * k)
                for sgn in (-1, 1):
                    if (i + (sgn > 0)) % 2: continue
                    b = ax + sgn * 1.05
                    tip = (px_ + math.cos(b) * ll, py_ + math.sin(b) * ll); wv = leaf_w * ll
                    nx, ny = -math.sin(b) * wv, math.cos(b) * wv
                    mid = (px_ + math.cos(b) * ll * 0.45, py_ + math.sin(b) * ll * 0.45)
                    poly = [(px_ * R, py_ * R), ((mid[0] + nx) * R, (mid[1] + ny) * R), (tip[0] * R, tip[1] * R), ((mid[0] - nx) * R, (mid[1] - ny) * R)]
                    dm.polygon(poly, fill=255); dh.polygon(poly, fill=int(150 + 80 * (1 - t)))
            for i in range(n):
                w = max(1, int(rib_w * R * (1 - i / n)))
                seg = [(pts[i][0] * R, pts[i][1] * R), (pts[i + 1][0] * R, pts[i + 1][1] * R)]
                dm.line(seg, fill=255, width=w); dh.line(seg, fill=255, width=w); drb.line(seg, fill=255, width=w)
        return (s.gblur(np.asarray(m, F32) / 255, 0.05), np.asarray(hgt, F32) / 255, np.asarray(rib, F32) / 255)

    # the moss at growth p over the field T. lab_dist (u to the nearest letter) keeps it off the letters.
    def build(s, T, p=1.0, lab_dist=None, fern_spots=(), fern_rgb=(0.070, 0.190, 0.035), rib_rgb=(0.120, 0.230, 0.045), fern_kw=None):   # (fern colours: the button's by default)
        ARR = isinstance(p, np.ndarray)
        on = (np.asarray(p) > 0).astype(F32) if ARR else (1.0 if p > 0 else 0.0)
        FRINGE = 0.07 * s.band(0.9, 0.6, seed=31) + 0.06 * s.band(0.4, 0.6, seed=32)
        MOUND = 0.5 + 0.5 * np.tanh(1.2 * s.fbm(3.2, 3))
        HOLES = s.band(2.4, 0.6, seed=35)
        Z1 = smooth(-0.5, 0.5, s.band(14, 0.6, seed=33))[..., None]; Z2 = smooth(0.5, 1.2, s.band(7, 0.6, seed=34))[..., None]
        Tn = T + FRINGE; age = p - T
        C = smooth(0.0, 0.07, p - Tn) * on                          # the mat, fringed at its edge
        thick = smooth(0.0, 0.40, age) * on
        C = C * (1 - (1 - thick) * smooth(0.5, 1.1, HOLES))         # young moss is open: soil shows through
        mat = s.gblur(C ** 1.4 * (0.30 + 1.30 * thick) * (0.50 + 0.50 * MOUND), 0.30)
        soil = smooth(-0.07, 0.0, p - Tn) * on
        gr = s.tufts(T, p + 0.12 if ARR else (9.0 if p <= 0 else p + 0.12), 0.42, 0.15, 0.30, 0.05, 0.16, 0.9, prof=0.6, lead=0.01, jit=0.0, seed=21)
        soil_h = soil * (0.04 + gr) * (1 - 0.7 * C)
        shoot = s.tufts(T, p * on, 0.85, 0.45, 0.85, 0.20, 0.42, 0.97, star=0.38, prof=0.7, lead=0.08, jit=0.12, seed=4)
        fine = s.tufts(T, p * on, 0.45, 0.22, 0.40, 0.10, 0.22, 0.95, star=0.28, prof=0.8, lead=0.05, jit=0.14, seed=5)
        moss_h = mat + (shoot + fine) * (0.35 + 0.65 * smooth(0.0, 0.6, mat)) + 0.05 * s.band(0.3, 0.6, seed=9) * C
        if lab_dist is not None: moss_h = moss_h * (1 - smooth(3.5, 2.0, lab_dist))
        moss_h = np.maximum(moss_h, 0)
        mcov = smooth(0.05, 0.30, moss_h)
        caps = 0
        if not ARR and p >= 0.99:
            caps = s.tufts(T, p, 3.0, 0.26, 0.36, 1.0, 1.0, 0.45, prof=0.4, lead=0.01, jit=0.0, seed=8) * (mat > 1.1)
        Hm = soil_h + moss_h + 0.9 * caps
        fernm = np.zeros((s.H, s.W), F32); fh = fernm; rib = fernm
        if fern_spots:
            fernm, fh, rib = s.ferns(fern_spots, 1.0 if not ARR else 0.8, **(fern_kw or {}))
            Hm = np.where(fernm > 0.5, np.maximum(Hm, moss_h + 1.4 + 1.8 * fh), Hm)
        # albedo (linear) - the button's palettes and zones
        rel = Hm - s.gblur(Hm, 0.35)
        tip = (smooth(-0.03, 0.12, rel) * (0.75 + 0.25 * MOUND))[..., None]
        def pal(a_, b_, c_):
            a_, b_, c_ = (np.array(v, F32) for v in (a_, b_, c_)); return (a_ * (1 - Z1) + b_ * Z1) * (1 - Z2) + c_ * Z2
        darkm = pal([0.018, 0.040, 0.010], [0.020, 0.048, 0.014], [0.032, 0.040, 0.012])
        midm = pal([0.060, 0.135, 0.022], [0.048, 0.118, 0.034], [0.095, 0.110, 0.030])
        tipm = pal([0.200, 0.330, 0.045], [0.150, 0.300, 0.070], [0.250, 0.245, 0.060])
        hn = np.clip((shoot + fine) / 0.45, 0, 1)[..., None] * (0.6 + 0.4 * np.clip(mat / 1.2, 0, 1))[..., None]
        mossc = (darkm * (1 - hn) + midm * hn) * (1 - tip) + tipm * tip
        mossc = mossc * (1 + 0.18 * s.band(1.2, 0.6, seed=12))[..., None]
        soilc = np.array([0.070, 0.038, 0.018], F32) * (1 + 0.5 * np.clip(soil_h / 0.25, 0, 1))[..., None] * (1 + 0.2 * s.band(0.5, 0.6, seed=13))[..., None]
        capm = smooth(0.2, 0.6, caps)[..., None] if not np.isscalar(caps) else 0
        fc = (np.array(fern_rgb, F32) * (1 - rib[..., None]) + np.array(rib_rgb, F32) * rib[..., None]) * (1 + 0.25 * fh[..., None])
        return dict(height=Hm.astype(F32), cover=np.maximum(mcov, fernm).astype(F32), soil=(soil * 0.92).astype(F32),
                    moss_rgb=mossc.astype(F32), soil_rgb=soilc.astype(F32), cap=capm, cap_rgb=np.array([0.11, 0.035, 0.015], F32),
                    fern=fernm.astype(F32), fern_rgb=fc.astype(F32), mcov=mcov.astype(F32))

    # final albedo over a stone albedo (linear RGB, HxWx3), the button's order: soil, then moss, then caps, then ferns
    @staticmethod
    def over(stone, m):
        a = stone * (1 - m['soil'][..., None]) + m['soil_rgb'] * m['soil'][..., None]
        a = a * (1 - m['mcov'][..., None]) + m['moss_rgb'] * m['mcov'][..., None]
        if not np.isscalar(m['cap']): a = a * (1 - m['cap']) + m['cap_rgb'] * m['cap']
        return a * (1 - m['fern'][..., None]) + m['fern_rgb'] * m['fern'][..., None]
