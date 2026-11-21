    // The contact section's turning column (src/sections/cta-wall.js). The story tile (tools/mural3d: story_compose.py,
    // story_bake.py) is wrapped once round a big upright cylinder seen from outside by a perspective camera: each pixel's
    // ray meets the cylinder, its angle and height give the place on the tile. The column turns slowly (phi) and drifts
    // up (vOff), so the middle moves ~25% faster than the edges and a FIXED raking light (upper left) slides over the
    // forms as they come round. The carving has real depth: parallax occlusion through the height map (deeper toward
    // the edges, where the column turns away) and soft shadows marched toward the light; the baked occlusion, the
    // dark marble with a satin sheen. While the cursor moves (hover), a small light hangs in front of the pillar where
    // the cursor touches it: real 3D lighting with shadows and a thin-film iridescence, and the cracks open near it.
    precision highp float;
    uniform sampler2D normalMap, auxMap, toneMap, microMap;
    uniform float microSp, microGain, microW, ridgeGain, specGain;   // the hero's stone grain on the carvings (stone px per texel)
    uniform vec2 view;                   // the canvas, CSS px
    uniform vec2 tile;                   // the tile, texels
    uniform float phi;                   // the column's turn (radians)
    uniform float vOff;                  // the drift down the tile (texels)
    uniform float camD, camF, scaleS;    // camera distance (radii), focal, CSS px per screen unit
    uniform float hMin, hMax;            // the height range (texels)
    uniform vec3 lightDir;               // the fixed light (world: x right, y up, z toward the camera)
    uniform float keyPower, ambient, exposure, albedo, veinLevel, sheen, rough, shadowSoft, pomScale;
    uniform float envDark, envLight, envKey, metalKey, mRough, glint, mDiff, carveTint, fill;   // the carvings, the fill light
    uniform vec2 cursor;                 // CSS px (y down)
    uniform float hover, fringe, fringeR, fringeW, crackWhite, hairWhite;
    uniform float steps;                 // parallax steps (fewer on small screens)
    uniform sampler2D openMap;           // the hover's opening units (R, G random per unit, B texels to a real crack / 32)
    uniform float openPx, openR, lightR, lightZ, lightPow, filmGain, glow;   // the cursor's 3D light, the opening
    uniform vec3 glowColor;
    varying vec2 vUv;

    const float TAU = 6.28318530718;

    vec3 toDisplay(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
    float hAt(vec2 t) { return texture2D(auxMap, t).r; }                     // 0..1
    float lobe(float ndh, float a) { float a2 = a * a; float d = ndh * ndh * (a2 - 1.0) + 1.0; return a2 / (3.14159 * d * d); }
    vec3 tonemap(vec3 x) { return x * (1.0 + x / 4.0) / (1.0 + x); }
    float rimAt(vec2 t) {                                                    // how steep the carving is here (0 flat .. 1 a wall)
      vec3 n = texture2D(normalMap, t).xyz * 2.0 - 1.0;
      return smoothstep(0.45, 0.9, 1.0 - n.z);
    }

    void main() {
      vec2 cp = vec2(vUv.x, 1.0 - vUv.y) * view;                              // CSS px, y down
      vec2 s = vec2(cp.x - 0.5 * view.x, 0.5 * view.y - cp.y) / scaleS;      // screen units, y up
      vec3 d = normalize(vec3(s, -camF));
      vec3 o = vec3(0.0, 0.0, camD);
      // the ray against the cylinder x^2 + z^2 = 1
      float a = d.x * d.x + d.z * d.z, b = 2.0 * o.z * d.z, c = o.z * o.z - 1.0;
      float disc = b * b - 4.0 * a * c;
      if (disc < 0.0) { gl_FragColor = vec4(vec3(0.0), 1.0); return; }
      float t = (-b - sqrt(disc)) / (2.0 * a);
      vec3 P = o + t * d;
      float th = atan(P.x, P.z);
      float rTex = tile.x / TAU;                                              // texels per radius
      vec2 tex = vec2((th + phi) * rTex, vOff - P.y * rTex);                  // texels (y down the tile)
      // the surface frame (world): T along +u (round), B up (-v), N out
      vec3 T = vec3(cos(th), 0.0, -sin(th)), B = vec3(0.0, 1.0, 0.0), N = vec3(sin(th), 0.0, cos(th));
      vec3 V = -d;
      vec3 Vt = vec3(dot(V, T), dot(V, B), dot(V, N));
      // parallax occlusion: step down from the top of the relief along the view ray (tile y runs down: -Vt.y)
      float hr = hMax - hMin;
      // (the depth eases off toward the column's edges, where the view grazes it: no smearing there)
      vec2 dTex = vec2(Vt.x, -Vt.y) / max(Vt.z, 0.2) * hr * pomScale * mix(0.15, 1.0, smoothstep(0.45, 0.97, N.z));
      // the cursor in 3D: its own ray against the column gives where it touches the pillar; a small light hangs a
      // little in front of that point, and near it the cracks open (all scaled by hover: the cursor's motion)
      vec2 sc = vec2(cursor.x - 0.5 * view.x, 0.5 * view.y - cursor.y) / scaleS;
      vec3 dcur = normalize(vec3(sc, -camF));
      float ac = dcur.x * dcur.x + dcur.z * dcur.z, bc = 2.0 * o.z * dcur.z, dsc = bc * bc - 4.0 * ac * c;
      float live = hover * step(0.0, dsc);
      vec3 Pc = o + ((-bc - sqrt(max(dsc, 0.0))) / (2.0 * ac)) * dcur;
      float thc = atan(Pc.x, Pc.z);
      vec2 dT = tex - vec2((thc + phi) * rTex, vOff - Pc.y * rTex); dT -= tile * floor(dT / tile + 0.5);   // (on the torus)
      float dCur = length(dT);
      float amt = live * (1.0 - smoothstep(openR * 0.4, openR, dCur));
      vec3 Lpos = Pc + vec3(sin(thc), 0.0, cos(thc)) * lightZ;
      // the opening: each unit (the plates between real cracks) slides a few px away from the cursor and a little
      // its own way; where the surface that belongs here has moved off, this px looks into the gap
      vec2 uv0 = tex / tile;
      vec4 un = texture2D(openMap, uv0);
      float gap = 0.0;
      if (amt > 0.002) {
        float ra = un.r * TAU;
        vec2 shift = amt * openPx * (0.75 * dT / max(dCur, 1.0) + 0.45 * vec2(cos(ra), sin(ra)));
        vec2 uvS = uv0 - shift / tile;
        vec4 us = texture2D(openMap, uvS);
        gap = step(0.003, abs(us.r - un.r) + abs(us.g - un.g)) * step(un.b, 0.45);   // (only at the big cracks)
        uv0 = uvS;
      }
      float layer = 1.0, hit = 1.0;
      vec2 prevUV = uv0 + dTex / tile, uv = prevUV;
      float prevH = hAt(prevUV), prevL = 1.0;
      for (int i = 1; i <= 24; i++) {
        if (float(i) > steps) break;
        float L = 1.0 - float(i) / steps;
        vec2 u2 = uv0 + dTex * L / tile;
        float h2 = hAt(u2);
        if (h2 >= L) {                                                        // crossed: refine (a few halvings)
          vec2 ua = prevUV, ub = u2; float la = prevL, lb = L;
          for (int j = 0; j < 4; j++) {
            float lm = 0.5 * (la + lb); vec2 um = 0.5 * (ua + ub);
            if (hAt(um) >= lm) { ub = um; lb = lm; } else { ua = um; la = lm; }
          }
          uv = ub; hit = lb;
          break;
        }
        prevUV = u2; prevH = h2; prevL = L; uv = u2; hit = L;
      }
      vec3 nm = texture2D(normalMap, uv).xyz * 2.0 - 1.0;
      vec3 ax = texture2D(auxMap, uv).rgb;                                    // height, occlusion, veins
      vec3 tn = texture2D(toneMap, uv).rgb;                                   // tone, carving, fresh
      // the carvings get the hero's hover detail: the polished carving with its damage (the shape map), the hero's
      // weathered grain at the hero's size on screen (the micro tile, one stone px ~0.63 CSS px), and the edge term
      // (height against its neighbourhood: raised edges and worn tops catch the light, pits stay dark)
      float carvedE = smoothstep(0.25, 0.65, tn.g);
      vec2 mt = (texture2D(microMap, tex / (microSp * 1024.0)).xy * 2.0 - 1.0) / microGain;
      nm.xy += mt * microW * carvedE;
      vec2 e6 = 6.0 / tile;
      float hAround = 0.25 * (hAt(uv + vec2(e6.x, 0.0)) + hAt(uv - vec2(e6.x, 0.0)) + hAt(uv + vec2(0.0, e6.y)) + hAt(uv - vec2(0.0, e6.y)));
      float ridge = clamp((ax.r - hAround) * (hMax - hMin) * 0.2, -1.0, 1.0);
      vec3 Nw = normalize(T * nm.x + B * nm.y + N * nm.z);
      // the fixed light, in the surface frame, and soft shadows marched toward it over the height map
      vec3 Ld = normalize(lightDir);
      vec3 Lt = vec3(dot(Ld, T), dot(Ld, B), dot(Ld, N));
      float sh = 1.0;
      if (Lt.z > 0.02) {
        vec2 dl = vec2(Lt.x, -Lt.y) / Lt.z * hr / tile;                      // tile uv per unit of height
        float h0 = ax.r;
        float jit = fract(sin(dot(cp, vec2(12.9898, 78.233))) * 43758.5453);   // (a per-pixel jitter: no banding)
        for (int i = 1; i <= 10; i++) {
          float k = (float(i) - jit) / 10.0;
          float rise = min(1.0 - h0, 0.5) * k * k + 0.004;                           // (denser near the start: contact shadows)
          float hs = hAt(uv + dl * rise);
          sh = min(sh, clamp(1.0 - (hs - h0 - rise) * hr * shadowSoft / (1.0 + 6.0 * k), 0.0, 1.0));   // (soft: wider further out)
        }
      }
      sh = mix(0.18, 1.0, sh);
      float ndl = max(dot(Nw, Ld), 0.0);
      vec3 H = normalize(Ld + V);
      float ndh = max(dot(Nw, H), 0.0), ndv = max(dot(Nw, V), 0.0);
      float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
      // the wall: dark marble, near black, its tone, the veins only a faint tone (no bright lines)
      float tone = 0.75 + 0.5 * tn.r;
      float occ = ax.g;
      float broken = tn.b;
      vec3 base = vec3(albedo) * tone * vec3(1.0, 0.985, 0.96);
      vec3 alb = base * (1.0 + veinLevel * ax.b);
      // a soft fill from the right (no shadows), so the side turning away from the key isn't a black cut
      vec3 Fd = normalize(vec3(0.75, 0.15, 0.6)); float ndf = max(dot(Nw, Fd), 0.0);
      vec3 marble = alb * (ambient * occ * (0.775 + 0.225 * Nw.y) + keyPower * ndl * sh * mix(0.6, 1.0, occ) + fill * keyPower * ndf * occ);
      float rgh = mix(rough, 0.8, broken);
      marble += vec3(sheen * (1.0 - 0.8 * broken)) * (lobe(ndh, rgh) * fres * ndl * sh * keyPower + 0.015 * fres * occ);
      // the carvings: the hero's grey metal at rest (silver over a dark cave, a broad GGX lobe and crisp glints,
      // pewter between, dark hollows): polished on the carved faces, duller and rougher on the broken ones
      vec3 R = reflect(-V, Nw);
      float cave = mix(envDark, envLight, smoothstep(-0.3, 0.9, R.y)) + envKey * pow(max(dot(R, normalize(vec3(-0.55, 0.62, 0.55))), 0.0), 4.0);
      float mr = mix(mRough, 0.75, broken);
      float specM = (lobe(ndh, mr) + glint * (1.0 - broken) * lobe(ndh, 0.14)) * ndl * sh;
      float specF = lobe(max(dot(Nw, normalize(Fd + V)), 0.0), mr) * ndf * fill;
      vec3 silver = vec3(0.90, 0.92, 0.95) * carveTint * mix(1.0, 0.6, broken);   // (carveTint: dark stone, gunmetal at most)
      // a dark body (carveTint) under the hero metal's own highlights: the broad GGX lobe and the crisp glints stay
      // silver-white, so every edge, chip and grain catches the light as on the hero's hover, while the mass stays dark
      float rdg = 1.0 + ridgeGain * clamp(ridge, -0.6, 1.0);                     // (raised edges brighter, pits darker)
      vec3 metal = silver * (cave * occ + metalKey * mDiff * (ndl * sh + fill * ndf)) * mix(0.3, 1.0, occ) * rdg;
      metal += vec3(0.90, 0.92, 0.95) * mix(1.0, 0.45, broken) * specGain * metalKey * (specM + specF) * mix(0.3, 1.0, occ) * rdg;
      float carved = smoothstep(0.25, 0.65, tn.g);
      vec3 col = mix(marble, metal, carved);
      // the column's own roundness: the sides turn away from the light and the eye
      col *= mix(0.06, 1.0, smoothstep(0.42, 1.0, N.z));                     // (the pillar's roundness: both sides turn away into the dark)
      // the cursor's light: real distance falloff from a point in front of the pillar, shadows marched toward it,
      // a soft white lighting and a thin-film iridescence whose colour follows each surface's angle to it and to the eye
      if (live > 0.002) {
        vec3 Pw = P + N * ((hMin + hit * hr) / rTex);
        vec3 Lc = Lpos - Pw; float dl2 = dot(Lc, Lc); vec3 Lcn = Lc * inversesqrt(dl2);
        float fallC = live * lightR * lightR / (dl2 + lightR * lightR) * (1.0 - smoothstep(lightR * 2.0, lightR * 4.0, sqrt(dl2)));
        vec3 Lct = vec3(dot(Lcn, T), dot(Lcn, B), dot(Lcn, N));
        float shc = 1.0;
        if (Lct.z > 0.03 && fallC > 0.002) {
          vec2 dlc = vec2(Lct.x, -Lct.y) / Lct.z * hr / tile;
          for (int i = 1; i <= 8; i++) {
            float k = float(i) / 8.0; float rise = min(1.0 - ax.r, 0.6) * k * k + 0.004;
            shc = min(shc, clamp(1.0 - (hAt(uv + dlc * rise) - ax.r - rise) * hr * 0.25 / (1.0 + 5.0 * k), 0.0, 1.0));
          }
        }
        float ndlc = max(dot(Nw, Lcn), 0.0), ndhc = max(dot(Nw, normalize(Lcn + V)), 0.0);
        vec3 film = 0.5 + 0.5 * cos(TAU * (1.4 * ndv + 1.6 * ax.r + 0.7 * ndhc + vec3(0.0, 0.33, 0.67)));
        vec3 bodyC = mix(alb, silver, carved);
        float edgeC = smoothstep(0.06, 0.4, 1.0 - normalize(nm).z);              // (the iridescence on edges and rims only, none on flat stone)
        // (only round the big cracks: their broken walls and lips catch it; lighting everything made the stone bulge)
        float nearCrack = 1.0 - smoothstep(0.12, 0.4, un.b);
        col += (bodyC * 1.2 * ndlc * smoothstep(0.3, 0.9, broken) * nearCrack + (film * filmGain + 0.3) * lobe(ndhc, mix(0.22, 0.5, broken)) * ndlc * 0.12 * edgeC) * fallC * shc * lightPow;
      }
      col = tonemap(col * exposure);
      vec3 outc = toDisplay(col);
      // the breaks show fresh pale stone (crack walls, chips, broken corners), lit by the same light, never pure
      // white; fine white hairline fissures branch off the real cracks (aux B), low contrast
      float lit0 = 0.55 + 0.45 * max(dot(Nw, Ld), 0.0) * sh;
      float wall = smoothstep(0.08, 0.45, 1.0 - normalize(nm).z);                   // (the steep broken walls and lips only: thin)
      outc = mix(outc, vec3(0.60, 0.59, 0.57) * lit0 * mix(0.35, 1.0, occ), clamp(smoothstep(0.45, 0.9, broken) * wall * crackWhite, 0.0, 1.0));
      outc = mix(outc, vec3(0.62, 0.61, 0.59) * lit0, clamp(ax.b * hairWhite, 0.0, 1.0));

      // the opened cracks: dark depth, a faint warm light from deep inside (brightest at the crack's line, fading to
      // its lips, never a white hole), a little of it spilling onto the broken edges
      float core = 1.0 - smoothstep(0.0, 0.15, un.b);
      vec3 gl = glowColor * glow * amt;
      if (gap > 0.5) outc = vec3(0.01) + gl * (0.25 + 0.75 * core);
      else outc += gl * 0.4 * core * smoothstep(0.3, 0.9, broken);
      gl_FragColor = vec4(outc, 1.0);
    }
