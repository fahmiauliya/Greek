# The room columns as real 3D (option B): two ruined Ionic columns modelled in code, traced from fahmi's references
# (tools/ref/columns/col-left.png = ref 1, col-right.png = ref 2), rendered as plain clay to compare shape only.
#
# Run (headless, Eevee):  blender -b -P make_columns_3d.py -- OUT_DIR left|right [W] [clay|height]
#   clay:   OUT_DIR/clay-NAME.png (W x W*689/458, default W 1024) and OUT_DIR/NAME.blend
#   height: OUT_DIR/height-NAME.png and mask-NAME.png (16-bit grey, anti-aliased, the same framing): the model's height
#           over the wall (linear, 0 .. ZMAX_PX reference px) and the column (white) against the wall (black), for
#           make_sides.py --column-model, which turns them into the hero's relief (W 1595 = 2400 px tall)
#   buried: OUT_DIR/buried-NAME.png and bmask-NAME.png: the same models half buried in the wall, as if dug out of it:
#           the wall's surface comes forward to BURY_Z (only the front of each column emerges; SHOW = the share of the
#           shaft's width that shows), gently uneven; the capital, rubble and roots are lifted BURY_LIFT px so they
#           emerge partly too. One procedural dark stone (the room's tone, grain and honed finish) on everything, a
#           soft top-left sun and ambient occlusion. bmask: what stands out of the wall (white) against the wall.
#
# Everything is placed in the reference picture's own pixels (458 x 689, x right, y down): 100 px = 1 Blender unit,
# the wall is the plane z = 0 and the camera looks straight at it, so each control point lands where it is in the
# picture. The columns are round and half sunk into the wall (their axis on the wall plane), like a high relief.
#
#   drum      fluted shaft piece: 24 flutes with flat fillets, slight entasis, jagged break faces, chips, cracks
#   base      Attic base (torus, scotia, torus, plinth), partly buried
#   capital   Ionic: fluted neck, echinus, abacus, two volutes and their bolsters
#   rubble    a mound (a height field) and loose chunks
#   vine      a 3-strand twisted trunk with bark, along a traced path (on a drum: its height and angle round it,
#             0 = facing us, +-90 = the sides, beyond = behind the column), plus roots
#   sprigs    stems with alternating olive leaves (curled, folded on the midrib) and olive clusters
import bpy, math, os, sys, time
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else 'out/columns3d')
NAME = argv[1] if len(argv) > 1 else 'left'
RW = int(argv[2]) if len(argv) > 2 else 1024
PASS = argv[3] if len(argv) > 3 else 'clay'
ZMAX_PX = 100.0                                   # the height pass's full scale, reference px
SEED = int(os.environ.get('SEED', 7))
env = lambda k, d: float(os.environ.get(k, d))
os.makedirs(OUT, exist_ok=True)
DETAIL = env('DETAIL', 0) > 0                     # finer geometry: knotted vine, serrated thick leaves, round olives with stalks
TEXTURE = env('TEXTURE', 0) > 0                   # the surface pass: hairline cracks, rough breaks, leaf veins, bark furrows, stone dirt
REF_W, REF_H = 458, 689
U = 0.01                                          # Blender units per reference px
rng = np.random.default_rng(SEED + (0 if NAME == 'left' else 100))
trng = np.random.default_rng(SEED + 999 + (0 if NAME == 'left' else 100))   # the texture's own stream: the shape stays as approved
t0 = time.time()

# ---------------------------------------------------------------- knobs
FLUTES = int(env('FLUTES', 20))
FLUTE_DEPTH = 0.065                               # of the radius
FILLET = 0.30                                     # share of each flute's width left flat
ENTASIS = 0.035                                   # the shaft narrows this much towards the top
CHIPS = int(env('CHIPS', 9))                      # per drum
LEAF_LEN = env('LEAF_LEN', 24.0)                  # px (about 0.17 of the shaft's diameter)
LEAF_W = env('LEAF_W', 4.0)

# ---------------------------------------------------------------- the two references, traced (reference px)
# drum: centre x, top y, bottom y, radius, tilt (deg, + = counter-clockwise), break top/bottom (0 joint, 1 broken),
#       crack (height share, amplitude px) or None
COLUMNS = {
  'left': dict(
    drums=[dict(cx=231, top=313, bot=560, r=45, tilt=0.0, brk=(0, 0), crack=None),
           dict(cx=228, top=246, bot=306, r=44, tilt=-5.0, brk=(1, 0), crack=None),
           dict(cx=214, top=96, bot=184, r=42, tilt=-15.0, brk=(1, 1), crack=None),
           dict(cx=222, top=186, bot=246, r=44, tilt=-10.0, brk=(0, 1), crack=None)],
    wreaths=[(0, 1.0), (3, 1.0), (2, 0.08)],
    base=dict(cx=233, y=560, r=50),
    capital=dict(cx=318, cy=562, r=38, rot=-26.0, volute=1),
    mound=[(235, 615, 150, 45, 26), (150, 640, 70, 22, 12), (330, 630, 90, 25, 16), (240, 585, 70, 30, 18)],
    chunks=36,
    # vine: ('d', drum, height share (0 bottom, 1 top), angle round it deg) or ('p', x, y, z px)
    vine=[('p', 150, 640, 6), ('p', 172, 600, 10), ('d', 0, 0.02, -84), ('d', 0, 0.25, -70), ('d', 0, 0.5, -82),
          ('d', 0, 0.75, -60), ('d', 0, 0.93, -10), ('d', 0, 1.0, 60), ('d', 0, 1.02, 100),
          ('d', 1, 0.1, 80), ('d', 1, 0.7, 70), ('d', 3, 0.3, 78), ('d', 3, 0.8, 40), ('d', 3, 0.98, -40), ('d', 3, 1.04, -95),
          ('d', 2, 0.1, -88), ('d', 2, 0.35, -60), ('d', 2, 0.55, 10), ('d', 2, 0.7, 75), ('d', 2, 0.9, 95)],
    vine2=[('p', 262, 612, 8), ('d', 0, 0.03, 70), ('d', 0, 0.2, 82), ('d', 0, 0.45, 88), ('d', 0, 0.7, 80),
           ('d', 0, 0.9, 92)],
    roots=[[(190, 600), (150, 625), (115, 650)], [(225, 610), (200, 640), (175, 655)], [(250, 600), (275, 630), (300, 650)]],
    # sprig: x, y (where it leaves the vine), direction deg (0 right, 90 up), length px, leaves, olives
    sprigs=[(185, 110, 160, 55, 9, 2), (200, 95, 120, 40, 7, 0), (255, 75, 40, 55, 9, 3), (265, 120, 20, 45, 8, 2),
            (270, 165, -5, 45, 8, 2), (190, 160, 175, 40, 7, 0), (278, 210, 15, 45, 8, 3), (282, 265, -10, 50, 9, 2),
            (180, 285, 190, 50, 9, 2), (178, 340, 165, 50, 9, 0), (285, 330, 25, 45, 8, 2), (292, 375, 0, 55, 9, 3),
            (183, 400, 200, 45, 8, 0), (172, 455, 175, 55, 10, 2), (290, 430, 10, 45, 8, 2), (295, 480, -15, 40, 7, 2),
            (170, 500, 195, 45, 8, 0), (180, 545, 210, 40, 7, 2), (285, 520, 20, 35, 6, 0), (205, 300, 150, 35, 6, 3),
            (262, 305, 30, 30, 6, 2), (150, 595, 200, 35, 6, 0), (305, 610, -20, 35, 6, 2), (215, 240, 175, 30, 5, 2)],
  ),
  'right': dict(
    drums=[dict(cx=253, top=262, bot=532, r=47, tilt=-3.0, brk=(0, 0), crack=None),
           dict(cx=262, top=140, bot=252, r=45, tilt=-2.0, brk=(1, 0), crack=(0.5, 4)),
           dict(cx=264, top=27, bot=146, r=44, tilt=-4.0, brk=(1, 1), crack=None)],
    wreaths=[(0, 1.0), (1, 1.0)],
    base=None,
    capital=dict(cx=118, cy=548, r=40, rot=28.0, volute=-1),
    mound=[(265, 600, 120, 60, 30), (150, 620, 110, 30, 18), (360, 630, 100, 30, 14), (255, 545, 60, 25, 22)],
    chunks=40,
    vine=[('p', 300, 560, 8), ('d', 0, 0.06, 80), ('d', 0, 0.22, 70), ('d', 0, 0.38, 30), ('d', 0, 0.55, -30),
          ('d', 0, 0.72, -70), ('d', 0, 0.85, -40), ('d', 0, 0.97, 20), ('d', 0, 1.02, 75), ('d', 0, 1.06, 100),
          ('d', 1, 0.12, -95), ('d', 1, 0.35, -45), ('d', 1, 0.55, 25), ('d', 1, 0.8, 80), ('d', 1, 0.97, 100),
          ('d', 2, 0.05, 30), ('d', 2, 0.2, 80), ('d', 2, 0.45, 95), ('d', 2, 0.75, 80), ('d', 2, 0.92, 70)],
    vine2=[('p', 292, 548, 8), ('d', 0, 0.05, 60), ('d', 0, 0.2, 50), ('d', 0, 0.36, 15), ('d', 0, 0.52, -40),
           ('d', 0, 0.68, -78), ('d', 0, 0.82, -95)],
    roots=[[(300, 545), (330, 585), (380, 610), (458, 640)], [(305, 555), (345, 600), (400, 640), (458, 665)],
           [(298, 560), (320, 610), (360, 650), (420, 680)], [(300, 552), (360, 575), (420, 590), (458, 600)],
           [(285, 560), (280, 600), (300, 640)]],
    sprigs=[(222, 45, 150, 45, 8, 0), (305, 50, 30, 45, 8, 2), (308, 90, 10, 40, 7, 3), (215, 95, 190, 35, 6, 0),
            (210, 150, 160, 45, 8, 2), (305, 140, 20, 45, 8, 0), (310, 180, -5, 40, 7, 3), (205, 200, 190, 45, 8, 0),
            (195, 240, 160, 45, 8, 3), (305, 250, 15, 35, 6, 0), (200, 315, 175, 50, 9, 3), (310, 325, 10, 45, 8, 3),
            (205, 400, 190, 40, 7, 0), (305, 395, 30, 45, 8, 0), (315, 430, 0, 50, 9, 2), (330, 470, 25, 50, 9, 2),
            (350, 520, 10, 45, 8, 0), (395, 570, 30, 40, 7, 0), (430, 560, 15, 35, 6, 0), (190, 560, 160, 30, 6, 0),
            (110, 610, 200, 35, 6, 0)],
  ),
}
C = COLUMNS[NAME]
if PASS == 'buried' and NAME == 'left':            # a few more sprigs over the upper drums (ref 1)
    C['sprigs'] = C['sprigs'] + [(236, 118, 55, 38, 7, 2), (204, 228, 125, 36, 7, 0), (250, 205, 25, 36, 7, 2),
                                 (226, 270, 150, 32, 6, 0), (222, 150, 95, 30, 6, 2)]

