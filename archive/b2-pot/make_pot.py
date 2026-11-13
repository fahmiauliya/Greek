# Greek flower pot test scene for the plaster -> metal reveal.
# Builds a turned pot (gadroons on the lower bowl, Greek key band, rolled rim)
# on a seamless plaster studio sweep, then renders three aligned images from
# one camera: plaster.jpg, metal.jpg, mask.png.
#
# Run:  blender -b -P make_pot.py -- OUT_DIR [final|preview|quick]
#   or  python3 make_pot.py OUT_DIR [final|preview|quick]   (with the bpy module)
# final = 2880 x 1440, preview = 1440 x 720, quick = 720 x 360.
# Look settings can be overridden with environment variables (KEY, FILL, EXPO, ROUGH ...).

import bpy, math, sys, os, time
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0] if argv else 'renders')
MODE = argv[1] if len(argv) > 1 else 'final'          # final | preview | quick
PREVIEW = MODE in ('preview', 'quick')
os.makedirs(OUT, exist_ok=True)

RES = {'final': (2880, 1440), 'preview': (1440, 720), 'quick': (720, 360)}[MODE]
SAMPLES = {'final': {'plaster': 128, 'metal': 192}, 'preview': {'plaster': 48, 'metal': 64},
           'quick': {'plaster': 16, 'metal': 24}}[MODE]

PLASTER = (0.80, 0.79, 0.77)   # pot plaster, linear
WALL = (0.62, 0.61, 0.59)      # studio sweep, a touch darker than the pot

if not bpy.app.background:
    # the next line empties the scene, so never run this inside an open Blender session
    raise SystemExit('Run headless: blender -b -P make_pot.py -- OUT_DIR')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------------------------------------------------------------- pot shape

def profile():
    """(z, r) rings from the foot up to the rim, then down the inside wall."""
    pts = []
    def seg(z0, z1, f, n):
        for i in range(n):
            t = i / n
            z = z0 + (z1 - z0) * t
            pts.append((z, f(t)))
    # foot: flat base, round torus molding, small fillet
    seg(0.000, 0.012, lambda t: 0.205 + 0.005 * t, 4)
    seg(0.012, 0.075, lambda t: 0.21 + 0.028 * math.sin(math.pi * t), 26)
    seg(0.075, 0.095, lambda t: 0.205 - 0.03 * t, 8)
    # stem with a waist and a thin ring
    seg(0.095, 0.150, lambda t: 0.175 - 0.055 * math.sin(math.pi * t * 0.5), 18)
    seg(0.150, 0.170, lambda t: 0.12 + 0.018 * math.sin(math.pi * t), 10)
    # lower bowl (campana): opens from the stem to the shoulder
    seg(0.170, 0.560, lambda t: 0.125 + 0.245 * (1 - (1 - t) ** 2.2), 140)
    # shoulder bead
    seg(0.560, 0.585, lambda t: 0.370 + 0.012 * math.sin(math.pi * t), 12)
    # Greek key band: nearly straight, slight flare
    seg(0.585, 0.745, lambda t: 0.370 + 0.012 * t, 90)
    # bead above the band
    seg(0.745, 0.770, lambda t: 0.382 + 0.012 * math.sin(math.pi * t), 12)
    # flared neck up to the rolled rim
    seg(0.770, 0.860, lambda t: 0.382 + 0.075 * t ** 1.6, 40)
    # rolled lip (half round, outward)
    for i in range(24):
        a = -math.pi / 2 + math.pi * i / 23
        pts.append((0.875 + 0.016 * math.sin(a), 0.457 + 0.016 * math.cos(a)))
    # inside wall down to the soil
    seg(0.890, 0.835, lambda t: 0.440 - 0.03 * t, 12)
    seg(0.835, 0.835, lambda t: 0.410 * (1 - t), 30)
    pts.append((0.835, 0.0))
    return pts

