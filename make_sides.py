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
src = Image.open(sys.argv[1]).convert('RGB')
if src.size != (3840, 1920):
    raise SystemExit('expected 3840 x 1920, got %s (not upscaling)' % (src.size,))
WW, HH = 2560, 1280                                   # work size: one px = the Option 1 work px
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

# the two strips (work px): wide enough to hold each piece and some plain wall around it
STRIPS = {'left': (0, 470), 'right': (2090, 2560)}
REL = np.zeros((HH, WW), np.float32); HP = np.zeros_like(REL); E1 = np.zeros_like(REL)
THRESH, SILT = env('THRESH', 0.032), env('SILT', 0.015)
for name, (x0, x1) in STRIPS.items():
    crop = img.crop((x0, 0, x1, HH)); g0 = g_all[:, x0:x1]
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
    big = big / max(float(np.percentile(big[m], 99.7)), 1e-6)
    big = np.minimum(big, 1.0 + 0.2 * np.tanh(big - 1.0))
    big = np.clip((big - 0.10) / 0.90, 0, None) ** 0.85
    # silhouette: fine depth bump, large smooth volumes, thin parts seen in the shading
    dd = Dh - G(Dh, 25)
    gn = g0 / np.maximum(G(g0, 30), 1e-3); df = G(np.abs(gn - G(gn, 4)), 1.2)
    leaf = cv2.morphologyEx((df > 0.09).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0
    leaf = ndi.binary_fill_holes(leaf) & ndi.binary_dilation(dd > SILT * 0.5, iterations=4)
    bigreg = big > 0.12; lb, nb = ndi.label(bigreg); zb = ndi.sum(bigreg, lb, range(1, nb + 1))
    kb = np.zeros(nb + 1, bool); kb[1:] = zb > 6000
    core_m = ndi.binary_erosion(m, iterations=6)                      # the object's own area (m was grown by 6)
    smooth = core_m & (big > env('SMOOTH', 0.04))                     # smooth raised parts: the amphora, the shield
    sil = ((dd > SILT) | (big > 0.25) | kb[lb] | leaf | smooth) & m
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
    REL[:, x0:x1] = np.maximum(REL[:, x0:x1], rel); HP[:, x0:x1] = hp; E1[:, x0:x1] = np.maximum(E1[:, x0:x1], edge1)
    print(name, 'silhouette px', int(sil.sum()))

os.makedirs('work', exist_ok=True)
np.save('work/side_rel.npy', REL); np.save('work/side_hp.npy', HP); np.save('work/side_edge1.npy', E1)
Image.fromarray((np.clip(REL, 0, 1) * 255).astype(np.uint8)).save('work/side_rel_preview.png')
Image.fromarray((E1 * 255).astype(np.uint8)).save('work/side_mask_preview.png')
