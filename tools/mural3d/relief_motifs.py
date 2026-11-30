# The contact column's relief motifs, modelled in Blender (bpy + numpy meshes) and rendered straight down as height
# sprites (Cycles, CPU, orthographic; R = height, G = coverage; 1 BU = 1 texel, x right, y DOWN the wall, z out),
# into work/story2/sprites/NAME.npz ({h float16, m float16, origin}) + NAME_clay.png:
#   olive_tree_a/b   a gnarled trunk of twisted strands with subtle twisting bark, 3-5 twisting branches forking into
#                    twigs, ~140 narrow lanceolate olive leaves (midrib groove, arch, slight twist) clustered at the
#                    twig tips, a few olives; roots sinking into the band floor. ~520 tall x 850-950 wide.
#                    (the crown's forks filleted: a ball closing of the height in each crotch, close_ball)
#   owl              Athena's little owl, front-facing on a short olive branch: egg body with feather scallops, round
#                    head, big ringed eyes with domed pupils, brows, beak; folded wings of separate feathers laid as
#                    shingles (scalloped coverts over four broad secondaries over five fanned primaries whose round tips
#                    step out along the wing's curved outer edge); slim toes with small hooked claws.
#   laurel_spray_a/b/c   curving stems with paired broad laurel leaves and berries, 600 / 480 / 370 long
#   olive_sprig_a/b      loose olive sprigs, 320 / 240 long: a gently curving stem, few alternate leaves at varied
#                        angles and lengths, a side twig, olives on short stalks
#   olive_branch_long    one long olive branch (~820) to arc along the band: twigs with loose leaf clusters, olives
#   laurel_wreath_half   the lower half of a laurel wreath (~440 wide), tied at the bottom (its origin)
# Plaster look (bas-relief): every part is round in section and squashed in z; after the render each sprite gets a
# fillet (a soft skirt of blurred height under every edge: no vertical steps, no dark contour) and a faint smoothing.
# Run: /Applications/Blender.app/Contents/MacOS/Blender -b -P mural3d/relief_motifs.py   [ONLY=owl,olive_tree_a]
import os, sys, time, math, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.dirname(HERE)]
import bpy, mathutils, numpy as np
import parts as P

TOOLS = os.path.dirname(HERE)
OUT = os.path.join(TOOLS, 'work', 'story2', 'sprites'); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene
t0 = time.time()
F32 = np.float32
ONLY = [s for s in os.environ.get('ONLY', '').split(',') if s]
SPP = int(os.environ.get('SPP', 16))

