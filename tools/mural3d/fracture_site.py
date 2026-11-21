# One planned fracture site of the contact pillar, modelled in Blender (headless, CPU): the pillar patch (our carved
# height map at 1 texel, a solid slab 60 texels thick) broken along DESIGNED crack curves: a main crack from the
# flute down through the egg-and-dart moulding to the block's corner (the stress point) and down the block, with two
# branches; big slabs along it, smaller shards at the junctions, tiny chips at the lips. The pieces are cut the way
# Cell Fracture does it (bisecting by the planes between neighbouring seeds, tilted so the faces are oblique), and
# every break face is made rough: subdivided, then displaced by the same 3D noise on both sides (so the pieces still
# fit exactly): conchoidal scoops, facets, a fine grain. Outer faces: the dark hero stone; break faces: pale fresh
# marble with a fine sparkle. Each crack piece gets a planned opening path (apart from the crack, toward the viewer,
# a few degrees of rotation; more for small shards).
# Run: blender -b -P mural3d/fracture_site.py -- OUT_DIR [closed|open|both] [px]
import os, sys, math, time
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix, noise

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else 'work/story/site'); os.makedirs(OUT, exist_ok=True)
MODE = argv[1] if len(argv) > 1 else 'both'
PX = int(argv[2]) if len(argv) > 2 else 1600
HERE = os.path.dirname(os.path.abspath(__file__))
t0 = time.time(); log = lambda *a: print('[%6.1fs]' % (time.time() - t0), *a, flush=True)
S = 0.01                                    # Blender units per texel
SITE = os.environ.get('SITE', 'A')
HM = np.load(os.path.join(os.path.dirname(HERE), 'work', 'story', 'site_h_%s.npy' % SITE)).astype(np.float32)   # (560, 720) texels
NY, NX = HM.shape
THICK = 60.0
rng = np.random.default_rng(11)

