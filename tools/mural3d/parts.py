# The contact wall's parts library, modelled in Blender (bpy + numpy): real meshes and curves, not image depth.
# Units: 1 Blender unit = 1 map texel of the mural tile; x right, y DOWN the wall (as the maps), z out of the wall.
# (The camera looks straight down -z; y is flipped at render time, see render_heights.)
#
#   acanthus_leaf   a long frond (3-5x longer than wide), 5-7 lobes, each cut into 3-5 pointed forward teeth, a deep
#                   midrib groove and vein grooves from the midrib to every notch; it rises off the wall and its tip
#                   curls over and down (a 3D spine with pitch), so its rolled tip stands proud and casts shadow
#   stem / spiral   curves with bevel (tapered by point radius): S-scrolls, spiral volutes, curled ends
#   peony           3-4 rings of cupped petals with ruffled, wavy edges (solidify), a dense stamen/seed centre
#   daisy           pointed radial petals with a groove each, a button centre with seed dimples
#   bud             a teardrop held in pointed sepals
#   capital         Ionic: abacus, egg-and-dart echinus, two 3-4 turn volutes (spiral bevel curves with an eye)
#   shaft / drum    fluted half-round shafts lying in the wall, broken ends, a sunk crack
#   arch, cornice   a moulding profile swept along an arc / a line (curve + bevel object), dentils, a rosette
#   medallion       a moulded ring round a daisy
#   figures         see figures.py: depth faces fused into modelled helmets, crests, hair, drapery, brooches, lyre
import math
import bpy, bmesh
import numpy as np

F32 = np.float32
LIB = None                                             # the collection the part prototypes live in (hidden)

def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def lib():
    global LIB
    if LIB is None or LIB.name not in bpy.data.collections:
        LIB = bpy.data.collections.new('PartsLib')
        bpy.context.scene.collection.children.link(LIB)
        LIB.hide_render = True
    return LIB

def mat(name, mask=1.0):
    # every surface emits (its z, its mask, 0): the height pass reads the colour straight
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    geo = nt.nodes.new('ShaderNodeNewGeometry'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    comb = nt.nodes.new('ShaderNodeCombineXYZ'); em = nt.nodes.new('ShaderNodeEmission'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(geo.outputs['Position'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], comb.inputs['X'])
    comb.inputs['Y'].default_value = mask
    nt.links.new(comb.outputs[0], em.inputs['Color']); em.inputs['Strength'].default_value = 1.0
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m

def to_obj(name, me, coll=None, material='Carve'):
    if material: me.materials.append(mat(material))
    ob = bpy.data.objects.new(name, me)
    (coll or lib()).objects.link(ob)
    return ob

def grid_mesh(name, V, close_u=False):
    """A quad mesh from a (nu, nt, 3) grid of vertices."""
    nu, nt, _ = V.shape
    idx = np.arange(nu * nt).reshape(nu, nt)
    a = idx[:-1, :-1].ravel(); b = idx[1:, :-1].ravel(); c = idx[1:, 1:].ravel(); d = idx[:-1, 1:].ravel()
    F = np.stack([a, b, c, d], 1)
    if close_u:
        a2 = idx[-1, :-1]; b2 = idx[0, :-1]; c2 = idx[0, 1:]; d2 = idx[-1, 1:]
        F = np.vstack([F, np.stack([a2, b2, c2, d2], 1)])
    return mesh_from(name, V.reshape(-1, 3), F)

def mesh_from(name, V, F):
    me = bpy.data.meshes.new(name)
    V = np.asarray(V, F32); F = np.asarray(F, np.int32)
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
    me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, F.shape[1], dtype=np.int32))
    me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    return me

def add_mod(ob, kind, **kw):
    m = ob.modifiers.new(kind.lower(), kind)
    for k, v in kw.items(): setattr(m, k, v)
    return m

def bake_mods(ob):
    """Apply an object's modifiers into a plain mesh (so instancing it is cheap)."""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    ob.modifiers.clear(); old = ob.data; ob.data = me
    if old.users == 0 and isinstance(old, bpy.types.Mesh): bpy.data.meshes.remove(old)
    return ob

