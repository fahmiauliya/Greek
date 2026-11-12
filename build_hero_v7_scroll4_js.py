# Builds src/hero-v7-scroll4.js from src/hero-v7-scroll3.js (which stays as it is).
# The wall stays v7 white (scroll3's lights-down and burn light are gone); the burn is the coordinator's
# approved burn() from burn4.glsl, used verbatim except that its bfbm is renamed bfbm4 (the page already
# has a bfbm). It runs as the last step of the hero shader and returns premultiplied rgba; the hole shows
# the real dark section with the 4 cards. The canvas hides at p >= 0.999.
# Run: python3 build_hero_v7_scroll4_js.py
import pathlib, re

s = pathlib.Path('src/hero-v7-scroll3.js').read_text(encoding='utf-8')
g = pathlib.Path('burn4.glsl').read_text(encoding='utf-8')
g = re.sub(r'\bbfbm\b', 'bfbm4', g)
def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:160]))
    s = s.replace(old, new)

rep("document.title = 'Greek hero v7 scroll 3';", "document.title = 'Greek hero v7 scroll 4';")
rep("    uniform float burnP, hoverOn, burnTime, carveLight;",
    "    uniform float burnP, hoverOn, burnTime, carveLight;\n    // ---- the approved burn (burn4.glsl)\n" + g.replace('`', ''))
a = s.index("      // ------------------------------------------------ the burn (v3): shape deterministic in burnP, plus a live layer")
b = s.index("      gl_FragColor = vec4(c * alpha, alpha);")
s = s[:a] + """      // ------------------------------------------------ the burn (v4): the approved burn(), last step, premultiplied
      if (burnP > 0.0001) {
        // early-out (performance): far outside or deep inside the edge, burn() reduces to the wall or the wash
        float bp = burnP;
        float Rb = .012 * smoothstep(0., .06, bp) + .26 * smoothstep(.04, .38, bp) + .16 * smoothstep(.40, .50, bp)
                 + 1.6 * pow(clamp((bp - .50) / .45, 0., 1.), 2.4) + .35 * smoothstep(.95, 1., bp);
        vec2 qb = (vUv - 0.5) * vec2(view.x / view.y, 1.0);
        float rb = length(qb);
        float wA = pow(1. - smoothstep(.40, .82, bp), 1.6);
        if (rb > 1.45 * Rb + 0.12) gl_FragColor = vec4(c, 1.0);
        else if (Rb > 0.15 && rb < 0.6 * Rb - 0.06) gl_FragColor = vec4(vec3(1., .985, .96) * wA, wA);
        else gl_FragColor = burn(c, vUv * view, view, burnP, burnTime);
      }
      else gl_FragColor = vec4(c, 1.0);
""" + s[b + len("      gl_FragColor = vec4(c * alpha, alpha);"):]
rep("  renderer.domElement.style.pointerEvents = p > 0.5 ? 'none' : 'auto';",
    "  renderer.domElement.style.pointerEvents = p > 0.5 ? 'none' : 'auto';\n"
    "  renderer.domElement.style.visibility = p >= 0.999 ? 'hidden' : 'visible';")
# the dark section shows as it is in the hole (burn() carries its own white wash)
rep("    nextWash.style.opacity = (0.505 * (1 - u2 * u2 * (3 - 2 * u2))).toFixed(3); }",
    "    nextWash.style.opacity = '0'; }                                                   // the wash is drawn by burn() now")
assert 'precision' not in g
pathlib.Path('src/hero-v7-scroll4.js').write_text(s, encoding='utf-8')
print('src/hero-v7-scroll4.js written')