# ================================================================================================ geometry builders
def frames(pts):
    """Parallel-transport frames along a polyline (T, N, B); N starts as the wall normal (+z)."""
    T = np.gradient(pts, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
    N = np.zeros_like(T); z = np.array([0, 0, 1.0])
    n0 = z - T[0] * T[0].dot(z)
    if np.linalg.norm(n0) < 1e-6: n0 = np.array([1.0, 0, 0]) - T[0] * T[0][0]
    N[0] = n0 / np.linalg.norm(n0)
    for i in range(1, len(T)):
        b = np.cross(T[i - 1], T[i]); bl = np.linalg.norm(b)
        if bl < 1e-9: N[i] = N[i - 1]; continue
        b /= bl; ang = math.acos(max(-1.0, min(1.0, T[i - 1].dot(T[i]))))
        n = N[i - 1]
        N[i] = n * math.cos(ang) + np.cross(b, n) * math.sin(ang) + b * b.dot(n) * (1 - math.cos(ang))
        N[i] -= T[i] * T[i].dot(N[i]); N[i] /= np.linalg.norm(N[i])
    return T, N, np.cross(T, N)

def resample(pts, step):
    pts = np.asarray(pts, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    n = max(4, int(d[-1] / step) + 1); s = np.linspace(0, d[-1], n)
    return np.stack([np.interp(s, d, pts[:, k]) for k in range(pts.shape[1])], 1)

def sweep(pts, r, nrad=28, zsq=1.0, disp=None, cap=True, step=2.0):
    """A closed tube along pts (n, 3) (radius r: scalar, per point, or a function of 0..1); its section is squashed
    in z by zsq (bas-relief). cap: a round (hemispherical) tip. disp(s, a, r) -> a radius factor (bark, knots).
    Returns (V, F)."""
    pts = resample(pts, step); n = len(pts)
    q = np.linspace(0, 1, n)
    rr = r(q) if callable(r) else np.broadcast_to(np.interp(q, np.linspace(0, 1, np.size(r)), np.atleast_1d(r)) if np.size(r) > 1 else float(r), (n,)).astype(float)
    rr = np.array(rr, float)
    if cap:
        T = pts[-1] - pts[-2]; T /= np.linalg.norm(T); re = rr[-1]
        ph = np.linspace(0, math.pi / 2, 7)[1:]
        pts = np.vstack([pts, pts[-1] + T * re * np.sin(ph)[:, None]]); rr = np.r_[rr, re * np.cos(ph) + 1e-3]
    T, N, B = frames(pts)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    a = np.linspace(0, 2 * math.pi, nrad, endpoint=False)
    R = rr[:, None] * np.ones_like(a)[None, :]
    if disp is not None: R = R * disp(s[:, None], a[None, :], rr[:, None])
    off = np.cos(a)[None, :, None] * N[:, None, :] + np.sin(a)[None, :, None] * B[:, None, :]
    off[..., 2] *= zsq
    V = pts[:, None, :] + R[..., None] * off
    m = len(pts); idx = np.arange(m * nrad).reshape(m, nrad)
    j1 = np.roll(idx, -1, axis=1)
    F = np.stack([idx[:-1].ravel(), idx[1:].ravel(), j1[1:].ravel(), j1[:-1].ravel()], 1)
    return V.reshape(-1, 3), F

def ellipsoid(cx, cy, cz, rx, ry, rz, ang=0.0, nu=20, nv=14):
    th = np.linspace(0, 2 * math.pi, nu)[:, None]; ph = np.linspace(0, math.pi / 2, nv)[None, :]
    x = rx * np.cos(th) * np.cos(ph); y = ry * np.sin(th) * np.cos(ph); z = rz * np.sin(ph) * np.ones_like(th)
    c, s_ = math.cos(ang), math.sin(ang)
    return np.stack([cx + x * c - y * s_, cy + x * s_ + y * c, cz + z], -1)

def patch(fn, x0, x1, y0, y1, step=1.0, floor=-0.6):
    """A surface z = fn(X, Y) over a box (a grid mesh); outside the shape (fn <= 0) it drops below the wall."""
    X = np.arange(x0, x1 + step, step)[None, :]; Y = np.arange(y0, y1 + step, step)[:, None]
    Z = fn(X * np.ones_like(Y), Y * np.ones_like(X))
    Z = np.where(Z > 0, Z, floor)
    return np.stack([X * np.ones_like(Y), Y * np.ones_like(X), Z], -1).astype(F32)

def xform(V, x, y, z=0.0, ang=0.0, flip=False, scale=1.0):
    V = np.array(V, float)
    if flip: V[..., 1] *= -1
    c, s_ = math.cos(ang), math.sin(ang)
    X = V[..., 0] * c - V[..., 1] * s_; Y = V[..., 0] * s_ + V[..., 1] * c
    V[..., 0] = X * scale + x; V[..., 1] = Y * scale + y; V[..., 2] = V[..., 2] * scale + z
    return V

def leaf_grid(L, W, kind='olive', th=None, groove=None, arch=None, droop=None, twist=0.0, bend=0.0, nu=26, nt=15, z0=0.0):
    """One leaf along +x from its base at the origin (local z from 0): lanceolate (olive) or elliptic (laurel); a
    domed section with a soft midrib groove, an arched spine whose tip sinks back toward the wall, a slight twist."""
    u = np.linspace(0, 1, nu)[:, None]; tt = np.linspace(-1, 1, nt)[None, :]
    if kind == 'olive':
        shape = np.sin(math.pi * np.clip(u, 0, 1) ** 0.9) ** 0.7 * (1 - 0.35 * u ** 3)
        th = 3.0 if th is None else th; groove = 0.9 if groove is None else groove
        arch = 2.5 if arch is None else arch; droop = 4.0 if droop is None else droop
    else:                                                      # laurel: widest ~ 40 %, acute tip, cuneate base
        shape = np.sin(math.pi * np.clip(u, 0, 1) ** 0.72) ** 0.8
        th = 4.6 if th is None else th; groove = 1.6 if groove is None else groove
        arch = 4.0 if arch is None else arch; droop = 6.0 if droop is None else droop
    hw = 0.5 * W * shape + 0.6
    x = u * L * np.ones_like(tt)
    y = tt * hw + bend * L * (u * u - u) * 0.5
    sec = np.clip(1 - tt ** 2, 0, 1) ** 0.7
    zb = z0 * (1 - 0.55 * u) * (0.12 + 0.88 * np.clip(1 - tt ** 2, 0, 1) ** 0.5)   # the margins sink to the wall
    z = zb + th * sec * (shape ** 0.35) - groove * np.exp(-(tt / 0.17) ** 2) * np.sin(math.pi * np.clip(u * 1.05, 0, 1)) ** 0.6
    z = z + 0.35 * th * tt ** 2 * shape                       # the margins turn up a touch (a soft V)
    z = z + arch * np.sin(math.pi * u) * (0.4 + 0.6 * sec) - droop * u ** 2 * sec + twist * tt * hw * u
    z = np.maximum(z, 0.15 * zb)
    return np.stack([x, y, z], -1)

# ================================================================================================ render + finish
def gblur(a, sigma):
    """~Gaussian blur (3 box passes, zero outside)."""
    if sigma <= 0.3: return a
    w = math.sqrt(4 * sigma * sigma + 1); r = max(1, int(round((w - 1) / 2)))
    a = a.astype(np.float64)
    for _ in range(3):
        for ax in (0, 1):
            pad = [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)]
            c = np.cumsum(np.pad(a, pad), axis=ax)
            a = ((c[2 * r + 1:] - c[:-2 * r - 1]) if ax == 0 else (c[:, 2 * r + 1:] - c[:, :-2 * r - 1])) / (2 * r + 1)
    return a.astype(F32)

FILLET = ((2.0, 0.8), (5.5, 0.5), (13.0, 0.27))
SLOPE = float(os.environ.get('SLOPE', 1.25))
def slope_limit(h, slope):
    """Cone dilation: f = max over y of h(y) - slope * |x - y| (8-neighbour steps): no edge falls steeper than slope."""
    f = h.copy(); n = int(math.ceil(h.max() / slope)) + 2; d2 = slope * math.sqrt(2)
    for _ in range(n):
        g = f.copy()
        for dy, dx, d in ((0, 1, slope), (0, -1, slope), (1, 0, slope), (-1, 0, slope), (1, 1, d2), (1, -1, d2), (-1, 1, d2), (-1, -1, d2)):
            sh = np.full_like(f, -1e9)
            sh[max(dy, 0):f.shape[0] + min(dy, 0), max(dx, 0):f.shape[1] + min(dx, 0)] = f[max(-dy, 0):f.shape[0] + min(-dy, 0), max(-dx, 0):f.shape[1] + min(-dx, 0)]
            np.maximum(g, sh - d, out=g)
        if np.array_equal(g, f): break
        f = g
    return f

def fillet(h, spec=FILLET, smooth=0.8, slope=None):
    """A soft fillet at the foot of every edge: a slope limit (a chamfer on the low side of every step: into the wall,
    onto a lower leaf), rounded by blurs, so every edge rises softly; the tops keep their shape."""
    slope = SLOPE if slope is None else slope
    c = gblur(slope_limit(h, slope), 3.0)
    w = P.smoothstep(2.0, 5.0, c - h)                    # only real steps get a skirt: grooves, fissures stay sharp
    f = h + w * np.clip(c - h, 0, None)
    for s, k in spec:
        g = k * gblur(h, s); f = np.maximum(f, h + P.smoothstep(2.0, 5.0, g - h) * np.clip(g - h, 0, None))
    return gblur(f, smooth) if smooth else f

def close_ball(h, cx, cy, R, rb):
    """A rounded fillet in the crotch of a fork: a grey closing of h by a ball (radius rb texels) inside a soft disc
    (centre (cx, cy) in array px, radius R): the crease between two tubes that meet fills with a smooth web."""
    H_, W_ = h.shape; m = int(R + 2 * rb + 2)
    y0, y1 = max(0, int(cy) - m), min(H_, int(cy) + m); x0, x1 = max(0, int(cx) - m), min(W_, int(cx) + m)
    c = h[y0:y1, x0:x1].astype(np.float32); r = int(rb)
    offs = [(dy, dx, math.sqrt(max(rb * rb - dy * dy - dx * dx, 0.0)) - rb) for dy in range(-r, r + 1) for dx in range(-r, r + 1) if dy * dy + dx * dx <= rb * rb]
    Q = np.pad(c, r, mode='edge'); D = np.full_like(c, -1e9)
    for dy, dx, b in offs: np.maximum(D, Q[r + dy:r + dy + c.shape[0], r + dx:r + dx + c.shape[1]] + b, out=D)
    Q = np.pad(D, r, mode='edge'); E = np.full_like(c, 1e9)
    for dy, dx, b in offs: np.minimum(E, Q[r + dy:r + dy + c.shape[0], r + dx:r + dx + c.shape[1]] - b, out=E)
    yy, xx = np.mgrid[y0:y1, x0:x1]; w = np.clip((R - np.hypot(xx - cx, yy - cy)) / (0.4 * R), 0, 1)
    w = w * w * (3 - 2 * w)
    out = h.copy(); out[y0:y1, x0:x1] = c + w * np.clip(E - c, 0, None)
    return out

def render(name, parts, pad=44, spp=SPP, zmax=None, spec=FILLET, closes=()):
    ob = P.join_parts(name, parts)
    ob.users_collection[0].objects.unlink(ob); SC.collection.objects.link(ob)
    V = np.empty(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', V); V = V.reshape(-1, 3)
    vis = V[:, 2] > 0.2
    x0, y0 = np.floor(V[vis, :2].min(0)) - pad; x1, y1 = np.ceil(V[vis, :2].max(0)) + pad
    w, h = int(x1 - x0), int(y1 - y0)
    sc = SC; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.cycles.samples = spp; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False
    sc.cycles.max_bounces = 0; sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 1.0
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    if sc.world is None: sc.world = bpy.data.worlds.new('W')
    sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1)
    cam = bpy.data.objects.get('SCam')
    if cam is None:
        cd = bpy.data.cameras.new('SCam'); cd.type = 'ORTHO'; cam = bpy.data.objects.new('SCam', cd); SC.collection.objects.link(cam)
    cam.data.ortho_scale = max(w, h); cam.data.sensor_fit = 'AUTO'; cam.data.clip_start = 1; cam.data.clip_end = 5000
    cam.location = (x0 + w / 2, y0 + h / 2, 2000); cam.rotation_euler = (0, 0, 0); SC.camera = cam
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
    path = os.path.join(OUT, '_tmp_%s.exr' % name); sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(path, check_existing=False)
    px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px); bpy.data.images.remove(img); os.remove(path)
    px = px.reshape(h, w, 4)                    # (row 0 = the image's bottom = low y = the top of the part)
    raw = np.clip(px[..., 0], 0, None)
    for (cx, cy, R, rb) in closes:              # (motif x, y -> array col, row: row = y - y0)
        raw = close_ball(raw, cx - x0, cy - y0, R, rb)
    if zmax: raw = np.where(raw > zmax * 0.8, zmax * 0.8 + (raw - zmax * 0.8) * 0.5, raw)
    hgt = fillet(raw, spec)
    m = np.clip(np.maximum(np.clip(px[..., 1], 0, 1) * (raw > 0.3), hgt / 3.0), 0, 1)
    np.savez(os.path.join(OUT, name + '.npz'), h=hgt.astype(np.float16), m=m.astype(np.float16), origin=np.array([x0, y0]))
    bpy.data.objects.remove(ob)
    print('[%6.1fs] %-15s %4dx%-4d zmax %5.1f  faces %d' % (time.time() - t0, name, w, h, hgt.max(), len(parts)), flush=True)
    return name

