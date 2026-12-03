# Greek magnifier rim, height field (Dec 2, fahmi's lens ref): a round lens frame in the Skills-coin grey metal.
# From the glass out: a polished lip, a honed bezel band engraved with the Greek numerals Αʹ..Ηʹ (Ϛʹ for 6) and ticks,
# a short meander (Greek key) at the bottom, then a bead-and-reel ring (astragal) with a Φ cartouche at 3 o'clock.
# Grid GH x GH, outer radius RO (grid px). Heights in grid px. Outputs lens-height.npy, lens-polish.png, lens-dirt.png.
# Run: python make_lens.py OUT_DIR
import os, sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
import scipy.ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
E = lambda k, d: float(os.environ.get(k, d))
GH, RO = 1200, 580.0
c = (GH - 1) / 2
SS = 4                                    # supersampling for the engraving masks
gb = lambda a, s: ndi.gaussian_filter(a.astype(np.float32), s)
yy, xx = np.mgrid[0:GH, 0:GH].astype(np.float32)
dx, dy = xx - c, yy - c
r = np.hypot(dx, dy) / RO                 # 0 centre .. 1 outer edge
th = np.degrees(np.arctan2(dx, -dy)) % 360  # clockwise from 12 o'clock

RG, L1, G1, B0, B1, G2, A0, A1 = 0.715, 0.760, 0.772, 0.772, 0.895, 0.905, 0.905, 0.985
# ---- radial profile -----------------------------------------------------------------
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
h = np.zeros((GH, GH), np.float32)
# lip: a rounded bead from the glass up, top at ~0.737
lipc, lipw = 0.7375, (L1 - RG) / 2
lip = 8 + 15 * np.sqrt(np.clip(1 - ((r - lipc) / lipw) ** 2, 0, 1))
h = np.where((r >= RG) & (r < L1), lip, h)
h = np.where((r >= L1) & (r < B0 + 0.004), 8.0, h)                          # groove
band = 12.5 + 0.8 * np.sin(np.clip((r - B0) / (B1 - B0), 0, 1) * math.pi)    # the bezel: honed, a hair convex
h = np.where((r >= B0 + 0.004) & (r < B1), band, h)
h = np.where((r >= B1) & (r < A0), 7.0, h)                                   # groove
h = np.where((r >= A0) & (r <= A1), 8.0, h)                                  # the astragal's base
edge = 8.0 * np.sqrt(np.clip(1 - ((r - A1) / (1.0 - A1)) ** 2, 0, 1))
h = np.where(r > A1, edge, h)
h = gb(h, 1.1)
polish = np.zeros_like(h)
polish = np.maximum(polish, smooth(0.0, 1.0, (lip - 16) / 6) * ((r >= RG) & (r < L1)))
# ---- bead and reel ---------------------------------------------------------------------
N = 36
rm = (A0 + A1) / 2; hw = (A1 - A0) / 2 * RO
P = 2 * math.pi * rm * RO / N                         # pitch along the arc (grid px)
s = ((th / 360 * 2 * math.pi * rm * RO) % P)          # along the arc inside one unit, 0..P
s = np.where(s > P / 2, s - P, s)                     # -P/2..P/2, the bead at 0
t = (r - rm) * RO                                     # across the ring
a, b = 0.30 * P, hw * 0.86
bead = 12.0 * np.sqrt(np.clip(1 - (s / a) ** 2 - (t / b) ** 2, 0, 1))
sr = np.abs(s) - P / 2                                # distance from the reels' middle (at +-P/2)
ra, rb = 5.2, hw * 0.70
reel = np.maximum(9.0 * np.sqrt(np.clip(1 - ((sr + 8.2) / ra) ** 2 - (t / rb) ** 2, 0, 1)),
                  9.0 * np.sqrt(np.clip(1 - ((sr - 8.2) / ra) ** 2 - (t / rb) ** 2, 0, 1)))
