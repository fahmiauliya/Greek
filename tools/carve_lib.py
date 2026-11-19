# carve_lib.py: the carving's modelling helpers, shared by the carved walls (make_mural_3d.py, the contact section's
# endless wall; make_athena_3d.py's panel). Everything is one height field over a wall (z = 0), in "model px" on a
# grid of S samples per px: each element's height goes in with a smooth max (put), so it rises softly out of the wall
# and out of whatever is under it, with no vertical steps (the hero's smin edge rule, mirrored).
#
# A Canvas can be toroidal (wrap=True): it carries a padding of PAD px round the tile; elements may run into it, and
# fold() lays the padding back over the opposite edges (smooth max again), so the tile repeats with no seam.
import math
import numpy as np

F32 = np.float32

def smax(a, b, k):                                    # a smooth max: b rises out of a with a fillet of k px
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return a * (1 - h) + b * h + k * h * (1 - h)

def dome(d, r):                                       # 1 at the middle, 0 at the edge, a soft round rise
    u = np.clip(d / r, 0, 1); return np.sqrt(np.clip(1 - u * u, 0, 1))

def blur(a, r):                                       # box blur, radius r grid px, three passes (about a gaussian)
    r = max(1, int(round(r)))
    for _ in range(3):
        for ax in (0, 1):
            pad = [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)]
            c = np.cumsum(np.pad(a, pad, mode='edge'), axis=ax, dtype=np.float64)
            a = ((c[2 * r + 1:] - c[:-2 * r - 1]) if ax == 0 else (c[:, 2 * r + 1:] - c[:, :-2 * r - 1])) / (2 * r + 1)
    return a.astype(F32)

