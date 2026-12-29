# Builds make_hero.py from B2's make_cave_b2.py by exact replacements (each must match once),
# so every change from B2 is listed here. Run: python3 build_make_hero.py
#   - the pot's procedural height and outline -> the Option 1 hero height and mask (work/hero_*.npy)
#   - 2:1 frame as in B2 (x -1..1, y -1/2..1/2): the 3:2 sketch in the middle, plain wall left and right;
#     sizes quick 2048x1024, preview 2560x1280, final 3840x1920
#   - v2: no outline chips, no grime on the silhouette edge, pits only on the objects
#   - chips along the objects' outline, cracks through the objects (NEAR rule kept from B2)
#   - B2's white settings, light and passes unchanged
import hashlib, pathlib

# (Dec 27: archive/b2-pot is gone; the same file, byte for byte, is in the Greek pot project next to hero/)
SRC = next(p for p in (pathlib.Path('../../make_cave_b2.py'), pathlib.Path('b2-pot/make_cave_b2.py'), pathlib.Path('../make_cave_b2.py')) if p.exists())
s = SRC.read_text(encoding='utf-8')
assert hashlib.sha256(s.encode()).hexdigest() == 'b8430b236d5cc0c648dfd6c22207e69bc75d3c6d7ba9a0bbf8456286ff0ac426', 'not the approved B2'

def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:200]))
    s = s.replace(old, new)

def cut(start, end, new):
    """Replace everything from the line `start` up to (not including) `end`."""
    global s
    i = s.index(start); j = s.index(end, i)
    s = s[:i] + new + s[j:]

# ---- header
cut('# Greek pot, Variant B2', 'import bpy', '''# Greek hero background, Option 1 (carved words), in the style of Variant B2.
# The relief objects come from depth of the Option 1 sketch (make_hero_height.py), the words are cut
# into the wall from the word map. The stone recipe, white finish, light and passes are B2's:
# honed white stone, faint honed wall, cracks, chips and pits only on and near the objects.
# Everything is one height field, so the stone render and the maps for the live torch light
# line up pixel for pixel, and the metal shows the same damage.
#
# Run:  blender -b -P make_hero.py -- OUT_DIR [final|preview|quick]
#   final = 3840 x 1920, preview = 2560 x 1280, quick = 2048 x 1024 (2:1, the sketch is the middle 3:2)
#   First: .venv/bin/python -I make_hero_height.py W H   (the same W H as the mode)
#   STONE_FINISH=0.8, WALL_FINISH=0.87, STONE_GRIME=0.45, WHITE=1, ALBEDO=0.84 as in B2.
#   KEY=1.32 SUN_ANGLE=30 FILL=0.59, no cast shadows, as in B2. ENGINE stays Eevee.
#
# Writes into OUT_DIR:
#   plaster.jpg  the stone relief, straight on, soft light from the top left
#   normal.png   surface direction, RGB = n * 0.5 + 0.5 (x right, y up, z out of the wall)
#   shape.png    the same for the polished surface the metal shows
#   height.png   height, 16-bit grey, 0 = relief.json heightMin, 1 = heightMin + heightScale
#   fold.png     crease shade, white = open surface, darker in pits, cracks and folds
#   mask.png     the relief objects, white (chipped-off bits are left out)
#   relief.json  sizes the page needs

''')

rep("""W, H = {'final': (4096, 2048), 'preview': (2048, 1024), 'quick': (1024, 512)}[MODE]
GW, GH = {'final': (2048, 1024), 'preview': (2048, 1024), 'quick': (1024, 512)}[MODE]  # mesh cells
""", """W, H = {'final': (3840, 1920), 'preview': (2560, 1280), 'quick': (2048, 1024)}[MODE]
GW, GH = {'final': (2560, 1280), 'preview': (2560, 1280), 'quick': (2048, 1024)}[MODE]  # mesh cells
HERE = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.getcwd()
""")

# ---- frame and the pot -> the hero
cut('# Frame: x from -1 to 1', '# ---------------------------------------------------------------- helpers', '''# Frame: x from -1 to 1, y from -HY to HY (y up, HY = 1/2 for 2:1). Heights in the same units.
FH = 2.0 * H / W                  # frame height
HY = FH / 2
WEAR = env('WEAR', 1.0)           # how worn the carving is
PITS = env('PITS', 1.0)           # how many pits
CRACKS = env('CRACKS', 1.0)       # crack depth
CHIPS = env('CHIPS', 0.0)         # v2: off, the chips traced each outline (1 turns them back on)
SEED = int(env('SEED', 11))

t_start = time.time()
px = 2.0 / W                       # frame units per pixel
F32 = np.float32

def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

def load_hero(name):
    a = np.load(os.path.join(HERE, 'work', 'hero_%s.npy' % name)).astype(F32)
    if a.shape != (H, W):
        raise SystemExit('work/hero_%s.npy is %s, run: .venv/bin/python -I make_hero_height.py %d %d' % (name, a.shape, W, H))
    return a

''')

