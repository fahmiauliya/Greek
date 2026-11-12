# Builds src/hero.js from B2's src/v4b2.js by exact replacements (each must match once),
# so every change from B2 is listed here. Run: python3 build_hero_js.py
#   - v2: 2:1 maps from make_hero.py (public/hero/), frame 2 wide and 1 tall as in B2; the sketch is the middle 3:2
#   - full-screen background (the maps cover the window), no text or UI
#   - B2's white torch and metal unchanged; the metal shows only where the cursor touches the mask
import hashlib, pathlib

s = pathlib.Path('../src/v4b2.js').read_text(encoding='utf-8')
assert hashlib.sha256(s.encode()).hexdigest() == '9a7328062bd325e03f3108240020b7497627a983e7a75dd379242b4a1b96a697', 'not the approved B2 page'

def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:200]))
    s = s.replace(old, new)

rep(s[:s.index("import * as THREE from 'three';")], '''// Greek hero background, Option 1 (carved words), with Variant B2's white torch and metal.
// A full-screen background: the stone relief covers the window; the torch follows the cursor,
// and the carving turns to metal only where the cursor touches it (mask.png).
// public/hero/ holds the maps from make_hero.py (same view, pixel aligned, 2:1; the sketch is the middle 3:2):
//   plaster.jpg, normal.png, shape.png, height.png, fold.png, mask.png, relief.json
// Built from src/v4b2.js by build_hero_js.py.
''')

rep("const IMG_ASPECT = 2;           // the maps are 2:1\nconst POT = 0.71;               // pot height as a share of the image\n",
    "const IMG_ASPECT = 2;           // the maps are 2:1 (v2: the wall runs on left and right)\nconst FH = 2 / IMG_ASPECT;      // frame height (the frame is 2 wide, as in B2)\nconst POT = 0.42;               // brush scale: the hero's objects are smaller than B2's pot (0.71); v1 was 0.55 on a 3:2 frame\n")
rep("document.title = 'Greek pot, Variant B2';", "document.title = 'Greek hero';")

# trail buffer: 3:2 and frame-height coordinates
rep("let rtA = new THREE.WebGLRenderTarget(1024, 512, rtOpts);\nlet rtB = new THREE.WebGLRenderTarget(1024, 512, rtOpts);\n",
    "let rtA = new THREE.WebGLRenderTarget(2048, 1024, rtOpts);\nlet rtB = new THREE.WebGLRenderTarget(2048, 1024, rtOpts);\n")
rep("  defines: { MAXP },\n  fragmentShader: `\n    uniform sampler2D prev;",
    "  defines: { MAXP, FH: FH.toFixed(6) },\n  fragmentShader: `\n    uniform sampler2D prev;")
rep("      vec2 q = vec2(vUv.x * 2.0, 1.0 - vUv.y);\n", "      vec2 q = vec2(vUv.x * 2.0, (1.0 - vUv.y) * FH);\n")

# composite: the surface point in frame units
rep("    mode: U(VIEW),\n  },\n  fragmentShader: `", "    mode: U(VIEW),\n  },\n  defines: { FH: FH.toFixed(6) },\n  fragmentShader: `")
rep("      vec3 P = vec3(tuv.x * 2.0 - 1.0, tuv.y - 0.5, heightMin",
    "      vec3 P = vec3(tuv.x * 2.0 - 1.0, (tuv.y - 0.5) * FH, heightMin")

# pointer: frame units, x 0..2, y 0..FH from the top
rep("  maskW = 512; maskH = 256;\n", "  maskW = 1024; maskH = 512;\n")
rep("function onPotAt(x, y) {        // image coords: x 0..2, y 0..1 from the top\n  const i = Math.floor((x / IMG_ASPECT) * maskW), j = Math.floor(y * maskH);\n",
    "function onPotAt(x, y) {        // frame coords: x 0..2, y 0..FH from the top\n  const i = Math.floor((x / 2) * maskW), j = Math.floor((y / FH) * maskH);\n")
rep("  return { x: ((e.clientX - fit.x) / fit.w) * IMG_ASPECT, y: (e.clientY - fit.y) / fit.h };\n",
    "  return { x: ((e.clientX - fit.x) / fit.w) * 2, y: ((e.clientY - fit.y) / fit.h) * FH };\n")
rep("  pointer.x = p.x - 1; pointer.y = 0.5 - p.y;\n", "  pointer.x = p.x - 1; pointer.y = FH / 2 - p.y;\n")

rep("  fetch('/v4b2/relief.json')", "  fetch('/hero/relief.json')")
rep("map((f) => load('/v4b2/' + f))", "map((f) => load('/hero/' + f))")
rep("window.__greek = {", "window.__hero = {")
rep("  window.__greek.ready = true;", "  window.__hero.ready = true;")

for must in ("warmth: 0.0", "background: #e9e9e8", "* k;", "ptsData[i * 4 + 2] = !p.on ? 0"):
    assert must in s, must
pathlib.Path('src').mkdir(exist_ok=True)
pathlib.Path('src/hero.js').write_text(s, encoding='utf-8')
print('src/hero.js written', hashlib.sha256(s.encode()).hexdigest()[:12])
