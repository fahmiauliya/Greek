# A sheet of the parts library, rendered as a height field and shown as clay (to check each part's shape).
# Run: blender -b -P mural3d/test_parts.py -- OUT.png
import os, sys, math, time
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import bpy, numpy as np
import parts as P
try:
    from shade import clay
except ImportError: clay = None

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/parts.png'
bpy.ops.wm.read_factory_settings(use_empty=True)
t0 = time.time()
sc = bpy.context.scene
W = 1600
# the wall
wall = P.mesh_from('Wall', [(-50, 50, 0), (W + 50, 50, 0), (W + 50, -W - 50, 0), (-50, -W - 50, 0)], [(0, 1, 2, 3)])
wo = bpy.data.objects.new('Wall', wall); wall.materials.append(P.mat('WallM', 0.0)); sc.collection.objects.link(wo)
leaves = [P.acanthus_leaf('leaf%d' % i, L=225, aspect=a, lobes=lo, teeth=te, curl=c, bend=b, seed=i)
          for i, (a, lo, te, c, b) in enumerate([(3.6, 6, 4, 0.8, 0.3), (4.2, 7, 3, 0.6, -0.4), (3.2, 5, 4, 1.0, 0.5), (4.6, 6, 5, 0.4, 0.15)])]
print('leaves', round(time.time() - t0, 1))
for i, lf in enumerate(leaves):
    P.place(lf, 60, 80 + i * 110, ang=0.0)
    P.place(lf, 360, 80 + i * 110, ang=-0.5, scale=1.3)
pe = P.peony('peony', R=140, rings=4, petals=7, seed=3); P.place(pe, 820, 200)
pe2 = P.peony('peony2', R=110, rings=3, petals=6, seed=5); P.place(pe2, 1150, 180)
da = P.daisy('daisy', R=60, petals=18, seed=1); P.place(da, 1420, 140)
bu = P.bud('bud', L=70); P.place(bu, 1380, 300, ang=-1.0)
print('flowers', round(time.time() - t0, 1))
ca = P.capital('cap', w=170); P.place(ca, 200, 560)
sh = P.shaft('shaft', r=60, length=420, broken=(0, 24)); P.place(sh, 200, 830)
dr = P.shaft('drum', r=56, length=220, broken=(20, 26), seed=4); P.place(dr, 470, 760, ang=1.1)
ar = P.arch('arch', R=230, band=55); P.place(ar, 900, 820)
co = P.cornice('cornice', L=480, h=140); P.place(co, 1050, 980)
me = P.medallion('med', R=95); P.place(me, 1420, 600)
print('architecture', round(time.time() - t0, 1))
H, M = P.render_heights(0, 0, W, W, samples=4, path='/private/tmp/claude-502/m3/parts_h.exr')
print('render', round(time.time() - t0, 1), 'h', H.min(), H.max())
np.save(out.replace('.png', '.npy'), H)
if clay: clay(H, out)
print('done', round(time.time() - t0, 1))