# ================================================================================================ bark, leaves, fruit
def bark(seed, amp=0.07, n=7, twist=1.0, knots=0.08):
    r = np.random.default_rng(seed); ph = r.uniform(0, 2 * math.pi, 4)
    def d(s, a, rad):
        lon = np.cos(n * a + twist * s / 38.0 + 0.9 * np.sin(s / 53.0 + ph[0]) + 0.5 * np.sin(2 * a + s / 31 + ph[1]))
        g = -amp * (0.5 + 0.5 * lon) ** 6                                   # narrow fissures between broad ridges
        k = knots * np.exp(-((np.sin(s / 61.0 + ph[2]) - 0.85) / 0.18) ** 2) * (0.5 + 0.5 * np.cos(a - ph[3]))
        return 1 + g + k + 0.025 * np.sin(3 * a + s / 17 + ph[1])
    return d

def leaves_along(path, z_of, rng, out, kind='olive', s0=0.3, gap=17.0, size=(40, 60, 9, 13), spread=(0.45, 0.85),
                 terminal=True, zlift=2.0, pairs=True, jitter=0.12, stagger=0.0):
    """Leaves along the end of a twig (path: (n, 2)), in opposite pairs pointing forward, and a terminal leaf."""
    path = resample(path, 1.5); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]; Ltot = d[-1]
    s = Ltot * s0; side = 1; cnt = 0
    while s < Ltot - 10:
        i = int(np.searchsorted(d, s)); i = min(i, len(path) - 2)
        tdir = path[i + 1] - path[i]; ta = math.atan2(tdir[1], tdir[0])
        q = s / Ltot
        for sd in ((-1, 1) if pairs else (side,)):
            if stagger and sd > 0:                                         # the pair's second leaf a little further on
                j = min(int(np.searchsorted(d, s + stagger * gap)), len(path) - 2)
            else: j = i
            L = rng.uniform(size[0], size[1]) * (0.75 + 0.25 * (1 - q * 0.6)); W = rng.uniform(size[2], size[3])
            ang = ta + sd * rng.uniform(*spread) + rng.normal(0, jitter)
            G = leaf_grid(L, W, kind, twist=rng.normal(0, 0.12), bend=rng.normal(0, 0.18) * sd, z0=z_of(q) + zlift + rng.uniform(0, 2.5))
            out.append(xform(G, path[j, 0], path[j, 1], 0, ang).astype(F32)); cnt += 1
        side = -side
        s += gap * rng.uniform(0.8, 1.2)
    if terminal:
        tdir = path[-1] - path[-4]; ta = math.atan2(tdir[1], tdir[0])
        L = rng.uniform(size[0], size[1]) * 0.95; W = rng.uniform(size[2], size[3])
        G = leaf_grid(L, W, kind, twist=rng.normal(0, 0.1), bend=rng.normal(0, 0.15), z0=z_of(1.0) + zlift + 1.5)
        out.append(xform(G, path[-1, 0] - math.cos(ta) * 4, path[-1, 1] - math.sin(ta) * 4, 0, ta + rng.normal(0, 0.1)).astype(F32)); cnt += 1
    return cnt

def fruit(x, y, z, rx, ry, rz, ang, out, stalk=None):
    out.append(ellipsoid(x, y, z, rx, ry, rz, ang).astype(F32))
    if stalk is not None:
        out.append(sweep(np.array([[stalk[0], stalk[1], z + rz * 0.3], [x, y, z + rz * 0.4]]), 1.4, nrad=10, cap=False, step=1.0))

# ================================================================================================ the olive tree
ZSQ = 1.7                                        # branches: half-buried tubes, their section stretched out of the wall

def foliage(pth, rng, parts, z, n_tw=3, reach=1.0, side0=1):
    """Olive foliage at a branch end (pth: the branch's 2D path): 2-4 twiglets leave the last ~80 texels of the
    branch on alternate sides, each with alternate olive leaves pointing forward and one at its tip; the branch end
    carries leaves too."""
    pth = resample(pth, 1.5); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pth, axis=0), axis=1))]
    cnt = 0; side = side0
    for k in range(n_tw):
        s = d[-1] - 12 - (80 * reach) * (k + 0.5) / n_tw + rng.uniform(-6, 6); i = int(np.searchsorted(d, max(s, d[-1] * 0.4)))
        i = min(max(i, 3), len(pth) - 4)
        tdir = pth[i + 3] - pth[i - 3]; ta = math.atan2(tdir[1], tdir[0])
        a = ta + side * rng.uniform(0.45, 0.75); L = rng.uniform(55, 82) * reach; bend = -side * rng.uniform(0.1, 0.35)
        ctrl = np.array([pth[i], pth[i] + L * 0.5 * np.array([math.cos(a), math.sin(a)]),
                         pth[i] + L * np.array([math.cos(a + bend * 0.5), math.sin(a + bend * 0.5)]) + L * 0.15 * np.array([math.cos(a + bend), math.sin(a + bend)])])
        tw = P.catmull(ctrl, 10)
        parts.append(sweep(np.c_[tw, np.full(len(tw), z * 0.35)], np.linspace(3.4, 1.8, len(tw)), nrad=14, zsq=ZSQ, cap=True, step=1.5))
        cnt += leaves_along(tw, lambda q: z, rng, parts, 'olive', s0=0.22, gap=17, size=(42, 57, 9.5, 12.5), spread=(0.42, 0.7), zlift=0.5, pairs=False)
        side = -side
    end = pth[int(len(pth) * 0.8):]
    cnt += leaves_along(end, lambda q: z, rng, parts, 'olive', s0=0.15, gap=15, size=(44, 58, 9.5, 12.5), spread=(0.4, 0.65), zlift=0.5, pairs=False)
    return cnt

