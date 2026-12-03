# Greek magnifier rim render (Dec 2), from the Φ coin's render_front.py: the rim's height field (make_lens.py) as a real
# mesh in the same grey metal, a glass dome in its middle (only its reflections are drawn, the rest stays see-through)
# and a shadow catcher under it. Old notes of the coin script follow.
# Φ coin render, round 3 (Dec 2): MODE front = straight-on, ortho, coin lying on a shadow-catcher wall.
# FRAMEW x FRAMEH frame (px at 1x), coin centre CX, CY and diameter DIA (px at 1x); RES = output width.
# Colours: FIELD (field grey, overrides PAT), POL (Φ + rim grey).
# Φ coin render (Dec 2): the height field (make_phi_coin.py) as a real mesh, silver with a darker field,
# one soft key light top-left like the Skills coins. Env: SRC dir, OUT png, RES, SPP, STEP (mesh stride),
# MODE favicon|banner, PAT (field darkness 0..1), EXPO
import os, math, numpy as np, bpy
E = lambda k, d: os.environ.get(k, d)
SRC, OUT = E('SRC', 'out'), E('OUT', 'coin.png')
RES, SPP, STEP = int(E('RES', 512)), int(E('SPP', 64)), int(E('STEP', 2))
MODE, PAT, EXPO = E('MODE', 'favicon'), float(E('PAT', 0.55)), float(E('EXPO', 0.0))
ZK = float(E('ZK', 1.0))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
h = np.load(os.path.join(SRC, 'lens-height.npy'))[::STEP, ::STEP]
GH = h.shape[0]; c = (GH - 1) / 2; s = 0.001 * STEP; R = 580.0 / STEP; RG = 0.715 * R
yy, xx = np.mgrid[0:GH, 0:GH]
Dg = R - np.hypot(yy - c, xx - c)
rr = np.hypot(yy - c, xx - c); ins = (Dg > -0.5) & (rr > RG - 0.5)
idx = -np.ones((GH, GH), np.int64); idx[ins] = np.arange(ins.sum())
vx = (xx[ins] - c) * s; vy = (c - yy[ins]) * s; vz = np.maximum(h[ins], 0) * 0.001 * ZK
q = ins[:-1, :-1] & ins[1:, :-1] & ins[1:, 1:] & ins[:-1, 1:]
a, b, cc, d = idx[:-1, :-1][q], idx[1:, :-1][q], idx[1:, 1:][q], idx[:-1, 1:][q]
faces = np.stack([a, b, cc, d], 1)
me = bpy.data.meshes.new('coin'); nv, nf = len(vx), len(faces)
me.vertices.add(nv); me.vertices.foreach_set('co', np.stack([vx, vy, vz], 1).astype(np.float32).ravel())
me.loops.add(nf * 4); me.loops.foreach_set('vertex_index', faces.astype(np.int32).ravel())
me.polygons.add(nf); me.polygons.foreach_set('loop_start', (np.arange(nf) * 4).astype(np.int32)); me.polygons.foreach_set('loop_total', np.full(nf, 4, np.int32))
me.update(calc_edges=True); me.validate()
uv = me.uv_layers.new(name='UV')
lv = faces.ravel(); col = np.concatenate([xx[ins]])[lv]; row = np.concatenate([yy[ins]])[lv]
uv.data.foreach_set('uv', np.stack([col / (GH - 1), 1 - row / (GH - 1)], 1).astype(np.float32).ravel())
me.polygons.foreach_set('use_smooth', np.ones(nf, bool))
coin = bpy.data.objects.new('coin', me); sc.collection.objects.link(coin)
T = float(E('THICK', 0.02))
# material
m = bpy.data.materials.new('silver'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
bsdf = N['Principled BSDF']; bsdf.inputs['Metallic'].default_value = 1.0
tex = N.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(os.path.abspath(os.path.join(SRC, 'lens-polish.png'))); tex.image.colorspace_settings.name = 'Non-Color'
uvn = N.new('ShaderNodeUVMap'); uvn.uv_map = 'UV'; L.new(uvn.outputs[0], tex.inputs[0])
ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.03
fieldc = (float(E('FIELD', 0.80 - 0.80 * PAT)),) * 3
mixc = N.new('ShaderNodeMix'); mixc.data_type = 'RGBA'
mixc.inputs[6].default_value = (*fieldc, 1); _p = float(E('POL', 0.86)); mixc.inputs[7].default_value = (_p, _p, _p * 0.99, 1)
L.new(tex.outputs['Color'], mixc.inputs[0])
mulc = N.new('ShaderNodeMix'); mulc.data_type = 'RGBA'; mulc.blend_type = 'MULTIPLY'; mulc.inputs[0].default_value = 0.85
L.new(mixc.outputs[2], mulc.inputs[6]); L.new(ao.outputs['AO'], mulc.inputs[7])
dtex = N.new('ShaderNodeTexImage'); dtex.image = bpy.data.images.load(os.path.abspath(os.path.join(SRC, 'lens-dirt.png'))); dtex.image.colorspace_settings.name = 'Non-Color'
L.new(uvn.outputs[0], dtex.inputs[0])
dmul = N.new('ShaderNodeMix'); dmul.data_type = 'RGBA'; dmul.blend_type = 'MULTIPLY'
L.new(dtex.outputs['Color'], dmul.inputs[0]); dk = float(E('DIRT', 0.35)); dmul.inputs[7].default_value = (dk, dk, dk, 1)
L.new(mulc.outputs[2], dmul.inputs[6]); L.new(dmul.outputs[2], bsdf.inputs['Base Color'])
drr = N.new('ShaderNodeMath'); drr.operation = 'MULTIPLY_ADD'; drr.inputs[1].default_value = 0.25
mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = float(E('RF', 0.6)); mr.inputs['To Max'].default_value = float(E('RP', 0.34))
L.new(dtex.outputs['Color'], drr.inputs[0]); L.new(mr.outputs[0], drr.inputs[2])
L.new(tex.outputs['Color'], mr.inputs['Value'])
nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1500; nz.inputs['Detail'].default_value = 4
bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = float(E('BUMP', 0.03)); bump.inputs['Distance'].default_value = 0.0004
L.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
NS2 = float(E('NS2', 0))
if NS2 > 0:   # a coarser mottle (the Skills coins' honed, pitted silver) added to the fine grain
    nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = NS2; nz2.inputs['Detail'].default_value = 6; nz2.inputs['Roughness'].default_value = 0.6
    add = N.new('ShaderNodeMath'); add.operation = 'MULTIPLY_ADD'; add.inputs[1].default_value = float(E('N2W', 1.0))
    L.new(nz2.outputs['Fac'], add.inputs[0]); L.new(nz.outputs['Fac'], add.inputs[2]); L.new(add.outputs[0], bump.inputs['Height'])
else:
    L.new(nz.outputs['Fac'], bump.inputs['Height'])
L.new(drr.outputs[0], bsdf.inputs['Roughness'])
coin.data.materials.append(m)
# the glass: a shallow dome over the hole; mostly see-through (Transparent), its Fresnel share a smooth mirror
GLASS = E('GLASS', '1') == '1'
if GLASS:
    n = 256; rg = (RG + 1.5) * s; sag = float(E('SAG', 14)) * 0.001; z0 = float(E('GZ', 8)) * 0.001
    gy, gx = np.mgrid[0:n, 0:n].astype(np.float32); gx = (gx / (n - 1) * 2 - 1) * rg; gy = (gy / (n - 1) * 2 - 1) * rg
    gr = np.hypot(gx, gy); gin = gr <= rg * 1.0001
    gidx = -np.ones((n, n), np.int64); gidx[gin] = np.arange(gin.sum())
    gz = z0 + sag * np.clip(1 - (gr / rg) ** 2, 0, 1)
    gq = gin[:-1, :-1] & gin[1:, :-1] & gin[1:, 1:] & gin[:-1, 1:]
    gf = np.stack([gidx[:-1, :-1][gq], gidx[:-1, 1:][gq], gidx[1:, 1:][gq], gidx[1:, :-1][gq]], 1)
    gm = bpy.data.meshes.new('glass'); gm.vertices.add(int(gin.sum())); gm.vertices.foreach_set('co', np.stack([gx[gin], gy[gin], gz[gin]], 1).astype(np.float32).ravel())
    gm.loops.add(len(gf) * 4); gm.loops.foreach_set('vertex_index', gf.astype(np.int32).ravel())
    gm.polygons.add(len(gf)); gm.polygons.foreach_set('loop_start', (np.arange(len(gf)) * 4).astype(np.int32)); gm.polygons.foreach_set('loop_total', np.full(len(gf), 4, np.int32))
    gm.update(calc_edges=True); gm.validate(); gm.polygons.foreach_set('use_smooth', np.ones(len(gf), bool))
    glass = bpy.data.objects.new('glass', gm); sc.collection.objects.link(glass)
    gmat = bpy.data.materials.new('glass'); gmat.use_nodes = True; gn = gmat.node_tree.nodes; gl = gmat.node_tree.links
    for k in list(gn):
        if k.type != 'OUTPUT_MATERIAL': gn.remove(k)
    tr = gn.new('ShaderNodeBsdfTransparent'); gls = gn.new('ShaderNodeBsdfGlossy'); gls.inputs['Roughness'].default_value = float(E('GROUGH', 0.06))
    fr = gn.new('ShaderNodeFresnel'); fr.inputs['IOR'].default_value = float(E('GIOR', 1.5))
    fm = gn.new('ShaderNodeMath'); fm.operation = 'MULTIPLY'; fm.inputs[1].default_value = float(E('GREF', 1.0)); fm.use_clamp = True
    gl.new(fr.outputs[0], fm.inputs[0])
    mx = gn.new('ShaderNodeMixShader'); gl.new(fm.outputs[0], mx.inputs[0]); gl.new(tr.outputs[0], mx.inputs[1]); gl.new(gls.outputs[0], mx.inputs[2])
    gl.new(mx.outputs[0], gn['Material Output'].inputs['Surface'])
    glass.data.materials.append(gmat)
    glass.visible_shadow = False
# world + lights
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs['Strength'].default_value = 1.0
grad = w.node_tree.nodes.new('ShaderNodeTexGradient'); grad.gradient_type = 'LINEAR'
tc = w.node_tree.nodes.new('ShaderNodeTexCoord'); mp = w.node_tree.nodes.new('ShaderNodeMapping')
mp.inputs['Rotation'].default_value = (0, math.radians(-90), math.radians(-45))
ramp = w.node_tree.nodes.new('ShaderNodeValToRGB')
g0 = float(E('W0', 0.02)); g1 = float(E('W1', 0.22)); ramp.color_ramp.elements[0].color = (g0, g0, g0, 1); ramp.color_ramp.elements[1].color = (g1, g1, g1, 1)
wl = w.node_tree.links
wl.new(tc.outputs['Generated'], mp.inputs[0]); wl.new(mp.outputs[0], grad.inputs[0]); wl.new(grad.outputs['Fac'], ramp.inputs[0]); wl.new(ramp.outputs[0], bg.inputs['Color'])
def area(name, loc, size, power, color=(1, 1, 1)):
    ld = bpy.data.lights.new(name, 'AREA'); ld.size = size; ld.energy = power; ld.color = color
    o = bpy.data.objects.new(name, ld); sc.collection.objects.link(o); o.location = loc
    dvec = np.array([float(E('AIMX', 0)), 0, 0]) - np.array(loc, float); dvec /= np.linalg.norm(dvec)
    o.rotation_euler = (np.array(loc) * 0).tolist(); o.rotation_mode = 'QUATERNION'
    from mathutils import Vector
    o.rotation_quaternion = Vector(dvec.tolist()).to_track_quat('-Z', 'Y')
    return o
KEY = float(E('KEY', 650)); FILL = float(E('FILL', 60))
area('key', (float(E('KX', -2.2)), float(E('KY', 2.2)), float(E('KZ', 2.6))), float(E('KS', 2.2)), KEY)
area('fill', (float(E('FLX', 2.6)), float(E('FLY', -1.4)), float(E('FLZ', 1.6))), 3.0, FILL)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
FRONT = float(E('FRONT', 0))
if FRONT > 0: area('front', (float(E('FX', 0.6)), float(E('FY', 1.6)), float(E('FZ', 4.5))), float(E('FS', 2.5)), FRONT)
if MODE == 'icon':
    coin.rotation_euler = (math.radians(float(E('TILTX', -14))), math.radians(float(E('TILTY', 12))), 0)
    cam.data.type = 'PERSP'; cam.data.lens = float(E('LENS', 100)); fov = 2 * math.atan(18 / cam.data.lens)
    dist = (2 * R * s / float(E('FILLFRAC', 0.92))) / 2 / math.tan(fov / 2); cam.location = (0, 0, dist + 0.02)
    sc.render.resolution_x = sc.render.resolution_y = RES
if MODE == 'banner':
    # the coin leaning off a wall (z = 0, a shadow catcher), seen straight on; frame = the banner (RES x RES*630/1200)
    coin.rotation_euler = (math.radians(float(E('TILTX', 8))), math.radians(float(E('TILTY', 28))), math.radians(float(E('SPIN', -6))))
    bpy.context.view_layer.update()
    coin.location = (0.0, 0.0, 0.0)
    bpy.context.view_layer.update()
    co = np.empty(len(coin.data.vertices) * 3, np.float32); coin.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)[::7]
    co = np.concatenate([co, np.c_[co[:, :2], np.full(len(co), -T)]])          # (the back face too)
    Mw = np.array(coin.matrix_world); zmin = float((co @ Mw[:3, :3].T + Mw[:3, 3])[:, 2].min())
    coin.location.z = -zmin + T + float(E('GAP', 0.02))
    bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, 0)); wall = bpy.context.active_object; wall.is_shadow_catcher = True
    FH = float(E('FH', 1.88)); FW = FH * 1200 / 630
    cam.data.type = 'PERSP'; cam.data.lens = float(E('LENS', 50)); cam.data.sensor_fit = 'HORIZONTAL'
    cam.location = (float(E('CAMX', 0.95)), float(E('CAMY', 0.0)), (FW / 2) / (18 / cam.data.lens))
    print('zmin', zmin, 'coin z', coin.location.z, 'cam', tuple(cam.location))
    sc.render.resolution_x = RES; sc.render.resolution_y = int(round(RES * 630 / 1200))
