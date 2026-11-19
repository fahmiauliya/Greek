# side by side: each figure's clay and its reference panel crop
import sys, numpy as np
sys.path.insert(0, 'mural3d'); from shade import clay
from PIL import Image
D = '/private/tmp/claude-502/m3/figs/'
refs = {'athena1': ('pair-1', 0, 5, 145, 805), 'apollo1': ('pair-1', 521, 10, 410, 710), 'athena2': ('pair-2', 0, 156, 180, 850),
        'apollo2': ('pair-2', 518, -20, 335, 925), 'foliage': ('foliage', 0, 600, 60, 820)}
tiles = []
for n in sys.argv[1:] or refs:
    f, ox, x0, y0, s = refs[n]
    H = np.load(D + n + '.npy'); clay(H, D + n + '.png')
    ref = Image.open('ref/carvings/%s.png' % f).convert('L').crop((ox + x0, y0, ox + x0 + s, y0 + s))
    a = Image.open(D + n + '.png').resize((400, 400)); b = ref.resize((400, 400))
    t = Image.new('L', (800, 400)); t.paste(a, (0, 0)); t.paste(b, (400, 0)); tiles.append(t)
c = Image.new('L', (800, 400 * len(tiles)))
for i, t in enumerate(tiles): c.paste(t, (0, 400 * i))
c.save(D + 'cmp.png')