def trunk(seed, axis_ctrl, parts, turns=0.6, knot=None, roots=((-1, 170, 15, 0.0), (-1, 100, 11, 0.7), (1, 180, 16, 0.2), (1, 105, 11, 0.8), (0.3, 50, 9, 1.0))):
    """A gnarled olive trunk: a core with two strands twisting up round it as ridges (a torsion of ~ half a turn),
    flaring at the foot into roots that run out along the floor and dive into it; twisting bark fissures, knots."""
    rng = np.random.default_rng(seed)
    ax = resample(P.catmull(np.array(axis_ctrl, float), 20), 2.0); n = len(ax); s = np.linspace(0, 1, n)[:, None]
    foot = P.smoothstep(0.02, 0.2, s)                                   # the base dives into the floor, on its roots
    rc = 25 - 7 * s + 5 * np.exp(-s / 0.1)
    zc = -38 + 56 * foot
    parts.append(sweep(np.c_[ax, zc], rc.ravel(), nrad=56, zsq=1.75, disp=bark(seed, amp=0.11, n=7, twist=1.3, knots=0.06), cap=True))
    tg = np.gradient(ax, axis=0); nrm = np.c_[-tg[:, 1], tg[:, 0]] / np.linalg.norm(tg, axis=1, keepdims=True)
    for k in range(2):
        th = math.pi * k + 0.5 + rng.uniform(-0.2, 0.2) + 2 * math.pi * turns * s
        off = rc * 0.55
        xy = ax + nrm * (off * np.sin(th))
        st = np.c_[xy, zc + 4 + 0.5 * rc * np.cos(th)]
        rr = rc * 0.62 * (0.9 + 0.1 * np.sin(th * 2 + 1))
        parts.append(sweep(st, rr.ravel(), nrad=44, zsq=1.75, disp=bark(seed + 7 + k, amp=0.1, n=4, twist=1.8, knots=0.1), cap=True))
    if knot is not None:                                                  # a burl: a swollen lump on the trunk's side,
        q, side, R = knot                                                 # its bark wrapped round it in rings
        i = int(q * (n - 1)); nr = nrm[i] * side
        bc = ax[i] + nr * rc[i, 0] * 0.38; ri = rc[i, 0]; z0 = zc[i, 0]
        def burl_z(X, Y):
            px, py = X - ax[i, 0], Y - ax[i, 1]
            lat = px * nrm[i, 0] + py * nrm[i, 1]                         # across the trunk (its axis locally straight)
            top = z0 + 1.75 * np.sqrt(np.clip(ri * ri - lat * lat, 0, None))   # the trunk's surface
            rr_ = np.hypot(X - bc[0], (Y - bc[1]) * 0.8)                   # (a little taller than wide)
            dome = 13.0 * np.clip(1 - (rr_ / R) ** 2, 0, 1) ** 0.75
            eye = -4.0 * np.exp(-(rr_ / (0.22 * R)) ** 2)                 # the knot's eye: a small dimple, a ring round it
            eye += 1.8 * np.exp(-((rr_ - 0.32 * R) / (0.07 * R)) ** 2)
            ph = rr_ / (0.2 * R)                                          # bark rings round the burl, fading out
            ring = 1.7 * np.cos(2 * math.pi * ph) * np.exp(-((rr_ - 1.15 * R) / (0.55 * R)) ** 2) * (rr_ > 0.75 * R)
            z = top + 3.0 + 1.25 * dome + (eye * (rr_ < 0.6 * R)) + ring
            return np.where((np.abs(lat) < ri * 0.92) & (rr_ < 1.9 * R), z, -1.0)
        parts.append(patch(burl_z, bc[0] - 2 * R - 4, bc[0] + 2 * R + 4, bc[1] - 2.4 * R - 4, bc[1] + 2.4 * R + 4, step=1.0))
    for k, (sg, L, r0, ys) in enumerate(roots):
        # a root: out of the trunk's foot, sweeping down and out along the floor in a soft S, diving as it goes
        x0 = ax[0, 0] + sg * 8; w1 = rng.normal(0, 7); w2 = rng.normal(0, 6)
        c = np.array([(x0, -42), (x0 + sg * L * 0.3, -20 + w1), (x0 + sg * L * 0.62, -6 - 8 * ys + w2), (x0 + sg * L, 4 - 4 * ys)])
        pth = resample(P.catmull(c, 16), 2.0); q = np.linspace(0, 1, len(pth))
        zs = 8 * (1 - q) - 15 * q ** 1.4                                    # it dives: its visible width fades out
        parts.append(sweep(np.c_[pth, zs], r0 * (1 - 0.4 * q) + 1.5, nrad=32, zsq=1.5, disp=bark(seed + 20 + k, amp=0.08, n=3), cap=True))

def olive_tree(name, seed, spec):
    rng = np.random.default_rng(seed)
    parts = []
    trunk(seed, spec['trunk_axis'], parts, **spec.get('trunk', {}))
    nleaf = 0; nspr = 0; no = 0; jit = np.random.default_rng(seed + 1)
    for (ctrl, r0, r1, z0, z1, ntw) in spec['branches']:
        c = np.array(ctrl, float); c[1:-1] += jit.normal(0, 8, (len(c) - 2, 2))
        pth = resample(P.catmull(c, 16), 2.0); q = np.linspace(0, 1, len(pth))
        z = z0 + (z1 - z0) * q ** 0.7 + 1.5 * np.sin(q * 5 + rng.uniform(0, 6))
        rr = r0 + (r1 - r0) * q ** 0.6
        dsp = bark(int(rng.integers(1e6)), amp=0.1, n=5, twist=1.2, knots=0.07) if r0 > 8 else None
        parts.append(sweep(np.c_[pth, z], rr, nrad=36 if r0 > 8 else 22, zsq=ZSQ, disp=dsp, cap=True))
        if ntw:
            nleaf += foliage(pth, rng, parts, z1 + r1 * ZSQ * 0.55 + 2, n_tw=ntw, side0=1 if nspr % 2 else -1); nspr += 1
            if nspr % 3 == 2:                                                    # a few olives hanging under the spray
                tdir = pth[-1] - pth[-12]; tdir /= np.linalg.norm(tdir)
                nrm = np.array([-tdir[1], tdir[0]])
                if nrm[1] < 0: nrm = -nrm
                base = pth[-22]
                for j in range(3 if nspr % 2 else 2):
                    cc = base + nrm * (22 + (6, 0, 9)[j]) + tdir * (25 * j - 14)
                    fruit(cc[0], cc[1], 10.0, 7.6, 10.0, 9.0, math.atan2(nrm[1], nrm[0]) - math.pi / 2, parts, stalk=base); no += 1
    print('  %s: %d branches, %d sprays, %d leaves, %d olives' % (name, len(spec['branches']), nspr, nleaf, no))
    return render(name, parts, zmax=80, closes=spec.get('closes', ()))