rep("def to_px(x, y):\n    return (x + 1) / px - 0.5, (0.5 - y) / px - 0.5\n",
    "def to_px(x, y):\n    return (x + 1) / px - 0.5, (HY - y) / px - 0.5\n")
rep("    return -1 + (i + 0.5) * px, 0.5 - (j + 0.5) * px\n", "    return -1 + (i + 0.5) * px, HY - (j + 0.5) * px\n")
rep("ys = (0.5 - (np.arange(H) + 0.5) * px).astype(F32)\n", "ys = (HY - (np.arange(H) + 0.5) * px).astype(F32)\n")

# ---- 1. the objects, worn
cut('# ---------------------------------------------------------------- 1. the pot, worn',
    '# ---------------------------------------------------------------- 2. chipped edges', '''# ---------------------------------------------------------------- 1. the relief, worn

REL = load_hero('relief')                                           # the objects (from depth)
CUT = load_hero('cut')                                              # the carved words (0 or below)
EDGE = load_hero('edge')                                            # signed distance to the outline, + inside
wear = np.clip(0.45 + 0.75 * fbm(0.16, 3), 0, 1) * WEAR             # some areas more worn than others
RISE = env('RISE', 1.0)                                             # v5-rise intro frames: 0 = plain wall, 1 = the finished carving
MAPPED = 'RISE_MAP' in os.environ                                    # v7-reveal: a per-pixel rise (each object's front)
if MAPPED:
    RISE = RISE * np.load(os.environ['RISE_MAP']).astype(F32)
    assert RISE.shape == (H, W), RISE.shape
REL = REL * RISE; CUT = CUT * RISE
HP = REL + 0.6 * wear * (blur(REL, 0.0016 / px) - REL)               # a little rounded; depth is soft already
HP = (HP + CUT).astype(F32)                                         # the letters stay crisp
del REL, CUT
print('relief', W, H, round(time.time() - t_start, 1), 's')

''')

# ---- 2. chips: along the objects' outline instead of fixed places on the pot
rep('''def chip(hp, xp, zp, R, f, asp, rot, tilt):
    """Break a flake off the pot at pot coords (xp, zp): radius R (pot units) along `rot` degrees,
    asp = width across / along, f = share of the local height removed."""
    cx, cy = xp * POT_SCALE, POT_BASE_Y + zp * POT_SCALE
    Rf = R * POT_SCALE
''', '''def chip(hp, cx, cy, Rf, f, asp, rot, tilt):
    """Break a flake off an object at frame point (cx, cy): radius Rf (frame units) along `rot`
    degrees, asp = width across / along, f = share of the local height removed."""
''')
cut('HP_BEFORE_CHIPS = HP.copy()\n', 'keep = np.where(', '''HP_BEFORE_CHIPS = HP.copy()
if CHIPS > 0:
    # flakes broken off along the objects' outline, spread apart, on raised parts only
    gyE, gxE = np.gradient(EDGE)
    cand = np.argwhere((EDGE > 0) & (EDGE < 6 * px) & (HP > 0.002))   # just inside the outline
    rng.shuffle(cand)
    placed = []
    for (j, i) in cand:
        if len(placed) >= int(env('N_CHIPS', 22)): break
        if any((i - a) ** 2 + (j - b) ** 2 < (0.10 / px) ** 2 for a, b in placed): continue
        placed.append((i, j))
        cx, cy = to_frame(i, j)
        rot = math.degrees(math.atan2(-gyE[j, i], gxE[j, i])) + 90       # along the outline
        R = math.exp(rng.uniform(math.log(0.006), math.log(0.017))) * CHIPS
        f = 1.0 if rng.random() < 0.45 else rng.uniform(0.35, 0.6)       # some break right through
        chip(HP, cx, cy, R, f, rng.uniform(0.4, 0.6), rot, (rng.uniform(-0.12, 0.12), rng.uniform(-0.12, 0.12)))
    del gyE, gxE, cand
''')

# ---- 4. pits over the whole frame height (masked to the objects later, as in B2)
rep("        x, y = rng.uniform(-1, 1), rng.uniform(-0.5, 0.5)\n", "        x, y = rng.uniform(-1, 1), rng.uniform(-HY, HY)\n")

