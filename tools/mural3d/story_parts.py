# The story wall's parts ("The gods' gifts to Athens"), sculpted as round high relief with sprite_field.py. Units are
# map texels of the story tile (story_compose.py: 10240 texels round the column, ~1550 to a screen's width), so a
# part's numbers are its size on the wall: a peony ~260 across, a bust ~330 high, the hoplite ~420.
# Each builder draws into a Field in the part's own frame (x right, y down, origin at its anchor); story_compose.py
# rotates, scales and mirrors the sprites. The Blender-meshed parts (peony, acanthus frond, Ionic capital, bud) are
# in story_meshes.py.
#
# The busts' faces are slots: a smooth placeholder head (HEAD_SLOTS gives each slot's box in the part's frame) that
# the depth faces of fahmi's carvings (make_face_depth.py) replace once his reference images are on this machine.
import math
import numpy as np
from sprite_field import Field, smoothstep, rot, catmull, meander_mask, soft, F32

HEAD_SLOTS = {}

def wrap(a): return (a + math.pi) % (2 * math.pi) - math.pi

# ------------------------------------------------------------------------------------------------ small pieces
def olive_spray(f, x, y, ang, L, z0, seed=0, fruit=True, leafL=58):
    """An olive twig: a thin stem, narrow silver leaves in alternate pairs, a few olives hanging."""
    r = np.random.default_rng(seed)
    n = 8; pts = [(x, y)]; a = ang
    for i in range(n):
        a += r.normal(0, 0.12); pts.append((pts[-1][0] + math.cos(a) * L / n, pts[-1][1] + math.sin(a) * L / n))
    P = catmull(pts, 4)
    f.tube(P, np.linspace(4.0, 1.6, len(P)), np.linspace(z0, z0 + 4, len(P)))
    side = 1
    for k in range(3, len(P) - 1, 4):
        d = P[min(k + 1, len(P) - 1)] - P[k - 1]; da = math.atan2(d[1], d[0])
        q = k / len(P)
        f.leaf(P[k][0], P[k][1], da + side * r.uniform(0.45, 0.75), leafL * (1.05 - 0.35 * q) * r.uniform(0.85, 1.1), 13 * r.uniform(0.9, 1.1),
               z0 + r.uniform(1, 7), tilt=0.06, cup=0.5, rib=0.45, curl=r.uniform(0, 0.4))
        if fruit and r.uniform() < 0.35:
            ox, oy = P[k][0] - side * 10 * math.sin(da), P[k][1] + side * 10 * math.cos(da)
            f.tube([(P[k][0], P[k][1]), (ox, oy + 8)], 1.4, z0 + 3)
            f.egg(ox, oy + 16, 8, 10, 10, z0 + 2, ang=r.uniform(-0.4, 0.4))
        side = -side
    f.leaf(P[-1][0], P[-1][1], math.atan2(*(P[-1] - P[-2])[::-1]), leafL * 0.7, 11, z0 + 4, tilt=0.05, cup=0.5, rib=0.45)

def laurel_spray(f, x, y, ang, L, z0, seed=0, berries=True, leafL=74, bend=0.1):
    """A laurel branch: broader leaves (pointed, wavy-edged, veined) in pairs, berries at the nodes."""
    r = np.random.default_rng(seed)
    n = 8; pts = [(x, y)]; a = ang
    for i in range(n):
        a += bend + r.normal(0, 0.08); pts.append((pts[-1][0] + math.cos(a) * L / n, pts[-1][1] + math.sin(a) * L / n))
    P = catmull(pts, 4)
    f.tube(P, np.linspace(5.5, 2.0, len(P)), np.linspace(z0, z0 + 5, len(P)))
    for k in range(3, len(P) - 2, 3):
        d = P[k + 1] - P[k - 1]; da = math.atan2(d[1], d[0]); q = k / len(P)
        for side in (-1, 1):
            f.leaf(P[k][0], P[k][1], da + side * r.uniform(0.5, 0.8), leafL * (1.0 - 0.3 * q) * r.uniform(0.88, 1.08), 24 * r.uniform(0.9, 1.1),
                   z0 + r.uniform(2, 9), tilt=0.07, cup=0.35, rib=0.5, veins=6, wave=0.08, curl=r.uniform(0, 0.35))
        if berries and k % 6 == 0:
            for j in range(3):
                f.egg(P[k][0] + r.normal(0, 9), P[k][1] + r.normal(0, 9) + 8, 6.5, 6.5, 8, z0 + 8)
    d = P[-1] - P[-3]
    f.leaf(P[-1][0], P[-1][1], math.atan2(d[1], d[0]), leafL * 0.75, 20, z0 + 5, tilt=0.06, cup=0.35, rib=0.5, veins=5)

def owl_on(f, cx, cy, s, z0):
    """Athena's owl, front view, (cx, cy) its breast, s its scale (1: ~180 tall)."""
    S = lambda v: v * s
    # wings first (behind), then the body, the head, its discs, eyes and tufts
    for sg in (-1, 1):
        f.egg(cx + sg * S(40), cy + S(8), S(30), S(72), S(46), z0 + S(2), ang=-sg * 0.16, p=0.55)
        f.scallops((cx + sg * S(40) - S(34), cy - S(64), cx + sg * S(40) + S(34), cy + S(80)),
                   lambda X, Y, sg=sg: np.hypot((X - cx - sg * S(40)) / S(30), (Y - cy - S(8)) / S(72)) < 0.97, S(15), sg * 0.3, S(4))
        for k in range(4):                                                   # the primaries, down past the body
            f.leaf(cx + sg * S(34 + 4 * k), cy + S(46), math.pi / 2 + sg * (0.12 + 0.05 * k), S(52 - 4 * k), S(16), z0 + S(30 + 2 * k), tilt=-0.15, round_tip=0.85, rib=0.25)
    f.egg(cx, cy, S(50), S(66), S(52), z0 + S(4), p=0.6, taper=0.15)
    f.scallops((cx - S(48), cy - S(40), cx + S(48), cy + S(64)), lambda X, Y: np.hypot((X - cx) / S(40), (Y - cy - S(10)) / S(56)) < 1, S(11), 0.0, S(3.2))
    for k in range(5):                                                       # the tail below
        f.leaf(cx + S(-14 + 7 * k), cy + S(56), math.pi / 2 + (k - 2) * 0.1, S(40), S(14), z0 + S(16), tilt=-0.2, round_tip=0.9, rib=0.2)
    hy = cy - S(70)
    f.egg(cx, hy, S(54), S(44), S(54), z0 + S(8), p=0.55)
    for sg in (-1, 1):
        ex = cx + sg * S(22)
        f.egg(ex, hy + S(2), S(22), S(21), -S(9), mode='add', p=1.0)               # the facial disc, a shallow bowl
        f.ring(ex, hy + S(2), S(22), S(3.2), z0 + S(56))
        f.egg(ex, hy + S(1), S(9), S(9), S(10), mode='add', p=0.5)                  # the eye ball
        f.egg(ex, hy + S(1), S(3.6), S(3.6), -S(4), mode='add', p=1.0)              # its pupil
        f.leaf(cx + sg * S(30), hy - S(30), -math.pi / 2 + sg * 0.55, S(30), S(16), z0 + S(44), tilt=0.25, rib=0.3)   # ear tuft
    f.leaf(cx, hy + S(10), math.pi / 2, S(18), S(11), z0 + S(52), tilt=-0.4, rib=0.0)       # the beak, hooked down
    for sg in (-1, 1):                                                       # talons over the branch
        for k in range(3):
            f.tube([(cx + sg * S(14) + S(5 * (k - 1)), cy + S(58)), (cx + sg * S(16) + S(7 * (k - 1)), cy + S(76))], [S(5), S(3)], z0 + S(26))

