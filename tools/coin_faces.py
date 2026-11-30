# The solid faces' tracings (26 Nov): each coin's motif as clean cast parts and even grooves (coin_solid.py's general
# recipe), traced by hand from fahmi's reference (tools/ref/about/coin-*.png). Coordinates and sizes are reference px,
# heights grid px (the field 0, coinc2's sheet 15, its rolls 41). Parts are painted in order: later parts lie over
# earlier ones (an even gap where they cross).

import math


def mirror(p, cx):
    """A part's mirror image about x = cx (for the symmetric pieces)."""
    q = dict(p)
    for k in ('pts', 'prof_pts'):
        if k in q: q[k] = [(2 * cx - v[0], *v[1:]) for v in q[k]]
    for k in ('c', 'c1', 'c2'):
        if k in q: q[k] = (2 * cx - q[k][0], q[k][1])
    if 'circles' in q: q['circles'] = [(2 * cx - c[0], c[1], c[2]) for c in q['circles']]
    if 'ang' in q: q['ang'] = -q['ang']
    if 'rays' in q: q['rays'] = [(-r[0], *r[1:]) for r in q['rays']]
    if 'x' in q: q['x'] = 2 * cx - q['x']
    return q


def star8(c, up, down, left, right, diag, w=9.0, wd=7.0, h=30.0, z=0.0):
    return {'t': 'star', 'c': c, 'h': h, 'z': z,
            'rays': [(0, up, w), (180, down, w), (270, left, w), (90, right, w),
                     (45, diag, wd), (135, diag, wd), (225, diag, wd), (315, diag, wd)]}


def star4(c, L, w=8.0, h=22.0, short=None, ws=5.0):
    rays = [(0, L, w), (90, L, w), (180, L, w), (270, L, w)]
    if short: rays += [(45, short, ws), (135, short, ws), (225, short, ws), (315, short, ws)]
    return {'t': 'star', 'c': c, 'h': h, 'rays': rays}


FACES = {}

# --- Mobile App Design (coin-a1.png, 1112 px): an armillary sphere on a turned stand, a star, two crescents ---------
A1X = 568
FACES['coina1'] = {
    'parts': [
        star8((566, 170), 98, 80, 99, 106, 50),
        {'t': 'crescent', 'c1': (226, 548), 'r1': 74, 'c2': (252, 532), 'r2': 66, 'dome': 10, 'round': 9, 'z': 4},
        {'t': 'crescent', 'c1': (886, 548), 'r1': 74, 'c2': (860, 532), 'r2': 66, 'dome': 10, 'round': 9, 'z': 4},
        # the stand: the plinth, the decorated band, the plate, the bell, the moulding, the finial
        {'t': 'lathe', 'x': A1X, 'z': 6, 'hcap': 14, 'rc': 12,
         'prof': [(940, 168), (946, 168), (946, 181), (980, 181)]},
        {'t': 'lathe', 'x': A1X, 'z': 8, 'hcap': 14, 'rc': 14,
         'prof': [(896, 116), (938, 142)]},
        {'t': 'lathe', 'x': A1X, 'z': 10, 'hcap': 14, 'rc': 12,
         'prof': [(874, 114), (896, 114)]},
        {'t': 'lathe', 'x': A1X, 'z': 8, 'hcap': 18, 'rc': 26, 'w0': 30,
         'prof': [(804, 40), (815, 39), (829, 42), (842, 50), (852, 58), (862, 68), (875, 80)]},
        {'t': 'lathe', 'x': A1X, 'z': 10, 'hcap': 18, 'rc': 14,
         'prof': [(772, 50), (776, 60), (790, 61), (797, 56), (799, 48), (806, 48)]},
        {'t': 'lathe', 'x': A1X, 'z': 10, 'hcap': 18, 'rc': 20,
         'prof': [(712, 6), (716, 14), (726, 20), (740, 22), (752, 17), (760, 22), (768, 38), (772, 40)]},
        {'t': 'tube', 'pts': [(A1X, 676, 6), (A1X, 716, 6)], 'z': 8, 'k': 1.0},     # the post up into the rings
        # the armillary: the outer ring, the equator, the ecliptic, three thin meridians, the globe; a pin on the right
        {'t': 'rings', 'z': 14, 'zlift': 9, 'h': 9, 'gap': 2.6, 'gapd': 8, 'pw': 0.3, 'bw': 4,
         'rings': [((540, 484), 224, 206, -20, 1, 15, 0),
                   ((512, 500), 262, 28, -4, -1, 14, 40),
                   ((548, 488), 238, 72, -38, -1, 13, 10),
                   ((524, 470), 200, 70, 95, 1, 5.5, 0, 6),
                   ((532, 482), 188, 105, 38, 1, 5.5, 0, 6),
                   ((540, 472), 165, 152, 0, 1, 5.5, -20, 6)],
         'globe': ((583, 528), 52, 0)},
        {'t': 'dome', 'c': (768, 318), 'rx': 17, 'h': 12, 'z': 14},
    ],
    'grooves': [
        {'pts': [(452, 892), (684, 892)], 'w': 1.6},                 # the plate's two lines
        {'pts': [(440, 940), (696, 940)], 'w': 1.4},
        {'pts': [(398, 962), (738, 962)], 'w': 1.4},                 # the plinth's line
        *[{'t': 'ellipse', 'c': (A1X + dx, 918), 'a': 9, 'b': 14, 'w': 1.5} for dx in (-96, -64, -32, 0, 32, 64, 96)],
        {'pts': [(568, 812), (568, 860)], 'w': 1.5},                 # the bell's flute
        {'pts': [(548, 815), (536, 862)], 'w': 1.4}, {'pts': [(588, 815), (600, 862)], 'w': 1.4},
    ],
}

# --- Design Systems (coin-c1.png, 676 px): an armillary on a stand with its axis and knob, a star, a crescent, two
# four-point stars ----------------------------------------------------------------------------------------------------
C1X = 347
FACES['coinc1'] = {
    'parts': [
        star8((348, 108), 67, 56, 74, 75, 37, w=6.5, wd=5.0),
        {'t': 'crescent', 'c1': (509, 177), 'r1': 38, 'c2': (524, 164), 'r2': 33, 'dome': 9, 'round': 6, 'z': 4},
        star4((150, 443), 44, w=8, h=22),
        star4((531, 456), 42, w=8, h=22),
        # the stand
        {'t': 'lathe', 'x': C1X, 'z': 6, 'hcap': 14, 'rc': 9, 'prof': [(568, 112), (578, 112), (578, 106), (592, 106)]},
        {'t': 'lathe', 'x': C1X, 'z': 7, 'hcap': 14, 'rc': 9, 'prof': [(553, 86), (568, 92)]},
        {'t': 'lathe', 'x': C1X, 'z': 8, 'hcap': 14, 'rc': 9, 'prof': [(536, 64), (550, 66)]},
        {'t': 'lathe', 'x': C1X, 'z': 8, 'hcap': 18, 'rc': 16, 'w0': 18,
         'prof': [(486, 14), (496, 14), (508, 17), (518, 23), (528, 33), (536, 42)]},
        {'t': 'lathe', 'x': C1X, 'z': 9, 'hcap': 16, 'rc': 12, 'prof': [(478, 22), (486, 26)]},
        {'t': 'tube', 'pts': [(C1X, 182, 3.6), (C1X, 466, 3.6)], 'z': 8, 'k': 1.0},   # the axis
        {'t': 'rings', 'z': 13, 'zlift': 8, 'h': 8, 'gap': 2.0, 'gapd': 7, 'pw': 0.3, 'bw': 3.5,
         'rings': [((346, 316), 152, 142, 90, 1, 10.5, 0),
                   ((346, 316), 150, 62, 45, -1, 10, 6),
                   ((346, 316), 150, 62, -45, 1, 10, 6),
                   ((345, 323), 186, 18, 0, 1, 12, 40),
                   ((346, 316), 128, 40, 70, 1, 3.6, -10, 5),
                   ((346, 316), 128, 90, -20, 1, 3.6, -10, 5)],
         'globe': ((350, 306), 56, 0)},
        {'t': 'dome', 'c': (C1X, 179), 'rx': 9, 'h': 10, 'z': 14},
        {'t': 'dome', 'c': (C1X, 465), 'rx': 12, 'h': 12, 'z': 10},
    ],
    'grooves': [
        {'pts': [(C1X - 104, 585), (C1X + 104, 585)], 'w': 1.3},
        {'pts': [(C1X - 84, 562), (C1X + 84, 562)], 'w': 1.2},
        {'pts': [(C1X, 500), (C1X, 530)], 'w': 1.1},
    ],
}

