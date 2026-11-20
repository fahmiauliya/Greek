# The contact wall's story tile, "The gods' gifts to Athens": the part sprites (story_sprites.py, story_meshes.py)
# placed on a torus of W x H texels as five crowded scenes with open veined marble between them.
#
# The column: the tile wraps once round a turning column (circumference W) that also drifts up; the page's view
# runs across the tile along a line of slope VSLOPE = 4H/W (4 times down the tile per turn), so a point is seen once
# a turn, when the line's parameter s passes it. Scenes sit on that line in story order:
#   1 Apollo at dawn   2 the warrior   3 Athena's grove   4 the offering   5 the garden   (then 1 again)
# each a cluster of 3-6 big overlapping pieces ~ 1000 x 650 texels (a screen is ~ 1550 x 800 at 2560 x 1320), with a
# few small strays half way between them.
# Run: .venv/bin/python -I mural3d/story_compose.py   -> work/story/story-height.npy, story-mask.npy, layout.json,
#      story-clay.png
import os, sys, json, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE]
import numpy as np
from scipy.ndimage import map_coordinates
from PIL import Image
from sprite_field import Field, catmull
from shade import clay

WORK = os.path.join(os.path.dirname(HERE), 'work', 'story'); SPR = os.path.join(WORK, 'sprites')
env = lambda k, d: float(os.environ.get(k, d))
W, H = int(env('TILE_W', 10240)), int(env('TILE_H', 3984))
t0 = time.time()
HT = np.zeros((H, W), np.float32); MK = np.zeros((H, W), np.float32)
SPRITES = {}
LAYOUT = {'tile': [W, H], 'vslope': 4 * H / W, 'pieces': [], 'heads': []}
SLOTS = json.load(open(os.path.join(SPR, 'head_slots.json')))

def sprite(name):
    if name not in SPRITES:
        d = np.load(os.path.join(SPR, name + '.npz'))
        SPRITES[name] = (d['h'].astype(np.float32), d['m'].astype(np.float32), d['origin'].astype(np.float64))
    return SPRITES[name]

def merge(h, m, X0, Y0, z=0.0):
    """Max a height block (its top-left at texel X0, Y0) into the torus."""
    ys = (np.arange(h.shape[0]) + Y0) % H; xs = (np.arange(h.shape[1]) + X0) % W
    val = np.where(m > 0.01, h + z * np.clip(m * 1.5, 0, 1), 0)
    blk = HT[np.ix_(ys, xs)]; HT[np.ix_(ys, xs)] = np.maximum(blk, val)
    mb = MK[np.ix_(ys, xs)]; MK[np.ix_(ys, xs)] = np.maximum(mb, m)

STAGE = {'cx': 0.0, 'cy': 0.0, 'mir': False, 'swap': {}, 'gs': 1.0}   # a staging: its centre, mirrored?, part swaps, scale

def place(name, x, y, ang=0.0, s=1.0, mirror=False, z=0.0, zs=1.0, tag=None):
    """A part at (x, y) (its anchor), turned ang (radians, clockwise on screen), scaled s, mirrored, raised z."""
    name = STAGE['swap'].get(name, name)
    g = STAGE['gs']
    if g != 1.0: x, y, s, z = STAGE['cx'] + (x - STAGE['cx']) * g, STAGE['cy'] + (y - STAGE['cy']) * g, s * g, z * g
    if STAGE['mir']: x, ang, mirror = 2 * STAGE['cx'] - x, -ang, not mirror
    h, m, (ox, oy) = sprite(name)
    sh, sw = h.shape
    corners = np.array([[ox, oy], [ox + sw, oy], [ox, oy + sh], [ox + sw, oy + sh]], float)
    if mirror: corners[:, 0] *= -1
    c, s_ = math.cos(ang), math.sin(ang)
    wc = np.c_[corners[:, 0] * c - corners[:, 1] * s_, corners[:, 0] * s_ + corners[:, 1] * c] * s
    X0, Y0 = int(math.floor(x + wc[:, 0].min())) - 1, int(math.floor(y + wc[:, 1].min())) - 1
    X1, Y1 = int(math.ceil(x + wc[:, 0].max())) + 1, int(math.ceil(y + wc[:, 1].max())) + 1
    gy, gx = np.mgrid[Y0:Y1, X0:X1].astype(np.float32) + 0.5
    dx, dy = (gx - x) / s, (gy - y) / s
    lx, ly = dx * c + dy * s_, -dx * s_ + dy * c                       # back into the part's frame
    if mirror: lx = -lx
    coords = [ly - oy - 0.5, lx - ox - 0.5]
    hh = map_coordinates(h, coords, order=1, mode='constant', cval=0.0) * s * zs
    mm = map_coordinates(m, coords, order=1, mode='constant', cval=0.0)
    merge(hh, mm, X0, Y0, z)
    LAYOUT['pieces'].append({'part': name, 'x': round(x % W, 1), 'y': round(y % H, 1), 'ang': round(ang, 3), 's': s, 'mirror': mirror, 'z': z, 'scene': tag})
    if 'bust_' + name.split('bust_')[-1] in SLOTS and name.startswith('bust_'):
        bx0, by0, bx1, by1 = SLOTS[name]
        LAYOUT['heads'].append({'part': name, 'cx': round((x + (bx0 + bx1) / 2 * s * (-1 if mirror else 1)) % W, 1),
                                'cy': round((y + (by0 + by1) / 2 * s) % H, 1), 'w': (bx1 - bx0) * s, 'h': (by1 - by0) * s, 'z': z})