def coin_on(f, cx, cy, R, tilt, tdir, motif, z0, seed=0):
    """A drachma: a thick disc tilted by `tilt` (radians) facing tdir, a raised rim, an owl, a lyre or a rosette."""
    ry = R * max(math.cos(tilt), 0.25)
    slope = math.tan(tilt) * 0.6
    def f_(X, Y):
        u, v = rot(X - cx, Y - cy, tdir); vv = v / ry * R
        d = np.hypot(u, vv) / R
        ins = d < 1
        z = z0 + 6 + slope * vv + 3.5 * np.exp(-((d - 0.86) / 0.07) ** 2) + 1.5 * np.sqrt(np.clip(1 - d * d, 0, 1))
        if motif == 'owl':
            m = np.hypot(u / (0.32 * R), (vv - 0.1 * R) / (0.42 * R)) < 1
            z = z + 3.2 * m + 2.2 * (np.hypot((u - 0.15 * R) / (0.1 * R), (vv + 0.28 * R) / (0.1 * R)) < 1) + 2.2 * (np.hypot((u + 0.15 * R) / (0.1 * R), (vv + 0.28 * R) / (0.1 * R)) < 1)
        elif motif == 'lyre':
            ang = np.arctan2(vv, u); rr = np.hypot(u, vv)
            m = (np.abs(rr - 0.45 * R) < 0.08 * R) & (vv > -0.1 * R) | ((np.abs(np.abs(u) - 0.45 * R) < 0.08 * R) & (vv < 0) & (vv > -0.55 * R))
            m = m | ((np.abs(u) < 0.25 * R) & (np.abs(vv + 0.55 * R) < 0.06 * R))
            z = z + 3.0 * m
        else:
            ang = np.arctan2(vv, u); rr = np.hypot(u, vv) / R
            z = z + 3.0 * np.clip(np.cos(ang * 6) * 0.5 + 0.5 - rr * 1.6, 0, 1)
        return np.where(ins, z, 0)
    f.fn((cx - R - 2, cy - R - 2, cx + R + 2, cy + R + 2), f_)

# ------------------------------------------------------------------------------------------------ 1. Apollo at dawn
def sun(R=170):
    f = Field(-R - 6, -R - 6, R + 6, R + 6, seed=1)
    def rays(X, Y):
        rr = np.hypot(X, Y); th = np.arctan2(Y, X); z = np.zeros_like(rr)
        for k in range(16):
            a = 2 * math.pi * k / 16 + 0.1
            t = np.clip((rr - 0.5 * R) / (0.5 * R), 0, 1)
            if k % 2 == 0:                                                  # a straight ray, ridged
                d = np.abs(wrap(th - a)) * rr; w = 22 * (1 - t) + 2
                zz = 16 + 12 * np.sqrt(np.clip(1 - d / w, 0, 1)) * (1 - 0.45 * t) + 4 * np.exp(-(d / 3) ** 2) * (1 - t)
            else:                                                           # a flame ray, waving
                d = np.abs(wrap(th - a - 0.09 * np.sin(rr / 13.0) * t)) * rr; w = 17 * (1 - t ** 1.3) + 2
                zz = 14 + 10 * np.sqrt(np.clip(1 - d / w, 0, 1)) * (1 - 0.3 * t)
            z = np.maximum(z, np.where((d < w) & (rr > 0.48 * R) & (rr < R * (0.92 + 0.08 * (k % 2 == 0))), zz, 0))
        return z
    f.fn((-R, -R, R, R), rays)
    # the meander band round the boss
    r0, r1 = 0.36 * R, 0.5 * R
    def band(X, Y):
        rr = np.hypot(X, Y); th = np.arctan2(Y, X)
        v = (rr - r0) / (r1 - r0); ins = (v > 0) & (v < 1)
        m = soft(meander_mask(th * (r0 + r1) / 2, np.clip(v, 0, 1), 34.0), 2)
        return np.where(ins, 22 + 6 * np.maximum(np.sin(math.pi * np.clip(v, 0, 1)), 0) ** 0.5 + 6 * m, 0)
    f.fn((-r1, -r1, r1, r1), band)
    f.ring(0, 0, r1 + 3, 4.5, 26); f.ring(0, 0, r0 - 3, 4.0, 26)
    f.egg(0, 0, r0 - 6, r0 - 6, 46, 18, p=0.55)                              # the boss
    for k in range(12):                                                     # a rosette on it
        a = 2 * math.pi * k / 12
        f.leaf(math.cos(a) * 6, math.sin(a) * 6, a, r0 * 0.62, 18, 52, tilt=-0.25, cup=0.6, rib=0.4, round_tip=0.6)
    f.egg(0, 0, 13, 13, 14, 62)
    return f

def swan():
    """A swan facing right: a full body, the near wing arched up over the back in layered feathers, an S neck."""
    f = Field(-150, -240, 150, 80, seed=2)
    f.egg(0, 0, 100, 50, 44, 0, p=0.55, ang=-0.05)
    f.egg(-95, -10, 34, 18, 30, 8, ang=-0.5)                                  # the tail, up
    for k in range(5): f.leaf(-110, -12, math.pi + 0.35 + 0.12 * (k - 2), 40, 14, 22, tilt=0.1, round_tip=0.9, rib=0.2)
    f.egg(-12, -14, 78, 38, 50, 4, ang=-0.1, p=0.6)                           # the folded wing on the body
    f.scallops((-90, -52, 66, 24), lambda X, Y: np.hypot((X + 12) / 74, (Y + 14) / 35) < 1, 14, -0.1, 4.0)
    for k in range(8):                                                      # the arched wing feathers, rising
        a = -math.pi / 2 - 0.55 - 0.13 * k
        f.leaf(-14 + 7 * k, -36, a, 92 + 12 * k, 30, 40 + k * 1.5, tilt=0.12, round_tip=0.9, curl=0.5, rib=0.3, veins=0)
    for k in range(6):
        a = -math.pi / 2 - 0.5 - 0.17 * k
        f.leaf(-4 + 6 * k, -32, a, 40 + 5 * k, 22, 52, tilt=0.1, round_tip=0.9, rib=0.25)
    neck = catmull([(72, -14), (102, -60), (88, -118), (66, -160), (84, -196), (108, -206)], 12)
    f.tube(neck, np.linspace(17, 10, len(neck)), np.linspace(40, 58, len(neck)))
    f.egg(112, -206, 22, 15, 18, 58, ang=0.15)                                # the head
    f.leaf(128, -203, 0.35, 34, 13, 62, tilt=-0.05, rib=0.1)                  # the beak, its knob
    f.egg(126, -210, 6, 6, 6, mode='add')
    f.egg(112, -212, 3.5, 3.5, 5, mode='add')
    return f

def lyre(sc=1.15):
    f = Field(-95, -20, 95, 300, seed=3)
    S = lambda p: np.asarray(p, float) * sc
    for sg in (-1, 1):
        arm = catmull(S([(sg * 40, 230), (sg * 66, 170), (sg * 50, 92), (sg * 70, 30), (sg * 48, -4), (sg * 34, -6)]), 10)
        f.tube(arm, np.linspace(13, 8, len(arm)) * sc, 30 + 6 * np.sin(np.linspace(0, math.pi, len(arm))))
        f.egg(*S((sg * 34, -6)), 9 * sc, 9 * sc, 10, 38)                        # the horn tips, knobs
    f.tube(catmull(S([(-64, 14), (0, 6), (64, 14)]), 10), 7 * sc, 42)          # the crossbar
    for k in range(7):
        xk = -30 + 10 * k
        f.tube(S([(xk, 16), (xk * 0.85, 214)]), 2.0, [38, 34], flat=0.8)
    # the sound box: a tortoise shell, domed and plated
    f.egg(*S((0, 238)), 64 * sc, 46 * sc, 26, 20, p=0.6)
    f.scallops(tuple(S((-64, 192))) + tuple(S((64, 286))), lambda X, Y: np.hypot(X / (60 * sc), (Y - 238 * sc) / (43 * sc)) < 1, 26 * sc, 0.0, 3.0)
    f.tube(S([(-36, 212), (36, 212)]), 4, 44)                                  # the bridge
    return f

