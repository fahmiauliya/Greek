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

def place(name, x, y, ang=0.0, s=1.0, mirror=False, z=0.0, zs=1.0, tag=None):
    """A part at (x, y) (its anchor), turned ang (radians, clockwise on screen), scaled s, mirrored, raised z."""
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
    P = catmull(pts, 12)
    x0, y0 = P.min(0) - r0 - 2; x1, y1 = P.max(0) + r0 + 2
    f = Field(x0, y0, x1, y1, ss=2)
    f.tube(P, np.linspace(r0, r1, len(P)), np.linspace(z0, z1, len(P)))
    h, m = f.sprite(); merge(h, m, f.x0, f.y0)

# ---------------------------------------------------------------- the line the view runs along, and the scenes on it
def on_line(s):
    return (s * W) % W, (s * 4 * H) % H

S0 = env('S0', 0.1)
def scene(i):
    return on_line(S0 + i / 5)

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

SCENES = [apollo, warrior, athena, offering, garden]
for i, fn in enumerate(SCENES):
    cx, cy = scene(i); fn(cx, cy)
    LAYOUT.setdefault('scenes', []).append({'name': fn.__name__, 's': S0 + i / 5, 'x': cx, 'y': cy})
    print('[%5.1fs] scene %d %s at %.0f, %.0f' % (time.time() - t0, i + 1, fn.__name__, cx, cy), flush=True)
# the strays, half way between scenes: a small group each (sprigs crossing, an insect, a coin or a bud), leading on
STRAYS = [  # (part, dx, dy, ang, s, mirror)
    [('laurel_b', -260, -40, 0.5, 0.85, False), ('olive_sprig', 80, 60, -0.3, 1.0, False), ('bee', 260, -120, 0.6, 1.1, False), ('laurel', -40, 260, 0.2, 0.6, True)],
    [('olive_sprig', -240, -60, 0.4, 1.1, False), ('olive_sprig', 40, 80, -0.5, 1.0, True), ('dragonfly', 230, -160, -0.3, 0.95, False), ('bud0', -60, -240, -1.0, 0.9, False)],
    [('olive_sprig', -200, 40, 0.2, 1.15, False), ('coins', 40, 160, 0.0, 0.5, False), ('bee', 280, -60, -0.5, 1.0, False), ('laurel_b', 0, -230, -0.2, 0.7, False)],
    [('broad_leaf', -220, 0, 2.8, 0.75, False), ('bud0', -60, -160, -0.9, 1.0, False), ('dragonfly', 200, 120, 0.7, 0.85, True), ('olive_sprig', 120, -200, -0.4, 0.9, False)],
    [('acanthus2', -240, 40, 0.3, 0.7, False), ('laurel', 40, -120, -0.3, 0.6, False), ('bee', 250, 140, 0.9, 1.0, False), ('dragonfly', -40, 250, -0.6, 0.8, False)]]
for i, items in enumerate(STRAYS):
    x, y = on_line(S0 + (i + 0.5) / 5)
    for (name, dx, dy, a, s, mi) in items:
        place(name, x + dx, y + dy, ang=a, s=s, mirror=mi, z=6, tag='stray')

print('[%5.1fs] placed %d pieces; relief %.1f%%, zmax %.0f' % (time.time() - t0, len(LAYOUT['pieces']), 100 * float((MK > 0.5).mean()), HT.max()), flush=True)
np.save(os.path.join(WORK, 'story-height.npy'), HT); np.save(os.path.join(WORK, 'story-mask.npy'), MK.astype(np.float16))
LAYOUT['relief'] = float((MK > 0.5).mean())
json.dump(LAYOUT, open(os.path.join(WORK, 'layout.json'), 'w'), indent=1)
q = int(env('PREV', 4))
clay(HT[::q, ::q] / q, os.path.join(WORK, 'story-clay.png'))
print('done %.1fs' % (time.time() - t0))