def stem(pts, r0, r1, z0, z1, tag=None):
    """A stem drawn straight onto the wall (pts in tile texels)."""
    g = STAGE['gs']
    pts = [(STAGE['cx'] + (a - STAGE['cx']) * g, STAGE['cy'] + (b - STAGE['cy']) * g) for a, b in pts]; r0, r1, z0, z1 = r0 * g, r1 * g, z0 * g, z1 * g
    if STAGE['mir']: pts = [(2 * STAGE['cx'] - a, b) for a, b in pts]
    P = catmull(pts, 12)
    x0, y0 = P.min(0) - r0 - 2; x1, y1 = P.max(0) + r0 + 2
    f = Field(x0, y0, x1, y1, ss=2)
    f.tube(P, np.linspace(r0, r1, len(P)), np.linspace(z0, z1, len(P)))
    h, m = f.sprite(); merge(h, m, f.x0, f.y0)

# ---------------------------------------------------------------- the line the view runs along, and the scenes on it
def on_line(s):
    return (s * W) % W, (s * 4 * H) % H

S0 = env('S0', 0.03)
def scene(i):
    return on_line(S0 + i / NSLOT)

def apollo(cx, cy):
    t = 'apollo'
    place('sun', cx - 440, cy - 190, s=1.2, tag=t)
    place('laurel', cx - 40, cy - 70, ang=-0.5, s=1.05, z=4, tag=t)
    place('laurel_b', cx - 70, cy - 40, ang=0.35, s=1.05, mirror=True, z=4, tag=t)
    place('laurel', cx + 330, cy - 250, ang=-0.15, s=0.8, z=2, tag=t)
    place('bust_apollo', cx, cy + 40, s=0.84, z=12, tag=t)
    place('lyre', cx + 260, cy + 50, ang=0.22, s=0.95, z=16, tag=t)
    place('swan', cx - 430, cy + 210, s=1.1, z=6, tag=t)
    place('swan', cx + 520, cy + 230, s=1.0, mirror=True, z=4, tag=t)
    place('bee', cx + 560, cy - 120, ang=0.5, s=1.1, z=30, tag=t)

def warrior(cx, cy):
    t = 'warrior'
    place('laurel_b', cx - 360, cy - 60, ang=0.1, s=1.1, mirror=True, z=0, tag=t)
    place('laurel', cx - 640, cy + 140, ang=0.3, s=0.75, z=0, tag=t)
    place('olive_sprig', cx + 300, cy - 140, ang=-0.15, s=1.45, z=0, tag=t)
    place('olive_sprig', cx + 430, cy + 110, ang=0.45, s=1.1, z=0, tag=t)
    place('acanthus2', cx - 260, cy + 300, ang=0.05, s=0.95, z=0, tag=t)
    place('hoplite', cx, cy, s=1.05, z=6, tag=t)
    place('dragonfly', cx + 330, cy + 300, ang=-0.4, s=0.95, z=10, tag=t)