# ------------------------------------------------------------------------------------------------ curves with bevel
def tube(name, pts, r, coll=None, res=6, cap=True, profile=None, material='Carve'):
    """A curve with bevel through pts (n, 3), radius r (scalar or per point): stems, curls, hair locks, strands.
    profile: an optional bevel object (a 2D curve) for mouldings."""
    pts = np.asarray(pts, float)
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.resolution_u = 2; cu.bevel_resolution = res // 2; cu.use_fill_caps = cap
    if profile is not None: cu.bevel_mode = 'OBJECT'; cu.bevel_object = profile
    else: cu.bevel_depth = 1.0
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    rr = np.broadcast_to(np.asarray(r, float), (len(pts),))
    for p, q, ri in zip(sp.points, pts, rr): p.co = (q[0], q[1], q[2], 1.0); p.radius = ri
    if material: cu.materials.append(mat(material))
    ob = bpy.data.objects.new(name, cu); (coll or lib()).objects.link(ob)
    return ob

def catmull(ctrl, per=12):
    c = np.asarray(ctrl, float); c = np.vstack([2 * c[0] - c[1], c, 2 * c[-1] - c[-2]]); out = []
    for i in range(1, len(c) - 2):
        p0, p1, p2, p3 = c[i - 1], c[i], c[i + 1], c[i + 2]
        for t in np.linspace(0, 1, per, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(c[-2]); return np.array(out)

def spiral_pts(R, turns, n=160, decay=1.5, sgn=1, a0=0.0):
    th = np.linspace(0, turns * 2 * math.pi, n); r = R * np.exp(-th / (turns * 2 * math.pi) * decay)
    return np.c_[sgn * r * np.cos(th * sgn + a0), r * np.sin(th * sgn + a0)], th / th[-1]

# ------------------------------------------------------------------------------------------------ the acanthus frond
def acanthus_leaf(name, L=225.0, aspect=4.0, lobes=6, teeth=4, H=16.0, curl=0.8, bend=0.35, seed=0, rise=0.22):
    """One acanthus frond along +x from the origin (its base, on the stem). Returns the object (prototype)."""
    r = np.random.default_rng(seed)
    NU, NT = lobes * teeth * 8 + 24, 37
    u = np.linspace(0, 1, NU)[:, None]; t = np.linspace(-1, 1, NT)[None, :]; a = np.abs(t)
    Hw = L / aspect * 0.62
    env = np.sin(math.pi * np.clip(u, 0, 1) ** 0.72) ** 0.42 * (0.3 + 0.7 * smoothstep(0, 0.16, u))
    side = np.where(t < 0, -1.0, 1.0)
    p = (u * lobes - 0.3 + 0.18 * (side > 0)) % 1.0                         # lobe phase (the sides a little out of step)
    lobe = 0.6 + 0.4 * np.sin(math.pi * p) ** 0.35                           # rounded lobes, sinuses cut half way in
    # each lobe is a fan of `teeth` fingers: their grooves converge toward the lobe's root near the midrib
    pf = 0.5 + (p - 0.5) / (0.3 + 0.7 * a)
    qf = np.where((pf > 0) & (pf < 1), (pf * teeth) % 1.0, 0.0)
    q = (p * teeth) % 1.0
    tooth = 0.87 + 0.13 * q ** 1.6                                              # pointed teeth on the rim, toward the tip
    w = Hw * env * lobe * tooth
    # the outer part of each lobe sweeps toward the tip
    us = u + 0.1 * a ** 1.4 * (0.4 + 0.6 * np.sin(math.pi * p)) * np.sqrt(1 - u) * (1 - smoothstep(0.55, 0.75, u))
    v = t * w
    # the carved relief on the blade
    dome = (1 - a ** 2.2) ** 0.6
    z = 0.45 * dome * np.ones_like(u)
    z = z - 0.5 * np.exp(-(t / 0.07) ** 2) + 0.14 * np.exp(-((a - 0.14) / 0.05) ** 2)          # midrib groove, its lips
    z = z + 0.32 * np.sin(math.pi * p) * (4 * a * (1 - a))                                      # each lobe cups up
    notch = np.minimum(p, 1 - p)
    z = z - 0.42 * np.exp(-(notch / 0.06) ** 2) * smoothstep(0.06, 0.35, a)                    # the sinus grooves
    qn = np.minimum(qf, 1 - qf)
    z = z - 0.26 * np.exp(-(qn / 0.11) ** 2) * smoothstep(0.22, 0.7, a) * ((pf > 0) & (pf < 1))   # finger grooves
    z = z + 0.12 * np.sin(math.pi * qf) * smoothstep(0.3, 0.9, a)                              # each finger a rib
    z = z * (1 - 0.5 * a ** 6)
    z = z * H * (0.55 + 0.45 * smoothstep(0, 0.3, u))
    # the spine: yaw (a C bend in the wall's plane) and pitch (rises, then the tip rolls over and down)
    s = np.linspace(0, 1, 400)
    uc = 0.7 + 0.08 * r.uniform()
    # the tip hooks round sideways as it rolls over (the C of the frond), and rolls over and down out of the wall
    hook = smoothstep(uc - 0.12, 1.0, s)
    yaw = bend * s ** 1.4 + np.sign(bend + 1e-6) * curl * 2.3 * hook ** 1.6
    pitch = rise * (1 - smoothstep(0.3, uc, s)) + curl * 1.1 * np.sin(math.pi * np.clip(hook * 1.25, 0, 1)) - curl * 0.5 * smoothstep(0.85, 1.0, s)
    T = np.stack([np.cos(pitch) * np.cos(yaw), np.cos(pitch) * np.sin(yaw), np.sin(pitch)], 1)
    S = np.vstack([[0, 0, 2.0], np.cumsum(T[:-1] * (L / (len(s) - 1)), 0) + [0, 0, 2.0]])
    N = np.stack([-np.sin(yaw), np.cos(yaw), np.zeros_like(yaw)], 1)
    U = np.cross(T, N)
    ii = np.clip(us * (len(s) - 1), 0, len(s) - 1.001); i0 = ii.astype(int); f = (ii - i0)[..., None]
    pick = lambda A: A[i0] * (1 - f) + A[i0 + 1] * f
    V = pick(S) + pick(N) * v[..., None] + pick(U) * z[..., None]
    me = grid_mesh(name, V.astype(F32))
    ob = to_obj(name, me)
    add_mod(ob, 'SOLIDIFY', thickness=2.0, offset=-1.0)
    return bake_mods(ob)

# ------------------------------------------------------------------------------------------------ flowers
def petal_grid(Lp, Wp, nu=28, nt=21, cup=0.35, ruffle=0.12, waves=5, tilt=0.4, seed=0, pointed=0.0, groove=0.0):
    """One petal along +x from the origin, z up: rounded (or pointed) outline, cupped, a ruffled wavy edge."""
    r = np.random.default_rng(seed)
    u = np.linspace(0, 1, nu)[:, None]; t = np.linspace(-1, 1, nt)[None, :]; a = np.abs(t)
    if pointed:
        width = np.sin(math.pi * np.clip(u, 0, 1) ** 1.35) ** 1.5 * (0.25 + 0.75 * smoothstep(0, 0.25, u)) * (1 - 0.25 * u)
    else:                                                                              # a broad fan, a round end
        width = np.where(u < 0.68, np.sin(math.pi / 2 * np.clip(u / 0.68, 0, 1)) ** 0.55,
                         np.sqrt(np.clip(1 - ((u - 0.68) / 0.32) ** 2, 0, 1)) ** 0.8) * (0.3 + 0.7 * smoothstep(0, 0.2, u))
    ph = r.uniform(0, 6.28)
    edge_wave = np.sin(t * waves * math.pi * 0.5 + ph) * ruffle * u ** 2.5               # the ruffle, growing to the edge
    reach = 1 + 0.07 * np.sin(t * waves * math.pi * 0.5 + ph + 1.0) * (1 - pointed)      # a wavy (scalloped) rim
    x = u * reach * Lp
    y = t * width * Wp
    z = (cup * (u ** 1.6) + 0.25 * cup * a ** 2 * u) * Lp + edge_wave * Lp + tilt * u * Lp
    z -= groove * Lp * np.exp(-(t / 0.12) ** 2) * np.sin(math.pi * u)
    z += 0.02 * Lp * np.sin(u * 9 + t * 3)                                               # faint radial ribs
    return np.stack([x * np.ones_like(t), y * np.ones_like(u), z], -1)

def rot_z(P, ang):
    c, s = math.cos(ang), math.sin(ang); R = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
    return P @ R.T

def join_parts(name, parts, material='Carve'):
    """Many vertex grids / (V, F) into one mesh object."""
    Vs, Fs, off = [], [], 0
    for p in parts:
        if isinstance(p, tuple): V, F = p
        else:
            nu, nt, _ = p.shape; idx = np.arange(nu * nt).reshape(nu, nt)
            F = np.stack([idx[:-1, :-1].ravel(), idx[1:, :-1].ravel(), idx[1:, 1:].ravel(), idx[:-1, 1:].ravel()], 1); V = p.reshape(-1, 3)
        F = np.asarray(F)
        if F.shape[1] == 4: F = np.vstack([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
        Vs.append(V); Fs.append(F + off); off += len(V)
    me = mesh_from(name, np.vstack(Vs), np.vstack(Fs))
    return to_obj(name, me, material=material)

def ico_sphere_vf(subdiv=1):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    V = np.array([v.co[:] for v in bm.verts]); F = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    return V, np.array(F)

def peony(name, R=140.0, rings=4, petals=7, zc=46.0, seed=0, open_=1.0):
    """A big peony / poppy: rings of cupped ruffled petals rising toward the centre, a dense stamen/seed centre."""
    r = np.random.default_rng(seed)
    parts = []
    for k in range(rings):
        q = k / max(rings - 1, 1)
        n = petals + k * 2 - (1 if k == rings - 1 else 0)
        Lp = R * (1.0 - 0.2 * k) * (0.9 if k else 1.0)
        Wp = (0.12 * R * (1 - q) + 0.7 * Lp) * math.tan(math.pi / n * 1.35)
        base_z = zc * (0.18 + 0.28 * q)
        tilt = (0.05 + 0.28 * q) * open_
        ph = r.uniform(0, 2 * math.pi)
        for j in range(n):
            ang = ph + 2 * math.pi * j / n + r.normal(0, 0.08)
            P = petal_grid(Lp * r.uniform(0.9, 1.05), Wp, cup=0.22 + 0.25 * q, ruffle=0.09 + 0.06 * r.uniform(), waves=r.integers(5, 9),
                           tilt=tilt, seed=int(r.integers(1e6)), groove=0.02)
            P[..., 0] += R * 0.12 * (1 - q)                          # outer petals start out from the centre
            P[..., 2] += base_z + 2.0 * k
            parts.append(rot_z(P.reshape(-1, 3), ang).reshape(P.shape))
    # the centre: a seed dome covered with stamens (small spheres on short stalks), a ring of anthers round it
    Vi, Fi = ico_sphere_vf(1)
    cR = R * 0.25; top = zc * 0.95
    nst = int(cR * cR / 5)
    rr = np.sqrt(r.uniform(0, 1, nst)) * cR; aa = r.uniform(0, 2 * math.pi, nst)
    for x_, y_ in zip(rr * np.cos(aa), rr * np.sin(aa)):
        d = math.hypot(x_, y_) / cR
        rad = r.uniform(1.6, 2.8)
        z_ = top + 12 * math.sqrt(max(0, 1 - d * d)) - 4 * d
        parts.append((Vi * rad + [x_, y_, z_], Fi))
    nr = int(2 * math.pi * cR / 5.5)
    for j in range(nr):
        a_ = 2 * math.pi * j / nr + r.normal(0, 0.05); rad = r.uniform(2.8, 4.0); d_ = cR * r.uniform(1.0, 1.18)
        parts.append((Vi * [rad, rad * 0.7, rad] + [d_ * math.cos(a_), d_ * math.sin(a_), top - 3 + r.uniform(-2, 2)], Fi))
    ob = join_parts(name, parts)
    add_mod(ob, 'SOLIDIFY', thickness=2.4, offset=-1.0)
    return bake_mods(ob)

def daisy(name, R=60.0, petals=18, zc=30.0, seed=0, rows=2):
    """A daisy rosette: pointed radial petals, each with a groove, a domed button centre with seed dimples."""
    r = np.random.default_rng(seed)
    parts = []
    for k in range(rows):
        n = petals - 2 * k; Lp = R * (0.95 - 0.22 * k); ph = r.uniform(0, 1) + k * math.pi / n
        for j in range(n):
            P = petal_grid(Lp, Lp * 0.17, nu=20, nt=13, cup=0.08, ruffle=0.0, tilt=0.12 + 0.18 * k, pointed=1.0, groove=0.06, seed=j)
            P[..., 0] += R * 0.2; P[..., 2] += zc * (0.35 + 0.2 * k)
            parts.append(rot_z(P.reshape(-1, 3), ph + 2 * math.pi * j / n).reshape(P.shape))
    # the button: a dome with a lattice of dimples
    n = 40; rr = np.linspace(0, R * 0.3, n)[:, None]; aa = np.linspace(0, 2 * math.pi, 48)[None, :]
    d = rr / (R * 0.3)
    zz = zc * 0.72 + 0.32 * R * np.sqrt(np.clip(1 - d ** 2, 0, 1)) * 0.6
    zz = zz - 1.2 * (0.5 + 0.5 * np.cos(rr * 1.4) * np.cos(aa * 14))
    G = np.stack([rr * np.cos(aa), rr * np.sin(aa), zz], -1)
    parts.append(G)
    ob = join_parts(name, parts)
    add_mod(ob, 'SOLIDIFY', thickness=1.6, offset=-1.0)
    return bake_mods(ob)

def bud(name, L=70.0, seed=0):
    """A closed bud along +x: a teardrop body held by three pointed sepals, on a short stalk."""
    r = np.random.default_rng(seed)
    parts = []
    u = np.linspace(0, 1, 30)[:, None]; a = np.linspace(0, 2 * math.pi, 28)[None, :]
    rad = L * 0.28 * np.sin(math.pi * u ** 0.75) ** 0.8
    body = np.stack([L * 0.25 + u * L * 0.75 * np.ones_like(a), rad * np.cos(a), 10 + rad * (np.sin(a) * 0.8 + 0.2) * np.ones_like(a)], -1)
    body[..., 2] += 2.0 * np.sin(a * 5 + u * 6)                                  # the furled petals' spiral
    parts.append(body)
    for j, ang in enumerate((-0.55, 0.0, 0.55)):
        P = petal_grid(L * 0.55, L * 0.16, nu=16, nt=11, cup=0.1, ruffle=0.0, tilt=0.25, pointed=1.0, groove=0.05, seed=j)
        P[..., 2] += 6
        parts.append(rot_z(P.reshape(-1, 3), ang).reshape(P.shape))
    ob = join_parts(name, parts)
    return ob

# ------------------------------------------------------------------------------------------------ stems and fronds
def stem_curve(name, pts2, r0, r1, z0=6.0, z1=8.0, coll=None):
    P = np.asarray(pts2, float); n = len(P)
    s = np.linspace(0, 1, n)
    z = z0 + (z1 - z0) * s
    return tube(name, np.c_[P, z], r0 + (r1 - r0) * s, coll=coll)

# ------------------------------------------------------------------------------------------------ architecture
def profile_curve(name, pts2):
    """A closed 2D profile (x across, y up) for a bevel object."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts2) - 1)
    for p, q in zip(sp.points, pts2): p.co = (q[0], q[1], 0, 1)
    sp.use_cyclic_u = True
    ob = bpy.data.objects.new(name, cu); lib().objects.link(ob)
    return ob

def moulding_profile(name, depth=40.0, width=60.0):
    # a cornice / archivolt moulding seen in section: fascias, an ovolo, a fillet, a cyma (half: out of the wall)
    w = width; d = depth
    pts = [(-w / 2, 0), (-w / 2, d * 0.55), (-w * 0.32, d * 0.62), (-w * 0.3, d * 0.8), (-w * 0.12, d * 0.86),
           (-w * 0.1, d * 0.75), (w * 0.05, d * 0.78), (w * 0.12, d), (w * 0.3, d * 0.95), (w * 0.33, d * 0.7),
           (w * 0.42, d * 0.72), (w / 2, d * 0.5), (w / 2, 0)]
    # (more points along the curved members)
    P = catmull(pts, 4)
    return profile_curve(name, P)

def capital(name, w=170.0, seed=0):
    """An Ionic capital (centre at the origin, abacus on top at y = 0, the shaft below +y): abacus slab, egg-and-dart
    echinus, two volutes of 3.5 turns (a spiral band with a raised rim and a channel, its eye a boss)."""
    r = np.random.default_rng(seed)
    parts = []
    def box(x0, x1, y0, y1, z0, z1):
        V = np.array([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]])
        F = np.array([[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]); return (V, F)
    parts.append(box(-w / 2, w / 2, -16, 0, 0, 34))                          # abacus
    parts.append(box(-w / 2 + 6, w / 2 - 6, -20, -16, 0, 30))                # its fillet
    parts.append(box(-w * 0.38, w * 0.38, 0, 9, 0, 30))                      # the channel band between the volutes
    # echinus: a half-round roll with eggs in cups and darts between
    Vi, Fi = ico_sphere_vf(2)
    ne = 7
    for j in range(ne):
        x = -w * 0.27 + j * (w * 0.54 / (ne - 1))
        parts.append((Vi * [7.5, 9.5, 7] + [x, 21, 30], Fi))                 # egg
        parts.append((Vi * [10, 12, 4] + [x, 21, 27], Fi))                   # its cup
        if j < ne - 1: parts.append((Vi * [1.6, 8, 4] + [x + w * 0.045, 24, 29], Fi))   # dart
    roll = np.linspace(-w * 0.3, w * 0.3, 40)[:, None]; aa = np.linspace(0, math.pi, 14)[None, :]
    parts.append(np.stack([roll * np.ones_like(aa), 21 - 13 * np.cos(aa) * np.ones_like(roll), 18 + 9 * np.sin(aa) * np.ones_like(roll)], -1))
    ob = join_parts(name, parts)
    # volutes: spiral bands as bevel curves (rim + channel), on a disc, eye boss
    vols = []
    R = w * 0.19
    for sgn in (-1, 1):
        cx, cy = sgn * (w / 2 - R * 0.95), R * 0.95
        P, s = spiral_pts(R, 3.5, n=260, decay=1.75, sgn=sgn, a0=-math.pi / 2)
        z = 34 + 3 * s
        vols.append(tube(name + '_v%d' % sgn, np.c_[P[:, 0] + cx, P[:, 1] + cy, z], 3.6 * (1 - 0.45 * s) + 0.8))
        vols.append(tube(name + '_c%d' % sgn, np.c_[P[:, 0] * 0.86 + cx, P[:, 1] * 0.86 + cy, z - 4], 2.0 * (1 - 0.4 * s) + 0.5))
        # the disc behind
        rr = np.linspace(0, R * 1.05, 16)[:, None]; aa = np.linspace(0, 2 * math.pi, 40)[None, :]
        Vd = np.stack([cx + rr * np.cos(aa), cy + rr * np.sin(aa), 28 + 3 * np.sqrt(np.clip(1 - (rr / (R * 1.05)) ** 2, 0, 1)) * np.ones_like(aa)], -1)
        d_ob = join_parts(name + '_d%d' % sgn, [Vd]); vols.append(d_ob)
        e = join_parts(name + '_e%d' % sgn, [(Vi * [5, 5, 4] + [cx, cy, 37], Fi)]); vols.append(e)
    return join_objs(name, [ob] + vols)

def join_objs(name, objs):
    """Bake curves/modifiers of objs to meshes and join them into one object."""
    dg = bpy.context.evaluated_depsgraph_get()
    Vs, Fs, off = [], [], 0
    for o in objs:
        ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev)
        mw = np.array(o.matrix_world)
        V = np.zeros(len(me.vertices) * 3, F32); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3)
        V = V @ mw[:3, :3].T + mw[:3, 3]
        for poly in me.polygons:
            pass
        # polygons may be tris/quads/ngons: triangulate via loop_triangles
        me.calc_loop_triangles()
        T = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('vertices', T)
        Vs.append(V); Fs.append(T.reshape(-1, 3) + off); off += len(V)
        bpy.data.meshes.remove(me)
    for o in objs:
        d = o.data; bpy.data.objects.remove(o)
        try:
            if d.users == 0: (bpy.data.curves if isinstance(d, bpy.types.Curve) else bpy.data.meshes).remove(d)
        except Exception: pass
    me = mesh_from(name, np.vstack(Vs), np.vstack(Fs))
    return to_obj(name, me)

def shaft(name, r=60.0, length=400.0, flutes=18, broken=(0.0, 24.0), seed=0, crack=True):
    """A fluted half-round column shaft lying in the wall along +y (centre at the origin), ends broken jaggedly."""
    rg = np.random.default_rng(seed)
    nu, na = int(length / 3) + 2, 120
    v = np.linspace(-length / 2, length / 2, nu)[:, None]; th = np.linspace(-math.pi / 2, math.pi / 2, na)[None, :]
    fl = (th / math.pi * flutes + 0.5) % 1
    flute = np.clip(np.sin(np.clip((fl - 0.1) / 0.8, 0, 1) * math.pi), 0, 1) ** 0.7
    rad = r * (1 - 0.07 * flute) * (1 - 0.06 * (v / length + 0.5))                     # entasis-ish taper
    x = rad * np.sin(th); z = 0.62 * rad * np.cos(th)
    # broken ends: the top and bottom pulled in along jagged lines
    p1, p2, p3, p4 = rg.uniform(0, 6, 4)
    jt = broken[0] * (0.6 * np.sin(th * 5.3 + p1) + 0.4 * np.sin(th * 13.1 + p2))
    jb = broken[1] * (0.6 * np.sin(th * 4.7 + p3) + 0.4 * np.sin(th * 11.3 + p4))
    s = (v + length / 2) / length
    y = (-length / 2 + np.abs(jt)) + s * (length - np.abs(jt) - np.abs(jb))
    if crack:                                                                          # a crack across the drum
        yc = rg.uniform(-0.2, 0.2) * length + 14 * np.sin(th * 3 + p1)
        z = z - 5 * np.exp(-((y - yc) / 2.0) ** 2)
    V = np.stack([x * np.ones_like(v), y, z], -1)
    ob = to_obj(name, grid_mesh(name, V.astype(F32)), material=None)
    ob.data.materials.append(mat('Carve'))
    return ob

def arch(name, R=260.0, band=60.0, a0=math.radians(180), a1=math.radians(360), depth=34.0):
    """An arch: a moulded archivolt swept along an arc (curve + bevel object), centre at the origin, y down."""
    prof = moulding_profile(name + '_prof', depth=depth, width=band)
    th = np.linspace(a0, a1, 120)
    P = np.c_[R * np.cos(th), R * np.sin(th), np.zeros_like(th)]
    t = tube(name + '_t', P, 1.0, profile=prof)
    # rotate the profile so its height points out of the wall: the curve's tilt
    for p in t.data.splines[0].points: p.tilt = math.pi / 2
    ob = join_objs(name, [t]); return ob

def cornice(name, L=520.0, h=150.0, seed=0, broken=True):
    """A broken entablature block along +x (left end at the origin): fascias, a dentil row, an ovolo and a crown,
    a rosette on the frieze; its right end broken off raggedly."""
    rg = np.random.default_rng(seed)
    parts = []
    nx = int(L / 2.5)
    x = np.linspace(0, L, nx)[:, None]
    yy = np.linspace(0, h, int(h / 1.5))[None, :]
    v = yy / h
    # the section, by height down the block: crown, ovolo, dentils band, fascias, frieze
    z = np.where(v < 0.12, 40 + 6 * np.sin(v / 0.12 * math.pi),
        np.where(v < 0.2, 36 + 4 * np.sin((v - 0.12) / 0.08 * math.pi),
        np.where(v < 0.34, 33 + 6 * ((np.sin(x / 9.0 * math.pi) > -0.2) * 1.0),             # dentils: blocks and gaps
        np.where(v < 0.4, 30.0, np.where(v < 0.52, 27 + 2 * (v > 0.46), 24.0)))))
    z = z * np.ones_like(x)
    # the ragged break at the right end, and a chipped lower edge
    if broken:
        brk = L - 40 * (0.5 + 0.5 * np.sin(yy / 23 + rg.uniform(0, 6))) - 25 * (0.5 + 0.5 * np.sin(yy / 9 + rg.uniform(0, 6)))
        out = x > brk
        z = np.where(out, np.maximum(0, z - (x - brk) * 1.6), z)
    V = np.stack([x * np.ones_like(yy), yy * np.ones_like(x), z], -1)
    parts.append(V)
    ob = join_parts(name, parts)
    ro = daisy(name + '_ros', R=h * 0.2, petals=14, zc=8, seed=seed + 3)
    ro.location = (L * 0.32, h * 0.75, 22)
    return join_objs(name, [ob, ro])

def medallion(name, R=95.0, seed=0):
    rr = np.linspace(R * 0.72, R, 20)[:, None]; aa = np.linspace(0, 2 * math.pi, 120)[None, :]
    u = (rr - R * 0.72) / (R * 0.28)
    z = 22 + 7 * np.clip(np.sin(u * math.pi), 0, 1) ** 0.7 - 2.5 * np.exp(-((u - 0.35) / 0.08) ** 2)
    ring = np.stack([rr * np.cos(aa), rr * np.sin(aa), z * np.ones_like(aa)], -1)
    rr2 = np.linspace(0, R * 0.74, 12)[:, None]
    disc = np.stack([rr2 * np.cos(aa), rr2 * np.sin(aa), 14 * np.ones_like(rr2) * np.ones_like(aa)], -1)
    ob = join_parts(name + '_r', [ring, disc])
    d = daisy(name + '_d', R=R * 0.66, petals=16, zc=16, seed=seed)
    return join_objs(name, [ob, d])

# ------------------------------------------------------------------------------------------------ the height pass
def render_heights(x0, y0, size, res, samples=6, path='/tmp/h.exr'):
    """Cycles (CPU), orthographic straight down on the square [x0, x0+size] x [y0, y0+size] (y down the wall),
    res x res px: returns (height, mask) arrays, row 0 at the top (y0)."""
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.cycles.samples = samples; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False
    sc.cycles.max_bounces = 0; sc.cycles.diffuse_bounces = 0; sc.cycles.glossy_bounces = 0; sc.cycles.transmission_bounces = 0
    sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = 1.0
    sc.cycles.use_light_tree = False
    sc.view_settings.view_transform = 'Raw' if 'Raw' in [i.identifier for i in sc.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    sc.view_settings.look = 'None'; sc.view_settings.exposure = 0; sc.view_settings.gamma = 1
    sc.render.film_transparent = False
    if sc.world is None: sc.world = bpy.data.worlds.new('W')
    sc.world.use_nodes = True; bg = sc.world.node_tree.nodes.get('Background'); bg.inputs['Color'].default_value = (0, 0, 0, 1)
    cam = bpy.data.objects.get('HCam')
    if cam is None:
        cd = bpy.data.cameras.new('HCam'); cd.type = 'ORTHO'; cam = bpy.data.objects.new('HCam', cd); sc.collection.objects.link(cam)
    cam.data.ortho_scale = size; cam.data.clip_start = 1; cam.data.clip_end = 5000
    # y down the wall -> world -y; the camera looks down -z from z = 2000
    cam.location = (x0 + size / 2, -(y0 + size / 2), 2000); cam.rotation_euler = (0, 0, 0)
    sc.camera = cam
    sc.render.resolution_x = sc.render.resolution_y = res; sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(path, check_existing=False)
    px = np.empty(res * res * 4, F32); img.pixels.foreach_get(px); bpy.data.images.remove(img)
    px = px.reshape(res, res, 4)[::-1]
    return px[..., 0].copy(), px[..., 1].copy()

def flip_y_world(ob):
    """Our parts are modelled with y down the wall; the world has y up: mirror on placement."""
    pass

def place(proto, x, y, ang=0.0, scale=1.0, z=0.0, mirror=False, coll=None, name=None):
    """A linked duplicate of a prototype at wall position (x, y down), rotated ang (radians, clockwise on screen as
    y is down), uniform scale, raised z; mirror flips it across its own x axis (the other hand)."""
    ob = bpy.data.objects.new(name or proto.name + '_i', proto.data)
    (coll or bpy.context.scene.collection).objects.link(ob)
    # wall (x, y down) -> world (x, -y): a part modelled in wall coords gets scale y = -1 (and that also mirrors it)
    sy = -1.0 if not mirror else 1.0
    ob.scale = (scale, sy * scale, scale)
    ob.rotation_euler = (0, 0, -ang)
    ob.location = (x, -y, z)
    return ob