def bust(kind):
    """A bust (frontal), its head a slot: shoulders and chest in a draped garment with deep folds from a brooch,
    the neck, the head (placeholder), and per kind Apollo's curls and laurel wreath or Athena's crested helmet,
    locks and scaled aegis. Origin: the chest's middle; ~ 330 high."""
    f = Field(-175, -330 if kind == 'athena' else -275, 175, 140, seed=4)
    # the socle, then the chest
    f.egg(0, 118, 58, 20, 26, 0, p=0.6); f.tube([(-40, 100), (40, 100)], 8, 22)
    def chest(X, Y):
        e2 = (X / 162) ** 2 + ((Y - 6) / 92) ** 2
        cut = Y < 70 + 24 * np.cos(X / 162 * math.pi / 2)                    # the bust's curved lower edge
        z = 10 + 50 * np.clip(1 - e2, 0, 1) ** 0.5
        # the folds: radiating from the brooch on the left shoulder, catenaries across the chest
        bx, by = -78, -36
        th = np.arctan2(Y - by, X - bx); rr = np.hypot(X - bx, Y - by)
        c = np.cos(th * 11 + 0.012 * rr)
        fold = (0.5 + 0.5 * c) ** 0.6 - 0.9 * np.exp(-((c + 1) / 0.18) ** 2)
        z = z + 11 * fold * np.clip(rr / 50, 0, 1) * (X > -150)
        c2 = np.cos(np.hypot((X - 40) * 0.8, Y + 30) / 16)
        z = z + 6 * ((0.5 + 0.5 * c2) ** 0.5 - 0.6 * np.exp(-((c2 + 1) / 0.14) ** 2)) * (X > 0)
        return np.where((e2 < 1) & cut, z, 0)
    f.fn((-170, -90, 170, 100), chest)
    f.egg(0, -78, 34, 58, 60, 8, p=0.5)                                     # the neck
    hx, hy, hrx, hry = 0, -170, 60, 76
    f.egg(hx, hy, hrx, hry, 70, 16, p=0.5)                                  # the head: a slot for the depth face
    HEAD_SLOTS['bust_' + kind] = (hx - hrx, hy - hry, hx + hrx, hy + hry)
    if kind == 'apollo':
        # curls over the crown and round the head, a knot of hair at the nape, the laurel wreath
        r = np.random.default_rng(11)
        for k in range(26):
            a = math.pi + math.pi * (k + 0.5) / 26 + r.normal(0, 0.03)
            cx_, cy_ = hx + (hrx + 4) * math.cos(a), hy + (hry + 2) * math.sin(a)
            th = np.linspace(0, 2 * math.pi * 1.4, 30); rr = 13 * np.exp(-th / 9)
            f.tube(np.c_[cx_ + rr * np.cos(th + a), cy_ + rr * np.sin(th + a)], np.linspace(6, 3, 30), 70 + 6 * math.sin(a))
        for sg in (-1, 1):
            for k in range(3):                                              # locks on the shoulders
                lk = catmull([(sg * (52 + 6 * k), -140), (sg * (64 + 8 * k), -100), (sg * (58 + 9 * k), -66), (sg * (70 + 10 * k), -36)], 8)
                f.tube(lk + np.c_[np.sin(np.arange(len(lk)) * 0.9) * 3, np.zeros(len(lk))], np.linspace(8, 4, len(lk)), np.linspace(60, 52, len(lk)))
        for sg in (-1, 1):
            for k in range(9):
                a = -math.pi / 2 + sg * (0.2 + 0.24 * k)
                px, py = hx + (hrx - 2) * math.cos(a), hy + 8 + (hry - 8) * math.sin(a)
                f.leaf(px, py, a + sg * 1.9, 44, 16, 74 - 2 * k, tilt=0.05, cup=0.4, rib=0.5, veins=4)
        f.egg(-78, -36, 18, 18, 14, 50)                                       # the cloak's brooch
        f.ring(-78, -36, 18, 3, 62)
    else:
        # Athena: the Corinthian helmet pushed up over the brow, its tall crest, locks, the brooches, the aegis
        f.egg(hx, hy - 52, 72, 54, 50, 38, p=0.55)                            # the bowl
        f.tube(catmull([(-70, -190), (-30, -206), (30, -206), (70, -190)], 10), 7, 78)   # the brim
        for sg in (-1, 1):
            f.egg(sg * 60, -196, 22, 30, 30, 50, ang=sg * 0.3)                 # cheek guards, raised
            f.egg(sg * 60, -196, 8, 9, 6, mode='add')
        f.leaf(0, -206, -math.pi / 2, 40, 22, 88, tilt=0.1, rib=0.0)          # the nose guard's ridge, up
        f.tube(catmull([(0, -252), (0, -280), (24, -300), (70, -304), (110, -290)], 10), 9, 96)   # the crest holder
        r = np.random.default_rng(12)
        for k in range(34):                                                 # the horsehair, falling back to the right
            t = k / 33
            p0 = np.array([0 + 110 * t ** 1.2, -270 - 30 * math.sin(math.pi * t)])
            ctrl = [p0, p0 + (12, -18), p0 + (46 + 30 * t, -10), p0 + (70 + 40 * t, 36 + 40 * t), p0 + (84 + 30 * t, 90 + 60 * t)]
            P_ = catmull(ctrl, 6) + np.c_[np.zeros(25), 3 * np.sin(np.arange(25) * 0.7 + k)]
            f.tube(P_, np.linspace(6, 2.5, len(P_)), np.linspace(100, 70, len(P_)) - 6 * r.uniform())
        for sg in (-1, 1):
            for k in range(3):
                lk = catmull([(sg * (54 + 6 * k), -150), (sg * (66 + 8 * k), -110), (sg * (60 + 9 * k), -70), (sg * (74 + 10 * k), -40)], 8)
                f.tube(lk + np.c_[np.sin(np.arange(len(lk)) * 0.9) * 3, np.zeros(len(lk))], np.linspace(8, 4, len(lk)), np.linspace(60, 52, len(lk)))
            f.egg(sg * 82, -32, 17, 17, 14, 52); f.ring(sg * 82, -32, 17, 3, 64)  # brooches on both shoulders
        # the aegis: a scaled cape over the chest with a snake-edged rim
        def aegis(X, Y): return (np.hypot(X / 108, (Y + 22) / 50) < 1) & (Y > -40)
        f.scallops((-110, -40, 110, 30), aegis, 13, 0.0, 3.5)
        th = np.linspace(math.pi * 0.05, math.pi * 0.95, 60)
        f.tube(np.c_[108 * np.cos(th), -22 + 50 * np.sin(th) * 0.95], 4.5, 60)
        f.egg(0, 0, 22, 22, 10, 56)                                           # the gorgoneion's boss (a plain medallion)
        f.ring(0, 0, 22, 3, 66)
    return f

