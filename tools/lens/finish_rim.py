# The rim render's last step (Dec 2): its shadow's faint tail reached the frame's edge and showed as a square edge on
# the light content; it dies out radially before the edge (455 -> 498 px of the 1000 px frame). Then the site's webp.
# Run: python finish_rim.py rim-1000.png ../../public/projects/lens/rim.webp
import sys, numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32)
H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot(xx - (W - 1) / 2, yy - (H - 1) / 2)
t = np.clip((r - 0.455 * W) / (0.043 * W), 0, 1); im[..., 3] *= 1 - t * t * (3 - 2 * t)
Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(sys.argv[2], 'WEBP', quality=90, method=6)