# ---------------------------------------------------------------- helpers
def P(x, y, z=0.0):                               # reference px -> Blender (the picture's centre at the origin)
    return np.array([(x - REF_W / 2) * U, (REF_H / 2 - y) * U, z * U])

def waves(n, k0, k1, seed):                       # a smooth random field: a sum of sinusoids
    r = np.random.default_rng(seed)
    d = r.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True)
    k = np.exp(r.uniform(math.log(k0), math.log(k1), n))[:, None] * d
    ph = r.uniform(0, 2 * math.pi, n); a = 1 / np.sqrt(np.linalg.norm(k, axis=1)); a /= np.sqrt((a * a).sum() / 2)
    return lambda p: (np.sin(p @ k.T + ph) * a).sum(-1)

def mesh(name, V, F, smooth=True):
    V = np.asarray(V, np.float32).reshape(-1, 3); F = np.asarray(F, np.int32)
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
    k = F.shape[1]
    me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype=np.int32))
    me.update(calc_edges=True); me.validate()
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(CLAY)
    return ob

def grid_faces(rows, cols, wrap=True):            # quads of a rows x cols vertex grid (cols wrap round)
    r, c = np.meshgrid(np.arange(rows - 1), np.arange(cols if wrap else cols - 1), indexing='ij')
    c1 = (c + 1) % cols
    a, b, d, e = r * cols + c, r * cols + c1, (r + 1) * cols + c1, (r + 1) * cols + c
    return np.stack([a, b, d, e], -1).reshape(-1, 4)

def rotz(a):
    c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])

def sbox(name, xf, c, hs, n):                     # a box of 6 subdivided faces (so it can be chipped)
    Vs, Fs = [], []
    for ax_ in range(3):
        for sgn in (-1, 1):
            u_, v_ = [i for i in range(3) if i != ax_]
            g1, g2 = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n), indexing='ij')
            P_ = np.zeros((n, n, 3)); P_[..., ax_] = sgn; P_[..., u_] = g1; P_[..., v_] = g2
            off = sum(len(v) for v in Vs); Vs.append((P_ * np.array(hs) + np.array(c)).reshape(-1, 3))
            F_ = grid_faces(n, n, wrap=False) + off
            Fs.append(F_ if (sgn > 0) == (ax_ != 1) else F_[:, ::-1])
    return mesh(name, xf(np.vstack(Vs)), np.vstack(Fs), smooth=False)

def lathe(name, prof, seg, xf):                   # a profile (radius, height) turned round the local y axis
    th = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    V = np.array([[r * math.sin(t), y, r * math.cos(t)] for (r, y) in prof for t in th])
    return mesh(name, xf(V), grid_faces(len(prof), seg))

def tube(name, pts, rad, ring=10, bark=0.0, seed=0, cap=True):   # a tube along a polyline; rad per point
    pts = np.asarray(pts, float); n = len(pts)
    T = np.gradient(pts, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    up = np.array([0, 0, 1.0]); N = np.cross(T, up); bad = np.linalg.norm(N, axis=1) < 1e-3
    N[bad] = np.cross(T[bad], [1, 0, 0]); N /= np.linalg.norm(N, axis=1, keepdims=True)
    B = np.cross(T, N)
    ring = ring * 2 if (TEXTURE and bark) else ring
    a = np.linspace(0, 2 * math.pi, ring, endpoint=False)
    rr = np.broadcast_to(np.asarray(rad, float).reshape(-1, 1), (n, ring)).copy()
    if bark:
        w = waves(10, 2.0 / U, 9.0 / U, seed)
        V0 = pts[:, None, :] + rr[..., None] * (np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None])
        rr = rr * (1 + bark * w(V0.reshape(-1, 3)).reshape(n, ring))
        if TEXTURE:                                                                # long furrows that twist slowly along the trunk
            Lc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))][:, None]
            rr = rr * (1 - (0.22 if DETAIL else 0.12) * np.clip(np.sin(a[None, :] * 5 + Lc / ((22 if DETAIL else 40) * U)), 0, 1) ** 3)
    V = pts[:, None, :] + rr[..., None] * (np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None])
    V = V.reshape(-1, 3); F = grid_faces(n, ring)
    if cap:
        V = np.vstack([V, pts[0], pts[-1]]); i0, i1 = len(V) - 2, len(V) - 1
        c0 = [[i0, (k + 1) % ring, k, k] for k in range(ring)]
        c1 = [[i1, (n - 1) * ring + k, (n - 1) * ring + (k + 1) % ring, (n - 1) * ring + (k + 1) % ring] for k in range(ring)]
        F = np.vstack([F, c0, c1])
    return mesh(name, V, F)