# ------------------------------------------------------------------------------------------------ 2. the warrior
def hoplite():
    """A hoplite walking right: crested Corinthian helmet, the round shield with an owl, a spear, greaves, a cloak.
    Origin at the waist; ~ 440 high."""
    f = Field(-200, -270, 270, 210, seed=5)
    # the cloak behind, falling back
    def cloak(X, Y):
        u, v = rot(X + 55, Y + 40, 0.35)
        e2 = (u / 55) ** 2 + (v / 120) ** 2
        z = 6 + 16 * np.clip(1 - e2, 0, 1) ** 0.5 + 6 * np.cos(u / 8 + v / 60) * np.clip(1 - e2, 0, 1) ** 0.3
        return np.where(e2 < 1, z, 0)
    f.fn((-170, -180, 70, 110), cloak)
    # legs: the back leg, then the front leg striding; greaves on the shins
    for (hip, knee, ankle, toe, z) in (((-12, 44), (-48, 112), (-86, 182), (-58, 196), 22), ((16, 44), (58, 106), (64, 182), (100, 192), 32)):
        f.tube([hip, knee], [22, 16], z + 6); f.tube([knee, ankle], [17, 11], z + 4)
        sh = np.array([knee, ankle], float); sh = sh + 0
        f.tube(sh + [0, 4], [19, 13], z + 6); f.egg(*knee, 15, 14, 10, z + 14)       # the greave, its knee boss
        f.tube([ankle, toe], [10, 7], z + 2, flat=0.8)
    for k in range(8):                                                      # the pteruges (leather strips)
        x = -38 + 11 * k
        f.tube([(x, 22), (x + 3, 74)], 6.5, 34, flat=0.7)
    f.egg(0, -40, 50, 72, 26, 14, p=0.6)                                    # the cuirass
    # the spear arm and the spear (held low, forward)
    f.tube([(-170, 40), (250, -150)], 4.5, [50, 64])
    f.leaf(250, -150, math.atan2(-190, 420), 52, 18, 64, tilt=0.0, rib=0.5)   # its leaf blade
    f.tube([(-170, 40), (-190, 49)], [5, 2], 50)                             # the butt spike
    f.tube([(40, -96), (62, -46), (110, -72)], [17, 14, 12], [48, 56, 62]); f.egg(112, -72, 16, 15, 16, 60)
    # the round shield on the left arm, in front: a dome, a rolled rim, the owl as its device
    f.egg(-6, -30, 102, 102, 22, 34, p=0.5)
    f.ring(-6, -30, 95, 8, 50)
    owl_on(f, -6, -20, 0.42, 52)
    # the helmet: bowl, cheek guards forward, an eye slit, nose guard, flared neck guard; the crest swept back
    f.egg(24, -150, 42, 48, 40, 28, p=0.55)
    f.egg(46, -122, 22, 32, 34, 28, ang=-0.2)
    f.egg(48, -146, 12, 4.5, -16, mode='add', p=1.0)
    f.tube([(62, -158), (66, -118)], 5, 58)
    f.leaf(6, -122, 2.3, 44, 34, 30, tilt=-0.1, rib=0.0, cup=0.3)
    f.tube(catmull([(60, -186), (30, -204), (-10, -196), (-34, -172)], 10), 7, 66)
    r = np.random.default_rng(6)
    for k in range(30):
        t = k / 29
        p0 = np.array([60 - 94 * t, -186 - 18 * math.sin(math.pi * t)])
        ctrl = [p0, p0 + (-6, -34), p0 + (-50 - 30 * t, -52), p0 + (-110 - 40 * t, -20 + 30 * t), p0 + (-140 - 30 * t, 30 + 50 * t)]
        P_ = catmull(ctrl, 6) + np.c_[np.zeros(25), 3 * np.sin(np.arange(25) * 0.8 + k)]
        f.tube(P_, np.linspace(6.5, 2.2, len(P_)), np.linspace(74, 46, len(P_)) - 5 * r.uniform())
    return f

# ------------------------------------------------------------------------------------------------ 3. Athena's grove
def olive_tree(seed=7):
    """A gnarled olive: three twisted strands for a trunk with burls, roots splayed over the ground, forked limbs with
    silver-leafed sprays and olives. Origin at the trunk's foot; ~ 620 high, 600 across."""
    f = Field(-560, -1000, 560, 80, seed=seed)
    r = np.random.default_rng(seed)
    for k in range(5):                                                      # roots
        a = math.pi * (0.06 + 0.22 * k) ; L = r.uniform(110, 190)
        P_ = catmull([(0, -10), (math.cos(a) * L * 0.4, 18), (math.cos(a) * L, 40 + r.uniform(-10, 10))], 10)
        f.tube(P_, np.linspace(26, 6, len(P_)), np.linspace(30, 12, len(P_)))
    y = np.linspace(0, -330, 60)
    for k in range(3):                                                      # the trunk: three strands twisting
        x = 26 * np.sin(-y / 85 + k * 2.1) + 8 * np.sin(-y / 31 + k) - y * 0.06
        f.tube(np.c_[x, y], np.linspace(30, 19, 60), 34 + 4 * np.sin(-y / 85 + k * 2.1 + 1.57))
    for (bx, by, R) in ((-14, -120, 22), (18, -220, 18), (-8, -300, 16)):    # burls
        f.egg(bx, by, R, R * 0.8, 14, 40, p=0.6)
    def limb(x, y, ang, L, rad, z, depth):
        n = 6; P_ = [(x, y)]; a = ang
        for i in range(n):
            a += r.normal(0, 0.18); P_.append((P_[-1][0] + math.cos(a) * L / n, P_[-1][1] + math.sin(a) * L / n))
        P_ = catmull(P_, 5)
        f.tube(P_, np.linspace(rad, rad * 0.55, len(P_)), np.linspace(z, z - 4, len(P_)))
        ex, ey = P_[-1]
        if depth > 0:
            for da in (-0.5, 0.45):
                limb(ex, ey, a + da + r.normal(0, 0.1), L * r.uniform(0.6, 0.75), rad * 0.6, z - 2, depth - 1)
        for j in range(2 if depth > 0 else 3):
            olive_spray(f, ex, ey, a + r.uniform(-0.9, 0.9), r.uniform(90, 140), z + r.uniform(-2, 10), seed=int(r.integers(1e6)), fruit=True)
        if depth < 2:
            k = int(len(P_) * 0.5)
            olive_spray(f, P_[k][0], P_[k][1], a + r.choice([-1.2, 1.2]), r.uniform(70, 110), z + 4, seed=int(r.integers(1e6)))
    for (a, L) in ((-math.pi / 2 - 0.85, 210), (-math.pi / 2 - 0.1, 200), (-math.pi / 2 + 0.75, 220)):
        limb(-20, -320, a, L, 17, 40, 2)
    return f

def owl():
    f = Field(-100, -150, 100, 110, seed=8)
    owl_on(f, 0, 0, 1.0, 0)
    return f

def snake():
    """A snake by the roots: an S body with one coil, scaled (rings), its head raised, a forked tongue."""
    f = Field(-40, -150, 420, 110, seed=9)
    th = np.linspace(0, 2 * math.pi, 40)
    ctrl = [(0, 60), (60, 80), (120, 40), (150, -10), (190, -30), (240, 0), (250, 50), (210, 70), (180, 40), (210, -20), (270, -60), (330, -50), (360, -90), (380, -120)]
    P_ = catmull(ctrl, 10)
    s = np.linspace(0, 1, len(P_))
    rad = 3 + 9 * smoothstep(0, 0.35, s)
    f.tube(P_, rad, 10 + 22 * s, rings=7.0, ring_amp=0.14)
    d = P_[-1] - P_[-4]; a = math.atan2(d[1], d[0])
    hx, hy = P_[-1][0] + math.cos(a) * 10, P_[-1][1] + math.sin(a) * 10
    f.egg(hx, hy, 22, 14, 14, 34, ang=a)
    for sg in (-1, 1): f.egg(hx + math.cos(a) * 6 - sg * math.sin(a) * 8, hy + math.sin(a) * 6 + sg * math.cos(a) * 8, 3.5, 3.5, 5, mode='add')
    tx, ty = hx + math.cos(a) * 22, hy + math.sin(a) * 22
    for sg in (-1, 1):
        f.tube([(tx, ty), (tx + math.cos(a) * 14, ty + math.sin(a) * 14), (tx + math.cos(a + sg * 0.5) * 24, ty + math.sin(a + sg * 0.5) * 24)], 1.6, 40)
    return f