reel = np.maximum(reel, 9.0 * np.sqrt(np.clip(1 - ((np.abs(s) - P / 2 + 8.2) / ra) ** 2 - (t / rb) ** 2, 0, 1)))
ring = (r >= A0 - 0.01) & (r <= A1 + 0.01)
# the Φ cartouche at 3 o'clock: it takes the place of the three beads at 80, 90 and 100 deg and the reels between
# them (the cut ends just inside the reel pairs at 75 and 105 deg, so every bead and reel left is whole)
MK = 90.0
dth = (th - MK + 180) % 360 - 180
deg_px = 2 * math.pi * rm * RO / 360
cart_s = dth * deg_px
CUT = 13.3 * deg_px
ca, cb = CUT - 7, hw * 0.98
q = np.clip(1 - (np.abs(cart_s) / ca) ** 4 - (t / cb) ** 2, 0, 1)     # a long rounded tablet
cart = 14.0 * np.sqrt(q) ** 0.6
in_cart = (np.abs(cart_s) < CUT) & ring
orn = np.where(in_cart, 0, np.maximum(bead, reel))
h = h + np.where(ring, orn, 0) + np.where(in_cart, cart, 0)
polish = np.maximum(polish, np.where(ring & ~in_cart, np.clip((orn - 6) / 6, 0, 1), 0))
polish = np.maximum(polish, np.where(in_cart, np.clip(cart / 13, 0, 1) ** 2, 0))
# ---- engravings (numerals, ticks, meander, the Φ) ---------------------------------------
font_path = os.path.join(HERE, 'GFSNeohellenic.ttf')
big = Image.new('L', (GH * SS, GH * SS), 0); d = ImageDraw.Draw(big)
KER = 'ʹ'
NUMS = ['Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ϛ', 'Ζ', 'Η']
rbm = (B0 + B1) / 2 * RO
CAP = E('CAP', 36)                                        # cap height in grid px
def put_text(txt, ang, rad, cap, img_draw_target):
    f = ImageFont.truetype(font_path, int(cap * SS * 1.42))
    bb = f.getbbox(txt)
    w, hh = bb[2] - bb[0] + 8 * SS, bb[3] - bb[1] + 8 * SS
    g = Image.new('L', (w, hh), 0); ImageDraw.Draw(g).text((4 * SS - bb[0], 4 * SS - bb[1]), txt, font=f, fill=255)
    g = g.rotate(-ang, resample=Image.BICUBIC, expand=True)  # top of the glyph points away from the centre
    px = c + rad * math.sin(math.radians(ang)); py = c - rad * math.cos(math.radians(ang))
    target = img_draw_target
    target.paste(255, (int(px * SS - g.width / 2), int(py * SS - g.height / 2)), g)
START, SPAN = 225.0, 270.0
angs = [START + i * SPAN / 7 for i in range(8)]
for n, ang in zip(NUMS, angs):
    put_text(n + KER, ang % 360, rbm + 1.5, CAP, big)
# ticks on the band's outer edge: a fine one every 3.857 deg, a longer one halfway between numerals
tick_r1 = B1 * RO - 5
for k in range(0, 71):
    ang = START + k * SPAN / 70
    if k % 10 == 0: continue                                # a numeral sits there
    ln = 15 if k % 5 == 0 else 8
    wd = 2.6 if k % 5 == 0 else 1.9
    a_ = math.radians(ang % 360)
    ux, uy = math.sin(a_), -math.cos(a_); vx, vy = -uy, ux
    p0 = (c + ux * (tick_r1 - ln), c + uy * (tick_r1 - ln)); p1 = (c + ux * tick_r1, c + uy * tick_r1)
    poly = [((p0[0] + vx * wd / 2) * SS, (p0[1] + vy * wd / 2) * SS), ((p1[0] + vx * wd / 2) * SS, (p1[1] + vy * wd / 2) * SS),
            ((p1[0] - vx * wd / 2) * SS, (p1[1] - vy * wd / 2) * SS), ((p0[0] - vx * wd / 2) * SS, (p0[1] - vy * wd / 2) * SS)]
    d.polygon(poly, fill=255)
