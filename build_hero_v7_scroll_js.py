# Builds src/hero-v7-scroll.js from src/hero-v7-reveal4.js (reveal4 stays as it is).
# Same intro reveal, hover and stone; plus a scroll-driven burn transition into the next section:
#   - a 200vh scroll area; the hero canvas is fixed on top, the next section (4 empty portrait rectangles,
#     side by side, thin grey outlines on #ecebe9) sits underneath
#   - burn progress p = scrollY / innerHeight (0..1), followed by a critically damped smoother (~0.12 s)
#   - a small molten-silver spot ignites at the screen centre, then the wall burns open from it: a ragged
#     torn edge (domain-warped fbm in coordinates scaled by the hole radius, so the same p always gives the
#     same shape, scrolling down or up), a thin molten-silver rim, a fractured stone bevel just outside it,
#     and fine silver sparks along and just ahead of the edge; the hole grows slowly, then fast, past the corners
#   - what shows through starts a little lighter and settles by p = 1
#   - the torch and metal hover only work at p = 0 and fade out as the burn starts
#   - prefers-reduced-motion: a plain cut at p = 0.5
# Run: python3 build_hero_v7_scroll_js.py
import pathlib

s = pathlib.Path('src/hero-v7-reveal4.js').read_text(encoding='utf-8')
def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:160]))
    s = s.replace(old, new)

rep("document.title = 'Greek hero v7 reveal 4';", "document.title = 'Greek hero v7 scroll';")
rep("  html, body { margin: 0; height: 100%; background: #ecebe9 url(/hero-v7-reveal2/frames/f00.jpg) no-repeat; overflow: hidden; }\n"
    "  canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; }",
    "  html, body { margin: 0; background: #ecebe9 url(/hero-v7-reveal2/frames/f00.jpg) no-repeat fixed; overflow-x: hidden; }\n"
    "  canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; z-index: 2; }\n"
    "  #scroll-space { height: 200vh; }\n"
    "  #next { position: fixed; inset: 0; z-index: 1; display: none; background: #ecebe9; align-items: center; justify-content: center; gap: 2vw; }\n"
    "  #next .card { width: calc((80vw - 6vw) / 4); max-height: 80vh; aspect-ratio: 3 / 4; box-sizing: border-box; border: 1.5px solid #9a9a98; }\n"
    "  #next-wash { position: absolute; inset: 0; background: #ffffff; opacity: 0; pointer-events: none; }")
rep("const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, preserveDrawingBuffer: MANUAL });",
    "const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: MANUAL });\n"
    "renderer.setClearColor(0x000000, 0);\n"
    "// the scroll space and the next section (4 empty portrait rectangles), under the hero canvas\n"
    "history.scrollRestoration = 'manual';\n"
    "const scrollSpace = document.createElement('div'); scrollSpace.id = 'scroll-space'; document.body.appendChild(scrollSpace);\n"
    "const nextSec = document.createElement('div'); nextSec.id = 'next';\n"
    "nextSec.innerHTML = '<div class=\"card\"></div><div class=\"card\"></div><div class=\"card\"></div><div class=\"card\"></div><div id=\"next-wash\"></div>';\n"
    "document.body.appendChild(nextSec);\n"
    "const nextWash = nextSec.querySelector('#next-wash');")

# ---- shader: uniforms, the hover gate, and the burn
rep("    mode: U(VIEW),", "    mode: U(VIEW),\n    burnP: U(0), hoverOn: U(1), burnTime: U(0),")
rep("    uniform int mode;", """    uniform int mode;
    uniform float burnP, hoverOn, burnTime;
    float bh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float bnoise(vec2 p) {
      vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(bh(i), bh(i + vec2(1.0, 0.0)), u.x), mix(bh(i + vec2(0.0, 1.0)), bh(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float bfbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * bnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }""")
