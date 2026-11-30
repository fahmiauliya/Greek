# Depth for the Option 1 relief, from Depth Anything V2 Small (Apache-2.0).
# Run: HF_HOME=.hf .venv/bin/python -I run_depth.py IMAGE OUT.npy [SHORT_SIDE]
#   SHORT_SIDE: model input size (default 518, the model's own; larger = finer detail, less global sense)
# Writes OUT.npy (float32, same size as the image, larger = nearer the viewer, 0..1)
# and OUT.png (8-bit preview).
import sys, numpy as np, torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForDepthEstimation

src, out = sys.argv[1], sys.argv[2]
SIDE = int(sys.argv[3]) if len(sys.argv) > 3 else 518
import os
M = os.environ.get('DEPTH_MODEL', 'depth-anything/Depth-Anything-V2-Small-hf')   # (DEPTH_MODEL=...-Large-hf: finer forms)
img = Image.open(src).convert('RGB')
proc = AutoImageProcessor.from_pretrained(M)
model = AutoModelForDepthEstimation.from_pretrained(M).eval()   # CPU only

def run(im):
    with torch.no_grad():
        x = proc(images=im, return_tensors='pt', size={'height': SIDE, 'width': SIDE})
        d = model(**x).predicted_depth[None]                      # 1 x 1 x h x w, relative inverse depth
        d = torch.nn.functional.interpolate(d, size=im.size[::-1], mode='bicubic', align_corners=False)
    return d[0, 0].numpy().astype(np.float32)

# average with the mirrored image, so the model's left/right habits cancel out
d = 0.5 * (run(img) + run(img.transpose(Image.FLIP_LEFT_RIGHT))[:, ::-1])
d = (d - d.min()) / max(float(d.max() - d.min()), 1e-6)
np.save(out, d.astype(np.float32))
Image.fromarray((d * 255).astype(np.uint8)).save(out.replace('.npy', '.png'))
print('depth', d.shape, 'saved', out)