# ------------------------------------------------------------------------------------------------ 4. the offering
def basket():
    """A woven basket lying tipped toward the right, its mouth open: weft rows over stakes, a twisted rope rim.
    Origin at the mouth's middle; ~ 280 x 170."""
    f = Field(-160, -110, 150, 110, seed=10)
    def body(X, Y):
        u, v = rot(X + 20, Y, 0.0)
        e2 = (u / 140) ** 2 + (v / 96) ** 2
        ins = (e2 < 1) & (u < 110)
        z = 8 + 52 * np.clip(1 - e2, 0, 1) ** 0.5
        row = (v / 13.0) % 1.0; ri = np.floor(v / 13.0)
        z = z + 4.5 * np.maximum(np.sin(math.pi * row), 0) ** 0.6 + 3.0 * np.cos(u / 17.0 * math.pi + ri * math.pi)
        return np.where(ins, z, 0)
    f.fn((-162, -100, 92, 100), body)
    # the mouth: an opening (dark inside), its rope rim
    f.egg(96, 0, 22, 92, -30, mode='add', p=1.0)
    th = np.linspace(-math.pi / 2, math.pi / 2, 50)
    for k in range(2):
        f.tube(np.c_[90 + 22 * np.cos(th) + 4 * np.cos(th * 14 + k * math.pi), 94 * np.sin(th)], 7.5, 56 + 4 * np.sin(th * 14 + k * math.pi))
    return f

def coins(n=14, seed=11):
    """A spill of owl and lyre coins, from the anchor rightward and down. ~ 330 x 160."""
    f = Field(-20, -60, 360, 140, seed=seed)
    r = np.random.default_rng(seed)
    for k in range(n):
        t = k / max(n - 1, 1)
        cx, cy = 20 + 300 * t + r.normal(0, 18), 40 * t + 50 * t * t + r.normal(0, 22)
        coin_on(f, cx, cy, r.uniform(21, 27), r.uniform(0.2, 0.9), r.uniform(0, 6.28), ['owl', 'lyre', 'rose'][k % 3], 18 + 14 * (1 - t) + r.uniform(0, 8))
    return f

def amphora():
    """An amphora in half round: lip, neck rings, a meander band on the shoulder, flutes on the lower belly, two
    looped handles. Origin at its middle; ~ 320 high."""
    f = Field(-110, -170, 110, 165, seed=12)
    prof = catmull([(-160, 30), (-150, 26), (-136, 20), (-110, 20), (-88, 24), (-70, 50), (-36, 76), (14, 80), (70, 58), (104, 30), (122, 18), (134, 30), (150, 34), (158, 34)], 8)
    ys, rs = prof[:, 0], prof[:, 1]
    def body(X, Y):
        R = np.interp(Y, ys, rs); ins = (np.abs(X) < R) & (Y > -160) & (Y < 158)
        q = np.clip(1 - (X / (R + 1e-6)) ** 2, 0, 1)
        z = 10 + 0.85 * R * np.sqrt(q)
        ang = np.arcsin(np.clip(X / (R + 1e-6), -1, 1))
        flu = (Y > 30) & (Y < 112)
        z = z - 4.5 * (0.5 + 0.5 * np.cos(ang * 16)) * flu * smoothstep(30, 44, Y) * (1 - smoothstep(98, 112, Y))
        band = (Y > -62) & (Y < -36)
        m = meander_mask(ang * 64, np.clip((Y + 62) / 26, 0, 1), 26.0)
        z = z + 4.0 * soft(m, 2) * band
        for yr in (-136, -112, 112):
            z = z + 4 * np.exp(-((Y - yr) / 3) ** 2)
        return np.where(ins, z, 0)
    f.fn((-82, -162, 82, 160), body)
    for sg in (-1, 1):
        h = catmull([(sg * 18, -118), (sg * 52, -132), (sg * 76, -110), (sg * 70, -76), (sg * 52, -62)], 10)
        f.tube(h, 8, np.linspace(40, 66, len(h)) - 10 * np.sin(np.linspace(0, math.pi, len(h))) + 10)
    return f

def dove():
    """A dove in flight to the right, wings up in layered feathers, an olive twig in its beak. ~ 280 x 260."""
    f = Field(-150, -230, 200, 70, seed=13)
    for k in range(9):                                                      # the far wing, behind
        f.leaf(-14 + 5 * k, -16, -math.pi / 2 + 0.05 - 0.09 * k, 100 + 6 * k - 3 * abs(k - 4), 24, 8, tilt=0.1, round_tip=0.85, rib=0.25)
    f.egg(0, 0, 58, 26, 30, 10, ang=-0.1, p=0.55)
    f.egg(54, -14, 20, 18, 26, 14)                                           # the head
    f.leaf(70, -12, 0.25, 22, 9, 30, tilt=-0.1, rib=0.0)
    f.egg(60, -20, 3, 3, 5, mode='add')
    for k in range(7):                                                      # the tail fan
        f.leaf(-46, 4, math.pi + 0.05 + 0.1 * (k - 3), 58, 18, 22, tilt=0.05, round_tip=0.9, rib=0.25)
    for k in range(10):                                                     # the near wing's primaries, up and back
        f.leaf(-4 + 6 * k, -12, -math.pi / 2 - 0.25 - 0.1 * k, 120 + 8 * k - 5 * abs(k - 5), 24, 30 + k, tilt=0.12, round_tip=0.85, curl=0.3, rib=0.3)
    for k in range(8):                                                      # coverts over their base
        f.leaf(0 + 6 * k, -14, -math.pi / 2 - 0.3 - 0.11 * k, 56 + 3 * k, 22, 48, tilt=0.1, round_tip=0.9, rib=0.2)
    f.scallops((-30, -60, 60, 20), lambda X, Y: np.hypot((X - 10) / 40, (Y + 20) / 30) < 1, 11, 0.4, 3)
    olive_spray(f, 80, -8, 0.5, 90, 34, seed=5, fruit=False, leafL=44)
    return f

# ------------------------------------------------------------------------------------------------ 5. the garden
def broad_leaf(L=230, W=126, seed=0):
    """A big peony leaf, its edges curling up and over, deeply veined."""
    f = Field(-10, -W, L + 10, W, seed=seed)
    f.leaf(0, 0, 0.0, L, W, 6, h=34, tilt=0.06, cup=1.1, rib=0.5, veins=8, curl=0.7, wave=0.25)
    f.tube([(-30, 0), (20, 0)], 6, 14)
    return f

def dragonfly():
    """A dragonfly, head left: a ringed abdomen, a thorax, two big eyes, four veined wings. ~ 160 x 190."""
    f = Field(-50, -100, 130, 100, seed=14)
    for (a, L, W) in ((-1.3, 86, 19), (-1.85, 80, 22), (1.3, 86, 19), (1.85, 80, 22)):
        f.leaf(-6, 0, a, L, W, 10, h=4.5, tilt=0.02, cup=0.8, rib=0.2, veins=11, round_tip=0.55)
    f.tube(np.c_[np.linspace(6, 124, 30), 2 * np.sin(np.linspace(0, 3, 30))], np.linspace(6.5, 3.5, 30), 16, rings=11.0, ring_amp=0.3)
    f.egg(-6, 0, 16, 11, 14, 12)
    f.egg(-26, 0, 9, 11, 10, 12)
    for sg in (-1, 1): f.egg(-30, sg * 7, 8, 8, 12, 14)
    return f

def bee():
    f = Field(-36, -36, 46, 36, seed=15)
    for sg in (-1, 1): f.leaf(-2, sg * 4, sg * 2.1, 36, 15, 14, h=3, cup=0.6, rib=0.1, veins=5, round_tip=0.6)
    for sg in (-1, 1):
        for k in range(3): f.tube([(-6 + 8 * k, 0), (-10 + 10 * k, sg * 22)], 2, 6)
    f.egg(18, 0, 22, 13, 15, 6)
    f.fn((-4, -14, 42, 14), lambda X, Y: -3.0 * (np.sin((X - 2) / 9.0 * math.pi) > 0.3) * (np.hypot((X - 18) / 22, Y / 13) < 1), mode='add')
    f.egg(-2, 0, 12, 12, 15, 8, mod=lambda u, v, e2: 1.2 * np.sin(u * 31) * np.sin(v * 27))
    f.egg(-16, 0, 8, 9, 11, 8)
    return f

