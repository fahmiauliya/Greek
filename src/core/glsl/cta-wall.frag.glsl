    // The contact section's endless carved wall (src/sections/cta-wall.js). One mural that tiles in both axes drifts
    // up and to the left (offset). The surface is the hero's hover metal (stone.frag.glsl's recipe: silver over the
    // dark cave, a broad GGX lobe and crisp glints, the fold's crease shade) over the whole carving, toned dark; the open
    // wall between is the stone's own colour. A white torch follows the cursor; inside its reach the raised edges catch
    // colour-shifting thin-film glints. Round the cursor the wall splits along its fracture map (which drifts with it):
    // the pieces tilt and drift in a slow loop, warm white light shows through the gaps (large jagged openings with a
    // blown-out core near the cursor, thinning to slivers further out) and beams run out along the cracks.
    uniform sampler2D colorMap, shapeMap, aux, frac, fracLin, pieces;   // (pieces: each piece's centre, tile uv)   // (fracLin: the same map, smooth: its lines and distance)
    uniform vec2 view;                   // the canvas (CSS px)
    uniform vec2 offset;                 // the drift (CSS px)
    uniform float tileCss;               // one tile's size on screen (CSS px)
    uniform vec4 torch;                  // the torch (CSS px): x, y, height over the wall, strength
    uniform vec2 cursor;                 // CSS px
    uniform float hover, time, heightMin, heightScale, pxPerUnit, fracDmax, fracPx;
    uniform float torchFar, metalGain, rough, glint, glintGain, envDark, envLight, envKey, exposure, stoneLevel;
    uniform float reach0, reach1, drift, tilt, gapLight, beamLight, film;
    uniform vec3 torchColor, gapColor;
    uniform float fixedKey;              // 1: no torch (hover off): a fixed raking light from keyDir, strength torch.w
    uniform vec3 keyDir;
    uniform float keyDiffuse, keyEnv;    // the light's soft (diffuse) share, the cave light kept (1, 0.05 with the torch)

    varying vec2 vUv;

    vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
    vec3 toDisplay(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
    float lobe(float ndh, float a) { float a2 = a * a; float d = ndh * ndh * (a2 - 1.0) + 1.0; return a2 / (d * d); }
    float cave(vec3 r) {
      float c = mix(envDark, envLight, smoothstep(-0.3, 0.9, r.y));
      c += envKey * pow(max(dot(r, normalize(vec3(-0.55, 0.62, 0.55))), 0.0), 4.0);
      return c;
    }
    vec3 tone(vec3 x) {
      vec3 y = x * (1.0 + x / 6.25) / (1.0 + x);
      float l = dot(y, vec3(0.2126, 0.7152, 0.0722));
      return mix(y, vec3(l), smoothstep(0.55, 1.0, l) * 0.6);
    }
    vec3 thinFilm(float t) { return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }   // magenta / blue / green

    void main() {
      vec2 cp = vec2(vUv.x, 1.0 - vUv.y) * view;                        // this fragment, CSS px (y down)
      vec2 tc = (cp + offset) / tileCss;                                 // where it is on the mural (tiles)
      vec2 toC = cp - cursor;
      float dC = length(toC);
      float near = 1.0 - smoothstep(reach0, reach1, dC);
      float amt = hover * near;

      // the split: this px's piece moves by its own drift (more near the cursor); where what lands here came from
      // another piece, this px is a gap
      vec2 uvT = vec2(tc.x, 1.0 - tc.y);                                // texture space (y up), wrapping
      vec4 fr = texture2D(frac, uvT);
      vec2 uv = uvT;
      bool gap = false;
      vec2 tl = vec2(0.0);
      if (amt > 0.002) {
        float a1 = fr.g * 6.2832, ph = fr.b * 6.2832;
        vec2 dir = vec2(cos(a1), sin(a1));
        vec2 away = toC / max(dC, 1.0);
        float open = drift * amt * (0.35 + 1.65 * near * near);           // big openings near the cursor, slivers out
        vec2 off = open * ((0.55 + 0.45 * sin(time * 0.7 + ph)) * dir + 0.9 * away);
        uv = uvT - vec2(off.x, -off.y) / tileCss;
        vec4 fs = texture2D(frac, uv);
        gap = abs(fs.g - fr.g) + abs(fs.b - fr.b) > 0.004 || fs.r > 0.5;
        // near the cursor whole pieces fall away (by where the piece's centre is): large jagged openings, fewer out
        vec2 pcT = texture2D(pieces, uvT).rg;                            // the piece's centre (tile uv, y down)
        vec2 dT = fract(pcT - tc + 0.5) - 0.5;                           // (wrapped) from here to it, tiles
        float dP = length((cp + dT * tileCss) - cursor);                 // its centre to the cursor, CSS px
        gap = gap || (hover > 0.05 && dP < reach0 * hover * (0.35 + 0.75 * fr.b));
        tl = amt * tilt * vec2(cos(ph + time * 0.5), sin(a1 + time * 0.43));
      }

      vec3 ax = texture2D(aux, uv).rgb;                                  // height, fold, mask
      vec3 stone = toLinear(texture2D(colorMap, uv).rgb) * stoneLevel;   // (the open wall, darker than the room's)
      vec3 nm = normalize(texture2D(shapeMap, uv).xyz * 2.0 - 1.0);
      nm = normalize(nm + vec3(tl, 0.0));
      vec3 P = vec3(cp.x, -cp.y, (heightMin + ax.r * heightScale) * pxPerUnit);
      vec3 V = vec3(0.0, 0.0, 1.0);

      vec3 Lv = vec3(torch.x, -torch.y, torch.z) - P;
      float d = length(Lv.xy);
      vec3 L = normalize(Lv);
      float fall = (torch.z * torch.z) / dot(Lv, Lv) * (1.0 - smoothstep(torchFar * 0.55, torchFar, d)) * torch.w;
      if (fixedKey > 0.5) { L = keyDir; fall = torch.w; d = 1e6; }       // (d: no thin-film without the torch)
      vec3 light = torchColor * fall;
      float ndlm = max(dot(nm, L), 0.0);
      vec3 R = reflect(-V, nm);
      vec3 Hv = normalize(L + V);
      float ndh = max(dot(nm, Hv), 0.0);
      float spec = (lobe(ndh, rough) * 0.10 + lobe(ndh, glint) * 0.02 * glintGain) * ndlm;
      vec3 silver = vec3(0.90, 0.92, 0.95);
      vec3 metal = silver * (vec3(cave(R)) * keyEnv + metalGain * light * (spec + keyDiffuse * ndlm));
      // thin-film glints on the raised edges, only inside the torch's reach
      float ridge = clamp((ax.r - texture2D(aux, uv, 4.0).r) * 9.0, 0.0, 1.0);
      float inTorch = 1.0 - smoothstep(torchFar * 0.25, torchFar * 0.6, d);
      metal += film * inTorch * ridge * thinFilm(dot(nm, V) * 1.6 + ax.r * 3.0 + time * 0.05) * lobe(ndh, glint) * 0.02 * glintGain * ndlm * torch.w;
      metal *= mix(0.30, 1.0, ax.g);
      vec3 c = mix(stone, tone(metal * exposure), smoothstep(0.2, 0.8, ax.b));

      // the light behind the pieces
      vec3 add = vec3(0.0);
      if (amt > 0.002) {
        vec4 fl = texture2D(fracLin, uvT);
        float edgeD = fl.a * fracDmax / fracPx;                          // CSS px to the nearest line
        float glow = exp(-edgeD / (1.2 + 4.0 * amt)) * amt;
        float flick = 0.8 + 0.2 * sin(time * 2.3 + fr.b * 6.2832);
        vec3 core = mix(gapColor, vec3(1.6), near * near);                // a blown-out white core near the cursor
        // (the gap's edge softened by the smooth distance to the nearest line: no stair steps on the pieces' edges)
        float gm = gap ? mix(1.0, smoothstep(0.2, 1.6, edgeD), step(edgeD, 1.6) * 0.7) : 0.0;
        c *= 1.0 - gm;
        add += core * gapLight * (gm * amt * flick + (1.0 - gm) * 0.2 * glow);
        float pulse = pow(0.5 + 0.5 * sin(dC * 0.05 - time * 3.2), 10.0);
        add += gapColor * beamLight * smoothstep(0.25, 0.75, fl.r) * pulse * (1.0 - smoothstep(reach0, reach1 * 1.25, dC)) * hover;
      }
      gl_FragColor = vec4(toDisplay(c) + add, 1.0);
    }
