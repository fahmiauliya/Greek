"""The story stills (tools/capture_story_stills.mjs) to lossy WebP, quality 90; the PNGs removed."""
import glob, os
from PIL import Image
for png in glob.glob('public/projects/*/story-*/*.png'):
    Image.open(png).convert('RGB').save(png[:-4] + '.webp', quality=90, method=6)
    os.remove(png)
    print(png[:-4] + '.webp', os.path.getsize(png[:-4] + '.webp') // 1024, 'KB')