def column():
    """A broken fluted column standing on a plinth faced with a meander, a torus moulding at its foot. Origin at
    the plinth's top middle; ~ 340 high."""
    f = Field(-125, -290, 125, 70, seed=16)
    r0 = 78
    def shaft(X, Y):
        R = r0 * (1 - 0.03 * (-Y / 280))
        top = -250 + 22 * np.sin(X / 9.0) + 14 * np.sin(X / 4.1 + 1) + 24 * np.sin(X / 37.0)
        ins = (np.abs(X) < R) & (Y < 0) & (Y > top)
        q = np.clip(1 - (X / R) ** 2, 0, 1)
        ang = np.arcsin(np.clip(X / R, -1, 1))
        z = 12 + 0.9 * R * np.sqrt(q) - 7 * (0.5 + 0.5 * np.cos(ang * 22)) ** 1.5 * q ** 0.3
        z = z - 6 * np.exp(-((Y + 120 + 18 * np.sin(X / 23)) / 2.0) ** 2)      # a crack round the drum
        z = z - 14 * smoothstep(top + 22, top, Y) * (0.6 + 0.4 * np.sin(X / 3.3))   # the broken top, rough
        return np.where(ins, z, 0)
    f.fn((-r0, -290, r0, 0), shaft)
    f.tube([(-92, -6), (92, -6)], 10, 26); f.tube([(-98, 10), (98, 10)], 9, 22)  # the torus mouldings
    def plinth(X, Y):
        ins = (np.abs(X) < 118) & (Y > 18) & (Y < 66)
        m = meander_mask(X + 118, np.clip((Y - 24) / 36, 0, 1), 36.0) * (Y > 24) * (Y < 60)
        z = 22 + 5 * soft(m, 2) + 3 * np.exp(-((Y - 21) / 2.0) ** 2)
        z = z * np.clip((118 - np.abs(X)) / 4, 0, 1) ** 0.4
        return np.where(ins, z, 0)
    f.fn((-120, 16, 120, 68), plinth)
    return f

ANALYTIC = {'sun': sun, 'swan': swan, 'lyre': lyre, 'bust_apollo': lambda: bust('apollo'), 'bust_athena': lambda: bust('athena'),
            'laurel': lambda: (lambda f: (laurel_spray(f, 0, 0, -0.3, 400, 18, seed=21), f)[1])(Field(-40, -220, 440, 120, seed=21)),
            'laurel_b': lambda: (lambda f: (laurel_spray(f, 0, 0, 0.2, 300, 14, seed=22, bend=-0.08), f)[1])(Field(-40, -100, 360, 200, seed=22)),
            'olive_sprig': lambda: (lambda f: (olive_spray(f, 0, 0, -0.2, 220, 16, seed=23), f)[1])(Field(-40, -120, 270, 110, seed=23)),
            'hoplite': hoplite, 'olive_tree': olive_tree, 'owl': owl, 'snake': snake, 'basket': basket, 'coins': coins,
            'amphora': amphora, 'dove': dove, 'broad_leaf': broad_leaf, 'dragonfly': dragonfly, 'bee': bee, 'column': column}

# ------------------------------------------------------------------------------------------------ v4: more people, animals, coins
def drape_body(f, x0, x1, y0, y1, z0, h, pleat=8.0, sway=0.0):
    """A long draped garment (peplos / chiton): a rounded column of cloth, vertical pleats, flaring to the hem."""
    def g(X, Y):
        t = np.clip((Y - y0) / (y1 - y0), 0, 1)
        cx = 0.5 * (x0 + x1) + sway * t * t
        hw = 0.5 * (x1 - x0) * (0.8 + 0.35 * t)
        u = (X - cx) / hw; ins = (np.abs(u) < 1) & (Y > y0) & (Y < y1)
        z = z0 + h * np.sqrt(np.clip(1 - u * u, 0, 1))
        c = np.cos((X - cx) / pleat * math.pi + 0.6 * np.sin(Y / 40))
        z = z + 0.18 * h * ((0.5 + 0.5 * c) ** 0.6 - 0.8 * np.exp(-((c + 1) / 0.15) ** 2)) * (0.4 + 0.6 * t)
        return np.where(ins, z, 0)
    f.fn((x0 - 40, y0, x1 + 40, y1), g)

def small_head(f, cx, cy, r, z0, look=1, hair='bun'):
    """A small head turned in profile (a slot-free placeholder at this size): skull, a hint of brow and nose, hair."""
    f.egg(cx, cy, r, r * 1.15, r * 1.1, z0, p=0.55)
    f.egg(cx + look * r * 0.85, cy + r * 0.1, r * 0.22, r * 0.3, r * 0.4, z0 + r * 0.6)          # nose / brow
    if hair == 'bun':
        f.egg(cx - look * r * 0.75, cy - r * 0.35, r * 0.55, r * 0.5, r * 0.9, z0 + r * 0.4)
        f.scallops((cx - r * 1.4, cy - r * 1.3, cx + r * 1.2, cy + r * 0.2), lambda X, Y: np.hypot((X - cx) / r, (Y - cy + r * 0.3) / r) < 1.05, r * 0.32, 0.6, r * 0.12)
    else:                                                                    # curls
        for k in range(10):
            a = math.pi + math.pi * (k + 0.5) / 10
            f.egg(cx + r * 0.95 * math.cos(a), cy + r * 1.05 * math.sin(a), r * 0.28, r * 0.28, r * 0.45, z0 + r * 0.8)

def kneeling_warrior():
    """A warrior kneeling behind his round shield (a rosette boss), spear upright, crested helmet, facing left."""
    f = Field(-200, -360, 200, 160, seed=31)
    f.tube([(70, -340), (60, 130)], 4.5, [50, 40]); f.leaf(70, -340, -math.pi / 2 - 0.03, 50, 18, 52, rib=0.5)
    f.tube([(-8, 34), (-34, 112)], [21, 17], 24); f.tube([(-34, 112), (-118, 104)], [16, 10], 20); f.egg(-136, 98, 16, 9, 10, 14)   # the knee down
    f.egg(-30, 110, 15, 14, 10, 30)
    f.tube([(12, 30), (78, 20)], [22, 17], 30); f.tube([(78, 20), (84, 112)], [17, 11], 30); f.egg(104, 120, 18, 9, 10, 26)    # the leg up
    f.egg(78, 20, 15, 14, 10, 40)
    f.egg(10, -50, 44, 64, 26, 12, p=0.6)
    for k in range(7): f.tube([(-30 + 10 * k, 18), (-28 + 11 * k, 62)], 6, 32, flat=0.7)
    f.tube([(36, -100), (58, -64), (64, -20)], [16, 13, 11], [44, 50, 54]); f.egg(64, -20, 14, 13, 14, 52)
    # the shield, in front, its rim and a rosette boss
    f.egg(-40, -10, 100, 100, 22, 36, p=0.5); f.ring(-40, -10, 93, 8, 52)
    for k in range(12):
        a = 2 * math.pi * k / 12
        f.leaf(-40 + 8 * math.cos(a), -10 + 8 * math.sin(a), a, 46, 18, 56, tilt=-0.2, cup=0.6, rib=0.4, round_tip=0.6)
    f.egg(-40, -10, 14, 14, 14, 66)
    # the helmet, crest swept back over the shoulders (his face hidden: he looks over the shield)
    f.egg(6, -158, 40, 46, 40, 30, p=0.55); f.egg(-14, -132, 22, 30, 32, 30, ang=0.2)
    f.egg(-16, -152, 11, 4.5, -14, mode='add', p=1.0); f.tube([(-30, -164), (-32, -124)], 5, 58)
    f.tube(catmull([(-30, -194), (0, -212), (40, -204), (62, -180)], 10), 7, 66)
    for k in range(26):
        t = k / 25; p0 = np.array([-30 + 92 * t, -194 - 18 * math.sin(math.pi * t)])
        P_ = catmull([p0, p0 + (8, -16), p0 + (40 + 20 * t, -18), p0 + (70 + 20 * t, 10 + 20 * t), p0 + (84 + 14 * t, 50 + 40 * t)], 6)
        f.tube(P_, np.linspace(6, 2.2, len(P_)), np.linspace(74, 46, len(P_)))
    return f