if MODE == 'front':
    FWp, FHp = float(E('FRAMEW', 1200)), float(E('FRAMEH', 630))
    DIA = float(E('DIA', 552)); upp = 2 * R * s / DIA
    cam.data.type = 'ORTHO'; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.ortho_scale = FWp * upp
    cx, cy = float(E('CX', 600)), float(E('CY', 598))
    cam.location = ((FWp / 2 - cx) * upp, (cy - FHp / 2) * upp, 5)
    if E('CATCH', '1') == '1':
        bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -float(E('GAP', 0.02))))
        bpy.context.active_object.is_shadow_catcher = True
    sc.render.resolution_x = RES; sc.render.resolution_y = int(round(RES * FHp / FWp))
if MODE == 'favicon':
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2 * R * s / float(E('FILLFRAC', 0.94)); cam.location = (0, 0, 5)
    sc.render.resolution_x = sc.render.resolution_y = RES
BORDER = E('BORDER', '')
if BORDER:   # render only this part of the frame (fractions x0,x1,y0,y1 from the bottom-left); the rest stays transparent
    b = [float(v) for v in BORDER.split(',')]
    sc.render.use_border = True; sc.render.use_crop_to_border = False
    sc.render.border_min_x, sc.render.border_max_x, sc.render.border_min_y, sc.render.border_max_y = b
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True
sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.render.image_settings.color_depth = '16'
sc.view_settings.view_transform = E('VIEW', 'AgX'); sc.view_settings.look = E('LOOK', 'AgX - Medium High Contrast'); sc.view_settings.exposure = EXPO
sc.render.filepath = os.path.abspath(OUT)
import time; _t = time.time()
bpy.ops.render.render(write_still=True)
print('time', round(time.time() - _t, 1))
print('rendered', OUT, nv, nf)
