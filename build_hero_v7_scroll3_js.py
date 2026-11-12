# Builds src/hero-v7-scroll3.js from src/hero-v7-scroll2.js (which stays as it is).
# Same scroll control, spring, intro hold, hover at p ~ 0, hidden scrollbar, dark next section.
#   1 LIGHTS DOWN  the whole hero dims evenly to 38% as the spark ignites (no spatial gradient)
#   2 GROWTH       a screen-fixed burn-time field T(x) = |x| + A * (lobe noise - 0.5); the hole is T < tau(p).
#                  The noise is band-limited (3 octaves, slope < 1 along rays) and fades to 0 at the centre,
#                  so the hole stays one piece: no islands.
#   3 SPARK, BLOB  a warm white-hot core and a solid overexposed blob with a crumbly edge, loose crumbs and
#                  a tight breathing halo; the burn rakes the nearby relief only (flat wall unchanged)
#   4 THREAD EDGE  a ~50 px band of thin (1-3 px) bright crinkled threads, dense at the inner side, breaking
#                  up outward, with a soft 3-6 px glow, dark charred gaps, a 1-2 px chromatic fringe, specks
#   5 INSIDE       overexposed white, then the dark section washed out evenly (~150 grey), settling by p 0.95
#   6 LIVE BURN    for 0 < p < 1 a time layer runs on top: threads crawl and flicker, specks drift out and
#                  respawn, the halo breathes, the core flickers, the boundary wobbles by at most 2 px
# Run: python3 build_hero_v7_scroll3_js.py
import pathlib

s = pathlib.Path('src/hero-v7-scroll2.js').read_text(encoding='utf-8')
def rep(old, new):
    global s
    k = s.count(old)
    if k != 1: raise SystemExit('found %d times:\n%s' % (k, old[:160]))
    s = s.replace(old, new)

rep("document.title = 'Greek hero v7 scroll 2';", "document.title = 'Greek hero v7 scroll 3';")
rep("    background: radial-gradient(circle at 50% 50%, rgba(255, 250, 242, 0.95), rgba(255, 248, 238, 0.55) 45%, rgba(255, 255, 255, 0.25) 100%); }",
    "    background: #ffffff; }                                                            /* an even wash, no gradient */")
rep("""  { const u2 = Math.min(Math.max((p - 0.50) / 0.45, 0), 1);                    // washed and lit from within, settling by p 0.95
    nextWash.style.opacity = (p < 0.45 ? 1 : 1 - u2 * u2 * (3 - 2 * u2)).toFixed(3); }""",
    """  { const u2 = Math.min(Math.max((p - 0.50) / 0.45, 0), 1);                    // washed out evenly (#2b2a28 -> ~150 grey), settling by p 0.95
    nextWash.style.opacity = (0.505 * (1 - u2 * u2 * (3 - 2 * u2))).toFixed(3); }""")

