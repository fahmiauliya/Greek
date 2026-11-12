# Builds src/hero-v7-scroll5.js from src/hero-v7-scroll3.js (the scroll pages before it stay as they are).
# The coordinator's approved burn5() (burn5.glsl, verbatim) with the helpers from burn4.glsl (bh2, bh1, bgn,
# bfbm4, bridge, bss; burn() itself dropped). 400vh page, p = scrollY / (3 * innerHeight). The hole lights
# the relief (b.rgb += warm * k * light.z * (N.L - L.z), flat wall unchanged); the section underneath gets a
# CSS brightness glare E = 2^(7.5 g^1.5), g = 1 - smoothstep(0.30, 0.62, p), none from p 0.62.
# The burn runs at every p (a small live spark at the centre at p = 0). Canvas hidden at p >= 0.999.
# Run: python3 build_hero_v7_scroll5_js.py
import pathlib, re

s = pathlib.Path('src/hero-v7-scroll3.js').read_text(encoding='utf-8')
h = pathlib.Path('burn4.glsl').read_text(encoding='utf-8')
h = re.sub(r'\bbfbm\b', 'bfbm4', h[:h.index('vec4 burn(')])
b5 = pathlib.Path('burn5_fast.glsl').read_text(encoding='utf-8')   # burn5 with the spark/fly/corner math skipped where it provably adds nothing
K = 0.6
def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:160]))
    s = s.replace(old, new)

rep("document.title = 'Greek hero v7 scroll 3';", "document.title = 'Greek hero v7 scroll 5';")
rep("  #scroll-space { height: 200vh; }", "  #scroll-space { height: 400vh; }")
rep("  return Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1);",
    "  return Math.min(Math.max(window.scrollY / (3 * window.innerHeight), 0), 1);")
rep("    uniform float burnP, hoverOn, burnTime, carveLight;",
    "    uniform float burnP, hoverOn, burnTime, carveLight;\n    uniform float reliefK;\n    // ---- burn helpers (burn4.glsl) and the approved burn5 (burn5.glsl)\n" + h + b5)
rep("    burnP: U(0), hoverOn: U(1), burnTime: U(0), carveLight: U(1),",
    "    burnP: U(0), hoverOn: U(1), burnTime: U(0), carveLight: U(1), reliefK: U(%s)," % K)
a = s.index("      // ------------------------------------------------ the burn (v3): shape deterministic in burnP, plus a live layer")
b = s.index("      gl_FragColor = vec4(c * alpha, alpha);")
s = s[:a] + """      // ------------------------------------------------ the burn (v5): burn5(), at every p, premultiplied
      vec3 holeLight;
      vec4 bo = burn5(c, vUv * view, view, burnP, burnTime, holeLight);
      vec3 Lb = normalize(vec3(holeLight.xy * 0.94, 0.34));
      bo.rgb += vec3(1., .93, .82) * reliefK * holeLight.z * (dot(n, Lb) - Lb.z);   // the hole lights the relief only
      bo.rgb = clamp(bo.rgb, 0.0, 1.0);
      gl_FragColor = bo;
""" + s[b + len("      gl_FragColor = vec4(c * alpha, alpha);"):]
rep("  renderer.domElement.style.pointerEvents = p > 0.5 ? 'none' : 'auto';",
    "  renderer.domElement.style.pointerEvents = p > 0.5 ? 'none' : 'auto';\n"
    "  renderer.domElement.style.visibility = p >= 0.999 ? 'hidden' : 'visible';\n"
    "  { const x = Math.min(Math.max((p - 0.30) / (0.62 - 0.30), 0), 1), g = 1 - x * x * (3 - 2 * x);   // the glare (= bexposureE)\n"
    "    nextSec.style.filter = p >= 0.62 ? 'none' : 'brightness(' + Math.pow(2, 7.5 * Math.pow(g, 1.5)).toFixed(4) + ')'; }")
rep("    nextWash.style.opacity = (0.505 * (1 - u2 * u2 * (3 - 2 * u2))).toFixed(3); }",
    "    nextWash.style.opacity = '0'; }")
rep("  u.carveLight.value = window.__carveLightOff ? 0 : 1;   // (test hook)",
    "  u.carveLight.value = window.__carveLightOff ? 0 : 1;   // (test hook)\n  u.reliefK.value = window.__reliefK !== undefined ? window.__reliefK : %s;" % K)
rep("  nextSec.style.display = p > 0.0001 ? 'flex' : 'none';", "  nextSec.style.display = 'flex';                       // v5: the spark's hole is open from p = 0 (glare-white)")
pathlib.Path('src/hero-v7-scroll5.js').write_text(s, encoding='utf-8')
print('src/hero-v7-scroll5.js written')
