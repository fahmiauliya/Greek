# Builds src/hero-v7-scroll2.js from src/hero-v7-scroll.js (which stays as it is).
# Same scroll control (200vh, p = scrollY / innerHeight, 0.12 s spring, intro hold, exact reverse, hover at p ~ 0).
# The burn in five stages of p, all deterministic in p (only the specks' shimmer uses time):
#   1 SPARK   0.00-0.10  a white-hot core at the centre growing to r 0.02 h, a soft bloom halo ~3x its size
#   2 BLOB    0.10-0.45  a lobed, solid, overexposed warm-white shape up to r 0.25 h; crisp crumbly edge,
#                        small loose crumbs just outside, a tight halo (~2.5% of the screen)
#   3 SWITCH  0.45-0.55  the inside drops from white to the next section (washed, lit from within); the edge
#                        becomes the THREAD BAND (~0.04 h): thin bright silver-white crinkled threads over dark
#                        charred gaps, tiny bright specks just outside, a 1-2 px chromatic fringe; the halo shrinks
#   4 SPREAD  0.55-0.95  the hole grows in big lobes and accelerates past the corners; the inside settles
#   5 FINISH  0.95-1.00  the band leaves past the corners; the last specks are gone by p = 1
# The burn lights the carvings only (relief part of the light: k * (N.L - Nflat.L) * carving mask), so the
# plain wall never gets a radial gradient; its only glow is the burn's own tight halo.
# The next section is dark stone (#2b2a28) with the 4 outlined rectangles (#6d6b67). No scrollbar.
# Run: python3 build_hero_v7_scroll2_js.py
import pathlib

s = pathlib.Path('src/hero-v7-scroll.js').read_text(encoding='utf-8')
def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:160]))
    s = s.replace(old, new)

rep("document.title = 'Greek hero v7 scroll';", "document.title = 'Greek hero v7 scroll 2';")
rep("  #next { position: fixed; inset: 0; z-index: 1; display: none; background: #ecebe9; align-items: center; justify-content: center; gap: 2vw; }\n"
    "  #next .card { width: calc((80vw - 6vw) / 4); max-height: 80vh; aspect-ratio: 3 / 4; box-sizing: border-box; border: 1.5px solid #9a9a98; }\n"
    "  #next-wash { position: absolute; inset: 0; background: #ffffff; opacity: 0; pointer-events: none; }",
    "  html { scrollbar-width: none; } html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }\n"
    "  #next { position: fixed; inset: 0; z-index: 1; display: none; background: #2b2a28; align-items: center; justify-content: center; gap: 2vw; }\n"
    "  #next .card { width: min(calc((80vw - 6vw) / 4), calc(80vh * 0.75)); aspect-ratio: 3 / 4; box-sizing: border-box; border: 1.5px solid #6d6b67; }\n"
    "  #next-wash { position: absolute; inset: 0; opacity: 0; pointer-events: none;\n"
    "    background: radial-gradient(circle at 50% 50%, rgba(255, 250, 242, 0.95), rgba(255, 248, 238, 0.55) 45%, rgba(255, 255, 255, 0.25) 100%); }")
rep("  nextWash.style.opacity = (0.35 * (1 - Math.min(Math.max((p - 0.15) / 0.85, 0), 1))).toFixed(3);   // a little lighter at first",
    "  { const u2 = Math.min(Math.max((p - 0.50) / 0.45, 0), 1);                    // washed and lit from within, settling by p 0.95\n"
    "    nextWash.style.opacity = (p < 0.45 ? 1 : 1 - u2 * u2 * (3 - 2 * u2)).toFixed(3); }")
