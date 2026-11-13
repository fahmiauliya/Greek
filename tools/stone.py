# stone.py: a reusable recipe for old, weathered limestone, made only from code.
#
# Give it the carved shape as a height field (object + wall, frame units, row 0
# at the top) and it adds the stone's own surface: sandy grain, pores, an uneven
# mid-size texture, faint chisel lines, tiny chips along carved edges and rough
# erosion where the stone is most exposed. It also paints the stone's colour:
# soft patches in 3 sizes, stains, mineral flecks, grime in the hollows and
# lighter worn tops. Nothing comes from a photo, so any new object can use it.
# 'finish' turns the weathered surface down to clean, honed stone while the
# damage (cracks and holes in the shape, chips along the edges) stays.
#
# Every look setting is in LOOK; each one can also be set from outside with an
# environment variable named STONE_ plus the name in capitals, for example STONE_GRAIN=1.3.
# Feature sizes are in "stone px": pixels of a 4096-wide picture of the 2-unit
# frame, so the stone looks the same at any render size.

import math, os
import numpy as np

F32 = np.float32

LOOK = {
    'size': 1.0,      # size of every stone feature
    'grain': 1.0,     # fine sandy grain
    'pores': 1.0,     # tiny dark pores
    'flecks': 1.0,    # light and dark mineral flecks in the colour
    'texture': 1.0,   # mid-size uneven surface
    'tool': 1.0,      # faint chisel lines on flat stone
    'mottle': 1.0,    # soft colour patches in 3 sizes
    'stains': 1.0,    # irregular darker, warmer stains
    'grime': 1.0,     # dirt in the hollows
    'worn': 1.0,      # lighter, smoother raised parts
    'chips': 1.0,     # tiny chips along carved edges
    'erosion': 1.0,   # rough eroded patches where the stone sticks out most
    'finish': 0.0,    # 0 = weathered (grain, stains, flecks), 1 = clean honed stone; damage always stays
    'seed': 7,
}
for _k in LOOK:
    _v = os.environ.get('STONE_' + _k.upper())
    if _v is not None:
        LOOK[_k] = float(_v)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def box_blur(a, r):
    """Close to a gaussian blur of radius r px (three box passes), edges held."""
    r = int(round(r))
    if r < 1:
        return a.astype(F32)
    for _ in range(3):
        for axis in (0, 1):
            pad = [(r + 1, r) if i == axis else (0, 0) for i in (0, 1)]
            c = np.cumsum(np.pad(a, pad, mode='edge'), axis=axis, dtype=np.float64)
            if axis == 0:
                a = ((c[2 * r + 1:] - c[:-2 * r - 1]) / (2 * r + 1)).astype(F32)
            else:
                a = ((c[:, 2 * r + 1:] - c[:, :-2 * r - 1]) / (2 * r + 1)).astype(F32)
    return a