# ---- 5. cracks through the objects
rep('''crack(0.30, 0.52, math.radians(-98), 0.78, 0.0010, D)          # from the top, down through the right of the pot
crack(-0.52, -0.52, math.radians(68), 0.50, 0.0009, D)         # from the bottom left, up into the foot
crack(-0.62, 0.28, math.radians(-18), 0.36, 0.0007, D * 0.8)   # wall, upper left
crack(0.62, -0.30, math.radians(158), 0.30, 0.0007, D * 0.8)   # wall, lower right
''', '''SK = 0.75                                                      # the sketch's share of the frame width
crack(0.625 * SK, 0.56 * SK, math.radians(-100), 0.38 * SK, 0.0009, D)   # down through the medallion
crack(-0.70 * SK, -0.66 * SK, math.radians(72), 0.34 * SK, 0.0009, D)   # up into the olive trunk
crack(0.93 * SK, -0.66 * SK, math.radians(115), 0.22 * SK, 0.0008, D)   # the owl's rock
crack(0.05 * SK, 0.60 * SK, math.radians(-78), 0.12 * SK, 0.0007, D * 0.8)   # top key band
crack(0.36 * SK, -0.62 * SK, math.radians(62), 0.12 * SK, 0.0007, D * 0.8)   # bottom key band
crack(-0.95 * SK, 0.10 * SK, math.radians(-25), 0.16 * SK, 0.0007, D * 0.8)  # the bust
crack(-0.82 * SK, 0.62 * SK, math.radians(-60), 0.18 * SK, 0.0007, D * 0.8)  # the warrior panel
if env('COLUMNS', 0) == 2:                                                  # only with the ruined columns
    crack(0.80, 0.30, math.radians(-75), 0.16, 0.0007, D * 0.8)               # down the right column
    crack(-0.86, -0.36, math.radians(80), 0.12, 0.0007, D * 0.8)              # up the left column's stump
''')

# ---- pits only on the objects themselves, so they do not trace a ring around each outline
rep("PIT = PIT * NEAR                                                     # no pits or patches on the open wall\n",
    "SIDEM = np.load(os.path.join(HERE, 'work', 'hero_side.npy')).astype(F32) if os.path.exists(os.path.join(HERE, 'work', 'hero_side.npy')) else np.zeros((H, W), F32)\n"
    "SIDEM = SIDEM if SIDEM.shape == (H, W) else np.zeros((H, W), F32)    # v5: the side figures (edge clean-up applies only there)\n"
    "EB = env('EDGE_BAND', 6)                                            # px of clean band at the outline\n"
    "PIT = PIT * (smoothstep(0.0, 0.004, EDGE) * (1 - SIDEM) + smoothstep(EB * px, EB * px + 0.004, EDGE) * SIDEM)   # v2 rule on the core, v4 edge band on the side figures\n")
# v4: the stone's own erosion stays off the outline too (it read as a dotted line round every object)
rep("HF = (SHAPE + STONE['height']).astype(F32)\n",
    "calm = 1 - 0.85 * (1 - smoothstep(0.0, EB * px, np.abs(EDGE))) * SIDEM   # v5: edge band calmed on the side figures only (core as v2)\n"
    "for _k in ('height', 'damage', 'surface'):\n"
    "    STONE[_k] = STONE[_k] * calm\n"
    "HF = (SHAPE + STONE['height']).astype(F32)\n")
# v4 (fahmi: "more cracks, so it looks real"): more hairlines on the objects, and long faint ones across the wall
rep("CRK = CRK * smoothstep(-0.050, -0.006, EDGE)                         # cracks fade out just past the pot\n",
    "CRK = CRK * smoothstep(-0.050, -0.006, EDGE)                         # cracks fade out just past the pot\n"
    "CRK = CRK + more_cracks()                                           # v4: an old wall's cracks (seeded, tunable)\n")
