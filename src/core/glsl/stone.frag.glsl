
    uniform sampler2D plaster, normalMap, shapeNormal, heightMap, foldMap, mask, trail;
    uniform vec2 view;
    uniform vec4 fit, torch, core;
    uniform float zoom;
    uniform sampler2D introA, introB;
    uniform float introMix, introOn;
    uniform vec3 torchColor;
    uniform float heightMin, heightScale, torchFar, stoneGain, metalGain, rough, glint, glintGain;
    uniform float envDark, envLight, envKey, edge, breakup, pewter, metalGrain;
    uniform int mode;
    uniform float hoverOn;

    varying vec2 vUv;

    vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
    vec3 toDisplay(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
    // GGX highlight, normalised so its peak is 1
    float lobe(float ndh, float a) {
      float a2 = a * a;
      float d = ndh * ndh * (a2 - 1.0) + 1.0;
      return a2 / (d * d);
    }
    // the dark cave seen in the metal, with the same soft top-left daylight as the stone
    float cave(vec3 r) {
      float c = mix(envDark, envLight, smoothstep(-0.3, 0.9, r.y));
      c += envKey * pow(max(dot(r, normalize(vec3(-0.55, 0.62, 0.55))), 0.0), 4.0);
      return c;
    }
    // soft shoulder before white, and very bright light turns paler
    vec3 tone(vec3 x) {
      vec3 y = x * (1.0 + x / 6.25) / (1.0 + x);
      float l = dot(y, vec3(0.2126, 0.7152, 0.0722));
      return mix(y, vec3(l), smoothstep(0.55, 1.0, l) * 0.6);
    }

    void main() {
      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec2 uv = (px - fit.xy) / fit.zw;
      vec2 tuv = vec2(uv.x, 1.0 - uv.y);
      tuv = 0.5 + (tuv - 0.5) / zoom;                 // zoom < 1 shows the rendered margin around the frame
      vec2 muv = core.xy + tuv * core.zw;            // where the frame sits in the v7 maps
      if (introOn > 0.5) {                           // the reveal: two neighbouring Blender frames, blended
        gl_FragColor = vec4(mix(texture2D(introA, muv).rgb, texture2D(introB, muv).rgb, introMix), 1.0);
        return;
      }
      vec3 stone = toLinear(texture2D(plaster, muv).rgb);
      float k = texture2D(mask, muv).r;
      float t = texture2D(trail, tuv).r;
      vec3 n = normalize(texture2D(normalMap, muv).xyz * 2.0 - 1.0);
      float fold = texture2D(foldMap, muv).r;
      vec3 P = vec3(tuv.x * 2.0 - 1.0, (tuv.y - 0.5) * FH, heightMin + texture2D(heightMap, muv).r * heightScale);
      vec3 V = vec3(0.0, 0.0, 1.0);

      // torch: soft inverse-square light from a point held in front of the wall
      vec3 Lv = torch.xyz - P;
      float d = length(Lv.xy);
      vec3 L = normalize(Lv);
      float fall = (torch.z * torch.z) / dot(Lv, Lv) * (1.0 - smoothstep(torchFar * 0.55, torchFar, d)) * torch.w;
      float ndl = max(dot(n, L), 0.0);
      vec3 light = torchColor * fall;

      // stone lit by the torch (the shapes facing it catch more)
      vec3 stoneLit = stone * (1.0 + stoneGain * light * (0.35 + 0.65 * ndl / max(L.z, 0.35)));

      // metal: dark cave reflections, plus a broad warm glow and crisp glints from the torch
      // the metal follows the polished carving and sees the stone grain only faintly
      vec3 nm = normalize(mix(texture2D(shapeNormal, muv).xyz * 2.0 - 1.0, n, metalGrain));
      float ndlm = max(dot(nm, L), 0.0);
      vec3 R = reflect(-V, nm);
      vec3 Hv = normalize(L + V);
      float ndh = max(dot(nm, Hv), 0.0);
      float spec = (lobe(ndh, rough) * 0.10 + lobe(ndh, glint) * 0.02 * glintGain) * ndlm;
      vec3 silver = vec3(0.90, 0.92, 0.95);
      vec3 metal = silver * (vec3(cave(R)) + metalGain * light * (spec + 0.05 * ndlm));
      metal *= mix(0.30, 1.0, fold);
      vec3 m = tone(metal);

      // the metal comes and goes along the carved shapes instead of pale stone and dark
      // metal mixing into a grey haze
      // raised carving keeps its metal longest and turns first; pits and grooves stay stone longest
      float hl = (texture2D(heightMap, muv).r - texture2D(heightMap, muv, 5.0).r) * heightScale;
      float th = 0.5 - breakup * clamp(hl / 0.003, -1.0, 1.0);
      float a = smoothstep(th - edge, th + edge, t) * k * hoverOn;   // the hover only before the burn

      // stone -> soft pewter -> lit metal, so the change never shows as a dark patch
      vec3 pew = vec3(dot(stoneLit, vec3(0.2126, 0.7152, 0.0722)) * pewter) * vec3(0.96, 0.98, 1.02);
      vec3 c = toDisplay(mix(mix(stoneLit, pew, smoothstep(0.0, 0.5, a)), m, smoothstep(0.35, 1.0, a)));
      if (mode == 1) c = mix(toDisplay(stone) * 0.6, vec3(1.0, 0.35, 0.2), t);
      if (mode == 2) c = vec3(k);
      if (mode == 3) c = toDisplay(mix(stoneLit, m, k));
      if (mode == 4) c = n * 0.5 + 0.5;
      gl_FragColor = vec4(c, 1.0);                     // the stone only; the burn is in the composite pass
    }
  