def athena(cx, cy):
    t = 'athena'
    place('olive_tree', cx - 170, cy + 400, s=0.8, z=0, tag=t)
    place('owl', cx - 360, cy - 70, s=0.8, z=30, tag=t)
    place('snake', cx - 60, cy + 410, s=0.85, z=26, tag=t)
    place('olive_sprig', cx + 420, cy - 260, ang=-0.4, s=1.2, z=2, tag=t)
    place('bust_athena', cx + 250, cy + 80, s=0.84, z=20, tag=t)

def offering(cx, cy):
    t = 'offering'
    place('broad_leaf', cx - 470, cy + 160, ang=2.9, s=1.0, z=0, tag=t)
    place('laurel_b', cx - 560, cy - 140, ang=-0.2, s=0.9, mirror=True, z=0, tag=t)
    place('amphora', cx + 280, cy - 20, s=1.1, z=4, tag=t)
    place('basket', cx - 170, cy + 70, s=1.15, z=8, tag=t)
    place('coins', cx - 60, cy + 50, s=1.15, z=18, tag=t)
    place('dove', cx - 140, cy - 280, s=1.05, z=22, tag=t)
    place('olive_sprig', cx + 150, cy + 290, ang=0.3, s=0.9, z=6, tag=t)
    place('bee', cx + 520, cy - 260, ang=-0.6, s=1.0, z=20, tag=t)

def garden(cx, cy):
    t = 'garden'
    place('acanthus0', cx - 380, cy - 220, ang=-0.25, s=1.05, z=6, tag=t)
    place('acanthus1', cx + 120, cy - 270, ang=0.15, s=1.0, mirror=True, z=4, tag=t)
    place('acanthus2', cx - 640, cy + 220, ang=0.6, s=0.9, z=2, tag=t)
    place('column', cx + 300, cy + 120, s=1.05, z=0, tag=t)
    place('capital', cx + 480, cy + 250, ang=0.45, s=1.0, z=16, tag=t)
    stem([(cx - 140, cy - 90), (cx - 120, cy - 230), (cx - 60, cy - 340), (cx + 10, cy - 400)], 6, 3.5, 22, 30)
    place('bud0', cx + 10, cy - 400, ang=-0.7, s=1.0, z=26, tag=t)
    stem([(cx - 400, cy + 100), (cx - 500, cy - 20), (cx - 540, cy - 150), (cx - 620, cy - 250)], 6, 3.5, 18, 26)
    place('bud1', cx - 620, cy - 250, ang=-2.2, s=0.9, z=24, tag=t)
    place('broad_leaf', cx - 60, cy + 160, ang=2.5, s=1.05, z=12, tag=t)
    place('peony2', cx - 430, cy + 160, s=0.8, ang=1.0, z=16, tag=t)
    place('peony0', cx - 180, cy - 50, s=1.05, z=24, tag=t)
    place('peony1', cx + 80, cy + 200, s=0.9, ang=2.0, z=30, tag=t)
    place('peony3', cx + 560, cy - 120, s=0.72, ang=0.5, z=14, tag=t)
    place('dragonfly', cx + 380, cy - 330, ang=-0.3, s=1.0, z=40, tag=t)
    place('dragonfly', cx - 660, cy + 330, ang=0.6, s=0.85, mirror=True, z=10, tag=t)
    place('bee', cx - 20, cy - 260, ang=0.4, s=1.1, z=40, tag=t)
    place('bee', cx + 260, cy - 80, ang=-0.8, s=1.0, z=40, tag=t)

# ---------------------------------------------------------------- the other stagings (different casts and poses)
def apollo_b(cx, cy):
    t = 'apollo'
    place('wreath', cx - 120, cy - 120, s=1.1, z=4, tag=t)
    place('lyre', cx - 120, cy - 40, ang=-0.12, s=1.05, z=14, tag=t)
    place('eagle', cx + 300, cy - 160, s=0.9, z=10, tag=t)
    place('swan', cx - 480, cy + 200, s=1.05, z=6, tag=t)
    place('sun', cx + 380, cy + 160, s=0.85, z=2, tag=t)
    place('youth_amphora', cx + 80, cy + 70, s=0.9, mirror=True, z=16, tag=t)
    place('laurel_b', cx - 420, cy - 220, ang=0.2, s=1.0, mirror=True, z=2, tag=t)

