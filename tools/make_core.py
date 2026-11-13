# Rebuild work/core/: the v2 shape arrays that make_hero_v5_height.py reads (the step that was missing from the repo).
# Run (from the repo root, after make_clean.py and the two run_depth.py steps in the README):
#     .venv/bin/python -I make_core.py            # both sizes: 2560 x 1280 (tests) and 3840 x 1920 (final)
#     .venv/bin/python -I make_core.py 3840 1920  # one size
# In:  work/no-words.png, work/words.png (make_clean.py), work/depth.npy, work/depth_hi.npy (run_depth.py)
# Out: work/core/v2_{relief,cut,mask,words}_W.npy   from work/core/h_v2.py   (the v2 carving, git tag v2 before the clean repo)
#      work/core/bust_{relief,mask}_W.npy           from work/core/h_bust.py (the bust's neck and chest, missing in v2)
# Both shape scripts write work/hero_*.npy; this moves those into work/core/ under the names above.
# work/hero_*.npy is written again by make_hero_v5_height.py, the next step.
import os, sys, shutil, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
PY = sys.executable
sizes = [(int(sys.argv[1]), int(sys.argv[2]))] if len(sys.argv) > 2 else [(2560, 1280), (3840, 1920)]
need = ['work/no-words.png', 'work/words.png', 'work/depth.npy', 'work/depth_hi.npy']
missing = [f for f in need if not os.path.exists(f)]
if missing:
    sys.exit('make_core.py: missing ' + ', '.join(missing) + ' (run make_clean.py and run_depth.py first, see README)')
os.makedirs('work/core', exist_ok=True)
for W, H in sizes:
    for script, prefix, names in (('work/core/h_v2.py', 'v2', ('relief', 'cut', 'mask', 'words')),
                                  ('work/core/h_bust.py', 'bust', ('relief', 'mask'))):
        print('%s %d x %d' % (script, W, H), flush=True)
        subprocess.run([PY, '-I', script, str(W), str(H)], check=True)
        for n in names:
            shutil.move('work/hero_%s.npy' % n, 'work/core/%s_%s_%d.npy' % (prefix, n, W))
print('work/core done')