# the v4 crack generator goes in just before the pits/cracks are combined
rep("# ---------------------------------------------------------------- 5. hairline cracks\n",
    """# ---------------------------------------------------------------- 5. hairline cracks
# v4 (fahmi: "more cracks, so it looks real"): a seeded generator, all in code.
CRACK_SEED = int(env('CRACK_SEED', 31))     # change for a different set
N_WALL_CRACKS = int(env('N_WALL_CRACKS', 8))  # long hairlines from the frame edges and corners
N_OBJ_CRACKS = int(env('N_OBJ_CRACKS', 7))    # shorter ones across the carved objects
CRACK_W = env('CRACK_W', 0.0006)            # half-width, frame units (1-2 px at 3840)
CRACK_D = env('CRACK_D', 0.00084)           # depth, frame units (v5: 0.6 x v4, clean hairlines)
CHIPS_PER = int(env('CRACK_CHIPS', 0))      # tiny chipped spots along each crack (v5: none)
# faces stay clean (frame units: x, y, radius): bust, warriors, medallion, Athena, victor, Nike, owl
FACES = [(-0.633, 0.148, 0.05), (-0.570, 0.36, 0.04), (-0.492, 0.367, 0.04), (0.422, 0.32, 0.05), (0.539, 0.289, 0.05),
         (-0.839, 0.073, 0.045), (0.755, -0.08, 0.04), (0.830, -0.005, 0.035), (0.531, -0.289, 0.04)]
def more_cracks():
    FACES_ = [(x * CS, y * CS, r * CS) for (x, y, r) in FACES]
    global CRK
    keep = CRK; CRK = np.zeros((H, W), F32)
    crng = np.random.default_rng(CRACK_SEED)
    for k in range(N_WALL_CRACKS):
        side = k % 4
        if side == 0: x, y, a = crng.uniform(-0.95, 0.95), HY, -90
        elif side == 1: x, y, a = crng.uniform(-0.95, 0.95), -HY, 90
        elif side == 2: x, y, a = -1.0, crng.uniform(-0.45, 0.45), 0
        else: x, y, a = 1.0, crng.uniform(-0.45, 0.45), 180
        if crng.random() < 0.3:                                     # some start in a corner
            x, y = (crng.choice([-1, 1]) * 0.99, crng.choice([-1, 1]) * HY * 0.98)
            a = math.degrees(math.atan2(-y, -x))
        crack(x, y, math.radians(a + crng.uniform(-35, 35)), crng.uniform(0.16, 0.42), CRACK_W, CRACK_D * 0.7, branches=2)
    wall_part = CRK.copy()                                         # the wall's own cracks (stay on the plain wall)
    obj = np.argwhere(EDGE > 0.012)
    for k in range(N_OBJ_CRACKS):
        j, i = obj[crng.integers(len(obj))]
        x, y = to_frame(i, j)
        crack(x, y, math.radians(crng.uniform(0, 360)), crng.uniform(0.06, 0.16), CRACK_W * 1.2, CRACK_D, branches=1)
    new = CRK * RISE if MAPPED else wall_part + (CRK - wall_part) * RISE   # cracks on the objects rise with them (v7-reveal: all of them, with the front)
    CRK = keep
    # tiny chipped spots along the new cracks
    along = np.argwhere(new < -0.5 * CRACK_D * 0.7)
    for _ in range(min(len(along), CHIPS_PER * (N_WALL_CRACKS + N_OBJ_CRACKS))):
        j, i = along[crng.integers(len(along))]
        r = crng.uniform(1.2, 3.0); R = int(r) + 2
        j0, j1, i0, i1 = max(0, j - R), min(H, j + R + 1), max(0, i - R), min(W, i + R + 1)
        yy_, xx_ = np.mgrid[j0:j1, i0:i1]
        d = np.hypot(yy_ - j, xx_ - i) / r
        new[j0:j1, i0:i1] = np.minimum(new[j0:j1, i0:i1], -CRACK_D * 1.2 * np.clip(1 - d * d, 0, 1))
    # off the faces and off the carved words, so everything stays readable
    protect = np.zeros((H, W), F32)
    for (fx, fy, fr) in FACES_:
        protect = np.maximum(protect, 1 - smoothstep(fr * 0.8, fr * 1.2, np.hypot(X - fx, Y - fy)))
    words = load_hero('words')
    protect = np.maximum(protect, np.clip(blur(words, 6 * W / 3840) * 4, 0, 1))
    global CRACK_LINE                                                    # for the dirt that settles in the cracks
    CRACK_LINE = np.clip(-blur(new * (1 - protect), 0.6) / (CRACK_D * 0.6), 0, 1).astype(F32)
    return (new * (1 - protect)).astype(F32)
""")


