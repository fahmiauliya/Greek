# Builds src/hero-v7.js from src/hero.js (the 2:1 page) for v7's maps, which carry a 128 px margin of
# rendered wall on every side (4096 x 2176 around the 3840 x 1920 frame). The page shows the centre at 100%;
# `zoom` (1 = normal) lets the reveal page start zoomed out into the margin. Run: python3 build_hero_v7_js.py
import pathlib, re

s = pathlib.Path('src/hero.js').read_text(encoding='utf-8')
def rep(old, new, n=1):
    global s
    k = s.count(old)
    if k != n: raise SystemExit('found %d times:\n%s' % (k, old[:160]))
    s = s.replace(old, new)

rep("document.title = 'Greek hero';", "document.title = 'Greek hero v7';")
rep("const IMG_ASPECT = 2;", "const CORE = [128 / 4096, 128 / 2176, 3840 / 4096, 1920 / 2176];   // v7 maps: the frame inside the margin\nconst IMG_ASPECT = 2;")
rep("    fit: U(new THREE.Vector4(0, 0, 1, 1)),", "    fit: U(new THREE.Vector4(0, 0, 1, 1)),\n    core: U(new THREE.Vector4(...CORE)), zoom: U(1),")
rep("    uniform vec4 fit, torch;", "    uniform vec4 fit, torch, core;\n    uniform float zoom;")
rep("      vec2 tuv = vec2(uv.x, 1.0 - uv.y);\n",
    "      vec2 tuv = vec2(uv.x, 1.0 - uv.y);\n"
    "      tuv = 0.5 + (tuv - 0.5) / zoom;                 // zoom < 1 shows the rendered margin around the frame\n"
    "      vec2 muv = core.xy + tuv * core.zw;            // where the frame sits in the v7 maps\n")
# every map lookup (not the trail, which lives in frame coordinates) goes through muv
shader_start = s.index('fragmentShader: `', s.index('const showMat'))
shader_end = s.index('`,', shader_start + 20)
body = s[shader_start:shader_end]
body = re.sub(r'texture2D\((plaster|mask|normalMap|foldMap|shapeNormal|heightMap), tuv', r'texture2D(\1, muv', body)
s = s[:shader_start] + body + s[shader_end:]
rep("  cx.drawImage(img, 0, 0, maskW, maskH);",
    "  cx.drawImage(img, CORE[0] * img.width, CORE[1] * img.height, CORE[2] * img.width, CORE[3] * img.height, 0, 0, maskW, maskH);")
s = s.replace("'/hero/", "'/hero-v7/")
pathlib.Path('src/hero-v7.js').write_text(s, encoding='utf-8')
print('src/hero-v7.js written; map lookups via muv:', body.count('muv)') + body.count('muv,'))