# --- Frontend Implementation (coin-e3.png, 1036 px): an armillary on a slim stand, three eight-point stars ---------
E3X = 527
FACES['coine3'] = {
    'parts': [
        star8((528, 155), 83, 63, 93, 89, 42),
        star8((216, 663), 72, 78, 66, 66, 34, w=8, wd=6, h=24),
        star8((824, 663), 72, 78, 66, 66, 34, w=8, wd=6, h=24),
        {'t': 'lathe', 'x': E3X, 'z': 6, 'hcap': 14, 'rc': 10, 'prof': [(878, 140), (896, 140)]},
        {'t': 'lathe', 'x': E3X, 'z': 7, 'hcap': 14, 'rc': 10, 'prof': [(852, 112), (860, 119), (878, 119)]},
        {'t': 'lathe', 'x': E3X, 'z': 8, 'hcap': 18, 'rc': 18, 'w0': 22,
         'prof': [(764, 16), (780, 18), (800, 22), (820, 28), (836, 36), (852, 46)]},
        {'t': 'lathe', 'x': E3X, 'z': 9, 'hcap': 16, 'rc': 12, 'prof': [(742, 22), (748, 30), (758, 30), (764, 20)]},
        {'t': 'tube', 'pts': [(E3X, 226, 4.5), (E3X, 724, 4.5)], 'z': 8, 'k': 1.0},
        {'t': 'rings', 'z': 14, 'zlift': 9, 'h': 9, 'gap': 2.6, 'gapd': 8, 'pw': 0.3, 'bw': 4,
         'rings': [((524, 472), 246, 236, 90, 1, 12, -20),
                   ((524, 470), 246, 185, 72, 1, 11, 0),
                   ((524, 470), 246, 185, 108, -1, 11, 0),
                   ((520, 492), 276, 76, -4, -1, 14, 40),
                   ((524, 476), 200, 96, 58, 1, 5, -10, 6),
                   ((524, 476), 200, 96, -58, -1, 5, -10, 6),
                   ((524, 476), 176, 166, 0, 1, 5, -30, 6)],
         'globe': ((523, 497), 67, 0)},
        {'t': 'dome', 'c': (E3X, 223), 'rx': 11, 'h': 11, 'z': 14},
        {'t': 'dome', 'c': (793, 477), 'rx': 14, 'h': 12, 'z': 14},
        {'t': 'dome', 'c': (E3X, 727), 'rx': 14, 'h': 12, 'z': 10},
    ],
    'grooves': [
        {'pts': [(E3X - 136, 887), (E3X + 136, 887)], 'w': 1.4},
        {'pts': [(E3X - 108, 866), (E3X + 108, 866)], 'w': 1.3},
    ],
}


def meander(x0, x1, y0, y1, n):
    """A Greek key (one groove line) between x0 and x1, y0 (top) to y1 (bottom), n units."""
    u = (x1 - x0) / n; h = y1 - y0; pts = [(x0, y1)]
    for i in range(n):
        a = x0 + i * u
        pts += [(a, y0), (a + 0.75 * u, y0), (a + 0.75 * u, y0 + 0.62 * h), (a + 0.38 * u, y0 + 0.62 * h),
                (a + 0.38 * u, y0 + 0.32 * h), (a + 0.52 * u, y0 + 0.32 * h)]
        pts += [(a + 0.52 * u, y0 + 0.32 * h)]
        # (each unit: up, across, down, back, up a little; then down to the base line and on)
        pts += [(a + 0.52 * u, y0 + 0.32 * h)]
        pts.append((a + 0.25 * u, y0 + 0.32 * h))
    return pts


def key_units(x0, x1, y0, y1, n, w=1.6):
    """The Greek key as separate clean groove lines: each unit a square hook on a base line."""
    u = (x1 - x0) / n; h = y1 - y0; out = [{'pts': [(x0, y1), (x1, y1)], 'w': w}, {'pts': [(x0, y0 - 0.0), (x1, y0)], 'w': w}]
    for i in range(n):
        a = x0 + i * u
        out.append({'pts': [(a + 0.12 * u, y1), (a + 0.12 * u, y0 + 0.18 * h), (a + 0.78 * u, y0 + 0.18 * h),
                            (a + 0.78 * u, y1 - 0.22 * h), (a + 0.40 * u, y1 - 0.22 * h), (a + 0.40 * u, y0 + 0.48 * h)], 'w': w})
    return out