# ---- v2: no grime line along the silhouette (it drew an outline round every object)
rep("tone = STONE['tone'] / float(np.median(STONE['tone']))\n",
    "tone = STONE['tone'] / float(np.median(STONE['tone']))\n"
    "rim = 1 - smoothstep(env('RIM_W0', 0) * px, env('RIM_W', 5) * px, np.abs(EDGE))   # a few px either side of the outline (full to RIM_W0, gone at RIM_W px)\n"
    "if env('RIM_LF', 0) > 0:              # (room columns) wash only the broad dirt at the foot, keep the grain: the clean\n"
    "    rim = rim * smoothstep(0.0, 2 * px, -EDGE) + (1 - smoothstep(0.0, 5 * px, np.abs(EDGE)))   # band outside the outline, plus the hero's 5 px\n"
    "    _lf = blur(tone, env('RIM_LF', 20) * W / 4096)\n"
    "    tone = tone + np.clip(rim, 0, 1) * np.clip(np.median(tone) - _lf, 0, None) * env('RIM_CLEAN', 0.85)\n"
    "else:\n"
    "    tone = tone + rim * np.clip(1.0 - tone, 0, None) * env('RIM_CLEAN', 0.85)   # dirt there is mostly washed off\n"
    "if 'CRACK_LINE' in globals(): tone = tone * (1 - env('CRACK_DIRT', 0.0) * CRACK_LINE)   # v4: a little dirt settles in the cracks\n")

# ---- v5-rise: everything that belongs to the objects rises with them (RISE=1 leaves v5 exactly as it was)
rep("NEAR = smoothstep(-0.006, -0.001, EDGE)                              # 1 on the pot and its soft edge, 0 on the open wall\n",
    "NEAR = smoothstep(-0.006, -0.001, EDGE)                              # 1 on the pot and its soft edge, 0 on the open wall\n"
    "NEAR = NEAR * RISE                                                   # v5-rise: the honed object finish and small bumps rise too\n")
rep("CRK = CRK * smoothstep(-0.050, -0.006, EDGE)                         # cracks fade out just past the pot\n",
    "CRK = CRK * smoothstep(-0.050, -0.006, EDGE)                         # cracks fade out just past the pot\n"
    "PIT = PIT * RISE; CRK = CRK * RISE                                   # v5-rise: the objects' pits and cracks rise with them\n")

# ---- v7: a rendered margin of real wall for the page's zoom, and the polish settings (defaults keep v5 exact)
rep("W, H = {'final': (3840, 1920), 'preview': (2560, 1280), 'quick': (2048, 1024)}[MODE]",
    "W, H = {'final': (3840, 1920), 'preview': (2560, 1280), 'quick': (2048, 1024), 'final_bleed': (4096, 2176), 'preview_bleed': (2730, 1450)}[MODE]")
rep("GW, GH = {'final': (2560, 1280), 'preview': (2560, 1280), 'quick': (2048, 1024)}[MODE]",
    "GW, GH = {'final': (2560, 1280), 'preview': (2560, 1280), 'quick': (2048, 1024), 'final_bleed': (2560, 1360), 'preview_bleed': (2048, 1088)}[MODE]")
rep("HY = FH / 2\n", "HY = FH / 2\nCS = env('CONTENT_SCALE', 1.0)    # v7: the carving's share of the frame (3840/4096 with the zoom margin); 1 = v5\n")
rep("SK = 0.75                                                      # the sketch's share of the frame width",
    "SK = 0.75 * CS                                                 # the sketch's share of the frame width")
rep("REL = REL * RISE; CUT = CUT * RISE", "REL = REL * RISE * CS; CUT = CUT * RISE * CS   # (CS keeps the slopes when the frame grows a margin)")
rep("('fast_gi_distance', 0.3)", "('fast_gi_distance', env('FAST_GI_DIST', 0.3))")

# ---- v7-reveal: with a rise map the wall's grain arrives with the front too (start: a clean wall)
rep("FINISH = NEAR * env('STONE_FINISH', 0.8) + (1 - NEAR) * env('WALL_FINISH', 0.87)",
    "FINISH = NEAR * env('STONE_FINISH', 0.8) + (1 - NEAR) * ((1 - (1 - env('WALL_FINISH', 0.87)) * RISE) if MAPPED else env('WALL_FINISH', 0.87))")

# ---- relief.json for the page
rep("""    json.dump({'width': W, 'height': H, 'frame': [2.0, 1.0], 'heightMin': HMIN, 'heightScale': HMAX - HMIN,
               'potHeight': float(Z_TOP * POT_SCALE), 'potCenter': [0.0, POT_BASE_Y + Z_TOP * POT_SCALE / 2]}, f, indent=2)
""", """    json.dump({'width': W, 'height': H, 'frame': [2.0, FH], 'aspect': W / H, 'heightMin': HMIN, 'heightScale': HMAX - HMIN}, f, indent=2)
""")

# ---- Blender scene: 3:2 mesh and texture mapping
rep("    raise SystemExit('Run headless: blender -b -P make_cave_b2.py -- OUT_DIR')\n",
    "    raise SystemExit('Run headless: blender -b -P make_hero.py -- OUT_DIR')\n")
