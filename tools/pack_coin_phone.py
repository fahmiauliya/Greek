# The phones' coin maps (public/about/phone/, 768 px) from a coin's desktop maps (public/about/, 1536 px), as the
# 26 Nov phone set was made: each map resized (Lanczos) and saved again (normal, shape q72; aux q82; colour q84, its
# alpha q90), its json the same with the new size.
# Run: python3 pack_coin_phone.py NAME [IN_DIR] [OUT_DIR]
import json, os, sys
from PIL import Image

name = sys.argv[1]
src = sys.argv[2] if len(sys.argv) > 2 else '../public/about'
dst = sys.argv[3] if len(sys.argv) > 3 else '../public/about/phone'
W = int(os.environ.get('OUT_W', 768)); os.makedirs(dst, exist_ok=True)
for suf, q in (('-normal', 72), ('-shape', 72), ('-aux', 82), ('', 84)):
    im = Image.open(f'{src}/{name}{suf}.webp'); im.load()
    kw = dict(quality=q, method=6, **({'alpha_quality': 90} if im.mode == 'RGBA' else {}))
    im.resize((W, W * im.size[1] // im.size[0]), Image.LANCZOS).save(f'{dst}/{name}{suf}.webp', **kw)
j = json.load(open(f'{src}/{name}.json')); j['width'], j['height'] = W, W * j['height'] // j['width']
json.dump(j, open(f'{dst}/{name}.json', 'w'))
for f in sorted(os.listdir(dst)):
    if f.startswith(name + '.') or f.startswith(name + '-'): print(f, os.path.getsize(f'{dst}/{f}'))