def box_x(x0, y0, x1, y1, w=1.6):
    return [{'pts': [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 'closed': True, 'w': w},
            {'pts': [(x0 + 4, y0 + 4), (x1 - 4, y1 - 4)], 'w': w * 0.85}, {'pts': [(x1 - 4, y0 + 4), (x0 + 4, y1 - 4)], 'w': w * 0.85}]


def feather(vane, rachis, nib, z=16, dome=7, round_=22, r=4.5, step=9, ang=150, ln=70, curve=0.12, w=1.25, d=4.0, upto=0.86):
    """A quill: the vane a solid domed blade, the shaft a clean rod over it to the nib; barbs as even grooves."""
    parts = [{'t': 'shape', 'pts': vane, 'z': z, 'dome': dome, 'round': round_},
             {'t': 'tube', 'pts': [(x, y, r) for x, y in rachis], 'z': z + 2, 'k': 0.8, 'gap': 0},
             {'t': 'shape', 'pts': nib, 'z': z, 'dome': 4, 'round': 4, 'smooth': False}]
    grooves = [{'t': 'barbs', 'rachis': rachis, 'ang': ang, 'step': step, 'len': ln, 'curve': curve, 'w': w, 'd': d,
                'from': 0.03, 'to': upto, 'skip': r + 3}]
    return parts, grooves


# --- Website Design (coin-b3.png, 1176 px): a scroll with a web page drawn on it, a quill, a Greek-key ink pot, a star
B3_FP, B3_FG = feather(
    vane=[(150, 384), (205, 374), (265, 388), (335, 420), (405, 470), (462, 530), (510, 600), (543, 670), (556, 735),
          (548, 790), (518, 762), (468, 722), (400, 672), (332, 612), (272, 547), (217, 483), (176, 432)],
    rachis=[(168, 392), (250, 448), (330, 515), (410, 596), (478, 680), (530, 760), (562, 820)],
    nib=[(556, 806), (572, 800), (600, 884), (590, 888)], z=22, ln=95, step=17, w=1.5, d=4.5)
FACES['coinb3'] = {
    'parts': [
        star8((600, 194), 129, 100, 124, 112, 53),
        # the scroll: its sheet, the rolls and their curls
        {'t': 'shape', 'pts': [(500, 390), (960, 385), (975, 450), (978, 560), (972, 660), (950, 760), (925, 850),
                               (520, 885), (508, 700), (498, 550)], 'z': 15},
        {'t': 'tube', 'pts': [(490, 348, 45), (940, 346, 45)], 'z': 0, 'k': 0.62, 'hmax': 40, 'smooth': False},
        {'t': 'dome', 'c': (955, 352), 'rx': 44, 'h': 28, 'z': 12},
        {'t': 'tube', 'pts': [(500, 910, 45), (815, 910, 45)], 'z': 0, 'k': 0.62, 'hmax': 40, 'smooth': False},
        {'t': 'dome', 'c': (822, 880), 'rx': 46, 'h': 28, 'z': 12},
        # the ink pot: base, the key band, the shoulder, the neck, the lip and its mouth
        {'t': 'lathe', 'x': 374, 'z': 6, 'hcap': 18, 'rc': 22, 'w0': 25,
         'prof': [(812, 64), (826, 96), (842, 122), (860, 132), (937, 134), (940, 138), (972, 138)]},
        {'t': 'lathe', 'x': 374, 'z': 10, 'hcap': 16, 'rc': 14, 'prof': [(772, 62), (812, 66)]},
        {'t': 'lathe', 'x': 374, 'z': 12, 'hcap': 16, 'rc': 12, 'prof': [(740, 80), (772, 80)]},
        {'t': 'dome', 'c': (374, 750), 'rx': 60, 'ry': 9, 'h': 0, 'mode': 'sub', 'depth': 9},
        *B3_FP,
    ],
    'grooves': [
        {'pts': [(564, 428), (532, 741)]}, {'pts': [(550, 446), (935, 449)]}, {'pts': [(921, 446), (874, 813)]},
        {'pts': [(554, 809), (878, 813)]},
        {'pts': [(583, 452), (898, 452), (898, 466), (583, 466)], 'closed': True, 'w': 1.6},
        {'pts': [(570, 486), (826, 486), (822, 600), (566, 600)], 'closed': True},
        {'pts': [(572, 597), (665, 528), (716, 582), (752, 550), (813, 597)]},
        {'t': 'circle', 'c': (730, 512), 'r': 15},
        {'pts': [(853, 496), (892, 496)], 'w': 6, 'd': 5, 'flat': True},
        {'pts': [(846, 535), (888, 535)], 'w': 4.5, 'd': 5, 'flat': True},
        {'pts': [(842, 560), (884, 560)], 'w': 4.5, 'd': 5, 'flat': True},
        {'pts': [(838, 588), (881, 588)], 'w': 4.5, 'd': 5, 'flat': True},
        {'pts': [(562, 620), (812, 622)], 'w': 4.5, 'd': 5, 'flat': True},
        {'pts': [(556, 654), (865, 658)], 'w': 7, 'd': 6, 'flat': True},
        *box_x(626, 697, 726, 777), *box_x(741, 697, 860, 777), *box_x(554, 697, 597, 777),
        {'t': 'spiral', 'c': (955, 352), 'r0': 34, 'r1': 4, 'turns': 2.0, 'a0': -1.5},
        {'t': 'spiral', 'c': (822, 880), 'r0': 36, 'r1': 4, 'turns': 2.0, 'a0': -1.5},
        {'pts': [(240, 860), (508, 860)], 'w': 1.6}, {'pts': [(238, 937), (510, 937)], 'w': 1.6},
        *key_units(250, 500, 872, 928, 5),
        *B3_FG,
    ],
}


def ellipse_pts(c, a, b, t0=0.0, t1=360.0, n=48, r=None):
    """Points on an ellipse (degrees, 0 = right, clockwise on screen); with r: (x, y, r) for a tube."""
    t = [math.radians(t0 + (t1 - t0) * i / (n - 1)) for i in range(n)]
    return [(c[0] + a * math.cos(u), c[1] + b * math.sin(u)) + ((r,) if r is not None else ()) for u in t]


def twist(pts, step=7.0, half=4.5, ang=40.0, w=1.0, d=2.6):
    """A cord's twist: short, even diagonal grooves across it every `step` ref px along the polyline pts."""
    out = []; P = [tuple(p[:2]) for p in pts]
    L = [0.0]
    for a, b in zip(P[:-1], P[1:]): L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    u = step / 2
    while u < L[-1]:
        i = max(k for k in range(len(L) - 1) if L[k] <= u)
        a, b = P[i], P[i + 1]; s = (u - L[i]) / max(L[i + 1] - L[i], 1e-6)
        x, y = a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s
        tx, ty = (b[0] - a[0]) / max(L[i + 1] - L[i], 1e-6), (b[1] - a[1]) / max(L[i + 1] - L[i], 1e-6)
        nx, ny = -ty, tx; k = math.tan(math.radians(ang))
        out.append({'pts': [(x - nx * half - tx * half * k, y - ny * half - ty * half * k),
                            (x + nx * half + tx * half * k, y + ny * half + ty * half * k)], 'w': w, 'd': d})
        u += step
    return out


# --- Copywriting (coin-d3.png, 1052 px): a quill in a hexagonal ink pot on a book, a scroll tied with a cord and a wax
# seal, a crescent, an eight-point star ----------------------------------------------------------------------------
D3X = 362
D3_ROPES = [
    [(704, 494, 5.5), (709, 525, 6), (712, 557, 6.5), (711, 590, 6), (707, 618, 5.5)],
    [(727, 492, 5.5), (733, 525, 6), (736, 557, 6.5), (735, 590, 6), (731, 618, 5.5)],
]
D3_TAILS = [
    [(684, 684, 4.5), (676, 712, 4.5), (670, 742, 4.5)],
    [(713, 690, 4.5), (716, 720, 4.5), (719, 752, 4.5)],
    [(744, 686, 4.5), (764, 722, 4.5), (777, 768, 4.5)],
]
D3_FP, D3_FG = feather(
    vane=[(776, 128), (700, 140), (640, 160), (590, 183), (540, 212), (492, 248), (452, 286), (420, 326), (400, 366),
          (390, 405), (394, 436), (412, 448), (442, 456), (482, 458), (525, 441), (572, 416), (612, 379), (646, 338),
          (682, 290), (714, 240), (745, 190), (768, 150)],
    rachis=[(772, 136), (700, 181), (640, 223), (585, 264), (536, 306), (493, 352), (459, 400), (436, 444)],
    nib=[(368, 548), (380, 548), (377, 566), (369, 566)], z=24, r=4.5, ln=80, step=14, w=1.4, d=4.2, upto=0.97)
D3_FG = [dict(D3_FG[0], sides=(1,), ang=148, len=55, curve=0.10),
         dict(D3_FG[0], sides=(-1,), ang=146, len=110, curve=-0.06, step=15)]
FACES['coind3'] = {
    'parts': [
        {'t': 'crescent', 'c1': (330, 238), 'r1': 78, 'c2': (358, 228), 'r2': 66, 'dome': 10, 'round': 8, 'z': 4},
        star8((794, 358), 85, 87, 82, 84, 67, w=7, wd=4.5, h=26),
        # the scroll: the hanging sheet, its curled lower edge, the roll and its curl, the cord, the seal and its tails
        {'t': 'shape', 'pts': [(548, 600), (620, 616), (720, 621), (810, 620), (858, 612), (866, 660), (862, 720),
                               (845, 780), (815, 826), (775, 842), (745, 830), (700, 806), (600, 792), (560, 772),
                               (552, 700)], 'z': 13, 'dome': 3, 'round': 30},
        {'t': 'tube', 'pts': [(728, 820, 6), (765, 838, 7.5), (806, 830, 6.5)], 'z': 13, 'k': 0.9},
        {'t': 'cyl', 'a': (542, 557), 'b': (872, 557), 'r': 57, 'h': 40, 'z': 0, 'pw': 0.8},
        {'t': 'dome', 'c': (880, 566), 'rx': 50, 'h': 28, 'z': 12},
        *[{'t': 'tube', 'pts': r_, 'rel': True, 'k': 1.0, 'hmax': 7, 'gap': 1.2} for r_ in D3_ROPES],
        {'t': 'dome', 'c': (712, 640), 'rx': 50, 'h': 6, 'z': 24},
        {'t': 'tube', 'pts': ellipse_pts((712, 640), 43, 43, n=40, r=6.0), 'closed': True, 'rel': True, 'k': 0.9, 'hmax': 6, 'gap': 0},
        *[{'t': 'tube', 'pts': t_, 'rel': True, 'k': 1.0, 'hmax': 6, 'gap': 1.0} for t_ in D3_TAILS],
        # the book: the covers, the page block, the rounded spine and its four bands
        {'t': 'shape', 'pts': [(205, 762), (330, 752), (470, 742), (600, 748), (700, 758), (748, 785), (756, 800),
                               (756, 888), (700, 898), (470, 940), (440, 936), (228, 888), (210, 872), (206, 800)],
         'z': 10, 'smooth': False},
        {'t': 'shape', 'pts': [(205, 760), (250, 752), (470, 742), (700, 758), (750, 788), (460, 814), (210, 782)],
         'z': 14, 'dome': 2, 'round': 20, 'smooth': False},
        {'t': 'shape', 'pts': [(222, 792), (456, 824), (456, 930), (228, 884)], 'z': 9, 'smooth': False},
        {'t': 'shape', 'pts': [(456, 818), (748, 788), (756, 800), (756, 888), (470, 940), (454, 930)], 'z': 12,
         'dome': 10, 'round': 40, 'smooth': False},
        *[{'t': 'tube', 'pts': b_, 'rel': True, 'k': 1.0, 'hmax': 6, 'gap': 1.2, 'smooth': False} for b_ in
          [[(484, 816, 10), (490, 936, 10)], [(572, 807, 7.5), (575, 922, 7.5)], [(645, 799, 7.5), (648, 910, 7.5)],
           [(712, 792, 7), (714, 898, 7)]]],
        # the ink pot: the hexagonal body (its faces tilted back at the sides), the neck, the lip and its mouth
        {'t': 'shape', 'pts': [(236, 658), (278, 630), (448, 630), (494, 658), (494, 764), (452, 778), (276, 778),
                               (236, 766)], 'z': 20, 'smooth': False},
        {'t': 'shape', 'pts': [(236, 660), (276, 650), (276, 778), (236, 766)], 'grad': (((236, 700), 17), ((276, 700), 24)), 'smooth': False,
         'gap': 0, 'bw': 1.5},
        {'t': 'shape', 'pts': [(452, 650), (494, 660), (494, 764), (452, 778)], 'grad': (((494, 700), 17), ((452, 700), 24)), 'smooth': False,
         'gap': 0, 'bw': 1.5},
        {'t': 'shape', 'pts': [(276, 650), (452, 650), (452, 778), (276, 778)], 'z': 24, 'smooth': False, 'gap': 0, 'bw': 1.5},
        {'t': 'shape', 'pts': [(290, 668), (438, 668), (438, 762), (290, 762)], 'mode': 'sub', 'depth': 3.5,
         'smooth': False, 'bw': 1.5},
        # (the fleur on its panel)
        {'t': 'shape', 'pts': [(362, 672), (371, 690), (373, 712), (367, 732), (362, 742), (357, 732), (351, 712),
                               (353, 690)], 'z': 25, 'dome': 3, 'round': 6},
        {'t': 'shape', 'pts': [(356, 728), (342, 708), (322, 699), (306, 706), (318, 710), (334, 720), (348, 736)],
         'z': 24, 'dome': 2.5, 'round': 5},
        {'t': 'shape', 'pts': [(368, 728), (382, 708), (402, 699), (418, 706), (406, 710), (390, 720), (376, 736)],
         'z': 24, 'dome': 2.5, 'round': 5},
        {'t': 'tube', 'pts': [(340, 744, 3.5), (384, 744, 3.5)], 'z': 22, 'k': 1.0, 'smooth': False},
        {'t': 'tube', 'pts': [(354, 748, 3), (338, 756, 3), (324, 752, 3)], 'z': 21, 'k': 1.0},
        {'t': 'tube', 'pts': [(370, 748, 3), (386, 756, 3), (400, 752, 3)], 'z': 21, 'k': 1.0},
        {'t': 'lathe', 'x': D3X, 'z': 22, 'hcap': 12, 'rc': 8,
         'prof': [(570, 58), (584, 54), (590, 58), (600, 52), (612, 56), (626, 66), (632, 70)]},
        {'t': 'tube', 'pts': ellipse_pts((D3X, 557), 70, 16, n=48, r=9.0), 'closed': True, 'z': 24, 'k': 1.0, 'hmax': 9},
        {'t': 'dome', 'c': (D3X, 555), 'rx': 58, 'ry': 9, 'h': 0, 'mode': 'sub', 'depth': 9},
        # the quill, into the pot; its after-feathers; the lip's front over the shaft
        *D3_FP,
        {'t': 'tube', 'pts': [(438, 440, 5.5), (410, 490, 6), (388, 530, 6.5), (373, 562, 6.5)], 'z': 24, 'k': 0.8, 'gap': 1.5},
        *[{'t': 'tube', 'pts': w_, 'z': 22, 'k': 0.9, 'gap': 1.2} for w_ in [
            [(428, 452, 5.5), (406, 446, 4.8), (386, 448, 4.0), (374, 460, 3.2)],
            [(426, 466, 5.2), (408, 478, 4.4), (398, 494, 3.6), (402, 506, 3.0)],
            [(444, 456, 5.5), (466, 454, 4.8), (486, 460, 4.0), (496, 474, 3.2)],
            [(438, 470, 5.2), (452, 484, 4.4), (456, 500, 3.6), (450, 512, 3.0)]]],
        {'t': 'tube', 'pts': ellipse_pts((D3X, 557), 70, 16, 0, 180, n=30, r=9.0), 'z': 24, 'k': 1.0, 'hmax': 9},
    ],
    'grooves': [
        *D3_FG,
        # (the vane's splits)
        *[{'pts': s_, 'w': 1.8, 'd': 6.0, 'smooth': True} for s_ in [[(592, 263), (636, 274), (681, 291)],
                                                                    [(543, 305), (592, 318), (644, 339)],
                                                                    [(502, 349), (556, 362), (610, 380)],
                                                                    [(468, 395), (520, 404), (571, 417)]]],
        # the scroll: the roll's open end, the curl's spiral, the cords' twist, the seal's emblem
        {'t': 'arc', 'c': (546, 557), 'a': 9, 'b': 50, 'a0': -90, 'a1': 90, 'w': 1.6},
        {'t': 'spiral', 'c': (882, 568), 'r0': 40, 'r1': 5, 'turns': 2.0, 'a0': -1.5},
        *[g_ for r_ in D3_ROPES + D3_TAILS for g_ in twist(r_, step=7, half=4.5)],
        {'t': 'circle', 'c': (712, 640), 'r': 31, 'w': 1.5},
        {'t': 'circle', 'c': (712, 640), 'r': 10, 'w': 1.4},
        *[{'pts': [(712 + 12 * math.cos(math.radians(a)), 640 + 12 * math.sin(math.radians(a))),
                   (712 + 27 * math.cos(math.radians(a)), 640 + 27 * math.sin(math.radians(a)))], 'w': 1.4}
          for a in (-90, 30, 150)],
        # the book: its page lines, the cover's edge
        *[{'pts': [(234, 806 + 13 * i), (452, 838 + 15 * i)], 'w': 1.2, 'd': 3.5} for i in range(6)],
        # the ink pot: its panel's frame
        {'pts': [(284, 662), (444, 662), (444, 768), (284, 768)], 'closed': True, 'w': 1.5},
    ],
}


def band(pts, r, z=12.0, h=6.0, gap=1.6, pw=0.6):
    """A ribbon's band: a flat, slightly rounded strip along a smooth centreline (x, y[, r]) ref px."""
    P = [tuple(p) if len(p) > 2 else (p[0], p[1], r) for p in pts]
    return {'t': 'tube', 'pts': P, 'z': z, 'k': 1.0, 'hmax': h, 'gap': gap, 'bw': 2.5, 'pw': pw}


# --- Motion & Interaction (coin.png, 768 px): an hourglass between two turned pillars under an arched cap, a star,
# two crescents, a ribbon wound about its foot ------------------------------------------------------------------------
HGX = 392
HG_GLASS = [(250, 84), (262, 87), (285, 88), (305, 84), (325, 74), (345, 55), (362, 36), (378, 18), (390, 9),
            (397, 7), (404, 9), (418, 20), (436, 40), (455, 62), (475, 78), (495, 87), (515, 89), (528, 85)]
HG_PILLAR = [(250, 10), (256, 17), (268, 18), (276, 14), (282, 15), (288, 11), (300, 11), (372, 9), (380, 13),
             (392, 19), (402, 19), (410, 13), (416, 11), (500, 11), (506, 17), (516, 17), (522, 13), (530, 16), (548, 16)]
FACES['coin'] = {
    'parts': [
        {'t': 'star', 'c': (390, 120), 'h': 28,
         'rays': [(0, 80, 8), (180, 53, 8), (270, 82, 8), (90, 80, 8), (318, 63, 6), (42, 63, 6), (222, 57, 6), (138, 57, 6)]},
        {'t': 'crescent', 'c1': (170, 302), 'r1': 47, 'c2': (188, 292), 'r2': 40, 'dome': 9, 'round': 7, 'z': 4},
        {'t': 'crescent', 'c1': (614, 302), 'r1': 47, 'c2': (596, 292), 'r2': 40, 'dome': 9, 'round': 7, 'z': 4},
        # the ribbon's back flaps (behind the pillars), a foot knob
        {'t': 'shape', 'pts': [(122, 522), (124, 490), (133, 462), (150, 438), (172, 422), (198, 414), (225, 413),
                               (244, 422), (250, 470), (255, 530), (210, 535), (160, 527)], 'z': 10, 'dome': 4, 'round': 16, 'hem': 6},
        {'t': 'shape', 'pts': [(485, 470), (520, 440), (570, 415), (620, 395), (640, 415), (645, 460), (640, 495),
                               (610, 505), (585, 490), (565, 470), (530, 465), (495, 480)], 'z': 10, 'dome': 4,
         'round': 16, 'hem': 6},
        {'t': 'dome', 'c': (250, 646), 'rx': 15, 'ry': 13, 'h': 10, 'z': 6},
        # the glass: two bulbs and the neck, its rim; the sand above, its stream and its mound below
        {'t': 'lathe', 'x': HGX, 'z': 6, 'hcap': 12, 'rc': 34, 'w0': 18, 'prof': HG_GLASS, 'soft': 3.0},
        {'t': 'tube', 'pts': [(HGX - w, y, 4.0) for y, w in HG_GLASS[1:-1]], 'rel': True, 'k': 1.0, 'hmax': 5, 'gap': 0},
        {'t': 'tube', 'pts': [(HGX + w, y, 4.0) for y, w in HG_GLASS[1:-1]], 'rel': True, 'k': 1.0, 'hmax': 5, 'gap': 0},
        {'t': 'shape', 'pts': [(322, 304), (360, 296), (392, 293), (426, 296), (462, 304), (445, 334), (420, 362),
                               (398, 388), (386, 388), (364, 362), (339, 334)], 'z': 17, 'dome': 4, 'round': 14},
        {'t': 'tube', 'pts': [(HGX, 392, 2.6), (HGX, 474, 2.6)], 'z': 14, 'k': 1.0, 'smooth': False},
        {'t': 'shape', 'pts': [(HGX, 468), (418, 476), (448, 494), (470, 514), (HGX, 522), (314, 514), (336, 494),
                               (366, 476)], 'z': 15, 'dome': 6, 'round': 22},
        # the pillars and the arched cap
        {'t': 'lathe', 'x': 263, 'z': 8, 'hcap': 16, 'rc': 12, 'w0': 10, 'prof': HG_PILLAR},
        {'t': 'lathe', 'x': 503, 'z': 8, 'hcap': 16, 'rc': 12, 'w0': 10, 'prof': HG_PILLAR},
        {'t': 'shape', 'pts': [(237, 214), (280, 196), (335, 184), (390, 180), (445, 184), (500, 196), (543, 214),
                               (543, 236), (540, 254), (500, 244), (445, 236), (390, 232), (335, 236), (280, 244),
                               (240, 254), (237, 236)], 'z': 16, 'dome': 5, 'round': 14},
        # the ribbon's front: the band across the glass' foot, the lower loop, the S-curve and its tail
        # the glass' foot: a lens-shaped plate with its boss
        {'t': 'dome', 'c': (383, 540), 'rx': 104, 'ry': 21, 'h': 6, 'z': 16, 'pw': 0.6},
        {'t': 'dome', 'c': (385, 544), 'rx': 11, 'h': 5, 'z': 22},
        # the ribbon's front: the lower loop, the band under the foot, the S-curve and its tail
        {'t': 'shape', 'pts': [(115, 520), (118, 556), (140, 584), (180, 598), (225, 600), (240, 584), (205, 570),
                               (160, 548), (145, 525)], 'z': 14, 'dome': 4, 'round': 14, 'hem': 6},
        {'t': 'shape', 'pts': [(200, 566), (300, 567), (370, 570), (470, 557), (540, 556), (566, 566), (548, 582),
                               (470, 590), (400, 612), (330, 622), (262, 616), (215, 600), (196, 584)], 'z': 17, 'dome': 4,
         'round': 14, 'hem': 6},
        {'t': 'shape', 'pts': [(228, 606), (260, 622), (300, 628), (350, 605), (415, 580), (470, 562), (530, 559),
                               (555, 580), (552, 620), (535, 655), (510, 672), (490, 670), (505, 640), (507, 610),
                               (490, 595), (440, 615), (390, 645), (330, 665), (290, 660), (250, 638), (230, 620)],
         'z': 22, 'dome': 5, 'round': 14, 'hem': 6},
    ],
    'grooves': [
        # the cap's two mouldings
        {'pts': [(240, 226), (300, 204), (390, 194), (480, 204), (540, 226)], 'smooth': True, 'w': 1.6},
        {'pts': [(240, 242), (300, 228), (390, 220), (480, 228), (540, 242)], 'smooth': True, 'w': 1.6},
        # the ribbon's folds
        {'pts': [(204, 420), (195, 455), (210, 490), (240, 520)], 'smooth': True, 'w': 1.8, 'd': 5},
        {'t': 'ellipse', 'c': (383, 540), 'a': 92, 'b': 15, 'w': 1.4},
        {'t': 'circle', 'c': (385, 544), 'r': 16, 'w': 1.3},
        {'pts': [(642, 412), (606, 440), (592, 474), (602, 504)], 'smooth': True, 'w': 1.8, 'd': 5},
        # the pillars' flutes
        *[{'pts': [(x + dx, 300), (x + dx * 0.8, 368)], 'w': 1.2, 'd': 3.5} for x in (263, 503) for dx in (-4, 4)],
        *[{'pts': [(x + dx * 0.9, 420), (x + dx, 496)], 'w': 1.2, 'd': 3.5} for x in (263, 503) for dx in (-4, 4)],
    ],
}


def rrect(x0, y0, x1, y1, z, rad=None, dome=3, round_=8):
    """A plate with fully rounded ends (a stadium), corners exact (no spline overshoot)."""
    r = (y1 - y0) / 2 if rad is None else rad; cy = (y0 + y1) / 2; pts = []
    for i in range(13): a = math.radians(-90 + 180 * i / 12); pts.append((x1 - r + r * math.cos(a), cy + r * math.sin(a)))
    for i in range(13): a = math.radians(90 + 180 * i / 12); pts.append((x0 + r + r * math.cos(a), cy + r * math.sin(a)))
    return {'t': 'shape', 'pts': pts, 'z': z, 'dome': dome, 'round': round_, 'smooth': False}


def curl(c, r, z=16.0, h=6.0, turns=1.6, a0=0.0, dirn=1):
    """A volute: a domed disc with an even spiral groove (part, groove)."""
    return ({'t': 'dome', 'c': c, 'rx': r, 'h': h, 'z': z, 'pw': 0.7},
            {'t': 'spiral', 'c': c, 'r0': r * 0.78, 'r1': r * 0.15, 'turns': turns, 'a0': a0, 'dir': dirn, 'w': 1.3})


def sym(parts, cx):
    """Each part and its mirror image about x = cx."""
    return [q for p in parts for q in (p, mirror(p, cx))]


# --- MVP Product (coin-a2.png, 1104 px): an hourglass between two balusters, an ornate cap and base, a star, rays ----
A2X = 562
A2_GLASS = [(378, 118), (400, 118), (430, 116), (452, 110), (472, 98), (490, 85), (510, 66), (530, 45), (550, 27),
            (567, 17), (580, 10), (590, 8), (600, 10), (613, 17), (630, 27), (650, 45), (670, 66), (690, 85),
            (708, 98), (728, 110), (750, 116), (780, 118), (800, 116)]
A2_PILLAR = [(380, 12), (388, 16), (398, 16), (406, 13), (412, 16), (420, 22), (428, 22), (434, 12), (460, 11),
             (490, 18), (515, 27), (540, 26), (558, 16), (566, 13), (574, 20), (586, 22), (594, 22), (604, 20),
             (612, 13), (620, 16), (640, 26), (665, 28), (690, 18), (720, 11), (745, 12), (752, 22), (760, 22),
             (766, 13), (772, 16), (782, 16), (790, 12), (798, 16)]
A2_CURLS = [curl((358, 336), 15, z=18), curl((516, 324), 16, z=17, dirn=-1), curl((468, 328), 11, z=16),
            curl((364, 896), 17, z=16), curl((482, 848), 15, z=16, dirn=-1), curl((528, 846), 13, z=16),
            curl((430, 848), 12, z=16)]
A2_RAYS = [(240, 338), (255, 369), (270, 402), (285, 369), (300, 338)]
FACES['coina2'] = {
    'parts': [
        {'t': 'star', 'c': (565, 165), 'h': 28,
         'rays': [(0, 93, 9), (180, 87, 9), (270, 108, 9), (90, 104, 9), (315, 78, 6), (45, 78, 6), (225, 74, 6), (135, 74, 6)]},
        {'t': 'star', 'c': (A2X, 585), 'kind': 'diamond', 'mid': 0.45, 'h': 12, 'z': 2,
         'rays': [(a, L, 7.0, 220) for a, L in A2_RAYS] + [(360 - a, L, 7.0, 220) for a, L in A2_RAYS]},
        # the glass, its rims, the sand above, its stream and its mound
        {'t': 'lathe', 'x': A2X, 'z': 6, 'hcap': 12, 'rc': 40, 'w0': 20, 'prof': A2_GLASS, 'soft': 3.0},
        {'t': 'tube', 'pts': [(A2X - w, y, 4.5) for y, w in A2_GLASS[1:-1]], 'rel': True, 'k': 1.0, 'hmax': 5, 'gap': 0},
        {'t': 'tube', 'pts': [(A2X + w, y, 4.5) for y, w in A2_GLASS[1:-1]], 'rel': True, 'k': 1.0, 'hmax': 5, 'gap': 0},
        {'t': 'shape', 'pts': [(470, 470), (520, 462), (562, 458), (604, 462), (655, 470), (630, 505), (600, 540),
                               (575, 570), (562, 578), (549, 570), (524, 540), (494, 505)], 'z': 16, 'dome': 4, 'round': 14},
        {'t': 'tube', 'pts': [(A2X, 576, 2.8), (A2X, 702, 2.8)], 'z': 14, 'k': 1.0, 'smooth': False},
        {'t': 'shape', 'pts': [(A2X, 698), (590, 712), (625, 738), (660, 772), (672, 796), (A2X, 800), (452, 796),
                               (464, 772), (499, 738), (534, 712)], 'z': 15, 'dome': 7, 'round': 26},
        # the balusters
        {'t': 'lathe', 'x': 410, 'z': 8, 'hcap': 16, 'rc': 14, 'w0': 12, 'prof': A2_PILLAR},
        {'t': 'lathe', 'x': 2 * A2X - 410, 'z': 8, 'hcap': 16, 'rc': 14, 'w0': 12, 'prof': A2_PILLAR},
        # the cap: the arched top plate, its fleur and volutes, the lower plate
        {'t': 'shape', 'pts': [(345, 322), (380, 302), (440, 287), (500, 279), (562, 276), (624, 279), (684, 287),
                               (744, 302), (779, 322), (782, 345), (770, 350), (744, 328), (684, 312), (624, 302),
                               (562, 306), (500, 309), (440, 318), (380, 334), (354, 352), (342, 345)],
         'z': 18, 'dome': 5, 'round': 12},
        {'t': 'shape', 'pts': [(392, 316), (732, 316), (744, 350), (380, 350)], 'z': 11, 'smooth': False, 'bw': 2},
        {'t': 'shape', 'pts': [(562, 300), (576, 314), (574, 330), (562, 344), (550, 330), (548, 314)], 'z': 20, 'dome': 5, 'round': 7},
                {'t': 'shape', 'pts': [(380, 368), (470, 350), (562, 344), (654, 350), (744, 368), (744, 384), (654, 364),
                               (562, 360), (470, 364), (380, 384)], 'z': 18, 'dome': 3, 'round': 7},
        # the base: the upper plate, the ornament band, the lower plate with its scrolled ends, the pendant fleur
        rrect(369, 805, 755, 826, 18),
        {'t': 'shape', 'pts': [(400, 828), (724, 828), (720, 866), (404, 866)], 'z': 11, 'smooth': False, 'bw': 2},
        rrect(345, 866, 779, 888, 18),
        {'t': 'shape', 'pts': [(562, 826), (576, 840), (570, 858), (562, 866), (554, 858), (548, 840)], 'z': 18, 'dome': 4, 'round': 6},
        {'t': 'shape', 'pts': [(562, 870), (585, 890), (590, 915), (576, 940), (568, 962), (562, 975), (556, 962),
                               (548, 940), (534, 915), (539, 890)], 'z': 16, 'dome': 6, 'round': 12},
        *sym([{'t': 'tube', 'pts': [(540, 896, 4.5), (518, 904, 4), (506, 922, 3.5), (514, 936, 3)], 'z': 14, 'k': 1.0}], A2X),
        *sym([c_[0] for c_ in A2_CURLS], A2X),
    ],
    'grooves': [
        *sym([c_[1] for c_ in A2_CURLS], A2X),
        # the plates' mouldings, the baluster rings' lines
        {'pts': [(352, 316), (440, 294), (562, 285), (684, 294), (772, 316)], 'smooth': True, 'w': 1.5},
        {'pts': [(392, 815), (732, 815)], 'w': 1.4},
        {'pts': [(366, 877), (758, 877)], 'w': 1.4},
        {'pts': [(562, 880), (562, 960)], 'w': 1.3},
    ],
}


def cloud(circles, curls, z=6.0, dome=10.0):
    """A cloud: a union of discs, domed, with clean domed swirls on it (parts, grooves)."""
    parts = [{'t': 'blob', 'circles': circles, 'z': z, 'dome': dome, 'round': 16}]
    grooves = []
    for c, r, d in curls:
        p, g = curl(c, r, z=z + dome * 0.6, h=7, turns=1.7, dirn=d)
        parts.append(p); grooves.append(g)
    return parts, grooves


def lyre_arm(cx):
    """The lyre's left arm (mirrored for the right): a volute head and an S-curved, tapering arm."""
    return [{'t': 'tube', 'pts': [(380, 342, 13), (398, 380, 16), (392, 430, 18), (375, 480, 21), (352, 530, 24),
                                  (328, 585, 26), (313, 640, 27), (314, 695, 26), (332, 745, 23), (366, 783, 19),
                                  (410, 798, 15), (448, 790, 12), (470, 766, 10)], 'z': 10, 'k': 0.8, 'hmax': 14, 'gap': 1.5},
            {'t': 'dome', 'c': (336, 362), 'rx': 47, 'h': 14, 'z': 10, 'pw': 0.6}]


# --- Pitch Deck (coin-e2.png, 1036 px): a lyre under a rising sun, clouds either side --------------------------------
E2X = 528
E2_SUN = [(a, 240, 6.0, 96) for a in (-67, -50, -31, -16, 0, 15, 31, 49, 67)] + \
         [(a, 185, 4.0, 96) for a in (-58, -40, -23, -8, 8, 23, 40, 58)] + [(-90, 300, 3.0, 100), (90, 300, 3.0, 100)]
E2_CL_L = cloud([(230, 520, 42), (200, 556, 40), (165, 540, 38), (130, 566, 34), (150, 610, 40), (195, 602, 46),
                 (240, 600, 34), (185, 650, 36), (140, 648, 28), (262, 560, 30)],
                [((230, 520), 30, -1), ((195, 602), 34, 1), ((140, 574), 24, -1), ((184, 650), 22, 1)])
E2_CL_R = cloud([(860, 598, 40), (895, 620, 36), (830, 630, 40), (870, 665, 44), (915, 665, 32), (825, 690, 40),
                 (790, 660, 28), (860, 715, 30)],
                [((860, 598), 28, 1), ((868, 668), 32, -1), ((825, 696), 26, 1), ((914, 656), 20, -1)])
FACES['coine2'] = {
    'parts': [
        {'t': 'star', 'c': (532, 322), 'kind': 'diamond', 'mid': 0.3, 'h': 12, 'z': 2, 'rays': E2_SUN},
        {'t': 'shape', 'pts': [(532 + 92 * math.cos(math.radians(a)), 322 - 84 * math.sin(math.radians(a))) for a in range(0, 181, 10)],
         'z': 8, 'dome': 9, 'round': 40},
        *E2_CL_L[0], *E2_CL_R[0],
        # the strings, the arms, the yoke and its pegs, the bridge, the base and its fleur
        *[{'t': 'tube', 'pts': [(x, 396, 3.5), (x, 700, 3.5)], 'z': 7, 'k': 1.0, 'smooth': False} for x in (460, 495, 528, 561, 596)],
        *sym(lyre_arm(E2X), E2X),
        rrect(401, 318, 659, 338, 14),
        *[{'t': 'tube', 'pts': [(x, 360, 3.5), (x, 386, 3.5)], 'z': 10, 'k': 1.0, 'smooth': False} for x in (460, 495, 528, 561, 596)],
        *[{'t': 'dome', 'c': (x, 356), 'rx': 9, 'h': 8, 'z': 12} for x in (460, 495, 528, 561, 596)],
        {'t': 'tube', 'pts': [(410, 392, 9), (646, 392, 9)], 'z': 12, 'k': 1.0, 'smooth': False},
        {'t': 'tube', 'pts': [(452, 697, 8), (604, 697, 8)], 'z': 12, 'k': 1.0, 'smooth': False},
        {'t': 'shape', 'pts': [(424, 812), (632, 812), (640, 848), (416, 848)], 'z': 12, 'dome': 3, 'round': 8, 'smooth': False},
        rrect(372, 850, 684, 872, 16),
        {'t': 'shape', 'pts': [(E2X, 708), (544, 730), (548, 760), (540, 795), (E2X, 836), (516, 795), (508, 760), (512, 730)],
         'z': 18, 'dome': 6, 'round': 12},
        *sym([{'t': 'shape', 'pts': [(512, 760), (488, 740), (466, 742), (458, 758), (474, 766), (494, 772), (510, 790)],
               'z': 16, 'dome': 4, 'round': 7},
              {'t': 'shape', 'pts': [(514, 715), (494, 708), (476, 714), (486, 724), (508, 732)], 'z': 16, 'dome': 3, 'round': 5}], E2X),
    ],
    'grooves': [
        *E2_CL_L[1], *E2_CL_R[1],
        *sym([{'t': 'spiral', 'c': (336, 362), 'r0': 36, 'r1': 5, 'turns': 2.0, 'a0': -1.6, 'w': 1.6},
              {'pts': [(392, 420), (370, 485), (335, 565), (320, 640), (326, 715), (352, 762), (400, 784)], 'smooth': True, 'w': 1.4}], E2X),
        {'pts': [(E2X, 722), (E2X, 820)], 'w': 1.3},
        {'pts': [(424, 830), (632, 830)], 'w': 1.4},
    ],
}


def wisp(pts, z=6.0):
    """A cloud's trailing wisp: a slim tube tapering to a point (x, y, r) ref px."""
    return {'t': 'tube', 'pts': pts, 'z': z, 'k': 1.0, 'hmax': 8, 'gap': 1.2}


# --- Framer (coin-a3.png, 1108 px): a lyre with scrolled arms and an acanthus foot, a star with long rays, two clouds -
A3X = 568
A3_SUN = [(251, 206, 3.5, 52), (290, 160, 3.2, 56), (231, 173, 3.5, 52), (200, 174, 3.5, 52),
          (68, 140, 3.2, 56), (108, 210, 3.5, 52), (130, 169, 3.5, 52), (163, 170, 3.5, 52)]
A3_CL_L = cloud([(270, 513, 36), (197, 578, 40), (250, 584, 20), (148, 586, 23), (222, 534, 19), (312, 530, 17),
                 (232, 610, 18)], [((270, 513), 24, 1), ((197, 578), 27, -1), ((250, 582), 11, 1)], z=5, dome=9)
A3_CL_R = cloud([(865, 500, 34), (925, 545, 38), (882, 550, 19), (985, 550, 21), (838, 522, 18), (802, 530, 15),
                 (905, 577, 17)], [((865, 500), 23, -1), ((925, 545), 26, 1), ((880, 548), 11, -1)], z=5, dome=9)
FACES['coina3'] = {
    'parts': [
        {'t': 'star', 'c': (570, 172), 'kind': 'diamond', 'mid': 0.25, 'h': 10, 'z': 2, 'rays': A3_SUN},
        {'t': 'star', 'c': (570, 172), 'h': 28,
         'rays': [(0, 102, 9), (180, 108, 9), (270, 110, 9), (90, 107, 9), (315, 78, 6), (45, 77, 6), (225, 75, 6), (135, 75, 6)]},
        *A3_CL_L[0], *A3_CL_R[0],
        wisp([(76, 603, 1.5), (120, 602, 5), (165, 600, 8)]), wisp([(240, 600, 6), (280, 598, 4), (318, 597, 1.5)]),
        wisp([(300, 534, 6), (335, 540, 4), (362, 543, 1.5)]),
        wisp([(788, 534, 1.5), (815, 534, 4), (842, 530, 6)]), wisp([(975, 560, 7), (1012, 556, 4), (1045, 553, 1.5)]),
        # the strings, the arms with their volute heads and inner curls, the yoke, the pegs, the string bar
        *[{'t': 'tube', 'pts': [(x, 410, 3.6), (x, 772, 3.6)], 'z': 7, 'k': 1.0, 'smooth': False} for x in (505, 537, A3X, 599, 631)],
        *sym([{'t': 'tube', 'pts': [(430, 352, 16), (450, 392, 22), (452, 430, 26), (440, 480, 31), (416, 534, 34),
                                    (386, 584, 35), (362, 634, 35), (348, 690, 34), (348, 748, 32), (364, 798, 28),
                                    (394, 834, 24), (432, 856, 19), (472, 864, 14)], 'z': 10, 'k': 0.6, 'hmax': 14, 'gap': 1.5},
              {'t': 'dome', 'c': (385, 366), 'rx': 56, 'h': 14, 'z': 10, 'pw': 0.6},
              {'t': 'tube', 'pts': [(356, 676, 12), (384, 698, 12), (412, 718, 11), (440, 738, 10)], 'z': 10, 'k': 0.8, 'gap': 0, 'mode': 'max'},
              {'t': 'dome', 'c': (452, 742), 'rx': 31, 'h': 12, 'z': 12, 'pw': 0.6},
              ], A3X),
        rrect(476, 400, 660, 418, 14),
        *[{'t': 'tube', 'pts': [(x, 372, 3.6), (x, 400, 3.6)], 'z': 11, 'k': 1.0, 'smooth': False} for x in (505, 537, A3X, 599, 631)],
        *[{'t': 'dome', 'c': (x, 370 if x != A3X else 362), 'rx': 9, 'h': 8, 'z': 13} for x in (505, 537, A3X, 599, 631)],
        rrect(476, 763, 660, 783, 14),
        # the acanthus foot: the central leaf, the side leaves with their curls, the two plates
        {'t': 'shape', 'pts': [(A3X, 786), (586, 806), (590, 840), (580, 872), (A3X, 900), (556, 872), (546, 840), (550, 806)],
         'z': 18, 'dome': 6, 'round': 14},
        *sym([{'t': 'shape', 'pts': [(552, 810), (520, 800), (480, 808), (452, 832), (450, 858), (470, 856), (490, 836),
                                     (520, 826), (546, 838)], 'z': 16, 'dome': 4, 'round': 8},
              {'t': 'dome', 'c': (520, 882), 'rx': 22, 'h': 9, 'z': 14, 'pw': 0.6},
              {'t': 'dome', 'c': (478, 846), 'rx': 16, 'h': 7, 'z': 15, 'pw': 0.6}], A3X),
        {'t': 'shape', 'pts': [(522, 896), (614, 896), (604, 918), (532, 918)], 'z': 12, 'smooth': False, 'bw': 2},
        rrect(432, 918, 704, 936, 14),
        rrect(413, 940, 723, 966, 16),
    ],
    'grooves': [
        *A3_CL_L[1], *A3_CL_R[1],
        *sym([{'t': 'spiral', 'c': (385, 366), 'r0': 44, 'r1': 6, 'turns': 2.0, 'a0': -1.6, 'w': 1.6},
              {'t': 'spiral', 'c': (452, 742), 'r0': 24, 'r1': 4, 'turns': 1.6, 'a0': 0.0, 'dir': -1, 'w': 1.4},
              {'t': 'spiral', 'c': (520, 882), 'r0': 16, 'r1': 3, 'turns': 1.5, 'a0': 0.0, 'w': 1.3},
              {'pts': [(446, 436), (428, 490), (398, 550), (370, 608), (354, 680), (356, 756), (380, 808), (420, 840)],
               'smooth': True, 'w': 1.4}], A3X),
        {'pts': [(A3X, 800), (A3X, 886)], 'w': 1.3},
    ],
}


# --- Brand Identity (coin-c3.png, 674 px): a quill in a fluted ink pot over a drawing's construction lines (a grid,
# two circles, diagonals), a star --------------------------------------------------------------------------------------
C3X = 271
C3_POT = [(432, 58), (440, 62), (448, 56), (455, 48), (462, 50), (470, 66), (480, 82), (492, 92), (505, 95), (520, 92),
          (535, 84), (545, 72), (552, 66), (558, 84), (566, 96), (575, 96)]
C3_FP, C3_FG = feather(
    vane=[(545, 160), (500, 168), (450, 180), (380, 205), (330, 240), (300, 280), (280, 316), (266, 350), (258, 378),
          (260, 400), (274, 410), (305, 406), (340, 400), (380, 381), (420, 351), (460, 316), (500, 262), (520, 232),
          (538, 190)],
    rachis=[(545, 163), (470, 205), (395, 250), (350, 300), (320, 350), (292, 400), (282, 418)],
    nib=[(266, 424), (276, 424), (273, 438), (267, 438)], z=22, r=3.2, ln=60, step=9, w=1.1, d=3.5, upto=0.97)
C3_FG = [dict(C3_FG[0], sides=(1,), ang=148, len=38, curve=0.10),
         dict(C3_FG[0], sides=(-1,), ang=146, len=75, curve=-0.06, step=10)]
C3_BG = dict(bg=True, w=2.1, d=6.5)
FACES['coinc3'] = {
    'parts': [
        star8((345, 107), 68, 72, 70, 74, 44, w=6.5, wd=4.5, h=24),
        *[{'t': 'dome', 'c': c, 'rx': r, 'h': 5, 'z': 2} for c, r in (((247, 357), 7), ((493, 357), 8), ((493, 505), 8))],
        # the ink pot: the turned body, its mouth; the quill into it; the lip's front over the shaft
        {'t': 'lathe', 'x': C3X, 'z': 10, 'hcap': 16, 'rc': 40, 'w0': 22, 'prof': C3_POT, 'soft': 1.5},
        {'t': 'dome', 'c': (C3X, 437), 'rx': 50, 'ry': 8, 'h': 0, 'mode': 'sub', 'depth': 8},
        *C3_FP,
        {'t': 'tube', 'pts': [(300, 360, 3.6), (290, 400, 4.2), (280, 425, 4.4), (272, 440, 4.4)], 'z': 22, 'k': 0.8, 'gap': 1.2},
        {'t': 'tube', 'pts': ellipse_pts((C3X, 437), 58, 10, 0, 180, n=30, r=6.0), 'z': 22, 'k': 1.0, 'hmax': 7},
    ],
    'grooves': [
        *C3_FG,
        *[{'pts': s_, 'w': 1.5, 'd': 5.0, 'smooth': True} for s_ in [[(395, 252), (440, 268), (485, 282)],
                                                                    [(352, 298), (395, 318), (440, 330)],
                                                                    [(322, 346), (360, 362), (398, 372)]]],
        # the pot's bands and flutes
        {'pts': [(C3X - 88, 492), (C3X + 88, 492)], 'w': 1.4},
        {'pts': [(C3X - 70, 549), (C3X + 70, 549)], 'w': 1.4},
        *[{'pts': [(C3X + dx, 500), (C3X + dx * 0.9, 542)], 'w': 2.6, 'd': 4.5, 'flat': True} for dx in range(-78, 79, 13)],
        # the construction lines: on the field only, a little stronger than a motif's line
        {'pts': [(102, 210), (345, 210)], **C3_BG}, {'pts': [(345, 180), (345, 214)], **C3_BG},
        {'pts': [(247, 178), (247, 410)], **C3_BG},
        {'pts': [(75, 357), (545, 357)], **C3_BG},
        {'pts': [(102, 504), (530, 504)], **C3_BG},
        {'pts': [(493, 325), (493, 528)], **C3_BG},
        {'pts': [(105, 212), (245, 355)], **C3_BG},
        {'t': 'arc', 'c': (247, 357), 'r': 140, 'a0': 95, 'a1': 300, **C3_BG},
        {'t': 'circle', 'c': (231, 342), 'r': 40, **C3_BG},
        {'t': 'arc', 'c': (493, 357), 'r': 75, 'a0': 90, 'a1': 180, **C3_BG},
        {'pts': [(108, 210), (108, 504)], **C3_BG},
    ],
}


# --- Product Design (coin-m.png): the sculpted figure kept as it was baked, made calm (coin_solid.gentle) -------------
FACES['coinm'] = {'gentle': True, 'grooves': [
    # the drawing on the board: the frame, the chair's shell and legs, a few construction lines
    {'pts': [(645, 478), (837, 472), (790, 590), (743, 717), (583, 700), (645, 478)], 'w': 1.2, 'd': 3.0},
    {'pts': [(613, 627), (627, 620), (670, 622), (700, 597), (707, 563), (727, 550), (767, 548), (770, 557), (757, 573),
             (750, 607), (733, 633), (693, 643), (643, 643), (615, 640)], 'closed': True, 'smooth': True, 'w': 1.6, 'd': 4.5},
    {'pts': [(630, 643), (603, 700)], 'w': 1.5, 'd': 4.0}, {'pts': [(678, 647), (670, 713)], 'w': 1.5, 'd': 4.0},
    {'pts': [(720, 643), (730, 697)], 'w': 1.5, 'd': 4.0},
    {'pts': [(643, 520), (793, 530)], 'w': 1.1, 'd': 2.6}, {'pts': [(717, 487), (710, 550)], 'w': 1.1, 'd': 2.6},
    {'pts': [(633, 523), (693, 503), (750, 520)], 'smooth': True, 'w': 1.1, 'd': 2.6},
    {'pts': [(637, 497), (610, 600)], 'w': 1.1, 'd': 2.6}]}