rep("gys = -0.5 + np.arange(GH + 1) / GH\npi_, pj_ = (gxs + 1) / px - 0.5, (0.5 - gys) / px - 0.5\n",
    "gys = -HY + np.arange(GH + 1) * FH / GH\npi_, pj_ = (gxs + 1) / px - 0.5, (HY - gys) / px - 0.5\n")
rep("mp.inputs['Scale'].default_value = (0.5, 1.0, 1.0)\n", "mp.inputs['Scale'].default_value = (0.5, 1.0 / FH, 1.0)\n")
rep("me = bpy.data.meshes.new('cave')", "me = bpy.data.meshes.new('hero')")
rep("ob = bpy.data.objects.new('Cave', me)", "ob = bpy.data.objects.new('Hero', me)")
rep("OUT = os.path.abspath(argv[0] if argv else 'cave')", "OUT = os.path.abspath(argv[0] if argv else 'out')")

# ---- room mode (scroll 11's dark room): the same stone recipe on a plain wall, nothing carved, 2880 x 1620 (16:9).
#      public/hero-v8/room-stone.jpg was made with (v7_env.sh sourced, then saved as JPEG q82):
#        WHITE=0.7 ALBEDO=0.0093 ROOM_FALLOFF=0.10 ROOM_GRAIN=8.5 ROOM_FINE=1.5 ROOM_MID=0.65 ROOM_BROAD=2.9 \
#        CRACK_DIRT=0.5 N_WALL_CRACKS=4 blender -b -P make_hero.py -- OUT room
#      ROOM_FALLOFF: the soft top light, the top that much brighter and the bottom that much darker (0 = even).
rep("'final_bleed': (4096, 2176), 'preview_bleed': (2730, 1450)}[MODE]\nGW, GH",
    "'final_bleed': (4096, 2176), 'preview_bleed': (2730, 1450), 'room': (2880, 1620)}[MODE]\nGW, GH")
rep("'final_bleed': (2560, 1360), 'preview_bleed': (2048, 1088)}[MODE]",
    "'final_bleed': (2560, 1360), 'preview_bleed': (2048, 1088), 'room': (1440, 810)}[MODE]")
rep("def load_hero(name):\n",
    "def load_hero(name):\n"
    "    if MODE == 'room':                # a plain wall: nothing carved, every pixel outside the (absent) outline\n"
    "        return np.full((H, W), -1.0 if name == 'edge' else 0.0, F32)\n")
rep("ALBEDO_RGB = stone.colour(tone, STONE['warm'], ALB, WHITE)\n",
    "ALBEDO_RGB = stone.colour(tone, STONE['warm'], ALB, WHITE)\n"
    "if MODE == 'room':                    # the soft top light: a smooth falloff from the top of the wall to the bottom\n"
    "    ALBEDO_RGB = ALBEDO_RGB * (1 + env('ROOM_FALLOFF', 0.0) * (1 - 2 * smoothstep(-HY, HY, -Y)) - env('ROOM_FALLOFF_X', 0.0) * X)[..., None]   # (and left to right)\n")

rep("    for k in range(N_OBJ_CRACKS):\n", "    for k in range(N_OBJ_CRACKS if len(obj) else 0):   # (room: no objects to crack)\n")
rep("    for (fx, fy, fr) in FACES_:\n", "    for (fx, fy, fr) in (FACES_ if MODE != 'room' else []):   # (room: no faces to keep clear)\n")

#      ROOM_GRAIN: on the dark wall the stone's tone variation (a few % of the white wall) would vanish; this scales
#      its deviation from the median so the grain reads at the dark level (1 = as on the white wall).
rep("tone = STONE['tone'] / float(np.median(STONE['tone']))\n",
    "tone = STONE['tone'] / float(np.median(STONE['tone']))\n"
    "if MODE == 'room':                    # the grain at the dark level, per band: fine speckle, mid grain, broad mottle\n"
    "    _d = tone - 1; _m = blur(_d, 4); _b = blur(_d, 24)\n"
    "    tone = np.clip(1 + env('ROOM_GRAIN', 1.0) * (env('ROOM_FINE', 1.0) * (_d - _m) + env('ROOM_MID', 1.0) * (_m - _b)\n"
    "                                               + env('ROOM_BROAD', 1.0) * _b), 0.2, None)\n")

