# The story wall's sculpting kit: a part is a height field (texels over the wall, x right, y DOWN, z out), built as
# the union (max) of round primitives on a supersampled grid: domes, eggs, tubes along polylines (radius and height
# per point), leaves, feathers, scallops, a meander key, coins. Every primitive is round in section (a half ellipse or
# more), so a part catches the raking light like high relief, not like a cut-out.
# A Field gives a sprite: (h, m) at 1 texel per unit, anti-aliased (h: height, m: coverage 0..1).
# Used by story_parts.py (which also renders the Blender-meshed petals, fronds and capitals into the same sprites).
import math
import numpy as np

F32 = np.float32

def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def rot(x, y, ang):
    c, s = math.cos(ang), math.sin(ang); return x * c + y * s, -x * s + y * c

def catmull(ctrl, per=10):
    c = np.asarray(ctrl, float); c = np.vstack([2 * c[0] - c[1], c, 2 * c[-1] - c[-2]]); out = []
    for i in range(1, len(c) - 2):
        p0, p1, p2, p3 = c[i - 1], c[i], c[i + 1], c[i + 2]
        for t in np.linspace(0, 1, per, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(c[-2]); return np.array(out)


class Field:
    def __init__(self, x0, y0, x1, y1, ss=2, seed=0):
        self.x0, self.y0, self.ss = math.floor(x0), math.floor(y0), ss
        self.nx, self.ny = int(math.ceil(x1 - self.x0)) * ss, int(math.ceil(y1 - self.y0)) * ss
        self.Z = np.zeros((self.ny, self.nx), F32)
        self.rng = np.random.default_rng(seed)

    def grid(self, bx0, by0, bx1, by1):
        """The sub-grid over a box (part units): (slice, X, Y) or None."""
        s = self.ss
        i0 = max(0, int((by0 - self.y0) * s)); i1 = min(self.ny, int(math.ceil((by1 - self.y0) * s)) + 1)
        j0 = max(0, int((bx0 - self.x0) * s)); j1 = min(self.nx, int(math.ceil((bx1 - self.x0) * s)) + 1)
        if i1 <= i0 or j1 <= j0: return None
        X = self.x0 + (np.arange(j0, j1, dtype=F32) + 0.5) / s
        Y = self.y0 + (np.arange(i0, i1, dtype=F32) + 0.5) / s
        return (slice(i0, i1), slice(j0, j1)), X[None, :], Y[:, None]

    def put(self, sl, z, mode='max'):
        if mode == 'max': np.maximum(self.Z[sl], z, out=self.Z[sl])
        elif mode == 'add': self.Z[sl] += np.where(self.Z[sl] > 0, z, 0)       # (only onto what is there)
        elif mode == 'min': np.minimum(self.Z[sl], np.where(z > -1e8, z, self.Z[sl]), out=self.Z[sl])

    def fn(self, box, f, mode='max'):
        """z = f(X, Y) over box (0 or below: nothing there)."""
        g = self.grid(*box)
        if g is None: return
        sl, X, Y = g
        self.put(sl, f(X, Y).astype(F32), mode)

    # ------------------------------------------------------------ primitives
    def egg(self, cx, cy, rx, ry, h, z0=0.0, ang=0.0, p=0.5, taper=0.0, mode='max', mod=None):
        """An ellipsoid dome: z0 + h * (1 - e^2)^p inside the ellipse (rotated ang); taper > 0 narrows the +y end
        (an egg). mod(u, v, e) adds relief in its own frame (u, v in -1..1)."""
        R = max(rx, ry) * (1 + abs(taper)) + 2
        def f(X, Y):
            u, v = rot(X - cx, Y - cy, ang); u = u / rx; v = v / ry
            u = u / (1 - taper * v * 0.5 + 1e-6) if taper else u
            e2 = u * u + v * v
            z = z0 + h * np.clip(1 - e2, 0, 1) ** p
            if mod is not None: z = z + mod(u, v, e2) * (e2 < 1)
            return np.where(e2 < 1, z, 0)
        self.fn((cx - R, cy - R, cx + R, cy + R), f, mode)

    def tube(self, pts, r, z, flat=1.0, mode='max', rings=0.0, ring_amp=0.0):
        """A round tube along a polyline pts (n, 2): radius r and centre height z per point (scalars ok); flat < 1
        squashes its section. rings: grooves every `rings` units along it (segments, scales)."""
        P = np.asarray(pts, F32); n = len(P)
        def per_point(v):                                                    # (a few values: spread along the tube)
            v = np.atleast_1d(np.asarray(v, F32))
            return np.broadcast_to(v, (n,)) if v.size in (1, n) else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, v.size), v).astype(F32)
        r = per_point(r); z = per_point(z)
        seg = np.hypot(*(P[1:] - P[:-1]).T); acc = np.r_[0, np.cumsum(seg)]
        for i in range(n - 1):
            a, b = P[i], P[i + 1]; rm = max(r[i], r[i + 1]) + 1
            g = self.grid(min(a[0], b[0]) - rm, min(a[1], b[1]) - rm, max(a[0], b[0]) + rm, max(a[1], b[1]) + rm)
            if g is None: continue
            sl, X, Y = g
            e = b - a; L2 = float(e @ e) + 1e-9
            t = np.clip(((X - a[0]) * e[0] + (Y - a[1]) * e[1]) / L2, 0, 1)
            d2 = (X - a[0] - t * e[0]) ** 2 + (Y - a[1] - t * e[1]) ** 2
            rt = r[i] + (r[i + 1] - r[i]) * t; zt = z[i] + (z[i + 1] - z[i]) * t
            q = np.clip(1 - d2 / (rt * rt + 1e-9), 0, 1)
            val = zt + flat * rt * np.sqrt(q)
            if rings:
                s = acc[i] + t * seg[i]
                val = val - ring_amp * rt * np.exp(-(((s / rings) % 1.0 - 0.5) / 0.12) ** 2) * np.sqrt(q)
            self.put(sl, np.where(q > 0, val, 0).astype(F32), mode)

    def leaf(self, bx, by, ang, L, W, z0, h=None, tilt=0.0, cup=0.3, rib=0.35, veins=0, round_tip=0.0, curl=0.0, wave=0.0, mode='max'):
        """A leaf (or a feather) from its base (bx, by) along ang: L long, W wide, pointed (round_tip 1: a rounded
        end, a feather), domed across with a midrib groove, rising (tilt: units of z per unit of length), its rim
        cupped up (cup) and its tip curled up (curl)."""
        h = W * 0.42 if h is None else h
        ca, sa = math.cos(ang), math.sin(ang)
        tip = (bx + ca * L, by + sa * L); R = W + 2
        box = (min(bx, tip[0]) - R, min(by, tip[1]) - R, max(bx, tip[0]) + R, max(by, tip[1]) + R)
        def f(X, Y):
            u = ((X - bx) * ca + (Y - by) * sa) / L; v = (-(X - bx) * sa + (Y - by) * ca)
            uc = np.clip(u, 0, 1)
            pointed = np.maximum(np.sin(math.pi * uc ** 0.8), 0) ** 0.75
            rounded = np.sqrt(np.clip(1 - ((uc - 0.55) / 0.45) ** 2, 0, 1)) * (uc > 0.55) + np.maximum(np.sin(math.pi / 2 * np.clip(uc / 0.55, 0, 1)), 0) ** 0.6 * (uc <= 0.55)
            w = 0.5 * W * (pointed * (1 - round_tip) + rounded * round_tip)
            a = np.abs(v) / (w + 1e-6)
            ins = (u > 0) & (u < 1) & (a < 1)
            zz = z0 + h * np.sqrt(np.clip(1 - a * a, 0, 1)) * (0.4 + 0.6 * np.maximum(np.sin(math.pi * np.clip(uc * 1.1, 0, 1)), 0) ** 0.3)
            zz = zz + cup * h * a ** 3 + tilt * u * L + curl * h * 2.2 * smoothstep(0.7, 1.0, uc) ** 2
            zz = zz - rib * h * np.exp(-(v / (0.07 * W + 0.6)) ** 2) * (1 - uc)
            if wave: zz = zz + wave * h * np.sin(uc * 19.0 + np.sign(v) * 1.3) * a ** 2
            if veins:
                ph = (u * veins - np.abs(v) / (W + 1e-6) * veins * 0.9) % 1.0
                zz = zz - 0.12 * h * np.exp(-((ph - 0.5) / 0.12) ** 2) * smoothstep(0.15, 0.4, a)
            return np.where(ins, zz, 0)
        self.fn(box, f, mode)

    def scallops(self, box, inside, cell, ang, depth, z_of=None):
        """Feather scallops (overlapping rounded tips in rows) cut into what is there inside(X, Y)."""
        def f(X, Y):
            u, v = rot(X, Y, ang); u = u / cell; v = v / (cell * 0.8)
            row = np.floor(v); fu = (u + 0.5 * (row % 2)) % 1.0 - 0.5; fv = v - row
            d = np.hypot(fu, (fv - 0.15) * 1.15)
            g = np.exp(-((d - 0.5) / 0.07) ** 2) * (fv > 0.12)
            return np.where(inside(X, Y), -depth * g, 0)
        self.fn(box, f, 'add')

    def ring(self, cx, cy, R, r, z, flat=1.0, n=120):
        th = np.linspace(0, 2 * math.pi, n + 1)
        self.tube(np.c_[cx + R * np.cos(th), cy + R * np.sin(th)], r, z, flat)

    def sprite(self):
        """(h, m) at 1 texel per unit: h the mean height, m the coverage."""
        s = self.ss; ny, nx = self.ny // s, self.nx // s
        Z = self.Z[:ny * s, :nx * s].reshape(ny, s, nx, s)
        return Z.mean((1, 3)).astype(F32), (Z > 0).mean((1, 3)).astype(F32)