# ---------------------------------------------------------------- the designed cracks (crop texels: x right, y down)
def catmull(ctrl, per=10):
    c = np.asarray(ctrl, float); c = np.vstack([2 * c[0] - c[1], c, 2 * c[-1] - c[-2]]); out = []
    for i in range(1, len(c) - 2):
        p0, p1, p2, p3 = c[i - 1], c[i], c[i + 1], c[i + 2]
        for t in np.linspace(0, 1, per, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(c[-2]); return np.array(out)
DESIGNS = {   # per site: the main crack, two branches, the stress point and the junctions (crop texels)
  'A': ([(330, -20), (334, 60), (352, 122), (430, 182), (468, 236), (472, 330), (456, 430), (474, 580)],
        [(468, 236), (402, 296), (300, 338), (205, 392), (140, 430)], [(456, 430), (530, 468), (612, 520), (700, 548)],
        [((468, 236), 26, 8), ((456, 430), 20, 5), ((352, 122), 16, 4)]),
  'B': ([(372, 250), (360, 300), (338, 330), (322, 400), (318, 470), (310, 580)],        # from the block's corner, through the meander, down a flute
        [(338, 330), (420, 318), (520, 300), (640, 288), (740, 280)], [(372, 250), (380, 170), (420, 90), (440, -20)],
        [((338, 330), 24, 8), ((372, 250), 18, 5), ((318, 470), 14, 3)]),
  'D': ([(200, -20), (205, 120), (230, 240), (330, 262), (430, 270), (520, 272), (560, 400), (580, 580)],   # along the egg-and-dart, breaking eggs, down a flute
        [(230, 240), (150, 300), (90, 360), (20, 430)], [(520, 272), (590, 190), (640, 90), (680, -20)],
        [((230, 240), 24, 7), ((520, 272), 22, 6), ((205, 120), 12, 3)]),
  'C': ([(520, -20), (500, 40), (430, 130), (330, 230), (250, 330), (160, 430), (90, 580)],   # a big diagonal across the block, shattered
        [(330, 230), (420, 300), (470, 380), (520, 470), (560, 580)], [(250, 330), (170, 290), (80, 260), (-20, 250)],
        [((330, 230), 30, 10), ((250, 330), 26, 8), ((500, 40), 16, 4), ((430, 130), 14, 3)]),
}
DM, DA, DB, JUNC = DESIGNS[SITE]
MAIN = catmull(DM, 14); BRA = catmull(DA, 12); BRB = catmull(DB, 12)

def resample(P, step):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    s = np.arange(step / 2, d[-1], step)
    return np.c_[np.interp(s, d, P[:, 0]), np.interp(s, d, P[:, 1])], np.c_[np.gradient(np.interp(s, d, P[:, 0])), np.gradient(np.interp(s, d, P[:, 1]))]

seeds, kind = [], []                          # kind: 0 ground, 1 slab, 2 shard, 3 chip
def add(p, k, z=0.0): seeds.append((float(p[0]), float(p[1]), z)); kind.append(k)
for P, step, off in ((MAIN, 110, 50), (BRA, 95, 36), (BRB, 95, 34)):
    Q, T = resample(P, step)
    for q, tg in zip(Q, T):
        n = np.array([-tg[1], tg[0]]); n /= np.linalg.norm(n) + 1e-9
        for sd in (-1, 1): add(q + sd * n * off * rng.uniform(0.8, 1.2), 1, rng.uniform(-14, 14))
    for q, tg in zip(Q[1::2], T[1::2]):           # tiny chips at the lips
        n = np.array([-tg[1], tg[0]]); n /= np.linalg.norm(n) + 1e-9
        add(q + rng.choice([-1, 1]) * n * rng.uniform(9, 13) + tg / (np.linalg.norm(tg) + 1e-9) * rng.uniform(-10, 10), 3, rng.uniform(-6, 6))
for c, r_, k in JUNC:   # the stress point and the junctions: shards
    for _ in range(k):
        a = rng.uniform(0, 2 * math.pi); add((c[0] + math.cos(a) * r_ * rng.uniform(0.3, 1), c[1] + math.sin(a) * r_ * rng.uniform(0.3, 1)), 2, rng.uniform(-10, 10))
# the solid ground round it: seeds on a grid wherever the stone is far from the cracks, so the broken region is a
# band along the cracks (not the whole patch)
def _cd(p):
    return min(float(np.min(np.hypot(P[:, 0] - p[0], P[:, 1] - p[1]))) for P in (MAIN, BRA, BRB))
for gy in range(-30, NY + 60, 70):
    for gx in range(-30, NX + 60, 70):
        q = (gx + rng.uniform(-12, 12), gy + rng.uniform(-12, 12))
        if _cd(q) > 118 and min(np.hypot(q[0] - j[0][0], q[1] - j[0][1]) for j in JUNC) > 100: add(q, 0, 0.0)
# (and a rim of ground along the patch's edges: the broken band ends inside the patch, never cut straight by its edge)
for t_ in np.arange(0, 1, 1 / 24):
    for q in ((t_ * NX, 14), (t_ * NX + 15, NY - 15), (14, t_ * NY), (NX - 15, t_ * NY + 12)): add(q, 0, 0.0)
SEED = np.array(seeds); KIND = np.array(kind)
# Not every piece of the broken band comes out: the ones that do are never neighbours, so each one leaves its socket
# with stone all round it and is free to turn and drift once it is out (the rest stay, cracked, in place). Shards at
# the junctions first, then chips at the lips, then the slabs nearest the crack.
def _labels():
    gy_, gx_ = np.mgrid[0:NY:2, 0:NX:2]
    lab_ = np.zeros(gy_.shape, np.int32); best_ = np.full(gy_.shape, 1e18)
    for k_, sd in enumerate(SEED):
        d2 = (gx_ - sd[0]) ** 2 + (gy_ - sd[1]) ** 2; m_ = d2 < best_; best_[m_] = d2[m_]; lab_[m_] = k_
    return lab_
_lab = _labels(); ADJ = {i: set() for i in range(len(SEED))}
for a_, b_ in ((_lab[:, 1:], _lab[:, :-1]), (_lab[1:, :], _lab[:-1, :])):
    m_ = a_ != b_
    for x_, y_ in zip(a_[m_], b_[m_]): ADJ[int(x_)].add(int(y_)); ADJ[int(y_)].add(int(x_))
_cd0 = [min(float(np.min(np.hypot(P[:, 0] - sd[0], P[:, 1] - sd[1]))) for P in (MAIN, BRA, BRB)) for sd in SEED]
_pri = sorted([i for i in range(len(SEED)) if KIND[i]], key=lambda i: ({2: 0, 3: 1, 1: 2}[int(KIND[i])], _cd0[i]))
MOVE = set()
for i in _pri:
    if not (ADJ[i] & MOVE): MOVE.add(i)
for i in range(len(SEED)):
    if KIND[i] and i not in MOVE: KIND[i] = 0
log('movers', len(MOVE), 'of', len(_pri), 'broken pieces (never neighbours)')

def crack_normal(p):
    best = None
    for P in (MAIN, BRA, BRB):
        d = np.hypot(P[:, 0] - p[0], P[:, 1] - p[1]); k = int(np.argmin(d))
        if best is None or d[k] < best[0]:
            t = P[min(k + 1, len(P) - 1)] - P[max(k - 1, 0)]; n = np.array([-t[1], t[0]]); n /= np.linalg.norm(n) + 1e-9
            if np.dot(n, np.array(p) - P[k]) < 0: n = -n
            best = (d[k], n, t / (np.linalg.norm(t) + 1e-9))
    return best
# Every crack piece is split at a flat spall surface into a SHELL (comes out) and its SOCKET (stays: the hole). The
# spall depth: slabs deep, shards less, chips shallow; nearer the crack a little deeper. The order of the lift is
# the order of the spall planes (deepest first), and the seeds' heights follow it, so every wall between two pieces
# leans over the one that leaves later: lifting straight out, a piece only ever moves away from the stone still there.
CDIST = np.array([crack_normal(sd[:2])[0] for sd in SEED])
DEPTH = np.zeros(len(SEED)); SPZ = np.zeros(len(SEED))
yy, xx = np.mgrid[0:NY, 0:NX]
for i, sd in enumerate(SEED):
    if KIND[i] == 0: continue
    base = {1: 27.0, 2: 18.0, 3: 10.0}[int(KIND[i])]
    DEPTH[i] = base - min(CDIST[i], 60.0) * {1: 0.08, 2: 0.05, 3: 0.03}[int(KIND[i])] + rng.uniform(-1.0, 1.0)
    SPZ[i] = -DEPTH[i]
mv_ = KIND != 0
SPZ_M = float(SPZ[mv_].mean())
for i in range(len(SEED)):
    SEED[i, 2] = float(np.clip((SPZ_M - SPZ[i]) * 1.0, -24, 24)) if KIND[i] else -45.0
log('seeds', len(SEED), 'slabs', int((KIND == 1).sum()), 'shards', int((KIND == 2).sum()), 'chips', int((KIND == 3).sum()))

# ---------------------------------------------------------------- the slab: top = the carving, sides, bottom
ST = int(os.environ.get('TOP_STEP', 1))            # the carved top's grid (texels): 2 for the page's models
def slab_bm(x0, y0, x1, y1, top=None, bot=None, top_tag=0, bot_tag=0):
    """a slab over the crop: top = a height grid (default the carving), bottom = a height grid or the flat back;
    faces tagged in the 'cap' layer (0: outer stone)"""
    x0, y0 = max(0, int(x0)), max(0, int(y0)); x1, y1 = min(NX - 1, int(x1)), min(NY - 1, int(y1))
    top = HM if top is None else top
    bm = bmesh.new(); capf = bm.faces.layers.int.new('cap')
    xs = list(range(x0, x1 + 1, ST)); ys = list(range(y0, y1 + 1, ST))
    if xs[-1] != x1: xs.append(x1)
    if ys[-1] != y1: ys.append(y1)
    T_ = [[bm.verts.new((x * S, -y * S, top[y, x] * S)) for x in xs] for y in ys]
    if bot is None:
        bxs = xs[::max(1, 8 // ST)]; bys = ys[::max(1, 8 // ST)]
        if bxs[-1] != xs[-1]: bxs.append(xs[-1])
        if bys[-1] != ys[-1]: bys.append(ys[-1])
        B_ = [[bm.verts.new((x * S, -y * S, -THICK * S)) for x in bxs] for y in bys]
    else:
        bxs, bys = xs, ys
        B_ = [[bm.verts.new((x * S, -y * S, bot[y, x] * S)) for x in xs] for y in ys]
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            if top_tag: fs = [(T_[j][i], T_[j + 1][i], T_[j + 1][i + 1]), (T_[j][i], T_[j + 1][i + 1], T_[j][i + 1])]
            else: fs = [(T_[j][i], T_[j + 1][i], T_[j + 1][i + 1], T_[j][i + 1])]
            for q in fs: f = bm.faces.new(q); f[capf] = top_tag
    for j in range(len(bys) - 1):
        for i in range(len(bxs) - 1):
            if bot_tag: fs = [(B_[j][i], B_[j + 1][i + 1], B_[j + 1][i]), (B_[j][i], B_[j][i + 1], B_[j + 1][i + 1])]
            else: fs = [(B_[j][i], B_[j][i + 1], B_[j + 1][i + 1], B_[j + 1][i])]
            for q in fs: f = bm.faces.new(q); f[capf] = bot_tag
    def side(tv, bv): bm.faces.new(list(tv) + list(reversed(bv)))
    side(T_[0], B_[0]); side(list(reversed(T_[-1])), list(reversed(B_[-1])))
    side([r[-1] for r in T_], [r[-1] for r in B_]); side([r[0] for r in reversed(T_)], [r[0] for r in reversed(B_)])
    bm.normal_update(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

# the spall surface under the crack pieces: the carving, eased (a min filter, then a blur), so a shell is a flake of
# even thickness that follows the carving (no plane cutting through the flutes)
def _minf(a, r):
    o = a.copy(); P = np.pad(a, r, mode='edge')
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1): o = np.minimum(o, P[r + dy:r + dy + a.shape[0], r + dx:r + dx + a.shape[1]])
    return o
def _box(a, r):
    for ax in (0, 1):
        P = np.pad(a, [(r, r) if k == ax else (0, 0) for k in (0, 1)], mode='edge'); c = np.cumsum(P, axis=ax, dtype=np.float64)
        c = np.concatenate([np.zeros_like(np.take(c, [0], axis=ax)), c], axis=ax)
        a = (np.take(c, range(2 * r + 1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2 * r - 1), axis=ax)) / (2 * r + 1)
    return a
# (a min filter of radius 18, then two box blurs of radius 9: never above the carving, and no cliffs)
HS = _box(_box(_minf(HM.astype(np.float64), 18), 9), 9)
HS = np.minimum(HS, HM - 1.5).astype(np.float32)
def hm_at(x, y):
    x = min(max(x, 0.0), NX - 1.001); y = min(max(y, 0.0), NY - 1.001); i, j = int(x), int(y); fx, fy = x - i, y - j
    return float((HM[j, i] * (1 - fx) + HM[j, i + 1] * fx) * (1 - fy) + (HM[j + 1, i] * (1 - fx) + HM[j + 1, i + 1] * fx) * fy)

def to3(s): return Vector((s[0] * S, -s[1] * S, (-THICK / 2 + s[2]) * S))
SEED3 = [to3(s) for s in SEED]

# 2D neighbours: seeds whose bisectors can bound a cell (all within a radius)
def neighbours(i):
    d = np.hypot(SEED[:, 0] - SEED[i, 0], SEED[:, 1] - SEED[i, 1])
    return [j for j in np.argsort(d)[1:40] if d[j] < 420]

def noise_disp(p, nrm):
    """The break face's relief at p (same for both pieces): conchoidal scoops (Voronoi cells), facets, grain."""
    q = p * (1.0 / (S * 22.0))
    vd = noise.voronoi(q, distance_metric='DISTANCE', exponent=2.5)[0]
    scoop = (vd[0] - 0.45) * 7.0                                    # conchoidal scoops
    crease = -min(vd[1] - vd[0], 0.35) * 3.0                         # (where two scoops meet: a sharp ridge, a facet edge)
    lip = min(1.0, max(0.0, (0.0 - p.z) / (S * 10.0)) + 0.35)        # (finer near the lip: sharp but not saw-toothed)
    grain = noise.fractal(p * (1.0 / (S * 4.0)), 0.6, 2.0, 3) * 0.3 * lip
    return (scoop + crease + grain) * S

def warp(co):
    p = Vector((co.x, co.y, 0.0))
    e = min(co.x / S, NX - 1 - co.x / S, -co.y / S, NY - 1 + co.y / S)          # (texels to the patch's edge)
    fd = min(1.0, max(0.0, (e - 2.0) / 14.0)); fd = fd * fd * (3 - 2 * fd)      # (the edge itself stays straight)
    return Vector((co.x + fd * noise_disp(p, None), co.y + fd * noise_disp(p + Vector((3.7, -5.1, 0.0)), None), co.z))
def unwarp_xy(x, y):
    """the point whose warp lands on (x, y) (fixed point; the warp's slope is well under 1)"""
    q = Vector((x, y, 0.0))
    for _ in range(6):
        w = warp(q); q = Vector((q.x - (w.x - x), q.y - (w.y - y), 0.0))
    return q

def cut_cell(i, bm):
    capf = bm.faces.layers.int.get('cap')
    for j in neighbours(i):
        a, b = SEED3[i], SEED3[j]
        no = (b - a).normalized(); co = (a + b) * 0.5
        geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
        res = bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6, plane_co=co, plane_no=no, clear_outer=True)
        cut = [e for e in res['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
        if cut:
            fill = bmesh.ops.holes_fill(bm, edges=cut, sides=0)
            gg = KIND[i] == 0 and KIND[j] == 0
            for f in fill['faces']: f[capf] = -1 if gg else min(i, j) * 100000 + max(i, j) + 1
        if not bm.verts: break
    return bm
SPALL_ID0 = 9000000
SPR = np.array([[0.8 * noise_disp(Vector((x * S - 8.3, -y * S + 2.9, 0.0)), None) / S for x in range(NX)] for y in range(NY)], np.float32)
pieces = []
for i in range(len(SEED)):
    R = 60 if KIND[i] else 500
    box = (SEED[i, 0] - R * 3, SEED[i, 1] - R * 3, SEED[i, 0] + R * 3, SEED[i, 1] + R * 3)
    if KIND[i] == 0:
        parts = [('ground', slab_bm(*box))]
    else:
        sp = np.minimum(HS - DEPTH[i] + SPR, HM - 2.0)
        parts = [('shell', slab_bm(*box, bot=sp, bot_tag=SPALL_ID0 + i)), ('socket', slab_bm(*box, top=sp, top_tag=SPALL_ID0 + i))]
    for role, bm in parts:
        cut_cell(i, bm)
        if len(bm.verts) < 4 or len(bm.faces) < 4: bm.free(); log('   (piece %d: no %s)' % (i, role)); continue
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))                  # (outward, every face)
        pieces.append((i, bm, role))
log('split into', sum(1 for p in pieces if p[2] == 'shell'), 'shells and their sockets')

# ---------------------------------------------------------------- rough break faces, materials, objects
def mat(name, base, rough, emit=None, sparkle=False, bump=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*base, 1); b.inputs['Roughness'].default_value = rough
    if bump:
        tex = nt.nodes.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = 900; tex.inputs['Detail'].default_value = 6
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.002
        nt.links.new(tex.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    if sparkle:
        vor = nt.nodes.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 2500
        ramp = nt.nodes.new('ShaderNodeMapRange'); ramp.inputs['From Min'].default_value = 0.0; ramp.inputs['From Max'].default_value = 0.08
        ramp.inputs['To Min'].default_value = 0.15; ramp.inputs['To Max'].default_value = 0.85
        nt.links.new(vor.outputs['Distance'], ramp.inputs['Value']); nt.links.new(ramp.outputs['Result'], b.inputs['Roughness'])
    if emit:
        b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    return m
M_OUT = mat('stone', (0.022, 0.021, 0.020), 0.36, bump=0.25)
M_IN = mat('fresh', (0.42, 0.40, 0.37), 0.7, sparkle=True, bump=0.6)
M_SOCK = mat('socket', (0.10, 0.095, 0.09), 0.85, bump=0.8)                   # (the hole's floor: darker, rougher)

coll = bpy.context.scene.collection
objs = []
RIMS = []
for i, bm, role in pieces:
    # (where a shell reaches the edge of the modelled patch, the hole needs a wall there too: a static copy of the
    #  shell's border faces, facing into the hole)
    if role == 'shell':
        cf = bm.faces.layers.int.get('cap'); bm.normal_update()
        rim = bm.copy(); rc = rim.faces.layers.int.get('cap'); rim.normal_update()
        def onb(v): return v.co.x < 0.5 * S or v.co.x > (NX - 1.5) * S or -v.co.y < 0.5 * S or -v.co.y > (NY - 1.5) * S
        drop = [f for f in rim.faces if not (f[rc] == 0 and all(onb(v) for v in f.verts))]
        bmesh.ops.delete(rim, geom=drop, context='FACES')
        if rim.faces:
            bmesh.ops.reverse_faces(rim, faces=list(rim.faces)); RIMS.append((i, rim, 'rim'))
        else: rim.free()
pieces = pieces + RIMS
for i, bm, role in pieces:
    capf = bm.faces.layers.int.get('cap')
    caps = [f for f in bm.faces if 0 < f[capf] < SPALL_ID0]
    if caps:
        tri = bmesh.ops.triangulate(bm, faces=caps, quad_method='BEAUTY', ngon_method='BEAUTY')
        for _ in range(3):
            ce = {e for f in bm.faces if 0 < f[capf] < SPALL_ID0 for e in f.edges if e.calc_length() > float(os.environ.get("CAP_EDGE", 4)) * S and all(0 <= g[capf] < SPALL_ID0 for g in e.link_faces)}
            if not ce: break
            bmesh.ops.subdivide_edges(bm, edges=list(ce), cuts=1, use_grid_fill=False)
            bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3 and 0 < f[capf] < SPALL_ID0])
    # The break faces' relief: ONE horizontal warp of space D(x, y), the same for all pieces (the walls' scoops,
    # ridges, grain; the spall floor's relief is in its height grid). It depends on (x, y) only, so it commutes with
    # a lift straight out: pieces that separate when lifted before the warp separate after it too.
    # (the warp moves EVERY vertex of every piece, so the grids it bends never fold; the carved top keeps the
    #  carving's height where each point now is)
    def onb_(v): return v.co.x < 0.5 * S or v.co.x > (NX - 1.5) * S or -v.co.y < 0.5 * S or -v.co.y > (NY - 1.5) * S
    topv = {v for f in bm.faces if f[capf] == 0 and not all(onb_(u) for u in f.verts) for v in f.verts if v.co.z > -THICK * S * 0.9}
    for v in bm.verts:
        v.co = warp(v.co)
        if v in topv: v.co.z = hm_at(v.co.x / S, -v.co.y / S) * S
    # (a ground piece keeps only its break faces against moving pieces: the hole's side walls; the page's pillar is
    #  its top)
    if role == 'ground':
        keepf = []
        for f in bm.faces:
            k = f[capf]
            if 0 < k < SPALL_ID0:
                a_, b_ = (k - 1) // 100000, (k - 1) % 100000
                if KIND[a_] != 0 or KIND[b_] != 0: keepf.append(f)
        drop = [f for f in bm.faces if f not in set(keepf)]
        bmesh.ops.delete(bm, geom=drop, context='FACES')
        if not bm.faces: bm.free(); continue
    for f in bm.faces:
        k = f[capf]; f.material_index = 2 if (k >= SPALL_ID0 and role == 'socket') else 1 if (k > 0 or role == 'rim') else 0
    # (the page's mesh, decided here so the collision check sees exactly what the page draws)
    spv = {v for f in bm.faces if f[capf] >= SPALL_ID0 for v in f.verts}
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(float(os.environ.get('DEC_ANGLE', 1.2))), verts=[v for v in bm.verts if v not in spv],
                             edges=[e for e in bm.edges if e.verts[0] not in spv and e.verts[1] not in spv], delimit={'MATERIAL'})
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3], quad_method='BEAUTY', ngon_method='BEAUTY')
    # the static stone (sockets, the hole's walls) sits back a little from the moving shells, and the shells a hair
    # inside their outline: at rest the statics are hidden under the shells, so nothing shows, and lifting can never
    # graze (the two rough faces are tessellated differently)
    if role != 'rim': bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.normal_update()
    er = (1.6 if role != 'shell' else 0.8) * S * float(os.environ.get('ER', 1))
    newco = {}
    for v in bm.verts:
        if all(f[capf] <= 0 for f in v.link_faces): continue
        w = 1.0 if role == 'shell' else 0.4 + 0.6 * min(1.0, max(0.0, (hm_at(v.co.x / S, -v.co.y / S) * S - v.co.z) / (3 * S)))   # (less at the rim)
        newco[v] = v.co - v.normal * er * w
    for v, c in newco.items(): v.co = c
    me = bpy.data.meshes.new('%s%d' % (role, i)); bm.to_mesh(me)
    bm.free()
    me.materials.append(M_OUT); me.materials.append(M_IN); me.materials.append(M_SOCK)
    for p_ in me.polygons: p_.use_smooth = True
    ob = bpy.data.objects.new('%s%d' % (role, i), me); coll.objects.link(ob); ob['role'] = role; objs.append((i, ob))