a = s.index("      // ------------------------------------------------ the burn, five stages, deterministic in burnP")
b = s.index("      gl_FragColor = vec4(c * alpha, alpha);")
s = s[:a] + """      // ------------------------------------------------ the burn (v3): shape deterministic in burnP, plus a live layer
      float alpha = 1.0;
      if (burnP > 0.0001) {
        float p = burnP;
        vec2 q = (vUv - 0.5) * vec2(view.x / view.y, 1.0);          // screen centre, height units, y up
        float r = length(q); vec2 dir = r > 1e-5 ? q / r : vec2(0.0, 1.0);
        vec2 tang = vec2(-dir.y, dir.x);
        float pxu = 1.0 / view.y;
        float live = step(0.0002, p) * (1.0 - step(0.9998, p));
        float t = burnTime * live;                                    // the live layer's clock (0 at p = 0 and 1)
        // stage weights
        float sSpark = sstep(0.0, 0.10, p);
        float sBlob  = sstep(0.10, 0.45, p);
        float sSw    = sstep(0.45, 0.55, p);
        float sSpr   = clamp((p - 0.55) / 0.40, 0.0, 1.0);
        float sFin   = sstep(0.95, 1.0, p);
        // 1  lights down: the whole hero dims evenly to 38%
        c *= mix(1.0, 0.38, sSpark);
        // 2  the burn-time field, fixed in screen space (band-limited lobes, faded out at the centre)
        vec2 wq = vec2(bnoise(q * 1.5 + 3.1), bnoise(q * 1.5 + 7.7)) - 0.5;
        vec2 lq = q + wq * 0.08;
        float lobe = 0.5 * bnoise(lq * 2.5) + 0.25 * bnoise(lq * 5.0 + 11.0) + 0.08 * bnoise(lq * 10.0 + 23.0);
        float T = r + 0.15 * (lobe - 0.415) * 2.0 * sstep(0.0, 0.30, r);
        float tau = 0.02 * sSpark + 0.23 * sBlob + 0.05 * sSw + 1.65 * pow(sSpr, 1.8) + 0.4 * sFin;
        float d = T - tau;                                            // < 0 inside the hole
        d += (bnoise(q * 40.0 + vec2(t * 0.8, -t * 0.6)) - 0.5) * 4.0 * pxu * live;   // a live wobble, at most 2 px
        // crumbly bites on the blob's edge
        float crumb = (bnoise(q * 260.0) - 0.5) * 0.010 * sBlob * (1.0 - sSw);
        float dB = d + crumb;
        // the burn rakes the relief near the edge (relief only: the flat wall does not change)
        float burnBright = sSpark * (1.0 - 0.55 * sSw) * (1.0 - sFin);
        float near = exp(-max(d, 0.0) / 0.20);
        vec3 Lc = normalize(vec3(-dir, 0.35));
        c *= 1.0 + carveLight * 1.6 * burnBright * near * (dot(n, Lc) - Lc.z) * k;
        // 3  the halo (tight, breathing) and the white-hot core
        vec3 hotWhite = vec3(1.0, 0.98, 0.95);
        float breathe = 1.0 + 0.10 * sin(6.2832 * 0.7 * t);
        float haloW = mix(0.012, 0.030, sBlob) * (1.0 - 0.6 * sSw);
        float halo = exp(-max(dB, 0.0) / haloW) * sSpark * (1.0 - 0.7 * sSw) * (1.0 - sSpr) * breathe;
        c = mix(c, hotWhite, clamp(halo * 0.9, 0.0, 1.0));
        // loose crumbs just outside the blob edge
        {
          vec2 g = q * 300.0, gi = floor(g);
          float hc = bh(gi + 3.7);
          float dc = dB - 0.003 - hc * 0.012;
          float shp = step(0.80, hc) * (1.0 - smoothstep(0.0, 0.010, abs(dc)));
          float dd = length(fract(g) - 0.5);
          c = mix(c, hotWhite, shp * (1.0 - smoothstep(0.15, 0.30, dd)) * sBlob * (1.0 - sSw));
        }
        // 4  the thread band
        float bw = 0.038 * sSw * (1.0 - 0.3 * sFin);
        float u = d / max(bw, 1e-4);                                  // 0 at the edge, 1 at the outer side
        float inBand = bw > 0.0 ? step(0.0, d) * (1.0 - smoothstep(0.85, 1.0, u)) : 0.0;
        if (inBand > 0.0) {
          vec2 crawl = tang * (30.0 * pxu) * t;                       // threads crawl along the edge
          vec2 t1 = (q + crawl) * view.y / 8.0, t2 = (q - crawl * 0.7) * view.y / 12.0;
          vec2 tw = vec2(bnoise(t1 * 0.31 + 1.3), bnoise(t1 * 0.31 + 8.1)) - 0.5;
          float r1 = 1.0 - abs(2.0 * bnoise(t1 + tw * 2.5) - 1.0);
          float r2 = 1.0 - abs(2.0 * bnoise(t2 + tw * 3.5 + 5.0) - 1.0);
          float th1 = smoothstep(0.86, 0.975, r1), th2 = smoothstep(0.88, 0.98, r2);
          float gl1 = pow(r1, 6.0), gl2 = pow(r2, 6.0);               // the soft 3-6 px glow around each thread
          float dens = 1.0 - smoothstep(0.15, 1.0, u);                 // dense inside, breaking up outward
          float keep2 = 1.0 - smoothstep(0.0, 0.5, u);
          float flick1 = 1.0 + 0.3 * sin(6.2832 * (6.0 + 6.0 * bh(floor(t1 * 0.5))) * t + 6.2832 * bh(floor(t1 * 0.5) + 9.0));
          float flick2 = 1.0 + 0.3 * sin(6.2832 * (6.0 + 6.0 * bh(floor(t2 * 0.5) + 4.0)) * t);
          float thr = max(th1 * flick1 * mix(0.35, 1.0, dens), th2 * flick2 * keep2);
          float glow = max(gl1 * mix(0.3, 1.0, dens), gl2 * keep2) * 0.35;
          c *= mix(1.0, 0.55, inBand * (1.0 - 0.6 * u));             // charred gaps, darker than the dimmed wall
          c += vec3(0.95, 0.93, 0.90) * glow * inBand;
          c = mix(c, vec3(1.0, 0.99, 0.97), clamp(thr, 0.0, 1.0) * inBand);
          c += vec3(0.16, 0.05, -0.02) * (1.0 - smoothstep(0.0, 1.5 * pxu, abs(d - bw * 0.92))) * sSw;   // warm outer fringe
        }
        c += vec3(-0.03, 0.02, 0.14) * (1.0 - smoothstep(0.0, 1.5 * pxu, abs(d))) * sSw;                    // cool inner fringe
        // specks outside the band: drift out at 2-10 px/s, live 0.5-1.5 s, respawn
        float sp = 0.0;
        if (tau > 0.004 && p < 0.999) {
          float ang = atan(q.y, q.x), N = 340.0, cell = floor((ang + 3.14159265) / 6.2831853 * N);
          float rEdge = r - (T - tau);                                 // the edge along this ray
          for (int j = -1; j <= 1; j++) {
            float cj = cell + float(j);
            float h1 = bh(vec2(cj, 1.7)), h2 = bh(vec2(cj, 9.3)), h3 = bh(vec2(cj, 4.1)), h4 = bh(vec2(cj, 6.6));
            if (h1 > 0.55) continue;
            float life = 0.5 + h4;
            float ph = fract(t / life + h2);
            float aS = (cj + 0.5 + (h2 - 0.5) * 0.8) / N * 6.2831853 - 3.14159265;
            float far = h3 < 0.12 ? 0.040 : 0.012;                    // a few fly 40-60 px out
            float rS = rEdge + bw + 0.002 + h3 * far + (2.0 + 8.0 * h4) * pxu * ph * life * live;
            vec2 pS = vec2(cos(aS), sin(aS)) * rS;
            float sz = (0.5 + 1.5 * h2) * pxu;
            float g2 = exp(-dot(q - pS, q - pS) / (sz * sz));
            sp = max(sp, g2 * (live > 0.5 ? sin(3.14159265 * ph) : 1.0));
          }
        }
        sp *= sstep(0.05, 0.15, p) * (1.0 - sstep(0.985, 1.0, p));
        c = mix(c, vec3(1.0, 0.99, 0.97), clamp(sp, 0.0, 1.0));
        // 5  the inside: overexposed white (the core flickers), then transparent: the washed dark section shows
        float inside = 1.0 - smoothstep(-pxu, pxu, dB);
        float coreOn = 1.0 - sSw;
        float coreFl = 1.0 - 0.04 * live * (0.5 + 0.5 * sin(6.2832 * 9.0 * t)) * (1.0 - sBlob);
        c = mix(c, hotWhite * coreFl, inside * coreOn);
        alpha = 1.0 - inside * (1.0 - coreOn);
        if (p >= 0.9999) alpha = 0.0;
      }
""" + s[b:]
pathlib.Path('src/hero-v7-scroll3.js').write_text(s, encoding='utf-8')
print('src/hero-v7-scroll3.js written')
