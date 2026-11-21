    // The real 3D pillar's surface (cta-pillar.vert.glsl): the carved faces, the broken side walls between the pieces,
    // the inner core. The look of the column shader (cta-column.frag.glsl), now in world space on real geometry:
    // dark marble walls, the carvings in the hero's hover metal recipe on a dark body, the hero's grain, pale fresh stone
    // on the breaks, fine white hairlines; a FIXED raking key from the upper left with soft shadows over the height map;
    // and while the cursor moves, a real point light in front of the pillar with a real shadow map, thin-film
    // iridescence on edges and rims only, and a faint warm light deep in the opened gaps.
    #include <packing>
    uniform sampler2D normalMap, auxMap, toneMap, microMap, openMap, shadowMap;
    uniform vec2 tile;
    uniform float hMin, hMax, rTex;
    uniform float microSp, microGain, microW, ridgeGain, specGain;
    uniform vec3 lightDir;
    uniform float keyPower, ambient, exposure, albedo, sheen, rough, shadowSoft;
    uniform float envDark, envLight, envKey, metalKey, mRough, glint, mDiff, carveTint, fill;
    uniform float crackWhite, hairWhite;
    uniform float hover, lightR, lightPow, filmGain, glow, shadowOn;
    uniform vec3 Lpos, glowPos, glowColor;
    uniform mat4 lightMatrix;
    varying vec2 vUv;
    varying vec3 vW;
    varying float vWall;
    varying vec2 vWn;
    varying float vNear;
    #ifdef PIECE
    varying vec3 vNg;
    uniform float capFace;               // 2: a socket's floor (the hole's bottom), 1: break faces (fresh stone), 0: carved top
    uniform float pieceStatic;           // 1: the stone that stays (the hole: sockets, side walls), 0: a shell that comes out
    uniform float siteGlow;              // how open the site is: the warm light deep in the hole
    varying vec3 vP0;
    uniform mat4 pieceM;                 // (its motion: a tilted shell's carved face turns with it, so its light changes)
    #endif
    #ifdef PILLAR
    uniform vec4 siteR[4];               // the fracture sites (texels: u0, v0, w, h): the pillar hides under their pieces
    uniform sampler2D siteM0, siteM1, siteM2, siteM3;
    #endif

    const float TAU = 6.28318530718;
    vec3 toDisplay(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
    float hAt(vec2 t) { return texture2D(auxMap, t).r; }
    float lobe(float ndh, float a) { float a2 = a * a; float d = ndh * ndh * (a2 - 1.0) + 1.0; return a2 / (3.14159 * d * d); }
    vec3 tonemap(vec3 x) { return x * (1.0 + x / 4.0) / (1.0 + x); }
    float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

    // the cursor light's shadow map: 5 taps (a soft edge), a slope-scaled bias
    float cursorShadow(vec3 P, float ndl) {
      if (shadowOn < 0.5) return 1.0;
      vec4 lp = lightMatrix * vec4(P, 1.0); vec3 q = lp.xyz / lp.w * 0.5 + 0.5;
      if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 || q.z > 1.0) return 1.0;
      float bias = 0.0006 + 0.002 * (1.0 - ndl);
      float s = 0.0; vec2 tx = vec2(1.0 / 1024.0);
      for (int i = 0; i < 5; i++) {
        vec2 o = i == 0 ? vec2(0.0) : vec2(i == 1 ? 1.0 : i == 2 ? -1.0 : 0.0, i == 3 ? 1.0 : i == 4 ? -1.0 : 0.0) * 1.5;
        s += step(q.z - bias, unpackRGBAToDepth(texture2D(shadowMap, q.xy + o * tx)));
      }
      return s / 5.0;
    }

    #ifdef PILLAR
    float siteMask(vec2 t) {
      float m = 0.0;
      for (int k = 0; k < 4; k++) {
        vec2 l = t - siteR[k].xy; l -= tile * floor(l / tile);
        if (l.x < siteR[k].z && l.y < siteR[k].w) {
          vec2 q = l / siteR[k].zw;
          m = k == 0 ? texture2D(siteM0, q).r : k == 1 ? texture2D(siteM1, q).r : k == 2 ? texture2D(siteM2, q).r : texture2D(siteM3, q).r;
        }
      }
      return m;
    }
    #endif

    void main() {
      #ifdef PILLAR
      if (vWall > -0.5 && siteMask(vUv * tile) > 0.5) discard;          // (the site's own pieces are drawn there)
      #endif
      float th = atan(vW.x, vW.z);
      vec3 T = vec3(cos(th), 0.0, -sin(th)), B = vec3(0.0, 1.0, 0.0), N = vec3(sin(th), 0.0, cos(th));
      vec3 V = normalize(cameraPosition - vW);
      vec2 uv = vUv;
      vec3 nm = texture2D(normalMap, uv).xyz * 2.0 - 1.0;
      vec3 ax = texture2D(auxMap, uv).rgb;
      vec3 tn = texture2D(toneMap, uv).rgb;
      float isWall = step(0.001, vWall), isCore = step(vWall, -0.5);
      #ifdef PIECE
      isWall = min(capFace, 1.0);
      #endif
      float carved = smoothstep(0.25, 0.65, tn.g) * (1.0 - isWall) * (1.0 - isCore);
      // the carved face: the shape normal, the hero's grain on the carvings, the edge term
      vec2 mt = (texture2D(microMap, uv * tile / (microSp * 1024.0)).xy * 2.0 - 1.0) / microGain;
      nm.xy += mt * microW * carved;
      vec2 e6 = 6.0 / tile;
      float hAround = 0.25 * (hAt(uv + vec2(e6.x, 0.0)) + hAt(uv - vec2(e6.x, 0.0)) + hAt(uv + vec2(0.0, e6.y)) + hAt(uv - vec2(0.0, e6.y)));
      float ridge = clamp((ax.r - hAround) * (hMax - hMin) * 0.2, -1.0, 1.0);
      #ifdef PIECE
      vec3 nmr = mat3(pieceM) * nm;
      vec3 Nw = normalize(T * nmr.x + B * nmr.y + N * nmr.z);
      #else
      vec3 Nw = normalize(T * nm.x + B * nm.y + N * nm.z);
      #endif
      // a broken wall: faces outward across the crack, rough and faceted (a few flat facets, a little grain)
      if (isWall > 0.5) {
        vec2 f = floor(vec2(vW.y * rTex / 6.0 + vWall * 3.0, th * rTex / 6.0));
        vec3 jit = vec3(hash2(f) - 0.5, hash2(f + 7.1) - 0.5, hash2(f + 3.3) - 0.5);
        Nw = normalize(T * vWn.x - B * vWn.y + N * 0.25 + jit * 0.08);   // (a hint of facets: the gap reads smooth and deep)
      }
      if (isCore > 0.5) Nw = N;
      #ifdef PIECE
      if (capFace > 0.5) Nw = vNg;
      // (how deep into the hole a face of the static stone is: below the carved surface round it; a shell's own
      //  break faces come out into the light: no depth)
      float pieceDepth = pieceStatic * clamp((hMin + ax.r * (hMax - hMin) - vP0.z) / 26.0, 0.0, 1.0);
      if (capFace > 0.5) {                                                         // (fresh stone: a fine faceting)
        vec2 fq = floor(vP0.xy * 0.45) + floor(vP0.z * 0.45) * vec2(17.0, 31.0);
        vec3 jf = vec3(hash2(fq) - 0.5, hash2(fq + 5.3) - 0.5, hash2(fq + 9.7) - 0.5);
        Nw = normalize(Nw + jf * 0.22);
      }
      #else
      float pieceDepth = vWall;
      #endif
      // the fixed key and its soft shadows over the height map (carved face only)
      vec3 Ld = normalize(lightDir);
      vec3 Lt = vec3(dot(Ld, T), dot(Ld, B), dot(Ld, N));
      float hr = hMax - hMin, sh = 1.0;
      if (Lt.z > 0.02 && isWall < 0.5 && isCore < 0.5) {
        vec2 dl = vec2(Lt.x, -Lt.y) / Lt.z * hr / tile;
        float jit = hash2(gl_FragCoord.xy);
        for (int i = 1; i <= 10; i++) {
          float k = (float(i) - jit) / 10.0;
          float rise = min(1.0 - ax.r, 0.5) * k * k + 0.004;
          sh = min(sh, clamp(1.0 - (hAt(uv + dl * rise) - ax.r - rise) * hr * shadowSoft / (1.0 + 6.0 * k), 0.0, 1.0));
        }
      }
      #ifdef PIECE
      sh = capFace > 0.5 ? mix(0.12, 1.0, pow(1.0 - pieceDepth, 1.5)) : mix(0.18, 1.0, sh);   // (break faces: lit, the hole darker deeper in)
      #else
      sh = mix(0.18, 1.0, sh) * (1.0 - 0.85 * isWall) * (1.0 - isCore);           // (inside the cracks: no key)
      #endif
      float ndl = max(dot(Nw, Ld), 0.0);
      vec3 H = normalize(Ld + V);
      float ndh = max(dot(Nw, H), 0.0), ndv = max(dot(Nw, V), 0.0);
      float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
      float tone = 0.75 + 0.5 * tn.r, occ = ax.g, broken = max(tn.b, isWall);
      vec3 alb = vec3(albedo) * tone * vec3(1.0, 0.985, 0.96);
      vec3 Fd = normalize(vec3(0.75, 0.15, 0.6)); float ndf = max(dot(Nw, Fd), 0.0);
      vec3 marble = alb * (ambient * occ * (0.775 + 0.225 * Nw.y) + keyPower * ndl * sh * mix(0.6, 1.0, occ) + fill * keyPower * ndf * occ * (1.0 - isWall));
      marble += vec3(sheen * (1.0 - 0.8 * broken)) * (lobe(ndh, mix(rough, 0.8, broken)) * fres * ndl * sh * keyPower + 0.015 * fres * occ);
      vec3 R = reflect(-V, Nw);
      float cave = mix(envDark, envLight, smoothstep(-0.3, 0.9, R.y)) + envKey * pow(max(dot(R, normalize(vec3(-0.55, 0.62, 0.55))), 0.0), 4.0);
      float mr = mix(mRough, 0.75, broken);
      float specM = (lobe(ndh, mr) + glint * (1.0 - broken) * lobe(ndh, 0.14)) * ndl * sh;
      float specF = lobe(max(dot(Nw, normalize(Fd + V)), 0.0), mr) * ndf * fill;
      vec3 silver = vec3(0.90, 0.92, 0.95) * carveTint * mix(1.0, 0.6, broken);
      float rdg = 1.0 + ridgeGain * clamp(ridge, -0.6, 1.0);
      vec3 metal = silver * (cave * occ + metalKey * mDiff * (ndl * sh + fill * ndf)) * mix(0.3, 1.0, occ) * rdg;
      metal += vec3(0.90, 0.92, 0.95) * mix(1.0, 0.45, broken) * specGain * metalKey * (specM + specF) * mix(0.3, 1.0, occ) * rdg;
      vec3 col = mix(marble, metal, carved);
      // the broken walls: fresh pale stone (dim in the crack's shade), darker toward the bottom; the core near black
      vec3 pale = vec3(0.30, 0.29, 0.27) * pow(1.0 - pieceDepth, 2.0) * 0.6;            // (pale at the lip, black down the gap)
      #ifdef PIECE
      // the broken faces: fresh pale marble in the same light, a fine sparkle, darker as they go into the column
      float spk = step(0.985, hash2(floor(vW.xy * rTex * 1.3) + floor(vW.z * rTex * 1.3))) * pow(max(dot(Nw, normalize(Ld + V)), 0.0), 8.0);
      float grain = (hash2(floor(vP0.xy * 0.9) + floor(vP0.z * 0.9) * 13.0) - 0.5) * 0.16 + (hash2(floor(vP0.xy * 2.3) + floor(vP0.z * 2.3) * 7.0) - 0.5) * 0.08;
      vec3 paleA = vec3(0.34, 0.33, 0.31) * (1.0 + grain) * pow(1.0 - pieceDepth, 1.6);
      vec3 fresh = paleA * (ambient * 5.0 + keyPower * ndl * sh + fill * keyPower * ndf * 1.5) + vec3(0.6) * spk * sh * (1.0 - pieceDepth);
      vec3 floorC = vec3(0.045, 0.043, 0.04) * (1.0 + grain) * (ambient * 4.0 + keyPower * ndl * 0.15);   // (the hole's floor: dark, rough)
      col = mix(col, capFace > 1.5 ? floorC : fresh, isWall);
      #else
      col = mix(col, pale * (ambient * 1.5 + 0.35 * keyPower * ndl * 0.25), isWall);
      #endif
      col = mix(col, vec3(0.002), isCore);
      // the cursor's light: a real point in front of the pillar, a real shadow map, a soft white light and a thin-film
      // iridescence on edges and rims only (its colour follows each surface's angle to it and to the eye)
      vec3 glowAdd = vec3(0.0);
      if (hover > 0.002) {
        vec3 Lc = Lpos - vW; float dl2 = dot(Lc, Lc); vec3 Lcn = Lc * inversesqrt(dl2);
        float fallC = hover * lightR * lightR / (dl2 + lightR * lightR) * (1.0 - smoothstep(lightR * 2.0, lightR * 4.0, sqrt(dl2)));
        if (fallC > 0.002) {
          float ndlc = max(dot(Nw, Lcn), 0.0), ndhc = max(dot(Nw, normalize(Lcn + V)), 0.0);
          float shc = cursorShadow(vW, ndlc);
          float edgeC = smoothstep(0.06, 0.4, 1.0 - normalize(nm).z) * (1.0 - isWall) * (1.0 - isCore);   // (the rainbow on the carved edges only, not in the gap)
          vec3 film = 0.5 + 0.5 * cos(TAU * (1.4 * ndv + 1.6 * ax.r + 0.7 * ndhc + vec3(0.0, 0.33, 0.67)));
          vec3 bodyC = mix(alb, silver, carved) + isWall * pale;
          col += (bodyC * 0.25 * ndlc * isWall + (film * filmGain + 0.3) * lobe(ndhc, mix(0.22, 0.5, broken)) * ndlc * 0.12 * edgeC) * fallC * shc * lightPow;
        }
        // the faint warm light deep in the opened gap: a small point inside the column behind the crack
        vec3 Lg = glowPos - vW; float dg2 = dot(Lg, Lg);
        float gfall = glow * hover * vNear / (1.0 + dg2 / (lightR * lightR * 2.0));
        float face = max(dot(Nw, normalize(Lg)), 0.0) * 0.7 + 0.3;
        float dcr = texture2D(openMap, uv).b * 32.0;                                // (texels to the crack's centre line)
        float line = exp(-dcr / 2.5);
        glowAdd = glowColor * gfall * (isWall * smoothstep(0.35, 1.0, pieceDepth) * 0.5 + isCore * line);   // (from deep inside: the core along the crack's line, the walls' depths)
      }
      col *= mix(0.06, 1.0, smoothstep(0.42, 1.0, dot(N, V)));                     // (the pillar's roundness: both sides into the dark)
      col = tonemap(col * exposure);
      #ifdef PIECE
      // the hole's warm light: deep in it, on its floor and the lower walls; a lifted shell's underside catches it
      float warm = capFace > 1.5 ? 0.32 : capFace > 0.5 ? (pieceStatic > 0.5 ? 0.22 * smoothstep(0.3, 1.0, pieceDepth) : 0.15 * max(dot(Nw, -N), 0.0)) : 0.0;
      glowAdd += glowColor * glow * siteGlow * warm;
      #endif
      vec3 outc = toDisplay(col) + glowAdd * 0.38;                                 // (the gap's light: in display terms, dim, never a blowout)
      // fresh pale stone on the carved face's breaks (lips, chips), fine white hairlines (aux B)
      if (isWall < 0.5 && isCore < 0.5) {
        float lit0 = (0.55 + 0.45 * ndl * sh) * mix(0.06, 1.0, smoothstep(0.42, 1.0, dot(N, V)));   // (fading with the roundness)
        float wl = smoothstep(0.08, 0.45, 1.0 - normalize(nm).z);
        outc = mix(outc, vec3(0.60, 0.59, 0.57) * lit0 * mix(0.35, 1.0, occ), clamp(smoothstep(0.45, 0.9, tn.b) * wl * crackWhite, 0.0, 1.0));
        outc = mix(outc, vec3(0.62, 0.61, 0.59) * lit0, clamp(ax.b * hairWhite, 0.0, 1.0));
      }
      gl_FragColor = vec4(outc, 1.0);
    }
