# Composes the contact column's FIGURES (the Blender relief sprites of relief_motifs.py) on the 8192 x 1152 torus,
# apart from the wall (story_helix2.py): five band scenes on the band's centre line, sprays at the scene joins, and
# olive / laurel sprigs winding over the fluted shaft between the band's turns. Every sprite is sheared with the
# band (its verticals stay vertical, its ground line climbs with the band), wraps seamlessly, and overlaps by max.
# Writes work/story2/fig-height.npy (relief height ABOVE the local wall, float32 texels), fig-mask.npy (0..1, f16),
# figs.json (the placements), and the previews tmp/cta3d-2911/compose-full.png, compose-scene0.png, wall-scene0.png.
# Run: .venv/bin/python -I mural3d/story_compose2.py
import os, sys, json, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE]
import numpy as np
from scipy.ndimage import map_coordinates
from relief_clay import clay

TOOLS = os.path.dirname(HERE)
WORK = os.path.join(TOOLS, 'work', 'story2'); SP = os.path.join(WORK, 'sprites')
PREV = os.path.join(os.path.dirname(TOOLS), 'tmp', 'cta3d-2911'); os.makedirs(PREV, exist_ok=True)
t0 = time.time()
WALL = np.load(os.path.join(WORK, 'wall-height.npy')); LAY = json.load(open(os.path.join(WORK, 'layout.json')))
H, W = WALL.shape; SLOPE = H / W; HB = LAY['helix']['band'] / 2; MOULD = LAY['helix']['mould']
FIG = np.zeros((H, W), np.float32); MSK = np.zeros((H, W), np.float32)
SPR = {}

def sprite(name):
    if name not in SPR:
        d = np.load(os.path.join(SP, name + '.npz'))
        SPR[name] = (d['h'].astype(np.float32), d['m'].astype(np.float32), d['origin'].astype(float))
    return SPR[name]

PLACED = []
def footprint(name, u, t, ang=0.0, mirror=False, s=1.0):
    """The sprite's anchor (its motif origin: a tree's foot, the owl's tail, a spray's stem end) at (u, band centre +
    t); ang: rotation (deg, + clockwise on screen), mirror: flipped (a spray across its stem, a tree or the owl left-
    right), s: scale (heights too). Returns (rows, cols, height, mask) on the torus, sheared with the band."""
    h, m, (x0, y0) = sprite(name)
    v = H * 0.5 + u * SLOPE + t
    a = math.radians(ang); c, sn = math.cos(a), math.sin(a)
    cx = np.array([x0, x0 + h.shape[1], x0, x0 + h.shape[1]]); cy = np.array([y0, y0, y0 + h.shape[0], y0 + h.shape[0]])
    spray = not name.startswith(('olive_tree', 'owl', 'laurel_wreath'))
    if mirror and spray: cy = -cy
    elif mirror: cx = -cx
    X = (cx * c - cy * sn) * s; Y = (cx * sn + cy * c) * s
    bu0, bu1 = int(math.floor(u + X.min())) - 2, int(math.ceil(u + X.max())) + 2
    bv0 = int(math.floor(v + (Y + X * SLOPE).min())) - 2; bv1 = int(math.ceil(v + (Y + X * SLOPE).max())) + 2
    UU, VV = np.meshgrid(np.arange(bu0, bu1, dtype=np.float32), np.arange(bv0, bv1, dtype=np.float32))
    x = UU - u; y = VV - v - x * SLOPE                                    # unshear
    xr = (x * c + y * sn) / s; yr = (-x * sn + y * c) / s                 # unrotate, unscale
    if mirror and spray: yr = -yr
    elif mirror: xr = -xr
    j = xr - x0 - 0.5; i = yr - y0 - 0.5
    hs = map_coordinates(h, [i, j], order=1, mode='constant', cval=0.0) * s
    ms = map_coordinates(m, [i, j], order=1, mode='constant', cval=0.0)
    return np.arange(bv0, bv1) % H, np.arange(bu0, bu1) % W, hs, ms

def place(name, u, t, ang=0.0, mirror=False, s=1.0, fp=None):
    rows, cols, hs, ms = fp if fp is not None else footprint(name, u, t, ang, mirror, s)
    sub = np.ix_(rows, cols)
    FIG[sub] = np.maximum(FIG[sub], hs); MSK[sub] = np.maximum(MSK[sub], ms)
    PLACED.append({'name': name, 'u': round(u, 1), 't': round(t, 1), 'ang': round(ang, 1), 'mirror': bool(mirror), 's': round(s, 3)})

