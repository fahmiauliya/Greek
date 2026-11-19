# Each figure alone, rendered as a height field in its reference panel's px (compare with the panel).
# Run: blender -b -P mural3d/test_figs.py -- OUT_DIR [name ...]
import os, sys, time
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.dirname(os.path.abspath(__file__)))]
import bpy, numpy as np
argv = sys.argv[sys.argv.index('--') + 1:]
out = argv[0]; names = argv[1:] or ['athena1', 'apollo1', 'athena2', 'apollo2', 'foliage']
os.makedirs(out, exist_ok=True)
for n in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import importlib, parts, figures; importlib.reload(parts); importlib.reload(figures)
    t0 = time.time()
    ob, box = figures.ALL[n]()
    ob.users_collection[0].objects.unlink(ob); bpy.context.scene.collection.objects.link(ob)
    ob.scale = (1, -1, 1)
    x0, y0 = box['left'] - 20, box['top'] - 20
    size = max(box['right'] - box['left'], box['bottom'] - box['top']) + 40
    H, M = parts.render_heights(x0, y0, size, int(size), samples=4, path=os.path.join(out, n + '.exr'))
    np.save(os.path.join(out, n + '.npy'), H)
    print(n, 'done', round(time.time() - t0, 1), 's, max', H.max(), 'box', x0, y0, size)
