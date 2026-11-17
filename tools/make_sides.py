# v3 (plan B, "the olive's gift and its reward"): the two side pieces, built from depth like the Option 1 figures.
#   left : Athena holding out an olive sapling with its roots
#   right: a victor with the prize amphora, crowned with olive by a flying Nike
# Run: HF_HOME=.hf HF_HUB_OFFLINE=1 .venv/bin/python -I make_sides.py ref/b-side-pieces-3840x1920.png
# In:  the side-pieces picture, exactly the 2:1 frame (3840 x 1920), the 3:2 core left as plain wall.
# Out: work/side_rel.npy, work/side_hp.npy, work/side_edge1.npy at the work size (2560 x 1280, the same
#      px scale as the Option 1 work maps), and work/side_*_preview.png for checking.
import sys, os, numpy as np, cv2, torch
from scipy import ndimage as ndi
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForDepthEstimation

env = lambda k, d: float(os.environ.get(k, d))
G = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
COLUMN = sys.argv[1] == '--column'                    # scroll 11's room columns (see the end of this file)
if sys.argv[1] == '--column-pack':
    # the room columns' web files from the two column bakes (blender -b -P make_hero.py -- out/col/NAME column, with
    # and without the column: RISE=0), all the same size and pixel-aligned:
    #   col-NAME.webp         colour + alpha: the column, and on the wall around it only the soft darkening it makes
    #                         there (the wall's own grain is left to the room behind it), lossy q COL_Q
    #   col-NAME-normal.webp  surface direction (as normal.webp), lossy q COL_MAPQ
    #   col-NAME-shape.webp   the polished surface the metal shows (as shape.webp), lossy q COL_MAPQ
    #   col-NAME-aux.webp     R = height (8-bit, as height8.webp), G = fold, B = mask; lossless
    #   col-NAME.json         size, the height range and where the column sits
    # Run: .venv/bin/python -I make_sides.py --column-pack NAME BAKE_DIR FLAT_DIR OUT_DIR
    import json
    from scipy import ndimage as ndi
    name, bake, flat, out = sys.argv[2:6]
    rd = lambda f: np.asarray(Image.open(f)).astype(np.float32)
    A, B = rd(bake + '/plaster.jpg'), rd(flat + '/plaster.jpg')
    M = rd(bake + '/mask.png') / 255
    Gb = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
    o = np.clip(Gb(ndi.binary_dilation(M > 0.5, iterations=2).astype(np.float32), 1.5), 0, 1)          # the column, soft edge
    near = Gb(ndi.binary_dilation(M > 0.5, iterations=int(env('COL_SHADOW_R', 140))).astype(np.float32), 20)
    s = np.clip(1 - Gb(A.mean(2), 3) / np.maximum(Gb(B.mean(2), 3), 1), 0, 1) * near                   # its darkening on the wall
    s = np.clip((s - 0.02) / 0.98, 0, 1)
    al = o + (1 - o) * s
    C = np.where(al[..., None] > 1e-4, A * o[..., None] / np.maximum(al, 1e-4)[..., None], 0)
    os.makedirs(out, exist_ok=True)
    rgba = np.dstack([np.clip(C, 0, 255), np.clip(al * 255, 0, 255)]).round().astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(f'{out}/col-{name}.webp', quality=int(env('COL_Q', 86)), method=6, alpha_quality=100)
    for m in ('normal', 'shape'):
        Image.open(f'{bake}/{m}.png').convert('RGB').save(f'{out}/col-{name}-{m}.webp', quality=int(env('COL_MAPQ', 92)), method=6)
    h16 = np.asarray(Image.open(bake + '/height.png')).astype(np.float32) / 65535
    aux = np.dstack([h16 * 255, rd(bake + '/fold.png'), M * 255]).round().clip(0, 255).astype(np.uint8)
    Image.fromarray(aux, 'RGB').save(f'{out}/col-{name}-aux.webp', lossless=True, method=6)
    rj = json.load(open(bake + '/relief.json'))
    x0, y0, x1, y1 = rj['box']
    json.dump({'width': x1 - x0, 'height': y1 - y0, 'heightMin': rj['heightMin'], 'heightScale': rj['heightScale'],
               'frameW': rj['width'], 'box': rj['box']}, open(f'{out}/col-{name}.json', 'w'))
    for f in sorted(os.listdir(out)):
        if f.startswith(f'col-{name}'): print(f, os.path.getsize(f'{out}/{f}'))
    raise SystemExit(0)