# ------------------------------------------------------------------------------ the band: five scenes, t + = down
FLOOR = HB - 16                                                            # a tree's foot, just above the meander
SW = W / 5
scenes = [
    # 0: olive tree, Athena's owl on its perch beside it, a laurel rising at its back
    [('olive_tree_a', -210, FLOOR, 0, False, 1.0), ('owl', 420, FLOOR - 40, 0, False, 1.0),
     ('laurel_spray_c', 300, FLOOR + 6, -112, False, 1.0), ('olive_sprig_b', 300, -HB + 85, 8, False, 1.0)],
    # 1: two laurel sprays crossing (stems crossed low in the middle, arching up and out), sprigs low at the sides
    [('laurel_spray_a', -40, FLOOR + 4, -148, False, 1.0), ('laurel_spray_a', 40, FLOOR + 4, -32, True, 1.0),
     ('laurel_spray_b', -60, FLOOR - 20, -112, True, 0.9), ('laurel_spray_b', 60, FLOOR - 20, -68, False, 0.9),
     ('olive_sprig_a', -560, FLOOR - 30, -18, True, 1.1), ('olive_sprig_a', 560, FLOOR - 30, -162, False, 1.1),
     ('olive_sprig_b', -380, -HB + 80, 12, False, 1.0), ('olive_sprig_b', 380, -HB + 80, 168, True, 1.0)],
    # 2: the second olive tree, laurel sprays low on both sides
    [('olive_tree_b', 0, FLOOR, 0, False, 1.0), ('laurel_spray_c', -560, FLOOR - 10, -40, True, 1.0),
     ('laurel_spray_c', 560, FLOOR - 10, -140, False, 1.0), ('olive_sprig_a', -720, -HB + 85, 14, False, 1.0),
     ('olive_sprig_b', 720, -HB + 80, 166, True, 1.0)],
    # 3: the owl under an arching laurel
    [('owl', -40, FLOOR - 40, 0, False, 1.05), ('laurel_spray_a', -430, FLOOR + 4, -70, False, 1.0),
     ('laurel_spray_b', 380, FLOOR + 4, -115, True, 1.0), ('olive_sprig_b', -470, -HB + 120, 12, False, 1.0),
     ('olive_sprig_a', 520, -HB + 85, 170, True, 1.0)],
    # 4: olive tree A, mirrored, a sprig at its side
    [('olive_tree_a', 200, FLOOR, 0, True, 1.0), ('laurel_spray_b', -520, FLOOR + 6, -76, False, 0.95),
     ('laurel_spray_c', -330, FLOOR + 4, -52, True, 0.95), ('olive_sprig_a', -700, -HB + 90, 20, False, 1.0)],
]
for k, sc in enumerate(scenes):
    cu = (k + 0.5) * SW
    for (n, du, t, ang, mir, s) in sc: place(n, cu + du, t, ang, mir, s)
# the joins between scenes: a laurel spray rising from the floor, alternating hands
for k in range(5):
    place('laurel_spray_c' if k % 2 else 'laurel_spray_b', k * SW + (25 if k % 2 else -25), FLOOR + 4, -95 + (10 if k % 2 else -10), bool(k % 2), 0.95)

# ------------------------------------------------------------------------------ fill: more greenery, never crowded
# Random candidates, kept only where they add coverage without overlapping what is there (a figure's dilated mask)
# and stay inside their zone: (1) the band: long olive branches arcing along under the egg-and-dart, laurel and olive
# sprays rising off the floor, half wreaths; (2) the shaft: sprigs growing OUT of the band's edges like vines escaping
# it (their stem ends tucked under the moulding), then a few free sprigs.
from scipy.ndimage import maximum_filter
uu = np.arange(W)[None, :]; vv = np.arange(H)[:, None]
TT = ((vv - (H * 0.5 + uu * SLOPE) + H / 2) % H) - H / 2
BAND = np.abs(TT) < HB - 4; SHAFT = np.abs(TT) > HB + MOULD + 3
rng = np.random.default_rng(29)
def try_fill(zone, gen, target, tries, gap=13, maxov=0.04, keep_in=0.985):
    occ = maximum_filter(MSK > 0.25, size=2 * gap + 1, mode='wrap')
    n_ok = 0
    for _ in range(tries):
        if (MSK[zone] > 0.5).mean() >= target: break
        cand = gen()
        rows, cols, hs, ms = fp = footprint(*cand)
        on = ms > 0.25; tot = on.sum()
        if tot < 50: continue
        sub = np.ix_(rows, cols)
        if (on & zone[sub]).sum() < keep_in * tot: continue                # stays in its zone
        if (on & occ[sub]).sum() > maxov * tot: continue                   # nothing crowded
        place(*cand, fp=fp); n_ok += 1
        occ[sub] |= maximum_filter(on, size=2 * gap + 1)
    return n_ok