def spline(ctrl, per=12):                         # Catmull-Rom through the control points
    c = np.asarray(ctrl, float); c = np.vstack([2 * c[0] - c[1], c, 2 * c[-1] - c[-2]]); out = []
    for i in range(1, len(c) - 2):
        p0, p1, p2, p3 = c[i - 1], c[i], c[i + 1], c[i + 2]
        for t in np.linspace(0, 1, per, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(c[-2]); return np.array(out)

# ---------------------------------------------------------------- scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
CLAY = bpy.data.materials.new('Clay'); CLAY.use_nodes = True
bsdf = CLAY.node_tree.nodes['Principled BSDF']
bsdf.inputs['Base Color'].default_value = (0.62, 0.585, 0.54, 1); bsdf.inputs['Roughness'].default_value = 0.85
if 'Specular IOR Level' in bsdf.inputs: bsdf.inputs['Specular IOR Level'].default_value = 0.2

# the wall
WALL = mesh('Wall', [P(-40, -40), P(REF_W + 40, -40), P(REF_W + 40, REF_H + 40), P(-40, REF_H + 40)], [[3, 2, 1, 0]], smooth=False)

# ---------------------------------------------------------------- the drums
drum_xf = []
def drum(i, d):
    R, h = d['r'] * U, (d['bot'] - d['top']) * U
    seg, rows = (FLUTES * 14, max(40, int((d['bot'] - d['top']) / 1.1))) if TEXTURE else (FLUTES * 10, max(24, int((d['bot'] - d['top']) / 2.5)))
    th = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    t = (th * FLUTES / (2 * math.pi)) % 1
    u = np.clip((t - FILLET / 2) / (1 - FILLET), 0, 1)
    prof = 1 - FLUTE_DEPTH * np.sqrt(np.clip(1 - (2 * u - 1) ** 2, 0, 1))          # concave flutes, flat fillets
    ys = np.linspace(-h / 2, h / 2, rows)
    yg = ys[:, None] * np.ones(seg)
    ent = 1 - ENTASIS * np.clip((yg + h / 2) / (5.0 * R), 0, 1)                    # the shaft narrows upward
    r = R * prof[None, :] * ent
    w = waves(14, 3.0 / R, 14.0 / R, SEED * 31 + i)
    # broken ends: the end rows follow a jagged line, and the flutes there are worn away
    jag = waves(6, 0.6, 2.2, SEED * 7 + i)
    jt = lambda s: 0.16 * R * (0.5 + 0.5 * jag(np.stack([np.cos(th) * 3 + s, np.sin(th) * 3, np.zeros_like(th)], -1)))
    top_cut = h / 2 - (jt(1.0) if d['brk'][0] else np.zeros(seg))
    bot_cut = -h / 2 + (jt(5.0) if d['brk'][1] else np.zeros(seg))
    yv = bot_cut[None] + (yg + h / 2) / h * (top_cut - bot_cut)[None]
    X, Z = r * np.sin(th)[None], r * np.cos(th)[None]
    V = np.stack([X, yv, Z], -1)
    # roughen near broken ends, chips on the arrises, a crack
    near = np.zeros_like(yg)
    if d['brk'][0]: near = np.maximum(near, np.clip(1 - (top_cut[None] - yv) / (0.25 * R), 0, 1))
    if d['brk'][1]: near = np.maximum(near, np.clip(1 - (yv - bot_cut[None]) / (0.25 * R), 0, 1))
    dr = 0.035 * R * near * (0.5 + 0.5 * w(V.reshape(-1, 3)).reshape(V.shape[:2]))
    for _ in range(CHIPS):                                                         # chips
        a0, y0 = rng.uniform(-1.2, 1.2), rng.uniform(-h / 2, h / 2); cr = rng.uniform(0.08, 0.2) * R
        dd = np.hypot((np.angle(np.exp(1j * (th[None] - a0)))) * R, yv - y0)
        dr += rng.uniform(0.03, 0.08) * R * np.clip(1 - (dd / cr) ** 2, 0, 1) ** 1.5
    if d['crack']:
        cy0 = -h / 2 + d['crack'][0] * h
        line = cy0 + d['crack'][1] * U * np.sin(th * 3 + 1.0) + 0.04 * R * jag(np.stack([np.cos(th), np.sin(th) * 2, np.ones_like(th)], -1))
        dist = np.abs(yv - line[None]); cw = 0.025 * R
        dr += 0.09 * R * np.clip(1 - dist / cw, 0, 1)
    if TEXTURE:
        for k in range(int(env('HAIRLINES', 3))):                                 # hairline cracks, each over part of the drum
            a0 = trng.uniform(-1.4, 0.6); span = trng.uniform(0.5, 1.4); y0 = trng.uniform(-0.4, 0.4) * h; sl = trng.uniform(-0.6, 0.6) * R
            on = (th[None] > a0) & (th[None] < a0 + span) | (th[None] - 2 * math.pi > a0) & (th[None] - 2 * math.pi < a0 + span)
            ta = np.where(th > math.pi, th - 2 * math.pi, th)
            line = y0 + sl * (ta - a0) + 0.05 * R * jag(np.stack([np.cos(th) * 5 + k, np.sin(th) * 5, np.full_like(th, k)], -1))
            wide = k == 0                                                          # one wider crack per drum
            dist = np.abs(yv - line[None]); cw = (0.05 if wide else 0.035) * R
            fade = np.clip(np.minimum(ta - a0, a0 + span - ta) / 0.25, 0, 1)[None]
            dr += (0.18 if wide else 0.12) * R * np.clip(1 - dist / cw, 0, 1) ** 0.7 * on * fade
        if DETAIL:
            for _ in range(int(env('PITS3D', 70))):                                # small erosion pits, 1-2.5 ref px
                a0 = trng.uniform(-1.4, 1.4); y0 = trng.uniform(-0.5, 0.5) * h; cr = trng.uniform(1.0, 2.5) * U
                dd = np.hypot(np.angle(np.exp(1j * (th[None] - a0))) * R, yv - y0)
                dr += trng.uniform(0.4, 0.9) * U * np.clip(1 - (dd / cr) ** 2, 0, 1)
            arr = np.abs(((th * FLUTES / (2 * math.pi)) % 1) - FILLET / 2)          # worn arrises: the flute edges rounded off
            dr += 0.012 * R * np.exp(-(arr / 0.035) ** 2)[None] * (0.5 + 0.5 * w(V.reshape(-1, 3)).reshape(V.shape[:2]))
            er = waves(28, 1 / (6.0 * U), 1 / (1.0 * U), SEED * 17 + i)            # weathered micro-relief, about 1-6 ref px
            dr += env('EROSION3D', 0.55) * U * (0.5 + 0.5 * er(V.reshape(-1, 3)).reshape(V.shape[:2]))
        for k in range(int(env('ARRIS_CHIPS', 40))):                               # small bites on the arrises (flute edges)
            j = int(trng.integers(FLUTES)); a0 = (j + trng.choice([-1, 1]) * FILLET / 2) / FLUTES * 2 * math.pi
            near_end = trng.random() < 0.45 and (d['brk'][0] or d['brk'][1])
            y0 = (h / 2 - trng.uniform(0, 0.12) * h) * (1 if d['brk'][0] else -1) if near_end else trng.uniform(-0.5, 0.5) * h
            cr = trng.uniform(1.0, 4.0) * U; dep = trng.uniform(0.5, 1.6) * U
            dd = np.hypot(np.angle(np.exp(1j * (th[None] - a0))) * R, yv - y0)
            dr += dep * np.clip(1 - (dd / cr) ** 2, 0, 1) ** 1.2
        dr += 0.010 * R * (0.5 + 0.5 * waves(20, 6.0 / R, 22.0 / R, SEED * 13 + i)(V.reshape(-1, 3)).reshape(V.shape[:2]))   # a worn, uneven surface
    rr = np.hypot(V[..., 0], V[..., 2]) - dr
    V[..., 0], V[..., 2] = rr * np.sin(th)[None], rr * np.cos(th)[None]
    # end caps: the rim ring and a rough fan
    Vs = V.reshape(-1, 3); F = grid_faces(rows, seg)
    caps = []
    for end, row in ((1, rows - 1), (0, 0)):
        rim = V[row]; c = rim.mean(0); c[0] = 0; c[2] = 0
        k = 4; ringsV = []
        for s in range(1, k):
            f = 1 - s / k
            q = rim * f + c * (1 - f)
            if d['brk'][0 if end == 1 else 1]:   # a rough break face
                q = q.copy(); q[:, 1] += (1 if end == 1 else -1) * (0.06 + 0.08 * TEXTURE) * R * jag(q * 4 + 9 * end) * (1 - f)
            else:
                q = q.copy(); q[:, 1] -= (1 if end == 1 else -1) * 0.015 * R * (1 - f)        # a slight chamfer
            ringsV.append(q)
        base = len(Vs); Vs = np.vstack([Vs] + ringsV + [c[None]])
        idx = [row * seg + np.arange(seg)] + [base + j * seg + np.arange(seg) for j in range(k - 1)]
        for a_, b_ in zip(idx[:-1], idx[1:]):
            q4 = np.stack([a_, np.roll(a_, -1), np.roll(b_, -1), b_], -1)
            caps.append(q4 if end == 1 else q4[:, ::-1])
        ci = len(Vs) - 1; last = idx[-1]
        fan = np.stack([last, np.roll(last, -1), np.full(seg, ci), np.full(seg, ci)], -1)
        caps.append(fan if end == 1 else fan[:, ::-1])
    F = np.vstack([F] + caps)
    ang = math.radians(d['tilt'])
    M = rotz(ang); ctr = P(d['cx'], (d['top'] + d['bot']) / 2)
    xf = lambda V_: V_ @ M.T + ctr
    drum_xf.append(dict(M=M, ctr=ctr, R=R, h=h))
    return mesh('Drum%d' % i, xf(Vs), F)

for i, d in enumerate(C['drums']): drum(i, d)

def on_drum(i, v, deg, lift=0.0):                 # a point on drum i: height share v, angle round it (0 = facing us)
    D = drum_xf[i]; a = math.radians(deg); rr = D['R'] * (1.04) + lift * U
    loc = np.array([rr * math.sin(a), (v - 0.5) * D['h'], rr * math.cos(a)])
    return loc @ D['M'].T + D['ctr']

def drum_surface_z(x, y):                         # how far the column stands out of the wall at (x, y) ref px
    best = 0.0
    for i, D in enumerate(drum_xf):
        q = (P(x, y) - D['ctr']) @ D['M']
        if abs(q[1]) <= D['h'] / 2 and abs(q[0]) < D['R']:
            best = max(best, math.sqrt(D['R'] ** 2 - q[0] ** 2))
    return best

# ---------------------------------------------------------------- base and capital
if C['base']:
    b = C['base']; R = b['r'] * U
    prof = [(0.80 * R, 0.0), (1.08 * R, 0.0), (1.10 * R, 0.10 * R), (1.06 * R, 0.20 * R), (0.92 * R, 0.24 * R),
            (0.86 * R, 0.32 * R), (0.90 * R, 0.40 * R), (0.98 * R, 0.44 * R), (0.98 * R, 0.52 * R), (0.92 * R, 0.58 * R),
            (0.80 * R, 0.62 * R)]
    lathe('Base', [(r, y - 0.62 * R) for r, y in prof], 160, lambda V: V + P(b['cx'], b['y']))

def capital(c):
    R = c['r'] * U; M = rotz(math.radians(c['rot'])); ctr = P(c['cx'], c['cy'])
    xf = lambda V: V @ M.T + ctr
    # fluted neck (the top of a shaft) and the echinus
    seg = FLUTES * 8; th = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    t = (th * FLUTES / (2 * math.pi)) % 1; u = np.clip((t - FILLET / 2) / (1 - FILLET), 0, 1)
    prof = 1 - FLUTE_DEPTH * np.sqrt(np.clip(1 - (2 * u - 1) ** 2, 0, 1))
    ys = np.linspace(-0.95 * R, -0.05 * R, 12)
    V = np.array([[R * p * math.sin(a), y, R * p * math.cos(a)] for y in ys for a, p in zip(th, prof)])
    mesh('CapNeck', xf(V), grid_faces(len(ys), seg))
    if DETAIL:                                       # bead-and-reel on the astragal, round the front half of the neck
        for k_, a in enumerate(np.radians(np.arange(-84, 85, 7))):
            n = 8; th_, ph_ = np.meshgrid(np.linspace(0, 2 * math.pi, 2 * n, endpoint=False), np.linspace(0.25, math.pi - 0.25, n))
            sz = (0.045, 0.055, 0.045) if k_ % 2 == 0 else (0.02, 0.06, 0.02)      # bead, then reel
            e = np.stack([np.sin(ph_) * np.cos(th_) * sz[0] * R, np.cos(ph_) * sz[1] * R, np.sin(ph_) * np.sin(th_) * sz[2] * R], -1).reshape(-1, 3)
            if k_ % 2: e = e @ np.array([[0, -1, 0], [1, 0, 0], [0, 0, 1]]).T        # the reel lies along the ring
            Ry = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
            e = e @ Ry.T + np.array([1.02 * R * math.sin(a), -0.13 * R, 1.02 * R * math.cos(a)])
            mesh('CapBead%d' % k_, xf(np.vstack([e, e[:1], e[:1]])), grid_faces(n, 2 * n))
    lathe('CapEchinus', [(0.98 * R, -0.08 * R), (1.06 * R, 0.0), (1.16 * R, 0.10 * R), (1.18 * R, 0.18 * R), (1.08 * R, 0.24 * R), (0.95 * R, 0.26 * R)], 120, xf)
    # abacus: a thin slab, with worn corners
    ax, ay, az = 1.45 * R, 0.13 * R, 1.25 * R
    gx, gy = np.meshgrid(np.linspace(-ax, ax, 40), np.linspace(-az, az, 30))
    top = np.stack([gx, np.full_like(gx, 0.26 * R + 2 * ay), gy], -1).reshape(-1, 3)
    box = np.array([[sx * ax, 0.26 * R + (sy + 1) * ay, sz * az] for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)])
    faces = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
    if TEXTURE: sbox('CapAbacus', xf, (0, 0.26 * R + ay, 0), (ax, ay, az), 14)
    else: mesh('CapAbacus', xf(box), faces, smooth=False)
    box2 = np.array([[sx * ax * 0.94, 0.26 * R + 2 * ay + (sy + 1) * 0.06 * R, sz * az * 0.94] for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)])
    if TEXTURE: sbox('CapAbacus2', xf, (0, 0.26 * R + 2 * ay + 0.06 * R, 0), (ax * 0.94, 0.06 * R, az * 0.94), 12)
    else: mesh('CapAbacus2', xf(box2), faces, smooth=False)
    if DETAIL:                                       # the ovolo moulding along the abacus's front
        ov = np.array([[-ax, 0.26 * R + 0.02 * R, az], [ax, 0.26 * R + 0.02 * R, az]])
        tube('CapOvolo', xf(np.linspace(ov[0], ov[1], 40)), np.full(40, 0.05 * R), ring=12)
    for k, a in enumerate(np.radians(np.arange(-80, 81, 18))):      # egg-and-dart on the echinus (the front half)
        n = 8; th_, ph_ = np.meshgrid(np.linspace(0, 2 * math.pi, 2 * n, endpoint=False), np.linspace(0.2, math.pi - 0.2, n))
        e = np.stack([np.sin(ph_) * np.cos(th_) * 0.085 * R, np.cos(ph_) * 0.10 * R, np.sin(ph_) * np.sin(th_) * 0.05 * R], -1).reshape(-1, 3)
        Ry = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
        e = e @ Ry.T + np.array([1.13 * R * math.sin(a), 0.12 * R, 1.13 * R * math.cos(a)])
        e = np.vstack([e, e[:1], e[:1]])
        mesh('CapEgg%d' % k, xf(e), grid_faces(n, 2 * n))
        if DETAIL and k > 0:                         # the dart between this egg and the last
            a2 = a - math.radians(9); dt = np.array([[1.15 * R * math.sin(a2), 0.12 * R + t_ * 0.11 * R, 1.15 * R * math.cos(a2)] for t_ in (-1, 1)])
            tube('CapDart%d' % k, xf(dt), np.array([0.018 * R, 0.006 * R]), ring=6)
    # volutes: a spiral band on each end, facing us, rolled into a bolster towards the wall
    for side in (-1, 1):
        k = np.linspace(0, 4.4 * math.pi, 200)
        rs = 0.58 * R * np.exp(-0.13 * k)
        cx0, cy0 = side * 1.18 * R, 0.0
        sx_, sy_ = cx0 + side * rs * np.cos(k), cy0 + rs * np.sin(k)
        pts = np.stack([sx_, sy_, np.full_like(k, 1.0 * R)], -1)
        tube('CapVolute%d' % side, xf(pts), np.linspace(0.085 * R, 0.04 * R, len(k)), ring=10)
        if DETAIL:                                   # the fillet inside the channel, half a turn behind the rim
            k2 = k + 1.0 * math.pi; rs2 = 0.58 * R * np.exp(-0.13 * k2)
            p2 = np.stack([cx0 + side * rs2 * np.cos(k2), cy0 + rs2 * np.sin(k2), np.full_like(k2, 0.96 * R)], -1)
            tube('CapFillet%d' % side, xf(p2), np.linspace(0.035 * R, 0.018 * R, len(k2)), ring=8)
        # the scroll's channel: a sunk ribbon behind the rim, so the spiral has depth
        Vr = np.concatenate([np.stack([sx_, sy_, np.full_like(k, 0.98 * R)], -1), np.stack([sx_, sy_, np.full_like(k, 0.70 * R)], -1)])
        nk = len(k); Fr = np.array([[i, i + 1, nk + i + 1, nk + i] for i in range(nk - 1)])
        mesh('CapScroll%d' % side, xf(Vr), Fr)
        eye = np.stack([cx0 + 0.07 * R * np.cos(np.linspace(0, 6.28, 16)), cy0 + 0.07 * R * np.sin(np.linspace(0, 6.28, 16)), np.full(16, 1.0 * R)], -1)
        tube('CapEye%d' % side, xf(np.vstack([eye[:1] - [0, 0, 0.05 * R], eye[:1] + [0, 0, (0.05 if DETAIL else 0) * R]])), np.array([0.09 * R, (0.07 if DETAIL else 0.09) * R]), ring=12)
        bol = np.stack([np.full(20, cx0), np.full(20, cy0), np.linspace(-0.2 * R, 0.95 * R, 20)], -1)
        tube('CapBolster%d' % side, xf(bol), 0.40 * R, ring=24)