def spline(ctrl, per=14):                             # Catmull-Rom through the control points
    c = np.asarray(ctrl, float); c = np.vstack([2 * c[0] - c[1], c, 2 * c[-1] - c[-2]]); out = []
    for i in range(1, len(c) - 2):
        p0, p1, p2, p3 = c[i - 1], c[i], c[i + 1], c[i + 2]
        for t in np.linspace(0, 1, per, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(c[-2]); return np.array(out)

def seg_dist(px, py, pts):                            # distance (px) to a polyline, and the share along it
    best = np.full(px.shape, 1e9, F32); along = np.zeros(px.shape, F32); L = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    for i in range(len(pts) - 1):
        ax, ay = pts[i]; bx, by = pts[i + 1]; dx, dy = bx - ax, by - ay; l2 = dx * dx + dy * dy + 1e-9
        t = np.clip(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1)
        d = np.hypot(px - ax - t * dx, py - ay - t * dy)
        m = d < best; best = np.where(m, d, best); along = np.where(m, (L[i] + t * math.sqrt(l2)) / max(L[-1], 1e-9), along)
    return best, along

def poly_inside(px, py, poly):                        # point in polygon (even-odd)
    inside = np.zeros(px.shape, bool); n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        inside ^= ((y1 > py) != (y2 > py)) & (px < (x2 - x1) * (py - y1) / (y2 - y1 + 1e-9) + x1)
    return inside

def waves(n, k0, k1, seed):                           # a smooth random field (sum of sinusoids)
    r = np.random.default_rng(seed)
    a = r.uniform(0, 2 * math.pi, n); k = np.exp(r.uniform(math.log(k0), math.log(k1), n))
    ph = r.uniform(0, 2 * math.pi, n); w = 1 / np.sqrt(k); w /= np.sqrt((w * w).sum() / 2)
    return lambda x, y: sum(w[i] * np.sin(k[i] * (np.cos(a[i]) * x + np.sin(a[i]) * y) + ph[i]) for i in range(n))


class Canvas:
    def __init__(self, W, H, S=1.0, wrap=False, pad=0, seed=11):
        self.W, self.H, self.S, self.wrap = W, H, S, wrap
        self.pad = pad if wrap else 0
        nx, ny = int((W + 2 * self.pad) * S), int((H + 2 * self.pad) * S)
        self.NX, self.NY = nx, ny
        xs = (np.arange(nx, dtype=F32) + 0.5) / S - self.pad; ys = (np.arange(ny, dtype=F32) + 0.5) / S - self.pad
        self.X, self.Y = np.meshgrid(xs, ys)
        self.Hf = np.zeros((ny, nx), F32); self.M = np.zeros((ny, nx), F32)
        self.rng = np.random.default_rng(seed)

    def box(self, x0, y0, x1, y1, pad=0):             # the grid slice covering a px box (canvas coordinates)
        p, S = self.pad, self.S
        i0, i1 = max(0, int((y0 - pad + p) * S)), min(self.NY, int((y1 + pad + p) * S) + 1)
        j0, j1 = max(0, int((x0 - pad + p) * S)), min(self.NX, int((x1 + pad + p) * S) + 1)
        return (slice(i0, i1), slice(j0, j1))

    def put(self, sl, h, k=4.0):                      # an element's height into the field (smooth max)
        h = h.astype(F32)
        self.Hf[sl] = np.where(h > 0, smax(self.Hf[sl], h, k), self.Hf[sl])   # (only where the element stands: no plateau round it)
        self.M[sl] = np.maximum(self.M[sl], np.clip(h / 3.0, 0, 1))

    def pillow(self, m, r, p=0.5):                    # a smooth rounded volume over a mask: no creases (r: px)
        b = blur(m.astype(F32), r * self.S / 1.7)
        return np.clip((2 * b - 1), 0, 1) ** p * (m > 0.5)

    def fold(self, k=3.0):                            # (wrap) the padding laid back over the opposite edges: the tile
        if not self.wrap: return self.Hf, self.M
        p, S = int(self.pad * self.S), self.S
        tw, th = int(self.W * S), int(self.H * S)
        Ht = self.Hf[p:p + th, p:p + tw].copy(); Mt = self.M[p:p + th, p:p + tw].copy()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx == 0 and dy == 0: continue
                # the canvas region that lands on the tile when shifted by (dx, dy) tiles
                ys0, xs0 = p + dy * th, p + dx * tw
                a0, a1 = max(0, ys0), min(self.NY, ys0 + th); b0, b1 = max(0, xs0), min(self.NX, xs0 + tw)
                if a1 <= a0 or b1 <= b0: continue
                src = self.Hf[a0:a1, b0:b1]; srcm = self.M[a0:a1, b0:b1]
                ty0, tx0 = a0 - ys0, b0 - xs0
                dst = (slice(ty0, ty0 + (a1 - a0)), slice(tx0, tx0 + (b1 - b0)))
                Ht[dst] = smax(Ht[dst], src, k); Mt[dst] = np.maximum(Mt[dst], srcm)
        return Ht, Mt

    # ------------------------------------------------------------ elements
    def leaf(self, bx, by, ang, L, W, curl, lobes=4, lift=0.0, layer=0.0, zs=1.0):
        # an acanthus leaf, deeply carved: a broad blade on a spine that curls into a C, cut deep into 3-5 lobes; each
        # lobe cups up like a spoon and ends in 3 big pointed teeth; deep channels run from the spine to the cuts; the
        # tip rolls over and forward out of the wall, its underside a dark undercut. zs: the depth scale
        X, Y = self.X, self.Y
        ax = np.array([math.cos(ang), math.sin(ang)]); nx_ = np.array([-ax[1], ax[0]])
        b0 = np.array([bx, by])
        ctrl = [b0, b0 + ax * L * 0.45 + nx_ * curl * L * 0.10, b0 + ax * L * 0.85 + nx_ * curl * L * 0.40,
                b0 + ax * L * 0.90 + nx_ * curl * L * 0.80, b0 + ax * L * 0.62 + nx_ * curl * L * 1.0]
        pts = spline(ctrl, 26)
        sl = self.box(pts[:, 0].min(), pts[:, 1].min(), pts[:, 0].max(), pts[:, 1].max(), W + 6)
        d, s = seg_dist(X[sl], Y[sl], pts)
        env_ = np.sin(np.clip(s * 0.9 + 0.08, 0, 1) * math.pi) ** 0.35
        ph = (s * lobes + 0.15) % 1
        lobe = 0.22 + 0.78 * np.sin(ph * math.pi) ** 0.45
        tooth = (ph * 3) % 1
        hw = W * env_ * lobe * (1 - 0.3 * tooth ** 1.3)
        inside = d < hw
        u = np.clip(d / np.maximum(hw, 1e-3), 0, 1)
        z = (20 + lift) * (1 - u ** 2.4) ** 0.55 * (0.6 + 0.4 * env_)
        z += 9 * np.sin(ph * math.pi) * (u * (1 - u) * 4) ** 1.2 * 0.6
        z += 18 * np.clip(s - 0.55, 0, 1) ** 1.2 * (1 - 0.5 * u)
        z -= 5 * np.exp(-(d / 2.2) ** 2) * (1 - 0.7 * s)
        cutg = np.exp(-(ph / 0.08) ** 2) + np.exp(-((ph - 1.0) / 0.08) ** 2)
        z -= 12 * cutg * np.clip(u * 1.5, 0, 1)
        z -= 3 * np.exp(-(tooth / 0.14) ** 2) * (u > 0.5)
        z = (z + layer * (1 - 0.6 * u ** 4)) * zs
        self.put(sl, np.where(inside, z, 0), 1.2)

    def scroll_end(self, cx, cy, R, turns=1.6, sgn=1, zs=1.0):   # a stem's end rolled into a spiral volute
        th = np.linspace(0, turns * 2 * math.pi, 120); r = R * np.exp(-th / (turns * 2 * math.pi) * 1.4)
        pts = np.c_[cx + sgn * r * np.cos(th), cy + r * np.sin(th)]
        sl = self.box(cx - R - 8, cy - R - 8, cx + R + 8, cy + R + 8)
        d, a = seg_dist(self.X[sl], self.Y[sl], pts)
        rr = R * 0.22 * (1 - 0.5 * a)
        self.put(sl, np.where(d < rr, (16 + 6 * dome(d, rr) + 6 * a) * zs, 0), 2.5)

    def stem(self, ctrl, r0, r1, leaves, side0=1, L=(60, 110), W=(20, 34), lift=0.0, scroll=0.0, zs=1.0, lobes=(3, 6)):
        rng = self.rng
        pts = spline(ctrl, 16)
        sl = self.box(pts[:, 0].min(), pts[:, 1].min(), pts[:, 0].max(), pts[:, 1].max(), max(r0, r1) + 3)
        d, s = seg_dist(self.X[sl], self.Y[sl], pts)
        r = r0 + (r1 - r0) * s
        self.put(sl, np.where(d < r, (10 * dome(d, r) + 4) * zs, 0), 3)
        T = np.gradient(pts, axis=0); n = len(pts); side = side0
        for k in range(leaves):
            i = int((k + 0.5) / leaves * (n - 2)); p = pts[i]; t = T[i] / (np.linalg.norm(T[i]) + 1e-9)
            a = math.atan2(t[1], t[0]) + side * rng.uniform(0.3, 0.75)
            self.leaf(p[0], p[1], a, rng.uniform(*L), rng.uniform(*W) * 1.25, side * rng.uniform(0.8, 1.3), int(rng.integers(*lobes)),
                      lift, layer=rng.uniform(0, 10), zs=zs)
            side = -side
        if scroll:
            e = pts[-1]; t = T[-1] / (np.linalg.norm(T[-1]) + 1e-9)
            self.scroll_end(e[0] + t[0] * scroll * 0.6, e[1] + t[1] * scroll * 0.6, scroll, sgn=side0, zs=zs)

    def flower(self, fx, fy, R, rings=3, petals=9, zc=48, seed=0):
        X, Y = self.X, self.Y
        r_ = np.random.default_rng(seed)
        sl = self.box(fx - R * 1.05, fy - R * 1.05, fx + R * 1.05, fy + R * 1.05)
        rr = np.hypot(X[sl] - fx, Y[sl] - fy); aa = np.arctan2(Y[sl] - fy, X[sl] - fx)
        for k in range(rings):
            Rk = R * (1 - 0.27 * k); n = petals + 2 * k; ph = r_.uniform(0, 2 * math.pi)
            edge = Rk * (0.78 + 0.22 * np.abs(np.cos((aa * n + ph) / 2)) ** 0.6) * (1 + 0.04 * np.sin(aa * n * 4 + ph))
            inside = rr < edge
            u = np.clip(rr / edge, 0, 1)
            z = zc * (0.45 + 0.18 * k) + 7 * u ** 3 - 3 * u
            z += 1.6 * np.sin(aa * n * 3 + rr * 0.25 + ph)
            z -= 4 * np.exp(-((((aa * n + ph) / (2 * math.pi)) % 1 - 0.5) / 0.04) ** 2) * (u > 0.3)
            self.put(sl, np.where(inside, z, 0), 3)
        c = R * 0.24; inc = rr < c
        seeds = 0.5 + 0.5 * np.cos(X[sl] * 1.1) * np.cos(Y[sl] * 1.1)
        self.put(sl, np.where(inc, zc * 1.05 + 4 * dome(rr, c) + 2.2 * seeds, 0), 2)

    def drum(self, cx, cy, r, length, ang=0.0, flutes=18, broken=(0.0, 0.0), seed=0):
        # a fluted column drum lying in the wall at angle `ang` (0: standing), half sunk: its round side shows,
        # its ends broken off along a jagged line (broken: how ragged each end is, px)
        X, Y = self.X, self.Y
        r_ = np.random.default_rng(seed)
        c, s = math.cos(ang), math.sin(ang)
        ext = length / 2 + r + 12
        sl = self.box(cx - ext, cy - ext, cx + ext, cy + ext)
        u = (X[sl] - cx) * c + (Y[sl] - cy) * s                # across the drum
        v = -(X[sl] - cx) * s + (Y[sl] - cy) * c               # along it
        dx = u / r
        jag = lambda sgn: broken[0 if sgn < 0 else 1] * (np.sin(dx * 5.3 + r_.uniform(0, 6)) * 0.6 + np.sin(dx * 13.1 + r_.uniform(0, 6)) * 0.4)
        top = -length / 2 + jag(-1); bot = length / 2 + jag(1)
        inside = (np.abs(dx) < 1) & (v > top) & (v < bot)
        th = np.arcsin(np.clip(dx, -1, 1))
        z = 0.55 * r * np.sqrt(np.clip(1 - dx * dx, 0, 1))
        fl = (th / math.pi * flutes + 0.5) % 1
        z -= 0.06 * r * np.clip(np.sin(np.clip((fl - 0.12) / 0.76, 0, 1) * math.pi), 0, 1) ** 0.7 * np.sqrt(np.clip(1 - dx * dx, 0, 1))
        self.put(sl, np.where(inside, z, 0), 4)

    def capital(self, cx, cy, w, sgn=1):              # an Ionic capital: abacus slab, egg-and-dart echinus, two volutes
        X, Y = self.X, self.Y
        sl = self.box(cx - w / 2 - 10, cy - 20, cx + w / 2 + 10, cy + 4)
        self.put(sl, np.where(np.abs(X[sl] - cx) < w / 2, 30.0, 0), 4)
        sl = self.box(cx - w / 2, cy + 4, cx + w / 2, cy + 44)
        eg = 26 + 4 * np.cos((X[sl] - cx) / 14 * math.pi) * np.clip(1 - np.abs(Y[sl] - cy - 22) / 18, 0, 1)
        self.put(sl, np.where((np.abs(Y[sl] - cy - 22) < 18) & (np.abs(X[sl] - cx) < w / 2 - 30), eg, 0), 4)
        for side in (-1, 1):
            self.volute(cx + side * (w / 2 - 30), cy + 34, min(40, w * 0.2), sgn=side)

    def volute(self, cx, cy, R, turns=2.6, sgn=1):
        th = np.linspace(0, turns * 2 * math.pi, 220); r = R * np.exp(-th / (turns * 2 * math.pi) * 1.6)
        pts = np.c_[cx + sgn * r * np.cos(th + math.pi / 2), cy - r * np.sin(th + math.pi / 2)]
        sl = self.box(cx - R, cy - R, cx + R, cy + R, 6)
        d, a = seg_dist(self.X[sl], self.Y[sl], pts)
        disc = 30 * dome(np.hypot(self.X[sl] - cx, self.Y[sl] - cy), R * 1.05)
        self.put(sl, disc + 7 * np.exp(-(d / (2.2 + 2.0 * (1 - a))) ** 2) - 3 * np.exp(-((d - 4) / 2.2) ** 2), 3)

    def stamp(self, field, mask, x0, y0, scale, feather=60):
        # another model's height field (and its mask) placed with its top left at (x0, y0), scaled; it fades into the
        # wall over its outer `feather` px (so its cut-off edges sink in) and goes in with the smooth max
        h, w = field.shape
        W_, H_ = w * scale, h * scale
        sl = self.box(x0, y0, x0 + W_, y0 + H_)
        X, Y = self.X[sl], self.Y[sl]
        fx = np.clip((X - x0) / scale, 0, w - 1.001); fy = np.clip((Y - y0) / scale, 0, h - 1.001)
        i, j = fy.astype(int), fx.astype(int); ty, tx = fy - i, fx - j
        bil = lambda a: (a[i, j] * (1 - tx) + a[i, j + 1] * tx) * (1 - ty) + (a[i + 1, j] * (1 - tx) + a[i + 1, j + 1] * tx) * ty
        hv, mv = bil(field), bil(mask)
        e = np.minimum(np.minimum(X - x0, x0 + W_ - X), np.minimum(Y - y0, y0 + H_ - Y))
        # a ragged edge: the fade's start wanders by up to one feather, so the panel's carving dissolves into the wall
        # in irregular bays instead of a straight cut
        rag = 0.5 + 0.5 * (np.sin(X / 97 + 1.7) * np.cos(Y / 83 + 0.4) * 0.6 + np.sin((X - Y) / 41 + 2.2) * 0.4)
        fade = np.clip((e - feather * rag) / feather, 0, 1) ** 1.2
        # only what stands out of its own wall comes (its wall's unevenness and cracks stay behind), so its rectangle
        # never shows: no plate, no change of finish at its edge
        hh = (np.clip(hv - 1.5, 0, None) * fade).astype(F32)
        self.Hf[sl] = np.where(hh > 0, smax(self.Hf[sl], hh, 4.0), self.Hf[sl])
        self.M[sl] = np.maximum(self.M[sl], np.clip(hh / 3.0, 0, 1))


def render_clay(Hf, out_png, ref_w, ref_h, res_w, light=(-0.55, 0.62, 1.6), key=1.32, fill=0.62, mesh_max=1200):
    """Plain grey clay of a height field (px over the wall) with the hero light, orthographic, straight on (Blender)."""
    import bpy, os
    step = max(1, int(math.ceil(max(Hf.shape) / mesh_max)))
    Hm = Hf[::step, ::step]; ny, nx = Hm.shape
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene; U = 0.01
    gx, gy = np.meshgrid((np.linspace(0, ref_w, nx) - ref_w / 2) * U, (ref_h / 2 - np.linspace(0, ref_h, ny)) * U)
    V = np.stack([gx, gy, Hm * U], -1).reshape(-1, 3).astype(np.float32)
    r_, c_ = np.meshgrid(np.arange(ny - 1), np.arange(nx - 1), indexing='ij')
    a = r_ * nx + c_; Fc = np.stack([a, a + nx, a + nx + 1, a + 1], -1).reshape(-1, 4).astype(np.int32)
    me = bpy.data.meshes.new('Wall'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
    me.loops.add(Fc.size); me.loops.foreach_set('vertex_index', Fc.ravel())
    me.polygons.add(len(Fc)); me.polygons.foreach_set('loop_start', np.arange(0, Fc.size, 4, dtype=np.int32))
    me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(Fc), bool))
    ob = bpy.data.objects.new('Wall', me); scene.collection.objects.link(ob)
    mat = bpy.data.materials.new('Clay'); mat.use_nodes = True
    b = mat.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0.62, 0.6, 0.57, 1); b.inputs['Roughness'].default_value = 0.85
    me.materials.append(mat)
    sun = bpy.data.lights.new('Sun', 'SUN'); sun.energy = 2.4 * key; sun.angle = math.radians(10)
    so = bpy.data.objects.new('Sun', sun); scene.collection.objects.link(so)
    d = np.array(light, float); d /= np.linalg.norm(d); d = -d
    so.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(-d[0], d[1]))
    w = bpy.data.worlds.new('W'); scene.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.5 * fill,) * 3 + (1,)
    cd = bpy.data.cameras.new('Cam'); cd.type = 'ORTHO'; cd.ortho_scale = max(ref_w, ref_h) * U
    cam = bpy.data.objects.new('Cam', cd); scene.collection.objects.link(cam); cam.location = (0, 0, 8); scene.camera = cam
    r = scene.render
    r.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in r.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
    for k, v in (('taa_render_samples', 32), ('use_shadows', True), ('use_raytracing', True)):
        if hasattr(scene.eevee, k):
            try: setattr(scene.eevee, k, v)
            except Exception: pass
    scene.view_settings.view_transform = 'Standard'
    r.resolution_x, r.resolution_y = res_w, int(round(res_w * ref_h / ref_w)); r.resolution_percentage = 100
    r.image_settings.file_format = 'PNG'; r.filepath = out_png
    bpy.ops.render.render(write_still=True)


