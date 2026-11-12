# Option 1 without its words: the stone panel cut from the preview, with the carved words
# filled in from the stone around them (OpenCV inpaint), so depth does not carve them twice.
# Run: .venv/bin/python -I make_clean.py
# In:  ref/option-1-preview-chat.jpg (2000 x 1404, panel at 40,84 .. 1960,1364)
#      ref/option-1-words-chat.png   (1536 x 1024 word map, white = letter)
# Out: work/panel.png, work/words.png (1920 x 1280), work/no-words.png, work/no-words-mask.png
import os, numpy as np, cv2
from PIL import Image
os.makedirs('work', exist_ok=True)
panel = Image.open('ref/option-1-preview-chat.jpg').convert('RGB').crop((40, 84, 1960, 1364))
W, H = panel.size
words = Image.open('ref/option-1-words-chat.png').convert('L').resize((W, H), Image.LANCZOS)
panel.save('work/panel.png'); words.save('work/words.png')

m = (np.asarray(words) > 30).astype(np.uint8)
# the carved letters cast a small shade and catch a highlight around them: grow the hole to cover both
m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
bgr = cv2.cvtColor(np.asarray(panel), cv2.COLOR_RGB2BGR)
clean = cv2.inpaint(bgr, m * 255, 9, cv2.INPAINT_TELEA)
# inpaint leaves a flat smear: give it back the stone's fine grain, borrowed from just beside each hole
grain = bgr.astype(np.float32) - cv2.GaussianBlur(bgr, (0, 0), 2).astype(np.float32)
grain = np.roll(grain, 24, axis=0)
soft = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2)[..., None]
clean = np.clip(clean.astype(np.float32) + soft * grain * 0.8, 0, 255).astype(np.uint8)
cv2.imwrite('work/no-words.png', clean)
cv2.imwrite('work/no-words-mask.png', m * 255)
print('clean', W, H, 'hole px', int(m.sum()))