rep("  u.burnTime.value = window.__burnTimeOverride", "  u.carveLight.value = window.__carveLightOff ? 0 : 1;   // (test hook)\n  u.burnTime.value = window.__burnTimeOverride")
rep("    burnP: U(0), hoverOn: U(1), burnTime: U(0),", "    burnP: U(0), hoverOn: U(1), burnTime: U(0), carveLight: U(1),")
rep("    uniform float burnP, hoverOn, burnTime;", "    uniform float burnP, hoverOn, burnTime, carveLight;\n    float sstep(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }")

a = s.index("      // ------------------------------------------------ the burn (deterministic in burnP)")
b = s.index("      gl_FragColor = vec4(c * alpha, alpha);")
s = s[:a] + """      // ------------------------------------------------ the burn, five stages, deterministic in burnP
      float alpha = 1.0;
      if (burnP > 0.0001) {
        float p = burnP;
        vec2 q = (vUv - 0.5) * vec2(view.x / view.y, 1.0);          // screen centre, height units, y up
        float r = length(q); vec2 dir = r > 1e-5 ? q / r : vec2(0.0, 1.0);
        float pxu = 1.0 / view.y;
        // stage weights
        float sSpark = sstep(0.0, 0.10, p);
        float sBlob  = sstep(0.10, 0.45, p);
        float sSw    = sstep(0.45, 0.55, p);
        float sSpr   = clamp((p - 0.55) / 0.40, 0.0, 1.0);
        float sFin   = sstep(0.95, 1.0, p);
        // the edge radius: spark 0 -> 0.02, blob -> 0.25, switch -> 0.30, spread accelerating past the corners
        float R = 0.02 * sSpark + 0.23 * sBlob + 0.05 * sSw + 1.65 * pow(sSpr, 1.8) + 0.4 * sFin;
        // lobes and bites, in coordinates scaled by the radius: the same p always gives the same shape
        vec2 sN = q / max(R, 0.015);
        vec2 w = vec2(bfbm(sN * 1.3 + 3.1), bfbm(sN * 1.3 + 7.7)) - 0.5;
        float lobeAmp = 1.05 * sstep(0.04, 0.25, p);
        float lobes = (bfbm(sN * 1.7 + w * 1.8) - 0.5) * lobeAmp;
        float bites = (bfbm(sN * 9.0 + w * 2.0) - 0.5) * 0.09 * sstep(0.08, 0.2, p) + (bnoise(sN * 26.0) - 0.5) * 0.035 * sBlob * (1.0 - sSw);
        float d = R > 1e-4 ? r - R * (1.0 + lobes + bites) : 1.0;     // < 0 inside
        // ---- carving light: the burn lights only the relief (no gradient on the flat wall)
        float burnBright = sSpark * (1.0 - 0.6 * sSw) * (1.0 - sFin);
        float near = exp(-max(d, 0.0) / 0.22);
        vec3 Lc = normalize(vec3(-dir, 0.35));
        float relief = dot(n, Lc) - Lc.z;                             // 0 on a flat surface
        c *= 1.0 + carveLight * 0.9 * burnBright * near * relief * k;
        // ---- 1 + 2: the spark and the white blob, its tight halo and loose crumbs
        vec3 hotWhite = vec3(1.0, 0.988, 0.965);
        float haloW = mix(max(0.03, 3.0 * R), 0.025, sBlob) * (1.0 - 0.7 * sSw);
        float halo = exp(-max(d, 0.0) / max(haloW, 1e-3)) * sSpark * (1.0 - 0.75 * sSw) * (1.0 - sSpr);
        c = mix(c, hotWhite, clamp(halo * 0.85, 0.0, 1.0));
        float crumbs = 0.0;
        if (sBlob > 0.0 && sSw < 1.0) {                               // small white crumbs just outside the blob edge
          vec2 g = q * 260.0; vec2 gi = floor(g);
          float hc = bh(gi + 3.7);
          float dc = d - 0.004 - hc * 0.010;
          float shp = step(0.82, hc) * (1.0 - smoothstep(0.0, 0.012, abs(dc)));
          float dd = length(fract(g) - 0.5);
          crumbs = shp * (1.0 - smoothstep(0.18, 0.32, dd)) * sBlob * (1.0 - sSw);
        }
        c = mix(c, hotWhite, crumbs);
        // ---- 3-5: the thread band just outside the edge
        float bw = 0.040 * sSw * (1.0 - 0.3 * sFin);
        float inBand = bw > 0.0 ? (1.0 - smoothstep(bw * 0.85, bw, d)) * step(0.0, d) : 0.0;
        if (inBand > 0.0) {
          vec2 tq = q * 95.0;                                         // fixed in the wall: the fire eats through it
          vec2 tw = vec2(bnoise(tq * 0.35 + 1.3), bnoise(tq * 0.35 + 8.1)) - 0.5;
          float r1 = 1.0 - abs(2.0 * bnoise(tq + tw * 3.0) - 1.0);
          float r2 = 1.0 - abs(2.0 * bnoise(tq * 2.1 + tw * 4.0 + 5.0) - 1.0);
          float threads = max(smoothstep(0.80, 0.94, r1), 0.8 * smoothstep(0.84, 0.95, r2));
          float u = d / max(bw, 1e-4);                                // 0 at the edge, 1 at the outer side
          float char = (0.62 - 0.40 * u) * inBand;
          c = mix(c, vec3(0.22, 0.19, 0.16), char);
          c = mix(c, vec3(0.95, 0.96, 1.0), threads * inBand * (1.0 - 0.4 * u));
          c += vec3(0.10, 0.02, -0.02) * (1.0 - smoothstep(0.0, 2.0 * pxu, abs(d - bw * 0.9))) * sSw;    // warm outer fringe
        }
        c += vec3(-0.02, 0.01, 0.10) * (1.0 - smoothstep(0.0, 2.0 * pxu, abs(d))) * sSw;               // blue inner fringe
        // specks just outside the edge (blob: white crumbs; band: bright silver specks), they shimmer only
        float sp = 0.0;
        if (R > 0.005 && p < 0.999) {
          float ang = atan(q.y, q.x), N = 300.0, cell = floor((ang + 3.14159265) / 6.2831853 * N);
          float rEdge = r - d;
          for (int j = -1; j <= 1; j++) {
            float cj = cell + float(j);
            float h1 = bh(vec2(cj, 1.7)), h2 = bh(vec2(cj, 9.3)), h3 = bh(vec2(cj, 4.1));
            if (h1 > 0.5) continue;
            float aS = (cj + 0.5 + (h2 - 0.5) * 0.8) / N * 6.2831853 - 3.14159265;
            float rS = rEdge + bw + 0.003 + h3 * 0.028;
            vec2 pS = vec2(cos(aS), sin(aS)) * rS;
            float sz = 0.0012 + 0.0018 * h2;
            float gl = exp(-dot(q - pS, q - pS) / (sz * sz));
            sp = max(sp, gl * (0.7 + 0.3 * sin(burnTime * (8.0 + 7.0 * h3) + h1 * 40.0)));
          }
        }
        sp *= sstep(0.05, 0.15, p) * (1.0 - sstep(0.985, 1.0, p));
        c = mix(c, vec3(1.0, 0.99, 0.97), clamp(sp, 0.0, 1.0));
        // ---- the inside: overexposed white during spark/blob, then transparent (the next section shows)
        float inside = 1.0 - smoothstep(-pxu, pxu, d);
        float coreOn = 1.0 - sSw;
        c = mix(c, hotWhite, inside * coreOn);
        alpha = 1.0 - inside * (1.0 - coreOn);
        alpha = max(alpha, max(inBand * 0.85, clamp(sp, 0.0, 1.0)));
        if (p >= 0.9999) alpha = 0.0;
      }
""" + s[b:]
pathlib.Path('src/hero-v7-scroll2.js').write_text(s, encoding='utf-8')
print('src/hero-v7-scroll2.js written')