#      room cracks: only from the left and right edges, starting low enough to stay clear of the nav band, and short
#      enough to stay out of the centre third where the cards sit (with N_WALL_CRACKS=4)
rep("        side = k % 4\n", "        side = k % 4 if MODE != 'room' else 2 + k % 2\n")
rep("        elif side == 2: x, y, a = -1.0, crng.uniform(-0.45, 0.45), 0\n        else: x, y, a = 1.0, crng.uniform(-0.45, 0.45), 180\n",
    "        elif side == 2: x, y, a = -1.0, crng.uniform(*((-0.45, 0.45) if MODE != 'room' else (-0.40, 0.25))), 0\n"
    "        else: x, y, a = 1.0, crng.uniform(*((-0.45, 0.45) if MODE != 'room' else (-0.40, 0.25))), 180\n")
rep("        if crng.random() < 0.3:                                     # some start in a corner\n",
    "        if MODE != 'room' and crng.random() < 0.3:                  # some start in a corner\n")

#      WALL_CRACK_X (frame units, 0 = off): the wall's cracks start anywhere inside |x| < 0.8 WALL_CRACK_X (any
#      direction) and fade out by |x| = WALL_CRACK_X, so a wall tile's wrap zone stays clean (scroll 12's wall-cracks.jpg)
rep("N_OBJ_CRACKS = int(env('N_OBJ_CRACKS', 7))    # shorter ones across the carved objects\n",
    "N_OBJ_CRACKS = int(env('N_OBJ_CRACKS', 7))    # shorter ones across the carved objects\n"
    "WALL_CRACK_X = env('WALL_CRACK_X', 0.0)      # (> 0: the wall cracks stay inside |x| < this; a tiling wall's wrap stays clean)\n")
rep("        crack(x, y, math.radians(a + crng.uniform(-35, 35)), crng.uniform(0.16, 0.42), CRACK_W, CRACK_D * 0.7, branches=2)\n",
    "        if WALL_CRACK_X > 0: x, y, a = crng.uniform(-0.8, 0.8) * WALL_CRACK_X, crng.uniform(-0.8, 0.8) * HY, crng.uniform(0, 360)\n"
    "        crack(x, y, math.radians(a + crng.uniform(-35, 35)), crng.uniform(0.16, 0.42), CRACK_W, CRACK_D * 0.7, branches=2)\n")
rep("    wall_part = CRK.copy()                                         # the wall's own cracks (stay on the plain wall)\n",
    "    if WALL_CRACK_X > 0: CRK = CRK * (1 - smoothstep(WALL_CRACK_X - 0.05, WALL_CRACK_X, np.abs(X))).astype(F32)   # (fade out before the wrap)\n"
    "    wall_part = CRK.copy()                                         # the wall's own cracks (stay on the plain wall)\n")

# ---- column mode (scroll 11's room columns): a column relief (make_sides.py --column NAME) in a frame as wide as
#      COL_FRAME_W, on the room's stone (the room settings above, its grain bands scaled to this frame's px), no wall
#      cracks (N_WALL_CRACKS=0), rendered only in the column's box (the column plus 64 px of wall each side, full height);
#      the maps are written for the same box, and relief.json gives it. Run with COLUMN=left|right:
#        blender -b -P make_hero.py -- OUT column
rep("'room': (2880, 1620)}[MODE]\nGW, GH",
    "'room': (2880, 1620), 'column': (int(os.environ.get('COL_FRAME_W', 4608)), int(os.environ.get('COL_H', 2400)))}[MODE]\nGW, GH")
rep("'room': (1440, 810)}[MODE]", "'room': (1440, 810), 'column': (int(os.environ.get('COL_GRID_W', 2304)), int(os.environ.get('COL_GRID_H', 1200)))}[MODE]")
rep("def load_hero(name):\n",
    "def load_hero(name):\n"
    "    if MODE == 'column':\n"
    "        a = np.load(os.path.join(HERE, 'work', 'col_%s_%s.npy' % (os.environ['COLUMN'], name))).astype(F32)\n"
    "        if a.shape != (H, W): raise SystemExit('work/col_*_%s.npy is %s, not %s: run make_sides.py --column' % (name, a.shape, (H, W)))\n"
    "        return a\n")
rep("SIDEM = SIDEM if SIDEM.shape == (H, W) else np.zeros((H, W), F32)    # v5: the side figures (edge clean-up applies only there)\n",
    "SIDEM = SIDEM if SIDEM.shape == (H, W) else np.zeros((H, W), F32)    # v5: the side figures (edge clean-up applies only there)\n"
    "if MODE == 'column': SIDEM = load_hero('side')                       # (column: the side figures' edge rules)\n")