def warrior_b(cx, cy):
    t = 'warrior'
    place('horse_head', cx - 330, cy - 40, s=1.05, z=4, tag=t)
    place('kneeling_warrior', cx + 40, cy + 20, s=1.05, z=10, tag=t)
    place('laurel', cx + 280, cy - 260, ang=-0.4, s=0.9, z=2, tag=t)
    place('olive_sprig', cx + 380, cy + 120, ang=0.4, s=1.2, z=2, tag=t)
    place('coin_athena', cx + 300, cy + 280, s=1.2, z=12, tag=t)

def athena_b(cx, cy):
    t = 'athena'
    place('olive_tree', cx + 200, cy + 380, s=0.85, mirror=True, z=0, tag=t)
    place('olive_picker', cx - 200, cy + 30, s=1.0, z=16, tag=t)
    place('owl', cx + 360, cy - 120, s=0.75, z=30, tag=t)
    place('dove_perched', cx + 60, cy - 250, s=1.0, z=34, tag=t)
    place('coin_owl', cx - 430, cy + 260, s=1.2, z=10, tag=t)

def offering_b(cx, cy):
    t = 'offering'
    place('krater', cx - 60, cy + 40, s=1.15, z=10, tag=t)
    place('grapes', cx - 270, cy - 140, s=1.2, z=8, tag=t)
    place('grapes', cx + 200, cy - 170, s=1.0, mirror=True, z=8, tag=t)
    place('coins', cx + 90, cy + 170, s=1.0, z=22, tag=t)
    place('dove', cx + 300, cy - 20, s=0.9, z=20, tag=t)
    place('basket', cx - 350, cy + 160, s=0.9, z=6, tag=t)

def garden_b(cx, cy):
    t = 'garden'
    place('lion', cx - 60, cy + 120, s=1.0, z=8, tag=t)
    place('peony4', cx - 330, cy - 120, s=1.0, z=20, tag=t)
    place('peony5', cx + 260, cy - 160, s=1.0, ang=1.3, z=20, tag=t)
    place('acanthus3', cx - 520, cy + 60, ang=-0.4, s=1.0, z=6, tag=t)
    place('acanthus4', cx + 360, cy + 40, ang=0.3, s=1.0, mirror=True, z=6, tag=t)
    place('rosette0', cx + 20, cy - 220, s=1.0, z=16, tag=t)
    place('dragonfly', cx + 120, cy - 330, ang=0.4, s=0.9, z=30, tag=t)
    place('bee', cx - 160, cy - 300, ang=-0.3, s=1.1, z=30, tag=t)