capital(C['capital'])
if TEXTURE:                                         # the capital weathered like the drums
    cpc = C['capital']; Rc = cpc['r'] * U; Mc = rotz(math.radians(cpc['rot'])); cc_ = P(cpc['cx'], cpc['cy'])
    def bite(ob, n, r0, r1, d0, d1, pick=None):     # chips: dents pushed in towards the piece's middle
        co = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
        c0 = co.mean(0); cand = np.arange(len(co)) if pick is None else np.nonzero(pick(co))[0]
        if not len(cand): return
        for _ in range(n):
            p0 = co[int(trng.choice(cand))]; r = trng.uniform(r0, r1) * U; dpt = trng.uniform(d0, d1) * U
            w = np.clip(1 - (np.linalg.norm(co - p0, axis=1) / r) ** 2, 0, 1) ** 1.2
            dirv = co - c0; dirv /= np.linalg.norm(dirv, axis=1, keepdims=True) + 1e-9
            co -= dirv * (dpt * w)[:, None]
        ob.data.vertices.foreach_set('co', co.ravel()); ob.data.update()
    loc = lambda co: (co - cc_) @ Mc
    for ob in [o for o in scene.objects if o.name.startswith(('Cap', 'Base'))]:
        if ob.name.startswith('CapAbacus'):
            ax_, az_ = 1.45 * Rc * (0.94 if ob.name.endswith('2') else 1), 1.25 * Rc
            bite(ob, 10, 2.0, 5.0, 0.8, 2.2, lambda co: (np.abs(loc(co)[:, 0]) > 0.8 * ax_))            # the corners
            bite(ob, 10, 1.0, 3.0, 0.5, 1.4)
            for t_ in np.linspace(0, 1, 26):                                                           # a crack across the front
                pass
            co = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); q = loc(co)
            line = -0.3 * ax_ + 0.5 * (q[:, 1] - 0.3 * Rc) * 2.0 + 0.04 * Rc * np.sin(q[:, 1] / Rc * 40)
            w = np.clip(1 - np.abs(q[:, 0] - line) / (0.035 * Rc), 0, 1) * (q[:, 2] > 0.5 * az_)
            q[:, 2] -= 0.10 * Rc * w ** 0.7
            ob.data.vertices.foreach_set('co', (q @ Mc.T + cc_).ravel()); ob.data.update()
        elif ob.name.startswith(('CapVolute', 'CapScroll', 'CapEgg', 'CapEchinus')):
            bite(ob, 6 if ob.name.startswith('CapEgg') else 14, 1.0, 3.5, 0.4, 1.4)
        elif ob.name == 'Base' and DETAIL:
            bite(ob, 30, 1.0, 3.0, 0.4, 1.2)
        if DETAIL and ob.name.startswith(('Cap', 'Base')):         # weathered micro-relief on the capital and the base too
            co = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
            dirv = co - co.mean(0); dirv /= np.linalg.norm(dirv, axis=1, keepdims=True) + 1e-9
            er = waves(24, 1 / (6.0 * U), 1 / (1.2 * U), 77 + len(co) % 97)
            co -= dirv * (env('EROSION3D', 0.55) * U * (0.5 + 0.5 * er(co)))[:, None]
            ob.data.vertices.foreach_set('co', co.ravel()); ob.data.update()
        if False:
            bite(ob, 16, 1.5, 4.0, 0.6, 1.6)
        elif ob.name == 'CapNeck':
            bite(ob, 24, 1.0, 4.0, 0.5, 1.5)
            co = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); q = loc(co)
            thq = np.arctan2(q[:, 0], q[:, 2]); rq = np.hypot(q[:, 0], q[:, 2])
            for (y0, sl, wd, dp) in ((-0.5, 0.35, 0.05, 0.16), (-0.3, -0.5, 0.03, 0.10)):            # one wide crack, one hairline
                line = y0 * Rc + sl * Rc * thq + 0.03 * Rc * np.sin(thq * 9)
                w = np.clip(1 - np.abs(q[:, 1] - line) / (wd * Rc), 0, 1) * (np.abs(thq) < 1.3)
                rq = rq - dp * Rc * w ** 0.7
            q[:, 0], q[:, 2] = rq * np.sin(thq), rq * np.cos(thq)
            ob.data.vertices.foreach_set('co', (q @ Mc.T + cc_).ravel()); ob.data.update()