log('break faces done')

# ---------------------------------------------------------------- the planned paths (the page runs the same curves)
# Each shell: phase 1 straight out of its socket (z, the surface normal) until its back face is above the stone round
# it; phase 2 (only then) a small drift away from the break plus a few degrees of rotation: slabs hinge about their
# crack-side top edge like flakes, shards and chips tumble a little and come out furthest. The order: deepest spall
# first (DELAY). The page: p = clamp((t - delay) / (1 - DMAX)), e1 = smoothstep(0, .6, p), e2 = smoothstep(.55, 1, p),
# M = T(z * lift * e1 + (z * lift2 + drift) * e2) . T(pivot) . R(axis, ang * e2) . T(-pivot)
from mathutils.bvhtree import BVHTree
DMAX = 0.35
def sstep(a, b, x): x = min(1.0, max(0.0, (x - a) / (b - a))); return x * x * (3 - 2 * x)
movers = [(i, ob) for i, ob in objs if ob['role'] == 'shell']
statics = [(i, ob) for i, ob in objs if ob['role'] != 'shell']
order = sorted(movers, key=lambda t: SPZ[t[0]])                     # deepest spall first
PLAN = {}
JC = np.array([j[0] for j in JUNC], float)
for r, (i, ob) in enumerate(order):
    vs = np.array([v.co[:] for v in ob.data.vertices]) / S            # texels, y = -v
    k = int(KIND[i])
    # the stone round it: the carving's highest point within reach of the drift
    x0, x1 = int(max(0, vs[:, 0].min() - 14)), int(min(NX - 1, vs[:, 0].max() + 14))
    y0, y1 = int(max(0, -vs[:, 1].max() - 14)), int(min(NY - 1, -vs[:, 1].min() + 14))
    lift = float(HM[y0:y1 + 1, x0:x1 + 1].max() - vs[:, 2].min() + 3.0)
    d, n, tg = crack_normal(SEED[i, :2])
    away = np.array(SEED[i, :2]) - JC[np.argmin(np.hypot(*(JC - SEED[i, :2]).T))]
    away = away / (np.linalg.norm(away) + 1e-9)
    dd = n if k == 1 else (0.6 * n + 0.4 * away); dd = dd / (np.linalg.norm(dd) + 1e-9)
    lift2 = lift * {1: 0.12, 2: 0.32, 3: 0.45}[k]
    dmag = (lift + lift2) * {1: 0.26, 2: 0.3, 3: 0.32}[k]
    drift = Vector((dd[0] * dmag, -dd[1] * dmag, 0.0))
    if k == 1:
        nb = Vector((n[0], -n[1], 0.0)); axis = nb.cross(Vector((0, 0, 1))).normalized()
        j = int(np.argmin(vs[:, 0] * n[0] - vs[:, 1] * n[1]))          # (the crack-side edge)
        pivot = Vector((vs[j, 0], vs[j, 1], vs[:, 2].max()))
        ang = math.radians(rng.uniform(34, 44))
    else:
        axis = Vector(rng.normal(0, 1, 3)).normalized(); pivot = Vector(vs.mean(0))
        ang = math.radians(rng.uniform(45, 60) if k == 2 else rng.uniform(60, 85))
    PLAN[i] = dict(lift=lift, lift2=lift2, drift=drift, axis=axis, ang=ang, pivot=pivot,
                   delay=DMAX * r / max(1, len(order) - 1))
