# The contact wall as a round fluted column carrying a spiral frieze band (Trajan's column), the tile wrapped once
# round it (W texels round, H = one turn's rise: the band climbs H per turn, so the tile repeats seamlessly).
# STAGE 1 (a test, no scenes): the fluted shaft (24 flutes with fillets), the band (a sunk field where the story will
# be carved) edged above by an egg-and-dart moulding and below by a meander, and a few placeholder blocks showing
# where the scenes sit and how tall a figure is. Writes work/story/story-height.npy, story-mask.npy, layout.json,
# so story_bake.py bakes it the same way (fractures, the hero's stone, the maps).
# Run: .venv/bin/python -I mural3d/story_helix.py
import os, sys, json, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE]
import numpy as np
from sprite_field import meander_mask, soft, smoothstep
from shade import clay

WORK = os.path.join(os.path.dirname(HERE), 'work', 'story')
env = lambda k, d: float(os.environ.get(k, d))
W, H = int(env('TILE_W', 8192)), int(env('TILE_H', 1152))
BAND = env('BAND', 560)                      # the frieze field's height (texels): a figure ~ 0.8 of it
MOULD = env('MOULD', 70)                     # each moulding's height
NFL = int(env('FLUTES', 40))
t0 = time.time()
F32 = np.float32

u = np.arange(W, dtype=F32)[None, :]; v = np.arange(H, dtype=F32)[:, None]
slope = H / W                                # the band rises one turn's height per turn
vc = (H * 0.5 + u * slope)                   # the band's centre line (wraps: + H at u = W)
t = ((v - vc + H / 2) % H) - H / 2           # across the band (texels, + down), on the torus
s = u * math.sqrt(1 + slope * slope)         # along it

# the fluted shaft: concave channels with flat fillets between, a little entasis-free
P = W / NFL; ph = (u % P) / P
ch = np.clip((ph - 0.12) / 0.76, 0, 1)
flute = 22 * np.sqrt(np.clip(1 - (2 * ch - 1) ** 2, 0, 1)) * ((ph > 0.12) & (ph < 0.88))
HT = (40 - flute + 2 * np.exp(-((ph - 0.06) / 0.03) ** 2) + 2 * np.exp(-((ph - 0.94) / 0.03) ** 2)).astype(F32) * np.ones_like(v)

hb = BAND / 2
inband = np.abs(t) < hb
field = 6.0 + 2.0 * np.cos(s / 37.0) * 0.0     # the sunk field (flat: the scenes stand on it)
HT = np.where(inband, field, HT)
# the mouldings: above, egg-and-dart over a bead; below, a meander between two fillets
up = (t < -hb) & (t > -hb - MOULD); dn = (t > hb) & (t < hb + MOULD)
q = (-t - hb) / MOULD                          # 0 at the field .. 1 at the shaft (above)
egg_p = 74.0; e = ((s % egg_p) / egg_p) - 0.5
egg = np.sqrt(np.clip(1 - (e / 0.36) ** 2 - ((q - 0.55) / 0.36) ** 2, 0, 1))
dart = np.clip(1 - np.abs(np.abs(e) - 0.5) / 0.05, 0, 1) * smoothstep(0.75, 0.2, q) * (q > 0.15)
cup = np.clip(1 - ((np.abs(e) - 0.42) / 0.06) ** 2, 0, 1) * (q > 0.2) * (q < 0.9)
ed = 44 + 22 * egg + 10 * dart + 8 * cup + 8 * np.exp(-((q - 0.08) / 0.06) ** 2) + 10 * np.exp(-((q - 0.95) / 0.06) ** 2)
HT = np.where(up, ed, HT)
qd = (t - hb) / MOULD                          # 0 at the field .. 1 at the shaft (below)
m = soft(meander_mask(s, np.clip(qd, 0, 1), 64.0), 2)
md = 46 + 10 * m + 8 * np.exp(-((qd - 0.03) / 0.04) ** 2) + 8 * np.exp(-((qd - 0.97) / 0.04) ** 2)
HT = np.where(dn, md, HT)
MK = np.where(up | dn, 1.0, 0.0).astype(F32)   # (the mouldings count as carving: dark polished)

# placeholder blocks: where the five scenes will stand, a figure's height (rounded, domed)
SCENES = ['apollo', 'warrior', 'athena', 'offering', 'garden']
LAYOUT = {'tile': [W, H], 'vslope': 56.0 / 36.0, 'pieces': [], 'heads': [], 'scenes': [], 'helix': {'band': BAND, 'mould': MOULD, 'flutes': NFL}}
for k, name in enumerate(SCENES):
    cu = (k + 0.5) * W / 5; cvv = (H * 0.5 + cu * slope) % H
    for (dx, w_, h_) in ((-260, 220, 300), (0, 300, 0.82 * BAND), (300, 240, 360)):
        x0 = cu + dx
        d = np.maximum(np.abs(((u - x0 + W / 2) % W) - W / 2) / (w_ / 2), np.abs(t - (hb - h_ / 2 - 20)) / (h_ / 2))
        blk = np.where(d < 1, field + 60 * np.sqrt(np.clip(1 - d ** 6, 0, 1)), 0)
        HT = np.maximum(HT, blk.astype(F32)); MK = np.maximum(MK, (d < 1).astype(F32))
    LAYOUT['scenes'].append({'name': name, 's': (k + 0.5) / 5, 'x': cu, 'y': cvv})
HT = HT - HT.min()
np.save(os.path.join(WORK, 'story-height.npy'), HT.astype(F32)); np.save(os.path.join(WORK, 'story-mask.npy'), MK.astype(np.float16))
LAYOUT['relief'] = float((MK > 0.5).mean())
json.dump(LAYOUT, open(os.path.join(WORK, 'layout.json'), 'w'), indent=1)
clay(HT[::4, ::4] / 4, os.path.join(WORK, 'helix-clay.png'))
print('helix %dx%d, band %d, zmax %.0f, %.1fs' % (W, H, BAND, HT.max(), time.time() - t0))