def head_from_depth(C, hd, box, cut=0.36, z0=10.0, zmax=72.0, fade=(45, 45, 0, 40)):
    """A head's depth (make_face_depth.py: 0..1 over `box` = x0, y0, x1, y1 px, 1 = nearest) into the canvas: its own
    silhouette (depth above `cut`), scaled to zmax px over a z0 base, a soft rise at its edge, and faded over
    `fade` px (left, top, right, bottom) where the box cuts the hair or the shoulder."""
    sl = C.box(*box)
    X, Y = C.X[sl], C.Y[sl]
    fy = np.clip((Y - box[1]) / (box[3] - box[1]) * (hd.shape[0] - 1), 0, hd.shape[0] - 1.001)
    fx = np.clip((X - box[0]) / (box[2] - box[0]) * (hd.shape[1] - 1), 0, hd.shape[1] - 1.001)
    yy, xx = fy.astype(int), fx.astype(int); ty, tx = fy - yy, fx - xx
    dv = (hd[yy, xx] * (1 - tx) + hd[yy, xx + 1] * tx) * (1 - ty) + (hd[yy + 1, xx] * (1 - tx) + hd[yy + 1, xx + 1] * tx) * ty
    head = dv > cut
    rel = np.clip((dv - cut) / (1 - cut), 0, 1)
    f = np.ones_like(X)
    for k, e in zip(range(4), ((X - box[0]), (Y - box[1]), (box[2] - X), (box[3] - Y))):
        if fade[k] > 0: f = f * np.clip(e / fade[k], 0, 1) ** 1.5
    z = (z0 + zmax * rel ** 0.9) * C.pillow(head, 5, 0.5) * f
    C.put(sl, np.where(head, z, 0), 4)


def arch(C, cx, cy, r0, r1, a0, a1):                  # an arch's moulded band (angles in radians, 0 = right, y down)
    sl = C.box(cx - r1 - 4, cy - r1 - 4, cx + r1 + 4, cy + r1 + 4)
    X, Y = C.X[sl], C.Y[sl]
    r = np.hypot(X - cx, Y - cy); a = np.arctan2(Y - cy, X - cx)
    inside = (r > r0) & (r < r1) & (a > a0) & (a < a1)
    u = (r - r0) / (r1 - r0)
    z = 26 + 6 * np.sin(u * math.pi) - 3 * np.exp(-((u - 0.33) / 0.04) ** 2) - 3 * np.exp(-((u - 0.66) / 0.04) ** 2)
    C.put(sl, np.where(inside, z, 0), 3)
