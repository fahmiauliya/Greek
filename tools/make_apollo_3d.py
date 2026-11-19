# The contact section's Apollo panel (fahmi's pair-1, right panel; tools/ref/athena/ref-apollo.png, 503 x 1536 ref px),
# as one height field in the hero's way, the same as Athena's (make_athena_3d.py): his head (curls, face, neck) from
# depth of the carving (make_face_depth.py apollo ...), everything else modelled: the arch and the small fluted pillar
# at the top right, the cloak falling across from his shoulder, big acanthus fronds climbing the left and filling the
# foot, three flowers. He looks inward (left).
# Run (Blender, headless):  blender -b -P make_apollo_3d.py -- OUT_DIR [clay_w]
import math, os, sys, time
import numpy as np
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from carve_lib import Canvas, spline, seg_dist, poly_inside, waves, render_clay, head_from_depth, arch

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else 'out/apollo'); CLAY = int(argv[1]) if len(argv) > 1 else 1200
os.makedirs(OUT, exist_ok=True)
t0 = time.time()
RW, RH = 500, 1500
C = Canvas(RW, RH, S=1.5, seed=31)
X, Y = C.X, C.Y
C.Hf += (1.2 * waves(14, 1 / 90, 1 / 18, 4)(X, Y)).astype(np.float32)

# the arch (top right) and the small fluted pillar under it
arch(C, 520, 330, 230, 290, math.radians(175), math.radians(272))
C.drum(390, 385, 60, 150, ang=0.0, flutes=14, seed=1)
sl = C.box(320, 255, 460, 300); C.put(sl, np.where((X[sl] > 322) & (X[sl] < 458), 30.0 + 4 * ((Y[sl] - 255) < 14), 0), 3)

# acanthus: big fronds from the top centre, down the left side, and the foot
C.stem([(250, 0), (190, 120), (150, 260), (120, 430)], 6, 4, 6, L=(150, 230), W=(50, 72), scroll=30)
C.stem([(40, 380), (90, 520), (60, 700), (130, 860)], 6, 4, 6, L=(130, 210), W=(46, 66), side0=-1, scroll=26)
C.stem([(0, 1500), (90, 1380), (150, 1250), (120, 1120)], 7, 4, 6, L=(150, 240), W=(52, 76), scroll=30)
C.stem([(500, 1500), (380, 1450), (260, 1380), (200, 1280)], 6, 4, 6, L=(130, 220), W=(48, 70), side0=-1, scroll=28)
C.stem([(330, 0), (330, 100), (300, 200)], 5, 3, 3, L=(110, 160), W=(40, 58))

# the head (depth from his carving): curls, face, neck
hd = np.load(os.path.join(OUT, 'apollo-head-depth.npy')).astype(np.float32)
head_from_depth(C, hd, (180, 430, 503, 880), cut=0.32, zmax=74, fade=(30, 30, 0, 45))

# the cloak: across the chest from the left shoulder, falling to the lower right, deep folds
CLOAK = [(200, 830), (300, 800), (420, 840), (500, 880), (500, 1110), (430, 1090), (330, 1010), (240, 950), (190, 900)]
sl = C.box(180, 780, 500, 1120)
inb = poly_inside(X[sl], Y[sl], CLOAK)
u = (X[sl] - 200) * 0.75 + (Y[sl] - 830) * 0.66; v = -(X[sl] - 200) * 0.66 + (Y[sl] - 830) * 0.75
c = np.cos(v / 9 + 1.2 * waves(5, 1 / 120, 1 / 45, 6)(X[sl], Y[sl]))
fold = (0.5 + 0.5 * c) ** 0.45 - 0.75 * np.exp(-((c + 1) / 0.12) ** 2)
pl = C.pillow(inb, 30, 0.5)
C.put(sl, np.where(inb, 30 + 34 * pl + 12 * fold * C.pillow(inb, 10, 0.7), 0), 5)   # (over the neck's end)

# flowers
C.flower(70, 320, 68, rings=2, petals=10, zc=40, seed=2)
C.flower(150, 1040, 110, rings=3, petals=9, zc=46, seed=3)
C.flower(380, 1225, 140, rings=3, petals=9, zc=48, seed=4)

H = np.maximum(C.Hf, -4.0).astype(np.float32)
np.save(os.path.join(OUT, 'apollo-height.npy'), H); np.save(os.path.join(OUT, 'apollo-mask.npy'), np.clip(C.M, 0, 1).astype(np.float32))
print('APOLLO field %s: max %.1f px, %.1f s' % (H.shape, H.max(), time.time() - t0))
if CLAY:
    render_clay(H, os.path.join(OUT, 'apollo-clay.png'), RW, RH, CLAY // 3)
    print('clay written; compare with ref/athena/ref-apollo.png')