# one lift for the whole site (the highest clearance any shell needs): a piece that starts later can never overtake
# one that started before it and leans over it
LIFT = max(p['lift'] for p in PLAN.values())
for P in PLAN.values():
    f_ = LIFT / P['lift']; P['lift'] = LIFT; P['lift2'] *= f_; P['drift'] = P['drift'] * f_
log('paths: lift %.0f-%.0f texels, sideways/outward max %.2f' % (min(p['lift'] for p in PLAN.values()), max(p['lift'] for p in PLAN.values()),
    max(p['drift'].length / (p['lift'] + p['lift2']) for p in PLAN.values())))

def piece_M(i, t):
    P = PLAN[i]; p = min(1.0, max(0.0, (t - P['delay']) / (1 - DMAX))); e1 = sstep(0, 0.6, p); e2 = sstep(0.55, 1.0, p)
    tr = Vector((0, 0, P['lift'] * e1 + P['lift2'] * e2)) + P['drift'] * e2
    pv = P['pivot']
    return (Matrix.Translation(tr) @ Matrix.Translation(pv) @ Matrix.Rotation(P['ang'] * e2, 4, P['axis']) @ Matrix.Translation(-pv)), e1, e2

# ---------------------------------------------------------------- the collision check (BVH, every path step)
LV = {}; LP = {}
for i, ob in objs:
    me = ob.data
    LV[ob.name] = (np.array([v.co[:] for v in me.vertices]) / S, np.array([v.normal[:] for v in me.vertices]))
    LP[ob.name] = [tuple(p_.vertices) for p_ in me.polygons]
