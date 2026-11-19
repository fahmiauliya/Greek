# A carved panel's head (face, hair, neck) as depth from fahmi's carving, the hero's own method (run_depth.py,
# make_sides.py): Depth Anything V2 Small (Apache-2.0), averaged with its mirror. Only the head (HEAD_BOX, in the
# panel's reference px, with CTX round it for the model's sense of the whole); the rest of the panel stays modelled.
# Out: out/NAME/NAME-head-depth.npy (0 .. 1 over HEAD_BOX, 1 = nearest, UP px per reference px) and a preview png.
# Run: HF_HOME=.hf-cache .venv/bin/python -I make_face_depth.py NAME SRC "x0,y0,x1,y1 panel crop" "HEAD_BOX" "CTX"
#   e.g. apollo ref/carvings/pair-1.png 521,0,1024,1536 180,430,503,880 100,330,503,960
import os, sys
import numpy as np, torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForDepthEstimation

HERE = os.path.dirname(os.path.abspath(__file__))
name, src = sys.argv[1], os.path.join(HERE, sys.argv[2])
tup = lambda s: tuple(int(v) for v in s.split(','))
PANEL, HEAD_BOX, CTX = tup(sys.argv[3]), tup(sys.argv[4]), tup(sys.argv[5])
UP = int(os.environ.get('UP', 4))
M = 'depth-anything/Depth-Anything-V2-Small-hf'
panel = Image.open(src).convert('RGB').crop(PANEL)
img = panel.crop(CTX); img = img.resize((img.width * 2, img.height * 2), Image.LANCZOS)
proc = AutoImageProcessor.from_pretrained(M); model = AutoModelForDepthEstimation.from_pretrained(M).eval()
def run(im):
    with torch.no_grad():
        x = proc(images=im, return_tensors='pt', size={'height': 518, 'width': 518})
        d = model(**x).predicted_depth[None]
        d = torch.nn.functional.interpolate(d, size=im.size[::-1], mode='bicubic', align_corners=False)
    return d[0, 0].numpy().astype(np.float32)
d = 0.5 * (run(img) + run(img.transpose(Image.FLIP_LEFT_RIGHT))[:, ::-1])
s = img.width / (CTX[2] - CTX[0])
x0, y0 = int((HEAD_BOX[0] - CTX[0]) * s), int((HEAD_BOX[1] - CTX[1]) * s)
x1, y1 = int((HEAD_BOX[2] - CTX[0]) * s), int((HEAD_BOX[3] - CTX[1]) * s)
hd = d[y0:y1, x0:x1]
W, H = (HEAD_BOX[2] - HEAD_BOX[0]) * UP, (HEAD_BOX[3] - HEAD_BOX[1]) * UP
hd = np.asarray(Image.fromarray(hd).resize((W, H), Image.BICUBIC), np.float32)
lo, hi = np.percentile(hd, 4), np.percentile(hd, 99.7)
hd = np.clip((hd - lo) / max(hi - lo, 1e-6), 0, 1)
out = os.path.join(HERE, 'out', name); os.makedirs(out, exist_ok=True)
np.save(os.path.join(out, f'{name}-head-depth.npy'), hd)
Image.fromarray((hd * 255).astype(np.uint8)).save(os.path.join(out, f'{name}-head-depth.png'))
print(name, 'head depth', hd.shape, 'from', M)
