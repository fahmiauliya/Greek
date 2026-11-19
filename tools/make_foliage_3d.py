# The contact section's foliage panel (fahmi's foliage.png, 1024 x 1536 ref px), one height field in the hero's way
# as Athena's and Apollo's: the face in profile at the top right (looking left, inward) from depth of his carving
# (make_face_depth.py foliage ...), everything else modelled: the Ionic column with its volute at the top left and a
# second shaft low at the left, the big layered flower, a bud and a half-cut flower at the right edge, the broken
# cornice at the bottom right, and deep acanthus fronds filling the rest.
# Run (Blender, headless):  blender -b -P make_foliage_3d.py -- OUT_DIR [clay_w]
import math, os, sys, time
import numpy as np
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
from carve_lib import Canvas, waves, render_clay, head_from_depth

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else 'out/foliage'); CLAY = int(argv[1]) if len(argv) > 1 else 1200
os.makedirs(OUT, exist_ok=True)
t0 = time.time()
RW, RH = 1024, 1536
C = Canvas(RW, RH, S=1.0, seed=41)
X, Y = C.X, C.Y
C.Hf += (1.2 * waves(14, 1 / 90, 1 / 18, 5)(X, Y)).astype(np.float32)
# columns
C.drum(70, 390, 85, 330, ang=0.0, flutes=16, broken=(0, 26), seed=1)
C.capital(110, 70, w=300)
C.drum(30, 1260, 70, 480, ang=0.0, flutes=14, broken=(24, 0), seed=2)
# acanthus fronds
C.stem([(200, 520), (300, 380), (330, 220), (430, 60)], 8, 4, 6, L=(200, 320), W=(60, 90), scroll=40)
C.stem([(560, 200), (500, 330), (430, 470), (420, 640)], 7, 4, 5, L=(180, 280), W=(56, 84), side0=-1, scroll=36)
C.stem([(700, 760), (560, 840), (420, 980), (330, 1120)], 8, 4, 6, L=(200, 320), W=(60, 90), scroll=40)
C.stem([(140, 1536), (260, 1400), (420, 1300), (600, 1250)], 8, 4, 6, L=(200, 320), W=(60, 90), side0=-1, scroll=40)
C.stem([(1024, 760), (900, 860), (820, 1000), (760, 1150)], 7, 4, 5, L=(180, 280), W=(56, 84), scroll=36)
C.stem([(600, 1536), (520, 1450), (470, 1360)], 6, 4, 3, L=(160, 240), W=(50, 76))
C.stem([(880, 0), (800, 60), (700, 90)], 6, 3, 3, L=(150, 220), W=(46, 70), side0=-1)
# the face (depth from his carving)
hd = np.load(os.path.join(OUT, 'foliage-head-depth.npy')).astype(np.float32)
head_from_depth(C, hd, (620, 80, 1024, 720), cut=0.34, zmax=76, fade=(40, 30, 0, 50))
# flowers and the cornice
C.flower(240, 830, 170, rings=3, petals=9, zc=50, seed=3)
C.flower(700, 1000, 60, rings=2, petals=8, zc=40, seed=4)
C.flower(985, 1180, 150, rings=3, petals=9, zc=48, seed=5)
sl = C.box(640, 1340, 1024, 1536)
vv = (Y[sl] - 1340) / 196
C.put(sl, np.where(X[sl] > 660 + 30 * np.sin(Y[sl] / 21), 30 + 8 * (vv < 0.18) - 3 * np.exp(-((vv - 0.3) / 0.02) ** 2), 0), 4)
H = np.maximum(C.Hf, -4.0).astype(np.float32)
np.save(os.path.join(OUT, 'foliage-height.npy'), H); np.save(os.path.join(OUT, 'foliage-mask.npy'), np.clip(C.M, 0, 1).astype(np.float32))
print('FOLIAGE field %s: max %.1f px, %.1f s' % (H.shape, H.max(), time.time() - t0))
if CLAY: render_clay(H, os.path.join(OUT, 'foliage-clay.png'), RW, RH, CLAY * 2 // 3)