def olive_picker():
    """A woman in a peplos reaching up to pick olives, a basket on her hip, her head turned up to the branch."""
    f = Field(-150, -440, 170, 250, seed=32)
    drape_body(f, -62, 62, -120, 240, 8, 30, pleat=9, sway=10)
    f.egg(0, -70, 52, 66, 20, 26, p=0.6)                                     # the bodice, a fold belt
    f.tube(catmull([(-50, -40), (0, -30), (50, -40)], 8), 5, 50)
    small_head(f, 6, -170, 30, 30, look=1, hair='bun')
    f.egg(0, -128, 16, 22, 30, 30)                                           # the neck
    f.tube(catmull([(30, -120), (54, -190), (70, -262)], 8), [14, 11, 9], [48, 52, 56]); f.egg(72, -268, 11, 12, 12, 56)
    olive_spray(f, 76, -270, -1.35, 180, 46, seed=33)
    f.tube(catmull([(-34, -118), (-70, -60), (-64, -10)], 8), [13, 11, 9], [46, 50, 54])
    # the basket on her hip
    def bk(X, Y):
        e2 = ((X + 86) / 60) ** 2 + ((Y - 10) / 40) ** 2
        z = 30 + 26 * np.sqrt(np.clip(1 - e2, 0, 1)) + 3 * np.maximum(np.sin(((Y - 10) / 9) % 1 * math.pi), 0) + 2 * np.cos((X + 86) / 9 * math.pi + np.floor((Y - 10) / 9) * math.pi)
        return np.where((e2 < 1) & (Y > -10), z, 0)
    f.fn((-150, -12, -20, 52), bk)
    f.tube(catmull([(-146, -8), (-86, -20), (-26, -8)], 8), 6, 60)
    for k in range(5): f.egg(-120 + 16 * k, -14 - 4 * (k % 2), 8, 10, 10, 58)                 # olives heaped in it
    for x in (-24, 24): f.egg(x, 236, 18, 8, 8, 10)
    return f

def youth_amphora():
    """A youth walking right, an amphora on his shoulder, a short cloak flying behind, curls on his small head."""
    f = Field(-200, -420, 170, 230, seed=34)
    def cloak(X, Y):
        u, v = rot(X + 70, Y + 60, 0.5); e2 = (u / 50) ** 2 + (v / 110) ** 2
        return np.where(e2 < 1, 6 + 18 * np.sqrt(np.clip(1 - e2, 0, 1)) + 5 * np.cos(u / 7 + v / 50), 0)
    f.fn((-200, -200, 40, 80), cloak)
    for (hip, knee, ank, toe, z) in (((-8, 40), (-44, 112), (-82, 190), (-56, 204), 22), ((14, 40), (52, 112), (56, 196), (90, 204), 30)):
        f.tube([hip, knee], [22, 16], z + 6); f.tube([knee, ank], [16, 10], z + 4); f.tube([ank, toe], [10, 7], z + 2, flat=0.8)
    f.egg(0, 20, 40, 34, 26, 16)                                             # the hips
    f.egg(4, -50, 46, 70, 34, 14, p=0.6)                                     # the torso, its muscles
    f.egg(-12, -60, 14, 20, 6, mode='add'); f.egg(18, -60, 14, 20, 6, mode='add')
    f.egg(6, -128, 16, 20, 30, 30)
    small_head(f, 10, -168, 28, 30, look=1, hair='curls')
    # the amphora on his left shoulder, tilted back, held by both hands
    a0 = -0.6; ca, sa = math.cos(a0), math.sin(a0)
    T_ = lambda p: (-30 + p[0] * ca - p[1] * sa, -230 + p[0] * sa + p[1] * ca)
    for (yy, rr) in ((-70, 14), (-40, 16), (-10, 40), (30, 52), (70, 40), (100, 16)):
        pass
    prof = catmull([(-100, 16), (-80, 14), (-60, 18), (-40, 40), (0, 52), (40, 44), (80, 22), (96, 14), (104, 20)], 6)
    for (yy, rr) in prof[::2]:
        cx_, cy_ = T_((0, yy)); f.egg(cx_, cy_, rr, rr * 0.6, rr * 0.8, 50, ang=a0)
    for sg in (-1, 1):
        h = [T_((sg * 14, -72)), T_((sg * 44, -78)), T_((sg * 44, -40)), T_((sg * 30, -30))]
        f.tube(catmull(h, 6), 6, 76)
    f.tube(catmull([(32, -100), (40, -160), (10, -214)], 8), [15, 12, 10], [50, 56, 64]); f.egg(8, -218, 12, 12, 12, 64)
    f.tube(catmull([(-22, -100), (-58, -150), (-62, -196)], 8), [14, 12, 10], [46, 54, 66]); f.egg(-62, -200, 12, 12, 12, 66)
    return f

def horse_head():
    """A horse's head and neck looking left: cheek, long face to the muzzle, eye, flared nostril, pricked ears, a
    plaited mane down the neck, a bridle with a disc."""
    f = Field(-200, -200, 180, 230, seed=35)
    f.tube(catmull([(60, 200), (40, 100), (10, 20), (-10, -40)], 8), np.linspace(70, 52, 31), np.linspace(30, 44, 31))  # the neck
    f.tube([(-10, -40), (-150, 40)], [50, 26], [52, 46])                     # the face to the muzzle
    f.egg(-10, -10, 54, 50, 26, 40)                                          # the cheek
    f.egg(-160, 46, 26, 24, 16, 46)                                          # the muzzle
    f.egg(-170, 38, 7, 5, -6, mode='add', p=1.0)                             # nostril
    f.egg(-150, 64, 20, 6, -5, mode='add', p=1.0)                            # the mouth line
    f.egg(-40, -36, 10, 8, 10, mode='add'); f.ring(-40, -36, 11, 2.5, 92)    # the eye
    for k in range(2): f.leaf(0 + 12 * k, -70, -math.pi / 2 - 0.25 + 0.2 * k, 52, 22, 56, tilt=0.25, cup=0.7, rib=0.6)   # ears
    for k in range(16):                                                      # the mane: wavy locks falling down the neck
        x, y = 40 + 5 * k, -56 + 15 * k
        P_ = catmull([(x, y), (x + 22, y + 6), (x + 34, y + 22), (x + 30, y + 40)], 6)
        f.tube(P_ + np.c_[np.zeros(len(P_)), 3 * np.sin(np.arange(len(P_)) + k)], np.linspace(9, 4, len(P_)), np.linspace(62, 56, len(P_)))
    f.tube([(-90, 10), (-10, -40)], 4, 98); f.tube([(-100, 46), (-40, 34)], 4, 92); f.egg(-50, 20, 13, 13, 8, 92); f.ring(-50, 20, 13, 2.5, 100)
    return f

def lion():
    """A lion walking right: a lean body, a heavy curled mane round his head, four legs with paws, a tufted tail."""
    f = Field(-260, -170, 280, 150, seed=36)
    tail = catmull([(-130, -10), (-190, -40), (-230, 10), (-210, 60)], 8)
    f.tube(tail, np.linspace(7, 4, len(tail)), 24); f.egg(-206, 66, 14, 18, 14, 26)
    for (x0, x1, z) in ((-90, -110, 18), (80, 100, 18), (-60, -50, 30), (100, 118, 30)):     # legs (far, then near)
        f.tube([(x0, 20), (x1 + 6, 80), (x1, 128)], [20, 13, 11], z); f.egg(x1 + 8, 132, 15, 9, 10, z)
    f.egg(0, 0, 130, 52, 36, 12, p=0.6)                                      # the body, ribs
    for k in range(34):                                                      # the mane: curled locks round the head
        a = 2 * math.pi * k / 34; r_ = 58 + 8 * (k % 2)
        cx_, cy_ = 140 + r_ * math.cos(a) * 0.9, -40 + r_ * math.sin(a)
        th = np.linspace(0, 2 * math.pi * 1.2, 20); rr = 11 * np.exp(-th / 7)
        f.tube(np.c_[cx_ + rr * np.cos(th + a), cy_ + rr * np.sin(th + a)], np.linspace(7, 3, 20), 46)
    f.egg(152, -36, 40, 42, 40, 32)                                          # the face, muzzle, nose, eye
    f.egg(184, -20, 18, 16, 16, 58); f.egg(194, -30, 7, 5, 5, mode='add')
    f.egg(160, -52, 7, 5, -5, mode='add', p=1.0)
    return f

