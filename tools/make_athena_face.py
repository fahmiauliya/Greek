# Athena's face, hair and neck as depth from fahmi's carving (tools/ref/carvings/pair-1.png, its left panel), the
# hero's own method (run_depth.py, make_sides.py): Depth Anything V2 Small (Apache-2.0), averaged with its mirror. Only
# the head (HEAD_BOX in make_athena_3d.py's reference px, with some context round it for the model's sense of the
# whole); the helmet, crest and everything else stay modelled. Out: out/athena/athena-head-depth.npy, 0 .. 1 over
# HEAD_BOX (1 = nearest), for make_athena_3d.py (HEAD_DEPTH=...), and a preview png.
# Run: HF_HOME=.hf-cache .venv/bin/python -I make_athena_face.py
import os, sys
import numpy as np, torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForDepthEstimation

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'ref', 'carvings', 'pair-1.png')
HEAD_BOX = (170, 365, 410, 630)                            # (as make_athena_3d.py): the head's box, reference px
CTX = (90, 240, 490, 720)                                 # what the model sees round it
UP = int(os.environ.get('UP', 4))                          # output px per reference px
M = 'depth-anything/Depth-Anything-V2-Small-hf'
img = Image.open(SRC).convert('RGB').crop((0, 0, 503, 1536)).crop(CTX)
img = img.resize((img.width * 2, img.height * 2), Image.LANCZOS)
proc = AutoImageProcessor.from_pretrained(M); model = AutoModelForDepthEstimation.from_pretrained(M).eval()
def run(im):
    with torch.no_grad():
        x = proc(images=im, return_tensors='pt', size={'height': 518, 'width': 518})
        d = model(**x).predicted_depth[None]
        d = torch.nn.functional.interpolate(d, size=im.size[::-1], mode='bicubic', align_corners=False)
    return d[0, 0].numpy().astype(np.float32)
d = 0.5 * (run(img) + run(img.transpose(Image.FLIP_LEFT_RIGHT))[:, ::-1])
# the head's box out of the context, at UP px per reference px
s = img.width / (CTX[2] - CTX[0])
x0, y0 = int((HEAD_BOX[0] - CTX[0]) * s), int((HEAD_BOX[1] - CTX[1]) * s)
x1, y1 = int((HEAD_BOX[2] - CTX[0]) * s), int((HEAD_BOX[3] - CTX[1]) * s)
hd = d[y0:y1, x0:x1]
W, H = (HEAD_BOX[2] - HEAD_BOX[0]) * UP, (HEAD_BOX[3] - HEAD_BOX[1]) * UP
hd = np.asarray(Image.fromarray(hd).resize((W, H), Image.BICUBIC), np.float32)
lo, hi = np.percentile(hd, 4), np.percentile(hd, 99.7)
hd = np.clip((hd - lo) / max(hi - lo, 1e-6), 0, 1)
out = os.path.join(HERE, 'out', 'athena'); os.makedirs(out, exist_ok=True)
np.save(os.path.join(out, 'athena-head-depth.npy'), hd)
# fine luminance detail of the same crop (for the height only, if the depth reads soft)
lum = np.asarray(Image.open(SRC).convert('L').crop((0, 0, 503, 1536)).crop(HEAD_BOX).resize((W, H), Image.LANCZOS), np.float32) / 255
np.save(os.path.join(out, 'athena-head-lum.npy'), lum)
Image.fromarray((hd * 255).astype(np.uint8)).save(os.path.join(out, 'athena-head-depth.png'))
print('head depth', hd.shape, 'from', M)