# ------------------------------------------------------------ motifs (used on several parts)
def meander_mask(u, v, period):
    """A running Greek key in a band: u along it, v across (0 .. 1). period: one key's length (units of u). The key
    (on a 6 x 5 grid per period, strokes 1 wide): a bottom bar, a riser, a top bar, a drop and an inner hook; and
    fillets along both edges of the band. Returns 0/1."""
    gx = (u / period * 6.0) % 6.0; gy = v * 7.0 - 1.0       # (y: 0 .. 5 the key, -1 .. 0 and 5 .. 6 the fillets' gaps)
    k = ((gy >= 0) & (gy < 1)) | (((gx >= 4) & (gx < 5)) & (gy >= 0) & (gy < 5)) | (((gx >= 1) & (gx < 5)) & (gy >= 4) & (gy < 5))
    k |= ((gx >= 1) & (gx < 2) & (gy >= 2) & (gy < 5)) | ((gx >= 1) & (gx < 3) & (gy >= 2) & (gy < 3))
    edge = (v < 0.07) | (v > 0.93)
    return (k | edge).astype(F32)

def soft(mask, r):
    """Round a 0/1 mask into a rounded ridge profile (a separable box blur, r grid px)."""
    a = mask.astype(F32)
    if r < 1: return a
    for ax in (0, 1):
        pad = [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)]
        c = np.cumsum(np.pad(a, pad, mode='edge'), axis=ax, dtype=np.float64)
        a = ((c[2 * r + 1:] - c[:-2 * r - 1]) if ax == 0 else (c[:, 2 * r + 1:] - c[:, :-2 * r - 1])) / (2 * r + 1)
    return np.clip(a.astype(F32), 0, 1)