STEPS = int(os.environ.get('CHECK_STEPS', 24)); ERODE = 0.15
TV = {}
def bvh_of(ob, M=None, erode=0.0):
    v, nv = LV[ob.name]
    if erode: v = v - nv * erode
    if M is not None:
        A = np.array(M); v = v @ A[:3, :3].T + A[:3, 3]
    t_ = BVHTree.FromPolygons([tuple(x) for x in v], LP[ob.name]); TV[id(t_)] = (t_, v, LP[ob.name])
    return t_, v.min(0), v.max(0)
SB = [(i, ob) + bvh_of(ob) for i, ob in statics]
TVS = dict(TV)
def mtex(i, t):                                                      # the path in texels
    M, e1, e2 = piece_M(i, t); return M, e1, e2
def depth(ta, tb):
    # how deep the overlap goes (texels): the overlapping triangles' vertices of A, their distance behind B's surface
    dmax = 0.0
    _, va, la = TV[id(ta)]
    for fa, fb in ta.overlap(tb)[:400]:
        for vi in la[fa]:
            co, nrm, idx, dist = tb.find_nearest(Vector(va[vi]))
            if co is None: continue
            pen = -(Vector(va[vi]) - co).dot(nrm)
            if 0 < pen < 50: dmax = max(dmax, pen)
    return dmax