SCENES = [apollo, warrior, athena, offering, garden]
ALT = [apollo_b, warrior_b, athena_b, offering_b, garden_b]
GS = env('GS', 0.7)                                # (fahmi: zoom out 30%)
NSLOT = int(env('NSLOT', 15))                      # three stagings of the story per turn
SWAP2 = {'peony0': 'peony3', 'peony3': 'peony0', 'acanthus0': 'acanthus1', 'acanthus1': 'acanthus0', 'laurel': 'laurel_b', 'laurel_b': 'laurel'}
SWAP3 = {'peony0': 'peony5', 'peony1': 'peony4', 'acanthus0': 'acanthus5', 'acanthus1': 'acanthus3', 'bud0': 'bud2', 'owl': 'owl', 'dove': 'dove_perched'}
SLOTS = []
for k in range(NSLOT):
    sc, ps = k % 5, (k // 5) % 3
    fn = [SCENES, ALT, SCENES][ps][sc]
    cx, cy = scene(k)
    STAGE.update(cx=cx, cy=cy, gs=GS, mir=(ps == 2), swap={0: {}, 1: SWAP2, 2: SWAP3}[ps])
    # an Ionic column frames the scene (left or right, alternating), its capital on top, sometimes broken off
    side = -1 if k % 2 else 1
    colx, coly = cx + side * 690, cy - 330
    if k % 3 == 2:
        place('column', colx, cy + 200, s=1.0, z=0, tag='frame')                  # the broken one
    else:
        place('ionic_shaft', colx, coly, s=1.0, z=0, tag='frame')
        place('capital', colx, coly - 6, s=1.0, z=8, tag='frame')
    fn(cx, cy)
    SLOTS.append((cx, cy))
    LAYOUT.setdefault('scenes', []).append({'name': fn.__name__ + ('' if ps == 0 else str(ps + 1)), 's': S0 + k / NSLOT, 'x': cx, 'y': cy})
    print('[%5.1fs] slot %d %s at %.0f, %.0f' % (time.time() - t0, k + 1, fn.__name__, cx, cy), flush=True)
STAGE.update(mir=False, swap={}, gs=1.0)

# ---------------------------------------------------------------- the scrolls: continuous vines through and between the scenes
rng2 = np.random.default_rng(int(env('VSEED', 17)))
# the figures keep a clear margin: no frond lands on them (vines pass behind, fronds grow round them)
from scipy.ndimage import binary_dilation
KEEPG = binary_dilation(MK[::16, ::16] > 0.3, iterations=3)
def kept(x, y): return KEEPG[int(y % H) // 16 % KEEPG.shape[0], int(x % W) // 16 % KEEPG.shape[1]]
FRONDS = ['acanthus%d' % i for i in range(6)]
ENDS = ['rosette0', 'rosette1', 'bud0', 'bud1', 'bud2', 'peony4', 'peony5', 'coin_owl', 'coin_lyre', 'coin_athena', 'medallion']
def vine(pts, z0, leaf_s=(0.45, 0.62), every=(0.3, 0.42), end=True, r0=7.0):
    """A scroll stem through pts (tile texels) ending in a spiral volute, acanthus fronds alternating along it
    (rising off the stem and curling over), sprigs among them, a bloom, bud, rosette or coin at its end."""
    P_ = catmull(pts, 10)
    # the volute at the end: a tightening spiral
    d = P_[-1] - P_[-4]; a = math.atan2(d[1], d[0]); sg = 1 if rng2.uniform() < 0.5 else -1
    th = np.linspace(0, 2 * math.pi * 1.25, 40); R = 46 * np.exp(-th / 4.2)
    cxv, cyv = P_[-1][0] - sg * 46 * math.sin(a), P_[-1][1] + sg * 46 * math.cos(a)
    spiral = np.c_[cxv + R * np.cos(a - sg * math.pi / 2 + sg * th), cyv + R * np.sin(a - sg * math.pi / 2 + sg * th)]
    P_ = np.vstack([P_, spiral])
    seg = np.hypot(*(np.diff(P_, axis=0)).T); acc = np.r_[0, np.cumsum(seg)]; Ltot = acc[-1]
    x0, y0 = P_.min(0) - 20; x1, y1 = P_.max(0) + 20
    f = Field(x0, y0, x1, y1, ss=2)
    f.tube(P_, np.linspace(r0, r0 * 0.4, len(P_)), np.linspace(z0 + 6, z0 + 10, len(P_)))
    h, m = f.sprite(); merge(h, m, f.x0, f.y0)
    sd = 1 if rng2.uniform() < 0.5 else -1
    sp = rng2.uniform(20, 60)
    while sp < Ltot * 0.82:
        i = int(np.searchsorted(acc, sp)); i = min(i, len(P_) - 2)
        dd = P_[i + 1] - P_[i - 1 if i else i]; hd = math.atan2(dd[1], dd[0])
        q = sp / Ltot; s_ = rng2.uniform(*leaf_s) * (1.1 - 0.45 * q)
        fa = hd + sd * 0.55; tipx, tipy = P_[i][0] + math.cos(fa) * 360 * s_ * 0.6, P_[i][1] + math.sin(fa) * 360 * s_ * 0.6
        if kept(tipx, tipy) or kept(P_[i][0], P_[i][1]): sd = -sd; sp += 360 * s_ * 0.3; continue
        if rng2.uniform() < 0.8:
            place(FRONDS[int(rng2.integers(len(FRONDS)))], P_[i][0], P_[i][1], ang=hd + sd * rng2.uniform(0.35, 0.7), s=s_, mirror=(sd > 0), z=z0 + rng2.uniform(0, 4), tag='vine')
        else:
            place(['olive_sprig', 'laurel_b', 'laurel'][int(rng2.integers(3))], P_[i][0], P_[i][1], ang=hd + sd * 0.5, s=s_ * 1.6, mirror=(sd < 0), z=z0 + 2, tag='vine')
        sd = -sd; sp += 360 * s_ * rng2.uniform(*every)
    if end and not kept(cxv, cyv):
        place(ENDS[int(rng2.integers(len(ENDS)))], cxv, cyv, ang=rng2.uniform(0, 6.28), s=rng2.uniform(0.7, 1.0), z=z0 + 14, tag='vine')

# the main vines: from each scene to the next along the view's line, winding either side of it
for k in range(NSLOT):
    (ax, ay), (bx, by) = SLOTS[k], SLOTS[(k + 1) % NSLOT]
    bx = ax + ((bx - ax + W / 2) % W - W / 2); by = ay + ((by - ay + H / 2) % H - H / 2)
    nx, ny = -(by - ay), (bx - ax); nl = math.hypot(nx, ny); nx, ny = nx / nl, ny / nl
    for sgn in (-1, 1):
        pts = [(ax + t_ * (bx - ax) + sgn * nx * (260 + 140 * math.sin(t_ * 6.28 + k)), ay + t_ * (by - ay) + sgn * ny * (260 + 140 * math.sin(t_ * 6.28 + k)))
               for t_ in np.linspace(0.05, 0.95, 7)]
        vine(pts, z0=2, end=True)
print('[%5.1fs] main vines' % (time.time() - t0), flush=True)

# filler scrolls: S-scrolls grown into the emptiest open wall until the carving covers COVER of the tile
from scipy.ndimage import distance_transform_edt
CELL = 16
def emptiest():
    occ = MK[::CELL, ::CELL] > 0.3
    g = np.tile(occ, (3, 3)); d = distance_transform_edt(~g)[occ.shape[0]:2 * occ.shape[0], occ.shape[1]:2 * occ.shape[1]]
    cand = np.argwhere(d >= d.max() - 1.5); j, i = cand[int(rng2.integers(len(cand)))]
    return i * CELL, j * CELL, d.max() * CELL
COVER = env('COVER', 0.72)
n_sc = 0
while (MK > 0.3).mean() < COVER and n_sc < int(env('MAX_SCROLLS', 600)):
    x, y, dmax = emptiest()
    if dmax < 70: break
    a = rng2.uniform(0, 2 * math.pi); L = float(np.clip(dmax * rng2.uniform(2.2, 3.2), 260, 900)); sgn = 1 if rng2.uniform() < 0.5 else -1
    pts = []; px, py = x - math.cos(a) * L * 0.4, y - math.sin(a) * L * 0.4
    for i in range(7):
        q = i / 6; a += sgn * (0.35 if q < 0.5 else -0.55); px += math.cos(a) * L / 6; py += math.sin(a) * L / 6; pts.append((px, py))
    vine([(x - math.cos(a) * L * 0.4, y - math.sin(a) * L * 0.4)] + pts, z0=rng2.uniform(0, 4), r0=7.0)
    n_sc += 1
    if n_sc % 25 == 0: print('[%5.1fs] scrolls %d, cover %.3f' % (time.time() - t0, n_sc, (MK > 0.3).mean()), flush=True)
print('[%5.1fs] scrolls %d, cover %.3f' % (time.time() - t0, n_sc, (MK > 0.3).mean()), flush=True)

print('[%5.1fs] placed %d pieces; relief %.1f%%, zmax %.0f' % (time.time() - t0, len(LAYOUT['pieces']), 100 * float((MK > 0.5).mean()), HT.max()), flush=True)
np.save(os.path.join(WORK, 'story-height.npy'), HT); np.save(os.path.join(WORK, 'story-mask.npy'), MK.astype(np.float16))
LAYOUT['relief'] = float((MK > 0.5).mean())
json.dump(LAYOUT, open(os.path.join(WORK, 'layout.json'), 'w'), indent=1)
q = int(env('PREV', 4))
clay(HT[::q, ::q] / q, os.path.join(WORK, 'story-clay.png'))
print('done %.1fs' % (time.time() - t0))