TREE_A = dict(trunk_axis=[(0, 8), (2, -40), (-14, -100), (6, -160), (-6, -212)], trunk=dict(turns=0.6), branches=[
    # (control points, r0, r1, centre z0, z1, twiglets in the end spray)   y down: the crown is at negative y
    ([(-8, -170), (-62, -222), (-135, -250), (-212, -258), (-290, -282), (-352, -306)], 20, 5.5, 8, 3, 3),
    ([(-135, -250), (-158, -298), (-188, -345), (-212, -392)], 9, 4.0, 6, 3, 3),
    ([(-255, -268), (-285, -240), (-322, -216)], 7, 3.5, 5, 3, 2),
    ([(-14, -205), (-38, -268), (-62, -322), (-92, -372), (-112, -418)], 14, 4.5, 11, 3, 3),
    ([(-4, -212), (18, -270), (8, -330), (30, -392), (24, -436)], 13, 4.5, 13, 3, 3),
    ([(0, -208), (52, -252), (98, -296), (130, -346), (172, -392)], 14, 4.5, 11, 3, 3),
    ([(-2, -186), (68, -222), (150, -236), (232, -254), (300, -266), (362, -290)], 19, 5.5, 8, 3, 3),
    ([(232, -254), (254, -305), (292, -346)], 8, 3.8, 6, 3, 2),
    ([(150, -236), (188, -206), (230, -186)], 7, 3.5, 5, 3, 2),
], closes=[(-4, -196, 78, 13), (-135, -252, 34, 8), (-255, -268, 26, 6), (150, -238, 30, 7), (232, -256, 32, 7)])
TREE_B = dict(trunk_axis=[(0, 8), (-6, -50), (10, -120), (2, -180), (16, -228)],
              trunk=dict(turns=-0.7, roots=((-1, 140, 15, 0.2), (-1, 80, 10, 0.6), (1, 150, 16, 0.1), (1, 90, 11, 0.5))), branches=[
    ([(10, -205), (-50, -250), (-130, -276), (-210, -300), (-282, -322), (-330, -350)], 18, 5.5, 8, 3, 3),
    ([(-130, -276), (-150, -326), (-172, -372), (-188, -410)], 9, 4.0, 6, 3, 3),
    ([(-235, -306), (-262, -262), (-290, -238)], 7, 3.5, 5, 3, 2),
    ([(12, -226), (-4, -296), (-28, -352), (-48, -400), (-60, -440)], 14, 4.5, 12, 3, 3),
    ([(22, -226), (50, -292), (78, -350), (100, -398), (118, -438)], 13, 4.5, 11, 3, 3),
    ([(18, -210), (84, -246), (168, -266), (246, -292), (300, -318), (340, -346)], 18, 5.5, 8, 3, 3),
    ([(168, -266), (210, -232), (250, -212)], 8, 3.8, 6, 3, 2),
    ([(260, -298), (262, -352), (246, -398)], 7, 3.5, 5, 3, 2),
], closes=[(14, -214, 74, 13), (-130, -278, 34, 8), (-235, -306, 26, 6), (168, -268, 30, 7), (258, -298, 28, 6)])

# ================================================================================================ the owl
def smax(a, b, k):
    k = k * np.clip(np.minimum(a, b) / k, 0, 1) + 1e-6
    h = np.clip(k - np.abs(a - b), 0, None); return np.maximum(a, b) + h * h / (4 * k)

def soft_saw(t, rise=0.82):
    """0..1 ramp per period with a soft drop at its end (overlapping feather rows, no vertical step)."""
    f = t - np.floor(t)
    return np.where(f < rise, (f / rise) ** 0.8, 1 - P.smoothstep(rise, 1.0, f))