def _inside(tb, closed, p):
    co, nrm, idx, dist = tb.find_nearest(p)
    if co is None or dist > 30: return 0.0
    if closed:                                   # (ray parity, three rays, the majority: robust at grazing hits)
        votes = 0
        for d_ in (Vector((0.5773, 0.5774, 0.5773)), Vector((-0.71, 0.12, 0.694)), Vector((0.08, -0.83, -0.553))):
            d_.normalize(); n_, q = 0, p.copy()
            for _ in range(64):
                h = tb.ray_cast(q, d_)
                if h[0] is None: break
                n_ += 1; q = h[0] + d_ * 1e-4
            votes += n_ % 2
        return dist if votes >= 2 else 0.0
    sd = (p - co).dot(nrm)                       # (an open wall: only straight behind a face, not past its edge)
    return dist if sd < 0 and abs(-sd - dist) < 1e-3 + 1e-3 * dist and dist < 6 else 0.0
def pen(ta, tb, closed_b, flip=False):
    """the deepest point of A inside B (texels): ray parity for a closed B, the facing side for an open wall"""
    _, va, la = TV[id(ta)]; dm = 0.0; seen = set()
    for fa, fb in (tb.overlap(ta) if flip else ta.overlap(tb))[:600]:
        if flip: fa, fb = fb, fa
        for vi in la[fa]:
            if vi in seen: continue
            seen.add(vi); dm = max(dm, _inside(tb, closed_b, Vector(va[vi])))
    return dm
CLOSED = lambda ob: ob['role'] in ('shell', 'socket')
PREST = {}
def pen_rest(ob, ob2):
    # the contact the two pieces already have at rest (two rough faces tessellated differently, inside the stone):
    # motion must never make it deeper
    k = (ob.name, ob2.name)
    if k not in PREST:
        ta = bvh_of(ob, None, ERODE)[0]; tb = bvh_of(ob2, None, ERODE if ob2['role'] == 'shell' else 0.0)[0]
        PREST[k] = max(pen(ta, tb, CLOSED(ob2)), pen(tb, ta, True) if CLOSED(ob2) else 0.0) if ta.overlap(tb) else 0.0
    return PREST[k]
def check():
    hits = []; pairs = 0
    for st in range(1, STEPS + 1):
        t = st / STEPS
        TV.clear(); SBk = {id(x[2]) for x in SB}                       # (free the last step's trees)
        for x in SB: TV[id(x[2])] = TVS[id(x[2])]
        MB = []
        for i, ob in movers:
            M, e1, e2 = mtex(i, t)
            if e1 <= 0: MB.append(None); continue
            MB.append((i, ob, e2) + bvh_of(ob, M, ERODE))
        for a_, A in enumerate(MB):
            if A is None: continue
            i, ob, e2, ta, lo, hi = A
            for (j, ob2, tb, lo2, hi2) in SB:
                if (lo > hi2 + 0.5).any() or (lo2 > hi + 0.5).any(): continue
                pairs += 1
                if ta.overlap(tb): hits.append((t, i, j, 'static', e2, max(pen(ta, tb, CLOSED(ob2)), pen(tb, ta, True) if CLOSED(ob2) else 0.0) - pen_rest(ob, ob2)))
            for B in MB[a_ + 1:]:
                if B is None: continue
                j, ob2, e2b, tb, lo2, hi2 = B
                if (lo > hi2 + 0.5).any() or (lo2 > hi + 0.5).any(): continue
                pairs += 1
                if ta.overlap(tb): hits.append((t, i, j, 'moving', max(e2, e2b), max(pen(ta, tb, True), pen(tb, ta, True)) - pen_rest(ob, ob2)))
        # (a moving piece against a neighbour that has not started yet: the neighbour at rest, eroded too)
        idle = [(i, ob) for (i, ob), m in zip(movers, MB) if m is None]
        for (j, ob2) in idle:
            tb, lo2, hi2 = bvh_of(ob2, None, ERODE)
            for A in MB:
                if A is None: continue
                i, ob, e2, ta, lo, hi = A
                if (lo > hi2 + 0.5).any() or (lo2 > hi + 0.5).any(): continue
                pairs += 1
                if ta.overlap(tb): hits.append((t, i, j, 'idle', e2, max(pen(ta, tb, True), pen(tb, ta, True)) - pen_rest(ob, ob2)))
    return hits, pairs