if not COLUMN:
    src = Image.open(sys.argv[1]).convert('RGB')
    if src.size != (3840, 1920):
        raise SystemExit('expected 3840 x 1920, got %s (not upscaling)' % (src.size,))
    WW, HH = 2560, 1280                               # work size: one px = the Option 1 work px
    img = src.resize((WW, HH), Image.LANCZOS)
    g_all = np.asarray(img.convert('L'), np.float32) / 255

M = 'depth-anything/Depth-Anything-V2-Small-hf'
proc = AutoImageProcessor.from_pretrained(M)
model = AutoModelForDepthEstimation.from_pretrained(M).eval()
def depth(im, side):
    def run(x):
        with torch.no_grad():
            t = proc(images=x, return_tensors='pt', size={'height': side, 'width': side})
            d = model(**t).predicted_depth[None]
            d = torch.nn.functional.interpolate(d, size=x.size[::-1], mode='bicubic', align_corners=False)
        return d[0, 0].numpy().astype(np.float32)
    d = 0.5 * (run(im) + run(im.transpose(Image.FLIP_LEFT_RIGHT))[:, ::-1])
    return (d - d.min()) / max(float(d.max() - d.min()), 1e-6)

THRESH, SILT = env('THRESH', 0.032), env('SILT', 0.015)
def piece(crop, g0):
    """One relief picture on a plain wall (work px) -> rel (0..1 volumes), hp (fine detail), edge1 (soft silhouette), sil."""
    D = depth(crop, 518); Dh = depth(crop, 1274)
    det = G(np.abs(g0 - G(g0, 8)), 2)
    m = det > THRESH
    m = ndi.binary_opening(m, iterations=1)
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) > 0
    lab, n = ndi.label(m); sz = ndi.sum(m, lab, range(1, n + 1)); k = np.zeros(n + 1, bool); k[1:] = sz > 1500
    m = ndi.binary_dilation(k[lab], iterations=6)
    hl, hn = ndi.label(ndi.binary_fill_holes(m) & ~m); hs = ndi.sum(np.ones_like(hl), hl, range(1, hn + 1))
    sm = np.zeros(hn + 1, bool); sm[1:] = hs < 2500; m |= sm[hl]
    # big volumes from depth with the wall surface taken away
    wall = (~ndi.binary_dilation(m, iterations=12)).astype(np.float32)
    num, den = G(D * wall, 70), G(wall, 70)
    for s in (140, 280):
        n2, d2 = G(D * wall, s), G(wall, s); weak = den < 0.05
        num = np.where(weak, n2, num); den = np.where(weak, d2, den)
    raw = D - num / np.maximum(den, 1e-6)
    big = np.maximum(raw, 0) * m
    big = big / max(float(np.percentile(big[m], env('BIGP', 99.7))), 1e-6)
    big = np.minimum(big, 1.0 + 0.2 * np.tanh(big - 1.0))
    big = np.clip((big - 0.10) / 0.90, 0, None) ** 0.85
    # silhouette: fine depth bump, large smooth volumes, thin parts seen in the shading
    dd = Dh - G(Dh, 25)
    gn = g0 / np.maximum(G(g0, 30), 1e-3); df = G(np.abs(gn - G(gn, 4)), 1.2)
    leaf = cv2.morphologyEx((df > env('LEAF', 0.09)).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0
    leaf = ndi.binary_fill_holes(leaf) & ndi.binary_dilation(dd > SILT * 0.5, iterations=4)
    if env('LEAFDET', 0) > 0:                                         # (columns) leaves the depth can't see: their own shading
        ld = cv2.morphologyEx((det > env('LEAFDET', 0)).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
        ld = ndi.binary_fill_holes(cv2.morphologyEx(ld, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0)
        l4, n4 = ndi.label(ld); s4 = ndi.sum(ld, l4, range(1, n4 + 1)); k4 = np.zeros(n4 + 1, bool); k4[1:] = s4 > 60
        leaf = leaf | (k4[l4] & m)
    bigreg = big > env('KBT', 0.12); lb, nb = ndi.label(bigreg); zb = ndi.sum(bigreg, lb, range(1, nb + 1))
    kb = np.zeros(nb + 1, bool); kb[1:] = zb > 6000
    core_m = ndi.binary_erosion(m, iterations=6)                      # the object's own area (m was grown by 6)
    smooth = core_m & (big > env('SMOOTH', 0.04))                     # smooth raised parts: the amphora, the shield
    sil = ((dd > SILT) | (big > env('BIGT', 0.25)) | kb[lb] | leaf | smooth) & m
    sil = ndi.binary_opening(sil, iterations=1)
    hl, hn = ndi.label(ndi.binary_fill_holes(sil) & ~sil); hs = ndi.sum(np.ones_like(hl), hl, range(1, hn + 1))
    sm = np.zeros(hn + 1, bool); sm[1:] = hs < env('HOLE', 1500); sil |= sm[hl]
    l3, n3 = ndi.label(sil); s3 = ndi.sum(sil, l3, range(1, n3 + 1)); k3 = np.zeros(n3 + 1, bool); k3[1:] = s3 > 120
    sil = k3[l3]
    inside = ndi.distance_transform_edt(sil)
    # v4: a rounded shoulder at every edge, no 1 px cliff; the big volumes (and the rough stone
    # backing behind each figure) fade to the wall over a wider edge instead of standing as a plate
    shoulder = lambda d, w: 1 - (1 - np.clip((d - 0.5) / w, 0, 1)) ** 2
    ramp = shoulder(inside, env('SHOULDER', 1.0))                     # v5: about 1.5 px at 3840 (v4: 3.75)
    edge1 = ramp
    THIN_R = env('THIN_R', 0.14)                      # THIN / OBJ_HEIGHT in make_hero_height
    body = THIN_R * (0.75 * ramp + 0.25 * np.clip(inside / 6.0, 0, 1) ** 0.6)
    fine = np.clip(dd / max(float(np.percentile(dd[sil], 99)), 1e-6), 0, 1) * 0.25 if sil.any() else 0
    big = big - env('BACK_LOW', 0.5) * np.minimum(big, 0.35)       # v5: the low rough backing at about half its v4 height
    rel = np.maximum(big * shoulder(inside, env('BACK_FADE', 12.0)), (body + fine) * ramp)   # fades to the wall over 18 px at 3840
    hp = g0 - G(g0, 3); hp = np.clip(hp / max(float(hp[sil].std()), 1e-6), -3, 3) / 3 * ramp * np.clip((inside - 2.0) / 1.5, 0, 1)   # v5: none within 3 px of the edge
    return rel, hp, edge1, sil

os.makedirs('work', exist_ok=True)
if not COLUMN:
    # the two strips (work px): wide enough to hold each piece and some plain wall around it
    STRIPS = {'left': (0, 470), 'right': (2090, 2560)}
    REL = np.zeros((HH, WW), np.float32); HP = np.zeros_like(REL); E1 = np.zeros_like(REL)
    for name, (x0, x1) in STRIPS.items():
        rel, hp, edge1, sil = piece(img.crop((x0, 0, x1, HH)), g_all[:, x0:x1])
        REL[:, x0:x1] = np.maximum(REL[:, x0:x1], rel); HP[:, x0:x1] = hp; E1[:, x0:x1] = np.maximum(E1[:, x0:x1], edge1)
        print(name, 'silhouette px', int(sil.sum()))
    np.save('work/side_rel.npy', REL); np.save('work/side_hp.npy', HP); np.save('work/side_edge1.npy', E1)
    Image.fromarray((np.clip(REL, 0, 1) * 255).astype(np.uint8)).save('work/side_rel_preview.png')
    Image.fromarray((E1 * 255).astype(np.uint8)).save('work/side_mask_preview.png')
    raise SystemExit(0)

# ---------------------------------------------------------------- the room columns (scroll 11)
# Run: HF_HOME=.hf HF_HUB_OFFLINE=1 .venv/bin/python -I make_sides.py --column left ref/columns/col-left.png
#      (and right). In: one relief picture of a column on a plain wall (fahmi's references, cropped to the picture).
# The column is baked in a frame as wide as COL_FRAME_W px (2 units) and COL_H px tall, so that one bake px is the
# same stone (grain, crack and relief scale) as the room wall where the column stands 100vh tall; the column sits
# in the frame's middle. The height is built as the side figures (v5) with the v7 edge blend on the whole piece.
# Out: work/col_NAME_{relief,cut,mask,words,edge,height,side}.npy at COL_FRAME_W x COL_H for make_hero.py column
#      mode, and work/col_NAME_preview.png (height | mask) for checking.
import json
name, path = sys.argv[2], sys.argv[3]
# the columns' silhouette: their volumes are tall and smooth, so the 'big volume' and 'smooth raised part' rules
# take only the shaft, drums, capital and rubble (higher thresholds) and small wall gaps between the leaves stay
# open (HOLE); the shaft's round top is kept (BIGP: no plateau at the 99.7th percentile); the leaves and the vine come from the shading rule as on the side figures, a little thicker (THIN_R)
for k, v in (('LEAFDET', '0.09'), ('BIGP', '99.99'), ('SMOOTH', '0.35'), ('BIGT', '0.35'), ('KBT', '0.35'), ('HOLE', '150'), ('THIN_R', '0.2')):
    os.environ.setdefault(k, v)
FW, FHp = int(env('COL_FRAME_W', 4608)), int(env('COL_H', 2400))
src = Image.open(path).convert('RGB')
ch = int(round(FHp * 2560 / FW))                      # work px: the hero's work scale (2560 px = the 2-unit frame)
cw = int(round(src.size[0] * ch / src.size[1]))
up = ch / src.size[1]
img = src.resize((cw, ch), Image.LANCZOS)
g0 = np.asarray(img.convert('L'), np.float32) / 255
rel, hp, edge1, sil = piece(img, g0)
# the source picture's own edges (the right column's roots run off it): everything fades out over its last 24 work px
_yy, _xx = np.mgrid[0:ch, 0:cw]; _e = np.minimum(np.minimum(_xx, cw - 1 - _xx), np.minimum(_yy, ch - 1 - _yy)).astype(np.float32)
_f = np.clip(_e / 24.0, 0, 1) ** 2
rel, hp, edge1 = rel * _f, hp * _f, edge1 * _f
print(name, 'source %dx%d, work %dx%d (x%.2f upscale), bake %dx%d (x%.2f of the source), silhouette px %d'
      % (src.size[0], src.size[1], cw, ch, up, int(round(cw * FHp / ch)), FHp, FHp / src.size[1], int(sil.sum())))
# the bake size; heights as the side figures in v7 (OBJ_HEIGHT, DETAIL x 0.75, and v7's content scale 3840/4096)
CWb = int(round(cw * FHp / ch))
rs = lambda a: cv2.resize(a.astype(np.float32), (CWb, FHp), interpolation=cv2.INTER_CUBIC)
srel, shp, se1 = rs(rel), rs(hp), np.clip(rs(edge1), 0, 1)
SK, CSv = 0.75, 3840 / 4096
OBJ_HEIGHT, DETAIL = env('COL_OBJ', 0.030) * SK * CSv, env('COL_DETAIL', 0.0022) * SK * CSv
RELIEF = np.where(se1 > 0.02, OBJ_HEIGHT * np.clip(srel, 0, None) + DETAIL * shp, 0).astype(np.float32)
MASK = se1
# v7's edge blend (B2's rule) on the whole piece: the height rises from the wall at BEVEL x the distance inside
s_ = FW / 4096
din = ndi.distance_transform_edt(MASK > 0.5)
band = np.clip(1 - din / (8 * s_), 0, 1) * (MASK > 0.5)
smooth = RELIEF * (1 - band) + G(RELIEF, 2.5 * s_) * band
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)
RELIEF = np.maximum(smin(smooth, env('BEVEL', 0.8) * din * (2.0 / FW), env('BEVEL_K', 0.0012)), 0).astype(np.float32)
# into the frame's middle
x0 = (FW - CWb) // 2
def place(a):
    out = np.zeros((FHp, FW), np.float32); out[:, x0:x0 + CWb] = a; return out
RELIEF, MASK = place(RELIEF), place(MASK)
inside_b = MASK > 0.5
EDGE = (ndi.distance_transform_edt(inside_b) - ndi.distance_transform_edt(~inside_b)) * (2.0 / FW)
SIDE = np.zeros((FHp, FW), np.float32); SIDE[:, x0:x0 + CWb] = 1             # the side figures' edge rules apply
Z = np.zeros((FHp, FW), np.float32)
for n, a in (('relief', RELIEF), ('cut', Z), ('mask', MASK), ('words', Z), ('edge', EDGE), ('height', RELIEF), ('side', SIDE)):
    np.save('work/col_%s_%s.npy' % (name, n), a.astype(np.float32))
json.dump({'frame_w': FW, 'h': FHp, 'x0': x0, 'w': CWb, 'up': FHp / src.size[1], 'obj_height': OBJ_HEIGHT, 'detail': DETAIL},
          open('work/col_%s.json' % name, 'w'))
pv = np.concatenate([np.clip(RELIEF[:, x0:x0 + CWb] / max(float(RELIEF.max()), 1e-6), 0, 1), MASK[:, x0:x0 + CWb]], 1)
Image.fromarray((pv * 255).astype(np.uint8)).resize((CWb, FHp // 2)).save('work/col_%s_preview.png' % name)
print(name, 'relief max %.4f (frame units), mask px %d' % (float(RELIEF.max()), int((MASK > 0.5).sum())))