SPR_BAND = ['olive_branch_long', 'laurel_spray_a', 'laurel_spray_b', 'laurel_spray_c', 'olive_sprig_a', 'olive_sprig_b', 'laurel_wreath_half']
def gen_band():
    n = SPR_BAND[rng.choice(len(SPR_BAND), p=[0.22, 0.12, 0.12, 0.14, 0.16, 0.14, 0.10])]
    u = rng.uniform(0, W); s = rng.uniform(0.8, 1.12)
    if n == 'olive_branch_long':                                          # arcing along the band, under the top moulding
        mir = bool(rng.integers(0, 2)); t = -HB + rng.uniform(70, 150)
        return (n, u, t, rng.uniform(-12, 12) + (180 if rng.uniform() < 0.5 else 0), mir, s * 0.95)
    if n == 'laurel_wreath_half':
        return (n, u, FLOOR - rng.uniform(0, 30), rng.uniform(-10, 10), False, rng.uniform(0.75, 0.95))
    if rng.uniform() < 0.6:                                               # rising off the floor
        return (n, u, FLOOR + 4 - rng.uniform(0, 40), -90 + rng.uniform(-55, 55), bool(rng.integers(0, 2)), s)
    return (n, u, rng.uniform(-HB + 60, HB - 60), rng.uniform(-180, 180), bool(rng.integers(0, 2)), s)
nb = try_fill(BAND, gen_band, 0.47, 6000)
nb += try_fill(BAND, gen_band, 0.47, 4000, gap=6, maxov=0.12)   # (a second pass: leaves may touch, never pile up)

SPR_SHAFT = ['olive_sprig_a', 'olive_sprig_b', 'laurel_spray_c', 'olive_branch_long', 'laurel_spray_b']
def gen_vine():
    n = SPR_SHAFT[rng.choice(len(SPR_SHAFT), p=[0.3, 0.3, 0.2, 0.1, 0.1])]
    up = rng.uniform() < 0.5; u = rng.uniform(0, W)
    s = rng.uniform(0.8, 1.1) * (0.72 if n in ('olive_branch_long', 'laurel_spray_b') else 1.0)
    t = -(HB + MOULD) + 4 if up else HB + MOULD - 4                       # the stem end tucked under the moulding
    ang = (-90 if up else 90) + rng.uniform(-50, 50)
    return (n, u, t, ang, bool(rng.integers(0, 2)), s)
nv = try_fill(SHAFT | (np.abs(np.abs(TT) - (HB + MOULD)) < 8), gen_vine, 0.13, 3000, keep_in=0.97)
def gen_free():
    n = ['olive_sprig_a', 'olive_sprig_b', 'laurel_spray_c'][int(rng.integers(0, 3))]
    return (n, rng.uniform(0, W), H / 2 + rng.uniform(-120, 120), rng.uniform(-180, 180), bool(rng.integers(0, 2)), rng.uniform(0.8, 1.1))
nf = try_fill(SHAFT, gen_free, 0.175, 3000)
print('fill: %d in the band, %d vines off its edges, %d free on the shaft' % (nb, nv, nf))

np.save(os.path.join(WORK, 'fig-height.npy'), FIG); np.save(os.path.join(WORK, 'fig-mask.npy'), MSK.astype(np.float16))
json.dump(PLACED, open(os.path.join(WORK, 'figs.json'), 'w'), indent=1)

# ------------------------------------------------------------------------------ stats + previews
band = np.abs(TT) < HB; shaft = np.abs(TT) > HB + MOULD
on = MSK > 0.5
near = maximum_filter(on, size=41, mode='wrap')
print('figures: %d placed, zmax %.1f; band cover %.0f%% (within 20 px of a figure %.0f%%), shaft cover %.0f%% (%.0f%%)' % (
    len(PLACED), FIG.max(), 100 * on[band].mean(), 100 * near[band].mean(), 100 * on[shaft].mean(), 100 * near[shaft].mean()))
TOT = WALL + FIG
im = clay(TOT, wrap=True); im.resize((2400, int(2400 * H / W))).save(os.path.join(PREV, 'compose-full.png'))
cu0 = int(0.5 * SW); sh = 1024 - cu0
crop = lambda A: np.roll(A, sh, axis=1)[:, :2048]
clay(crop(TOT), os.path.join(PREV, 'compose-scene0.png'))
clay(crop(WALL), os.path.join(PREV, 'wall-scene0.png'))
print('done %.1fs' % (time.time() - t0))