rep("if MODE == 'room':                    # the grain at the dark level, per band: fine speckle, mid grain, broad mottle\n"
    "    _d = tone - 1; _m = blur(_d, 4); _b = blur(_d, 24)\n",
    "if MODE in ('room', 'column'):        # the grain at the dark level, per band: fine speckle, mid grain, broad mottle\n"
    "    _r = W / 2880 if MODE == 'column' else 1                         # (column: the same bands on screen as the room)\n"
    "    _d = tone - 1; _m = blur(_d, 4 * _r); _b = blur(_d, 24 * _r)\n"
    "    if MODE == 'column' and env('COL_OBJ_BAND', 1) > 0:   # the room's strong gain is for the plain wall; on the column (and 16 px round it)\n"
    "        _w = smoothstep(-16 * px, 0.0, EDGE)   # the stone keeps its own variation, only COL_OBJ_GRAIN times stronger\n"
    "        _d = _d * (1 - _w) + _w * (env('COL_OBJ_GRAIN', 2.0) / env('ROOM_GRAIN', 1.0)) * _d / env('ROOM_FINE', 1.0); _m = _m * (1 - _w); _b = _b * (1 - _w)\n")
rep("if MODE == 'room':                    # the soft top light",
    "if MODE in ('room', 'column'):        # the soft top light")
rep("(FACES_ if MODE != 'room' else [])", "(FACES_ if MODE not in ('room', 'column') else [])")
rep("del STONE, tone\n",
    "if MODE == 'column':                  # the carving a little lighter than the wall (COL_LIFT), so it reads at the dark level\n"
    "    ALBEDO_RGB = ALBEDO_RGB * (1 + (env('COL_LIFT', 1.0) - 1) * smoothstep(-2 * px, 6 * px, EDGE))[..., None]\n"
    "del STONE, tone\n")
rep("def write_png(path, arr, bits=8):\n    \"\"\"arr: H x W (grey) or H x W x 3, values 0..1.\"\"\"\n",
    "COLBOX = None\n"
    "if MODE == 'column':                  # the column's box: its outline plus 64 px of wall, full height, even width\n"
    "    _c = np.nonzero((EDGE > -64 * px).any(0))[0]\n"
    "    _c = _c if len(_c) else np.array([0, W - 2])           # (nothing carved: the whole frame)\n"
    "    _x0 = int(_c[0]) // 2 * 2; _x1 = min(W, (int(_c[-1]) + 2) // 2 * 2)\n"
    "    COLBOX = (_x0, 0, _x1, H) if os.environ.get('COLUMN') != 'room' else (0, 0, W, H)   # (the room: the whole frame)\n"
    "def write_png(path, arr, bits=8):\n    \"\"\"arr: H x W (grey) or H x W x 3, values 0..1.\"\"\"\n"
    "    if COLBOX: arr = arr[COLBOX[1]:COLBOX[3], COLBOX[0]:COLBOX[2]]\n")
rep("'aspect': W / H, 'heightMin': HMIN, 'heightScale': HMAX - HMIN}, f, indent=2)",
    "'aspect': W / H, 'heightMin': HMIN, 'heightScale': HMAX - HMIN, **({'box': COLBOX} if COLBOX else {})}, f, indent=2)")
rep("r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 94\n",
    "if COLBOX:                            # (column: only its box is rendered)\n"
    "    r.use_border = True; r.use_crop_to_border = True\n"
    "    r.border_min_x, r.border_max_x = COLBOX[0] / W, COLBOX[2] / W\n"
    "    r.border_min_y, r.border_max_y = 1 - COLBOX[3] / H, 1 - COLBOX[1] / H\n"
    "r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 94\n")

rep("METAL_GRAIN = 0.25 ", "METAL_GRAIN = env('METAL_GRAIN', 0.25) ")   # (the room columns raise it: more stone grain in the metal)
# B2's NEAR rule, stone settings and light are kept as they are
for must in ("NEAR = smoothstep(-0.006, -0.001, EDGE)", "env('STONE_FINISH', 0.8)", "env('WALL_FINISH', 0.87)",
             "env('STONE_GRIME', 0.45)", "env('WHITE', 1.0)", "env('ALBEDO', 0.84)", "env('KEY', 1.32)",
             "env('SUN_ANGLE', 30)", "env('FILL', 0.59)", "env('SHADOW', 0) > 0"):
    assert must in s, must
for gone in ('POT_SCALE', 'Z_TOP', 'def pot(', ' pot(X', 'KEY_REPEATS'):
    assert gone not in s, gone
pathlib.Path('make_hero.py').write_text(s, encoding='utf-8')
print('make_hero.py written', hashlib.sha256(s.encode()).hexdigest()[:12])
