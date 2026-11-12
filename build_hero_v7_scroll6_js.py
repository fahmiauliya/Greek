# Builds src/hero-v7-scroll6.js from src/hero-v7-scroll5.js (which stays as it is).
#   - the card section is white like the wall (rgb 232,230,231), card outlines #c9c6c0
#   - burn6 (burn6.glsl, verbatim) via burn6_fast.glsl: the same spark/fly/corner skip as scroll5
#   - sparkIn: 0 until the intro reveal has finished, then smoothstep 0 -> 1 over 0.8 s (1 at once with ?nointro)
#   - the glare filter is set every animation frame from the smoothed p (it already was; kept explicit)
#   - a slower critically damped follow (time constant 0.2 s per pole, ~0.4 s glide)
# Run: python3 build_hero_v7_scroll6_js.py
import pathlib

s = pathlib.Path('src/hero-v7-scroll5.js').read_text(encoding='utf-8')
b5 = pathlib.Path('burn5_fast.glsl').read_text(encoding='utf-8')
b6 = pathlib.Path('burn6_fast.glsl').read_text(encoding='utf-8')
def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:160]))
    s = s.replace(old, new)

rep("document.title = 'Greek hero v7 scroll 5';", "document.title = 'Greek hero v7 scroll 6';")
rep("display: none; background: #2b2a28;", "display: none; background: rgb(232, 230, 231);")
rep("border: 1.5px solid #6d6b67; }", "border: 1.5px solid #c9c6c0; }")
rep(b5, b6)
rep("    uniform float reliefK;", "    uniform float reliefK, sparkIn;")
rep("reliefK: U(0.6),", "reliefK: U(0.6), sparkIn: U(0),")
rep("      vec4 bo = burn5(c, vUv * view, view, burnP, burnTime, holeLight);",
    "      vec4 bo = burn6(c, vUv * view, view, burnP, burnTime, sparkIn, holeLight);")
rep("    const w = 1 / 0.06;", "    const w = 1 / 0.2;                                  // v6: a slower glide (~0.4 s), no overshoot")
rep("function burnUpdate(dt, introRunning) {",
    "let sparkInStart = null;\n"
    "function burnUpdate(dt, introRunning) {\n"
    "  { const su = showMat.uniforms;                       // the resting spark fades in after the reveal\n"
    "    if (introRunning) { sparkInStart = null; su.sparkIn.value = 0; }\n"
    "    else if (params.has('nointro')) su.sparkIn.value = 1;\n"
    "    else { if (sparkInStart === null) sparkInStart = clock(); const x = Math.min(Math.max((clock() - sparkInStart) / 0.8, 0), 1); su.sparkIn.value = x * x * (3 - 2 * x); } }")
pathlib.Path('src/hero-v7-scroll6.js').write_text(s, encoding='utf-8')
print('src/hero-v7-scroll6.js written')
