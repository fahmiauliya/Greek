# The story wall's meshed parts, modelled in Blender with the parts library (parts.py) at the story tile's scale and
# rendered straight down as height sprites (Cycles, CPU) into work/story/sprites/NAME.npz, like story_sprites.py's:
#   peony0..3   big peonies ~ 270 across: 5 rings of deep cupped, ruffled petals, a stamen dome
#   acanthus0..2 big curled acanthus fronds ~ 360 long, rolled tips standing proud
#   capital     an Ionic capital (egg-and-dart, volutes) ~ 230 wide, for the broken column's foot
#   bud0..1     closed buds ~ 100 long
# Run: blender -b -P mural3d/story_meshes.py
import os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.dirname(HERE)]
import bpy, numpy as np
import parts as P
try:
    from shade import clay
except ImportError:
    clay = lambda *a, **k: None

OUT = os.path.join(os.path.dirname(HERE), 'work', 'story', 'sprites'); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene
t0 = time.time()

def render_sprite(name, ob, pad=6, spp=8):
    """Render one prototype (in its own frame: x right, y down the wall, z out; the mesh is built in those coords and
    seen from +z, so Blender's bottom-up pixel rows run down the wall) to a sprite."""
    ob.users_collection[0].objects.unlink(ob); SC.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    bb = np.array([ob.matrix_world @ __import__('mathutils').Vector(c) for c in ob.evaluated_get(dg).bound_box])
    x0, y0 = np.floor(bb[:, :2].min(0)) - pad; x1, y1 = np.ceil(bb[:, :2].max(0)) + pad
    w, h = int(x1 - x0), int(y1 - y0)
    sc = SC; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.cycles.samples = spp; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False
    sc.cycles.max_bounces = 0; sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 1.0
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    if sc.world is None: sc.world = bpy.data.worlds.new('W')
    sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1)
    cam = bpy.data.objects.get('SCam')
    if cam is None:
        cd = bpy.data.cameras.new('SCam'); cd.type = 'ORTHO'; cam = bpy.data.objects.new('SCam', cd); SC.collection.objects.link(cam)
    cam.data.ortho_scale = max(w, h); cam.data.sensor_fit = 'AUTO'; cam.data.clip_start = 1; cam.data.clip_end = 5000
    cam.location = (x0 + w / 2, y0 + h / 2, 2000); cam.rotation_euler = (0, 0, 0); SC.camera = cam
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
    path = os.path.join(OUT, '_tmp.exr'); sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(path, check_existing=False)
    px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px); bpy.data.images.remove(img); os.remove(path)
    px = px.reshape(h, w, 4)                    # (row 0 = bottom of the image = low y = the top of the part)
    hgt, m = px[..., 0].copy(), np.clip(px[..., 1], 0, 1)
    hgt = np.clip(hgt, 0, None)
    np.savez(os.path.join(OUT, name + '.npz'), h=hgt.astype(np.float16), m=m.astype(np.float16), origin=np.array([x0, y0]))
    clay(hgt, os.path.join(OUT, name + '_clay.png'))
    bpy.data.objects.remove(ob)
    print('[%5.1fs] %s %dx%d zmax %.0f' % (time.time() - t0, name, w, h, hgt.max()), flush=True)

ONLY = os.environ.get('ONLY_V4')
rng = np.random.default_rng(31)
for i in range(0 if ONLY else 4):
    ob = P.peony('peony%d' % i, R=135, rings=5, petals=int(rng.integers(6, 8)), zc=74, seed=900 + i)
    render_sprite('peony%d' % i, ob)
for i in range(0 if ONLY else 3):
    ob = P.acanthus_leaf('acanthus%d' % i, L=360, aspect=rng.uniform(2.6, 3.0), lobes=int(rng.integers(5, 7)), teeth=4,
                         H=30, curl=rng.uniform(0.7, 0.95), bend=rng.uniform(0.3, 0.55), seed=950 + i, rise=0.3)
    render_sprite('acanthus%d' % i, ob)
if not ONLY: render_sprite('capital', P.capital('capital', w=230))
for i in range(0 if ONLY else 2):
    render_sprite('bud%d' % i, P.bud('bud%d' % i, L=100, seed=980 + i))
# v4: more fronds (tighter curls), smaller peonies, rosettes, a medallion, a bud
for i in range(3, 6):
    ob = P.acanthus_leaf('acanthus%d' % i, L=300, aspect=rng.uniform(2.4, 2.9), lobes=int(rng.integers(5, 7)), teeth=4,
                         H=30, curl=rng.uniform(0.9, 1.1), bend=rng.uniform(0.45, 0.7), seed=960 + i, rise=0.35)
    render_sprite('acanthus%d' % i, ob)
for i in range(4, 6):
    render_sprite('peony%d' % i, P.peony('peony%d' % i, R=95, rings=4, petals=int(rng.integers(6, 8)), zc=62, seed=910 + i))
for i in range(2):
    render_sprite('rosette%d' % i, P.daisy('rosette%d' % i, R=60, petals=int(rng.integers(14, 20)), zc=30, seed=930 + i))
render_sprite('medallion', P.medallion('medallion', R=100, seed=940))
render_sprite('bud2', P.bud('bud2', L=110, seed=985))
print('done', round(time.time() - t0, 1))