def owl(name='owl', seed=3):
    rng = np.random.default_rng(seed)
    parts = []
    def body_z(X, Y):
        cy, ry = -150.0, 118.0
        rx = 80.0 * (1 + 0.13 * (Y - cy) / ry)
        e = (X / rx) ** 2 + ((Y - cy) / ry) ** 2
        z = 50.0 * np.clip(1 - e, 0, 1) ** 0.62
        # chest scallops: staggered rows of soft overlapping feather tips (inside the breast, fading out)
        rowh, colw = 17.0, 24.0
        row = np.floor((Y + 214) / rowh); xo = X + (row % 2) * colw / 2
        dx = xo - np.round(xo / colw) * colw
        t = (Y + 214) / rowh + 0.42 * (1 - np.sqrt(np.clip(1 - (dx / (colw * 0.5)) ** 2, 0, 1)))   # U-shaped tips
        sc = soft_saw(t, rise=0.7)
        br = np.clip(1 - (X / 58) ** 2 - ((Y + 126) / 94) ** 2, 0, 1) ** 0.6
        z = z + 3.6 * (sc - 0.5) * br * (Y > -222)
        return z
    def head_z(X, Y):
        cy = -262.0; e = (X / 82) ** 2 + ((Y - cy) / 70) ** 2
        z = 60.0 * np.clip(1 - e, 0, 1) ** 0.5
        # the facial disc: two shallow dishes round the eyes, a soft ridge between them running down to the beak
        for sx in (-1, 1):
            ex, ey = sx * 31.0, -266.0; dr = np.hypot(X - ex, Y - ey)
            z = z - 6.0 * np.exp(-(dr / 30) ** 2)
            ring = 6.5 * np.exp(-((dr - 21.5) / 4.2) ** 2)                # the raised eye ring
            iris = -2.5 * (dr < 19) * P.smoothstep(19, 16, dr)
            pupil = 7.5 * np.sqrt(np.clip(1 - (dr / 11.5) ** 2, 0, 1))   # a domed pupil
            z = z + (ring + iris + pupil) * (e < 1)
            # the brow: a short soft ridge over each eye, sweeping up and out from the beak
            bx = (X - sx * 8) * sx; by = Y + 289 - 0.012 * (bx - 6) ** 2 * 0 + 0.18 * bx
            brow = np.exp(-(by / 4.2) ** 2) * P.smoothstep(-2, 6, bx) * P.smoothstep(64, 40, bx)
            z = z + 5.0 * brow * (e < 1)
        ridge = np.exp(-(X / 7.0) ** 2) * P.smoothstep(-300, -282, Y) * P.smoothstep(-240, -258, Y)
        z = z + 3.0 * ridge * (e < 1)
        # the beak: a small hooked teardrop pointing down
        bq = (X / (7.5 * np.clip(1 - (Y + 255) / 26, 0.05, 1))) ** 2 + ((Y + 250) / 13) ** 2
        z = np.maximum(z, (z + 9.0 * np.clip(1 - bq, 0, 1) ** 0.5) * (bq < 1) + z * (bq >= 1))
        # crown feathers: fine soft scallop rows on the top of the head
        rowh, colw = 9.0, 12.0
        row = np.floor((Y + 332) / rowh); xo = X + (row % 2) * colw / 2
        dx = xo - np.round(xo / colw) * colw
        sc = soft_saw((Y + 332) / rowh - 0.02 * dx * dx)
        crown = P.smoothstep(-298, -318, Y) * (e < 0.92)
        return z + 1.6 * (sc - 0.5) * crown
    def body_bare(X, Y):
        cy, ry = -150.0, 118.0
        rx = 80.0 * (1 + 0.13 * (Y - cy) / ry)
        return 50.0 * np.clip(1 - (X / rx) ** 2 - ((Y - cy) / ry) ** 2, 0, 1) ** 0.62
    def feather(X, Y, root, tip, w, amp):
        """One feather: a long vane from root to a round tip, domed across, a raised shaft (rachis) down its middle.
        Returns (inside, height over the wing's surface)."""
        rx_, ry_ = root; dx, dy = tip[0] - rx_, tip[1] - ry_; Lf = math.hypot(dx, dy); ux, uy = dx / Lf, dy / Lf
        a = ((X - rx_) * ux + (Y - ry_) * uy) / Lf                       # 0 root .. 1 tip
        c = -(X - rx_) * uy + (Y - ry_) * ux                              # texels across
        tr = min(w * 1.1, 0.3 * Lf) / Lf                                  # the round tip's length (of the feather)
        wa = w * np.clip(a / 0.12, 0.05, 1) ** 0.5
        al = np.clip((a - (1 - tr)) / tr, 0, None)
        r2 = (c / wa) ** 2 + al ** 2
        inside = (a > 0) & (r2 < 1)
        prof = amp * np.clip(1 - r2, 0, 1) ** 0.35
        shaft = 1.2 * np.exp(-(c / (0.1 * w)) ** 2) * P.smoothstep(0.02, 0.12, a) * P.smoothstep(1 - 0.4 * tr, 1 - 1.4 * tr, a)
        barbs = 0.35 * np.cos((a * Lf - 0.8 * np.abs(c)) / 2.6) * np.clip(np.abs(c) / w, 0, 1) * (a < 1 - tr)   # faint barbs, angled out
        return inside, prof + shaft + barbs
    # (the right wing; the left one mirrored) primaries: five long feathers down the outer edge, the upper (outer) one
    # lying over the next, their round tips stepping out along a curved edge; secondaries: four broad feathers over them,
    # their round tips in a row; coverts: a shoulder of small scalloped feathers over all
    PRIM = [((66, -212), (113, -128)), ((63, -200), (110, -101)), ((60, -188), (101, -77)), ((56, -176), (87, -56)), ((52, -164), (69, -38))]
    SEC = [((48, -190), (47, -110)), ((58, -192), (59, -116)), ((68, -194), (71, -123)), ((78, -196), (84, -132))]
    def wing_z(X, Y, sx):
        Xl = X * sx
        dome = 30.0 * np.clip(1 - ((Xl - 45) / 70) ** 2, 0, 1) ** 1.3 * P.smoothstep(-14, -70, Y) * P.smoothstep(-245, -200, Y)
        fo = 0.3 + 0.7 * np.clip((116 - Xl) / 40, 0, 1)                    # the stack flattens toward the outer edge
        S = np.maximum(0.8 * body_bare(X, Y), dome)
        z = np.full_like(X, -1e3)
        # painted bottom to top (each feather OVER the one before it, as shingles): the primaries from the longest
        # (inner, its tip lowest) to the shortest (outer), then the secondaries over them, the coverts over all
        for k in range(len(PRIM) - 1, -1, -1):
            r_, t_ = PRIM[k]
            ins, pr = feather(Xl, Y, r_, t_, 13.5 - 0.5 * k, 3.4)
            z = np.where(ins, S + (1.0 + 2.3 * (4 - k) + pr) * fo, z)
        for k, (r_, t_) in enumerate(SEC):
            ins, pr = feather(Xl, Y, r_, t_, 10.5, 3.0)
            z = np.where(ins, S + (12.0 + 1.4 * k + pr) * fo, z)
        # coverts: the shoulder, an egg of small soft scallops (rows of overlapping feather tips) over the wing's top
        e = ((Xl - 68) / 31) ** 2 + ((Y + 186) / 34) ** 2
        rowh, colw = 13.0, 15.0
        row = np.floor((Y + 220) / rowh); xo = Xl + (row % 2) * colw / 2
        ddx = xo - np.round(xo / colw) * colw
        sc = soft_saw((Y + 220) / rowh + 0.4 * (1 - np.sqrt(np.clip(1 - (ddx / (colw * 0.5)) ** 2, 0, 1))), rise=0.72)
        cov = S + fo * 17.5 + 3.0 * np.clip(1 - e, 0, 1) ** 0.5 + 2.4 * (sc - 0.5) * P.smoothstep(1.0, 0.7, e)
        z = np.where(e < 1, cov, z)
        return z
    # one surface for body + head + wings (a smooth max at the neck), then the perch, talons, leaves as meshes
    def owl_z(X, Y):
        b = body_z(X, Y); h = head_z(X, Y)
        z = smax(b, h, 8.0)
        for sx in (-1, 1): z = np.maximum(z, wing_z(X, Y, sx))
        # the tail: three short feathers below the body, behind the perch
        for k, dxx in enumerate((-13, 0, 13)):
            e = ((X - dxx) / 9) ** 2 + ((Y + 20) / 26) ** 2
            z = np.maximum(z, 16 * np.clip(1 - e, 0, 1) ** 0.5 - 1.5 * abs(dxx) / 13)
        return z
    parts.append(patch(owl_z, -112, 112, -340, 6, step=1.0))
    # the perch: a short olive branch, a twig with leaves at each end
    q = np.linspace(0, 1, 40)[:, None]
    bp = np.c_[-185 + 380 * q, -34 - 12 * q + 6 * np.sin(q * 3.1), 4 + 2 * np.sin(q * 5)]
    parts.append(sweep(bp, (12.5 - 4 * q.ravel()), nrad=28, disp=bark(seed, amp=0.06, n=4), cap=True))
    bz = lambda x: 4 + 12.5                                               # the perch's top
    twigs = [np.c_[-150 + 0 * q[:, 0] - 40 * q[:, 0], -36 - 70 * q[:, 0] + 18 * q[:, 0] ** 2],
             np.c_[120 + 70 * q[:, 0], -40 + 30 * q[:, 0] - 10 * q[:, 0] ** 2]]
    for k, tw in enumerate(twigs):
        parts.append(sweep(np.c_[tw, 8 - 2 * q], 5.5 - 2.5 * q.ravel(), nrad=16, cap=True))
        leaves_along(tw, lambda qq: 6.0, rng, parts, 'olive', s0=0.15, gap=17, size=(40, 52, 9.5, 12))
    fruit(132, -14, 9, 7.2, 9.5, 7.5, 0.3, parts, stalk=(128, -36))
    fruit(-162, -56, 9, 7.2, 9.5, 7.5, -0.4, parts, stalk=(-152, -42))
    # talons: two feet, three slim toes each coming out from under the belly and wrapping over the perch, a small
    # hooked claw at each tip curling round its front
    for sx in (-1, 1):
        for k, dxk in enumerate((-9, 0, 9)):
            x0 = sx * 25 + dxk; pts = []
            qx = (x0 + 185) / 380.0; yc = -34 - 12 * qx + 6 * math.sin(qx * 3.1)       # the perch's centre line here
            for t in np.linspace(0, 1, 32):
                y = -60 + (yc + 10 - -60) * t; x = x0 + dxk * 0.3 * t
                dy = y - yc; pz = 4 + math.sqrt(max(0.0, 12.5 ** 2 - dy * dy))
                zt = max(pz + 3.0, 21 - 12 * t) if y < yc - 4 else pz + 3.0
                pts.append([x, y, zt])
            pts = np.array(pts)
            parts.append(sweep(pts, lambda qq: 3.3 - 1.0 * qq, nrad=16, zsq=0.95, cap=False))
            xe, ye, ze = pts[-1]; s_ = 0.35 * np.sign(dxk)
            claw = np.array([[xe, ye, ze], [xe + s_, ye + 4, ze - 3.5], [xe + 2 * s_, ye + 7, ze - 7.5], [xe + 2.5 * s_, ye + 8, ze - 10]])
            parts.append(sweep(resample(claw, 0.8), lambda qq: 2.4 * (1 - qq) ** 0.8 + 0.35, nrad=12, zsq=0.95, cap=True, step=0.8))
    return render(name, parts, zmax=64)