class Stone:
    def __init__(self, W, H, px):
        self.W, self.H, self.px = W, H, px
        self.sp = (2.0 / px) / 4096 * LOOK['size']  # picture px per stone px
        self.rng = np.random.default_rng(int(LOOK['seed']))
        self.fy = np.fft.fftfreq(H).astype(F32)[:, None]
        self.fx = np.fft.rfftfreq(W).astype(F32)[None, :]
        self.fr = np.sqrt(self.fx * self.fx + self.fy * self.fy)
        self.fr[0, 0] = 1e-6

    # ------------------------------------------------------------ noise
    def band(self, lam, width=0.55, angle=None, narrow=0.0):
        """Smooth random field (std 1) with features about lam stone px across.
        angle (degrees) + narrow > 0 give long lines running along that angle."""
        f0 = 1.0 / max(lam * self.sp, 1.6)
        filt = np.exp(-0.5 * (np.log2(self.fr / f0) / width) ** 2)
        if angle is not None:
            a = math.radians(angle)
            nx, ny = -math.sin(a), math.cos(a)        # across the lines
            c = np.abs(self.fx * nx + self.fy * ny) / self.fr
            filt = filt * c ** narrow
        filt[0, 0] = 0
        w = self.rng.standard_normal((self.H, self.W), dtype=F32)
        out = np.fft.irfft2(np.fft.rfft2(w) * filt, s=(self.H, self.W)).astype(F32)
        return out / (out.std() + 1e-12)

    def fbm(self, lam, octaves, gain=0.55):
        out = np.zeros((self.H, self.W), F32); amp = 1.0; tot = 0.0
        for k in range(octaves):
            if lam / 2 ** k * self.sp < 1.6:
                break
            out += amp * self.band(lam / 2 ** k, 0.5); tot += amp * amp; amp *= gain
        return out / math.sqrt(max(tot, 1e-9))

    def warp(self, a, amount, lam):
        """Push a field around by a smooth random offset, so patches look organic."""
        dx = self.band(lam, 0.7) * amount * self.sp
        dy = self.band(lam, 0.7) * amount * self.sp
        H, W = a.shape
        x = np.clip(np.arange(W, dtype=F32)[None, :] + dx, 0, W - 1.001)
        y = np.clip(np.arange(H, dtype=F32)[:, None] + dy, 0, H - 1.001)
        i = x.astype(np.int32); j = y.astype(np.int32); fx = x - i; fy = y - j
        top = a[j, i] * (1 - fx) + a[j, i + 1] * fx
        bot = a[j + 1, i] * (1 - fx) + a[j + 1, i + 1] * fx
        return top * (1 - fy) + bot * fy

    def grains(self, cell, fill=(0.55, 0.95)):
        """Packed sand grains: a little dome per cell (random place, size and height),
        with sharp creases where grains meet. Returns 0..1."""
        c = max(cell * self.sp, 1.5)
        gw, gh = int(self.W / c) + 3, int(self.H / c) + 3
        jx = self.rng.random((gh, gw), dtype=F32); jy = self.rng.random((gh, gw), dtype=F32)
        hg = self.rng.uniform(0.35, 1.0, (gh, gw)).astype(F32)
        rd = self.rng.uniform(fill[0], fill[1], (gh, gw)).astype(F32)
        xs = (np.arange(self.W, dtype=F32) + 0.5) / c; ys = (np.arange(self.H, dtype=F32) + 0.5) / c
        ix = xs.astype(np.int32); iy = ys.astype(np.int32); fx = xs - ix; fy = ys - iy
        out = np.zeros((self.H, self.W), F32)
        for dj in (-1, 0, 1):
            cy = np.clip(iy + dj, 0, gh - 1)[:, None]
            for di in (-1, 0, 1):
                cx = np.clip(ix + di, 0, gw - 1)[None, :]
                dx = (di + jx[cy, cx]) - fx[None, :]
                dy = (dj + jy[cy, cx]) - fy[:, None]
                r = rd[cy, cx]
                q = np.clip(1 - (dx * dx + dy * dy) / (r * r), 0, 1)
                np.maximum(out, hg[cy, cx] * np.sqrt(q), out=out)
        return out

    def specks(self, count, r0, r1, weight=None, profile=1.5):
        """Scatter small round marks (pores or flecks), radius r0..r1 stone px.
        weight (0..1 map) makes them gather where it is high. Returns 0..1."""
        n = int(count * (self.W / 4096) * (self.H / 2048) * 4096 * 2048 / 1e6)
        x = self.rng.uniform(0, self.W, n * 2); y = self.rng.uniform(0, self.H, n * 2)
        if weight is not None:
            ok = self.rng.random(n * 2) < weight[y.astype(int).clip(0, self.H - 1), x.astype(int).clip(0, self.W - 1)]
            x, y = x[ok][:n], y[ok][:n]
        else:
            x, y = x[:n], y[:n]
        out = np.zeros((self.H, self.W), F32)
        rad = np.exp(self.rng.uniform(math.log(r0), math.log(r1), len(x))) * self.sp
        strength = self.rng.uniform(0.5, 1.0, len(x)).astype(F32)
        edges = [0.0, 1.2, 2.2, 3.5, 6.0, 1e9]
        for a, b in zip(edges[:-1], edges[1:]):
            sel = (rad >= a) & (rad < b)
            if not sel.any():
                continue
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

    # ------------------------------------------------------------ the recipe
    def make(self, Hm, breaks=None, inside=None, finish=None):
        """Hm: the carved shape. breaks: optional 0..1 map of big fresh breaks already cut
        into the shape (chipped-off flakes); they get clean, lighter stone. inside: optional
        0..1 map of the carved object; it is dressed smoother than the wall and its carving
        is picked out by grime and wear, so it keeps reading through the grain. finish: optional
        0..1 map (or number) used instead of LOOK['finish'], for example a clean wall around a
        weathered object. Returns a dict:
          height  the stone's own surface, to add to Hm
          tone    colour brightness factor (around 1)
          warm    0..1, how much the colour leans to a warm, dirty tone
          fresh   0..1, freshly broken stone (lighter, cleaner)
          damage  just the chips (part of height), for a polished surface such as metal
          surface the weathered surface at full strength, without the chips (whatever the finish)"""
        L, px, sp = LOOK, self.px, self.sp
        if finish is None:
            f = 1.0 - min(max(float(L['finish']), 0.0), 1.0)   # how much of the weathered surface stays
        else:
            f = 1.0 - np.clip(np.asarray(finish, F32), 0.0, 1.0)   # per pixel
        H_, W_ = Hm.shape

        # shape reading: hollows, raised parts and carved edges, at three sizes
        def curv(r):
            return (box_blur(Hm, r * sp) - Hm) / (r * sp * px)
        c1, c2, c3 = curv(3), curv(12), curv(40)
        gy, gx = np.gradient(Hm, px)
        slope = np.sqrt(gx * gx + gy * gy); del gx, gy
        hollow = np.clip(0.5 * smoothstep(0.01, 0.12, c1) + 0.3 * smoothstep(0.01, 0.10, c2) + 0.35 * smoothstep(0.003, 0.04, c3), 0, 1)
        ridge = np.clip(0.4 * smoothstep(0.01, 0.12, -c1) + 0.35 * smoothstep(0.01, 0.10, -c2) + 0.25 * smoothstep(0.005, 0.06, -c3), 0, 1)
        edge = smoothstep(0.08, 0.45, slope)
        flat = 1 - smoothstep(0.03, 0.2, slope)
        if inside is None:
            inside = smoothstep(0.003, 0.012, box_blur(Hm, 15 * sp) - box_blur(Hm, 400 * sp))
        raised = inside

        # where the stone sticks out most it erodes: rough, porous patches
        expo = np.clip(0.55 * box_blur(ridge, 10 * sp) + 0.45 * box_blur(edge, 14 * sp), 0, 1)
        patch = smoothstep(-0.2, 0.9, self.warp(self.fbm(220, 3), 30, 120))
        erode = smoothstep(0.35, 0.85, expo) * patch * L['erosion']
        erode = np.maximum(erode, smoothstep(1.7, 2.5, self.fbm(150, 3)) * 0.5 * L['erosion'])   # a few eroded spots on the open wall

        # 1. sandy grain: fine random speckle at three sizes plus a few packed grains,
        #    rougher where eroded, a little calmer on worn raised parts
        def slope_amp(lam):                       # height that gives the same slope at any size
            return lam * sp * px / (2 * math.pi)
        g = (0.45 * self.band(2.2, 0.45) + 0.55 * self.band(3.5, 0.45) + 0.45 * self.band(6, 0.45)
             + 0.35 * (self.grains(5, (0.9, 1.3)) - 0.5) / 0.2)
        g = (g - g.mean()) / (g.std() + 1e-9)
        amp_g = (1.0 + 1.3 * erode) * (1 - 0.35 * raised * (1 - erode)) * L['grain']
        surf = 0.08 * slope_amp(3.5) * amp_g * g

        # 2. mid-size uneven surface (what makes flat stone look hand-worked and old);
        #    each size gets about the same slope, so each one shows about equally in the light
        tex = np.zeros_like(Hm)
        for lam, w in ((9, 0.4), (18, 0.7), (36, 0.9)):
            tex += w * slope_amp(lam) * self.band(lam, 0.5)
        big = np.zeros_like(Hm)
        for lam, w in ((72, 0.9), (144, 0.7)):
            big += w * slope_amp(lam) * self.band(lam, 0.5)
        tex += big
        surf += 0.085 * L['texture'] * (1 + 0.8 * erode) * (1 - 0.5 * raised * (1 - erode)) * tex

        # 3. faint chisel lines running down to the right on flat stone, in patches
        lines = self.band(7, 0.35, angle=35, narrow=140)
        lines_mask = smoothstep(-0.6, 1.2, self.fbm(420, 2)) * flat * (1 - erode) * (1 - raised) * L['tool']
        surf += 0.05 * slope_amp(7) * lines * lines_mask

        # 4. erosion: material worn away, lumpy and pitted
        lump = 0.6 * self.band(7, 0.5) + 0.4 * self.band(16, 0.5)
        surf -= 1.0e-4 * erode * (0.7 + 0.45 * lump)

        # 5. tiny chips along carved edges: notches knocked off the upper side
        sel = smoothstep(1.30, 1.45, self.warp(self.band(14, 0.6), 4, 20)) * smoothstep(0.3, 0.6, edge) * L['chips']
        sel = np.maximum(sel, smoothstep(1.55, 1.7, self.band(6, 0.6)) * smoothstep(0.3, 0.6, edge) * L['chips'])   # smaller nicks
        upper = np.clip(Hm - box_blur(Hm, 7 * sp), 0, None)
        chip = sel * (1.5 * upper + 1.5e-4)
        fresh = smoothstep(0.0, 1.0e-4, chip)
        if breaks is not None:
            fresh = np.maximum(fresh, breaks)
        clean = np.clip(box_blur(fresh, 3 * sp) * 3, 0, 1)        # breaks and their rims stay clean
        broken = 1.2e-5 * fresh * self.band(2.5, 0.5)               # rough broken face

        # 6. pores: many tiny ones everywhere, more where eroded
        por = self.specks(2200 * L['pores'], 0.7, 1.8, weight=np.clip(0.35 + 0.65 * erode + 0.2 * hollow, 0, 1))
        por = np.maximum(por, self.specks(260 * L['pores'], 1.8, 4.0, weight=np.clip(0.15 + 0.85 * erode, 0, 1)))
        surf -= 6.0e-5 * por
        hgt = f * surf - chip + broken                              # the finish keeps all the damage

        # ------------------------------------------------ colour
        mott = (0.022 * self.warp(self.fbm(700, 2), 80, 400) + 0.016 * self.warp(self.band(180, 0.6), 30, 120)
                + 0.020 * self.warp(self.band(80, 0.6), 14, 50) + 0.030 * self.band(35, 0.6)) * L['mottle'] * f
        mott *= 1 - 0.5 * raised * (1 - erode)                     # the carved object was dressed smoother than the wall
        stain_f = self.warp(self.fbm(260, 3), 40, 150)
        stain = smoothstep(0.55, 1.6, stain_f) * L['stains'] * f
        speck = ((0.052 * g + 0.034 * self.band(10, 0.5)) * L['grain'] + 0.014 * lines * lines_mask) * f
        # crisp crumbs: small sharp-edged lighter and darker bits, what makes real stone look crunchy
        crumb_l = smoothstep(1.15, 1.45, self.band(4.5, 0.5)) * L['grain'] * f
        crumb_d = smoothstep(1.15, 1.45, self.band(4.5, 0.5)) * L['grain'] * f
        fl_light = self.specks(900 * L['flecks'], 0.6, 1.6, profile=1.0) * f
        fl_dark = self.specks(800 * L['flecks'], 0.6, 1.4, profile=1.0) * f
        detail = hgt - box_blur(hgt, 2.5 * sp)                     # micro shading of grain and pores
        occl = np.clip(-detail / 3.0e-5, 0, 1)
        # soft light from all around reaches the bumps more than the dips: darker low spots,
        # lighter high spots at every size, which is what makes stone read as stone in flat light
        cav = np.zeros_like(Hm)
        for r_, w_ in ((20, 0.6), (50, 0.4)):
            cav += w_ * (box_blur(hgt, r_ * sp) - hgt) / (r_ * sp * px)
        cav_size = cav.std() if np.ndim(f) == 0 else (cav[f > 0.05].std() if (f > 0.05).any() else 1.0)   # where the surface shows
        grime = np.clip(0.75 * hollow + (0.35 * por + 0.6 * erode * smoothstep(0.0, 1.0, -lump)) * f, 0, 1) * (1 - 0.85 * clean) * L['grime']
        worn = (0.5 * ridge + 0.5 * raised * (1 - hollow)) * L['worn']
        tone = (1 + mott) * (1 - 0.07 * stain) * (1 + speck) * (1 + 0.10 * fl_light) * (1 - 0.14 * fl_dark) * (1 + 0.07 * crumb_l) * (1 - 0.09 * crumb_d)
        tone *= (1 - 0.10 * occl * (1 - clean)) * (1 - 0.024 * f * L['texture'] * np.tanh(cav / (cav_size + 1e-9) / 1.5)) * (1 - 0.26 * (1 + 0.6 * raised) * grime) * (1 + 0.09 * (1 + 0.8 * raised) * worn) * (1 + 0.09 * fresh)
        # the carved object keeps the same overall tone as the wall around it
        sel_in, sel_out = raised > 0.5, raised < 0.05
        if sel_in.sum() > 1000 and sel_out.sum() > 1000:
            tone *= 1 + raised * (float(np.median(tone[sel_out])) / float(np.median(tone[sel_in])) - 1)
        warm = np.clip(0.55 * stain + 0.5 * grime, 0, 1) * (1 - fresh)
        return {'height': hgt.astype(F32), 'tone': tone.astype(F32), 'warm': warm.astype(F32),
                'fresh': fresh.astype(F32), 'damage': (-chip).astype(F32), 'surface': (surf + broken).astype(F32)}


def colour(tone, warm, base=0.76, white=0.0):
    """Warm pale limestone: grey-cream, turning a little browner where dirty.
    white (0..1) turns it into clean white stone with almost no colour cast."""
    t = base * tone
    g = 0.972 + (0.995 - 0.972) * white
    b = 0.918 + (0.988 - 0.918) * white
    w = warm * (1 - 0.7 * white)                  # white stone keeps only a hint of the dirt tint
    return np.stack([t * (1 + 0.010 * w), t * (g - 0.010 * w), t * (b - 0.035 * w)], -1)