def eagle():
    """Zeus's eagle, wings spread and raised, head turned in profile, a fanned tail, talons."""
    f = Field(-260, -220, 260, 200, seed=37)
    for sg in (-1, 1):
        for k in range(10):                                                  # primaries, fanned up and out
            f.leaf(sg * 30, -20, -math.pi / 2 + sg * (0.55 + 0.11 * k), 150 + 10 * k - 6 * abs(k - 5), 28, 14 + k * 0.6, tilt=0.08, round_tip=0.8, rib=0.3, curl=0.2)
        for k in range(8):                                                   # coverts over them
            f.leaf(sg * 26, -22, -math.pi / 2 + sg * (0.6 + 0.12 * k), 80 + 4 * k, 26, 34, tilt=0.1, round_tip=0.9, rib=0.2)
    f.egg(0, 10, 44, 80, 46, 10, p=0.55)
    f.scallops((-44, -60, 44, 90), lambda X, Y: np.hypot(X / 42, (Y - 10) / 78) < 1, 12, 0.0, 3.2)
    for k in range(7): f.leaf(-18 + 6 * k, 80, math.pi / 2 + (k - 3) * 0.13, 70, 20, 24, tilt=-0.1, round_tip=0.9, rib=0.25)
    f.egg(10, -84, 30, 26, 36, 30)                                           # the head, turned right
    f.leaf(34, -86, 0.3, 30, 14, 56, tilt=-0.4, rib=0.0); f.egg(18, -90, 5, 5, 6, mode='add')
    for sg in (-1, 1):
        for k in range(3): f.tube([(sg * 14 + 6 * (k - 1), 80), (sg * 18 + 9 * (k - 1), 108)], [5, 3], 40)
    return f

def dove_perched():
    """A dove at rest facing left, wing folded in scalloped rows, a fanned tail down."""
    f = Field(-110, -80, 120, 70, seed=38)
    f.egg(0, 0, 70, 34, 34, 6, ang=0.15, p=0.55)
    f.egg(10, -4, 52, 26, 40, 6, ang=0.15); f.scallops((-50, -34, 70, 26), lambda X, Y: np.hypot((X - 10) / 50, (Y + 4) / 25) < 1, 10, 0.15, 3)
    for k in range(5): f.leaf(60, 14, 0.5 + 0.12 * (k - 2), 50, 16, 20, tilt=0.05, round_tip=0.9, rib=0.25)
    f.egg(-62, -24, 22, 20, 30, 10); f.leaf(-80, -22, math.pi + 0.15, 18, 8, 34, rib=0.0); f.egg(-66, -30, 3, 3, 5, mode='add')
    return f

def krater():
    """A bell krater: a wide mixing bowl on a stem foot, a wave band, two upturned handles."""
    f = Field(-150, -130, 150, 140, seed=39)
    prof = catmull([(-120, 120), (-110, 116), (-80, 104), (-30, 88), (20, 74), (60, 52), (86, 26), (96, 22), (110, 40), (124, 44)], 8)
    ys, rs = prof[:, 0], prof[:, 1]
    def body(X, Y):
        R = np.interp(Y, ys, rs); ins = (np.abs(X) < R) & (Y > -120) & (Y < 124)
        q = np.clip(1 - (X / (R + 1e-6)) ** 2, 0, 1); ang = np.arcsin(np.clip(X / (R + 1e-6), -1, 1))
        z = 10 + 0.8 * R * np.sqrt(q)
        wave = (Y > -70) & (Y < -40); ph = ang * 9
        z = z + 4 * wave * np.exp(-(((Y + 55) / 6 - np.sin(ph * 3)) ** 2))
        for yr in (-112, -80, 96): z = z + 4 * np.exp(-((Y - yr) / 3) ** 2)
        return np.where(ins, z, 0)
    f.fn((-125, -122, 125, 126), body)
    for sg in (-1, 1):
        f.tube(catmull([(sg * 70, -30), (sg * 120, -50), (sg * 130, -86), (sg * 104, -84)], 8), 7, 60)
    return f

def coin(motif):
    f = Field(-46, -46, 46, 46, seed=40)
    coin_on(f, 0, 0, 42, 0.0, 0.0, motif, 6)
    if motif == 'athena':                                                    # her helmeted head in profile
        f.egg(4, 4, 15, 18, 8, 14, mode='max'); f.tube(catmull([(-6, -14), (6, -24), (20, -22), (26, -10)], 6), 3.5, 22)
        f.egg(18, 8, 4, 5, 4, 22)
    return f

def wreath():
    f = Field(-140, -140, 140, 140, seed=41)
    for k in range(28):
        a = 2 * math.pi * k / 28
        for sg in (-1, 1):
            f.leaf(100 * math.cos(a), 100 * math.sin(a), a + math.pi / 2 + sg * 0.55, 44, 16, 14 + 3 * (k % 2), tilt=0.06, cup=0.4, rib=0.5, veins=4)
    f.ring(0, 0, 100, 5, 12)
    f.tube([(-30, 96), (-50, 130)], 4, 14); f.tube([(30, 96), (50, 130)], 4, 14)                  # the ribbon ends
    return f

def grapes():
    f = Field(-90, -90, 90, 140, seed=42)
    r = np.random.default_rng(42)
    f.leaf(0, -20, -math.pi / 2 - 0.4, 80, 70, 10, h=18, cup=0.8, rib=0.5, veins=5, wave=0.3)
    f.tube(catmull([(0, -10), (20, -40), (40, -50), (50, -36)], 6), 3, 22)
    for k in range(26):
        row = int(math.sqrt(k * 2)); x = r.normal(0, 18 - row * 2); y = row * 18
        f.egg(x, y, 12, 12, 16, 16 + 4 * r.uniform())
    return f

ANALYTIC.update({'kneeling_warrior': kneeling_warrior, 'olive_picker': olive_picker, 'youth_amphora': youth_amphora,
                 'horse_head': horse_head, 'lion': lion, 'eagle': eagle, 'dove_perched': dove_perched, 'krater': krater,
                 'coin_owl': lambda: coin('owl'), 'coin_lyre': lambda: coin('lyre'), 'coin_athena': lambda: coin('athena'),
                 'wreath': wreath, 'grapes': grapes})

def ionic_shaft(L=560, seed=0):
    """A tall fluted Ionic shaft standing on a moulded base (its capital is a separate part, set on top), a hairline
    crack across one drum. Origin at the top middle."""
    f = Field(-110, -10, 110, L + 60, seed=50 + seed)
    r0 = 64
    def sh(X, Y):
        R = r0 * (1 - 0.06 * (1 - Y / L)); ins = (np.abs(X) < R) & (Y > 0) & (Y < L)
        q = np.clip(1 - (X / R) ** 2, 0, 1); ang = np.arcsin(np.clip(X / R, -1, 1))
        z = 12 + 0.9 * R * np.sqrt(q) - 6 * (0.5 + 0.5 * np.cos(ang * 22)) ** 1.5 * q ** 0.3
        for yd in (L * 0.33, L * 0.66): z = z - 3 * np.exp(-((Y - yd) / 1.5) ** 2)
        return np.where(ins, z, 0)
    f.fn((-r0, 0, r0, L), sh)
    for (y, r, z) in ((L + 4, 9, 30), (L + 22, 10, 28), (L + 40, 8, 24)): f.tube([(-86 + (y - L) * 0.3, y), (86 - (y - L) * 0.3, y)], r, z)
    f.tube([(-70, 6), (70, 6)], 6, 40)
    return f
ANALYTIC['ionic_shaft'] = ionic_shaft