def greek_key(width_units, height_units, px=24):
    """Running meander as a soft height map. Period 8 units, stroke 1 unit."""
    W, H = width_units * px, height_units * px
    m = np.zeros((H, W), np.float32)
    def bar(x0, y0, x1, y1):  # axis aligned stroke between grid points, y up
        xa, xb = sorted((x0, x1)); ya, yb = sorted((y0, y1))
        c0, c1 = int(xa * px), int((xb + 1) * px)
        r0, r1 = int(ya * px), int((yb + 1) * px)
        for c in range(c0, c1):
            m[H - min(r1, H):H - r0, c % W] = 1.0
    for u in range(0, width_units, 8):
        o = u
        bar(o + 0, 1, o + 8, 1)      # running baseline
        bar(o + 0, 1, o + 0, 7)      # up
        bar(o + 0, 7, o + 6, 7)      # across the top
        bar(o + 6, 7, o + 6, 3)      # down
        bar(o + 2, 3, o + 6, 3)      # back
        bar(o + 2, 3, o + 2, 5)      # up into the spiral
        bar(o + 2, 5, o + 4, 5)      # end
    # soften so it reads as a carved relief with rounded edges
    k = max(1, px // 5)
    for axis in (0, 1):
        acc = np.zeros_like(m)
        for d in range(-k, k + 1):
            acc += np.roll(m, d, axis=axis)
        m = acc / (2 * k + 1)
    return m

KEY_REPEATS = 14
KEY = greek_key(8 * KEY_REPEATS, 9)

def sample_key(u, v):
    """u in [0,1) around the pot, v in [0,1] up the band."""
    H, W = KEY.shape
    x = u * W
    y = (1 - v) * (H - 1)
    x0 = int(math.floor(x)) % W; x1 = (x0 + 1) % W; fx = x - math.floor(x)
    y0 = int(math.floor(y)); y1 = min(y0 + 1, H - 1); fy = y - y0
    a = KEY[y0, x0] * (1 - fx) + KEY[y0, x1] * fx
    b = KEY[y1, x0] * (1 - fx) + KEY[y1, x1] * fx
    return a * (1 - fy) + b * fy

def smooth_window(z, z0, z1, ramp):
    if z <= z0 or z >= z1: return 0.0
    a = min(1.0, (z - z0) / ramp, (z1 - z) / ramp)
    return a * a * (3 - 2 * a)

def build_pot(steps=1440):
    prof = profile()
    verts, faces = [], []
    LOBES = 24
    for (z, r) in prof:
        for j in range(steps):
            th = 2 * math.pi * j / steps
            rr = r
            if r > 0:
                # gadroons on the lower bowl: convex lobes that fade out at both ends
                w = smooth_window(z, 0.20, 0.545, 0.06)
                if w:
                    lobe = abs(math.cos(LOBES * th / 2))
                    rr += 0.016 * w * (lobe ** 0.6) * (0.35 + 0.65 * (z - 0.2) / 0.345)
                # Greek key band, raised
                if 0.597 <= z <= 0.733:
                    v = (z - 0.597) / (0.733 - 0.597)
                    rr += 0.0075 * sample_key(j / steps, v)
            verts.append((rr * math.cos(th), rr * math.sin(th), z))
    n = len(prof)
    for i in range(n - 1):
        for j in range(steps):
            a = i * steps + j; b = i * steps + (j + 1) % steps
            c = (i + 1) * steps + (j + 1) % steps; d = (i + 1) * steps + j
            faces.append((a, b, c, d))
    # close the bottom
    faces.append(tuple(range(steps - 1, -1, -1)))
    me = bpy.data.meshes.new('pot')
    me.from_pydata(verts, [], faces)
    me.validate()
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new('Pot', me)
    scene.collection.objects.link(ob)
    return ob

t0 = time.time()
pot = build_pot({'final': 1440, 'preview': 720, 'quick': 480}[MODE])
pot.pass_index = 1
print('pot built', len(pot.data.vertices), 'verts', round(time.time() - t0, 1), 's')

# ---------------------------------------------------------------- studio sweep

def build_sweep():
    pts = []
    for i in range(20): pts.append((-4.0 + 4.6 * i / 19, 0.0))          # floor to y=0.6
    R = 0.9
    for i in range(1, 25):                                               # cove
        a = math.pi / 2 * i / 24
        pts.append((0.6 + R * math.sin(a), R - R * math.cos(a)))
    for i in range(1, 12): pts.append((0.6 + R, R + 4.0 * i / 11))      # wall
    verts, faces = [], []
    xs = (-6.0, 6.0)
    for (y, z) in pts:
        for x in xs: verts.append((x, y, z))
    for i in range(len(pts) - 1):
        faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me = bpy.data.meshes.new('sweep'); me.from_pydata(verts, [], faces)
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new('Sweep', me); scene.collection.objects.link(ob)
    return ob

sweep = build_sweep()

# ---------------------------------------------------------------- materials

def principled(name, color, rough, metallic=0.0, spec=0.5):
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    b = mat.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metallic
    b.inputs['Specular IOR Level'].default_value = spec
    return mat

def plaster_mat(name, color):
    mat = principled(name, color, 0.85, spec=0.15)
    nt = mat.node_tree; b = nt.nodes['Principled BSDF']
    # fine plaster grain
    tex = nt.nodes.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = 900
    tex.inputs['Detail'].default_value = 6
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.04
    nt.links.new(tex.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return mat

M_POT_PLASTER = plaster_mat('PotPlaster', PLASTER)
M_WALL = plaster_mat('Wall', WALL)
MB = float(os.environ.get('METAL_BASE', 0.70))
M_POT_METAL = principled('PotMetal', (MB, MB, MB * 1.01), float(os.environ.get('ROUGH', 0.28)), metallic=1.0)
sweep.data.materials.append(M_WALL)
pot.data.materials.append(M_POT_PLASTER)

# ---------------------------------------------------------------- lights

def sun(name, direction_to_light, strength, angle_deg):
    l = bpy.data.lights.new(name, 'SUN'); l.energy = strength; l.angle = math.radians(angle_deg)
    o = bpy.data.objects.new(name, l); scene.collection.objects.link(o)
    d = -np.array(direction_to_light, float); d /= np.linalg.norm(d)   # direction light travels
    o.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(-d[0], d[1]))
    return o

KEY_STRENGTH = float(os.environ.get('KEY', 3.4))
FILL_GREY = float(os.environ.get('FILL', 0.32))
key = sun('Key', (-1.0, -1.1, float(os.environ.get('SUN_Z', 1.6))), KEY_STRENGTH, float(os.environ.get('SUN_ANGLE', 18)))   # from the top-left, in front

def strip(name, loc, sx, sy, strength):
    """Emissive softbox seen only in reflections, so the plaster render is unchanged."""
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc)
    o = bpy.context.active_object; o.name = name
    o.scale = (sx, sy, 1)
    d = np.array((0, 0, 0.45)) - np.array(loc)
    o.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(-d[0], d[1]))
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = strength
    nt.links.new(em.outputs['Emission'], nt.nodes['Material Output'].inputs['Surface'])
    o.data.materials.append(m)
    o.visible_camera = False; o.visible_diffuse = False; o.visible_shadow = False
    o.visible_transmission = False; o.visible_volume_scatter = False
    return o