# ---------------------------------------------------------------- rubble: a mound and loose chunks
xs, ys_ = np.linspace(40, REF_W, 220), np.linspace(480, REF_H + 20, 120)
GX, GY = np.meshgrid(xs, ys_)
Hm = np.zeros_like(GX)
for (mx, my, sx, sy, hz) in C['mound']:
    Hm = np.maximum(Hm, 1.5 * hz * np.exp(-(((GX - mx) / sx) ** 2 + ((GY - my) / sy) ** 2) * 2.2))
wv = waves(18, 0.02, 0.3, SEED + 3)
G3 = np.stack([GX, GY, np.zeros_like(GX)], -1).reshape(-1, 3)
wr = waves(24, 0.15, 0.9, SEED + 5)
Hm = Hm * (0.75 + 0.35 * wv(G3).reshape(GX.shape)) + np.clip(Hm, 0, 6) * 0.5 * np.abs(wr(G3).reshape(GX.shape))   # rocky
Hm = np.maximum(Hm - 1.0, 0)
Vm = np.stack([(GX - REF_W / 2) * U, (REF_H / 2 - GY) * U, Hm * U], -1).reshape(-1, 3)
mesh('Mound', Vm, grid_faces(len(ys_), len(xs), wrap=False))
def rock(name, x, y, s, z):
    n = 5; th, ph = np.meshgrid(np.linspace(0, 2 * math.pi, 2 * n, endpoint=False), np.linspace(0.3, math.pi - 0.3, n))
    d = np.stack([np.sin(ph) * np.cos(th), np.cos(ph), np.sin(ph) * np.sin(th)], -1)
    w = waves(8, 1.0, 4.0, int(rng.integers(1e6)))
    r = s * (1 + 0.45 * w(d.reshape(-1, 3)).reshape(d.shape[:2]))
    V = d * r[..., None] * np.array([1.0, rng.uniform(0.6, 1.0), 0.7])
    for _ in range(7):                                            # fracture faces: flat planar cuts
        nrm = rng.normal(size=3); nrm /= np.linalg.norm(nrm); cut = s * rng.uniform(0.35, 0.8)
        over = np.maximum((V @ nrm) - cut, 0); V = V - over[..., None] * nrm
    V = V @ rotz(rng.uniform(0, 6.28)).T
    Vv = V.reshape(-1, 3) * U + P(x, y, z)
    Vv = np.vstack([Vv, P(x, y, z) + [0, s * U, 0], P(x, y, z) - [0, s * U, 0]])
    F = grid_faces(n, 2 * n)
    mesh(name, Vv, F, smooth=False)
for k in range(int(C['chunks'] * 1.5)):
    mx, my, sx, sy, hz = C['mound'][0] if k % 2 == 0 else C['mound'][int(rng.integers(len(C['mound'])))]
    x, y = mx + rng.normal(0, sx * 0.4), my + rng.normal(0, sy * 0.5)
    gi, gj = int(np.clip((y - 480) / (REF_H + 20 - 480) * 119, 0, 119)), int(np.clip((x - 40) / (REF_W - 40) * 219, 0, 219))
    rock('Chunk%d' % k, x, y, rng.uniform(5, 18), Hm[gi, gj] * 0.85)

# ---------------------------------------------------------------- the vine
def vine_path(spec):
    pts = []
    for s in spec:
        if s[0] == 'p': pts.append(P(s[1], s[2], s[3]))
        else: pts.append(on_drum(s[1], s[2], s[3], lift=3.5))
    return spline(pts, 14)