# ================================================================================================ sprays
def spray(name, L, curve, kind, seed, leaf=(70, 90, 22, 28), gap=46, berries=3, stem_r=(5.5, 2.4), olives=0):
    """A curving stem with paired leaves (and berries / olives) along +x from the origin; curve: total bend (rad)."""
    rng = np.random.default_rng(seed)
    parts = []
    n = 80; q = np.linspace(0, 1, n)
    ang = curve * (q - 0.35) + 0.15 * curve * np.sin(q * 5.0)
    d = L / n; xy = np.cumsum(np.c_[np.cos(ang), np.sin(ang)] * d, axis=0); xy -= xy[0]
    z = 4.0 + 1.0 * np.sin(q * 4)
    parts.append(sweep(np.c_[xy, z], stem_r[0] + (stem_r[1] - stem_r[0]) * q, nrad=18, cap=True))
    zf = lambda qq: 4.5
    cnt = leaves_along(xy, zf, rng, parts, kind, s0=0.08, gap=gap, size=leaf, spread=(0.62, 0.95) if kind == 'laurel' else (0.5, 0.85),
                       zlift=2.0, jitter=0.12, stagger=0.22 if kind == 'laurel' else 0.45)
    pth = resample(xy, 1.5); dd = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pth, axis=0), axis=1))]
    for k in range(berries):                                           # laurel berries in twos and threes at the axils
        s = dd[-1] * (0.2 + 0.6 * (k + 0.5) / berries); i = int(np.searchsorted(dd, s))
        tdir = pth[min(i + 2, len(pth) - 1)] - pth[i - 2]; tdir /= np.linalg.norm(tdir); nrm = np.array([-tdir[1], tdir[0]]) * (1 if k % 2 else -1)
        i2 = int(np.searchsorted(dd, s + gap * 0.55)); base = pth[i2]           # in the gap between two pairs
        for j in range(int(rng.integers(2, 4))):
            c = base + nrm * (10 + 4 * j) + tdir * (j * 10 - 8)
            fruit(c[0], c[1], 9.0, 6.4, 6.4, 7.0, 0, parts, stalk=base)
    for k in range(olives):
        s = dd[-1] * (0.3 + 0.5 * (k + 0.5) / max(olives, 1)); i = int(np.searchsorted(dd, s))
        tdir = pth[min(i + 2, len(pth) - 1)] - pth[i - 2]; tdir /= np.linalg.norm(tdir); nrm = np.array([-tdir[1], tdir[0]]) * (1 if k % 2 else -1)
        c = pth[i] + nrm * 15
        fruit(c[0], c[1], 7.5, 6.8, 9.2, 7.0, math.atan2(nrm[1], nrm[0]) - math.pi / 2, parts, stalk=pth[i])
    print('  %s: %d leaves' % (name, cnt))
    return render(name, parts, zmax=30)

# ================================================================================================ olive sprigs, branches, the wreath
def stem_path(L, curve, wob=0.0, seed=0, n=90):
    """A gently curving stem along +x from the origin: its direction turns by `curve` (rad) over its length, a slight
    wander on top (wob)."""
    r = np.random.default_rng(seed); q = np.linspace(0, 1, n); ph = r.uniform(0, 6.3)
    ang = curve * (q - 0.4) + wob * np.sin(q * 3.3 + ph)
    xy = np.cumsum(np.c_[np.cos(ang), np.sin(ang)] * (L / n), axis=0); return xy - xy[0], q

def olive_twig(base, ang, L, bend, rng, parts, z=4.0, gap=17, nl=None, r0=2.8):
    """A short twig off a stem (base, direction ang) ending in a loose cluster of alternate olive leaves + a tip leaf."""
    ctrl = np.array([base, base + L * 0.5 * np.array([math.cos(ang), math.sin(ang)]),
                     base + L * np.array([math.cos(ang + bend), math.sin(ang + bend)])])
    tw = P.catmull(ctrl, 10)
    parts.append(sweep(np.c_[tw, np.full(len(tw), z - 0.5)], np.linspace(r0, 1.5, len(tw)), nrad=12, cap=True, step=1.5))
    return leaves_along(tw, lambda q: z - 2.0, rng, parts, 'olive', s0=0.3, gap=gap, size=(36, 56, 9, 12), spread=(0.35, 0.95),
                        zlift=0.5, pairs=False, jitter=0.22)

def olive_sprig(name, L, curve, seed, gap=38, olives=2, twigs=1):
    """A loose olive sprig: a gently curving stem, alternate leaves at varied angles and lengths (few of them), a
    side twig, olives hanging on short stalks; no fishbone."""
    rng = np.random.default_rng(seed); parts = []
    xy, q = stem_path(L, curve, 0.12, seed)
    parts.append(sweep(np.c_[xy, 3.6 + 0.6 * np.sin(q * 4)], 4.2 - 2.4 * q, nrad=16, cap=True))
    cnt = leaves_along(xy, lambda qq: 2.5, rng, parts, 'olive', s0=0.16, gap=gap, size=(34, 62, 9, 12.5), spread=(0.3, 1.05),
                       zlift=1.0, pairs=False, jitter=0.22)
    pth = resample(xy, 1.5); dd = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pth, axis=0), axis=1))]
    for k in range(twigs):
        i = int(np.searchsorted(dd, dd[-1] * (0.42 + 0.2 * k))); tdir = pth[i + 3] - pth[i - 3]; ta = math.atan2(tdir[1], tdir[0])
        sd = 1 if k % 2 == 0 else -1
        cnt += olive_twig(pth[i], ta + sd * 0.75, rng.uniform(60, 80), -sd * 0.3, rng, parts, z=5.0)
    for k in range(olives):
        s = dd[-1] * (0.3 + 0.38 * k / max(olives - 1, 1)) + rng.uniform(-8, 8); i = int(np.searchsorted(dd, s))
        tdir = pth[min(i + 3, len(pth) - 1)] - pth[i - 3]; tdir /= np.linalg.norm(tdir)
        nrm = np.array([-tdir[1], tdir[0]]); nrm = nrm if nrm[1] > 0 else -nrm        # hanging (down the wall)
        c = pth[i] + nrm * 17 + tdir * 4
        fruit(c[0], c[1], 7.5, 6.8, 9.2, 7.0, math.atan2(nrm[1], nrm[0]) - math.pi / 2, parts, stalk=pth[i])
    print('  %s: %d leaves' % (name, cnt))
    return render(name, parts, zmax=30)