strip('StripLeft', (-2.2, -2.2, 0.9), 0.5, 3.2, 9)
strip('StripTop', (-0.6, -1.6, 3.2), 3.0, 0.7, 7)
strip('StripRight', (2.6, -0.8, 0.8), 0.25, 3.0, 5)

# world: soft grey fill for diffuse, a dark studio for reflections
world = bpy.data.worlds.new('World'); scene.world = world; world.use_nodes = True
wn = world.node_tree; bg = wn.nodes['Background']
lp = wn.nodes.new('ShaderNodeLightPath')
mix = wn.nodes.new('ShaderNodeMixRGB')
mix.inputs['Color1'].default_value = (FILL_GREY, FILL_GREY, FILL_GREY, 1)
# reflections: dark studio, a little lighter overhead than below
tc = wn.nodes.new('ShaderNodeTexCoord'); sep = wn.nodes.new('ShaderNodeSeparateXYZ')
ramp = wn.nodes.new('ShaderNodeValToRGB')
GB = float(os.environ.get('GLOSS_BOT', 0.07)); GT = float(os.environ.get('GLOSS_TOP', 0.35))
ramp.color_ramp.elements[0].position = float(os.environ.get('GP0', 0.30)); ramp.color_ramp.elements[0].color = (GB, GB, GB * 1.03, 1)
ramp.color_ramp.elements[1].position = float(os.environ.get('GP1', 0.85)); ramp.color_ramp.elements[1].color = (GT, GT, GT * 1.03, 1)
mr = wn.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1.0
wn.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
wn.links.new(sep.outputs['Z'], mr.inputs['Value'])
wn.links.new(mr.outputs['Result'], ramp.inputs['Fac'])
wn.links.new(ramp.outputs['Color'], mix.inputs['Color2'])
wn.links.new(lp.outputs['Is Glossy Ray'], mix.inputs['Fac'])
wn.links.new(mix.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 1.0

# ---------------------------------------------------------------- camera

cam_data = bpy.data.cameras.new('Cam'); cam_data.lens = 85; cam_data.sensor_fit = 'HORIZONTAL'
cam = bpy.data.objects.new('Cam', cam_data); scene.collection.objects.link(cam)
cam.location = (0, -6.2, 0.62)
look = np.array((0, 0, 0.44)) - np.array(cam.location)
cam.rotation_euler = (math.atan2(math.hypot(look[0], look[1]), -look[2]), 0, 0)
scene.camera = cam

# ---------------------------------------------------------------- render setup

r = scene.render
r.engine = 'CYCLES'
scene.cycles.device = 'CPU'
r.resolution_x, r.resolution_y = RES
r.resolution_percentage = 100
scene.cycles.use_denoising = True
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'None'
scene.view_settings.exposure = float(os.environ.get('EXPO', 0.3))
scene.cycles.max_bounces = 6
scene.cycles.glossy_bounces = 4

def render(name, samples, fmt='JPEG'):
    scene.cycles.samples = samples
    r.image_settings.file_format = fmt
    if fmt == 'JPEG': r.image_settings.quality = 92
    else: r.image_settings.color_mode = 'BW'
    r.filepath = os.path.join(OUT, name)
    t = time.time(); bpy.ops.render.render(write_still=True)
    print('rendered', name, round(time.time() - t, 1), 's')

pot.data.materials[0] = M_POT_PLASTER
render('plaster.jpg', SAMPLES['plaster'])
pot.data.materials[0] = M_POT_METAL
sweep.visible_glossy = os.environ.get('SWEEP_REFL', '0') == '1'
render('metal.jpg', SAMPLES['metal'])
sweep.visible_glossy = True

# mask: pot white, everything else black, hard edge with plain AA
white = bpy.data.materials.new('MaskWhite'); white.use_nodes = True
nt = white.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (1, 1, 1, 1)
nt.links.new(em.outputs['Emission'], nt.nodes['Material Output'].inputs['Surface'])
black = bpy.data.materials.new('MaskBlack'); black.use_nodes = True
nt = black.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (0, 0, 0, 1)
nt.links.new(em.outputs['Emission'], nt.nodes['Material Output'].inputs['Surface'])
pot.data.materials[0] = white
sweep.data.materials[0] = black
scene.view_settings.view_transform = 'Standard'
scene.cycles.use_denoising = False
render('mask.png', 16, fmt='PNG')
print('done', OUT)