def strands(name, path, r0, r1, n=3, twist=0.35, seed=0):
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    rad = np.interp(L, [0, L[-1]], [r0, r1]) * U
    T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    N = np.cross(T, [0, 0, 1.0]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; B = np.cross(T, N)
    for k in range(n):
        ph = 2 * math.pi * k / n + np.cumsum(np.r_[0, np.diff(L)] / (1.6 * rad))   # a turn every ~15 radii
        off = 0.42 * rad[:, None] * (np.cos(ph)[:, None] * N + np.sin(ph)[:, None] * B)
        rk = rad * 0.66
        if DETAIL:                                                                 # knots: bulges here and there along each strand
            kn = np.zeros(n_pts := len(path)); kr = np.random.default_rng(seed * 7 + k)
            for _ in range(max(1, n_pts // 18)):
                c_ = kr.integers(n_pts); kn += np.exp(-((np.arange(n_pts) - c_) / kr.uniform(1.5, 3.5)) ** 2) * kr.uniform(0.25, 0.55)
            rk = rk * (1 + kn)
        tube('%s%d' % (name, k), path + off, rk, ring=12 if DETAIL else 8, bark=0.22, seed=seed + k)

strands('Vine', vine_path(C['vine']), 9.0, 3.6, seed=10)
strands('VineB', vine_path(C['vine2']), 6.5, 2.6, n=3, seed=20)
for j, (di, v) in enumerate(C.get('wreaths', [])):
    ring = [on_drum(di, v + 0.035 * math.sin(math.radians(a) * 2.0 + j), a, lift=3.0) for a in range(-115, 116, 23)]
    ring2 = [on_drum(di, v - 0.03 * math.sin(math.radians(a) * 2.0 + j), a, lift=4.5) for a in range(115, -116, -23)]
    strands('Wreath%d' % j, spline(ring + ring2, 10), 5.5, 4.0, n=3, seed=50 + j)
for j, rt in enumerate(C['roots']):
    pts = [P(x, y, 0) for x, y in rt]
    pts = [p + [0, 0, (drum_surface_z(x, y) / U * 0 + max(5.0, float(Hm[int(np.clip((y - 480) / 209 * 119, 0, 119)), int(np.clip((x - 40) / 418 * 219, 0, 219))]) * 0.9 + 2)) * U] for p, (x, y) in zip(pts, rt)]
    strands('Root%d' % j, spline(pts, 12), 13.0 - j * 1.4, 4.0, n=3, twist=0.5, seed=30 + j)

# ---------------------------------------------------------------- olive sprigs
leaf_n = 0
def leaf(name, base, dirv, normal_tilt, L, W, curl):
    ns, nw = (34, 13) if DETAIL else (22, 9) if TEXTURE else (12, 5)
    s = np.linspace(0, 1, ns); v = np.linspace(-1, 1, nw)
    S, Vv = np.meshgrid(s, v, indexing='ij')
    half = W * np.sin(np.pi * np.clip(S, 0, 1) ** 0.85) ** 0.9                      # narrow lanceolate, pointed
    if DETAIL:                                                                     # an uneven, slightly wavy edge
        half = half * (1 + 0.10 * np.sin(S * np.pi * 9 + rng.uniform(0, 6.28)) * np.sign(Vv) + 0.05 * np.sin(S * np.pi * 21 + rng.uniform(0, 6.28)))
    x = S * L; y = Vv * half; z = 0.35 * W * (1 - Vv ** 2) - 0.25 * W + curl * L * (S ** 2) * 0.25   # folded on the midrib, curled
    if TEXTURE:                                                                    # a raised midrib and fine side veins
        nv_, dv_ = (8, 0.34) if DETAIL else (6, 0.18)
        z = z + (0.30 * W * np.abs(Vv) - 0.15 * W if DETAIL else 0) + 0.16 * W * np.exp(-(Vv / 0.16) ** 2) - dv_ * W * np.exp(-(((S * nv_ - np.abs(Vv) * 1.3) % 1) - 0.5) ** 2 / 0.012) * (np.abs(Vv) > 0.2) * (np.abs(Vv) < 0.9)
    Vl = np.stack([x, y, z], -1).reshape(-1, 3)
    # orientation: along dirv (in the wall plane), turned about its own axis by normal_tilt
    d = dirv / np.linalg.norm(dirv); side = np.array([-d[1], d[0], 0.0]); up = np.array([0, 0, 1.0])
    ct, st = math.cos(normal_tilt), math.sin(normal_tilt)
    sd, uz = side * ct + up * st, -side * st + up * ct
    Vw = base + (Vl[:, :1] * d + Vl[:, 1:2] * sd + Vl[:, 2:3] * uz) * U
    F = grid_faces(ns, nw, wrap=False)
    # a thin back sheet so it has some thickness
    back = Vw - uz * env('LEAF_THICK', 1.4 if DETAIL else 0.5) * U
    Vall = np.vstack([Vw, back]); Fb = F[:, ::-1] + len(Vw)
    return Vall, np.vstack([F, Fb])

LV, LF, OV, OF = [], [], [], []
def add(lst_v, lst_f, V, F):
    off = sum(len(a) for a in lst_v); lst_v.append(V); lst_f.append(F + off)

def olive(base, s):
    n = 14 if DETAIL else 8; th, ph = np.meshgrid(np.linspace(0, 2 * math.pi, 2 * n, endpoint=False), np.linspace(0.2, math.pi - 0.2, n))
    d = np.stack([np.sin(ph) * np.cos(th) * 1.0, np.cos(ph) * 1.3, np.sin(ph) * np.sin(th)], -1)
    if DETAIL: d = d * (1 - 0.12 * np.exp(-((ph - 0.2) / 0.35) ** 2))[..., None] * 1.15   # the stalk's dimple; a little fuller
    d = d.reshape(-1, 3)
    V = base + d * s * U
    V = np.vstack([V, base + [0, 1.3 * s * U, 0], base - [0, 1.3 * s * U, 0]])
    return V, grid_faces(n, 2 * n)

SPRIGS = []
for (x, y, ang, length, nl, nol) in C['sprigs']:
    SPRIGS.append((x, y, ang, length, nl, nol))
    for k in range(int(rng.integers(1, 3))):
        SPRIGS.append((x + rng.normal(0, 4), y + rng.normal(0, 4), ang + rng.choice([-1, 1]) * rng.uniform(20, 45),
                       length * rng.uniform(0.5, 0.8), max(4, int(nl * 0.65)), int(rng.integers(0, 2))))
def surf(p, lift):                                 # a point lifted onto the column's surface (or the wall) at its x, y
    x, y = p[0] / U + REF_W / 2, REF_H / 2 - p[1] / U
    q = p.copy(); q[2] = (drum_surface_z(x, y) / U + lift) * U; return q
for (x, y, ang, length, nl, nol) in SPRIGS:
    a = math.radians(ang + rng.normal(0, 8))
    bend = rng.uniform(-0.8, 0.8)
    cur = P(x, y, 0); stem = [surf(cur, 2.5)]
    for t in np.linspace(0, 1, 16)[1:]:
        aa = a + bend * t; cur = cur + np.array([math.cos(aa), math.sin(aa), 0]) * (length / 15) * U
        stem.append(surf(cur, 2.5 + 2.0 * t))
    stem = np.array(stem)
    tube('Stem', stem, np.linspace(1.6, 0.7, len(stem)) * U, ring=6)
    # leaves: random sides and spacing, lying along the stem and close over the surface, a fan of 3 at the tip
    ts_ = np.sort(rng.uniform(0.12, 0.95, nl))
    for j, t in enumerate(ts_):
        i = min(int(t * (len(stem) - 1)), len(stem) - 2)
        base = stem[i]; sdir = stem[i + 1] - stem[i]; sdir[2] = 0; sdir /= np.linalg.norm(sdir) + 1e-9
        sgn = (1 if j % 2 == 0 else -1) if rng.random() < 0.7 else rng.choice([-1, 1])
        off = math.radians(sgn * rng.uniform(14, 48))
        ldir = np.array([sdir[0] * math.cos(off) - sdir[1] * math.sin(off), sdir[0] * math.sin(off) + sdir[1] * math.cos(off), 0])
        L = LEAF_LEN * rng.uniform(0.75, 1.15) * (0.85 + 0.25 * t); W = LEAF_W * rng.uniform(0.8, 1.15)
        Vl, Fl = leaf('Leaf', base + [0, 0, rng.uniform(0.3, 2.5) * U], ldir, rng.uniform(-0.5, 0.5), L, W, rng.uniform(-0.5, 0.7))
        add(LV, LF, Vl, Fl)
    tip = stem[-1]; tdir = stem[-1] - stem[-2]; tdir[2] = 0; tdir /= np.linalg.norm(tdir) + 1e-9
    for off in (-0.45, 0.0, 0.45):
        dv = np.array([tdir[0] * math.cos(off) - tdir[1] * math.sin(off), tdir[0] * math.sin(off) + tdir[1] * math.cos(off), 0])
        Vl, Fl = leaf('Leaf', tip, dv, rng.uniform(-0.4, 0.4), LEAF_LEN * rng.uniform(0.8, 1.0), LEAF_W, 0.2); add(LV, LF, Vl, Fl)
    if nol:                                            # a small group of olives, touching
        i = int(rng.uniform(0.3, 0.7) * (len(stem) - 1)); c0 = stem[i] + np.array([0, -4.0, 3.0]) * U
        for k in range(nol + int(rng.integers(0, 2))):
            Vo, Fo = olive(c0 + np.array([rng.normal(0, 3.2), rng.normal(0, 3.2), rng.uniform(0, 1.5)]) * U, rng.uniform(3.4, 4.3))
            add(OV, OF, Vo, Fo)

mesh('Leaves', np.vstack(LV), np.vstack(LF))
if OV: mesh('Olives', np.vstack(OV), np.vstack(OF))
leaf_count = len(LV)

if DETAIL:                                          # a broken flute fragment in the rubble (made last: the layout above stays as approved)
    rng_keep = rng; rng = trng
    fx, fy = (300, 650) if NAME == 'left' else (185, 625)
    drum(len(drum_xf), dict(cx=fx, top=fy - 22, bot=fy + 22, r=16, tilt=72.0 if NAME == 'left' else -64.0, brk=(1, 1), crack=None))
    for j_ in range(3):                              # more broken pieces in the rubble
        bx_, by_ = C['mound'][0][0] + trng.uniform(-90, 90), C['mound'][0][1] + trng.uniform(-10, 25)
        drum(len(drum_xf), dict(cx=bx_, top=by_ - trng.uniform(8, 14), bot=by_ + trng.uniform(8, 14), r=trng.uniform(9, 14), tilt=trng.uniform(-80, 80), brk=(1, 1), crack=None))
    for (x, y, ang, length, nl, nol) in SPRIGS[::3]:   # small curling tendrils near the sprig bases
        a = math.radians(ang + 40); t_ = np.linspace(0, 3.2 * math.pi, 40); r_ = np.linspace(7, 1.5, 40)
        cx_, cy_ = x + 6 * math.cos(a), y - 6 * math.sin(a)
        pts_ = [P(cx_ + rr_ * math.cos(tt_), cy_ - rr_ * math.sin(tt_), drum_surface_z(cx_, cy_) / U + 3.5) for tt_, rr_ in zip(t_, r_)]
        tube('Tendril', np.array(pts_), np.linspace(0.7, 0.35, 40) * U, ring=6)
    rng = rng_keep

# ---------------------------------------------------------------- light, camera, render
sun = bpy.data.lights.new('Sun', 'SUN'); sun.energy = env('SUN', 3.2); sun.angle = math.radians(env('SUN_ANGLE', 12))
so = bpy.data.objects.new('Sun', sun); scene.collection.objects.link(so)
d = np.array([-0.55, 0.62, env('SUN_Z', 0.9)]); d /= np.linalg.norm(d); d = -d
so.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(-d[0], d[1]))
world = bpy.data.worlds.new('W'); scene.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (env('FILL', 0.35),) * 3 + (1,)
cd = bpy.data.cameras.new('Cam'); cd.type = 'ORTHO'; cd.ortho_scale = REF_W * U; cd.sensor_fit = 'HORIZONTAL'
cd.clip_start = 0.01; cd.clip_end = 20
cam = bpy.data.objects.new('Cam', cd); scene.collection.objects.link(cam); cam.location = (0, 0, 8); scene.camera = cam
r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = RW, round(RW * REF_H / REF_W), 100
r.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in r.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
ee = scene.eevee
for k, v in (('taa_render_samples', 64), ('use_shadows', True), ('use_raytracing', True), ('use_fast_gi', True),
             ('fast_gi_distance', 0.4), ('shadow_ray_count', 2), ('shadow_step_count', 8), ('use_gtao', True), ('gtao_distance', 0.3)):
    if hasattr(ee, k):
        try: setattr(ee, k, v)
        except Exception: pass
scene.view_settings.view_transform = 'Standard'
r.image_settings.file_format = 'PNG'
polys = sum(len(o.data.polygons) for o in scene.objects if o.type == 'MESH')
if PASS == 'buried':
    R0 = C['drums'][0]['r']; BZ = R0 * env('BURY', 0.55)                     # px: the wall's surface, BURY x the radius in front of the axis
    SHOW = math.sqrt(1 - env('BURY', 0.55) ** 2)                              # the share of the shaft's width that shows
    LIFT = env('BURY_LIFT', 22.0)
    for o in scene.objects:
        if o.type == 'MESH' and o.name.startswith(('Cap', 'Mound', 'Chunk', 'Root', 'Base')): o.location.z += LIFT * U
    # the thin parts (leaves, olives, stems, vine, roots) follow what shows: lifted by however far the wall now stands
    # in front of the surface they lay on (the shaft's sides sink, so their leaves come to lie on the wall instead)
    def shown_surface(X, Y):
        best = np.zeros_like(X)
        for D in drum_xf:
            q = (np.stack([X, Y, np.zeros_like(X)], -1) - D['ctr']) @ D['M']
            ins = (np.abs(q[:, 1]) <= D['h'] / 2) & (np.abs(q[:, 0]) < D['R'])
            best = np.where(ins, np.maximum(best, np.sqrt(np.clip(D['R'] ** 2 - q[:, 0] ** 2, 0, None))), best)
        return best
    for o in scene.objects:
        if o.type != 'MESH' or not o.name.startswith(('Leaves', 'Olives', 'Stem', 'Vine', 'Wreath', 'Root')): continue
        co = np.zeros(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
        co[:, 2] += np.maximum(0, BZ * U + 0.5 * U - shown_surface(co[:, 0], co[:, 1])) + (o.location.z if False else 0)
        o.data.vertices.foreach_set('co', co.ravel()); o.data.update()
    if TEXTURE:                                      # grit where each column comes out of the wall
        D0 = drum_xf[0]; half = math.sqrt(max(D0['R'] ** 2 - (BZ * U) ** 2, 0))
        for k in range(int(env('GRIT', 46))):
            side = trng.choice([-1, 1]); v = trng.uniform(-0.48, 0.48)
            q = np.array([side * (half + trng.uniform(-0.5, 3.0) * U), v * D0['h'], 0.0]) @ D0['M'].T + D0['ctr']
            rock('Grit%d' % k, q[0] / U + REF_W / 2, REF_H / 2 - q[1] / U, trng.uniform(1.2, 3.2), BZ - 0.5)
    # the wall: a gently uneven slab surface at BZ
    ROOMWALL = env('ROOMWALL', 0) > 0                # the room's own wall: the same stone and light, page-wide, nothing on it
    RW_HALF = env('ROOM_W_PX', 1350) / 2              # reference px across the window (100vh = 689 px tall)
    wx0, wx1 = (REF_W / 2 - RW_HALF - 20, REF_W / 2 + RW_HALF + 20) if ROOMWALL else (-40, REF_W + 40)
    gx_, gy_ = np.meshgrid(np.linspace(wx0, wx1, int((wx1 - wx0) / 1.9)), np.linspace(-40, REF_H + 40, 385))
    wz = waves(16, 0.01, 0.12, SEED + 9)
    Z = BZ + env('WALL_UNEVEN', 1.4) * wz(np.stack([gx_, gy_, np.zeros_like(gx_)], -1).reshape(-1, 3)).reshape(gx_.shape)
    if env('FILLET', 0) > 0:
        Xw, Yw = (gx_ - REF_W / 2) * U, (REF_H / 2 - gy_) * U; fil = np.zeros_like(Z)
        for D in drum_xf:
            q = (np.stack([Xw, Yw, np.zeros_like(Xw)], -1) - D['ctr']) @ D['M']
            half = math.sqrt(max(D['R'] ** 2 - (BZ * U) ** 2, 0)); dx = (np.abs(q[..., 0]) - half) / U
            ok = (np.abs(q[..., 1]) <= D['h'] / 2) & (dx > -0.5)
            fil = np.maximum(fil, np.where(ok, np.exp(-np.maximum(dx, 0) / env('FILLET_R', 5.0)), 0))
        Z = Z + env('FILLET', 0) * fil
    Vw = np.stack([(gx_ - REF_W / 2) * U, (REF_H / 2 - gy_) * U, Z * U], -1).reshape(-1, 3)
    bpy.data.objects.remove(WALL)
    WALLB = mesh('WallB', Vw, grid_faces(gx_.shape[0], gx_.shape[1], wrap=False)[:, ::-1])
    # one dark stone on everything: dark neutral grey, fine grain, soft mottle, pores; honed
    nt = CLAY.node_tree; nt.nodes.clear()
    N_ = lambda t: nt.nodes.new(t)
    out = N_('ShaderNodeOutputMaterial'); bs = N_('ShaderNodeBsdfPrincipled'); tc = N_('ShaderNodeTexCoord')
    def noise(scale, detail):
        n = N_('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
        nt.links.new(tc.outputs['Object'], n.inputs['Vector']); return n.outputs['Fac']
    def math_(op, a, b):
        m = N_('ShaderNodeMath'); m.operation = op
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): m.inputs[i].default_value = v
            else: nt.links.new(v, m.inputs[i])
        return m.outputs[0]
    fine, mid = noise(160.0, 4.0), noise(env('MOTTLE_SCALE', 14.0), 3.0)
    vor = N_('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 70.0; nt.links.new(tc.outputs['Object'], vor.inputs['Vector'])
    pore = math_('SUBTRACT', 1.0, math_('MULTIPLY', env('PORES', 0.5), math_('SUBTRACT', 1.0, math_('MINIMUM', math_('DIVIDE', vor.outputs['Distance'], 0.09), 1.0))))
    f = math_('ADD', 1.0, math_('ADD', math_('MULTIPLY', math_('SUBTRACT', fine, 0.5), env('GRAIN', 0.55)), math_('MULTIPLY', math_('SUBTRACT', mid, 0.5), env('MOTTLE', 0.2))))
    STONE_TEX = os.environ.get('STONE_TEX')           # the room bake (tools/make_hero.py room mode: the hero's stone.py at the dark level)
    if STONE_TEX:
        img = bpy.data.images.load(os.path.abspath(STONE_TEX)); img.colorspace_settings.name = 'sRGB'
        TW = env('STONE_TEX_W', 1352.0) * U                                       # its width in the scene (2880 px over ~1352 ref px: the room's scale)
        def stex(proj):
            mp_ = N_('ShaderNodeMapping'); mp_.vector_type = 'POINT'
            mp_.inputs['Scale'].default_value = (1 / TW, 1 / (TW * img.size[1] / img.size[0]), 1 / TW); mp_.inputs['Location'].default_value = (0.5, 0.5, 0.0)
            nt.links.new(tc.outputs['Object'], mp_.inputs['Vector'])
            ti = N_('ShaderNodeTexImage'); ti.image = img; ti.extension = 'REPEAT'; ti.projection = proj
            if proj == 'BOX': ti.projection_blend = 0.3
            nt.links.new(mp_.outputs['Vector'], ti.inputs['Vector']); return ti
        tview = stex('FLAT')                                                       # the albedo mottle: along the view, straight across every outline
        lum = N_('ShaderNodeRGBToBW'); nt.links.new(tview.outputs['Color'], lum.inputs[0])
        f = math_('ADD', 1.0, math_('MULTIPLY', math_('SUBTRACT', math_('DIVIDE', lum.outputs[0], env('STONE_TEX_MEAN', 0.0071)), 1.0), env('STONE_K', 1.6)))
        f = math_('MAXIMUM', f, 0.2)
        v = math_('MULTIPLY', f, env('ALB', 0.030) * env('OBJ_LIFT', 1.0))
    else:
        v = math_('MULTIPLY', math_('MULTIPLY', f, pore), env('ALB', 0.030) * env('OBJ_LIFT', 1.0))   # the carving, OBJ_LIFT x the wall
    cc = N_('ShaderNodeCombineColor'); [nt.links.new(v, cc.inputs[i]) for i in range(3)]
    if TEXTURE:
        ao = N_('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = env('DIRT_DIST', 0.05); ao.samples = 16
        dirt = math_('ADD', 1.0 - env('DIRT', 0.45), math_('MULTIPLY', ao.outputs['AO'], env('DIRT', 0.45)))
        spk = math_('ADD', 1.0, math_('MULTIPLY', math_('SUBTRACT', noise(520.0, 2.0), 0.5), env('SPECK', 0.35)))
        mul = N_('ShaderNodeMixRGB') if 'ShaderNodeMixRGB' in dir(bpy.types) else None
        k_ = math_('MULTIPLY', dirt, spk)
        mm = N_('ShaderNodeVectorMath'); mm.operation = 'SCALE'; nt.links.new(cc.outputs[0], mm.inputs[0]); nt.links.new(k_, mm.inputs['Scale'])
        nt.links.new(mm.outputs[0], bs.inputs['Base Color'])
    else:
        nt.links.new(cc.outputs[0], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = env('ROUGH', 0.55)
    if 'Specular IOR Level' in bs.inputs: bs.inputs['Specular IOR Level'].default_value = env('SPEC', 0.1)
    bump = N_('ShaderNodeBump'); bump.inputs['Strength'].default_value = env('BUMP', 0.25); bump.inputs['Distance'].default_value = 0.002
    if STONE_TEX:                                     # the fine grain as bump, box-projected so the shaft's sides don't smear
        tbox = stex('BOX'); lb = N_('ShaderNodeRGBToBW'); nt.links.new(tbox.outputs['Color'], lb.inputs[0])
        nt.links.new(lb.outputs[0], bump.inputs['Height']); bump.inputs['Distance'].default_value = env('BUMP_DIST', 0.004)
    else:
        nt.links.new(noise(260.0, 2.0), bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], bs.inputs['Normal'])
    nt.links.new(bs.outputs[0], out.inputs['Surface'])
    alb_node = v.node
    WALLSTONE = CLAY.copy(); WALLSTONE.name = 'WallStone'                    # the wall: the same stone at ALB
    for n_ in WALLSTONE.node_tree.nodes:
        if n_.type == 'MATH' and n_.operation == 'MULTIPLY' and abs(n_.inputs[1].default_value - env('ALB', 0.030) * env('OBJ_LIFT', 1.0)) < 1e-9:
            n_.inputs[1].default_value = env('ALB', 0.030)
    WALLB.data.materials[0] = WALLSTONE
    if NAME == 'left':                                                        # the tilted upper drums: no notches below the wall
        for o in scene.objects:
            if o.name in ('Drum1', 'Drum2'): o.location.z += env('DRUM_LIFT', 6.0) * U
    sun.angle = math.radians(env('SUN_ANGLE', 30)); sun.energy = env('SUN', 3.0)
    if hasattr(sun, 'use_shadow'): sun.use_shadow = env('SHADOW', 0) > 0           # no cast shadows (the hero has none); AO in the crevices
    for k, v_ in (('use_shadows', True), ('use_raytracing', True), ('use_fast_gi', True), ('fast_gi_distance', env('GI_DIST', 0.25)), ('taa_render_samples', 96)):
        if hasattr(ee, k):
            try: setattr(ee, k, v_)
            except Exception: pass
    scene.view_settings.view_transform = 'Standard'; scene.view_settings.exposure = env('EXPO', 0.0)
    if ROOMWALL:                                     # render the wall alone, page-wide, and stop
        for o in scene.objects:
            if o.type == 'MESH' and o is not WALLB: o.hide_render = True
        cd.ortho_scale = 2 * RW_HALF * U
        r.resolution_x, r.resolution_y = int(env('ROOM_RX', 3840)), int(env('ROOM_RY', 1960))
        r.filepath = os.path.join(OUT, 'roomwall.png'); tb = time.time(); bpy.ops.render.render(write_still=True)
        print('ROOMWALL %.1f s' % (time.time() - tb)); raise SystemExit(0)
    r.filepath = os.path.join(OUT, 'buried-%s.png' % NAME)
    tb = time.time(); bpy.ops.render.render(write_still=True); tr = time.time() - tb
    # bwall: the wall alone (everything else hidden), for the darkening the column makes on it
    hid = [o for o in scene.objects if o.type == 'MESH' and o is not WALLB]
    for o in hid: o.hide_render = True
    r.filepath = os.path.join(OUT, 'bwall-%s.png' % NAME); bpy.ops.render.render(write_still=True)
    for o in hid: o.hide_render = False
    # bmask: what stands out of the wall
    WM = bpy.data.materials.new('WallBlack'); WM.use_nodes = True; WM.node_tree.nodes.clear()
    o_ = WM.node_tree.nodes.new('ShaderNodeOutputMaterial'); e_ = WM.node_tree.nodes.new('ShaderNodeEmission')
    e_.inputs['Color'].default_value = (0, 0, 0, 1); WM.node_tree.links.new(e_.outputs[0], o_.inputs['Surface'])
    WALLB.data.materials[0] = WM
    nt.nodes.clear(); o2 = nt.nodes.new('ShaderNodeOutputMaterial'); e2 = nt.nodes.new('ShaderNodeEmission')
    e2.inputs['Color'].default_value = (1, 1, 1, 1); nt.links.new(e2.outputs[0], o2.inputs['Surface'])
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1); sun.energy = 0
    scene.view_settings.view_transform = 'Raw'; scene.view_settings.exposure = 0
    r.filepath = os.path.join(OUT, 'bmask-%s.png' % NAME); bpy.ops.render.render(write_still=True)
    if env('MAPS', 0) > 0:                           # the hover's maps from the same scene: height, normal, cavity (fold)
        WALLB.data.materials[0] = CLAY
        HM = env('MAP_HMAX', 60.0)                    # height map full scale, ref px above (BZ - 5)
        def emit_from(build):
            nt.nodes.clear(); o3 = nt.nodes.new('ShaderNodeOutputMaterial'); e3 = nt.nodes.new('ShaderNodeEmission')
            nt.links.new(build(), e3.inputs['Color']); nt.links.new(e3.outputs[0], o3.inputs['Surface'])
        def hgt():
            geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); m1 = nt.nodes.new('ShaderNodeMath'); m2 = nt.nodes.new('ShaderNodeMath')
            m1.operation = 'SUBTRACT'; m1.inputs[1].default_value = (BZ - 5) * U; m2.operation = 'DIVIDE'; m2.inputs[1].default_value = HM * U; m2.use_clamp = True
            nt.links.new(geo.outputs['Position'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], m1.inputs[0]); nt.links.new(m1.outputs[0], m2.inputs[0]); return m2.outputs[0]
        def nrm():
            geo = nt.nodes.new('ShaderNodeNewGeometry'); vm = nt.nodes.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'
            vm.inputs[1].default_value = (0.5, 0.5, 0.5); vm.inputs[2].default_value = (0.5, 0.5, 0.5)
            nt.links.new(geo.outputs['Normal'], vm.inputs[0]); return vm.outputs[0]
        def cav():
            ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = env('DIRT_DIST', 0.03) * 1.5; ao.samples = 16; return ao.outputs['AO']
        for nm_, fn, cm, dp in (('mheight', hgt, 'BW', '16'), ('mnormal', nrm, 'RGB', '8'), ('mfold', cav, 'BW', '8')):
            emit_from(fn); r.image_settings.color_mode = cm; r.image_settings.color_depth = dp
            r.filepath = os.path.join(OUT, '%s-%s.png' % (nm_, NAME)); bpy.ops.render.render(write_still=True)
        if 'ao' and nm_ == 'mfold': pass
        import json as _j
        _j.dump({'hmin_px': BZ - 5, 'hmax_px': HM, 'ref_w': REF_W, 'ref_h': REF_H}, open(os.path.join(OUT, 'maps-%s.json' % NAME), 'w'))
    print('BURY %s: wall at %.1f px (shaft R %d: %.0f%% of the radius stands out, %.0f%% of the width shows), lift %.0f px' % (NAME, BZ, R0, 100 * (1 - BZ / R0), 100 * SHOW, LIFT))
elif PASS == 'height':
    # emission only: the clay material emits its z (linear) and the wall emits 0; then the mask (column 1, wall 0)
    def emit(mat, value_from_z):
        nt = mat.node_tree; nt.nodes.clear()
        out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission')
        if value_from_z:
            geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); dv = nt.nodes.new('ShaderNodeMath')
            dv.operation = 'DIVIDE'; dv.inputs[1].default_value = ZMAX_PX * U; dv.use_clamp = True
            nt.links.new(geo.outputs['Position'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], dv.inputs[0]); nt.links.new(dv.outputs[0], em.inputs['Color'])
        else:
            em.inputs['Color'].default_value = (1, 1, 1, 1)
        nt.links.new(em.outputs[0], out.inputs['Surface'])
    WM = bpy.data.materials.new('WallBlack'); WM.use_nodes = True; WM.node_tree.nodes.clear()
    o_ = WM.node_tree.nodes.new('ShaderNodeOutputMaterial'); e_ = WM.node_tree.nodes.new('ShaderNodeEmission')
    e_.inputs['Color'].default_value = (0, 0, 0, 1); WM.node_tree.links.new(e_.outputs[0], o_.inputs['Surface'])
    WALL.data.materials[0] = WM
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1)
    sun.energy = 0
    for k, v in (('use_raytracing', False), ('use_fast_gi', False), ('use_gtao', False), ('use_bloom', False)):
        if hasattr(ee, k):
            try: setattr(ee, k, v)
            except Exception: pass
    scene.view_settings.view_transform = 'Raw'; scene.view_settings.look = 'None'; scene.view_settings.exposure = 0
    r.dither_intensity = 0
    r.image_settings.color_mode = 'BW'; r.image_settings.color_depth = '16'
    tb = time.time()
    emit(CLAY, True); r.filepath = os.path.join(OUT, 'height-%s.png' % NAME); bpy.ops.render.render(write_still=True)
    emit(CLAY, False); r.filepath = os.path.join(OUT, 'mask-%s.png' % NAME); bpy.ops.render.render(write_still=True)
    tr = time.time() - tb
else:
    r.filepath = os.path.join(OUT, 'clay-%s.png' % NAME)
    tb = time.time(); bpy.ops.render.render(write_still=True); tr = time.time() - tb
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, '%s.blend' % NAME), compress=True)
print('COLUMN %s: %d objects, %d polygons, %d leaves, build %.1f s, render %.1f s' % (
    NAME, len([o for o in scene.objects if o.type == 'MESH']), polys, leaf_count, tb - t0, tr))