def olive_branch_long(name='olive_branch_long', seed=61, L=820):
    """A long olive branch to arc along the band: a tapering barky stem, short twigs every ~100 texels on alternate
    sides ending in loose leaf clusters, a few leaves on the stem between, olives in ones and twos, a tip cluster."""
    rng = np.random.default_rng(seed); parts = []
    xy, q = stem_path(L, 0.55, 0.1, seed)
    parts.append(sweep(np.c_[xy, 4.0 + 0.8 * np.sin(q * 5)], 6.6 - 4.2 * q ** 0.8, nrad=20, cap=True, disp=bark(seed, amp=0.05, n=3)))
    pth = resample(xy, 1.5); dd = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pth, axis=0), axis=1))]
    cnt = 0; sd = 1; s = 70.0; k = 0
    while s < dd[-1] - 90:
        i = int(np.searchsorted(dd, s)); tdir = pth[i + 3] - pth[i - 3]; ta = math.atan2(tdir[1], tdir[0])
        cnt += olive_twig(pth[i], ta + sd * rng.uniform(0.55, 0.85), rng.uniform(70, 105) * (1 - 0.25 * s / dd[-1]), -sd * rng.uniform(0.15, 0.4), rng, parts, z=5.5, r0=3.4)
        if k % 2 == 0:                                                         # olives under the twig's base
            tn = np.array([-tdir[1], tdir[0]]); tn = tn / np.linalg.norm(tn); tn = tn if tn[1] > 0 else -tn
            for j in range(1 + (k % 4 == 0)):
                c = pth[i] + tn * (18 + 7 * j) + tdir / np.linalg.norm(tdir) * (14 + 20 * j)
                fruit(c[0], c[1], 7.5, 6.8, 9.2, 7.0, math.atan2(tn[1], tn[0]) - math.pi / 2, parts, stalk=pth[i] + tdir / np.linalg.norm(tdir) * 8)
        sd = -sd; k += 1; s += rng.uniform(85, 120)
    cnt += leaves_along(xy, lambda qq: 2.5, rng, parts, 'olive', s0=0.12, gap=62, size=(36, 54, 9, 12), spread=(0.4, 1.0), zlift=1.0, pairs=False, jitter=0.25, terminal=False)
    cnt += leaves_along(xy[int(len(xy) * 0.86):], lambda qq: 2.5, rng, parts, 'olive', s0=0.0, gap=18, size=(40, 58, 9.5, 12.5), spread=(0.35, 0.8), zlift=1.0, pairs=False, jitter=0.2)
    print('  %s: %d leaves' % (name, cnt))
    return render(name, parts, zmax=30)

def laurel_wreath_half(name='laurel_wreath_half', seed=71, R=182):
    """The lower half of a laurel wreath (~420 wide): two stems rising from a tied knot at the bottom (the origin),
    curving up and a little in, paired laurel leaves pointing up toward the tips, berries, two short ribbon ends."""
    rng = np.random.default_rng(seed); parts = []; cnt = 0
    th = np.linspace(0.1, 1.78, 120)
    for sg in (-1, 1):
        xy = np.c_[sg * R * np.sin(th), -(R - R * np.cos(th))]
        xy = xy + np.c_[sg * 3.0 * np.sin(th * 7 + (1 if sg > 0 else 2)), np.zeros_like(th)]  # (a slight wander)
        q = np.linspace(0, 1, len(xy))
        parts.append(sweep(np.c_[xy, 4.2 + 0.6 * np.sin(q * 6)], 5.0 - 2.4 * q, nrad=16, cap=True))
        cnt += leaves_along(xy, lambda qq: 2.5, rng, parts, 'laurel', s0=0.05, gap=30, size=(50, 66, 16, 21), spread=(0.5, 0.8),
                            zlift=1.5, jitter=0.1, stagger=0.3)
        pth = resample(xy, 1.5); dd = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pth, axis=0), axis=1))]
        for k in range(3):                                                       # berries in pairs, outside the ring
            i = int(np.searchsorted(dd, dd[-1] * (0.22 + 0.24 * k))); tdir = pth[i + 3] - pth[i - 3]; tdir /= np.linalg.norm(tdir)
            nrm = np.array([-tdir[1], tdir[0]]); nrm = nrm if (nrm[0] * sg) > 0 else -nrm
            for j in range(2):
                c = pth[i] + nrm * (13 + 3 * j) + tdir * (11 * j - 4)
                fruit(c[0], c[1], 8.5, 6.2, 6.2, 6.8, 0, parts, stalk=pth[i])
    # the tie: a small knot over the crossing stems, two ribbon ends fluttering down and out
    parts.append(ellipsoid(0, 2, 6, 13, 9, 9, 0).astype(F32))
    for sg in (-1, 1):
        rb = np.array([[sg * 6, 6, 8], [sg * 20, 22, 6], [sg * 18, 40, 5], [sg * 30, 58, 4]])
        parts.append(sweep(P.catmull(rb[:, :2], 10).tolist() and np.c_[P.catmull(rb[:, :2], 10), np.interp(np.linspace(0, 1, len(P.catmull(rb[:, :2], 10))), [0, 1], [8, 4])],
                           lambda qq: 6.0 - 1.5 * qq, nrad=16, zsq=0.4, cap=True))
    print('  %s: %d leaves' % (name, cnt))
    return render(name, parts, zmax=30)

# ================================================================================================ build
JOBS = {
    'olive_tree_a': lambda: olive_tree('olive_tree_a', 11, TREE_A),
    'olive_tree_b': lambda: olive_tree('olive_tree_b', 23, TREE_B),
    'owl': lambda: owl(),
    'laurel_spray_a': lambda: spray('laurel_spray_a', 600, 0.9, 'laurel', 41, berries=4, gap=60),
    'laurel_spray_b': lambda: spray('laurel_spray_b', 480, -0.7, 'laurel', 42, berries=3, gap=58),
    'laurel_spray_c': lambda: spray('laurel_spray_c', 370, 1.25, 'laurel', 43, berries=2, gap=54),
    'olive_sprig_a': lambda: olive_sprig('olive_sprig_a', 320, 0.45, 51, gap=40, olives=2, twigs=1),
    'olive_sprig_b': lambda: olive_sprig('olive_sprig_b', 240, -0.55, 52, gap=36, olives=1, twigs=1),
    'olive_branch_long': lambda: olive_branch_long(),
    'laurel_wreath_half': lambda: laurel_wreath_half(),
}
done = []
for k, job in JOBS.items():
    if ONLY and k not in ONLY: continue
    done.append(job())
print('rendered %d sprites in %.1fs' % (len(done), time.time() - t0), flush=True)
# the clay previews (PIL lives in the tools venv, not in Blender's Python)
subprocess.run([os.path.join(TOOLS, '.venv', 'bin', 'python'), '-I', os.path.join(HERE, 'relief_clay.py')] + done, check=False)