if os.environ.get('PAIR'):
    a_, b_ = os.environ['PAIR'].split(',')
    oa = bpy.data.objects[a_]; ob_ = bpy.data.objects[b_]
    for lz in (0.0, 3.0, 8.0):
        ta, _, _ = bvh_of(oa, Matrix.Translation((0, 0, lz)), 0.0); tb, _, _ = bvh_of(ob_)
        ov = ta.overlap(tb); _, va, la = TV[id(ta)]; _, vb, lb = TV[id(tb)]
        _, va, la = TV[id(ta)]
        worst = max([(_inside(tb, CLOSED(ob_), Vector(va[vi])), vi) for fa, fb in ov[:600] for vi in la[fa]] or [(0, 0)])
        log('lift', lz, 'overlapping tri pairs', len(ov), 'pen %.2f' % worst[0], 'at', np.round(va[worst[1]], 1).tolist())
        for fa, fb in ov[:6]:
            log('   A face', fa, 'mat', oa.data.polygons[fa].material_index, np.round(va[list(la[fa])], 1).tolist())
            log('   B face', fb, 'mat', ob_.data.polygons[fb].material_index, np.round(vb[list(lb[fb])], 1).tolist())
    sys.exit(0)
if os.environ.get('REST'):
    n_ = 0
    for i, ob in movers:
        ta, lo, hi = bvh_of(ob, None, ERODE)
        for (j, ob2, tb, lo2, hi2) in SB + [(j, o2) + bvh_of(o2, None, ERODE) for j, o2 in movers if o2 is not ob]:
            if (lo > hi2 + 0.5).any() or (lo2 > hi + 0.5).any(): continue
            if not ta.overlap(tb): continue
            d1 = pen(ta, tb, CLOSED(ob2)); d2 = pen(tb, ta, True) if CLOSED(ob2) else 0.0
            if max(d1, d2) > 0.75:
                n_ += 1
                # where: the deepest vertex
                _, va, la = TV[id(ta)]
                worst = max(((_inside(tb, CLOSED(ob2), Vector(va[vi])), vi) for fa, fb in ta.overlap(tb)[:600] for vi in la[fa]))
                if n_ < 25: log('   rest', ob.name, ob2.name, 'pen %.2f %.2f' % (d1, d2), 'at', np.round(va[worst[1]], 1).tolist())
    log('rest overlaps > 0.75 texel:', n_); sys.exit(0)
PH = {}
for it in range(int(os.environ.get("ITERS", 14))):
    hits, pairs = check()
    TOL = float(os.environ.get('TOL', 0.6)); nraw = len(hits)
    hits = [h for h in hits if h[5] > TOL]
    log('   (%d raw contacts, %d deeper than at rest by > %.1f texel; by depth >0.5: %d, >1: %d, >2: %d, >4: %d)' % (nraw, len(hits), TOL,
        *[sum(1 for h in hits if h[5] > d_) for d_ in (0.5, 1, 2, 4)]))
    log('collision check %d: %d steps, %d pair tests, %d intersections' % (it, STEPS, pairs, len(hits)))
    if not hits: break
    bad = {}
    for t, i, j, what, e2, dp in hits: bad.setdefault((i, j, what), []).append((t, e2, dp))
    for (i, j, what), L_ in list(bad.items())[:16]: log('   hit', i, j, what, 'steps', len(L_), 't %.2f-%.2f' % (L_[0][0], L_[-1][0]), 'e2 %.2f' % max(e[1] for e in L_), 'depth %.2f' % max(e[2] for e in L_), 'lift %.1f' % (PLAN[i]['lift'] * sstep(0, .6, min(1, max(0, (L_[0][0] - PLAN[i]['delay']) / (1 - DMAX))))))
    if os.environ.get('DIAG'): break
    for (i, j, what), L_ in bad.items():
        ph2 = max(e[1] for e in L_) > 0.02
        PH[(i, j, what)] = PH.get((i, j, what), 0) + 1
        if PH[(i, j, what)] >= 4:                                    # (a stubborn pair: the turn goes, the drift halves)
            for q in ((i, j) if what == 'moving' else (i,)):
                PLAN[q]['ang'] *= 0.3; PLAN[q]['drift'] = PLAN[q]['drift'] * 0.6
            if not ph2: PLAN[i]['lift'] = PLAN[i]['lift']             # (phase 1: nothing to tune; logged)
        if ph2 and what == 'moving':                                 # (in the air: the later one rises past, both turn less)
            q = i if PLAN[i]['delay'] < PLAN[j]['delay'] else j       # (the one that left first rises a little higher)
            PLAN[q]['lift2'] += 8.0; PLAN[i]['ang'] *= 0.75; PLAN[j]['ang'] *= 0.75
        elif ph2:
            P = PLAN[i]; P['ang'] *= 0.7; P['drift'] = P['drift'] * 0.85
        elif what in ('moving', 'idle'):                             # (equal lifts: the follower never overtakes)
            L = max(PLAN[i]['lift'], PLAN[j]['lift']); PLAN[i]['lift'] = PLAN[j]['lift'] = L
CHECK = dict(site=SITE, steps=STEPS, pair_tests=pairs, intersections=len(hits), tolerance_texels=TOL, raw_contacts=nraw, iterations=it + 1,
             shells=len(movers), statics=len(statics), lift=LIFT, max_side_over_out=max(p['drift'].length / (p['lift'] + p['lift2']) for p in PLAN.values()))
log('CHECK', CHECK)
with open(os.path.join(OUT, 'check-%s.json' % SITE), 'w') as f_:
    import json; json.dump(CHECK, f_)

# ---------------------------------------------------------------- the light inside, the camera, the lights
GL = []                                                            # a small warm light deep in each hole
for i, ob in movers:
    ld = bpy.data.lights.new('g', 'POINT'); ld.color = (1.0, 0.55, 0.25); ld.shadow_soft_size = 0.03; ld.energy = 0.0
    lo = bpy.data.objects.new('g', ld); lo.location = (SEED[i, 0] * S, -SEED[i, 1] * S, (HS[int(np.clip(SEED[i, 1], 0, NY - 1)), int(np.clip(SEED[i, 0], 0, NX - 1))] - DEPTH[i] + 4) * S); coll.objects.link(lo); GL.append((lo, i))

sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('SPP', 96)); sc.cycles.use_denoising = True
sc.render.resolution_x = PX; sc.render.resolution_y = int(PX * NY / NX); sc.render.film_transparent = False
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'None'; sc.view_settings.exposure = float(os.environ.get('EXPOSURE', -0.6))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.004, 0.004, 0.005, 1)
cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); coll.objects.link(cam); sc.camera = cam
cam_d.lens = 85; cam_d.sensor_fit = 'HORIZONTAL'; cam_d.sensor_width = 36
cx, cy = NX / 2 * S, -NY / 2 * S
dist = (NX * S) / 36 * 85 * 1.02
cam.location = (cx, cy, dist); cam.rotation_euler = (0, 0, 0)
key = bpy.data.lights.new('key', 'SUN'); key.energy = 3.2; key.angle = math.radians(3)
ko = bpy.data.objects.new('key', key); coll.objects.link(ko)
L = Vector((-0.6, 0.64, 0.3)).normalized()                         # (our pillar's key: from the upper left, raking)
ko.rotation_euler = L.to_track_quat('Z', 'Y').to_euler()
fill = bpy.data.lights.new('fill', 'SUN'); fill.energy = 0.35; fill.angle = math.radians(20)
fo = bpy.data.objects.new('fill', fill); coll.objects.link(fo); fo.rotation_euler = Vector((0.75, 0.15, 0.6)).normalized().to_track_quat('Z', 'Y').to_euler()

def pose(t):
    for i, ob in movers:
        M, e1, e2 = piece_M(i, t)
        M = Matrix.Scale(S, 4) @ M @ Matrix.Scale(1.0 / S, 4)
        ob.matrix_world = M
    for lo, i in GL: lo.data.energy = float(os.environ.get('GLOW_W', 0.05)) * piece_M(i, t)[1]

EXPORT = os.environ.get('EXPORT')
if EXPORT:
    # one GLB per site, in TILE TEXELS (x = u right, y = -v, z = height out of the wall): the shells with their planned
    # paths (extras), the sockets and the hole's side walls (static). The page bends it all onto the column.
    for lo, i in GL: bpy.data.objects.remove(lo)
    for o in (cam, ko, fo): bpy.data.objects.remove(o)
    # the footprint of the crack pieces (1 texel): the 2D cells of their seeds, where the page hides its own surface
    gy, gx = np.mgrid[0:NY, 0:NX].astype(np.float64)
    UW = np.array([[unwarp_xy(x * S, -y * S)[:2] for x in range(NX)] for y in range(NY)]) / S   # (texels, y = -v)
    gx = UW[..., 0]; gy = -UW[..., 1]
    lab = np.zeros((NY, NX), np.int32); best = np.full((NY, NX), 1e18)
    for k_, sd in enumerate(SEED):
        d2 = (gx - sd[0]) ** 2 + (gy - sd[1]) ** 2; m_ = d2 < best; best[m_] = d2[m_]; lab[m_] = k_
    foot = (KIND[lab] != 0).astype(np.uint8)
    np.save(EXPORT.replace('.glb', '-mask.npy'), foot)
    zcut = float(HS.min() - DEPTH.max()) - 4.0                         # (stone below every socket's floor: never seen)
    nv = 0
    for i, ob in objs:
        me = ob.data; role = ob['role']
        me.transform(Matrix.Scale(1.0 / S, 4)); ob.matrix_world = Matrix.Identity(4)
        if role != 'shell':
            bm = bmesh.new(); bm.from_mesh(me)
            drop = [f for f in bm.faces if max(v.co.z for v in f.verts) < zcut or (role == 'socket' and f.material_index == 0)]
            bmesh.ops.delete(bm, geom=drop, context='FACES'); bm.to_mesh(me); bm.free()
        ob['kind'] = int(KIND[i]); ob['seed'] = int(i)
        if role == 'shell':
            P = PLAN[i]
            ob['lift'] = P['lift']; ob['lift2'] = P['lift2']; ob['drift'] = list(P['drift']); ob['axis'] = list(P['axis'])
            ob['ang'] = P['ang']; ob['pivot'] = list(P['pivot']); ob['delay'] = P['delay']; ob['depth'] = float(SPZ[i])
    bpy.context.scene['dmax'] = DMAX
    dg = bpy.context.evaluated_depsgraph_get()
    for i, ob in objs: nv += len(ob.evaluated_get(dg).data.vertices)
    log('export', sum(1 for _, o in objs if o['role'] == 'shell'), 'shells,', sum(1 for _, o in objs if o['role'] != 'shell'), 'static,', nv, 'verts after decimation')
    bpy.ops.export_scene.gltf(filepath=EXPORT, export_format='GLB', export_yup=False, export_apply=True, export_extras=True,
        export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=16,
        export_draco_normal_quantization=10, export_materials='EXPORT', export_normals=True, export_texcoords=False)
    log('exported', EXPORT, os.path.getsize(EXPORT)); sys.exit(0)
FRAMES = int(os.environ.get('FRAMES', 0))
if FRAMES:
    for k in range(FRAMES):
        t = k / (FRAMES - 1); amt = t * t * (3 - 2 * t)
        pose(t); sc.render.filepath = os.path.join(OUT, '%s-%02d.png' % (SITE, k)); bpy.ops.render.render(write_still=True); log('frame', k)
    MODE = 'none'
for name, amt in (() if MODE == 'none' else (('closed', 0.0),) if MODE == 'closed' else (('open', 1.0),) if MODE == 'open' else (('closed', 0.0), ('open', 1.0))):
    pose(amt)
    sc.render.filepath = os.path.join(OUT, 'site-%s.png' % name)
    bpy.ops.render.render(write_still=True)
    log('rendered', name)
if os.environ.get('CLOSEUP') and not FRAMES:
    pose(1.0)
    cam.location = (4.62, -2.9, dist * 0.42)
    sc.render.filepath = os.path.join(OUT, 'site-open-closeup.png'); bpy.ops.render.render(write_still=True); log('rendered closeup')
log('done')