# meander at the bottom, between Ηʹ and Αʹ: a running key drawn on a strip, then bent onto the arc
M0, M1 = 135 + 15, 225 - 15                                 # its angular span
MH = 34.0                                                   # its height (grid px)
arc_len = math.radians(M1 - M0) * rbm
U = MH                                                      # one key unit is as wide as it is tall
nunit = max(1, int(arc_len // U)); Lm = nunit * U
sw = MH / 8.0                                               # stroke
SL = Image.new('L', (int(Lm * SS) + 2, int(MH * SS) + 2), 0); sd = ImageDraw.Draw(SL)
def seg(x0, y0, x1, y1):
    x0, y0, x1, y1 = [v * SS for v in (x0, y0, x1, y1)]
    w2 = sw * SS / 2
    sd.rectangle([min(x0, x1) - w2, min(y0, y1) - w2, max(x0, x1) + w2, max(y0, y1) + w2], fill=255)
# a classic square key, in a unit of 8 x 8 cells (cell = U/8): top rail + bottom rail + the hook
cell = U / 8.0
for k in range(nunit):
    x = k * U
    q = lambda i, j: (x + i * cell, j * cell)
    pts = [q(0.5, 7.5), q(0.5, 0.5), q(6.5, 0.5), q(6.5, 5.5), q(2.5, 5.5), q(2.5, 2.5), q(4.5, 2.5), q(4.5, 3.5)]
    for p, q_ in zip(pts[:-1], pts[1:]): seg(p[0], p[1], q_[0], q_[1])
    seg(x + 0.5 * cell, 7.5 * cell, x + 8.5 * cell, 7.5 * cell)     # the base line runs on into the next unit
seg(Lm - 0.5 * cell, 0.5 * cell, Lm - 0.5 * cell, 7.5 * cell)
SLa = np.asarray(SL, np.float32) / 255
# bend: every engraving-grid px in the bottom arc samples the strip (u along the arc, v across; top outward)
# limit to the bounding box of the bottom arc
bb_y0 = int((c + rbm * 0.80) * SS)
bb_y1 = int((c + rbm + MH) * SS); bb_x0 = int((c - rbm * 0.6) * SS); bb_x1 = int((c + rbm * 0.6) * SS)
Y, X = np.mgrid[bb_y0:bb_y1, bb_x0:bb_x1].astype(np.float32) / SS
DX, DY = X - c, Y - c
RR = np.hypot(DX, DY); AA = np.degrees(np.arctan2(DX, -DY)) % 360
u = (M1 - AA) / (M1 - M0) * Lm                       # left to right as seen from outside (top outward = upside down here)
v = (RR - (rbm - MH / 2)) / MH * MH                  # 0 at the inner side .. MH outer
v = MH - v                                           # the strip's top (v=0) is the outer side
ok = (u >= 0) & (u < Lm) & (v >= 0) & (v < MH)
samp = ndi.map_coordinates(SLa, [np.clip(v * SS, 0, SLa.shape[0] - 1), np.clip(u * SS, 0, SLa.shape[1] - 1)], order=1)
bigA = np.asarray(big, np.float32) / 255
bigA[bb_y0:bb_y1, bb_x0:bb_x1] = np.maximum(bigA[bb_y0:bb_y1, bb_x0:bb_x1], np.where(ok, samp, 0))
# the Φ in its cartouche (upright, the way the coins carry it)
PHI_CAP = E('PHI_CAP', 40)
bigP = Image.new('L', (GH * SS, GH * SS), 0)
put_text('Φ', 0, 0, PHI_CAP, bigP)  # placed at centre first, then moved
# move the Φ to the cartouche centre (3 o'clock, radius rm)
Pa = np.asarray(bigP, np.float32) / 255
shift_x = int(rm * RO * SS)
Pa = np.roll(Pa, shift_x, axis=1)
bigA = np.maximum(bigA, Pa)
# engrave: depth from the edge in, measured on the 4x masks and averaged down
DEP, W = E('DEP', 4.5), E('EW', 2.2)
dist4 = ndi.distance_transform_edt(bigA >= 0.5).astype(np.float32) / SS
prof4 = DEP * np.clip(dist4 / W, 0, 1) ** 0.8
eng = prof4.reshape(GH, SS, GH, SS).mean(axis=(1, 3)); del dist4, prof4
cov = bigA.reshape(GH, SS, GH, SS).mean(axis=(1, 3))
eng = gb(eng, 0.6)
h = h - eng
dirt = np.clip(cov * 1.2, 0, 1)
# wear + a faint hammering, as on the coins (not on the glass side of the lip)
rng = np.random.default_rng(11)
ham = gb(rng.standard_normal((GH, GH)).astype(np.float32), 2.2); ham = ham / (np.abs(ham).max() + 1e-6) * E('HAM', 0.35)
wear = rng.standard_normal((GH // 10, GH // 10)).astype(np.float32)
wear = gb(ndi.zoom(wear, GH / wear.shape[0], order=3), 20); wear = wear / (np.abs(wear).max() + 1e-6) * E('WEAR', 0.5)
inside = (r >= RG) & (r <= 1.0)
h = np.where(inside, h + (ham + wear) * (r > L1), 0)
np.save(os.path.join(OUT, 'lens-height.npy'), h.astype(np.float32))
pol = (np.clip(gb(polish, 1.5), 0, 1) * 255).astype(np.uint8)
Image.fromarray(pol).save(os.path.join(OUT, 'lens-polish.png'))
Image.fromarray((np.clip(gb(dirt, 0.8), 0, 1) * 255).astype(np.uint8)).save(os.path.join(OUT, 'lens-dirt.png'))
prev = (h - h.min()) / (h.max() - h.min()) * 255
Image.fromarray(prev.astype(np.uint8)).save(os.path.join(OUT, 'lens-height-preview.png'))
print('ok', float(h.min()), float(h.max()), 'units', N, 'meander units', nunit)