rep("      float a = smoothstep(th - edge, th + edge, t) * k;", "      float a = smoothstep(th - edge, th + edge, t) * k * hoverOn;   // the hover only before the burn")
rep("      gl_FragColor = vec4(c, 1.0);\n    }\n  `,", """      // ------------------------------------------------ the burn (deterministic in burnP)
      float alpha = 1.0;
      if (burnP > 0.0001) {
        vec2 q = (vUv - 0.5) * vec2(view.x / view.y, 1.0);          // screen centre, height units, y up
        float r = length(q); vec2 dir = r > 1e-5 ? q / r : vec2(0.0, 1.0);
        float pxu = 1.0 / view.y;
        float ig = smoothstep(0.0, 0.15, burnP);                      // the ignite
        float tt = clamp((burnP - 0.12) / 0.88, 0.0, 1.0);
        float Rh = 1.7 * pow(tt, 1.9);                                // the hole: slow, then fast, past the corners
        float Rs = max(0.03 * ig + Rh, 0.02);                         // the noise is scaled with the hole, so a given p
        vec2 sN = q / Rs;                                             // always gives the same torn shape
        vec2 w = vec2(bfbm(sN * 1.6 + 3.1), bfbm(sN * 1.6 + 7.7)) - 0.5;
        float rag = (bfbm(sN * 2.4 + w * 1.7) - 0.5) * 0.34 + (bfbm(sN * 8.5 + w * 3.0) - 0.5) * 0.10;
        float d = Rh > 1e-4 ? r - Rh * (1.0 + rag) : 1.0;             // < 0 inside the hole
        vec2 L2 = normalize(vec2(-0.55, 0.62));
        // the fractured stone just outside the hole: a bevel lit from the top left, a soft shadow beyond
        float wM = 0.0032, wS = 0.014;
        float bev = 1.0 - smoothstep(wM, wM + wS, d);
        float face = dot(-dir, L2);
        c *= 1.0 + bev * step(0.0, d) * (0.10 * face - 0.05);
        c *= 1.0 - 0.06 * smoothstep(wM + wS * 2.5, wM, d) * step(wM, d) * max(-face, 0.0);
        // the molten-silver rim on the edge (metal shading, fixed key light, shines without the cursor)
        float rim = smoothstep(-wM * 0.6, 0.0, d) * (1.0 - smoothstep(wM * 0.6, wM * 1.4, d));
        float spec = pow(max(dot(-dir, L2) * 0.5 + 0.5, 0.0), 6.0);
        vec3 silverRim = vec3(0.36, 0.38, 0.41) + vec3(0.62) * spec + vec3(0.12, 0.12, 0.13) * cave(vec3(-dir, 0.4));
        c = mix(c, silverRim, rim);
        // sparks: fine silver specks along and just ahead of the edge (their place is fixed by p; they only shimmer)
        float sp = 0.0;
        if (Rh > 0.01 && burnP < 0.995) {
          float ang = atan(q.y, q.x), N = 260.0, cell = floor((ang + 3.14159265) / 6.2831853 * N);
          float rEdge = r - d;
          for (int j = -1; j <= 1; j++) {
            float cj = cell + float(j);
            float h1 = bh(vec2(cj, 1.7)), h2 = bh(vec2(cj, 9.3)), h3 = bh(vec2(cj, 4.1));
            if (h1 > 0.55) continue;
            float aS = (cj + 0.5 + (h2 - 0.5) * 0.8) / N * 6.2831853 - 3.14159265;
            float rS = rEdge + (h3 * 0.034 - 0.004);
            vec2 pS = vec2(cos(aS), sin(aS)) * rS;
            float sz = (0.0009 + 0.0014 * h2);
            float glow = exp(-dot(q - pS, q - pS) / (sz * sz));
            sp = max(sp, glow * (0.75 + 0.25 * sin(burnTime * (9.0 + 6.0 * h3) + h1 * 40.0)));
          }
        }
        c = mix(c, vec3(0.40, 0.42, 0.45), clamp(sp, 0.0, 1.0) * 0.85);
        c += vec3(0.25) * pow(clamp(sp, 0.0, 1.0), 3.0);              // a bright core in the larger sparks
        // the ignite: a small molten-silver spot at the centre, then the hole opens from its middle
        float gR = 0.012 + 0.03 * ig;
        float spot = exp(-r * r / (gR * gR)) * ig * (1.0 - smoothstep(0.25, 0.45, burnP));
        vec3 hot = mix(vec3(0.42, 0.44, 0.47), vec3(1.0), exp(-r * r / (gR * gR * 0.08)));
        c = mix(c, hot, clamp(spot, 0.0, 1.0));
        alpha = max(smoothstep(-pxu, pxu, d), max(rim, max(sp * 0.9, spot)));
        if (burnP >= 0.9999) alpha = 0.0;
      }
      gl_FragColor = vec4(c * alpha, alpha);
    }
  `,""")

# ---- the scroll and the smoother, run with the hero's own clock
rep("let lastT = clock();\nfunction step() {", """const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const burn = { p: 0, v: 0, target: 0 };
function burnTarget() {
  if (window.__burnTarget !== undefined) return window.__burnTarget;          // test hook
  return Math.min(Math.max(window.scrollY / window.innerHeight, 0), 1);
}
function burnUpdate(dt, introRunning) {
  burn.target = burnTarget();
  if (introRunning) { burn.p = 0; burn.v = 0; }                              // the burn waits for the reveal
  else if (REDUCED_MOTION) { burn.p = burn.target > 0.5 ? 1 : 0; burn.v = 0; }
  else {                                                                       // critically damped, ~0.12 s
    const w = 1 / 0.06;
    for (let i = 0, n = Math.ceil(dt / 0.004), h = dt / n; i < n; i++) {
      burn.v += (w * w * (burn.target - burn.p) - 2 * w * burn.v) * h;
      burn.p += burn.v * h;
    }
    if (Math.abs(burn.target - burn.p) < 1e-4 && Math.abs(burn.v) < 1e-3) { burn.p = burn.target; burn.v = 0; }
  }
  const p = Math.min(Math.max(burn.p, 0), 1), u = showMat.uniforms;
  u.burnP.value = p;
  u.burnTime.value = window.__burnTimeOverride !== undefined ? window.__burnTimeOverride : clock();   // (test hook: freeze the spark shimmer)
  u.hoverOn.value = 1 - Math.min(Math.max(p / 0.02, 0), 1);
  nextSec.style.display = p > 0.0001 ? 'flex' : 'none';
  nextWash.style.opacity = (0.35 * (1 - Math.min(Math.max((p - 0.15) / 0.85, 0), 1))).toFixed(3);   // a little lighter at first
  renderer.domElement.style.pointerEvents = p > 0.5 ? 'none' : 'auto';
}
let lastT = clock();
function step() {""")
rep("  s.torch.value.set(torch.x + sx, torch.y + sy, TUNE.torchHeight, torch.on * fl);",
    "  burnUpdate(dt, false);\n  s.torch.value.set(torch.x + sx, torch.y + sy, TUNE.torchHeight, torch.on * fl * s.hoverOn.value);")
rep("  if (intro && !intro.done) { introTick(); lastT = clock(); }",
    "  if (intro && !intro.done) { burnUpdate(0, true); introTick(); lastT = clock(); }")
rep("  ready: false,\n};", "  ready: false,\n  burn,\n};\nwindow.scrollTo(0, 0);")
s = s.replace("'/hero-v7-reveal2/", "'/hero-v7-reveal2/")       # shares reveal2's frames and maps (read only)
pathlib.Path('src/hero-v7-scroll.js').write_text(s, encoding='utf-8')
print('src/hero-v7-scroll.js written')
